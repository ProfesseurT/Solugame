/* Les arbres en décembre (Teddy, 02/12/2026 : « sublimer » le monde ; le jeu se passe du 8 au 20 décembre, les vignes sont
   au repos, les arbres avaient encore leurs couleurs d'automne). Les feuillus presque nus : une ramure construite en code
   (le tronc et son empattement, les charpentières, les branches, les rameaux : des tubes qui s'effilent, qui se ramifient
   d'après leur espèce) et, autour, la masse des brindilles, trop fines pour être dessinées une à une : une enveloppe
   transparente qui épouse la ramure (MAT_RAMURE : une dentelle de brindilles, une texture dessinée au démarrage, plus dense
   au cœur, à jour sur les bords, qui s'allume à contre-jour). Les chênes et les charmes gardent une partie de leurs feuilles
   sèches, brun roux (marcescents) ; quelques dernières feuilles aux platanes et aux érables ; du gui dans les peupliers et
   les fruitiers. Les persistants restent verts (le cèdre en étages : cedre ; les pins, les ifs, les buis, les haies : à leur
   place, monde.js et quartier.js).
   Le coût (palier moyen, 1280 x 800, mesuré le 02/12/2026) : quelques appels de dessin de plus (les détails des arbres
   proches, les enveloppes), de 40 à 90 000 triangles vus de plus, un peu plus d'ombre ; la carte graphique de 0,7 à
   2,5 ms de plus là où beaucoup d'enveloppes se recouvrent (la rue du bourg, les arbres de Solumatic).
   Ce qui se voit de loin (le tronc, les charpentières, les grosses branches) porte une ombre et va avec le décor de son
   quartier ; les branches moyennes et les rameaux sont des détails dessinés de près seulement (userData.detail, lod.js),
   sans ombre portée (une ramure fine dans la carte d'ombre ne ferait que des pointillés). Les enveloppes sont fusionnées
   par grandes cases (Ramures : quelques appels de dessin pour tout le monde). Le tirage au sort du monde ne bouge pas :
   chaque arbre a sa propre graine, d'après sa place. */
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { T, UNI, BRUIT, SOLEIL, GLSL_VENT, S, teinter } from './modeles.js';
import { hasard, hache } from './outils.js';

const COUL = new Map();
const coul = h => { let c = COUL.get(h); if (!c) COUL.set(h, c = new THREE.Color(h)); return c; };
const norm = v => { const l = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const rad = d => d * Math.PI / 180;
// deux directions perpendiculaires à d (unitaire), et entre elles
function perp(d) {
  const u = Math.abs(d[1]) < 0.9 ? norm([-d[2], 0, d[0]]) : norm([1 - d[0] * d[0], -d[0] * d[1], -d[0] * d[2]]);
  return [u, [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]]];
}

/* Les espèces. base : où commence le houppier (part de la hauteur) ; chef : le tronc monte jusqu'en haut (bouleau,
   peuplier, charme en colonne) et porte ses charpentières tout du long, plus courtes en haut (cone) ; sinon il s'arrête au
   houppier et s'y divise. Par niveau (0 le tronc, 1 les charpentières, 2 les branches, 3 les rameaux) : n le nombre
   d'enfants, a leur angle avec leur parent (degrés ; les charpentières, avec la verticale), l leur longueur (part de celle
   du parent ; les charpentières, de la hauteur), m leur montée (vers le haut, ou vers le bas : les rameaux pendants du
   bouleau), t leur tortuosité, f0 d'où ils partent le long du parent. r0 : le rayon du tronc (part de la hauteur), rt :
   celui du haut du tronc, rr : un enfant / son parent. Le bois : ecorce (le tronc, modeles.js type 40 : clair, les plaques
   du platane ; blanc, les lenticelles du bouleau ; sinon les sillons), brin (les rameaux, la couleur de l'enveloppe). dens :
   l'opacité de l'enveloppe, marge : jusqu'où elle dépasse des rameaux ; feu : la part des feuilles encore accrochées (fe :
   roux, celles du chêne ; pale, celles du charme) ; gui : la chance d'en porter. */
