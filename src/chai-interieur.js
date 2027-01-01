// L'intérieur du chai (Teddy, 28/12/2026 : « rendre l'interieur du chai beaucoup mieux rendu, sans scintillement aussi et les
// outils et détails beaucoup plus stylisé. on a besoin de mettre en avant ça »). La halle, ses cuves, ses barriques, le
// pressoir, la pompe, l'établi et ses outils, tout est ici ; monde.js (chaiEtBureau) garde les murs du dehors, les portes et
// les boîtes. Trois maillages seulement : la halle (MAT_CHAI : des volumes tournés, lisses, aux arêtes arrondies), ce qui est
// écrit (une texture peinte : ardoises, tableau, cadrans, silhouettes des outils), ce qui luit et bouge (un maillage additif :
// halos, rais de lumière, poussière, goutte, aiguille, voyants). Les matières et leurs reflets : modeles.js (cl_chai,
// cl_chaiEmis) ; la lumière : definirInterieur, option chai (LUMIERE_CHAI).
// Ce qui ne bouge pas (d'autres modules y tiennent) : les bondes du rang du haut (travaux.js OU), les vannes des cuves et la
// pompe (travaux.js SO), les palettes (lieux.palette, paletteHors), la place des palox de Marc (x = -68,5, z de -57,2 à -53),
// la table des colis (-72 ; -56,3), le coin du matériel rangé pour la fête (fete.js COIN).
// Rien de plus fin que 2 cm à portée de caméra : les formes sont généreuses, elles se lisent de loin et ne scintillent pas.
import * as THREE from 'three';
import { T, teinter, fusion, indexer, texturePeinte, UNI, RENDU, SOLEIL } from './modeles.js';

/* ---------------------------------------------------------------- les formes */
// place les sommets p et leurs normales n : axe ('y' ; 'x', 'z' : couché), puis rz (penché), ry, puis x, y, z
function placer(p, n, o) {
  const { x = 0, y = 0, z = 0, axe = 'y', ry = 0, rz = 0, rx = 0 } = o, cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz), cx = Math.cos(rx), sx = Math.sin(rx);
  for (const [v, k] of [[p, 1], [n, 0]]) for (let i = 0; i < v.length; i += 3) {
    let a = v[i], b = v[i + 1], c = v[i + 2], q;
    if (axe === 'x') { q = a; a = b; b = -q; } else if (axe === 'z') { q = b; b = -c; c = q; }
    if (rz) { q = a * cz - b * sz; b = a * sz + b * cz; a = q; }
    if (rx) { q = b * cx - c * sx; c = b * sx + c * cx; b = q; }
    if (ry) { q = a * cy + c * sy; c = c * cy - a * sy; a = q; }
    v[i] = a + k * x; v[i + 1] = b + k * y; v[i + 2] = c + k * z;
  }
}
// Les formes qui se répètent (cinq cuves, vingt et une barriques, les bouteilles) : calculées une fois, puis copiées (le démarrage)
let GABARITS = new Map();
const gabarit = (cle, faire) => { let g = GABARITS.get(cle); if (!g) GABARITS.set(cle, g = faire()); return g; };
function poserGeo(L, p, n, c, type, o) {
  p = Float64Array.from(p); n = Float64Array.from(n);
  if (o) placer(p, n, o);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n), 3));
  const q = teinter(g, c, type); L.push(q); return q;
}
// un triangle, tourné comme ses normales
function tri(P, N, a, b, c, na, nb, nc) {
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
  const s = (uy * vz - uz * vy) * (na[0] + nb[0] + nc[0]) + (uz * vx - ux * vz) * (na[1] + nb[1] + nc[1]) + (ux * vy - uy * vx) * (na[2] + nb[2] + nc[2]);
  if (s < 0) [b, c, nb, nc] = [c, b, nc, nb];
  P.push(...a, ...b, ...c); N.push(...na, ...nb, ...nc);
}
// Un pavé aux arêtes arrondies (r : leur rayon) : les faces plates, les chanfreins dont la normale tourne d'une face à l'autre
export function pave(L, w, h, d, c, type, o = {}, r = 0.02) {
  const [p, n] = gabarit(`p${w},${h},${d},${r}`, () => formePave(w, h, d, r));
  return poserGeo(L, p, n, c, type, o);
}
function formePave(w, h, d, r) {
  const H = [w / 2, h / 2, d / 2], P = [], N = []; r = Math.min(r, H[0] * 0.8, H[1] * 0.8, H[2] * 0.8);
  const pt = (a, s, t) => { const v = [0, 0, 0]; for (let k = 0; k < 3; k++) v[k] = s[k] * (k === a ? H[k] : H[k] - r); return v; };
  const nn = (a, s) => { const v = [0, 0, 0]; v[a] = s[a]; return v; };
  for (let a = 0; a < 3; a++) {
    const b = (a + 1) % 3, e = (a + 2) % 3;
    for (const sa of [1, -1]) {
      const q = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([u, v]) => { const s = [0, 0, 0]; s[a] = sa; s[b] = u; s[e] = v; return s; }), m = nn(a, q[0]);
      tri(P, N, pt(a, q[0]), pt(a, q[1]), pt(a, q[2]), m, m, m); tri(P, N, pt(a, q[0]), pt(a, q[2]), pt(a, q[3]), m, m, m);
      // l'arête entre la face a et la face b
      for (const sb of [1, -1]) {
        const s1 = [0, 0, 0], s2 = [0, 0, 0]; s1[a] = s2[a] = sa; s1[b] = s2[b] = sb; s1[e] = 1; s2[e] = -1;
        const A = pt(a, s1), B = pt(b, s1), C = pt(b, s2), D = pt(a, s2), ma = nn(a, s1), mb = nn(b, s1);
        tri(P, N, A, B, C, ma, mb, mb); tri(P, N, A, C, D, ma, mb, ma);
      }
    }
  }
  for (const x of [1, -1]) for (const y of [1, -1]) for (const z of [1, -1]) { const s = [x, y, z]; tri(P, N, pt(0, s), pt(1, s), pt(2, s), nn(0, s), nn(1, s), nn(2, s)); }
  return [P, N];
}
// Un volume tourné autour de y : prof [[rayon, hauteur], ...] du bas vers le haut ; lisse d'un segment à l'autre quand l'angle
// est doux, l'arête vive gardée au-delà de vif degrés ; cols(k) : une teinte par secteur (les douelles)
export function tour(L, prof, seg, c, type, o = {}, cols, vif = 38) {
  const teintes = cols ? Array.from({ length: seg }, (_, k) => cols(k)) : null;
  const lots = gabarit(`t${prof.join(';')}/${seg}/${vif}/${teintes || ''}`, () => formeTour(prof, seg, teintes, vif));
  for (const [coul, [P, N]] of lots) poserGeo(L, P, N, coul ?? c, type, o);
}
function formeTour(prof, seg, teintes, vif) {
  const m = prof.length - 1, nm = [], cv = Math.cos(vif * Math.PI / 180);
  for (let i = 0; i < m; i++) { const dr = prof[i + 1][0] - prof[i][0], dy = prof[i + 1][1] - prof[i][1], l = Math.hypot(dr, dy) || 1; nm.push([dy / l, -dr / l]); }
  const nor = (i, j) => { const a = nm[i], b = nm[j]; if (!b || a[0] * b[0] + a[1] * b[1] < cv) return a; const l = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1; return [(a[0] + b[0]) / l, (a[1] + b[1]) / l]; };
  const lots = new Map();
  for (let k = 0; k < seg; k++) {
    const coul = teintes ? teintes[k] : null; let e = lots.get(coul); if (!e) lots.set(coul, e = [[], []]);
    const a0 = k / seg * 2 * Math.PI, a1 = (k + 1) / seg * 2 * Math.PI, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
    for (let i = 0; i < m; i++) {
      const [r0, y0] = prof[i], [r1, y1] = prof[i + 1], n0 = nor(i, i - 1), n1 = nor(i, i + 1), P = e[0], N = e[1];
      const A = [r0 * c0, y0, r0 * s0], B = [r0 * c1, y0, r0 * s1], C = [r1 * c1, y1, r1 * s1], D = [r1 * c0, y1, r1 * s0];
      const na = [n0[0] * c0, n0[1], n0[0] * s0], nb = [n0[0] * c1, n0[1], n0[0] * s1], nc = [n1[0] * c1, n1[1], n1[0] * s1], nd = [n1[0] * c0, n1[1], n1[0] * s0];
      if (r0 > 1e-5) tri(P, N, A, B, C, na, nb, nc);
      if (r1 > 1e-5) tri(P, N, A, C, D, na, nc, nd);
    }
  }
  return lots;
}
// une tôle ouverte (entonnoir, trémie) : la même forme, vue aussi du dedans (e : l'épaisseur)
const coque = (prof, e = 0.008) => [...prof, ...prof.slice().reverse().map(([a, b]) => [Math.max(0.001, a - e), b])];
// un cylindre aux bords adoucis (r, h, centré), un anneau
export const cyl = (L, r, h, c, type, o, seg = 16, a = Math.min(r * 0.25, h * 0.3, 0.02)) => tour(L, r < 0.045 ? [[0, -h / 2], [r, -h / 2], [r, h / 2], [0, h / 2]] : [[0, -h / 2], [r - a, -h / 2], [r, -h / 2 + a], [r, h / 2 - a], [r - a, h / 2], [0, h / 2]], seg, c, type, o, null, 50);
export function anneau(L, R, r, c, type, o, seg = 20, s2 = 6) {
  const prof = []; for (let i = 0; i <= s2; i++) { const a = -Math.PI / 2 + i / s2 * 2 * Math.PI; prof.push([R + r * Math.cos(a), r * Math.sin(a)]); }
  tour(L, prof, seg, c, type, o, null, 80);
}
export const boule = (L, r, c, type, o, seg = 12, k = 1) => tour(L, Array.from({ length: 7 }, (_, i) => { const a = -Math.PI / 2 + i / 6 * Math.PI; return [r * Math.max(0, Math.cos(a)), k * r * Math.sin(a)]; }), seg, c, type, o, null, 80);
// Un tuyau souple : une courbe lisse par les points (Catmull-Rom), n points par tronçon, les bouts fermés
export function tuyauDoux(L, pts, r, c, type, n = 5, seg = 8) {
  const Q = [], g = i => pts[Math.max(0, Math.min(pts.length - 1, i))];
  if (pts.length === 2) Q.push(pts[0], pts[1]);
  else for (let i = 0; i < pts.length - 1; i++) for (let k = i ? 1 : 0; k <= n; k++) {
    const t = k / n, a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2);
    Q.push([0, 1, 2].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t * t * t)));
  }
  const V = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], U = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); };
  const R = []; let up = null;
  for (let i = 0; i < Q.length; i++) {
    const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], t = U([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    if (!up) up = Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    const u = U(V(t, up)), v = V(u, t); up = v;
    R.push(Array.from({ length: seg }, (_, k) => { const an = k / seg * 2 * Math.PI, co = Math.cos(an), si = Math.sin(an), m = [0, 1, 2].map(j => u[j] * co + v[j] * si); return [[0, 1, 2].map(j => Q[i][j] + r * m[j]), m]; }));
    R[i].t = t;
  }
  const P = [], N = [];
  for (let i = 0; i < R.length - 1; i++) for (let k = 0; k < seg; k++) {
    const A = R[i][k], B = R[i][(k + 1) % seg], C = R[i + 1][(k + 1) % seg], D = R[i + 1][k];
    tri(P, N, A[0], B[0], C[0], A[1], B[1], C[1]); tri(P, N, A[0], C[0], D[0], A[1], C[1], D[1]);
  }
  for (const [i, s] of [[0, -1], [R.length - 1, 1]]) { const m = R[i].t.map(q => q * s); for (let k = 1; k < seg - 1; k++) tri(P, N, R[i][0][0], R[i][k][0], R[i][k + 1][0], m, m, m); }
  return poserGeo(L, P, N, c, type);
}
// un panneau d'un seul quadrilatère, tourné vers n (murs, plafond, vitres), découpé en nu x nv
function plan(L, A, B, C, D, n, c, type) { const P = [], N = []; tri(P, N, A, B, C, n, n, n); tri(P, N, A, C, D, n, n, n); return poserGeo(L, P, N, c, type); }

/* ---------------------------------------------------------------- la lumière (modeles.js : definirInterieur, option chai) */
export const HALLE = { x0: -75.6, x1: -64.4, z0: -59.2, z1: -39.4, y0: 0.06, y1: 6.08, lampes: [-56.5, -51.5, -46.5, -41.5] };
const FEN_O = [-56.5, -45.5, -41.2], FEN_E = [-58.3, -54, -49.7, -45.3, -41]; // les fenêtres (les mêmes que dehors)
export const LUMIERE_CHAI = {
  min: [-75.8, -1, -59.4], max: [-64.2, 6.3, -39.2], chai: true,
  // (le vantail nord, ouvert, fait de l'ombre au-delà de z = -51,45)
  porte: { x: -75.8, y0: -1, y1: 5, z0: -53.8, z1: -50.2 },
  rais: FEN_O.map(z => ({ x: -75.6, y0: 1.2, y1: 2.3, z0: z - 0.37, z1: z + 0.37, meneau: true })),
  ciel: [
    { min: [-75.6, 0.2, -53.6], max: [-75.6, 4.8, -50.4], n: [1, 0, 0], k: 2.5, p: 0.045 },
    { min: [-75.6, 1.3, -56.9], max: [-75.6, 2.2, -56.1], n: [1, 0, 0], k: 0.8, p: 0.3 },
    { min: [-75.6, 1.3, -45.8], max: [-75.6, 2.2, -40.9], n: [1, 0, 0], k: 0.8, p: 0.3 },
    { min: [-64.4, 1.4, -58.5], max: [-64.4, 2.2, -40.8], n: [-1, 0, 0], k: 0.55, p: 0.4 },
  ],
  rebond: [-71.4, 0.1, -55.2, 0.42],
  lampes: HALLE.lampes.map(z => [-70, 4.95, z]), couleur: [1.0, 0.74, 0.44], force: 4.3, portee: 0.07, cone: [0.12, 0.72],
  fond: [0.26, 0.25, 0.25], fondNuit: [0.27, 0.2, 0.15],
  // (l'éclairage de ce qui y entre, dans les matières communes : modeles.js)
  simple: { lampes: HALLE.lampes.map(z => [-70, 5.0, z]) },
};

/* ---------------------------------------------------------------- ce qui est écrit : une texture peinte de 1024 x 860 */
const POLICE = '"Atkinson Hyperlegible Next", "Trebuchet MS", sans-serif';
const CUVEES = ['Gamay', 'Cabernet', 'Chenin', 'Libre', 'Chenin'], NOTES = ['au repos', 'au repos', 'clair', 'rincée', 'à soutirer'];
const ROUGE = [true, true, false, false, false]; // (le vin qu'on voit au tube de niveau)
// les cases, en pixels : [x, y, l, h]
const CASE = { tableau: [0, 0, 640, 384], outils: [0, 384, 640, 384], cuve: i => [644 + (i % 2) * 190, Math.floor(i / 2) * 142, 186, 138], therm: [644, 428, 128, 128], mano: [776, 428, 128, 128], fut: i => [644 + i * 126, 560, 122, 84],
  affiche: [908, 428, 112, 128], ecran: [644, 648, 200, 116], carton: [848, 648, 172, 116], etiq: i => [0 + i * 130, 772, 126, 84], pipe: [400, 772, 200, 84] };
