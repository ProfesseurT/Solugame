# `src/caves.js` et `src/blancs.js`

Les caves de tuffeau et les maisons blanches (Teddy, 27/12/2026 : « Les caves de Tuffeau seront à créer un peu partout et des maisons blanches aussi »). Tout au nord de z = 170. relief.js n'est pas touché : la roche s'adapte au terrain.

## Une entrée

`batirEntree(o, T_ = terrain)` : `o = { x, z, cap, y, large, haut, modele, blanc, outils, porte, volet, devant, graine, roche }`. Repère : la façade vers `cap` (avant = (sin cap, cos cap)), u le long du pan, w vers le fond : X = x + u cos cap - w sin cap, Z = z - u sin cap - w cos cap. `y` : le sol du seuil ; sans lui, au-dessus du terrain partout où l'entrée est creusée (des marches devant s'il le faut). `devant` : la longueur de la cour de gravier (5,2 m ; 0 : aucune), posée sur `T_`. `roche: false` : l'entrée seule, contre une falaise qui existe déjà. Rend `{ G, D, S, y, cheminee, lampes, boites }`, déjà tournés et posés ; `poserBoites(col, boites)` : ses collisions (la roche arrête aussi la caméra ; un banc s'enjambe).

Cinq modèles : `vigneron` (arc, deux battants, soupirail), `fronton` (pilastres, fronton, oculus, banc), `troglo` (l'habitation : porte, fenêtre qui s'éclaire, volets, cheminée dans l'herbe, lanterne ; `blanc` : à la chaux), `remise` (arche ouverte de 2,5 m : barriques, ou `outils`), `muree` (moellons, lierre). `visite` : le portail de la cave où l'on entre (ses battants à part).

La roche : une grille de hauteurs (le chapeau, herbe à plat, roche quand c'est raide) qui passe sous le terrain en arrière et sur les flancs, un front à facettes par lits ; le pied des murs (`PB`) descend toujours sous le terrain. La silhouette (reprise du 27/12/2026 : « un bloc en trapèze posé sur l'herbe ») : `coeur`, ce qui est taillé droit autour de la maçonnerie ; de chaque côté un épaulement bas et long (`Ws`, `T0` : sa ligne de crête, `prof`) qui recule dans la pente (`recul`) et finit sous l'herbe ; la crête bombe et penche (`bosse`), l'herbe y retombe en languettes, des blocs affleurent au-dessus et s'éboulent au pied. `large` ne compte pas les épaulements (environ 2 m de plus de chaque côté : `aCave`). Tout est tiré d'après la place (`hh`), jamais au hasard. La roche est en `T.enduit` (pas de joints), la maçonnerie en `T.pierre`.

## Les places

`PLACES` (16) : la route de la coopérative (3), la route de la Garenne et la tranchée nord du tunnel (4), la tête sud du tunnel (2), la route du château (3), la Croix-Verte à l'ouest (2), au-dessus des Varennes (1), à l'est de la rocade (1). Il faut un terrain qui monte de 2,5 m en 6 m (1,7 m côté château) : sur un pré plat, l'entrée a l'air d'une casemate. Le devant de chaque porte reste libre (ni balise, ni panneau, ni glissière, ni vigne : le banc le lit dans le registre du mobilier, les boîtes et `natureSol`). `aCave(x, z, m)` : ni arbre des collines ni balle de foin (monde.js, lu après les tirages, comme `aHameau`). `K.autres = [[nom, places], ...]` : un secteur de plus (la rive de la Loire).

`construireCaves(K)` (monde.js, après l'îlot, avant `definirInterieur`) rend `{ lieux, groupes, visite }` ; `lieux.caves` : `entrees`, `flaques`, `cheminees`, `reperes`, `mobilier`, `visite`, `habitations`. Mobilier au rang 16 : la boîte aux lettres de chaque troglodyte.

## La cave qu'on visite

Aux Caves-Blanches, le premier portail de la cour des caves (hameaux.js donne `lieux.coteau.visite`, et garde la plaque). La galerie est à sa vraie place sous le coteau (19 m, voûte, barriques, casiers, grille ; une chambre à l'est : le tonneau, le banc taillé, la pierre gravée). `jeu.dedans = 'cave'` ; `CaveVisite` (main.js `caveT`), sur le modèle de l'église : `gestes.passer`, fondu, `isoler`. La porte du dedans est à 4 m de celle du dehors : on y est posé d'un coup, derrière le fondu. Le sol : `etage` (relief.js), seulement pour qui est sous `lieu.haut` ; les murs portent `sous`, ce que le coteau porte au-dessus reçoit `sur` le temps qu'on est dedans (`colline`) : dehors, la falaise arrête la caméra et le joueur comme avant. La caméra : `cam.interieur`, puis deux garde-fous (le point suivi jamais dans un mur, la caméra ramenée si un demi-tour brusque la met derrière). Texte : `CAVES` (textes.js), aucun chiffre ; le personnage ne boit pas.

## Les maisons blanches

`blancDe(x, z)` : d'après la place, aucun tirage. `blanchir(o, x, z, id)` dans les `poserLogis` et `batir` des quartiers et du Vieux Bourg ; monde.js `maison` appelle `blancDe`. Quatre blancs (`BLANCS`, dans `TYPES` de modeles.js : trois à l'enduit taloché, `T.enduitNeuf`, un en pierre). Leur hexadécimal est un peu froid : la lumière du jour est dorée, un blanc crème s'y confondait avec les tuffeaux (« elles sont crème comme les autres »). Mesuré sur l'image, au soleil de 11 h, un mur blanc contre ses voisins tournés du même côté : ΔE 10 à 14 avant, 19 à 24 après ; son jaune (b*) 16 à 20 avant, 7 à 11 après, les voisins vers 28 ; au plus clair 227 sur 255 ; sous la neige il reste plus sombre qu'elle. Changer un blanc : blancs.js et `TYPES` ensemble, puis le banc. `GARDE` : les noms qui gardent leur couleur ; une vitrine, une boutique, un drapeau, des pans de bois aussi ; `blanc: false` sur une fiche la retient. Une maison blanche garde ou reçoit ses chaînes d'angle. `HABITATIONS` : le compte, pour le banc. Une nouvelle maison d'un quartier passe toute seule au tirage de sa place ; la déplacer peut changer sa couleur.

## Légèreté

Cinq secteurs : un maillage de roche toujours dessiné (rien n'apparaît en roulant), ses sols et ses détails de près. Dedans, l'extérieur est retiré de la scène. Mesures au banc : 5 maillages et environ 15 200 triangles en tout (un secteur hors du champ ne coûte rien), 5 000 triangles de détails et de sols de près ; dedans, 6 appels au téléphone.

## Banc

`node scripts/essai.mjs caves 1280x720` ; `VUES=toutes` (ou des noms, `galerie`) et `HEURES=jour,soir,nuit,neige` : des captures seules ; `DEFAUT=flotte`, `mur`, `blanc` ou `creme` (les murs repeints dans l'ancienne teinte) : un défaut remis, le banc le voit. `MESURE=1` : les écarts de couleur seuls, à 11 h, 12 h 30 et sous la neige ; avec `HTML=<une autre page construite>`, l'avant.

`budget`, avant puis après ce lot (appels / milliers de triangles, ombres comprises). Faible, 390 x 844 : le domaine 81/254 puis 81/254, le bourg 93/430 puis 94/433, la coopérative 49/211 puis 52/216, l'entrée est 166/732 puis 170/738. Moyen, 1280 x 720 : le bourg 203/956 puis 205/965, la coopérative 87/434 puis 92/446, l'entrée est 371/1540 puis 378/1557, le domaine 193/547 puis 194/549 (au-dessus de son plafond de 530 avant ce lot déjà).

(27/12/2026) Une place `roche: false` (la falaise existe déjà et n'a pas de trou : la Loire) : l'entrée est avancée de sa profondeur (`FOND`), sinon la falaise la bouche. Treize de plus : neuf en face, vues de loin, quatre au pied du coteau de l'est.

27/12/2026 : pas de cave entre x = 48 et 67 au bord de la route de la coopérative (le chemin des vignes de la CUMA y débouche, coop-vigneron retirée) ; une tranche de roche d'un seul sommet n'a pas de boîte.
