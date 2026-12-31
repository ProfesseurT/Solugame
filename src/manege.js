/* Le manège de la place (Teddy, 27/12/2026 : « un manège sur la place du village qui s'illumine la nuit, et le personnage peut
   faire du manège si il le souhaite ») : un carrousel ancien, inventé, au sud de la fontaine, dans la boucle de la place.
   Fiche : `.claude/rules/manege.md`.
   construireManege(K) (monde.js) : le modèle, ses collisions, son repère ; Manege (main.js) : il tourne, vit et s'illumine,
   le tour du joueur, ses vues, l'orgue. Repère : l'angle a, position (sin a, cos a), le tour va vers a croissant ; une monture
   regarde vers a + π / 2. Rien n'est tiré au sort du monde. */
import * as THREE from 'three';
import { B, C, S, T, UNI, detailler, fusion, deplacer, tournerY, compacter, texturePeinte } from './modeles.js';
import { Atelier, barre, lisser as lisserGeo } from './engins.js';
import { hasard, ouvert, lisse, mix, jourSemaine } from './outils.js';
import { sol, etage } from './relief.js';
import { persoPas, tirerApparence } from './perso.js';
import { Pieton } from './pieton.js';
import { allumeA } from './noel.js';
import { lod } from './lod.js';
import { succes } from './succes.js';
import { MANEGE as TX } from './textes.js';

const TAU = Math.PI * 2;
export const MANEGE = { x: 94.6, z: -37.9, r: 2.72, marche: 3.02, toit: 3.3, y: 0.4, acces: -1.42, kiosque: { x: 90.45, z: -40.6 } };
const M = MANEGE, RM = 2.06, SELLE = 0.99, COURSE = 0.13, YP = 3.16, YC = 3.72; // (RM : où tournent les montures ; SELLE : l'assise au-dessus du plancher ; YP : le plafond ; YC : le haut de la couronne)
const VIT = 0.6, FREIN = 0.16, TOURS = 3, LOIN = 95;
const OR = '#d9a23a', OR2 = '#a9741f', CREME = '#f4e8cf', VIN = '#8c2338', VIN2 = '#6d1829', NUIT = '#23405c', VERT = '#2f5f4c';
const V = T.carrosserie, L0 = T.lisse;
const h1 = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

/* ------------------------------------------------------------ sculpter : un fuseau le long d'une ligne
   P : des stations [y, z, rx, ry, x] ; n côtés, ns anneaux ; l'angle 0 est le dos. o : u0, u1 (la part de la ligne), a0, a1 (la
   part du tour), e(u, a) (l'épaisseur en plus), col : une couleur, ou (u, a, i, j) => couleur. */
const QC = [0, 0, 0, 0, 0], QD = [0, 0, 0, 0, 0];
function ligne(P, u, out) {
  const n = P.length - 1, f = Math.min(Math.max(u, 0), 1) * n, i = Math.min(n - 1, Math.floor(f)), t = f - i;
  const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(n, i + 2)];
  for (let k = 0; k < 5; k++) { const a = p0[k] || 0, b = p1[k] || 0, c = p2[k] || 0, d = p3[k] || 0; out[k] = 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); }
  return out;
}
function surLigne(P, u, a, e = 0) {
  const q = ligne(P, u, QC), y = q[0], z = q[1], rx = Math.max(0.002, q[2]) + e, ry = Math.max(0.002, q[3]) + e, x = q[4];
  const a0 = ligne(P, u - 0.01, QD), y0 = a0[0], z0 = a0[1], b0 = ligne(P, u + 0.01, QD), dy = b0[0] - y0, dz = b0[1] - z0, l = Math.hypot(dy, dz) || 1, ty = dy / l, tz = dz / l;
  return [x + Math.sin(a) * rx, y + tz * Math.cos(a) * ry, z - ty * Math.cos(a) * ry];
}
function fuseau(at, P, col, o = {}) {
  const n = o.n || 10, ns = o.ns || (P.length - 1) * 2, u0 = o.u0 ?? 0, u1 = o.u1 ?? 1, a0 = o.a0 ?? 0, a1 = o.a1 ?? TAU, ty = o.ty ?? V, e = o.e || (() => 0);
  const G = [];
  for (let i = 0; i <= ns; i++) { const u = mix(u0, u1, i / ns), r = []; for (let j = 0; j <= n; j++) { const a = mix(a0, a1, j / n); r.push(surLigne(P, u, a, e(u, a))); } if (a1 - a0 > 6.28) r[n] = r[0]; G.push(r); }
  for (let i = 0; i < ns; i++) for (let j = 0; j < n; j++) {
    const u = mix(u0, u1, (i + 0.5) / ns), a = mix(a0, a1, (j + 0.5) / n), c = ligne(P, u, QC), k = typeof col === 'function' ? col(u, a, i, j) : col;
    const A = G[i][j], Bq = G[i][j + 1], D = G[i + 1][j], E = G[i + 1][j + 1], ext = [(A[0] + E[0]) / 2 - c[4], (A[1] + E[1]) / 2 - c[0], (A[2] + E[2]) / 2 - c[1]];
    at.quad(A, Bq, E, D, k, ty, ext);
  }
  if (a1 - a0 > 6.28 && !o.ouvert) for (const [i, s] of [[0, -1], [ns, 1]]) {
    const c = ligne(P, i ? u1 : u0, QC).slice(), d = ligne(P, (i ? u1 : u0) - s * 0.03, QD), k = typeof col === 'function' ? col(i ? u1 : u0, 0, i ? ns - 1 : 0, 0) : col;
    for (let j = 0; j < n; j++) at.tri([c[4], c[0], c[1]], G[i][j], G[i][j + 1], k, ty, [0, c[0] - d[0], c[1] - d[1]]);
  }
}
// une bande qui fait le tour d'une ligne (sangle, collier, têtière)
const bande = (at, P, u0, u1, col, e = 0.012, o = {}) => fuseau(at, P, col, { n: 12, ns: 1, u0, u1, ouvert: true, e: () => e, ...o });

/* ------------------------------------------------------------ les montures (l'assise du cavalier à l'origine, la tête vers +z) */
const CORPS = [[-0.13, -0.53, 0.03, 0.03], [-0.13, -0.49, 0.12, 0.12], [-0.15, -0.37, 0.18, 0.185], [-0.175, -0.16, 0.168, 0.172], [-0.185, 0.06, 0.172, 0.178], [-0.165, 0.24, 0.18, 0.2], [-0.13, 0.37, 0.15, 0.175], [-0.12, 0.45, 0.07, 0.09]];
const COU = [[-0.13, 0.25, 0.14, 0.2], [0.05, 0.385, 0.115, 0.17], [0.21, 0.47, 0.088, 0.135], [0.35, 0.525, 0.07, 0.112], [0.47, 0.57, 0.06, 0.09]];
const TETE = [[0.5, 0.52, 0.045, 0.05], [0.505, 0.58, 0.07, 0.092], [0.465, 0.675, 0.068, 0.092], [0.4, 0.765, 0.052, 0.07], [0.345, 0.84, 0.046, 0.056], [0.305, 0.885, 0.044, 0.05], [0.285, 0.91, 0.02, 0.026]];
const patte = (x, p) => p.map(([y, z, r, r2, dx]) => [y, z, r, r2 || r, x + (dx || 0)]);
const PATTES = [
  patte(0.115, [[-0.2, 0.25, 0.07, 0.1], [-0.33, 0.35, 0.052, 0.07], [-0.4, 0.49, 0.036, 0.042], [-0.53, 0.5, 0.027, 0.03], [-0.66, 0.44, 0.032, 0.036]]),
  patte(-0.115, [[-0.2, 0.25, 0.07, 0.1], [-0.34, 0.39, 0.05, 0.065], [-0.43, 0.54, 0.035, 0.04], [-0.55, 0.65, 0.026, 0.03], [-0.65, 0.7, 0.032, 0.036]]),
  patte(0.115, [[-0.17, -0.34, 0.08, 0.14], [-0.33, -0.33, 0.062, 0.085], [-0.45, -0.47, 0.038, 0.048], [-0.59, -0.55, 0.027, 0.032], [-0.71, -0.66, 0.032, 0.036]]),
  patte(-0.115, [[-0.17, -0.34, 0.08, 0.14], [-0.34, -0.27, 0.062, 0.085], [-0.48, -0.37, 0.038, 0.048], [-0.62, -0.4, 0.027, 0.032], [-0.74, -0.5, 0.032, 0.036]]),
];
const QUEUE = [[-0.09, -0.48, 0.035, 0.035], [-0.03, -0.6, 0.06, 0.055], [-0.16, -0.71, 0.075, 0.07], [-0.34, -0.74, 0.07, 0.06], [-0.5, -0.69, 0.045, 0.04], [-0.6, -0.61, 0.008, 0.008]];

// la barre torsadée en laiton, du plancher au plafond
function torsade(at, z, r, y0, y1) {
  const n = 8, ns = Math.round((y1 - y0) / 0.135), p = (i, j) => { const a = j / n * TAU + i * 0.5; return [Math.sin(a) * r, y0 + (y1 - y0) * i / ns, z + Math.cos(a) * r]; };
  for (let i = 0; i < ns; i++) for (let j = 0; j < n; j++) { const a = p(i, j), b = p(i, j + 1), c = p(i + 1, j + 1), d = p(i + 1, j); at.quad(a, b, c, d, j % 4 < 2 ? '#e9bd5b' : '#a8772a', V, [a[0] + c[0], 0, a[2] + c[2] - 2 * z]); }
}
// le tapis, la selle, la sangle, les étriers sur un corps
function selle(at, P, uz, o) {
  const [u0, u1] = uz, um = (u0 + u1) / 2, bord = 0.13;
  fuseau(at, P, (u, a) => { const b = Math.min((u - u0) / (u1 - u0), (u1 - u) / (u1 - u0)) < 0.09 || Math.abs(a) > o.phi * 0.86; return b ? OR : o.tapis; }, { n: 16, ns: 12, u0, u1, a0: -o.phi, a1: o.phi, e: (u, a) => 0.014 * Math.min(1, Math.min(u - u0, u1 - u) / (u1 - u0) * 30, (o.phi - Math.abs(a)) * 14) + 0.002 });
  // (le siège : creux au milieu, le troussequin derrière, le pommeau devant)
  const s0 = mix(u0, u1, 0.12), s1 = mix(u0, u1, 0.9);
  fuseau(at, P, (u, a) => (Math.abs(a) > 0.86 ? o.cuir2 : o.cuir), { n: 12, ns: 9, u0: s0, u1: s1, a0: -1.02, a1: 1.02, e: (u, a) => { const t = (u - s0) / (s1 - s0), b = Math.min(1, Math.min(t, 1 - t) * 9, (1.02 - Math.abs(a)) * 7); return 0.012 + b * (0.022 + 0.075 * Math.max(0, 0.32 - t) / 0.32 + 0.06 * Math.max(0, t - 0.78) / 0.22); } });
  bande(at, P, um - 0.018, um + 0.018, o.cuir2, 0.019);
  for (const s of [-1, 1]) {
    const q = surLigne(P, um + 0.03, s * 1.35, 0.03);
    barre(at, q, [s * 0.215, -0.42, q[2] + 0.02], 0.008, o.cuir2, V);
    for (const [a, b] of [[[-0.045, 0], [0.045, 0]], [[-0.045, 0], [0, 0.085]], [[0.045, 0], [0, 0.085]]]) barre(at, [s * 0.215, -0.5 + a[1], q[2] + 0.02 + a[0]], [s * 0.215, -0.5 + b[1], q[2] + 0.02 + b[0]], 0.008, OR, V);
  }
}
const pastille = (L, x, y, z, r, c, c2) => { L.push(S(r, c, x, y, z, 0.45, 1, 1, 1), S(r * 0.5, c2, x + Math.sign(x) * r * 0.36, y, z, 0.5, 1, 1, 0)); };

