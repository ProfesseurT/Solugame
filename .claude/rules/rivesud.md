---
paths:
  - "src/rivesud.js"
---

# `src/rivesud.js`

Teddy, 27/12/2026 : « les maisons [...] uniquement dans une falaise [...] tu vas améliorer les routes qui partent de chaque côté de la Loire en version cyclable là où t'as pas mis de goudron [...] améliorer les caves et les maisons qui sont là en bord de falaise [...] mettre un pont aussi pour atteindre l'autre côté, en version Pont Eiffel ». Tout se mesure en v = z - zLevee(x) (loire.md). Aucun fait affiché : ni date, ni nom d'ingénieur ; les noms sont inventés.

`construireRiveSud(K, loire)` (monde.js, juste après `construireLoire`) : sept zones (outilsQuartier, faubourgs.js) ; ce qu'elle bâtit rejoint `lieux.loire` (maisons, garées à la suite, flaques, fenêtres, repères, réseau) et `lieux.loire.sud` (`entrees`, `pont`, `chemin`, `front`). Mobilier au rang 18, sauf six boîtes aux lettres au rang 16 (les caves en avaient six : les numéros d'après n'ont pas bougé, les parties enregistrées tiennent).

## Le pont des Mariniers

Dans l'axe de la rampe des Mariniers (x = 43,7), 110 m. relief.js `PONT` : le tablier est un étage (y = 4,44) ; sous 2,4 m on est dessous. Deux poutres en double treillis, quatre piles à avant-becs, chaussée de 6 m, un trottoir de planches de chaque côté. Les poutres s'arrêtent à 3,4 m de chaque bout : sans cette place, le van et le tracteur accrochaient les piliers en tournant. `hautes` : les boîtes `sur` (poutres, garde-corps : pour qui est dessus) et `sous` (piles, culée, l'eau : pour qui est dessous). Le réseau y passe, avec un biais de chaque côté aux deux carrefours.

## La falaise

`falaise(o)` : une grille de facettes devant le terrain raide de relief.js (qu'elle cache) : colonnes, bancs (`LITS`), surplombs, lèvre d'herbe, lierre, blocs tombés. `calme` : devant une façade la roche reste au nu ; `trous` : devant une voûte elle s'ouvre. Un écran derrière la feuille arrête le soleil (des liserés clairs sinon). La face nord est toujours à l'ombre : roches plus blanches (`ROCS_N`). Au sud, de x = -440 à 440 ; à l'est, le pied du coteau (x de 210 à 326), au bout du chemin des Caves.

`creuser(L)` : `[x, genre, options]` : `troglo` (une maison creusée, tout entière dans la roche : sa seule façade, en retrait de `RETRAIT`, 0,5 m, du nu de la falaise ; sa cheminée dans l'herbe), et les modèles de caves.js. `tailles` : jours, pigeonniers, portes hautes. Trente façades au sud, huit à l'est.

## Le quai, la voie verte

Quai des Troglodytes : parapet (on l'enjambe), voie cyclable (v = 116,2), platanes et réverbères (118,1), route (axe `V` = 121,4, 5 m), cours de gravier, deux escaliers jusqu'à l'eau. La voie verte : la levée au-delà des maisons, à l'ouest et à l'est, avec ses bornes, panneaux, plan, haltes, arceaux, table, pompe ; quatre cyclistes (velos.js : `levee`, `leveeo`, `pont`).

## Banc

`rivesud` : `PART=pied` et `PART=conduite` se lancent ensemble. `DEFAUT=pre` (une maison dans un pré), `garde` (le pont sans garde-corps), `borne` (une boîte sur la voie) : vus. Coût au point `quai` du banc `budget` : moyen 101 appels, 405 k triangles ; faible 42 et 190.

(27/12/2026, Teddy : « c'est toujours encastré entièrement ») Plus aucune maison posée contre la falaise (`bati` retiré, cinq maisons devenues `troglo`), ni toit, ni auvent, ni fronton devant : ne pas en remettre. `trous: [x, demi, haut, prof]` : `prof` dessine les joues et le plafond de roche de l'ouverture. `nu(x, y)` : où est vraiment la roche, lue dans ses facettes. Banc `rivesud` (`PART=pied`) : la roche passe devant chaque façade, de côté et au-dessus ; `DEFAUT=saillie` avance une façade, le contrôle tombe.

(27/12/2026) En x = 3, la remise a laissé la place au grand portail des Caves du domaine (souterrain.md) : la falaise y est ouverte (`perce: [-1, 7]`), le cadre et les vantaux sont à souterrain.js. Le pigeonnier voisin (x = 9), que la roche coupait, est retiré, et le jour de x = -3,4 mis en -6,6. Les façades murées x = -187 et 196 n'ont pas bougé ; en 196, le mur aux quatre pierres (galerie.md).

(28/12/2026) Les arbres du bois du coteau arrêtent (`hautes`, 64 cm de côté), là-haut seulement au-dessus des Caves (`sur = 12`). Banc `lissage-peripherie`.

(29/12/2026) La falaise refaite : `falaise(o)` monte la charpente et une grille fine de roche (tuffeau.js), avec ses feuillages (feuillages.js) ; elle rend `{ G, saillie, nu, R, F, LO }`. `platsDe` : les pans dégagés autour de chaque ouverture ; une ouverture neuve y passe, sinon la roche la mange. Les lanternes sont à côté des portes. Les couleurs de l'herbe sont celles de décembre (`HERBE`, la même que loire.js).

(01/01/2027) Les deux plaques « Quai des Troglodytes » à 4,4 m de l'axe (3,3 avant) : le tracteur attelé qui sort du pont au large couchait celle de l'ouest à chaque passage (missions 3 et 6 ; banc `saccade`).
