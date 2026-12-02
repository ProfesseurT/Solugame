---
paths:
  - "src/restaurateurs.js"
---

# `src/restaurateurs.js`

Les restaurateurs du coin, des missions cachées, purement commerciales (Teddy, 26/11/2026 : « si on visite un resto, chaque tenancier peut demander une dégustation, et le bureau pourra rappeler de manière aléatoire une relance, et une commande signée ou pas des restaurateurs ; il faut aller les voir spontanément » ; « mets-en pas mal, même vers le château »).

Huit tenanciers (textes.js `RESTAURATEURS` : Odile au Relais des Tourelles, Karim au Café de la Poivrière, Maëlle à la Crêperie du Châtelet, au château ; Bernard à la Brasserie des Mariniers, Enzo à la Pizzeria Bella Vigna, Paulette sur la place, Clémence à La Table de Clémence, au bourg ; Gégé au Relais de la Croisée, sur la départementale) devant leur restaurant de 9 h à 19 h 30 (`heuresOuverture` : outils.js `ouvert(m, 'tenancier')`), créés en approchant, animés de près.

Rien ne les signale : à pied, ils interpellent qui passe ; tout près, « Présenter nos vins » (`presentable`, `presenter` ; pendant leur coup de feu, `heures` : « repassez »).

Le verre servi (verres.js `surServi`) ; leur avis (`gout`) ; noté dans Le bureau (`rubrique`, `carte`, `lignesCommandes`).

Pendant leur coup de feu, « À repasser voir » dans le bureau (statut `repasser`, `aRepasser`, `finCoupDeFeu`) : le bureau sonne quand leur service est fini (Teddy, 28/11/2026 : « c'est le moment de le mettre dans le bureau et que ça sonne en rappel le bon moment ») ; repassé à temps, il se présente et demande à goûter.

La relance plus tard (`tRel`, pendant leurs heures), une notification à la fois (`file`, `notifier` : jamais par-dessus une mission, telephone.js `notifResto` ; ni pendant un appel, un geste, la carte de fin, ni sans réseau).

L'appel (`appeler`, l'écran d'appel de la tournée) ; son issue (`issue` : commande, plus tard, non ; `refus` : relancé après une commande pas signée).

La commande (`restoCmd`, `quantite`, `envoyer`, `signera`) ; signée, elle est dans Vitisoft (`pourVitisoft`, pc.js), sans compter dans les ventes du jour (la tournée ne compte qu'à la facture).

L'app Missions (`ligneMissions` : « Hors mission »).

Sauvegarde à part (`sauver`, `charger` ; sauvegarde.js `restos`), qui survit aux missions rejouées.
