---
paths:
  - "src/souterrain.js"
  - "src/souterrain-plan.js"
  - "src/souterrain-decor.js"
  - "src/souterrain-vie.js"
  - "src/souterrain-travail.js"
  - "src/souterrain-cariste.js"
---

# Les Caves du domaine

Teddy, 27/12/2026 : « il y a un vrai souterrain ultra important qui permet de stocker les vins du domaine [...] Ce souterrain accueille aussi une grande salle des fêtes et des anciens parcours de trains de mine gardées pour faire de l'oenotourisme par des gens sur place. » Dans la falaise de la rive sud, derrière un grand portail du quai des Troglodytes (3 ; 355,1). Textes : `SOUTERRAIN` (textes.js) : les faits historiques des tableaux ont leurs sources en tête du bloc, rien d'autre ne s'y ajoute sans source ; les Caves sont une annexe du domaine, aucune règle des douanes n'y est inventée ; le personnage du joueur ne boit jamais.

## Les lieux de travail et le petit train (28/12/2026)

Teddy : « [la cave] manque d'endroits de travail. on y dépose des tonneaux pour de l'élevage, des palox de bouteille aussi, beaucoup beaucoup [...] il faut un bouton pour l'ouvrir [...] Le petit train est accessible tout le temps : on est sur du didactique [...] on ne peut pas y aller à pied, c'est séparé du reste. »

- **Le portail** : au bouton. Borne dehors (`POINTS.boutons.dehors`), boîtier dedans, « Ouvrir le portail » (à pied, au volant : `agirPorte`, 20 s pour démarrer) ; en conduite assistée vers l'autre côté, `telecommande` le presse. Il se referme tout seul, jamais sur quelqu'un (`passe`). Le défaut d'avant : main.js fige `matrixAutoUpdate` de toute la scène au démarrage, les vantaux tournaient sans que l'image bouge et l'on passait au travers. **Ce qui bouge dans la scène remet `matrixAutoUpdate = true`** (banc : `DEFAUT=fige`).
- **La rue des Tonneliers** (`rue`, z 420 à 466) part du sud du dépôt. À l'ouest le chai d'élevage (`futs` : rangs doubles sur trois hauteurs, foudres, jarres, ouillage, soutirage) ; à l'est, en miroir autour de x = 3, la cave des bouteilles (`tirage` : palox pleins, pupitres, tas sur lattes) ; au bout l'atelier (laveur de fûts, établi, mirage, étiquetage, palettes). Environ 600 fûts et 650 palox, en instances légères (`geoFut` 160 triangles, `geoFace` : la face seule, les culs de bouteilles sont un pan de texture).
- **Ceux qui y travaillent** (de 7 h à 20 h) : Germain, Solène, Odile, Yann, Agathe (`mains(t)` : leur geste, par `p.outil`), et Rachid au chariot : `Cariste` (souterrain-cariste.js), sur `Manoeuvre` de remorque.js. Il porte un palox de l'atelier au bout de la cave des bouteilles, le rapporte, attend qui est sur son chemin.
- **Le petit train** roule à toute heure. Dix arrêts (`ARRETS`, triés par abscisse) : la mer, la taille, la gabare, la carrière, l'habitat, le puits, la vendange, la fermentation, l'élevage, la bulle. Une scène est une niche du plan ; `scene()` lui donne son repère (+z vers la voie). Textes et sources en tête de `SOUTERRAIN` ; les gestes du vin sont à faire relire par un vigneron. Les deux grilles (`grilles`) s'ouvrent devant le train et arrêtent toujours les gens ; la gravure du puits se lit de la voiture (`galerie.lirePuits`).
- Le grain, les normales et l'occlusion des matières valent aussi pour `T.roche` (modeles.js, `CL_ROCHE`).
- Dessin, palier moyen : 26 à 56 appels par salle, 338 k triangles au plus (la rue). Banc `PART=cout` ; `VUES` : `rue`, `futs`, `tirage`, `atelier`, les niches, `grille` ; `DEFAUT=fige|grille`.

## Les fichiers

