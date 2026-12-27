---
paths:
  - "src/engins-pretes.js"
---

# Les engins qu'on prend et qu'on rend (`src/engins-pretes.js`, 27/12/2026)

Teddy : « On peut vraiment conduire et voler tous les véhicules du jeu. » Quatre engins qui ne se conduisaient pas :

- `e0` le chariot de la tonnellerie (figé dans le décor ; monde.js `lieux.enginTonnellerie`, ses triangles, sa boîte, sa tache), `eJ` celui de Julien (`mChariot`), `eM` celui de la mairie (fete.js, seulement quand il est sorti), `eT` le gerbeur du domaine (`mTP`, conduit debout : `poste.debout`, anim.js ; `MONTEES.gerbeur`, gestes.js ; `TEMPERAMENTS.gerbeur` ; électrique).
- Pris : l'original caché (`ch.pris`, `voirChariot` le respecte), un vrai à sa place (cooperative.js `machineConduite`, main.js `Machine`), `v.machine` = son numéro. Sauvegardé comme une machine de la coopérative (`src` commence par `e`).
- Rendu : le lendemain à 6 h (`rendreMachines`), ou tout de suite par `rendreEngin(id)` : à appeler avant tout ce qui se sert de `mChariot`, `mTP` ou du chariot de la mairie (fait dans `jeu.remorque.ranger`, `habillee`, `jeu.marc.attendre`, `ranges`, `jeu.chariot.lancer`, fete.js `mairie`, `possible`). Si on est dessus, on se retrouve à pied à côté.
- Pendant que quelqu'un s'en sert (`occupe`), l'étiquette le dit (textes.js `ENGINS.sert`) et le toucher donne la raison.
- `eP` : le tracteur levé sur le pont de l'atelier de la CUMA, une roue démontée : jamais prenable, l'étiquette dit pourquoi.

L'inventaire (banc `tousvehicules`) : toute vraie roue porte `geometry.userData.roue` (engins.js `roue`, `figer` ; cooperative.js `pneu` ; remorque.js `paire`) ; celles du décor sont notées par monde.js (`lieux.rouesPosees`). Une roue loin de tout véhicule prenable, et hors des exceptions écrites dans le banc, le fait échouer. Ne se conduisent pas : les remorques et la citerne (tractées), le tracteur du pont, les brouettes, la charrette, les chariots de courses (poussés), la trottinette des bureaux de Solumatic, les jeux d'enfants.