const ESPECES = {
  platane: { ecorce: '#a99a7c', brin: '#76654f', base: 0.36, n: [0, 5, 5, 3], a: [0, [26, 46], [34, 56], [36, 58]], l: [0, 0.52, 0.52, 0.42], m: [0, 0.1, 0.04, 0.02], t: [0.04, 0.22, 0.28, 0.3], f0: [0, 0.78, 0.3, 0.35], r0: 0.026, rt: 0.72, rr: 0.58, dens: 0.42, marge: 0.25, feu: 0, fe: 'roux' },
  chene: { ecorce: '#5a4636', brin: '#5d4b3b', base: 0.3, n: [0, 5, 4, 3], a: [0, [46, 78], [38, 66], [38, 62]], l: [0, 0.52, 0.55, 0.45], m: [0, 0.0, 0.0, 0.03], t: [0.06, 0.45, 0.45, 0.4], f0: [0, 0.75, 0.25, 0.3], r0: 0.03, rt: 0.7, rr: 0.55, dens: 0.5, marge: 0.25, feu: 0.3, fe: 'roux' },
  tilleul: { ecorce: '#5e5048', brin: '#6f4637', base: 0.3, n: [0, 5, 5, 3], a: [0, [22, 42], [32, 52], [34, 54]], l: [0, 0.58, 0.5, 0.4], m: [0, 0.14, 0.06, 0.04], t: [0.04, 0.2, 0.26, 0.3], f0: [0, 0.76, 0.3, 0.3], r0: 0.022, rt: 0.72, rr: 0.56, dens: 0.62, marge: 0.2, feu: 0, fe: 'roux' },
  erable: { ecorce: '#6a5a4a', brin: '#6b5745', base: 0.32, n: [0, 5, 4, 3], a: [0, [28, 52], [34, 56], [36, 56]], l: [0, 0.55, 0.5, 0.42], m: [0, 0.08, 0.04, 0.03], t: [0.05, 0.3, 0.3, 0.3], f0: [0, 0.76, 0.3, 0.3], r0: 0.022, rt: 0.72, rr: 0.56, dens: 0.55, marge: 0.2, feu: 0.02, fe: 'roux' },
  charme: { ecorce: '#7d776a', brin: '#6a6458', base: 0.22, n: [0, 6, 4, 3], a: [0, [22, 42], [30, 50], [34, 54]], l: [0, 0.55, 0.45, 0.4], m: [0, 0.18, 0.08, 0.04], t: [0.04, 0.25, 0.3, 0.3], f0: [0, 0.7, 0.3, 0.3], r0: 0.02, rt: 0.72, rr: 0.55, dens: 0.6, marge: 0.2, feu: 0.32, fe: 'pale' },
  colonne: { ecorce: '#7d776a', brin: '#6a6458', base: 0.12, chef: true, cone: 0.45, n: [0, 11, 3, 2], a: [0, [14, 28], [24, 40], [28, 44]], l: [0, 0.26, 0.45, 0.45], m: [0, 0.22, 0.12, 0.06], t: [0.02, 0.15, 0.25, 0.3], f0: [0, 0, 0.3, 0.3], r0: 0.02, rt: 0.2, rr: 0.5, dens: 0.6, marge: 0.2, feu: 0.32, fe: 'pale' },
  bouleau: { ecorce: '#e6e2d8', brin: '#5a3f46', base: 0.22, chef: true, cone: 0.6, n: [0, 9, 3, 3], a: [0, [38, 58], [30, 50], [30, 50]], l: [0, 0.32, 0.5, 0.5], m: [0, 0.04, -0.28, -0.45], t: [0.03, 0.2, 0.3, 0.3], f0: [0, 0, 0.3, 0.3], r0: 0.016, rt: 0.25, rr: 0.5, dens: 0.45, marge: 0.25, feu: 0, fe: 'roux' },
  peuplier: { ecorce: '#7a7264', brin: '#776f5d', base: 0.1, chef: true, cone: 0.35, n: [0, 14, 2, 1], a: [0, [10, 22], [18, 32], [20, 35]], l: [0, 0.3, 0.42, 0.45], m: [0, 0.3, 0.25, 0.2], t: [0.02, 0.12, 0.2, 0.25], f0: [0, 0, 0.35, 0.4], r0: 0.022, rt: 0.2, rr: 0.5, dens: 0.38, marge: 0.15, feu: 0, fe: 'roux', gui: 0.45 },
  fruitier: { ecorce: '#5b4a3a', brin: '#6a5240', base: 0.32, n: [0, 4, 4, 3], a: [0, [44, 68], [34, 60], [34, 58]], l: [0, 0.58, 0.5, 0.42], m: [0, 0.1, 0.06, 0.06], t: [0.08, 0.55, 0.5, 0.4], f0: [0, 0.75, 0.25, 0.3], r0: 0.035, rt: 0.75, rr: 0.55, dens: 0.5, marge: 0.2, feu: 0, fe: 'roux', gui: 0.35 },
};
const SEG = [3, 3, 2, 1, 1];          // segments par tube, selon le niveau
const FIN = [0, 0.35, 0.3, 0, 0];     // le rayon du bout d'un tube (part de celui de sa base ; le tronc : rt)
// le nombre de côtés d'un tube, d'après son rayon (de loin, deux de moins)
const cotes = (r, loin) => { const s = r >= 0.2 ? 8 : r >= 0.1 ? 6 : r >= 0.05 ? 5 : r >= 0.025 ? 4 : 3; return loin ? Math.max(3, s - 2) : s; };

