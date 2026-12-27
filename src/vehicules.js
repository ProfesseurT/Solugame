// Les véhicules du joueur (tracteur, van, voitures empruntées) et les voitures de la départementale.
import * as THREE from 'three';
import { angle, versAngle, borne, bruit, entre, amortir as lisser } from './outils.js';
import { sol as solEn, chaussee, autreEtage, vitesseBosse, zRN, yRN, surBande } from './relief.js';
import { solQuartier } from './quartier.js';
import { reparerVitres } from './engins.js'; // (une voiture qui revient au bout de sa route : ses vitres cassées remises)
import { solVieuxBourg } from './vieuxbourg.js'; // (les pavés du Vieux Bourg, autour de l'église)
import { COUCHES } from './mobilier.js'; // (les poteaux couchés : les voitures de la départementale s'arrêtent devant)

/* ---------------------------------------------------------------- nature du sol
   D'après les surfaces dessinées dans monde.js (routes, place, cour, parcelles) : à reprendre
   si une route ou une cour change de place. Sert au roulement du tracteur, à ses cahots et aux pas.
   Renvoie 'asphalte', 'paves', 'gravier', 'herbe' ou 'vigne' (terre des parcelles). y : la hauteur (sur la colline, au-dessus
   du tunnel de la Garenne, de l'herbe : relief.js, chaussee). */
export function natureSol(x, z, col, y) {
  if (col) {
    const P = col.parcelles;
    for (let i = 0; i < P.length; i++) { const q = P[i]; if (x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1) return 'vigne'; }
  }
  if (x > 76 && x < 114 && z > -63 && z < -29) return 'paves';            // place
  if (x > 87 && x < 103 && z > -82 && z < -72) return 'paves';            // parvis de la mairie
  if (x > 25 && x < 155 && ((z > 2.5 && z < 6.5) || (z > 13.5 && z < 17.5))) return 'paves'; // trottoirs du bourg
  if (x > 70 && x < 120 && z > 6.5 && z < 13.5) return 'paves';           // cœur du bourg pavé
  if (z > 6.5 && z < 13.5 && !surBande(x, z)) return 'asphalte';          // départementale (plus loin, la nationale : relief.js, chaussee)
  if (x > 92 && x < 98 && z > -80 && z < 6.5) return 'paves';             // rue de la place, en petits pavés
  if (x > 162.15 && x < 167.85 && z > -29.5 && z < 6.5) return 'asphalte'; // la rue du Chevet (monde.js : CHEVET)
  if (x > 163.5 && x < 169.4 && z > -41.4 && z < -29.5) return 'paves';   // sa placette et le trottoir au pied du chœur de l'église
  if (x > -92 && x < -88 && z > -34 && z < 6.5) return 'gravier';         // chemin du domaine
  if (x > -115 && x < -62 && z > -72 && z < -34) return 'gravier';        // cour du domaine
  return solVieuxBourg(x, z) || solQuartier(x, z) || chaussee(x, z, y) || 'herbe';               // le quartier des Varennes (quartier.js), la route du château, le tour (relief.js)
}

// Caractère de chaque sol : bosses (m), fréquence des bosses (par m), résistance au roulement (m/s²), adhérence
const SOLS = {
  asphalte: { A: 0.004, f: 0.9, res: 0.32, grip: 1 },
  paves: { A: 0.012, f: 2.6, res: 0.4, grip: 0.95 },
  gravier: { A: 0.016, f: 1.7, res: 0.5, grip: 0.85 },
  herbe: { A: 0.022, f: 0.7, res: 0.6, grip: 0.8 },
  vigne: { A: 0.05, f: 1.1, res: 1.15, grip: 0.75 },
};

// le relief invisible sous les roues, entre -0,5 et 0,5
const bosse = (x, z) => bruit(x, z) - 0.5;
// ressort amorti : nouvelle vitesse de x vers la cible c (pulsation w, amortissement z)
const ressort = (dt, x, v, c, w, z) => v + (w * w * (c - x) - 2 * z * w * v) * dt;

/* ---------------------------------------------------------------- tracteur et van
   Une seule physique, réglée par véhicule : dimensions (modèle : rayons et hauteur des roues, empattement,
   cercles de collision, point de roulis) et tempérament (TEMPERAMENTS : vitesses, reprise, direction, rapports ; la tenue
   de route, plus bas : DYN).
   La tenue de route (Teddy, 01/12/2026 : « tu vas améliorer le drift et le rendre beaucoup plus réaliste. là, quand je
   hit le brake, ça part à 90 degré trop vite, efface le paramètrage et recommence ») : mu, l'adhérence de pointe des pneus
   (fois celle du sol, SOLS) ; muGlisse, ce qui en reste quand ils glissent (roues bloquées, ou en travers bien au-delà du
   pic) ; avant, la part du poids sur l'essieu avant ; hauteur, celle du centre de gravité, rapportée à l'empattement (le
   report de charge au freinage et à l'accélération) ; giration, le rayon de giration en lacet, rapporté à l'empattement
   (l'inertie : l'arrière part en douceur) ; pneu, la raideur de la courbe du pneu (le pic d'adhérence vers 1,9 / pneu
   radian de dérive) ; arriere, ce que les pneus arrière tiennent de plus que ceux de l'avant (un léger sous-virage, comme
   sur la route) ; esp, le correcteur de trajectoire (0 : aucun) ; freinAr, ce que le répartiteur donne à l'arrière,
   rapporté à sa charge ; frMain, la force du frein à main rapportée à ce que l'arrière porte à l'arrêt (au-delà de 1, les
   roues arrière bloquent). Un tempérament qui n'en dit rien prend DYN. */
export const TEMPERAMENTS = {
  // le tracteur : tenace, à l'aise dans les vignes ; lourd de l'arrière, haut, ses pneus agraires peu raides : il ne
  // glisse presque pas (son frein à main freine ses grandes roues arrière sans les bloquer : elles portent l'essentiel du
  // poids). Le gros tracteur de compétition (engins.js, 01/12/2026) : plus de reprise et 50 km/h sur la route, toujours
  // lent dans les vignes ; la remorque attelée l'alourdit (remorque.js : atteler)
  tracteur: { vmax: 14, vmaxVigne: 4.2, vmaxAr: 3.8, vmaxArVigne: 2.4, acc: 4.4, accAr: 2.2, frein: 6.5, alat: 6.2, braqMax: 0.6, volant: 6,
    rapports: [0, 3.4, 7.4, 99], resVigne: 1, ressorts: 1,
    mu: 1, muGlisse: 0.85, avant: 0.38, hauteur: 0.3, giration: 0.6, pneu: 8.5, arriere: 1.1, esp: 0.6, freinAr: 0.9, frMain: 0.5,
    susp: { f: 2.3, fAr: 3.1, z: 0.2, zAr: 0.13, deb: 0.06, debAr: 0.04, barre: 0 } },
  // le van : plus vif et plus rapide sur la route, mal à l'aise entre les rangs ; il glisse un peu moins qu'une voiture.
  // (Le fourgon du 09/12/2026, engins.js : 3,10 m d'empattement au lieu de 2,6 ; braqMax, hauteur et giration rapportés à
  // l'empattement, réglés pour garder le même rayon de braquage, environ 4,2 m à l'essieu arrière, la même hauteur du
  // centre de gravité, 0,7 m, et la même inertie : avant, 0,55, 0,27 et 0,62.)
  van: { vmax: 19, vmaxVigne: 2.8, vmaxAr: 4.5, vmaxArVigne: 1.8, acc: 4.6, accAr: 2.6, frein: 8, alat: 7.6, braqMax: 0.63, volant: 7,
    rapports: [0, 4.2, 8.6, 13.2, 99], resVigne: 1.6, ressorts: 0.7,
    mu: 1.1, muGlisse: 0.7, avant: 0.56, hauteur: 0.226, giration: 0.52, pneu: 11, arriere: 1.05, esp: 1, freinAr: 0.8, frMain: 1.2,
    susp: { f: 1.3, fAr: 1.45, z: 0.3, deb: 0.12, barre: 0.35, charge: 0.3 } },
  // l'enjambeur : un portique haut, lent sur la route (25 à 30 km/h), chez lui dans les rangs (c'est son métier : peu de
  // résistance, il les enjambe) ; lourd en haut, il penche et tangue doucement ; braque court (rayon d'environ 3,6 m) ;
  // il ne glisse presque pas (son frein à main ne bloque pas les roues)
  enjambeur: { vmax: 8.3, vmaxVigne: 3.4, vmaxAr: 2.8, vmaxArVigne: 1.8, acc: 2.4, accAr: 1.6, frein: 5.5, alat: 4.2, braqMax: 0.6, volant: 5,
    rapports: [0, 2.6, 5.4, 99], resVigne: 0.5, ressorts: 0.85,
    mu: 1, muGlisse: 0.85, avant: 0.5, hauteur: 0.5, giration: 0.65, pneu: 6.5, arriere: 1.05, esp: 0.6, freinAr: 0.9, frMain: 0.5,
    susp: { f: 1.25, fAr: 1.25, z: 0.2, deb: 0.12, barre: 0, haut: 1.5 } },
  // une voiture empruntée (ou volée, en mode WTF) : la plus vive, accrocheuse sur la route, perdue dans les vignes ; c'est
  // elle qui glisse le mieux (propulsion : l'accélérateur tient la glisse)
  voiture: { vmax: 23, vmaxVigne: 2.4, vmaxAr: 5, vmaxArVigne: 1.6, acc: 5.6, accAr: 3, frein: 9.5, alat: 8.6, braqMax: 0.58, volant: 8,
    rapports: [0, 5, 10, 15.5, 99], resVigne: 2.2, ressorts: 0.55,
    mu: 1.2, muGlisse: 0.62, avant: 0.58, hauteur: 0.21, giration: 0.6, pneu: 11, arriere: 1.05, esp: 1, freinAr: 0.8, frMain: 1.7,
    susp: { f: 1.55, fAr: 1.75, z: 0.36, deb: 0.1, barre: 0.7 } },
  // une voiture électrique (engins.js : MODELES, elec ; main.js : Electrique) : la voiture, à trois choses près : le couple
  // tout de suite là (acc), un frein moteur marqué quand on lâche (freinMoteur : 2,6 au lieu
  // de 1,3 m/s²), un seul rapport (le régime suit la vitesse, tout droit : son sifflement) ; ses batteries au plancher, le
  // centre de gravité un peu plus bas
  electrique: { vmax: 23, vmaxVigne: 2.4, vmaxAr: 5, vmaxArVigne: 1.6, acc: 7, accAr: 3, frein: 9.5, alat: 8.6, braqMax: 0.58, volant: 8,
    rapports: [0, 99], resVigne: 2.2, ressorts: 0.5, freinMoteur: 2.6,
    mu: 1.2, muGlisse: 0.62, avant: 0.54, hauteur: 0.19, giration: 0.6, pneu: 11, arriere: 1.05, esp: 1, freinAr: 0.8, frMain: 1.7,
    susp: { f: 1.6, fAr: 1.75, z: 0.38, deb: 0.1, barre: 0.8 } },
  // un car (autocar.js : emprunté, ou volé en mode WTF) : lourd, lent à partir, il freine long, braque large (6,3 m
  // d'empattement : un demi-tour de 10 m de rayon), penche dans les virages ; perdu dans les vignes ; il ne glisse pas (son
  // frein de parc ne bloque pas les roues en roulant, l'ESP veille)
  car: { vmax: 15, vmaxVigne: 1.8, vmaxAr: 3, vmaxArVigne: 1.2, acc: 1.5, accAr: 1.2, frein: 5.2, alat: 3.6, braqMax: 0.62, volant: 10,
    rapports: [0, 3.5, 7.5, 11.5, 99], resVigne: 2.6, ressorts: 0.9,
    mu: 0.95, muGlisse: 0.85, avant: 0.36, hauteur: 0.18, giration: 0.5, pneu: 7, arriere: 1.12, esp: 1, freinAr: 0.9, frMain: 0.5,
    susp: { f: 1.15, fAr: 1.3, z: 0.42, deb: 0.1, barre: 0.5 } },
  // les machines de la coopérative (12/12/2026 ; main.js : Machine, leur famille donne la caméra et le son) : le tracteur
  // vigneron étroit (plus léger et plus court que le gros tracteur du domaine, chez lui dans les rangs) ; la machine à
  // vendanger (lourde, haute, lente sur la route, braque court) ; le chariot élévateur (roues arrière directrices : il
  // tourne dans un mouchoir, lent ; ses bandages pleins, perdus dans les vignes)
  etroit: { vmax: 11, vmaxVigne: 4.5, vmaxAr: 3.5, vmaxArVigne: 2.4, acc: 3.6, accAr: 2.0, frein: 6, alat: 5.5, braqMax: 0.62, volant: 6,
    rapports: [0, 3, 6.5, 99], resVigne: 0.8, ressorts: 0.9,
    mu: 1, muGlisse: 0.85, avant: 0.42, hauteur: 0.32, giration: 0.6, pneu: 8.5, arriere: 1.1, esp: 0.6, freinAr: 0.9, frMain: 0.5,
    susp: { f: 2.4, fAr: 3.2, z: 0.2, zAr: 0.13, deb: 0.05, debAr: 0.04, barre: 0 } },
  vendangeuse: { vmax: 6.5, vmaxVigne: 3, vmaxAr: 2.2, vmaxArVigne: 1.5, acc: 1.8, accAr: 1.3, frein: 4.5, alat: 3.4, braqMax: 0.55, volant: 4.5,
    rapports: [0, 2.2, 4.5, 99], resVigne: 0.5, ressorts: 0.8,
    mu: 1, muGlisse: 0.85, avant: 0.5, hauteur: 0.55, giration: 0.7, pneu: 6.5, arriere: 1.05, esp: 0.6, freinAr: 0.9, frMain: 0.5,
    susp: { f: 1.2, fAr: 1.2, z: 0.22, deb: 0.12, barre: 0, haut: 1.5 } },
  elevateur: { vmax: 4.6, vmaxVigne: 1.4, vmaxAr: 3.5, vmaxArVigne: 1.1, acc: 2.2, accAr: 2.0, frein: 6, alat: 3.2, braqMax: 0.85, volant: 7,
    rapports: [0, 99], resVigne: 2.5, ressorts: 0.4,
    mu: 1, muGlisse: 0.8, avant: 0.55, hauteur: 0.35, giration: 0.55, pneu: 9, arriere: 1.05, esp: 1, freinAr: 0.8, frMain: 0.5,
    susp: { f: 3.6, fAr: 3.6, z: 0.25, deb: 0.025, barre: 0 } },
  // le gerbeur du domaine (remorque.js : transpalette) : au pas d'un homme pressé, debout sur sa plateforme, électrique
  gerbeur: { vmax: 3.2, vmaxVigne: 0.9, vmaxAr: 2.4, vmaxArVigne: 0.8, acc: 2.0, accAr: 1.8, frein: 5, freinMoteur: 2.6, alat: 2.4, braqMax: 0.9, volant: 7,
    rapports: [0, 99], resVigne: 2.5, ressorts: 0.3,
    mu: 1, muGlisse: 0.8, avant: 0.5, hauteur: 0.3, giration: 0.55, pneu: 9, arriere: 1.05, esp: 1, freinAr: 0.8, frMain: 0.5,
    susp: { f: 3.8, fAr: 3.8, z: 0.3, deb: 0.018, barre: 0 } },
  // un vélo (velos.js : VeloJoueur, sa propre physique) : ce que lisent la conduite assistée et la caméra
  velo: { vmax: 7, vmaxVigne: 2, vmaxAr: 0.8, vmaxArVigne: 0.6, acc: 1.3, accAr: 1.2, frein: 5.2, alat: 5, braqMax: 0.7, volant: 1,
    rapports: [0, 99], resVigne: 1, ressorts: 0 },
};
/* Le mode sport (Teddy, 01/12/2026 : « tu vas aussi ajouter un mode sport dans les voitures avec le même bouton que courir
   afin de donner du peps à tous les véhicules ») : tant qu'on le tient (main.js : Maj, le clic du stick gauche, le doigt
   poussé franchement vers le haut), le tempérament est retouché par ces facteurs, chacun selon son caractère (ms, 0..1 : il
   monte en une demi-seconde, retombe en une seconde ; à zéro, le tempérament est celui de toujours, au bit près).
   acc : la reprise ; vmax : la vitesse de pointe (l'asymptote de la reprise, la résistance de l'air l'arrête avant) ;
   rapports : les rapports tirés plus haut (le moteur monte plus haut dans les tours avant de passer le suivant : le son) ;
   alat : ce que la direction s'autorise de côté ; vif : la vitesse du volant ; esp : le correcteur de trajectoire (moins
   d'1 : il laisse glisser un peu plus ; le couple qui empêche le tête-à-queue, plus bas, reste) ; patin : les roues
   arrière peuvent patiner à l'accélération sans le frein à main (une propulsion : la glisse se tient au pied) ; croisiere :
   la vitesse au doigt (pilote.js, main.js) ; essence : pétarades et flammes au lever de pied (audio.js, particules.js ; un
   diesel crache plutôt sa fumée noire). Un tracteur, l'enjambeur ou un car gagnent peu ; une voiture beaucoup ; la Vrille
   devient une bête (main.js : Sportive). Le vélo a sa physique (velos.js : VeloJoueur, il sprinte en danseuse). */
