// Les Caves du domaine (Teddy, 28/12/2026 : « il y a un vrai souterrain ultra important qui permet de stocker les vins du
// domaine [...] accueille aussi une grande salle des fêtes et des anciens parcours de trains de mine »). Creusées dans la
// falaise de la rive sud, derrière un grand portail du quai des Troglodytes. On y entre à pied, en van, en tracteur attelé.
//
// Tout part d'un plan (SALLES) et d'une seule fonction, creux(x, z) : la distance à la roche, positive dans le vide. La
// même sert au maillage, au sol (relief.js : etage), à ce qui arrête (relief.js : creuser), à la caméra et au banc : ce
// qu'on voit et ce qui arrête sont une seule chose.
//   souterrain-decor.js  ce qui remplit les salles ; souterrain-vie.js : les gens, le petit train, la fête
//   galerie.js           la galerie secrète (quête annexe)
// Fiche : .claude/rules/souterrain.md.
import * as THREE from 'three';
import { B, C, T, MAT, MAT_SOL, UNI, teinter, indexer, fusion } from './modeles.js';
import { Atelier } from './engins.js';
import { etage, creuser, zLevee, frontS, LEVEE } from './relief.js';
import { borne, lisse, angle, amortir as lisser } from './outils.js';
import { lod, QUARTIER } from './lod.js';

export const XP = 3;                                   // l'axe du portail
export const YS = +(LEVEE.h + 0.045).toFixed(3);       // le sol des galeries : celui du quai
export const ZF = zLevee(XP) + frontS(XP);             // le nu de la falaise au portail (355,1)
export const HAUT = 12;                                // au-dessus, on est sur la colline (relief.js : les étages)

/* ---------------------------------------------------------------- le plan
   Une salle : un rectangle arrondi (x0, z0, x1, z1, a), un disque (x, z, r) ou une ligne (pts, l : la demi-largeur). H :
   sous la clé ; Hn : la naissance de la voûte ; R : sur combien de mètres elle monte. p : le pas de son maillage. */
export const VOIE = [[-33, 398], [-52, 398], [-60, 396.6], [-68, 392.4], [-76, 388.6], [-86, 387], [-96, 389.4], [-103.4, 396], [-106, 405], [-103.6, 414], [-97.4, 420.4], [-92, 427], [-86, 433.6], [-77, 436.4], [-68, 434], [-61.6, 427.4], [-57, 419.4], [-50.6, 413.2], [-42, 411.2], [-34.6, 410.6], [-29.6, 407.6], [-28.2, 403.6], [-29.4, 399.8]];
export const SECRET = [[196, 365.4], [196, 370], [191, 375], [180, 377], [169, 383], [156, 386], [144, 383], [132, 378.6], [120, 381], [110, 389], [98, 393], [86, 391], [76, 385.6], [69, 383.6], [62.4, 383.4]];
export const SALLES = {
  entree: { x0: XP - 3.7, z0: ZF - 0.4, x1: XP + 3.7, z1: 391, a: 0.01, H: 6.1, Hn: 4.7, R: 3.7 },
  rond: { x: XP, z: 391.4, r: 9, H: 7, Hn: 4.4, R: 6 }, // (l'évasement au bout de la galerie : le tracteur attelé y tourne)
  depot: { x0: -17, z0: 388, x1: 23, z1: 422, a: 4, H: 7.8, Hn: 4.4, R: 5 },
  chais: { x0: 11, z0: 366.5, x1: 30, z1: 382.5, a: 2, H: 5.4, Hn: 3.0, R: 5 },
  passage: { x0: 16.6, z0: 381, x1: 21, z1: 389.5, a: 0.01, H: 4.2, Hn: 2.9, R: 2.2 },
  galerieE: { x0: 21, z0: 401.6, x1: 38, z1: 408.4, a: 0.01, H: 5.4, Hn: 3.6, R: 3.4 },
  salle: { x0: 36, z0: 379, x1: 64, z1: 426, a: 3, H: 11.6, Hn: 5.0, R: 13 },
  galerieO: { x0: -29, z0: 401.8, x1: -15, z1: 407.2, a: 0.01, H: 4.6, Hn: 3.1, R: 2.7 },
  gare: { x0: -53, z0: 392, x1: -25.4, z1: 417, a: 4, H: 6.6, Hn: 3.8, R: 6 },
  voie: { pts: VOIE, ferme: true, l: 1.75, H: 3.35, Hn: 2.5, R: 1.7 },
  taille: { x: -76, z: 387.4, r: 6.2, H: 6.2, Hn: 3.4, R: 5 },
  carriere: { x: -104, z: 405, r: 10, H: 10, Hn: 5.6, R: 8 },
  puits: { x: -78, z: 437.4, r: 6.6, H: 7.2, Hn: 3.4, R: 5.4 },
  secrete: { pts: SECRET, l: 1.05, H: 2.45, Hn: 1.75, R: 1.0 },
  goutte: { x: 156, z: 387.5, r: 4, H: 4.2, Hn: 2.2, R: 3.4 },
  tresor: { x: 98, z: 395, r: 4.6, H: 4.6, Hn: 2.3, R: 4 },
};
// les piliers tournés, laissés par les carriers [x, z, rayon]
const PAS = 1, PAS_FIN = 0.55, FINES = ['secrete', 'goutte', 'tresor']; // (le pas du maillage : une grille commune, sans couture ; la galerie secrète a la sienne)
export const PILIERS = [[-1.2, 399.6, 1.05], [7.2, 399.6, 1.05], [-1.2, 410.4, 1.05], [7.2, 410.4, 1.05], [18.6, 396.4, 1.0], [18.6, 413.6, 1.0], [-39, 404.4, 0.95], [-46.5, 404.4, 0.95]];

