// Rasterises a polygon (source px, 1920x1080) to a feathered 960x540 gray PNG.
import { createRequire } from 'module'
import { spawnSync } from 'child_process'
const [tools, out, pts] = process.argv.slice(2)
const ffmpeg = createRequire(tools + '/package.json')('ffmpeg-static')
const P = pts.split(' ').map((s) => s.split(',').map(Number))
const W = 1920, H = 1080, g = Buffer.alloc(W * H)
for (let y = 0; y < H; y++) {
  const xs = []
  for (let i = 0; i < P.length; i++) {
    const [x1, y1] = P[i], [x2, y2] = P[(i + 1) % P.length]
    if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) xs.push(x1 + ((y - y1) / (y2 - y1)) * (x2 - x1))
  }
  xs.sort((a, b) => a - b)
  for (let k = 0; k + 1 < xs.length; k += 2) g.fill(255, y * W + Math.max(0, Math.round(xs[k])), y * W + Math.min(W, Math.round(xs[k + 1])))
}
spawnSync(ffmpeg, ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'gray', '-s', `${W}x${H}`, '-i', '-', '-vf', 'gblur=sigma=2,scale=960:540', '-frames:v', '1', out], { input: g })
