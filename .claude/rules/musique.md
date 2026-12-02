---
paths:
  - "src/musique.js"
---

# `src/musique.js`

Le catalogue et le lecteur de la vraie musique (Teddy, 29/11/2026 : « mettre des musiques libres de droits en radio et à la fête, sans alourdir le jeu ; de la musette, de l'électro et du rock ») : 13 morceaux de Free Music Archive (John Bartmann, CC0 ; JMHBM, CC BY 4.0) et d'Incompetech (Kevin MacLeod, CC BY 4.0), licences lues sur la page de chaque morceau le 29/11/2026 ; dans `musique/` (MP3 mono 56 kbit/s, -16 LUFS, 12,6 Mo ; `CREDITS.md` ; `scripts/musique.sh` les réencode).

Rien n'est chargé avant d'écouter : un élément audio en `preload="none"` pour la radio, un pour la sono, branchés sur le contexte audio, un morceau à la fois, lâché après 20 s sans écoute ; sur Pages et localhost en relatif, ailleurs (file://, Artifact) `https://professeurt.github.io/Solugame/musique/`, sinon les airs composés (nouvel essai après 2 min) ; un banc ne va pas chercher les fichiers (`MUSIQUE=1` : un petit serveur local).

Le titre et l'auteur dans le bandeau de la radio (le crédit CC BY), les « Crédits musique » dans les Réglages du téléphone.

La station gardée dans le navigateur (`tournee-generale-station`). `CL.son`.
