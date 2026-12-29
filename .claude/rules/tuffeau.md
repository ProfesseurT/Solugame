---
paths:
  - "src/tuffeau.js"
  - "src/feuillages.js"
---

# `src/tuffeau.js` et `src/feuillages.js`

## La roche des falaises, au dehors

(29/12/2026) `forger(renderer, bas)` : appelé une fois par main.js, avant le premier dessin ; la carte graphique dessine elle-même deux textures qui se répètent (1024, 512 sur téléphone) : `tRocheN` (pente en R et G, hauteur en B, rugosité en A) et `tRocheC` (la couleur). Aucune image, aucune photo. `MAT_FALAISE` les lit en trois projections, avec l'occlusion des creux et l'éclat rasant. Contexte WebGL perdu : la page se recharge (main.js), les textures sont refaites.

La forme : `Roche` (une grille fine, normales lissées ; `relief(x, y)` la pousse), rendue par zones ; rivesud.js `falaise` la monte. La roche recule autour des ouvertures (`nu`, `platsDe`).

## Les feuillages découpés

`feuillages.js` peint une planche de 1024 (lierre, herbe, fougère, touffe) ; découpe alpha dans le shader. `feuillages(F, zoneDe, nom)` rend un maillage par zone. Ils reçoivent l'ombre et n'en portent pas.

Une matière neuve se compile derrière l'accueil : souterrain-decor.js `temoin`.

Banc `rive` : `DEFAUT=lisse` (la roche sans relief), `feuilles`.
