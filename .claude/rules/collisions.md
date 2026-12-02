---
paths:
  - "src/collisions.js"
---

# `src/collisions.js`

Collisions au sol en 2D (boîtes alignées, boîtes tournées `boiteO` pour les maisons de biais et les murs du village du château, rangs de vigne, limites). `resoudre(p, r, sansVehicules, y)` : sans les boîtes marquées `vehicule` (les voitures garées sont des corps, chocs.js).

Une boîte peut ne compter qu'en dessous d'une hauteur (`sous`) ou qu'au-dessus (`sur`) : le tunnel de la Garenne à deux étages ; `dedans(x, z, y)` ; `etager(b, y)` : la boîte d'une voiture garée sur la colline, au-dessus du tunnel, ne compte qu'à son étage.
