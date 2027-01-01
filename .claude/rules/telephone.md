---
paths:
  - "src/telephone.js"
---

# `src/telephone.js`

(Sur le portable du bureau du chai aussi : `vuePortable(fam, ecran)`, `famille`, `FAMILLES` : Le bureau sans en-tête, Viticode et le registre avec le leur, sans retour vers l'accueil du téléphone ; la feuille de partage devient « Dans vos téléchargements », « L'envoyer à l'imprimerie » ; « Cliquer pour saisir » ; la consigne du registre dit de se lever du portable, `suiteOrdi`.)

Le téléphone (Réglages : son, radio, mode WTF, personnage ; Soluphyto : l'annonce, puis pendant la mission 2 l'application, aperçu aux données fictives : le registre de la campagne, une saisie en 5 écrans `phytoP` à `phytoR`, l'export ; guidée (Teddy, 26/11/2026) : une consigne du jeu en haut de chaque écran (`TX.app.guide`), ce qu'il faut toucher mis en évidence (`.guide` : la parcelle à cocher, le + de la dose, la cible, Suivant ou Enregistrer quand l'étape est juste), la notification d'une parcelle à noter sur l'écran d'accueil et l'icône de l'appli voulue (`.conseil`), ce qui attend l'envoi ; le réseau dans l'en-tête et la barre d'état) : le bureau (rappels, commandes, signature en ligne, tournée : les 5 arrêts et où ils en sont, « Démarrer la tournée » de tout ce qui est prêt ou « Y aller » à un seul arrêt, bon de livraison signé au doigt), Viticode, Soluphyto, Messages, Missions (où l'on en est : gagnée, en cours, à venir ; rejouer une mission gagnée, après confirmation), Réglages.

Viticode (mission 3 ; son interface suit viticode.fr, ses captures et sa fiche d'exemple, lues le 24/11/2026) : mes fiches produit, la fiche (`vcFiche` : champs, degré, couleur, ingrédients préchargés par catégorie, bio, allergène, glucides et sucres, « Calculer mon énergie », labels, consommation responsable ; une consigne du jeu rappelle le bulletin), son QR code (`vcQr`), « Testez-moi ! » (`vcTest` : « Avez-vous plus de 18 ans ? », la fiche, cinq langues), la personnalisation du QR code (`vcPerso`), la feuille de partage (`vcPartage`), l'appareil photo sur la contre-étiquette (`scan`) ; les fils de l'imprimerie (le BAT à valider) et du labo (le bulletin) dans Messages ; `qrSvg` dessine les QR codes.

La nuit : pas d'appel ni de tournée hors des heures (le bouton dit pourquoi et quand) ; les dates du jour (`dateJeu`).

Les restaurateurs du coin (restaurateurs.js) : la carte « À rappeler » et la rubrique « Prospects rencontrés » de Ma journée, leurs commandes, leur appel (`appelResto`) ; `notifier(app, resto)`, `notifResto` (une relance n'écrase jamais une notification de mission).

Les commandes hors tournée (02/12/2026 ; mission.js `extras`) : l'écran Tournée les montre sous « Hors tournée » (leurs initiales, « À charger au chai », « En préparation au chai », « Y aller »), et seules les jours d'après la tournée ; `tourneePossible` ; Ma journée des jours d'après compte celles à charger, à livrer, prêtes.

(09/12/2026, lissage) Les crédits musique disent « sous licence libre (leur auteur et leur licence ci-dessous) » au lieu de « libres de droits » (un morceau sous licence CC BY demande qu'on cite son auteur : il n'est pas libre de droits). Le message préparé de Ma journée (« Proposer », `message`, textes.js `BUREAU.texteMessage(salut)`) dit « Bonsoir » et « Bonne soirée » à partir de 18 h, comme les clients (mission.js `salut`) : la partie commence à 17 h 40, il souhaitait une bonne journée à 18 h 30.

(12/12/2026) Mission 5 : `vracCmd` (l'écran de la commande de la coopérative, mission5.js `ecranCommande`, famille du bureau), les actions `v5-*` passées à `jeu.vrac.action` ; Ma journée : la carte de la coopérative avant tout (`carteBureau`) ; Messages : le fil `coop` en tête pendant la mission (`filMessages`, lu : `messageLu`) ; l'accueil le notifie.
(13/12/2026) Le message de l'imprimerie après l'habillage : les lignes de `termineFil` après le lien de la fiche, autant qu'il y en a (le DAE du retour, émis par l'imprimerie dans Gamma 2, puis la remorque rechargée).

(24/12/2026) L'appli « Appareil photo » (`APPS`, `ICONES.photo`, `.ic.photo`) : `ouvrir:photo` range le téléphone et sort l'appareil (`jeu.photo()`, photo.js) ; refusé, le téléphone revient avec un mot (`PARTAGE.refus`). Réglages : sur iPhone et iPad (ou `?ios`), « Plein écran sur iPhone » explique « Sur l'écran d'accueil » (textes.js `PARTAGE.ios` ; le jeu déjà installé : il le dit).
(24/12/2026) L'appli « Carnet » (`carnet`, `carnetVue` : succès ou statistiques ; succes.js) : l'avancement, les sept familles, les cachés (« ??? » et un indice), les paliers et leur suite, les statistiques. Septième icône de l'écran d'accueil.
(24/12/2026) Réglages, « Ma partie » : la ligne « Le nom de votre domaine » (`partie:domaine`, `jeu.maPartie('domaine')`) ; le téléphone ouvert est redessiné quand le nom change (main.js `quandDomaine`).
(26/12/2026) L'appli « GPS » (gps.js, fiche gps.md) : neuvième icône de l'accueil (`ICONES.gps`) ; l'écran `gps()` est un trou où `afficher` branche la carte (`jeu.gps.brancher`) ; les actions `gps-...` vont à `jeu.gps.action` sans redessiner ; `fermer` et le retour à l'accueil préviennent `jeu.gps.quitter`. Pas sur le portable (`vuePortable`).
(26/12/2026) L'appli Missions : les cinq missions, rien d'autre. Les travaux du domaine ajoutés au tableau du chai sont une rubrique de Ma journée (travaux.js `tachesBureau`, dans `bureau` et `bureauJours`, avant les prospects ; l'ordinateur aussi) ; les actions `tv-...` vont à `jeu.travaux.action`, puis l'écran se redessine (sauf « Y aller »).

(26/12/2026, Teddy) L'écran Tournée : ce qu'il y a à faire (« Démarrer la tournée », le bon de livraison, la consigne) en haut, le détail des arrêts dessous. Banc `souple`.

(27/12/2026) Mission 6 : le fil `mise` (L'Embouteillade) et la carte du bureau (`v6-appel`) ; en cours, elle passe devant celle de la mission 5. L'app Missions : six missions.

(28/12/2026) L'appli Missions en jeu libre : « Continuer » (la mission en cours) ou « Jouer », et depuis une mission « Rejoindre mon domaine » (action `passer:<id>`, sauvegarde.js `passerA`). Textes : `MISSIONS.libre`.

(31/12/2026) Réglages : la ligne « À propos » (`apropos`, `jeu.aPropos()`, main.js) ; l'appli Viticode hors mission a son lien (`VITICODE.cta`, `URL_VITICODE`) ; Soluphyto hors mission, après la prévente : `PHYTO.texte` dit ce que fait l'appli.
(31/12/2026) Les Réglages finissent par la version de la page (`#reg-version`, textes.js `EMPREINTE`).
(31/12/2026) Ma journée des jours d'après (`bureauJours`) compte les prospects à rappeler ou à voir et les travaux ajoutés (journees.js `taches`) ; la rubrique « Aujourd'hui » n'est écrite que si elle a quelque chose à dire, ou si rien n'attend. L'appli Missions, le jeu fini : plus de « Rejoindre mon domaine » (`jeu.fini`).

(01/01/2027, l'audit ANX-I5) Le carnet, en tête de l'onglet des succès : la jauge « Le domaine : n % » (`domaine()`, `.cn-dom` ; textes.js `CARNET.domaine`) : quatre parts égales comptées sur l'état réel : les missions gagnées sur 6, les prospects livrés au moins une fois sur 13 (`restos.commandes`), les rangs taillés sur 123 (`taille.avancement`), les étoiles des six travaux sur 18 (`travaux.E.m`) ; arrondie en dessous ; à 100 %, la phrase de Marc. La galerie murée, secrète, n'y est pas. Pas de nouveau succès. Banc `taille2`.
(01/01/2027) Ma journée, les cinq tâches faites et des commandes signées : la carte « Tout est traité » et son bouton « Ranger le téléphone » (`ranger`), l'écran remonté dessus (`rangeVu`) ; pas sur le portable ni un autre jour. La barre du bas : d'une appli, l'écran d'accueil ; de l'écran d'accueil, elle range le téléphone. `ouvrir()` sans appli, la tournée prête (mission.js `tourneePrete`) : droit sur l'écran Tournée. Banc `debut`.

(01/01/2027) Le sous-titre de Ma journée (mission 1) : `mission.resumeVif`, le message du matin tant que rien n'a bougé, puis « Reste : ... » (`NOTIFS.reste`), banc `debut` (`DEFAUT=fige`). `notifier(app, resto, n)` : `notifN`, ce que compte la pastille (restaurateurs.js : une nouvelle pas encore ouverte ne retient plus la suivante, elle la suit au bout de 8 s ; banc `restaurateurs`, `DEFAUT=retenue`).
