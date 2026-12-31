---
paths:
  - "src/galerie.js"
---

# `src/galerie.js`

La galerie murée, quête annexe facultative des Caves du domaine (Teddy, 27/12/2026 : « il faut creuser une galerie secrète qui sera une side quest »). Jamais en travers d'une mission. Textes : `GALERIE` (textes.js).

État `E` : `e` (0 rien, 1 commencée, 2 le mur ouvert, 3 la grille levée, 4 les chandelles allumées, 5 finie), `i` (les indices lus). Gardé avec le monde (main.js `instantaneMonde`, clé `gl`) ; suivi par une ligne dans l'appli Missions (`carte`, telephone.js `missions`) dès qu'elle a commencé, rien avant. Succès `galerie`, caché.

1. Le départ : Basile, le gardien (« Parler »), ou le mur lui-même, à la façade murée x = 196.
2. Les indices, dans n'importe quel ordre : la borne du quai (x = 53), la pierre du puits (lue du petit train, à son arrêt : `lirePuits` ; on ne va plus dans les galeries à pied, 28/12/2026), la pierre gravée de la cave des Caves-Blanches (caves.js).
3. Le mur : quatre pierres gravées ; l'étiquette suit la plus proche. Marteau, goutte, grappe ; le soleil est un piège (il n'entre pas sous terre). Un mauvais ordre les fait ressortir. Leur place est mesurée depuis les moellons (`ZP`) : 20 cm plus loin, elles étaient cachées derrière et la quête ne se devinait pas ; le banc compte leurs pixels (`DEFAUT=pierres`).
4. La traversée à la lampe du téléphone (`S.torche`, `joueur.telephone`), la salle de l'eau : trois anneaux, un seul bassin reçoit la goutte ; c'est lui qui lève la grille.
5. La salle des niches : la chandelle, six bouteilles laissées par ceux qui ont tenu le domaine (des prénoms inventés, aucune date), une niche vide : on y pose la sienne, au nom du domaine du joueur (`nomDomaine`).
6. Le panneau de bois, derrière la scène de la salle des fêtes : ouvert une fois la quête finie, dans les deux sens.

`Galerie.lieux` : les places, pour le banc `souterrain` (`PART=quete` ; `DEFAUT=ordre`, `garde`, `pierres`).

(31/12/2026) L'état est gardé à part de la partie (sauvegarde.js `acquis.gl`, main.js `sauverAcquis`, `reprendreAcquis`), plus dans le `monde` : une mission rejouée ne referme plus le mur ; une partie d'avant se relit.
