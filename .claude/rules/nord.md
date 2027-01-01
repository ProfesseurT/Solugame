---
paths:
  - "src/nord.js"
---

# `src/nord.js`

Le nord de la ville (Teddy, 27/12/2026 : « c'est DES nouveaux quartiers raccordés à ce qui existe déjà et qui soit pertinent [...] tu peux faire des maisons et des habitations de toutes sortes [...] surtout tout doit être relié sur des routes qui sont cohérentes aussi »). Le bourg et les Varennes reliés par une vraie rue, le Clos des Varennes qui n'est plus une impasse, deux quartiers habités. Des noms inventés (`NOMS`), aucun chiffre, aucune date, aucune marque.

## Les rues et leurs carrefours

- **La rue des Hauts** (`HAUTS` : 5,6 m, l'axe `axe`) : du parvis de la mairie (nœuds (95 ; -76,5) et (95 ; -63,5) de la rue de la place) elle passe entre le Bar Le Cep et la mairie (de vieux pavés jusqu'à z = -84,5, puis de l'enrobé), monte en biais et débouche sur la route de la Garenne en x = 88 (et non 80 : la balise de (81 ; -120,4) garde sa place et son numéro). Rien n'est démoli. Presque droite exprès : un premier tracé en S plus marqué faisait couper les virages à la conduite assistée (elle vise 6 à 10 m devant elle). Un dos-d'âne avant la place (relief.js `BOSSES`, « hauts » ; son panneau au rang 8).
- **La rue des Merisiers** (`MERISIERS` : 5,2 m) : de la raquette du Clos (hameaux.js : ouverte au nord, la haie coupée, le banc et un lampadaire décalés) elle contourne le pavillon e3 par le nord, file à l'est (z = -170,3), tourne au sud (un quart de cercle de 12 m) et débouche sur la route de la Garenne en x = 124.
- **La sente du Pré** : à pied, de la route de la Garenne à la rue des Merisiers, derrière les haies du Clos (une chicane qu'on enjambe).
- Le réseau (`reseau`, `lieux.reseauN`) : on entre en biais à chaque bouche depuis les nœuds de la route de la Garenne (`noeud(i)` : tunnel.js, un point de `TRACE_G` sur six). Deux lignes à sens unique de plus relient en biais la boucle de la place à la rue de la mairie : dans l'angle droit coupé court de (95 ; -53,2), la conduite assistée croyait le point visé derrière elle et faisait demi-tour. Jamais un nœud qui revient en arrière (essayé : un point à z = -130,5 après -131, le tracteur attelé tournait en rond sur le pré). Pas de `cout` : le van, le tracteur et le tracteur attelé y passent dans les deux sens ; aucun trajet de mission au départ ou à l'arrivée du domaine ne change (le banc le vérifie) ; du bourg, tout ce qui est au nord est plus près (la placette des Varennes : 638 -> 246 m ; le château depuis la cave : 861 -> 733).

## Les Hauts du Bourg (x de 57 à 103, z de -120 à -66)

À l'ouest : le verger clos (huit fruitiers, trois ruches, une échelle, un muret qu'on enjambe), la Cour des Hauts (un corps de ferme rénové : `cour-longere` deux logements, `cour-grange` sa porte charretière vitrée, la charreterie ; la camionnette du menuisier), la placette de la Pompe (la pompe à bras et son auge, trois tilleuls, un sapin). À l'est : `jumelle-nord` et `jumelle-sud`, mitoyennes, à l'alignement ; `longere-haut`, sa treille, sa cour. Le terrain x de 56 à 72, z de -119 à -98 est laissé à la maison de santé (services.js). Le trottoir va jusqu'aux façades (`comble`).

## La Garenne (x de 78 à 152, z de -185 à -128)

`maison-bois`, `bande-1` à `bande-3` (trois maisons en bande), `jumelee-est` et `jumelee-ouest` (garages), `pavillon-garenne`, `residence` (deux étages, un hall, des balcons, l'abri à vélos, cinq places), le potager partagé (ganivelle, épouvantail, cabane), le coin des merisiers dans le virage, le pré commun et ses jeux. Le terrain est mis à plat (relief.js `GARENNE_N` : deux rectangles dont les bords tombent sur les sommets du grand terrain, raccordés aux collines sur 36 m). Le tremplin du pré (relief.js) garde son élan et sa retombée libres : rien ne se pose dans son couloir (un axe de cap 1,9 rad par (114 ; -136,5), 1,6 m de chaque côté 44 m avant, 3 m à partir de 15 m avant et jusqu'à 60 m après ; essayé : la chicane de la sente y arrêtait les voitures, banc `gravite`) ; la rue le traverse, sans trottoir ni mobilier là.

## Construction

`construireNord(K)` (monde.js, juste après le quartier du Stade) : son propre tirage `hasard(271226)`. Les outils viennent de faubourgs.js (`sole`, `lot`, `cloture`, `terrain`, `poserLogis`... copiés, leurs fermetures ne s'exportent pas) ; `logis` et `plaque4` de hameaux.js. En plus, pour des rues courbes : `ligne(P)` (`pt(s, w)` : le point à s mètres, w à gauche de l'axe ; `s(x, z)`), `bande`, `trottoir(L, cote, s0, s1, ...)` (cote 1 : à gauche) et sa bordure, `passage`, `cedez`, `bouche` (les deux arrondis sur une route est-ouest), `comble` (du trottoir à une ligne de façades). La nature du sol : `SOLS_N` (relief.js : des polygones convexes, plus des rectangles).

Rend `{ lieux, reseau, groupes }` ; `lieux` (devient `lieux.nord`) : `maisons` (treize), `hauts` et `garenne` (leurs lieux, `ligne`), `vie`, `garees` (dix ; un sixième élément : le modèle), `flaques`, `fenetres`, `mobilier`, `velos` (monde.js `garerVelos`), `reperes` (onze : l'appli GPS), `quartiers` (habitants.js), `plan`, `noms`.

## Les comportements de base

- Mobilier au rang 10 (55 objets : 13 boîtes aux lettres, 19 poubelles, 9 panneaux, 7 lampadaires, 6 réverbères, 1 corbeille) ; treize lampes et leurs flaques ; les fenêtres du soir (deux groupes de plus, 29 et 54) ; les cheminées (hiver.js, `feu`) ; des couronnes, un sapin, une guirlande sur deux balcons (du décor fixe).
- Treize habitants (`gens`, dans ce module ; textes.js `HABITANTS`) : aux Hauts, Tanguy le menuisier charge sa camionnette (7 h 20) et la décharge (17 h), Solange au verger et à ses ruches, Armand sur le banc de la pompe, Irène et Blaise, les jumelles ; à la Garenne, Élodie au banc des jeux, Malo (un ballon) et Zoé aux jeux quand il n'y a pas école, Romain sort ses bacs, Hakim rentre du car le soir par la sente, Yvette, Mathilde au potager, Octave. Quatre flâneurs, treize moineaux, deux chats. `Q.loin` : 80 m.

## Légèreté

Par quartier : le groupe de près et la silhouette (`tailles` 0,35 : du domaine, la silhouette seule) ; la chaussée est aussi dans la silhouette (sinon, à un petit palier, la rue disparaissait à 75 m, les maisons restaient). De 26 à 46 appels de dessin et de 112 000 à 152 000 triangles de plus sur place ou depuis la place du bourg, rien au domaine (mesures.md).

## Branchements

relief.js (`GARENNE_N`, `aNord`, `SOLS_N`, la bosse « hauts »), monde.js (l'appel, l'herbe, les arbres des collines, les balles de foin, hiver.js, les flaques, les vélos, `lieux.nord`), main.js (les voitures garées), habitants.js (les quartiers, les fenêtres, le ballon, une `navette` sans rien à porter), hameaux.js (la raquette), textes.js.

## Banc

`node scripts/essai.mjs nord 1280x720` (juste après `hameaux`) : treize maisons, le sol à plat, le registre, rien sur les chaussées ni dans le couloir du tremplin, le réseau (les trajets des missions point pour point), à pied, la caméra, les voitures, la nuit, de loin, les repères, la nature du sol, le coût ; le van, le tracteur, le tracteur et sa remorque en conduite assistée, six trajets chacun, sans choc ni rien de renversé ; une boîte aux lettres, un réverbère et un lampadaire renversés, gardés, remis ; captures `nord-*`. Les chemins des habitants : banc `habitants`.

(27/12/2026, la passe d'ensemble) Le quartier s'affiche « Les Merisiers » (`NOMS.garenne` : son panneau, le GPS) : « La Garenne » est déjà une parcelle du domaine ; le code et cette fiche gardent `garenne`.
(27/12/2026) Banc `nord` : le van est rangé au domaine avant les trajets du tracteur (il restait à la placette, où finissent deux d'entre eux) ; « de loin » se juge de la départementale à l'ouest du domaine (-150, 10), comme le banc hameaux : la portée est celle de tous les quartiers (lod.js `QUARTIER`, 174 m en 720 lignes au palier haut), la cour du domaine n'est qu'à 160 m des Hauts.

(01/01/2027) `terrasse` : les chaises à 72 cm de l'axe de la table (85 avant : le dossier de celles du fond entrait dans le mur du pavillon, une tache noire en dents de scie), et un piètement.
