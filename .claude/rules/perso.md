---
paths:
  - "src/perso.js"
---

# `src/perso.js`

(Le gilet de signalisation des services techniques, `o.signalisation` : sa couleur, deux bandes grises réfléchissantes, 01/12/2026.)

Personnages : un seul SkinnedMesh par personnage (20 os depuis le 02/12/2026 : un os d'orteil à chaque pied, `orteilG`, `orteilD`, le bout de la chaussure à plat quand le talon se lève), tenues, visages (relief : arcades, pommettes, menton, `reliefVisage`), mains ; cou épais un peu penché vers l'avant, trapèzes (le haut du buste monte en pente jusqu'au cou), épaules en dôme ; cols inclinés autour du cou (`col`), bretelles et cordons qui passent sur les épaules (`sangle`) ; peau souple aux jointures (`liens` : un sommet proche d'une jointure suit aussi l'os voisin) ; coordonnées de texture dans le repère du personnage.

La diversité (Teddy, 26/11/2026 : « les adultes aussi, une diversité demandée ») : `TEINTS` (17, du très clair au très foncé), `CHEVEUX` (naturels, gris et blancs), `tirerApparence(r, o)` (teint, nature et couleur des cheveux et des yeux, mêlés ; âge `jeune`, `adulte`, `aine` ; taille, corpulence, épaules, hanches, ventre ; barbe `courte`, `pleine`, `bouc`, `moustache` ; lunettes ; foulard ; dehors en décembre (`hiver`) manteau, doudoune, écharpe, bonnet, pompon, béret, feutre, casquette ; `actif`, `assis`, `canne`, `profil`, `teint`).

Coiffures `afro`, `crepu`, `degrade`, `tresses`, `locks` (`attache`), `boucles`, `rase` ; `nature` (lisse, boucle, crepu).

Foulard, `manteau`, `doudoune` (`gonfler`), écharpe, dos voûté (`voute`), canne, paumes plus claires des peaux foncées (`paume`), lustre de la peau et des cheveux (`GLSL_LUSTRE`). `HEROS.vigneron2`, `vigneronne2` (Réglages : « Apparence »).

Un enfant (l'école) : `o.age` en années (3 à 11 ; une chaîne, 'jeune', 'adulte', 'aine', pour les autres), `o.hauteur`, `proportionsEnfant` (même squelette, longueurs changées ; `m.dim.L1, L2, yB, bras, avantBras`, `m.enfant`) ; couettes, nattes ; `tuque`, `pompon`, `capuche`, `cartable` (os 16 sur la poitrine).

Chez Solumatic (Teddy, 27/11/2026 : « améliorer les personnages ») : tête sculptée, yeux et paupières (le clignement), mains à doigts, mèches et frange, col de chemise, poches, lumière qui enveloppe la peau et liseré du ciel ; `casque` (le casque-micro des plateaux), `badge`, la cigarette (`CIG`, `p.fume`). `persoPas` : la même création qu'un `perso` d'un coup, en neuf étapes, une par image (Solumatic).

Les os (`OsPerso`) ne recalculent leur angle depuis leur quaternion que quand on le lit, une écriture par os ; les groupes sont d'une seule classe (`GroupePerso`).

Le tour design (28/11/2026) : la tête aux mesures réelles (16 x 20 x 23,5 cm, menton à l'aplomb du front, crâne rond) ; des traits propres à chacun (mâchoire, menton, pommettes, lèvres, arcades, nez, sourcils, tirés d'après l'apparence sans toucher au tirage du monde ; joues selon la corpulence) ; la tête des enfants un peu plus large ; la lisière des cheveux (golfes aux tempes), l'afro sans trou au front, les cheveux sous une casquette retirés ; le bonnet au-dessus des sourcils ; la monture des lunettes en un cadre ; le tablier à bavette ; le pantalon qui tombe sur la chaussure, le talon, la semelle, les lacets sur le cou-de-pied.

Banc `diversite` : 5 000 triangles au plus par personnage, 4 500 en moyenne.

(27/12/2026, le lot du moteur) Un os (`OsPerso`) naît `visible = false` : three.js ne descend plus dans les squelettes en cherchant quoi dessiner (au bourg, 1 498 os sur 2 078 objets visités à chaque image, et de nouveau pour la carte d'ombre). Ses matrices n'en dépendent pas (main.js descend lui-même). Accrocher un objet à un os : `os.add(objet)` (la lignée d'os redevient visible toute seule) ; ne jamais écrire `os.visible` à la main, ni compter sur la visibilité d'un os.