// Des tubes (un tronc, des branches) en triangles dépliés : position, normale, couleur, type de matière (l'écorce), poids
// du vent (d'après la place du sommet : nul au pied, plus fort au bout des branches ; les sommets d'une jointure ont le même,
// rien ne se décolle au vent). Les anneaux dans un tampon réutilisé, le poids calculé une fois par sommet d'anneau.
const ANN = new Float64Array(4 * 8 * 8); // (x, y, z, poids) par sommet d'anneau : 8 anneaux de 8 côtés au plus
class Tubes {
  constructor() { this.p = []; this.c = []; this.v = []; }
  // P : les points de l'axe ([x, y, z]), R : leurs rayons (0 au dernier : une pointe), c : la couleur, poids(x, y, z), s : côtés
  tube(P, R, c, poids, s) {
    const n = P.length, A = ANN, cp = this.p, cc = this.c, cv = this.v;
    let nx = 0, ny = 0, nz = 0;
    for (let i = 0; i < n; i++) {
      const a = P[i > 0 ? i - 1 : 0], b = P[i < n - 1 ? i + 1 : n - 1], q = P[i];
      let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2];
      const lt = Math.sqrt(tx * tx + ty * ty + tz * tz) || 1; tx /= lt; ty /= lt; tz /= lt;
      if (i === 0) { if (Math.abs(ty) < 0.9) { nx = -tz; ny = 0; nz = tx; } else { nx = 1; ny = 0; nz = 0; } }
      // (le repère suit l'axe d'un anneau à l'autre : le tube ne se vrille pas)
      const d = nx * tx + ny * ty + nz * tz; nx -= d * tx; ny -= d * ty; nz -= d * tz;
      const ln = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= ln; ny /= ln; nz /= ln;
      const bx = ty * nz - tz * ny, by = tz * nx - tx * nz, bz = tx * ny - ty * nx, r = R[i];
      for (let j = 0; j < s; j++) {
        const an = j / s * 6.283185, ca = Math.cos(an) * r, sa = Math.sin(an) * r, o = (i * s + j) * 4;
        const x = q[0] + ca * nx + sa * bx, y = q[1] + ca * ny + sa * by, z = q[2] + ca * nz + sa * bz;
        A[o] = x; A[o + 1] = y; A[o + 2] = z; A[o + 3] = poids(x, y, z);
      }
    }
    const som = o => { cp.push(A[o], A[o + 1], A[o + 2]); cc.push(c.r, c.g, c.b); cv.push(A[o + 3]); };
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < s; j++) {
      const j1 = (j + 1) % s, a = (i * s + j) * 4, b = (i * s + j1) * 4, d = ((i + 1) * s + j) * 4, e = ((i + 1) * s + j1) * 4;
      som(a); som(b); som(d);
      if (R[i + 1] > 0) { som(b); som(e); som(d); }
    }
  }
  geo(type = T.ecorce) {
    const g = new THREE.BufferGeometry(), nv = this.p.length / 3, p = new Float32Array(this.p), n = new Float32Array(nv * 3);
    // (des normales de face : elles ne servent qu'à la fusion ; le décor les recalcule en moyennes, monde.js : Grille)
    for (let i = 0; i < nv * 3; i += 9) {
      const ux = p[i + 3] - p[i], uy = p[i + 4] - p[i + 1], uz = p[i + 5] - p[i + 2], vx = p[i + 6] - p[i], vy = p[i + 7] - p[i + 1], vz = p[i + 8] - p[i + 2];
      let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.sqrt(x * x + y * y + z * z) || 1; x /= l; y /= l; z /= l;
      for (let k = 0; k < 9; k += 3) { n[i + k] = x; n[i + k + 1] = y; n[i + k + 2] = z; }
    }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(n, 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.c), 3));
    g.setAttribute('aMat', new THREE.BufferAttribute(new Float32Array(nv).fill(type), 1));
    g.setAttribute('aVent', new THREE.BufferAttribute(new Float32Array(this.v), 1));
    return g;
  }
}
// le poids du vent sur une géométrie déjà faite (une boule de gui, un étage du cèdre)
function venter(g, poids) {
  const p = g.attributes.position.array, w = new Float32Array(p.length / 3);
  for (let i = 0; i < w.length; i++) w[i] = poids(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
  g.setAttribute('aVent', new THREE.BufferAttribute(w, 1));
  return g;
}

/* L'enveloppe des brindilles : une boule (icosaèdre subdivisé, indexé) dont chaque sommet est poussé jusqu'au rameau le
   plus loin dans sa direction (la fonction d'appui de leurs bouts : l'enveloppe convexe de la ramure), un peu au-delà
   (marge), bosselée par trois ondes ; sa normale reste celle de la boule (un éclairage doux, de volume). Couleur : celle des
   rameaux, plus sombre dessous ; alpha : la part des feuilles encore accrochées (0 à 0,5 : roux ; 0,5 à 1 : pâle) ; aDens :
   l'opacité. */
const SPH = new Map();
function sphere(det) {
  let s = SPH.get(det);
  if (!s) {
    const g0 = new THREE.IcosahedronGeometry(1, det); g0.deleteAttribute('normal'); g0.deleteAttribute('uv');
    const g = mergeVertices(g0);
    SPH.set(det, s = { p: g.attributes.position.array, i: g.index.array });
  }
  return s;
}
function enveloppe(pts, E, det, poids, rnd, dens, kFeu = 1) {
  // (dans la boîte des rameaux ramenée à un cube : une ramure en colonne, le peuplier, garde une enveloppe en colonne ;
  // l'appui pris tel quel, en mètres, la gonflait dans les directions de biais)
  let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (const p of pts) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; if (p[2] < z0) z0 = p[2]; if (p[2] > z1) z1 = p[2]; }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2, ex = Math.max(0.4, (x1 - x0) / 2), ey = Math.max(0.4, (y1 - y0) / 2), ez = Math.max(0.4, (z1 - z0) / 2);
  // (chaque bout : sa direction depuis le centre, unitaire, et sa distance, dans la boîte ramenée à un cube)
  const nq = pts.length, Q = new Float64Array(nq * 4);
  for (let j = 0; j < nq; j++) {
    const p = pts[j], qx = (p[0] - cx) / ex, qy = (p[1] - cy) / ey, qz = (p[2] - cz) / ez, l = Math.sqrt(qx * qx + qy * qy + qz * qz) || 1e-6;
    Q[j * 4] = qx / l; Q[j * 4 + 1] = qy / l; Q[j * 4 + 2] = qz / l; Q[j * 4 + 3] = l;
  }
  const { p: U, i: I } = sphere(det), nv = U.length / 3;
  const pos = new Float32Array(nv * 3), col = new Float32Array(nv * 4), vent = new Float32Array(nv), de = new Float32Array(nv);
  const ondes = [0, 1, 2, 3, 4].map(() => [norm([rnd() - 0.5, rnd() - 0.5, rnd() - 0.5]), rnd() * 6.28, 2.5 + rnd() * 6]); // (des bosses de toutes tailles : le contour n'est pas rond)
  // (la part des feuilles sèches varie d'un arbre à l'autre : un jeune chêne les garde presque toutes, un vieux beaucoup moins)
  const c = coul(E.brin), f = E.feu * kFeu * (0.3 + 0.9 * rnd()), feu = E.fe === 'pale' ? 0.5 + 0.5 * f : 0.5 * f;
  for (let k = 0; k < nv; k++) {
    const ux = U[k * 3], uy = U[k * 3 + 1], uz = U[k * 3 + 2];
    // (jusqu'au rameau le plus loin dans un cône de 50 degrés autour de cette direction, ceux du bord du cône comptant moins :
    // l'enveloppe suit les bouts des branches et se creuse entre elles, au lieu de tendre une bulle d'un bout à l'autre)
    let h = 0.3;
    for (let j = 0; j < nq * 4; j += 4) {
      const co = Q[j] * ux + Q[j + 1] * uy + Q[j + 2] * uz;
      if (co < 0.62) continue;
      const v = Q[j + 3] * (0.45 + 0.55 * Math.min(1, (co - 0.62) / 0.33));
      if (v > h) h = v;
    }
    let b = 1;
    for (const [a, ph, f] of ondes) b += 0.06 * Math.sin((a[0] * ux + a[1] * uy + a[2] * uz) * f + ph);
    const x = cx + (ux * h * ex + ux * E.marge) * b, y = cy + (uy * h * ey + uy * E.marge) * b, z = cz + (uz * h * ez + uz * E.marge) * b;
    pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z;
    const sombre = 0.85 + 0.15 * (uy * 0.5 + 0.5); // (à peine plus sombre dessous : pas de bord sombre)
    col[k * 4] = c.r * sombre; col[k * 4 + 1] = c.g * sombre; col[k * 4 + 2] = c.b * sombre; col[k * 4 + 3] = feu;
    vent[k] = poids(x, y, z);
    de[k] = dens * 1.5 * (0.8 + 0.2 * (uy * 0.5 + 0.5)); // (une face seulement : la ramure entière dans son opacité)
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 4));
  g.setAttribute('aVent', new THREE.BufferAttribute(vent, 1));
  g.setAttribute('aDens', new THREE.BufferAttribute(de, 1));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(I), 1));
  g.computeVertexNormals(); // (la vraie normale de l'enveloppe : le bord, vu de biais, s'efface)
  return g;
}

