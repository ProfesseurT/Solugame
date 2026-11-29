#!/bin/bash
# Réencode un morceau pour la radio et la sono du jeu (musique/, CREDITS.md) : mono, silences du début et de la fin
# coupés, volume harmonisé (-16 LUFS, crête -1,5 dB, mesuré puis appliqué en deux passes), MP3 CBR 56 kbit/s, 44,1 kHz.
# La radio (170 à 3 800 Hz) et la sono (au plus 70 à 6 500 Hz) filtrent le son : le mono et 56 kbit/s y suffisent.
# Usage : scripts/musique.sh source.mp3 musique/genre-titre.mp3 "Titre" "Auteur" "Licence, page source"
# Puis mesurer le tempo et le premier temps du fichier produit (le catalogue, src/musique.js).
set -euo pipefail
src="$1"; dst="$2"; titre="$3"; auteur="$4"; note="$5"
FF=${FFMPEG:-ffmpeg}; LAME=${LAME:-lame}
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
# les silences : au début (sous -55 dB), à la fin (on garde 0,3 s de queue)
COUPE="aformat=channel_layouts=mono,silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.3,areverse"
mes=$("$FF" -hide_banner -nostats -i "$src" -af "$COUPE,loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')
v(){ echo "$mes" | sed -n "s/.*\"$1\" : \"\([^\"]*\)\".*/\1/p"; }
"$FF" -hide_banner -v error -i "$src" -af "$COUPE,loudnorm=I=-16:TP=-1.5:LRA=11:measured_I=$(v input_i):measured_TP=$(v input_tp):measured_LRA=$(v input_lra):measured_thresh=$(v input_thresh):offset=$(v target_offset):linear=true,aresample=44100" \
  -ac 1 -c:a pcm_s16le "$tmp/m.wav"
"$LAME" --quiet -m m -b 56 --cbr -q 2 --noreplaygain --id3v2-only --tt "$titre" --ta "$auteur" --tc "$note" "$tmp/m.wav" "$dst"
