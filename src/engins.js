// Modèles du tracteur, du van de livraison et des voitures (géométrie low poly, roues séparées pour tourner).
import * as THREE from 'three';
import { B, C, S, T, MAT, MAT_VITRE, fusion, teinter, deplacer, compacter, texturePeinte, RENDU } from './modeles.js';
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
  const A = zs.map((z, i) => {
    const H = demi(z, i);
    return [...H, ...H.slice(1).reverse().map(([x, y]) => [-x, y])].map(([x, y]) => [x, y, z]);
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
export function surCoque(co, z, k, v, e = 0, g = -1) {
  const { A, zs } = co;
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
export function decor(at, co, k, z0, z1, v0, v1, e, col, ty) {
  const zs = co.zs, coupes = [z0, ...zs.filter(z => z > z0 + 1e-4 && z < z1 - 1e-4), z1];
  for (let i = 0; i < coupes.length - 1; i++) {
    const a = coupes[i], b = coupes[i + 1], zm = (a + b) / 2;
    let g = 0; while (g < zs.length - 2 && zm > zs[g + 1]) g++;
    const C4 = [[a, v0], [b, v0], [b, v1], [a, v1]];
    const q = C4.map(([z, v]) => surCoque(co, z, k, v, e, g)), r = surCoque(co, a, k, v0, 0, g);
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
  g = fusion(at.geos());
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
export function roues(groupe, g, xAr, yAr, zAr, xAv, yAv, zAv, xPivot = xAv) {
  const mk = (geo, parent, x, y, z) => { const m = new THREE.Mesh(geo, MAT); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; };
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
   phares tournés vers l'avant, [x, y, z, halo] par paire (la rampe sur le toit du tracteur), facultatif } ;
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
   Un gros tracteur de compétition, orange, sans marque ni modèle réel (Teddy, 01/12/2026 : « tu vas remettre le tracteur à
   sa taille d'origine, j'ai l'impression qu'il a diminué, c'est ridicule. on veut un gros tracteur de compet ») : roues
   arrière de 1,86 m (pneus de 60 cm à crampons profonds en chevrons, jantes orange et leur couronne de boulons, voie de
   2,04 m), avant de 1,3 m (46 cm) sous des garde-boue qui braquent avec elles, 2,45 m d'empattement ; 5,4 m de long,
   2,76 m de large aux garde-boue, 3,6 m au gyrophare. Capot long et musclé (coque en sections, son bossage noir et sa prise
   d'air, liserés blancs), calandre et ses deux phares, deux cheminées d'échappement chromées, masses avant en valise
   (orange et noir), garde-boue arrière larges barrés d'une bande noire, livrée de course : le numéro 49 (l'Anjou) sur
   des plaques blanches aux flancs du capot et sur le toit. Poste de conduite ouvert : trois marches et deux prises à
   gauche (la main courante sur le garde-boue, la poignée au flanc du tableau de bord : gestes.js, MONTEES.tracteur, d'après
   montee), le réservoir à droite, siège suspendu, tableau de bord, leviers, pédales ; arceau de sécurité à deux montants
   et toit pare-soleil (dessus : la rampe de phares, le gyrophare) ; relevage trois points, plateau arrière pour les
   cartons, chape d'attelage (remorque.js : ATT_Z). Ses roues avaient 1,56 m jusqu'au 28/11/2026, puis 1,16 m (un tracteur
   vigneron étroit) jusqu'au 01/12/2026.
   Repère : avant vers +z, +x à gauche, origine au sol (l'essieu arrière 0,9 m derrière, l'avant 1,55 m devant). */

// Pneu agricole : bande de roulement à crampons en chevrons, épaules arrondies, gros flanc, jante peinte en retrait à
// voile (une facette sur deux plus sombre : on la voit tourner), moyeu et écrous. Centre à l'origine, axe x, face
// extérieure du côté de `cote` ; nc crampons par moitié de bande. o (facultatif ; sans rien, le pneu de l'enjambeur) :
// crampon, la demi-épaisseur des crampons (plus gros, ils dépassent d'autant) ; jante, sa couleur ; rj, le rayon de la
// jante rapporté à celui du pneu (un gros pneu a plus de flanc) ; course : une couronne de boulons sur le bord de la
// jante, le moyeu et ses écrous chromés.
const PNEUS = new Map();
export function pneuAgricole(r, l, n, cote, nc, o = {}) {
  const cle = [r, l, n, cote, nc, o.crampon, o.jante, o.rj, o.course].join();
  if (PNEUS.has(cle)) return PNEUS.get(cle);
  const at = new Atelier(), h = l / 2, PN = '#1c1c20', FL = '#26262b', JA = o.jante ?? '#efe3c6', MO = o.course ? '#d6dadf' : '#3b3d44';
  const P = (x, rr, a) => [x * cote, Math.cos(a) * rr, Math.sin(a) * rr], X = [cote, 0, 0];
  const rf = r * 0.9, rj = r * (o.rj ?? 0.6), rv = Math.min(r * 0.44, rj * 0.74); // épaule, bord de jante, voile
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
  // (course) la couronne de boulons sur le bord de la jante, contre le flanc
  if (o.course) for (let i = 0; i < 16; i++) { const a = (i + 0.5) / 16 * TAU; barre(at, P(h * 0.93, rj * 1.05, a), P(h * 0.93 + 0.03, rj * 1.05, a), 0.014, '#d6dadf', T.carrosserie); }
  // crampons : sur chaque moitié de la bande, une barre en biais du milieu vers l'épaule ; les deux moitiés décalées,
  // la pointe du chevron en avant quand la roue avance
  const da = h * 0.9 / r, ec = o.crampon ?? 0.026, c0 = o.crampon ? ec * 0.85 : 0.022, c1 = o.crampon ? ec * 1.2 : 0.03;
  for (let i = 0; i < nc; i++) for (const s of [1, -1]) {
    const a = (i + (s > 0 ? 0 : 0.5)) / nc * TAU;
    barre(at, P(s * h * 0.06, r + c0, a), P(s * h * 0.97, rf + c1, a - da), ec, '#29251f', 0); // (un peu de terre dans les crampons)
  }
  const g = fusion(at.geos());
  PNEUS.set(cle, g);
  return g;
}

// Un numéro de course en sept segments, un peu penché (une police de plaque, rien de plus) : texte (des chiffres), centré
// en o ; u, la droite du lecteur, v, le haut (vecteurs unités) ; des chiffres de hc de haut, tournés vers ext
const SEGMENTS = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];
function numero(at, texte, o, u, v, hc, col, ext) {
  const w = hc * 0.56, e = hc * 0.15, ecart = hc * 0.24, L = texte.length * (w + ecart) - ecart;
  const P = (x, y) => { x += y * 0.16; return [o[0] + u[0] * x + v[0] * y, o[1] + u[1] * x + v[1] * y, o[2] + u[2] * x + v[2] * y]; };
  const rect = (x0, y0, x1, y1) => at.quad(P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1), col, 0, ext);
  for (let i = 0; i < texte.length; i++) {
    const s = SEGMENTS[+texte[i]], x = -L / 2 + i * (w + ecart), y = hc / 2;
    if (s.includes('a')) rect(x, y - e, x + w, y);
    if (s.includes('g')) rect(x, -e / 2, x + w, e / 2);
    if (s.includes('d')) rect(x, -y, x + w, -y + e);
    if (s.includes('f')) rect(x, 0, x + e, y);
    if (s.includes('e')) rect(x, -y, x + e, 0);
    if (s.includes('b')) rect(x + w - e, 0, x + w, y);
    if (s.includes('c')) rect(x + w - e, -y, x + w, 0);
  }
}
// une plaque de course (un rectangle aux coins coupés) de l sur ht, centrée en o ; même repère que numero
function plaqueCourse(at, o, u, v, l, ht, col, ext) {
  const a = l / 2, b = ht / 2, c = Math.min(a, b) * 0.3;
  const P = (x, y) => [o[0] + u[0] * x + v[0] * y, o[1] + u[1] * x + v[1] * y, o[2] + u[2] * x + v[2] * y];
  at.poly([P(-a + c, -b), P(a - c, -b), P(a, -b + c), P(a, b - c), P(a - c, b), P(-a + c, b), P(-a, b - c), P(-a, -b + c)], col, 0, ext);
}
// Le garde-boue d'une roue avant, dans le repère de son pivot de direction (la roue au centre : il braque et penche avec
// elle, sans tourner avec elle) : un arc au-dessus du pneu (R, son rayon ; l, sa largeur), son dessous, ses rebords, et
// son bras jusqu'à la fusée, du côté intérieur (-cote). Géométrie partagée par tous les tracteurs.
const GARDE_BOUE_AV = new Map();
function gardeBoueAvant(cote, R, l, col) {
  const cle = [cote, R, l, col].join();
  if (GARDE_BOUE_AV.has(cle)) return GARDE_BOUE_AV.get(cle);
  const at = new Atelier(), h = l / 2, arc = [], k = (R - 0.06) / R;
  for (let i = 0; i <= 10; i++) { const f = (15 + i * 12.5) * Math.PI / 180; arc.push([Math.cos(f) * R, Math.sin(f) * R, f]); }
  for (let i = 0; i < arc.length - 1; i++) {
    const [za, ya, fa] = arc[i], [zb, yb] = arc[i + 1], n = [0, Math.sin(fa), Math.cos(fa)];
    at.quad([-h, ya, za], [h, ya, za], [h, yb, zb], [-h, yb, zb], col, T.carrosserie, n);
    at.quad([-h, ya - 0.015, za], [h, ya - 0.015, za], [h, yb - 0.015, zb], [-h, yb - 0.015, zb], '#2b2c31', 0, [0, -n[1], -n[2]]);
    for (const s of [1, -1]) at.quad([s * h, ya, za], [s * h, yb, zb], [s * h, yb * k, zb * k], [s * h, ya * k, za * k], '#1e1e22', T.carrosserie, [s, 0, 0]);
  }
  barre(at, [-cote * (h + 0.025), R - 0.03, -0.06], [-cote * (h + 0.06), 0.1, -0.06], 0.022, '#2b2b30', 0);
  const g = fusion(at.geos());
  GARDE_BOUE_AV.set(cle, g);
  return g;
}

export function tracteur() {
  const groupe = new THREE.Group();
  const caisse = new THREE.Group(); groupe.add(caisse);
  const OR = '#e8742a', GRIS = '#3b3d44', FONCE = '#2b2c31', NOIR = '#1e1e22', BLANC = '#f6f4ee', CHROME = '#d6dadf', ACIER = '#2b2b30';
  const PEINT = T.carrosserie, TERREUX = '#4a4641';
  const at = new Atelier(), corps = [];
  const peint = (g, c = OR) => teinter(g, c, PEINT), chrome = g => teinter(g, CHROME, PEINT);
  // les cotes : les roues (rayon, crampons compris, et hauteur de l'essieu ; demi-voie ; largeur du pneu ; position le
  // long), le plancher du poste, le dessus des trois marches et leur milieu (le long), le dessous du toit, l'arceau
  const RAR = 0.93, XAR = 1.02, LAR = 0.6, ZAR = -0.9, RAV = 0.65, XAV = 0.95, LAV = 0.46, ZAV = 1.55;
  const F = 1.54, MARCHES = [0.42, 0.8, 1.18], ZM = 0.24, YT = F + 1.82, ZA = -1.2;

  /* -- capot : sections de la planche de bord (z = 0,28) à la calandre (z = 2,42) ; il s'affine et s'abaisse vers
     l'avant ; son bossage noir court sur le dessus, bordé d'un liseré blanc */
  const zs = [0.28, 0.5, 1.6, 1.95, 2.25, 2.42], YB = 1.12;
  const sec = z => { const t = Math.max(0, z - 1.6) / 0.82; return { w: 0.5 - 0.06 * t, yt: 2.06 - 0.11 * t, b: 0.06 - 0.025 * t }; };
  const capot = coque(at, zs, z => {
    const { w, yt, b } = sec(z);
    return [[0, yt + b], [0.19, yt + b], [0.25, yt], [w - 0.13, yt], [w - 0.035, yt - 0.05], [w, yt - 0.16], [w, YB + 0.12], [w - 0.04, YB]];
  }, (g, k) => k < 2 ? [NOIR, PEINT] : k === 6 ? [FONCE, PEINT] : [OR, PEINT], false);
  decor(at, capot, 2, 0.28, 2.42, 0, 0.1, 0.003, BLANC, PEINT);
  // calandre : fond sombre, lamelles, cadre chromé en bas ; deux phares rectangulaires en haut, leur entourage chromé
  const { w: wc, yt: ytc } = sec(2.42), zc = 2.42 + 0.004;
  fond(at, capot.A[capot.A.length - 1], '#1d1e22', 0, 1);
  for (let y = YB + 0.1; y < ytc - 0.32; y += 0.06) plaque(at, -(wc - 0.09), wc - 0.09, y, y + 0.022, zc, 1, '#56595f', PEINT);
  plaque(at, -(wc - 0.05), wc - 0.05, YB + 0.04, YB + 0.075, zc + 0.002, 1, CHROME, PEINT);
  for (const s of [1, -1]) {
    plaque(at, s * 0.13, s * 0.39, ytc - 0.3, ytc - 0.12, zc + 0.002, 1, CHROME, PEINT);
    plaque(at, s * 0.15, s * 0.37, ytc - 0.28, ytc - 0.14, zc + 0.005, 1, '#f4efe2', T.vitre);
  }
  // ouïes à l'avant des flancs ; la bande sombre du bas des flancs et son liseré blanc
  decor(at, capot, 5, 1.78, 2.32, 0.1, 0.66, 0.004, '#1d1e22', 0);
  for (let z = 1.82; z < 2.28; z += 0.065) decor(at, capot, 5, z, z + 0.024, 0.1, 0.66, 0.008, '#4a4c54', PEINT);
  decor(at, capot, 5, 0.28, 2.42, 0.84, 1, 0.003, FONCE, PEINT);
  decor(at, capot, 5, 0.28, 2.42, 0.78, 0.81, 0.003, BLANC, PEINT);
  fond(at, capot.A[0], OR, PEINT, -1);
  // le numéro de course aux flancs du capot (une plaque blanche, des chiffres noirs ; lisible des deux côtés)
  for (const s of [1, -1]) {
    const u = [0, 0, -s], v = [0, 1, 0], ext = [s, 0, 0];
    plaqueCourse(at, [s * 0.504, 1.6, 0.98], u, v, 0.74, 0.46, BLANC, ext);
    numero(at, '49', [s * 0.508, 1.6, 0.98], u, v, 0.34, NOIR, ext);
  }
  // une prise d'air sur le bossage, sa bouche sombre vers l'avant ; à droite, le bouchon de remplissage d'huile
  {
    const y0 = 2.118;
    bloc(at, [[-0.15, y0, 0.62], [0.15, y0, 0.62], [0.15, y0, 1.08], [-0.15, y0, 1.08], [-0.12, y0, 0.66], [0.12, y0, 0.66], [0.12, y0 + 0.11, 1.06], [-0.12, y0 + 0.11, 1.06]], NOIR, PEINT);
    plaque(at, -0.11, 0.11, y0 + 0.012, y0 + 0.098, 1.07, 1, '#141518', 0);
  }
  corps.push(chrome(C(0.05, 0.05, 0.04, 8, CHROME, -0.33, 2.08, 0.5)));

  /* -- deux cheminées d'échappement chromées, de part et d'autre du bossage : la bride, le pare-chaleur et ses colliers, le
     tube ouvert, le clapet (particules.js : la fumée sort de leur bout, echappements) */
  const XE = 0.33, ZE = 1.25, YE = 3.24;
  for (const s of [1, -1]) {
    const x = s * XE;
    corps.push(C(0.1, 0.1, 0.05, 10, FONCE, x, 2.085, ZE, 'y', 0, 1));
    corps.push(chrome(C(0.068, 0.068, YE - 2.1, 10, CHROME, x, (YE + 2.1) / 2, ZE, 'y', 0, 0)), C(0.056, 0.056, 0.01, 10, '#141518', x, YE - 0.03, ZE));
    corps.push(C(0.088, 0.088, 0.5, 10, '#3d3f45', x, 2.4, ZE, 'y', 0, 1));
    for (const y of [2.2, 2.6]) corps.push(chrome(C(0.094, 0.094, 0.03, 10, CHROME, x, y, ZE, 'y', 0, 1)));
    const ch = B(0.15, 0.012, 0.15, '#26272b'); ch.rotateX(0.5); corps.push(deplacer(ch, x, YE + 0.03, ZE - 0.02));
  }

  /* -- dessous : moteur, carter, support avant, essieu avant ; les masses avant en valise (une sur deux orange), leurs
     poignées, la barre d'appui chromée, le crochet */
  corps.push(B(0.62, 0.55, 1.95, GRIS, 0, 0.92, 1.28), B(0.5, 0.22, 1.2, TERREUX, 0, 0.56, 1.15));
  corps.push(B(0.6, 0.5, 0.55, GRIS, 0, 0.93, 2.22));
  corps.push(B(1.5, 0.14, 0.18, TERREUX, 0, RAV - 0.02, ZAV), C(0.09, 0.09, 0.34, 8, FONCE, 0, RAV + 0.08, ZAV, 'z'));
  corps.push(B(0.96, 0.12, 0.5, FONCE, 0, 0.74, 2.72));
  for (let i = 0; i < 9; i++) {
    const x = -0.42 + i * 0.105;
    corps.push(i % 2 ? B(0.095, 0.52, 0.44, NOIR, x, 1.06, 2.72) : peint(B(0.095, 0.52, 0.44, OR, x, 1.06, 2.72)));
    corps.push(B(0.05, 0.06, 0.04, '#141518', x, 1.18, 2.955));
  }
  corps.push(chrome(C(0.028, 0.028, 1.0, 8, CHROME, 0, 1.35, 2.72, 'x')));
  corps.push(B(0.16, 0.1, 0.2, FONCE, 0, 0.62, 2.98), C(0.03, 0.03, 0.18, 6, '#9a9da3', 0, 0.62, 3.02));

  /* -- transmission, pont arrière et ses trompettes ; réservoir à droite ; plancher ; trois marches à gauche (dessus à
     0,42, 0,80 et 1,18 m : gestes.js, MONTEES.tracteur), leurs montants, la main courante sur le garde-boue et la poignée
     au flanc du tableau de bord ; pédales, leviers */
  corps.push(B(0.72, 0.74, 1.5, GRIS, 0, 1.13, -0.5));
  corps.push(C(0.27, 0.27, 0.52, 12, TERREUX, 0, RAR, ZAR, 'x'));
  for (const s of [1, -1]) corps.push(C(s > 0 ? 0.18 : 0.13, s > 0 ? 0.13 : 0.18, 0.46, 10, TERREUX, s * 0.49, RAR, ZAR, 'x'));
  corps.push(peint(B(0.32, 0.52, 0.56, NOIR, -0.84, 1.02, 0.36), NOIR), chrome(C(0.055, 0.055, 0.05, 8, CHROME, -0.84, 1.3, 0.5)));
  corps.push(peint(B(1.32, 0.06, 1.6, FONCE, 0, F - 0.03, -0.44), FONCE));
  for (let z = -1.14; z < 0.3; z += 0.13) corps.push(B(1.18, 0.012, 0.025, '#4a4c54', 0, F + 0.006, z));
  for (const y of MARCHES) {
    corps.push(B(0.32, 0.04, 0.26, GRIS, 0.78, y - 0.02, ZM));
    for (let k = -1; k <= 1; k++) corps.push(B(0.28, 0.006, 0.02, '#5a5d66', 0.78, y + 0.002, ZM + k * 0.07));
  }
  for (const dz of [-0.14, 0.14]) corps.push(B(0.035, F - 0.34, 0.035, ACIER, 0.93, (F + 0.34) / 2, ZM + dz));
  barre(at, [0.78, 1.55, -0.04], [0.78, 2.42, -0.3], 0.018, ACIER, 0);
  barre(at, [0.78, 2.42, -0.3], [0.78, 1.94, -0.56], 0.018, ACIER, 0);
  barre(at, [0.36, F + 0.18, 0.3], [0.36, F + 0.56, 0.27], 0.016, ACIER, 0);
  for (const s of [1, -1]) { const p = B(0.1, 0.02, 0.14, '#4a4c54'); p.rotateX(-0.6); corps.push(deplacer(p, s * 0.17, F + 0.09, -0.08)); }
  for (const [x, z, c] of [[0.36, -0.5, '#d23a2a'], [0.32, -0.36, '#e0b13a'], [-0.34, -0.45, ACIER]]) {
    barre(at, [x, F, z], [x + 0.02, F + 0.48, z + 0.06], 0.012, ACIER, 0);
    corps.push(C(0.032, 0.032, 0.05, 8, c, x + 0.02, F + 0.5, z + 0.06));
  }

  /* -- planche de bord : capot de colonne, compteurs tournés vers le conducteur, colonne de direction */
  bloc(at, [[-0.3, F, 0.0], [0.3, F, 0.0], [0.3, F, 0.3], [-0.3, F, 0.3], [-0.21, F + 0.5, 0.03], [0.21, F + 0.5, 0.03], [0.21, F + 0.5, 0.24], [-0.21, F + 0.5, 0.24]], OR, PEINT);
  {
    const n = [0, 0.42, -1], q = (x, y, z) => [x, y, z];
    at.quad(q(-0.2, F + 0.26, 0.0), q(0.2, F + 0.26, 0.0), q(0.2, F + 0.48, 0.02), q(-0.2, F + 0.48, 0.02), '#1d1f24', 0, n);
    for (const x of [-0.09, 0.09]) at.poly(Array.from({ length: 8 }, (_, i) => [x + Math.cos(i / 8 * TAU) * 0.06, F + 0.37 + Math.sin(i / 8 * TAU) * 0.06, -0.004]), '#e8e4dc', 0, n);
  }
  barre(at, [0, F + 0.38, 0.04], [0, F + 0.63, -0.15], 0.03, '#222', 0);

  /* -- garde-boue arrière, larges : un arc au-dessus de chaque roue (orange, barré d'une bande noire), son dessous, son
     rebord ; sa joue intérieure jusqu'au plancher ; le phare de travail dessus, vers l'arrière ; les feux arrière sur une
     patte, derrière lui (rouge, orange et blanc : le stop et le recul s'y allument) */
  const R = 1.05, xi = 0.68, xo = 1.38, arc = [];
  for (let i = 0; i <= 14; i++) { const f = (25 + i * 150 / 14) * Math.PI / 180; arc.push([ZAR + R * Math.cos(f), RAR + R * Math.sin(f), f]); }
  for (const s of [1, -1]) {
    for (let i = 0; i < arc.length - 1; i++) {
      const [za, ya, fa] = arc[i], [zb, yb] = arc[i + 1], n = [0, Math.sin(fa), Math.cos(fa)];
      for (const [x0, x1, c] of [[xi, 0.95, OR], [0.95, 1.12, NOIR], [1.12, xo, OR]]) at.quad([s * x0, ya, za], [s * x1, ya, za], [s * x1, yb, zb], [s * x0, yb, zb], c, PEINT, n);
      at.quad([s * xi, ya - 0.02, za], [s * xo, ya - 0.02, za], [s * xo, yb - 0.02, zb], [s * xi, yb - 0.02, zb], FONCE, 0, [0, -n[1], -n[2]]);
      const ra = (R - 0.08) / R;
      at.quad([s * xo, ya, za], [s * xo, yb, zb], [s * xo, RAR + (yb - RAR) * ra, ZAR + (zb - ZAR) * ra], [s * xo, RAR + (ya - RAR) * ra, ZAR + (za - ZAR) * ra], NOIR, PEINT, [s, 0, 0]);
    }
    const joue = arc.filter(([, y]) => y > F).map(([z, y]) => [s * xi, y, z]);
    at.poly([...joue, [s * xi, F, joue[joue.length - 1][2]], [s * xi, F, joue[0][2]]], OR, PEINT, [-s, 0, 0]);
    corps.push(B(0.14, 0.1, 0.09, ACIER, s * 1.18, 1.85, -1.52), teinter(B(0.11, 0.07, 0.01, '#f4efe2', s * 1.18, 1.85, -1.57), '#f4efe2', T.vitre));
    corps.push(B(0.03, 0.18, 0.03, ACIER, s * 1.24, 1.06, -1.95), B(0.28, 0.1, 0.06, '#24262a', s * 1.24, 1.12, -1.99));
    for (const [dx, c] of [[0.08, '#9a1820'], [0, '#d07a22'], [-0.08, '#d9d6cc']]) corps.push(B(0.07, 0.07, 0.01, c, s * (1.24 + dx), 1.12, -2.022));
  }

  /* -- siège suspendu (noir, passepoils orange) : soufflet, coussin, dossier incliné, accoudoirs */
  corps.push(B(0.28, 0.16, 0.28, NOIR, 0, F + 0.08, -0.66), B(0.52, 0.1, 0.48, '#2a2a2e', 0, F + 0.22, -0.62));
  bloc(at, [[-0.25, F + 0.26, -0.82], [0.25, F + 0.26, -0.82], [0.25, F + 0.26, -0.94], [-0.25, F + 0.26, -0.94], [-0.23, F + 0.82, -0.9], [0.23, F + 0.82, -0.9], [0.23, F + 0.82, -1.01], [-0.23, F + 0.82, -1.01]], '#2a2a2e', 0);
  for (const s of [1, -1]) {
    corps.push(B(0.06, 0.05, 0.32, '#2a2a2e', s * 0.28, F + 0.42, -0.66), B(0.03, 0.16, 0.03, '#2a2a2e', s * 0.28, F + 0.32, -0.8));
    barre(at, [s * 0.236, F + 0.3, -0.826], [s * 0.216, F + 0.8, -0.906], 0.013, OR, PEINT);
  }

  /* -- arceau à deux montants, derrière le siège ; toit pare-soleil, ses jambes de force ; rétroviseurs. Sur le toit : la
     rampe de six phares, deux phares de travail vers l'arrière, le gyrophare, le numéro de course (lu de derrière) et deux
     bandes noires */
  const H = YT - F, YH = YT + 0.15; // (YH : le dessus du toit)
  for (const s of [1, -1]) {
    corps.push(C(0.05, 0.05, H, 8, ACIER, s * 0.62, F + H / 2, ZA), B(0.16, 0.05, 0.16, ACIER, s * 0.62, F + 0.02, ZA));
    barre(at, [s * 0.62, F + 1.32, ZA], [s * 0.62, YT - 0.02, -0.4], 0.024, ACIER, 0);
    barre(at, [s * 0.62, F + 1.2, ZA], [s * 0.96, F + 1.26, -0.98], 0.013, ACIER, 0);
    corps.push(B(0.17, 0.22, 0.03, ACIER, s * 0.98, F + 1.28, -0.96));
    at.quad([s * 0.905, F + 1.18, -0.944], [s * 1.055, F + 1.18, -0.944], [s * 1.055, F + 1.38, -0.944], [s * 0.905, F + 1.38, -0.944], '#8ea2b4', T.vitre, [0, 0, 1]);
    corps.push(B(0.14, 0.09, 0.08, ACIER, s * 0.55, YT - 0.06, -1.47), teinter(B(0.11, 0.065, 0.01, '#f4efe2', s * 0.55, YT - 0.06, -1.512), '#f4efe2', T.vitre));
    at.quad([s * 0.56, YH + 0.003, -1.4], [s * 0.66, YH + 0.003, -1.4], [s * 0.66, YH + 0.003, 0.18], [s * 0.56, YH + 0.003, 0.18], NOIR, PEINT, [0, 1, 0]);
  }
  corps.push(C(0.05, 0.05, 1.28, 8, ACIER, 0, YT - 0.03, ZA, 'x'));
  corps.push(B(1.62, 0.05, 1.98, ACIER, 0, YT + 0.025, -0.5), peint(B(1.68, 0.07, 2.04, OR, 0, YT + 0.085, -0.5)), peint(B(1.56, 0.03, 1.92, OR, 0, YT + 0.135, -0.5)));
  corps.push(B(1.36, 0.1, 0.12, '#1f2024', 0, YH + 0.09, 0.33));
  for (const s of [1, -1]) corps.push(B(0.05, 0.05, 0.06, ACIER, s * 0.58, YH + 0.02, 0.33));
  for (let i = 0; i < 6; i++) corps.push(teinter(B(0.17, 0.065, 0.01, '#f4efe2', -0.55 + i * 0.22, YH + 0.09, 0.395), '#f4efe2', T.vitre));
  corps.push(C(0.07, 0.08, 0.04, 10, ACIER, 0.6, YH + 0.02, -1.2), C(0.055, 0.06, 0.1, 10, '#e88a2a', 0.6, YH + 0.09, -1.2));
  plaqueCourse(at, [0, YH + 0.003, -0.62], [-1, 0, 0], [0, 0, 1], 0.9, 0.72, BLANC, [0, 1, 0]);
  numero(at, '49', [0, YH + 0.006, -0.62], [-1, 0, 0], [0, 0, 1], 0.52, NOIR, [0, 1, 0]);

  /* -- arrière : relevage trois points (bras inférieurs, chandelles, bras de relevage et leurs vérins, troisième point,
     tous sous le plateau), protection de prise de force ; plateau pour les cartons, ses ridelles, son cadre ; plaque */
  for (const s of [1, -1]) {
    barre(at, [s * 0.32, 0.72, -1.15], [s * 0.4, 0.95, -2.1], 0.03, FONCE, 0);
    barre(at, [s * 0.3, 1.2, -1.25], [s * 0.36, 1.12, -1.7], 0.026, GRIS, 0);
    barre(at, [s * 0.36, 1.12, -1.7], [s * 0.38, 0.85, -1.72], 0.018, FONCE, 0);
    barre(at, [s * 0.44, 0.9, -1.27], [s * 0.48, 1.12, -1.6], 0.028, '#56585f', 0);
    corps.push(B(0.06, 0.31, 0.06, FONCE, s * 0.4, 1.105, -2.1));
  }
  barre(at, [0, 1.2, -1.27], [0, 1.14, -2.0], 0.032, FONCE, 0);
  corps.push(C(0.15, 0.15, 0.3, 8, FONCE, 0, 0.84, -1.38, 'z'));
  corps.push(B(1.3, 0.08, 0.78, '#56585f', 0, 1.3, -1.86), B(0.86, 0.06, 0.06, FONCE, 0, 1.24, -2.1));
  corps.push(B(0.06, 0.3, 0.78, '#56585f', 0.62, 1.45, -1.86), B(0.06, 0.3, 0.78, '#56585f', -0.62, 1.45, -1.86));
  corps.push(B(0.58, 0.16, 0.03, FONCE, 0, 1.12, -2.26)); immat(at, 1.055, -2.278, -1);
  // chape d'attelage, sous le plateau, et sa barre jusqu'au pont : la remorque s'y accroche (remorque.js, attelage : l'anneau
  // de son timon)
  corps.push(B(0.22, 0.12, 0.75, FONCE, 0, 0.62, -1.6));
  corps.push(B(0.2, 0.05, 0.36, FONCE, 0, 0.62, -2.05), B(0.2, 0.05, 0.24, FONCE, 0, 0.48, -2.1), B(0.2, 0.19, 0.06, FONCE, 0, 0.55, -1.9), C(0.022, 0.022, 0.26, 6, '#9a9da3', 0, 0.6, -2.2));

  const c = new THREE.Mesh(fusion([...at.geos(), ...corps]), MAT); c.castShadow = true; c.receiveShadow = true; caisse.add(c);

  // volant : incliné vers le conducteur, il tourne autour de sa colonne (tm.volant.rotation.y)
  const YV = F + 0.66;
  const support = new THREE.Group(); support.position.set(0, YV - 0.02, -0.16); support.rotation.x = -0.55; caisse.add(support);
  const jante = teinter(new THREE.TorusGeometry(0.19, 0.022, 4, 14).rotateX(Math.PI / 2), '#1f1f23');
  const volant = new THREE.Mesh(fusion([
    jante,
    B(0.36, 0.025, 0.04, '#2a2a2e'), B(0.04, 0.025, 0.2, '#2a2a2e', 0, 0, -0.09),
    C(0.045, 0.045, 0.05, 8, OR, 0, 0.01, 0),
  ]), MAT);
  support.add(volant); // sans ombre portée : sous le toit, elle ne se voit pas

  // roues : une géométrie par côté (jante vers l'extérieur), partagée par tous les tracteurs ; les crampons dépassent de
  // 7 cm (6 à l'avant) : la bande à 0,86 m (0,595), 0,93 m (0,65) crampons compris. Les garde-boue avant sur les pivots.
  const AR = { crampon: 0.04, jante: OR, rj: 0.52, course: true }, AV = { crampon: 0.032, jante: OR, rj: 0.55, course: true };
  const { rouesAr, rouesAv, pivots, essieu } = roues(groupe,
    [pneuAgricole(0.86, LAR, 24, 1, 22, AR), pneuAgricole(0.86, LAR, 24, -1, 22, AR), pneuAgricole(0.595, LAV, 20, 1, 17, AV), pneuAgricole(0.595, LAV, 20, -1, 17, AV)],
    XAR, RAR, ZAR, XAV, RAV, ZAV);
  for (let k = 0; k < 2; k++) { const g = fixe(new THREE.Mesh(gardeBoueAvant(k ? -1 : 1, 0.73, 0.54, OR), MAT)); g.castShadow = true; pivots[k].add(g); }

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
  // courante (trois hauteurs), le volant
  const montee = {
    M: MARCHES, F, x: 0.85, z: ZM,
    mains: { montant: [[0.95, 1.12, ZM + 0.15], [0.95, 1.48, ZM + 0.15]], tableau: [0.37, F + 0.38, 0.29], rampe: [[0.78, 1.66, -0.073], [0.78, 2.0, -0.174], [0.78, 2.33, -0.273]], volant: [0.2, YV - 0.04, -0.16] },
  };
  return {
    groupe, caisse, rouesAr, rouesAv, pivots, essieu, volant, cartons, chargeur, ridelle, siege: new THREE.Vector3(0, F - 0.62, -0.62), attelage: new THREE.Vector3(0, 0.55, -2.2),
    dims, montee, volantCentre: new THREE.Vector3(0, YV, -0.18), volantRayon: 0.2, volantInclinaison: -0.55,
    echappements: [[XE, YE + 0.06, ZE], [-XE, YE + 0.06, ZE]],
    phares: eclairage({ av: [0.26, ytc - 0.21, zc + 0.01], ar: [1.32, 1.12, -2.03], halo: 0.22, plus: [0.11, 0.33, 0.55].map(x => [x, YH + 0.09, 0.405, 0.15]) }, caisse, groupe),
    feux: feuxDomaine(caisse, [[0.07, 0.07, 0.012, 1.32, 1.12, -2.028]], [[0.07, 0.07, 0.012, 1.16, 1.12, -2.028]]), gyro: gyrophare(caisse, 0.6, YH + 0.09, -1.2),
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

  const corps = new THREE.Mesh(fusion([...at.geos(), ...extra]), MAT);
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
  for (const [geos, mat] of [[[...atP.geos(), ...extraP], MAT], [atPV.geos(), MAT_VITRE]]) {
    const g = fusion(geos); deplacer(g, -CHARNIERE[0], 0, -CHARNIERE[1]);
    const m = new THREE.Mesh(g, mat); m.castShadow = mat === MAT; m.receiveShadow = true; porte.add(m);
  }
  // la porte coulissante : un groupe qu'on écarte du flanc puis qu'on fait glisser vers l'arrière (gestes.js), sa vitre
  // et son joint noir, sa poignée à l'avant
  dalle(atC, COULISSANTE, [vitreLaterale], (u, v, f) => [-(flancX(v) - f * E), v, u], [-1, 0, 0], BLANC_V, PEINT, { colIn: DEDANS_V, tyIn: 0, colT: SOMBRE_V, tyT: 0 });
  atCV.poly(vitreLaterale.map(([u, v]) => [-(flancX(v) - E / 2), v, u]), VITRE, undefined, [-1, 0, 0]);
  cadre(atC, vitreLaterale, 0.022, (z, y) => [-(flancX(y) + 0.003), y, z], NOIR_V, 0, [-1, 0, 0]);
  extraC.push(B(0.03, 0.04, 0.13, NOIR_V, -(W + 0.012), 1.03, 0.02));
  const coulissante = new THREE.Group(); caisse.add(coulissante);
  for (const [geos, mat] of [[[...atC.geos(), ...extraC], MAT], [atCV.geos(), MAT_VITRE]]) {
    const m = new THREE.Mesh(fusion(geos), mat); m.castShadow = mat === MAT; m.receiveShadow = true; coulissante.add(m);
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
   Cinq silhouettes originales (MODELES), choisies d'après la couleur (ou imposées), aux proportions des voitures
   d'aujourd'hui. Une coque basse (capot, ailes, flancs galbés, passages de roue, boucliers) et une coque vitrée par-dessus
   (pare-brise, vitres, montants, pavillon), toutes deux en sections le long de z.
   Profils : nœuds [z, valeur] interpolés, de l'arrière vers l'avant. gh : stations de la coque vitrée [z, hauteur du
   pavillon (null : base d'une vitre, à la ceinture), nature de l'intervalle qui suit]. */
const lin = k => z => {
  if (z <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (z <= k[i][0]) { const [z0, a] = k[i - 1], [z1, b] = k[i]; return a + (b - a) * (z - z0) / (z1 - z0); }
  return k[k.length - 1][1];
};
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
    if (!o.isMesh || o.material !== MAT || !o.visible) return;
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, f = new THREE.BufferGeometry();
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
export function camion(couleur = '#f2f3f1', roulant = false) {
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
  L.push(B(2.44, 0.12, lp + 0.04, '#3b3f46', 0, 1.04, zc), B(2.4, 0.06, lp, '#8d7c66', 0, yP - 0.03, zc));
  for (const s of [1, -1]) {
    L.push(B(0.04, 0.44, lp, ALU, s * 1.2, yP + 0.22, zc), B(0.05, 0.04, lp, '#8d9298', s * 1.2, yP + 0.44, zc));
    for (const z of [zp0 + 0.03, zp0 + lp / 4, zc, zp1 - lp / 4, zp1 - 0.03]) L.push(B(0.07, 0.52, 0.07, '#7d8288', s * 1.21, yP + 0.22, z));
  }
  L.push(B(2.4, 0.44, 0.04, ALU, 0, yP + 0.22, zp0), B(2.44, 1.36, 0.07, '#3b3f46', 0, yP + 0.68, zp1));
  for (let x = -1.05; x <= 1.06; x += 0.15) L.push(B(0.03, 1.2, 0.03, '#55585e', x, yP + 0.7, zp1 - 0.05));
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

/* Un camion qu'on conduit (le camion de livraison garé : pris, ou volé en mode WTF ; Teddy, 01/12/2026) : le même camion que
   celui du décor (camion(couleur, true) : la cabine creuse, on voit le conducteur par ses vitres), avec l'interface des
   voitures qu'on conduit (vehicules.js : quatre roues, l'avant qui braque, une caisse sur ressorts ; gestes.js : la montée
   par ses deux marchepieds, MONTEES.camion). o.charge : ce qu'il porte (des géométries dans son repère, posées sur le
   plateau : palettes, barriques, caisse frigorifique) ; o.noms : les rectangles de l'atlas des enseignes (le nom sur les
   portières, posés dans le monde : o.x, o.z, o.h, la place du camion garé), montrés de la matière o.matNoms. */
export function camionConduit(couleur, o = {}) {
  const K = camion(couleur, true), groupe = new THREE.Group(), caisse = new THREE.Group();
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
      const porte = V.x > 0;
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
  citadine: {
    zAv: 1.28, zAr: -1.28, ra: 0.37, rr: 0.31, xr: 0.755, wr: 0.64, portes: [0.86, -0.37, -1.04], poignees: [-0.24, -0.94],
    jante: '#c9ced3', style: 'alu', antenne: 'fouet',
    zs: [-1.9, -1.86, -1.8, -1.72, ...archeZ(-1.28, 0.37), -0.37, 0.4, 0.88, ...archeZ(1.28, 0.37), 1.82, 1.94, 2.01, 2.06],
    W: [[-1.9, 0.76], [-1.86, 0.82], [-1.78, 0.855], [-1.4, 0.87], [1.5, 0.87], [1.82, 0.85], [1.94, 0.8], [2.01, 0.74], [2.06, 0.66]],
    yb: [[-1.9, 0.36], [-1.78, 0.25], [-1.65, 0.21], [1.65, 0.21], [1.94, 0.23], [2.06, 0.27]],
    ys: [[-1.9, 0.98], [-1.86, 1.0], [-1.78, 1.02], [-1.0, 1.0], [0.88, 0.96], [1.6, 0.86], [1.94, 0.77], [2.06, 0.69]],
    yt: [[-1.9, 1.01], [-1.86, 1.05], [-1.8, 1.08], [0.88, 1.02], [1.5, 0.91], [1.82, 0.85], [1.94, 0.81], [2.01, 0.76], [2.06, 0.72]],
    gh: [[-1.8, null, 'lunette'], [-1.5, 1.42, 'plein'], [-1.26, 1.455, 'vitre'], [-0.42, 1.475, 'montant'], [-0.33, 1.475, 'vitre'], [-0.02, 1.47, 'pare-brise'], [0.88, null]],
  },
  berline: {
    zAv: 1.35, zAr: -1.35, ra: 0.385, rr: 0.325, xr: 0.775, wr: 0.66, portes: [0.92, -0.36, -1.08], poignees: [-0.22, -0.98],
    jante: '#b9bec4', style: 'alu', chrome: true, antenne: 'aileron',
    zs: [-2.27, -2.22, -2.12, -1.8, ...archeZ(-1.35, 0.385), -0.36, 0.3, 0.94, ...archeZ(1.35, 0.385), 1.95, 2.1, 2.18, 2.23],
    W: [[-2.27, 0.78], [-2.22, 0.85], [-2.12, 0.885], [-1.8, 0.895], [1.6, 0.895], [1.95, 0.87], [2.1, 0.82], [2.18, 0.76], [2.23, 0.68]],
    yb: [[-2.27, 0.38], [-2.12, 0.27], [-1.8, 0.22], [1.8, 0.22], [2.1, 0.24], [2.23, 0.29]],
    ys: [[-2.27, 0.96], [-2.22, 1.0], [-2.12, 1.03], [-1.8, 1.04], [-1.0, 1.02], [0.94, 0.97], [1.7, 0.89], [2.1, 0.79], [2.23, 0.71]],
    yt: [[-2.27, 0.99], [-2.22, 1.05], [-2.14, 1.09], [-1.8, 1.1], [0.94, 1.03], [1.6, 0.93], [1.95, 0.86], [2.1, 0.82], [2.18, 0.77], [2.23, 0.73]],
    gh: [[-1.8, null, 'lunette'], [-1.02, 1.39, 'vitre'], [-0.4, 1.44, 'montant'], [-0.31, 1.445, 'vitre'], [0.04, 1.44, 'pare-brise'], [0.94, null]],
  },
  break: {
    zAv: 1.35, zAr: -1.35, ra: 0.385, rr: 0.325, xr: 0.775, wr: 0.66, portes: [0.92, -0.36, -1.1], poignees: [-0.22, -1.0],
    jante: '#c9ced3', style: 'alu', chrome: true, antenne: 'aileron', barres: true,
    zs: [-2.33, -2.29, -2.2, -1.9, ...archeZ(-1.35, 0.385), -0.36, 0.3, 0.94, ...archeZ(1.35, 0.385), 1.95, 2.1, 2.18, 2.23],
    W: [[-2.33, 0.8], [-2.29, 0.86], [-2.2, 0.885], [-1.8, 0.895], [1.6, 0.895], [1.95, 0.87], [2.1, 0.82], [2.18, 0.76], [2.23, 0.68]],
    yb: [[-2.33, 0.38], [-2.2, 0.27], [-1.8, 0.22], [1.8, 0.22], [2.1, 0.24], [2.23, 0.29]],
    ys: [[-2.33, 0.98], [-2.29, 1.02], [-2.2, 1.04], [-1.0, 1.02], [0.94, 0.97], [1.7, 0.89], [2.1, 0.79], [2.23, 0.71]],
    yt: [[-2.33, 1.02], [-2.29, 1.07], [-2.2, 1.1], [0.94, 1.03], [1.6, 0.93], [1.95, 0.86], [2.1, 0.82], [2.18, 0.77], [2.23, 0.73]],
    gh: [[-2.2, null, 'lunette'], [-2.04, 1.43, 'plein'], [-1.9, 1.445, 'vitre'], [-1.18, 1.455, 'montant'], [-1.06, 1.455, 'vitre'],
      [-0.4, 1.46, 'montant'], [-0.31, 1.46, 'vitre'], [0.04, 1.45, 'pare-brise'], [0.94, null]],
  },
  utilitaire: {
    zAv: 1.36, zAr: -1.36, ra: 0.385, rr: 0.32, xr: 0.78, wr: 0.8, portes: [0.95, -0.37, -1.2], poignees: [-0.25, -0.5],
    jante: '#45484e', style: 'tole', bas: true, antenne: 'fouet', cargo: true,
    zs: [-2.0, -1.97, -1.95, -1.85, ...archeZ(-1.36, 0.385), -0.37, 0.45, ...archeZ(1.36, 0.385).slice(0, 2), 1.12, ...archeZ(1.36, 0.385).slice(2), 1.95, 2.1, 2.18, 2.22],
    W: [[-2.0, 0.86], [-1.97, 0.895], [-1.92, 0.905], [1.7, 0.91], [1.95, 0.89], [2.1, 0.84], [2.18, 0.78], [2.22, 0.7]],
    yb: [[-2.0, 0.4], [-1.92, 0.3], [-1.7, 0.26], [1.75, 0.26], [2.1, 0.28], [2.22, 0.33]],
    ys: [[-2.0, 1.06], [-1.95, 1.08], [-1.0, 1.08], [1.12, 1.05], [1.75, 0.95], [2.1, 0.86], [2.22, 0.78]],
    yt: [[-2.0, 1.11], [-1.95, 1.14], [1.12, 1.11], [1.6, 1.01], [1.95, 0.93], [2.1, 0.89], [2.18, 0.84], [2.22, 0.8]],
    gh: [[-1.95, null, 'lunette'], [-1.92, 1.8, 'plein'], [-1.89, 1.81, 'plein'], [-0.42, 1.815, 'montant'], [-0.32, 1.815, 'vitre'], [0.28, 1.795, 'pare-brise'], [1.12, null]],
  },
  suv: {
    zAv: 1.33, zAr: -1.33, ra: 0.42, rr: 0.345, xr: 0.79, wr: 0.7, portes: [0.88, -0.38, -1.14], poignees: [-0.24, -1.04],
    jante: '#7d8288', style: 'alu', bas: true, antenne: 'aileron', barres: true,
    zs: [-2.17, -2.12, -2.03, -1.94, ...archeZ(-1.33, 0.42), -0.38, 0.3, ...archeZ(1.33, 0.42).slice(0, 2), 0.98, ...archeZ(1.33, 0.42).slice(2), 1.95, 2.1, 2.18, 2.22],
    W: [[-2.17, 0.8], [-2.12, 0.87], [-2.03, 0.9], [-1.75, 0.91], [1.65, 0.91], [1.95, 0.89], [2.1, 0.84], [2.18, 0.77], [2.22, 0.7]],
    yb: [[-2.17, 0.46], [-2.03, 0.36], [-1.75, 0.32], [1.75, 0.32], [2.1, 0.34], [2.22, 0.4]],
    ys: [[-2.17, 1.06], [-2.12, 1.1], [-1.94, 1.13], [-1.0, 1.1], [0.98, 1.06], [1.7, 0.98], [2.1, 0.89], [2.22, 0.81]],
    yt: [[-2.17, 1.1], [-2.12, 1.15], [-1.94, 1.19], [0.98, 1.12], [1.6, 1.04], [1.95, 0.97], [2.1, 0.93], [2.18, 0.88], [2.22, 0.84]],
    gh: [[-1.94, null, 'lunette'], [-1.74, 1.58, 'plein'], [-1.5, 1.61, 'vitre'], [-1.2, 1.62, 'montant'], [-1.12, 1.62, 'vitre'],
      [-0.42, 1.63, 'montant'], [-0.33, 1.63, 'vitre'], [0.1, 1.62, 'pare-brise'], [0.98, null]],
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
// la roue d'une voiture (rayon, largeur et jante de son modèle) ; 20 pans : cinq branches. La Vrille : 30 pans (dix
// branches), des pneus de 245 à l'avant et de 285 à l'arrière (arriere)
const roueVoiture = (M, cote, dedans = false, arriere = false) => M.sport ? roue(M.rr, arriere ? 0.285 : 0.245, 30, cote, dedans, M.jante, M.style)
  : roue(M.rr, M.rr > 0.33 ? 0.225 : 0.205, 20, cote, dedans, M.jante, M.style);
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
  return { siege: new THREE.Vector3(0.37, 0, zs + 0.1), assise: 0.5, plancher: 0.36, volant: new THREE.Vector3(0.37, 0.88, zPB - 0.5), rayon: 0.17, plafond };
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
  let rr = ROUES_CONDUITE.get(nom);
  if (!rr) ROUES_CONDUITE.set(nom, rr = M.sport ? [1, -1, 1, -1].map((c, i) => compacter(roueVoiture(M, c, false, i < 2).clone())) : [compacter(roueVoiture(M, 1).clone()), compacter(roueVoiture(M, -1).clone())]);
  const [rG, rD, rG2 = rG, rD2 = rD] = rr;
  const { rouesAr, rouesAv, pivots, essieu } = roues(groupe, [rG, rD, rG2, rD2], M.xr, M.rr, M.zAr, M.xr, M.rr, M.zAv);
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
    phares: ph, sport: !!M.sport, // (la Vrille : main.js, Sportive ; camera.js, audio.js)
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
const PLAST = '#232428', NOIR = '#141518', CHROME = '#cfd3d8', LAQUE = '#191a1e', BOITIER = '#1f2226', GLACE = '#cfd8de';

// La carrosserie d'un modèle : coque basse, coque vitrée. Renvoie les deux coques et les profils.
// Section de la coque basse (côté +x, du haut vers le bas ; bandeaux k entre deux points) : 0 le dessus (capot, coffre),
// 1 son arrondi, 2 l'épaule de l'aile (sous les vitres : le pied de la coque vitrée), 3 le haut du flanc sous la ligne de
// ceinture (optiques, poignées), 4 le bas du flanc, 5 la bande basse (élargisseurs et bas de caisse : en plastique noir
// pour M.bas), 6 le ciel du passage de roue (ou le dessous du bas de caisse), 7 sa paroi intérieure (ou le dessous),
// 8 le dessous. Les points 4 (le flanc le plus large, la ligne de caractère) et 3 (l'épaule) font le galbe.
function carrosserie(M, couleur, at) {
  const P = [couleur, T.carrosserie], BAS = M.bas ? [PLAST, 0] : P, W = lin(M.W), yb = lin(M.yb), ys = lin(M.ys), yt = lin(M.yt);
  const arche = z => {
    let y = 0;
    for (const za of [M.zAv, M.zAr]) { const d = Math.abs(z - za); if (d <= M.ra + 1e-6) y = Math.max(y, M.rr + Math.sqrt(Math.max(0, M.ra * M.ra - d * d))); }
    return y;
  };
  const zLun = M.gh[0][0], zPB = M.gh[M.gh.length - 1][0], xIn = M.xr - 0.15;
  const basse = coque(at, M.zs, z => {
    const w = W(z), b = yb(z), s = ys(z), t = yt(z), ar = arche(z), lo = Math.max(b + 0.12, ar), y4 = Math.max(lo + 0.1, s - 0.15);
    const bas = ar ? [[w - 0.012, lo], [xIn, ar], [xIn, b]] : [[w - 0.012, lo], [w - 0.05, b + 0.03], [w - 0.14, b]];
    // (l'épaule de l'aile ne dépasse pas le capot ni le coffre : pas de creux entre eux ; sous la coque vitrée, elle en est le pied)
    return [[0, t], [w * 0.55, t - 0.012], [w - 0.07, Math.min(s + 0.05, t - 0.01)], [w - 0.016, s], [w, y4], [w - 0.004, lo + 0.06], ...bas];
  }, (g, k) => {
    const za = M.zs[g], zb = M.zs[g + 1], zm = (za + zb) / 2;
    if (k <= 1 && zm > zLun && zm < zPB) return null; // sous la coque vitrée
    if (k === 5) return BAS;
    if (k === 6) return arche(za) && arche(zb) ? [NOIR, 0] : [M.bas ? PLAST : '#26272b', 0];
    if (k >= 7) return [NOIR, 0];
    return P;
  }, true);
  const A = basse.A;
  fond(at, A[A.length - 1], couleur, T.carrosserie, 1);
  fond(at, A[0], couleur, T.carrosserie, -1);
  // coque vitrée : pavillon un peu bombé, montants, vitres (transparentes : on voit l'habitacle)
  const haute = coque(at, M.gh.map(s => s[0]), (z, i) => {
    const h = M.gh[i][1], yc = ys(z) + 0.05, xb = W(z) - 0.07;
    if (h == null) return [[0, yc + 0.01], [M.wr - 0.1, yc + 0.006], [M.wr, yc + 0.003], [xb, yc]];
    return [[0, h + 0.02], [M.wr - 0.1, h], [M.wr, h - 0.05], [xb, yc]]; // (le bord du pavillon, le montant du pare-brise : 10 cm)
  }, (g, k) => {
    const t = M.gh[g][2], TT = M.toit ? [M.toit, T.carrosserie] : P; // (un toit d'une autre couleur, ses montants aussi : la Vrille)
    if (k === 0) return t === 'pare-brise' || t === 'lunette' ? [VITRE] : TT;
    if (k === 1) return t === 'vitre' || t === 'montant' ? [LAQUE, T.vitre] : TT; // entourage noir au-dessus des vitres
    return t === 'vitre' || t === 'pare-brise' ? [VITRE] : t === 'montant' ? [LAQUE, T.vitre] : P;
  }, false);
  return { basse, haute, W, yb, ys, yt, zF: M.zs[M.zs.length - 1], zR: M.zs[0] };
}

// Où sont les optiques, d'après les bouts de la carrosserie : phares (x0, x1, y0, y1 sur la face avant), feux arrière
function placeOptiques(M) {
  const W = lin(M.W), ys = lin(M.ys), zF = M.zs[M.zs.length - 1], zR = M.zs[0], wF = W(zF), sF = ys(zF), wR = W(zR), sR = ys(zR);
  return { zF, zR, av: [0.34, wF - 0.012, sF - 0.115, sF - 0.02], ar: [0.44, wR - 0.012, sR - 0.17, sR - 0.02] };
}
// Une plaque d'immatriculation de 52 x 11 cm, centrée en x = cx (0 sans rien dire), son bas à y0, dans le plan z, tournée
// vers sz : le cadre, le fond blanc, deux bandes bleues sans lettre, sept caractères fictifs et deux tirets (des traits :
// rien de lisible). Aussi pour la remorque (remorque.js).
export function immat(at, y0, z, sz, cx = 0) {
  const d = 0.0015 * sz;
  plaque(at, cx - 0.27, cx + 0.27, y0 - 0.008, y0 + 0.118, z, sz, '#1d1e22', 0);
  plaque(at, cx - 0.26, cx + 0.26, y0, y0 + 0.11, z + d, sz, '#f1f0ea', 0);
  for (const s of [1, -1]) plaque(at, cx + s * 0.26, cx + s * 0.224, y0, y0 + 0.11, z + 2 * d, sz, '#2a4a9a', 0);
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
// f : si donné, { stop, g, d } reçoivent les feux allumables (à la place des décors).
function optiques(at, cr, M, e, f) {
  const { basse, haute, yb } = cr, O = placeOptiques(M), zF = O.zF, zR = O.zR, n = basse.zs.length;
  const bF = yb(zF), bR = yb(zR), zf = zF + e, zr = zR - e, zAv2 = basse.zs[n - 3], zAr2 = basse.zs[2];
  const [xp0, xp1, yp0, yp1] = O.av, [xt0, xt1, yt0, yt1] = O.ar, avant = [0, 0, 1];
  if (!f) {
    // phares : le boîtier sombre, la glace, la lampe, le feu de jour (un trait), leur retour sur l'aile
    // (un trapèze : le bord intérieur plus bas que l'extérieur, en biais)
    for (const s of [1, -1]) {
      at.quad([s * xp0, yp0 - 0.012, zf], [s * xp1, yp0, zf], [s * xp1, yp1, zf], [s * (xp0 + 0.05), yp1 - 0.005, zf], BOITIER, 0, avant);
      at.quad([s * (xp0 + 0.012), yp0, zf + 0.002], [s * (xp1 - 0.01), yp0 + 0.012, zf + 0.002], [s * (xp1 - 0.01), yp1 - 0.01, zf + 0.002], [s * (xp0 + 0.058), yp1 - 0.015, zf + 0.002], GLACE, T.vitre, avant);
    }
    plaque(at, xp0 + 0.045, xp0 + 0.13, yp0 + 0.026, yp1 - 0.024, zf + 0.004, 1, '#f4f1e8', 0, true);
    plaque(at, xp0 + 0.02, xp1 - 0.02, yp0 + 0.014, yp0 + 0.022, zf + 0.004, 1, '#fbfaf4', 0, true);
    decor(at, basse, 3, zAv2 + 0.01, zF - 0.002, 0.14, 0.78, e, BOITIER, 0);
    decor(at, basse, 3, zAv2 + 0.02, zF - 0.006, 0.22, 0.7, e + 0.002, GLACE, T.vitre);
    // la calandre entre les phares (une lame claire au-dessus), le bouclier : sa grande prise d'air, ses antibrouillards
    plaque(at, -(xp0 - 0.035), xp0 - 0.035, yp0 + 0.012, yp1 - 0.008, zf, 1, '#16171a', 0);
    plaque(at, -(xp0 - 0.035), xp0 - 0.035, yp1 - 0.022, yp1 - 0.012, zf + 0.003, 1, M.chrome ? CHROME : '#3a3c42', T.carrosserie);
    for (let k = 1; k < 4; k++) plaque(at, -(xp0 - 0.05), xp0 - 0.05, yp0 + 0.012 + k * 0.018, yp0 + 0.016 + k * 0.018, zf + 0.002, 1, '#2c2e33', 0);
    if (M.bas) { plaque(at, -(xp1 + 0.005), xp1 + 0.005, bF, bF + 0.3, zf - 0.002, 1, '#2a2b2f', 0); decor(at, basse, 4, zAv2, zF, 0, 1, e - 0.003, '#2a2b2f', 0); }
    at.quad([-0.44, bF + 0.03, zf + 0.001], [0.44, bF + 0.03, zf + 0.001], [0.38, bF + 0.14, zf + 0.001], [-0.38, bF + 0.14, zf + 0.001], '#121315', 0, avant);
    for (let x = -0.36; x < 0.37; x += 0.06) at.quad([x, bF + 0.04, zf + 0.003], [x + 0.008, bF + 0.04, zf + 0.003], [x + 0.008, bF + 0.13, zf + 0.003], [x, bF + 0.13, zf + 0.003], '#2a2c31', 0, avant);
    for (const s of [1, -1]) {
      plaque(at, s * 0.5, s * (xp1 - 0.04), bF + 0.045, bF + 0.105, zf, 1, '#121315', 0);
      plaque(at, s * 0.52, s * 0.58, bF + 0.058, bF + 0.092, zf + 0.002, 1, '#e8e6dc', T.vitre);
    }
    immat(at, bF + 0.155, zf, 1);
    // arrière : feux (et leur retour sur l'aile), recul, le hayon ou le coffre (ses joints), la plaque, le diffuseur noir,
    // les catadioptres, la ligne du bouclier
    plaque(at, xt0, xt1, yt0, yt1, zr, -1, '#24262a', 0, true);
    plaque(at, xt0 + 0.012, xt1 - 0.01, yt0 + 0.012, yt1 - 0.01, zr - 0.002, -1, '#9a1820', T.carrosserie, true);
    plaque(at, xt0 + 0.03, xt0 + 0.1, yt0 + 0.03, yt0 + 0.065, zr - 0.004, -1, '#e9e6e0', T.carrosserie, true);
    plaque(at, xt0 + 0.02, xt1 - 0.02, yt1 - 0.04, yt1 - 0.03, zr - 0.004, -1, '#c22a2a', T.carrosserie, true);
    decor(at, basse, 3, zR + 0.004, zAr2 - 0.004, 0.12, 0.98, e, '#9a1820', T.carrosserie);
    const J = assombrir(at.couleur, 0.4), bord = bR + 0.15;
    for (const s of [1, -1]) plaque(at, s * (xt0 - 0.02), s * (xt0 - 0.008), bord, yt1 + 0.03, zr, -1, J, T.carrosserie);
    plaque(at, -(xt0 - 0.02), xt0 - 0.02, bord - 0.006, bord + 0.006, zr, -1, J, T.carrosserie);
    if (M.cargo) plaque(at, -0.006, 0.006, bord, yt1 + 0.06, zr - 0.001, -1, J, 0); // les deux portes battantes
    if (M.bas) { plaque(at, -(xt1 + 0.005), xt1 + 0.005, bR, bR + 0.14, zr + 0.002, -1, '#2a2b2f', 0); decor(at, basse, 4, zR, zAr2, 0, 1, e - 0.003, '#2a2b2f', 0); }
    immat(at, bR + 0.17, zr, -1);
    plaque(at, -(xt1 - 0.06), xt1 - 0.06, bR + 0.008, bR + 0.075, zr - 0.001, -1, PLAST, 0);
    for (const s of [1, -1]) plaque(at, s * (xt1 - 0.12), s * (xt1 - 0.03), bR + 0.09, bR + 0.115, zr - 0.003, -1, '#8e1c1c', T.carrosserie);
    // répétiteur de clignotant sur l'aile avant, derrière le passage de roue
    decor(at, basse, 3, M.zAv - M.ra - 0.13, M.zAv - M.ra - 0.06, 0.55, 0.72, e, '#c47a2a', T.carrosserie);
    // la vitre arrière des portes battantes : leur montant du milieu
    if (M.cargo) decor(at, haute, 0, haute.zs[0], haute.zs[1], 0, 0.045, 0.004, LAQUE, T.vitre);
    return;
  }
  // feux allumables : stop (deux feux et le troisième en haut de la lunette), clignotants gauche (+x) et droit
  plaque(f.stop, xt0 + 0.012, xt1 - 0.12, yt0 + 0.02, yt1 - 0.02, zr, -1, '#fff', 0, true);
  // troisième feu stop : en haut de la lunette (ou du hayon), sur un dixième de sa hauteur
  const z0 = haute.zs[0], z1 = haute.zs[1];
  const p1 = surCoque(haute, z1 - (z1 - z0) * 0.06, 0, 0.35, 0.012), p2 = surCoque(haute, z1 - (z1 - z0) * 0.14, 0, 0.35, 0.012);
  f.stop.quad([-p1[0], p1[1], p1[2]], p1, p2, [-p2[0], p2[1], p2[2]], '#fff', 0, [0, 1, -1]);
  for (const [s, a] of [[1, f.g], [-1, f.d]]) {
    a.quad([s * (xt1 - 0.11), yt0 + 0.02, zr], [s * (xt1 - 0.012), yt0 + 0.02, zr], [s * (xt1 - 0.012), yt1 - 0.02, zr], [s * (xt1 - 0.11), yt1 - 0.02, zr], '#fff', 0, [0, 0, -1]);
    a.quad([s * (xp1 - 0.1), yp0 + 0.014, zf], [s * (xp1 - 0.012), yp0 + 0.014, zf], [s * (xp1 - 0.012), yp1 - 0.012, zf], [s * (xp1 - 0.1), yp1 - 0.012, zf], '#fff', 0, [0, 0, 1]);
    const q = [[M.zAv - M.ra - 0.13, 0.55], [M.zAv - M.ra - 0.06, 0.55], [M.zAv - M.ra - 0.06, 0.72], [M.zAv - M.ra - 0.13, 0.72]].map(([z, v]) => surCoque(basse, z, 3, v, e));
    a.quad(...q.map(p => [p[0] * s, p[1], p[2]]), '#fff', 0, [s, 0, 0]);
  }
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

const ESSIEUX = new Map(); // géométrie d'un essieu de voiture qui roule, par modèle
const VOITURES = new Map(), FEUX = new Map();
// feux qui s'allument (stop, clignotants) : matières sans éclairage, partagées par toutes les voitures
const MAT_STOP = new THREE.MeshBasicMaterial({ color: '#ff2a1f' });
const MAT_CLIGNO = new THREE.MeshBasicMaterial({ color: '#ffa21a' });

// voiture(couleur [, modele], roule) : modele, l'un des MODELES ; sinon choisi d'après la couleur. Une voiture qui roule
// (roule = true) a ses roues à part, un maillage par essieu (m.userData.essieux), qui tournent ; garée, elles sont
// fusionnées à la caisse (aucun appel de dessin de plus).
// Repère : avant vers +z, +x à sa gauche. userData.feux = { stop, g, d } (éteints : sans coût de dessin).
export function voiture(couleur, modele, roule = false, ouvrante = false) {
  const v = parseInt(String(couleur).replace('#', ''), 16) || 0;
  const nom = MODELES[modele] ? modele : NOMS[((Math.imul(v, 3266489917) >>> 0) >>> 15) % NOMS.length]; // (un mélange : des couleurs voisines, des modèles différents)
  const M = MODELES[nom], cle = nom + couleur + (roule ? ' roule' : '') + (ouvrante ? ' porte' : '');
  let geo = VOITURES.get(cle);
  if (!geo) {
    const teinte = peinture(couleur), at = new Atelier(); at.couleur = teinte;
    // ouvrante : la portière du conducteur (avant gauche, +x) à part, pour qu'elle s'ouvre (voitureConduite)
    const P0 = ouvrante ? porteVoiture(M) : null, atP = ouvrante ? new Atelier() : null;
    if (ouvrante) at.detour = { test: P0.test, at: atP };
    const cr = carrosserie(M, teinte, at);
    (M.sport ? optiquesSport : optiques)(at, cr, M, 0.006);
    const { basse, W, ys } = cr, extra = [], J = assombrir(teinte, 0.42);
    const zPB = M.gh[M.gh.length - 1][0], zLun = M.gh[0][0], yToit = Math.max(...M.gh.map(g => g[1] || 0));
    // joints de portes (de l'épaule au bas de caisse), poignées (un creux sombre, la poignée peinte)
    for (const z of M.portes) for (const k of [2, 3, 4, 5]) decor(at, basse, k, z - 0.006, z + 0.006, 0, 1, 0.004, J, T.carrosserie);
    for (const z of M.poignees) {
      decor(at, basse, 3, z - 0.075, z + 0.075, 0.22, 0.42, 0.005, '#18191c', 0);
      decor(at, basse, 3, z - 0.065, z + 0.065, 0.25, 0.38, 0.011, M.chrome ? CHROME : teinte, T.carrosserie);
    }
    // sous les vitres, un jonc (noir, ou chromé) ; le long du pavillon, la gouttière
    const iv = M.gh.findIndex(g => g[2] === 'vitre' || g[2] === 'montant');
    decor(at, basse, 2, M.gh[iv][0], zPB, 0, 0.4, 0.003, M.chrome ? CHROME : LAQUE, T.carrosserie);
    // rétroviseurs sur la portière : le pied noir, la coque peinte, le miroir, son répétiteur
    const zm = zPB - 0.2, wm = W(zm), ym = ys(zm) + 0.1;
    for (const s of [1, -1]) {
      extra.push(B(0.07, 0.05, 0.12, PLAST, s * (wm - 0.01), ym - 0.03, zm + 0.02));
      const g = M.cargo ? 1.35 : 1, x0 = s * (wm + 0.01), x1 = s * (wm + 0.17 * g), yb0 = ym - 0.05 * g, yh = ym + 0.06 * g, za = zm + 0.06, zr0 = zm - 0.04;
      bloc(at, [[x0, yb0, zr0], [x1, yb0 + 0.01, zr0], [x1, yb0 + 0.01, za - 0.03], [x0, yb0, za], [x0, yh, zr0], [x1, yh - 0.01, zr0], [x1, yh - 0.01, za - 0.04], [x0, yh, za - 0.01]], M.retro || teinte, T.carrosserie);
      at.quad([x0 + s * 0.012, yb0 + 0.012, zr0 - 0.002], [x1 - s * 0.012, yb0 + 0.018, zr0 - 0.002], [x1 - s * 0.012, yh - 0.016, zr0 - 0.002], [x0 + s * 0.012, yh - 0.01, zr0 - 0.002], '#8ea2b4', T.vitre, [0, 0, -1]);
    }
    // barres de toit (break, SUV) : deux longerons sur leurs pieds, à 5 cm du pavillon, dont ils suivent la ligne
    if (M.barres) {
      const ih = M.gh.findIndex(g => g[1] != null), ia = M.gh.length - 2, xb = M.wr - 0.05, yA = M.gh[ih][1] + 0.005, yB = M.gh[ia][1] + 0.005;
      const za = M.gh[ih][0] + 0.06, zb = M.gh[ia][0] - 0.08;
      for (const s of [1, -1]) {
        barre(at, [s * xb, yA + 0.035, za], [s * xb, yB + 0.035, zb], 0.016, '#2c2d31', 0);
        for (const [z, y] of [[za + 0.05, yA], [zb - 0.05, yB]]) extra.push(B(0.035, 0.06, 0.09, '#2c2d31', s * xb, y + 0.005, z));
      }
    }
    // essuie-glaces au pied du pare-brise, pot d'échappement, antenne (fouet ou aileron de requin)
    const yPB = ys(zPB) + 0.07;
    for (const x0 of [0.06, -0.5]) barre(at, [x0, yPB, zPB - 0.04], [x0 + 0.46, yPB + 0.012, zPB - 0.06], 0.009, '#151517', 0);
    if (M.sport) detailsSport(at, extra, cr, M, teinte); // (la Vrille : lame, écopes, ouïes, becquet, diffuseur, échappements)
    else extra.push(C(0.034, 0.034, 0.14, 8, '#3a3b3f', 0.42, cr.yb(cr.zR) + 0.07, cr.zR + 0.02, 'z'), C(0.026, 0.026, 0.02, 8, '#0e0f10', 0.42, cr.yb(cr.zR) + 0.07, cr.zR - 0.055, 'z'));
    const zA = M.gh[1][0] + 0.12;
    if (M.antenne === 'aileron') bloc(at, [[0.015, yToit + 0.015, zA - 0.08], [-0.015, yToit + 0.015, zA - 0.08], [-0.015, yToit + 0.015, zA + 0.08], [0.015, yToit + 0.015, zA + 0.08], [0.008, yToit + 0.075, zA - 0.06], [-0.008, yToit + 0.075, zA - 0.06], [-0.008, yToit + 0.02, zA + 0.07], [0.008, yToit + 0.02, zA + 0.07]], M.bas ? '#1d1e22' : teinte, T.carrosserie);
    else if (M.antenne) barre(at, [0.3, yToit + 0.01, zA], [0.3, yToit + 0.32, zA - 0.16], 0.004, '#151517', 0);
    at.detour = null; // l'habitacle reste à sa place
    // l'habitacle, qu'on voit par les vitres : plancher, garnitures, ciel de toit, planche de bord, volant (à gauche, +x),
    // sièges et appuie-têtes, banquette (une fourgonnette : la cloison derrière les sièges)
    const wi = Math.min(W(zPB), W(zLun)) - 0.12, sol = 0.34, SIEGE = (v & 0x100) ? '#8a7d6a' : '#3a3c42', GARN = '#2f3034';
    if (M.sport) habitacleSport(at, extra, cr, M, teinte);
    else {
      at.quad([wi, sol, zLun], [-wi, sol, zLun], [-wi, sol, zPB], [wi, sol, zPB], '#26272b', 0, [0, 1, 0]);
      for (const s of [1, -1]) at.quad([s * wi, sol, zLun], [s * wi, sol, zPB], [s * wi, ys(zPB) - 0.02, zPB], [s * wi, ys(zLun) - 0.02, zLun], GARN, 0, [-s, 0, 0]);
      at.quad([wi, yToit - 0.05, zLun], [-wi, yToit - 0.05, zLun], [-wi, yToit - 0.05, zPB], [wi, yToit - 0.05, zPB], '#cfc8bb', 0, [0, -1, 0]);
      at.quad([wi, sol, zLun + 0.02], [-wi, sol, zLun + 0.02], [-wi, ys(zLun), zLun + 0.02], [wi, ys(zLun), zLun + 0.02], GARN, 0, [0, 0, 1]);
      const yDash = ys(zPB) - 0.19;
      extra.push(B(2 * wi, 0.3, 0.42, '#232428', 0, yDash, zPB - 0.21), B(0.36, 0.05, 0.16, '#1b1c1f', 0.37, yDash + 0.17, zPB - 0.36), C(0.17, 0.17, 0.035, 12, '#141517', 0.37, 0.88, zPB - 0.48, 'z'));
      const zs = zPB - 0.98, zb = zPB - 1.86;
      for (const x of [0.37, -0.37]) extra.push(B(0.5, 0.14, 0.5, SIEGE, x, 0.5, zs), B(0.5, 0.55, 0.12, SIEGE, x, 0.84, zs - 0.27), B(0.26, 0.17, 0.1, SIEGE, x, 1.22, zs - 0.3));
      if (M.cargo) extra.push(B(2 * wi, yToit - 0.1 - sol, 0.03, '#3a3c42', 0, (yToit - 0.1 + sol) / 2, zs - 0.42));
      else {
        extra.push(B(2 * wi - 0.1, 0.14, 0.48, SIEGE, 0, 0.5, zb), B(2 * wi - 0.1, 0.5, 0.12, SIEGE, 0, 0.8, zb - 0.27));
        for (const x of [0.42, -0.42]) extra.push(B(0.24, 0.15, 0.1, SIEGE, x, 1.14, zb - 0.29));
      }
    }
    // roues : fusionnées à la caisse pour une voiture garée ; à part pour une voiture qui roule (voir plus bas). La Vrille
    // garée : ses étriers aussi
    if (!roule) for (const [x, z] of [[M.xr, M.zAv], [-M.xr, M.zAv], [M.xr, M.zAr], [-M.xr, M.zAr]]) extra.push(deplacer(roueVoiture(M, x > 0 ? 1 : -1, false, z < 0).clone(), x, M.rr, z));
    if (!roule && M.sport) for (const z of [M.zAv, M.zAr]) extra.push(deplacer(etriersVoiture(M, z < 0), 0, M.rr, z));
    // les vitres à part : transparentes (MAT_VITRE), on voit l'habitacle
    const lv = at.lots.get(VITRE + '|'), atV = new Atelier();
    at.lots.delete(VITRE + '|'); atV.lots.set(VITRE + '|', lv);
    geo = { corps: fusion([...at.geos(), ...extra]), vitres: fusion(atV.geos()) };
    if (ouvrante) {
      // la portière : sa tôle et sa vitre, et une contre-porte dedans ; dans le repère de sa charnière
      const z0 = P0.z0, z1 = P0.z1, xi = P0.x - 0.07, yb0 = lin(M.yb), ys0 = lin(M.ys);
      atP.quad([xi, yb0(z1) + 0.12, z1], [xi, yb0(z0) + 0.12, z0], [xi, ys0(z0), z0], [xi, ys0(z1), z1], '#2f3034', 0, [-1, 0, 0]);
      const lp = atP.lots.get(VITRE + '|'), atPV = new Atelier();
      if (lp) { atP.lots.delete(VITRE + '|'); atPV.lots.set(VITRE + '|', lp); }
      const vers = g => { g.translate(-P0.x, 0, -P0.z1); return g; };
      geo.porte = vers(fusion(atP.geos())); geo.porteVitre = lp ? vers(fusion(atPV.geos())) : null; geo.charniere = [P0.x, P0.z1];
    }
    VOITURES.set(cle, geo);
  }
  const m = new THREE.Mesh(geo.corps, MAT); m.castShadow = true;
  const vitre = new THREE.Mesh(geo.vitres, MAT_VITRE); vitre.renderOrder = 3; m.add(vitre);
  m.userData.verre = vitre; m.userData.verrePorte = null; m.userData.casse = 0; // (les vitres qui éclatent : casserVitres)
  if (geo.porte) {
    // la portière du conducteur, sur sa charnière (à l'avant de la porte) ; elle s'ouvre vers l'extérieur (rotation < 0)
    const ch = new THREE.Group(); ch.position.set(geo.charniere[0], 0, geo.charniere[1]); m.add(ch);
    const pt = new THREE.Mesh(geo.porte, MAT); pt.castShadow = true; ch.add(pt);
    if (geo.porteVitre) { const pv = new THREE.Mesh(geo.porteVitre, MAT_VITRE); pv.renderOrder = 3; ch.add(pv); m.userData.verrePorte = pv; }
    m.userData.porte = ch;
  }
  m.userData.vitres = geo.vitres; m.userData.corps = geo.corps;
  m.userData.nom = nom; m.userData.couleur = couleur; m.userData.poste = posteVoiture(M);
  if (roule) {
    // ses phares (allumés la nuit : main.js), au milieu des optiques de la face avant et de l'arrière
    const O = placeOptiques(M);
    m.userData.phares = eclairage(M.phares || { av: [(O.av[0] + O.av[1]) / 2, (O.av[2] + O.av[3]) / 2, O.zF + 0.012], ar: [(O.ar[0] + O.ar[1]) / 2, (O.ar[2] + O.ar[3]) / 2, O.zR - 0.012], halo: 0.17 }, m);
    // un essieu : ses deux roues, autour de son axe (géométrie partagée par modèle)
    let ge = ESSIEUX.get(nom);
    if (!ge) { ge = fusion([deplacer(roueVoiture(M, 1).clone(), M.xr, 0, 0), deplacer(roueVoiture(M, -1).clone(), -M.xr, 0, 0)]); ESSIEUX.set(nom, ge); }
    m.userData.essieux = [M.zAv, M.zAr].map(z => { const e = new THREE.Mesh(ge, MAT); e.position.set(0, M.rr, z); e.castShadow = true; m.add(e); return e; });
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
