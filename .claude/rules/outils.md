---
paths:
  - "src/outils.js"
---

# `src/outils.js`

Petits outils partagés : angles, tirage au sort reproductible (`hasard(graine)`), bruit de valeur (`bruit`, `hache`), transitions, montants (`eur`).

Le temps du jeu (Teddy, 26/11/2026 : « les pros qui attendent dehors comme des bouffons la nuit, ça n'existe pas ») : `dateJeu(jour, forme)` (le jour 0 est le mardi 8 décembre 2026 ; 'longue', 'courte' sans l'année pour le Registre phyto, 'semaine', 'chiffres', 'tuile'), `HORAIRES` et `ouvert(minutes, genre)` (commerce, restaurant, imprimerie, domaine : 7 h à 19 h 30 ; labo : 7 h à 18 h 30 ; tenancier, les restaurateurs du coin : 9 h à 19 h 30 ; solumatic : 7 h 40 à 18 h 45, de l'arrivée de Romane au départ du dernier, solumatic.js `horaire`) ; supermarche et tabac, le quartier des Varennes (quartier.js `ouvertQ` y ajoute le dimanche matin), `appelPossible(minutes)` (8 h à 20 h), `minutesOuvertes`, `jourDe`, `heureDe`.

Une seule source : tout ce qui ouvre ou ferme l'appelle.

Le calendrier (relecture de cohérence, 28/11/2026) : `jourSemaine`, `ferie` (Noël, jour 17 ; le jour de l'An, jour 24), `vacances` (vacances scolaires de Noël, du samedi 19 décembre au lundi 4 janvier, service-public.gouv.fr), `sorteEcole` ('ecole', 'loisirs', 'ferme') : l'école et les vélos d'enfants, Solumatic (pas les jours fériés), la tonnellerie (du lundi au vendredi), le parvis du domaine (du lundi au samedi, pas le dimanche) ; le bourg dort la nuit (passants et attablés à leurs heures, la rumeur de la place avec eux). ; `eglise` : l'église Saint-Vincent, de 8 h 30 à 18 h 30 (02/12/2026).

Les jours (02/12/2026) : `JOURS` (mairie et tonnellerie du lundi au vendredi ; supermarché et tabac, leurs heures du dimanche matin) et `ouvertLe(minutes, genre)` (les heures, les jours, les fériés ; sans calendrier, comme `ouvert`) ; `HORAIRES.mairie`, `HORAIRES.tonnellerie`. quartier.js `ouvertQ` et tonnellerie.js passent par lui (les mêmes heures, vérifié minute par minute sur 40 jours) ; restaurateurs.js `ouvertR` aussi.

(09/12/2026) `HORAIRES.cooperative` (de 8 h à 17 h 30) et `JOURS.cooperative` (du lundi au vendredi, fermée les fériés) : la cave coopérative et sa CUMA (cooperative.js, `ouvertLe(m, 'cooperative')`).
