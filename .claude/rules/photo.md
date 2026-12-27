---
paths:
  - "src/photo.js"
---

# `src/photo.js`

L'appareil photo (24/12/2026) : une appli du téléphone du personnage (telephone.js : `APPS`, `ouvrir:photo`, le téléphone se range) et la touche P (main.js). `jeu.photo()` rend faux si ce n'est pas le moment (`peut` : accueil, ordinateur, carte de fin, « Ma partie », inscription, fondu).

- **Le monde figé** : tant que `photo.actif`, main.js `boucle` ne joue plus rien (ni `miseAJour`, ni les particules, ni l'heure) ; elle appelle `photo.maj(dt)`, `avantRendu`, `rendre`. On cadre un dérapage au milieu du virage. À la sortie, `dernier` est remis à l'heure (pas de saut de temps), les entrées vidées.
- **L'interface cachée** : `#jeu.photo` (index.html) cache le HUD, le manche, les étiquettes, le voile, le téléphone ; le viseur `#photo` : la fenêtre claire `#vis-cadre` (ce qui sera sur la carte, au rapport de `FORMATS`), l'aide `#vis-aide`, le bouton rond `#vis-clic` (l'écran du téléphone du personnage : un objet du jeu, pas un bouton de commande), la croix `#vis-fermer`, l'éclair `#vis-flash`.
- **Cadrer** : la caméra tourne autour du personnage ou du véhicule (`sujet()`), partie de là où était la caméra du jeu. Un doigt ou la souris : tourner, monter ; pincer ou la molette : la distance (1,3 à 32 m) ; deux doigts de haut en bas, Maj et glisser ou clic droit : la hauteur visée ; clavier : flèches, + et -, Page haut et bas. Elle ne passe ni sous le sol (`sol`) ni dans un bâtiment (`col.dedans`, comme la caméra qui suit). Dans une pièce (`fixe` : `jeu.dedans`, la halle du chai), elle reste où le jeu l'a posée.
- **Le clavier** : pris en phase de capture sur la fenêtre tant que l'appareil est sorti (controles.js n'entend rien) ; espace ou Entrée déclenche, Échap ou P range. Les pointeurs sont arrêtés sur `#photo`.
- **Déclencher** : `cliche(pw, ph)` (main.js), `cartePostale` (partage.js), puis `partage.montrer`. À la première photo : `tg-succes`, détail `'photo'`.
- **La manette** (24/12/2026 ; `manette(dt)`, `c.ctrl` : controles.js `pad`, `manette`) : le stick droit tourne et monte, le gauche tourne et règle la hauteur visée (la croix aussi), les gâchettes le zoom (la droite approche), A déclenche, B ferme la carte montrée puis range l'appareil ; l'aide du viseur passe à celle de la manette dès qu'on s'en sert (`aider`).
- **Le son** : `son.figer(true)` à l'ouverture, `false` à la fermeture (audio.js : la sortie à 0,06 au lieu de 0,85, `son.fige`, `son.niveau`) : le moteur ne ronronne plus sous l'image arrêtée.
- Bancs : `CL.appareil` (`ouvrir`, `fermer`, `declencher`, `yaw`, `tang`, `dist`, `haut`, `derniere`), banc `partage`.

27/12/2026 : un bâtiment juste derrière un véhicule ramenait l'appareil dans la cabine ; à moins de `D_VEH` (4,2 m), il passe au-dessus du toit.
