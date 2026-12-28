---
paths:
  - "src/musique.js"
---

# `src/musique.js`

Le catalogue et le lecteur de la vraie musique (Teddy, 29/11/2026 : « mettre des musiques libres de droits en radio et à la fête, sans alourdir le jeu ; de la musette, de l'électro et du rock ») : 13 morceaux au départ de Free Music Archive (John Bartmann, CC0 ; JMHBM, CC BY 4.0) et d'Incompetech (Kevin MacLeod, CC BY 4.0), licences lues sur la page de chaque morceau le 29/11/2026 ; dans `musique/` (MP3 mono 56 kbit/s, -16 LUFS ; `CREDITS.md` ; `scripts/musique.sh` les réencode).

Rien n'est chargé avant d'écouter : un élément audio en `preload="none"` pour la radio, un pour la sono, branchés sur le contexte audio, un morceau à la fois, lâché après 20 s sans écoute ; sur Pages et localhost en relatif, ailleurs (file://, Artifact) `https://tournee-generale-solumatic.pages.dev/musique/`, sinon les airs composés (nouvel essai après 2 min) ; un banc ne va pas chercher les fichiers (`MUSIQUE=1` : un petit serveur local).

Le titre et l'auteur dans le bandeau de la radio (le crédit CC BY), les « Crédits musique » dans les Réglages du téléphone.

Le 26/12/2026 (Teddy : « tu peux virer la radio sarment et laisser les 3 autres, mais tu vas varier un max les chansons dedans, toujours libres de droits ») : trois stations, 42 morceaux (15 musette, 13 électro, 14 rock), 45,6 Mo (ne plus grossir : le dépôt garde chaque fichier). Une station gardée qui n'existe plus : la première. Sans les fichiers, les airs composés jouent sous le nom de la station choisie.

Prendre un morceau : la licence lue sur sa page (CC0, domaine public ou CC BY ; jamais NC, ND, SA), l'œuvre et l'enregistrement libres, déposé par son auteur. Free Music Archive demande un compte pour télécharger (vu le 26/12/2026) : on ne le contourne pas (chercher sur Internet Archive, OpenGameArt, Audionautix, Incompetech ; FreePD a fermé). Écartés pour doute : les reprises (Sandi Eržen, Markus Schmitt), les « vinyl rip » marqués CC0 par un tiers, l'électro à échantillons (Special Q), les dépôts de 2024 et après sans rien sur leur fabrication (Funk Police, Pascal Regnaudin).

Le tirage (`tirer`, `lireOrdre`, `garderOrdre`) : toute la station passe avant une redite, d'une partie à l'autre aussi (`tournee-generale-airs` : ce qui reste, un ordre pour la radio, un pour la sono) ; un morceau n'en sort qu'à l'événement `playing` ; jamais deux fois de suite le même auteur. `sono: 0` : pour la radio seulement (tempo sans grille fixe, début presque muet, métal, chiptune) : le bal garde son caractère.

La station gardée dans le navigateur (`tournee-generale-station`). `CL.son`.
