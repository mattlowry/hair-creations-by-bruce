#!/bin/sh
# Render Chairside.blend first: blender -b artwork/Chairside.blend -o /tmp/frames/chairside- -a
# Then run: sh artwork/export_hero.sh /tmp/frames assets/film
set -eu
frames=${1:?Supply the directory containing the rendered Chairside frames}
out=${2:?Supply the web asset output directory}
mkdir -p "$out"
test -f "$frames/chairside-0378.png"

encode() {
  name=$1
  size=$2
  quality=$3
  maxrate=$4
  buffer=$5
  ffmpeg -hide_banner -loglevel error -y -framerate 24 -i "$frames/chairside-%04d.png" \
    -loop 1 -framerate 24 -i "$frames/chairside-0001.png" \
    -filter_complex "[0:v]scale=$size:flags=lanczos,tpad=stop=78:stop_mode=clone[held];[1:v]scale=$size:flags=lanczos[opening];[held][opening]xfade=transition=fade:duration=0.75:offset=18.25,format=yuv420p[loop]" \
    -map '[loop]' -frames:v 457 -an \
    -c:v libx264 -preset slow -crf "$quality" -maxrate "$maxrate" -bufsize "$buffer" \
    -movflags +faststart "$out/$name.mp4"
}
encode chairside 1200:800 20 3400k 5400k
encode chairside-mobile 720:480 20 1550k 2250k
cwebp -quiet -q 85 "$frames/chairside-0001.png" -o "$out/chairside.webp"
cwebp -quiet -resize 720 480 -q 82 "$frames/chairside-0001.png" -o "$out/chairside-mobile.webp"
cwebp -quiet -resize 960 640 -q 84 "$frames/chairside-0378.png" -o "$out/chairside-title.webp"
