#!/usr/bin/env sh
# Rigenera i brani lofi originali di Snowhaven in assets/music.
set -e
cd "$(dirname "$0")"
gcc -O3 -march=native -ffast-math -o /tmp/snowhaven-lofi lofi.c -lm
names="brina-sul-vetro il-gatto-sulla-stufa aurora-lenta binari-di-notte te-alle-cinque lanterne"
i=0
for n in $names; do
  /tmp/snowhaven-lofi $i /tmp/$n.wav
  ffmpeg -y -loglevel error -i /tmp/$n.wav -af "loudnorm=I=-16:TP=-1.5:LRA=11" -ar 44100 -c:a libmp3lame -b:a 128k ../../assets/music/$n.mp3
  i=$((i+1))
done
