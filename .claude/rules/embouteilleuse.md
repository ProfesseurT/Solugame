---
paths:
  - "src/embouteilleuse.js"
---

# `src/embouteilleuse.js`

Le camion de L'Embouteillade (mission 6, 27/12/2026) : un semi canard et crème, 16,5 m, nom inventé (`NOM6`, aucune entreprise trouvée à ce nom). Repère de la remorque : l'origine au sol sous les essieux, +z vers le tracteur ; caisse z de -2 à 9,1, plancher 1,2, toit 3,78 ; le flanc qui s'ouvre est à -x (haut en auvent, bas en passerelle, un escalier à l'arrière). La ligne : rinceuse (z 6,1 ; elle retourne les bouteilles), tireuse à 32 becs (3,6), boucheuse (1,55), sortie (-0,75) et sa table ; la prise du vin (0,95 ; 1,42 ; -2,06).

`Embouteilleuse(scene)` : `placer(x, z, h, ht)`, `monde(x, y, z, W)`, `ouvrir(k)`, `heurter(col | null)` (ses boîtes, à refaire après l'avoir déplacé ou ouvert), `tourner(dt, v)`, `vider()`, `rater()`, `retirer()`, `sR` (où en est la mal bouchée, -1 : aucune), `nTable`, `phares(n)`. Les bouteilles : deux instances (vides, pleines) sur un trajet calculé une fois ; les manèges tournent au pas du tapis. Matières : les types existants (`T.carrosserie`, `T.lisse`), aucun nouveau : au-delà de 49, modeles.js lit un chemin de gravier.

`Recul(pts)` : un chemin suivi par les essieux, le tracteur pousse par le pivot (`placer(E, s)`, `long`). main.js : `RECUL6` (de la départementale à la cour, dépasse la place de 0,9 m pour qu'on puisse s'arrêter trop tard) et `DEPART` (le bas-côté, puis l'ouest, parcouru à l'envers).

Caché hors de la mission : aucun appel de dessin. Le passage (portail, chariot du parvis) est vérifié par le banc `embouteillage` ; déplacer un meuble de la cour ou l'arche, c'est le relancer.

## Légèreté

Hors de la mission : 21 000 sommets, jamais dessiné ; tout le lot des missions 3 et 6 (maquette à six parts et trois personnages compris) ajoute environ 150 ms à la construction du monde, 1,3 Mo de géométries, 2,7 Mo de textures. Garé dans la cour, ouvert, ligne et équipe comprises (palier haut, 1280 x 720, ombres et post-traitement compris) : 337 appels au lieu de 304, 1 237 k triangles au lieu de 1 216 k. Aucun shader de plus que sans lui (134 au démarrage à froid, les deux fois).
