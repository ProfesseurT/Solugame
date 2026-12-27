// La maison du domaine, visitable (Teddy, 18/12/2026 : « la maison du personnage, tu vas la rendre visitable, avec toutes
// les pièces d'une maison. ça sera la chambre et le lit qui permettra de faire passer la nuit. tu va la rendre jolie à
// l'interieur et visitable, avec l'ambiance d'une vieille maison entretenue mais qui a du cachet. avec une vie à
// l'interieur. Le chat peut rentrer aussi »).
//
// La maison de 16 x 10 m (monde.js : maison, `creux`) a son rez-de-chaussée creusé sur place : on y entre par la porte de
// la façade, on voit la cour par les fenêtres (de vraies vitres), le chat passe par sa chatière. Murs de tuffeau de 45 cm,
// plafond à 2,75 m sous des poutres de chêne. L'étage (Teddy, 18/12/2026 : « améliore la texture dans la maison et ajoute
// l'étage et la fameuse chambre qui permet d'arriver au matin ») : l'escalier de chêne part de l'entrée, seize marches et
// leur tapis rouge ; en haut, le palier et sa rampe au-dessus de la cage, la chambre (le grand lit : on y dort, on s'y
// réveille au matin ; sa cheminée de marbre et son trumeau), le bureau (la carte des parcelles), la lingerie (la machine à
// coudre, la table à repasser) et la salle d'eau. Plancher à 3 m, plafond à 2,60 m au-dessus. Le chat reste en bas.
// Les pièces : l'entrée et son couloir (le banc, les manteaux, les bottes, la console et ses clés), la cuisine (la table
// de ferme, la cuisinière émaillée et sa marmite, l'évier de grès sous la fenêtre, le vaisselier, le frigo, les gamelles du
// chat), le cellier (les bocaux, le casier à bouteilles, le lave-linge), la salle de bain (la baignoire à pattes, le lavabo
// sur son meuble), les toilettes (la chasse d'eau haute), le séjour (la cheminée de tuffeau et son feu, le canapé, les deux
// fauteuils, la bibliothèque, le secrétaire, l'horloge comtoise, le sapin de Noël : on est en décembre), le salon de
// musique (le piano droit, la bibliothèque, le gramophone ; c'était la chambre avant l'étage). Coordonnées du monde (la
// maison n'est pas tournée).
//
// La passe du 28/12/2026 (Teddy : « L'intérieur de la maison doit être polishé aussi attention ») : les meubles aux arêtes
// abattues, les fenêtres et leurs rideaux à plis, le jour qui entre par les vitres, les lampes qu'on allume pièce par pièce
// selon l'heure (leurs abat-jour, leurs halos), le feu qui danse et éclaire le séjour, les rais du soleil au sol, l'ombre de
// contact sous chaque meuble, la comtoise qui sonne ; ce qu'on touche : une lampe, le feu, les photos (fiche maison.md).
//
// Ce module : le plan (`MAISON`, `PIECES`, ses portes), l'intérieur construit une fois (`interieurMaison`, appelé par
// monde.js) et la maison côté jeu (`Maison` : la porte, le lit, la caméra, ce qui vit dedans).
import * as THREE from 'three';
import { B, C, S, UNI, T, MAT, SOLEIL, Plages, teinter, fusion, indexer, compacter, texturePeinte } from './modeles.js';
import { ETAT } from './meteo.js';
import { $, lisse, mix, heureDe } from './outils.js';
import { etage } from './relief.js';

// l'intérieur du rez-de-chaussée (faces des murs de 45 cm), la hauteur sous plafond
export const MAISON = { x0: -107.55, x1: -92.45, z0: -72.55, z1: -59.45, HP: 2.75, cx: -100, cz: -66 };
// les pièces (rectangles entre les faces des cloisons) ; l'entrée a deux morceaux (le vestibule, le couloir du fond)
export const PIECES = {
  cuisine: [[-107.55, -66.24, -101.66, -59.45]],
  cellier: [[-107.55, -72.55, -104.66, -66.36]],
  sdb: [[-104.54, -72.55, -101.66, -66.36]],
  entree: [[-101.54, -66.54, -98.46, -59.45, { n: [-101.54, -98.46] }], [-101.54, -70.84, -99.76, -66.54, { s: [-101.54, -99.76] }]], // (le vestibule ouvert sur le couloir et sur l'escalier)
  wc: [[-101.54, -72.55, -99.36, -70.96]],
  sejour: [[-98.34, -66.15, -92.45, -59.45]],
  musique: [[-98.34, -72.55, -92.45, -66.45]],
};
// l'étage : son plancher (y), sa hauteur sous plafond ; au-dessus de 1,5 m (bascule), on est à l'étage (relief.js : sol ;
// les boîtes de chaque niveau, monde.js : maisonCreuse)
export const ETAGE = { y: 3.0, HP: 2.6, bascule: 1.5 };
// l'escalier : une volée droite de seize marches (18,75 cm, giron de 28 cm), large de 1,18 m, ouverte sur l'entrée (en bas, au sud) au
// palier (en haut, au nord), entre la cloison du couloir et le mur de refend
export const ESCALIER = { x0: -99.64, x1: -98.46, zBas: -66.7, zHaut: -70.84, n: 16 };
export const surEscalier = (x, z) => x > ESCALIER.x0 - 0.05 && x < ESCALIER.x1 + 0.05 && z < ESCALIER.zBas && z > ESCALIER.zHaut;
// le sol de la maison (relief.js : sol) : sur l'escalier, une pente douce de la première marche au palier (les marches sont
// dessinées) ; à l'étage, son plancher ; au rez-de-chaussée, null (le sol d'ici)
export function solMaison(x, z, y) {
  if (surEscalier(x, z)) return ETAGE.y * Math.min(1, Math.max(0, (ESCALIER.zBas - z) / (ESCALIER.zBas - ESCALIER.zHaut)));
  return y > ETAGE.bascule ? ETAGE.y : null;
}
etage({ x0: -108, z0: -73, x1: -92, z1: -59, sol: solMaison });
// les pièces de l'étage ; le palier a trois morceaux autour de la cage de l'escalier (le haut des marches, la galerie le
// long de la rampe, le bout côté cour)
export const PIECES_HAUT = {
  palier: [[-101.54, -72.55, -98.46, -70.84, { s: [-101.54, -98.46] }], [-101.54, -70.84, -99.76, -66.6, { n: [-101.54, -99.76], s: [-101.54, -99.76], e: [-70.84, -66.6] }],
    [-101.54, -66.6, -98.46, -59.45, { n: [-101.54, -98.46] }]],
  chambre: [[-98.34, -72.55, -92.45, -66.36]],
  bureau: [[-98.34, -66.24, -92.45, -59.45]],
  lingerie: [[-107.55, -66.24, -101.66, -59.45]],
  toilette: [[-107.55, -72.55, -101.66, -66.36]],
};
// une pièce, d'après un point (null : dehors, ou dans un mur) ; y : à l'étage au-dessus de 1,5 m
export function pieceDe(x, z, m = 0, y = 0) {
  const P = y > ETAGE.bascule ? PIECES_HAUT : PIECES;
  for (const k in P) for (const [x0, z0, x1, z1] of P[k]) if (x > x0 + m && x < x1 - m && z > z0 + m && z < z1 - m) return k;
  return null;
}
// dans l'emprise de la maison (murs compris) ?
export const dansMaison = (x, z, m = 0) => x > -108 - m && x < -92 + m && z > -73 - m && z < -59 - m;
// les portes entre deux pièces : le point de chaque côté (le chat y passe, on y passe à pied)
// le panier du chien, devant le feu (chien.js : la nuit, il y dort couché, les pattes repliées ; y : le dessus du coussin)
export const PANIER_CHIEN = { x: -95.42, z: -64.98, h: Math.PI / 2, y: 0.1, px: -95.3 }; // (x : le chien, reculé ; px : le panier)
export const PORTES = [
  { a: 'entree', b: 'cuisine', pa: [-101.0, -63.4], pb: [-102.2, -63.4] },
  { a: 'entree', b: 'sejour', pa: [-99.0, -63.4], pb: [-97.8, -63.4] },
  { a: 'cuisine', b: 'cellier', pa: [-105.95, -65.8], pb: [-105.95, -66.8] },
  { a: 'entree', b: 'sdb', pa: [-101.1, -68.6], pb: [-102.1, -68.6] },
  { a: 'entree', b: 'wc', pa: [-100.65, -70.4], pb: [-100.65, -71.4] },
  { a: 'sejour', b: 'musique', pa: [-97.4, -65.75], pb: [-97.4, -66.9] },
];
export const PORTES_HAUT = [
  { a: 'palier', b: 'lingerie', pa: [-101.1, -62.0], pb: [-102.1, -62.0] },
  { a: 'palier', b: 'toilette', pa: [-101.1, -68.7], pb: [-102.1, -68.7] },
  { a: 'palier', b: 'chambre', pa: [-98.95, -71.7], pb: [-97.9, -71.7] },
  { a: 'palier', b: 'bureau', pa: [-98.9, -62.0], pb: [-97.9, -62.0] },
];
// les ouvertures des cloisons : [coordonnée du mur, centre, largeur, hauteur, axe du mur]. Depuis le 29/12/2026 (Teddy : « un
// intérieur de maison plus grand et plus facile à arpenter »), 1,6 m partout, à deux vantaux ; et l'entrée n'est plus un couloir
// entre quatre portes : la cuisine, l'entrée et le séjour ne font qu'une pièce de vie, sous deux poutres maîtresses (HO :
// la hauteur de ces deux grandes baies). Le personnage fait 68 cm de large (pieton.js : r). Banc « circuler »
const H_PORTE = 2.05, HO = 2.5, REFEND = -66.3, BAIE = [-63.375, 5.55];
const PORTES_MURS = [[-101.6, ...BAIE, HO, 'z'], [-98.4, ...BAIE, HO, 'z'], [-101.6, -68.6, 1.6, H_PORTE, 'z'], [REFEND, -105.95, 1.6, H_PORTE, 'x'],
  [-70.9, -100.65, 1.6, H_PORTE, 'x'], [REFEND, -97.4, 1.6, H_PORTE, 'x']];
const PORTES_MURS_H = [[-101.6, -62.0, 1.6, H_PORTE, 'z'], [-101.6, -68.7, 1.6, H_PORTE, 'z'], [-98.4, -71.7, 1.6, H_PORTE, 'z'], [-98.4, -62.0, 1.6, H_PORTE, 'z']];
const epais = (c, x) => c === REFEND && x > -98.4; // (le refend du séjour : 30 cm, la cheminée y est adossée ; le reste, des cloisons de 12 cm)
// l'ordinateur de la maison, dans le bureau de l'étage (Teddy, 23/12/2026 : « un PC utilisable dans la maison, dans son
// bureau ») : le même que celui du bureau du chai (pc.js). devant : où l'on se tient avant de s'asseoir ; chaise : assis,
// face au mur sud ; portable : ce que la caméra regarde ; prise : la caméra derrière l'épaule
export const POSTE = { y: ETAGE.y, devant: { x: -95.3, z: -64.85 }, chaise: { x: -96.2, z: -64.85, h: Math.PI }, portable: { x: -96.2, y: ETAGE.y + 0.9, z: -65.79 }, prise: { x: -95.65, y: ETAGE.y + 1.55, z: -63.96 } };
// la porte d'entrée : dehors, le seuil, dedans (gestes.js : passer ; cap : vers l'intérieur, le nord) ; la chatière
export const ENTREE = { dehors: { x: -100, z: -58.3 }, seuil: { x: -100, z: -59.25 }, dedans: { x: -100, z: -60.45 }, cap: Math.PI };
export const CHATIERE = { x: -99.78, dehors: [-99.78, -58.5], dedans: [-99.78, -60.0], z: -59.09 };
// le lit, à l'étage : on s'assoit sur son bord (gestes.js : asseoir ; devant, la chaise ; y : le plancher), on s'y couche
export const LIT = { devant: { x: -93.75, z: -70.2 }, chaise: { x: -93.75, z: -69.57, h: Math.PI }, etq: { x: -93.75, y: ETAGE.y + 1.3, z: -69.2 }, y: ETAGE.y };
// le canapé, face au feu : on s'y assoit (3 heures : main.js, attendre)
export const CANAPE = { devant: { x: -95.15, z: -63.35 }, chaise: { x: -95.15, z: -62.62, h: Math.PI }, etq: { x: -95.15, y: 1.35, z: -62.7 }, y: 0 };
// les coins du chat dedans (chat.js) : un perchoir (y : sa hauteur ; sol : où il saute pour en descendre ; pied : où il
// prend son élan) ou un coin par terre
export const COINS_CHAT = [
  { nom: 'fauteuil', x: -92.92, z: -64.25, y: 0.5, h: -Math.PI / 2, pied: [-93.55, -64.25], sol: [-93.55, -64.25], perche: true },
  { nom: 'canape', x: -96.05, z: -62.45, y: 0.55, h: Math.PI, pied: [-96.05, -63.15], sol: [-96.05, -63.15], perche: true },
  { nom: 'fenetre', x: -96.8, z: -59.24, y: 1.1, h: 0, pied: [-96.8, -60.2], sol: [-96.8, -60.2], perche: true },
  { nom: 'piano', x: -92.78, z: -69.35, y: 1.3, h: -Math.PI / 2, pied: [-93.75, -68.75], sol: [-93.75, -68.75], perche: true }, // (sur le piano droit)
  { nom: 'coussin', x: -93.85, z: -65.55, h: -0.4, perche: false },
  { nom: 'tapis', x: -94.25, z: -64.95, h: Math.PI, perche: false }, // (à côté du panier du chien)
  { nom: 'gamelles', x: -102.6, z: -65.45, h: Math.PI, perche: false, mange: true },
  { nom: 'cuisine', x: -103.0, z: -61.2, h: 0.3, perche: false },
];

const BOIS = '#6e5a44', CHENE = '#5e4a36', CHENE_C = '#9a7b55', NOYER = '#8f6a44', PEINT = '#ebe5d6', PLAFOND = '#efeae0';
const TUFFEAU = '#ebe0c6', TOMETTE = '#b9734f', PARQUET = '#a98a62', PARQUET2 = '#b08d63', FAIENCE = '#e3e5e3', DAMIER = '#dcdad3';
const LAITON = '#c9a55a', FONTE = '#2b2b2e', EMAIL = '#efe9da', LIN = '#e8e6df', EDREDON = '#7d8a99', VELOURS = '#8f9a82';
const ROUILLE = '#a5583a', ROUGE = '#9e3b32', VERT_SAPIN = '#2f5a35';

// les interrupteurs : le rang de chaque pièce dans UNI.uLampes (modeles.js, definirInterieur : vie)
export const BITS = { cuisine: 0, cellier: 1, sdb: 2, wc: 3, entree: 4, sejour: 5, musique: 6, palier: 7, chambre: 8, bureau: 9, lingerie: 10, toilette: 11 };

