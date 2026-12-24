---
paths:
  - "src/services.js"
  - "src/services-vie.js"
---

# `src/services.js`, `src/services-vie.js`

Le quartier du Stade : les lieux qui manquaient à la commune (Teddy, 26/12/2026 : « tu rajoutes des endroits qui n'existent pas encore et qui sont indispensables pour une ville [...] il faut que ça soit réaliste et pertinent et il faut garder toutes les animations déjà existantes (lampadaire toussa) »). Au sud du bourg, derrière les grandes vignes (x de 3 à 134, z de 112 à 170 ; à plat, y = 0, sauf le château d'eau). Des noms inventés (`NOMS`), aucune marque réelle (le carburant « Ligéra », la banque « Caisse du Val », le garage « Bellanger »), aucun prix, aucun chiffre, aucune date, aucun numéro. Pas de gendarmerie.

## Où (`PLAN_S`)

- **La rue des Vendangeurs** (l'axe x = 47,35) : elle part de la départementale par **le goulet**, entre les deux premières maisons du sud du bourg (de x = 45 à 49,5 : 3,9 m de vieille chaussée, une rigole pavée au milieu ; le mur de clôture qui reliait ces deux maisons est retiré, monde.js : la seule chose démolie), s'évase (z de 29 à 33), descend entre les deux parcelles (5,6 m d'enrobé, un trottoir de 2 m à l'ouest, quatre lampadaires, deux bancs, deux corbeilles ; à l'est quatre arbres dans l'alignement du vieux chêne du monde, en (52, 70) ; une lisse de châtaignier au bord des vignes) jusqu'à l'avenue. Sur le trottoir de la départementale, un panneau de direction à deux faces.
- **L'avenue du Stade** (z = 138, de x = 3 à 98,5 ; 6,2 m, deux trottoirs) et sa **raquette** (un octogone de 6,6 m en (104, 138), un tilleul au milieu) ; un carré de gravier pour deux voitures au sud.
- Au nord de l'avenue, d'ouest en est :
  - **la station Ligéra et le garage Bellanger** (x de 5 à 42,5) : le bâtiment à toit plat (la travée ouverte de l'atelier, ses murs posés à part : on y entre ; le pont à deux colonnes, l'établi, la servante, les pneus ; la travée fermée ; la boutique), l'auvent (12,8 x 12,2 m, neuf plafonniers), deux îlots de deux pompes (écrans éteints), le totem au coin de l'avenue, le gonflage, le casier de gaz ; un passage à sens unique dans le réseau (on entre par la rue, on sort sur l'avenue ; `cout: 3` : jamais un raccourci) ;
  - **la place du Marché** (x de 51,65 à 87) : la pharmacie des Vignes (la croix verte en potence, au coin de la rue), la maison de santé (toit plat, bardage, auvent, plaque des praticiens), l'agence postale (une maison de tuffeau à étage ; la boîte jaune scellée ; le distributeur de billets dans le mur) ; huit places en bataille ouvertes sur l'avenue, sept potelets, trois arbres, quatre bancs, trois candélabres, un range-vélos ;
  - **la salle des fêtes** (x de 92 à 106) : un pignon de tuffeau, trois hautes portes, deux lanternes, le panneau d'affichage (vide).
- Au sud, d'ouest en est :
  - **le cimetière** (x de 3,5 à 21,5, z de 146,4 à 169,4) : le mur de moellons (1,7 m), le portail ouvert, deux allées en croix, vingt-huit tombes (ni nom ni date), la croix, deux cyprès, le robinet et ses arrosoirs ;
  - **le centre de secours** (x de 24,5 à 40,5) : la remise (trois portes rouges), la tour de séchage (13,5 m), l'aire de béton, le mât et son drapeau ; **le camion** devant la porte du milieu est un camion garé comme les autres (`lieux.camions`, monde.js : `CAMIONS`) : « Prendre le camion », sa jumelle porte la même caisse rouge (`charge`) ; pas de sirène, pas d'intervention ;
  - **le stade municipal** : les vestiaires et la buvette (x de 46,5 à 53,1), deux rangs de gradins, le portique d'entrée, le terrain (34 x 21 m : `PLAN_S.terrain` ; la matière du feuillage, pas celle de l'herbe, dont le shader sème des taupinières), les buts et leurs filets (des fils), la main courante (1,05 m, on l'enjambe), quatre mâts de 13 m, deux abris de touche, le tableau d'affichage (éteint).
- **Le château d'eau** (124, 152), sur la butte à l'est de la raquette : une trentaine de mètres, un maillage à lui toujours dessiné (un repère : on le voit de la départementale, à l'ouest du domaine), sa clôture, son local, le sentier de gravier posé sur le terrain depuis la raquette.

## Construction (`construireServices(K)`)

Sur le modèle de hameaux.js (monde.js l'appelle juste après ; son tirage au sort `hasard(261226)` : celui du monde ne bouge pas, vérifié par l'empreinte des 200 premiers meubles). `batiment(o)` : un volume dans son repère (façade vers +z), toit plat (acrotère) ou à pans, ses ouvertures par face (`v` vitrine, `p` porte vitrée, `f` fenêtre, `g` porte sectionnelle, `P` porte pleine) ; `poser` le pose (boîte haute, mini-carte, fiche dans `lieux.maisons` : `F(u, e, face)` donne un point de sa façade). Tout est sur des dalles (`sole` : relief.js `dalle`, `SANS_HERBE`, et la nature du sol dans relief.js `SOLS_S`, lue par `chaussee`). Trois zones (`ZONES` : la rue, le nord, le sud), chacune un groupe de près (décor qui porte son ombre, détails, sols, fils) et une silhouette de loin (lod.js) ; le château d'eau à part.

Rend `{ lieux, reseau, groupes }` ; `lieux` (devient `lieux.services`) : `maisons` (sept : station, pharmacie, sante, poste, salle, secours, vestiaires), `garees` (quatorze voitures : main.js, après celles des hameaux, g25 à g38), `flaques` (monde.js `flaquesNuit`), `mobilier`, `camion`, `eau`, `plan`, `vie` (les points utiles : croix, pompe, capot, stade, cimetiere, secours...), `vitrines`, `quartier`, `entrainement`, **`reperes`** : `[{ id, nom, genre, x, z }]` pour l'appli de navigation (quatorze : les deux rues, la place, chaque lieu, le distributeur ; genre `rue`, `service`, `sante`, `sport` ou `lieu` ; x, z : devant l'entrée, un point dégagé). `reseau` : la rue (elle quitte la départementale en biais, d'un côté ou de l'autre, par deux nœuds ajoutés à sa ligne dans monde.js, x = 44,35 et 50,35 : à angle droit, le tracteur coupait le coin et faisait demi-tour dans le goulet), l'avenue, le passage de la station.

## Les comportements de base (la liste cochée)

- Lampadaires (11) et candélabres (4) : la lampe (`T.lampe`), leur flaque la nuit (`flaques`), renversables ; l'auvent, le totem, la travée de l'atelier, le distributeur et les lanternes de la salle ont aussi leur flaque (sans meuble).
- Ce qu'on renverse (mobilier.js, **rang 7**, au bout du registre : 46 objets) : 11 lampadaires, 4 candélabres (`reverbere`), 7 potelets, 7 corbeilles, 8 poubelles, 8 panneaux (directions, plaques des rues, cédez-le-passage, voie sans issue, stationnement), 1 boîte aux lettres. Restent fixes : le totem, la boîte jaune de la poste, les pompes, les mâts du stade, le tableau d'affichage.
- On enjambe (`h`) : les bancs, les îlots des pompes, la lisse des vignes, la main courante, les tombes, les gradins, les massifs. Arrêtent : les bâtiments (`haut`), le mur du cimetière, les haies, la clôture du château d'eau.
- Vitrines et horaires (outils.js `HORAIRES`, `JOURS` : `pharmacie` de 9 h à 19 h 30 sauf le dimanche et les fériés, `sante` de 8 h 30 à 18 h 30 et `poste` de 9 h à 17 h du lundi au vendredi, `station` de 7 h à 20 h tous les jours) : ouvert, l'intérieur peint éclairé (`texInterieurs` : une image, quatre cases ; une plaque devant la vitre, par lieu) ; fermé, le rideau baissé. Les enseignes de la pharmacie, de la station et le totem sont lumineuses (atlas : `lumineux`).
- Voitures garées qu'on prend : quatorze ; le camion des pompiers.
- Ceux qui y vivent : un quartier de plus pour habitants.js (`lieux.quartier` : une soixantaine de points, quinze habitants nommés, six flâneurs, dix joueurs, six moineaux) : Hélène la pharmacienne, le docteur Aubin, Huguette, Nadine la guichetière (elle relève la boîte jaune), Thierry (le distributeur), monsieur Bellanger et Enzo (le capot, les cartons de pièces), Lucas le pompiste, Sandrine à la pompe, l'adjudant Morvan et Lisa (l'aire, le camion), Suzanne et Firmin au cimetière, le coach et Josiane au stade. Ils s'écartent des véhicules, saluent, disent un mot (textes.js `HABITANTS`), on leur sert un verre ; la nuit, personne.

## Ce qui vit en plus (`Services`, services-vie.js)

`servicesVie.maj(dt, VILLAGE_C)` (main.js, après les habitants). À plus de 260 m, rien n'est calculé ni dessiné, sauf le feu.
- Les vitrines et les rideaux, quand la minute change.
- La croix de la pharmacie : allumée aux heures d'ouverture, vingt-quatre temps d'une demi-seconde (pleine, éteinte, le cœur, les branches).
- Les projecteurs du stade : les soirs d'entraînement (mardi, jeudi, vendredi, hors fériés), de 17 h 45 à 20 h ; les glaces des herses, une nappe additive sur l'herbe.
- L'entraînement : les joueurs sont des flâneurs du quartier (`ballon`, `allure`, `j` : habitants.js les accepte depuis ce lot), six adultes le soir (de 18 h à 19 h 40), quatre enfants le mercredi et le samedi (de 14 h 30 à 16 h) ; cinq fois par seconde le plus proche du ballon y court, tire vers un autre ; le filet retient le ballon ; immobile quatre secondes, il est remis en jeu (au banc, un ballon au fond du but arrêtait tout). À pied, on tire dans le ballon en marchant dessus.
- Le feu rouge du château d'eau : la nuit, il clignote.

## Branchements

monde.js (l'import, l'appel après les hameaux avec `camions: CAMIONS`, le mur retiré, les deux nœuds de la départementale, `flaquesNuit`, `lieux.services`, le réseau) ; relief.js (`SOLS_S`, `chausseeS`, une ligne dans `chaussee`) ; main.js (les voitures garées, `servicesVie`, `CL.servicesVie`) ; habitants.js (le quartier de plus ; un flâneur peut avoir `look`, `allure`, `id`, `j`) ; outils.js (`HORAIRES`, `JOURS`) ; textes.js (`HABITANTS` : quinze prénoms, `joueur`). `reserve` (relief.js) n'est pas touché : rien du monde n'est tiré au sort dans cette zone (deux balles de foin et quatre arbres des collines sont à plus de 20 m du château d'eau).

## Légèreté, mesures

Palier haut, 1280 x 720, un jeudi à 10 h par beau temps, `CL.bench(90)`, la page d'avant puis celle d'après (`COUT=1 HTML=... node scripts/essai.mjs services`) ; appels de dessin, triangles ombres comprises : la place du Marché 281 → 328, 976 → 1 098 k ; devant la station 130 → 177, 338 → 477 k ; le stade 89 → 141, 266 → 388 k ; la rue 112 → 178, 310 → 444 k ; la départementale devant le goulet 121 → 179, 330 → 443 k ; la place du bourg 183 → 222, 837 → 906 k (les voitures garées jusqu'à 190 m, les habitants créés à moins de 218 m du quartier). Les temps par image se confondent avec le bruit de la machine (6 à 10 ms avant comme après).

## Banc

`node scripts/essai.mjs services 1280x720` (avant `noel`) : sept bâtiments fermés, à plat ; le registre (l'empreinte des 200 premiers, les 46 du rang 7 après tous les rangs plus petits, posés au sol) ; rien sur les chaussées, la nature du sol ; le réseau (350 trajets d'avant de même longueur, la station jamais un raccourci, jamais à contresens) ; à pied (ce qui arrête, ce qu'on enjambe) ; la caméra (le goulet, la travée de l'atelier) ; les quatorze voitures, l'une prise ; les quatorze repères ; les heures (jeudi 11 h, 22 h, samedi, dimanche ; la croix, le feu, les projecteurs) ; les lampes ; de loin ; la vie (un jeudi matin, une heure accélérée sans personne dans un mur, la nuit, l'entraînement et son ballon, les petits, tirer dans le ballon, la guichetière) ; le coût ; en conduite assistée le van (la départementale, la raquette, la pompe, retour, le cimetière depuis l'est) et le tracteur par le goulet, sans choc ; le camion des pompiers pris ; une corbeille et un lampadaire renversés, gardés, remis ; captures `services-*` de jour, au crépuscule, de nuit. `VUES=... HEURES=...` : des captures seules ; `COUT=1` : le coût seul ; le décor du quartier coupé à 0,5 et 1,2 m, comparé aux boîtes (comme `lissage-peripherie`, qui ne lit pas ces maillages). Défauts remis le 26/12/2026 : `DEFAUT=potelet` (une boîte au milieu de la rue : le contrôle des chaussées échoue, et les six trajets en conduite assistée comptent leurs chocs), `DEFAUT=tour` (la tour des pompiers sans sa boîte : le décor à hauteur du corps échoue, 91 cellules).

## Ce qui reste

Les fenêtres de l'étage de la poste ne s'allument pas pièce par pièce (une seule, toujours) ; pas de fumée de cheminée ni de décor de Noël dans ce quartier ; pas de cycliste ; les joueurs ne sont éclairés que par la nappe au sol (pas de vraie lampe) ; la buvette reste fermée (son volet) ; la salle des fêtes n'a pas de vie propre.
(27/12/2026) La vigne de l'est de la rue des Vendangeurs est devenue le Clos du Bourg (clos.js) : la lisse de châtaignier de ce côté est retirée, la bordure ouverte à la rue du Pressoir (z de 54,6 à 67).
