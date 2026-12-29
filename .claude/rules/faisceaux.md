---
paths:
  - "src/faisceaux.js"
  - "src/rive.js"
  - "scripts/essai-rive.mjs"
---

# `src/faisceaux.js` et `src/rive.js`

(29/12/2026) La lumière qu'on voit dans l'air et la rive sud qu'on entend.

- `creerFaisceaux(L, nom)` : des cônes additifs en instances (un appel) ; `L` : `{ x, y, z, r0, r1, h, ax, ay, az, c, f, g }` (`f` la force, `g` le groupe, réglé par `m.K`). La couleur est écrite droit à l'écran, sans les tons : elle est donnée en sRGB, sinon l'ambre vire au rouge.
- `creerPoussieres(N)` : des points qui suivent la caméra, tout au shader. Dans les Caves : 420, 160 sur téléphone.
- Où : les lanternes du quai et du pont, la nuit (`L.loire.sud.brume`, réglées par `Rive`) ; dans les Caves, sous chaque suspension, au portail et au puits (souterrain.js `air`).
- `Rive` (main.js `jeu.rive`), un calcul quatre fois par seconde : le bruit du fleuve d'après la distance à la berge (plus bas au volant, plus clair sur le pont), les mouettes et les choucas le jour, le travail dans les Caves de 8 h à 18 h (maillet, fût roulé, bouteilles). Les sons : audio.js `fleuve`, `mouette`, `choucas`, `cave`, tous synthétisés.
- Banc `rive` : chaque effet jugé sur l'image, avec puis sans. `DEFAUT=lisse|feuilles|faisceaux|miroir|ombre|son` : chacun fait tomber son contrôle. Captures aux mêmes cadrages : `node scripts/essai-rive.mjs dossier` (`VUES`, `HEURES`, `QUALITE`).