// les outils du panneau : place (u le long du mur vers le nord, v en hauteur, en mètres depuis le coin bas gauche du panneau)
const OUTILS = [['maillet', 0.2, 0.62], ['cle', 0.47, 0.6], ['tirebonde', 0.72, 0.62], ['entonnoir', 0.98, 0.66], ['pipette', 1.22, 0.55], ['densimetre', 1.36, 0.55], ['brosse', 1.53, 0.6], ['marteau', 0.24, 0.2], ['chasse', 0.55, 0.2], ['secateur', 0.98, 0.2], ['ouillette', 1.35, 0.17]];
const PANNEAU = { l: 1.7, h: 1.02, x: -75.52, z0: -58.75, y0: 1.12 };
function peindre(c) {
  const craie = (t, x, y, px, coul = '#ece8dc', al = 'left') => { c.font = `600 ${px}px ${POLICE}`; c.textAlign = al; c.textBaseline = 'middle'; c.fillStyle = coul; c.fillText(t, x, y); };
  const dans = ([x, y, l, h], fond, f) => { c.save(); c.translate(x, y); c.beginPath(); c.rect(0, 0, l, h); c.clip(); c.fillStyle = fond; c.fillRect(0, 0, l, h); f(l, h); c.restore(); };
  const ardoise = (l, h) => { // la craie mal effacée
    for (let i = 0; i < 9; i++) { const g = c.createRadialGradient(l * ((i * 0.37) % 1), h * ((i * 0.61) % 1), 4, l * ((i * 0.37) % 1), h * ((i * 0.61) % 1), l * 0.3); g.addColorStop(0, 'rgba(225,230,222,0.09)'); g.addColorStop(1, 'rgba(225,230,222,0)'); c.fillStyle = g; c.fillRect(0, 0, l, h); }
  };
  dans(CASE.tableau, '#27322d', (l, h) => {
    ardoise(l, h); craie('Les cuves', 24, 40, 40);
    c.strokeStyle = 'rgba(236,232,220,0.8)'; c.lineWidth = 4; c.beginPath(); c.moveTo(22, 72); c.lineTo(l - 24, 70); c.stroke();
    CUVEES.forEach((v, i) => { const y = 108 + i * 54; craie(String(i + 1), 34, y, 38, '#f2c96b'); craie(v, 92, y, 36); craie(NOTES[i], 330, y, 34, i === 4 ? '#f2a48f' : '#cfdccf'); });
  });
  CUVEES.forEach((v, i) => dans(CASE.cuve(i), '#27322d', (l, h) => { ardoise(l, h); craie(String(i + 1), 20, h * 0.36, 62, '#f2c96b'); craie(v, 66, h * 0.36, 27); craie(NOTES[i], l / 2, h * 0.76, 26, '#cfdccf', 'center'); }));
  const cadran = (fond, encre, zone) => (l, h) => {
    c.fillStyle = fond; c.beginPath(); c.arc(l / 2, h / 2, l * 0.5, 0, 7); c.fill();
    if (zone) { c.strokeStyle = zone; c.lineWidth = 12; c.beginPath(); c.arc(l / 2, h / 2, l * 0.36, -0.9, 0.7); c.stroke(); }
    c.strokeStyle = encre; c.lineWidth = 6; for (let k = 0; k <= 8; k++) { const a = Math.PI * (0.75 + k * 1.5 / 8); c.beginPath(); c.moveTo(l / 2 + Math.cos(a) * l * 0.42, h / 2 + Math.sin(a) * l * 0.42); c.lineTo(l / 2 + Math.cos(a) * l * 0.31, h / 2 + Math.sin(a) * l * 0.31); c.stroke(); }
  };
  dans(CASE.therm, '#f4efe2', (l, h) => { cadran('#f4efe2', '#33363a', '#5b9bc4')(l, h); c.strokeStyle = '#b3352b'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(l / 2, h / 2); c.lineTo(l * 0.36, h * 0.3); c.stroke(); c.fillStyle = '#33363a'; c.beginPath(); c.arc(l / 2, h / 2, 9, 0, 7); c.fill(); });
  dans(CASE.mano, '#17191c', cadran('#17191c', '#dfe3e0', '#3f8f5f'));
  ['Chenin', 'Cabernet', 'Gamay'].forEach((v, i) => dans(CASE.fut(i), '#f0e6cd', (l, h) => { c.fillStyle = i ? '#7a2434' : '#b9923e'; c.fillRect(0, 0, l, 16); craie(v, l / 2, h * 0.6, 27, '#3a2c22', 'center'); }));
  dans(CASE.affiche, '#e0b12a', (l, h) => { c.fillStyle = '#26282b'; c.lineWidth = 9; c.strokeStyle = '#26282b'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(l / 2, 20); c.lineTo(l - 16, h - 24); c.lineTo(16, h - 24); c.closePath(); c.stroke(); c.fillRect(l / 2 - 6, 52, 12, 30); c.beginPath(); c.arc(l / 2, 92, 7, 0, 7); c.fill(); });
  dans(CASE.ecran, '#12262b', (l, h) => { craie('Pressoir', 14, 24, 24, '#9fe0d0'); craie('Au repos', 14, 60, 32, '#eaf6f0'); c.fillStyle = '#2f9e63'; c.fillRect(14, 88, l - 28, 10); });
  dans(CASE.carton, '#b98a55', (l, h) => { c.fillStyle = '#7a2434'; c.beginPath(); c.arc(40, h / 2, 26, 0, 7); c.fill(); craie('6 bouteilles', 78, h * 0.36, 16, '#4a3018'); craie('Fragile', 78, h * 0.64, 24, '#4a3018'); });
  // le panneau des outils : le chêne clair, la silhouette de chacun en blanc cassé, plus large que lui ; celle du sécateur
  // reste vide (il est à la vigne)
  dans(CASE.outils, '#5f7468', (l, h) => {
    const k = l / PANNEAU.l; c.setTransform(k, 0, 0, -k, CASE.outils[0], CASE.outils[1] + h);
    c.fillStyle = c.strokeStyle = '#efe7d2'; c.lineCap = c.lineJoin = 'round';
    const tr = (w, ...p) => { c.lineWidth = w; c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); }, ro = (x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
    const S = {
      maillet: () => { tr(0.075, [0, -0.2], [0, 0.1]); tr(0.17, [-0.06, 0.14], [0.06, 0.14]); },
      cle: () => { tr(0.08, [0, -0.2], [0, 0.08]); c.lineWidth = 0.07; c.beginPath(); c.arc(0, 0.17, 0.085, -1.2, 4.3); c.stroke(); },
      tirebonde: () => { tr(0.09, [-0.085, 0.17], [0.085, 0.17]); tr(0.07, [0, 0.17], [0, -0.17]); },
      entonnoir: () => { c.beginPath(); c.moveTo(-0.145, 0.16); c.lineTo(0.145, 0.16); c.lineTo(0.045, -0.02); c.lineTo(0.035, -0.18); c.lineTo(-0.035, -0.18); c.lineTo(-0.045, -0.02); c.closePath(); c.fill(); tr(0.03, [-0.14, 0.16], [0.14, 0.16]); },
      pipette: () => { tr(0.06, [0, -0.24], [0, 0.22]); ro(0, 0.0, 0.055); ro(0, 0.25, 0.05); },
      densimetre: () => { tr(0.045, [0, 0], [0, 0.26]); tr(0.085, [0, -0.2], [0, -0.05]); },
      brosse: () => { tr(0.06, [0, 0], [0, 0.22]); tr(0.13, [0, -0.17], [0, -0.03]); },
      marteau: () => { tr(0.06, [0, -0.13], [0, 0.12]); tr(0.1, [-0.09, 0.14], [0.09, 0.14]); },
      chasse: () => { tr(0.11, [-0.04, -0.06], [0.04, -0.06]); tr(0.07, [0, -0.04], [0, 0.18]); },
      secateur: () => { tr(0.045, [-0.075, -0.13], [0.0, 0.03], [0.045, 0.15]); tr(0.045, [0.075, -0.13], [0.0, 0.03], [-0.03, 0.14]); },
      ouillette: () => { tr(0.19, [0.02, -0.05], [0.02, 0.07]); tr(0.05, [-0.05, 0.02], [-0.2, 0.17]); },
    };
    for (const [n, u, v] of OUTILS) { c.save(); c.translate(u, v); S[n](); c.restore(); }
  });
}

/* ---------------------------------------------------------------- la halle */
const INOX = '#c6ccd1', INOX_F = '#9aa2a9', CHENE = '#8a5c34', BOIS = '#8d6a45', FONTE = '#474c51', CAOUTCHOUC = '#34373b', TUYAU = '#a63f2c', LAITON = '#c98a3c', TV = [0.055, TUYAU];
export const CUVES = [-57.6, -54.3, -51, -47.7, -44.4], XC = -65.6;
const NIVEAU = [2.75, 1.9, 3.05, 0.86, 2.4];
const PASSERELLE = { x0: -67.45, x1: -66.62, z0: -59.15, z1: -53.35, y: 3.36 };
export const CUVE_PORTE = { x: -66.72, y: 0.62, z: CUVES[2] }; // la vanne de la cuve en face de la grande porte, libre (lieux.chaiCuve)
// les barriques : les douelles (une teinte par secteur), le bouge, quatre cercles, le fond en retrait ; rouge : la bande
// tachée de vin entre les cercles du milieu ; dos : le fond qu'on ne voit pas n'est pas fait
export const RF = 0.346; // le rayon au bouge
export function barrique(L, o, { rouge = false, dos = true, teinte = 0, seg = 16 } = {}) {
  const D = [['#a87443', '#9c6a3b', '#b07c4a', '#a26f3f'], ['#8f6238', '#865a32', '#976a3e', '#8a5e35']][teinte], prof = [], H = 0.47;
  for (const u of [-1, -0.62, -0.24, 0.24, 0.62, 1]) prof.push([RF - 0.066 * Math.abs(u) ** 1.9, u * H]);
  if (rouge) { tour(L, prof.slice(0, 3), seg, '', T.cire, { ...o }, k => D[(k * 7) % 4]); tour(L, prof.slice(2, 4), seg, '', T.cire, { ...o }, k => ['#6a2430', '#722a35'][k % 2]); tour(L, prof.slice(3), seg, '', T.cire, { ...o }, k => D[(k * 7) % 4]); }
  else tour(L, prof, seg, '', T.cire, { ...o }, k => D[(k * 7) % 4]);
  for (const u of [-0.94, -0.5, 0.5, 0.94]) { const r = RF - 0.066 * Math.abs(u) ** 1.9 + 0.007, h = Math.abs(u) > 0.7 ? 0.052 : 0.04; tour(L, [[r - 0.012, u * H - h / 2], [r, u * H - h * 0.22], [r, u * H + h * 0.22], [r - 0.012, u * H + h / 2]].filter((_, k) => !(Math.abs(u) > 0.7 && k === (u > 0 ? 3 : 0))), seg, '#6d7276', T.inox, { ...o }, null, 60); }
  for (const s of dos ? [-1, 1] : [-1]) tour(L, s < 0 ? [[0, -H + 0.035], [0.252, -H + 0.035], [0.256, -H], [0.28, -H]] : [[0.28, H], [0.256, H], [0.252, H - 0.035], [0, H - 0.035]], seg, D[1], T.cire, { ...o }, null, 30);
}
// une palette de bois, le dessus à y = 0,14
export function palette(L, x, z, ry = 0) {
  const o = (dx, y, dz) => ({ x: x + dx * Math.cos(ry) + dz * Math.sin(ry), y, z: z + dz * Math.cos(ry) - dx * Math.sin(ry), ry });
  for (const dz of [-0.43, 0, 0.43]) pave(L, 1.18, 0.085, 0.1, '#87684a', T.cire, o(0, 0.0725, dz), 0.012);
  for (let k = 0; k < 5; k++) pave(L, 0.212, 0.027, 1.0, ['#a58560', '#9b7b57', '#ad8e69'][k % 3], T.cire, o(-0.484 + k * 0.242, 0.1265, 0), 0.008);
}
const bouteille = (L, x, y, z, c = '#1f3b2a', cap = '#6d1626') => { tour(L, [[0, 0], [0.036, 0], [0.039, 0.01], [0.039, 0.19], [0.03, 0.225], [0.0155, 0.25], [0.0155, 0.31], [0, 0.31]], 14, c, T.laque, { x, y, z }, null, 50); cyl(L, 0.0185, 0.06, cap, T.laque, { x, y: y + 0.292, z }, 10); tour(L, [[0.0405, 0.06], [0.0405, 0.15]], 14, '#efe6d0', T.cire, { x, y, z }); };
const CARTONS = ['#b98a55', '#ad7f4c', '#c2955f'];

