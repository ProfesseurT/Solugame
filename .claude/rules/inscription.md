---
paths:
  - "src/inscription.js"
---

# `src/inscription.js`

(23/12/2026, Teddy : « un menu d'inscription avec Tally, ultra simple », « voir entre les niveaux de leur demander des choses ») Deux formulaires Tally (espace Solucorp) dans une carte du jeu (`#inscription`) :
- `WJ0pGk`, avant la première partie (main.js `demarrerPartie`, aussi pendant le chargement) : prénom, nom, email, métier (une liste déroulante : la filière viti, vini, spiritueux, ou « Rien à voir avec le vin » ; Teddy, 23/12/2026 : « savoir s'ils sont du métier ou pas », « pas le genre, on choisit dans le jeu »), une case facultative pour être recontacté, le lien des données. (23/12/2026, Teddy : « tu ne permets pas un jeu sans inscription ») Plus de lien pour jouer sans s'inscrire (`T.debut` n'a pas de `tard`) ; `demarrerPartie` ne fait rien tant que la carte est ouverte, l'accueil est `inert`. Seule la panne de Tally (12 s) laisse jouer sans. Une question entre deux missions se passe toujours.
- `aOGrbX`, quand on ferme une carte de fin (`#continuer`, `finDe`) : une question par mission (champ caché `mission` : tournee, traitement, habillage, portes, vrac), une seule fois, qu'on peut passer ; pas aux métiers sans domaine (`SANS_DOMAINE` : œnologue, caviste, fournisseur, formation, hors du vin). Le joueur, le prénom et l'email de l'inscription partent en champs cachés.

`OUVERTE` : true depuis le 23/12/2026 (formulaires publiés, accord de Teddy) ; false éteint tout, `?inscription` montre quand même. Une retouche dans Tally ne se voit qu'une fois republiée. Essayer les vrais formulaires au format téléphone dans Chrome piloté : `--disable-site-isolation-trials`, sinon le cadre s'affiche à moitié de sa largeur (l'émulation, pas le jeu). Jamais ailleurs que sur `SITES`, jamais avec `?fin`, ni dans un navigateur piloté (les bancs). Rien de Tally n'est chargé avant « Jouer ». Tally muet pendant 12 s : un mot, et la partie part. Après l'envoi, c'est un bouton du jeu qui lance la partie : le son et le plein écran demandent un geste dans la page.

Les messages : `formEventsForwarding=1` dans l'adresse suffit, sans leur script (vérifié le 23/12/2026) ; on n'écoute que l'origine et le cadre de Tally. Changer le titre « Prénom » ou « Votre métier », ou le début d'un métier sans domaine, dans Tally : le mot de bienvenue et les questions en dépendent (`demander`, `SANS_DOMAINE`).

Dans le navigateur : `tournee-generale-inscription` (joueur, prénom, email, questions faites). Bancs : `inscription`, `inscription-sans` (Tally remplacé par une fausse page, rien n'est envoyé).
