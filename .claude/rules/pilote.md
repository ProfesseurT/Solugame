---
paths:
  - "src/pilote.js"
---

# `src/pilote.js`

Conduite assistée au doigt : suit l'itinéraire de la mission (file de droite, jusqu'au bout), ralentit dans les virages et derrière une voiture, cède le passage au bout d'un chemin ou d'une rue, attend dans sa file que les voitures d'en face soient passées avant de tourner à gauche, s'arrête à destination. `serre` : l'enjambeur engagé dans une parcelle suit ses passages au plus près (point visé proche, jamais de demi-tour en trois temps).

Demi-tour en trois temps : 60° au plus en avant (le nez ne monte pas sur le trottoir d'en face), jamais avec une remorque attelée.

Double un cycliste en se décalant (`decal`) ; laisse passer une voiture qui la double avant un demi-tour ; une voiture d'en face arrêtée sur le côté ne l'arrête plus (on tournait à gauche, chacun attendait l'autre).

Céder le passage : seulement à ce qui roule sur la départementale (un enfant de l'école sur le trottoir de la rue de la place bloquait le bas de la rue).

Un vélo couché devant : elle le contourne en doublant, sinon le pousse au pas (`poussable`) ; un vélo laissé ne l'arrête pas ; un vélo du joueur : sa propre croisière (`tr.croisiere`).

Sur la route de la Garenne, la file de droite ; le car (croisière 10 m/s, sa demi-longueur) ; un car qui vient en face sur sa file ne l'arrête que dans son couloir (son avant compris ; arrêté, elle avance au pas pour se ranger) ; pendant un demi-tour, le car compte de toute sa longueur (à la placette des Varennes, chacun attendait l'autre).

Un poteau couché (02/12/2026 ; mobilier.js `COUCHES`) : elle le contourne comme un cycliste si rien ne vient en face, sinon s'arrête à 4 m, jamais dessus.

Le demi-tour en trois temps (le blocage devant le labo) : il attend 3 s qu'une voiture arrêtée dans la voie où il va tourner reparte, toujours celles qui arrivent ; une voiture arrêtée en plein dépassement ne compte plus comme « qui nous double » ; `place` distingue décor et véhicule (bloqué devant par une voiture et derrière, il ne bouge plus, 6 s au plus, `tenir`) ; « coincé » seulement après 2 s, il recule au pas ; coincé contre un mur hors d'un demi-tour, il recule en braquant vers où il va. `pilote.cede` : il attend exprès (les bancs ne le comptent pas comme un blocage).

(09/12/2026) En glisse, la conduite assistée ne prend pas la main (Teddy : « pour le drift, tu vas pas contrebraquer automatiquement, tu vas laisser le jouer faire. ») : `commande` rend `null` tant que `tr.libre > 0` (vehicules.js : la direction laissée au joueur, ouverte avec la glisse, refermée 0,3 s environ après qu'elle est finie), sauf `serre` (l'enjambeur dans les passages d'une parcelle, qui ne glisse pas). Le doigt posé au milieu, les roues restent alors droites dans l'axe de la caisse ; le doigt de côté, c'est lui qui braque. Sinon, en suivant l'itinéraire, elle braquait vers la route : un contre-braquage à la place du joueur. Hors glisse, rien ne change (banc parcours en van).

(09/12/2026, lissage) Le demi-tour en trois temps ne s'interbloque plus avec des cyclistes : les 6 s d'attente (`tenir`, `D.tenu`) valent pour tout le demi-tour (remises à zéro à chaque temps, bloqué devant et derrière, il attendait 6 s, changeait de temps, attendait encore, sans jamais bouger) ; passé ces 6 s, un cycliste arrêté (il nous attend, faute de place pour nous contourner) ne retient plus `place`, on manœuvre au pas. Vu devant chez Clémence (une rue étroite, le van refait plus long d'un mètre) : 2 demi-tours coincés sur 18 essais variés (1 sur 18 avant le nouveau van), aucun sur 36 après. Le banc `prospects` dit maintenant ce qui retient la conduite assistée quand elle n'arrive pas (`pourquoi`) et ce qu'elle a touché.
(26/12/2026) Suit aussi le guidage du GPS (main.js `NAV`, gps.js) : même `prendre(route)`, la cible est le bout de l'itinéraire (`nav.arret`) ; rien n'a changé ici.

(24/12/2026) Les ralentisseurs (relief.js `BOSSES`, `vitesseBosse` ; gravite.md) : elle freine à 2,2 m/s² pour les aborder à leur vitesse (`ralentir` : 4 à 6,5 m/s) et la garde jusqu'à ce que l'essieu arrière soit passé. Mesuré en van : 11,3 m/s avant, 4,9 sur le plateau de l'entrée du bourg, jamais en l'air (banc `gravite`). La croisière au doigt sans itinéraire fait de même (main.js `conduire`), sauf le doigt poussé vers le haut.

(27/12/2026) Le coin coupé (`coupe(i, p)`) : on passe au segment suivant dès qu'on a dépassé le bout du segment en cours, ou qu'on est engagé sur le suivant et plus près de lui d'un demi-mètre. Avant, en tournant à droite d'une rue sans file (la rue du Clos) vers une route à deux files (la route de la Garenne), la file de droite s'arrêtant avant l'axe, le véhicule ne passait jamais le bout du segment : il y restait accroché, le point visé derrière lui, et faisait un demi-tour en trois temps au milieu de la route (le tracteur y reculait dans un panneau : banc `nord`).

(27/12/2026) Une voiture du château ou le car qui remontent notre itinéraire vers nous après un virage (pas « en face » d'après notre cap : la route de la coopérative, en tournant à gauche dans la route du château) : on ne les suit plus à leur vitesse, on les laisse passer (jusqu'à 3,5 m de l'itinéraire, `ecartChemin` rend aussi son sens, `cdx`, `cdz`) : au pas dès 32 m, arrêtés à 16 ; arrêtés eux aussi, on avance au pas. Avant, le van entrait dans le carrefour sous le nez de la voiture (banc `cuma` : un choc, une balise renversée ; vert sur la page d'avant par le hasard des horaires, que le dos de la route de la coopérative a décalés).

(27/12/2026, la page finale) Trois retouches. 1. Qui marche dans la rue (ecole.js : `obstacles`, `pieton`, `vx`, `vz`) : on le voit venir traverser (là où il sera quand on arrivera à sa hauteur), on ralentit de loin et l'on s'arrête à 4 m devant le nez ; avant, roulant vers l'ouest, il passait pour une voiture « d'en face, arrêtée, de côté » (`sens` = 1, `v` = 0) et n'était vu qu'à 1,2 m de notre axe : le tracteur attelé, à 8,5 m/s devant l'école, le touchait à 4,8 m/s et repartait en arrière sous le choc (banc `habillage` : il ne reculait pas de lui-même, il rebondissait). 2. Céder le passage au bord de la départementale : arrêté à 6,7 m de l'axe (6,2 avant) ; le nez du tracteur attelé dépassait dans le passage du car de la ligne 12, à quelques centimètres près. 3. Un cycliste qui roule et remonte notre itinéraire vers nous après un virage (le goulet de la rue des Vendangeurs) : au pas dès 24 m, arrêtés à 7 m devant le nez, il se range et passe (banc `services`) ; arrêté, ou droit en face, rien ne change.

(27/12/2026, suite) Le cycliste d'en face après un virage : six secondes au plus (`tVelo`), puis la règle d'avant. 4. On ne double pas un cycliste dans un virage ni juste avant (16 m ; un dépassement commencé se défait à 30 m du virage) : on double en se décalant vers la gauche, donc vers l'intérieur d'un virage à gauche ; au coin de la rue des Carriers, le van revenait de son dépassement en coupant le coin, couchait le panneau (-158,6 ; 130,3) puis attendait devant lui 132 s (banc `faubourgs`, depuis le cycliste neuf de la Croix-Verte). Les bancs `services` et `faubourgs` disent ce qui roule près du véhicule au choc ou à l'arrêt.
