---
paths:
  - "src/lod.js"
---

# `src/lod.js`

Les niveaux de détail (l'optimiseur, 28/11/2026), mis à jour une fois par image avant le rendu, comptés en pixels à l'écran (la vraie résolution, un facteur par palier : faible 0,5, moyen 0,75, haut 1 ; hystérésis de 12 %) : `vu(x, y, z, r)`, `pixels(t, x, y, z)`, `portee(t, seuil)`, `pas(x, y, z, r, k)` (la cadence d'animation : 0 ni vu ni à portée d'ombre, 1, 2 ou 3 quand c'est son tour, -1 sinon), `ajouter(objet, { taille, portee, seuil, centre, boite, niveaux, tailles })` et `retirer`, `horsVue(groupe)` (main.js : un personnage hors du champ et à plus de 32 m ne recalcule pas ses 20 os ; il est toujours posé) ; `userData.detail = t` sur une géométrie du décor : Grille (monde.js) la range à part, par case de 32 m, dessinée seulement là où le détail fait au moins 1,5 pixel (personne ne s'en sert encore). `CL.lod`.

(27/12/2026, le lot du moteur) `QUARTIER` (`taille` 0,42 m, `detail` 0,10 m) : la portée de tout quartier bâti à part (hameaux.js, faubourgs.js, clos.js, services.js, et les suivants : `lod.ajouter(proche, { niveaux: [proche, loin], tailles: [QUARTIER.taille], boite })`, `lod.ajouter(det, { taille: QUARTIER.detail, boite })`) ; avant, chacun avait la sienne (clos.js : 0,30 et 0,08). `DETAIL.minimal` = 0,35 (le palier très faible, qualite.js). `ajouter` fait le tableau `tailles` une fois (`voir` en faisait un par objet et par image). Le sol d'un quartier reste visible aussi loin que sa silhouette : une copie de ses sols va dans son maillage de loin (voir sa fiche).


## Les fondus et voir de loin (27/12/2026)

Teddy, 26/12/2026 : « limiter l'apparition trop saccadé du paysage », « voir de loin les détails et les bâtiments ». Mesuré par le banc `apparitions` (essai.mjs) : la caméra roule sur la départementale, vers la coopérative, vers le château ; à chaque image où quelque chose change d'état, la même vue dessinée avec l'état d'avant et celui d'après, les pixels changés de plus de 16 niveaux comptés.

- **Ce qui sautait** (palier moyen, 1280 x 720) : la forme des vignes, fine ou simple (28 à 41 m, jusqu'à 5 700 pixels d'un coup) ; les quartiers, de la silhouette aux façades (108 à 117 m) ; les détails (22 à 45 m) ; l'intérieur du tunnel ; une voiture des Caves-Blanches qui disparaissait à 21 m (main.js la prenait pour une voiture du village du château, triée par sa seule altitude : corrigé).
- **`montrer(o, vu)`** : montre ou cache un objet en 0,55 s. **`echange(fins, gros)`** puis **`aller(e, vu)`** : la forme de près paraît sur celle de loin encore entière, puis celle de loin s'efface ; jamais de trou ; un demi-tour retourne le fondu en route. `finir(e)` : tout de suite. `ajouter` s'en sert partout. Un saut de la caméra (plus de 7 m d'une image à l'autre) pose tout d'un coup (`brusque`, `nSaut`).
- **Comment, sans programme de plus** : la matière reste opaque ; `avantFondu` fait poser à three.js le mélange à taux constant (`CustomBlending`, `ConstantAlphaFactor`), le lui fait oublier (`NoBlending`), rallume `BLEND` pour ce seul objet, et `apresFondu` l'éteint. L'objet est dessiné après le ciel pendant son fondu (`ORDRE_FONDU`). Tient à `WebGLState.setBlending` de three 0.170 : à revoir à toute mise à jour (banc `apparitions`). Une matière déjà transparente (vitres, grillages) ne se fond pas : la montrer de plus loin.
- **Le temps des fondus** : `lod.temps`, avancé par main.js avec le temps du jeu, et derrière l'appareil photo aussi.
- **Ne jamais écrire `.visible`** sur ce que lod.js tient : `lod.montrer`. Les gens (main.js `ombrePerso`), les assis du château, les détails de Noël, le tunnel passent par là.
- **Les vignes** (monde.js `maj`, `doubler`) : chaque bloc a deux maillages, `im` (fin) et `im2` (simple), sur les mêmes matrices et les mêmes couleurs (aucun tampon de plus) ; `im.geometry` ne change plus.
- **La silhouette** d'un quartier porte ses fenêtres, ses volets et ses portes (modeles.js `facades(h.G, h.D)`, avant la fusion : les panneaux plats réduits à quatre triangles ; +36 k sommets en tout). `QUARTIER` : 0,36 et 0,12 (0,42 et 0,10 avant) : la silhouette vient un peu plus tôt, les détails vont un peu plus loin.
- **La brume** (qualite.js) : de [60, 290] à [90, 360] au palier moyen, [75, 350] à [110, 430] au palier haut, [55, 260] à [75, 300] au palier faible ; en hauteur elle est pleine à 1,4 fois sa fin (`BRUME_PLEINE`, modeles.js ; 1,6 avant), la caméra s'arrête donc à peu près où elle s'arrêtait (`boutDeVue` : 524 puis 544 m au palier moyen, 476 puis 460 au palier faible).

### Mesures (27/12/2026, 1280 x 720 ; avant puis après)

- Pixels changés d'un coup sur les trois trajets (2 057 m) : palier moyen 158 913 puis 14 922 (le plus gros saut 5 671 puis 1 101) ; palier haut 113 745 puis 11 763. D'un passage à l'autre, les gens et les voitures font varier l'après de 15 à 19 k au palier moyen, et l'avant aussi (une fois 168 k). La page d'avant fait tomber les trois contrôles du banc.
- Banc `budget`, somme des dix-neuf vues : palier moyen 3 716 appels et 15 434 k triangles puis 3 771 et 15 510 (+1,5 % et +0,5 %) ; palier faible 1 723 et 6 973 puis 1 719 et 7 009 (-0,2 % et +0,5 %). Pendant un échange, les deux formes sont dessinées une seconde environ. Géométries 105,4 puis 106,1 Mo, programmes inchangés (61 et 52). Plafonds remontés : le domaine (moyen, 512 à 530 k), les géométries (106 à 112 Mo).
- `essai-ab.mjs`, les deux ordres, à l'arrêt. Téléphone (palier faible, 9 tours) : domaine -5 % (2 et -12), bourg -3 % (2 et -8), place +2 % (6 et -2) : au bruit près. Ordinateur (palier haut, 7 tours) : place et école au bruit près, bourg +9 % (7 et 12 ; 3,43 puis 3,75 ms), non expliqué (sans doute les véhicules que la brume ne cache plus). Rien n'a été mesuré en roulant ni sur un vrai téléphone, ni le temps de la carte graphique.
- Banc `scintille` (palier haut, sans anticrénelage) : domaine 1,99 puis 2,01, route 2,08 puis 2,11 : voir plus loin, c'est un peu plus de détails fins ; seuil remonté de 2 à 2,05.

(31/12/2026, l'audit : VIS-6) Le « saut » des Merisiers sur le trajet `coop` (5 061 pixels) n'était pas dans le jeu : le banc `apparitions` roule par tranches de 50 m, la boucle de la page tourne entre deux tranches et les fondus en cours y finissent ; la première image d'une tranche comptait tout cela pour un saut (les plus gros sauts tombaient tous à x00,5 ou x50,5 m). L'état d'avant est relevé au début de chaque tranche : coop 4 789 pixels, le plus gros saut 625. De près et de loin, les Merisiers se ressemblent à la distance de l'échange (captures comparées). Aucun plafond remonté.
