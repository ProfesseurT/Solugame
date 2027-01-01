---
paths:
  - "src/chai.js"
  - "src/chai-interieur.js"
---

# `src/chai.js` et `src/chai-interieur.js`

L'intérieur du chai, la halle et le bureau (27/12/2026 ; Teddy : « rendre l'interieur du chai beaucoup mieux rendu, sans scintillement aussi et les outils / et détails beaucoup plus stylisé. on a besoin de mettre en avant ça. »). `chai.js` : le jeu (la grande porte, le chargement, la caméra ; voir CLAUDE.md, « Chai ») ; `chai-interieur.js` : ce qu'on voit.

## Qui fait quoi

- `halleChai()` : appelé par `chaiEtBureau` (monde.js). Rend `geo` (la halle, un maillage `MAT_CHAI`, la seule matière qui connaît ses types), `ecrits` (ardoises, cadrans, étiquettes, silhouettes des outils : une texture peinte de 1024 x 860, la matière des enseignes, donc aucun programme de plus), `luit` (un maillage additif : halos, rais, poussière, aiguille, voyants, goutte), `boites` (les collisions, `[x0, z0, x1, z1, haut]`), `cuve`. `ecrits` et `luit` sont enfants de la halle : chai.js n'allume que `monde.halleChai`.
- `bureauChai(H, PH)` : le bureau ; le portable reste un maillage à part (monde.js : on l'emporte aux portes ouvertes).
- `majLueurs(m, soleil, camera, hauteur)` : appelé par chai.js seulement quand la halle se voit (la force du soleil dans l'air, l'angle d'un pixel). Le reste bouge dans le shader (`uTemps`).
- `lieux.chaiCuve` (`{ x: -66.72, y: 0.62, z: -51 }`) : la vanne de la cuve en face de la grande porte, rien devant.

## Les formes

`pave` (arêtes arrondies), `tour` (tourné ; `cols` : une teinte par secteur, les douelles ; `vif` : l'angle au-delà duquel l'arête reste vive), `cyl`, `anneau`, `boule`, `tuyauDoux` (courbe lisse), `coque` (une tôle ouverte, vue des deux côtés : trémies, entonnoirs), `barrique`, `palette`, `bouteille`. Le type de matière est donné à la main (`T.inox`...), jamais lu dans la table des couleurs. Rien de plus fin que 2 cm à portée de caméra.

## Ce qui ne bouge pas

Les bondes du rang du haut (travaux.js `OU` : x = -74,03 + 0,74 i, y 1,413, z -40,3), la pompe et les vannes (travaux.js `SO`), les trois palettes (dessus à y = 0,14 : la palette du jour et `paletteHors`), la place des palox de Marc (x de -69,2 à -67,8, z de -57,2 à -53), la table des colis (-72 ; -56,3), le coin du matériel de la fête (fete.js `COIN`), la vanne d'où part le tuyau de la citerne. Une ombre au pied d'un objet neuf : `ob(...)` ; sa boîte : `boites.push(...)`.

## Matières et lumière (modeles.js)

- Types : `laque` 48, `inox` 250, `quartz` 251, `chaule` 252, `cire` 253, `cuivre` 254, `fenetreChai` 255. L'octet du type au-dessus de 49 porte la distance à l'axe des chemins de gravier (`CHEMIN`), jusqu'à 249 au plus : 50 à 249 sont interdits ; les deux tests de chemin s'arrêtent à 249,5. Il ne reste aucun numéro au-dessus.
- `cl_chai` : la couleur (sortie anticipée de `cl_detail`). `cl_chaiEmis` : le reflet, calculé dans la salle elle-même (`cl_salle` : murs, porte, fenêtres, tache de soleil, cuves ; les lampes), pas dans le ciel ; l'inox l'étire de haut en bas. Au sud de z = -59,45, le bureau et sa fenêtre. Déplacer un mur, une lampe ou une fenêtre : `cl_salle` et `HALLE` ensemble.
- Une arête ronde de quelques pixels : le reflet devient flou et l'éclat s'éteint quand la normale tourne vite d'un pixel à l'autre (`rn`). Sans cela les cordons de soudure clignotaient.
- `definirInterieur`, option `chai` : `porte` (le soleil y entre, ombré par la carte d'ombre), `rais` (les fenêtres, `meneau`), `ciel` (rectangles de ciel), `rebond`, `lampes` à cône, `fond` et `fondNuit`. Hors de la boîte, rien.
- Les murs sont 2,5 cm devant ceux du bâtiment : dans le même plan, les deux se disputaient les pixels (des carrés de 32 pixels). L'encadrement de pierre de la grande porte avance d'un centimètre dans le passage, pour la même raison.

## Mesures (27/12/2026, 1280 x 800, anticrénelage, sans l'anticrénelage temporel)

Le grouillement (l'image décalée de quarts de pixel contre l'image parfaitement filtrée), avant puis après :

| Vue | haut | moyen |
|---|---|---|
| vers le nord | 0,643 → 0,597 | 0,579 → 0,571 |
| vers le sud | 0,646 → 0,644 | 0,585 → 0,618 |
| les cuves | 0,610 → 0,615 | 0,541 → 0,584 |
| du fond (la caméra de la halle) | 0,623 → 0,744 | 0,579 → 0,715 |

Les surfaces sont calmes ; ce qui reste, ce sont les arêtes des objets, et la vue du fond en montre bien plus qu'avant. En marchant (dérivée seconde d'une image à l'autre) : au téléphone, tout baisse (nord 3,55 → 1,29, sud 3,62 → 1,64, cuves 8,51 → 4,11, entrée 4,13 → 2,60, fond 3,43 → 3,03) ; à l'ordinateur avec l'anticrénelage temporel, nord 3,89 → 3,06, sud 4,05 → 3,26, entrée 2,73 → 2,34, fond 3,70 → 3,73, cuves 4,90 → 6,20 (l'échelle passe à 50 cm de la caméra : du défilement).

Faces confondues : 0,06 et 0,14 % de l'image avant, 0,006 % au plus après. La halle : 1 appel de dessin → 3, 19 500 → 90 000 triangles ; le bureau 2 000 → 16 000. Au démarrage : 60 000 sommets, 4 Mo de textures et 2 Mo de tampons de plus (plafonds du banc `budget` relevés d'autant).

Le démarrage à froid, jusqu'aux premiers dessins relus (jamais « prêt » : la carte graphique compile encore après ; profil neuf, chaque shader rendu unique, quatre paires alternées, machine chargée), contre la page d'avant : au téléphone, rapport médian 1,03 (de 0,98 à 1,18) ; à l'ordinateur, 0,97 (de 0,91 à 1,24). Aucun programme ne naît en ouvrant la porte ni en entrant.

`MAT_CHAI` (modeles.js, `detailler(..., { chai: true })`, `#define CL_CHAI`) est la seule matière qui porte les types du chai, leurs reflets et la lumière fine (`chai: true`) ; elle ne porte aucune autre matière du monde. Tout le reste du jeu, les gens et les véhicules dans la halle compris, garde l'éclairage simple d'avant (`simple`, dans `LUMIERE_CHAI` et `LUMIERE_BUREAU`). Première version, le chai dans toutes les matières : un cinquième de compilation en plus partout. Une matière du monde (`T.bois`...) ne se dessine pas dans `MAT_CHAI` : elle y sort en couleur unie.

## Banc

`node scripts/essai.mjs chaidedans 1280x800` : faces confondues, grouillement (une carte par vue, rouge : ce qui grouille), passages et points de jeu libres, lumière du jour et de la nuit, coût. `HTML=<une page d'avant>` : les mesures seules. `PALIERS=moyen`. `DEFAUT=plan|grain|passage|lumiere|cout`.

(28/12/2026, Teddy : « tu vas changer la vue dans le chai, on va pouvoir suivre le personnage comme partout ailleurs ») La caméra n'est plus posée au fond de la halle : elle suit, à pied, au volant et pendant le chargement (camera.js `abri`, chai.js `halle`), tenue par les murs, le toit et les grands meubles (`halle.userData.hauts`) ; la grande porte est un passage. Banc `chaisuivi` (`DEFAUT=posee`).

(01/01/2027, audit CPT-6) Le pressoir (2,4 m) est dans `hauts` comme les cuves (`boites`, cinquième valeur) : dos à lui, la caméra reste devant. Banc `chaisuivi` (`DEFAUT=pressoir`).
