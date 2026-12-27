---
paths:
  - "src/ciel.js"
---

# `src/ciel.js`

Le ciel de décembre (24/12/2026 ; Teddy : « version maximale (texture, jouabilité et style) » ; avant, un aplat mauve et douze nuages en polygones durs). `creerCiel()` rend `{ groupe, dome, regler(n, d, brume) }` ; monde.js le pose (`ciel`, `ciel.userData.dome`) et l'appelle dans `nuit(n, d)`.

Un dôme (une sphère de 800 m, 32 x 16, dessinée après le décor : seuls les pixels restés vides sont calculés ; main.js le met à l'échelle de la vue et le fait suivre la caméra). Un seul appel de dessin, comme avant (les nuages en polygones en faisaient un de plus).

- **Le dégradé** (aux sommets) : `uMilieu` puis `uZenith` ; l'horizon, lui, est posé par le pixel après la courbe des tons (voir « L'horizon » plus bas). Les couleurs par heure sont des tables en tête du fichier : `CLAIR` (le jour d'hiver, bleu pâle), `DORE_MATIN` et `DORE_SOIR` (crème puis bleu, sans passer par le mauve), `AUBE` et `CREPUSCULE` (un milieu bleu, un haut bleu sombre : seul l'horizon reste chaud) à mi-chemin de la nuit, `NUIT` (bleu profond), `GRIS` (le ciel couvert). `regler` les mêle d'après `n` (la nuit, main.js `nuitA`), `d` (l'heure dorée, `doreA`), `ETAT.matin` et `ETAT.couvert` (meteo.js). `uBande` : dans la brume et sous la neige, l'horizon blanc monte plus haut.
- **Le soleil** : son halo et son disque, dans la direction des ombres (`SOLEIL`, modeles.js) ; blanc à midi, doré le soir, rouge en se couchant ; au crépuscule le disque descend jusqu'à l'horizon (`uAstre`, 0,4 ; la lumière, elle, garde sa direction) et s'y fond dans la brume ; voilé, il pâlit (`uMeteo.y`).
- **La lune** : là où est la lumière de la nuit (la même direction), un croissant épais, ses mers, sa lueur ; elle paraît quand `n` passe 0,55.
- **Les étoiles** : rondes, une sur quelques centaines de cases, teintées, chacune scintille à son rythme (`uTemps`).
- **Les nuages** (le bruit des matières, `BRUIT`, aucune texture de plus) : un voile haut en traînées étirées (`uMeteo.z`) et des cumulus (`cl_masse` ; couverture `uMeteo.x` : 0,3 un beau jour, 1 un ciel bouché), qui dérivent ; plus clairs du côté du soleil (la masse comparée à ce qu'elle est un peu plus loin vers lui : deux lectures de plus, laissées de côté au palier faible, `uFin`), leur bord qui s'allume à contre-jour, rosis au couchant (`uNuL`, `uNuO`), fondus dans la brume à l'horizon. Dix lectures du bruit par pixel de ciel au plus.
- **Le temps couvert** : `regler` grise la couleur de la brume qu'on lui passe (elle sert ensuite au brouillard), la blanchit dans la brume du matin et sous la neige, et rend ce que le temps laisse à la lumière (`soleil`, `hemi`, `couvert`, `gris` : monde.js les applique au soleil et à la lumière du ciel).

Aucun programme n'est recompilé quand l'heure ou le temps changent : tout passe par des uniformes. Le tirage au sort du monde n'a pas bougé (monde.js rejoue les tirages des anciens nuages). Banc `meteo` (le ciel bleu à midi, gris sous la neige, bleu profond la nuit ; captures).

## Les retouches du 24/12/2026 (l'audit de la lumière)

- **L'horizon** : la brume est posée par le pixel, après `tonemapping_fragment` et `colorspace_fragment`, par la même fonction que le brouillard du paysage (`cl_brume(uBrumeE, d)`, modeles.js ; `uBrumeE` : la brume en tons d'écran, comme `fogColor`). Sa part : toute à l'horizon, plus rien à `0,15 + uBande` de hauteur (avant : 0,24, aux sommets). Avant, l'horizon du ciel passait par la courbe des tons et pas le brouillard (three.js le pose après) : plus sombre le jour, plus saturé la nuit, sans la même lueur du soleil ; dans la brume du matin, les collines noyées se découpaient en clair sur le ciel (le liseré). Les nuages descendent plus bas (`fond` : de 0,02 à 0,13) : la caméra du jeu ne voit guère que les quinze premiers degrés du ciel.
- **Le crépuscule et l'aube** : le ciel était prune sur toute sa hauteur. La cause : `CREPUSCULE.milieu` était du même rose que l'horizon (la brume de l'heure, entre l'orangé et le bleu nuit), le voile haut rose partout (`mix(uNuO, uNuL, 0.88)`), le zénith n'arrive qu'au-dessus de ce que montre la caméra, et l'étalonnage bleuissait le tout. Maintenant : milieu bleu, haut bleu sombre, et les nuages ne prennent la couleur du soleil que de son côté (`cl_crep`, d'après `uNuit` : au plus fort à mi-chemin de la nuit).
- Banc `meteo` (3 bis) : à 19 h 15, 19 h 30, 7 h et 6 h 50, le haut du ciel plus bleu que rouge vers le soleil et à l'opposé, l'horizon plus rouge que bleu ; la brume du matin sans saut à la crête des collines.

(27/12/2026) Le panorama (`panorama(renderer, t)`, appelé par main.js `avantRendu` sur ordinateur, hors palier bas) : le même ciel, nuages, halo et brume compris, sans le disque du soleil ni les étoiles, peint en 256 x 128 en virgule flottante avec ses réductions ; `UNI.tCiel`. Refait une fois par seconde au plus, tout de suite quand l'heure ou le temps sautent. Le même shader que le dôme (`CL_PANO`, `DEGRADE` partagé) : changer le ciel change les deux. Sans texture flottante : rien, l'ancien dégradé.
