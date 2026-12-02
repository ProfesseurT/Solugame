---
paths:
  - "src/sauvegarde.js"
---

# `src/sauvegarde.js`

La sauvegarde, dans le navigateur (localStorage, sur l'appareil) : les missions gagnées (`gagner`, `gagnees`) et la partie en cours (`enregistrer`, `partie`) ; rejouer une mission (`rejouer` : la page se recharge, `aLancer` la lance aussitôt).

Navigation privée : rien n'est gardé, le jeu marche quand même.

Les restaurateurs du coin : une clé à part (`restos`), qui survit aux missions rejouées.

Ce qui a bougé dans le monde (02/12/2026 ; main.js `instantaneMonde`, `reprendreMonde` : le champ `monde`, absent s'il n'y a rien) : `ot` les originaux effacés (chaque source garée a un nom stable : `g0..` à leur maillage, `q0..` les figées du quartier, `c0..` les camions, `s` la Vrille), `ga` les voitures garées ailleurs (prises puis laissées, poussées par un choc : un obstacle pour ceux qui roulent), `pr` les véhicules pris (voitures, camions et leur chargement, le car et sa ligne, un camion poussé jamais pris), `ve` les vélos pris (le garé effacé du décor), `mo` les poteaux renversés et le temps qui reste avant l'équipe (mobilier.js `instantane`, `reprendre`), chacun avec sa hauteur (la colline au-dessus du tunnel) ; une entrée illisible est laissée, les autres remises ; une partie plus ancienne se reprend comme avant ; une mission rejouée repart de zéro.
