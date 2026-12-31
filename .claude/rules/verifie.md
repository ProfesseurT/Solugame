---
paths:
  - "scripts/verifie.mjs"
---

# `scripts/verifie.mjs`

`npm run verifie` (plus exigé avant chaque push depuis le 18/12/2026, Teddy : « c'est trop long ces vérifications » ; avant de pousser : le build et les bancs liés au changement ; à lancer pour un gros changement transversal) : build, mission entière en tracteur et en van, journée à la carte, cas limites, voitures et mode WTF (390 x 844), route du château et glisse, mission 2, mission 3, sauvegarde, les abords et l'intérieur de Solumatic, le vélo du joueur, Viticode et le registre sur l'ordinateur, la mission 4 (de bout en bout, l'ordinateur, les visiteurs, les livraisons du jour des invitations, la veille et le lendemain, la soirée), en parallèle, puis contrôle git (`index.html` doit être commité avec `src/`).

Code 1 si quelque chose ne va pas.

Quarante bancs (dont `rejouercaisse`, `musique`, `quartier`, `tunnel`, `car`, depuis le 01/12/2026 `derive`, `poteaux`, `garees`, `carfluide`, `contre`, `chocs`, `sport`, et depuis le 02/12/2026 `eglise`, `modesport`), six à la fois au plus (`PARALLELE` ; sous la charge, la journée à la carte et la route du château tombent parfois, l'ancien code aussi : `PARALLELE=3` les passe ; depuis le lot 47, le monde plus lourd, `velo` et `poteaux` aussi : `PARALLELE=3 npm run verifie`) : tous ensemble, le jeu ne démarrait plus à temps ; à huit, des bancs tombaient parfois sur un état un peu différent (le jeu tourne en temps réel entre deux appels d'un banc).
- (02/12/2026) `horstournee` et `prospects` en plus : quarante-deux bancs.
- (03/12/2026) `fin` en plus (le jeu fini, `?fin` et `?fin=tout`) : quarante-trois bancs.
- (12/12/2026) `chat` (le chat du domaine) et `velo-derapage` en plus : cinquante-cinq bancs (les lots du 09/12/2026 en avaient ajouté dix, sans le noter ici).
- (17/12/2026) `annexes` en plus (les commandes des prospects pendant les missions : le tracteur attelé chargé devant la porte, les plateaux du traiteur et les cartons dans le van).
- (18/12/2026) `saut` en plus (sauter et enjamber, 390 x 844).
- (18/12/2026) `maisons-eglise` (la rue du Chevet, derrière l'église) en plus : soixante et un bancs (avec `saut`).
- (18/12/2026) `scintillement` en plus (les surfaces qui scintillent : deux faces dans le même plan).
- (23/12/2026) `inscription` et `inscription-sans` en plus : soixante-trois bancs.
- (23/12/2026) `circuler` (la maison où l'on circule, son ordinateur) en plus : soixante-quatre bancs. Un banc fini sort au plus tard 1,5 s après sa dernière ligne (essai.mjs, tout à la fin).

- (23/12/2026) `partie` (« Ma partie ») en plus : soixante-cinq bancs.

- (23/12/2026) `vitres` (les vitres des voitures figées prises ou poussées, l'éclatement) en plus, juste après `chocs` : soixante-six bancs.
- (23/12/2026) `quartier-eglise` (le Vieux Bourg, autour de l'église : vieuxbourg.js) en plus, après `maisons-eglise` : soixante-sept bancs ; avec `hameaux` : soixante-huit.
- (23/12/2026) `hameaux` (les hameaux du nord, hameaux.js) en plus, juste après `cooperative` : soixante-six bancs.

- (23/12/2026) La liste dit le résultat de chaque banc, puis le détail des seuls échecs (avant : l'affichage s'arrêtait au premier échec, les bancs d'après restaient inconnus). Sous `PARALLELE=4`, `habillage` est tombé une fois (seul : vert) : `PARALLELE=3`.

- (24/12/2026) `partage` (l'aperçu du lien, l'appareil photo, la carte postale, la carte d'une mission gagnée) en plus, juste après `partie`.
- (24/12/2026) `domaine-nom` (le domaine au nom du joueur) en plus, après `partie` : soixante-neuf bancs.
- (24/12/2026) `taille` (la taille de la vigne) en plus, après `vitres`.
- (24/12/2026) `meteo` (le ciel et la météo d'hiver, ciel.js, meteo.js) en plus, à la fin de la liste : un banc de plus.
- (24/12/2026) `post` (le post-traitement et le palier ultra, rendu.js, qualite.js) en plus, juste après `cooperative`.
- (24/12/2026) `securite` (l'audit de sécurité) en plus, juste avant `fermeture`.
- (24/12/2026) `noel` (Noël au village et l'hiver : noel.js, hiver.js) en plus, juste avant `post`.

- (26/12/2026) `faubourgs` (les faubourgs du sud-ouest, faubourgs.js) en plus, juste après `hameaux`.
(26/12/2026) `services` : le quartier du Stade (services.js), après `habitants`.

(27/12/2026) Le banc `nord`, avant `faubourgs`.
- (27/12/2026) `budget` (le garde-fou du moteur : appels de dessin, triangles, mémoire, allocations par image, construction sous leurs plafonds) en plus, juste après `post`.
- (27/12/2026) `clos`, `gps`, `gravite`, `carrosseries`, `rencontres`, `travaux` en plus (les bancs des lots du 24 au 27 qui manquaient), avant `chat` : quatre-vingt-treize bancs.

- (28/12/2026) `croix` en plus (le faubourg de la Croix), avant `faubourgs`.
(28/12/2026) Le banc `ilot` (l'îlot des Vendangeurs, 1280 x 720) est dans la liste, avant `gps`.
- (27/12/2026) `tousvehicules` (l'inventaire de la scène et l'essai de chaque véhicule, une dizaine de minutes : le plus long) et `electrique`, avant `carrosseries`.

- (31/12/2026) `panne` (la robustesse : panne.md) en plus, juste avant `fermeture`.
