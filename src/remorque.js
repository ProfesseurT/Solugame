// La remorque de palox de la mission 3 (l'habillage) et le chariot élévateur de l'imprimerie (Teddy, 24/11/2026 : « les
// quantités seront beaucoup plus grosses, donc on oblige le tracteur qui vient attraper une remorque remplie de palox de
// bouteilles qu'on va emmener à l'imprimerie »).
// - remorque() : une remorque agricole plateau, à timon et à tandem, chargée de six palox de bouteilles tirées-bouchées.
// - Attelage : la remorque, posée (une boîte du décor) ou attelée au tracteur (cinématique d'une remorque à timon : elle
//   suit le point d'attelage, sans se mettre en portefeuille ; posée sur le relief ; elle bute contre le décor, et le
//   tracteur avec elle ; attelé, le tracteur est plus lourd).
// - etapesAtteler, etapesDeteler : les gestes, en étapes pour gestes.js ; peutAtteler : assez près, assez aligné.
// - chariot() : un chariot élévateur à mât ; Dechargement : il porte les palox de la remorque dételée dans le hangar,
//   conduit par l'étiqueteur (asseoir, descendre).
// Repère de la remorque : origine au sol sous le milieu du tandem, avant (le timon) vers +z, +x à gauche. Repère du
// chariot : origine au sol au milieu de l'empattement, les fourches vers +z, +x à gauche. Rien n'est alloué par image.
import * as THREE from 'three';
import { B, C, T, MAT, fusion, teinter, compacter, Plages, geoPlages } from './modeles.js';
import { Atelier, barre, bloc, roue, immat, feuxDomaine, gyrophare, fixe } from './engins.js';
import { sol, permis } from './relief.js';
import { angle, borne, lisse, mix } from './outils.js';

const TAU = Math.PI * 2;
// la remorque : l'anneau du timon (z, y), le plateau (dessus à BY), les six palox (centres le long de z, de l'arrière vers
// l'avant), le tandem (deux essieux), ses roues
export const REMORQUE = { RZ: 5.0, RY: 0.55, BY: 1.06, Z0: -3.25, Z1: 2.95, W: 2.3, PZ: [-2.735, -1.705, -0.675, 0.355, 1.385, 2.415] };
const ESSIEUX = [0.58, -0.58], VOIE = 0.86, RR = 0.42;
export const PALOX = { w: 1.2, l: 1.0, h: 0.76, plancher: 0.1 }; // en travers, le long, de haut ; dessous du plancher (patins)
const MAXI = 1.25;    // angle de portefeuille (rad) : la remorque ne tourne pas plus par rapport au tracteur
const ATT_Z = -2.2;   // le point d'attelage du tracteur, derrière son centre (engins.js : tracteur().attelage)
const DEDANS = new Set(); // ce que la remorque attelée recouvre déjà (Attelage.relever)
const BOUGE = 0.04;   // une remorque qui entrerait de plus dans le décor bute (m)

const ROUGE = '#a5392d', ROUGE_F = '#7c2a22', GALVA = '#aeb5bc', NOIR = '#1e1e22', GRIS = '#3b3d44', FONCE = '#2b2c31';
const peint = (g, c) => teinter(g, c, T.carrosserie);
const bois = (g, c) => teinter(g, c, T.bois);

/* ---------------------------------------------------------------- un palox de bouteilles tirées-bouchées
   Caisse-palette de bois à claire-voie, 1,2 m (en travers) sur 1 m (le long) et 0,76 m, sur trois patins dans le sens des
   fourches ; dedans, les bouteilles couchées, tête-bêche, se devinent entre les planches (une masse de verre sombre) et
   se voient dessus : la couche du haut, 14 rangées de 3, le bouchon au bout du col. Géométrie partagée par tous les
   palox ; origine au sol sous le milieu. Les bouteilles sont rangées en dernier : la passe d'ombre s'arrête avant elles
   (ombrePalox), la caisse et la masse de verre font déjà toute l'ombre ; leurs bouts cachés (contre l'épaule, le col, le
   bouchon) n'ont pas de couvercle. */
// habille : les bouteilles habillées (le lendemain, mission 3) : la capsule bordeaux sur le col, l'étiquette crème
const geoPaloxP = {};
let nOmbrePalox = 0;
export function geoPalox(habille = false) { // (aussi dans les Caves du domaine : souterrain.js)
  if (geoPaloxP[habille]) return geoPaloxP[habille];
  const { w: W, l: D, h: H } = PALOX, L = [], B1 = '#c9a46a', B2 = '#b48c56', B3 = '#9c7646', V = '#1f3b2a', BOUCHON = '#c9a46a';
  for (const z of [-0.42, 0, 0.42]) L.push(bois(B(W, 0.1, 0.1, B3, 0, 0.05, z), B3));
  L.push(bois(B(W, 0.025, D, B2, 0, 0.1125, 0), B2));
  for (const sx of [1, -1]) for (const sz of [1, -1]) L.push(bois(B(0.07, H - 0.1, 0.07, B3, sx * (W / 2 - 0.035), 0.1 + (H - 0.1) / 2, sz * (D / 2 - 0.035)), B3));
  for (let k = 0; k < 4; k++) {
    const y = 0.215 + k * 0.155;
    for (const sz of [1, -1]) L.push(bois(B(W - 0.02, 0.11, 0.022, k % 2 ? B1 : B2, 0, y, sz * (D / 2 - 0.011)), k % 2 ? B1 : B2));
    for (const sx of [1, -1]) L.push(bois(B(0.022, 0.11, D - 0.06, k % 2 ? B2 : B1, sx * (W / 2 - 0.011), y, 0), k % 2 ? B2 : B1));
  }
  // la masse des bouteilles, et la couche du dessus : couchées le long de z, tête-bêche d'une rangée à l'autre
  L.push(B(W - 0.07, 0.5, D - 0.07, '#152a1d', 0, 0.125 + 0.25, 0));
  if (!nOmbrePalox) for (const g of L) nOmbrePalox += g.attributes.position.count; // (la même caisse pour les deux)
  const y = 0.625 + 0.036;
  for (let r = 0; r < 14; r++) {
    const x = -W / 2 + 0.075 + r * 0.0808;
    for (let k = 0; k < 3; k++) {
      const s = (r + k) % 2 ? 1 : -1, zc = -D / 2 + 0.035 + 0.155 + k * 0.31; // le milieu de la bouteille
      // corps (0,2 m), épaule, col, bouchon ; le fond vers -s, le col vers +s. Couvercles : le fond du corps, le bout
      // du col autour du bouchon, le bout du bouchon (le haut du cylindre couché est son bout vers +z)
      const versCol = s > 0 ? 1 : 2, versFond = s > 0 ? 2 : 1;
      L.push(C(0.036, 0.036, 0.2, 5, V, x, y, zc - s * 0.05, 'z', 0, versFond));
      L.push(C(s > 0 ? 0.015 : 0.036, s > 0 ? 0.036 : 0.015, 0.045, 5, V, x, y, zc + s * 0.0725, 'z', 0, 0));
      if (habille) {
        L.push(C(0.0175, 0.0175, 0.075, 5, '#7d2333', x, y, zc + s * 0.13, 'z', 0, versCol));
        L.push(C(0.037, 0.037, 0.08, 5, '#efe4c8', x, y, zc - s * 0.05, 'z', 0, 0));
      } else {
        L.push(C(0.0145, 0.0145, 0.06, 5, V, x, y, zc + s * 0.125, 'z', 0, versCol));
        L.push(C(0.012, 0.012, 0.012, 5, BOUCHON, x, y, zc + s * 0.159, 'z', 0, versCol));
      }
    }
  }
  return (geoPaloxP[habille] = compacter(fusion(L)));
}
// les palox de la remorque : les bouteilles nues (tirées-bouchées) ou habillées
export { lever };
export function habillerPalox(R, habille) { R.palox.geometry = geoPalox(habille); ombrePalox(R.palox); }
// la passe d'ombre d'un palox (ou de plusieurs, en instances) : la caisse seule (les bouteilles sont dedans)
function ombrePalox(m) {
  const g = m.geometry;
  m.onBeforeShadow = () => g.setDrawRange(0, nOmbrePalox);
  m.onAfterShadow = () => g.setDrawRange(0, Infinity);
  return m;
}

/* ---------------------------------------------------------------- le matériel du comité des fêtes (mission 4)
   Les portes ouvertes (Teddy, 28/11/2026 : « avec le tracteur aller chercher du matériel genre des tables, de la sono » ;
   29/11/2026 : « le chargement à la mairie et le déchargement, ça se fait en une fois avec un fenwick de la mairie direct
   dans la remorque, on sort pas du tracteur. pareil au retour ») : le comité des fêtes a tout préparé sur une seule charge,
   une palette longue de 2,6 m sur 1,2 (le sens des fourches), que le chariot élévateur de la mairie pose sur la remorque
   d'un seul voyage (Levage, plus bas). Dix-huit morceaux (Plages, modeles.js) : six tables pliantes (plateau de bois, pieds
   repliés) en une pile, six bancs en une autre, la sono (deux enceintes debout ; la caisse de transport, la table de
   mixage et les pieds des enceintes dedans ; posés sur elle, le bac des nappes et l'enrouleur de câble), les deux sangles
   (16), la palette (17). Les pièces quittent la remorque une à une à l'installation (fete.js : par le dessus des piles ;
   le bac avant la caisse qui le porte), les sangles d'abord ; la palette reste. Repère d'une pièce : origine au sol sous
   son milieu, les tables et les bancs le long de x. Repère de la palette : origine au sol sous son milieu, x le long
   (2,6 m), z le sens des fourches (1,2 m), le dessus du plancher à PAL.h. Pas d'appel de dessin de plus : une pièce cachée
   l'est par ses indices (voirPiece). */
const H_TABLE = 0.065, H_BANC = 0.075;
// la palette : longueur (x), profondeur (z), le dessus de son plancher, la hauteur de ses patins (le dessus des fourches,
// dessous le plancher)
const PAL = { l: 2.6, p: 1.2, h: 0.125, patin: 0.1 };
// les pièces sur la palette (x, y au-dessus du plancher, z) : les tables du côté du chariot, les bancs derrière, la sono au
// bout ; le bac sur la caisse de transport
const CHARGE = [...[0, 1, 2, 3, 4, 5].map(k => [-0.4, k * H_TABLE, -0.2]), ...[0, 1, 2, 3, 4, 5].map(k => [-0.4, k * H_BANC, 0.38]),
  [0.72, 0, -0.36], [0.72, 0, 0.07], [1.1, 0, 0], [1.1, 0.3, -0.22], [0, 0, 0], [0, 0, 0]];
export const MATERIEL = { n: 16, SANGLES: 16, PALETTE: 17, PAL, CHARGE };

const BOIS_M = '#9a7b55', BANC_M = '#8d7c66', FER_M = '#3b3d44', SANGLE = '#e07a2a', PAL_C = ['#b8935f', '#a9844f', '#c09a66'];
function pieceMateriel(k) {
  const L = [];
  if (k < 6) { // une table pliante
    L.push(bois(B(1.8, 0.04, 0.75, BOIS_M, 0, 0.02, 0), BOIS_M));
    for (const sz of [-0.27, 0.27]) L.push(B(1.56, 0.02, 0.03, FER_M, 0, 0.05, sz));
    for (const sx of [-0.78, 0.78]) L.push(B(0.03, 0.02, 0.5, FER_M, sx, 0.05, 0));
  } else if (k < 12) { // un banc (son assise, les pieds repliés dessous)
    L.push(bois(B(1.8, 0.045, 0.3, BANC_M, 0, 0.0225, 0), BANC_M), B(1.4, 0.02, 0.03, FER_M, 0, 0.055, 0));
  } else if (k < 14) { // une enceinte debout : la grille grise devant, le haut-parleur et le tweeter, la poignée dessus
    L.push(B(0.4, 0.76, 0.34, '#1e1e22', 0, 0.38, 0), B(0.34, 0.66, 0.012, '#5a5d64', 0, 0.39, 0.176), C(0.13, 0.13, 0.014, 12, '#2a2b30', 0, 0.3, 0.186, 'z'), C(0.05, 0.05, 0.014, 8, '#2a2b30', 0, 0.6, 0.186, 'z'), B(0.16, 0.03, 0.05, FER_M, 0, 0.775, 0));
  } else if (k === 14) { // la caisse de transport de la sono (la table de mixage, les pieds des enceintes) : noire, cornières
    // d'aluminium, deux poignées, deux fermoirs
    L.push(B(0.32, 0.3, 1.1, '#26272c', 0, 0.15, 0));
    for (const sx of [-1, 1]) for (const sy of [0.012, 0.288]) L.push(B(0.02, 0.024, 1.11, '#a3a8af', sx * 0.155, sy, 0));
    for (const sz of [-1, 1]) for (const sy of [0.012, 0.288]) L.push(B(0.33, 0.024, 0.02, '#a3a8af', 0, sy, sz * 0.545));
    for (const sz of [-0.3, 0.3]) L.push(B(0.03, 0.03, 0.14, FER_M, 0.168, 0.2, sz), B(0.012, 0.05, 0.05, '#c9ccd1', 0.163, 0.24, sz * 1.55));
  } else if (k === 15) { // le bac des nappes, l'enrouleur de câble couché à côté (sur la caisse de transport)
    L.push(peint(B(0.3, 0.26, 0.42, '#3b6ea5', 0, 0.13, 0), '#3b6ea5'), B(0.27, 0.04, 0.38, '#f4f1ea', 0, 0.27, 0));
    L.push(C(0.12, 0.12, 0.11, 10, '#c0392b', 0, 0.12, 0.38, 'x'), C(0.055, 0.055, 0.12, 8, '#1e1e22', 0, 0.12, 0.38, 'x'));
  } else if (k === MATERIEL.SANGLES) { // deux sangles orange par-dessus les tables et les bancs, leur cliquet
    for (const x of [-1.05, 0.25]) {
      const t = CHARGE[5][1] + H_TABLE + 0.004, b = CHARGE[11][1] + H_BANC + 0.004, z0 = -0.2 - 0.38, z1 = 0.38 + 0.155, zm = 0.205;
      L.push(B(0.05, t, 0.008, SANGLE, x, t / 2, z0), B(0.05, 0.008, zm - z0, SANGLE, x, t, (z0 + zm) / 2), B(0.05, b - t, 0.008, SANGLE, x, (t + b) / 2, zm),
        B(0.05, 0.008, z1 - zm, SANGLE, x, b, (zm + z1) / 2), B(0.05, b, 0.008, SANGLE, x, b / 2, z1), B(0.07, 0.09, 0.03, '#9a9da3', x, t * 0.55, z0 - 0.015));
    }
  } else { // la palette : cinq patins dans le sens des fourches, le plancher de planches en travers
    for (const x of [-1.25, -0.62, 0, 0.62, 1.25]) L.push(bois(B(0.1, PAL.patin, PAL.p, PAL_C[1], x, PAL.patin / 2, 0), PAL_C[1]));
    for (let i = 0; i < 7; i++) { const c = PAL_C[i % 3]; L.push(bois(B(PAL.l, PAL.h - PAL.patin, 0.13, c, 0, (PAL.h + PAL.patin) / 2, -0.535 + i * 0.1783), c)); }
  }
  return L;
}
// la charge entière (la palette et tout ce qu'elle porte), un morceau par pièce ; toutes cachées au départ
function geoCharge() {
  const L = [];
  for (let k = 0; k < CHARGE.length; k++) { const [x, y, z] = CHARGE[k], dy = k === MATERIEL.PALETTE ? 0 : PAL.h + y; L.push(pieceMateriel(k).map(g => g.translate(x, dy, z))); }
  const { geo, offs } = geoPlages(L);
  return { g: geo, plages: new Plages(geo, offs, false) };
}
// La charge seule (au sol devant la mairie, sur les fourches du chariot) : deux maillages d'une même géométrie, tout
// montré ; origine au sol sous le milieu de la palette, les fourches le long de z
export function charges() {
  const { g, plages } = geoCharge();
  plages.tout(true);
  return [0, 1].map(i => { const m = new THREE.Mesh(g, MAT); m.castShadow = true; m.receiveShadow = true; m.visible = false; m.name = i ? 'palette portée' : 'palette du comité des fêtes'; return m; });
}
// une pièce seule (dans les bras), son milieu à l'origine, son dessous au sol
export function pieceSeule(ks) { return compacter(fusion([].concat(ks).flatMap(k => pieceMateriel(k)))); }
// une pièce montrée ou cachée (m : la charge de la remorque) ; le maillage n'est dessiné que s'il montre quelque chose
export function voirPiece(m, k, vu) { const P = m.userData.plages; P.voir(k, vu); m.visible = P.nVu > 0; }
// la charge de la remorque, montrée tout entière, ou cachée
export function montrerCharge(m, vu) { m.userData.plages.tout(vu); m.visible = vu; }
// Où est la palette sur la remorque R (repère de la remorque) : son milieu (x, z), le côté d'où viennent les fourches
// (cote : 1 la gauche, +x ; -1 la droite)
export function placerCharge(R, x, z, cote) {
  const m = R.materiel, a = -cote * Math.PI / 2;
  m.position.set(x, REMORQUE.BY, z); m.rotation.set(0, a, 0); m.updateMatrix();
  m.userData.pose = { x, z, cote, co: Math.cos(a), si: Math.sin(a) };
}
// la pièce k sur la remorque R (repère de la remorque ; y : au-dessus du plateau, son dessous) ; rempli dans out
export function surRemorque(R, k, out) {
  const P = R.materiel.userData.pose, [x, y, z] = CHARGE[k];
  out.x = P.x + x * P.co + z * P.si; out.y = (k === MATERIEL.PALETTE ? 0 : PAL.h + y); out.z = P.z - x * P.si + z * P.co;
  return out;
}

