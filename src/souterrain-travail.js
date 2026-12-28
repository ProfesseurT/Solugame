// Ce qui se travaille aux Caves du domaine, et ce que raconte le petit train (28/12/2026 ; Teddy : « [ça] manque d'endroits de
// travail. on y dépose des tonneaux pour de l'élevage, des palox de bouteille aussi, beaucoup beaucoup » ; « cette partie
// didactique montre l'histoire des caves de tuffeau de la Loire et de la fabrication du vin »).
//   rue, futs, tirage, atelier  la rue de manutention au sud du dépôt, le chai d'élevage, la cave des bouteilles, l'atelier
//   niches                      les sept scènes de plus le long de la voie du petit train
// Le plan : souterrain-plan.js. Les pièces de base (casier, arche, mannequin...) : souterrain-decor.js. Tout d'après la place.
import { B, C, S as BOULE, T, teinter, indexer, fusion, tournerY, deplacer } from './modeles.js';
import { barre, geoCarton, Atelier } from './engins.js';
import { YS, SALLES as PLAN, net } from './souterrain-plan.js';
import { casier, arche, foudre, mannequin, bloc, panneau, pied, surVoie, PRES } from './souterrain-decor.js';

const BOIS = '#6b4a30', BOIS2 = '#5b3a2a', BOIS3 = '#8d7c66', CLAIR = '#a97b4f', DOUELLE = '#6e4227', FER = '#25262a', FER2 = '#5c5f66', TAILLE = '#efe6d3', PIERRE = '#e3dac6', LAMPE = '#ffe1a0', CUIVRE = '#b06a3a', INOX = '#c9ccd1', VERRE = '#2c4636', JAUNE = '#d9a02e', LIE = '#7a2433';
const bois = (g, c = BOIS) => teinter(g, c, T.bois), pierre = (g, c = PIERRE) => teinter(g, c, T.pierre), peint = (g, c) => teinter(g, c, T.carrosserie), hz = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const fondre = L => indexer(fusion(net(L)), true);
// les rangs : leur milieu, de l'entrée vers le fond ; ceux de la cave des bouteilles, en miroir autour de x = 3
export const RANGS = [-8.2, -12.2, -16.2, -20.2, -24.2, -28.2, -32.2], miroir = x => 6 - x;
export const DEMI = [[432.1, 439.7], [452.3, 459.9]]; // (la moitié nord, la moitié sud ; l'allée entre les deux)
// le palox que porte le chariot (souterrain-vie.js : Cariste) : à l'atelier, au bout de l'allée des bouteilles
export const NAVETTE = { A: { x: 11.5, z: 470, h: Math.PI / 2 }, B: { x: 41.3, z: 446, h: Math.PI / 2 } };

/* ---------------------------------------------------------------- les pièces en nombre, légères */
let GF = null, GX = null, GY = null, GU = null;
// une barrique couchée (axe x), allégée : les cercles dans la forme même (160 triangles, contre 420)
export function geoFut() {
  if (GF) return GF; const g = [], X = [-0.47, -0.41, -0.22, -0.17, 0.17, 0.22, 0.41, 0.47], R = [0.3, 0.317, 0.35, 0.355, 0.355, 0.35, 0.317, 0.3];
  for (let k = 0; k < 7; k++) { const fer = k % 2 === 0 && k !== 3, c = k === 3 ? '#7a4a2c' : fer ? '#3a3a3e' : DOUELLE, m = C(R[k] + (fer ? 0.006 : 0), R[k + 1] + (fer ? 0.006 : 0), X[k + 1] - X[k], 12, c, (X[k] + X[k + 1]) / 2, 0, 0, 'x', 0, 0); g.push(fer ? m : bois(m, c)); }
  for (const s of [-1, 1]) g.push(bois(C(0.29, 0.29, 0.02, 12, CLAIR, s * 0.442, 0, 0, 'x', 0, s > 0 ? 1 : 2), CLAIR)); g.push(C(0.035, 0.035, 0.04, 6, '#c9b48a', 0, 0.36, 0)); return (GF = fondre(g));
}
// la face d'un palox plein (vers +x, large de w) : ses montants, ses lattes, ses patins, l'étiquette du lot ; derrière, les culs
// de bouteilles sont un pan de la texture (Piece.culs)
function geoFace(w) {
  const at = new Atelier(), c1 = '#c9a46a', c2 = '#b48c56', c3 = '#9c7646', q = (z0, z1, y0, y1, x, c, e = 0.03) => { at.quad([x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1], c, T.bois, [1, 0, 0]); at.quad([x - e, y1, z1], [x, y1, z1], [x, y1, z0], [x - e, y1, z0], c, T.bois, [0, 1, 0]); };
  for (const s of [-1, 1]) { q(s * (w / 2 - 0.035) - 0.035, s * (w / 2 - 0.035) + 0.035, 0.1, 0.76, 0.014, c3); }
  for (let k = 0; k < 4; k++) q(-w / 2 + 0.01, w / 2 - 0.01, 0.16 + k * 0.155, 0.225 + k * 0.155, 0.03, k % 2 ? c1 : c2);
  q(-w / 2, w / 2, 0.1, 0.13, 0.02, c2, 0.1); for (const s of [-1, 0, 1]) q(s * (w / 2 - 0.05) - 0.05, s * (w / 2 - 0.05) + 0.05, 0, 0.1, 0.02, c3, 0.1);
  at.quad([0.034, 0.32, -w * 0.18], [0.034, 0.32, -w * 0.18 - 0.17], [0.034, 0.45, -w * 0.18 - 0.17], [0.034, 0.45, -w * 0.18], '#f0ece4', T.lisse, [1, 0, 0]);
  return fondre(at.geos());
}
// un pupitre de remuage : deux planches qui se tiennent, les culs de bouteilles qui dépassent ; origine au sol, faces vers +x et -x
function geoPupitre() {
  if (GU) return GU; const g = [], a = 0.32; for (const s of [-1, 1]) {
    const P = B(0.045, 1.62, 0.74, '#8a6238', 0, 0.81, 0); P.rotateZ(s * a); P.translate(s * 0.53, 0, 0); g.push(bois(P, '#8a6238'));
    for (let r = 0; r < 7; r++) for (let k = 0; k < 5; k++) { const v = 0.26 + r * 0.2, b = C(0.04, 0.04, 0.13, 7, VERRE, 0.08, 0, 0, 'x', 0, 1); b.rotateZ(0.42); if (s < 0) b.rotateY(Math.PI); g.push(deplacer(b, s * (0.53 - Math.sin(a) * v + 0.02), Math.cos(a) * v, (k - 2) * 0.142)); }
  } g.push(bois(B(0.1, 0.05, 0.74, BOIS2, 0, 1.55, 0), BOIS2)); return (GU = fondre(g));
}

