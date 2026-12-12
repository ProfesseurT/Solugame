---
paths:
  - "src/textes.js"
---

# `src/textes.js`

Dialogues, objectifs, notifications du bureau (`NOTIFS`), la mission 2 (`TRAITEMENT` : parcelles, produits, registre d'avant, message de Claire, objectifs, écrans de l'appli, carte de fin ; ce que fait le Registre phyto, d'après la page de prévente : voir sa source en tête du bloc), bannières, consignes de jeu, messages, carte de fin, textes produit et prévente (`EN_PREVENTE`).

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
