---
paths:
  - "src/velos.js"
---

# `src/velos.js`

Les vélos et les cyclistes (Teddy, 26/11/2026 : « on doit pouvoir voir des vélos dans la rue aussi, avec des cyclistes qui circulent »).

Les modèles (`construire`, `GENRES`) : vélo de ville (cadre ouvert, cintre hollandais, panier d'osier : baguette, poireaux ou fleurs), de course, VTT, à assistance électrique, d'enfant ; roues à rayons croisés, plateau dentelé, chaîne, garde-boue, porte-bagages, béquille, phare, feu, sonnette, catadioptres.

Qui roule : un maillage à peau de huit os (direction sur l'axe incliné de la douille, roues, pédalier, pédales à plat, selle réglée à la jambe de son cycliste, `reglerSelle`).

Garé, figé dans le décor de son quartier (`veloGare` ; `veloSeul` ; `rangeVelos(dest, col, x, z, rot, o)` : arceaux tête-bêche, ou râtelier pince-roues, celui de l'école).

Les onze cyclistes (`Velos`, `DEFS`) sur six chemins (`chemins()` : la départementale dans les deux sens au bord droit, la route du château et son tour, le bourg et la rue de la place avec son stop et son cède-le-passage, la fontaine, le chemin des Grands Champs) : la vitesse d'après la pente et les virages, la danseuse en montée, la roue libre, le pied à terre ; ils suivent, contournent (le joueur à pied : freiner, sonner, pied à terre, puis contourner), se rangent devant un véhicule du joueur, s'écartent d'un véhicule lancé et, en dernier recours, sautent (le vélo couché, relevé en râlant ; jamais touchés ni aplatis, mode WTF compris) ; casques, feux la nuit ; obstacles des voitures (`OBSTACLES`) et du véhicule conduit (`AUTOS`) ; créés en approchant, cachés avec les personnages au loin.

Un vélo tombé se pousse (Teddy, 28/11/2026 : « pour ne pas être bloqué » ; `poussable`, `pousse`, `pousserCouche`, `elan` : lancé de côté avec l'élan du véhicule, il tourne, glisse, s'arrête contre un mur ; ses cercles au milieu du vélo couché ; vehicules.js `heurter`).

Le vélo du joueur (Teddy, 28/11/2026 : « prendre et faire du vélo, tous les vélos ») : les vélos garés (`GARES` : place, cap, genre, couleur, pose, mur, boîte ; monde.js `Grille` note la plage de ses triangles ; `prendreGare` : ses indices pointent sur un même sommet, sa boîte retirée ; `gareProche`), le vélo d'un cycliste arrêté (`empruntable`, `ceder` : il le prête, ou volé en mode WTF ; `partir` : il s'en va à pied sur le bas-côté, `projeterPres` ; `revenir` : plus loin, sur un autre vélo), ceux qu'on a laissés ; `modeleVelo` (un vélo qui roule tout prêt, ses feux : `feux`, `m.phares`), `VeloJoueur` (un véhicule du joueur, Tracteur de vehicules.js : pédaler, `VMAX`, `REPRISE`, roue libre, freiner, pied à terre, reculer des pieds, tourner sur place, la pente, le sol `ROULE`, les rangs de vigne arrêtent, il penche, danseuse ; `pedaler`, `remplirPose` : la pose du cycliste, partagée avec ceux qui roulent ; laissé : sur sa béquille ou couché, `glisser` quand on le pousse, puis `figer`), `MONTAGE` (monter : à côté, le relever les mains aux poignées, `mainsAuCintre`, la selle à sa hauteur, `hauteurSelle`, l'enjamber ; descendre : passer la jambe, la béquille, ou couché de l'autre côté ; gestes.js le joue).

La béquille est un os (`poserOs` : `beq`).

Dans les chocs (02/12/2026 ; chocs.js) : `heurte`, `reagir` (il recule, glisse de côté retenu par ses pneus, tourne) ; au-delà de 2,2 m/s de choc, pied à terre 0,8 s (« Oups ! ») ; au-delà de 5 m/s, il se couche avec son cycliste, raide comme un piquet, rebondit, reste un instant au sol, puis se relève en râlant (textes.js `VELOS.oups`, `tombe`, `releve`) : un gag, personne n'est blessé ; contre un mur de face aussi ; `remettre` (placé, monté, descendu).

(09/12/2026) L'ombre d'un vélo qui roule (un maillage à peau, la matière `MAT`) a sa propre matière de profondeur (`OMBRE_VELO`) : son programme est compilé d'avance (`precompilerOmbre(renderer, scene, camera, carte)`, appelée par main.js à la fin de `boucle`), sans la brume et vers la carte d'ombre, comme la passe d'ombre le demandera ; le premier vélo à portée de l'ombre le compilait en pleine image (8 ms sur ordinateur, 47 sous la charge).