export const SPORT = {
  tracteur: { acc: 1.3, vmax: 1.15, rapports: 1.2, alat: 1.04, vif: 1.15, esp: 0.85, croisiere: 1.12 },
  enjambeur: { acc: 1.2, vmax: 1.1, rapports: 1.15, alat: 1, vif: 1.1, esp: 1, croisiere: 1.08 },
  van: { acc: 1.35, vmax: 1.22, rapports: 1.25, alat: 1.08, vif: 1.25, esp: 0.6, croisiere: 1.2, essence: true },
  voiture: { acc: 1.45, vmax: 1.28, rapports: 1.3, alat: 1.1, vif: 1.3, esp: 0.45, croisiere: 1.25, patin: true, essence: true },
  electrique: { acc: 1.4, vmax: 1.25, rapports: 1, alat: 1.1, vif: 1.3, esp: 0.45, croisiere: 1.25, patin: true }, // (ni pétarade ni flamme)
  car: { acc: 1.2, vmax: 1.12, rapports: 1.15, alat: 1.03, vif: 1.1, esp: 1, croisiere: 1.08 },
  camion: { acc: 1.22, vmax: 1.12, rapports: 1.15, alat: 1.04, vif: 1.1, esp: 0.9, croisiere: 1.08 },
  sport: { acc: 1.4, vmax: 1.25, rapports: 1.15, alat: 1.08, vif: 1.35, esp: 0.4, croisiere: 1.6, patin: true, essence: true },
};
// un pas de conduite en mode sport ne dépasse pas cette longueur (m) : plus vite, il avance en plusieurs (un mur fait 0,5 m)
const PAS_SPORT = 0.7;
// la tenue de route d'un tempérament qui n'en dit rien (un tempérament fait ailleurs, { ...TEMPERAMENTS.car, ... })
const DYN = { mu: 1.1, muGlisse: 0.8, avant: 0.55, hauteur: 0.25, giration: 0.55, pneu: 9, arriere: 1.1, esp: 1, freinAr: 0.8, frMain: 1.4 };
const G = 9.81;
// le pas de la tenue de route : 1/240 s (quatre pas par image à 60 images/s ; le pneu réagit en quelques centièmes de seconde)
const PAS = 1 / 240;
// la courbe du pneu (Pacejka simplifiée, sans courbure) : la force de côté en fraction de ce qu'il porte, d'après l'angle de
// dérive (rad) ; elle monte, passe un pic vers 1,87 / B radian, puis retombe vers sin(C π/2) = 0,76 en travers
const PAC_C = 1.45, PIC = Math.tan(Math.PI / (2 * PAC_C));
const pneu = (alpha, B) => Math.sin(PAC_C * Math.atan(B * alpha));
// la conduite qu'on a toujours eue en dessous de VCIN (m/s) ; la tenue de route possible au-dessus de VDYN (près de la
// limite des pneus : plus bas), les deux mêlées entre (à l'arrêt, l'angle de dérive n'a pas de sens ; les manœuvres et les
// demi-tours en trois temps gardent leur précision)
const VCIN = 3, VDYN = 6;
// Le contre-braquage laissé au joueur (Teddy, 09/12/2026 : « pour le drift, tu vas pas contrebraquer automatiquement, tu
// vas laisser le jouer faire. » ; la direction, plus bas, dans pas). L'angle des roues avant compte toujours par rapport à
// la caisse : le volant au milieu, elles sont droites, glisse ou pas. En glisse, la course de la direction s'ouvre (rad) :
// du côté du contre-braquage, jusqu'à la butée et BUTEE_GLISSE de plus (une voiture : 43 degrés au lieu de 33) ; vers
// l'intérieur, GLISSE_VOLANT de plus que ce que permet l'adhérence, seulement avec le frein à main (environ 14 degrés ; comme
// avant). Une course ouverte ne se referme (RETOUR, par seconde) que sous un volant lâché de ce côté, ou la glisse finie
// depuis FIN_GLISSE secondes : jamais la direction ne bouge d'elle-même sous la main du joueur. VIT_GLISSE : la vitesse des
// roues en glisse (rad/s), la même dans les deux sens. ESP_GLISSE : l'ESP coupé quand l'arrière glisse au-delà de tant de
// fois l'angle où ses pneus tiennent le mieux (une voiture : 17 degrés ; plus bas, l'ESP).
const GLISSE_VOLANT = 0.25, BUTEE_GLISSE = 0.17, VIT_GLISSE = 5, RETOUR = 3, FIN_GLISSE = 0.5, ESP_GLISSE = 1.8;
const DIMS = { rAr: 0.78, rAv: 0.45, yAr: 0.78, yAv: 0.45, emp: 2.25, off: [1.05, -0.95], r: 1.12, pivot: new THREE.Vector3(0, 0.75, -0.35) };
const DEUX = [{ x: 0, z: 0 }, { x: 0, z: 0 }, { x: 0, z: 0 }, { x: 0, z: 0 }, { x: 0, z: 0 }]; // (deux cercles, ou cinq : le car, 12 m de long, avant et arrière d'abord)
const tv = new THREE.Vector3();

/* Le moteur de gravité (Teddy, 25/12/2026 : « il va falloir réfléchir à la gravité et permettre aux véhicules de sauter » ;
   puis : « tu améliores [...] le moteur de gravité »). La caisse est un corps suspendu : sa hauteur, son tangage et son
   roulis ont une masse et une inertie ; chaque roue lit le sol (relief.js : sol, bosses comprises) et porte par un ressort
   et un amortisseur, entre une butée de compression (deb, au-delà : le talonnage) et la détente (le ressort déchargé : la
   roue ne tire jamais la caisse vers le bas, elle quitte le sol). Les quatre roues en l'air, il ne reste que la pesanteur :
   un projectile, qui garde sa vitesse et ses rotations. Rien n'est ajouté pour faire sauter : on décolle quand le sol se
   dérobe plus vite que la pesanteur ne ramène la caisse (une bosse, une arête, un tremplin : relief.js BOSSES).
   Tout est rapporté au kilo (des m/s²), comme la tenue de route. Les réglages (TEMPERAMENTS, susp ; SUSP sinon) :
   f, fAr : la fréquence propre de la caisse sur ses ressorts, à l'avant et à l'arrière (Hz ; une berline 1,2 à 1,6, une
   sportive 2 et plus, un tracteur sans suspension arrière près de 3 : ses pneus) ; z, zAr : l'amortissement (1 : critique ;
   0,3 à 0,4 pour une voiture, 0,15 pour des pneus agraires, qui rebondissent) ; deb, debAr : la course jusqu'à la butée
   (m) ; barre : ce que les barres antiroulis ajoutent de raideur en roulis ; charge : la part du poids à vide qu'il porte
   en plus, plein (le van et ses 18 cartons), sur l'essieu arrière ; haut : l'inertie en roulis d'un engin haut perché. */
