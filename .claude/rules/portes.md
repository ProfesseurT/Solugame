---
paths:
  - "src/portes.js"
---

# `src/portes.js`

Les visiteurs des portes ouvertes (mission 4, le jour J ; classe `Visiteurs`) : neuf groupes (couples, amis, familles avec enfants) et les dix clients de la caisse avec ceux qui les accompagnent (34 personnes, une vingtaine au plus dans la cour, perso.js `tirerApparence`, créés en neuf étapes) ; leurs voitures garées apparaissent hors de la vue sur `lieux.portesOuvertes.parking` (leurs boîtes posées et retirées) ; ils passent le portail, flânent, regardent le vieux chêne, restent au bar, passent au buffet, repartent.

La marche : une grille de la cour d'après les boîtes du décor, un champ de distance par endroit, calculé par tranches.

La caisse : `ouvrirCaisse`, la file, `comptoir` (`comptoir.def` : sa fiche PORTES.clients ; « Bonjour ! »), `servi(ticket)` (il part avec ses achats : sac, coffret, cartons portés), `releve` (ensuite, des visiteurs passent chez Marc) ; la dégustation : `candidats` (verres.js ; jamais un enfant), `p.surServi`, `nServis` ; `ouvrir(plein)`, `fermer` (21 h ; la nuit, personne) ; ils s'écartent des véhicules ; `positions` ; la rumeur et la musique de la sono (audio.js `foule`, `sono`).

Ils mangent à table (les tables nappées de `decorPortes`, trois places par banc, les jambes par-dessus le banc ; les assiettes en une instance).

La soirée (`soiree`, à la tombée de la nuit) : les guirlandes, le bal (audio.js), on danse sur la piste (anim.js `poseDanse` : se balancer, pas, bras en l'air, en couple, taper dans ses mains, sauter), d'autres regardent ; `dansable(x, z)` (main.js : « Danser »), `battement` ; à la fermeture, ils disent au revoir et leurs voitures repartent par l'allée, phares allumés.

Rien de calculé hors de l'événement.

Les invités promis viennent goûter (`INVITES` : Gilles à 14 h, Hugues Ravenel à 15 h, Clémence de 16 h 30 à 19 h 20, à l'apparence de leur personnage, une réplique à leur nom) ; personne au buffet tant que les plateaux n'y sont pas ; deux voitures qui déboîtent ensemble : la plus avancée passe.

Une voiture de visiteur poussée par un choc repart de là où elle est (02/12/2026 ; `cheminPoussee` : le nez à moins de 60 degrés de la départementale, à moins de 8 m de l'allée, rien en travers ; `spotPoussee` : ses propriétaires vont à la portière ; `chemin(x, z, h0)` : une courbe jusqu'au milieu de l'allée), sinon elle s'en va hors de la vue avec eux ; coincée 30 s, aussi.

27/12/2026 : la voiture d'un visiteur qui repart, arrêtée devant nous, s'emprunte ou se vole (`quiRepartent`, `prendreVoiture` avec `repart`) : ses occupants réapparaissent à côté et repartent à pied.
