---
paths:
  - "src/collisions.js"
---

# `src/collisions.js`

Collisions au sol en 2D (boîtes alignées, boîtes tournées `boiteO` pour les maisons de biais et les murs du village du château, rangs de vigne, limites). `resoudre(p, r, sansVehicules, y)` : sans les boîtes marquées `vehicule` (les voitures garées sont des corps, chocs.js).

Une boîte peut ne compter qu'en dessous d'une hauteur (`sous`) ou qu'au-dessus (`sur`) : le tunnel de la Garenne à deux étages ; `dedans(x, z, y)` ; `etager(b, y)` : la boîte d'une voiture garée sur la colline, au-dessus du tunnel, ne compte qu'à son étage.

(18/12/2026) Sauter et enjamber (saut.md) : une boîte peut dire sa hauteur, `b.h` (m ; 0 : inconnue, déclaré dans chaque boîte). `franchissable(b)` : `0 < b.h <= H_MAX` (1,1 m) ; seules ces boîtes se franchissent à pied. `bloque(x, z, r, y)` : le cercle touche-t-il une boîte qu'on ne franchit pas, ou sort-il du monde permis (ne pousse rien) ; les filtres `sous` et `sur` (les étages de la maison, le tunnel) y valent comme dans `resoudre`. Hauteurs notées : le muret du portail du domaine 1,1, les murets de l'aire de remplissage 0,33, les barrières de l'école 1,02, le mur du parc du château 1,05, la balustrade du belvédère 1,02, le muret de la tonnellerie le long de la route 0,88 (monde.js) ; la clôture de l'aire de jeux 1,0 (quartier.js) ; le muret de la cuvette de la coopérative 0,35 (cooperative.js). Sans hauteur, donc infranchissables : les murs de bâtiment et de la maison (et sa rampe, ses meubles), les murs de jardin du bourg (2,1 m), les clôtures de Solumatic et de la coopérative (2 m), la palissade de la tonnellerie (1,2 m), la grille et les piles de l'église, toutes les haies (même de 0,75 m), le rond du chêne, les parapets et garde-corps du tunnel, les piliers du portail, les bancs, les bornes, les véhicules.

(01/01/2027) `masque(x, z, y)` : la hauteur devinée (à l'emprise : une boîte ne dit pas sa hauteur) de ce qui masque la caméra sans être un bâtiment : 3,2 m pour un véhicule de plus de 5,5 m et pour ce qui fait au moins 1 m sur 2,5 m, 2,1 m pour un mur ou une haie de 3 m de long au moins, 0 pour le reste (voitures, bancs, poteaux, troncs, ce qu'on franchit). Sert à camera.js `suivre`, à pied.
