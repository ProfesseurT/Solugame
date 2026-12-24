---
paths:
  - "src/habitants.js"
---

# `src/habitants.js`

Les habitants des nouveaux quartiers (Teddy, 24/12/2026 : « améliore l'environnement, ajoute tous les détails qui peuvent compter dans le jeu et rends-le légendaire »). Le Vieux Bourg (vieuxbourg.js), les Caves-Blanches et le Clos des Varennes (hameaux.js) étaient bâtis mais vides (JOURNAL, 23/12/2026).

## Qui vit où, et quand

Des prénoms inventés, des heures inventées (la messe du dimanche : de 10 h 05 à 11 h 40). Les jours : outils.js `jourSemaine` (0 dimanche), `ferie`, `vacances`.

- **Le Vieux Bourg** : Odette (aînée, sa canne) sur le banc du mail, de 10 h à midi en semaine et de 14 h 30 à 16 h 45 ; Jeanne balaie son seuil (la maison à pans de bois) de 8 h à 9 h 20, va mettre un cierge à l'église vers 9 h 40 les jours ouvrés, cause avec Marcel sous les tilleuls de 15 h à 17 h ; Marcel sur l'autre banc de 10 h 30 à midi ; le père Anselme, du presbytère à la porte de la sacristie par la venelle des Chantres, la placette, la ruelle du Clos et le jardin du chevet (8 h 10 à 11 h 45, 17 h à 18 h 20), son bréviaire dans la cour du Cloître de 14 h 15 à 15 h 30 (cent pas dans un sens, cent dans l'autre) ; le facteur (du lundi au samedi, 9 h 40) : il arrive par le passage de la mairie et fait les trois boîtes aux lettres de la cour ; le dimanche, Odette, Jeanne et Marcel vont à la messe par le passage de la mairie et le portail de l'église, le curé à la sacristie dès 9 h 15, pas de facteur ; quatre voisins flânent (la ruelle du Clos, la venelle du Chevet, la cour) ; sept moineaux sur le mail ; un chat de gouttière assis sur le mur du clos le jour, sur le muret du jardin du chevet de 17 h à 23 h (il suit des yeux, il file si l'on vient à moins de 1,9 m).
- **Les Caves-Blanches** : Gaston rentre du bois (du bûcher à la porte de la longère, de 8 h 30 à 10 h : il entre le poser), roule une barrique d'une cave à l'autre dans la cour des caves (10 h 20 à midi, 14 h à 16 h 30 : il la pousse, la laisse, en fait le tour, la ramène) ; Marthe (aînée) au puits à 9 h 15, sur le banc de pierre de la longère (10 h 15 à midi, 14 h 15 à 17 h 50), au courrier à midi ; Lucien entre la charrette et la porte de la grange, une botte de paille dans les bras (8 h à 9 h 45, 14 h 30 à 16 h 20), au courrier à 11 h 15 ; la causette devant la longère de 16 h 45 à 17 h 50 (Lucien vient par le bas-côté) ; le dimanche, pas de bois ni de barrique, Gaston cause avec Marthe ; deux voisins sur le bas-côté ; le chien de la ferme couché près de la porte de 7 h 30 à 19 h (il lève la tête, remue la queue, aboie une fois) ; six moineaux dans la paille.
- **Le Clos des Varennes** : Sylvie sort ses poubelles le mardi (le sac jaune) et le vendredi (le gris), de 7 h 15 à 7 h 55, balaie devant chez elle le samedi ; Karim charge la voiture du parking de l'entrée le samedi de 9 h à 10 h 20 (des cartons, du portillon au coffre) ; Colette (aînée) va au courrier à l'armoire des boîtes aux lettres (10 h 50, jours ouvrés), s'assoit sur le banc de la raquette (14 h 45 à 16 h 30) ; Patrick balaie devant son portillon les matins ouvrés, astique sa voiture le week-end (10 h 15 à 11 h 45) ; Sylvie et Patrick causent au bout de la rue de 17 h 45 à 18 h 30 ; Théo (8 ans) saute sur le trampoline le mercredi, le week-end et pendant les vacances (10 h à midi, 14 h 30 à 16 h 30) ; deux voisins dans la rue ; cinq moineaux à l'entrée. L'enfant à vélo est un cycliste de velos.js (le douzième, le chemin `clos` : l'impasse et sa raquette ; `ecole: true` : le mercredi, le week-end, les vacances, après 16 h 40 un jour d'école).
- La voiture qu'on charge ou qu'on astique a été prise par le joueur : on ne fait pas semblant (`garee`), on dit `sansVoiture`.
- La nuit, tout le monde est rentré ; ni chien, ni moineaux, ni barrique.

## Comment

- `quartiers(L)` : pour chaque quartier, son centre et son rayon, ses nœuds `N` (des points dégagés, d'après `lieux.vieuxBourg`, `lieux.hameaux.coteau` : `facade`, et `lieux.hameaux.clos.vie` : le portillon, la boîte aux lettres, le bac, le trampoline de chaque lot), ses arêtes `A`, ses habitants (`chez` : le nœud du seuil, où l'on paraît et où l'on rentre ; `look` : la tenue et l'apparence, main.js `unPassant` ; `prog` : le programme, la première ligne qui convient à l'heure et au jour), ses `flaneurs` (une zone, des heures), ses `oiseaux`, son `chat`, son `chien`, sa `barrique`.
- Une ligne de programme : `{ de, a, j(jourSemaine, jour), ou, pose, ... }`. Les poses : `debout`, `assis` (`banc` : [x, z, cap]), `balai`, `frotte`, `cause` (`avec`), `courrier`, `dedans` (il entre : l'église, la sacristie ; caché jusqu'à la fin), `navette` (entre `ou` et `vers` ; `porte` : ce qu'on porte, de `vers` à `ou`, ou l'inverse avec `aller` ; `entre` : on rentre le poser), `lit` (la navette, un livre à la main), `barrique`, `trampoline`, `tournee` (`arrets`).
- La marche : `Habitant` est un `Passant` (pieton.js) dont la cible est le prochain nœud de sa route (`chemin` : Dijkstra sur le réseau du quartier) : il s'écarte des véhicules, crie, s'aplatit en mode WTF comme les passants du bourg (main.js `passantVit`), avec les vraies collisions. Rien n'est posé sur le `Pieton` qui ne soit déjà déclaré dans son constructeur (l'état est dans l'objet `g` de habitants.js).
- On ne sort pas de chez soi sous les yeux du joueur (`vu`), sauf après vingt secondes d'attente ; on finit ce qu'on a dans les mains avant de changer d'occupation ; un verre servi arrête tout (verres.js : `candidats`, debout ou assis).
- Ce qu'on dit : textes.js `HABITANTS` (`nom`, `dit` par défaut, puis une liste par clé `dire` du programme) ; la bulle commence par le prénom.
- Les bêtes : les moineaux (le modèle et la logique de parvis.js, une instance par quartier), le chat et le chien (des maillages fixes : un corps, une tête qui tourne, la queue du chien), sans os.
- Les fenêtres (`Fenetres`) : vieuxbourg.js et hameaux.js notent leurs fenêtres éteintes (`lieux.*.fenetres` : place, cap, taille, maison) ; chacune reçoit une plaque claire (une instance, sa teinte), réduite à rien tant que la pièce est éteinte ; ses heures tirées une fois (allumée entre 17 h 15 et 20 h 30, les pièces d'une maison dans la même demi-heure ; éteinte entre 21 h 15 et minuit et demi ; une sur six se rallume vers 6 h 30 ; trois sur dix jamais). Les fenêtres déjà allumées du décor (`ALLUMEE`) n'ont pas bougé. Les volets et le linge : pas faits.

## Légèreté

- Rien n'est créé avant qu'on approche d'un quartier (à moins de son rayon plus 140 m) : alors un personnage par image, puis les bêtes ; au-delà, tout est caché et rien n'est calculé (un test de distance par quartier).
- Un habitant à plus de 150 m de la caméra est posé d'un coup là où son heure le veut (`poserSelon`), comme au réveil et au retour dans le quartier ; de 60 à 150 m, une image sur trois.
- Les fenêtres : une instance par quartier, visible seulement quand une pièce est allumée et qu'on est à moins de 320 m ; mises à jour deux fois par seconde, la matrice d'une fenêtre ne part que quand elle change.
- Son propre tirage au sort (`hasard(241226)`, `hasard(51227)` pour les fenêtres) : celui du monde ne bouge pas.
- Mesures : mesures.md.

## Branchements

main.js (`habitants` : créé après le quartier des Varennes ; `habitants.maj(dtm, VILLAGE_C)` dans `bourg` ; `taches` ; `candidats` des verres ; `pietons` pour les cyclistes ; `CL.habitants`) ; hameaux.js (`lieux.fenetres`, `lieux.coteau.facade`, `lieux.clos.vie`) ; vieuxbourg.js (`lieux.fenetres`) ; velos.js (le chemin `clos`, le douzième cycliste) ; textes.js (`HABITANTS`).

Déplacer un meuble, un mur ou une voiture garée de ces quartiers : relancer le banc `habitants` (les arêtes du réseau ne doivent toucher ni mur, ni voiture, ni meuble).

## Banc

`node scripts/essai.mjs habitants 1280x720` (dans `npm run verifie`) : rien de créé loin des quartiers ; le réseau à pied (aucune arête dans un mur) ; un mercredi (du monde le matin et l'après-midi dans les trois quartiers), la nuit (personne) ; le dimanche (la messe, pas de barrique), le jeudi, Théo le mercredi et pendant les vacances ; les sacs jaune et gris, le carton de Karim ; l'enfant à vélo ; douze heures accélérées par quartier (personne dans un mur, hors du sol ou bloqué en route) ; un verre servi assis et debout ; un mot avec son prénom ; les fenêtres heure par heure ; les bêtes ; la caméra dos à une façade (cinq façades, à 0,7 et 1,2 m) ; les 33 meubles des hameaux couchés dans seize directions (aucun ne traverse un muret) ; le van dans la ruelle du Clos et la rue du Clos, un voisin dans l'axe (il s'écarte) ; le coût avec et sans eux ; captures `habitants-*` (matin, midi, après-midi, soir, nuit, dimanche, samedi).

(26/12/2026) Un quatrième quartier, « services » (le quartier du Stade) : ses points, ses arêtes, ses quinze habitants et ses flâneurs viennent de services.js (`lieux.services.quartier`, ajouté au bout de `quartiers(L)`). Un flâneur peut avoir `look` (sa tenue), `allure` (m/s), `id` (ses répliques : `joueur`) et `j` (ses jours : `flane(f)`) : les joueurs du stade ; services-vie.js déplace leur cible vers le ballon.
