---
paths:
  - "src/particules.js"
---

# `src/particules.js`

Particules (fumée, feuilles, gravillons, eau de la fontaine), ombres de contact (`Taches`), traces de pneus (`Traces`), en instances, sans allocation pendant le jeu ; ce que soulève le véhicule conduit (`EffetsVehicule` : échappement, dérapage, feuilles, gravillons).

Les flammes du mode sport (`Flammes`, 02/12/2026) : trois plans croisés et un disque vu de derrière, chaque face doublée à l'envers, en couleurs par sommet (un cœur bleu au pot, blanc, jaune, orange, un rouge qui s'éteint), un halo orangé faible (la nuit, il éclaire le pare-chocs et la route) ; la matière des taches de contact en lumière ajoutée, aucun programme de plus, un appel de dessin ; elles suivent les claquements d'audio.js : au lever de pied une bouffée de 1,5 à 1,9 m en gerbe, puis des jets d'un mètre de plus en plus courts ; 2,2 µs par image pour 24 flammes.

Les débris d'une boîte aux lettres ou d'une poubelle renversée (`Debris`, `DEBRIS`, 09/12/2026 ; mobilier.js) : onze sortes (lettre, enveloppe kraft, publicité, papier, sac, épluchure, canette, bouteille, papier froissé, sac noir, trognon), en trois instances (plaque, cylindre à 8 faces, boule), la matière des particules (aucun programme de plus), seules les plages changées partent à la carte graphique ; cachées sans débris, ni à plus de 160 m. Le papier plane (une traînée qui monte après l'élan du choc : il descend vers 1 m/s) et se balance ou se vrille ; une canette, une bouteille rebondissent puis roulent sur leur flanc ; tout bute contre les murs (`col.resoudre`). `lancer`, `poser`, `restes`, `retirer`, `vider`, `garder`, `compter`, `bruit`. Un peu plus grands que nature (de la caméra du jeu, une vraie lettre ne fait que quelques points).

Lissage du 09/12/2026 : une fumée (une particule qui monte) enfle puis rapetisse jusqu'à rien sur le dernier tiers de sa vie (elle disparaissait d'un coup à sa taille la plus grande) ; la fumée d'une cheminée (le tracteur, l'enjambeur) est claire, presque de la vapeur, menue (8 à 20 cm) et reste en arrière (30 % de la vitesse du véhicule au lieu de 80 % : de gros cubes gris volaient au-dessus du tracteur).

(12/12/2026) Le vélo du joueur marque aussi dans `Traces` (sa roue arrière, la roue 0, une trace de 4 à 6,5 cm) et émet par `Particules.emettre` (velos.js `effetsGlisse`) ; `EffetsVehicule` ne le voit pas.

(24/12/2026) `emettre(..., sol, r)` : l'angle de départ peut être donné (la buée de meteo.js : aucun tirage du jeu).

(26/12/2026) L'échappement du tracteur : un seul point, `v.m.echappement` ([x, y, z] dans le repère du modèle, engins.js) ; les deux cheminées qui fumaient à tour de rôle sont parties.

Une électrique (`v.m.elec`) ne fait aucune fumée, ni au démarrage ni en roulant (27/12/2026).

(27/12/2026) Ce qui monte (gravité négative : fumée, poussière, vapeur, buée) et l'eau (`EAUX`, d'après sa couleur) ne sont plus des cubes : des bouffées rondes tournées vers la caméra (`FUMEE`, maillage `fumées`), effilochées par `GRAIN`, éclairées, fondues dans la brume et au ras du sol ; tous paliers. Le reste (mottes, éclats, feuilles) garde ses cubes. `soleil(force)` : les poussières en suspension, visibles à contre-jour, sur ordinateur, de jour, dehors (main.js `avantRendu`).
