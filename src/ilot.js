// L'îlot des Vendangeurs (Teddy, 28/12/2026 : « Tu vas rajouter des quartiers dans les mêmes conditions d'avant avec un
// remplissage cohérent » ; avant : « c'est DES nouveaux quartiers raccordés à ce qui existe déjà et qui soit pertinent [...]
// tu peux faire des maisons et des habitations de toutes sortes [...] et surtout tout doit être relié sur des routes qui
// sont cohérentes aussi »). Le prolongement du centre, entre la vigne des Grands Champs et la rue des Vendangeurs, de la
// départementale aux maisons du Midi, à la place de la huitième vigne (PARCELLES[7] de monde.js, qui n'est pas au domaine :
// il n'en reste que trois rangs, la vigne du jardin partagé). Des noms inventés, aucun chiffre, aucune date :
//
// - la rue des Sarments : elle quitte la départementale par une bouche (le carrefour V1 ; le poteau électrique reste sur son
//   trottoir), descend au sud, tourne et rejoint la rue des Vendangeurs (V2) ; la rue de la Serpette, pavée, la relie à la
//   rue des Vendangeurs en face de la place du Marché (V3) ;
// - au nord : l'immeuble d'angle, mitoyen de la première maison du bourg, sa cour ; la médiathèque de l'Échiquier (ses
//   grandes baies, ses heures, ses oriflammes) ;
// - la place de l'Échiquier : quatre tilleuls, l'échiquier géant, la colonne d'affiches, les bancs, le sapin ;
// - à l'ouest de la rue : la maison du coin, cinq maisons de ville mitoyennes (la haute, de brique, ferme la perspective de
//   la rue de la Serpette), deux maisons jumelles derrière leur grille, la longue (une ancienne remise de vigneron), puis le
//   jardin partagé (la vigne, les planches, la serre, la cabane) et le pré des fruitiers ;
// - entre les deux rues : la résidence de l'Échiquier et la maison d'angle sur la place, trois maisons de ville sur la rue
//   des Vendangeurs, la cour des Remises (cinq garages adossés aux maisons) ; au sud, quatre places en bataille.
//
// construireIlot(K) (monde.js, après le nord de la ville) : les outils de faubourgs.js (outilsQuartier), son propre tirage au
// sort, ce qu'on renverse au rang 13 du registre. Tout est à y = 0. Rend { lieux (lieux.ilot), reseau, groupes }.
// VieIlot (main.js, après les habitants) : les baies de la médiathèque éclairées à ses heures, les guirlandes de la place.
import { blanchir } from './blancs.js';
import * as THREE from 'three';
import { B, C, S, teinter, fusion, deplacer, tournerY, T } from './modeles.js';
import { Atelier } from './engins.js';
import { dalle, SOLS_I } from './relief.js';
import { hasard, heureDe, ouvertLe, ferie, vacances } from './outils.js';
import { renversable } from './mobilier.js';
import { logis, plaque4 } from './hameaux.js';
import { croupes } from './vieuxbourg.js';
import { outilsQuartier, MURS, PLAQUE } from './faubourgs.js';

const { TUF, PIERRE, APPUI, MOELLONS, ENDUITS, ARD, VITRE, LAMPE, ENR, LIGNE, GRAV, PAVE, TROTT, BORD, BOIS, BOIS2, BOIS_CLAIR, FER, ANTH, LAURIER, BUIS } = MURS;
const TAILLE = '#efe6d3', SOCLE = '#b9a98b', BRIQUE = '#a9694f', ZINC = '#4a4d55', ALU = '#c9ccd1', PAVES = '#a89c88', VERT = '#2f5d50';
export const NOMS = { quartier: 'L\'Îlot des Vendangeurs', rue: 'Rue des Sarments', traverse: 'Rue de la Serpette', place: 'Place de l\'Échiquier', mediatheque: 'Médiathèque de l\'Échiquier', jardin: 'Le Jardin des Sarments', cour: 'Cour des Remises', residence: 'Résidence de l\'Échiquier', pre: 'Le pré des Fruitiers' };

/* Le plan (lu par le banc, par monde.js et par services.js). V1, V2, V3 : les carrefours du plan de la ville. La rue des
   Sarments : la bouche (son axe en x = 19,2 : le poteau électrique du bourg, en (15,43 ; 18), reste sur le trottoir de
   l'ouest, et le plateau de l'entrée du bourg finit en x = 12,5), tout droit au sud, un quart de cercle, puis vers l'est. */
const AX = 19.2, DEMI = 2.8, TR = 1.8, XO = AX - DEMI, XE = AX + DEMI, XV = 44.55, XT = 42.55, CX = 28.2, CZ = 89, RC = 9, ZS = 98, ZT = 46, DT = 2.4;
export const PLAN_I = {
  V1: [15, 10], V2: [47.35, ZS], V3: [47.35, ZT], E1: [AX + 4, 10], A: [AX, 16.2],
  rue: { x: AX, demi: DEMI, z0: 13.5, z1: CZ, cx: CX, cz: CZ, r: RC, z: ZS, x1: XV }, traverse: { z: ZT, demi: DT, x0: XE, x1: XV },
  // (ce que services.js ouvre dans le trottoir et la bordure de l'ouest de la rue des Vendangeurs : z de ... à ...)
  bouches: [[ZT - DT - 3, ZT + DT + 3], [ZS - DEMI - 4, ZS + DEMI + 4]],
  place: { x0: 23.8, z0: ZT + DT, x1: XT, z1: 61.5 }, jardin: { x0: -1.6, z0: 84, x1: 14.2, z1: 109.6 }, vigne: [-2, 84, 5.4, 108], cour: { x0: 24.1, z0: 70, x1: 29.2, z1: 89.6 },
  terrain: { x0: -1.9, z0: 13.5, x1: XT, z1: 110 },
};

