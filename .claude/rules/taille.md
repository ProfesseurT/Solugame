---
paths:
  - "src/taille.js"
---

# `src/taille.js`

La taille de la vigne (Teddy, 24/12/2026), une activité libre : le jeu se passe en décembre, et en décembre le vigneron taille. Elle ne touche ni l'argent, ni les étoiles, ni l'heure (le temps passe comme le reste), ne bloque aucune mission.

Ce qu'on fait : à pied dans un rang d'une parcelle du domaine (`DOMAINE` : celles du registre, textes.js `TRAITEMENT.parcelles` ; pas la vigne du voisin ni celles des adhérents), l'étiquette « Tailler » (`taille.etq`, dans `ETQ_ACTION`) sur le cep pas encore taillé le plus proche (`chercher`, à moins de `PORTEE`). `commencer` : un geste de gestes.js (`gestes.lancer`, une étape sans fin : `avancer`) ; tant qu'il dure, `gestes.actif` cache les autres étiquettes et suspend la sauvegarde. Phases : `approche` (on se place à `RECUL` du rang), `taille` (le cep de près, on coupe), `verdict` (puis `suivant` : le cep suivant du rang, tout seul), `trait` (« Finir le rang »).

Le cep de près (`CepPres`, créé au premier cep, réécrit à chaque cep sans allocation : `Tampon`) : la souche (écorce, type 40), la vieille baguette couchée sur le fil et ses quatre à six sarments (un seul maillage, qui tombe d'un bloc), les deux bois de l'année partis du courson de l'an passé, A le plus bas et B (chacun un maillage pour le bas, un pour le haut qui tombe : deux géométries sur les mêmes tampons, `jumelle`, coupées par `setDrawRange` ; `COUPES` : les anneaux où l'on coupe, 0 à ras, 1 à 4 au-dessus de l'œil, 5 à 9 plus haut ; `PAR_TRONCON` indices par tronçon, l'œil compris). Sa forme et son côté (`sens`) sont tirés de sa place.

Le geste, Guyot simple : toucher la vieille baguette ou l'un de ses sarments l'enlève (`couperVieille`) ; toucher un bois le coupe à l'anneau le plus proche du doigt (`toucher` : distance à l'écran aux segments des bois, tolérance 30 px ; `couper(b, k)`). Le cep est fini (`juger`) quand la vieille baguette est enlevée et qu'un des deux bois est coupé court (moins de cinq yeux), ou quand les deux sont coupés. Verdicts (`TAILLE.verdicts`) : `bien` (un bois entier, l'autre à deux yeux), `court` (un œil), `long` (trois ou quatre), `sans` (à ras), `rien` (les deux coupés). Seul `bien` compte dans `bons`. Au clavier (`clavier`, `agir`) : gauche et droite choisissent le bois (`sel.b` : 0 la vieille baguette, 1 A, 2 B, 3 « Finir le rang »), haut et bas la hauteur (`sel.k`), E coupe (le premier E montre le repère) ; Échap ou espace rangent le sécateur (`quitter`) ; au doigt, à la souris, au stick : le manche poussé. Un cep quitté entamé est fini à la va-vite (compté, pas réussi) ; intact, il retrouve ses sarments.

Les deux premiers ceps apprennent le geste (`TAILLE.lecon`, des repères dorés où couper) ; `BONS_TRAIT` (5) ceps réussis ouvrent « Finir le rang » (`etqFinir`, touchée dans `toucher`) : `trait`, le personnage remonte le rang à `V_TRAIT`, chaque cep dépassé est taillé, demi-tour au bout s'il en reste ; le manche ou une flèche arrête.

Dans le monde, sans rien dessiner de plus : l'état des six ceps d'une travée (deux bits chacun : 1 on le taille de près, 3 taillé) est dans `b.taille[k]` (monde.js) et voyage dans la partie entière du rouge de sa couleur d'instance (`monde.tailler`, `teinteTravee` ; modeles.js `GLSL_TAILLE`, l'attribut `aCep` de `geoTravee`) : le shader cache les sarments du cep, montre sa baguette, son courson et ses bois tombés, de près comme de loin (de loin, sa touffe disparaît), dans la passe d'ombre aussi (`vignes.prof`). `indexer(pi)` range une parcelle par rang (à la demande).

Autour : le sécateur (un maillage enfant du groupe du joueur, `joueur.outil` pour les mains, anim.js) ; la caméra du cep (`camera`, branchée dans main.js avant `gestes.cadre` ; `raccord` fond le retour à la caméra qui suit) ; le compteur (`etqCompte`), le verdict (`etqVerdict`), une phrase de Marc tous les sept ceps réussis (`TAILLE.marc`) ; un rang fini : la bannière, `P.faits` ; la parcelle finie. Les succès pour le carnet : `window.dispatchEvent(new CustomEvent('tg-succes', { detail }))`, `'taille-cep'` au premier cep bien taillé, `'taille-rang'` à chaque rang fini, `'taille-parcelle'` à chaque parcelle finie.

La brouette à sarments (`modeleBrouette`, `placerBrouette`, `maj`) : dans l'inter-rang où l'on taille, 2,6 m derrière soi, replacée quand on s'en est éloigné de 7 m ; le feu danse, fume (particules.js) et crépite (`son.feu`) ; sans boîte de collision ; ôtée dès qu'on prend un véhicule (elle ne gêne ni la mission 2 ni la conduite assistée), le lendemain, ou à plus de 160 m ; elle ne revient qu'au prochain cep taillé. Rien n'est calculé sans brouette visible.

La sauvegarde (`instantane`, `reprendre` ; dans le champ `monde.ta` de la partie, main.js `instantaneMonde`, `reprendreMonde`) : `{ c : ceps, b : réussis, p : { parcelle : { rang : une lettre par travée (48 + ses six ceps en bits), les zéros de fin ôtés } } }`.

Vérité : ce qui est dit du métier est en tête du bloc `TAILLE` de textes.js, à faire relire par un vigneron. Banc : `node scripts/essai.mjs taille` (`CL.taille`).
