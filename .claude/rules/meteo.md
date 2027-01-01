---
paths:
  - "src/meteo.js"
---

# `src/meteo.js`

La météo d'hiver (24/12/2026) : un temps par jour, tiré du jour du jeu (`tempsA(minutes, sec, calme)`, une fonction pure : le même temps après « Continuer », rien à enregistrer), et ce qu'il fait voir. Rien ne touche au jeu : ni la conduite (`natureSol` n'en sait rien), ni les collisions, ni les tirages au sort.

`ETAT` (lu par ciel.js, monde.js, main.js), de 0 à 1 : `voile` (les nuages), `brume` (la brume du matin), `givre`, `neige` (la couche posée), `flocons` (ce qui tombe), `couvert` (ce qui éteint le soleil), `matin`, `type` (`beau`, `voile`, `brume`, `givre`, `neige`).

## Le calendrier (une partie où tout a tenu ; le jour 0 est le mardi 8 décembre)

| Jour | Date | Temps |
|---|---|---|
| 0 | mar 8 | beau froid (la tournée) |
| 1 | mer 9 | beau, sec, sans vent (le traitement) |
| 2 | jeu 10 | givre du matin, fondu de 9 h à 10 h 30 (l'habillage) |
| 3 | ven 11 | brume du matin, levée à 11 h (les invitations) |
| 4 | sam 12 | voilé ; la première neige tombe de 18 h 30 à 2 h |
| 5 | dim 13 | la neige au matin, fondue de 10 h 30 à 14 h 30 ; beau |
| 6 | lun 14 | givre |
| 7 | mar 15 | voilé |
| 8 | mer 16 | neige le matin (7 h 30 à 11 h), fondue l'après-midi |
| 9 | jeu 17 | brume |
| 10 | ven 18 | givre (la veille des portes ouvertes) |
| 11 | sam 19 | beau (les portes ouvertes, au sec) |
| 12 | dim 20 | voilé ; la neige de 17 h à 1 h |
| 13 | lun 21 | la neige au matin, fondue de 11 h à 15 h (le vin en vrac) |
| 14 | mar 22 | il neige de 6 h à midi, la couche tient (le jeu fini, `?fin`) |
| 15 | mer 23 | beau, sous la neige jusqu'à 11 h, fondue à 16 h |
| 16 | jeu 24 | voilé ; il neige de 16 h à 2 h (le réveillon) |
| 17 | ven 25 | Noël blanc, beau |
| 18 | sam 26 | beau, la neige fond de 10 h à 15 h |

Ensuite la semaine du 20 au 26 recommence (`CYCLE`). Les jours : `JOURS_METEO` ; les chutes de neige : `CHUTES` (jour, début, fin, force, couche, fonte). Autour de minuit, les nuages de la veille passent à ceux du lendemain (de 22 h à 2 h) ; d'une minute à l'autre, rien ne saute (banc `meteo`).

## Ce qui la retient (main.js : `meteo.c.sec`, `meteo.c.calme`)

- On ne traite pas par mauvais temps, et Claire écrit « il fait sec jusqu'à » (le surlendemain, textes.js) : de la veille du traitement (`traitement.jour0 - 1`) à son surlendemain, et tant qu'il n'est pas fini, aucune chute ne commence et rien ne reste au sol (`sec`) ; le jour du traitement, ni brume ni givre (`calme`). Jamais de vent fort ni de pluie dans le jeu.
- Les portes ouvertes : la veille et le jour J au sec (`sec`), le jour J ni brume ni givre.
- Une chute retenue n'a pas lieu du tout (ni flocons, ni couche le lendemain).

## Ce qui se voit

- **Le ciel et la lumière** : ciel.js (`ETAT.voile`, `couvert`) ; main.js `majNuit` appelle `meteo.heure(minutes, jeu.dedans)` une fois par minute de jeu, et refait `monde.nuit` et la portée du brouillard (`regarder`) quand elle rend vrai.
- **La brume** : le brouillard se rapproche (main.js `regarder` : son début à 28 % et sa fin à 40 % de ceux du palier, à `brume` 1) ; il reste plus léger en hauteur (modeles.js) : les crêtes sortent de la brume.
- **Le givre et la neige** : `UNI.uGivre`, `UNI.uNeige` (modeles.js `cl_hiver` : d'après le type de matière et la normale vers le haut ; l'herbe, les champs, les ardoises, la terre des rangs, les feuillages, le dessus des murs et du bois, un peu le gravier et les pavés, presque pas la chaussée ; la neige gagne et fond par plaques ; rien sous un toit : `ABRIS`, les intérieurs, et `abriter`, les abris ouverts) ; les brindilles des arbres blanchies (arbres.js). Dans une pièce sans vue (le bureau du chai, Solumatic, l'église), les deux uniformes à 0 ; dans la maison, la neige reste aux fenêtres.
- **Les flocons** (`creerFlocons`) : des carrés tournés vers la caméra dans un cube de 34 m qui la suit, tout dans le shader des sommets (rien à déplacer en JavaScript) ; un seul appel de dessin, aucun quand il ne neige pas ; 420, 900 ou 1 800 flocons selon le palier (`regler`), la part visible selon la force de la chute (`uForce`) ; cachés dedans. Le maillage est dans la scène dès le départ, caché : son programme est compilé avec les autres.
- **La buée** (`maj`) : le matin (avant 10 h, 11 h 30 les jours de gel), le soir après 17 h 30 et quand il neige, ceux qui sont à moins de 13 m de la caméra (le joueur à pied, les passants) soufflent deux petites particules toutes les 3,4 s (particules.js `emettre`, l'angle donné : aucun tirage du jeu). La cheminée de la maison du domaine fumait déjà (parvis.js) : rien de doublé.
- **Le succès** : à la première neige vue en jeu (flocons ou couche), `window.dispatchEvent(new CustomEvent('tg-succes', { detail: 'neige' }))`, une fois par page.

## Essais

`?meteo=beau|voile|brume|givre|neige` impose un temps à toute heure ; `CL.meteo` : `etat`, `tempsA`, `forcer(type)` (sans argument : le calendrier), `objet` (la classe), `uni`. Banc `meteo`.

## Sous un toit (24/12/2026)

- `lieux.abris` (monde.js) : les abris ouverts (le hangar du domaine, la grange du moulin, le préau de l'école, les trois toits de la coopérative ; 30 cm en retrait du bord) puis les boîtes des intérieurs. Les premiers vont à modeles.js (`abriter` : ni neige ni givre dessous, dans `cl_hiver`), tous à `meteo.abriter(boites)` (main.js, juste après la création de `Meteo`) : le shader des sommets des flocons efface ceux qui s'y trouvent (`sommetFlocons(abris)` ; avant la compilation des shaders). Avant, il neigeait sous le hangar et le plateau de la remorque rangée blanchissait.
- Pas faits : les abris de la gare routière et des chariots, l'abri à vélos de Solumatic, l'appentis de la tonnellerie, les parasols.
- `ETAT.abri` : vrai quand on est dans une pièce (`heure(minutes, dedans)`) ; rendu.js n'y pose pas la teinte de l'heure.
- Banc `meteo` (3 bis) : sous le hangar par temps de neige, les points blanchis (19 sur 146 000 ; 1 200 avant) et les flocons (0 ; une soixantaine avant).

(27/12/2026) Tant que la mise en bouteille n'est pas notée, le jour même est sec (main.js `meteo.c.sec`) : tout se passe dans la cour.

(01/01/2027) La neige sur le terrain lit sa normale lissée (plus de facettes grises et blanches sur les pentes raides) ; elle s'accroche aussi aux flancs des haies et des conifères (modeles.md).
