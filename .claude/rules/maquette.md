---
paths:
  - "src/maquette.js"
  - "src/lettres.js"
  - "src/chunks.js"
---

# `src/maquette.js`, `src/lettres.js`, `src/chunks.js`

(26/12/2026) La maquette du pays : l'accueil et la carte de fin d'une mission. L'identité : index-html.md. Le prototype choisi par Teddy : `essais/da-maquette/` (non versionné).

- `creerMaquette(boite, E, { choisir, prendre })` : son propre moteur de rendu, son propre canevas dans `boite` (`#scene` ou `#fin-scene`). `E` (main.js `ETAT_M`) : `ouverte` et `gagnee` (cinq booléens), `choisie`, `perso`, `vue` (`accueil`, `fin`). Le pays se tourne du doigt, une part ou une figurine se touche (`choisir`, `prendre`).
- Les couleurs : tout est en plâtre ; mission ouverte, la surface de sa part est peinte (`uP`) ; gagnée, la cave aussi (`uC`), avec ce qu'on y range, et trois lettres du nom ; tout gagné, le château. `vue('fin')` : la cave de la part choisie se peint sous les yeux.
- `PARTS` : les cinq parts (bourg, vignes, labo et imprimerie, chai, coopérative) : `caves` (les ouvertures), `dessus`, `cave`. Une part est fondue en une géométrie (`Moule`), une matière : 14 à 26 appels de dessin, 41 000 à 90 000 triangles.
- Les shaders : modeles.js retouche ceux de three.js pour le monde ; `chunks.js`, importé en premier par main.js, garde les originaux, et `deplier` les met dans les matières de la maquette. Une matière de plus ici : passer par `matiere` ou `brute`.
- Qui dessine : pendant la construction du monde, sa boucle ; pendant la sonde de qualité (qualite.js), main.js mène (`image(ms, true)` : seulement si quelque chose bouge, pour ne pas fausser la mesure) ; ensuite `libre()`, et le monde n'est plus dessiné sur l'accueil. Derrière la carte de fin non plus.
- La mémoire : `detruire()` au lancement de la partie (0,5 s après, le temps du plongeon) et à « Continuer » ; rien ne reste pendant le jeu.
- `viser` : le bord de la table tombe sur le haut du pupitre (`.acc-bas`) ; sur un écran court, le pays recule. `alleger` : un appareil qui peine passe au rapport de pixels 1, puis sans ombres.
- lettres.js : `GLYPHES`, `composer`, `peindreNom` (les cartes à partager), `peindreIcone` (les icônes), `picto(i)` (la réglette). Les pictogrammes et le nom sont écrits dans index.html : changés ici, les y refaire.

Bancs : `accueil` (à 390x844, 360x640, 844x390, 1440x900), `sauvegarde`, `partage`. `CL.maquette`, `CL.etatMaquette`, `CL.choisirMission(i)`.

(26/12/2026) Le petit tracteur suit celui du jeu : bordeaux (`P.bordeaux`), toit clair, tube d'échappement mince contre la cabine. `partage.jpg` montre encore l'ancien.

(27/12/2026) Six parts, une par mission (`NB`) ; l'icône a six côtés, `picto` six dessins ; `lotDe(rang)` : trois lettres du nom pour les missions 1 à 3, deux pour 4 à 6.

(28/12/2026) `batirMaquette` est un générateur, mené par `charge.mener` : la maquette se construit par morceaux, sans figer l'accueil ; `creerMaquette` reste l'enveloppe synchrone.
