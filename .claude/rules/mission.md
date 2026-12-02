---
paths:
  - "src/mission.js"
---

# `src/mission.js`

La mission de démo « La tournée de Noël » : 5 tâches du jour dans le bureau (3 commandes à saisir, quantité à zéro, à mettre à celle dite au téléphone ; le règlement en retard et le prospect à ajouter à la tournée), puis la journée dans l'ordre qu'on veut (étapes `journee` et `livraisons` quand une tournée est lancée) : au chai, on charge ce qui est signé (tout, ou ce qui l'est déjà ; les piles n'apparaissent sur la palette qu'une fois signées) ; 5 arrêts (le chèque de l'Épicerie du Bourg, où l'on descend le chercher, 3 livraisons, la dégustation chez le prospect, l'Auberge du Moulin aux Grands Champs, notée dans le bureau, à rappeler), en tournée complète, en tournée de ce qui est prêt, un par un, ou en s'arrêtant sans rien lancer ; tout fait dehors, retour au bureau du chai (déposer le chèque), puis Vitisoft sur le portable : saisir le règlement, facturer les 3 commandes, calculer la DRM du mois dernier.

Itinéraire jusqu'à la balise calculé sur le réseau, refait si l'on s'en écarte.

Pour finir toujours : l'objectif est recalculé à chaque image d'après l'état (`objectif`), le bureau relance (`relancer`), arrêté chez un client pas prêt on entend ce qui manque (`aider`, `pasPret`).

La nuit, les clients fermés (`fermes`, `nuit`) : l'objectif propose ce qui se fait seul (charger au chai, le bureau, Vitisoft), puis « Il fait nuit : les clients sont fermés. Rentrez dormir, la tournée reprend demain matin », la balise sur la maison ; ni tournée, ni appel, ni relance hors de 8 h à 20 h ; les étoiles ne montent pas boutique fermée ; au réveil, le bureau dit ce qui reste (`reveil`, `resume`).

Le véhicule qu'il faut (`vehiculeVoulu` : le van ou le tracteur pour charger, celui où sont les cartons pour livrer).

Un autre jour de livraisons (28/11/2026, mission 4) : `valider()` (la tournée faite, ses clients rentrés), `ouvrirJour(J)` (les commandes du jour remplacent celles de la tournée ; le bureau, la palette, le chargement, la tournée et le bon de livraison servent tels quels ; ni étoiles, l'objectif écrit par mission4.js), `fermerJour()` ; après le jour des invitations, `mission.jour` reste posé.
