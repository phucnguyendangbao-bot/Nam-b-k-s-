#!/bin/sh
# Nén bản cho web và ảnh chờ, đặt vào public/media/intro của site.
# 1080p (màn rộng) ở chất lượng cao; 720p cho màn ngang nhỏ; bản dọc 1080×1920 cho điện thoại.
set -e
D=../../public/media/intro
mkdir -p $D
X="-c:v libx264 -preset slow -tune film -profile:v high -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart"
ffmpeg -y -loglevel error -i out/intro-1080.mp4 $X -crf 20 $D/intro-1080.mp4
ffmpeg -y -loglevel error -i out/intro-1080.mp4 -vf scale=1280:720:flags=lanczos $X -crf 23 $D/intro-720.mp4
ffmpeg -y -loglevel error -i out/intro-portrait-1080.mp4 $X -crf 22 $D/intro-portrait-1080.mp4
ffmpeg -y -loglevel error -ss 0.9 -i out/intro-1080.mp4 -frames:v 1 -q:v 3 $D/poster.jpg
ffmpeg -y -loglevel error -ss 0.9 -i out/intro-portrait-1080.mp4 -frames:v 1 -q:v 3 $D/poster-portrait.jpg
rm -f $D/intro-portrait-720.mp4
