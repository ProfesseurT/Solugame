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

(24/12/2026, audit de sécurité) Ce qui est relu du navigateur ou d'un fichier est une donnée comme une autre :
- `lire` ne rend la partie que si elle en a la forme (`partieSaine` : une mission connue, `etat` un objet, `minutes` et `ventes` finis, `monde` et `bureau` des objets ou rien) et les missions gagnées que si elles valent `true` sous un nom de mission ; `caisseSaine` (une médaille connue, des comptes finis : l'accueil écrit le meilleur service, une médaille inconnue l'arrêtait net) ; `restosSains` (`r` un objet de fiches, chaque statut un mot qui n'est pas un nom du prototype des objets, `ls` une liste) ; `carnetSain`. Une valeur abîmée est ignorée, jamais une raison de ne pas démarrer.
- `sain` (l'import) refuse en plus : les clés `__proto__`, `constructor`, `prototype` ; un nombre infini (« 1e999 ») ; plus de `NOEUDS_MAX` valeurs (200 000 ; une partie : un millier) ; un texte de plus de `TEXTE_MAX` caractères ; une clé de plus de 80.
- Les préférences d'un export : rien que les clés de `PREFS`, rien que des valeurs connues (`PREF` ; jamais un nom du prototype) ; le nom du domaine nettoyé (`nettoyerDomaine`). `importer` n'écrit que les clés du jeu.
- Un export d'avant le carnet (pas de champ `carnet`) laisse le carnet de l'appareil tel quel (`lireExport` rend `carnet: undefined`) ; `carnet: null` le vide.
- L'état d'une mission (`etat`) n'est pas relu champ par champ : une reprise sur un état incohérent peut s'interrompre (main.js `reprendrePartie`), la partie se joue quand même. Banc `securite`.
(27/12/2026) `toutEffacer` efface aussi `tournee-generale-rencontres` (rencontres.js : qui nous connaît) ; cette clé n'est pas dans l'export.
(27/12/2026) Les travaux du domaine (travaux.js) : une clé à part (`travaux`, `enregistrerTravaux`, `travauxSains` : rien que des nombres sous des clés courtes), dans `aGarder`, `exporter`, `lireExport` (un export d'avant : ceux de l'appareil restent), `importer`, `toutEffacer` ; un essai (`?fin`) : en mémoire.

(26/12/2026) Les travaux gardent aussi `d` (les visiteurs du caveau : ce qui a servi, la commande en attente, leurs factures ; travaux.js) ; absent d'une sauvegarde d'avant : vide.

(27/12/2026) La mission 6 : `TOUTES` compte `mise` ; son état porte `vrac`, qui porte `portes` (main.js `reprendrePartie`) ; un état sans `vrac` se reprend quand même. La mission 3 garde `charge` ; une partie d'avant, sans ce champ, partie avec les palox : chargée. Le jeu fini : le mercredi 23 décembre, six missions gagnées.

(28/12/2026) Le jeu libre a sa clé à lui, `tournee-generale-libre` (`SAUVE.libre`, `enregistrerLibre`) ; `passerA(id)` change de partie en rechargeant la page sans rien effacer ; l'export, l'import et « recommencer » la comptent.

(31/12/2026, la robustesse) `SAUVE.refuse` : une écriture refusée par le navigateur (toutes passent par `garder`) ; main.js prévient le joueur une fois (panne.js). La version : `migrer(o, sorte)` relit tout ce qui porte `v` (`relu`, `migrerExport`) ; ne jamais changer `V` sans écrire le passage dans `MIGRATIONS` (`{ 1: { jeu: o => ..., restos, caisse, carnet, travaux, exporte } }` : de la version 1 à la 2, une sorte absente garde sa forme) ; sans chemin, la donnée est rendue telle quelle, donc ignorée comme avant. Le jeu libre est une partie nue, sans version. Aujourd'hui `V` vaut 1 et la table est vide : rien ne change. Banc `panne` (`PARTIE=migration`, `stockage`).
(31/12/2026) Ce qui est acquis au domaine, une clé à part : `tournee-generale-domaine-etat` (`acquis`, `enregistrerAcquis`, `acquisSains`) : les ceps taillés (`ta` : c, b, p) et la galerie murée (`gl`), sortis du `monde` de la partie ; dans `aGarder`, `exporter`, `lireExport` (relu par son propre contrôle : les rangs s'écrivent de « 0 » à « o », « < » et « > » compris, que `sain` refuserait), `importer` (un export d'avant : la clé ôtée, relus dans le `monde`), `toutEffacer` ; un essai (`?fin`) : en mémoire. `V` inchangé. Le jeu libre s'enregistre même une commande hors tournée chargée.

(01/01/2027) Une voiture du parking du Grand Panier partie à la fermeture (`parti`, quartier.md) n'est pas dans `ot` : à la reprise, elle est là, puis repart ou non selon l'heure. Prise pendant qu'elle est partie (une partie reprise la nuit), elle devient `pris` et ne revient pas.
(01/01/2027) Le banc `sauvegarde` prend au quartier une voiture qui n'est pas celle d'un client (`garees.find(g => !g.client)`) : la première de la liste repart à la fermeture.
