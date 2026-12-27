---
paths:
  - "src/remorque.js"
---

# `src/remorque.js`

(Mission 4 : le matériel du comité des fêtes, `MATERIEL`, `pieceMateriel` : deux piles de cinq tables pliantes, les bancs, la sono (deux enceintes debout, la table de mixage, les pieds, l'enrouleur, le bac des nappes) ; sur la remorque et en tas sur la place, `materielSol`, `montrerMateriel` par la plage de dessin, `pieceSeule` portée.)

Le transpalette du domaine (`transpalette`, `TRANSPALETTE` : un gerbeur électrique à plateforme, même interface que le chariot élévateur ; Marc s'y tient debout, les mains au timon).

La remorque de palox (mission 3) : plateau à ridelles, timon et anneau, béquille, tandem, six palox de bouteilles tirées-bouchées, ou habillées (`habillerPalox` : capsule bordeaux, étiquette) ; `Attelage` : posée, c'est une boîte du décor (`retirer` : plus là du tout ; `vider` : sans ses palox, rangée) ; attelée (`atteler(tr)`), elle suit le tracteur (cinématique à timon, sans portefeuille, posée sur le relief), bute contre le décor, les véhicules et les voitures, repousse les piétons (`pousser`), alourdit le tracteur ; `peutAtteler` ; `etapesAttelerAide` (on reste au volant : le tracteur fait sa manœuvre s'il y en a une, recule sur l'anneau, celui qui aide va au timon, lève la béquille, met la goupille, fait signe), `etapesDeteler` (gestes) ; `chemin`, `parPoses`.

Le chariot élévateur (`chariot`, mât, fourches, `asseoir`) et `Dechargement` : il rentre les six palox de la remorque près de la ligne d'habillage, conduit par Julien (`vite`, `finir` pour une reprise, `vider` : la nuit, les palox repartent sur la remorque) ; au chai du domaine (`L.chai`, `habille`) : Marc et le transpalette, l'autre manœuvre (quart de tour en arrière, la grande porte, deux palox par pile devant les cuves).

La mairie (29/11/2026) : la palette du matériel (2,6 x 1,2 m, deux piles sanglées, la sono et sa caisse ; `charges`, `placerCharge`, `montrerCharge`, `surRemorque`, `CHARGE_MARC`), le voyage du chariot (`Levage`, `poseLevage`, `etapesRidelle`, `poserAuSol`) ; la conduite commune du chariot dans `Manoeuvre`, dont `Dechargement` hérite (`moteur(x, z, roule, leve)` : son bruit, tous les quarts de seconde, s'il en a un) ; `chariot(couleur)` ; monter sur le chariot par le marchepied et s'asseoir, en descendre du même côté (`etapesMonterChariot`, `etapesDescendreChariot` : la pose debout mêlée à la pose au volant).

(12/12/2026) La citerne de vrac (mission 5) : `citerneVrac()` (inox, sa virole et ses fonds, cerclages, berceaux, passerelle et garde-corps, trous d'homme, échelle, la vanne rouge à l'arrière, le tube de niveau, `niveau`), dans le groupe de la remorque, cachée hors de la mission 5 ; `montrerCiterne(R, on)` (les palox et le matériel cachés), `niveauCiterne(R, k)`, `VANNE` (la vanne et la place de celui qui la manœuvre, dans le repère de la remorque) ; `Attelage.aligner()` (la remorque attelée posée d'un coup dans l'axe du tracteur : mission5.js, derrière un fondu).

(26/12/2026) L'attelage ne se fige plus : `heurte` rend ce qui est touché ; ce que le plateau recouvre déjà (`relever`) ne le retient plus, il s'en dégage ; le tracteur déplacé d'un coup (plus de 3 m), la remorque se remet droite (`aligner`) ; elle voit toute la circulation (`AUTOS` : le car, les voitures du château) et plus seulement celle de la départementale. `peutReculer` et `genee` : la place derrière, la place où la reposer (pilote.js, main.js `secourir`). La nuit, les palox de l'habillage laissés attelés loin du domaine reviennent au bord de l'allée, comme la citerne (main.js `dormir`).

(28/12/2026) `heurte` arrête aussi quand un coin du plateau dépasse le bord de l'eau (relief.js `permis`, seulement au sud de z = 220) : la remorque et la citerne ne vont pas dans la Loire, en reculant non plus.

(27/12/2026) `Navette` : un chariot entre des places au sol et le plateau, dans les deux sens (`sens` : 1 charge, -1 décharge), la remorque attelée ; `paloxPoses(places, habille)` : les palox posés à des places, en instances (`userData.montrer(n)`) ; `placerChariot(ch, P, col, niv)` : `niv`, l'étage (les Caves). `mains` et `parPoses` servent aussi aux missions 5 et 6.