export function halleChai() {
  const L = [], E = [], X = []; // la halle, ce qui est écrit, ce qui luit
  const boites = [], ombres = []; // [x0, z0, x1, z1, haut, h] ; au sol : [x0, z0, x1, z1, force]
  const ob = (x0, z0, x1, z1, f = 0.55) => ombres.push([x0, z0, x1, z1, f]);
  // un rectangle de la texture peinte, tourné vers n ('x', '-x', 'z', '-z'), penché de rx vers l'arrière ; rond : un disque
  const ecrit = (K, x, y, z, w, h, n, penche = 0, rond = 0) => {
    const ang = { x: Math.PI / 2, '-x': -Math.PI / 2, z: 0, '-z': Math.PI }[n], co = Math.cos(ang), si = Math.sin(ang), P = [], U = [], N = [];
    const pt = (u, v) => { const lz = -v * h * Math.sin(penche), ly = v * h * Math.cos(penche), lx = u * w; P.push(x + lx * co + lz * si, y + ly, z + lz * co - lx * si); N.push(si, 0, co); U.push((K[0] + (u + 0.5) * K[2]) / 1024, 1 - (K[1] + (0.5 - v) * K[3]) / 860); };
    if (rond) for (let k = 0; k < 16; k++) { const a = k / 16 * 2 * Math.PI, b = (k + 1) / 16 * 2 * Math.PI; pt(0, 0); pt(Math.cos(a) / 2, Math.sin(a) / 2); pt(Math.cos(b) / 2, Math.sin(b) / 2); }
    else for (const [u, v] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]) pt(u, v);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); E.push(g);
  };
  const { x0, x1, z0, z1, y0, y1 } = HALLE, xm = (x0 + x1) / 2, zm = (z0 + z1) / 2;

  /* -- les murs, le plafond, la charpente */
  const MUR = '#efe6d3';
  // (2,5 cm devant les murs creux du bâtiment, monde.js : dans le même plan, les deux se disputaient les pixels)
  const xa = x0 + 0.025, xb = x1 - 0.025, za = z0 + 0.025, zb = z1 - 0.025;
  plan(L, [xa, 0, za], [xa, 0, -53.8], [xa, y1, -53.8], [xa, y1, za], [1, 0, 0], MUR, T.chaule); plan(L, [xa, 0, -50.2], [xa, 0, zb], [xa, y1, zb], [xa, y1, -50.2], [1, 0, 0], MUR, T.chaule);
  plan(L, [xa, 5, -53.8], [xa, 5, -50.2], [xa, y1, -50.2], [xa, y1, -53.8], [1, 0, 0], MUR, T.chaule);
  plan(L, [xb, 0, za], [xb, 0, zb], [xb, y1, zb], [xb, y1, za], [-1, 0, 0], MUR, T.chaule);
  plan(L, [xa, 0, za], [xb, 0, za], [xb, y1, za], [xa, y1, za], [0, 0, 1], MUR, T.chaule); plan(L, [xa, 0, zb], [xb, 0, zb], [xb, y1, zb], [xa, y1, zb], [0, 0, -1], MUR, T.chaule);
  // le pied des murs, une résine lavable, et sa baguette
  const PLINTHE = '#8f9a90';
  const pl = (w, d, x, z) => { pave(L, w, 0.8, d, PLINTHE, T.laque, { x, y: 0.44, z }, 0.015); };
  pl(0.05, 5.4, x0 + 0.02, -56.5); pl(0.05, 10.8, x0 + 0.02, -44.8); pl(0.05, 19.8, x1 - 0.02, zm); pl(11.1, 0.05, xm, z0 + 0.02); pl(11.1, 0.05, xm, z1 - 0.02);
  // l'encadrement de la grande porte, dedans : deux montants et un linteau de tuffeau
  for (const z of [-53.912, -50.088]) pave(L, 0.12, 5.02, 0.26, '#d9cbab', T.cire, { x: x0 + 0.03, y: 2.55, z }, 0.03);
  pave(L, 0.12, 0.34, 4.12, '#d9cbab', T.cire, { x: x0 + 0.03, y: 5.21, z: -52 }, 0.03);
  plan(L, [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], [0, -1, 0], '#bd9468', T.cire);
  for (let x = x0 + 0.62; x < x1; x += 1.245) pave(L, 0.13, 0.16, 19.8, '#a37c55', T.cire, { x, y: 6.01, z: zm }, 0.02);
  for (const z of [-57, -52.5, -48, -43.5]) {
    pave(L, 11.2, 0.34, 0.26, '#94694a', T.cire, { x: xm, y: 5.78, z }, 0.04);
    for (const s of [1, -1]) { // le lien et son corbeau de pierre
      const xw = s > 0 ? x0 : x1; pave(L, 1.05, 0.17, 0.17, '#94694a', T.cire, { x: xw + s * 0.42, y: 5.27, z, rz: s * 0.82 }, 0.03); pave(L, 0.26, 0.3, 0.3, '#d9cbab', T.cire, { x: xw + s * 0.11, y: 4.82, z }, 0.05);
    }
  }
  // le sol : une grille (l'ombre au pied des objets est dans la couleur des sommets, posée à la fin), le caniveau
  // les suspensions émaillées : la tige, l'abat-jour, l'ampoule
  for (const z of HALLE.lampes) {
    tuyauDoux(L, [[-70, 5.1, z], [-70, 6.08, z]], 0.016, FONTE, T.laque, 1, 6);
    tour(L, [[0.05, 0.36], [0.075, 0.3], [0.09, 0.2], [0.24, 0.1], [0.34, 0], [0.352, 0], [0.352, 0.012]].reverse(), 24, '#23483d', T.laque, { x: -70, y: 4.84, z }, null, 50);
    tour(L, [[0.33, 0.004], [0.235, 0.092], [0.08, 0.18]], 24, '#ffe1a0', T.lampe, { x: -70, y: 4.835, z }, null, 60);
    boule(L, 0.085, '#ffe1a0', T.lampe, { x: -70, y: 4.88, z }, 12);
    halo(X, [-70, 4.86, z], 0.95, 0, [1, 0.72, 0.4], 0.5);
  }

  /* -- les fenêtres : la vitre claire, l'embrasure de pierre, la croisée, l'appui */
  for (const [x, z, s] of [...FEN_O.map(z => [x0, z, 1]), ...FEN_E.map(z => [x1, z, -1])]) {
    const n = [s, 0, 0], xv = x + s * 0.04;
    plan(L, [xv, 1.2, z - 0.37], [xv, 1.2, z + 0.37], [xv, 2.3, z + 0.37], [xv, 2.3, z - 0.37], n, '#22303a', T.fenetreChai);
    for (const dz of [-0.45, 0.45]) pave(L, 0.12, 1.42, 0.16, '#d9cbab', T.cire, { x: x + s * 0.05, y: 1.75, z: z + dz }, 0.02);
    pave(L, 0.13, 0.17, 1.08, '#d9cbab', T.cire, { x: x + s * 0.05, y: 2.39, z }, 0.025); pave(L, 0.24, 0.09, 1.12, '#d9cbab', T.cire, { x: x + s * 0.08, y: 1.13, z }, 0.025);
    pave(L, 0.05, 1.1, 0.055, '#5c6f63', T.laque, { x: x + s * 0.06, y: 1.75, z }, 0.012); pave(L, 0.05, 0.055, 0.74, '#5c6f63', T.laque, { x: x + s * 0.059, y: 1.92, z }, 0.012);
    halo(X, [x + s * 0.14, 1.75, z], 1.5, 1, [0.75, 0.86, 1], 0.16);
  }

  /* -- les cuves */
  CUVES.forEach((z, i) => {
    const o = { x: XC, z };
    tour(L, [[0.1, 0.44], [0.86, 0.6], [0.9, 0.66], [0.9, 3.44], [0.87, 3.52], [0.34, 3.82], [0.3, 3.86], [0.3, 3.96]], 26, INOX, T.inox, o, null, 34);
    for (const y of [0.7, 1.5, 3.4]) tour(L, [[0.896, -0.055], [0.911, 0], [0.896, 0.055]], 26, INOX, T.inox, { ...o, y }, null, 80); // les cordons
    // la ceinture de froid, soudée par points : un bandeau en relief, deux gorges
    tour(L, [[0.895, 2.32], [0.935, 2.36], [0.935, 2.58], [0.925, 2.61], [0.935, 2.64], [0.935, 2.86], [0.925, 2.89], [0.935, 2.92], [0.935, 3.14], [0.895, 3.18]], 26, '#b7bfc6', T.inox, o, null, 80);
    // le trou d'homme du haut : le couvercle bombé, sa poignée ; les pieds et leurs platines
    tour(L, [[0.34, 3.95], [0.35, 3.98], [0.33, 4.01], [0.16, 4.07], [0, 4.085]], 20, INOX, T.inox, o, null, 60); anneau(L, 0.08, 0.018, FONTE, T.laque, { x: XC, y: 4.13, z, axe: 'x' }, 12, 6);
    for (const [dx, dz] of [[0.56, 0.56], [-0.56, 0.56], [0.56, -0.56], [-0.56, -0.56]]) { cyl(L, 0.068, 0.6, INOX_F, T.inox, { x: XC + dx, y: 0.36, z: z + dz }, 10); cyl(L, 0.1, 0.03, INOX_F, T.inox, { x: XC + dx, y: 0.075, z: z + dz }, 12); }
    // la porte ronde du bas : la collerette, la porte bombée, sa barre et son volant
    tour(L, [[0.29, 0], [0.29, 0.1], [0.24, 0.13]], 22, INOX_F, T.inox, { x: -66.36, y: 1.06, z, axe: 'x', ry: Math.PI }, null, 50);
    tour(L, [[0.25, 0], [0.25, 0.045], [0.21, 0.075], [0, 0.1]], 22, INOX, T.inox, { x: -66.47, y: 1.06, z, axe: 'x', ry: Math.PI }, null, 40);
    pave(L, 0.05, 0.075, 0.62, INOX_F, T.inox, { x: -66.6, y: 1.06, z }, 0.018); anneau(L, 0.1, 0.02, '#b5382b', T.laque, { x: -66.69, y: 1.06, z, axe: 'x' }, 16, 6); cyl(L, 0.032, 0.12, FONTE, T.laque, { x: -66.65, y: 1.06, z, axe: 'x' }, 10);
    pave(L, 0.022, 0.03, 0.2, '#b5382b', T.laque, { x: -66.69, y: 1.06, z }, 0.008); pave(L, 0.022, 0.2, 0.03, '#b5382b', T.laque, { x: -66.69, y: 1.06, z }, 0.008);
    // la vanne : la tubulure, le corps, la bride, la manette (rouge ; celle de la cuve à soutirer et les autres pareilles)
    cyl(L, 0.05, 0.34, INOX, T.inox, { x: -66.5, y: 0.62, z, axe: 'x' }, 12); boule(L, 0.078, INOX, T.inox, { x: -66.61, y: 0.62, z }, 12); cyl(L, 0.075, 0.035, INOX_F, T.inox, { x: -66.702, y: 0.62, z, axe: 'x' }, 14);
    cyl(L, 0.022, 0.09, INOX_F, T.inox, { x: -66.61, y: 0.71, z }, 8); pave(L, 0.045, 0.026, 0.22, '#b5382b', T.laque, { x: -66.61, y: 0.76, z: z + 0.07 }, 0.012);
    // le tube de niveau : le verre, le vin à sa hauteur, trois colliers
    const xt = -66.5, zt = z + 0.56, n = NIVEAU[i];
    cyl(L, 0.032, n - 0.7, ROUGE[i] ? '#6d1626' : '#e3d6a0', T.laque, { x: xt, y: (n + 0.7) / 2, z: zt }, 10); cyl(L, 0.03, 3.36 - n, '#dfe8e6', T.laque, { x: xt, y: (n + 3.36) / 2, z: zt }, 10);
    for (const y of [0.74, 2.04, 3.32]) { pave(L, 0.3, 0.05, 0.05, INOX_F, T.inox, { x: xt + 0.13, y, z: zt }, 0.015); cyl(L, 0.05, 0.07, INOX_F, T.inox, { x: xt, y, z: zt }, 12); }
    // l'ardoise dans son cadre, pendue à deux crochets ; le thermomètre à cadran
    pave(L, 0.035, 0.46, 0.6, '#a07c50', T.cire, { x: -66.57, y: 1.79, z: z - 0.06 }, 0.014); ecrit(CASE.cuve(i), -66.594, 1.79, z - 0.06, 0.53, 0.39, '-x');
    for (const dz of [-0.24, 0.12]) pave(L, 0.12, 0.05, 0.035, INOX_F, T.inox, { x: -66.52, y: 2.035, z: z + dz }, 0.01);
    tour(L, [[0.115, 0], [0.115, 0.04], [0.1, 0.055], [0.092, 0.045]], 18, INOX_F, T.inox, { x: -66.55, y: 2.22, z: z - 0.42 + 0.0, axe: 'x', ry: Math.PI }, null, 40); ecrit(CASE.therm, -66.598, 2.22, z - 0.42, 0.185, 0.185, '-x', 0, 1);
    cyl(L, 0.03, 0.22, INOX_F, T.inox, { x: -66.46, y: 2.22, z: z - 0.42, axe: 'x' }, 8);
    // l'arrivée d'eau froide et d'eau chaude à la ceinture : deux coudes, depuis les conduites du mur
    for (const [y, c, dz, yb] of [[4.42, '#33679b', -0.16, 3.02], [4.64, '#a5392d', 0.16, 2.48]]) tuyauDoux(L, [[-64.56, y, z + dz], [-64.78, y, z + dz], [-64.86, y - 0.1, z + dz], [-64.86, yb + 0.12, z + dz * 1.0], [-64.72, yb, z + dz]], 0.036, c, T.laque, 3, 8);
    ob(XC - 0.85, z - 0.85, XC + 0.85, z + 0.85, 0.62);
    boites.push([XC - 0.95, z - 0.95, XC + 0.95, z + 0.95, true]);
  });
  for (const [y, c] of [[4.42, '#33679b'], [4.64, '#a5392d']]) { cyl(L, 0.055, 16.4, c, T.laque, { x: -64.54, y, z: -50.9, axe: 'z' }, 10); for (const z of [-58.2, -52.6, -49.4, -46.1, -42.9]) pave(L, 0.16, 0.05, 0.05, FONTE, T.laque, { x: -64.48, y: y - 0.07, z }, 0.012); }

  /* -- la passerelle devant les deux cuves du sud, son garde-corps, son échelle */
  {
    const Q = PASSERELLE, xc = (Q.x0 + Q.x1) / 2, zc = (Q.z0 + Q.z1) / 2, lg = Q.z1 - Q.z0;
    pave(L, Q.x1 - Q.x0 - 0.06, 0.05, lg, INOX_F, T.inox, { x: xc, y: Q.y - 0.025, z: zc }, 0.012);
    for (const x of [Q.x0 + 0.03, Q.x1 - 0.02]) pave(L, 0.06, 0.17, lg, '#c9a23f', T.laque, { x, y: Q.y - 0.045, z: zc }, 0.02);
    for (const z of [Q.z0 + 0.06, Q.z0 + 1.93, Q.z0 + 3.8, Q.z1 - 0.06]) cyl(L, 0.03, 1.06, '#d3a02c', T.laque, { x: Q.x0 + 0.03, y: Q.y + 0.53, z }, 8);
    for (const y of [0.55, 1.06]) tuyauDoux(L, [[Q.x0 + 0.03, Q.y + y, Q.z0 + 0.06], [Q.x0 + 0.03, Q.y + y, Q.z1 - 0.06]], 0.03, '#d3a02c', T.laque, 1, 8);
    pave(L, 0.1, Q.y - 0.17, 0.1, '#d3a02c', T.laque, { x: Q.x0 + 0.06, y: (Q.y - 0.13) / 2 + 0.03, z: Q.z1 - 0.08 }, 0.02); cyl(L, 0.11, 0.03, FONTE, T.laque, { x: Q.x0 + 0.06, y: 0.075, z: Q.z1 - 0.08 }, 12);
    pave(L, 0.1, 0.1, 0.9, '#d3a02c', T.laque, { x: Q.x0 + 0.06, y: Q.y - 0.42, z: Q.z0 + 0.35, rx: 0.0 }, 0.02);
    // l'échelle, au bout nord : deux montants qui dépassent, des barreaux ronds
    const zl = Q.z1 + 0.1; for (const x of [Q.x0 + 0.2, Q.x1 - 0.12]) tuyauDoux(L, [[x, 0.06, zl], [x, Q.y + 0.75, zl], [x, Q.y + 1.06, zl - 0.06], [x, Q.y + 1.06, zl - 0.22]], 0.042, '#d3a02c', T.laque, 3, 8);
    for (let y = 0.38; y < Q.y + 0.05; y += 0.33) cyl(L, 0.034, 0.52, '#d3a02c', T.laque, { x: (Q.x0 + 0.2 + Q.x1 - 0.12) / 2, y, z: zl, axe: 'x' }, 8);
    boites.push([Q.x0, Q.z1 - 0.16, Q.x1, Q.z1 + 0.18]); ob(Q.x0 + 0.1, zl - 0.1, Q.x1, zl + 0.05, 0.3); ob(Q.x0, Q.z0, Q.x1, Q.z1, 0.2);
  }

  /* -- le caniveau à grille : la fosse sombre, deux rives, des barreaux larges */
  plan(L, [-66.93, 0.062, -57.6], [-66.67, 0.062, -57.6], [-66.67, 0.062, -42.4], [-66.93, 0.062, -42.4], [0, 1, 0], '#4a4e53', T.lisse);
  // (deux rives et de larges barreaux espacés : les longs fers fins d'avant grouillaient sur toute la longueur de la halle)
  for (const x of [-66.94, -66.66]) pave(L, 0.055, 0.02, 15.24, '#6a7177', T.laque, { x, y: 0.07, z: -50 }, 0.006);
  for (let z = -57.4; z < -42.4; z += 0.3) plan(L, [-66.915, 0.071, z - 0.1], [-66.685, 0.071, z - 0.1], [-66.685, 0.071, z + 0.1], [-66.915, 0.071, z + 0.1], [0, 1, 0], '#5b6167', T.lisse);

  /* -- les barriques : deux madriers, onze couchées, dix par-dessus dans les creux (travaux.js : les bondes) */
  for (const z of [-40.62, -39.98]) pave(L, 8.5, 0.1, 0.13, '#5a3f2b', T.cire, { x: -70.65, y: 0.11, z }, 0.02);
  for (let i = 0; i < 11; i++) { barrique(L, { x: -74.4 + i * 0.74, y: 0.47, z: -40.3, axe: 'z' }, { rouge: i > 5, dos: false, teinte: 1 }); if (i) for (const z of [-40.62]) pave(L, 0.16, 0.07, 0.1, '#7a5a3c', T.cire, { x: -74.77 + i * 0.74, y: 0.19, z }, 0.015); }
  for (let i = 0; i < 10; i++) {
    const x = -74.03 + i * 0.74;
    barrique(L, { x, y: 1.064, z: -40.3, axe: 'z' }, { rouge: i > 5, dos: false, teinte: i % 3 ? 0 : 1 });
    tour(L, [[0.05, -0.02], [0.05, 0.012], [0.042, 0.03], [0, 0.036]], 12, i % 3 ? '#e8dcc0' : '#d9cba8', T.laque, { x, y: 1.413, z: -40.3 }, null, 50); // la bonde de silicone
    pave(L, 0.27, 0.19, 0.012, '#e9dcbf', T.cire, { x, y: 1.09, z: -40.745 }, 0.004); ecrit(CASE.fut(i > 5 ? 1 + i % 2 : 0), x, 1.09, -40.753, 0.25, 0.17, '-z');
  }
  ob(-75, -40.75, -66.1, -39.4, 0.7); boites.push([-75, -40.8, -66.1, -39.4]);

  /* -- le pressoir pneumatique */
  {
    const PX = -68.6, PZ = -42.7, o = { x: PX, y: 1.55, z: PZ, axe: 'x' };
    tour(L, [[0, -1.5], [0.36, -1.47], [0.68, -1.36], [0.8, -1.2], [0.82, -1.1], [0.82, 1.1], [0.8, 1.2], [0.68, 1.36], [0.36, 1.47], [0, 1.5]], 30, INOX, T.inox, o, null, 40);
    for (const x of [-1.1, -0.42, 0.42, 1.1]) tour(L, [[0.815, x - 0.045], [0.855, x - 0.03], [0.855, x + 0.03], [0.815, x + 0.045]], 30, INOX_F, T.inox, o, null, 30);
    // la porte coulissante et ses rails, vers la salle ; la trémie ; les paliers, le bâti jaune, la maie
    pave(L, 0.74, 0.62, 0.07, INOX_F, T.inox, { x: PX, y: 1.72, z: PZ - 0.83, rx: 0.2 }, 0.03); pave(L, 0.34, 0.06, 0.07, FONTE, T.laque, { x: PX, y: 1.72, z: PZ - 0.9 }, 0.02);
    tour(L, coque([[0.42, 0], [0.68, 0.26], [0.72, 0.26], [0.72, 0.32]], 0.02), 4, INOX, T.inox, { x: PX, y: 2.28, z: PZ, ry: Math.PI / 4 }, null, 10);
    for (const s of [-1, 1]) { pave(L, 0.2, 1.05, 0.86, '#2f5d50', T.laque, { x: PX + s * 1.56, y: 1.1, z: PZ }, 0.06); cyl(L, 0.26, 0.24, FONTE, T.laque, { x: PX + s * 1.6, y: 1.55, z: PZ, axe: 'x' }, 18); for (const dz of [-0.36, 0.36]) { cyl(L, 0.09, 0.07, CAOUTCHOUC, T.laque, { x: PX + s * 1.56, y: 0.15, z: PZ + dz, axe: 'x' }, 14); pave(L, 0.12, 0.42, 0.14, '#2f5d50', T.laque, { x: PX + s * 1.56, y: 0.4, z: PZ + dz }, 0.03); } }
    pave(L, 3.0, 0.16, 0.14, '#2f5d50', T.laque, { x: PX, y: 0.44, z: PZ + 0.45 }, 0.03); pave(L, 3.0, 0.16, 0.14, '#2f5d50', T.laque, { x: PX, y: 0.44, z: PZ - 0.45 }, 0.03);
    // la maie, sous la cuve : le fond et ses quatre bords ronds, la goulotte vers le seau
    pave(L, 2.5, 0.05, 0.86, INOX_F, T.inox, { x: PX, y: 0.55, z: PZ }, 0.015); for (const dz of [-0.43, 0.43]) pave(L, 2.56, 0.17, 0.05, INOX, T.inox, { x: PX, y: 0.61, z: PZ + dz }, 0.02); for (const dx of [-1.26, 1.26]) pave(L, 0.05, 0.17, 0.9, INOX, T.inox, { x: PX + dx, y: 0.61, z: PZ }, 0.02);
    cyl(L, 0.05, 0.2, INOX, T.inox, { x: PX - 0.6, y: 0.47, z: PZ - 0.36 }, 12);
    // le tableau de commande sur son pied : l'écran, deux gros boutons, l'arrêt d'urgence
    const cx = -66.72, cz = -41.72; cyl(L, 0.05, 0.85, INOX_F, T.inox, { x: cx, y: 0.5, z: cz }, 10); cyl(L, 0.15, 0.04, FONTE, T.laque, { x: cx, y: 0.08, z: cz }, 14);
    pave(L, 0.5, 0.62, 0.2, '#d9dbd6', T.laque, { x: cx, y: 1.2, z: cz }, 0.035); ecrit(CASE.ecran, cx, 1.33, cz - 0.104, 0.36, 0.21, '-z');
    for (const [dx, c, r] of [[-0.14, '#2f9e63', 0.035], [0, '#d3a02c', 0.035], [0.14, '#b5382b', 0.05]]) cyl(L, r, 0.05, c, T.laque, { x: cx + dx, y: 1.06, z: cz - 0.115, axe: 'z' }, 12);
    ob(PX - 1.5, PZ - 0.6, PX + 1.5, PZ + 0.6, 0.6); ob(cx - 0.15, cz - 0.15, cx + 0.15, cz + 0.15, 0.4);
    boites.push([-70.3, -43.4, -66.9, -42.0, true], [-66.97, -41.85, -66.45, -41.55]); // (true : le pressoir, 2,4 m, tient la caméra comme une cuve ; 01/01/2027, audit CPT-6)
  }

  /* -- l'égrappoir-fouloir sur ses roues : la trémie, le corps, le moteur, la goulotte */
  {
    const x = -73.6, z = -41.95;
    pave(L, 1.36, 0.46, 0.62, INOX, T.inox, { x, y: 0.78, z }, 0.1); tour(L, coque([[0.42, 0], [0.62, 0.34], [0.66, 0.34], [0.66, 0.4]], 0.02), 4, INOX, T.inox, { x: x - 0.12, y: 1.0, z, ry: Math.PI / 4 }, null, 10);
    cyl(L, 0.15, 0.36, '#2f5d50', T.laque, { x: x + 0.52, y: 1.16, z, axe: 'x' }, 16); cyl(L, 0.16, 0.06, FONTE, T.laque, { x: x + 0.7, y: 1.16, z, axe: 'x' }, 16);
    for (const dx of [-0.52, 0.52]) for (const dz of [-0.26, 0.26]) { pave(L, 0.07, 0.42, 0.07, INOX_F, T.inox, { x: x + dx, y: 0.4, z: z + dz }, 0.015); cyl(L, 0.13, 0.07, CAOUTCHOUC, T.laque, { x: x + dx, y: 0.19, z: z + dz, axe: 'z' }, 14); cyl(L, 0.06, 0.08, INOX_F, T.inox, { x: x + dx, y: 0.19, z: z + dz, axe: 'z' }, 10); }
    pave(L, 0.4, 0.05, 0.4, INOX, T.inox, { x: x - 0.8, y: 0.62, z, rz: 0.6 }, 0.015);
    ob(x - 0.7, z - 0.32, x + 0.7, z + 0.32, 0.55); boites.push([-74.45, -42.4, -72.8, -41.4]);
  }

  /* -- la pompe à vin sur son chariot (travaux.js : le soutirage) et ses tuyaux */
  {
    const x = -67.6, z = -46.1;
    for (const dz of [-0.17, 0.17]) tuyauDoux(L, [[x - 0.42, 0.3, z + dz], [x + 0.36, 0.3, z + dz], [x + 0.47, 0.42, z + dz], [x + 0.52, 0.86, z + dz], [x + 0.54, 0.94, z + dz * 0.8], [x + 0.54, 0.95, z]], 0.026, FONTE, T.laque, 3, 8);
    pave(L, 0.74, 0.035, 0.34, INOX_F, T.inox, { x: x - 0.04, y: 0.335, z }, 0.01); cyl(L, 0.034, 0.2, '#b5382b', T.laque, { x: x + 0.54, y: 0.95, z, axe: 'z' }, 10);
    for (const s of [-1, 1]) { tour(L, [[0.11, -0.04], [0.165, -0.04], [0.18, -0.02], [0.18, 0.02], [0.165, 0.04], [0.11, 0.04]], 20, CAOUTCHOUC, T.laque, { x: x - 0.26, y: 0.24, z: z + s * 0.25, axe: 'z' }, null, 60); cyl(L, 0.115, 0.06, '#d8d3c6', T.laque, { x: x - 0.26, y: 0.24, z: z + s * 0.25, axe: 'z' }, 16); cyl(L, 0.04, 0.1, INOX_F, T.inox, { x: x - 0.26, y: 0.24, z: z + s * 0.25, axe: 'z' }, 10); }
    cyl(L, 0.03, 0.26, FONTE, T.laque, { x: x + 0.34, y: 0.18, z }, 8); cyl(L, 0.05, 0.03, CAOUTCHOUC, T.laque, { x: x + 0.34, y: 0.075, z }, 10);
    // le moteur rouge et ses ailettes, le corps inox en escargot, ses deux tubulures, le coffret, le manomètre
    cyl(L, 0.15, 0.4, '#b5382b', T.laque, { x: x + 0.13, y: 0.53, z, axe: 'x' }, 20, 0.03); for (const dx of [0.0, 0.08, 0.16, 0.24]) tour(L, [[0.148, -0.018], [0.168, -0.01], [0.168, 0.01], [0.148, 0.018]], 20, '#c9493a', T.laque, { x: x + dx, y: 0.53, z, axe: 'x' }, null, 60);
    cyl(L, 0.13, 0.05, FONTE, T.laque, { x: x + 0.345, y: 0.53, z, axe: 'x' }, 16); tour(L, [[0, -0.1], [0.12, -0.1], [0.17, -0.06], [0.17, 0.06], [0.12, 0.1], [0, 0.1]], 22, INOX, T.inox, { x: x - 0.2, y: 0.53, z, axe: 'x' }, null, 60);
    cyl(L, 0.05, 0.22, INOX, T.inox, { x: x - 0.3, y: 0.66, z }, 12); cyl(L, 0.072, 0.035, INOX_F, T.inox, { x: x - 0.3, y: 0.745, z }, 14); cyl(L, 0.05, 0.24, INOX, T.inox, { x: x - 0.18, y: 0.7, z: z - 0.12, axe: 'z' }, 12); cyl(L, 0.072, 0.035, INOX_F, T.inox, { x: x - 0.18, y: 0.7, z: z - 0.23, axe: 'z' }, 14);
    tuyauDoux(L, [[x - 0.16, 0.46, z + 0.1], [x + 0.05, 0.42, z + 0.24], [x + 0.25, 0.42, z + 0.3]], 0.042, INOX, T.inox, 4, 8); cyl(L, 0.066, 0.035, INOX_F, T.inox, { x: x + 0.25, y: 0.42, z: z + 0.3, axe: 'x' }, 12);
    pave(L, 0.2, 0.2, 0.15, '#d9dbd6', T.laque, { x: x + 0.13, y: 0.79, z }, 0.03); cyl(L, 0.026, 0.03, '#2f9e63', T.laque, { x: x + 0.08, y: 0.8, z: z - 0.085, axe: 'z' }, 10); cyl(L, 0.032, 0.05, '#b5382b', T.laque, { x: x + 0.18, y: 0.8, z: z - 0.09, axe: 'z' }, 10);
    halo(X, [x + 0.08, 0.8, z - 0.105], 0.09, 2, [0.3, 1, 0.5], 1.0);
    // (le cadran, tourné vers l'ouest et la salle ; l'aiguille est dans ce qui bouge)
    cyl(L, 0.02, 0.14, INOX_F, T.inox, { x: x - 0.2, y: 0.76, z: z + 0.03 }, 8); tour(L, [[0.1, 0], [0.1, 0.045], [0.088, 0.06], [0.08, 0.05]], 18, LAITON, T.cuivre, { x: x - 0.19, y: 0.9, z: z + 0.03, axe: 'x', ry: Math.PI }, null, 40); ecrit(CASE.mano, x - 0.243, 0.9, z + 0.03, 0.16, 0.16, '-x', 0, 1);
    aiguille(X, [x - 0.25, 0.9, z + 0.03], 0.058);
    tuyauDoux(L, [[x - 0.3, 0.76, z], [x - 0.33, 0.86, z + 0.1], [x - 0.42, 0.6, z + 0.36], [x - 0.6, 0.16, z + 0.62], [x - 0.95, 0.115, z + 0.8], [x - 1.4, 0.115, z + 0.78], [-69.05, 0.115, -45.35]], ...TV, T.laque, 5, 9);
    for (const [R, y] of [[0.56, 0.115], [0.56, 0.22], [0.47, 0.17]]) anneau(L, R, 0.053, TUYAU, T.laque, { x: -69.6, y, z: -45.1 }, 24, 6);
    tuyauDoux(L, [[x - 0.18, 0.7, z - 0.24], [x - 0.18, 0.62, z - 0.42], [x - 0.14, 0.24, z - 0.62], [x + 0.02, 0.115, z - 0.9], [x + 0.3, 0.115, z - 1.2], [x + 0.62, 0.2, z - 1.45], [-66.82, 0.5, -47.66], [-66.73, 0.62, -47.7]], ...TV, T.laque, 5, 9);
    ob(x - 0.45, z - 0.28, x + 0.42, z + 0.28, 0.55); ob(-70.1, -45.6, -69.1, -44.6, 0.3); boites.push([-68.1, -46.45, -67.05, -45.75]);
  }

  /* -- au pignon nord : trois tuyaux enroulés sur leurs demi-lunes, l'extracteur */
  for (const [x, y, c, R] of [[-72.7, 2.75, TUYAU, 0.44], [-71.3, 2.75, '#ded8c6', 0.44], [-74.3, 2.6, '#3d6b52', 0.36]]) {
    pave(L, 0.44, 0.12, 0.26, FONTE, T.laque, { x, y: y + R - 0.12, z: -39.55 }, 0.05);
    for (const [dz, k] of [[0.07, 0], [0.18, 0], [0.125, 0.09]]) anneau(L, R + k, 0.05, c, T.laque, { x, y: y - k * 0.6, z: -39.42 - dz, axe: 'z' }, 20, 6);
    tuyauDoux(L, [[x + R, y + 0.02, -39.62], [x + R + 0.03, y - 0.5, -39.62], [x + R - 0.02, y - 0.82, -39.6]], 0.05, c, T.laque, 4, 8); cyl(L, 0.066, 0.1, INOX_F, T.inox, { x: x + R - 0.02, y: y - 0.86, z: -39.6 }, 12);
  }
  tour(L, [[0.34, 0], [0.38, 0.03], [0.38, 0.12], [0.3, 0.14], [0.28, 0.06]], 22, INOX_F, T.inox, { x: -67.6, y: 5.0, z: -39.42, axe: 'z', ry: Math.PI }, null, 40); cyl(L, 0.28, 0.03, '#1b1c1f', T.lisse, { x: -67.6, y: 5.0, z: -39.46, axe: 'z' }, 20);
  for (let k = 0; k < 4; k++) pave(L, 0.24, 0.1, 0.02, INOX_F, T.inox, { x: -67.6 + 0.13 * Math.cos(k * Math.PI / 2), y: 5.0 + 0.13 * Math.sin(k * Math.PI / 2), z: -39.51, rz: k * Math.PI / 2 }, 0.008); cyl(L, 0.05, 0.06, FONTE, T.laque, { x: -67.6, y: 5.0, z: -39.53, axe: 'z' }, 12);

  /* -- l'établi : le plateau de chêne, l'étau, les tiroirs, la caisse à outils ; au mur, chaque outil devant sa silhouette */
  {
    pave(L, 0.76, 0.085, 2.24, '#b0854f', T.cire, { x: -75.17, y: 0.9, z: -57.2 }, 0.02);
    for (const z of [-58.18, -56.22]) for (const x of [-75.42, -74.92]) pave(L, 0.11, 0.8, 0.11, '#7a5a3a', T.cire, { x, y: 0.46, z }, 0.02);
    pave(L, 0.6, 0.05, 2.0, '#8d6a45', T.cire, { x: -75.17, y: 0.3, z: -57.2 }, 0.015);
    pave(L, 0.62, 0.24, 0.9, '#8d6a45', T.cire, { x: -75.17, y: 0.72, z: -57.66 }, 0.015); for (const z of [-57.88, -57.45]) { pave(L, 0.03, 0.19, 0.4, '#a07a4d', T.cire, { x: -74.85, y: 0.72, z }, 0.01); boule(L, 0.032, LAITON, T.cuivre, { x: -74.82, y: 0.72, z }, 10); }
    for (const [z, h, c] of [[-57.9, 0.3, '#3d6b52'], [-57.3, 0.24, '#a98a55'], [-56.6, 0.32, '#8a3a2e']]) pave(L, 0.42, h, 0.44, c, T.laque, { x: -75.17, y: 0.325 + h / 2, z }, 0.04);
    // l'étau
    pave(L, 0.26, 0.09, 0.16, '#3f6f8f', T.laque, { x: -74.98, y: 0.98, z: -56.36 }, 0.03); for (const x of [-75.0, -74.86]) pave(L, 0.05, 0.13, 0.22, '#3f6f8f', T.laque, { x, y: 1.06, z: -56.36 }, 0.018); cyl(L, 0.02, 0.24, INOX_F, T.inox, { x: -74.76, y: 1.02, z: -56.36, axe: 'x' }, 8); cyl(L, 0.014, 0.22, INOX_F, T.inox, { x: -74.67, y: 1.02, z: -56.36, axe: 'z' }, 6);
    // la caisse à outils rouge ; l'éprouvette et son densimètre ; un entonnoir de cuivre posé ; un chiffon plié
    pave(L, 0.3, 0.19, 0.5, '#b5382b', T.laque, { x: -75.2, y: 1.04, z: -57.95 }, 0.035); pave(L, 0.31, 0.03, 0.51, FONTE, T.laque, { x: -75.2, y: 1.12, z: -57.95 }, 0.012); tuyauDoux(L, [[-75.2, 1.13, -58.1], [-75.2, 1.22, -58.06], [-75.2, 1.22, -57.84], [-75.2, 1.13, -57.8]], 0.018, FONTE, T.laque, 3, 7);
    tour(L, [[0, 0.945], [0.07, 0.945], [0.07, 0.965], [0.034, 0.975], [0.034, 1.27], [0.046, 1.285]], 14, '#cfe0dd', T.laque, { x: -75.2, z: -57.25 }, null, 50); cyl(L, 0.012, 0.16, '#f4efe2', T.laque, { x: -75.2, y: 1.33, z: -57.25 }, 8);
    tour(L, coque([[0.02, 0], [0.026, 0.1], [0.12, 0.23], [0.127, 0.25]]), 18, '#c4713d', T.cuivre, { x: -75.05, y: 0.945, z: -56.95 }, null, 50);
    pave(L, 0.24, 0.05, 0.2, '#d9d2c0', T.cire, { x: -75.25, y: 0.965, z: -56.75, ry: 0.3 }, 0.02);
    // le panneau peint et ses outils
    const P = PANNEAU; pave(L, 0.05, P.h + 0.1, P.l + 0.1, '#7a5a3a', T.cire, { x: P.x - 0.035, y: P.y0 + P.h / 2, z: P.z0 + P.l / 2 }, 0.02); ecrit(CASE.outils, P.x - 0.004, P.y0 + P.h / 2, P.z0 + P.l / 2, P.l, P.h, 'x');
    // (la texture se lit de gauche à droite en regardant vers l'ouest : le sud à gauche, le nord à droite, à l'envers des z)
    const at = (u, v, d = 0.05) => ({ x: P.x + d, y: P.y0 + v, z: P.z0 + P.l - u }), MANCHE = '#b98a4e';
    const O = {
      maillet: a => { cyl(L, 0.022, 0.34, MANCHE, T.cire, { ...a, y: a.y - 0.05 }, 10); pave(L, 0.11, 0.13, 0.21, '#c79a5d', T.cire, { ...a, y: a.y + 0.14 }, 0.025); },
      cle: a => { cyl(L, 0.022, 0.3, INOX, T.inox, { ...a, y: a.y - 0.06 }, 10); tour(L, [[0.062, -0.014], [0.105, -0.014], [0.105, 0.014], [0.062, 0.014], [0.062, -0.014]], 18, INOX, T.inox, { ...a, y: a.y + 0.17, axe: 'x' }, null, 40); },
      tirebonde: a => { cyl(L, 0.026, 0.2, MANCHE, T.cire, { ...a, y: a.y + 0.17, axe: 'z' }, 10); cyl(L, 0.015, 0.2, INOX_F, T.inox, { ...a, y: a.y + 0.06 }, 8); for (let k = 0; k < 4; k++) anneau(L, 0.02, 0.011, INOX_F, T.inox, { ...a, y: a.y - 0.04 - k * 0.035, rz: 0.25 }, 10, 5); },
      entonnoir: a => tour(L, coque([[0.022, -0.17], [0.03, -0.02], [0.125, 0.14], [0.134, 0.165]]), 18, '#c4713d', T.cuivre, { ...a, x: a.x + 0.07 }, null, 50),
      pipette: a => { cyl(L, 0.016, 0.42, '#d3e2df', T.laque, a, 10); boule(L, 0.042, '#d3e2df', T.laque, a, 12, 1.3); anneau(L, 0.034, 0.011, '#c4713d', T.cuivre, { ...a, y: a.y + 0.245, axe: 'x' }, 12, 5); },
      densimetre: a => { cyl(L, 0.012, 0.26, '#f4efe2', T.laque, { ...a, y: a.y + 0.13 }, 8); tour(L, [[0, -0.22], [0.026, -0.2], [0.028, -0.06], [0.012, 0.0]], 12, '#d3e2df', T.laque, a, null, 60); cyl(L, 0.024, 0.05, '#b5382b', T.laque, { ...a, y: a.y - 0.17 }, 10); },
      brosse: a => { cyl(L, 0.018, 0.24, MANCHE, T.cire, { ...a, y: a.y + 0.11 }, 8); cyl(L, 0.05, 0.17, '#e4d9ba', T.cire, { ...a, y: a.y - 0.1 }, 12, 0.02); },
      marteau: a => { cyl(L, 0.019, 0.27, MANCHE, T.cire, a, 8); pave(L, 0.055, 0.065, 0.2, FONTE, T.laque, { ...a, y: a.y + 0.14 }, 0.014); },
      chasse: a => { cyl(L, 0.024, 0.2, MANCHE, T.cire, { ...a, y: a.y + 0.08 }, 8); pave(L, 0.06, 0.09, 0.12, FONTE, T.laque, { ...a, y: a.y - 0.06 }, 0.015); },
      ouillette: a => { tour(L, [[0, -0.12], [0.085, -0.12], [0.092, -0.1], [0.07, 0.1], [0.075, 0.11]], 16, INOX, T.inox, { ...a, x: a.x + 0.06, z: a.z - 0.02 }, null, 50); tuyauDoux(L, [[a.x + 0.06, a.y - 0.04, a.z + 0.06], [a.x + 0.06, a.y + 0.06, a.z + 0.13], [a.x + 0.06, a.y + 0.17, a.z + 0.21]], 0.018, INOX, T.inox, 3, 7); },
    };
    for (const [n, u, v] of OUTILS) if (O[n]) O[n](at(u, v));
    ob(-75.55, -58.3, -74.85, -56.1, 0.5); boites.push([-75.6, -58.35, -74.78, -56.05]);
  }
  // deux seaux ; l'égouttoir à bouteilles (le hérisson) et ses bouteilles tête en bas
  const seau = (x, z, c) => { tour(L, [[0.115, 0.06], [0.125, 0.07], [0.16, 0.34], [0.172, 0.345], [0.172, 0.365], [0.158, 0.365], [0.118, 0.09], [0, 0.09]], 18, c, T.laque, { x, z }, null, 40); tuyauDoux(L, [[x - 0.165, 0.34, z], [x - 0.12, 0.45, z + 0.07], [x + 0.12, 0.45, z + 0.07], [x + 0.165, 0.34, z]], 0.012, INOX_F, T.inox, 4, 6); ob(x - 0.1, z - 0.1, x + 0.1, z + 0.1, 0.4); };
  seau(-73.9, -56.4, '#2f7fb5'); seau(-73.9, -57.6, '#d9a42e');
  {
    const x = -75.12, z = -55.58; tour(L, [[0, 0.06], [0.27, 0.06], [0.27, 0.09], [0.06, 0.13], [0.045, 0.2], [0.04, 1.28], [0, 1.31]], 18, '#3d6b52', T.laque, { x, z }, null, 40);
    for (let e = 0; e < 4; e++) { const y = 0.34 + e * 0.26, n = 7; anneau(L, 0.1, 0.02, '#3d6b52', T.laque, { x, y, z }, 16, 6); for (let k = 0; k < n; k++) { const a = (k + e * 0.5) / n * 2 * Math.PI, dx = Math.cos(a), dz = Math.sin(a); if (e === 3 && k % 2) continue;
      // (penchée vers le dehors, le goulot sur sa tige)
      tour(L, [[0.016, 0], [0.017, 0.06], [0.036, 0.1], [0.038, 0.24], [0.03, 0.262], [0, 0.262]], 10, k % 3 ? '#24452f' : '#3b5a2e', T.laque, { x: x + dx * 0.11, y: y + 0.01, z: z + dz * 0.11, rz: -0.75, ry: -a }, null, 60); } }
    ob(x - 0.2, z - 0.2, x + 0.2, z + 0.2, 0.5); boites.push([-75.45, -55.88, -74.8, -55.28]);
  }

  /* -- les palettes : deux de cartons (contre le mur du bureau), celle du jour, les deux des commandes hors tournée */
  for (const [x, z] of [[-73.2, -58.2], [-71.8, -58.2]]) {
    palette(L, x, z);
    for (let k = 0; k < 3; k++) for (const [i, dx] of [[0, -0.29], [1, 0.29]]) for (const [j, dz] of [[0, -0.24], [1, 0.24]]) {
      if (k === 2 && x > -72 && i && j) continue; // (un carton de moins sur la pile : la palette est entamée)
      pave(L, 0.555, 0.315, 0.455, CARTONS[(k + i + j) % 3], T.cire, { x: x + dx, y: 0.3 + k * 0.323, z: z + dz }, 0.014);
      if (j) ecrit(CASE.carton, x + dx, 0.3 + k * 0.323, z + dz + 0.232, 0.3, 0.2, 'z');
      if (k === 2) pave(L, 0.56, 0.006, 0.07, '#d8c39a', T.cire, { x: x + dx, y: 1.106, z: z + dz }, 0.002);
    }
    ob(x - 0.6, z - 0.5, x + 0.6, z + 0.5, 0.6);
  }
  boites.push([-73.8, -58.7, -71.2, -57.7]);
  palette(L, -71.4, -48.1); palette(L, -72.85, -48.1); palette(L, -74.3, -48.1); for (const x of [-71.4, -72.85, -74.3]) ob(x - 0.55, -48.55, x + 0.55, -47.65, 0.4);

  /* -- au mur du bureau : le tableau des cuves ; le bac inox, son col de cygne ; l'enrouleur ; la raclette et le balai */
  pave(L, 1.96, 1.24, 0.05, '#a07c50', T.cire, { x: -71.5, y: 2.0, z: -59.155 }, 0.02); ecrit(CASE.tableau, -71.5, 2.0, -59.125, 1.82, 1.1, 'z');
  pave(L, 1.7, 0.04, 0.12, '#a07c50', T.cire, { x: -71.5, y: 1.36, z: -59.08 }, 0.012); for (const [dx, c] of [[-0.5, '#f4efe2'], [-0.38, '#f2c96b'], [0.4, '#d9d2c0']]) pave(L, dx > 0 ? 0.16 : 0.09, dx > 0 ? 0.05 : 0.025, dx > 0 ? 0.07 : 0.025, c, T.cire, { x: -71.5 + dx, y: dx > 0 ? 1.405 : 1.393, z: -59.07 }, 0.008);
  {
    const x = -69.4, z = -58.87, w = 1.0, d = 0.56;
    for (const dz of [-d / 2 + 0.035, d / 2 - 0.035]) pave(L, w, 0.3, 0.07, INOX, T.inox, { x, y: 0.86, z: z + dz }, 0.025); for (const dx of [-w / 2 + 0.035, w / 2 - 0.035]) pave(L, 0.07, 0.3, d - 0.1, INOX, T.inox, { x: x + dx, y: 0.86, z }, 0.025);
    pave(L, w - 0.1, 0.05, d - 0.1, INOX_F, T.inox, { x, y: 0.75, z }, 0.01); pave(L, w, 0.42, 0.03, INOX, T.inox, { x, y: 1.22, z: -59.155 }, 0.012);
    for (const dx of [-0.42, 0.42]) for (const dz of [-0.2, 0.2]) cyl(L, 0.033, 0.68, INOX_F, T.inox, { x: x + dx, y: 0.4, z: z + dz }, 10); pave(L, 0.9, 0.035, 0.44, INOX_F, T.inox, { x, y: 0.28, z }, 0.01);
    tuyauDoux(L, [[x, 1.01, -59.06], [x, 1.42, -59.06], [x, 1.5, -58.98], [x, 1.46, -58.87], [x, 1.36, -58.86]], 0.026, INOX, T.inox, 5, 9); for (const [dx, c] of [[-0.11, '#33679b'], [0.11, '#a5392d']]) { cyl(L, 0.035, 0.09, INOX_F, T.inox, { x: x + dx, y: 1.17, z: -59.1, axe: 'z' }, 10); cyl(L, 0.045, 0.03, c, T.laque, { x: x + dx, y: 1.17, z: -59.04, axe: 'z' }, 12); }
    pave(L, 0.3, 0.36, 0.14, '#dcdcd4', T.laque, { x: -68.62, y: 1.6, z: -59.1 }, 0.04); pave(L, 0.22, 0.12, 0.02, '#f7f4ea', T.cire, { x: -68.62, y: 1.38, z: -59.08 }, 0.006); pave(L, 0.09, 0.19, 0.09, '#3d8f62', T.laque, { x: -69.78, y: 1.11, z: -59.05 }, 0.025);
    ob(x - 0.45, z - 0.25, x + 0.45, z + 0.25, 0.4); boites.push([-69.92, -59.2, -68.88, -58.56]);
  }
  {
    // l'enrouleur : deux joues, le tuyau vert enroulé, la lance qui pend
    const x = -67.95, y = 1.55; pave(L, 0.4, 0.3, 0.05, FONTE, T.laque, { x, y, z: -59.15 }, 0.02);
    for (const dx of [-0.13, 0.13]) tour(L, [[0, -0.012], [0.28, -0.012], [0.3, 0], [0.28, 0.012], [0, 0.012]], 22, '#d3a02c', T.laque, { x: x + dx, y, z: -58.86, axe: 'x' }, null, 60);
    for (const dx of [-0.075, 0, 0.075]) anneau(L, 0.2, 0.042, '#2f6b45', T.laque, { x: x + dx, y, z: -58.86, axe: 'x' }, 20, 6); cyl(L, 0.05, 0.36, FONTE, T.laque, { x, y, z: -58.86, axe: 'x' }, 10); pave(L, 0.07, 0.07, 0.28, FONTE, T.laque, { x, y, z: -59.02 }, 0.015);
    tuyauDoux(L, [[x, y - 0.2, -58.72], [x + 0.02, 0.9, -58.66], [x + 0.05, 0.6, -58.7], [x + 0.02, 0.34, -58.78], [x - 0.12, 0.3, -58.86], [x - 0.2, 0.5, -58.96], [x - 0.2, 0.86, -59.04]], 0.028, '#2f6b45', T.laque, 5, 8); cyl(L, 0.036, 0.22, LAITON, T.cuivre, { x: x - 0.2, y: 0.96, z: -59.05 }, 12); boites.push([-68.25, -59.2, -67.62, -58.5]);
  }
  // la raclette et le balai, pendus à leur crochet
  const manche = (x, c) => { cyl(L, 0.021, 1.35, c, T.cire, { x, y: 0.98, z: -59.07 }, 9); pave(L, 0.1, 0.07, 0.09, FONTE, T.laque, { x, y: 1.55, z: -59.12 }, 0.02); };
  manche(-70.33, '#c79a5d'); pave(L, 0.34, 0.05, 0.06, INOX_F, T.inox, { x: -70.33, y: 0.31, z: -59.07 }, 0.015); pave(L, 0.36, 0.07, 0.028, CAOUTCHOUC, T.laque, { x: -70.33, y: 0.255, z: -59.07 }, 0.008);
  manche(-70.08 + 0.0, '#c79a5d'); pave(L, 0.13, 0.08, 0.08, '#8a3a2e', T.laque, { x: -70.08, y: 0.33, z: -59.07 }, 0.02); tour(L, [[0.09, 0.08], [0.06, 0.3]], 12, '#d6b46a', T.cire, { x: -70.08, z: -59.07 }, null, 60);
  // la grille d'évacuation sous le bac
  tour(L, [[0.17, 0.061], [0.17, 0.068], [0.14, 0.07], [0.13, 0.064], [0, 0.064]], 18, INOX_F, T.inox, { x: -69.4, z: -58.35 }, null, 30);

  /* -- au mur de la porte : l'armoire électrique, sa gaine ; le détecteur de gaz au ras du sol ; l'extincteur ; l'affiche */
  pave(L, 0.2, 0.95, 0.66, '#cfd2cf', T.laque, { x: -75.49, y: 1.62, z: -54.72 }, 0.035); pave(L, 0.03, 0.14, 0.05, FONTE, T.laque, { x: -75.375, y: 1.6, z: -54.48 }, 0.012); ecrit(CASE.affiche, -75.386, 1.86, -54.78, 0.2, 0.23, 'x');
  for (const [dz, c] of [[-0.12, '#2f9e63'], [0, '#d3a02c'], [0.12, '#b5382b']]) cyl(L, 0.03, 0.03, c, T.laque, { x: -75.38, y: 1.32, z: -54.78 + dz, axe: 'x' }, 10); halo(X, [-75.35, 1.32, -54.9], 0.08, 3, [0.3, 1, 0.5], 0.8);
  tuyauDoux(L, [[-75.53, 2.08, -54.72], [-75.53, 5.3, -54.72], [-75.53, 5.5, -54.5], [-75.53, 5.52, -53.6], [-75.53, 5.52, -39.7]], 0.045, '#9aa0a3', T.laque, 3, 8);
  pave(L, 0.09, 0.2, 0.15, '#dcdcd4', T.laque, { x: -75.53, y: 0.5, z: -54.2 }, 0.025); halo(X, [-75.47, 0.54, -54.2], 0.08, 3, [1, 0.35, 0.2], 0.8);
  tour(L, [[0, 0.62], [0.085, 0.62], [0.095, 0.65], [0.095, 1.05], [0.07, 1.13], [0.03, 1.15], [0.03, 1.2], [0, 1.2]], 18, '#b5382b', T.laque, { x: -75.45, z: -49.55 }, null, 50); pave(L, 0.13, 0.04, 0.05, FONTE, T.laque, { x: -75.43, y: 1.21, z: -49.55 }, 0.012); tuyauDoux(L, [[-75.42, 1.18, -49.5], [-75.36, 1.1, -49.42], [-75.36, 0.85, -49.43]], 0.016, FONTE, T.laque, 4, 7); pave(L, 0.05, 0.05, 0.2, FONTE, T.laque, { x: -75.55, y: 1.0, z: -49.55 }, 0.012);
  boites.push([-75.6, -55.07, -75.35, -54.35]);

  /* -- les étagères : des montants d'acier, quatre planches ; bidons, sacs, bocaux, caisses */
  {
    const x = -75.3, z = -47.9;
    for (const dx of [-0.23, 0.23]) for (const dz of [-0.95, 0.95]) pave(L, 0.05, 1.96, 0.05, '#3f5a66', T.laque, { x: x + dx, y: 1.0, z: z + dz }, 0.01);
    for (const y of [0.14, 0.64, 1.14, 1.64]) pave(L, 0.52, 0.045, 1.96, '#a07c50', T.cire, { x, y, z }, 0.012);
    const bidon = (dz, y, c, h = 0.33, r = 0.125) => { tour(L, [[0, 0], [r - 0.015, 0], [r, 0.02], [r, h - 0.06], [r - 0.04, h - 0.01], [0.045, h], [0.045, h + 0.035], [0, h + 0.035]], 16, c, T.laque, { x: x + 0.04, y, z: z + dz }, null, 45); anneau(L, 0.05, 0.014, c, T.laque, { x: x + 0.04, y: y + h + 0.015, z: z + dz - 0.03, axe: 'x' }, 10, 5); };
    const sac = (dz, y, w, h, c) => { pave(L, 0.36, h, w, c, T.cire, { x: x + 0.03, y: y + h / 2, z: z + dz }, 0.07); }, caisse = (dz, y, w, h, c) => { pave(L, 0.4, h, w, c, T.cire, { x: x + 0.02, y: y + h / 2, z: z + dz }, 0.02); };
    const bocal = (dz, y, c) => { tour(L, [[0, 0], [0.075, 0], [0.08, 0.015], [0.08, 0.15], [0.06, 0.18]], 14, c, T.laque, { x: x + 0.06, y, z: z + dz }, null, 50); cyl(L, 0.066, 0.035, LAITON, T.cuivre, { x: x + 0.06, y: y + 0.195, z: z + dz }, 14); };
    sac(-0.62, 0.163, 0.44, 0.26, '#d8cbaa'); sac(-0.6, 0.41, 0.4, 0.13, '#cdbf9c'); sac(0.0, 0.163, 0.46, 0.24, '#d8cbaa'); bidon(0.42, 0.163, '#e8e6dc'); bidon(0.74, 0.163, '#e8e6dc');
    bidon(-0.74, 0.663, '#2f7fb5'); bidon(-0.44, 0.663, '#2f7fb5'); bidon(-0.14, 0.663, '#2f7fb5'); caisse(0.42, 0.663, 0.6, 0.25, '#a98452');
    for (let k = 0; k < 5; k++) bocal(-0.8 + k * 0.2, 1.163, ['#e3c26a', '#c9793a', '#efe7d2', '#8f5a3a', '#d8cbaa'][k]); caisse(0.52, 1.163, 0.56, 0.3, '#b98a55'); caisse(-0.5, 1.663, 0.6, 0.24, '#b98a55'); caisse(0.2, 1.663, 0.5, 0.2, '#ad7f4c'); tour(L, [[0, 0], [0.13, 0], [0.17, 0.22], [0.158, 0.215], [0.12, 0.02], [0, 0.02]], 16, '#c4713d', T.cuivre, { x: x + 0.03, y: 1.663, z: z + 0.72 }, null, 50);
    ob(x - 0.25, z - 0.98, x + 0.22, z + 0.98, 0.6); boites.push([-75.6, -48.93, -75.03, -46.88]);
  }

  /* -- le coin dégustation : le lave-verres et les verres retournés sur leur panier ; le fût debout, deux bouteilles, trois
     verres, le crachoir de cuivre */
  const verre = (x, y, z, retourne) => tour(L, retourne ? [[0.034, 0], [0.042, 0.03], [0.036, 0.075], [0.008, 0.1], [0.007, 0.165], [0.034, 0.172], [0.034, 0.178], [0, 0.178]] : [[0, 0], [0.034, 0], [0.034, 0.006], [0.007, 0.013], [0.007, 0.08], [0.036, 0.105], [0.042, 0.15], [0.034, 0.18], [0.036, 0.15], [0.02, 0.1], [0, 0.095]], 12, '#dbe6e6', T.laque, { x, y, z }, null, 50);
  {
    const x = -75.27, z = -45.72; pave(L, 0.56, 0.82, 0.62, INOX, T.inox, { x, y: 0.47, z }, 0.03); pave(L, 0.04, 0.56, 0.52, INOX_F, T.inox, { x: x + 0.285, y: 0.46, z }, 0.02); pave(L, 0.05, 0.045, 0.4, FONTE, T.laque, { x: x + 0.32, y: 0.68, z }, 0.018); pave(L, 0.02, 0.09, 0.5, '#1b2023', T.laque, { x: x + 0.283, y: 0.82, z }, 0.008); halo(X, [x + 0.31, 0.82, z + 0.17], 0.08, 3, [0.35, 0.7, 1], 0.8);
    pave(L, 0.52, 0.06, 0.58, '#3f7fa8', T.laque, { x, y: 0.915, z }, 0.02); for (const dx of [-0.15, 0.0, 0.15]) for (const dz of [-0.19, -0.065, 0.065, 0.19]) if (!(dx > 0.1 && dz > 0.1)) verre(x + dx, 0.945, z + dz, true);
    ob(x - 0.25, z - 0.3, x + 0.25, z + 0.3, 0.6); boites.push([-75.6, -46.08, -74.93, -45.36]);
  }
  {
    const x = -73.1, z = -45.7; barrique(L, { x, y: 0.53, z }, { teinte: 0, seg: 24, rouge: true }); cyl(L, 0.36, 0.045, '#a87443', T.cire, { x, y: 1.02, z }, 26); const y = 1.043;
    bouteille(L, x - 0.1, y, z + 0.06); bouteille(L, x + 0.02, y, z - 0.14, '#7d8f4a', '#c9a24a'); verre(x + 0.16, y, z + 0.13); verre(x - 0.2, y, z - 0.14); verre(x + 0.2, y, z - 0.08);
    tour(L, [[0, 0.06], [0.1, 0.06], [0.13, 0.09], [0.14, 0.2], [0.11, 0.27], [0.178, 0.345], [0.168, 0.34], [0.1, 0.265], [0, 0.2]], 20, '#c4713d', T.cuivre, { x: -72.52, z: -45.5 }, null, 50);
    ob(x - 0.27, z - 0.27, x + 0.27, z + 0.27, 0.65); ob(-72.62, -45.6, -72.42, -45.4, 0.4); boites.push([x - 0.36, z - 0.36, x + 0.36, z + 0.36]);
  }

  /* -- une palette de bouteilles vides, en couches ; les tabliers et les bottes à la patère */
  {
    const x = -74.75, z = -44.0; palette(L, x, z);
    // (dans l'ombre, un bloc ; devant, sur trois côtés, les bouteilles debout, serrées)
    for (let k = 0; k < 4; k++) {
      const y = 0.145 + k * 0.315; pave(L, 1.0, 0.28, 0.82, '#234a33', T.laque, { x, y: y + 0.14, z }, 0.02); pave(L, 1.17, 0.028, 0.99, '#a5885c', T.cire, { x, y: 0.44 + k * 0.315, z }, 0.008);
      const b = (dx, dz, i) => tour(L, [[0.047, 0], [0.047, 0.17], [0.017, 0.225], [0.017, 0.275]], 7, i % 5 ? '#2b5a3d' : '#3a6a45', T.laque, { x: x + dx, y, z: z + dz }, null, 60);
      for (let i = 0; i < 11; i++) { b(-0.515 + i * 0.103, -0.42, i + k); b(-0.515 + i * 0.103, 0.42, i + k * 2); } for (let i = 0; i < 7; i++) b(0.515, -0.31 + i * 0.103, i + k * 3);
    }
    for (const [dx, dz] of [[-0.35, -0.2], [-0.2, 0.15], [0.1, -0.1], [0.3, 0.2]]) bouteille(L, x + dx, 1.4, z + dz, '#26452f', '#26452f');
    ob(x - 0.6, z - 0.5, x + 0.6, z + 0.5, 0.65); boites.push([-75.4, -44.55, -74.1, -43.45]);
    pave(L, 0.05, 0.13, 1.1, '#8d6a45', T.cire, { x: x0 + 0.03, y: 1.86, z: -42.75 }, 0.02);
    for (const [dz, c] of [[-0.4, '#6d1f2c'], [-0.02, '#2f4a5c'], [0.36, '#6d1f2c']]) {
      boule(L, 0.035, LAITON, T.cuivre, { x: x0 + 0.1, y: 1.87, z: -42.75 + dz }, 10);
      if (dz < 0.3) { pave(L, 0.07, 0.86, 0.36, c, T.cire, { x: x0 + 0.09, y: 1.22, z: -42.75 + dz }, 0.03); pave(L, 0.06, 0.24, 0.2, c, T.cire, { x: x0 + 0.09, y: 1.7, z: -42.75 + dz }, 0.03); pave(L, 0.03, 0.2, 0.24, c, T.cire, { x: x0 + 0.13, y: 1.12, z: -42.75 + dz }, 0.012); }
      else { cyl(L, 0.13, 0.03, '#d6b46a', T.cire, { x: x0 + 0.13, y: 1.78, z: -42.75 + dz, axe: 'x' }, 18); boule(L, 0.09, '#d6b46a', T.cire, { x: x0 + 0.13, y: 1.78, z: -42.75 + dz }, 14); }
    }
    for (const [zb, c] of [[-43.2, '#3d6b52'], [-43.02, '#3d6b52'], [-42.72, '#33373b'], [-42.54, '#33373b']]) { tour(L, [[0.07, 0.06], [0.062, 0.2], [0.078, 0.44], [0.084, 0.44], [0.084, 0.465], [0.07, 0.465], [0.06, 0.4]], 14, c, T.laque, { x: x0 + 0.17, z: zb }, null, 50); pave(L, 0.27, 0.1, 0.13, c, T.laque, { x: x0 + 0.25, y: 0.115, z: zb }, 0.045); }
    ob(x0 + 0.05, -43.25, x0 + 0.35, -42.5, 0.4);
  }

  /* -- la flaque sous la vanne de la première cuve, où tombe la goutte ; les rais de lumière et leur poussière */
  goutte(X, [CUVE_PORTE.x + 0.0, 0.56, CUVES[1]]);
  raisEtPoussiere(X);

  // le sol : une grille, l'ombre des objets et des murs dans la couleur de ses sommets
  {
    const nx = 28, nz = 50, P = [], N = [], K = [], px = i => x0 + (x1 - x0) * i / nx, pz = j => z0 + (z1 - z0) * j / nz, base = new THREE.Color('#747678');
    const ao = (x, z) => { let a = 1; for (const [a0, b0, a1, b1, f] of ombres) { const dx = Math.max(a0 - x, 0, x - a1), dz = Math.max(b0 - z, 0, z - b1), d = Math.hypot(dx, dz); if (d < 0.9) a *= 1 - f * Math.exp(-d * d / 0.09) - 0.12 * f * Math.exp(-d / 0.35); }
      const w = Math.min(x - x0, x1 - x, z1 - z, z - z0), porte = z > -53.6 && z < -50.4 ? Math.max(0, 1 - (x - x0) / 1.5) : 0; return Math.max(0.2, a) * (1 - 0.38 * (1 - porte) * Math.exp(-w / 0.45)); };
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const q = [[i, j], [i, j + 1], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i + 1, j]]; for (const [u, v] of q) { const x = px(u), z = pz(v), a = ao(x, z); P.push(x, y0, z); N.push(0, 1, 0); K.push(base.r * a, base.g * a, base.b * a); } }
    const g = poserGeo(L, P, N, '#747678', T.quartz); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(K), 3));
  }
  // (l'ouverture de la grande porte : le béton continue jusqu'au dehors, sous le vantail)
  const tris = L.reduce((s, g) => s + g.attributes.position.count / 3, 0);
  const geo = indexer(fusion(L));
  return { geo, ecrits: maillageEcrits(E), luit: maillageLuit(X), boites, tris, cuve: CUVE_PORTE };
}
// Ce qui est écrit : la texture peinte, la matière des enseignes (le même programme, monde.js : Atlas)
function maillageEcrits(E) {
  const g = E.length ? fusion(E) : new THREE.BufferGeometry(), t = texturePeinte(1024, 860, peindre, 'repos');
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5, alphaToCoverage: RENDU.aa, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
  m.name = 'écrits du chai'; m.receiveShadow = true; m.matrixAutoUpdate = false; return m;
}