/* Un feuillu en hiver : espece (ESPECES), (x, y, z) son pied, h sa hauteur. o : R (le rayon du houppier, pour le vent),
   r0 (le rayon du tronc), loin (un arbre des collines : moins de côtés et de segments, ni branches fines ni rameaux, une
   enveloppe plus simple), charp (les charpentières données : [[ax, ay, az, bx, by, bz, r]], sans tronc : le vieux chêne de
   la cour), plus (un niveau de rameaux de plus), feu (la part de feuilles sèches, multipliée), dens (l'opacité de
   l'enveloppe, multipliée), graine. Rend { gros, moyens, couronne } : gros (le tronc, les charpentières et les branches de
   plus de 10 cm de rayon, le gui : avec le décor, une ombre), moyens (les branches plus fines et les rameaux : un détail,
   userData.detail, dessiné à moins de 55 m au palier moyen ; null s'il n'y en a pas), couronne (l'enveloppe : Ramures). */
export function arbreHiver(espece, x, y, z, h, o = {}) {
  const E0 = ESPECES[espece], loin = !!o.loin;
  // (plus : un niveau de rameaux de plus, pour un grand arbre vu de tout près)
  const E = o.plus ? { ...E0, n: [...E0.n, 3], a: [...E0.a, [36, 56]], l: [...E0.l, 0.45], m: [...E0.m, 0.03], t: [...E0.t, 0.3], f0: [...E0.f0, 0.35] } : E0;
  const rnd = hasard(o.graine ?? Math.floor(hache(x * 1.37 + 3.1, z * 0.91 - 7.7) * 2147483647));
  const gros = new Tubes(), moyens = new Tubes(), pts = [];
  const yb = y + E.base * h, Rc = o.R ?? h * 0.35, hb = Math.max(1, h * (1 - E.base));
  const poids = (px, py, pz) => py < yb - 0.6 ? 0 : Math.min(0.6, 0.45 * Math.pow(Math.min(1.2, Math.sqrt((px - x) * (px - x) + (pz - z) * (pz - z)) / Rc), 1.4) + 0.2 * Math.max(0, Math.min(1, (py - yb) / hb)) ** 2);
  const cE = coul(E.ecorce), cB = coul(E.brin), cM = cE.clone().lerp(cB, 0.55);
  const emettre = (P, Rr, niv) => {
    const r = Rr[0], dest = r >= 0.1 ? gros : moyens;
    if (loin && dest !== gros) return;
    dest.tube(P, Rr, niv <= 1 ? cE : niv === 2 ? cM : cB, poids, cotes(r, loin));
  };
  // une branche (niveau niv, du point p dans la direction d, longueur L, rayon r), puis ses enfants
  const branche = (niv, p, d, L, r) => {
    const n = loin && niv === 1 ? 2 : SEG[niv], P = [p], Rr = [r], m = E.m[niv], t = E.t[niv];
    let q = p, dir = d;
    for (let i = 1; i <= n; i++) {
      dir = norm([dir[0] + (rnd() - 0.5) * 2 * t, dir[1] + m + (rnd() - 0.5) * 1.2 * t, dir[2] + (rnd() - 0.5) * 2 * t]);
      q = [q[0] + dir[0] * L / n, q[1] + dir[1] * L / n, q[2] + dir[2] * L / n];
      P.push(q); Rr.push(r * (1 - (1 - FIN[niv]) * i / n));
    }
    if (niv >= 2) Rr[n] = 0; // (une branche fine finit en pointe)
    emettre(P, Rr, niv);
    if (niv === 2) pts.push(P[n], P[n >> 1]); else pts.push(P[n]); // (les bouts, pour l'enveloppe ; le milieu des branches, pas celui des rameaux, tout près)
    if (niv + 1 < E.n.length - (loin ? 1 : 0) && E.n[niv + 1]) enfants(niv + 1, P, Rr, L);
  };
  // les enfants d'une branche : le long d'elle (à partir de f0), tournés d'un angle d'or l'un après l'autre
  const enfants = (niv, P, Rr, L) => {
    const nc = E.n[niv], f0 = E.f0[niv], [a0, a1] = E.a[niv], cum = [0];
    for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]));
    const tot = cum[cum.length - 1], phi0 = rnd() * 6.28;
    for (let k = 0; k < nc; k++) {
      const f = f0 + (1 - f0) * (k + 0.25 + 0.5 * rnd()) / nc, s = f * tot;
      let i = 1; while (i < P.length - 1 && cum[i] < s) i++;
      const u = Math.min(1, (s - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1])), A = P[i - 1], B = P[i];
      const pp = [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, A[2] + (B[2] - A[2]) * u], rp = Rr[i - 1] + (Rr[i] - Rr[i - 1]) * u;
      const dp = norm([B[0] - A[0], B[1] - A[1], B[2] - A[2]]), [U, V] = perp(dp);
      const phi = phi0 + k * 2.39996 + (rnd() - 0.5) * 0.5, a = rad(a0 + rnd() * (a1 - a0)), ca = Math.cos(a), sa = Math.sin(a), cp = Math.cos(phi), sp = Math.sin(phi);
      const cd = norm([dp[0] * ca + (U[0] * cp + V[0] * sp) * sa, dp[1] * ca + (U[1] * cp + V[1] * sp) * sa, dp[2] * ca + (U[2] * cp + V[2] * sp) * sa]);
      const cL = L * E.l[niv] * (1 - 0.35 * f) * (0.8 + 0.4 * rnd()), cr = Math.max(0.006, rp * E.rr);
      branche(niv, [pp[0] - cd[0] * rp * 0.6, pp[1] - cd[1] * rp * 0.6, pp[2] - cd[2] * rp * 0.6], cd, cL, cr);
    }
  };
  // le tronc (son empattement au pied), puis les charpentières
  const R0 = o.r0 ?? E.r0 * h, lx = (rnd() - 0.5) * 0.08, lz = (rnd() - 0.5) * 0.08, phi0 = rnd() * 6.28;
  const tronc = (ht, nseg) => {
    const P = [[x, y - 0.05, z], [x, y + 0.45, z]], Rr = [R0 * 1.38, R0 * 1.04];
    for (let i = 1; i <= nseg; i++) { const v = i / nseg; P.push([x + lx * ht * v + (rnd() - 0.5) * 0.1, y + 0.45 + (ht - 0.45) * v, z + lz * ht * v + (rnd() - 0.5) * 0.1]); Rr.push(R0 * (1 - (1 - E.rt) * v)); }
    gros.tube(P, Rr, cE, poids, cotes(R0, loin));
    return P;
  };
  // (le rayon et le point du tronc à la hauteur yy : sur son axe)
  const surTronc = (P, yy, ht) => { const v = Math.max(0, Math.min(1, (yy - y - 0.45) / (ht - 0.45))); return [[x + lx * ht * v, yy, z + lz * ht * v], R0 * (1 - (1 - E.rt) * v)]; };
  if (o.charp) {
    for (const [ax, ay, az, bx, by, bz, r] of o.charp) branche(1, [ax, ay, az], norm([bx - ax, by - ay, bz - az]), Math.hypot(bx - ax, by - ay, bz - az), r);
  } else if (!E.chef) {
    const ht = E.base * h + 0.5, P = tronc(ht, 3), n1 = E.n[1], [a0, a1] = E.a[1];
    for (let k = 0; k < n1; k++) {
      const f = E.f0[1] + (1 - E.f0[1]) * (k + 0.5) / n1, [pp, rp] = surTronc(P, y + ht * f, ht);
      // (la première, presque droite : la flèche du houppier)
      const phi = phi0 + k * 2.39996 + (rnd() - 0.5) * 0.4, a = rad(k === 0 ? a0 * 0.35 : a0 + rnd() * (a1 - a0));
      const cd = [Math.sin(a) * Math.cos(phi), Math.cos(a), Math.sin(a) * Math.sin(phi)];
      branche(1, [pp[0] - cd[0] * rp * 0.6, pp[1], pp[2] - cd[2] * rp * 0.6], cd, h * E.l[1] * (0.85 + 0.3 * rnd()), rp * 0.68);
    }
  } else {
    const ht = 0.95 * h, P = tronc(ht, 4), n1 = E.n[1], [a0, a1] = E.a[1];
    pts.push(P[P.length - 1]);
    for (let k = 0; k < n1; k++) {
      const fy = E.base + (0.93 - E.base) * (k + 0.5) / n1, [pp, rp] = surTronc(P, y + h * fy, ht);
      const phi = phi0 + k * 2.39996 + (rnd() - 0.5) * 0.4, a = rad(a0 + rnd() * (a1 - a0));
      const cd = [Math.sin(a) * Math.cos(phi), Math.cos(a), Math.sin(a) * Math.sin(phi)];
      const L = h * E.l[1] * (1 - E.cone * (fy - E.base) / (0.93 - E.base)) * (0.8 + 0.4 * rnd());
      branche(1, [pp[0] - cd[0] * rp * 0.5, pp[1], pp[2] - cd[2] * rp * 0.5], cd, L, Math.max(0.012, rp * 0.55));
    }
  }
  // le gui : une à trois boules vert jaune dans le haut du houppier
  const extras = [];
  if (E.gui && rnd() < E.gui) {
    const nb = 1 + Math.floor(rnd() * 3), hauts = pts.filter(p => p[1] > yb + hb * 0.35);
    for (let k = 0; k < nb && hauts.length; k++) {
      const p = hauts[Math.floor(rnd() * hauts.length)], r = (0.3 + 0.22 * rnd()) * Math.min(1, h / 10), c = k % 2 ? '#5f6c33' : '#717d3c';
      extras.push(venter(teinter(S(r, c, p[0], p[1], p[2], 1, 0.82, 1, 1), c, T.feuillage), poids));
    }
  }
  const res = { gros: extras.length ? mergeGeometries([gros.geo(), ...extras]) : gros.geo(), moyens: null, couronne: null };
  if (moyens.p.length) { res.moyens = moyens.geo(); res.moyens.userData.detail = 0.16; }
  if (pts.length >= 4) res.couronne = enveloppe(pts, E, loin ? 1 : 2, poids, rnd, E.dens * (o.dens ?? 1), o.feu ?? 1);
  return res;
}

