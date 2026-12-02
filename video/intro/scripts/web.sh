#!/bin/sh
# Nén bản cho web (720p, ~2,3 MB) và ảnh chờ, đặt vào public/media/intro của site.
set -e
D=../../public/media/intro
mkdir -p $D
ffmpeg -y -loglevel error -i out/intro-1080.mp4 -vf scale=1280:720 -c:v libx264 -preset slow -crf 27 -profile:v high -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart $D/intro-720.mp4
ffmpeg -y -loglevel error -i out/intro-portrait-1080.mp4 -vf scale=720:1280 -c:v libx264 -preset slow -crf 27 -profile:v high -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart $D/intro-portrait-720.mp4
ffmpeg -y -loglevel error -ss 0.9 -i out/intro-1080.mp4 -frames:v 1 -vf scale=1280:720 -q:v 4 $D/poster.jpg
ffmpeg -y -loglevel error -ss 0.9 -i out/intro-portrait-1080.mp4 -frames:v 1 -vf scale=720:1280 -q:v 4 $D/poster-portrait.jpg
