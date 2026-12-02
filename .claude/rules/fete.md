---
paths:
  - "src/fete.js"
---

# `src/fete.js`

La veille et le lendemain des portes ouvertes côté monde (mission 4 ; Teddy, 28/11/2026 : « on va ranger le parvis, et tout ce qui dépasse. ça reviendra le lendemain où il faudra rendre le matos et faire les stats ») : la veille au matin, le joueur roule le nettoyeur, la pompe à vin et la brouette jusqu'au chai (étiquettes « Ranger ... », « Poser ... », `J_OBJETS`), Marc y rentre deux piles de caisses, le reste part quand on ne le voit pas (monde.js `PARVIS4` : cachés par leurs indices, boîtes retirées ; le coin rangé au chai) ; à la mairie, Gilles charge le matériel voyage par voyage ; au retour, l'installation avec Marc, meuble par meuble (le joueur : deux tables et celle de la caisse ; Marc : la troisième table, le buffet, la sono, deux tables du domaine sorties du chai, le bar, les guirlandes et la banderole ; chaque meuble apparaît quand il est posé, monde.js `decorPortes`) ; le lendemain, tout revient sur le parvis, le matériel démonté attend sur la remorque, Gilles le décharge à la mairie.

Aucun appel de dessin de plus ; rien de calculé hors de ces jours-là.

La mairie au chariot élévateur (Teddy, 29/11/2026 : « le chargement à la mairie et le déchargement, ça se fait en une fois avec un fenwick de la mairie direct dans la remorque, on sort pas du tracteur. pareil au retour ») : `mairie(etat)`, `possible`, `levage`, `cadrer`, `pousser` ; la palette du comité des fêtes (remorque.js) posée devant la mairie la veille, Gilles rabat la ridelle, monte sur le chariot vert des services techniques par le marchepied (on entend son moteur, audio.js `chariot`) et la pose sur la remorque en un voyage, le joueur reste au volant (la caméra suit le chariot) ; le lendemain, il la reprend et la pose au sol ; remorque mal placée : Gilles dit quoi faire.
