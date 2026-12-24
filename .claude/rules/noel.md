---
paths:
  - "src/noel.js"
---

# `src/noel.js`

Noël au village (24/12/2026 ; Teddy : « améliore l'environnement, ajoute tous les détails qui peuvent compter dans le jeu et rends-le légendaire »). Le jeu se passe du 8 au 25 décembre : le bourg le sait. `construireNoel(K)` (monde.js, juste avant de fermer l'atlas des enseignes ; son propre tirage au sort `hasard(241226)` : celui du monde ne bouge pas) rend `{ lieux, uni, etape, maj(c), regler(q), forcer(e), allumer(k), etapeA, allumeA }` ; `monde.noel`, `lieux.noel`, `CL.noel`.

## Ce qui est posé

- **La place** : le grand sapin (9,4 m ; `lieux.sapin` : (88, -44), dans la boucle à sens unique, à l'ouest de la fontaine) : son bac de bois, sa barrière basse (la boîte de collision : 2,9 m de côté), neuf étages de feuillage (chacun en deux : le haut raide garde son vert sous la neige, la jupe du bas la porte au bout des branches : `cl_hiver` suit la pente), 74 boules, la guirlande dorée en festons, l'étoile (matière `T.lampe` : elle luit dès l'heure dorée), sept cadeaux, 250 ampoules. Les rideaux de lumière (des stalactites inégales, blanc froid) au bord des toits des maisons de la place et de la mairie.
- **Les rues** : neuf guirlandes en travers de la départementale, d'une façade de la rangée nord à celle d'en face (`lieux.travees` : les deux bouts, le point le plus bas ; une étoile ou un flocon de lumières au milieu, tour à tour ; rien sous 5 m : l'enjambeur, 4,4 m, et le car passent) ; quatre plus courtes dans la rue de la place ; à son entrée, la banderole « JOYEUSES FÊTES » (deux cases de l'atlas des enseignes, dos à dos : `K.enseigne`) ; une ligne de lumières au bord du toit d'une maison sur trois (chaude, froide ou de couleur, d'après sa place : `hache`).
- **Les portes et les boutiques** : une couronne sur la porte de quatre maisons sur cinq, une branche de sapin en festons au-dessus de certaines ; sur la corniche de chaque devanture, une guirlande de sapin, ses nœuds rouges, ses lumières de couleur. La fiche de chaque maison vient de monde.js (`MAISONS_NOEL`, une ligne dans `maison()` : place, cap, largeur, hauteur, porte, devanture, souche de cheminée).
- **Étape 2** (le jeudi 10) : deux chalets du marché de Noël, fermés, sur l'herbe de part et d'autre de la rue de la mairie (`lieux.chalets` ; leurs boîtes, retirées tant qu'ils n'y sont pas ; `sansHerbe`), les deux étoiles et la branche de la mairie, les ifs de l'église enguirlandés (rien d'autre sur l'église), le sapin de l'école dans sa cour (près de la grille : on le voit de la place ; l'enceinte est déjà une boîte), les maisons de la rue du Chevet.
- **Étape 3** (le samedi 12) : le domaine (l'arche du portail soulignée de lumières, une couronne sur chaque pilier des deux côtés, un rideau chaud au bord du toit du chai, une ligne à celui de la maison), la coopérative (le bord de l'auvent du caveau), le château (une couronne de lumières au cordon de mâchicoulis de chacune des six tours, le mur de la cour, les maisons du village). L'Auberge du Moulin et ses voisines (`champs`) : dès l'étape 1.

Rien n'est posé au sol ailleurs que le sapin, les deux chalets (trois boîtes, hautes, posées par `plusTard` : le tirage des herbes ne bouge pas) et le sapin de l'école. Rien sur une chaussée, un trottoir, le réseau des routes, un chemin d'écolier ni celui de l'agent municipal (banc `noel` : 1,9 m au moins de l'axe d'une route, 1,2 m d'un chemin de piéton). Déplacer le sapin : le chemin des écoliers qui traverse la place en biais, de (88, -50,5) à (100,5, -32,2), est la contrainte (monde.js, `CHEMINS_ECOLE`).

## Le décor monte au fil des jours

`etapeA(minutes)` : 1 les mardi 8 et mercredi 9, 2 à partir du jeudi 10, 3 à partir du samedi 12 (tout est en place avant les portes ouvertes ; `?fin` : tout). Par zone (`bourg`, `domaine`, `champs`, `coop`, `chateau` : `lieux.zones`), trois maillages : l'essentiel (`MAT`, porte une ombre, `porteurs`), les détails (`MAT`, sans ombre ; cachés au palier faible), les lumières. Dans chacun, les morceaux sont rangés par étape (`userData.plages` : la fin de chaque étape dans l'index) : une étape de plus, c'est `setDrawRange` plus long, et les boîtes des chalets remises (`col.remettre`). En tête du maillage des détails du bourg, les glaçons des toits (hiver.md) : la plage commence après eux tant que la neige ne tient pas (`userData.tete`, `glace` : `ETAT.neige` au-dessus de 0,45).

## Les lumières

Pas de vraie lampe. `MAT_LUM` (une `ShaderMaterial` à elle, sans morceau de three.js ; dans la scène dès la construction : compilée avec le reste, aucun programme compilé en cours de jeu, banc `noel`) : additive, sans écriture de profondeur, des tons d'écran. Chaque lumière est un carré (quatre sommets au même point, `aCoin`, `aLum` : rayon, phase, sorte, force) :
- une ampoule (sorte 0) : tournée vers la caméra, avancée de 16 cm vers elle (devant son ampoule éteinte), un cœur et un halo au pixel ; jamais sous un pixel et demi de rayon (de loin elle grossit et pâlit d'autant : la même lumière, sans clignoter) ; elle scintille doucement, chacune à son rythme (`UNI.uTemps`), une sur six cligne lentement ;
- une tache au sol (sorte 1) : sous le grand sapin, devant les chalets, au pied des tours.

`uAllume` (`allumeA(minutes, nuit)`) : éteintes le jour (le maillage caché), allumées de 16 h 50 à 8 h 40, à 60 % tant qu'il fait jour, pleines la nuit. `uVue` (la hauteur de l'image en pixels fois la focale), `uBrume` (le brouillard de la scène, un peu repoussé : une lumière perce la brume). Le post-traitement (rendu.js) leur donne leur halo. Les ampoules éteintes (un petit cône clair) ne sont posées que sur les guirlandes des rues et les sapins, dans les détails.

## La vie

`maj(c)` à chaque image (main.js `majNoel`, dans `avantRendu` : en jeu comme à l'accueil ; `c` : minutes, caméra, hauteur de l'image, sansVue, loin, brume) : l'étape du jour, les uniformes, ce qui est montré (rien dans une pièce sans vue : le bureau du chai, Solumatic, l'église ; de la maison du domaine, on voit le portail par les fenêtres ; les détails à moins de 75 m de la boîte de la zone). `regler(q)` : le palier (faible : ni détails). Essais : `CL.noel.forcer(e)` (0 : l'étape du jour), `CL.noel.allumer(k)` (`null` : l'heure).

## Banc

`node scripts/essai.mjs noel 1280x720` : les étapes au fil des jours (plages de dessin, boîtes des chalets), les cinq zones, les 14 guirlandes au-dessus de 5 m, les boîtes loin du réseau et des chemins des piétons, le joueur qui bute sur la barrière, aucun passant dedans en 40 s, les lumières (éteintes à midi et 16 h 30, allumées à 17 h 30, pleines à 22 h, les pixels vifs de la place avec et sans), rien dedans, aucun programme compilé, l'hiver (hiver.md), le coût avec et sans sur la même image, le palier faible ; captures `essais/noel/`. Mesures : mesures.md.