const dRect = (s, x, z) => { const a = s.a || 0, qx = Math.abs(x - (s.x0 + s.x1) / 2) - (s.x1 - s.x0) / 2 + a, qz = Math.abs(z - (s.z0 + s.z1) / 2) - (s.z1 - s.z0) / 2 + a; return a - Math.min(Math.max(qx, qz), 0) - Math.hypot(Math.max(qx, 0), Math.max(qz, 0)); };
const dLigne = (P, x, z, ferme) => { let m = 1e9; const n = P.length - (ferme ? 0 : 1); for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % P.length], ux = b[0] - a[0], uz = b[1] - a[1], t = borne(((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz), 0, 1), dx = x - a[0] - ux * t, dz = z - a[1] - uz * t, d = dx * dx + dz * dz; if (d < m) m = d; } return Math.sqrt(m); };
const LS = Object.entries(SALLES).map(([nom, s]) => {
  s.nom = nom; s.d = s.pts ? (x, z) => s.l - dLigne(s.pts, x, z, s.ferme) : s.r ? (x, z) => s.r - Math.hypot(x - s.x, z - s.z) : (x, z) => dRect(s, x, z);
  const P = s.pts ? s.pts.flatMap(([x, z]) => [[x - s.l, z - s.l], [x + s.l, z + s.l]]) : s.r ? [[s.x - s.r, s.z - s.r], [s.x + s.r, s.z + s.r]] : [[s.x0, s.z0], [s.x1, s.z1]];
  s.bb = [Math.min(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[0])), Math.max(...P.map(p => p[1]))];
  return s;
});
export const EMPRISE = { x0: Math.min(...LS.map(s => s.bb[0])) - 1.5, z0: ZF - 1.5, x1: Math.max(...LS.map(s => s.bb[2])) + 1.5, z1: Math.max(...LS.map(s => s.bb[3])) + 1.5 };
// la distance à la roche (positive dans le vide) ; loin de tout : -9
const vide = (x, z) => {
  let m = -9;
  for (let i = 0; i < LS.length; i++) { const s = LS[i], b = s.bb; if (x < b[0] - 3 || x > b[2] + 3 || z < b[1] - 3 || z > b[3] + 3) continue; const d = s.d(x, z); if (d > m) m = d; }
  return m;
};
export function creux(x, z) {
  let m = vide(x, z);
  if (m > -1) for (let i = 0; i < PILIERS.length; i++) { const p = PILIERS[i], d = Math.hypot(x - p[0], z - p[1]) - p[2]; if (d < m) m = d; }
  return m;
}
const penteDe = f => (x, z, S) => { const e = 0.05, a = f(x + e, z) - f(x - e, z), b = f(x, z + e) - f(x, z - e), l = Math.hypot(a, b) || 1; S.x = a / l; S.z = b / l; return S; };
export const pente = penteDe(creux), penteV = penteDe(vide);
// sous la voûte, du sol à la roche
const profil = (s, d) => { const u = 1 - Math.min(1, Math.max(0, d) / s.R); return s.Hn + (s.H - s.Hn) * Math.sqrt(1 - u * u); };
export function voute(x, z) {
  let h = 0;
  for (let i = 0; i < LS.length; i++) { const s = LS[i], b = s.bb; if (x < b[0] - 0.1 || x > b[2] + 0.1 || z < b[1] - 0.1 || z > b[3] + 0.1) continue; const d = s.d(x, z); if (d > -0.06) { const v = profil(s, d); if (v > h) h = v; } }
  return h || 2;
}
export const salleDe = (x, z) => { let m = -1, n = null; for (const s of LS) { const b = s.bb; if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) continue; const d = s.d(x, z); if (d > m) { m = d; n = s; } } return n && n.nom; };

/* ---------------------------------------------------------------- la lumière
   Chaque lampe : [x, y (du sol), z, portée, couleur, force, genre]. Une pièce ne calcule que celles qui l'atteignent. genre :
   'jour' s'éteint la nuit, 'fete' suit la fête (partie décimale de uLampes). Le GLSL est écrit ici, modeles.js ne fait que
   le poser (b.corps). */
