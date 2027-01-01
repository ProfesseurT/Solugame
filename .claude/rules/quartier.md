---
paths:
  - "src/quartier.js"
---

# `src/quartier.js`

Le quartier des Varennes (Teddy, 29/11/2026 : « on va faire passer une nouvelle route derrière le domaine, en retrait, avec un joli supermarché inclu dans une petite zone d'habitations à immeubles, pas très hautes. avec un tabac et une gare de bus. ») : derrière le domaine, au nord des chemins de vigne (x de -150 à 64, z de -112 à -185, sur le terrain encore plat).

La rue des Varennes s'embranche sur la route du château (le point 126 de relief.js `ROUTE`, un raccord qui suit le talus) et file vers l'est jusqu'à une placette, d'où la route de la Garenne repart vers l'est, par un tunnel, jusqu'à la départementale (tunnel.js ; Teddy, 29/11/2026) ; elle ne raccourcit aucun itinéraire du bourg (`RESEAU_Q`, dans `lieux.reseau`).

Au nord de la rue : la gare routière (une voie à sens unique le long de deux quais abrités, A et B, l'îlot planté, le totem, les horaires des Cars Tuffeau, une compagnie inventée ; la ligne 12 Les Varennes - Bourg - ZA des Coteaux, un car de la ligne 18 garé), le supermarché « Le Grand Panier » (bardage de bois, auvent, vitrine et rayons dessinés dedans à moins de 70 m, parking et ses deux rangs, abris à chariots, cour de livraison et voie de service), la résidence des Varennes (cinq immeubles de deux ou trois étages, Les Treilles, Le Chenin et le tabac-presse à son pied, Le Cabernet, Les Charmilles, Les Vendanges ; balcons, volets, lucarnes, jardinets, haies), le square et l'aire de jeux. `Q` (le plan), `LIEUX_Q` (`lieux.quartier`), `dansQuartier` (les herbes tirées puis réduites à rien, monde.js), `solQuartier` (vehicules.js `natureSol`), `construireQuartier` (monde.js, fusionné par quartiers, son propre tirage au sort `hasard(2911)` : le reste du monde n'a pas bougé), `velosQuartier` (les vélos garés), l'enduit neuf des immeubles (modeles.js `T.enduitNeuf`, type 30), les vitres des voitures figées dans un maillage à part, de la matière de celles qu'on conduit (`P.vitres`, effacées avec la voiture quand on la prend ; 02/12/2026).

Ce qui vit (`Quartier`, main.js `quartier`, `CL.quartier`) : des habitants sur les trottoirs et dans le square, des clients qui poussent leur chariot, au tabac un fumeur et un lecteur de journaux, deux personnes sur les bancs, ceux qui attendent le car au quai B ; les heures (`ouvertQ`, outils.js `HORAIRES.supermarche`, `tabac` : le supermarché du lundi au samedi de 8 h 30 à 20 h, le dimanche de 9 h à 12 h 30 ; le tabac de 7 h à 19 h 30, le dimanche de 8 h à 12 h 30 ; fermés les jours fériés ; la nuit, personne, les vitrines éteintes) ; les cars de la ligne 12 (autocar.js `LigneCar`, deux qui se relaient ; leur chemin, `cheminCar`, en morceaux nommés : une boucle, à l'aller par la départementale, le bourg et la route du château, au retour par la rue vers l'est, la route de la Garenne et son tunnel ; la placette, `zone` : le car n'y entre pas tant qu'un véhicule du joueur y manœuvre) ; ceux qui attendent au quai B montent et s'assoient, ceux qui arrivent descendent et s'en vont à pied (`arrivee`, `depart`, `pret`, `vide`) ; le car de la ligne 18 garé au quai A, repéré dans le décor pour en être retiré quand on le vole (`retirerCar18`) ; `preter`, `carProche`, `repousser` (main.js `AUTOS` et `OBSTACLES`).

Les gens créés en approchant (deux par image), animés de près, une image sur trois plus loin, ni dessinés ni animés au-delà de 85 m de la caméra, rien au-delà de 240 m.

(02/12/2026) `ouvertQ` passe par outils.js `ouvertLe` (les mêmes heures) ; les clients au chariot restent à l'est de la porte du supermarché : à l'ouest, Ludovic, le chef du rayon des vins, un prospect caché (restaurateurs.js).

Les six corbeilles de rue (`corbeille`) : renversables (mobilier.js, 09/12/2026).

(09/12/2026) Les chariots (Teddy : « les chariots du supermarché qui sont transparent, on doit pouvoir les pousser en voiture ou a pied ») passent à chariots.js (sa fiche) : le chariot figé (`chariot`, son panier en `T.translucide`, à peine visible), les chariots laissés et les files emboîtées fusionnées au décor sont retirés ; les abris restent ici (poteaux, toit en `POLY`, barre rouge du fond et deux rails, panneau, boîte), leur place est donnée à chariots.js (`lieux.quartier.abrisChariots`) ; un client au chariot demande le sien (`c.chariots.client(t)`), `MAINS_CHARIOT` retiré (chariots.js `mainsDe`).

(09/12/2026, lissage de la périphérie) Le toboggan de l'aire de jeux : deux pieds sous le bout de sa glissière, qui flottait à 16 cm du sol souple.

(18/12/2026) Une boîte de `boites` peut porter sa hauteur en cinquième nombre (`b.h`, saut.md : on la franchit à pied jusqu'à 1,1 m) : la clôture de l'aire de jeux, 1,0. La haie de 0,75 m n'en a pas : elle arrête.

(18/12/2026, les scintillements) L'encadrement de l'entrée de la résidence 15 mm devant la façade ; les intérieurs peints du tabac-presse (`V.plan`) posés 5 mm plus loin, à 35 mm de la façade (ils se confondaient avec le plan voisin et scintillaient : 2,8 % de l'image devant le tabac).

(23/12/2026) Le bug des pare-brise restés sur place (Teddy : « des pare brise qui reste sur place suite à des chocs ou des passages ») : les vitres des voitures figées sont dans un maillage à part, chacune sa plage de sommets (`P.vitres`), notée en sommets dépliés ; puis main.js `finir` indexait le maillage entier (matière à facettes), et les plages ne tombaient plus sur leurs vitres : une voiture prise ou poussée laissait les siennes en l'air à sa place (les cinq dernières des douze : plage hors du tampon, rien d'effacé) ou effaçait celles des voisines. Corrigé : chaque voiture indexée à part avant la fusion (le maillage naît indexé, `finir` n'y touche plus ; 400 sommets comme avant). De même à la coopérative (cooperative.js). Banc `vitres`.
(27/12/2026) Les gens des Varennes dehors (un voyageur : quand il attend) sont dans `gens` des rencontres (rencontres.js, sorte `varennes`).

27/12/2026 : le car garé de la ligne 18 se prend aussi sans le mode WTF (« Prendre le car » : personne dedans).

(01/01/2027) Le Grand Panier fermé : vitrine, enseigne et intérieur à 3 % (8 et 16 % avant : sous ses lampes, on voyait encore les rayons). Restent allumés, voulus : les spots de l'auvent (leurs flaques sont dans le maillage commun des réverbères, monde.js) ; les voitures du parking sont du décor figé (on les prend), elles restent la nuit.

(01/01/2027, suite) Le magasin fermé, les flaques des six spots de l'auvent s'éteignent : le spot porte `userData.ferme = 'supermarche'`, monde.js note ses quatre sommets dans le maillage commun des réverbères et `lieux.fermer(qui, ferme)` les réunit en un point ou les remet (ni maillage ni matière de plus ; une fois par minute de jeu, la plage seule repart). Les deux mâts du parking restent (l'éclairage public). Les voitures du parking : laissées (du décor figé qu'on prend, gardé dans la sauvegarde). Banc `quartier`, `DEFAUT=allume`.

(01/01/2027) Le parking du Grand Panier, magasin fermé : cinq voitures de clients (`client`, de 1 à 5 ; les deux autres, ou celles qui sont branchées, restent : le personnel) repartent une à une dans le dernier quart d'heure et reviennent dans l'heure qui suit l'ouverture, loin du joueur ou hors de sa vue (main.js `parkingMagasin`, une par seconde au plus). Partie (`parti`), elle n'est ni prise ni poussée : rien dans la sauvegarde, son nom (`q0`...) ne bouge pas, sa place est libre ; prise ou poussée, elle ne revient pas ; sa place occupée (un véhicule du joueur, une voiture laissée là), elle attend. Banc `quartier` (`DEFAUT=parking`).
(01/01/2027) `mPres` : l'heure a sauté de plus de 5 minutes de jeu (on a dormi, l'heure posée, ou l'on revient de loin) : chacun est aussitôt présent ou parti, même en vue ; avant, à 22 h, les clients au chariot restaient devant le Grand Panier fermé tant qu'on les regardait. Banc `quartier` (`DEFAUT=saut`).
