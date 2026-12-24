// Le jardin du Presbytère (27/12/2026). Teddy : « tu peux mettre Solumatic ailleurs aussi si elle est un peu trop collée à
// l'église, ça permettra de rendre plus réaliste les choses ». Les bureaux de Solumatic ont déménagé aux Coteaux, à
// l'entrée est de la commune (monde.js : SITE) ; leur ancien terrain, entre le chevet de l'église Saint-Vincent, les maisons
// de la venelle du Chevet, la route de la Garenne et la tonnellerie, est redevenu ce qu'il était avant la zone
// d'activités : le jardin du presbytère, ouvert à tous. Un jardin clos de murs de moellons : la promenade qui en fait le
// tour (là où passait la route du site), le bassin rond au milieu et ses quatre allées, le kiosque, les bancs, le cèdre,
// les tilleuls, la cabane du jardinier, le terrain de boules, deux tables. Trois entrées : la grande grille du sud, au
// bout de la rue de la zone ; la grille du nord, sur la route de la Garenne (tunnel.js : son embranchement) ; le portillon
// du chevet, au sud-ouest, d'où un sentier mène à la courette de la venelle du Chevet (vieuxbourg.js), donc au pied du
// chœur, à la rue du Chevet et au parvis.
//
// Le mobilier qu'on renverse est celui de l'ancien site, aux mêmes places, dans le même ordre et du même genre (dix
// lampadaires, cinq bornes, deux potelets, deux panneaux ; une corbeille, deux poubelles) : le registre de mobilier.js n'a
// pas bougé d'un numéro (les parties enregistrées, l'empreinte des bancs d'essai). Les places sont donc calculées comme
// avant, d'après l'ancien plan (ANCIEN : les mêmes expressions que monde.js et solumatic.js quand le bâtiment était là).
// Rien n'est tiré au sort. Ceux qui y vivent : habitants.js (quartier : les nœuds, les arêtes, le jardinier, la dame du
// banc, les promeneurs, les moineaux) ; textes.js (HABITANTS : isidore, leontine).
import { B, C, S, T, teinter, fusion } from './modeles.js';
import { cedre } from './arbres.js';
import { renversable } from './mobilier.js';
import { dalle, SOLS_Z } from './relief.js';
import { ferie } from './outils.js';

// l'ancien site de Solumatic (les mêmes expressions qu'alors : les places du mobilier, au centimètre)
const ANCIEN = (() => {
  const K = 1.3, XE = 226, ZS = -60, LU = 21.35, LV = 25.6, X = u => XE - K * u, Z = v => ZS - K * v;
  const x0 = X(LU), x1 = XE, z0 = Z(LV), z1 = ZS, ep = 0.3, X0 = x0 - ep, X1 = x1 + ep, Z0 = z0 - ep, Z1 = z1 + ep, L = 6, R = 6;
  const o = X0 - 2.5 - L / 2, e = X1 + 3 + L / 2, n = Z0 - 2.5 - L / 2, s = Z1 + 2.5 + L / 2;
  return { X, Z, X0, X1, Z0, Z1, L, R, o, e, n, s, entree: +Z(7.03).toFixed(2), rue: 208.5, park1: s + L / 2 + 5, cl: { o: o - L / 2 - 4, n: n - L / 2 - 4, e: 247, s: -44.6 } };
})();
// le plan du jardin : l'enceinte, les trois entrées, la promenade (son axe : celui de l'ancienne route), le bassin, le kiosque
export const JARDIN = (() => {
  const A = ANCIEN, cx = (A.o + A.e) / 2, cz = (A.n + A.s) / 2;
  return {
    x0: A.cl.o, x1: A.cl.e, z0: A.cl.n, z1: A.cl.s, o: A.o, e: A.e, n: A.n, s: A.s, R: A.R, large: 3.2,
    sud: { x: A.rue, z: A.cl.s, l: 6 }, nord: { x: A.rue, z: A.cl.n, l: 6 }, chevet: { x: 187.6, z: A.cl.s, l: 1.5 },
    bassin: { x: cx, z: cz, r: 3.6, tour: 6.3 }, kiosque: { x: 221.6, z: -88.4, r: 3.1 }, cabane: { x0: 199.4, z0: -95.5, x1: 203.6, z1: -92.7 },
    boules: { x0: 239.2, z0: -93.5, x1: 242.4, z1: -80.5 },
  };
})();
// le tour de la promenade, décalé de d vers l'extérieur : du milieu du côté sud vers l'est (comme l'ancienne route)
export function tourJardin(d = 0, q = 6) {
  const { o, e, n, s, R } = JARDIN, P = [[ANCIEN.rue, s + d]];
  const arc = (ax, az, a0, a1) => { for (let k = 0; k <= q; k++) { const a = (a0 + (a1 - a0) * k / q) * Math.PI / 180; P.push([ax + (R + d) * Math.cos(a), az + (R + d) * Math.sin(a)]); } };
  arc(e - R, s - R, 90, 0); arc(e - R, n + R, 360, 270); arc(o + R, n + R, 270, 180); arc(o + R, s - R, 180, 90);
  P.push([ANCIEN.rue, s + d]);
  return P;
}

const MOELLON = '#c7b593', CHAPERON = '#d9cdb2', TUF = '#ebe0c6', STAB = '#cfc1a0', FONTE = '#25262a', LAMPE = '#ffe1a0', EAU = '#4f93b8', BOIS = '#6b4a30', BANC = '#7a4a2a';
const ARD = '#5d626e', TERRE = '#5b4636', BUIS = '#35502f', IF = '#2c4a2c', VERT = '#2f5d50', PIERRE = '#e3dac6';

/* K : { L (le décor du quartier), D (les petits détails, de près), boites ([x0, z0, x1, z1, h] : posées plus tard), bas (de
   même, celles des murs : elles n'arrêtent pas la caméra), plan, rect,
   contact, planter, panneau, pique (une table de pique-nique), dalle4, dallesDe, feuille (un feuillage qui bouge au vent) }.
   Rend lieux.jardin. */