// Un pavé aux arêtes abattues (r : le chanfrein) : six faces, douze chanfreins, huit coins ; 44 triangles. Les meubles ne
// sont plus des boîtes : chaque arête accroche la lumière.
function chanf(w, h, d, r, c, x, y, z, ry = 0) {
  const a = w / 2, b = h / 2, e = d / 2, V = [];
  const K = (sx, sy, sz, ax) => [sx * (a - (ax === 0 ? 0 : r)), sy * (b - (ax === 1 ? 0 : r)), sz * (e - (ax === 2 ? 0 : r))];
  const T3 = (p, q, t) => {
    const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = t[0] - p[0], vy = t[1] - p[1], vz = t[2] - p[2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    if (nx * (p[0] + q[0] + t[0]) + ny * (p[1] + q[1] + t[1]) + nz * (p[2] + q[2] + t[2]) < 0) V.push(p, t, q); else V.push(p, q, t);
  };
  const Q4 = (p, q, t, u) => { T3(p, q, t); T3(p, t, u); };
  for (const s of [-1, 1]) {
    Q4(K(s, -1, -1, 0), K(s, 1, -1, 0), K(s, 1, 1, 0), K(s, -1, 1, 0));
    Q4(K(-1, s, -1, 1), K(1, s, -1, 1), K(1, s, 1, 1), K(-1, s, 1, 1));
    Q4(K(-1, -1, s, 2), K(1, -1, s, 2), K(1, 1, s, 2), K(-1, 1, s, 2));
    for (const t of [-1, 1]) {
      Q4(K(-1, s, t, 1), K(1, s, t, 1), K(1, s, t, 2), K(-1, s, t, 2));
      Q4(K(s, -1, t, 0), K(s, 1, t, 0), K(s, 1, t, 2), K(s, -1, t, 2));
      Q4(K(s, t, -1, 0), K(s, t, 1, 0), K(s, t, 1, 1), K(s, t, -1, 1));
      for (const u of [-1, 1]) T3(K(s, t, u, 0), K(s, t, u, 1), K(s, t, u, 2));
    }
  }
  const N = V.length, P = new Float32Array(N * 3), No = new Float32Array(N * 3), co = Math.cos(ry), si = Math.sin(ry);
  for (let i = 0; i < N; i++) { const q = V[i]; P[i * 3] = q[0] * co + q[2] * si + x; P[i * 3 + 1] = q[1] + y; P[i * 3 + 2] = q[2] * co - q[0] * si + z; }
  for (let i = 0; i < N * 3; i += 9) {
    const ux = P[i + 3] - P[i], uy = P[i + 4] - P[i + 1], uz = P[i + 5] - P[i + 2], vx = P[i + 6] - P[i], vy = P[i + 7] - P[i + 1], vz = P[i + 8] - P[i + 2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    for (let k = 0; k < 9; k += 3) { No[i + k] = nx; No[i + k + 1] = ny; No[i + k + 2] = nz; }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(No, 3));
  return teinter(g, c);
}
// (le chanfrein d'après la plus petite cote : rien sous 3,5 cm, les livres, les plaques, les tapis restent des pavés)
const pave = (w, h, d, c, x, y, z, ry = 0) => { const m = Math.min(w, h, d); return m < 0.035 || Math.max(w, h, d) > 4.6 ? B(w, h, d, c, x, y, z, ry) : chanf(w, h, d, Math.min(0.005 + m * 0.07, 0.022), c, x, y, z, ry); };

/* ------------------------------------------------------------ l'intérieur, construit une fois (monde.js)
   Rend { G : les géométries (MAT), boites : les collisions [x0, z0, x1, z1] (murs, cloisons et meubles), murs : celles des
   murs seuls (la caméra), lumiere : definirInterieur, anim : ce qui bouge (repères), porte : la porte d'entrée }. */
export function interieurMaison() {
  // (G : ce qu'on dessine à tous les paliers ; DETAILS : les petits objets, un maillage à part, caché aux paliers bas. G change
  // de cible le temps d'un `G = DETAILS; ... G = BASE;`)
  const t0 = performance.now(), BASE = [], DETAILS = []; let G = BASE;
  const boites = [], murs = [], mursH = [], mursE = [], { x0: X0, x1: X1, z0: Z0, z1: Z1, HP } = MAISON, ET = ETAGE.y, YH = ET + ETAGE.HP;
  const box = (x0, y0, z0, x1, y1, z1, c) => G.push(pave(x1 - x0, y1 - y0, z1 - z0, c, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  const brut = (x0, y0, z0, x1, y1, z1, c) => G.push(B(x1 - x0, y1 - y0, z1 - z0, c, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  // (les empreintes des meubles : leur ombre de contact, Maison ; les lampes : leur lueur et leur place dans la lumière)
  const OMBRES = [], LAMPES = []; let enMur = false;
  const lampe = (piece, x, y, z, rt, rb, h, o = {}) => LAMPES.push({ bit: BITS[piece], x, y, z, rt, rb, h, ...o });
  // (les boîtes : [x0, z0, x1, z1, niveau] ; 'bas' n'arrête qu'au rez-de-chaussée, 'haut' qu'à l'étage ; murs, mursH : celles
  // des murs pour la caméra, en bas et à l'étage ; mursE : sur l'escalier)
  const col = (x0, z0, x1, z1, n = 'bas') => { const b = [Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1), n]; boites.push(b); if (!enMur) OMBRES.push(b); };
  const mur = (x0, z0, x1, z1, n = 'bas') => { enMur = true; col(x0, z0, x1, z1, n); enMur = false; (n === 'haut' ? mursH : murs).push([Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)]); };
  // un repère tourné : (lx, lz) autour de (x, z), lz vers l'avant (cap h)
  const R = (x, z, h) => (lx, lz) => [x + lx * Math.cos(h) + lz * Math.sin(h), z - lx * Math.sin(h) + lz * Math.cos(h)];
  const bx = (r, h, w, hh, d, c, lx, y, lz) => { const [X, Z] = r(lx, lz); G.push(pave(w, hh, d, c, X, y, Z, h)); };
  const cy = (r, ra, rb, hh, c, lx, y, lz, seg = 8) => { const [X, Z] = r(lx, lz); G.push(C(ra, rb, hh, seg, c, X, y, Z)); };
  const sp = (r, ra, c, lx, y, lz, sx = 1, sy = 1, sz = 1) => { const [X, Z] = r(lx, lz); G.push(S(ra, c, X, y, Z, sx, sy, sz)); };
  // l'emprise d'un meuble (cap multiple d'un quart de tour) : w de large, d de profond, autour de (lx, lz)
  const emprise = (r, h, w, d, lx = 0, lz = 0, n = 'bas') => { const [X, Z] = r(lx, lz), q = Math.abs(Math.sin(h)) > 0.5; col(X - (q ? d : w) / 2, Z - (q ? w : d) / 2, X + (q ? d : w) / 2, Z + (q ? w : d) / 2, n); };

  // un groupe de meubles posé ailleurs : ce que fn dessine glisse de (dx, dz) ; miroir : retourné d'abord dans le sens nord-sud
  // (z devient miroir - z : la pièce change de côté de la maison, ses meubles gardent leur mur). Tout suit : les formes, les
  // boîtes, les murs de la caméra, les lampes. Les groupes s'emboîtent (les glissements s'ajoutent).
  const decale = (dx, dz, fn, miroir = null) => {
    const L = [BASE, DETAILS, boites, murs, mursH, LAMPES], n = L.map(l => l.length), Zd = z => (miroir === null ? z : miroir - z) + dz;
    fn();
    for (let k = 0; k < 2; k++) for (let i = n[k]; i < L[k].length; i++) {
      const g = L[k][i], P = g.attributes.position.array;
      for (let v = 0; v < P.length; v += 3) { P[v] += dx; P[v + 2] = Zd(P[v + 2]); }
      if (miroir === null) continue;
      if (g.attributes.normal) { const N = g.attributes.normal.array; for (let v = 2; v < N.length; v += 3) N[v] = -N[v]; }
      if (g.index) { const I = g.index.array; for (let t = 0; t < I.length; t += 3) { const a = I[t + 1]; I[t + 1] = I[t + 2]; I[t + 2] = a; } }
      else for (const nom in g.attributes) { const { array: A, itemSize: e } = g.attributes[nom]; for (let t = 0; t < A.length; t += 3 * e) for (let q = 0; q < e; q++) { const a = A[t + e + q]; A[t + e + q] = A[t + 2 * e + q]; A[t + 2 * e + q] = a; } }
    }
    for (let k = 2; k < 5; k++) for (let i = n[k]; i < L[k].length; i++) { const b = L[k][i], a = Zd(b[1]), c = Zd(b[3]); b[0] += dx; b[2] += dx; b[1] = Math.min(a, c); b[3] = Math.max(a, c); }
    for (let i = n[5]; i < LAMPES.length; i++) { LAMPES[i].x += dx; LAMPES[i].z = Zd(LAMPES[i].z); }
  };
  // un rouleau couché dans le repère d'un meuble (enLong : le long de sa profondeur) : accoudoirs, dossiers
  const rl = (r, h, ra, L, c, lx, y, lz, enLong) => { const [X, Z] = r(lx, lz), q = Math.abs(Math.sin(h)) > 0.5; G.push(C(ra, ra, L, 10, c, X, y, Z, enLong !== q ? 'z' : 'x')); };
  const bl = (r, ra, c, lx, y, lz, sx, sy, sz, h) => { const [X, Z] = r(lx, lz), q = Math.abs(Math.sin(h)) > 0.5; G.push(S(ra, c, X, y, Z, q ? sz : sx, sy, q ? sx : sz, 1)); };
  // une chaise paillée (cap h : vers où l'on regarde assis), ses barreaux, son dossier à trois traverses
  const chaise = (x, z, h, yb = 0, n = 'bas', bois = CHENE_C, assise = '#d2b06a') => {
    const f = R(x, z, h);
    bx(f, h, 0.42, 0.04, 0.4, assise, 0, yb + 0.46, 0);
    for (const sx of [-1, 1]) { bx(f, h, 0.04, 0.45, 0.04, bois, sx * 0.18, yb + 0.225, 0.17); bx(f, h, 0.04, 0.94, 0.04, bois, sx * 0.18, yb + 0.47, -0.18); bx(f, h, 0.03, 0.03, 0.32, bois, sx * 0.18, yb + 0.2, 0); }
    for (const y of [0.62, 0.76, 0.89]) bx(f, h, 0.34, 0.05, 0.02, bois, 0, yb + y, -0.18);
    bx(f, h, 0.34, 0.03, 0.03, bois, 0, yb + 0.2, 0.17);
    emprise(f, h, 0.44, 0.44, 0, 0, n);
  };
  // un cadre au mur (ax : 'x', un mur d'x constant ; s : vers où il regarde), son image ; dans les petits objets
  const cadre = (x, y, z, w, h, ax, s, bord, image) => {
    const a = Math.min(s * 0.014, s * 0.034), b = Math.max(s * 0.014, s * 0.034), i0 = s > 0 ? b : a - 0.004, m = 0.035, G0 = G; G = DETAILS;
    if (ax === 'x') { brut(x + a, y - h / 2, z - w / 2, x + b, y + h / 2, z + w / 2, bord); brut(x + i0, y - h / 2 + m, z - w / 2 + m, x + i0 + 0.004, y + h / 2 - m, z + w / 2 - m, image); }
    else { brut(x - w / 2, y - h / 2, z + a, x + w / 2, y + h / 2, z + b, bord); brut(x - w / 2 + m, y - h / 2 + m, z + i0, x + w / 2 - m, y + h / 2 - m, z + i0 + 0.004, image); }
    G = G0;
  };

  // une étagère au mur (ax 'x' : le long de x, contre un mur de z constant c ; s : vers la pièce), ses consoles, ce qu'elle
  // porte (dans les petits objets) : ['b', couleur] un bocal, ['p'] un pot, ['c'] une boîte, ['s'] une boule
  const etagere = (ax, c, a, b, y, s, objets) => {
    const P = (u, e) => (ax === 'x' ? [u, c + s * e] : [c + s * e, u]), q = (u0, u1, e0, e1, y0, y1, col) => { const [xa, za] = P(u0, e0), [xb, zb] = P(u1, e1); brut(Math.min(xa, xb), y0, Math.min(za, zb), Math.max(xa, xb), y1, Math.max(za, zb), col); };
    q(a, b, 0, 0.18, y - 0.025, y, CHENE_C); for (const u of [a + 0.08, b - 0.1]) q(u, u + 0.02, 0, 0.14, y - 0.14, y - 0.025, CHENE_C);
    const G0 = G; G = DETAILS;
    objets.forEach(([t, col], i) => { const [X, Z] = P(a + (b - a) * (i + 0.5) / objets.length, 0.09);
      G.push(t === 'b' ? C(0.05, 0.05, 0.14, 8, col, X, y + 0.07, Z) : t === 'p' ? C(0.075, 0.06, 0.1, 10, col, X, y + 0.05, Z) : t === 'c' ? B(0.11, 0.15, 0.1, col, X, y + 0.075, Z) : S(0.06, col, X, y + 0.06, Z)); });
    G = G0;
  };

  /* -- les murs : les cloisons (12 cm), le refend du séjour (30 cm, la cheminée y est adossée), leurs portes ; les murs de
     tuffeau de la maison (monde.js) arrêtent déjà : ici, leurs boîtes pour la caméra. Chaque niveau a les siens (n : 'bas',
     de 0 à 2,75 m ; 'haut', du plafond du bas à celui de l'étage) ; les boîtes de l'un n'arrêtent pas qui est à l'autre */
  const CL = 0.06, CLOISON = '#e4ddd0';
  for (const m of [[-108, -73, -92, Z0], [-108, Z1, -92, -59], [-108, -73, X0, -59], [X1, -73, -92, -59]]) { murs.push(m); mursH.push(m); mursE.push(m); }
  // une cloison (axe 'z' : le long de z, en x = c ; 'x' : le long de x, en z = c), de a à b, percée de portes [centre,
  // largeur, hauteur] (le linteau au-dessus) ; fermee : la porte est dessinée fermée, la cloison arrête quand même ; n : le
  // niveau (à l'étage, la cloison monte du plafond du bas, sous le plancher, jusqu'au plafond de l'étage)
  const cloison = (axe, c, a, b, trous = [], ep = CL, fermee = false, n = 'bas') => {
    const y0 = n === 'haut' ? HP : 0, y1 = n === 'haut' ? YH : HP, ys = n === 'haut' ? ET : 0;
    const pave = (u0, u1, v0, v1) => (axe === 'z' ? brut(c - ep, v0, u0, c + ep, v1, u1, CLOISON) : brut(u0, v0, c - ep, u1, v1, c + ep, CLOISON));
    const bloc = (u0, u1) => (axe === 'z' ? mur(c - ep, u0, c + ep, u1, n) : mur(u0, c - ep, u1, c + ep, n));
    let p = a;
    for (const [m, l, hp] of [...trous].sort((s, t) => s[0] - t[0])) {
      const q = m - l / 2;
      if (q > p + 0.01) { pave(p, q, y0, y1); bloc(p, q); }
      pave(q, m + l / 2, ys + hp, y1); if (fermee) bloc(q, m + l / 2);
      if (n === 'haut') pave(q, m + l / 2, y0, ys); // (sous le seuil, l'épaisseur du plancher)
      p = m + l / 2;
    }
    if (b > p + 0.01) { pave(p, b, y0, y1); bloc(p, b); }
  };
  const trousMur = (L, c, ax) => L.filter(p => p[0] === c && p[4] === ax).map(p => [p[1], p[2], p[3]]);
  const PB = (c, ax) => trousMur(PORTES_MURS, c, ax), PHt = (c, ax) => trousMur(PORTES_MURS_H, c, ax);
  cloison('z', -101.6, Z0, Z1, PB(-101.6, 'z'));                 // A : cuisine, salle de bain | entrée
  cloison('z', -98.4, Z0, Z1, PB(-98.4, 'z'));                   // B : entrée | séjour, salon de musique
  cloison('z', -99.7, -70.84, -66.6);                            // C : l'escalier | le couloir
  cloison('z', -99.3, Z0, -70.96);                               // C' : le dessous du palier | les toilettes
  cloison('x', REFEND, X0, -101.66, PB(REFEND, 'x').filter(t => t[0] < -101)); // D : cuisine | cellier, salle de bain
  cloison('z', -104.6, Z0, -66.36);                              // E : cellier | salle de bain
  cloison('x', -70.9, -101.54, -98.46, PB(-70.9, 'x'));          // W : les toilettes, le fond de l'escalier
  cloison('x', REFEND, -98.34, X1, PB(REFEND, 'x').filter(t => t[0] > -99), 0.15); // le refend : séjour | salon de musique
  // l'étage : le palier au milieu (au-dessus de l'entrée et de la cage), la lingerie et la salle d'eau à l'ouest, la chambre
  // (en haut des marches) et le bureau à l'est
  cloison('z', -101.6, Z0, Z1, PHt(-101.6, 'z'), CL, false, 'haut'); // palier | salle d'eau, lingerie
  cloison('x', REFEND, X0, -101.66, [], CL, false, 'haut');                                         // lingerie | salle d'eau
  cloison('z', -98.4, Z0, Z1, PHt(-98.4, 'z'), CL, false, 'haut');  // palier, cage | chambre, bureau
  cloison('x', REFEND, -98.34, X1, [], CL, false, 'haut');                                          // chambre | bureau
  // la rampe autour de la cage (le long de la galerie, au bout côté cour) : elle arrête à l'étage
  enMur = true; col(-99.74, -70.87, -99.66, -66.53, 'haut'); col(-99.74, -66.61, -98.46, -66.53, 'haut'); enMur = false;
  // (la caméra sur l'escalier : entre ses deux murs, sans reculer dans l'entrée)
  mursE.push([-99.76, -70.84, -99.64, -66.5], [-98.46, -73, -98.34, -59], [-99.76, -66.62, -98.34, -66.5]);
  // les fenêtres des murs de la maison : x, et le côté (à l'étage, cinq de chaque côté : au-dessus de la porte aussi)
  const FEN = { s: [-106.4, -103.2, -96.8, -93.6], n: [-106.4, -103.2, -100, -96.8, -93.6] }, FY0 = 1.08, FY1 = 2.42, FW = 0.98;
  const FEN_H = { s: [-106.4, -103.2, -100, -96.8, -93.6], n: [-106.4, -103.2, -100, -96.8, -93.6] }, FY0_H = 0.88, FY1_H = 2.22; // (monde.js : à 4,55 m, au plancher près)
  // les trous de chaque côté de chaque pièce, pour habiller ses murs : [côté, centre, largeur, bas, haut] (hauteurs depuis le
  // plancher du niveau)
  const trousDe = (q, cote, n) => {
    const T = [], [x0, z0, x1, z1] = q, le = (c, m, l, b, h) => T.push([m, l, b, h]), haut = n === 'haut', F = haut ? FEN_H : FEN, f0 = haut ? FY0_H : FY0, f1 = haut ? FY1_H : FY1;
    const surX = cote === 's' || cote === 'n', c = { s: z1, n: z0, e: x1, o: x0 }[cote], a = surX ? x0 : z0, b = surX ? x1 : z1;
    const dans = m => m > a - 0.01 && m < b + 0.01;
    if (q[4] && q[4][cote]) { const [u0, u1] = q[4][cote]; le(c, (u0 + u1) / 2, u1 - u0, 0, HP + 1); } // (ouvert sur l'autre morceau de la pièce)
    if (cote === 's' && Math.abs(c - Z1) < 0.01) { for (const x of F.s) if (dans(x)) le(c, x, FW, f0, f1); if (!haut && dans(-100)) le(c, -100, 1.15, 0, 2.25); }
    if (cote === 'n' && Math.abs(c - Z0) < 0.01) for (const x of F.n) if (dans(x)) le(c, x, FW, f0, f1);
    for (const [cc, m, l, h, ax] of haut ? PORTES_MURS_H : PORTES_MURS) if (ax === (surX ? 'x' : 'z') && Math.abs(cc - c) < 0.2 && dans(m)) le(c, m, l, 0, h);
    return T;
  };

  /* -- habiller une pièce : le sol (parquet, tomettes, carrelage), le plafond (ses poutres en bas), la peau des murs (la
     peinture à la chaux, le papier peint ancien, la faïence ; le lambris de chêne peint et sa cimaise), les plinthes. n : le
     niveau (à l'étage, tout part du plancher ; dessous, l'épaisseur du plancher) */
  const habiller = (q, o, n = 'bas') => {
    const [x0, z0, x1, z1] = q, w = x1 - x0, d = z1 - z0, yb = n === 'haut' ? ET : 0, hp = n === 'haut' ? ETAGE.HP : HP;
    const typeSol = o.sol === TOMETTE ? T.tomette : o.sol === DAMIER ? T.carrelage : T.parquet;
    G.push(teinter(B(w, 0.03, d, o.sol, (x0 + x1) / 2, yb + 0.015, (z0 + z1) / 2), o.sol, typeSol));
    if (n === 'haut') box(x0, HP + 0.04, z0, x1, ET, z1, '#5a4a3a');
    G.push(teinter(B(w, 0.04, d, PLAFOND, (x0 + x1) / 2, yb + hp + 0.02, (z0 + z1) / 2), PLAFOND, T.murBureau));
    // les poutres, dans le petit sens de la pièce, tous les 85 cm (en bas) ; à l'étage, une corniche moulurée
    const long = w > d, nP = Math.max(1, Math.round((long ? w : d) / 0.85) - 1);
    if (o.poutres !== false && n === 'bas') for (let i = 1; i <= nP; i++) {
      const t = i / (nP + 1);
      if (long) box(x0 + w * t - 0.08, HP - 0.2, z0, x0 + w * t + 0.08, HP, z1, CHENE); else box(x0, HP - 0.2, z0 + d * t - 0.08, x1, HP, z0 + d * t + 0.08, CHENE);
    }
    const typeMur = o.papier ? T.papierAncien : T.murBureau;
    for (const cote of ['s', 'n', 'e', 'o']) {
      const surX = cote === 's' || cote === 'n', c = { s: z1, n: z0, e: x1, o: x0 }[cote], f = { s: -1, n: 1, e: -1, o: 1 }[cote], a = surX ? x0 : z0, b = surX ? x1 : z1;
      const Tr = trousDe(q, cote, n).sort((s, t) => s[0] - t[0]), ep = 0.012, cc = c + f * ep / 2;
      const plaque = (u0, u1, y0, y1, e, coul, type) => {
        if (u1 - u0 < 0.005 || y1 - y0 < 0.005) return;
        const c0 = c + f * e[0], c1 = c + f * e[1], lo = Math.min(c0, c1), hi = Math.max(c0, c1);
        const g = surX ? B(u1 - u0, y1 - y0, hi - lo, coul, (u0 + u1) / 2, yb + (y0 + y1) / 2, (lo + hi) / 2) : B(hi - lo, y1 - y0, u1 - u0, coul, (lo + hi) / 2, yb + (y0 + y1) / 2, (u0 + u1) / 2);
        G.push(type == null ? g : teinter(g, coul, type));
      };
      const peau = (u0, u1, y0, y1, coul, type) => plaque(u0, u1, y0, y1, [0, ep], coul, type);
      const bandes = (u0, u1, y0, y1) => {
        // la faïence en bas (salle de bain, toilettes, salle d'eau), ou le lambris (et sa cimaise) ; le reste peint ou tapissé ;
        // la plinthe au pied
        const bas = o.faience || o.lambris || 0;
        if (bas && y0 < bas) {
          if (o.faience) peau(u0, u1, y0, Math.min(y1, bas), FAIENCE, T.carrelage);
          else { plaque(u0, u1, y0, Math.min(y1, bas), [0, 0.018], o.lambrisC || '#d6ccb8', T.murBureau); if (y1 >= bas) plaque(u0, u1, bas - 0.05, bas, [0, 0.033], o.lambrisC || '#d6ccb8', T.murBureau); } // (la cimaise 2 mm moins épaisse que le chambranle qui la coiffe à la porte)
          if (y1 > bas) peau(u0, u1, bas, y1, o.mur, typeMur);
        } else peau(u0, u1, y0, y1, o.mur, typeMur);
        if (y0 < 0.01 && !o.faience) plaque(u0, u1, 0.03, 0.15, [ep, ep + 0.022], o.plinthe || CHENE);
      };
      let p = a;
      for (const [m, l, y0, y1] of Tr) {
        const u0 = Math.max(a, m - l / 2), u1 = Math.min(b, m + l / 2);
        bandes(p, u0, 0, hp); if (y0 > 0.01) bandes(u0, u1, 0, y0); if (y1 < hp) bandes(u0, u1, y1, hp);
        p = Math.max(p, u1);
      }
      bandes(p, b, 0, hp);
      // (à l'étage, la corniche sous le plafond, sur tout le côté : les portes et les fenêtres s'arrêtent plus bas)
      if (n === 'haut' && !(q[4] && q[4][cote])) plaque(a, b, hp - 0.1, hp, [ep, ep + 0.05], PLAFOND, T.murBureau);
    }
  };
  const SOLS = {
    cuisine: { sol: TOMETTE, mur: '#ece0c6', lambris: 0.95, lambrisC: '#cfd4c0' }, cellier: { sol: TOMETTE, mur: '#e6dcc4', poutres: false }, sdb: { sol: DAMIER, mur: PEINT, faience: 1.45 },
    entree: { sol: TOMETTE, mur: '#ede6d4', lambris: 0.95, lambrisC: '#d9d2bd' }, wc: { sol: DAMIER, mur: PEINT, faience: 1.3, poutres: false },
    sejour: { sol: PARQUET, mur: '#e9dcc2', papier: true, lambris: 0.95, lambrisC: '#d9cfba' }, musique: { sol: PARQUET2, mur: '#dfe3d6', papier: true, lambris: 0.95, lambrisC: '#d3d5c6' },
  };
  const SOLS_H = {
    palier: { sol: PARQUET, mur: '#e6dcc6', papier: true, lambris: 0.9, lambrisC: '#d9d2bd' }, chambre: { sol: PARQUET2, mur: '#eedccf', papier: true, lambris: 0.9, lambrisC: '#e2d6c6' },
    bureau: { sol: PARQUET, mur: '#dfe0d2', papier: true, lambris: 0.95, lambrisC: '#cfc7b0' }, lingerie: { sol: TOMETTE, mur: '#e9e4d6', lambris: 0.95, lambrisC: '#d3d9d6' }, toilette: { sol: DAMIER, mur: '#e8ebe8', faience: 1.45 },
  };
  for (const k in PIECES) for (const q of PIECES[k]) habiller(q, SOLS[k]);
  for (const k in PIECES_HAUT) for (const q of PIECES_HAUT[k]) habiller(q, SOLS_H[k], 'haut');
  // les seuils des portes (le sol sous la cloison) et les embrasures des fenêtres : une tablette de chêne (le chat s'y
  // assoit, au séjour) ; les ébrasements des portes d'entrée et d'escalier ; à l'étage, de même
  for (const [c, m, l, , ax] of PORTES_MURS) { const e = epais(c, m) ? 0.16 : 0.07; if (ax === 'z') box(c - e, 0, m - l / 2, c + e, 0.035, m + l / 2, CHENE); else box(m - l / 2, 0, c - e, m + l / 2, 0.035, c + e, CHENE); }
  for (const [c, m, l] of PORTES_MURS_H) box(c - 0.07, ET - 0.03, m - l / 2, c + 0.07, ET + 0.005, m + l / 2, CHENE);
  box(-100.578, 0, Z1, -99.422, 0.04, -59.02, TUFFEAU);
  for (const x of FEN.s) box(x - FW / 2, FY0 - 0.04, Z1 - 0.03, x + FW / 2, FY0 + 0.003, -59.0, CHENE);
  for (const x of FEN.n) box(x - FW / 2, FY0 - 0.04, -73.0, x + FW / 2, FY0 + 0.003, Z0 + 0.03, CHENE);
  for (const x of FEN_H.s) box(x - FW / 2, ET + FY0_H - 0.04, Z1 - 0.03, x + FW / 2, ET + FY0_H + 0.003, -59.0, CHENE);
  for (const x of FEN_H.n) box(x - FW / 2, ET + FY0_H - 0.04, -73.0, x + FW / 2, ET + FY0_H + 0.003, Z0 + 0.03, CHENE);
  // les fenêtres côté pièce : le cadre de bois peint autour de l'embrasure, son allège ; la tringle de laiton et ses rideaux à
  // plis (longs, ou courts au-dessus d'un meuble), de la couleur de la pièce
  const fonce = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
  {
    const RID = { cuisine: ['#efe4cc', 1], sejour: ['#b89a6a', 0], musique: ['#b9b5a3', 0], chambre: ['#c7ac9e', 0], bureau: ['#9a9a82', 0], lingerie: ['#efe9dc', 1], palier: ['#d3c4a6', 1] };
    const fen = (x, s, yb, y0, y1) => {
      const zf = s > 0 ? Z1 : Z0, i = -s, o = RID[pieceDe(x, zf + i * 0.4, 0, yb + 1)], C0 = '#e6dfcf';
      const b = (xa, ya, za, xb, yb2, zb) => brut(Math.min(xa, xb), ya, Math.min(za, zb), Math.max(xa, xb), yb2, Math.max(za, zb), C0);
      for (const sx of [-1, 1]) b(x + sx * (FW / 2 + 0.004), yb + y0 - 0.05, zf + i * 0.013, x + sx * (FW / 2 + 0.075), yb + y1 + 0.075, zf + i * 0.04);
      b(x - FW / 2 - 0.075, yb + y1 + 0.004, zf + i * 0.013, x + FW / 2 + 0.075, yb + y1 + 0.075, zf + i * 0.041);
      b(x - FW / 2 - 0.09, yb + y0 - 0.115, zf + i * 0.013, x + FW / 2 + 0.09, yb + y0 - 0.045, zf + i * 0.046);
      if (!o) return;
      const [c, court] = o, yt = yb + y1 + 0.17, y0r = court ? yb + y0 - 0.17 : yb + 0.05, c2 = fonce(c, 0.86);
      G.push(C(0.011, 0.011, FW + 0.74, 6, LAITON, x, yt, zf + i * 0.1, 'x'));
      for (const sx of [-1, 1]) {
        G.push(S(0.022, LAITON, x + sx * (FW / 2 + 0.38), yt, zf + i * 0.1));
        for (let j = 0; j < 6; j++) { const cc = j % 2 ? c2 : c; G.push(teinter(B(0.06, yt - y0r + 0.02, 0.03, cc, x + sx * (FW / 2 + j * 0.058), (yt + y0r) / 2 - 0.01, zf + i * (j % 2 ? 0.118 : 0.088)), cc, T.tissu)); }
      }
    };
    for (const x of FEN.s) fen(x, 1, 0, FY0, FY1); for (const x of FEN.n) fen(x, -1, 0, FY0, FY1);
    for (const x of FEN_H.s) fen(x, 1, ET, FY0_H, FY1_H); for (const x of FEN_H.n) fen(x, -1, ET, FY0_H, FY1_H);
  }
  // les rais du soleil de décembre, bas, par les fenêtres du sud : la tache que chacune pose sur le sol de sa pièce (Maison
  // les montre par beau temps) ; [x, y, z, u, v] par sommet, rognée aux murs de la pièce
  const RAIS = [];
  {
    const rogner = (P, k, lim, sup) => { const R = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], da = sup ? lim - a[k] : a[k] - lim, db = sup ? lim - b[k] : b[k] - lim;
      if (da >= 0) R.push(a); if ((da >= 0) !== (db >= 0)) { const t = da / (da - db); R.push(a.map((v, j) => v + (b[j] - v) * t)); } } return R; };
    const rai = (x, w, ya, yb2, sol0, haut) => {
      const P0 = haut ? PIECES_HAUT : PIECES, zw = Z1 + 0.2, yf = sol0 + 0.062; let q = null;
      for (const k in P0) for (const r of P0[k]) if (x > r[0] && x < r[2] && Z1 - 0.3 > r[1] && Z1 - 0.3 < r[3]) q = r;
      if (!q) return;
      const RX = -0.3, RY = 0.8, RZ = 0.52, pr = (X, Y, u, v) => { const t = (Y - yf) / RY; return [X - RX * t, yf, zw - RZ * t, u, v]; }; // (plus haut que SOLEIL : la tache tombait sous le canapé et la table)
      let P = [pr(x - w, ya, 0, 0), pr(x + w, ya, 1, 0), pr(x + w, yb2, 1, 1), pr(x - w, yb2, 0, 1)];
      P = rogner(rogner(rogner(rogner(P, 0, q[0] + 0.03, false), 0, q[2] - 0.03, true), 2, q[1] + 0.03, false), 2, q[3] - 0.03, true);
      if (P.length >= 3) RAIS.push(P);
    };
    for (const x of FEN.s) rai(x, FW / 2 - 0.08, FY0 + 0.04, FY1 - 0.04, 0, false);
    rai(-100, 0.4, 1.4, 1.97, 0, false); // (le haut vitré de la porte)
    for (const x of FEN_H.s) rai(x, FW / 2 - 0.08, ET + FY0_H + 0.04, ET + FY1_H - 0.04, ET, true);
  }
  // les chambranles des portes (bois peint), côté de chaque pièce (leurs montants 4 mm dans le passage : à fleur du bout de
  // la cloison, ou de l'habillage du mur voisin à la porte de l'escalier, ils scintillaient ; le linteau 2 mm plus bas)
  for (const [L, yb] of [[PORTES_MURS, 0], [PORTES_MURS_H, ET]]) for (const [c, m, l, h, ax] of L) if (l < 3) for (const s of [-1, 1]) {
    const e = (epais(c, m) && !yb ? 0.16 : 0.075) * s, f = 0.05, a = Math.min(c + e, c + e + s * 0.02), b = Math.max(c + e, c + e + s * 0.02);
    if (ax === 'z') { box(a, yb, m - l / 2 - f, b, yb + h + f, m - l / 2 + 0.004, '#e4ddd0'); box(a, yb, m + l / 2 - 0.004, b, yb + h + f, m + l / 2 + f, '#e4ddd0'); box(a, yb + h - 0.002, m - l / 2 - f, b, yb + h + f, m + l / 2 + f, '#e4ddd0'); }
    else { box(m - l / 2 - f, yb, a, m - l / 2 + 0.004, yb + h + f, b, '#e4ddd0'); box(m + l / 2 - 0.004, yb, a, m + l / 2 + f, yb + h + f, b, '#e4ddd0'); box(m - l / 2 - f, yb + h - 0.002, a, m + l / 2 + f, yb + h + f, b, '#e4ddd0'); }
  }
  // les portes intérieures (à panneaux, peintes), rabattues à plat contre le mur, à côté de leur ouverture : elles ne barrent
  // ni la pièce ni le passage. c, ax : le mur ; ep : sa demi-épaisseur ; s : le côté de la pièce ; m, l : l'ouverture ; d : le
  // bout où est la charnière (-1, 1) ; yb : le plancher
  const rabattue = (c, ax, ep, s, m, l, d, yb = 0) => {
    const L = l / 2 - 0.08, u0 = m + d * (l / 2 + 0.06), u1 = u0 + d * L, a = Math.min(u0, u1), b = Math.max(u0, u1);
    const p = (ua, ub, y0, y1, e0, e1, col) => { const v0 = Math.min(c + s * e0, c + s * e1), v1 = Math.max(c + s * e0, c + s * e1); if (ax === 'z') box(v0, yb + y0, ua, v1, yb + y1, ub, col); else box(ua, yb + y0, v0, ub, yb + y1, v1, col); };
    p(a, b, 0.035, H_PORTE - 0.02, ep + 0.042, ep + 0.082, '#e4ddd0');
    for (const y of [0.55, 1.5]) p(a + 0.1, b - 0.1, y - 0.35, y + 0.35, ep + 0.038, ep + 0.088, '#d9d1c2');
    const uk = u1 - d * 0.08, vk = c + s * (ep + 0.115); G.push(S(0.03, LAITON, ax === 'z' ? vk : uk, yb + 1.0, ax === 'z' ? uk : vk));
  };
  const vantaux = (c, ax, ep, s, m, l, yb = 0) => { rabattue(c, ax, ep, s, m, l, -1, yb); rabattue(c, ax, ep, s, m, l, 1, yb); };
  vantaux(REFEND, 'x', CL, 1, -105.95, 1.6);                // le cellier (côté cuisine)
  vantaux(-101.6, 'z', CL, -1, -68.6, 1.6);                 // la salle de bain
  rabattue(REFEND, 'x', 0.15, -1, -97.4, 1.6, 1);           // le salon de musique (l'autre vantail, à l'équerre contre la cloison)
  // (les toilettes, et ce vantail : ouverts à l'équerre, contre le mur d'à côté)
  for (const [x, z1] of [[-101.5, -70.98], [-99.42, -70.98], [-98.3, -66.48]]) { box(x, 0.035, z1 - 0.72, x + 0.04, H_PORTE - 0.02, z1, '#e4ddd0'); for (const y of [0.55, 1.5]) box(x - 0.004, y - 0.35, z1 - 0.62, x + 0.046, y + 0.35, z1 - 0.1, '#d9d1c2'); G.push(S(0.03, LAITON, x < -99.4 && x > -99.5 ? x - 0.03 : x + 0.07, 1.0, z1 - 0.64)); }
  vantaux(-101.6, 'z', CL, -1, -62.0, 1.6, ET);             // la lingerie
  vantaux(-101.6, 'z', CL, -1, -68.7, 1.6, ET);             // la salle d'eau
  rabattue(-98.4, 'z', CL, 1, -71.7, 1.6, 1, ET);           // la chambre (un vantail ; l'autre, contre le mur du fond)
  box(-98.3, ET + 0.035, -72.52, -97.58, ET + H_PORTE - 0.02, -72.48, '#e4ddd0'); for (const y of [0.55, 1.5]) box(-98.2, ET + y - 0.35, -72.484, -97.68, ET + y + 0.35, -72.474, '#d9d1c2'); G.push(S(0.03, LAITON, -97.66, ET + 1.0, -72.45));
  vantaux(-98.4, 'z', CL, 1, -62.0, 1.6, ET);               // le bureau
  // les deux grandes baies de la pièce de vie : une poutre maîtresse de chêne sur deux poteaux à moitié pris dans la cloison
  for (const c of [-101.6, -98.4]) {
    const [m, l] = BAIE, a = m - l / 2, b = m + l / 2;
    box(c - 0.15, HO - 0.14, a - 0.11, c + 0.15, HO + 0.12, b + 0.11, CHENE_C); box(c - 0.07, HO + 0.12, a - 0.1, c + 0.07, HP - 0.006, b + 0.1, PEINT);
    for (const [u, k] of [[a, 1], [b, -1]]) { box(c - 0.14, 0.03, Math.min(u - 0.1 * k, u + 0.03 * k), c + 0.14, HO - 0.14, Math.max(u - 0.1 * k, u + 0.03 * k), CHENE_C); } // (3 cm devant le bout de la cloison, 4 cm devant ses faces, plinthe et cimaise comprises : au ras, les deux scintillaient)
  }

  /* -- l'escalier : seize marches de chêne (15 girons, le palier fait la dernière), leur nez arrondi, le tapis rouge et ses
     tringles de laiton ; la main courante le long du refend ; la cage peinte du sol au plafond de l'étage ; en haut, la
     rampe à balustres tournés autour de la trémie, ses poteaux */
  {
    const E = ESCALIER, g = (E.zBas - E.zHaut) / (E.n - 1), r = ET / E.n, xm = (E.x0 + E.x1) / 2;
    for (let i = 0; i < E.n - 1; i++) {
      const za = E.zBas - i * g, zb = za - g, y = (i + 1) * r;
      box(E.x0, Math.max(0, y - 0.6), zb, E.x1, y - 0.035, za, '#6a523d');
      box(E.x0, y - 0.035, zb, E.x1, y, za + 0.025, CHENE_C);
      box(E.x0 + 0.13, y, zb, E.x1 - 0.13, y + 0.006, za + 0.02, '#8e3b2e'); box(E.x0 + 0.13, y - r + 0.005, za + 0.02, E.x1 - 0.13, y - 0.035, za + 0.028, '#8e3b2e');
      G.push(C(0.006, 0.006, E.x1 - E.x0 - 0.22, 5, LAITON, xm, y - r + 0.03, za + 0.03, 'x'));
    }
    // (sous les marches, le limon : la cage ne laisse rien voir dessous)
    box(E.x0, 0, E.zHaut, E.x1, 0.03, E.zBas - 0.003, '#4a3a2c'); // (3 mm derrière la première contremarche)
    const a = Math.atan2(ET, E.zBas - E.zHaut), L = Math.hypot(ET, E.zBas - E.zHaut);
    G.push(C(0.024, 0.024, L, 8, CHENE, 0, 0, 0).rotateX(a - Math.PI / 2).translate(E.x1 - 0.05, ET / 2 + 0.9, (E.zBas + E.zHaut) / 2));
    // la cage : ses murs peints (le refend à l'est, du sol au plafond ; à l'ouest, la cloison jusqu'au plancher de l'étage)
    G.push(teinter(B(0.012, YH, -66.54 - E.zHaut, '#ebe3d0', E.x1 - 0.006, YH / 2, (E.zHaut - 66.54) / 2), '#ebe3d0', T.murBureau));
    G.push(teinter(B(0.012, ET, E.zBas - E.zHaut + 0.1, '#ebe3d0', E.x0 + 0.006, ET / 2, (E.zBas + E.zHaut) / 2), '#ebe3d0', T.murBureau));
    box(E.x0, HP + 0.04, E.zHaut, E.x1, ET, E.zHaut + 0.04, '#5a4a3a'); // (le chant du palier)
    // le chant du plancher le long de la rampe et au-dessus de la première marche (l'escalier s'ouvre sur l'entrée), le seuil ;
    // la rampe (main courante, lisse basse, balustres, poteaux)
    box(-99.76, HP + 0.04, E.zHaut, -99.64, ET, -66.6, '#5e4a36'); box(-99.76, HP - 0.06, -66.66, -98.474, ET - 0.004, -66.545, CHENE); box(-99.64, 0, E.zBas - 0.003, -98.46, 0.03, -66.54, CHENE);
    const balustres = (x0, z0, x1, z1) => {
      const l = Math.hypot(x1 - x0, z1 - z0), k = Math.max(2, Math.round(l / 0.17)); // (tous les 17 cm : plus serrés, de biais, ils moiraient)
      for (let i = 1; i < k; i++) { const t = i / k; G.push(C(0.017, 0.024, 0.84, 6, CHENE_C, x0 + (x1 - x0) * t, ET + 0.48, z0 + (z1 - z0) * t)); }
      const lo = (u, v) => Math.min(u, v) - 0.035, hi = (u, v) => Math.max(u, v) + 0.035;
      box(lo(x0, x1), ET + 0.9, lo(z0, z1), hi(x0, x1), ET + 0.96, hi(z0, z1), CHENE); box(lo(x0, x1), ET, lo(z0, z1), hi(x0, x1), ET + 0.06, hi(z0, z1), CHENE);
    };
    balustres(-99.7, E.zHaut, -99.7, -66.57); balustres(-99.7, -66.57, -98.46, -66.57);
    for (const [x, z] of [[-99.7, E.zHaut], [-99.7, -66.57]]) { box(x - 0.055, ET, z - 0.055, x + 0.055, ET + 1.05, z + 0.055, CHENE); G.push(S(0.06, CHENE, x, ET + 1.1, z)); }
  }

  /* -- la cheminée du séjour : le manteau de tuffeau adossé au refend, son foyer, la tablette, les chenets, les bûches,
     les braises (lampe), le pare-feu ; dessus, la pendule, deux bougeoirs, des photos ; au-dessus, un tableau */
  {
    const x = -95.2, zf = -66.15;
    box(x - 0.9, 0, zf, x - 0.5, 1.1, zf + 0.5, TUFFEAU); box(x + 0.5, 0, zf, x + 0.9, 1.1, zf + 0.5, TUFFEAU); // jambages
    box(x - 0.5, 0.92, zf, x + 0.5, 1.1, zf + 0.5, TUFFEAU);                                                // linteau
    box(x - 1.0, 1.1, zf, x + 1.0, 1.18, zf + 0.6, '#d9cdb2');                                              // tablette
    box(x - 0.85, 1.18, zf, x + 0.85, HP, zf + 0.42, TUFFEAU);                                              // la hotte jusqu'au plafond
    box(x - 0.5, 0, zf, x + 0.5, 0.92, zf + 0.06, '#2a2420');                                               // le fond noirci
    box(x - 0.45, 0.88, zf + 0.06, x + 0.45, 0.92, zf + 0.42, '#2a2420');
    box(x - 0.5, 0, zf + 0.05, x + 0.5, 0.05, zf + 0.5, '#3a3430');                                         // l'âtre
    box(x - 0.95, 0, zf + 0.5, x + 0.95, 0.04, zf + 1.0, '#cfc3a8');                                        // la pierre de foyer
    for (const s of [-1, 1]) { box(x + s * 0.28 - 0.025, 0.05, zf + 0.12, x + s * 0.28 + 0.025, 0.12, zf + 0.42, FONTE); box(x + s * 0.28 - 0.03, 0.05, zf + 0.4, x + s * 0.28 + 0.03, 0.26, zf + 0.45, FONTE); }
    for (const [dx, dz, l] of [[-0.06, 0.24, 0.62], [0.04, 0.3, 0.55]]) G.push(C(0.06, 0.06, l, 7, CHENE, x + dx, 0.17 + dz * 0.1, zf + dz, 'x'));
    for (const [dx, dz] of [[-0.18, 0.22], [0.0, 0.3], [0.16, 0.24], [-0.08, 0.34], [0.1, 0.18]]) box(x + dx - 0.05, 0.06, zf + dz - 0.03, x + dx + 0.05, 0.1, zf + dz + 0.03, '#ffe1a0');
    // le pare-feu (un cadre de laiton), le panier de bûches, le seau des cendres, le soufflet
    box(x - 0.46, 0.04, zf + 0.66, x + 0.46, 0.13, zf + 0.7, FONTE); G.push(C(0.016, 0.016, 0.96, 6, LAITON, x, 0.2, zf + 0.68, 'x')); for (const s of [-1, 1]) G.push(C(0.014, 0.014, 0.16, 6, LAITON, x + s * 0.46, 0.13, zf + 0.68), S(0.03, LAITON, x + s * 0.46, 0.23, zf + 0.68));
    box(x + 1.0, 0, zf + 0.12, x + 1.45, 0.34, zf + 0.5, '#7a5b3a'); for (let i = 0; i < 5; i++) G.push(C(0.055, 0.055, 0.42, 6, CHENE_C, x + 1.12 + (i % 3) * 0.1, 0.38 + Math.floor(i / 3) * 0.1, zf + 0.3, 'x', Math.PI / 2));
    col(x - 1.0, zf, x + 1.0, zf + 0.62); col(x + 1.0, zf, x + 1.47, zf + 0.52);
    // sur la tablette : la pendule de bronze, deux bougeoirs, une photo encadrée, un petit vase
    box(x - 0.12, 1.18, zf + 0.25, x + 0.12, 1.48, zf + 0.37, '#8c6a32'); G.push(C(0.08, 0.08, 0.02, 12, '#f1ead8', x, 1.36, zf + 0.38, 'z'));
    for (const s of [-1, 1]) { G.push(C(0.03, 0.05, 0.22, 7, LAITON, x + s * 0.62, 1.29, zf + 0.3)); G.push(C(0.012, 0.012, 0.12, 5, '#f4efe3', x + s * 0.62, 1.46, zf + 0.3)); }
    box(x + 0.32, 1.18, zf + 0.22, x + 0.48, 1.4, zf + 0.24, '#3a2a20'); box(x + 0.34, 1.2, zf + 0.241, x + 0.46, 1.38, zf + 0.25, '#b9a58a');
    box(x - 0.42, 1.18, zf + 0.25, x - 0.3, 1.3, zf + 0.3, '#5f8a87');
    // le coussin du chat, au coin du feu
    G.push(C(0.3, 0.28, 0.1, 12, '#8e3b2e', -93.85, 0.08, -65.55), C(0.22, 0.22, 0.02, 12, '#b8694a', -93.85, 0.135, -65.55));
    // le panier du chien, devant le pare-feu : l'osier, le coussin, un vieux plaid replié
    {
      const { px, z: pz } = PANIER_CHIEN, lx = 0.6, lz = 0.4, OSIER = '#9a7b55';
      box(px - lx, 0, pz - lz, px + lx, 0.05, pz + lz, OSIER);
      box(px - lx, 0.05, pz - lz, px + lx, 0.2, pz - lz + 0.05, OSIER); box(px - lx, 0.05, pz + lz - 0.05, px + lx, 0.14, pz + lz, OSIER);
      box(px - lx, 0.05, pz - lz, px - lx + 0.05, 0.2, pz + lz, OSIER); box(px + lx - 0.05, 0.05, pz - lz, px + lx, 0.09, pz + lz, OSIER); // (le bord de devant, bas : il y pose les pattes)
      box(px - lx + 0.05, 0.05, pz - lz + 0.05, px + lx - 0.05, 0.1, pz + lz - 0.05, '#56603f');
      box(px + lx - 0.3, 0.1, pz - lz + 0.06, px + lx - 0.07, 0.13, pz + lz - 0.06, '#8e5a3c');
      col(px - lx, pz - lz, px + lx, pz + lz);
    }
    // le tableau au-dessus : un paysage de vignes et de Loire (peint en bandes)
    const yt = 1.55, zt = zf + 0.425;
    box(x - 0.55, yt, zt, x + 0.55, yt + 0.72, zt + 0.03, '#7a5a2a');
    for (const [y0, y1, c] of [[0.05, 0.22, '#6d7a3c'], [0.22, 0.32, '#8a9a4c'], [0.32, 0.4, '#5f8a87'], [0.4, 0.5, '#9aa36a'], [0.5, 0.67, '#c9d3d6']]) box(x - 0.49, yt + y0, zt + 0.03, x + 0.49, yt + y1, zt + 0.035, c);
  }

  /* -- le séjour */
  {
    // le canapé de velours, tourné vers le feu ; ses coussins, un plaid
    const r = R(-95.6, -62.4, Math.PI), h = Math.PI; // (on en fait le tour : rien derrière lui, le sapin dans l'angle)
    bx(r, h, 1.8, 0.42, 0.85, VELOURS, 0, 0.21, 0); bx(r, h, 1.8, 0.42, 0.2, VELOURS, 0, 0.62, -0.33); for (const s of [-1, 1]) bx(r, h, 0.18, 0.62, 0.85, VELOURS, s * 0.81, 0.31, 0);
    for (const s of [-1, 1]) { bl(r, 0.4, '#9aa58e', s * 0.36, 0.47, 0.07, 0.92, 0.26, 0.78, h); rl(r, h, 0.085, 0.85, VELOURS, s * 0.81, 0.63, 0, true); }
    rl(r, h, 0.07, 1.8, VELOURS, 0, 0.84, -0.33, false);
    for (const [lx, c] of [[-0.54, ROUILLE], [0, '#9aa58e'], [0.54, '#e0c9a0']]) bl(r, 0.22, c, lx, 0.68, -0.2, 1.0, 0.85, 0.38, h);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(r, h, 0.06, 0.06, 0.06, NOYER, sx * 0.8, 0.03, sz * 0.36);
    bx(r, h, 0.5, 0.05, 0.62, '#a5583a', 0.3, 0.54, 0.053);
    emprise(r, h, 1.8, 0.85);
    // les deux fauteuils (un Voltaire de velours rouille, un fauteuil club de cuir), la table basse, le tapis
    const fauteuil = (x, z, h, tissu, club) => {
      const f = R(x, z, h);
      bx(f, h, 0.74, 0.4, 0.7, tissu, 0, 0.22, 0.02); bx(f, h, 0.74, club ? 0.5 : 0.75, 0.14, tissu, 0, club ? 0.62 : 0.78, -0.3);
      for (const s of [-1, 1]) bx(f, h, 0.12, club ? 0.6 : 0.24, 0.66, tissu, s * 0.37, club ? 0.3 : 0.55, 0.02);
      if (!club) for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(f, h, 0.05, 0.12, 0.05, NOYER, sx * 0.32, 0.06, sz * 0.28);
      bl(f, 0.36, club ? '#7a4630' : '#b8694a', 0, 0.45, 0.06, 0.88, 0.24, 0.8, h);
      for (const s of [-1, 1]) rl(f, h, club ? 0.085 : 0.05, 0.66, tissu, s * 0.37, club ? 0.6 : 0.67, 0.02, true);
      rl(f, h, 0.075, 0.74, tissu, 0, club ? 0.87 : 1.155, -0.3, false);
      emprise(f, h, 0.78, 0.76);
    };
    fauteuil(-92.86, -64.25, -Math.PI / 2, ROUILLE, false); // (les deux contre le pignon : on traverse la pièce sans les contourner)
    fauteuil(-92.86, -62.45, -Math.PI / 2, '#6b3a24', true);
    // (le guéridon entre les deux fauteuils : le livre ouvert, la tasse)
    decale(2.35, -1.05, () => {
    G.push(C(0.24, 0.24, 0.03, 14, NOYER, -95.25, 0.425, -62.3), C(0.03, 0.04, 0.4, 6, NOYER, -95.25, 0.21, -62.3), C(0.15, 0.17, 0.03, 10, NOYER, -95.25, 0.018, -62.3)); col(-95.47, -62.52, -95.03, -62.08);
    box(-95.42, 0.44, -62.4, -95.16, 0.48, -62.2, '#4f6a7a'); box(-95.39, 0.48, -62.38, -95.18, 0.5, -62.22, '#cbbd9c'); G.push(C(0.04, 0.035, 0.09, 8, '#f1ead8', -95.1, 0.49, -62.35));
    });
    box(-97.3, 0.03, -64.45, -93.9, 0.045, -61.6, '#8e3b2e'); box(-97.15, 0.045, -64.3, -94.05, 0.05, -61.75, '#c9a46a');
    // l'horloge comtoise (le balancier et les aiguilles bougent : Maison), contre le mur sud, à côté de la fenêtre
    {
      const xh = -97.92, zh = -59.68, f = R(xh, zh, Math.PI), h = Math.PI;
      bx(f, h, 0.5, 1.45, 0.32, '#5a3f2b', 0, 0.75, 0); bx(f, h, 0.56, 0.5, 0.36, '#5a3f2b', 0, 1.7, 0); bx(f, h, 0.6, 0.12, 0.38, '#4a3324', 0, 2.0, 0);
      bx(f, h, 0.22, 0.9, 0.02, '#2a2420', 0, 0.9, 0.165); // la vitre du balancier, sombre
      G.push(C(0.17, 0.17, 0.02, 20, '#f1ead8', f(0, 0.185)[0], 1.72, f(0, 0.185)[1], 'z'));
      G.push(C(0.2, 0.2, 0.015, 20, LAITON, f(0, 0.18)[0], 1.72, f(0, 0.18)[1], 'z'));
      col(xh - 0.3, zh - 0.21, xh + 0.3, zh + 0.21);
    }
    // la bibliothèque contre le pignon est : ses livres de toutes les couleurs
    {
      const xb = -92.63, z0 = -66.08, z1 = -64.92;
      box(xb - 0.18, 0, z0, xb + 0.18, 2.1, z0 + 0.04, NOYER); box(xb - 0.18, 0, z1 - 0.04, xb + 0.18, 2.1, z1, NOYER); box(xb + 0.14, 0, z0, xb + 0.18, 2.1, z1, NOYER);
      const COUL = ['#7a2a24', '#2f4a6a', '#3f5a3a', '#cbbd9c', '#6b4a30', '#8e6f5a', '#2b2d31', '#a5583a', '#e0c9a0', '#4f6a7a', '#5d3a4a'];
      let n = 0;
      for (const y of [0.04, 0.45, 0.86, 1.27, 1.68]) {
        box(xb - 0.18, y - 0.03, z0, xb + 0.18, y, z1, NOYER);
        if (y > 2) continue;
        G = DETAILS; for (let z = z0 + 0.06; z < z1 - 0.08;) { const e = 0.025 + ((n * 37) % 5) * 0.008, hh = 0.24 + ((n * 13) % 7) * 0.016; brut(xb - 0.12, y, z, xb + 0.1, y + hh, z + e, COUL[n % COUL.length]); z += e + 0.004; n++; } G = BASE;
      }
      box(xb - 0.18, 2.06, z0, xb + 0.18, 2.1, z1, NOYER);
      col(xb - 0.18, z0, -92.45, z1);
    }
    // le sapin de Noël (on est en décembre), dans l'angle sud-est, devant la fenêtre : son pot, ses étages, ses boules, l'étoile ; ses
    // guirlandes clignotent (Maison)
    {
      const xs = -93.1, zs = -59.98;
      G.push(C(0.22, 0.18, 0.3, 10, '#8e3b2e', xs, 0.15, zs));
      for (let i = 0; i < 5; i++) G.push(C(0.05 + i * 0.01, 0.5 - i * 0.085, 0.5, 9, i % 2 ? VERT_SAPIN : '#355f3a', xs, 0.55 + i * 0.32, zs));
      const BOULES = ['#c42d3a', '#c9a55a', '#f4f1ea', '#2f4a6a'];
      G = DETAILS; for (let i = 0; i < 30; i++) { const a = i * 2.4, y = 0.45 + (i / 30) * 1.4, r = 0.46 * (1 - (y - 0.4) / 1.75) + 0.03; G.push(S(0.035, BOULES[i % 4], xs + Math.sin(a) * r, y, zs + Math.cos(a) * r * 0.9)); } G = BASE;
      G.push(S(0.06, '#e8c45a', xs, 2.1, zs, 1, 1.3, 0.4));
      for (let i = 0; i < 4; i++) box(xs - 0.55 + i * 0.32, 0.03, zs - 0.42, xs - 0.33 + i * 0.32, 0.2 + (i % 2) * 0.06, zs - 0.2, ['#c42d3a', '#2f4a6a', '#c9a55a', '#3f5a3a'][i]);
      col(xs - 0.52, zs - 0.44, xs + 0.52, Z1);
    }
    // les rideaux de lin aux fenêtres, les tableaux, une plante, la lampe du plafond
    // les cadres de famille : entre les fenêtres, au-dessus du canapé ; à côté de la porte
    for (const [x, y, w, hh, b, im] of [[-95.75, 1.62, 0.34, 0.44, '#3e3a36', '#cfc6b3'], [-95.2, 1.7, 0.5, 0.38, '#8c6a32', '#a9b59a'], [-94.68, 1.6, 0.3, 0.38, '#5a4a3a', '#d9d0bd'], [-95.2, 1.32, 0.28, 0.22, '#7a5a2a', '#c4b8a0']]) cadre(x, y, Z1 - 0.012, w, hh, 'z', -1, b, im);
    for (const [z, y, w, hh] of [[-60.25, 1.62, 0.3, 0.38]]) cadre(-98.328, y, z, w, hh, 'x', 1, '#3e3a36', '#d6ccb8');
    box(-92.47, 1.35, -60.0, -92.45, 1.75, -59.7, '#3a2a20'); box(-92.48, 1.39, -59.96, -92.47, 1.71, -59.74, '#cbbd9c');
    G.push(C(0.05, 0.05, 0.6, 8, LAITON, -95.6, HP - 0.3, -62.9), C(0.24, 0.32, 0.22, 14, '#e8d5a8', -95.6, HP - 0.65, -62.9)); lampe('sejour', -95.6, HP - 0.65, -62.9, 0.24, 0.32, 0.22);
    // le lampadaire, entre la bibliothèque et le fauteuil club (on l'allume, on l'éteint : Maison)
    G.push(C(0.13, 0.15, 0.03, 12, LAITON, -92.72, 0.018, -61.7), C(0.012, 0.012, 1.42, 6, LAITON, -92.72, 0.73, -61.7), C(0.13, 0.2, 0.22, 12, '#efe3c8', -92.72, 1.5, -61.7));
    col(-92.87, -61.85, -92.57, -61.55); lampe('sejour', -92.72, 1.5, -61.7, 0.13, 0.2, 0.22, { inter: true }); // (derrière le fauteuil club : il ne ferme aucun passage)
  }

  /* -- le salon de musique (la chambre d'avant, quand on dormait en bas) : le piano droit contre le pignon, son tabouret, la
     partition ouverte, les bougeoirs, le métronome ; la bibliothèque contre la cloison ; la commode et son miroir ; le
     gramophone sur son guéridon, le fauteuil pour l'écouter ; l'étui de violoncelle dans le coin ; le grand tapis */
  {
    decale(0, -4, () => {
    const hh = k => { const v = Math.sin(k * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
    // le piano droit
    decale(0, 1, () => {
    box(-93.07, 0.06, -67.6, -92.45, 1.25, -66.1, NOYER); box(-93.1, 1.25, -67.64, -92.45, 1.29, -66.06, '#3a2818');
    box(-93.36, 0.7, -67.52, -93.07, 0.76, -66.18, NOYER); box(-93.35, 0.76, -67.46, -93.1, 0.782, -66.24, '#f4f1ea');
    for (let i = 0, z = -67.43; z < -66.27; i++, z += 0.0235) if ([1, 1, 0, 1, 1, 1, 0][i % 7]) box(-93.22, 0.782, z - 0.006, -93.1, 0.8, z + 0.006, '#1e1c1a');
    box(-93.11, 0.8, -67.46, -93.07, 1.12, -66.24, '#3a2818'); box(-93.13, 0.88, -67.05, -93.11, 1.14, -66.65, '#f4f1ea'); box(-93.135, 0.9, -67.03, -93.13, 1.12, -66.67, '#d9d3c4');
    for (const z of [-67.5, -66.2]) { box(-93.36, 0, z - 0.05, -93.24, 0.7, z + 0.05, NOYER); G.push(C(0.03, 0.04, 0.05, 8, LAITON, -93.16, 1.0, z), C(0.012, 0.012, 0.12, 6, '#f4f1ea', -93.16, 1.08, z)); }
    G.push(C(0.02, 0.06, 0.2, 4, NOYER, -92.75, 1.39, -67.35)); box(-92.9, 1.29, -66.95, -92.86, 1.47, -66.75, '#8c6a32'); box(-92.91, 1.31, -66.93, -92.9, 1.45, -66.77, '#a9a08e');
    col(-93.4, -67.64, -92.45, -66.06);
    box(-93.95, 0.44, -67.15, -93.55, 0.5, -66.55, '#3f2a20'); for (const [x, z] of [[-93.92, -67.12], [-93.58, -67.12], [-93.92, -66.58], [-93.58, -66.58]]) box(x - 0.025, 0, z - 0.025, x + 0.025, 0.44, z + 0.025, NOYER);
    col(-93.96, -67.16, -93.54, -66.54);
    });
    // la bibliothèque contre la cloison (ses rayonnages pleins de livres)
    box(-98.33, 0, -67.9, -98.28, 2.15, -66.3, NOYER);
    for (const z of [-67.9, -66.34]) box(-98.33, 0, z, -97.78, 2.15, z + 0.04, NOYER);
    box(-98.33, 2.1, -67.94, -97.74, 2.18, -66.26, '#4a3324');
    for (let j = 0; j < 5; j++) {
      const y = 0.08 + j * 0.42; box(-98.28, y - 0.025, -67.86, -97.78, y, -66.34, NOYER);
      G = DETAILS; for (let z = -67.84, k = 0; z < -66.4; k++) {
        const w = 0.025 + 0.035 * hh(j * 31 + k), hb = 0.2 + 0.13 * hh(j * 17 + k * 3), c = ['#7a2a24', '#2f4a6a', '#3f5a3a', '#8c6a32', '#5a3f2b', '#e0c9a0', '#6b2f3a'][Math.floor(hh(k * 7 + j) * 7)];
        if (z + w > -66.38) break;
        brut(-98.26, y, z, -98.04, y + hb, z + w, c); z += w + 0.004;
      }
      G = BASE;
    }
    col(-98.34, -67.94, -97.74, -66.26); murs.push([-98.34, -67.94, -97.74, -66.26]);
    // la commode de noyer contre le refend, son miroir ; dessus, la boîte à musique et un vase
    decale(0, 2, () => {
      const f = R(-94.9, -64.72, Math.PI), h = Math.PI; // (ses tiroirs vers la pièce, son miroir contre le refend : elle tournait le dos)
      bx(f, h, 1.2, 0.85, 0.5, NOYER, 0, 0.425, 0); bx(f, h, 1.26, 0.04, 0.54, '#5a3f2b', 0, 0.87, 0);
      for (let i = 0; i < 3; i++) { bx(f, h, 1.1, 0.22, 0.02, '#5a3f2b', 0, 0.16 + i * 0.25, 0.255); for (const s of [-1, 1]) sp(f, 0.02, LAITON, s * 0.3, 0.16 + i * 0.25, 0.27); }
      bx(f, h, 0.7, 0.9, 0.03, '#8c6a32', 0, 1.4, -0.22); bx(f, h, 0.6, 0.8, 0.01, '#c9d3d6', 0, 1.4, -0.2);
      bx(f, h, 0.18, 0.12, 0.12, '#e0c9a0', -0.4, 0.95, 0.05); sp(f, 0.05, '#5f8a87', 0.4, 0.95, 0.02, 0.8, 1.2, 0.8);
      emprise(f, h, 1.26, 0.55);
    });
    // le gramophone sur son guéridon (le pavillon de laiton) ; le fauteuil pour l'écouter
    G.push(C(0.26, 0.26, 0.03, 16, NOYER, -96.45, 0.7, -67.85), C(0.03, 0.03, 0.7, 6, NOYER, -96.45, 0.35, -67.85), C(0.16, 0.18, 0.03, 12, NOYER, -96.45, 0.018, -67.85));
    box(-96.6, 0.715, -68.0, -96.3, 0.84, -67.7, '#5a3f2b'); G.push(C(0.12, 0.12, 0.008, 16, '#1e1c1a', -96.45, 0.845, -67.85));
    G.push(C(0.015, 0.17, 0.34, 14, LAITON, 0, 0, 0).rotateZ(2.36).translate(-96.35, 1.0, -67.85)); // (le pavillon : sa bouche vers le haut et la pièce)
    col(-96.72, -68.12, -96.18, -67.58);
    {
      const f = R(-95.55, -68.0, 0), h = 0;
      bx(f, h, 0.7, 0.42, 0.66, VELOURS, 0, 0.21, 0); bx(f, h, 0.7, 0.55, 0.14, VELOURS, 0, 0.7, -0.27); for (const s of [-1, 1]) bx(f, h, 0.12, 0.25, 0.66, VELOURS, s * 0.33, 0.5, 0);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(f, h, 0.05, 0.08, 0.05, NOYER, sx * 0.3, 0.04, sz * 0.28);
      emprise(f, h, 0.72, 0.68);
    }
    // l'étui du violoncelle, debout dans le coin ; le pupitre
    G.push(S(0.2, '#4a2a1c', -97.95, 0.66, -68.2, 1, 3.3, 0.7)); col(-98.2, -68.45, -97.7, -67.95);
    G.push(C(0.012, 0.012, 1.1, 5, FONTE, -94.6, 0.55, -67.7), C(0.12, 0.02, 0.02, 3, FONTE, -94.6, 0.022, -67.7)); box(-94.85, 1.05, -67.72, -94.35, 1.35, -67.69, FONTE); box(-94.83, 1.08, -67.69, -94.37, 1.34, -67.685, '#f4f1ea');
    // le grand tapis, la suspension, le tableau
    decale(0, 1, () => {
    box(-96.4, 0.03, -67.7, -94.0, 0.042, -65.2, '#8e3b2e'); box(-96.3, 0.042, -67.6, -94.1, 0.046, -65.3, '#c9a46a'); box(-95.9, 0.046, -67.2, -94.5, 0.048, -65.7, '#7a4a2a');
    decale(0, 1, () => {
    box(-93.2, 1.25, -64.47, -92.6, 1.75, -64.45, '#7a5a2a'); box(-93.16, 1.29, -64.49, -92.64, 1.71, -64.47, '#5f8a87');
    });
    G.push(C(0.04, 0.04, 0.5, 8, LAITON, -95.4, HP - 0.25, -66.4), C(0.2, 0.28, 0.2, 14, '#e8d5a8', -95.4, HP - 0.58, -66.4)); lampe('musique', -95.4, HP - 0.58, -66.4, 0.2, 0.28, 0.2);
    });
    });
  }

  /* -- la cuisine */
  {
    // la cuisinière émaillée contre le pignon ouest, sa hotte, la marmite (la vapeur : Maison), les casseroles de cuivre
    box(-107.55, 0, -62.5, -106.9, 0.88, -61.5, EMAIL); box(-107.55, 0.88, -62.55, -106.88, 0.92, -61.45, FONTE);
    for (const z of [-62.25, -61.75]) G.push(C(0.1, 0.1, 0.01, 12, '#3a3a3e', -107.2, 0.925, z));
    box(-106.91, 0.2, -62.35, -106.897, 0.6, -61.65, '#3a3a3e'); box(-106.92, 0.66, -62.4, -106.89, 0.68, -61.6, '#c9c9c9');
    box(-107.55, 1.8, -62.6, -106.95, 2.2, -61.4, EMAIL); box(-107.55, 2.2, -62.3, -107.2, HP, -61.7, EMAIL);
    G.push(C(0.13, 0.12, 0.2, 12, '#3a3a3e', -107.2, 1.03, -61.75), C(0.13, 0.13, 0.02, 12, '#2b2b2e', -107.2, 1.14, -61.75));
    box(-107.53, 1.45, -63.3, -107.5, 1.47, -60.7, FONTE);
    for (let i = 0; i < 5; i++) G.push(C(0.09 + i * 0.012, 0.08 + i * 0.012, 0.09 + i * 0.01, 10, '#b8733e', -107.4, 1.32 - i * 0.012, -63.05 + i * 0.5));
    col(-107.55, -62.55, -106.88, -61.45);
    // le plan de travail le long de la façade, l'évier de grès sous la fenêtre, le robinet, la radio, le pain, l'égouttoir
    box(-107.55, 0, -60.05, -104.9, 0.86, -59.45, '#a3b19c'); box(-107.55, 0.86, -60.1, -104.9, 0.9, -59.45, CHENE_C);
    for (let x = -107.4; x < -105.0; x += 0.55) { box(x, 0.1, -60.075, x + 0.48, 0.8, -60.05, '#b4c2ac'); G.push(S(0.016, LAITON, x + 0.42, 0.5, -60.085)); }
    box(-106.85, 0.74, -60.053, -105.95, 0.92, -59.5, '#e3dac6'); box(-106.75, 0.78, -59.98, -106.05, 0.922, -59.57, '#b4ad9f');
    G.push(C(0.015, 0.015, 0.3, 6, '#c9c9c9', -106.4, 1.05, -59.55)); box(-106.42, 1.18, -59.75, -106.38, 1.2, -59.55, '#c9c9c9');
    box(-105.55, 0.9, -59.85, -105.2, 1.12, -59.65, '#5a3f2b'); G.push(C(0.05, 0.05, 0.02, 10, '#c9a55a', -105.38, 1.0, -59.85, 'z'));
    G.push(S(0.12, '#c9a46a', -107.25, 0.97, -59.85, 1.6, 0.6, 1));
    for (let i = 0; i < 4; i++) G.push(C(0.12, 0.12, 0.01, 14, '#f4f1ea', -105.82 + i * 0.03, 1.06, -59.7, 'x'));
    col(-107.55, -60.1, -104.9, -59.45);
    // la table de ferme et ses deux bancs ; dessus, la corbeille de fruits, le pain, une bouteille, deux verres, le journal
    {
      const xt = -103.9, zt = -63.0;
      box(xt - 1.1, 0.74, zt - 0.45, xt + 1.1, 0.8, zt + 0.45, CHENE_C);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(xt + sx * 0.98 - 0.05, 0, zt + sz * 0.36 - 0.05, xt + sx * 0.98 + 0.05, 0.74, zt + sz * 0.36 + 0.05, CHENE);
      box(xt - 1.0, 0.14, zt - 0.03, xt + 1.0, 0.2, zt + 0.03, CHENE);
      for (const s of [1]) { box(xt - 0.95, 0.42, zt + s * 0.55 - 0.15, xt + 0.95, 0.47, zt + s * 0.55 + 0.15, CHENE_C); for (const sx of [-1, 1]) box(xt + sx * 0.8 - 0.04, 0, zt + s * 0.55 - 0.12, xt + sx * 0.8 + 0.04, 0.42, zt + s * 0.55 + 0.12, CHENE); }
      G.push(C(0.17, 0.12, 0.08, 12, '#8a6d4a', xt + 0.3, 0.84, zt), S(0.05, '#c42d3a', xt + 0.26, 0.9, zt - 0.04), S(0.05, '#d9a33a', xt + 0.36, 0.9, zt + 0.03), S(0.05, '#7f9046', xt + 0.3, 0.92, zt + 0.07));
      G.push(S(0.1, '#c9a46a', xt - 0.4, 0.85, zt + 0.15, 2.2, 0.55, 0.8));
      G.push(C(0.035, 0.035, 0.26, 8, '#2f3a2a', xt - 0.05, 0.93, zt - 0.15), C(0.012, 0.03, 0.06, 6, '#2f3a2a', xt - 0.05, 1.09, zt - 0.15));
      for (const s of [-1, 1]) G.push(C(0.03, 0.022, 0.1, 8, '#d8dde0', xt + 0.12 + s * 0.12, 0.85, zt - 0.28));
      box(xt - 0.85, 0.8, zt - 0.3, xt - 0.5, 0.81, zt + 0.05, '#e8e6df');
      col(xt - 1.1, zt - 0.45, xt + 1.1, zt + 0.7); // (le banc glissé sous la table, côté fenêtres)
      for (const dx of [-0.62, 0, 0.62]) chaise(xt + dx, zt - 0.64, 0); // (trois chaises paillées côté vaisselier)
      // la table mise pour le petit déjeuner : quatre bols sur leur assiette, la cafetière d'émail, le pot de confiture, le beurre
      G = DETAILS; for (const [dx, dz] of [[-0.62, -0.27], [0.62, -0.27], [-0.3, 0.27], [0.7, 0.27]]) G.push(C(0.1, 0.07, 0.012, 12, '#f1ece0', xt + dx, 0.806, zt + dz), C(0.062, 0.04, 0.055, 10, dx < 0 ? '#c9d6dd' : '#efe2b8', xt + dx, 0.84, zt + dz));
      G.push(C(0.055, 0.07, 0.17, 10, '#3f5a7a', xt - 0.28, 0.885, zt - 0.05), C(0.02, 0.03, 0.03, 6, '#3f5a7a', xt - 0.28, 0.985, zt - 0.05), C(0.04, 0.04, 0.08, 8, '#9e3b32', xt + 0.02, 0.84, zt + 0.12), B(0.1, 0.03, 0.06, '#f0dc8a', xt + 0.05, 0.815, zt - 0.2)); G = BASE;
    }
    // le vaisselier : son buffet, ses étagères et ses assiettes debout
    {
      const x0 = -104.32, x1 = -102.86, zf = -66.24;
      box(x0, 0, zf, x1, 0.9, zf + 0.48, '#7a5b3a'); box(x0 - 0.02, 0.9, zf, x1 + 0.02, 0.94, zf + 0.5, '#6b4a30');
      box(x0, 0.94, zf, x1, 2.1, zf + 0.04, '#7a5b3a'); for (const x of [x0, x1 - 0.04]) box(x, 0.94, zf, x + 0.04, 2.1, zf + 0.28, '#7a5b3a');
      box(x0 - 0.03, 2.1, zf, x1 + 0.03, 2.2, zf + 0.32, '#6b4a30');
      for (const y of [1.3, 1.7]) { box(x0, y - 0.025, zf, x1, y, zf + 0.26, '#7a5b3a'); for (let i = 0; i < 6; i++) G.push(C(0.12, 0.12, 0.012, 14, i % 2 ? '#f4f1ea' : '#d6dce8', x0 + 0.17 + i * 0.235, y + 0.13, zf + 0.08, 'z')); }
      for (let i = 0; i < 3; i++) box(x0 + 0.08 + i * 0.48, 0.12, zf + 0.48, x0 + 0.48 + i * 0.48, 0.8, zf + 0.49, '#6b4a30');
      col(x0, zf, x1, zf + 0.5);
    }
    // le frigo, les gamelles du chat (eau, croquettes) sur leur set, l'horloge (ses aiguilles : Maison), le calendrier
    decale(0, -2.3, () => {
    box(-102.3, 0, -63.94, -101.66, 1.75, -63.3, '#e9e7e1'); box(-102.31, 1.0, -63.3, -102.28, 1.5, -63.28, '#9aa3ad'); col(-102.3, -63.94, -101.66, -63.3);
    box(-102.85, 0.03, -63.6, -102.35, 0.035, -63.3, '#4f6a7a');
    G.push(C(0.075, 0.06, 0.05, 12, '#c42d3a', -102.73, 0.06, -63.45), C(0.075, 0.06, 0.05, 12, '#2f4a6a', -102.47, 0.06, -63.45));
    G.push(C(0.06, 0.06, 0.01, 10, '#7a5a3a', -102.73, 0.082, -63.45), C(0.06, 0.06, 0.01, 10, '#4f93b8', -102.47, 0.082, -63.45));
    });
    G.push(C(0.16, 0.16, 0.03, 20, '#f1ead8', -101.68, 2.15, -60.05, 'x'), C(0.18, 0.18, 0.025, 20, '#6b4a30', -101.69, 2.15, -60.05, 'x'));
    box(-101.69, 1.25, -60.45, -101.672, 1.7, -60.05, '#f4f1ea'); box(-101.7, 1.6, -60.43, -101.69, 1.68, -60.07, '#c42d3a');
    // l'étagère entre les fenêtres : les bocaux, les pots de cuivre ; le buffet bas contre la cloison, sa soupière, la pile
    // d'assiettes ; le panier de légumes et la tresse d'oignons près du fourneau
    etagere('x', Z1 - 0.012, -105.5, -104.1, 1.62, -1, [['b', '#c42d3a'], ['b', '#d9a33a'], ['p', '#b8733e'], ['p', '#b8733e'], ['b', '#7f9046'], ['c', '#cdb98a'], ['b', '#e8c45a']]);
    box(-102.12, 0, -60.5, -101.66, 0.86, -59.47, CHENE_C); box(-102.15, 0.86, -60.53, -101.66, 0.9, -59.45, BOIS); col(-102.15, -60.53, -101.66, -59.45);
    for (const z of [-60.25, -59.73]) { brut(-102.135, 0.1, z - 0.22, -102.12, 0.78, z + 0.22, '#a98a62'); G.push(S(0.015, LAITON, -102.145, 0.5, z + (z < -60 ? 0.17 : -0.17))); }
    G = DETAILS; G.push(S(0.13, '#f1ece0', -101.9, 1.0, -59.75, 1, 0.75, 1, 1), C(0.05, 0.05, 0.02, 8, '#c9d6dd', -101.9, 1.105, -59.75)); for (let i = 0; i < 5; i++) G.push(C(0.11, 0.11, 0.012, 12, i % 2 ? '#f1ece0' : '#c9d6dd', -101.9, 0.908 + i * 0.013, -60.22));
    G.push(C(0.2, 0.16, 0.2, 10, '#b8955e', -107.28, 0.1, -63.25)); for (const [dx, dz, c] of [[0, 0, '#c9703a'], [0.08, 0.06, '#6f8a3a'], [-0.07, 0.07, '#d9c79a'], [0.02, -0.09, '#8e3b5a'], [-0.06, -0.05, '#c9703a']]) G.push(S(0.06, c, -107.28 + dx, 0.23, -63.25 + dz));
    for (let i = 0; i < 6; i++) G.push(S(0.035, i % 2 ? '#c9a46a' : '#b9843a', -107.5, 2.0 - i * 0.065, -60.5 + (i % 2) * 0.03)); G = BASE;
    col(-107.55, -63.5, -107.05, -63.0);
    // la bouilloire de cuivre au coin du fourneau ; les torchons à la barre du four
    G.push(C(0.085, 0.11, 0.13, 10, '#b8733e', -107.22, 0.995, -62.25), C(0.03, 0.06, 0.035, 8, '#b8733e', -107.22, 1.078, -62.25), S(0.018, FONTE, -107.22, 1.105, -62.25));
    G.push(C(0.012, 0.02, 0.13, 6, '#b8733e', 0, 0, 0).rotateX(0.9).translate(-107.22, 1.02, -62.13));
    for (const [z, c] of [[-62.2, '#f1ece0'], [-61.85, '#c9d6dd']]) { brut(-106.888, 0.34, z - 0.09, -106.876, 0.672, z + 0.09, c); brut(-106.8885, 0.4, z - 0.09, -106.8755, 0.43, z + 0.09, '#b5463c'); }
    // la suspension au-dessus de la table, les rideaux bonne femme
    G.push(C(0.02, 0.02, 0.7, 6, FONTE, -103.9, HP - 0.35, -63.0), C(0.08, 0.3, 0.2, 14, '#2f5a35', -103.9, HP - 0.78, -63.0)); lampe('cuisine', -103.9, HP - 0.8, -63.0, 0.08, 0.3, 0.2, { dessous: true, force: 1.8 });
  }

  /* -- le cellier */
  decale(0, -4, () => {
    box(-107.55, 0, -68.3, -107.15, 1.95, -65.0, '#8a7a62');
    const BOC = ['#c42d3a', '#d9a33a', '#7f9046', '#8e3b5a', '#e8c45a'];
    for (const [i, y] of [0.35, 0.8, 1.25, 1.7].entries()) { box(-107.55, y - 0.03, -68.3, -107.12, y, -65.0, '#9a8a72'); G = DETAILS; for (let z = -68.15; z < -65.15; z += 0.2) G.push(C(0.055, 0.055, 0.16, 8, BOC[(i + Math.round(z * 5)) % 5], -107.32, y + 0.08, z)); G = BASE; }
    col(-107.55, -68.3, -107.12, -65.0);
    box(-105.8, 0, -68.55, -104.8, 1.4, -68.2, '#6e5a44');
    G = DETAILS; for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) G.push(C(0.035, 0.035, 0.3, 6, r % 2 ? '#2f3a2a' : '#5d2a2a', -105.66 + c * 0.16, 0.15 + r * 0.21, -68.36, 'z')); G = BASE;
    col(-105.8, -68.55, -104.8, -68.2);
    decale(0, 1.7, () => { box(-105.26, 0, -65.6, -104.66, 0.85, -65.0, '#f1efea'); G.push(C(0.2, 0.2, 0.02, 16, '#9fb3bf', -105.27, 0.45, -65.3, 'x')); col(-105.26, -65.6, -104.66, -65.0); });
    for (const [z, c] of [[-67.0, '#2f3a2a'], [-66.85, '#2f3a2a'], [-66.55, '#7a2a24'], [-66.4, '#7a2a24']]) box(-104.95, 0.03, z - 0.06, -104.7, 0.35, z + 0.06, c);
    decale(-0.2, 1.4, () => box(-107.0, 0.03, -64.6, -106.7, 0.45, -64.3, '#cbbd9c'));
    // les conserves au-dessus du casier, les sacs de pommes de terre, les cagettes de pommes, les saucissons au plafond
    etagere('x', Z0 + 0.012, -105.75, -104.85, 1.72, 1, [['b', '#c42d3a'], ['b', '#7f9046'], ['c', '#8a6d4a'], ['b', '#d9a33a'], ['b', '#8e3b5a']]);
    G.push(teinter(S(0.24, '#b9a078', -106.75, 0.25, -68.15, 1, 1.1, 0.85, 1), '#b9a078', T.tissu), teinter(S(0.22, '#a8926c', -106.25, 0.2, -68.2, 1.1, 0.9, 0.8, 1), '#a8926c', T.tissu)); col(-107.0, -68.45, -106.0, -67.9);
    for (let i = 0; i < 2; i++) { box(-104.98, 0.4 + i * 0.24, -67.55, -104.68, 0.62 + i * 0.24, -67.05, '#c9a46a'); G = DETAILS; for (let k = 0; k < 4; k++) G.push(S(0.05, k % 2 ? '#c42d3a' : '#b7c24a', -104.83, 0.64 + i * 0.24, -67.47 + k * 0.11)); G = BASE; }
    G = DETAILS; for (let i = 0; i < 4; i++) G.push(S(0.035, '#7a3a2e', -106.6 + i * 0.22, HP - 0.42, -66.9, 1, 3.2, 1), C(0.003, 0.003, 0.3, 3, FONTE, -106.6 + i * 0.22, HP - 0.15, -66.9)); G = BASE; G.push(C(0.02, 0.02, 1.3, 5, '#9a7b55', -104.76, 0.7, -67.8));
  });

  /* -- la salle de bain : la baignoire à pattes, le lavabo sur son meuble, le miroir, la serviette, le panier */
  decale(0, -4, () => {
    box(-104.5, 0.16, -68.4, -103.79, 0.62, -66.7, '#f4f1ea'); box(-104.42, 0.4, -68.32, -103.87, 0.622, -66.78, '#d9e2e6');
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) G.push(S(0.05, LAITON, -104.15 + sx * 0.25, 0.1, -67.55 + sz * 0.72));
    G.push(C(0.015, 0.015, 0.25, 6, LAITON, -104.15, 0.75, -68.45));
    col(-104.54, -68.45, -103.75, -66.65);
    box(-102.16, 0, -67.9, -101.66, 0.78, -67.0, '#6b4a30'); box(-102.2, 0.78, -67.95, -101.66, 0.82, -66.95, '#e3dac6'); box(-102.05, 0.8, -67.75, -101.75, 0.86, -67.15, '#f4f1ea');
    box(-101.68, 1.1, -67.8, -101.66, 1.85, -67.1, '#8c6a32'); box(-101.69, 1.15, -67.75, -101.68, 1.8, -67.15, '#c9d3d6');
    col(-102.2, -67.95, -101.66, -66.95);
    decale(0, 1.7, () => {
    box(-103.6, 0.95, -64.1, -102.8, 0.98, -64.07, LAITON); box(-103.5, 0.55, -64.12, -102.9, 0.95, -64.09, '#c96f3b');
    G.push(C(0.17, 0.15, 0.45, 10, '#9a7b55', -104.2, 0.23, -64.5)); col(-104.4, -64.7, -104.0, -64.3);
    });
    // le tapis de bain, l'étagère des flacons au-dessus de la baignoire, le tabouret et sa serviette pliée, l'applique du miroir
    G.push(teinter(B(0.9, 0.016, 0.6, '#9fb3bf', -103.2, 0.04, -65.75), '#9fb3bf', T.tissu));
    etagere('z', -104.54 + 0.012, -68.2, -67.2, 1.6, 1, [['b', '#c9d6dd'], ['b', '#e8c9c0'], ['c', '#f1ece0'], ['b', '#9fb38a'], ['s', '#e6d7a8']]);
    G.push(C(0.17, 0.17, 0.035, 12, CHENE_C, -102.9, 0.44, -68.15)); for (const [dx, dz] of [[-0.1, -0.1], [0.1, -0.1], [0, 0.12]]) G.push(C(0.016, 0.02, 0.43, 5, CHENE_C, -102.9 + dx, 0.215, -68.15 + dz)); G.push(teinter(B(0.24, 0.07, 0.2, '#f1ece0', -102.9, 0.495, -68.15), '#f1ece0', T.tissu)); col(-103.08, -68.33, -102.72, -67.97);
    G.push(C(0.02, 0.02, 0.08, 6, LAITON, -101.71, 1.98, -67.45, 'x'), S(0.07, '#f1ece0', -101.8, 1.98, -67.45)); lampe('sdb', -101.8, 1.98, -67.45, 0.07, 0.07, 0.12);
  });

  /* -- les toilettes : la cuvette, la chasse d'eau haute et sa chaîne, le lave-mains, une plante sur la fenêtre */
  decale(0, -4, () => {
    box(-100.94, 0, -68.5, -100.56, 0.42, -67.95, '#f4f1ea'); box(-100.96, 0.42, -68.5, -100.54, 0.45, -67.92, NOYER);
    box(-101.02, 1.85, -68.55, -100.52, 2.1, -68.35, '#f4f1ea'); G.push(C(0.015, 0.015, 1.4, 5, '#c9c9c9', -100.67, 1.15, -68.45), C(0.006, 0.006, 0.6, 4, LAITON, -100.57, 1.5, -68.33));
    col(-100.97, -68.55, -100.53, -67.9);
    box(-99.85, 0.75, -68.55, -99.4, 0.82, -68.2, '#f4f1ea'); col(-99.85, -68.55, -99.36, -68.2);
    G.push(teinter(B(0.5, 0.014, 0.7, '#9e6a4a', -100.75, 0.04, -67.45), '#9e6a4a', T.tissu));
    G.push(C(0.07, 0.06, 0.12, 8, '#8e3b2e', -100, 1.14, -68.8), S(0.1, '#4f7a32', -100, 1.28, -68.8, 1, 0.8, 1));
  });

  /* -- l'entrée : le banc et ses bottes, les patères et les manteaux, le porte-parapluie, le miroir,
     le tapis de couloir, le baromètre, l'applique */
  {
    box(-101.54, 0.42, -60.48, -101.19, 0.46, -59.55, CHENE_C); for (const z of [-60.4, -59.65]) box(-101.5, 0, z - 0.04, -101.23, 0.42, z + 0.04, CHENE);
    col(-101.54, -60.5, -101.17, -59.5);
    for (const [z, c] of [[-60.32, '#2f3a2a'], [-60.17, '#2f3a2a'], [-59.95, '#7a2a24'], [-59.8, '#7a2a24']]) box(-101.45, 0.03, z - 0.06, -101.2, 0.34, z + 0.06, c);
    box(-101.54, 1.65, -60.52, -101.5, 1.75, -59.5, CHENE);
    // le courrier du jour posé sur le banc, le tableau des clés
    G = DETAILS; for (const [dz, dx, c] of [[0, 0, '#f4f1ea'], [0.03, 0.02, '#e6dcc0'], [-0.02, 0.05, '#f4f1ea']]) G.push(B(0.16, 0.006, 0.11, c, -101.36 + dx, 0.464 + Math.abs(dz) * 0.3 + dx * 0.2, -59.66 + dz, dz * 9));
    brut(-98.482, 1.2, -59.93, -98.472, 1.34, -59.61, CHENE_C); for (let i = 0; i < 4; i++) G.push(S(0.012, LAITON, -98.49, 1.3, -59.88 + i * 0.075), B(0.006, 0.05, 0.012, i % 2 ? LAITON : '#9aa3ad', -98.492, 1.26, -59.88 + i * 0.075)); // (sous le baromètre, hors de l'ouverture du séjour) G = BASE;
    for (const [i, [z, c]] of [[-60.32, '#3f5a3a'], [-60.0, '#6b4a30'], [-59.7, '#2f4a6a']].entries()) { const dx = i * 0.004; box(-101.5 + dx, 0.9, z - 0.14, -101.32 + dx, 1.68, z + 0.14, c); box(-101.48 + dx, 1.55, z - 0.17, -101.3 + dx, 1.7, z + 0.17, c); }
    G.push(C(0.12, 0.1, 0.5, 10, '#2b4f5a', -98.75, 0.25, -59.78)); G.push(C(0.015, 0.015, 0.9, 5, '#2b2b2e', -98.72, 0.6, -59.75), C(0.015, 0.015, 0.85, 5, '#7a2a24', -98.8, 0.55, -59.8));
    col(-98.9, -59.95, -98.6, -59.6);
    box(-99.79, 1.1, -68.3, -99.765, 1.85, -67.5, LAITON); box(-99.8, 1.15, -68.25, -99.79, 1.8, -67.55, '#c9d3d6'); // (le miroir ; plus de console : le couloir libre)
    box(-100.55, 0.03, -66.5, -98.85, 0.04, -59.9, '#8e3b2e'); box(-100.43, 0.04, -66.38, -98.97, 0.043, -60.02, '#b8694a'); // (le tapis rouge de la porte au pied de l'escalier, qui a le même : il montre le chemin)
    box(-101.05, 0.03, -70.6, -100.2, 0.04, -66.75, '#8e3b2e'); box(-100.97, 0.04, -70.5, -100.28, 0.043, -66.85, '#b8694a');
    G.push(C(0.12, 0.12, 0.03, 16, '#6b4a30', -98.47, 1.55, -60.05, 'x'), C(0.1, 0.1, 0.01, 16, '#f1ead8', -98.482, 1.55, -60.05, 'x'));
    for (const [x, z] of [[-100.0, -62.4], [-100.45, -68.8]]) { G.push(C(0.05, 0.05, 0.1, 8, LAITON, x, HP - 0.05, z), C(0.14, 0.2, 0.14, 12, '#e8d5a8', x, HP - 0.17, z)); lampe('entree', x, HP - 0.17, z, 0.14, 0.2, 0.14); }
    // (le cellier : une ampoule nue au bout de son fil ; la salle de bain et les toilettes : un globe d'opaline)
    G.push(C(0.004, 0.004, 0.36, 4, FONTE, -106.1, HP - 0.18, -69.5), S(0.045, '#f4efe3', -106.1, HP - 0.39, -69.5, 1, 1.25, 1)); lampe('cellier', -106.1, HP - 0.39, -69.5, 0.05, 0.05, 0.1, { force: 1.1 });
    for (const [k, x, z] of [['sdb', -103.1, -69.4], ['wc', -100.45, -71.75]]) { G.push(C(0.06, 0.06, 0.03, 8, LAITON, x, HP - 0.015, z), S(0.12, '#f1ece0', x, HP - 0.13, z, 1, 0.85, 1)); lampe(k, x, HP - 0.13, z, 0.12, 0.12, 0.17, { force: 1.25 }); }
  }

  /* ============================================================ l'étage (ses meubles arrêtent à l'étage seulement) */
  const hb = (x0, y0, z0, x1, y1, z1, c) => box(x0, ET + y0, z0, x1, ET + y1, z1, c);
  const ch = (x0, z0, x1, z1) => col(x0, z0, x1, z1, 'haut');
  // (des plafonniers courts, en bas aussi dans l'entrée : pendus plus bas, ils passaient devant la caméra)
  const lustre = (x, z, k) => { G.push(C(0.04, 0.04, 0.1, 8, LAITON, x, YH - 0.05, z), C(0.17, 0.25, 0.16, 14, '#e8d5a8', x, YH - 0.18, z)); lampe(k, x, YH - 0.18, z, 0.17, 0.25, 0.16); };
  const tissu = (x0, y0, z0, x1, y1, z1, c) => G.push(teinter(B(x1 - x0, y1 - y0, z1 - z0, c, (x0 + x1) / 2, ET + (y0 + y1) / 2, (z0 + z1) / 2), c, T.tissu));

  /* -- le palier : le tapis de couloir, le coffre sous la fenêtre, un miroir, les cadres de famille
     sur le mur de la cage (on les voit par-dessus la rampe), le baromètre, la fougère côté cour, deux suspensions */
  {
    hb(-101.0, 0, -71.95, -100.2, 0.012, -60.6, '#8e3b2e'); hb(-100.93, 0.012, -71.88, -100.27, 0.016, -60.67, '#b8694a');
    hb(-100.2, 0, -72.1, -98.55, 0.011, -71.25, '#8e3b2e'); hb(-100.27, 0.011, -72.03, -98.62, 0.0155, -71.32, '#b8694a'); // (de la dernière marche à la chambre)
    decale(1.0, 8.6, () => { // (le coffre, sous la fenêtre de la cour : au nord, il serrait le passage vers la chambre)
    hb(-101.47, 0, -68.53, -100.57, 0.44, -68.1, '#6b4a30'); hb(-101.49, 0.44, -68.55, -100.55, 0.5, -68.08, '#5a3f2b');
    for (const x of [-101.3, -100.75]) hb(x - 0.03, 0.05, -68.55, x + 0.03, 0.47, -68.54, FONTE);
    G.push(C(0.07, 0.05, 0.22, 8, '#2b4f5a', -101.2, ET + 0.61, -68.32), S(0.09, '#e8d5a8', -101.2, ET + 0.78, -68.32, 1, 0.6, 1));
    ch(-101.52, -68.55, -100.54, -68.06);
    });
    decale(0, -0.9, () => {
    hb(-101.535, 1.1, -64.25, -101.52, 1.85, -63.55, LAITON); hb(-101.52, 1.14, -64.21, -101.515, 1.81, -63.59, '#c9d3d6');
    });
    decale(0, -4, () => {
    for (const [z, w, h, c] of [[-66.2, 0.36, 0.46, '#5a4a3a'], [-65.3, 0.3, 0.38, '#7a5a2a'], [-64.45, 0.42, 0.32, '#3e3a36'], [-63.6, 0.3, 0.4, '#8c6a32']]) {
      hb(-98.49, 1.45 - h / 2 + 0.2, z - w / 2, -98.47, 1.45 + h / 2 + 0.2, z + w / 2, c); hb(-98.495, 1.45 - h / 2 + 0.24, z - w / 2 + 0.04, -98.49, 1.45 + h / 2 + 0.16, z + w / 2 - 0.04, '#d9d0bd');
    }
    G.push(C(0.12, 0.12, 0.03, 16, '#6b4a30', -101.53, ET + 1.55, -67.8, 'x'), C(0.1, 0.1, 0.01, 16, '#f1ead8', -101.515, ET + 1.55, -67.8, 'x'));
    });
    G.push(C(0.15, 0.12, 0.3, 10, '#a5583a', -98.8, ET + 0.15, -59.85), S(0.3, '#4f7a32', -98.8, ET + 0.5, -59.85, 1, 0.75, 1)); ch(-99.0, -60.05, -98.6, -59.45);
    decale(0, -0.9, () => {
    hb(-101.53, 0.74, -64.36, -101.24, 0.79, -63.44, NOYER); for (const z of [-64.3, -63.5]) hb(-101.3, 0, z - 0.025, -101.25, 0.74, z + 0.025, NOYER); hb(-101.52, 0.6, -64.34, -101.48, 0.74, -63.46, NOYER); ch(-101.54, -64.38, -101.22, -63.42);
    G = DETAILS; G.push(C(0.05, 0.035, 0.16, 8, '#5f8a87', -101.38, ET + 0.87, -64.1), S(0.08, '#c9704a', -101.38, ET + 1.02, -64.1), B(0.2, 0.03, 0.14, '#7a2a24', -101.38, ET + 0.805, -63.7, 0.3), B(0.18, 0.025, 0.13, '#cdb98a', -101.38, ET + 0.832, -63.7, -0.2)); G = BASE;
    });
    { const f = R(-101.05, -59.95, 2.2), h = Math.PI, V = '#a9735a'; const fb = (w, hh, d, c, lx, y, lz) => { const [X, Z] = f(lx, lz); G.push(pave(w, hh, d, c, X, ET + y, Z, 2.2)); };
      fb(0.62, 0.38, 0.58, V, 0, 0.23, 0); fb(0.62, 0.5, 0.13, V, 0, 0.66, -0.24); for (const s of [-1, 1]) fb(0.1, 0.2, 0.52, V, s * 0.29, 0.5, 0); const [X, Z] = f(0, 0.04); G.push(S(0.26, '#c99a7a', X, ET + 0.44, Z, 1, 0.3, 1, 1)); ch(-101.45, -60.35, -100.65, -59.55); }
    lustre(-100.45, -68.9, 'palier'); lustre(-100.0, -62.6, 'palier');
  }

  /* -- la chambre : le grand lit de chêne, sa tête haute contre le pignon (on y dort, on s'y réveille au matin), le
     couvre-lit piqué, les oreillers, le plaid ; les chevets et leurs lampes ; l'armoire ; la cheminée de marbre et son
     trumeau ; la commode entre les fenêtres ; le fauteuil crapaud et le lampadaire ; la chaise et ses vêtements ; le tapis,
     les rideaux, les pantoufles, le tableau au-dessus du lit */
  decale(0, 0, () => {
    const zl = -61.7; // (en miroir : le lit au milieu du pignon, en z = -68,9)
    hb(-92.6, 0, zl - 0.86, -92.45, 1.32, zl + 0.86, CHENE); hb(-92.6, 1.32, zl - 0.6, -92.46, 1.5, zl + 0.6, CHENE); hb(-92.64, 0.75, zl - 0.7, -92.6, 1.22, zl + 0.7, '#6b4a30');
    for (const s of [-1, 1]) hb(-92.62, 0, zl + s * 0.84 - 0.05, -92.5, 1.42, zl + s * 0.84 + 0.05, CHENE), G.push(S(0.05, CHENE, -92.56, ET + 1.46, zl + s * 0.84));
    hb(-94.56, 0, zl - 0.86, -94.44, 0.72, zl + 0.86, CHENE); for (const s of [-1, 1]) G.push(S(0.045, CHENE, -94.5, ET + 0.76, zl + s * 0.82));
    for (const s of [-1, 1]) hb(-94.44, 0.15, zl + s * 0.8 - 0.05, -92.6, 0.38, zl + s * 0.8 + 0.05, CHENE);
    tissu(-94.44, 0.3, zl - 0.78, -92.62, 0.56, zl + 0.78, LIN);
    tissu(-94.42, 0.56, zl - 0.82, -93.05, 0.67, zl + 0.82, '#b5796c'); tissu(-94.43, 0.4, zl - 0.83, -93.05, 0.66, zl - 0.79, '#b5796c'); tissu(-94.43, 0.4, zl + 0.79, -93.05, 0.66, zl + 0.83, '#b5796c');
    tissu(-93.05, 0.56, zl - 0.78, -92.64, 0.61, zl + 0.78, LIN);
    for (const s of [-1, 1]) G.push(S(0.21, '#f4f1ea', -92.86, ET + 0.7, zl + s * 0.38, 0.85, 0.36, 1.6));
    tissu(-94.38, 0.67, zl - 0.6, -94.02, 0.71, zl + 0.6, '#3f5a3a');
    G.push(teinter(S(1.0, '#b5796c', -93.72, ET + 0.63, zl, 0.66, 0.1, 0.8, 1), '#b5796c', T.tissu));
    for (const s of [-1, 1]) G.push(teinter(S(0.16, '#3f5a3a', -93.1, ET + 0.74, zl + s * 0.2, 0.5, 1, 1, 1), '#3f5a3a', T.tissu));
    for (const s of [-1, 1]) { hb(-92.645, 0.62, zl + s * 0.36 - 0.3, -92.63, 1.2, zl + s * 0.36 + 0.3, '#a98a62'); hb(-94.575, 0.18, zl + s * 0.4 - 0.34, -94.56, 0.62, zl + s * 0.4 + 0.34, '#a98a62'); }
    ch(-94.58, zl - 0.88, -92.45, zl + 0.88);
    for (const s of [-1, 1]) {
      const zc = zl + s * 1.12;
      hb(-92.9, 0, zc - 0.23, -92.47, 0.58, zc + 0.23, NOYER); hb(-92.92, 0.58, zc - 0.25, -92.46, 0.61, zc + 0.25, NOYER); hb(-92.91, 0.3, zc - 0.2, -92.9, 0.5, zc + 0.2, '#5a3f2b');
      G.push(C(0.05, 0.07, 0.04, 10, LAITON, -92.68, ET + 0.63, zc), C(0.012, 0.012, 0.22, 6, LAITON, -92.68, ET + 0.76, zc), C(0.09, 0.14, 0.15, 12, '#e8d5a8', -92.68, ET + 0.9, zc));
      ch(-92.92, zc - 0.25, -92.45, zc + 0.25); lampe('chambre', -92.68, ET + 0.9, zc, 0.09, 0.14, 0.15, { inter: s > 0 });
    }
    hb(-92.88, 0.61, zl - 1.24, -92.72, 0.65, zl - 1.08, '#2f4a6a'); G.push(C(0.03, 0.025, 0.1, 8, '#c9d3d6', -92.82, ET + 0.66, zl + 1.0));
    // l'armoire de chêne, ses portes moulurées, sa corniche
    hb(-98.3, 0, -64.24, -96.7, 2.12, -63.66, CHENE); hb(-98.36, 2.12, -64.24, -96.64, 2.22, -63.6, '#4a3324'); hb(-98.302, 0, -63.68, -96.698, 0.12, -63.62, '#4a3324');
    for (const s of [-1, 1]) { hb(-97.5 + s * 0.38 - 0.33, 0.25, -63.66, -97.5 + s * 0.38 + 0.33, 1.95, -63.64, '#6b4a30'); G.push(S(0.025, LAITON, -97.5 + s * 0.06, ET + 1.15, -63.62)); }
    ch(-98.36, -64.24, -96.64, -63.6); mursH.push([-98.36, -64.24, -96.64, -63.6]);
    // la chaise et ses vêtements, entre l'armoire et la cheminée
    { const c = R(-96.3, -63.95, 0), h = 0; bx(c, h, 0.42, 0.05, 0.42, CHENE_C, 0, ET + 0.45, 0); bx(c, h, 0.42, 0.45, 0.04, CHENE_C, 0, ET + 0.7, -0.2); for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(c, h, 0.04, 0.45, 0.04, CHENE_C, sx * 0.18, ET + 0.22, sz * 0.18);
      bx(c, h, 0.44, 0.06, 0.38, '#4f6a7a', 0, ET + 0.5, 0.022); bx(c, h, 0.36, 0.3, 0.05, '#b9b4aa', 0, ET + 0.62, -0.18); ch(-96.53, -64.2, -96.07, -63.72); }
    // la cheminée de marbre (le conduit de celle du séjour monte derrière), son trumeau doré, la pendule et les bougeoirs
    { const M = '#ddd6cb', M2 = '#c9c1b5';
      hb(-95.86, 0, -64.24, -95.66, 0.86, -63.97, M); hb(-94.74, 0, -64.24, -94.54, 0.86, -63.97, M); hb(-95.86, 0.86, -64.24, -94.54, 0.96, -63.97, M2);
      hb(-95.93, 0.96, -64.24, -94.47, 1.01, -63.92, M); hb(-95.66, 0, -64.24, -94.74, 0.86, -64.2, '#1e1c1a'); hb(-96.0, 0, -63.97, -94.4, 0.02, -63.62, M2);
      hb(-95.5, 0.02, -64.18, -94.9, 0.06, -64.0, FONTE);
      hb(-95.78, 1.1, -64.24, -94.62, 2.3, -64.21, '#b8954a'); hb(-95.7, 1.18, -64.21, -94.7, 2.22, -64.2, '#c9d3d6');
      hb(-95.3, 1.01, -64.18, -95.1, 1.28, -64.06, '#8c6a32'); G.push(C(0.07, 0.07, 0.01, 14, '#f1ead8', -95.2, ET + 1.17, -64.055, 'z'));
      for (const x of [-95.75, -94.65]) G.push(C(0.03, 0.04, 0.2, 8, LAITON, x, ET + 1.11, -64.08), C(0.01, 0.01, 0.12, 6, '#f4f1ea', x, ET + 1.27, -64.08));
      ch(-95.93, -64.24, -94.47, -63.92); }
    decale(0, 1.4, () => {
    // la commode entre les fenêtres ; dessus, un bouquet, un coffret, un cadre
    hb(-95.85, 0, -59.95, -94.55, 0.85, -59.45, NOYER); hb(-95.9, 0.85, -59.99, -94.5, 0.89, -59.45, '#5a3f2b');
    for (let i = 0; i < 3; i++) { hb(-95.8, 0.1 + i * 0.25, -59.97, -94.6, 0.3 + i * 0.25, -59.95, '#5a3f2b'); for (const x of [-95.5, -94.9]) G.push(S(0.018, LAITON, x, ET + 0.2 + i * 0.25, -59.97)); }
    G.push(C(0.06, 0.05, 0.2, 8, '#e9e4d6', -95.6, ET + 0.99, -59.7), S(0.11, '#e86a8a', -95.6, ET + 1.15, -59.7, 1, 0.8, 1), S(0.06, '#5d8a36', -95.53, ET + 1.1, -59.66));
    hb(-95.1, 0.89, -59.8, -94.85, 0.97, -59.62, '#6b2f3a'); hb(-94.75, 0.89, -59.6, -94.6, 1.1, -59.57, '#8c6a32');
    ch(-95.9, -59.99, -94.5, -59.45);
    // le fauteuil crapaud près de la fenêtre, le lampadaire (dans le coin du pignon : la porte et le pied du lit restent libres)
    decale(4.35, 0, () => { const f = R(-97.7, -60.05, Math.PI), h = Math.PI, V = '#b88a7a';
      bx(f, h, 0.64, 0.4, 0.6, V, 0, ET + 0.22, 0); bx(f, h, 0.64, 0.5, 0.14, V, 0, ET + 0.65, -0.24); for (const s of [-1, 1]) bx(f, h, 0.1, 0.2, 0.55, V, s * 0.3, ET + 0.5, 0);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(f, h, 0.04, 0.05, 0.04, NOYER, sx * 0.27, ET + 0.025, sz * 0.25);
      emprise(f, h, 0.66, 0.62, 0, 0, 'haut'); });
    decale(5.45, 0, () => {
    G.push(C(0.12, 0.14, 0.03, 12, LAITON, -98.15, ET + 0.018, -59.7), C(0.012, 0.012, 1.45, 6, LAITON, -98.15, ET + 0.73, -59.7), C(0.13, 0.2, 0.22, 12, '#efe3c8', -98.15, ET + 1.5, -59.7));
    lampe('chambre', -98.15, ET + 1.5, -59.7, 0.13, 0.2, 0.22); });
    });
    // le tapis sous le lit, les pantoufles, les rideaux, le tableau, la suspension
    hb(-95.4, 0, -63.1, -92.7, 0.01, -60.9, '#7a4a3a'); hb(-95.3, 0.01, -63.0, -92.8, 0.014, -61.0, '#c9a46a'); hb(-95.0, 0.014, -62.7, -93.1, 0.016, -61.3, '#8e3b2e');
    hb(-94.25, 0.016, -60.62, -94.0, 0.06, -60.5, '#8e3b2e'); hb(-94.25, 0.016, -60.44, -94.0, 0.06, -60.32, '#8e3b2e');
    hb(-92.47, 1.62, zl - 0.45, -92.45, 2.12, zl + 0.45, '#8c6a32'); hb(-92.48, 1.66, zl - 0.41, -92.47, 2.08, zl + 0.41, '#6e8a7a');
    lustre(-95.4, -61.4, 'chambre');
  }, -130.6);

  /* -- le bureau : la table de travail, l'ordinateur (POSTE : on s'y assoit), la lampe de banquier, le registre de cave, une bouteille du domaine
     et son verre ; la bibliothèque contre le pignon ; la carte des parcelles au mur ; le coffre-fort ; le fauteuil club près
     de la fenêtre ; le casier à bouteilles ; le globe ; le tapis */
  decale(0, 0, () => {
    const hh = k => { const v = Math.sin(k * 78.233 + 1.7) * 43758.5453; return v - Math.floor(v); };
    // (contre le mur de la carte, face au mur : la porte et le milieu de la pièce restent libres)
    { const x = -96.2, z0 = -65.1, z1 = -64.4, yt = 0.77;
      hb(x - 0.8, yt - 0.05, z0, x + 0.8, yt, z1, NOYER); hb(x - 0.42, yt, z0 + 0.03, x + 0.42, yt + 0.003, z0 + 0.42, '#3f5a3a');
      for (const s of [-1, 1]) { hb(x + s * 0.62 - 0.15, 0, z0 + 0.05, x + s * 0.62 + 0.15, yt - 0.05, z1 - 0.03, '#5a3f2b'); for (let i = 0; i < 3; i++) G.push(S(0.015, LAITON, x + s * 0.62, ET + 0.15 + i * 0.22, z0 + 0.04)); }
      // l'ordinateur portable ouvert (pc.js, le même que celui du bureau du chai), sa souris
      hb(x - 0.165, yt + 0.003, z0 + 0.04, x + 0.165, yt + 0.021, z0 + 0.28, '#2b2d33'); hb(x - 0.15, yt + 0.021, z0 + 0.06, x + 0.15, yt + 0.023, z0 + 0.18, '#4a4d55');
      G.push(B(0.33, 0.22, 0.014, '#2b2d33').rotateX(0.26).translate(x, ET + yt + 0.122, z0 + 0.305), B(0.3, 0.19, 0.004, '#dfeef8').rotateX(0.26).translate(x, ET + yt + 0.122, z0 + 0.294));
      hb(x + 0.24, yt + 0.003, z0 + 0.12, x + 0.3, yt + 0.028, z0 + 0.22, '#2b2d33');
      // la lampe de banquier, le registre de cave, les papiers, une bouteille du domaine et son verre
      G.push(C(0.06, 0.07, 0.03, 10, LAITON, x - 0.6, ET + yt + 0.015, z1 - 0.2), C(0.01, 0.01, 0.3, 6, LAITON, x - 0.6, ET + yt + 0.16, z1 - 0.2)); hb(x - 0.75, yt + 0.29, z1 - 0.27, x - 0.45, yt + 0.36, z1 - 0.13, '#2f6a3a');
      hb(x + 0.46, yt, z0 + 0.12, x + 0.74, yt + 0.05, z0 + 0.36, '#6b2f3a'); hb(x - 0.74, yt, z0 + 0.08, x - 0.5, yt + 0.012, z0 + 0.38, '#f4f1ea');
      G.push(C(0.035, 0.035, 0.24, 10, '#3a1f24', x + 0.66, ET + yt + 0.12, z1 - 0.14), C(0.012, 0.012, 0.08, 6, '#3a1f24', x + 0.66, ET + yt + 0.28, z1 - 0.14), C(0.03, 0.012, 0.06, 8, '#c9d3d6', x + 0.52, ET + yt + 0.03, z1 - 0.12));
      ch(x - 0.8, z0, x + 0.8, -64.36);
      // la chaise de cuir, tournée vers l'écran
      const c = R(x, z0 - 0.59, 0), h = 0; bx(c, h, 0.48, 0.06, 0.46, '#6b3a24', 0, ET + 0.47, 0); bx(c, h, 0.44, 0.5, 0.06, '#6b3a24', 0, ET + 0.78, -0.25); G.push(C(0.03, 0.03, 0.42, 6, FONTE, x, ET + 0.23, z0 - 0.59)); bx(c, h, 0.5, 0.03, 0.05, FONTE, 0, ET + 0.03, 0); bx(c, h, 0.05, 0.03, 0.5, FONTE, 0, ET + 0.034, 0);
      ch(x - 0.24, z0 - 0.87, x + 0.24, z0 - 0.36); }
    // la bibliothèque du pignon
    hb(-92.8, 0, -67.4, -92.45, 2.2, -67.36, NOYER); hb(-92.8, 0, -64.94, -92.45, 2.2, -64.9, NOYER); hb(-92.84, 2.18, -67.44, -92.45, 2.25, -64.86, '#4a3324');
    for (let j = 0; j < 5; j++) {
      const y = 0.08 + j * 0.43; hb(-92.8, y - 0.025, -67.36, -92.45, y, -64.94, NOYER);
      G = DETAILS; for (let z = -67.34, k = 0; ; k++) { const w = 0.025 + 0.035 * hh(j * 13 + k), h = 0.2 + 0.14 * hh(j * 7 + k * 5), c = ['#7a2a24', '#2f4a6a', '#3f5a3a', '#8c6a32', '#e0c9a0', '#5a3f2b'][Math.floor(hh(k + j * 3) * 6)]; if (z + w > -64.96) break; brut(-92.74, ET + y, z, -92.5, ET + y + h, z + w, c); z += w + 0.004; } G = BASE;
    }
    ch(-92.84, -67.44, -92.45, -64.86); mursH.push([-92.84, -67.44, -92.45, -64.86]);
    // la carte des parcelles du domaine (le mur côté chambre) : les vignes en lanières, le ruisseau, le domaine
    hb(-95.35, 1.12, -64.38, -93.65, 2.02, -64.36, '#6b4a30'); hb(-95.29, 1.18, -64.385, -93.71, 1.96, -64.38, '#e9dfc4');
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const x0 = -95.24 + i * 0.255, y0 = 1.22 + j * 0.245; hb(x0, y0, -64.388, x0 + 0.23 - 0.05 * hh(i * 3 + j), y0 + 0.21, -64.385, ['#7f9046', '#8a9a4c', '#6b7a3a', '#a89a6a', '#9aa35a'][Math.floor(hh(i + j * 7) * 5)]); }
    hb(-95.29, 1.45, -64.389, -93.71, 1.47, -64.386, '#4f93b8'); G.push(S(0.025, '#c42d3a', -94.4, ET + 1.6, -64.39));
    // les médailles des concours et un diplôme encadré, à côté de la carte ; les classeurs du domaine sur le casier
    G = DETAILS; for (const [i, c] of ['#c9a55a', '#b9bcc0', '#a8683a'].entries()) { G.push(C(0.05, 0.05, 0.008, 14, c, -93.42 + i * 0.16, ET + 1.78, -64.366, 'z')); brut(-93.445 + i * 0.16, ET + 1.82, -64.364, -93.395 + i * 0.16, ET + 1.95, -64.36, i === 1 ? '#2f4a6a' : '#9e3b32'); }
    for (let i = 0; i < 6; i++) brut(-98.3, ET + 1.0, -65.6 + i * 0.085, -98.07, ET + 1.31, -65.525 + i * 0.085, ['#3f5a3a', '#2f4a6a', '#3e3a36', '#7a2a24', '#3f5a3a', '#c9a55a'][i]); G = BASE;
    cadre(-93.22, ET + 1.36, -64.36 - 0.012, 0.42, 0.32, 'z', -1, '#8c6a32', '#efe9da');
    // le coffre-fort entre les fenêtres, le fauteuil club, le casier à bouteilles, le globe, le tapis, la suspension
    decale(0, 2.6, () => {
    hb(-95.6, 0, -68.55, -95.0, 0.82, -68.05, FONTE); hb(-95.55, 0.08, -68.06, -95.05, 0.76, -68.04, '#3a3a3e'); G.push(C(0.05, 0.05, 0.03, 12, LAITON, -95.3, ET + 0.5, -68.03, 'z'));
    ch(-95.6, -68.55, -95.0, -68.05);
    { const f = R(-94.2, -67.45, -Math.PI / 2 - 0.4), h = -Math.PI / 2 - 0.4, Cu = '#6b3a24';
      bx(f, h, 0.78, 0.42, 0.76, Cu, 0, ET + 0.21, 0); bx(f, h, 0.78, 0.45, 0.18, Cu, 0, ET + 0.62, -0.3); for (const s of [-1, 1]) bx(f, h, 0.16, 0.3, 0.76, Cu, s * 0.31, ET + 0.5, 0);
      ch(-94.62, -67.87, -93.78, -67.03); }
    });
    hb(-98.34, 0, -65.65, -98.04, 1.0, -64.45, NOYER);
    G = DETAILS; for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) G.push(C(0.035, 0.035, 0.28, 8, ['#2a3a24', '#3a1f24', '#2a3a24'][(i + k) % 3], -98.177, ET + 0.14 + i * 0.24, -65.53 + k * 0.2, 'x')); G = BASE;
    ch(-98.34, -65.67, -98.0, -64.43);
    G.push(C(0.12, 0.14, 0.03, 12, NOYER, -93.6, ET + 0.018, -65.15), C(0.02, 0.02, 0.8, 6, NOYER, -93.6, ET + 0.4, -65.15), S(0.17, '#4f7f9a', -93.6, ET + 0.95, -65.15), C(0.18, 0.18, 0.012, 20, LAITON, -93.6, ET + 0.95, -65.15, 'x'));
    ch(-93.78, -65.33, -93.42, -64.97);
    hb(-97.5, 0, -67.7, -94.7, 0.01, -65.3, '#6b4a3a'); hb(-97.4, 0.01, -67.6, -94.8, 0.014, -65.4, '#b8694a');
    lustre(-95.4, -67.3, 'bureau'); lampe('bureau', -96.8, ET + 1.1, -64.6, 0.13, 0.13, 0.07);
  }, -130.6);

  /* -- la lingerie : l'armoire à linge contre le pignon, la machine à coudre sous la fenêtre (et sa chaise), la table à
     repasser, son fer et le linge plié, le panier d'osier, le séchoir et ses draps, les étagères de linge, le mannequin de
     couturière */
  {
    hb(-107.55, 0, -62.9, -106.95, 2.15, -61.2, '#9a7b55'); hb(-107.55, 2.15, -62.95, -106.9, 2.24, -61.15, '#6e5a44');
    for (const z of [-62.48, -61.62]) { hb(-106.96, 0.2, z - 0.38, -106.94, 2.0, z + 0.38, '#8a6d4a'); G.push(S(0.022, LAITON, -106.93, ET + 1.1, z + (z < -62 ? 0.32 : -0.32))); }
    ch(-107.55, -62.95, -106.9, -61.15); mursH.push([-107.55, -62.95, -106.9, -61.15]);
    hb(-106.85, 0.7, -59.98, -105.95, 0.75, -59.47, '#6b4a30'); for (const x of [-106.8, -106.0]) hb(x - 0.03, 0, -59.94, x + 0.03, 0.7, -59.5, FONTE);
    hb(-106.6, 0.75, -59.8, -106.2, 0.85, -59.6, FONTE); hb(-106.6, 0.85, -59.8, -106.52, 1.02, -59.6, FONTE); hb(-106.6, 0.98, -59.8, -106.2, 1.04, -59.6, FONTE); hb(-106.56, 0.9, -59.81, -106.25, 0.915, -59.8, LAITON);
    G.push(C(0.02, 0.02, 0.04, 8, '#c42d3a', -106.3, ET + 1.06, -59.7)); hb(-106.1, 0.75, -59.85, -105.98, 0.79, -59.6, '#7d8a99');
    ch(-106.86, -59.99, -105.94, -59.45);
    { const c = R(-106.4, -60.4, Math.PI), h = Math.PI; bx(c, h, 0.4, 0.05, 0.4, CHENE_C, 0, ET + 0.45, 0); bx(c, h, 0.4, 0.42, 0.04, CHENE_C, 0, ET + 0.68, -0.18); for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(c, h, 0.035, 0.45, 0.035, CHENE_C, sx * 0.17, ET + 0.22, sz * 0.17); ch(-106.62, -60.62, -106.18, -60.18); }
    decale(0, -1.2, () => {
    hb(-105.0, 0.84, -61.95, -103.8, 0.87, -61.6, '#e8e6df'); hb(-105.0, 0.82, -61.95, -103.8, 0.84, -61.6, '#9fb3bf');
    for (const s of [-1, 1]) G.push(B(0.03, 1.0, 0.03, FONTE, 0, 0, 0).rotateZ(s * 0.5).translate(-104.4, ET + 0.42, -61.78)); // (les pieds en X)
    hb(-104.0, 0.87, -61.86, -103.84, 0.93, -61.7, '#b9b4aa'); G.push(C(0.012, 0.012, 0.08, 6, FONTE, -103.92, ET + 0.97, -61.78));
    hb(-104.95, 0.87, -61.9, -104.6, 0.97, -61.65, '#f4f1ea'); hb(-104.93, 0.97, -61.88, -104.62, 1.02, -61.67, '#9fb3bf');
    ch(-105.02, -61.97, -103.78, -61.58);
    });
    decale(-1.0, -2.3, () => {
    G.push(C(0.26, 0.21, 0.3, 14, '#b8955e', -105.6, ET + 0.15, -62.9), S(0.22, '#f4f1ea', -105.6, ET + 0.3, -62.9, 1, 0.4, 1)); ch(-105.86, -63.16, -105.34, -62.64);
    });
    for (const x of [-103.85, -102.55]) hb(x - 0.02, 0, -60.42, x + 0.02, 1.25, -60.38, CHENE_C), hb(x - 0.02, 0, -60.02, x + 0.02, 1.25, -59.98, CHENE_C);
    for (const [y, z] of [[1.22, -60.4], [1.22, -60.0], [0.8, -60.2]]) hb(-103.87, y, z - 0.012, -102.53, y + 0.025, z + 0.012, CHENE_C);
    tissu(-103.75, 0.55, -60.41, -103.1, 1.22, -60.39, '#f4f1ea'); tissu(-103.0, 0.7, -60.01, -102.62, 1.22, -59.99, '#9fb3bf'); tissu(-103.2, 0.45, -60.21, -102.7, 0.8, -60.19, '#e8c9c0');
    ch(-103.9, -60.45, -102.5, -59.95);
    decale(0, -2.3, () => {
    hb(-105.5, 0, -63.94, -103.9, 1.8, -63.9, '#e4ddd0');
    for (let j = 0; j < 4; j++) { const y = 0.4 + j * 0.42; hb(-105.5, y - 0.025, -63.94, -103.9, y, -63.6, '#e4ddd0'); for (let k = 0; k < 4; k++) { const c = [LIN, '#9fb3bf', '#e8c9c0', '#f4f1ea'][(j + k) % 4]; hb(-105.42 + k * 0.39, y, -63.88, -105.1 + k * 0.39, y + 0.18 + 0.03 * ((j + k) % 3), -63.64, c); } }
    ch(-105.52, -63.94, -103.88, -63.58);
    G.push(C(0.12, 0.14, 0.03, 10, NOYER, -102.3, ET + 0.018, -63.25), C(0.015, 0.015, 0.95, 6, NOYER, -102.3, ET + 0.48, -63.25), S(0.2, '#efe3c8', -102.3, ET + 1.22, -63.25, 1, 1.35, 0.75), S(0.17, '#efe3c8', -102.3, ET + 1.0, -63.25, 1, 0.8, 0.7));
    tissu(-102.46, 0.82, -63.4, -102.14, 1.3, -63.09, '#7a2a24'); ch(-102.5, -63.45, -102.1, -63.05);
    });
    cadre(-101.66 - 0.012, ET + 1.6, -60.1, 0.4, 0.5, 'x', -1, '#8c6a32', '#c9d3c0'); G.push(teinter(B(1.5, 0.014, 0.9, '#9e6a4a', -104.4, ET + 0.012, -62.1), '#9e6a4a', T.tissu));
    lustre(-104.6, -62.6, 'lingerie');
  }

  /* -- la salle d'eau : la table de toilette à dessus de marbre et ses deux vasques, le grand miroir, les appliques ; la
     douche dans le coin, son rideau ; les toilettes ; le porte-serviettes ; le radiateur de fonte ; le panier à linge ; une
     fougère sur l'appui ; le tapis de bain */
  decale(0, -4, () => {
    decale(0, 1.7, () => {
    hb(-105.2, 0, -64.6, -103.8, 0.8, -64.06, NOYER); hb(-105.25, 0.8, -64.65, -103.75, 0.84, -64.06, '#e8e4dc');
    for (const x of [-104.85, -104.15]) { G.push(C(0.16, 0.11, 0.1, 14, '#f4f1ea', x, ET + 0.86, -64.35), C(0.012, 0.012, 0.14, 6, LAITON, x, ET + 0.95, -64.12)); hb(x - 0.01, 1.0, -64.25, x + 0.01, 1.02, -64.12, LAITON); }
    hb(-105.1, 1.08, -64.075, -103.9, 1.92, -64.06, '#8c6a32'); hb(-105.04, 1.13, -64.08, -103.96, 1.87, -64.075, '#c9d3d6');
    for (const x of [-105.3, -103.7]) G.push(C(0.05, 0.07, 0.12, 10, '#efe3c8', x, ET + 1.7, -64.13));
    ch(-105.25, -64.65, -103.75, -64.06);
    });
    hb(-107.55, 0, -68.55, -106.6, 0.08, -67.6, '#f4f1ea'); hb(-106.62, 1.98, -67.62, -106.58, 2.01, -68.55, '#c9c9c9'); hb(-107.55, 1.98, -67.62, -106.6, 2.01, -67.58, '#c9c9c9');
    tissu(-106.62, 0.25, -68.3, -106.6, 1.98, -67.7, '#dfe6ea'); tissu(-107.4, 0.25, -67.61, -106.9, 1.98, -67.59, '#dfe6ea');
    G.push(C(0.07, 0.07, 0.02, 12, '#c9c9c9', -107.2, ET + 1.95, -68.3), C(0.012, 0.012, 0.5, 6, '#c9c9c9', -107.48, ET + 1.75, -68.3));
    ch(-107.55, -68.55, -106.58, -67.58);
    hb(-107.55, 0, -66.95, -107.1, 0.42, -66.55, '#f4f1ea'); hb(-107.55, 0.42, -66.95, -107.08, 0.45, -66.52, '#f4f1ea'); hb(-107.55, 0.45, -66.92, -107.4, 0.8, -66.58, '#f4f1ea');
    ch(-107.55, -66.97, -107.06, -66.5);
    hb(-101.7, 0.95, -67.55, -101.68, 1.0, -66.85, LAITON); hb(-101.7, 1.25, -67.55, -101.68, 1.3, -66.85, LAITON);
    tissu(-101.74, 0.65, -67.45, -101.7, 1.3, -67.15, '#9fb3bf'); tissu(-101.74, 0.85, -67.1, -101.7, 1.3, -66.9, '#f4f1ea');
    for (let i = 0; i < 6; i++) hb(-103.55 + i * 0.13, 0.12, -68.55, -103.47 + i * 0.13, 0.72, -68.42, '#d9d9d6');
    hb(-103.58, 0.12, -68.53, -102.8, 0.16, -68.44, '#d9d9d6'); hb(-103.58, 0.68, -68.53, -102.8, 0.72, -68.44, '#d9d9d6');
    decale(0, 1.7, () => { G.push(C(0.17, 0.15, 0.45, 10, '#b8955e', -102.3, ET + 0.23, -64.55)); ch(-102.5, -64.75, -102.1, -64.35); });
    G.push(C(0.07, 0.06, 0.12, 8, '#8e3b2e', -106.4, ET + 0.94, -68.75), S(0.11, '#4f7a32', -106.4, ET + 1.08, -68.75, 1, 0.8, 1));
    hb(-106.5, 0, -67.5, -105.9, 0.012, -67.1, '#9fb3bf');
    // le grand tapis, la chaise paillée et son peignoir, l'étagère des serviettes, un cadre
    G.push(teinter(B(1.9, 0.014, 1.2, '#b9c4c8', -104.5, ET + 0.012, -65.0), '#b9c4c8', T.tissu), teinter(B(1.6, 0.004, 0.9, '#e8e6df', -104.5, ET + 0.021, -65.0), '#e8e6df', T.tissu));
    chaise(-102.3, -67.9, -Math.PI / 2, ET, 'haut'); tissu(-102.52, 0.5, -68.08, -102.47, 1.0, -67.72, '#e8c9c0');
    etagere('x', Z0 + 0.012, -105.6, -104.4, ET + 1.6, 1, [['c', '#f1ece0'], ['c', '#9fb3bf'], ['b', '#e8c9c0'], ['b', '#c9d6dd'], ['s', '#9fb38a']]);
    cadre(-101.66 - 0.012, ET + 1.75, -67.2, 0.34, 0.44, 'x', -1, '#8c6a32', '#c9d6dd');
    lustre(-104.6, -65.4, 'toilette');
  });

  /* -- la lumière (modeles.js : definirInterieur, `vie`) : le soleil coupé dedans ; le jour entre par les fenêtres (une
     source derrière chaque vitre, éteinte avec la nuit) ; chaque pièce a ses lampes et son interrupteur (BITS : Maison les
     allume selon l'heure et là où l'on est) ; le feu du séjour danse. La lumière ne traverse pas les cloisons. */
  const E2 = 0.065, PLUS = { entree0: [[-100, 1.7, -59.85, 0.75], [-100, 2.1, -63.4, 0.55]], entree1: [[-100.6, 1.6, -66.3, 0.5]], palier1: [[-100.6, ET + 1.6, -70.9, 0.4], [-100.6, ET + 1.6, -66.5, 0.4]],
    // (le milieu des grandes pièces, loin des fenêtres : le jour que rendent les murs)
    cuisine0: [[-104.4, 2.0, -64.2, 0.75]], sejour0: [[-95.6, 2.0, -64.2, 0.75]], musique0: [[-95.4, 2.0, -69, 0.6]], bureau0: [[-95.4, ET + 1.9, -63.6, 0.6]], lingerie0: [[-104.6, ET + 1.9, -63.6, 0.6]], toilette0: [[-104.6, ET + 1.9, -68.6, 0.6]], chambre0: [[-95.4, ET + 1.9, -68.4, 0.6]], sdb0: [[-103.1, 1.9, -68.6, 0.45]], cellier0: [[-106, 1.9, -68.4, 0.45]] };
  // (la pièce de vie : ses trois morceaux et le couloir s'éclairent les uns les autres ; une lampe d'à côté garde son interrupteur)
  const VOISINS = { cuisine: ['entree'], entree: ['cuisine', 'sejour'], sejour: ['entree'] };
  const source = l => [l.x, l.y - 0.12, l.z, l.force || (l.rb >= 0.24 ? 1.25 : l.rb >= 0.16 ? 0.9 : 0.5)];
  const piecesDe = (P0, haut) => Object.keys(P0).flatMap(k => P0[k].map((q, n) => {
    const J = [], y = haut ? ET + 1.55 : 1.75, V = haut ? [] : VOISINS[k] || [];
    if (Math.abs(q[3] - Z1) < 0.01) for (const x of (haut ? FEN_H : FEN).s) if (x > q[0] && x < q[2]) J.push([x, y, Z1 - 0.35, 1]);
    if (Math.abs(q[1] - Z0) < 0.01) for (const x of (haut ? FEN_H : FEN).n) if (x > q[0] && x < q[2]) J.push([x, y, Z0 + 0.35, 0.8]);
    return { x0: q[0] - E2, z0: q[1] - E2, x1: q[2] + E2, z1: q[3] + E2, bit: BITS[k], lampes: [...LAMPES.filter(l => l.bit === BITS[k]).map(source), ...LAMPES.filter(l => V.some(v => BITS[v] === l.bit) && l.z > -67).map(l => [...source(l), l.bit])],
      jours: [...J, ...(PLUS[k + n] || []), ...(V.includes('entree') ? PLUS.entree0 : k === 'entree' && !haut && !n ? [[-103.2, y, Z1 - 0.35, 1], [-96.8, y, Z1 - 0.35, 1]] : [])],
      feu: k === 'sejour' || (k === 'entree' && !haut && !n) ? [-95.2, 0.45, -65.3, 1.7] : null };
  }));
  const TON = { couleur: [1.0, 0.78, 0.52], jour: [2.5, 2.5, 2.55], fond: [0.4, 0.4, 0.41], fondNuit: [0.03, 0.03, 0.04], portee: 0.4, porteeJ: 0.3, rebond: 0.1, vie: true };
  const lumiere = { min: [X0 - 0.05, -0.5, Z0 - 0.05], max: [X1 + 0.05, HP + 0.06, Z1 + 0.05], ...TON, pieces: piecesDe(PIECES, false),
    bit: BITS.entree, lampes: [[-100.0, 2.3, -66.0, 0.9]], jours: [[-99.05, 1.8, -66.3, 0.45]] };
  // (l'étage : une boîte au-dessus de celle du bas, ses pièces ; la cage de l'escalier, éclairée d'en haut)
  const lumiereHaut = { min: [X0 - 0.05, HP + 0.06, Z0 - 0.05], max: [X1 + 0.05, YH + 0.06, Z1 + 0.05], ...TON, pieces: piecesDe(PIECES_HAUT, true),
    bit: BITS.palier, lampes: [[-99.05, ET + 2.2, -68.9, 1.0]], jours: [[-99.05, ET + 1.6, -66.2, 0.5]] };
  // ce qui bouge (Maison) : le balancier et les aiguilles de la comtoise, les aiguilles de l'horloge de la cuisine, le feu,
  // les guirlandes du sapin, la vapeur de la marmite
  const anim = {
    comtoise: { x: -97.92, z: -59.68 + -0.2, yCadran: 1.72, yPivot: 1.4, h: Math.PI }, horloge: { x: -101.665, y: 2.15, z: -60.05 },
    feu: { x: -95.2, y: 0.1, z: -65.88 }, sapin: { x: -93.1, z: -59.98 }, marmite: { x: -107.2, y: 1.16, z: -61.75 },
    details: DETAILS, ombres: OMBRES, lampes: LAMPES, rais: RAIS, ms: performance.now() - t0, // (ms : le temps de construction, banc maison)
  };
  // (la caméra : les grands meubles l'arrêtent aussi, et les deux vantaux ouverts du séjour)
  murs.push([-98.22, -59.89, -97.62, -59.45], [-104.32, -66.24, -102.86, -65.74], [-92.81, -66.08, -92.45, -64.92], [-102.3, -66.24, -101.66, -65.6]);
  return { G: BASE, boites, murs, mursH, mursE, lumiere: [lumiere, lumiereHaut], anim };
}