export const SUSP = { f: 1.5, fAr: 1.7, z: 0.35, deb: 0.1, barre: 0.5, charge: 0, haut: 1 };
// g : la vraie pesanteur ; libre : la hauteur des roues au-dessus du sol à partir de laquelle on compte un saut (m) ;
// doux : en dessous (m/s), un atterrissage ne se remarque pas ; amorti : la vitesse au-delà de laquelle l'amortisseur ne
// freine pas plus (m/s : ses clapets ; un trottoir n'est pas un tremplin) ; butee : la raideur de la butée, en fois celle
// du ressort ; dur : au-delà de la butée (m), la caisse ne s'enfonce plus (jamais sous le sol) ; tgMax, rlMax : jamais plus
// penché que cela par rapport au sol en vol (rad : il retombe sur ses roues, le jeu reste comique) ; frein : ce que l'air
// reprend aux rotations en vol (par seconde) ; ech : un point de sol tous les `ech` mètres au plus (la même bosse lue
// pareil à 30, 60 et 120 images/s)
export const SAUT = { g: 9.81, libre: 0.04, doux: 1.4, amorti: 3, butee: 14, dur: 0.07, tgMax: 0.5, rlMax: 0.4, frein: 1.2, ech: 0.25 };
// les quatre roues : avant gauche, avant droite, arrière gauche, arrière droite (tampons du calcul)
const RX = [0, 0, 0, 0], RZ = [0, 0, 0, 0], G0 = [0, 0, 0, 0], G1 = [0, 0, 0, 0], RW = [0, 0, 0, 0], RC = [0, 0, 0, 0], RS = [0, 0, 0, 0], RD = [0, 0, 0, 0], RF = [0, 0, 0, 0], RB = [0, 0, 0, 0], N1 = [0, 0, 0, 0], RN = [0, 0, 0, 0];
export class Tracteur {
  constructor(modele, genre = 'tracteur') {
    this.m = modele; this.genre = genre; this.T = TEMPERAMENTS[genre]; this.d = { ...DIMS, ...(modele.dims || {}) };
    this.pos = new THREE.Vector3(); this.h = 0; this.v = 0; this.braq = 0;
    // la tenue de route : vitesse de côté à l'essieu arrière (m/s, positive vers la gauche du véhicule), frein à main lissé
    // 0..1, ce qui glisse 0..1 (traces, fumée, crissement), en glisse 0..1 (l'arrière parti), l'ESP en service 0..1, les
    // roues arrière qui patinent 0..1, les gaz que coupe l'ESP 0..1, le volant en butée à fond 0..1, la rotation que l'ESP
    // attend (rad/s), la part de la tenue de route dans le dernier pas 0..1 ; la direction en glisse : la course ouverte
    // vers le contre-braquage, à gauche et à droite 0..1, celle qu'ouvre le frein à main vers l'intérieur 0..1, la direction
    // laissée au joueur 0..1 (libre : la glisse en cours, ou une course encore ouverte ; la conduite assistée ne la prend
    // pas, pilote.js), depuis quand la glisse est finie (s)
    this.vT = 0; this.fm = 0; this.glisse = 0; this.derive = 0; this.esp = 1;
    this.patin = 0; this.coupe = 0; this.butee = 0; this.rRef = 0; this.wDyn = 0; this.cG = 0; this.cD = 0; this.ouv = 0; this.libre = 0; this.tFin = 9;
    this.rotR = 0; this.rotA = 0; this.vignes = false; this.choc = 0; this.chocVu = 0; this.charge = 0;
    this.autres = []; // les autres véhicules du joueur (main.js), qu'on ne traverse pas
    this.corps = null; // (son corps dans les chocs entre véhicules, chocs.js : il y répond aux voitures et aux autres véhicules)
    this.enChoc = false; this.tChoc = 0; this.dureeChoc = 0; // (après un choc : glisseChoc, plus bas)
    this.sol = 'gravier';
    // commandes lissées
    this.pedale = 0; this.frein = 0; this.tRecul = 0; this.lacet = 0;
    // pour le son et la caméra : régime 0..1, effort 0..1, rapport, cahots 0..1, frottement contre un mur 0..1
    this.regime = 0.15; this.effort = 0; this.rapport = 1; this.cahot = 0; this.frotte = 0;
    this.volant = 0; this.aLong = 0; this.aLat = 0;
    // caisse sur ressorts : roulis, tangage, pompage et leurs vitesses ; essieu avant oscillant
    this.rl = 0; this.rlv = 0; this.tg = 0; this.tgv = 0; this.pp = 0; this.ppv = 0; this.es = 0; this.esv = 0;
    this.nx = 0; this.nz = 0; // (heurter : la normale du dernier contact)
    this.kN = 1; this.tPlat = 9; this.vol = false; this.tVol = 0; // (aucune roue ne porte, depuis quand : sync)
    // la pente sous les roues (relief.js) : en long (positive en montée), le véhicule penché d'autant (tangage, roulis)
    this.pente = 0; this.solTg = 0; this.solRl = 0;
    // le moteur de gravité (SUSP, SAUT) : la caisse suspendue. yc, vy : la hauteur et la vitesse verticale de son centre de
    // gravité ; ct, cr : son tangage (positif : le nez plonge) et son roulis (positif : la gauche monte), en pentes, dans le
    // monde ; ctv, crv : leurs vitesses ; sg : le sol lu sous chaque roue au pas d'avant ; sx, sz, sh : où il était (les
    // points de sol entre deux images) ; roue : la charge de chaque roue, 0 en l'air (en fois ce qu'elle porte à l'arrêt) ;
    // porteAv, porteAr : ce que le sol rend à chaque essieu (1 : son poids ; 0 : en l'air ; la tenue de route) ;
    // haut : la hauteur des roues au-dessus du sol ; air : les quatre roues en l'air (plus d'adhérence : pas) ; atterri : la
    // force du dernier atterrissage, talon : celle du dernier talonnage (m/s, lues puis remises à zéro par main.js : le
    // bruit, la secousse, la poussière) ; saute : la hauteur du saut en cours, tSaut : sa durée, dSaut : sa longueur ;
    // colle : les roues ne quittent pas le sol (une remorque attelée, le traitement : main.js ; sansSaut : les bancs)
    this.yc = 0; this.vy = 0; this.ct = 0; this.cr = 0; this.ctv = 0; this.crv = 0; this.sg = [0, 0, 0, 0]; this.sn = [0, 0, 0, 0]; this.sl = [0, 0, 0, 0]; this.sx = 0; this.sz = 0; this.sh = 0;
    this.roue = [1, 1, 1, 1]; this.porteAv = 1; this.porteAr = 1; this.compr = 0;
    this.haut = 0; this.air = false; this.atterri = 0; this.talon = 0; this.saute = 0; this.tSaut = 0; this.dSaut = 0; this.colle = false; this.sansSaut = false;
    // le mode sport (SPORT, plus haut) : son niveau 0..1 ; le tempérament retouché (TS, ses rapports RS) ; celui du dernier
    // pas (Te : la conduite assistée le lit) ; la vitesse atteinte en mode sport, au-delà de vmax, qu'on garde en roue libre
    // une fois lâché (vHaut : sans le frein des vignes) ; la croisière au doigt (kCroisiere) ; les pétarades (pet : leur
    // compte, audio.js et particules.js y répondent ; petN : combien de claquements ; tPied : depuis quand le pied est
    // levé ; arme : le pied était au plancher ; tCrepite : le prochain claquement du moteur qui retient)
    this.ms = 0; this.TS = null; this.RS = null; this.Te = null; this.vHaut = 0; this.kCroisiere = 1;
    this.pet = 0; this.petN = 0; this.tPied = 9; this.arme = false; this.tCrepite = 0;
    modele.groupe.rotation.order = 'YXZ';
  }
  // (y : la hauteur où il était, pour l'étage au-dessus du tunnel de la Garenne : relief.js, sol ; sans elle, la route)
  placer(x, z, h, y = 0) {
    this.vHaut = 0;
    this.pos.set(x, y, z); this.h = h; this.v = 0; this.vT = 0; this.fm = 0; this.glisse = 0; this.derive = 0; this.esp = 1; this.patin = 0; this.coupe = 0; this.butee = 0; this.rRef = 0; this.wDyn = 0; this.cG = this.cD = this.ouv = this.libre = 0; this.tFin = 9; this.lacet = 0; this.aLong = this.aLat = 0; this.pedale = this.frein = 0; this.braq = 0;
    this.rl = this.rlv = this.tg = this.tgv = this.pp = this.ppv = this.es = this.esv = 0;
    this.enChoc = false; this.tChoc = 0; this.dureeChoc = 0;
    this.solTg = this.solRl = null; // posé d'un coup sur la pente
    this.vy = 0; this.ctv = this.crv = 0; this.haut = 0; this.air = false; this.atterri = 0; this.talon = 0; this.saute = 0; this.tSaut = 0; this.dSaut = 0; this.porteAv = this.porteAr = 1;
    this.sync(0, 0);
  }
  // gaz -1..1 (NaN : doigt posé, on garde la vitesse), braq -1..1 (positif : à gauche), fm : frein à main (0 ou 1), sport :
  // le mode sport demandé (main.js : conduire ; jamais par la conduite assistée elle-même)
  update(dt, gaz, braq, col, voitures, t, fm = 0, sport = 0) {
    if (dt <= 0) return;
    // le mode sport : il monte en une demi-seconde, retombe en une seconde (la puissance ne tombe pas d'un coup) ; sans lui,
    // rien ne bouge (ms reste à 0)
    if (sport || this.ms > 0) {
      this.ms += ((sport ? 1 : 0) - this.ms) * lisser(dt, sport ? 5 : 4);
      if (!sport && this.ms < 0.02) this.ms = 0;
    }
    // (plus vite que PAS_SPORT par image : en plusieurs pas, le choc le plus fort de l'image gardé ; main.js : Sportive)
    const n = this.nPas(dt);
    if (n <= 1) this.pas(dt, gaz, braq, col, voitures, t, fm);
    else {
      let choc = 0;
      for (let i = 0; i < n; i++) { this.pas(dt / n, gaz, braq, col, voitures, t, fm); choc = Math.max(choc, this.chocVu); }
      this.chocVu = choc;
    }
    if (this.ms > 0 || this.vHaut > 0 || this.kCroisiere !== 1) this.apresSport(dt);
  }
  // en combien de pas avancer pendant dt : un seul, sauf en mode sport (jamais plus de PAS_SPORT chacun)
  nPas(dt) { return this.ms > 0 ? Math.min(8, Math.ceil(Math.abs(this.v) * dt / PAS_SPORT)) : 1; }
  // le tempérament du mode sport : celui du véhicule, retouché par ses facteurs (SPORT) au niveau ms ; un objet gardé, rempli
  // à chaque pas (la remorque attelée change this.T : remorque.js)
  tSport() {
    const T = this.T, K = SPORT[this.sport ? 'sport' : this.elec ? 'electrique' : this.genre] || SPORT.voiture, m = this.ms;
    if (!this.TS) { this.TS = {}; this.RS = []; }
    const S = Object.assign(this.TS, T), R = this.RS, n = T.rapports.length;
    S.vmax = T.vmax * (1 + (K.vmax - 1) * m); S.acc = T.acc * (1 + (K.acc - 1) * m); S.alat = T.alat * (1 + (K.alat - 1) * m);
    S.esp = (T.esp ?? DYN.esp) * (1 + (K.esp - 1) * m);
    R.length = n; for (let i = 0; i < n; i++) R[i] = T.rapports[i] * (1 + (K.rapports - 1) * m);
    S.rapports = R; S.vif = 1 + (K.vif - 1) * m; S.patinSport = K.patin ? m : 0;
    return S;
  }
  // une fois par image, en mode sport ou juste après : la croisière au doigt, la vitesse gardée au-delà de vmax, les pétarades
  apresSport(dt) {
    const K = SPORT[this.sport ? 'sport' : this.elec ? 'electrique' : this.genre] || SPORT.voiture, m = this.ms;
    this.kCroisiere = m > 0 ? 1 + ((K.croisiere ?? 1) - 1) * m : 1;
    // lâché au-delà de sa vitesse de pointe ordinaire, on ralentit en roue libre (la résistance de l'air, le frein moteur) ;
    // le frein des vignes (entrer trop vite dans un rang) ne sert qu'à elles
    if (m > 0) this.vHaut = Math.max(this.vHaut, this.v);
    else { this.vHaut = Math.min(this.vHaut, this.v); if (this.vHaut <= this.T.vmax) this.vHaut = 0; }
    // les pétarades d'un moteur à essence (audio.js, particules.js : pet change) : au lever de pied, haut dans les tours,
    // deux à quatre claquements ; puis, tant que le moteur retient, lancé, un claquement de loin en loin (2,5 s au plus)
    if (!K.essence || m < 0.3) { this.arme = false; return; }
    if (this.pedale > 0.6) { this.tPied = 0; this.arme = true; return; }
    this.tPied += dt;
    const av = Math.abs(this.v);
    if (this.arme && this.pedale < 0.2) {
      this.arme = false;
      if (this.tPied < 0.45 && this.regime > 0.32 && av > 4) { this.pet++; this.petN = 2 + Math.floor(Math.random() * 3); this.tCrepite = 0.35 + Math.random() * 0.3; }
    } else if (this.pedale < 0.1 && this.tPied < 2.5 && this.regime > 0.4 && av > 8 && (this.tCrepite -= dt) <= 0) {
      this.pet++; this.petN = 1; this.tCrepite = 0.25 + Math.random() * 0.5;
    }
  }
  // un pas de conduite (update : un ou plusieurs par image)
  pas(dt, gaz, braq, col, voitures, t, fm = 0) {
    const S = SOLS[this.sol] || SOLS.herbe, vign = this.vignes, T = this.ms > 0 ? this.tSport() : this.T, EMP = this.d.emp;
    this.Te = T;
    const av0 = Math.abs(this.v);
    // en l'air (sync : le saut), les roues ne touchent rien : ni moteur, ni frein, ni frein à main, ni direction
    if (this.air) { gaz = Number.isNaN(gaz) ? gaz : 0; braq = 0; fm = 0; }

    /* -- pédales : on part, on freine et on recule en douceur */
    const garder = Number.isNaN(gaz);
    let pousse = 0, frein = 0;
    if (!garder) {
      if (gaz > 0.02) { if (this.v < -0.05) frein = gaz; else pousse = gaz; this.tRecul = 0; }
      else if (gaz < -0.02) {
        if (this.v > 0.05) { frein = -gaz; this.tRecul = 0; }
        else { this.tRecul += dt; if (this.tRecul > 0.35 || this.v < -0.05) pousse = gaz; else frein = -gaz; } // court arrêt avant la marche arrière
      } else this.tRecul = 0;
    }
    this.pedale += borne(pousse - this.pedale, -5 * dt, 2.6 * dt);
    this.frein += borne(frein - this.frein, -8 * dt, 5 * dt);
    // le frein à main se tire en un dixième de seconde environ : les roues arrière bloquent en douceur
    this.fm += ((fm ? 1 : 0) - this.fm) * lisser(dt, fm ? 9 : 7);

    /* -- ce que portent les pneus (tout est rapporté au kilo : des m/s²). Au freinage la charge passe sur l'avant, à
       l'accélération sur l'arrière (aLong : l'image d'avant) */
    const mu = (T.mu ?? DYN.mu) * S.grip, AV = T.avant ?? DYN.avant, HC = T.hauteur ?? DYN.hauteur, axC = borne(this.aLong, -12, 12);
    // (ce que le sol rend à chaque essieu, la suspension, sync : 1 sur le plat, moins sur une crête, plus dans un creux,
    // rien en l'air ; à 1, rien ne change à la conduite de toujours)
    const zf = Math.max(0.01, Math.max(0.15 * G, G * AV - axC * HC) * this.porteAv), zr = Math.max(0.01, Math.max(0.15 * G, G * (1 - AV) + axC * HC) * this.porteAr);
    // le frein à main : ce qu'il demande à l'arrière, rapporté à ce que l'arrière porte ; au-delà, ses roues bloquent (bloque
    // 0..1 ; allégé par un freinage, l'arrière bloque plus tôt). Bloquées, le moteur ne les fait plus tourner.
    const hb = this.fm * (T.frMain ?? DYN.frMain) * G * (1 - AV) / zr, bloque = entre(0.85, 1.1, hb);

    /* -- vitesse */
    const vmax = vign ? T.vmaxVigne : T.vmax, vmaxAr = vign ? T.vmaxArVigne : T.vmaxAr;
    let acc = 0;
    if (this.air) { /* les roues en l'air : rien ne pousse */ } else if (this.pedale > 0.01) {
      const r = Math.max(0, this.v) / vmax;
      // (roues arrière bloquées, le moteur ne les fait plus tourner ; l'ESP qui rattrape coupe les gaz : coupe)
      acc += this.pedale * T.acc * S.grip * Math.max(0, 1 - r * r) * (1 - bloque) * (1 - 0.85 * this.coupe);
    } else if (this.pedale < -0.01) {
      const r = Math.max(0, -this.v) / vmaxAr;
      acc += this.pedale * T.accAr * S.grip * Math.max(0, 1 - r * r);
    }
    // résistance : roulement (en partie compensé par le moteur), air, frein moteur quand on lâche ;
    // rien quand le doigt est posé (la vitesse est gardée)
    let res = 0;
    if (this.air) res = 0.0015 * av0 * av0; // (en l'air : l'air seul)
    else if (!garder) res = S.res * (vign ? T.resVigne : 1) * (1 - 0.6 * Math.abs(this.pedale)) + 0.0015 * av0 * av0 + (Math.abs(this.pedale) < 0.05 ? T.freinMoteur ?? 1.3 : 0);
    // entrée dans les vignes trop vite (hors des vignes, lâché du mode sport au-delà de vmax : la roue libre, vHaut)
    const vLim = vign || !this.vHaut ? vmax : Math.max(vmax, this.vHaut);
    if (this.v > vLim && !this.air) res += 1.2 + (this.v - vLim) * 1.6;
    if (this.v < -vmaxAr && !this.air) res += 1.5;
    // les pneus frottent dans les virages serrés (lent : la tenue de route, plus bas, donne ce frottement elle-même)
    res += 0.1 * Math.abs(this.aLat) * (1 - this.wDyn);
    res += this.frein * T.frein * S.grip;
    res += Math.min(1, hb) * (1 - bloque) * mu * zr;             // le frein à main qui ne bloque pas (encore : le car, jamais)
    if (this.air) res = 0.0015 * av0 * av0; // (en l'air : l'air seul freine)
    const vAvant = this.v;
    this.v += acc * dt;
    const dres = res * dt;
    if (Math.abs(this.v) <= dres && Math.abs(acc) < 0.01) this.v = 0;
    else this.v -= Math.sign(this.v) * Math.min(Math.abs(this.v), dres);
    if (this.frein > 0.01 && vAvant !== 0 && Math.sign(this.v) !== Math.sign(vAvant)) this.v = 0; // le frein ne fait pas reculer
    // la pente : on ralentit en montée, on prend de l'élan en descente (doigt posé, la vitesse est gardée ; arrêté sans
    // pédale, le frein tient)
    if (!this.air && !garder && (Math.abs(this.v) > 0.4 || Math.abs(this.pedale) > 0.05)) this.v -= 9.81 * 0.8 * this.pente * dt;
    const vLong = this.v, av = Math.abs(this.v);

    /* -- direction : le volant tourne à vitesse finie et revient seul ; son angle est borné par l'adhérence (lim0 : ce qui
       donne alat, l'accélération de côté que les pneus tiennent sans peine ; la conduite assistée compte dessus). Les roues
       arrière bloquées (frein à main), la borne s'ouvre vers l'intérieur : l'arrière ne tient plus, l'avant peut braquer pour
       le faire partir (GLISSE_VOLANT).
       En glisse, le joueur tient le volant (Teddy, 09/12/2026 : « pour le drift, tu vas pas contrebraquer automatiquement,
       tu vas laisser le jouer faire. ») : l'angle des roues compte par rapport à la caisse, le volant au milieu les met
       droites, rien ne les tourne à sa place. Seule la course change : la glisse partie d'un côté, celle du contre-braquage
       s'ouvre jusqu'à la butée (et BUTEE_GLISSE de plus), assez pour rattraper une glisse de 40 degrés ; elle ne se referme
       que lâchée de ce côté-là, ou la glisse finie depuis FIN_GLISSE (on retrouve alors la direction de tous les jours).
       Avant (01/12/2026), le volant comptait à partir de la direction où allait la voiture : lâché, les roues s'y remettaient
       d'elles-mêmes (la chasse), le contre-braquage se défaisait tout seul à mesure que la glisse se refermait (CONTRE,
       AMORTI) : la voiture contre-braquait à la place du joueur. Hors glisse, tout est comme avant (le frein à main lâché,
       sa course vers l'intérieur reste ouverte jusqu'au volant au milieu, ou 0,5 s ; avant, elle se refermait d'un coup). */
    const betaR = Math.atan2(this.vT, Math.max(1, av)); // l'angle de glisse de l'arrière (positif : il part vers la gauche)
    const lance = entre(VCIN, VDYN, this.v), enGlisse = entre(0.06, 0.16, Math.abs(betaR)) * lance;
    // à fond et en butée de volant, bien lancé, une voiture survire un peu (Teddy, 24/11/2026 ; CLAUDE.md, la conduite au
    // doigt) : l'aide laisse les pneus aller jusqu'à leur vraie limite (butee) ; l'arrière, qui pousse, la touche le premier,
    // et l'ESP le rattrape
    this.butee += ((this.pedale > 0.9 && Math.abs(braq) > 0.95 && av > 12 ? 1 : 0) - this.butee) * lisser(dt, 3);
    let lim0 = Math.min(T.braqMax, Math.atan(EMP * T.alat * S.grip / Math.max(0.01, av * av)));
    if (this.butee > 0.01) lim0 += Math.max(0, Math.min(T.braqMax, Math.atan(EMP * 0.95 * mu * G / Math.max(0.01, av * av))) - lim0) * this.butee;
    // les courses ouvertes : elles s'ouvrent d'un coup (les roues suivent à leur vitesse) quand la glisse part de leur côté
    // (cG : l'arrière part à gauche, on contre-braque à gauche ; cD, à droite) ou qu'on tire le frein à main (ouv), et ne se
    // referment que sous un volant qui ne pousse pas de leur côté, ou la glisse finie depuis FIN_GLISSE (tFin). La glisse
    // se compte ici à la vitesse tout entière (lanceT) : presque en travers, la vitesse en long tombe, la glisse continue.
    const u = borne(braq, -1, 1), fmOuvre = bloque * lance, k = RETOUR * dt, lanceT = entre(VCIN, VDYN, Math.hypot(this.v, this.vT));
    const tG = entre(0.06, 0.16, betaR) * lanceT, tD = entre(0.06, 0.16, -betaR) * lanceT;
    this.tFin = tG > 0 || tD > 0 || fmOuvre > 0 ? 0 : this.tFin + dt;
    const fin = this.tFin > FIN_GLISSE;
    this.cG = tG >= this.cG ? tG : fin || u < 0.05 ? Math.max(tG, this.cG - k) : this.cG;
    this.cD = tD >= this.cD ? tD : fin || u > -0.05 ? Math.max(tD, this.cD - k) : this.cD;
    this.ouv = fmOuvre >= this.ouv ? fmOuvre : fin || Math.abs(u) < 0.05 ? Math.max(fmOuvre, this.ouv - k) : this.ouv;
    this.libre = Math.max(tG, tD, this.cG, this.cD);
    // (hors glisse, cG, cD nuls et ouv celui du frein à main : lim0, plus GLISSE_VOLANT avec le frein à main, comme avant)
    const base = lim0 + this.ouv * GLISSE_VOLANT, c = u > 0 ? this.cG : this.cD;
    const cible = borne(u * (base + (T.braqMax + BUTEE_GLISSE - base) * c), -T.braqMax - this.cD * BUTEE_GLISSE, T.braqMax + this.cG * BUTEE_GLISSE);
    const rentre = Math.abs(cible) < Math.abs(this.braq) || cible * this.braq < 0;
    let vit0 = (rentre ? 2.4 : 1.35) / (1 + av * 0.07);
    if (T.vif) vit0 *= T.vif; // (le mode sport : une direction plus vive)
    const vit = vit0 + (VIT_GLISSE - vit0) * this.libre;
    this.braq += borne(cible - this.braq, -vit * dt, vit * dt);
    this.volant = this.braq * T.volant;

    /* -- la tenue de route, par pas de PAS : un modèle « bicyclette » (un essieu avant qui braque, un essieu arrière),
       l'essieu arrière au point de référence du véhicule (pos : c'est autour de lui que le véhicule a toujours tourné, la
       conduite assistée le suit en poursuite pure). L'état : v (en long), vT (de côté, à l'essieu arrière, positive vers la
       gauche), lacet. Chaque essieu porte une force de côté d'après son angle de dérive (la courbe du pneu), dans ce qui
       reste de son adhérence une fois le freinage ou la traction servis (l'ellipse d'adhérence : en long, le pneu porte 15 %
       de plus ; l'ABS et l'antipatinage gardent 44 % de côté) ; les roues bloquées glissent contre la vitesse de leur
       contact (muGlisse), aussi de côté : l'arrière part, mais l'inertie en lacet (giration) le fait partir en douceur.
       Lâché, l'arrière raccroche tout seul ; l'accélérateur tient la glisse (les roues arrière patinent : patin) ;
       contre-braquer redresse. Loin de leur limite, les pneus ne glissent pas : le véhicule tourne comme avant, autour de
       pos (wD, plus bas). */
    const B = T.pneu ?? DYN.pneu, MUG = mu * (T.muGlisse ?? DYN.muGlisse), K2 = ((T.giration ?? DYN.giration) * EMP) ** 2;
    // (les pneus arrière tiennent un peu plus, et sont un peu plus raides : un léger sous-virage, comme sur la route)
    const AR = T.arriere ?? DYN.arriere, muR = mu * AR, BR = B * AR;
    const b = EMP * AV, a = EMP - b, tw = this.d.xAv ?? 0.8; // b : du centre de gravité à l'essieu arrière ; a : à l'avant
    const capX = 1.15 * mu, fr = this.frein * T.frein * S.grip, partAr = zr / (zf + zr) * (T.freinAr ?? DYN.freinAr);
    const uF = Math.min(0.9, fr * (1 - partAr) / (capX * zf));
    const uR = Math.min(0.9, (Math.abs(acc - fr * partAr) + Math.min(1, hb) * (1 - bloque) * mu * zr) / (capX * zr));
    const latF = Math.sqrt(1 - uF * uF), latR = Math.sqrt(1 - uR * uR);
    const espK = (T.esp ?? DYN.esp) * this.esp, espMax = 0.6 * mu * zf * tw / K2, pk = PIC / B, patin = this.patin;
    const wob = vign && av > 0.5 ? Math.sin(t * 2.7 + this.pos.z * 0.9) * 0.05 * Math.min(1, av / 3) : 0; // les ornières font louvoyer
    const tanB = Math.tan(this.braq), cB = Math.cos(this.braq), sB = Math.sin(this.braq);
    const n = Math.max(1, Math.ceil(dt / PAS - 1e-6)), h = dt / n, kLacet = lisser(h, 9), kRef = lisser(h, 8), adh = T.alat * S.grip * 1.2 * h;
    let fxMoy = 0, coupe = 0;
    // (une glisse en cours, les roues arrière bloquées ou qui patinent : la tenue de route garde la main, plus bas)
    const lache = Math.max(bloque, this.patin, enGlisse);
    // (après un choc, chocs.js : il glisse et tourne seul, glisseChoc ; sinon la tenue de route, telle quelle)
    if (this.air) {
      // en l'air : un projectile. Sa vitesse et sa rotation gardées (dans le monde : le cap tourne, la vitesse non)
      for (let i = 0; i < n; i++) {
        const d = this.lacet * h, vx = this.v, vT = this.vT;
        this.v = vx + vT * d; this.vT = vT - vx * d; this.h = angle(this.h + d);
        const sx = Math.sin(this.h), sz = Math.cos(this.h);
        this.pos.x += (sx * this.v + sz * this.vT) * h; this.pos.z += (sz * this.v - sx * this.vT) * h;
      }
      this.wDyn = 0;
    } else if (this.enChoc) this.glisseChoc(dt, n, h, MUG, bloque, (this.v - vAvant) / dt);
    else for (let i = 0; i < n; i++) {
      const vx = this.v, vT = this.vT, r = this.lacet;
      // la tenue de route ne prend la main que près de la limite des pneus (ce que chaque essieu doit tenir de côté, dans ce
      // qui lui reste d'adhérence : de 72 à 92 %), roues bloquées, qui patinent, ou en glisse ; loin d'elle, un pneu ne
      // glisse pas (l'adhérence), le véhicule suit ses roues : la conduite d'avant, exacte (la conduite assistée, les bancs,
      // la main du joueur s'y fient). Et seulement lancé.
      const ay = Math.abs(vx * r), uY = Math.max(ay * (1 - AV) / (muR * zr * latR), ay * AV / (mu * zf * latF));
      const wD = entre(VCIN, VDYN, vx) * Math.max(entre(0.72, 0.92, uY), lache);
      this.wDyn = wD;
      // la conduite d'avant (lente, en marche arrière) : le lacet suit le braquage, en douceur ; le véhicule tourne, sa
      // vitesse non : ce qui reste de côté, les pneus l'effacent jusqu'à leur adhérence ; glisser de côté freine, les roues
      // bloquées aussi
      let kx = vx, kT = vT, kr = r, fxK = 0;
      if (wD < 1) {
        kr = r + ((vx / EMP) * tanB + wob - r) * kLacet;
        const d = kr * h; kT = vT - vx * d; kx = vx + vT * d;
        kT -= Math.sign(kT) * Math.min(Math.abs(kT), adh);
        fxK = -Math.sign(kx) * Math.min(Math.abs(kx) / h, Math.abs(kT) * 0.42 + bloque * MUG * zr);
        kx += fxK * h;
        if (wD === 0) this.rRef = kr; // (ce que l'ESP attend, prêt quand la tenue de route prend la main)
      }
      let dx = vx, dT = vT, dr = r, fxD = 0;
      if (wD > 0) {
        const vxa = Math.max(vx, 0.5), vyC = vT + b * r;
        // les angles de dérive : l'avant, entre ses roues et la vitesse de son essieu ; l'arrière, entre l'axe et la sienne
        const aF = this.braq - Math.atan2(vT + EMP * r, vxa), aR = -Math.atan2(vT, vxa);
        const Ff = mu * zf * pneu(aF, B) * latF;
        let Fr = muR * zr * pneu(aR, BR) * latR * (1 - bloque), Fxr = 0;
        // les roues arrière qui patinent (patin, plus bas) : leur force est celle d'un pneu qui glisse, contre la vitesse de
        // glissement de son contact (de côté vT, en long ce dont elles tournent plus vite que le sol) ; le moteur s'y
        // équilibre : elle sert d'abord à pousser, ce qui reste tient de côté. L'accélérateur tient la glisse.
        if (patin > 0) {
          const u = Math.min(0.9, Math.max(0, acc) / (MUG * zr)), dl = Math.max(1.5, Math.abs(vT) * u / Math.sqrt(1 - u * u));
          Fr += (-MUG * zr * vT / Math.hypot(dl, vT) * (1 - bloque) - Fr) * patin;
        }
        if (bloque > 0) { const k = bloque * MUG * zr / Math.max(0.3, Math.hypot(vx, vT)); Fr -= k * vT; Fxr = -k * vx; }
        const FyB = Ff * cB, FxB = -Ff * sB;
        let M = (a * FyB - b * Fr) / K2, fesp = 0;
        // l'ESP : quand le véhicule tourne plus que ne le veut le volant (survirage), il freine la roue avant de
        // l'extérieur : un couple qui le redresse, un peu de vitesse perdue, et il coupe les gaz (coupe, à l'image d'après) ;
        // coupé par le frein à main (plus bas). Un gros freinage en virage fait rentrer l'arrière un peu, sans plus.
        if (espK > 0) {
          // (la rotation attendue suit le volant avec le temps de réponse du véhicule, rRef : quand on redresse le volant en
          // sortie de virage, le véhicule qui tourne encore n'est pas en survirage)
          const rMax = 0.85 * mu * G / vxa;
          this.rRef += (borne(vxa * tanB / EMP, -rMax, rMax) - this.rRef) * kRef;
          const e = r - this.rRef, bE = Math.atan2(vT, vxa);
          // (le lacet en trop, et l'arrière qui part : son angle de glisse près du pic de ses pneus ; en deçà, c'est un
          // virage, pas une glisse)
          let m = e * r > 0 ? Math.max(0, Math.abs(e) - 0.03) * 20 * Math.sign(e) : 0;
          m -= Math.sign(bE) * Math.max(0, Math.abs(bE) - 0.75 * pk) * 25;
          m = borne(m, -espMax, espMax) * espK; M -= m; fesp = Math.abs(m) * K2 / tw * (1 - uF);
          coupe = Math.max(coupe, Math.abs(m) / espMax);
        }
        // (Plus de couple qui ramène l'arrière au-delà de 40 degrés de glisse, comme le conducteur qui rattrape : Teddy,
        // 09/12/2026, « tu vas laisser le jouer faire » ; sans rien faire, la voiture peut partir en tête-à-queue. Il ne
        // tourne pas sans fin : ses pneus qui glissent la freinent et, presque en travers, la vitesse en long tombe sous
        // VDYN, la conduite d'avant reprend la main (le lacet suit les roues, la vitesse de côté s'efface) : elle finit en
        // travers, arrêtée. Frein à main tenu jusqu'à l'arrêt, volant braqué : 100 degrés à 15 m/s, 104 à 20 ; tout lâché
        // juste après le frein à main : 109 ; banc derive.)
        fxD = FxB + Fxr - fesp * Math.sign(vx);
        dr = r + M * h;
        dx = vx + (fxD + r * vyC) * h;
        dT = vyC + (FyB + Fr - r * vx) * h - b * dr;
      }
      this.v = kx + (dx - kx) * wD; this.vT = kT + (dT - kT) * wD; this.lacet = kr + (dr - kr) * wD;
      fxMoy += (fxK + (fxD - fxK) * wD) / n;
      this.h = angle(this.h + (this.lacet + wob * wD) * h);
      const sx = Math.sin(this.h), sz = Math.cos(this.h);
      this.pos.x += (sx * this.v + sz * this.vT) * h; this.pos.z += (sz * this.v - sx * this.vT) * h;
    }
    this.aLong += ((vLong - vAvant) / dt + fxMoy - this.aLong) * lisser(dt, 12);
    this.coupe += (coupe - this.coupe) * lisser(dt, coupe > this.coupe ? 20 : 4);
    this.aLat = this.v * this.lacet;
    // ce qui glisse (les traces, la fumée, le crissement : glisse 0..1) : un pneu au-delà de son pic d'adhérence, les roues
    // bloquées (en m/s, 3,5 pour tout) ; lent, ce qui reste de côté
    {
      const wD = this.wDyn, vxa = Math.max(this.v, 0.5), vF = this.vT + EMP * this.lacet;
      const aF = this.braq - Math.atan2(vF, vxa), aR = -Math.atan2(this.vT, vxa);
      const dyn = Math.max(Math.abs(this.vT) * entre(0.8, 1.6, Math.abs(aR) / pk) * (1 - bloque), Math.abs(vF) * entre(0.8, 1.6, Math.abs(aF) / pk));
      this.glisse = Math.min(1, Math.max(dyn * wD + Math.abs(this.vT) * (1 - wD), Math.hypot(this.v, this.vT) * bloque) / 3.5);
      this.derive = enGlisse;
    }
    // les roues arrière s'emballent (patin 0..1) quand l'arrière glisse au-delà du pic de ses pneus avec du moteur, sans
    // antipatinage (l'ESP coupé) ; lancées, elles continuent tant qu'on garde l'accélérateur (un pneu qui glisse accroche
    // moins qu'un pneu qui roule) : elles raccrochent quand on lève le pied ou que l'arrière revient dans l'axe
    {
      const aR = Math.abs(Math.atan2(this.vT, Math.max(0.5, this.v)));
      // (en mode sport, une propulsion patine aussi sans le frein à main : SPORT, patin)
      const veut = (this.esp < 1 || T.patinSport > 0.5) && this.pedale > 0.3 && this.v > VCIN ? (aR > pk ? 1 : aR < 0.4 * pk ? 0 : this.patin > 0.5 ? 1 : 0) : 0;
      this.patin += (veut - this.patin) * lisser(dt, veut > this.patin ? 10 : this.pedale > 0.3 ? 2 : 6);
    }
    // L'ESP coupé en glisse (Teddy, 09/12/2026, à la question de l'ESP : « ESP coupé en glisse ») : il se coupe quand on tire
    // le frein à main (on part en glisse exprès), ou quand l'arrière glisse franchement, au-delà de ESP_GLISSE fois l'angle
    // où ses pneus tiennent le mieux (une voiture, le van : 17 degrés ; le tracteur 21, le car 25, la Vrille 14 ; le plus
    // fort freinage en virage, l'ESP en service, n'en fait que 12 : banc derive) ; il ne revient que la glisse finie depuis
    // FIN_GLISSE (le balancier d'une glisse rattrapée en fait partie : il n'y touche pas). Coupé, il ne freine plus, ne coupe
    // plus les gaz (coupe : à zéro tout de suite, sans attendre qu'elle retombe), et les roues arrière peuvent patiner : le
    // joueur rattrape seul, ou part en tête-à-queue.
    if (this.fm > 0.05 || (this.v > VCIN && Math.abs(Math.atan2(this.vT, Math.max(1, Math.abs(this.v)))) > ESP_GLISSE * PIC / BR)) this.esp = this.coupe = 0;
    else if (this.tFin > FIN_GLISSE) this.esp = Math.min(1, this.esp + dt * 1.5);
    let fx = Math.sin(this.h), fz = Math.cos(this.h);

    /* -- deux cercles (avant, arrière) contre le décor, les voitures et l'autre véhicule du domaine */
    const touche = this.heurter(col, voitures);
    let nx = this.nx, nz = this.nz;
    this.chocVu = 0;
    let frotte = 0;
    if (touche) {
      this.vT *= 0.4;
      const n = Math.hypot(nx, nz) || 1; nx /= n; nz /= n;
      const sv = this.v >= 0 ? 1 : -1, fn = fx * nx + fz * nz, dot = fn * sv; // dot < 0 : on pousse contre l'obstacle
      if (dot < -0.8 && av > 2.5) { // de face : on rebondit
        this.chocVu = Math.min(1, av / 10); this.v *= -0.2; this.pedale = 0;
      } else if (dot < 0) {
        // en biais : on longe l'obstacle, on perd un peu de vitesse et le tracteur s'aligne dessus
        const s = -dot;
        this.v -= sv * Math.min(av, (1.5 + 5 * s) * s * dt * Math.max(1, av * 0.4));
        const tx = fx - fn * nx, tz = fz - fn * nz;
        if (tx * tx + tz * tz > 1e-4) this.h = versAngle(this.h, Math.atan2(tx, tz), dt * Math.min(2.2, 0.45 * av + 0.3) * (0.4 + s));
        frotte = Math.min(1, av / 6) * (0.4 + s);
      } else if (av > 0.5) frotte = 0.15;
    }
    this.frotte += (frotte - this.frotte) * lisser(dt, frotte > this.frotte ? 20 : 6);
    fx = Math.sin(this.h); fz = Math.cos(this.h);

    /* -- sol sous les roues */
    DEUX[0].x = this.pos.x + fx; DEUX[0].z = this.pos.z + fz;
    this.vignes = col.rangs(DEUX[0], 0.85, false) || col.rangs(this.pos, 0.85, false);
    const sol = natureSol(this.pos.x, this.pos.z, col, this.pos.y);
    this.sol = this.vignes ? 'vigne' : sol === 'vigne' ? 'herbe' : sol; // bout de parcelle hors des rangs : tournière en herbe

    /* -- moteur : rapports, régime, effort (pour le son) */
    const RAPPORTS = T.rapports;
    let rap = 1;
    while (rap < RAPPORTS.length - 1 && av > RAPPORTS[rap] + (rap >= this.rapport ? 0.25 : -0.25)) rap++;
    this.rapport = rap;
    const lo = RAPPORTS[rap - 1], hi = Math.min(RAPPORTS[rap], T.vmax);
    const dansRapport = borne((av - lo) / (hi - lo), 0, 1);
    const charge = Math.abs(this.pedale);
    let regCible = av < 0.3 ? 0.12 + charge * 0.3 : 0.22 + dansRapport * 0.72 + charge * 0.06;
    if (this.ms > 0) regCible = Math.min(1.05, regCible + this.ms * (av < 0.3 ? 0.04 : 0.07)); // (le mode sport : plus haut dans les tours)
    this.regime += (regCible - this.regime) * lisser(dt, regCible < this.regime ? 9 : 5);
    this.effort += ((garder ? 0.35 : charge) + this.frein * 0.1 - this.effort) * lisser(dt, 8);

    this.sync(dt, t);
  }