export function construireJardin(K) {
  const { L, D, boites, bas, plan, rect, contact, planter, panneau, pique, dalle4, dallesDe, feuille } = K;
  const A = ANCIEN, J = JARDIN, sols = [], bancs = [], reperes = [];
  const sol = (x0, z0, x1, z1, c = STAB, nature = 'gravier', y = 0.1) => { sols.push(B(x1 - x0, y, z1 - z0, c, (x0 + x1) / 2, 0, (z0 + z1) / 2)); rect(x0, z0, x1, z1, '#d8cba8'); SOLS_Z.push([x0, z0, x1, z1, nature]); };

  /* -- l'enceinte : des murs de moellons sous un chaperon de tuffeau (2,2 m à l'ouest, derrière les maisons de la venelle ;
     1,7 m à l'est et au sud) ; au nord, sur la route de la Garenne, un mur bahut et sa grille de fer : on voit le jardin
     en passant. Les entrées : des piliers de tuffeau coiffés d'une boule, les vantaux de fer ouverts vers le dedans. */
  const mur = (x0, z0, x1, z1, h) => {
    const w = x1 - x0, d = z1 - z0, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
    L.push(B(w, h, d, MOELLON, mx, h / 2, mz), B(w + (w > d ? 0.04 : 0.14), 0.1, d + (d > w ? 0.04 : 0.14), CHAPERON, mx, h + 0.05, mz));
    contact.jupe(x0, z0, x1, z1, 0.9, 0.42); bas.push([x0, z0, x1, z1, h <= 1.0 ? h + 0.1 : 0]);
    plan.push({ t: 'l', pts: w > d ? [[x0, mz], [x1, mz]] : [[mx, z0], [mx, z1]], c: '#8f8266', w: 0.6 });
  };
  const pilier = (x, z, h = 2.5, l = 0.62) => {
    L.push(B(l, h, l, TUF, x, h / 2, z), B(l + 0.14, 0.12, l + 0.14, CHAPERON, x, h + 0.06, z), B(l + 0.1, 0.3, l + 0.1, CHAPERON, x, 0.15, z), S(0.21, TUF, x, h + 0.33, z));
    boites.push([x - l / 2, z - l / 2, x + l / 2, z + l / 2]);
  };
  // un vantail de fer forgé, ouvert : du gond (x, z) sur lg mètres vers (dx, dz) ; un cadre, des barreaux, des pointes
  const vantail = (x, z, dx, dz, lg, h = 2.0) => {
    const mx = x + dx * lg / 2, mz = z + dz * lg / 2, ew = Math.abs(dx) > 0.5, n0 = L.length;
    for (const y of [0.18, h * 0.55, h]) L.push(ew ? B(lg, 0.05, 0.04, FONTE, mx, y, mz) : B(0.04, 0.05, lg, FONTE, mx, y, mz));
    for (let k = 0; k <= Math.round(lg / 0.16); k++) { const t = k / Math.round(lg / 0.16) * lg; L.push(B(0.022, h + 0.12, 0.022, FONTE, x + dx * t, (h + 0.12) / 2 + 0.1, z + dz * t)); }
    L.push(fusion(L.splice(n0)));
    boites.push(ew ? [Math.min(x, x + dx * lg), z - 0.06, Math.max(x, x + dx * lg), z + 0.06] : [x - 0.06, Math.min(z, z + dz * lg), x + 0.06, Math.max(z, z + dz * lg)]);
  };
  const ep = 0.4, xo = J.x0, xe = J.x1, zn = J.z0, zs = J.z1;
  // l'ouest (derrière les maisons), l'est
  mur(xo - ep / 2, zn, xo + ep / 2, zs, 2.2); mur(xe - ep / 2, zn, xe + ep / 2, zs, 1.7);
  // le sud : du coin au portillon du chevet, du portillon à la grande grille, de la grille au coin de l'est
  const Gs = J.sud, Gn = J.nord, Gc = J.chevet;
  mur(xo + ep / 2, zs - ep / 2, Gc.x - Gc.l / 2 - 0.2, zs + ep / 2, 1.7); mur(Gc.x + Gc.l / 2 + 0.2, zs - ep / 2, Gs.x - Gs.l / 2 - 0.62, zs + ep / 2, 1.7); mur(Gs.x + Gs.l / 2 + 0.62, zs - ep / 2, xe - ep / 2, zs + ep / 2, 1.7);
  for (const c of [-1, 1]) { pilier(Gs.x + c * (Gs.l / 2 + 0.31), zs); vantail(Gs.x + c * Gs.l / 2, zs - 0.35, 0, -1, 2.9); pilier(Gc.x + c * (Gc.l / 2 + 0.2), zs, 1.95, 0.4); }
  vantail(Gc.x - Gc.l / 2, zs - 0.25, 0, -1, 1.4, 1.5);
  // le nord : le mur bahut et sa grille (des barreaux entre des poteaux à pointe, deux lisses), de part et d'autre de l'entrée
  for (const [a, b] of [[xo + ep / 2, Gn.x - Gn.l / 2 - 0.62], [Gn.x + Gn.l / 2 + 0.62, xe - ep / 2]]) {
    const lg = b - a, mx = (a + b) / 2, n0 = L.length;
    L.push(B(lg, 0.8, 0.36, MOELLON, mx, 0.4, zn), B(lg + 0.04, 0.1, 0.44, CHAPERON, mx, 0.85, zn));
    for (const y of [1.05, 1.82]) L.push(B(lg, 0.045, 0.035, FONTE, mx, y, zn));
    const np = Math.round(lg / 2.4);
    for (let k = 0; k <= np; k++) { const x = a + 0.1 + k * (lg - 0.2) / np; L.push(B(0.06, 1.25, 0.06, FONTE, x, 1.5, zn), C(0, 0.045, 0.14, 4, FONTE, x, 2.19, zn)); }
    L.push(fusion(L.splice(n0 + 2)));
    for (let x = a + 0.2; x < b - 0.1; x += 0.2) D.push(B(0.02, 0.95, 0.02, FONTE, x, 1.42, zn));
    contact.jupe(a, zn - 0.18, b, zn + 0.18, 0.9, 0.4); bas.push([a, zn - 0.18, b, zn + 0.18]);
    plan.push({ t: 'l', pts: [[a, zn], [b, zn]], c: '#8f8266', w: 0.6 });
  }
  for (const c of [-1, 1]) { pilier(Gn.x + c * (Gn.l / 2 + 0.31), zn); vantail(Gn.x + c * Gn.l / 2, zn + 0.35, 0, 1, 2.9); }

  /* -- les allées de stabilisé : la promenade (un quadrilatère par côté et par quinzième de virage), les deux avenues des
     grilles, le sentier du portillon du chevet, le rond du bassin (seize pans) et ses quatre allées, le tour du kiosque */
  {
    const d = J.large / 2, P0 = tourJardin(-d), P1 = tourJardin(d);
    for (let i = 1; i < P0.length; i++) sols.push(dalle4([P0[i - 1], P0[i], P1[i], P1[i - 1]], 0.05, STAB));
    plan.push({ t: 'l', pts: tourJardin(0, 4), c: '#d8cba8', w: J.large });
    SOLS_Z.push([J.o - d, J.n - d, J.o + d, J.s + d, 'gravier'], [J.e - d, J.n - d, J.e + d, J.s + d, 'gravier'], [J.o - d, J.n - d, J.e + d, J.n + d, 'gravier'], [J.o - d, J.s - d, J.e + d, J.s + d, 'gravier']);
    sol(Gs.x - 2.4, J.s + d, Gs.x + 2.4, zs + 0.2); sol(Gn.x - 2.4, zn - 0.2, Gn.x + 2.4, J.n - d);
    // le sentier du chevet : du portillon vers le nord, puis à l'est jusqu'à la promenade ; dehors, jusqu'à la courette
    sol(Gc.x - 0.8, -60.9, Gc.x + 0.8, zs + 0.2); sol(Gc.x + 0.8, -60.9, J.o - d, -59.3);
    sol(Gc.x - 0.8, zs + 0.2, Gc.x + 0.8, -39.9, '#b1a58f', 'paves'); sol(184.9, -41.5, Gc.x - 0.8, -39.9, '#b1a58f', 'paves');
    // le rond du bassin : une couronne de seize pans, du bord de la margelle au tour
    const Bq = J.bassin, pt = (r, k) => { const a = k / 16 * 2 * Math.PI; return [Bq.x + r * Math.cos(a), Bq.z + r * Math.sin(a)]; };
    for (let k = 0; k < 16; k++) sols.push(dalle4([pt(Bq.r + 0.25, k), pt(Bq.tour, k), pt(Bq.tour, k + 1), pt(Bq.r + 0.25, k + 1)], 0.05, STAB));
    plan.push({ t: 'o', x: Bq.x, z: Bq.z, r: (Bq.r + Bq.tour) / 2, c: '#d8cba8', w: Bq.tour - Bq.r }); SOLS_Z.push([Bq.x - Bq.tour, Bq.z - Bq.tour, Bq.x + Bq.tour, Bq.z + Bq.tour, 'gravier']);
    const t = Bq.tour - 0.15;
    sol(Bq.x - 1.2, J.n + d, Bq.x + 1.2, Bq.z - t); sol(Bq.x - 1.2, Bq.z + t, Bq.x + 1.2, J.s - d); sol(J.o + d, Bq.z - 1.2, Bq.x - t, Bq.z + 1.2); sol(Bq.x + t, Bq.z - 1.2, J.e - d, Bq.z + 1.2);
    // (le palier du banc de l'est, entre les deux potelets)
    sol(A.X1 + 0.4, A.entree - 1.25, J.e - d, A.entree + 1.25, '#b1a58f', 'paves');
  }

  /* -- le bassin : la margelle de tuffeau (vingt pierres), l'eau, la vasque du milieu sur son pied, son jet immobile */
  {
    const { x, z, r } = J.bassin;
    for (let k = 0; k < 20; k++) { const a = (k + 0.5) / 20 * 2 * Math.PI; L.push(B(2 * Math.PI * r / 20 + 0.08, 0.5, 0.42, TUF, x + r * Math.cos(a), 0.25, z + r * Math.sin(a), Math.PI / 2 - a)); }
    for (let k = 0; k < 20; k++) { const a = (k + 0.5) / 20 * 2 * Math.PI; L.push(B(2 * Math.PI * (r + 0.02) / 20 + 0.1, 0.07, 0.52, CHAPERON, x + (r + 0.02) * Math.cos(a), 0.535, z + (r + 0.02) * Math.sin(a), Math.PI / 2 - a)); }
    L.push(C(r - 0.18, r - 0.18, 0.36, 20, EAU, x, 0.18, z), C(0.34, 0.46, 0.9, 10, TUF, x, 0.45, z), C(0.95, 0.3, 0.22, 12, TUF, x, 1.0, z), C(0.86, 0.86, 0.03, 12, EAU, x, 1.1, z), C(0.1, 0.16, 0.5, 8, TUF, x, 1.3, z), S(0.14, TUF, x, 1.62, z));
    // (six boîtes inscrites dans le rond de la margelle, un coin tous les 15 degrés : on n'y entre pas, on ne bute pas sur du
    // vide ; basses, elles n'arrêtent pas la caméra)
    { const Rb = (r + 0.29) / Math.cos(7.5 * Math.PI / 180); for (const a of [7.5, 22.5, 37.5, 52.5, 67.5, 82.5]) { const kx = Math.cos(a * Math.PI / 180), kz = Math.sin(a * Math.PI / 180); bas.push([x - Rb * kx, z - Rb * kz, x + Rb * kx, z + Rb * kz, 0]); } }
    contact.tache(x, z, r + 0.5, r + 0.5, 0.2);
    reperes.push({ id: 'jardin-bassin', nom: 'Le bassin du jardin', genre: 'lieu', x: x, z: z + J.bassin.tour - 1 });
  }

  /* -- le kiosque, dans le carré du nord-est : un soubassement à huit pans, trois marches au sud-ouest, huit poteaux de
     fonte, les garde-corps, le toit d'ardoise en pavillon, son épi ; on y monte (relief.js : dalle) */
  {
    const { x, z, r } = J.kiosque, H = 0.54, am = Math.PI * 0.75; // (les marches : vers le bassin)
    L.push(C(r, r + 0.08, H, 8, TUF, x, H / 2, z, 'y', Math.PI / 8), C(r + 0.12, r + 0.12, 0.06, 8, CHAPERON, x, H + 0.01, z, 'y', Math.PI / 8));
    const c = r * Math.cos(Math.PI / 8) - 0.15; dalle([[x - c, z - c], [x + c, z - c], [x + c, z + c], [x - c, z + c]], H + 0.04);
    const ux = Math.cos(am), uz = Math.sin(am);
    for (let k = 0; k < 3; k++) {
      const dd = r * Math.cos(Math.PI / 8) + 0.2 + k * 0.34, y = H - (k + 1) * H / 3, mx = x + ux * dd, mz = z + uz * dd;
      L.push(B(2.0, y + 0.04, 0.36, CHAPERON, mx, (y + 0.04) / 2, mz, Math.PI / 2 - am));
      dalle([[mx - 0.95, mz - 0.95], [mx + 0.95, mz - 0.95], [mx + 0.95, mz + 0.95], [mx - 0.95, mz + 0.95]], y + 0.04);
    }
    const n0 = L.length;
    for (let k = 0; k < 8; k++) {
      const a = Math.PI / 8 + k * Math.PI / 4, px = x + (r - 0.22) * Math.cos(a), pz = z + (r - 0.22) * Math.sin(a);
      L.push(C(0.05, 0.065, 2.7, 8, VERT, px, H + 1.35, pz), C(0.09, 0.09, 0.14, 8, VERT, px, H + 0.07, pz));
      // le garde-corps du pan suivant (pas devant les marches), la frise sous le toit
      const b = a + Math.PI / 4, qx = x + (r - 0.22) * Math.cos(b), qz = z + (r - 0.22) * Math.sin(b), mx = (px + qx) / 2, mz = (pz + qz) / 2, lg = Math.hypot(qx - px, qz - pz), rot = Math.atan2(qx - px, qz - pz) + Math.PI / 2;
      const devant = Math.abs(Math.atan2(Math.sin(a + Math.PI / 8 - am), Math.cos(a + Math.PI / 8 - am))) < 0.3;
      if (!devant) { L.push(B(lg, 0.05, 0.05, VERT, mx, H + 0.92, mz, rot), B(lg, 0.04, 0.04, VERT, mx, H + 0.2, mz, rot)); for (let j = 1; j < 8; j++) D.push(B(0.02, 0.72, 0.02, VERT, px + (qx - px) * j / 8, H + 0.56, pz + (qz - pz) * j / 8)); boites.push([Math.min(px, qx) - 0.05, Math.min(pz, qz) - 0.05, Math.max(px, qx) + 0.05, Math.max(pz, qz) + 0.05]); }
      L.push(B(lg, 0.16, 0.04, '#e9e2d2', mx, H + 2.62, mz, rot));
      boites.push([px - 0.08, pz - 0.08, px + 0.08, pz + 0.08]);
    }
    L.push(C(0.25, r + 0.45, 1.5, 8, ARD, x, H + 3.45, z, 'y', Math.PI / 8), C(r + 0.5, r + 0.5, 0.07, 8, '#e9e2d2', x, H + 2.72, z, 'y', Math.PI / 8), C(0.03, 0.06, 0.7, 6, FONTE, x, H + 4.5, z), S(0.11, FONTE, x, H + 4.3, z));
    L.push(fusion(L.splice(n0)));
    sols.push(...[0, 1, 2, 3, 4, 5, 6, 7].map(k => { const p = (rr, j) => { const a = Math.PI / 8 + j * Math.PI / 4; return [x + rr * Math.cos(a), z + rr * Math.sin(a)]; }; return dalle4([p(r + 0.1, k), p(r + 1.5, k), p(r + 1.5, k + 1), p(r + 0.1, k + 1)], 0.05, STAB); }));
    SOLS_Z.push([x - r - 1.5, z - r - 1.5, x + r + 1.5, z + r + 1.5, 'gravier']);
    // son allée, jusqu'au rond du bassin
    const dk = r + 1.4, db = J.bassin.tour - 0.1, ax = x + ux * dk, az = z + uz * dk, bx = J.bassin.x - ux * db, bz = J.bassin.z - uz * db, nx = -uz * 0.9, nz = ux * 0.9;
    sols.push(dalle4([[ax + nx, az + nz], [bx + nx, bz + nz], [bx - nx, bz - nz], [ax - nx, az - nz]], 0.05, STAB));
    plan.push({ t: 'o', x, z, r: r * 0.5, c: '#6d7280', w: r }, { t: 'l', pts: [[ax, az], [bx, bz]], c: '#d8cba8', w: 1.8 });
    contact.tache(x, z, r + 0.6, r + 0.6, 0.3);
    reperes.push({ id: 'jardin-kiosque', nom: 'Le kiosque du jardin', genre: 'lieu', x: x + ux * (r + 2.2), z: z + uz * (r + 2.2) });
  }

  /* -- les bancs (lattes de bois sur des pieds de fonte ; on les enjambe : 0,48 m) : quatre autour du bassin, tournés vers
     lui, trois le long de la promenade, celui du palier de l'est ; [x, z, cap] : là où l'on s'assoit, vers où l'on regarde */
  const banc = (x, z, cap) => {
    const co = Math.cos(cap), si = Math.sin(cap), P = (lx, lz) => [x + lx * co + lz * si, z + lz * co - lx * si], n0 = L.length;
    for (const [lz, y] of [[-0.14, 0.45], [0.02, 0.45], [0.18, 0.45]]) { const [px, pz] = P(0, lz); L.push(B(1.7, 0.035, 0.13, BANC, px, y, pz, cap)); }
    for (const y of [0.62, 0.8]) { const [px, pz] = P(0, -0.26); L.push(B(1.7, 0.11, 0.035, BANC, px, y, pz, cap)); }
    for (const lx of [-0.72, 0.72]) { const [px, pz] = P(lx, -0.02), [qx, qz] = P(lx, -0.27); L.push(B(0.05, 0.44, 0.46, FONTE, px, 0.22, pz, cap), B(0.05, 0.45, 0.05, FONTE, qx, 0.66, qz, cap)); }
    L.push(fusion(L.splice(n0)));
    const t = Math.abs(si) > 0.7; boites.push(t ? [x - 0.32, z - 0.9, x + 0.32, z + 0.9, 0.48] : [x - 0.9, z - 0.32, x + 0.9, z + 0.32, 0.48]);
    contact.tache(x, z, t ? 0.5 : 1.0, t ? 1.0 : 0.5, 0.25);
    bancs.push([x, z, cap]);
  };
  {
    const Bq = J.bassin, rb = Bq.tour + 0.55, q = Math.SQRT1_2;
    banc(Bq.x + rb * q, Bq.z + rb * q, Math.PI); banc(Bq.x - rb * q, Bq.z + rb * q, Math.PI); banc(Bq.x + rb * 0.924, Bq.z - rb * 0.383, -Math.PI / 2); banc(Bq.x - rb * q, Bq.z - rb * q, 0); // (celui du nord-est, plus à l'est : l'allée du kiosque arrive par la diagonale)
    banc(J.o - 2.2, -75.2, Math.PI / 2); banc(J.e + 2.2, -79.6, -Math.PI / 2); banc(216.6, J.n - 2.2, 0);
    banc(A.X1 + 1.3, A.entree, -Math.PI / 2);
  }

  // la corbeille (celle de l'ancien site, à sa place : au bord du palier du banc de l'est ; avant les poubelles, comme alors :
  // l'ordre du registre)
  {
    const x = A.X1 + 0.45, z = A.entree - 1.75, ic = renversable('corbeille', x, z);
    L.push(...ic.geos(C(0.21, 0.19, 0.8, 10, VERT, x, 0.47, z), C(0.22, 0.22, 0.05, 10, FONTE, x, 0.895, z)));
    boites.push(ic.differee([x - 0.24, z - 0.25, x + 0.24, z + 0.25]));
  }

  /* -- la cabane du jardinier (des planches brunes sous un toit de tôle d'ardoise, sa porte, la brouette, le tas de feuilles),
     au nord du carré du milieu ; à côté, ses deux poubelles (celles de l'ancien site, à leur place) */
  {
    const { x0, z0, x1, z1 } = J.cabane, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
    L.push(B(w, 2.1, d, BOIS, mx, 1.05, mz), B(w + 0.5, 0.08, d + 0.6, ARD, mx, 2.22, mz + 0.1), B(w + 0.3, 0.1, 0.1, '#5a3f2b', mx, 2.13, z1 + 0.05), B(0.95, 1.85, 0.05, '#3e4f63', mx - 0.6, 0.95, z1 + 0.03), B(0.7, 0.6, 0.04, '#2f3c4f', mx + 1.0, 1.4, z1 + 0.03));
    for (let k = 1; k < 10; k++) D.push(B(0.02, 2.06, 0.012, '#5a3f2b', x0 + k * w / 10, 1.05, z1 + 0.008));
    boites.push([x0, z0, x1, z1]); contact.jupe(x0, z0, x1, z1, 1.0, 0.45); plan.push({ t: 'b', x0, z0, x1, z1 });
    // la brouette (sa caisse verte, sa roue, ses bras), un râteau contre le mur, le tas de feuilles mortes
    const bx = x1 + 0.2, bz = z1 + 1.5;
    L.push(B(0.62, 0.3, 0.95, VERT, bx, 0.52, bz), C(0.2, 0.2, 0.07, 10, FONTE, bx, 0.2, bz + 0.62, 'x'), B(0.04, 0.04, 0.9, BOIS, bx - 0.26, 0.48, bz - 0.8), B(0.04, 0.04, 0.9, BOIS, bx + 0.26, 0.48, bz - 0.8), B(0.04, 0.36, 0.04, FONTE, bx - 0.24, 0.18, bz - 0.4), B(0.04, 0.36, 0.04, FONTE, bx + 0.24, 0.18, bz - 0.4));
    boites.push([bx - 0.35, bz - 1.2, bx + 0.35, bz + 0.8, 0.68]);
    D.push(B(0.03, 1.6, 0.03, BOIS, x0 + 0.5, 0.82, z1 + 0.07), B(0.4, 0.04, 0.03, FONTE, x0 + 0.5, 0.05, z1 + 0.09));
    L.push(teinter(S(1.0, '#7a3f2e', x0 - 1.5, 0.12, z1 + 0.4, 1.1, 0.38, 0.9), '#7a3f2e', T.terre));
    for (const [x, c] of [[A.X(16.45), VERT], [A.X(15.8), '#5b5f66']]) {
      const z = A.Z0 - 0.43, it = renversable('poubelle', x, z);
      L.push(...it.geos(B(0.58, 0.92, 0.7, '#5b5f66', x, 0.53, z), B(0.5, 0.04, 0.04, FONTE, x, 0.95, z - 0.39)), ...it.abattant(x, 0.99, z - 0.38, -1, 0, 1.9, B(0.62, 0.05, 0.76, c, x, 1.015, z)));
      for (const s of [-1, 1]) L.push(...it.geos(C(0.1, 0.1, 0.05, 8, FONTE, x + s * 0.25, 0.17, z - 0.31, 'x')));
      boites.push(it.differee([x - 0.32, z - 0.41, x + 0.32, z + 0.43]));
    }
  }

  /* -- les lanternes de la promenade (les dix lampadaires de l'ancien site, à leur place ; leur flaque de lumière, la nuit :
     monde.js, flaquesNuit, les trouve à la couleur de leur lampe), les cinq bornes et les deux potelets de l'est */
  const lanterne = (x, z) => {
    const it = renversable('lampadaire', x, z);
    L.push(...it.geos(C(0.09, 0.13, 0.5, 8, FONTE, x, 0.25, z), C(0.045, 0.06, 3.0, 8, FONTE, x, 1.95, z), C(0.1, 0.05, 0.12, 8, FONTE, x, 3.47, z)));
    L.push(...it.geos(B(0.3, 0.38, 0.3, LAMPE, x, 3.72, z), C(0.03, 0.3, 0.2, 4, FONTE, x, 4.01, z, 'y', Math.PI / 4), B(0.36, 0.04, 0.36, FONTE, x, 3.53, z)));
    boites.push(it.differee([x - 0.15, z - 0.15, x + 0.15, z + 0.15]));
  };
  for (const z of [-67.75, -82.75, -97.75]) lanterne(A.o - A.L / 2 - 0.7, z);
  for (const x of [201.75, 216.75, 231.75]) lanterne(x, A.n - A.L / 2 - 0.7);
  for (const z of [A.entree - 1.6, -88.25]) lanterne(A.e + A.L / 2 + 0.7, z);
  for (const x of [198.4, 230.2]) lanterne(x, A.park1 + 0.35);
  for (const z of [A.Z(1.2), A.Z(10.0), A.Z(14.9), A.Z(19.4), A.Z(24.2)]) {
    const x = A.X1 + 2.72, it = renversable('borne', x, z);
    L.push(...it.geos(C(0.09, 0.09, 0.82, 10, FONTE, x, 0.48, z), C(0.092, 0.092, 0.1, 10, LAMPE, x, 0.79, z), C(0.1, 0.1, 0.035, 10, FONTE, x, 0.86, z)));
    boites.push(it.differee([x - 0.13, z - 0.13, x + 0.13, z + 0.13]));
  }
  for (const d of [-1.65, 1.65]) { const x = A.X1 + 2.75, z = A.entree + d, it = renversable('potelet', x, z); L.push(...it.geos(C(0.055, 0.055, 0.9, 8, FONTE, x, 0.52, z), S(0.085, FONTE, x, 1.0, z))); boites.push(it.differee([x - 0.09, z - 0.09, x + 0.09, z + 0.09])); }
  // les deux panneaux (ceux de l'ancien site, à leur place) : le nom du jardin, à l'entrée du sud ; le poteau indicateur
  panneau((c, W, H) => {
    c.fillStyle = '#2f5d50'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e9e2d2'; c.lineWidth = 5; c.strokeRect(8, 8, W - 16, H - 16);
    c.fillStyle = '#f4f1ea'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 27px Georgia, serif'; c.fillText('Jardin du Presbytère', W / 2, H * 0.3);
    c.font = '18px Georgia, serif'; c.fillText('Ouvert à tous, du matin au soir', W / 2, H * 0.58); c.fillText('Chiens tenus en laisse', W / 2, H * 0.78);
  }, 1.3, 0.8, 212.6, 2.3, A.cl.s - 0.85, 0);
  panneau((c, W, H) => {
    c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, W, H); c.strokeStyle = '#2f5d50'; c.lineWidth = 6; c.strokeRect(3, 3, W - 6, H - 6);
    c.fillStyle = '#2f5d50'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 24px Georgia, serif'; c.fillText('Bassin · Kiosque', W / 2, H * 0.3); c.font = '19px Georgia, serif'; c.fillText('Église Saint-Vincent par le portillon', W / 2, H * 0.7);
  }, 1.2, 0.42, A.X(13.62), 1.9, A.s - A.L / 2 - 0.45, 0);
  /* -- ce qui pousse : le grand cèdre du presbytère (persistant), les tilleuls et les chênes de la promenade (nus en
     décembre : arbres.js), les ifs taillés des entrées, les buis du bassin, la plate-bande de l'est et ses buis en boule,
     les massifs paillés */
  const arbre = (espece, x, z, h, r) => { planter(espece, x, 0, z, h, { R: r }); boites.push([x - 0.3, z - 0.3, x + 0.3, z + 0.3]); plan.push({ t: 'a', x, z, r: r * 0.8 }); contact.tache(x, z, r * 0.8, r * 0.8, 0.2); };
  const topiaire = (x, z, h = 2.4) => { L.push(feuille(C(0.06, 0.62, h, 8, IF, x, 0.25 + h / 2, z), IF, 0.15), C(0.07, 0.07, 0.3, 6, '#5a4a3c', x, 0.15, z)); boites.push([x - 0.4, z - 0.4, x + 0.4, z + 0.4]); contact.tache(x, z, 0.7, 0.7, 0.3); };
  const boule = (x, z, r = 0.42) => { L.push(feuille(S(r, BUIS, x, r * 0.86, z, 1, 0.9, 1, 1), BUIS, 0.1)); boites.push([x - r * 0.7, z - r * 0.7, x + r * 0.7, z + r * 0.7, r * 1.7]); };
  {
    const cx = 201.4, cz = -63.6;
    L.push(cedre(cx, 0, cz, 1.25, 0.6)); boites.push([cx - 0.7, cz - 0.7, cx + 0.7, cz + 0.7]); plan.push({ t: 'a', x: cx, z: cz, r: 4.6 }); contact.tache(cx, cz, 5.2, 5.2, 0.3);
    const xO = J.o - 5, zN = J.n - 5, xE = J.e + 5;
    [-56.5, -64.0, -71.5, -79.0, -86.5, -94.0, -101.5].forEach((z, k) => { if (z < -62) arbre('tilleul', xO, z, 9 + (k % 3) * 0.5, 2.9); });
    [190.5, 198.0, 220.5, 228.0, 235.5, 243.0].forEach((x, k) => arbre(k % 2 ? 'chene' : 'erable', x, zN, 9.5 + (k % 3) * 0.6, 3.1));
    [-55.5, -62.5, -99.5].forEach((z, k) => arbre('tilleul', xE, z, 9 + (k % 2) * 0.6, 2.9));
    for (const x of [193.0, 199.5, 218.0, 224.0, 236.5, 243.0]) arbre('charme', x, A.park1 - 1.5, 8.5, 1.6);
    arbre('platane', 223.6, -64.2, 11, 3.8); arbre('erable', 200.8, -88.6, 8.5, 2.8); arbre('bouleau', 243.2, -60.5, 9, 1.9);
    for (const c of [-1, 1]) { topiaire(Gs.x + c * 3.3, zs - 2.2); topiaire(Gn.x + c * 3.3, zn + 2.2); topiaire(J.bassin.x + c * 2.0, J.s - J.large / 2 - 0.9, 2.0); topiaire(J.bassin.x + c * 2.0, J.n + J.large / 2 + 0.9, 2.0); }
    // la plate-bande de l'est (de la terre paillée entre deux bordures), ses buis ; le palier du banc l'interrompt
    for (const [z0, z1] of [[-94.0, J.bassin.z - 1.6], [J.bassin.z + 1.6, A.entree - 2.3], [A.entree + 2.3, -59.6]]) { // (ouverte à l'allée de l'est et au palier du banc)
      const x = A.X1 + 2.72;
      L.push(teinter(B(1.5, 0.12, z1 - z0, TERRE, x, 0.06, (z0 + z1) / 2), TERRE, T.terre), B(0.08, 0.16, z1 - z0, PIERRE, x - 0.79, 0.08, (z0 + z1) / 2), B(0.08, 0.16, z1 - z0, PIERRE, x + 0.79, 0.08, (z0 + z1) / 2));
      for (let z = z0 + 1.0; z < z1 - 0.6; z += 2.1) if (![A.Z(1.2), A.Z(10.0), A.Z(14.9), A.Z(19.4), A.Z(24.2)].some(b => Math.abs(b - z) < 0.7)) boule(x, z, 0.4);
    }
    // trois massifs paillés (le cèdre tient le quatrième carré) : des rosiers taillés court autour d'un buis en boule
    for (const [mx, mz] of [[201.6, -83.6], [224.6, -80.8], [221.4, -70.9]]) {
      L.push(teinter(C(1.5, 1.6, 0.14, 10, TERRE, mx, 0.07, mz), TERRE, T.terre));
      for (let k = 0; k < 5; k++) { const a = k * 1.2566 + mx; D.push(C(0.012, 0.02, 0.5, 4, '#5a4a3c', mx + Math.cos(a) * 0.7, 0.36, mz + Math.sin(a) * 0.7)); }
      boule(mx, mz, 0.5);
    }
  }

  /* -- à l'est de la promenade : deux tables sous les arbres, le terrain de boules (un cadre de madriers, du stabilisé) */
  pique(241.6, -68.0, Math.PI / 2); pique(241.9, -75.2, Math.PI / 2 + 0.1);
  {
    const { x0, z0, x1, z1 } = J.boules, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
    sol(x0, z0, x1, z1, '#c9b993');
    for (const [w, d, x, z] of [[x1 - x0 + 0.24, 0.12, mx, z0 - 0.06], [x1 - x0 + 0.24, 0.12, mx, z1 + 0.06], [0.12, z1 - z0, x0 - 0.06, mz], [0.12, z1 - z0, x1 + 0.06, mz]]) L.push(B(w, 0.16, d, '#6e5a44', x, 0.08, z));
    for (const [dx, dz] of [[0.3, 2.1], [-0.5, 2.6], [0.1, 3.4], [0.7, 2.9]]) D.push(S(0.037, '#8d9196', mx + dx, 0.09, mz + dz)); D.push(S(0.016, '#e0b13a', mx + 0.2, 0.07, mz + 3.0));
  }
  dallesDe(sols); L.push(...sols);

  reperes.push({ id: 'jardin', nom: 'Jardin du Presbytère', genre: 'lieu', x: Gs.x, z: zs + 2.4 }, { id: 'jardin-nord', nom: 'Jardin du Presbytère (grille du nord)', genre: 'lieu', x: Gn.x, z: zn - 2.4 });
  const lieux = { plan: J, ancien: A, tour: tourJardin, bancs, reperes, entrees: { sud: { x: Gs.x, z: zs }, nord: { x: Gn.x, z: zn }, chevet: { x: Gc.x, z: zs } }, sentier: [[184.2, -40.7], [Gc.x, -40.7], [Gc.x, -60.1], [J.o, -60.1]] };
  lieux.quartier = quartier(lieux);
  return lieux;
}

