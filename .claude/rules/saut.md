---
paths:
  - "src/saut.js"
  - "src/pieton.js"
---

# `src/saut.js` (et ce qu'il demande à `src/pieton.js`)

Sauter et enjamber (Teddy, 18/12/2026 : « on peut enjamber maintenant les barrière, clotures à pied et sauter. (espace) »). Le joueur à pied seulement : `p.sauteur` (main.js : ni au volant, ni dedans, ni un chariot en main). Les passants n'ont pas `sauteur` : ils ne sautent ni n'enjambent ; le chat, le chien et les véhicules ne changent pas.

Les touches : espace au clavier (au volant, toujours le frein à main) ; RB à la manette (au volant, toujours le frein à main) ; au doigt, un second doigt qui tape l'écran (moins de 300 ms, moins de 14 px) pendant que le premier tient le manche ; s'il glisse, c'est le geste de la caméra (controles.js `tape`, `aPied`). Pas de bouton à l'écran (la règle du jeu sur téléphone).

Les trois mouvements :
- le saut (`bondir`, `voler`, `atterrir`) : l'impulsion (0,12 s ; 0,06 s en courant), une parabole (G = 12 m/s², 42 cm sur place, jusqu'à 50 cm en courant, 0,5 s en l'air), la vitesse qu'on avait est gardée (en courant, environ 3 m), un peu de contrôle en l'air, la réception amortie (`recep`, 0,3 s ; 0,21 s en courant) et un bruit de pas (`evtPas`, `evtV`, main.js). Pas de double saut. En l'air, les collisions ordinaires arrêtent ; au bout de 3 s, on est posé.
- le saut par-dessus (mode `'saute'`) : le saut lancé vers un obstacle franchissable tout proche (devant soi, à 0,3 m + 0,3 m par m/s), ou qui le touche en l'air s'il reste assez d'élan.
- en avançant contre un obstacle franchissable (le manche vers lui, à moins de 55° de face, 0,2 s ; 0,06 s en courant) : jusqu'à `H_PAS` (0,55 m), l'enjambée (`enjamber`, un grand pas : le pied droit passe, puis le gauche, un peu en dehors, chacun 12 cm au-dessus du dessus) ; plus haut, le saut appuyé (les deux mains sur le dessus, on monte tout droit, puis les jambes repliées par-dessus).

`planifier` décide avant de partir et rend null si l'on ne passe pas : la place d'arrivée libre (aucune boîte, aucun rang, le monde permis), au plus `ECART_SOL` (0,5 m) plus haut ou plus bas, le chemin (`cheminLibre`) sans autre boîte, sans rang, sans trou ni marche de plus de 0,5 m ; de face ; pas depuis dedans ou dessus ; pas au-delà d'un bout ; pas à travers le chat ni le chien (`p.gene`, main.js). Pour le saut par-dessus, la hauteur Hx de la parabole est la plus basse (de 3 cm en 3 cm) où chaque point bas du corps (`pointsBas` : genou, cheville, pointe du pied, cuisse, tibia, pied, bassin, fesses, mesurés sur poseBond) reste à `MARGE` (7 cm) au-dessus de l'obstacle tant qu'il est au-dessus de lui ; les jambes se replient quand le corps est monté (`replie`), le corps monte d'abord tout droit (`avance`, sur place). Mesuré : le muret du domaine (1,1 m) 84 cm appuyé, une barrière de 1 m 72 cm.

Pendant un franchissement (`p.franch`), le corps suit le plan sans collisions ; bousculé (un véhicule), il s'arrête net (`poser`) et les collisions ordinaires le ramènent hors de l'obstacle. `pos.y` reste toujours le sol de l'étage où l'on est (la maison a un étage : relief.js `sol(x, z, y)`) ; la hauteur du saut est `p.air`, ajoutée au dessin seulement (`sync`). `placer` et un geste qui commence remettent tout à zéro (`poser`).

Dans les bras (`p.porte` : cartons, chèque, le chat, l'ordinateur) : pas de saut ; seulement l'enjambée d'un obstacle d'au plus 0,55 m. Un chariot en main, dedans (maison, bureau, église, Solumatic...), au volant, pendant un geste, au téléphone, à l'ordinateur, assis, en dansant, en servant : rien.

Tous les champs sont déclarés dans le constructeur de `Pieton` (une seule forme d'objet pour V8) ; `franchA` (les appuis de l'enjambée et des mains) n'est créé qu'au premier franchissement.