/* ------------------------------------------------------------ la porte d'entrée (son vantail, monde.js la pose)
   Le vantail ancien (deux panneaux moulurés en bas, le haut vitré et son croisillon, le bouton et la fente de laiton), sa
   charnière à l'ouest ; il s'ouvre vers l'intérieur (rotation positive). En bas, la chatière et son volet (qui bat quand le
   chat passe). Rend { pivot, volet }. */
export function porteMaison(couleur = '#3e4f63') {
  const g = [], L = 1.13, H = 2.22, E = 0.06, x0 = 0.01;
  g.push(B(L, H, E, couleur, x0 + L / 2, H / 2, 0));
  for (const s of [-1, 1]) for (const f of [1, -1]) g.push(B(0.38, 0.85, 0.015, couleur === '#3e4f63' ? '#334255' : couleur, x0 + L / 2 + s * 0.24, 0.72, f * (E / 2 + 0.006)));
  for (const f of [1, -1]) { g.push(B(0.84, 0.62, 0.012, '#2f3c4f', x0 + L / 2, 1.68, f * (E / 2 + 0.004))); g.push(B(0.035, 0.62, 0.02, couleur, x0 + L / 2, 1.68, f * (E / 2 + 0.008)), B(0.84, 0.035, 0.02, couleur, x0 + L / 2, 1.68, f * (E / 2 + 0.008))); }
  for (const f of [1, -1]) g.push(S(0.035, LAITON, x0 + L - 0.13, 1.08, f * (E / 2 + 0.03)));
  g.push(B(0.24, 0.045, 0.015, LAITON, x0 + L / 2, 1.26, E / 2 + 0.008));
  // la chatière : son cadre (le volet est à part)
  const xc = CHATIERE.x - (-100.575);
  for (const f of [1, -1]) { g.push(B(0.26, 0.03, 0.02, '#e9e7e1', xc, 0.33, f * (E / 2 + 0.008)), B(0.26, 0.03, 0.02, '#e9e7e1', xc, 0.08, f * (E / 2 + 0.008))); for (const s of [-1, 1]) g.push(B(0.03, 0.28, 0.02, '#e9e7e1', xc + s * 0.115, 0.205, f * (E / 2 + 0.008))); }
  const pivot = new THREE.Group(); pivot.name = 'porte de la maison';
  return { geos: g, pivot, xc };
}