const CHAUD = [1.0, 0.72, 0.42], AMBRE = [1.0, 0.6, 0.28], BLANCHE = [1.0, 0.88, 0.7], JOUR = [0.75, 0.88, 1.0], FROID = [0.5, 0.72, 0.9], ROSE = [1.0, 0.36, 0.5], BLEUE = [0.36, 0.5, 1.0];
export const LAMPES = [
  [XP, 3.2, ZF - 1, 15, JOUR, 2.6, 'jour'], [XP, 4.6, 365, 11, CHAUD, 1.5], [XP, 4.6, 377, 13, CHAUD, 1.6],
  [-10.5, 5.2, 396, 15, BLANCHE, 1.8], [-10.5, 5.2, 412, 15, BLANCHE, 1.8], [3, 6.2, 405, 17, CHAUD, 2.0], [16, 5.2, 404.5, 14, CHAUD, 1.7], [3, 5.6, 392, 12, CHAUD, 1.2], [3, 5.6, 418.5, 12, CHAUD, 1.2],
  [15, 3.3, 374.5, 9.5, AMBRE, 1.7], [25, 3.3, 374.5, 9.5, AMBRE, 1.7], [18.8, 3.0, 385.5, 7, AMBRE, 1.1],
  [29.5, 3.9, 405, 12, CHAUD, 1.6],
  [50, 7.0, 392.5, 22, BLANCHE, 2.5], [50, 7.0, 404.5, 22, CHAUD, 2.6], [50, 7.0, 416.5, 22, BLANCHE, 2.4], [50, 5.2, 384.6, 12, ROSE, 3.4, 'fete'], [44, 5.0, 389, 13, BLEUE, 2.6, 'fete'], [58, 5.0, 389, 13, AMBRE, 2.6, 'fete'],
  [-21, 3.4, 404.5, 10, CHAUD, 1.5], [-33, 4.6, 398, 13, CHAUD, 1.8], [-46, 4.6, 398, 13, CHAUD, 1.7], [-39, 4.6, 411, 14, CHAUD, 1.8],
  [-59, 2.7, 396.6, 9, AMBRE, 1.4], [-73, 3.6, 386, 11, BLANCHE, 1.9], [-88, 2.7, 387.6, 9, AMBRE, 1.3], [-104, 6.2, 400, 17, BLANCHE, 2.3], [-104, 5.4, 411, 14, AMBRE, 1.8], [-93, 2.7, 426, 9, AMBRE, 1.4], [-78, 4.0, 438, 13, FROID, 2.6], [-60, 2.7, 424.6, 9, AMBRE, 1.4],
  [156, 1.4, 390, 6, FROID, 0.9], [98, 2.4, 396.8, 7.5, AMBRE, 1.9, 'tresor'],
];
const PIECES = [['entree', -1, 354, 7, 391], ['chais', 10, 365, 31, 384.5], ['depot', -18, 384.5, 24, 423], ['galerieE', 24, 400, 36, 410], ['salle', 35, 378, 64.6, 427], ['galerieO', -25.4, 400, -18, 410], ['gare', -54, 391, -25.4, 418], ['bN', -92, 378, -54, 398], ['carriere', -115, 378, -92, 422], ['bS', -92, 398, -54, 445], ['bC', -115, 422, -92, 445], ['tresor', 92, 388, 104, 401], ['secrete', 64.6, 360, 200, 400]];
const f2 = n => n.toFixed(2);
function glsl() {
  const L = LAMPES.map((l, i) => ({ l, i }));
  const src = ({ l }) => { const [x, y, z, r, c, k, g] = l, m = g === 'jour' ? ' * ( 1.0 - 0.94 * cl_nuitL )' : g === 'fete' ? ' * fract( uLampes )' : g === 'tresor' ? ' * step( 0.5, mod( floor( uLampes / 2.0 ), 2.0 ) )' : ' * cl_ec'; return `cl_a += cl_src( vec3( ${f2(x)}, ${f2(YS + y)}, ${f2(z)} ) - cl_pm, ${f2(r * r)}, cl_n ) * ( vec3( ${c.map(v => f2(v * k * 2.1)).join(', ')} )${m} );`; };
  const pres = (p, l) => { const dx = Math.max(p[1] - l[0], 0, l[0] - p[3]), dz = Math.max(p[2] - l[2], 0, l[2] - p[4]); return dx * dx + dz * dz < l[3] * l[3] * 0.8; };
  // (cl_ec : l'éclairage, 1, ou les veilleuses la nuit ; la première partie entière de uLampes)
  return `vec3 cl_a = vec3( 0.0 ); vec3 cl_f = vec3( 0.46, 0.42, 0.38 ); float cl_ec = 0.45 + 0.55 * step( 0.5, mod( floor( uLampes ), 2.0 ) );
    ${PIECES.map(p => `if ( cl_pm.x > ${f2(p[1])} && cl_pm.x < ${f2(p[3])} && cl_pm.z > ${f2(p[2])} && cl_pm.z < ${f2(p[4])} ) { ${L.filter(q => pres(p, q.l)).map(src).join(' ')}${p[0] === 'secrete' || p[0] === 'tresor' ? ' cl_f = vec3( 0.020, 0.022, 0.030 ); { vec3 cl_v = - vViewPosition; float q = dot( cl_v, cl_v ), c = - cl_v.z * inversesqrt( q ); cl_a += vec3( 1.0, 0.95, 0.86 ) * ( 3.1 * smoothstep( 0.80, 0.97, c ) + 0.10 ) / ( 1.0 + q * 0.028 ) * ( 0.4 + 0.6 * max( dot( geometryNormal, normalize( vViewPosition ) ), 0.0 ) ) * step( 0.5, mod( floor( uLampes / 4.0 ), 2.0 ) ); }' : ''} }`).join('\n    else ')}
    cl_l += cl_f * ( 0.82 + 0.3 * cl_n.y ) + cl_a;`;
}
const CL_SRC = 'vec3 cl_src( vec3 d, float r2, vec3 n ) { float q = dot( d, d ); if ( q > r2 ) return vec3( 0.0 ); float w = 1.0 - q / r2; return vec3( w * w / ( 1.0 + q * 0.055 ) * ( 0.3 + 0.7 * max( dot( n, d ) * inversesqrt( q + 0.01 ), 0.0 ) ) ); }';

/* ---------------------------------------------------------------- le maillage de la roche
   Une grille par salle ; chaque case du vide est découpée au bord (marching squares) : un morceau de sol, un de voûte, et un
   pan de mur entre les deux. Une case revient à la salle où elle est la plus profonde. */
