---
paths:
  - "src/outils.js"
---

# `src/outils.js`

Petits outils partagés : angles, tirage au sort reproductible (`hasard(graine)`), bruit de valeur (`bruit`, `hache`), transitions, montants (`eur`).

Le temps du jeu (Teddy, 26/11/2026 : « les pros qui attendent dehors comme des bouffons la nuit, ça n'existe pas ») : `dateJeu(jour, forme)` (le jour 0 est le mardi 8 décembre 2026 ; 'longue', 'courte' sans l'année pour Soluphyto, 'semaine', 'chiffres', 'tuile'), `HORAIRES` et `ouvert(minutes, genre)` (commerce, restaurant, imprimerie, domaine : 7 h à 19 h 30 ; labo : 7 h à 18 h 30 ; tenancier, les restaurateurs du coin : 9 h à 19 h 30 ; solumatic : 7 h 40 à 18 h 45, de l'arrivée de Romane au départ du dernier, solumatic.js `horaire`) ; supermarche et tabac, le quartier des Varennes (quartier.js `ouvertQ` y ajoute le dimanche matin), `appelPossible(minutes)` (8 h à 20 h), `minutesOuvertes`, `jourDe`, `heureDe`.

Une seule source : tout ce qui ouvre ou ferme l'appelle.

Le calendrier (relecture de cohérence, 28/11/2026) : `jourSemaine`, `ferie` (Noël, jour 17 ; le jour de l'An, jour 24), `vacances` (vacances scolaires de Noël, du samedi 19 décembre au lundi 4 janvier, service-public.gouv.fr), `sorteEcole` ('ecole', 'loisirs', 'ferme') : l'école et les vélos d'enfants, Solumatic (pas les jours fériés), la tonnellerie (du lundi au vendredi), le parvis du domaine (du lundi au samedi, pas le dimanche) ; le bourg dort la nuit (passants et attablés à leurs heures, la rumeur de la place avec eux). ; `eglise` : l'église Saint-Vincent, de 8 h 30 à 18 h 30 (02/12/2026).

Les jours (02/12/2026) : `JOURS` (mairie et tonnellerie du lundi au vendredi ; supermarché et tabac, leurs heures du dimanche matin) et `ouvertLe(minutes, genre)` (les heures, les jours, les fériés ; sans calendrier, comme `ouvert`) ; `HORAIRES.mairie`, `HORAIRES.tonnellerie`. quartier.js `ouvertQ` et tonnellerie.js passent par lui (les mêmes heures, vérifié minute par minute sur 40 jours) ; restaurateurs.js `ouvertR` aussi.

(09/12/2026) `HORAIRES.cooperative` (de 8 h à 17 h 30) et `JOURS.cooperative` (du lundi au vendredi, fermée les fériés) : la cave coopérative et sa CUMA (cooperative.js, `ouvertLe(m, 'cooperative')`).

(09/12/2026, lissage) La typographie française à l'affichage : `typo(s)` (l'espace ordinaire avant « : ; ! ? » et « » », après « « », entre un nombre et ce qu'il compte, dans « 7 h 30 » devient insécable, U+00A0 ; dans les milliers, la fine insécable U+202F de `toLocaleString('fr-FR')` ; un tiret suivi d'un chiffre, « F-2026-0098 », reçoit un gluon invisible, U+2060 ; chaque règle repassée sur son résultat ne change rien) et `typographie(racine)` (le texte déjà là, puis tout ce qui s'écrit dans la page, par un observateur des mutations sur les nœuds de texte, jamais les styles ni les scripts ; main.js l'appelle sur `document.body` au démarrage). Les textes du jeu restent écrits avec des espaces ordinaires (textes.js) ; au téléphone, Chrome coupait la ligne avant le « : » (« une nuit de sommeil / : un traitement »), entre « 1 » et « prospect », au tiret d'un numéro de facture. Les bancs relisent le texte avec des espaces ordinaires (scripts/essai.mjs, en tête) ; `lissage-jeu` lit les nœuds tels qu'ils s'affichent.

(24/12/2026) `nomDomaine()` : provisoire dans le lot du partage (« Domaine du Clos Libre »), à remplacer par celle du lot qui rend le nom personnalisable.
(24/12/2026) Le domaine au nom du joueur : `DOMAINE_DEFAUT`, `nomDomaine()`, `domaine(forme)` (`du`, `au`, `Le`, `maj`, `tete`, `court`, `sms` dans l'alphabet GSM, `exp` l'expéditeur du SMS en 11 caractères), `nettoyerDomaine` (balises ôtées, lettres, chiffres, espace et « ' & . , - », 40 caractères, '' si rien n'en reste), `nommerDomaine(t, garder)` (la clé `tournee-generale-domaine` du navigateur, ôtée pour le nom par défaut ; prévient `quandDomaine` et le succès `tg-succes` « domaine-nomme »), `D` et `lierDomaine` (les places du nom dans textes.js : un caractère de la zone privée par forme, remplacé à la liaison et à chaque changement). L'article vient du premier mot (`MASC`, `FEM`, `VOY`, `PLUR` ; sinon un nom propre : « de », « chez »). Le nom par défaut n'est écrit qu'ici (le banc `domaine-nom` le contrôle sur `src/`).

(24/12/2026, audit de sécurité) `nettoyerDomaine` coupe entre deux caractères entiers (une lettre hors du plan de base ne laisse pas sa moitié). Le nom garde « & » et l'apostrophe : il n'est sûr dans du HTML qu'échappé (`esc`), ce que le banc `securite` vérifie dans chaque écran avec un nom fait pour se voir (« Clos &amp d'Or &lt B »). Deux formes de plus pour l'accord quand le nom est le sujet : `D.nt` (« nt » au pluriel) et `D.ses` (« ses », « leurs ») : « Les Vignes de l'Évêque vous invitent à leurs portes ouvertes » (la lettre du publipostage, textes.js `PORTES.courrier`). Une forme de plus : l'ajouter à `D`, à `ORDRE_D`, et élargir les deux plages `[\ue000-\ue008]`.

