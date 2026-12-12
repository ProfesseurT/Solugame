---
paths:
  - "src/chat.js"
---

# `src/chat.js`

Le chat du domaine (Teddy, 12/12/2026 : « création d'un chat et de toutes les intéractions cools avec ») : Mildiou (textes.js `CHAT.nom`), un chat de gouttière roux tigré et blanc, les yeux ambre, environ 25 cm au garrot. Le détail de sa robe et de ce qu'il fait est en tête du fichier.

Le modèle reprend l'architecture du chien (chien.js exporte `Forme`, `loft`, `affiner`, `boule`, `cone`) : un SkinnedMesh de 30 os sur la matière des personnages (le poil : `Z.barbe`), construit au premier passage près du domaine ; 8 044 triangles. Os : `BASSIN` 0, `DOS`, `POITRINE`, `COU`, `TETE`, `MACH`, `LANGUE`, les oreilles, la queue `Q1` à `Q4`, `YEUX` 13 (les paupières : se plissent, se ferment), les pattes 14 à 29 (`JAMBES`). Les pattes sont dessinées pour `L_DESSIN`, puis mises à l'échelle des vraies longueurs (`AV`, `AR`) et épaissies (`EP`). Conventions : un os de patte vers -y, rotation.x positive le porte en arrière ; un os de queue vers -z, rotation.x positive le lève ; rotation.x positive du corps baisse le nez.

Postures mélangées (`W[]`, `VIA` entre elles) : `DEBOUT`, `ASSIS` (la queue à plat autour des pattes), `PAIN`, `ROND` (en boule sur le flanc), `FLANC`, `SURDOS`, `ETIRE`, `AFFUT`, `DOSROND`, `VOL`, `PORTE` ; les pattes des postures debout, assis, pain, affût, dos rond, étirement posées par cinématique inverse une fois (`ikPatte`) ; aux allures (`V_PAS`, `V_TROT`, `V_GALOP`), les pieds posés au sol (`majPieds`) ; le plus bas des `CONTACTS` touche le sol.

Sa vie : une file de plans (`aller` : `va`, `saut`, `faire`) ; `choisir` tire ce qu'il fait (son tirage `hasard`) ; bloqué en chemin plus d'une seconde, un détour d'1,4 ou 2,4 m sur le côté libre (`contourner`, quatre au plus par trajet), puis il renonce. Les perchoirs : `MURETS` (les deux murets du portail, y 1,1 ; `versMuret`), `CHENE` (le banc rond du vieux chêne), `BARRIQUES` (en haut des barriques du chantier) ; `descendre`. Il reste dans la `COUR`, jamais dans une boîte du décor au sol (`libreDecor`, `pointLibre`, `libre`).

Les capots (main.js `capots` : le tracteur et le van du domaine, `VEH_CAPOT`) : un véhicule garé dans la cour depuis peu, personne dedans (`arret`) : `versCapot` (le tracteur par le garde-boue, puis le capot à 2,1 m ; le van, le capot en pente) ; il y dort ; le trajet est abandonné si le véhicule bouge ou si l'on y monte (`majCapot`) ; on y monte, il bouge ou il est déplacé de plus de 0,6 m : `sauterDuCapot` (« Mraou ! », à côté, jamais dessous), `tomberDuCapot`.

Le chien (`contreChien`) : il dort contre lui endormi (`versChien`) ; le chien debout à moins de 1,5 m : le dos rond, la queue gonflée (`gonfle`), il feule (« Pfffch ! »), puis file sur un perchoir. Les moineaux (parvis.js `vols`, `chasser`) : l'affût, le derrière qui frétille (`fremit`), le bond ; ils s'envolent toujours (parvis.js : ils fuient le chat, à 0,75 m quand il est à l'affût, 2,2 m sinon). Un véhicule qui roule vers lui (main.js `mobiles`, `evaluer`, `horsDe`, `refuge`, `fuir`) : il détale, jamais dans l'emprise. Les gens (`horsDeGens`).

Les heures (`heures`) : la nuit, sur la couverture du chien (`COUVERTURE`, le chien rentré) ; ses yeux brillent face à la caméra (`yeuxNuit` : deux disques sur l'os `YEUX`, une instance aux couleurs RGBA comme les flammes du mode sport, particules.js `Flammes` : leur programme, compilé au démarrage ; un simple maillage en compilait un de plus la première nuit, banc `lissage-rendu`) ; certains matins, une souris (`majSouris`, un maillage MAT) devant la porte de la maison (`CADEAU`), lui assis à côté (`cadeau`) ; vue, le joueur le dit (`cadeauVu`, `CHAT.cadeau`). Un saut dans le temps le pose où il doit être. Les portes ouvertes (`fete`, repris du chien) : sur le muret de l'ouest, à l'écart.

Le joueur (`action(p)` : 'caresser', 'prendre' ou 'poser' ; main.js `actionChat`) : la caresse (`debutCaresse`, `pendantCaresse`, `finCaresse`, `caresse.debout` sur le muret, `dureeCaresse`, `teteMonde`, `etqJ` ; gestes.js `caresser`) : il ronronne (`ronronne`, `son.chat('ronron')`), plisse les yeux, donne des coups de tête ; couché, parfois le piège du ventre (« Aïe ! »). Juste après (état `apres`), au sol ou sur le muret : « Prendre le chat dans les bras » (`debutPrise`, `centre`, `prise` ; porté : `porte`, `porteur`, `suivrePorteur`) ; après quelques secondes il se tortille (`tortille`) et saute (`sauterDesBras`) ; « Poser le chat » (`pose`) ; `lacher` (on monte dans un véhicule, on entre quelque part, on prend autre chose). Les bulles : `CHAT.bulles` (sur lui, `etq`), les répliques du joueur (`c.dire`).

Sons (audio.js `chat(nom, k)`) : miaou, mraou, mrrp, ronron, feule, saut, atterrit.

Dessiné, animé et portant son ombre à moins de 70 m de la caméra ; plus loin, rien n'est calculé, sauf un véhicule qui fonce sur lui ; sa tache de contact (`taches`). Essais : `percher(nom, x, etat)` le pose sur un perchoir. Banc `chat`.
