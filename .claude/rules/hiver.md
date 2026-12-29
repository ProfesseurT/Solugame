---
paths:
  - "src/hiver.js"
---

# `src/hiver.js`

L'hiver qui se voit (24/12/2026). meteo.js pose le givre et la neige dans les matières ; ici, ce qui en dépend dans le monde. `construireHiver(K)` (monde.js, après noel.js) rend `{ lieux, fumee, traces, congeres (et bonhomme : le même maillage), maj(dt, c), regler(q), pas, roues, neigeSous, feuxA }` ; `monde.hiver`, `lieux.hiver`, `CL.hiver`. Aucune collision, aucun tirage du jeu (`hache`).

- **Les cheminées qui fument** (`lieux.cheminees` : 258, relevées dans tout le décor) : fumees.js, sur la carte graphique, partout sur la carte (29/12/2026 ; avant, sept panaches au plus, à moins de 95 m). Ici, combien fument selon l'heure (`feuxA`) et s'il y en a une à portée.
- **Les traces dans la neige** : là où la neige tient (`neigeSous` : `UNI.uNeige` à 0,5 au moins, sur l'herbe, la terre des vignes, le gravier ; pas la chaussée ni les pavés, que `cl_hiver` laisse à moitié dégagés ; pas sous un toit : le hangar, la halle du chai, ceux de la coopérative). `pas(x, z, cap, y)` : une empreinte, à gauche puis à droite (main.js `solPas` : à chaque pas du joueur ; il rend vrai dans la neige, et le pas crisse : audio.js `'neige'`). `roues(tr, largeur)` : les deux roues arrière du véhicule conduit (main.js, après `effets.maj`), une bande depuis leur dernier point. 420 bandes en instances, réserve tournante, un appel de dessin ; mélange par multiplication (elles assombrissent et bleuissent la neige, sans brouillard) ; leur teinte suit la couche, effacées quand elle a fondu.
- **La neige posée** (un seul maillage, `congeres`, posé sur le sol plat, y = 0 : sa hauteur suit la couche, `scale.y`, de 0,2 à 1 ; montré seulement avec de la neige au sol, `ETAT.neige` au-dessus de 0,05 ; à tous les paliers) : le bonhomme de neige de la cour de l'école (`lieux.bonhomme`, près de la grille, à côté du sapin : trois boules, la carotte, le charbon, l'écharpe rouge, le seau, les bras de bois), et les tas au pied des façades du bourg (pas devant une porte ni une boutique), du sapin, des chalets, des réverbères de la place, du muret du domaine. Les jours du calendrier : meteo.md (le dimanche 13 au matin, le mercredi 16, le lundi 21, du mardi 22 au samedi 26).
- **Les glaçons** au bord des toits du bourg (matière `T.vitre`) : dans noel.js, en tête du maillage des détails du bourg (`userData.tete`), dans la plage de dessin quand la couche dépasse 0,45 (`noel.glace`) : aucun appel de dessin de plus ; pas au palier faible (les détails).
- **Le son** (audio.js) : `son.neige(k)` (un filtre passe-bas sur l'ambiance : 18 kHz sans neige, 3,4 kHz sous la couche, un peu moins fort), `son.pas('neige')` (un grain serré qui s'écrase, un tassement sourd).

`maj(dt, c)` à chaque image (main.js `majNoel`) : la neige relue deux fois par seconde ; dedans, rien.

Banc `noel` (les cheminées du matin sur la place, toute la carte, et la fumée lue à l'image ; les traces seulement sous la neige posée, pas sur la chaussée ni sous le hangar, les roues du tracteur dans l'herbe, un appel de dessin ; le bonhomme, les tas et les glaçons seulement sous la neige, au calendrier le dimanche 13 à 8 h et plus à 15 h ; le palier faible).
