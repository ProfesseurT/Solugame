---
paths:
  - "src/clients.js"
---

# `src/clients.js`

Les clients devant leur boutique : ils se tournent vers vous et font signe ; leur affaire faite (livrés, chèque donné, visite notée), ils rangent les cartons posés devant eux, une pile par voyage, et rentrent dans leur boutique (`lieux.portes`, gestes `entrer` et `sortir`).

Aussi l'œnologue, l'étiqueteur et Marc de la mission 3 (main.js `gens3`, une seconde liste : leur affaire faite d'après mission3.js `fait` ; `pilote` : mené d'ailleurs, Marc au transpalette ; un saut de côté est joué jusqu'au bout).

La nuit (outils.js `ouvert`) : à la fermeture, le client qui attendait dehors rentre, son affaire en cours finie (`horaires` : `mission.horaire`, `occupe`, `veut` ; `f.porte`, `f.chemin`), et ressort le matin ; loin ou au réveil, d'un coup (`reveil`).
(27/12/2026) Les clients dehors (hors le prospect qu'on sert) sont dans `gens` des rencontres (rencontres.js) : on leur parle, sans les déplacer ni toucher à leurs gestes de mission.
