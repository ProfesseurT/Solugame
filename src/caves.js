// Les caves de tuffeau (Teddy, 27/12/2026 : « Les caves de Tuffeau seront à créer un peu partout et des maisons blanches
// aussi »). Au pied des coteaux, là où le terrain monte : un pan de roche blanche taillé à la main, son chapeau d'herbe qui
// rejoint la pente, et dans la roche une entrée. Cinq modèles :
//   vigneron  l'arc de pierre, la porte de bois à deux battants, le soupirail
//   fronton   la façade appareillée, ses pilastres, son fronton triangulaire et son oculus
//   troglo    l'habitation : une façade blanche, la porte, la fenêtre et ses volets, la cheminée qui sort de l'herbe
//   remise    l'arche ouverte, ses barriques ou ses outils
//   muree     la vieille entrée fermée de moellons, son lierre
//
// batirEntree(o, terrain) : une entrée posée n'importe où ({ x, y, z, cap, large }) ; rend ses morceaux et ses collisions.
// construireCaves(K) : celles du pays (PLACES), la cave qu'on visite aux Caves-Blanches (sa galerie sous le coteau) ;
// K.autres : des places de plus (la rive de la Loire). CaveVisite : la visite, côté jeu (main.js).
// Fiche : .claude/rules/caves.md.
import * as THREE from 'three';
import { B, C, S, T, MAT, teinter, tournerY, deplacer, indexer, fusion, texturePeinte } from './modeles.js';
import { Atelier } from './engins.js';
import { terrain as TERRAIN_, etage } from './relief.js';
import { hasard, hache, lisse, mix, $ } from './outils.js';
import { lod, QUARTIER } from './lod.js';
import { renversable, lier } from './mobilier.js';
import { CAVES as TXT } from './textes.js';
import { BLANCS } from './blancs.js';

const TUF = '#ebe0c6', PIERRE = '#e3dac6', APPUI = '#d9cdb2', TAILLE = '#efe6d3', SOCLE = '#b9a98b', ROCHE = '#d8cbb0', ROCHE2 = '#cfc3a8', MOELLON = '#d3c4a3', MOELLON2 = '#cdbf9f';
const HERBE = '#8a9a4c', GRAV = '#cfc1a0', VITRE = '#2f3c4f', ALLUMEE = '#4a3a2a', LAMPE = '#ffe1a0', FER = '#25262a', NOIR = '#14110f';
const BOIS = '#6b4a30', BOIS2 = '#5b3a2a', BOIS3 = '#8d7c66', DOUELLE = '#6e4227', LIERRE = '#4a5a34';

/* ---------------------------------------------------------------- les places du pays
   cap : vers où regarde la façade (avant = (sin cap, cos cap)) ; large : la largeur du pan ; haut : celle de la roche.
   Choisies sur le terrain tel qu'il est (relief.js n'est pas touché), hors des routes, des vignes et du couloir du
   tremplin. */
export const PLACES = [
  // la route de la coopérative, passé les Caves-Blanches
  { id: 'coop-fronton', modele: 'fronton', x: 38, z: -268.7, cap: 0.01, large: 12, haut: 4.7, devant: 3.3 },
  // (pas de cave entre x = 48 et 67 : le chemin des vignes de la coopérative, où son tracteur passe, y débouche)
  { id: 'coop-muree', modele: 'muree', x: 82.6, z: -275.6, cap: 0.4, large: 11, haut: 4.0, devant: 3.2 },
  // la route de la Garenne, au pied de la colline, et la dernière au bord de la tranchée, avant la tête nord du tunnel
  { id: 'garenne-troglo', modele: 'troglo', x: 190, z: -126.0, cap: 0, large: 15, haut: 4.8, blanc: true, devant: 4.6 },
  { id: 'garenne-remise', modele: 'remise', x: 217, z: -124.6, cap: 0, large: 12, haut: 4.9, devant: 4 },
  { id: 'garenne-vigneron', modele: 'vigneron', x: 239.2, z: -124.6, cap: 0, large: 13, haut: 5.0, devant: 4 },
  { id: 'garenne-fronton', modele: 'fronton', x: 260, z: -96, cap: 4.71, large: 13, haut: 5.0 },
  // la tête sud du tunnel, face à la départementale
  { id: 'tunnel-muree', modele: 'muree', x: 295, z: -1.2, cap: 0, large: 11, haut: 3.9 },
  { id: 'tunnel-fronton', modele: 'fronton', x: 337, z: -1.2, cap: 0, large: 13, haut: 4.8 },
  // la route du château
  { id: 'chateau-remise', modele: 'remise', x: -180, z: -200, cap: 1.18, large: 12, haut: 4.5, outils: true },
  { id: 'chateau-vigneron', modele: 'vigneron', x: -224, z: -316, cap: 1.96, large: 13, haut: 4.4 },
  { id: 'chateau-troglo', modele: 'troglo', x: -142.3, z: -328.3, cap: 4.32, large: 14, haut: 4.6 },
  // le pied des collines : à l'ouest derrière la Croix-Verte, au-dessus des Varennes, à l'est de la rocade
  { id: 'ouest-troglo', modele: 'troglo', x: -188, z: 132, cap: 1.57, large: 15, haut: 4.6, blanc: true },
  { id: 'ouest-vigneron', modele: 'vigneron', x: -184, z: 160, cap: 1.57, large: 13, haut: 4.6 },
  { id: 'nord-fronton', modele: 'fronton', x: 132, z: -200, cap: 0, large: 13, haut: 4.7 },
  { id: 'rocade-vigneron', modele: 'vigneron', x: 208, z: 116, cap: 3.93, large: 13, haut: 4.8 },
];
// (monde.js, cooperative.js : ni arbre des collines, ni balle de foin, ni touffe d'herbe sur une cave ou devant elle ; lu
// après les tirages, comme aHameau : le tirage du monde ne bouge pas)
export function aCave(x, z, m = 0) {
  for (let i = 0; i < PLACES.length; i++) {
    const P = PLACES[i], dx = x - P.x, dz = z - P.z, si = Math.sin(P.cap), co = Math.cos(P.cap), u = dx * co - dz * si, w = -(dx * si + dz * co);
    if (Math.abs(u) < P.large / 2 + 3.5 + m && w > -8 - m && w < 12 + m) return true;
  }
  return false;
}

/* ---------------------------------------------------------------- une entrée
   Tout est écrit dans le repère de l'entrée (la façade vers +z, le nu de la roche en z = 0, le sol du seuil à y = 0), puis
   tourné et posé. o : { x, z, cap, y (le sol du seuil ; sans lui, celui du terrain), large, haut, modele, blanc, outils,
   graine, roche (faux : la falaise existe déjà, on n'en fait que l'entrée) } ; T_ : la hauteur du terrain (x, z).
   Rend { G (ce qui porte son ombre : la roche, la maçonnerie), D (les détails fins), S (les sols), boites ([u, w, l, p] dans
   le repère, posées par poserBoites), y, cheminee, lampes }. */
