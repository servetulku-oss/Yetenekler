#!/bin/bash
# onizle.sh <proje> <çıktı.jpg> <saniye,saniye,...>: kareleri alıp tek sayfada birleştirir. Bir çağrıda en çok 4 kare iste.
B=$(cd "$(dirname "$0")" && pwd); O=$(mktemp -d); python3 "$1/uret.py" "$1" || exit 1
bash "$B/hf.sh" "$1" snapshot --no-end -o "$O" --at "$3" > "$O/log" 2>&1; ls "$O"/frame-*.png >/dev/null 2>&1 || { tail -5 "$O/log"; exit 1; }
n=$(ls "$O"/frame-*.png | wc -l); ffmpeg -v error -y -pattern_type glob -i "$O/frame-*.png" -vf "scale=540:-1,tile=${n}x1:padding=6:color=white" -frames:v 1 "$2" && echo "$2 ($n kare)"