const ROCHE = [new THREE.Color('#d9cbae'), new THREE.Color('#cdbf9f'), new THREE.Color('#e0d4ba')], SOLC = new THREE.Color('#b9a988'), PLAT = new THREE.Color('#c9bb9a');
const grain = (x, y, z) => 0.5 * Math.sin(x * 1.31 + z * 0.77 + y * 0.6) + 0.3 * Math.sin(x * 2.9 - z * 2.3 + y * 1.7) + 0.2 * Math.sin(z * 4.7 + x * 3.9 - y * 2.9);
export function roche(noms) {
  const pos = [], nor = [], cols = [], types = [], cc = new THREE.Color(), g = { x: 0, z: 0 };
  const v = (x, y, z, nx, ny, nz, c, k, ty) => { pos.push(x, y, z); nor.push(nx, ny, nz); cols.push(c.r * k, c.g * k, c.b * k); types.push(ty); };
  const lit = y => ROCHE[Math.floor((y - YS) / 0.92 + 40) % 3]; // (les bancs de pierre, d'une teinte à l'autre)
  for (const nom of noms) {
    const s = SALLES[nom], fine = FINES.includes(nom), p = fine ? PAS_FIN : PAS, b = s.bb, x0 = Math.floor((b[0] - EMPRISE.x0) / p - 1) * p + EMPRISE.x0, z0 = Math.floor((b[1] - EMPRISE.z0) / p - 1) * p + EMPRISE.z0, nx = Math.ceil((b[2] - b[0]) / p) + 3, nz = Math.ceil((b[3] - b[1]) / p) + 3, D = new Float32Array((nx + 1) * (nz + 1));
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) D[j * (nx + 1) + i] = vide(x0 + i * p, z0 + j * p);
    const haut = (x, z, d) => { const h = voute(x, z); return YS + h + (d > 0.05 ? 0.13 * grain(x, h, z) * Math.min(1, d) : 0); };
    const nVoute = (x, z, S) => { const e = 0.2, a = voute(x + e, z) - voute(x - e, z), c = voute(x, z + e) - voute(x, z - e), l = Math.hypot(a, c, 2 * e); S[0] = a / l; S[1] = -2 * e / l; S[2] = c / l; return S; }, N = [0, 0, 0];
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const q = [j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i], d = q.map(k => D[k]); if (d.every(k => k <= 0)) continue;
      const xm = x0 + (i + 0.5) * p, zm = z0 + (j + 0.5) * p; { let m = -9, n = null; for (const t of LS) { const bb = t.bb; if (xm < bb[0] - 2 || xm > bb[2] + 2 || zm < bb[1] - 2 || zm > bb[3] + 2) continue; const e = t.d(xm, zm); if (e > m) { m = e; n = t; } } if (n !== s) continue; }
      const cx = [x0 + i * p, x0 + (i + 1) * p, x0 + (i + 1) * p, x0 + i * p], cz = [z0 + j * p, z0 + j * p, z0 + (j + 1) * p, z0 + (j + 1) * p], P = [], M = [];
      for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; if (d[k] > 0) P.push([cx[k], cz[k], d[k]]); if (d[k] > 0 !== d[n] > 0) { const t = d[k] / (d[k] - d[n]), w = [cx[k] + (cx[n] - cx[k]) * t, cz[k] + (cz[n] - cz[k]) * t, 0]; P.push(w); M.push(w); } }
      const F = P.map(([x, z, e]) => { const y = haut(x, z, e); nVoute(x, z, N); return [x, z, e, y, N[0], N[1], N[2]]; });
      for (let k = 1; k < P.length - 1; k++) {
        for (const w of [F[0], F[k + 1], F[k]]) v(w[0], YS, w[1], 0, 1, 0, SOLC, 0.72 + 0.28 * Math.min(1, w[2] / 1.3), T.roche);
        for (const w of [F[0], F[k], F[k + 1]]) v(w[0], w[3], w[1], w[4], w[5], w[6], PLAT, 0.8 + 0.2 * Math.min(1, w[2] / 2), T.roche);
      }
      // le mur : de bas en haut, des bancs de 1,1 m ; il ondule, jamais au ras du sol ni de la voûte
      for (let m = 0; m + 1 < M.length; m += 2) {
        let [a, c] = [M[m], M[m + 1]]; penteV((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, g);
        if ((c[0] - a[0]) * g.z - (c[1] - a[1]) * g.x < 0) [a, c] = [c, a];
        const ha = haut(a[0], a[1], 0), hc = haut(c[0], c[1], 0), n = Math.max(2, Math.round((Math.max(ha, hc) - YS) / 1.1)), ga = { ...penteV(a[0], a[1], { x: 0, z: 0 }) }, gc = { ...penteV(c[0], c[1], { x: 0, z: 0 }) };
        const pt = (w, gw, h, t) => { const y = YS + (h - YS) * t, e = t > 0 && t < 1 ? 0.1 * (0.6 + grain(w[0], y, w[1])) : 0; return [w[0] + gw.x * e, y, w[1] + gw.z * e, gw.x, gw.z]; };
        for (let r = 0; r < n; r++) {
          const t0 = r / n, t1 = (r + 1) / n, A = pt(a, ga, ha, t0), Bb = pt(c, gc, hc, t0), Cc = pt(c, gc, hc, t1), Dd = pt(a, ga, ha, t1), k0 = r ? 0.94 : 0.62, k1 = 0.94;
          for (const [w, k] of [[A, k0], [Bb, k0], [Cc, k1], [A, k0], [Cc, k1], [Dd, k1]]) { cc.copy(lit((A[1] + Cc[1]) / 2)); v(w[0], w[1], w[2], w[3], 0.05, w[4], cc, k, T.roche); }
        }
      }
    }
  }
  // les piliers tournés : un fût un peu renflé, taillé dans la masse, qui s'évase dans la voûte et dans le sol
  for (const [px, pz, r] of PILIERS) {
    if (!noms.includes(salleDe(px, pz))) continue; const h = voute(px, pz) + 0.25, n = 14, R = [[0, 1.32], [0.35, 1.16], [0.8, 1.0], [1.8, 0.95], [2.8, 0.96], [h - 1.5, 1.02], [h - 0.8, 1.2], [h - 0.35, 1.55], [h, 2.1]];
    for (let k = 0; k < R.length - 1; k++) for (let i = 0; i < n; i++) {
      const q = (t, m) => { const y = R[m][0], a = 2 * Math.PI * t / n, e = r * R[m][1] * (1 + 0.035 * grain(t % n * 2.1, y, px)); return [px + Math.cos(a) * e, YS + y, pz + Math.sin(a) * e, Math.cos(a), Math.sin(a), y]; }, A = q(i, k), Bb = q(i + 1, k), Cc = q(i + 1, k + 1), Dd = q(i, k + 1), pl = (R[k + 1][1] - R[k][1]) * r / (R[k + 1][0] - R[k][0]);
      for (const w of [A, Cc, Bb, A, Dd, Cc]) { cc.copy(lit((A[1] + Cc[1]) / 2)); v(w[0], w[1], w[2], w[3], -pl, w[4], cc, w[5] < 0.1 ? 0.66 : 0.98, T.roche); }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); geo.setAttribute('aMat', new THREE.Float32BufferAttribute(types, 1));
  return geo;
}

