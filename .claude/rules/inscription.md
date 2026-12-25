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

(24/12/2026, audit de sécurité) Le cadre de Tally a un `sandbox` (`allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox` : pas le droit de changer l'adresse de la page du jeu ; le vrai formulaire chargé ainsi le 24/12/2026 : `Tally.FormLoaded` reçu, les cinq champs, ses deux liens en nouvel onglet ; l'envoi lui-même n'a pas été rejoué), `allow` (ni caméra, ni micro, ni position, ni paiement), `referrerPolicy` `strict-origin`. Ce que dit Tally est une donnée : `fields` une liste d'objets (40 au plus), chaque réponse un texte coupé à 200 caractères, affiché par `textContent`, envoyé dans une adresse encodée. Ce qui est relu du navigateur est remis à sa forme (`lire` : `questions` un objet, des textes courts) : `questions: null` arrêtait le jeu à la fin d'une mission. La politique de sécurité de la page (scripts/build.mjs) n'autorise que ce cadre-là (`frame-src https://tally.so`).

(28/12/2026, l'identité : index-html.md) La carte est en papier (`.carte-ins.papier`), `#ins-suite` un bouton d'or (`cta`), `#ins-tard` un bouton discret (`bt fil`).
