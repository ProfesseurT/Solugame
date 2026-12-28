---
paths:
  - "src/nationale.js"
---

# `src/nationale.js`

La nationale (Teddy, 27/12/2026 : « il faut que les routes aillent jusqu'au bout en version nationales avec du paysage et quand on arrive au bout ça fait une cinématique qui nous fait arriver dans l'autre sens. [...] Les maisons se rarifient au bout des routes. »). La départementale, prolongée des deux côtés du pays, et la cinématique du bout.

## Les routes qui sortent (recensement du 27/12/2026)

- **La départementale (z = 10)** : allait tout droit jusqu'à x = ±420, puis on butait au cercle des 470 m. Prolongée jusqu'à une crête à x = ±820 ; on y roule jusqu'à ±690 (`NATIONALE.fin`), la cinématique y ramène.
- **La route de la Levée** : au-delà, la voie verte des vélos, gardée telle quelle ; passé |x| = 397, la même cinématique.
- La route du château finit sur son tour, celle de la Garenne rejoint la départementale, celle de la coopérative finit au portail, le chemin des Caves et le quai finissent au pied de la falaise : rien changé.

## Le terrain et l'axe (relief.js, bloc NATIONALE)

`NATIONALE` (O, E : où commencent les bandes ; `fin`, `crete`, `demi` 4,6 m, `acc` 1,5 m, `couloir` 56 m, z0, z1), `zRN(x)` l'axe (10 en ville), `yRN(x)` son profil, `courbureRN`, `demiRN`, `surBande`, `surNationale`, `fosseN`, `terrainN`, `aNationale(x, z, marge)` (les semis de monde.js l'évitent), `ACCES_N` (les allées), `PLATS_N` (les cours). Rayon le plus petit : 258 m ; pente : 6 % au plus. `permis` ouvre le couloir (`couloirN`) au-delà du cercle, sans agrandir le reste. Une bande remplace le grand terrain (monde.js, filtre `fine`) : ses mailles suivent celles d'à côté, les coutures tiennent à 3 cm. **Toute formule qui supposait z = 10 passe par `zRN`** : vehicules.js (`decN`, Voiture, `natureSol`), chocs.js, pilote.js, quartier.js, velos.js (chemin `midi`), tunnel.js.

La chaussée est en `T.enrobe` dès que l'axe s'écarte : les bandes de roulement de l'asphalte (`cl_route`) sont dessinées le long de z = 10. Aucun type de matière neuf (un type de 49 ou plus se lit comme un chemin de gravier). Marquage 12 mm au-dessus.

## Ce qu'on voit

`construireNationale(K)` : marquage (rives, axe en tirets, continu dans les courbes et sur la crête), accotements, fossés, glissières, bornes, balises à catadioptres (claires la nuit, `T.lampe`), panneaux (Chantebrume à l'ouest, Vaudrenelle à l'est : inventées ; aucun kilométrage vers une ville), platanes, peupliers, haies, bosquets, sept vignes (`VIGNES_N`), ligne électrique, château d'eau (x = -566). Les maisons : ouest vers 260, 280, 320, puis la ferme à silos vers 400 à 420, plus rien ; est vers 380, 400, 440, puis la ferme vers 520 à 540, plus rien. Quatre morceaux par côté (`TRANCHES`), chacun sa silhouette (`QUARTIER`). Rang 19 du registre du mobilier. Fenêtres du soir : habitants.js (`nationale-ouest`, `nationale-est`).

Un panneau par endroit : deux panneaux au même x se cachent (le virage et « Chantebrume » à -262, séparés de 18 m).

## La cinématique (`Bout`)

`BOUTS_ROUTE` : une route, où elle finit, son axe, la file. `maj(dt)` (main.js, hors d'un geste) : tourné vers l'extérieur, passé `fin`. C'est un geste (`gestes.lancer`) : ni la mission ni la sauvegarde n'avancent. Trois plans à tour de rôle (caméra basse au bord, travelling au ras de l'accotement, caméra dans le pré), 2,7 s ; fondu ; le retour de face, 2,5 s ; la main rendue sur la file de droite, lancé (25 à 57 km/h). Un toucher ou une touche (après 0,35 s) : le plan suivant est sauté, on repart tout de suite. À pied, à vélo, à travers champs (plus de 6,5 m de l'axe) ou avec `prefers-reduced-motion` (`calme` au banc) : un fondu de 0,6 s. La remorque suit, puis `att.aligner()` derrière le noir. Un véhicule qu'on a laissé là, une voiture garée ou une remorque dételée (`w.laisses`) : pas de plans, le fondu, et l'on repart à la première place libre avant lui. Une voiture dans la file du retour repart de l'autre bout, derrière le noir. Phrases : `NATIONALE_T.bout` (textes.js : volant, attele, velo, pied).

## Le trafic

`BOUTS.o`, `BOUTS.e` (vehicules.js) : où naissent et disparaissent les voitures. `boutsD(x caméra, brume)` les pousse au-delà de la brume, jusqu'à la crête (842) quand on roule sur la nationale. Le car : deux morceaux `horsHoraire` (`nationaleAller`, `nationaleEst`) hors du compte des horaires (`C.i0`, `C.i1`) ; leur vitesse est celle de la départementale (`vD` : le car est plafonné net à 11 m/s, plus vite donne une secousse) ; les horaires commencent en x = 455 comme avant (à une demi-seconde près, il croise autrement les autres) ; regardé de la nationale, il vient de derrière la crête et y retourne.

Au bas de la route du château, la conduite assistée attend 13 m en retrait que le car ait fini de tourner (pilote.js) : décalé d'une seconde et demie, il accrochait le van qui descendait (banc `quartier`).

## La carte

`lieux.nationale.trace` : hud.js le dessine quand on passe |x| = 260 (l'image de la mini-carte finit avant) ; `plan` et `reperes` pour le GPS ; le réseau va jusqu'à ±688.

## Mesures (27/12/2026, banc `budget`, avant puis après)

- Moyen : départementale 261/936 puis 275/943 (appels, k triangles), bourg 213/1015 puis 233/1049, rue du Pressoir 207/938 puis 223/970 ; faible : 121/531 puis 134/549, 97/455 puis 113/482, 107/424 puis 123/451. Sur la nationale même : 95/272 et 64/247 au palier moyen, 69/177 et 43/159 au faible.
- Géométries 114,5 puis 119,3 Mo, textures 93,7 puis 96,8, tampons à l'accueil 88 puis 93, 2 374 puis 2 566 k sommets, 66 programmes avant et après.
- En roulant des deux côtés jusqu'au retour de la cinématique (20 m/s, 1280 x 720, sur un ordinateur occupé) : médiane 10 à 11 ms au palier moyen, 14 au haut ; hors de la première image du trajet, 25 ms au plus au moyen et 42 au haut ; aucun programme compilé sur la nationale. Rien n'a été mesuré sur un vrai téléphone.

## Banc

`node scripts/essai.mjs nationale 1280x720` ; `PART=sol`, `route`, `bout`, `trafic`. `DEFAUT=borne`, `maison` (sol), `file`, `saut`, `remorque`, `laisse` (bout), `trafic` : chacun fait tomber son contrôle.

(28/12/2026) Une travée de vigne est droite : elle se pose au milieu de ce que fait le sol sous elle ; à plus de 7,5 cm (un talus, un bord de chemin), pas de vigne ni de fil à cet endroit (`creux`). Banc `cooperative` (il compte aussi ces vignes).
