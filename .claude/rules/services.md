---
paths:
  - "src/services.js"
  - "src/services-vie.js"
---

# `src/services.js`, `src/services-vie.js`

Les services de la commune (Teddy, 26/12/2026 : « tu rajoutes des endroits qui n'existent pas encore et qui sont indispensables pour une ville »), répartis dans la ville le 27/12/2026 (« c'est DES nouveaux quartiers raccordés à ce qui existe déjà [...] tu vas répartir ces éléments que t'as mis de façon COHÉRENTE. et surtout tout doit être relié sur des routes qui sont cohérentes aussi ») : le bloc de l'avenue du Stade est démonté. Des noms inventés (`NOMS`), aucune marque réelle (« Ligéra », « Caisse du Val », « Bellanger »), aucun prix, aucun chiffre, aucune date. Pas de gendarmerie.

## Les voies (`PLAN_S`, `COURBE_S`)

- **La rue des Vendangeurs** (l'axe x = 47,35, z de 13,5 à 134,9) : le goulet entre les deux premières maisons du sud du bourg (3,9 m, le mur qui les reliait retiré), l'évasement (z de 29 à 33), 5,6 m d'enrobé ; trottoir à l'ouest d'un bout à l'autre, à l'est le long de la place puis près de l'avenue ; **P1 (47,35 ; 60)** : la bordure de l'est est ouverte de z = 54 à 66, ses deux arrondis (3 m) sont ici, la chaussée de la rue du Pressoir (z de 57 à 63, à partir de x = 50,15) est à clos.js.
- **L'avenue du Stade** (z = 138, 6,2 m, x de 3 à 118, deux trottoirs) : **S2 (3 ; 138)** au bout ouest (le boulevard du Midi : midi.js) ; **P4 (112 ; 138)** : la bordure du nord ouverte de x = 106,2 à 118, ses arrondis ici, la chaussée de la rue des Treilles (x de 109,2 à 114,8, jusqu'à z = 134,9) à clos.js.
- **La rocade est** (6,2 m) : la courbe `COURBE_S`, de (118 ; 138) à (180 ; 104) par (150 ; 130) et (172 ; 118) (une spline, un point tous les 2 m, un ruban), puis x = 180 tout droit jusqu'à la départementale ; un trottoir du côté de la ville d'un bout à l'autre, à l'est de z = 18,5 à 93 ; sept lampadaires, des arbres sur le talus. **P3 (180 ; 60)** : la bordure de l'ouest ouverte de z = 54 à 66 (arrondis ici, chaussée du Pressoir jusqu'à x = 176,9 à clos.js). **P5 (180 ; 10)** : une bouche arrondie de 5 m, le cédez-le-passage peint et son panneau, un passage piéton ; la chaussée recouvre la ligne de rive (z = 13). Un trottoir le long de la départementale relie le bout du bourg (x = 155) à la rocade.
- Le relief (relief.js `ROCADE`, `aRocade`, `platR`) : le pied de la colline du sud-est mis à plat sous la rocade et le centre de secours, raccordé sur 30 m ; ni arbre des collines ni balle de foin.
- `reseau` : la rue (en biais depuis la départementale, x = 44,35 et 50,35 ; des nœuds 3 m avant et après P1), l'avenue et la rocade d'un seul tenant (nœuds S2, 109, P4, 115, la courbe tous les 6 m, 63, P3, 57, 41, 33, 15,4, P5 ; en biais vers x = 177 et 183), le passage de la station à sens unique (on entre par la départementale en x = 189 ou 198, on sort sur la rocade en z = 33 ou 41 ; `cout: 3`, jamais un raccourci). Les nœuds de la départementale : monde.js.
- Les carrefours se dessinent avec `coin(kx, kz, sx, sz, r)` (l'arrondi : la chaussée, la bordure, le trottoir), `passage` (les bandes), `cedezSol`.

## Les lieux

- **La place du Marché** (x de 50 à 88, z de 34,6 à 57, ouverte au sud sur la rue du Pressoir, dont elle fait le trottoir nord de x = 50 à 88) : la pharmacie des Vignes (la croix verte en potence, une vitrine aussi sur la rue), la boucherie-charcuterie (l'étal, la banne rayée, l'ardoise), l'agence postale (la boîte jaune scellée, le distributeur) ; huit places en bataille, sept potelets, trois arbres, quatre bancs, trois candélabres, un range-vélos.
- **Le passage du Marché** (x = 75,85, z de 17,5 à 34,6) : à pied, de la départementale à la place, sous une arche de tuffeau (sa plaque, sa lanterne) à la place du mur de clôture x de 74 à 79 (retiré, monde.js ; le poteau électrique est à côté), entre deux haies.
- **La station Ligéra et le garage Bellanger** (x de 184,7 à 204,9, z de 15,4 à 51,4) : au bord de la départementale l'auvent, deux îlots de deux pompes et le totem au coin des deux routes ; puis la boutique, la travée fermée, la travée ouverte de l'atelier (on y entre) ; façade à l'ouest, vers la rocade.
- **Le centre de secours** (x de 183 à 204,5, z de 68 à 84, façade à l'ouest) : la remise (trois portes rouges), la tour de séchage au nord, l'aire, le mât ; au sud le parking des volontaires (z de 85 à 91) ; **le camion** (`lieux.camion`, dans `CAMIONS`) se prend. Pas de sirène.
- **La maison de santé** (x de 58,2 à 70,8, z de -107,2 à -98,2, façade au nord) : le parvis, quatre places en bataille et leur entrée (x de 66,4 à 71,2) sur la route de la Garenne, le trottoir et le passage piéton vers le Clos des Varennes.
- Restés sur l'avenue : **la salle des fêtes** (x de 92 à 106, z de 114 à 125 ; Monique, du comité), **le cimetière** (x de 3,5 à 21,5, z de 146,4 à 169,4), **le stade** (`PLAN_S.terrain`, les vestiaires, son parking de gravier x de 98 à 107), **le château d'eau** (124 ; 152), son sentier parti du trottoir en x = 110,5.
- Libérés pour midi.js : x de 3 à 42 et de 53,2 à 90,5 au nord de l'avenue (z de 110 à 133), x de 24 à 44 au sud (z de 143 à 178).

## Construction (`construireServices(K)`)

Appelé par monde.js après les hameaux ; son tirage au sort est à lui (`hasard(261226)`). `batiment(o)` : un volume dans son repère (façade vers +z), ses ouvertures par face (`v` vitrine, `p` porte vitrée, `f` fenêtre, `g` porte sectionnelle, `P` porte pleine) ; `poser` le pose et range sa fiche dans `lieux.maisons` (coordonnées du monde, `F(u, e, face)` un point de sa façade).

**Déplacer un lieu** : la station, la place, le centre de secours et la maison de santé sont écrits dans leur repère (`R_STATION`, `R_PLACE`, `R_SECOURS`, `R_SANTE` : `repereLocal(rot, dx, dz)`, des quarts de tour) et posés par `dans(R, f)` : les géométries poussées pendant `f` sont tournées et déplacées à la fin ; tout ce qui se dit en coordonnées passe par `R.p` (un point), `R.v` (une direction), `R.cap` : `boite`, `aplat` (dalle), `sansHerbe`, `carte`, `affiche` (l'atlas), `jupe`, `tache`, `flaque`, `auto` (une voiture garée), `meuble`, `charniere`, `repere`, `arbre`, `banc`. Dans `dans`, ne jamais appeler `dalle`, `contact`, `atlas`, `plan` ni `flaques` directement ; un point rangé dans `lieux.vie` : `R.p(...)`.

Six zones (`ZONES` : la rue, la place, le stade, la rocade, l'entrée est, la maison de santé), chacune un groupe de près (décor, détails, sols, fils) et une silhouette (lod.js) ; le château d'eau à part, toujours dessiné. L'ordre des appels est celui du registre des meubles.

Rend `{ lieux, reseau, groupes }` ; `lieux.services` : `maisons` (huit : station, pharmacie, boucherie, poste, salle, secours, vestiaires, sante), `garees` (seize), `flaques`, `mobilier`, `camion`, `eau`, `plan`, `vie`, `vitrines` (x, z : leur portée), `quartiers`, `entrainement`, `reperes` (dix-sept, pour le GPS).

## Les comportements de base

- Ce qu'on renverse (mobilier.js, **rang 7** : 66 objets) : 19 lampadaires et 6 candélabres (leur flaque la nuit, à 15 cm du sol : à 10, les trottoirs de 12 cm la coupaient ; monde.js), 7 potelets, 9 corbeilles, 10 poubelles, 14 panneaux (directions, plaques, cédez-le-passage, stationnement), 1 boîte aux lettres. Fixes : le totem, la boîte jaune, les pompes, les mâts, le tableau d'affichage.
- On enjambe (`h`) : bancs, îlots, lisse, main courante, tombes, gradins, massifs. Arrêtent : bâtiments, murs, haies, clôture.
- Horaires (outils.js) : `pharmacie` (sauf le dimanche), `boucherie` (de 8 h à 19 h, le dimanche matin, fermée le lundi : `ferme`, un jour de repos), `sante` et `poste` (en semaine), `station` (tous les jours). Ouvert, l'intérieur peint (`texInterieurs`, cinq cases, `CASES`) ; fermé, le rideau.
- Ceux qui y vivent : cinq petits quartiers pour habitants.js (`lieux.quartiers` : marche, stade, station, secours, sante), chacun ses points, dix-neuf habitants nommés (les nouveaux : Jérôme le boucher, Yannick l'infirmier, Solène, Monique), les flâneurs, les dix joueurs, les moineaux de la place. Textes : textes.js `HABITANTS`.

## Ce qui vit en plus (`Services`, services-vie.js)

Les vitrines et la croix (à moins de 170 m de chacune), les projecteurs et le ballon du stade (à moins de 230 m), le feu du château d'eau (toujours). L'entraînement : les joueurs sont des flâneurs `ballon` ; six adultes le mardi, le jeudi et le vendredi de 18 h à 19 h 40 (projecteurs de 17 h 45 à 20 h), quatre enfants le mercredi et le samedi de 14 h 30 à 16 h ; le plus proche court au ballon et tire vers un autre ; à pied, on tire dedans.

## Branchements

monde.js (l'appel, les deux murs retirés, les nœuds de la départementale, `COUPE_N` pour la vigne du voisin, `aRocade`, `flaquesNuit`, le réseau) ; relief.js (`SOLS_S`, `AXE_S`, `chausseeS`, `ROCADE`) ; main.js (les voitures garées, à 120 m ; `servicesVie`) ; habitants.js (`lieux.quartiers`) ; outils.js ; textes.js.

## Mesures

Palier haut, 1280 x 720, `COUT=1`, avant (le bloc) puis après ; appels de dessin, milliers de triangles : la place du Marché 264 → 293, 1 255 → 1 286 ; devant la station 98 → 120, 385 → 429 ; devant le centre de secours 121 → 158, 444 → 508 ; devant la maison de santé 220 → 239, 953 → 982 ; la courbe de la rocade 60 → 66, 123 → 132 ; le stade 150 → 127, 390 → 331 ; la rue 176 → 151, 447 → 409 ; la départementale devant le goulet 184 → 169, 478 → 456 ; la place du bourg 218 → 220, 857 → 879.

## Banc

`node scripts/essai.mjs services 1280x720` : chaque lieu à sa place et ouvert à pied sur sa rue, les trois terrains libérés vides, le registre, rien sur les chaussées (la courbe : sa nature, sa hauteur, ses virages), le réseau (les carrefours, 350 trajets d'avant de même longueur, la station jamais un raccourci ni à contresens), à pied, le décor à hauteur du corps, la caméra, les voitures, les repères, les heures, les lampes, de loin, les cinq quartiers (leurs chemins, une matinée, la nuit), l'entraînement, le coût, quinze trajets en conduite assistée (van et tracteur, jusqu'à chaque lieu et retour), le camion, un renversement gardé et remis ; captures `services-*`. `VUES=`, `HEURES=`, `COUT=1`, `SANSVUES=1` ; `DEFAUT=potelet|tour` prouve deux contrôles.

## Ce qui reste

Les fenêtres d'étage de la poste et de la boucherie ne s'allument pas pièce par pièce (une seule, toujours) ; pas de fumée ni de décor de Noël ici ; pas de cycliste sur la rocade ; la buvette reste fermée ; la salle des fêtes n'a pas d'intérieur.

(27/12/2026, le lot du moteur) Les sols restent visibles de loin : une copie de `h.S` (prise avant `maillage(h.S)`, la fusion vidant ses morceaux) va dans le maillage de loin de chaque zone, avec la silhouette (aucun appel de dessin de plus) ; avant, chaussées, trottoirs et cours disparaissaient avec le groupe de près. La portée est celle de tous les quartiers : `QUARTIER` (lod.js).

(28/12/2026) L'îlot des Vendangeurs (ilot.js) est bâti à l'ouest de la rue des Vendangeurs : le trottoir et la bordure de l'ouest sont ouverts devant la rue de la Serpette (V3) et la rue des Sarments (V2) (`PLAN_I.bouches` ; leurs arrondis sont à ilot.js) ; la lisse de châtaignier du bord de la vigne est retirée ; deux objets du rang 7 ont glissé sans changer d'ordre : le panneau de la place du Marché (z = 51,2) et le dernier lampadaire du trottoir (z = 108,6). Le banc `services` marche sur le trottoir ouvert au lieu d'enjamber la lisse.

(28/12/2026) La Loire (loire.js) : le trottoir sud de l'avenue du Stade et sa bordure s'ouvrent de x = 40,8 à 46,6 devant la rampe des Mariniers ; un lampadaire (52,2), le panneau de directions (AX + 2,4) et la poubelle des vestiaires ont été décalés, à leur place dans le registre.

(27/12/2026, Teddy : « la texture du camion de pompier aussi et de la caserne est à revoir ») La caserne : crépi blanc neuf (`T.crepi` ; avant, le vieil enduit fendu des maisons), piliers de béton au pied jaune et noir, trois portes sectionnelles rouges numérotées à rangée vitrée, bandeau anthracite (« CENTRE DE SECOURS »), auvent et ses appliques ; la tour, ses lames d'aération et le 18. Le camion : engins.js `caissePompiers` ; `nu: true` (ni plateau ni ridelles), aussi sur sa jumelle conduite (main.js).
