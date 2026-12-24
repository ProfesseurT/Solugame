---
paths:
  - "src/vehicules.js"
  - "src/bosses.js"
  - "src/relief.js"
---

# Le moteur de gravité des véhicules (vehicules.js `sync`, relief.js `BOSSES`, bosses.js)

Teddy, 25/12/2026 : « il va falloir réfléchir à la gravité et permettre aux véhicules de sauter » ; puis : « tu améliores [...] le moteur de gravité [...] je veux être époustouflé ». Le premier saut (un élan gardé sur un sol suivi de force) est retiré.

## Le modèle (`Tracteur.sync`, `lireSol`)

- La caisse est un corps suspendu à trois degrés de liberté, dans le monde : la hauteur de son centre de gravité (`yc`, `vy`), son tangage (`ct`, `ctv` : une pente, positive le nez en bas) et son roulis (`cr`, `crv` : positive la gauche en haut). Tout est rapporté au kilo (des m/s²), comme la tenue de route.
- Quatre roues (avant gauche, avant droite, arrière gauche, arrière droite), chacune lit le sol sous elle (`lireSol` : relief.js `sol`, bosses comprises, plus le grain du sol de `SOLS`). Sa force : `part x (g + w² d + 2 z w dv)`, `d` l'écrasement au-delà du repos, `dv` sa vitesse (bornée à `SAUT.amorti`, la détente 1,3 fois plus freinée), la barre antiroulis (`barre`), la butée au-delà de `deb` (`SAUT.butee` fois la raideur, amortie : le talonnage, `talon`), jamais négative (la roue ne tire pas la caisse : elle quitte le sol ; sa détente est donc `g / w²`). Au-delà de la butée plus `SAUT.dur`, la caisse est remontée d'autant (jamais sous le sol).
- Ce qui charge l'avant ou l'arrière, un côté ou l'autre : `aLong` et `aLat` de la tenue de route, la pente et le dévers, par la hauteur du centre de gravité (`T.hauteur x emp`). La caisse plonge au freinage, se cabre, penche vers l'extérieur du virage, avec son inertie (`kp2 = a b`, `kr2`).
- Aucune roue ne porte : `vol`, la pesanteur seule (9,81), un projectile. `air` (plus haut que `SAUT.libre`) : dans `pas`, ni moteur, ni frein, ni frein à main, ni direction, ni pente, la résistance de l'air seule ; la vitesse et la rotation en lacet sont gardées dans le monde. L'air freine un peu tangage et roulis (`SAUT.frein`), bornés à `tgMax` et `rlMax` du sol d'en dessous : jamais retourné.
- L'atterrissage roue par roue : `atterri` (la vitesse d'écrasement au premier contact, au-delà de `SAUT.doux`), 5 % de vitesse au plus perdus. main.js : le bruit, la secousse, la poussière, le succès `saut` ; `talon` : un coup sourd sans saut (`tTalon`).
- L'énergie : ce que la bosse donne à la caisse vers le haut est pris à la vitesse (`W`, le travail des roues au-delà de leur poids, à 35 % près), sinon un talus raide lançait plus haut que la vitesse ne le permet. Le poids sur une pente tenue reste compté dans `pas` (`pente`).
- Le raccord avec la tenue de route : `porteAv`, `porteAr` multiplient la charge de chaque essieu (`zf`, `zr` de `pas`). 1 sur le plat, au bit près : il faut du relief (`tPlat` : le sol d'une roue à plus de 7 cm de sa moyenne des 0,4 dernières secondes ; un caniveau, le bord de la chaussée, une bande peinte n'en sont pas) ; alors la charge totale lissée (`kN`), à 30 % près de 1, et 0 quand l'essieu est en l'air (2 cm au-dessus du sol). Les bancs `derive` et `contre` rendent les mêmes mesures qu'avant, ligne pour ligne.
- `colle` (main.js chaque image : remorque attelée, traitement ; `sansSaut` : les bancs) : les ressorts tirent aussi vers le bas, les roues restent au sol, la suspension vit.
- Le pas : 1/240 s. Le sol est relu tous les `SAUT.ech` mètres au plus (quatre fois par image au plus, une au moins) et interpolé : les mêmes sauts à 30, 60 et 120 images/s.
- Le dessin : le châssis (`groupe`) est posé sur les roues (au sol, ou pendues au bout de leur détente : `pos.y`, `solTg`, `solRl`, `haut` la hauteur des roues au-dessus du sol), l'essieu avant oscille (`es`), la caisse bouge par rapport à lui (`pp`, `tg`, `rl`). Les roues arrière sont un seul maillage : le roulis du châssis suit l'essieu arrière, l'avant prend l'écart. `placer`, `sync(0)`, un déplacement d'un coup : posé à l'équilibre.
- La caméra (main.js, camera.js) : en l'air elle ne monte qu'à 45 % avec le véhicule (il s'élève dans l'image, l'horizon tient) et recule de 0,9 m par mètre de hauteur (3 m au plus).

## Les réglages (`TEMPERAMENTS.*.susp`, sinon `SUSP`)

`f`, `fAr` : la fréquence propre avant et arrière (Hz) ; `z`, `zAr` : l'amortissement (1 : critique) ; `deb`, `debAr` : la course jusqu'à la butée (m) ; `barre` : la raideur antiroulis en plus ; `charge` : la part du poids à vide portée en plus, plein (18 cartons), près de l'essieu arrière ; `haut` : l'inertie en roulis d'un engin haut perché.

| véhicule | f | fAr | z | deb | barre | caractère |
|---|---|---|---|---|---|---|
| voiture | 1,55 | 1,75 | 0,36 | 0,10 | 0,7 | vive, tenue |
| van | 1,3 | 1,45 | 0,3 | 0,12 | 0,35 | souple, tangue ; `charge` 0,3 : l'arrière se tasse de 6,5 cm plein |
| tracteur, étroit | 2,3 | 3,1 | 0,2 et 0,13 | 0,06 et 0,04 | 0 | raide, pas de suspension arrière : ses pneus, qui rebondissent |
| enjambeur, vendangeuse | 1,25 | 1,25 | 0,2 | 0,12 | 0 | haut perché, se balance (`haut` 1,5) |
| car | 1,15 | 1,3 | 0,42 | 0,10 | 0,5 | lourd, bien amorti |
| camion (main.js) | 1,5 | 1,9 | 0,3 | 0,08 | 0,3 | ferme à vide |
| Vrille (main.js) | 2,1 | 2,3 | 0,5 | 0,06 | 1,4 | ferme, peu de course |
| chariot élévateur | 3,6 | 3,6 | 0,25 | 0,025 | 0 | rigide |

## Les bosses (relief.js `BOSSES`, `bosse`, `profilBosse`, `bosseEn`, `vitesseBosse`, `solNu` ; bosses.js)

Le relief du jeu est trop doux pour décoller. Les bosses sont posées par-dessus le sol (terrain ou dalle) : `sol` rend le sol plus la bosse (une fois le monde construit), bosses.js en fait le maillage aux mêmes hauteurs (fondu dans le décor, `construireBosses` appelé par monde.js après le Vieux Bourg), le marquage (triangles blancs sur les rampes) et les panneaux (le triangle « dos-d'âne », renversable). Tout ce qui lit `sol` les suit : piétons, voitures de la départementale, cyclistes ; le car lit `bosseEn` sous ses essieux (autocar.js). `ralentir` : la conduite assistée (pilote.js), la croisière au doigt (main.js ; pas le doigt poussé vers le haut : on saute), les voitures de la départementale (vehicules.js `Voiture`) et le car freinent pour la passer à cette vitesse (`vitesseBosse`).

| nom | où (x ; z) | cap | forme | L x l x H (m) | ralentir |
|---|---|---|---|---|---|
| bourg-ouest | 30 ; 10 (départementale) | est-ouest | plateau surélevé, pavés, rampes de 1,25 m | 9 x 7 x 0,12 | 5 m/s |
| bourg-est | 143 ; 10 (départementale) | est-ouest | plateau surélevé, pavés, rampes de 1,25 m | 9 x 7 x 0,12 | 5 m/s |
| place | 95,25 ; -10 (rue de la place) | nord-sud | plateau surélevé, pierre claire | 7 x 5,6 x 0,11 | 4,5 m/s |
| clos | 70 ; -140,5 (rue du Clos des Varennes) | nord-sud | dos-d'âne | 3,6 x 5,2 x 0,11 | 4 m/s |
| cooperative | 52,2 ; -261,4 (route de la coopérative) | le long de la route | dos, enrobé | 12 x 5,9 x 0,42 | 6,5 m/s |
| chemin | -55 ; 67 (chemin des Grands Champs) | nord-sud | dos, en terre | 9 x 6,4 x 0,36 | 4,5 m/s |
| tremplin | 114 ; -136,5 (le pré au nord-est du Clos, le long de la route des Varennes) | 1,9 rad (vers l'est-nord-est) | talus : 7,5 m de rampe, 4 m de retombée | 11,5 x 7,5 x 1,6 | non |
| butte | -30 ; 193 (au pied de la colline du sud) | est-ouest | arête à deux pans | 22 x 11 x 1,8 | non |

Ajouter une bosse : une ligne `bosse({ nom, profil, x, z, cap, L, l, H, ... })` dans relief.js ; le maillage, le sol, le banc (`gravite` les passe toutes) suivent. Pas sur la route du château : ses voitures lisent leur hauteur une fois au démarrage (village.js). Pas de creux (un cassis) : une bosse est posée sur le sol, elle ne le creuse pas.

## Les mesures (banc `gravite`, 24/12/2026 ; vitesse tenue)

| véhicule | bosse | m/s | haut (m) | en l'air (s) | long (m) | atterrissage (m/s) |
|---|---|---|---|---|---|---|
| voiture | tremplin | 13,8 | 1,97 | 0,67 | 8,7 | 5,3 |
| voiture | tremplin | 23 | 3,02 | 1,12 | 24,1 | 7,0 |
| van | tremplin | 19 | 2,61 | 0,93 | 16,7 | 6,3 |
| tracteur | tremplin | 14 | 2,16 | 0,77 | 10,3 | 5,8 |
| enjambeur | tremplin | 8,3 | 0,89 | 0,42 | 3,3 | 5,0 |
| Vrille | tremplin | 30 | 4,15 | 1,40 | 39,5 | 10,8 |
| Vrille | tremplin | 40 | 6,78 | 1,55 | 58,2 | |
| voiture | butte | 23 | 2,07 | 0,92 | 20,1 | 6,2 |
| van | butte | 19 | 1,44 | 0,75 | 13,7 | 6,2 |
| Vrille | butte | 30 | 2,93 | 1,15 | 32,7 | 7,0 |
| voiture | cooperative | 23 | 0,61 | 0,48 | 10,9 | 2,9 |
| van | cooperative | 19 | 0,38 | 0,33 | 6,2 | 2,5 |
| voiture | chemin | 23 | 0,73 | 0,58 | 13,1 | 2,9 |
| tracteur | chemin | 14 | 0,30 | 0,42 | 5,7 | 2,9 |
| Vrille | bourg-ouest | 30 | 0,39 | 0,42 | 12,3 | 2,0 |
| voiture, van | bourg-ouest, place, clos | à fond (19 à 23) | 0 | 0 | 0 | la suspension avale les 11 à 12 cm, sans talonner |
| tous | les six ralentisseurs à leur vitesse | 4 à 6,5 | 0 | 0 | 0 | aucun talonnage |

(La hauteur : celle des roues au-dessus du sol d'en dessous, la retombée du tremplin comprise.)

- En vol : 9,79 à 9,81 m/s² mesurés sur 63 sauts ; le sommet à 2,5 % près de celui d'un projectile parti à la même vitesse verticale (24 sauts).
- À 30, 60 et 120 images/s : van sur le tremplin à 15 m/s 2,08, 2,08, 2,09 m et 0,70, 0,72, 0,72 s ; voiture sur la butte à 20 m/s 1,63, 1,64, 1,64 m ; tracteur sur le chemin 0,14 m trois fois ; van sur le dos de la coopérative 0,27 m trois fois.
- Sur le plat, à fond, frein à fond, en virage : jamais en l'air, `porteAv` et `porteAr` à 1. Plongée au freinage, cabrage, roulis : tracteur 1,1, -0,5, 1,2 degrés ; van 2,8, -1,2, 3,3 ; enjambeur 6,1, -2,1, 2,5 ; voiture 2,1, -1,0, 1,9 ; Vrille 1,1, -0,8, 1,5.
- Collé au sol sur le tremplin, la butte, le dos : aucun saut. Jamais de NaN ; le dessous des roues dessinées à 1 cm du sol au pire (8 cm à la lèvre du tremplin : le châssis dessiné est rigide) ; 37 degrés de tangage au plus (sur le talus du tremplin, 31 degrés de pente).
- La conduite assistée : 11,3 m/s avant, 4,9 sur le plateau ; les voitures de la départementale : 5,9 sur les plateaux, 12 ailleurs.
- Le coût : 2,4 à 3 µs par image pour la suspension et le dessin d'un véhicule (5,5 à 6,6 µs la conduite entière sur le plat ; le banc `derive` : 8,2 µs avant, 9 à 20 après selon la charge de la machine, quatre autres agents y tournaient : à remesurer au calme).
- Les contrôles prouvés par un défaut remis (la pesanteur à 60 % dans `sync`, les roues avant qui tirent la caisse vers le bas, les voitures de la départementale qui ne ralentissent plus) : huit contrôles du banc tombent (jamais retourné, retombé d'aplomb, le tremplin vaut le coup, la pesanteur en vol, le sommet d'un projectile, `porteAv` à 1 sur le plat, le van chargé, les voitures sur les plateaux).

## Ce qui manque

- Les roues arrière n'ont pas leur nœud (un maillage par essieu : engins.js `roues`) : pas de débattement roue par roue à l'arrière, ni à l'avant (les pivots sont sur l'essieu oscillant) ; la caisse, elle, bouge de toute la course.
- Le vélo du joueur (velos.js) et les voitures lâchées par un choc (chocs.js) ne décollent pas : ils suivent `sol`, bosses comprises.
- Les voitures du château (village.js) lisent leur hauteur au démarrage : aucune bosse sur leur route.
- Les ralentisseurs ne sont pas sur la mini-carte.

(27/12/2026) Une neuvième bosse : `hauts` (84,5 ; -104,6, cap -0,29, dos-d'âne de 3,6 x 5,6 x 0,11 m, 4 m/s), dans la rue des Hauts, avant la place. Le tremplin n'a pas bougé : la Garenne (nord.js) laisse son couloir libre ; le terrain est plus plat à sa retombée.
