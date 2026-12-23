#!/usr/bin/env bash
# Builds the Christmas video (see README.md in this folder).
#   ../../video/  the copy that plays on the website, and its poster / thumbnail / link-preview images
#   dist/         full-quality HD and upright copies for the church to share, and the YouTube stills (end screen,
#                 channel banner, sermon thumbnail); NOT published on the website
# Takes about 10-15 minutes. Needs python3 + numpy, node + Playwright (Chromium), and ffmpeg.
set -euo pipefail
cd "$(dirname "$0")"

NAME=lifesource-christmas-2026
OUT=../../video
DIST=dist
WORK=${WORK:-$(mktemp -d)}
mkdir -p "$OUT" "$DIST" "$WORK"
echo "Working files in $WORK"

echo "1/5  Soundtrack"
python3 soundtrack.py "$WORK/soundtrack.wav"
# Two-pass loudness normalisation to -16 LUFS (a comfortable level on phones and social media).
read -r I TP LRA TH OFF < <(ffmpeg -hide_banner -nostats -i "$WORK/soundtrack.wav" \
    -af loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p' |
  python3 -c 'import json,sys; d=json.load(sys.stdin); print(d["input_i"], d["input_tp"], d["input_lra"], d["input_thresh"], d["target_offset"])')
ffmpeg -hide_banner -loglevel error -y -i "$WORK/soundtrack.wav" \
  -af "loudnorm=I=-16:TP=-1.5:LRA=11:measured_I=$I:measured_TP=$TP:measured_LRA=$LRA:measured_thresh=$TH:offset=$OFF:linear=true,aresample=48000" \
  -c:a aac -b:a 192k "$WORK/soundtrack.m4a"

echo "2/5  Landscape 1920x1080"
node render.js video 1920 1080 "$WORK/soundtrack.m4a" "$WORK/master-landscape.mp4"
echo "3/5  Vertical 1080x1920"
node render.js video 1080 1920 "$WORK/soundtrack.m4a" "$WORK/master-vertical.mp4"

echo "4/5  Encoding"
X264=(-c:v libx264 -preset slow -tune film -x264-params aq-mode=3 -pix_fmt yuv420p -profile:v high)
# Full HD, for projecting in church, YouTube and Facebook
ffmpeg -hide_banner -loglevel error -y -i "$WORK/master-landscape.mp4" "${X264[@]}" -crf 20 -maxrate 8M -bufsize 16M \
  -c:a aac -b:a 160k -movflags +faststart "$DIST/$NAME-hd.mp4"
# Vertical, for WhatsApp Status, Instagram / Facebook Stories, TikTok and Reels
ffmpeg -hide_banner -loglevel error -y -i "$WORK/master-vertical.mp4" "${X264[@]}" -crf 21 -maxrate 6M -bufsize 12M \
  -c:a aac -b:a 128k -movflags +faststart "$DIST/$NAME-vertical.mp4"
# 720p, played on the website (smaller, kinder to mobile data)
ffmpeg -hide_banner -loglevel error -y -i "$WORK/master-landscape.mp4" -vf scale=1280:720:flags=lanczos "${X264[@]}" -crf 23 -maxrate 3M -bufsize 6M \
  -c:a aac -b:a 128k -movflags +faststart "$OUT/$NAME-web.mp4"

echo "5/5  Poster, preview images and the YouTube stills"
ffmpeg -hide_banner -loglevel error -y -ss 41.5 -i "$WORK/master-landscape.mp4" -frames:v 1 -vf scale=1280:720:flags=lanczos -q:v 3 "$OUT/$NAME-poster.jpg"
ffmpeg -hide_banner -loglevel error -y -ss 41.5 -i "$WORK/master-landscape.mp4" -frames:v 1 -vf scale=1200:630:force_original_aspect_ratio=increase:flags=lanczos,crop=1200:630 -q:v 3 "$OUT/$NAME-share.jpg"
ffmpeg -hide_banner -loglevel error -y -ss 41.5 -i "$WORK/master-landscape.mp4" -frames:v 1 -vf scale=640:360:flags=lanczos -q:v 4 "$OUT/$NAME-thumb.jpg"
# The closing still for the Sunday service stream on YouTube (POSTERS.youtube in scene.js), in 1080p and 4K
node render.js poster 1920 1080 youtube "$DIST/$NAME-youtube-end-screen.png"
node render.js poster 3840 2160 youtube "$DIST/$NAME-youtube-end-screen-4k.png"
# The YouTube channel banner and the video thumbnail for the Christmas sermon
node render.js poster 2560 1440 banner "$DIST/$NAME-youtube-banner.png"
node render.js poster 1280 720 thumbnail "$DIST/$NAME-sermon-thumbnail.jpg"

ls -lh "$OUT" "$DIST"