- `souterrain-plan.js` : des nombres seulement. `SALLES` (rectangle arrondi, disque ou ligne ; H sous la clé, Hn la naissance de la voûte, R sa montée), `PILIERS`, `LAMPES`, `PIECES`, `VOIE`, `SECRET`, `POINTS` (le contrat des missions 3 et 6), `TOUR`. **`creux(x, z)`** : la distance à la roche, positive dans le vide. Elle seule sert au maillage (`roche`), au sol (relief.js `etage`), à ce qui arrête (relief.js `creuser` : `permis`, `ramener`), à la caméra et au banc : ce qu'on voit et ce qui arrête sont une seule chose. Aucune boîte de collision pour les murs.
- `souterrain.js` : `construireSouterrain(K)` (monde.js : le portail, le sol, le réseau, la lumière) et la classe `Souterrain` (`jeu.souterrain`).
- `souterrain-decor.js` : `decorer(nom, g, S)`, une salle à la fois ; `COURBE` et `surVoie(s, o)`, la voie du petit train ; `train()`.
- `souterrain-vie.js` : ceux qui y sont, le train et son tour, la fête.
- `souterrain-travail.js` : les lieux de travail (`TRAVAIL`) et les scènes du train (`niches`) ; `souterrain-cariste.js` : le chariot et les grilles.

## Le contrat (ne pas déplacer)

`lieux.souterrain` : `approche`, `stock`, `sortie`, `palox` et `paloxNeufs` (six places chacun), `chariot`, `gardien`. `jeu.souterrain` : `dedans(x, z, y)`, `ouvrir(s)`, `montrerPalox(n, nus)`, `montrerNeufs(n)`, `obstacles` (la caméra passe devant), `mur(x0, z0, x1, z1, h)`. Le tour du dépôt est à sens unique autour de l'îlot : le tracteur attelé en ressort sans manœuvre ; `rond`, l'évasement au bout de la galerie, est là pour lui.

## Deux étages

Sol des galeries `YS` = 4,445 ; `HAUT` = 12 : au-dessus, on est sur la colline. Une boîte du dedans porte `sous = HAUT` ; celles de la colline (arbres) reçoivent `sur = HAUT`. `SOLS` : ce qui est plus haut que le sol (la scène, ses marches, le quai de bois).

## Dessin

Une salle est bâtie par image en approchant (moins de 60 m ; toutes d'un coup si l'on y est ou à moins de 16 m : qui longe le quai au loin ne les charge pas) : treize groupes (`BLOCS`), `VUES` dit lesquels on voit de chaque salle. Au fond, portail refermé, l'extérieur quitte la scène (`isoler`) ; dehors, le groupe est caché. `userData.toujours` : un enfant du groupe que `VUES` ne cache pas (les gens, le train) ; `userData.bouge` : sa matrice reste vivante. `jeu.dedans` reste faux : on conduit dedans.

Lumière : `LAMPES` et `PIECES` (avec la pénombre de chaque pièce) écrites en GLSL par `glsl(boites)`, posées par modeles.js `definirInterieur` (`b.sommet`). **Tout se calcule au shader de sommets** : une boucle sur une petite texture de nombres (`tCaves`, `table()` : les lampes de chaque pièce à la suite ; posée dans `ShaderLib.lambert.uniforms`), trois varyings (`cl_vE` la lumière reçue et la part du dedans, `cl_vD` sa direction, `cl_vF` la pénombre) ; le pixel n'a qu'un produit scalaire et la lampe du téléphone. **Ne jamais remettre de calcul de lampe au pixel** : ce code est dans chaque programme du jeu, la carte graphique mettait des minutes à le compiler. Une lampe de plus est une ligne de `LAMPES`. `UNI.uLampes`, partie entière : 1 l'éclairage, 2 la chandelle du trésor, 4 la lampe du téléphone ; partie décimale : la fête. Matière `T.roche` (44) : coups de pic, bancs de pierre, humidité, salpêtre, chaque motif fondu dans sa moyenne sous deux pixels. L'étalonnage est celui du dedans (main.js `abriMeteo`).

Caméra : camera.js `abri` (partagée avec le chai) : celle de dehors, mais elle recule tant que `libre()` (la roche, les grands meubles) le permet et reste sous la voûte. `S.vue` : un plan à elle (le petit train).

## La vie

De 7 h à 20 h le gardien et la caviste ; à toute heure la gare : accueil, guide, conducteur, visiteurs. Le vendredi et le samedi, de 19 h à 23 h 30 (`cavesFete`), la fête : danseurs au battement de la sono, attablés, bar, lumières. Un personnage est fabriqué en plusieurs images, à la demande.

