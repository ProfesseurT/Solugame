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
