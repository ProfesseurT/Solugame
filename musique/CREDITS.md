# Crédits musique

La radio des véhicules (Sarment Musette, Sarment Électro, Sarment Rock) et la sono des portes ouvertes de « Tournée générale » jouent ces morceaux libres de droits. La licence de chacun a été lue sur la page même du morceau, le 29 novembre 2026. Le jeu affiche le titre et l'auteur sur la radio quand un morceau commence ; la liste complète est dans le téléphone du jeu (Réglages, Crédits musique) et dans `src/musique.js`.

Modifications apportées à tous les fichiers : réencodés en MP3 mono (56 kbit/s), silences du début et de la fin coupés, volume harmonisé (-16 LUFS, `scripts/musique.sh`). Au bal du soir, le jeu peut enchaîner un morceau sur le suivant avant la fin (fondu de 3 s). Dans le jeu, le son passe par le filtre d'une radio ou d'une sono.

## Licences

- CC0 1.0 (domaine public) : https://creativecommons.org/publicdomain/zero/1.0/
- CC BY 4.0 (attribution) : https://creativecommons.org/licenses/by/4.0/

## Musette (valses, polka, guinguette)

| Fichier | Titre | Auteur | Licence | Page source |
|---|---|---|---|---|
| `musette-waltz-with-me.mp3` | Waltz With Me | JMHBM (Johnathon M. Horner, Beat Mekanik), © 2024 | CC BY 4.0 | https://freemusicarchive.org/music/beat-mekanik/single/waltz-with-me/ |
| `musette-frenchie.mp3` | Frenchie | JMHBM (Johnathon M. Horner, Beat Mekanik), © 2025 | CC BY 4.0 | https://freemusicarchive.org/music/beat-mekanik/single/frenchie/ |
| `musette-french-toast.mp3` | French Toast | JMHBM (Johnathon M. Horner, Beat Mekanik), © 2023 | CC BY 4.0 | https://freemusicarchive.org/music/beat-mekanik/single/french-toast/ |
| `musette-four-beers-polka.mp3` | Four Beers' Polka | Kevin MacLeod (incompetech.com) | CC BY 4.0 | https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100225 |
| `musette-picnic-on-the-seine.mp3` | Picnic On The Seine | John Bartmann | CC0 1.0 | https://freemusicarchive.org/music/John_Bartmann/picnic-on-the-seine-euro-vacation-sounds/picnic-on-the-seine/ |

## Électro

| Fichier | Titre | Auteur | Licence | Page source |
|---|---|---|---|---|
| `electro-born-to-boogie.mp3` | Born to Boogie | John Bartmann | CC0 1.0 | https://freemusicarchive.org/music/John_Bartmann/eurodisco-party-heaven/born-to-boogie/ |
| `electro-rich-mahogany.mp3` | Rich Mahogany | John Bartmann | CC0 1.0 | https://freemusicarchive.org/music/John_Bartmann/eurodisco-party-heaven/rich-mahogany/ |
| `electro-elderberry-flavored-game-disco.mp3` | Elderberry Flavored Game Disco | John Bartmann | CC0 1.0 | https://freemusicarchive.org/music/John_Bartmann/eurodisco-party-heaven/elderberry-flavored-game-disco/ |
| `electro-disco-in-the-sky.mp3` | Disco in the Sky | John Bartmann | CC0 1.0 | https://freemusicarchive.org/music/John_Bartmann/eurodisco-party-heaven/disco-in-the-sky/ |

## Rock

| Fichier | Titre | Auteur | Licence | Page source |
|---|---|---|---|---|
| `rock-four-grown-men-in-a-garage.mp3` | Four Grown Men In A Garage | John Bartmann | CC0 1.0 | https://freemusicarchive.org/music/John_Bartmann/sounds-like-a-dad-band/four-grown-men-in-a-garage/ |
| `rock-weekend-cowboys.mp3` | Weekend Cowboys | John Bartmann | CC0 1.0 | https://freemusicarchive.org/music/John_Bartmann/sounds-like-a-dad-band/weekend-cowboys/ |
| `rock-malt-shop-bop.mp3` | Malt Shop Bop | Kevin MacLeod (incompetech.com) | CC BY 4.0 | https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100496 |
| `rock-surf-shimmy.mp3` | Surf Shimmy | Kevin MacLeod (incompetech.com) | CC BY 4.0 | https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1700018 |

## Attributions telles que les auteurs les demandent

- "Four Beers' Polka", "Malt Shop Bop", "Surf Shimmy" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0 License, http://creativecommons.org/licenses/by/4.0/
- "Waltz With Me", "Frenchie", "French Toast" by JMHBM (Johnathon M. Horner, Beat Mekanik), licensed under a Attribution 4.0 International License (Free Music Archive).

## Sources

- Free Music Archive (https://freemusicarchive.org) : chaque page de morceau donne sa licence (« CC0 1.0 Universal License » ou « Attribution 4.0 International License ») et dit « AI generated? No ».
- Incompetech (https://incompetech.com), Kevin MacLeod : chaque page de morceau donne « Licensed under Creative Commons: By Attribution 4.0 License ».

## Les airs du jeu

« Valse du Clos », « Polka des sarments » (Radio Sarment), « Noël au Clos » et « Le Bal du Clos » (la sono, quand les fichiers ne viennent pas) sont des airs originaux composés en code pour le jeu (`src/audio.js`).
