#!/usr/bin/env bash
# Rebuild everything. Optional: put a transparent cut-out of the real bottle at assets/bottle.png first.
set -e; cd "$(dirname "$0")"
node render.mjs --preview
node score.mjs 0.87
node render.mjs
ffmpeg -y -loglevel error -i video_only.mp4 -i score.wav -c:v libx264 -pix_fmt yuv420p -crf 18 -c:a aac -b:a 192k -shortest -movflags +faststart omega3_dog.mp4
ffprobe -v error -show_entries format=duration:stream=codec_type,width,height -of compact omega3_dog.mp4
