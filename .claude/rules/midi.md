---
paths:
  - "src/midi.js"
---

# `src/midi.js`

Le Midi (Teddy, 27/12/2026 : « c'est DES nouveaux quartiers raccordés à ce qui existe déjà et qui soit pertinent [...] tu peux faire des maisons et des habitations de toutes sortes [...] surtout tout doit être relié sur des routes qui sont cohérentes aussi »). Le sud de la ville, entre la Croix-Verte (faubourgs.js) et l'avenue du Stade (services.js). Tout est à y = 0. Des noms inventés (`NOMS`), aucun chiffre, aucune date, aucune marque.

## Le boulevard du Midi (`AXE`, `PLAN_M`)

De S1 (-89 ; 134), le bout de la rue de la Croix-Verte, à S2 (3 ; 138), le bout ouest de l'avenue du Stade. L'axe est une liste de points `[x, z, demi-largeur]`, lissée (`LISSE`) ; `enX(x)` rend l'axe et la demi-largeur, `zT(x, s, l)` un point du trottoir (s : 1 au nord, -1 au sud), `points`, `ecarte`, `bande`, `trottoir` dessinent le long de lui. 5,2 à 5,4 m à l'ouest, 5 m entre l'auberge (z = 138) et le moulin (z = 144,5 : le moulin est en (-36 ; 147) ; le bâtiment en (-16 ; 162) est la grange de la Vrille), 6,2 m à l'est.

- À l'ouest (x de -89 à -69,5) : l'enrobé, deux trottoirs, un passage piéton, un banc, la boîte à livres, deux arbres.
- La placette des Grands Champs (x de -69,5 à -31) : une place partagée en petits pavés, d'un seul niveau, la voie lisible à ses pavés plus clairs entre deux files de pierre ; un panneau de zone de rencontre à chaque entrée, quatre réverbères. On y roule à 4 m/s (relief.js `PARTAGEE`, lue par `vitesseBosse` : la conduite assistée et la croisière au doigt ; z > 135,6 : l'arrêt de l'auberge n'est pas ralenti). monde.js `hameau()` : l'ardoise de l'auberge, le banc, le puits et deux fruitiers ont été rangés hors de la voie (`deplacee` : leur boîte ne les rejoint qu'une fois les herbes semées, le tirage du monde ne bouge pas).
- À l'est (x de -31 à 3) : l'enrobé, deux trottoirs de 1,8 m, une bande plantée de tilleuls au sud, l'axe en pointillés, trois passages piétons (celui du cimetière compris).
- Rue de la Croix-Verte : un dos-d'âne en x = -128,5 (relief.js `BOSSES` : `croix-verte`), ses deux panneaux au rang 8.

Le réseau (`lieux.midi.reseau0`, trois lignes) : le boulevard (`cout` 1,1 : par lui, l'auberge serait à trois mètres près aussi loin du bourg que par la départementale ; il finit en (7 ; 138), le premier nœud de l'avenue), le chemin des Grands Champs vers l'ouest (3,5) et vers l'est (4,5), en biais. Ces deux coûts gardent la Croix-Verte par la rue des Carriers depuis le domaine. Aucun trajet de mission ni de prospect ne change (1 225 comparés).

## Les habitations (dix-neuf bâtiments, dix-neuf gabarits)

- Au nord du boulevard : `residence`, la résidence du Moulin (deux étages, une cage d'escalier bardée, huit balcons au sud, des terrasses, trois places en long derrière une haie, l'abri des vélos et des bacs). **Rien avant z = 116,4 au nord, de x = -53 à -5** : l'enjambeur y tourne au bout des rangs des Grands Champs (mission 2 ; la première version, à z = 112,4, l'arrêtait ; le banc le vérifie ; `cube` et `cube-aile`, un pavillon récent.
- Au sud : `soixante` et `soixante-garage`, un pavillon des années soixante-dix (parement, porche, volets de bois, la niche et son chien).
- Sur l'avenue, au nord : le clos Marguerite (`clos-1` à `clos-4`, `clos-o1`, `clos-o2`, `clos-e1`, `clos-e2`), huit petites maisons d'aînés autour d'un jardin commun ouvert par une arche ; quatre maisons de ville mitoyennes (`ville-angle`, `ville-cochere`, `ville-moellons`, `ville-neuve`) et leurs jardins clos ; `perche`, un pavillon surélevé des années soixante-dix (garage en bas, escalier droit, balcon).
- Sur l'avenue, au sud : `architecte` (une boîte blanche, une boîte de bois en travers qui abrite la voiture, un mur de béton, le bassin bâché).
- Les terrains, libérés par services.js (les trottoirs de l'avenue sont à lui) : x de 4 à 42 et de 52,6 à 91, z de 112 à 133 ; x de 24 à 41, z de 143 à 176.

## Les jardins, le square

Les Jardins du Moulin (x de -40,6 à -25,6, z de 152,6 à 184,4) : six jardins ouvriers (cabanon, récupérateur d'eau, trois planches chacun : poireaux, choux, mâche, fèves, paille, tuteurs), l'épouvantail, la serre, la ganivelle qu'on enjambe ; au nord, le verger partagé, sa pompe, son banc, le compost. Le chemin de gravier (x = -23) descend jusqu'à la grange de la Vrille : rien ne doit gêner sa sortie, au sud. Le square des Cabrioles (x de -20,3 à -11,6, z de 144,7 à 156,8) : la tour et son toboggan, deux balançoires, le bac à sable, deux jeux à ressort, une lisse basse.

## Construction

`construireMidi(K)` (monde.js, juste après les faubourgs, avant les services) avec les outils de faubourgs.js : `outilsQuartier(K, { rang, graine, sols, lieux, vie })` rend `sole`, `ruban`, `lot`, `terrain`, `poserLogis`, `lampadaire`, `mailler`... (sortis de `construireFaubourgs` sans rien y changer). Rang 9 du registre (46 objets : 4 lampadaires, 7 réverbères, 5 corbeilles, 7 panneaux, 15 poubelles, 8 boîtes aux lettres), graine 271226, `SOLS_M` (relief.js : le dernier rangé l'emporte). `vitre` pose une grande vitre et la note dans `fenetres` si elle est éteinte (un numéro de logement par appartement : chacun ses heures). Deux zones (le boulevard ; le bord de l'avenue), leur silhouette à plus de 125 m (`mailler(zones, 0.27, 0.55)`) ; leurs sols, à part, se voient jusqu'à 250 m (de la colline, les rues ne s'effacent pas).

`lieux.midi` : `maisons`, `garees` (sept voitures), `flaques`, `fenetres`, `mobilier`, `reperes` (sept), `quartiers` (pour habitants.js), `vie`, `residence`, `clos`, `ville`, `jardins`, `parcelles`, `square`, `plan`.

## La vie

Deux quartiers de plus pour habitants.js, quatorze habitants nommés (textes.js `HABITANTS`). `midi-moulin` : Marius (il bine), Gisèle (son jardin, le banc du verger), Noémie (les bacs, les cartons du samedi), Lison (le banc du square), Samir (devant son garage), Edgar ; six enfants au square le mercredi, le week-end et pendant les vacances (`gamin`), trois flâneurs, sept moineaux, un chat sur un cabanon, le chien de la niche. `midi-avenue` : Violette et Achille, Bertille aux jardinières, Yvonne, Farid et Rosalie, Honoré, Capucine ; trois flâneurs, six moineaux à la mangeoire, un chat sur le muret. Pas de promeneur de chien : habitants.js ne sait pas en faire marcher un.

## Branchements

monde.js (l'import, l'appel, `hiver`, `flaquesNuit`, `lieux.midi` et le réseau, `hameau()`), main.js (les voitures garées, à la suite de toutes), habitants.js (`quartiers`, les fenêtres), relief.js (`SOLS_M`, `PARTAGEE`, la bosse), textes.js, faubourgs.js (`outilsQuartier`, `MURS`, `PLAQUE` ; la palette du bout de la rue et la sente retirées).

## Mesures

Palier haut, 1280 x 720, `CL.bench(90)`, avant puis après (triangles, ombres comprises ; avant : la station, la place et le centre de secours étaient là) : le boulevard vers l'est 202 → 212 appels, 585 → 683 k ; vers le moulin 152 → 186, 449 → 587 k ; l'avenue 186 → 181, 543 → 601 k ; la placette 97 → 117, 258 → 353 k ; la cour du domaine 190 → 190, 482 → 489 k ; la place du bourg 213 → 211, 867 → 874 k.

## Banc

`node scripts/essai.mjs midi 1280x720` (après `faubourgs`). `VUES=nom,nom HEURES=jour,soir,nuit,neige` : des captures seules ; `COUT=1` : le coût seul. Défauts remis : `DEFAUT=borne` (une boîte au milieu du boulevard : la chaussée et huit trajets échouent), `DEFAUT=mur` (la résidence sans sa boîte : deux contrôles échouent). Le cycliste du chemin des Grands Champs y est écarté : face à face avec lui sur 4,6 m, le tracteur en conduite assistée attend sans fin (déjà avant ce lot : quatre trajets sur huit).
