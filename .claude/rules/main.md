---
paths:
  - "src/main.js"
---

# `src/main.js`

(Le village du château : `village`, ses voitures dans `AUTOS` avec celles de la départementale, pour les chocs du véhicule conduit et la conduite assistée ; `passantVit` : la vie d'un passant, partagée avec les touristes ; les voitures garées du château, à la hauteur de leur plateau.)

Boucle de jeu (`miseAJour` : entrées, `conduire` ou `marcher`, `bourg`, mission, `horloge`, `reperes`, caméra), l'extérieur retiré de la scène chez Solumatic (`isoler`, `GARDES`), ombres (cadre du soleil), monter et descendre, branchements entre modules, banc de test `window.CL`.

Le bon véhicule (`guider`, `jeu.guide` ; Teddy, 26/11/2026 : « guider sur les véhicules à prendre ») : la mission dit celui que demande l'étape (`vehiculeVoulu`) ; à pied ou dans un autre, la balise va sur le plus proche qui convient (son nom, l'itinéraire jusqu'à lui, la conduite assistée aussi), une ligne sous l'objectif dit où il est (`ouEst`), une phrase le rappelle une fois par étape.

La mission 4 (`portesOuvertes`, `visiteurs`, `VISITEURS_C` ; `jourPortes` au réveil après l'habillage, la semaine qui passe en dormant, `jeu.portesMonde` : atteler, le matériel, l'installation, les plateaux, le portable, la caisse, Marc ; `voirPortes` ; les étiquettes « Prendre le portable », « Poser le portable », « Tenir la caisse », « Voir les statistiques » ; à la caisse, le monde ne ralentit pas derrière le portable : les clients avancent ; la quatrième carte de l'accueil ; `lancer('portes')` ; `CL.versMission4`).

Les vélos (Teddy, 28/11/2026 ; `veloProche`, `prendreVelo`, `etqVelo` « Prendre le vélo », « Emprunter le vélo » ou en mode WTF « Voler le vélo » ; « Monter sur le vélo » pour un vélo laissé, `vehiculeProche` à moins de 1,6 m ; `VELOS_J` : ceux qu'on a pris, qui glissent quand on les pousse ; `creerVehicule(genre, modele, lieu, poste, Physique)` ; à vélo, `auVolant` et `conduire` n'ont ni moteur ni radio, on n'aplatit personne).

Les cars (Teddy, 29/11/2026 ; `prendreCar` : « Emprunter le car », ou en mode WTF « Voler le car » : la ligne 12, son conducteur prête le car et ses passagers descendent, ou il tombe par la porte et ils s'enfuient ; le car garé de la ligne 18, en mode WTF seulement ; le conducteur en `UNIFORME` ; les cars dans `OBSTACLES`, `AUTOS` et `VOIT_DEP`, ce que voient l'école et les visiteurs ; `klaxonCar`, `TACHES.car`, les lampes du car qu'on conduit ; `VILLAGE_C.geste` : le car ne pousse pas le personnage pendant un geste ; `CL.carProche`, `CL.prendreCar`, `CL.remonter('car')`).

Le tunnel de la Garenne (`tunnel` : tunnel.js ; les phares allumés dessous de jour, oiseaux et vent coupés ; `CL.tunnel`).

Toutes les voitures se prennent (Teddy, 01/12/2026 : « TOUTES les voitures possible à conduire. partout ») : les sources de voitures garées (`SOURCES_GAREES`, `sourceGarees({ liste, prise })` : `GAREES`, les voitures à leur maillage, `voitureGaree` ; celles du quartier figées dans le décor ; les camions, monde.js `lieux.camions` ; les voitures des visiteurs, portes.js `garees` ; la camionnette des services techniques, mobilier.js `camionnettes`), `voitureProche` (à 2,3 m de la carrosserie, `auBord`), `libellePrendre` (« Prendre la voiture », « Prendre le camion », en mode WTF « Voler ... »), `prendreGaree`, `effacerDuDecor(P)` (une figée : ses triangles, son nom, sa boîte, sa tache) ; `TEMPERAMENTS.camion` ; une voiture prise et laissée loin redevient garée (`laisserVoitures`, `PRISES_MAX` = 6).

Les poteaux et les panneaux renversés (`mobilier`, mobilier.js : `heurter` avant `tr.update`, `heurterRemorque`, `maj` dans `bourg` ; `CL.mobilier`).

La Vrille (Teddy, 01/12/2026 : « tu vas aussi cacher une bagnole de sport ultra bien configurée quelque part. héhé. ») : cachée sous une bâche dans la grange derrière le moulin des Grands Champs (monde.js, « la grange du moulin », `lieux.sport` ; la porte ouest entrouverte laisse voir son nez jaune ; vue d'aucune route ; Gégé, au Relais de la Croisée, en parle aux passants : textes.js `SPORT`) ; une voiture garée de plus (`sourceGarees` : la bâche s'envole, les vantaux s'ouvrent, une bannière la première fois ; `GRANGE`, `grange`, `CL.grange`) ; pour le jeu une voiture (genre 'voiture'), sa physique à elle (`Sportive` : `TEMPERAMENTS.sport`, la croisière au doigt 16 m/s, plusieurs pas au-delà de 0,7 m par image pour ne jamais traverser un mur) ; 0 à 100 km/h en 3,4 s, 202 km/h, 100 à 0 en 32 m, 1,07 g sans glisser ; banc `sport`.

Les chocs entre véhicules (`chocs`, chocs.js : `chocs.maj` juste après la conduite, ses sources, `convertirFigee`, `chocVu`, `rale` ; `CL.chocs`).

Branchés ici : le chien (`chien`, `caresser`, `etqCaresser`), l'école (`ecole`, `ECOLE_C`), les vélos (`velos`, `VELOS_C`, `PIETONS`), les restaurateurs (`restos`, `RESTOS_C`, `etqPresenter`) ; `CL.dormir()`, `CL.remonter(genre)`, `CL.col`.

Les commandes hors tournée (02/12/2026 ; mission.js `hors`, `extras`) : appelées après la mission en cours (`mission.hors(dt, menee)`), leurs piles sur les deux palettes à l'ouest de celle du jour (`paletteHors`, `PAL_H`, `mission.paletteH` ; monde.js, la halle) ; la porte du chai s'ouvre pour elles ; une tournée lancée pour elles mène la balise, l'itinéraire, la conduite assistée, le véhicule voulu et l'objectif (`mission.horsActif` : `MB`, `objHors`, hud.js `objTxt`) ; les réveils qui vident les véhicules gardent leurs cartons chargés (`viderCartons`).

(03/12/2026) Les étiquettes suivent l'ordre d'`agir` : à côté d'un restaurateur qu'on peut aborder (`pr`), ni « Prendre la voiture » (`vc`), ni le vélo (`vl`), ni le car (`vb`), ni la caresse du chien (`caresse`), comme déjà « Monter » (`vp`) ; sinon l'étiquette montrée faisait autre chose (Ludovic, à 4,7 m d'une voiture garée du Grand Panier).

(03/12/2026) Le jeu fini (`?fin`, `?fin=tout` ; sauvegarde.js `ESSAI`) : `lancer('fin')`, `finDuJeu` (mission4.js `partieFin`, reprise comme une partie enregistrée ; la bannière « Le jeu fini »), `restos.toutFait()` au démarrage pour `?fin=tout` ; à l'accueil, « Jouer » le lance (`MISSIONS.fin`). `reprendrePartie` : une mission 4 reprise après la fête (`range`) remet le parvis au lendemain de la fête (`parvis.lendemain('portesApres')` ; jourPortes l'avait mis avant la fête : « Continuer » sur une partie bouclée faisait parler les ouvriers de la fête à venir).

(09/12/2026) Le joueur à pied repoussé avant d'être dessiné (Teddy : « le personnage qui tremble quand on court ») : `pousserJoueur` (hors des véhicules du joueur, de la remorque attelée, des voitures de la départementale, des vélos, des cars de la ligne 12) est posé sur le joueur (`joueur.pousser`, aussi dans `changerHeros`) et appelé par son update (pieton.js), après ses collisions, avant sa vitesse réelle et son dessin. `marcher` le faisait après l'update, et quartier.js repoussait du car dans `bourg` : le personnage était dessiné là où il voulait aller (dans le tracteur, dans le car, jusqu'à 9 cm), courait sur place (sa vitesse réelle ne voyait pas la poussée) et, aux images irrégulières, tremblait à l'écran (une seconde différence de 4 à 7 pixels d'une image à l'autre). quartier.js garde sa poussée (un car qui avance sur le personnage). Dans pieton.js, le recul contre un mur (`choc`) se déclenche sur la vitesse réelle de l'image d'avant (`vr`), plus sur la vitesse voulue, qui remonte même bloqué : manche tenu contre un mur, il reculait toutes les 0,6 s (six fois en 5 s ; un seul désormais). Banc `course`.

(09/12/2026) Le contre-braquage laissé au joueur (vehicules.js) : `auClavier` ne dose plus la flèche de contre-braquage selon la glisse (`tContreClavier`, `part` retirés) ; en glisse (`tr.libre`), la flèche fait monter le volant à 4 par seconde et le lâcher le ramène au milieu à 10 par seconde, dans les deux sens pareil ; une flèche de l'autre côté repart du milieu ; hors glisse, la flèche passe telle quelle, comme avant. Au doigt, en glisse, pilote.js ne prend pas la main (le doigt au milieu : les roues droites).
