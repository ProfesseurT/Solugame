# `src/caves.js` et `src/blancs.js`

Les caves de tuffeau et les maisons blanches (Teddy, 27/12/2026 : « Les caves de Tuffeau seront à créer un peu partout et des maisons blanches aussi »). (27/12/2026, Teddy : « les maisons qui sortent de terre du tuffeau c'est très mal fait, tu peux les virer, elles sont uniquement dans une falaise [...] les bosses "maison" c'est pas possible ») Les quinze entrées des prés et la butte modelée autour de chacune ont été retirées : ne jamais en remettre hors d'une vraie falaise. Reste ici : la maçonnerie d'une entrée (`batirEntree`), la cave qu'on visite aux Caves-Blanches ; les caves et les maisons des falaises sont dans rivesud.js.

## Une entrée

`batirEntree(o, T_ = terrain)` : `o = { x, z, cap, y, large, haut, modele, blanc, outils, porte, volet, devant, graine, roche }`. Repère : la façade vers `cap` (avant = (sin cap, cos cap)), u le long du pan, w vers le fond : X = x + u cos cap - w sin cap, Z = z - u sin cap - w cos cap. `y` : le sol du seuil. `devant` : la longueur de la cour de gravier (5,2 m ; 0 : aucune), posée sur `T_`. L'entrée est seule : la roche est déjà là (rivesud.js `falaise`, avec un trou devant la voûte). Rend `{ G, D, S, y, cheminee, lampes, boites }`, déjà tournés et posés ; `poserBoites(col, boites)` : ses collisions (la roche arrête aussi la caméra ; un banc s'enjambe).

Cinq modèles : `vigneron` (arc, deux battants, soupirail), `fronton` (pilastres, fronton, oculus, banc), `troglo` (l'habitation : porte, fenêtre qui s'éclaire, volets, cheminée dans l'herbe, lanterne ; `blanc` : à la chaux), `remise` (arche ouverte de 2,5 m : barriques, ou `outils`), `muree` (moellons, lierre). `visite` : le portail de la cave où l'on entre (ses battants à part).

## La cave qu'on visite

Aux Caves-Blanches, le premier portail de la cour des caves (hameaux.js donne `lieux.coteau.visite`, et garde la plaque). La galerie est à sa vraie place sous le coteau (19 m, voûte, barriques, casiers, grille ; une chambre à l'est : le tonneau, le banc taillé, la pierre gravée). `jeu.dedans = 'cave'` ; `CaveVisite` (main.js `caveT`), sur le modèle de l'église : `gestes.passer`, fondu, `isoler`. La porte du dedans est à 4 m de celle du dehors : on y est posé d'un coup, derrière le fondu. Le sol : `etage` (relief.js), seulement pour qui est sous `lieu.haut` ; les murs portent `sous`, ce que le coteau porte au-dessus reçoit `sur` le temps qu'on est dedans (`colline`) : dehors, la falaise arrête la caméra et le joueur comme avant. La caméra : `cam.interieur`, puis deux garde-fous (le point suivi jamais dans un mur, la caméra ramenée si un demi-tour brusque la met derrière). Texte : `CAVES` (textes.js), aucun chiffre ; le personnage ne boit pas.

## Les maisons blanches

`blancDe(x, z)` : d'après la place, aucun tirage. `blanchir(o, x, z, id)` dans les `poserLogis` et `batir` des quartiers et du Vieux Bourg ; monde.js `maison` appelle `blancDe`. Quatre blancs (`BLANCS`, dans `TYPES` de modeles.js : trois à l'enduit taloché, `T.enduitNeuf`, un en pierre). Leur hexadécimal est un peu froid : la lumière du jour est dorée, un blanc crème s'y confondait avec les tuffeaux (« elles sont crème comme les autres »). Mesuré sur l'image, au soleil de 11 h, un mur blanc contre ses voisins tournés du même côté : ΔE 10 à 14 avant, 19 à 24 après ; son jaune (b*) 16 à 20 avant, 7 à 11 après, les voisins vers 28 ; au plus clair 227 sur 255 ; sous la neige il reste plus sombre qu'elle. Changer un blanc : blancs.js et `TYPES` ensemble, puis le banc. `GARDE` : les noms qui gardent leur couleur ; une vitrine, une boutique, un drapeau, des pans de bois aussi ; `blanc: false` sur une fiche la retient. Une maison blanche garde ou reçoit ses chaînes d'angle. `HABITATIONS` : le compte, pour le banc. Une nouvelle maison d'un quartier passe toute seule au tirage de sa place ; la déplacer peut changer sa couleur.

## Légèreté

Dedans, l'extérieur est retiré de la scène. Dedans, 6 appels au téléphone.

## Banc

`node scripts/essai.mjs caves 1280x720` ; `VUES=toutes` (ou des noms, `galerie`) et `HEURES=jour,soir,nuit,neige` : des captures seules ; `DEFAUT=pre` (une entrée dans un pré), `blanc` ou `creme` (les murs repeints dans l'ancienne teinte) : un défaut remis, le banc le voit. `MESURE=1` : les écarts de couleur seuls, à 11 h, 12 h 30 et sous la neige ; avec `HTML=<une autre page construite>`, l'avant.

(27/12/2026) La pierre gravée de la cave visitée est un des indices de la galerie murée (galerie.md) : `galerie.indice('cave')`.

(29/12/2026) Le tonneau est bombé (un vrai galbe) ; les volets des troglos sont en bois peint (`T.bois`).

(01/01/2027) À l'ombre, les blancs sortaient lavande (b* -6 à -11) : la lumière du ciel y est réchauffée pour eux seuls (modeles.md) ; b* -1 à -6, l'écart aux voisins à l'ombre ΔE 7 à 22 (11 à 24 avant), au soleil les mêmes nombres au bit près. `MESURE=1` : les faces 4, -4 et 2 disent l'ombre. Les barriques des remises sont bombées (`futBombe`).