  /* Après un choc (chocs.js ; Teddy, 01/12/2026 : « je veux une vraie physique d'une voiture qui percute et recule / avance
     en fonction de la vraie physique ») : une impulsion d'un autre véhicule lui a donné une vitesse de côté et une rotation
     que la tenue de route n'accepte pas (lente, elle ramène la rotation au volant en un dixième de seconde et efface la
     vitesse de côté : le véhicule heurté loin de son centre ne tournait pas). Pendant au moins t secondes (choquer), puis tant
     que l'essieu arrière glisse ou que la rotation n'est pas celle que donnent ses roues, il roule comme un corps lâché
     (chocs.js, pneus), dans le repère du monde (en marche arrière, de travers, tout va) : son centre de gravité (le milieu de
     sa boîte), ses deux essieux à leur place sur le modèle, chacun sa charge ; un pneu roule en long (le moteur, les freins,
     la pente : la vitesse, plus haut dans update, le long du cap) et frotte de côté jusqu'à ce qui lui reste d'adhérence (le
     pneu qui glisse, muGlisse ; moins ce que demandent l'accélérateur ou le frein) ; les roues avant braquées (le volant,
     la conduite assistée : on garde la main) ; les roues arrière bloquées (frein à main) glissent contre leur vitesse. Au
     plus quatre secondes ; puis la tenue de route reprend la main là où il en est. */
  choquer(t) { this.tChoc = Math.max(this.tChoc, t); if (!this.enChoc) { this.enChoc = true; this.dureeChoc = 0; } }
  glisseChoc(dt, n, h, MUG, bloque, aL) {
    const D = this.d, c = this.corps, zA = D.zAv ?? 1.35, zR = D.zAr ?? -0.9, EMP = zA - zR;
    const xc = c ? c.oc : zR + EMP * (this.T.avant ?? DYN.avant), K2 = c ? c.I / c.m : ((this.T.giration ?? DYN.giration) * D.emp) ** 2;
    // (la charge de chaque essieu d'après où est le centre, sans le report de charge : un freinage qui dépasse ce que les
    // pneus tiennent ne fait pas tourner la voiture qui glisse de côté)
    const sF = zA - xc, sR = zR - xc, zf = G * -sR / EMP, zr = G * sF / EMP, u = Math.min(0.75, Math.abs(aL) / (MUG * G)), lat = Math.sqrt(1 - u * u); // (l'ABS : les deux tiers de côté)
    // (l'état : la vitesse du centre dans le monde, sa position ; v et vT, de l'essieu de référence, pos)
    let sx = Math.sin(this.h), cz = Math.cos(this.h), r = this.lacet;
    let VX = sx * this.v + cz * (this.vT + r * xc), VZ = cz * this.v - sx * (this.vT + r * xc);
    let PX = this.pos.x + sx * xc, PZ = this.pos.z + cz * xc;
    const cd = Math.cos(this.braq), sd = Math.sin(this.braq);
    for (let i = 0; i < n; i++) {
      sx = Math.sin(this.h); cz = Math.cos(this.h);
      let l0 = 0, t0 = 0, l1 = 0, t1 = 0; // (ce que chaque essieu a déjà donné pendant ce pas : les deux tours se le partagent)
      for (let it = 0; it < 2; it++) for (let k = 0; k < 2; k++) {
        const s = k ? sR : sF, N = k ? zr : zf, cR = k ? 1 : cd, sR0 = k ? 0 : sd;
        // la direction où roule la roue (le cap, braqué à l'avant) et son côté
        const dx = sx * cR + cz * sR0, dz = cz * cR - sx * sR0, wx = -sx * sR0 + cz * cR, wz = -cz * sR0 - sx * cR;
        const ax = VX + r * s * cz, az = VZ - r * s * sx; // (la vitesse de l'essieu)
        const vl = ax * dx + az * dz, vt = ax * wx + az * wz, ct = s * cR, oL = k ? l1 : l0, oT = k ? t1 : t0;
        let nT = oT - vt / (1 + ct * ct / K2), nL = 0, cap = MUG * N * lat * h;
        if (k && bloque > 0.5) { nL = oL - vl; cap = MUG * N * h; } // (bloquées : elles glissent contre leur vitesse)
        const p = Math.hypot(nL, nT);
        if (p > cap) { nL *= cap / p; nT *= cap / p; }
        const pL = nL - oL, pT = nT - oT;
        if (k) { l1 = nL; t1 = nT; } else { l0 = nL; t0 = nT; }
        const Px = dx * pL + wx * pT, Pz = dz * pL + wz * pT;
        VX += Px; VZ += Pz; r += s * (cz * Px - sx * Pz) / K2;
      }
      PX += VX * h; PZ += VZ * h; this.h = angle(this.h + r * h);
    }
    sx = Math.sin(this.h); cz = Math.cos(this.h);
    const lC = VX * cz - VZ * sx;
    this.pos.x = PX - sx * xc; this.pos.z = PZ - cz * xc;
    this.v = VX * sx + VZ * cz; this.vT = lC - r * xc; this.lacet = r; this.wDyn = 0;
    // fini : l'essieu arrière ne glisse plus de côté, la rotation est celle que donnent ses roues (et le point de référence,
    // pos, ne glisse presque plus : la tenue de route reprend sans à-coup) ; au plus quatre secondes
    this.tChoc -= dt; this.dureeChoc += dt;
    const glR = lC + r * sR, rK = this.v * Math.tan(this.braq) / EMP;
    if ((this.tChoc <= 0 && Math.abs(glR) < 0.35 && Math.abs(r - rK) < 0.25 && Math.abs(this.vT) < 0.6) || this.dureeChoc > 4) { this.enChoc = false; this.tChoc = 0; }
  }

