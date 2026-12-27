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

Lissage du 09/12/2026 (la tête dans le toit, mesurée sommet par sommet, chapeau compris, banc `lissage-gens`) : le van, on se hisse en rentrant la tête, assis au bord du siège (`assis` 0,8, tourné de trois quarts), puis on pivote vers l'avant (la tête passait 11 cm dans le toit en entrant debout ; 2 cm dessous maintenant) ; l'enjambeur, la cabine n'a que 1,49 m sous plafond : à la porte, la main sur la poignée, on s'accroupit sans s'approcher (le toit déborde au-dessus du palier), on entre baissé (`baisse` 0,3 au lieu de 0,55 : le buste moins penché, la tête moins en avant) ; la tête passait 32 cm dans le bord du toit, elle reste dessous. Les deux gestes durent ce qu'ils duraient (le van 1,57 s, l'enjambeur sa porte en 1,6 s) : un geste plus long décale l'heure d'une tournée entière (huit montées et descentes), et le banc `parcours` en van arrivait à La Treille à 19 h 30, fermée.

(12/12/2026) `caresser(bete, dire, fin)` sert au chien et au chat : la durée (`bete.dureeCaresse`, 5,2 s sinon) et debout (`bete.caresse.debout` : le chat sur le muret ; anim.js `poseCaresse`, la main tendue sans s'agenouiller). Le chat dans les bras : `prendreObjet` et `poserObjet`, comme un objet porté (main.js `actionChat`).

(12/12/2026) `MONTEES.chariot` : monter sur le chariot élévateur de la coopérative (face au poste, la main au montant, le pied sur le plancher, assis puis tourné vers l'avant). `tomber` : un véhicule sans portière (le chariot) est toujours « ouvert » ; on tombe sur le sol sous soi (`solA` : sur le plateau de la coopérative, à 20 m ; avant, à y = 0).

(26/12/2026) Le tracteur a une cabine : `MONTEES.tracteur` ouvre sa portière (`m.porte`, charnière avant), monte les trois marches, passe la tête basse sous le pavillon et s'assoit ; la portière se referme. Environ une seconde de plus qu'au poste ouvert.

(26/12/2026) `passage(a, b)` : le passage du porteur (`PASSAGE`, pieton.js), du véhicule à la place des cartons, posé en descendant et levé à la fin du geste ; un `Passant` qui s'y trouve fait deux pas de côté (d'un côté, puis de l'autre si un mur le retient), celui qui arrive attend au bord et regarde ; rattrapé, il est poussé, jamais traversé. Chargement au chai compris, sauf le tracteur attelé resté dehors. `decharger` : les cartons d'une livraison d'avant pas encore rentrés (`mission.deposes`), le nouveau rang se pose devant eux.
