---
paths:
  - "src/travaux.js"
---

# `src/travaux.js`

Les travaux du domaine (27/12/2026 ; Teddy : « tu vas mettre en place des missions annexes liées au métier de vigneron afin de rendre le jeu encore plus complet »). Six missions annexes, facultatives, qu'on fait quand on veut entre les missions ou le jeu fini ; chacune revient le lendemain matin. Elles ne touchent ni les étoiles, ni l'heure (le temps passe comme le reste), ne bloquent aucune mission.

| Travail | Où | Le geste | La récompense |
|---|---|---|---|
| `ouillage` | la halle du chai, cinq barriques du rang du haut (`OU`) | ôter la bonde, verser à l'ouillette, arrêter au ras (la jauge : de 0,94 à 1) | le bilan |
| `soutirage` | la halle, la pompe entre la quatrième et la cinquième cuve (`SO`) | brancher le tuyau, ouvrir la vanne, lancer la pompe, l'arrêter quand le vin se trouble au regard (`tT`), fermer | le bilan |
| `palissage` | la première parcelle du domaine, un rang du milieu, son bout nord | trois piquets à la masse (frapper quand elle est en haut : `s` >= 0,78), deux agrafes chacun, le fil retendu cran par cran (de 0,72 à 0,9) | le bilan |
| `lavage` | l'aire (`lieux.aire`), le nettoyeur contre le muret ouest (`LA`) | amener le tracteur du domaine entre les murets (`surAire`), huit plaques de boue en trois postes (`POSTES`) | le bilan |
| `caveau` | la cour, à l'est du vieux chêne (`CA` : là où sera le bar des portes ouvertes) | un couple de passage : servir le vin demandé (verres.js), répondre à sa question, trois fois | un, deux ou trois cartons vendus (55, 115 ou 185 € hors taxe) |
| `colis` | la halle (une table, `CO`), puis le tabac-presse des Varennes | trois colis de trois bouteilles d'après leur bon (étape 1), portés au van devant le chai (étape 2), déposés au point relais | 92,50 € hors taxe |

Le bilan : une à trois étoiles (`terminer(W, etoiles, texte, euros, marc)`) dans la bannière, une phrase, une réplique de Marc ; la vente va aux ventes du jour (`c.payer`). Les succès (succes.js, famille `domaine`) : `tv-<id>` la première fois, `tvTous` (les six), `tvOr` (paliers 1, 3, 6 : les bilans à trois étoiles), `tvFaits` (3, 12, 30 : le compteur, aussi une statistique).

