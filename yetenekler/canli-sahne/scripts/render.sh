#!/bin/bash
# render.sh <proje> [sahne no...]: sahneleri sırayla <proje>/renders/<no>.mp4 olarak üretir. Hazır olanı atlar; yeniden üretmek için dosyayı sil.
# Uzun sürer (1 sn video yaklaşık 50-90 sn): arka planda çalıştır.
B=$(cd "$(dirname "$0")" && pwd); P=$(cd "$1" && pwd); shift; mkdir -p "$P/renders"; python3 "$P/uret.py" "$P" || exit 1
python3 -c "import json,sys;c=json.load(open(sys.argv[1]))['kesme'];[print(i+1,a,b) for i,(a,b) in enumerate(zip(c,c[1:]))]" "$P/bolum.json" | while read -r i a b; do
  [ $# -gt 0 ] && [[ " $* " != *" $i "* ]] && continue; o="$P/renders/$i.mp4"; [ -s "$o" ] && { echo "$i hazır"; continue; }
  s=$(date +%s); bash "$B/hf.sh" "$P" render --start "$a" --end "$b" --fps 30 --crf 17 -o "$P/renders/_$i.mp4" > "$P/renders/$i.log" 2>&1 < /dev/null && mv "$P/renders/_$i.mp4" "$o"
  [ -s "$o" ] && echo "$i ($a-$b) $(( $(date +%s)-s )) sn" || { echo "$i BAŞARISIZ"; tail -3 "$P/renders/$i.log"; }; done
