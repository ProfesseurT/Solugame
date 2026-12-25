---
paths:
  - "src/autocar.js"
---

# `src/autocar.js`

Les cars des Cars Tuffeau, un réseau inventé (Teddy, 29/11/2026 : « améliore les bus, avec des conducteurs et des passagers visibles, et possibilité de voler les bus. Tu mettras les détails. »).

Le modèle (`autocar`, `modeleCar(ligne)` : la coque ouverte aux vitres, à la porte et au pare-brise, on voit dedans ; livrée bleue et ocre, portes louvoyantes animées, essuie-glaces, rétroviseurs, clignotants, feux stop et de recul, barres jaunes, boutons d'arrêt, valideur, poste et cloison du conducteur ; la girouette, `LIGNES` : la ligne 12 « GARE ROUTIÈRE » à l'aller, « ZA DES COTEAUX » au retour, « HORS SERVICE » ; plaques fictives ; la nuit, les lampes du plafond, un maillage additif ; `voirDePres` : volant et vantaux à moins de 60 m, nom et plaques à moins de 90 m ; `PLACES`, `CAR`, `UNIFORME` : la tenue du conducteur).

Sans à-coup (Teddy, 01/12/2026 : « tu améliores les parcours des bus, moins de saccades » ; le cap sautait à chaque mètre, l'arrêt au quai se faisait d'une image à l'autre) : le chemin en courbes d'Hermite lissées, `point(s)` ; le cap de l'essieu arrière à l'essieu avant, posés sur le chemin ; tangage, roulis et agenouillement amortis ; la vitesse (`vitesse`) suit le chemin entre ses points, s'arrête à 0,8 m/s², suit un véhicule qui roule à sa vitesse, la secousse bornée à 2 m/s³ hors urgence, regarde à 90 m ; doubler, un ressort amorti ; engagé au cédez-le-passage, il dégage le carrefour ; `virage()` (quartier.js : le virage de la route du château vers la rue ; 02/12/2026, `cheminCar(VIR)`, `VIRAGE_CAR` : il le prend large comme un vrai car, serré à 0,5 m de l'axe de la route du château sur 30 m, un arc de 8,5 m, puis sa file sur 14 m : plus rien dans l'herbe ; `surJonction`) ; l'horaire recalculé d'après cette marche (une boucle d'environ 110 minutes de jeu).

Le chemin (`cheminLigne(morceaux)` : un point par mètre, `{ nom, pts, y, v, sens, quai, cede, zone }` ; rend `X`, `Z`, `Y`, `V`, `SENS`, `BR`, `CLI`, `TT`, `iQuai`, `iCede`, `zones`, `morceaux`).

L'horaire (`SERVICE_CAR`, `enService`, `horaire`, `rotationDe`, `prochaineRotation` : du lundi au samedi, départ du quai B à h 22, recalé sur le temps prévu du chemin). `LigneCar` : apparaît hors de la vue là où son horaire le met, suit son chemin, s'agenouille au quai et ouvre ses portes (pschitt), part à h 22, cède le passage (`cedeOk`), double un cycliste ou ce qui est arrêté sur la départementale (`doubler`, `enFace`), voit ce qui lui barre la route le long de son chemin (`ecart` : les deux cercles d'un véhicule du joueur en travers ; derrière le véhicule de la tournée arrêté, le joueur dedans ou tout près, `joueurPres`, `place`), attend au bord d'une zone où le joueur manœuvre (`occupee`), klaxonne, feux de détresse après un choc, phares la nuit et sous le tunnel de la Garenne (`presTunnel`) ; disparaît hors de la vue au bout, coincé ou hors horaire ; son conducteur (les mains au volant, la tête qui regarde la route, à gauche et à droite au cédez-le-passage, la porte au quai) ; ses passagers assis (`assoir`, `lever`).

Le car qu'on conduit : main.js (`prendreCar`, genre `car`), vehicules.js (`TEMPERAMENTS.car`), gestes.js (`MONTEES.car`).

Doubler hors de la départementale (02/12/2026) : `cheminLigne` rend `DB`, les endroits où il peut doubler (hors virages, carrefours, quai, cédez-le-passage, placette ; les morceaux à deux voies, `double`), `enFace` regarde la voie de gauche sur 240 m le long de son chemin, `doubler` généralisé (50 m pour finir) : un véhicule du joueur laissé sur la ligne (la rue des Varennes, la route du château, la route de la Garenne) est doublé, sinon il attend et re-klaxonne toutes les 15 s ; un véhicule laissé pour de bon dans la placette ne l'empêche plus d'y entrer (`occupee`).

Un poteau couché (mobilier.js `COUCHES`, `ecartCouches`) : il s'arrête devant, le double s'il a la place.

La porte vue de loin : chaque car a sa géométrie (sommets et indices partagés), les vantaux fermés au bout, `setDrawRange` les inclut au-delà de 60 m (la porte paraît fermée), rien par image.

(27/12/2026, banc `carfluide`) Trois défauts que les cyclistes des rues neuves ont fait paraître. Au cédez-le-passage de la route de la Garenne (`cedeOk`) : un cycliste qui vient de passer vers l'est, où le car va tourner, compte jusqu'à 24 m au-delà du carrefour (4 m avant : le car le rattrapait dans son virage, le cycliste s'écartait devant lui, le car pilait, -229 m/s²). Pour doubler (`enFace`) : un cycliste qui vient en face compte jusqu'à 110 m (45 avant : croisé en pleine manœuvre à hauteur du van doublé, le car rentrait dans sa caisse et s'arrêtait net). `dansSaVoie` : ce qu'il doublait reparti ou passé, ce qui reste arrêté dans sa voie devient ce qu'il double (il ne se rabat pas dessus).

(28/12/2026) Au cédez-le-passage de la Garenne, le cycliste qui vient de passer vers l'est ne compte jusqu'à 24 m au-delà que tant qu'il roule (plus de 0,5 m/s) : arrêté à 20 m pour faire demi-tour, le cycliste du bourg attendait que le car passe, qui attendait qu'il s'éloigne ; le car ne repartait plus, et la route de la Garenne comme la départementale se remplissaient derrière eux (deux cars, quatre voitures, sept cyclistes arrêtés ; banc `carnet2`).
