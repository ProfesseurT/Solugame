---
paths:
  - "src/fumees.js"
---

# `src/fumees.js`

La fumée de toutes les cheminées de la carte (29/12/2026, Teddy : « particule GPU [...] fumée des cheminée partout »). Un seul maillage en instances, un seul appel : 24 bouffées par souche (11 au palier faible, `regler`), écrites une fois ; leur place, leur taille et leur transparence sortent du shader de sommets d'après `uTemps`. Rien n'est envoyé ni calculé d'une image à l'autre. Portée : 420 m (170 au palier faible).

- Les souches : `souche(g)` (modeles.js) marque un pot ou un chapeau ; `fusion` relève sa place dans le monde en le fondant dans le décor (`SOUCHES`). Une maison neuve fume donc toute seule si ses pots passent par `souche`. `grouper` réunit les pots d'une même souche. 258 cheminées au 29/12/2026.
- Combien fument : hiver.js `feuxA` (toutes le matin et le soir, une sur trois dans la journée, une sur cinq la nuit) ; `q`, le rang de chacune, vient de sa place.
- Banc `noel` : toutes fument à 8 h, et la fumée se lit à l'image (la même vue avec, puis sans) ; `DEFAUT=fumee` la coupe, le contrôle tombe. Une vue posée par `CL.photo` a besoin de quelques `CL.step` : sans eux, le terrain lointain manque et une fumée claire se perd sur le ciel.
