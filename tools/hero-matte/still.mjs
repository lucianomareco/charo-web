// BiRefNet on one photo -> WebP of the subject with alpha, same size as the photo.
// node still.mjs <tools dir> <model.onnx> <input.jpg> <output.webp> [fill.json]
// fill.json: polygons in photo pixels, [[x,y],...] each, painted solid into the matte
// where the model left gaps (e.g. a dark sleeve against a dark wall).
import { createRequire } from 'module'
import fs from 'fs'
const [tools, modelPath, input, output, fillPath] = process.argv.slice(2)
const require = createRequire(tools + '/package.json')
const ort = require('onnxruntime-node')
const sharp = require(createRequire(process.cwd() + '/package.json').resolve('sharp'))
const R = 1024, p = R * R, mean = [0.485, 0.456, 0.406], std = [0.229, 0.224, 0.225]
const { width: W, height: H } = await sharp(input).metadata()
// The photo is very dark: lift it for the model only, the cutout keeps the real pixels.
const rgb = await sharp(input).removeAlpha().resize(R, R, { fit: 'fill' }).normalise().linear(1.6, 10).raw().toBuffer()
const x = new Float32Array(3 * p)
for (let i = 0; i < p; i++) for (let c = 0; c < 3; c++) x[c * p + i] = (rgb[i * 3 + c] / 255 - mean[c]) / std[c]
const s = await ort.InferenceSession.create(modelPath)
const o = (await s.run({ input_image: new ort.Tensor('float32', x, [1, 3, R, R]) })).output_image.data
const g = Buffer.alloc(p)
for (let i = 0; i < p; i++) g[i] = Math.round(255 / (1 + Math.exp(-o[i])))
let matte = await sharp(g, { raw: { width: R, height: R, channels: 1 } }).resize(W, H, { fit: 'fill', kernel: 'cubic' }).extractChannel(0).raw().toBuffer()
if (fillPath) {
  const polys = JSON.parse(fs.readFileSync(fillPath, 'utf8'))
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="black"/>${polys
    .map((pts) => `<polygon points="${pts.map((p) => p.join(',')).join(' ')}" fill="white"/>`)
    .join('')}</svg>`
  const fill = await sharp(Buffer.from(svg)).blur(2).extractChannel(0).raw().toBuffer()
  for (let i = 0; i < matte.length; i++) matte[i] = Math.max(matte[i], fill[i])
}
const px = await sharp(input).removeAlpha().raw().toBuffer()
const rgba = Buffer.alloc(W * H * 4)
for (let i = 0; i < W * H; i++) {
  rgba[i * 4] = px[i * 3]; rgba[i * 4 + 1] = px[i * 3 + 1]; rgba[i * 4 + 2] = px[i * 3 + 2]; rgba[i * 4 + 3] = matte[i]
}
// WebP keeps the alpha at a fraction of a PNG's size.
await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 82, alphaQuality: 90 }).toFile(output)
await sharp(matte, { raw: { width: W, height: H, channels: 1 } }).png().toFile(output.replace(/\.webp$/, '-matte.png'))
console.log('done', W, H)
