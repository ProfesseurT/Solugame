---
paths:
  - "src/ecole.js"
---

# `src/ecole.js`

L'École des Tilleuls qui vit (Teddy, 26/11/2026 : « il manque une école dans ce village et des enfants ; dans une enceinte fermée ; ils rentrent ; aucune interaction ; l'école sera belle et les enfants divers ») : 24 enfants de 3 à 11 ans (perso.js : `age` en années), trois adultes de l'école, un parent par foyer qui accompagne ; l'emploi du temps déduit de l'heure (jour 0 mardi : garderie 7 h 30, arrivées vers 8 h 20, classe, récréations 10 h et 15 h, cour après la cantine, sortie 16 h 30, garderie jusqu'à 18 h 30 ; mercredi le centre de loisirs ; samedi et dimanche personne ; hors de la vue chacun est reposé d'après l'heure) ; les jeux (balançoires, toboggan, ressorts, sable, corde, marelle, ronde, ballon, billes, chat perché, banc rond, balade), changés d'une récréation à l'autre (`repartir`) ; le portail qu'un adulte ouvre et referme (`gardien`), la porte, la cloche, l'horloge, les classes vues par les fenêtres (`peindreClasses`) ; les chemins de la maison au portail (`lieux.ecole.chemins`, les passages piétons) ; dans la rue, un obstacle pour les voitures et la conduite assistée (`obstacles`, main.js `OBSTACLES` et `AUTOS`) ; ce ne sont pas des passants (ni verre, ni étiquette, ni mode WTF).

Créés à moins de 200 m (un par image), cachés à plus de 120 m, rien de calculé à plus de 215 m ; `CL.ecole.coupe` (l'école sans personne, pour mesurer).

(09/12/2026) Les billes et les aiguilles de l'horloge sont à facettes (`flatShading`) et colorées par instance, comme les particules et les débris : leur programme est compilé au démarrage ; l'école, créée en approchant, en compilait deux en pleine image (28 à 40 ms). Rien ne change à l'image (des boîtes et des billes de 2 cm).

(31/12/2026, l'audit) Sur le chemin, à l'entrée et vers sa place d'attente, qui marche ne rentre plus dans qui marche devant lui du même côté (`frein` : il ralentit, s'arrête 45 cm derrière, jamais plus de 8 s ; `tFrein`) ; les enfants d'un foyer se suivent à 45 cm. Dans la cour et à la sortie, rien de changé. Banc `ecole` : de 7 h 58 à 8 h 32, aucune paire fondue trois secondes (12 avant).

(01/01/2027) Dans la cour et à la sortie aussi. Trois moyens, le débit du portail gardé (19 enfants sortis en trois minutes, avant comme après) : des couloirs (`couloir` : quatre au portail, trois à la porte ; `frein` y tient une file par couloir, un frein sur une seule file divisait le débit par deux) ; le pas de côté (`ecart`, dans `avancer` : l'enfant qui court garde sa vitesse et contourne qui est devant lui) ; l'enfant sorti qui attend son parent va se mettre à côté de lui (avant : tous au même point devant le portail). Paires × secondes à moins de 30 cm : midi 84 → 12 à 26, la sortie 240 → 11 à 20 ; ce qui reste vient des jeux (ronde, chat perché). Banc `ecole`, `DEFAUT=fondus` (`sansEcart`) le remet.
