---
paths:
  - "src/ilot.js"
---

# `src/ilot.js`

L'îlot des Vendangeurs, le prolongement du centre (Teddy, 28/12/2026 : « Tu vas rajouter des quartiers dans les mêmes conditions d'avant avec un remplissage cohérent » ; les conditions d'avant : « c'est DES nouveaux quartiers raccordés à ce qui existe déjà et qui soit pertinent [...] tu peux faire des maisons et des habitations de toutes sortes [...] et surtout tout doit être relié sur des routes qui sont cohérentes aussi »). Entre la vigne des Grands Champs et la rue des Vendangeurs, de la départementale aux maisons du Midi, à la place de la huitième vigne (PARCELLES[7], qui n'est pas au domaine). Des noms inventés (`NOMS`), aucun chiffre, aucune date, aucune marque.

## Où (`PLAN_I`)

- **La rue des Sarments** (5,6 m, deux trottoirs de 1,8 m) : sa bouche sur la départementale, son axe en x = 19,2 de z = 13,5 à 89, un quart de cercle (centre (28,2 ; 89), rayon 9), puis l'axe z = 98 jusqu'à la rue des Vendangeurs. **V1 (15 ; 10)** est le nœud de la départementale d'où l'on entre en biais en venant de l'ouest ; la bouche elle-même est 4,2 m plus à l'est : le poteau électrique du bourg (le 51e du registre, en (15,43 ; 18)) reste debout sur le trottoir de l'ouest, le panneau de limite (le 63e, en (24,04 ; 16,6)) sur celui de l'est, et le plateau de l'entrée du bourg finit en x = 12,5. `E1` (23,2 ; 10) : l'entrée en venant de l'est. Deux arrondis de 4 m, le cédez-le-passage, la ligne de rive de la départementale ouverte de x = 12,4 à 22 (monde.js). **V2 (47,35 ; 98)** : deux arrondis de 4 m.
- **La rue de la Serpette** (axe z = 46, 4,8 m, un plateau de petits pavés) : de la rue des Sarments à **V3 (47,35 ; 46)**, en face de la place du Marché ; arrondis de 3 m ; au nord le parvis de la médiathèque, au sud la place.
- services.js ouvre le trottoir et la bordure de l'ouest de la rue des Vendangeurs devant V3 et V2 (`PLAN_I.bouches`), n'y dessine plus la lisse de châtaignier, et a déplacé deux objets de son rang 7 sans changer leur ordre : le panneau de la place du Marché (z = 48,5 -> 51,2) et le dernier lampadaire (z = 103 -> 108,6).
- **Au nord** : `imm-angle` (deux étages d'enduit ocre, mitoyen de la première maison du bourg en x = 35, sa façade au nord, ses balcons sur la rue des Sarments, sa cour) ; `mediatheque` (un ancien chai de tuffeau à croupes, x de 25,8 à 41, z de 30 à 40,6 : cinq baies et la porte au sud, trois baies sur chaque pignon, le fronton, quatre oriflammes, les heures sur leur pied, la boîte de retour, deux bancs, les arceaux à vélos).
- **La place de l'Échiquier** (x de 23,8 à 42,55, z de 48,4 à 61,5) : quatre tilleuls, l'échiquier géant (huit cases de 50 cm, douze pièces de bois : elles arrêtent, on en fait le tour), trois bancs, la colonne d'affiches, le sapin, trois réverbères.
- **À l'ouest de la rue des Sarments** (façades x = 14,6, du nord au sud) : `coin` (tuffeau, son pignon sur la départementale), `sarment-rose`, `sarment-basse`, `sarment-brique` (deux étages de brique, un balcon : elle ferme la perspective de la rue de la Serpette), `sarment-tuffeau`, `sarment-pans` ; `jumelle-nord` et `jumelle-sud` (en retrait de 4,2 m derrière leur grille) ; `longue` (une ancienne remise de vigneron, sa porte de grange). Jardins clos jusqu'au mur de l'ouest (x = -1,6 ; rien au-delà : le passage entre les deux vignes reste libre).
- **Le jardin partagé** (`NOMS.jardin` ; x de -1,6 à 14,2, z de 84 à 109,6) : la ganivelle qu'on enjambe, l'entrée (z = 87,8), l'allée de gravier, la vigne du jardin (trois rangs gardés de la parcelle), six planches, la serre, l'épouvantail, la cabane, la cuve, deux composteurs, une table. **Le pré des Fruitiers**, dans le creux du virage.
- **Entre les deux rues, au sud de la place** : `residence` (deux étages, des balcons sur la rue des Vendangeurs, sa porte au sud de la façade : le banc et la corbeille de services.js sont devant le milieu), `angle-place` (tuffeau, son pignon sur la place), `ville-ocre`, `ville-moellons`, `ville-etroite` (rue des Vendangeurs) ; **la cour des Remises** (x de 24,1 à 29,2, z de 70 à 89,6) : `remises`, cinq garages sous un appentis adossé aux maisons, l'entrée entre deux piliers (z de 80,5 à 85), l'abri des bacs. Au sud de la rue : quatre places en bataille, trois érables, le mur du fond (z = 110).

Dix-sept bâtiments, tous différents. Pas de passage à pied vers l'avenue : entre les maisons du Midi, aucune ouverture (le trottoir de la rue des Vendangeurs y mène).

## Construction

`construireIlot(K)` (monde.js, après le nord de la ville ; les outils de faubourgs.js : `outilsQuartier`, rang 13, graine 281226, `SOLS_I`). `batir(o, x, z, rot, id)` : un `logis` de hameaux.js et ce que le centre y ajoute (comme clos.js : `bandes`, `pf` et leurs balcons, `pans`, `croup`, `plus(pose, m, q)`), plus `baies` : de grandes baies de tuffeau `{ f, u, l, h, y, porte, k }` dont l'intérieur peint (`texMediatheque`, deux cases) est un maillage à part (`lieux.vitres`). `rot` : 0 la façade au sud, PI au nord, PI / 2 à l'est (u positif vers le nord), -PI / 2 à l'ouest (u positif vers le sud). `arrondi` (clos.js), `couronneSol` et `bordureArc` (le virage), `L0` (un `lot` posé à l'origine : `mur`, `grille` en coordonnées du monde ; `potager(L0, x, -z)`).

La vigne : monde.js `COUPE[7] = [-2, 84, 5.4, 108]` (trois rangs, neuf travées ; les travées de l'ancienne parcelle sont tirées jusqu'au bout, le tirage du monde ne bouge pas). Rien ne s'en servait : ni la mission 2, ni taille.js, ni le GPS (parcelles du domaine seulement).

Le réseau (`lieux.reseau0`) : toutes ses lignes ont un `cout` de 1,3 : sans lui, la rue raccourcissait de 7 m les trajets de l'ouest vers la place du Marché et l'avenue ; avec, aucun trajet d'avant ne change (banc), et l'on prend la rue pour aller chez elle. `noeud(reseau, P)` (monde.js) glisse V1 et E1 dans la ligne de la départementale ; `raccorder` (clos.js) fait V2 et V3.

`lieux.ilot` : `maisons`, `garees` (cinq), `flaques`, `fenetres`, `mobilier`, `reperes` (onze), `quartier`, `vie`, `plan`, `noms`, `vitres`, `matVitres`, `raccords`, `noeuds`, `reseau0`, `groupes` (deux zones : au nord, au sud ; la distance de lod.js se compte jusqu'aux maisons, pas jusqu'aux murs des jardins de l'ouest).

## Les comportements de base

- Ce qu'on renverse : rang 13, 51 objets (9 lanternes à crosse, 4 réverbères, 4 potelets, 5 corbeilles, 9 panneaux, 18 poubelles, 2 boîtes aux lettres). Fixes : les boîtes scellées, les bancs, les pièces de l'échiquier, la colonne.
- Treize lampes et leurs flaques, 97 fenêtres du soir (habitants.js, groupe `ilot`), les cheminées (hiver.js), cinq voitures à prendre (dessinées à moins de 90 m), les couronnes, la nature du sol (`SOLS_I`, relief.js), les murets et la ganivelle qu'on enjambe.
- Treize habitants nommés (`habitants()`, textes.js `HABITANTS`) : Ludivine (la médiathécaire), Anatole et Norbert (les échecs), Ernestine, Maxence et Clotilde (le jardin), Coralie, Timothée et Apolline, Séverine, Hippolyte (sa voiture, dans la cour), Ambroise, Perrine ; sept flâneurs, sept moineaux au jardin, un chat sur un composteur.

## Ce qui vit en plus (`VieIlot`, main.js)

Les baies de la médiathèque éclairées à ses heures (outils.js `HORAIRES.mediatheque` : de 10 h à 18 h 30 ; `JOURS` : fermée le dimanche et le lundi) ; les guirlandes de la place et du sapin (de 16 h 40 à 8 h 40). Rien de calculé à plus de 150 m.

## Branchements

monde.js (l'import, `COUPE`, la ligne de rive, l'appel, `hiver`, `flaquesNuit`, `lieux.ilot`, `noeud`, `raccorder`) ; relief.js (`SOLS_I`, une ligne dans `natureSol`) ; services.js (`PLAN_I.bouches`, la lisse, un panneau, un lampadaire) ; main.js (les voitures, `VieIlot`, `CL.vieIlot`) ; habitants.js (le quartier, les fenêtres) ; outils.js (`mediatheque`) ; textes.js.

## Mesures

Banc `budget`, paliers imposés, avant puis après (appels de dessin, milliers de triangles, ombres comprises) : moyen, de la bouche de la rue des Sarments vers le sud 141/448 -> 167/571 ; la départementale (elle regarde le quartier) 199/730 -> 215/812 ; le bourg 195/908 -> 201/956 ; la cour du domaine 154/406 -> 157/425 ; faible, la bouche 54/150 -> 68/221, la départementale 94/404 -> 111/467. Géométries 97,2 -> 101,9 Mo, textures 81,8 -> 85,6 Mo, 2 073 -> 2 138 k sommets. Le décor : 29 600 triangles qui portent leur ombre, 36 000 de détails (par cases de 36 m), 3 700 de silhouette.

## Banc

`node scripts/essai.mjs ilot 1280x720` (juste avant `clos`). `VUES=` (une liste JSON `[nom, [caméra], [visée], [joueur], heure, jour, temps]`) : des captures seules ; `COUT=1` : le coût seul ; `SANSVUES=1` : ni conduite ni captures ; `SONDE=` : un bout de code à évaluer. Le van, le tracteur et le tracteur attelé en conduite assistée : huit trajets par les deux rues, dans les deux sens (les chocs comptés dans les deux rues). Défauts remis le 28/12/2026 : `DEFAUT=caisse` (une boîte dans la rue des Sarments : le contrôle des chaussées échoue), `DEFAUT=mur` (l'entrée du jardin murée : la marche à pied et le réseau des habitants échouent).

À savoir : la conduite assistée roule à droite de la ligne, 1,4 m environ ; un panneau ou un potelet à moins d'un mètre du bord d'un arrondi est renversé par le tracteur attelé (vu au banc : le cédez-le-passage de la bouche, un potelet de la place, le lampadaire de services.js à V2). Un meuble renversé à moins de 230 m et sous les yeux du joueur attend l'équipe : le banc s'éloigne aux Perrières.
