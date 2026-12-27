#!/bin/bash
# hf.sh <proje> <hyperframes komutu...>: eklentideki CLI varsa onu, yoksa npx sürümünü çalıştırır.
export HYPERFRAMES_NO_TELEMETRY=1 DO_NOT_TRACK=1
cd "$1" || exit 1; shift
C=$(ls ~/.claude/plugins/synced/*/hyperframes/skills/hyperframes/scripts/plugin-cli.mjs 2>/dev/null | head -1)
if [ -n "$C" ]; then exec node "$C" "$@"; else exec npx --yes hyperframes@0.9.52 "$@"; fi