  // Deux cercles (avant, arrière ; le car, trois de plus entre eux) contre le décor, les voitures (et les cyclistes) et les autres véhicules du joueur : le
  // véhicule en est repoussé ; rend s'il y a eu contact (la somme des normales : this.nx, this.nz). rangs : les rangs de
  // vigne arrêtent aussi (le vélo). Ce qui se pousse (poussable : un vélo couché, ou un vélo du joueur qu'il a laissé,
  // velos.js) n'arrête pas le véhicule : il est écarté (pousse(qui, nx, nz, de combien il était dedans)) et glisse.
  // Un véhicule qui a son corps dans les chocs entre véhicules (chocs.js ; Teddy, 01/12/2026 : « une vraie physique d'une
  // voiture qui percute ») ne voit ici ni les voitures (rigide : celles qui roulent, le car), ni les voitures garées (leurs
  // boîtes de collision : vehicule), ni les autres véhicules du joueur : chocs.js les heurte, d'après leurs masses (le vélo
  // n'en a pas : tout reste comme avant pour lui).
  heurter(col, voitures, rangs = false) {
    let touche = false, nx = 0, nz = 0;
    const OFF = this.d.off, RC = this.d.r, fx = Math.sin(this.h), fz = Math.cos(this.h), chocs = !!this.corps, y = this.pos.y;
    for (let i = 0; i < OFF.length; i++) {
      const c = DEUX[i]; c.x = this.pos.x + fx * OFF[i]; c.z = this.pos.z + fz * OFF[i];
      const ox = c.x, oz = c.z;
      if (col.resoudre(c, RC, chocs, y)) { touche = true; nx += col.nx; nz += col.nz; }
      if (rangs && col.rangs(c, RC, true)) { touche = true; nx += col.nx; nz += col.nz; }
      for (let j = 0; j < voitures.length; j++) {
        const vo = voitures[j];
        if (chocs && vo.rigide) continue;
        if (autreEtage(c.x, c.z, y, vo.y)) continue; // (l'un sur la colline, l'autre dans le tunnel de la Garenne, dessous : relief.js)
        // ses deux cercles le long de son axe (sur la départementale : x, dans son sens ; au château : ax, az, village.js ;
        // un cycliste, velos.js : deux petits cercles, dc et rc ; le car de la ligne 12, autocar.js : cinq, milieu)
        const ax = vo.ax ?? vo.sens, az = vo.az ?? 0, dc = vo.dc ?? 1.1;
        for (let k = -1; k <= 1; k += vo.milieu ? 0.5 : 2) {
          const vx = vo.x + k * dc * ax, vz = vo.z + k * dc * az, dx = c.x - vx, dz = c.z - vz, d2 = dx * dx + dz * dz, R = RC + (vo.rc ?? 1.0);
          if (d2 < R * R && d2 > 1e-6) {
            const d = Math.sqrt(d2);
            if (vo.poussable) { vo.pousse(this, -dx / d, -dz / d, R - d); continue; } // (un vélo tombé : on le pousse)
            const p = (R - d) / d; c.x += dx * p; c.z += dz * p; touche = true; nx += dx / d; nz += dz / d;
            vo.cogner(this, -dx / d, -dz / d); // la voiture encaisse le choc
          }
        }
      }
      for (const a of this.autres) { // les autres véhicules du joueur, garés (deux cercles eux aussi)
        if ((chocs && !a.poussable) || autreEtage(c.x, c.z, y, a.pos.y)) continue;
        const ax = Math.sin(a.h), az = Math.cos(a.h);
        for (const o of a.d.off) {
          const dx = c.x - (a.pos.x + ax * o), dz = c.z - (a.pos.z + az * o), d2 = dx * dx + dz * dz, R = RC + a.d.r;
          if (d2 < R * R && d2 > 1e-6) {
            const d = Math.sqrt(d2);
            if (a.poussable) { a.pousse(this, -dx / d, -dz / d, R - d); continue; }
            const p = (R - d) / d; c.x += dx * p; c.z += dz * p; touche = true; nx += dx / d; nz += dz / d;
          }
        }
      }
      this.pos.x += c.x - ox; this.pos.z += c.z - oz;
    }
    this.nx = nx; this.nz = nz;
    return touche;
  }