/* ---------------------------------------------------------------- les points du contrat (missions 3 et 6)
   Le tour du dépôt est à sens unique, autour d'un îlot : le tracteur attelé en ressort sans manœuvre. */
const XO = -6.6, XE = 12.6, TOUR = [[XP, 385.4], [0.4, 388.2], [-3.4, 390.2], [XO, 393.6], [XO, 405], [XO, 412.4], [-3.8, 416.2], [XP, 417.6], [9.8, 416.2], [XE, 412.4], [XE, 405], [XE, 396.4], [9.9, 391.6], [6, 388.6], [XP, 385.4]];
const zQ = x => +(zLevee(x) + 121.4).toFixed(2);
const PLACES = [-14.8].flatMap(x => [398, 399.6, 401.2].flatMap(z => [0, 0.78].map(y => ({ x, z, y: YS + y, h: -Math.PI / 2 }))));
export const POINTS = {
  approche: { x: XP, z: 351.2, h: 0 }, stock: { x: XO, z: 411, h: 0 }, sortie: { x: XP, z: 351.2, h: Math.PI },
  palox: PLACES, paloxNeufs: PLACES.map(p => ({ ...p, z: p.z + 7.4 })), chariot: { x: -12.6, z: 394.4, h: 0 }, gardien: { x: -10.4, z: 390.6, h: Math.PI / 2 },
};

export function construireSouterrain(K) {
  const { scene, col, plusTard, interieurs, plan } = K;
  etage({ ...EMPRISE, sol: (x, z, y) => ((y === undefined || y < HAUT) && creux(x, z) > -0.25 ? YS : null) });
  creuser({ ...EMPRISE, creux, pente });
  // la lumière : l'entrée, à part (au-dessus d'elle, la falaise est au soleil), puis tout le reste, sous 8 m de roche
  const corps = glsl(), box = (x0, y1, z0, x1, z1) => interieurs.push({ min: [x0, YS - 0.6, z0], max: [x1, y1, z1], lampes: [], corps, decl: CL_SRC });
  box(XP - 3.95, YS + 6.5, ZF + 1.5, XP + 3.95, 364); box(-116, 16.6, 364, 201, 446);
  // le portail
  const portail = portique(), groupe = new THREE.Group(); groupe.name = 'souterrain'; groupe.visible = false;
  scene.add(portail.gr, portail.vantaux[0], portail.vantaux[1], groupe);
  lod.ajouter(portail.gr, { taille: QUARTIER.taille, boite: new THREE.Box3(new THREE.Vector3(XP - 4, YS, ZF - 1), new THREE.Vector3(XP + 4, YS + 7, ZF + 2)) });
  const bPorte = []; plusTard.push(() => {
    // (les jambages ; la porte, fermée : deux boîtes, retirées quand elle s'ouvre ; les arbres du coteau n'arrêtent que là-haut)
    for (const s of [-1, 1]) { const b = col.boite(...(s < 0 ? [XP - 7.5, ZF - 0.1, XP - 3.42, ZF + 1.6] : [XP + 3.42, ZF - 0.1, XP + 7.5, ZF + 1.6])); b.haut = true; b.relief = true; }
    const b = col.boite(XP - 3.5, ZF + 1.2, XP + 3.5, ZF + 1.5); b.haut = true; b.sous = HAUT; bPorte.push(b);
    for (const q of col.boites) if (q.z0 > ZF + 3 && q.x1 > EMPRISE.x0 && q.x0 < EMPRISE.x1 && q.sur === -Infinity) q.sur = HAUT;
  });
  const reseau = [
    [[+(XP + 27).toFixed(2), zQ(XP + 27)], [XP + 12, zQ(XP + 12) + 0.3], [XP + 5.4, 347.4], [XP + 1.2, 351], [XP, 354.5], [XP, 385.4]],
    [[XP - 24, zQ(XP - 24)], [XP - 11, zQ(XP - 11) + 0.6], [XP - 5, 347.6], [XP - 1.2, 351], [XP, 354.5]],
    { sens: true, points: TOUR },
    [[XE, 405], [24, 405], [40, 405]], [[XO, 412.4], [-14, 405], [-27, 404.6]],
  ];
  if (plan) plan.push({ t: 'p', pts: [[XP - 3.6, ZF - 0.5], [XP + 3.6, ZF - 0.5], [XP + 3.6, ZF + 4], [XP - 3.6, ZF + 4]] });
  const lieux = { ...POINTS, reseau, portail: { x: XP, z: ZF, large: 6.8, haut: 6 }, emprise: EMPRISE, y: YS,
    noeuds: [reseau[0][0], reseau[1][0]], reperes: [{ id: 'caves-domaine', nom: 'Les Caves du domaine', genre: 'cave', x: XP, z: ZF - 3.4, sous: 'Le dépôt, la salle des fêtes, le petit train des carriers' }] };
  return { lieux, groupe, portail, bPorte };
}