function cheval(R, graine) {
  const at = new Atelier(), L = [], rb = R.robe, som = R.sombre;
  const tache = (u, a, i, j) => { const k = h1(i * 13.7 + j * 71.3 + graine); return R.pommele ? (Math.cos(a) > -0.2 && k > 0.62 ? R.pommele : k > 0.3 ? rb : som) : R.pie ? (Math.sin(u * 9 + graine) + Math.cos(a * 2 + u * 5) > 0.55 ? R.pie : rb) : Math.cos(a) < -0.45 ? som : rb; };
  fuseau(at, CORPS, tache, { n: 16, ns: 16 });
  fuseau(at, COU, (u, a, i, j) => (u > 0.95 ? rb : R.pie && u < 0.4 ? R.pie : tache(u, a, i + 40, j)), { n: 14, ns: 9 });
  fuseau(at, TETE, (u, a) => (R.liste && Math.abs(a > Math.PI ? a - TAU : a) < 0.5 && u > 0.2 && u < 0.86 ? '#f6efe2' : u > 0.84 ? R.nez : rb), { n: 14, ns: 14 });
  for (const P of PATTES) fuseau(at, P, u => (u > 0.68 ? R.bas : rb), { n: 9, ns: 10 });
  for (const P of PATTES) { const q = P[4], p = P[3], dy = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dy, dz), f = [[q[0] - dy / l * 0.012, q[1] - dz / l * 0.012, 0.036, 0.04, q[4]], [q[0] + dy / l * 0.055, q[1] + dz / l * 0.055, 0.047, 0.055, q[4]]]; fuseau(at, f, OR, { n: 9, ns: 1 }); }
  // la crinière : des mèches qui retombent d'un côté, la dernière en toupet sur le front
  for (let k = 0; k < 9; k++) {
    const u = 0.12 + k * 0.105, q = surLigne(COU, u, 0, -0.012), s = R.cote, w = 0.1 + 0.02 * h1(k + graine), lg = 0.24 - 0.012 * k + 0.05 * h1(k * 3 + graine);
    fuseau(at, [[q[1] - 0.02, q[2] + 0.03, 0.02, 0.05, s * 0.005], [q[1] + 0.035, q[2] - 0.02, 0.03, 0.062, s * 0.035], [q[1] - lg * 0.4, q[2] - 0.045, 0.026, 0.055, s * (w + 0.015)], [q[1] - lg * 0.8, q[2] - 0.02, 0.02, 0.04, s * (w + 0.045)], [q[1] - lg, q[2] + 0.02, 0.004, 0.006, s * (w + 0.05)]], k % 2 ? R.crin2 : R.crin, { n: 6, ns: 6 });
  }
  fuseau(at, [[0.55, 0.53, 0.03, 0.02], [0.6, 0.6, 0.045, 0.03], [0.53, 0.68, 0.035, 0.022], [0.45, 0.735, 0.006, 0.006]], R.crin, { n: 7, ns: 7 });
  fuseau(at, QUEUE, (u, a, i, j) => (j % 3 === 0 ? R.crin2 : R.crin), { n: 9, ns: 12 });
  for (const s of [-1, 1]) {
    fuseau(at, [[0.55, 0.545, 0.022, 0.018, s * 0.045], [0.62, 0.555, 0.026, 0.02, s * 0.055], [0.69, 0.57, 0.004, 0.004, s * 0.055]], rb, { n: 6, ns: 4 });
    L.push(S(0.021, '#f6efe2', s * 0.066, 0.485, 0.665, 0.6, 1, 1.15, 1), S(0.015, '#20140e', s * 0.075, 0.485, 0.671, 0.6, 1, 1, 1), S(0.012, '#3a1c18', s * 0.034, 0.32, 0.882, 0.6, 1, 1, 0));
    pastille(L, s * 0.078, 0.44, 0.655, 0.024, R.cocarde, OR);
    barre(at, [s * 0.05, 0.335, 0.83], [s * 0.075, 0.16, 0.22], 0.0075, R.cuir2, V); // les rênes, jusqu'à la barre
  }
  // le harnais : têtière, muserolle, collier de poitrail et ses pampilles, la croupière et sa cocarde
  bande(at, TETE, 0.66, 0.71, R.cuir, 0.007); bande(at, TETE, 0.24, 0.285, R.cuir, 0.008); bande(at, TETE, 0.255, 0.27, OR, 0.012);
  bande(at, COU, 0.13, 0.25, R.tapis, 0.013); bande(at, COU, 0.12, 0.135, OR, 0.018); bande(at, COU, 0.245, 0.26, OR, 0.018);
  for (let k = -2; k <= 2; k++) { const q = surLigne(COU, 0.2, Math.PI + k * 0.5, 0.03); L.push(S(0.02, OR, q[0], q[1] - 0.012, q[2], 1, 1, 1, 0)); }
  bande(at, CORPS, 0.18, 0.205, R.cuir, 0.012);
  for (const s of [-1, 1]) { const q = surLigne(CORPS, 0.2, s * 1.25, 0.018); pastille(L, q[0], q[1], q[2], 0.042, R.cocarde, OR); const c = surLigne(COU, 0.19, s * 1.5, 0.022); pastille(L, c[0], c[1], c[2], 0.04, R.cocarde, OR); }
  selle(at, CORPS, [0.3, 0.7], { phi: 1.72, tapis: R.tapis, cuir: R.cuir, cuir2: R.cuir2 });
  torsade(at, 0.2, 0.024, -SELLE - 0.25, YP - M.y - SELLE + 0.2);
  L.push(C(0.036, 0.036, 0.03, 8, OR, 0, 0.06, 0.2, 'y', 0, 1));
  return [...at.geos(), ...L];
}
const CUIRS = { cuir: '#7a2f22', cuir2: '#4e1d16' };
const ROBES = [
  { robe: '#dfe0df', sombre: '#c3c7ca', pommele: '#f5f3ee', bas: '#8b9198', nez: '#a89a98', crin: '#f8f4ea', crin2: '#d5d3cc', tapis: VIN, cocarde: '#c23a4c', cote: 1, ...CUIRS },
  { robe: '#a65a2c', sombre: '#874520', bas: '#f1e7d6', nez: '#6d3a22', liste: true, crin: '#f0cf8c', crin2: '#d6a95c', tapis: NUIT, cocarde: '#3b6f9c', cote: -1, ...CUIRS },
  { robe: '#2c2a30', sombre: '#1e1c22', bas: '#eee6d8', nez: '#4a4348', liste: true, crin: '#c9c3bb', crin2: '#97928e', tapis: '#b9862c', cocarde: VIN, cuir: '#a33241', cuir2: '#6d1829', cote: 1 },
  { robe: '#efd9ab', sombre: '#dcbf88', bas: '#c69a5c', nez: '#b98d6b', crin: '#fbf5e6', crin2: '#e8d9b6', tapis: VERT, cocarde: '#4c8a6c', cote: -1, ...CUIRS },
  { robe: '#6b3a22', sombre: '#4f2917', bas: '#241612', nez: '#3a201a', crin: '#2a1812', crin2: '#46281b', tapis: '#c9b27a', cocarde: NUIT, cote: 1, cuir: '#2f4f73', cuir2: '#1c3048' },
  { robe: '#f3ece0', sombre: '#e2d8c8', pie: '#8d4a2b', bas: '#f3ece0', nez: '#c79a8a', crin: '#8d4a2b', crin2: '#6d3620', tapis: '#5b3f78', cocarde: '#8b69ad', cote: -1, ...CUIRS },
];

// le sanglier : bas sur pattes, l'échine hérissée, les défenses
function sanglier() {
  const at = new Atelier(), L = [], P = [[-0.14, -0.5, 0.05, 0.05], [-0.15, -0.44, 0.15, 0.15], [-0.18, -0.26, 0.195, 0.19], [-0.19, 0, 0.2, 0.2], [-0.16, 0.24, 0.2, 0.235], [-0.17, 0.42, 0.165, 0.19], [-0.22, 0.58, 0.115, 0.125], [-0.27, 0.72, 0.075, 0.08], [-0.29, 0.82, 0.062, 0.062], [-0.29, 0.845, 0.055, 0.055]];
  const D = '#4a352a', D2 = '#5f4636', CL = '#8b6a4e';
  fuseau(at, P, (u, a, i, j) => (u > 0.97 ? '#c98f83' : Math.cos(a) < -0.5 ? CL : h1(i * 7 + j * 31) > 0.6 ? D2 : D), { n: 16, ns: 22 });
  for (let k = 0; k < 13; k++) { const u = 0.1 + k * 0.05; if (u > 0.28 && u < 0.6) continue; const q = surLigne(P, u, 0, -0.01), h = 0.09 + 0.05 * Math.sin(k); fuseau(at, [[q[1], q[2] + 0.035, 0.022, 0.03], [q[1] + h * 0.6, q[2] - 0.01, 0.016, 0.022], [q[1] + h, q[2] - 0.06, 0.003, 0.004]], k % 2 ? '#2a1d17' : '#38281f', { n: 6, ns: 3 }); }
  for (const [x, z, dz] of [[0.12, 0.28, 0.12], [-0.12, 0.28, 0.24], [0.12, -0.3, -0.1], [-0.12, -0.3, -0.2]]) {
    fuseau(at, patte(x, [[-0.24, z, 0.075, 0.11], [-0.38, z + dz * 0.4, 0.05, 0.06], [-0.52, z + dz * 0.8, 0.032, 0.036], [-0.61, z + dz, 0.034, 0.038]]), D, { n: 9, ns: 6 });
    fuseau(at, [[-0.605, z + dz, 0.036, 0.042, x], [-0.665, z + dz * 1.08, 0.044, 0.052, x]], OR, { n: 9, ns: 1 });
  }
  for (const s of [-1, 1]) {
    fuseau(at, [[-0.02, 0.47, 0.035, 0.025, s * 0.1], [0.08, 0.46, 0.05, 0.025, s * 0.135], [0.17, 0.42, 0.004, 0.004, s * 0.14]], D2, { n: 7, ns: 4 });
    fuseau(at, [[-0.31, 0.7, 0.014, 0.014, s * 0.06], [-0.27, 0.735, 0.013, 0.013, s * 0.1], [-0.2, 0.72, 0.003, 0.003, s * 0.105]], '#f6eedb', { n: 6, ns: 4 });
    L.push(S(0.018, '#f6efe2', s * 0.108, -0.14, 0.575, 0.6, 1, 1, 1), S(0.013, '#1c120d', s * 0.117, -0.14, 0.581, 0.6, 1, 1, 0), S(0.013, '#5c2f2a', s * 0.024, -0.285, 0.858, 1, 1.2, 0.5, 0));
    const q = surLigne(P, 0.47, s * 1.4, 0.02); pastille(L, q[0], q[1], q[2], 0.04, '#c23a4c', OR);
  }
  fuseau(at, [[-0.12, -0.49, 0.014, 0.014], [-0.06, -0.56, 0.012, 0.012], [-0.12, -0.6, 0.012, 0.012], [-0.17, -0.57, 0.016, 0.016]], D, { n: 6, ns: 6 });
  bande(at, P, 0.46, 0.5, VIN, 0.014); bande(at, P, 0.455, 0.462, OR, 0.018); bande(at, P, 0.5, 0.507, OR, 0.018);
  selle(at, P, [0.2, 0.42], { phi: 1.6, tapis: VIN, cuir: '#c08a3a', cuir2: '#7a4f1c' });
  torsade(at, 0.2, 0.024, -SELLE - 0.25, YP - M.y - SELLE + 0.2);
  return [...at.geos(), ...L];
}
// la carpe de Loire : ses écailles, ses nageoires en éventail, la queue relevée
function carpe() {
  const at = new Atelier(), L = [], P = [[-0.02, -0.66, 0.02, 0.06], [-0.06, -0.55, 0.045, 0.08], [-0.13, -0.38, 0.11, 0.14], [-0.19, -0.14, 0.17, 0.195], [-0.19, 0.12, 0.18, 0.205], [-0.16, 0.36, 0.155, 0.175], [-0.12, 0.54, 0.115, 0.125], [-0.085, 0.66, 0.07, 0.075], [-0.07, 0.7, 0.05, 0.05]];
  const E1 = '#d9772c', E2 = '#ee9a3f', VT = '#f6e2b4', NA = '#c2452c', NA2 = '#e0763a';
  fuseau(at, P, (u, a, i, j) => (u > 0.74 ? (Math.cos(a) < -0.3 ? VT : '#c8652a') : Math.cos(a) < -0.55 ? VT : (i + j) % 2 ? E1 : E2), { n: 18, ns: 26 });
  bande(at, P, 0.735, 0.75, OR, 0.012);
  // une nageoire : un éventail de rayons entre deux courbes (deux faces écartées d'un rien)
  const nage = (o, d, l, n, x = 0, dx = 0) => { for (let k = 0; k < n; k++) { const p = t => { const a = mix(d[0], d[1], t), r = l * (0.82 + 0.18 * Math.cos(t * n * TAU)); return [x + dx * r, o[0] + Math.sin(a) * r, o[1] + Math.cos(a) * r]; }, a = p(k / n), b = p((k + 1) / n), m = [x + dx * l * 1.04, (a[1] + b[1]) / 2 + (((a[1] + b[1]) / 2) - o[0]) * 0.12, (a[2] + b[2]) / 2 + (((a[2] + b[2]) / 2) - o[1]) * 0.12], c = [x, o[0], o[1]], g = (q, s) => [q[0] + s * 0.012, q[1], q[2]]; for (const s of [-1, 1]) { const co = k % 2 ? NA : NA2; at.tri(g(c, s), g(a, s), g(m, s), co, V, [s, 0, 0]); at.tri(g(c, s), g(m, s), g(b, s), co, V, [s, 0, 0]); } at.quad(g(a, -1), g(a, 1), g(m, 1), g(m, -1), OR, V, [0, m[1] - o[0], m[2] - o[1]]); at.quad(g(m, -1), g(m, 1), g(b, 1), g(b, -1), OR, V, [0, m[1] - o[0], m[2] - o[1]]); } };
  nage([-0.03, -0.58], [1.75, 4.1], 0.36, 9); nage([-0.02, -0.3], [1.5, 2.9], 0.17, 5); nage([-0.3, -0.28], [3.7, 4.9], 0.17, 4);
  nage([-0.02, 0.36], [1.2, 2.5], 0.15, 5);
  for (const s of [-1, 1]) {
    nage([-0.26, 0.3], [3.4, 4.6], 0.24, 5, s * 0.14, s * 0.45);
    L.push(S(0.034, '#f8f0dc', s * 0.105, -0.08, 0.55, 0.5, 1, 1, 1), S(0.02, '#1c120d', s * 0.12, -0.08, 0.557, 0.5, 1, 1, 1));
    fuseau(at, [[-0.12, 0.68, 0.01, 0.01, s * 0.04], [-0.18, 0.72, 0.008, 0.008, s * 0.065], [-0.23, 0.7, 0.003, 0.003, s * 0.07]], NA2, { n: 5, ns: 3 });
  }
  fuseau(at, [[-0.045, 0.69, 0.05, 0.022], [-0.05, 0.735, 0.044, 0.02]], NA, { n: 10, ns: 1 }); fuseau(at, [[-0.1, 0.68, 0.046, 0.02], [-0.108, 0.715, 0.038, 0.018]], NA, { n: 10, ns: 1 });
  selle(at, P, [0.33, 0.6], { phi: 1.5, tapis: NUIT, cuir: '#c08a3a', cuir2: '#7a4f1c' });
  torsade(at, 0.2, 0.024, -SELLE - 0.25, YP - M.y - SELLE + 0.2);
  return [...at.geos(), ...L];
}
// la barrique-carrosse : une barrique couchée, ouverte, un banc dedans, sur deux berceaux dorés (posée sur le plancher)
function carrosse() {
  const at = new Atelier(), L = [], P = [[0.6, -0.68, 0.4, 0.4], [0.6, -0.34, 0.465, 0.465], [0.6, 0, 0.485, 0.485], [0.6, 0.34, 0.465, 0.465], [0.6, 0.66, 0.4, 0.4]], n = 22, a0 = 1.28, a1 = TAU - 1.28;
  const chene = ['#a8713d', '#94602f', '#b57f49', '#8a5a2c'];
  fuseau(at, P, (u, a, i, j) => chene[(j * 5 + 1) % 4], { n, ns: 10, a0, a1 });
  // (le dedans : la même coque, retournée, plus sombre)
  for (let i = 0; i < 8; i++) for (let j = 0; j < n; j++) { const u = i / 8, v = (i + 1) / 8, a = mix(a0, a1, j / n), b = mix(a0, a1, (j + 1) / n), q = [surLigne(P, u, a, -0.035), surLigne(P, u, b, -0.035), surLigne(P, v, b, -0.035), surLigne(P, v, a, -0.035)]; at.quad(...q, '#6b4324', V, [-(q[0][0] + q[2][0]), 1.2 - q[0][1] - q[2][1], 0]); }
  for (const a of [a0, a1]) for (let i = 0; i < 8; i++) { const u = i / 8, v = (i + 1) / 8; at.quad(surLigne(P, u, a, 0.012), surLigne(P, v, a, 0.012), surLigne(P, v, a, -0.045), surLigne(P, u, a, -0.045), OR, V, [0, 1, 0]); }
  for (const [u0, u1] of [[0.02, 0.07], [0.2, 0.25], [0.75, 0.8], [0.93, 0.98]]) fuseau(at, P, OR, { n, ns: 1, u0, u1, a0, a1, ouvert: true, e: () => 0.012 });
  // les deux fonds : celui de derrière monte en dossier arrondi, l'autre s'arrête à mi-hauteur
  for (const [z, s, top] of [[-0.66, -1, 1.15], [0.64, 1, 0.78]]) for (let j = 0; j < 20; j++) {
    const p = k => { const a = k / 20 * TAU, y = 0.6 + Math.cos(a) * 0.4; return [Math.sin(a) * 0.4, y > 0.6 ? 0.6 + (top - 0.6) * Math.cos(a) : y, z]; }, a = p(j), b = p(j + 1), c = [0, 0.6, z], d = q => [q[0], q[1], q[2] - s * 0.04];
    at.tri(c, a, b, j % 2 ? VIN : VIN2, V, [0, 0, s]); at.tri(d(c), d(a), d(b), '#7c5130', V, [0, 0, -s]); at.quad(a, b, d(b), d(a), OR, V, [a[0], a[1] - 0.6, 0]);
  }
  // une grappe dorée sur chaque fond
  for (const [z, y] of [[-0.675, 0.78], [0.655, 0.62]]) { for (let r = 0, k = 0; r < 4; r++) for (let i = 0; i <= 3 - r; i++, k++) L.push(S(0.042, k % 2 ? OR : '#e9bd5b', (i - (3 - r) / 2) * 0.072, y - r * 0.062, z, 1, 1, 0.6, 1)); L.push(S(0.05, VERT, 0.05, y + 0.06, z, 1.3, 0.8, 0.4, 0), S(0.05, VERT, -0.06, y + 0.07, z, 1.2, 0.8, 0.4, 0)); }
  L.push(B(0.74, 0.08, 0.36, VIN, 0, 0.47, -0.3), B(0.78, 0.05, 0.4, OR2, 0, 0.42, -0.3), B(0.66, 0.3, 0.07, VIN, 0, 0.68, -0.56), B(0.5, 0.04, 1.1, '#7c5130', 0, 0.27, 0));
  for (const z of [-0.4, 0.4]) { L.push(B(0.7, 0.1, 0.09, OR, 0, 0.09, z), B(0.95, 0.05, 0.12, OR2, 0, 0.03, z)); for (const s of [-1, 1]) L.push(S(0.06, OR, s * 0.42, 0.13, z, 1, 1, 0.8, 1)); }
  return [...at.geos(), ...L];
}