  // le sol sous les quatre roues, le véhicule en (x, z), au cap h, à la hauteur y (l'étage, au-dessus du tunnel de la
  // Garenne) : relief.js (sol : le terrain, les dalles, les bosses), plus le grain du sol (SOLS : plus marqué en roulant)
  lireSol(x, z, h, y, o, A, f, lisse) {
    const fx = Math.sin(h), fz = Math.cos(h);
    let nu = 0;
    for (let i = 0; i < 4; i++) {
      const wx = x + fx * RZ[i] + fz * RX[i], wz = z + fz * RZ[i] - fx * RX[i], g = solEn(wx, wz, y);
      nu += i < 2 ? g : -g; lisse[i] = g;
      o[i] = g + (A > 0 ? bosse(wx * f + (i === 1 ? 17 : i === 2 ? 31 : 0), wz * f + (i === 3 ? 53 : 0)) * A : 0);
    }
    this.pente = nu / (2 * (RZ[0] - RZ[2])); // (la pente en long du sol, sans son grain : la tenue de route)
  }
  /* La caisse suspendue (SUSP, SAUT, plus haut), puis le dessin. Le calcul avance par pas de PAS (1/240 s), comme la tenue
     de route ; le sol sous chaque roue est relu tous les SAUT.ech mètres au plus (et une fois par image au moins) et
     interpolé entre deux lectures : la même bosse donne le même saut à 30, 60 et 120 images/s. */
  sync(dt, t) {
    const m = this.m, S = SOLS[this.sol] || SOLS.herbe, av = Math.abs(this.v), D = this.d, T = this.T, Q = T.susp || SUSP;
    const zv = D.zAv ?? 1.35, xv = D.xAv ?? 0.84, zr = -(D.zAr ?? -0.9), xr = D.xAr ?? 0.98, L = zv + zr;
    RX[0] = xv; RX[1] = -xv; RX[2] = xr; RX[3] = -xr; RZ[0] = RZ[1] = zv; RZ[2] = RZ[3] = -zr;
    // la charge (le van et ses cartons) : du poids en plus près de l'essieu arrière, le centre de gravité qui recule
    const AV = T.avant ?? DYN.avant, wc = (Q.charge || 0) * Math.min(1, this.charge / 18), M = 1 + wc, zc = (-zr + AV * L + wc * (-zr + 0.2 * L)) / M;
    const wA = 2 * Math.PI * Q.f, wR = 2 * Math.PI * (Q.fAr ?? Q.f), zA = Q.z, zR = Q.zAr ?? Q.z, dA = Q.deb, dR = Q.debAr ?? Q.deb, barre = Q.barre || 0;
    for (let i = 0; i < 4; i++) { const ar = i > 1; RW[i] = ar ? wR : wA; RC[i] = 2 * (ar ? zR : zA) * RW[i]; RS[i] = (ar ? 1 - AV : AV) / 2; RD[i] = ar ? dR : dA; }
    const HC = (T.hauteur ?? DYN.hauteur) * D.emp, a = zv - zc, b = zc + zr, kp2 = Math.max(0.3, a * b), xm = (xv + xr) / 2, kr2 = (0.8 * xm) ** 2 * (Q.haut || 1) ** 2;
    const x = this.pos.x, z = this.pos.z, sg = this.sg, colle = this.colle;
    const A = S.A * Math.min(1, 0.35 + av / 3) * (dt > 0 ? 1 : 0);
    let pose = this.solTg === null || dt <= 0 || !Number.isFinite(this.yc);
    const dist = Math.hypot(x - this.sx, z - this.sz);
    if (!pose && dist > 3 + 2 * av * dt) pose = true; // (déplacé d'un coup par autre chose que la conduite : posé là)
    if (pose) {
      // posé d'un coup : la caisse à l'équilibre sur le sol d'ici, sans vitesse
      this.lireSol(x, z, this.h, this.pos.y, sg, 0, 1, this.sn); for (let i = 0; i < 4; i++) this.sl[i] = this.sn[i];
      const avM = (sg[0] + sg[1]) / 2, arM = (sg[2] + sg[3]) / 2;
      this.ct = (arM - avM) / L; this.cr = ((sg[0] + sg[2]) - (sg[1] + sg[3])) / (2 * (xv + xr));
      this.yc = arM + (avM - arM) * (zc + zr) / L - wc * G / (wR * wR) * 0.8; this.vy = this.ctv = this.crv = 0;
      this.haut = 0; this.air = false; this.vol = false; this.tVol = 0; this.porteAv = this.porteAr = 1; this.kN = 1;
      for (let i = 0; i < 4; i++) this.roue[i] = 1;
    } else {
      const ns = Math.max(1, Math.min(4, Math.ceil(dist / SAUT.ech))), per = Math.max(1, Math.ceil(dt / PAS / ns - 1e-6)), h = dt / (ns * per);
      const dh = angle(this.h - this.sh), y = this.pos.y, AM = SAUT.amorti, BUT = SAUT.butee;
      // (ce qui charge l'avant ou l'arrière, un côté ou l'autre : l'accélération, le virage, la pente et le dévers)
      const aL = borne(this.aLong, -12, 12) + G * this.pente, aT = borne(this.aLat, -12, 12) + G * Math.tan(this.solRl || 0);
      let sF = 0, cAv = 0, cAr = 0, cmax = 0, W = 0;
      const kl = 1 - Math.exp(-dt / ns / 0.4);
      for (let k = 1; k <= ns; k++) {
        const u = k / ns;
        this.lireSol(this.sx + (x - this.sx) * u, this.sz + (z - this.sz) * u, this.sh + dh * u, y, G1, A, S.f, N1);
        // (RB : la vitesse du sol sous la roue ; RN : la même sans le grain du sol, pour le travail de la bosse, plus bas ;
        // le relief : le sol d'une roue à plus de 7 cm de sa moyenne des 0,4 dernières secondes ; un caniveau, le bord de la
        // chaussée, une bande peinte n'en sont pas : tPlat, depuis quand on roule à plat)
        for (let i = 0; i < 4; i++) { G0[i] = sg[i]; RB[i] = (G1[i] - sg[i]) / (per * h); RN[i] = (N1[i] - this.sn[i]) / (per * h); this.sn[i] = N1[i]; const e = N1[i] - this.sl[i]; this.sl[i] += e * kl; if (e > 0.07 || e < -0.07) this.tPlat = 0; }
        for (let j = 1; j <= per; j++) {
          const f = j / per;
          // l'écrasement de chaque ressort (au-delà de son repos sous le poids) et sa vitesse
          for (let i = 0; i < 4; i++) { const lz = RZ[i] - zc; RF[i] = G0[i] + (G1[i] - G0[i]) * f - (this.yc - this.ct * lz + this.cr * RX[i]); }
          let F = 0, mT = 0, mR = 0, nc = 0;
          for (let i = 0; i < 4; i++) {
            const lz = RZ[i] - zc, lx = RX[i], w = RW[i], d = RF[i], dv = RB[i] - (this.vy - this.ctv * lz + this.crv * lx);
            let Fi = G + w * w * d + RC[i] * borne(dv, -AM, AM) * (dv < 0 ? 1.3 : 1);
            if (barre) Fi += w * w * barre * (d - RF[i ^ 1]) * 0.5;
            if (d > RD[i]) { // la butée : le talonnage
              Fi += w * w * BUT * (d - RD[i]) + 2 * w * dv; // (une butée de caoutchouc : elle rend peu)
              if (dv > this.talon && dv > 0.6) this.talon = dv;
            }
            if (Fi < 0 && !colle) Fi = 0; // (la roue ne tire pas la caisse : elle quitte le sol)
            Fi *= RS[i];
            // (pour la tenue de route, une roue délestée par le freinage ou le virage touche encore : elle ne compte en l'air
            // que 2 cm au-dessus du sol)
            if (d > -G / (w * w) - 0.02) { if (i < 2) cAv++; else cAr++; }
            // (W : le travail de la bosse, plus bas ; à 35 % près du poids de la roue, rien : un caniveau, une bande peinte)
            if (Fi > 0) { nc++; const ex = Fi - RS[i] * G, mort = 0.35 * RS[i] * G; if (ex > mort) W += (ex - mort) * RN[i] * h; else if (ex < -mort) W += (ex + mort) * RN[i] * h; if (this.vol && this.tVol > 0.08 && dv > this.atterri && dv > SAUT.doux) this.atterri = dv; }
            this.roue[i] = Fi / (RS[i] * G);
            F += Fi; mT -= Fi * lz; mR += Fi * lx;
          }
          sF += F;
          const cf = colle ? 1 : nc / 4;
          this.vy += (F / M - G) * h; this.yc += this.vy * h;
          this.ctv += (mT / (M * kp2) - aL * HC / kp2 * cf) * h; this.ct += this.ctv * h;
          this.crv += (mR / (M * kr2) + aT * HC / kr2 * cf) * h; this.cr += this.crv * h;
          if (nc === 0 && !colle) {
            // en l'air : la pesanteur seule ; l'air freine un peu les rotations, et le véhicule ne se retourne pas
            if (!this.vol) { this.vol = true; this.tVol = 0; }
            this.tVol += h;
            const fr = 1 - SAUT.frein * h; this.ctv *= fr; this.crv *= fr;
            const gt = ((G1[2] + G1[3]) - (G1[0] + G1[1])) / (2 * L), gr = ((G1[0] + G1[2]) - (G1[1] + G1[3])) / (2 * (xv + xr));
            if (this.ct > gt + SAUT.tgMax) { this.ct = gt + SAUT.tgMax; if (this.ctv > 0) this.ctv = 0; } else if (this.ct < gt - SAUT.tgMax) { this.ct = gt - SAUT.tgMax; if (this.ctv < 0) this.ctv = 0; }
            if (this.cr > gr + SAUT.rlMax) { this.cr = gr + SAUT.rlMax; if (this.crv > 0) this.crv = 0; } else if (this.cr < gr - SAUT.rlMax) { this.cr = gr - SAUT.rlMax; if (this.crv < 0) this.crv = 0; }
          } else if (this.vol) { this.vol = false; if (this.atterri > 0) this.v *= 1 - 0.05 * Math.min(1, this.atterri / 8); }
          // la caisse ne s'enfonce jamais au-delà de ses butées (jamais sous le sol)
          for (let i = 0; i < 4; i++) {
            const lz = RZ[i] - zc, lx = RX[i], g = G0[i] + (G1[i] - G0[i]) * f, e = g - (this.yc - this.ct * lz + this.cr * lx) - RD[i] - SAUT.dur;
            if (e > 0) { this.yc += e; const dv = RB[i] - (this.vy - this.ctv * lz + this.crv * lx); if (dv > 0) { this.vy += dv; W += dv * M * RN[i]; } }
            if (e > cmax) cmax = e;
          }
        }
        for (let i = 0; i < 4; i++) sg[i] = G1[i];
      }
      // ce que le sol rend aux pneus (la tenue de route, pas) : la moyenne de l'image ; à 30 % près de son poids, rien ne change (la conduite de toujours sur le plat)
      this.kN += (sF / (ns * per) / (M * G) - this.kN) * lisser(dt, 16); // (lissée : un coup d'amortisseur n'est pas une crête)
      const kN = this.kN, kf = kN < 0.7 ? kN / 0.7 : kN > 1.3 ? Math.min(1.5, kN / 1.3) : 1, n4 = ns * per * 2;
      // (sur le plat, rien : le sol n'a pas bougé sous les roues depuis 0,4 s, la conduite est celle de toujours, au bit
      // près ; bancs derive et contre)
      const plat = (this.tPlat += dt) > 0.4;
      this.porteAv = plat || colle ? 1 : kf * Math.min(1, cAv / n4 * 2); this.porteAr = plat || colle ? 1 : kf * Math.min(1, cAr / n4 * 2);
      this.compr = cmax;
      // Ce que la bosse donne à la caisse vers le haut, elle le prend à la vitesse (le sol pousse de biais sur une rampe :
      // l'énergie se conserve). Sans cela, un talus raide pris à fond lançait le véhicule plus haut que sa vitesse ne le
      // permet. Le poids sur une pente tenue, lui, est déjà compté (pas : la pente) : ici, seulement ce qui dépasse.
      if (W !== 0 && av > 1 && !colle && !plat) { const v2 = this.v * this.v - 2 * W / M; this.v = Math.sign(this.v) * Math.sqrt(Math.max(1, v2)); }
    }
    this.sx = x; this.sz = z; this.sh = this.h;
    // les roues : sur le sol, ou pendues au bout de leur détente sous la caisse en l'air ; le châssis (groupe) est posé sur
    // elles, la caisse bouge par rapport à lui (tangage, roulis, pompage)
    for (let i = 0; i < 4; i++) { const pend = this.yc - this.ct * (RZ[i] - zc) + this.cr * RX[i] - G / (RW[i] * RW[i]); RF[i] = colle || pend < sg[i] ? sg[i] : pend; }
    const avM = (RF[0] + RF[1]) / 2, arM = (RF[2] + RF[3]) / 2, gAv = (sg[0] + sg[1]) / 2, gAr = (sg[2] + sg[3]) / 2;
    this.pos.y = arM + (avM - arM) * zr / L;
    this.haut = Math.max(0, this.pos.y - (gAr + (gAv - gAr) * zr / L)); if (this.haut < 1e-4) this.haut = 0;
    this.solTg = Math.atan2(arM - avM, L); this.solRl = Math.atan2(RF[2] - RF[3], 2 * xr);
    const enAir = this.vol && !colle && this.haut > SAUT.libre;
    if (enAir && !this.air) { this.saute = 0; this.tSaut = 0; this.dSaut = 0; }
    if (enAir) { this.saute = Math.max(this.saute, this.haut); this.tSaut += dt; this.dSaut += Math.hypot(this.v, this.vT) * dt; }
    this.air = enAir;
    const tg0 = this.tg, rl0 = this.rl, pp0 = this.pp;
    this.tg = borne(Math.atan(this.ct) - this.solTg, -0.16, 0.16); this.rl = borne(Math.atan(this.cr) - this.solRl, -0.16, 0.16);
    this.pp = this.yc + this.ct * zc - this.pos.y; this.es = borne(Math.atan2(RF[0] - RF[1], 2 * xv) - this.solRl, -0.4, 0.4);
    if (dt > 0 && !pose) { this.ppv = (this.pp - pp0) / dt; this.tgv = (this.tg - tg0) / dt; this.rlv = (this.rl - rl0) / dt; } else this.ppv = this.tgv = this.rlv = 0;
    m.groupe.position.set(this.pos.x, this.pos.y, this.pos.z); m.groupe.rotation.set(this.solTg, this.h, this.solRl);
    this.rotR += this.v * (1 - this.fm) * dt / D.rAr; this.rotA += this.v * dt / D.rAv; // frein à main : l'arrière ne tourne plus
    m.rouesAr[0].rotation.x = m.rouesAr[1].rotation.x = this.rotR;
    m.rouesAv[0].rotation.x = m.rouesAv[1].rotation.x = this.rotA;
    m.pivots[0].rotation.y = m.pivots[1].rotation.y = this.braq;
    if (m.volant) m.volant.rotation.y = this.volant;
    // feux stop au freinage (et au frein à main), feux de recul en marche arrière, gyrophare du tracteur quand il roule
    const F = m.feux;
    if (F) {
      const stop = this.frein > 0.12 || this.fm > 0.3, recul = this.v < -0.15;
      if (F.stop && F.stop.visible !== stop) F.stop.visible = stop;
      if (F.recul && F.recul.visible !== recul) F.recul.visible = recul;
    }
    if (m.gyro) { const on = Math.abs(this.v) > 1.2; if (m.gyro.visible !== on) m.gyro.visible = on; if (on) m.gyro.rotation.y += dt * 8; }
    if (dt > 0) this.cahot = borne(Math.abs(this.ppv) * 1.5 + Math.abs(this.rlv) * 0.6 + (this.sol === 'vigne' ? 0.25 : 0) * Math.min(1, av / 3), 0, 1);
    // la caisse roule et tangue autour de PIVOT (sa hauteur corrigée d'autant : aux roues, elle est où la suspension la
    // met) ; le moteur la fait vibrer ; l'essieu avant oscille
    const c = m.caisse, PIVOT = D.pivot;
    c.rotation.set(this.tg, 0, this.rl);
    tv.copy(PIVOT).applyQuaternion(c.quaternion);
    c.position.set(PIVOT.x - tv.x, PIVOT.y - tv.y + this.pp - PIVOT.z * this.tg + PIVOT.x * this.rl + (dt > 0 ? (av < 0.2 ? Math.sin(t * 38) * 0.004 : Math.sin(t * 31) * 0.002) : 0), PIVOT.z - tv.z);
    if (m.essieu) m.essieu.rotation.z = this.es;
  }
}

