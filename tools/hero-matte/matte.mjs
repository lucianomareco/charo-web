// Robust Video Matting over a video: writes a grayscale alpha matte video.
import { createRequire } from 'module'
import { spawn } from 'child_process'
const [tools, modelPath, input, output, W = '960', H = '540', ratio = '0.5'] = process.argv.slice(2)
const require = createRequire(tools + '/package.json')
const ort = require('onnxruntime-node')
const ffmpeg = require('ffmpeg-static')
const w = +W, h = +H, frameBytes = w * h * 3
const session = await ort.InferenceSession.create(modelPath, { graphOptimizationLevel: 'all' })
const dec = spawn(ffmpeg, ['-v', 'error', '-i', input, '-vf', `scale=${w}:${h}`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'])
const enc = spawn(ffmpeg, ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'gray', '-s', `${w}x${h}`, '-r', '24', '-i', '-', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', output])
enc.stderr.pipe(process.stderr); dec.stderr.pipe(process.stderr)
let rec = [0, 1, 2, 3].map(() => new ort.Tensor('float32', new Float32Array(1), [1, 1, 1, 1]))
const dr = new ort.Tensor('float32', new Float32Array([+ratio]), [1])
let buf = Buffer.alloc(0), n = 0, t0 = Date.now(), busy = Promise.resolve()
const src = new Float32Array(3 * w * h)
async function run(frame) {
  const plane = w * h
  for (let i = 0; i < plane; i++) {
    src[i] = frame[i * 3] / 255; src[plane + i] = frame[i * 3 + 1] / 255; src[2 * plane + i] = frame[i * 3 + 2] / 255
  }
  const out = await session.run({ src: new ort.Tensor('float32', src, [1, 3, h, w]), r1i: rec[0], r2i: rec[1], r3i: rec[2], r4i: rec[3], downsample_ratio: dr })
  rec = [out.r1o, out.r2o, out.r3o, out.r4o]
  const pha = out.pha.data, gray = Buffer.alloc(plane)
  for (let i = 0; i < plane; i++) gray[i] = Math.max(0, Math.min(255, Math.round(pha[i] * 255)))
  if (!enc.stdin.write(gray)) await new Promise((r) => enc.stdin.once('drain', r))
  if (++n % 48 === 0) console.log(`frame ${n}  ${((Date.now() - t0) / n).toFixed(0)} ms/frame`)
}
dec.stdout.on('data', (chunk) => {
  dec.stdout.pause()
  busy = busy.then(async () => {
    buf = Buffer.concat([buf, chunk])
    while (buf.length >= frameBytes) { const f = buf.subarray(0, frameBytes); buf = buf.subarray(frameBytes); await run(f) }
    dec.stdout.resume()
  })
})
dec.on('close', async () => { await busy; enc.stdin.end(); enc.on('close', () => console.log(`done ${n} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s`)) })
