// Modèles du tracteur, du van de livraison et des voitures (géométrie low poly, roues séparées pour tourner).
import * as THREE from 'three';
import { B, C, S, T, MAT, MAT_LISSE, MAT_VITRE, fusion, teinter, deplacer, compacter, texturePeinte, RENDU } from './modeles.js';
import { lod } from './lod.js';
import { assombrir, hasard, domaine, quandDomaine } from './outils.js';

const TAU = Math.PI * 2;
export const VITRE = '#2d3846'; // reconnue comme vitre (table TYPES de modeles.js) : reflète le ciel
// une pièce qui ne bouge jamais par rapport à son parent (elle suit le véhicule) : sa matrice est calculée une fois
export const fixe = o => { o.updateMatrix(); o.matrixAutoUpdate = false; return o; };

/* ---------------------------------------------------------------- outils de carrosserie
   Les carrosseries sont faites de facettes posées une à une (coques en sections, dalles percées de fenêtres,
   blocs à huit coins) plutôt que de pavés : vraie silhouette, vitres, passages de roue. Tout finit fusionné en
   une géométrie par véhicule, avec la matière commune MAT. */

// Atelier : triangles rangés par couleur et par matière, livrés en géométries (position, normale de la facette,
// couleur et type par sommet) prêtes pour fusion(). Chaque triangle est tourné vers `ext` (direction indicative
// de l'extérieur) : l'ordre des sommets donné n'a pas d'importance.
export class Atelier {
  constructor() { this.lots = new Map(); this.detour = null; }
  // detour : { test(x, y, z), at } : les facettes dont le centre passe le test vont dans un autre atelier (la portière
  // d'une voiture qui s'ouvre)
  tri(a, b, c, col, ty, ext) {
    const D = this.detour;
    if (D && D.test((a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3)) { D.at.tri(a, b, c, col, ty, ext); return; }
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    if (nx * nx + ny * ny + nz * nz < 1e-14) return; // facette dégénérée
    const cle = col + '|' + (ty ?? '');
    let l = this.lots.get(cle);
    if (!l) this.lots.set(cle, l = { col, ty, p: [] });
    if (nx * ext[0] + ny * ext[1] + nz * ext[2] < 0) l.p.push(a[0], a[1], a[2], c[0], c[1], c[2], b[0], b[1], b[2]);
    else l.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
  }
  quad(a, b, c, d, col, ty, ext) { this.tri(a, b, c, col, ty, ext); this.tri(a, c, d, col, ty, ext); }
  // polygone convexe, en éventail
  poly(pts, col, ty, ext) { for (let i = 1; i < pts.length - 1; i++) this.tri(pts[0], pts[i], pts[i + 1], col, ty, ext); }
  geos() {
    const out = [];
    for (const { col, ty, p } of this.lots.values()) {
      const pos = new Float32Array(p), nor = new Float32Array(p.length);
      for (let i = 0; i < pos.length; i += 9) {
        const ux = pos[i + 3] - pos[i], uy = pos[i + 4] - pos[i + 1], uz = pos[i + 5] - pos[i + 2];
        const vx = pos[i + 6] - pos[i], vy = pos[i + 7] - pos[i + 1], vz = pos[i + 8] - pos[i + 2];
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
        for (let j = 0; j < 9; j += 3) { nor[i + j] = nx; nor[i + j + 1] = ny; nor[i + j + 2] = nz; }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
      out.push(teinter(g, col, ty));
    }
    return out;
  }
}

// Bloc convexe à huit coins : p[0..3] tour de la face du bas, p[4..7] ceux du haut dans le même ordre
const FACES_BLOC = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
export function bloc(at, p, col, ty) {
  let cx = 0, cy = 0, cz = 0;
  for (const q of p) { cx += q[0] / 8; cy += q[1] / 8; cz += q[2] / 8; }
  for (const f of FACES_BLOC) {
    const a = p[f[0]], b = p[f[1]], c = p[f[2]], d = p[f[3]];
    at.quad(a, b, c, d, col, ty, [(a[0] + b[0] + c[0] + d[0]) / 4 - cx, (a[1] + b[1] + c[1] + d[1]) / 4 - cy, (a[2] + b[2] + c[2] + d[2]) / 4 - cz]);
  }
}
// Barre de section carrée (demi-côté r) entre deux points
export function barre(at, a, b, r, col, ty) {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
  const u = new THREE.Vector3(0, 1, 0).cross(d); if (u.lengthSq() < 1e-6) u.set(1, 0, 0);
  u.normalize().multiplyScalar(r);
  const v = new THREE.Vector3().crossVectors(d, u).normalize().multiplyScalar(r);
  const c = (p, s, t) => [p[0] + u.x * s + v.x * t, p[1] + u.y * s + v.y * t, p[2] + u.z * s + v.z * t];
  bloc(at, [c(a, -1, -1), c(a, 1, -1), c(a, 1, 1), c(a, -1, 1), c(b, -1, -1), c(b, 1, -1), c(b, 1, 1), c(b, -1, 1)], col, ty);
}

// Dalle : un contour plan [u, v] (et ses trous) qui prend de l'épaisseur. pt(u, v, s) place un point du contour sur
// la face extérieure (s = 0) ou intérieure (s = 1) : la dalle peut être inclinée ou cintrée. ext : direction de la
// face extérieure. Options : colIn (face intérieure), colT (tranche des trous : joints de vitre).
export function dalle(at, contour, trous, pt, ext, col, ty, o = {}) {
  const V = l => l.map(([u, v]) => new THREE.Vector2(u, v));
  const faces = THREE.ShapeUtils.triangulateShape(V(contour), trous.map(V));
  const tous = contour.concat(...trous);
  const P0 = tous.map(([u, v]) => pt(u, v, 0)), P1 = tous.map(([u, v]) => pt(u, v, 1));
  const inv = [-ext[0], -ext[1], -ext[2]], cIn = o.colIn ?? col, tIn = o.colIn ? o.tyIn : ty;
  for (const [i, j, k] of faces) {
    at.tri(P0[i], P0[j], P0[k], col, ty, ext);
    at.tri(P1[i], P1[j], P1[k], cIn, tIn, inv);
  }
  // tranches : le pourtour (tourné vers l'extérieur du contour), le bord des trous (tourné vers le vide du trou)
  let base = 0;
  [contour, ...trous].forEach((l, n) => {
    let aire = 0;
    for (let i = 0; i < l.length; i++) { const a = l[i], b = l[(i + 1) % l.length]; aire += a[0] * b[1] - b[0] * a[1]; }
    const sens = (aire > 0 ? 1 : -1) * (n ? 1 : -1), c = n && o.colT ? o.colT : col, t = n && o.colT ? o.tyT : ty;
    for (let i = 0; i < l.length; i++) {
      const i2 = (i + 1) % l.length, a = l[i], b = l[i2], mu = (a[0] + b[0]) / 2, mv = (a[1] + b[1]) / 2;
      const m0 = pt(mu, mv, 0.5), m1 = pt(mu - (b[1] - a[1]) * sens * 0.05, mv + (b[0] - a[0]) * sens * 0.05, 0.5);
      at.quad(P0[base + i], P0[base + i2], P1[base + i2], P1[base + i], c, t, [m1[0] - m0[0], m1[1] - m0[1], m1[2] - m0[2]]);
    }
    base += l.length;
  });
}

// Coque en sections : stations le long de z (croissant), chacune une demi-section [x, y] donnée du haut (x = 0) vers
// le bas. L'anneau complet descend côté +x, passe dessous (si `ferme`) et remonte côté -x. couleur(g, k) donne
// [couleur, type] de la facette entre les stations g et g + 1 sur le bandeau k (0 en haut ; symétrique), ou null.
export function coque(at, zs, demi, couleur, ferme) {
  // (un point de section peut porter un décalage le long de z, [x, y, dz] : une vitre bombée)
  const A = zs.map((z, i) => {
    const H = demi(z, i);
    return [...H, ...H.slice(1).reverse().map(([x, y, dz]) => [-x, y, dz])].map(([x, y, dz = 0]) => [x, y, z + dz]);
  });
  const N = A[0].length, n = (N - 1) / 2;
  for (let g = 0; g < zs.length - 1; g++) {
    const a = A[g], b = A[g + 1];
    for (let k = 0; k < N; k++) {
      if (k === n && !ferme) continue;
      const c = couleur(g, k <= n ? k : 2 * n - k);
      if (!c) continue;
      const k2 = (k + 1) % N;
      at.quad(a[k], a[k2], b[k2], b[k], c[0], c[1], dehors(a[k], a[k2], b[k], b[k2]));
    }
  }
  return { A, zs };
}
// direction extérieure d'un bandeau de coque : la normale, dans le plan de la section, du plus long des deux segments
export function dehors(a, a2, b, b2) {
  let tx = a2[0] - a[0], ty = a2[1] - a[1];
  const sx = b2[0] - b[0], sy = b2[1] - b[1];
  if (sx * sx + sy * sy > tx * tx + ty * ty) { tx = sx; ty = sy; }
  return [-ty, tx, 0];
}
// Point de la coque (côté +x) : bandeau k, cote z, fraction v du bandeau ; décollé de e vers l'extérieur
// (une coque affinée, co.sub : la bande k est faite de co.sub[k] bandes fines, la première en co.deb[k] ; fine : k en est
// déjà une)
export function surCoque(co, z, k, v, e = 0, g = -1, fine = false) {
  const { A, zs } = co;
  if (co.sub && !fine) { const n = co.sub[k], f = Math.min(n - 1, Math.floor(v * n + 1e-9)); v = v * n - f; k = co.deb[k] + f; }
  if (g < 0) { g = 0; while (g < zs.length - 2 && z > zs[g + 1]) g++; }
  const u = Math.min(1, Math.max(0, (z - zs[g]) / (zs[g + 1] - zs[g]))), a = A[g], b = A[g + 1];
  const l = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
  const p = l(l(a[k], a[k + 1], v), l(b[k], b[k + 1], v), u);
  if (!e) return p;
  // normale de la facette, tournée vers l'extérieur
  const d1 = [b[k + 1][0] - a[k][0], b[k + 1][1] - a[k][1], b[k + 1][2] - a[k][2]];
  const d2 = [a[k + 1][0] - b[k][0], a[k + 1][1] - b[k][1], a[k + 1][2] - b[k][2]];
  const n = [d1[1] * d2[2] - d1[2] * d2[1], d1[2] * d2[0] - d1[0] * d2[2], d1[0] * d2[1] - d1[1] * d2[0]];
  const h = dehors(a[k], a[k + 1], b[k], b[k + 1]), sg = n[0] * h[0] + n[1] * h[1] + n[2] * h[2] < 0 ? -1 : 1;
  const ln = Math.hypot(n[0], n[1], n[2]) * sg;
  return [p[0] + n[0] / ln * e, p[1] + n[1] / ln * e, p[2] + n[2] / ln * e];
}
// Décor posé sur une coque, des deux côtés : rectangle [z0, z1] x [v0, v1] du bandeau k, décollé de e.
// Coupé aux stations : chaque morceau épouse sa facette.
export function decor(at, co, k, z0, z1, v0, v1, e, col, ty, fine = false) {
  if (co.sub && !fine) {
    // coupé aussi aux bandes fines
    const n = co.sub[k];
    if (typeof v0 === 'function' || typeof v1 === 'function') {
      // (des bords qui varient le long de z : un feu effilé ; chaque coin coupé à sa bande fine)
      const V0 = typeof v0 === 'function' ? v0 : () => v0, V1 = typeof v1 === 'function' ? v1 : () => v1;
      for (let f = 0; f < n; f++) decor(at, co, co.deb[k] + f, z0, z1, z => Math.min(1, Math.max(0, V0(z) * n - f)), z => Math.min(1, Math.max(0, V1(z) * n - f)), e, col, ty, true);
      return;
    }
    for (let f = 0; f < n; f++) { const a = Math.max(v0, f / n), b = Math.min(v1, (f + 1) / n); if (b - a > 1e-6) decor(at, co, co.deb[k] + f, z0, z1, a * n - f, b * n - f, e, col, ty, true); }
    return;
  }
  const F0 = typeof v0 === 'function' ? v0 : () => v0, F1 = typeof v1 === 'function' ? v1 : () => v1;
  const zs = co.zs, coupes = [z0, ...zs.filter(z => z > z0 + 1e-4 && z < z1 - 1e-4), z1];
  for (let i = 0; i < coupes.length - 1; i++) {
    const a = coupes[i], b = coupes[i + 1], zm = (a + b) / 2;
    let g = 0; while (g < zs.length - 2 && zm > zs[g + 1]) g++;
    const C4 = [[a, F0(a)], [b, F0(b)], [b, F1(b)], [a, F1(a)]];
    if (C4[3][1] - C4[0][1] < 1e-6 && C4[2][1] - C4[1][1] < 1e-6) continue;
    const q = C4.map(([z, v]) => surCoque(co, z, k, v, e, g, true)), r = surCoque(co, a, k, C4[0][1], 0, g, true);
    const n = [q[0][0] - r[0], q[0][1] - r[1], q[0][2] - r[2]];
    for (const s of [1, -1]) at.quad(...q.map(p => [p[0] * s, p[1], p[2]]), col, ty, [n[0] * s, n[1], n[2]]);
  }
}
// Fond d'une coque fermée (première ou dernière station), en éventail depuis le centre ; sz : +1 vers l'avant
export function fond(at, anneau, col, ty, sz) {
  let cx = 0, cy = 0;
  for (const p of anneau) { cx += p[0] / anneau.length; cy += p[1] / anneau.length; }
  const c = [cx, cy, anneau[0][2]];
  for (let k = 0; k < anneau.length; k++) at.tri(c, anneau[k], anneau[(k + 1) % anneau.length], col, ty, [0, 0, sz]);
}
// Le même, en deux teintes de part et d'autre d'une hauteur (le bas d'un bouclier, noir ou chromé) : le contour coupé en
// deux polygones, chacun en éventail depuis son centre
export function fondCoupe(at, anneau, y, haut, bas, sz) {
  const z = anneau[0][2], n = anneau.length;
  for (const [garde, [col, ty]] of [[q => q[1] >= y, haut], [q => q[1] <= y, bas]]) {
    const P = [];
    for (let k = 0; k < n; k++) {
      const a = anneau[k], b = anneau[(k + 1) % n], da = garde(a), db = garde(b);
      if (da) P.push(a);
      if (da !== db && Math.abs(b[1] - a[1]) > 1e-9) { const t = (y - a[1]) / (b[1] - a[1]); P.push([a[0] + (b[0] - a[0]) * t, y, z]); }
    }
    if (P.length < 3) continue;
    let cx = 0, cy = 0; for (const q of P) { cx += q[0] / P.length; cy += q[1] / P.length; }
    for (let k = 0; k < P.length; k++) at.tri([cx, cy, z], P[k], P[(k + 1) % P.length], col, ty, [0, 0, sz]);
  }
}
// Rectangle plat (vu de face) dans le plan z = cte, tourné vers sz (+1 : vers l'avant)
export function plaque(at, x0, x1, y0, y1, z, sz, col, ty, miroir) {
  for (const s of miroir ? [1, -1] : [1]) at.quad([x0 * s, y0, z], [x1 * s, y0, z], [x1 * s, y1, z], [x0 * s, y1, z], col, ty, [0, 0, sz]);
}

/* ---------------------------------------------------------------- roues
   Un vrai pneu : la bande de roulement et ses deux épaules arrondies, le flanc qui bombe un peu puis rentre jusqu'au
   crochet de la jante (un caoutchouc un peu moins noir que la bande). La jante : son rebord clair, le creux de la jante
   (plus sombre), puis la face, en retrait, selon le style :
   - 'alu' (les voitures) : cinq branches (une facette sur quatre ; n multiple de 5), entre elles le disque de frein dans
     l'ombre, le moyeu plein et le cache-moyeu ; les branches se lisent à l'arrêt comme en roulant ;
   - 'tole' (les utilitaires, le fourgon) : une jante d'acier emboutie, ses trous d'aération (une facette sur deux du
     tour intérieur), le moyeu et ses écrous ;
   - 'sport' (la Vrille, plus bas) : une jante de 19 pouces à dix branches fines (une facette sur trois ; n multiple de
     10), ajourée : entre les branches, le disque de frein en retrait (sa piste claire), le bol de la jante jusqu'au fond,
     fermé (on ne voit pas au travers) ; l'étrier est à part (etrier : il ne tourne pas avec la roue) ;
   - sinon : la jante à voile d'avant (une facette sur deux plus sombre) et son cache-moyeu.
   Centre à l'origine, axe x, face extérieure du côté x > 0 (cote = 1) ou x < 0 (cote = -1). dedans : flanc intérieur
   (inutile quand il est caché par la caisse). Géométries partagées (une par jeu de paramètres). */
const ROUES = new Map();
export function roue(r, l, n, cote, dedans, jante = '#c4c8cd', style) {
  const cle = [r, l, n, cote, dedans, jante, style].join();
  let g = ROUES.get(cle);
  if (g) return g;
  const at = new Atelier(), h = l / 2, PNEU = '#1c1c20', FLANC = '#242428', CREUX = '#34373c', FREIN = '#26282c';
  const rj = r * (style === 'alu' ? 0.66 : style === 'sport' ? 0.72 : 0.62); // le crochet de la jante (une voiture : une jante de 16 ou 17 pouces ; la Vrille, 19)
  const P = (x, rr, a) => [x * cote, Math.cos(a) * rr, Math.sin(a) * rr], X = [cote, 0, 0];
  const rs = r * 0.955, rb = r * 0.86, hs = h * 0.78, xj = h * 0.86, xf = h * 0.5; // épaule, bombé du flanc, face de la jante
  const metal = style === 'tole' ? 0 : T.carrosserie, sombre = assombrir(jante, 0.62);
  for (let i = 0; i < n; i++) {
    const a0 = i / n * TAU, a1 = (i + 1) / n * TAU, am = (a0 + a1) / 2, cy = Math.cos(am), sz = Math.sin(am);
    // la bande, ses épaules, le flanc extérieur (bombé), le rebord et le creux de la jante
    at.quad(P(-hs, r, a0), P(hs, r, a0), P(hs, r, a1), P(-hs, r, a1), PNEU, 0, [0, cy, sz]);
    for (const s of [1, -1]) at.quad(P(s * hs, r, a0), P(s * h, rs, a0), P(s * h, rs, a1), P(s * hs, r, a1), PNEU, 0, [s * cote * 0.6, cy, sz]);
    at.quad(P(h, rs, a0), P(h * 1.03, rb, a0), P(h * 1.03, rb, a1), P(h, rs, a1), FLANC, 0, [cote, cy * 0.3, sz * 0.3]);
    at.quad(P(h * 1.03, rb, a0), P(xj, rj * 1.03, a0), P(xj, rj * 1.03, a1), P(h * 1.03, rb, a1), FLANC, 0, X);
    at.quad(P(xj, rj * 1.03, a0), P(xj, rj, a0), P(xj, rj, a1), P(xj, rj * 1.03, a1), jante, metal, X);
    at.quad(P(xj, rj, a0), P(xf, rj * 0.93, a0), P(xf, rj * 0.93, a1), P(xj, rj, a1), sombre, metal, [-cote * 0.3, -cy, -sz]);
    if (style === 'alu') {
      // cinq branches sur le disque de frein ; le moyeu plein
      const branche = i % (n / 5) === 0;
      at.quad(P(xf, rj * 0.93, a0), P(xf + 0.012, rj * 0.42, a0), P(xf + 0.012, rj * 0.42, a1), P(xf, rj * 0.93, a1), branche ? jante : FREIN, branche ? metal : 0, X);
      at.quad(P(xf + 0.012, rj * 0.42, a0), P(xf + 0.016, rj * 0.24, a0), P(xf + 0.016, rj * 0.24, a1), P(xf + 0.012, rj * 0.42, a1), jante, metal, X);
      at.tri(P(xf + 0.016, rj * 0.24, a0), P(xf + 0.016, rj * 0.24, a1), P(xf + 0.02, 0, 0), '#8d9298', T.carrosserie, X);
    } else if (style === 'sport') {
      // dix branches fines, le moyeu, le cache-moyeu ; derrière, le disque (sa piste, un peu plus claire une facette sur
      // deux : il scintille en tournant) et le bol de la jante, jusqu'à son fond
      if (i % (n / 10) === 0) at.quad(P(xf, rj * 0.93, a0), P(xf + 0.008, rj * 0.34, a0), P(xf + 0.008, rj * 0.34, a1), P(xf, rj * 0.93, a1), jante, metal, X);
      at.quad(P(xf + 0.008, rj * 0.34, a0), P(xf + 0.014, rj * 0.2, a0), P(xf + 0.014, rj * 0.2, a1), P(xf + 0.008, rj * 0.34, a1), jante, metal, X);
      at.tri(P(xf + 0.014, rj * 0.2, a0), P(xf + 0.014, rj * 0.2, a1), P(xf + 0.018, 0, 0), '#1b1c1f', T.carrosserie, X);
      const xd = xf - 0.055;
      at.quad(P(xd, rj * 0.86, a0), P(xd, rj * 0.42, a0), P(xd, rj * 0.42, a1), P(xd, rj * 0.86, a1), i % 2 ? '#9a9ea4' : '#868a90', T.carrosserie, X);
      at.quad(P(xd + 0.02, rj * 0.42, a0), P(xd + 0.02, rj * 0.2, a0), P(xd + 0.02, rj * 0.2, a1), P(xd + 0.02, rj * 0.42, a1), '#3a3c41', 0, X);
      at.quad(P(xf, rj * 0.93, a0), P(-h * 0.7, rj * 0.93, a0), P(-h * 0.7, rj * 0.93, a1), P(xf, rj * 0.93, a1), '#1d1e22', 0, [0, -cy, -sz]);
    } else if (style === 'tole') {
      at.quad(P(xf, rj * 0.93, a0), P(xf, rj * 0.62, a0), P(xf, rj * 0.62, a1), P(xf, rj * 0.93, a1), jante, metal, X);
      at.quad(P(xf, rj * 0.62, a0), P(xf, rj * 0.4, a0), P(xf, rj * 0.4, a1), P(xf, rj * 0.62, a1), i % 2 ? FREIN : jante, metal, X);
      at.tri(P(xf, rj * 0.4, a0), P(xf, rj * 0.4, a1), P(xf + 0.03, 0, 0), assombrir(jante, 0.85), metal, X);
    } else {
      at.quad(P(xf, rj * 0.93, a0), P(xf, rj * 0.45, a0), P(xf, rj * 0.45, a1), P(xf, rj * 0.93, a1), i % 2 ? CREUX : jante, T.carrosserie, X);
      at.tri(P(xf, rj * 0.45, a0), P(xf, rj * 0.45, a1), P(xf, 0, 0), jante, T.carrosserie, X);
    }
  }
  if (!style) at.poly([0, 1, 2, 3, 4].map(i => P(xf + 0.01, rj * 0.28, i / 5 * TAU)), '#8d9298', T.carrosserie, X);
  if (style === 'tole') for (let i = 0; i < 4; i++) { const a = (i + 0.5) / 4 * TAU; at.poly([0, 1, 2, 3].map(k => P(xf + 0.034, 0.012, k / 4 * TAU)).map(p => [p[0], p[1] + Math.cos(a) * rj * 0.24, p[2] + Math.sin(a) * rj * 0.24]), '#8d9298', T.carrosserie, X); }
  if (style === 'sport') at.poly(Array.from({ length: n }, (_, i) => P(-h * 0.7, rj * 0.93, i / n * TAU)), '#141518', 0, X); // (le fond du bol)
  if (dedans) at.poly(Array.from({ length: n }, (_, i) => P(-h, rs, i / n * TAU)), FLANC, 0, [-cote, 0, 0]);
  g = fusion(at.geos()); g.userData.roue = 1; // (une vraie roue : l'inventaire du banc tousvehicules, monde.js ROUES_POSEES)
  ROUES.set(cle, g);
  return g;
}
// L'étrier de frein d'une roue 'sport' (rayon r, largeur l, comme roue), entre les branches et le disque, en haut et vers
// l'arrière du disque : il ne tourne pas avec la roue (la Vrille qu'on conduit : sur le pivot de direction à l'avant, sur
// le châssis à l'arrière). Même repère que la roue.
const ETRIERS = new Map();
export function etrier(r, l, cote, couleur = '#c3262c') {
  const cle = [r, l, cote, couleur].join();
  let g = ETRIERS.get(cle);
  if (g) return g;
  const at = new Atelier(), rj = r * 0.72, xf = l / 4, x0 = xf - 0.05, x1 = xf - 0.012, r0 = rj * 0.6, r1 = rj * 0.9;
  const P = (x, rr, a) => [x * cote, Math.cos(a) * rr, Math.sin(a) * rr];
  const A = [-1.35, -1.08, -0.8, -0.52, -0.3];
  for (let i = 0; i < A.length - 1; i++) {
    const a = A[i], b = A[i + 1];
    bloc(at, [P(x0, r0, a), P(x1, r0, a), P(x1, r0, b), P(x0, r0, b), P(x0, r1, a), P(x1, r1, a), P(x1, r1, b), P(x0, r1, b)], couleur, T.carrosserie);
  }
  g = fusion(at.geos());
  ETRIERS.set(cle, g);
  return g;
}

// Les quatre roues d'un véhicule du domaine (et de l'enjambeur, et des voitures qu'on conduit) : à l'arrière sur le
// châssis (groupe), à l'avant sur deux pivots de direction portés par un essieu oscillant (il penche sur les bosses).
// g : géométries [arrière gauche, arrière droite, avant gauche, avant droite] ; demi-voie, hauteur et position le long
// du véhicule de l'arrière, puis de l'avant ; xPivot : le pivot de direction, quand il n'est pas dans la roue (la jambe
// de l'enjambeur : la roue déportée vers l'extérieur). Les deux roues arrière, qui tournent ensemble, ne font qu'un
// maillage (un appel de dessin et une ombre de moins) : rouesAr le donne deux fois (vehicules.js les règle pareil).
const PAIRES = new Map();
function paireRoues(gG, gD, x) {
  const cle = gG.uuid + gD.uuid + x;
  let p = PAIRES.get(cle);
  if (!p) {
    const a = gG.clone(), b = gD.clone();
    for (const [g, dx] of [[a, x], [b, -x]]) { const P = g.attributes.position.array; for (let i = 0; i < P.length; i += 3) P[i] += dx; }
    PAIRES.set(cle, p = fusion([a, b]));
  }
  return p;
}
export function roues(groupe, g, xAr, yAr, zAr, xAv, yAv, zAv, xPivot = xAv, mat = MAT) {
  const mk = (geo, parent, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; if (mat === MAT_LISSE) m.receiveShadow = true; parent.add(m); return m; };
  const ar = mk(paireRoues(g[0], g[1], xAr), groupe, 0, yAr, zAr);
  const essieu = new THREE.Group(); essieu.position.set(0, yAv, zAv); groupe.add(essieu);
  const pivots = [new THREE.Group(), new THREE.Group()];
  pivots[0].position.set(xPivot, 0, 0); pivots[1].position.set(-xPivot, 0, 0);
  essieu.add(pivots[0], pivots[1]);
  const d = xAv - xPivot;
  return { rouesAr: [ar, ar], rouesAv: [mk(g[2], pivots[0], d, 0, 0), mk(g[3], pivots[1], -d, 0, 0)], pivots, essieu };
}

/* ---------------------------------------------------------------- phares, la nuit
   Pas de vraie lampe (three.js recompilerait toutes les matières, et chaque pixel la paierait) : des glaces qui brillent,
   avec leur halo (un maillage additif), une flaque de lumière sur la route devant le véhicule, et des feux rouges à
   l'arrière. P : { av : [x, y, z] du phare droit-gauche (+x, repère du véhicule), ar : idem pour un feu arrière, ou null,
   halo : le rayon du halo d'un phare (0,26 m sans rien dire ; une voiture, des optiques plus fines : moins) ; plus : d'autres
   phares tournés vers l'avant, [x, y, z, halo] par paire (les projecteurs du toit du tracteur), facultatif } ;
   caisse : ce qui porte les feux (la caisse, ou la voiture) ; sol : ce qui porte la flaque, au ras du sol (sans le roulis de
   la caisse). Rend { groupe, flaque } (cachés tant qu'ils ne sont pas allumés : main.js). Matières partagées : allumerPhares(n) règle
   leur éclat d'après la nuit. */
let MAT_PHARES = null;
export function matieresPhares() {
  if (MAT_PHARES) return MAT_PHARES;
  // la flaque : un dégradé, vif près du véhicule, qui s'efface au loin et sur les côtés
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 128;
  const c = cv.getContext('2d'), img = c.createImageData(64, 128);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 64; x++) {
    const u = (x + 0.5) / 64 * 2 - 1, v = (y + 0.5) / 128, l = Math.max(0, 1 - Math.pow(Math.abs(u) / (0.45 + 0.55 * v), 2)) * Math.pow(1 - v, 1.4) * Math.min(1, v * 6);
    const i = (y * 64 + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = 255 * l; img.data[i + 3] = 255;
  }
  c.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const add = o => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, ...o });
  MAT_PHARES = {
    glaces: add({ vertexColors: true }),
    flaque: add({ map: tex, color: '#ffe2b0', opacity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
  };
  return MAT_PHARES;
}
export function allumerPhares(n) { const M = matieresPhares(); M.glaces.opacity = n; M.flaque.opacity = 0.42 * n; }
export function eclairage(P, caisse, sol = caisse) {
  const M = matieresPhares(), groupe = new THREE.Group(), G = [], halo = P.halo ?? 0.26;
  const disque = (x, y, z, r, coul, sz) => { const g = new THREE.CircleGeometry(r, 12); if (sz < 0) g.rotateY(Math.PI); g.translate(x, y, z); G.push(teinter(g, coul)); };
  for (const s of [1, -1]) {
    const [x, y, z] = P.av;
    disque(s * x, y, z + 0.01, halo * 0.29, '#fff6e2', 1); disque(s * x, y, z + 0.005, halo, '#2e2a24', 1);
    if (P.ar) { const [xr, yr, zr] = P.ar; disque(s * xr, yr, zr - 0.01, halo * 0.21, '#ff2a1a', -1); disque(s * xr, yr, zr - 0.005, halo * 0.62, '#3a0a06', -1); }
    for (const [x, y, z, r] of P.plus || []) { disque(s * x, y, z + 0.01, r * 0.29, '#fff6e2', 1); disque(s * x, y, z + 0.005, r, '#2e2a24', 1); }
    for (const [x, y, z, r] of P.arPlus || []) { disque(s * x, y, z - 0.01, r * 0.21, '#ff2a1a', -1); disque(s * x, y, z - 0.005, r * 0.62, '#3a0a06', -1); } // (d'autres feux arrière : une bande, deux feux l'un sur l'autre)
  }
  const glaces = new THREE.Mesh(fusion(G), M.glaces); glaces.renderOrder = 5; glaces.frustumCulled = false;
  // la flaque : 3,2 m de large, 10 m de long, posée au sol devant le pare-chocs
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 10).rotateX(-Math.PI / 2).translate(0, 0.04, P.av[2] + 5.4), M.flaque);
  fl.renderOrder = 4; fl.frustumCulled = false;
  groupe.add(glaces); groupe.visible = false; groupe.name = 'phares';
  caisse.add(groupe);
  // la flaque, à part (au sol) : main.js l'allume avec les glaces
  fl.visible = false; sol.add(fl);
  return { groupe, flaque: fl };
}

/* ---------------------------------------------------------------- feux des véhicules du domaine
   Feux stop (au freinage) et feux de recul (en marche arrière) : des pavés sans éclairage posés sur les feux, cachés tant
   qu'ils ne servent pas (aucun appel de dessin) ; vehicules.js les allume. stop, recul : [lx, ly, lz, x, y, z] par paire
   (x et -x). Le gyrophare du tracteur : une lentille orange qui tourne quand il roule. */
const MAT_RECUL = new THREE.MeshBasicMaterial({ color: '#fff4dc' });
export function feuxDomaine(caisse, stop, recul) {
  const f = {};
  for (const [k, l, mat] of [['stop', stop, () => MAT_STOP], ['recul', recul, () => MAT_RECUL]]) {
    if (!l) continue;
    const g = [];
    for (const [lx, ly, lz, x, y, z] of l) for (const s of [1, -1]) g.push(B(lx, ly, lz, '#fff', s * x, y, z));
    f[k] = fixe(new THREE.Mesh(fusion(g), mat())); f[k].visible = false; caisse.add(f[k]);
  }
  return f;
}
export function gyrophare(caisse, x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.visible = false; caisse.add(g);
  g.add(fixe(new THREE.Mesh(fusion([B(0.05, 0.085, 0.13, '#fff', 0.035, 0, 0), B(0.05, 0.085, 0.13, '#fff', -0.035, 0, 0)]), MAT_CLIGNO)));
  return g;
}

/* ---------------------------------------------------------------- carton de 6 bouteilles
   Un seul modèle pour tous : sur la palette du chai, dans les bras, dans le tracteur ou le van, devant les clients.
   Centré sur l'origine ; on les empile tous les PAS_CARTON mètres. */
export const PAS_CARTON = 0.29;
let geoCartonP = null;
export function geoCarton() {
  if (!geoCartonP) geoCartonP = fusion([B(0.36, 0.28, 0.32, '#b98a55'), B(0.37, 0.03, 0.06, '#e8d9b8', 0, 0.13, 0)]);
  return geoCartonP;
}
// Le chèque de l'épicerie, dans les mains puis posé sur le bureau du chai : une feuille (géométrie partagée)
let geoChequeP = null;
export function geoCheque() { return geoChequeP || (geoChequeP = compacter(B(0.17, 0.004, 0.08, '#f4efe2'))); }
// Une bouteille de 75 cl (mission 3 : l'habillage), debout, le fond à l'origine : tirée-bouchée (nue : le verre et le
// bouchon), ou habillée (capsule bordeaux, étiquette crème devant, contre-étiquette blanche et son QR code derrière).
// Pas de couvercle aux bouts cachés (contre l'épaule, le col, sous le bouchon ou la capsule).
const geoBouteilleP = {};
export function geoBouteille(habillee) {
  const k = habillee ? 'h' : 'n';
  if (geoBouteilleP[k]) return geoBouteilleP[k];
  const V = '#1f3b2a', L = [C(0.037, 0.037, 0.2, 8, V, 0, 0.1, 0, 'y', 0, 2), C(0.014, 0.037, 0.05, 8, V, 0, 0.225, 0, 'y', 0, 0), C(0.0135, 0.0145, 0.07, 6, V, 0, 0.285, 0, 'y', 0, habillee ? 0 : 1)];
  if (habillee) L.push(C(0.016, 0.016, 0.05, 6, '#8e2a3b', 0, 0.3, 0), B(0.05, 0.075, 0.012, '#f1e8d2', 0, 0.1, 0.034), B(0.044, 0.06, 0.012, '#fbfaf6', 0, 0.1, -0.034), B(0.02, 0.02, 0.004, '#1d1a26', 0, 0.105, -0.0415));
  else L.push(C(0.012, 0.012, 0.012, 6, '#c9a46a', 0, 0.322, 0, 'y', 0, 1));
  return (geoBouteilleP[k] = compacter(fusion(L)));
}
// Le carton ouvert du chai (mission 3) : celui où l'on prend l'échantillon ; rabats ouverts, les cols et les bouchons
// des bouteilles tirées-bouchées dépassent. Le fond à l'origine.
export function geoCartonOuvert() {
  const K = '#b98a55', L = [B(0.36, 0.28, 0.32, K, 0, 0.14, 0)];
  // les quatre rabats, ouverts vers l'extérieur
  L.push(B(0.36, 0.01, 0.14, '#a97c4b', 0, 0.3, 0.22, 0), B(0.36, 0.01, 0.14, '#a97c4b', 0, 0.3, -0.22, 0));
  L.push(B(0.14, 0.01, 0.32, '#a97c4b', 0.24, 0.3, 0, 0), B(0.14, 0.01, 0.32, '#a97c4b', -0.24, 0.3, 0, 0));
  // cinq bouteilles sur six (une est partie au labo, ou le sera) : le col et le bouchon (sans couvercle aux bouts cachés)
  for (const [x, z] of [[-0.11, -0.08], [0, -0.08], [0.11, -0.08], [-0.11, 0.08], [0.11, 0.08]]) {
    L.push(C(0.014, 0.03, 0.06, 6, '#1f3b2a', x, 0.27, z, 'y', 0, 0), C(0.0135, 0.0145, 0.07, 6, '#1f3b2a', x, 0.33, z, 'y', 0, 1), C(0.012, 0.012, 0.012, 6, '#c9a46a', x, 0.37, z, 'y', 0, 1));
  }
  return compacter(fusion(L));
}
// Les cartons d'un véhicule : 6 colonnes de 3 (colonne c : cartons 3c, 3c + 1, 3c + 2, de bas en haut), cachés tant
// qu'ils ne sont pas chargés. Dessinés d'un seul appel (instances : seulement les cartons visibles). Chaque carton est un
// petit objet { position, visible } (repère de la caisse) : le montrer ou le cacher met les instances à jour.
// base(c) : centre du carton du bas de la colonne c.
const M_CARTON = new THREE.Matrix4();
export function colonnes(caisse, base) {
  const im = new THREE.InstancedMesh(geoCarton(), MAT, 18), cartons = [];
  im.castShadow = true; im.receiveShadow = true; im.count = 0; im.name = 'cartons';
  caisse.add(im);
  const maj = () => {
    let n = 0;
    for (const c of cartons) if (c.vu) { const p = c.position; im.setMatrixAt(n++, M_CARTON.makeTranslation(p.x, p.y, p.z)); }
    im.count = n; im.visible = n > 0; im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); // vide : pas d'appel de dessin
  };
  for (let i = 0; i < 18; i++) {
    const [x, y, z] = base(Math.floor(i / 3));
    cartons.push({
      position: new THREE.Vector3(x, y + (i % 3) * PAS_CARTON, z), vu: false,
      get visible() { return this.vu; }, set visible(v) { if (!!v !== this.vu) { this.vu = !!v; maj(); } },
    });
  }
  maj();
  return cartons;
}

/* ---------------------------------------------------------------- tracteur
   Le tracteur du domaine (Teddy, 26/12/2026 : « tu vas rendre le tracteur plus réaliste sans les numeros et les gros pots
   d'échappement. tu vas t'inspirer de ce qui existe ») : un tracteur agricole d'aujourd'hui, d'après les proportions et les
   organes des vrais (capot qui plonge vers la calandre pour voir devant, cabine vitrée à quatre montants, échappement fin
   le long du montant avant droit, valises de lestage en fonte), sans marque, ni logo, ni nom, ni la livrée d'aucune : le
   bordeaux du domaine (le liseré du van), la fonte et les plastiques gris, les jantes claires. Même taille qu'avant (celui
   de compétition, du 01/12/2026 ; Teddy : « on veut un gros tracteur ») : roues arrière de 1,86 m, avant de 1,30 m,
   2,45 m d'empattement, 5,3 m de long avec ses masses, 2,76 m de large ; 3,4 m au toit (moins haut de 10 cm).
   Dessous, le moteur se voit entre le capot et l'essieu (bloc, filtres, alternateur) ; trois marches à gauche, le
   réservoir à droite ; dans la cabine, siège à accoudoir et ses commandes, tableau de bord, console, écran. La portière
   s'ouvre vers l'avant sur sa charnière (porte, gestes.js : portiere) ; son bas suit le garde-boue. Relevage trois points,
   prise de force, plateau arrière pour les cartons, chape d'attelage (remorque.js : ATT_Z).
   Repère : avant vers +z, +x à gauche, origine au sol (l'essieu arrière 0,9 m derrière, l'avant 1,55 m devant). */

// Pneu agricole : bande de roulement à crampons en chevrons, épaules arrondies, gros flanc, jante peinte en retrait à
// voile (une facette sur deux plus sombre : on la voit tourner), moyeu et écrous. Centre à l'origine, axe x, face
// extérieure du côté de `cote` ; nc crampons par moitié de bande. o (facultatif ; sans rien, le pneu de l'enjambeur) :
// crampon, la demi-épaisseur des crampons (plus gros, ils dépassent d'autant) ; jante, sa couleur ; rj, le rayon de la
// jante rapporté à celui du pneu (un gros pneu a plus de flanc) ; reel : la roue du tracteur du domaine (roueTracteur).
const PNEUS = new Map();
export function pneuAgricole(r, l, n, cote, nc, o = {}) {
  const cle = [r, l, n, cote, nc, o.crampon, o.jante, o.rj, o.reel].join();
  if (PNEUS.has(cle)) return PNEUS.get(cle);
  const at = new Atelier(), h = l / 2, PN = '#1c1c20', FL = '#26262b', JA = o.jante ?? '#efe3c6', MO = '#3b3d44';
  const P = (x, rr, a) => [x * cote, Math.cos(a) * rr, Math.sin(a) * rr], X = [cote, 0, 0];
  const rf = r * 0.9, rj = r * (o.rj ?? 0.6), rv = Math.min(r * 0.44, rj * 0.74); // épaule, bord de jante, voile
  if (o.reel) roueTracteur(at, P, r, h, rj, n, cote, JA);
  else {
    for (let i = 0; i < n; i++) {
      const a0 = i / n * TAU, a1 = (i + 1) / n * TAU, am = (a0 + a1) / 2, cy = Math.cos(am), sz = Math.sin(am);
      at.quad(P(-h * 0.86, r, a0), P(h * 0.86, r, a0), P(h * 0.86, r, a1), P(-h * 0.86, r, a1), PN, 0, [0, cy, sz]);
      for (const s of [1, -1]) {
        at.quad(P(s * h * 0.86, r, a0), P(s * h, rf, a0), P(s * h, rf, a1), P(s * h * 0.86, r, a1), PN, 0, [s * cote * 0.7, cy, sz]);
        at.quad(P(s * h, rf, a0), P(s * h * 0.95, rj, a0), P(s * h * 0.95, rj, a1), P(s * h, rf, a1), FL, 0, [s * cote, 0, 0]);
      }
      // jante : rebord, voile en retrait ; dedans, le flanc intérieur fermé
      at.quad(P(h * 0.95, rj, a0), P(h * 0.5, rj, a0), P(h * 0.5, rj, a1), P(h * 0.95, rj, a1), JA, T.carrosserie, [0, -cy, -sz]);
      at.quad(P(h * 0.5, rj, a0), P(h * 0.5, rv, a0), P(h * 0.5, rv, a1), P(h * 0.5, rj, a1), i % 2 ? assombrir(JA, 0.8) : JA, T.carrosserie, X);
      at.tri(P(h * 0.5, rv, a0), P(h * 0.5, rv, a1), P(h * 0.5, 0, 0), JA, T.carrosserie, X);
      at.tri(P(-h * 0.95, rj, a0), P(-h * 0.95, rj, a1), P(-h * 0.95, 0, 0), FL, 0, [-cote, 0, 0]);
    }
    // moyeu (octogone en saillie) et six écrous
    const rm = rv * 0.42, e = h * 0.5;
    for (let i = 0; i < 8; i++) {
      const a0 = i / 8 * TAU, a1 = (i + 1) / 8 * TAU;
      at.quad(P(e, rm, a0), P(e + 0.05, rm, a0), P(e + 0.05, rm, a1), P(e, rm, a1), MO, T.carrosserie, [0, Math.cos((a0 + a1) / 2), Math.sin((a0 + a1) / 2)]);
    }
    at.poly(Array.from({ length: 8 }, (_, i) => P(e + 0.05, rm, i / 8 * TAU)), MO, T.carrosserie, X);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; barre(at, P(e, rv * 0.66, a), P(e + 0.035, rv * 0.66, a), 0.016, '#9a9da3', T.carrosserie); }
  }
  // crampons : sur chaque moitié de la bande, une barre en biais du milieu vers l'épaule ; les deux moitiés décalées,
  // la pointe du chevron en avant quand la roue avance
  const da = h * 0.9 / r, ec = o.crampon ?? 0.026, c0 = o.crampon ? ec * 0.85 : 0.022, c1 = o.crampon ? ec * 1.2 : 0.03;
  for (let i = 0; i < nc; i++) for (const s of [1, -1]) {
    const a = (i + (s > 0 ? 0 : 0.5)) / nc * TAU;
    barre(at, P(s * h * 0.06, r + c0, a), P(s * h * 0.97, rf + c1, a - da), ec, '#29251f', 0); // (un peu de terre dans les crampons)
  }
  const g = o.reel ? lisser(fusion(at.geos())) : fusion(at.geos());
  PNEUS.set(cle, g);
  return g;
}

// La roue du tracteur du domaine, sans ses crampons (pneuAgricole les pose) : le flanc bombé, le bourrelet, le rebord clair
// de la jante, son creux, le voile en cuvette et ses huit ajours, le disque boulonné, le réducteur en saillie. Lissée.
function roueTracteur(at, P, r, h, rj, n, cote, JA) {
  const PN = '#1c1c20', FL = '#232327', X = [cote, 0, 0], CR = T.carrosserie, creux = assombrir(JA, 0.72);
  // [x, rayon] du bord de la bande jusqu'au moyeu, et la teinte de chaque anneau (entre un point et le suivant)
  const xm = h * 0.72, R = [[h * 0.84, r], [h * 0.98, r * 0.94], [h * 1.03, r * 0.8], [h * 0.93, rj * 1.06], [h * 0.93, rj], [h * 0.5, rj * 0.93], [h * 0.2, rj * 0.66], [h * 0.24, rj * 0.36], [xm, rj * 0.32], [xm + 0.03, rj * 0.2]];
  const K = [[PN, 0], [FL, 0], [FL, 0], [JA, CR], [creux, CR], [JA, CR], [JA, CR], ['#5a5d64', 0], ['#5a5d64', 0]];
  for (let i = 0; i < n; i++) {
    const a0 = i / n * TAU, a1 = (i + 1) / n * TAU, am = (a0 + a1) / 2, cy = Math.cos(am), sz = Math.sin(am);
    at.quad(P(-h * 0.84, r, a0), P(h * 0.84, r, a0), P(h * 0.84, r, a1), P(-h * 0.84, r, a1), PN, 0, [0, cy, sz]);
    for (let k = 0; k < K.length; k++) {
      const [xa, ra] = R[k], [xb, rb] = R[k + 1], dx = xb - xa, dr = rb - ra; // (la normale du profil : (-dr, dx), vers le dehors)
      at.quad(P(xa, ra, a0), P(xb, rb, a0), P(xb, rb, a1), P(xa, ra, a1), K[k][0], K[k][1], [-dr * cote, dx * cy, dx * sz]);
    }
    const [xf, rf] = R[R.length - 1]; at.tri(P(xf, rf, a0), P(xf, rf, a1), P(xf, 0, 0), '#5a5d64', 0, X);
    at.quad(P(-h * 0.84, r, a0), P(-h, r * 0.9, a0), P(-h, r * 0.9, a1), P(-h * 0.84, r, a1), PN, 0, [-cote * 0.7, cy, sz]);
    at.quad(P(-h, r * 0.9, a0), P(-h * 0.9, rj, a0), P(-h * 0.9, rj, a1), P(-h, r * 0.9, a1), FL, 0, [-cote, 0, 0]);
    at.tri(P(-h * 0.9, rj, a0), P(-h * 0.9, rj, a1), P(-h * 0.9, 0, 0), '#2b2c30', 0, [-cote, 0, 0]);
  }
  // les ajours du voile (des ovales sombres sur la cuvette), les écrous du disque
  const vo = (t, a) => P(h * (0.5 - 0.3 * t) + 0.006, rj * (0.93 - 0.27 * t), a);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * TAU, L = [];
    for (let q = 0; q < 8; q++) L.push(vo(0.52 + 0.3 * Math.sin(q / 8 * TAU), a + 0.15 * Math.cos(q / 8 * TAU)));
    at.poly(L, '#1b1c1f', 0, X);
    const b = (i + 0.5) / 8 * TAU; barre(at, P(h * 0.2, rj * 0.49, b), P(h * 0.2 + 0.035, rj * 0.49, b), 0.014, '#85888e', CR);
  }
}

// Un prisme : le contour convexe [[y, z], ...] tendu de x0 à x1 (les valises de lestage, un flanc, un réservoir)
function prisme(at, pts, x0, x1, col, ty) {
  let cy = 0, cz = 0; for (const [y, z] of pts) { cy += y / pts.length; cz += z / pts.length; }
  for (let i = 0; i < pts.length; i++) {
    const [ya, za] = pts[i], [yb, zb] = pts[(i + 1) % pts.length];
    at.quad([x0, ya, za], [x1, ya, za], [x1, yb, zb], [x0, yb, zb], col, ty, [0, (ya + yb) / 2 - cy, (za + zb) / 2 - cz]);
  }
  for (const x of [x0, x1]) at.poly(pts.map(([y, z]) => [x, y, z]), col, ty, [x === Math.max(x0, x1) ? 1 : -1, 0, 0]);
}
// un rectangle [y0, y1] x [z0, z1] aux coins coupés de c, pour prisme
const coins = (y0, y1, z0, z1, c) => [[y0, z0 + c], [y0, z1 - c], [y0 + c, z1], [y1 - c, z1], [y1, z1 - c], [y1, z0 + c], [y1 - c, z0], [y0 + c, z0]];
// Une galette aux coins ronds (le toit de la cabine) : des couches [y, demi-largeur, z arrière, z avant, [couleur, type] de
// l'anneau jusqu'à la suivante], fermée dessus et dessous
function galette(at, couches, dessous) {
  const N = 28, pt = ([y, w, z0, z1], i) => {
    const a = i / N * TAU, c = Math.cos(a), s = Math.sin(a), e = 0.36;
    return [Math.sign(c) * Math.abs(c) ** e * w, y, (z0 + z1) / 2 + Math.sign(s) * Math.abs(s) ** e * (z1 - z0) / 2];
  };
  for (let k = 0; k < couches.length - 1; k++) {
    const A = couches[k], B_ = couches[k + 1], dw = A[1] - B_[1], dy = B_[0] - A[0];
    for (let i = 0; i < N; i++) { const am = (i + 0.5) / N * TAU; at.quad(pt(A, i), pt(A, i + 1), pt(B_, i + 1), pt(B_, i), A[4][0], A[4][1], [Math.cos(am) * dy, dw, Math.sin(am) * dy]); }
  }
  const H = couches[couches.length - 1], L = i => pt(couches[0], i);
  for (let i = 0; i < N; i++) {
    at.tri([0, H[0] + 0.012, (H[2] + H[3]) / 2], pt(H, i), pt(H, i + 1), H[4][0], H[4][1], [0, 1, 0]);
    at.tri([0, couches[0][0], (couches[0][2] + couches[0][3]) / 2], L(i), L(i + 1), dessous, 0, [0, -1, 0]);
  }
}
// Le garde-boue d'une roue avant, dans le repère de son pivot de direction (la roue au centre : il braque et penche avec
// elle, sans tourner avec elle) : une lame de plastique au-dessus du pneu (R, son rayon ; l, sa largeur), ses bords
// retombés, son dessous, et son bras jusqu'à la fusée, du côté intérieur (-cote). Géométrie partagée.
const GARDE_BOUE_AV = new Map();
function gardeBoueAvant(cote, R, l, col) {
  const cle = [cote, R, l, col].join();
  if (GARDE_BOUE_AV.has(cle)) return GARDE_BOUE_AV.get(cle);
  const at = new Atelier(), h = l / 2, N = 12;
  const S = [[-h, R - 0.05], [-h + 0.02, R - 0.012], [-h + 0.07, R], [h - 0.07, R], [h - 0.02, R - 0.012], [h, R - 0.05]];
  const P = ([x, r], i, d = 0) => { const f = (22 + i * 118 / N) * Math.PI / 180; return [x, Math.sin(f) * (r - d), Math.cos(f) * (r - d)]; };
  for (let i = 0; i < N; i++) {
    const f = (22 + (i + 0.5) * 118 / N) * Math.PI / 180, n = [0, Math.sin(f), Math.cos(f)];
    for (let k = 0; k < S.length - 1; k++) {
      const dx = S[k + 1][0] - S[k][0], dr = S[k + 1][1] - S[k][1];
      at.quad(P(S[k], i), P(S[k + 1], i), P(S[k + 1], i + 1), P(S[k], i + 1), col, 0, [-dr, n[1] * dx, n[2] * dx]);
    }
    at.quad(P([-h, R - 0.05], i), P([h, R - 0.05], i), P([h, R - 0.05], i + 1), P([-h, R - 0.05], i + 1), '#1a1a1d', 0, [0, -n[1], -n[2]]);
  }
  for (const [i, sg] of [[0, 1], [N, -1]]) at.poly(S.map(q => P(q, i)), col, 0, sg > 0 ? [0, -1, 0.4] : [0, -1, -0.4]);
  barre(at, [-cote * (h - 0.02), R - 0.05, -0.05], [-cote * (h + 0.06), 0.1, -0.05], 0.022, '#2b2b30', 0);
  const g = lisser(fusion(at.geos()));
  GARDE_BOUE_AV.set(cle, g);
  return g;
}

export function tracteur() {
  const groupe = new THREE.Group();
  const caisse = new THREE.Group(); groupe.add(caisse);
  const OR = '#7d1f2e', GRIS = '#62656c', FONTE = '#55585e', FONCE = '#3a3c42', PLAST = '#43454b', NOIR = '#1c1d20', CLAIR = '#d9d6cc', TOIT = '#dedbd2', ACIER = '#3a3b41';
  const PEINT = T.carrosserie, TERREUX = '#4a4641', LAMPE = ['#f4efe2', T.vitre];
  const at = new Atelier(), atV = new Atelier(), atP = new Atelier(), atPV = new Atelier(), corps = [];
  // les cotes : les roues (rayon, crampons compris, et hauteur de l'essieu ; demi-voie ; largeur du pneu ; position le
  // long), le plancher de la cabine, le dessus des trois marches et leur milieu (le long), le dessous du toit
  const RAR = 0.93, XAR = 1.02, LAR = 0.6, ZAR = -0.9, RAV = 0.65, XAV = 0.95, LAV = 0.46, ZAV = 1.55;
  const F = 1.54, MARCHES = [0.42, 0.8, 1.18], ZM = 0.24, YT = F + 1.66;
  // la cabine : ses montants avant (ZA), milieu (ZB) et arrière (ZC) ; son flanc, qui s'évase un peu vers le haut
  const ZA = 0.38, ZB = -0.54, ZC = -1.28, flanc = y => 0.7 + 0.035 * (y - F) / 1.66;

  /* -- capot : bombé, il plonge vers la calandre et s'arrondit au nez (coque lissée) ; ses bas de flancs remontent derrière
     les roues avant (le moteur se voit dessous) */
  const N_ = { z: [0.4, 1.0, 1.4, 1.8, 2.1, 2.28, 2.4, 2.47, 2.505], w: [0.5, 0.495, 0.485, 0.47, 0.455, 0.44, 0.415, 0.38, 0.33], y: [2.16, 2.12, 2.075, 2.01, 1.94, 1.88, 1.82, 1.75, 1.67], b: [1.4, 1.38, 1.34, 1.24, 1.16, 1.13, 1.12, 1.13, 1.16] };
  const zs = [0.4, 0.7, 1.0, 1.25, 1.5, 1.75, 1.95, 2.12, 2.26, 2.37, 2.44, 2.48, 2.505];
  const capot = coque(at, zs, z => {
    const w = itp(N_.z, N_.w, z), y = itp(N_.z, N_.y, z), b = itp(N_.z, N_.b, z), m = y - 0.34;
    return [[0, y], [w * 0.36, y - 0.005], [w * 0.62, y - 0.022], [w * 0.8, y - 0.055], [w * 0.92, y - 0.11], [w * 0.98, y - 0.19], [w, m], [w, (m + b) / 2], [w * 0.985, b + 0.06], [w * 0.95, b]];
  }, (g, k) => k === 8 ? [FONCE, PEINT] : [OR, PEINT], false);
  fond(at, capot.A[0], OR, PEINT, -1); // (contre la cabine)
  // la ligne d'ouverture du capot, une nervure sombre de chaque côté du dessus
  decor(at, capot, 2, 0.42, 2.3, 0.3, 0.36, 0.002, '#4f121d', PEINT);
  // les grilles des flancs : un fond noir qui s'effile vers l'arrière, ses lames
  decor(at, capot, 6, 1.32, 2.3, z => 0.62 - 0.5 * (z - 1.32) / 0.98, 1, 0.004, NOIR, 0);
  decor(at, capot, 7, 1.32, 2.3, 0, z => 0.25 + 0.5 * (z - 1.32) / 0.98, 0.004, NOIR, 0);
  for (let z = 1.46; z < 2.26; z += 0.09) { const v = 0.66 - 0.5 * (z - 1.32) / 0.98; decor(at, capot, 6, z, z + 0.022, v, 1, 0.009, '#3c3f45', PEINT); decor(at, capot, 7, z, z + 0.022, 0, 0.2 + 0.5 * (z - 1.32) / 0.98, 0.009, '#3c3f45', PEINT); }
  // la calandre : la face du nez, noire, ses lames fines ; les phares en amande aux coins
  const zc = 2.509;
  fond(at, capot.A[capot.A.length - 1], '#141518', 0, 1);
  for (let y = 1.2; y < 1.5; y += 0.042) plaque(at, -0.3, 0.3, y, y + 0.014, zc, 1, '#4b4e55', PEINT);
  for (const s of [1, -1]) {
    at.poly([[s * 0.13, 1.545, zc + 0.001], [s * 0.312, 1.52, zc + 0.001], [s * 0.3, 1.63, zc + 0.001], [s * 0.15, 1.605, zc + 0.001]], '#c9ccd0', PEINT, [0, 0, 1]);
    at.poly([[s * 0.145, 1.555, zc + 0.003], [s * 0.305, 1.533, zc + 0.003], [s * 0.292, 1.618, zc + 0.003], [s * 0.16, 1.596, zc + 0.003]], ...LAMPE, [0, 0, 1]);
  }

  /* -- dessous : le moteur entre le capot et le carter (bloc, culasse, filtres, alternateur, poulies), le support avant en
     fonte, l'essieu, ses moyeux et le vérin de direction */
  corps.push(B(0.56, 0.56, 1.36, FONTE, 0, 1.12, 1.08), B(0.44, 0.24, 1.2, TERREUX, 0, 0.74, 1.1), B(0.6, 0.1, 1.1, GRIS, 0, 1.3, 1.05));
  for (const z of [0.72, 0.92]) corps.push(C(0.055, 0.055, 0.2, 10, z < 0.8 ? '#c9c6bd' : '#3a4a5c', 0.36, 1.12, z), C(0.03, 0.03, 0.12, 8, GRIS, 0.32, 1.25, z, 'x'));
  corps.push(C(0.085, 0.085, 0.16, 12, '#8c8f95', 0.35, 1.2, 1.3, 'z'), C(0.055, 0.055, 0.2, 10, GRIS, -0.36, 1.18, 1.25, 'z'));
  barre(at, [0.3, 0.98, 0.5], [0.33, 1.02, 1.45], 0.016, NOIR, 0); barre(at, [-0.3, 1.02, 0.5], [-0.33, 0.96, 1.45], 0.016, NOIR, 0);
  for (const s of [1, -1]) prisme(at, [[0.68, 1.2], [0.6, 1.5], [0.6, 2.05], [0.74, 2.46], [1.16, 2.46], [1.16, 1.95], [0.98, 1.4]], s * 0.2, s * 0.31, FONTE, 0);
  corps.push(B(0.42, 0.34, 0.5, FONCE, 0, 0.96, 2.2));
  for (const s of [1, -1]) {
    bloc(at, [[0, 0.52, 1.44], [s * 0.66, 0.57, 1.47], [s * 0.66, 0.57, 1.63], [0, 0.52, 1.66], [0, 0.74, 1.44], [s * 0.66, 0.7, 1.47], [s * 0.66, 0.7, 1.63], [0, 0.74, 1.66]], TERREUX, 0);
    corps.push(C(0.12, 0.12, 0.12, 12, FONTE, s * 0.68, RAV, ZAV, 'x'), C(0.05, 0.05, 0.3, 8, FONTE, s * 0.68, RAV, ZAV));
    barre(at, [s * 0.1, 0.63, 1.38], [s * 0.62, 0.63, 1.36], 0.022, '#9a9da3', PEINT);
  }
  corps.push(C(0.045, 0.045, 0.36, 8, FONCE, 0, 0.63, 1.38, 'x'));
  // les masses avant : huit valises de fonte sur leur support, la poignée creusée dans chacune, la goupille, le crochet
  corps.push(B(0.5, 0.14, 0.34, FONCE, 0, 0.84, 2.56), B(0.9, 0.1, 0.12, FONCE, 0, 1.0, 2.6));
  const VALISE = [[0.76, 2.62], [0.76, 2.84], [0.84, 2.92], [1.16, 2.95], [1.25, 2.9], [1.27, 2.74], [1.2, 2.6], [1.02, 2.58]];
  for (let i = 0; i < 8; i++) { const x = -0.427 + i * 0.122; prisme(at, VALISE, x - 0.054, x + 0.054, i % 2 ? '#5b5e65' : '#54575d', 0); at.quad([x - 0.034, 1.07, 2.947], [x + 0.034, 1.07, 2.947], [x + 0.034, 1.13, 2.953], [x - 0.034, 1.13, 2.953], '#141518', 0, [0, 0, 1]); }
  corps.push(B(0.14, 0.1, 0.24, FONCE, 0, 0.7, 2.86), C(0.022, 0.022, 0.18, 6, '#9a9da3', 0, 0.7, 2.94));

  /* -- transmission, pont arrière et ses trompettes ; à droite, le réservoir de plastique et le coffre de la batterie ;
     à gauche, les trois marches (dessus à 0,42, 0,80 et 1,18 m : gestes.js, MONTEES.tracteur) entre leurs montants */
  corps.push(B(0.6, 0.62, 1.7, FONTE, 0, 1.05, -0.42), B(0.42, 0.2, 1.1, TERREUX, 0, 0.68, -0.1));
  corps.push(C(0.27, 0.27, 0.52, 14, FONTE, 0, RAR, ZAR, 'x'));
  for (const s of [1, -1]) corps.push(C(s > 0 ? 0.18 : 0.13, s > 0 ? 0.13 : 0.18, 0.46, 12, FONTE, s * 0.49, RAR, ZAR, 'x'));
  prisme(at, coins(0.62, 1.4, -0.02, 0.74, 0.09), -0.98, -0.5, PLAST, 0);
  prisme(at, coins(0.7, 1.3, 0.1, 0.62, 0.05), -0.995, -0.97, '#4c4e55', 0); // (son flanc nervuré)
  corps.push(C(0.055, 0.055, 0.06, 10, '#141518', -0.84, 1.42, 0.52), B(0.24, 0.2, 0.3, FONCE, 0.52, 1.24, 0.2));
  for (const y of MARCHES) {
    corps.push(B(0.32, 0.04, 0.26, GRIS, 0.78, y - 0.02, ZM));
    for (let k = -1; k <= 1; k++) corps.push(B(0.28, 0.006, 0.02, '#7c7f86', 0.78, y + 0.002, ZM + k * 0.07));
  }
  for (const dz of [-0.14, 0.14]) corps.push(B(0.035, 1.12, 0.035, ACIER, 0.93, 0.9, ZM + dz));
  // la main courante basse, sur le nez du garde-boue (la portière passe au-dessus) ; celle du montant, dans l'ouverture
  barre(at, [0.95, 1.6, -0.08], [0.95, 1.745, -0.12], 0.014, ACIER, 0); barre(at, [0.95, 1.745, -0.12], [0.95, 1.745, -0.3], 0.014, ACIER, 0);
  barre(at, [0.64, 2.05, -0.47], [0.65, 2.6, -0.47], 0.015, '#c8a13a', 0);

  /* -- la cabine : le plancher, les montants noirs, la cloison avant de part et d'autre du capot, la traverse et le bas de
     l'arrière ; les vitres à part (MAT_VITRE) ; à gauche, la portière sur sa charnière avant */
  corps.push(B(1.36, 0.08, 1.7, FONCE, 0, F - 0.04, -0.46), B(1.26, 0.012, 1.0, '#33353a', 0, F + 0.006, -0.1));
  const X_ = (s, y, z, d = 0) => [s * (flanc(y) + d), y, z];
  // le bas de la portière : droit au-dessus des marches, puis l'arc du garde-boue
  const yG = z => Math.max(1.5, RAR + Math.sqrt(Math.max(0, 1.1 * 1.1 - (z - ZAR) ** 2)));
  const BAS = [ZA - 0.03, 0.06, -0.06, -0.18, -0.34, ZB + 0.05].map(z => [z, yG(z)]), HAUT_V = YT - 0.05;
  for (const s of [1, -1]) {
    barre(at, X_(s, F - 0.04, ZA + 0.02), X_(s, YT, ZA), 0.034, NOIR, PEINT);
    barre(at, X_(s, 1.9, ZB), X_(s, YT, ZB), 0.03, NOIR, PEINT);
    barre(at, X_(s, 1.9, ZC, -0.03), X_(s, YT, ZC, -0.03), 0.036, NOIR, PEINT);
    // le pare-brise descend de chaque côté du capot ; dessous, la cloison
    at.quad(X_(s, F - 0.08, ZA + 0.03, -0.02), [s * 0.4, F - 0.08, ZA + 0.03], [s * 0.4, 1.72, ZA + 0.03], X_(s, 1.72, ZA + 0.03, -0.02), FONCE, 0, [0, 0, 1]);
    atV.quad(X_(s, 1.72, ZA + 0.02, -0.03), [s * 0.5, 1.72, ZA + 0.02], [s * 0.5, 2.17, ZA + 0.02], X_(s, 2.17, ZA + 0.02, -0.03), VITRE, undefined, [0, 0, 1]);
    // la vitre de custode, au-dessus du garde-boue
    atV.poly([[ZB, HAUT_V], [ZB, 1.95], [-0.72, 2.01], [ZAR, 2.03], [-1.08, 2.01], [ZC, 1.95], [ZC, HAUT_V]].map(([z, y]) => X_(s, y, z)), VITRE, undefined, [s, 0, 0]);
    barre(at, X_(s, 1.97, ZB), X_(s, 2.01, ZAR), 0.016, NOIR, 0); barre(at, X_(s, 2.01, ZAR), X_(s, 1.95, ZC), 0.016, NOIR, 0);
    // la portière (à gauche, à part) et son pendant fixe à droite : une grande vitre dans son cadre fin
    const a = s > 0 ? atP : at, v = s > 0 ? atPV : atV, C_ = [[ZA - 0.03, HAUT_V], ...BAS, [ZB + 0.05, HAUT_V]].map(([z, y]) => X_(s, y, z, 0.012));
    v.poly(C_, VITRE, undefined, [s, 0, 0]);
    for (let i = 0; i < C_.length; i++) barre(a, C_[i], C_[(i + 1) % C_.length], 0.017, NOIR, PEINT);
    if (s > 0) { barre(a, X_(s, 2.0, -0.45, 0.05), X_(s, 2.13, -0.45, 0.05), 0.014, '#85888e', PEINT); barre(a, X_(s, 1.62, 0.22, -0.03), X_(s, 2.2, 0.22, -0.03), 0.012, ACIER, 0); }
  }
  atV.quad(X_(1, 2.17, ZA + 0.02, -0.03), X_(-1, 2.17, ZA + 0.02, -0.03), X_(-1, HAUT_V, ZA + 0.01, -0.03), X_(1, HAUT_V, ZA + 0.01, -0.03), VITRE, undefined, [0, 0, 1]);
  atV.quad(X_(1, 1.98, ZC, -0.05), X_(-1, 1.98, ZC, -0.05), X_(-1, HAUT_V, ZC, -0.05), X_(1, HAUT_V, ZC, -0.05), VITRE, undefined, [0, 0, -1]);
  corps.push(B(1.3, 0.46, 0.05, FONCE, 0, 1.74, ZC), B(1.34, 0.05, 0.06, NOIR, 0, YT - 0.03, ZA), B(1.34, 0.05, 0.06, NOIR, 0, YT - 0.03, ZC));
  for (const s of [1, -1]) { corps.push(B(0.05, 0.05, 1.62, NOIR, s * 0.72, YT - 0.03, -0.45)); prisme(at, [[F, ZB - 0.02], [1.93, ZB - 0.02], [1.98, ZAR], [1.93, ZC], [F, ZC]], s * 0.6, s * 0.67, '#33353a', 0); }
  // l'essuie-glace, garé en bas du pare-brise
  barre(at, [0.05, 2.2, ZA + 0.045], [0.5, 2.26, ZA + 0.045], 0.008, NOIR, 0);
  // le toit, une coque claire aux coins ronds, qui déborde ; les projecteurs dans son bandeau, devant et derrière ; les
  // rétroviseurs pendus à ses coins, sur leurs bras ; le gyrophare
  const Z0 = -1.52, Z1 = 0.6, YH = YT + 0.21;
  galette(at, [[YT, 0.77, Z0 + 0.05, Z1 - 0.05, [NOIR, PEINT]], [YT + 0.04, 0.83, Z0, Z1, [NOIR, PEINT]], [YT + 0.12, 0.835, Z0, Z1, [TOIT, PEINT]], [YT + 0.165, 0.81, Z0 + 0.03, Z1 - 0.04, [TOIT, PEINT]], [YT + 0.195, 0.72, Z0 + 0.12, Z1 - 0.14, [TOIT, PEINT]]], '#5d5f64');
  for (const s of [1, -1]) {
    for (const x of [0.46, 0.64]) corps.push(B(0.15, 0.075, 0.04, FONCE, s * x, YT + 0.08, Z1 - 0.01), teinter(B(0.12, 0.052, 0.01, LAMPE[0], s * x, YT + 0.08, Z1 + 0.012), ...LAMPE));
    corps.push(B(0.15, 0.075, 0.04, FONCE, s * 0.58, YT + 0.08, Z0 + 0.01), teinter(B(0.12, 0.052, 0.01, LAMPE[0], s * 0.58, YT + 0.08, Z0 - 0.012), ...LAMPE));
    barre(at, [s * 0.74, YT + 0.03, 0.46], [s * 1.0, YT - 0.06, 0.68], 0.013, NOIR, 0); barre(at, [s * 1.0, YT - 0.06, 0.68], [s * 1.0, YT - 0.5, 0.68], 0.011, NOIR, 0);
    prisme(at, coins(YT - 0.48, YT - 0.12, 0.665, 0.71, 0.012), s * 0.91, s * 1.09, NOIR, PEINT);
    at.quad([s * 0.925, YT - 0.46, 0.663], [s * 1.075, YT - 0.46, 0.663], [s * 1.075, YT - 0.14, 0.663], [s * 0.925, YT - 0.14, 0.663], '#8ea2b4', T.vitre, [0, 0, -1]);
  }
  corps.push(C(0.06, 0.07, 0.04, 10, ACIER, 0.6, YH - 0.02, -1.2), C(0.05, 0.055, 0.1, 10, '#e88a2a', 0.6, YH + 0.05, -1.2));

  /* -- l'échappement : un tube fin et sombre qui sort du capot à droite et longe le montant avant de la cabine, dans son
     pare-chaleur ajouré, le bout coupé en biseau (particules.js : la fumée en sort, echappement) */
  const XE = -0.8, ZE = 0.5, YE = YT + 0.1;
  barre(at, [-0.47, 1.62, 0.62], [-0.72, 1.66, 0.56], 0.036, '#4b4742', 0);
  corps.push(C(0.036, 0.036, YE - 1.62, 10, '#55565a', XE, (YE + 1.62) / 2, ZE, 'y', 0, 0), C(0.03, 0.03, 0.01, 8, '#101114', XE, YE - 0.012, ZE));
  corps.push(C(0.058, 0.058, 0.95, 12, '#2f3035', XE, 2.2, ZE, 'y', 0, 2)); // (le pot, sur le montant)
  for (const y of [1.86, 2.0, 2.14, 2.28, 2.42, 2.56]) for (const a of [-0.9, 0, 0.9]) { const c = Math.cos(a), k = Math.sin(a), e = 0.0595, q = 0.016; at.quad([XE - c * e - k * q, y - 0.045, ZE + k * e - c * q], [XE - c * e + k * q, y - 0.045, ZE + k * e + c * q], [XE - c * e + k * q, y + 0.045, ZE + k * e + c * q], [XE - c * e - k * q, y + 0.045, ZE + k * e - c * q], '#101114', 0, [-c, 0, k]); }
  for (const y of [1.78, 2.64]) barre(at, [XE, y, ZE], [-0.7, y, ZA + 0.02], 0.014, ACIER, 0);

  /* -- dedans : la colonne et le tableau de bord, son compte-tours et ses jauges ; les pédales ; la console de droite, ses
     leviers, le joystick de l'accoudoir, l'écran ; le siège suspendu, galbé */
  prisme(at, [[F, 0.04], [F, 0.34], [F + 0.5, 0.34], [F + 0.56, 0.22], [F + 0.5, 0.05]], -0.2, 0.2, '#2f3136', 0);
  {
    const n = [0, 0.3, -1];
    at.quad([-0.17, F + 0.27, 0.041], [0.17, F + 0.27, 0.041], [0.17, F + 0.48, 0.044], [-0.17, F + 0.48, 0.044], '#15171b', 0, n);
    for (const [x, r] of [[0, 0.068], [-0.115, 0.036], [0.115, 0.036]]) at.poly(Array.from({ length: 10 }, (_, i) => [x + Math.cos(i / 10 * TAU) * r, F + 0.38 + Math.sin(i / 10 * TAU) * r, 0.037]), '#dfe2e0', 0, n);
  }
  barre(at, [0, F + 0.4, 0.05], [0, F + 0.63, -0.15], 0.028, '#222', 0);
  barre(at, [0.3, F + 0.02, 0.3], [0.36, F + 0.5, 0.29], 0.014, ACIER, 0); // (la poignée du tableau de bord, à la montée)
  for (const [x, w] of [[0.24, 0.09], [-0.16, 0.08], [-0.27, 0.08]]) { const p = B(w, 0.02, 0.14, '#5a5d63'); p.rotateX(-0.6); corps.push(deplacer(p, x, F + 0.09, 0.0)); }
  prisme(at, [[F, -0.98], [F, 0.1], [F + 0.34, 0.04], [F + 0.46, -0.3], [F + 0.46, -0.98]], -0.62, -0.38, '#33353a', 0);
  for (const [x, z, c] of [[-0.44, -0.16, '#c23a2a'], [-0.5, -0.16, '#d8b13a'], [-0.56, -0.16, NOIR]]) { barre(at, [x, F + 0.4, z], [x, F + 0.52, z + 0.03], 0.008, ACIER, 0); corps.push(C(0.018, 0.018, 0.04, 8, c, x, F + 0.53, z + 0.03)); }
  barre(at, [-0.5, F + 0.4, 0.02], [-0.5, F + 0.74, 0.08], 0.012, ACIER, 0); corps.push(B(0.2, 0.15, 0.025, '#15171b', -0.5, F + 0.8, 0.08), B(0.17, 0.12, 0.004, '#2f6f78', -0.5, F + 0.8, 0.065));
  corps.push(C(0.12, 0.16, 0.14, 12, NOIR, 0, F + 0.07, -0.66), B(0.4, 0.04, 0.4, FONCE, 0, F + 0.15, -0.64));
  prisme(at, [[F + 0.16, -0.86], [F + 0.16, -0.42], [F + 0.2, -0.36], [F + 0.255, -0.37], [F + 0.26, -0.5], [F + 0.25, -0.86]], -0.25, 0.25, '#3a3d44', 0);
  for (const [x0, x1, d] of [[-0.24, 0.24, 0], [-0.25, -0.15, 0.035], [0.15, 0.25, 0.035]]) prisme(at, [[F + 0.24, -0.96], [F + 0.24, -0.85 + d], [F + 0.55, -0.88 + d], [F + 0.8, -0.93 + d], [F + 0.86, -0.98], [F + 0.82, -1.04], [F + 0.4, -0.99]], x0, x1, d ? '#2b2d32' : '#3a3d44', 0);
  prisme(at, coins(F + 0.89, F + 1.06, -1.05, -0.97, 0.02), -0.12, 0.12, '#2b2d32', 0); barre(at, [0, F + 0.8, -1.0], [0, F + 0.92, -1.01], 0.02, NOIR, 0);
  for (const s of [1, -1]) corps.push(B(0.07, 0.05, s < 0 ? 0.42 : 0.32, '#2a2a2e', s * 0.3, F + 0.44, s < 0 ? -0.62 : -0.68), B(0.03, 0.2, 0.05, '#2a2a2e', s * 0.29, F + 0.34, -0.84));
  corps.push(C(0.018, 0.022, 0.1, 8, NOIR, -0.3, F + 0.51, -0.46));

  /* -- garde-boue arrière : la tôle peinte au-dessus de chaque roue, son élargisseur de plastique noir au bord retombé, son
     dessous, sa joue intérieure jusqu'au plancher ; les feux arrière sur une patte (rouge, orange et blanc : le stop et le
     recul s'y allument), un clignotant devant */
  const R = 1.05, xi = 0.68, NA = 18, QG = [[xi, R], [1.12, R], [1.14, R + 0.012], [1.3, R + 0.004], [1.36, R - 0.03], [1.38, R - 0.09]];
  const pg = (s, [x, r], i) => { const f = (25 + i * 150 / NA) * Math.PI / 180; return [s * x, RAR + r * Math.sin(f), ZAR + r * Math.cos(f)]; };
  for (const s of [1, -1]) {
    for (let i = 0; i < NA; i++) {
      const f = (25 + (i + 0.5) * 150 / NA) * Math.PI / 180, n = [0, Math.sin(f), Math.cos(f)];
      for (let k = 0; k < QG.length - 1; k++) { const dx = QG[k + 1][0] - QG[k][0], dr = QG[k + 1][1] - QG[k][1]; at.quad(pg(s, QG[k], i), pg(s, QG[k + 1], i), pg(s, QG[k + 1], i + 1), pg(s, QG[k], i + 1), k ? PLAST : OR, k ? 0 : PEINT, [-dr * s, n[1] * dx, n[2] * dx]); }
      at.quad(pg(s, [xi, R - 0.03], i), pg(s, [1.38, R - 0.09], i), pg(s, [1.38, R - 0.09], i + 1), pg(s, [xi, R - 0.03], i + 1), '#1a1a1d', 0, [0, -n[1], -n[2]]);
    }
    for (const [i, sg] of [[0, 1], [NA, -1]]) at.poly([...QG.map(q => pg(s, q, i)), pg(s, [xi, R - 0.09], i)], PLAST, 0, [0, -0.7, sg]);
    const joue = []; for (let i = 0; i <= NA; i++) { const q = pg(s, QG[0], i); if (q[1] > F) joue.push(q); }
    at.poly([...joue, [s * xi, F, joue[joue.length - 1][2]], [s * xi, F, joue[0][2]]], OR, PEINT, [-s, 0, 0]);
    corps.push(B(0.03, 0.18, 0.03, ACIER, s * 1.24, 1.06, -1.95), B(0.28, 0.1, 0.06, '#24262a', s * 1.24, 1.12, -1.99));
    for (const [dx, c] of [[0.08, '#9a1820'], [0, '#d07a22'], [-0.08, '#d9d6cc']]) corps.push(B(0.07, 0.07, 0.01, c, s * (1.24 + dx), 1.12, -2.022));
    corps.push(B(0.12, 0.05, 0.03, '#d07a22', s * 1.24, 1.5, -0.02)); // (posé au nez de l'élargisseur)
  }

  /* -- arrière : relevage trois points (bras inférieurs, chandelles, bras de relevage et leurs vérins, troisième point,
     tous sous le plateau), protection et bout cannelé de la prise de force ; plateau pour les cartons, ses ridelles, son
     cadre ; plaque */
  for (const s of [1, -1]) {
    barre(at, [s * 0.32, 0.72, -1.15], [s * 0.4, 0.95, -2.1], 0.03, FONCE, 0);
    barre(at, [s * 0.3, 1.2, -1.25], [s * 0.36, 1.12, -1.7], 0.026, GRIS, 0);
    barre(at, [s * 0.36, 1.12, -1.7], [s * 0.38, 0.85, -1.72], 0.018, FONCE, 0);
    barre(at, [s * 0.44, 0.9, -1.27], [s * 0.48, 1.12, -1.6], 0.028, '#56585f', 0);
    corps.push(B(0.06, 0.31, 0.06, FONCE, s * 0.4, 1.105, -2.1));
  }
  barre(at, [0, 1.2, -1.27], [0, 1.14, -2.0], 0.032, FONCE, 0);
  corps.push(C(0.15, 0.15, 0.3, 10, FONCE, 0, 0.84, -1.38, 'z'), C(0.03, 0.03, 0.34, 8, '#9a9da3', 0, 0.84, -1.42, 'z'));
  corps.push(B(1.3, 0.08, 0.78, '#56585f', 0, 1.3, -1.86), B(0.86, 0.06, 0.06, FONCE, 0, 1.24, -2.1));
  corps.push(B(0.06, 0.3, 0.78, '#56585f', 0.62, 1.45, -1.86), B(0.06, 0.3, 0.78, '#56585f', -0.62, 1.45, -1.86));
  corps.push(B(0.58, 0.16, 0.03, FONCE, 0, 1.12, -2.26)); immat(at, 1.055, -2.278, -1);
  // chape d'attelage, sous le plateau, et sa barre jusqu'au pont : la remorque s'y accroche (remorque.js, attelage : l'anneau
  // de son timon)
  corps.push(B(0.22, 0.12, 0.75, FONCE, 0, 0.62, -1.6));
  corps.push(B(0.2, 0.05, 0.36, FONCE, 0, 0.62, -2.05), B(0.2, 0.05, 0.24, FONCE, 0, 0.48, -2.1), B(0.2, 0.19, 0.06, FONCE, 0, 0.55, -1.9), C(0.022, 0.022, 0.26, 6, '#9a9da3', 0, 0.6, -2.2));

  const mk = (g, mat, parent) => { const m = fixe(new THREE.Mesh(g, mat)); if (mat !== MAT_VITRE) { m.castShadow = true; m.receiveShadow = true; } parent.add(m); return m; };
  mk(lisser(fusion([...at.geos(), ...corps])), MAT_LISSE, caisse);
  mk(fusion(atV.geos()), MAT_VITRE, caisse);
  // la portière : ses pièces ramenées à sa charnière (le montant avant)
  const porte = new THREE.Group(), XP = flanc(F) + 0.012, ZP = ZA - 0.03; porte.position.set(XP, 0, ZP); caisse.add(porte);
  const gond = g => { const P = g.attributes.position.array; for (let i = 0; i < P.length; i += 3) { P[i] -= XP; P[i + 2] -= ZP; } return g; };
  mk(lisser(gond(fusion(atP.geos()))), MAT_LISSE, porte); mk(gond(fusion(atPV.geos())), MAT_VITRE, porte);

  // volant : incliné vers le conducteur, il tourne autour de sa colonne (tm.volant.rotation.y)
  const YV = F + 0.66;
  const support = new THREE.Group(); support.position.set(0, YV - 0.02, -0.16); support.rotation.x = -0.55; caisse.add(support);
  const jante = teinter(new THREE.TorusGeometry(0.19, 0.02, 6, 20).rotateX(Math.PI / 2), '#1f1f23');
  const volant = new THREE.Mesh(fusion([
    jante,
    B(0.36, 0.025, 0.04, '#2a2a2e'), B(0.04, 0.025, 0.2, '#2a2a2e', 0, 0, -0.09),
    C(0.045, 0.045, 0.05, 10, '#3b3d43', 0, 0.01, 0),
  ]), MAT);
  support.add(volant); // sans ombre portée : sous le toit, elle ne se voit pas

  // roues : une géométrie par côté (jante vers l'extérieur) ; les crampons dépassent de 7 cm (6 à l'avant) : la bande à
  // 0,86 m (0,595), 0,93 m (0,65) crampons compris. Les garde-boue avant sur les pivots.
  const AR = { crampon: 0.04, jante: CLAIR, rj: 0.55, reel: true }, AV = { crampon: 0.032, jante: CLAIR, rj: 0.56, reel: true };
  const { rouesAr, rouesAv, pivots, essieu } = roues(groupe,
    [pneuAgricole(0.86, LAR, 28, 1, 21, AR), pneuAgricole(0.86, LAR, 28, -1, 21, AR), pneuAgricole(0.595, LAV, 24, 1, 17, AV), pneuAgricole(0.595, LAV, 24, -1, 17, AV)],
    XAR, RAR, ZAR, XAV, RAV, ZAV, XAV, MAT_LISSE);
  for (let k = 0; k < 2; k++) { const g = fixe(new THREE.Mesh(gardeBoueAvant(k ? -1 : 1, 0.73, 0.52, PLAST), MAT_LISSE)); g.castShadow = true; g.receiveShadow = true; pivots[k].add(g); }

  // jusqu'à 18 cartons sur le plateau, en 6 colonnes de 3 (3 de large, 2 de profondeur) ; posés sur la caisse, ils
  // roulent et tanguent avec elle. On charge et on décharge par le côté ou par l'arrière (chargeur : où l'on se tient,
  // derrière les roues arrière).
  const cartons = colonnes(caisse, c => [-0.42 + (c % 3) * 0.42, 1.48, -1.68 - Math.floor(c / 3) * 0.34]);
  const chargeur = { droite: [-1.66, -2.12], gauche: [1.66, -2.12], arriere: [0, -2.95] };
  const ridelle = 0.36; // hauteur dont on soulève une pile pour passer par-dessus les ridelles du plateau (gestes.js)
  // dims : rayons et hauteurs des roues, empattement, cercles de collision (centres le long de l'axe : l'avant, l'arrière,
  // puis celui du milieu ; rayon : un piéton repoussé hors des trois cercles, main.js horsDesVehicules, est hors de
  // l'emprise), point de roulis et tangage ; en plus : position des roues (z et demi-voie), dessus du siège (assise) et
  // plancher sous les pieds
  const dims = {
    rAr: RAR, rAv: RAV, yAr: RAR, yAv: RAV, emp: ZAV - ZAR, off: [1.66, -1.15, 0.3], r: 1.3, pivot: new THREE.Vector3(0, 0.85, -0.25),
    zAr: ZAR, zAv: ZAV, xAr: XAR, xAv: XAV, assise: F + 0.26, plancher: F,
    // emprise au sol (repère de la caisse) : des rectangles [x0, x1, z0, z1] que le personnage contourne (gestes.js) ; le
    // plus large d'abord (autocar.js : demiLargeur)
    emprise: [[-1.38, 1.38, -2.04, 0.06], [-0.66, 0.66, -2.3, 3.08], [-1.22, 1.22, 0.82, 2.28], [-1.02, 1.02, 0.04, 0.64]],
  };
  // la montée (gestes.js : MONTEES.tracteur) : le dessus des marches, le plancher, où se posent les pieds (x, le milieu des
  // marches en z) ; où vont les mains : le montant avant des marches (deux hauteurs), la poignée du tableau de bord, la main
  // courante du garde-boue puis celle du montant de la cabine (deux hauteurs), le volant
  const montee = {
    M: MARCHES, F, x: 0.85, z: ZM,
    mains: { montant: [[0.95, 1.12, ZM + 0.15], [0.95, 1.42, ZM + 0.15]], tableau: [0.36, F + 0.46, 0.29], rampe: [[0.95, 1.76, -0.16], [0.66, 2.12, -0.46], [0.66, 2.42, -0.46]], volant: [0.2, YV - 0.04, -0.16] },
  };
  return {
    groupe, caisse, rouesAr, rouesAv, pivots, essieu, volant, cartons, chargeur, ridelle, siege: new THREE.Vector3(0, F - 0.62, -0.62), attelage: new THREE.Vector3(0, 0.55, -2.2),
    dims, montee, volantCentre: new THREE.Vector3(0, YV, -0.18), volantRayon: 0.2, volantInclinaison: -0.55,
    porte, porteOuverte: -1.95, poignee: new THREE.Vector3(0.05, 2.03, -0.45 - ZP), toitY: YT,
    echappement: [XE, YE + 0.06, ZE],
    phares: eclairage({ av: [0.225, 1.576, zc + 0.01], ar: [1.32, 1.12, -2.03], halo: 0.2, plus: [0.46, 0.64].map(x => [x, YT + 0.08, Z1 + 0.02, 0.15]) }, caisse, groupe),
    feux: feuxDomaine(caisse, [[0.07, 0.07, 0.012, 1.32, 1.12, -2.028]], [[0.07, 0.07, 0.012, 1.16, 1.12, -2.028]]), gyro: gyrophare(caisse, 0.6, YH + 0.05, -1.2),
  };
}

/* ---------------------------------------------------------------- van de livraison
   Le fourgon du domaine (Teddy, 09/12/2026 : « tu vas améliorer le design du van et te positionner sur un renault trafic
   2009 » ; la teinte : « Blanc, aux couleurs du domaine »). La silhouette, les proportions et les détails d'un fourgon
   compact de la fin des années 2000, version courte à toit bas, sans marque ni nom de modèle (aucun logo, rien d'écrit
   que le domaine) : 4,82 m de long, 1,90 m de large sans les rétroviseurs (2,29 m avec), 1,96 m de haut, 3,10 m
   d'empattement, des roues de 16 pouces. Le capot court qui plonge sous un pare-brise très couché, les grands phares
   étirés qui remontent le long du capot et tournent sur les coins, la calandre entre eux, le gros pare-chocs de plastique
   gris foncé (la prise d'air, la plaque, les antibrouillards) ; la vitre des portières avant et son décroché, les gros
   rétroviseurs noirs, les baguettes de protection noires, la porte latérale coulissante à droite (vitrée : on voit les
   cartons ; son rail derrière elle, sur le panneau de custode), deux portes arrière battantes, égales et vitrées, les feux
   arrière hauts et verticaux dans les montants, le troisième feu stop, l'antenne et les nervures du toit ; jantes en tôle.
   Blanc utilitaire, un liseré bordeaux tout autour, la grappe et le nom du domaine peints sur les flancs (une texture :
   un appel de dessin). Caisse creuse : la cabine (la planche de bord profonde et son levier de vitesses, le siège du
   conducteur et la banquette à deux places, la cloison) et l'espace de chargement (plancher et parois de contreplaqué,
   passages de roue) se voient par les vitres (MAT_VITRE, à part). Volant à gauche. Le nez, le pare-brise, le toit et le
   pare-chocs avant sont des surfaces en quadrillage (u : du milieu, 0, au flanc, 1, en super-ellipse : plat au milieu,
   arrondi aux coins, tangent au flanc) ; les flancs, les portes et l'arrière, des dalles. (Jusqu'au 09/12/2026 : une
   fourgonnette crème de 3,9 m, empattement 2,6 m.)
   Repère : avant vers +z, +x à gauche, origine au sol au milieu de l'empattement. */
const VAN = {
  E: 0.035,                       // épaisseur des tôles
  R: 0.33,                        // rayon des roues (des 16 pouces d'utilitaire) et hauteur de leur centre
  RA: 0.42,                       // rayon des passages de roue
  X: 0.81,                        // demi-voie (centre des roues)
  ZAV: 1.55, ZAR: -1.55,          // essieux : 3,10 m d'empattement
  W: 0.95,                        // demi-largeur de la caisse
  YS: 0.37, YB: 0.98, YT: 1.86,   // bas de caisse ; haut des flancs droits (au-dessus, ils rentrent : les vitres) ; bord du toit
  ZB: -2.2, ZP: -2.27,            // bout des flancs ; face arrière (les portes)
};
const BLANC_V = '#f0f0ec', DEDANS_V = '#cdcdc7', BORDEAUX = '#6d1f2f', PLAST_V = '#3d4045', NOIR_V = '#1a1b1e', SOMBRE_V = '#2b2d32';
const TISSU_V = '#454a55', BOIS_V = '#8d7c66', GARNI_V = '#34373d';
// demi-largeur du flanc selon la hauteur : droit jusqu'en haut des portes pleines, puis rentré vers le toit (les vitres)
const flancX = y => y <= VAN.YB ? VAN.W : VAN.W - 0.11 * Math.min(1, (y - VAN.YB) / (VAN.YT - VAN.YB));
// interpolation linéaire par morceaux (nœuds T croissants, valeurs V ; prolongée au-delà des bouts)
const itp = (T, V, t) => { let i = 1; while (i < T.length - 1 && t > T[i]) i++; return V[i - 1] + (V[i] - V[i - 1]) * (t - T[i - 1]) / (T[i] - T[i - 1]); };
// la super-ellipse du plan (exposant 3,5) : la part de la largeur et la part du recul au paramètre u (0 au milieu, 1 au flanc)
const angleU = u => Math.min(1, Math.max(0, u)) * Math.PI / 2;
const largeur = u => Math.pow(Math.sin(angleU(u)), 0.57), recul = u => Math.pow(Math.cos(angleU(u)), 0.57);
// le nez : t de 0 (le bas du pare-brise) à 1 (le haut du pare-chocs) ; y, et z au milieu (zc) et au flanc (zs). Le capot
// plonge (21 degrés), s'arrondit et tombe sur la calandre
const NEZ = { t: [0, 0.2, 0.4, 0.6, 0.75, 0.88, 1], y: [1.1, 1.04, 0.97, 0.89, 0.81, 0.73, 0.66], zc: [1.7, 1.9, 2.08, 2.25, 2.35, 2.41, 2.43], zs: [1.5, 1.68, 1.85, 1.99, 2.08, 2.14, 2.16] };
const nez = (u, t) => { const y = itp(NEZ.t, NEZ.y, t), zc = itp(NEZ.t, NEZ.zc, t), zs = itp(NEZ.t, NEZ.zs, t); return [flancX(y) * largeur(u), y, zs + (zc - zs) * recul(u)]; };
// le pare-brise et ses montants : w de 0 (le bas, le haut du capot) à 1 (le haut, sous le toit), couché à 39 degrés
const brise = (u, w) => { const y = 1.1 + 0.76 * w, zc = 1.7 - 0.94 * w, zs = 1.5 - 0.84 * w; return [flancX(y) * largeur(u), y, zs + (zc - zs) * recul(u)]; };
// le toit en travers : bombé, il tombe sur le bord du flanc (tangent)
const toitY = x => 1.86 + 0.095 * Math.cbrt(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(x) / 0.84), 6)));
// le pare-chocs avant : rangées r (0 à 6) de [y, décollement du nez] ; u comme le nez, de 1 à 1,2 son retour sur le flanc
const PC_AV = [[0.665, -0.03], [0.675, 0.012], [0.645, 0.045], [0.56, 0.06], [0.42, 0.058], [0.31, 0.04], [0.272, -0.03]];
const pareChocs = (u, r) => {
  const i = Math.min(PC_AV.length - 2, Math.max(0, Math.floor(r))), k = r - i, [y0, e0] = PC_AV[i], [y1, e1] = PC_AV[i + 1];
  const y = y0 + (y1 - y0) * k, e = e0 + (e1 - e0) * k, W = VAN.W + e;
  return u <= 1 ? [W * largeur(u), y, 2.16 + (0.27 + e) * recul(u)] : [W, y, 2.16 - (u - 1) * 0.8];
};
// un point de la surface f(u, t), décollé de e le long de sa normale (tournée à l'opposé de c, un point du dedans) ; u
// borné à [0, umax] pour les différences finies
function decolle(f, u, t, e, c, umax = 1) {
  const p = f(u, t);
  if (!e) return p;
  const h = 0.004, a = f(Math.min(umax, u + h), t), b = f(Math.max(0, u - h), t), d = f(u, t + h), g = f(u, t - h);
  const ux = a[0] - b[0], uy = a[1] - b[1], uz = a[2] - b[2], tx = d[0] - g[0], ty = d[1] - g[1], tz = d[2] - g[2];
  let nx = uy * tz - uz * ty, ny = uz * tx - ux * tz, nz = ux * ty - uy * tx;
  if (nx * (p[0] - c[0]) + ny * (p[1] - c[1]) + nz * (p[2] - c[2]) < 0) { nx = -nx; ny = -ny; nz = -nz; }
  const l = Math.hypot(nx, ny, nz) || 1;
  return [p[0] + nx / l * e, p[1] + ny / l * e, p[2] + nz / l * e];
}
// Une pièce posée sur la surface f, des deux côtés (x et -x) : uv(a, b) donne le point [u, t] de la surface pour a et b de
// 0 à 1 ; na x nb cases, décollée de e ; col(i, j) : [couleur, type] d'une case (ou null : pas de case), ou une couleur
// pour toutes (de type ty). c : un point du dedans (l'orientation des facettes).
function piece(at, f, uv, na, nb, e, col, ty, c, umax = 1) {
  const P = [];
  for (let i = 0; i <= na; i++) { const l = []; P.push(l); for (let j = 0; j <= nb; j++) { const [u, t] = uv(i / na, j / nb); l.push(decolle(f, u, t, e, c, umax)); } }
  for (const s of [1, -1]) for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) {
    const k = typeof col === 'function' ? col(i, j) : [col, ty];
    if (!k) continue;
    const q = [P[i][j], P[i + 1][j], P[i + 1][j + 1], P[i][j + 1]].map(p => [s * p[0], p[1], p[2]]);
    at.quad(q[0], q[1], q[2], q[3], k[0], k[1], [(q[0][0] + q[2][0]) / 2 - s * c[0], (q[0][1] + q[2][1]) / 2 - c[1], (q[0][2] + q[2][2]) / 2 - c[2]]);
  }
}
// un quadrillage de la surface sur des colonnes us et des rangées ts données (les nœuds des profils y tombent)
const quadrillage = (us, ts) => (a, b) => [itp(us.map((_, i) => i / (us.length - 1)), us, a), itp(ts.map((_, i) => i / (ts.length - 1)), ts, b)];
// un disque (n côtés) posé sur la surface f en [u0, t0], des deux côtés : un antibrouillard
function rond(at, f, u0, t0, r, e, col, ty, c, umax = 1, n = 10) {
  const p = decolle(f, u0, t0, e, c, umax), p0 = decolle(f, u0, t0, 0, c, umax), a = decolle(f, u0 + 0.01, t0, e, c, umax), b = decolle(f, u0 - 0.01, t0, e, c, umax);
  const nn = [p[0] - p0[0], p[1] - p0[1], p[2] - p0[2]], ln = Math.hypot(...nn), N = nn.map(v => v / ln);
  const lu = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), U = [(a[0] - b[0]) / lu, (a[1] - b[1]) / lu, (a[2] - b[2]) / lu];
  const V = [N[1] * U[2] - N[2] * U[1], N[2] * U[0] - N[0] * U[2], N[0] * U[1] - N[1] * U[0]];
  for (const s of [1, -1]) {
    const pts = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU, co = Math.cos(a) * r, si = Math.sin(a) * r; pts.push([s * (p[0] + U[0] * co + V[0] * si), p[1] + U[1] * co + V[1] * si, p[2] + U[2] * co + V[2] * si]); }
    at.poly(pts, col, ty, [s * N[0], N[1], N[2]]);
  }
}
// Le contour plan d'un polygone [u, v] élargi de w (w < 0 : rétréci) : coins en onglet
function elargir(poly, w) {
  let A = 0;
  for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; A += a[0] * b[1] - b[0] * a[1]; }
  const sg = A > 0 ? 1 : -1, no = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [sg * dy / l, -sg * dx / l]; };
  return poly.map((v, i) => {
    const n1 = no(poly[(i + poly.length - 1) % poly.length], v), n2 = no(v, poly[(i + 1) % poly.length]);
    let bx = n1[0] + n2[0], by = n1[1] + n2[1]; const l = Math.hypot(bx, by) || 1; bx /= l; by /= l;
    const k = w / Math.max(0.35, bx * n1[0] + by * n1[1]);
    return [v[0] + bx * k, v[1] + by * k];
  });
}
// un cadre autour d'un polygone (une vitre, une porte) : la bande entre son contour et ce contour élargi de w ; place(u, v)
// donne le point 3D (déjà décollé)
function cadre(at, poly, w, place, col, ty, ext) {
  const g = elargir(poly, w), n = poly.length;
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; at.quad(place(...poly[i]), place(...poly[j]), place(...g[j]), place(...g[i]), col, ty, ext); }
}
// grappe faite de six grains (hexagones), d'une tige et d'une feuille ; place(du, dv) donne le point 3D
function grappe(at, place, ext, r, col, ty) {
  const hexa = (cu, cv) => at.poly([0, 1, 2, 3, 4, 5].map(i => place(cu + Math.cos(i / 6 * TAU) * r, cv + Math.sin(i / 6 * TAU) * r)), col, ty, ext);
  const pas = r * 2, rang = r * 1.73;
  hexa(-pas, 0); hexa(0, 0); hexa(pas, 0); hexa(-pas / 2, -rang); hexa(pas / 2, -rang); hexa(0, -rang * 2);
  at.quad(place(-r * 0.15, r * 0.8), place(r * 0.25, r * 0.8), place(r * 0.6, r * 2.6), place(r * 0.2, r * 2.6), '#4f3a26', 0, ext);
  at.poly([place(r * 0.4, r * 1.3), place(r * 1.9, r * 1.0), place(r * 3.0, r * 2.1), place(r * 2.2, r * 3.2), place(r * 0.9, r * 2.7)], '#5d7a36', T.carrosserie, ext);
}
// Le nom du domaine peint sur les flancs, en bordeaux (une texture, transparente autour des lettres ; la même des deux côtés)
let MAT_LETTRES_VAN = null;
function matLettres() {
  if (MAT_LETTRES_VAN) return MAT_LETTRES_VAN;
  const tex = texturePeinte(1024, 320, (c, l, h) => {
    c.clearRect(0, 0, l, h); c.fillStyle = BORDEAUX; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    const ecrire = (t, px, y, style) => {
      c.font = `${style} ${px}px Georgia, 'Times New Roman', serif`;
      const w = c.measureText(t).width;
      if (w > l * 0.96) c.font = `${style} ${Math.floor(px * l * 0.96 / w)}px Georgia, 'Times New Roman', serif`;
      c.fillText(t, l / 2, y);
    };
    // (le nom du joueur, outils.js : le nom commun au-dessus, en italique, le nom en capitales ; sans nom commun en tête : une ligne)
    ecrire(domaine('tete'), Math.round(h * 0.2), h * 0.25, 'italic');
    const nom = domaine('court').toLocaleUpperCase('fr-FR'), mots = nom.split(' ');
    c.font = `bold ${Math.round(h * 0.42)}px Georgia, 'Times New Roman', serif`;
    if (c.measureText(nom).width <= l * 0.96 / 0.62 || mots.length < 2) ecrire(nom, Math.round(h * 0.42), h * 0.66, 'bold');
    else {
      // un nom long : sur deux lignes, coupé à l'espace le plus près du milieu
      let i = 1, mieux = Infinity;
      for (let k = 1; k < mots.length; k++) { const e = Math.abs(mots.slice(0, k).join(' ').length - nom.length / 2); if (e < mieux) { mieux = e; i = k; } }
      ecrire(mots.slice(0, i).join(' '), Math.round(h * 0.22), h * 0.47, 'bold'); ecrire(mots.slice(i).join(' '), Math.round(h * 0.22), h * 0.69, 'bold');
    }
    c.fillRect(l * 0.18, h * 0.735, l * 0.64, h * 0.014);
    ecrire('V I N S   D E   L O I R E', Math.round(h * 0.13), h * 0.92, '');
  });
  MAT_LETTRES_VAN = new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.5, alphaToCoverage: RENDU.aa, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }); // (RENDU.aa : modeles.js)
  quandDomaine(() => tex.userData.repeindre()); // (le nom change : repeinte au prochain envoi)
  return MAT_LETTRES_VAN;
}

let geoVolantVan = null;
export function van() {
  const { E, R, RA, X, ZAV, ZAR, W, YS, YB, YT, ZB, ZP } = VAN;
  const groupe = new THREE.Group();
  const caisse = new THREE.Group(); groupe.add(caisse);
  const at = new Atelier(), atV = new Atelier();
  const PEINT = T.carrosserie, VERRE = '#93a5b5';
  const extra = []; // pièces faites avec B et C
  const DEDANS = [0, 0.75, 0.6]; // un point du dedans du nez (l'orientation des facettes du nez, du pare-brise, du toit)

  /* -- le nez (capot, coins, face avant), le pare-brise et ses montants, le toit, en quadrillages des deux côtés */
  const U = [0, 0.18, 0.36, 0.5, 0.6, 0.7, 0.8, 0.88, 0.94, 1];
  const TN = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.68, 0.75, 0.82, 0.88, 0.94, 1];
  piece(at, nez, quadrillage(U, TN), U.length - 1, TN.length - 1, 0, BLANC_V, PEINT, DEDANS);
  // le pare-brise (sa vitre, à part) entre un joint noir et les montants peints ; en bas, la grille d'auvent
  const UV = [0, 0.18, 0.36, 0.5, 0.6, 0.7, 0.8, 0.86];
  piece(atV, brise, quadrillage(UV, [0.035, 0.965]), UV.length - 1, 1, 0, VITRE, undefined, DEDANS);
  piece(at, brise, quadrillage([0.86, 0.915], [0, 1]), 1, 1, 0.002, NOIR_V, 0, DEDANS);
  piece(at, brise, quadrillage([0.915, 0.96, 1], [0, 0.5, 1]), 2, 2, 0, BLANC_V, PEINT, DEDANS);
  piece(at, brise, quadrillage(UV, [0.965, 1]), UV.length - 1, 1, 0.002, NOIR_V, 0, DEDANS);
  piece(at, brise, quadrillage(UV, [0, 0.035]), UV.length - 1, 1, 0.002, '#202125', 0, DEDANS);
  // les essuie-glaces, garés en bas du pare-brise
  piece(at, brise, (a, b) => [0.06 + 0.56 * a, 0.045 + 0.03 * a + 0.014 * b], 2, 1, 0.012, '#18191c', 0, DEDANS);
  // le toit : du haut du pare-brise (un bandeau qui se relève) jusqu'à l'arrière, où il s'arrondit sur les portes
  const toit = (u, k) => {
    const x0 = 0.84 * largeur(u), zt = brise(u, 1)[2], y = toitY(x0);
    if (k <= 0) return [x0, YT, zt];
    if (k <= 1) return [x0, YT + (y - YT) * 0.6, zt - 0.07];
    if (k <= 2) return [x0, y, zt - 0.2];
    const Z = [0.2, -0.6, -1.4, ZB];
    if (k <= 6) return [x0, y, Z[k - 3]];
    if (k <= 7) return [x0 * 0.965, YT + (y - YT) * 0.7, -2.24];
    return [x0 * 0.929, YT, ZP];
  };
  const toitK = (u, t) => toit(u, Math.round(t));
  piece(at, toitK, (a, b) => [itp(U.map((_, i) => i / (U.length - 1)), U, a), b * 8], U.length - 1, 8, 0, BLANC_V, PEINT, [0, 1.2, -0.8]);
  // ses nervures en travers, le plafond (dessous : il porte aussi l'ombre du toit), l'antenne
  for (const z of [-0.1, -0.55, -1.0, -1.45, -1.9]) {
    piece(at, (u, t) => { const x = 0.84 * largeur(u); return [x, toitY(x), z + (t - 0.5) * 0.05]; }, (a, b) => [0.72 * a, b], 5, 1, 0.006, assombrir(BLANC_V, 0.95), PEINT, [0, 1.2, z]);
  }
  at.quad([0.8, 1.905, 0.62], [-0.8, 1.905, 0.62], [-0.8, 1.905, -2.24], [0.8, 1.905, -2.24], '#d4d4ce', 0, [0, -1, 0]);
  barre(at, [0, 1.95, 0.42], [0, 2.24, 0.3], 0.006, '#1d1e22', 0);
  extra.push(B(0.05, 0.03, 0.07, '#1d1e22', 0, 1.955, 0.42));

  /* -- les phares : grands, étirés, du bas de la calandre au coin, puis le long du capot jusqu'à leur pointe ; la calandre */
  // (leurs bords en [u, t] : le bas, puis le long du flanc ; le haut, le long du capot ; ils se rejoignent à la pointe)
  const PH_BAS = [[0.2, 0.84], [0.45, 0.875], [0.7, 0.86], [0.9, 0.78], [1, 0.66], [1, 0.45], [1, 0.25]];
  const PH_HAUT = [[0.24, 0.68], [0.45, 0.63], [0.66, 0.55], [0.82, 0.44], [0.92, 0.34], [0.97, 0.28], [1, 0.25]];
  const pp = (L, a) => { const n = L.length - 1, k = Math.min(n - 1, Math.floor(a * n)), r = a * n - k; return [L[k][0] + (L[k + 1][0] - L[k][0]) * r, L[k][1] + (L[k + 1][1] - L[k][1]) * r]; };
  const phare = (a, b) => { const l = pp(PH_BAS, a), h = pp(PH_HAUT, a); return [l[0] + (h[0] - l[0]) * b, l[1] + (h[1] - l[1]) * b]; };
  const dans = (a0, a1, b0, b1) => (a, b) => phare(a0 + (a1 - a0) * a, b0 + (b1 - b0) * b);
  piece(at, nez, phare, 12, 2, 0.004, '#24272b', 0, DEDANS);                                      // le boîtier
  piece(at, nez, dans(0.02, 0.97, 0.12, 0.88), 12, 2, 0.007, '#c9d2d9', T.vitre, DEDANS);           // la glace (reflète le ciel)
  for (const [a0, a1] of [[0.05, 0.2], [0.26, 0.4]]) {                                                 // croisement, route
    piece(at, nez, dans(a0, a1, 0.18, 0.82), 2, 2, 0.0085, '#6f777e', T.carrosserie, DEDANS);
    piece(at, nez, dans(a0 + 0.025, a1 - 0.025, 0.3, 0.7), 2, 1, 0.01, '#f4f4ef', 0, DEDANS);
  }
  piece(at, nez, dans(0.6, 0.86, 0.2, 0.8), 3, 1, 0.009, '#d9822b', T.carrosserie, DEDANS);        // le clignotant
  // la calandre : sombre, deux barres grises ; le joint du capot au-dessus, et le long des phares
  piece(at, nez, (a, b) => [0.195 * a, 0.87 - 0.18 * b], 2, 1, 0.004, '#17181b', 0, DEDANS);
  for (const t of [0.74, 0.8]) piece(at, nez, (a, b) => [0.19 * a, t + 0.016 * b], 2, 1, 0.007, '#6a6e75', T.carrosserie, DEDANS);
  piece(at, nez, (a, b) => [0.24 * a, 0.675 - 0.012 * b], 2, 1, 0.004, '#9c9c98', PEINT, DEDANS);
  piece(at, nez, (a, b) => { const h = pp(PH_HAUT, a); return [h[0], h[1] - 0.012 - 0.012 * b]; }, 4, 1, 0.004, '#9c9c98', PEINT, DEDANS);
  const croisement = decolle(nez, ...phare(0.125, 0.5), 0.012, DEDANS);

  /* -- le pare-chocs avant : plastique gris foncé, la prise d'air, la plaque, les antibrouillards */
  const UB = [...U, 1.1, 1.2], RB = [0, 1, 2, 3, 4, 5, 6], CPC = [0, 0.45, 1.9];
  piece(at, pareChocs, quadrillage(UB, RB), UB.length - 1, RB.length - 1, 0, PLAST_V, 0, CPC, 1.2);
  for (const s of [1, -1]) { // le bout du retour, contre le passage de roue
    const P = RB.map(r => pareChocs(1.2, r));
    for (let j = 0; j < P.length - 1; j++) at.quad([s * P[j][0], P[j][1], 2.0], [s * P[j + 1][0], P[j + 1][1], 2.0], [s * 0.9, P[j + 1][1], 2.0], [s * 0.9, P[j][1], 2.0], PLAST_V, 0, [0, 0, -1]);
  }
  piece(at, pareChocs, (a, b) => [0.3 * a, 4.3 + 0.75 * b], 3, 1, 0.003, '#141518', 0, CPC);
  piece(at, pareChocs, (a, b) => [0.29 * a, 4.62 + 0.1 * b], 3, 1, 0.006, '#4a4d53', 0, CPC);
  rond(at, pareChocs, 0.4, 4.15, 0.065, 0.003, '#1d1e22', 0, CPC);
  rond(at, pareChocs, 0.4, 4.15, 0.046, 0.006, '#d9dee2', T.vitre, CPC);
  immat(at, 0.435, 2.493, 1);

  /* -- les flancs : une dalle par côté, percée de ses passages de roue, de la portière (à gauche) ou de la vitre avant et
     de la porte coulissante (à droite) */
  const arche = za => [-84, -60, -36, -12, 12, 36, 60, 84].map(d => { const a = d * Math.PI / 180; return [za + RA * Math.sin(a), R + RA * Math.cos(a)]; });
  const avant = TN.slice().reverse().map(t => { const p = nez(1, t); return [p[2], p[1]]; }); // le bord du nez, du bas vers le haut
  const silhouette = [[ZB, YS], ...arche(ZAR), ...arche(ZAV), [2.16, YS], ...avant, [brise(1, 1)[2], YT], [ZB, YT], [ZB, YB]];
  // la portière avant (à gauche, elle s'ouvre ; à droite, celle du passager, fixe) : son bord avant passe derrière le
  // passage de roue et monte le long du montant de pare-brise ; sa vitre et son décroché (plus basse à l'avant)
  const PORTE = [[0.215, 0.4], [1.09, 0.4], [1.115, 0.6], [1.17, 0.8], [1.27, 0.97], [1.4, 1.07], [1.46, 1.1], [0.663, 1.83], [0.215, 1.83]];
  const vitrePorte = [[0.275, 1.15], [0.95, 1.15], [1.03, 1.035], [1.3, 1.035], [1.385, 1.11], [0.66, 1.775], [0.275, 1.775]];
  const bordPorte = y => itp([0.4, 0.6, 0.8, 0.97, 1.07, 1.1], [1.09, 1.115, 1.17, 1.27, 1.4, 1.46], y);
  const CHARNIERE = [0.955, 1.42]; // l'axe de la portière : x, z (au pied du montant, devant le rétroviseur)
  // la porte coulissante (à droite) : elle s'écarte du flanc puis glisse vers l'arrière (gestes.js : glisse)
  const COULISSANTE = [[-0.86, 0.4], [0.12, 0.4], [0.12, 1.83], [-0.86, 1.83]];
  const vitreLaterale = [[-0.76, 1.15], [0.025, 1.15], [0.055, 1.18], [0.055, 1.745], [0.025, 1.775], [-0.76, 1.775], [-0.79, 1.745], [-0.79, 1.18]];
  const atP = new Atelier(), atPV = new Atelier(), extraP = [], atC = new Atelier(), atCV = new Atelier(), extraC = [];
  const lettres = [];
  for (const s of [1, -1]) {
    const trous = s > 0 ? [PORTE] : [vitrePorte, COULISSANTE];
    dalle(at, silhouette, trous, (u, v, f) => [s * (flancX(v) - f * E), v, u], [s, 0, 0], BLANC_V, PEINT, { colIn: DEDANS_V, tyIn: 0, colT: SOMBRE_V, tyT: 0 });
    const F = (z, y, e = 0.004) => [s * (flancX(y) + e), y, z], ext = [s, 0, 0];
    // la vitre avant droite (à gauche, elle est sur la portière) et son joint noir
    if (s < 0) { atV.poly(vitrePorte.map(([u, v]) => [s * (flancX(v) - E / 2), v, u]), VITRE, undefined, ext); cadre(at, vitrePorte, 0.022, (z, y) => F(z, y, 0.003), NOIR_V, 0, ext); }
    // les joints des portes (des traits sombres, sur le flanc autour d'elles)
    const J = assombrir(BLANC_V, 0.5);
    cadre(at, PORTE, 0.008, (z, y) => F(z, y, 0.005), J, PEINT, ext);
    if (s < 0) cadre(at, COULISSANTE, 0.008, (z, y) => F(z, y, 0.005), J, PEINT, ext);
    // le liseré bordeaux (une bande et un filet) tout le long ; coupé aux portes, qui portent le leur
    // (z0, z1 : début et fin selon la hauteur ; le bord avant de la portière est en biais)
    const bande = (a, z0, z1, Fp = F) => { for (const [y0, y1] of [[0.82, 0.88], [0.785, 0.795]]) a.quad(Fp(z0(y0), y0), Fp(z1(y0), y0), Fp(z1(y1), y1), Fp(z0(y1), y1), BORDEAUX, PEINT, ext); };
    const k = z => () => z, bp = y => bordPorte(y) + 0.008;
    if (s > 0) { bande(at, k(ZB), k(0.207)); bande(atP, k(0.215), y => bordPorte(y)); bande(at, bp, k(1.95)); }
    else { bande(at, k(ZB), k(-0.868)); bande(atC, k(-0.86), k(0.12)); bande(at, k(0.128), k(1.95)); }
    // les baguettes de protection noires, coupées aux passages de roue et aux portes
    const baguette = (l, z0, z1) => l.push(B(0.02, 0.12, z1 - z0, NOIR_V, s * (W + 0.007), 0.6, (z0 + z1) / 2));
    baguette(extra, -2.19, -1.93); baguette(s > 0 ? extraP : extra, 0.225, 1.1);
    if (s > 0) baguette(extra, -1.17, 0.205); else { baguette(extra, -1.17, -0.868); baguette(extraC, -0.85, 0.11); baguette(extra, 0.128, 0.215); }
    // les poignées (noires) ; le répétiteur de clignotant sur l'aile
    (s > 0 ? extraP : extra).push(B(0.03, 0.04, 0.14, NOIR_V, s * (W + 0.012), 1.02, 0.37));
    at.quad(F(1.62, 0.925), F(1.7, 0.925), F(1.7, 0.955), F(1.62, 0.955), '#d9822b', T.carrosserie, ext);
    // le gros rétroviseur noir (bras, coque, deux miroirs) : sur la portière (à gauche, il s'ouvre avec elle)
    const aR = s > 0 ? atP : at;
    (s > 0 ? extraP : extra).push(B(0.09, 0.05, 0.08, NOIR_V, s * 0.995, 1.1, 1.33), B(0.115, 0.3, 0.12, NOIR_V, s * 1.085, 1.24, 1.33));
    for (const [y0, y1] of [[1.19, 1.37], [1.11, 1.17]]) aR.quad([s * 1.04, y0, 1.268], [s * 1.13, y0, 1.268], [s * 1.13, y1, 1.268], [s * 1.04, y1, 1.268], VERRE, T.vitre, [0, 0, -1]);
    // passages de roue : ciel et paroi intérieure (cachent l'intérieur), à l'avant plus profonds (les roues braquent)
    extra.push(B(0.46, 0.16, 0.86, NOIR_V, s * 0.7, R + RA, ZAV), B(0.04, 0.5, 0.86, NOIR_V, s * 0.47, 0.58, ZAV));
    extra.push(B(0.3, 0.16, 0.86, '#4a4c52', s * 0.78, R + RA, ZAR), B(0.04, 0.42, 0.86, '#4a4c52', s * 0.63, 0.62, ZAR));
    // la grappe et le nom du domaine (lus de l'avant vers l'arrière à gauche, de l'arrière vers l'avant à droite)
    if (s > 0) {
      grappe(at, (du, dv) => F(-0.33 - du, 1.42 + dv, 0.005), ext, 0.05, BORDEAUX, PEINT);
      lettres.push([s, -0.56, -2.0, 1.19, 1.64]);
    } else {
      grappe(at, (du, dv) => F(-2.04 + du, 1.42 + dv, 0.005), ext, 0.04, BORDEAUX, PEINT);
      lettres.push([s, -1.86, -0.94, 1.28, 1.5675]);
      // le rail de la porte coulissante, sur le panneau de custode
      extra.push(B(0.02, 0.035, 1.2, '#2a2c30', -(flancX(1.14) + 0.006), 1.14, -1.46));
    }
    // les coins arrière : deux pans qui tournent du flanc à la face arrière, en deux hauteurs (le flanc rentre au-dessus)
    for (const [y0, y1] of [[YS, YB], [YB, YT]]) {
      const p = (y, k) => { const x = flancX(y); return k === 0 ? [s * x, y, ZB] : k === 1 ? [s * (x - 0.018), y, -2.245] : [s * (x - 0.06), y, ZP]; };
      for (const [a, b] of [[0, 1], [1, 2]]) {
        const o = [p(y0, a), p(y0, b), p(y1, b), p(y1, a)], d = o.map(([x, y, z]) => [x - s * 0.03, y, z + 0.03]);
        bloc(at, [o[0], o[1], d[1], d[0], o[3], o[2], d[2], d[3]], BLANC_V, PEINT);
      }
    }
  }

  /* -- l'arrière : deux portes battantes vitrées, les feux hauts et verticaux dans les montants, le pare-chocs, la plaque */
  const xP = y => flancX(y) - 0.06;
  const vitreAr = [[[0.06, 1.13], [0.62, 1.13], [0.64, 1.15], [0.64, 1.69], [0.62, 1.71], [0.06, 1.71]], [[-0.06, 1.13], [-0.06, 1.71], [-0.62, 1.71], [-0.64, 1.69], [-0.64, 1.15], [-0.62, 1.13]]];
  dalle(at, [[xP(YS), YS], [xP(YB), YB], [xP(YT), YT], [-xP(YT), YT], [-xP(YB), YB], [-xP(YS), YS]], vitreAr,
    (u, v, f) => [u, v, ZP + f * E], [0, 0, -1], BLANC_V, PEINT, { colIn: DEDANS_V, tyIn: 0, colT: SOMBRE_V, tyT: 0 });
  for (const v of vitreAr) { atV.poly(v.map(([u, w]) => [u, w, ZP + E / 2]), VITRE, undefined, [0, 0, -1]); cadre(at, v, 0.02, (x, y) => [x, y, ZP - 0.003], NOIR_V, 0, [0, 0, -1]); }
  const RR = (x, y, e = 0.004) => [x, y, ZP - e];
  for (const s of [1, -1]) {
    // les feux : le boîtier, puis de haut en bas rouge, orange, blanc (recul), rouge ; sur la face arrière et le pan du coin
    const cc = (y, k, e = 0.004) => { const x0 = flancX(y) - 0.018, x1 = flancX(y) - 0.06, z0 = -2.245; return [s * (x0 + (x1 - x0) * k + 0.8 * e), y, z0 + (ZP - z0) * k - 0.6 * e]; };
    const ext = [s * 0.8, 0, -0.6];
    at.quad(RR(s * 0.69, 0.71, 0.003), RR(s * (xP(0.71) - 0.004), 0.71, 0.003), RR(s * (xP(1.31) - 0.004), 1.31, 0.003), RR(s * 0.69, 1.31, 0.003), '#24262a', 0, [0, 0, -1]);
    for (const [y0, y1, col] of [[1.06, 1.3, '#9a1820'], [0.95, 1.06, '#d07a22'], [0.84, 0.95, '#e6e4de'], [0.72, 0.84, '#8a141b']]) {
      at.quad(RR(s * 0.7, y0), RR(s * (xP(y0) - 0.006), y0), RR(s * (xP(y1) - 0.006), y1), RR(s * 0.7, y1), col, T.carrosserie, [0, 0, -1]);
      at.quad(cc(y0, 0.1), cc(y0, 0.95), cc(y1, 0.95), cc(y1, 0.1), col, T.carrosserie, ext);
    }
    // le liseré, entre les feux ; les charnières des portes (noires)
    for (const [y0, y1] of [[0.82, 0.88], [0.785, 0.795]]) at.quad(RR(s * 0.004, y0), RR(s * 0.68, y0), RR(s * 0.68, y1), RR(s * 0.004, y1), BORDEAUX, PEINT, [0, 0, -1]);
    for (const y of [0.72, 1.62]) extra.push(B(0.04, 0.09, 0.03, NOIR_V, s * 0.675, y, ZP - 0.012));
  }
  const JR = assombrir(BLANC_V, 0.5);
  for (const [x0, x1, y0, y1] of [[-0.006, 0.006, 0.56, 1.84], [0.664, 0.676, 0.56, 1.84], [-0.676, -0.664, 0.56, 1.84], [-0.676, 0.676, 1.832, 1.844]]) at.quad(RR(x0, y0, 0.006), RR(x1, y0, 0.006), RR(x1, y1, 0.006), RR(x0, y1, 0.006), JR, PEINT, [0, 0, -1]);
  extra.push(B(0.14, 0.04, 0.03, NOIR_V, -0.13, 1.04, ZP - 0.012));   // la poignée, sur la porte de droite
  extra.push(B(0.3, 0.03, 0.016, '#7a141a', 0, 1.79, ZP - 0.008));        // le troisième feu stop, en haut des portes
  // le pare-chocs arrière : plastique gris foncé, en U autour des coins, son marchepied au milieu, la plaque, les catadioptres
  dalle(at, [[0.965, -1.995], [0.965, -2.2], [0.93, -2.285], [0.82, -2.33], [-0.82, -2.33], [-0.93, -2.285], [-0.965, -2.2], [-0.965, -1.995], [-0.9, -1.995], [-0.9, -2.2], [0.9, -2.2], [0.9, -1.995]], [],
    (u, v, f) => [u, f ? 0.27 : 0.585, v], [0, 1, 0], PLAST_V, 0);
  at.quad([0.42, 0.589, -2.27], [-0.42, 0.589, -2.27], [-0.42, 0.589, -2.325], [0.42, 0.589, -2.325], '#2a2c30', 0, [0, 1, 0]);
  immat(at, 0.35, -2.334, -1);
  for (const s of [1, -1]) at.quad([s * 0.62, 0.4, -2.333], [s * 0.74, 0.4, -2.333], [s * 0.74, 0.44, -2.333], [s * 0.62, 0.44, -2.333], '#8a141b', T.carrosserie, [0, 0, -1]);
  extra.push(C(0.032, 0.032, 0.14, 6, '#2a2a2e', 0.5, 0.225, -2.27, 'z'));

  /* -- dessous et intérieur */
  extra.push(
    B(0.9, 0.2, 4.3, NOIR_V, 0, 0.39, 0.05),                                 // châssis
    B(1.5, 0.4, 0.74, NOIR_V, 0, 0.66, 1.84),                                // le moteur, sous le capot
    B(1.84, 0.04, 1.32, '#2c2e33', 0, 0.5, 0.78),                            // plancher de la cabine
    B(1.84, 0.45, 0.04, SOMBRE_V, 0, 0.74, 1.44),                            // tablier
    B(1.8, 0.05, 2.35, BOIS_V, 0, 0.535, -1.07),                             // plancher de chargement (contreplaqué)
    B(0.3, 0.3, 0.88, BOIS_V, 0.76, 0.71, ZAR), B(0.3, 0.3, 0.88, BOIS_V, -0.76, 0.71, ZAR), // passages de roue, habillés
    B(0.4, 0.09, 0.22, '#222429', 0.48, 1.2, 1.1),                           // casquette du compteur
    B(0.22, 0.06, 0.02, '#222326', 0, 1.8, 0.8),                             // rétroviseur intérieur
    B(0.5, 0.015, 0.22, GARNI_V, 0.46, 1.875, 0.62), B(0.5, 0.015, 0.22, GARNI_V, -0.46, 1.875, 0.62), // pare-soleil
  );
  // les parois de l'espace de chargement, habillées de contreplaqué (à droite, derrière la porte coulissante)
  for (const [x, z0, z1, sx] of [[0.912, -2.22, 0.09, -1], [-0.912, -2.22, -0.875, 1]]) at.quad([x, 0.56, z0], [x, 0.56, z1], [x, 1.22, z1], [x, 1.22, z0], BOIS_V, T.bois, [sx, 0, 0]);
  // la cloison derrière les sièges (sombre côté cabine, peinte côté chargement)
  dalle(at, [[0.91, 0.52], [0.91, YB], [0.8, 1.9], [-0.8, 1.9], [-0.91, YB], [-0.91, 0.52]], [], (u, v, f) => [u, v, 0.13 - f * 0.03], [0, 0, 1], '#3e4148', 0, { colIn: '#c8c8c2', tyIn: 0 });
  // la planche de bord, profonde, sous le pare-brise ; le compteur, la console, la boîte à gants, les aérateurs ; le levier
  // de vitesses sur la planche
  bloc(at, [[0.88, 0.78, 1.04], [0.88, 0.78, 1.44], [-0.88, 0.78, 1.44], [-0.88, 0.78, 1.04],
    [0.88, 1.16, 1.04], [0.88, 1.13, 1.6], [-0.88, 1.13, 1.6], [-0.88, 1.16, 1.04]], '#2f3238', 0);
  for (const [x0, x1, y0, y1, c, t] of [[0.36, 0.6, 1.07, 1.15, '#1d2836', T.vitre], [-0.12, 0.12, 0.86, 1.1, '#1b1d21', 0], [-0.78, -0.3, 0.87, 1.04, '#383b42', 0],
    [-0.1, -0.02, 1.11, 1.15, '#18191c', 0], [0.02, 0.1, 1.11, 1.15, '#18191c', 0], [0.7, 0.82, 1.08, 1.14, '#18191c', 0], [-0.82, -0.7, 1.08, 1.14, '#18191c', 0]])
    at.quad([x0, y0, 1.037], [x1, y0, 1.037], [x1, y1, 1.037], [x0, y1, 1.037], c, t, [0, 0, -1]);
  barre(at, [0.17, 0.98, 1.035], [0.15, 1.07, 0.86], 0.011, '#202226', 0);
  extra.push(B(0.05, 0.05, 0.05, '#18191c', 0.15, 1.085, 0.85));
  // le siège du conducteur (à gauche) et la banquette à deux places (à droite) : assise, dossier, appuie-têtes, socle
  for (const [cx, l, tetes] of [[0.48, 0.5, [0.48]], [-0.47, 0.82, [-0.26, -0.68]]]) {
    const x0 = cx - l / 2, x1 = cx + l / 2;
    bloc(at, [[x0, 0.82, 0.3], [x1, 0.82, 0.3], [x1, 0.84, 0.8], [x0, 0.84, 0.8], [x0, 0.92, 0.3], [x1, 0.92, 0.3], [x1, 0.95, 0.8], [x0, 0.95, 0.8]], TISSU_V, 0);
    bloc(at, [[x0, 0.9, 0.2], [x1, 0.9, 0.2], [x1, 0.9, 0.33], [x0, 0.9, 0.33], [x0 + 0.02, 1.62, 0.14], [x1 - 0.02, 1.62, 0.14], [x1 - 0.02, 1.62, 0.25], [x0 + 0.02, 1.62, 0.25]], TISSU_V, 0);
    for (const x of tetes) extra.push(B(0.26, 0.17, 0.09, TISSU_V, x, 1.72, 0.19));
    extra.push(B(l - 0.1, 0.3, 0.44, '#26282c', cx, 0.67, 0.55));
  }
  // volant (à part, il tourne) : moyeu en volantCentre, couché vers le conducteur (un volant d'utilitaire) ; colonne fixe
  const volantCentre = new THREE.Vector3(0.48, 1.3, 0.93), volantInclinaison = -0.95;
  const col = [0, -Math.cos(volantInclinaison), -Math.sin(volantInclinaison)], vc = volantCentre;
  barre(at, [vc.x + col[0] * 0.03, vc.y + col[1] * 0.03, vc.z + col[2] * 0.03], [vc.x + col[0] * 0.36, vc.y + col[1] * 0.36, vc.z + col[2] * 0.36], 0.03, '#26282c', 0);

  const corps = new THREE.Mesh(lisser(fusion([...at.geos(), ...extra])), MAT_LISSE); // (les galbes lisses : lisser)
  corps.castShadow = true; corps.receiveShadow = true; caisse.add(corps);
  const vitre = new THREE.Mesh(fusion(atV.geos()), MAT_VITRE);
  vitre.receiveShadow = true; caisse.add(vitre);
  // le nom du domaine sur les flancs : un rectangle par côté, posé sur la tôle (lu dans le bon sens des deux côtés)
  {
    const pos = [], uv = [], idx = [];
    for (const [s, z0, z1, y0, y1] of lettres) {
      const n = pos.length / 3;
      for (const [z, y, u, v] of [[z0, y0, 0, 0], [z1, y0, 1, 0], [z1, y1, 1, 1], [z0, y1, 0, 1]]) { pos.push(s * (flancX(y) + 0.004), y, z); uv.push(u, v); }
      idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, matLettres()); m.receiveShadow = true; m.name = 'lettres'; caisse.add(fixe(m));
  }
  // la portière du conducteur, dans un groupe posé sur sa charnière : rotation.y négative, elle s'ouvre vers l'extérieur
  dalle(atP, PORTE, [vitrePorte], (u, v, f) => [flancX(v) - f * E, v, u], [1, 0, 0], BLANC_V, PEINT, { colIn: GARNI_V, tyIn: 0, colT: SOMBRE_V, tyT: 0 });
  atPV.poly(vitrePorte.map(([u, v]) => [flancX(v) - E / 2, v, u]), VITRE, undefined, [1, 0, 0]);
  cadre(atP, vitrePorte, 0.022, (z, y) => [flancX(y) + 0.003, y, z], NOIR_V, 0, [1, 0, 0]);
  const porte = new THREE.Group(); porte.position.set(CHARNIERE[0], 0, CHARNIERE[1]); caisse.add(porte);
  for (const [geos, mat] of [[[...atP.geos(), ...extraP], MAT_LISSE], [atPV.geos(), MAT_VITRE]]) {
    let g = fusion(geos); deplacer(g, -CHARNIERE[0], 0, -CHARNIERE[1]);
    if (mat === MAT_LISSE) g = lisser(g);
    const m = new THREE.Mesh(g, mat); m.castShadow = mat === MAT_LISSE; m.receiveShadow = true; porte.add(m);
  }
  // la porte coulissante : un groupe qu'on écarte du flanc puis qu'on fait glisser vers l'arrière (gestes.js), sa vitre
  // et son joint noir, sa poignée à l'avant
  dalle(atC, COULISSANTE, [vitreLaterale], (u, v, f) => [-(flancX(v) - f * E), v, u], [-1, 0, 0], BLANC_V, PEINT, { colIn: DEDANS_V, tyIn: 0, colT: SOMBRE_V, tyT: 0 });
  atCV.poly(vitreLaterale.map(([u, v]) => [-(flancX(v) - E / 2), v, u]), VITRE, undefined, [-1, 0, 0]);
  cadre(atC, vitreLaterale, 0.022, (z, y) => [-(flancX(y) + 0.003), y, z], NOIR_V, 0, [-1, 0, 0]);
  extraC.push(B(0.03, 0.04, 0.13, NOIR_V, -(W + 0.012), 1.03, 0.02));
  const coulissante = new THREE.Group(); caisse.add(coulissante);
  for (const [geos, mat] of [[[...atC.geos(), ...extraC], MAT_LISSE], [atCV.geos(), MAT_VITRE]]) {
    const m = new THREE.Mesh(mat === MAT_LISSE ? lisser(fusion(geos)) : fusion(geos), mat); m.castShadow = mat === MAT_LISSE; m.receiveShadow = true; coulissante.add(m);
  }

  const support = new THREE.Group(); support.position.copy(volantCentre); support.rotation.x = volantInclinaison; caisse.add(support);
  if (!geoVolantVan) {
    geoVolantVan = fusion([
      teinter(new THREE.TorusGeometry(0.19, 0.02, 4, 14).rotateX(Math.PI / 2), '#1d1e22'),
      B(0.34, 0.02, 0.04, '#2a2b30'), B(0.04, 0.02, 0.18, '#2a2b30', 0, 0, -0.09),
      C(0.06, 0.06, 0.045, 8, '#2a2b30', 0, 0.012, 0),
    ]);
  }
  const volant = new THREE.Mesh(geoVolantVan, MAT); support.add(volant); // sans ombre portée : dans la cabine

  // roues : une géométrie par côté (jante vers l'extérieur), partagée par l'avant et l'arrière (et par tous les vans)
  const rG = roue(R, 0.2, 16, 1, true, '#c4c8cd', 'tole'), rD = roue(R, 0.2, 16, -1, true, '#c4c8cd', 'tole');
  const { rouesAr, rouesAv, pivots, essieu } = roues(groupe, [rG, rD, rG, rD], X, R, ZAR, X, R, ZAV);

  // 18 cartons dans l'espace de chargement, en 6 colonnes de 3 (3 de large, 2 de profondeur, en face de la porte
  // coulissante par où l'on charge) ; on les voit par sa vitre. chargeur : où l'on se tient pour charger.
  const cartons = colonnes(caisse, c => [0.36 - (c % 3) * 0.36, 0.7, -0.22 - Math.floor(c / 3) * 0.36]);
  const chargeur = { droite: [-1.45, -0.4] };
  const dims = {
    rAr: R, rAv: R, yAr: R, yAv: R, emp: ZAV - ZAR, off: [1.49, -1.31, 0.09], r: 1.0, pivot: new THREE.Vector3(0, 0.8, -0.1),
    zAr: ZAR, zAv: ZAV, xAr: X, xAv: X, assise: 0.94, plancher: 0.52,
    emprise: [[-0.97, 0.97, -2.33, 2.49]],
  };
  return {
    poignee: new THREE.Vector3(W + 0.02 - CHARNIERE[0], 1.02, 0.37 - CHARNIERE[1]), // la poignée de la portière (repère de la portière)
    groupe, caisse, rouesAr, rouesAv, pivots, essieu, volant, cartons, vitre, porte, coulissante, chargeur,
    glisse: 0.98, // (gestes.js : la course de la porte coulissante vers l'arrière)
    siege: new THREE.Vector3(0.48, -0.1, 0.42), dims, volantCentre, volantRayon: 0.2, volantInclinaison,
    // la tête sous le toit (pieton.js : caler) : le pavillon, puis le pare-brise devant
    plafond: z => Math.min(1.9, 1.86 - (z - 0.76) * 0.81),
    // la montée (gestes.js : MONTEES.van) : le flanc, le bord arrière de la portière, le plancher de la cabine
    montee: { genre: 'van', x: W, z: 0.215, F: 0.52 },
    echappement: [0.5, 0.225, -2.35], // (particules.js : le pot, sous le pare-chocs arrière, à gauche)
    phares: eclairage({ av: croisement, ar: [0.795, 1.18, -2.28] }, caisse, groupe),
    feux: feuxDomaine(caisse, [[0.13, 0.22, 0.01, 0.79, 1.18, -2.279], [0.15, 0.03, 0.01, 0.075, 1.79, ZP - 0.018]], [[0.13, 0.09, 0.01, 0.79, 0.895, -2.279]]),
  };
}

/* ---------------------------------------------------------------- voitures
   Dix silhouettes originales (MODELES), choisies d'après la couleur (ou imposées), aux proportions des vraies voitures
   (24/12/2026 : les carrosseries lissées, deux niveaux de détail ; la fiche engins.md). Une coque basse (capot, ailes, flancs galbés, passages de roue, boucliers) et une coque vitrée par-dessus
   (pare-brise, vitres, montants, pavillon), toutes deux en sections le long de z.
   Profils : nœuds [z, valeur] interpolés, de l'arrière vers l'avant. gh : stations de la coque vitrée [z, hauteur du
   pavillon (null : base d'une vitre, à la ceinture), nature de l'intervalle qui suit]. */
const lin = k => z => {
  if (z <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (z <= k[i][0]) { const [z0, a] = k[i - 1], [z1, b] = k[i]; return a + (b - a) * (z - z0) / (z1 - z0); }
  return k[k.length - 1][1];
};
// Les mêmes nœuds, en courbe lisse (interpolation cubique monotone : elle passe par les nœuds, sans dépasser) : les
// profils des carrosseries de près
const courbe = k => {
  const n = k.length, d = [], m = new Array(n);
  for (let i = 0; i < n - 1; i++) d.push((k[i + 1][1] - k[i][1]) / (k[i + 1][0] - k[i][0]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
  return z => {
    if (z <= k[0][0]) return k[0][1];
    if (z >= k[n - 1][0]) return k[n - 1][1];
    let i = 1; while (z > k[i][0]) i++;
    const z0 = k[i - 1][0], h = k[i][0] - z0, t = (z - z0) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * k[i - 1][1] + (t3 - 2 * t2 + t) * h * m[i - 1] + (-2 * t3 + 3 * t2) * k[i][1] + (t3 - t2) * h * m[i];
  };
};
/* Les normales lissées d'une géométrie dépliée (trois sommets par triangle) : à chaque coin, la moyenne (pondérée par
   l'aire) des normales des faces qui touchent ce point et font avec la sienne moins que l'angle donné (cosMax : son
   cosinus ; 52 degrés sans rien dire). Un galbe en petites facettes devient lisse, une arête vive le reste. Pour MAT_LISSE
   (modeles.js) ; à faire après fusion() (les couleurs ne comptent pas : une même tôle de deux teintes reste lisse).
   Rend la géométrie indexée du même coup (les coins d'un même point qui portent la même normale, la même couleur, la même
   matière : un seul sommet). Les points sont reconnus au demi-millimètre (une table de hachage sur des tableaux d'entiers,
   comme indexer, modeles.js : une voiture de 20 000 coins en 1 ms). */
let TAB_L = new Int32Array(0);
export function lisser(g, cosMax = 0.62) {
  const p = g.attributes.position.array, nv = p.length / 3, nf = nv / 3, N = new Float32Array(nf * 3), U = new Float32Array(nf * 3);
  for (let f = 0; f < nf; f++) {
    const i = f * 9, ux = p[i + 3] - p[i], uy = p[i + 4] - p[i + 1], uz = p[i + 5] - p[i + 2], vx = p[i + 6] - p[i], vy = p[i + 7] - p[i + 1], vz = p[i + 8] - p[i + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; // (pas Math.hypot : dix fois plus lent)
    N[f * 3] = nx; N[f * 3 + 1] = ny; N[f * 3 + 2] = nz; U[f * 3] = nx / l; U[f * 3 + 1] = ny / l; U[f * 3 + 2] = nz / l;
  }
  // les points : chaque coin reçoit le numéro de son point ; la liste chaînée des coins de chaque point
  let taille = 1024; while (taille < nv * 2) taille <<= 1;
  if (TAB_L.length < taille) TAB_L = new Int32Array(taille);
  const tab = TAB_L; tab.fill(-1, 0, taille);
  const masque = taille - 1, Q = new Int32Array(nv * 3), pt = new Int32Array(nv), premier = new Int32Array(nv), tete = new Int32Array(nv).fill(-1), suiv = new Int32Array(nv);
  let np = 0;
  for (let i = 0; i < nv; i++) {
    const X = Math.round(p[i * 3] * 2048), Y = Math.round(p[i * 3 + 1] * 2048), Z = Math.round(p[i * 3 + 2] * 2048);
    Q[i * 3] = X; Q[i * 3 + 1] = Y; Q[i * 3 + 2] = Z;
    let h = Math.imul(X, 73856093) ^ Math.imul(Y, 19349663) ^ Math.imul(Z, 83492791), u;
    h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h &= masque; // (brassé : des points en grille, sinon de longues files)
    for (;;) {
      u = tab[h];
      if (u < 0) break;
      const j = premier[u] * 3;
      if (Q[j] === X && Q[j + 1] === Y && Q[j + 2] === Z) break;
      h = (h + 1) & masque;
    }
    if (u < 0) { u = np++; premier[u] = i; tab[h] = u; }
    pt[i] = u; suiv[i] = tete[u]; tete[u] = i;
  }
  const nor = new Float32Array(nv * 3);
  for (let i = 0; i < nv; i++) {
    const f = (i / 3 | 0) * 3, ux = U[f], uy = U[f + 1], uz = U[f + 2];
    let sx = 0, sy = 0, sz = 0;
    for (let j = tete[pt[i]]; j >= 0; j = suiv[j]) {
      const h = (j / 3 | 0) * 3;
      if (U[h] * ux + U[h + 1] * uy + U[h + 2] * uz > cosMax) { sx += N[h]; sy += N[h + 1]; sz += N[h + 2]; }
    }
    const l = Math.sqrt(sx * sx + sy * sy + sz * sz) || 1;
    nor[i * 3] = sx / l; nor[i * 3 + 1] = sy / l; nor[i * 3 + 2] = sz / l;
  }
  // l'index : parmi les coins d'un point, ceux qui ont tout pareil (normale au millième, autres attributs au bit près)
  const noms = Object.keys(g.attributes).filter(n => n !== 'normal' && n !== 'position'), A = noms.map(n => g.attributes[n].array), K = noms.map(n => g.attributes[n].itemSize);
  const index = new Uint32Array(nv), src = new Int32Array(nv), teteU = new Int32Array(np).fill(-1), suivU = new Int32Array(nv);
  let nu = 0;
  for (let i = 0; i < nv; i++) {
    const a = pt[i], nx = nor[i * 3], ny = nor[i * 3 + 1], nz = nor[i * 3 + 2];
    let u = teteU[a];
    for (; u >= 0; u = suivU[u]) {
      const j = src[u];
      if (Math.abs(nor[j * 3] - nx) > 1e-3 || Math.abs(nor[j * 3 + 1] - ny) > 1e-3 || Math.abs(nor[j * 3 + 2] - nz) > 1e-3) continue;
      let ok = true;
      for (let k = 0; ok && k < A.length; k++) { const v = A[k], n = K[k]; for (let c = 0; c < n; c++) if (v[i * n + c] !== v[j * n + c]) { ok = false; break; } }
      if (ok) break;
    }
    if (u < 0) { u = nu++; src[u] = i; suivU[u] = teteU[a]; teteU[a] = u; }
    index[i] = u;
  }
  const garder = (arr, n) => { const d = new arr.constructor(nu * n); for (let u = 0; u < nu; u++) { const o = src[u] * n; for (let c = 0; c < n; c++) d[u * n + c] = arr[o + c]; } return d; };
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(garder(p, 3), 3));
  out.setAttribute('normal', new THREE.BufferAttribute(garder(nor, 3), 3));
  noms.forEach((n, k) => out.setAttribute(n, new THREE.BufferAttribute(garder(A[k], K[k]), K[k], g.attributes[n].normalized)));
  out.setIndex(new THREE.BufferAttribute(nu < 65536 ? Uint16Array.from(index) : index, 1));
  g.dispose();
  return out;
}
/* Deux niveaux de détail dans une même géométrie indexée (une voiture, un essieu) : les triangles du modèle de loin,
   puis ceux du modèle de près ; userData.lod = [fin du loin, fin du près] (des comptes d'indices). Chaque maillage choisit
   sa plage juste avant d'être dessiné (drawRange, lu par three.js à ce moment-là : la géométrie est partagée par toutes
   les voitures pareilles), d'après sa distance à la caméra : de près tant qu'un détail de 7 cm fait un pixel et demi
   (lod.js : une quarantaine de mètres à 800 pixels de haut au palier haut, moins sur un petit appareil), 12 % plus loin
   pour y revenir. La passe d'ombre prend le niveau de l'image d'avant. Sans rien dire, la plage de près. */
function avantDessin(r, sc, camera, g) {
  const L = g.userData.lod;
  if (!L && !g.userData.affiner) return;
  const e = this.matrixWorld.elements, c = camera.matrixWorld.elements, dx = e[12] - c[12], dy = e[13] - c[13], dz = e[14] - c[14], d2 = dx * dx + dy * dy + dz * dz;
  const p = lod.portee(0.07) * (this.userData.loin ? 0.89 : 1), loin = d2 > p * p;
  if (!L) { if (d2 < p * p * 1.7) demander(g); return; } // (le niveau de près reste à fabriquer : on le demande un peu avant d'en avoir besoin)
  this.userData.loin = loin;
  if (loin) g.setDrawRange(0, L[0]); else g.setDrawRange(L[0], L[1] - L[0]);
}
function avantOmbre(r, o, camera, cameraOmbre, g) {
  const L = g.userData.lod;
  if (!L) return;
  if (this.userData.loin) g.setDrawRange(0, L[0]); else g.setDrawRange(L[0], L[1] - L[0]);
}
const niveaux = m => { m.onBeforeRender = avantDessin; m.onBeforeShadow = avantOmbre; return m; };
/* Le niveau de près n'est fabriqué que lorsqu'une voiture de cette sorte approche pour la première fois (il coûte quatre
   fois le niveau de loin : au démarrage, une quarantaine de sortes de voitures l'auraient payé pour rien). La géométrie
   de loin porte userData.affiner (une fonction, puis null) ; demandée, elle passe par une file, une par tour de la boucle
   du navigateur, hors de l'image en cours. La géométrie garde son identité (toutes les voitures pareilles la partagent) :
   ses attributs et son index sont remplacés sur place. */
const A_AFFINER = [];
let minuterie = 0;
function demander(g) {
  if (g.userData.demandee) return;
  g.userData.demandee = true; A_AFFINER.push(g);
  if (!minuterie) minuterie = setTimeout(traiterFile, 0);
}
function traiterFile() {
  minuterie = 0;
  const g = A_AFFINER.shift();
  if (g && g.userData.affiner) g.userData.affiner();
  if (A_AFFINER.length) minuterie = setTimeout(traiterFile, 0);
}
// g : la géométrie de loin, en service (peut-être compactée : main.js finir) ; G : la géométrie à deux niveaux qui la remplace
function remplacerGeometrie(g, G) {
  const compacte = !(g.attributes.normal.array instanceof Float32Array);
  g.dispose(); // (ses tampons à la carte graphique : three.js envoie les nouveaux au prochain dessin)
  for (const n of Object.keys(g.attributes)) g.deleteAttribute(n);
  for (const n of Object.keys(G.attributes)) g.setAttribute(n, G.attributes[n]);
  g.setIndex(G.index); g.userData.lod = G.userData.lod; g.setDrawRange(G.drawRange.start, G.drawRange.count);
  g.boundingSphere = null; g.boundingBox = null;
  if (compacte) compacter(g);
}
// la voiture m (voiture()) avec son niveau de près, tout de suite (les bancs d'essai ; figer)
export function affinerVoiture(m) { const f = m.geometry.userData.affiner; if (f) f(); return m; }
// a, b : les géométries de loin et de près, lissées (indexées, attributs en flottants). Rend la géométrie à deux niveaux.
function deuxNiveaux(a, b) {
  const na = a.attributes.position.count, ia = a.index.array, ib = b.index.array;
  const ix = new Uint32Array(ia.length + ib.length);
  ix.set(ia); for (let i = 0; i < ib.length; i++) ix[ia.length + i] = ib[i] + na;
  a.setIndex(null); b.setIndex(null);
  const g = fusion([a, b]), nv = g.attributes.position.count;
  g.setIndex(new THREE.BufferAttribute(nv < 65536 ? Uint16Array.from(ix) : ix, 1));
  g.userData.lod = [ia.length, ix.length];
  g.setDrawRange(ia.length, ib.length);
  return g;
}
// stations d'un passage de roue (centre za, rayon ra) : ses bords, à 60 et à 30 degrés, son sommet
const archeZ = (za, ra) => [za - ra, za - ra * 0.866, za - ra * 0.5, za, za + ra * 0.5, za + ra * 0.866, za + ra];
/* ---------------------------------------------------------------- décor : véhicules garés, figés
   Un véhicule qui ne bougera jamais (garé dans une cour) n'a pas besoin de ses maillages à part : il est fondu dans son
   quartier du décor, comme les murs (aucun appel de dessin de plus). */

// Un modèle (un groupe de maillages, compactés ou non) figé en géométries du décor : chaque pièce dans le repère du
// modèle, attributs en flottants (position, normale, couleur, type), comme celles de B(), prêtes pour fusion() avec le
// reste d'un quartier. Seules les pièces de la matière commune (MAT) ; les feux et le gyrophare sont laissés.
const MF = new THREE.Matrix4(), MI = new THREE.Matrix4();
export function figer(objet) {
  objet.updateMatrixWorld(true);
  MI.copy(objet.matrixWorld).invert();
  const out = [];
  objet.traverse(o => {
    if (!o.isMesh || (o.material !== MAT && o.material !== MAT_LISSE) || !o.visible) return;
    let g = o.geometry;
    if (g.userData.pres) g = g.userData.pres(); // (une voiture pas encore approchée : son niveau de près, fait pour l'occasion)
    if (g.index) {
      // (deux niveaux de détail, deuxNiveaux : seulement celui de près)
      const L = g.userData.lod;
      if (L) { const c = g.clone(); c.setIndex(new THREE.BufferAttribute(g.index.array.slice(L[0], L[1]), 1)); g = c; }
      g = g.toNonIndexed();
    }
    const f = new THREE.BufferGeometry();
    for (const [nom, k] of [['position', 3], ['normal', 3], ['color', 3], ['aMat', 1]]) {
      const a = g.attributes[nom];
      if (!a) continue;
      const v = new Float32Array(a.count * k);
      for (let i = 0; i < a.count; i++) for (let c = 0; c < k; c++) v[i * k + c] = a.getComponent(i, c);
      f.setAttribute(nom, new THREE.BufferAttribute(v, k));
    }
    if (!f.attributes.normal) f.computeVertexNormals();
    f.applyMatrix4(MF.multiplyMatrices(MI, o.matrixWorld));
    out.push(f);
  });
  if (out[0]) out[0].userData.roue = 1; // (un véhicule posé dans le décor : le banc tousvehicules vérifie qu'on peut le prendre)
  return out;
}

// Un camion porteur à plateau (7,5 t, cabine avancée), garé : géométries dans son repère (l'avant vers +z, au sol), à
// poser dans le décor (modeles.js : poser). La cabine (pare-brise incliné, son pare-soleil, la calandre et ses barres,
// le pare-chocs et ses phares, les clignotants, les feux de gabarit du toit, les portières et leurs vitres, les poignées,
// les rétroviseurs sur leurs bras, deux marchepieds, l'échappement vertical), le châssis, le réservoir et le coffre à
// batteries, les garde-boue et leurs bavettes, les roues (jumelées à l'arrière), le plateau de bois, ses ridelles
// d'aluminium et leurs ranchers, la cloison avant à claire-voie, les feux arrière, la plaque, la barre anti-encastrement.
// couleur : la cabine. Rend { geos, plateau : la hauteur du plancher, long : [arrière, avant] du plateau }.
// roulant (camionConduit ; Teddy, 01/12/2026 : « tu vas rendre TOUTES les voitures possible à conduire. partout. ») : le même
// camion, mais la cabine creuse (plancher, pavillon, paroi arrière, flancs et face avant autour des vitres), ses vitres
// transparentes à part (vitres), la portière du conducteur à part (porte : { geos, vitres, charniere : [x, z] }), ses deux
// sièges, sa planche de bord, son volant ; sans les roues (elles tournent à part). Garé, rien ne change.
// nu : sans plateau (ni plancher, ni ridelles, ni cloison) : la caisse des pompiers se pose sur le châssis.
export function camion(couleur = '#f2f3f1', roulant = false, nu = false) {
  const at = new Atelier(), L = [], P = [couleur, T.carrosserie], FONCE = '#2b2d32', NR = '#1d1f23', ALU = '#a3aab2';
  // la cabine : un bloc dont la face avant penche vers l'arrière ; zf(y) : sa face avant à la hauteur y
  const y0 = 0.98, y1 = 2.95, zA = 3.42, zH = 3.24, zr = 1.98, zf = y => zA + (zH - zA) * (y - y0) / (y1 - y0);
  const zA2 = zA - 0.12, zH2 = zH - 0.12, xs = y => 1.15 - 0.05 * (y - y0) / (y1 - y0); // (xs : le flanc, à la hauteur y)
  const vy0 = 1.98, vy1 = 2.74, av = [0, 0.09, 1];
  const atV = roulant ? new Atelier() : at, atP = roulant ? new Atelier() : null, atPV = roulant ? new Atelier() : null; // (roulant : les vitres, la portière à part)
  if (!roulant) {
    bloc(at, [[-1.15, y0, zr], [1.15, y0, zr], [1.15, y0, zA2], [-1.15, y0, zA2], [-1.1, y1, zr + 0.02], [1.1, y1, zr + 0.02], [1.1, y1, zH2], [-1.1, y1, zH2]], ...P);
    bloc(at, [[-1.04, y0, zA2], [1.04, y0, zA2], [1.04, y0, zA], [-1.04, y0, zA], [-1.0, y1, zH2], [1.0, y1, zH2], [1.0, y1, zH], [-1.0, y1, zH]], ...P);
    // les coins avant en pans coupés
    for (const s of [1, -1]) { at.quad([s * 1.15, y0, zA2], [s * 1.04, y0, zA], [s * 1.0, y1, zH], [s * 1.1, y1, zH2], ...P, [s, 0, 1]); at.tri([s * 1.1, y1, zH2], [s * 1.0, y1, zH], [s * 1.0, y1, zH2], ...P, [0, 1, 0]); }
  } else {
    // la cabine creuse, en pans de 5 cm : bout(y), le bout avant d'un flanc à la hauteur y (le pan coupé commence là)
    const e = 0.05, bout = y => zA2 + (zH2 - zA2) * (y - y0) / (y1 - y0), Z = (z, y) => typeof z === 'function' ? z(y) : z;
    // un pan de flanc (côté s), de z0 à z1 (des nombres, ou des fonctions de y), de ya à yb ; dans l'atelier dest
    const flanc = (s, z0, z1, ya, yb, dest = at, c = P) => {
      const xo = y => s * xs(y), xi = y => s * (xs(y) - e);
      bloc(dest, [[xi(ya), ya, Z(z0, ya)], [xo(ya), ya, Z(z0, ya)], [xo(ya), ya, Z(z1, ya)], [xi(ya), ya, Z(z1, ya)], [xi(yb), yb, Z(z0, yb)], [xo(yb), yb, Z(z0, yb)], [xo(yb), yb, Z(z1, yb)], [xi(yb), yb, Z(z1, yb)]], ...c);
    };
    // un pan de la face avant, de xa à xb (sa demi-largeur rétrécit en montant), de ya à yb
    const avant = (xa, xb, ya, yb, c = P) => {
      const k = y => 1 - 0.04 * (y - y0) / (y1 - y0);
      bloc(at, [[xa * k(ya), ya, zf(ya) - e], [xb * k(ya), ya, zf(ya) - e], [xb * k(ya), ya, zf(ya)], [xa * k(ya), ya, zf(ya)], [xa * k(yb), yb, zf(yb) - e], [xb * k(yb), yb, zf(yb) - e], [xb * k(yb), yb, zf(yb)], [xa * k(yb), yb, zf(yb)]], ...c);
    };
    // le plancher, le pavillon, la paroi arrière
    bloc(at, [[-1.12, y0, zr], [1.12, y0, zr], [1.12, y0, zA2], [-1.12, y0, zA2], [-1.12, y0 + 0.06, zr], [1.12, y0 + 0.06, zr], [1.12, y0 + 0.06, zA2], [-1.12, y0 + 0.06, zA2]], '#2b2d32', 0);
    bloc(at, [[-1.1, y1 - e, zr + 0.02], [1.1, y1 - e, zr + 0.02], [1.1, y1 - e, zH2], [-1.1, y1 - e, zH2], [-1.1, y1, zr + 0.02], [1.1, y1, zr + 0.02], [1.1, y1, zH2], [-1.1, y1, zH2]], ...P);
    bloc(at, [[-1.0, y1 - e, zH2], [1.0, y1 - e, zH2], [1.0, y1 - e, zH], [-1.0, y1 - e, zH], [-1.0, y1, zH2], [1.0, y1, zH2], [1.0, y1, zH], [-1.0, y1, zH]], ...P);
    bloc(at, [[-1.15, y0, zr], [1.15, y0, zr], [1.15, y0, zr + e], [-1.15, y0, zr + e], [-1.1, y1, zr + 0.02], [1.1, y1, zr + 0.02], [1.1, y1, zr + 0.02 + e], [-1.1, y1, zr + 0.02 + e]], ...P);
    // la face avant : sous le pare-brise, au-dessus, les montants (sombres) ; le pare-brise (transparent)
    avant(-1.04, 1.04, y0, vy0 - 0.04); avant(-1.04, 1.04, vy1 + 0.04, y1);
    avant(-1.04, 1.04, vy0 - 0.04, vy0, [NR, 0]); avant(-1.04, 1.04, vy1, vy1 + 0.04, [NR, 0]);
    for (const s of [1, -1]) avant(s * 0.96, s * 1.04, vy0, vy1, [NR, 0]);
    atV.quad([-0.97, vy0, zf(vy0) + 0.002], [0.97, vy0, zf(vy0) + 0.002], [0.95, vy1, zf(vy1) + 0.002], [-0.95, vy1, zf(vy1) + 0.002], VITRE, undefined, av);
    // les coins avant en pans coupés (épais de 5 cm)
    for (const s of [1, -1]) bloc(at, [[s * 1.15, y0, zA2], [s * 1.04, y0, zA], [s * 0.99, y0, zA - e], [s * (1.15 - e), y0, zA2 - 0.01], [s * 1.1, y1, zH2], [s * 1.0, y1, zH], [s * 0.96, y1, zH - e], [s * (1.1 - e), y1, zH2 - 0.01]], ...P);
    // les flancs : côté passager (s = -1), sous la vitre, ses montants, au-dessus ; sa vitre
    flanc(-1, zr, bout, y0, vy0); flanc(-1, zr, 2.3, vy0, 2.75); flanc(-1, y => 3.1 - 0.1 * (y - vy0) / (2.75 - vy0), bout, vy0, 2.75); flanc(-1, zr, bout, 2.75, y1);
    // côté conducteur (s = 1) : derrière la portière, au-dessus, le bout avant ; la portière (atP), sur sa charnière à l'avant
    const zp = 2.235, zq = 3.13, yp = 2.83;
    flanc(1, zr, zp, y0, y1); flanc(1, zp, bout, yp, y1); flanc(1, zq, bout, y0, yp);
    flanc(1, zp, zq, y0, vy0, atP); flanc(1, zp, 2.3, vy0, yp, atP); flanc(1, y => 3.1 - 0.1 * (y - vy0) / (2.75 - vy0), zq, vy0, yp, atP); flanc(1, 2.3, 3.1, 2.75, yp, atP);
    const xi = y => xs(y) - e - 0.004;
    atP.quad([xi(y0 + 0.1), y0 + 0.1, zp + 0.03], [xi(y0 + 0.1), y0 + 0.1, zq - 0.03], [xi(vy0), vy0, zq - 0.03], [xi(vy0), vy0, zp + 0.03], '#2f3034', 0, [-1, 0, 0]); // (la contre-porte)
    // dedans : deux sièges sur leur socle, la planche de bord, le volant (incliné), le levier de vitesses
    const SIEGE = '#3a3c42';
    for (const x of [0.55, -0.55]) L.push(B(0.4, 0.28, 0.4, FONCE, x, 1.18, 2.45), B(0.5, 0.16, 0.5, SIEGE, x, 1.38, 2.45), B(0.5, 0.7, 0.12, SIEGE, x, 1.82, 2.14), B(0.28, 0.18, 0.1, SIEGE, x, 2.3, 2.12));
    L.push(B(2.1, 0.42, 0.4, '#232428', 0, 1.74, 3.06), B(0.5, 0.05, 0.2, '#1b1c1f', 0.55, 1.97, 3.02), B(0.04, 0.3, 0.04, '#141517', 0.12, 1.25, 2.75));
    const vol = C(CAMION_POSTE.rayon, CAMION_POSTE.rayon, 0.035, 14, '#141517', 0, 0, 0, 'y'); vol.rotateX(CAMION_POSTE.inclinaison); vol.translate(...CAMION_POSTE.volant); L.push(vol);
    L.push(C(0.03, 0.03, 0.42, 6, '#141517', 0.55, 1.82, 3.1, 'z')); // (la colonne)
  }
  // le toit un peu bombé
  bloc(at, [[-1.08, y1, zr + 0.06], [1.08, y1, zr + 0.06], [1.04, y1, zH - 0.04], [-1.04, y1, zH - 0.04], [-0.9, y1 + 0.09, zr + 0.2], [0.9, y1 + 0.09, zr + 0.2], [0.88, y1 + 0.09, zH - 0.2], [-0.88, y1 + 0.09, zH - 0.2]], ...P);
  // le pare-brise, son joint noir, le pare-soleil ; les essuie-glaces
  if (!roulant) {
    at.quad([-1.02, vy0 - 0.04, zf(vy0 - 0.04) + 0.006], [1.02, vy0 - 0.04, zf(vy0 - 0.04) + 0.006], [1.0, vy1 + 0.04, zf(vy1 + 0.04) + 0.006], [-1.0, vy1 + 0.04, zf(vy1 + 0.04) + 0.006], NR, 0, av);
    at.quad([-0.97, vy0, zf(vy0) + 0.012], [0.97, vy0, zf(vy0) + 0.012], [0.95, vy1, zf(vy1) + 0.012], [-0.95, vy1, zf(vy1) + 0.012], VITRE, undefined, av);
  }
  L.push(B(2.12, 0.08, 0.22, NR, 0, 2.84, zH + 0.04));
  for (const x of [-0.45, 0.35]) barre(at, [x, vy0 + 0.03, zf(vy0) + 0.03], [x + 0.36, vy0 + 0.22, zf(vy0 + 0.22) + 0.03], 0.008, NR, 0);
  // la calandre (ses barres, l'emblème), le pare-chocs, les phares et leurs clignotants, les feux de gabarit du toit
  at.quad([-0.82, 1.28, zf(1.28) + 0.01], [0.82, 1.28, zf(1.28) + 0.01], [0.82, 1.82, zf(1.82) + 0.01], [-0.82, 1.82, zf(1.82) + 0.01], NR, 0, av);
  for (let y = 1.36; y < 1.8; y += 0.1) at.quad([-0.78, y, zf(y) + 0.018], [0.78, y, zf(y) + 0.018], [0.78, y + 0.03, zf(y + 0.03) + 0.018], [-0.78, y + 0.03, zf(y + 0.03) + 0.018], '#8d9298', T.carrosserie, av);
  L.push(B(0.22, 0.12, 0.02, '#cfd3d8', 0, 1.9, zf(1.9) + 0.02));
  L.push(B(2.34, 0.36, 0.26, '#3b3f46', 0, 0.86, zA + 0.03), B(2.3, 0.05, 0.27, '#55585e', 0, 1.06, zA + 0.03));
  for (const s of [1, -1]) {
    L.push(B(0.46, 0.2, 0.03, '#26282c', s * 0.78, 0.9, zA + 0.17), B(0.38, 0.14, 0.02, '#dbe3e8', s * 0.76, 0.9, zA + 0.18), B(0.14, 0.12, 0.02, '#d07a22', s * 1.04, 0.9, zA + 0.17));
    L.push(B(0.2, 0.08, 0.02, '#f4efe2', s * 0.9, 1.2, zf(1.2) + 0.012));
  }
  for (const x of [-0.35, 0, 0.35]) L.push(B(0.1, 0.05, 0.05, '#e8962a', x, y1 + 0.12, zH - 0.24));
  // les portières : les vitres, le joint, la poignée ; deux marchepieds ; les rétroviseurs sur leurs bras (roulant : la
  // portière du conducteur, à part, porte sa vitre et sa poignée)
  for (const s of [1, -1]) {
    const x = y => s * (xs(y) + 0.008), cot = [s, 0, 0], ap = roulant && s > 0 ? atPV : atV;
    ap.quad([x(1.98), 1.98, 2.3], [x(1.98), 1.98, 3.1], [x(2.75), 2.75, 3.0], [x(2.75), 2.75, 2.3], VITRE, undefined, cot);
    if (!roulant || s < 0) {
      at.quad([x(0.98), 0.98, 2.22], [x(0.98), 0.98, 2.25], [x(2.82), 2.82, 2.25], [x(2.82), 2.82, 2.22], NR, 0, cot);
      L.push(B(0.03, 0.04, 0.2, '#55585e', s * (xs(1.72) + 0.015), 1.72, 2.45));
    } else atP.quad([s * (xs(1.62) + 0.03), 1.62, 2.35], [s * (xs(1.62) + 0.03), 1.62, 2.55], [s * (xs(1.66) + 0.03), 1.66, 2.55], [s * (xs(1.66) + 0.03), 1.66, 2.35], '#55585e', 0, cot); // (la poignée)
    L.push(B(0.32, 0.04, 0.48, '#3b3f46', s * 1.02, 0.55, 2.72), B(0.3, 0.04, 0.48, '#3b3f46', s * 1.04, 0.82, 2.72), B(0.04, 0.32, 0.04, FONCE, s * 1.16, 0.7, 2.5), B(0.04, 0.32, 0.04, FONCE, s * 1.16, 0.7, 2.94));
    barre(at, [s * 1.12, 2.62, 3.12], [s * 1.38, 2.6, 3.22], 0.018, NR, 0); barre(at, [s * 1.12, 2.0, 3.16], [s * 1.38, 2.2, 3.22], 0.018, NR, 0);
    L.push(B(0.07, 0.48, 0.24, NR, s * 1.42, 2.36, 3.22), B(0.07, 0.42, 0.2, '#3a5068', s * 1.42, 2.36, 3.1));
  }
  // derrière la cabine : l'échappement vertical, le filtre à air ; le châssis, le réservoir, le coffre à batteries
  L.push(C(0.07, 0.07, 1.7, 8, '#cfd3d8', -0.98, 2.15, zr - 0.12), C(0.075, 0.075, 0.12, 8, NR, -0.98, 3.0, zr - 0.12), C(0.16, 0.16, 0.7, 10, NR, 0.95, 2.0, zr - 0.18));
  for (const s of [1, -1]) L.push(B(0.12, 0.28, 6.4, FONCE, s * 0.46, 0.78, -0.2));
  L.push(C(0.26, 0.26, 0.9, 12, ALU, -0.82, 0.72, 0.55, 'z'), B(0.04, 0.32, 0.06, FONCE, -0.62, 0.72, 0.2), B(0.04, 0.32, 0.06, FONCE, -0.62, 0.72, 0.9));
  L.push(B(0.42, 0.42, 0.72, '#2b2d32', 0.82, 0.72, 0.55), B(0.43, 0.04, 0.73, '#55585e', 0.82, 0.94, 0.55));
  for (const s of [1, -1]) L.push(B(0.05, 0.05, 1.4, '#7d8288', s * 1.13, 0.6, -0.55), B(0.05, 0.05, 1.4, '#7d8288', s * 1.13, 0.86, -0.55));
  // les roues : simples à l'avant, jumelées à l'arrière (roulant : à part, camionConduit) ; les garde-boue et leurs bavettes
  const { R, ZAV, ZAR } = CAMION_ROUES, roueEn = (x, z, cote, dedans) => { const g = roue(R, 0.27, 16, cote, dedans, '#d9dcdf', 'tole').clone(); deplacer(g, x, R, z); L.push(g); };
  if (!roulant) for (const s of [1, -1]) { roueEn(s * 0.98, ZAV, s, true); roueEn(s * 1.1, ZAR, s, false); roueEn(s * 0.82, ZAR, s, true); }
  for (const s of [1, -1]) {
    L.push(B(0.36, 0.05, 1.1, NR, s * 0.98, 0.99, ZAV), B(0.36, 0.3, 0.05, NR, s * 0.98, 0.84, ZAV + 0.55));
    L.push(B(0.62, 0.05, 1.2, NR, s * 0.96, 1.0, ZAR), B(0.6, 0.42, 0.02, NR, s * 0.96, 0.58, ZAR - 0.66));
  }
  // le plateau : le plancher de bois, son cadre, les ridelles et leurs ranchers, la cloison avant à claire-voie
  const zp0 = -3.3, zp1 = 1.9, zc = (zp0 + zp1) / 2, lp = zp1 - zp0, yP = 1.16;
  L.push(B(2.44, 0.12, lp + 0.04, '#3b3f46', 0, 1.04, zc)); if (!nu) L.push(B(2.4, 0.06, lp, '#8d7c66', 0, yP - 0.03, zc));
  if (!nu) for (const s of [1, -1]) {
    L.push(B(0.04, 0.44, lp, ALU, s * 1.2, yP + 0.22, zc), B(0.05, 0.04, lp, '#8d9298', s * 1.2, yP + 0.44, zc));
    for (const z of [zp0 + 0.03, zp0 + lp / 4, zc, zp1 - lp / 4, zp1 - 0.03]) L.push(B(0.07, 0.52, 0.07, '#7d8288', s * 1.21, yP + 0.22, z));
  }
  if (!nu) L.push(B(2.4, 0.44, 0.04, ALU, 0, yP + 0.22, zp0), B(2.44, 1.36, 0.07, '#3b3f46', 0, yP + 0.68, zp1));
  if (!nu) for (let x = -1.05; x <= 1.06; x += 0.15) L.push(B(0.03, 1.2, 0.03, '#55585e', x, yP + 0.7, zp1 - 0.05));
  // l'arrière : les feux, les catadioptres, la plaque, la barre anti-encastrement
  for (const s of [1, -1]) L.push(B(0.34, 0.13, 0.05, '#9a1820', s * 0.92, 0.86, zp0 - 0.03), B(0.12, 0.13, 0.05, '#e9e6e0', s * 0.62, 0.86, zp0 - 0.03), B(0.1, 0.06, 0.02, '#c47a2a', s * 1.15, 0.86, zp0 - 0.03));
  immat(at, 0.69, zp0 - 0.045, -1); immat(at, 0.73, zA + 0.162, 1);
  L.push(B(0.56, 0.15, 0.024, NR, 0, 0.745, zp0 - 0.031)); // (le support de la plaque arrière, pendu au cadre du plateau)
  for (const x of [-0.2, 0.2]) L.push(B(0.04, 0.2, 0.024, NR, x, 0.9, zp0 - 0.031));
  L.push(B(2.2, 0.1, 0.1, '#3b3f46', 0, 0.5, zp0 + 0.05));
  for (const x of [-0.6, 0.6]) L.push(B(0.08, 0.36, 0.08, FONCE, x, 0.7, zp0 + 0.08));
  if (!roulant) return { geos: [...at.geos(), ...L], plateau: yP, long: [zp0, zp1] };
  // (la portière, dans le repère de sa charnière : à l'avant de la porte, sur le flanc)
  const [cx, cz] = CAMION_POSTE.charniere, vers = g => { g.translate(-cx, 0, -cz); return g; };
  return { geos: [...at.geos(), ...L], vitres: atV.geos(), porte: { geos: atP.geos().map(vers), vitres: atPV.geos().map(vers), charniere: [cx, cz] }, plateau: yP, long: [zp0, zp1] };
}
// (les roues du camion ; son poste de conduite : le siège du conducteur, le volant et son inclinaison, la charnière de sa
// portière, ses marchepieds, le plancher de la cabine)
const CAMION_ROUES = { R: 0.46, ZAV: 2.42, ZAR: -1.55, xAv: 0.98, xAr: 0.96, jumelle: 0.14 };
const CAMION_POSTE = { siege: [0.55, 2.45], assise: 1.46, plancher: 1.04, volant: [0.55, 1.95, 2.92], rayon: 0.21, inclinaison: -0.6, charniere: [1.13, 3.13], M1: 0.57, M2: 0.84, plafond: 2.83 };
let ROUES_CAMION = null; // (les roues du camion qui roule : jumelées à l'arrière, partagées)

/* La caisse d'un fourgon pompe-tonne (services.js, le centre de secours), dans le repère de camion(rouge, ..., true) : le coffre
   rouge brillant, trois rideaux d'aluminium à lames par flanc et un derrière, dans leur cadre noir, leur barre de tirage ; les
   jupes et les marches ; les bandes blanche et jaune ; les chevrons de l'arrière ; dessus, la galerie, deux
   échelles, un coffre, les tuyaux d'aspiration ; les feux bleus éteints. Que des faces et des boîtes : aucune texture. */
export function caissePompiers(rouge) {
  const L = [], at = new Atelier(), V = T.carrosserie, NR = '#1d1f23', ALU = '#a3aab2', ALU2 = '#757c85', BL = '#f4f2ec', JA = '#e8d23a', BLEU = '#2456b8';
  const z0 = -3.3, z1 = 1.86, y0 = 1.0, y1 = 3.02, X = 1.2, zm = (z0 + z1) / 2, lg = z1 - z0, v = (g, c) => teinter(g, c, V);
  L.push(v(B(2 * X, y1 - y0, lg, rouge, 0, (y0 + y1) / 2, zm), rouge), v(B(2 * X + 0.03, 0.05, lg + 0.03, ALU, 0, y1, zm), ALU));
  // un rideau : son cadre noir, ses lames (une claire, une sombre), sa barre ; n : la normale, P(u, y, e) un point du plan
  const rideau = (P, n, a, b, ya, yb) => {
    at.quad(P(a - 0.05, ya - 0.05, 0.006), P(b + 0.05, ya - 0.05, 0.006), P(b + 0.05, yb + 0.05, 0.006), P(a - 0.05, yb + 0.05, 0.006), NR, 0, n);
    const k = Math.round((yb - ya) / 0.12), h = (yb - ya) / k;
    for (let i = 0; i < k; i++) { const y = ya + i * h; at.quad(P(a, y, 0.022), P(b, y, 0.022), P(b, y + h * 0.78, 0.014), P(a, y + h * 0.78, 0.014), ALU, V, n); at.quad(P(a, y + h * 0.78, 0.014), P(b, y + h * 0.78, 0.014), P(b, y + h, 0.01), P(a, y + h, 0.01), ALU2, V, n); }
    at.quad(P(a + 0.1, ya + 0.05, 0.05), P(b - 0.1, ya + 0.05, 0.05), P(b - 0.1, ya + 0.1, 0.05), P(a + 0.1, ya + 0.1, 0.05), NR, 0, n);
  };
  const bande = (P, n, a, b, ya, yb, c, e = 0.009) => at.quad(P(a, ya, e), P(b, ya, e), P(b, yb, e), P(a, yb, e), c, V, n);
  // des chevrons jaunes et rouges, penchés, dans un cadre [a, b] x [ya, yb]
  const chevrons = (P, n, a, b, ya, yb, sens) => { bande(P, n, a, b, ya, yb, JA, 0.012); const l = b - a, p = 0.32; for (let y = ya - l; y < yb; y += p) { const c = t => Math.max(ya, Math.min(yb, t)), g = sens > 0 ? a : b, d = sens > 0 ? b : a; if (c(y + p / 2) <= ya && c(y + l + p / 2) <= ya) continue; at.quad(P(g, c(y), 0.017), P(d, c(y + l), 0.017), P(d, c(y + l + p / 2), 0.017), P(g, c(y + p / 2), 0.017), rouge, V, n); } };
  for (const s of [-1, 1]) {
    const P = (u, y, e) => [s * (X + e), y, u], n = [s, 0, 0], l = (lg - 0.4) / 3;
    for (let k = 0; k < 3; k++) rideau(P, n, z0 + 0.14 + k * (l + 0.06), z0 + 0.14 + k * (l + 0.06) + l - 0.06, 1.3, 2.5);
    bande(P, n, z0, z1, 2.6, 2.67, BL); bande(P, n, z0, z1, 1.08, 1.18, JA);
    // les jupes sous la caisse, entre les roues et derrière, leur coffre, la marche
    for (const [a, b] of [[-0.9, 1.72], [-3.28, -2.2]]) { L.push(v(B(0.06, 0.46, b - a, rouge, s * 1.17, 0.77, (a + b) / 2), rouge)); bande((u, y, e) => [s * (1.2 + e), y, u], n, a, b, 0.58, 0.64, BL); }
    at.quad([s * 1.206, 0.7, -0.2], [s * 1.206, 0.7, 0.9], [s * 1.206, 0.96, 0.9], [s * 1.206, 0.96, -0.2], ALU, V, n); L.push(B(0.03, 0.04, 0.18, NR, s * 1.215, 0.83, 0.35), v(B(0.2, 0.04, 1.3, ALU2, s * 1.2, 0.5, 0.35), ALU2));
    // la galerie du toit, ses pieds
    L.push(v(B(0.04, 0.04, lg - 0.2, ALU, s * 1.1, y1 + 0.24, zm), ALU)); for (let k = 0; k < 5; k++) L.push(v(B(0.04, 0.24, 0.04, ALU, s * 1.1, y1 + 0.12, z0 + 0.12 + k * (lg - 0.24) / 4), ALU));
    // les feux bleus d'angle, à l'arrière ; les projecteurs de flanc
    L.push(v(B(0.16, 0.12, 0.16, BLEU, s * 1.02, y1 + 0.09, z0 + 0.12), BLEU), B(0.03, 0.09, 0.2, '#dbe3e8', s * (X + 0.02), 2.86, z1 - 0.3));
  }
  // l'arrière : le rideau, les chevrons de chaque côté, l'échelle de toit, les feux hauts
  { const P = (u, y, e) => [-u, y, z0 - e], n = [0, 0, -1]; rideau(P, n, -0.62, 0.62, 1.3, 2.5); chevrons(P, n, -1.17, -0.72, 1.08, 2.94, 1); chevrons(P, n, 0.72, 1.17, 1.08, 2.94, -1); bande(P, n, -0.68, 0.68, 2.6, 2.67, BL); for (const s of [-1, 1]) { L.push(v(B(0.035, 1.95, 0.035, ALU, 0.945 + s * 0.17, 2.1, z0 - 0.09), ALU), B(0.2, 0.07, 0.03, '#9a1820', s * 0.5, 2.82, z0 - 0.02)); } for (let k = 0; k < 6; k++) L.push(v(B(0.34, 0.03, 0.03, ALU, 0.945, 1.25 + k * 0.32, z0 - 0.09), ALU)); }
  // le pare-chocs blanc et ses chevrons, la rampe bleue sur la cabine, le sigle de la calandre reste
  L.push(v(B(2.36, 0.14, 0.05, BL, 0, 1.03, 3.6), BL)); bande((u, y, e) => [u, y, 3.625 + e], [0, 0, 1], -1.18, 1.18, 1.0, 1.05, JA);
  L.push(B(1.7, 0.05, 0.34, NR, 0, 3.07, 2.55)); for (const s of [-1, 1]) L.push(v(B(0.62, 0.15, 0.28, BLEU, s * 0.5, 3.16, 2.55), BLEU)); L.push(B(0.34, 0.14, 0.26, '#dbe3e8', 0, 3.155, 2.55));
  // le toit : deux échelles couchées, le coffre à matériel, les tuyaux d'aspiration
  for (const x of [-0.62, -0.1]) { for (const s of [-0.2, 0.2]) L.push(v(B(0.045, 0.07, lg - 0.5, ALU, x + s, y1 + 0.2, zm), ALU)); for (let k = 0; k < 11; k++) L.push(v(B(0.4, 0.03, 0.04, ALU2, x, y1 + 0.2, z0 + 0.45 + k * (lg - 0.9) / 10), ALU2)); }
  L.push(v(B(0.5, 0.26, 2.2, ALU2, 0.68, y1 + 0.16, zm + 0.9), ALU2), C(0.09, 0.09, 2.0, 8, NR, 0.55, y1 + 0.13, zm - 1.35, 'z'), C(0.09, 0.09, 2.0, 8, NR, 0.8, y1 + 0.13, zm - 1.35, 'z'));
  return [...at.geos(), ...L];
}

/* Un camion qu'on conduit (le camion de livraison garé : pris, ou volé en mode WTF ; Teddy, 01/12/2026) : le même camion que
   celui du décor (camion(couleur, true) : la cabine creuse, on voit le conducteur par ses vitres), avec l'interface des
   voitures qu'on conduit (vehicules.js : quatre roues, l'avant qui braque, une caisse sur ressorts ; gestes.js : la montée
   par ses deux marchepieds, MONTEES.camion). o.charge : ce qu'il porte (des géométries dans son repère, posées sur le
   plateau : palettes, barriques, caisse frigorifique) ; o.noms : les rectangles de l'atlas des enseignes (le nom sur les
   portières, posés dans le monde : o.x, o.z, o.h, la place du camion garé), montrés de la matière o.matNoms. */
export function camionConduit(couleur, o = {}) {
  const K = camion(couleur, true, !!o.nu), groupe = new THREE.Group(), caisse = new THREE.Group();
  groupe.add(caisse);
  const corps = new THREE.Mesh(fusion([...K.geos, ...(o.charge || [])]), MAT); corps.castShadow = true; corps.receiveShadow = true; caisse.add(corps);
  const vitres = new THREE.Mesh(fusion(K.vitres), MAT_VITRE); vitres.renderOrder = 3; caisse.add(vitres);
  // la portière du conducteur, sur sa charnière (à l'avant) ; elle s'ouvre vers l'extérieur (rotation < 0)
  const ch = new THREE.Group(); ch.position.set(K.porte.charniere[0], 0, K.porte.charniere[1]); caisse.add(ch);
  const pt = new THREE.Mesh(fusion(K.porte.geos), MAT); pt.castShadow = true; ch.add(pt);
  if (K.porte.vitres.length) { const pv = new THREE.Mesh(fusion(K.porte.vitres), MAT_VITRE); pv.renderOrder = 3; ch.add(pv); }
  if (o.noms && o.noms.length && o.matNoms) {
    // le nom aux portières : les mêmes rectangles que dans le décor (leurs coordonnées de l'atlas), ramenés dans le repère du
    // camion ; celui du conducteur sur sa portière (il s'ouvre avec elle)
    const M = new THREE.Matrix4().makeRotationY(o.h).setPosition(o.x, 0, o.z).invert(), V = new THREE.Vector3();
    for (const g0 of o.noms) {
      const g = g0.clone().applyMatrix4(M); g.computeBoundingBox(); g.boundingBox.getCenter(V);
      const porte = V.x > 0 && V.z > 2; // (sur la portière du conducteur ; le nom d'une caisse, derrière, reste sur elle)
      if (porte) g.translate(-K.porte.charniere[0], 0, -K.porte.charniere[1]);
      const n = new THREE.Mesh(g, o.matNoms); n.renderOrder = 3; (porte ? ch : caisse).add(n);
    }
  }
  // les roues : simples à l'avant, jumelées à l'arrière (deux par côté : un seul maillage pour les quatre)
  const RC = CAMION_ROUES, { R } = RC;
  if (!ROUES_CAMION) {
    const r = (c, d) => roue(R, 0.27, 16, c, d, '#d9dcdf', 'tole').clone(); // (des copies : main.js les indexe et les compacte ; celles du décor restent telles quelles)
    const jum = c => fusion([deplacer(r(c, false).clone(), c * RC.jumelle, 0, 0), deplacer(r(c, true).clone(), -c * RC.jumelle, 0, 0)]);
    ROUES_CAMION = [jum(1), jum(-1), r(1, true), r(-1, true)];
  }
  const { rouesAr, rouesAv, pivots, essieu } = roues(groupe, ROUES_CAMION, RC.xAr, R, RC.ZAR, RC.xAv, R, RC.ZAV);
  const P = CAMION_POSTE, siege = new THREE.Vector3(P.siege[0], 0, P.siege[1]), zr = K.long[0] - 0.08, zF = 3.62;
  return {
    groupe, caisse, rouesAr, rouesAv, pivots, essieu, volant: null, corps, siege,
    porte: ch, porteOuverte: -1.35, poignee: new THREE.Vector3(0.03, 1.64, 2.45 - P.charniere[1]), // (gestes.js : portiere)
    phares: eclairage({ av: [0.76, 0.9, 3.62], ar: [0.92, 0.86, zr + 0.02] }, caisse, groupe),
    feux: feuxDomaine(caisse, [[0.34, 0.13, 0.01, 0.92, 0.86, K.long[0] - 0.06]], [[0.12, 0.13, 0.01, 0.62, 0.86, K.long[0] - 0.06]]),
    echappement: [-0.98, 3.08, 1.86], // (particules.js : la fumée sort en haut, derrière la cabine)
    dims: {
      rAr: R, rAv: R, yAr: R, yAv: R, emp: RC.ZAV - RC.ZAR, off: [2.3, 0.05, -2.08], r: 1.3, pivot: new THREE.Vector3(0, 0.95, 0.4),
      zAr: RC.ZAR, zAv: RC.ZAV, xAr: RC.xAr, xAv: RC.xAv, assise: P.assise, plancher: P.plancher, emprise: [[-1.22, 1.22, zr, zF]],
    },
    volantCentre: new THREE.Vector3(...P.volant), volantRayon: P.rayon, volantInclinaison: P.inclinaison, plafond: () => P.plafond,
    // la montée (gestes.js : MONTEES.camion) : le flanc, le milieu des marchepieds, leurs dessus, le plancher de la cabine
    montee: { genre: 'camion', x: 1.13, z: 2.62, M1: P.M1, M2: P.M2, F: P.plancher },
  };
}

/* Les silhouettes (Teddy, 28/11/2026 : « coller au maximum à la réalité ») : les cotes des voitures de leur catégorie
   (longueur, empattement, voies, largeur, hauteur, roues de 16 ou 17 pouces, porte-à-faux, garde au sol), le pare-brise
   couché à 30 degrés environ, la ceinture de caisse haute qui monte vers l'arrière, des vitres plus basses que celles des
   voitures d'il y a trente ans. Aucune ne copie un modèle (ni calandre, ni optique, ni silhouette d'une marque) :
   - citadine : 3,96 m, cinq portes et un hayon, 1,74 m de large, 1,49 m de haut, empattement 2,56 m ;
   - berline : 4,5 m, tricorps, la lunette en pente douce jusqu'à un coffre court, 1,79 m, 1,46 m, empattement 2,7 m ;
   - break : 4,56 m, le pavillon prolongé jusqu'au hayon presque droit, la custode vitrée, barres de toit ;
   - utilitaire : 4,22 m, une petite fourgonnette tôlée (les panneaux arrière pleins, deux portes battantes vitrées à
     l'arrière), boucliers et bas de caisse en plastique noir, jantes en tôle, 1,83 m de haut ;
   - suv : 4,39 m, garde au sol haute, roues de 17 pouces, passages de roue et bas de caisse en plastique noir, barres
     de toit, 1,65 m de haut.
   Options : bas (boucliers, bas de caisse et élargisseurs en plastique noir), jante (couleur) et style (roue : 'alu' ou
   'tole'), chrome (un jonc chromé sous les vitres), antenne ('fouet' ou 'aileron'), cargo (pas de banquette : une
   cloison derrière les sièges), barres (de toit). */
const MODELES = {
  // citadine : deux volumes, un capot court et haut, un pare-brise à 37 degrés, un hayon presque droit, des feux hauts
  citadine: {
    zAv: 1.28, zAr: -1.28, ra: 0.355, rr: 0.31, xr: 0.755, wr: 0.63, portes: [0.78, -0.37, -1.04], poignees: [-0.24, -0.94],
    jante: '#c9ced3', style: 'alu5d', antenne: 'fouet', face: { av: 'std', calandre: 'pleine', ar: 'large' }, galbe: [0.05, 0.11],
    zs: [-1.9, -1.86, -1.8, -1.72, ...archeZ(-1.28, 0.355), -0.37, 0.4, ...archeZ(1.28, 0.355), 1.82, 1.94, 2.01, 2.06],
    W: [[-1.9, 0.76], [-1.86, 0.82], [-1.78, 0.855], [-1.4, 0.87], [1.5, 0.87], [1.82, 0.85], [1.94, 0.8], [2.01, 0.74], [2.06, 0.66]],
    yb: [[-1.9, 0.36], [-1.78, 0.25], [-1.65, 0.21], [1.65, 0.21], [1.94, 0.23], [2.06, 0.27]],
    ys: [[-1.9, 0.97], [-1.86, 1.0], [-1.78, 1.01], [-1.0, 1.0], [0.98, 0.98], [1.5, 0.95], [1.82, 0.9], [1.96, 0.83], [2.06, 0.75]],
    yt: [[-1.9, 1.01], [-1.86, 1.05], [-1.8, 1.07], [0.98, 1.04], [1.5, 1.01], [1.82, 0.96], [1.96, 0.89], [2.03, 0.82], [2.06, 0.77]],
    gh: [[-1.84, null, 'lunette'], [-1.6, 1.41, 'plein'], [-1.34, 1.455, 'vitre'], [-0.42, 1.49, 'montant'], [-0.33, 1.49, 'vitre'], [0.36, 1.46, 'pare-brise'], [0.98, null]],
  },
  // berline : trois volumes, un long capot, un pare-brise à 30 degrés, la lunette en pente douce jusqu'à un vrai coffre,
  // une grande calandre à six pans, une bande de feux
  berline: {
    zAv: 1.35, zAr: -1.35, ra: 0.37, rr: 0.325, xr: 0.775, wr: 0.66, portes: [0.9, -0.36, -1.08], poignees: [-0.22, -0.96],
    jante: '#b9bec4', style: 'alu10', chrome: true, antenne: 'aileron', face: { av: 'fin', calandre: 'large', ar: 'bande' },
    zs: [-2.27, -2.22, -2.12, -1.8, ...archeZ(-1.35, 0.37), -0.36, 0.3, ...archeZ(1.35, 0.37), 1.95, 2.1, 2.18, 2.23],
    W: [[-2.27, 0.78], [-2.22, 0.85], [-2.12, 0.885], [-1.8, 0.895], [1.6, 0.895], [1.95, 0.87], [2.1, 0.82], [2.18, 0.76], [2.23, 0.68]],
    yb: [[-2.27, 0.38], [-2.12, 0.27], [-1.8, 0.22], [1.8, 0.22], [2.1, 0.24], [2.23, 0.29]],
    ys: [[-2.27, 0.92], [-2.22, 0.97], [-2.12, 0.99], [-1.55, 1.0], [-1.0, 0.98], [1.0, 0.96], [1.6, 0.93], [1.95, 0.87], [2.1, 0.8], [2.23, 0.72]],
    yt: [[-2.27, 0.96], [-2.22, 1.02], [-2.12, 1.05], [-1.55, 1.06], [1.0, 1.02], [1.6, 0.99], [1.95, 0.93], [2.1, 0.86], [2.18, 0.8], [2.23, 0.74]],
    gh: [[-1.55, null, 'lunette'], [-0.98, 1.39, 'plein'], [-0.8, 1.43, 'vitre'], [-0.4, 1.455, 'montant'], [-0.31, 1.455, 'vitre'], [0.32, 1.43, 'pare-brise'], [1.0, null]],
  },
  // break : le pavillon long jusqu'au hayon presque droit, la custode vitrée, barres de toit, des feux en L
  break: {
    zAv: 1.35, zAr: -1.35, ra: 0.37, rr: 0.325, xr: 0.775, wr: 0.66, portes: [0.9, -0.36, -1.1], poignees: [-0.22, -1.0],
    jante: '#c9ced3', style: 'alu7', chrome: true, antenne: 'aileron', barres: true, face: { av: 'std', calandre: 'lames', ar: 'L' },
    zs: [-2.33, -2.29, -2.2, -1.9, ...archeZ(-1.35, 0.37), -0.36, 0.3, ...archeZ(1.35, 0.37), 1.95, 2.1, 2.18, 2.23],
    W: [[-2.33, 0.8], [-2.29, 0.86], [-2.2, 0.885], [-1.8, 0.895], [1.6, 0.895], [1.95, 0.87], [2.1, 0.82], [2.18, 0.76], [2.23, 0.68]],
    yb: [[-2.33, 0.38], [-2.2, 0.27], [-1.8, 0.22], [1.8, 0.22], [2.1, 0.24], [2.23, 0.29]],
    ys: [[-2.33, 0.96], [-2.29, 1.0], [-2.2, 1.02], [-1.0, 1.0], [1.0, 0.96], [1.6, 0.93], [1.95, 0.88], [2.1, 0.82], [2.23, 0.75]],
    yt: [[-2.33, 1.0], [-2.29, 1.05], [-2.2, 1.08], [1.0, 1.02], [1.6, 0.99], [1.95, 0.94], [2.1, 0.88], [2.18, 0.82], [2.23, 0.77]],
    gh: [[-2.24, null, 'lunette'], [-2.04, 1.43, 'plein'], [-1.9, 1.445, 'vitre'], [-1.18, 1.47, 'montant'], [-1.06, 1.475, 'vitre'],
      [-0.4, 1.485, 'montant'], [-0.31, 1.485, 'vitre'], [0.32, 1.455, 'pare-brise'], [1.0, null]],
  },
  // utilitaire : une petite fourgonnette tôlée, le capot court et plongeant, un grand pare-brise, deux portes battantes
  utilitaire: {
    zAv: 1.36, zAr: -1.36, ra: 0.37, rr: 0.32, xr: 0.78, wr: 0.8, portes: [0.9, -0.37, -1.2], poignees: [-0.25, -0.5],
    jante: '#45484e', style: 'tole', bas: true, antenne: 'fouet', cargo: true, face: { av: 'haut', calandre: 'lames', ar: 'haut' }, bombe: [0, 0.08], galbe: [0.02, 0.09],
    zs: [-2.0, -1.97, -1.95, -1.85, ...archeZ(-1.36, 0.37), -0.37, 0.45, ...archeZ(1.36, 0.37), 1.95, 2.1, 2.18, 2.22],
    W: [[-2.0, 0.86], [-1.97, 0.895], [-1.92, 0.905], [1.7, 0.91], [1.95, 0.89], [2.1, 0.84], [2.18, 0.78], [2.22, 0.7]],
    yb: [[-2.0, 0.4], [-1.92, 0.3], [-1.7, 0.26], [1.75, 0.26], [2.1, 0.28], [2.22, 0.33]],
    ys: [[-2.0, 1.06], [-1.95, 1.08], [-1.0, 1.08], [1.12, 1.06], [1.6, 1.02], [1.95, 0.94], [2.1, 0.87], [2.22, 0.8]],
    yt: [[-2.0, 1.11], [-1.95, 1.14], [1.12, 1.12], [1.6, 1.08], [1.95, 1.0], [2.1, 0.93], [2.18, 0.88], [2.22, 0.84]],
    gh: [[-1.95, null, 'lunette'], [-1.92, 1.8, 'plein'], [-1.89, 1.81, 'plein'], [-0.42, 1.815, 'montant'], [-0.32, 1.815, 'vitre'], [0.36, 1.8, 'pare-brise'], [1.12, null]],
  },
  // suv : la caisse haute, un capot haut, court et presque plat, un nez droit, les feux de jour en trait sous le capot et
  // les phares dans le bouclier, une calandre en deux parties, des élargisseurs noirs
  suv: {
    zAv: 1.33, zAr: -1.33, ra: 0.405, rr: 0.345, xr: 0.79, wr: 0.7, portes: [0.88, -0.38, -1.14], poignees: [-0.24, -1.04],
    jante: '#4a4d52', style: 'alu', bas: true, antenne: 'aileron', barres: true, face: { av: 'double', calandre: 'deux', ar: 'haut' }, galbe: [0.05, 0.08],
    zs: [-2.17, -2.12, -2.03, -1.94, ...archeZ(-1.33, 0.405), -0.38, 0.3, ...archeZ(1.33, 0.405), 1.95, 2.1, 2.18, 2.22],
    W: [[-2.17, 0.8], [-2.12, 0.87], [-2.03, 0.9], [-1.75, 0.91], [1.65, 0.91], [1.95, 0.89], [2.1, 0.84], [2.18, 0.77], [2.22, 0.7]],
    yb: [[-2.17, 0.46], [-2.03, 0.36], [-1.75, 0.32], [1.75, 0.32], [2.1, 0.34], [2.22, 0.4]],
    ys: [[-2.17, 1.06], [-2.12, 1.1], [-1.94, 1.14], [-1.0, 1.13], [1.0, 1.14], [1.6, 1.12], [1.95, 1.07], [2.1, 1.0], [2.22, 0.93]],
    yt: [[-2.17, 1.1], [-2.12, 1.16], [-1.94, 1.2], [1.0, 1.2], [1.6, 1.18], [1.95, 1.13], [2.1, 1.06], [2.18, 1.0], [2.22, 0.95]],
    gh: [[-1.98, null, 'lunette'], [-1.74, 1.58, 'plein'], [-1.5, 1.61, 'vitre'], [-1.2, 1.625, 'montant'], [-1.12, 1.625, 'vitre'],
      [-0.42, 1.635, 'montant'], [-0.33, 1.635, 'vitre'], [0.42, 1.62, 'pare-brise'], [1.0, null]],
  },
  /* Les silhouettes de plus (24/12/2026) : un monospace compact (4,40 m, le seul dont le capot court file dans l'axe d'un
     grand pare-brise avancé, le pavillon haut, 1,65 m), un pick-up à cabine simple (4,56 m : une vraie cabine, toit et
     montants peints, la benne creuse entre ses ridelles, son hayon, garde au sol haute, calandre droite à barres), une
     vieille populaire (3,60 m : anguleuse, de grandes vitres droites, des pare-chocs noirs en lame, des phares ronds
     saillants, des enjoliveurs), une ancienne de collection (4,20 m : les ailes en ponton, la poupe ronde, le pavillon
     haut et bombé, pare-chocs chromés, phares et feux ronds saillants ; rare : jamais tirée au sort, on la pose). Aucune
     ne copie un modèle. */
  monospace: {
    zAv: 1.35, zAr: -1.35, ra: 0.37, rr: 0.32, xr: 0.775, wr: 0.72, portes: [0.95, -0.3, -1.16], poignees: [-0.16, -1.06],
    jante: '#c4c8cd', style: 'alu7', antenne: 'aileron', face: { av: 'haut', calandre: 'pleine', ar: 'haut' }, bombe: [0.03, 0.11], leve: 0.1, galbe: [0.04, 0.12],
    zs: [-2.2, -2.16, -2.08, -1.95, ...archeZ(-1.35, 0.37), -0.3, 0.3, ...archeZ(1.35, 0.37), 1.92, 2.06, 2.15, 2.2],
    W: [[-2.2, 0.8], [-2.16, 0.86], [-2.08, 0.89], [-1.8, 0.9], [1.6, 0.9], [1.92, 0.875], [2.06, 0.82], [2.15, 0.75], [2.2, 0.67]],
    yb: [[-2.2, 0.4], [-2.08, 0.29], [-1.8, 0.24], [1.8, 0.24], [2.06, 0.26], [2.2, 0.31]],
    ys: [[-2.2, 1.05], [-2.16, 1.08], [-2.0, 1.1], [-1.0, 1.07], [0.6, 1.02], [1.25, 0.99], [1.7, 0.92], [2.06, 0.84], [2.2, 0.76]],
    yt: [[-2.2, 1.09], [-2.16, 1.13], [-2.0, 1.16], [0.6, 1.08], [1.25, 1.05], [1.7, 0.98], [2.06, 0.9], [2.15, 0.84], [2.2, 0.79]],
    gh: [[-2.0, null, 'lunette'], [-1.84, 1.58, 'plein'], [-1.68, 1.615, 'vitre'], [-1.22, 1.635, 'montant'], [-1.12, 1.635, 'vitre'],
      [-0.34, 1.645, 'montant'], [-0.25, 1.645, 'vitre'], [0.34, 1.615, 'pare-brise'], [1.25, null]],
  },
  pickup: {
    zAv: 1.42, zAr: -1.4, ra: 0.42, rr: 0.36, xr: 0.78, wr: 0.72, portes: [0.9, -0.32], poignees: [-0.2],
    jante: '#3a3d42', style: 'alu', bas: true, antenne: 'fouet', face: { av: 'carre', calandre: 'barres', ar: 'haut' }, bombe: [0, 0.07], places2: true, benne: -0.5, leve: 0.2, galbe: [0.02, 0.06],
    zs: [-2.33, -2.3, -2.26, -2.0, ...archeZ(-1.4, 0.42), -0.52, -0.5, -0.32, 0.3, ...archeZ(1.42, 0.42), 1.96, 2.1, 2.18, 2.23],
    W: [[-2.33, 0.84], [-2.3, 0.885], [-2.2, 0.895], [1.7, 0.895], [1.96, 0.88], [2.1, 0.83], [2.18, 0.77], [2.23, 0.69]],
    yb: [[-2.33, 0.5], [-2.2, 0.42], [-1.8, 0.38], [1.8, 0.38], [2.1, 0.4], [2.23, 0.46]],
    ys: [[-2.33, 1.12], [-2.26, 1.13], [-0.5, 1.13], [1.0, 1.14], [1.7, 1.12], [1.96, 1.08], [2.1, 1.02], [2.23, 0.95]],
    yt: [[-2.33, 1.16], [-2.26, 1.18], [-0.5, 1.18], [1.0, 1.2], [1.7, 1.18], [1.96, 1.14], [2.1, 1.08], [2.18, 1.03], [2.23, 0.98]],
    gh: [[-0.5, null, 'lunette'], [-0.47, 1.71, 'plein'], [-0.22, 1.725, 'vitre'], [0.4, 1.72, 'pare-brise'], [1.0, null]],
  },
  populaire: {
    zAv: 1.22, zAr: -1.16, ra: 0.33, rr: 0.285, xr: 0.68, wr: 0.61, portes: [0.62, -0.3], poignees: [-0.2],
    jante: '#c4c8cd', style: 'enjo', antenne: 'fouet', face: { av: 'rond', calandre: 'lames', ar: 'haut' }, bombe: [0.02, 0.05], pc: true, montant: true, galbe: [0.03, 0.05], creux: 0.012,
    zs: [-1.75, -1.72, -1.66, -1.56, ...archeZ(-1.16, 0.33), -0.3, 0.3, ...archeZ(1.22, 0.33), 1.66, 1.77, 1.82, 1.85],
    W: [[-1.75, 0.72], [-1.72, 0.765], [-1.66, 0.78], [1.5, 0.78], [1.66, 0.77], [1.77, 0.74], [1.82, 0.7], [1.85, 0.64]],
    yb: [[-1.75, 0.34], [-1.66, 0.27], [-1.5, 0.24], [1.6, 0.24], [1.77, 0.26], [1.85, 0.3]],
    ys: [[-1.75, 0.9], [-1.72, 0.92], [-1.6, 0.93], [0.84, 0.9], [1.5, 0.88], [1.77, 0.85], [1.85, 0.82]],
    yt: [[-1.75, 0.93], [-1.72, 0.96], [-1.6, 0.98], [0.84, 0.955], [1.5, 0.935], [1.77, 0.9], [1.82, 0.88], [1.85, 0.85]],
    gh: [[-1.6, null, 'lunette'], [-1.36, 1.36, 'vitre'], [-0.34, 1.4, 'montant'], [-0.26, 1.4, 'vitre'], [0.3, 1.39, 'pare-brise'], [0.84, null]],
  },
  ancienne: {
    rare: true, zAv: 1.3, zAr: -1.25, ra: 0.37, rr: 0.32, xr: 0.7, wr: 0.6, portes: [0.5, -0.3, -1.0], poignees: [-0.2, -0.9],
    jante: '#e8e2d2', style: 'enjo', antenne: 'fouet', face: { av: 'rond', calandre: 'lames', ar: 'rond' }, bombe: [0.07, 0.06], pc: 'chrome', chrome: true, toit: '#e6dfcc', montant: true, galbe: [0.1, 0.09], creux: 0.05,
    zs: [-2.1, -2.06, -1.98, -1.8, ...archeZ(-1.25, 0.37), -0.3, 0.2, 0.72, ...archeZ(1.3, 0.37), 1.85, 1.98, 2.06, 2.1],
    W: [[-2.1, 0.55], [-2.06, 0.66], [-1.98, 0.74], [-1.8, 0.79], [-1.3, 0.81], [1.3, 0.81], [1.7, 0.79], [1.85, 0.76], [1.98, 0.71], [2.06, 0.63], [2.1, 0.54]],
    yb: [[-2.1, 0.42], [-1.98, 0.32], [-1.7, 0.27], [1.7, 0.27], [1.98, 0.3], [2.1, 0.38]],
    ys: [[-2.1, 0.74], [-2.06, 0.8], [-1.98, 0.85], [-1.7, 0.92], [-1.0, 0.97], [0.72, 0.98], [1.4, 0.95], [1.85, 0.88], [2.06, 0.8], [2.1, 0.75]],
    yt: [[-2.1, 0.77], [-2.06, 0.85], [-1.98, 0.91], [-1.7, 0.99], [-1.0, 1.04], [0.72, 1.05], [1.4, 1.03], [1.85, 0.96], [2.06, 0.87], [2.1, 0.81]],
    gh: [[-1.5, null, 'lunette'], [-0.98, 1.44, 'plein'], [-0.8, 1.48, 'vitre'], [-0.36, 1.5, 'montant'], [-0.28, 1.5, 'vitre'], [0.16, 1.48, 'pare-brise'], [0.72, null]],
  },
  /* Les deux électriques (Teddy, 26/12/2026 : « des voitures electriques (certaines, pas toutes) »), inventées, d'aucune
     marque : la puce, une citadine de 3,46 m, haute, presque monovolume, trois portes, le toit noir ; la brise, un SUV au
     pavillon fuyant de 4,26 m. elec : pas de calandre (calandre 'aucune' : une fine barre lumineuse d'un phare à l'autre, la
     même en rouge derrière), pas de pot, des roues pleines ('plein'), un liseré vert d'eau au bas des flancs, la trappe de
     charge sur l'aile avant (PRISE_E : bornes.js y accroche le câble), une pastille verte au pare-brise. Jamais tirées
     d'après une couleur (NOMS) : electrique() dit lesquelles, d'après leur place. */
  puce: {
    elec: true, zAv: 1.16, zAr: -1.14, ra: 0.335, rr: 0.3, xr: 0.72, wr: 0.61, portes: [0.74, -0.42], poignees: [-0.3],
    jante: '#dfe3e6', style: 'plein', toit: '#17181b', face: { av: 'fin', calandre: 'aucune', ar: 'bande' }, bombe: [0.04, 0.1], galbe: [0.06, 0.13],
    zs: [-1.72, -1.69, -1.62, -1.55, ...archeZ(-1.14, 0.335), -0.42, 0.3, ...archeZ(1.16, 0.335), 1.56, 1.66, 1.71, 1.74],
    W: [[-1.72, 0.74], [-1.69, 0.79], [-1.62, 0.815], [-1.3, 0.83], [1.3, 0.83], [1.56, 0.815], [1.66, 0.77], [1.71, 0.72], [1.74, 0.65]],
    yb: [[-1.72, 0.36], [-1.62, 0.27], [-1.45, 0.23], [1.45, 0.23], [1.66, 0.25], [1.74, 0.29]],
    ys: [[-1.72, 0.98], [-1.69, 1.01], [-1.6, 1.03], [-0.8, 1.0], [1.0, 0.97], [1.35, 0.94], [1.56, 0.89], [1.68, 0.83], [1.74, 0.76]],
    yt: [[-1.72, 1.02], [-1.69, 1.06], [-1.6, 1.09], [1.0, 1.03], [1.35, 1.0], [1.56, 0.95], [1.68, 0.88], [1.71, 0.84], [1.74, 0.79]],
    gh: [[-1.64, null, 'lunette'], [-1.46, 1.46, 'plein'], [-1.26, 1.5, 'vitre'], [-0.47, 1.535, 'montant'], [-0.38, 1.535, 'vitre'], [0.36, 1.505, 'pare-brise'], [1.02, null]],
  },
  brise: {
    elec: true, zAv: 1.36, zAr: -1.34, ra: 0.4, rr: 0.35, xr: 0.785, wr: 0.67, portes: [0.9, -0.38, -1.12], poignees: [-0.24, -1.0],
    jante: '#cfd4d8', style: 'plein', bas: true, antenne: 'aileron', face: { av: 'double', calandre: 'aucune', ar: 'bande' }, galbe: [0.05, 0.1],
    zs: [-2.12, -2.07, -1.98, -1.88, ...archeZ(-1.34, 0.4), -0.38, 0.3, ...archeZ(1.36, 0.4), 1.9, 2.03, 2.1, 2.14],
    W: [[-2.12, 0.79], [-2.07, 0.86], [-1.98, 0.89], [-1.7, 0.9], [1.65, 0.9], [1.9, 0.88], [2.03, 0.83], [2.1, 0.76], [2.14, 0.69]],
    yb: [[-2.12, 0.42], [-1.98, 0.33], [-1.75, 0.28], [1.78, 0.28], [2.03, 0.3], [2.14, 0.35]],
    ys: [[-2.12, 1.02], [-2.07, 1.06], [-1.92, 1.09], [-1.0, 1.07], [1.08, 1.05], [1.6, 1.02], [1.9, 0.96], [2.03, 0.9], [2.14, 0.83]],
    yt: [[-2.12, 1.06], [-2.07, 1.12], [-1.92, 1.15], [1.08, 1.11], [1.6, 1.08], [1.9, 1.02], [2.03, 0.95], [2.1, 0.9], [2.14, 0.86]],
    gh: [[-1.86, null, 'lunette'], [-1.2, 1.5, 'plein'], [-1.0, 1.54, 'vitre'], [-0.44, 1.57, 'montant'], [-0.35, 1.57, 'vitre'], [0.4, 1.545, 'pare-brise'], [1.08, null]],
  },
  /* La Vrille (Teddy, 01/12/2026 : « tu vas aussi cacher une bagnole de sport ultra bien configurée quelque part. héhé. ») :
     un coupé deux places inventé, d'aucune marque, qui ne copie aucun modèle (son nom : la vrille de la vigne, et la vrille
     d'un avion qui part en tournant). Moteur avant en retrait, propulsion : un long capot, l'habitacle reculé, un pavillon
     fuyant jusqu'à une poupe courte relevée en becquet (ducktail). 4,40 m, 1,95 m de large, 1,22 m de haut, empattement
     2,57 m, voies larges (1,67 m), garde au sol de 12 cm, roues de 19 pouces (pneus arrière plus larges). Peint d'un jaune
     franc (jaune Chenin), toit et montants noirs ; bas de caisse noirs ; ses détails à part (voiture, plus bas : optiques
     fines en amande sur les ailes, lame avant, grande prise d'air et ses deux écopes, ouïes d'aile et de capot, poupe et
     son becquet, barre de feux d'un bout à l'autre, diffuseur et deux sorties d'échappement, sièges baquets, étriers
     rouges). sport : ce qui la distingue dans voiture, voitureConduite et posteVoiture ; poste : son poste de conduite,
     bas (posteVoiture) ; yPoignee : la hauteur de la poignée de sa portière. Elle n'est jamais tirée au sort (NOMS). */
  sport: {
    sport: true, zAv: 1.32, zAr: -1.25, ra: 0.38, rr: 0.335, xr: 0.835, wr: 0.56, portes: [0.4, -0.8], poignees: [-0.62],
    jante: '#2c2e33', style: 'sport', bas: true, toit: '#141518', retro: '#141518', yPoignee: 0.72,
    poste: { x: 0.38, z: -0.3, assise: 0.28, plancher: 0.16, volant: [0.38, 0.66, 0.14], rayon: 0.175 },
    phares: { av: [0.64, 0.68, 2.06], ar: [0.686, 0.757, -2.214], halo: 0.13 }, // (la nuit : eclairage)
    zs: [-2.2, -2.17, -2.1, -1.95, ...archeZ(-1.25, 0.38), -0.8, -0.2, 0.4, ...archeZ(1.32, 0.38), 1.95, 2.08, 2.16, 2.2],
    W: [[-2.2, 0.8], [-2.17, 0.88], [-2.1, 0.94], [-1.9, 0.975], [-1.25, 0.985], [-0.85, 0.965], [-0.3, 0.945], [0.5, 0.95], [1.3, 0.97], [1.8, 0.945], [2.0, 0.9], [2.12, 0.84], [2.2, 0.74]],
    yb: [[-2.2, 0.34], [-2.12, 0.22], [-1.95, 0.14], [1.9, 0.12], [2.1, 0.11], [2.2, 0.15]],
    ys: [[-2.2, 0.84], [-2.17, 0.89], [-2.1, 0.905], [-1.9, 0.88], [-1.3, 0.85], [-0.8, 0.82], [0.0, 0.79], [0.62, 0.76], [1.2, 0.71], [1.7, 0.66], [2.0, 0.61], [2.12, 0.56], [2.2, 0.49]],
    yt: [[-2.2, 0.87], [-2.17, 0.93], [-2.1, 0.955], [-2.02, 0.95], [-1.9, 0.93], [-1.3, 0.9], [0.62, 0.81], [1.0, 0.79], [1.5, 0.74], [1.9, 0.67], [2.1, 0.61], [2.2, 0.53]],
    gh: [[-1.95, null, 'lunette'], [-0.98, 1.16, 'plein'], [-0.84, 1.185, 'vitre'], [-0.14, 1.195, 'pare-brise'], [0.62, null]],
  },
};
// d'après la couleur : des citadines et des SUV surtout, comme sur les routes de France aujourd'hui (la fourgonnette : le
// blanc des voitures de la palette, comme les vrais utilitaires)
for (const [nom, M] of Object.entries(MODELES)) if (M.elec) M.nomE = nom;
const NOMS = ['citadine', 'suv', 'berline', 'break', 'citadine', 'utilitaire', 'suv'];
// Les peintures : la palette des autres modules (main.js, monde.js, village.js, portes.js) donnée en teintes de jeu, rendue
// en vraies teintes de carrosserie (des rouges profonds, des bleus sombres, des gris, des blancs un peu cassés) ; une
// couleur inconnue reste telle quelle. La couleur demandée reste le nom de la voiture (userData.couleur : sa jumelle).
const PEINTURES = {
  '#d64541': '#a8262b', '#f2efe6': '#ecebe6', '#3867a8': '#27466e', '#6c8f4e': '#4b5f45', '#8a3a32': '#6e2228',
  '#2f4a6b': '#22344d', '#e9e6de': '#e4e4e0', '#c9cdd2': '#a9adb2', '#1f2a3a': '#1b1e24', '#d8cfa6': '#b9b3a2',
  '#5c6f8a': '#56606c', '#3b3f46': '#34373c', '#2f4a3a': '#2c3a33', '#3c5a8a': '#2b4466',
};
const peinture = c => PEINTURES[String(c).toLowerCase()] || c;
// Le modèle d'une couleur (v : le nombre de la couleur) : un mélange (des couleurs voisines, des modèles différents) donne
// l'une des silhouettes de NOMS ; d'autres bits du mélange en font parfois sa variante, de même encombrement ou plus petite
// (VARIANTES : une citadine sur quatre est une vieille populaire, trois SUV sur huit un monospace, trois breaks sur huit
// un pick-up) : les places de stationnement prévues pour l'une vont à l'autre. Une couleur réservée (SPECIALES) : l'ancienne.
const VARIANTES = { citadine: ['populaire', 2], suv: ['monospace', 3], break: ['pickup', 3] };
const SPECIALES = { 0x7a2230: 'ancienne' };
function modeleDe(v) {
  if (SPECIALES[v]) return SPECIALES[v];
  const h = Math.imul(v, 3266489917) >>> 0, nom = NOMS[(h >>> 15) % NOMS.length], V = VARIANTES[nom];
  return V && ((h >>> 5) & 7) < V[1] ? V[0] : nom;
}
/* Les électriques (MODELES.puce, brise) : environ une voiture sur quatre. electrique(x, z, couleur) : la voiture de cette
   couleur, garée là, en est-elle une ? Rend [sa couleur, son modèle], ou null. D'après la place seulement (toujours pareil,
   aucun tirage au sort) ; jamais plus grande que celle qu'elle remplace : la puce pour une citadine, la brise pour une
   familiale ; une fourgonnette, un pick-up, une vieille populaire restent ce qu'elles sont. Trois couleurs par modèle
   (chaque couleur est une géométrie). */
export const COULEURS_E = { puce: ['#8fc1ba', '#efeee8', '#d9b44a'], brise: ['#4f727c', '#e2e6e7', '#31424f'] };
const EN_ELEC = { citadine: 'puce', suv: 'brise', berline: 'brise', break: 'brise', monospace: 'brise' };
export const modeleElec = nom => !!(MODELES[nom] && MODELES[nom].elec);
export function electrique(x, z, couleur, part = 0.36) {
  const nom = EN_ELEC[modeleDe(parseInt(String(couleur).replace('#', ''), 16) || 0)];
  if (!nom) return null;
  let h = Math.imul(Math.round(x * 10) ^ 0x2f6b, 374761393) + Math.imul(Math.round(z * 10), 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177); h = (h ^ (h >>> 16)) >>> 0;
  return h % 1000 < part * 1000 ? [COULEURS_E[nom][(h >>> 12) % 3], nom] : null;
}
// où se branche une électrique : la trappe, sur l'aile avant gauche (+x), dans le repère de la voiture
export function priseElec(nom) { const M = MODELES[nom]; return [courbe(M.W)(M.zAv - M.ra - 0.1) - 0.014, courbe(M.ys)(M.zAv - M.ra - 0.1) - 0.2, M.zAv - M.ra - 0.1]; }
/* La roue d'une voiture, de près (fin) : le pneu (la bande, ses épaules, le flanc bombé, le bourrelet), le rebord et le
   creux de la jante, le disque de frein derrière les branches, et la face selon le dessin (style) :
   'alu' cinq branches larges, 'alu7' sept branches, 'alu10' dix branches fines, 'alu5d' cinq branches doubles, 'tole' la
   jante d'acier ajourée et ses écrous, 'enjo' l'enjoliveur plein à fentes, 'plein' le disque lisse des électriques. De loin : le pneu et un disque. Centre à
   l'origine, axe x, face du côté cote. Géométries dépliées, gardées (à copier). La Vrille garde les siennes (roue). */
const ROUES_AUTO = new Map(), LISERE_E = '#58b8a4';
function roueAuto(r, l, cote, jante, style, fin) {
  const cle = [r, l, cote, jante, style, fin].join();
  let g = ROUES_AUTO.get(cle);
  if (g) return g;
  const at = new Atelier(), h = l / 2, n = fin ? 20 : 10, PNEU = '#1b1b1f', FLANC = '#242428', M = T.carrosserie;
  const rj = r * 0.66, rs = r * 0.955, rb = r * 0.86, hs = h * 0.76, xj = h * 0.84, xf = h * 0.42, xd = xf - 0.05, sombre = assombrir(jante, 0.55);
  const P = (x, rr, a) => [x * cote, Math.cos(a) * rr, Math.sin(a) * rr], X = [cote, 0, 0];
  // un anneau entre deux cercles (x, rayon) ; vers : 1 dehors (radial), 0 la face, -1 vers l'axe
  const anneau = (x0, r0, x1, r1, col, ty, vers = 0, m = n, sauf) => {
    for (let i = 0; i < m; i++) {
      if (sauf && sauf(i)) continue;
      const a0 = i / m * TAU, a1 = (i + 1) / m * TAU, am = (a0 + a1) / 2;
      at.quad(P(x0, r0, a0), P(x1, r1, a0), P(x1, r1, a1), P(x0, r0, a1), col, ty, vers ? [cote * 0.3, vers * Math.cos(am), vers * Math.sin(am)] : X);
    }
  };
  const disque = (x, rr, col, ty, m = n, sx = cote) => at.poly(Array.from({ length: m }, (_, i) => P(x, rr, i / m * TAU)), col, ty, [sx, 0, 0]);
  anneau(-hs, r, hs, r, PNEU, 0, 1);
  if (!fin) {
    anneau(hs, r, xj, rj * 1.04, FLANC, 0, 1);
    disque(xj, rj * 1.04, style === 'tole' || style === 'plein' ? assombrir(jante, 0.86) : assombrir(jante, 0.72), M);
    ROUES_AUTO.set(cle, g = fusion(at.geos()));
    return g;
  }
  anneau(hs, r, h, rs, PNEU, 0, 1); anneau(-hs, r, -h, rs, PNEU, 0, 1);
  anneau(h, rs, h * 1.05, rb, FLANC, 0, 1); anneau(h * 1.05, rb, xj, rj * 1.05, FLANC, 0);
  disque(-h, rs, '#151517', 0, n, -cote); // (le dos de la roue : on ne voit pas au travers)
  anneau(xj, rj * 1.05, xj + 0.004, rj, jante, M); anneau(xj + 0.004, rj, xd, rj * 0.93, sombre, M, -1);
  // une branche : du moyeu (demi-angle w0) au bord (w1), ses deux joues jusqu'au disque
  const branche = (a, w0, w1, r0 = rj * 0.2, r1 = rj * 0.94, col = jante) => {
    const A = P(xf + 0.016, r0, a - w0), B2 = P(xf + 0.016, r0, a + w0), C2 = P(xf, r1, a + w1), D = P(xf, r1, a - w1);
    at.quad(A, B2, C2, D, col, M, X);
    const d = x => [x[0] - 0.03 * cote, x[1], x[2]];
    at.quad(A, D, d(D), d(A), sombre, M, [0, Math.sin(a), -Math.cos(a)]); at.quad(B2, C2, d(C2), d(B2), sombre, M, [0, -Math.sin(a), Math.cos(a)]);
  };
  if (style === 'plein') {
    // (un disque lisse, bombé, cinq fentes fines près du bord, un filet vert d'eau, un moyeu sombre)
    anneau(xd, rj * 0.93, xf + 0.004, rj * 0.88, jante, M); anneau(xf + 0.004, rj * 0.88, xf + 0.012, rj * 0.74, jante, M, 0, 20, i => i % 4 === 0);
    anneau(xf + 0.004, rj * 0.88, xf + 0.008, rj * 0.74, '#17181b', 0, 0, 20, i => i % 4 !== 0);
    anneau(xf + 0.012, rj * 0.74, xf + 0.016, rj * 0.69, LISERE_E, M); anneau(xf + 0.016, rj * 0.69, xf + 0.028, rj * 0.2, jante, M); disque(xf + 0.028, rj * 0.2, '#2c2f34', M, 10);
  } else if (style === 'tole' || style === 'enjo') {
    const tole = style === 'tole', c0 = tole ? jante : '#c4c8cd';
    // le voile embouti (ou l'enjoliveur bombé), ses ouvertures (une facette sur deux d'un tour), le moyeu, les écrous
    anneau(xd, rj * 0.93, xf, rj * 0.8, c0, tole ? 0 : M);
    anneau(xf, rj * 0.8, xf + 0.012, rj * 0.56, c0, tole ? 0 : M, 0, 16, tole ? i => i % 2 === 1 : i => i % 4 === 3);
    anneau(xf, rj * 0.8, xf + 0.012, rj * 0.56, '#17181b', 0, 0, 16, tole ? i => i % 2 === 0 : i => i % 4 !== 3);
    anneau(xf + 0.012, rj * 0.56, xf + (tole ? 0.03 : 0.022), rj * 0.26, c0, tole ? 0 : M);
    disque(xf + (tole ? 0.03 : 0.026), rj * 0.26, tole ? assombrir(jante, 0.8) : '#aeb3b9', M, 10);
    if (tole) for (let i = 0; i < 4; i++) { const a = (i + 0.5) / 4 * TAU; at.poly([0, 1, 2, 3].map(k => P(xf + 0.034, 0.013, k / 4 * TAU)).map(q => [q[0], q[1] + Math.cos(a) * rj * 0.16, q[2] + Math.sin(a) * rj * 0.16]), '#8d9298', M, X); }
  } else {
    // le disque de frein et son bol, dans l'ombre des branches ; l'étrier ne se voit pas (il tournerait avec la roue)
    anneau(xd, rj * 0.93, xd, rj * 0.8, '#151618', 0); anneau(xd, rj * 0.8, xd, rj * 0.36, '#74787e', M); disque(xd + 0.004, rj * 0.36, '#2a2c30', 0, 10);
    const ns = style === 'alu10' ? 10 : style === 'alu7' ? 7 : 5;
    for (let k = 0; k < ns; k++) {
      const a = k / ns * TAU + 0.3;
      if (style === 'alu5d') { branche(a - 0.17, 0.09, 0.07); branche(a + 0.17, 0.09, 0.07); }
      else if (style === 'alu10') branche(a, 0.14, 0.085);
      else if (style === 'alu7') branche(a, 0.2, 0.13);
      else branche(a, 0.34, 0.2);
    }
    anneau(xf + 0.016, rj * 0.27, xf + 0.02, rj * 0.12, jante, M, 0, 10); disque(xf + 0.022, rj * 0.12, '#3a3d42', M, 10);
  }
  ROUES_AUTO.set(cle, g = fusion(at.geos()));
  return g;
}
// la roue d'une voiture d'après son modèle (une copie, dépliée) ; fin : de près. La Vrille : ses roues à dix branches
// (roue, 30 pans), des pneus de 245 à l'avant et de 285 à l'arrière (arriere)
const roueVoiture = (M, cote, dedans = false, arriere = false, fin = true, jante = M.jante) => M.sport ? roue(M.rr, arriere ? 0.285 : 0.245, fin ? 30 : 10, cote, dedans, M.jante, M.style)
  : roueAuto(M.rr, M.rr > 0.33 ? 0.225 : 0.205, cote, jante, M.style, fin);
// Ce qui change d'une voiture à l'autre d'un même modèle, d'après sa couleur (v : son nombre ; toujours pareil pour une
// même couleur : la jumelle qu'on conduit est la même voiture) : des jantes alu peintes en gris anthracite (une sur
// quatre), une boule d'attelage (une sur quatre), un coffre de toit sur ses barres (un break, un SUV, un monospace sur
// trois), le disque « A » d'un jeune conducteur sur la lunette (une sur huit)
function options(M, v) {
  const h = Math.imul(v ^ 0x5bd1e995, 2654435761) >>> 0, alu = String(M.style).startsWith('alu');
  return {
    jante: alu && !M.sport && (h >>> 3) % 4 === 0 ? '#3a3d42' : M.jante,
    attelage: !M.sport && !M.rare && !M.elec && (h >>> 7) % 4 === 0,
    coffre: (M.barres || M.leve === 0.1) && (h >>> 11) % 3 === 0,
    disqueA: !M.sport && !M.rare && !M.cargo && M.benne == null && (h >>> 15) % 8 === 0,
  };
}
// ses étriers (les deux d'un essieu, autour de son axe : x = ±xr)
const etriersVoiture = (M, arriere) => fusion([1, -1].map(c => deplacer(etrier(M.rr, arriere ? 0.285 : 0.245, c).clone(), c * M.xr, 0, 0)));

// La portière du conducteur d'une voiture (côté +x) : entre le joint du milieu et le joint avant (sans le montant du
// pare-brise ni le rétroviseur), du bas de caisse au haut de la vitre. test : une facette en fait-elle partie ? (son
// centre : du côté extérieur, dans ces bornes). z1 : sa charnière, à l'avant ; x : le flanc.
function porteVoiture(M) {
  const zPB = M.gh[M.gh.length - 1][0], z0 = M.portes[1] + 0.01, z1 = Math.min(M.portes[0], zPB - 0.22), yb = lin(M.yb);
  const W = lin(M.W), haut = Math.max(...M.gh.filter(g => g[1] != null).map(g => g[1])) - 0.06;
  return { z0, z1, x: W(z1), test: (x, y, z) => x > 0.6 && z > z0 && z < z1 && y > yb(z) + 0.05 && y < haut };
}
// Le poste de conduite d'une voiture (son repère : avant vers +z, +x à gauche, le côté du conducteur) : où se tient le
// personnage assis (siege), dessus du siège (assise), plancher, volant (centre, rayon ; jante verticale, comme au tracteur) ;
// plafond(z) : la hauteur que la tête ne doit pas dépasser (sous le ciel de toit ; le long du pare-brise et de la lunette,
// sous la vitre), d'après la coque vitrée (stations gh)
function posteVoiture(M) {
  const zPB = M.gh[M.gh.length - 1][0], zs = zPB - 0.98, ys = lin(M.ys), gh = M.gh;
  const haut = i => (gh[i][1] ?? ys(gh[i][0]) + 0.05) - 0.06;
  const plafond = z => {
    if (z <= gh[0][0]) return haut(0);
    for (let i = 1; i < gh.length; i++) if (z <= gh[i][0]) return haut(i - 1) + (haut(i) - haut(i - 1)) * (z - gh[i - 1][0]) / (gh[i][0] - gh[i - 1][0]);
    return haut(gh.length - 1);
  };
  // la Vrille : le sien, plus bas (le siège à 28 cm du sol, le plancher à 16, le volant plus bas et plus loin)
  const S = M.poste;
  if (S) return { siege: new THREE.Vector3(S.x, 0, S.z), assise: S.assise, plancher: S.plancher, volant: new THREE.Vector3(...S.volant), rayon: S.rayon, plafond };
  const dy = M.leve || 0; // (un poste plus haut : le pick-up, le monospace)
  return { siege: new THREE.Vector3(0.37, 0, zs + 0.1), assise: 0.5 + dy, plancher: 0.36 + dy, volant: new THREE.Vector3(0.37, 0.88 + dy, zPB - 0.5), rayon: 0.17, plafond };
}

/* Une voiture qu'on conduit (empruntée, ou volée en mode WTF) : la même carrosserie que celle qui roulait ou attendait,
   avec l'interface du tracteur et du van (vehicules.js : quatre roues, deux pivots de direction, une caisse sur ressorts ;
   gestes.js : la montée par la portière du conducteur). Pas de plateau : elle ne porte pas de cartons. */
const ROUES_CONDUITE = new Map();
export function voitureConduite(couleur, nom) {
  const M = MODELES[nom], corps = voiture(couleur, nom, true, true), ph = corps.userData.phares;
  for (const e of corps.userData.essieux) corps.remove(e); // ses roues tournent et braquent à part
  const groupe = new THREE.Group(), caisse = new THREE.Group();
  groupe.add(caisse); caisse.add(corps);
  // (ses roues : des copies, compactées une fois par modèle ; celles des voitures garées restent telles quelles, une voiture
  // garée fabriquée plus tard, laissée par le joueur, les fusionne à sa caisse : main.js, laisser)
  // (la Vrille : des roues arrière plus larges [rG, rD, rG2, rD2] ; ses étriers, qui ne tournent pas : sur le châssis à
  // l'arrière, sur chaque pivot de direction à l'avant ; trois maillages de plus, sans ombre)
  const jante = options(M, parseInt(String(couleur).replace('#', ''), 16) || 0).jante;
  let rr = ROUES_CONDUITE.get(nom + jante);
  if (!rr) ROUES_CONDUITE.set(nom + jante, rr = M.sport ? [1, -1, 1, -1].map((c, i) => lisser(roueVoiture(M, c, false, i < 2).clone())) : [lisser(roueVoiture(M, 1, false, false, true, jante).clone()), lisser(roueVoiture(M, -1, false, false, true, jante).clone())]);
  const [rG, rD, rG2 = rG, rD2 = rD] = rr;
  const { rouesAr, rouesAv, pivots, essieu } = roues(groupe, [rG, rD, rG2, rD2], M.xr, M.rr, M.zAr, M.xr, M.rr, M.zAv, M.xr, MAT_LISSE);
  if (M.sport) {
    const E = ETRIERS_CONDUITE.ar || (ETRIERS_CONDUITE.ar = compacter(etriersVoiture(M, true)));
    const ar = new THREE.Mesh(E, MAT); ar.position.set(0, M.rr, M.zAr); groupe.add(fixe(ar));
    pivots.forEach((pv, i) => {
      const c = i ? -1 : 1, k = 'av' + c, g = ETRIERS_CONDUITE[k] || (ETRIERS_CONDUITE[k] = compacter(etrier(M.rr, 0.245, c).clone()));
      pv.add(fixe(new THREE.Mesh(g, MAT)));
    });
  }
  const P = posteVoiture(M), zF = M.zs[M.zs.length - 1], zR = M.zs[0], L = Math.max(zF, -zR), W = Math.max(...M.W.map(w => w[1])), s = P.siege;
  return {
    groupe, caisse, rouesAr, rouesAv, pivots, essieu, volant: null, feux: corps.userData.feux, corps, siege: s,
    porte: corps.userData.porte, porteOuverte: -1.1, // la portière du conducteur (gestes.js : portiere)
    poignee: new THREE.Vector3(0.05, M.yPoignee ?? 0.9, M.poignees[0] - corps.userData.porte.position.z), // sa poignée (repère de la portière)
    phares: ph, sport: !!M.sport, elec: !!M.elec, // (la Vrille : main.js, Sportive ; camera.js, audio.js)
    dims: {
      rAr: M.rr, rAv: M.rr, yAr: M.rr, yAv: M.rr, emp: M.zAv - M.zAr, off: [L * 0.48, -L * 0.48], r: W + 0.08, pivot: new THREE.Vector3(0, 0.55, 0),
      zAr: M.zAr, zAv: M.zAv, xAr: M.xr, xAv: M.xr, assise: P.assise, plancher: P.plancher, emprise: [[-W, W, zR, zF]],
    },
    volantCentre: P.volant, volantRayon: P.rayon, plafond: P.plafond,
    // la montée (gestes.js : MONTEES.voiture ; la Vrille, MONTEES.sport, plus basse) : sa demi-largeur, l'arrière de la
    // portière (on part de derrière elle, hors de son passage)
    montee: { genre: M.sport ? 'sport' : 'voiture', W, z: M.portes[1] },
  };
}
const ETRIERS_CONDUITE = {};
// (les vitres des voitures : teintées, plus sombres que celles des maisons ; modeles.js GLSL_ALPHA les rend plus opaques)
const GLACE_V = ['#141a21', T.vitre], CLE_V = '#141a21|' + T.vitre;
const PLAST = '#232428', NOIR = '#141518', CHROME = '#cfd3d8', LAQUE = '#191a1e', BOITIER = '#1f2226', GLACE = '#cfd8de';

// La carrosserie d'un modèle : coque basse, coque vitrée. Renvoie les deux coques et les profils.
// Section de la coque basse (côté +x, du haut vers le bas ; bandes k entre deux points) : 0 le dessus (capot, coffre),
// 1 son arrondi, 2 l'épaule de l'aile (sous les vitres : le pied de la coque vitrée), 3 le haut du flanc sous la ligne de
// ceinture (optiques, poignées), 4 le bas du flanc, 5 la bande basse (élargisseurs et bas de caisse : en plastique noir
// pour M.bas), 6 le ciel du passage de roue (ou le dessous du bas de caisse), 7 sa paroi intérieure (ou le dessous),
// 8 le dessous. Les points 4 (le flanc le plus large, la ligne de caractère) et 3 (l'épaule) font le galbe.
// De près (fin) : les profils en courbes lisses, une station tous les 12 cm (7 dans les passages de roue : des arches
// rondes), les bandes 0 à 4 coupées en deux par un point de plus, sur la courbe qui passe par les points de la section
// (SUB : decor et surCoque comptent toujours en bandes k) ; la coque vitrée : un pavillon bombé en travers et en long,
// son bord arrondi, le pare-brise et la lunette bombés (les points décalés le long de z : M.bombe, [arrière, avant]).
// De loin : les stations du modèle, les mêmes sections (la même forme, à gros traits).
const B3 = 0.11; // la hauteur de la bande 3 de la caisse (sous l'épaule : les optiques, les poignées)
const SUB = [2, 2, 2, 2, 2, 1, 1, 1, 1], DEB = [0, 2, 4, 6, 8, 10, 11, 12, 13], GROS = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 6, 7, 8];
const SUB_H = [2, 2, 1], DEB_H = [0, 2, 4], GROS_H = [0, 0, 1, 1, 2];
function stationsDe(M, fin) {
  const P = porteVoiture(M), cles = [...new Set([...M.zs, M.gh[0][0], M.gh[M.gh.length - 1][0], P.z0, P.z1, ...M.portes])].sort((a, b) => a - b);
  if (!fin) return cles;
  const out = [];
  for (let i = 0; i < cles.length - 1; i++) {
    const a = cles[i], b = cles[i + 1], zm = (a + b) / 2;
    if (b - a < 0.012) continue; // (deux stations collées : la seconde suffit)
    const arche = Math.abs(zm - M.zAv) < M.ra || Math.abs(zm - M.zAr) < M.ra, n = Math.max(1, Math.ceil((b - a) / (arche ? 0.075 : 0.13) - 0.05));
    for (let k = 0; k < n; k++) out.push(a + (b - a) * k / n);
  }
  out.push(cles[cles.length - 1]);
  return out;
}
// Le galbe des faces avant et arrière, en plan (M.galbe : [arrière, avant], de combien les coins reculent ; la Vrille : 0,
// ses faces planes) : la face avance au milieu, en parabole ; les 40 derniers centimètres de la caisse la rejoignent.
const galbeDe = M => M.galbe || (M.sport ? [0, 0] : [0.06, 0.1]);
function carrosserie(M, couleur, at, fin = true) {
  const P = [couleur, T.carrosserie], BAS = M.bas ? [PLAST, 0] : P, W = courbe(M.W), yb = courbe(M.yb), ys = courbe(M.ys), yt = courbe(M.yt);
  const arche = z => {
    let y = 0;
    for (const za of [M.zAv, M.zAr]) { const d = Math.abs(z - za); if (d <= M.ra + 1e-6) y = Math.max(y, M.rr + Math.sqrt(Math.max(0, M.ra * M.ra - d * d))); }
    return y;
  };
  const zLun = M.gh[0][0], zPB = M.gh[M.gh.length - 1][0], xIn = M.xr - 0.15, zs = stationsDe(M, fin);
  const zF = M.zs[M.zs.length - 1], zR = M.zs[0], wF = W(zF), wR = W(zR), [gAr, gAv] = galbeDe(M);
  // (les flancs : la caisse rentre un peu entre les roues, M.creux, les ailes gonflent autour des arches ; la benne d'un
  // pick-up : son plancher, ses ridelles, entre la cabine et le hayon)
  const creux = M.sport ? 0 : M.creux ?? 0.022, bosse = z => Math.max(Math.exp(-(((z - M.zAv) / (M.ra * 1.25)) ** 2)), Math.exp(-(((z - M.zAr) / (M.ra * 1.25)) ** 2)));
  const benne = z => M.benne != null && z < M.benne - 0.012 && z > zR + 0.05, yBenne = M.benne != null ? ys(M.benne - 0.3) - 0.42 : 0;
  // la section à gros traits (9 points), puis affinée : un point de plus au milieu des bandes 0 à 4
  const gros = z => {
    const w = W(z), b = yb(z), s = ys(z), t = yt(z), ar = arche(z), lo = Math.max(b + 0.12, ar);
    if (M.sport) {
      const y4 = Math.max(lo + 0.1, s - 0.15), bas = ar ? [[w - 0.012, lo], [xIn, ar], [xIn, b]] : [[w - 0.012, lo], [w - 0.05, b + 0.03], [w - 0.14, b]];
      return [[0, t], [w * 0.55, t - 0.012], [w - 0.07, Math.min(s + 0.05, t - 0.01)], [w - 0.016, s], [w, y4], [w - 0.004, lo + 0.06], ...bas];
    }
    const wl = w - creux * (1 - bosse(z)), y4 = Math.max(lo + 0.1, s - B3);
    const bas = ar ? [[wl - 0.014, lo], [xIn, ar], [xIn, b]] : [[wl - 0.02, lo], [wl - 0.06, b + 0.03], [wl - 0.15, b]];
    // le dessus : le capot (ou le coffre) bombé au milieu, une nervure, puis l'épaule de l'aile, presque aussi haute (elle
    // ne dépasse pas : pas de creux entre eux ; sous la coque vitrée, elle en est le pied)
    const dessus = benne(z) ? [[0, yBenne], [w - 0.17, yBenne], [w - 0.13, t - 0.004]] : [[0, t], [w * 0.6, t - 0.03], [w - 0.07, Math.min(s + 0.05, t - 0.006)]];
    return [...dessus, [w - 0.028, s], [wl, y4], [wl - 0.024, lo + 0.07], ...bas];
  };
  const section = z => {
    const G = gros(z), out = [], droit = benne(z);
    for (let i = 0; i < G.length; i++) {
      out.push(G[i]);
      if (i < 5) {
        const a = i ? G[i - 1] : [-G[1][0], G[1][1]], b = G[i], c = G[i + 1], d = G[i + 2];
        out.push(droit && i < 2 ? [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2] : [(9 * (b[0] + c[0]) - a[0] - d[0]) / 16, (9 * (b[1] + c[1]) - a[1] - d[1]) / 16]);
      }
    }
    // le galbe des bouts : les points reculent d'autant plus qu'ils sont loin de l'axe
    const k = z > zF - 0.4 ? -gAv * ((z - zF + 0.4) / 0.4) ** 2 / (wF * wF) : z < zR + 0.4 ? gAr * ((zR + 0.4 - z) / 0.4) ** 2 / (wR * wR) : 0;
    if (k) for (const q of out) q[2] = k * q[0] * q[0];
    return out;
  };
  const basse = coque(at, zs, section, (g, kf) => {
    const k = GROS[kf], za = zs[g], zb = zs[g + 1], zm = (za + zb) / 2;
    if (k <= 1 && zm > zLun && zm < zPB) return null; // sous la coque vitrée
    if (k <= 1 && M.benne != null && zm < M.benne && zm > zR + 0.03) return ['#2b2c30', 0]; // (la benne : son plancher, ses parois)
    // (les boucliers sombres, M.bas : le bas du flanc devant et derrière les roues)
    const bout = zm > M.zAv + M.ra + 0.02 || zm < M.zAr - M.ra - 0.02;
    if (bout && k <= 5 && M.bas && kf >= 10) return [PLAST, 0];
    if (k === 5) return !M.bas && zm < M.zAv - M.ra && zm > M.zAr + M.ra ? ['#1d1e21', 0] : BAS; // (entre les roues : le bas de caisse, sombre)
    if (k === 6) return arche(za) && arche(zb) ? [NOIR, 0] : [M.bas ? PLAST : '#26272b', 0];
    if (k >= 7) return [NOIR, 0];
    return P;
  }, true);
  basse.sub = SUB; basse.deb = DEB;
  // les deux faces : des rangées entre deux points du contour, coupées en colonnes qui suivent la parabole (un bouclier
  // sombre, M.bas : sous la hauteur où le flanc change de teinte)
  const A = basse.A, nc = fin ? 8 : 4;
  for (const [R, zE, g, wE, sz] of [[A[A.length - 1], zF, -gAv, wF, 1], [A[0], zR, gAr, wR, -1]]) {
    const n = (R.length - 1) / 2, ySombre = M.bas ? R[10][1] : -1, zDe = x => zE + g * x * x / (wE * wE);
    for (let k = 0; k < n; k++) {
      const [x0, y0] = R[k], [x1, y1] = R[k + 1], c = (y0 + y1) / 2 < ySombre ? [PLAST, 0] : P;
      for (let j = 0; j < nc; j++) {
        const u0 = -1 + 2 * j / nc, u1 = -1 + 2 * (j + 1) / nc, q = [[u0 * x0, y0], [u1 * x0, y0], [u1 * x1, y1], [u0 * x1, y1]].map(([x, y]) => [x, y, zDe(x)]);
        at.quad(...q, c[0], c[1], [0, 0, sz]);
      }
    }
  }
  // coque vitrée : pavillon bombé, son bord arrondi et son bandeau peint au-dessus des vitres, montants, vitres
  // (transparentes : on voit l'habitacle) ; le pare-brise et la lunette s'arrêtent sous le pavillon (un bandeau peint)
  const gh = M.gh, ng = gh.length, toitY = courbe(gh.filter(q => q[1] != null).map(q => [q[0], q[1]])), [bAr, bAv] = M.bombe || [0.06, 0.09], wr = M.wr, hb = M.bandeau ?? 0.07;
  const sec = (z, h, kz) => {
    const yc = ys(z) + 0.05, xb = W(z) - 0.07;
    if (h == null) { const d = x => kz * (1 - (x / xb) * (x / xb)); return [[0, yc + 0.01, d(0)], [wr * 0.55, yc + 0.009, d(wr * 0.55)], [wr - 0.1, yc + 0.006, d(wr - 0.1)], [wr - 0.02, yc + 0.004, d(wr - 0.02)], [wr + 0.004, yc + 0.003, d(wr)], [xb, yc, 0]]; }
    const d = x => kz * (1 - (x / wr) * (x / wr));
    return [[0, h + 0.022, d(0)], [wr * 0.55, h + 0.017, d(wr * 0.55)], [wr - 0.1, h + 0.002, d(wr - 0.1)], [wr - 0.02, h - 0.03, 0], [wr + 0.004, h - hb, 0], [xb, yc, 0]];
  };
  const entre = (a, b, u, dy = 0, dz = 0) => a.map((q, k) => [q[0] + (b[k][0] - q[0]) * u, q[1] + (b[k][1] - q[1]) * u + (k < 3 ? dy : 0), q[2] + (b[k][2] - q[2]) * u + (k < 3 ? dz : 0)]);
  // les stations : celles du modèle (la base d'une vitre bombée, le haut du pare-brise et de la lunette un peu aussi), le
  // bord du bandeau de pavillon ; de près, une au milieu du pare-brise et de la lunette (ils bombent aussi de haut en bas),
  // une tous les 30 cm du pavillon. t : la nature de l'intervalle qui suit.
  const S = [], kzDe = i => i === 0 ? -bAr : i === ng - 1 ? bAv : i === 1 ? -bAr * 0.4 : i === ng - 2 ? bAv * 0.45 : 0;
  for (let i = 0; i < ng; i++) {
    const [z, h, t] = gh[i], a = sec(z, h, kzDe(i));
    S.push({ z, pts: a, t });
    if (i === ng - 1) continue;
    const [z2, h2] = gh[i + 1];
    if (h == null || h2 == null) {
      const b = sec(z2, h2, kzDe(i + 1)), vitre = t === 'pare-brise' || t === 'lunette', ub = M.sport ? 0 : Math.min(0.3, 0.065 / Math.max(0.05, Math.abs((h ?? h2) - ys(h == null ? z : z2) - 0.05)));
      if (!vitre) continue;
      // (u : de la station du bas, 0, à celle du pavillon, 1 ; le bandeau : les derniers ub)
      const bas = h == null ? a : b, haut = h == null ? b : a, zDe = u => (h == null ? z + (z2 - z) * u : z2 + (z - z2) * u);
      const L = [];
      if (fin) L.push({ z: zDe(0.5), pts: entre(bas, haut, 0.5, 0.014, t === 'lunette' ? -0.012 : 0.012), t });
      if (ub) L.push({ z: zDe(1 - ub), pts: entre(bas, haut, 1 - ub), t: h == null ? 'bandeau' : t });
      if (h != null) { L.reverse(); S[S.length - 1].t = ub ? 'bandeau' : t; }
      S.push(...L);
    } else if (fin) {
      const n = Math.ceil((z2 - z) / 0.32);
      for (let k = 1; k < n; k++) { const zz = z + (z2 - z) * k / n; S.push({ z: zz, pts: sec(zz, toitY(zz), 0), t }); }
    }
  }
  const haute = coque(at, S.map(q => q.z), (z, i) => S[i].pts, (g, kf) => {
    const t = S[g].t, TT = M.toit ? [M.toit, T.carrosserie] : P; // (un toit d'une autre couleur, ses montants aussi : la Vrille)
    if (t === 'bandeau') return kf <= 3 ? TT : P;
    if (kf <= 1) return t === 'pare-brise' || t === 'lunette' ? GLACE_V : TT;
    if (kf <= 3) return kf === 3 && M.sport && (t === 'vitre' || t === 'montant') ? [LAQUE, T.vitre] : TT; // (le bandeau de pavillon, peint)
    return t === 'vitre' || t === 'pare-brise' ? GLACE_V : t === 'montant' ? (M.montant ? P : [LAQUE, T.vitre]) : P;
  }, false);
  haute.sub = SUB_H; haute.deb = DEB_H; haute.cles = gh.map(q => q[0]);
  return { basse, haute, W, yb, ys, yt, arche, zF, zR, zAvDe: x => zF - gAv * x * x / (wF * wF), zArDe: x => zR + gAr * x * x / (wR * wR) };
}

// Où sont les optiques, d'après les bouts de la carrosserie et le visage du modèle, M.face : { av : 'std' (un trapèze
// effilé), 'fin', 'haut', 'carre', 'double' (un trait de feux de jour en haut, le phare plus bas dans le bouclier) ou
// 'rond' ; calandre : 'lames', 'pleine', 'large', 'deux', 'barres' ; ar : 'large', 'haut', 'bande', 'L' ou 'rond' } :
// phares (x0, x1, y0, y1 sur la face avant), feux arrière ; lampes : où brillent les phares et les feux, la nuit (eclairage)
function placeOptiques(M) {
  const W = courbe(M.W), ys = courbe(M.ys), zF = M.zs[M.zs.length - 1], zR = M.zs[0], wF = W(zF), sF = ys(zF), wR = W(zR), sR = ys(zR), F = M.face || {}, [gAr, gAv] = galbeDe(M);
  const ha = F.av === 'fin' ? 0.075 : F.av === 'haut' ? 0.15 : F.av === 'rond' ? 0.17 : F.av === 'double' ? 0.045 : F.av === 'carre' ? 0.13 : 0.11, hr = F.ar === 'haut' || F.ar === 'L' ? 0.3 : F.ar === 'rond' ? 0.12 : 0.13;
  const av = [F.av === 'rond' ? wF - 0.26 : F.av === 'fin' ? 0.3 : F.av === 'haut' ? 0.4 : 0.34, wF - 0.012, sF - 0.012 - ha, sF - 0.012];
  const ar = [F.ar === 'haut' || F.ar === 'L' ? wR - 0.15 : F.ar === 'rond' ? wR - 0.2 : 0.4, wR - 0.012, sR - 0.012 - hr, sR - 0.012];
  const zA = x => zF - gAv * x * x / (wF * wF) + 0.016, zB = x => zR + gAr * x * x / (wR * wR) - 0.016;
  // les lampes : le phare (double : celui du bas ; le trait du haut en plus), les feux (en bande : des points en travers ;
  // hauts : deux l'un sur l'autre)
  const xa = F.av === 'rond' ? av[1] - 0.105 : F.av === 'double' ? av[1] - 0.13 : (av[0] + av[1]) / 2 + 0.03, ya = F.av === 'double' ? sF - 0.25 : (av[2] + av[3]) / 2;
  const xr = F.ar === 'rond' ? ar[1] - 0.09 : (ar[0] + ar[1]) / 2, yr = (ar[2] + ar[3]) / 2;
  const barreE = M.elec ? [0.1, 0.27].map(x => [x, F.av === 'double' ? sF - 0.03 : sF - 0.034, zA(x), 0.05]) : [];
  const plus = F.av === 'double' ? [[av[1] - 0.12, sF - 0.035, zA(av[1] - 0.12), 0.07]] : F.av === 'fin' ? [[av[0] + 0.07, ya, zA(av[0] + 0.07), 0.07]] : F.av === 'haut' ? [[xa, ya + 0.05, zA(xa), 0.08]] : [];
  const arPlus = F.ar === 'bande' ? [0.08, 0.24].map(x => [x, yr + 0.01, zB(x), 0.07]) : F.ar === 'haut' || F.ar === 'L' ? [[xr, yr + 0.1, zB(xr), 0.08], [xr, yr - 0.1, zB(xr), 0.08]] : [];
  return { zF, zR, av, ar, lampes: { av: [xa, ya, zA(xa)], ar: [xr, yr, zB(xr)], halo: F.av === 'rond' ? 0.2 : F.av === 'fin' || F.av === 'double' ? 0.13 : 0.16, plus: [...plus, ...barreE], arPlus } };
}
// Une plaque d'immatriculation de 52 x 11 cm, centrée en x = cx (0 sans rien dire), son bas à y0, dans le plan z, tournée
// vers sz : le cadre, le fond blanc, deux bandes bleues sans lettre, sept caractères fictifs et deux tirets (des traits :
// rien de lisible). Aussi pour la remorque (remorque.js).
export function immat(at, y0, z, sz, cx = 0, nue = false) {
  const d = 0.0015 * sz;
  plaque(at, cx - 0.27, cx + 0.27, y0 - 0.008, y0 + 0.118, z, sz, '#1d1e22', 0);
  plaque(at, cx - 0.26, cx + 0.26, y0, y0 + 0.11, z + d, sz, '#f1f0ea', 0);
  for (const s of [1, -1]) plaque(at, cx + s * 0.26, cx + s * 0.224, y0, y0 + 0.11, z + 2 * d, sz, '#2a4a9a', 0);
  if (nue) return; // (de loin : sans ses caractères)
  const L = [1, 1, 0, 1, 1, 1, 0, 1, 1], larg = c => c ? 0.032 : 0.016, total = L.reduce((a, c) => a + larg(c), 0) + 0.012 * (L.length - 1);
  let x = cx - total / 2;
  for (const c of L) {
    const l = larg(c);
    if (c) plaque(at, x, x + l, y0 + 0.022, y0 + 0.088, z + 2 * d, sz, '#1d1e22', 0);
    else plaque(at, x, x + l, y0 + 0.05, y0 + 0.06, z + 2 * d, sz, '#1d1e22', 0);
    x += l + 0.012;
  }
}

// Feux et décors d'une voiture. e : écart à la carrosserie (les feux qui s'allument sont posés un peu devant les glaces).
// f : si donné, { stop, g, d } reçoivent les feux allumables (à la place des décors). fin : de près (tout) ; de loin, les
// grandes formes seulement. Sur les deux faces, galbées en plan, des polygones convexes coupés en tranches qui suivent
// la parabole ; leur retour sur l'aile (bande 3 de la coque), effilé vers l'arrière. Chaque modèle son visage (M.face).
function optiques(at, cr, M, e, f, fin = true) {
  const { basse, haute, yb } = cr, O = placeOptiques(M), zF = O.zF, zR = O.zR, F = M.face || {};
  const bF = yb(zF), bR = yb(zR), zf = zF + e, zr = zR - e;
  const [xp0, xp1, yp0, yp1] = O.av, [xt0, xt1, yt0, yt1] = O.ar, hp = yp1 - yp0, ht = yt1 - yt0;
  // un polygone convexe [x, y] (x >= 0) sur la face avant (sz = 1) ou arrière, des deux côtés ; d : décollé de plus
  const coupe = (pts, a, garde) => {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length], dp = garde(p[0]), dq = garde(q[0]);
      if (dp) out.push(p);
      if (dp !== dq) { const t = (a - p[0]) / (q[0] - p[0]); out.push([a, p[1] + (q[1] - p[1]) * t]); }
    }
    return out;
  };
  const face = (cible, sz, pts, col, ty, d = 0) => {
    const zDe = sz > 0 ? cr.zAvDe : cr.zArDe, off = sz * (e + 0.002 + d), pas = fin ? 0.09 : 0.18;
    const x0 = Math.min(...pts.map(q => q[0])), x1 = Math.max(...pts.map(q => q[0]));
    for (let a = Math.floor(x0 / pas) * pas; a < x1 - 1e-6; a += pas) {
      const Q = coupe(coupe(pts, a, x => x >= a - 1e-9), a + pas, x => x <= a + pas + 1e-9);
      if (Q.length < 3) continue;
      for (const s of [1, -1]) cible.poly(Q.map(([x, y]) => [s * x, y, zDe(x) + off]), col, ty, [0, 0, sz]);
    }
  };
  const rect = (cible, sz, x0, x1, y0, y1, col, ty, d = 0) => face(cible, sz, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], col, ty, d);
  const rentre = (pts, k) => { const cx = pts.reduce((a, q) => a + q[0], 0) / pts.length, cy = pts.reduce((a, q) => a + q[1], 0) / pts.length; return pts.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]); };
  const rond = (cx, cy, r, n = 10) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * TAU) * r, cy + Math.sin(i / n * TAU) * r]);
  // un phare ou un feu rond, saillant : sa cuvette chromée (un court cylindre), sa glace bombée
  const saillie = (sz, cx, cy, r, glace, tyG) => {
    const z0 = (sz > 0 ? cr.zAvDe : cr.zArDe)(cx) - sz * 0.02, z1 = z0 + sz * 0.06, n = fin ? 12 : 8;
    for (const s of [1, -1]) {
      const pt = (i, rr, z) => [s * (cx + Math.cos(i / n * TAU) * rr), cy + Math.sin(i / n * TAU) * rr, z];
      for (let i = 0; i < n; i++) {
        const am = (i + 0.5) / n * TAU, ext = [s * Math.cos(am), Math.sin(am), 0];
        at.quad(pt(i, r, z0), pt(i + 1, r, z0), pt(i + 1, r * 0.96, z1), pt(i, r * 0.96, z1), CHROME, T.carrosserie, ext);
        at.quad(pt(i, r * 0.96, z1), pt(i + 1, r * 0.96, z1), pt(i + 1, r * 0.8, z1 + sz * 0.004), pt(i, r * 0.8, z1 + sz * 0.004), CHROME, T.carrosserie, [0, 0, sz]);
        at.tri(pt(i, r * 0.8, z1 + sz * 0.004), pt(i + 1, r * 0.8, z1 + sz * 0.004), [s * cx, cy, z1 + sz * 0.022], glace, tyG, [0, 0, sz]);
      }
    }
  };
  // le phare, le feu arrière, d'après le visage du modèle
  const av = F.av || 'std', ar = F.ar || 'large', rondAv = av === 'rond', rondAr = ar === 'rond', cxp = xp1 - 0.105, cyp = (yp0 + yp1) / 2, cxt = xt1 - 0.09, cyt = (yt0 + yt1) / 2;
  const phare = av === 'haut' ? [[xp0 + 0.05, yp0 + hp * 0.35], [xp1, yp0], [xp1, yp1], [xp0, yp1 - 0.012]] : av === 'carre' ? [[xp0, yp0], [xp1, yp0 + 0.01], [xp1, yp1], [xp0, yp1 - 0.008]]
    : av === 'double' ? [[xp0, yp1 - hp * 0.75], [xp1, yp0], [xp1, yp1], [xp0, yp1 - 0.01]] : [[xp0, yp0 + hp * 0.5], [xp1, yp0], [xp1, yp1], [xp0 + 0.03, yp1 - hp * 0.1]];
  // (double : le vrai phare, plus bas, dans le bouclier)
  const yb2 = yp1 - 0.3, bas2 = [[xp1 - 0.22, yb2], [xp1 - 0.035, yb2 + 0.01], [xp1 - 0.035, yb2 + 0.12], [xp1 - 0.22, yb2 + 0.105]];
  const jambe = xt1 - 0.13; // (L : la jambe verticale au coin, le bras vers le milieu)
  const feu = ar === 'haut' || ar === 'L' ? [[xt0, yt0 + 0.03], [xt1, yt0], [xt1, yt1], [xt0 + 0.015, yt1 - 0.015]] : [[xt0, yt0 + ht * 0.3], [xt1, yt0], [xt1, yt1], [xt0 + 0.03, yt1 - ht * 0.08]];
  const bras = [[xt0 - 0.3, yt1 - 0.075], [xt0 + 0.02, yt1 - 0.085], [xt0 + 0.02, yt1 - 0.012], [xt0 - 0.3, yt1 - 0.022]];
  // le retour sur l'aile : de la face jusqu'à 26 cm (les fractions de la bande 3, haute de B3)
  const zA = zF - 0.26, zB = zR + (ar === 'haut' || ar === 'L' ? 0.12 : 0.2), v0 = 0.1, ROUGE = '#b81a25';
  const vAv = z => Math.min(1, v0 + (hp / B3) * (0.3 + 0.7 * (z - zA) / (zF - zA))), vAr = z => v0 + Math.min(1 - v0, ht / B3) * (0.55 + 0.45 * (zB - z) / (zB - zR));
  const zCli = M.zAv - M.ra - 0.11;
  if (f) {
    // feux allumables : stop (les deux feux et le troisième en haut de la lunette), clignotants gauche (+x) et droit
    const E = 0.008;
    if (rondAr) face(f.stop, -1, rond(cxt, cyt, 0.05, 8), '#fff', 0, 0.07 + E); else face(f.stop, -1, rentre(feu, 0.8), '#fff', 0, E);
    if (ar === 'bande') rect(f.stop, -1, 0, xt0, yt1 - ht * 0.5, yt1 - ht * 0.3, '#fff', 0, E);
    if (ar === 'L') face(f.stop, -1, rentre(bras, 0.85), '#fff', 0, E);
    const z0 = haute.cles[0], z1 = haute.cles[1];
    const p1 = surCoque(haute, z1 - (z1 - z0) * 0.02, 0, 0.35, 0.012), p2 = surCoque(haute, z1 - (z1 - z0) * 0.08, 0, 0.35, 0.012);
    f.stop.quad([-p1[0], p1[1], p1[2]], p1, p2, [-p2[0], p2[1], p2[2]], '#fff', 0, [0, 1, -1]);
    for (const [s, a] of [[1, f.g], [-1, f.d]]) {
      const zDe = (sz, x) => (sz > 0 ? cr.zAvDe(x) : cr.zArDe(x)) + sz * (e + 0.002 + E);
      const q4 = (x0, x1, y0, y1, sz) => a.quad([s * x0, y0, zDe(sz, x0)], [s * x1, y0, zDe(sz, x1)], [s * x1, y1, zDe(sz, x1)], [s * x0, y1, zDe(sz, x0)], '#fff', 0, [0, 0, sz]);
      if (rondAr) q4(cxt - 0.05, cxt + 0.05, cyt - 0.14, cyt - 0.095, -1); else q4(xt1 - 0.1, xt1 - 0.012, yt0 + 0.015, yt0 + Math.min(0.06, ht * 0.4), -1);
      if (rondAv) q4(cxp - 0.05, cxp + 0.05, cyp - 0.165, cyp - 0.12, 1); else if (av === 'double') q4(xp1 - 0.1, xp1 - 0.012, yp0 + 0.004, yp1 - 0.006, 1); else q4(xp1 - 0.1, xp1 - 0.012, yp0 + 0.012, yp0 + hp * 0.45, 1);
      const q = [[zCli, 0.5], [zCli + 0.06, 0.5], [zCli + 0.06, 0.68], [zCli, 0.68]].map(([z, v]) => surCoque(basse, z, 3, v, e));
      a.quad(...q.map(c => [c[0] * s, c[1], c[2]]), '#fff', 0, [s, 0, 0]);
    }
    return;
  }
  const J = assombrir(at.couleur, 0.4), CHR = '#b4bac1', NG = '#121315';
  /* ---- l'avant */
  if (rondAv) {
    saillie(1, cxp, cyp, 0.092, GLACE, T.vitre);
    if (fin) rect(at, 1, cxp - 0.05, cxp + 0.05, cyp - 0.165, cyp - 0.12, '#d38a2c', T.carrosserie);
  } else {
    face(at, 1, phare, BOITIER, 0);
    decor(at, basse, 3, zA, zF - 0.002, v0, vAv, e, BOITIER, 0);
    if (av === 'double') {
      // le trait des feux de jour, d'un bout à l'autre du phare et sur l'aile ; le phare, plus bas, dans son logement
      face(at, 1, rentre(phare, 0.82), '#f3f5f6', T.vitre, 0.002);
      decor(at, basse, 3, zA + 0.05, zF - 0.004, v0 + 0.07, z => vAv(z) - 0.08, e + 0.002, '#f3f5f6', T.vitre);
      face(at, 1, bas2, NG, 0); face(at, 1, rentre(bas2, 0.84), GLACE, T.vitre, 0.002);
      if (fin) for (const u of [0.3, 0.7]) face(at, 1, rond(bas2[0][0] + (bas2[1][0] - bas2[0][0]) * u, yb2 + 0.06, 0.03, 8), '#f4f1e8', 0, 0.004);
    } else {
      face(at, 1, rentre(phare, 0.84), GLACE, T.vitre, 0.002);
      decor(at, basse, 3, zA + 0.05, zF - 0.004, v0 + 0.07, z => vAv(z) - 0.08, e + 0.002, GLACE, T.vitre);
      if (fin) {
        // deux lampes derrière la glace, le feu de jour (un trait clair le long du bas), le clignotant au coin
        const yl = yp0 + hp * 0.6;
        for (const u of av === 'haut' ? [0.55] : [0.35, 0.7]) face(at, 1, rond(xp0 + (xp1 - xp0) * u, yl - 0.1 * hp * (1 - u), Math.min(0.032, hp * 0.24), 8), '#f4f1e8', 0, 0.004);
        if (av === 'haut') face(at, 1, rond(xp0 + (xp1 - xp0) * 0.55, yl + 0.045, 0.024, 8), '#f4f1e8', 0, 0.004);
        face(at, 1, [[xp0 + 0.03, phare[0][1] + 0.002], [xp1 - 0.11, yp0 + hp * 0.1], [xp1 - 0.11, yp0 + hp * 0.1 + 0.014], [xp0 + 0.03, phare[0][1] + 0.016]], '#fbfaf4', 0, 0.004);
        face(at, 1, [[xp1 - 0.1, yp0 + 0.012], [xp1 - 0.012, yp0 + 0.012], [xp1 - 0.012, yp0 + hp * 0.45], [xp1 - 0.1, yp0 + hp * 0.45]], '#d9a04a', T.vitre, 0.004);
      }
    }
  }
  // la calandre (M.face.calandre) ; l'entrée d'air basse et ses antibrouillards ; la plaque
  const cal = F.calandre || 'lames', xc = rondAv ? cxp - 0.13 : xp0 - 0.03, yc0 = yp0 + (rondAv ? 0.02 : hp * 0.3), yc1 = yp1 - (rondAv ? 0.02 : 0.008);
  const lames = (x1, y0, y1, pasY, col, ty) => { const nb = Math.max(2, Math.round((y1 - y0) / pasY)); for (let k = 1; k < nb; k++) rect(at, 1, 0, x1, y0 + (y1 - y0) * k / nb - 0.003, y0 + (y1 - y0) * k / nb + 0.003, col, ty, 0.003); };
  let yPlaque = bF + 0.17, prise = !M.pc;
  if (cal === 'aucune') {
    // (une électrique : le nez plein, la fine barre lumineuse d'un phare à l'autre dans son filet sombre)
    const y = yp1 - (av === 'double' ? 0.018 : 0.022);
    rect(at, 1, 0, xp0 + 0.03, y - 0.017, y + 0.012, NG, 0); rect(at, 1, 0, xp0 + 0.035, y - 0.011, y + 0.006, '#f3f7f7', T.vitre, 0.003);
  } else if (cal === 'pleine') rect(at, 1, 0, xc - 0.06, yc0 + 0.008, yc0 + 0.03, NG, 0);
  else if (cal === 'large') {
    // une grande calandre à six pans, du capot au bas du bouclier, son cadre chromé ; la plaque posée dessus
    const y1 = yp1 + 0.004, y0 = bF + 0.07, six = [[0, y0], [xc * 0.66, y0], [xc + 0.02, y0 + (y1 - y0) * 0.62], [xc - 0.01, y1], [0, y1]];
    face(at, 1, rentre(six, 1.07).map(([x, y]) => [Math.max(0, x), y]), CHR, T.carrosserie, -0.001);
    face(at, 1, six, NG, 0, 0.001);
    if (fin) lames(xc * 0.62, y0 + 0.02, y1 - 0.01, 0.034, '#3a3d42', 0);
    yPlaque = y0 + 0.06; prise = false;
    if (fin) for (const [x0, x1] of [[xc + 0.1, xp1 - 0.03]]) { face(at, 1, [[x0, bF + 0.07], [x1, bF + 0.09], [x1, bF + 0.2], [x0 + 0.04, bF + 0.2]], NG, 0); rect(at, 1, x0 + 0.05, x1 - 0.03, bF + 0.11, bF + 0.135, '#e8e6dc', T.vitre, 0.002); }
  } else if (cal === 'deux') {
    // en deux parties : une fente entre les traits de feux, une grande bouche dans le bouclier, sa barre peinte en travers
    rect(at, 1, 0, xc, yp0 - 0.012, yp1 - 0.008, NG, 0);
    const y0 = bF + 0.06, y1 = yp0 - 0.07, bouche = [[0, y0], [xc * 0.8, y0], [xc + 0.02, y1 - 0.04], [xc - 0.03, y1], [0, y1]];
    face(at, 1, bouche, NG, 0);
    if (fin) { lames(xc * 0.78, y0 + 0.015, y1 - 0.02, 0.04, '#34373c', 0); rect(at, 1, 0, xc * 0.5, y0 - 0.035, y0 - 0.012, '#9aa0a7', T.carrosserie); }
    yPlaque = y0 + 0.05; prise = false;
  } else if (cal === 'barres') {
    // haute et droite, à barres verticales, son cadre chromé
    const y0 = yp0 - 0.09, y1 = yp1;
    rect(at, 1, 0, xc + 0.012, y0 - 0.014, y1 + 0.012, CHR, T.carrosserie, -0.001); rect(at, 1, 0, xc, y0, y1, NG, 0, 0.001);
    if (fin) for (let x = 0.045; x < xc - 0.02; x += 0.075) rect(at, 1, x, x + 0.016, y0 + 0.012, y1 - 0.012, CHR, T.carrosserie, 0.003);
    yPlaque = bF + 0.1;
  } else {
    rect(at, 1, 0, xc, yc0, yc1, '#141518', 0);
    if (fin) {
      lames(xc - 0.012, yc0, yc1, 0.024, M.chrome || M.pc ? CHR : '#484b51', M.chrome || M.pc ? T.carrosserie : 0);
      if (M.chrome) { rect(at, 1, 0, xc, yc1 - 0.008, yc1 + 0.004, CHR, T.carrosserie, 0.003); rect(at, 1, 0, xc, yc0 - 0.004, yc0 + 0.006, CHR, T.carrosserie, 0.003); }
    }
  }
  if (prise) {
    face(at, 1, [[0, bF + 0.035], [0.5, bF + 0.035], [0.42, bF + 0.15], [0, bF + 0.15]], NG, 0);
    if (fin) {
      for (let k = 1; k < 4; k++) rect(at, 1, 0, 0.49 - k * 0.02, bF + 0.032 + k * 0.03, bF + 0.038 + k * 0.03, '#2a2c31', 0, 0.003);
      face(at, 1, [[0.54, bF + 0.05], [xp1 - 0.03, bF + 0.07], [xp1 - 0.03, bF + 0.13], [0.54, bF + 0.13]], NG, 0);
      rect(at, 1, 0.56, 0.615, bF + 0.075, bF + 0.108, '#e8e6dc', T.vitre, 0.002);
    }
  }
  if (M.elec && fin) {
    // le liseré au bas des flancs, entre les roues ; la trappe de charge sur l'aile avant gauche ; la pastille au pare-brise
    decor(at, basse, 4, M.zAr + M.ra + 0.05, M.zAv - M.ra - 0.05, 0.85, 0.9, 0.004, LISERE_E, T.carrosserie);
    const [px, py, pz] = priseElec(M.nomE), R4 = (d, k, col) => at.quad([px + k, py - d, pz - d], [px + k, py - d, pz + d], [px + k, py + d, pz + d], [px + k, py + d, pz - d], col, T.carrosserie, [1, 0, 0]);
    R4(0.075, 0.002, J); R4(0.066, 0.004, at.couleur); R4(0.014, 0.006, LISERE_E);
    const zp = haute.cles[haute.cles.length - 1], dp = haute.cles[haute.cles.length - 2] - zp, c0 = surCoque(haute, zp + dp * 0.14, 0, 0.78, 0.01), c1 = surCoque(haute, zp + dp * 0.28, 0, 0.78, 0.01);
    at.poly(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU, w = 0.5 + 0.5 * Math.sin(a); return [-c0[0] + 0.045 * Math.cos(a), c0[1] + (c1[1] - c0[1]) * w, c0[2] + (c1[2] - c0[2]) * w]; }), '#3f9f63', 0, [0, 0.5, 1]);
  }
  /* ---- l'arrière : feux (et leur retour sur l'aile), recul, clignotant, le hayon ou le coffre (ses joints), la plaque, le
     bas du bouclier noir, les catadioptres */
  if (rondAr) { saillie(-1, cxt, cyt, 0.07, ROUGE, T.carrosserie); if (fin) rect(at, -1, cxt - 0.05, cxt + 0.05, cyt - 0.14, cyt - 0.095, '#d38a2c', T.carrosserie); }
  else {
    face(at, -1, feu, '#24262a', 0); face(at, -1, rentre(feu, 0.88), ROUGE, T.carrosserie, 0.002);
    decor(at, basse, 3, zR + 0.002, zB, v0, vAr, e, '#24262a', 0);
    decor(at, basse, 3, zR + 0.004, zB - 0.025, v0 + 0.05, z => vAr(z) - 0.06, e + 0.002, ROUGE, T.carrosserie);
  }
  if (ar === 'bande') { rect(at, -1, 0, xt0, yt1 - ht * 0.56, yt1 - ht * 0.24, '#24262a', 0); rect(at, -1, 0, xt0, yt1 - ht * 0.5, yt1 - ht * 0.3, ROUGE, T.carrosserie, 0.002); }
  if (ar === 'L') { face(at, -1, bras, '#24262a', 0); face(at, -1, rentre(bras, 0.85), ROUGE, T.carrosserie, 0.002); }
  const bord = bR + 0.15, xj = (rondAr ? cxt - 0.1 : ar === 'L' ? xt0 - 0.32 : xt0) - 0.02, yj = Math.min(yt1 + 0.03, cr.yt(zR) - 0.01);
  if (fin) {
    if (!rondAr) {
      face(at, -1, [[xt1 - 0.1, yt0 + 0.015], [xt1 - 0.012, yt0 + 0.015], [xt1 - 0.012, yt0 + Math.min(0.06, ht * 0.4)], [xt1 - 0.1, yt0 + Math.min(0.06, ht * 0.4)]], '#d9a04a', T.carrosserie, 0.004);
      if (ar === 'haut' || ar === 'L') rect(at, -1, xt0 + 0.03, xt1 - 0.03, yt0 + ht * 0.42, yt0 + ht * 0.56, '#ece9e2', T.carrosserie, 0.004);
      else face(at, -1, [[xt0 + 0.04, yt1 - ht * 0.55], [xt0 + 0.12, yt1 - ht * 0.6], [xt0 + 0.12, yt1 - ht * 0.32], [xt0 + 0.04, yt1 - ht * 0.3]], '#ece9e2', T.carrosserie, 0.004);
      rect(at, -1, xt0 + 0.03, xt1 - 0.02, yt1 - 0.034, yt1 - 0.022, '#d2343a', T.carrosserie, 0.004);
    }
    if (M.benne == null) { rect(at, -1, xj, xj + 0.01, bord, yj, J, T.carrosserie); rect(at, -1, 0, xj, bord - 0.005, bord + 0.005, J, T.carrosserie); }
    else { rect(at, -1, 0, xt0 - 0.03, bord + 0.02, bord + 0.03, J, T.carrosserie); rect(at, -1, 0.1, 0.22, yj - 0.09, yj - 0.06, '#1a1b1e', 0); } // (le hayon de la benne : son joint, sa poignée)
    if (M.cargo) rect(at, -1, 0, 0.006, bord, yj, J, 0, 0.001); // les deux portes battantes
    if (!M.pc) { rect(at, -1, 0, xt1 - 0.06, bR + 0.008, bR + 0.085, PLAST, 0); rect(at, -1, xt1 - 0.13, xt1 - 0.03, bR + 0.1, bR + 0.124, '#8e1c1c', T.carrosserie, 0.002); }
    // les joints : le capot (le long de la nervure, son bord avant), les boucliers (du feu au passage de roue)
    const zPB = M.gh[M.gh.length - 1][0], zLun = M.gh[0][0];
    decor(at, basse, 1, zPB + 0.03, zF - 0.16, 0.86, 1, 0.003, J, T.carrosserie);
    for (const k of [0, 1]) decor(at, basse, k, zF - 0.165, zF - 0.155, 0, k ? 0.86 : 1, 0.003, J, T.carrosserie);
    for (const k of [3, 4]) { decor(at, basse, k, M.zAv + M.ra + 0.05, M.zAv + M.ra + 0.06, k === 3 ? 0.5 : 0, 1, 0.003, J, T.carrosserie); decor(at, basse, k, M.zAr - M.ra - 0.07, M.zAr - M.ra - 0.06, k === 3 ? 0.5 : 0, 1, 0.003, J, T.carrosserie); }
    if (zLun - zR > 0.5 && M.benne == null) decor(at, basse, 1, zR + 0.12, zLun - 0.03, 0.86, 1, 0.003, J, T.carrosserie);
    // le répétiteur de clignotant sur l'aile avant ; l'essuie-glace arrière d'un hayon
    decor(at, basse, 3, zCli, zCli + 0.06, 0.5, 0.68, e, '#c47a2a', T.carrosserie);
    if (zLun - zR < 0.5 && !M.cargo && M.benne == null && haute.cles[1] - zLun > 0.1) { const dl = haute.cles[1] - zLun, a = surCoque(haute, zLun + dl * 0.1, 0, 0.05, 0.014), b = surCoque(haute, zLun + dl * 0.16, 0, 0.75, 0.014); barre(at, a, b, 0.007, '#151517', 0); }
    // la vitre arrière des portes battantes : leur montant du milieu
    if (M.cargo) decor(at, haute, 0, haute.cles[0], haute.cles[1], 0, 0.045, 0.004, LAQUE, T.vitre);
  }
  /* ---- les pare-chocs d'avant les boucliers (M.pc : true, noirs, 'chrome', chromés) : une lame qui fait le tour du nez et
     de la poupe jusqu'aux passages de roue, ses deux butoirs ; la plaque dessus (devant), au-dessus (derrière) */
  if (M.pc) {
    const [col, ty, r, ec] = M.pc === 'chrome' ? [CHR, T.carrosserie, 0.024, 0.014] : ['#1e1f22', 0, 0.027, -0.012];
    for (const [zb, sz, zDe, lim] of [[zF, 1, cr.zAvDe, M.zAv + M.ra + 0.06], [zR, -1, cr.zArDe, M.zAr - M.ra - 0.06]]) {
      const Z = [lim, zb - sz * 0.3, zb - sz * 0.2, zb - sz * 0.1, zb - sz * 0.03].filter((z, i) => fin || i !== 2), L = Z.map(z => surCoque(basse, z, 4, 0.7, ec));
      const yl = L[L.length - 1][1], xb = L[L.length - 1][0] - 0.05, nx = fin ? 4 : 2;
      for (const s of [1, -1]) {
        const pts = [...L.map(q => [q[0] * s, yl, q[2]]), ...Array.from({ length: nx + 1 }, (_, i) => { const x = xb * (1 - i / nx); return [x * s, yl, zDe(x) + sz * (ec + 0.006)]; })];
        for (let i = 0; i < pts.length - 1; i++) barre(at, pts[i], pts[i + 1], r, col, ty);
        if (fin) { const x = 0.32, z = zDe(x); bloc(at, [[s * (x - 0.04), yl - 0.07, z], [s * (x + 0.04), yl - 0.07, z], [s * (x + 0.03), yl - 0.06, z + sz * 0.05], [s * (x - 0.03), yl - 0.06, z + sz * 0.05], [s * (x - 0.04), yl + 0.08, z], [s * (x + 0.04), yl + 0.08, z], [s * (x + 0.03), yl + 0.06, z + sz * 0.05], [s * (x - 0.03), yl + 0.06, z + sz * 0.05]], col, ty); }
      }
      immat(at, sz > 0 ? yl - 0.055 : yl + 0.07, sz > 0 ? zb + ec + r + 0.008 : zr - 0.002, sz, 0, !fin);
    }
    return;
  }
  immat(at, yPlaque, zf + 0.012, 1, 0, !fin);
  immat(at, bR + 0.19, zr - 0.008, -1, 0, !fin);
}

/* La Vrille (MODELES.sport) : ses optiques, ses détails, son habitacle. Repère de la voiture (avant vers +z, +x à gauche,
   le côté du conducteur) ; cotes d'après ses profils (la face avant, plane, en z = 2,2, de 15 à 53 cm du sol ; la poupe,
   plane, en z = -2,2, de 34 à 87 cm). */
const CARBONE = '#17181b';
// Les optiques (f : les feux allumables, comme optiques) : à l'avant, deux phares fins en amande sur le haut des ailes, là
// où elles plongent vers le nez (le boîtier sombre, la glace, deux lampes, le trait du feu de jour le long de leur bord
// extérieur), le clignotant au coin du bouclier, la grande prise d'air (ses lames, la plaque posée dessus), ses deux écopes,
// l'emblème (une vrille dans un rond) ; à l'arrière, une barre de feux d'un bout à l'autre de la poupe et ses deux blocs,
// les feux de recul, la plaque, le bas de la poupe en noir.
function optiquesSport(at, cr, M, e, f) {
  const { basse } = cr, zf = cr.zF + e, zr = cr.zR - e, avant = [0, 0, 1], arriere = [0, 0, -1];
  if (f) {
    plaque(f.stop, -0.6, 0.6, 0.753, 0.771, zr, -1, '#fff', 0);
    plaque(f.stop, 0.6, 0.772, 0.726, 0.788, zr, -1, '#fff', 0, true);
    for (const [s, a] of [[1, f.g], [-1, f.d]]) {
      plaque(a, s * 0.62, s * 0.77, 0.706, 0.72, zr, -1, '#fff', 0);
      plaque(a, s * 0.54, s * 0.68, 0.44, 0.462, zf, 1, '#fff', 0);
    }
    return;
  }
  // les phares : un boîtier, sa pointe effilée vers l'arrière, la glace, deux lampes, le feu de jour
  decor(at, basse, 1, 1.9, 2.165, 0.3, 0.98, e, '#16171a', 0);
  decor(at, basse, 1, 1.8, 1.9, 0.62, 0.98, e, '#16171a', 0);
  decor(at, basse, 1, 1.93, 2.15, 0.36, 0.9, e + 0.002, GLACE, T.vitre);
  for (const [v0, v1] of [[0.42, 0.58], [0.64, 0.8]]) decor(at, basse, 1, 2.02, 2.12, v0, v1, e + 0.004, '#f4f1e8', 0);
  decor(at, basse, 1, 1.82, 2.15, 0.92, 0.97, e + 0.004, '#fbfaf4', 0);
  // la prise d'air : un trapèze noir, trois lames, un grillage ; les écopes de part et d'autre ; la plaque ; l'emblème
  at.quad([-0.46, 0.19, zf], [0.46, 0.19, zf], [0.5, 0.4, zf], [-0.5, 0.4, zf], '#101113', 0, avant);
  for (let k = 1; k < 4; k++) plaque(at, -0.47, 0.47, 0.19 + k * 0.052, 0.198 + k * 0.052, zf + 0.002, 1, '#2a2c31', 0);
  for (let x = -0.42; x < 0.43; x += 0.07) plaque(at, x, x + 0.006, 0.2, 0.39, zf + 0.001, 1, '#25272c', 0);
  for (const s of [1, -1]) at.quad([s * 0.52, 0.2, zf], [s * 0.67, 0.22, zf], [s * 0.66, 0.37, zf], [s * 0.53, 0.38, zf], '#101113', 0, avant);
  immat(at, 0.245, zf + 0.003, 1);
  barre(at, [-0.03, 0.452, zf + 0.004], [0.03, 0.452, zf + 0.004], 0.022, CHROME, T.carrosserie);
  plaque(at, -0.016, 0.016, 0.436, 0.468, zf + 0.027, 1, CARBONE, 0);
  for (const [a, b] of [[[-0.01, 0.442], [0.0, 0.462]], [[0.0, 0.462], [0.01, 0.448]], [[0.01, 0.448], [0.002, 0.44]]]) barre(at, [a[0], a[1], zf + 0.029], [b[0], b[1], zf + 0.029], 0.0025, CHROME, T.carrosserie);
  // la poupe : la barre de feux dans son bandeau sombre, ses deux blocs, les feux de recul ; la plaque ; le bas en noir
  plaque(at, -0.786, 0.786, 0.735, 0.79, zr, -1, '#24262a', 0);
  plaque(at, -0.6, 0.6, 0.753, 0.771, zr - 0.002, -1, '#b3202a', T.carrosserie);
  plaque(at, 0.6, 0.772, 0.726, 0.788, zr - 0.002, -1, '#b3202a', T.carrosserie, true);
  plaque(at, 0.626, 0.69, 0.73, 0.748, zr - 0.004, -1, '#e9e6e0', T.carrosserie, true);
  immat(at, 0.52, zr, -1);
  at.quad([-0.64, 0.345, zr], [0.64, 0.345, zr], [0.76, 0.46, zr], [-0.76, 0.46, zr], CARBONE, 0, arriere);
}
// Les détails de la Vrille (at : la carrosserie ; extra : des pièces à fusionner) : la lame avant et ses dérives, les ouïes
// du capot et des ailes (leurs lames peintes), le becquet de la poupe, le diffuseur et ses dérives, deux grosses sorties
// d'échappement
function detailsSport(at, extra, cr, M, teinte) {
  const { basse } = cr, zF = cr.zF, zR = cr.zR;
  bloc(at, [[-0.86, 0.085, 1.9], [0.86, 0.085, 1.9], [0.8, 0.085, zF + 0.07], [-0.8, 0.085, zF + 0.07], [-0.86, 0.112, 1.9], [0.86, 0.112, 1.9], [0.8, 0.112, zF + 0.07], [-0.8, 0.112, zF + 0.07]], CARBONE, T.carrosserie);
  for (const s of [1, -1]) bloc(at, [[s * 0.8, 0.11, 2.02], [s * 0.82, 0.11, 2.02], [s * 0.81, 0.11, zF + 0.06], [s * 0.79, 0.11, zF + 0.06], [s * 0.8, 0.2, 2.02], [s * 0.82, 0.2, 2.02], [s * 0.81, 0.17, zF + 0.06], [s * 0.79, 0.17, zF + 0.06]], CARBONE, T.carrosserie);
  decor(at, basse, 0, 1.3, 1.62, 0.3, 0.78, 0.003, '#121315', 0);
  for (let z = 1.34; z < 1.6; z += 0.07) decor(at, basse, 0, z, z + 0.022, 0.32, 0.76, 0.006, teinte, T.carrosserie);
  decor(at, basse, 3, 0.5, 0.86, 0.16, 0.78, 0.004, '#121315', 0);
  for (const v of [0.2, 0.38, 0.56]) decor(at, basse, 3, 0.52, 0.84, v, v + 0.08, 0.008, teinte, T.carrosserie);
  // le becquet : une lèvre noire tout le long du bord de la poupe
  bloc(at, [[-0.84, 0.95, -2.13], [0.84, 0.95, -2.13], [0.8, 0.93, -2.175], [-0.8, 0.93, -2.175], [-0.84, 0.966, -2.13], [0.84, 0.966, -2.13], [0.8, 0.988, -2.185], [-0.8, 0.988, -2.185]], CARBONE, T.carrosserie);
  // le diffuseur : ses dérives sous la poupe, du plancher (y = 0,14) au bas de la poupe (0,34)
  for (const x of [-0.5, -0.18, 0.18, 0.5]) bloc(at, [[x - 0.008, 0.2, -2.04], [x + 0.008, 0.2, -2.04], [x + 0.008, 0.2, zR - 0.01], [x - 0.008, 0.2, zR - 0.01], [x - 0.008, 0.215, -2.04], [x + 0.008, 0.215, -2.04], [x + 0.008, 0.345, zR - 0.01], [x - 0.008, 0.345, zR - 0.01]], CARBONE, 0);
  // deux sorties d'échappement, ovales et larges, de part et d'autre du milieu
  for (const s of [1, -1]) {
    const x = s * 0.34;
    extra.push(deplacer(teinter(C(0.05, 0.05, 0.14, 14, '#9a9da3', 0, 0, 0, 'z').scale(1.35, 1, 1), '#9a9da3', T.carrosserie), x, 0.255, zR + 0.04));
    extra.push(deplacer(C(0.042, 0.042, 0.006, 14, '#0c0d0e', 0, 0, 0, 'z').scale(1.35, 1, 1), x, 0.255, zR - 0.027));
  }
}
// L'habitacle de la Vrille, qu'on voit par les vitres : un plancher bas, les garnitures, le ciel de toit, la cloison derrière
// les sièges et la plage arrière sous la lunette, la planche de bord basse, le bloc des compteurs, le tunnel et sa console,
// le levier, le volant et sa colonne ; deux sièges baquets (assise et dossier incliné à joues, une bande à la couleur de la
// caisse)
function habitacleSport(at, extra, cr, M, teinte) {
  const { W, ys } = cr, P = M.poste, zPB = M.gh[M.gh.length - 1][0], zLun = M.gh[0][0], sol = P.plancher, wi = Math.min(W(zPB), W(-1.0)) - 0.13;
  const CUIR = '#1c1c1f', GARN = '#26272b', zc = -1.02, yT = M.gh[2][1] - 0.045;
  at.quad([wi, sol, zc], [-wi, sol, zc], [-wi, sol, zPB], [wi, sol, zPB], '#202124', 0, [0, 1, 0]);
  for (const s of [1, -1]) at.quad([s * wi, sol, zc], [s * wi, sol, zPB], [s * wi, ys(zPB) - 0.03, zPB], [s * wi, ys(zc) - 0.03, zc], GARN, 0, [-s, 0, 0]);
  at.quad([wi - 0.05, yT, M.gh[1][0] + 0.02], [-(wi - 0.05), yT, M.gh[1][0] + 0.02], [-(wi - 0.05), yT, M.gh[3][0]], [wi - 0.05, yT, M.gh[3][0]], '#2b2c30', 0, [0, -1, 0]);
  at.quad([wi, sol, zc], [-wi, sol, zc], [-wi, 0.9, zc], [wi, 0.9, zc], GARN, 0, [0, 0, 1]);
  at.quad([wi, 0.86, zc], [-wi, 0.86, zc], [-wi, 0.86, zLun + 0.08], [wi, 0.86, zLun + 0.08], '#202124', 0, [0, 1, 0]);
  extra.push(B(2 * wi, 0.2, 0.46, '#1e1f23', 0, 0.62, zPB - 0.23), B(2 * wi - 0.04, 0.02, 0.44, '#2a2b2f', 0, 0.725, zPB - 0.24));
  extra.push(B(0.34, 0.07, 0.15, '#141518', P.x, 0.75, P.volant[2] + 0.16), B(0.28, 0.01, 0.02, '#c9ced3', P.x, 0.73, P.volant[2] + 0.085));
  extra.push(B(0.24, 0.26, 0.95, '#1e1f23', 0, sol + 0.13, -0.15), B(0.26, 0.3, 0.12, '#1e1f23', 0, 0.48, 0.36));
  extra.push(C(0.011, 0.011, 0.12, 6, '#2a2b30', 0, 0.35, 0.02), C(0.022, 0.022, 0.035, 8, '#b9bdc2', 0, 0.425, 0.02));
  extra.push(C(P.rayon, P.rayon, 0.03, 16, '#141517', ...P.volant, 'z'), C(0.03, 0.03, 0.2, 6, '#141517', P.x, P.volant[1] - 0.03, P.volant[2] + 0.11, 'z'));
  for (const x of [P.x, -P.x]) {
    const z0 = P.z + 0.02, zb = P.z - 0.22, zt = P.z - 0.4, yb = 0.26, yt = 0.98;
    extra.push(B(0.46, 0.09, 0.5, CUIR, x, 0.215, z0));
    for (const s of [1, -1]) extra.push(B(0.07, 0.08, 0.46, CUIR, x + s * 0.2, 0.29, z0));
    bloc(at, [[x - 0.23, yb, zb], [x + 0.23, yb, zb], [x + 0.23, yb, zb - 0.12], [x - 0.23, yb, zb - 0.12], [x - 0.2, yt, zt], [x + 0.2, yt, zt], [x + 0.2, yt, zt - 0.12], [x - 0.2, yt, zt - 0.12]], CUIR, 0);
    for (const s of [1, -1]) barre(at, [x + s * 0.21, 0.32, zb + 0.02], [x + s * 0.19, 0.84, zt + 0.06], 0.04, CUIR, 0);
    const zY = y => zb + (y - yb) / (yt - yb) * (zt - zb) + 0.008;
    at.quad([x - 0.045, 0.4, zY(0.4)], [x + 0.045, 0.4, zY(0.4)], [x + 0.045, 0.88, zY(0.88)], [x - 0.045, 0.88, zY(0.88)], teinte, T.carrosserie, [0, 0.25, 1]);
  }
}

// les modèles, pour les bancs d'essai : nom, cotes attendues (longueur et largeur de la caisse, empattement, rayon des roues)
export const modelesVoitures = () => Object.entries(MODELES).map(([nom, M]) => ({ nom, L: M.zs[M.zs.length - 1] - M.zs[0], W: 2 * Math.max(...M.W.map(w => w[1])), emp: M.zAv - M.zAr, rr: M.rr, xr: M.xr, sport: !!M.sport, rare: !!M.rare, elec: !!M.elec }));
const ESSIEUX = new Map(); // géométrie d'un essieu de voiture qui roule, par modèle
const VOITURES = new Map(), FEUX = new Map(), VITRES_M = new Map();
// feux qui s'allument (stop, clignotants) : matières sans éclairage, partagées par toutes les voitures
const MAT_STOP = new THREE.MeshBasicMaterial({ color: '#ff2a1f' });
const MAT_CLIGNO = new THREE.MeshBasicMaterial({ color: '#ffa21a' });

// voiture(couleur [, modele], roule) : modele, l'un des MODELES ; sinon choisi d'après la couleur. Une voiture qui roule
// (roule = true) a ses roues à part, un maillage par essieu (m.userData.essieux), qui tournent ; garée, elles sont
// fusionnées à la caisse (aucun appel de dessin de plus).
// Repère : avant vers +z, +x à sa gauche. userData.feux = { stop, g, d } (éteints : sans coût de dessin).
// Une voiture fabriquée : ses géométries dépliées. fin : de près (tout) ; sinon de loin (la caisse à gros traits, les
// optiques, l'habitacle en gros, des roues simples). P0 : la portière du conducteur à part (porteVoiture), de près seulement.
function fabriquer(M, couleur, v, roule, P0, fin) {
  const teinte = peinture(couleur), at = new Atelier(), O = options(M, v); at.couleur = teinte;
  const atP = P0 ? new Atelier() : null;
  if (P0) at.detour = { test: P0.test, at: atP };
  const cr = carrosserie(M, teinte, at, fin);
  (M.sport ? optiquesSport : optiques)(at, cr, M, 0.006, null, fin);
  const { basse, W, ys } = cr, extra = [], J = assombrir(teinte, 0.42);
  const zPB = M.gh[M.gh.length - 1][0], zLun = M.gh[0][0], yToit = Math.max(...M.gh.map(g => g[1] || 0));
  // rétroviseurs sur la portière : le pied noir, la coque peinte, le miroir
  const zm = zPB - 0.2, wm = W(zm), ym = ys(zm) + 0.1;
  for (const s of [1, -1]) {
    // (le pied noir, la coque effilée vers l'avant, peinte, son dessous noir, le miroir)
    const g = M.cargo ? 1.3 : 1, x0 = s * (wm - 0.005), x1 = s * (wm + 0.185 * g), yb0 = ym - 0.045 * g, yh = ym + 0.065 * g, zr0 = zm - 0.035, za = zm + 0.075;
    bloc(at, [[s * (wm - 0.03), ym - 0.035, zm - 0.01], [s * (wm + 0.05), ym - 0.03, zm - 0.01], [s * (wm + 0.05), ym - 0.03, zm + 0.07], [s * (wm - 0.03), ym - 0.035, zm + 0.09], [s * (wm - 0.03), ym + 0.01, zm - 0.01], [s * (wm + 0.05), ym + 0.01, zm - 0.01], [s * (wm + 0.05), ym + 0.01, zm + 0.06], [s * (wm - 0.03), ym + 0.01, zm + 0.08]], PLAST, 0);
    bloc(at, [[x0 + s * 0.03, yb0, zr0], [x1, yb0 + 0.012, zr0], [x1 - s * 0.03, yb0 + 0.03, za - 0.035], [x0 + s * 0.04, yb0 + 0.025, za], [x0 + s * 0.03, yh, zr0], [x1, yh - 0.012, zr0], [x1 - s * 0.03, yh - 0.035, za - 0.04], [x0 + s * 0.04, yh - 0.03, za - 0.005]], M.retro || teinte, T.carrosserie);
    if (fin) at.quad([x0 + s * 0.042, yb0 + 0.012, zr0 - 0.002], [x1 - s * 0.012, yb0 + 0.02, zr0 - 0.002], [x1 - s * 0.012, yh - 0.02, zr0 - 0.002], [x0 + s * 0.042, yh - 0.012, zr0 - 0.002], '#8ea2b4', T.vitre, [0, 0, -1]);
  }
  if (fin) {
    // joints de portes (de l'épaule au bas de caisse), poignées (un creux sombre, la poignée peinte)
    for (const z of M.portes) for (const k of [2, 3, 4, 5]) decor(at, basse, k, z - 0.005, z + 0.005, 0, 1, 0.003, J, T.carrosserie);
    for (const z of M.poignees) {
      decor(at, basse, 3, z - 0.085, z + 0.085, 0.2, 0.46, 0.004, '#18191c', 0);
      decor(at, basse, 3, z - 0.075, z + 0.075, 0.24, 0.4, 0.014, M.chrome ? CHROME : teinte, T.carrosserie);
    }
    // sous les vitres, un jonc (noir, ou chromé)
    const iv = M.gh.findIndex(g => g[2] === 'vitre' || g[2] === 'montant');
    decor(at, basse, 2, M.gh[iv][0], zPB, 0, 0.45, 0.004, M.chrome ? CHROME : LAQUE, T.carrosserie);
    // l'encadrement des vitres : un liseré noir sous le bandeau de pavillon
    if (!M.sport) decor(at, cr.haute, 2, M.gh[iv][0], M.gh[M.gh.length - 2][0], 0, 0.045, 0.004, LAQUE, T.vitre);
    // les passages de roue : une lèvre autour de l'arche (un élargisseur de plastique noir pour M.bas), qui suit le flanc
    if (!M.sport) for (const za of [M.zAv, M.zAr]) {
      const lw = M.bas ? 0.065 : 0.03, col = M.bas ? PLAST : teinte, ty = M.bas ? 0 : T.carrosserie, n = 12;
      const pt = (a, rr, e) => { const z = za + Math.cos(a) * rr, y = M.rr + Math.sin(a) * rr; let zz = Math.min(basse.zs[basse.zs.length - 1], Math.max(basse.zs[0], z)); const q = surCoque(basse, zz, 4, 0.5, 0); return [q[0] - 0.01 + e, y, z]; };
      for (let i = 0; i < n; i++) {
        const a0 = 0.04 + (Math.PI - 0.08) * i / n, a1 = 0.04 + (Math.PI - 0.08) * (i + 1) / n, am = (a0 + a1) / 2;
        for (const s of [1, -1]) {
          const q = [pt(a0, M.ra - 0.004, 0.012), pt(a1, M.ra - 0.004, 0.012), pt(a1, M.ra + lw, 0.008), pt(a0, M.ra + lw, 0.008)].map(c => [c[0] * s, c[1], c[2]]);
          at.quad(...q, col, ty, [s, 0, 0]);
          const r0 = pt(a0, M.ra - 0.004, -0.03), r1 = pt(a1, M.ra - 0.004, -0.03);
          at.quad(q[0], q[1], [r1[0] * s, r1[1], r1[2]], [r0[0] * s, r0[1], r0[2]], col, ty, [0, -Math.sin(am), -Math.cos(am)]);
        }
      }
    }
    // barres de toit (break, SUV) : deux longerons sur leurs pieds, à 5 cm du pavillon, dont ils suivent la ligne
    if (M.barres || O.coffre) {
      const ih = M.gh.findIndex(g => g[1] != null), ia = M.gh.length - 2, xb = M.wr - 0.05, yA = M.gh[ih][1] + 0.005, yB = M.gh[ia][1] + 0.005;
      const za = M.gh[ih][0] + 0.06, zb = M.gh[ia][0] - 0.08;
      for (const s of [1, -1]) {
        barre(at, [s * xb, yA + 0.04, za], [s * xb, yB + 0.04, zb], 0.016, '#2c2d31', 0);
        for (const [z, y] of [[za + 0.05, yA], [zb - 0.05, yB]]) extra.push(B(0.035, 0.06, 0.09, '#2c2d31', s * xb, y + 0.01, z));
      }
    }
    // le coffre de toit, sur les barres : une coque noire effilée vers l'avant, son couvercle, sa serrure
    if (O.coffre) {
      const ih = M.gh.findIndex(g => g[1] != null), ia = M.gh.length - 2, zc = (M.gh[ih][0] + M.gh[ia][0]) / 2 - 0.1, y0 = Math.max(M.gh[ih][1], M.gh[ia][1]) + 0.075;
      const co = coque(at, [-0.85, -0.8, -0.6, 0.2, 0.6, 0.78, 0.85].map(z => z + zc), (z, i) => {
        const k = [0.5, 0.86, 1, 1, 0.8, 0.5, 0.25][i], hh = [0.16, 0.26, 0.3, 0.3, 0.24, 0.16, 0.1][i], w = 0.36 * k;
        return [[0, y0 + hh], [w * 0.7, y0 + hh - 0.012], [w, y0 + hh * 0.55], [w, y0 + hh * 0.42], [w * 0.8, y0 + 0.01], [0, y0]];
      }, (g, k) => [k === 2 ? '#0e0f11' : '#1a1b1e', k <= 1 ? T.carrosserie : 0], true);
      fond(at, co.A[0], '#1a1b1e', 0, -1); fond(at, co.A[co.A.length - 1], '#1a1b1e', 0, 1);
    }
    // l'attelage : la ferrure sous le bouclier, la boule ; le disque « A » (blanc, la lettre rouge) au bas de la lunette
    if (O.attelage) { const yb0 = cr.yb(cr.zR) + 0.04; extra.push(B(0.05, 0.05, 0.12, '#1c1d20', 0, yb0, cr.zR + 0.01), C(0.012, 0.012, 0.06, 6, '#1c1d20', 0, yb0 + 0.05, cr.zR - 0.035), S(0.025, '#8d9298', 0, yb0 + 0.095, cr.zR - 0.035)); }
    if (O.disqueA) {
      const hz = cr.haute, zl = hz.cles[0], dl = hz.cles[1] - zl, c0 = surCoque(hz, zl + dl * 0.2, 0, 0.82, 0.01), c1 = surCoque(hz, zl + dl * 0.42, 0, 0.82, 0.01), ax = [0.075, 0, 0];
      const pt = (u, w) => [c0[0] + ax[0] * u + (c1[0] - c0[0]) * w, c0[1] + (c1[1] - c0[1]) * w, c0[2] + (c1[2] - c0[2]) * w], n = [0, 0.4, -1];
      at.poly(Array.from({ length: 10 }, (_, i) => pt(Math.cos(i / 10 * TAU), 0.5 + 0.5 * Math.sin(i / 10 * TAU))), '#f1efe8', 0, n);
      const pr = (u, w) => { const q = pt(u, w); return [q[0], q[1] + 0.003, q[2] - 0.004]; };
      for (const [a, b] of [[[-0.45, 0.2], [0, 0.82]], [[0.45, 0.2], [0, 0.82]], [[-0.25, 0.45], [0.25, 0.45]]]) barre(at, pr(...a), pr(...b), 0.007, '#c2262c', 0);
    }
    // essuie-glaces au pied du pare-brise, pot d'échappement, antenne (fouet ou aileron de requin)
    const yPB = ys(zPB) + 0.075, bv = (M.bombe || [0, 0.09])[1];
    for (const x0 of [0.06, -0.5]) barre(at, [x0, yPB, zPB - 0.03 + bv * (1 - x0 * x0 * 1.6)], [x0 + 0.46, yPB + 0.012, zPB - 0.05 + bv * (1 - (x0 + 0.46) * (x0 + 0.46) * 1.6)], 0.009, '#151517', 0);
    if (M.sport) detailsSport(at, extra, cr, M, teinte); // (la Vrille : lame, écopes, ouïes, becquet, diffuseur, échappements)
    else if (!M.elec) extra.push(C(0.034, 0.034, 0.14, 8, '#3a3b3f', 0.42, cr.yb(cr.zR) + 0.07, cr.zR + 0.02, 'z'), C(0.026, 0.026, 0.02, 8, '#0e0f10', 0.42, cr.yb(cr.zR) + 0.07, cr.zR - 0.055, 'z'));
    const zA = M.gh[1][0] + 0.12;
    if (M.antenne === 'aileron') bloc(at, [[0.015, yToit + 0.015, zA - 0.08], [-0.015, yToit + 0.015, zA - 0.08], [-0.015, yToit + 0.015, zA + 0.08], [0.015, yToit + 0.015, zA + 0.08], [0.008, yToit + 0.075, zA - 0.06], [-0.008, yToit + 0.075, zA - 0.06], [-0.008, yToit + 0.02, zA + 0.07], [0.008, yToit + 0.02, zA + 0.07]], M.bas ? '#1d1e22' : teinte, T.carrosserie);
    else if (M.antenne) barre(at, [0.3, yToit + 0.01, zA], [0.3, yToit + 0.32, zA - 0.16], 0.004, '#151517', 0);
  }
  at.detour = null; // l'habitacle reste à sa place
  // l'habitacle, qu'on voit par les vitres : plancher, garnitures, ciel de toit, planche de bord, volant (à gauche, +x),
  // sièges et appuie-têtes, banquette (une fourgonnette : la cloison derrière les sièges)
  // (M.leve : un poste de conduite plus haut, le pick-up, le monospace : le plancher, les sièges, le volant montent d'autant)
  const dy = M.leve || 0, atI = new Atelier(), exI = [];
  const wi = Math.min(W(zPB), W(zLun)) - 0.12, sol = 0.34 + dy, SIEGE = (v & 0x100) ? '#8a7d6a' : '#3a3c42', GARN = '#2f3034';
  if (M.sport) { if (fin) habitacleSport(at, extra, cr, M, teinte); }
  else {
    at.quad([wi, sol, zLun], [-wi, sol, zLun], [-wi, sol, zPB], [wi, sol, zPB], '#26272b', 0, [0, 1, 0]);
    for (const s of [1, -1]) at.quad([s * wi, sol, zLun], [s * wi, sol, zPB], [s * wi, ys(zPB) - 0.02, zPB], [s * wi, ys(zLun) - 0.02, zLun], GARN, 0, [-s, 0, 0]);
    at.quad([wi, yToit - 0.05, zLun], [-wi, yToit - 0.05, zLun], [-wi, yToit - 0.05, zPB], [wi, yToit - 0.05, zPB], '#cfc8bb', 0, [0, -1, 0]);
    at.quad([wi, sol, zLun + 0.02], [-wi, sol, zLun + 0.02], [-wi, ys(zLun), zLun + 0.02], [wi, ys(zLun), zLun + 0.02], GARN, 0, [0, 0, 1]);
    // (la banquette : devant la lunette, à la hauteur de son dossier ; ses appuie-têtes seulement s'ils tiennent dessous)
    const g0 = M.gh[0], g1 = M.gh[1], zVitre = y => g0[0] + (g1[0] - g0[0]) * Math.min(1, Math.max(0, (y - ys(g0[0]) - 0.05) / (g1[1] - ys(g0[0]) - 0.05)));
    const yDash = ys(zPB) - 0.19, zs = zPB - 0.98, zb = Math.min(zPB - 1.71, Math.max(zPB - 1.86, zVitre(1.06 + dy) + 0.5)), appuis = zb - 0.44 > zVitre(1.2 + dy) + 0.03;
    extra.push(B(2 * wi, 0.3, 0.42, '#232428', 0, yDash, zPB - 0.21));
    // un siège : l'assise et ses joues, le dossier incliné, galbé, l'appuie-tête sur ses tiges
    const siege = (x, z, l = 0.5) => {
      if (!fin) { exI.push(B(l, 0.14, 0.5, SIEGE, x, 0.5, z), B(l, 0.6, 0.12, SIEGE, x, 0.86, z - 0.27)); return; }
      const a = l / 2, c = assombrir(SIEGE, 0.86);
      bloc(atI, [[x - a, 0.4, z - 0.24], [x + a, 0.4, z - 0.24], [x + a, 0.42, z + 0.25], [x - a, 0.42, z + 0.25], [x - a + 0.03, 0.55, z - 0.22], [x + a - 0.03, 0.55, z - 0.22], [x + a - 0.04, 0.585, z + 0.23], [x - a + 0.04, 0.585, z + 0.23]], SIEGE, 0);
      bloc(atI, [[x - a, 0.5, z - 0.3], [x + a, 0.5, z - 0.3], [x + a, 0.5, z - 0.17], [x - a, 0.5, z - 0.17], [x - a + 0.05, 1.12, z - 0.44], [x + a - 0.05, 1.12, z - 0.44], [x + a - 0.05, 1.12, z - 0.34], [x - a + 0.05, 1.12, z - 0.34]], SIEGE, 0);
      for (const sx of [1, -1]) bloc(atI, [[x + sx * a, 0.52, z - 0.26], [x + sx * (a - 0.07), 0.52, z - 0.26], [x + sx * (a - 0.07), 0.52, z - 0.14], [x + sx * a, 0.52, z - 0.14], [x + sx * (a - 0.03), 1.0, z - 0.4], [x + sx * (a - 0.09), 1.0, z - 0.4], [x + sx * (a - 0.09), 1.0, z - 0.29], [x + sx * (a - 0.03), 1.0, z - 0.29]], c, 0);
      bloc(atI, [[x - 0.12, 1.15, z - 0.45], [x + 0.12, 1.15, z - 0.45], [x + 0.12, 1.15, z - 0.36], [x - 0.12, 1.15, z - 0.36], [x - 0.1, 1.32, z - 0.455], [x + 0.1, 1.32, z - 0.455], [x + 0.1, 1.32, z - 0.385], [x - 0.1, 1.32, z - 0.385]], SIEGE, 0);
      for (const sx of [0.06, -0.06]) barre(atI, [x + sx, 1.1, z - 0.41], [x + sx, 1.16, z - 0.415], 0.006, '#9a9da3', 0);
    };
    for (const x of [0.37, -0.37]) siege(x, zs);
    if (fin) {
      // la casquette des compteurs, le volant (jante, moyeu, trois branches), l'écran du milieu, la console, le levier
      extra.push(B(0.36, 0.05, 0.16, '#1b1c1f', 0.37, yDash + 0.17, zPB - 0.36));
      const vz = zPB - 0.48, tore = new THREE.TorusGeometry(0.16, 0.016, 5, 14).toNonIndexed(); tore.deleteAttribute('uv');
      exI.push(deplacer(teinter(tore, '#141517'), 0.37, 0.88, vz), C(0.045, 0.045, 0.03, 8, '#1c1d20', 0.37, 0.88, vz + 0.005, 'z'));
      for (const a of [0, 2.2, -2.2]) barre(atI, [0.37, 0.88, vz], [0.37 + Math.sin(a + Math.PI / 2) * 0.15, 0.88 - Math.cos(a + Math.PI / 2) * 0.15, vz], 0.012, '#1c1d20', 0);
      barre(atI, [0.37, 0.88, vz], [0.37, 0.8, vz + 0.22], 0.025, '#1c1d20', 0);
      extra.push(B(0.24, 0.14, 0.02, '#0d0e10', 0, yDash + 0.16, zPB - 0.4), B(0.2, 0.1, 0.005, '#27425e', 0, yDash + 0.16, zPB - 0.412));
      exI.push(B(0.2, 0.2, 0.75, '#1e1f23', 0, sol - dy + 0.1, zs + 0.2), C(0.012, 0.012, 0.11, 6, '#2a2b30', 0, sol - dy + 0.25, zs + 0.3), C(0.024, 0.024, 0.035, 8, '#c4c8cd', 0, sol - dy + 0.32, zs + 0.3));
    } else exI.push(C(0.17, 0.17, 0.035, 8, '#141517', 0.37, 0.88, zPB - 0.48, 'z'));
    if (M.cargo) extra.push(B(2 * wi, yToit - 0.1 - sol, 0.03, '#3a3c42', 0, (yToit - 0.1 + sol) / 2, zs - 0.47));
    else if (!M.places2) {
      if (fin) {
        const l = 2 * wi - 0.1, a = l / 2;
        bloc(atI, [[-a, 0.4, zb - 0.24], [a, 0.4, zb - 0.24], [a, 0.42, zb + 0.24], [-a, 0.42, zb + 0.24], [-a + 0.02, 0.55, zb - 0.22], [a - 0.02, 0.55, zb - 0.22], [a - 0.03, 0.58, zb + 0.22], [-a + 0.03, 0.58, zb + 0.22]], SIEGE, 0);
        bloc(atI, [[-a, 0.5, zb - 0.3], [a, 0.5, zb - 0.3], [a, 0.5, zb - 0.18], [-a, 0.5, zb - 0.18], [-a + 0.02, 1.06, zb - 0.42], [a - 0.02, 1.06, zb - 0.42], [a - 0.02, 1.06, zb - 0.33], [-a + 0.02, 1.06, zb - 0.33]], SIEGE, 0);
        if (appuis) for (const x of [0.42, 0, -0.42]) bloc(atI, [[x - 0.11, 1.07, zb - 0.43], [x + 0.11, 1.07, zb - 0.43], [x + 0.11, 1.07, zb - 0.35], [x - 0.11, 1.07, zb - 0.35], [x - 0.09, x ? 1.22 : 1.15, zb - 0.435], [x + 0.09, x ? 1.22 : 1.15, zb - 0.435], [x + 0.09, x ? 1.22 : 1.15, zb - 0.37], [x - 0.09, x ? 1.22 : 1.15, zb - 0.37]], SIEGE, 0);
      } else exI.push(B(2 * wi - 0.1, 0.14, 0.48, SIEGE, 0, 0.5, zb), B(2 * wi - 0.1, 0.5, 0.12, SIEGE, 0, 0.8, zb - 0.27));
    }
  }
  { const mob = [...atI.geos(), ...exI]; if (dy) for (const g of mob) deplacer(g, 0, dy, 0); extra.push(...mob); }
  // roues : fusionnées à la caisse pour une voiture garée ; à part pour une voiture qui roule (voir plus bas). La Vrille
  // garée : ses étriers aussi
  if (!roule) for (const [x, z] of [[M.xr, M.zAv], [-M.xr, M.zAv], [M.xr, M.zAr], [-M.xr, M.zAr]]) extra.push(deplacer(roueVoiture(M, x > 0 ? 1 : -1, false, z < 0, fin, O.jante).clone(), x, M.rr, z));
  if (!roule && M.sport && fin) for (const z of [M.zAv, M.zAr]) extra.push(deplacer(etriersVoiture(M, z < 0), 0, M.rr, z));
  // les vitres à part : transparentes (MAT_VITRE), on voit l'habitacle
  const lv = at.lots.get(CLE_V), atV = new Atelier();
  at.lots.delete(CLE_V); atV.lots.set(CLE_V, lv);
  const R = { corps: fusion([...at.geos(), ...extra]), vitres: fusion(atV.geos()) };
  if (P0) {
    // la portière : sa tôle et sa vitre, et une contre-porte dedans ; dans le repère de sa charnière
    const z0 = P0.z0, z1 = P0.z1, xi = P0.x - 0.07, yb0 = lin(M.yb), ys0 = lin(M.ys);
    atP.quad([xi, yb0(z1) + 0.12, z1], [xi, yb0(z0) + 0.12, z0], [xi, ys0(z0), z0], [xi, ys0(z1), z1], '#2f3034', 0, [-1, 0, 0]);
    const lp = atP.lots.get(CLE_V), atPV = new Atelier();
    if (lp) { atP.lots.delete(CLE_V); atPV.lots.set(CLE_V, lp); }
    const vers = g => { g.translate(-P0.x, 0, -P0.z1); return g; };
    R.porte = lisser(vers(fusion(atP.geos()))); R.porteVitre = lp ? vers(fusion(atPV.geos())) : null; R.charniere = [P0.x, P0.z1];
  }
  return R;
}
export function voiture(couleur, modele, roule = false, ouvrante = false) {
  const v = parseInt(String(couleur).replace('#', ''), 16) || 0;
  const nom = MODELES[modele] ? modele : modeleDe(v);
  const M = MODELES[nom], cle = nom + couleur + (roule ? ' roule' : '') + (ouvrante ? ' porte' : '');
  let geo = VOITURES.get(cle);
  if (!geo) {
    // ouvrante : la portière du conducteur (avant gauche, +x) à part, pour qu'elle s'ouvre (voitureConduite) ; toujours
    // vue de près (pas de niveau de loin)
    if (ouvrante) { const pres = fabriquer(M, couleur, v, roule, porteVoiture(M), true); geo = { corps: lisser(pres.corps), vitres: pres.vitres, porte: pres.porte, porteVitre: pres.porteVitre, charniere: pres.charniere }; }
    else {
      // le niveau de loin tout de suite ; celui de près à la première approche (affiner : les deux, refaits ensemble)
      // (les vitres : celles du modèle de près, les mêmes pour toutes les couleurs, VITRES_M)
      const loin = fabriquer(M, couleur, v, roule, null, false), g = lisser(loin.corps);
      loin.vitres.dispose();
      const pres = () => { const b = fabriquer(M, couleur, v, roule, null, true); b.vitres.dispose(); return lisser(b.corps); };
      g.userData.affiner = () => {
        g.userData.affiner = null; g.userData.pres = null;
        // (le niveau de loin : le sien, s'il est encore en flottants ; compacté, main.js finir, on le refait)
        let a;
        if (g.attributes.normal.array instanceof Float32Array) { a = g.clone(); a.userData = {}; }
        else { const l = fabriquer(M, couleur, v, roule, null, false); l.vitres.dispose(); a = lisser(l.corps); }
        remplacerGeometrie(g, deuxNiveaux(a, pres()));
      };
      g.userData.pres = pres; // (figer : le niveau de près seul, sans rien changer à cette géométrie)
      let gv = VITRES_M.get(nom);
      if (!gv) { const at = new Atelier(); at.couleur = '#fff'; carrosserie(M, '#fff', at, true); const atV = new Atelier(); atV.lots.set(CLE_V, at.lots.get(CLE_V)); VITRES_M.set(nom, gv = fusion(atV.geos())); }
      // (sa boîte pour les chocs et le stationnement, chocs.js dimsMaillage : celle du modèle de loin, pour toujours ; le
      // niveau de près n'y change rien)
      { const P = g.attributes.position; let w = 0, z0 = 1e9, z1 = -1e9;
        for (let i = 0; i < P.count; i++) { const z = P.getZ(i); z0 = Math.min(z0, z); z1 = Math.max(z1, z); if (P.getY(i) < 0.8) w = Math.max(w, Math.abs(P.getX(i))); }
        g.userData.choc = [w || 0.9, (z1 - z0) / 2, (z1 + z0) / 2]; }
      geo = { corps: g, vitres: gv };
    }
    VOITURES.set(cle, geo);
  }
  // (MAT_LISSE reçoit toujours les ombres, comme le terrain : le même programme, sans variante de plus)
  const m = niveaux(new THREE.Mesh(geo.corps, MAT_LISSE)); m.castShadow = true; m.receiveShadow = true;
  const vitre = new THREE.Mesh(geo.vitres, MAT_VITRE); vitre.renderOrder = 3; m.add(vitre);
  m.userData.verre = vitre; m.userData.verrePorte = null; m.userData.casse = 0; // (les vitres qui éclatent : casserVitres)
  if (geo.porte) {
    // la portière du conducteur, sur sa charnière (à l'avant de la porte) ; elle s'ouvre vers l'extérieur (rotation < 0)
    const ch = new THREE.Group(); ch.position.set(geo.charniere[0], 0, geo.charniere[1]); m.add(ch);
    const pt = new THREE.Mesh(geo.porte, MAT_LISSE); pt.castShadow = true; pt.receiveShadow = true; ch.add(pt);
    if (geo.porteVitre) { const pv = new THREE.Mesh(geo.porteVitre, MAT_VITRE); pv.renderOrder = 3; ch.add(pv); m.userData.verrePorte = pv; }
    m.userData.porte = ch;
  }
  m.userData.vitres = geo.vitres; m.userData.corps = geo.corps;
  m.userData.nom = nom; m.userData.couleur = couleur; m.userData.poste = posteVoiture(M);
  if (roule) {
    // ses phares (allumés la nuit : main.js), au milieu des optiques de la face avant et de l'arrière
    const O = placeOptiques(M);
    m.userData.phares = eclairage(M.phares || O.lampes, m);
    // un essieu : ses deux roues, autour de son axe (géométrie partagée par modèle)
    const jante = options(M, v).jante;
    let ge = ESSIEUX.get(nom + jante);
    if (!ge) { const paire = fin => fusion([deplacer(roueVoiture(M, 1, false, false, fin, jante).clone(), M.xr, 0, 0), deplacer(roueVoiture(M, -1, false, false, fin, jante).clone(), -M.xr, 0, 0)]); ge = deuxNiveaux(lisser(paire(false)), lisser(paire(true))); ESSIEUX.set(nom + jante, ge); }
    m.userData.essieux = [M.zAv, M.zAr].map(z => { const e = niveaux(new THREE.Mesh(ge, MAT_LISSE)); e.position.set(0, M.rr, z); e.castShadow = true; e.receiveShadow = true; m.add(e); return e; });
    m.userData.rayon = M.rr;
  }
  // feux stop et clignotants, éteints (donc sans coût de dessin) tant qu'ils ne servent pas ; géométries partagées par modèle
  let gf = FEUX.get(nom);
  if (!gf) {
    const a = { stop: new Atelier(), g: new Atelier(), d: new Atelier() };
    (M.sport ? optiquesSport : optiques)(null, carrosserie(M, '#fff', new Atelier()), M, 0.014, a);
    gf = { stop: fusion(a.stop.geos()), g: fusion(a.g.geos()), d: fusion(a.d.geos()) };
    FEUX.set(nom, gf);
  }
  const f = {};
  for (const k of ['stop', 'g', 'd']) { f[k] = new THREE.Mesh(gf[k], k === 'stop' ? MAT_STOP : MAT_CLIGNO); f[k].visible = false; m.add(f[k]); }
  m.userData.feux = f;
  return m;
}

/* Les vitres d'une voiture qui éclatent (Teddy, 23/12/2026 : « ils peuvent éclater éventuellement » ; main.js : eclater,
   sur un gros choc entre deux véhicules). Quatre vitres : le pare-brise, la lunette, le côté gauche (+x, celui du
   conducteur) et le côté droit ; ce qui est cassé est noté sur le maillage de la voiture (userData.casse, un masque) et la
   suit (prise, laissée, enregistrée : main.js). Une vitre cassée n'est plus dessinée : ses triangles vides (leurs trois
   indices sur un même sommet), dans une copie de la géométrie des vitres à cette voiture seule, faite au premier éclat
   (celle du modèle est partagée par toutes ses pareilles ; une cinquantaine de sommets). Rien de plus à dessiner, la même
   matière ; les quatre cassées, le maillage des vitres est caché. Une vitre de côté : celle dont la facette regarde de
   côté (la vitre de portière du conducteur, à part sur sa charnière, est cachée avec le côté gauche) ; sinon, devant ou
   derrière le milieu des vitres. */
export const VITRES = { av: 1, ar: 2, g: 4, d: 8 };
// corps : le maillage d'une voiture (voiture()) ; masque : les vitres à casser ; centre : un THREE.Vector3 qui reçoit le
// milieu de ce qui vient de casser (repère de la voiture). Rend le masque de ce qui vient de casser (0 : rien de neuf).
export function casserVitres(corps, masque, centre) {
  const u = corps.userData, verre = u.verre;
  if (!verre) return 0;
  const neuf = masque & ~u.casse & 15;
  if (!neuf) return 0;
  let g = verre.geometry;
  if (!g.userData.aSoi) {
    g = g.clone(); g.userData = { aSoi: true }; // (clone : le userData de la géométrie partagée, three.js ; le sien)
    if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i)); // (pas encore indexée : main.js, finir)
    verre.geometry = g;
  }
  const P = g.attributes.position.array, I = g.index.array;
  let z0 = Infinity, z1 = -Infinity;
  for (let i = 2; i < P.length; i += 3) { if (P[i] < z0) z0 = P[i]; if (P[i] > z1) z1 = P[i]; }
  const zm = (z0 + z1) / 2;
  let sx = 0, sy = 0, sz = 0, n = 0;
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
    if (a === b) continue; // (déjà cassée)
    const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const cx = (P[a] + P[b] + P[c]) / 3, cy = (P[a + 1] + P[b + 1] + P[c + 1]) / 3, cz = (P[a + 2] + P[b + 2] + P[c + 2]) / 3;
    const v = Math.abs(nx) > 0.6 * Math.hypot(nx, ny, nz) ? (cx > 0 ? VITRES.g : VITRES.d) : cz > zm ? VITRES.av : VITRES.ar;
    if (!(v & neuf)) continue;
    I[t + 1] = I[t + 2] = I[t];
    sx += cx; sy += cy; sz += cz; n++;
  }
  g.index.needsUpdate = true;
  if ((neuf & VITRES.g) && u.verrePorte) {
    // (la vitre de la portière du conducteur : son milieu compte aussi, dans le repère de la voiture)
    u.verrePorte.visible = false;
    const B = u.verrePorte.geometry.boundingSphere || (u.verrePorte.geometry.computeBoundingSphere(), u.verrePorte.geometry.boundingSphere);
    sx += B.center.x + u.porte.position.x; sy += B.center.y; sz += B.center.z + u.porte.position.z; n++;
  }
  u.casse |= neuf;
  if (u.casse === 15) verre.visible = false;
  if (centre) { if (n) centre.set(sx / n, sy / n, sz / n); else centre.set(0, 1.2, 0); }
  return neuf;
}
// les vitres remises (une voiture de la départementale ou du château qui revient au bout de sa route : une autre voiture)
export function reparerVitres(corps) {
  const u = corps.userData;
  if (!u.casse) return;
  u.casse = 0;
  jeterVitres(corps); u.verre.geometry = u.vitres; u.verre.visible = true;
  if (u.verrePorte) u.verrePorte.visible = true;
}
// la copie des vitres d'une voiture qui quitte le monde (prise, laissée : sa jumelle a la sienne), rendue à la carte graphique
export function jeterVitres(corps) { const v = corps && corps.userData.verre; if (v && v.geometry.userData.aSoi) v.geometry.dispose(); }

/* La bâche de la Vrille, cachée dans sa grange (monde.js : grangeDuMoulin ; Teddy, 01/12/2026 : « tu vas aussi cacher une
   bagnole de sport ultra bien configurée quelque part ») : une vieille bâche de toile kaki jetée sur elle, de la poupe
   jusqu'à l'essieu avant ; son bord, roulé, laisse voir le nez jaune, les phares et la lame (ce qui intrigue quand on passe
   la tête par la porte). Elle suit le dessus de la voiture à 4 cm (le pavillon, le capot, la poupe), tombe tout droit du
   pavillon aux épaules par-dessus les vitres, bombe sur les rétroviseurs, pend jusqu'à 30 ou 40 cm du sol, avec des plis
   (son propre tirage au sort). Repère de la voiture ; à fusionner (une géométrie). tasHousse : la même, tirée et tombée en
   tas (main.js : la bâche qu'on retire). */
const KAKI = '#a69f80';
export function housseSport(couleur = KAKI) {
  const M = MODELES.sport, W = lin(M.W), ys = lin(M.ys), yt = lin(M.yt), r = hasard(4711), at = new Atelier();
  const gh = M.gh, zLun = gh[0][0], zPB = gh[gh.length - 1][0], zm = zPB - 0.2, zA = 1.26;
  const h = i => gh[i][1] ?? ys(gh[i][0]) + 0.05;
  const toit = z => { for (let i = 1; i < gh.length; i++) if (z <= gh[i][0]) return h(i - 1) + (h(i) - h(i - 1)) * (z - gh[i - 1][0]) / (gh[i][0] - gh[i - 1][0]); return h(gh.length - 1); };
  const zs = [];
  for (let z = M.zs[0] - 0.04; z < zA - 0.05; z += 0.18) zs.push(z);
  zs.push(zA);
  const pli = zs.map(() => [r() - 0.5, r() - 0.5, r() - 0.5]);
  const co = coque(at, zs, (z, i) => {
    // (le dessus : le plus haut de la carrosserie à 12 cm près, pour passer sur le becquet ; une bosse sur chaque rétroviseur)
    const sous = z > zLun && z < zPB, y0 = Math.max(yt(z - 0.12), yt(z), yt(z + 0.12), sous ? toit(z) : 0) + 0.05, s = ys(z), [a, b, c] = pli[i];
    const w = W(z) + 0.04, wt = sous ? M.wr + 0.05 : W(z) * 0.6;
    return [[0, y0], [wt * 0.75, y0 - 0.012], [wt, y0 - 0.05], [w + 0.012 * b, Math.min(s + 0.03, y0 - 0.06)], [w + 0.03 + 0.015 * c, s - 0.2], [w + 0.05 + 0.025 * b, 0.36 + 0.07 * a]];
  }, () => [couleur, 0], false);
  fond(at, co.A[0], couleur, 0, -1);
  // une bosse de toile sur chaque rétroviseur (voiture : sur la portière, 20 cm devant le pied du pare-brise)
  { const ym = ys(zm) + 0.1, wm = W(zm);
    for (const s of [1, -1]) bloc(at, [[s * (wm - 0.08), ym - 0.09, zm - 0.12], [s * (wm + 0.22), ym - 0.09, zm - 0.12], [s * (wm + 0.22), ym - 0.09, zm + 0.13], [s * (wm - 0.08), ym - 0.09, zm + 0.13],
      [s * (wm - 0.06), ym + 0.1, zm - 0.07], [s * (wm + 0.17), ym + 0.085, zm - 0.07], [s * (wm + 0.17), ym + 0.085, zm + 0.09], [s * (wm - 0.06), ym + 0.1, zm + 0.09]], couleur, 0); }
  // le bord roulé, à l'avant
  const A = co.A[co.A.length - 1], sombre = assombrir(couleur, 0.82);
  for (let i = 0; i < A.length - 1; i++) barre(at, [A[i][0], A[i][1] + 0.01, A[i][2] - 0.02], [A[i + 1][0], A[i + 1][1] + 0.01, A[i + 1][2] - 0.02], 0.035, sombre, 0);
  return fusion(at.geos());
}
export function tasHousse(couleur = KAKI) {
  const L = [], r = hasard(4712);
  for (const [x, z, rx, ry, rz] of [[0, 0, 0.55, 0.2, 0.4], [0.42, 0.18, 0.4, 0.16, 0.34], [-0.38, -0.1, 0.42, 0.15, 0.36], [0.1, -0.32, 0.38, 0.12, 0.3], [-0.12, 0.34, 0.36, 0.13, 0.28], [0.55, -0.22, 0.26, 0.09, 0.24]]) {
    const g = S(1, couleur, 0, 0, 0, rx, ry, rz, 1);
    g.rotateY((r() - 0.5) * 1.2);
    L.push(deplacer(g, x, ry * 0.7, z));
  }
  L.push(B(1.1, 0.025, 0.5, assombrir(couleur, 0.85), 0.2, 0.012, 0.42, 0.3));
  return fusion(L);
}
