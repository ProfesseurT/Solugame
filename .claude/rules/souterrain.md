---
paths:
  - src/souterrain.js
  - src/souterrain-plan.js
  - src/souterrain-decor.js
  - src/souterrain-vie.js
---

# Les Caves du domaine

Teddy, 28/12/2026 : « il y a un vrai souterrain ultra important qui permet de stocker les vins du domaine [...] Ce souterrain accueille aussi une grande salle des fêtes et des anciens parcours de trains de mine gardées pour faire de l'oenotourisme par des gens sur place. » Dans la falaise de la rive sud, derrière un grand portail du quai des Troglodytes (3 ; 355,1). Textes : `SOUTERRAIN` (textes.js), aucune date ni fait historique ; les Caves sont une annexe du domaine, aucune règle des douanes n'y est inventée ; le personnage du joueur ne boit jamais.

## Quatre fichiers

- `souterrain-plan.js` : des nombres seulement. `SALLES` (rectangle arrondi, disque ou ligne ; H sous la clé, Hn la naissance de la voûte, R sa montée), `PILIERS`, `LAMPES`, `PIECES`, `VOIE`, `SECRET`, `POINTS` (le contrat des missions 3 et 6), `TOUR`. **`creux(x, z)`** : la distance à la roche, positive dans le vide. Elle seule sert au maillage (`roche`), au sol (relief.js `etage`), à ce qui arrête (relief.js `creuser` : `permis`, `ramener`), à la caméra et au banc : ce qu'on voit et ce qui arrête sont une seule chose. Aucune boîte de collision pour les murs.
- `souterrain.js` : `construireSouterrain(K)` (monde.js : le portail, le sol, le réseau, la lumière) et la classe `Souterrain` (`jeu.souterrain`).
- `souterrain-decor.js` : `decorer(nom, g, S)`, une salle à la fois ; `COURBE` et `surVoie(s, o)`, la voie du petit train ; `train()`.
- `souterrain-vie.js` : ceux qui y sont, le train et son tour, la fête.

## Le contrat (ne pas déplacer)

`lieux.souterrain` : `approche`, `stock`, `sortie`, `palox` et `paloxNeufs` (six places chacun), `chariot`, `gardien`. `jeu.souterrain` : `dedans(x, z, y)`, `ouvrir(s)`, `montrerPalox(n, nus)`, `montrerNeufs(n)`, `obstacles` (la caméra passe devant), `mur(x0, z0, x1, z1, h)`. Le tour du dépôt est à sens unique autour de l'îlot : le tracteur attelé en ressort sans manœuvre ; `rond`, l'évasement au bout de la galerie, est là pour lui.

## Deux étages

Sol des galeries `YS` = 4,445 ; `HAUT` = 12 : au-dessus, on est sur la colline. Une boîte du dedans porte `sous = HAUT` ; celles de la colline (arbres) reçoivent `sur = HAUT`. `SOLS` : ce qui est plus haut que le sol (la scène, ses marches, le quai de bois).

## Dessin

Une salle est bâtie par image en approchant (moins de 170 m ; tout de suite si l'on y est) : neuf groupes (`BLOCS`), `VUES` dit lesquels on voit de chaque salle. Au fond, portail refermé, l'extérieur quitte la scène (`isoler`) ; dehors, le groupe est caché. `userData.toujours` : un enfant du groupe que `VUES` ne cache pas (les gens, le train) ; `userData.bouge` : sa matrice reste vivante. `jeu.dedans` reste faux : on conduit dedans.

Lumière : `LAMPES` et `PIECES` écrites en GLSL (`glsl`, `CL_SRC`), une seule boucle sur des tableaux constants. **Ne jamais déplier les lampes une à une** : ce code est dans chaque programme du jeu, dépliées elles bloquaient la compilation. `UNI.uLampes`, partie entière : 1 l'éclairage, 2 la chandelle du trésor, 4 la lampe du téléphone ; partie décimale : la fête. Matière `T.roche` (44) : coups de pic, bancs de pierre, humidité, salpêtre, chaque motif fondu dans sa moyenne sous deux pixels. L'étalonnage est celui du dedans (main.js `abriMeteo`).

Caméra (`camera`) : celle de dehors, mais elle recule tant que `libre()` (la roche, les grands meubles) le permet et reste sous la voûte. `S.vue` : un plan à elle (le petit train).

## La vie

De 7 h à 20 h le gardien et la caviste ; de 9 h 30 à 19 h (`HORAIRES.caves`) la gare : accueil, guide, conducteur, visiteurs. Le vendredi et le samedi, de 19 h à 23 h 30 (`cavesFete`), la fête : danseurs au battement de la sono, attablés, bar, lumières. Un personnage est fabriqué en plusieurs images, à la demande.

Le petit train : « Monter dans le petit train », sur le quai de bois. À bord, une étape sans fin de gestes.js (ni étiquette ni sauvegarde). 2,8 m/s, au pas devant les trois tableaux (`ARRETS`), doigt posé ou flèche : plus vite ; Échap : on redescend. Caméra : trois plans posés (`PLANS`), sinon au-dessus de la voie, le regard glissant vers chaque tableau. À vide, il fait son tour tout seul et attend qui est sur la voie. Succès `caves`.

## Banc

`node scripts/essai.mjs souterrain 1280x720` ; `PART=pied`, `vehicules`, `train`, `quete` se lancent ensemble ; `VUES=toutes HEURES=jour,fete,nuit` : des captures seules ; `DEFAUT=mur|roche|dehors|dessus|camera|ordre|garde`.