/* ------------------------------------------------------------ les panneaux peints (une seule petite image, dessinée en code)
   768 x 960 : quatre panneaux debout pour le mât (192 x 384), puis six cartouches couchés pour la couronne (384 x 192). */
const CASES = { mat: k => [k * 192, 0, 192, 384], cour: k => [(k % 2) * 384, 384 + (k >> 1) * 192, 384, 192] };
function peindre(c, W, H) {
  const r = hasard(1906), deg = (y, h, L) => { const g = c.createLinearGradient(0, y, 0, y + h); L.forEach((k, i) => g.addColorStop(i / (L.length - 1), k)); return g; };
  const poly = (P, f) => { c.fillStyle = f; c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fill(); };
  const ellipse = (x, y, a, b, f) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); };
  const colline = (x, y, w, h, a, f, ph) => { const P = [[x, y + h]]; for (let i = 0; i <= 24; i++) P.push([x + w * i / 24, y + a * Math.sin(i * 0.26 + ph) + a * 0.4 * Math.sin(i * 0.6 + ph * 2)]); P.push([x + w, y + h]); poly(P, f); };
  const nuages = (x, y, w, n) => { for (let i = 0; i < n; i++) { const u = x + w * (0.1 + 0.8 * r()), v = y + 26 * r(), s = 7 + 7 * r(); for (let k = -2; k <= 2; k++) ellipse(u + k * s * 0.9, v - (2 - Math.abs(k)) * s * 0.25, s, s * 0.5, 'rgba(255,248,232,0.75)'); } };
  const ballon = (x, y, s, a, b) => { c.save(); c.translate(x, y); ellipse(0, 0, s, s * 1.08, a); for (const k of [0.66, 0.24]) { c.strokeStyle = b; c.lineWidth = s * 0.17; c.beginPath(); c.ellipse(0, 0, s * k, s * 1.05, 0, 0, TAU); c.stroke(); } poly([[-s * 0.7, s * 0.75], [s * 0.7, s * 0.75], [s * 0.2, s * 1.55], [-s * 0.2, s * 1.55]], a); c.strokeStyle = '#5a3a22'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-s * 0.2, s * 1.5); c.lineTo(-s * 0.17, s * 1.9); c.moveTo(s * 0.2, s * 1.5); c.lineTo(s * 0.17, s * 1.9); c.stroke(); c.fillStyle = '#8a5a2c'; c.fillRect(-s * 0.2, s * 1.88, s * 0.4, s * 0.28); c.restore(); };
  const tour = (x, y, w, h) => { c.fillStyle = '#f3e6c8'; c.fillRect(x - w / 2, y - h, w, h); c.fillStyle = 'rgba(120,96,70,0.35)'; c.fillRect(x + w * 0.12, y - h, w * 0.38, h); poly([[x - w * 0.62, y - h], [x + w * 0.62, y - h], [x, y - h - w * 1.35]], '#4d5a70'); c.fillStyle = '#4b3a30'; for (let k = 0; k < 2; k++) c.fillRect(x - w * 0.12, y - h * (0.8 - k * 0.38), w * 0.24, h * 0.14); };
  const chateau = (x, y, s) => { c.fillStyle = '#ead9b6'; c.fillRect(x - s, y - s * 0.75, s * 2, s * 0.75); poly([[x - s * 1.02, y - s * 0.75], [x + s * 1.02, y - s * 0.75], [x + s * 0.8, y - s * 1.2], [x - s * 0.8, y - s * 1.2]], '#5a677c'); c.fillStyle = '#4b3a30'; for (let k = -2; k <= 2; k++) c.fillRect(x + k * s * 0.3 - s * 0.05, y - s * 0.52, s * 0.1, s * 0.2); for (const [d, w, h] of [[-1, 0.42, 1.15], [1, 0.42, 1.15], [-0.36, 0.3, 1.45], [0.36, 0.3, 1.45]]) tour(x + d * s, y, w * s, h * s); };
  const vigne = (x, y, w, h, vx) => { c.fillStyle = '#8fa24a'; c.fillRect(x, y, w, h); for (let k = -9; k <= 9; k++) { const b = vx + k * w * 0.17, d = w * 0.016; poly([[vx + k * 5, y], [vx + k * 5 + 1.5, y], [b + d * 3.4, y + h], [b - d * 3.4, y + h]], k % 2 ? '#4f7034' : '#61823b'); } };
  const loire = (x, y, w, h) => { c.fillStyle = deg(y, h, ['#9cc3cf', '#4f86a4']); c.fillRect(x, y, w, h); for (let k = 0; k < 26; k++) { c.fillStyle = `rgba(255,250,232,${0.2 + 0.4 * r()})`; c.fillRect(x + w * r(), y + h * r(), 10 + 24 * r(), 1.6); } ellipse(x + w * 0.2, y + h * 0.42, w * 0.2, h * 0.07, '#e6cf96'); ellipse(x + w * 0.86, y + h * 0.22, w * 0.18, h * 0.05, '#e6cf96'); };
  const gabare = (x, y, s) => { poly([[x - s, y - s * 0.1], [x + s, y - s * 0.16], [x + s * 0.8, y + s * 0.18], [x - s * 0.8, y + s * 0.18]], '#4a2f20'); c.fillStyle = '#4a2f20'; c.fillRect(x - s * 0.03, y - s * 1.75, s * 0.07, s * 1.7); poly([[x - s * 0.62, y - s * 1.6], [x + s * 0.62, y - s * 1.6], [x + s * 0.72, y - s * 0.42], [x, y - s * 0.3], [x - s * 0.72, y - s * 0.42]], '#f7ecd2'); c.fillStyle = 'rgba(140,35,56,0.8)'; c.fillRect(x - s * 0.66, y - s * 1.06, s * 1.32, s * 0.12); };
  const scene = (k, x, y, w, h) => {
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.fillStyle = deg(y, h * 0.6, [['#5f9cc4', '#a9cfdb', '#f7e3b8'], ['#e59a63', '#f3c58a', '#fbe8bf'], ['#74abd0', '#c2dfe2', '#f8ecca'], ['#7f9fcb', '#d7c6d3', '#fbdcb2']][k]); c.fillRect(x, y, w, h);
    nuages(x, y + h * 0.1, w, k === 1 ? 2 : 4);
    const q = y + h * 0.55, s = Math.min(w, h);
    if (k === 0) { colline(x, q - 6, w, h, 9, '#7f9a72', 0.4); chateau(x + w * 0.72, q - 4, s * 0.13); loire(x, q + 6, w, h * 0.45); gabare(x + w * 0.36, y + h * 0.76, s * 0.22); }
    if (k === 1) { ellipse(x + w * 0.24, y + h * 0.36, s * 0.09, s * 0.09, '#fff3cf'); colline(x, q - 14, w, h, 12, '#9a8f5a', 1.4); vigne(x, q, w, h * 0.45, x + w * 0.55); c.fillStyle = '#f0dfba'; c.fillRect(x + w * 0.62, q - s * 0.15, s * 0.26, s * 0.17); poly([[x + w * 0.62 - 5, q - s * 0.15], [x + w * 0.62 + s * 0.26 + 5, q - s * 0.15], [x + w * 0.62 + s * 0.2, q - s * 0.27], [x + w * 0.62 + s * 0.06, q - s * 0.27]], '#55617a'); }
    if (k === 2) { colline(x, q - 12, w, h, 16, '#86a06c', 2.2); chateau(x + w * 0.5, q + 2, s * 0.24); colline(x, q + 4, w, h, 7, '#6c8b4a', 0.2); c.fillStyle = '#d9c48f'; poly([[x + w * 0.47, q + 8], [x + w * 0.53, q + 8], [x + w * 0.75, y + h], [x + w * 0.35, y + h]], '#dcc794'); for (let i = 0; i < 9; i++) ellipse(x + w * (0.06 + 0.11 * i), y + h * (0.76 + 0.1 * (i % 2)), s * 0.055, s * 0.075, i % 3 ? '#4a6b3a' : '#5e8045'); }
    if (k === 3) { colline(x, q + 2, w, h, 13, '#8fa56a', 0.9); vigne(x, y + h * 0.74, w, h * 0.3, x + w * 0.3); ballon(x + w * 0.42, y + h * (h > w ? 0.27 : 0.34), s * (h > w ? 0.27 : 0.24), '#b52f3f', '#f5e3b5'); ballon(x + w * 0.83, y + h * 0.2, s * 0.09, '#2f5f7c', '#f0c869'); ballon(x + w * 0.13, y + h * 0.42, s * 0.07, '#e0a035', '#8c2338'); }
    c.restore();
  };
  const cadre = (x, y, w, h, fond, oval) => {
    c.save(); c.strokeStyle = '#8a5c17'; c.lineWidth = 11; c.strokeRect(x + 6, y + 6, w - 12, h - 12); c.strokeStyle = '#e0ad46'; c.lineWidth = 6; c.strokeRect(x + 6, y + 6, w - 12, h - 12);
    if (oval) { c.fillStyle = fond; c.beginPath(); c.rect(x + 11, y + 11, w - 22, h - 22); c.ellipse(x + w / 2, y + h / 2, w * 0.42, h * 0.38, 0, 0, TAU, true); c.fill(); for (const [lw, k] of [[9, '#8a5c17'], [5, '#f0c666']]) { c.strokeStyle = k; c.lineWidth = lw; c.beginPath(); c.ellipse(x + w / 2, y + h / 2, w * 0.42, h * 0.38, 0, 0, TAU); c.stroke(); } for (const sx of [0, 1]) for (const sy of [0, 1]) { const u = x + (sx ? w - 26 : 26), v = y + (sy ? h - 26 : 26); for (let k = 0; k < 6; k++) ellipse(u + Math.cos(k * 1.047) * 7, v + Math.sin(k * 1.047) * 7, 4.5, 4.5, '#f0c666'); ellipse(u, v, 4, 4, '#8c2338'); } }
    c.restore();
  };
  c.fillStyle = VIN; c.fillRect(0, 0, W, H);
  for (let k = 0; k < 4; k++) { const [x, y, w, h] = CASES.mat(k); scene(k, x, y, w, h); cadre(x, y, w, h); }
  for (let k = 0; k < 4; k++) { const [x, y, w, h] = CASES.cour(k); scene(k, x, y, w, h); cadre(x, y, w, h, k % 2 ? NUIT : VIN, true); }
  { const [x, y, w, h] = CASES.cour(4); c.fillStyle = VIN; c.fillRect(x, y, w, h); cadre(x, y, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 50px Georgia, "Times New Roman", serif'; c.fillStyle = '#5a1020'; c.fillText(TX.enseigne[0], x + w / 2 + 3, y + 66 + 3, w - 50); c.fillStyle = '#f7d583'; c.fillText(TX.enseigne[0], x + w / 2, y + 66, w - 50); c.font = 'italic 700 50px Georgia, "Times New Roman", serif'; c.fillStyle = '#5a1020'; c.fillText(TX.enseigne[1], x + w / 2 + 3, y + 129, w - 50); c.fillStyle = '#fff2d2'; c.fillText(TX.enseigne[1], x + w / 2, y + 126, w - 50); }
  { const [x, y, w, h] = CASES.cour(5); c.fillStyle = NUIT; c.fillRect(x, y, w, h); cadre(x, y, w, h); const X = x + w / 2, Y = y + h / 2; for (const s of [-1, 1]) { c.strokeStyle = '#f0c666'; c.lineWidth = 6; c.beginPath(); c.moveTo(X, Y - 38); c.bezierCurveTo(X + s * 60, Y - 66, X + s * 96, Y + 20, X + s * 132, Y - 8); c.stroke(); for (const [u, v] of [[70, -8], [118, -26], [100, 30]]) { ellipse(X + s * u, Y + v, 21, 15, '#6c9a4d'); ellipse(X + s * u, Y + v, 12, 8, '#8dbb62'); } } for (let r0 = 0, k = 0; r0 < 5; r0++) for (let i = 0; i <= 4 - r0; i++, k++) { const u = X + (i - (4 - r0) / 2) * 23, v = Y - 28 + r0 * 20; ellipse(u, v, 13, 13, '#5a1230'); ellipse(u - 2, v - 2, 10, 10, '#a63352'); ellipse(u - 5, v - 5, 3.5, 3.5, '#f1c3c9'); } }
}
// un panneau peint : quatre coins (bas gauche, bas droit, haut droit, haut gauche, vus de dehors) et sa case
function panneau(G, p, [x, y, w, h]) {
  const u0 = (x + 2) / 768, u1 = (x + w - 2) / 768, v1 = 1 - (y + 2) / 960, v0 = 1 - (y + h - 2) / 960, UV = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
  const a = p[0], b = p[1], d = p[3], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2], n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx], l = Math.hypot(...n);
  for (const i of [0, 1, 2, 0, 2, 3]) { G.p.push(...p[i]); G.n.push(n[0] / l, n[1] / l, n[2] / l); G.uv.push(...UV[i]); }
}
const geoPeinte = G => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(G.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(G.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(G.uv, 2)); return g; };

