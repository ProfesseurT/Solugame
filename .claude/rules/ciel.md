---
paths:
  - "src/ciel.js"
---

# `src/ciel.js`

Le ciel de décembre (24/12/2026 ; Teddy : « version maximale (texture, jouabilité et style) » ; avant, un aplat mauve et douze nuages en polygones durs). `creerCiel()` rend `{ groupe, dome, regler(n, d, brume) }` ; monde.js le pose (`ciel`, `ciel.userData.dome`) et l'appelle dans `nuit(n, d)`.

Un dôme (une sphère de 800 m, 32 x 16, dessinée après le décor : seuls les pixels restés vides sont calculés ; main.js le met à l'échelle de la vue et le fait suivre la caméra). Un seul appel de dessin, comme avant (les nuages en polygones en faisaient un de plus).

- **Le dégradé** (aux sommets) : l'horizon a la couleur de la brume (`uBrume`, la même que le brouillard : le paysage s'y fond sans couture), puis `uMilieu`, puis `uZenith`. Les couleurs par heure sont des tables en tête du fichier : `CLAIR` (le jour d'hiver, bleu pâle), `DORE_MATIN` et `DORE_SOIR` (crème puis bleu, sans passer par le mauve), `AUBE` (rosée) et `CREPUSCULE` (orangé, bleu sombre) à mi-chemin de la nuit, `NUIT` (bleu profond), `GRIS` (le ciel couvert). `regler` les mêle d'après `n` (la nuit, main.js `nuitA`), `d` (l'heure dorée, `doreA`), `ETAT.matin` et `ETAT.couvert` (meteo.js). `uBande` : dans la brume et sous la neige, l'horizon blanc monte plus haut.
- **Le soleil** : son halo et son disque, dans la direction des ombres (`SOLEIL`, modeles.js) ; blanc à midi, doré le soir, rouge en se couchant ; au crépuscule le disque descend un peu (`uAstre` ; la lumière, elle, garde sa direction) puis s'éteint ; voilé, il pâlit (`uMeteo.y`).
- **La lune** : là où est la lumière de la nuit (la même direction), un croissant épais, ses mers, sa lueur ; elle paraît quand `n` passe 0,55.
- **Les étoiles** : rondes, une sur quelques centaines de cases, teintées, chacune scintille à son rythme (`uTemps`).
- **Les nuages** (le bruit des matières, `BRUIT`, aucune texture de plus) : un voile haut en traînées étirées (`uMeteo.z`) et des cumulus (`cl_masse` ; couverture `uMeteo.x` : 0,3 un beau jour, 1 un ciel bouché), qui dérivent ; plus clairs du côté du soleil (la masse comparée à ce qu'elle est un peu plus loin vers lui : deux lectures de plus, laissées de côté au palier faible, `uFin`), leur bord qui s'allume à contre-jour, rosis au couchant (`uNuL`, `uNuO`), fondus dans la brume à l'horizon. Dix lectures du bruit par pixel de ciel au plus.
- **Le temps couvert** : `regler` grise la couleur de la brume qu'on lui passe (elle sert ensuite au brouillard), la blanchit dans la brume du matin et sous la neige, et rend ce que le temps laisse à la lumière (`soleil`, `hemi`, `couvert`, `gris` : monde.js les applique au soleil et à la lumière du ciel).

Aucun programme n'est recompilé quand l'heure ou le temps changent : tout passe par des uniformes. Le tirage au sort du monde n'a pas bougé (monde.js rejoue les tirages des anciens nuages). Banc `meteo` (le ciel bleu à midi, gris sous la neige, bleu profond la nuit ; captures).