Le petit train : « Monter dans le petit train », sur le quai de bois. À bord, une étape sans fin de gestes.js (ni étiquette ni sauvegarde). 2,8 m/s, au pas devant les tableaux (`ARRETS`), doigt posé ou flèche : plus vite ; Échap : on redescend. Caméra : trois plans posés (`PLANS`), sinon au-dessus de la voie, le regard glissant vers chaque tableau. À vide, il fait son tour tout seul et attend qui est sur la voie. Succès `caves`.

La branche `T.roche` n'est que dans le programme de `MAT_ROCHE` (la roche des salles) : une pièce de décor prend `T.pierre`, jamais `T.roche`.

Les boîtes du coteau ne comptent que là-haut (`sur = HAUT`) au-delà du pied de la falaise **à cet endroit** (`zLevee(x) + frontS(x) + 3`). (Le seuil fixe pris au portail attrapait les façades de l'est, la falaise étant courbe : elles n'arrêtaient plus personne, entré ou non. Banc `PART=facades` : avant d'entrer, puis après chaque sortie ; `DEFAUT=facade`, `etat`.)

## La salle des fêtes

`salleDesFetes` : la scène et ses instruments, la piste (damier et étoile), deux grandes tables, sept tables rondes (`RONDES`), le comptoir éclairé, six rubans de tissu sous la voûte, fanions, tapisseries. Lampes du genre `fete` : la voûte prise par en dessous, une couleur par pile. `VieSouterrain.bal` : huit faisceaux et les éclats de la boule à facettes, un seul maillage additif de la matière de piste.js (`matBal`), rien hors de la fête.

## L'élevage en bouteille

(Teddy, 27/12/2026 : « tu expliques bien que les bouteilles sont en élevage [...] à toi d'être pédagogues ») Le panneau (`TX.elevage`, case `elevage-0` de la planche) sur le chemin de qui entre au dépôt ; Basile et la caviste le racontent ; trois coins : les rouges (bandeau lie de vin), les blancs (paille), le crémant sur lattes. Deux chiffres seulement, leurs sources en tête de `SOUTERRAIN` (textes.js) ; jamais d'hygrométrie chiffrée.

Les lampes (`UNI.uLampes`) appartiennent aussi à la maison et à Solumatic, et suivent l'heure : au fond, on note ce qu'un autre module y écrit et c'est cette valeur qu'on rend en sortant (`DEFAUT=lampes`, `perime`).

## Le démarrage, mesuré jusqu'au premier dessin

« Prêt » ne suffit pas : la carte graphique finit ses programmes aux premières images (`gl.readPixels` l'attend ; elle glisse parfois à la soixantième). Chrome neuf, chaque shader rendu unique, machine chargée, donc des ordres de grandeur. Ordinateur, palier haut, premier dessin : main 31 et 39 s ; lampes au sommet 36 et 43 s ; en une boucle au pixel 65 puis 136 s selon le contenu (une mesure chacune) ; dépliées une à une, pas prêt après trois minutes. Version finale contre main (27/12/2026, six passages entrelacés, machine partagée : très bruité), prêt + premier dessin + 60 pas : téléphone 29,6 s contre 26,9 ; ordinateur au palier haut 50,6 contre 39,6. `temoin()` (souterrain-decor.js) : la matière à texture des Caves naît au démarrage, sinon 2 à 4 s de gel à froid sur le quai. Créée ne suffit pas : un programme ne se finit qu'à son premier dessin ; le témoin est donc dessiné quelques images derrière l'accueil, sous la terre, puis retiré (premier arrêt au portail, au téléphone et à cache vide : 10,1 et 10,4 s avant, 2,0 et 2,7 après ; main 0,1 à 0,3).

## Banc

`node scripts/essai.mjs souterrain 1280x720` ; `PART=demarrage` (à froid, au format téléphone), `pied`, `facades`, `vehicules`, `train`, `quete` se lancent ensemble ; `VUES=toutes HEURES=jour,fete,nuit` : des captures seules ; `DEFAUT=depliee|facade|etat|mur|roche|dehors|dessus|camera|ordre|garde`.

## Les livraisons (28/12/2026)

Teddy : « plus de passage professionnel, avec des tracteurs qui amènent et qui retirent des bouteilles, tonneaux et tout ». `souterrain-livraisons.js`, classe `Livraisons` (`S.vie.livraisons`) : deux tracteurs vignerons et leur remorque se relaient de 7 h à 19 h 30, quatre voyages en boucle (palox apportés, repris ; fûts apportés, repris). Arrivée par l'ouest du quai, attente sur le gravier, le portail ouvert devant eux, le tour du dépôt, le quai de chargement (`QX`, `QZ`, entre deux piliers : 25 cm à l'est et la roche est frôlée) ; Moussa et le chariot vert (`Navette` de remorque.js) déchargent ou chargent ; départ vers l'est. Entre les Caves et le domaine seulement : aucune règle des douanes n'y est inventée.
- Une remorque à la fois dans la galerie d'entrée. `genant()` : le véhicule du joueur dans les Caves ou devant le portail, ils lui laissent la place. `bloque()` : quelqu'un devant, ils s'arrêtent.
- **Garé au quai, un tracteur est un meuble** (deux boîtes) ; en route, c'est un véhicule à qui la conduite assistée cède (`autos`). L'inverse l'arrêtait net dans les missions 3 et 6.
- Le tour (`TOUR`, `XE` = 11,2) est serré contre l'îlot : attelé, le tracteur du joueur sort de l'angle sud-est 1,6 m plus large que son tracé. Toucher à `TOUR`, `XE`, `QX` ou `QZ` : bancs `livraisons-caves`, `habillage`, `embouteillage`.
- Sur le quai, `voieQ` serre à droite et s'écarte des poteaux (x = 35, x = 52) : on s'y croise.
- Bancs : `livraisons-caves` (`DEFAUT=aveugle|etroit`) ; `S.vie.sansLivraisons` les coupe pour un banc qui compare un état au repos.

## La roche, reprise (28/12/2026)

La branche `CL_ROCHE` (modeles.js) : au sol, terre battue, éclats, graviers, fissures, flaques, traces de pneus dans la galerie et la rue ; aux murs, bancs et fronts de taille, saignées, coups de pic en éventail, écaillures, silex, veines de rouille, humidité, algue près des lampes, salpêtre, suie. Le brillant est à elle (`cl_mou`, lu par `glsl().pixel` de souterrain-plan.js : l'éclat des lampes) : avec `cl_brille`, les flaques reflétaient le ciel, blanches sous terre.

Au pied du pont, une remorque qui repart vers l'est attend (quinze secondes au plus) que le véhicule du joueur soit passé : banc `rivesud`.

## Ombres, vernis, miroir, air (29/12/2026)

- L'ombre des lampes, sur ordinateur : la carte d'ombre du soleil sert aux Caves quand on y est (main.js `placerLumiere`, `DCAVE` ; `uLampes`, bit 8). La lumière est presque d'aplomb et basse (3,5 m) : plus penchée, son plan de coupe remonte de plusieurs mètres à l'autre bout de la salle, et les tentures jettent de grandes taches noires. Tout meuble ajouté à un bloc porte et reçoit l'ombre tout seul.
- La piste de la salle des fêtes : un maillage à part (`MAT_CIRE`), reflété par un second `Miroir` (rendu.md), sur ordinateur dès le palier haut.
- Les faisceaux et les poussières : faisceaux.md. `temoin(leger)` compile les matières neuves derrière l'accueil.

(29/12/2026) `roche('entree')` laisse ouvert le bout du portail (aucun pan de mur en z < ZF + 0,3 qui regarde vers le fond) : une paroi y bouchait la sortie, vue de dedans seulement. Contrôle : banc `souterrain`, PART=facades.

(30/12/2026) Les coups de pic (modeles.js, `T.roche`) : leur finesse se mesure à l'écran sur le motif lui-même (`pf`, dérivée de `vv`, que le bruit resserre), pas sur la taille du pixel seule ; sinon l'entaille, plus fine qu'un pixel, sème un pointillé sur les murs à quelques mètres.

(31/12/2026) Les salles (`TRANCHES`) sont aussi dans la table `tCaves` (rangées 2 à 4 : bornes, lampes, fond) : écrites en tests dans le shader de sommets, elles coûtaient 0,3 s de compilation à chaque programme du jeu, 0,7 à ceux des personnages. Les matières des Caves ne sont plus préparées avant « Jouer » : main.js `preparerCaves` le fait après, derrière l'accueil, ou une toutes les 2 s dès qu'on descend au sud (z > 120) si la partie est déjà lancée. `temoins` : créés par `Souterrain`, hors de la scène.
