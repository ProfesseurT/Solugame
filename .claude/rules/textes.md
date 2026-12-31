---
paths:
  - "src/textes.js"
---

# `src/textes.js`

Dialogues, objectifs, notifications du bureau (`NOTIFS`), la mission 2 (`TRAITEMENT` : parcelles, produits, registre d'avant, message de Claire, objectifs, écrans de l'appli, carte de fin ; ce que fait Soluphyto, d'après la page de prévente : voir sa source en tête du bloc), bannières, consignes de jeu, messages, carte de fin, textes produit et prévente (`EN_PREVENTE`).

Règle de vérité : rien sans source.

Les libellés d'interface (boutons, statuts, étiquettes) restent dans leur module (`main.js`, `telephone.js`, `pc.js`, `mission.js`, `hud.js`) : toute phrase sur un produit, où qu'elle soit, suit les règles du client ci-dessous.

La mission 3 (`HABILLAGE` : la cuvée et son analyse, les catégories d'ingrédients, les messages de l'imprimerie et du labo, le bulletin, objectifs, dialogues, consignes et refus, la fiche en cinq langues, carte de fin ; ses sources en tête du bloc) ; `energie(degre, glucides)` (annexe XIV du règlement 1169/2011). `PORTES` (mission 4 : ses sources, les filtres, la sélection, l'invitation, le SMS, le courrier, les relances, les familles et produits de la caisse et leurs prix TTC, les dix clients et leur commande, les refus, le bilan, le merci ; fictifs), `PORTES_ORDI` (les écrans de l'ordinateur), `PORTES_MISSION` (objectifs, dialogues, bannières, carte de fin), `PORTES_VISITEURS` (ce que disent les visiteurs) ; `CHIEN` (ce qu'on dit en le caressant) ; `EQUIPE` (l'équipe de Solumatic, 21 et Vanessa à la facturation (01/12/2026), d'après la page « À propos » de vitisoft.fr, lue le 27/11/2026 : prénom, nom, titre, pièce, rôle, silhouette, tenue ; un seul tableau à changer) et `SOLUMATIC` (leurs répliques : le prénom d'abord, sans promesse produit) ; `RESTAURATEURS` (les huit, leurs répliques, leurs fils dans le bureau ; règles du bureau en tête du bloc) ; `JOURNEES` (le bureau au fil des jours, journees.js : les faits fictifs de chaque jour, les livraisons du jour des invitations, le château ; ses sources en tête du bloc) ; `VELOS` (aussi le vélo couché qu'on pousse, prêté, volé) ; `GUIDE_VEHICULE` (le bon véhicule : noms, où, pourquoi) ; les objectifs, dialogues et consignes de nuit (`OBJECTIFS.nuit`, `DIALOGUES.ferme`, `CONSIGNE_NUIT`) ; plus de date en dur (outils.js `dateJeu`).

(09/12/2026) `CHARIOTS` : les étiquettes des chariots du Grand Panier (`pousser`, `relever`, `prendre`, `lacher`) et ce que dit l'employé qui les ramène (`employe` : `va`, `releve`, `range`, `joueur` quand on lui en prend un, `saute` devant un véhicule).

(09/12/2026) `COOPERATIVE` : ce que disent ceux qui travaillent à la coopérative (cooperative.js : `caviste`, `cavisteHaut`, `mecanicien`, `laveur`, `vendeuse`, `cariste`, `tractoriste`) ; une coopérative inventée : aucun chiffre, aucune promesse.

(09/12/2026, lissage) Les textes restent écrits avec des espaces ordinaires (« Prévente : 4,99 € ») : l'affichage les rend insécables (outils.js `typographie`). `BUREAU.texteMessage` est une fonction du salut (« Bonjour » ou « Bonsoir », mission.js `salut`) : le soir, le message préparé souhaite une bonne soirée.

(12/12/2026) `VELOS` : le dérapage du joueur à vélo, `travers` (arrêté pile en travers, le pied posé, de temps en temps), `derape` (trop en travers, il se couche), `releveDerape` (il se relève).

(12/12/2026) `CHAT` (le chat du domaine : son nom, ses étiquettes, les répliques du joueur à la caresse, dans les bras, au piège du ventre, au capot, au cadeau, ses bulles) ; `CHARGEMENT` (la barre de chargement : le titre, l'attente, le nom de chaque étape de la construction).

(12/12/2026) `HABILLAGE.interv` : l'intervention d'habillage dans Vitisoft (mission3.js, pc.js) ; ses sources en tête (Teddy pour « Interventions », « Nouvelle intervention » et le type « Habillage » ; vitisoft.fr, gestion des stocks, lue le 12/12/2026 ; le stock, les numéros et les dates fictifs) : 600 bouteilles par palox, le stock de départ, les interventions passées, les libellés, la note, les consignes, les refus, le pense-bête ; `VITISOFT.menu` : « Interventions » sous Produits / Stocks ; les objectifs `interv`, `intervPC`, `finPC`, la bannière `auChai`, Marc qui dit de le noter (`marcFini`), la carte de fin et l'app Missions qui le disent.
(12/12/2026) `CUMA` : les noms des machines de la coopérative (`noms`, pour « Prendre ... », « Emprunter ... », « Voler ... », « Monter dans ... »), ce que dit celui qui prête (`pretee`), à qui on vole (`volee`), et le tractoriste ou le cariste qui attend sa machine (`attente`).
(12/12/2026) `VRAC` (mission 5, à la fin du fichier ; ses sources en tête : le blog Gamma 2, la page DRM et la page du bureau du dépôt vitisoft.fr, lus le 12/12/2026 ; la fiction dite) : la coopérative, Bertrand, le vin, les poids, la cuve, les messages, la carte du bureau, l'appel, les dialogues (Marc, Martine, Sylvain), les objectifs (dont `scene` et `nuit`), les bannières, le ticket du pont-bascule, la jauge, `pc` (Vitisoft), `finCarte`, `consigne` ; `MISSIONS.liste` (la cinquième), `MISSIONS.carte5`, `MISSIONS.enCours` (`vrac`, `dodo5`, `libre5` ; `libre` : les portes ouvertes finies) ; `GUIDE_VEHICULE.raisons.citerne`.
(12/12/2026) `CHAT` : plus d'étiquette « Caresser le chat » ni de répliques du piège du ventre (la caresse à genoux retirée) ; `CHAT.caresse` se dit en le caressant dans les bras.
(13/12/2026) `HABILLAGE.dae` : le DAE des palox dans Gamma 2 (mission3.js, pc.js) ; ses sources en tête (la circulaire des douanes du 19/02/2018, NOR CPAD1804153C, fiche 2 : le DAE d'aller vers le travailleur à façon, Saisir DAE, Circulation nationale, la mention « travail à façon », les articles avant façonnage, l'apurement par l'imprimerie, le DAE du retour émis par elle, apuré par le domaine ; la page des douanes : Gamma 2, accuser réception sous cinq jours ouvrables ; ce qui est du jeu : le titre de la première étape, l'onglet « DAE reçus », l'imprimerie entrepositaire agréé ; ni numéro d'accise ni numéro de DAE) : les libellés, les destinataires, la mention, les articles, les états, les consignes, les refus, le pense-bête. `HABILLAGE.interv` refait d'après le SAV de Vitisoft (« À propos des interventions », lu le 13/12/2026 ; ses sources en tête) : `courts`, `tb(id)`, `hab(id)` (le même vin TB ou habillé : deux produits), `titre`, les libellés du SAV (`chemin`, `ajouter`, `principal`, `depots`, `preleve`, `final`, `quantite`, `titreChamp`, `valider`), les consignes et refus nouveaux ; plus de `types`, `avant`, `apres`. Les objectifs `dae`, `daeRetour`, `daePC`, `daeAttelee`, `apurer`, `apurerPC` ; les dialogues `preteDae`, `preteTracteurDae`, `atteleeSansDae`, `sansDae`, `batOkDae`, `daeEmis`, `apure`, `entrepot` (Julien apure), `marcFini` ; les bannières `dae`, `apure` ; `termineFil` (quatre lignes : le DAE du retour) ; `MISSIONS.liste` (le DAE dans Gamma 2).

(24/12/2026) `URL_JEU` (l'adresse publique, aussi dans scripts/build.mjs) et `PARTAGE` (l'appareil photo, la carte postale, un texte par mission gagnée, la carte, la ligne iPhone des Réglages) : on se tutoie entre collègues, rien sur nos logiciels, jamais « en règle ».
(24/12/2026) Le nom du domaine ne s'écrit plus : dans un texte écrit une fois, `D.nom`, `D.du`, `D.au`, `D.Le`, `D.maj`, `D.sms`, `D.exp` (outils.js) ; dans une fonction, `domaine('du')`. Le dernier appel du fichier, `lierDomaine([...])`, liste les blocs qui nomment le domaine : un bloc de plus s'y ajoute (le banc `domaine-nom` refuse une place restée vide, ou un `D.` dans une fonction). Le SMS porte `D.sms` (alphabet GSM : 2 SMS par contact quel que soit le nom, 40 caractères au plus). `MA_PARTIE.domaine` : le lien de l'accueil, ce que dit la fenêtre, la ligne des Réglages.
(24/12/2026) `TAILLE` : la taille de la vigne (taille.js) ; en tête, ce qui est dit du métier, à faire relire par un vigneron.
(26/12/2026) `GPS` : l'appli GPS du téléphone (gps.js) : libellés, catégories, noms des lieux et des rues qui ne sont pas déjà ailleurs, `distance`, `arriveeVers` ; aucun chiffre (tout est calculé).

(26/12/2026) `HABITANTS` : huit habitants de plus pour les faubourgs du sud-ouest (fernand, nadia, bruno, ginette, raymond, jacky, mireille, bastien : habitants.js, faubourgs.js) ; des prénoms et des répliques inventés, aucun chiffre, aucune promesse produit.

(26/12/2026) `HABITANTS` : quinze personnes du quartier du Stade (helene, docteur, huguette, nadine, thierry, bellanger, enzo, pompiste, cliente, adjudant, sapeur, suzanne, firmin, coach, josiane) et `joueur` (services.js : leurs heures) ; ni prix, ni chiffre, ni marque.
(27/12/2026) `HABITANTS` : le boucher Jérôme, l'infirmier Yannick, Solène, Monique du comité des fêtes ; Huguette va chez le boucher, plus chez le docteur.
(27/12/2026) `HABITANTS` : dix-sept prénoms du Clos du Bourg et `gamin` (clos.js).

(27/12/2026) `HABITANTS` : treize noms de plus, ceux des Hauts du Bourg et de la Garenne (nord.js).


(27/12/2026) `HABITANTS` : quatorze habitants du Midi (midi.js) et `gamin` (les enfants du square, sans prénom).
(27/12/2026) `RENCONTRES` (rencontres.js), après `DIALOGUES` : `bonjour` (par familiarité et par moment), `sujets` ([conditions, poids, répliques] : rencontres.js `vrai`), `questions` ([conditions, question, [réponse, réplique], [réponse, réplique]]), `aurevoir`, `coupe`, `moi` (ce que dit le joueur), `passe` (en passant), `entreEux` (les causettes), `telephone`, `reactions`, `presente`, `prenoms`. `{vigneron}`, `{e}`, `{E}`, `{n}`, `{nom}` ; le domaine par `D` (lié juste après le bloc). Des paroles inventées : ni outil, ni promesse, ni chiffre.
(27/12/2026) `TRAVAUX_DOMAINE` (travaux.js : les six travaux, le tableau, l'appli Missions, les répliques ; ce qui est dit du métier en tête du bloc) ; `CARNET.succes` : les neuf succès des travaux, la statistique `tvFaits`. (`TRAVAUX` reste le bloc des services techniques.)

(27/12/2026, la passe d'ensemble) Relu pour la ville d'aujourd'hui : Solumatic est « aux Coteaux, à la sortie du bourg » (`RENCONTRES.sujets`), plus « dans la zone » ; les maisons neuves ne sont plus « derrière l'église » ; le Clos des Varennes n'est plus une impasse ; prénoms en double levés (habitants.md, rencontres.md).

(28/12/2026) `MISSIONS.fin` : « Le jeu fini : les prospects à découvrir », « Le jeu fini : les prospects aussi » (deux-points, plus de point médian : l'identité, index-html.md). Les textes des cinq cartes de l'accueil (jour, titre, lieu, appli) sont écrits dans la page (src/index.html) : ils s'affichent avant le script.
(28/12/2026) `HABITANTS` : dix de plus, ceux du faubourg de la Croix (croix.js) : augustin, ferdinand, sidonie, perrine, gaspard, eulalie, hortense, anatole, apolline, clotilde.
(28/12/2026) `HABITANTS` : les treize habitants de l'îlot des Vendangeurs (ilot.js), à la fin ; aucun prénom déjà pris (le banc `ilot` le vérifie dans tout `src/`).

(26/12/2026) `CAVEAU` (avant `TRAVAUX_DOMAINE`) : les visiteurs du caveau (travaux.js) ; en tête, ce qu'un vigneron doit relire. Ce qui a servi est gardé par rang : ajouter à la fin d'une liste, ne jamais retirer ni réordonner. `VITISOFT.menu` : « Caisse » sous Factures ; plus de `PORTES_ORDI.caisse.degust.icone`.

(27/12/2026) `MISE` (la mission 6) : la fiction (L'Embouteillade, Fabien, Nina, 27 hL, six palox de 600) et Vitisoft, d'après les sources de `HABILLAGE.interv` : une intervention, un produit prélevé, un produit final ajouté ; ni dose, ni chiffre réglementaire. À faire relire par un vigneron. `HABILLAGE` : tout ce qui disait les palox au domaine dit les Caves.

(31/12/2026, le parcours vers nos outils) `PHYTO` après la prévente : `texte` dit ce que fait l'appli (la liste de la page de prévente, rien d'autre : noté dans la vigne, sans réseau noté puis envoyé, PDF, format officiel, Stat'Phyto ; « Soluphyto est ouvert » ; 9,99 € HT/mois), `court` (la carte de fin de la mission 2, qui vient de le dire) ; `TRAITEMENT.app.apercuApres` : « Démonstration, données fictives. ». Banc `prevente`.
