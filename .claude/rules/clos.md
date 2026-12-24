---
paths:
  - "src/clos.js"
---

# `src/clos.js`

Le Clos du Bourg, le nouveau centre, au dos du bourg (Teddy, 27/12/2026 : « c'est DES nouveaux quartiers raccordés à ce qui existe déjà et qui soit pertinent [...] tu peux faire des maisons et des habitations de toutes sortes [...] et surtout tout doit être relié sur des routes qui sont cohérentes aussi »). À la place de la vigne du voisin (PARCELLES[8]). Des noms inventés (`NOMS`), aucun chiffre, aucune date, aucune marque.

## Où (`PLAN_B`)

- **La rue du Pressoir** (axe z = 60, 6 m, de x = 50,15 à 176,9) : P1 (47,35 ; 60) sur la rue des Vendangeurs, P2 (112 ; 60), P3 (180 ; 60) sur la rocade est. **La rue des Treilles** (axe x = 112, 5,6 m, de z = 63 à 134,9) : P2, P4 (112 ; 138) sur l'avenue du Stade. Les chaussées s'arrêtent au bord exact des voies qu'elles rejoignent ; chaque coin a son arrondi (`arrondi` : 4 m en P2 ; 3 m en P1, P3 et P4, les mêmes que ceux de services.js, qui se superposent), sa bordure, son trottoir. Passages piétons, axes en tirets, cédez-le-passage. Au nord, la bande de z = 54,9 à 57 alterne stationnement en long (cinq poches, jamais devant un passage piéton), arbres et entrées de cour. Le trottoir nord commence à x = 91,8 : de 50 à 88, c'est la place du Marché (services.js).
- **Au nord** (façades z = 52,7, d'ouest en est) : `imm-fromager` (tuffeau, deux étages, la fromagerie), `pans-de-bois`, `haute`, `basse`, `cochere` (porte cochère et sa remise), `imm-balcons` (la voisine à son balcon), puis deux maisons dans leur jardin derrière une grille : `bourgeoise` (tuffeau, toit à croupes, perron, marquise) et `tourelle` (brique et tuffeau). Jardins clos jusqu'à z = 34.
- **Au sud** (façades z = 65,4) : `imm-fleurs` (la fleuriste, le coiffeur ; un balcon filant), `porche` (l'étage par-dessus le passage, x de 71,7 à 74,7), `imm-librairie`, `verte`, `cafe-angle` (en retrait : façade z = 67,6, la terrasse devant, deux devantures).
- **La promenade** de la rue des Vendangeurs (façades x = 55,6, derrière l'alignement d'arbres de services.js) : `mail-tuffeau`, `mail-rose`, `mail-moellons`, `mail-grise`.
- **La cour des Tonneliers** (x de 68,6 à 81, z de 75 à 96) : on y entre par le porche, on en sort par une venelle vers le square ; `cour-ocre`, `cour-lucarne`, `cour-atelier` ; tilleul et banc rond, pompe, barriques, vélos, sapin.
- **Rue des Treilles** : `treilles`, puis **le square** (x de 87 à 107, z de 85 à 108) : toboggan, deux balançoires, tourniquet, bac à sable, deux jeux à ressort, pergola, fontaine, clôture basse qu'on enjambe.
- **Le clos** (x de 118 à 172, z de 68 à 108) : 24 rangs, muret de 0,9 m qu'on enjambe, grille fermée au nord (x de 143,4 à 146,8), loge de vigne.

Vingt et un bâtiments, tous différents. Le terrain x de 53 à 90, z de 112 à 133 est à un autre module.

## Construction

`construireClos(K)` (monde.js, avant les services ; `hasard(271226)`). `batir(o, x, z, rot, id, y)` : un `logis` de hameaux.js et ce que la ville y ajoute, dans le même repère (façade vers +z) : `bandes` (bandeaux d'étage), `pf` (portes-fenêtres, garde-corps, balcons `bal: [longueur, avancée]`, jardinières), `bout` (devantures : `BOUTIQUES`, `u`, `l`, côté de la porte, face), `pans` (pans de bois), `croup` (toit à croupes de vieuxbourg.js), `murT` (matière du mur), `passe` (un porche : deux jambes, et le dessus qui ne compte pour les collisions qu'à partir de l'étage, `b.sur`), `plus(pose, m)`. Attention au repère : façade au nord (`rot` = PI), `u` positif va vers l'ouest. `q.F(u, e, face)` rend un point du monde devant une façade.

La vigne : monde.js `COUPE` est désormais l'emprise qui reste, `[x0, z0, x1, z1]` ; `q.T` garde la parcelle entière, qu'on tire au sort jusqu'au bout ; les rangs et travées plantés sont ceux d'avant qui tiennent dans le clos. PARCELLES ne change pas (les herbes et les arbres l'évitent toujours).

Le réseau : `raccorder(reseau, P, A, r)` (monde.js, une fois toutes les rues rangées) glisse un nœud en P dans toute ligne qui y passe, puis un nœud à 5,5 m de chaque côté (par-dessus les nœuds plus proches) et la diagonale jusqu'à A : on tourne en biais. Il marche avec n'importe quelle ligne qui passe exactement par P1, P3 et P4 (la rocade et l'avenue prolongée) ; sans elles, il ne fait rien.

Rend `{ lieux, reseau, groupes }` ; `lieux` (`lieux.closBourg`) : `maisons`, `garees` (huit), `flaques`, `fenetres`, `mobilier`, `vitrines`, `vie`, `quartier`, `reperes` (douze), `raccords`, `plan`, `noms`.

## Les comportements de base

- Ce qu'on renverse : rang 11, 60 objets (14 lampadaires, 4 réverbères, 6 potelets, 9 corbeilles, 6 panneaux, 18 poubelles, 3 boîtes aux lettres). Restent fixes : les boîtes scellées, les bancs, la terrasse, les jeux.
- Lampes et flaques, fenêtres du soir pièce par pièce (habitants.js, groupe `closbourg`), cheminées (hiver.js), voitures à prendre (dessinées à moins de 85 m), couronnes, nature du sol (`SOLS_B`, relief.js).
- Dix-sept habitants nommés, neuf flâneurs, sept moineaux, un chat sur le muret du clos (`quartier()`). Les répliques : textes.js `HABITANTS`.

## Ce qui vit en plus (`VieClos`, main.js juste après les habitants)

Les vitrines (outils.js `HORAIRES`, `JOURS` : `fleuriste`, `coiffeur`, `librairie`, `cafe`, `fromager` ; l'intérieur peint éclairé, le rideau fermé) ; les guirlandes (de 16 h 40 à 8 h 40) ; les balançoires et le tourniquet, avec Lila, Noé et Zoé posés dessus après habitants.js (`act.jeu` ; `p.y0` : le sol sous l'assise, pour la pose des jambes) ; Rosalie haussée sur son balcon (`act.haut`).

## Branchements

monde.js (import, `COUPE` et la boucle des travées, l'appel, hiver, flaques, `lieux.closBourg`, `raccorder`) ; relief.js (`SOLS_B`, `CLOS_B` : le coin sud-est du clos montait de 60 cm, mis à plat) ; hameaux.js (`logis` : `murT`, `toitG`) ; vieuxbourg.js (`croupes` exporté) ; services.js (la lisse de l'est et la bordure de la rue des Vendangeurs, ouvertes) ; main.js (voitures, `VieClos`) ; habitants.js (le quartier, les fenêtres) ; outils.js ; textes.js.

## Banc

`node scripts/essai.mjs clos 1280x720` (juste avant `faubourgs`). `VUES=` (une liste JSON `[nom, [caméra], [visée], [joueur], heure, jour]`) : des captures seules ; `COUT=1` (avec `HTML=`) : le coût seul. Défauts remis le 27/12/2026 : `DEFAUT=caisse` (une boîte dans la rue du Pressoir : le contrôle des chaussées et les deux conduites assistées échouent), `DEFAUT=porche` (le porche muré : la marche à pied et le réseau des habitants échouent).

(27/12/2026, le lot du moteur) Les sols restent visibles de loin : une copie de `h.S` (prise avant `maillage(h.S)`, la fusion vidant ses morceaux) va dans le maillage de loin de chaque zone, avec la silhouette (aucun appel de dessin de plus) ; avant, chaussées, trottoirs et cours disparaissaient avec le groupe de près. La portée est celle de tous les quartiers : `QUARTIER` (lod.js).
