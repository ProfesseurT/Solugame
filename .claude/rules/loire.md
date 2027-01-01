---
paths:
  - "src/loire.js"
---

# `src/loire.js`

La Loire (Teddy, 28/12/2026 : « y'a la Loire qui passe sur la Map quelque part, obligatoire ça. Si tu peux ajouter une levée avec une route à l'ancienne et des maisons qui jouxtent cette route aussi, ça fera la ville de bord de loire parfaite. Les caves de Tuffeau seront à créer un peu partout et des maisons blanches aussi »). Tout le sud de z = 170, à la place de la colline du sud. La Loire est vraie, le village imaginaire : aucun fait historique, aucune date, aucune hauteur de crue (les repères du relais portent des mots : « la grande eau »...).

## Le relief (relief.js, le bloc « la Loire »)

`LEVEE` : le plan ; `h` 4,4 m (la crête), `demi` 2,6 (la chaussée), `rampes` (x = -165, 43,7, 160), `cale`, `eau` -1 (le niveau du fleuve). `zLevee(x)` : l'axe de la route, en courbe douce de z = 218 à 226 ; tout se mesure par rapport à lui (v = z - zLevee(x), positif vers le fleuve). Du nord au sud : la varenne (plate, y = 0), le talus, la crête, la grève (`zGreve`), le lit, la rive sud à v = 108 et au-delà (`falaiseS` : la falaise de tuffeau, puis le coteau). À l'est, `falaiseE` : la falaise au pied du coteau des Coteaux. `LIT` : la grille fine (X, Z, H, 207 x 33), en colonnes serrées aux arêtes ; `terrainL` la lit, `fine` (monde.js) retire du grand terrain ce qu'elle couvre. `aLoire(x, z)` : ni arbre des collines ni balle de foin, écartés après le tirage (`naturelle` et `reserve` n'ont pas bougé). `SOLS_L`, `chausseeL` : la nature des sols.

