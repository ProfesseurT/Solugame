---
paths:
  - "src/particules.js"
---

# `src/particules.js`

Particules (fumée, feuilles, gravillons, eau de la fontaine), ombres de contact (`Taches`), traces de pneus (`Traces`), en instances, sans allocation pendant le jeu ; ce que soulève le véhicule conduit (`EffetsVehicule` : échappement, dérapage, feuilles, gravillons).

Les flammes du mode sport (`Flammes`, 02/12/2026) : trois plans croisés et un disque vu de derrière, chaque face doublée à l'envers, en couleurs par sommet (un cœur bleu au pot, blanc, jaune, orange, un rouge qui s'éteint), un halo orangé faible (la nuit, il éclaire le pare-chocs et la route) ; la matière des taches de contact en lumière ajoutée, aucun programme de plus, un appel de dessin ; elles suivent les claquements d'audio.js : au lever de pied une bouffée de 1,5 à 1,9 m en gerbe, puis des jets d'un mètre de plus en plus courts ; 2,2 µs par image pour 24 flammes.
