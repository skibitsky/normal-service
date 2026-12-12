#!/bin/bash
# Rendered sources are full-range JPEGs. Convert to limited-range BT.709 for MP4.
set -euo pipefail
ffmpeg="${FFMPEG:-build/media-tools/node_modules/@ffmpeg-installer/darwin-arm64/ffmpeg}"
probe="${FFPROBE:-build/media-tools/node_modules/@ffprobe-installer/darwin-arm64/ffprobe}"
if [[ ! -x "$ffmpeg" ]]; then ffmpeg=ffmpeg; fi
if [[ ! -x "$probe" ]]; then probe=ffprobe; fi
mkdir -p Trailers
encode() {
  local mode="$1" label="$2"
  local target="Trailers/Normal Service - $label.mp4"
  "$ffmpeg" -y -hide_banner -loglevel error -nostdin -framerate 30 -start_number 0 \
    -i "build/trailer/$mode/%04d.jpg" -i build/trailer/theme.wav -t 30.0 \
    -map 0:v:0 -map 1:a:0 \
    -vf "scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,format=yuv420p,setsar=1" \
    -c:v libx264 -preset slow -threads 10 -profile:v high -level:v 4.1 \
    -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv \
    -crf 16.7 -maxrate 3860k -bufsize 5790k -g 60 -keyint_min 10 \
    -force_key_frames '0,3,4,6.766667,7.533333,8.3,9,11.4,12.5,15.2,16.3,18,20.766667,21.5,22.266667,22.966667,26' \
    -af "volume=6dB" -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart \
    -metadata title="Normal Service — Official Trailer" -metadata comment="In-game footage and original music. Laughter excerpt by sagetyrtle (CC0)." "$target"
  "$probe" -v error -show_entries format=duration,size:stream=codec_name,profile,pix_fmt,width,height,channels,r_frame_rate,nb_frames,duration,sample_rate -of json "$target" | tee "build/trailer/$mode.json"
  "$ffmpeg" -v error -xerror -i "$target" -f null -
}
encode portrait 'Vertical'
encode wide 'Widescreen'
cp build/trailer/portrait/0842.jpg 'Trailers/Normal Service - Vertical.jpg'
cp build/trailer/wide/0842.jpg 'Trailers/Normal Service - Widescreen.jpg'

# Only the widescreen cut is published on the project site.
mkdir -p docs
cp 'Trailers/Normal Service - Widescreen.mp4' docs/trailer.mp4
cp 'Trailers/Normal Service - Widescreen.jpg' docs/cover.jpg