/* ------------------------------------------------------------ les lueurs (des maillages additifs, pas de vraie lampe)
   Une petite texture peinte en code, quatre cases : le halo d'une lampe, une flamme, la tache d'une fenêtre au soleil,
   l'ombre de contact d'un meuble (multipliée). Une seule sorte de matière : un seul programme. */
const CASE = { halo: [0.01, 0.51, 0.49, 0.99], flamme: [0.51, 0.51, 0.99, 0.99], rai: [0.02, 0.02, 0.48, 0.48], ombre: [0.51, 0.01, 0.99, 0.49] };
function peindreLueurs(c) {
  c.fillStyle = '#000'; c.fillRect(0, 0, 256, 256);
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 62);
  g.addColorStop(0, '#fff'); g.addColorStop(0.16, '#a8a8a8'); g.addColorStop(0.45, '#3c3c3c'); g.addColorStop(0.75, '#111'); g.addColorStop(1, '#000');
  c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  c.save(); c.translate(192, 0);
  for (let k = 0; k < 6; k++) {
    const u = k / 5, w = 44 * (1 - u * 0.72), v = Math.round(34 + 221 * u), y0 = 6 + u * 44;
    c.fillStyle = `rgb(${v},${v},${v})`; c.beginPath(); c.moveTo(0, y0); c.bezierCurveTo(w * 0.45, 46 + u * 24, w, 78, w * 0.72, 104); c.quadraticCurveTo(0, 126 - u * 8, -w * 0.72, 104); c.bezierCurveTo(-w, 78, -w * 0.45, 46 + u * 24, 0, y0); c.fill();
  }
  c.restore();
  for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 4; k++) { c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(10 + i * 57 + k * 2, 138 + j * 38 + k * 2, 51 - k * 4, 32 - k * 4); }
  c.fillStyle = '#fff'; c.fillRect(128, 128, 128, 128);
  for (let k = 1; k < 9; k++) { c.fillStyle = 'rgba(46,34,28,0.085)'; c.fillRect(128 + k * 4.5, 128 + k * 4.5, 128 - k * 9, 128 - k * 9); }
}
// des quadrilatères (ou des polygones) à plat dans un seul maillage : positions, cases de la texture, couleurs
class Quads {
  constructor() { this.p = []; this.u = []; this.c = []; this.i = []; }
  poly(P, U, col) {
    const n = this.p.length / 3;
    for (let k = 0; k < P.length; k++) { this.p.push(P[k][0], P[k][1], P[k][2]); this.u.push(U[k][0], U[k][1]); this.c.push(col[0], col[1], col[2]); }
    for (let k = 1; k < P.length - 1; k++) this.i.push(n, n + k, n + k + 1);
  }
  quad(a, b, c, d, [u0, v0, u1, v1], col) { this.poly([a, b, c, d], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], col); }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setIndex(this.i); return g;
  }
}
const PHOTOS = 'Les vendanges du grand-père, le premier tracteur, la noce sous le chêne. Quatre générations dans ces vignes.';
const BUCHE = 'Une bûche, un coup de soufflet : c\'est reparti.';

