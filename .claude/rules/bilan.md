---
paths:
  - "src/bilan.js"
---

# `src/bilan.js`

Le bilan du soir (01/01/2027 ; l'audit des missions secondaires, l'idée ANX-I2) : avant de dormir, sur le noir du fondu, une carte courte (index.html `#bilan`, une pièce moulée ; textes.js `BILAN`) : la date, ce que la journée a vu (cinq lignes au plus), « Au réveil » (quatre au plus), le bouton « Dormir ». On la passe du bouton, d'Entrée ou d'Échap (un `dialog`), de A à la manette (main.js `lireEntrees`).

- Tout vient de l'état réel. Le relevé du matin (`prendre` : les compteurs du carnet `cartons`, `prospects`, `verres`, `taille-rang`, le nombre de succès, `restos.nLiv`) est comparé le soir (`lignes`) ; les ventes : `jeu.ventes` ; les travaux : `travaux.jourFait(W)` du jour ; les commandes signées : celles dont `k` dépasse le relevé. Rien fait : « Une journée tranquille au domaine. ».
- Au réveil : la mission qui commence (main.js `suiteMission`, les mêmes tests que `dormir`), qui rappeler (déjà à rappeler, ou dont l'heure vient avant le lendemain soir), qui aller voir, les commandes à charger et à facturer, la parcelle en cours de taille ; s'il reste de la place, les prospects à découvrir (sans l'Auberge du Moulin) et le carnet.
- Quand (main.js `bilanPermis`, dans `dormir` : deux étapes de geste, la seconde attend que la carte se ferme) : la journée finie seulement (l'étape `dodo` ou `libre` de la mission en cours, le jeu fini), jamais sous la carte de fin ; une nuit au milieu d'une mission n'a pas de carte.
- Gardé avec la partie (`bj` dans la partie et dans le jeu libre : main.js `sauver` ; `reprendre` à la fin de `lancer`) : le relevé du même jour est relu (rien que des nombres, jamais plus que les compteurs d'aujourd'hui), sinon un relevé neuf ; une partie d'avant n'a pas `bj` : la carte ne dit alors que ce qui suit la reprise. `V` inchangé.
- Bancs : `CL.finirGeste` passe la carte comme d'un toucher (`CL.garderBilan = true` : le banc la lit d'abord) ; `CL.bilan`. Banc `bilan` (390x844 ; captures `bilan-tournee`, `bilan-journee`), prouvé en rendant `bilanPermis` toujours vrai.
- CLAUDE.md n'a pas encore sa ligne pour ce fichier (à ajouter par qui tient CLAUDE.md).
