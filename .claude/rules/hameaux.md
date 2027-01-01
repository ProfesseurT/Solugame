---
paths:
  - "src/hameaux.js"
---

# `src/hameaux.js`

Les hameaux du nord (Teddy, 23/12/2026 : « ajoute des quartiers en haut avant la CUMA, fais en sorte que ça soit jolie et intégré » ; « les comportements de base sont toujours obligatoires, je pense aux poteaux BAL et autre potelés qui sautent, le personnage qui peut monter les rembardes »). Deux lieux habités entre le quartier des Varennes et la cave coopérative ; des noms inventés (`NOMS` : « Les Caves-Blanches », « Le Clos des Varennes », « Impasse des Pampres »), aucun chiffre, aucune date.

## Où

- **Les Caves-Blanches** : un hameau de vignerons au pied du coteau, le long de la route de la coopérative, côté colline (x de -80 à 24, z de -279,5 à la route). relief.js `COTEAU` : une terrasse taillée dans la pente à la hauteur de la chaussée (`dansCoteau`, posée dans `formeC` avant le talus de la route : la route garde son profil), un pan coupé à chaque bout (`fuite`). Derrière, le terrain garde sa hauteur : le front de taille, 7 à 8 m. D'ouest en est : le panneau du lieu-dit, la maison de vigneron (`vigneron` : tuffeau, un étage, une lucarne, son jardinet derrière un mur bahut et un portillon de fer), la cour des caves (deux portails dans la roche, le pressoir à vis, des barriques, une voiture), la longère adossée au rocher (`longere` : moellons, treille, bûcher, sa cheminée sort de l'herbe en haut du coteau), une cave seule et le puits, la maison enduite (`enduite` : un étage, volets rouges, muret de moellons, un fruitier), le potager derrière sa ganivelle (planches, cabane, une cave basse), la ferme (`ferme` : la longère à deux lucarnes ; `grange` : sa grande porte ; la cour, la charrette, la paille, le tilleul, une voiture), le calvaire, le second panneau. Quatre poteaux de bois sur le bas-côté (une lanterne chacun, la ligne, le branchement de chaque maison).
- **Le Clos des Varennes** : un lotissement sur le plat (y = 0, aucune retouche du relief), au nord de la route de la Garenne, juste après la placette (x de 46 à 96, z de -171 à -128). relief.js `CLOS` : la rue (l'axe x = 70, 5,2 m d'enrobé, un noeud de la route de la Garenne), sa raquette (un octogone de 6,6 m). Cinq pavillons récents, tous différents : `e1` (plain-pied, garage dans le volume, lames grises), `e2` (un étage, garage accolé, panneaux solaires, haie de thuyas, trampoline), `e3` (au fond : plain-pied en L, une aile bardée de bois, menuiseries grises), `o2` (combles à deux lucarnes, volets), `o3` (au fond : un étage, garage accolé, véranda). Devant chaque garage, la place de stationnement ouverte sur la rue (les voitures qu'on y prend) ; le reste du terrain est clos. À l'entrée : la poche de stationnement (trois places), l'armoire des boîtes aux lettres, un érable, le panneau du lotissement, la plaque de la rue et le panneau de voie sans issue ; trottoirs de pavés gris, trois lampadaires.

## Construction

`construireHameaux(K)` (monde.js, juste après la coopérative ; son propre tirage au sort `hasard(231226)` : celui du monde ne bouge pas). `logis(o, rr)` : une maison dans son repère (façade vers +z), ancienne (`st: 'a'` : petits bois, volets, corniche, chaînes d'angle, lucarnes de tuffeau) ou récente (`'n'` : menuiseries blanches ou grises, volets roulants, fenêtres de toit, panneaux solaires) ; ses ouvertures par face (`ouv` : `f` fenêtre, `p` porte, `g` garage, `b` baie, `G` porte de grange, `o` petit jour), `fond` (les murs descendent sous le sol : la pente). `poserLogis` la pose (boîte haute, mini-carte, fiche dans `lieux.maisons`). Au coteau, tout est posé sur `terrain(x, z)` : le rez-de-chaussée à la hauteur du coin le plus haut (`assise`), un perron, les murets en redans, les cours en nappes sur les triangles mêmes du terrain (`nappe`, leur gravier dans `COURS` pour `natureSol`). Au Clos, des dalles (`sole` : relief.js `dalle`) et `SANS_HERBE` (les touffes du monde réduites à rien, pas retirées) ; `lot(cote, z0, z1, xf, P)` donne le repère d'un terrain (u le long de la rue depuis son bord sud, v depuis la clôture), `devant` sa clôture, son portillon, sa place et ses retours.

Le front de taille (`coteau`) est dessiné d'après la grille du nord : les mailles à plat (`plate`), à leur bord la paroi à facettes, 30 à 85 cm en avant (elle cache la rampe que fait la maille voisine), quatre lits de roche (`haut`, `lits`) ; au-dessus un chapeau d'herbe jusqu'au terrain d'en haut ; sous 1,3 m, pas de paroi (le talus d'herbe, la paroi voisine y meurt en sifflet). Ses boîtes : les mailles du chapeau, par rangées (`haut` : la caméra) ; on ne le franchit ni d'en bas ni d'en haut.

Rend `{ lieux, reseau, groupes }`. `lieux` (devient `lieux.hameaux`) : `maisons` (les dix fiches : id, x, z, y, emprise, faîte), `coteau` (`front`, `maisons`, `poteaux`, `souche`), `clos` (`rue`, `lots`, `maisons`), `garees` (sept voitures `[x, z, cap, couleur, y]` : main.js les crée après toutes les autres, `voitureGaree`, numéros g18 à g24, dessinées à moins de 190 m), `flaques` (`[x, z, r, [meuble]]` : monde.js `flaquesNuit`), `mobilier`, `noms`. `reseau` : la rue du Clos, de (70, -125) à la raquette, une impasse.

## Les comportements de base

- Ce qu'on renverse passe par mobilier.js (`neuf5` : `it.rang = 5`, au bout du registre ; les 217 d'avant gardent leurs numéros) : 9 boîtes aux lettres sur poteau, 13 poubelles (bac vert au coteau ; bac gris et bac jaune au Clos), 4 poteaux électriques (leurs travées, les branchements : `it.fils`), 3 lampadaires, 4 panneaux (les deux du lieu-dit, la plaque de la rue, le panneau du lotissement). Rien de tel n'est fondu dans le décor avec une boîte fixe. Restent fixes : l'armoire des boîtes aux lettres du Clos (scellée, comme celles de la résidence), le calvaire, le puits, le pressoir.
- Sauter et enjamber (saut.md) : les murets bas disent leur hauteur (`h`) : au coteau, le mur bahut (0,84 m), le muret de moellons (1,04 m), la ganivelle du potager (1,05 m) ; au Clos, les murets sans lames (0,66 à 0,96 m). Arrêtent : les haies, les clôtures à lames (1,45 m), les portillons, les maisons, la falaise.
- Les maisons arrêtent le joueur et la caméra (`haut`) ; les clôtures, qui marche.

## Légèreté

Par hameau : un groupe de près (le décor et son ombre, `porteurs` ; les détails fins, `lod` taille 0,10 ; les sols ; les fils) et une silhouette de loin (murs, toits, falaise : `lod` QUARTIER.taille, un appel de dessin, sans ombre). Les listes de morceaux sont vidées une fois fusionnées. Rien n'est animé. Mesures : mesures.md.

## Branchements

relief.js (`COTEAU`, `CLOS`, `dansCoteau`, `aHameau`, `COURS`, `chausseeH` ; une ligne dans `formeC`, une dans `chaussee`) ; monde.js (l'appel, `aHameau` dans la boucle des arbres des collines : tirés puis pas plantés, et pour les balles de foin ; `flaquesNuit` ; `lieux.hameaux`, le réseau) ; cooperative.js (les arbres de son talus tirés mais pas plantés devant le hameau ; l'herbe du terrain du nord autour, `aHameau`) ; main.js (les voitures garées) ; mobilier.js (les rangs 4 et 5 du registre).

`reserve` (relief.js) n'est pas touché : monde.js ne tire les quatre nombres d'un arbre des collines que s'il n'est pas réservé ; y ajouter une zone décalerait tout le tirage du monde (vu au banc : le registre du mobilier changeait dès le 46e objet). `aHameau` est lu après les tirages.

## Banc

`node scripts/essai.mjs hameaux 1280x720` (après `cooperative`) : les dix maisons, différentes, fermées ; posées au sol (le seuil 0 à 10 cm au-dessus du coin le plus haut, 56 cm au plus au-dessus du plus bas) ; le registre (l'empreinte des 200 premiers, les 33 des hameaux au bout, chacun posé au sol, sa boîte) ; rien sur les chaussées (route de la coopérative, route de la Garenne, rue, raquette) ; le réseau (la rue en impasse, 300 trajets de même longueur, celui de la mission 5 point pour point) ; à pied (façade, lames, haie, portillon, falaise d'en bas et d'en haut arrêtent ; un muret du coteau et un muret du Clos enjambés) ; la caméra ; les sept voitures, l'une prise ; la nuit (les sept lampes, les fenêtres) ; de loin la silhouette seule ; le coût ; le van dans la rue du Clos, puis en conduite assistée devant le coteau jusqu'à la coopérative, sans choc ; le van renverse une boîte aux lettres (ses lettres volent) et un lampadaire, la sauvegarde les garde, ils sont remis ; captures `hameaux-*` de jour et de nuit.

(24/12/2026, la vie des quartiers) Ceux qui y vivent : habitants.js (sa fiche). Ici : `lieux.fenetres` (les fenêtres éteintes, notées par `logis` : `F`, posées dans le monde par `poserLogis`), `lieux.coteau.facade` et `zr`, `lieux.clos.vie` (par lot : `portillon`, `garage`, `place`, `rue`, `boite`, `bac`, `trampoline`). Le bac jaune du pavillon `o3` était planté dans la haie du nord : `service(Lt, uc + 1,2)`. Des détails : une brouette contre le pignon de la maison de vigneron, des fagots de sarments au pied de la cave seule, deux pots à lait contre la grange (on les enjambe) ; un ballon et un tracteur à pédales sur la pelouse de `e2`. Ce qu'on renverse ne traverse plus un muret : mobilier.js compte le décor des hameaux (les maillages « : décor » des groupes) parmi ce qui arrête une chute.

(26/12/2026) `logis` et `plaque4` sont exportés : faubourgs.js (les faubourgs du sud-ouest) s'en sert.
(27/12/2026) `logis` accepte `murT` (la matière du mur) et `toitG` (un autre toit : les croupes de vieuxbourg.js) : clos.js s'en sert.

(27/12/2026) Le Clos n'est plus une impasse : la raquette s'ouvre au nord sur la rue des Merisiers (nord.js), qui revient sur la route de la Garenne. La bordure et la haie du nord coupées, le banc décalé (`lieux.clos.banc`, lu par habitants.js), le lampadaire de la raquette au nord-est, la plaque « Rue des Pampres », le panneau de voie sans issue retiré ; le registre ne bouge pas (33 objets).
(27/12/2026, le lot du moteur) Les sols restent visibles de loin : une copie de `h.S` (prise avant `maillage(h.S)`, la fusion vidant ses morceaux) va dans le maillage de loin de chaque hameau, avec la silhouette (aucun appel de dessin de plus) ; avant, chaussées, trottoirs et cours disparaissaient avec le groupe de près. La portée est celle de tous les quartiers : `QUARTIER` (lod.js).

(27/12/2026) Le premier portail de la cour des caves s'ouvre : `lieux.coteau.visite` ({ x, y, front }), son portail et sa galerie bâtis par caves.js ; ici, sa plaque et son ombre. `poserLogis` passe par `blanchir` (blancs.js : les maisons blanches).

(01/01/2027) Les barriques de la cour des caves et des façades sont bombées (modeles.js `futBombe`).

(01/01/2027) Les chaises de terrasse : un piètement, à 72 cm de l'axe de la table (comme nord.js).
