---
paths:
  - "src/manege.js"
---

# `src/manege.js`

Le manège de la place (Teddy, 27/12/2026 : « créer un manège sur la place du village qui s'illumine la nuit, et le personnage peut faire du manège si il le souhaite »). « Le Manège aux Sarments », sa foraine Rosalie : inventés. Gratuit, facultatif.

## Sa place

`MANEGE` : centre (94,6 ; -37,9), au sud de la fontaine, dans le triangle à l'intérieur de la boucle : le seul grand vide de la place. Rayon 3,02 m (la marche), 3,3 m au toit ; la caisse en (90,45 ; -40,6), l'accès à l'ouest (`acces`), à côté de la caisse et non devant (la caméra derrière le joueur buterait dessus). Autour : l'axe de la boucle, le cercle de l'enfant à vélo (velos.js), la fontaine ; ne pas le grossir. Le chemin des écoliers qui passait là passe par le nord de la fontaine, aussi long qu'avant (monde.js, `CHEMINS_ECOLE` ; plus long, la garderie finirait trop tard : banc `ecole`).

## Le modèle

`construireManege` (monde.js, après Noël) : le plancher et le mât, trois groupes de montures (un par phase : ils montent et descendent en décalé, un maillage chacun), le chapiteau, la couronne et la caisse fixes, les peintures (une texture : `peindre`), les lumières, un maillage de loin. Neuf montures (`MONTURES`) : six robes de chevaux, un sanglier, une carpe, une barrique couchée où l'on s'assoit. Deux sont gardées libres pour le joueur (`joueur`) : le manège s'arrête toujours avec l'une d'elles devant la marche (`prochain`). La toile est en enduit (`T.enduit`) : c'est ce qui la fait blanchir sous la neige.

## La nuit

Aucune lampe. Les ampoules, leurs halos et la lueur au sol sont un seul maillage additif (`UL`, son chenillard). Les chevaux, les peintures et ceux qui sont dessus se réchauffent par la couleur (`color`) de matières à eux (`mat`, `matP`, `chaude`) : le même programme que celles du jeu, rien n'est recompilé. Le joueur prend cette matière le temps de son tour et la rend (`fin`).

## Sa vie

Ouvert de 10 h à 23 h (outils.js `HORAIRES.manege`), des enfants le jour, des adultes le soir (`GENS`) ; il tourne une quarantaine de secondes, s'arrête, repart. Ses lumières suivent celles de Noël (`allumeA`) ; fermé, plus douces. L'orgue : audio.js `manege(k, v)`, une valse écrite pour le jeu ; muet quand la radio du véhicule ou la sono jouent.

## Le tour

`monter` est un geste (`gestes.lancer`) : ni sauvegarde ni téléphone pendant, on reprend à pied. Pas à pas : l'accès, l'arrêt, le plancher (`etage`, relief.js, levé pour lui seul), en selle, trois tours (deux avec prefers-reduced-motion, plus lents et sans grand mouvement), descendre. E, l'étiquette ou Échap abrègent. Toucher ailleurs ou tourner la caméra change de vue (`changer` : de face, par-dessus l'épaule, de la place). Succès `manege`.

## Banc

`node scripts/essai.mjs manege 1280x720` ; `VUES=1` : les captures seules ; `DEFAUT=chemin|monture|horaire|nuit|matiere|etage`.

(31/12/2026, l'audit) Les cavaliers du soir (`SOIR`) : jusqu'à 20 h 45 en semaine, 22 h 30 le vendredi et le samedi (`quand(hm, js)`) ; le manège tourne toujours jusqu'à 23 h, la foraine à sa caisse. Banc `manege` (un mercredi à 22 h, un vendredi à 21 h 30).