/* Le cèdre (persistant) : un tronc puissant, des étages de rameaux presque horizontaux, larges et plats, d'un vert bleuté
   sombre, de plus en plus petits vers le haut, chacun sur sa charpentière ; une seule géométrie (avec le décor) */
export function cedre(x, y, z, k, rot = 0) {
  const rnd = hasard(Math.floor(hache(x * 0.71 + 1.3, z * 1.19 - 2.9) * 2147483647)), t = new Tubes(), L = [], BOIS = coul('#5a4a3c');
  const poids = (px, py, pz) => Math.min(0.45, 0.32 * Math.min(1, Math.hypot(px - x, pz - z) / (4.8 * k)) + 0.12 * Math.max(0, Math.min(1, (py - y - 2 * k) / (7 * k))));
  // le tronc puissant, qui se divise en deux flèches vers 4,5 m (un vieux cèdre a la tête plate)
  t.tube([[x, y - 0.05, z], [x, y + 0.5 * k, z], [x + 0.1 * k, y + 4.6 * k, z - 0.05 * k]], [0.7 * k, 0.5 * k, 0.38 * k], BOIS, poids, 8);
  const fl = [0, 1].map(j => { const a = rot + j * Math.PI + 0.4, e = (0.7 + 0.3 * rnd()) * k; return [x + 0.1 * k + Math.cos(a) * e, y + (8 - j * 0.9) * k, z + Math.sin(a) * e]; });
  for (const f of fl) t.tube([[x + 0.1 * k, y + 4.4 * k, z - 0.05 * k], [(x + f[0]) / 2, y + 6.4 * k, (z + f[2]) / 2], f], [0.3 * k, 0.2 * k, 0.07 * k], BOIS, poids, 6);
  // les étages : de grands plateaux presque horizontaux, chacun sur sa charpentière, tournés d'un angle d'or, plus courts
  // vers le haut ; chacun deux masses qui se chevauchent. (01/01/2027 : le premier étage à 4,5 m au lieu de 2,5, les
  // suivants resserrés, la cime à la même hauteur : à pied sous le cèdre du parking du domaine, la caméra, à 3 m, entrait
  // dans ses deux premiers plateaux ; on passe dessous, elle aussi)
  const VERTS = ['#3a5636', '#41603d', '#35502f'];
  for (let i = 0; i < 8; i++) {
    const yi = y + (4.5 + i * 0.53 + (rnd() - 0.5) * 0.3) * k, a = rot + i * 2.39996 + (rnd() - 0.5) * 0.4, f = fl[i % 2];
    const d = (3.3 - i * 0.3) * (0.65 + 0.35 * rnd()) * k, R = (2.7 - i * 0.2) * k, cx = x + Math.cos(a) * d, cz = z + Math.sin(a) * d;
    const ax = i < 2 ? x : (x + f[0]) / 2, az = i < 2 ? z : (z + f[2]) / 2;
    t.tube([[ax, yi - 0.5 * k, az], [(ax + cx) / 2, yi - 0.2 * k, (az + cz) / 2], [cx, yi - 0.15 * k, cz]], [0.18 * k, 0.12 * k, 0.05 * k], BOIS, poids, 5);
    for (let j = 0; j < 2; j++) {
      const c = VERTS[(i + j) % 3], b = a + (j - 0.5) * 0.9, e = R * 0.35;
      L.push(venter(teinter(S(R * (0.75 + 0.15 * rnd()), c, cx + Math.cos(b) * e, yi + j * 0.15 * k, cz + Math.sin(b) * e, 1, 0.24 + 0.06 * rnd(), 0.85, 1), c, T.feuillage), poids));
    }
  }
  // la tête plate
  for (const f of fl) L.push(venter(teinter(S(1.9 * k, VERTS[1], f[0], f[1] - 0.2 * k, f[2], 1, 0.32, 0.9, 1), VERTS[1], T.feuillage), poids));
  return mergeGeometries([t.geo(), ...L]);
}

