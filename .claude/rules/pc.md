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