/* ---------------------------------------------------------------- les panneaux, les enseignes (l'atlas, monde.js) */
const texte = (c, t, x, y, px, coul, police = 'Georgia, serif', gras = 'bold') => { c.fillStyle = coul; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${gras} ${px}px ${police}`; c.fillText(t, x, y); };
const CEDEZ = (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#c8202a'; c.beginPath(); c.moveTo(4, 6); c.lineTo(W - 4, 6); c.lineTo(W / 2, H - 4); c.fill(); c.fillStyle = '#f4f1ea'; c.beginPath(); c.moveTo(22, 17); c.lineTo(W - 22, 17); c.lineTo(W / 2, H - 26); c.fill(); };
const DIRECTION = (lignes, sens) => (c, W, H) => {
  c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, W, H); c.strokeStyle = '#1d1d1d'; c.lineWidth = 5; c.strokeRect(4, 4, W - 8, H - 8);
  const xa = sens < 0 ? 34 : W - 34; c.fillStyle = '#1d1d1d'; c.beginPath(); c.moveTo(xa + sens * 20, H / 2); c.lineTo(xa - sens * 8, H / 2 - 22); c.lineTo(xa - sens * 8, H / 2 + 22); c.fill();
  lignes.forEach((l, i) => texte(c, l, W / 2 - sens * 18, H * (i + 0.5) / lignes.length + 1, 25, '#1d1d1d', 'Arial, sans-serif'));
};
const FRONTON = t => (c, W, H) => { c.fillStyle = '#ebe0c6'; c.fillRect(0, 0, W, H); c.strokeStyle = '#8a7a5c'; c.lineWidth = 2; c.strokeRect(5, 5, W - 10, H - 10); texte(c, t, W / 2, H * 0.55, H * 0.5, '#4a3a2a'); };
const BOIS_PEINT = (l1, l2, fond = '#5b6b3a') => (c, W, H) => { c.fillStyle = fond; c.fillRect(0, 0, W, H); c.strokeStyle = '#efe6d3'; c.lineWidth = 4; c.strokeRect(6, 6, W - 12, H - 12); texte(c, l1, W / 2, H * 0.32, H * 0.22, '#efe6d3', 'Georgia, serif', 'italic'); texte(c, l2, W / 2, H * 0.67, H * 0.27, '#efe6d3'); };
const HEURES = (c, W, H) => { c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, W, H); c.fillStyle = VERT; c.fillRect(0, 0, W, H * 0.26); texte(c, 'MÉDIATHÈQUE', W / 2, H * 0.14, H * 0.13, '#f4f1ea', 'Arial, sans-serif'); ['du mardi au samedi', 'le matin et l\'après-midi', 'entrée libre'].forEach((l, i) => texte(c, l, W / 2, H * (0.42 + i * 0.2), H * 0.1, '#3b3f46', 'Georgia, serif', i === 2 ? 'italic' : 'normal')); };
const AFFICHE = k => (c, W, H) => {
  const F = [['#b8323a', '#f4f1ea', 'CONTES', 'd\'hiver'], ['#2f6f8f', '#f4f1ea', 'ÉCHECS', 'le tournoi'], ['#e0b12a', '#3b2a20', 'CHORALE', 'de Noël'], ['#3f6b57', '#f4f1ea', 'TROC', 'de graines']][k];
  c.fillStyle = F[0]; c.fillRect(0, 0, W, H); c.strokeStyle = F[1]; c.lineWidth = 3; c.strokeRect(8, 8, W - 16, H - 16); c.fillStyle = F[1]; c.globalAlpha = 0.25; c.beginPath(); c.arc(W / 2, H * 0.3, W * 0.26, 0, 7); c.fill(); c.globalAlpha = 1;
  texte(c, F[2], W / 2, H * 0.6, W * 0.17, F[1], 'Arial, sans-serif'); texte(c, F[3], W / 2, H * 0.74, W * 0.13, F[1], 'Georgia, serif', 'italic');
};
// l'intérieur de la médiathèque, vu par ses baies : deux cases (des rayonnages et une lampe ; des tables de lecture)
function texMediatheque() {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256;
  const c = cv.getContext('2d'), r = hasard(2812), N = 256;
  for (let k = 0; k < 2; k++) {
    const g = c.createLinearGradient(0, 0, 0, N); g.addColorStop(0, '#f1dfb4'); g.addColorStop(1, '#a9825a'); c.fillStyle = g; c.fillRect(k * N, 0, N, N);
    for (let e = 0; e < (k ? 3 : 6); e++) { const y = 10 + e * 38; c.fillStyle = '#5b3a2a'; c.fillRect(k * N + 4, y + 31, 248, 5); for (let x = k * N + 8; x < (k + 1) * N - 10;) { const l = 4 + r() * 6, h = 17 + r() * 12; c.fillStyle = ['#8a2a34', '#2f4a6b', '#d9c79a', '#3f6b57', '#c8803a', '#e9e2cf', '#5b3a5a', '#1f2a34'][Math.floor(r() * 8)]; c.fillRect(x, y + 31 - h, l, h); x += l + 1; } }
    if (k) { c.fillStyle = '#7a5233'; c.fillRect(N + 14, 176, 228, 12); for (const x of [40, 128, 216]) { c.fillStyle = '#2b2622'; c.fillRect(N + x - 1, 120, 2, 40); c.fillStyle = '#fff1c4'; c.beginPath(); c.ellipse(N + x, 164, 16, 8, 0, 0, 7); c.fill(); c.fillStyle = '#3b5d57'; c.fillRect(N + x - 16, 190, 32, 40); } }
    else { c.fillStyle = '#fff1c4'; c.beginPath(); c.ellipse(128, 6, 60, 10, 0, 0, 7); c.fill(); }
    const v = c.createLinearGradient(0, 0, 0, N); v.addColorStop(0, 'rgba(255,240,205,0.22)'); v.addColorStop(0.6, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(20,12,8,0.4)'); c.fillStyle = v; c.fillRect(k * N, 0, N, N);
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 2;
  return t;
}

// un nœud glissé dans la ligne du réseau qui passe par P (aucune longueur ne change) ; rend vrai si P y est
export function noeud(reseau, P) {
  const pts = L => (Array.isArray(L) ? L : L.points);
  for (const L of reseau) {
    const l = pts(L); if (!l) continue;
    if (l.some(p => Math.hypot(p[0] - P[0], p[1] - P[1]) < 0.06)) return true;
    for (let k = 1; k < l.length; k++) { const [a, b] = [l[k - 1], l[k]], dx = b[0] - a[0], dz = b[1] - a[1], d2 = dx * dx + dz * dz, t = ((P[0] - a[0]) * dx + (P[1] - a[1]) * dz) / (d2 || 1); if (t > 0 && t < 1 && Math.hypot(a[0] + dx * t - P[0], a[1] + dz * t - P[1]) < 0.06) { l.splice(k, 0, [...P]); return true; } }
  }
  return false;
}

/* ---------------------------------------------------------------- la construction */
export function construireIlot(K) {
  const { scene, atlas, plan, planter, contact, ORDRE } = K;
  const lieux = { maisons: [], garees: [], flaques: [], noms: NOMS, mobilier: [], fenetres: [], reperes: [], vie: {}, plan: PLAN_I }, reseau = [], garees = lieux.garees, flaques = lieux.flaques, V = lieux.vie, VIT = [];
  const { rr, zone, ouvrir, neuf, repere, mailler, boite, sansHerbe, feuillage, bois, sole, bordure, couronne, boiteAuxLettres, poubelle, corbeille, panneau, reverbere, arbre, banc, lot, potager, fruitier, abri, linge } =
    outilsQuartier(K, { rang: 13, graine: 281226, sols: SOLS_I, lieux, vie: {} });
  const ZONES = [zone('L\'îlot des Vendangeurs, au nord'), zone('L\'îlot des Vendangeurs, au sud')];
  let H = ouvrir(ZONES[0], 0);
  const PI = Math.PI, ANG = { S: 0, N: PI, E: PI / 2, O: -PI / 2 };
  const rect = (x0, z0, x1, z1, c) => plan.push({ t: 'r', x0, z0, x1, z1, c });
  const trottoir = (x0, z0, x1, z1, dy = 0.12) => { if (x1 - x0 > 0.02 && z1 - z0 > 0.02) sole(x0, z0, x1, z1, TROTT, dy, undefined, 'paves'); };
  const peint = (x0, z0, x1, z1, dy = 0.046) => H.S.push(teinter(B(x1 - x0, 0.012, z1 - z0, LIGNE, (x0 + x1) / 2, dy, (z0 + z1) / 2), LIGNE, T.peinture));
  const passage = (x0, z0, x1, z1, axe) => { if (axe === 'x') for (let z = z0 + 0.25; z + 0.5 < z1; z += 0.9) peint(x0, z, x1, z + 0.5); else for (let x = x0 + 0.25; x + 0.5 < x1; x += 0.9) peint(x, z0, x + 0.5, z1); };
  // un arrondi de carrefour (clos.js) : le coin (cx, cz) où se croisent deux bords de chaussée, le trottoir du côté (sx, sz)
  const arrondi = (cx, cz, sx, sz, r, c = ENR, ty = T.enrobe, nat = 'asphalte') => {
    const at = new Atelier(), n = 6, ox = cx + sx * r, oz = cz + sz * r, P = Array.from({ length: n + 1 }, (_, k) => { const a = k / n * PI / 2; return [ox - sx * r * Math.sin(a), oz - sz * r * Math.cos(a)]; });
    for (let k = 0; k < n; k++) {
      const [a, b] = [P[k], P[k + 1]];
      at.tri([cx, 0.04, cz], [a[0], 0.04, a[1]], [b[0], 0.04, b[1]], c, ty, [0, 1, 0]); dalle([[cx, cz], a, b, [(cx + b[0]) / 2, (cz + b[1]) / 2]], 0.04);
      at.tri([ox, 0.12, oz], [a[0], 0.12, a[1]], [b[0], 0.12, b[1]], TROTT, T.paves, [0, 1, 0]); dalle([[ox, oz], a, b, [(ox + b[0]) / 2, (oz + b[1]) / 2]], 0.12);
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]); H.S.push(B(l + 0.05, 0.15, 0.14, BORD, (a[0] + b[0]) / 2, 0.055, (a[1] + b[1]) / 2, -Math.atan2(b[1] - a[1], b[0] - a[0])));
    }
    H.S.push(...at.geos()); sansHerbe(cx, cz, ox, oz, 0.2); SOLS_I.push([Math.min(cx, ox), Math.min(cz, oz), Math.max(cx, ox), Math.max(cz, oz), 'paves'], [Math.min(cx, cx + sx * r * 0.29), Math.min(cz, cz + sz * r * 0.29), Math.max(cx, cx + sx * r * 0.29), Math.max(cz, cz + sz * r * 0.29), nat]);
  };
  // le virage : un point à r mètres du centre, à l'angle a (0 : à l'ouest du centre, PI / 2 : au sud) ; une couronne de sol
  const PA = (r, a) => [CX - r * Math.cos(a), CZ + r * Math.sin(a)];
  const couronneSol = (r0, r1, c, ty, dy, nat, n = 10) => {
    const at = new Atelier();
    for (let k = 0; k < n; k++) { const a = k / n * PI / 2, b = (k + 1) / n * PI / 2, Q = [PA(r0, a), PA(r1, a), PA(r1, b), PA(r0, b)]; at.quad(...Q.map(([x, z]) => [x, dy, z]), c, ty, [0, 1, 0]); dalle(Q, dy); const xs = Q.map(q => q[0]), zs = Q.map(q => q[1]), R = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)]; sansHerbe(...R, 0.15); SOLS_I.push([...R, nat]); }
    H.S.push(...at.geos());
  };
  const bordureArc = (r, n = 10) => { for (let k = 0; k < n; k++) { const a = PA(r, k / n * PI / 2), b = PA(r, (k + 1) / n * PI / 2), l = Math.hypot(b[0] - a[0], b[1] - a[1]); H.S.push(B(l + 0.05, 0.15, 0.14, BORD, (a[0] + b[0]) / 2, 0.055, (a[1] + b[1]) / 2, -Math.atan2(b[1] - a[1], b[0] - a[0]))); } };

  /* -- les clôtures, en coordonnées du monde (le repère d'un terrain de faubourgs.js, posé à l'origine) */
  const L0 = lot(0, 0, 0, 0, 0);
  const mur = (x0, z0, x1, z1, h = 1.7, c = MOELLONS[0], chap) => L0.mur(x0, x1, -z1, -z0, h, c, chap);
  const grille = (x0, z0, x1, z1) => L0.grille(x0, x1, -z1, -z0);
  const pilier = (x, z, h = 1.8, c = TUF) => { H.G.push(B(0.42, h, 0.42, c, x, h / 2, z), B(0.54, 0.1, 0.54, APPUI, x, h + 0.05, z), S(0.15, PIERRE, x, h + 0.22, z)); boite(x - 0.22, z - 0.22, x + 0.22, z + 0.22); };
  // un portillon fermé (il arrête), le long de z (t) ou de x
  const portillon = (x, z, t, l = 0.9, h = 1.15, c = VERT) => { H.G.push(B(t ? 0.04 : l, 0.05, t ? l : 0.04, c, x, 0.14, z), B(t ? 0.04 : l, 0.05, t ? l : 0.04, c, x, h, z)); for (let k = -3; k <= 3; k++) H.D.push(B(0.022, h - 0.1, 0.022, c, x + (t ? 0 : k * l / 7), 0.1 + h / 2, z + (t ? k * l / 7 : 0))); boite(x - (t ? 0.08 : l / 2), z - (t ? l / 2 : 0.08), x + (t ? 0.08 : l / 2), z + (t ? l / 2 : 0.08)); };
  const pot = (x, z, y = 0.12, c = '#9a5a3e', f = BUIS) => { H.G.push(C(0.2, 0.15, 0.34, 8, c, x, y + 0.17, z), feuillage(S(0.25, f, x, y + 0.5, z, 1, 0.95, 1, 1), f)); };
  const buis = (x, z, r = 0.45, y = 0) => { H.G.push(feuillage(S(r, BUIS, x, y + r * 0.9, z, 1, 0.95, 1, 1), BUIS)); boite(x - r * 0.8, z - r * 0.8, x + r * 0.8, z + r * 0.8); };
  const arbreF = (e, x, z, h, r, y = 0.12) => { arbre(e, x, z, h, r); H.S.push(teinter(B(1.3, 0.05, 1.3, '#6b5a48', x, y - 0.005, z), '#6b5a48', T.terre), B(1.5, 0.06, 1.5, FER, x, y - 0.02, z)); };
  const velo = (x, z, rot, c) => { const g = []; for (const s of [-0.52, 0.52]) { for (let k = 0; k < 10; k++) { const a = k / 10 * PI * 2; g.push(B(0.03, 0.225, 0.03, '#1d1d1f').rotateX(-a).translate(0, 0.34 + Math.sin(a) * 0.33, s + Math.cos(a) * 0.33)); } g.push(C(0.03, 0.03, 0.06, 6, ALU, 0, 0.34, s, 'x')); } const tube = (a, b) => { const dy = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dy, dz); g.push(B(0.035, 0.035, l, c).rotateX(-Math.atan2(dy, dz)).translate(0, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2)); }; tube([0.34, -0.52], [0.36, -0.08]); tube([0.36, -0.08], [0.82, -0.2]); tube([0.36, -0.08], [0.74, 0.36]); tube([0.78, -0.18], [0.78, 0.35]); tube([0.34, 0.52], [0.98, 0.32]); g.push(B(0.14, 0.05, 0.24, '#2b2622', 0, 0.88, -0.22), B(0.52, 0.03, 0.03, FER, 0, 1.0, 0.3)); for (const q of g) { tournerY(q, rot); deplacer(q, x, 0.1, z); H.D.push(q); } };
  const sapin = (x, z, y = 0.12, k = 1) => {
    H.G.push(C(0.34 * k, 0.26 * k, 0.5 * k, 8, '#9a5a3e', x, y + 0.25 * k, z)); for (const [r, h, yy, c] of [[0.95, 1.1, 1.05, '#2f5d3a'], [0.72, 1.0, 1.75, '#35663f'], [0.46, 0.9, 2.4, '#3d6b3a']]) H.G.push(feuillage(C(0, r * k, h * k, 8, c, x, y + yy * k, z), c));
    for (let i = 0; i < 14; i++) { const a = i * 2.4, yy = 0.75 + i * 0.13, r0 = 0.86 * (1 - (yy - 0.5) / 2.5) + 0.05; H.D.push(S(0.055 * k, ['#b8202a', '#d6a92a', '#e9ecef'][i % 3], x + Math.cos(a) * r0 * k, y + yy * k, z + Math.sin(a) * r0 * k)); }
    H.D.push(S(0.08 * k, '#d6a92a', x, y + 2.9 * k, z)); boite(x - 0.45 * k, z - 0.45 * k, x + 0.45 * k, z + 0.45 * k); contact.tache(x, z, 0.9 * k, 0.9 * k, 0.3, y + 0.03);
  };

  /* -- ce qu'on renverse en plus des outils du quartier : la lanterne à crosse du centre (clos.js), le potelet, le panneau */
  const lanterne = (x, z, dx, dz, y = 0.12) => {
    const it = neuf(renversable('lampadaire', x, z)), h = 5.4, ex = x + dx * 1.1, ez = z + dz * 1.1;
    H.G.push(...it.geos(C(0.06, 0.095, h, 8, FER, x, y + h / 2, z), C(0.15, 0.18, 0.55, 8, FER, x, y + 0.27, z), C(0.1, 0.1, 0.08, 8, FER, x, y + 2.9, z), B(Math.abs(dx) * 1.1 + 0.06, 0.06, Math.abs(dz) * 1.1 + 0.06, FER, (x + ex) / 2, y + h - 0.03, (z + ez) / 2), B(Math.abs(dx) * 0.62 + 0.045, 0.045, Math.abs(dz) * 0.62 + 0.045, FER, x + dx * 0.3, y + h - 0.5, z + dz * 0.3), C(0.1, 0.3, 0.22, 10, FER, ex, y + h - 0.2, ez), teinter(C(0.24, 0.17, 0.14, 8, LAMPE, ex, y + h - 0.37, ez), LAMPE, T.lampe), S(0.09, FER, x, y + h + 0.05, z)));
    boite(x - 0.15, z - 0.15, x + 0.15, z + 0.15, false, 0, it); sansHerbe(x, z, x, z, 0.25); flaques.push([ex + dx * 0.4, ez + dz * 0.4, 5.5, [it]]);
    return it;
  };
  const potelet = (x, z, y = 0.12) => { const it = neuf(renversable('potelet', x, z)); H.G.push(...it.geos(C(0.045, 0.06, 0.9, 8, FER, x, y + 0.45, z), S(0.075, FER, x, y + 0.94, z, 1, 1, 1, 0))); boite(x - 0.09, z - 0.09, x + 0.09, z + 0.09, false, 0, it); };
  // un panneau sur son poteau : faces [[px l, px h, dessin, l, h, y, cap, nu]]
  const poteau = (x, z, faces, hp = 2.75, y = 0.12) => {
    const F = [], G = [B(0.06, hp, 0.06, '#8d9196', x, y + hp / 2, z)];
    for (const [w, h, dessin, w3, h3, yy, cap, nu] of faces) { const nx = Math.sin(cap), nz = Math.cos(cap); atlas.poser(w, h, dessin, w3, h3, x + nx * 0.05, y + yy, z + nz * 0.05, cap); F.push(atlas.dernier); if (!nu) G.push(B(w3 + 0.03, h3 + 0.03, 0.03, '#8d9196', x + nx * 0.03, y + yy, z + nz * 0.03, cap)); }
    return panneau(x, z, F, ...G);
  };

  /* -- un bâtiment : un logis (hameaux.js) et ce que le centre y ajoute, dans le même repère (la façade vers +z ; clos.js).
     En plus des options de logis : croup (un toit à croupes), bandes (les bandeaux d'étage), pf (les portes-fenêtres :
     { f, u, y, bal: [longueur, avancée] ou null, fleurs }), pans (des pans de bois : [y0, y1]), baies (de grandes baies de
     tuffeau : { f, u, l, h, y (leur appui), porte, k (la case de l'intérieur peint) }), plus(pose, m, q). */
  const batir = (o, x, z, rot, id, y = 0) => {
    o = blanchir(o, x, z, id); // (les maisons blanches : blancs.js)
    const { w, d } = o, m = logis({ ...o, ...(o.croup ? { toitG: croupes } : {}) }, rr), zF = d / 2;
    const pose = (f, gs, dd = []) => { const a = ANG[f], dx = f === 'E' ? w / 2 : f === 'O' ? -w / 2 : 0, dz = f === 'S' ? zF : f === 'N' ? -zF : 0; for (const [l, dest] of [[gs, m.G], [dd, m.D]]) for (const g of l) { if (a) tournerY(g, a); deplacer(g, dx, 0, dz); dest.push(g); } };
    for (const yb of o.bandes || []) { for (const f of ['S', 'N']) pose(f, [B(w + 0.08, 0.16, 0.1, APPUI, 0, yb, 0.04)]); for (const f of ['E', 'O']) pose(f, [B(d + 0.08, 0.16, 0.1, APPUI, 0, yb, 0.04)]); }
    for (const q of o.pf || []) {
      const f = q.f || 'S', u = q.u, g = [], dd = [], vol = q.volets === undefined ? o.volets : q.volets, cv = rr() < 0.2 ? '#4a3a2a' : VITRE;
      g.push(B(1.24, 2.3, 0.014, TAILLE, u, q.y + 1.15, 0.007), B(1.04, 2.16, 0.08, '#efe7d6', u, q.y + 1.08, 0.02), B(0.84, 1.98, 0.1, cv, u, q.y + 1.07, 0.03)); if (cv === VITRE) m.F.push([f, u, q.y + 1.07, 0.083, 0.84, 1.98]);
      dd.push(B(0.05, 1.98, 0.02, '#efe7d6', u, q.y + 1.07, 0.088)); for (const k of [0.55, 1.2]) dd.push(B(0.84, 0.03, 0.02, '#efe7d6', u, q.y + 0.1 + k, 0.088));
      if (vol) g.push(B(0.5, 2.14, 0.05, vol, u - 0.8, q.y + 1.08, 0.04), B(0.5, 2.14, 0.05, vol, u + 0.8, q.y + 1.08, 0.04));
      const [l, p] = q.bal || [1.5, 0.22];
      if (q.bal !== null) {
        g.push(B(l, 0.15, p, APPUI, u, q.y - 0.05, p / 2), B(l, 0.045, 0.045, FER, u, q.y + 1.0, p - 0.05), B(l, 0.035, 0.035, FER, u, q.y + 0.12, p - 0.05));
        if (p > 0.5) for (const s of [-1, 1]) g.push(B(0.16, 0.36, p * 0.72, APPUI, u + s * (l / 2 - 0.35), q.y - 0.28, p * 0.36), B(0.045, 0.045, p, FER, u + s * (l / 2 - 0.03), q.y + 1.0, p / 2));
        const n = Math.round(l / 0.13); for (let k = 0; k <= n; k++) dd.push(B(0.02, 0.92, 0.02, FER, u - l / 2 + 0.03 + k * (l - 0.06) / n, q.y + 0.54, p - 0.05));
        if (p > 0.5) for (const s of [-1, 1]) for (let k = 1; k < p / 0.14; k++) dd.push(B(0.02, 0.92, 0.02, FER, u + s * (l / 2 - 0.03), q.y + 0.54, k * 0.14));
        if (q.fleurs) for (let k = 0; k < Math.floor(l / 0.42); k++) g.push(feuillage(S(0.15, k % 3 ? '#8e4a6a' : '#5d7a3a', u - l / 2 + 0.3 + k * 0.42, q.y + 0.86, p + 0.06, 1, 0.8, 0.8, 0), k % 3 ? '#8e4a6a' : '#5d7a3a')), dd.push(B(0.38, 0.14, 0.18, '#7a4a32', u - l / 2 + 0.3 + k * 0.42, q.y + 0.74, p + 0.06));
      }
      pose(f, g, dd);
    }
    const vit = [];
    for (const q of o.baies || []) {
      const f = q.f || 'S', u = q.u, l = q.l ?? 1.7, hb = q.h ?? 3.3, y0 = q.y ?? 0.9, ym = y0 + hb / 2, cm = o.menuis || VERT, g = [], dd = [];
      g.push(B(l + 0.44, hb + 0.5, 0.016, TAILLE, u, ym + 0.05, 0.008), B(l, hb, 0.1, VITRE, u, ym, 0.03), B(l + 0.6, 0.18, 0.14, APPUI, u, y0 + hb + 0.36, 0.06), B(0.34, 0.46, 0.16, TAILLE, u, y0 + hb + 0.3, 0.07));
      if (!q.porte) g.push(B(l + 0.3, 0.1, 0.24, APPUI, u, y0 - 0.05, 0.09));
      for (const s of [-1, 1]) dd.push(B(0.07, hb, 0.05, cm, u + s * (l / 2 - 0.035), ym, 0.1)); dd.push(B(l, 0.07, 0.05, cm, u, y0 + hb - 0.035, 0.1), B(l, 0.07, 0.05, cm, u, y0 + 0.035, 0.1), B(0.06, hb, 0.05, cm, u, ym, 0.1), B(l, 0.05, 0.05, cm, u, y0 + hb * 0.68, 0.1));
      if (q.porte) dd.push(B(0.04, 0.5, 0.06, '#c9a55a', u - 0.16, y0 + 1.1, 0.14), B(0.04, 0.5, 0.06, '#c9a55a', u + 0.16, y0 + 1.1, 0.14)); else dd.push(B(l, 0.05, 0.05, cm, u, y0 + hb * 0.34, 0.1));
      pose(f, g, dd); vit.push([f, u, ym, l, hb, q.k || 0]);
    }
    if (o.pans) { const [y0, y1] = o.pans, c = '#5b3a2a', g = [], n = Math.round(w / 1.05); for (const yy of [y0, y1]) g.push(B(w, 0.2, 0.05, c, 0, yy, 0.015)); for (let k = 0; k <= n; k++) g.push(B(0.16, y1 - y0, 0.045, c, -w / 2 + 0.08 + k * (w - 0.16) / n, (y0 + y1) / 2, 0.01)); for (const s of [-1, 1]) { const q = B(0.14, 2.1, 0.04, c); q.rotateZ(s * 0.42).translate(s * (w / 2 - 0.62), (y0 + y1) / 2, 0.012); g.push(q); } pose('S', g); }
    if (o.eau !== false) for (const s of o.eau || [1]) pose('S', [], [C(0.05, 0.05, o.h - 0.3, 6, ZINC, s * (w / 2 - 0.16), (o.h - 0.3) / 2 + 0.1, 0.08)]);
    const t = Math.abs(Math.sin(rot)) > 0.5, ex = (t ? d : w) / 2, ez = (t ? w : d) / 2, co = Math.cos(rot), si = Math.sin(rot);
    const q = { id, x, z, y, rot, w, d, h: o.h + y, x0: x - ex, z0: z - ez, x1: x + ex, z1: z + ez, faite: y + m.faite, quartier: 0, feu: !!(o.chem && o.chem.length), etages: o.et ?? 1 };
    q.F = (u, e = 0, f = 'S') => { const a = ANG[f], lx = u * Math.cos(a) + e * Math.sin(a) + (f === 'E' ? w / 2 : f === 'O' ? -w / 2 : 0), lz = e * Math.cos(a) - u * Math.sin(a) + (f === 'S' ? zF : f === 'N' ? -zF : 0); return [x + lx * co + lz * si, z + lz * co - lx * si, a + rot]; };
    if (o.plus) o.plus(pose, m, q);
    for (const [src, dst] of [[m.G, H.G], [m.D, H.D], [m.LO, H.LO]]) for (const g of src) { if (rot) tournerY(g, rot); deplacer(g, x, y, z); dst.push(g); }
    boite(q.x0, q.z0, q.x1, q.z1, true); contact.jupe(q.x0, q.z0, q.x1, q.z1, 0.9, 0.42, 0.06);
    plan.push({ t: 'b', x0: q.x0, z0: q.z0, x1: q.x1, z1: q.z1 }); sansHerbe(q.x0, q.z0, q.x1, q.z1, 0.4);
    lieux.maisons.push(q);
    for (const [f, u, yy, e, l, hf] of m.F) { const [fx, fz, cap] = q.F(u, e, f); lieux.fenetres.push([fx, y + yy, fz, cap, l, hf, 0, lieux.maisons.length]); }
    for (const [f, u, ym, l, hb, k] of vit) { const [vx, vz, cap] = q.F(u, 0.085, f), p = new THREE.PlaneGeometry(l - 0.02, hb - 0.02), a = p.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, (k + 0.04 + 0.92 * a.getX(i)) / 2, 0.04 + 0.94 * a.getY(i)); p.rotateY(cap); p.translate(vx, y + ym, vz); VIT.push(p); }
    const p = (o.ouv || []).find(v => v.t === 'p' && v.f === 'S') || o.porteVie;
    if (p) { q.porte = q.F(p.u, 0).slice(0, 2); q.seuil = q.F(p.u, 0.85).slice(0, 2); if (o.couronne) { const [cx2, cz2, cap] = q.F(p.u, 0.17); couronne(cx2, y + 1.72, cz2, cap); } }
    return q;
  };
  const rangee = (f, w, n, y, porte = -1) => Array.from({ length: n }, (_, i) => ({ f, u: -w / 2 + (i + 0.5) * w / n, y, t: i === porte ? 'p' : 'f' }));
  const fen = (f, us, ys) => us.flatMap(u => ys.map(y => ({ f, u, y, t: 'f' })));
  // le seuil de pierre, la boîte scellée près de la porte, d'une maison à l'alignement
  const seuil = (q, c = VERT) => { const [sx, sz, cap] = q.F(q.up ?? 0, 0.2), tr = Math.abs(Math.sin(cap)) > 0.5; H.G.push(B(tr ? 0.42 : 1.4, 0.1, tr ? 1.4 : 0.42, '#cbbf9f', sx, 0.17, sz)); const [bx, bz] = q.F((q.up ?? 0) + 0.92, 0.04); H.D.push(B(tr ? 0.05 : 0.34, 0.26, tr ? 0.34 : 0.05, c, bx, 1.25, bz)); };

  voies();
  nord();
  place();
  H = ouvrir(ZONES[1], 0);
  ouest();
  est();
  jardin();
  habitants();
  lieux.reseau0 = reseau; // (ses lignes : le banc les retire pour comparer)
  const groupes = mailler(ZONES);
  // (la distance du quartier se compte jusqu'à ses maisons, pas jusqu'aux murs des jardins de l'ouest : de la cour du domaine,
  // à 125 m, c'est la silhouette qu'on voit ; lod.js garde la boîte qu'on lui a donnée)
  for (const g of groupes) g.boite.min.x = Math.max(g.boite.min.x, XO - TR - 8);
  // les baies de la médiathèque : l'intérieur peint, éclairé à ses heures (VieIlot)
  {
    const mat = lieux.matVitres = new THREE.MeshBasicMaterial({ map: texMediatheque(), color: '#ffffff', polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -1 });
    const lum = lieux.vitres = new THREE.Mesh(fusion(VIT), mat); lum.name = 'la médiathèque éclairée'; lum.matrixAutoUpdate = false; lum.visible = false; lum.renderOrder = ORDRE.bati + 1; scene.add(lum);
  }
  return { lieux, reseau, groupes };

  /* ================================================================ les voies */
  function voies() {
    H = ouvrir(ZONES[0], 0);
    const R = PLAN_I.rue, zN = ZT - DT, zS = ZT + DT, O = -PI / 2;
    /* -- la rue des Sarments, de la bouche au virage ; sa bouche sur la départementale : deux arrondis, le cédez-le-passage */
    sole(XO, R.z0, XE, CZ, ENR, 0.04, T.enrobe, 'asphalte');
    arrondi(XO, R.z0, -1, 1, 4); arrondi(XE, R.z0, 1, 1, 4);
    for (let k = 0; k < 3; k++) peint(AX + 0.3 + k * 0.85, R.z0 + 0.7, AX + 0.8 + k * 0.85, R.z0 + 1.0);
    for (let z = 24; z < CZ - 5; z += 6) if (Math.abs(z + 1.5 - ZT) > 7 && Math.abs(z + 1.5 - 54.2) > 3) peint(AX - 0.06, z, AX + 0.06, z + 3);
    passage(XO, 18.6, XE, 21, 'z'); passage(XO, 53, XE, 55.4, 'z');
    // les trottoirs : à l'ouest d'un trait ; à l'est, ouvert devant la rue de la Serpette (deux arrondis)
    trottoir(XO - TR, 17.5, XO, CZ); bordure(XO, 17.5, XO, CZ);
    trottoir(XE, 17.5, XE + TR, zN - 3); bordure(XE, 17.5, XE, zN - 3); trottoir(XE, zS + 3, XE + TR, CZ); bordure(XE, zS + 3, XE, CZ);
    trottoir(XE + TR, 17.5, 25.2, 30); sole(25.2, 17.5, 35, 18.5, TROTT, 0.06, undefined, 'paves');
    arrondi(XE, zN, 1, -1, 3, PAVES, T.petitsPaves, 'paves'); arrondi(XE, zS, 1, 1, 3, PAVES, T.petitsPaves, 'paves');
    rect(XO - TR, 17.5, XO, CZ, '#c9c3b6'); rect(XE, 17.5, XE + TR, CZ, '#c9c3b6');
    /* -- la rue de la Serpette : un plateau de petits pavés, au pas, de la rue des Sarments à la rue des Vendangeurs (V3) ; son
       trottoir au nord (le parvis de la médiathèque) ; au sud, la place */
    sole(XE, zN, XV, zS, PAVES, 0.04, T.petitsPaves, 'paves'); H.S.push(teinter(B(XV - XE - 6, 0.012, 0.4, PAVE, (XV + XE) / 2, 0.046, ZT), PAVE, T.paves));
    trottoir(25, zN - TR, XV - 3, zN); bordure(25, zN, XV - 3, zN);
    arrondi(XV, zN, -1, -1, 3, PAVES, T.petitsPaves, 'paves'); arrondi(XV, zS, -1, 1, 3, PAVES, T.petitsPaves, 'paves');
    for (let k = 0; k < 3; k++) peint(XV - 1.0, ZT + 0.3 + k * 0.7, XV - 0.7, ZT + 0.75 + k * 0.7);
    plan.push({ t: 'l', pts: [[AX, ZT], [PLAN_I.V3[0], ZT]], c: '#a89c88', w: 2 * DT });
    /* -- le virage et le bout de la rue, jusqu'à la rue des Vendangeurs (V2) */
    H = ouvrir(ZONES[1], 0);
    couronneSol(RC - DEMI - TR, RC - DEMI, TROTT, T.paves, 0.12, 'paves'); couronneSol(RC + DEMI, RC + DEMI + TR, TROTT, T.paves, 0.12, 'paves'); couronneSol(RC - DEMI, RC + DEMI, ENR, T.enrobe, 0.04, 'asphalte');
    bordureArc(RC - DEMI); bordureArc(RC + DEMI);
    sole(CX, ZS - DEMI, XV, ZS + DEMI, ENR, 0.04, T.enrobe, 'asphalte');
    for (let k = 0; k < 4; k++) { const a = (0.1 + k * 0.23) * PI / 2, [x, z] = PA(RC, a + 0.05); H.S.push(teinter(B(0.12, 0.012, 1.5, LIGNE, x, 0.046, z, a + 0.05), LIGNE, T.peinture)); }
    for (let x = CX + 5; x < XV - 6; x += 6) peint(x, ZS - 0.06, x + 3, ZS + 0.06);
    for (let k = 0; k < 3; k++) peint(XV - 1.05, ZS + 0.3 + k * 0.85, XV - 0.75, ZS + 0.8 + k * 0.85);
    passage(28.5, ZS - DEMI, 30.1, ZS + DEMI, 'x');
    // au nord : le trottoir jusqu'à l'arrondi de V2 ; au sud : quatre places en bataille, le trottoir derrière elles
    trottoir(CX, ZS - DEMI - TR, XV - 4, ZS - DEMI); bordure(CX, ZS - DEMI, XV - 4, ZS - DEMI);
    arrondi(XV, ZS - DEMI, -1, -1, 4); arrondi(XV, ZS + DEMI, -1, 1, 4);
    const b0 = 30.3, b1 = 40.5, lb = (b1 - b0) / 4, zb = ZS + DEMI, zf = zb + 5;
    sole(b0, zb, b1, zf, PAVES, 0.045, T.petitsPaves, 'paves'); peint(b0, zb - 0.05, b1, zb + 0.05); for (let k = 1; k < 4; k++) peint(b0 + k * lb - 0.05, zb + 0.2, b0 + k * lb + 0.05, zf - 0.1, 0.052);
    trottoir(CX, zb, b0, zf); bordure(CX, zb, b0, zb); trottoir(CX - 0.6, zf, XT, zf + TR); trottoir(b1, zb + 4, XT, zf); bordure(b0, zf, b1, zf);
    rect(b0, zb, b1, zf, '#8f8a80'); rect(CX, ZS - DEMI - TR, XT, ZS - DEMI, '#c9c3b6'); rect(CX - 0.6, zf, XT, zf + TR, '#c9c3b6');
    for (let k = 0; k < 4; k++) H.G.push(bois(B(1.7, 0.16, 0.16, BOIS_CLAIR, b0 + (k + 0.5) * lb, 0.13, zf - 0.3), BOIS_CLAIR));
    garees.push([b0 + 0.5 * lb, zb + 2.7, 0, '#6c8f4e', 0.05], [b0 + 2.5 * lb, zb + 2.7, PI, '#8a3a32', 0.05], [b0 + 3.5 * lb, zb + 2.7, 0, '#d8cfa6', 0.05]);
    V.bataille = [b0 + 0.5 * lb, zf + 0.9];
    plan.push({ t: 'l', pts: [[AX, 10], [AX, CZ], ...[1, 2, 3].map(k => PA(RC, k * PI / 8)), [CX, ZS], [PLAN_I.V2[0], ZS]], c: '#5d6068', w: 2 * DEMI });
    /* -- l'éclairage, les plaques, les cédez-le-passage, les directions */
    H = ouvrir(ZONES[0], 0);
    corbeille(XE + 1.45, 26.0, 0.12); lanterne(XO - 1.5, 30, 1, 0); lanterne(XE + 1.5, 22.5, -1, 0); lanterne(XO - 1.5, 51.2, 1, 0); lanterne(29.0, zN - 2.55, 0, 1);
    const PR = PLAQUE('RUE', 'DES SARMENTS'), PS = PLAQUE('RUE', 'DE LA SERPETTE');
    poteau(XE + 1.5, 21.0, [[256, 96, PR, 0.9, 0.32, 2.5, 0], [256, 96, PR, 0.9, 0.32, 2.5, PI]]);
    // (le cédez-le-passage : en retrait de la ligne z = 16,6, où le banc poteaux lance une voiture sur le panneau de limite)
    poteau(XE + 1.45, 18.7, [[96, 96, CEDEZ, 0.7, 0.7, 2.2, 0, true]], 2.6, 0.12);
    poteau(13.0, 14.6, [[320, 110, DIRECTION(['Médiathèque', 'Jardin partagé'], 1), 1.3, 0.45, 2.45, -PI / 2]], 2.8, 0.12);
    poteau(XE + 1.45, 39.2, [[256, 96, PS, 0.9, 0.32, 2.5, O], [256, 96, PS, 0.9, 0.32, 2.5, -O]]);
    poteau(XT - 0.45, zN - 2.3, [[256, 96, PS, 0.9, 0.32, 2.55, PI / 2], [320, 110, DIRECTION(['Médiathèque'], -1), 1.2, 0.42, 2.1, PI / 2]], 2.85);
    H = ouvrir(ZONES[1], 0);
    lanterne(XE + 1.5, 68, -1, 0); lanterne(XO - 1.5, 80, 1, 0); lanterne(CX + 0.4, ZS + DEMI + 6.6, 0, -1); lanterne(36.5, ZS - DEMI - 1.55, 0, 1); lanterne(PA(RC + DEMI + 1.3, 0.2)[0], PA(RC + DEMI + 1.3, 0.2)[1], 1, 0);
    poteau(XT - 1.2, ZS - DEMI - 1.45, [[256, 96, PR, 0.9, 0.32, 2.5, PI / 2], [256, 96, PR, 0.9, 0.32, 2.5, O]]);
    poteau(XT - 0.65, ZS + DEMI + 3.8, [[96, 96, CEDEZ, 0.7, 0.7, 2.2, O, true]], 2.6);
    corbeille(XO - 1.5, 76.8, 0.12);
    /* -- le réseau : la rue (son entrée en biais des deux côtés de la bouche ; V1 et E1, ses deux nœuds de la départementale,
       sont glissés dans sa ligne par monde.js), le virage, la rue de la Serpette ; V2 et V3 : raccorder (clos.js) */
    // (un coût : la rue n'est pas un raccourci entre la départementale et la rue des Vendangeurs, les trajets d'avant ne
    // changent pas ; on la prend pour aller chez elle)
    const X = PLAN_I, e = 5.5, ligne = (l, cout) => { l.propre = true; reseau.push(cout ? { cout, points: l } : l); };
    ligne([X.A, [AX, 24], [AX, ZT - e], [AX, ZT], [AX, ZT + e], [AX, 70], [AX, CZ - 4], [AX, CZ], ...[1, 2, 3].map(k => PA(RC, k * PI / 8)), [CX, ZS], [XT - 0.7, ZS], X.V2], 1.3);
    ligne([X.V1, X.A], 1.3); ligne([X.E1, X.A], 1.3);
    ligne([[AX, ZT], [AX + e, ZT], [35, ZT], [XT - 0.7, ZT], X.V3], 1.3); ligne([[AX, ZT - e], [AX + e, ZT]], 1.3); ligne([[AX, ZT + e], [AX + e, ZT]], 1.3);
    lieux.raccords = [[X.V2, [XT - 0.7, ZS]], [X.V3, [XT - 0.7, ZT]]]; lieux.noeuds = [X.V1, X.E1];
    repere('ilot', NOMS.quartier, 'quartier', 21, 66); repere('rue-sarments', NOMS.rue, 'rue', AX, 34, -PI / 2); repere('rue-sarments-s', NOMS.rue, 'rue', 36, ZS); repere('rue-serpette', NOMS.traverse, 'rue', 34, ZT);
  }

  /* ================================================================ au nord de la rue de la Serpette */
  function nord() {
    H = ouvrir(ZONES[0], 0);
    /* -- l'immeuble d'angle : mitoyen de la première maison du bourg (x = 35), sa façade au nord sur la départementale, son
       pignon de l'ouest (ses balcons) sur la rue des Sarments ; deux étages d'enduit ocre, trois lucarnes */
    const ia = batir({ w: 9.7, d: 9.2, h: 9.2, ht: 4.0, et: 3, mur: '#e6d2ac', murT: T.enduit, toit: ARD[1], volets: '#7d8fa0', porteC: '#2f4a6b', chem: [[-4.0, 0], [4.0, 0]], luc: [-2.6, 2.6], bandes: [3.4, 6.3], eau: [-1, 1], couronne: true,
      pf: [{ f: 'E', u: -2.2, y: 3.65, bal: [2.6, 1.0], fleurs: true }, { f: 'E', u: 2.2, y: 3.65 }, { f: 'E', u: -2.2, y: 6.5, bal: [2.6, 1.0] }, { f: 'E', u: 2.2, y: 6.5 }],
      ouv: [{ f: 'S', u: 0, t: 'p' }, ...fen('S', [-3.2, 3.2], [1.75]), ...fen('S', [-3.2, 0, 3.2], [4.85, 7.65]), ...fen('E', [-2.2, 2.2], [1.75]), ...fen('N', [-3, 0, 3], [1.75, 4.85, 7.65])] }, 30.05, 23.1, PI, 'imm-angle');
    ia.up = 0; seuil(ia, '#2f4a6b'); pot(28.6, 18.1, 0.06, '#8d9196', LAURIER); pot(31.5, 18.1, 0.06, '#8d9196', LAURIER);
    // sa cour, derrière un mur et son portillon : les bacs, les vélos, le linge
    sole(25.5, 27.7, 34.9, 30, PAVE, 0.05, T.paves, 'paves'); mur(25.2, 27.7, 25.5, 28.35, 1.7, MOELLONS[1]); mur(25.2, 29.35, 25.5, 30, 1.7, MOELLONS[1]); portillon(25.35, 28.85, true, 0.95, 1.5, '#2f4a6b');
    poubelle(33.9, 28.4, PI, false, 0.05, true); poubelle(33.1, 28.4, PI, true, 0.05, true); velo(27.2, 29.55, PI / 2 + 0.06, '#8e2a3b'); velo(28.9, 29.55, PI / 2 - 0.05, '#2f6f8f'); boite(26.4, 29.25, 29.7, 29.9, false, 1.0); linge(30.4, 29.5, 33.6, 29.5);
    // le jardin de la maison du bourg : ses murs, un fruitier
    mur(34.9, 27.7, 35.2, 30, 1.8, MOELLONS[0]); mur(41, 29.7, 42.5, 30, 1.8, MOELLONS[0]); mur(42.2, 26.5, 42.5, 29.7, 1.8, MOELLONS[0]); arbre('fruitier', 38.6, 28.3, 4.4, 1.5);

    /* -- la médiathèque de l'Échiquier : un ancien chai de tuffeau à croupes, cinq grandes baies sur le parvis, sa porte
       vitrée sous une marquise, son nom au fronton, deux oriflammes ; trois baies sur chaque pignon */
    const md = batir({ w: 15.2, d: 10.6, h: 5.6, ht: 3.6, croup: true, et: 1, mur: TUF, toit: ARD[0], volets: null, chem: [[-5.6, -1]], bandes: [4.75], eau: [-1, 1], menuis: VERT, porteVie: { u: 0 },
      baies: [...[-6, -3, 3, 6].map((u, i) => ({ u, k: i % 2 })), { u: 0, l: 2.1, h: 3.1, y: 0.12, porte: true, k: 1 }, ...[-3, 0, 3].flatMap((u, i) => [{ f: 'E', u, k: i % 2 }, { f: 'O', u, k: (i + 1) % 2 }])],
      ouv: [...fen('N', [-5.4, -1.8, 1.8, 5.4], [2.6])],
      plus: pose => {
        // le fronton au-dessus de la porte, la marquise de verre, les oriflammes entre les baies, le soubassement
        pose('S', [B(4.6, 1.25, 0.3, TUF, 0, 6.1, -0.02), B(4.9, 0.16, 0.44, APPUI, 0, 6.8, 0), B(4.9, 0.14, 0.4, APPUI, 0, 5.5, 0), ...plaque4([[-1.6, 3.62, 0.05], [1.6, 3.62, 0.05], [1.6, 3.42, 1.4], [-1.6, 3.42, 1.4]], 0.05, '#8fa3ad', T.vitre), B(2.9, 0.14, 0.9, '#cbbf9f', 0, 0.07, 0.45)],
          [B(0.04, 0.6, 0.04, FER, -1.5, 3.2, 0.3), B(0.04, 0.6, 0.04, FER, 1.5, 3.2, 0.3), B(3.2, 0.05, 0.04, FER, 0, 3.4, 1.4)]);
        for (const [u, c] of [[-1.5, '#b8323a'], [1.5, '#2f6f8f'], [-4.5, '#e0b12a'], [4.5, '#3f6b57']]) pose('S', [B(0.5, 1.9, 0.03, c, u, 2.7, 0.32)], [B(0.04, 0.04, 0.4, FER, u, 3.68, 0.2), B(0.56, 0.04, 0.04, FER, u, 3.68, 0.34)]);
      } }, 33.4, 35.3, 0, 'mediatheque');
    const zM = 40.6; atlas.poser(720, 80, FRONTON('MÉDIATHÈQUE'), 4.0, 0.44, 33.4, 6.1, zM + 0.14, 0);
    // le parvis : les heures sur leur pied, la boîte de retour des livres, deux bancs, des arceaux à vélos, deux érables
    { const x = 34.95, z = zM + 0.4; atlas.poser(224, 256, HEURES, 0.62, 0.7, x, 1.35, z + 0.04, 0); H.G.push(B(0.7, 0.8, 0.06, VERT, x, 1.35, z), B(0.07, 1.0, 0.07, VERT, x - 0.24, 0.5, z), B(0.07, 1.0, 0.07, VERT, x + 0.24, 0.5, z)); boite(x - 0.36, z - 0.06, x + 0.36, z + 0.06); }
    { const x = 31.85, z = zM + 0.35; H.G.push(B(0.6, 1.15, 0.5, '#2f6f8f', x, 0.7, z), B(0.66, 0.06, 0.56, '#24566f', x, 1.3, z), B(0.4, 0.05, 0.03, '#1d1d1f', x, 1.0, z + 0.26)); boite(x - 0.3, z - 0.25, x + 0.3, z + 0.25); V.retour = [x, z + 0.85]; }
    V.bancMed = [[27.6, zM + 0.43, 0], [39.3, zM + 0.43, 0]]; for (const [x, z, cap] of V.bancMed) banc(x, z - 0.08, cap);
    trottoir(XE + TR, 30, 25.8, zM); sole(25, zM, 41, ZT - DT - TR, PAVE, 0.12, T.paves, 'paves'); sole(41, 30, XT, ZT - DT - 3, TROTT, 0.12, undefined, 'paves'); sole(41, ZT - DT - 3, XV - 3, ZT - DT - TR, TROTT, 0.12, undefined, 'paves'); rect(25, zM, XT, ZT - DT, '#cdb998'); rect(XE + TR, 18.5, 25.8, zM, '#c9c3b6');
    for (const z of [33.2, 34.1, 35.0]) { H.G.push(B(0.05, 0.8, 0.05, ALU, 24.3, 0.52, z), B(0.05, 0.8, 0.05, ALU, 25.3, 0.52, z), B(1.05, 0.05, 0.05, ALU, 24.8, 0.92, z)); } boite(24.2, 33.0, 25.4, 35.2, false, 0.95); velo(24.8, 33.65, PI / 2, '#3f6b57'); velo(24.8, 34.55, -PI / 2, '#c8803a');
    arbreF('erable', 24.8, 37.8, 7, 1.9); arbreF('erable', 24.8, 31.2, 6.6, 1.8);
    for (const z of [31.6, 34.0, 36.6, 39.0]) pot(41.5, z, 0.12, '#8d9196', BUIS);
    repere('mediatheque', NOMS.mediatheque, 'service', 33.4, 42.4);
  }

  /* ================================================================ la place de l'Échiquier */
  function place() {
    H = ouvrir(ZONES[0], 0);
    const P = PLAN_I.place, zS = P.z0;
    sole(25, zS, XV - 3, P.z1, PAVE, 0.12, T.paves, 'paves'); sole(XV - 3, zS + 3, P.x1, P.z1, PAVE, 0.12, T.paves, 'paves'); sole(P.x0, zS + 3, 25, P.z1, PAVE, 0.12, T.paves, 'paves'); bordure(25, zS, XV - 3, zS); rect(P.x0, zS, P.x1, P.z1, '#cdb998');
    for (const x of [27.5, 30.8, 37.2, 40.2]) potelet(x, zS + 0.45);
    // quatre tilleuls dans leur grille de fonte
    for (const [x, z, h] of [[29.4, 53, 8.4], [38.6, 53, 7.8], [29.4, 58.6, 8], [38.6, 58.6, 8.6]]) arbreF('tilleul', x, z, h, 2.5);
    // l'échiquier géant : huit cases de 50 cm de côté, ses pièces de bois qu'on enjambe ; les bancs des joueurs
    {
      const ex = 34, ez = 55.4, c = 0.5; H.S.push(teinter(B(8 * c + 0.3, 0.012, 8 * c + 0.3, '#5b4a3a', ex, 0.126, ez), '#5b4a3a', T.lisse), teinter(B(8 * c, 0.012, 8 * c, '#3b3f46', ex, 0.132, ez), '#3b3f46', T.lisse));
      for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) H.S.push(teinter(B(c, 0.012, c, '#e9e2cf', ex + (i - 3.5) * c, 0.138, ez + (j - 3.5) * c), '#e9e2cf', T.lisse));
      const piece = (i, j, clair, genre) => {
        const x = ex + (i - 3.5) * c, z = ez + (j - 3.5) * c, col = clair ? '#e3d2a8' : '#4a3324', hp = genre === 'pion' ? 0.42 : genre === 'tour' ? 0.58 : 0.72;
        H.G.push(bois(C(0.1, 0.17, hp, 8, col, x, 0.14 + hp / 2, z), col), C(0.18, 0.19, 0.06, 8, col, x, 0.17, z));
        if (genre === 'pion') H.G.push(S(0.1, col, x, 0.14 + hp + 0.06, z, 1, 1, 1, 0)); else if (genre === 'tour') H.G.push(C(0.14, 0.14, 0.12, 8, col, x, 0.14 + hp + 0.04, z)); else H.G.push(S(0.11, col, x, 0.14 + hp + 0.07, z, 1, 1.2, 1, 0), B(0.03, 0.16, 0.03, col, x, 0.14 + hp + 0.26, z), B(0.11, 0.03, 0.03, col, x, 0.14 + hp + 0.27, z));
        boite(x - 0.17, z - 0.17, x + 0.17, z + 0.17, false, hp + 0.12);
      };
      for (const [i, j, cl, g] of [[0, 0, 0, 'tour'], [4, 0, 0, 'roi'], [2, 1, 0, 'pion'], [5, 1, 0, 'pion'], [3, 3, 0, 'pion'], [6, 2, 0, 'tour'], [4, 7, 1, 'roi'], [5, 7, 1, 'tour'], [1, 6, 1, 'pion'], [4, 4, 1, 'pion'], [6, 6, 1, 'pion'], [2, 5, 1, 'tour']]) piece(i, j, cl, g);
      V.echiquier = [ex, ez]; V.bancs = [[ex - 3.3, ez, PI / 2], [ex + 3.3, ez, -PI / 2], [ex, ez + 3.4, PI]]; for (const [x, z, cap] of V.bancs) banc(x, z, cap);
      repere('echiquier', NOMS.place, 'lieu', ex, ez - 3.4);
    }
    // la colonne d'affiches : huit pans, son dôme de zinc vert, quatre affiches
    { const x = 40.8, z = 51.0; H.G.push(C(0.6, 0.6, 2.7, 8, '#2f5d50', x, 1.47, z), C(0.68, 0.68, 0.16, 8, '#24482f', x, 0.2, z), C(0.7, 0.7, 0.14, 8, '#24482f', x, 2.88, z), C(0, 0.66, 0.5, 8, '#3d6b5a', x, 3.2, z), S(0.09, '#c9a55a', x, 3.5, z)); for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 8; atlas.poser(160, 256, AFFICHE(k), 0.42, 0.68, x + Math.sin(a) * 0.565, 1.6, z + Math.cos(a) * 0.565, a); } boite(x - 0.6, z - 0.6, x + 0.6, z + 0.6, true); contact.tache(x, z, 1.4, 1.4, 0.35, 0.13); V.colonne = [x, z]; }
    // le sapin de Noël de la place, du côté de la rue des Vendangeurs ; les réverbères, les corbeilles
    sapin(34, 50.9, 0.12, 1.5); V.sapin = [34, 50.9, 1.5];
    reverbere(25.4, 55.4, 1, 0, 0.12); reverbere(41.9, 55.4, -1, 0, 0.12); reverbere(36.2, 61.0, 0, -1, 0.12);
    corbeille(30.0, 50.6, 0.12); corbeille(31.2, 60.9, 0.12);
    poteau(28.6, zS + 0.5, [[256, 96, PLAQUE('PLACE', 'DE L\'ÉCHIQUIER'), 0.9, 0.32, 2.5, 0], [256, 96, PLAQUE('PLACE', 'DE L\'ÉCHIQUIER'), 0.9, 0.32, 2.5, PI]]);
    repere('place-echiquier', NOMS.place, 'lieu', 33.2, 50.6);
  }

  /* ================================================================ à l'ouest de la rue des Sarments (les façades à l'est, x = 14,6) */
  function ouest() {
    const xf = XO - TR, d = 7.8, xj = -1.6, pi2 = PI / 2;
    const G = [
      // la maison du coin : le tuffeau, une lucarne ; son pignon sur la départementale, son jardin derrière un mur bas
      { id: 'coin', z0: 20.2, w: 8.4, d: 8, h: 6.2, ht: 3.8, mur: TUF, toit: ARD[0], volets: '#6b7f6a', porteC: '#2f5d50', n: 3, porte: 1, luc: [0], chem: [[3.5, 0]], couronne: true, pignon: 'E', zone: 0 },
      { id: 'sarment-rose', w: 6.2, h: 6.0, ht: 3.3, mur: '#e2c3a8', murT: T.enduit, toit: ARD[1], volets: '#8e6f5a', porteC: '#6e1f2e', n: 2, porte: 0, chem: [[-2.5, 0]], zone: 0 },
      { id: 'sarment-basse', w: 7.6, h: 3.5, ht: 3.7, mur: MOELLONS[1], toit: ARD[2], volets: '#5d7d8f', porteC: '#5b3a2a', n: 3, porte: 2, luc: [-2.1, 2.1], chem: [[3.2, 0]], bas: true, couronne: true, zone: 0 },
      // la haute : la brique et le tuffeau, deux étages, un balcon ; elle ferme la perspective de la rue de la Serpette
      { id: 'sarment-brique', w: 5.6, h: 8.7, ht: 3.4, et: 2, mur: BRIQUE, murT: T.moellon, toit: ARD[0], volets: null, porteC: '#25262a', n: 2, porte: 0, chem: [[2.2, 0]], luc: [0], trois: true, balcon: true, couronne: true, zone: 0 },
      { id: 'sarment-tuffeau', w: 7.2, h: 6.3, ht: 3.6, mur: TUF, toit: ARD[1], volets: '#7d8fa0', porteC: '#2f4a6b', n: 3, porte: 1, luc: [-1.8, 1.8], chem: [[-3, 0]], zone: 0 },
      { id: 'sarment-pans', w: 6.2, h: 6.1, ht: 3.9, mur: ENDUITS[3], toit: ARD[2], volets: null, porteC: '#6e1f2e', n: 2, porte: 1, chem: [[2.4, 0]], pans: [3.25, 5.85], chaines: false, couronne: true, zone: 0 },
    ];
    let z0 = 20.2; V.ouest = [];
    G.forEach((g, k) => {
      H = ouvrir(ZONES[k < 5 ? 0 : 1], 0);
      const { w, n } = g, dd = g.d || d, ouv = [...rangee('S', w, n, 1.75, g.porte), ...(g.bas ? [] : g.balcon ? [] : rangee('S', w, n, 4.65)), ...(g.trois ? rangee('S', w, n, 7.4) : []), ...rangee('N', w, 2, 1.75, 0), ...(g.bas ? [] : rangee('N', w, 2, 4.65)), ...(g.trois ? rangee('N', w, 2, 7.4) : []), ...(g.pignon ? fen(g.pignon, [-1.8, 1.8], [1.75, 4.65]) : [])];
      const q = batir({ ...g, d: dd, ouv, bandes: g.bas ? [] : g.trois ? [3.3, 6.1] : [3.2], pf: g.balcon ? [{ u: 0, y: 3.55, bal: [3.4, 0.9], fleurs: true }] : [] }, xf - dd / 2, z0 + w / 2, pi2, g.id);
      const [px, pz] = q.porte; H.G.push(B(0.42, 0.1, 1.4, '#cbbf9f', px + 0.2, 0.17, pz)); H.D.push(B(0.05, 0.26, 0.34, ['#2f5d50', '#8e2a3b', '#2f4a6b', '#6b4a30', '#3b3f46', '#8e2a3b'][k], px + 0.04, 1.25, pz - 0.92));
      poubelle(xf + 0.42, z0 + w - 0.6, pi2, k % 2 === 1, 0.12, k % 3 === 0); if (k % 2 === 0) pot(xf + 0.32, z0 + 0.5, 0.12, '#9a5a3e', k % 4 ? BUIS : LAURIER);
      // le jardin de derrière, jusqu'au mur de l'ouest ; chacun le sien
      const xa = xf - dd, zb = z0 + w, zm = z0 + w / 2;
      mur(xj, zb - 0.15, xa, zb + 0.15, 1.7, MOELLONS[k % 3]); sole(xa - 2.4, zm - 1.6, xa - 0.05, zm + 1.6, PAVE, 0.05, T.paves, 'paves');
      if (k === 0) { fruitier(L0, 1.6, -(zm + 1), 4.6); potager(L0, 2.6, -(z0 + 1.4), 1); }
      else if (k === 1) { linge(0, zm, 4, zm); }
      else if (k === 2) { abri(L0, 0.2, -(z0 + 1.6)); fruitier(L0, 1.8, -(zb - 2), 4.4); }
      else if (k === 3) { potager(L0, 1.6, -(zm - 0.4), 1); }
      else if (k === 4) { arbre('erable', 1.2, zm, 6.6, 2); H.G.push(bois(B(1.4, 0.06, 0.8, BOIS_CLAIR, 4.9, 0.8, zm), BOIS_CLAIR)); for (const [a, b] of [[-0.55, -0.28], [0.55, -0.28], [-0.55, 0.28], [0.55, 0.28]]) H.D.push(B(0.06, 0.72, 0.06, BOIS, 4.9 + a, 0.42, zm + b)); boite(4.2, zm - 0.4, 5.6, zm + 0.4, false, 0.85); }
      else { potager(L0, 1.4, -(zm + 1), 2); fruitier(L0, 4.2, -(z0 + 1.6), 4.2); }
      q.trottoir = [xf + 0.9, pz]; V.ouest.push(q); z0 += w;
    });
    // le jardin de la maison du coin, côté départementale : un mur bas (on l'enjambe), derrière la ligne des poteaux
    H = ouvrir(ZONES[0], 0);
    mur(xj, 19.2, xf, 19.5, 0.9, MOELLONS[0]); mur(xj - 0.3, 19.2, xj, 61.4, 1.7, MOELLONS[2]); buis(12.6, 19.85, 0.3); buis(9.2, 19.85, 0.3);
    H = ouvrir(ZONES[1], 0);
    mur(xj - 0.3, 61.4, xj, 110, 1.7, MOELLONS[2]);
    /* -- les maisons jumelles : en retrait derrière leur grille, leur jardin de devant, leur boîte aux lettres */
    const xg = xf - 0.3, xr = 10.4, zJ = 61.8;
    V.jumelles = [];
    for (const [k, g] of [{ id: 'jumelle-nord', mur: ENDUITS[0], volets: '#7a8f6a', porteC: '#2f5d50', up: -1.9, chem: [[-2.7, 0]], luc: [1.2] }, { id: 'jumelle-sud', mur: ENDUITS[2], volets: '#8e3a3a', porteC: '#6e1f2e', up: 1.9, chem: [[2.7, 0]], luc: [-1.2] }].entries()) {
      const w = 6.8 + k * 0.2, za = zJ + k * 6.8, q = batir({ ...g, w, d: 7.4 + k * 0.2, h: 5.9 - k * 0.1, ht: 3.5, murT: T.enduit, toit: ARD[k], bandes: [3.15], couronne: k === 0,
        ouv: [{ f: 'S', u: g.up, t: 'p' }, { f: 'S', u: -g.up, y: 1.75, t: 'f' }, ...fen('S', [-1.8, 1.8], [4.6]), ...rangee('N', w, 2, 1.75, k), ...rangee('N', w, 2, 4.6), ...(k ? fen('O', [0], [1.75, 4.6]) : fen('E', [0], [1.75, 4.6]))] }, xr - (7.4 + k * 0.2) / 2, za + w / 2, pi2, g.id);
      const zp = q.porte[1], zb = za + w;
      // la grille sur son mur bahut, ouverte au portillon ; l'allée de la porte ; un massif, un arbre
      grille(xg, za + 0.3, xf, zp - 0.6); grille(xg, zp + 0.6, xf, zb - (k ? 0.3 : 0)); pilier(xg + 0.15, zp - 0.6, 1.7); pilier(xg + 0.15, zp + 0.6, 1.7); portillon(xg + 0.15, zp, true, 0.9, 1.25, k ? '#6e1f2e' : '#2f5d50');
      sole(xr, zp - 0.5, xg, zp + 0.5, '#bdb19b', 0.05, undefined, 'paves');
      if (k === 0) { mur(xr, za - 0.1, xf, za + 0.2, 0.9, TUF); arbre('fruitier', 12.6, za + 4.9, 4.2, 1.5); buis(12.2, za + 1.4, 0.5); } else { mur(xr, zb - 0.3, xf, zb, 0.9, TUF); arbre('erable', 12.5, zb - 2.2, 6, 1.7); buis(11.6, za + 1.2, 0.45); buis(13.2, za + 1.5, 0.4); }
      boiteAuxLettres(xf + 0.3, zp + 1.25, pi2, k ? '#8e2a3b' : '#2f5d50', 0.12); poubelle(xf + 0.42, zp + 2.2, pi2, k === 1, 0.12);
      // derrière : la terrasse, le jardin jusqu'au mur
      mur(xj, zb - 0.15, q.x0, zb + 0.15, 1.7, MOELLONS[k]); sole(q.x0 - 2.6, za + 1.2, q.x0 - 0.05, zb - 1.2, PAVE, 0.05, T.paves, 'paves');
      if (k) { potager(L0, 0.6, -(za + 2), 2); } else { fruitier(L0, 0.4, -(za + 3.4), 4.6); linge(-0.8, zb - 1.4, -0.8, za + 1.0); }
      q.trottoir = [xf + 0.9, zp]; q.portillon = [xf + 0.9, zp]; V.jumelles.push(q);
    }
    /* -- la longue : une ancienne remise de vigneron, basse, sa porte de grange, deux lucarnes */
    const zl = zJ + 13.9, lg = batir({ w: 8.0, d: 7.0, h: 4.1, ht: 3.4, mur: MOELLONS[2], toit: ARD[2], volets: '#5f8a87', porteC: '#4a3324', chem: [[-3.2, 0]], luc: [-2.6, 2.4],
      ouv: [{ f: 'S', u: 0.2, t: 'G', l: 2.5, h: 2.7, c: '#5d4030' }, { f: 'S', u: -2.8, t: 'p' }, { f: 'S', u: 2.9, y: 1.75, t: 'f' }, ...rangee('N', 8, 2, 1.75, 1), ...fen('O', [-1.4, 1.4], [1.75])] }, xf - 3.5, zl + 4, pi2, 'longue');
    lg.up = -2.8; seuil(lg, '#5f8a87'); lg.trottoir = [xf + 0.9, lg.porte[1]]; V.longue = lg;
    // (une barrique et des fagots de sarments contre la façade, un banc de pierre)
    { const z = zl + 0.9; H.G.push(C(0.3, 0.33, 0.4, 12, '#8a6a48', xf + 0.4, 0.84, z), C(0.33, 0.3, 0.4, 12, '#946f4a', xf + 0.4, 0.44, z)); for (const y of [0.36, 0.64, 0.92]) H.D.push(C(0.335, 0.335, 0.04, 12, '#3a3a3e', xf + 0.4, y, z)); boite(xf + 0.06, z - 0.34, xf + 0.74, z + 0.34); }
    poubelle(xf + 0.42, zl + 7.75, pi2, false, 0.12); mur(xj, zl + 8.15, xf - 7, zl + 8.45, 1.7, MOELLONS[0]);
    abri(L0, 1.2, -(zl + 2)); fruitier(L0, 4.4, -(zl + 5.6), 4.4);
  }

  /* ================================================================ entre les deux rues, au sud de la place */
  function est() {
    H = ouvrir(ZONES[1], 0);
    const xf = XT - 0.95, pi2 = PI / 2, zP = PLAN_I.place.z1;
    sole(xf, zP, XT, ZS - DEMI - 4, TROTT, 0.12, undefined, 'paves');
    /* -- la résidence de l'Échiquier : deux étages, des balcons sur la rue des Vendangeurs, son pignon du nord sur la place */
    const re = batir({ w: 12, d: 9.6, h: 9.0, ht: 3.6, et: 3, mur: '#e7d7bd', murT: T.enduit, toit: ARD[1], volets: '#6b7f6a', porteC: '#3b3f46', chem: [[5.2, 0], [-5.2, 0]], luc: [-3, 3], bandes: [3.3, 6.15], eau: [-1, 1], couronne: true,
      pf: [-3.9, 3.9].flatMap(u => [3.55, 6.35].map((y, k) => ({ u, y, bal: [2.9, 1.2], fleurs: k === 0 || u > 0 }))),
      ouv: [{ f: 'S', u: -3.9, t: 'p' }, ...fen('S', [-1.5, 1.2, 3.9], [1.75]), ...fen('S', [0], [4.75, 7.5]), ...fen('N', [4.3], [4.75, 7.5]), ...fen('E', [-2.6, 0, 2.6], [1.75, 4.75, 7.5]), ...fen('O', [-3.6], [4.75, 7.5])] }, xf - 4.8, zP + 6, pi2, 'residence');
    re.up = -3.9; seuil(re, '#3b3f46'); // (sa porte au sud de la façade : le banc et la corbeille du trottoir sont devant le milieu) atlas.poser(512, 64, FRONTON(NOMS.residence), 3.2, 0.4, xf + 0.13, 2.9, re.porte[1], pi2);
    pot(xf + 0.4, re.porte[1] - 1.2, 0.12, '#8d9196', LAURIER); pot(xf + 0.4, re.porte[1] + 1.2, 0.12, '#8d9196', LAURIER);
    /* -- trois maisons de ville sur la rue des Vendangeurs, leurs remises adossées derrière */
    const Gs = [
      { id: 'ville-ocre', w: 6.6, h: 6.2, ht: 3.5, mur: ENDUITS[1], murT: T.enduit, toit: ARD[0], volets: '#7a4a32', porteC: '#5b3a2a', n: 2, porte: 0, chem: [[-2.7, 0]], luc: [0] },
      { id: 'ville-moellons', w: 7.2, h: 5.9, ht: 3.9, mur: MOELLONS[0], toit: ARD[2], volets: '#5d6f8f', porteC: '#2f4a6b', n: 3, porte: 1, chem: [[3, 0]], couronne: true },
      { id: 'ville-etroite', w: 6.1, h: 8.5, ht: 3.2, et: 2, mur: '#dfd3bf', murT: T.enduit, toit: ARD[1], volets: '#5f8a87', porteC: '#2f5d50', n: 2, porte: 1, chem: [[-2.4, 0]], trois: true, pignon: 'O' },
    ];
    let z0 = zP + 12; V.ville = [];
    Gs.forEach((g, k) => {
      const { w, n } = g, ouv = [...rangee('S', w, n, 1.75, g.porte), ...rangee('S', w, n, 4.65), ...(g.trois ? rangee('S', w, n, 7.3) : []), ...rangee('N', w, 2, 4.65), ...(g.trois ? rangee('N', w, 2, 7.3) : []), ...(g.pignon ? fen(g.pignon, [-1.6, 1.6], [1.75, 4.65, 7.3]) : [])];
      // (u positif vers le nord : la première maison est au nord)
      const q = batir({ ...g, d: 7.2, ouv, bandes: g.trois ? [3.2, 6.0] : [3.2] }, xf - 3.6, z0 + w / 2, pi2, g.id), [px, pz] = q.porte;
      H.G.push(B(0.42, 0.1, 1.4, '#cbbf9f', px + 0.2, 0.17, pz)); H.D.push(B(0.05, 0.26, 0.34, ['#2f5d50', '#2f4a6b', '#8e2a3b'][k], px + 0.04, 1.25, pz - 0.92));
      poubelle(xf + 0.42, z0 + 0.55, pi2, k === 1, 0.12, k === 2); if (k !== 1) pot(xf + 0.34, z0 + w - 0.5, 0.12, '#9a5a3e', k ? LAURIER : BUIS);
      q.trottoir = [XT + 0.9, pz]; V.ville.push(q); z0 += w;
    });
    /* -- la maison d'angle de la place : sa façade à l'ouest sur la rue des Sarments, son pignon du nord sur la place (une
       porte-fenêtre et son banc) */
    const xw = XE + TR, an = batir({ w: 8.5, d: 8.2, h: 6.4, ht: 3.8, mur: TUF, toit: ARD[2], volets: '#9a4a3a', porteC: '#6e2a34', chem: [[-3.6, 0], [3.6, 0]], luc: [-1.9, 1.9], bandes: [3.3], couronne: true,
      ouv: [...rangee('S', 8.5, 3, 1.75, 1), ...rangee('S', 8.5, 3, 4.75), ...fen('O', [-2.2, 2.2], [1.75]), ...fen('O', [-2.2, 0, 2.2], [4.75]), { f: 'O', u: 0, t: 'b', l: 2.2, c: '#6e2a34' }, ...fen('E', [-1.6, 1.6], [4.75])] }, xw + 4.1, zP + 4.25, -pi2, 'angle-place');
    an.up = 0; { const [px, pz] = an.porte; H.G.push(B(0.42, 0.1, 1.4, '#cbbf9f', px - 0.2, 0.17, pz)); H.D.push(B(0.05, 0.26, 0.34, '#6e2a34', px - 0.04, 1.25, pz + 0.92)); an.trottoir = [xw - 0.9, pz]; V.angle = an; }
    pot(xw + 2.2, zP - 0.35, 0.12); pot(xw + 6.0, zP - 0.35, 0.12, '#9a5a3e', LAURIER); poubelle(xw - 0.36, zP + 8.0, -pi2, false, 0.12);
    /* -- la cour des Remises : derrière son mur et sa grille, cinq garages adossés aux maisons, sous un seul toit en appentis */
    const Cq = PLAN_I.cour, gx0 = Cq.x1, gx1 = xf - 7.2, gz0 = 73.6, lg = 3.2, n = 5, gz1 = gz0 + n * lg, zc = (gz0 + gz1) / 2;
    sole(Cq.x0, Cq.z0, Cq.x1, Cq.z1, '#cfc1a0', 0.05, T.gravier, 'gravier'); sole(xw, 80.5, Cq.x0, 85, PAVE, 0.121, T.paves, 'paves'); rect(Cq.x0, Cq.z0, Cq.x1, Cq.z1, '#cfc1a0');
    {
      const G2 = [B(gx1 - gx0, 2.55, gz1 - gz0, '#d9cdb5', (gx0 + gx1) / 2, 1.275, zc), B(gx1 - gx0 + 0.1, 0.5, gz1 - gz0 + 0.1, SOCLE, (gx0 + gx1) / 2, 0.25, zc)], at = new Atelier();
      H.G.push(teinter(G2[0], '#d9cdb5', T.enduit), G2[1], ...plaque4([[gx0 - 0.35, 2.6, gz0 - 0.15], [gx1, 3.35, gz0 - 0.15], [gx1, 3.35, gz1 + 0.15], [gx0 - 0.35, 2.6, gz1 + 0.15]], 0.14, ARD[1], T.ardoise));
      for (const [z, nz] of [[gz0, -1], [gz1, 1]]) at.tri([gx0, 2.55, z], [gx1, 2.55, z], [gx1, 3.25, z], '#d9cdb5', T.enduit, [0, 0, nz]);
      H.G.push(...at.geos()); H.LO.push(B(gx1 - gx0, 2.9, gz1 - gz0, '#d9cdb5', (gx0 + gx1) / 2, 1.45, zc));
      const CP = ['#5d7d8f', '#7a2a24', '#6b7f6a', '#c9c2b0', '#3b3f46'];
      for (let k = 0; k < n; k++) { const z = gz0 + (k + 0.5) * lg; H.G.push(B(0.08, 2.1, 2.5, CP[k], gx0 - 0.03, 1.05, z), B(0.1, 0.16, 2.8, TAILLE, gx0 - 0.04, 2.2, z)); for (const y of [0.55, 1.08, 1.61]) H.D.push(B(0.02, 0.02, 2.5, ANTH, gx0 - 0.075, y, z)); H.D.push(B(0.04, 0.1, 0.04, '#c9ccd1', gx0 - 0.09, 1.0, z + 0.9)); }
      boite(gx0, gz0, gx1, gz1, true); contact.jupe(gx0, gz0, gx1, gz1, 0.8, 0.4, 0.06); plan.push({ t: 'b', x0: gx0, z0: gz0, x1: gx1, z1: gz1 }); sansHerbe(gx0, gz0, gx1, gz1, 0.3);
      lieux.maisons.push({ id: 'remises', x: (gx0 + gx1) / 2, z: zc, y: 0, rot: -pi2, w: gz1 - gz0, d: gx1 - gx0, h: 2.55, x0: gx0, z0: gz0, x1: gx1, z1: gz1, faite: 3.35, quartier: 0, feu: false, etages: 1 });
    }
    // le mur de la rue : deux pans de mur bahut à grille, l'entrée entre deux piliers ; au sud, le mur jusqu'aux remises
    grille(xw, Cq.z0 + 0.3, xw + 0.3, 76.6); mur(xw, 76.6, xw + 0.3, 80.3, 1.9, TUF); grille(xw, 85.2, xw + 0.3, Cq.z1 - 0.3); pilier(xw + 0.15, 80.5, 2.0); pilier(xw + 0.15, 85, 2.0);
    mur(xw, Cq.z1, gx0 + 0.3, Cq.z1 + 0.3, 1.8, MOELLONS[1]); atlas.poser(384, 64, FRONTON(NOMS.cour), 1.9, 0.32, xw - 0.015, 1.35, 78.45, -pi2);
    // dans la cour : deux voitures devant leur porte, l'abri des bacs, des vélos, un réverbère, un érable
    garees.push([27.9, 76.5, 0, '#5c6f8a', 0.05], [27.9, 86.6, PI, '#8d9aa6', 0.05]); V.cour = { voitures: [[27.9, 76.5], [27.9, 86.6]], entree: [xw - 0.9, 82.75], dedans: [25.4, 82.75] };
    { const x = 30.6, z = 71.8; H.G.push(bois(B(2.6, 1.5, 0.08, '#7d6b55', x, 0.8, z - 1.0), '#7d6b55'), bois(B(0.08, 1.5, 1.6, '#7d6b55', x + 1.3, 0.8, z - 0.2), '#7d6b55'), ...plaque4([[x - 1.4, 1.9, z - 1.1], [x + 1.4, 1.9, z - 1.1], [x + 1.4, 1.7, z + 0.7], [x - 1.4, 1.7, z + 0.7]], 0.06, ZINC, T.lisse)); for (const dx of [-1.3, 1.3]) H.D.push(B(0.08, 1.7, 0.08, '#5b4a3a', x + dx, 0.9, z + 0.6)); boite(x - 1.35, z - 1.05, x + 1.35, z - 0.95); boite(x + 1.25, z - 1.0, x + 1.35, z + 0.6);
      poubelle(x - 0.7, z - 0.4, 0, false, 0.05, true); poubelle(x + 0.1, z - 0.4, 0, true, 0.05, true); poubelle(x + 0.9, z - 0.4, 0, false, 0.05, true); V.bacs = [x, z + 1.0]; }
    velo(24.75, 71.4, 0.05, '#2f6f8f'); velo(25.2, 71.5, -0.04, '#c8553d'); boite(24.5, 70.5, 25.5, 72.4, false, 1.0);
    reverbere(24.55, 78.6, 1, 0, 0.05); pot(24.55, 74.2, 0.05, '#8d9196', LAURIER); pot(24.55, 87.2, 0.05, '#8d9196', LAURIER);
    // le coin arrondi du virage : un massif de buis derrière une bordure ; le jardin de la maison étroite
    for (const [x, z, r] of [[26.9, 91.2, 0.6], [27.6, 92.4, 0.45], [25.9, 90.6, 0.45]]) buis(x, z, r);
    mur(CX, Cq.z1 + 0.3, CX + 0.3, ZS - DEMI - TR, 1.7, MOELLONS[1]); mur(CX + 0.3, ZS - DEMI - TR - 0.3, gx1, ZS - DEMI - TR, 1.7, MOELLONS[1]); arbre('fruitier', 31.2, 91.6, 4.2, 1.5);
    repere('cour-remises', NOMS.cour, 'lieu', 26.4, 82.75); repere('residence-echiquier', NOMS.residence, 'lieu', XT + 0.4, re.porte[1]);
    /* -- au sud des places : le mur du fond, trois érables, un banc */
    mur(-1.9, 109.7, XT, 110, 1.8, MOELLONS[1]);
    for (const x of [29.6, 35.6, 41.2]) arbre('erable', x, 108.7, 6.8, 1.9);
    V.bancSud = [38.4, 108.45, PI]; banc(38.4, 108.5, PI); corbeille(33.2, 108.4, 0);
  }

  /* ================================================================ le jardin partagé et le pré des fruitiers */
  function jardin() {
    H = ouvrir(ZONES[1], 0);
    const J = PLAN_I.jardin, xa = 6.6, xb = 8.2, ze = 87.8, xc = J.x1 + 0.1;
    rect(J.x0, J.z0, J.x1, J.z1, '#8fae5e');
    // la ganivelle de châtaignier (on l'enjambe), ouverte au portillon ; le panneau de bois peint
    const gani = (z0, z1) => { for (let z = z0; z <= z1 + 0.01; z += 0.16) H.D.push(bois(B(0.04, 1.0 + ((z * 7) % 1) * 0.08, 0.05, '#8d7c66', xc, 0.5, z), '#8d7c66')); for (const y of [0.3, 0.75]) H.D.push(B(0.02, 0.02, z1 - z0, '#5b5b60', xc, y, (z0 + z1) / 2)); for (let z = z0; z <= z1 + 0.01; z += 2.2) H.G.push(bois(B(0.1, 1.15, 0.1, BOIS, xc, 0.57, z), BOIS)); boite(xc - 0.06, z0, xc + 0.06, z1, false, 1.08); };
    gani(J.z0 + 0.5, ze - 0.7); gani(ze + 0.7, J.z1 - 0.4);
    for (const z of [ze - 0.7, ze + 0.7]) { H.G.push(bois(B(0.14, 1.5, 0.14, BOIS, xc, 0.75, z), BOIS)); boite(xc - 0.1, z - 0.1, xc + 0.1, z + 0.1); }
    { const x = xc + 0.05, z = ze - 1.9; atlas.poser(320, 128, BOIS_PEINT('Le Jardin', 'DES SARMENTS'), 1.3, 0.52, x + 0.06, 1.5, z, PI / 2); const f = atlas.dernier; panneau(x, z, [f], bois(B(0.09, 1.9, 0.09, BOIS, x, 0.95, z - 0.6), BOIS), bois(B(0.09, 1.9, 0.09, BOIS, x, 0.95, z + 0.6), BOIS), bois(B(0.05, 0.6, 1.4, BOIS2, x, 1.5, z), BOIS2)); }
    // les allées de gravier : de l'entrée à l'allée du milieu, qui longe la vigne
    sole(xb, ze - 0.6, xc, ze + 0.6, GRAV, 0.045, T.gravier, 'gravier'); sole(xa, J.z0 + 0.8, xb, J.z1 - 0.8, GRAV, 0.045, T.gravier, 'gravier'); rect(xa, J.z0 + 0.8, xb, J.z1 - 0.8, '#d8cba8');
    // la vigne du jardin (monde.js : COUPE, trois rangs de l'ancienne parcelle) : son écriteau
    { const x = 6.2, z = 85.4; atlas.poser(256, 96, BOIS_PEINT('la vigne', 'DU JARDIN', '#6e1f2e'), 0.8, 0.3, x + 0.04, 0.95, z, PI / 2); H.G.push(bois(B(0.07, 1.15, 0.07, BOIS, x, 0.57, z), BOIS), bois(B(0.04, 0.36, 0.86, BOIS2, x, 0.95, z), BOIS2)); boite(x - 0.06, z - 0.06, x + 0.06, z + 0.06); }
    // à l'est de l'allée : la serre, six planches, l'épouvantail, la cabane, la cuve de pluie, les composteurs, la table
    { const x = 11.2, z = 85.7, w = 3.2, d = 2.2, hs = 1.7, cs = '#a9c9d6';
      H.G.push(teinter(B(w, hs, d, cs, x, hs / 2 + 0.2, z), cs, T.vitre), B(w + 0.1, 0.3, d + 0.1, MOELLONS[1], x, 0.15, z), ...plaque4([[x - w / 2 - 0.1, hs + 0.2, z - d / 2 - 0.1], [x + w / 2 + 0.1, hs + 0.2, z - d / 2 - 0.1], [x + w / 2 + 0.1, hs + 0.95, z], [x - w / 2 - 0.1, hs + 0.95, z]], 0.04, cs, T.vitre), ...plaque4([[x - w / 2 - 0.1, hs + 0.95, z], [x + w / 2 + 0.1, hs + 0.95, z], [x + w / 2 + 0.1, hs + 0.2, z + d / 2 + 0.1], [x - w / 2 - 0.1, hs + 0.2, z + d / 2 + 0.1]], 0.04, cs, T.vitre));
      for (let k = 0; k <= 4; k++) { const xk = x - w / 2 + k * w / 4; H.D.push(B(0.05, hs, 0.05, '#e9ecef', xk, hs / 2 + 0.2, z - d / 2), B(0.05, hs, 0.05, '#e9ecef', xk, hs / 2 + 0.2, z + d / 2)); } H.D.push(B(w + 0.2, 0.06, 0.06, '#e9ecef', x, hs + 0.97, z), B(w, 0.05, 0.05, '#e9ecef', x, hs + 0.2, z - d / 2), B(w, 0.05, 0.05, '#e9ecef', x, hs + 0.2, z + d / 2));
      for (let k = 0; k < 5; k++) H.D.push(feuillage(S(0.2, '#5d7a3a', x - 1.1 + k * 0.55, 0.62, z - 0.5, 1, 0.9, 1), '#5d7a3a'), B(0.3, 0.26, 0.3, '#9a5a3e', x - 1.1 + k * 0.55, 0.42, z - 0.5));
      H.LO.push(B(w, hs + 0.6, d, cs, x, (hs + 0.6) / 2, z)); boite(x - w / 2, z - d / 2, x + w / 2, z + d / 2, true); contact.jupe(x - w / 2, z - d / 2, x + w / 2, z + d / 2, 0.5, 0.3); plan.push({ t: 'b', x0: x - w / 2, z0: z - d / 2, x1: x + w / 2, z1: z + d / 2 }); V.serre = [x, z + d / 2 + 0.7]; }
    V.planches = []; for (let k = 0; k < 6; k++) { const z = 90.4 + k * 2.2; potager(L0, 11.2, -z, 1); V.planches.push([9.1, z]); }
    { const x = 13.3, z = 97.0; H.G.push(bois(B(0.07, 1.9, 0.07, BOIS, x, 0.95, z), BOIS), bois(B(1.3, 0.06, 0.06, BOIS, x, 1.45, z), BOIS), B(0.5, 0.7, 0.2, '#8e2a3b', x, 1.25, z), S(0.17, '#d9c79a', x, 1.82, z), C(0.1, 0.32, 0.2, 8, '#b39a5e', x, 2.02, z)); boite(x - 0.1, z - 0.1, x + 0.1, z + 0.1); }
    abri(L0, 11.6, -105.4, '#6b7f6a'); V.cabane = [11.6, 105.4];
    H.G.push(C(0.42, 0.45, 1.1, 12, '#3f6b8a', 13.4, 0.75, 104.9), C(0.3, 0.3, 0.2, 8, MOELLONS[1], 13.4, 0.1, 104.9)); boite(12.95, 104.45, 13.85, 105.35);
    for (const x of [9.2, 10.4]) { H.G.push(bois(B(1.0, 0.8, 1.0, '#7d6b55', x, 0.4, 108.4), '#7d6b55'), B(0.86, 0.04, 0.86, '#4a3a2a', x, 0.81, 108.4)); boite(x - 0.5, 107.9, x + 0.5, 108.9, false, 0.85); }
    H.G.push(bois(B(1.7, 0.06, 0.8, BOIS_CLAIR, 12.4, 0.78, 108.2), BOIS_CLAIR), bois(B(1.6, 0.05, 0.28, BOIS_CLAIR, 12.4, 0.46, 107.5), BOIS_CLAIR), bois(B(1.6, 0.05, 0.28, BOIS_CLAIR, 12.4, 0.46, 108.9), BOIS_CLAIR)); for (const a of [-0.6, 0.6]) H.D.push(B(0.07, 0.76, 1.5, BOIS, 12.4 + a, 0.38, 108.2)); boite(11.55, 107.4, 13.25, 109.0, false, 0.85);
    V.bancJardin = [7.4, 108.6, PI]; banc(7.4, 108.7, PI);
    for (let k = 0; k < 4; k++) pot(8.55, 89.4 + k * 4.4, 0.045, '#9a5a3e', '#6b7a3a');
    repere('jardin-sarments', NOMS.jardin, 'lieu', xc + 1.0, ze);
    /* -- le pré des Fruitiers, dans le creux du virage : quatre fruitiers, un banc, un sentier */
    for (const [x, z, h] of [[17.2, 101.6, 4.6], [21.6, 105.6, 4.2], [16.4, 106.6, 4.8], [25.4, 107.6, 4.4]]) arbre('fruitier', x, z, h, h * 0.36);
    V.bancPre = [19.2, 108.5, PI]; banc(19.2, 108.6, PI);
    rect(xc, 99, CX, J.z1, '#8fae5e'); repere('pre-fruitiers', NOMS.pre, 'lieu', 20.6, 104);
  }

  /* ================================================================ ceux qui y vivent (habitants.js : un quartier de plus)
     Des prénoms inventés, leurs heures ; les points dégagés des trottoirs, de la place, de la cour, du jardin. */
  function habitants() {
    const h = (a, b = 0) => a * 60 + b, M = id => lieux.maisons.find(m => m.id === id);
    const OUVRES = (js, j) => js >= 1 && js <= 5 && !ferie(j), SEMAINE = js => js !== 0, FIN = js => js === 0 || js === 6, BACS = js => js === 2 || js === 5, MEDIA = (js, j) => js >= 2 && js <= 6 && !ferie(j);
    const LIBRE = (js, j) => js === 0 || js === 3 || js === 6 || vacances(j) || ferie(j);
    const xo = XO - 0.55, xe = XE + 0.55, zn = ZT - DT - 1.0, zp = ZT + DT + 1.1, xv = XT + 1.45, zs = ZS - DEMI - 0.9, zb = ZS + DEMI + 5.9;
    const N = {
      // le trottoir de l'ouest de la rue des Sarments, du nord au sud
      o0: [xo, 19.0], oj: [xo, 87.8], o9: [xo, 88.9],
      // le trottoir de l'est, le passage piéton, la place
      e0: [xe, 19.8], e1: [xe, 30], e2: [xe, 39.6], x0: [xo, 54.2], x1: [xe, 54.2], e3: [xe, 62.5], e5: [xe, 82.75], e6: [xe, 88.6],
      n0: [25.6, zn], md: [33.4, zn], n1: [41.2, zn], nb0: [27.6, zn], nb1: [39.3, zn], re: [31.85, zn],
      p0: [25.6, zp], p3: [31.6, zp], p1: [34, zp], p2: [41.6, zp], pw: [26.6, 54], pc: [31.6, 57.6], pb0: [31.45, 55.4], pb1: [36.55, 55.4], pb2: [34, 58.05], pq: [36.6, 58.0], pa: [39.4, 50.0], ech: [32.2, 52.7],
      // la rue des Vendangeurs : son trottoir de l'ouest (services.js)
      v0: [xv, 50.4], v1: [xv, 60], v5: [xv, 93.6], v6: [xv, 104.6], v7: [xv - 1.1, 106.7], s2: [42.4, zs],
      // la cour des Remises ; le bout de la rue ; les places ; le jardin
      c0: V.cour.dedans, c1: [25.4, 73.0], c2: [25.4, 86.6], cb: V.bacs, s0: [CX + 0.6, zs], s1: [36, zs], xs0: [29.3, zs], xs1: [29.3, zb - 5.2], b0: [29.3, zb], b1: V.bataille, b2: [38.4, zb], bs: [38.4, zb + 0.9],
      j0: [12.6, 87.8], j1: [7.4, 87.8], j2: [7.4, 95.9], j3: [7.4, 104.8], jb: [7.4, 107.9], js: V.serre, jc: [9.6, 105.0], jp: V.planches[2], jq: V.planches[4],
    };
    const A = [['o0', 'x0'], ['x0', 'oj'], ['oj', 'o9'], ['e0', 'e1'], ['e1', 'e2'], ['e3', 'e5'], ['e5', 'e6'], ['x0', 'x1'], ['x1', 'e3'], ['x1', 'p0'],
      ['e2', 'n0'], ['n0', 'nb0'], ['nb0', 're'], ['re', 'md'], ['md', 'nb1'], ['nb1', 'n1'], ['n0', 'p0'], ['md', 'p1'], ['n1', 'p2'], ['p0', 'p3'], ['p3', 'p1'], ['p1', 'p2'], ['p2', 'v0'], ['v0', 'v1'], ['p2', 'pa'],
      ['p3', 'ech'], ['p0', 'pw'], ['pw', 'pc'], ['pc', 'pb0'], ['pc', 'pb2'], ['pb2', 'pq'], ['pq', 'pb1'], ['v1', 'v5'], ['v5', 'v6'], ['v6', 'v7'], ['v7', 'b2'],
      ['e5', 'c0'], ['c0', 'c1'], ['c0', 'c2'], ['c1', 'cb'], ['s0', 'xs0'], ['xs0', 's1'], ['s1', 's2'], ['s2', 'v5'], ['xs0', 'xs1'], ['xs1', 'b0'], ['b0', 'b1'], ['b1', 'b2'], ['b2', 'bs'],
      ['oj', 'j0'], ['j0', 'j1'], ['j1', 'j2'], ['j2', 'j3'], ['j3', 'jb'], ['j0', 'js'], ['j3', 'jc'], ['j2', 'jp'], ['j3', 'jq']];
    // les seuils : chaque maison de l'ouest, les jumelles, la longue (trottoir de l'ouest) ; les autres
    const ligneO = [['o0', 19.0], ['x0', 54.2], ['oj', 87.8]];
    for (const q of [...V.ouest, ...V.jumelles, V.longue]) { const k = 't-' + q.id; N[k] = [xo, q.trottoir[1]]; N['s-' + q.id] = q.id.startsWith('jumelle') ? [XO - TR + 0.45, q.trottoir[1]] : q.seuil; A.push([k, 's-' + q.id]); ligneO.push([k, q.trottoir[1]]); }
    ligneO.sort((a, b) => a[1] - b[1]); for (const e of [['o0', 'x0'], ['x0', 'oj']]) A.splice(A.findIndex(a => a[0] === e[0] && a[1] === e[1]), 1); for (let i = 1; i < ligneO.length; i++) A.push([ligneO[i - 1][0], ligneO[i][0]]);
    const ia = M('imm-angle'), an = V.angle, re = M('residence');
    N.ia = [ia.porte[0], 17.45]; N.ias = ia.seuil; N.ia0 = [xe, 17.45]; A.push(['ia', 'ias'], ['ia', 'ia0'], ['ia0', 'e0']);
    N.an = [xe, an.porte[1]]; N.ans = an.seuil; A.push(['an', 'ans']); A.splice(A.findIndex(a => a[0] === 'e3' && a[1] === 'e5'), 1); A.push(['e3', 'an'], ['an', 'e5']);
    N.rs = [xv, re.porte[1]]; N.rss = re.seuil; A.push(['rs', 'rss']);
    const ligneV = [['v1', 60], ['rs', re.porte[1]], ['v5', 93.6]]; for (const q of V.ville) { const k = 't-' + q.id; N[k] = [xv, q.porte[1]]; N['s-' + q.id] = q.seuil; A.push([k, 's-' + q.id]); ligneV.push([k, q.porte[1]]); }
    ligneV.sort((a, b) => a[1] - b[1]); A.splice(A.findIndex(a => a[0] === 'v1' && a[1] === 'v5'), 1); for (let i = 1; i < ligneV.length; i++) A.push([ligneV[i - 1][0], ligneV[i][0]]);
    const Bc = V.bancs, auto = V.cour.voitures[1];
    N.au = [auto[0] - 1.3, auto[1]]; A.push(['c2', 'au']);
    const gens = [
      // Ludivine, la médiathécaire : elle ouvre, relève la boîte de retour, sort lire sur un banc à la pause
      { id: 'ludivine', chez: 'md', look: [{ femme: true, tenue: 'pull', haut: '#3f6b57', bas: '#3a3f47', chapeau: null, lunettes: true, foulard: '#e0b12a' }, { age: 'adulte', hiver: false }],
        prog: [{ de: h(9, 40), a: h(10, 5), j: MEDIA, ou: 'md', pose: 'balai', cap: 0.4, dire: 'ouvre' }, { de: h(10, 30), a: h(11, 10), j: MEDIA, ou: 'md', pose: 'navette', vers: 're', porte: 'carton', entre: true, dire: 'retours' }, { de: h(12, 30), a: h(13, 30), j: MEDIA, ou: 'md', pose: 'lit', vers: 'nb1', dire: 'pause' }, { de: h(15, 30), a: h(16), j: MEDIA, ou: 'md', pose: 'debout', cap: 0, dire: 'seuil' }] },
      // les joueurs d'échecs : Léandre et Norbert, chacun son banc, de part et d'autre de l'échiquier
      { id: 'leandre', chez: 's-sarment-tuffeau', look: [{ tenue: 'veste', haut: '#4a4f3a', bas: '#3b3b42', chapeau: 'casquette', chapeauC: '#5d4037', barbe: 'moustache' }, { age: 'aine', assis: true }],
        prog: [{ de: h(10), a: h(12), ou: 'pb0', pose: 'assis', banc: Bc[0], dire: 'echecs' }, { de: h(14, 30), a: h(17), ou: 'pb0', pose: 'assis', banc: Bc[0], dire: 'echecs' }] },
      { id: 'norbert', chez: 'rss', look: [{ tenue: 'veste', haut: '#5a4a3a', bas: '#3b3b42', chapeau: 'beret', chapeauC: '#1f2a44', lunettes: true }, { age: 'aine', assis: true }],
        prog: [{ de: h(10, 15), a: h(11, 50), ou: 'pb1', pose: 'assis', banc: Bc[1], dire: 'echecs' }, { de: h(14, 40), a: h(16, 45), ou: 'pb1', pose: 'assis', banc: Bc[1], dire: 'echecs' }] },
      // Ernestine : sa canne, ses livres à rendre, son banc devant la médiathèque
      { id: 'ernestine', chez: 's-sarment-basse', look: [{ femme: true, tenue: 'veste', haut: '#5a4a6a', bas: '#3a3f47', chapeau: 'beret', chapeauC: '#8e2a3b' }, { age: 'aine', canne: true, assis: true }],
        prog: [{ de: h(10, 20), a: h(11, 15), j: MEDIA, ou: 'md', pose: 'dedans', dire: 'livres' }, { de: h(11, 15), a: h(12), ou: 'nb0', pose: 'assis', banc: V.bancMed[0], dire: 'banc' }, { de: h(15), a: h(16, 30), ou: 'nb0', pose: 'assis', banc: V.bancMed[0], dire: 'banc' }] },
      // au jardin partagé : Maxence à ses planches, Bertrande à la serre et au compost
      { id: 'maxence', chez: 's-longue', look: [{ tenue: 'salopette', haut: '#4a5a3a', bas: '#4a5a3a', chaussures: '#2f5d3a', chapeau: 'bonnet', chapeauC: '#8a3a32', barbe: 'courte' }, { age: 'adulte' }],
        prog: [{ de: h(9), a: h(11, 40), ou: 'jp', pose: 'balai', cap: PI / 2, dire: 'jardin' }, { de: h(14), a: h(16, 20), ou: 'jq', pose: 'balai', cap: PI / 2, dire: 'jardin' }, { de: h(16, 30), a: h(17, 10), ou: 'j3', pose: 'cause', avec: 'bertrande', dire: 'cause' }] },
      { id: 'bertrande', chez: 's-jumelle-sud', look: [{ femme: true, tenue: 'veste', matelasse: true, haut: '#6b7f6a', bas: '#3a3f47', chaussures: '#2f5d3a', chapeau: 'bonnet', chapeauC: '#e9e2d2' }, { age: 'adulte' }],
        prog: [{ de: h(10), a: h(11, 20), ou: 'js', pose: 'frotte', cap: PI, dire: 'serre' }, { de: h(15), a: h(16, 20), ou: 'jc', pose: 'navette', vers: 'jp', porte: 'fagot', dire: 'compost' }, { de: h(16, 30), a: h(17, 10), ou: 'jc', pose: 'cause', avec: 'maxence', dire: 'cause' }] },
      // Coralie et ses deux enfants : Timothée lit sur le banc de la médiathèque, Philippine déplace les pièces de l'échiquier
      { id: 'coralie', chez: 's-jumelle-nord', look: [{ femme: true, tenue: 'veste', haut: '#34495e', bas: '#2c3038', chapeau: null, foulard: '#c8553d' }, { age: 'adulte', assis: true }],
        prog: [{ de: h(10, 30), a: h(12), j: LIBRE, ou: 'pb2', pose: 'assis', banc: Bc[2], dire: 'place' }, { de: h(14, 30), a: h(16, 45), j: LIBRE, ou: 'pb2', pose: 'assis', banc: Bc[2], dire: 'place' }, { de: h(8), a: h(8, 30), j: BACS, ou: 't-jumelle-nord', pose: 'debout', cap: PI / 2, dire: 'bacs' }] },
      { id: 'timothee', chez: 's-jumelle-nord', look: [{ tenue: 'veste', matelasse: true, haut: '#2f6f8f', bas: '#2c3038', chapeau: 'bonnet', chapeauC: '#c8202a', lunettes: true }, { age: 10, hiver: false, assis: true }],
        prog: [{ de: h(10, 30), a: h(12), j: LIBRE, ou: 'nb1', pose: 'assis', banc: V.bancMed[1], dire: 'lit' }, { de: h(14, 30), a: h(15, 40), j: LIBRE, ou: 'md', pose: 'dedans', dire: 'lit' }, { de: h(15, 40), a: h(16, 45), j: LIBRE, ou: 'nb1', pose: 'assis', banc: V.bancMed[1], dire: 'lit' }] },
      { id: 'philippine', chez: 's-jumelle-nord', look: [{ femme: true, tenue: 'veste', matelasse: true, haut: '#c8553d', bas: '#34495e', chapeau: 'bonnet', chapeauC: '#e0b12a' }, { age: 7, hiver: false }],
        prog: [{ de: h(10, 30), a: h(12), j: LIBRE, ou: 'ech', pose: 'navette', vers: 'p3', dire: 'pieces' }, { de: h(14, 30), a: h(16, 45), j: LIBRE, ou: 'ech', pose: 'navette', vers: 'p3', dire: 'pieces' }] },
      // Séverine, à la résidence ; Hippolyte et sa voiture, dans la cour des Remises ; le soir, la causette
      { id: 'severine', chez: 'rss', look: [{ femme: true, tenue: 'veste', haut: '#8e3a4a', bas: '#3a3f47', chapeau: null }, { age: 'adulte' }],
        prog: [{ de: h(7, 20), a: h(7, 55), j: BACS, ou: 'rs', pose: 'navette', vers: 't-ville-ocre', porte: 'sac', aller: true, dire: 'bacs' }, { de: h(11), a: h(11, 40), j: MEDIA, ou: 'md', pose: 'dedans', dire: 'livres' }, { de: h(17, 40), a: h(18, 25), j: SEMAINE, ou: 'e5', pose: 'cause', avec: 'hippolyte', dire: 'cause' }] },
      { id: 'hippolyte', chez: 's-ville-moellons', look: [{ tenue: 'salopette', haut: '#34495e', bas: '#34495e', chaussures: '#2a2420', chapeau: 'casquette', chapeauC: '#3b3b42', barbe: 'courte' }, { age: 'adulte', hiver: false }],
        prog: [{ de: h(9, 30), a: h(11, 45), j: FIN, ou: 'au', pose: 'frotte', cap: PI / 2, voiture: auto, dire: 'voiture' }, { de: h(17, 40), a: h(18, 25), j: SEMAINE, ou: 'c0', pose: 'cause', avec: 'severine', dire: 'cause' }] },
      // Ambroise, à la maison du coin : son seuil, son bois ; Joséphine, à l'immeuble d'angle : elle part tôt
      { id: 'ambroise', chez: 's-coin', look: [{ tenue: 'pull', haut: '#7a4a32', bas: '#3b3b42', chapeau: 'feutre', chapeauC: '#3b3b42', barbe: 'longue' }, { age: 'aine' }],
        prog: [{ de: h(8, 15), a: h(9), ou: 't-coin', pose: 'balai', cap: 1.2, dire: 'balai' }, { de: h(11, 30), a: h(11, 50), j: SEMAINE, ou: 'o0', pose: 'debout', cap: PI, dire: 'carrefour' }, { de: h(15, 30), a: h(16, 15), ou: 't-coin', pose: 'debout', cap: PI / 2, dire: 'seuil' }] },
      { id: 'josephine', chez: 'ias', look: [{ femme: true, tenue: 'veste', matelasse: true, haut: '#2f3c55', bas: '#23272e', chapeau: 'bonnet', chapeauC: '#d8a02a' }, { age: 'jeune' }],
        prog: [{ de: h(7, 30), a: h(7, 55), j: OUVRES, ou: 'ia0', pose: 'debout', cap: 0, dire: 'matin' }, { de: h(18), a: h(18, 30), j: OUVRES, ou: 'md', pose: 'dedans', dire: 'soir' }, { de: h(10, 30), a: h(11, 30), j: js => js === 6, ou: 'pa', pose: 'debout', cap: 0.6, dire: 'affiches' }] },
    ];
    const flaneurs = [
      { zone: [xo - 0.25, 22, xo + 0.25, 84], de: h(8, 20), a: h(19) }, { zone: [xe - 0.25, 56, xe + 0.25, 86], de: h(9, 30), a: h(18, 15) }, { zone: [26, zp - 0.3, 41, zp + 0.3], de: h(9), a: h(18, 40) },
      { zone: [26.5, zn - 0.3, 40.5, zn + 0.2], de: h(10), a: h(18, 20), j: MEDIA, oa: { age: 'jeune' } }, { zone: [xv - 0.2, 62, xv + 0.2, 90], de: h(8, 45), a: h(18, 30), oa: { age: 'aine' } },
      { zone: [30, zs - 0.25, 40, zs + 0.25], de: h(10, 15), a: h(17, 30) },
      { zone: [27, 60.2, 35, 60.5], de: h(14, 30), a: h(16, 45), j: LIBRE, allure: 2.1, id: 'gamin', look: { tenue: 'veste', matelasse: true, haut: '#e0b12a', bas: '#34495e', chapeau: 'bonnet', chapeauC: '#2f5d50' }, oa: { age: 8, hiver: false } },
    ];
    lieux.quartier = { nom: 'ilot', x: 22, z: 64, r: 58, loin: 76, N, A, gens, flaneurs,
      oiseaux: { nid: [8.6, 92, 13.6, 102], perches: [[13.3, 1.5, 97.0], [11.2, 2.86, 85.7], [14.3, 1.12, 94], [14.3, 1.12, 100.6], [12.4, 0.82, 108.2], [11.6, 2.5, 105.4]], n: 7 },
      chat: [{ de: h(8, 30), a: h(17), x: 10.4, y: 0.83, z: 108.4, h: 0.6 }] };
  }
}

/* ================================================================ ce qui vit en plus (main.js, juste après les habitants) */
const LOIN_V = 150;
export class VieIlot {
  // c : { scene, camera, lieux (lieux.ilot) }
  constructor(c) {
    this.c = c; const L = this.L = c.lieux, V = L.vie; this.minutes = -1; this.pres = null; this.ouverte = false;
    // les guirlandes de Noël : deux en travers de la place, d'un réverbère à l'autre par les tilleuls ; le sapin ; le fronton
    const G = [], pt = (x, y, z, col, r = 0.045) => { const g = new THREE.OctahedronGeometry(r, 0), n = g.attributes.position.count, k = new THREE.Color(col), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) k.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g.translate(x, y, z); G.push(g); };
    const CO = ['#ffd27a', '#ffdf9a', '#ff8f5a', '#ffd27a', '#9fd0ff'], corde = (a, b, f, n) => { for (let k = 0; k <= n; k++) { const t = k / n; pt(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - f * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t, CO[k % 5]); } };
    corde([26.4, 4.7, 55.4], [40.9, 4.7, 55.4], 0.8, 34); corde([26.4, 4.7, 55.4], [36.2, 4.7, 60.0], 0.6, 24); corde([36.2, 4.7, 60.0], [40.9, 4.7, 55.4], 0.5, 16);
    const [sx, sz, k] = V.sapin; for (let i = 0; i < 34; i++) { const a = i * 2.4, y = 0.75 + i * 0.075, r = (0.9 * (1 - (y - 0.5) / 2.9) + 0.07) * k; pt(sx + Math.cos(a) * r, 0.12 + y * k, sz + Math.sin(a) * r, CO[i % 5], 0.04); } pt(sx, 0.12 + 2.95 * k, sz, '#ffe9a0', 0.14);
    const m = this.guirlandes = new THREE.Mesh(fusion(G), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })); m.name = 'guirlandes de la place de l\'Échiquier'; m.matrixAutoUpdate = false; m.visible = false; c.scene.add(m);
  }

  // c : { minutes, ... } (main.js : VILLAGE_C)
  maj(dt, c) {
    const cam = this.c.camera.position, L = this.L, pres = Math.hypot(cam.x - 30, cam.z - 50) < LOIN_V;
    if (pres !== this.pres) { this.pres = pres; this.minutes = -1; if (!pres) { L.vitres.visible = false; this.guirlandes.visible = false; } }
    if (!pres) return;
    if (Math.floor(c.minutes) !== this.minutes) {
      this.minutes = Math.floor(c.minutes); const h = heureDe(c.minutes), nuit = h > 1000 || h < 480;
      this.ouverte = ouvertLe(c.minutes, 'mediatheque'); L.vitres.visible = this.ouverte; L.matVitres.color.setScalar(nuit ? 1 : 0.7);
      this.guirlandes.visible = h > 1000 || h < 520;
    }
  }
}