/* ---------------------------------------------------------------- un rang de barriques, un rang de palox */
// deux files de barriques bout à bout, en pyramide sur leurs chantiers
function rangFuts(q, L, x, [z0, z1], h) {
  const n = Math.floor((z1 - z0) / 0.76); for (const s of [-1, 1]) { for (let r = 0; r < h; r++) for (let k = 0; k < n - r; k++) L.push([x + s * 0.5, YS + 0.52 + r * 0.62, z0 + 0.38 + (k + r / 2) * 0.76, hz(k, r) > 0.5 ? 0 : Math.PI, 0]); for (const e of [-0.28, 0.28]) q.add(bois(B(0.13, 0.17, z1 - z0, BOIS, x + s * 0.5 + e, YS + 0.085, (z0 + z1) / 2))); }
  q.mur(x - 1.0, z0 - 0.05, x + 1.0, z1 + 0.05, 2.1);
}
// deux files de palox dos à dos, hautes de trois à cinq ; F : les faces longues, E : les bouts
function rangPalox(q, F, E, x, [z0, z1], h) {
  const n = Math.floor((z1 - z0) / 1.08), H = 0.78, dz = (z1 - z0) / n; for (let k = 0; k < n; k++) for (const s of [-1, 1]) {
    const z = z0 + (k + 0.5) * dz, m = Math.max(3, h - (hz(x + s, k) > 0.72 ? 1 : 0) - (hz(k, x * s) > 0.9 ? 1 : 0)), X = x + s * 0.63, f = X + s * 0.6, cap = s > 0 ? 0 : Math.PI, e = 0.02 * (hz(k * 3, x) - 0.5);
    q.add(teinter(B(1.1, m * H - 0.1, 0.94, '#17130f', X - s * 0.03, YS + m * H / 2, z), '#17130f', T.lisse), bois(B(1.18, 0.03, 0.98, BOIS3, X, YS + m * H + 0.005, z), BOIS3));
    for (let y = 0; y < m; y++) {
      const Y = YS + y * H; F.push([f + e, Y, z, cap]); const a = [f + e - s * 0.02, z + s * 0.48], b = [f + e - s * 0.02, z - s * 0.48]; q.culs(a, b, Y + 0.12, Y + 0.75);
      for (const t of [k === 0 ? -1 : 0, k === n - 1 ? 1 : 0]) if (t) { E.push([X, Y, z + t * 0.5, t > 0 ? -Math.PI / 2 : Math.PI / 2]); const zb = z + t * 0.48; q.culs([X - t * 0.58, zb], [X + t * 0.58, zb], Y + 0.12, Y + 0.75); }
    }
  }
  q.mur(x - 1.27, z0 - 0.05, x + 1.27, z1 + 0.05, 3.2);
}
const bandes = (q, pts) => { for (const w of [-0.92, 0.92]) for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, n = Math.max(1, Math.round(l / 1.8)); for (let k = 0; k < n; k++) { const t = (k + 0.5) * l / n, c = (i + k) % 2 ? '#d8c7aa' : '#e6d8bf'; q.add(pierre(B(0.86, 0.02, l / n - 0.04, c, ax + ux * t - uz * w, YS + 0.004 + 0.0008 * (i % 2), az + uz * t + ux * w, Math.atan2(ux, uz)), c)); } } };
const table = (q, x, z, w, d, h = 0.86, c = BOIS) => { q.add(bois(B(w, 0.06, d, c, x, YS + h, z), c)); for (const a of [-1, 1]) for (const b of [-1, 1]) q.add(bois(B(0.07, h, 0.07, BOIS2, x + a * (w / 2 - 0.08), YS + h / 2, z + b * (d / 2 - 0.07)), BOIS2)); q.mur(x - w / 2, z - d / 2, x + w / 2, z + d / 2, 1.0); };
const palette = (q, x, z, n = 1) => { for (let i = 0; i < n; i++) { const y = YS + i * 0.15; for (let k = 0; k < 5; k++) q.add(bois(B(1.2, 0.022, 0.13, '#a98d63', x, y + 0.13, z - 0.42 + k * 0.21), '#a98d63')); for (const k of [-0.54, 0, 0.54]) q.add(bois(B(0.1, 0.1, 0.96, '#8d7450', x + k, y + 0.065, z), '#8d7450')); } };
// un tuyau posé au sol, d'un point à l'autre
const tuyau = (q, P, c = LIE, r = 0.03) => { for (let i = 0; i < P.length - 1; i++) barre(q.at, [P[i][0], YS + (P[i][1] ?? r), P[i][2]], [P[i + 1][0], YS + (P[i + 1][1] ?? r), P[i + 1][2]], r, c, T.lisse); };
const bouteilles = (L, x, y, z) => { L.push(C(0.037, 0.037, 0.2, 8, VERRE, x, YS + y + 0.1, z), C(0.014, 0.034, 0.09, 8, VERRE, x, YS + y + 0.245, z)); return L; };
// une petite cuve d'inox sur roulettes, sa vanne, son échelle de niveau ; une pompe et son bac
function cuve(q, x, z, r = 0.55, h = 1.5) { q.add(C(r, r, h, 20, INOX, x, YS + 0.35 + h / 2, z), C(0.06, r, 0.16, 20, INOX, x, YS + 0.43 + h, z), C(0.16, 0.16, 0.05, 12, FER2, x, YS + 0.52 + h, z), C(0.03, 0.03, 0.2, 8, CUIVRE, x + r + 0.06, YS + 0.5, z, 'x')); for (const y of [0.42, 0.35 + h * 0.6, 0.31 + h]) q.add(C(r + 0.012, r + 0.012, 0.03, 20, '#9da2a9', x, YS + y, z, 'y', 0, 0)); for (let k = 0; k < 3; k++) { const a = k * 2.09; q.add(C(0.03, 0.03, 0.3, 6, FER2, x + Math.cos(a) * r * 0.8, YS + 0.2, z + Math.sin(a) * r * 0.8), C(0.07, 0.07, 0.05, 10, FER, x + Math.cos(a) * r * 0.8, YS + 0.07, z + Math.sin(a) * r * 0.8, 'x')); } q.mur(x - r, z - r, x + r, z + r, 1.9); }
function pompe(q, x, z) { q.add(peint(B(0.5, 0.05, 0.9, '#2f5d8a', x, YS + 0.2, z), '#2f5d8a'), C(0.15, 0.15, 0.42, 14, '#2f5d8a', x, YS + 0.4, z - 0.16, 'z'), C(0.13, 0.13, 0.2, 14, INOX, x, YS + 0.4, z + 0.18, 'z'), C(0.035, 0.035, 0.2, 8, INOX, x, YS + 0.58, z + 0.18)); for (const s of [-1, 1]) q.add(C(0.13, 0.13, 0.05, 12, FER, x + s * 0.28, YS + 0.13, z - 0.3, 'x')); q.at && barre(q.at, [x, YS + 0.24, z - 0.42], [x, YS + 0.95, z - 0.72], 0.02, FER2, T.lisse); q.mur(x - 0.3, z - 0.5, x + 0.3, z + 0.5, 0.5); }

