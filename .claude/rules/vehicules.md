---
paths:
  - "src/vehicules.js"
---

# `src/vehicules.js`

(Le mode sport (Teddy, 02/12/2026 : « un mode sport dans les voitures avec le même bouton que courir afin de donner du peps à tous les véhicules ») : `SPORT`, des facteurs par genre (reprise, pointe, rapports, direction, ESP, croisière au doigt) sur un tempérament à part (`tSport` ; `this.T`, que change la remorque, jamais réécrit), au niveau `ms` 0..1 ; à zéro, le tempérament de toujours ; `pas` : jamais plus de 0,7 m chacun en mode sport ; au-delà de sa pointe ordinaire, la roue libre (`vHaut`) ; les pétarades (`pet`, `petN`) ; ni dans les rangs de la mission 2, ni la remorque attelée. Le gros tracteur : `TEMPERAMENTS.tracteur` 14 m/s, acc 4,4.)

(Les chocs entre véhicules (01/12/2026, chocs.js) : `Tracteur.corps`, et `heurter` laisse aux corps les voitures qui roulent (`rigide`), les voitures garées et les autres véhicules du joueur ; la voiture de la départementale heurtée : `rigide`, `corps`, `encaisser`, `rattacher`, `revenir`, `voieDe`. Le contre-braquage : voir « Conduite au doigt ».)

(Les deux cercles d'une voiture qui roule, pour les chocs : le long de x sur la départementale, de son axe `ax`, `az` au château.)

(`heurter` : les deux cercles d'un véhicule du joueur contre le décor, les voitures et les autres véhicules ; ce qui est `poussable`, un vélo couché ou laissé, est écarté sans l'arrêter, velos.js ; `TEMPERAMENTS.velo` : ce que lisent la conduite assistée et la caméra pour un vélo.)

Conduite du tracteur, du van et des voitures empruntées (une physique, réglée par `TEMPERAMENTS` et les `dims` du modèle ; les véhicules du joueur ne se traversent pas, `autres` ; posés sur le sol sous leurs quatre roues, penchés comme lui, ralentis en montée, `pente` ; la dérive, un modèle physique (01/12/2026 ; « Conduite au doigt » plus bas) : l'adhérence de chaque essieu d'après l'angle de ses pneus, le transfert de charge, le cercle d'adhérence, l'inertie, le frein à main qui bloque l'arrière, l'ESP, la glisse tenue à l'accélérateur, sous-pas de 1/240 s ; ses réglages dans `TEMPERAMENTS`, tous facultatifs : `mu`, `muGlisse`, `avant`, `hauteur`, `giration`, `pneu`, `arriere`, `esp`, `freinAr`, `frMain` ; `derive` : 0..1, en glisse), voitures de la départementale (choc : secousse, arrêt, feux de détresse), `natureSol`.

Sur les véhicules du joueur : feux stop au freinage, feux de recul en marche arrière, gyrophare du tracteur qui tourne quand il roule.

Un cycliste suivi puis doublé à cheval sur la ligne (`passe`, `zPasse`, repli si quelqu'un arrive en face) ; un véhicule du joueur doublé seulement après 2,5 s d'immobilité ; les voitures de la départementale posées sur la chaussée (relief.js : les dalles).

Elles font le tour du monde à 440 m (`BOUT_D` : le carrefour de la Garenne, x = 316, n'en voit ni disparaître ni apparaître).

Le car qu'on conduit (`TEMPERAMENTS.car` : lourd, lent à partir ; cinq cercles le long de ses 12 m, `heurter` lit `OFF.length`).

Les voitures de la départementale (02/12/2026) : un poteau couché dans leur voie (mobilier.js `COUCHES`, `dansVoie`), arrêt à 4 m puis dépassement jusqu'à son bout, ou attente s'il barre les deux voies (`voieLibre`, qui regarde aussi le car à 120 m) ; un véhicule du joueur de travers et tourné vers leur voie (`enManoeuvre`) vu 1,8 m plus large, arrêt à 8 m ; en plein dépassement d'une chose arrêtée, si quelque chose arrive en face, encore derrière elle se rabat derrière, déjà passée devant (c'était le blocage devant le labo : une voiture qui doublait le van garé, nez à nez avec le car, chacun attendant l'autre).

Le van en fourgon de 3,10 m d'empattement (09/12/2026, engins.js `van`) : `TEMPERAMENTS.van` braqMax 0,63, hauteur 0,226, giration 0,52 (rapportés à l'empattement : le même rayon de braquage, la même hauteur du centre de gravité et la même inertie qu'avec les 2,6 m d'avant) ; ses trois cercles (`dims.off`).
