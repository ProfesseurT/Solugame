---
paths:
  - "src/index.html"
---

# `src/index.html`

Écrans HTML et tout le CSS (HUD, téléphone, portable du bureau du chai, fondu, accueil, fin).

L'accueil (Teddy, 25/11/2026) : le titre en haut ; en bas, le personnage, le grand bouton (« Jouer » la première mission ouverte et pas gagnée, ou « Continuer » la partie enregistrée, avec sa ligne), les quatre missions en cartes (quatre jours : 8, 9, 10 et 19 décembre ; l'appli de chacune ; médaille quand elle est gagnée, cadenas tant que la précédente ne l'est pas : main.js `missionsAccueil`), « Comment jouer » replié (l'aide écrite dans la page, doigt ou clavier selon l'appareil : elle s'affiche avant le script) ; sur grand écran, le nom du plan en bas à droite.

(09/12/2026, lissage) À partir de 820 px, le téléphone ouvert à droite : le sous-titre se centre dans la place libre à sa gauche (`#jeu:has(#tel.ouvert) #sous-titre` ; à 1280 px, une longue réplique passait à moitié sous le téléphone). Des lignes de détail à la suite (`.cd-ligne+.cd-ligne` : le bulletin d'analyse du labo, les produits de Soluphyto) : un seul trait entre deux, pas deux. Les lignes des Réglages (`.reg`) : le libellé à gauche, la valeur à droite, écartés de 12 px au moins (`gap` ; à 360 px, « Radio des véhicules » touchait « Radio Sarment »). Le portable du bureau du chai au téléphone : `#pc-obj`, `.moniteur` et `#pc-jeu` bornés à `100vw - 20px` (ils sortaient de 2 à 3 px à droite), le pied aussi (à `100vw`, il élargissait la grille et décalait tout de 10 px). La carte de fin : « Continuer » est dans un pied (`.fin-pied`) collé en bas quand la carte défile, du fond de la carte et de bord à bord (fondu sur ses 8 px du haut) : le texte et le lien de prévente ne passent plus à moitié sous le bouton. Il colle à `bottom:-18px` : l'écran de fin garde 28 px en bas (plus la zone du geste), que le collé compte ; le bouton seul s'arrêtait 38 px au-dessus du bas et laissait voir le texte qui défilait dessous ; le pied s'arrête à 10 px, son ombre décalée les couvre.

(12/12/2026) La barre de chargement (chargement.js) : le fond du grand bouton (`#charge-b`, un `scaleX`) se remplit de la couleur du bouton ; tant que `#jouer` a la classe `charge`, il dit « Chargement » et l'étape en cours (`#charge-t`, `#charge-s`) ; l'amorce (jusqu'à 8 %, avant que le script ne tourne) est une animation CSS. Le bouton n'est plus `disabled` : le toucher avant la fin retient la demande (main.js `demarrerPartie`).

(12/12/2026) Mission 5 : `#ticket` dans le HUD (le ticket du pont-bascule et la jauge de la citerne, papier à droite ; `.fort`, `.net`, `.pied`, `.tk-jauge`, `.jauge`) ; les styles de Vitisoft pour le vrac (`tr.vrac`, `.vs-bt.dae`, `.vs-vrac`, `.vs-tot`, `.vs-dae`, `.vs-drm5`) ; la cinquième carte de l'accueil (`.mi-li5` : sur un téléphone, sur toute la largeur ; sur un grand écran, `.acc-bas.cinq` : la colonne élargie, cinq cartes sur une ligne).
(13/12/2026) La fenêtre Gamma 2 du portable (mission 3 : `.gm`, `.gm-tete`, `.gm-onglets`, `.gm-main`, `.gm-saisie`, `.gm-etapes`, `.gm-champ`, `.gm-opts`, `.gm-case`, `.gm-fiche`, `.gm-etat`, `.ic.gamma`, `.nav-ic.gamma` ; un gris-bleu à nous, rien de l'État) ; `#pc .gm .guide` avec les autres repères ; sur un petit écran, les champs l'un sous l'autre. `.vs-chemin` : le chemin du SAV au-dessus d'Interventions.

(18/12/2026) L'aide : « espace : sauter » au clavier, « RB : sauter, au volant frein à main » à la manette, « en marchant, touchez l'écran d'un autre doigt pour sauter » au doigt ; et « Contre une barrière, une clôture ou un muret bas, continuez d'avancer : on l'enjambe. »

(23/12/2026) `prefers-reduced-motion` : la bannière et les messages (`.ph-toast`, `.pc-toast`) gardent leur durée, ils ne sont visibles que pendant leur animation. L'accueil en disposition large est centré par des marges automatiques (`.acc-tete`, `.acc-bas`), pas par `justify-content:center` : sinon le haut est coupé, sans défilement, sur un écran peu haut.

(24/12/2026) Le partage : `#photo` (le viseur de l'appareil photo, `#vis-cadre`, `#vis-aide`, `#vis-clic`, `#vis-fermer`, `#vis-flash`), `#jeu.photo` qui cache l'interface, la fenêtre `#partage` (les règles de `#ma-partie` valent pour les deux : `:is(#ma-partie,#partage)`), `#fin-partage` sous « Continuer » (`.fin-pied`), `.ic.photo` ; l'aide dit « P : appareil photo ». Les balises de l'aperçu du lien et du manifeste ne sont pas ici : scripts/build.mjs les ajoute à la page.
(24/12/2026) `#bt-domaine` (l'accueil : le nom du domaine, en pastille tant qu'il n'a pas été proposé, `neuf`), `#mp-domaine` et `#mp-domaine-ok` (« Ma partie »).
(24/12/2026) `.etiquette.action.choisie` : une étiquette choisie au clavier (« Finir le rang », taille.js).