/* ------------------------------------------------------------ les lumières (un seul maillage additif)
   aLum : rayon, phase (le chenillard), sorte (0 une ampoule ; 1 une tache au sol ; 2 une ampoule qui tourne avec le mât ; 3 un
   halo dans l'air), force. */
const UL = { uAngle: { value: 0 }, uPas: { value: 0 }, uVif: { value: 1 }, uAllume: { value: 0 }, uVue: { value: 800 }, uBrume: { value: new THREE.Vector2(75, 350) } };
function lumieres(Lm) {
  const n = Lm.length, P = new Float32Array(n * 12), Cc = new Float32Array(n * 12), Co = new Float32Array(n * 8), Lu = new Float32Array(n * 16), I = [];
  Lm.forEach(([x, y, z, c, r, ph, so, f], i) => { for (let k = 0; k < 4; k++) { P.set([x, y, z], i * 12 + k * 3); Cc.set(c, i * 12 + k * 3); Co.set([k === 1 || k === 2 ? 1 : -1, k > 1 ? 1 : -1], i * 8 + k * 2); Lu.set([r, ph, so, f], i * 16 + k * 4); } I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(Cc, 3)); g.setAttribute('aCoin', new THREE.BufferAttribute(Co, 2)); g.setAttribute('aLum', new THREE.BufferAttribute(Lu, 4)); g.setIndex(I);
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 2.5, 0), 8.5);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: UL, vertexShader: `
attribute vec2 aCoin; attribute vec4 aLum; attribute vec3 color;
uniform float uAngle, uPas, uVif, uAllume, uVue; uniform vec2 uBrume;
varying vec2 vUv; varying vec4 vC;
void main() {
  vUv = aCoin; vec3 p = position; float f = aLum.w; vec4 mv;
  if (aLum.z > 1.5 && aLum.z < 2.5) { float c = cos(uAngle), s = sin(uAngle); p = vec3(p.x * c + p.z * s, p.y, p.z * c - p.x * s); }
  if (aLum.z > 0.5 && aLum.z < 1.5) mv = modelViewMatrix * vec4(p + vec3(aCoin.x, 0.0, -aCoin.y) * aLum.x, 1.0);
  else {
    mv = modelViewMatrix * vec4(p, 1.0);
    float k = aLum.z > 2.5 ? 1.0 : max(1.0, 1.5 * max(0.1, -mv.z) / (aLum.x * uVue)), w = fract(aLum.y - uPas) - 0.5;
    if (aLum.z < 2.5) { mv.xyz *= 1.0 - 0.1 / max(0.4, length(mv.xyz)); f *= mix(1.0, 0.62 + 0.75 * exp(-14.0 * w * w), uVif) / (k * k); }
    mv.xy += aCoin * aLum.x * k;
  }
  vC = vec4(color * f * uAllume * (1.0 - smoothstep(uBrume.x, uBrume.y, -mv.z)), aLum.z);
  gl_Position = projectionMatrix * mv;
}`, fragmentShader: `
varying vec2 vUv; varying vec4 vC;
void main() {
  float r2 = dot(vUv, vUv), a = max(0.0, 1.0 - r2); if (r2 > 1.0) discard;
  a = vC.a < 0.5 || (vC.a > 1.5 && vC.a < 2.5) ? 0.5 * exp(-r2 * 7.0) * a + 1.0 - smoothstep(0.0, 0.14, r2) : a * a;
  gl_FragColor = vec4(vC.rgb * a, 1.0);
}`, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, forceSinglePass: true, fog: false, toneMapped: false }));
  m.renderOrder = 5; m.visible = false; m.name = 'manège : lumières'; return m;
}

/* ------------------------------------------------------------ le manège */
const mur = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
// un anneau de révolution : profil [[r, y], ...], n côtés ; col(i, k) ; dedans : tourné vers l'axe
function tournage(at, prof, n, col, ty = V, o = {}) {
  for (let i = 0; i < n; i++) for (let k = 0; k + 1 < prof.length; k++) {
    const a = (i + (o.d || 0)) / n * TAU, b = (i + 1 + (o.d || 0)) / n * TAU, [r0, y0] = prof[k], [r1, y1] = prof[k + 1], m = (a + b) / 2, s = o.dedans ? -1 : 1;
    let nr = y0 - y1, ny = r1 - r0; if (o.bas ? ny > 0 : nr < 0 || (nr === 0 && ny < 0)) { nr = -nr; ny = -ny; } if (o.haut && ny < 0) { nr = -nr; ny = -ny; }
    at.quad(mur(a, r0, y0), mur(b, r0, y0), mur(b, r1, y1), mur(a, r1, y1), typeof col === 'function' ? col(i, k) : col, ty, [Math.sin(m) * nr * s, ny * s, Math.cos(m) * nr * s]);
  }
}
const N = 16, TOILE = [[M.toit, YC + 0.02], [2.75, 4.0], [2.05, 4.27], [1.3, 4.66], [0.72, 5.1], [0.3, 5.62]];
const ROUGE_T = '#9b2a3c', CREME_T = '#efe2c6';
// où sont les montures : l'ordre autour du plancher, et leur phase (trois groupes qui montent en décalé ; -1 : posée)
export const MONTURES = [
  { g: () => cheval(ROBES[0], 1), ph: 0, joueur: true }, { g: () => cheval(ROBES[1], 2), ph: 1 }, { g: sanglier, ph: 2 }, { g: () => cheval(ROBES[2], 3), ph: 0 },
  { g: carpe, ph: 1 }, { g: () => cheval(ROBES[3], 4), ph: 2, joueur: true }, { g: carrosse, ph: -1 }, { g: () => cheval(ROBES[4], 5), ph: 0 }, { g: () => cheval(ROBES[5], 6), ph: 1 },
].map((m, i) => ({ ...m, a: i / 9 * TAU }));