const TROU = { vigneron: [2.25, 3.95], fronton: [2.0, 3.3], troglo: [3.3, 3.25], remise: [2.2, 3.75], muree: [1.75, 3.3], visite: [2.15, 3.95] }; // (demi-largeur et hauteur de la maçonnerie)
const FOND = { vigneron: 0.7, fronton: 0.7, troglo: 0.4, remise: 2.5, muree: 0.4, visite: 0.4 };
export function batirEntree(o, T_ = TERRAIN_) {
  const modele = o.modele || 'vigneron', gr = o.graine ?? Math.round(Math.abs(o.x * 7.3 + o.z * 3.1)), rr = hasard(gr + 1), hh = (i, j) => hache(gr * 0.37 + i * 1.7, j * 2.3 + gr);
  const si = Math.sin(o.cap), co = Math.cos(o.cap), X = (u, w) => o.x + u * co - w * si, Z = (u, w) => o.z - u * si - w * co; // (w : vers le fond)
  const [a, b] = TROU[modele], fond = FOND[modele], G = [], D = [], SO = [], boites = [], lampes = [];
  // le seuil : au-dessus du terrain partout où l'entrée est creusée (rien ne perce le sol)
  let y0 = o.y;
  if (y0 === undefined) { y0 = -Infinity; for (let u = -a; u <= a + 0.01; u += a / 2) for (const w of [0, fond * 0.5, fond]) y0 = Math.max(y0, T_(X(u, w), Z(u, w))); y0 += 0.04; }
  const sol = (u, w) => T_(X(u, w), Z(u, w)) - y0;
  const at = new Atelier(), ad = new Atelier(), as = new Atelier();
  const bois = (g, c) => teinter(g, c, T.bois), feuil = (g, c) => teinter(g, c, T.feuillage);

  /* -- la roche : son chapeau (une grille de hauteurs qui passe sous le terrain en arrière et sur les côtés), son front à
     facettes percé devant la maçonnerie */
  if (o.roche !== false) {
    // (W : la demi-largeur, épaulements compris ; coeur : ce qui est taillé droit autour de la maçonnerie. De chaque côté, la
    // roche tombe d'un cran, traîne en épaulements bas et longs qui reculent dans la pente, et finit sous l'herbe)
    const coeur = a + 0.7, H = Math.max(o.haut ?? 4.4, b + 0.75), ep = o.epaules || [1, 1], cote = u => (u < 0 ? 0 : 1);
    const Ws = [0, 1].map(k => coeur + Math.max(2.2, ((o.large ?? 10) / 2 + 2.2 - coeur) * (0.85 + 0.3 * hh(k, 41)) * ep[k]));
    const us = []; for (const k of [0, 1]) { const L = [coeur]; for (let t = 1; t < 5; t++) L.push(coeur + (Ws[k] - coeur) * (t + 0.35 * (hh(t, k + 61) - 0.5)) / 5); L.push(Ws[k]); if (k) us.push(...[-0.5, 0, 0.5].map(q => q * a), a, ...L); else us.push(...L.reverse().map(q => -q), -a); }
    const T0 = [0, 1].map(k => [[0, 1], [0.2, 0.66 + 0.16 * hh(k, 44)], [0.42, 0.44 + 0.2 * hh(k, 45)], [0.6, 0.34 + 0.24 * hh(k, 46)], [0.8, 0.14 + 0.16 * hh(k, 47)], [1, 0]]);
    const loin = u => Math.max(0, (Math.abs(u) - coeur) / (Ws[cote(u)] - coeur));
    const prof = u => { const s = loin(u), L = T0[cote(u)]; let n = 1; while (n < L.length - 1 && L[n][0] < s) n++; const [p, q] = [L[n - 1], L[n]]; return s >= 1 ? 0 : p[1] + (q[1] - p[1]) * (s - p[0]) / (q[0] - p[0]); };
    const recul = u => 3.4 * (0.7 + 0.6 * hh(cote(u), 48)) * Math.pow(Math.min(1, loin(u)), 1.35);
    const pen = hh(5, 49) < 0.5 ? -1 : 1, bosse = u => 0.4 + 0.42 * (1 + pen * Math.max(-1, Math.min(1, u / coeur))) - 0.4 * Math.min(1, (u / coeur) ** 2); // (la crête penche d'un côté et bombe : jamais une table)
    const cap = (i, w) => { const p = prof(us[i]), u = us[i], v = Math.max(0, w - recul(u)); return mix(sol(u, Math.max(0, w)) - 0.5, H + bosse(u) + 0.5 * (hh(i, 3) - 0.35) + 0.6 * (hh(i, Math.round(v)) - 0.5) * lisse(v / 3), p) - 0.3 * (v < 0.1 ? 1 : 0) - 0.05 * v - 0.9 * lisse((v - 5) / 8) * p; };
    const ws = [0]; for (let w = 1.1; w < 17; w += 1.45) { ws.push(w); if (us.every((u, i) => cap(i, w + recul(u)) < sol(u, w + recul(u)) - 0.15)) break; }
    const P = (i, j) => { const u = us[i], w = ws[j] + recul(u), e = j === 0 ? 0.12 + 0.3 * hh(i, 9) : 0; return [u + (j && Math.abs(u) > coeur + 0.1 ? 0.5 * (hh(i, j + 70) - 0.5) : 0), cap(i, w), -w + (Math.abs(u) <= a + 0.01 ? Math.min(e, 0.2) : e)]; };
    const face = (p, q, r) => { // une facette du chapeau : de l'herbe, ou de la roche quand elle est raide
      const ax = q[0] - p[0], ay = q[1] - p[1], az = q[2] - p[2], bx = r[0] - p[0], by = r[1] - p[1], bz = r[2] - p[2], nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.hypot(nx, ny, nz) || 1, raide = Math.abs(ny) / l < 0.66;
      const m = [(p[0] + q[0] + r[0]) / 3, (p[2] + q[2] + r[2]) / 3]; if (Math.max(p[1] - sol(p[0], -p[2]), q[1] - sol(q[0], -q[2]), r[1] - sol(r[0], -r[2])) < -0.02) return; // (tout entière sous le terrain)
      at.tri(p, q, r, raide ? [ROCHE, ROCHE2, PIERRE][Math.floor(hache(m[0] * 3, m[1] * 3 + gr) * 3)] : HERBE, raide ? T.enduit : T.herbe, [raide ? Math.sign(m[0]) * 0.6 : 0, 1, raide ? 0.2 : 0]);
    };
    for (let i = 0; i < us.length - 1; i++) for (let j = 0; j < ws.length - 1; j++) { face(P(i, j), P(i, j + 1), P(i + 1, j)); face(P(i, j + 1), P(i + 1, j + 1), P(i + 1, j)); }
    // le front : des lits à hauteur fixe, rabattus sous le chapeau ; chaque sommet avance plus ou moins
    const Y = [-9, 0.75 + 0.3 * hh(1, 1), 1.9 + 0.3 * hh(2, 2), b, b + 0.55 + 0.2 * hh(3, 3), 99];
    const F = (i, k) => { const u = us[i], h = P(i, 0), r = recul(u), bas = Math.min(sol(u, r), sol(u, r - 0.5), sol(u, r - 1)) - 0.35, y = Math.min(h[1], Math.max(bas, Y[k] * (0.45 + 0.55 * prof(u)))), bord = Math.abs(u) <= a + 0.01; return [u, y, y >= h[1] ? h[2] : bord ? 0.16 : -r + (k === 0 ? 0.4 + 0.35 * hh(i, 7) : 0.02 + 0.55 * hh(i, k + 11))]; };
    for (let i = 0; i < us.length - 1; i++) { const dans = us[i] >= -a - 0.01 && us[i + 1] <= a + 0.01; for (let k = 0; k < 5; k++) { if (dans && k < 3) continue; at.quad(F(i, k), F(i + 1, k), F(i + 1, k + 1), F(i, k + 1), k === 0 ? ROCHE2 : [ROCHE, PIERRE, ROCHE2, TUF][Math.floor(hh(i + 0.5, k + 20) * 4)], T.enduit, [0, 0.1, 1]); } }
    // l'herbe qui retombe sur l'arête, en languettes inégales
    for (let i = 0; i < us.length - 1; i++) { const p = P(i, 0), q = P(i + 1, 0), n = q[0] - p[0] > 1.3 ? 2 : 1; for (let k = 0; k < n; k++) { const l = hh(i, k + 86), t0 = Math.max(0, k - 0.3 * l) / n, t1 = Math.min(n, k + 1.3 - 0.3 * l) / n, tm = (k + 0.3 + 0.4 * hh(i, k + 80)) / n, at_ = t => [0, 1, 2].map(m => p[m] + (q[m] - p[m]) * t), A = at_(t0), Bb = at_(t1), M = at_(tm); A[1] += 0.04; Bb[1] += 0.04; A[2] += 0.05; Bb[2] += 0.05; M[1] -= 0.14 + 0.5 * hh(i, k + 82) ** 2; M[2] += 0.13; if (M[1] > sol(M[0], -M[2])) at.tri(A, Bb, M, HERBE, T.herbe, [0, 0.3, 1]); } }
    // ses boîtes : par tranches de profondeur, là où la roche dépasse le terrain (une pointe seule, au ras de l'herbe : rien)
    for (let w = 0; w < 17; w += 1.25) {
      let u0 = Infinity, u1 = -Infinity; const wm = w + 0.62;
      for (let i = 0; i < us.length; i++) if (wm >= recul(us[i]) && cap(i, wm) > sol(us[i], wm) + 0.25) { u0 = Math.min(u0, us[i] - (i ? 0.3 : 0)); u1 = Math.max(u1, us[i] + (i < us.length - 1 ? 0.3 : 0)); }
      if (u1 - u0 > 0.65) boites.push([(u0 + u1) / 2, w ? wm : 0.475, u1 - u0, w ? 1.27 : 1.55]);
    }
    // des affleurements dans la pente, des éboulis au pied des épaulements
    for (let k = 0; k < 6; k++) { const s = k % 2 ? 1 : -1, W = Ws[k % 2], haut = k > 3, u = s * (haut ? 1 + (W - 1) * hh(k, 90) : coeur + 0.6 + (W + 0.8 - coeur) * hh(k, 90)), w = haut ? ws[ws.length - 1] * 0.8 + 1.5 * hh(k, 91) : recul(Math.min(W, Math.abs(u)) * s) - 0.7 - 0.8 * hh(k, 91), r = haut ? 0.5 + 0.3 * hh(k, 92) : 0.2 + 0.22 * hh(k, 92), g = S(r, k % 3 ? ROCHE : ROCHE2, 0, 0, 0, 1.4, 0.75, 1, 0); tournerY(g, 6 * hh(k, 93)); deplacer(g, u, sol(u, w) + r * (haut ? -0.15 : 0.1), -w); G.push(teinter(g, k % 3 ? ROCHE : ROCHE2, T.enduit)); }
    // en haut, des buissons nus et des touffes ; du lierre qui retombe de la lèvre
    for (let k = 0; k < 3; k++) { const u = (rr() * 2 - 1) * a, r = 0.35 + 0.35 * rr(), c = rr() < 0.5 ? '#6b5a3e' : '#5d6b3a', w = 1.6 + 1.8 * rr(); G.push(feuil(S(r, c, u, H + r * 0.4 - 0.1, -w, 1.25, 0.8, 1, 0), c)); }
    // (des coulées de lierre, larges en haut, effilochées en bas : jamais la même d'un côté et de l'autre)
    for (let k = 0; k < 2; k++) {
      if (hh(k, 51) < 0.25) continue;
      const s = k ? 1 : -1, u0 = s * (a + 0.45 + 0.5 * hh(k, 52)), n = 3 + Math.floor(3 * hh(k, 53));
      for (let i = 0; i < n; i++) { const r = 0.46 - 0.06 * i, c = i % 2 ? LIERRE : '#55663c'; G.push(feuil(S(r, c, u0 + (hh(i, k + 54) - 0.5) * 0.7 + s * 0.08 * i, H - 0.35 - 0.42 * i, 0.3, 1.15, 0.8, 0.4, 0), c)); }
    }
  } else boites.push([0, 0.1, 2 * a, 1.3]);

  /* -- la maçonnerie : un mur percé d'une arche (l : sa largeur, hp : le départ de l'arc, r : sa flèche), du nu zf au fond zb */
  const zf = 0.42, N = 10;
  let PB = -0.6; for (let u = -a; u <= a + 0.01; u += a / 3) for (const w of [-0.5, 0.1]) PB = Math.min(PB, sol(u, w) - 0.3); // (le pied des murs : toujours sous le terrain)
  const arc = (l, hp, r, k) => { const t = Math.PI * k / N; return [-l / 2 * Math.cos(t), hp + r * Math.sin(t)]; };
  const mur = (W2, Hb, c, ty) => { // sans ouverture : ses retours et son dessus
    at.quad([-W2, PB, zf], [-W2, Hb, zf], [-W2, Hb, -0.5], [-W2, PB, -0.5], c, ty, [-1, 0, 0]); at.quad([W2, PB, zf], [W2, Hb, zf], [W2, Hb, -0.5], [W2, PB, -0.5], c, ty, [1, 0, 0]);
    at.quad([-W2, Hb, zf], [W2, Hb, zf], [W2, Hb, -0.5], [-W2, Hb, -0.5], APPUI, T.pierre, [0, 1, 0]);
  };
  const arche = (W2, Hb, l, hp, r, zb, c = TUF, ty = T.pierre) => {
    mur(W2, Hb, c, ty);
    for (const s of [-1, 1]) { at.quad([s * W2, PB, zf], [s * l / 2, PB, zf], [s * l / 2, Hb, zf], [s * W2, Hb, zf], c, ty, [0, 0, 1]); at.quad([s * l / 2, -0.1, zf], [s * l / 2, hp, zf], [s * l / 2, hp, zb], [s * l / 2, -0.1, zb], ROCHE2, T.pierre, [-s, 0, 0]); }
    for (let k = 0; k < N; k++) {
      const [u0, v0] = arc(l, hp, r, k), [u1, v1] = arc(l, hp, r, k + 1);
      at.quad([u0, v0, zf], [u1, v1, zf], [u1, Hb, zf], [u0, Hb, zf], c, ty, [0, 0, 1]);
      at.quad([u0, v0, zf], [u1, v1, zf], [u1, v1, zb], [u0, v0, zb], ROCHE2, T.pierre, [-(u0 + u1), -1.5, 0]);
    }
    // les claveaux (la clé en saillie) et les chaînes des pieds-droits, d'un ton plus clair
    const n = 9; for (let k = 0; k < n; k++) {
      const p = (t, e) => [-(l / 2 + e) * Math.cos(t), hp + (r + e) * Math.sin(t)], t0 = Math.PI * (k + 0.03) / n, t1 = Math.PI * (k + 0.97) / n, cle = k === (n - 1) / 2, e = cle ? 0.5 : k % 2 ? 0.34 : 0.42, zz = zf + (cle ? 0.07 : 0.025);
      const A = p(t0, 0.0), Bb = p(t1, 0.0), Cc = p(t1, e), Dd = p(t0, e);
      at.quad([...A, zz], [...Bb, zz], [...Cc, zz], [...Dd, zz], k % 2 ? TAILLE : PIERRE, T.lisse, [0, 0, 1]);
      if (cle) { ad.quad([...Dd, zz], [...Cc, zz], [...Cc, zf], [...Dd, zf], TAILLE, T.lisse, [0, 1, 0]); ad.quad([...A, zz], [...Dd, zz], [...Dd, zf], [...A, zf], TAILLE, T.lisse, [-1, 0, 0]); ad.quad([...Bb, zz], [...Cc, zz], [...Cc, zf], [...Bb, zf], TAILLE, T.lisse, [1, 0, 0]); }
    }
    for (const s of [-1, 1]) for (let y = 0.02, k = 0; y < hp - 0.1; y += 0.4, k++) { const lg = k % 2 ? 0.3 : 0.46, h1 = Math.min(0.38, hp - y); at.quad([s * l / 2, y, zf + 0.02], [s * (l / 2 + lg), y, zf + 0.02], [s * (l / 2 + lg), y + h1, zf + 0.02], [s * l / 2, y + h1, zf + 0.02], k % 2 ? PIERRE : TAILLE, T.lisse, [0, 0, 1]); }
  };
  // un vantail plein sous l'arc (deux battants de planches, pentures, anneau), au nu zd
  const vantaux = (l, hp, r, zd, c, deux = true) => {
    const pts = [[-l / 2, 0, zd], [l / 2, 0, zd]]; for (let k = N; k >= 0; k--) { const [u, v] = arc(l, hp, r, k); pts.push([u, v, zd]); }
    at.poly(pts, c, T.bois, [0, 0, 1]);
    if (deux) D.push(B(0.035, hp + r - 0.05, 0.03, '#2a1e16', 0, (hp + r) / 2, zd + 0.02));
    for (const s of deux ? [-1, 1] : [0]) for (const yy of [0.45, hp - 0.2]) D.push(B(deux ? l / 2 - 0.12 : l - 0.2, 0.08, 0.03, FER, s * l / 4, yy, zd + 0.025));
    D.push(S(0.05, '#1d1d1d', deux ? 0.14 : l / 2 - 0.2, 1.05, zd + 0.05));
    as.quad([-l / 2, 0, zf], [l / 2, 0, zf], [l / 2, 0, zd], [-l / 2, 0, zd], '#cbbf9f', T.pierre, [0, 1, 0]);
  };
  const barrique = (x, y, z, r = 0.33) => { G.push(bois(C(r, r, 0.92, 10, DOUELLE, x, y, z, 'z'), DOUELLE)); for (const s of [-0.3, 0.3]) D.push(C(r + 0.012, r + 0.012, 0.04, 10, '#3a3a3e', x, y, z + s, 'z', 0, 0)); D.push(S(0.035, '#b08a5e', x, y - 0.12, z + 0.47)); };
  const debout = (x, z) => { const y = sol(x, -z); G.push(bois(C(0.27, 0.27, 0.9, 10, DOUELLE, x, y + 0.45, z), DOUELLE)); for (const yy of [0.2, 0.7]) D.push(C(0.285, 0.285, 0.04, 10, '#3a3a3e', x, y + yy, z, 'y', 0, 0)); boites.push([x, -z, 0.7, 0.7, 0]); };
  const lanterne = (x, y, z) => { D.push(B(0.04, 0.04, 0.22, FER, x, y + 0.2, z - 0.11), B(0.17, 0.03, 0.17, FER, x, y + 0.15, z), B(0.13, 0.03, 0.13, FER, x, y - 0.14, z)); G.push(B(0.11, 0.26, 0.11, LAMPE, x, y, z)); lampes.push([X(x, -z - 0.7), Z(x, -z - 0.7), 2.4]); };
  let cheminee = null;

  if (modele === 'vigneron') {
    const l = 2.3, hp = 1.75; arche(a, b, l, hp, l / 2, -0.35);
    vantaux(l, hp, l / 2, -0.22, o.porte || [BOIS, BOIS2, '#3e4f63', '#6e1f2e'][Math.floor(hh(5, 5) * 4)]);
    // le soupirail (sa grille), dans le mur ; l'assise du haut
    G.push(B(0.52, 0.42, 0.04, TAILLE, a - 0.52, 3.25, zf + 0.01), B(0.34, 0.26, 0.05, NOIR, a - 0.52, 3.25, zf + 0.015)); for (const d of [-0.09, 0, 0.09]) D.push(B(0.02, 0.26, 0.02, FER, a - 0.52 + d, 3.25, zf + 0.05));
    G.push(B(2 * a + 0.16, 0.16, 0.3, APPUI, 0, b - 0.02, zf - 0.06));
    debout(-a - 0.1, zf + 0.75); if (hh(6, 6) < 0.6) debout(-a - 0.72, zf + 0.62);
  } else if (modele === 'fronton') {
    const l = 1.7, hp = 1.75; arche(a, b, l, hp, 0.62, -0.35, TAILLE);
    vantaux(l, hp, 0.62, -0.22, o.porte || [BOIS2, '#2f4a6b', '#3f5a48'][Math.floor(hh(5, 5) * 3)]);
    for (const s of [-1, 1]) G.push(B(0.42, b - 0.1, 0.14, PIERRE, s * (a - 0.24), (b - 0.1) / 2, zf + 0.06), B(0.54, 0.14, 0.2, APPUI, s * (a - 0.24), b - 0.32, zf + 0.09), B(0.54, 0.34, 0.2, SOCLE, s * (a - 0.24), 0.17, zf + 0.09));
    G.push(B(2 * a + 0.36, 0.2, 0.5, APPUI, 0, b + 0.05, zf - 0.02));
    const h = 0.95, y1 = b + 0.15, W2 = a + 0.1; // (le fronton : le tympan, ses deux rampants)
    at.tri([-W2, y1, zf], [W2, y1, zf], [0, y1 + h, zf], TUF, T.pierre, [0, 0, 1]);
    for (const s of [-1, 1]) { const e = 0.17; at.quad([s * (W2 + 0.12), y1, zf + 0.16], [0, y1 + h + 0.03, zf + 0.16], [0, y1 + h + 0.03 + e, zf + 0.16], [s * (W2 + 0.12), y1 + e, zf + 0.16], APPUI, T.pierre, [0, 0, 1]); at.quad([s * (W2 + 0.12), y1 + e, zf + 0.16], [0, y1 + h + 0.03 + e, zf + 0.16], [0, y1 + h + 0.03 + e, -0.5], [s * (W2 + 0.12), y1 + e, -0.5], APPUI, T.pierre, [0, 1, 0]); at.quad([s * (W2 + 0.12), y1, zf + 0.16], [0, y1 + h + 0.03, zf + 0.16], [0, y1 + h + 0.03, zf], [s * (W2 + 0.12), y1, zf], ROCHE2, T.pierre, [0, -1, 0]); }
    G.push(C(0.24, 0.24, 0.05, 12, TAILLE, 0, y1 + 0.4, zf + 0.02, 'z'), C(0.15, 0.15, 0.07, 12, NOIR, 0, y1 + 0.4, zf + 0.02, 'z'));
    G.push(B(1.5, 0.4, 0.42, PIERRE, -a - 0.2, sol(-a - 0.2, -zf - 0.55) + 0.2, zf + 0.55)); boites.push([-a - 0.2, -zf - 0.55, 1.6, 0.5, 0.42]);
  } else if (modele === 'troglo') {
    const c = o.blanc ? BLANCS[2] : TUF, ty = o.blanc ? T.enduitNeuf : T.pierre; mur(a, b, c, ty); at.quad([-a, PB, zf], [a, PB, zf], [a, b, zf], [-a, b, zf], c, ty, [0, 0, 1]);
    const volet = o.volet || ['#7d8fa0', '#7a8f6a', '#2f5d50', '#7a2a24'][Math.floor(hh(5, 5) * 4)], n = zf;
    // la porte, son encadrement, l'imposte
    G.push(B(1.4, 2.4, 0.05, TAILLE, -1.7, 1.2, n), B(1.0, 2.1, 0.08, volet, -1.7, 1.05, n + 0.01), B(1.5, 0.14, 0.44, '#cbbf9f', -1.7, 0.0, n + 0.2)); D.push(B(0.7, 0.6, 0.02, VITRE, -1.7, 1.65, n + 0.06), B(0.035, 0.6, 0.03, volet, -1.7, 1.65, n + 0.065), S(0.035, '#c9a55a', -1.35, 1.05, n + 0.08));
    // la fenêtre à petits bois et ses volets ; un petit jour
    G.push(B(1.3, 1.5, 0.05, TAILLE, 0.75, 1.65, n), B(1.02, 1.2, 0.07, '#efe7d6', 0.75, 1.65, n + 0.01), B(0.86, 1.04, 0.08, ALLUMEE, 0.75, 1.65, n + 0.015), B(1.4, 0.09, 0.22, APPUI, 0.75, 0.93, n + 0.09));
    D.push(B(0.05, 1.04, 0.02, '#efe7d6', 0.75, 1.65, n + 0.065)); for (const v of [-0.18, 0.18]) D.push(B(0.86, 0.03, 0.02, '#efe7d6', 0.75, 1.65 + v, n + 0.065));
    for (const s of [-1, 1]) G.push(B(0.52, 1.24, 0.05, volet, 0.75 + s * 0.92, 1.65, n + 0.03));
    G.push(B(0.6, 0.6, 0.04, TAILLE, 2.6, 2.2, n), B(0.38, 0.38, 0.06, VITRE, 2.6, 2.2, n + 0.01));
    for (const s of [-1, 1]) for (let y = 0.1, k = 0; y < b - 0.3; y += 0.42, k++) { const lg = k % 2 ? 0.28 : 0.46; at.quad([s * a, y, n + 0.012], [s * (a - lg), y, n + 0.012], [s * (a - lg), y + 0.39, n + 0.012], [s * a, y + 0.39, n + 0.012], k % 2 ? PIERRE : TAILLE, T.lisse, [0, 0, 1]); }
    G.push(B(2 * a + 0.24, 0.2, 0.62, APPUI, 0, b - 0.02, zf - 0.18), B(2 * a + 0.04, 0.42, 0.05, SOCLE, 0, 0.1, n));
    // la cheminée : elle sort de l'herbe, au-dessus de la pièce
    { const H = Math.max(o.haut ?? 4.4, b + 0.75), x = 1.5, z = -2.4; G.push(B(0.72, 2.4, 0.6, TUF, x, H + 0.5, z), B(0.86, 0.1, 0.74, APPUI, x, H + 1.72, z)); for (const d of [-0.16, 0.16]) D.push(B(0.16, 0.28, 0.16, '#9a5a3e', x + d, H + 1.9, z)); cheminee = [X(x, -z), y0 + H + 2.0, Z(x, -z)]; }
    lanterne(-0.72, 2.25, n + 0.2);
    // le banc de pierre et ses pots, sous la fenêtre
    { const y = sol(0.75, -zf - 0.5); G.push(B(1.7, 0.1, 0.4, APPUI, 0.75, y + 0.46, zf + 0.5)); for (const s of [-0.6, 0.6]) G.push(B(0.2, 0.5, 0.34, PIERRE, 0.75 + s, y + 0.2, zf + 0.5)); boites.push([0.75, -zf - 0.5, 1.7, 0.45, 0.5]); for (const d of [2.35, 2.8]) { const yy = sol(d, -zf - 0.4); G.push(C(0.19, 0.14, 0.32, 8, '#a8623f', d, yy + 0.16, zf + 0.4), feuil(S(0.24, '#4d6a34', d, yy + 0.46, zf + 0.4, 1, 0.9, 1), '#4d6a34')); } boites.push([2.57, -zf - 0.4, 0.8, 0.4, 0]); }
  } else if (modele === 'remise') {
    const l = 3.3, hp = 1.7, r = 1.45, zb = -fond; arche(a, b, l, hp, r, zb);
    // le fond de roche, le sol de terre battue
    at.quad([-l / 2 - 0.05, -0.1, zb], [l / 2 + 0.05, -0.1, zb], [l / 2 + 0.05, hp + r, zb], [-l / 2 - 0.05, hp + r, zb], ROCHE2, T.pierre, [0, 0, 1]);
    as.quad([-l / 2, 0, zf], [l / 2, 0, zf], [l / 2, 0, zb], [-l / 2, 0, zb], '#7a5c3f', T.terre, [0, 1, 0]);
    if (o.outils) {
      G.push(bois(B(1.5, 0.08, 0.6, BOIS3, -0.7, 0.86, zb + 0.4), BOIS3)); for (const s of [-1.35, -0.05]) G.push(bois(B(0.09, 0.84, 0.5, BOIS3, s, 0.42, zb + 0.4), BOIS3)); // (l'établi)
      D.push(B(0.3, 0.2, 0.2, '#8e2a3b', -0.9, 1.0, zb + 0.4), C(0.1, 0.1, 0.24, 8, '#8d9196', -0.35, 1.02, zb + 0.35));
      for (const [x, i, c] of [[0.55, 0.12, FER], [0.85, -0.08, '#7d8186'], [1.15, 0.1, FER]]) { D.push(bois(B(0.045, 1.7, 0.045, BOIS3, x, 0.88, zb + 0.18 + i), BOIS3), B(0.24, 0.2, 0.04, c, x, 1.74, zb + 0.18 + i)); }
      for (const s of [-0.22, 0.22]) G.push(bois(B(0.07, 2.3, 0.07, BOIS, 1.2 + s, 1.15, -0.9), BOIS)); for (let y = 0.35; y < 2.2; y += 0.36) D.push(bois(B(0.44, 0.05, 0.05, BOIS, 1.2, y, -0.9), BOIS)); // (l'échelle)
      for (const [x, y, z] of [[-1.0, 0.16, -0.7], [-1.0, 0.48, -0.7], [-0.4, 0.16, -0.6]]) { G.push(bois(B(0.5, 0.29, 0.36, '#a97b4f', x, y, z), '#a97b4f')); D.push(B(0.44, 0.02, 0.3, NOIR, x, y + 0.15, z)); }
    } else {
      for (const [x, y] of [[-1.05, 0.42], [-0.35, 0.42], [0.35, 0.42], [1.05, 0.42], [-0.7, 1.02], [0.0, 1.02], [0.7, 1.02]]) barrique(x, y, zb + 0.75);
      for (const z of [-0.3, 0.3]) G.push(bois(B(2.9, 0.12, 0.12, BOIS, 0, 0.05, zb + 0.75 + z), BOIS));
      barrique(1.0, 0.36, -0.55);
    }
  } else if (modele === 'visite') { // (celle où l'on entre : ses battants sont à part, construireCaves ; derrière eux, le noir)
    const l = 2.3, hp = 1.75; arche(a, b, l, hp, l / 2, -0.4);
    const pts = [[-l / 2, 0, -0.4], [l / 2, 0, -0.4]]; for (let k = N; k >= 0; k--) { const [u, v] = arc(l, hp, l / 2, k); pts.push([u, v, -0.4]); }
    at.poly(pts, NOIR, T.lisse, [0, 0, 1]); as.quad([-l / 2, 0.01, zf], [l / 2, 0.01, zf], [l / 2, 0.01, -0.4], [-l / 2, 0.01, -0.4], '#cbbf9f', T.pierre, [0, 1, 0]);
    G.push(B(2 * a + 0.16, 0.16, 0.3, APPUI, 0, b - 0.02, zf - 0.06)); lanterne(-1.75, 2.1, zf + 0.24); debout(a - 0.1, zf + 0.62);
  } else { // muree
    const l = 1.7, hp = 1.45, r = l / 2; arche(a, b, l, hp, r, 0.1, MOELLON, T.moellon);
    const pts = [[-l / 2, -0.4, 0.2], [l / 2, -0.4, 0.2]]; for (let k = N; k >= 0; k--) { const [u, v] = arc(l, hp, r, k); pts.push([u, v, 0.2]); }
    at.poly(pts, MOELLON2, T.moellon, [0, 0, 1]);
    G.push(B(0.34, 0.22, 0.03, NOIR, 0.2, hp + 0.35, 0.205)); // (le jour laissé aux chauves-souris)
    for (const [x, y, s] of [[-a + 0.25, 2.6, 0.55], [-a + 0.15, 1.7, 0.42], [a - 0.35, 3.0, 0.5], [-0.5, 3.15, 0.42]]) G.push(feuil(S(s, LIERRE, x, y, zf + 0.02, 1.1, 0.85, 0.3, 0), LIERRE));
    for (const [x, z, s] of [[1.1, 1.1, 0.3], [1.55, 0.8, 0.22], [-1.5, 1.0, 0.26]]) G.push(teinter(S(s, ROCHE, x, sol(x, -z) + s * 0.4, z, 1.2, 0.8, 1), ROCHE, T.pierre)); // (des blocs tombés)
  }

  /* -- devant : une cour de gravier jusqu'à p mètres, posée sur le terrain ; les marches s'il faut monter au seuil */
  const devant = o.devant ?? 5.2;
  if (devant > 0) {
    const L2 = a + 0.9, n = 0.65, nu = Math.ceil(2 * L2 / n), nw = Math.ceil(devant / n), p = (i, j) => { const w = -0.3 - devant * j / nw, e = L2 * (1 + 0.12 * Math.sin(j * 1.3 + gr)) , u = -e + 2 * e * i / nu; return [u, sol(u, w) + 0.055, -w]; };
    for (let i = 0; i < nu; i++) for (let j = 0; j < nw; j++) { as.tri(p(i, j), p(i, j + 1), p(i + 1, j), GRAV, T.gravier, [0, 1, 0]); as.tri(p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), GRAV, T.gravier, [0, 1, 0]); }
    const xm = modele === 'troglo' ? -1.7 : 0, lm = modele === 'remise' ? 3.3 : modele === 'troglo' ? 1.5 : 2.2, dy = -Math.min(sol(xm, -0.9), sol(xm, -1.4));
    if (dy > 0.14 && modele !== 'muree') { const m = Math.min(5, Math.ceil(dy / 0.17)); for (let k = 0; k < m; k++) G.push(B(lm, dy + 0.3, 0.3, '#cbbf9f', xm, -(dy + 0.3) / 2 - k * dy / m, zf + 0.15 + k * 0.3)); }
  }
  G.push(...at.geos()); D.push(...ad.geos()); SO.push(...as.geos());
  for (const l of [G, D, SO]) for (const g of l) { if (o.cap) tournerY(g, o.cap); deplacer(g, o.x, y0, o.z); }
  return { G, D, S: SO, y: y0, cheminee, lampes, boites: boites.map(([u, w, l, p, h]) => ({ x: X(u, w), z: Z(u, w), l, p, rot: o.cap, h: h || 0, haut: h === undefined })) };
}
// les boîtes d'une entrée dans les collisions : la roche arrête aussi la caméra ; ce qui est bas s'enjambe
export function poserBoites(col, boites) { for (const q of boites) { const b = col.boiteO(q.x, q.z, q.l, q.p, q.rot); if (q.haut) { b.haut = true; b.relief = true; } if (q.h) b.h = q.h; } }