// le portail : l'arche de pierre taillée dans la roche, en retrait, ses deux vantaux de bois, l'imposte vitrée au-dessus
function portique() {
  const G = [], at = new Atelier(), l = 3.42, hp = 4.55, H = 6.0, z0 = ZF + 0.5, z1 = ZF + 1.55, N = 14, TAILLE = '#efe6d3', PIERRE = '#e3dac6', BOIS = '#4c3a2c', FER = '#25262a';
  const arc = (r, k) => { const t = Math.PI * k / N; return [-(l + r) * Math.cos(t), hp + (H - hp + r) * Math.sin(t)]; };
  const pt = (q, z) => [XP + q[0], YS + q[1], z];
  for (let k = 0; k < N; k++) {
    const a = arc(0, k), b = arc(0, k + 1), c = arc(0.62, k + 1), d = arc(0.62, k), col = k % 2 ? TAILLE : PIERRE;
    at.quad(pt(a, z0), pt(b, z0), pt(c, z0), pt(d, z0), col, T.pierre, [0, 0, -1]); at.quad(pt(a, z0), pt(b, z0), pt(b, z1), pt(a, z1), '#cbbf9f', T.pierre, [-a[0], -1, 0]);
  }
  // (le tympan : de l'arche au bord de la roche)
  for (let k = 0; k < N; k++) { const a = arc(0.6, k), b = arc(0.6, k + 1), bord = q => { const m = Math.max(Math.abs(q[0]) / 4.3, (q[1] - hp) / (7.1 - hp)); return [q[0] / m, hp + (q[1] - hp) / m]; }; at.quad(pt(a, z0 + 0.12), pt(b, z0 + 0.12), pt(bord(b), z0 + 0.12), pt(bord(a), z0 + 0.12), '#ebe0c6', T.pierre, [0, 0, -1]); }
  for (const s of [-1, 1]) at.poly([[4.3, 7.1], [4.3, 5.2], [3.2, 7.1]].map(q => pt([s * q[0], q[1]], z0 + 0.14)), '#ebe0c6', T.pierre, [0, 0, -1]);
  for (const s of [-1, 1]) for (let y = 0, k = 0; y < hp - 0.05; y += hp / 9, k++) { const w = 0.62 - (k % 2) * 0.1, h = hp / 9 - 0.012; G.push(teinter(B(w, h, z1 - z0, k % 2 ? TAILLE : PIERRE, XP + s * (l + w / 2), YS + y + h / 2, (z0 + z1) / 2), k % 2 ? TAILLE : PIERRE, T.pierre)); }
  G.push(teinter(B(0.8, 0.95, 0.5, TAILLE, XP, YS + H + 0.3, z0 + 0.1), TAILLE, T.pierre)); // (la clé)
  for (const s of [-1, 1]) G.push(teinter(C(0.2, 0.28, 0.9, 8, PIERRE, XP + s * (l - 0.02), YS + 0.42, z0 - 0.12), PIERRE, T.pierre)); // (les chasse-roues)
  // l'imposte : le linteau, les rayons, un vitrage sombre
  const zi = ZF + 1.36; G.push(teinter(B(2 * l, 0.24, 0.2, BOIS, XP, YS + hp - 0.02, zi), BOIS, T.bois));
  { const L = [pt([l, hp], zi), pt([-l, hp], zi)]; for (let k = 0; k <= N; k++) L.push(pt(arc(0, k), zi)); at.poly(L, '#3b3226', T.lisse, [0, 0, -1]); at.poly(L, '#3b3226', T.lisse, [0, 0, 1]); }
  for (let k = 2; k < N - 1; k += 2) { const q = arc(-0.06, k), a = Math.atan2(q[1] - hp, q[0]), r = Math.hypot(q[0], q[1] - hp), g = B(r, 0.09, 0.12, BOIS, r / 2, 0, 0); g.rotateZ(a); g.translate(XP, YS + hp, zi); G.push(teinter(g, BOIS, T.bois)); }
  G.push(...at.geos());
  const m = new THREE.Mesh(indexer(fusion(net(G)), true), MAT); m.castShadow = m.receiveShadow = true; m.name = 'souterrain : portail'; m.matrixAutoUpdate = false;
  // un vantail : des planches debout, trois pentures, des clous, un anneau ; il pivote sur son jambage, vers le dedans
  const vantaux = [-1, 1].map(s => {
    const g = [], w = l - 0.02; for (let k = 0; k < 11; k++) { const c = ['#6b4a30', '#745136', '#63452d'][k % 3]; g.push(teinter(B(w / 11 - 0.008, hp - 0.2, 0.1, c, -s * (k + 0.5) * w / 11, hp / 2 - 0.05, 0), c, T.bois)); }
    for (const y of [0.55, hp / 2, hp - 0.75]) for (const f of [-1, 1]) g.push(B(w - 0.25, 0.13, 0.03, FER, -s * (w - 0.25) / 2, y, f * 0.06), ...[0.4, 1.2, 2.0, 2.8].map(u => C(0.035, 0.035, 0.03, 6, '#3a3b40', -s * u, y, f * 0.085, 'z')));
    for (const f of [-1, 1]) g.push(B(0.06, 0.5, 0.05, FER, -s * (w - 0.3), 1.35, f * 0.09));
    const v = new THREE.Mesh(indexer(fusion(net(g)), true), MAT); v.castShadow = v.receiveShadow = true; v.position.set(XP + s * l, YS, ZF + 1.36); v.name = 'souterrain : vantail'; v.userData.s = s; return v;
  });
  return { gr: m, vantaux };
}
export const net = L => L.map(g => { if (g.index) g = g.toNonIndexed(); if (g.attributes.uv) g.deleteAttribute('uv'); if (!g.attributes.aMat) teinter(g, '#ffffff'); return g; });

