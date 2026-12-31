---
paths:
  - "src/restaurateurs.js"
  - "src/reassorts.js"
---

# `src/restaurateurs.js`

Les restaurateurs du coin, des missions cachées, purement commerciales (Teddy, 26/11/2026 : « si on visite un resto, chaque tenancier peut demander une dégustation, et le bureau pourra rappeler de manière aléatoire une relance, et une commande signée ou pas des restaurateurs ; il faut aller les voir spontanément » ; « mets-en pas mal, même vers le château »).

Huit tenanciers (textes.js `RESTAURATEURS` : Odile au Relais des Tourelles, Karim au Café de la Poivrière, Maëlle à la Crêperie du Châtelet, au château ; Bernard à la Brasserie des Mariniers, Enzo à la Pizzeria Bella Vigna, Paulette sur la place, Clémence à La Table de Clémence, au bourg ; Gégé au Relais de la Croisée, sur la départementale) devant leur restaurant de 9 h à 19 h 30 (`heuresOuverture` : outils.js `ouvert(m, 'tenancier')`), créés en approchant, animés de près.

Rien ne les signale : à pied, ils interpellent qui passe ; tout près, « Présenter nos vins » (`presentable`, `presenter` ; pendant leur coup de feu, `heures` : « repassez »).

Le verre servi (verres.js `surServi`) ; leur avis (`gout`) ; noté dans Le bureau (`rubrique`, `carte`, `lignesCommandes`).