export function* construireManege(K) {
  const { scene, col, contact, plusTard, plan, sansHerbe } = K, y0 = sol(M.x, M.z);
  const mat = detailler(new THREE.MeshLambertMaterial({ vertexColors: true })); // (le même programme que MAT_LISSE : rien de plus à compiler ; sa couleur, à elle, le réchauffe la nuit)
  const lum = [], CH = [1, 0.66, 0.3], CR = [1, 0.8, 0.5], globes = [], amp = (p, r, ph, so, f, c = CH, corps = 0.03, L = globes) => { lum.push([...p, c, r, ph, so, f]); if (corps) L.push(S(corps, '#fff0c8', ...p, 1, 1, 1, 0)); };
  /* ---- ce qui ne bouge pas : la marche, la couronne, le chapiteau, l'épi, la caisse */
  const fx = new Atelier(), F = [], pf = { p: [], n: [], uv: [] };
  tournage(fx, [[M.marche, 0], [M.marche, 0.2], [M.r + 0.03, 0.2]], 48, (i, k) => (k ? (i % 2 ? '#8a5a34' : '#7b4e2c') : i % 4 < 2 ? VIN : VIN2), L0);
  tournage(fx, [[M.marche + 0.012, 0.165], [M.marche + 0.012, 0.205]], 48, OR);
  // le chapiteau : seize fuseaux de toile, deux bandes chacun ; la matière d'un enduit (la neige et le givre s'y posent)
  tournage(fx, TOILE, N * 2, i => (((i + 1) >> 1) % 2 ? ROUGE_T : CREME_T), T.enduit, { haut: true, d: 0.5 });
  yield;
  for (let i = 0; i < N; i++) { const a = (i + 0.5) / N * TAU; for (let k = 0; k + 1 < TOILE.length; k++) barre(fx, mur(a, TOILE[k][0], TOILE[k][1] + 0.012), mur(a, TOILE[k + 1][0], TOILE[k + 1][1] + 0.012), 0.022, OR, V); }
  tournage(fx, [[0.36, 5.55], [0.42, 5.62], [0.3, 5.72], [0.12, 5.8], [0.09, 5.95]], 12, OR, V, { haut: true });
  F.push(S(0.17, OR, 0, 6.05, 0, 1, 1, 1, 2), C(0.012, 0.05, 0.75, 8, OR, 0, 6.5, 0, 'y', 0, 1), S(0.05, OR, 0, 6.88, 0, 1, 1, 1, 1));
  fx.tri([0, 6.82, 0.01], [0, 6.56, 0.01], [0.52, 6.7, 0.05], VIN, V, [0, 0, 1]); fx.tri([0, 6.82, 0.002], [0, 6.56, 0.002], [0.52, 6.7, 0.042], VIN, V, [0, 0, -1]);
  // la couronne : seize panneaux peints entre leurs moulures, un fronton doré sur chacun, le lambrequin dessous
  const ang = i => (i + 0.5) / N * TAU, RC = M.toit - 0.06;
  tournage(fx, [[RC + 0.02, YP - 0.03], [RC + 0.08, YP + 0.01], [RC + 0.08, YP + 0.05], [RC, YP + 0.08]], N, OR, V, { d: 0.5 });
  tournage(fx, [[RC, YC - 0.08], [RC + 0.09, YC - 0.04], [RC + 0.1, YC + 0.02], [RC, YC + 0.05]], N, OR, V, { d: 0.5 });
  tournage(fx, [[RC - 0.03, YP - 0.03], [RC - 0.03, YC]], N, VIN2, L0, { d: 0.5, dedans: true });
  tournage(fx, [[RC + 0.02, YP - 0.03], [RC - 0.03, YP - 0.03]], N, OR2, V, { d: 0.5, bas: true });
  const suite = [4, 0, 5, 1, 4, 2, 5, 3];
  for (let i = 0; i < N; i++) {
    const a = ang(i - 1), b = ang(i), m = (a + b) / 2, r = RC - 0.002, p = (t, y, d = 0) => { const A = mur(a, r + d, y), Bq = mur(b, r + d, y); return [mix(A[0], Bq[0], t), y, mix(A[2], Bq[2], t)]; };
    panneau(pf, [p(0, YP + 0.07), p(1, YP + 0.07), p(1, YC - 0.07), p(0, YC - 0.07)], CASES.cour(suite[i % 8]));
    { const e = mur(b, RC + 0.03, (YP + YC) / 2); F.push(B(0.12, YC - YP - 0.02, 0.1, OR, e[0], e[1], e[2], b)); }
    // le fronton : un arc plein, cerné d'or, un médaillon au milieu
    const gr = i % 2 ? 0.3 : 0.44, wd = i % 2 ? 0.3 : 0.4, ns = 10, pt = (k, s, d) => { const t = k / ns * Math.PI, q = p(0.5 + Math.cos(t) * wd * s, YC + 0.03 + Math.sin(t) * gr * s, d); return q; }, ex = [Math.sin(m), 0, Math.cos(m)], inv = [-ex[0], 0, -ex[2]];
    for (let k = 0; k < ns; k++) {
      const c = p(0.5, YC + 0.03, 0.05), c2 = p(0.5, YC + 0.03, 0);
      fx.tri(c, pt(k, 0.82, 0.05), pt(k + 1, 0.82, 0.05), i % 2 ? CREME : i % 4 ? NUIT : VIN, V, ex);
      fx.quad(pt(k, 0.8, 0.065), pt(k + 1, 0.8, 0.065), pt(k + 1, 1, 0.065), pt(k, 1, 0.065), OR, V, ex);
      const u = pt(k, 1, 0.065), v = pt(k + 1, 1, 0.065), w = pt(k + 1, 1, 0), z = pt(k, 1, 0), t = (k + 0.5) / ns * Math.PI; fx.quad(u, v, w, z, OR2, V, [ex[2] * -Math.cos(t), Math.sin(t), ex[0] * Math.cos(t)]);
      fx.tri(c2, pt(k, 1, 0), pt(k + 1, 1, 0), VIN2, V, inv);
    }
    { const q = p(0.5, YC + 0.03 + gr * 0.42, 0.06); const g = S(gr * 0.24, i % 2 ? VIN : OR, 0, 0, 0, 1, 1, 0.35, 1); tournerY(g, m); F.push(deplacer(g, ...q)); const h = p(0.5, YC + 0.05 + gr, 0.05); F.push(S(0.05, OR, ...h, 1, 1, 1, 1)); amp([h[0], h[1] + 0.03, h[2]], 0.24, i / 4, 0, 0.95, CR, 0.036); }
    // le lambrequin : trois festons par panneau, leur galon, un gland entre deux
    for (let f = 0; f < 3; f++) {
      const t0 = f / 3, t1 = (f + 1) / 3, q = (k, s) => { const u = k / 6, y = YP - 0.02 - 0.17 * s * Math.sin(u * Math.PI) ** 0.75; return p(mix(t0, t1, u), y, 0.035); }, co = (i * 3 + f) % 2 ? CREME : VIN;
      for (let k = 0; k < 6; k++) for (const [e, d] of [[ex, 0], [inv, 0.012]]) { const dr = v => [v[0] - ex[0] * d, v[1], v[2] - ex[2] * d]; fx.quad(dr(q(k, 0)), dr(q(k + 1, 0)), dr(q(k + 1, 0.84)), dr(q(k, 0.84)), co, L0, e); fx.quad(dr(q(k, 0.84)), dr(q(k + 1, 0.84)), dr(q(k + 1, 1)), dr(q(k, 1)), OR, V, e); }
      const g = p(t0, YP - 0.09, 0.03); F.push(C(0.012, 0.028, 0.11, 6, OR, ...g, 'y', 0, 2));
    }
    for (let k = 0; k < 4; k++) { const t = (k + 0.5) / 4; amp(p(t, YC - 0.01, 0.125), 0.16, (i * 4 + k) / 8, 0, 0.8); amp(p(t, YP + 0.03, 0.115), 0.16, -(i * 4 + k) / 8, 0, 0.8); }
    for (let k = 0; k < 7; k++) { const u = 0.1 + k * 0.125, f = u * (TOILE.length - 1), j = Math.floor(f), t = f - j, r1 = mix(TOILE[j][0], TOILE[j + 1][0], t), y1 = mix(TOILE[j][1], TOILE[j + 1][1], t); amp(mur(b, r1, y1 + 0.05), 0.15, k / 7, 0, 0.75); }
  }
  amp([0, 6.05, 0], 0.62, 0.5, 0, 0.9, CR, 0); amp([0, 6.9, 0], 0.3, 0, 0, 0.8, CR, 0);
  // la caisse : une petite guérite aux couleurs du manège, son comptoir, son toit
  {
    const kx = M.kiosque.x - M.x, kz = M.kiosque.z - M.z, rot = Math.atan2(-kx, -kz), k = new Atelier(), G = [], W = 0.56, pk = { p: [], n: [], uv: [] };
    for (const [x, z, ry] of [[0, W, 0], [W, 0, Math.PI / 2], [-W, 0, -Math.PI / 2]]) { G.push(B(2 * W, 0.95, 0.06, VIN, x, 0.475, z, ry)); for (const s of [-1, 1]) G.push(B(0.42, 0.62, 0.07, CREME, x + (ry ? 0 : s * 0.25), 0.5, z + (ry ? s * 0.25 : 0), ry), B(0.32, 0.5, 0.08, ry ? NUIT : VIN2, x + (ry ? 0 : s * 0.25), 0.5, z + (ry ? s * 0.25 : 0), ry)); G.push(B(2 * W + 0.1, 0.09, 0.09, OR, x, 0.05, z, ry)); }
    G.push(B(2 * W, 2.1, 0.06, VIN2, 0, 1.05, -W), B(2 * W + 0.26, 0.06, 0.34, '#7b4e2c', 0, 0.98, W + 0.02), B(2 * W + 0.3, 0.03, 0.38, OR, 0, 0.945, W + 0.02), B(2 * W, 0.06, 2 * W, '#6b4527', 0, 0.03, 0));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) G.push(C(0.035, 0.035, 2.12, 8, OR, sx * W, 1.06, sz * W, 'y', 0, 0));
    const sm = [0, 2.95, 0], e = W + 0.16; for (let q = 0; q < 4; q++) { const c = [[e, e], [e, -e], [-e, -e], [-e, e]], a = c[q], b = c[(q + 1) % 4]; for (let s = 0; s < 6; s++) { const l = t => [mix(a[0], b[0], t), 2.2, mix(a[1], b[1], t)], A = l(s / 6), Bq = l((s + 1) / 6), h = v => [v[0] * 0.42, 2.58, v[2] * 0.42]; k.quad(A, Bq, h(Bq), h(A), s % 2 ? CREME_T : ROUGE_T, T.enduit, [a[0] + b[0], 1, a[1] + b[1]]); k.tri(h(A), h(Bq), sm, s % 2 ? CREME_T : ROUGE_T, T.enduit, [a[0] + b[0], 1, a[1] + b[1]]); k.tri(A, Bq, [mix(A[0], Bq[0], 0.5), 2.06, mix(A[2], Bq[2], 0.5)], s % 2 ? VIN : CREME, L0, [a[0] + b[0], 0, a[1] + b[1]]); k.tri(A, Bq, [mix(A[0], Bq[0], 0.5) * 0.985, 2.06, mix(A[2], Bq[2], 0.5) * 0.985], s % 2 ? VIN : CREME, L0, [-a[0] - b[0], 0, -a[1] - b[1]]); } k.quad([a[0], 2.19, a[1]], [b[0], 2.19, b[1]], [0, 2.19, 0], [0, 2.19, 0], VIN2, L0, [0, -1, 0]); }
    G.push(S(0.09, OR, 0, 3.0, 0, 1, 1, 1, 1), C(0.006, 0.03, 0.3, 6, OR, 0, 3.2, 0, 'y', 0, 1));
    panneau(pk, [[-0.5, 2.18, W + 0.19], [0.5, 2.18, W + 0.19], [0.5, 2.6, W + 0.1], [-0.5, 2.6, W + 0.1]], CASES.cour(4));
    G.push(B(1.06, 0.03, 0.03, OR, 0, 2.17, W + 0.18), B(1.06, 0.03, 0.03, OR, 0, 2.61, W + 0.08), B(1.0, 0.42, 0.02, OR2, 0, 2.38, W + 0.1));
    // sur le comptoir : la boîte des jetons, une clochette
    G.push(B(0.22, 0.1, 0.14, OR2, 0.3, 1.06, W + 0.04), C(0.02, 0.05, 0.07, 8, OR, -0.34, 1.045, W + 0.04));
    for (const g of [...k.geos(), ...G]) { tournerY(g, rot); F.push(deplacer(g, kx, 0, kz)); }
    const co = Math.cos(rot), si = Math.sin(rot), tr = (x, y, z) => [kx + x * co + z * si, y, kz + z * co - x * si];
    for (let i = 0; i < pk.p.length; i += 3) { pf.p.push(...tr(pk.p[i], pk.p[i + 1], pk.p[i + 2])); const q = tr(pk.n[i], 0, pk.n[i + 2]); pf.n.push(q[0] - kx, pk.n[i + 1], q[2] - kz); } pf.uv.push(...pk.uv);
    for (let i = 0; i < 5; i++) amp(tr((i - 2) * 0.27, 2.2, e + 0.05), 0.13, i / 5, 0, 0.7); amp(tr(0, 3.0, 0), 0.32, 0.3, 0, 0.7, CR, 0); lum.push([...tr(0, 0.09, 0.9), CH, 2.4, 0, 1, 0.22]);
    M.caisse = { x: M.kiosque.x, z: M.kiosque.z, h: rot };
  }
  /* ---- ce qui tourne : le plancher, le mât, le plafond, la barrique-carrosse */
  const tn = new Atelier(), R = [], pt = { p: [], n: [], uv: [] }, y = M.y, LAMES = ['#a06a3b', '#8f5c31', '#ab7646', '#96633a'], glT = [];
  tournage(tn, [[0.7, y], [1.45, y], [2.1, y], [M.r - 0.1, y]], 72, (i, k) => LAMES[(i * 7 + k * 3) % 4], L0, { haut: true });
  tournage(tn, [[M.r - 0.1, y], [M.r - 0.1, y + 0.012], [M.r, y + 0.012], [M.r, y - 0.05]], 48, OR, V);
  tournage(tn, [[M.r - 0.02, y - 0.05], [M.r - 0.02, 0.16]], 48, i => (i % 6 < 3 ? CREME : NUIT), L0);
  // le mât : huit pans, un tableau, un miroir ; socle, corniche, colonnettes torses
  const rm = 0.86, pan = (i, r, yy) => mur((i + 0.5) / 8 * TAU, r, yy);
  tournage(tn, [[rm + 0.1, y], [rm + 0.1, y + 0.1], [rm + 0.04, y + 0.16], [rm + 0.04, y + 0.34], [rm + 0.07, y + 0.38], [rm, y + 0.42]], 8, (i, k) => (k === 2 ? VIN : OR), V, { d: 0.5 });
  tournage(tn, [[rm, 2.52], [rm + 0.08, 2.58], [rm + 0.08, 2.66], [rm + 0.02, 2.7], [rm + 0.02, YP - 0.12], [rm + 0.14, YP]], 8, (i, k) => (k === 3 ? (i % 2 ? '#3f7391' : VIN) : OR), V, { d: 0.5 });
  tournage(tn, [[rm - 0.02, y + 0.4], [rm - 0.02, 2.54]], 8, VIN2, L0, { d: 0.5 });
  for (let i = 0; i < 8; i++) {
    const p = (t, yy, d = 0) => { const a = pan(i - 1, rm + d, yy), b = pan(i, rm + d, yy); return [mix(a[0], b[0], t), yy, mix(a[2], b[2], t)]; }, m = i / 8 * TAU, ex = [Math.sin(m), 0, Math.cos(m)], b = y + 0.45, h = 2.5;
    if (i % 2) panneau(pt, [p(0.1, b), p(0.9, b), p(0.9, h), p(0.1, h)], CASES.mat(i >> 1));
    else {
      const q = [p(0.14, b + 0.05), p(0.86, b + 0.05), p(0.86, h - 0.24), p(0.5, h - 0.05), p(0.14, h - 0.24)], g = [p(0.07, b), p(0.93, b), p(0.93, h - 0.2), p(0.5, h), p(0.07, h - 0.2)].map(v => [v[0] - ex[0] * 0.006, v[1], v[2] - ex[2] * 0.006]);
      tn.poly(g, OR, V, ex); tn.poly(q, '#3a5068', T.vitre, ex);
    }
    const c = pan(i, rm + 0.02, 0); { const g = new Atelier(), n = 6, ns = 16; for (let s = 0; s < ns; s++) for (let j = 0; j < n; j++) { const f = (u, v) => { const a = v / n * TAU + u * 0.4; return [c[0] + Math.sin(a) * 0.045, mix(y + 0.42, 2.54, u / ns), c[2] + Math.cos(a) * 0.045]; }, A = f(s, j), D = f(s + 1, j + 1); g.quad(A, f(s, j + 1), D, f(s + 1, j), j % 3 ? '#e9bd5b' : VIN, V, [A[0] + D[0] - 2 * c[0], 0, A[2] + D[2] - 2 * c[2]]); } R.push(...g.geos()); }
    for (let k = 0; k < 6; k++) amp(pan(i, rm + 0.085, y + 0.62 + k * 0.33), 0.14, k / 6 + i / 8, 2, 0.75, CH, 0.024, glT);
    for (const t of [0.2, 0.5, 0.8]) amp(p(t, 2.62, 0.1), 0.13, i + t, 2, 0.7, CH, 0.024, glT);
    amp(mur((i + 0.5) / 8 * TAU, 2.72, YP - 0.05), 0.2, i / 4, 2, 0.85, CR, 0.032, glT);
  }
  // le plafond : des rayons crème et bleu, les bras dorés qui portent les barres
  tournage(tn, [[rm + 0.1, YP], [1.7, YP], [RC - 0.06, YP]], 36, (i, k) => (i % 4 < 2 ? '#fff6e2' : k ? '#93bccf' : '#a9cbd8'), L0, { bas: true });
  for (const m of MONTURES) { const a = mur(m.a, 0.95, YP - 0.035), b = mur(m.a, RC - 0.1, YP - 0.035); barre(tn, a, b, 0.032, OR2, V); if (m.ph >= 0) R.push(S(0.075, OR, ...mur(m.a + 0.2 / RM, RM, YP - 0.05), 1, 0.7, 1, 1)); }
  const poser = (L, m, yy) => L.map(g => { tournerY(g, m.a + Math.PI / 2); return deplacer(g, Math.sin(m.a) * RM, yy, Math.cos(m.a) * RM); });
  const PH = [[], [], []];
  yield;
  for (const m of MONTURES) { if (m.ph < 0) R.push(...poser(m.g(), m, y)); else PH[m.ph].push(...poser(m.g(), m, y + SELLE)); }
  /* ---- les maillages */
  yield;
  const vernis = L => { for (const g of L) { const t = g.attributes.aMat.array; if (t[0] === T.lisse) t.fill(V); } return L; };
  const maille = (L, nom) => { const m = new THREE.Mesh(compacter(lisserGeo(fusion(L))), mat); m.castShadow = m.receiveShadow = true; m.name = 'manège : ' + nom; return m; };
  const proche = new THREE.Group(), tourne = new THREE.Group(); proche.name = 'manège'; proche.add(tourne);
  const fixe = maille([...fx.geos(), ...vernis(F), ...globes], 'chapiteau et caisse'), plancher = maille([...tn.geos(), ...vernis(R), ...glT], 'plancher et mât');
  yield;
  const phases = PH.map((L, i) => maille(L.map(g => { const t = g.attributes.aMat.array; if (t[0] === T.lisse) t.fill(V); return g; }), 'montures ' + (i + 1)));
  yield;
  const tex = texturePeinte(768, 960, peindre, 'repos'), matP = new THREE.MeshLambertMaterial({ map: tex });
  const peintF = new THREE.Mesh(geoPeinte(pf), matP), peintT = new THREE.Mesh(geoPeinte(pt), matP); peintF.name = 'manège : couronne peinte'; peintT.name = 'manège : tableaux du mât';
  peintF.receiveShadow = peintT.receiveShadow = true;
  proche.add(fixe, peintF); tourne.add(plancher, peintT, ...phases);
  // de loin : sa silhouette, d'un seul maillage
  const lo = new Atelier();
  tournage(lo, [[M.marche, 0], [M.marche, 0.2], [M.r, 0.3], [M.r, y], [0.8, y]], N, (i, k) => (k < 1 ? VIN : k < 3 ? NUIT : LAMES[0]), L0, { haut: true });
  tournage(lo, [[RC + 0.02, YP - 0.14], [RC + 0.02, YP + 0.06], [RC, YC - 0.05], [RC + 0.08, YC + 0.03]], N, (i, k) => (k === 1 ? (i % 2 ? VIN : NUIT) : k ? OR : i % 2 ? VIN : CREME), L0, { d: 0.5 });
  tournage(lo, [[RC, YP - 0.02], [0.8, YP - 0.02]], N, '#9fb0b6', L0, { bas: true }); tournage(lo, TOILE, N * 2, i => (((i + 1) >> 1) % 2 ? ROUGE_T : CREME_T), T.enduit, { haut: true, d: 0.5 });
  tournage(lo, [[rm, y], [rm, YP]], 8, i => (i % 2 ? '#a9b79f' : '#5d7688'), L0, { d: 0.5 });
  const lg = [...lo.geos(), C(0.02, 0.3, 1.2, 6, OR, 0, 6.2, 0, 'y', 0, 1), S(0.17, OR, 0, 6.05, 0, 1, 1, 1, 0)];
  MONTURES.forEach((m, i) => { if (m.ph < 0) lg.push(...poser([C(0.46, 0.46, 1.3, 8, '#a8713d', 0, 0.6, 0, 'z')], m, y)); else { const c = i === 2 ? '#4a352a' : i === 4 ? '#e08a35' : ['#dfe0df', '#a65a2c', '', '#2c2a30', '', '#efd9ab', '', '#6b3a22', '#f3ece0'][i]; lg.push(...poser([S(1, c, 0, -0.18, 0, 0.18, 0.22, 0.5, 1), S(1, c, 0, 0.25, 0.5, 0.1, 0.32, 0.2, 0), B(0.2, 0.5, 0.1, c, 0, -0.5, 0.35), B(0.2, 0.5, 0.1, c, 0, -0.5, -0.4), B(0.045, YP - y - 0.05, 0.045, OR, 0, (YP - y) / 2 - SELLE, 0.2)], m, y + SELLE)); } });
  { const kx = M.kiosque.x - M.x, kz = M.kiosque.z - M.z, r = M.caisse.h; lg.push(B(1.14, 0.95, 1.14, VIN, kx, 0.475, kz, r), B(0.95, 1.2, 0.9, '#4c2a2c', kx, 1.55, kz, r)); const c = C(0, 1.0, 0.75, 4, ROUGE_T, 0, 0, 0, 'y', Math.PI / 4, 1); tournerY(c, r); lg.push(deplacer(c, kx, 2.57, kz)); }
  const loin = new THREE.Mesh(compacter(lisserGeo(fusion(lg))), mat); loin.name = 'manège, de loin'; loin.castShadow = loin.receiveShadow = true;
  // la lueur sur les pavés, un halo dans l'air
  lum.push([0, 0.09, 0, CH, 7.6, 0, 1, 0.5], [0, 0.1, 0, CH, 4.6, 0, 1, 0.42], [0, YP - 0.02, 0, CH, 3.9, 0, 1, 0.5], [0, M.y + 0.025, 0, CH, 3.4, 0, 1, 0.16], [0, 3.6, 0, CH, 5.6, 0, 3, 0.1], [0, 2.0, 0, CH, 3.4, 0, 3, 0.1]);
  const lumi = lumieres(lum);
  for (const o of [proche, loin, lumi]) { o.position.set(M.x, y0, M.z); o.updateMatrix(); o.matrixAutoUpdate = false; scene.add(o); }
  for (const o of [fixe, peintF, plancher, peintT]) o.matrixAutoUpdate = false;
  const boite = new THREE.Box3(new THREE.Vector3(M.x - 5, 0, M.z - 3.5), new THREE.Vector3(M.x + 3.5, 6.5, M.z + 3.5));
  lod.ajouter(proche, { niveaux: [proche, loin], tailles: [0.15], boite });
  /* ---- ce qui l'entoure : deux boîtes en étoile, la caisse, l'ombre de contact, la mini-carte, le repère */
  const boites = [];
  plusTard.push(() => { for (const r of [0, Math.PI / 8, Math.PI / 4, Math.PI * 3 / 8]) boites.push(col.boiteO(M.x, M.z, 2 * M.marche * 0.92, 2 * M.marche * 0.39, r), col.boiteO(M.x, M.z, 2 * M.marche * 0.39, 2 * M.marche * 0.92, r)); for (const b of boites) b.haut = true; const c = col.boiteO(M.kiosque.x, M.kiosque.z, 1.2, 1.2, M.caisse.h); c.haut = true; boites.push(c); });
  if (sansHerbe) sansHerbe.push([M.x - 3.2, M.z - 3.2, M.x + 3.2, M.z + 3.2], [M.kiosque.x - 0.8, M.kiosque.z - 0.8, M.kiosque.x + 0.8, M.kiosque.z + 0.8]);
  contact.tache(M.x, M.z, 3.9, 3.9, 0.5); contact.tache(M.kiosque.x, M.kiosque.z, 1.1, 1.1, 0.4);
  plan.push({ t: 'o', x: M.x, z: M.z, r: M.r, c: '#b8475a', w: 0 });
  // le plancher porte celui qui y est monté (et lui seul)
  const E = { x0: M.x - M.marche, x1: M.x + M.marche, z0: M.z - M.marche, z1: M.z + M.marche, monte: false, sol: (x, z) => { if (!E.monte) return null; const d = Math.hypot(x - M.x, z - M.z); return d < M.r ? y0 + M.y : d < M.marche ? y0 + 0.2 : null; } };
  etage(E);
  const acces = { x: M.x + Math.sin(M.acces) * 3.52, z: M.z + Math.cos(M.acces) * 3.52, h: M.acces + Math.PI };
  return { y0, mat, matP, proche, loin, tourne, phases, lumi, boite, boites, etage: E, acces, x: M.x, z: M.z, r: M.marche, tex,
    reperes: [{ id: 'manege', nom: TX.nom, genre: 'lieu', x: acces.x, z: acces.z, sous: TX.sous }] };
}

