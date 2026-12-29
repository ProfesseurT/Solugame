---
paths:
  - "src/audio.js"
---

# `src/audio.js`

(Les chocs entre véhicules, `froisse(k, lourd)` : le coup sourd, la tôle froissée, la caisse qui résonne, le verre d'un gros choc ; le moteur de la Vrille, `moteurSport`, un coup de gaz en rétrogradant, des pétarades au lever de pied ; 01/12/2026.)

(Un poteau ou un panneau renversé, `renverse(nom, k)` : tôle, fonte, bois, plastique, verre, sol ; 01/12/2026.)

Sons synthétisés : moteur, pas selon le sol, ambiance (rumeur de la place, douce et grave, seulement près de la fontaine, et seulement aux heures où le bourg vit ; oiseaux le jour, de loin en loin une chouette hulotte la nuit, plus de grillons en décembre ; plus de cloche, demande de Teddy), le nettoyeur haute pression du parvis (`jet`), chez Solumatic les claviers, le baby-foot, les voix étouffées au casque des deux plateaux et la tonalité d'un appel (`clavier`, `babyfoot`, `voix`, `tonalite` ; dedans, ni oiseaux ni chouette), les airs composés de la radio.

Les portes ouvertes (`foule` : la rumeur ; `sono` : « Noël au Clos », un air original par un petit haut-parleur ; seulement près de la cour).

Le chien (`chien` : aboie, gémit de plaisir, halète, lape) ; la sonnette, le vélo qui tombe, la roue libre (`sonnette`, `chuteVelo`, `roueLibre`) ; le chariot élévateur de la mairie (`chariot` : le ralenti, plus fort quand il roule, l'hydraulique des fourches) ; la cour de récréation, la cloche de l'école, le ballon, la corde (`recre`, `cloche`, `ballon`, `corde`).

La vraie musique (29/11/2026, musique.js) : les stations Sarment Musette, Sarment Électro, Sarment Rock, coupée (les airs composés quand les fichiers ne viennent pas) ; la sono joue les morceaux (la musette l'après-midi ; le bal : musette, électro, rock, chaque morceau coupé à 100 s) ; `son.battement()` suit la lecture (tempo et premier temps mesurés de chaque fichier ; -1 quand la sono se tait).

Le tunnel de la Garenne (`tunnel(k)` : deux échos bouclés et assourdis, branchés seulement sous la voûte ; leurs retours à 32 et 52 ms, la voûte et ses 9 m de large, une traîne d'une seconde, mesurés hors ligne, pas écoutés) ; les cars (`klaxonCar`, `pschitt` : les portes au quai, le diesel du car qu'on conduit).

Mesuré hors ligne (02/12/2026, jamais écouté ; banc `tunnel`, une seconde page dont le contexte audio est un OfflineAudioContext) : les pétarades (`claquement`, dans le bus du moteur : au niveau d'un choc de voitures, avant 23 dB sous le moteur), le mode sport plus haut et plus rauque (le van : fondamentale 76 puis 94 Hz ; la Vrille : centre du spectre 380 puis 497 Hz), aucune saturation, aucun clic ; `son.noeudsMoteur` (les bancs).

(Une boîte aux lettres, une poubelle renversée, `renverse(nom, k)`, 09/12/2026 : `boite` (la tôle mince, le bois du poteau qui craque), `bac` (le plastique creux, le couvercle qui claque), `corbeille` (le métal plus épais), `couvercle`, `papiers` (le froissement), `canette` (le tintement, la canette qui roule) ; jamais écoutés.)

(09/12/2026) Les chariots du supermarché (`chariotCourses(nom, k, v)`, chariots.js) : 'roule' (le grondement et les clics des roulettes, rejoué toutes les 0,25 s par le plus rapide de près), 'choc' (la ferraille : des partiels inharmoniques autour de 1180 Hz, des claquements, un coup sourd), 'tombe' (le choc, plus le fracas et le raclement), 'emboite' (un clac).

(09/12/2026) La réverbération de la nef (`grapheEglise`, calculée en approchant de l'église quand l'orgue joue) : les exponentielles tenues par une multiplication à chaque échantillon, au lieu de trois `Math.exp` par échantillon (le même son à 1,5e-8 près ; 23 -> 8 ms, dans une seule image).

(12/12/2026) Le vélo du joueur qui dérape (`derapageVelo(k, dur, v)`, velos.js `effetsGlisse`, à chaque image ; `grapheVelo`, fait au premier dérapage, branché vers les effets seulement quand il sonne) : sur l'enrobé et les pavés, le crissement d'un pneu de vélo, plus aigu et plus léger que celui d'une voiture (un triangle de 2,4 à 3,3 kHz qui ondule à 13 Hz, un souffle serré autour de 3,6 kHz, la gomme qui frotte autour de 2,2 kHz) ; ailleurs, un frottement sourd (un souffle sous 420 Hz) et les gravillons (les grains autour de 1,3 kHz) ; quinze réglages par seconde au plus ; `etatDerapageVelo` pour les bancs. Jamais écouté.

(12/12/2026) Le chat (`chat(nom, k)`) : `miaou`, `mraou`, `mrrp` (une voix en dents de scie dans un passe-bande qui glisse, un peu rauque), `ronron` (deux souffles de bruit filtrés à 260 Hz, modulés à 25 et 22 Hz, environ 1 s, rejoué tant qu'on le caresse), `feule`, `saut`, `atterrit` ; `k` : la distance.

(23/12/2026, Teddy : « le son du dérapage qui est un sifflement aujourd'hui, un peu bizarre ») Le crissement des pneus refait (`grapheMoteur` : `oc`, `oc2`, `form`, `cg`) : deux dents de scie sans rapport simple (520 à 900 Hz selon la glisse et la vitesse, la seconde à 1,41 fois), leur hauteur qui tremble au hasard (le bruit filtré sous 22 Hz, plus de vibrato régulier), une bosse vers 1,4 kHz, deux bandes de souffle (1,7 et 3,1 kHz), le niveau qui frémit. Jamais écouté par son auteur.
(23/12/2026) Une vitre de voiture qui éclate, `verre(k)` : le claquement sec, une gerbe d'éclats aigus, les morceaux qui tintent en tombant, de plus en plus espacés (main.js `eclater`).
(24/12/2026) `son.jouer('secateur')` : les lames, le bois qui cède, le ressort (taille.js).

(24/12/2026) La neige : l'ambiance (`amb`) passe par un filtre passe-bas (`ambF`, 18 kHz : inaudible) que `son.neige(k)` referme jusqu'à 3,4 kHz sous la couche posée (et 0,9 -> 0,76 de volume), en 0,8 s ; `son.pas('neige', v)` : le pas qui crisse (hiver.js : seulement là où l'empreinte se pose).
(27/12/2026) La voix de qui parle, `babil(ton, n, k, question, vif)` (rencontres.js) : une dent de scie dans deux formants tirés par syllabe (`VOYELLES`), la hauteur qui se promène et retombe à la fin (une question remonte), un seul oscillateur et un seul gain par phrase ; `ton` : 100 à 135 Hz un homme, 185 à 230 une femme, 300 un enfant ; `babilVu` compte les phrases (bancs). Jamais écoutée par son auteur.
(28/12/2026) `comtoise(k, n)` : la comtoise de la maison sonne l'heure (n coups).

Les électriques (27/12/2026) : `moteurElec` (le même graphe : un sifflement de 210 à 1 250 Hz avec la vitesse, presque rien à l'arrêt), le roulement des pneus x 1,5, `elec-on` au démarrage, `debranche` (la prise). `son.elecVu` : la dernière demande (banc `electrique`). Mesuré, jamais écouté : à juger par Teddy.

(28/12/2026) `plouf` (un véhicule qui entre dans la Loire) et `clapot` (l'eau au bord, en marchant) : loire.js `VieLoire`.

(27/12/2026) `recul` (le bip du camion) et `ligne` (le ronron et les bouteilles qui se touchent), mission 6.

(29/12/2026) `fleuve(k, pont)` (la Loire, créée au premier besoin, débranchée loin d'elle ; `eauLoire` pour le banc), `mouette`, `choucas`, `cave(genre, k)` : appelés par rive.js (faisceaux.md).
