---
paths:
  - "src/journees.js"
---

# `src/journees.js`

Le bureau au fil des jours (Teddy, 28/11/2026 : « les tâches de la mission 1 doivent être validées et même d'autres fictives entre temps ; ça doit être interactif dans la vie de tous les jours ») : la tournée derrière nous (mission.js `valider`, au réveil d'après ou en lançant une autre mission), Le bureau ne la relance plus ; Ma journée devient `bureauJours` (telephone.js, et le navigateur du portable) : ce qui presse, la date et les compteurs, « Aujourd'hui » (la consigne du jour, ou les livraisons du jour des invitations), les restaurateurs rencontrés, « Fait » jour par jour (les cinq tâches de la tournée ; puis des rappels, commandes, règlements fictifs à leur heure, textes.js `JOURNEES.jours`) ; `debuts` (le jour où chaque mission a commencé, gardé avec la partie), `faits`, `livraisons`, `objectif`.

(12/12/2026) `ORDRE` compte `vrac` (la mission 5) ; sa consigne du jour (`VRAC.consigne`) tant que le chenin n'est pas livré.

(27/12/2026) `ORDRE` compte `mise` ; sa consigne : `MISE.consigne`.

(31/12/2026) `faits()` : la commande de la coopérative (mission 5) une fois signée, à son heure (`vrac.minSign`), « Signée en ligne » puis « Livrée » (`VRAC.fait`).
(31/12/2026) `taches` : ce qui attend aujourd'hui (rappels, visites, livraisons, travaux du domaine ajoutés), pour le sous-titre (`resume`), les tuiles et la consigne : « Rien de prévu au bureau » ne se dit que si rien n'attend (`consigneMission` : la consigne d'après la mission). La visite de l'Auberge du Moulin ne dit plus « À rappeler » (étiquette « Visite notée »).
(31/12/2026) En jeu libre, tant que la mission 1 n'est pas gagnée (`SAUVE.gagnees.tournee`), `faits` ne raconte pas la tournée (l'appli Missions la dit « à venir »).
(01/01/2027) Le rappel fictif de l'Auberge du Moulin (« d'ici quelques semaines », le jour de l'habillage) est retiré : elle a sa fiche dans « Prospects rencontrés » (restaurateurs.md) ; à sa place, un rappel planifié de l'Épicerie du Bourg.
