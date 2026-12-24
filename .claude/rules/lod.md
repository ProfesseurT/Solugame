---
paths:
  - "src/lod.js"
---

# `src/lod.js`

Les niveaux de détail (l'optimiseur, 28/11/2026), mis à jour une fois par image avant le rendu, comptés en pixels à l'écran (la vraie résolution, un facteur par palier : faible 0,5, moyen 0,75, haut 1 ; hystérésis de 12 %) : `vu(x, y, z, r)`, `pixels(t, x, y, z)`, `portee(t, seuil)`, `pas(x, y, z, r, k)` (la cadence d'animation : 0 ni vu ni à portée d'ombre, 1, 2 ou 3 quand c'est son tour, -1 sinon), `ajouter(objet, { taille, portee, seuil, centre, boite, niveaux, tailles })` et `retirer`, `horsVue(groupe)` (main.js : un personnage hors du champ et à plus de 32 m ne recalcule pas ses 20 os ; il est toujours posé) ; `userData.detail = t` sur une géométrie du décor : Grille (monde.js) la range à part, par case de 32 m, dessinée seulement là où le détail fait au moins 1,5 pixel (personne ne s'en sert encore). `CL.lod`.

(27/12/2026, le lot du moteur) `QUARTIER` (`taille` 0,42 m, `detail` 0,10 m) : la portée de tout quartier bâti à part (hameaux.js, faubourgs.js, clos.js, services.js, et les suivants : `lod.ajouter(proche, { niveaux: [proche, loin], tailles: [QUARTIER.taille], boite })`, `lod.ajouter(det, { taille: QUARTIER.detail, boite })`) ; avant, chacun avait la sienne (clos.js : 0,30 et 0,08). `DETAIL.minimal` = 0,35 (le palier très faible, qualite.js). `ajouter` fait le tableau `tailles` une fois (`voir` en faisait un par objet et par image). Le sol d'un quartier reste visible aussi loin que sa silhouette : une copie de ses sols va dans son maillage de loin (voir sa fiche).
