---
paths:
  - "src/faubourgs.js"
---

# `src/faubourgs.js`

Les faubourgs du sud-ouest (Teddy, 26/12/2026 : « tu vas ajouter un ou deux autres quartiers de maison à des endroits où y'a rien. il faut que ça soit réaliste et pertinent et il faut garder toutes les animations déjà existantes (lampadaire toussa) [...] je veux être époustouflé »). Deux quartiers derrière les vignes de l'ouest, là où il n'y avait que de l'herbe et le pied des collines ; des noms inventés (`NOMS`), aucun chiffre, aucune date, aucune marque.

## Où

Le terrain réservé du sud-ouest (x de -186 à -82, z de 112 à 186) et sa bande d'accès à l'ouest des vignes (x de -186 à -160, z de 13 à 112). Le terrain du nord-ouest (x de -186 à -134, z de -186 à -127) n'a pas été bâti : la route du château le traverse en biais avec deux de ses maisons (`lieux.maisonsRoute`) et leurs arbres, le sol y monte de 1 à 9 m, et la gare routière commence à x = -131,5 ; il n'y reste qu'un pré de 12 m sur 30, en pente. Le second quartier est donc dans la bande d'accès.

- **Le Faubourg des Carriers** (x de -186 à -160, z de 13 à 120) : la rue des Carriers quitte la départementale à x = -161,8 (sa bouche, 4,1 m de large, entre le parking du Relais de la Croisée et la vigne ; deux nœuds de plus sur la ligne de la départementale et une entrée en biais de chaque côté), glisse vers l'ouest derrière le relais et file au sud à x = -165 (4,6 m d'enrobé). Côté ouest : la placette de stationnement (gravier, trois places, un tilleul, un banc, une corbeille), le trottoir de pavés gris, et six maisons de bourg mitoyennes à l'alignement (façade à x = -168,8, vers l'est ; du sud au nord `carrier-sud` tuffeau à lucarne, `carrier-bleue` enduit, `carrier-basse` moellons à deux lucarnes, `carrier-remise` moellons à porte cochère, `carrier-rose` enduit, `carrier-nord` tuffeau), leur seuil de pierre, leur boîte aux lettres scellée, leur bac contre la façade, leurs jardins clos de murs de moellons (1,7 m) derrière ; au sud, le wagonnet des carriers sur un bout de voie, un bouleau, deux tilleuls. Côté est : cinq poteaux de bois (une lanterne chacun au-dessus de la rue, la ligne, le branchement de chaque maison par-dessus la rue).
- **La Croix-Verte** (x de -168 à -83, z de 112 à 186) : la rue tourne à l'est (un quart de cercle de 8 m ; dans le virage, le calvaire à la croix de fer peinte en vert et ses deux ifs) et devient la rue de la Croix-Verte (axe z = 134, 5,2 m, trottoirs). Au nord : `vigneron` (tuffeau, un étage, une lucarne, mur bahut), `longere` (moellons, basse, sa treille), `enduite` (un étage, volets rouges), la place du Tilleul, `maitre` (maison de maître, cinq travées, deux lucarnes, grille sur mur bahut) et sa `remise`. Au sud : `pavillon-lames` (récent, plain-pied), `grise` (enduit, un étage), `angle` (tuffeau, à l'angle de l'impasse), `longere-est` (moellons, deux lucarnes). L'impasse des Vendangeurs (axe x = -111, sa raquette en octogone de 6,4 m à z = 168) : `pavillon-etage` (garage accolé, panneaux solaires, haie), `pavillon-bois` (plain-pied en L, une aile bardée), `pavillon-fond` (combles à deux lucarnes). La place du Tilleul (x de -122,6 à -99,6, z de 112,6 à 129,9) : stabilisé, le grand tilleul et son banc rond de pierre, le puits, le terrain de boules (15 m sur 3,8, ses madriers sans boîte), deux bancs, le panneau d'affichage, la corbeille, deux réverbères, un sapin de Noël en pot, trois places de stationnement ouvertes sur la rue, un mur de moellons au fond (la vigne). Le pré du lavoir, au sud-ouest (un chemin de gravier depuis la rue, le lavoir sous son toit d'ardoise, la mare et ses roseaux secs, deux canards, des fruitiers, un banc). La sente des Grands Champs : du bout de la rue à la placette du hameau voisin, à pied (une chicane de bois qu'on enjambe).

## Construction

`construireFaubourgs(K)` (monde.js, juste après les hameaux ; le même `K` ; son propre tirage au sort `hasard(261226)`). `logis` et `plaque4` viennent de hameaux.js (exportés). Tout est à y = 0 : relief.js `FAUBOURG` met le terrain à plat (plus bas).

- `sole` (un sol à plat : sa dalle, `SANS_HERBE`, sa nature dans `SOLS_F`), `ruban` (une chaussée le long d'une ligne de points `[x, z, demi-largeur]`, en onglet dans les coudes : la rue des Carriers, la sente, le chemin du lavoir), `bordure`.
- `lot(ox, oz, rot, larg, P)` : le repère d'un terrain, son coin sur la ligne de la clôture de devant, `rot` le cap de la façade (0 : vers le sud) ; `u` le long de la rue (le +x de la maison), `v` vers le fond ; `mur` (bas, jusqu'à 1 m : il dit sa hauteur, on l'enjambe), `haie`, `grille` (un mur bahut et ses barreaux : elle arrête), `lames`. `cloture(Lt, style, ...)` choisit d'après `{ g: 'mur' | 'grille' | 'haie' | 'lames', h, c }`.
- `terrain(o)` : un terrain et sa maison d'un coup (`pos`, `rot`, `larg`, `P`, `F` le recul de la façade, `maison` les options de `logis`, `uc`, `id`, `clot`, `cour: [u0, u1, v1]` la cour ou la place ouverte sur la rue, `fondCour`, `cotes: { g, d, f }`, `annexes`, `garee`, `bal`, `jaune`, `plus(Lt, m)`) : la clôture de devant ouverte devant la cour et au portillon, les piliers, le portillon fermé, la cour, l'allée, le retour qui ferme le jardin de devant, les côtés, la boîte aux lettres et les bacs au bord du trottoir, la voiture, la fiche de vie (`lieux.croix.vie[id]` : `portillon`, `boite`, `bac`, `cour`, `auto`, `auto0`, `seuil`).
- Au Faubourg des Carriers, les six maisons sont posées bout à bout dans un seul repère (`GAB`, du sud au nord).
- Une couronne de Noël sur six portes (`couronne`, dans les détails), un sapin en pot sur la place : du décor fixe, sans lumière (noel.js n'est pas touché).

Rend `{ lieux, reseau, groupes }`. `lieux` (devient `lieux.faubourgs`) : `maisons` (dix-huit fiches : id, x, z, y, emprise, faîte, `quartier` 0 ou 1, `porte`, `feu` : une cheminée), `carriers` (`rue`, `placette`, `vie`, `rang`, `poteaux`, `wagonnet`), `croix` (`rue`, `impasse`, `place`, `places`, `tilleul`, `puits`, `boules`, `calvaire`, `lavoir`, `sente`, `vie`), `garees` (dix voitures `[x, z, cap, couleur, y]`), `flaques`, `fenetres`, `mobilier`, `plan` (`RUE`, `GV`, `IMP`, `PLACE`, `noeuds`), `noms`, et **`reperes`** : `[{ id, nom, genre, x, z }]` (`genre` : `quartier`, `rue` ou `lieu` ; onze : les deux quartiers, la rue des Carriers, la rue de la Croix-Verte, l'impasse des Vendangeurs, la sente, la place du Tilleul, le lavoir, le terrain de boules, le calvaire, le wagonnet) pour l'appli GPS.

## Les comportements de base (tous ceux des autres quartiers)

- Ce qu'on renverse (mobilier.js, `neuf6` : `it.rang = 6`, numéros 277 à 329, les 277 d'avant ne bougent pas) : 53 objets, 11 boîtes aux lettres sur poteau, 22 poubelles (bac vert, bac gris, bac jaune), 5 poteaux électriques (leurs travées, les branchements : `it.fils` ; leur lanterne), 5 lampadaires, 2 réverbères, 6 panneaux (la plaque de la rue des Carriers et le panneau du lieu-dit à la bouche, celui de la Croix-Verte, la plaque de la place, celle de la rue de la Croix-Verte, celle de l'impasse et son panneau de voie sans issue), 2 corbeilles. Restent fixes : les boîtes aux lettres scellées des maisons mitoyennes, le panneau d'affichage, le puits, le calvaire, le wagonnet.
- Les douze lampes (poteaux, lampadaires, réverbères) ont leur flaque la nuit (`lieux.flaques`, monde.js `flaquesNuit`) et s'éteignent renversées.
- Sauter et enjamber : 46 boîtes disent leur hauteur (les murets de devant de 0,8 à 0,95 m, les planches de potager, la chicane de la sente, un banc de pierre). Arrêtent : les murs de 1,5 m et plus, les haies, la grille, les lames, les portillons, les maisons, le fût du calvaire, la mare.
- Les fenêtres éteintes (`lieux.fenetres` : 29 et 48) s'allument le soir pièce par pièce (habitants.js `Fenetres`, deux groupes de plus, tirés après les autres).
- Dix voitures garées qu'on prend (main.js, à la suite de celles des hameaux : g25 à g34).
- Ceux qui y vivent : habitants.js (`faubourgs(L)`, deux quartiers de plus). Les cheminées fument (hiver.js, par la liste des hameaux : les maisons `feu`). La neige et le givre : les matières habituelles.
- Les rues dans le réseau (`reseau` : la rue des Carriers et ses deux entrées en biais, la rue de la Croix-Verte, l'impasse), la nature du sol (`SOLS_F`), la mini-carte (`plan`), les collisions posées une fois les herbes semées.

## Légèreté

Par quartier : un groupe de près (le décor et son ombre, `porteurs` ; les détails, `lod` taille 0,10 ; les sols ; les fils) et une silhouette de loin (`lod` QUARTIER.taille, un appel de dessin, sans ombre). Rien n'est animé dans ce module. Mesures : mesures.md.

## Branchements

relief.js (`FAUBOURG`, `platF` dans `avantRoute`, `aFaubourg`, `SOLS_F` dans `chausseeH`) ; monde.js (l'appel ; `aFaubourg` pour l'herbe du grand terrain, les arbres des collines et les balles de foin ; les maisons `feu` passées à hiver.js ; `flaquesNuit` ; `lieux.faubourgs` et le réseau ; `lieux.plan.noeuds` glissés dans la ligne de la route du château, sur la départementale) ; main.js (les voitures garées) ; habitants.js (`faubourgs(L)`, `Q.loin`, les fenêtres, la boule) ; textes.js (`HABITANTS`) ; hameaux.js (`logis` et `plaque4` exportés) ; mobilier.js (rien : le rang 6 se range tout seul).

`reserve` (relief.js) n'est pas touché (hameaux.md). Les deux nœuds de la départementale sont dans la ligne même : une ligne en double, de même longueur, faisait projeter le départ sur l'ancien tronçon, et le van allait jusqu'à l'embranchement du château pour revenir.

## Banc

`node scripts/essai.mjs faubourgs 1280x720` (juste avant `habitants`) : dix-huit maisons différentes, fermées ; le sol à plat (0 cm d'écart sous les maisons, les rues, les jardins) ; le registre (l'empreinte des 200 premiers, les 53 du rang 6 à la suite des 277 autres, chacun posé au sol, sa boîte) ; rien sur les chaussées ; le réseau (du domaine au fond de l'impasse par l'entrée en biais ; 400 trajets d'avant de même longueur ; ceux de la mission 5 et de l'auberge point pour point, aux deux nœuds près) ; à pied (sept choses arrêtent, trois murets enjambés) ; la caméra ; les dix voitures, l'une prise ; la nuit (douze flaques, les fenêtres à 15 h, 20 h 45 et 3 h) ; de loin ; les repères ; la nature du sol ; le coût ; le van en conduite assistée de la départementale au fond de l'impasse, puis retour à l'allée du domaine, sans choc ; une boîte aux lettres, un poteau électrique et un réverbère renversés, gardés par la sauvegarde, remis ; captures `faubourgs-*` de jour et du soir. Le banc `habitants` va aussi voir ces deux quartiers (`VUES`).

(27/12/2026) La rue de la Croix-Verte n'est plus une impasse : sa palette de retournement, la sente et sa chicane sont retirées ; en (-89 ; 134), le boulevard du Midi (midi.js) la prolonge jusqu'à l'avenue du Stade. Dix repères. Un dos-d'âne en x = -128,5. Les outils (`sole`, `ruban`, `lot`, `terrain`, `poserLogis`, les meubles, les maillages) sont sortis dans `outilsQuartier(K, { rang, graine, sols, lieux, vie })`, partagés avec midi.js : même tirage, même décor.
(27/12/2026, le lot du moteur) Les sols restent visibles de loin : une copie de `h.S` (prise avant `maillage(h.S)`, la fusion vidant ses morceaux) va dans le maillage de loin de chaque quartier, avec la silhouette (aucun appel de dessin de plus) ; avant, chaussées, trottoirs et cours disparaissaient avec le groupe de près. La portée est celle de tous les quartiers : `QUARTIER` (lod.js).

(27/12/2026, la passe d'ensemble) L'impasse des Vendangeurs s'appelle l'impasse du Lavoir (`NOMS.impasse`, sa plaque) : il y a une rue des Vendangeurs au bourg (services.js).
(27/12/2026) `mailler` (aussi pour midi.js) : les détails d'une zone en cases de 36 m (un maillage par case, chacun à la portée `QUARTIER.detail`) sous un groupe `det` qui garde la portée de l'ensemble (`det.boite`) ; en un seul maillage, les 32 000 triangles de détails du boulevard du Midi étaient dessinés dès qu'on approchait d'un de ses bords. `g.det` est un groupe (plus de `det.geometry`).

(28/12/2026) `outilsQuartier` sert aussi à croix.js (le faubourg de la Croix, rang 14).

(01/01/2027) Les chaises de terrasse : un piètement, à 72 cm de l'axe de la table (comme nord.js).