Les bornes : `profondeur(x, z)` (l'eau au-dessus du fond), `zGue(x)` (où elle atteint `gue`, 50 cm) ; `permis` et `ramener` s'y arrêtent : à pied, l'eau aux genoux (44 à 46 cm mesurés), puis on glisse le long de la borne. Rien ne nage, rien ne flotte.

## La route, les rampes

La route de la Levée : enrobé clair usé entre deux rives pavées, de x = -165 à 160 ; parapet au port, bornes de pierre ailleurs, platanes, douze réverbères, bancs. Trois rampes pavées : la rue des Carriers (`x` -165), la rampe des Mariniers (43,7, en face de la rue des Vendangeurs), la rocade (160). Pentes mesurées 8,4, 7,3 et 6,8 % (le plan demandait 8). Le réseau (`raccorderLoire`, après tous les autres raccords de monde.js) : la rampe des Mariniers part de l'avenue par deux biais courts et une entrée en face de la rue ; à l'est, l'entrée se pose là où la rocade passe à x = 160. Aucun des 1 225 trajets d'avant ne change de longueur. services.js : le trottoir sud de l'avenue s'ouvre de x = 40,8 à 46,6, trois meubles y ont été décalés (même numéro au registre).

## Les maisons

Vingt, vingt gabarits, côté ville : tuffeau blanc et chaux, ardoise, lucarnes ; leur rez-de-chaussée est à la hauteur de la route, un étage de plus se voit côté jardin (`jupe: false` dans `poserLogis`, faubourgs.js : le mur descend jusqu'à la varenne). `relais` (l'ancien relais des mariniers, l'enseigne à l'ancre, les barriques, les repères de crue), `passeur` (la cloche). Rang 15 du registre. Fenêtres : trois groupes (`levee-ouest`, `levee-port`, `levee-est`, habitants.js). Quatre voitures garées. Le quartier `levee` : Barnabé (le passeur), Radegonde, Mahaut, deux flâneurs ; leurs chemins restent hors de la chaussée quand ils s'arrêtent (à v = 2,75, un tracteur en conduite assistée attendait sans fin).

## L'eau

`creerEau(ciel)` : une matière, un maillage, un appel de dessin ; ni miroir ni texture. Le shader lit les uniformes du ciel (`ciel.js` rend `U`) : le reflet du dégradé de l'heure, la rive d'en face calculée d'après sa hauteur, deux trains de rides qui descendent le courant, l'éclat du soleil ou de la lune, le fond qui se voit au bord, la nuit les traînées des réverbères et des fenêtres. La brume est celle du décor.

Le port : la cale pavée, un perré, des escaliers, une gabare à voile carrée, deux toues cabanées, des fûtreaux ; quatre bancs de sable, l'île, les épis de pierre, les saules têtards, des mouettes posées (immobiles, dans le décor).

`VieLoire` (main.js) : `rouler(tr, dt)`, appelé au sud de z = 228 seulement : l'eau freine, la gerbe, le son `plouf`, la secousse ; à la borne on s'arrête, la marche arrière en sort toujours. Attelé : remorque.js `heurte` arrête aussi quand un coin du plateau passe la borne (en reculant). `maj` : le bruit d'eau, les bateaux qui se balancent.

## La rive d'en face, le pont, la voie verte (27/12/2026)

Tout est dans `src/rivesud.js` (fiche `rivesud.md`) ; relief.js en porte le terrain (`SUD`, `quaiS`, `bordS`, `frontS`, `ySud`, `PONT`, `surPont`). On traverse : `profondeur(x, z, y)` rend 0 à qui est au-dessus de l'eau (le tablier). Au-delà des maisons, des deux côtés, la chaussée de la levée est du stabilisé ocre entre deux filets de gravier (`terrainLoire`).

## La carte

La primitive `{ t: 'e', c, pts }` de `plan` : un polygone de couleur (l'eau, l'île, les sables, la cale), dessinée par monde.js (la mini-carte) et gps.js (`EAUX`, `G.eaux` : au-dessus du relief, sous les routes). Onze repères (`lieux.loire.reperes`).

## Banc

`loire` (essai.mjs) : le terrain, les pentes, la chaussée libre, le réseau, les maisons, le registre, l'eau à pied, en van, en tracteur, avec la remorque, le van et le tracteur en conduite assistée d'un bout à l'autre dans les deux sens et par les trois rampes, la nuit, les silhouettes. Un défaut remis : `DEFAUT=mur` (une boîte sur la route : trois échecs), `DEFAUT=eau` (sans `VieLoire.rouler` : quatre). `VUES=`, `HEURES=jour,soir,nuit,neige,brume`, `COUT=1`.

## Le coût (banc `budget`, avant puis après ; appels de dessin / milliers de triangles)

Moyen, 1280 x 720 : le domaine 193/547 puis 209/602, le stade 146/490 puis 163/574, la Croix-Verte 208/679 puis 224/759, le Midi 145/535 puis 158/617, les Coteaux 250/1092 puis 265/1143 ; la route de la Levée 135/559. Faible, 390 x 844 : le domaine 81/254 puis 90/288, le stade 62/181 puis 73/236, la Croix-Verte 102/357 puis 112/412, le Midi 67/199 puis 78/252 ; la levée 58/232. Sommets 2 096 puis 2 215 k, géométries 106,1 puis 109,7 Mo, un programme de plus (l'eau). Le terrain : dix blocs d'herbe et de sable, et la roche des deux falaises en un seul maillage.

Les habitants de la levée : Barnabé, Radegonde, Mahaut (des prénoms encore libres dans `HABITANTS`).

(27/12/2026) L'eau reflète vraiment la rive sur ordinateur au palier haut : `src/miroir.js` (rendu.md) ; ailleurs, le reflet calculé d'avant.

(27/12/2026) Le terrain raide de la falaise est ouvert de x = -0,7 à 6,7, derrière la roche dessinée : le portail des Caves du domaine (souterrain.md).

(31/12/2026, l'audit) Le promeneur du trottoir des maisons marche au large des barriques du Relais (sa bande : de 2,75 à 2,45 m de l'axe ; à 3,5, il butait dessus toute la journée) ; les deux barriques sont bombées (deux troncs de cône, quatre cercles). Banc `loire` : personne ne marche sur place dix secondes, la bande du promeneur ne touche aucune boîte.

(01/01/2027) Les façades nord (côté jardin), sombres et verdâtres à 11 h : corrigé dans le shader commun (modeles.md : le rebond du sol, le voile vert de `cl_murVieux`).
