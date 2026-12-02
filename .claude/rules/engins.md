---
paths:
  - "src/engins.js"
---

# `src/engins.js`

(Le gros tracteur de compétition (Teddy, 02/12/2026 : « remettre le tracteur à sa taille d'origine [...] on veut un gros tracteur de compet ») : `tracteur()` refait, roues arrière de 1,86 m (pneus de 60 cm, `pneuAgricole` et ses options), roues avant de 1,30 m sous des garde-boue qui braquent (`gardeBoueAvant`), 2,45 m d'empattement, 5,4 x 2,76 m, 3,6 m au gyrophare ; deux cheminées chromées (`echappements`), masses avant, le numéro 49, rampe de six phares (`eclairage` : des phares en plus) ; le poste ouvert à 1,54 m, trois marches, la montée tirée du modèle (`montee`) ; l'attelage et le plateau des cartons à leur place.)

(La Vrille (01/12/2026), une voiture de sport inventée, jaune et noire, moteur avant central, propulsion : 4,40 x 1,95 x 1,22 m, 2,57 m d'empattement ; phares en amande, une barre de feux à l'arrière, lame et entrées d'air, ouïes, diffuseur, deux grosses sorties d'échappement, jantes à dix branches, disques et étriers rouges, deux baquets ; `MODELES.sport`, sa bâche `housseSport` et son tas `tasHousse`.)

(Le camion qu'on conduit (01/12/2026) : `camion(couleur, roulant)`, la cabine creuse et vitrée, la portière du conducteur sur sa charnière ; `camionConduit` (même interface que `voitureConduite`, son chargement, son nom aux portières) ; les roues des jumelles en copies (`ROUES_CONDUITE` : une voiture garée fabriquée ensuite fusionnait mal).)

(Des véhicules garés, fondus dans le décor : `figer` (un modèle détaillé en géométries de son quartier, sans appel de dessin de plus) ; `camion` (un porteur à plateau, cabine avancée, roues jumelées, ridelles).)

Modèles du tracteur (son gyrophare, `gyrophare` ; son point d'attelage, `attelage`, et sa chape), du van ; les briques des modèles exportées (`Atelier`, `bloc`, `coque`, `pneuAgricole`, `eclairage`, `feuxDomaine`...) pour l'enjambeur et la remorque ; feux stop et feux de recul du tracteur et du van (`feuxDomaine` : éteints, sans coût de dessin) ; l'`Atelier` (facettes par couleur), aussi pour les barriques du parvis (monde.js) ; le van de livraison (même interface, avec `dims`, `volantCentre`, `volantRayon`) et des voitures (feux stop, clignotants, détresse ; vitres transparentes et habitacle ; poste de conduite ; `voitureConduite` : la jumelle qu'on conduit, même interface que le van, sans plateau).

Les bouteilles de 75 cl, nue (tirée-bouchée) ou habillée (`geoBouteille`), le carton ouvert de l'échantillon (`geoCartonOuvert`).

Le tour design (28/11/2026) : cinq silhouettes de voitures aux cotes réelles, aucune reconnaissable (citadine, berline, break, fourgonnette, SUV ; la couleur choisit la silhouette), de vrais pneus et des jantes (alu, tôle, à voile), des plaques fictives (`immat`, aussi sur le porteur et la remorque), le tracteur vigneron étroit (roues arrière de 1,16 m, voie de 1,32 m ; marchepieds et poste aux mêmes hauteurs pour les gestes), le van aux jantes en tôle, le chariot élévateur, un peu de terre sur l'enjambeur.

Une voiture fabriquée en jeu coûte environ deux fois plus qu'avant (1 à 2 ms).
