---
paths:
  - "src/rencontres.js"
---

# `src/rencontres.js`

Les rencontres (Teddy, 27/12/2026 : « les interactions avec les gens dans la rue doivent être encore plus stylées et réalistes »). Avant : des passants qui marchaient sans nous voir, « Servir un verre » pour seul échange, des bulles en capitales sans fond qui se superposaient. Un seul module pour tous ceux qu'on croise ; il ne crée personne, il anime ceux des autres modules.

## Ce que voit le joueur

- **Ils nous voient** : la tête suit le joueur qui passe (jusqu'à 6,5 m à pied, 15 m pour un véhicule qui roule), un moment, puis regarde ailleurs ; pas tous, pas toujours (`cur`, la curiosité de chacun, tirée de sa clé ; ceux qui nous connaissent, davantage). À moins de 2,8 m, une fois toutes les 20 à 40 s par personne : un signe de tête ou de la main, parfois un mot (`passe`, `passeConnu`, `passeSoir`). Sur un trottoir, celui qui vient en face fait un pas de côté et ralentit (pieton.js `Passant.ex`, `ez`, `lent`). Bousculé en courant : il sursaute. Le chat dans nos bras : un mot ; le chien du domaine à côté de lui : il se penche.
- **Ce que fait le joueur se voit** (`reagir`) : un coup de frein (plus de 10,5 m/s² depuis 6,5 m/s : on sursaute), rouler sur un trottoir du bourg (on râle), un poteau ou une poubelle renversés (le compte de mobilier.js : on râle, on dit non de la tête), un saut de véhicule (l'événement `tg-succes` « saut » : on applaudit), le tracteur ou l'enjambeur au pas (un mot). Celui qui fuit le véhicule ne réagit pas.
- **On leur parle** : « Parler » au-dessus de la tête (au doigt ; F au clavier ; à la manette, A quand rien d'autre ne se propose). Il s'arrête, se tourne, nous regarde ; nous disons bonjour (une bulle sombre au-dessus de nous) ; il répond : bonjour (inconnu, le nom du domaine, connu dès la deuxième fois, ami à la quatrième, le soir, la nuit, un enfant, un touriste, le mode WTF), puis le sujet du moment, parfois un second ou une question et deux réponses à toucher (E et F au clavier ; dix secondes sans réponse : il passe à la suite), au revoir d'un signe de la main. La première fois il se présente à la fin : son prénom s'affiche ensuite sur ses bulles. Toucher sa bulle (ou F) passe à la suite. S'éloigner de plus de 4,2 m coupe court (il le dit) ; monter en voiture, lui servir un verre, un véhicule qui le fait fuir aussi.
- **Entre eux** (`croiser`, `causer`) : deux flâneurs qui se croisent à moins de 1,9 m se saluent d'un signe de tête, ou s'arrêtent causer (une fois sur deux, deux causettes au plus à la fois) : tournés l'un vers l'autre, chacun parle à son tour avec ses gestes, des bribes en bulle si l'on est à moins de 10 m (`entreEux`). Certains passants du bourg tiennent quelque chose (tiré de leur clé) : une baguette sous le bras le matin, un sac de courses, un parapluie quand il neige ; un sur trois téléphone de temps en temps, l'appareil à l'oreille (une bribe si l'on est tout près : `telephone`).

## Comment

- `main.js` donne `gens(f)` : `f(personne, passant ou null, sorte, rang, objet du module)` pour tous ceux qui sont dehors et visibles. Sortes : `bourg` (les passants de `peupler`), `assis`, `habitant` (habitants.js `gens` : tous les quartiers qui passent par lui, les neufs compris), `chateau` (village.js, sauf les serveurs), `varennes` (quartier.js), `client` (devant sa boutique, hors le prospect qu'on sert), `coop`. Les visiteurs des portes ouvertes, les enfants de l'école, l'équipe de Solumatic, les prospects (restaurateurs.js : ils ont « Présenter nos vins ») n'y sont pas.
- Une `Fiche` par personne (`p.rc`, créée la première fois qu'elle est voisine) : sa clé stable (`bourg:3`, `odette`, `closbourg:4`), sa curiosité, sa voix, son prénom (un habitant : celui de textes.js `HABITANTS`, connu d'emblée ; les autres : tiré de `RENCONTRES.prenoms` d'après sa clé, son âge et son genre, dit à la fin de la première rencontre), ses minuteries, ce qu'il tient.
- Ce qu'il dit (`aborder`) : textes.js `RENCONTRES`. Un habitant dit d'abord ses mots à lui (`HABITANTS[id].dit`, puis la liste de ce qu'il fait : `g.act.dire`), les gens du château ceux de `VILLAGE` ; ensuite un sujet (`sujet`) : parmi les lignes de `sujets` dont les conditions sont vraies (`vrai` : heure, jour, messe, sortie de l'école, neige, givre, brume, Noël, missions gagnées, portes ouvertes à venir, véhicule dont on descend depuis moins de 45 s, chat ou cartons dans les bras, on courait, âge, lieu, connu, mode WTF), celle du plus fort poids, à peu de chose près le hasard, jamais celle qu'il a déjà abordée s'il en reste. Rien n'est redit tant qu'une liste a du neuf (`dits`, le temps de la page). `{vigneron}`, `{e}` (l'accord du joueur), `{E}` (celui de qui parle), `{n}` (jours d'ici Noël), `{nom}` ; le nom du domaine par `D` (outils.js). Un enfant et un touriste n'ont que leurs sujets, ce qu'on vient de faire et le temps qu'il fait.
- Le geste qui va avec une phrase (`gesteDe`) : d'après ses mots et sa ponctuation (rire, hausser les épaules, montrer, dire non, ouvrir les mains, hocher). anim.js `poseGens` les joue (`p.geste`, `p.gesteT` ; `GESTE`, `GESTE_D`), et ce qu'on tient (`p.tient`, `TIENT`).
- Il s'arrête par `p.aServir` (pieton.js : comme pour un verre servi ; habitants.js, village.js et quartier.js le respectent déjà) ; `w.bulle` tenu au-dessus de zéro : ni cri ni mot de son module pendant qu'on se parle ; `w.photo` remis à faux (un touriste ne sort pas son téléphone).
- Le regard : `p.oeil` (pieton.js), lu par anim.js quand `p.regard` est vide : les modules qui posent `regard` gardent la main.
- La mémoire : `tournee-generale-rencontres` dans le navigateur (`{ v: 1, g: { clé: nombre de rencontres } }`, relu et nettoyé) ; effacée par « recommencer de zéro » (sauvegarde.js `toutEffacer`) ; pas dans l'export de « Ma partie » ; rien d'écrit quand la sauvegarde est figée (`?fin`).
- Les bulles : hud.js `bulle(o, texte, durée, nom, moi)` ; nous les posons au-dessus de qui parle tant qu'elles durent (`parlent`). Hors de l'écran pendant une rencontre : le sous-titre le dit (`hud.dire`, avec son prénom).
- La voix : audio.js `babil(ton, syllabes, distance, question, vif)`.

## Légèreté

- Un tour d'horizon cinq fois par seconde (`scruter`) : un test de distance par personne dehors, les `VOISINS` (12) plus proches à moins de `PORTEE` (30 m) gardés triés (tableaux fixes). Seuls les `REGARDS` (6) premiers ont un regard, un salut, un écart, des réactions, à chaque image (`attention`) ; les six suivants ne servent qu'aux croisements entre eux (dans le tour d'horizon) ; au-delà, rien. Celui qui sort des voisins est relâché (`lacher` : plus de regard, d'écart, son objet caché).
- Aucune allocation par image : les fiches, les deux causettes et la rencontre sont des objets gardés ; les champs ajoutés à `Pieton` (`oeil`, `geste`, `gesteT`, `tient`, `rc`) et à `Passant` (`ex`, `ez`, `lent`) sont déclarés dans leurs constructeurs, ceux d'`Anim` (`wTient`, `tientQ`) aussi.
- Ce qu'on tient : trois géométries partagées, un maillage par porteur (un appel de dessin, sans ombre portée), créé quand il devient voisin, caché dès qu'il ne l'est plus.
- Les missions gagnées sont relues une fois par rencontre (`G` : sauvegarde.js les relit du navigateur à chaque lecture).
- Sur l'accueil et dedans (`enJeu` faux) : le centre du tour d'horizon est la caméra, personne ne réagit au joueur, ils se saluent et causent entre eux. Chez Solumatic, rien (main.js `bourg` s'arrête avant).
- Mesures : mesures.md.

## Branchements

- main.js : la création (après `verres`), `rencontres.maj(dtm, temps, ego)` dans `bourg`, juste après `verres.maj` (après tous ceux qu'elle anime : ses bulles et ses caps passent en dernier) ; `rencontres.chercher(libre)` avec les autres étiquettes, juste après « Servir un verre » ; `agir` : en tête (E : la première réponse) et à la fin (la manette) ; `toucher` : en tête ; `lireEntrees` : l'action `parler` ; `verres.chercher` : pas pendant une question ; `CL.rencontres`.
- controles.js (F : `parler`), habitants.js (`gens`), sauvegarde.js (`toutEffacer`), pieton.js, anim.js, hud.js, audio.js, textes.js (`RENCONTRES`), index.html (`.etiquette.bulle`, `.reponse`).

## Banc

`node scripts/essai.mjs rencontres [390x844|1280x720]` : le regard qui suit puis lâche, un passant sans curiosité, le salut et sa voix, l'écart sur le trottoir, une rencontre complète touchée du doigt (il s'arrête, se tourne, parle, se présente, repart, la mémoire écrite), la deuxième rencontre, dix rencontres sans rien redire, le contexte (neige et parapluies, givre, apéritif, messe, sortie de l'école, la tournée gagnée, le van dont on descend, le soir), une question (au doigt, E, F, sans réponse), la suite et la coupure, Odette, une causette et un simple salut, quatre bulles et deux étiquettes sans rien qui se couvre, la forme des bulles, les réactions (trottoir, frein, poubelle, saut), le mode WTF, un verre, le budget, loin, la nuit, le coût ; captures `rencontres-*` (les gestes et les objets de près). `DEFAUT=budget` et `DEFAUT=bulles` remettent un défaut : le banc le voit. `SANSVUES=1` : sans captures.

## Ce qui reste

Pas de chien promené en laisse. Les visiteurs des portes ouvertes et les enfants de l'école ne se parlent pas. La voix n'a jamais été écoutée par son auteur. Les yeux ne tournent pas (ils sont peints) : c'est la tête qui suit.

(27/12/2026, la passe d'ensemble) Un seul système parle à la fois : habitants.js ne dit plus son mot tout seul à celui que nous suivons (`p.rc.actif`) ; le salut en passant d'un habitant nommé est sûr (même le dos tourné, à moins de 2 m : il nous a entendu venir) et porte le plus souvent (trois fois sur quatre) ses mots à lui, ceux de ce qu'il fait (`HABITANTS[id][act.dire]`, sinon `dit` ; `f.iHab`), dans la bulle à son prénom. Les prénoms tirés au sort (`RENCONTRES.prenoms`) ne reprennent plus celui d'un habitant, d'un client, d'un prospect ni de l'équipe de Solumatic (vingt-trois changés).

(26/12/2026) `muet` : pendant un geste (livrer, atteler : `c.geste`) ou quand quelqu'un nous parle en sous-titres (`hud.parle`), plus aucune bulle de rencontres.js ; la conversation en cours s'arrête au début du geste (avant, le passant continuait la sienne à côté du client qui signait). Les causettes dans le passage d'un porteur se défont (`PASSAGE`, pieton.js).

(31/12/2026) Une mission n'est « derrière nous » que gagnée et dépassée dans la partie en cours (`c.faite(id)`, main.js : avant celle qui court, ou celle-ci à `dodo` ou `libre` ; le jeu libre : la tournée seule). `avantPortes` : les invitations parties, avant le jour de la fête ; `tablesPortes` : le matériel chargé ; `{jourJ}`, `{JourJ}` dans `ecrire` : le jour de la fête, même décalée (`c.portes()`). Banc `rencontres` : deux contrôles (la tournée rejouée, avant les portes ouvertes).
