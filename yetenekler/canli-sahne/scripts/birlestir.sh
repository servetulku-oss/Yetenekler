#!/bin/bash
# birlestir.sh <proje> <çıktı.mp4>: ses miksini kurar, parçaları birleştirir, ölçer. PY=numpy/scipy/soundfile kurulu Python.
B=$(cd "$(dirname "$0")" && pwd); P=$(cd "$1" && pwd); O=$(realpath -m "$2"); PY=${PY:-python3}
L=${SES:-$(ls -d ~/.claude/plugins/synced/*/motion-graphics-main/skills/sound-effects/sfx 2>/dev/null | head -1)}; [ -d "$L" ] || { echo "Ses kütüphanesi yok: SES=<klasör> ver"; exit 1; }
"$PY" "$P/efekt.py" "$L" "$P/renders/ses.wav" || exit 1
n=$(python3 -c "import json,sys;print(len(json.load(open(sys.argv[1]))['sahneler']))" "$P/bolum.json"); d=$(python3 -c "import json,sys;print(json.load(open(sys.argv[1]))['kesme'][-1])" "$P/bolum.json")
for i in $(seq "$n"); do [ -s "$P/renders/$i.mp4" ] || { echo "Eksik parça: $i" >&2; exit 1; }; echo "file '$P/renders/$i.mp4'"; done > "$P/renders/liste.txt" || exit 1
ffmpeg -v error -y -f concat -safe 0 -i "$P/renders/liste.txt" -i "$P/renders/ses.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -t "$d" -movflags +faststart "$O" && "$PY" "$B/denetle.py" "$P" "$O"
