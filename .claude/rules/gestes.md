---
paths:
  - "src/gestes.js"
---

# `src/gestes.js`

(`MONTEES.sport` : monter dans la Vrille, plus bas, plus lentement, 01/12/2026.)

Gestes joués tout seuls, étape par étape : monter dans le tracteur (deux marchepieds), le van, une voiture (on s'assoit dos au siège, on rentre les jambes), l'enjambeur (son échelle), en descendre (Teddy, 25/11/2026 : « on dirait qu'il fait du toboggan » : `MONTEES`, temps par temps, `appuis` : un pied puis l'autre, une main puis le pied de l'autre côté ; descendre, c'est la montée à rebours, `versMontee`) (une portière bouge comme une vraie : la serrure se décolle, elle s'ouvre avec de l'élan et rebondit sur sa butée, se referme en accélérant et claque ; on la tient par la poignée, `battant`) ; au chai, entrer en véhicule par la grande porte et ressortir en marche arrière (`rouler` : le véhicule suit un chemin tout seul, physique suspendue) ; charger les piles de cartons de la palette du chai (dans les colonnes encore libres : on peut charger en plusieurs fois), les décharger devant un client (porte coulissante du van), remonter ; à l'épicerie, descendre chercher le chèque au comptoir (`cheque` : l'épicier parle, le chèque tenu des deux mains, rangé), remonter ; chez le prospect, descendre et aller le voir (`aborder`) ; entrer dans une boutique, en ressortir (`entrer`, `sortir` : les clients, `acteur`).

Pendant un geste, le joueur ne commande plus le personnage ; la caméra cadre la scène de côté.

Mission 3 : prendre l'échantillon au carton ouvert du chai (`echantillon`), le donner à l'œnologue (`donner`), tendre une bouteille (`tendre`, `bouteille` : nue ou habillée, tenue des deux mains) ; `entrer(porte, loin)` ; `cadrerEntre`.

À pied, on contourne aussi la remorque attelée (`jeu.aContourner`).

Caresser le chien (`caresser` : à genoux, la main sur sa tête ou son ventre).

Un véhicule dont le modèle a un `montage` (un vélo) : ses propres étapes de montée et de descente (velos.js : `MONTAGE`).

Un objet porté à deux mains (mission 4 : le portable, une pièce du matériel) : `objet`, `prendreObjet`, `poserObjet`.

Le car (`MONTEES.car` : par la porte avant, la main à la barre ; ses vantaux en guise de portière ; en mode WTF, son conducteur tombe par la porte).

Le van refait en fourgon (09/12/2026, engins.js `van`) : `MONTEES.van` lit `montee` (`x`, le flanc ; `z`, le bord arrière de la portière ; `F`, le plancher de la cabine) et `siege` du modèle, la main gauche au montant du pare-brise ; la porte coulissante glisse de la course du modèle (`glisse`, sinon `GLISSE`).
