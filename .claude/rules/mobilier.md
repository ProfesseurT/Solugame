---
paths:
  - "src/mobilier.js"
---

# `src/mobilier.js`

Les poteaux et les panneaux qu'on renverse en véhicule, et les services techniques qui les remettent (Teddy, 01/12/2026 : « tout ce qui est poteau ou panneau, tu les fais sauter quand on passe dessus en voiture, y'aura des mecs qui viendront les remplacer des fois »).

Le registre (`renversable(genre, x, z)` : ses géométries du décor par `userData.plage`, sa face dans l'atlas des enseignes, sa boîte, sa flaque de nuit, sa tache, les fils d'un poteau électrique ; `MOBILIER.liste`, `lieux.mobilier`) : 156 (38 panneaux, 39 lampadaires, 33 balises, 20 réverbères, 12 poteaux électriques, 5 bornes, 4 lanternes, 3 grands panneaux, 2 potelets ; monde.js, quartier.js, tunnel.js ; le panneau du parking du domaine `fixe`). `Mobilier` : `heurter(tr, genre, dt)` avant la physique du véhicule conduit (pas le vélo ni à pied ; une voiture, le van, le tracteur, l'enjambeur, le car, un camion), `heurterRemorque` ; renversé, ses triangles recopiés en un petit maillage (la même matière), les originaux cachés, sa boîte retirée ; il pivote sur son pied, voltige un peu, rebondit, se couche ; le véhicule secoué, un peu ralenti selon l'objet, jamais arrêté net ; le bruit, des éclats ; la lampe et sa flaque éteintes, les deux travées de fils d'un poteau électrique.

L'équipe : 1 à 2 heures de jeu après, aux heures des services techniques (du lundi au vendredi, de 7 h 30 à 18 h, pas les jours fériés), sinon le jour ouvré suivant ; regardé à moins de 150 m, la camionnette blanche garée hors de la vue et des routes, deux agents en gilet, le cône, la pièce emportée, une neuve relevée en 4,5 s, la camionnette repart hors de la vue ; loin, ou près sans qu'on regarde (une heure plus tard), remis sans équipe ; jamais sous le joueur ni sous un de ses véhicules ; les suivants à moins de 70 m enchaînés ; la camionnette se prend (`camionnettes`, `prendre` : ils finissent à pied).

Rien de plus dessiné tant que rien n'est renversé ; `heurter` 0,2 µs par image ; un couché 3 appels de dessin.

Textes : textes.js `TRAVAUX`. `CL.mobilier`.

La chute bute contre le décor (02/12/2026 ; `ou`, avant la chute : le décor fusionné autour du pied coupé par trois plans verticaux, `trianglesPres`, `decorVu`, le feuillage ne compte pas ; les boîtes, `boitesVues` : bâtiment ou tronc haut, voiture 1,45 m, autre 1 m ; les rangs de vigne, `rangsVus`) : dans l'ordre (`ECARTS`), couché par terre s'il y a la place, sinon à côté jusqu'à 100 degrés du choc, sinon appuyé contre l'obstacle, penché ; tout contre un mur, il reste debout et arrête le véhicule (`renverser` rend faux) ; une chute 0,39 ms en moyenne.

Ce que voient ceux qui roulent (`COUCHES` : la trace au sol de chaque poteau couché, segment et demi-largeur, refaite d'après son maillage, `majCouches`, `distCouche`) : les voitures de la départementale et du château, le car, la conduite assistée s'arrêtent devant, le contournent par l'autre file s'il y a la place et rien en face, sinon attendent la remise.

La sauvegarde (`instantane`, `reprendre`) : les poteaux couchés et le temps qui reste avant l'équipe ; celui qui tombait finit sa chute.

Les boîtes aux lettres et les poubelles (09/12/2026 ; Teddy : « les boites aux lettres ne se detruisent pas : il faut et poubelles aussi avec un effet de lettre ou detritus qui volent » ; qui les remet ? « Comme les poteaux ») : trois genres de plus (`GENRES` : `boite`, `poubelle`, `corbeille`), 25 en tout (10 boîtes aux lettres sur leur poteau de bois au bord de la route du château ; 8 poubelles à roulettes, 6 devant les maisons du bourg et 2 au nord de Solumatic ; 7 corbeilles de rue, 6 au quartier des Varennes et 1 à l'entrée de Solumatic), rangées après les 156 poteaux (`NOUVEAUX` : leurs numéros de sauvegarde n'ont pas bougé ; 181 au registre). Écartés : les conteneurs de tri et les bacs à quatre roues du supermarché, le compacteur, la benne de l'imprimerie (trop lourds pour basculer : ils seraient poussés, pas renversés), la boîte du pilier de Solumatic et celles du mur de la résidence (scellées), le cendrier de Romane (pas une poubelle ; solumatic.js lit sa place), ce qui est dedans.

- Leur porte, leur couvercle (`it.abattant(hx, hy, hz, ax, az, max, ...geos)` : un maillage à part sur sa charnière, `ouvrir`) s'ouvre au choc et bute à son ouverture la plus grande (`ouvertureMax`, qui regarde le sol) ; `battre` le fait rebondir.
- Chassées de côté (`lateral` : du côté où le véhicule les a prises ; de face, au hasard) : le véhicule ne leur roule pas dessus, on les voit voler. Lancée à plus de 5,5 m/s, une poubelle ou une corbeille s'envole en tournoyant autour de son milieu (`envol` ; le van à 9 m/s : 1,6 m de haut, 0,76 s, couchée à 2,6 m) ; une corbeille roule sur son flanc (`rouler`) ; la boîte aux lettres, plantée (`ancre`), casse au pied et se couche là.
- Ce qu'elles contiennent (`CONTENUS`, `jaillir`) : au choc, de 5 à 12 lettres (lettres, kraft, une ou deux publicités) ou de 6 à 15 détritus (papiers, papiers froissés, sac, épluchures, canettes) jaillissent selon la vitesse ; quand l'objet touche le sol, le reste se répand (`verser` : canettes, bouteille, trognon, un sac noir) ; une part reste par terre jusqu'à l'équipe (le dernier lancé toujours), le reste disparaît après 22 à 42 s. Les débris : particules.js `Debris` (`this.debris`), leur bruit au sol (une canette, du plastique) à moins de 30 m.
- Un vélo lancé à plus de 4,2 m/s (`V_VELO`) les renverse aussi (« Oups ! ») ; au pas, il bute.
- L'équipe (phase 30, `redresser`, `ramasser`) ne remplace rien : B pose le cône et ramasse ; A relève la poubelle, la roule jusqu'à sa place, la pose, ramasse ; une boîte aux lettres est relevée à deux sur son pied (porte refermée). Puis comme avant (phase 10).
- Sauvegarde : le couvercle (son angle, dans `ch`) et ce qui attend l'équipe (`deb`, sixième élément : `[nom, x, z, cap, roulis, couleur]`, `Debris.garder`, `poser`).
- Coût (banc `boites`, palier moyen) : au repos rien de plus (les trois instances de débris cachées) ; une poubelle renversée, 41 morceaux : 6 appels de dessin de plus, les débris 43 à 70 µs par image ; `heurter` 0,22 µs.

Banc : `boites`.

Lissage du 09/12/2026 : touché aussi par les rectangles au sol du véhicule (`emprise`, en plus de ses cercles : les roues arrière du tracteur, 2,76 m de large, débordent de ses cercles aux coins, une boîte aux lettres frôlée y entrait de 70 cm avant d'être touchée) ; poussé alors depuis l'axe du véhicule. Chassée de côté (`lateral`), elle part assez de côté pour que sa tête, couchée, finisse hors de la trace du véhicule (au-delà de sa demi-largeur et 35 cm, d'après la distance de son pied à l'axe ; banc `boites` : la boîte du tracteur, sa tête à 1,92 m de l'axe).

(12/12/2026) Les balises et panneaux de la coopérative (cooperative.js) : `it.rang` (indéfini pour les anciens ; 2 pour eux) ordonne le registre en trois tiers, les anciens, puis les boîtes aux lettres et poubelles (`NOUVEAUX`), puis la coopérative : 200 en tout, les leurs de 180 à 199, les numéros de sauvegarde d'avant n'ont pas bougé. `MOTEUR` compte aussi les machines de la coopérative (`etroit`, `vendangeuse`, `enjambeurC`, `elevateur`). Le tirage au sort (`this.r`) a bougé avec eux : la camionnette de l'équipe ne se gare plus au même endroit (banc `boites`, qui se détourne d'elle et rend une image pour que lod.js voie le changement).
