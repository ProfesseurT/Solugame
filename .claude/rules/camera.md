---
paths:
  - "src/camera.js"
---

# `src/camera.js`

(Dans la Vrille : plus près, plus bas, le regard plus bas, le champ qui s'élargit jusqu'à 7 degrés au-dessus de 14 m/s ; 01/12/2026.)

Caméra qui suit, anticipe, évite les murs, se tourne à la main ; les plans de l'accueil (`plan` : la caméra glisse, le sujet à droite du titre ou au-dessus des boutons) ; chez Solumatic, à hauteur d'homme sous le plafond (`interieur` : les cloisons la rapprochent, elle passe sous le linteau des portes ; elle s'arrête aussi devant les grandes plantes, jamais à moins de 0,6 m, solumatic.js `VIE.plantes`).

Sous un toit (`toits` : main.js `L.toits`, le hangar du domaine ; Teddy, 26/11/2026 : « ça nous coince sous le toit ») : la caméra reste sous la charpente quand elle ou le véhicule y est, et y descend ou en remonte en douceur (de 2,5 m dehors à 1 m dedans).

À vélo : plus près et plus bas qu'en voiture ; en car, plus loin et plus haut.

Un toit peut être donné par des fonctions (`dedans`, `haut` : le tunnel de la Garenne, au niveau du sol seulement, la caméra sous la voûte, 4,6 m au plus).

(24/12/2026) Dos à un mur, à moins de 2 m : la caméra n'est plus tenue à 1,6 m derrière le point suivi (elle entrait dans la façade ; noté au Vieux Bourg le 23/12/2026, vrai partout) ; on cherche où le mur commence, à 10 cm près, elle reste 35 cm devant lui (30 cm au moins du point suivi) et monte d'autant. Plus loin d'un mur, rien n'a changé. Banc `habitants` (cinq façades, à 0,7 et 1,2 m).

(24/12/2026) En l'air (vehicules.js, le moteur de gravité : `engin.haut`) : la caméra recule de 0,9 m par mètre de hauteur des roues (3 m au plus), et main.js ne lui donne que 45 % de la montée du véhicule : il s'élève dans l'image, l'horizon tient.
(28/12/2026) `interieur(..., sol0, visee)` : `visee` baisse le regard (la maison sur un téléphone tenu debout : maison.md).

(28/12/2026) `abri(dt, ego, cap, v, vehicule, o)` : la caméra qui suit, sous un toit. `o.libre(x, z)` la distance au premier obstacle, `o.large` sans les meubles, `o.plafond`. Elle se rapproche d'un coup devant un obstacle et recule en douceur. Les Caves (souterrain.js) et la halle du chai (chai.js).

(01/01/2027, audit CPT-7 et CPT-8 ; à pied seulement, au volant rien n'a changé) Ce qui masque sans être un bâtiment (`col.masque` : camion garé, pile de palox, car, mur de jardin) : la caméra monte de ce qu'il faut pour voir la taille du personnage par-dessus (`sur`, 1,6 m au plus), sinon elle vient devant l'obstacle comme devant une façade. Rapprochée et montée (dos à un mur, à un angle), le regard descend pour garder les pieds dans l'image (`cadre` : 78 % du demi-champ) ; à la distance ordinaire rien ne bouge. Laissés : un tronc ou un poteau dans l'axe (s'en écarter ferait sauter la caméra à chaque réverbère). Sonde le long du réseau (2 532 poses) : personnage hors cadre 4 → 0. Banc `chaisuivi` (`DEFAUT=masque|cadre`).

(01/01/2027) À pied, les grands véhicules du joueur (tracteur, enjambeur, van, camion, car) masquent comme un camion garé : `corps(x, z, y)` (main.js, `H_CORPS`, les cercles de `VEHICULES`), joint à `col.masque`. Pendant `cadrer` (le cadre d'un geste), rien de tout cela (`cadrage`). Banc `chaisuivi` (`DEFAUT=corps` : 12 points sur 39 masqués derrière le tracteur).

(01/01/2027) « La caméra entre dans une haie à côté des voitures garées » (la cour du domaine) : ce n'était pas une haie mais les plateaux bas du cèdre du parking, sans boîte (rien pour `col.masque`) ; corrigé à la source, le cèdre commence à 4,5 m (arbres.md).
