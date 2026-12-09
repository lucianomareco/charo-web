// BiRefNet over a frame range [start, end) of a video -> grayscale matte video (W x H).
import { createRequire } from 'module'
import { spawn } from 'child_process'
const [tools, modelPath, input, output, start, end, W = '960', H = '540'] = process.argv.slice(2)
const require = createRequire(tools + '/package.json')
const ort = require('onnxruntime-node'), ffmpeg = require('ffmpeg-static')
const s = await ort.InferenceSession.create(modelPath, { graphOptimizationLevel: 'all', enableCpuMemArena: false })
const R = 1024, p = R * R, mean = [0.485, 0.456, 0.406], std = [0.229, 0.224, 0.225]
const dec = spawn(ffmpeg, ['-v', 'error', '-i', input, '-vf', `trim=start_frame=${start}:end_frame=${end},setpts=PTS-STARTPTS,scale=${R}:${R}`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'])
const enc = spawn(ffmpeg, ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'gray', '-s', `${R}x${R}`, '-r', '24', '-i', '-', '-vf', `scale=${W}:${H}:flags=bicubic`, '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', output])
enc.stderr.pipe(process.stderr); dec.stderr.pipe(process.stderr)
let buf = Buffer.alloc(0), n = 0, t0 = Date.now(), busy = Promise.resolve()
const x = new Float32Array(3 * p), total = end - start
async function run(rgb) {
  for (let i = 0; i < p; i++) for (let c = 0; c < 3; c++) x[c * p + i] = (rgb[i * 3 + c] / 255 - mean[c]) / std[c]
  const o = (await s.run({ input_image: new ort.Tensor('float32', x, [1, 3, R, R]) })).output_image.data
  const g = Buffer.alloc(p)
  for (let i = 0; i < p; i++) g[i] = Math.round(255 / (1 + Math.exp(-o[i])))
  if (!enc.stdin.write(g)) await new Promise((r) => enc.stdin.once('drain', r))
  if (++n % 12 === 0) console.log(`frame ${n}/${total}  ${((Date.now() - t0) / n / 1000).toFixed(1)} s/frame`)
}
dec.stdout.on('data', (chunk) => {
  dec.stdout.pause()
  busy = busy.then(async () => {
    buf = Buffer.concat([buf, chunk])
    while (buf.length >= p * 3) { const f = buf.subarray(0, p * 3); buf = buf.subarray(p * 3); await run(f) }
    dec.stdout.resume()
  })
})
dec.on('close', async () => { await busy; enc.stdin.end(); enc.on('close', () => console.log(`done ${n} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s`)) })
