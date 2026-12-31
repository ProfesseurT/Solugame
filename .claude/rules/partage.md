---
paths:
  - "src/partage.js"
  - "scripts/partage.mjs"
---

# `src/partage.js`, `scripts/partage.mjs`

Le partage et la diffusion (24/12/2026 ; Teddy : « ajouter ce qu'on devrait ajouter pour qu'il perce dans le monde viticole »).

**Les images qu'on emporte** (dessinées en code sur un canevas, rien ne part tout seul) :
- `titre(c, x, y, t, { ligne, clair, or, ombre })` : le titre du jeu comme à l'accueil (`.logo` : penché de 6 degrés, blanc et or, l'ombre lie de vin) ; `polices()` attend les polices du jeu (1,5 s au plus, sinon celles du système).
- `cartePostale(photo, { domaine, date })` : la photo dans un cadre de papier, le titre sur une ligne, le nom du domaine (outils.js `nomDomaine`), la date et l'heure du jeu. Deux formats (`FORMATS`) : en large 1600 x 1200 (photo 1520 x 1000), en hauteur 1080 x 1800 (photo 1008 x 1560), selon l'écran.
- `carteMission(photo, { n, mission, domaine, quand, gagnees })` : 1080 x 1350 ; l'image en fond, « Mission n gagnée », le nom de la mission, le domaine, le jour et l'heure du jeu où elle s'est finie, le compte des missions gagnées, l'adresse du jeu. Le jeu ne mesure ni temps ni note : la carte n'en montre pas (les étoiles du HUD sont des étoiles de retard, qui s'effacent).

**La fenêtre** (`#partage`, un `<dialog>` à l'allure de « Ma partie » ; ses événements ne remontent pas au jeu) : `partage.montrer({ titre, image, nom, texte, fin })` prépare le JPEG (qualité 0,9) avant qu'on touche quoi que ce soit (sur iPhone, la feuille de partage ne s'ouvre que dans le geste). « Partager » : `navigator.share` avec le fichier et le texte suivi du lien (`URL_JEU`, textes.js) quand `canShare` le permet ; sinon l'image téléchargée et le texte copié. « Enregistrer » : le fichier. Au premier partage : `tg-succes`, détail `'partage'` (le carnet de succès). « close » arrive après coup : une fenêtre rouverte entre-temps n'est pas vidée (`ranger`).

**La carte d'une mission gagnée** (main.js `partagerFin`, le bouton `#fin-partage` de la carte de fin, « Défier un collègue », pour les cinq missions) : l'image du moment (`cliche`), ou, la mission finie dans une pièce, le domaine vu des Perrières (`VUE_DOMAINE`, la caméra posée le temps d'une image, puis remise). Les textes : textes.js `PARTAGE` (on se tutoie entre collègues ; rien sur nos logiciels, règle de vérité : jamais « en règle »).

**`cliche(w, h, vue)`** (main.js) : rend puis lit aussitôt le canevas (sans `preserveDrawingBuffer`, il n'est lisible qu'à ce moment-là), garde le milieu de l'écran au rapport voulu ; si l'écran a moins de pixels que la carte, le rapport de pixels monte le temps de ce rendu (3 au plus, 6 millions de pixels), puis revient et l'image du jeu est redessinée. Un post-traitement ajouté plus tard doit passer par `rendre` et suivre `renderer.setPixelRatio`.

**L'aperçu du lien et l'installation** (scripts/build.mjs, la page seulement) : balises Open Graph et Twitter (titre, description, `og:url`, `og:image` en adresse absolue), `link rel="canonical"`, l'icône (`icone-192.png`), `apple-touch-icon.png`, les balises Apple, le manifeste (`manifest.webmanifest`, plein écran ; son lien est posé par un script hors de `file://`, où Chrome l'écrit en erreur dans la console). Pas de service worker (une version périmée resterait dans les téléphones). L'adresse du jeu est écrite deux fois (build.mjs, textes.js `URL_JEU`) : changer les deux.

**`scripts/partage.mjs`** (après `npm run build` ; `essai` en argument : tout va dans `essais/partage-image/`) refabrique `partage.jpg` (1200 x 630, moins de 300 Ko : une vraie capture, le tracteur au bord des Perrières un matin, le titre dessiné par `titre`) et les trois icônes (les initiales « TG » penchées sur la nuit du jeu). Il s'arrête si les polices ne sont pas chargées. Fichiers versionnés, à la racine.

Banc `partage` (390x844 et 1280x800) : les balises, le manifeste, les fichiers ; l'appareil photo ; le partage ; les cinq cartes de mission ; la ligne iPhone. Prouvé en ôtant le rendu de `cliche` (photos unies), la règle qui cache l'interface, l'adresse absolue de l'image.

(24/12/2026, audit) `partager` garde l'image qu'il partage (`c`) : la fenêtre fermée ou rouverte pendant la feuille de partage ou la copie, il ne lit plus `cours` (une erreur sinon) et ne dit plus rien. La politique de sécurité de la page (scripts/build.mjs `CSP`) : l'image montrée est un `blob:` (`img-src`), aucune requête.

(28/12/2026, l'identité : index-html.md) `titre(c, x, y, t, { ligne, clair, cerne, ombre, or })` : le titre peint comme à l'accueil (Sansita Swashed, « Tournée » et « générale » en minuscules, deux lignes qui montent de 5 degrés, cernées d'ardoise, l'ombre portée lie-de-vin, le paraphe d'or ; `cerne: null` sur du papier : la carte postale). La carte d'une mission : le nom de la mission peint en or (plus de capitales), le pied en étiquette d'or. `scripts/partage.mjs` : « Solumatic présente » en bas de casse, l'étiquette d'or, les icônes « TG » peintes sur l'ardoise avec le rond de verre et le paraphe ; il vérifie Sansita Swashed. Fichiers refaits le 28/12/2026.

(31/12/2026) Le lien partagé est `URL_PARTAGE` (`URL_JEU` + `?source=partage`, textes.js) : dans la feuille de partage, le texte copié et la fenêtre ; l'adresse écrite sur les images (`ADRESSE`), les balises et `og:url` restent `URL_JEU`. Le jeu ne lit pas ce paramètre ; il ne se compte que si une mesure d'audience est posée (pas encore). La description de l'aperçu (build.mjs `OG.texte`) dit ce qu'on fait dans le jeu ; le manifeste : six missions, la couleur de la page (`#0B7A9B`), vérifiés par le banc `partage`.
