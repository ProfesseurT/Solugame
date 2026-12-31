---
paths:
  - "src/panne.js"
---

# `src/panne.js`

Le garde-fou (31/12/2026, l'audit du moteur) : le joueur n'est jamais laissé devant une image figée ou un « Chargement » sans fin, sans un mot. Un objet, `PANNE`, et une carte du jeu (index.html `#panne`, un `<dialog class="piece">`, son bouton `bt rose`) ; les textes dans textes.js (`PANNE`).

- **Une erreur dans la boucle** (main.js : `boucle` appelle `uneImage` dans un `try`) : `PANNE.rate(e)` compte les images ratées de suite (`n`, remis à zéro par la première image réussie ; une image sautée, `uneImage` rend `false`, ne compte pas). Une erreur isolée est écrite dans la console (une fois par série : les bancs la voient toujours) et ne coupe rien. À `SEUIL` (30) de suite : `arret`, la partie enregistrée si le moment est sûr (`PANNE.sauver`, le `sauver` de main.js, dans son propre `try`), le son coupé (`son.taire`), la boucle ne se relance plus, la carte `boucle` et « Recharger » (`location.reload()` : l'accueil propose « Continuer »).
- **Une erreur pendant la construction** (`demarrer().catch`) : la carte `demarrage` ; l'erreur remonte comme avant. Sans WebGL, le message `#erreur` de la page suffit (pas de carte par-dessus). Une erreur levée avant `demarrer` (au chargement d'un module) n'est pas couverte.
- **La carte graphique reprise par le système** (`webglcontextlost`) : `PANNE.perdu()` : `sansCarte` (la boucle n'avance plus rien : ni heure, ni véhicule), la carte `affichage` sans bouton ; au bout de `RETOUR` (4 s) sans retour, « Recharger ». Rendue (`webglcontextrestored`), la page se recharge toute seule, comme avant.
- **Le navigateur qui ne garde rien** (sauvegarde.js `SAUVE.refuse`) : `PANNE.stockage(hud)`, appelé par `sauver`, prévient une fois par la bannière (« Partie non enregistrée »). Pas de renvoi vers l'export : il lit le même stockage.
- La carte porte la version de la page (`VERSION · EMPREINTE`, textes.js ; build.mjs). Échap ne la ferme pas.

Rien ne tourne par image : la boucle ne fait que comparer et compter, sans rien allouer. Aucune remontée d'erreur vers un serveur (la politique de la page n'autorise aucune requête) : à décider par Teddy.

Banc : `node scripts/essai.mjs panne 1280x720` (`PARTIE=boucle,demarrage,contexte,stockage`) ; défauts remis : `DEFAUT=sourd` (le garde-fou muet), `demarrage` (pas de carte), `contexte`, `stockage`.
