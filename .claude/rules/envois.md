---
paths:
  - "src/envois.js"
---

# `src/envois.js`

Les envois à la carte graphique, étalés (27/12/2026 ; Teddy : « une expérience plus fluide »). three.js envoie une forme ou une texture à la première image où elle se dessine. `Envois` (main.js `rendre`, en jeu et dehors seulement) regarde 20 enfants de la scène par image, un tour tous les 14 m parcourus (à l'arrêt, rien : chercher sans cesse coûtait 3 à 5 % de processeur au téléphone), met en file ce qui n'a pas encore servi à moins de `RAYON` (185 m au palier moyen) et en envoie un peu à chaque image (`PAR_IMAGE`, 160 Ko : une forme, ou des textures).

- Le porteur : un maillage dont la matière est une liste vide ; three.js envoie ses tampons en parcourant la scène et ne dessine rien (ni programme, ni appel de dessin). Les textures : `renderer.initTexture` (que scripts/allege-three.mjs garde, puisque `src/` la nomme).
- Les gens (`pret`, main.js `ombrePerso`) : créé à plus de 40 m, un personnage n'est montré qu'une fois sa forme partie, en fondu ; les 24 enfants de l'école partaient en une image. De près, ou dans les 30 images qui suivent un saut de la caméra, il est là tout de suite.
- Mesuré (banc `apparitions`, `ENVOIS=1`, palier moyen, une page neuve), le plus gros envoi d'une image : départementale 3 995 puis 1 640 Ko, coopérative 1 476 puis 620, château 302 puis 171. Ce qui reste au-dessus de 1 Mo : une grande texture peinte (les vitrines), qui part d'un seul morceau.

(01/01/2027) Ne jamais lire `.image` d'une texture peinte en code (modeles.js `texturePeinte`) : la lire la peint. `voir` la lisait avant de regarder si elle était déjà partie, `avant` après l'envoi pour sa taille : chaque texture était peinte deux fois (la seconde pour rien, dans une image du jeu) et son canevas gardé. On passe par `userData.octets`. Compté au banc `lissage-rendu` (« les textures peintes en code », `DEFAUT=repeinte`) : sur 11 textures envoyées, 10 peintes deux fois et 11 canevas gardés avant ; 0 et 0 après (`userData.peintes`, `userData.gardee()`).