/* ------------------------------------------------------------ la maison côté jeu */
const NUIT = new THREE.Color('#ffcf8a'), JOUR = new THREE.Color('#2f3c4f'), VITRE = new THREE.Color();
export class Maison {
  // c : { jeu, scene, gestes, hud, ctrl, cam, son, camera, tel, chat, monde : MONDE_MAISON (monde.js : maisonCreuse),
  // dormir(fin) : la nuit passe (main.js), refus() : pourquoi on ne dort pas (ou null), regarder(dedans) : la vue }
  constructor(c) {
    this.c = c; const M = c.monde;
    this.porte = M.porte; this.volet = M.volet; this.int = M.interieur; this.vitres = M.vitres; this.colPorte = M.colPorte;
    this.murs = M.murs; this.mursH = M.mursH; this.mursE = M.mursE; this.A = M.anim;
    const h = c.hud;
    this.etq = { entrer: h.action('Entrer à la maison'), sortir: h.action('Sortir'), lit: h.action('Dormir jusqu\'à 7 h demain'), canape: h.action('S\'asseoir sur le canapé (3 h)'), poste: h.action('S\'asseoir à l\'ordinateur'),
      allumer: h.action('Allumer la lampe'), eteindre: h.action('Éteindre la lampe'), feu: h.action('Ranimer le feu'), photos: h.action('Regarder les photos') };
    // les lampes : ce qu'on a voulu à l'interrupteur (1 allumée, -1 éteinte, 0 : toute seule), quand on est passé dans chaque
    // pièce, ce qui est allumé (masque : un bit par pièce, BITS), la force du feu
    this.voulu = new Int8Array(12); this.passe = new Float64Array(12).fill(-1e9); this.masque = -1; this.sombre = null; this.feuL = 0; this.feuNiv = 0; this.ranime = -1; this.heureSonnee = null;
    this.inter = M.anim.lampes.filter(l => l.inter);
    this.etiquettes = Object.values(this.etq);
    this.B = { ...ENTREE, battant: { obj: this.porte, a: 1.5 } };
    this.couche = false; this.auPoste = false; this.camPoste = false; this.tFeu = 0; this.tTic = 0; this.tic = false; this.voletA = 0; this.fumee = 0;
    this.construireVie();
  }
  get ici() { return this.c.jeu.dedans === 'maison'; }
  get uLampes() { return UNI.uLampes.value; } // (essais : ce que lit la carte graphique)
  pres(p, d) { const j = this.c.jeu.joueur.pos; return Math.hypot(j.x - p.x, j.z - p.z) < d; }
  get porteDehors() { const j = this.c.jeu; return !j.dedans && !j.auVolant && this.pres(ENTREE.dehors, 2.2); }
  // à l'étage (le joueur au-dessus de 1,5 m : le haut de l'escalier, le palier, les pièces) ; la porte d'entrée est en bas,
  // le lit en haut (au-dessus de la porte, c'est le palier ; sous le lit, le séjour)
  get enHaut() { return this.ici && this.c.jeu.joueur.pos.y > ETAGE.bascule; }
  get porteDedans() { return this.ici && !this.enHaut && this.pres(ENTREE.dedans, 1.3); }
  get litProche() { return this.ici && !this.couche && this.enHaut && this.pres(LIT.devant, 1.25); }
  // (devant le canapé, pas derrière son dossier)
  get canapeProche() { return this.ici && !this.couche && !this.auPoste && !this.enHaut && this.c.jeu.joueur.pos.z < CANAPE.chaise.z + 0.1 && this.pres(CANAPE.devant, 1.25); }
  // ce que fait une nuit d'ici : le lendemain à 7 h ; couché après minuit, le matin même (main.js : dormir)
  get libelleLit() { return this.c.semaine() ? 'Dormir jusqu\'à la veille de la fête' : heureDe(this.c.jeu.minutes) < 420 ? 'Dormir jusqu\'à 7 h' : 'Dormir jusqu\'à 7 h demain'; }
  get posteProche() { return this.ici && !this.couche && !this.auPoste && this.enHaut && this.pres(POSTE.chaise, 1.5); }

