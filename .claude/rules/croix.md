---
paths:
  - "src/croix.js"
---

# `src/croix.js`

Le faubourg de la Croix (Teddy, 28/12/2026 : « tu vas rajouter des quartiers dans les mêmes conditions d'avant avec un remplissage cohérent »). L'entrée de ville, au nord de la départementale, entre l'allée du domaine et le calvaire du bourg : avant, la route longeait un pré vide et une file de peupliers, la ville s'arrêtait net. C'est ce qu'on voit en premier en sortant du domaine. Des noms inventés (`NOMS`), aucun chiffre, aucune date, aucune marque. Tout est à y = 0.

## Où (`PLAN_X`)

x de -78,4 à 18 (le trottoir haut ; le parvis du calvaire jusqu'à x = 25), z de -14,6 (`ZN`, le nu du mur du fond) à 4 (`ZF`, le nu des clôtures et des façades à l'alignement) ; la chaussée commence à z = 6,5 (`ZC`). **Rien au nord de z = -16** : les tournières des vignes du Clos et de la Croix (z = -25), l'enjambeur et le tracteur de la mission 2 y tournent ; le sentier des Tournières (z de -15,95 à -14,95) est une bande de gravier à plat, sans boîte. **Rien qui arrête à l'ouest de x = -78,6 pour z de -6 à 6,5** : le tracteur et sa remorque coupent ce coin en entrant dans l'allée du domaine (monde.js n'y plante pas le peuplier pour la même raison) ; la sente de l'allée y est une bande de gravier sans bordure ni dalle.

Pas de rue neuve, aucune ligne dans `lieux.reseau` : tout donne sur la départementale.

