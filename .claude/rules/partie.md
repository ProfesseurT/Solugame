---
paths:
  - "src/partie.js"
---

# `src/partie.js`

« Ma partie » (Teddy, 23/12/2026 : « via un menu : recommencer le jeu de zéro et exporter, importer mon jeu quelque part ») : un `<dialog>` (index.html `#ma-partie`), ouvert par le lien de l'accueil (`#bt-partie`) et par les Réglages du téléphone (`data-a="partie"`, `jeu.maPartie`). Ses événements ne remontent pas à la page : controles.js n'entend pas ce qu'on y tape.

- Le format et les vérifications sont dans sauvegarde.js : `exporter` (« TG1. », une somme de contrôle, du base64 : missions, partie, prospects, caisse, préférences ; jamais l'inscription, qui a le prénom et l'email), `lireExport` (tout vérifié sans rien toucher, null sinon ; aucun texte avec `<`, `>` ou `"` : les écrans sont écrits en HTML), `importer` (faux si le navigateur refuse, ce qu'il y avait est remis), `toutEffacer` (l'inscription et les réglages restent).
- Importer et recommencer rechargent la page. `SAUVE.clos` : plus rien ne s'écrit d'ici là (pagehide sauve la partie et les prospects). Une nouvelle clé du navigateur : l'ajouter à ces quatre fonctions, et son écriture respecte `clos`.
- Au doigt, l'export passe par la feuille de partage si elle existe ; sinon un téléchargement. Le jeu fini (`?fin`) : tout est grisé.
- Banc `partie` : aller et retour complet, sept textes refusés, le jeu derrière qui ne bouge pas, les cinq missions. Prouvé en ôtant `clos` des prospects, puis la vérification des balises.

(23/12/2026) `maPartie.confirmer(titre, texte, oui, f)` : la fenêtre ouverte pour une seule question (`seule` : « Annuler » la ferme). main.js `parCarte` s'en sert : une carte de mission touchée à l'accueil alors qu'une partie est en cours demande avant de la remplacer (`MA_PARTIE.remplacer`).

(24/12/2026) Le nom du domaine (outils.js) : en tête de la fenêtre, `#mp-domaine` et `#mp-domaine-ok` (Entrée aussi) ; changé à chaud, sans recharger ; vide : le nom par défaut ; à l'essai du jeu fini, rien n'est gardé. `ouvrir('domaine')` met le champ sous le doigt (le lien de l'accueil `#bt-domaine`, les Réglages du téléphone `partie:domaine`) ; sinon le premier focus va à « Fermer » (pas de clavier qui s'ouvre au téléphone). Le lien de l'accueil propose le nom en évidence (`neuf`) tant qu'on ne l'a ni ouvert ni donné (clé `tournee-generale-domaine-vu`, hors export), puis le rappelle. Exporté et importé avec les préférences (sauvegarde.js `PREFS`) ; « Tout recommencer » le garde, comme les réglages. Banc `domaine-nom`.

(24/12/2026, audit de sécurité) L'import : voir sauvegarde.md (`sain`, `partieSaine`, les préférences filtrées, l'export d'avant le carnet). La fenêtre n'écrit que par `textContent` ; six millions de caractères collés sont refusés sans être relus (`MAX`). Banc `securite`.

(28/12/2026, l'identité : index-html.md) La fenêtre est une carte de papier (`class="papier"`), ses boutons suivent le système (`bt fil`, `bt or plein`, `bt lie rouge`) ; à l'accueil, `#bt-domaine` et `#bt-partie` sont des boutons discrets (`bt fil`), « Ma partie » tout court ; `neuf` : le filet et le texte en or.

(01/01/2027) `ouvrir('domaine')` : la fenêtre en classe `nom` (le nom seul, titre `T.domaine.titre`) ; fermée, elle redevient « Ma partie ».