  /* -- ce qui vit dedans : le feu (des flammes qui dansent), le balancier et les aiguilles de la comtoise, l'horloge de la
     cuisine, les guirlandes du sapin, la vapeur de la marmite. Des maillages à part, petits, dessinés avec l'intérieur. */
  construireVie() {
    const A = this.A, g = this.int;
    // les petits objets (livres, bocaux, bouteilles, boules du sapin) : un maillage à part, caché aux paliers bas
    this.details = null;
    if (A.details.length) { const m = new THREE.Mesh(compacter(indexer(fusion(A.details), true)), MAT); m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = 'détails de la maison'; g.add(m); this.details = m; }
    const tex = texturePeinte(256, 256, peindreLueurs); tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
    const lueur = (o = {}) => new THREE.MeshBasicMaterial({ map: tex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, toneMapped: false, ...o });
    const poser = (q, mat, ordre) => { const m = new THREE.Mesh(q.geo(), mat); m.matrixAutoUpdate = false; m.frustumCulled = false; m.renderOrder = ordre; g.add(m); return m; };
    const rectDe = (x, z, y) => { const P0 = y > ETAGE.bascule ? PIECES_HAUT : PIECES; for (const k in P0) for (const r of P0[k]) if (x > r[0] && x < r[2] && z > r[1] && z < r[3]) return r; return [x - 9, z - 9, x + 9, z + 9]; };
    // les ombres de contact : sous chaque meuble, une tache douce qui déborde de 14 cm (neuf morceaux : le bord garde sa largeur)
    {
      const q = new Quads(), [u0, v0, u1, v1] = CASE.ombre, b = 0.28 * (u1 - u0), U = [u0, u0 + b, u1 - b, u1], V = [v0, v0 + b, v1 - b, v1], W = [1, 1, 1];
      for (const [x0, z0, x1, z1, n] of A.ombres) {
        const y = (n === 'haut' ? ETAGE.y : 0) + 0.056, ex = Math.min(0.05, (x1 - x0) / 2), ez = Math.min(0.05, (z1 - z0) / 2), X = [x0 - 0.14, x0 + ex, x1 - ex, x1 + 0.14], Z = [z0 - 0.14, z0 + ez, z1 - ez, z1 + 0.14];
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) q.poly([[X[i], y, Z[j]], [X[i + 1], y, Z[j]], [X[i + 1], y, Z[j + 1]], [X[i], y, Z[j + 1]]], [[U[i], V[j]], [U[i + 1], V[j]], [U[i + 1], V[j + 1]], [U[i], V[j + 1]]], W);
      }
      this.ombres = poser(q, new THREE.MeshBasicMaterial({ map: tex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.MultiplyBlending, fog: false, toneMapped: false }), 1);
    }
    // les lueurs des lampes, pièce par pièce (Plages : montrées ou cachées sans appel de dessin de plus) : l'abat-jour éclairé
    // du dedans (huit pans), le halo (deux plans en croix), la flaque de lumière au plafond et au sol, rognés aux murs
    {
      const q = new Quads(), offs = [], H = CASE.halo, cu = (H[0] + H[2]) / 2, cv = (H[1] + H[3]) / 2, CEN = [cu, cv, cu, cv], K = [1.0, 0.74, 0.42], k = f => K.map(v => v * f);
      const uv = (v, c, r, a, b) => a + (b - a) * ((v - (c - r)) / (2 * r));
      for (let bit = 0; bit < 12; bit++) {
        offs.push(q.i.length);
        for (const l of A.lampes) if (l.bit === bit) {
          const { x, y, z, rt, rb, h } = l, R = rectDe(x, z, y), haut = y > ETAGE.bascule + 1.2, sol = haut ? ETAGE.y : 0, pl = sol + (haut ? ETAGE.HP : MAISON.HP);
          const plat = (r, yq, col) => { const xa = Math.max(x - r, R[0] + 0.02), xb = Math.min(x + r, R[2] - 0.02), za = Math.max(z - r, R[1] + 0.02), zb = Math.min(z + r, R[3] - 0.02); if (xa >= xb || za >= zb) return;
            const U = v => uv(v, x, r, H[0], H[2]), V = v => uv(v, z, r, H[1], H[3]); q.poly([[xa, yq, za], [xb, yq, za], [xb, yq, zb], [xa, yq, zb]], [[U(xa), V(za)], [U(xb), V(za)], [U(xb), V(zb)], [U(xa), V(zb)]], col); };
          const debout = (surX, r, col) => { const c0 = surX ? x : z, a = Math.max(c0 - r, R[surX ? 0 : 1] + 0.02), b = Math.min(c0 + r, R[surX ? 2 : 3] - 0.02), ya = Math.max(y - r, sol + 0.07), yb = Math.min(y + r, pl - 0.02); if (a >= b) return;
            const U = v => uv(v, c0, r, H[0], H[2]), V = v => uv(v, y, r, H[1], H[3]), P = (u, w) => (surX ? [u, w, z] : [x, w, u]); q.poly([P(a, ya), P(b, ya), P(b, yb), P(a, yb)], [[U(a), V(ya)], [U(b), V(ya)], [U(b), V(yb)], [U(a), V(yb)]], col); };
          for (let i = 0; i < 16; i++) { const a0 = i / 16 * Math.PI * 2, a1 = (i + 1) / 16 * Math.PI * 2, e = 0.014 + rb * 0.05, pt = (a, r, yy) => [x + Math.cos(a) * (r + e), yy, z + Math.sin(a) * (r + e)]; q.quad(pt(a0, rb, y - h / 2), pt(a1, rb, y - h / 2), pt(a1, rt, y + h / 2), pt(a0, rt, y + h / 2), CEN, k(l.dessous ? 0.12 : 0.7)); }
          const s = Math.max(0.36, rb * 2.7); debout(true, s, k(0.42)); debout(false, s, k(0.42));
          if (pl - y < 1.0) { const rm = Math.min(0.9 + rb * 2, x - R[0] - 0.03, R[2] - x - 0.03, z - R[1] - 0.03, R[3] - z - 0.03); if (rm > 0.25) plat(rm, pl - 0.012, k(0.24)); }
          plat(1.2 + rb * 3, sol + 0.064, k(0.13 + rb * 0.3));
        }
      }
      offs.push(q.i.length);
      this.lueurs = poser(q, lueur(), 4); this.plages = new Plages(this.lueurs.geometry, offs, false);
    }
    // les rais du soleil par les fenêtres du sud (par beau temps : vivre)
    {
      const q = new Quads(), Rc = CASE.rai;
      for (const P of A.rais) q.poly(P, P.map(p => [Rc[0] + (Rc[2] - Rc[0]) * p[3], Rc[1] + (Rc[3] - Rc[1]) * p[4]]), [1.0, 0.86, 0.6]);
      this.rais = poser(q, lueur({ opacity: 0.5 }), 2);
    }
    // le feu : sept flammes (deux plans en croix chacune, leurs sommets bougent : vivre), les braises, la lueur devant l'âtre
    {
      const q = new Quads(), F = CASE.flamme, H = CASE.halo, f = A.feu, Z = [0, 0, 0]; this.nFl = 7;
      for (let i = 0; i < this.nFl; i++) for (let j = 0; j < 2; j++) q.quad(Z, Z, Z, Z, F, i % 3 === 0 ? [1.0, 0.8, 0.42] : i % 3 === 1 ? [1.0, 0.52, 0.16] : [0.95, 0.38, 0.1]);
      q.quad([f.x - 0.5, 0.062, f.z - 0.2], [f.x + 0.5, 0.062, f.z - 0.2], [f.x + 0.5, 0.062, f.z + 0.42], [f.x - 0.5, 0.062, f.z + 0.42], H, [1.0, 0.4, 0.1]);
      q.quad([f.x - 0.85, 0.0, f.z + 0.3], [f.x + 0.85, 0.0, f.z + 0.3], [f.x + 0.85, 1.1, f.z + 0.3], [f.x - 0.85, 1.1, f.z + 0.3], H, [0.55, 0.22, 0.06]);
      this.feu = poser(q, lueur(), 5); this.feuP = this.feu.geometry.attributes.position; this.feuP.setUsage(THREE.DynamicDrawUsage);
    }
    // la comtoise : le balancier (une tige et sa lentille de laiton), ses deux aiguilles ; l'horloge de la cuisine
    const C0 = A.comtoise, noir = new THREE.MeshBasicMaterial({ color: '#1e1c1a' });
    this.balancier = new THREE.Group(); this.balancier.position.set(C0.x, C0.yPivot, C0.z - 0.0);
    this.balancier.add(new THREE.Mesh(compacter(fusion([B(0.012, 0.75, 0.01, LAITON, 0, -0.37, 0), C(0.075, 0.075, 0.015, 16, LAITON, 0, -0.78, 0, 'z')])), MAT)); // (MAT : éclairé comme le reste, par les lampes de la pièce)
    this.balancier.children[0].receiveShadow = true;
    g.add(this.balancier);
    const aiguille = (l, e) => new THREE.Mesh(new THREE.BoxGeometry(e, l, 0.004).translate(0, l / 2 - 0.02, 0), noir);
    this.aigC = [aiguille(0.09, 0.012), aiguille(0.14, 0.008)];
    for (const a of this.aigC) { a.position.set(C0.x, C0.yCadran, C0.z + 0.004); a.rotation.y = Math.PI; g.add(a); }
    const H0 = A.horloge;
    this.aigH = [aiguille(0.08, 0.012), aiguille(0.12, 0.008)];
    for (const a of this.aigH) { a.position.set(H0.x + 0.022, H0.y, H0.z); a.rotation.order = 'YXZ'; a.rotation.y = Math.PI / 2; g.add(a); }
    // les guirlandes du sapin : trois couleurs qui s'allument tour à tour
    this.guirlandes = [];
    const S0 = A.sapin;
    for (let k = 0; k < 3; k++) {
      const pts = [];
      for (let i = 0; i < 14; i++) { const u = (i + k / 3) / 14, a = u * 21 + k * 2.1, y = 0.5 + u * 1.45, r = 0.5 * (1 - (y - 0.45) / 1.75) + 0.04; pts.push(S(0.018, '#ffffff', S0.x + Math.sin(a) * r, y, S0.z + Math.cos(a) * r * 0.92)); }
      const m = new THREE.Mesh(fusion(pts), new THREE.MeshBasicMaterial({ color: ['#ffd27a', '#ff5a4a', '#8fd0ff'][k], fog: false }));
      g.add(m); this.guirlandes.push(m);
    }
    // la vapeur de la marmite : quatre volutes blanches qui montent et s'effacent
    this.vapeurs = [];
    const matV = new THREE.MeshBasicMaterial({ color: '#f4f1ea', transparent: true, opacity: 0.25, depthWrite: false, fog: false });
    for (let i = 0; i < 4; i++) { const v = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), matV.clone()); v.userData.ph = i / 4; g.add(v); this.vapeurs.push(v); }
  }

  /* -- l'action (E, une étiquette touchée) : rend vrai si elle concernait la maison */
  agir() {
    if (this.couche) return true;
    if (this.porteDedans) { this.passer(false); return true; }
    if (this.litProche) { const non = this.c.refus(); if (non) this.c.hud.dire(non); else this.coucher(); return true; }
    if (this.canapeProche) { const non = this.c.refusCanape(); if (non) this.c.hud.dire(non); else this.sePoser(); return true; }
    if (this.posteProche) { const non = this.c.refusPoste(); if (non) this.c.hud.dire(non); else this.asseoir(); return true; }
    const l = this.lampeProche; if (l) { this.voulu[l.bit] = this.masque >> l.bit & 1 ? -1 : 1; return true; }
    if (this.feuProche) { this.ranime = this.c.jeu.minutes + 150; this.c.son.feu(1); this.c.hud.dire([{ txt: BUCHE }]); return true; }
    if (this.photosProche) { this.c.hud.dire([{ txt: PHOTOS }]); return true; }
    if (this.porteDehors) { this.passer(true); return true; }
    return false;
  }
  // ce qu'on touche dedans : une lampe à interrupteur (le lampadaire du séjour, le chevet), le feu quand il n'est plus que
  // braises, les cadres de famille du palier
  get lampeProche() { if (!this.ici || this.couche || this.auPoste) return null; const j = this.c.jeu.joueur.pos; for (const l of this.inter) if (Math.abs(j.y + 1.2 - l.y) < 1.3 && Math.hypot(j.x - l.x, j.z - l.z) < 1.45) return l; return null; }
  get brule() { const mn = this.c.jeu.minutes, m = heureDe(mn); return (m >= 390 && m < 570) || m >= 1020 || m < 60 || mn < this.ranime; }
  get feuProche() { return this.ici && !this.enHaut && !this.brule && this.pres({ x: this.A.feu.x, z: this.A.feu.z + 1.3 }, 1.6); }
  get photosProche() { const j = this.c.jeu.joueur.pos; return this.enHaut && !this.auPoste && j.x > -101.1 && j.x < -99.7 && j.z > -70.3 && j.z < -67.4; }
  // les lampes : allumées quand il fait sombre, selon l'heure (la cuisine et l'entrée le matin ; l'entrée, la cuisine, le
  // séjour et le palier le soir), là où l'on est (et une vingtaine de minutes après : on a laissé allumé), ou comme on les a
  // laissées à l'interrupteur (jusqu'au prochain lever ou coucher du soleil). Écrit UNI.uLampes (modeles.js : vie).
  eclairer(m) {
    const c = this.c, sombre = UNI.uNuit.value > 0.28, j = c.jeu.joueur.pos, mn = c.jeu.minutes;
    if (sombre !== this.sombre) { this.sombre = sombre; this.voulu.fill(0); }
    if (this.ici) { const k = surEscalier(j.x, j.z) ? (j.y > ETAGE.bascule ? 'palier' : 'entree') : pieceDe(j.x, j.z, -0.07, j.y); if (k) this.passe[BITS[k]] = mn; }
    const soir = m >= 960 && m < 1350, matin = m >= 360 && m < 510; let masque = 0;
    for (let b = 0; b < 12; b++) {
      const hab = soir ? (b === 0 || b === 4 || b === 5 || b === 7) : matin && (b === 0 || b === 4);
      if (this.voulu[b] ? this.voulu[b] > 0 : sombre && (hab || Math.abs(mn - this.passe[b]) < 24)) masque |= 1 << b;
    }
    if (masque !== this.masque) { for (let b = 0; b < 12; b++) this.plages.voir(b, !!(masque >> b & 1)); if (this.ici && this.masque >= 0) c.son.tic(0.7, true); this.masque = masque; }
    UNI.uLampes.value = masque + this.feuL;
  }
  // passer la porte : elle s'ouvre, on passe le seuil (fondu au noir), elle se referme ; le chat tout près, ou dans les
  // bras, passe avec nous (chat.js : suivreMaison)
  passer(entrer) {
    const c = this.c;
    c.ctrl.relacher();
    this.colPorte.fantome = true;
    c.gestes.passer(this.B, entrer, {
      fondu: noir => $('fondu').classList.toggle('noir', noir),
      passe: () => {
        c.jeu.dedans = entrer ? 'maison' : false; c.cam.pret = false; c.cam.yaw = entrer ? Math.PI : 0;
        c.regarder(entrer);
        for (const ch of c.chats || []) ch.suivreMaison(entrer, c.jeu.joueur.pos);
        this.voir(true);
      },
      fin: () => { this.colPorte.fantome = false; if (entrer) this.c.premiere(); }, // (la première fois : ce que font le lit et le canapé ; main.js)
    });
  }
  // l'ordinateur du bureau de l'étage : s'asseoir (l'icône que la mission attend mise en évidence, comme au bureau du chai),
  // se lever ; après un appel passé depuis l'ordinateur, on y revient (avant : à chaque image, main.js)
  asseoir() {
    const c = this.c;
    c.ctrl.relacher(); this.camPoste = true;
    for (const ch of c.chats || []) ch.lacher();
    c.gestes.asseoir(POSTE, () => { this.auPoste = true; c.pc.ouvrir(c.jeu.appliPC()); });
  }
  lever() { if (!this.auPoste) return; this.auPoste = false; this.c.gestes.lever(POSTE, () => { this.camPoste = false; this.c.cam.pret = false; this.c.cam.yaw = this.c.jeu.joueur.h; }); }
  avant() {
    const c = this.c;
    c.jeu.joueur.clavier = c.pc.ouvert;
    if (!c.pc.ouvert && !c.tel.ouvert && !c.gestes.actif && !c.jeu.finVue) c.pc.ouvrir();
  }
  // se coucher : on s'assoit au bord du lit, le noir, la nuit passe (main.js : dormir), on se relève au matin
  coucher() {
    const c = this.c;
    c.ctrl.relacher();
    for (const ch of c.chats || []) ch.lacher(); // (le chat dans les bras : il saute sur le lit ; dormir le couche au pied)
    this.couche = true;
    const B = { devant: LIT.devant, chaise: LIT.chaise, y: LIT.y };
    c.gestes.asseoir(B, () => {
      c.jeu.joueur.clavier = false;
      c.dormir(() => {
        c.gestes.lever(B, () => { this.couche = false; });
      });
    });
  }

  // se poser sur le canapé : on s'y assoit pour de bon, le noir, trois heures passent (main.js : sePoser), on se relève devant
  sePoser() {
    const c = this.c;
    c.ctrl.relacher();
    for (const ch of c.chats || []) ch.lacher();
    this.couche = true;
    c.gestes.asseoir(CANAPE, () => {
      c.jeu.joueur.clavier = false;
      c.sePoser(() => c.gestes.lever(CANAPE, () => { this.couche = false; }));
    });
  }

  // (essais : téléporté dedans, ou dehors)
  placer(dedans) { const c = this.c; c.jeu.dedans = dedans ? 'maison' : false; c.regarder(dedans); c.cam.pret = false; this.voir(true); }
  // l'intérieur dessiné (dedans, ou la caméra à moins de 40 m : on le voit par les fenêtres) ; les vitres, plus claires de
  // près (on voit au travers), sombres de loin (l'intérieur n'y est plus) et chaudes la nuit (les lampes)
  voir(force = false) {
    // (28/12/2026 : de la cour, 30 m au lieu de 40, et les vitres s'assombrissent peu à peu de 22 à 30 m, sans saut ; de la cour, à plus
    // de 16 m, ni les petits objets, ni les ombres de contact, ni les rais, ni les flammes : on ne les distingue pas)
    const cam = this.c.camera.position, d = Math.hypot(cam.x - MAISON.cx, cam.z - MAISON.cz), pres = this.ici || d < 30, tout = this.ici || d < 16;
    // (caché : UNI.uLampes rendu aux bureaux de Solumatic, qui s'en servent aussi)
    if (this.int.visible !== pres || force) { this.int.visible = pres; if (!pres) { UNI.uLampes.value = this.c.lampesDehors ? this.c.lampesDehors() : 1; this.masque = -1; } }
    if (pres) {
      const v = tout && !(this.c.bas && this.c.bas());
      if (this.details && this.details.visible !== v) this.details.visible = v;
      if (this.ombres.visible !== tout) { this.ombres.visible = tout; this.feu.visible = tout; }
      this.proche = tout;
    }
    const n = UNI.uNuit.value, loin = this.ici ? 0 : lisse((d - 22) / 8), m = this.vitres.material;
    m.opacity = mix(mix(0.14, 0.9, loin), mix(0.1, 0.92, loin), n);
    m.color.copy(VITRE.copy(JOUR).lerp(NUIT, n * (0.35 + 0.65 * loin)));
  }

  /* -- chaque image : les étiquettes, ce qu'on voit, ce qui vit. Rend vrai si une étiquette de la maison est proposée. */
  // (bloque : une autre étiquette passe avant, « Danser » sur la piste toute proche ; au bord du lit, pendant la fête, une
  // phrase dit pourquoi on ne dort pas, une fois en arrivant : mission4.js, refusDormir)
  maj(dt, t, bloque = false) {
    const c = this.c, h = c.hud, libre = !bloque && !c.tel.ouvert && !c.pc.ouvert && !c.gestes.actif && !c.jeu.joueur.service;
    this.voir();
    const dehors = libre && this.porteDehors, dedans = libre && this.porteDedans, pres = libre && this.litProche, non = pres && c.refus(), lit = pres && !non;
    if (non && !this.nonDit) { this.nonDit = true; h.dire(non); } else if (!pres) this.nonDit = false;
    const can = libre && this.canapeProche && !(h.tBan > 0), nonC = can && c.refusCanape(), canape = can && !nonC;
    if (nonC && !this.nonDitC) { this.nonDitC = true; h.dire(nonC); } else if (!can) this.nonDitC = false;
    if (lit) h.libeller(this.etq.lit, this.libelleLit);
    h.placer(this.etq.canape, CANAPE.etq.x, CANAPE.etq.y, CANAPE.etq.z, canape); // (jamais par-dessus le bandeau qui dit l'heure, quand on se relève)
    h.placer(this.etq.entrer, ENTREE.dehors.x, 2.6, ENTREE.dehors.z - 0.6, dehors);
    // (« Sortir » : devant soi, à hauteur des yeux ; entré, la porte est dans le dos, et la caméra, contre elle, ne voit pas
    // au-dessus de la tête)
    { const j = c.jeu.joueur; h.placer(this.etq.sortir, j.pos.x + Math.sin(j.h) * 0.6, 1.9, j.pos.z + Math.cos(j.h) * 0.6, dedans); }
    h.placer(this.etq.lit, LIT.etq.x, LIT.etq.y, LIT.etq.z, lit);
    const poste = libre && !lit && this.posteProche;
    // (entre soi et la chaise : au-dessus de la chaise, sur un téléphone tenu debout, elle sortait de l'écran quand on arrivait de côté)
    { const j = c.jeu.joueur.pos, dx = POSTE.chaise.x - j.x, dz = POSTE.chaise.z - 0.4 - j.z, k = Math.min(1, 0.7 / (Math.hypot(dx, dz) || 1)); h.placer(this.etq.poste, j.x + dx * k, POSTE.y + 1.45, j.z + dz * k, poste); }
    const l = libre && !lit && !poste && !can && this.lampeProche, allumee = !!l && !!(this.masque >> l.bit & 1), feu = libre && !l && !can && this.feuProche, ph = libre && !l && this.photosProche;
    h.placer(this.etq.allumer, l ? l.x : 0, l ? l.y + 0.4 : 0, l ? l.z : 0, !!l && !allumee); h.placer(this.etq.eteindre, l ? l.x : 0, l ? l.y + 0.4 : 0, l ? l.z : 0, allumee);
    h.placer(this.etq.feu, this.A.feu.x, 1.4, this.A.feu.z + 0.55, !!feu); h.placer(this.etq.photos, -98.6, ETAGE.y + 1.8, -68.9, !!ph);
    this.vivre(dt, t);
    return dehors || dedans || lit || canape || poste || !!l || !!feu || !!ph;
  }
  vivre(dt, t) {
    const c = this.c, m = heureDe(c.jeu.minutes), vu = this.int.visible;
    // le feu : il brûle le matin (de 6 h 30 à 9 h 30) et le soir (de 17 h à 1 h), ou quand on l'a ranimé ; le reste du
    // temps, des braises. Ses flammes : la hauteur de chacune danse, elle penche, elle se déplace un peu
    const feu = this.brule;
    this.feuNiv += ((feu ? 1 : 0) - this.feuNiv) * Math.min(1, dt * 0.9);
    if (vu) {
      const P = this.feuP.array, F = this.A.feu, niv = this.feuNiv, y0 = F.y + 0.05;
      for (let i = 0; i < this.nFl; i++) {
        const p = i * 1.7, u = i / (this.nFl - 1) - 0.5, k = 0.72 + 0.28 * Math.sin(t * 9.3 + p) * Math.sin(t * 5.1 + p * 2) + 0.14 * Math.sin(t * 17 + p);
        const x = F.x + u * 0.6 + 0.03 * Math.sin(t * 3.1 + p), z = F.z + 0.06 * Math.sin(p * 2.3), w = (0.12 + 0.04 * Math.sin(p * 5)) * (0.5 + 0.5 * niv), hh = (0.3 + 0.26 * (1 - Math.abs(u) * 2)) * niv * k, pe = 0.06 * Math.sin(t * 4.3 + p);
        let o = i * 24;
        P[o] = x - w; P[o + 1] = y0; P[o + 2] = z; P[o + 3] = x + w; P[o + 4] = y0; P[o + 5] = z; P[o + 6] = x + w + pe; P[o + 7] = y0 + hh; P[o + 8] = z; P[o + 9] = x - w + pe; P[o + 10] = y0 + hh; P[o + 11] = z; o += 12;
        P[o] = x; P[o + 1] = y0; P[o + 2] = z - w; P[o + 3] = x; P[o + 4] = y0; P[o + 5] = z + w; P[o + 6] = x + pe; P[o + 7] = y0 + hh; P[o + 8] = z + w; P[o + 9] = x + pe; P[o + 10] = y0 + hh; P[o + 11] = z - w;
      }
      this.feuP.needsUpdate = true;
      const danse = 0.5 + 0.5 * Math.sin(t * 9.3) * Math.sin(t * 5.1) + 0.2 * Math.sin(t * 17);
      this.feu.material.opacity = 0.35 + 0.65 * niv; this.feuL = Math.min(0.98, Math.max(0.02, 0.07 + niv * (0.6 + 0.22 * danse)));
    }
    const cam = c.camera.position, dF = Math.hypot(cam.x - this.A.feu.x, cam.z - this.A.feu.z);
    const etouffe = this.enHaut ? 0.3 : 1; // (à l'étage, à travers le plancher)
    // le chat ne monte pas à l'étage (chat.js : la maison est pour lui de plain-pied) : dans les bras, il saute au pied de
    // l'escalier et file vers l'entrée ; s'il nous suivait, il s'assoit en bas et attend
    const jp = c.jeu.joueur.pos;
    for (const ch of c.chats || []) if (this.ici && (this.enHaut || (surEscalier(jp.x, jp.z) && jp.z < ESCALIER.zBas - 0.25))) {
      if (ch.porte) ch.sauterDesBras({ x: -99.6, z: -65.4 });
      else if (ch.dedans && (ch.etat === 'suit' || ch.etat === 'frotte')) ch.faire('assis', 8 + 6 * ch.rnd());
    }
    if (feu && this.ici && (this.tFeu -= dt) <= 0) { this.tFeu = 0.3; c.son.feu(Math.max(0, 1 - dF / 7) ** 2 * 0.8 * etouffe); }
    if (!vu) return;
    this.eclairer(m);
    // le soleil de décembre par les fenêtres du sud : ses taches sur le sol, par beau temps, tant qu'il fait jour
    { const sol = Math.max(0, 1 - UNI.uNuit.value * 3) * Math.max(0, 1 - Math.max(0, ETAT.voile - 0.3) / 0.3), v = sol > 0.03 && this.proche; if (this.rais.visible !== v) this.rais.visible = v; this.rais.material.opacity = 0.85 * sol; }
    // la comtoise sonne les heures (de près)
    { const hN = Math.floor(c.jeu.minutes / 60); if (hN !== this.heureSonnee) { if (this.heureSonnee != null && this.ici && c.son.comtoise) { const d = Math.hypot(cam.x - this.A.comtoise.x, cam.z - this.A.comtoise.z); c.son.comtoise(Math.max(0, 1 - d / 9) * etouffe, hN % 12 || 12); } this.heureSonnee = hN; } }
    // la comtoise : un balancier qui bat la seconde (2 s l'aller-retour), le tic-tac de près ; les aiguilles à l'heure du jeu
    const a = Math.sin(t * Math.PI) * 0.11; this.balancier.rotation.z = a;
    const hh = m / 60, ah = -(hh % 12) / 12 * Math.PI * 2, am = -(m % 60) / 60 * Math.PI * 2;
    this.aigC[0].rotation.z = ah; this.aigC[1].rotation.z = am;
    this.aigH[0].rotation.x = -ah; this.aigH[1].rotation.x = -am;
    if (this.ici) {
      const d = Math.hypot(cam.x - this.A.comtoise.x, cam.z - this.A.comtoise.z), s = Math.sign(a);
      if (s !== this.tic && d < 6) { this.tic = s; c.son.tic(Math.max(0, 1 - d / 6) * etouffe, s > 0); }
    }
    // les guirlandes : tour à tour, et toutes ensemble de temps en temps
    const ph = Math.floor(t * 1.3) % 6;
    for (let k = 0; k < 3; k++) this.guirlandes[k].visible = ph >= 3 || ph === k;
    // la vapeur de la marmite
    for (const v of this.vapeurs) {
      const u = (t * 0.35 + v.userData.ph) % 1, M0 = this.A.marmite;
      v.position.set(M0.x + Math.sin(u * 9 + v.userData.ph * 6) * 0.04, M0.y + u * 0.55, M0.z + Math.cos(u * 7) * 0.03);
      v.scale.setScalar(0.6 + u * 1.6); v.material.opacity = 0.22 * (1 - u) * lisse(u * 5);
    }
    // le volet de la chatière : il bat quand le chat passe, puis retombe
    if (this.volet) { const dans = q => q.g.visible && Math.abs(q.x - CHATIERE.x) < 0.3 && Math.abs(q.z - CHATIERE.z) < 0.35 && q.y < 0.2, ch = (c.chats || []).find(dans), z = ch ? ch.z : 0, pres = !!ch; const but = pres ? (z > CHATIERE.z ? -1.1 : 1.1) : 0; this.voletA += (but - this.voletA) * Math.min(1, dt * (pres ? 12 : 3)); this.volet.rotation.x = this.voletA * (1 - Math.min(1, Math.abs(this.porte.rotation.y) * 3)); }
  }
  // la caméra dedans : derrière soi, à hauteur d'homme, sous les poutres (camera.js : interieur) ; à l'étage, au-dessus de
  // son plancher ; sur l'escalier, entre ses deux murs, à la hauteur de la marche où l'on est, sous le plafond de l'étage
  camera(dt) {
    if (this.camPoste) { const p = this.c.jeu.joueur; if (!p.m.groupe.visible) p.m.groupe.visible = true; this.c.cam.salle(dt, POSTE, p.pos.x, p.pos.z, true); return; } // (à l'ordinateur : derrière l'épaule)
    const c = this.c, j = c.jeu.joueur, y = j.pos.y, esc = surEscalier(j.pos.x, j.pos.z), haut = !esc && y > ETAGE.bascule;
    if (this.masque >= 0) UNI.uLampes.value = this.masque + this.feuL; // (juste avant le rendu : rien d'autre ne l'a changé entre-temps)
    const s0 = esc ? y : haut ? ETAGE.y : 0, plafond = esc ? Math.min(y + MAISON.HP, ETAGE.y + ETAGE.HP) - 0.15 : s0 + (haut ? ETAGE.HP : MAISON.HP) - 0.15;
    // (28/12/2026, second tour : la caméra reste dans la pièce où l'on est. Les embrasures des portes l'arrêtent comme des murs :
    // elle ne recule plus dans le couloir, d'où l'on ne voyait qu'un mur et un cadre de porte. Sur un téléphone tenu debout, le
    // regard vise plus bas : le sol et les meubles, pas le plafond.)
    if (!this.mursB) { this.mursB = [...this.murs, ...PORTES_CAM.slice(0, -1)]; this.mursHB = [...this.mursH, ...PORTES_CAM_H]; }
    const d = c.cam.interieur(dt, j.pos.x, j.pos.z, j.h, j.v, esc ? this.mursE : haut ? this.mursHB : this.mursB, plafond, [], [], s0, c.camera.aspect < 1 ? 0.5 : 0.12);
    const voir = d > 0.62 || c.gestes.actif; // (la caméra acculée contre un mur : plutôt que la nuque en gros plan, la pièce vue par ses yeux)
    if (j.m.groupe.visible !== voir) j.m.groupe.visible = voir;
  }
  // le bruit des pas : le parquet, les tomettes, le carrelage
  sol(x, z) { const y = this.c.jeu.joueur.pos.y, p = pieceDe(x, z, 0, y); return surEscalier(x, z) || p === 'sejour' || p === 'musique' || (y > ETAGE.bascule && p !== 'lingerie' && p !== 'toilette') ? 'bois' : 'paves'; }
}
// les embrasures des portes (la caméra y passe sous le linteau)
const embrasure = ([c, m, l, , ax]) => { const e = epais(c, m) ? 0.15 : 0.1; return ax === 'z' ? [c - e, m - l / 2, c + e, m + l / 2] : [m - l / 2, c - e, m + l / 2, c + e]; };
const PORTES_CAM = [...PORTES_MURS.filter(p => p[2] < 3).map(embrasure), // (les deux baies de la pièce de vie ne l'arrêtent pas)
  [-100.6, -59.5, -99.4, -59.0]];
const PORTES_CAM_H = PORTES_MURS_H.map(embrasure);

// ce que monde.js a construit pour la maison (maisonCreuse) : l'intérieur, les vitres, la porte, sa chatière, sa boîte
export const MONDE_MAISON = {};
