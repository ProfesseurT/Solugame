---
paths:
  - "src/sauvegarde.js"
---

# `src/sauvegarde.js`

La sauvegarde, dans le navigateur (localStorage, sur l'appareil) : les missions gagnées (`gagner`, `gagnees`) et la partie en cours (`enregistrer`, `partie`) ; rejouer une mission (`rejouer` : la page se recharge, `aLancer` la lance aussitôt).

Navigation privée : rien n'est gardé, le jeu marche quand même.

Les restaurateurs du coin : une clé à part (`restos`), qui survit aux missions rejouées.

Ce qui a bougé dans le monde (02/12/2026 ; main.js `instantaneMonde`, `reprendreMonde` : le champ `monde`, absent s'il n'y a rien) : `ot` les originaux effacés (chaque source garée a un nom stable : `g0..` à leur maillage, `q0..` les figées du quartier, `c0..` les camions, `s` la Vrille), `ga` les voitures garées ailleurs (prises puis laissées, poussées par un choc : un obstacle pour ceux qui roulent), `pr` les véhicules pris (voitures, camions et leur chargement, le car et sa ligne, un camion poussé jamais pris), `ve` les vélos pris (le garé effacé du décor), `mo` les poteaux renversés et le temps qui reste avant l'équipe (mobilier.js `instantane`, `reprendre`), chacun avec sa hauteur (la colline au-dessus du tunnel) ; une boîte aux lettres, une poubelle : sa porte ou son couvercle ouvert, et ce qui en est tombé et attend l'équipe (09/12/2026) ; une entrée illisible est laissée, les autres remises ; une partie plus ancienne se reprend comme avant ; une mission rejouée repart de zéro.

Le jeu fini, pour l'essayer (03/12/2026 ; Teddy : « accéder au jeu terminé sans avoir à refaire tout le jeu, avec et sans les missions cachées ») : l'adresse `?fin` ou `?fin=tout` (`ESSAI`, lu au chargement du module ; `SAUVE.essai` : 'fin', 'tout' ou null). Un bac à sable : rien n'est lu ni écrit dans le navigateur (`partie` et `restos` rendent null ; `enregistrer`, `gagner`, `effacerPartie`, `enregistrerRestos` ne font rien ; la caisse en mémoire, `caisseEssai`) ; `gagnees` rend les quatre missions ; `fige` vrai dès le départ. Une mission rejouée depuis le téléphone recharge la page, qui garde l'adresse : encore un essai. main.js : `lancer('fin')`, `finDuJeu`.

(12/12/2026) La mission 3 garde aussi l'intervention d'habillage dans Vitisoft (`interv`, `minI`) ; reprise les palox au chai, elle reste à faire.
(12/12/2026) La mission 5 : `TOUTES` compte `vrac` (le jeu fini : cinq missions gagnées) ; une partie `vrac` garde aussi la partie des portes ouvertes bouclée (`etat.portes`).
(13/12/2026) La mission 3 garde aussi le DAE des palox (`daeA` : émis à l'aller ; `apure` : celui du retour, réception accusée) ; une partie d'avant : les palox partis valent le DAE émis, l'habillage noté vaut le retour apuré.

(23/12/2026) `aGarder`, `exporter`, `lireExport`, `importer`, `toutEffacer`, `clos` : « Ma partie », voir `.claude/rules/partie.md`.
(24/12/2026) Le carnet (succes.js) : une clé à part (`carnet`, `enregistrerCarnet`, `carnetSain`), dans `aGarder`, `exporter`, `lireExport`, `importer`, `toutEffacer` ; voir `.claude/rules/succes.md`.

(24/12/2026) `PREFS` compte `domaine` (la clé `tournee-generale-domaine`, outils.js) : le nom du domaine part dans l'export et revient à l'import ; relu, il est nettoyé de nouveau (`nettoyerDomaine`) ; une balise dans un export le fait refuser (`sain`).
(24/12/2026) `monde.ta` : les ceps taillés (taille.js `instantane`, `reprendre`).