/* ---------------------------------------------------------------- les caves du pays
   Cinq secteurs (la route du château, l'ouest, la route de la coopérative, la route de la Garenne, l'est), et ceux
   des places de plus (K.autres : [nom, places]). Par secteur : la roche et la maçonnerie, toujours dessinées (de loin aussi :
   un pan de falaise blanche ne doit ni apparaître ni changer de forme en roulant), leurs sols, et les détails fins, de près
   seulement. */
const RANG = 16; // (registre du mobilier)
export function construireCaves(K) {
  const { scene, contact, plan, col, plusTard, porteurs, porteur, ORDRE, sansHerbe, interieurs, coteau } = K;
  const lieux = { entrees: [], flaques: [], cheminees: [], reperes: [], mobilier: [], visite: null }, groupes = [], boites = [];
  const neuf = it => { it.rang = RANG; lieux.mobilier.push(it); return it; };
  const secteurs = [['chateau', p => p.x < -90 && p.z < 0], ['ouest', p => p.x < -90 && p.z >= 0], ['coop', p => p.x >= -90 && p.x < 120], ['garenne', p => p.x >= 120 && p.z < -60], ['est', p => p.x >= 120 && p.z >= -60]].map(([nom, f]) => ({ nom, L: PLACES.filter(f) })); // (petits : hors du champ, un secteur ne coûte rien)
  for (const [nom, L] of K.autres || []) secteurs.push({ nom, L: L.map((p, i) => {
    // (roche : false, la falaise est déjà là et n'a pas de trou : l'entrée avancée de sa profondeur, sinon la roche la bouche)
    const k = p.roche === false ? FOND[p.modele] + 0.12 : 0;
    return { id: nom + '-' + i, ...p, x: p.x + Math.sin(p.cap) * k, z: p.z + Math.cos(p.cap) * k, autre: true };
  }) });
  const V = coteau && coteau.visite ? visite(coteau.visite) : null;
  if (V) secteurs.find(s => s.nom === 'coop').L.push(V.place);
  const maillage = (liste, nom, ombre) => {
    for (let i = 0; i < liste.length; i++) { let g = liste[i]; if (g.index) g = liste[i] = g.toNonIndexed(); if (g.attributes.uv) g.deleteAttribute('uv'); if (!g.attributes.aMat) teinter(g, '#ffffff'); }
    const geo = indexer(fusion(liste), true), m = new THREE.Mesh(geo, MAT);
    m.castShadow = ombre; m.receiveShadow = true; m.renderOrder = ORDRE.bati; m.name = nom; m.matrixAutoUpdate = false; geo.computeBoundingBox(); geo.computeBoundingSphere();
    return m;
  };
  for (const s of secteurs) {
    if (!s.L.length) continue;
    const G = [], D = [], SO = [];
    for (const P of s.L) {
      const e = batirEntree(P); G.push(...e.G); D.push(...e.D); SO.push(...e.S); boites.push(...e.boites);
      const fx = Math.sin(P.cap), fz = Math.cos(P.cap);
      lieux.entrees.push({ id: P.id, modele: P.modele, x: P.x, z: P.z, y: e.y, cap: P.cap, large: P.large, cour: P.devant ?? 5.2, taillee: P.roche === false, decor: !!P.decor, devant: { x: P.x + fx * 3.2, z: P.z + fz * 3.2 }, boites: e.boites, secteur: s.nom });
      for (const [x, z, r] of e.lampes) lieux.flaques.push([x, z, r, undefined, 0.09]);
      if (e.cheminee) lieux.cheminees.push(e.cheminee);
      { const R = P.large / 2 + 2, ex = Math.abs(fz) * R + Math.abs(fx) * 6, ez = Math.abs(fx) * R + Math.abs(fz) * 6; sansHerbe.push([P.x - ex, P.z - ez, P.x + ex, P.z + ez]); }
      if (!P.interieur) { const c = [[-1, 0], [1, 0], [1, 5], [-1, 5]].map(([u, w]) => [P.x + u * (P.large / 2 - 1.4) * fz - w * fx, P.z - u * (P.large / 2 - 1.4) * fx - w * fz]); plan.push({ t: 'p', pts: c }); }
      // une habitation : sa boîte aux lettres, au bord de la cour (renversable)
      if (P.modele === 'troglo') {
        const u = 4.6, w = -4.4, bx = P.x + u * fz - w * fx, bz = P.z - u * fx - w * fz, y = TERRAIN_(bx, bz), it = neuf(renversable('boite', bx, bz)), cb = ['#2f5d50', '#8e2a3b', '#2f4a6b'][lieux.mobilier.length % 3];
        const PT = (v, h, d, c, dy) => B(v, h, d, c, bx + fx * dy[0], y + dy[1], bz + fz * dy[0], P.cap);
        G.push(...it.geos(PT(0.08, 1.05, 0.08, '#4a3324', [0, 0.52]), PT(0.42, 0.3, 0.27, cb, [-0.015, 1.15])), ...it.abattant(bx + fx * 0.15, y + 1.0, bz + fz * 0.15, fz, -fx, 1.75, PT(0.42, 0.3, 0.03, cb, [0.135, 1.15]), PT(0.3, 0.025, 0.015, '#d9cdb2', [0.155, 1.2])));
        const q = [bx - 0.2, bz - 0.2, bx + 0.2, bz + 0.2]; it.differee(q); boites.push({ q });
      }
    }
    // (les plages de ce qu'on renverse : mobilier.js retrouve ses sommets dans le maillage fusionné)
    const plages = []; let n0 = 0;
    for (const g of G) { const c = g.index ? g.index.count : g.attributes.position.count; if (g.userData.plage) plages.push(g.userData.plage, n0, c); n0 += c; }
    const gros = maillage(G, 'caves ' + s.nom + ' : roche', true); for (let i = 0; i < plages.length; i += 3) plages[i].morceaux.push({ m: gros, i0: plages[i + 1], n: plages[i + 2] });
    const sols = maillage(SO, 'caves ' + s.nom + ' : sols', false); sols.renderOrder = ORDRE.sol;
    const det = maillage(D, 'caves ' + s.nom + ' : détails', false);
    scene.add(gros, sols, det); porteurs.push(porteur(gros, gros.geometry.boundingBox));
    lod.ajouter(sols, { taille: QUARTIER.taille, boite: sols.geometry.boundingBox }); lod.ajouter(det, { taille: QUARTIER.detail, boite: det.geometry.boundingBox });
    groupes.push({ nom: s.nom, gros, sols, det });
  }
  if (V) lieux.visite = V.lieu;
  if (V) lieux.reperes.push({ id: 'cave-tuffeau', nom: TXT.nom, genre: 'lieu', x: V.lieu.dehors.x, z: V.lieu.dehors.z + 1.5, sous: TXT.sous });
  plusTard.push(() => { for (const q of boites) { if (q.q) lier(q.q, col.boite(...q.q)); else poserBoites(col, [q]); } boites.length = 0; });
  return { lieux, groupes, visite: V };

  /* ================================================================ la cave qu'on visite
     Aux Caves-Blanches, le portail de la cour des caves (hameaux.js : lieux.coteau.visite) ouvre sur une galerie sous le
     coteau : 19 m de long, une voûte taillée, les barriques à gauche, les casiers à droite, une chambre sur le côté, une
     grille au fond. Le dedans est à sa vraie place (sept mètres de colline au-dessus) ; il n'est dessiné que quand on y est,
     l'extérieur retiré de la scène comme dans l'église (main.js : isoler). Le sol : relief.js etage, à la hauteur de la
     galerie seulement (sur la colline, on marche au-dessus sans rien savoir). */
  function visite({ x: xc, y, front }) {
    const zA = front - 3.9, LG = 19, zB = zA - LG, R = 2.6, HN = 2.05, FL = 1.15, Y1 = y + HN + FL, CH = { x1: xc + R + 5.4, za: zA - 9.2, zb: zA - 13.8, p0: zA - 10.4, p1: zA - 12.6 };
    const G = [], at = new Atelier(), D = [], rr = hasard(161227), j = (a, b) => hache(a * 1.9 + 3, b * 2.7 + 1);
    const bois = (g, c) => teinter(g, c, T.bois), ROCS = [ROCHE, TUF, PIERRE, ROCHE2, ROCHE];
    // la galerie : par tranches de 1,2 m, les deux murs et la voûte, un peu irréguliers (taillés au pic)
    const zs = [zA]; for (let z = zA - 1.2; z > zB + 0.5; z -= 1.2) zs.push(z); zs.push(zB); for (const q of [CH.p0, CH.p1]) { let k = 0; zs.forEach((z, i) => { if (Math.abs(z - q) < Math.abs(zs[k] - q)) k = i; }); zs[k] = q; }
    const NV = 8, prof = [[-1, 0], [-1, 1.05], [-1, HN]]; for (let k = 1; k < NV; k++) { const t = Math.PI * k / NV; prof.push([-Math.cos(t), HN + FL * Math.sin(t)]); } prof.push([1, HN], [1, 1.05], [1, 0]);
    const pt = (i, k) => { const [u, v] = prof[k], e = 0.11 * j(i, k), porte = zs[i] === CH.p0 || zs[i] === CH.p1; return [xc + u * (R - (k === 0 || k === prof.length - 1 || (porte && u === 1) ? 0 : e)), y + v - (v > HN ? 0.1 * j(k, i + 7) : 0), zs[i]]; };
    for (let i = 0; i < zs.length - 1; i++) for (let k = 0; k < prof.length - 1; k++) {
      if (prof[k][0] === 1 && zs[i] <= CH.p0 + 0.01 && zs[i + 1] >= CH.p1 - 0.01) continue; // (l'entrée de la chambre)
      at.quad(pt(i, k), pt(i, k + 1), pt(i + 1, k + 1), pt(i + 1, k), ROCS[Math.floor(j(i + 40, k) * 5)], T.enduit, [xc - (pt(i, k)[0] + pt(i, k + 1)[0]) / 2, y + 1.2 - (pt(i, k)[1] + pt(i, k + 1)[1]) / 2, 0]);
    }
    // les deux bouts : le mur de pierre de l'entrée (la porte vue du dedans), le fond et sa grille sur le noir
    const bout = (z, s, c, ty) => { const L = []; for (let k = 2; k <= prof.length - 3; k++) L.push([xc + prof[k][0] * R, y + prof[k][1], z]); at.poly([[xc - R, y, z], [xc + R, y, z], ...L.reverse()], c, ty, [0, 0, s]); };
    bout(zA, -1, TUF, T.pierre); bout(zB, 1, ROCHE2, T.enduit);
    const arcP = (l, hp, z, c, ty, s) => { const L = [[xc - l / 2, y, z], [xc + l / 2, y, z]]; for (let k = 0; k <= 8; k++) { const t = Math.PI * k / 8; L.push([xc + l / 2 * Math.cos(t), y + hp + l / 2 * Math.sin(t), z]); } at.poly(L, c, ty, [0, 0, s]); };
    arcP(2.5, 1.55, zA - 0.02, PIERRE, T.lisse, -1); arcP(1.7, 1.45, zB + 0.03, PIERRE, T.pierre, 1); arcP(1.4, 1.42, zB + 0.05, NOIR, T.lisse, 1);
    for (let u = -0.6; u <= 0.61; u += 0.15) G.push(B(0.025, 1.45 + Math.sqrt(Math.max(0, 0.49 - u * u)), 0.025, FER, xc + u, y + (1.45 + Math.sqrt(Math.max(0, 0.49 - u * u))) / 2, zB + 0.12)); for (const v of [0.3, 1.0, 1.5]) G.push(B(1.4, 0.04, 0.035, FER, xc, y + v, zB + 0.12));
    // la chambre : quatre murs, un plafond plat aux angles rabattus, l'embrasure
    {
      const { x1, za, zb, p0, p1 } = CH, xm = xc + R + 0.55, h = 2.5, ha = 2.05;
      at.quad([xc + R, y, p0], [xm, y, p0], [xm, y + ha, p0], [xc + R, y + ha, p0], PIERRE, T.pierre, [0, 0, -1]); at.quad([xc + R, y, p1], [xm, y, p1], [xm, y + ha, p1], [xc + R, y + ha, p1], PIERRE, T.pierre, [0, 0, 1]); at.quad([xc + R - 0.12, y + ha, p0], [xm, y + ha, p0], [xm, y + ha, p1], [xc + R - 0.12, y + ha, p1], PIERRE, T.pierre, [0, -1, 0]);
      at.quad([xm, y, za], [xm, y, p0], [xm, y + h, p0], [xm, y + h, za], ROCHE, T.enduit, [1, 0, 0]); at.quad([xm, y, p1], [xm, y, zb], [xm, y + h, zb], [xm, y + h, p1], TUF, T.enduit, [1, 0, 0]); at.quad([xm, y + ha, p0], [xm, y + ha, p1], [xm, y + h, p1], [xm, y + h, p0], ROCHE, T.enduit, [1, 0, 0]);
      at.quad([xm, y, za], [x1, y, za], [x1, y + h, za], [xm, y + h, za], TUF, T.enduit, [0, 0, -1]); at.quad([xm, y, zb], [x1, y, zb], [x1, y + h, zb], [xm, y + h, zb], ROCHE, T.enduit, [0, 0, 1]); at.quad([x1, y, za], [x1, y, zb], [x1, y + h, zb], [x1, y + h, za], PIERRE, T.enduit, [-1, 0, 0]);
      const e = 0.7, H2 = h + 0.45, a = [xm, x1, xm + e, x1 - e], b = [za, zb, za - e, zb + e];
      at.quad([a[2], y + H2, b[2]], [a[3], y + H2, b[2]], [a[3], y + H2, b[3]], [a[2], y + H2, b[3]], ROCHE2, T.enduit, [0, -1, 0]);
      at.quad([a[0], y + h, b[0]], [a[1], y + h, b[0]], [a[3], y + H2, b[2]], [a[2], y + H2, b[2]], ROCHE, T.enduit, [0, -1, -1]); at.quad([a[0], y + h, b[1]], [a[1], y + h, b[1]], [a[3], y + H2, b[3]], [a[2], y + H2, b[3]], TUF, T.enduit, [0, -1, 1]);
      at.quad([a[0], y + h, b[0]], [a[0], y + h, b[1]], [a[2], y + H2, b[3]], [a[2], y + H2, b[2]], PIERRE, T.enduit, [1, -1, 0]); at.quad([a[1], y + h, b[0]], [a[1], y + h, b[1]], [a[3], y + H2, b[3]], [a[3], y + H2, b[2]], ROCHE, T.enduit, [-1, -1, 0]);
      at.quad([xc + R, y + 0.004, p0], [x1, y + 0.004, za], [x1, y + 0.004, zb], [xc + R, y + 0.004, p1], GRAV, T.gravier, [0, 1, 0]); at.quad([xm, y, za], [x1, y, za], [x1, y, zb], [xm, y, zb], GRAV, T.gravier, [0, 1, 0]);
    }
    at.quad([xc - R, y, zA], [xc + R, y, zA], [xc + R, y, zB], [xc - R, y, zB], GRAV, T.gravier, [0, 1, 0]);
    // les traces du pic : des coups obliques, par volées, sur les murs et la voûte basse
    const trait = (x, z, v, s, c) => { const d = 0.2 + 0.12 * rr(), p = 0.35 + 0.1 * rr(); at.quad([x, y + v, z], [x, y + v + 0.022, z], [x, y + v + 0.022 + d * p, z - d], [x, y + v + d * p, z - d], c, T.lisse, [s, 0, 0]); };
    for (const s of [-1, 1]) for (let z = zA - 0.6; z > zB + 0.7; z -= 0.5) { if (s > 0 && z < CH.p0 + 0.6 && z > CH.p1 - 0.3) continue; for (let v = 0.35; v < HN - 0.1; v += 0.17) if (rr() < 0.62) trait(xc + s * (R - 0.125), z + 0.1 * rr(), v, -s, rr() < 0.5 ? '#b8a987' : '#c2b492'); }
    for (let x = xc + R + 0.9; x < CH.x1 - 0.4; x += 0.45) for (let v = 0.35; v < 2.3; v += 0.2) if (rr() < 0.6) { const d = 0.25; at.quad([x, y + v, CH.zb + 0.012], [x, y + v + 0.022, CH.zb + 0.012], [x + d, y + v + 0.12, CH.zb + 0.012], [x + d, y + v + 0.1, CH.zb + 0.012], '#b8a987', T.lisse, [0, 0, 1]); }
    G.push(...at.geos());
    // les barriques sur leur chantier, contre le mur de l'ouest ; un deuxième rang au fond
    const obst = [], fut = (x, v, z) => { G.push(bois(C(0.36, 0.36, 0.94, 12, DOUELLE, x, y + v, z, 'x'), DOUELLE)); for (const e of [-0.42, -0.2, 0.2, 0.42]) G.push(C(0.372, 0.372, 0.04, 12, '#3a3a3e', x + e, y + v, z, 'x', 0, 0)); G.push(C(0.05, 0.05, 0.05, 6, '#c9b48a', x, y + v + 0.37, z), B(0.012, 0.13, 0.2, '#efe6d3', x + 0.475, y + v + 0.05, z)); };
    for (let k = 0; k < 13; k++) { const z = zA - 2.6 - k * 0.79; fut(xc - R + 0.66, 0.5, z); if (k > 6 && k < 12) fut(xc - R + 0.66, 1.15, z - 0.395); }
    for (const e of [0.35, 0.95]) G.push(bois(B(0.12, 0.14, 10.5, BOIS, xc - R + e, y + 0.07, zA - 7.35), BOIS));
    obst.push([xc - R, zA - 12.6, xc - R + 1.2, zA - 2.1]);
    // les casiers de bouteilles, contre le mur de l'est : des tablettes de pierre, les culs des bouteilles
    const casier = (z0, z1) => {
      const n = Math.round((z0 - z1) / 1.3), l = (z0 - z1) / n;
      for (let k = 0; k <= n; k++) G.push(B(0.5, 1.72, 0.12, PIERRE, xc + R - 0.32, y + 0.86, z0 - k * l)); for (const v of [0.06, 0.62, 1.18, 1.74]) G.push(B(0.52, 0.09, z0 - z1 + 0.14, TAILLE, xc + R - 0.32, y + v, (z0 + z1) / 2));
      for (let k = 0; k < n; k++) for (let c = 0; c < 3; c++) { const plein = 2 + Math.floor(rr() * 4); for (let r = 0; r < plein; r++) for (let q = 0; q < 11 - (r % 2); q++) { const z = z0 - k * l - 0.13 - (q + (r % 2) * 0.5) * 0.094; D.push(C(0.043, 0.043, 0.1, 6, ['#25352b', '#2c3a22', '#1f2c2c'][(q + r + c) % 3], xc + R - 0.6, y + 0.15 + c * 0.56 + r * 0.084, z, 'x', 0, 2)); } }
      obst.push([xc + R - 0.62, z1 - 0.1, xc + R, z0 + 0.1]);
    };
    casier(zA - 2.6, zA - 9.1); casier(zA - 13.7, zA - 17.6);
    // la chambre : le tonneau où l'on goûte, ses verres, une bouteille, deux tabourets ; un banc taillé ; la pierre gravée
    const xt = xc + R + 3.1, zt = (CH.za + CH.zb) / 2;
    G.push(bois(C(0.34, 0.34, 0.95, 12, DOUELLE, xt, y + 0.475, zt), DOUELLE), bois(C(0.46, 0.46, 0.05, 14, BOIS, xt, y + 0.98, zt), BOIS)); for (const v of [0.2, 0.72]) G.push(C(0.355, 0.355, 0.05, 12, '#3a3a3e', xt, y + v, zt, 'y', 0, 0)); obst.push([xt - 0.42, zt - 0.42, xt + 0.42, zt + 0.42]);
    for (const [dx, dz] of [[-0.2, 0.18], [0.24, 0.1]]) D.push(C(0.035, 0.03, 0.008, 8, '#cfd6d6', xt + dx, y + 1.01, zt + dz), C(0.006, 0.006, 0.08, 5, '#cfd6d6', xt + dx, y + 1.05, zt + dz), C(0.04, 0.025, 0.09, 8, '#cfd6d6', xt + dx, y + 1.13, zt + dz));
    D.push(C(0.04, 0.04, 0.2, 8, '#25352b', xt + 0.05, y + 1.1, zt - 0.2), C(0.015, 0.03, 0.1, 6, '#25352b', xt + 0.05, y + 1.25, zt - 0.2));
    for (const [dx, dz] of [[-0.75, 0.75], [0.8, 0.7]]) { G.push(bois(C(0.17, 0.17, 0.05, 10, BOIS3, xt + dx, y + 0.5, zt + dz), BOIS3)); for (let k = 0; k < 3; k++) G.push(bois(B(0.04, 0.5, 0.04, BOIS3, xt + dx + 0.1 * Math.cos(k * 2.1), y + 0.25, zt + dz + 0.1 * Math.sin(k * 2.1)), BOIS3)); obst.push([xt + dx - 0.18, zt + dz - 0.18, xt + dx + 0.18, zt + dz + 0.18]); }
    G.push(B(0.45, 0.45, 3.2, TUF, CH.x1 - 0.22, y + 0.225, zt)); obst.push([CH.x1 - 0.46, zt - 1.62, CH.x1, zt + 1.62]);
    // des niches et leurs bougies ; les ampoules au bout de leur fil, le câble au faîte de la voûte
    const flammes = [], bougie = (x, v, z) => { D.push(C(0.028, 0.032, 0.13, 8, '#efe6cc', x, y + v + 0.065, z), C(0.06, 0.07, 0.02, 8, '#a58a4a', x, y + v + 0.01, z)); flammes.push([x, y + v + 0.165, z]); };
    bougie(xt - 0.02, 1.0, zt + 0.02);
    for (const z of [zA - 1.4, zA - 15.2]) { G.push(B(0.05, 0.42, 0.34, '#6b5f4c', xc - R + 0.13, y + 1.55, z), B(0.2, 0.05, 0.42, PIERRE, xc - R + 0.2, y + 1.33, z)); bougie(xc - R + 0.22, 1.355, z); }
    const ampoules = [[xc, zA - 2.2], [xc, zA - 7.2], [xc, zA - 11.6], [xc, zA - 16.6], [xt + 1.3, zt + 0.5]];
    ampoules.forEach(([x, z], i) => { const top = i === 4 ? y + 2.95 : Y1 - 0.08, v = i === 4 ? y + 2.3 : y + 2.62; D.push(C(0.008, 0.008, top - v, 4, '#1e1e22', x, (top + v) / 2, z), C(0.03, 0.03, 0.07, 6, '#1e1e22', x, v + 0.03, z)); G.push(S(0.055, LAMPE, x, v - 0.04, z, 1, 1.25, 1, 1)); });
    D.push(C(0.012, 0.012, LG - 2, 4, '#1e1e22', xc + 0.12, Y1 - 0.12, (zA + zB) / 2, 'z'));
    // la porte, vue du dedans (à part : elle s'ouvre avec celle du dehors)
    const portail = (z, s) => { // (deux battants sous un arc plein cintre ; celui de l'est pivote ; s : le côté d'où on le regarde)
      const l = 2.3, hp = s < 0 ? 1.4 : 1.75, demi = sg => { const L = [[0, 0], [sg * l / 2, 0]]; for (let k = 0; k <= 6; k++) { const t = Math.PI / 2 * k / 6; L.push([sg * l / 2 * Math.cos(t), hp + l / 2 * Math.sin(t)]); } return L; };
      const battant = sg => {
        const q = new Atelier(), L = demi(sg), g = []; q.poly(L.map(([u, v]) => [u, v, 0.03]), BOIS, T.bois, [0, 0, 1]); q.poly(L.map(([u, v]) => [u, v, -0.03]), BOIS, T.bois, [0, 0, -1]); q.quad([sg * 0.008, 0, 0.03], [sg * 0.008, hp + l / 2, 0.03], [sg * 0.008, hp + l / 2, -0.03], [sg * 0.008, 0, -0.03], BOIS2, T.bois, [-sg, 0, 0]);
        for (const f of [-1, 1]) for (const v of [0.45, hp - 0.2]) g.push(B(l / 2 - 0.14, 0.08, 0.02, FER, sg * l / 4, v, f * 0.04)); for (const f of [-1, 1]) g.push(S(0.05, '#1d1d1d', sg * 0.14, 1.05, f * 0.06));
        g.push(...q.geos()); return g;
      };
      const gr = new THREE.Group(); gr.position.set(xc, y, z); gr.name = 'cave : porte';
      const m1 = new THREE.Mesh(fusion(battant(-1)), MAT), gE = battant(1); for (const g of gE) deplacer(g, -l / 2, 0, 0);
      const m2 = new THREE.Mesh(fusion(gE), MAT); m2.position.x = l / 2; for (const m of [m1, m2]) m.castShadow = m.receiveShadow = s > 0; gr.add(m1, m2);
      return { gr, pivot: m2 };
    };
    const pIn = portail(zA - 0.07, -1);
    const dedans = new THREE.Group(); dedans.name = 'cave (dedans)'; dedans.visible = false;
    { const m = new THREE.Mesh(indexer(fusion([...G, ...D].map(g => { if (g.index) g = g.toNonIndexed(); if (g.attributes.uv) g.deleteAttribute('uv'); return g; })), true), MAT); m.receiveShadow = false; m.name = 'cave : galerie'; dedans.add(m); }
    // la pierre gravée : sa phrase, peinte une fois
    const xp = xt, zp = CH.zb + 0.03;
    { const t = texturePeinte(1024, 384, (c, W, H) => { c.fillStyle = '#d9cdb2'; c.fillRect(0, 0, W, H); c.strokeStyle = '#a99a82'; c.lineWidth = 8; c.strokeRect(20, 20, W - 40, H - 40); c.fillStyle = '#4a4234'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '600 62px Georgia, serif'; TXT.gravure.forEach((l, i) => c.fillText(l, W / 2, H / 2 + (i - (TXT.gravure.length - 1) / 2) * 88)); });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.75).translate(xp, y + 2.02, zp + 0.03), new THREE.MeshLambertMaterial({ map: t })); m.name = 'cave : la pierre gravée'; dedans.add(m); }
    // les flammes des bougies, qui dansent
    const mF = new THREE.InstancedMesh(new THREE.SphereGeometry(0.018, 6, 5).scale(1, 2.4, 1), new THREE.MeshBasicMaterial({ color: '#ffc46a', toneMapped: false }), flammes.length); mF.frustumCulled = false; mF.name = 'cave : bougies'; dedans.add(mF);
    dedans.add(pIn.gr); for (const o of dedans.children) { o.updateMatrix(); o.matrixAutoUpdate = false; }
    pIn.pivot.matrixAutoUpdate = true;
    scene.add(dedans);
    // la lumière : le soleil coupé, une pénombre fraîche, les ampoules ; la chambre par la sienne
    interieurs.push({ min: [xc - R - 0.2, y - 0.6, zB - 0.2], max: [CH.x1 + 0.2, Y1 + 0.1, zA + 0.2], lampes: ampoules.slice(0, 4).map(([x, z]) => [x, y + 2.45, z]), pieces: [{ x0: xc + R + 0.3, x1: CH.x1 + 0.3, z0: CH.zb - 0.3, z1: CH.za + 0.3, lampes: [[xt + 0.6, y + 2.1, zt]] }], couleur: [1.0, 0.76, 0.5], fond: [0.2, 0.2, 0.22], force: 1.5, portee: 0.14, relief: true });
    // le portail du dehors : il s'ouvre (sa maçonnerie : batirEntree, sans roche, le front de taille est là)
    const zP = front + 0.62, place = { id: 'coteau-visite', modele: 'visite', x: xc, z: zP, y, cap: 0, large: 6, roche: false, devant: 0, interieur: true };
    const pEx = portail(zP - 0.24, 1); scene.add(pEx.gr); lod.ajouter(pEx.gr, { taille: QUARTIER.taille, boite: new THREE.Box3(new THREE.Vector3(xc - 1.2, y, zP - 0.4), new THREE.Vector3(xc + 1.2, y + 3, zP + 0.8)) });
    // le sol, les murs (à la hauteur de la galerie seulement)
    const HAUT = y + 3.9, E = { x0: xc - R - 0.6, z0: zB - 0.6, x1: CH.x1 + 0.6, z1: zA + 0.6 };
    etage({ ...E, sol: (x, z, h) => (h !== undefined && h < HAUT ? y : null) });
    const e = 0.6, murs = [[xc - R - e, zB - e, xc - R, zA + e], [xc - R, zA, xc + R, zA + e], [xc - R, zB - e, xc + R, zB], [xc + R, CH.p0, xc + R + 0.55, zA + e], [xc + R, zB - e, xc + R + 0.55, CH.p1], [xc + R + 0.5, CH.za, CH.x1 + e, CH.za + e], [xc + R + 0.5, CH.zb - e, CH.x1 + e, CH.zb], [CH.x1, CH.zb, CH.x1 + e, CH.za]];
    const lieu = {
      x: xc, y, haut: HAUT, emprise: E, murs, obstacles: obst, plafond: y + 3.0, embrasure: [xc + R - 0.1, CH.p1, xc + R + 0.6, CH.p0],
      cap: Math.PI, dehors: { x: xc, z: front + 3.0 }, seuil: { x: xc, z: front + 1.75 }, dedans: { x: xc, z: zA - 1.9 }, porte: { x: xc, z: zA - 0.6 }, pierre: { x: xp, z: zp, y: y + 1.55, devant: { x: xp - 0.2, z: zp + 1.0 } }, chambre: { x: xt - 1.2, z: zt + 1.2 }, fond: { x: xc, z: zB + 1.5 },
    };
    lieu.battant = { obj: pEx.pivot, a: 1.25 };
    return { place, lieu, dedans, porteDedans: pIn.pivot, porteDehors: pEx, flammes: mF, P: flammes };
  }
}