Pendant leur coup de feu, « À repasser voir » dans le bureau (statut `repasser`, `aRepasser`, `finCoupDeFeu`) : le bureau sonne quand leur service est fini (Teddy, 28/11/2026 : « c'est le moment de le mettre dans le bureau et que ça sonne en rappel le bon moment ») ; repassé à temps, il se présente et demande à goûter.

La relance plus tard (`tRel`, pendant leurs heures), une notification à la fois (`file`, `notifier` : jamais par-dessus une mission, telephone.js `notifResto` ; ni pendant un appel, un geste, la carte de fin, ni sans réseau).

L'appel (`appeler`, l'écran d'appel de la tournée) ; son issue (`issue` : commande, plus tard, non ; `refus` : relancé après une commande pas signée).

La commande (`restoCmd`, `quantite`, `envoyer`, `signera`) ; signée, elle est dans Vitisoft (pc.js, par mission.js `extras` : voir plus bas), sans compter dans les ventes du jour avant d'être facturée et transmise.

L'app Missions n'en parle plus (26/12/2026 : les cinq missions, rien d'autre) ; combien on en a rencontré : au titre de la rubrique du bureau (« Prospects rencontrés : 3 sur 12 »).

Sauvegarde à part (`sauver`, `charger` ; sauvegarde.js `restos`), qui survit aux missions rejouées.

La livraison (Teddy, 02/12/2026 ; mission.js : extras) : signée, la commande devient une commande à livrer (`nouvelleCmd`, `commandes`, `cmds` dans l'ordre des signatures ; `h-<id>` ; son bon `BL-0500...`, sa facture `F-2026-0300...` ; `du` réécrit en « le Relais... », `de` le complément ; son statut changé, la sauvegarde et le bureau suivent) ; son arrêt et sa place inscrits dans `lieux.arrets` et `lieux.figurants` au démarrage (la place : `arret`, ceux du château `lieux.arretsChateau`, sinon le point du réseau le plus proche) ; livrable quand il est là (`livrable`) ; sinon quand il revient (`prochaine` : « à 9 h », « demain à 9 h », « lundi à 9 h ») ; le bon signé, il rentre ses cartons par sa porte, une pile par voyage, puis revient à sa place (`livree`, `ranger`, gestes.js ; loin, d'un coup : `finirRange`) ; repassé le voir, il remercie (`revoir.livree`). Chacun ses heures (`horaire`, outils.js `HORAIRES` ; `ouvertR`). Le réassort : plus bas (26/12/2026). Le bureau : le statut de la commande dans la rubrique « Prospects rencontrés » et l'onglet Commandes (chaque commande, `HORS.statuts`), son fil (`HORS.fil`). Une notification de commande signée devenue sans objet (déjà chargée) n'est pas montrée. Sauvegarde : toutes ses commandes (`ls`), le réassort (`rea`). Textes : textes.js `HORS`.

Les quatre prospects de plus (Teddy, 02/12/2026 : « tu vas en rajouter des missions cachées comme ça » ; textes.js `RESTAURATEURS.liste`, `rencontre` : ce ne sont pas des restaurants, ni coup de feu ni service, textes.js `HORS.occupe`) : Ludovic, chef du rayon des vins du Grand Panier (12 cartons de rouge en tête de gondole ; heures `supermarche`) ; Brigitte, adjointe aux fêtes à la mairie (8 cartons de crémant, le vin d'honneur des vœux du maire ; `mairie`, du lundi au vendredi) ; Hervé, patron de la tonnellerie du Coteau (3 cartons, le repas de l'atelier ; `tonnellerie`, du lundi au vendredi) ; Solange, des chambres d'hôtes Les Volets Bleus au hameau des Grands Champs (4 cartons de blanc ; `tenancier`). Chacun : `horaire`, `livraison` (arrivée, merci), `revoir.livree` ; les huit aussi. Leurs places et arrêts : monde.js. Ses jours : `ouvertR` passe par outils.js `ouvertLe`. Banc `prospects` (chacun à sa place, debout, dans aucun mur, « Présenter nos vins », noté ; le van en conduite assistée jusqu'aux douze arrêts et retour, sans choc).

Le jeu fini, les douze prospects aussi (03/12/2026 ; `?fin=tout`, sauvegarde.js `ESSAI` ; main.js l'appelle au démarrage) : `toutFait` les fait rencontrés (`gout` comme en jouant), rappelés, signés (C-1197 à C-1208), livrés, facturés et transmis (F-2026-0300 à 0311), livrés du mercredi 9 au vendredi 11 puis le vendredi 18 (des jours ouvrés : la mairie, la tonnellerie) ; leurs réassorts arrivent l'un après l'autre à partir d'une heure et demie de jeu. Par `charger(o)`, comme une partie enregistrée.

(17/12/2026) Pendant toutes les missions : la commande signée se charge en van ou en tracteur, même attelé (le tracteur reste devant la grande porte, on porte les piles par la porte : chai.js `dehors`) ; au jour J de la mission 4, les plateaux de Clémence vont dans les colonnes libres du van, à côté des cartons d'un prospect. Le réassort : la nouvelle commande a le même id que la première (`h-<id>`) ; `mission.client` rend celle à livrer, Vitisoft vise chaque ligne par son numéro. Banc `annexes`.

(26/12/2026) Le réassort (Teddy : « faut changer les discours, à chaque fois. et faire en sorte que les quantités changent aussi. ajouter dans le bureau les tâches de relances ») ; tous ses textes dans `src/reassorts.js` (`REASSORTS`, `RELANCE` ; les règles d'écriture en tête : aucune date ni saison, aucune phrase deux fois, deux quantités de suite jamais égales, de 2 à 12 cartons).
- `nb` : ses commandes signées ; il choisit l'épisode (`ep` = (nb - 1) modulo sa réserve, six par client). Un épisode : `par` (qui fait le premier pas), `vin` (s'il change), `n`, `note` (le bureau), `att` et `enc` (« pas encore », puis la relance), `dit`, `arr`, `mer`, `rev`. La réserve recommencée : un carton de plus, ou de moins chez qui touche à 12 (`cartonsDe`). `resig`, `bavarde` : repassé le voir (`motDuJour`).
- `par` : `seul` (il a téléphoné), `appel`, `attend` (« pas encore » au premier appel, `pas`, relancé un à un jour et demi plus tard, puis il commande), `visite` (« À aller voir », « Y aller » par le GPS : `r-aller`). Quel que soit l'épisode, passé le voir pendant la tâche, on en parle sur place (`surPlace`) et la commande se prépare devant lui.
- Livré, de deux à quatre jours plus tard (`REASSORT`, `REASSORT_PLUS`). Une tâche nouvelle toutes les 90 minutes de jeu (`ESPACE`), trois ouvertes au plus (`OUVERTES`) ; laissée de côté, le bureau insiste deux fois (`INSISTE`, `ins`). Pas de notification de réassort pendant une tournée, d'aucune sorte pendant un bon de livraison.
- Le vin d'une commande est le sien (`vin`, `VINS` de textes.js), plus celui du client : `produit`, `pu`, `court` de la commande (bon, facture, Vitisoft).
- Sauvegarde : `nb`, `e`, `v`, `pas` par client, `e`, `v` par commande (soixante gardées par client) ; le délai du réassort compte depuis l'heure de la partie reprise (`resteRea`). Une partie d'avant : `nb` compté sur ses commandes ; un réassort déjà proposé prend le premier épisode ; une commande déjà en cours garde sa quantité et les mots de la première.
- La première rencontre : la réponse du vigneron, « rappelez-moi », la signature du bon propres à chacun ; `TX.noter`, `prepare`, `attendLien`, `revoila`, `encoreOccupe`, `repasserDit` sont des listes.
- Banc `reassort` (390x844) : les textes, sept commandes de suite chez les douze, les tâches, la page rechargée, une sauvegarde d'avant.

(31/12/2026) `aRappeler` (à rappeler, commande à préparer) et `aVisiter` (à aller voir, à repasser voir) : ce que compte Ma journée (journees.js `taches`). Les tenanciers ferment à Noël et au jour de l'An (outils.js `JOURS.tenancier`). Le bon d'une commande hors tournée signé, le jeu dit que la facture reste à faire (`HORS.resteFacture`, mission.js).
