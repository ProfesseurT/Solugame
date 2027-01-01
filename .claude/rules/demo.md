---
paths:
  - "src/demo.js"
---

# `src/demo.js`

(01/01/2027, Teddy : « tu vas créer un tally juste pour ça, intégré au jeu ») « Demander une démonstration » : le formulaire Tally `QodWaX` (espace Solucorp, https://tally.so/r/QodWaX ; `DEMO_TALLY`, textes.js : vide, plus de bouton nulle part) dans une carte du jeu (`#demo`, un `dialog` qui s'ouvre par-dessus « À propos », la dernière carte ou la borne). Ses champs : prénom, nom, domaine ou société, email, téléphone, l'outil à voir (cases), un mot ; cachés : `source` (`a-propos`, `fin`, `borne`) et `joueur` (l'identifiant de l'inscription s'il existe : `joueurConnu`, inscription.js ; la démonstration n'en crée pas). Le jeu ne lit aucune réponse : il ne retient que « envoyé ».

Le cadre et l'écoute sont ceux de l'inscription (`cadreTally`, `ecouterTally`, inscription.js : bac à sable, `formEventsForwarding=1`, l'origine et la fenêtre de Tally) : un seul endroit fabrique un cadre (banc `securite`). Rien de Tally n'est chargé avant qu'on touche le bouton.

Où (`demo.visible`, `demo.dedans`) : sur les adresses de `SITES`, la carte ; ailleurs (l'Artifact, une page en fichier), le bouton est un lien vers le formulaire dans un nouvel onglet ; dans un navigateur piloté, pas de bouton, sauf `?demo` sur une adresse de `SITES` (les bancs, Tally remplacé par une fausse page). Sous `?fin`, le bouton reste (une vraie personne peut demander).

Le bouton (`demo.bouton(a, source, apres)` : un lien `a`, qui garde son adresse de secours) : `#apr-demo` (« À propos »), `#fin-demo` (la dernière carte du jeu, dans `#fin-bilan` : montré avec `F.bilan`), le pied de la borne (solumatic-visite.js `dessiner`). Envoyé : « Merci, c'est envoyé », « Reprendre le jeu » ferme la carte, et `apres(true)` referme « À propos » ou la borne ; sur la dernière carte, on y revient. Tally muet 12 s : « Le formulaire ne répond pas », le lien « Ouvrir le formulaire ». Textes : `DEMO` (textes.js ; le merci reprend celui du formulaire, aucun délai promis). La manette et le clavier n'agissent pas derrière (`demo.ouverte` : main.js `lireEntrees`, `peut`).

Les couleurs du formulaire se règlent dans Tally (comme l'inscription : inscription.md). Le vrai formulaire n'a jamais été envoyé depuis un banc ; il reste à regarder une fois en vrai, au téléphone.

Banc : `node scripts/essai.mjs demo 390x844` (la page servie en http, Tally remplacé : rien n'est envoyé).