/* ---------------------------------------------------------------- côté jeu (main.js : jeu.souterrain)
   c : { jeu, monde, scene, col, camera, cam, hud, gestes, regarder, isoler, vehicules(), remorque, garder, son } */
const BLOCS = [['entree'], ['depot', 'rond'], ['chais', 'passage'], ['galerieE'], ['salle'], ['galerieO'], ['gare'], ['voie', 'taille', 'carriere', 'puits'], ['secrete', 'goutte', 'tresor']];
// d'une salle, celles qu'on voit
const VUES = { entree: 'entree depot galerieE galerieO', rond: 'entree depot chais galerieE galerieO gare', depot: 'entree depot chais galerieE galerieO salle gare', chais: 'chais depot', passage: 'chais depot', galerieE: 'depot galerieE salle galerieO entree', salle: 'salle galerieE depot secrete', galerieO: 'galerieO depot gare galerieE voie', gare: 'gare galerieO depot voie', voie: 'voie gare galerieO', taille: 'voie gare', carriere: 'voie', puits: 'voie gare', secrete: 'secrete salle', goutte: 'secrete', tresor: 'secrete' };
export class Souterrain {
  constructor(c) {
    this.c = c; const M = c.monde.souterrain; this.M = M; this.L = M.lieux; this.g = M.groupe; this.v = M.portail.vantaux; this.bPorte = M.bPorte;
    this.k = 0; this.force = 0; this.isole = false; this.blocs = new Map(); this.pret = 0; this.lampes0 = 1; this.fete = 0; this.obstacles = []; this.quand = [];
    c.garder(this.g); for (const o of [...this.v, M.portail.gr]) c.garder(o);
    this.dehors0 = true; this.salle = null; this.paloxN = 0; this.neufsN = 0;
  }
  dedans(x, z, y = YS) { return y < HAUT && z > ZF + 1.5 && creux(x, z) > 0; }
  get actif() { return this.isole; }
  // ouvre le portail (une mission, l'approche) : il reste ouvert quelques secondes
  ouvrir(t = 6) { this.force = Math.max(this.force, t); }
  montrerPalox(n, nus = true) { this.paloxN = n; this.nus = nus; this.vuPalox?.(); }
  montrerNeufs(n) { this.neufsN = n; this.vuPalox?.(); }
  // la construction, une salle par image, en approchant (tout de suite si l'on y est déjà)
  construire(tout) {
    while (this.pret < BLOCS.length) {
      const noms = BLOCS[this.pret++], g = new THREE.Group(); g.name = 'souterrain : ' + noms[0];
      const m = new THREE.Mesh(indexer(roche(noms), false), MAT_SOL); m.name = 'souterrain : roche ' + noms[0]; m.receiveShadow = false; g.add(m);
      for (const n of noms) this.blocs.set(n, g); this.c.decor?.(noms[0], g, this);
      g.traverse(o => { if (o !== g) { o.updateMatrix(); if (!o.userData.bouge) o.matrixAutoUpdate = false; } }); this.g.add(g); g.updateMatrixWorld(true);
      if (!tout) return;
    }
  }
  // avant la conduite et la marche, à chaque image. ego : { x, y, z }
  maj(dt, ego) {
    const c = this.c, d = Math.hypot(ego.x - XP, ego.z - ZF), ici = this.dedans(ego.x, ego.z, ego.y);
    if (this.pret < BLOCS.length && (d < 170 || ici)) this.construire(ici || d < 30);
    // les vantaux : qui approche (le joueur, son véhicule et ce qu'il tire) ; ils se referment quand tout est passé
    const pres = this.passe(ego); this.force -= dt;
    const but = pres || this.force > 0 ? 1 : 0; this.k = borne(this.k + Math.sign(but - this.k) * dt / 1.5, 0, 1); if (Math.abs(but - this.k) < 1e-3) this.k = but;
    const a = lisse(this.k) * 1.52; for (const v of this.v) v.rotation.y = v.userData.s * a;
    for (const b of this.bPorte) b.fantome = this.k > 0.6;
    if (this.k > 0 && this.k < 1 && !this.tP) { this.tP = 1; c.son?.jouer?.('portail'); } else if (this.k === 0 || this.k === 1) this.tP = 0;
    // au fond, les vantaux fermés : l'extérieur quitte la scène ; il revient avant qu'ils ne se rouvrent
    const fond = ici && !pres && this.k === 0;
    if (fond && !this.isole) { this.isole = true; c.regarder(true, 120); c.isoler(true, c.vehicules()); }
    else if (!fond && this.isole) { this.isole = false; c.isoler(false); c.regarder(false); }
    this.ici = ici; const vu = ici || this.k > 0; this.g.visible = vu;
    if (vu) {
      if (!this.tenu) { this.tenu = true; this.lampes0 = UNI.uLampes ? UNI.uLampes.value : 1; }
      this.salle = salleDe(ego.x, ego.z) || this.salle || 'entree'; const L = VUES[this.salle].split(' '), V = new Set(L.map(n => this.blocs.get(n))); if (!ici) V.clear(), V.add(this.blocs.get('entree')), V.add(this.blocs.get('depot'));
      const cs = salleDe(c.camera.position.x, c.camera.position.z); if (cs) for (const n of VUES[cs].split(' ')) V.add(this.blocs.get(n));
      for (const g of this.g.children) if (g.userData.toujours !== true) g.visible = V.has(g);
      if (UNI.uLampes) UNI.uLampes.value = 1 + (this.tresor ? 2 : 0) + (this.torche ? 4 : 0) + Math.min(0.96, this.fete);
    } else if (this.tenu) { this.tenu = false; if (UNI.uLampes) UNI.uLampes.value = this.lampes0; }
    for (const f of this.quand) f(dt, ego, ici);
  }
  passe(ego) {
    const z0 = this.ici ? 340 : ZF - 14, dans = p => Math.abs(p.x - XP) < (p.z < ZF ? 11 : 4.5) && p.z > z0 && p.z < ZF + 16.5 && (p.y === undefined || p.y < HAUT);
    if (dans(ego)) return true; const r = this.c.remorque; return !!(r && r.attelee && dans(r.pos)) ;
  }