export const TRAVAIL = {
  rue(q) {
    // la rue des Tonneliers : les arches, les deux bandes de dalles où roule le chariot, les casiers de garde le long des murs
    arche(q, 3, 422.3, false, 4, 4.2, 1.8); arche(q, -3.3, 446, true, 3.6, 3.6, 1.6); arche(q, 9.3, 446, true, 3.6, 3.6, 1.6); arche(q, 3, 464.8, false, 4, 4.2, 1.8);
    bandes(q, [[3, 418.4], [3, 466]]); bandes(q, [[0.8, 446], [-6, 446]]); bandes(q, [[5.2, 446], [12, 446]]);
    for (const [a, b] of [[424.2, 441.6], [450.6, 463]]) { casier(q, [-0.52, a], [-0.52, b], 3.9, [1, 0], 0.42); casier(q, [6.52, a], [6.52, b], 3.9, [-1, 0], 0.42); }
    panneau(q.P, 'enseigne-futs', 1.1, YS + 4.72, 421.88, 2.3, Math.PI); panneau(q.P, 'enseigne-tirage', 4.9, YS + 4.72, 421.88, 2.3, Math.PI);
    panneau(q.P, 'enseigne-futs', -2.88, YS + 4.45, 446, 2.6, Math.PI / 2); panneau(q.P, 'enseigne-tirage', 8.88, YS + 4.45, 446, 2.6, -Math.PI / 2); panneau(q.P, 'enseigne-atelier', 3, YS + 4.9, 464.38, 2.6, Math.PI);
    [[425.6, 6], [433, 0], [440, 5], [452.4, 3], [460, 1]].forEach(([z, i]) => { panneau(q.P, 'ardoise-' + i, -0.46, YS + 1.95, z, 0.8, Math.PI / 2); panneau(q.P, 'ardoise-' + ((i + 3) % 7), 6.46, YS + 1.95, z, 0.8, -Math.PI / 2); });
  },
  futs(q) {
    // le chai d'élevage : les rangs, de part et d'autre de l'allée ; les foudres au fond ; près de l'entrée, le rang où l'on ouille,
    // la cuve et la pompe du soutirage ; un coin de jarres de terre
    const L = [], h = q.S.c.bas ? 2 : 3; bandes(q, [[-6, 446], [-35, 446]]);
    RANGS.forEach((x, i) => DEMI.forEach((d, k) => { if ((i === 0 && k === 1) || (i === 6 && k === 0)) return; rangFuts(q, L, x, d, h); panneau(q.P, 'ardoise-' + [0, 1, 0, 5, 1, 0, 6][(i + k * 3) % 7], x, YS + 1.2, k ? d[0] - 0.1 : d[1] + 0.1, 0.84, k ? Math.PI : 0); }));
    { const x = -8.6, z0 = 452.3; for (let k = 0; k < 9; k++) L.push([x, YS + 0.52, z0 + 0.4 + k * 0.82, 0]); for (const e of [-0.28, 0.28]) q.add(bois(B(0.13, 0.17, 7.6, BOIS, x + e, YS + 0.085, 456))); q.mur(x - 0.5, 452.2, x + 0.5, 459.9, 0.95);
      for (const k of [2, 5]) q.add(C(0.09, 0.03, 0.14, 10, CUIVRE, x, YS + 0.98, z0 + 0.4 + k * 0.82), C(0.012, 0.012, 0.1, 6, CUIVRE, x, YS + 0.88, z0 + 0.4 + k * 0.82)); }
    cuve(q, -6.4, 452.6); pompe(q, -6.5, 454.6); tuyau(q, [[-5.8, 0.5, 452.6], [-5.7, 0.05, 453.4], [-5.9, 0.03, 454.3], [-6.5, 0.4, 454.9]]); tuyau(q, [[-6.5, 0.68, 454.8], [-6.7, 0.5, 455.5], [-7.0, 0.03, 456.3], [-7.4, 0.5, 457.0], [-8.4, 0.98, 457.3]]);
    q.instances(geoFut(), L, 'fûts');
    for (let k = 0; k < 8; k++) { const z = 436.2 + k * 2.8; foudre(q, -36.55, z, Math.PI); } q.mur(-38, 434.8, -35.3, 457.2, 2.7);
    { const J = []; for (let k = 0; k < 8; k++) J.push([-33.2 + (k % 2) * 2.0, YS, 432.9 + (k >> 1) * 1.85, k * 0.9]); const g = []; const R = [[0, 0.26], [0.25, 0.44], [0.7, 0.62], [1.1, 0.6], [1.45, 0.42], [1.58, 0.3], [1.66, 0.33]]; for (let k = 0; k < 6; k++) g.push(teinter(C(R[k + 1][1], R[k][1], R[k + 1][0] - R[k][0], 18, '#b5734c', 0, (R[k][0] + R[k + 1][0]) / 2, 0, 'y', 0, 0), k % 2 ? '#b5734c' : '#aa6a45', T.enduit)); g.push(bois(C(0.31, 0.31, 0.05, 16, CLAIR, 0, 1.67, 0), CLAIR), C(0.04, 0.04, 0.12, 8, INOX, 0, 1.75, 0)); q.instances(fondre(g), J, 'jarres'); for (const [x, , z] of J) q.mur(x - 0.6, z - 0.6, x + 0.6, z + 0.6, 1.7); }
    // l'escabeau et les ouillettes, le plateau de dégustation du maître de chai
    { const x = -26.2, z = 440.9; q.add(bois(C(0.33, 0.35, 0.9, 14, DOUELLE, x, YS + 0.45, z), DOUELLE), bois(C(0.42, 0.42, 0.04, 16, CLAIR, x, YS + 0.92, z), CLAIR), C(0.02, 0.02, 0.42, 6, '#cfd6d6', x + 0.1, YS + 1.0, z, 'x')); for (const [a, b] of [[-0.2, 0.1], [-0.05, -0.2], [0.16, 0.18]]) q.add(C(0.035, 0.022, 0.09, 8, '#cfd6d6', x + a, YS + 1.05, z + b), C(0.006, 0.03, 0.08, 6, '#cfd6d6', x + a, YS + 0.97, z + b)); q.mur(x - 0.42, z - 0.42, x + 0.42, z + 0.42, 0.95); }
  },
  tirage(q) {
    // la cave des bouteilles : les palox pleins, dos à dos ; près de l'entrée, les pupitres où l'on remue le crémant, puis les
    // tas sur lattes ; au fond, les casiers des vieux millésimes
    const F = [], E = [], h = 5; bandes(q, [[12, 446], [39.6, 446]]);
    RANGS.map(miroir).forEach((x, i) => DEMI.forEach((d, k) => { if (k === 1 && i < 4) return; rangPalox(q, F, E, x, d, h); panneau(q.P, 'ardoise-' + [3, 0, 1, 5, 6, 3, 0][(i + k * 3) % 7], x, YS + 2.02, k ? d[0] - 0.06 : d[1] + 0.06, 0.84, k ? Math.PI : 0); }));
    q.instances(GX || (GX = geoFace(1.0)), F, 'palox, faces'); q.instances(GY || (GY = geoFace(1.18)), E, 'palox, bouts');
    { const L = []; for (const x of [14.2, 18.2]) { for (let k = 0; k < 9; k++) L.push([x, YS, 452.8 + k * 0.83, 0]); q.mur(x - 0.62, 452.3, x + 0.62, 459.9, 1.4); } q.instances(geoPupitre(), L, 'pupitres'); panneau(q.P, 'ardoise-2', 14.2, YS + 1.2, 452.28, 0.8, Math.PI); panneau(q.P, 'ardoise-2', 18.2, YS + 1.2, 452.28, 0.8, Math.PI); }
    for (const x of [22.2, 26.2]) { const z0 = 452.4, z1 = 459.8, H = 2.3, LA = []; q.add(teinter(B(1.9, H - 0.1, z1 - z0 - 0.1, '#17130f', x, YS + H / 2 + 0.05, (z0 + z1) / 2), '#17130f', T.lisse)); q.culs([x + 0.98, z1], [x + 0.98, z0], YS + 0.1, YS + H); q.culs([x - 0.98, z0], [x - 0.98, z1], YS + 0.1, YS + H); q.culs([x - 0.98, z0 - 0.02], [x + 0.98, z0 - 0.02], YS + 0.1, YS + H); q.culs([x + 0.98, z1 + 0.02], [x - 0.98, z1 + 0.02], YS + 0.1, YS + H); // (les tas sur lattes)
      for (let r = 0; r < 20; r++) for (const s of [-1, 1]) LA.push([x + s * 0.985, YS + 0.1 + r * 0.116, (z0 + z1) / 2, 0]); q.instances(bois(B(0.03, 0.014, z1 - z0 + 0.05, CLAIR, 0, 0, 0), CLAIR), LA, 'lattes'); q.add(bois(B(2.1, 0.08, z1 - z0 + 0.1, BOIS, x, YS + 0.04, (z0 + z1) / 2)), bois(B(2.0, 0.03, z1 - z0, CLAIR, x, YS + H + 0.02, (z0 + z1) / 2), CLAIR)); for (const e of [-0.6, 0.2, 0.8]) q.add(bois(B(0.05, H, 0.04, CLAIR, x + e, YS + H / 2, z0 - 0.05), CLAIR)); q.mur(x - 1.05, z0 - 0.1, x + 1.05, z1 + 0.1, 2.3); panneau(q.P, 'ardoise-2', x, YS + 1.5, z0 - 0.1, 0.84, Math.PI); }
    casier(q, [43.55, 434], [43.55, 443], 3.9, [-1, 0], 0.42); casier(q, [43.55, 449], [43.55, 458], 3.9, [-1, 0], 0.42);
  },
  atelier(q) {
    // l'atelier : à l'ouest on lave les fûts ; au mur du sud l'établi et le mirage ; à l'est, les palox qui partent et ceux qui rentrent
    const CT = [], pile = (x, z, nx, nz, h) => { for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) for (let k = 0; k < h; k++) CT.push([x + (i - (nx - 1) / 2) * 0.44, YS + 0.145 + k * 0.32, z + (j - (nz - 1) / 2) * 0.34, 0.03 * Math.sin(i * 5 + j * 3 + k)]); };
    { const x = -5.4, z = 469.4, L = [[x, YS + 0.86, z, 0]]; // le laveur de fûts : son bâti, la grille d'eau, le dévidoir
      q.add(teinter(B(2.6, 0.03, 2.2, '#4b4e54', x, YS + 0.012, z), '#4b4e54', T.lisse)); for (let k = 0; k < 9; k++) q.add(B(2.5, 0.02, 0.05, FER2, x, YS + 0.035, z - 1 + k * 0.25)); for (const s of [-1, 1]) { q.add(peint(B(0.08, 0.5, 0.9, '#2f5d8a', x + s * 0.36, YS + 0.28, z), '#2f5d8a')); for (const e of [-1, 1]) q.add(C(0.06, 0.06, 0.1, 10, FER, x + s * 0.36, YS + 0.53, z + e * 0.24, 'x')); } q.add(C(0.02, 0.02, 0.6, 6, INOX, x, YS + 0.35, z)); q.mur(x - 0.55, z - 0.5, x + 0.55, z + 0.5, 1.2);
      for (let k = 0; k < 4; k++) L.push([-7.9, YS + 0.36, 466.6 + k * 0.76, 0]); for (let k = 0; k < 3; k++) L.push([-7.9, YS + 1.0, 466.98 + k * 0.76, 0]); q.mur(-8.5, 466.2, -7.4, 469.4, 1.4); for (let k = 0; k < 3; k++) L.push([-7.6 + k * 0.8, YS + 0.48, 476.6, 0, Math.PI / 2]); q.mur(-8.1, 476.2, -5.6, 477.1, 1.1); q.instances(geoFut(), L, 'fûts, atelier');
      q.add(C(0.34, 0.34, 0.2, 18, JAUNE, -8.75, YS + 1.5, 472.6, 'x'), C(0.4, 0.4, 0.03, 18, '#4b4e54', -8.62, YS + 1.5, 472.6, 'x'), C(0.3, 0.3, 0.02, 18, JAUNE, -8.6, YS + 1.5, 472.6, 'x'), C(0.07, 0.07, 0.06, 10, INOX, -8.58, YS + 1.5, 472.6, 'x'), C(0.4, 0.4, 0.03, 18, FER, -8.86, YS + 1.5, 472.6, 'x')); tuyau(q, [[-8.7, 1.2, 472.7], [-8.4, 0.1, 472.4], [-7.4, 0.03, 471.4], [-6.4, 0.03, 470.8], [-5.5, 0.3, 469.9]], JAUNE, 0.022); }
    // l'établi et son tableau d'outils, la table de mirage (une glace éclairée), l'étiqueteuse et ses cartons
    table(q, 0.2, 477.1, 2.6, 0.75); q.add(bois(B(2.6, 1.1, 0.05, '#8a6238', 0.2, YS + 1.85, 477.72), '#8a6238')); for (let k = 0; k < 9; k++) { const x = -0.9 + k * 0.28, l = 0.24 + 0.2 * hz(k); q.add(bois(B(0.035, l, 0.03, CLAIR, x, YS + 1.9, 477.67), CLAIR), B(0.12, 0.07, 0.035, k % 3 ? FER2 : '#a5392d', x, YS + 1.9 + l / 2, 477.66)); } q.add(peint(B(0.2, 0.18, 0.26, '#2f5d50', -0.8, YS + 0.98, 477), '#2f5d50'), C(0.1, 0.1, 0.12, 12, '#a5392d', 0.5, YS + 0.95, 477.1), bois(B(0.4, 0.12, 0.3, CLAIR, 1.05, YS + 0.95, 477.1), CLAIR));
    table(q, 4.6, 477.0, 2.2, 0.8); q.add(B(0.9, 0.6, 0.04, LAMPE, 4.6, YS + 1.28, 477.25), B(1.0, 0.05, 0.08, FER, 4.6, YS + 0.95, 477.25), B(1.0, 0.05, 0.08, FER, 4.6, YS + 1.6, 477.25)); { const g = []; for (let k = 0; k < 6; k++) bouteilles(g, 3.7 + k * 0.1 + (k > 2 ? 1.1 : 0), 0.89, 476.85); q.add(...g); }
    table(q, 8.6, 477.0, 2.4, 0.8); q.add(peint(B(0.7, 0.5, 0.5, '#e4e0d6', 8.2, YS + 1.14, 477.05), '#e4e0d6'), C(0.16, 0.16, 0.14, 16, '#f0ece4', 8.0, YS + 1.5, 477.05), C(0.12, 0.12, 0.14, 16, '#efe4c8', 8.45, YS + 1.5, 477.05), B(0.14, 0.05, 0.02, '#3ddc84', 8.4, YS + 1.2, 476.79)); { const g = []; for (let k = 0; k < 5; k++) bouteilles(g, 8.8 + k * 0.17, 0.89, 476.9 + 0.08 * (k % 2)); q.add(...g); }
    palette(q, 11.4, 476.9); pile(11.4, 476.9, 2, 2, 4); q.mur(10.8, 476.4, 12, 477.4, 1.5); palette(q, 12.9, 476.9); pile(12.9, 476.9, 2, 2, 2); q.mur(12.3, 476.4, 13.5, 477.4, 0.9);
    q.instances(geoCarton(), CT, 'cartons, atelier'); palette(q, -2.6, 476.9, 6); q.mur(-3.2, 476.4, -2, 477.4, 1);
    // les palox contre le mur de l'est, la borne de charge du chariot
    { const F = [], E = []; for (const z of [466.6, 473.4]) { const X = 13.6; for (let y = 0; y < 4; y++) { const Y = YS + y * 0.78; for (const e of [-0.54, 0.54]) { F.push([X - 0.6, Y, z + e, Math.PI]); q.culs([X - 0.58, z + e - 0.48], [X - 0.58, z + e + 0.48], Y + 0.12, Y + 0.75); } for (const t of [-1, 1]) { E.push([X, Y, z + t * 1.04, t > 0 ? -Math.PI / 2 : Math.PI / 2]); const zb = z + t * 1.02; q.culs([X - t * 0.58, zb], [X + t * 0.58, zb], Y + 0.12, Y + 0.75); } } q.add(teinter(B(1.1, 3.0, 1.94, '#17130f', X + 0.03, YS + 1.55, z), '#17130f', T.lisse), bois(B(1.2, 0.03, 2.1, BOIS3, X, YS + 3.13, z), BOIS3)); q.mur(X - 0.62, z - 1.06, X + 0.7, z + 1.06, 3.1); } q.instances(GX || (GX = geoFace(1.0)), F, 'palox, faces, atelier'); q.instances(GY || (GY = geoFace(1.18)), E, 'palox, bouts, atelier'); }
    q.add(peint(B(0.16, 1.1, 0.6, '#e4e0d6', 14.75, YS + 1.2, 470), '#e4e0d6'), B(0.02, 0.2, 0.3, '#26303f', 14.66, YS + 1.45, 470), B(0.02, 0.05, 0.05, '#3ddc84', 14.65, YS + 1.2, 470.15)); tuyau(q, [[14.6, 1.0, 470], [14.3, 0.4, 470.1], [14.4, 0.05, 470.5], [14.6, 0.9, 470.3]], FER, 0.022);
  },
};

