---
paths:
  - "src/mesure.js"
---

# `src/mesure.js`

(01/01/2027, Teddy : « tu veux mettre quoi ? umami ? ») La mesure d'audience : Umami Cloud, sans cookie. ÉTEINTE tant que `UMAMI_ID` est vide : aucun script, aucune requête, `mesurer` ne fait rien, la politique de sécurité ne change pas.

Trois constantes, lues aussi par scripts/build.mjs (leur forme `export const NOM = '...';` sur une ligne : le build s'arrête s'il ne les lit plus) : `UMAMI_ID` (l'identifiant du site, un UUID donné par Umami), `UMAMI_SCRIPT` (`https://cloud.umami.is/script.js`), `UMAMI_ENVOI` (`https://gateway.umami.is` : l'adresse écrite dans le script d'Umami Cloud, lu le 01/01/2027 ; posée aussi en `data-host-url`). Allumée, le build ajoute l'origine du script à `script-src` et remplace `'none'` par l'origine d'envoi dans `connect-src`, rien d'autre. Si Umami change d'adresse d'envoi, plus rien n'arrive (la politique refuse) : relire leur script.

Le script n'est chargé que sur les adresses publiques (`professeurt.github.io`, `tournee-generale-solumatic.pages.dev` ; pas en local), jamais dans un navigateur piloté, jamais sous `?fin`, et seulement après « Jouer » (`mesure.demarrer`, main.js `lancer`) ; `data-do-not-track` : le refus du navigateur est respecté. Ce qui arrive avant (un lien touché sur l'accueil) attend dans une file de 30.

`mesurer(nom, donnees)` : un nom, quatre mots au plus, coupés à 40 caractères, toujours des mots du code. Comptés : `partie` {mission : tournee..., `domaine` le jeu libre, `reprendre` « Continuer »}, `mission-gagnee` {mission} (main.js `montrerFin`), `outil` {outil, lieu} (tout lien qui porte `source=jeu-tournee-generale`, relevé d'un seul écouteur ; lieu : la carte, `a-propos`, `fin`, `borne-solu`...), `demo-ouverte` et `demo-envoyee` {source}, `partage`, `visite-solumatic` ; et la page vue, avec son adresse (`?source=partage`). Jamais de prénom, d'email ni de nom de domaine.

`TG_MESURE_ESSAI` : posé par le build (`define` ; `null` dans le jeu, aussi dans essai-allege.mjs). `MESURE_ESSAI='id,adresse du script,origine de l'envoi' node scripts/build.mjs` n'écrit que `dist/mesure.html`, la page du banc, allumée sur de fausses adresses locales.

Banc : `node scripts/essai.mjs mesure 390x844` (éteinte : rien ; allumée sur trois ports locaux : rien avant « Jouer », puis les événements, sans donnée personnelle, sous la politique de la page ; rien sous `?fin`). Aucun compte n'a été créé, le vrai service n'a jamais été appelé.

L'allumer : créer le site dans Umami Cloud (domaine `tournee-generale-solumatic.pages.dev`), copier son identifiant dans `UMAMI_ID`, `npm run build`, les bancs `mesure` et `securite` (ils lisent la constante : allumée, ils attendent dans la politique le script et l'envoi d'Umami, eux seuls), pousser, `npm run publie`. Puis regarder dans Umami qu'une vraie partie arrive (seule vérification qu'aucun banc ne peut faire).