/* ---------------------------------------------------------------- voitures sur la départementale */
const LONG = 4.2; // longueur d'une voiture (m)
// Un obstacle : un véhicule du domaine (o.veh) compte par ses deux cercles de collision, dans le sens où il est tourné (en
// travers au bout d'un chemin, il dépasse sur la route) ; un personnage, par un cercle de 0,9 m. Il est dans une voie si
// l'un de ses cercles en est plus près que la demi-largeur d'une voiture (0,86 m), plus son rayon, plus 25 cm de marge.
// Au-delà, on se croise sans se toucher : un véhicule arrêté entre deux voies, pour livrer côté nord, ne bloque plus les
// deux sens à la fois (chacun attendait l'autre). cercles(o) remplit CER ([x, z, rayon, demi-longueur]) et rend leur nombre.
// (29/12/2026) la nationale tourne (relief.js : zRN) : de combien son axe s'écarte de z = 10 en x. Une voiture se conduit sur
// une route redressée, dont l'axe reste en z = 10 : tout ce qu'elle regarde y est ramené (z - decN(x)), sa place en est tirée
const decN = x => zRN(x) - 10;
const CER = [[0, 0, 0, 0], [0, 0, 0, 0]];
// plus loin que ça de l'axe d'une voie, un obstacle n'y touche pas : son cercle le plus écarté (la remorque : 2,2 m devant
// son milieu, 1,35 m de rayon) reste hors de la voie (1,11 m plus son rayon)
const LOIN_VOIE = 5.5;
function cercles(o) {
  const p = o.veh;
  if (!p) { const c = CER[0]; c[0] = o.x; c[1] = o.z; c[2] = o.r ?? 0.9; c[3] = o.demi ?? 2.4; return 1; } // (un cycliste : r, demi ; velos.js)
  const sx = Math.sin(p.h), cz = Math.cos(p.h);
  for (let k = 0; k < 2; k++) { const c = CER[k], off = p.d.off[k]; c[0] = o.x + sx * off; c[1] = o.z + cz * off; c[2] = p.d.r; c[3] = p.d.r; }
  return 2;
}
// un véhicule du joueur de travers sur la chaussée de la départementale (plus de 37 degrés de son axe, son milieu sur la
// chaussée), tourné vers la voie z : il manœuvre, un demi-tour en trois temps qui va y entrer (pilote.js) ; arrêté au bord
// d'un chemin, il attend pour s'engager et n'y est pas ; qui sort de la route de l'autre côté, un tracteur qui tourne vers
// l'imprimerie, n'en a pas besoin
const enManoeuvre = (o, z) => !!o.veh && o.veh !== o && Math.abs(o.z - decN(o.x) - 10) < 3.5 && Math.abs(Math.sin(o.veh.h)) < 0.8 && (z - o.z + decN(o.x)) * Math.cos(o.veh.h) > 0;
// Un poteau couché (mobilier.js : COUCHES) dans la voie z ? Le morceau qui y est (à moins de la demi-largeur d'une voiture,
// plus 25 cm, plus sa demi-largeur à lui) : VOIE.x0, VOIE.x1, de l'ouest à l'est, élargi de sa demi-largeur
const VOIE = { x0: 0, x1: 0 };
function dansVoie(o, z) {
  const lim = 1.11 + o.r, za = o.z0 - decN(o.x0) - z, zb = o.z1 - decN(o.x1) - z;
  if ((za > lim && zb > lim) || (za < -lim && zb < -lim)) return false;
  let ta = 0, tb = 1;
  if (Math.abs(zb - za) > 1e-6) { let t0 = (-lim - za) / (zb - za), t1 = (lim - za) / (zb - za); if (t0 > t1) { const e = t0; t0 = t1; t1 = e; } ta = Math.max(0, t0); tb = Math.min(1, t1); if (ta > tb) return false; }
  const xa = o.x0 + (o.x1 - o.x0) * ta, xb = o.x0 + (o.x1 - o.x0) * tb;
  VOIE.x0 = Math.min(xa, xb) - o.r; VOIE.x1 = Math.max(xa, xb) + o.r;
  return true;
}
// Les voitures de la départementale font le tour du monde : passé x = BOUT_D, elles reviennent de l'autre bout (440 m : le
// carrefour de la route de la Garenne, en x = 316, n'en voit ni disparaître ni apparaître sous son nez ; tunnel.js)
// (29/12/2026) Les bouts reculent avec la caméra : la nationale va jusqu'à une crête, à 820 m (relief.js), et rien ne doit
// surgir ni disparaître à vue. boutsD(x, v) (main.js, à chaque image) : d'où elles viennent, à l'ouest (BOUTS.o) et à l'est
// (BOUTS.e), à v mètres de la caméra au moins (la portée de la brume), au plus loin derrière la crête, à 842 m
export const BOUT_D = 440, BOUT_CRETE = 842;
export const BOUTS = { o: -BOUT_D, e: BOUT_D };
export function boutsD(x, v) { BOUTS.o = Math.max(-BOUT_CRETE, Math.min(-BOUT_D, x - v)); BOUTS.e = Math.min(BOUT_CRETE, Math.max(BOUT_D, x + v)); }
export const boutDe = sens => (sens > 0 ? BOUTS.o : BOUTS.e); // (d'où vient celle qui roule dans ce sens)
export class Voiture {
  constructor(mesh, x, sens, vmax) {
    this.mesh = mesh; this.x = x; this.sens = sens; this.vmax = vmax; this.v = vmax; this.a = 0;
    this.zVoie = sens > 0 ? 11.7 : 8.3; this.zAutre = sens > 0 ? 8.3 : 11.7;
    this.z = this.zVoie + decN(x); this.arret = 0; this.klaxon = false; this.obst = null;
    // choc : secousse (tangage et roulis amortis), arrêt, feux de détresse, le conducteur râle
    this.choc = 0; this.tChoc = 0; this.detresse = 0; this.secX = 0; this.secXv = 0; this.secZ = 0; this.secZv = 0; this.cogne = false;
    // dépassement : 0 dans sa voie, 1 clignote, 2 déboîte et double, 3 se rabat
    this.dep = 0; this.tDep = 0; this.xPasse = 0; this.tCl = 0; this.cligno = 0; // cligno : 1 à gauche, -1 à droite
    // un cycliste qu'on double (velos.js) : on le suit un moment, puis on passe à cheval sur la ligne du milieu (zPasse)
    this.passe = null; this.zPasse = this.zAutre; this.suivi = 0; this.immobile = 0;
    this.base = sens > 0 ? Math.PI / 2 : -Math.PI / 2;
    mesh.rotation.y = this.base;
    mesh.position.set(x, solEn(x, this.z), this.z); // (les roues sur la chaussée, pas dans sa dalle : relief.js)
    this.feux = mesh.userData.feux || null;
    // les chocs entre véhicules (chocs.js) : son corps ; lâchée par un choc, ou qui rejoint sa file, chocs.js la mène (son
    // cap hc, sa vitesse le long de son cap vc) ; rigide : vehicules.js (heurter) la laisse à chocs.js
    this.corps = null; this.rigide = true; this.hc = this.base; this.vc = 0;
  }
  // la file d'un sens (1 : vers l'est, z = 11,7 ; -1 : vers l'ouest, z = 8,3)
  voieDe(sens) { return sens > 0 ? 11.7 : 8.3; }
  // un choc (chocs.js) : la caisse encaisse, elle penche dans le sens du choc ; (nx, nz) vers la voiture, k de 0 à 1
  encaisser(nx, nz, k) {
    const s = Math.sin(this.hc), c = Math.cos(this.hc), av = nx * s + nz * c, lat = nx * c - nz * s;
    this.secXv += av * 3.2 * k; this.secZv -= lat * 4 * k;
  }
  // de retour dans sa file après un choc (chocs.js) : le sens où elle regarde maintenant (son cap), sa vitesse
  rattacher(sens, v) {
    if (sens !== this.sens) { this.sens = sens; this.zVoie = this.voieDe(sens); this.zAutre = this.voieDe(-sens); this.base = sens > 0 ? Math.PI / 2 : -Math.PI / 2; }
    this.v = Math.max(0, v); this.a = 0; this.dep = 0; this.passe = null; this.suivi = 0; this.arret = 0; this.klaxon = false; this.detresse = 0; this.zPasse = this.zAutre;
  }
  // trop loin de sa route, retournée ou coincée après un choc, hors de la vue (chocs.js) : elle revient par le bout de la
  // départementale, dans sa file (comme quand elle fait le tour du monde)
  revenir() { reparerVitres(this.mesh); this.x = boutDe(this.sens); this.z = this.zVoie + decN(this.x); this.v = this.vmax * 0.8; this.a = 0; this.dep = 0; this.passe = null; this.detresse = 0; this.hc = this.base; this.secX = this.secZ = this.secXv = this.secZv = 0; }
  // devant moi, dans la voie z : écart libre (m) jusqu'au plus proche obstacle ou voiture
  // (un véhicule du joueur de travers sur la chaussée, qui manœuvre, un demi-tour : on le voit de plus loin sur le côté, et
  // l'on s'arrête plus loin, enManoeuvre ; sinon, quand il sortait un instant de notre voie, on avançait, et il n'avait plus
  // la place de finir : devant le labo, le van ne pouvait plus ni avancer ni reculer, JOURNAL, lot 46)
  ecart(obstacles, voitures, z) {
    let libre = 1e9, obst = null;
    for (let i = 0; i < obstacles.length; i++) {
      const o = obstacles[i];
      if (Math.abs(o.z - decN(o.x) - z) > LOIN_VOIE) continue; // (garé loin de la route : aucun de ses cercles n'y touche)
      // (déjà à sa hauteur, dx négatif : seulement s'il touche vraiment sa caisse, 0,86 m, plus 10 cm ; un cycliste arrêté à
      // côté d'elle, à 1,5 m, la retenait, et lui attendait qu'elle passe : devant le labo, au milieu du van garé, JOURNAL,
      // lot 46)
      const n = cercles(o), large = enManoeuvre(o, z) ? 1.8 : 0;
      for (let k = 0; k < n; k++) {
        const c = CER[k], dx = (c[0] - this.x) * this.sens - LONG / 2 - c[3];
        // (27/12/2026 : passé son pare-chocs arrière, il ne la retient plus : en se rabattant devant le van qu'elle venait de
        // doubler, une voiture s'arrêtait à cause de lui, qui l'attendait)
        if ((c[0] - this.x) * this.sens < -LONG / 2) continue;
        if (dx > -5 && dx < libre && Math.abs(c[1] - decN(c[0]) - z) < (dx > 0 ? 1.11 : 0.96) + c[2] + large) { libre = dx; obst = o; }
      }
    }
    // les poteaux couchés (mobilier.js) : le morceau qui est dans la voie, son bout le plus proche
    for (let i = 0; i < COUCHES.length; i++) {
      const o = COUCHES[i];
      if (!dansVoie(o, z)) continue;
      const dx = ((this.sens > 0 ? VOIE.x0 : VOIE.x1) - this.x) * this.sens - LONG / 2;
      if (dx > -LONG && dx < libre) { libre = dx; obst = o; }
    }
    for (let i = 0; i < voitures.length; i++) {
      const o = voitures[i];
      if (o === this || Math.abs(o.z - decN(o.x) - z) > 2.4) continue;
      const dx = (o.x - this.x) * this.sens - LONG;
      if (dx > -LONG * 0.5 && dx < libre) { libre = dx; obst = null; }
    }
    this.obst = obst;
    return libre;
  }
  // la voie d'en face est-elle libre pour doubler ? (portee : jusqu'où l'on regarde les voitures d'en face)
  voieLibre(obstacles, voitures, portee = 120) {
    for (let i = 0; i < obstacles.length; i++) {
      const o = obstacles[i];
      const zo = o.z - decN(o.x); if (Math.abs(zo - this.zAutre) > LOIN_VOIE) continue;
      // (le car de la ligne 12 dans cette voie, de loin aussi : devant le labo, une voiture doublait le van garé et se
      // retrouvait nez à nez avec lui, chacun attendant l'autre, JOURNAL, lot 46)
      if (o.demiCar && Math.abs(zo - this.zAutre) < 2.4) { const dx = (o.x - this.x) * this.sens; if (dx > -12 && dx < portee) return false; }
      const n = cercles(o);
      for (let k = 0; k < n; k++) {
        const c = CER[k], dx = (c[0] - this.x) * this.sens;
        if (dx > -6 && dx < 40 && Math.abs(c[1] - decN(c[0]) - this.zAutre) < 1.11 + c[2]) return false;
      }
    }
    // (un poteau couché en travers des deux voies : on attend)
    for (let i = 0; i < COUCHES.length; i++) {
      if (!dansVoie(COUCHES[i], this.zAutre)) continue;
      const a = (VOIE.x0 - this.x) * this.sens, b = (VOIE.x1 - this.x) * this.sens;
      if (Math.max(a, b) > -6 && Math.min(a, b) < 40) return false;
    }
    for (let i = 0; i < voitures.length; i++) {
      const o = voitures[i];
      if (o === this) continue;
      const dx = (o.x - this.x) * this.sens;
      if (dx > -12 && dx < portee && (o.sens !== this.sens || o.dep)) return false;
    }
    return true;
  }
  // un véhicule (ou le personnage) la touche : (nx, nz) direction du choc vers la voiture ; force selon la vitesse
  cogner(qui, nx, nz, force) {
    const f = force ?? Math.min(1, Math.abs(qui.v || 0) / 6 + 0.25);
    if (this.tChoc < 0.6 && f <= this.choc + 0.2) return; // contact qui dure : un seul choc
    // la caisse encaisse : elle penche dans le sens du choc (repère de la voiture : avant = sens de la route)
    const av = nx * this.sens, lat = nz * this.sens;
    this.secXv += av * 3.2 * f; this.secZv += lat * 4 * f;
    this.choc = Math.max(this.choc, f); this.tChoc = 0; this.cogne = true;
    this.v *= 0.3; this.a = 0;
    if (f > 0.6) this.detresse = 4; // un vrai choc : elle reste arrêtée, feux de détresse (un frôlement : juste un coup de frein)
  }
  // obstacles : liste de points {x, z} ; renvoie true quand elle klaxonne
  update(dt, obstacles, voitures) {
    if (dt <= 0) return false;
    this.tChoc += dt; this.choc = Math.max(0, this.choc - dt * 0.8);
    // secousse amortie de la caisse après un choc
    this.secXv = ressort(dt, this.secX, this.secXv, 0, 9, 0.25); this.secX += this.secXv * dt;
    this.secZv = ressort(dt, this.secZ, this.secZv, 0, 10, 0.25); this.secZ += this.secZv * dt;
    this.secX = borne(this.secX, -0.12, 0.12); this.secZ = borne(this.secZ, -0.12, 0.12);
    if (this.detresse > 0) this.detresse -= dt;
    // lâchée par un choc, arrêtée là, ou qui rejoint sa file (chocs.js la mène : x, z, hc, vc) : ici, la caisse, les roues
    // et les feux (de détresse ; les feux stop tant qu'elle freine)
    if (this.corps && this.corps.mode !== 'mene') {
      const ess = this.mesh.userData.essieux;
      if (ess) { const a = this.vc * dt / this.mesh.userData.rayon; for (const e of ess) e.rotation.x += a; }
      this.mesh.position.set(this.x, solEn(this.x, this.z), this.z);
      this.mesh.rotation.set(this.secX, this.hc, this.secZ, 'YXZ');
      this.cligno = 0; this.dep = 0; this.passe = null;
      if (this.feux) {
        this.tCl += dt;
        const on = this.detresse > 0 && this.tCl % 0.7 < 0.38;
        this.feux.g.visible = on; this.feux.d.visible = on; this.feux.stop.visible = this.corps.mode === 'libre';
      }
      return false;
    }
    this.hc = this.mesh.rotation.y; // (son cap : chocs.js le lit, et le reprend au choc)
    let zs = this.z - decN(this.x); // (sa place en travers, sur la route redressée)
    const libre = this.ecart(obstacles, voitures, this.dep === 2 ? this.zPasse : zs);
    // vitesse voulue : garder 1,2 s d'écart et pouvoir s'arrêter à 2 m en freinant à 2,5 m/s² ;
    // accélération et freinage progressifs (à-coups bornés)
    // devant le tracteur ou le van, on s'arrête plus loin : il doit pouvoir manœuvrer (demi-tour en trois temps ; plus loin
    // encore s'il est déjà de travers) ; devant un poteau couché, la place de déboîter pour le contourner
    const o = this.obst, marge = Math.max(0, libre - (o && o.veh ? (enManoeuvre(o, zs) ? 8 : 6) : o && o.couche ? 4 : 2));
    let cible = Math.min(this.vmax, marge / 1.2, Math.sqrt(5 * marge));
    if (this.detresse > 0) cible = 0; // arrêtée le temps de reprendre ses esprits
    cible = Math.min(cible, vitesseBosse(this.x, this.z, this.sens, 0)); // (un ralentisseur devant : au pas ; relief.js)
    if (this.dep === 2 && !this.passe && Math.abs(zs - this.zVoie) < 2.2) cible = Math.min(cible, 1.5); // déboîte au pas
    let aV = borne((cible - this.v) * 2, -7, 2.2);
    if (libre < 1) aV = -9;
    this.a += borne(aV - this.a, -14 * dt, 4 * dt);
    this.v += this.a * dt;
    if (this.v < 0) { this.v = 0; if (this.a < 0) this.a = 0; }
    if (this.v > this.vmax) this.v = this.vmax;
    if (libre < 0.2 && this.v > 0) this.v = 0;

    let cri = false;
    if (this.v < 0.3 && libre < 8) {
      this.arret += dt;
      if (this.arret > 1.3 && !this.klaxon) { this.klaxon = true; cri = true; }
    } else { this.arret = 0; this.klaxon = false; }

    // doubler ce qui bloque la route (le tracteur arrêté, le personnage), si la voie d'en face est libre
    // (un véhicule du joueur qui manœuvre, un demi-tour : on ne le double qu'une fois resté immobile un moment)
    this.immobile = this.obst && this.obst.veh && Math.abs(this.obst.veh.v) > 0.3 ? 0 : this.immobile + dt;
    // (un poteau couché : on le double jusqu'à son bout le plus loin)
    if (this.dep === 0 && this.obst && this.arret > 2 && this.immobile > 2.5 && this.voieLibre(obstacles, voitures)) { this.dep = 1; this.tDep = 0; this.xPasse = this.obst.couche ? (this.sens > 0 ? Math.max(this.obst.x0, this.obst.x1) : Math.min(this.obst.x0, this.obst.x1)) + this.sens * this.obst.r : this.obst.x; this.passe = null; this.zPasse = this.zAutre; }
    // derrière un cycliste (velos.js) : on le suit à sa vitesse, puis, rien n'arrivant en face (de loin : doubler un vélo
    // prend du temps), on le double à cheval sur la ligne du milieu (1,5 m entre lui et nous). Si quelqu'un arrive en face
    // quand on est encore derrière lui, on se rabat derrière ; à sa hauteur, on finit ; devant lui, on se rabat devant.
    if (this.dep === 0 && this.obst && this.obst.velo && libre < 16) {
      this.suivi += dt;
      if (this.suivi > 1.2 && this.voieLibre(obstacles, voitures, 230)) { this.dep = 1; this.tDep = 0; this.passe = this.obst; this.zPasse = this.zVoie + (this.zAutre - this.zVoie) * 0.55; }
    } else if (this.dep === 0) this.suivi = Math.min(0, this.suivi + dt);
    if (this.passe && (this.dep === 1 || this.dep === 2) && !this.voieLibre(obstacles, voitures, 80)) {
      const av = (this.x - this.passe.x) * this.sens;
      if (av < -3.2) { this.dep = 3; this.tDep = 0; this.passe = null; this.suivi = -4; }
      else if (av > 4.6) { this.dep = 3; this.tDep = 0; this.passe = null; }
    }
    // (un véhicule arrêté qu'on double, ou un poteau couché, passe nul : quelque chose arrive en face dans la voie où l'on
    // double, à moins de 60 m ; encore derrière lui, on se rabat derrière ; déjà passé, notre milieu 5 m au-delà du sien, on
    // se rabat devant, si sa voie est libre devant nous ; entre les deux, on finit, celui d'en face s'arrête pour nous.
    // Devant le labo, la voiture qui doublait le van garé s'arrêtait à 3 m de finir, nez à nez avec le car)
    if (!this.passe && this.dep === 2 && !this.voieLibre(obstacles, voitures, 60)) {
      const av = (this.x - this.xPasse) * this.sens;
      if (av < -2 || (av > 5 && this.ecart(obstacles, voitures, this.zVoie) > 1)) { this.dep = 3; this.tDep = 0; }
    }
    if (this.dep) this.tDep += dt;
    if (this.dep === 1 && this.tDep > 1.1) this.dep = 2;
    if (this.dep === 2 && (this.x - (this.passe ? this.passe.x : this.xPasse)) * this.sens > 9 && this.ecart(obstacles, voitures, this.zVoie) > 3) { this.dep = 3; this.tDep = 0; this.passe = null; }
    // (27/12/2026 : arrêtée en plein dépassement par un véhicule du joueur venu dans cette voie, et sa file à elle libre : elle
    // s'y rabat. Elle y restait, face au van qui finissait son demi-tour et revenait vers elle)
    if (this.dep === 2 && !this.passe && this.tDep > 3 && this.v < 0.3 && this.obst && this.obst.veh && this.ecart(obstacles, voitures, this.zVoie) > 3) { this.dep = 3; this.tDep = 0; }
    if (this.dep === 3 && Math.abs(zs - this.zVoie) < 0.05) this.dep = 0;
    const zC = this.dep === 2 ? this.zPasse : this.zVoie;
    const dz = borne(zC - zs, -1.7 * dt, 1.7 * dt);
    zs += dz;
    this.cligno = this.dep === 1 || (this.dep === 2 && Math.abs(zs - this.zPasse) > 0.3) ? 1 : this.dep === 3 ? -1 : 0;

    // (la courbe et la pente de la nationale : son cap, son assiette ; en ville, zéro)
    const loinN = this.x < -231 || this.x > 355, pz = loinN ? (zRN(this.x + 1) - zRN(this.x - 1)) / 2 : 0, py = loinN ? (yRN(this.x + 1.5) - yRN(this.x - 1.5)) / 3 : 0;
    this.x += this.sens * this.v * dt / Math.sqrt(1 + pz * pz);
    // les roues tournent (un maillage par essieu, engins.js)
    const ess = this.mesh.userData.essieux;
    if (ess) { const a = this.v * dt / this.mesh.userData.rayon; for (const e of ess) e.rotation.x += a; }
    if (this.x * this.sens > (this.sens > 0 ? BOUTS.e : -BOUTS.o)) { reparerVitres(this.mesh); this.x = boutDe(this.sens); this.dep = 0; zs = this.zVoie; this.passe = null; }
    this.z = zs + decN(this.x);
    this.mesh.position.set(this.x, solEn(this.x, this.z), this.z);
    // la voiture s'oriente un peu quand elle change de voie ; la caisse se secoue après un choc
    this.mesh.rotation.set(this.secX - Math.atan(py) * this.sens, this.base - Math.atan2(dz / dt, Math.max(2, this.v)) * this.sens - Math.atan(pz), this.secZ, 'YXZ');

    if (this.feux) {
      this.tCl += dt;
      const on = this.tCl % 0.7 < 0.38;
      // repère de la voiture : +x à sa gauche ; on double à gauche, on se rabat à droite
      const det = this.detresse > 0 && on; // feux de détresse : les deux clignotants
      this.feux.g.visible = (this.cligno === 1 && on) || det;
      this.feux.d.visible = (this.cligno === -1 && on) || det;
      this.feux.stop.visible = this.a < -0.7 || (this.v < 0.4 && libre < 12);
    }
    return cri;
  }
}
