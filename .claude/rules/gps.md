---
paths:
  - "src/gps.js"
---

# `src/gps.js`

Le GPS du téléphone du personnage (Teddy, 26/12/2026 : « on ne voit que la carte en haut à droite mais c'est pas suffisant pour s'orienter. quand on clique dessus il faut simuler le fait qu'on prenne son téléphone pour ouvrir l'application GPS et voir ou naviguer sur la carte d'ici. pareil direct dans le téléphone quand on le prend. »). Icône (`ICONE_GPS`), couleurs (`COULEUR_GPS`, un vert d'eau ; la mission garde l'orange) et interface sont originales : aucune appli de cartes existante n'est copiée, aucune marque.

## L'ouvrir

- Toucher la mini-carte (`#carte`, index.html : elle prend les touchers, un petit signe au coin, « G » à la souris), la touche G (controles.js : l'action `'gps'` ; M coupe déjà le son), le bouton Vue de la manette (le 8) : main.js `sortirGps` ouvre le téléphone sur l'appli (`tel.ouvrir('gps')` : le même geste que la poche, `joueur.telephone`), ou le range s'il y est déjà. Pas pendant un appel (`mission.peutFermer`), ni derrière le portable, la carte de fin, l'appareil photo.
- Dans le téléphone : la neuvième icône de l'accueil (telephone.js `APPS`, `ICONES.gps`). L'écran `gps()` de telephone.js n'est qu'un trou (`html`) ; `afficher` appelle `brancher(ecran)`, qui y met la racine du GPS, construite une fois et gardée (le canevas, la liste, le champ de recherche ne sont pas refaits à chaque `afficher`). Les boutons portent `data-a="gps-..."` : telephone.js les passe à `action(nom, arg)` sans redessiner. `quitter()` (téléphone rangé, retour à l'accueil) : la prochaine ouverture repart de soi (carte centrée, liste et fiche refermées).

## La carte

- Vectorielle, le nord en haut (x à droite, z vers le bas), nette à tous les zooms : `preparer(plan)` range une fois, à la première ouverture, les primitives de la mini-carte (monde.js rend `plan` : `r` rectangle, `rangs`, `a` arbre, `b` bâtiment, `p` polygone, `l` ligne, `o` rond) en `Path2D` par nature. La nature d'une surface vient de sa couleur sur la mini-carte (`CLASSES` : route1 la départementale, route2 l'enrobé, pave, trottoir, place, chemin, cour, vigne, parc, beton, metal ; inconnue : dalle) ; une ligne de moins d'un mètre est une clôture, en tirets le tunnel, de plus de 6,2 m une grande route. Une nouvelle couleur de sol dans `plan` : l'ajouter à `CLASSES` (sinon elle est une dalle claire). Le style : `P`.
- Le relief : `terrain(x, z, 999)` sur une grille de 11 m qui déborde de la carte (`RELIEF`, de -830 à 790 m : les collines autour, quand on voit tout le pays), un ombrage (une petite image, éclairée du nord-ouest, adoucie sur trois cases) et des courbes de niveau tous les 5 m (carrés en marche).
- Deux canevas : le fond (`dessinerFond` : la carte et les noms à la vue courante, refait seulement quand on glisse ou zoome, `fondSale`) et l'écran (`dessiner` : le fond recopié, puis l'itinéraire de la mission en tirets, celui d'une fiche en pointillés, le guidage, les véhicules du domaine, la balise de la mission, les épingles, soi, l'échelle ; `sale`). `maj` ne redessine que si quelque chose a bougé (`vu`). L'appli fermée, rien n'est dessiné ni mesuré.
- La vue : `cx`, `cz`, `s` (pixels CSS par mètre ; de `zoomMin`, tout le pays, à 7 ; 1,55 à l'ouverture), `suivre` (la carte suit le joueur tant qu'on ne l'a pas fait glisser ; le bouton de recentrage le remet). `gestes()` : un doigt ou la souris glisse, deux doigts pincent, la molette zoome autour du curseur, un toucher court ouvre un lieu ou pose un point, un second toucher aussitôt zoome deux fois et défait le premier. Boutons : la boussole (tout le pays), +, -, se recentrer.
- Les noms (`noms`) : les quartiers en capitales (jusqu'au zoom 2,7), les pastilles des lieux puis leurs noms selon `GENRES[genre].s`, les parcelles, les rues le long de leur axe (`a`) ; un nom qui en chevaucherait un autre se tait (`boites`), dans l'ordre `ORDRE_NOMS`.

## Les lieux

- `lieux` (une fois) : `existants(L)`, la table du monde d'avant (places lues dans `lieux`, noms de textes.js : `GPS.noms`, `GPS.rues`, `CLIENTS`, `RESTAURATEURS`, `TRAITEMENT.parcelles`, `VRAC`, `HABILLAGE`, `lieux.hameaux.noms`), puis `ramasser` : tout `reperes` trouvé dans `lieux` ou dans une de ses valeurs, `[{ id, nom, genre, x, z, sous?, a? }]`, `genre` parmi commerce, service, sante, sport, quartier, rue, lieu (inconnu : lieu). C'est le contrat des modules de quartiers : un module qui pose `lieux.<lui>.reperes` est dans le GPS sans rien toucher ici. Remettre `gps.liste = null` si `lieux` change après coup.
- La liste (`lister`) : des puces par catégorie (`ORDRE`, `GPS.categories`), la recherche sans accents (`cle`), du plus proche au plus loin ; une rue nommée plusieurs fois le long de la carte n'a qu'une ligne.

## Naviguer

- La fiche (`ouvrirFiche`) : le nom, le genre, la distance par la route (`parRoute` : l'itinéraire de reseau.js plus ce qui sépare ses bouts du joueur et du lieu), la durée réelle du trajet (26/12/2026, à la fusion : l'heure du jeu à l'arrivée annonçait une heure pour 360 m à pied ; `arrivee` : à pied 3 m/s, au volant 80 % de la croisière de pilote.js ; une minute du jeu toutes les 2 s). Rien d'inventé : tout est calculé.
- « Y aller » (`aller(p)`) : `nav = { id, nom, lieu { x, z, y }, arret { x, z }, route, e, bout }`. `lieu` porte la balise du monde ; `arret`, le bout de l'itinéraire, est où la conduite assistée s'arrête. `maj` revoit l'itinéraire deux fois par seconde si l'on s'en écarte de 25 m de plus qu'au départ.
- La règle de priorité (main.js, `NAV`) : tant qu'un guidage est actif, il prend la balise du monde (à sa couleur), l'étiquette, l'itinéraire de la mini-carte (trait plein vert) et la conduite assistée. La mission n'est jamais cassée : son objectif reste affiché, la ligne du bon véhicule aussi (`guider`), sa balise reste sur la mini-carte (le rond orange) et sur la carte du GPS, elle avance comme d'habitude quand on arrive où elle veut. Sous l'objectif, `#gps-rappel` (« GPS : nom »). Le guidage s'efface à l'arrivée (à 12 m du lieu au volant, 6 à pied, ou au bout de la route si le lieu est à moins de 30 m : la bannière « Vous y êtes »), à « Arrêter le guidage », quand on dort, quand une autre mission commence (`arreter(true)`) ; il se tait dans les rangs de la mission 2. Au bout de la route, le lieu plus loin : « Fin de la route », la balise reste. Arrivé au volant le doigt encore posé, le véhicule reste arrêté (`halte` ; main.js `conduire`). Pas gardé dans la sauvegarde.

Textes : `GPS` (textes.js). CSS : `.gps...`, `#gps-rappel`, `#carte` (index.html). Banc : `gps` (`CL.gps`, `CL.sortirGps`), en 390x844 et en 1280x720.

(27/12/2026, la passe d'ensemble) `CLASSES` connaît les sols des quartiers neufs (trottoirs et pavés de clos.js, services.js, midi.js, nord.js, faubourgs.js, allées du jardin du Presbytère, pelouses, haies, jardins, cours : dix-neuf couleurs qui sortaient en dalle claire). La départementale va jusqu'au bord est de la carte (monde.js : elle s'arrêtait à x = 200, avant Solumatic et le carrefour de la route de la Garenne ; son nom flottait dans le vide). Doublons levés : l'impasse des Vendangeurs (Croix-Verte) est l'impasse du Lavoir (il y a une rue des Vendangeurs au bourg) ; le quartier neuf de la route de la Garenne s'appelle les Merisiers (« La Garenne » est une parcelle du domaine).

(28/12/2026) L'eau : la primitive `{ t: 'e', c, pts }` du plan (loire.js), `EAUX` (ses teintes) et `G.eaux`, au-dessus du relief et des courbes, sous les surfaces et les routes.
