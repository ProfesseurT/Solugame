---
paths:
  - "src/mission3.js"
---

# `src/mission3.js`

La mission 3 « L'habillage », le jeudi 10 décembre, le lendemain du traitement (Teddy, 24 et 25/11/2026) : le message de l'imprimerie Saint-Vincent ; à pied, une bouteille du carton ouvert du chai (l'échantillon ; main.js `jeu.carton`) ; au labo d'œnologie, l'échantillon donné à Hélène ; son bulletin arrive 25 s plus tard (Messages) ; pendant ce temps, Marc, le salarié, sort la remorque du hangar et la charge, devant le domaine, au bord de l'allée (`jeu.remorque.preparer`), et le dit quand on revient au domaine (`annonce`) ; la fiche Viticode (`verifier` : refuse ce qui ne correspond pas au bulletin, et dit pourquoi), publiée, testée, le QR code personnalisé (le titre « Ingrédients » et la valeur énergétique ne s'enlèvent pas), téléchargé, envoyé ; le BAT validé (`accord`) ; en tracteur, et lui seul, devant le timon : Marc attelle, on reste au volant (`atteler`), puis il rentre à la maison (par le portail) ; à l'imprimerie, dans la zone d'activités, on dételle dans la cour (`deteler`) ; Julien rentre les six palox au chariot élévateur, la ligne tourne ; l'habillage prend l'après-midi : on rentre dormir (main.js `dormir` : `reveil`), ou six heures passent (`HABILLER`) ; le message de l'imprimerie (la photo d'une bouteille habillée, le lien de sa fiche ; `sms`) ; la remorque rechargée de palox habillés, tournée vers la sortie (`jeu.remorque.habillee`) ; on va la chercher en tracteur : il se met en travers, recule, Julien attelle (`reprendreRemorque`, `lieux.entrepot.virage`) ; on la ramène au chai, posée dans la cour derrière le portail (`deposer`, `lieux.remorque.chai`) ; Marc, qui attendait devant le chai sur le transpalette (main.js `jeu.marc` : il est venu pendant qu'on reprenait la remorque, loin), rentre les six palox au chai (`marc`) : quand le dernier est posé, la mission est gagnée (carte de fin : viticode.fr).

Quand on fonce sur lui en véhicule, Marc s'écarte d'un saut, du côté libre, en criant (main.js `esquiver`).

L'objectif est recalculé d'après l'état ; arrivé trop tôt quelque part, on entend ce qui manque.

La nuit : labo (18 h 30), Marc et imprimerie (19 h 30) fermés : aides, `HX.objectifs.nuit`, la balise sur la maison ; bulletin et BAT attendent l'ouverture ; la ligne tourne six heures d'ouverture (`minutesOuvertes`) ou une nuit dormie.

Le véhicule qu'il faut (`vehiculeVoulu` : le tracteur, pour atteler, une fois que Marc a dit qu'elle est prête, ou pour la reprendre ; pas pendant Viticode).
