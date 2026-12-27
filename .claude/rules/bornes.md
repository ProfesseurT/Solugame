---
paths:
  - "src/bornes.js"
---

# Les bornes de recharge et les voitures branchées (`src/bornes.js`, 27/12/2026)

- Quatre bornes (`BORNES`) : le parking du Grand Panier, la place du bourg (face à la mairie, personne branché), le parking de Solumatic (à la place de l'ancien poteau blanc de monde.js), le caveau de la coopérative (y = 20). Un fût clair, un écran, un trait vert (T.lampe : allumé la nuit), la bande peinte au bout de la place ; mobilier renversable, rang 17. Rien d'affiché : ni charge, ni prix, ni puissance.
- `Bornes` (main.js, `CL.bornes`) : le câble. `auto` : où est garée l'électrique branchée au départ (elle doit être dans les garées et électrique, sinon la borne est libre, sans erreur). Branché : un tube de la borne à la trappe (`priseElec`, engins.js), posé au sol ; sinon enroulé au flanc. Un groupe (branché ou non) et un maillage dessiné à moins de 45 m (lod.js) : deux appels de dessin au plus par borne, de près.
- Prendre une voiture branchée : `etapes(g, gestes)` avant la montée (aller à la trappe, tirer la prise, son `debranche`) ; `tenu` empêche `maj` de l'arracher pendant qu'on y va.
- `maj`, quatre fois par seconde : voiture prise, bougée de plus de 15 cm, borne renversée ou véhicule disparu : le câble se rend tout seul (aussi à la reprise d'une partie). Une voiture ne se rebranche pas.
- Déplacer une borne : vérifier que l'électrique est toujours tirée à cette place (engins.js `electrique` : un hachage de la place) et le banc `electrique`.
- (27/12/2026, les électriques, leurs quatre bornes, huit vrais vélos garés) `budget`, contre une page reconstruite depuis les sources d'avant (l'`index.html` commité peut être plus vieux que `src/` : toujours reconstruire la base) : aucun appel de dessin de plus ; triangles, palier moyen, 9 k de plus en moyenne et 19 k au pire (la rue du Pressoir), palier faible 4 k et 11 k ; 15 k sommets de plus.
