---
paths:
  - "src/village.js"
---

# `src/village.js`

(Une voiture du tour heurtée (chocs.js) : `rattacher`, `revenir`, comme celles de la départementale ; 01/12/2026.)

Le village du château qui vit (Teddy, 25/11/2026) : aux trois terrasses, des gens attablés (un verre à la main, ils boivent de temps en temps ; ils regardent leur voisin, le serveur, qui passe), un serveur par terrasse (chemise blanche, tablier noir, son plateau : de la porte à une table par l'allée entre les deux rangs, et retour) ; des touristes (`Touriste` : un passant qui flâne sur le bord intérieur de la route du tour, dans la cour d'honneur, dans l'allée du châtelet, et prend le château en photo, un flash ; il s'écarte du véhicule, mode WTF compris : main.js `passantVit`) ; au belvédère, deux sur les bancs, deux à la balustrade ; deux voitures (`VoitureTour` : un chemin d'un point par mètre, de la départementale au tour par la file de droite, le tour dans le sens inverse des aiguilles d'une montre, la descente ; la vitesse d'après la courbure ; elles s'arrêtent devant ce qui leur barre la route et klaxonnent, s'allument la nuit, attendent au stop d'en bas et remontent quand personne ne regarde ; on les emprunte, une autre arrive 20 s plus tard ; devant un poteau couché, `poteaux` : elles s'arrêtent, le contournent par l'autre file au pas si rien ne vient en face, sinon attendent, et se rabattent derrière si quelqu'un arrive).

Les gens créés quand on approche (deux par image), animés de près, une image sur trois plus loin, cachés au-delà de 260 m ; terrasses de 11 h à 23 h, touristes de 8 h 30 à 19 h 30.
(27/12/2026) Les gens du château (sauf les serveurs) sont dans `gens` des rencontres (rencontres.js, sorte `chateau`) : leurs répliques `VILLAGE` y sont reprises ; un touriste qu'on aborde ne sort pas son téléphone (`t.photo` remis à faux).

(31/12/2026, l'audit) Un seul parle à la fois dans le village (`tDit`, 5 s) et chacun part de son rang de réplique : trois touristes disaient « Quel château ! » d'une seule voix. Une heure et demie après l'heure (terrasse 21 h 30, balade 19 h 30), ceux qu'on regarde encore s'en vont quand même, l'un après l'autre (`tard`) : qui restait sur place voyait la terrasse pleine jusqu'au matin. Banc `chateau` : trois touristes autour du joueur, resté sur place jusqu'à 3 h.