/* ---------------------------------------------------------------- le bureau du chai (la pièce au bout sud) : mêmes places
   qu'avant (le portable, la chaise, la porte, les meubles et leurs boîtes : monde.js), en formes pleines ; H, PH : le plafond,
   le haut de la porte */
const BU = { xF: -75.66, xE: -71.24, zS: -64.66, zN: -59.64 };
export const LUMIERE_BUREAU = H => ({
  min: [BU.xF - 0.105, -1, BU.zS - 0.105], max: [BU.xE + 0.105, H + 0.1, BU.zN + 0.105], chai: true,
  rais: [{ x: BU.xF, y0: 1.2, y1: 2.3, z0: -63.2, z1: -62.46, meneau: true }],
  ciel: [{ min: [BU.xF, 1.3, -63.1], max: [BU.xF, 2.2, -62.55], n: [1, 0, 0], k: 2.7, p: 0.1 }],
  rebond: [-73.4, 0.1, -63.6, 0.3],
  lampes: [[(BU.xF + BU.xE) / 2, H - 0.42, (BU.zS + BU.zN) / 2], [-71.62, 1.12, -61.95]], couleur: [1.0, 0.78, 0.5], force: 2.3, portee: 0.22, cone: [-0.5, 0.35],
  fond: [0.62, 0.56, 0.5], fondNuit: [0.5, 0.42, 0.33],
  simple: { lampes: [[(BU.xF + BU.xE) / 2, H - 0.7, (BU.zS + BU.zN) / 2]], nuit: true, force: 1.9, portee: 0.1, fond: [0.3, 0.29, 0.27] },
});
export function bureauChai(H, PH) {
  const L = [], { xF, xE, zS, zN } = BU, cx = (xF + xE) / 2, cz = (zS + zN) / 2, CREME = '#efe6d3', LAMBRIS = '#5f7466', SOMBRE = '#5f4129', NOYER = '#8a5c34';
  const mur = (A, B, y0, y1, n) => plan(L, [A[0], y0, A[1]], [B[0], y0, B[1]], [B[0], y1, B[1]], [A[0], y1, A[1]], n, CREME, T.chaule);
  // les murs chaulés ; la façade percée à la porte et à la fenêtre ; dessous, un lambris peint, sa cimaise et sa plinthe
  mur([xE, zS], [xE, zN], 0.9, H, [-1, 0, 0]); mur([xF, zN], [xE, zN], 0.9, H, [0, 0, -1]); mur([xF, zS], [xE, zS], 0.9, H, [0, 0, 1]);
  mur([xF, zS], [xF, -63.33], 0.9, H, [1, 0, 0]); mur([xF, -62.33], [xF, -61.1], 0.9, H, [1, 0, 0]); mur([xF, -60.1], [xF, zN], 0.9, H, [1, 0, 0]);
  mur([xF, -63.33], [xF, -62.33], 0.9, 1.1, [1, 0, 0]); mur([xF, -63.33], [xF, -62.33], 2.4, H, [1, 0, 0]); mur([xF, -61.1], [xF, -60.1], PH, H, [1, 0, 0]);
  const lambris = (a, b, x, z, long) => { // de a à b, le long de x (long) ou de z
    const l = b - a, m = (a + b) / 2, o = y => long ? { x: m, y, z } : { x, y, z: m }, p = (h, e, y, c) => pave(L, long ? l : e, h, long ? e : l, c, T.laque, o(y), 0.012);
    p(0.88, 0.03, 0.46, LAMBRIS); p(0.06, 0.07, 0.93, LAMBRIS); p(0.12, 0.05, 0.1, '#4d6054');
    const n = Math.max(1, Math.round(l / 0.75)), s = long ? (z > cz ? -1 : 1) : (x > cx ? -1 : 1);
    for (let k = 0; k < n; k++) { const u = a + l * (k + 0.5) / n, w = l / n - 0.16; pave(L, long ? w : 0.03, 0.56, long ? 0.03 : w, '#6b8172', T.laque, long ? { x: u, y: 0.54, z: z + s * 0.012 } : { x: x + s * 0.012, y: 0.54, z: u }, 0.012); }
  };
  lambris(zS, zN, xE - 0.01, 0, false); lambris(xF, xE, 0, zN - 0.01, true); lambris(xF, xE, 0, zS + 0.01, true); lambris(zS, -61.18, xF + 0.01, 0, false); lambris(-60.02, zN, xF + 0.01, 0, false);
  // le plafond de planches et ses trois poutres
  plan(L, [xF, H - 0.02, zS], [xE, H - 0.02, zS], [xE, H - 0.02, zN], [xF, H - 0.02, zN], [0, -1, 0], '#a5825a', T.cire);
  for (const z of [-63.9, -62.15, -60.4]) pave(L, xE - xF, 0.2, 0.18, SOMBRE, T.cire, { x: cx, y: H - 0.11, z }, 0.03);
  // le parquet : des lames larges, chacune sa teinte ; l'ombre au pied des meubles
  {
    const nx = 18, nz = 14, P = [], N = [], K = [], C = ['#a67e53', '#9b754c', '#b0875a', '#a17a50'].map(c => new THREE.Color(c));
    const pieds = [[-72.0, -63.42, -71.2, -61.78, 0.35], [-75.1, zS, -73.3, zS + 0.36, 0.6], [-75.6, -64.2, -75.15, -63.64, 0.6], [-71.8, -60.2, -71.45, -59.9, 0.6], [-72.7, -60.1, -72.4, -59.8, 0.5], [-74.2, zS + 0.5, -73.7, zS + 0.9, 0.6], [-72.85, -62.8, -72.4, -62.4, 0.4]];
    const ao = (x, z) => { let a = 1; for (const [a0, b0, a1, b1, f] of pieds) { const d = Math.hypot(Math.max(a0 - x, 0, x - a1), Math.max(b0 - z, 0, z - b1)); a *= 1 - f * Math.exp(-d * d / 0.06); } return Math.max(0.3, a) * (1 - 0.4 * Math.exp(-Math.min(x - xF, xE - x, zN - z, z - zS) / 0.3)); };
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const c = C[(i * 7 + Math.floor((j + i * 5) / 5) * 3) % 4]; for (const [u, v] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) { const x = xF + (xE - xF) * (i + u) / nx, z = zS + (zN - zS) * (j + v) / nz, a = ao(x, z) * (v || u ? 1 : 0.97); P.push(x, 0.04, z); N.push(0, 1, 0); K.push(c.r * a, c.g * a, c.b * a); } }
    poserGeo(L, P, N, '#8f6a43', T.cire).setAttribute('color', new THREE.BufferAttribute(new Float32Array(K), 3));
  }
  // le tapis, son liseré
  pave(L, 2.0, 0.012, 1.45, '#d8b878', T.cire, { x: -73.5, y: 0.047, z: -62.35 }, 0.004); pave(L, 1.8, 0.012, 1.25, '#7d2333', T.cire, { x: -73.5, y: 0.051, z: -62.35 }, 0.004); pave(L, 1.5, 0.012, 0.95, '#8c2d3d', T.cire, { x: -73.5, y: 0.055, z: -62.35 }, 0.004);
  // la fenêtre : la vitre claire, la croisée, l'embrasure, l'appui et deux pots ; l'encadrement de la porte
  plan(L, [xF - 0.02, 1.1, -63.33], [xF - 0.02, 1.1, -62.33], [xF - 0.02, 2.4, -62.33], [xF - 0.02, 2.4, -63.33], [1, 0, 0], '#22303a', T.fenetreChai);
  for (const z of [-63.3, -62.36]) pave(L, 0.12, 1.42, 0.13, '#f1e9d8', T.laque, { x: xF + 0.03, y: 1.75, z }, 0.025); pave(L, 0.12, 0.13, 1.07, '#f1e9d8', T.laque, { x: xF + 0.03, y: 2.42, z: -62.83 }, 0.025);
  pave(L, 0.06, 1.2, 0.055, '#f1e9d8', T.laque, { x: xF + 0.02, y: 1.75, z: -62.83 }, 0.014); pave(L, 0.06, 0.055, 0.9, '#f1e9d8', T.laque, { x: xF + 0.019, y: 1.9, z: -62.83 }, 0.014); pave(L, 0.26, 0.07, 1.14, NOYER, T.cire, { x: xF + 0.12, y: 1.07, z: -62.83 }, 0.02);
  for (const z of [-61.145, -60.055]) pave(L, 0.09, PH + 0.08, 0.1, SOMBRE, T.cire, { x: xF + 0.045, y: (PH + 0.08) / 2, z }, 0.02); pave(L, 0.09, 0.11, 1.2, SOMBRE, T.cire, { x: xF + 0.045, y: PH + 0.06, z: -60.6 }, 0.02);
  const pot = (x, y, z, r, h, c) => tour(L, [[0, 0], [r * 0.72, 0], [r * 0.92, h * 0.8], [r, h * 0.8], [r, h], [r * 0.85, h], [r * 0.8, h * 0.86], [0, h * 0.86]], 14, c, T.laque, { x, y, z }, null, 40);
  for (const [z, c] of [[-63.13, '#b5532e'], [-62.55, '#d9cba8']]) { pot(xF + 0.15, 1.105, z, 0.075, 0.12, c); for (let k = 0; k < 5; k++) { const a = k * 1.26 + z; boule(L, 0.05, k % 2 ? '#4f7a32' : '#608a3c', T.laque, { x: xF + 0.15 + 0.04 * Math.cos(a), y: 1.27 + 0.03 * (k % 3), z: z + 0.04 * Math.sin(a) }, 8, 1.3); } }

  // le bureau : le plateau, deux pieds pleins, le caisson et ses tiroirs, le sous-main ; le portable est à part (monde.js)
  const DX = -71.63, DZ = -62.6;
  pave(L, 0.78, 0.055, 1.64, '#a87443', T.cire, { x: DX, y: 0.7525, z: DZ }, 0.018); pave(L, 0.62, 0.07, 1.46, SOMBRE, T.cire, { x: DX + 0.03, y: 0.69, z: DZ }, 0.015);
  for (const [x, z] of [[-71.94, -61.86], [-71.33, -61.86]]) pave(L, 0.075, 0.68, 0.075, NOYER, T.cire, { x, y: 0.38, z }, 0.018);
  pave(L, 0.62, 0.6, 0.44, NOYER, T.cire, { x: -71.6, y: 0.36, z: -63.1 }, 0.02); for (const y of [0.52, 0.33, 0.14]) { pave(L, 0.03, 0.165, 0.38, '#a87443', T.cire, { x: -71.915, y, z: -63.1 }, 0.012); boule(L, 0.02, LAITON, T.cuivre, { x: -71.94, y, z: -63.1 }, 8); }
  pave(L, 0.42, 0.008, 0.62, '#3d6b52', T.cire, { x: -71.72, y: 0.782, z: DZ + 0.02 }, 0.003); // (sous le portable : le socle est à 0,78)
  // la lampe à bras, la tasse et sa soucoupe, les papiers, un pot à crayons
  tour(L, [[0, 0], [0.085, 0], [0.09, 0.012], [0.03, 0.03], [0, 0.03]], 18, LAITON, T.cuivre, { x: -71.42, y: 0.78, z: -61.95 }, null, 45); tuyauDoux(L, [[-71.42, 0.8, -61.95], [-71.4, 1.05, -61.95], [-71.45, 1.21, -61.95], [-71.58, 1.2, -61.95]], 0.013, LAITON, T.cuivre, 5, 8);
  tour(L, coque([[0.115, 0], [0.095, 0.06], [0.04, 0.12], [0.02, 0.13]], 0.01), 18, '#23483d', T.laque, { x: -71.6, y: 1.09, z: -61.95 }, null, 50); boule(L, 0.04, '#ffe1a0', T.lampe, { x: -71.6, y: 1.12, z: -61.95 }, 10);
  tour(L, [[0, 0], [0.06, 0], [0.07, 0.012], [0.034, 0.014], [0.042, 0.09], [0.036, 0.09], [0.03, 0.06], [0, 0.06]], 14, '#f4efe2', T.laque, { x: -71.45, y: 0.78, z: -63.1 }, null, 40);
  pave(L, 0.3, 0.012, 0.21, '#f7f3e6', T.cire, { x: -71.75, y: 0.786, z: -62.05, ry: 0.25 }, 0.003); pave(L, 0.3, 0.012, 0.21, '#efe8d3', T.cire, { x: -71.72, y: 0.799, z: -62.07, ry: 0.42 }, 0.003);
  tour(L, coque([[0.036, 0], [0.04, 0.1]], 0.006), 12, '#b5382b', T.laque, { x: -71.36, y: 0.78, z: -62.9 }, null, 50); for (const [dx, dz, c] of [[0.01, 0.012, '#d3a02c'], [-0.012, 0, '#33679b'], [0.004, -0.014, '#3d6b52']]) cyl(L, 0.009, 0.17, c, T.laque, { x: -71.36 + dx, y: 0.87, z: -62.9 + dz, rz: dx * 8 }, 6);
  // la chaise : l'assise de cuir, le dossier cintré, le pied tournant et ses roulettes
  pave(L, 0.48, 0.085, 0.48, '#7a3b2a', T.cire, { x: -72.6, y: 0.4575, z: DZ }, 0.035); pave(L, 0.07, 0.42, 0.44, '#7a3b2a', T.cire, { x: -72.86, y: 0.86, z: DZ, rz: 0.1 }, 0.03); tuyauDoux(L, [[-72.7, 0.42, DZ], [-72.86, 0.44, DZ], [-72.9, 0.6, DZ], [-72.89, 0.8, DZ]], 0.022, FONTE, T.laque, 4, 7);
  cyl(L, 0.032, 0.32, INOX_F, T.inox, { x: -72.6, y: 0.27, z: DZ }, 10); for (let k = 0; k < 5; k++) { const a = k * 1.2566, c = Math.cos(a), q = Math.sin(a); tuyauDoux(L, [[-72.6, 0.15, DZ], [-72.6 + 0.26 * c, 0.11, DZ + 0.26 * q]], 0.022, FONTE, T.laque, 1, 6); boule(L, 0.032, CAOUTCHOUC, T.laque, { x: -72.6 + 0.27 * c, y: 0.088, z: DZ + 0.27 * q }, 8); }

  // l'étagère : les classeurs (une étiquette sur chaque dos), les boîtes, les bouteilles ; la caisse de vin au pied
  const EX0 = -75.1, EX1 = -73.3, EZ = zS + 0.19, CL = ['#8e2a3b', '#2e5a87', '#3a7a4a', '#d9a42e', '#6a6478'];
  for (const x of [EX0, EX1]) pave(L, 0.05, 2.03, 0.37, NOYER, T.cire, { x, y: 1.05, z: EZ }, 0.014); for (const y of [0.42, 0.86, 1.3, 1.74, 2.04]) pave(L, EX1 - EX0, 0.04, 0.36, NOYER, T.cire, { x: (EX0 + EX1) / 2, y, z: EZ }, 0.01); pave(L, EX1 - EX0, 1.95, 0.02, '#70502f', T.cire, { x: (EX0 + EX1) / 2, y: 1.06, z: zS + 0.045 }, 0.005);
  for (const [y, k] of [[0.88, 0], [1.32, 3]]) for (let i = 0; i < 14; i++) { if ((i + k) % 9 === 7) continue; const x = EX0 + 0.13 + i * 0.118; pave(L, 0.1, 0.33, 0.27, CL[(i + k) % 5], T.cire, { x, y: y + 0.165, z: EZ + 0.03, rz: (i + k) % 9 === 8 ? 0.16 : 0 }, 0.014); if ((i + k) % 9 !== 8) pave(L, 0.06, 0.1, 0.006, '#f4efe2', T.cire, { x, y: y + 0.21, z: EZ + 0.167 }, 0.002); }
  for (let i = 0; i < 6; i++) bouteille(L, EX0 + 0.2 + i * 0.26, 1.76, EZ, i % 3 === 1 ? '#7d8f4a' : '#1f3b2a', i % 3 === 1 ? '#c9a24a' : '#6d1626');
  for (let i = 0; i < 5; i++) { pave(L, 0.31, 0.25, 0.28, CL[(i + 2) % 5], T.cire, { x: EX0 + 0.22 + i * 0.34, y: 0.565, z: EZ + 0.02 }, 0.02); pave(L, 0.12, 0.05, 0.012, LAITON, T.cuivre, { x: EX0 + 0.22 + i * 0.34, y: 0.6, z: EZ + 0.162 }, 0.004); }
  pave(L, 0.54, 0.26, 0.36, '#b98a55', T.cire, { x: -73.95, y: 0.17, z: zS + 0.72 }, 0.015); pave(L, 0.46, 0.01, 0.28, '#4a3524', T.lisse, { x: -73.95, y: 0.302, z: zS + 0.72 }, 0.002); for (let i = 0; i < 6; i++) cyl(L, 0.02, 0.12, i % 2 ? '#6d1626' : '#1f3b2a', T.laque, { x: -74.13 + (i % 3) * 0.18, y: 0.35, z: zS + 0.64 + Math.floor(i / 3) * 0.16 }, 9);
  // le classeur métallique, la cafetière dessus ; la plante du coin ; le portemanteau, la veste et le chapeau
  pave(L, 0.48, 1.08, 0.52, '#7f9097', T.laque, { x: -75.36, y: 0.58, z: -63.92 }, 0.02); for (const y of [0.24, 0.58, 0.92]) { pave(L, 0.02, 0.3, 0.45, '#8fa0a7', T.laque, { x: -75.12, y, z: -63.92 }, 0.012); pave(L, 0.035, 0.035, 0.16, INOX, T.inox, { x: -75.1, y: y + 0.05, z: -63.92 }, 0.01); }
  tour(L, [[0, 0], [0.09, 0], [0.095, 0.02], [0.06, 0.12], [0.08, 0.2], [0.03, 0.235], [0.012, 0.26], [0, 0.265]], 10, INOX, T.inox, { x: -75.36, y: 1.12, z: -63.9 }, null, 30); tuyauDoux(L, [[-75.29, 1.31, -63.9], [-75.2, 1.3, -63.9], [-75.21, 1.2, -63.9]], 0.014, FONTE, T.laque, 3, 6);
  pot(-71.62, 0.05, -60.05, 0.2, 0.34, '#b5532e'); cyl(L, 0.02, 0.4, '#6f5036', T.cire, { x: -71.62, y: 0.52, z: -60.05 }, 7);
  for (let k = 0; k < 13; k++) { const a = k * 2.4, h = 0.6 + (k % 5) * 0.12, d = 0.06 + 0.13 * ((k * 3) % 4) / 3; boule(L, 0.095 + 0.03 * (k % 3), ['#4f7a32', '#5d8a3b', '#41682a'][k % 3], T.laque, { x: -71.64 + d * Math.cos(a), y: h, z: -60.07 + d * Math.sin(a), rz: 0.5 * Math.cos(a) }, 9, 0.8); }
  cyl(L, 0.024, 1.74, NOYER, T.cire, { x: -72.55, y: 0.91, z: -59.95 }, 10); cyl(L, 0.2, 0.035, SOMBRE, T.cire, { x: -72.55, y: 0.06, z: -59.95 }, 18); boule(L, 0.04, LAITON, T.cuivre, { x: -72.55, y: 1.8, z: -59.95 }, 10); for (const s of [-1, 1]) tuyauDoux(L, [[-72.55, 1.62, -59.95], [-72.55 + s * 0.12, 1.64, -59.97], [-72.55 + s * 0.17, 1.73, -59.98]], 0.016, NOYER, T.cire, 3, 7);
  pave(L, 0.36, 0.64, 0.13, '#2e4a3a', T.cire, { x: -72.5, y: 1.27, z: -59.86 }, 0.05); for (const s of [-1, 1]) pave(L, 0.1, 0.55, 0.1, '#2e4a3a', T.cire, { x: -72.5 + s * 0.2, y: 1.3, z: -59.87, rz: s * 0.1 }, 0.04); tour(L, [[0.16, 0], [0.165, 0.012], [0.08, 0.02], [0.075, 0.09], [0.05, 0.11], [0, 0.112]], 18, '#d6b46a', T.cire, { x: -72.55, y: 1.79, z: -59.95 }, null, 60);
  // au mur du nord, le plan des parcelles en relief : le cadre, les vignes en bandes, la route, le domaine
  {
    const X = -73.75, Y = 1.72, Z = zN - 0.03; pave(L, 1.56, 1.02, 0.05, NOYER, T.cire, { x: X, y: Y, z: Z }, 0.02); pave(L, 1.42, 0.88, 0.02, '#e6ddc2', T.cire, { x: X, y: Y, z: Z - 0.03 }, 0.005);
    pave(L, 1.36, 0.045, 0.02, '#7d7a72', T.cire, { x: X, y: Y - 0.05, z: Z - 0.04 }, 0.006); const c = ['#c2562e', '#dda83a', '#9c3b2c', '#7f9150', '#d0702f', '#a8a04a'];
    for (let i = 0; i < 6; i++) pave(L, 0.18, 0.25, 0.024, c[i], T.cire, { x: X - 0.55 + i * 0.22, y: Y + 0.2, z: Z - 0.042 }, 0.008); for (let i = 0; i < 5; i++) pave(L, 0.215, 0.2, 0.024, c[(i + 3) % 6], T.cire, { x: X - 0.5 + i * 0.25, y: Y - 0.25, z: Z - 0.042 }, 0.008); boule(L, 0.035, '#b5382b', T.laque, { x: X - 0.62, y: Y + 0.0, z: Z - 0.06 }, 10);
  }
  // une horloge ronde au-dessus du bureau (dix heures dix, toujours), la suspension émaillée
  tour(L, [[0, 0], [0.2, 0], [0.2, 0.035], [0.18, 0.045], [0.175, 0.03]], 24, NOYER, T.cire, { x: xE - 0.005, y: 1.95, z: DZ, axe: 'x', ry: Math.PI }, null, 40); cyl(L, 0.176, 0.012, '#f7f3e6', T.laque, { x: xE - 0.034, y: 1.95, z: DZ, axe: 'x' }, 24);
  for (const [a, l] of [[-0.9, 0.09], [1.05, 0.13]]) pave(L, 0.008, l, 0.016, FONTE, T.lisse, { x: xE - 0.046, y: 1.95 + Math.cos(a) * l / 2, z: DZ + Math.sin(a) * l / 2, rx: a }, 0.003); cyl(L, 0.016, 0.014, FONTE, T.lisse, { x: xE - 0.048, y: 1.95, z: DZ, axe: 'x' }, 10);
  cyl(L, 0.012, 0.3, FONTE, T.laque, { x: cx, y: H - 0.16, z: cz }, 7); tour(L, coque([[0.25, 0], [0.18, 0.08], [0.07, 0.15], [0.03, 0.2]], 0.012), 22, '#23483d', T.laque, { x: cx, y: H - 0.49, z: cz }, null, 50); boule(L, 0.065, '#ffe1a0', T.lampe, { x: cx, y: H - 0.45, z: cz }, 12);
  GABARITS = new Map();
  return indexer(fusion(L));
}

