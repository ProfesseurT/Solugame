---
paths:
  - "src/mission6.js"
---

# `src/mission6.js`

La mission 6 « La mise en bouteille », la dernière (Teddy, 27/12/2026 : « une mission en fin qui fait intervenir un camion de mise en bouteille à domicile (un gros camion), et une fois qu'ils sont mis en bouteille, il faut aller les déposer dans le souterrain »). Textes et sources : textes.js `MISE`. Le camion : embouteilleuse.js. Classe `Mise` (`jeu.mise`) ; ce qu'elle touche du monde : main.js `jeu.miseMonde` (`w` : le camion `E`, `RECUL`, `DEPART`, Marc, Fabien et Nina (gens3 : 4 et 5, sans porte), leur chariot, les fondus, le ticket).

## Le déroulé

Au réveil après la mission 5 (main.js `dormir`, `jourMise`) : le mardi 22 décembre, 7 h, dans une partie où tout a tenu. Une partie finie à cinq missions s'ouvre pareil à la première nuit (`vrac.etape === 'libre'` et `mise.etape === 'avant'`).

1. Le message de Fabien ; on prépare dans l'ordre qu'on veut : `verre` (les matières sèches, `MATIERES`, avant le portail), `vin` (avec Marc, devant la grande porte ; le verre levé, `tVerre` 1,15 au plus : jamais bu). Dès 8 h, l'appel (carte du bureau, `v6-appel`) ; après midi, il vient le lendemain (`rdv`).
2. Tout prêt : `arriver` (un fondu, l'heure à 9 h 30 au moins ; `w.liberer` renvoie les véhicules laissés sur son passage). `camion` : `aucun`, `route`, `gare` (cour), `bord` (replié sur le bas-côté), `parti`.
3. `guider` : le camion recule tout seul ; les 6,5 derniers mètres au pas, `this.jeu` (toucher n'importe où, E) : trop tôt (plus de 1,6 m), il continue ; `pile` à 0,45 m près, `bien`, ou `tard` au bout du chemin. Il finit toujours aux plots (`sGare`).
4. `poserTuyau`, puis `lancer` (la pompe de la mission 5) : quatre vues qu'on accélère, puis la table de sortie : trois mal bouchées à retirer (`rater`, `retirer` ; manquées, Nina les prend ; les trois : le succès `bouchons`). 150 minutes passent.
5. À la fin de la ligne, le camion se replie au bord de la départementale (`auBord`) : garé dans la cour, sa cabine bouche le portail et le tracteur s'y cognait. Marc a sorti la remorque ; Nina charge (`jeu.caves.jouer`, les places `STOCK6`, son chariot) ; il s'en va (`partir`).
6. Aux Caves : `deposer` (`jeu.caves.deposer`, `montrerNeufs`). Puis Vitisoft (`interv6`, pc.md) : 27 hL prélevés, 3 600 bouteilles ajoutées ; gagnée.

`cam` : la caméra posée d'une scène, `[x, y, z, visé x, y, z, plan]` (`camera`, avant celle des Caves ; un écran en hauteur recule de 1,42). `offre` : ce qu'on peut faire à pied ; `etiquetteJeu` : l'étiquette du jeu en cours. `vivre` : à chaque image, même hors mission (ce que voient les voitures ; l'équipe s'en va le soir).

## Sauvegarde

`instantane` porte aussi `vrac` (lui-même avec `portes`) : main.js `reprendrePartie` les remet d'abord. `installer` pose tout ce qui se voit d'après l'état ; l'appeler plutôt que remettre une pièce à la main. `route` se reprend en `aucun` : il revient.

## Banc

`node scripts/essai.mjs embouteillage 844x390` ; `PARTIE=matin|caves|reprises` ; `DEFAUT=tot|stop|passage|bouchon|caves|refus|perdue|sauve|nuit`. Raccourcis : `CL.versMission6()`, `CL.mise`, `CL.camion6`, `CL.lancerMise()`.

(31/12/2026, audit M456) Une partie reprise, la remorque chargée mais dételée : l'objectif `rechercher` (plus « attelée »), la balise sur le timon. Banc : `PARTIE=reprises`.