- **Le trottoir** (`trottoir(xa, xb)`, par zone) : des pavés gris à 11 cm, une bordure de pierre, un caniveau pavé sur la rive de la chaussée ; abaissé à 5,5 cm devant chaque entrée de cour (`bateaux` : le portail du vigneron, la placette, le porche du relais, la cour de la tourelle, le passage du collectif), deux rampants à chaque bateau. À l'ouest, la sente de gravier qui longe l'allée du domaine depuis son portail ; à l'est, le parvis de pavés du calvaire, au niveau du trottoir du bourg (x = 25) qu'il rejoint. La ligne de marche des habitants : z = 5,12 (`marche`), entre les bacs posés contre les façades (jusqu'à z = 4,77) et les arbres du trottoir (à partir de z = 5,56) : déplacer un bac, un arbre ou un réverbère, c'est relancer les bancs `croix` (« rien sur la ligne de marche ») et `habitants`.
- **Deux passages piétons** (`passages`) : devant la première maison de la bande (x = -46,4 ; au sud, un palier de pavés à plat jusqu'au chemin des Grands Champs) et sur le plateau de l'entrée du bourg (x = 8 ; relief.js `BOSSES` `bourg-ouest`, qui n'a pas bougé : ses bandes sont peintes à 16 cm), en face de la bouche de la rue de l'îlot des Vendangeurs (15 ; 10).
- **L'entrée d'agglomération** : le panneau « LE BOURG » à listel rouge est au bout ouest du trottoir (-78,1 ; 4,5), barré de rouge au dos. L'ancien, en (24 ; 4,2), ne peut pas bouger (il est dans les 200 premiers du registre) : monde.js y écrit « CENTRE-BOURG » à listel noir. La limite à 50, le plateau et ses panneaux (rang 8) restent où ils étaient : la conduite assistée, les voitures et le car passent comme avant.
- **Sept réverbères** de fonte (z = 5,92, le bras au-dessus de la chaussée), **quatre arbres** dans leur grille (z = 5,86). **Ni arbre ni réverbère au bord du trottoir de x = 7 à x = 24** : le banc `poteaux` y lance le van (z de 4,15 à 6,05) sur le panneau du bourg en (24 ; 4,2).
- **Les peupliers de l'alignement** (monde.js, z = -3,5) : tirés, pas plantés de x = -72 à -14, sauf les deux de la placette (vers x = -62 et -52). Les chênes d'avant restent : (-60 ; -10) à côté de la forge, (-45 ; -13) dans le premier jardin de la bande, (-20 ; -16) sur le sentier. Le tirage du monde ne bouge pas (l'empreinte du registre : 1550506343).

## Les bâtiments (quinze, quinze gabarits), d'ouest en est

- **Le Domaine des Peupliers** (`vigneron`, `chai`), un vigneron voisin : la maison de tuffeau à l'étage, deux lucarnes, volets lie-de-vin, en retrait derrière un muret de 0,9 m ; le chai, bas et long, pignon sur la cour (porte de grange, l'enseigne peinte, une lanterne) ; le portail de 4,8 m entre deux piliers ; des barriques, des caisses, le vieux pressoir à vis, la niche et son chien ; derrière, la treille, le potager, le bûcher. Du côté de l'allée du domaine : la réclame peinte sur le long mur du chai, la porte de la cour, deux fruitiers.
- **La placette de la Croix** : du stabilisé autour de la croix de fer du carrefour (monde.js : elle n'a pas bougé), un carré de pavés à son pied, les deux peupliers, un banc, une corbeille, un sapin en pot ; **l'abri du car** (la ligne 12 passe devant sans s'arrêter : autocar.js n'est pas touché ; quatre poteaux, deux parois vitrées, un banc, le plan de la ligne, une guirlande) et son poteau d'arrêt « La Croix » ; au fond, **la Forge de la Croix** (`forge` : moellons, grande porte, la cheminée qui fume, la girouette au coq, l'enclume sur son billot, le bac de trempe, le râtelier de fers, une grille finie) ; la camionnette du ferronnier.
- **Quatre maisons de faubourg en bande** à l'alignement (`bande-lucarne` tuffeau, `bande-etroite` deux étages, `bande-basse` moellons à deux lucarnes, `bande-ocre` enduit) : leur seuil, leur boîte scellée, leur bac contre la façade ; derrière, un jardin clos de murs chacune (le chêne, le fil à linge, le potager et la cabane, `bande-buanderie`).
- **L'ancien relais de poste** (`relais-ouest`, `relais-est`, `relais-remise`) : deux ailes de moellons sans toit (`toitG: () => []`) sous un seul grand toit à trois lucarnes, le porche entre elles (3,8 m de large, 3,45 m sous le linteau de chêne ; ses solives, ses chasse-roues, sa lanterne, la plaque gravée) ; on passe dessous à pied et en voiture (`lieux.croix.porche`, dans `lieux.toits` : la caméra reste sous les solives) ; la cour (l'auge et la pompe, un tilleul, les bacs, deux voitures) et la remise aux deux portes cochères.
- **La maison à la tourelle** (`tourelle`, `tourelle-remise`) : en retrait derrière sa grille ; la tourelle d'escalier à huit pans au milieu de la façade (9,3 m, sa poivrière d'ardoise, sa porte, deux fenêtres notées pour le soir) ; des buis, deux ifs ; la cour, la remise, une voiture.
- **Le petit collectif ancien** (`collectif`, `collectif-remise`) : deux étages, cinq travées, bandeaux, garde-corps de fonte, six boîtes aux lettres ; le passage d'enrobé entre deux piliers ; derrière, la cour (deux voitures, trois bacs, le fil à linge, la remise).
- **Le parvis du calvaire** : des pavés autour du calvaire de pierre (monde.js), un banc.
- **Le fond** : un mur de moellons de 1,7 m d'un seul tenant, six portes de jardin (du décor), le sentier des Tournières jusqu'au parvis.

## Construction

`construireCroix(K)` (monde.js, après le nord) avec les outils de faubourgs.js (`outilsQuartier`), graine 281226, rang 14 du registre (24 objets : 7 réverbères, 12 poubelles, 2 boîtes aux lettres, 2 panneaux, 1 corbeille), `SOLS_X` (relief.js). Deux zones (à l'ouest et à l'est de x = -27,4) pour `mailler` : la portée de tous les quartiers (`QUARTIER`), une copie des sols dans le maillage de loin. Rien n'est animé dans ce module.

`lieux.croix` : `maisons`, `garees` (sept voitures, toutes dans les cours), `flaques`, `fenetres`, `mobilier`, `reperes` (huit : le quartier, le sentier, le domaine, l'arrêt, la placette, la forge, le relais, la tourelle), `quartiers` (un, pour habitants.js), `vie`, `plan`, `porche`, `abri`, `placette`, `forge`, `enclume`, `relais`, `bande`, `tourelle`, `collectif`, `parvis`, `niche`, `groupes`.

## La vie

Un quartier de plus pour habitants.js (`faubourg-croix`, au bout de la liste, son propre tirage : `graine` ; il s'éveille à 82 m de son milieu, `r` 56 et `loin` 26 : dès le portail du domaine, pas depuis sa cour ; un groupe de fenêtres de plus, tiré après les autres), dix habitants nommés (textes.js `HABITANTS`) : Augustin le ferronnier (à l'enclume les jours ouvrés), Ferdinand le vigneron (il balaie sa cour, charge des cartons le samedi), leur causette de 17 h 30, Sidonie sur le banc de la placette, Perrine et Eulalie à leur seuil, Gaspard et Apolline qui attendent le car sous l'abri le matin, Hortense au porche et aux bacs du relais, Anatole à sa grille, Clotilde aux bacs du collectif et sur le banc du calvaire ; quatre flâneurs, sept moineaux sur la placette, un chat sur le mur du vigneron puis sur celui du collectif, le chien de la niche. **Personne ne traverse la départementale** : tous les points du réseau et toutes les zones des flâneurs sont au nord de la bordure (le banc le vérifie).

## Branchements

monde.js (l'import, l'appel, les peupliers, `hiver`, `flaquesNuit`, `lieux.croix`, `lieux.toits`, le panneau « CENTRE-BOURG »), main.js (les voitures garées, à la suite de toutes, portée 110 m), habitants.js (le quartier et ses fenêtres, au bout), relief.js (`SOLS_X`, `chausseeH`), textes.js (`HABITANTS`). pilote.js, autocar.js, vehicules.js, mobilier.js, gps.js : rien (les repères et les couleurs du plan sont pris tout seuls).

## Banc

`node scripts/essai.mjs croix 1280x720` (juste avant `faubourgs`, dans `npm run verifie`). `VUES=nom,nom` (ou `toutes`) `HEURES=jour,matin,soir,nuit,neige` : des captures seules ; `SANSVUES=1` : ni captures ni conduite. Défauts remis : `DEFAUT=borne` (une boîte à cheval sur le trottoir et la chaussée : « rien sur la chaussée » et « le trottoir » échouent), `DEFAUT=mur` (le collectif sans sa boîte : « les bâtiments » et « à pied » échouent).

(01/01/2027) Les barriques du relais sont bombées (modeles.js `futBombe`).
