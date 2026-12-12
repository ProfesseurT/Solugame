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

(12/12/2026) Mission 3, l'intervention d'habillage (Teddy, 12/12/2026 ; mission3.js tient l'état, textes.js `HABILLAGE.interv` les libellés et les sources) : Produits / Stocks gagne « Interventions » (textes.js `VITISOFT.menu`) ; deux vues, `vueHabill` (là dans toutes les missions) : Produits (`habillStock` : le stock en bouteilles, nues et habillées, le Clos 2025 habillé en vert ; au téléphone, les étiquettes courtes `nuesC`, `habilleesC`) et Interventions (`interventions` : « Nouvelle intervention » pendant la mission 3, la saisie `intervSaisie` en rangées `po-filtre` : le type, le produit (ceux qui ont des nues), les bouteilles par 600, avant et après ; ce qu'il faut toucher ensuite en `.guide` ; la liste). Les actions `iv-*` (`actionInterv` : un refus, `son` d'erreur et la raison en toast ; enregistrée, `voir('produits')`). Branchements : `aFaireHabill` (l'icône Vitisoft mise en évidence, `afficher`), `menuHabill` (`menuVoulu`), `consigneHabill` (`consigneVs`), `vueVoulue` (Interventions), le pense-bête (« Dans Vitisoft »), fermer Vitisoft une fois l'habillage noté : se lever.