/* ------------------------------------------------------------ la vie du manège */
const LIBRE = { resoudre: () => false, rangs: () => false, nx: 0, nz: 0, boites: [], cases: new Map() };
const vp = new THREE.Vector3(), vr = new THREE.Vector3(), BLANC = new THREE.Color(1, 1, 1), CHAUD = new THREE.Color(5.2, 3.5, 2.0), CHAUD_P = new THREE.Color(4.6, 3.3, 2.1), CHAUD_G = new THREE.Color(3.4, 2.5, 1.6);
const POS = { x: 0, y: 0, z: 0, h: 0 };
// ceux qui y viennent : m la monture ou x, z ; quand (l'heure du jour en minutes) ; ap : l'apparence
const JOUR = hm => hm >= 10 * 60 + 15 && hm < 19 * 60 + 30, SOIR = (hm, js) => hm >= 19 * 60 + 40 && hm < (js === 5 || js === 6 ? 22 * 60 + 30 : 20 * 60 + 45); // (31/12/2026 : en semaine, plus personne sur les chevaux après 20 h 45 ; le vendredi et le samedi, jusqu'à 22 h 30)
const enfant = (femme, peau, cheveux, coiffure, haut, laine, hauteur) => ({ age: 7, femme, peau, cheveux, coiffure, tenue: 'veste', haut, matelasse: true, col: haut, manches: laine, bas: femme ? '#5b3a55' : '#3b5b8c', tissuBas: 'jean', chaussures: '#2c3e50', chapeau: 'tuque', chapeauC: laine, pompon: '#ecf0f1', echarpe: laine, corpulence: 1, epaules: 0.92, hanches: 1, hauteur });
const GENS = [
  { id: 'foraine', caisse: true, quand: () => true, ap: { femme: true, chapeau: null }, o: { tenue: 'gilet', haut: '#8c2338', col: '#f4e8cf', manches: '#f4e8cf', bas: '#2c2c34', coiffure: 'chignon', cheveux: '#b5532e', echarpe: '#d9a23a' } },
  { id: 'e1', m: 1, quand: JOUR, o: enfant(true, '#f1c6a4', '#a8763e', 'nattes', '#f1c40f', '#e84393', 1.2) },
  { id: 'e2', m: 2, quand: JOUR, o: enfant(false, '#8d5524', '#1a1410', 'court', '#3498db', '#f1c40f', 1.24) },
  { id: 'p1', a: -0.95, r: 3.75, quand: JOUR, salue: 1, ap: { femme: true }, bas: true },
  { id: 'e3', m: 4, quand: JOUR, o: enfant(false, '#fde4d0', '#d6ad62', 'boucles', '#e74c3c', '#ecf0f1', 1.12), bas: true },
  { id: 'e4', m: 7, quand: JOUR, o: enfant(true, '#6b3f22', '#22170f', 'tresses', '#1abc9c', '#9b59b6', 1.27), bas: true },
  { id: 'p2', a: 0.45, r: 3.8, quand: JOUR, salue: 2, ap: { femme: false }, bas: true },
  { id: 's1', m: 6, dx: 0.19, quand: SOIR, ap: { femme: true } }, { id: 's2', m: 6, dx: -0.19, quand: SOIR, ap: { femme: false } },
  { id: 's3', m: 8, quand: SOIR, ap: { femme: false, chapeau: 'bonnet' }, bas: true },
];

