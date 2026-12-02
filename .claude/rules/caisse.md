---
paths:
  - "src/caisse.js"
---

# `src/caisse.js`

La caisse caveau de Vitisoft sur le portable (mission 4), refaite le 29/11/2026 d'après les deux captures du site (vitisoft.fr `vitisoft-caisse-selection-produits.webp`, `vitisoft-caisse-reglement.webp` ; Teddy : « il faut que les écrans soient les mêmes que Vitisoft ») : « Sélection des produits » (barre de titre à la Windows, flèche, Favoris, Rech universelle, les familles en tuiles colorées puis leurs produits, onglets Carton, CRD, N° Lot, NB P, TVA, Code barre, Quantité, le pavé, Tarif unitaire, la ligne de remise par produit laissée vide, Tarif remisé, VALIDER, Produit Suivant, Offert, Dégustation, Produits déjà ajoutés, TOTAL TTC) et « Règlement » (Facture N° F-2026-0134 et suivants, Net à Payer, Montant Perçu, Restant du, PAIEMENT MULTIPLE, Voir / annuler règlements, N° Ticket CB, les points du client, les sept tuiles, Modèle standard, Banque, A4, Facturette, Par mail, Générer un avoir équivalent, Sortir).

Ce qui est au jeu (le client, sa phrase, sa fiche, ses billets, l'affichette des remises, la consigne) est au-dessus de l'écran du portable (`#pc-jeu`), hors de la fenêtre.

La remise globale (5, 10, 15 %) se met avant VALIDER, au-dessus du TOTAL TTC ; sans remise, rien à toucher.

Rien de faux ne passe (Teddy : « on peut pas avancer si on a pas mis les bonnes quantités ou bons produits, il nous aide à prendre le bon ; normalement on peut pas modifier une facture ») : Produit Suivant et VALIDER bloquent un produit pas commandé, une mauvaise quantité, un oubli, une remise oubliée ou en trop ; le Règlement bloque le mauvais mode, les espèces sans les billets, la mauvaise impression ; le client redit sa demande et le guide s'allume ; le bilan compte des « aides ».

Le lendemain, la facture de dégustation (`Dégustation` : au client « Dégustation au domaine », 0,00 €, A4, hors ventes et statistiques ; choix de Claude à valider par Teddy).

Boutons sans effet dans le jeu : Offert, PAIEMENT MULTIPLE, Voir / annuler règlements (un court message).

Le meilleur service gardé dans le navigateur (clé `tournee-generale-caisse`). `data-a` : `cs-*`.
