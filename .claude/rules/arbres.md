---
paths:
  - "src/arbres.js"
---

# `src/arbres.js`

Les arbres en décembre (02/12/2026 ; le jeu se passe du 8 au 20 décembre, les vignes au repos, les arbres avaient encore leurs couleurs d'automne) : les feuillus presque nus (`arbreHiver(espece, x, y, z, h, o)` : le tronc et son empattement, les charpentières, les branches, les rameaux, des tubes qui s'effilent et se ramifient d'après l'espèce : platane, chêne, tilleul, érable, charme, charme en colonne, bouleau aux rameaux pendants, peuplier d'Italie, fruitier) ; ce qui se voit de loin (10 cm de rayon et plus) va avec le décor et porte une ombre, les branches fines et les rameaux sont un détail (`userData.detail` 0,16, dessiné à moins d'environ 55 m au palier moyen, sans ombre).

La masse des brindilles (`Ramures`, `MAT_RAMURE` : une enveloppe transparente vers le bout des branches, une seule face, sans ombre, au vent avec les branches ; une texture de brindilles dessinée au démarrage, 256 x 256, plus dense au cœur, qui s'allume à contre-jour ; la densité suit |N·V| et se dissout vers la silhouette, où seuls des rameaux dépassent : plus de bulle ; l'éclairage de dehors, `LUMIERE_DEHORS` ; fusionnées par cases de 256 m).

Les chênes et les charmes gardent une part de feuilles sèches brun roux (le vieux chêne de la cour, moins), du gui dans les peupliers et les fruitiers ; le cèdre en étages (`cedre`) ; les feuilles mortes au pied (`Tapis` : un maillage qui multiplie la couleur du sol, plus léger sous les platanes des trottoirs, effacé au loin).

Planté par monde.js `planter` (les tirages au sort de chaque arbre d'avant refaits dans le même ordre : le monde n'a pas bougé) et quartier.js.

Les persistants restent verts (pins, ifs, buis, haies).

(24/12/2026) Les enveloppes de brindilles blanchissent avec le givre et la neige (`uGivre`, `uNeige`, meteo.js), un peu plus fournies.

(01/01/2027) Le cèdre : son premier étage de rameaux à 4,5 m (2,5 avant), les suivants resserrés (tous les 0,53 m), la cime à la même hauteur, le tronc qui se divise vers 4,5 m. À pied sous celui du parking du domaine, la caméra (à 3 m) entrait dans ses deux premiers plateaux (« une haie à côté des voitures garées »).
