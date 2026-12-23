---
paths:
  - "src/chocs.js"
---

# `src/chocs.js`

Les chocs entre véhicules, une vraie physique (Teddy, 01/12/2026 : « tu vas activer le choc avec les autres bagnoles : je veux une vraie physique d'une voiture qui percute et recule / avance en fonction de la vraie physique »).

Chaque véhicule est un corps rigide dans le plan du sol : une boîte tournée (la carrosserie sous 0,8 m, sans les rétroviseurs ; l'emprise du modèle pour ceux du joueur), sa masse (`MASSES` : voiture 1 300 kg, van 2 000, tracteur 3 000, enjambeur 4 000, camion 7 500, car 12 000), son inertie en lacet m(L²+l²)/12.

Le contact : SAT sur quatre axes (la normale, la profondeur), le point de contact par découpage de l'arête, séparés selon leurs masses.

L'impulsion au point de contact, en ligne et en rotation (un choc décentré fait tourner) : restitution 0,3 sous 1 m/s, 0,1 à 10 m/s et au-delà ; frottement de Coulomb 0,4.

Le véhicule qu'on conduit reçoit l'impulsion dans sa propre physique (vehicules.js : v, vT, lacet, sa place) ; vraiment heurté (plus de 0,6 m/s ou 0,25 rad/s), il glisse et tourne un moment comme un véhicule lâché (vehicules.js `choquer`, `glisseChoc` : son centre, ses essieux, ses pneus qui roulent et frottent, le volant et les pédales gardés, dans le repère du monde) puis rend la main à la tenue de route sans à-coup (l'arrière ne glisse plus, la rotation est celle des roues ; 4 s au plus).

Un véhicule heurté est lâché (`libre`, pas de 1/120 s) : ses roues roulent dans son axe (1,5 %), tiennent de côté jusqu'à l'adhérence du sol ; son conducteur freine après 0,3 s (l'ABS) ; une voiture garée a son frein à main ; la pente ; contre les murs (des cercles et quatre coins) ; les carambolages (deux passes).

Arrêté : une voiture garée reste où on l'a poussée (sa boîte la suit, elle se prend toujours ; `orig` : la place d'un visiteur) ; une voiture de la départementale ou du château, feux de détresse, un coup de klaxon, puis elle rejoint sa file au pas (`Voiture.rattacher`, `VoitureTour.rattacher`) ; trop loin, retournée ou coincée 8 s, elle disparaît hors de la vue et revient au bout de sa route (`revenir`).

Le car reste sur son chemin (fixe pour la séparation, il prend sa part de l'impulsion : il freine, un écart de côté que son ressort de voie reprend, feux de détresse).

Une touchette sur une voiture qui roule (moins de 260 N·s, moins de 6 cm) ne fait que la faire freiner.

Ce qui a quitté sa place est un obstacle (`OBSTACLES`).

Une voiture figée dans le décor touchée devient une voiture garée à son maillage, un camion un véhicule du joueur (main.js `convertirFigee`).

Le son (audio.js `froisse`), les étincelles, les éclats à sa couleur, le verre, la caméra secouée et le téléphone qui vibre, le conducteur qui râle (textes.js `CHOCS_VOITURE`) : main.js `chocVu`, `rale`. 0,01 ms par image au bourg (44 véhicules regardés).

Banc `chocs`. `CL.chocs`.

Le vélo du joueur, monté (02/12/2026) : un corps de 100 kg (vélo et cycliste, une boîte de 0,6 x 1,8 m) ; ce qui n'a pas déjà été lâché par un autre choc est un mur pour lui (une voiture tient sur ses pneus et son frein à main : ni lâchée, ni convertie, ni sa place d'origine notée), la voiture qui roule et le touche freine et klaxonne ; il rebondit plus que la tôle (`RESTITUTION_VELO` : 0,45 sous 1,5 m/s, 0,15 à 7,5 m/s) et encaisse dans sa physique à lui (velos.js `heurte`) ; un choc de vélo : un coup sourd, quelques étincelles, ni éclats ni verre.

Chaque corps a sa hauteur : pas de choc d'un étage à l'autre (le tunnel de la Garenne, relief.js `autreEtage`).

`dimsMaillage` est exporté (09/12/2026) : main.js `voitureGaree` en tire la boîte de collision d'une voiture garée, la même que celle d'après un choc.

(23/12/2026) Les vitres qui éclatent (Teddy : « ils peuvent éclater éventuellement » ; main.js `eclater`, depuis `chocVu` ; engins.js `casserVitres`) : un gros choc entre deux véhicules (`SEUIL_VITRE` : k de 0,5, soit 6 m/s d'approche ; une touchette, une voiture qu'on pousse ne cassent rien ; pas contre un mur, pas à vélo), chaque voiture touchée perd la vitre du côté du contact (pare-brise, lunette, gauche, droite : le point de contact dans le repère de sa caisse) ; 18 éclats de verre par vitre (la réserve des particules), `son.verre(k)`. Les voitures seulement (garées, départementale, château, prises) ; pas le van, le tracteur, les camions, les cars. L'état (`userData.casse`) suit la voiture : prise, empruntée, laissée, enregistrée et remise (`instantaneMonde` : le huitième champ de `ga`, le onzième de `pr`, absents si rien n'est cassé) ; une voiture de la départementale ou du château qui revient au bout de sa route (`revenir`, ou le tour du monde) est entière. Le comportement des chocs n'a pas changé. Banc `vitres`.