Comment on les trouve : le tableau des travaux sur la façade du chai, au sud de la porte du bureau (`TABLEAU`, « Lire le tableau » : tous connus, `E.t`) ; en passant devant (l'étiquette du travail : `chercher`, `offre`, `proposer`) ; l'appli Missions (`ligneMissions` : « Travaux du domaine », à découvrir, à faire, en cours, fait aujourd'hui, les étoiles, « Y aller » : `action('tv-aller', id)` lance le GPS et range le téléphone) ; le GPS (`lieux.travaux.reperes`, posés dans le constructeur) ; une balise discrète (`baliser` : le travail connu à faire le plus proche, de 6 à 60 m, à pied).

Jamais en travers d'une mission : un travail n'est proposé que si la mission en cours ne fait rien d'autre (`c.stable()` : main.js, `enCours().stable` ou son étape `debut`), à ses heures (`HEURES` 7 h 30 à 18 h 30 ; les visiteurs 10 h à 18 h), pas fait aujourd'hui (`aFaire`, `E.j`) ; les visiteurs jamais quand les portes ouvertes occupent la cour (`c.cour()`), ni le premier soir tant que le tableau n'est pas lu ; le dépôt des colis aux heures du tabac (`c.tabacOuvert`).

Le geste (comme taille.js) : `commencer(W)` lance une étape sans fin de gestes.js (`avancer`) ; tant qu'elle dure, `gestes.actif` cache les autres étiquettes et suspend la sauvegarde de la partie. On touche les étiquettes posées sur les objets (`choix(liste, partout)` : quatre au plus, `toucher` ; `partout` : un toucher ailleurs, pour arrêter de verser ou frapper) ; au clavier et à la manette les flèches changent de choix, E ou A valide (`clavier`, `valider`), Échap arrête (`quitter`), le manche poussé aussi. Le téléphone ouvert, la carte de fin : `c.libre()` faux, le geste finit. `ranger` remet tout (`W.fin()`, la jauge, les étiquettes, les mains) : un travail arrêté en route ne compte pas et se reprend du début. La jauge (`jauge`, index.html `#tv-jauge` : une barre, sa zone, le regard du tuyau), l'information (`info` : le compteur, le bon, la question), le verdict (`verdict`). Le personnage : `marcher`, `tourner`, `mains(dt, d, g, penche)` (les mains vont à des points du monde, `joueur.outil`, anim.js ; `penche` : la pose de la taille), `mondeMain`. La caméra : `camera(dt)` (avant celle de la halle : main.js), `W.vue(pc, pr, large)` (large : l'écran en hauteur), `raccord`.

Chaque travail est une classe (`Travail` : `lieu`, `portee`, `offre`, `construire`, `debut`, `maj` (vrai : fini), `fin`, `vue`, `monde`) ; ses objets sont créés à la demande dans son groupe (`groupe()`), une fois. Dans le monde hors du geste (`maj`, deux fois par seconde : `W.monde(cam, minutes)`) : le tableau, le nettoyeur et sa boîte, la table des colis dans la halle (visible avec `monde.halleChai`, sa boîte ; elle n'arrive ni ne part sous les yeux : `la`), la barrique du caveau et le couple (deux `Pieton`, `vivre` à chaque image tant qu'ils sont là : ils appellent, regardent le joueur, repartent par le portail). Les colis chargés ne prennent aucune colonne du van (mission.js compte les colonnes visibles).

La sauvegarde, à part de la partie (sauvegarde.js `travaux`, `enregistrerTravaux` ; la clé `tournee-generale-travaux`) : `E = { v : connus, f : fois faits, j : le jour (jour + 1), m : le meilleur bilan, e : l'étape des colis (et `colisf`, leurs fautes), t : le tableau lu }`, écrite à chaque changement ; dans l'export et l'import de « Ma partie », effacée par « recommencer de zéro » ; le jeu fini (`?fin`) : en mémoire.

Vérité : ce qui est dit du métier est en tête du bloc `TRAVAUX_DOMAINE` de textes.js, à faire relire par un vigneron. Rien n'y est dit de nos applis ; les ventes ne passent par aucune appli ; le personnage ne boit pas.

Banc : `node scripts/essai.mjs travaux` (`CL.travaux` ; `SANSVUES=1` sans les captures) : la découverte, les six travaux par le vrai chemin, le lendemain, les fautes, le téléphone, Échap, le manche, la mission occupée, la nuit, la cour prise, « Continuer », l'export, une valeur abîmée, la légèreté ; captures `travaux-*`.
29 contrôles, verts en 390 x 844 et en 1280 x 720. Prouvé en remettant deux défauts : `stable: () => true` (main.js) rougit « la mission occupée » ; `W.fin()` ôté de `ranger` rougit le téléphone ouvert en plein geste, Échap et le manche, et « rangé » à la fin de l'ouillage, du soutirage et du lavage. Le banc ne touche que ce qu'on voit (`X.toucher` attend que l'étiquette soit posée à l'écran) : un choix hors du cadre en 390 de large le rougit (la table des colis, vue en enfilade quand l'écran est en hauteur).

Pièges rencontrés : la caméra de la halle est posée au-dessus des barriques et ne les voit pas (l'étiquette de l'ouillage est posée au-dessus du joueur, et le geste a sa propre caméra, en plongée par-dessus le rang) ; le chien suit partout (`chercher` passe avant sa caresse) ; `tendre(m, a, b)` a son propre vecteur (a et b peuvent être les vecteurs partagés) ; le couple du caveau et la table des colis ne paraissent que hors du champ.
