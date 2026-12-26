---
paths:
  - "src/chien.js"
---

# `src/chien.js`

Le chien du domaine (Teddy, 26/11/2026 : « jamais écrasé, il se lève et court dès qu'on essaie de rouler sur lui, il se balade sur le parvis, une commande pour le caresser, il dort à l'intérieur la nuit, améliore grandement le design ») : un beauceron noir et feu (bas rouges, feu au-dessus des yeux, au museau et aux joues, sous la gorge, deux taches au poitrail, sous la queue ; double ergot ; oreilles mi-tombantes ; queue en crochet), un seul SkinnedMesh de 28 os sur la matière des personnages (le poil : la zone « barbe » de l'atlas), construit au premier passage (5 ms, 6 100 triangles) en volumes tournés (`loft`, `affiner`, `boule`, `cone` ; `TETE_K`).

Postures mélangées (`POSTURES` : debout, assis, sphinx, flanc, sur le dos, étirement ; `VIA` : on s'assoit avant de se coucher), le plus bas des `CONTACTS` touche le sol ; allures pas, trot, galop aux pieds posés (`majPieds`, `ikPatte`) ; tête, queue selon l'humeur, oreilles, gueule, langue (`expression`).

Sa vie (`comportement`, son tirage `hasard(97)`) : balade dans la `COUR`, flaire, s'assoit, boit (`GAMELLE`), garde au portail (`GUET`), va voir les ouvriers, suit le joueur à pied (à côté), le salue ; se couche à ses `COUCHAGES` (couverture, rond du chêne, contre la maison : hors des passages).

Les véhicules (main.js `mobiles` : ceux du joueur, la remorque, le transpalette de Marc ; vitesse estimée d'une image à l'autre, `evaluer`) : dans le couloir d'un véhicule qui roule, il se lève d'un bond, aboie et fuit au galop du côté libre (`fuir`, `refuge`) ; garde-fou (`horsDe`) : jamais dans l'emprise, mode WTF compris ; il n'arrête ni la conduite assistée ni les gestes.

Le soir (20 h à 20 h 10) il rentre par la porte de la maison (`PORTE`), le matin (7 h 05 à 7 h 17) il ressort et s'étire ; un saut dans le temps le met où il doit être (`heures`).

La caresse : `caressable`, `debutCaresse`, `pendantCaresse`, `finCaresse` (gestes.js `caresser` ; main.js : l'étiquette « Caresser le chien », `caresser`).

Dessiné et animé à moins de 70 m, son ombre portée à moins de 32 m.

(09/12/2026, lissage) Endormi sur le flanc (`FLANC`), les pattes du dessous sont à plat le long du sol (écart négatif) : écartées comme celles du dessus, elles entraient dans le sol et soulevaient le corps de 11 cm au-dessus de sa couverture (les `CONTACTS` touchaient, pas le corps). Banc `lissage-gens` : le corps à moins de 4 cm du sol.

(12/12/2026) `Forme`, `loft`, `affiner`, `boule`, `cone` exportés : le chat (chat.js) en reprend les volumes. Le chien ne voit pas le chat ; c'est le chat qui le fuit, feule ou dort contre lui (chat.js `contreChien`).

La maison visitable (18/12/2026) : la nuit, dedans, il dort dans son panier devant le feu du séjour (maison.js `PANIER_CHIEN` : `x` le chien, `px` le panier, bord de devant bas), couché, les pattes repliées (sur le flanc, elles dépassaient du panier), la tête basse (`coucherPanier`, `auPanier`) ; dessiné quand la caméra est à moins de 40 m du panier (comme l'intérieur, maison.js `voir`), sa hauteur `PANIER_CHIEN.y` au lieu du relief ; pas de « Caresser » dedans ; au matin il ressort par la porte (`sortir`). Banc `chien` : dans son panier aussitôt rentré, la nuit, à 6 h 40, au réveil après une nuit au lit ; loin, plus dessiné.

(26/12/2026) `remis(x, z)` : la chatte noire l'a giflé (chat.js : `Chatte`), il s'assoit trois à cinq secondes, tourné ailleurs ; rien s'il fuit, si on le caresse ou s'il rentre.