/* La texture des brindilles, dessinée une fois au démarrage (256 x 256 pour 1,2 m, tuilable) : R, des brindilles fines et
   serrées, plutôt dressées (à 50 degrés au plus de la verticale), certaines fourchues ; G, des rameaux plus longs et plus
   épais ; B, un grain de bouquets (des taches floues). Ses niveaux réduits (mipmaps) en font la moyenne au loin : rien ne
   scintille, et la carte graphique n'a qu'une lecture à faire par couche. */
function textureBrindilles() {
  const N = 256, cv = document.createElement('canvas'); cv.width = cv.height = N;
  const c = cv.getContext('2d'), r = hasard(4711);
  c.fillStyle = '#000'; c.fillRect(0, 0, N, N);
  c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  // un trait, recopié de l'autre côté des bords qu'il touche (la texture se raccorde)
  const trait = (x0, y0, x1, y1) => {
    const m = c.lineWidth + 2, ox = [0], oy = [0];
    if (Math.min(x0, x1) < m) ox.push(N); if (Math.max(x0, x1) > N - m) ox.push(-N);
    if (Math.min(y0, y1) < m) oy.push(N); if (Math.max(y0, y1) > N - m) oy.push(-N);
    for (const dx of ox) for (const dy of oy) { c.beginPath(); c.moveTo(x0 + dx, y0 + dy); c.lineTo(x1 + dx, y1 + dy); c.stroke(); }
  };
  const couche = (coul, n, l0, l1, w0, w1, fourche) => {
    c.strokeStyle = coul;
    for (let i = 0; i < n; i++) {
      const x = r() * N, y = r() * N, an = -Math.PI / 2 + (r() - 0.5) * 1.75, l = l0 + r() * (l1 - l0), dx = Math.cos(an) * l / 2, dy = Math.sin(an) * l / 2;
      c.lineWidth = w0 + r() * (w1 - w0);
      trait(x - dx, y - dy, x + dx, y + dy);
      if (r() < fourche) { const t = 0.2 + 0.4 * r(), b = an + (r() < 0.5 ? 0.6 : -0.6), px = x - dx + 2 * dx * t, py = y - dy + 2 * dy * t; c.lineWidth *= 0.7; trait(px, py, px + Math.cos(b) * l * 0.45, py + Math.sin(b) * l * 0.45); }
    }
  };
  couche('#ff0000', 260, 10, 26, 1.4, 2.6, 0.5);
  couche('#00ff00', 70, 26, 60, 2.6, 4.2, 0.6);
  c.filter = 'blur(5px)'; c.fillStyle = '#0000ff';
  for (let i = 0; i < 40; i++) { const x = r() * N, y = r() * N, s = 8 + r() * 14; for (const dx of [0, N, -N]) for (const dy of [0, N, -N]) { c.globalAlpha = 0.5 + 0.5 * r(); c.beginPath(); c.ellipse(x + dx, y + dy, s, s * 1.4, 0, 0, 6.283); c.fill(); } }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true; t.anisotropy = 4;
  return t;
}
let BRINS = null;