/* ---------------------------------------------------------------- ce qui luit et ce qui bouge : un seul maillage additif.
   Chaque sommet : le centre (position), son coin (aCoin), sa couleur et sa force (aTeinte), sa sorte et sa phase (aSorte).
   0 : le halo d'une suspension ; 1 : celui d'une fenêtre (le jour) ; 2 : un voyant qui bat ; 3 : un voyant fixe ; 4 : un rai
   de lumière (aCoin : ses bords) ; 5 : un grain de poussière ; 6 : l'aiguille du manomètre ; 7 : la goutte ; 8 : son rond. */
function sommet(X, p, coin, c, f, sorte, ph) { X.push([p, coin, [...c, f], [sorte, ph]]); }
function carre(X, p, r, sorte, c, f, ph = 0) { for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) sommet(X, p, [u, v, r], c, f, sorte, ph); }
const halo = (X, p, r, sorte, c, f) => carre(X, p, r, sorte, c, f, p[2]);
const aiguille = (X, p, r) => carre(X, p, r, 6, [1, 0.55, 0.3], 1.0);
function goutte(X, p) { for (let k = 0; k < 2; k++) carre(X, p, 0.022, 7, [0.75, 0.85, 0.95], 0.8, k * 0.5); carre(X, [p[0], 0.075, p[2]], 0.2, 8, [0.6, 0.7, 0.8], 0.3); }
// Les rais : l'air éclairé derrière la porte et les fenêtres, en tranches parallèles au soleil ; la poussière y flotte
function raisEtPoussiere(X) {
  const kx = -SOLEIL.x, d = [1, -SOLEIL.y / kx, -SOLEIL.z / kx], r = (() => { let s = 12345; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const tranche = (z, h0, h1, f, bord) => {
    const X0 = -75.55, bas = 0.07, l0 = Math.min((h0 - bas) / -d[1], 10.4), l1 = Math.min((h1 - bas) / -d[1], 10.4), pt = (h, l) => [X0 + l, h + l * d[1], z + l * d[2]];
    const A = [pt(h0, 0), [0, 0]], B = [pt(h1, 0), [0, 1]], C = [pt(h1, l1), [1, 1]], D = [pt(h0, l0), [Math.max(l0, 0.01) / Math.max(l1, 0.01), 0]];
    for (const [p, [u, v]] of [A, D, C, A, C, B]) sommet(X, p, [u, v, bord], [1, 0.88, 0.68], f, 4, z);
  };
  for (let k = 0; k < 7; k++) tranche(-53.7 + k * 0.36, 0.08, 4.98, 0.055 * (k === 0 || k === 6 ? 0.5 : 1), 1);
  for (const z of FEN_O) for (const dz of [-0.2, 0, 0.2]) tranche(z + dz, 1.22, 2.28, 0.045, 2);
  for (let i = 0; i < 130; i++) {
    const fen = i % 5 === 4, z = fen ? FEN_O[i % 3] - 0.3 + r() * 0.6 : -53.7 + r() * 2.2, h = fen ? 1.25 + r() * 1.0 : 0.4 + r() * 4.4, l = r() * Math.min(8, (h - 0.2) / -d[1]);
    carre(X, [-75.5 + l, h + l * d[1], z + l * d[2]], 0.007 + r() * 0.006, 5, [1, 0.92, 0.78], 0.4 + r() * 0.5, r() * 100);
  }
}
function maillageLuit(X) {
  const n = X.length, P = new Float32Array(n * 3), C = new Float32Array(n * 3), K = new Float32Array(n * 4), S = new Float32Array(n * 2);
  X.forEach(([p, c, k, s], i) => { P.set(p, i * 3); C.set(c, i * 3); K.set(k, i * 4); S.set(s, i * 2); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aCoin', new THREE.BufferAttribute(C, 3)); g.setAttribute('aTeinte', new THREE.BufferAttribute(K, 4)); g.setAttribute('aSorte', new THREE.BufferAttribute(S, 2));
  const U = { uTemps: UNI.uTemps, uNuit: UNI.uNuit, uSoleil: { value: 1 }, uPx: { value: 0.0015 } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide,
    vertexShader: `attribute vec3 aCoin; attribute vec4 aTeinte; attribute vec2 aSorte; uniform float uTemps, uNuit, uSoleil, uPx; varying vec3 vC; varying vec4 vK; varying float vS; varying vec3 vP;
void main() {
  float s = aSorte.x, ph = aSorte.y; vec3 p = position; vC = aCoin; vS = s; vK = aTeinte; float r = aCoin.z;
  if (s > 4.5 && s < 5.5) { p += vec3(sin(uTemps * 0.11 + ph) * 0.3, sin(uTemps * 0.07 + ph * 1.7) * 0.35, cos(uTemps * 0.09 + ph * 0.6) * 0.3); vK.a *= uSoleil * (0.35 + 0.65 * (0.5 + 0.5 * sin(uTemps * 0.5 + ph * 5.0))); }
  if (s > 0.5 && s < 1.5) vK.a *= 1.0 - uNuit;
  if (s > 1.5 && s < 2.5) vK.a *= 0.35 + 0.65 * smoothstep(-0.3, 0.6, sin(uTemps * 2.6));
  if (s > 3.5 && s < 4.5) vK.a *= uSoleil;
  float chute = fract(uTemps / 2.6);
  if (s > 6.5 && s < 7.5) { float t = max(chute * 2.6 - 1.9 - ph * 0.0, 0.0); p.y -= min(4.9 * t * t, 0.5); vK.a *= step(ph, 0.25) * (t > 0.32 ? 0.0 : 1.0); r *= t > 0.0 ? 0.8 : 0.4 + 0.6 * chute; }
  vec4 q;
  if (s > 3.5 && s < 4.5) q = viewMatrix * vec4(p, 1.0);
  else if (s > 7.5) { float a = fract(chute + 0.146); vK.a *= (1.0 - a) * (1.0 - a) * step(a, 0.6); q = viewMatrix * vec4(p + vec3(aCoin.x, 0.0, aCoin.y) * r * (0.15 + 1.4 * a), 1.0); }
  else if (s > 5.5 && s < 6.5) { // (l'aiguille, dans le plan du cadran, tourné vers -x : elle tremble autour de sa valeur)
    float an = 0.35 + 0.16 * sin(uTemps * 1.3) + 0.05 * sin(uTemps * 9.0), u = aCoin.x * 0.13, v = aCoin.y * 0.5 + 0.38; vec2 e = vec2(u * cos(an) - v * sin(an), u * sin(an) + v * cos(an)); q = viewMatrix * vec4(p + vec3(0.0, e.y, e.x) * r, 1.0); }
  else {
    q = viewMatrix * vec4(p, 1.0);
    // (jamais plus petit qu'un pixel et demi : il pâlit au lieu de clignoter)
    float mini = -q.z * uPx * 1.5; if (r < mini) { vK.a *= r * r / (mini * mini); r = mini; }
    q.xy += aCoin.xy * r; q.z += s < 1.5 ? 0.25 : 0.0;
  }
  vP = p; gl_Position = projectionMatrix * q;
}`,
    fragmentShader: `uniform float uTemps; varying vec3 vC; varying vec4 vK; varying float vS; varying vec3 vP;
void main() {
  float a;
  if (vS > 3.5 && vS < 4.5) {
    // (le rai : doux à ses bords et à son bout, de lentes volutes, effacé quand on est dedans)
    float v = vC.y, on = 0.72 + 0.28 * sin(vP.x * 1.1 + vP.y * 1.9 + uTemps * 0.21) * sin(vP.x * 0.7 - vP.y * 1.3 + vP.z * 2.0 - uTemps * 0.16);
    a = smoothstep(0.0, 0.18, v) * smoothstep(0.0, 0.18, 1.0 - v) * (1.0 - 0.6 * vC.x) * smoothstep(0.0, 0.9, vP.y) * on * smoothstep(1.0, 4.5, distance(vP, cameraPosition));
  } else if (vS > 5.5 && vS < 6.5) a = 1.0 - smoothstep(0.6, 1.0, abs(vC.x));
  else if (vS > 7.5) { float d = length(vC.xy); a = smoothstep(0.6, 0.8, d) * (1.0 - smoothstep(0.8, 1.0, d)); }
  else { float d = dot(vC.xy, vC.xy); a = max(1.0 - d, 0.0); a *= a; if (vS < 1.5) a *= a; }
  if (a * vK.a < 0.002) discard;
  gl_FragColor = vec4(vK.rgb * a * vK.a, 1.0);
}`,
  }));
  m.name = 'lueurs du chai'; m.renderOrder = 6; m.matrixAutoUpdate = false; m.frustumCulled = false; m.userData.U = U; return m;
}
// (chai.js, quand la halle se voit) la force du soleil dans l'air, l'angle d'un pixel
const LUM = new THREE.Color();
export function majLueurs(m, soleil, camera, hauteur) {
  const U = m.userData.U; LUM.copy(soleil.color);
  U.uSoleil.value = Math.min(1.2, soleil.intensity * (0.3 * LUM.r + 0.55 * LUM.g + 0.15 * LUM.b) / 1.9) * (1 - 0.6 * UNI.uNuit.value);
  U.uPx.value = 2 * Math.tan(camera.fov * Math.PI / 360) / Math.max(1, hauteur);
}