  /* la caméra : la même que dehors (camera.js : suivre), mais c'est la roche qui la tient. Elle recule tant que creux() est
     libre, reste sous la voûte, et devant les grands meubles (obstacles : [x0, z0, x1, z1, haut]). */
  libre(x, z) { let d = z < ZF + 1.2 ? (Math.abs(x - XP) < 3.3 || z < ZF - 0.4 ? 3 : -1) : creux(x, z); for (const o of this.obstacles) { const e = Math.max(o[0] - x, x - o[2], o[1] - z, z - o[3]); if (e < d) d = e; } return d; }
  camera(dt, ego, cap, v, vehicule) {
    if (!this.ici || this.vue) return this.vue ? this.vue(dt) : false;
    const cam = this.c.cam, ct = cam.ctrl, pret = cam.pret;
    if (ct) { const r = ct.cam; if (r.x || r.y) { cam.tourner(-r.x, r.y); r.x = r.y = 0; } if (ct.kcam || ct.kcamY) cam.tourner(-ct.kcam * 2.1 * dt, ct.kcamY * 1.1 * dt); if (r.zoom !== 1) { cam.zoom = borne(cam.zoom * r.zoom, 0.6, 1.4); r.zoom = 1; } if (r.recentrer) { r.recentrer = false; cam.tMain = 99; cam.recentre = true; } }
    cam.tMain += dt; const av = Math.abs(v), etroit = lisse(borne((creux(ego.x, ego.z) - 1) / 2.5, 0, 1)), dist = (vehicule ? 8.4 : 3.1 + 2.2 * etroit) * cam.zoom, haut = vehicule ? 3.9 : 1.75 + 0.75 * etroit;
    if (!pret) { cam.tMain = 99; cam.tangage = 0; cam.cx = ego.x; cam.cz = ego.z; cam.cy = ego.y; cam.yaw = cap; cam.dist = dist; cam.haut = haut; cam.ax = cam.az = 0; }
    cam.dist += (dist - cam.dist) * lisser(dt, 2.2); cam.haut += (haut - cam.haut) * lisser(dt, 2.2);
    if (cam.tMain > (vehicule ? 1.4 : 2.4)) { const e = angle(cap - cam.yaw), f = (1 + Math.cos(e)) / 2; let k = vehicule ? (v > 0.4 ? 2.1 * Math.min(1, av / 4) : v < -0.4 ? 0.3 : 0) : 1.7 * Math.min(1, av / 2.6) * f * f; if (cam.recentre) { k = Math.max(k, 4); if (Math.abs(e) < 0.03) cam.recentre = false; } cam.yaw = angle(cam.yaw + e * lisser(dt, k)); cam.tangage *= 1 - lisser(dt, 0.9); }
    const kc = lisser(dt, 11), la = borne(v * 0.2, -1, vehicule ? 2 : 0.6); cam.ax += (Math.sin(cap) * la - cam.ax) * lisser(dt, 2.4); cam.az += (Math.cos(cap) * la - cam.az) * lisser(dt, 2.4);
    let px = ego.x + cam.ax, pz = ego.z + cam.az; if (this.libre(px, pz) < 0.35) { px = ego.x; pz = ego.z; } cam.cx += (px - cam.cx) * kc; cam.cz += (pz - cam.cz) * kc; cam.cy += (ego.y - cam.cy) * lisser(dt, 6);
    px = cam.cx; pz = cam.cz; const yx = Math.sin(cam.yaw), yz = Math.cos(cam.yaw), M = 0.38; let s = 0;
    while (s < cam.dist) { const d = this.libre(px - yx * s, pz - yz * s); if (d < M) break; s += Math.max(0.06, (d - M) * 0.7); }
    s = Math.min(s, cam.dist); cam.dCol = pret ? (s < cam.dCol ? s : cam.dCol + (s - cam.dCol) * lisser(dt, 2.4)) : s;
    const D = Math.max(0.05, Math.min(cam.dist, cam.dCol)), x = px - yx * D, z = pz - yz * D, h = cam.haut + cam.tangage * cam.dist + (cam.dist - D) * 0.1, plaf = (z < ZF + 1.2 ? 5.4 : voute(x, z)) - 0.45;
    cam.pos.set(x, cam.cy + borne(h, 0.9, Math.max(1.3, plaf)), z); cam.regard.set(px + yx * 2.6, cam.cy + (vehicule ? 1.8 : 1.45) + Math.max(0, -cam.tangage) * 3, pz + yz * 2.6); cam.pret = true;
    cam.c.position.copy(cam.pos); cam.c.lookAt(cam.regard); cam.fovPlus += (0 - cam.fovPlus) * lisser(dt, 2); if (Math.abs(cam.c.fov - cam.fovBase - cam.fovPlus) > 0.02) { cam.c.fov = cam.fovBase + cam.fovPlus; cam.c.updateProjectionMatrix(); } cam.fovPose = cam.c.fov;
    this.pres = D < 0.9 && !vehicule; return true;
  }
}