/* La matière des enveloppes : transparente, vue de dehors (une face : la carte graphique ne colore chaque pixel qu'une fois
   par enveloppe), sans ombre. Le motif : la texture des brindilles à deux échelles ; des touffes plus serrées et des trouées ;
   plus dense là où le regard traverse le plus de ramure (face à soi), à jour sur les bords ; les feuilles sèches par
   plaques ; à contre-jour (le soleil bas derrière l'arbre), les brindilles s'allument. La lumière : celle de la scène (le
   soleil, le ciel, la nuit), la normale tirée vers le haut (un éclairage doux, sans face d'ombre franche). */
const LIN = h => { const c = coul(h); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; };
// (l'éclairage de three.js tel qu'il est avant les intérieurs, modeles.js definirInterieur : une enveloppe est toujours
// dehors, ses pixels ne cherchent pas s'ils sont dans le chai, l'entrepôt, une pièce de Solumatic ou le tunnel)
const LUMIERE_DEHORS = THREE.ShaderChunk.lights_fragment_begin;
export const MAT_RAMURE = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false });
MAT_RAMURE.onBeforeCompile = sh => {
  if (!BRINS) BRINS = textureBrindilles();
  sh.uniforms.tBruit = { value: BRUIT }; sh.uniforms.tBrins = { value: BRINS }; sh.uniforms.uTemps = UNI.uTemps; sh.uniforms.uNuit = UNI.uNuit; sh.uniforms.uDore = UNI.uDore; sh.uniforms.uNeige = UNI.uNeige; sh.uniforms.uGivre = UNI.uGivre;
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', `#include <common>
attribute float aVent;
attribute float aDens;
uniform float uTemps;
varying vec3 vPosR;
varying vec3 vNR;
varying float vDens;
${GLSL_VENT}`)
    .replace('#include <begin_vertex>', `#include <begin_vertex>
transformed += cl_vent( transformed, uTemps * 1.6 ) * ( aVent * 0.16 );
vNR = normal; vDens = aDens; vPosR = transformed;`);
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <common>', `#include <common>
uniform sampler2D tBruit;
uniform sampler2D tBrins;
uniform float uNuit;
uniform float uDore;
uniform float uNeige;
uniform float uGivre;
varying vec3 vPosR;
varying vec3 vNR;
varying float vDens;
float cl_tr = 0.0;`)
    .replace('#include <lights_fragment_begin>', LUMIERE_DEHORS)
    .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
normal = normalize( 0.35 * normal + mat3( viewMatrix ) * vec3( 0.0, 1.0, 0.0 ) );`)
    .replace('#include <color_fragment>', `#include <color_fragment>
{
  float cl_feu = vColor.a;
  vec3 nW = normalize( vNR ), vd = normalize( cameraPosition - vPosR ), an = abs( nW );
  float c = abs( dot( nW, vd ) );
  vec2 uv = an.y > max( an.x, an.z ) ? vPosR.xz : ( an.x > an.z ? vPosR.zy : vPosR.xy );
  // les brindilles (deux échelles de la même texture) et leurs rameaux ; des touffes plus serrées et des trouées, à l'échelle
  // de l'arbre (g)
  vec4 b1 = texture( tBrins, uv * 0.83 ), b2 = texture( tBrins, uv * vec2( 2.05, 1.9 ) + 0.37 );
  float tr = 1.0 - ( 1.0 - b1.r ) * ( 1.0 - b1.g ) * ( 1.0 - 0.8 * b2.r );
  float g = texture( tBruit, vPosR.xz * 0.085 + vPosR.y * vec2( 0.05, 0.07 ) + 0.3 ).g;
  // Vers la silhouette (l'enveloppe vue par la tranche, |N.V| petit), la masse des brindilles se dissout : il n'en reste que
  // des rameaux (la couche épaisse de la texture, G) qui dépassent, de plus en plus rares, sans s'assombrir ; le contour
  // n'est plus une ligne (avant : un bord net, plus sombre, une bulle)
  float h = smoothstep( 0.12, 0.8, c ), r = smoothstep( 0.0, 0.3, c + 0.4 * b1.g - 0.32 );
  float a = vDens * ( 0.55 + 0.9 * g ) * ( 0.55 + 0.75 * b1.b ) * ( h * min( 1.0, 0.08 + 1.25 * tr ) + ( 1.0 - h ) * r * b1.g * 0.5 );
  diffuseColor.rgb *= ( 0.8 - 0.2 * tr * h ) * vec3( 1.08, 1.0, 0.86 ); // (une brindille vue de près, plus sombre que la masse, pas au bord ; un peu plus chaude que le ciel qui l'éclaire)
  float kf = cl_feu > 0.5 ? ( cl_feu - 0.5 ) * 2.0 : cl_feu * 2.0;
  if ( kf > 0.002 ) {
    vec4 bq = texture( tBruit, uv * 0.75 + 0.4 );
    float m = bq.a * 0.65 + g * 0.35 + 0.12 * ( bq.r - 0.5 );
    float lf = smoothstep( 0.74 - 0.42 * kf, 0.8 - 0.42 * kf, m ) * smoothstep( 0.15, 0.7, c ); // (pas de feuilles au bord : elles le dessinaient)
    diffuseColor.rgb = mix( diffuseColor.rgb, ( cl_feu > 0.5 ? ${LIN('#9c7c4c')} : ${LIN('#7a4c2a')} ) * ( 0.75 + 0.5 * bq.b ), lf );
    a = mix( a, 0.82, lf );
  }
  // (l'hiver, meteo.js : les brindilles blanchies par le givre, ourlées de neige, un peu plus fournies)
  float cl_hiv = min( 0.72, uGivre * ( 0.42 + 0.3 * g ) + uNeige * ( 0.3 + 0.35 * g ) * ( 0.6 + 0.4 * nW.y ) );
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.78, 0.83, 0.9 ), cl_hiv ); a *= 1.0 + 0.35 * cl_hiv;
  diffuseColor.a = clamp( a, 0.0, 0.9 );
  cl_tr = tr;
}`)
    .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{
  vec3 vd = normalize( vPosR - cameraPosition );
  float s = max( dot( vd, vec3( ${SOLEIL.x.toFixed(4)}, ${SOLEIL.y.toFixed(4)}, ${SOLEIL.z.toFixed(4)} ) ), 0.0 ), s2 = s * s, s4 = s2 * s2;
  float cr = 1.0 - abs( dot( normalize( vNR ), vd ) );
  totalEmissiveRadiance += vec3( 1.0, 0.7, 0.4 ) * ( s4 * s4 * ( 0.3 + 0.7 * cr ) * ( 0.3 + 0.7 * cl_tr ) * 0.3 * ( 1.0 - uNuit ) * mix( 0.35, 1.0, uDore ) );
}`);
};
MAT_RAMURE.customProgramCacheKey = () => 'ramure';

// Les enveloppes, rangées par cases de 256 m (au-delà de 195 m du centre, par quart de tour), puis fusionnées : un
// maillage par case, élagué hors du champ ; dessinées après les autres transparents posés au sol (les ombres de contact).
export class Ramures {
  constructor() { this.cases = new Map(); }
  ajouter(g) {
    if (!g) return;
    g.computeBoundingSphere();
    const c = g.boundingSphere.center, k = Math.hypot(c.x, c.z) > 195 ? 'l' + Math.floor((Math.atan2(c.z, c.x) + Math.PI) / (Math.PI * 2) * 4) : Math.floor(c.x / 256) + ',' + Math.floor(c.z / 256);
    let l = this.cases.get(k);
    if (!l) this.cases.set(k, l = []);
    l.push(g);
  }
  construire(scene) {
    for (const l of this.cases.values()) {
      const g = mergeGeometries(l, false);
      for (const x of l) x.dispose();
      g.computeBoundingSphere();
      const m = new THREE.Mesh(g, MAT_RAMURE);
      m.renderOrder = 2; m.name = 'ramures'; m.matrixAutoUpdate = false;
      scene.add(m);
    }
    this.cases.clear();
  }
}

/* Le tapis de feuilles mortes au pied des arbres nus : sous le houppier, le sol teinté de brun roux par taches (des feuilles
   tombées, mouillées), plus serré près du tronc, son bord irrégulier qui s'efface. Un seul maillage pour tout le monde, qui
   multiplie la couleur du sol déjà dessiné (éclairé, ombré, la nuit comprise : rien à éclairer) ; il s'efface au loin. */
export class Tapis {
  constructor() { this.p = []; this.c = []; }
  // (x, y, z) le pied, r le rayon, k la force (moins sur un trottoir qu'on balaie)
  ajouter(x, y, z, r, k = 0.5) {
    const n = 12, R = [];
    for (let i = 0; i < n; i++) R.push(r * (0.7 + 0.45 * hache(x * 0.71 + i, z * 0.37 - i)));
    const yy = y + 0.065, pt = i => [x + Math.cos(i / n * 6.283185) * R[i % n], yy, z + Math.sin(i / n * 6.283185) * R[i % n]];
    for (let i = 0; i < n; i++) {
      const a = pt(i), b = pt(i + 1);
      this.p.push(x, yy, z, ...b, ...a);
      // (la teinte des feuilles, déjà mêlée de blanc selon la force ; alpha : 1 au pied, 0 au bord)
      const tr = 1 - 0.38 * k, tg = 1 - 0.58 * k, tb = 1 - 0.75 * k;
      this.c.push(tr, tg, tb, 1, tr, tg, tb, 0, tr, tg, tb, 0);
    }
  }
  maillage() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 4));
    const m = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.MultiplyBlending, premultipliedAlpha: true, depthWrite: false, fog: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    m.onBeforeCompile = sh => {
      sh.uniforms.tBruit = { value: BRUIT };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPosT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPosT = transformed;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tBruit;\nvarying vec3 vPosT;')
        .replace('#include <opaque_fragment>', `{
  // (les feuilles : des taches de 4 à 8 cm, leur moyenne au loin ; la force, plus forte près du tronc, nulle au bord)
  float f = smoothstep( 0.38, 0.62, texture( tBruit, vPosT.xz * 0.21 + 0.13 ).b ) * 0.75 + 0.25 * texture( tBruit, vPosT.xz * 0.05 ).g;
  float s = smoothstep( 0.0, 0.7, vColor.a ) * ( 0.35 + 0.9 * f ) * ( 1.0 - smoothstep( 45.0, 100.0, distance( vPosT, cameraPosition ) ) );
  gl_FragColor = vec4( pow( mix( vec3( 1.0 ), vColor.rgb, s ), vec3( 2.2 ) ), 1.0 ); // (le facteur voulu à l'écran : la sortie repasse en sRGB)
}`);
    };
    m.customProgramCacheKey = () => 'tapis';
    const ms = new THREE.Mesh(g, m);
    ms.renderOrder = 1; ms.name = 'feuilles mortes'; ms.matrixAutoUpdate = false;
    return ms;
  }
}