/* ---------------------------------------------------------------- la visite, côté jeu (main.js)
   c : { jeu, monde, scene, camera, gestes, hud, ctrl, cam, tel, regarder(dedans, loin), isoler(oui), garder(objet) } */
export class CaveVisite {
  constructor(c) {
    this.c = c; this.V = c.monde.cave; this.L = this.V.lieu; this.lu = false; this.dit = false;
    const h = c.hud, E = TXT.etiquettes;
    this.etq = { entrer: h.action(E.entrer), sortir: h.action(E.sortir), lire: h.action(E.lire) }; this.etiquettes = Object.values(this.etq);
    c.garder(this.V.dedans);
    // les murs et les meubles de la galerie, pour qui y est ; ce que le coteau porte au-dessus (un arbre, sa lèvre) n'arrête
    // plus que là-haut, le temps qu'on est dedans (dehors, la falaise arrête la caméra comme avant)
    const L = this.L, col = c.col, E0 = L.emprise;
    this.dessus = () => col.boites.filter(b => b.sur === -Infinity && b.sous === Infinity && b.x1 > E0.x0 && b.x0 < E0.x1 && b.z1 > E0.z0 && b.z0 < E0.z1); this.levees = [];
    for (const [x0, z0, x1, z1] of [...L.murs, ...L.obstacles]) col.boite(x0, z0, x1, z1).sous = L.haut;
    this.M = new THREE.Matrix4();
  }
  get dedans() { return this.c.jeu.dedans === 'cave'; }
  colline(oui) { for (const b of this.levees) b.sur = -Infinity; this.levees = oui ? this.dessus() : []; for (const b of this.levees) b.sur = this.L.haut; }
  pres(p, d) { const j = this.c.jeu.joueur.pos; return Math.hypot(j.x - p.x, j.z - p.z) < d; }
  get porteDehors() { const j = this.c.jeu; return !j.dedans && !j.auVolant && this.pres(this.L.dehors, 2.2) && Math.abs(j.joueur.pos.y - this.L.y) < 1.5; }
  get porteDedans() { return this.dedans && this.pres(this.L.porte, 1.9); }
  get presPierre() { return this.dedans && this.pres(this.L.pierre.devant, 1.5); }
  agir() {
    if (this.porteDedans) { this.passer(false); return true; }
    if (this.presPierre) { this.lu = true; this.c.hud.dire([{ qui: '', txt: TXT.phrase }]); return true; }
    if (this.dedans) return true;
    if (this.porteDehors) { this.passer(true); return true; }
    return false;
  }
  passer(entrer) {
    const c = this.c, L = this.L, j = c.jeu.joueur;
    c.ctrl.relacher();
    // (la porte du dedans est à quatre mètres de celle du dehors, dans l'épaisseur du front de taille : on y passe d'un coup,
    // derrière le fondu au noir)
    const B0 = entrer ? { ...L, dedans: L.dedans } : { ...L, dedans: { x: L.x, z: L.porte.z - 0.5 }, seuil: { x: L.x, z: L.porte.z + 0.05 } };
    c.gestes.passer(B0, entrer, {
      fondu: noir => $('fondu').classList.toggle('noir', noir),
      passe: () => {
        c.jeu.dedans = entrer ? 'cave' : false; c.regarder(entrer, 45); c.isoler(entrer); this.V.dedans.visible = entrer; this.colline(entrer);
        if (entrer) this.poser(L.x, L.porte.z, Math.PI); else this.poser(L.seuil.x, L.seuil.z, 0);
        c.cam.pret = false; c.cam.yaw = entrer ? Math.PI : 0; c.cam.hInt = null; if (!entrer) j.m.groupe.visible = true;
        for (const o of c.hud.etiquettes) if (o.bu) { o.t = 0; o.vu = false; } // (ce qu'on se disait de l'autre côté de la porte s'arrête là)
        if (entrer && !this.dit) { this.dit = true; c.hud.dire([{ qui: '', txt: TXT.entree }]); }
      },
      fin: () => {},
    });
  }
  // posé d'un coup, les pieds sur le sol de ce côté-là
  poser(x, z, h) { const j = this.c.jeu.joueur; j.pos.y = this.L.y; j.placer(x, z, h, this.L.y); j.pos.y = this.L.y; j.sync(0, 0); }
  // (essais) dedans ou dehors, sans la porte
  placer(entrer) { const c = this.c; c.jeu.dedans = entrer ? 'cave' : false; c.regarder(entrer, 45); c.isoler(entrer); this.V.dedans.visible = entrer; this.colline(entrer); if (entrer) this.poser(this.L.dedans.x, this.L.dedans.z, Math.PI); else { this.poser(this.L.dehors.x, this.L.dehors.z, 0); c.jeu.joueur.m.groupe.visible = true; } c.cam.pret = false; c.cam.hInt = null; }
  // par image, avec les étiquettes ; rend vrai si l'une d'elles est montrée
  maj(dt, t) {
    const c = this.c, L = this.L, h = c.hud, V = this.V, libre = !c.tel.ouvert && !c.gestes.actif;
    const dehors = libre && this.porteDehors, sortir = libre && this.porteDedans, lire = libre && !sortir && this.presPierre;
    h.placer(this.etq.entrer, L.x, L.y + 2.1, L.dehors.z - 1.6, dehors); h.placer(this.etq.sortir, L.x, L.y + 1.75, L.porte.z + 0.4, sortir); h.placer(this.etq.lire, L.pierre.x, L.pierre.y + 1.0, L.pierre.z + 0.1, lire);
    if (this.dedans) {
      V.porteDedans.rotation.y = -V.porteDehors.pivot.rotation.y;
      for (let i = 0; i < V.P.length; i++) { const [x, y, z] = V.P[i], s = 1 + 0.16 * Math.sin(t * 9.1 + i * 2.3) + 0.1 * Math.sin(t * 23.7 + i); this.M.makeScale(1, s, 1).setPosition(x + 0.003 * Math.sin(t * 6 + i), y + 0.02 * s, z); V.flammes.setMatrixAt(i, this.M); }
      V.flammes.instanceMatrix.needsUpdate = true;
    }
    return dehors || sortir || lire;
  }
  camera(dt) {
    const c = this.c, j = c.jeu.joueur, L = this.L, debout = c.camera.aspect < 0.8;
    // (le nez contre la pierre : le point suivi ne passe pas dans le mur ; un demi-tour d'un coup de doigt : la caméra non plus)
    const cam = c.cam, dans = (x, z, m) => { for (const b of L.murs) if (x > b[0] - m && x < b[2] + m && z > b[1] - m && z < b[3] + m) return true; return false; };
    if (cam.pret) { let k = 0; while (k++ < 6 && dans(j.pos.x + cam.ax, j.pos.z + cam.az, 0.3)) { cam.ax *= 0.5; cam.az *= 0.5; } if (dans(cam.cx, cam.cz, 0.27)) { cam.cx = j.pos.x + cam.ax; cam.cz = j.pos.z + cam.az; } }
    let d = cam.interieur(dt, j.pos.x, j.pos.z, j.h, j.v, L.murs, L.plafond, [L.embrasure], [], L.y, debout ? 0.3 : 0.05);
    { const p = c.camera.position, ex = p.x - cam.cx, ez = p.z - cam.cz; for (let t = 0; t <= 1.03; t += 0.05) if (dans(cam.cx + ex * t, cam.cz + ez * t, 0.1)) { const q = Math.max(0.05, t - 0.07); p.x = cam.cx + ex * q; p.z = cam.cz + ez * q; d = cam.dCol *= q; break; } }
    const voir = d > 0.62 || c.gestes.actif;
    if (j.m.groupe.visible !== voir) j.m.groupe.visible = voir;
  }
}