export class Manege {
  constructor(c) { // c : { jeu, monde, scene, camera, cam, hud, gestes, ctrl, son, libre, bas }
    this.c = c; this.L = c.monde.lieux.manege; this.a = 0; this.v = 0; this.t = 0; this.cible = null; this.marche = false; this.minuterie = 6; this.gens = []; this.enCours = null; this.tour = null;
    this.etq = c.hud.action(''); this.offre = null; this.bulleF = c.hud.etiquette('', 'bulle'); this.phrase = 0; this.tSon = 0; this.kSon = 0; this.pas = 0; this.vif = 1; this.ouvert = false; this.vue = 0; this.tVue = 0; this.forcee = null; this.salueT = 0; this.tGens = 0;
    this.calme = matchMedia('(prefers-reduced-motion: reduce)').matches; this.dMin = 1e9; this.course = this.calme ? 0.35 : 1; this.nMaj = 0; this.tMus = 0; this.garder = false;
    this.arreter(true);
  }
  get etiquettes() { return [this.etq]; }
  get vitesse() { return this.calme ? VIT * 0.5 : VIT; }
  // où il faut s'arrêter : une monture libre devant la marche (la prochaine qu'on peut atteindre en freinant)
  prochain() {
    const d = this.v * this.v / (2 * FREIN) + 0.02; let best = 1e9;
    for (const m of MONTURES) if (m.joueur) { let r = (M.acces - m.a - this.a) % TAU; while (r < d) r += TAU; if (r < best) best = r; }
    return this.a + best;
  }
  arreter(net) { if (net) { this.a = this.prochain(); this.v = 0; this.cible = null; this.marche = false; } else if (this.cible === null) this.cible = this.prochain(); }
  // la monture libre devant la marche, à l'arrêt
  devant() { let q = 0, best = 9; MONTURES.forEach((m, i) => { if (!m.joueur) return; const r = Math.abs(Math.atan2(Math.sin(this.a + m.a - M.acces), Math.cos(this.a + m.a - M.acces))); if (r < best) { best = r; q = i; } }); return q; }
  avancer(dt) {
    this.t += dt * Math.min(1, this.v / this.vitesse);
    if (this.marche) {
      let but = this.vitesse;
      if (this.cible !== null) { const r = this.cible - this.a; if (r < 0.0015) { this.a = this.cible % TAU; this.v = 0; this.cible = null; this.marche = false; this.minuterie = 13; return; } but = Math.min(but, Math.sqrt(2 * FREIN * r) + 0.004); }
      this.v = but < this.v ? but : Math.min(but, this.v + 0.17 * dt);
      this.a += this.v * dt;
    } else this.v = 0;
  }
  dy(m) { return m.ph < 0 ? 0 : Math.sin(this.t * 2.35 + m.ph * TAU / 3) * COURSE * this.course; }
  // la place d'une monture : (dx, dz) dans son repère, h au-dessus de son assise
  place(m, dx, dz, o) { const a = this.a + m.a, h = a + Math.PI / 2, co = Math.cos(h), si = Math.sin(h); o.x = M.x + Math.sin(a) * RM + dx * co + dz * si; o.z = M.z + Math.cos(a) * RM - dx * si + dz * co; o.y = this.L.y0 + M.y + (m.ph < 0 ? 0.52 : SELLE + 0.025 + this.dy(m)); o.h = h; return o; }
  // p assis sur une monture (à califourchon, les mains sur la barre ; ou sur le banc de la barrique)
  asseoir(p, m, dx, dt, t) {
    const o = this.place(m, dx, m.ph < 0 ? -0.26 : -0.05, POS), g = p.m.groupe, e = p.m.echelle || g.scale.y || 1;
    if (m.ph < 0) { p.y0 = this.L.y0 + M.y + 0.3; p.siege = 0.22; g.position.set(o.x, p.y0 - 0.34, o.z); }
    else { const J = p.jeu || (p.jeu = { g: 'ressort', k: 0, wg: 1, wd: 1, mg: [0, 0, 0], md: [0, 0, 0] }); J.k = 0.4 * Math.cos(this.t * 2.35 + m.ph * TAU / 3) * this.course * (this.v > 0.02 ? 1 : 0); const z = 0.245 / e; J.mg[0] = 0.02 / e; J.mg[1] = 0.4; J.mg[2] = z; J.md[0] = -0.02 / e; J.md[1] = 0.52; J.md[2] = z; g.position.set(o.x, o.y, o.z); }
    p.assis = true; p.passager = true; p.h = p.hv = o.h; g.rotation.set(0, o.h, 0); p.sync(dt, t); p.pos.set(o.x, o.y - (m.ph < 0 ? 0.5 : 0.62), o.z);
  }
  // la matière des personnages, la même (le même programme), dans la lumière du manège la nuit : ceux qui y sont, le joueur le
  // temps de son tour
  chaude(m) { if (!this.matG) { const n = this.matG = m.clone(); n.onBeforeCompile = m.onBeforeCompile; n.customProgramCacheKey = m.customProgramCacheKey; this.matJ = m; } return this.matG; }
  /* ---- ceux qui y sont : une étape de fabrication par image, posés ou retirés hors de la vue */
  creer(tout) {
    const c = this.c, hm = c.jeu.minutes % 1440, F = this.enCours || GENS.find(f => !f.g && !(c.bas && f.bas) && f.quand(hm, jourSemaine(Math.floor(c.jeu.minutes / 1440))) && this.ouvert);
    if (!F) return false;
    if (!this.enCours) { this.enCours = F; const a = F.o && !F.ap ? F.o : { ...tirerApparence(hasard(5200 + GENS.indexOf(F) * 41), { hiver: true, actif: true, ...F.ap }), ...(F.o || {}) }; F.it = persoPas(a); }
    let r = F.it.next(); while (tout && !r.done) r = F.it.next(); if (!r.done) return true;
    this.enCours = null; const p = new Pieton(r.value), g = F.g = { F, p, vu: false }; p.m.maillage.material = this.chaude(p.m.maillage.material); c.scene.add(p.m.groupe); c.finir?.(p.m.groupe); this.gens.push(g); p.m.groupe.visible = false;
    if (F.caisse) { const k = M.caisse; p.placer(k.x - Math.sin(k.h) * 0.12, k.z - Math.cos(k.h) * 0.12, k.h, 0); } else if (F.m === undefined) p.placer(M.x + Math.sin(F.a) * F.r, M.z + Math.cos(F.a) * F.r, F.a + Math.PI, 0);
    return true;
  }
  peupler(tout) { let n = 0; while (this.creer(tout) && n++ < 400); }
  majGens(dt, t, d, vuManege) {
    const hm = this.c.jeu.minutes % 1440;
    if (d < LOIN) this.creer();
    for (const g of this.gens) {
      const F = g.F, p = g.p, la = this.ouvert && F.quand(hm, jourSemaine(Math.floor(this.c.jeu.minutes / 1440)));
      // (on arrive et l'on part quand personne ne regarde, ou de loin)
      if (la !== g.vu && (d > 70 || !vuManege || this.brusque)) g.vu = la;
      const vis = g.vu && d < 75; if (p.m.groupe.visible !== vis) p.m.groupe.visible = vis;
      if (!vis) continue;
      if (F.m !== undefined) { if (this.v > 0 || !g.pose || (lod.n + F.m) % 3 === 0) { this.asseoir(p, MONTURES[F.m], F.dx || 0, dt, t); g.pose = true; } continue; }
      const k = lod.pas(p.pos.x, p.pos.y, p.pos.z, 1, F.r | 0); if (k <= 0) continue;
      if (F.salue !== undefined) { const m = MONTURES[F.salue], a = this.a + m.a - F.a, w = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); p.regard = this.place(m, 0, 0, g.o || (g.o = { x: 0, y: 0, z: 0, h: 0 })); if (w < 0.5 && this.v > 0.2 && (this.salueT -= dt) < 0) { this.salueT = 14; p.saluer(); } }
      else { const j = this.c.jeu.joueur, q = Math.hypot(j.pos.x - p.pos.x, j.pos.z - p.pos.z); p.regard = q < 9 && !this.c.jeu.auVolant ? (g.o || (g.o = { x: 0, y: 0, z: 0 }), g.o.x = j.pos.x, g.o.y = 1.5, g.o.z = j.pos.z, g.o) : null; }
      p.sync(dt * k, t);
    }
    const f = this.gens[0]; if (this.bulleF.vu && f) this.c.hud.placer(this.bulleF, f.p.pos.x, f.p.pos.y + 2.15, f.p.pos.z, true);
  }
  /* ---- chaque image */
  maj(dt, t, isole) {
    const c = this.c, j = c.jeu, ego = j.auVolant ? c.vehicule().pos : j.joueur.pos, cam = c.camera.position, d = Math.hypot(cam.x - M.x, cam.z - M.z);
    this.ouvert = this.forcee ?? ouvert(j.minutes, 'manege');
    if (isole) { if (this.kSon) { this.kSon = 0; c.son.manege(0); } this.offrir(null); return; }
    const vu = lod.vu(M.x, 3, M.z, 5);
    if (!this.tour) {
      // il tourne une quarantaine de secondes, s'arrête le temps qu'on descende, repart ; fermé, il finit son tour
      if (d > 220) { if (this.marche) this.arreter(true); } else {
        if (this.ouvert) { this.minuterie -= dt; if (this.minuterie <= 0) { if (this.marche) { this.arreter(); this.minuterie = 60; } else { this.marche = true; this.minuterie = 42; } } } else if (this.marche) this.arreter();
        this.avancer(dt);
      }
    }
    if (d < LOIN && (vu || this.tour)) this.poser();
    this.majGens(dt, t, d, vu);
    this.chercher(ego);
    // l'orgue : au plus près plein, éteint à 55 m ; il se tait quand la radio ou la sono jouent
    if ((this.tSon -= dt) <= 0) { this.tSon = 0.12; const e = this.tour ? 0 : Math.hypot(ego.x - M.x, ego.z - M.z), k = this.v > 0.05 && !j.dedans ? Math.max(0, 1 - e / 55) ** 2 * Math.min(1, this.v / this.vitesse * 1.5) : 0; if (k || this.kSon) { this.kSon = k; c.son.manege(k, this.v / this.vitesse); } }
  }
  poser() {
    const T0 = this.L.tourne; this.nMaj++;
    if (T0.rotation.y !== this.a) { T0.rotation.y = this.a; UL.uAngle.value = this.a; }
    for (let i = 0; i < 3; i++) { const m = this.L.phases[i], y = Math.sin(this.t * 2.35 + i * TAU / 3) * COURSE * this.course; if (m.position.y !== y) m.position.y = y; }
  }
  // les lumières, juste avant le dessin (main.js : majNoel) : C, le contexte de noel.js
  eclairer(C, dt) {
    const k = this.lumiere ?? allumeA(C.minutes, UNI.uNuit.value), n = UNI.uNuit.value, L = this.L, vif = this.ouvert ? 1 : 0.55;
    this.vif += (vif - this.vif) * Math.min(1, dt * 2);
    UL.uAllume.value = k * this.vif; UL.uVif.value = this.calme ? 0 : this.ouvert ? 1 : 0.35; this.pas = (this.pas + dt * (this.ouvert ? 0.42 : 0.1)) % 1; UL.uPas.value = this.calme ? 0.5 : this.pas;
    UL.uVue.value = C.hauteur * 0.5 * C.camera.projectionMatrix.elements[5]; if (C.brume) UL.uBrume.value.set(C.brume[0] * 1.2, C.brume[1] * 1.5);
    const vu = !C.sansVue && k > 0.01 && Math.hypot(C.camera.position.x - M.x, C.camera.position.z - M.z) < Math.min(C.loin, C.brume ? C.brume[1] * 1.5 : 1e9); if (L.lumi.visible !== vu) L.lumi.visible = vu;
    // (ses peintures et ses chevaux dans la lumière des ampoules : la couleur de ses seules matières ; aucune vraie lampe)
    const q = k * this.vif * n; L.mat.color.copy(BLANC).lerp(CHAUD, q); L.matP.color.copy(BLANC).lerp(CHAUD_P, q); if (this.matG) this.matG.color.copy(BLANC).lerp(CHAUD_G, q);
  }
  taches(t) { for (const g of this.gens) if (g.p.m.groupe.visible && g.F.m === undefined && !g.F.caisse) t.poser(g.p.pos.x, g.p.pos.z, 0.4, 0.4, 0, g.p.pos.y); }
  /* ---- le tour du joueur */
  offrir(o) { const h = this.c.hud; if (!o && !this.offre) return; this.offre = o; if (o) h.libeller(this.etq, o.txt); h.placer(this.etq, o ? o.x : 0, o ? o.y : 0, o ? o.z : 0, !!o); }
  chercher(ego) {
    const c = this.c, T0 = this.tour;
    if (T0) { if (T0.assis && !T0.fini && c.libre()) { const p = c.jeu.joueur.m.groupe.position; this.offrir({ txt: TX.etiquettes.descendre, x: p.x, y: p.y - 0.62, z: p.z }); } else this.offrir(null); return; }
    const a = this.L.acces, pres = !c.jeu.auVolant && !c.jeu.dedans && !c.gestes.actif && c.libre() && !c.jeu.joueur.service && Math.hypot(ego.x - a.x, ego.z - a.z) < 2.3;
    if (!pres) { this.accueilli = this.accueilli && Math.hypot(ego.x - a.x, ego.z - a.z) < 12; return this.offrir(null); }
    if (!this.accueilli && this.ouvert && this.gens[0] && this.gens[0].vu) { this.accueilli = true; c.hud.bulle(this.bulleF, TX.accueil[this.phrase++ % TX.accueil.length], 4, TX.foraine); this.gens[0].p.saluer(); }
    this.offrir({ txt: TX.etiquettes.monter, x: a.x + (M.x - a.x) * 0.3, y: 2.3, z: a.z + (M.z - a.z) * 0.3 });
  }
  agir() {
    if (this.tour) { if (this.offre) this.descendre(); return true; }
    if (!this.offre || this.c.gestes.actif) return false;
    if (!this.ouvert) { this.c.hud.dire(TX.ferme); return true; }
    this.monter(); return true;
  }
  descendre() { const T0 = this.tour; if (T0 && T0.assis && !T0.fini) { T0.fini = true; if (this.marche) { this.cible = null; this.arreter(); } } }
  monter() {
    const c = this.c, j = c.jeu.joueur, L = this.L, T0 = this.tour = { t: 0, assis: false, fini: false, m: null, a0: 0, sauteur: j.sauteur, k: 0, de: new THREE.Vector3(), h: 0 };
    c.ctrl.relacher(); this.offrir(null); j.outil = null; j.danse = null; this.vue = 0; this.camPrete = false; if (this.marche) this.arreter(); c.ctrl.cam.x = c.ctrl.cam.y = 0;
    const versLe = (r, da) => ({ x: M.x + Math.sin(M.acces + da) * r, z: M.z + Math.cos(M.acces + da) * r });
    // marcher à travers la marche et le plancher : ses collisions levées pour lui seul
    const pas = (r, da, v) => ({ maj: (dt, t) => { this.avancer(dt); const q = versLe(r, da), dx = q.x - j.pos.x, dz = q.z - j.pos.z, d = Math.hypot(dx, dz); T0.t += dt; j.sauteur = false; if (d < 0.09 || T0.t > 4) return true; j.update(dt, dx / d, dz / d, 0.5, false, LIBRE, t, Math.min(v, 0.35 + d * 2)); return false; } });
    const debut = f => ({ action: () => { T0.t = 0; f && f(); } });
    c.gestes.lancer([
      ...c.gestes.allerA(() => L.acces, () => L.acces.h),
      // on attend qu'il s'arrête, une monture libre devant la marche
      { maj: (dt, t) => { this.avancer(dt); c.gestes.immobile(dt, t); return !this.marche; } },
      debut(() => { L.etage.monte = true; T0.m = MONTURES[this.devant()]; const m = j.m.maillage; T0.mat = m.material; m.material = this.chaude(m.material); }), pas(2.52, 0.02, 1.2),
      debut(() => { T0.de.copy(j.m.groupe.position); T0.h = j.h; }), this.enSelle(T0, 1),
      { action: () => { T0.assis = true; T0.t = 0; T0.a0 = this.a; this.marche = true; this.cible = null; if (c.son.jouer) c.son.jouer('cloche-train'); this.c.hud.bulle(this.bulleF, TX.depart, 3, TX.foraine); } },
      { maj: (dt, t) => {
        const N0 = this.calme ? 2 : TOURS; T0.t += dt;
        if (!T0.fini && this.a - T0.a0 > (N0 - 0.75) * TAU) { T0.fini = true; T0.entier = true; this.cible = null; this.arreter(); }
        this.avancer(dt); this.asseoir(j, T0.m, 0, dt, t);
        return !this.marche;
      } },
      debut(() => { T0.assis = false; T0.de.set(M.x + Math.sin(M.acces) * 2.52, L.y0 + M.y, M.z + Math.cos(M.acces) * 2.52); T0.h = M.acces; }), this.enSelle(T0, -1),
      debut(() => { const g = T0.de; j.placer(g.x, g.z, M.acces, L.y0 + M.y); }), pas(3.5, 0, 1.2),
      ...c.gestes.allerA(() => L.acces, () => L.acces.h), // (il se retourne vers lui : la caméra derrière lui a le champ libre)
    ], () => this.fin());
  }
  // se mettre en selle (sens 1), en descendre (-1) : du plancher à l'assise, en passant la jambe
  enSelle(T0, sens) {
    const j = this.c.jeu.joueur, g = () => j.m.groupe;
    return { duree: this.calme ? 0.8 : 1.05, maj: (dt, t, u) => {
      const k = sens > 0 ? u : 1 - u; this.avancer(0); this.asseoir(j, T0.m, 0, 0, t);
      if (sens < 0 && k < 0.45) { j.jeu = null; j.assis = false; j.passager = false; }
      const p = g().position, q = T0.de, w = lisse(k), h = T0.h + Math.atan2(Math.sin(j.h - T0.h), Math.cos(j.h - T0.h)) * w; p.set(mix(q.x, p.x, w), mix(q.y, p.y, lisse(Math.min(1, k * 1.25))) + 0.16 * Math.sin(k * Math.PI), mix(q.z, p.z, w)); g().rotation.set(0, h, 0);
      if (sens > 0 || k >= 0.45) { j.h = j.hv = h; j.assis = true; j.sync(dt, t); } else { j.h = j.hv = h; j.assis = true; j.passager = true; j.jeu = null; j.siege = 0; j.sync(dt, t); }
      j.pos.set(p.x, p.y - 0.62 * w, p.z);
    } };
  }
  fin() {
    const c = this.c, j = c.jeu.joueur, T0 = this.tour, a = this.L.acces; this.L.etage.monte = false; this.tour = null; if (T0 && T0.mat) j.m.maillage.material = T0.mat; j.jeu = null; j.assis = false; j.passager = false; j.siege = 0; j.y0 = 0; j.sauteur = T0 ? T0.sauteur : true;
    j.placer(a.x, a.z, a.h, 0); c.cam.pret = false; this.minuterie = 10; succes.gagner('manege'); if (T0 && T0.entier) c.hud.bulle(this.bulleF, TX.fin, 3.5, TX.foraine);
  }
  /* ---- les vues du tour : de face, qui tourne avec lui (la place défile derrière) ; par-dessus l'épaule ; de la place */
  changer() { if (this.tVue > 0) return; this.vue = (this.vue + 1) % 3; this.tVue = 0.45; this.camPrete = false; }
  camera(dt) {
    const T0 = this.tour, c = this.c; if (!T0) return false;
    const cam = c.camera, C = c.cam, ct = c.ctrl, assis = T0.assis, haut = cam.aspect < 0.8;
    this.tVue -= dt; const g = ct.cam; if (Math.abs(g.x) + Math.abs(g.y) > 0.12 || Math.abs(ct.kcam) + Math.abs(ct.kcamY) > 0.5 || g.recentrer) { if (assis) this.changer(); g.x = g.y = 0; g.recentrer = false; } else { g.x *= Math.max(0, 1 - 3 * dt); g.y *= Math.max(0, 1 - 3 * dt); }
    g.zoom = 1;
    let v = !assis || (T0.t < 2 && this.vue === 0) ? 3 : this.calme ? (this.vue + 2) % 3 : this.vue, fov = 0;
    if (v !== this.vueP) { this.vueP = v; this.camPrete = false; }
    if (v > 1) {
      // de la place : devant lui, l'église et le sapin derrière ; pour monter, plus près de la marche
      if (v === 2) { const b = 0.62 + 0.05 * Math.sin(T0.t * 0.14); vp.set(M.x + Math.sin(b) * (haut ? 11.5 : 8.6), 2.5, M.z + Math.cos(b) * (haut ? 11.5 : 8.6)); vr.set(M.x, haut ? 2.7 : 2.55, M.z); }
      else { const b = M.acces + 0.66; vp.set(M.x + Math.sin(b) * 6.4, 2.35, M.z + Math.cos(b) * 6.4); const p = c.jeu.joueur.m.groupe.position; vr.set(mix(M.x, p.x, 0.75), 1.45, mix(M.z, p.z, 0.75)); }
      fov = haut ? 6 : 2;
    } else {
      const m = T0.m, a = this.a + m.a, p = c.jeu.joueur.m.groupe.position, y = this.L.y0 + M.y + SELLE;
      if (v === 0) { const b = a + 0.5, r = 4.1; vp.set(M.x + Math.sin(b) * r, y + 0.72, M.z + Math.cos(b) * r); vr.set(mix(M.x, p.x, 0.93), y + 0.42 + 0.35 * (p.y - y), mix(M.z, p.z, 0.93)); fov = haut ? 16 : 6; }
      else { const b = a - 0.62, r = 2.5, f = a + 0.75; vp.set(M.x + Math.sin(b) * r, y + 1.02, M.z + Math.cos(b) * r); vr.set(M.x + Math.sin(f) * 2.7, y + 0.5, M.z + Math.cos(f) * 2.7); fov = haut ? 14 : 10; }
    }
    const f = this.camPrete ? 1 - Math.exp(-dt * (v > 1 ? 3 : 14)) : 1; this.camPrete = true;
    // (les vues qui tournent avec lui suivent son angle sans retard : lissées dans son repère, l'image ne tremble pas)
    if (v > 1) { C.pos.lerp(vp, f); C.regard.lerp(vr, f); } else { C.pos.copy(vp); C.regard.copy(vr); }
    cam.position.copy(C.pos); cam.lookAt(C.regard); if (Math.abs(cam.fov - C.fovBase - fov) > 0.02) { cam.fov = C.fovBase + fov; cam.updateProjectionMatrix(); } C.fovPose = cam.fov;
    return true;
  }
}
