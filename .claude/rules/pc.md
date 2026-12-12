---
paths:
  - "src/pc.js"
---

# `src/pc.js`

Le portable du bureau du chai : le bureau d'un ordinateur (fond d'écran, pense-bête de ce qu'il reste à faire, barre des tâches à l'heure du jeu, « Se lever » ; l'objectif du jeu repris au-dessus de l'écran) et quatre icônes : Vitisoft, et dans le navigateur Le bureau, Viticode et le Registre phyto (Teddy, 28/11/2026 : « accessibles et utilisables depuis l'ordinateur aussi, dans toutes les missions » ; les mêmes écrans que le téléphone, telephone.js `vuePortable(fam, ecran)` ; chaque fenêtre garde son écran, `ecrans` ; le QR code envoyé à l'imprimerie depuis l'ordinateur : on reste dans Viticode, sa réponse arrive au téléphone ; `rafraichir` : le bulletin arrivé, le réseau revenu).

Assis, l'icône de l'appli que la mission attend est mise en évidence (main.js `jeu.appliPC` : Viticode quand le bulletin est là et la fiche pas envoyée, le Registre phyto quand une parcelle attend sa saisie) ; le pense-bête suit la mission (les parcelles à noter, les étapes Viticode, sinon Vitisoft).

Sur un petit écran, les icônes passent sur deux colonnes, trois fenêtres ouvertes : leurs icônes seules dans la barre.

Vitisoft est un logiciel installé, pas un onglet (Teddy, 24/11/2026) : son interface suit les captures de vitisoft.fr (`src/assets/images/captures`) : barre noire « VITISOFT » et nom du domaine, menu à gauche par rubriques aux libellés recopiés, tableau de bord en tuiles (date, heure, compteurs, raccourcis, chiffre d'affaires), Liste des factures / Règlements (la facture en retard en rouge, fenêtre Règlement aux modes de paiement en tuiles), Liste des commandes / BL (facturer, envoyer avec Pennylane), DRM / DMS.

Le bureau s'ouvre dans le navigateur (les écrans du téléphone, `tel.vuePortable()` ; les appels partent du téléphone).

Mission 4 (Teddy, 28/11/2026) : Vitisoft, Clients / contacts (la recherche multi-critères guidée, la sélection, « Créer la campagne », « Créer le courrier » : le publipostage et ses étiquettes, « Envoyer en routage » ; `data-a` `po-*`), la fenêtre Brevo (brevo.js), la caisse (`pc.ouvrir('caisse')` : plein écran, caisse.js ; à l'étape stats, Vitisoft sur les Statistiques), Analyse > Statistiques (les portes ouvertes : tickets, chiffre d'affaires, panier moyen, ventes par famille, visiteurs, la campagne ; « Remercier les visiteurs »), le pense-bête de la mission 4, `appliPortes`, `aFaire`, `ecran`, `surLever`.

Les commandes hors tournée (02/12/2026 ; mission.js `extras`) : dans la Liste des commandes / BL (pas encore livrée, Facturer, Envoyer avec Pennylane) et la Liste des factures, comme celles de la tournée ; le tableau de bord les compte.

(12/12/2026) Mission 5, le vin en vrac (mission5.js tient l'état, textes.js `VRAC.pc` les libellés) : les ajouts groupés `vrac...` : `vracActif`, `actionVrac` (`vx-fac` la fenêtre de la facture, `vx-creer`, `vx-dae`, `vx-voir`, `vx-fermer`, `vx-env` Pennylane, `vx-drm`), `vracConsigne` (aussi « Tout est fait » la mission finie : plus rien des portes ouvertes), `vracLigne` (la commande C-1214 en tête de la Liste des commandes / BL : Facturer, Générer le DAE, « Vitisoft alimente Gamma 2... », DAE ✓, Envoyer avec Pennylane, Transmise ; le bouton attendu en `.guide` ; le total et les factures transmises la comptent), `vracFenetre` (la facture de vente en vrac : 30 hL, 180,00 €, TVA, TTC, « Créer la facture » ; le DAE : expéditeur, destinataire, produit, volume, circulation en suspension de droits, facture, transport, « Généré sur Gamma 2 en DTI+, à l'expédition »), `vracDrm` (DRM / DMS : la DRM de décembre, la sortie en vrac sous DAE, 30,00 hl, « Voir le détail des sorties ») ; la facture dans la Liste des factures ; branchements : `aFaire` (avant tout), `vueVoulue` et `menuVoulu` (les commandes, puis DRM / DMS), `consigneVs`, le pense-bête ; depuis Le bureau du navigateur, « Appeler Bertrand » passe au téléphone.
