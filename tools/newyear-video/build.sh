#!/usr/bin/env bash
# Builds the New Year 2027 video (see README.md in this folder). The video is silent: no audio track.
#   dist/  widescreen HD 1920x1080 and upright 1080x1920 copies for the church to share, and the YouTube thumbnail
#          for the sermon "2027, The Year of Elevation"; NOT published on the website
# Takes about 15 minutes. Needs node + Playwright (Chromium) and ffmpeg.
set -euo pipefail
cd "$(dirname "$0")"

NAME=lifesource-new-year-2027
DIST=dist
WORK=${WORK:-$(mktemp -d)}
mkdir -p "$DIST" "$WORK"
echo "Working files in $WORK"

echo "1/3  Widescreen 1920x1080"
node render.js video 1920 1080 "$WORK/master-landscape.mp4"
echo "2/3  Upright 1080x1920"
node render.js video 1080 1920 "$WORK/master-vertical.mp4"

echo "3/3  Encoding (silent: no audio track)"
X264=(-c:v libx264 -preset slow -tune film -x264-params aq-mode=3 -pix_fmt yuv420p -profile:v high -an -movflags +faststart)
# Full HD, for projecting in church, YouTube and Facebook
ffmpeg -hide_banner -loglevel error -y -i "$WORK/master-landscape.mp4" "${X264[@]}" -crf 20 -maxrate 10M -bufsize 20M "$DIST/$NAME-hd.mp4"
# Upright, for WhatsApp Status, Instagram / Facebook Stories, TikTok and Reels
ffmpeg -hide_banner -loglevel error -y -i "$WORK/master-vertical.mp4" "${X264[@]}" -crf 21 -maxrate 8M -bufsize 16M "$DIST/$NAME-vertical.mp4"

# The thumbnail of the sermon video (POSTERS.thumbnail in scene.js)
node render.js poster 1280 720 thumbnail "$DIST/lifesource-2027-year-of-elevation-sermon-thumbnail.jpg"

ls -lh "$DIST"