/* ---------------------------------------------------------------- les scènes du petit train
   Une niche : un disque du plan ; son repère : l'origine au milieu, +z vers la voie, +x à droite de qui regarde depuis le fond.
   Elles se lisent dans l'ordre de la voie : la mer, les gabares, la vie dans la roche ; la vendange, la fermentation,
   l'élevage, la bulle. Textes : SOUTERRAIN.tableaux et .tour (textes.js), avec leurs sources. */
export const NICHES = ['mer', 'gabare', 'abri', 'pressoir', 'cuvier', 'eleve', 'lattes'];
const o1 = { x: 0, z: 0, h: 0 };
export function versVoie(nom) { const s = PLAN[nom]; surVoie(PRES(s.x, s.z), o1); return Math.atan2(o1.x - s.x, o1.z - s.z); }
function scene(q, nom, k, f) {
  const s = PLAN[nom], cap = versVoie(nom), co = Math.cos(cap), si = Math.sin(cap), M = (u, w) => [s.x + u * co + w * si, s.z - u * si + w * co];
  const N = { G: [], at: new Atelier(), M, cap, r: s.r, homme: (u, w, a, pose, outil) => { const [x, z] = M(u, w); mannequin(q, x, z, cap + a, pose, outil); }, bloc: (u, y, w, a, b, c, ry = 0) => { const [x, z] = M(u, w); bloc(q, x, y, z, a, b, c, cap + ry); }, inst: (geo, L, n) => q.instances(geo, L.map(([u, y, w, ry = 0, rz = 0, e = 1]) => { const [x, z] = M(u, w); return [x, YS + y, z, cap + ry, rz, e]; }), n) };
  f(N); for (const g of [...N.at.geos(), ...N.G]) q.add(deplacer(tournerY(g, cap), s.x, YS, s.z));
  const [x, z] = M(-2.5, 1.5); panneau(q.P, 'tableau-' + k, x + 0.03 * si, YS + 1.5, z + 0.03 * co, 1.5, cap + 0.35); pied(q, x, z, cap + 0.35);
}
export function niches(q) {
  const S = BOULE;
  scene(q, 'mer', 3, N => { // une mer : le fond de sable, des ammonites et des coquilles dans la paroi, des poissons de bois au plafond
    const am = (u, y, w, R, c) => { let p = null; for (let i = 0; i <= 26; i++) { const a = i * 0.52, r = R * Math.pow(0.9, i), P = [u + Math.cos(a) * r, y + Math.sin(a) * r, w]; if (p) barre(N.at, p, P, r * 0.36, i % 2 ? c : '#cdbb98', T.pierre); p = P; } };
    am(0.3, 2.1, -4.1, 0.85, '#e0cfae'); am(-1.9, 1.3, -3.6, 0.45, '#d5c3a0'); am(2.1, 1.2, -3.4, 0.5, '#d5c3a0'); am(1.6, 3.1, -3.7, 0.3, '#e0cfae');
    for (let k = 0; k < 9; k++) { const a = k * 0.7 - 2.8; N.G.push(pierre(S(0.16, TAILLE, a, 0.5 + 0.5 * hz(k), -3.4 - 0.4 * hz(k, 2), 1.2, 0.9, 0.35, 1), TAILLE)); }
    for (const [u, y, w, l, s] of [[-1.3, 2.9, -0.8, 1.0, 1], [0.6, 3.3, -1.7, 1.4, -1], [1.7, 2.6, -0.6, 0.8, 1], [-0.3, 2.3, -2.2, 0.7, -1]]) { const c = l > 1 ? '#5f7f8a' : '#8a9aa0'; N.at.poly([[-0.5, 0], [-0.2, -0.17], [0.25, -0.1], [0.5, -0.2], [0.44, 0], [0.5, 0.2], [0.25, 0.1], [-0.2, 0.17]].map(([a, b]) => [u + s * a * l, y + b * l, w]), c, T.bois, [0, 0, 1]); N.at.poly([[-0.5, 0], [-0.2, 0.17], [0.25, 0.1], [0.5, 0.2], [0.44, 0], [0.5, -0.2], [0.25, -0.1], [-0.2, -0.17]].map(([a, b]) => [u + s * a * l, y + b * l, w - 0.03]), c, T.bois, [0, 0, -1]); N.G.push(C(0.006, 0.006, 4.9 - y, 4, FER, u, (4.9 + y) / 2, w - 0.015, 'y', 0, 0)); }
    for (let k = 0; k < 7; k++) { const u = -2.4 + k * 0.8, w = -2.4 - 0.5 * hz(k, 5), n = 3 + (k % 3); for (let j = 0; j < n; j++) barre(N.at, [u, 0, w], [u + 0.28 * (j - (n - 1) / 2), 0.5 + 0.35 * hz(k, j), w + 0.1 * (j % 2)], 0.035, ['#b8705a', '#c79a6a', '#a8867a'][k % 3], T.pierre); }
  });
  scene(q, 'gabare', 4, N => { // la gabare : la coque plate, chargée de blocs, sa voile carrée, le marinier à la perche
    const c = '#6b4a30', P = [[-2.7, 0.75, 0.25], [-2.0, 0.55, 0.7], [1.9, 0.55, 0.72], [2.8, 0.95, 0.3]]; for (let k = 0; k < 3; k++) { const a = P[k], b = P[k + 1]; for (const s of [-1, 1]) for (const f of [1, -1]) N.at.quad([a[0], 0.06, s * a[2] * 0.75 - 1], [b[0], k === 2 ? 0.3 : 0.06, s * b[2] * 0.75 - 1], [b[0], b[1], s * b[2] - 1], [a[0], a[1], s * a[2] - 1], k % 2 ? c : '#5f412a', T.bois, [0, 0, s * f]); N.at.quad([a[0], 0.14, -a[2] * 0.75 - 1], [b[0], k === 2 ? 0.34 : 0.14, -b[2] * 0.75 - 1], [b[0], k === 2 ? 0.34 : 0.14, b[2] * 0.75 - 1], [a[0], 0.14, a[2] * 0.75 - 1], '#8d7c66', T.bois, [0, 1, 0]); }
    for (let k = 0; k < 9; k++) N.G.push(pierre(B(0.62, 0.36, 0.46, TAILLE, -0.4 + (k % 4) * 0.66 + (k > 7 ? 0.8 : 0), 0.32 + Math.floor(k / 4) * 0.37, -1.1 + 0.02 * k), k % 2 ? TAILLE : PIERRE)); barre(N.at, [-1.1, 0.1, -1], [-1.1, 4.0, -1], 0.06, BOIS2, T.bois); barre(N.at, [-2.4, 3.7, -1], [0.4, 3.7, -1], 0.04, BOIS2, T.bois);
    for (let k = 0; k < 6; k++) { const y0 = 1.7 + k * 0.33, y1 = y0 + 0.33, b = t => 0.34 * Math.sin(Math.PI * t / 6); for (const f of [1, -1]) N.at.quad([-2.3, y0, -0.94 + b(k)], [0.3, y0, -0.94 + b(k)], [0.3, y1, -0.94 + b(k + 1)], [-2.3, y1, -0.94 + b(k + 1)], k % 2 ? '#e8dcc0' : '#e2d5b6', T.tissu, [0, 0, f]); }
    barre(N.at, [2.5, 0.0, 0.1], [2.2, 3.0, -1.0], 0.025, BOIS3, T.bois); for (const [u, w] of [[-2.2, 0.6], [0.2, 0.9], [2.2, 0.5], [-0.8, 1.3]]) N.at.quad([u - 1.3, 0.02, w], [u + 1.3, 0.02, w], [u + 1.1, 0.02, w + 0.22], [u - 1.1, 0.02, w + 0.22], '#6f8f97', T.lisse, [0, 1, 0]); N.homme(2.6, 0.3, -2.4, 'pousse'); });
  scene(q, 'abri', 5, N => { // la vie dans la roche : la cheminée et son feu, la table, le lit clos ; les caisses de champignons
    N.G.push(pierre(B(1.7, 1.5, 0.5, PIERRE, 0.2, 0.75, -4.2)), teinter(B(1.0, 0.95, 0.1, '#1b1613', 0.2, 0.48, -3.93), '#1b1613', T.lisse), pierre(B(2.0, 0.16, 0.7, TAILLE, 0.2, 1.55, -4.15), TAILLE), pierre(B(1.2, 1.6, 0.4, PIERRE, 0.2, 2.4, -4.2)), S(0.17, '#ff9a3c', 0.1, 0.24, -3.84, 1.2, 1.5, 0.5, 1), S(0.12, LAMPE, 0.3, 0.2, -3.8, 1, 1.6, 0.5, 1)); for (const u of [-0.05, 0.4]) N.G.push(bois(C(0.06, 0.06, 0.6, 8, BOIS2, u, 0.07, -3.8, 'x'), BOIS2));
    N.G.push(bois(B(1.5, 0.06, 0.75, CLAIR, -1.2, 0.74, -1.9), CLAIR), bois(B(1.3, 0.7, 0.08, BOIS, -1.2, 0.36, -1.9)), C(0.09, 0.06, 0.09, 12, '#c98f5a', -0.9, 0.82, -1.8), C(0.07, 0.08, 0.2, 10, '#8a5a3a', -1.5, 0.87, -2.0), bois(B(0.3, 0.12, 0.2, '#b98a4a', -1.2, 0.83, -1.75), '#b98a4a')); N.homme(-1.2, -2.7, 0, 'assis'); N.G.push(bois(B(0.9, 0.44, 0.34, BOIS2, -1.2, 0.22, -2.75), BOIS2));
    N.G.push(bois(B(0.1, 2.1, 1.9, BOIS, 3.35, 1.05, -2.0)), bois(B(1.0, 0.4, 1.9, BOIS, 2.85, 0.25, -2.0)), teinter(B(0.95, 0.18, 1.8, '#e8e2d5', 2.85, 0.54, -2.0), '#e8e2d5', T.tissu), teinter(B(0.97, 0.12, 1.2, LIE, 2.85, 0.62, -1.7), LIE, T.tissu));
    for (const u of [0.62, 2.18]) for (const w of [0.45, -0.75]) barre(N.at, [u, 0, w], [u, w > 0 ? 0.36 : 1.2, w], 0.035, BOIS2, T.bois); for (const u of [0.62, 2.18]) barre(N.at, [u, 0.05, 0.45], [u, 0.9, -0.75], 0.035, BOIS2, T.bois); // (l'étagère en gradins)
    for (let k = 0; k < 3; k++) { N.G.push(bois(B(1.5, 0.2, 0.5, BOIS3, 1.4, 0.12 + k * 0.42, 0.2 - k * 0.3), BOIS3)); for (let j = 0; j < 12; j++) N.G.push(S(0.05 + 0.02 * hz(j, k), '#f3ecdf', 0.76 + (j % 6) * 0.25, 0.25 + k * 0.42, 0.08 - k * 0.3 + (j > 5 ? 0.24 : 0), 1, 0.7, 1, 0)); } });
  scene(q, 'pressoir', 6, N => { // la vendange : le pressoir à vis, le jus qui coule au bac, les hottes et les caisses de raisin
    N.G.push(bois(B(2.2, 0.24, 2.0, BOIS, 0.2, 0.42, -1.7)), pierre(B(2.4, 0.3, 2.2, PIERRE, 0.2, 0.15, -1.7))); for (let k = 0; k < 26; k++) { const a = k * Math.PI / 13; N.G.push(bois(B(0.13, 1.15, 0.05, k % 2 ? CLAIR : '#9a6d42', 0.2 + Math.sin(a) * 0.82, 1.14, -1.7 + Math.cos(a) * 0.82, a), CLAIR)); } for (const y of [0.75, 1.5]) N.G.push(C(0.87, 0.87, 0.06, 26, FER, 0.2, y, -1.7, 'y', 0, 0));
    N.G.push(teinter(C(0.78, 0.78, 0.5, 20, '#8c9a4a', 0.2, 1.25, -1.7), '#8c9a4a', T.lisse), bois(C(0.76, 0.76, 0.12, 20, BOIS, 0.2, 1.58, -1.7)), bois(B(1.2, 0.2, 0.26, BOIS2, 0.2, 1.75, -1.7), BOIS2), C(0.07, 0.07, 2.4, 12, FER2, 0.2, 1.9, -1.7), C(0.17, 0.17, 0.18, 12, FER, 0.2, 2.15, -1.7)); barre(N.at, [-0.9, 2.15, -1.2], [1.5, 2.15, -2.3], 0.045, CLAIR, T.bois);
    N.G.push(B(0.16, 0.05, 0.4, CUIVRE, 0.2, 0.52, -0.6), C(0.32, 0.27, 0.4, 16, DOUELLE, 0.2, 0.2, -0.25), C(0.29, 0.29, 0.02, 16, '#c9b45a', 0.2, 0.39, -0.25)); N.homme(-1.2, -1.0, 1.9, 'pousse');
    for (const [u, w, c] of [[2.4, -0.8, '#4a2440'], [2.6, -1.9, '#9aa04a'], [2.0, 0.2, '#4a2440']]) { N.G.push(bois(B(0.7, 0.32, 0.5, BOIS3, u, 0.17, w), BOIS3)); for (let j = 0; j < 14; j++) N.G.push(S(0.075, c, u - 0.26 + (j % 5) * 0.13, 0.35 + 0.05 * hz(j, u), w - 0.15 + Math.floor(j / 5) * 0.15, 1, 1, 1, 0)); } });
  scene(q, 'cuvier', 7, N => { // la fermentation : la cuve de bois et son marchepied, celui qui enfonce le chapeau ; la cuve close et sa bonde
    const vat = (u, w, r, h) => { N.G.push(bois(C(r * 0.92, r, h, 26, DOUELLE, u, 0.3 + h / 2, w, 'y', 0, 0), DOUELLE)); for (const y of [0.2, 0.5, 0.85]) N.G.push(C(r * (1.01 - 0.08 * y), r * (1.015 - 0.08 * y), 0.07, 26, '#3a3a3e', u, 0.3 + h * y, w, 'y', 0, 0)); for (const a of [-0.6, 0.6]) N.G.push(bois(B(0.2, 0.3, r * 1.7, BOIS2, u + a * r, 0.15, w), BOIS2)); };
    vat(-0.2, -2.0, 1.15, 1.35); N.G.push(teinter(C(1.03, 1.03, 0.04, 24, '#5a1c30', -0.2, 1.52, -2.0), '#5a1c30', T.lisse)); for (let j = 0; j < 40; j++) { const a = j * 2.4, r = 0.95 * Math.sqrt((j + 0.5) / 40); N.G.push(S(0.09, j % 3 ? '#4a1a34' : '#6b2540', -0.2 + Math.cos(a) * r, 1.55, -2.0 + Math.sin(a) * r, 1, 0.6, 1, 0)); }
    N.G.push(bois(B(1.0, 0.08, 0.9, CLAIR, -1.95, 0.85, -2.1), CLAIR)); for (const a of [-0.4, 0.4]) for (const b of [-0.36, 0.36]) N.G.push(bois(B(0.08, 0.84, 0.08, BOIS, -1.95 + a, 0.42, -2.1 + b))); barre(N.at, [-1.45, 2.3, -2.0], [-0.35, 1.5, -1.95], 0.025, CLAIR, T.bois); N.G.push(bois(C(0.17, 0.17, 0.07, 12, BOIS, -0.3, 1.55, -1.95)));
    { const [x, z] = N.M(-1.95, -2.1), n = q.G.length; mannequin(q, x, z, N.cap + Math.PI / 2, 'pousse'); for (let i = n; i < q.G.length; i++) q.G[i].translate(0, 0.88, 0); } // (celui-là est sur le marchepied)
    vat(2.3, -2.2, 0.85, 1.9); N.G.push(bois(C(0.8, 0.8, 0.06, 22, CLAIR, 2.3, 2.22, -2.2), CLAIR), C(0.05, 0.05, 0.16, 8, '#c9b48a', 2.3, 2.32, -2.2), C(0.03, 0.03, 0.16, 8, CUIVRE, 2.3, 0.6, -1.32, 'z')); for (let j = 0; j < 5; j++) N.G.push(S(0.03 + 0.012 * j, '#e8e2d5', 2.3 + 0.07 * Math.sin(j * 2), 2.45 + j * 0.13, -2.2, 1, 1, 1, 0)); });
  scene(q, 'eleve', 8, N => { // l'élevage : les fûts en pyramide, le foudre, celui qui ouille
    const L = []; for (let r = 0; r < 3; r++) for (let k = 0; k < 4 - r; k++) L.push([-0.9 + (k + r / 2) * 0.76, 0.52 + r * 0.62, -2.9, Math.PI / 2]); for (let k = 0; k < 3; k++) L.push([1.5 + k * 0.8, 0.52, -1.3, Math.PI / 2]); N.inst(geoFut(), L, 'fûts, tableau'); for (const w of [-0.28, 0.28]) N.G.push(bois(B(3.4, 0.17, 0.13, BOIS, 0.25, 0.085, -2.9 + w)), bois(B(2.6, 0.17, 0.13, BOIS, 2.3, 0.085, -1.3 + w)));
    N.homme(0.75, -1.2, 1.57, 'pousse'); N.G.push(C(0.1, 0.13, 0.28, 12, CUIVRE, 1.5, 1.08, -1.3), C(0.02, 0.02, 0.3, 6, CUIVRE, 1.62, 1.16, -1.3, 'x')); N.homme(-2.2, -1.6, 0.8, 'assis', 'lampe'); N.G.push(bois(C(0.24, 0.24, 0.44, 12, DOUELLE, -2.2, 0.22, -1.7), DOUELLE)); });
  scene(q, 'lattes', 9, N => { // la bulle : les pupitres et celui qui remue, le tas sur lattes, les bouteilles prêtes
    N.inst(geoPupitre(), [[-0.2, 0, -2.2, Math.PI / 2], [0.7, 0, -2.2, Math.PI / 2], [1.6, 0, -2.2, Math.PI / 2]], 'pupitres, tableau'); N.homme(0.5, -0.9, Math.PI, 'scie');
    { const V = []; for (let r = 0; r < 8; r++) for (let k = 0; k < 12; k++) V.push([2.3 + k * 0.1 + (r & 1) * 0.05 - 0.2, 0.16 + r * 0.1, -0.9, 0]); N.inst(fondre([C(0.044, 0.044, 0.3, 8, VERRE, 0, 0, 0, 'z')]), V, 'bouteilles, tableau'); for (let r = 0; r < 8; r++) N.G.push(bois(B(1.3, 0.016, 0.34, CLAIR, 2.68, 0.108 + r * 0.1, -0.9), CLAIR)); }
    N.G.push(bois(B(0.9, 0.06, 0.5, BOIS, -1.9, 0.8, -1.4)), bois(B(0.7, 0.78, 0.08, BOIS2, -1.9, 0.4, -1.4), BOIS2)); for (let k = 0; k < 4; k++) N.G.push(C(0.045, 0.045, 0.2, 10, VERRE, -2.2 + k * 0.2, 0.93, -1.4), C(0.015, 0.042, 0.1, 10, VERRE, -2.2 + k * 0.2, 1.08, -1.4), C(0.02, 0.018, 0.09, 8, '#d8b56a', -2.2 + k * 0.2, 1.16, -1.4)); });
}