/* Ceux qui y vivent (habitants.js : un quartier de plus). Isidore, le jardinier de la commune : il ratisse le rond du
   bassin le matin, porte ses fagots de la cabane au massif, ratisse la promenade l'après-midi (les jours ouvrés) ; Léontine,
   sur son banc devant le bassin ; quatre promeneurs sur la promenade et les allées ; six moineaux autour du kiosque. */
function quartier(Lj) {
  const J = JARDIN, A = ANCIEN, h = (a, b = 0) => a * 60 + b, PI = Math.PI, Bq = J.bassin, t = (Bq.r + Bq.tour) / 2 + 0.5;
  const OUVRES = (js, j) => js >= 1 && js <= 5 && !ferie(j);
  const N = {
    gs: [J.sud.x, J.z1 - 3], gso: [J.sud.x, J.z1 + 4], s0: [J.sud.x, J.s], sc: [Bq.x, J.s], se: [J.e - 1.76, J.s - 1.76], e1: [J.e, Bq.z], ne: [J.e - 1.76, J.n + 1.76], nc: [Bq.x, J.n], n0: [J.nord.x, J.n], gn: [J.nord.x, J.z0 + 2.5],
    no: [J.o + 1.76, J.n + 1.76], w1: [J.o, Bq.z], p2: [J.o, -60.1], so: [J.o + 1.76, J.s - 1.76], p1: [J.chevet.x, -60.1], gp: [J.chevet.x, J.z1 - 2], gpo: [J.chevet.x, -40.7],
    cs: [Bq.x, Bq.z + t], ce: [Bq.x + t, Bq.z], cn: [Bq.x, Bq.z - t], cw: [Bq.x - t, Bq.z],
    cab: [207.0, J.cabane.z1 + 1.2], cab0: [207.0, J.n + 2.6], mas: [204.0, -81.3], hb: [Lj.bancs[0][0], Lj.bancs[0][1] - 0.75], kq: [J.kiosque.x - 3.9, J.kiosque.z + 3.9],
  };
  N.csE = [Bq.x + t * 0.707, Bq.z + t * 0.707]; N.cnE = [Bq.x + t * 0.707, Bq.z - t * 0.707]; N.cnO = [Bq.x - t * 0.707, Bq.z - t * 0.707]; N.csO = [Bq.x - t * 0.707, Bq.z + t * 0.707];
  const A2 = [['gso', 'gs'], ['gs', 's0'], ['s0', 'sc'], ['sc', 'se'], ['se', 'e1'], ['e1', 'ne'], ['ne', 'nc'], ['nc', 'n0'], ['n0', 'gn'], ['n0', 'no'], ['no', 'w1'], ['w1', 'p2'], ['p2', 'so'], ['so', 's0'], ['p2', 'p1'], ['p1', 'gp'], ['gp', 'gpo'],
    ['sc', 'cs'], ['e1', 'ce'], ['nc', 'cn'], ['w1', 'cw'], ['cs', 'csE'], ['csE', 'ce'], ['ce', 'cnE'], ['cnE', 'cn'], ['cn', 'cnO'], ['cnO', 'cw'], ['cw', 'csO'], ['csO', 'cs'], ['csE', 'hb'], ['cnE', 'kq'], ['n0', 'cab0'], ['cab0', 'cab'], ['cw', 'mas']];
  const gens = [
    { id: 'isidore', chez: 'cab', look: [{ tenue: 'salopette', haut: '#3f6b57', bas: '#3f6b57', chaussures: '#2a2420', chapeau: 'casquette', chapeauC: '#5d4037', barbe: 'courte' }, { age: 'adulte', hiver: false }],
      prog: [{ de: h(8), a: h(9, 50), j: OUVRES, ou: 'csO', pose: 'balai', cap: 2.2, dire: 'rateau' }, { de: h(10, 10), a: h(12), j: OUVRES, ou: 'cab', pose: 'navette', vers: 'mas', porte: 'fagot', aller: true, dire: 'fagots' },
        { de: h(14), a: h(15, 30), j: OUVRES, ou: 'se', pose: 'balai', cap: -0.8, dire: 'rateau' }, { de: h(15, 40), a: h(16, 50), j: OUVRES, ou: 'no', pose: 'balai', cap: 0.9, dire: 'rateau' }] },
    { id: 'leontine', chez: 'gso', look: [{ femme: true, tenue: 'veste', haut: '#6a4a5a', bas: '#3a3f47', chapeau: 'beret', chapeauC: '#34495e', foulard: '#d9b06a' }, { age: 'aine', assis: true }],
      prog: [{ de: h(10, 20), a: h(12), ou: 'hb', pose: 'assis', banc: Lj.bancs[0], dire: 'banc' }, { de: h(14, 30), a: h(16, 40), ou: 'hb', pose: 'assis', banc: Lj.bancs[0], dire: 'banc' }] },
  ];
  const d = 0.5;
  const flaneurs = [
    { zone: [J.o + 6, J.s - d, J.e - 6, J.s + d], de: h(9), a: h(18) }, { zone: [J.e - d, J.n + 6, J.e + d, J.s - 6], de: h(9, 40), a: h(17, 30), oa: { age: 'aine' } },
    { zone: [J.o + 6, J.n - d, J.e - 6, J.n + d], de: h(10, 15), a: h(17) }, { zone: [J.o - d, J.n + 6, J.o + d, J.s - 6], de: h(11), a: h(18, 20) },
  ];
  // (r, loin : on ne s'éveille qu'à 90 m du bassin : pas depuis le parvis de la mairie ni le mail du Vieux Bourg, d'où l'on
  // ne voit pas le jardin ; créés avec ceux du bourg, ils décalaient leur tirage, habitants.js)
  return { nom: 'jardin', x: Bq.x, z: Bq.z, r: 40, loin: 50, N, A: A2, gens, flaneurs,
    oiseaux: { nid: [J.kiosque.x - 6.5, J.kiosque.z + 1.5, J.kiosque.x - 2.5, J.kiosque.z + 5.5], perches: [[Lj.bancs[2][0], 0.86, Lj.bancs[2][1] - 0.26], [J.kiosque.x - 2.0, 1.5, J.kiosque.z + 2.0], [A.X1 + 2.75, 1.1, A.entree - 1.65], [Bq.x + Bq.r, 0.59, Bq.z], [Bq.x, 0.59, Bq.z - Bq.r], [J.kiosque.x, 5.1, J.kiosque.z]], n: 6 } };
}
