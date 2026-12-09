#!/usr/bin/env bash
# Rebuilds the "stacked alpha" hero video (charo-hero-layered.mp4):
# colour 1920x1080 on top, matte 960x540 bottom-left, frame 1920x1620.
# The matte covers the DJ (RVM, every frame) plus the table, decks, speakers
# and cables (fixed polygons for the static shots, BiRefNet per frame for the
# drone shot), so the big logo sits behind all of them but above the floor.
#
# Usage: tools/hero-matte/build.sh path/to/charo-hero.mp4 path/to/charo-hero-layered.mp4
# Needs: node. Downloads ~240 MB of models into tools/hero-matte/.work (gitignored).
# Slow on CPU: RVM ~5 min, BiRefNet on the drone shot took ~3.7 h on the Windows PC.
set -euo pipefail

V="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"
OUT="$2"
HERE="$(cd "$(dirname "$0")" && pwd)"
W="$HERE/.work"
mkdir -p "$W"
cd "$W"

[ -f package.json ] || echo '{"name":"hero-matte-work","private":true}' > package.json
[ -d node_modules/onnxruntime-node ] || npm i onnxruntime-node@1.31.1 ffmpeg-static >/dev/null
FF=$(node -e "console.log(require('$W/node_modules/ffmpeg-static'))")

[ -f rvm.onnx ] || curl -sSL -o rvm.onnx https://github.com/PeterL1n/RobustVideoMatting/releases/download/v1.0.0/rvm_mobilenetv3_fp32.onnx
[ -f birefnet-tiny.onnx ] || curl -sSL -o birefnet-tiny.onnx https://github.com/ZhengPeng7/BiRefNet/releases/download/v1/BiRefNet-general-bb_swin_v1_tiny-epoch_232.onnx

# 1. Person matte for the whole video (RVM).
[ -f mask.mp4 ] || node "$HERE/matte.mjs" "$W" rvm.onnx "$V" mask.mp4

# 2. Drone shot (frames 612-940 = 25.5-39.2 s): BiRefNet per frame.
[ -f drone.mp4 ] || node "$HERE/range.mjs" "$W" birefnet-tiny.onnx "$V" drone.mp4 612 941

# 3. Gear polygons (source px) for the front and side static shots.
node "$HERE/poly.mjs" "$W" gear_front.png "510,762 1118,747 1410,750 1500,795 1665,810 1740,840 1740,1080 248,1080 248,878 510,862"
node "$HERE/poly.mjs" "$W" gear_side.png "558,810 855,725 1035,638 1103,597 1433,597 1500,623 1662,627 1662,1050 1635,1080 195,1080 558,900"

# 4. Gear track per shot (cuts at 9.5, 25.5, 39.2083, 51.4583 s), unioned with
#    the person matte, stacked under the colour frames.
"$FF" -v error -y -i "$V" -i mask.mp4 \
  -loop 1 -framerate 24 -i gear_front.png -loop 1 -framerate 24 -i gear_side.png -i drone.mp4 \
  -loop 1 -framerate 24 -i gear_front.png -loop 1 -framerate 24 -i gear_side.png \
  -filter_complex "[2:v]format=gray,trim=end_frame=228,setpts=N/24/TB[g1];[3:v]format=gray,trim=end_frame=384,setpts=N/24/TB[g2];[4:v]format=gray,setpts=N/24/TB[g3];[5:v]format=gray,trim=end_frame=294,setpts=N/24/TB[g4];[6:v]format=gray,trim=end_frame=205,setpts=N/24/TB[g5];[g1][g2][g3][g4][g5]concat=n=5:v=1:a=0,format=gray,setpts=N/24/TB[gear];[1:v]format=gray,setpts=N/24/TB[p];[p][gear]blend=all_mode=lighten,format=gray,format=yuv420p,pad=1920:540:0:0:black[m];[0:v][m]vstack=inputs=2[v]" \
  -map "[v]" -map 0:a -c:v libx264 -preset slow -crf 22 -pix_fmt yuv420p -profile:v high -movflags +faststart -c:a copy -shortest "$OUT"

echo "Wrote $OUT. Upload it with:"
echo "  LAYERED_FILE=$OUT npx payload run src/scripts/upload-layered.ts"