// deux roues d'un essieu (géométries de roue(), centrées) fusionnées en une, à ± voie
function paire(gG, gD, voie) {
  const a = gG.clone(), b = gD.clone();
  a.translate(voie, 0, 0); b.translate(-voie, 0, 0);
  const g = compacter(fusion([a, b])); g.userData.roue = 1; return g;
}
const M4 = new THREE.Matrix4(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
// montrer ou cacher le palox k de la remorque (caché : réduit à rien, à sa place)
function montrerPalox(R, k, vu) {
  const P = R.palox;
  if (P.userData.vu[k] === vu) return;
  P.userData.vu[k] = vu;
  P.setMatrixAt(k, vu ? M4.makeTranslation(0, REMORQUE.BY, REMORQUE.PZ[k]) : ZERO);
  P.instanceMatrix.needsUpdate = true;
}

/* ---------------------------------------------------------------- la remorque
   Plateau de 6,2 m sur 2,3 sur un tandem à lames, timon en A et son anneau, béquille repliable à manivelle, plancher de
   bois, rive galvanisée et ses ranchers, tablier avant à barreaux, ridelle arrière basse, ridelles latérales qui se
   rabattent (pour décharger au chariot), feux et catadioptres, plaque, bavettes, coffre à outils, flexibles. */
export function remorque() {
  const groupe = new THREE.Group(); groupe.rotation.order = 'YXZ';
  const { RZ, RY, BY, Z0, Z1, W } = REMORQUE, zc = (Z0 + Z1) / 2, lg = Z1 - Z0, at = new Atelier(), L = [];
  // châssis : deux longerons en I, traverses ; le tandem : lames, mains de ressort, balanciers, essieux
  for (const s of [1, -1]) {
    const x = s * 0.55;
    L.push(peint(B(0.07, 0.17, lg - 0.1, ROUGE, x, 0.86, zc), ROUGE), peint(B(0.16, 0.025, lg - 0.1, ROUGE, x, 0.957, zc), ROUGE), peint(B(0.16, 0.025, lg - 0.1, ROUGE, x, 0.763, zc), ROUGE));
    for (const z of ESSIEUX) {
      for (let k = 0; k < 4; k++) L.push(B(0.07, 0.022, 0.92 - k * 0.17, FONCE, x, RR + 0.07 + k * 0.024, z));
      L.push(B(0.08, 0.06, 0.1, GRIS, x, RR + 0.04, z));
      for (const d of [-0.47, 0.47]) L.push(peint(B(0.06, 0.22, 0.06, ROUGE_F, x, 0.63, z + d), ROUGE_F));
    }
    L.push(peint(B(0.1, 0.2, 0.32, ROUGE_F, x, 0.62, 0), ROUGE_F)); // le balancier, entre les deux essieux
  }
  for (const z of ESSIEUX) L.push(C(0.045, 0.045, 2 * VOIE - 0.18, 8, NOIR, 0, RR, z, 'x'));
  for (let z = Z0 + 0.15; z < Z1; z += 0.86) L.push(peint(B(2.2, 0.09, 0.07, ROUGE, 0, 0.93, z), ROUGE));
  // le plancher : des lames de bois le long, et la rive galvanisée tout autour ; les ranchers sous la rive
  for (let i = 0; i < 15; i++) { const c = ['#9a7b55', '#a3825a', '#8f7250'][i % 3]; L.push(bois(B(0.146, 0.04, lg - 0.02, c, -W / 2 + 0.08 + i * 0.152, BY - 0.02, zc), c)); }
  for (const s of [1, -1]) {
    L.push(peint(B(0.06, 0.15, lg, GALVA, s * (W / 2 - 0.03), BY - 0.06, zc), GALVA));
    for (let z = Z0 + 0.45; z < Z1 - 0.2; z += 1.03) L.push(peint(B(0.06, 0.13, 0.07, ROUGE, s * (W / 2 + 0.02), BY - 0.12, z), ROUGE));
    // catadioptres orange sur le côté
    for (const z of [Z0 + 0.3, zc, Z1 - 0.3]) L.push(B(0.01, 0.05, 0.08, '#d07a22', s * (W / 2 + 0.005), BY - 0.07, z));
  }
  for (const z of [Z0, Z1]) L.push(peint(B(W, 0.15, 0.06, GALVA, 0, BY - 0.06, z), GALVA));
  // le tablier avant : deux montants, la lisse du haut, trois barreaux galvanisés, une jambe de force
  for (const s of [1, -1]) {
    L.push(peint(B(0.08, 0.95, 0.08, ROUGE, s * (W / 2 - 0.05), BY + 0.47, Z1 + 0.02), ROUGE));
    barre(at, [s * (W / 2 - 0.05), BY + 0.5, Z1 + 0.05], [s * (W / 2 - 0.2), BY, Z1 + 0.45], 0.022, ROUGE_F, T.carrosserie);
  }
  L.push(peint(B(W - 0.02, 0.08, 0.08, ROUGE, 0, BY + 0.94, Z1 + 0.02), ROUGE));
  for (const y of [0.22, 0.46, 0.7]) L.push(peint(B(W - 0.16, 0.1, 0.03, GALVA, 0, BY + y, Z1 + 0.035), GALVA));
  // la ridelle arrière, basse, et ses charnières ; les feux, les catadioptres, la plaque, les bavettes
  L.push(peint(B(W - 0.02, 0.3, 0.035, GALVA, 0, BY + 0.15, Z0 - 0.045), GALVA));
  for (const x of [-0.8, 0, 0.8]) L.push(B(0.12, 0.05, 0.05, GRIS, x, BY + 0.02, Z0 - 0.06));
  L.push(B(W - 0.1, 0.12, 0.08, NOIR, 0, 0.74, Z0 - 0.04));
  for (const s of [1, -1]) {
    L.push(B(0.26, 0.1, 0.03, '#24262a', s * 0.92, 0.74, Z0 - 0.095), B(0.14, 0.07, 0.01, '#9a1820', s * 0.88, 0.74, Z0 - 0.112), B(0.07, 0.07, 0.01, '#d07a22', s * 1.0, 0.74, Z0 - 0.112));
    at.tri([s * 0.62, 0.68, Z0 - 0.1], [s * 0.74, 0.68, Z0 - 0.1], [s * 0.68, 0.79, Z0 - 0.1], '#c0261c', 0, [0, 0, -1]);
    L.push(B(0.36, 0.42, 0.015, NOIR, s * VOIE, 0.46, -1.13));
  }
  immat(at, 0.545, Z0 - 0.09, -1, 0.25); L.push(B(0.56, 0.14, 0.02, NOIR, 0.25, 0.6, Z0 - 0.075)); // (la plaque, fictive, sur son support)
  // les garde-boue au-dessus des roues, sous le plateau
  for (const s of [1, -1]) L.push(B(0.4, 0.025, 2.1, NOIR, s * VOIE, RR + 0.47, 0));
  // le timon en A, sa tête et l'anneau (à plat) ; le coffre à outils ; les flexibles lovés
  for (const s of [1, -1]) barre(at, [s * 0.55, 0.86, Z1 - 0.1], [s * 0.07, 0.64, 4.35], 0.045, ROUGE, T.carrosserie);
  barre(at, [0, 0.64, 4.3], [0, RY + 0.01, RZ - 0.05], 0.05, ROUGE, T.carrosserie);
  L.push(peint(B(0.2, 0.08, 0.3, ROUGE_F, 0, 0.6, 4.35), ROUGE_F));
  L.push(teinter(new THREE.TorusGeometry(0.055, 0.02, 4, 10).rotateX(Math.PI / 2).translate(0, RY, RZ), '#5d6168', T.carrosserie));
  L.push(peint(B(0.44, 0.3, 0.3, GRIS, 0, 0.98, 3.55), GRIS), B(0.46, 0.03, 0.32, '#4a4c54', 0, 1.14, 3.55), B(0.08, 0.04, 0.02, '#9a9da3', 0, 1.0, 3.71));
  for (const [x, c] of [[0.14, '#c0392b'], [0.24, '#e0b13a'], [-0.18, NOIR]]) {
    barre(at, [x, 0.72, 3.8], [x * 0.8, 0.71, 4.4], 0.012, NOIR, 0);
    L.push(B(0.05, 0.05, 0.08, c, x * 0.8, 0.71, 4.44));
  }
  const corps = fixe(new THREE.Mesh(compacter(fusion([...at.geos(), ...L])), MAT));
  corps.castShadow = true; corps.receiveShadow = true; corps.name = 'remorque';
  groupe.add(corps);

  // les quatre roues (jante d'acier emboutie, grise, flanc intérieur fermé : on le voit sous le plateau), deux par
  // essieu : un maillage par essieu, qui tourne autour de lui
  const roues = ESSIEUX.map(z => { const m = new THREE.Mesh(paire(roue(RR, 0.3, 16, 1, true, '#c9ccd1', 'tole'), roue(RR, 0.3, 16, -1, true, '#c9ccd1', 'tole'), VOIE), MAT); m.position.set(0, RR, z); m.castShadow = true; groupe.add(m); return m; });
  // la béquille : elle pivote sous le timon (baissée : debout, pied au sol ; levée : couchée vers l'arrière) ; sa manivelle
  const bequille = new THREE.Group(); bequille.position.set(0.1, 0.62, 4.15); groupe.add(bequille);
  bequille.add(fixe(new THREE.Mesh(compacter(fusion([
    peint(B(0.075, 0.42, 0.075, GRIS, 0, -0.21, 0), GRIS), B(0.05, 0.22, 0.05, '#7d828a', 0, -0.5, 0), B(0.2, 0.025, 0.2, FONCE, 0, -0.605, 0),
    B(0.12, 0.06, 0.06, GRIS, 0, 0.02, 0), B(0.02, 0.02, 0.16, '#9a9da3', 0.07, 0.06, 0.08), C(0.022, 0.022, 0.06, 6, NOIR, 0.07, 0.06, 0.17, 'x'),
  ])), MAT)));
  // la goupille de l'attelage, au-dessus de l'anneau (sortie) ou à travers (mise)
  const goupille = new THREE.Mesh(compacter(fusion([C(0.017, 0.017, 0.24, 6, '#9a9da3', 0, 0, 0), C(0.03, 0.03, 0.025, 8, '#c0392b', 0, 0.12, 0), B(0.006, 0.08, 0.04, '#9a9da3', 0, 0.06, 0.03)])), MAT);
  goupille.position.set(0, RY + 0.2, RZ); groupe.add(goupille);
  // les ridelles latérales : une charnière au bas de la rive, elles se rabattent vers l'extérieur ; feux stop
  const ridelles = [1, -1].map(s => {
    const g = new THREE.Group(); g.position.set(s * (W / 2 + 0.01), BY, zc); groupe.add(g);
    g.add(fixe(new THREE.Mesh(compacter(fusion([peint(B(0.03, 0.3, lg - 0.1, GALVA, 0, 0.15, 0), GALVA), ...[0.07, 0.23].map(y => peint(B(0.045, 0.03, lg - 0.1, '#959ca4', s * 0.008, y, 0), '#959ca4'))])), MAT)));
    g.children[0].receiveShadow = true;
    g.userData.s = s;
    return g;
  });
  const feux = feuxDomaine(groupe, [[0.14, 0.07, 0.01, 0.88, 0.74, Z0 - 0.118]], null);
  // les six palox, sur le plateau : un seul appel de dessin (instances) ; ils partent un par un sur le chariot
  // (Dechargement : montrerPalox)
  const palox = fixe(ombrePalox(new THREE.InstancedMesh(geoPalox(), MAT, 6)));
  palox.castShadow = true; palox.receiveShadow = true; palox.name = 'palox';
  palox.userData.vu = [true, true, true, true, true, true];
  REMORQUE.PZ.forEach((z, k) => palox.setMatrixAt(k, M4.makeTranslation(0, BY, z)));
  palox.computeBoundingSphere();
  groupe.add(palox);
  // le matériel du comité des fêtes sur sa palette (mission 4), caché tant qu'il n'est pas chargé (montrerCharge), à sa
  // place sur le plateau (placerCharge)
  const mt = geoCharge(), materiel = new THREE.Mesh(mt.g, MAT);
  fixe(materiel); materiel.castShadow = true; materiel.receiveShadow = true; materiel.visible = false; materiel.name = 'matériel';
  materiel.userData.plages = mt.plages;
  groupe.add(materiel);
  // la citerne inox (mission 5, le vin en vrac), cachée tant qu'on ne l'a pas posée sur le plateau (montrerCiterne)
  const citerne = citerneVrac(); groupe.add(citerne.groupe);
  const R = {
    groupe, corps, roues, bequille, goupille, ridelles, feux, palox, materiel, citerne,
    // emprise au sol (repère de la remorque) : ce que le personnage contourne, attelée (gestes.js : contourner)
    dims: { emprise: [[-W / 2 - 0.05, W / 2 + 0.05, Z0 - 0.15, Z1 + 0.1], [-0.3, 0.3, Z1, RZ + 0.1]] },
  };
  placerCharge(R, CHARGE_MARC.x, CHARGE_MARC.z, CHARGE_MARC.cote);
  return R;
}

/* ---------------------------------------------------------------- la citerne de vrac (mission 5, mission5.js)
   Une citerne inox couchée sur trois berceaux, sur le plateau de la remorque (les ridelles restent) : les fonds bombés, la
   passerelle et son garde-corps sur le dessus, deux trous d'homme, l'échelle à l'avant ; à l'arrière, la vanne de vidange
   (sa poignée rouge, son bouchon) et le tube de niveau, où le vin monte et descend (niveauCiterne). Repère de la remorque :
   l'avant vers +z, le plateau à BY. */
const INOX = '#a3aab2', INOX_F = '#757c85', CHENIN = '#e2c25a';
const CIT = { r: 0.66, y: REMORQUE.BY + 0.2 + 0.66, z0: -2.45, z1: 2.05, fond: 0.24, tube: { x: 0.52, z: -2.86, y0: 1.36, h: 1.08 }, vanne: { y: 1.42, z: -3.12 } };
function citerneVrac() {
  const { BY, W } = REMORQUE, { r, y, z0, z1, fond } = CIT, at = new Atelier(), L = [], inox = g => teinter(g, INOX, T.carrosserie);
  // la virole et ses deux fonds bombés ; deux cerclages sombres
  L.push(inox(C(r, r, z1 - z0, 20, INOX, 0, y, (z0 + z1) / 2, 'z', 0, 0)));
  for (const [z, s] of [[z0, -1], [z1, 1]]) L.push(inox(new THREE.SphereGeometry(r, 20, 8, 0, TAU, s > 0 ? 0 : Math.PI / 2, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, fond / r).translate(0, y, z)));
  for (const z of [z0 + 1.45, z1 - 1.45]) L.push(peint(C(r + 0.012, r + 0.012, 0.05, 20, INOX_F, 0, y, z, 'z', 0, 0), INOX_F));
  // les trois berceaux
  for (const z of [z0 + 0.35, (z0 + z1) / 2, z1 - 0.35]) {
    L.push(peint(B(1.5, 0.08, 0.16, GRIS, 0, BY + 0.04, z), GRIS));
    for (const s of [1, -1]) L.push(peint(B(0.12, 0.42, 0.14, GRIS, s * 0.5, BY + 0.25, z), GRIS));
  }
  // le dessus : passerelle en caillebotis, garde-corps d'un côté, deux trous d'homme et leurs couvercles
  L.push(B(0.46, 0.03, z1 - z0 - 0.6, '#8d939b', 0, y + r + 0.05, (z0 + z1) / 2));
  for (let z = z0 + 0.4; z <= z1 - 0.35; z += 1.1) barre(at, [-0.26, y + r + 0.05, z], [-0.26, y + r + 0.95, z], 0.018, '#d9b23a', T.carrosserie);
  barre(at, [-0.26, y + r + 0.95, z0 + 0.4], [-0.26, y + r + 0.95, z1 - 0.35], 0.02, '#d9b23a', T.carrosserie);
  barre(at, [-0.26, y + r + 0.52, z0 + 0.4], [-0.26, y + r + 0.52, z1 - 0.35], 0.014, '#d9b23a', T.carrosserie);
  for (const z of [z0 + 1.0, z1 - 1.0]) {
    L.push(inox(C(0.24, 0.24, 0.16, 14, INOX, 0.1, y + r + 0.06, z)), peint(C(0.27, 0.27, 0.04, 14, INOX_F, 0.1, y + r + 0.16, z), INOX_F));
    L.push(B(0.06, 0.05, 0.1, FONCE, 0.36, y + r + 0.17, z)); // (le volant de serrage)
  }
  // l'échelle à l'avant, côté gauche
  for (const x of [-0.72, -0.46]) barre(at, [x, BY + 0.1, z1 + 0.3], [x, y + r + 0.1, z1 + 0.05], 0.018, INOX_F, T.carrosserie);
  for (let k = 1; k <= 6; k++) { const yy = BY + 0.1 + k * 0.27, zz = z1 + 0.3 - k * 0.04; L.push(B(0.26, 0.025, 0.03, INOX_F, -0.59, yy, zz)); }
  // la vanne de vidange, à l'arrière en bas : la tubulure, le corps, la poignée rouge, le bouchon et sa chaînette
  const V = CIT.vanne;
  L.push(inox(C(0.055, 0.055, 0.5, 10, INOX, 0, V.y, (z0 - fond * 0.2 + V.z) / 2, 'z', 0, 0)));
  L.push(peint(C(0.1, 0.1, 0.1, 12, INOX_F, 0, V.y, V.z + 0.1, 'z'), INOX_F), peint(B(0.3, 0.035, 0.05, '#c0392b', 0.12, V.y + 0.12, V.z + 0.1), '#c0392b'));
  L.push(peint(C(0.075, 0.075, 0.05, 10, FONCE, 0, V.y, V.z - 0.02, 'z'), FONCE));
  // le tube de niveau, à droite du fond arrière : le verre, ses deux pattes, la règle graduée
  const U = CIT.tube;
  L.push(teinter(C(0.028, 0.028, U.h, 8, '#d3dde2', U.x, U.y0 + U.h / 2, U.z, 'y', 0, 0), '#d3dde2', T.vitre));
  for (const yy of [U.y0, U.y0 + U.h]) barre(at, [U.x, yy, U.z], [U.x * 0.9, yy, z0 - 0.08], 0.016, INOX_F, T.carrosserie);
  L.push(B(0.05, U.h, 0.012, '#e9ebe8', U.x + 0.06, U.y0 + U.h / 2, U.z));
  for (let k = 0; k <= 6; k++) L.push(B(0.03, 0.008, 0.004, NOIR, U.x + 0.06, U.y0 + 0.08 + k * (U.h - 0.16) / 6, U.z - 0.008));
  const groupe = new THREE.Group();
  const corps = fixe(new THREE.Mesh(compacter(fusion([...at.geos(), ...L])), MAT));
  corps.castShadow = true; corps.receiveShadow = true; corps.name = 'citerne';
  groupe.add(corps);
  // le vin dans le tube de niveau : une colonne qu'on étire (niveauCiterne)
  const niveau = new THREE.Mesh(compacter(fusion([C(0.02, 0.02, 1, 8, CHENIN, 0, 0.5, 0, 'y', 0, 1)])), MAT);
  niveau.position.set(U.x, U.y0 + 0.04, U.z); niveau.scale.y = 0.001; niveau.visible = false;
  groupe.add(niveau);
  groupe.visible = false;
  return { groupe, corps, niveau, k: 0, W };
}
// la citerne sur le plateau (les palox et le matériel cachés), ou plus de citerne
export function montrerCiterne(R, on) {
  R.citerne.groupe.visible = on;
  if (on) { R.palox.visible = false; R.materiel.visible = false; }
}
// le vin dans la citerne, de 0 (vide) à 1 (les 30 hL) : la colonne du tube de niveau
export function niveauCiterne(R, k) {
  const c = R.citerne, U = CIT.tube; c.k = k;
  c.niveau.visible = k > 0.005; c.niveau.scale.y = Math.max(0.001, k * (U.h - 0.1));
}
// où brancher le tuyau (la vanne de vidange, à l'arrière ; repère de la remorque) et où se tenir pour l'ouvrir
export const VANNE = { x: 0, y: CIT.vanne.y, z: CIT.vanne.z - 0.06, debout: { x: 0.75, z: CIT.vanne.z - 0.55 } };

/* ---------------------------------------------------------------- la remorque, posée ou attelée
   col : les collisions (posée, la remorque est une boîte tournée ; attelée, elle n'en a plus et c'est elle qui bute).
   pos : le milieu du tandem, au sol (et pos.veh : elle-même, pour les voitures de la départementale, comme un véhicule
   du joueur : h, d.off, d.r) ; h : son cap ; tr : le tracteur (vehicules.js) quand elle est attelée. */
const V1 = new THREE.Vector3(), V2 = new THREE.Vector3();
const PE = { x: 0, y: 0, z: 0, debout: { x: 0, z: 0, h: 0 }, cap: 0 }; // (pointEchantillon)
// Deux rectangles orientés se recouvrent-ils ? Centre, demi-largeur (le long de l'axe x du rectangle : (co, -si)),
// demi-profondeur (le long de son axe z : (si, co)), comme les boîtes tournées du décor (collisions.js : boiteO).
// Séparés si, sur l'un des quatre axes, l'écart des centres dépasse la somme des demi-projections.
function recouvre(ax, az, ahw, ahd, aco, asi, bx, bz, bhw, bhd, bco, bsi) {
  const dx = bx - ax, dz = bz - az;
  for (let k = 0; k < 4; k++) {
    const ux = k === 0 ? aco : k === 1 ? asi : k === 2 ? bco : bsi, uz = k === 0 ? -asi : k === 1 ? aco : k === 2 ? -bsi : bco;
    const ra = ahw * Math.abs(ux * aco - uz * asi) + ahd * Math.abs(ux * asi + uz * aco);
    const rb = bhw * Math.abs(ux * bco - uz * bsi) + bhd * Math.abs(ux * bsi + uz * bco);
    if (Math.abs(dx * ux + dz * uz) > ra + rb) return false;
  }
  return true;
}
export class Attelage {
  constructor(modele, col) {
    this.r = modele; this.col = col; this.pos = new THREE.Vector3(); this.pos.veh = this; this.h = 0; this.v = 0;
    this.d = { off: [2.2, -1.9], r: 1.35 };               // pour les voitures (vehicules.js : cercles)
    this.tr = null; this.T0 = null; this.boite = null; this.bute = false;
    this.rot = 0; this.tg = 0; this.rl = 0; this.y = 0;
    this.bequilleK = 1; this.goupilleK = 0; this.ridelleK = [0, 0];
    this.prec = { x: 0, z: 0, h: 0, ok: false };
    this.vu = [NaN, NaN, NaN, NaN]; // béquille, goupille, ridelles au dernier calcul (posée, rien ne change : rien à refaire)
  }
  get attelee() { return !!this.tr; }
  // posée là (dételée, la béquille baissée)
  poser(x, z, h) {
    if (this.tr) this.deteler();
    this.pos.set(x, 0, z); this.h = h; this.v = 0; this.bequilleK = 1; this.goupilleK = 0;
    this.poserBoite(); this.sync(0); this.vu[0] = NaN;
  }
  // plus là du tout (main.js : la remorque pas encore préparée) : plus de boîte
  retirer() { if (this.boite) { this.col.retirer(this.boite); this.boite = null; } }
  poserBoite() {
    if (this.boite) this.col.retirer(this.boite);
    const { Z0, Z1, W } = REMORQUE, zc = (Z0 + Z1) / 2, fx = Math.sin(this.h), fz = Math.cos(this.h);
    this.boite = this.col.etager(this.col.boiteO(this.pos.x + fx * zc, this.pos.z + fz * zc, W + 0.1, Z1 - Z0 + 0.1, this.h), this.y);
  }
  // l'anneau du timon, au sol (monde)
  anneau(out) { const fx = Math.sin(this.h), fz = Math.cos(this.h); out.x = this.pos.x + fx * REMORQUE.RZ; out.z = this.pos.z + fz * REMORQUE.RZ; return out; }
  // un point du repère de la remorque (x, y, z) dans le monde (y : au-dessus du sol sous la remorque)
  versMonde(x, y, z, out) {
    const c = Math.cos(this.h), s = Math.sin(this.h);
    out.x = this.pos.x + x * c + z * s; out.z = this.pos.z - x * s + z * c; out.y = this.y + y;
    return out;
  }
  // Attelée au tracteur tr (son modèle a attelage) : plus de boîte ; le tracteur s'alourdit (il accélère et freine moins
  // vite, roule un peu moins vite)
  atteler(tr) {
    this.tr = tr; tr.remorque = this;
    if (this.boite) { this.col.retirer(this.boite); this.boite = null; }
    this.T0 = tr.T;
    tr.T = { ...tr.T, acc: tr.T.acc * 0.62, accAr: tr.T.accAr * 0.6, frein: tr.T.frein * 0.72, vmax: Math.min(tr.T.vmax, 10.5), vmaxAr: Math.min(tr.T.vmaxAr, 2.6), alat: tr.T.alat * 0.85 };
    this.bequilleK = 0; this.goupilleK = 1;
    this.prec.ok = false;
  }
  // attelée : remise droite derrière le tracteur (une scène qui saute d'un endroit à l'autre : mission5.js)
  aligner() {
    const tr = this.tr;
    if (!tr) return;
    const fx = Math.sin(tr.h), fz = Math.cos(tr.h), hx = tr.pos.x + fx * ATT_Z, hz = tr.pos.z + fz * ATT_Z;
    this.h = tr.h; this.pos.x = hx - fx * REMORQUE.RZ; this.pos.z = hz - fz * REMORQUE.RZ; this.v = 0; this.bute = false;
    this.prec.x = tr.pos.x; this.prec.z = tr.pos.z; this.prec.h = tr.h; this.prec.ok = true;
    this.sync(0);
  }
  // dételée : elle reste où elle est, béquille baissée ; elle redevient une boîte du décor
  deteler() {
    const tr = this.tr;
    if (!tr) return;
    tr.T = this.T0; tr.remorque = null; this.tr = null; this.v = 0;
    this.bequilleK = 1; this.goupilleK = 0;
    this.poserBoite();
  }
  // Chaque image, après le véhicule (main.js ; aussi pendant les gestes : la remorque suit le tracteur qui roule tout
  // seul). bloquer : elle bute contre le décor (faux quand un geste mène le tracteur) ; voitures : celles qui
  // roulent, le car (main.js : AUTOS ; elles comptent aussi).
  maj(dt, bloquer = true, voitures = null) {
    const tr = this.tr;
    // (le tracteur posé ailleurs d'un coup, une nuit, un fondu : elle s'y aligne ; avant, elle butait en travers du décor et
    // le ramenait d'où il venait)
    if (tr && this.prec.ok && Math.abs(tr.pos.x - this.prec.x) + Math.abs(tr.pos.z - this.prec.z) > 3) this.aligner();
    if (tr) {
      const fx = Math.sin(tr.h), fz = Math.cos(tr.h), hx = tr.pos.x + fx * ATT_Z, hz = tr.pos.z + fz * ATT_Z;
      // le cap de la remorque : vers le point d'attelage ; pas de portefeuille (angle borné avec le tracteur)
      let h = Math.atan2(hx - this.pos.x, hz - this.pos.z);
      const da = angle(h - tr.h);
      if (Math.abs(da) > MAXI) h = tr.h + Math.sign(da) * MAXI;
      const nx = hx - Math.sin(h) * REMORQUE.RZ, nz = hz - Math.cos(h) * REMORQUE.RZ;
      // (26/12/2026 : ce qui est déjà dans le plateau, une voiture arrêtée contre lui, une boîte revenue sous lui, ne
      // l'arrête pas tant qu'il n'en est pas sorti : sinon plus aucun mouvement n'était permis, ni en avant ni en arrière)
      if (bloquer && this.prec.ok && this.heurte(nx, nz, h, voitures) && (this.relever(voitures), this.heurte(nx, nz, h, voitures, DEDANS))) {
        // elle bute : le tracteur revient où il était (on ne la traîne pas dans le mur)
        const P = this.prec, av = Math.abs(tr.v);
        tr.pos.x = P.x; tr.pos.z = P.z; tr.h = P.h;
        if (av > 2.2) tr.chocVu = Math.max(tr.chocVu, Math.min(1, av / 9));
        tr.v = 0; tr.vT = 0; tr.lacet = 0; tr.sync(0, 0);
        this.bute = true; this.v = 0;
      } else {
        const d = (nx - this.pos.x) * Math.sin(h) + (nz - this.pos.z) * Math.cos(h);
        this.v = dt > 0 ? d / dt : 0;
        this.pos.x = nx; this.pos.z = nz; this.h = h; this.bute = false;
      }
      this.prec.x = tr.pos.x; this.prec.z = tr.pos.z; this.prec.h = tr.h; this.prec.ok = true;
    } else {
      const u = this.vu;
      if (u[0] === this.bequilleK && u[1] === this.goupilleK && u[2] === this.ridelleK[0] && u[3] === this.ridelleK[1]) return;
      u[0] = this.bequilleK; u[1] = this.goupilleK; u[2] = this.ridelleK[0]; u[3] = this.ridelleK[1];
    }
    this.sync(dt);
  }
  // la remorque alignée derrière un tracteur posé en (x, z, h) : touche-t-elle quelque chose (pilote.js : Secours) ?
  genee(x, z, h, voitures) { const k = ATT_Z - REMORQUE.RZ; return !!this.heurte(x + Math.sin(h) * k, z + Math.cos(h) * k, h, voitures); }
  // ce que le plateau, là où il est, recouvre déjà (dans DEDANS)
  relever(voitures) {
    DEDANS.clear();
    for (let n = 0, o; n < 8 && (o = this.heurte(this.pos.x, this.pos.z, this.h, voitures, DEDANS)); n++) DEDANS.add(o);
  }
  // Attelée, a-t-elle la place de reculer d'un mètre derrière le tracteur tr (la conduite assistée : pilote.js) ? Le
  // tracteur recule droit, la remorque pivote sur son anneau comme dans maj.
  peutReculer(voitures, d = 1) {
    const tr = this.tr, k = ATT_Z - d, hx = tr.pos.x + Math.sin(tr.h) * k, hz = tr.pos.z + Math.cos(tr.h) * k;
    let h = Math.atan2(hx - this.pos.x, hz - this.pos.z);
    const da = angle(h - tr.h);
    if (Math.abs(da) > MAXI) h = tr.h + Math.sign(da) * MAXI;
    this.relever(voitures);
    return !this.heurte(hx - Math.sin(h) * REMORQUE.RZ, hz - Math.cos(h) * REMORQUE.RZ, h, voitures, DEDANS);
  }
  // La remorque, à la place (x, z, h), entrerait-elle dans le décor (son plateau, un rectangle, contre chaque boîte proche,
  // même un poteau fin), un autre véhicule du joueur ou une voiture (leurs cercles) ? De BOUGE près.
  // Rend ce qu'elle toucherait, ou null ; sauf : ce qui ne compte pas (un ensemble).
  heurte(x, z, h, voitures, sauf = null) {
    const { Z0, Z1, W } = REMORQUE, co = Math.cos(h), si = Math.sin(h), zc = (Z0 + Z1) / 2;
    const cx = x + si * zc, cz = z + co * zc, hw = W / 2 - BOUGE, hd = (Z1 - Z0) / 2 - BOUGE;
    const col = this.col, CASE = 8, e = hw * Math.abs(co) + hd * Math.abs(si), f = hw * Math.abs(si) + hd * Math.abs(co);
    if (cz > 220) for (let k = 0; k < 4; k++) { const u = k & 1 ? hw : -hw, w = k & 2 ? hd : -hd; if (!permis(cx + u * co + w * si, cz - u * si + w * co)) return true; } // (la Loire : pas plus loin que de l'eau aux genoux, relief.js)
    col.vu++;
    for (let ix = Math.floor((cx - e) / CASE); ix <= Math.floor((cx + e) / CASE); ix++) for (let iz = Math.floor((cz - f) / CASE); iz <= Math.floor((cz + f) / CASE); iz++) {
      const l = col.cases.get(col.cle(ix, iz));
      if (!l) continue;
      for (let i = 0; i < l.length; i++) {
        const b = l[i];
        if (b.vu === col.vu || b.fantome || this.y >= b.sous || this.y < b.sur || (sauf && sauf.has(b))) continue; // (sous, sur : à son étage, au-dessus du tunnel de la Garenne)
        b.vu = col.vu;
        const o = b.o;
        if (o ? recouvre(cx, cz, hw, hd, co, si, o.cx, o.cz, o.hw, o.hd, o.co, o.si)
          : recouvre(cx, cz, hw, hd, co, si, (b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2, (b.x1 - b.x0) / 2, (b.z1 - b.z0) / 2, 1, 0)) return b;
      }
    }
    const dansRect = (px, pz, r) => {
      const dx = px - cx, dz = pz - cz, lx = dx * co - dz * si, lz = dx * si + dz * co;
      const ex = Math.max(0, Math.abs(lx) - hw), ez = Math.max(0, Math.abs(lz) - hd);
      return ex * ex + ez * ez < r * r;
    };
    if (this.tr) for (const a of this.tr.autres) {
      if (sauf && sauf.has(a)) continue;
      const ax = Math.sin(a.h), az = Math.cos(a.h);
      for (const ao of a.d.off) if (dansRect(a.pos.x + ax * ao, a.pos.z + az * ao, a.d.r)) return a;
    }
    if (voitures) for (let j = 0; j < voitures.length; j++) {
      const vo = voitures[j];
      if (sauf && sauf.has(vo)) continue;
      // (les voitures et les cars seulement : un cycliste, un passant s'écartent ; d'un autre étage, ou au bout du monde, non)
      if (vo.velo || (vo.zVoie === undefined && vo.C === undefined) || vo.x > 1e5 || Math.abs((vo.y || 0) - this.y) > 3) continue;
      const ax = vo.ax ?? vo.sens, az = vo.az ?? 0, e = vo.demiCar ? 4.3 : 1.1, r = vo.demiCar ? 1.3 : 0.95;
      for (let k = -1; k <= 1; k++) if ((k || vo.demiCar) && dansRect(vo.x + k * e * ax, vo.z + k * e * az, r)) return vo;
    }
    return null;
  }
  // un personnage (cercle p, r) repoussé hors de la remorque attelée (posée, c'est sa boîte du décor qui l'arrête)
  pousser(p, r) {
    const dx = p.x - this.pos.x, dz = p.z - this.pos.z, lim = 3.5 + r; // (le plateau tient dans un carré de 3,5 m autour du tandem)
    if (!this.tr || dx > lim || dx < -lim || dz > lim || dz < -lim) return false;
    const { Z0, Z1, W } = REMORQUE, c = Math.cos(this.h), s = Math.sin(this.h);
    let lx = dx * c - dz * s, lz = dx * s + dz * c;
    const qx = borne(lx, -W / 2, W / 2), qz = borne(lz, Z0, Z1), ex = lx - qx, ez = lz - qz, d2 = ex * ex + ez * ez;
    if (d2 >= r * r) return false;
    if (d2 > 1e-9) { const d = Math.sqrt(d2), k = (r - d) / d; lx += ex * k; lz += ez * k; }
    else if (W / 2 - Math.abs(lx) < Math.min(lz - Z0, Z1 - lz)) lx = Math.sign(lx || 1) * (W / 2 + r);
    else lz = lz - Z0 < Z1 - lz ? Z0 - r : Z1 + r;
    p.x = this.pos.x + lx * c + lz * s; p.z = this.pos.z - lx * s + lz * c;
    return true;
  }
  // Le point où l'on prend un échantillon, à pied : le dessus du palox de l'arrière, au bord du côté le plus proche de
  // (px, pz) ; debout : où se tenir, au sol à côté de la remorque, tourné vers elle. Rempli dans out (par défaut, le même
  // objet à chaque appel : main.js le demande à chaque image pour placer l'étiquette).
  pointEchantillon(px, pz, out = PE) {
    const { W, PZ, BY } = REMORQUE, gx = Math.cos(this.h), gz = -Math.sin(this.h);
    const s = (px - this.pos.x) * gx + (pz - this.pos.z) * gz >= 0 ? 1 : -1, z = PZ[0], d = out.debout;
    this.versMonde(s * 0.42, BY + 0.69, z, out);
    this.versMonde(s * (W / 2 + 0.55), 0, z, V1); d.x = V1.x; d.z = V1.z; d.h = Math.atan2(-s * gx, -s * gz);
    out.cap = this.h; // (le cap de la remorque)
    return out;
  }
  // Posée sur le relief : le tandem au sol ; attelée, l'avant tenu par l'attelage du tracteur ; posée, par la béquille.
  // Les roues tournent, la béquille, la goupille et les ridelles suivent leur état.
  sync(dt) {
    const R = this.r, { RZ, RY } = REMORQUE, h = this.h, c = Math.cos(h), s = Math.sin(h), x = this.pos.x, z = this.pos.z;
    const yG = sol(x + VOIE * c, z - VOIE * s, this.y), yD = sol(x - VOIE * c, z + VOIE * s, this.y); // (à son étage : relief.js)
    this.y = (yG + yD) / 2;
    let yAv;
    if (this.tr) {
      // la hauteur de l'attelage du tracteur (son groupe, sans la caisse)
      const g = this.tr.m.groupe; g.updateMatrix();
      yAv = V1.copy(this.tr.m.attelage || V2.set(0, RY, ATT_Z)).applyMatrix4(g.matrix).y;
    } else yAv = sol(x + s * 4.15, z + c * 4.15, this.y) + RY;
    const tg = Math.atan2(this.y + RY - yAv, RZ), rl = Math.atan2(yG - yD, 2 * VOIE);
    const k = dt > 0 ? 1 - Math.exp(-dt * 12) : 1;
    this.tg += (tg - this.tg) * k; this.rl += (rl - this.rl) * k;
    R.groupe.position.set(x, this.y, z); R.groupe.rotation.set(this.tg, h, this.rl);
    this.rot += this.v * dt / RR;
    for (const m of R.roues) m.rotation.x = this.rot;
    R.bequille.rotation.x = (1 - this.bequilleK) * Math.PI / 2;
    R.goupille.position.y = RY + 0.2 - 0.2 * this.goupilleK;
    for (let i = 0; i < 2; i++) R.ridelles[i].rotation.z = -R.ridelles[i].userData.s * this.ridelleK[i] * Math.PI;
    // feux stop : ceux du tracteur
    if (R.feux.stop) { const on = !!(this.tr && this.tr.m.feux && this.tr.m.feux.stop && this.tr.m.feux.stop.visible); if (R.feux.stop.visible !== on) R.feux.stop.visible = on; }
  }
  // les palox remis sur la remorque (une partie qui repart de zéro ; ou, la nuit, rechargés à l'imprimerie)
  recharger() {
    for (let k = 0; k < 6; k++) montrerPalox(this.r, k, true);
    montrerCharge(this.r.materiel, false);
    this.ridelleK[0] = this.ridelleK[1] = 0;
  }
  // vide (rangée sous le hangar, hors de la mission 3 ; ni palox ni matériel du comité des fêtes)
  vider() {
    for (let k = 0; k < 6; k++) montrerPalox(this.r, k, false);
    montrerCharge(this.r.materiel, false);
    this.ridelleK[0] = this.ridelleK[1] = 0;
  }
}

/* ---------------------------------------------------------------- atteler, dételer (gestes.js)
   G : les gestes du joueur ; v : le véhicule du joueur (le tracteur : { p, m, genre }) ; att : l'Attelage ;
   o : { couper() : le moteur coupé (main.js), sorti(), installe() : comme pour descendre et monter }. */
// le point d'attelage du tracteur tr, au sol (monde)
function attelageDe(tr, out) { out.x = tr.pos.x + Math.sin(tr.h) * ATT_Z; out.z = tr.pos.z + Math.cos(tr.h) * ATT_Z; return out; }
const PA = { x: 0, z: 0 }, PB = { x: 0, z: 0 };
// Assez près et assez aligné pour atteler : le tracteur presque arrêté, tourné comme la remorque (à 40° près), son
// attelage devant l'anneau (de 0 à 12 m), pas trop de côté (à 6 m près, et moins quand il est tout près)
export function peutAtteler(tr, att) {
  if (!tr || att.tr || Math.abs(tr.v) > 1.2 || !tr.m.attelage) return false;
  if (Math.cos(angle(tr.h - att.h)) < 0.77) return false;
  att.anneau(PA); attelageDe(tr, PB);
  const fx = Math.sin(att.h), fz = Math.cos(att.h), dx = PB.x - PA.x, dz = PB.z - PA.z;
  const lon = dx * fx + dz * fz, lat = Math.abs(dx * fz - dz * fx);
  return lon > -0.4 && lon < 12 && lat < Math.min(6, 1.2 + Math.max(0, lon) * 0.85);
}
// Un chemin [x, z] lissé (Bézier) d'une pose (x0, z0, cap h0) à une autre (x3, z3, h3), parcouru en marche avant, ou en
// marche arrière (recul : le véhicule regarde à l'opposé du sens de la marche) ; n points
export function chemin(x0, z0, h0, x3, z3, h3, recul, n = 28) {
  const s = recul ? -1 : 1, d = Math.hypot(x3 - x0, z3 - z0), c = Math.max(0.5, d * 0.42);
  const x1 = x0 + s * Math.sin(h0) * c, z1 = z0 + s * Math.cos(h0) * c, x2 = x3 - s * Math.sin(h3) * c, z2 = z3 - s * Math.cos(h3) * c, pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = (1 - t) ** 3, b = 3 * (1 - t) ** 2 * t, e = 3 * (1 - t) * t * t, f = t ** 3;
    pts.push([a * x0 + b * x1 + e * x2 + f * x3, a * z0 + b * z1 + e * z2 + f * z3]);
  }
  return pts;
}
// un chemin en marche avant par une suite de poses [x, z, cap] (une courbe de l'une à l'autre)
export function parPoses(P) { const pts = [[P[0][0], P[0][1]]]; for (let i = 1; i < P.length; i++) pts.push(...chemin(...P[i - 1], ...P[i], false, 18).slice(1)); return pts; }
const longueur = pts => { let l = 0; for (let i = 1; i < pts.length; i++) l += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return l; };
// une poignée invisible que les mains vont prendre (anim.js : porte), une par personnage
function poignee(G) {
  const m = G.j.m;
  if (!m.poignee) { m.poignee = new THREE.Group(); m.poignee.userData.demi = 0.06; m.groupe.add(m.poignee); }
  return m.poignee;
}
// se tenir à côté du timon (côté gauche de la remorque : celui du marchepied du tracteur), à la hauteur z (repère de la
// remorque), tourné vers lui
function aCoteDuTimon(G, att, z) {
  const P = { x: 0, y: 0, z: 0 };
  return G.allerA(() => att.versMonde(0.58, 0, z, P), () => att.h - Math.PI / 2);
}
// les mains sur un point du repère de la remorque, le temps d'une étape : on s'accroupit d'autant qu'il est bas
export function mains(G, att, x, y, z, duree, maj, fin) {
  const W = new THREE.Vector3();
  return {
    duree,
    debut: () => { const p = poignee(G); G.j.porte = p; },
    maj: (dt, t, u) => {
      const p = poignee(G); att.versMonde(x, y, z, W); G.local(W, p.position);
      maj(u);
      G.immobile(dt, t);
      if (u >= 1 && G.j.porte === p) { G.j.porte = null; fin?.(); }
    },
  };
}
// Atteler : le tracteur, arrêté devant le timon, recule tout seul jusqu'à l'anneau ; on descend, on lève la béquille, on
// met la goupille ; la remorque est attelée ; on remonte
export function etapesAtteler(G, v, att, o) {
  const tr = v.p, A = att.anneau({ x: 0, z: 0 }), h = att.h;
  const x3 = A.x - Math.sin(h) * ATT_Z, z3 = A.z - Math.cos(h) * ATT_Z; // le tracteur, son attelage sur l'anneau
  const pts = chemin(tr.pos.x, tr.pos.z, tr.h, x3, z3, h, true), d = longueur(pts);
  return [
    G.rouler(v, pts, 1.2 + d / 1.25, true), { action: o.couper },
    ...G.etapesDescendre(v, o.sorti),
    ...aCoteDuTimon(G, att, 4.05),
    mains(G, att, 0.17, 0.68, 4.32, 1.3, u => { att.bequilleK = 1 - lisse((u - 0.15) / 0.75); }),
    ...aCoteDuTimon(G, att, 4.85),
    mains(G, att, 0, REMORQUE.RY + 0.2, REMORQUE.RZ, 0.9, u => { att.goupilleK = lisse((u - 0.3) / 0.5); }, () => att.atteler(tr)),
    ...G.etapesMonter(v, o.installe),
  ];
}
// Atteler avec de l'aide (mission 3 : le salarié au domaine, Julien à l'imprimerie ; Teddy, 25/11/2026 : « l'employé
// m'aide à attacher la remorque ») : on reste au volant ; le tracteur fait d'abord, s'il le faut, sa manœuvre
// (o.manoeuvre : un chemin [x, z] en marche avant), puis recule tout seul jusqu'à l'anneau ; celui qui aide (GA : ses
// gestes ; o.lancer(etapes) : les lui fait jouer, et dit quand c'est fini) va au timon, lève la béquille, met la goupille,
// et s'écarte. o.couper : le moteur coupé ; o.cadre(a, b) : la caméra cadre l'attelage, du côté de celui qui aide.
export function etapesAttelerAide(G, v, att, GA, o) {
  const tr = v.p, h = att.h, A = { x: 0, z: 0 }, P = { x: 0, y: 0, z: 0 };
  att.anneau(A);
  const x3 = A.x - Math.sin(h) * ATT_Z, z3 = A.z - Math.cos(h) * ATT_Z; // le tracteur, son attelage sur l'anneau
  const e = [];
  if (o.manoeuvre) e.push(G.rouler(v, o.manoeuvre, 1.4 + longueur(o.manoeuvre) / 2.0, false));
  // le recul, calculé une fois la manœuvre faite (le tracteur est là où elle l'a mené)
  const recul = { duree: 1, r: null, debut: () => {
    const pts = chemin(tr.pos.x, tr.pos.z, tr.h, x3, z3, h, true);
    recul.r = G.rouler(v, pts, 1.3 + longueur(pts) / 1.2, true); recul.duree = recul.r.duree; recul.r.debut();
  }, maj: (...a) => recul.r.maj(...a) };
  let fait = false;
  e.push(recul, { action: () => {
    o.couper();
    o.cadre?.(att.versMonde(0.58, 0, 4.4, P), A);
    o.lancer([
      ...aCoteDuTimon(GA, att, 4.05),
      mains(GA, att, 0.17, 0.68, 4.32, 1.3, u => { att.bequilleK = 1 - lisse((u - 0.15) / 0.75); }),
      ...aCoteDuTimon(GA, att, 4.85),
      mains(GA, att, 0, REMORQUE.RY + 0.2, REMORQUE.RZ, 0.9, u => { att.goupilleK = lisse((u - 0.3) / 0.5); }, () => att.atteler(tr)),
      // il s'écarte, sur le côté de la remorque, et fait signe que c'est bon
      ...GA.allerA(() => att.versMonde(2.1, 0, 2.6, P), () => att.h + Math.PI / 2 + 0.6),
      { action: () => { GA.j.saluer(); } },
      { duree: 0.9, maj: (dt, t) => GA.immobile(dt, t) },
    ], () => { fait = true; });
  } }, { maj: (dt, t) => { G.immobile(dt, t); return fait; } });
  return e;
}
// Dételer : (si depot { x, z, h } : le tracteur avance d'abord tout seul pour poser la remorque à cette place) ; on
// descend, on baisse la béquille, on ôte la goupille ; la remorque est dételée ; on remonte, le tracteur avance de
// quelques mètres
export function etapesDeteler(G, v, att, o) {
  const tr = v.p, e = [];
  if (o.depot) {
    // la place de la remorque encore devant (plus de 1,5 m) : le tracteur avance tout seul jusqu'à l'y poser, la fin
    // tout droit (elle s'aligne derrière) ; déjà là, ou dépassée : on la dételle où elle est
    const D = o.depot, fx = Math.sin(D.h), fz = Math.cos(D.h), ax = D.x + fx * REMORQUE.RZ, az = D.z + fz * REMORQUE.RZ;
    const x3 = ax - fx * ATT_Z, z3 = az - fz * ATT_Z, devant = (x3 - tr.pos.x) * Math.sin(tr.h) + (z3 - tr.pos.z) * Math.cos(tr.h);
    if (devant > 1.5) {
      const l = Math.min(7, devant - 0.5), x2 = x3 - fx * l, z2 = z3 - fz * l;
      const pts = devant - l > 1 ? chemin(tr.pos.x, tr.pos.z, tr.h, x2, z2, D.h, false) : [[tr.pos.x, tr.pos.z], [x2, z2]];
      for (let k = 1; k <= Math.round(l / 0.5); k++) pts.push([x2 + fx * k * 0.5, z2 + fz * k * 0.5]);
      e.push(G.rouler(v, pts, 1.5 + longueur(pts) / 1.6, false));
    }
  }
  e.push({ action: o.couper }, ...G.etapesDescendre(v, o.sorti), ...aCoteDuTimon(G, att, 4.05),
    mains(G, att, 0.17, 0.68, 4.32, 1.3, u => { att.bequilleK = lisse((u - 0.15) / 0.75); }),
    ...aCoteDuTimon(G, att, 4.85),
    mains(G, att, 0, REMORQUE.RY + 0.2, REMORQUE.RZ, 0.9, u => { att.goupilleK = 1 - lisse((u - 0.2) / 0.5); }, () => att.deteler()),
    ...G.etapesMonter(v, o.installe));
  // le tracteur avance de 6 m (ce chemin-là est calculé au moment d'avancer : le tracteur peut avoir bougé)
  let r = null;
  e.push({
    duree: 2.6,
    debut: () => {
      const pts = [];
      for (let k = 0; k <= 12; k++) pts.push([tr.pos.x + Math.sin(tr.h) * k * 0.5, tr.pos.z + Math.cos(tr.h) * k * 0.5]);
      r = G.rouler(v, pts, 2.6, false); r.debut();
    },
    maj: (dt, t, u, T) => r.maj(dt, t, u, T),
  });
  return e;
}

/* ---------------------------------------------------------------- le chariot élévateur
   Chariot à contrepoids, jaune : châssis, capot sous le siège, contrepoids arrondi et sa bouteille de gaz, protège-
   conducteur à quatre montants et toit à barreaux (phares de travail, gyrophare orange), planche de bord, colonne et
   volant ; le mât à deux étages (le second monte quand les fourches passent 1,2 m), ses vérins d'inclinaison et de
   levée, ses chaînes ; le tablier, son dosseret et deux fourches ; roues motrices à l'avant, directrices à l'arrière. */
export const CHARIOT = { FZ: 1.74, assise: 1.04, plancher: 0.74 }; // FZ : le milieu des fourches (repère du chariot)
export function chariot(couleur = '#e0b13a') {
  const groupe = new THREE.Group(), caisse = new THREE.Group(); groupe.add(caisse);
  const JAUNE = couleur, CONTRE = '#3a3c42', MAT_C = '#3b3d44', at = new Atelier(), L = [], j = g => peint(g, JAUNE);
  // châssis, capot, garde-boue ; le contrepoids, arrondi en haut, et la bouteille de gaz couchée dessus
  L.push(B(0.64, 0.34, 1.9, FONCE, 0, 0.34, -0.15));
  L.push(j(B(1.1, 0.16, 1.25, JAUNE, 0, 0.66, 0.05)), j(B(0.82, 0.26, 0.75, JAUNE, 0, 0.87, -0.42)));
  for (const s of [1, -1]) L.push(j(B(0.2, 0.06, 0.62, JAUNE, s * 0.45, 0.76, 0.6)));
  bloc(at, [[-0.56, 0.18, -1.2], [0.56, 0.18, -1.2], [0.56, 0.18, -0.72], [-0.56, 0.18, -0.72], [-0.5, 1.02, -1.14], [0.5, 1.02, -1.14], [0.5, 1.02, -0.72], [-0.5, 1.02, -0.72]], CONTRE, T.carrosserie);
  L.push(peint(B(1.0, 0.06, 0.4, JAUNE, 0, 1.04, -0.93), JAUNE));
  L.push(C(0.15, 0.15, 0.72, 10, '#5f86a8', 0, 1.22, -0.98, 'x'), C(0.035, 0.035, 0.06, 6, '#9a9da3', 0.38, 1.22, -0.98, 'x'), B(0.06, 0.2, 0.06, FONCE, -0.3, 1.12, -0.98), B(0.06, 0.2, 0.06, FONCE, 0.3, 1.12, -0.98));
  for (const s of [1, -1]) L.push(B(0.1, 0.07, 0.02, '#9a1820', s * 0.42, 0.88, -1.205), B(0.06, 0.07, 0.02, '#d07a22', s * 0.3, 0.88, -1.205));
  L.push(B(0.14, 0.1, 0.12, FONCE, 0, 0.32, -1.24)); // l'attelage arrière
  // le plancher, la planche de bord (deux cadrans) et la colonne de direction ; le siège, son dossier, ses accoudoirs
  L.push(B(0.72, 0.03, 0.42, '#3a3c42', 0, 0.74, 0.32), j(B(0.86, 0.32, 0.16, JAUNE, 0, 0.92, 0.62)));
  for (const x of [-0.12, 0.12]) at.poly(Array.from({ length: 8 }, (_, i) => [x + Math.cos(i / 8 * TAU) * 0.045, 1.0 + Math.sin(i / 8 * TAU) * 0.045, 0.538]), '#e8e4dc', 0, [0, 0, -1]);
  barre(at, [0, 0.96, 0.52], [0, 1.31, 0.17], 0.03, NOIR, 0);
  L.push(B(0.46, 0.09, 0.42, NOIR, 0, CHARIOT.assise - 0.045, -0.4));
  bloc(at, [[-0.23, 1.02, -0.6], [0.23, 1.02, -0.6], [0.23, 1.02, -0.68], [-0.23, 1.02, -0.68], [-0.21, 1.5, -0.66], [0.21, 1.5, -0.66], [0.21, 1.5, -0.74], [-0.21, 1.5, -0.74]], NOIR, 0);
  for (const s of [1, -1]) L.push(B(0.05, 0.05, 0.3, NOIR, s * 0.27, 1.18, -0.42));
  // le protège-conducteur : deux montants avant penchés, deux arrière, le cadre du toit, ses barreaux ; phares de travail
  for (const s of [1, -1]) {
    barre(at, [s * 0.48, 0.82, 0.6], [s * 0.46, 2.08, 0.42], 0.035, FONCE, 0);
    barre(at, [s * 0.48, 1.0, -0.88], [s * 0.46, 2.08, -0.9], 0.035, FONCE, 0);
    L.push(B(0.06, 0.06, 1.38, FONCE, s * 0.46, 2.1, -0.24), B(0.12, 0.1, 0.1, NOIR, s * 0.46, 2.0, 0.5), B(0.09, 0.07, 0.01, '#f4efe2', s * 0.46, 2.0, 0.556));
  }
  for (const z of [0.42, -0.9]) L.push(B(0.98, 0.06, 0.06, FONCE, 0, 2.1, z));
  for (let i = 0; i < 6; i++) L.push(B(0.035, 0.035, 1.3, FONCE, -0.36 + i * 0.144, 2.12, -0.24));
  // le mât extérieur (deux montants, deux traverses), les vérins d'inclinaison, le vérin de levée
  for (const s of [1, -1]) {
    L.push(B(0.075, 2.12, 0.13, MAT_C, s * 0.31, 1.13, 0.98));
    barre(at, [s * 0.4, 0.62, 0.62], [s * 0.33, 1.05, 0.93], 0.03, '#8a9098', T.carrosserie);
  }
  for (const y of [0.2, 2.15]) L.push(B(0.7, 0.08, 0.08, MAT_C, 0, y, 0.98));
  L.push(C(0.05, 0.05, 1.7, 8, '#8a9098', 0, 0.95, 0.92));
  const corps = fixe(new THREE.Mesh(compacter(fusion([...at.geos(), ...L])), MAT)); corps.castShadow = true; corps.receiveShadow = true; caisse.add(corps);
  // le mât intérieur : il monte avec les fourches au-delà de 1,2 m ; les chaînes
  const mat2 = new THREE.Group(); caisse.add(mat2);
  mat2.add(fixe(new THREE.Mesh(compacter(fusion([B(0.06, 2.0, 0.09, '#4a4c54', 0.235, 1.12, 1.03), B(0.06, 2.0, 0.09, '#4a4c54', -0.235, 1.12, 1.03), B(0.56, 0.07, 0.07, '#4a4c54', 0, 2.1, 1.03),
    C(0.06, 0.06, 0.12, 8, FONCE, 0, 2.1, 1.0, 'x'), B(0.025, 1.6, 0.02, '#26272b', 0.08, 1.3, 1.07), B(0.025, 1.6, 0.02, '#26272b', -0.08, 1.3, 1.07)])), MAT)));
  // le tablier : origine au-dessus des fourches (leur dessus, à la hauteur de levée), dosseret, deux fourches
  const tablier = new THREE.Group(); tablier.position.set(0, 0.08, 1.08); caisse.add(tablier);
  const T2 = [B(0.92, 0.36, 0.06, GRIS, 0, 0.27, -0.01)];
  for (const y of [0.62, 0.88, 1.12]) T2.push(B(0.92, 0.04, 0.04, FONCE, 0, y, -0.01));
  for (const x of [-0.44, -0.15, 0.15, 0.44]) T2.push(B(0.04, 0.72, 0.04, FONCE, x, 0.8, -0.01));
  for (const s of [1, -1]) T2.push(B(0.1, 0.56, 0.045, NOIR, s * 0.3, 0.255, 0.04), B(0.1, 0.045, 1.16, NOIR, s * 0.3, -0.0225, 0.62), B(0.1, 0.02, 0.06, NOIR, s * 0.3, -0.035, 1.2));
  tablier.add(fixe(new THREE.Mesh(compacter(fusion(T2)), MAT)));
  tablier.children[0].castShadow = true;
  // volant (il tourne), roues motrices à l'avant, directrices à l'arrière (sur leurs pivots)
  const support = new THREE.Group(); support.position.set(0, 1.33, 0.15); support.rotation.x = -0.8; caisse.add(fixe(support));
  const volant = new THREE.Mesh(compacter(fusion([teinter(new THREE.TorusGeometry(0.16, 0.018, 4, 12).rotateX(Math.PI / 2), '#1f1f23'), B(0.3, 0.02, 0.035, '#2a2a2e'), C(0.035, 0.035, 0.04, 8, JAUNE, 0, 0.01, 0), C(0.018, 0.018, 0.07, 6, '#2a2a2e', 0.12, 0.04, 0)])), MAT);
  support.add(volant);
  // (des bandages pleins sur des jantes d'acier en deux parties, peintes : le style 'tole' des roues)
  const rouesAv = [new THREE.Mesh(paire(roue(0.3, 0.22, 12, 1, true, '#c9ccd1', 'tole'), roue(0.3, 0.22, 12, -1, true, '#c9ccd1', 'tole'), 0.43), MAT)];
  rouesAv[0].position.set(0, 0.3, 0.62); rouesAv[0].castShadow = true; groupe.add(rouesAv[0]);
  const pivots = [1, -1].map(s => { const g = new THREE.Group(); g.position.set(s * 0.38, 0.22, -0.72); groupe.add(g); return g; });
  const rouesAr = pivots.map((g, i) => { const m = new THREE.Mesh(roue(0.22, 0.17, 10, i ? -1 : 1, true, '#c9ccd1', 'tole'), MAT); g.add(m); return m; });
  const gyro = gyrophare(caisse, 0, 2.2, -0.78);
  return {
    groupe, caisse, corps, mat2, tablier, volant, rouesAv, rouesAr, pivots, gyro,
    siege: new THREE.Vector3(0, CHARIOT.plancher - 0.62, -0.4),
    poste: { assise: CHARIOT.assise, plancher: CHARIOT.plancher, volant: new THREE.Vector3(0, 1.33, 0.15), rayon: 0.16, inclinaison: -0.8 },
  };
}
// Le transpalette du domaine (Teddy, 25/11/2026 : « un transpalette », rangé dans le hangar ; Marc s'en sert à la fin de
// la mission 3 pour rentrer les palox au chai) : un gerbeur électrique à plateforme, pour lever les palox du plateau de la
// remorque (1,06 m) : le bloc moteur et la batterie, le mât et son mât intérieur, le tablier et ses deux fourches (mêmes
// cotes que le chariot élévateur : FZ), les longerons et leurs galets sous les fourches, la plateforme où l'on se tient
// debout, ses gardes, le timon et sa poignée ; la roue motrice braque. Même interface que le chariot (Dechargement).
// Où se tient celui qui le conduit, et où vont ses mains sur la poignée (repère du transpalette ; repère du personnage).
export const TRANSPALETTE = { pied: new THREE.Vector3(0, 0, -0.52), mains: { d: [-0.17, 1.08, 0.3], g: [0.17, 1.08, 0.3] } };
export function transpalette() {
  const groupe = new THREE.Group(), caisse = new THREE.Group(); groupe.add(caisse);
  const OR = '#d9662a', MAT_C = '#3b3d44', at = new Atelier(), L = [];
  // le bloc moteur et la batterie, son capot, le tableau (clé, voyants), le bouton d'arrêt d'urgence
  L.push(peint(B(0.84, 1.02, 0.98, OR, 0, 0.66, 0.38), OR), B(0.86, 0.05, 1.0, FONCE, 0, 1.19, 0.38), B(0.86, 0.12, 1.0, FONCE, 0, 0.18, 0.38));
  L.push(B(0.36, 0.12, 0.2, '#2b2b30', 0, 1.25, -0.02), B(0.05, 0.03, 0.02, '#3ddc84', -0.08, 1.29, -0.12), C(0.035, 0.035, 0.05, 8, '#c0392b', 0.1, 1.3, -0.04));
  // la plateforme et ses deux gardes ; le timon (son bras, la poignée et ses deux poignées tournantes)
  L.push(B(0.64, 0.05, 0.5, '#2b2b30', 0, 0.12, -0.42), B(0.6, 0.012, 0.44, '#55585e', 0, 0.147, -0.42));
  for (const s of [1, -1]) { barre(at, [s * 0.38, 0.15, -0.2], [s * 0.38, 0.98, -0.2], 0.025, FONCE, 0); barre(at, [s * 0.38, 0.98, -0.2], [s * 0.38, 0.98, -0.7], 0.025, FONCE, 0); }
  barre(at, [0, 0.95, -0.12], [0, 1.08, -0.24], 0.035, NOIR, 0);
  L.push(B(0.46, 0.06, 0.07, NOIR, 0, 1.08, -0.25));
  for (const s of [1, -1]) L.push(C(0.032, 0.032, 0.1, 8, '#26272b', s * 0.2, 1.08, -0.25, 'x'));
  // le mât (deux montants, deux traverses, le vérin) ; les longerons sous les fourches et leurs galets
  for (const s of [1, -1]) L.push(B(0.075, 2.06, 0.12, MAT_C, s * 0.31, 1.13, 0.94));
  for (const y of [0.22, 2.13]) L.push(B(0.7, 0.08, 0.08, MAT_C, 0, y, 0.94));
  L.push(C(0.045, 0.045, 1.6, 8, '#8a9098', 0, 0.98, 0.88));
  for (const s of [1, -1]) L.push(B(0.13, 0.1, 1.32, FONCE, s * 0.47, 0.09, 1.55));
  const corps = fixe(new THREE.Mesh(compacter(fusion([...at.geos(), ...L])), MAT)); corps.castShadow = true; corps.receiveShadow = true; caisse.add(corps);
  // le mât intérieur
  const mat2 = new THREE.Group(); caisse.add(mat2);
  mat2.add(fixe(new THREE.Mesh(compacter(fusion([B(0.06, 1.95, 0.09, '#4a4c54', 0.235, 1.1, 0.99), B(0.06, 1.95, 0.09, '#4a4c54', -0.235, 1.1, 0.99), B(0.56, 0.07, 0.07, '#4a4c54', 0, 2.06, 0.99),
    B(0.025, 1.5, 0.02, '#26272b', 0.08, 1.25, 1.03), B(0.025, 1.5, 0.02, '#26272b', -0.08, 1.25, 1.03)])), MAT)));
  // le tablier : son dosseret, deux fourches (le palox posé : mêmes cotes que le chariot)
  const tablier = new THREE.Group(); tablier.position.set(0, 0.08, 1.08); caisse.add(tablier);
  const T2 = [B(0.8, 0.34, 0.06, GRIS, 0, 0.25, -0.01)];
  for (const x of [-0.38, 0, 0.38]) T2.push(B(0.04, 0.56, 0.04, FONCE, x, 0.6, -0.01));
  T2.push(B(0.8, 0.04, 0.04, FONCE, 0, 0.88, -0.01));
  for (const s of [1, -1]) T2.push(B(0.1, 0.45, 0.045, NOIR, s * 0.3, 0.2, 0.04), B(0.1, 0.045, 1.16, NOIR, s * 0.3, -0.0225, 0.62), B(0.1, 0.02, 0.06, NOIR, s * 0.3, -0.035, 1.2));
  tablier.add(fixe(new THREE.Mesh(compacter(fusion(T2)), MAT)));
  tablier.children[0].castShadow = true;
  // la roue motrice (elle braque), les galets sous les longerons ; un gyrophare
  const pivot = new THREE.Group(); pivot.position.set(0, 0.13, 0.35); groupe.add(pivot);
  const motrice = new THREE.Mesh(roue(0.13, 0.1, 10, 1, true, '#c9ccd1'), MAT); pivot.add(motrice);
  const galets = new THREE.Mesh(paire(roue(0.07, 0.08, 8, 1, false, '#c9ccd1'), roue(0.07, 0.08, 8, -1, false, '#c9ccd1'), 0.47), MAT);
  galets.position.set(0, 0.07, 2.12); groupe.add(galets);
  const gyro = gyrophare(caisse, 0.3, 1.24, 0.8);
  return { groupe, caisse, corps, mat2, tablier, volant: new THREE.Object3D(), rouesAv: [galets], rouesAr: [motrice], pivots: [pivot], gyro };
}
// la hauteur des fourches (le dessus des lames, au-dessus du sol) ; le mât intérieur suit au-delà de 1,2 m
function lever(ch, y) {
  ch.tablier.position.y = y;
  ch.mat2.position.y = Math.max(0, y - 1.2);
}
// L'étiqueteur s'assoit au volant du chariot (p : un Pieton), ou en descend, à côté, du côté gauche
export function asseoir(p, ch) {
  ch.caisse.add(p.m.groupe); p.m.groupe.position.copy(ch.siege); p.m.groupe.rotation.set(0, 0, 0);
  p.assis = true; p.poste = ch.poste; p.volant = 0; p.porte = null; p.v = 0; p.transition = null; p.salut = false; p.regard = null;
  p.pos.set(ch.groupe.position.x, 0, ch.groupe.position.z);
}
// (cote : -1, du côté droit)
export function descendre(p, ch, scene, cote = 1) {
  const g = ch.groupe, h = g.rotation.y;
  scene.add(p.m.groupe);
  p.assis = false; p.poste = null; p.volant = undefined;
  p.placer(g.position.x + Math.cos(h) * cote, g.position.z - Math.sin(h) * cote, h + cote * Math.PI / 2);
}
// Monter sur le chariot et en descendre comme sur un vrai (Teddy, 29/11/2026 : l'agent municipal montait et descendait
// d'un coup), étape par étape (gestes.js : G, les gestes de celui qui conduit). Monter : debout à côté, tourné vers lui, un
// pied sur le marchepied, on se hisse sur le plancher, puis on se tourne et l'on s'assoit, les mains au volant à la fin ;
// assis (asseoir) dès le début, dans le repère du chariot, la pose debout mêlée à la pose au volant (anim.js :
// transition). Descendre : on se lève en se tournant vers son côté (cote : 1 la gauche, -1 la droite), on pose le pied sur
// le marchepied, on descend à côté (descendre). Le chariot ne bouge pas pendant ce temps.
const MARCHE = 0.42, BORD = 0.62; // (le marchepied : sa hauteur, sa distance au milieu du chariot)
export function etapesMonterChariot(G, ch) {
  const A = new THREE.Vector3(), M = new THREE.Vector3(), V = new THREE.Vector3();
  let r0 = 0;
  return [{
    duree: 1.5,
    debut: () => {
      const p = G.j, g = ch.groupe;
      g.updateMatrixWorld(true);
      A.set(p.pos.x, g.position.y, p.pos.z); ch.caisse.worldToLocal(A);
      r0 = angle(p.hv - g.rotation.y);
      M.set((Math.sign(A.x) || 1) * BORD, MARCHE, ch.siege.z);
      asseoir(p, ch); p.transition = 0; p.baisse = 0.25;
      p.m.groupe.position.copy(A); p.m.groupe.rotation.set(0, r0, 0);
    },
    maj: (dt, t, u) => {
      const p = G.j, m = p.m.groupe, k1 = lisse(borne(u / 0.5, 0, 1)), k2 = lisse(borne((u - 0.38) / 0.62, 0, 1));
      V.copy(A).lerp(M, k1); V.y += Math.sin(Math.PI * k1) * 0.12; V.lerp(ch.siege, k2);
      m.position.copy(V); m.rotation.set(0, r0 * (1 - k2), 0);
      p.transition = k2;
      p.sync(dt, t);
    },
  }];
}
export function etapesDescendreChariot(G, ch, scene, cote = 1) {
  const D = new THREE.Vector3(cote, 0, 0), M = new THREE.Vector3(cote * BORD, MARCHE, ch.siege.z), V = new THREE.Vector3(), r1 = cote * Math.PI / 2;
  return [{
    duree: 1.3,
    debut: () => { const p = G.j; p.transition = 1; p.baisse = 0.25; },
    maj: (dt, t, u) => {
      const p = G.j, m = p.m.groupe, k1 = lisse(borne(u / 0.6, 0, 1)), k2 = lisse(borne((u - 0.5) / 0.5, 0, 1));
      V.copy(ch.siege).lerp(M, k1).lerp(D, k2); V.y += Math.sin(Math.PI * k2) * 0.1;
      m.position.copy(V); m.rotation.set(0, r1 * k1, 0);
      p.transition = 1 - k1;
      p.sync(dt, t);
    },
  }, { action: () => { const p = G.j; descendre(p, ch, scene, cote); p.transition = null; p.baisse = undefined; } }];
}

/* ---------------------------------------------------------------- le déchargement
   Le chariot part de sa place, vient au flanc de la remorque dételée (le côté tourné vers le hangar), rabat sa ridelle,
   glisse ses fourches sous un palox, le soulève, recule, le porte bas jusque derrière la grande porte, y fait demi-tour
   en deux temps, avance fourches devant jusqu'à sa place, l'y pose (en rang, deux par deux l'un sur l'autre), recule,
   refait demi-tour et ressort ; six fois. Le palox suit
   les fourches (rattaché au tablier) ; posé, il devient une boîte du décor (au sol seulement). maj(dt, t) ; fini ;
   avancement (de 0 à 1) ; finir() : tout de suite à la fin (une partie reprise). Chemins calculés une fois, au départ.
   ch : chariot() ; att : la remorque, dételée ; L : { chariot : sa place { x, z, h }, stock : six places { x, y, z, h }
   (le milieu du palox au sol, h : le cap du chariot qui le pose) } ; conducteur : un Pieton assis au volant (asseoir),
   ou null ; col, scene ; vite : vitesse de la scène. */
const V3 = new THREE.Vector3();
// Une manœuvre de chariot (ou de transpalette) : des étapes jouées l'une après l'autre (route : le long d'un chemin, en
// marche avant ou arrière ; fourches : à une hauteur ; gyro ; et celles de chaque manœuvre : etape) ; le chariot posé à
// chaque image, son conducteur avec lui. P : sa pose de départ (x, z, h). Le déchargement des palox (mission 3) et le
// chariot de la mairie (mission 4) en sont deux.
export class Manoeuvre { // (aussi le cariste des Caves : souterrain-cariste.js)
  constructor(ch, P, conducteur, vite) {
    this.ch = ch; this.p = conducteur; this.vite = vite;
    this.x = P.x; this.z = P.z; this.h = P.h; this.y = 0.08; this.braq = 0; this.rotAv = 0; this.rotAr = 0;
    this.i = 0; this.T = 0; this.fini = false; this.fait = 0; this.duree = 1; this.etapes = [];
    this.moteur = null; this.tSon = 0; // (le bruit du moteur, s'il y en a un : moteur(x, z, roule, leve), tous les quarts de seconde)
  }
  get avancement() { return this.fini ? 1 : Math.min(1, this.fait / this.duree); }
  // le chariot à sa pose (x, z, h), ses roues, son volant, ses fourches ; le conducteur avec lui
  placer(dt = 0, t = 0) {
    const ch = this.ch;
    ch.groupe.position.set(this.x, sol(this.x, this.z, this.niv), this.z); ch.groupe.rotation.y = this.h; // (sur la dalle : relief.js ; niv : son étage, aux Caves)
    lever(ch, this.y);
    for (const m of ch.rouesAv) m.rotation.x = this.rotAv;
    for (const m of ch.rouesAr) m.rotation.x = this.rotAr;
    for (const g of ch.pivots) g.rotation.y = this.braq;
    ch.volant.rotation.y = -this.braq * 4;
    if (ch.gyro.visible) ch.gyro.rotation.y += dt * 8;
    // le conducteur (assis, enfant du chariot) : animé seulement quand le chariot se voit (voirChariot)
    const p = this.p;
    if (p && ch.groupe.visible) { p.pos.set(this.x, 0, this.z); p.volant = -this.braq * 3; p.sync(dt, t); }
  }
  maj(dt, t) {
    if (this.fini) return;
    const e = this.etapes[this.i];
    if (!e) { this.fin(); return; }
    if (this.moteur && (this.tSon -= dt) <= 0) { this.tSon = 0.25; this.moteur(this.x, this.z, e.t === 'route' ? 1 : 0, e.t === 'fourches' ? 1 : 0); }
    dt *= this.vite;
    this.T += dt;
    const u = e.duree ? Math.min(1, this.T / e.duree) : 1;
    if (e.t === 'route') this.rouler(e, u, dt);
    else if (e.t === 'fourches') { if (e.y0 === undefined) e.y0 = this.y; this.y = mix(e.y0, e.y, lisse(u)); }
    else if (e.t === 'gyro') this.ch.gyro.visible = e.on;
    else this.etape(e, u);
    this.placer(dt, t);
    if (u >= 1) { this.fait += e.duree || 0; this.i++; this.T = 0; if (e.t === 'fourches') e.y0 = undefined; }
  }
  // une étape propre à la manœuvre (e.t), à l'avancement u
  etape() {}
  // le long du chemin (départ et arrivée en douceur) ; cap : la tangente (marche arrière : à l'opposé) ; les roues
  // arrière braquent d'après la courbure
  rouler(e, u, dt) {
    const pts = e.pts, n = pts.length;
    if (!e.cum) { e.cum = [0]; for (let i = 1; i < n; i++) e.cum.push(e.cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); }
    const cum = e.cum, Lt = cum[n - 1], s = lisse(u) * Lt;
    let i = 1; while (i < n - 1 && cum[i] < s) i++;
    const a = pts[i - 1], b = pts[i], f = (s - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]);
    const x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f;
    const ds = Math.hypot(x - this.x, z - this.z);
    if (Lt > 1e-3 && (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 > 1e-8) {
      const h = Math.atan2(b[0] - a[0], b[1] - a[1]) + (e.recul ? Math.PI : 0), dh = angle(h - this.h);
      this.braq = ds > 1e-4 ? borne(-Math.atan(1.34 * dh / ds) * (e.recul ? -1 : 1), -0.9, 0.9) : this.braq;
      this.h = angle(this.h + dh);
    }
    const sg = e.recul ? -1 : 1;
    this.rotAv += sg * ds / 0.3; this.rotAr += sg * ds / 0.22;
    this.x = x; this.z = z;
    if (u >= 1) this.braq *= 0.5;
  }
  // tout de suite à la fin
  finir() {
    while (!this.fini) { const e = this.etapes[this.i]; if (!e) { this.fin(); break; } this.T = e.duree || 0; this.maj(e.duree ? e.duree / this.vite : 0, 0); }
  }
  fin() { this.fini = true; this.ch.gyro.visible = false; }
}
export class Dechargement extends Manoeuvre {
  // L : la pose de départ du chariot (L.chariot), les places (L.stock) ; à l'imprimerie, la porte du hangar (L.porte) ; au
  // chai du domaine (L.chai : Marc et le transpalette, mission 3), l'autre manœuvre ; habille : les palox habillés
  constructor({ ch, att, L, conducteur = null, col, scene, vite = 1, habille = false }) {
    super(ch, L.chariot, conducteur, vite);
    this.att = att; this.col = col; this.scene = scene; this.rel = 0;
    this.boites = []; // les palox posés au sol, boîtes du décor (gardées : on pourra les retirer)
    // le palox sur les fourches (un maillage, rattaché au tablier) ; ceux posés dans le hangar (instances, un appel)
    this.porte = ombrePalox(new THREE.Mesh(geoPalox(habille), MAT)); this.porte.castShadow = true; this.porte.visible = false; ch.tablier.add(this.porte);
    this.stock = ombrePalox(new THREE.InstancedMesh(geoPalox(habille), MAT, 6)); this.stock.count = 0; this.stock.castShadow = true; this.stock.receiveShadow = true; this.stock.name = 'palox posés';
    scene.add(this.stock);
    const { RZ, PZ, BY } = REMORQUE, FZ = CHARIOT.FZ;
    att.r.groupe.updateMatrixWorld(true);
    // le côté de la remorque tourné vers les places du hangar ; le cap du chariot qui la regarde
    let sx = 0, sz = 0;
    for (const s of L.stock) { sx += s.x / L.stock.length; sz += s.z / L.stock.length; }
    const gx = Math.cos(att.h), gz = -Math.sin(att.h), cote = (sx - att.pos.x) * gx + (sz - att.pos.z) * gz >= 0 ? 1 : -1;
    const hf = Math.atan2(-cote * gx, -cote * gz), fx = Math.sin(hf), fz = Math.cos(hf);
    // les palox, du plus proche du milieu des places au plus loin ; chacun sa place (deux par deux, en rang)
    const palox = PZ.map((z, k) => { const w = att.versMonde(0, BY, z, { x: 0, y: 0, z: 0 }); return { k, x: w.x, z: w.z, y: w.y }; });
    palox.sort((a, b) => a.z - b.z || a.x - b.x);
    const places = L.stock.map((s, k) => ({ ...s, k })).sort((a, b) => a.z - b.z || a.y - b.y);
    const E = this.etapes = [];
    const pose = (x, z, h) => ({ x, z, h });
    let cur = pose(this.x, this.z, this.h);
    const route = (b, recul, v) => { const pts = chemin(cur.x, cur.z, cur.h, b.x, b.z, b.h, recul, 26), L2 = longueur(pts); E.push({ t: 'route', pts, recul, duree: 0.7 + L2 / v }); cur = b; };
    const droit = (b, recul, v) => { const pts = [[cur.x, cur.z], [b.x, b.z]]; E.push({ t: 'route', pts, recul, duree: 0.6 + Math.hypot(b.x - cur.x, b.z - cur.z) / v }); cur = b; };
    const fourches = (y, duree) => E.push({ t: 'fourches', y, duree });
    // le demi-tour en deux temps, juste derrière la grande porte : on y entre en marche arrière, palox devant, cap à l'est
    // (k0) ; on recule en braquant jusqu'à regarder le nord ou le sud (k1) ; on repart en avant, en tournant vers l'ouest,
    // jusqu'à la pile. Vers le sud pour les rangs du nord de la porte, vers le nord pour celui du sud.
    const PX = L.porte ? L.porte.x : 0;
    const tour = zj => (zj <= 27.7 ? { k0: pose(PX + 0.5, 27.5, Math.PI / 2), k1: pose(PX - 1.5, 29.5, Math.PI) } : { k0: pose(PX + 0.5, 27.8, Math.PI / 2), k1: pose(PX - 1.5, 25.8, 0) });
    E.push({ t: 'ridelle', cote, duree: 0.9 }, { t: 'gyro', on: true });
    if (L.chai) {
      // Au chai du domaine (Marc et le transpalette) : on prend le palox côté chai, on recule en quart de tour (le nez au
      // nord), on repart en avant vers la grande porte, on entre, le palox devant, et on le pose sur la pile, fourches vers
      // l'est (devant les cuves) ; on recule en quart de tour (le nez au nord), on ressort par la porte vers l'ouest.
      const kB = pose(L.chai.dehors.x, L.chai.dehors.z, Math.PI / 2), kC = pose(L.chai.retour.x, L.chai.retour.z, Math.PI), kD = pose(L.chai.dehors.x - 0.4, L.chai.dehors.z - 0.2, -Math.PI / 2);
      palox.forEach((P, n) => {
        const S = places[n], hs = S.h, sxs = Math.sin(hs), szs = Math.cos(hs);
        const prise = pose(P.x - fx * FZ, P.z - fz * FZ, hf), avant = pose(prise.x - fx * 1.75, prise.z - fz * 1.75, hf);
        const kA = pose(avant.x - fx * 2.1, avant.z + 2.2, Math.PI);
        const posee = pose(S.x - sxs * FZ, S.z - szs * FZ, hs), attente = pose(posee.x - sxs * 1.7, posee.z - szs * 1.7, hs);
        fourches(0.3, 0.5);
        if (n > 0) route(kD, false, 1.6);
        route(avant, false, 2.0);
        fourches(P.y + PALOX.plancher, 0.7);
        droit(prise, false, 0.9);
        E.push({ t: 'prendre', k: P.k }); fourches(P.y + PALOX.plancher + 0.16, 0.6);
        droit(avant, true, 0.9);
        fourches(0.3, 0.6);
        route(kA, true, 1.3);
        route(kB, false, 1.8);
        route(attente, false, 1.4);
        fourches(S.y + 0.04 + PALOX.plancher + 0.13, 0.7);
        droit(posee, false, 0.8);
        fourches(S.y + 0.04 + PALOX.plancher, 0.5); E.push({ t: 'poser', k: P.k, S });
        fourches(S.y + 0.04 + PALOX.plancher - 0.05, 0.3);
        droit(attente, true, 0.9);
        fourches(0.3, 0.5); route(kC, true, 1.3);
      });
    } else palox.forEach((P, n) => {
      const S = places[n], hs = S.h, sxs = Math.sin(hs), szs = Math.cos(hs), D = tour(S.z), dernier = n === palox.length - 1;
      const prise = pose(P.x - fx * FZ, P.z - fz * FZ, hf), avant = pose(prise.x - fx * 1.75, prise.z - fz * 1.75, hf);
      const posee = pose(S.x - sxs * FZ, S.z - szs * FZ, hs), attente = pose(posee.x - sxs * 1.6, posee.z - szs * 1.6, hs);
      fourches(0.3, 0.5);
      route(avant, false, 2.4);
      fourches(P.y + PALOX.plancher, 0.7); // le dessus des lames sous le plancher du palox, entre ses patins
      droit(prise, false, 0.9);
      E.push({ t: 'prendre', k: P.k }); fourches(P.y + PALOX.plancher + 0.16, 0.6);
      droit(avant, true, 0.9);
      fourches(0.3, 0.6);
      route(D.k0, true, 2.0);
      route(D.k1, true, 1.3);
      route(attente, false, 1.3);
      fourches(S.y + 0.04 + PALOX.plancher + 0.13, 0.7);
      droit(posee, false, 0.8);
      fourches(S.y + 0.04 + PALOX.plancher, 0.5); E.push({ t: 'poser', k: P.k, S });
      fourches(S.y + 0.04 + PALOX.plancher - 0.05, 0.3);
      droit(attente, true, 0.9);
      if (!dernier) { fourches(0.3, 0.5); route(D.k1, true, 1.3); }
    });
    fourches(0.08, 0.8);
    E.push({ t: 'gyro', on: false });
    this.duree = E.reduce((s, e) => s + (e.duree || 0), 0); this.fait = 0;
    this.placer();
    if (this.ch.boite) { col.retirer(this.ch.boite); this.ch.boite = null; }
  }
  etape(e, u) {
    if (e.t === 'ridelle') { this.att.ridelleK[e.cote > 0 ? 0 : 1] = lisse(u); this.att.sync(0); }
    else if (e.t === 'prendre') this.prendre(e.k);
    else if (e.t === 'poser') this.poser(e.k, e.S);
  }
  // le palox k passe sur les fourches : il quitte la remorque, celui du tablier (au milieu des fourches, son plancher sur
  // elles) le remplace ; il garde son cap par rapport au chariot
  prendre(k) {
    montrerPalox(this.att.r, k, false);
    this.rel = angle(this.att.h - this.h);
    this.porte.position.set(0, -PALOX.plancher, CHARIOT.FZ - 1.08); this.porte.rotation.set(0, this.rel, 0); this.porte.visible = true;
  }
  // le palox posé à sa place S (au sol du hangar ou sur un autre) ; au sol, une boîte du décor
  poser(k, S) {
    const st = this.stock, n = st.count;
    M4.makeRotationY(S.h + this.rel).setPosition(S.x, S.y + 0.04, S.z);
    st.setMatrixAt(n, M4); st.count = n + 1; st.instanceMatrix.needsUpdate = true; st.computeBoundingSphere();
    if (S.y < 0.1) this.boites.push(this.col.boiteO(S.x, S.z, PALOX.w + 0.05, PALOX.l + 0.05, S.h + this.rel));
    this.porte.visible = false;
  }
  // la nuit (mission 3) : les palox habillés sont repartis sur la remorque ; le hangar est vide
  vider() {
    this.stock.count = 0;
    for (const b of this.boites) this.col.retirer(b);
    this.boites.length = 0;
  }
  fin() {
    this.fini = true; this.ch.gyro.visible = false;
    const g = this.ch.groupe;
    this.ch.boite = this.col.boiteO(g.position.x + Math.sin(this.h) * 0.25, g.position.z + Math.cos(this.h) * 0.25, 1.2, 3.1, this.h);
  }
}
/* ---------------------------------------------------------------- les Caves du domaine (missions 3 et 6)
   Teddy, 27/12/2026 : « aller chercher dans le souterrain les pallox de vin », « il faut aller les déposer dans le
   souterrain ». La remorque reste attelée, arrêtée au dépôt (ou devant le chai, mission 6) ; le chariot fait la navette entre
   six places au sol (P : { x, z, y, h }, deux par pile possibles ; h : le cap du chariot qui prend ou pose) et le plateau :
   charger (sens 1 : du sol à la remorque) ou décharger (sens -1). Entre les deux, un quart de tour en marche arrière, un
   autre en marche avant, comme un vrai cariste ; la place qu'il y a (de 4,5 à 8 m) règle ses reculs. montrer(n) : ce qui reste
   posé au sol (le dessin des places est à celui qui les tient : souterrain.js, mission 6). */
// des palox posés aux places P (instances ; montrer(n) : les n premiers), pour qui n'a pas les siens
export function paloxPoses(P, habille = false) {
  const m = ombrePalox(new THREE.InstancedMesh(geoPalox(habille), MAT, P.length));
  P.forEach((S, k) => m.setMatrixAt(k, M4.makeRotationY(S.h + Math.PI / 2).setPosition(S.x, auSolDe(S) + dessus(S), S.z)));
  m.castShadow = true; m.receiveShadow = true; m.matrixAutoUpdate = false; m.computeBoundingSphere(); m.count = 0; m.visible = false; m.name = 'palox au dépôt';
  m.userData.montrer = n => { m.count = n; m.visible = n > 0; };
  return m;
}
// le sol sous une place, et la hauteur du palox au-dessus (y : du monde, ou comptée du sol : les deux se lisent)
const auSolDe = S => sol(S.x, S.z, S.y);
const dessus = S => { const g = auSolDe(S), d = S.y - g; return d > -0.3 && d < 2.5 ? Math.max(0, d) : S.y < 2.5 ? S.y : 0; };
export class Navette extends Manoeuvre {
  constructor({ ch, att, P, chariot: C, sens, conducteur = null, col, vite = 1, montrer = null, habille = false, moteur = null }) {
    super(ch, C, conducteur, vite);
    this.niv = att.y + 0.5; this.att = att; this.sens = sens; this.montrer = montrer; this.col = col; this.moteur = moteur; this.retour = C;
    this.auSol = sens > 0 ? P.length : 0; this.rel = 0;
    this.porte = ombrePalox(new THREE.Mesh(geoPalox(habille), MAT)); this.porte.castShadow = true; this.porte.visible = false; ch.tablier.add(this.porte);
    const { PZ, BY } = REMORQUE, FZ = CHARIOT.FZ, E = this.etapes, pose = (x, z, h) => ({ x, z, h });
    let mx = 0, mz = 0; for (const S of P) { mx += S.x / P.length; mz += S.z / P.length; }
    const gx = Math.cos(att.h), gz = -Math.sin(att.h), ax = Math.sin(att.h), az = Math.cos(att.h);
    const cote = this.cote = (mx - att.pos.x) * gx + (mz - att.pos.z) * gz >= 0 ? 1 : -1;
    const hf = Math.atan2(-cote * gx, -cote * gz), fx = Math.sin(hf), fz = Math.cos(hf);
    const lon = (x, z) => (x - att.pos.x) * ax + (z - att.pos.z) * az;
    const libres = PZ.map((z, k) => { const w = att.versMonde(0, BY, z, { x: 0, y: 0, z: 0 }); return { k, z, x: w.x, w: w.z, y: BY }; });
    let cur = pose(this.x, this.z, this.h);
    const route = (b, recul, v) => { const pts = chemin(cur.x, cur.z, cur.h, b.x, b.z, b.h, recul, 26); E.push({ t: 'route', pts, recul, duree: 0.7 + longueur(pts) / v }); cur = b; };
    const droit = (b, recul, v) => { E.push({ t: 'route', pts: [[cur.x, cur.z], [b.x, b.z]], recul, duree: 0.6 + Math.hypot(b.x - cur.x, b.z - cur.z) / v }); cur = b; };
    const fourches = (y, duree) => E.push({ t: 'fourches', y, duree });
    // un quart de tour : on recule de A en braquant jusqu'au sens de la remorque, puis on repart en avant vers B
    const tourner = (A, B, v) => {
      const s = lon(A.x, A.z) + lon(B.x, B.z) > 0 ? 1 : -1, hk = s > 0 ? att.h : angle(att.h + Math.PI), kx = Math.sin(hk), kz = Math.cos(hk);
      const r = 1.9, xm = A.x - Math.sin(A.h) * r - kx * r, zm = A.z - Math.cos(A.h) * r - kz * r;
      route(pose(xm, zm, hk), true, v); route(B, false, v * 1.3);
    };
    E.push({ t: 'ridelle', on: 1, duree: 0.9 }, { t: 'gyro', on: true });
    const N = P.length;
    for (let n = 0; n < N; n++) {
      const S = P[sens > 0 ? N - 1 - n : n], hs = S.h, sx = Math.sin(hs), sz = Math.cos(hs), y0 = dessus(S), lS = lon(S.x, S.z);
      // (chargée : la place libre en face ; déchargée : le palox en face)
      let i = 0; for (let q = 1; q < libres.length; q++) if (Math.abs(libres[q].z - lS) < Math.abs(libres[i].z - lS)) i = q;
      const Q = libres.splice(i, 1)[0];
      const ecart = Math.abs((S.x - att.pos.x) * gx + (S.z - att.pos.z) * gz), d = borne((ecart - 3.5) / 2, 1.25, 1.75);
      const posS = pose(S.x - sx * FZ, S.z - sz * FZ, hs), devS = pose(posS.x - sx * d, posS.z - sz * d, hs);
      const posQ = pose(Q.x - fx * FZ, Q.w - fz * FZ, hf), devQ = pose(posQ.x - fx * d, posQ.z - fz * d, hf);
      const prendre = (dev, pos, y, ou) => {
        if (n === 0) route(dev, false, 2.0); else tourner(cur, dev, 1.5);
        fourches(y + PALOX.plancher, 0.6); droit(pos, false, 0.9);
        E.push({ t: 'prendre', ou, S, Q }); fourches(y + PALOX.plancher + 0.16, 0.5); droit(dev, true, 0.9); fourches(0.3, 0.6);
      };
      const poser = (dev, pos, y, ou) => {
        tourner(cur, dev, 1.3);
        fourches(y + PALOX.plancher + 0.14, 0.7); droit(pos, false, 0.8);
        fourches(y + PALOX.plancher, 0.4); E.push({ t: 'poser', ou, S, Q }); fourches(y + PALOX.plancher - 0.05, 0.25); droit(dev, true, 0.9); fourches(0.3, 0.5);
      };
      if (sens > 0) { prendre(devS, posS, y0, 'sol'); poser(devQ, posQ, BY, 'remorque'); }
      else { prendre(devQ, posQ, BY, 'remorque'); poser(devS, posS, y0, 'sol'); }
    }
    // la ridelle relevée ; le chariot revient à sa place (en marche arrière s'il lui tourne le dos)
    E.push({ t: 'ridelle', on: 0, duree: 0.9 });
    if ((C.x - cur.x) * Math.sin(cur.h) + (C.z - cur.z) * Math.cos(cur.h) >= 0) route(C, false, 2.0); else tourner(cur, C, 1.6);
    fourches(0.08, 0.6); E.push({ t: 'gyro', on: false });
    this.duree = E.reduce((s, e) => s + (e.duree || 0), 0);
    if (ch.boite) { col.retirer(ch.boite); ch.boite = null; }
    this.placer();
  }
  // (conducteur : assis, à la hauteur de l'étage)
  placer(dt = 0, t = 0) { super.placer(dt, t); if (this.p) this.p.pos.y = this.ch.groupe.position.y; }
  etape(e, u) {
    if (e.t === 'ridelle') { this.att.ridelleK[this.cote > 0 ? 0 : 1] = e.on ? lisse(u) : 1 - lisse(u); this.att.sync(0); return; }
    const prend = e.t === 'prendre', S = e.S, Q = e.Q, surR = e.ou === 'remorque';
    if (prend) { this.rel = angle((surR ? this.att.h : S.h + Math.PI / 2) - this.h); this.porte.position.set(0, -PALOX.plancher, CHARIOT.FZ - 1.08); this.porte.rotation.set(0, this.rel, 0); }
    this.porte.visible = prend;
    if (surR) montrerPalox(this.att.r, Q.k, !prend); else { this.auSol += prend ? -1 : 1; this.montrer?.(this.auSol); }
    this.son?.('tap');
  }
  fin() { this.fini = true; this.ch.gyro.visible = false; this.porte.removeFromParent(); placerChariot(this.ch, this.retour, this.col, this.niv); }
}
/* ---------------------------------------------------------------- le chariot de la mairie (mission 4)
   Teddy, 29/11/2026 : « le chargement à la mairie et le déchargement, ça se fait en une fois avec un fenwick de la mairie
   direct dans la remorque, on sort pas du tracteur. pareil au retour ». La palette du comité des fêtes (au sol devant la
   mairie : S, son milieu et le sens des fourches) et la remorque attelée, arrêtée à côté : le chariot part de sa place
   (derrière la palette, tourné vers elle), glisse ses fourches dessous, la lève, va jusqu'au flanc de la remorque (la
   ridelle de ce côté rabattue par l'agent municipal), la monte au-dessus du plateau, avance, la pose, recule et revient à
   sa place (sens 1) ; ou l'inverse (sens -1 : il la reprend sur la remorque et la pose au sol). Un seul voyage, une courbe
   douce de l'un à l'autre (l'écart entre la palette et sa place sur la remorque se rattrape en route). Sur le plateau, le
   bord de la palette au bord du plateau, du côté du chariot (le mât et les roues restent dehors), en face de la palette
   au sol (sens 1), ou là où elle est (sens -1). poseLevage dit si c'est possible d'où la remorque s'est arrêtée. */
// CP : le milieu de la palette portée (repère du chariot : devant les montants des fourches) ; NEZ : son bord, sur le
// plateau, à NEZ du milieu de la remorque (le devant du mât à NEZ + 0,105, dehors) ; RECUL : la place du chariot, derrière
// la palette au sol ; ATTENTE : devant la remorque, la palette encore dehors (son bord à 0,3 m du flanc)
const LEV = { CP: 1.745, NEZ: 1.11, RECUL: 1.3, ATTENTE: 1.62 };
// la palette sur la remorque, chargée par Marc au domaine (le lendemain des portes ouvertes) : sur la moitié gauche
export const CHARGE_MARC = { x: LEV.NEZ - PAL.p / 2, z: -0.15, cote: 1 };
// la place du chariot de la mairie, d'après celle de la palette au sol (S : x, z, h)
export function placeChariotMairie(S) { const fx = Math.sin(S.h), fz = Math.cos(S.h), d = LEV.CP + LEV.RECUL; return { x: S.x - fx * d, z: S.z - fz * d, h: S.h }; }
const W4 = { x: 0, y: 0, z: 0 };
// Le voyage du chariot est-il possible, la remorque (att, attelée à son tracteur) arrêtée là ? Rend { ok, raison, ...les
// poses } ; raison : 'cote' (sens -1 : la palette est sur l'autre moitié du plateau), 'loin' (la remorque trop loin ou trop
// près de la palette), 'travers' (pas le long de la palette), 'passage' (le tracteur, le décor sur le chemin du chariot)
export function poseLevage(att, S, sens, col, garde = []) {
  const h = att.h, gx = Math.cos(h), gz = -Math.sin(h), ax = Math.sin(h), az = Math.cos(h), dx = S.x - att.pos.x, dz = S.z - att.pos.z;
  const pose = att.r.materiel.userData.pose, cote = sens > 0 ? (dx * gx + dz * gz >= 0 ? 1 : -1) : pose.cote;
  const r = { ok: false, raison: '', cote, xP: 0, zP: 0, sens, S };
  if (sens < 0 && (dx * gx + dz * gz) * cote < 0) { r.raison = 'cote'; return r; }
  const hf = Math.atan2(-cote * gx, -cote * gz);
  if (Math.cos(angle(hf - S.h)) < 0.82) { r.raison = 'travers'; return r; }
  r.zP = sens > 0 ? borne(dx * ax + dz * az, REMORQUE.Z0 + PAL.l / 2 + 0.05, REMORQUE.Z1 - PAL.l / 2 - 0.05) : pose.z;
  r.xP = sens > 0 ? cote * (LEV.NEZ - PAL.p / 2) : pose.x;
  const Pc = att.versMonde(r.xP, 0, r.zP, { x: 0, y: 0, z: 0 }), fx = Math.sin(hf), fz = Math.cos(hf), sx = Math.sin(S.h), sz = Math.cos(S.h);
  r.posee = { x: Pc.x - fx * LEV.CP, z: Pc.z - fz * LEV.CP, h: hf };
  r.attente = { x: r.posee.x - fx * LEV.ATTENTE, z: r.posee.z - fz * LEV.ATTENTE, h: hf };
  r.prise = { x: S.x - sx * LEV.CP, z: S.z - sz * LEV.CP, h: S.h };
  r.garage = placeChariotMairie(S);
  const ex = r.attente.x - r.prise.x, ez = r.attente.z - r.prise.z, avant = ex * sx + ez * sz, cote2 = Math.abs(ex * sz - ez * sx);
  if (avant < 0.5 || avant > 9 || cote2 > 0.5 * avant + 0.6) { r.raison = 'loin'; return r; }
  // le chemin du chariot (sa place, la palette au sol, devant la remorque, posée), à 0,75 m près : ni le tracteur, ni le
  // décor (garde : les boîtes du chariot et de la palette, qu'on ne compte pas)
  const pts = [r.garage, r.prise, ...chemin(r.prise.x, r.prise.z, S.h, r.attente.x, r.attente.z, hf, false, 8).map(([x, z]) => ({ x, z })), r.posee];
  const tr = att.tr;
  for (const b of garde) if (b) b.fantome = true;
  let bloque = false;
  for (let i = 0; i < pts.length && !bloque; i++) {
    const a = pts[i], b = pts[Math.min(i + 1, pts.length - 1)], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.5));
    for (let k = 0; k <= n && !bloque; k++) {
      const x = a.x + (b.x - a.x) * k / n, z = a.z + (b.z - a.z) * k / n;
      W4.x = x; W4.z = z;
      if (col && col.resoudre(W4, 0.75)) bloque = true;
      if (tr) for (const o of tr.d.off) if (Math.hypot(x - (tr.pos.x + Math.sin(tr.h) * o), z - (tr.pos.z + Math.cos(tr.h) * o)) < tr.d.r + 1.0) bloque = true;
    }
  }
  for (const b of garde) if (b) b.fantome = false;
  if (bloque) { r.raison = 'passage'; return r; }
  r.ok = true;
  return r;
}
export class Levage extends Manoeuvre {
  // ch : chariot() ; att : la remorque, attelée ; G : poseLevage(...) (ok) ; porte, auSol : la charge sur les fourches, au
  // sol (charges()) ; conducteur : un Pieton assis au volant (asseoir) ; col ; vite ; son(nom) : un bruit ; moteur(x, z,
  // roule, leve) : le bruit du moteur (Manoeuvre)
  constructor({ ch, att, G, porte, auSol, conducteur = null, col, vite = 1, son = null, moteur = null }) {
    super(ch, G.garage, conducteur, vite);
    this.att = att; this.G = G; this.porte = porte; this.auSol = auSol; this.col = col; this.son = son; this.rel = 0; this.moteur = moteur;
    if (porte.parent !== ch.tablier) ch.tablier.add(porte);
    porte.position.set(0, -PAL.patin, LEV.CP - 1.08); porte.rotation.set(0, 0, 0); porte.visible = false;
    const S = G.S, E = this.etapes, sens = G.sens;
    let cur = G.garage;
    const route = (b, recul, v) => { const pts = chemin(cur.x, cur.z, cur.h, b.x, b.z, b.h, recul, 26), L2 = longueur(pts); E.push({ t: 'route', pts, recul, duree: 0.7 + L2 / v }); cur = b; };
    const droit = (b, recul, v) => { const pts = [[cur.x, cur.z], [b.x, b.z]]; E.push({ t: 'route', pts, recul, duree: 0.6 + Math.hypot(b.x - cur.x, b.z - cur.z) / v }); cur = b; };
    const fourches = (y, duree) => E.push({ t: 'fourches', y, duree });
    // la hauteur du plateau sous la palette, au-dessus du sol sous le chariot posé (la remorque peut pencher un peu)
    att.r.groupe.updateMatrixWorld(true);
    const yPl = V3.set(G.xP, REMORQUE.BY, G.zP).applyMatrix4(att.r.groupe.matrixWorld).y - sol(G.posee.x, G.posee.z);
    const yPose = yPl + PAL.patin, yHaut = yPose + 0.16, yBas = PAL.patin - 0.025;
    E.push({ t: 'gyro', on: true });
    if (sens > 0) {
      fourches(yBas, 0.5); droit(G.prise, false, 0.8); fourches(PAL.patin, 0.25);
      E.push({ t: 'prendre' }); fourches(0.28, 0.6);
      route(G.attente, false, 1.5); fourches(yHaut, 1.3);
      droit(G.posee, false, 0.7); fourches(yPose, 0.6);
      E.push({ t: 'poser' }); fourches(yPose - 0.05, 0.3);
      droit(G.attente, true, 0.8); fourches(0.3, 0.9);
      route(G.garage, true, 1.4); fourches(0.08, 0.6);
    } else {
      fourches(0.3, 0.5); route(G.attente, false, 1.6); fourches(yPose - 0.05, 1.2);
      droit(G.posee, false, 0.7); fourches(yPose, 0.3);
      E.push({ t: 'prendre' }); fourches(yHaut, 0.6);
      droit(G.attente, true, 0.8); fourches(0.28, 1.0);
      route(G.prise, true, 1.5); fourches(PAL.patin, 0.6);
      E.push({ t: 'poser' }); fourches(yBas, 0.3);
      droit(G.garage, true, 0.8); fourches(0.08, 0.5);
    }
    E.push({ t: 'gyro', on: false });
    this.duree = E.reduce((s, e) => s + (e.duree || 0), 0);
    if (ch.boite) { col.retirer(ch.boite); ch.boite = null; }
    this.placer();
  }
  etape(e) {
    const G = this.G, S = G.S, mat = this.att.r.materiel;
    if (e.t === 'prendre') {
      // la palette passe sur les fourches : elle quitte le sol (sa boîte) ou la remorque
      if (G.sens > 0) { this.auSol.visible = false; if (this.auSol.userData.boite) { this.col.retirer(this.auSol.userData.boite); this.auSol.userData.boite = null; } this.rel = angle(S.h - this.h); }
      else { const P = mat.userData.pose; montrerCharge(mat, false); this.rel = angle(this.att.h + Math.atan2(P.si, P.co) - this.h); }
      this.porte.rotation.y = this.rel; this.porte.visible = true;
      this.son?.('tap');
    } else if (e.t === 'poser') {
      this.porte.visible = false;
      if (G.sens > 0) { placerCharge(this.att.r, G.xP, G.zP, G.cote); montrerCharge(mat, true); }
      else poserAuSol(this.auSol, S, this.col, this.h + this.rel);
      this.son?.('tap');
    }
  }
  // garé à sa place, une boîte du décor
  fin() {
    this.fini = true; this.ch.gyro.visible = false;
    const g = this.ch.groupe;
    this.ch.boite = this.col.boiteO(g.position.x + Math.sin(this.h) * 0.25, g.position.z + Math.cos(this.h) * 0.25, 1.2, 3.1, this.h);
  }
  // un personnage (cercle p, r) repoussé hors du chariot et de ce qu'il porte, pendant le voyage
  pousser(p, r) {
    if (this.fini) return;
    const c = Math.cos(this.h), s = Math.sin(this.h), dx = p.x - this.x, dz = p.z - this.z;
    if (dx > 4.5 || dx < -4.5 || dz > 4.5 || dz < -4.5) return;
    let lx = dx * c - dz * s, lz = dx * s + dz * c;
    const porte = this.porte.visible, x1 = porte ? PAL.l / 2 : 0.6, z0 = -1.3, z1 = porte ? LEV.CP + PAL.p / 2 : 2.3;
    const qx = borne(lx, -x1, x1), qz = borne(lz, z0, z1), ex = lx - qx, ez = lz - qz, d2 = ex * ex + ez * ez;
    if (d2 >= r * r) return;
    if (d2 > 1e-9) { const d = Math.sqrt(d2), k = (r - d) / d; lx += ex * k; lz += ez * k; }
    else if (x1 - Math.abs(lx) < Math.min(lz - z0, z1 - lz)) lx = Math.sign(lx || 1) * (x1 + r);
    else lz = lz - z0 < z1 - lz ? z0 - r : z1 + r;
    p.x = this.x + lx * c + lz * s; p.z = this.z - lx * s + lz * c;
  }
}
// la palette au sol, à sa place S (x, z ; h : le sens des fourches), une boîte du décor
export function poserAuSol(m, S, col, h = S.h) {
  m.position.set(S.x, sol(S.x, S.z), S.z); m.rotation.set(0, h, 0); m.visible = true;
  if (!m.userData.boite) m.userData.boite = col.boiteO(S.x, S.z, PAL.l + 0.05, PAL.p + 0.05, h);
}
// la palette au sol retirée (elle n'est plus là : chargée, ou rentrée à la mairie)
export function oterDuSol(m, col) { m.visible = false; if (m.userData.boite) { col.retirer(m.userData.boite); m.userData.boite = null; } }
// Rabattre la ridelle du côté cote (1 : la gauche) de la remorque attelée, ou la relever (ouvrir : faux) : celui qui le
// fait (G : ses gestes) va à côté, à la hauteur z (repère de la remorque), y porte les mains, puis la rabat en la tenant
// par le haut tant qu'elle n'est pas trop basse (ou la relève) ; rend les étapes
export function etapesRidelle(G, att, cote, z, ouvrir) {
  const P = { x: 0, y: 0, z: 0 }, W = new THREE.Vector3(), i = cote > 0 ? 0 : 1, H = REMORQUE.W / 2 + 0.01;
  return [...G.allerA(() => att.versMonde(cote * (H + 0.5), 0, z, P), () => att.h - cote * Math.PI / 2), {
    duree: ouvrir ? 2.4 : 2.6,
    debut: () => { G.j.porte = poignee(G); },
    maj: (dt, t, u) => {
      const v = lisse(Math.max(0, (u - 0.28) / 0.72)), k = ouvrir ? v : 1 - v, a = k * Math.PI, p = poignee(G);
      att.ridelleK[i] = k; att.sync(0);
      // le haut de la ridelle (elle tourne autour de sa charnière, au bas de la rive), les mains dessus : en la rabattant,
      // jusqu'à ce qu'elle passe l'horizontale (elle finit de tomber seule) ; en la relevant, tout du long
      const tenue = !ouvrir || k < 0.55;
      if (tenue) { att.versMonde(cote * (H + 0.3 * Math.sin(a)), REMORQUE.BY + 0.3 * Math.cos(a), z, W); G.local(W, p.position); G.j.porte = p; }
      else if (G.j.porte === p) G.j.porte = null;
      G.immobile(dt, t);
      if (u >= 1 && G.j.porte === p) G.j.porte = null;
    },
  }];
}

// Le chariot à sa place (au début du jeu), une boîte du décor ; voir : dessiné de près seulement
export function placerChariot(ch, P, col, niv) { // (niv : son étage, aux Caves du domaine)
  ch.groupe.position.set(P.x, sol(P.x, P.z, niv), P.z); ch.groupe.rotation.y = P.h; lever(ch, 0.08);
  if (ch.boite) col.retirer(ch.boite);
  ch.boite = col.boiteO(P.x + Math.sin(P.h) * 0.25, P.z + Math.cos(P.h) * 0.25, 1.2, 3.1, P.h);
  if (niv !== undefined) col.etager(ch.boite, niv - 0.5);
}
export function voirChariot(ch, cx, cz) { const dx = cx - ch.groupe.position.x, dz = cz - ch.groupe.position.z, vu = !ch.pris && dx * dx + dz * dz < 8100; if (ch.groupe.visible !== vu) ch.groupe.visible = vu; }