(26/12/2026) `HORAIRES` et `JOURS` : `pharmacie` (de 9 h à 19 h 30, jamais le dimanche : `dimanche: [0, 0]`), `sante` (de 8 h 30 à 18 h 30) et `poste` (de 9 h à 17 h), du lundi au vendredi, `station` (de 7 h à 20 h, tous les jours) : les vitrines et la croix du quartier du Stade (services-vie.js).
(27/12/2026) `HORAIRES.boucherie`, `JOURS.*.ferme` (un jour de repos par semaine, 1 : le lundi), lu par `ouvertLe`.
(27/12/2026) `HORAIRES` et `JOURS` : `fleuriste`, `coiffeur`, `librairie`, `cafe`, `fromager` (les vitrines du Clos du Bourg, clos.js).

(28/12/2026) `HORAIRES.mediatheque` (de 10 h à 18 h 30) et `JOURS.mediatheque` (fermée le dimanche et le lundi) : la médiathèque de l'Échiquier (ilot.js).

(31/12/2026) `CADENCE.pas(maintenant)` : l'intervalle minimal entre deux images du jeu d'après l'écran (le plus court intervalle entre deux rappels, qui remonte doucement ; un rappel sur k, k le plus petit qui laisse 9 ms) : 60 Hz 60, 90 Hz 90, 100 Hz 100, 120 Hz 60, 144 Hz 72 ; une mesure aberrante retombe sur l'ancien seuil de 10,5 ms. Banc `panne` (`PARTIE=cadence` : neuf écrans simulés, avec gigue et horloge à la milliseconde ; `DEFAUT=cadence` : le seuil fixe).
(31/12/2026) `JOURS.tenancier` : les restaurateurs du coin ferment les jours fériés (`ouvertLe`).
