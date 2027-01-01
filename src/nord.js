// Le nord de la ville (Teddy, 27/12/2026 : « c'est DES nouveaux quartiers raccordés à ce qui existe déjà [...] surtout tout
// doit être relié sur des routes qui sont cohérentes »). Le bourg et les Varennes, enfin reliés par une vraie rue, et deux
// quartiers (des noms inventés, aucun chiffre, aucune date) :
//
// - Les Hauts du Bourg, un faubourg de pierre le long de la rue des Hauts : du haut de la place du bourg (le parvis de la
//   mairie) elle passe entre le Bar Le Cep et la mairie, monte en serpentant et débouche sur la route de la Garenne. À
//   l'ouest, le verger clos et ses ruches, la Cour des Hauts (un corps de ferme rénové en logements autour de sa cour : la
//   longère, la grange, la charreterie), la placette de la Pompe ; à l'est, deux maisons jumelles, la longère du haut.
// - La Garenne, un quartier familial récent, au nord-est du Clos des Varennes : la rue des Merisiers part de la raquette du
//   Clos (qui n'est plus une impasse) et revient sur la route de la Garenne. Une maison de bois, trois maisons en bande, deux
//   maisons jumelées, un pavillon, une petite résidence de deux étages à balcons, le potager partagé, le pré commun et ses
//   jeux, la sente du pré. Le terrain y est mis à plat (relief.js : GARENNE_N).
//
// construireNord(K) (monde.js, juste après le quartier du Stade) : son propre tirage au sort (celui du monde ne bouge pas),
// ses maillages (par quartier : le décor qui porte son ombre, les détails et les sols de près, une silhouette de loin :
// lod.js), ses collisions posées une fois les herbes semées, ce qu'on renverse (mobilier.js, rang 10), la mini-carte, ses
// rues dans le réseau, ses voitures garées (main.js), ses flaques de lumière (monde.js), ses fenêtres et ses habitants
// (habitants.js : quartiers), ses vélos (monde.js, garerVelos), ses repères (lieux.reperes : l'appli GPS).
import { blanchir } from './blancs.js';
import * as THREE from 'three';
import { facades, B, C, S, toit, teinter, fusion, deplacer, tournerY, indexer, T, MAT, lignesFil } from './modeles.js';
import { Atelier } from './engins.js';
import { dalle, SOLS_N, TRACE_G } from './relief.js';
import { hasard, ferie, vacances } from './outils.js';
import { lod, QUARTIER } from './lod.js';
import { renversable, lier } from './mobilier.js';
import { logis, plaque4 } from './hameaux.js';

const TUF = '#ebe0c6', PIERRE = '#e3dac6', APPUI = '#d9cdb2', TAILLE = '#efe6d3';
const MOELLONS = ['#cdbf9f', '#c7b593', '#d3c4a3'], ENDUITS = ['#e6d4b0', '#ead9bb', '#dfcaa4', '#e9d2a8'], NEUFS = ['#efe7d6', '#ece2cc', '#f1ebdf'];
const ARD = ['#5d626e', '#686d78', '#62666f'], VITRE = '#2f3c4f', LAMPE = '#ffe1a0';
const ENR = '#4f5158', LIGNE = '#ece6d4', GRAV = '#cfc1a0', GRAV2 = '#c9b993', PAVE = '#cdb998', TROTT = '#b4b0a7', BORD = '#d9cdb2', TERRE = '#7a5c3f';
const BOIS = '#6b4a30', BOIS2 = '#5b3a2a', BOIS3 = '#8d7c66', BOIS_CLAIR = '#a97b4f', FER = '#25262a', ANTH = '#3b3f46', PVC = '#f4f2ec', NOIR = '#2d2d33';
const HAIE = '#4a6340', HAIE2 = '#566f3f', LAURIER = '#4c6a3c', BUIS = '#4d6a34';
export const NOMS = { hauts: 'Les Hauts du Bourg', garenne: 'Les Merisiers', rueH: 'Rue des Hauts', rueM: 'Rue des Merisiers', cour: 'La Cour des Hauts', pompe: 'Placette de la Pompe', verger: 'Le verger des Hauts', residence: 'Résidence des Merisiers', pre: 'Le pré de la Garenne', potager: 'Le potager partagé', sente: 'Sente du Pré' };
// les axes des deux rues ([x, z]), arrondis (coins : chaque coin coupé au quart, deux fois) ; lus aussi par le banc
// (lieux.nord.plan)
const coins = (P, n = 2) => { for (; n--;) { const o = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const [a, b] = [P[i], P[i + 1]]; if (i) o.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25]); if (i < P.length - 2) o.push([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } o.push(P[P.length - 1]); P = o; } return P; };
const arc = (cx, cz, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, k) => { const a = a0 + (a1 - a0) * k / n; return [cx + r * Math.cos(a), cz + r * Math.sin(a)]; });
export const HAUTS = { demi: 2.8, tr: 1.4, axe: coins([[87.2, -78.3], [83.6, -80.4], [81.2, -85], [81.2, -91], [83.6, -101.5], [86.6, -111.5], [88, -117], [88, -122]]) };
export const MERISIERS = { demi: 2.6, tr: 1.5, axe: [...coins([[70, -166.8], [70.2, -170.6], [73.2, -175.2], [79, -176.4], [93, -176.4], [103.4, -170.3], [108, -170.3]]), ...arc(115, -158.3, 12, -Math.PI / 2, 0, 10), ...coins([[127, -152], [127, -141], [124, -132.6], [124, -127.8]])] };

/* ---------------------------------------------------------------- les panneaux (l'atlas des enseignes, monde.js) */
const LIEU_DIT = nom => (c, W, H) => {
  c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, W, H); c.strokeStyle = '#1d1d1d'; c.lineWidth = H * 0.07; c.strokeRect(H * 0.07, H * 0.07, W - H * 0.14, H - H * 0.14);
  c.fillStyle = '#1d1d1d'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${H * (nom.length > 18 ? 0.27 : 0.36)}px Arial, sans-serif`; c.fillText(nom, W / 2, H * 0.53);
};
const PLAQUE = (l1, l2) => (c, W, H) => {
  c.fillStyle = '#1f4e8c'; c.fillRect(0, 0, W, H); c.strokeStyle = '#f4f1ea'; c.lineWidth = 5; c.strokeRect(7, 7, W - 14, H - 14);
  c.fillStyle = '#f4f1ea'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = 'bold 19px Arial, sans-serif'; c.fillText(l1, W / 2, H * 0.33); c.font = 'bold 25px Arial, sans-serif'; c.fillText(l2, W / 2, H * 0.66);
};
const ENSEIGNE = (nom, c0) => (c, W, H) => { c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, W, H); c.fillStyle = c0; c.fillRect(0, H * 0.82, W, H * 0.18); c.fillStyle = '#3b3f46'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${H * (nom.length > 18 ? 0.27 : 0.36)}px Arial, sans-serif`; c.fillText(nom, W / 2, H * 0.42); };
const CEDEZ = (c, W, H) => { c.clearRect(0, 0, W, H); const t = (m, f) => { c.beginPath(); c.moveTo(m, m * 0.7); c.lineTo(W - m, m * 0.7); c.lineTo(W / 2, H - m * 1.2); c.closePath(); c.fillStyle = f; c.fill(); }; t(3, '#c8202a'); t(17, '#ffffff'); };

export function* construireNord(K) {
  const { scene, contact, atlas, plan, col, plusTard, porteurs, porteur, planter, ORDRE, sansHerbe: SANS_HERBE } = K;
  const rr = hasard(271226); // (son propre tirage au sort : rien ne bouge ailleurs)
  const boites = [], garees = [], flaques = [], reperes = [];
  const lieux = { hauts: {}, garenne: {}, vie: {}, maisons: [], garees, flaques, noms: NOMS, mobilier: [], fenetres: [], velos: [], reperes, plan: { HAUTS, MERISIERS } }, reseau = [];
  const ANG_F = { S: 0, N: Math.PI, E: Math.PI / 2, O: -Math.PI / 2 };
  const quartier = nom => ({ nom, G: [], D: [], S: [], LO: [], F: [], poteaux: [] });
  let H = null, IQ = 0;
  const neuf10 = it => { it.rang = 10; lieux.mobilier.push(it); return it; }; // (au bout du registre : mobilier.js, Mobilier)
  const repere = (id, nom, genre, x, z) => reperes.push({ id, nom, genre, x, z });
  // une boîte de collision [x0, z0, x1, z1, haut (elle compte pour la caméra), h (on l'enjambe : saut.js)] ; it : un meuble
  // qu'on renverse (sa boîte lui revient quand elle est posée)
  const boite = (x0, z0, x1, z1, haut = false, h = 0, it = null) => { const q = [Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1), haut, h]; if (it) it.differee(q); boites.push(q); return q; };
  const sansHerbe = (x0, z0, x1, z1, m = 0.3) => SANS_HERBE.push([Math.min(x0, x1) - m, Math.min(z0, z1) - m, Math.max(x0, x1) + m, Math.max(z0, z1) + m]);
  const feuillage = (g, c) => teinter(g, c, T.feuillage);
  const bois = (g, c) => teinter(g, c, T.bois);
  // un sol à plat (son dessus à dy : relief.js, dalle ; les pieds et les roues s'y posent) ; nature : pour natureSol
  const sole = (x0, z0, x1, z1, c, dy = 0.04, ty, nature) => {
    const g = B(x1 - x0, 0.06, z1 - z0, c, (x0 + x1) / 2, dy - 0.03, (z0 + z1) / 2); H.S.push(ty === undefined ? g : teinter(g, c, ty));
    dalle([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], dy); sansHerbe(x0, z0, x1, z1, 0.15); if (nature) SOLS_N.push([[x0, z0, x1, z0, x1, z1, x0, z1], nature]);
  };
  const bordure = (x0, z0, x1, z1) => { H.S.push(B(Math.abs(x1 - x0) + 0.14, 0.15, Math.abs(z1 - z0) + 0.14, BORD, (x0 + x1) / 2, 0.055, (z0 + z1) / 2)); };
  // une bande le long d'une ligne : axe [[x, z], ...] (décalée en onglet dans les coudes), w compté à gauche de qui la suit
  const ligne = P => {
    const S0 = [0], N0 = [];
    for (let i = 1; i < P.length; i++) S0.push(S0[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    for (let i = 0; i < P.length; i++) {
      const a = P[Math.max(0, i - 1)], b = P[i], c = P[Math.min(P.length - 1, i + 1)], d = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
      const u = i ? d(a, b) : d(b, c), v = i < P.length - 1 ? d(b, c) : u, n = [u[1] + v[1], -u[0] - v[0]], l = Math.hypot(...n), k = 1 / Math.max(0.5, l / 2); N0.push([n[0] / l * k, n[1] / l * k]);
    }
    const lg = S0[S0.length - 1], seg = s => { let i = 0; while (i < P.length - 2 && S0[i + 1] <= s) i++; return i; };
    const pt = (s, w = 0) => { const i = seg(s), t = (s - S0[i]) / (S0[i + 1] - S0[i]), x = P[i][0] + N0[i][0] * w, z = P[i][1] + N0[i][1] * w; return [x + (P[i + 1][0] + N0[i + 1][0] * w - x) * t, z + (P[i + 1][1] + N0[i + 1][1] * w - z) * t]; };
    const s = (x, z) => { let m = 1e9, r = 0; for (let k = 0; k <= lg * 10; k++) { const p = pt(Math.min(lg, k / 10)), e = Math.hypot(p[0] - x, p[1] - z); if (e < m) { m = e; r = Math.min(lg, k / 10); } } return r; };
    const coupes = (s0, s1) => [s0, ...S0.filter(q => q > s0 + 0.01 && q < s1 - 0.01), s1];
    return { P, lg, pt, s, coupes, S0 };
  };
  const quad4 = (at, Q, y, c, ty, nature) => { at.quad(...Q.map(([x, z]) => [x, y, z]), c, ty, [0, 1, 0]); dalle(Q, y); const xs = Q.map(q => q[0]), zs = Q.map(q => q[1]); sansHerbe(Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs), 0.2); if (nature) SOLS_N.push([Q.flat(), nature]); };
  const bande = (L, s0, s1, w0, w1, c, ty, dy, nature) => { const at = new Atelier(), K0 = L.coupes(s0, s1); for (let i = 0; i < K0.length - 1; i++) quad4(at, [L.pt(K0[i], w0), L.pt(K0[i + 1], w0), L.pt(K0[i + 1], w1), L.pt(K0[i], w1)], dy, c, ty, nature); const G = at.geos(); if (nature === 'asphalte') H.LO.push(...G.map(g => g.clone())); H.S.push(...G); }; // (la chaussée reste dans la silhouette de loin)
  // un trottoir (cote : 1 à gauche, -1 à droite) de s0 à s1 : ses pavés, sa bordure de pierre
  const trottoir = (L, cote, s0, s1, demi, larg) => {
    bande(L, s0, s1, cote * (demi + 0.1), cote * (demi + larg), TROTT, undefined, 0.12, 'paves');
    const at = new Atelier(), K0 = L.coupes(s0, s1), y0 = 0.02, y1 = 0.135;
    const mur = (p, q, ya, yb, n, c) => at.quad([p[0], ya, p[1]], [q[0], ya, q[1]], [q[0], yb, q[1]], [p[0], yb, p[1]], c, c === BORD ? T.pierre : T.paves, n);
    for (let i = 0; i < K0.length - 1; i++) {
      const [a, b] = [K0[i], K0[i + 1]], A = L.pt(a, cote * (demi - 0.06)), Bq = L.pt(b, cote * (demi - 0.06)), A2 = L.pt(a, cote * (demi + 0.12)), B2 = L.pt(b, cote * (demi + 0.12)), A3 = L.pt(a, cote * (demi + larg)), B3 = L.pt(b, cote * (demi + larg)), n = [A[0] - A2[0], 0, A[1] - A2[1]];
      at.quad([A[0], y1, A[1]], [Bq[0], y1, Bq[1]], [B2[0], y1, B2[1]], [A2[0], y1, A2[1]], BORD, T.pierre, [0, 1, 0]);
      mur(A, Bq, y0, y1, n, BORD); mur(A3, B3, -0.05, 0.12, [-n[0], 0, -n[2]], TROTT);
    }
    for (const [s, d] of [[s0, -1], [s1, 1]]) { const p = L.pt(s, cote * (demi - 0.06)), q = L.pt(s, cote * (demi + larg)), r = L.pt(Math.min(L.lg, Math.max(0, s + d * 0.1)), cote * demi), t = L.pt(Math.min(L.lg, Math.max(0, s - d * 0.1)), cote * demi); mur(p, q, 0, 0.12, [r[0] - t[0], 0, r[1] - t[1]], TROTT); }
    H.S.push(...at.geos());
  };
  // de la peinture en travers : un passage piéton (des bandes dans le sens de la rue), un cédez-le-passage (des tirets)
  const passage = (L, s, demi, long = 2.6) => { const at = new Atelier(), n = Math.floor((2 * demi - 0.5) / 0.95), m = (2 * demi - (n * 0.95 - 0.45)) / 2; for (let k = 0; k < n; k++) { const w = -demi + m + k * 0.95, Q = [L.pt(s, w), L.pt(s + long, w), L.pt(s + long, w + 0.5), L.pt(s, w + 0.5)]; at.quad(...Q.map(([x, z]) => [x, 0.047, z]), LIGNE, T.peinture, [0, 1, 0]); } H.S.push(...at.geos()); };
  const cedez = (L, s, demi) => { const at = new Atelier(); for (let w = -demi + 0.25; w < demi - 0.4; w += 0.86) at.quad(...[L.pt(s, w), L.pt(s + 0.3, w), L.pt(s + 0.3, w + 0.5), L.pt(s, w + 0.5)].map(([x, z]) => [x, 0.047, z]), LIGNE, T.peinture, [0, 1, 0]); H.S.push(...at.geos()); };
  // la bouche d'une rue nord-sud (l'axe x) sur la route de la Garenne : ses deux arrondis, la ligne de rive recouverte
  // (z0 : le bord de la route ; d : le sens de la rue, 1 vers le sud, -1 vers le nord)
  const bouche = (x, demi, z0, d, ra) => {
    const at = new Atelier(), y = 0.04, zB = z0 - d * 0.42;
    quad4(at, [[x - demi, z0 + d * 0.3], [x + demi, z0 + d * 0.3], [x + demi, zB], [x - demi, zB]], y, ENR, T.enrobe, 'asphalte');
    for (const s of [-1, 1]) {
      const xc = x + s * (demi + ra), zc = z0 + d * ra, P0 = [x + s * demi, y, z0], A = Array.from({ length: 7 }, (_, k) => { const a = k / 6 * Math.PI / 2; return [xc - s * ra * Math.cos(a), y, zc - d * ra * Math.sin(a)]; });
      for (let k = 0; k < 6; k++) { at.tri(P0, A[k], A[k + 1], ENR, T.enrobe, [0, 1, 0]); const l = Math.hypot(A[k + 1][0] - A[k][0], A[k + 1][2] - A[k][2]); H.S.push(B(l + 0.03, 0.15, 0.16, BORD, (A[k][0] + A[k + 1][0]) / 2, 0.055, (A[k][2] + A[k + 1][2]) / 2, -Math.atan2(A[k + 1][2] - A[k][2], A[k + 1][0] - A[k][0]))); }
      dalle([[x + s * demi, z0 + d * ra], [x + s * (demi + ra * 0.3), z0 + d * ra * 0.4], [x + s * (demi + ra), z0], [x + s * demi, z0]], y);
      quad4(at, [[x + s * demi, z0], [x + s * (demi + ra), z0], [x + s * (demi + ra), zB], [x + s * demi, zB]], y, ENR, T.enrobe, 'asphalte');
      sansHerbe(x + s * demi, z0, x + s * (demi + ra), z0 + d * ra, 0.2);
    }
    H.S.push(...at.geos());
  };
  // le sol pavé (ou de gravier) entre le trottoir et une ligne x = xf (des façades à l'alignement d'une rue qui tourne)
  const comble = (L, cote, s0, s1, w, xf, c = TROTT, ty, dy = 0.115, nature = 'paves') => { const at = new Atelier(), K0 = L.coupes(s0, s1); for (let i = 0; i < K0.length - 1; i++) { const A = L.pt(K0[i], cote * w), Bq = L.pt(K0[i + 1], cote * w); quad4(at, [A, Bq, [xf, Bq[1]], [xf, A[1]]], dy, c, ty, nature); } H.S.push(...at.geos()); };
  // une couronne de Noël sur une porte (du houx, un nœud rouge) : dans les détails
  const couronne = (x, y, z, rot) => { const g = []; for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; g.push(feuillage(S(0.07, k % 2 ? '#2f5d3a' : '#3d6b3a', Math.cos(a) * 0.19, Math.sin(a) * 0.19, 0, 1, 1, 0.7), '#2f5d3a')); } g.push(B(0.16, 0.09, 0.05, '#b8202a', 0, -0.2, 0.03), S(0.03, '#b8202a', 0.12, 0.12, 0.05), S(0.03, '#b8202a', -0.15, -0.02, 0.05)); for (const q of g) { if (rot) tournerY(q, rot); deplacer(q, x, y, z); H.D.push(q); } };
  // un logis posé dans le monde : (x, z) son centre, rot (0 : la façade vers +z, le sud), y son rez-de-chaussée ; sa boîte
  // (elle compte pour la caméra), son ombre de contact, la mini-carte, ses fenêtres éteintes (habitants.js)
  const poserLogis = (o, x, z, rot, y, id) => {
    o = blanchir(o, x, z, id); // (les maisons blanches : blancs.js)
    const m = logis(o, rr), t = Math.abs(Math.sin(rot)) > 0.5, ex = (t ? o.d : o.w) / 2, ez = (t ? o.w : o.d) / 2;
    for (const [src, dst] of [[m.G, H.G], [m.D, H.D], [m.LO, H.LO]]) for (const g of src) { if (rot) tournerY(g, rot); deplacer(g, x, y, z); dst.push(g); }
    boite(x - ex, z - ez, x + ex, z + ez, true);
    contact.jupe(x - ex, z - ez, x + ex, z + ez, 0.9, 0.42, y + 0.06);
    plan.push({ t: 'b', x0: x - ex, z0: z - ez, x1: x + ex, z1: z + ez });
    sansHerbe(x - ex, z - ez, x + ex, z + ez, 0.4);
    const q = { id, x, z, y, rot, w: o.w, d: o.d, h: o.h, x0: x - ex, z0: z - ez, x1: x + ex, z1: z + ez, faite: y + m.faite, quartier: IQ, feu: !!(o.chem && o.chem.length) };
    if (id) lieux.maisons.push(q);
    const co = Math.cos(rot), si = Math.sin(rot);
    for (const [f, u, yy, e, l, hf] of m.F) {
      const a = ANG_F[f], lx = u * Math.cos(a) + e * Math.sin(a) + (f === 'E' ? o.w / 2 : f === 'O' ? -o.w / 2 : 0), lz = e * Math.cos(a) - u * Math.sin(a) + (f === 'S' ? o.d / 2 : f === 'N' ? -o.d / 2 : 0);
      lieux.fenetres.push([x + lx * co + lz * si, y + yy, z + lz * co - lx * si, a + rot, l, hf, IQ, lieux.maisons.length]);
    }
    // (la porte de la façade : son seuil dans le monde ; une couronne de Noël sur certaines)
    const p = (o.ouv || []).find(v => v.t === 'p' && v.f === 'S');
    if (p) { q.porte = [x + p.u * co + (o.d / 2) * si, z + (o.d / 2) * co - p.u * si]; if (o.couronne) couronne(x + p.u * co + (o.d / 2 + 0.17) * si, y + 1.72, z + (o.d / 2 + 0.17) * co - p.u * si, rot); }
    return q;
  };
  // la boîte aux lettres sur son poteau, sa porte vers rot ; la poubelle à roulettes (jaune : le bac de tri) ; renversables
  const boiteAuxLettres = (bx, bz, rot, cb, y) => {
    const vx = Math.sin(rot), vz = Math.cos(rot), it = neuf10(renversable('boite', bx, bz));
    H.G.push(...it.geos(B(0.08, 1.05, 0.08, '#4a3324', bx, y + 0.52, bz), B(0.42, 0.3, 0.27, cb, bx - vx * 0.015, y + 1.15, bz - vz * 0.015, rot)),
      ...it.abattant(bx + vx * 0.15, y + 1.0, bz + vz * 0.15, vz, -vx, 1.75, B(0.42, 0.3, 0.03, cb, bx + vx * 0.135, y + 1.15, bz + vz * 0.135, rot), B(0.3, 0.025, 0.015, '#d9cdb2', bx + vx * 0.155, y + 1.2, bz + vz * 0.155, rot)));
    boite(bx - 0.2, bz - 0.2, bx + 0.2, bz + 0.2, false, 0, it);
    return it;
  };
  const poubelle = (x, z, rot, jaune, y, gris = false) => {
    const vx = Math.sin(rot), vz = Math.cos(rot), P = (lx, lz) => [x + lx * vz + lz * vx, z + lz * vz - lx * vx], it = neuf10(renversable('poubelle', x, z));
    const cuve = gris ? '#55595f' : '#3d5a4a', cou = jaune ? '#d6a92a' : gris ? '#3f4348' : '#2f4a3c', [hx, hz] = P(0, -0.36), [ax, az] = P(-0.28, -0.27), [bx, bz] = P(0.28, -0.27), [cx, cz] = P(0, -0.37);
    H.G.push(...it.geos(B(0.58, 0.95, 0.68, cuve, x, y + 0.48, z, rot), B(0.48, 0.04, 0.04, cou, hx, y + 0.9, hz, rot), C(0.09, 0.09, 0.05, 8, '#1d1d1d', ax, y + 0.09, az, 'x', rot), C(0.09, 0.09, 0.05, 8, '#1d1d1d', bx, y + 0.09, bz, 'x', rot)),
      ...it.abattant(cx, y + 0.95, cz, -vz, vx, 1.9, B(0.62, 0.06, 0.74, cou, x, y + 0.98, z, rot)));
    const ex = Math.abs(vx) > 0.5 ? 0.7 : 0.6, ez = Math.abs(vx) > 0.5 ? 0.6 : 0.7;
    boite(x - ex / 2, z - ez / 2, x + ex / 2, z + ez / 2, false, 0, it);
    const a0 = contact.a.length; contact.tache(x, z, ex, ez * 0.93, 0.3, y + 0.07); it.tache(a0, contact.a.length);
    return it;
  };
  const corbeille = (x, z, y = 0) => { const it = neuf10(renversable('corbeille', x, z)); H.G.push(...it.geos(C(0.24, 0.22, 0.75, 10, '#2f5d3a', x, y + 0.45, z), C(0.02, 0.02, 0.1, 4, ANTH, x, y + 0.04, z), C(0.25, 0.25, 0.05, 10, '#24482f', x, y + 0.85, z))); boite(x - 0.25, z - 0.25, x + 0.25, z + 0.25, false, 0, it); };
  // un poteau de panneau (renversable) : ses faces de l'atlas (posées juste avant), ses morceaux
  const panneau = (x, z, faces, ...geos) => { const it = neuf10(renversable('panneau', x, z)); for (const f of faces) it.face(f); H.G.push(...it.geos(...geos)); boite(x - 0.12, z - 0.12, x + 0.12, z + 0.12, false, 0, it); sansHerbe(x - 0.15, z - 0.15, x + 0.15, z + 0.15, 0.05); return it; };
  // le lampadaire des rues neuves (mât anthracite, tête plate, le bras vers (dx, dz)) ; le réverbère de la place (fonte
  // noire, une lanterne) ; leur flaque de lumière, la nuit
  const lampadaire = (x, z, dx, dz, y = 0) => {
    const it = neuf10(renversable('lampadaire', x, z)), h = 5.6, ex = x + dx * 1.1, ez = z + dz * 1.1;
    H.G.push(...it.geos(C(0.065, 0.1, h, 8, ANTH, x, y + h / 2, z), C(0.15, 0.17, 0.5, 8, ANTH, x, y + 0.25, z), B(Math.abs(dx) * 1.1 + 0.07, 0.07, Math.abs(dz) * 1.1 + 0.07, ANTH, (x + ex) / 2, y + h - 0.05, (z + ez) / 2), B(dx ? 0.62 : 0.3, 0.13, dz ? 0.62 : 0.3, ANTH, ex, y + h - 0.08, ez), teinter(B(dx ? 0.5 : 0.22, 0.04, dz ? 0.5 : 0.22, LAMPE, ex, y + h - 0.16, ez), LAMPE, T.lampe)));
    boite(x - 0.15, z - 0.15, x + 0.15, z + 0.15, false, 0, it); flaques.push([ex + dx * 0.4, ez + dz * 0.4, 5.5, [it]]); sansHerbe(x - 0.2, z - 0.2, x + 0.2, z + 0.2, 0);
    return it;
  };
  const reverbere = (x, z, dx, dz, y = 0) => {
    const it = neuf10(renversable('reverbere', x, z));
    H.G.push(...it.geos(C(0.07, 0.1, 4.6, 6, NOIR, x, y + 2.3, z), C(0.14, 0.18, 0.6, 6, NOIR, x, y + 0.3, z), B(dx ? 1.1 : 0.12, 0.08, dx ? 0.12 : 1.1, NOIR, x + dx * 0.5, y + 4.6, z + dz * 0.5), teinter(B(0.34, 0.22, 0.34, LAMPE, x + dx, y + 4.45, z + dz), LAMPE, T.lampe), B(0.44, 0.06, 0.44, NOIR, x + dx, y + 4.59, z + dz)));
    boite(x - 0.15, z - 0.15, x + 0.15, z + 0.15, false, 0, it); flaques.push([x + dx * 1.2, z + dz * 1.2, 5.0, [it]]);
    return it;
  };
  // un arbre (nu en décembre : arbres.js), son tronc qui arrête ; sur la mini-carte
  const arbre = (espece, x, z, h, r) => { planter(espece, x, 0, z, h, { R: r }); boite(x - 0.3, z - 0.3, x + 0.3, z + 0.3); plan.push({ t: 'a', x, z, r: r * 0.8 }); };
  // un fil tendu de a à b ([x, y, z]), sa flèche ; rend sa plage dans H.F
  const fil = (a, b, fl, n = 8) => { const F = H.F, i0 = F.length / 3; for (let k = 0; k < n; k++) { const t0 = k / n, t1 = (k + 1) / n, y = t => a[1] + (b[1] - a[1]) * t - fl * 4 * t * (1 - t); F.push(a[0] + (b[0] - a[0]) * t0, y(t0), a[2] + (b[2] - a[2]) * t0, a[0] + (b[0] - a[0]) * t1, y(t1), a[2] + (b[2] - a[2]) * t1); } return { m: null, i0, n: 2 * n, bas: 0 }; };
  // un banc (assise de bois sur deux pieds de pierre, son dossier du côté opposé à cap) ; sa boîte
  const banc = (x, z, cap, dossier = true) => {
    const g = [B(1.7, 0.06, 0.46, BOIS_CLAIR, 0, 0.46, 0), B(0.14, 0.43, 0.42, '#8f8a80', -0.65, 0.215, 0), B(0.14, 0.43, 0.42, '#8f8a80', 0.65, 0.215, 0)];
    if (dossier) g.push(B(1.7, 0.36, 0.05, BOIS_CLAIR, 0, 0.78, -0.22), B(0.06, 0.5, 0.06, ANTH, -0.65, 0.7, -0.24), B(0.06, 0.5, 0.06, ANTH, 0.65, 0.7, -0.24));
    for (const q of g) { if (cap) tournerY(q, cap); deplacer(q, x, 0, z); H.G.push(q); }
    const t = Math.abs(Math.sin(cap)) > 0.5; boite(x - (t ? 0.28 : 0.86), z - (t ? 0.86 : 0.28), x + (t ? 0.28 : 0.86), z + (t ? 0.86 : 0.28)); sansHerbe(x - 0.9, z - 0.9, x + 0.9, z + 0.9, 0);
  };
  const rangee = (f, w, n, y, porte = -1, t = 'f') => Array.from({ length: n }, (_, i) => ({ f, u: -w / 2 + (i + 0.5) * w / n, y, t: i === porte ? 'p' : t }));
  const COUL_BOITES = ['#2f5d50', '#8e2a3b', '#2f4a6b', '#3b3f46', '#6b4a30', '#c9c2b0', '#e9ecef'];
  const pioche = l => l[Math.floor(rr() * l.length)];

  /* -- le repère d'un terrain : son coin (ox, oz) sur la ligne de sa clôture de devant, rot (le cap de la façade : 0 vers
     le sud) ; u le long de la rue (vers la droite quand on regarde la maison depuis la rue... à sa gauche : le +x de la
     maison), v depuis la clôture vers le fond. */
  const lot = (ox, oz, rot, larg, P) => {
    const cu = Math.cos(rot), su = Math.sin(rot);
    const W = (u, v) => [ox + u * cu - v * su, oz - u * su - v * cu];
    const R4 = (u0, u1, v0, v1) => { const [xa, za] = W(u0, v0), [xb, zb] = W(u1, v1); return [Math.min(xa, xb), Math.min(za, zb), Math.max(xa, xb), Math.max(za, zb)]; };
    const bte = (u0, u1, v0, v1, haut = false, h = 0) => boite(...R4(u0, u1, v0, v1), haut, h);
    const bloc = (u0, u1, v0, v1, y0, y1, c, dest = H.G, ty) => { const [xa, za, xb, zb] = R4(u0, u1, v0, v1), g = B(xb - xa, y1 - y0, zb - za, c, (xa + xb) / 2, (y0 + y1) / 2, (za + zb) / 2); dest.push(ty === undefined ? g : teinter(g, c, ty)); return g; };
    const sol2 = (u0, u1, v0, v1, c, dy, ty, nature) => sole(...R4(u0, u1, v0, v1), c, dy, ty, nature);
    // une haie taillée ; un mur (de pierre ou d'enduit) et son chaperon : bas, on l'enjambe (saut.js) ; une grille de fer
    // sur un mur bahut ; des lames sur un muret
    const haie = (u0, u1, v0, v1, h = 1.6, c = HAIE) => { const [xa, za, xb, zb] = R4(u0, u1, v0, v1), r = 0.11; bloc(u0, u1, v0, v1, 0, h - 0.22, c, H.G, T.feuillage); H.G.push(feuillage(B(xb - xa - 2 * r, 0.22, zb - za - 2 * r, c, (xa + xb) / 2, h - 0.11, (za + zb) / 2), c)); H.LO.push(B(xb - xa, h, zb - za, c, (xa + xb) / 2, h / 2, (za + zb) / 2)); bte(u0, u1, v0, v1); plan.push({ t: 'r', x0: xa, z0: za, x1: xb, z1: zb, c: '#5f7a45' }); sansHerbe(xa, za, xb, zb, 0.1); };
    const mur = (u0, u1, v0, v1, h, c, chap = APPUI) => { const [xa, za, xb, zb] = R4(u0, u1, v0, v1); bloc(u0, u1, v0, v1, -0.1, h, c); H.G.push(B(xb - xa + 0.08, 0.08, zb - za + 0.08, chap, (xa + xb) / 2, h + 0.04, (za + zb) / 2)); if (h > 1.2) H.LO.push(B(xb - xa, h, zb - za, c, (xa + xb) / 2, h / 2, (za + zb) / 2)); bte(u0, u1, v0, v1, false, h <= 1.0 ? h + 0.08 : 0); sansHerbe(xa, za, xb, zb, 0.1); contact.jupe(xa, za, xb, zb, 0.5, 0.3); if (h > 1.2) plan.push({ t: 'b', x0: xa, z0: za, x1: xb, z1: zb }); };
    const grille = (u0, u1, v0, v1, c = FER) => { mur(u0, u1, v0, v1, 0.5, TUF); const long = Math.abs(u1 - u0) > Math.abs(v1 - v0), n = Math.max(2, Math.round((long ? Math.abs(u1 - u0) : Math.abs(v1 - v0)) / 0.14)); for (const yy of [0.66, 1.42]) bloc(long ? u0 : (u0 + u1) / 2 - 0.02, long ? u1 : (u0 + u1) / 2 + 0.02, long ? (v0 + v1) / 2 - 0.02 : v0, long ? (v0 + v1) / 2 + 0.02 : v1, yy, yy + 0.04, c); for (let k = 0; k <= n; k++) { const t = k / n, [x, z] = W(long ? u0 + (u1 - u0) * t : (u0 + u1) / 2, long ? (v0 + v1) / 2 : v0 + (v1 - v0) * t); H.D.push(B(0.022, 0.98, 0.022, c, x, 1.07, z), C(0, 0.028, 0.1, 4, c, x, 1.61, z, 'y', Math.PI / 4)); } boites[boites.length - 1][5] = 0; };
    const lames = (u0, u1, v0, v1, h, c, y0 = 0) => { const clair = c === '#dfe1e0'; bloc(u0, u1, v0, v1, y0 + 0.04, y0 + h, c, H.G, c === ANTH || clair ? T.lisse : T.bois); const n = Math.max(1, Math.round(Math.max(Math.abs(u1 - u0), Math.abs(v1 - v0)) / 1.9)); for (let k = 0; k <= n; k++) { const t = k / n, [x, z] = W(u0 + (u1 - u0) * t, (v0 + v1) / 2); H.G.push(B(0.09, y0 + h + 0.08, 0.09, clair ? '#c9ccd1' : ANTH, x, (y0 + h + 0.08) / 2, z)); } };
    return { rot, W, R4, bte, bloc, sol2, haie, mur, grille, lames, larg, P, vie: {} };
  };
  // la clôture d'un tronçon (u0..u1, v0..v1) selon son style : { g: 'mur' | 'grille' | 'haie' | 'lames', h, c }
  const cloture = (Lt, st, u0, u1, v0, v1) => {
    if (Math.abs(u1 - u0) < 0.15 || Math.abs(v1 - v0) < 0.15) return;
    if (st.g === 'haie') Lt.haie(u0, u1, v0, v1, st.h || 1.5, st.c || HAIE);
    else if (st.g === 'grille') Lt.grille(u0, u1, v0, v1, st.cg || FER);
    else if (st.g === 'lames') { Lt.mur(u0, u1, v0, v1, 0.6, st.c, '#cfc3a8'); Lt.lames(u0, u1, (v0 + v1) / 2 - 0.03, (v0 + v1) / 2 + 0.03, 0.85, st.cl || ANTH, 0.6); boites[boites.length - 1][5] = 0; }
    else Lt.mur(u0, u1, v0, v1, st.h, st.c, st.chap);
  };
  /* -- un terrain et sa maison. o : pos [ox, oz], rot, larg, P ; F (le recul de la façade) ; maison (logis), uc (le
     milieu de sa façade) ; id ; clot (le style du devant), cour : [u0, u1, v1] (la cour ou la place ouverte sur la rue,
     jusqu'à v1 ; g : son sol) ; cotes : { g, d, f } (les styles des côtés gauche (u = 0), droit, du fond ; null : celui
     du voisin) ; bal : u de la boîte aux lettres ; jaune : un bac de tri ; garee : une voiture dans la cour (sa couleur) ;
     plus(Lt, m) : ce qu'il y a de plus au jardin. Rend le terrain (sa vie : habitants.js). */
  const terrain = o => {
    const Lt = lot(o.pos[0], o.pos[1], o.rot, o.larg, o.P), { W } = Lt, st = o.clot, e = st.g === 'haie' ? 0.7 : 0.3, F = o.F, M = o.maison;
    const m = poserLogis(M, ...W(o.uc, F + M.d / 2), o.rot, 0, o.id);
    for (const a of o.annexes || []) poserLogis(a.maison, ...W(a.uc, (a.F ?? F) + a.maison.d / 2), o.rot, 0, a.id || null);
    const p = (M.ouv || []).find(v => v.t === 'p' && v.f === 'S'), up = o.uc + (p ? p.u : 0), [c0, c1, cv] = o.cour;
    // le devant : la clôture, ouverte devant la cour et au portillon ; ses piliers
    const trous = [[c0, c1], [up - 0.6, up + 0.6]].sort((a, b) => a[0] - b[0]);
    let a = 0.05; for (const [t0, t1] of trous) { if (t0 - a > 0.15) cloture(Lt, st, a, t0, 0, e); a = Math.max(a, t1); } if (o.larg - 0.05 - a > 0.15) cloture(Lt, st, a, o.larg - 0.05, 0, e);
    const cp = st.cp || (st.g === 'haie' || st.g === 'lames' ? NEUFS[0] : TUF), hp = st.g === 'grille' ? 1.75 : Math.max(1.25, (st.h || 0.8) + 0.45);
    for (const u of [up - 0.6, up + 0.6, ...(st.piliers === false ? [] : [c0, c1])]) { const [x, z] = W(u, e / 2); H.G.push(B(0.36, hp, 0.36, cp, x, hp / 2, z), B(0.46, 0.07, 0.46, APPUI, x, hp + 0.035, z)); if (st.g !== 'haie' && st.g !== 'lames') H.G.push(C(0, 0.3, 0.16, 4, APPUI, x, hp + 0.15, z, 'y', Math.PI / 4)); boite(x - 0.2, z - 0.2, x + 0.2, z + 0.2); }
    // le portillon (fermé : il arrête) : des planches, ou des barreaux de fer
    { const [x, z] = W(up, e / 2), t = Math.abs(Math.sin(o.rot)) > 0.5, hg = Math.min(hp - 0.2, 1.2), cg = st.cgp || (st.pg === 'fer' ? FER : '#5d7d8f');
      if (st.pg === 'fer') { for (const yy of [0.14, hg]) H.G.push(B(t ? 0.04 : 0.86, 0.05, t ? 0.86 : 0.04, cg, x, yy, z)); for (let k = -3; k <= 3; k++) H.D.push(B(0.022, hg - 0.1, 0.022, cg, x + (t ? 0 : k * 0.12), 0.1 + hg / 2, z + (t ? k * 0.12 : 0))); }
      else { H.G.push(bois(B(t ? 0.05 : 0.86, hg - 0.1, t ? 0.86 : 0.05, cg, x, 0.08 + (hg - 0.1) / 2, z), cg)); for (const yy of [0.3, hg - 0.2]) H.D.push(B(t ? 0.08 : 0.8, 0.08, t ? 0.8 : 0.08, '#3a2a1e', x, yy, z)); }
      Lt.bte(up - 0.45, up + 0.45, 0, Math.max(e, 0.3)); }
    // la cour (ou la place devant le garage), du trottoir jusqu'à cv ; l'allée du portillon à la porte
    Lt.sol2(c0, c1, -0.02, cv, o.g || GRAV, 0.05, o.gT ?? T.gravier, o.gT === T.enrobe ? 'asphalte' : o.gT === T.paves ? 'paves' : 'gravier');
    Lt.sol2(up - 0.5, up + 0.5, e, F - 0.05, o.allee || '#bdb19b', 0.05);
    // le jardin de devant fermé du côté de la cour ; le fond de la cour
    const cote = (c0 + c1) / 2 < o.uc ? 1 : -1, ur = cote > 0 ? Math.max(c1, o.uc - M.w / 2 - 0.3) : Math.min(c0 - 0.3, o.uc + M.w / 2), stR = st.g === 'grille' ? { g: 'mur', h: 0.9, c: TUF } : st.g === 'lames' ? { g: 'mur', h: 0.6, c: st.c, chap: '#cfc3a8' } : st;
    if (!o.ouvert) cloture(Lt, stR, ur, ur + (stR.g === 'haie' ? 0.6 : 0.3), e, F - 0.1);
    if (o.fondCour) cloture(Lt, o.fondCour, cote > 0 ? c0 - 0.25 : o.uc + M.w / 2, cote > 0 ? o.uc - M.w / 2 : c1 + 0.25, cv, cv + 0.35);
    // les côtés, le fond
    const K2 = o.cotes || {};
    if (K2.g) cloture(Lt, K2.g, 0, K2.g.g === 'haie' ? 0.6 : 0.35, K2.g0 ?? e, o.P);
    if (K2.d) cloture(Lt, K2.d, o.larg - (K2.d.g === 'haie' ? 0.6 : 0.35), o.larg, K2.d0 ?? e, o.P);
    if (K2.f) cloture(Lt, K2.f, 0, o.larg, o.P - (K2.f.g === 'haie' ? 0.7 : 0.35), o.P);
    // au bord du trottoir : la boîte aux lettres, le bac (et le bac jaune), tournés vers la rue
    const ub = o.bal ?? up + 1.1, yT = o.yT ?? 0.12, capR = o.rot;
    boiteAuxLettres(...W(ub, -0.3), capR, pioche(COUL_BOITES), yT);
    poubelle(...W(ub + 0.95, -0.42), capR, false, yT, !!o.gris); if (o.jaune) poubelle(...W(ub + 1.7, -0.42), capR, true, yT, !!o.gris);
    if (o.garee) garees.push([...W((c0 + c1) / 2, o.gareeV ?? Math.min(cv - 2.6, 3.4)), o.rot + (o.gareeNez ? Math.PI : 0), o.garee, 0.05]);
    const auto0 = o.garee ? W((c0 + c1) / 2, o.gareeV ?? Math.min(cv - 2.6, 3.4)) : null;
    Lt.vie = { id: o.id, auto0, portillon: W(up, -0.85), boite: W(ub, -0.95), bac: W(ub + 0.95, -1.1), cour: W((c0 + c1) / 2, -0.9), auto: W(cote > 0 ? c1 - 0.2 : c0 + 0.2, Math.min(cv - 2.6, 3.4)), seuil: W(up, F - 0.7) };
    lieux.vie[o.id] = Lt.vie;
    if (o.plus) o.plus(Lt, m);
    return Lt;
  };
  // ce qu'il y a de plus dans un jardin (dans le repère du terrain)
  const terrasse = (Lt, u0, u1, v0, v1, table = true) => {
    Lt.sol2(u0, u1, v0, v1, PAVE, 0.05);
    if (!table) return;
    const [x, z] = Lt.W((u0 + u1) / 2, (v0 + v1) / 2);
    H.G.push(bois(B(1.5, 0.06, 0.9, BOIS_CLAIR, x, 0.8, z), BOIS_CLAIR)); for (const [dx, dz] of [[-0.6, -0.3], [0.6, -0.3], [-0.6, 0.3], [0.6, 0.3]]) H.D.push(B(0.06, 0.74, 0.06, BOIS, x + dx, 0.42, z + dz));
    // (01/01/2027 : les chaises à 72 cm de l'axe au lieu de 85 : le dossier de celles du fond entrait dans le mur du pavillon,
    // une tache noire en dents de scie à son pied ; et un piètement, l'assise flottait)
    for (const [dx, dz] of [[-0.5, -0.72], [0.5, -0.72], [-0.5, 0.72], [0.5, 0.72]]) H.D.push(B(0.42, 0.05, 0.42, ANTH, x + dx, 0.47, z + dz), B(0.42, 0.45, 0.04, ANTH, x + dx, 0.72, z + dz + Math.sign(dz) * 0.19), B(0.03, 0.45, 0.4, ANTH, x + dx - 0.19, 0.225, z + dz), B(0.03, 0.45, 0.4, ANTH, x + dx + 0.19, 0.225, z + dz));
    boite(x - 0.8, z - 0.5, x + 0.8, z + 0.5);
  };
  const abri = (Lt, u, v, c = '#7d6b55') => {
    const [x, z] = Lt.W(u, v);
    H.G.push(bois(B(2.4, 2.0, 2.0, c, x, 1.0, z), c), ...toit(2.4, 2.0, 0.55, ARD[1], x, 2.0, z, false, { mur: '#7d6b55', egout: 0.18, rive: 0.12, ep: 0.08 }));
    H.D.push(B(0.8, 1.75, 0.03, '#4a3324', x, 0.9, z + 1.01)); H.LO.push(B(2.4, 2.4, 2.0, c, x, 1.2, z));
    boite(x - 1.2, z - 1.0, x + 1.2, z + 1.0); contact.jupe(x - 1.2, z - 1.0, x + 1.2, z + 1.0, 0.5, 0.3); plan.push({ t: 'b', x0: x - 1.2, z0: z - 1.0, x1: x + 1.2, z1: z + 1.0 }); sansHerbe(x - 1.2, z - 1.0, x + 1.2, z + 1.0, 0.2);
  };
  const potager = (Lt, u, v, n = 2) => {
    for (let k = 0; k < n; k++) {
      const [x, z] = Lt.W(u, v + k * 1.7);
      H.G.push(bois(B(2.6, 0.26, 1.2, BOIS_CLAIR, x, 0.13, z), BOIS_CLAIR), B(2.46, 0.03, 1.06, TERRE, x, 0.27, z));
      for (let i = 0; i < 6; i++) H.D.push(k % 2 ? feuillage(B(0.05, 0.34, 0.05, '#7f9a3e', x - 1.0 + i * 0.4, 0.44, z), '#7f9a3e') : feuillage(S(0.16, '#5d7a3a', x - 1.0 + i * 0.4, 0.38, z, 1, 0.8, 1), '#5d7a3a'));
      boite(x - 1.3, z - 0.6, x + 1.3, z + 0.6, false, 0.3); sansHerbe(x - 1.3, z - 0.6, x + 1.3, z + 0.6, 0.1);
    }
  };
  const fruitier = (Lt, u, v, h = 4.4) => { const [x, z] = Lt.W(u, v); arbre('fruitier', x, z, h, h * 0.36); };
  // du bois de chauffage rangé (le long de x), sous une planche d'ardoise
  const bucher = (x, z, l) => { H.G.push(bois(B(l, 1.0, 0.6, '#7a5a3c', x, 0.5, z), '#7a5a3c'), B(l + 0.2, 0.05, 0.8, ARD[1], x, 1.08, z)); for (let k = 0; k < Math.floor(l / 0.32); k++) for (const yy of [0.2, 0.5, 0.8]) { const u = -l / 2 + 0.18 + k * 0.32 + (yy === 0.5 ? 0.12 : 0); if (u < l / 2 - 0.12) H.D.push(C(0.075, 0.075, 0.03, 6, '#b08a5e', x + u, yy, z + 0.3, 'z'), C(0.075, 0.075, 0.03, 6, '#b08a5e', x + u, yy, z - 0.3, 'z')); } boite(x - l / 2, z - 0.3, x + l / 2, z + 0.3); sansHerbe(x - l / 2, z - 0.3, x + l / 2, z + 0.3, 0.1); };
  // le fil à linge : deux poteaux, le fil, des draps et du linge (figés : il gèle)
  const linge = (x0, z0, x1, z1) => { for (const [x, z] of [[x0, z0], [x1, z1]]) { H.G.push(B(0.07, 1.9, 0.07, '#8d9196', x, 0.95, z)); boite(x - 0.1, z - 0.1, x + 0.1, z + 0.1); } H.D.push(B(Math.abs(x1 - x0) + 0.02, 0.015, Math.abs(z1 - z0) + 0.02, '#c9ccd1', (x0 + x1) / 2, 1.85, (z0 + z1) / 2)); const lx = Math.abs(x1 - x0) > Math.abs(z1 - z0); for (const [t, w, hh, c] of [[0.22, 1.1, 0.95, '#f4f1ea'], [0.52, 0.6, 0.6, '#b9c7d6'], [0.76, 0.7, 0.75, '#e6c9c0']]) H.G.push(B(lx ? w : 0.03, hh, lx ? 0.03 : w, c, x0 + (x1 - x0) * t, 1.84 - hh / 2, z0 + (z1 - z0) * t)); };

  const noeud = i => [+TRACE_G.x[i].toFixed(2), +TRACE_G.z[i].toFixed(2)]; // (un nœud de la route de la Garenne : tunnel.js, un point sur six)
  yield;
  hauts();
  yield;
  garenne();
  yield;
  gens();

  /* -- les maillages : par quartier, de près (le décor et son ombre, les détails, les sols, les fils) et de loin (la silhouette) */
  const maillage = (liste, nom, ombre = true) => {
    const plages = [];
    let n0 = 0;
    for (let i = 0; i < liste.length; i++) {
      let g = liste[i];
      if (g.index) g = liste[i] = g.toNonIndexed();
      if (g.attributes.uv) g.deleteAttribute('uv');
      if (!g.attributes.aMat) teinter(g, '#ffffff');
      const c = g.attributes.position.count;
      if (g.userData.plage) plages.push(g.userData.plage, n0, c);
      n0 += c;
    }
    const geo = indexer(fusion(liste), true), m = new THREE.Mesh(geo, MAT);
    for (let i = 0; i < plages.length; i += 3) { const P = plages[i], d = P.morceaux[P.morceaux.length - 1]; if (d && d.m === m && d.i0 + d.n === plages[i + 1]) d.n += plages[i + 2]; else P.morceaux.push({ m, i0: plages[i + 1], n: plages[i + 2] }); }
    m.castShadow = ombre; m.receiveShadow = true; m.renderOrder = ORDRE.bati; m.name = nom; m.matrixAutoUpdate = false;
    geo.computeBoundingBox(); geo.computeBoundingSphere();
    return m;
  };
  const groupes = [];
  yield;
  for (const h of [lieux.hauts.h, lieux.garenne.h]) {
    const proche = new THREE.Group(); proche.name = h.nom + ', de près'; proche.matrixAutoUpdate = false;
    h.LO.push(...facades(h.G, h.D)); // (les fenêtres, les volets et les portes dans la silhouette : modeles.js)
    const gros = maillage(h.G, h.nom + ' : décor'); proche.add(gros); porteurs.push(porteur(gros, gros.geometry.boundingBox));
    const det = maillage(h.D, h.nom + ' : détails', false); proche.add(det);
    const copieSols = h.S.map(g => { const c = g.clone(); c.userData = {}; return c; }); // (les sols aussi dans le maillage de loin : la recette du lot du moteur, lod.js QUARTIER)
    const sols = maillage(h.S, h.nom + ' : sols', false); sols.renderOrder = ORDRE.sol; proche.add(sols);
    let fils = null;
    if (h.F.length) {
      const gf = new THREE.BufferGeometry(); gf.setAttribute('position', new THREE.Float32BufferAttribute(h.F, 3));
      fils = lignesFil(gf, '#2b2622', 0.012); fils.name = h.nom + ' : fils'; fils.matrixAutoUpdate = false; proche.add(fils);
      for (const it of h.poteaux) for (const t of it.fils) if (t.m === null) t.m = fils;
    }
    const loin = maillage(h.LO.concat(copieSols), h.nom + ', de loin', false); loin.visible = false;
    scene.add(proche, loin);
    const bx = gros.geometry.boundingBox.clone();
    lod.ajouter(proche, { niveaux: [proche, loin], tailles: [QUARTIER.taille], boite: bx });
    lod.ajouter(det, { taille: QUARTIER.detail, boite: det.geometry.boundingBox });
    groupes.push({ nom: h.nom, proche, loin, gros, det, sols, fils, boite: bx });
    for (const l of [h.G, h.D, h.S, h.LO, h.F]) l.length = 0;
  }
  delete lieux.hauts.h; delete lieux.garenne.h;
  // les collisions, posées une fois les herbes semées
  plusTard.push(() => { for (const q of boites) { const bo = lier(q, col.boite(q[0], q[1], q[2], q[3])); bo.haut = q[4]; if (q[5]) bo.h = q[5]; } boites.length = 0; });
  lieux.reseauN = reseau; // (ses lignes, pour le banc)
  return { lieux, reseau, groupes };
  /* ================================================================ Les Hauts du Bourg
     La rue des Hauts (HAUTS), du parvis de la mairie à la route de la Garenne ; son trottoir de l'ouest (cote 1) et de l'est
     (cote -1), le sol pavé jusqu'aux façades. */
  function hauts() {
    H = quartier(NOMS.hauts); lieux.hauts.h = H; IQ = 0;
    const L = ligne(HAUTS.axe), D = HAUTS.demi, TR = HAUTS.tr, OUT = D + TR, sz = z => L.s(L.P.reduce((b, p) => (Math.abs(p[1] - z) < Math.abs(b[1] - z) ? p : b))[0], z);
    lieux.hauts.ligne = L;
    repere('hauts', NOMS.hauts, 'quartier', 82, -97); repere('rue-hauts', NOMS.rueH, 'rue', 80.6, -101);
    /* -- la chaussée (de vieux pavés au sortir du parvis de la mairie, puis de l'enrobé), la bouche sur la route de la Garenne */
    const sP = sz(-84.5), sF = L.lg - 2.6;
    bande(L, 0, sP, -D, D, '#a89c88', T.petitsPaves, 0.045, 'paves'); bande(L, sP, L.lg, -D, D, ENR, T.enrobe, 0.04, 'asphalte');
    { const at = new Atelier(), a = L.pt(sP - 0.25, -D), b = L.pt(sP - 0.25, D), c = L.pt(sP + 0.2, D), d = L.pt(sP + 0.2, -D); at.quad(...[a, b, c, d].map(([x, z]) => [x, 0.052, z]), BORD, T.pierre, [0, 1, 0]); H.S.push(...at.geos()); }
    bouche(88, D, -122, 1, 2.6);
    plan.push({ t: 'l', pts: [[91.4, -77.6], ...L.P, [88, -124]], c: '#5d6068', w: 5.4 });
    const sO = sz(-82.4), sE = sz(-83.6);
    trottoir(L, 1, sO, sF, D, TR); trottoir(L, -1, sE, sF, D, TR);
    passage(L, sz(-86.2), D); passage(L, sz(-97.2), D); passage(L, L.lg - 5.4, D); cedez(L, L.lg - 0.75, D);
    // (du haut de la rue de la place, un pan de petits pavés dans l'angle du bar : la rue tourne là, elle ne coupe plus l'herbe)
    { const at = new Atelier(); quad4(at, [[92.1, -65.2], [92.1, -72.6], [88.3, -72.6], [90.0, -69.6]], 0.036, '#a89c88', T.petitsPaves, 'paves'); quad4(at, [[88.3, -72.5], [87.9, -72.5], [84.0, -77.0], [87.2, -78.3]], 0.034, '#a89c88', T.petitsPaves, 'paves'); H.S.push(...at.geos()); }
    // (le réseau : du haut de la place, en biais ; en haut, une entrée en biais depuis chaque sens de la route de la Garenne)
    // (et de la boucle de la place, en biais vers le nord, et vers elle en redescendant, à sens unique comme elle : dans l'angle droit coupé court de (95 ;
    // -53,2), la conduite assistée croyait le point visé derrière elle et faisait demi-tour)
    reseau.push({ sens: true, points: [[88, -53.5], [92.4, -55], [94.5, -58.6], [95, -63.5]] }, { sens: true, points: [[95, -63.5], [97, -57], [100.4, -48], [100.4, -40.5], [97.8, -32], [96, -27]] });
    reseau.push([[95, -63.5], [94.5, -71.5], [91.3, -77.3], [87.2, -78.3], ...L.P.slice(1, -1).filter((q, i) => i % 3 === 0 && q[1] > -115), [88, -118]], [[95, -76.5], [91.3, -77.3]], [noeud(30), [86.0, -123.9], [87.6, -121.4], [88, -118]], [noeud(42), [90.0, -123.9], [88.4, -121.4], [88, -118]]);

    // le sol jusqu'aux façades : à l'ouest la Cour des Hauts, à l'est les jumelles et la longère du haut
    const XO = 76, XJ = 89, XL = 92.2, ZN = -104.6;
    comble(L, 1, sO + 0.4, sz(-97.8), OUT, XO); comble(L, -1, sz(-92.6), sz(ZN), OUT, XJ); comble(L, -1, sz(ZN), sz(-115.6), OUT, XL);
    const HAUT = (Lt, u0, u1, v0, v1, k = 0, h = 1.7) => Lt.mur(u0, u1, v0, v1, h, MOELLONS[k]);

    /* -- la Cour des Hauts : la longère au fond (deux logements), la grange au nord (sa porte vitrée), la charreterie au sud
       (un appentis sur des poteaux), un mur et deux piliers sur la rue, la cour de gravier */
    {
      const zN = -97.6, zS = -80.3, cN = zN + 5.8, cS = zS - 4.0;
      const lg = poserLogis({ w: 15.4, d: 6.4, h: 3.5, ht: 3.3, mur: MOELLONS[1], toit: ARD[0], volets: '#5d7d8f', porteC: '#2f4a6b', chem: [[-6.2, 0], [1.0, 0]], luc: [-3.4, 0.4], couronne: true,
        ouv: [{ f: 'S', u: -3.9, t: 'p' }, { f: 'S', u: -2.0, y: 1.75, t: 'f' }, { f: 'S', u: -0.2, y: 1.75, t: 'f' }, { f: 'S', u: 1.5, t: 'p', c: '#7a2a24' }, { f: 'N', u: -5, y: 1.7, t: 'f' }, { f: 'N', u: 0, y: 1.7, t: 'f' }, { f: 'N', u: 5, y: 1.7, t: 'f' }] }, 60.3, -89.1, Math.PI / 2, 0, 'cour-longere');
      const gr = poserLogis({ w: 12.4, d: 5.8, h: 4.6, ht: 3.2, mur: MOELLONS[0], toit: ARD[2], volets: null, porteC: '#3b3f46', chem: [[4.6, 0]],
        ouv: [{ f: 'S', u: -3.2, t: 'p', c: '#3b3f46' }, { f: 'S', u: 4.6, y: 1.75, t: 'f' }, { f: 'S', u: -5.0, y: 3.5, t: 'o' }, { f: 'S', u: 4.6, y: 3.5, t: 'o' }, { f: 'E', u: 0, y: 1.75, t: 'f' }, { f: 'E', u: 0, y: 4.6, t: 'f' }, { f: 'N', u: -3, y: 1.75, t: 'f' }, { f: 'N', u: 3, y: 1.75, t: 'f' }] }, 69.7, zN + 2.9, 0, 0, 'cour-grange');
      // (la grande porte charretière de la grange, devenue une baie : son arc de tuffeau, les montants, les carreaux)
      { const x = 70.6, z = cN + 0.04; H.G.push(B(3.7, 3.6, 0.03, TAILLE, x, 1.8, z), B(3.1, 3.25, 0.07, ANTH, x, 1.63, z + 0.01)); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { H.G.push(B(0.92, 1.45, 0.08, VITRE, x - 1.0 + i, 0.85 + j * 1.58, z + 0.02)); lieux.fenetres.push([x - 1.0 + i, 0.85 + j * 1.58, z + 0.07, 0, 0.92, 1.45, 0, lieux.maisons.length]); } }
      sole(63.5, cN, XO, cS, GRAV, 0.05, T.gravier, 'gravier'); plan.push({ t: 'r', x0: 63.5, z0: cN, x1: XO, z1: cS, c: '#cfc1a0' });
      sole(64.6, cS, 75.8, zS - 0.1, '#cdb998', 0.06, T.paves, 'paves');
      const M = lot(63.5, zS, 0, 12.5, 5); M.mur(-6.4, 12.5, 0, 0.4, 2.9, MOELLONS[1]); M.mur(12.1, 12.5, 0.4, 4.0, 2.6, MOELLONS[1]);
      H.G.push(...plaque4([[63.4, 3.35, zS + 0.3], [76.3, 3.35, zS + 0.3], [76.3, 2.5, cS - 0.35], [63.4, 2.5, cS - 0.35]], 0.14, ARD[1], T.ardoise)); H.LO.push(B(12.9, 0.3, 4.4, ARD[1], 69.8, 2.9, (zS + cS) / 2));
      for (const x of [64.8, 68.4, 72.0, 75.6]) { H.G.push(bois(B(0.2, 2.45, 0.2, BOIS, x, 1.22, cS), BOIS), B(0.34, 0.25, 0.34, PIERRE, x, 0.12, cS)); boite(x - 0.17, cS - 0.17, x + 0.17, cS + 0.17); }
      H.G.push(bois(B(12.0, 0.2, 0.18, BOIS, 70.2, 2.42, cS), BOIS)); plan.push({ t: 'b', x0: 63.5, z0: cS, x1: 76, z1: zS });
      bucher(66.5, zS - 0.5, 3.0);
      // sur la rue : le mur, ses deux piliers, la plaque de la cour ; la cour reste ouverte
      const F = lot(XO, cS, Math.PI / 2, cS - cN, 1), g0 = 1.4, g1 = cS - cN - 1.4; F.mur(0, g0, 0, 0.35, 1.6, MOELLONS[0]); F.mur(g1, cS - cN, 0, 0.35, 1.6, MOELLONS[0]);
      for (const u of [g0, g1]) { const [x, z] = F.W(u, 0.17); H.G.push(B(0.5, 2.1, 0.5, TUF, x, 1.05, z), B(0.62, 0.1, 0.62, APPUI, x, 2.15, z), S(0.2, APPUI, x, 2.38, z, 1, 1, 1, 1)); boite(x - 0.26, z - 0.26, x + 0.26, z + 0.26); }
      atlas.poser(256, 96, PLAQUE('LA COUR', 'DES HAUTS'), 0.8, 0.3, XO + 0.02, 1.15, F.W(g1 + 0.7, 0)[1], Math.PI / 2);
      arbre('tilleul', 68.0, -86.0, 6.6, 2.0); { const x = 68.0, z = -86.0; H.G.push(B(1.5, 0.42, 1.5, PIERRE, x, 0.21, z)); boite(x - 0.76, z - 0.76, x + 0.76, z + 0.76, false, 0.46); }
      banc(64.1, -88.6, Math.PI / 2);
      for (const [x, z] of [[63.9, -86.6], [67.9, cN + 0.42], [73.0, cN + 0.4]]) { H.G.push(C(0.26, 0.2, 0.42, 8, '#9a5a3e', x, 0.26, z), feuillage(S(0.33, BUIS, x, 0.7, z, 1, 1, 1, 1), BUIS)); boite(x - 0.25, z - 0.25, x + 0.25, z + 0.25); }
      garees.push([74.0, -82.4, 0, '#8a3a32', 0.06], [73.4, -89.7, Math.PI / 2, '#e9ecef', 0.05, 'utilitaire']);
      boiteAuxLettres(XO + 0.3, -91.0, Math.PI / 2, COUL_BOITES[0], 0.115); boiteAuxLettres(XO + 0.3, -91.6, Math.PI / 2, COUL_BOITES[4], 0.115); boiteAuxLettres(XO + 0.3, -92.2, Math.PI / 2, COUL_BOITES[1], 0.115);
      poubelle(XO + 0.42, -93.6, Math.PI / 2, false, 0.115); poubelle(XO + 0.42, -94.4, Math.PI / 2, true, 0.115);
      Object.assign(lieux.hauts, { cour: { x0: 63.5, z0: cN, x1: XO, z1: cS, artisan: [73.4, -89.7], banc: [64.1, -88.6, Math.PI / 2], longere: lg.id, grange: gr.id, portail: [XO, (cN + cS) / 2] } });
      repere('cour-hauts', NOMS.cour, 'lieu', 69.5, -88);
    }

    /* -- le verger clos, derrière le Bar Le Cep : huit fruitiers en rangs, trois ruches, l'échelle, un muret de moellons
       qu'on enjambe, son entrée au bout d'un chemin de gravier */
    {
      const V = lot(58, -66.6, 0, 17.8, 13.4); // (u vers l'est, v vers le nord)
      V.mur(0, 17.8, 0, 0.4, 0.95, MOELLONS[2]); V.mur(0, 0.4, 0.4, 13.4, 0.95, MOELLONS[2]); V.mur(17.4, 17.8, 0.4, 10.2, 0.95, MOELLONS[2]); V.mur(17.4, 17.8, 11.7, 13.4, 0.95, MOELLONS[2]);
      for (const x of [61.4, 65.4, 69.4, 73.0]) for (const z of [-69.6, -75.0]) arbre('fruitier', x, z, 3.9 + 0.9 * rr(), 1.5);
      for (const [k, x] of [60.0, 61.4, 62.8].entries()) { const c = ['#5f8a87', '#e9d2a8', '#8e6f5a'][k], z = -78.6; H.G.push(B(0.62, 0.12, 0.62, '#8d9196', x, 0.16, z), bois(B(0.5, 0.36, 0.5, c, x, 0.4, z), c), bois(B(0.5, 0.26, 0.5, c, x, 0.72, z), c), B(0.58, 0.07, 0.58, '#c9ccd1', x, 0.89, z)); H.D.push(B(0.3, 0.04, 0.03, NOIR, x, 0.26, z + 0.26)); boite(x - 0.32, z - 0.32, x + 0.32, z + 0.32); }
      { const x = 69.4, z = -74.2; for (const s of [-0.22, 0.22]) H.D.push(bois(B(0.06, 2.9, 0.06, BOIS_CLAIR, x + s, 1.35, z, 0, 0), BOIS_CLAIR)); for (let k = 0; k < 7; k++) H.D.push(bois(B(0.44, 0.04, 0.05, BOIS_CLAIR, x, 0.3 + k * 0.38, z), BOIS_CLAIR)); boite(x - 0.3, z - 0.15, x + 0.3, z + 0.15); }
      for (const [x, z] of [[67.2, -72.2], [67.9, -72.4]]) { H.G.push(bois(B(0.6, 0.3, 0.4, BOIS_CLAIR, x, 0.15, z), BOIS_CLAIR)); for (let k = 0; k < 5; k++) H.D.push(S(0.06, k % 2 ? '#b8402a' : '#c9a23a', x - 0.2 + k * 0.1, 0.32, z + (k % 2 ? 0.08 : -0.08))); boite(x - 0.3, z - 0.2, x + 0.3, z + 0.2, false, 0.34); }
      banc(72.6, -78.9, 0);
      const Lc = ligne(coins([[79.6, -80.6], [78.0, -78.4], [75.7, -77.7], [70.5, -77.3]])); bande(Lc, 0, Lc.lg, -0.75, 0.75, GRAV2, T.gravier, 0.045, 'gravier');
      plan.push({ t: 'l', pts: [[79.6, -80.6], [78, -78.4], [70.5, -77.3]], c: '#c9b993', w: 1.6 }, { t: 'r', x0: 58, z0: -80, x1: 75.8, z1: -66.6, c: '#7f9a56' });
      Object.assign(lieux.hauts, { verger: { x0: 58, z0: -80, x1: 75.8, z1: -66.6, banc: [72.6, -78.9, 0], echelle: [69.4, -74.2] } });
      repere('verger', NOMS.verger, 'lieu', 67, -73);
    }

    /* -- la placette de la Pompe, entre la Cour des Hauts et la route : du stabilisé, la pompe à bras et son auge de pierre,
       trois tilleuls, deux bancs, un arceau à vélos, le panneau d'affichage, un sapin en pot */
    {
      const X0 = 73.2, za = -98.2, zb = -118.6;
      comble(L, 1, sz(za), sz(zb), OUT, X0, GRAV, T.gravier, 0.06, 'gravier'); plan.push({ t: 'r', x0: X0, z0: zb, x1: 79, z1: za, c: '#cfc1a0' });
      H.S.push(B(0.18, 0.14, za - zb, BORD, X0, 0.04, (za + zb) / 2));
      const px = 78.4, pz = -110.4;
      H.G.push(C(1.5, 1.6, 0.16, 16, PIERRE, px, 0.12, pz), B(0.52, 0.55, 0.52, TUF, px - 0.5, 0.45, pz), C(0.1, 0.13, 1.15, 10, '#2f5d3a', px - 0.5, 1.28, pz), S(0.14, '#2f5d3a', px - 0.5, 1.9, pz), C(0.045, 0.045, 0.4, 8, '#2f5d3a', px - 0.26, 1.55, pz, 'x'), B(0.05, 0.05, 0.95, '#25262a', px - 0.5, 1.72, pz + 0.42, 0, 0.35));
      H.G.push(B(1.15, 0.5, 0.75, PIERRE, px + 0.42, 0.42, pz), B(0.9, 0.04, 0.5, '#4f6f73', px + 0.42, 0.665, pz)); H.LO.push(B(0.4, 2, 0.4, '#2f5d3a', px - 0.5, 1, pz));
      boite(px - 0.8, pz - 0.4, px + 1.02, pz + 0.4); contact.tache(px, pz, 1.9, 1.9, 0.3, 0.09);
      for (const [x, z, h] of [[75.2, -102.6, 7.6], [75.4, -107.6, 8.2], [76.6, -114.6, 7.8]]) arbre('tilleul', x, z, h, h * 0.29);
      banc(74.4, -105.1, Math.PI / 2); banc(75.6, -111.2, Math.PI / 2); corbeille(74.4, -112.9, 0.06);
      { const x = 79.6, z = -115.2; H.G.push(C(0.34, 0.26, 0.5, 8, '#9a5a3e', x, 0.3, z), feuillage(C(0, 0.95, 1.1, 8, '#2f5d3a', x, 1.1, z), '#2f5d3a'), feuillage(C(0, 0.72, 1.0, 8, '#35663f', x, 1.8, z), '#35663f'), feuillage(C(0, 0.46, 0.9, 8, '#3d6b3a', x, 2.45, z), '#3d6b3a')); for (let k = 0; k < 14; k++) { const a = k * 2.4, yy = 0.8 + k * 0.13, r0 = 0.86 * (1 - (yy - 0.55) / 2.5) + 0.05; H.D.push(S(0.055, ['#b8202a', '#d6a92a', '#e9ecef'][k % 3], x + Math.cos(a) * r0, yy, z + Math.sin(a) * r0)); } H.D.push(S(0.08, '#d6a92a', x, 2.95, z)); boite(x - 0.45, z - 0.45, x + 0.45, z + 0.45); contact.tache(x, z, 0.9, 0.9, 0.3, 0.09); }
      for (let k = 0; k < 6; k++) { const x = 73.9 + (k % 3) * 0.9, z = -99.2 - Math.floor(k / 3) * 0.8, c = k % 2 ? '#6b5a3e' : BUIS; H.G.push(feuillage(S(0.38, c, x, 0.32, z, 1.1, 0.8, 1, 1), c)); } boite(73.4, -100.5, 76.2, -98.6, false, 0.55);
      { panneau(81.2, -113.9, [(atlas.poser(256, 96, PLAQUE('PLACETTE', 'DE LA POMPE'), 0.9, 0.32, 81.23, 2.55, -113.9, Math.PI / 2), atlas.dernier)], B(0.06, 2.75, 0.06, '#8d9196', 81.2, 1.43, -113.9), B(0.03, 0.34, 0.92, '#8d9196', 81.2, 2.55, -113.9)); }
      lieux.velos.push([78.0, -117.0, 0, { n: 2, garnis: 2, graine: 97, y: 0.06, genres: ['ville', 'vtt'] }]);
      Object.assign(lieux.hauts, { placette: { x0: X0, z0: zb, x1: 80, z1: za, pompe: [px, pz], bancs: [[74.4, -105.1, Math.PI / 2], [75.6, -111.2, Math.PI / 2]] } });
      repere('pompe', NOMS.pompe, 'lieu', 77.4, -109);
    }

    /* -- à l'est : les deux maisons jumelles, à l'alignement (le même toit, deux couleurs de volets), leurs jardins clos ;
       la longère du haut, sa cour au nord */
    {
      const Lj = lot(XJ, ZN, -Math.PI / 2, 12, 13.6), jum = (uc, volets, porteC, id, m, c) => poserLogis({ w: 6, d: 6.8, h: 5.6, ht: 3.3, mur: TUF, toit: ARD[0], volets, porteC, chem: [[m * 2.5, 0]], luc: [m * -0.6], couronne: c,
        ouv: [{ f: 'S', u: m * 1.5, t: 'p' }, { f: 'S', u: m * -1.4, y: 1.75, t: 'f' }, { f: 'S', u: m * 1.5, y: 4.4, t: 'f' }, { f: 'S', u: m * -1.4, y: 4.4, t: 'f' }, { f: 'N', u: -1.5, y: 1.75, t: 'f' }, { f: 'N', u: 1.5, y: 1.75, t: 'f' }, { f: 'N', u: 0, y: 4.4, t: 'f' }, { f: m > 0 ? 'E' : 'O', u: 0.6, y: 4.4, t: 'f' }] }, ...Lj.W(uc, 3.4), -Math.PI / 2, 0, id);
      const a = jum(3, '#5d6f86', '#2f4a6b', 'jumelle-nord', -1, true), b = jum(9, '#7a2a24', '#6e1f2e', 'jumelle-sud', 1, false);
      for (const [k, m] of [a, b].entries()) { const pz = m.porte[1]; H.G.push(B(0.5, 0.1, 1.5, '#cbbf9f', XJ - 0.26, 0.165, pz)); boiteAuxLettres(XJ - 0.4, pz + (k ? -1.5 : 1.5), -Math.PI / 2, COUL_BOITES[k + 1], 0.115); poubelle(XJ - 0.42, pz + (k ? -2.5 : 2.5), -Math.PI / 2, false, 0.115); }
      HAUT(Lj, 0, 0.35, 6.8, 13.6, 1); HAUT(Lj, 11.65, 12, 6.8, 13.6, 1); HAUT(Lj, 5.85, 6.15, 6.8, 13.6, 0, 1.5); HAUT(Lj, 0, 12, 13.3, 13.65, 2);
      fruitier(Lj, 3.0, 11.4); potager(lot(...Lj.W(9.4, 9.6), 0, 4, 4), 0, 0, 2); linge(...Lj.W(1.6, 8.6), ...Lj.W(4.8, 8.6)); for (const [u, c] of [[6, BUIS]]) { const [x, z] = Lj.W(u, -0.55); H.G.push(bois(B(0.6, 0.5, 1.1, BOIS_CLAIR, x, 0.36, z), BOIS_CLAIR), feuillage(S(0.42, c, x, 0.82, z, 0.75, 0.8, 1.2, 1), c)); boite(x - 0.32, z - 0.58, x + 0.32, z + 0.58, false, 0.62); }
      const Lh = lot(XL, -115.6, -Math.PI / 2, 10.4, 10.6), lh = poserLogis({ w: 9.8, d: 6.4, h: 3.3, ht: 3.1, mur: MOELLONS[2], toit: ARD[1], volets: '#7a8f6a', porteC: '#5b3a2a', chem: [[-3.8, 0], [3.8, 0]], luc: [-2.4, 2.4], couronne: true,
        ouv: [...rangee('S', 9.8, 4, 1.7, 2), { f: 'O', u: 0, y: 1.7, t: 'f' }, { f: 'N', u: -2.4, y: 1.7, t: 'f' }, { f: 'N', u: 2.4, y: 1.7, t: 'f' }, { f: 'E', u: 0, y: 1.7, t: 'o' }] }, ...Lh.W(5.3, 3.2), -Math.PI / 2, 0, 'longere-haut');
      const pz = lh.porte[1]; H.G.push(B(0.5, 0.1, 1.5, '#cbbf9f', XL - 0.26, 0.165, pz));
      boiteAuxLettres(XL - 0.4, pz + 1.5, -Math.PI / 2, COUL_BOITES[3], 0.115); poubelle(XL - 0.45, pz + 2.5, -Math.PI / 2, false, 0.115); poubelle(XL - 0.45, pz + 3.3, -Math.PI / 2, true, 0.115);
      // la treille de la longère, un banc de pierre, des buis ; le jardin et son poirier
      H.D.push(teinter(B(0.07, 0.07, 8.6, '#5e4a36', XL - 0.09, 2.62, lh.z), '#5e4a36', T.ecorce), C(0.05, 0.08, 2.5, 5, '#5e4a36', XL - 0.09, 1.25, lh.z));
      H.G.push(B(0.42, 0.4, 1.5, PIERRE, XL - 0.3, 0.31, lh.z - 3.0), B(0.48, 0.06, 1.6, APPUI, XL - 0.3, 0.54, lh.z - 3.0)); boite(XL - 0.54, lh.z - 3.8, XL - 0.06, lh.z - 2.2, false, 0.58);
      HAUT(Lh, 10.05, 10.4, 6.4, 10.6, 0); HAUT(Lh, 0, 10.4, 10.25, 10.6, 1); fruitier(Lh, 3.4, 8.6, 4.4); potager(lot(...Lh.W(8.2, 8.5), 0, 4, 4), 0, 0, 1);
      // sa cour, au nord, ouverte sur la rue ; le mur le long de la route de la Garenne
      sole(92.4, -119.7, 102.5, -115.7, GRAV, 0.05, T.gravier, 'gravier'); plan.push({ t: 'r', x0: 92.4, z0: -119.7, x1: 102.5, z1: -115.7, c: '#cfc1a0' });
      { const Lm = lot(94.0, -119.7, 0, 8.9, 1); HAUT(Lm, 0, 8.9, 0, 0.35, 2, 1.5); } { const Lm = lot(102.5, -119.7, -Math.PI / 2, 4.4, 1); HAUT(Lm, 0, 4.3, 0, 0.35, 2, 1.5); }
      garees.push([98.9, -117.6, -Math.PI / 2, '#5c6f8a', 0.05]);
      // contre le pignon de la mairie : un massif de buis (court : un réverbère renversé à côté se couche sans l'atteindre)
      for (let k = 4; k < 7; k++) { const z = -91.0 + k * 1.15, c = k % 2 ? BUIS : '#6b5a3e'; H.G.push(feuillage(S(0.36 + 0.08 * rr(), c, 87.2, 0.3, z, 1, 0.8, 1.1, 1), c)); } boite(86.8, -86.9, 87.7, -83.6, false, 0.55); sansHerbe(86.6, -91.6, 87.9, -83.4, 0);
      Object.assign(lieux.hauts, { jumelles: [a.porte, b.porte], haut: lh.porte, banc: [XL - 0.3, lh.z - 3.0, -Math.PI / 2] });
    }

    /* -- l'éclairage (des réverbères de fonte), les plaques, les panneaux */
    for (const [z, c] of [[-84.8, 1], [-96.4, 1], [-109.4, 1], [-93.8, -1], [-101.6, -1], [-117.4, -1]]) { const [x, zz] = L.pt(sz(z), c * (OUT - 0.25)); reverbere(x, zz, c, 0, 0.12); }
    {
      const plaque = (x, z, cap, y = 0) => { const nx = Math.sin(cap), nz = Math.cos(cap); atlas.poser(256, 96, PLAQUE('RUE', 'DES HAUTS'), 0.9, 0.32, x + nx * 0.05, y + 2.55, z + nz * 0.05, cap); const f = atlas.dernier; return panneau(x, z, [f], B(0.06, 2.75, 0.06, '#8d9196', x, y + 1.37, z), B(0.92, 0.34, 0.03, '#8d9196', x + nx * 0.03, y + 2.55, z + nz * 0.03, cap)); };
      plaque(83.0, -76.4, Math.PI / 2); plaque(82.7, -118.2, Math.PI);
      const x = 93.4, z = -120.9; atlas.poser(384, 96, LIEU_DIT(NOMS.hauts), 1.9, 0.475, x, 1.75, z - 0.035, Math.PI); const f3 = atlas.dernier; panneau(x, z, [f3], B(0.07, 2.0, 0.07, '#8d9196', x, 1.0, z), B(1.92, 0.5, 0.03, '#8d9196', x, 1.75, z));
      const [cx, cz] = L.pt(L.lg - 4.2, -(OUT - 0.3)); atlas.poser(96, 96, CEDEZ, 0.7, 0.7, cx, 2.3, cz + 0.05, 0); const f4 = atlas.dernier; panneau(cx, cz, [f4], B(0.06, 2.6, 0.06, '#8d9196', cx, 1.42, cz));
    }
  }

  /* ================================================================ La Garenne
     La rue des Merisiers (MERISIERS) : de la raquette du Clos des Varennes, au nord du pavillon e3, à l'est, puis au sud
     jusqu'à la route de la Garenne ; trottoir de l'extérieur (cote 1) et de l'intérieur (cote -1). */
  function garenne() {
    H = quartier(NOMS.garenne); lieux.garenne.h = H; IQ = 1;
    const L = ligne(MERISIERS.axe), D = MERISIERS.demi, TR = MERISIERS.tr, OUT = D + TR, sx = x => { let r = 0; for (let k = 0; k < L.lg * 10; k++) { const p = L.pt(k / 10); if (p[1] < -165 && p[0] >= x) { r = k / 10; break; } } return r; }, sz = z => { for (let k = Math.floor(L.lg * 10); k > 0; k--) { const p = L.pt(k / 10); if (p[1] <= z) return k / 10; } return 0; };
    lieux.garenne.ligne = L;
    repere('garenne', NOMS.garenne, 'quartier', 118, -160); repere('rue-merisiers', NOMS.rueM, 'rue', 110, -170.3);
    bande(L, 0, L.lg, -D, D, ENR, T.enrobe, 0.04, 'asphalte'); bouche(124, D, -127.75, -1, 2.6);
    plan.push({ t: 'l', pts: [...L.P, [124, -125]], c: '#5d6068', w: 5.2 });
    const s0 = L.s(73.6, -175.4), sF = L.lg - 3.0;
    // (l'extérieur : interrompu devant le stationnement de la résidence ; au sud du pré, plus de trottoir : on y saute, le tremplin)
    const zR0 = -168.4, zR1 = -154.4;
    trottoir(L, 1, L.s(71, -172), sz(zR0), D, TR); trottoir(L, 1, sz(zR1), sz(-149), D, TR); trottoir(L, -1, s0, sz(-146.4), D, TR);
    passage(L, L.s(81, -176.4), D); passage(L, sx(100.6), D); passage(L, sz(-152.6), D); passage(L, L.lg - 5.6, D); cedez(L, L.lg - 0.8, D);
    reseau.push([[70, -161.5], [70, -166.8], ...L.P.slice(1, -1).filter((q, i) => i % 2 === 0 && !(q[0] > 120 && q[1] > -134)), [124, -131]], [noeud(66), [122.6, -127.6], [124, -131]], [noeud(78), [125.4, -127.4], [124, -131]]);

    // le point du bord d'un trottoir (cote, w) à l'abscisse x, au nord de la rue ; le bout de trottoir au nord du stationnement
    const bordX = lieux.garenne.bordX = (cote, x, w) => { for (let q = 0; q < L.lg; q += 0.1) { const t = L.pt(q, cote * w); if (t[1] < -160 && t[0] >= x) return t; } return L.pt(L.lg / 2, cote * w); };
    sole(127.2, -169.6, 131.2, zR0 + 0.02, TROTT, 0.11, undefined, 'paves');
    const HA = (c = HAIE, h = 1.6) => ({ g: 'haie', h, c });
    /* -- la maison de bois (un étage bardé de mélèze, des panneaux solaires), au nord */
    terrain({ id: 'maison-bois', pos: [103.6, -174.4], rot: 0, larg: 10.4, P: 11, F: 2.6, uc: 6.9, cour: [0.5, 3.4, 8.6], clot: { g: 'mur', h: 0.6, c: NEUFS[0], chap: '#cfc3a8', cgp: ANTH, pg: 'fer', piliers: false }, g: GRAV, gris: true, jaune: true, garee: '#6c8f4e', gareeV: 3.0, bal: 4.9,
      maison: { w: 6.4, d: 6.2, h: 5.2, st: 'n', mur: BOIS_CLAIR, toit: ARD[1], ht: 2.4, menuis: ANTH, porteC: '#2f5d50', volets: null, chem: [[-2.0, 0.6]], solaire: [[1, -2.6, 2.6, 0.2, 0.66]], couronne: true, ouv: [{ f: 'S', u: 1.8, t: 'p' }, { f: 'S', u: -1.2, t: 'f', l: 1.8 }, { f: 'S', u: -1.7, t: 'f', y: 4.0 }, { f: 'S', u: 1.7, t: 'f', y: 4.0 }, { f: 'N', u: 0, t: 'b', l: 2.6 }, { f: 'N', u: -1.7, t: 'f', y: 4.0 }, { f: 'O', u: 0, t: 'f', y: 4.0, l: 0.8 }, { f: 'E', u: 0, t: 'f', y: 1.55, l: 0.8 }] },
      cotes: { g: HA(HAIE2), g0: 0.8, d: HA(LAURIER, 1.4), d0: 5, f: HA(HAIE, 1.7) } });

    /* -- les trois maisons en bande : le même gabarit décalé d'un demi-mètre, trois enduits, un jardinet devant chacune */
    {
      const Lb = lot(114.4, -174.4, 0, 16.8, 11), COULS = [['#efe7d6', '#7a2a24', ARD[0]], ['#e9ecef', '#2f4a6b', ARD[2]], ['#ece2cc', '#5f8a87', ARD[1]]], portes = [];
      COULS.forEach(([mur, porteC, ard], k) => {
        const uc = 2.8 + k * 5.6, F = 2.6 + (k === 1 ? 0.5 : 0), m = poserLogis({ w: 5.6, d: 6.4 + 0.1 * k, h: 5.3 + 0.05 * k, st: 'n', mur, toit: ard, ht: 2.3, porteC, menuis: k === 1 ? ANTH : PVC, chem: k === 0 ? [[-1.6, 0]] : [], velux: [[1, 1.2, 0.5]], couronne: k !== 1,
          ouv: [{ f: 'S', u: 1.5, t: 'p' }, { f: 'S', u: -1.1, t: 'f', l: 1.6 }, { f: 'S', u: -1.3, t: 'f', y: 4.1 }, { f: 'S', u: 1.4, t: 'f', y: 4.1, l: 0.9 }, { f: 'N', u: -0.8, t: 'b', l: 2.2 }, { f: 'N', u: 1.4, t: 'f', y: 4.1 }, { f: 'N', u: -1.3, t: 'f', y: 4.1 }, ...(k === 2 ? [{ f: 'E', u: 0, t: 'f', y: 4.1, l: 0.8 }] : [])] }, ...Lb.W(uc, F + 3.2), 0, 0, 'bande-' + (k + 1));
        // (le bardage de bois entre la porte et la fenêtre de l'étage)
        { const [x] = Lb.W(uc + 0.15, 0); H.G.push(bois(B(0.9, 2.4, 0.05, BOIS_CLAIR, x, 1.3, m.z1 + 0.03), BOIS_CLAIR)); }
        const up = uc + 1.5, [xp] = Lb.W(up, 0), dz = k === 2 ? 6.0 : Math.max(0, bordX(1, xp, OUT)[1] + 174.4 + 0.05); Lb.sol2(up - 0.55, up + 0.55, -dz, F - 0.05, '#bdb19b', 0.05);
        Lb.mur(uc - 2.75, up - 0.6, 0, 0.25, 0.6, NEUFS[k % 3], '#cfc3a8'); if (k < 2) Lb.haie(uc + 2.55, uc + 3.05, 0.25, F - 0.1, 1.1, k ? HAIE2 : LAURIER);
        for (let i = 0; i < 2; i++) { const [x, z] = Lb.W(uc - 1.1 + i * 1.1, 1.5), c = i ? '#6b5a3e' : BUIS; H.G.push(feuillage(S(0.36, c, x, 0.32, z, 1, 0.85, 1, 1), c)); }
        if (k < 2) Lb.mur(uc + 2.65, uc + 2.95, F + 6.5, 10.3, 1.6, NEUFS[0], '#cfc3a8');
        boiteAuxLettres(...Lb.W(up + 0.85, 0.35 - dz), 0, COUL_BOITES[(k * 2 + 3) % 7], 0); poubelle(...Lb.W(uc - 2.2, 0.85), 0, k === 1, 0, true);
        portes.push([xp, Lb.W(0, F - 0.8)[1]]);
      });
      Lb.haie(0.1, 16.7, 10.3, 11, 1.7, HAIE2); Lb.haie(16.3, 16.9, 0.2, 10.3, 1.5, HAIE);
      lieux.garenne.bande = portes;
    }

    /* -- les deux maisons jumelées, au sud de la rue : un étage, le garage dans le volume, une place devant chacun */
    {
      const Lj = lot(111, -166.2, Math.PI, 14, 15.6), portes = [], autos = [];
      [[-1, NEUFS[1], '#8e2a3b', '#e3e1da'], [1, NEUFS[2], '#3b3f46', ANTH]].forEach(([m, mur, porteC, garageC], k) => {
        const uc = 3.5 + k * 7; poserLogis({ w: 7, d: 7.2, h: 5.4, st: 'n', mur, toit: ARD[0], ht: 2.5, porteC, garageC, chem: k ? [[m * 1.0, -1]] : [], couronne: !k, velux: [[-1, 0.4, 0.5]], solaire: k ? [[1, -2.6, 2.4, 0.2, 0.6]] : [],
          ouv: [{ f: 'S', u: m * 1.7, t: 'g', l: 2.5 }, { f: 'S', u: m * -1.2, t: 'p' }, { f: 'S', u: m * -2.5, y: 4.2, t: 'f' }, { f: 'S', u: m * 0.4, y: 4.2, t: 'f', l: 0.9 }, { f: 'S', u: m * 2.3, y: 4.2, t: 'f' }, { f: 'N', u: 1.4, t: 'b' }, { f: 'N', u: -1.8, t: 'f' }, { f: 'N', u: -1.9, y: 4.2, t: 'f' }, { f: 'N', u: 1.9, y: 4.2, t: 'f' }, { f: k ? 'E' : 'O', u: 0, y: 4.2, t: 'f', l: 0.8 }] }, ...Lj.W(uc, 5.4 + 3.6), Math.PI, 0, k ? 'jumelee-ouest' : 'jumelee-est');
        const ug = uc + m * 1.7, up = uc - m * 1.2, bordT = x => Math.max(0, -166.2 - bordX(-1, x, OUT)[1]), b = Math.min(bordT(Lj.W(ug - 1.4, 0)[0]), bordT(Lj.W(ug + 1.4, 0)[0])), bp = bordT(Lj.W(up, 0)[0]);
        Lj.sol2(ug - 1.5, ug + 1.5, -b, 5.35, k ? ENR : PAVE, 0.05, k ? T.enrobe : T.paves, k ? 'asphalte' : 'paves'); Lj.sol2(up - 0.5, up + 0.5, -bp, 5.35, '#bdb19b', 0.052);
        autos.push(Lj.W(ug, 2.7));
        boiteAuxLettres(...Lj.W(up - m * 0.95, 0.4 - bp), Math.PI, COUL_BOITES[k ? 6 : 1], 0); poubelle(...Lj.W(up + m * 0.95, 0.9 - bp), Math.PI, false, 0, true); poubelle(...Lj.W(up + m * 0.95, 1.8 - bp), Math.PI, true, 0, true);
        portes.push(Lj.W(up, 4.6));
        terrasse(Lj, uc - 2.4, uc + 2.2, 12.65, 14.6, !k);
      });
      Lj.haie(6.8, 7.2, 0.3, 5.2, 1.0, LAURIER); Lj.mur(6.85, 7.15, 12.6, 15.0, 1.6, NEUFS[0], '#cfc3a8');
      Lj.haie(0, 0.6, 5.4, 15.0, 1.6, HAIE); Lj.haie(13.4, 14, 5.4, 15.0, 1.6, HAIE2); Lj.haie(0, 14, 15.0, 15.6, 1.7, HAIE);
      garees.push([...autos[0], Math.PI, '#e9e6de', 0.05], [...autos[1], 0, '#8a3a32', 0.05]);
      Object.assign(lieux.garenne, { jumelees: portes, autosJ: autos });
    }

    /* -- le pavillon de l'est, tourné vers la rue ; sa cour au nord */
    terrain({ id: 'pavillon-garenne', pos: [122.9, -146.4], rot: Math.PI / 2, larg: 11.2, P: 11.6, F: 2.8, uc: 3.9, cour: [7.7, 10.8, 8.4], clot: { g: 'lames', c: NEUFS[0], cl: ANTH, cgp: ANTH, pg: 'fer', piliers: false }, g: PAVE, gT: T.paves, gris: true, jaune: true, garee: '#3b3f46', gareeV: 3.4, bal: 1.3,
      maison: { w: 7.0, d: 6.4, h: 3.0, st: 'n', mur: NEUFS[0], toit: ARD[2], ht: 3.3, porteC: '#d6a92a', volets: '#5d7d8f', chem: [[2.4, 0.4]], luc: [-1.8, 1.4], couronne: true, ouv: [{ f: 'S', u: 0.4, t: 'p' }, { f: 'S', u: 2.4, t: 'f', l: 1.1 }, { f: 'S', u: -1.9, t: 'f', l: 1.3 }, { f: 'N', u: 1.4, t: 'b' }, { f: 'N', u: -1.8, t: 'f' }, { f: 'O', u: 0, t: 'f', l: 0.9, y: 4.5, volets: null }, { f: 'E', u: 0, t: 'f', l: 0.9, y: 4.5, volets: null }] },
      cotes: { g: HA(HAIE2), g0: 0.8, d: HA(), d0: 0.8, f: HA(LAURIER, 1.6) } });

    /* -- le coin des merisiers, dans le virage : trois arbres, un banc, un massif, le panneau du quartier */
    { for (const [x, z, h] of [[113.6, -162.2, 6.4], [118.0, -163.6, 5.6], [116.2, -159.6, 6.0]]) arbre('fruitier', x, z, h, h * 0.32); banc(119.9, -160.6, Math.PI / 2); for (let k = 0; k < 6; k++) { const x = 112.6 + (k % 3) * 1.1, z = -164.9 + Math.floor(k / 3) * 0.8, c = k % 2 ? '#6b5a3e' : '#5d6b3a'; H.G.push(feuillage(S(0.4, c, x, 0.3, z, 1.1, 0.75, 1, 1), c)); } lieux.garenne.coin = [119.9, -160.6, Math.PI / 2]; }

    /* -- la résidence des Merisiers : deux étages, un hall, six logements à balcons ; ses places devant, son abri à vélos, son
       jardin derrière */
    {
      const zc = -161.3, xf = 137.6, rot = -Math.PI / 2, w = 15.4, d = 9.6, m = { x: xf + d / 2, z: zc };
      const Et = [0, 2.85, 5.7], ouv = [{ f: 'S', u: 0, t: 'p', c: ANTH }];
      for (const [k, y] of Et.entries()) {
        for (const u of [-5.0, 5.0]) { if (k) ouv.push({ f: 'S', u, y: y + 1.1, t: 'f', l: 2.2, h: 2.1 }); else ouv.push({ f: 'S', u, t: 'b', l: 2.2 }); ouv.push({ f: 'S', u: u * 0.45, y: y + 1.6, t: 'f', l: 0.9 }, { f: 'N', u, y: y + 1.55, t: 'f', l: 1.3 }, { f: 'N', u: u * 0.4, y: y + 1.55, t: 'f', l: 1.3 }); }
        if (k) ouv.push({ f: 'S', u: 0, y: y + 1.2, t: 'f', l: 1.1, h: 1.6 }); for (const f of ['E', 'O']) ouv.push({ f, u: -2.2, y: y + 1.55, t: 'f', l: 0.9 }, { f, u: 2.2, y: y + 1.55, t: 'f', l: 0.9 });
      }
      poserLogis({ w, d, h: 8.6, st: 'n', mur: NEUFS[1], toit: ARD[2], ht: 2.5, menuis: ANTH, porteC: ANTH, chem: [[-3, 0], [3, 0]], velux: [[1, -4, 0.5], [1, 4, 0.5]], ouv }, m.x, m.z, rot, 0, 'residence');
      // ce qui avance de la façade, dans son repère (u le long, v devant le nu du mur)
      const P = (u0, u1, y0, y1, v0, v1, c, ty, dest = H.G) => { const g = B(v1 - v0, y1 - y0, u1 - u0, c, xf - (v0 + v1) / 2, (y0 + y1) / 2, zc + (u0 + u1) / 2); dest.push(ty === undefined ? g : teinter(g, c, ty)); return g; };
      P(-0.95, 0.95, 0, 8.5, 0, 0.05, BOIS_CLAIR, T.bois); // (le bardage de la cage d'escalier)
      P(-0.52, 0.52, 0.1, 2.15, 0.05, 0.14, ANTH); P(-0.42, 0.42, 0.25, 2.0, 0.14, 0.16, VITRE); P(-1.3, 1.3, 2.42, 2.54, 0, 1.5, ANTH); for (const [y, h2] of [[4.05, 1.5], [6.9, 1.5]]) { P(-0.55, 0.55, y - h2 / 2, y + h2 / 2, 0.05, 0.12, ANTH); P(-0.46, 0.46, y - h2 / 2 + 0.09, y + h2 / 2 - 0.09, 0.12, 0.14, VITRE); lieux.fenetres.push([xf - 0.15, y, zc, rot, 0.9, h2 - 0.2, 1, lieux.maisons.length]); }
      for (const u of [-5.0, 5.0]) for (const y of [2.85, 5.7]) {
        P(u - 1.9, u + 1.9, y - 0.18, y, 0, 1.45, '#cdd0d3'); P(u - 1.9, u + 1.9, y + 0.95, y + 1.01, 1.38, 1.44, ANTH); for (const s of [-1, 1]) { P(u + s * 1.87 - 0.03, u + s * 1.87 + 0.03, y + 0.95, y + 1.01, 0, 1.44, ANTH); P(u + s * 1.87 - 0.03, u + s * 1.87 + 0.03, y, y + 0.98, 1.38, 1.44, ANTH); }
        for (let k = 0; k <= 24; k++) P(u - 1.86 + k * 0.155 - 0.01, u - 1.86 + k * 0.155 + 0.01, y, y + 0.96, 1.4, 1.42, ANTH, undefined, H.D); for (const s of [-1, 1]) for (let k = 1; k < 9; k++) P(u + s * 1.87 - 0.01, u + s * 1.87 + 0.01, y, y + 0.96, k * 0.155, k * 0.155 + 0.02, ANTH, undefined, H.D);
        // (ce qu'on y laisse : un pot, une table, une guirlande sur l'un d'eux)
        P(u - 1.6, u - 1.25, y, y + 0.32, 0.9, 1.25, '#9a5a3e', undefined, H.D); H.D.push(feuillage(S(0.24, BUIS, xf - 1.08, y + 0.5, zc + u - 1.42), BUIS)); if (u > 0) P(u + 0.5, u + 1.1, y + 0.62, y + 0.66, 0.4, 1.0, ANTH, undefined, H.D);
        if ((u > 0) === (y > 3)) for (let k = 0; k < 14; k++) H.D.push(S(0.035, ['#b8202a', '#d6a92a', '#e9ecef'][k % 3], xf - 1.46, y + 0.93 - 0.05 * Math.sin(k * 1.4), zc + u - 1.8 + k * 0.277));
      }
      H.G.push(B(0.34, 1.0, 1.7, '#7d838a', xf - 0.5, 1.0, zc - 2.0)); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) H.D.push(B(0.02, 0.38, 0.46, '#c9ccd1', xf - 0.68, 0.78 + j * 0.46, zc - 2.53 + i * 0.53)); boite(xf - 0.7, zc - 2.9, xf - 0.3, zc - 1.1);
      atlas.poser(384, 96, ENSEIGNE(NOMS.residence, '#7a2a24'), 2.6, 0.65, xf - 0.06, 3.0 + 5.2, zc + 0.0, rot); // (le nom, en haut de la cage d'escalier)
      // les places (perpendiculaires à la rue), le chemin du hall, l'allée le long de la façade
      const X0 = L.pt(sz(zc), D)[0], X1 = X0 + 5.4; sole(X0 - 0.05, zR0, X1, zR1, ENR, 0.04, T.enrobe, 'asphalte'); plan.push({ t: 'r', x0: X0, z0: zR0, x1: X1, z1: zR1, c: '#5d6068' });
      for (let k = 0; k <= 5; k++) H.S.push(B(4.8, 0.012, 0.1, LIGNE, X0 + 2.8, 0.046, zR0 + 0.4 + k * 2.64)); bordure(X1, zR0, X1, zR1);
      sole(X1 + 0.1, zR0 - 0.6, xf, zR1 + 1.0, TROTT, 0.1, undefined, 'paves');
      garees.push([X0 + 2.9, zR0 + 0.4 + 1.32, Math.PI / 2, '#2f4a6b', 0.04], [X0 + 2.9, zR0 + 0.4 + 3.96, -Math.PI / 2, '#d8cfa6', 0.04], [X0 + 2.9, zR0 + 0.4 + 11.88, Math.PI / 2, '#6c8f4e', 0.04]);
      for (const z of [zc - 6.6, zc + 6.4]) for (let k = 0; k < 3; k++) H.G.push(feuillage(S(0.4, k % 2 ? BUIS : '#6b5a3e', xf - 0.6, 0.4, z + (k - 1) * 0.8, 1, 0.9, 1, 1), k % 2 ? BUIS : '#6b5a3e'));
      // l'abri à vélos, au nord : un toit d'une pente sur quatre poteaux, le fond de lames de bois
      { const ax = 135.6, az = -171.4, aw = 5.0, ad = 2.2; sole(ax - aw / 2, az - ad / 2, ax + aw / 2, zR0 - 0.6, '#b4b0a7', 0.06, undefined, 'paves'); for (const sx2 of [-1, 1]) for (const sz2 of [-1, 1]) { const x = ax + sx2 * (aw / 2 - 0.1), z = az + sz2 * (ad / 2 - 0.1); H.G.push(bois(B(0.12, sz2 > 0 ? 2.4 : 2.15, 0.12, BOIS_CLAIR, x, sz2 > 0 ? 1.2 : 1.07, z), BOIS_CLAIR)); boite(x - 0.08, z - 0.08, x + 0.08, z + 0.08); }
        for (let k = 0; k < 9; k++) H.G.push(bois(B(aw - 0.2, 0.12, 0.03, BOIS_CLAIR, ax, 0.3 + k * 0.2, az - ad / 2 + 0.08), BOIS_CLAIR)); boite(ax - aw / 2, az - ad / 2, ax + aw / 2, az - ad / 2 + 0.16); H.G.push(...plaque4([[ax - aw / 2 - 0.2, 2.2, az - ad / 2 - 0.2], [ax + aw / 2 + 0.2, 2.2, az - ad / 2 - 0.2], [ax + aw / 2 + 0.2, 2.5, az + ad / 2 + 0.25], [ax - aw / 2 - 0.2, 2.5, az + ad / 2 + 0.25]], 0.08, ANTH, T.lisse)); H.LO.push(B(aw, 0.2, ad, ANTH, ax, 2.3, az)); plan.push({ t: 'b', x0: ax - aw / 2, z0: az - ad / 2, x1: ax + aw / 2, z1: az + ad / 2 });
        lieux.velos.push([ax, az + 0.05, 0, { n: 3, garnis: 4, graine: 101, y: 0.06, genres: ['ville', 'enfant', 'vae', 'vtt'] }]); }
      // derrière : la pelouse, une haie, deux arbres ; les bacs collectifs, un par couleur, au bout du stationnement
      { const Lq = lot(148.0, -152.8, 0, 4.6, 16.6); Lq.haie(4.0, 4.6, 0, 16.6, 1.5, HAIE); arbre('erable', 149.9, -158.2, 7.5, 2.3); arbre('bouleau', 150.1, -165.0, 8.2, 1.9); linge(149.0, -162.9, 149.0, -160.2); }
      for (const [k, z] of [zR0 - 1.0, zR0 - 1.8].entries()) poubelle(X1 - 1.0, z, -Math.PI / 2, k === 1, 0, true);
      Object.assign(lieux.garenne, { residence: { hall: [xf - 0.75, zc], xf, zc, boites: [xf - 1.2, zc - 2.0], X0, X1, z0: zR0, z1: zR1 } });
      repere('residence-merisiers', NOMS.residence, 'lieu', m.x, m.z);
    }

    /* -- le potager partagé, au nord de la rue, derrière le Clos : six carrés, une cabane, un composteur, un épouvantail, sa
       ganivelle de châtaignier (on l'enjambe) */
    {
      const x0 = 80.2, x1 = 95.4, z0 = -185.2, z1 = L.pt(L.s(88, -176.4), OUT)[1] - 0.15, zm = z1 - 0.1;
      const gan = (a, b, c, d2) => { const l = Math.hypot(c - a, d2 - b), n = Math.round(l / 0.22); for (let k = 0; k <= n; k++) { const t = k / n; H.D.push(bois(B(0.05, 0.92 + 0.06 * (k % 2), 0.05, BOIS3, a + (c - a) * t, 0.46, b + (d2 - b) * t), BOIS3)); } for (const y of [0.3, 0.75]) H.G.push(bois(B(Math.abs(c - a) + 0.04, 0.04, Math.abs(d2 - b) + 0.04, BOIS3, (a + c) / 2, y, (b + d2) / 2), BOIS3)); boite(Math.min(a, c) - 0.05, Math.min(b, d2) - 0.05, Math.max(a, c) + 0.05, Math.max(b, d2) + 0.05, false, 0.98); };
      gan(x0, zm, 86.6, zm); gan(88.4, zm, x1, zm); gan(x0, z0, x1, z0); gan(x0, z0, x0, zm); gan(x1, z0, x1, zm);
      sole(86.7, z0 + 0.6, 88.3, z1 + 0.1, GRAV2, 0.05, T.gravier, 'gravier');
      for (const x of [82.2, 85.2, 89.9, 92.9]) for (const z of [zm - 1.2, zm - 3.0]) { if (x > 92 && z < zm - 2) continue; potager(lot(x, z, 0, 1, 1), 0, 0, 1); }
      { const x = 93.6, z = zm - 3.4; H.G.push(bois(B(2.2, 1.95, 1.7, '#7d6b55', x, 0.97, z), '#7d6b55'), ...toit(2.2, 1.7, 0.5, ARD[1], x, 1.95, z, false, { mur: '#7d6b55', egout: 0.15, rive: 0.12, ep: 0.08 })); H.D.push(B(0.75, 1.7, 0.03, '#4a3324', x, 0.87, z + 0.86)); H.LO.push(B(2.2, 2.3, 1.7, '#7d6b55', x, 1.15, z)); boite(x - 1.1, z - 0.85, x + 1.1, z + 0.85); contact.jupe(x - 1.1, z - 0.85, x + 1.1, z + 0.85, 0.5, 0.3); plan.push({ t: 'b', x0: x - 1.1, z0: z - 0.85, x1: x + 1.1, z1: z + 0.85 }); }
      { const x = 87.5, z = z0 + 1.0; H.D.push(bois(B(0.06, 1.7, 0.06, BOIS, x, 0.85, z), BOIS), bois(B(1.2, 0.05, 0.05, BOIS, x, 1.3, z), BOIS)); H.G.push(B(0.5, 0.6, 0.2, '#8a3a32', x, 1.12, z), S(0.15, '#d9c08c', x, 1.62, z), C(0.1, 0.13, 0.16, 8, '#5d4037', x, 1.8, z), C(0.26, 0.26, 0.02, 10, '#5d4037', x, 1.73, z)); boite(x - 0.2, z - 0.2, x + 0.2, z + 0.2); }
      Object.assign(lieux.garenne, { potager: { x0, z0, x1, z1: zm, entree: [87.5, zm + 0.9], milieu: [87.5, zm - 2.1] } });
      plan.push({ t: 'r', x0, z0, x1, z1: zm, c: '#8a9a5a' }); repere('potager', NOMS.potager, 'lieu', 87.8, -182.8);
    }

    /* -- le pré commun : la sente de la route de la Garenne à la rue (à pied), l'aire de jeux derrière sa clôture basse, la
       table de pique-nique ; au sud, l'herbe et le talus (relief.js : le tremplin) restent libres */
    {
      const Ls = ligne([[96.2, -128.3], [96.2, -150], [96.2, -164], [96.6, L.pt(L.s(96.6, -174), -OUT)[1] + 0.1]]); bande(Ls, 0, Ls.lg, -0.7, 0.7, GRAV2, T.gravier, 0.045, 'gravier'); plan.push({ t: 'l', pts: Ls.P, c: '#c9b993', w: 1.6 });
      for (const [z, dx] of [[-138.4, -0.45], [-139.6, 0.45]]) { for (const s of [-0.55, 0.55]) H.G.push(bois(B(0.1, 1.0, 0.1, BOIS, 96.2 + dx + s, 0.5, z), BOIS)); H.G.push(bois(B(1.2, 0.1, 0.07, BOIS3, 96.2 + dx, 0.9, z), BOIS3), bois(B(1.2, 0.1, 0.07, BOIS3, 96.2 + dx, 0.5, z), BOIS3)); boite(96.2 + dx - 0.62, z - 0.08, 96.2 + dx + 0.62, z + 0.08, false, 0.98); }
      const x0 = 98.4, x1 = 110.4, z0 = -149.6, z1 = -142.4, POT = '#7a5a3a', zp = -146;
      sole(x0 + 0.2, z0 + 0.2, x1 - 0.2, z1 - 0.2, '#9c5a46', 0.045); H.S.push(B(4.6, 0.02, 3.4, '#5e8a4e', x0 + 2.8, 0.05, z0 + 2.2)); sole(96.8, zp - 0.7, x0 + 0.2, zp + 0.7, GRAV2, 0.045, T.gravier, 'gravier'); plan.push({ t: 'r', x0, z0, x1, z1, c: '#b0705a' });
      for (const [a, b, c, d2] of [[x0, z0, x1, z0], [x1, z0, x1, z1], [x0, z1, x1, z1], [x0, z0, x0, zp - 0.7], [x0, zp + 0.7, x0, z1]]) { const n = Math.max(1, Math.round(Math.hypot(c - a, d2 - b) / 1.6)); for (let k = 0; k <= n; k++) H.G.push(bois(B(0.1, 1.0, 0.1, POT, a + (c - a) * k / n, 0.5, b + (d2 - b) * k / n), POT)); for (const y of [0.35, 0.8]) H.G.push(bois(B(Math.abs(c - a) + 0.05, 0.07, Math.abs(d2 - b) + 0.05, '#9a7b55', (a + c) / 2, y, (b + d2) / 2), '#9a7b55')); boite(a - 0.06, b - 0.06, c + 0.06, d2 + 0.06, false, 1.0); }
      // la cabane perchée et sa glissière ; deux balançoires ; un jeu à ressort ; le banc des parents
      { const x = 108.2, z = -147.6; for (const dx of [-0.7, 0.7]) for (const dz of [-0.7, 0.7]) H.G.push(bois(B(0.12, 2.9, 0.12, POT, x + dx, 1.45, z + dz), POT)); H.G.push(bois(B(1.55, 0.08, 1.55, '#9a7b55', x, 1.4, z), '#9a7b55'), B(1.5, 0.5, 0.05, '#2f6b8f', x, 1.8, z - 0.72), B(0.05, 0.5, 1.5, '#2f6b8f', x + 0.72, 1.8, z), ...toit(1.6, 1.6, 0.8, '#c0392b', x, 2.9, z, false, { mur: '#c0392b', egout: 0.1, rive: 0.1, dessous: '#c0392b' }));
        const at = new Atelier(), a = [x - 0.75, 1.42, z], b = [x - 3.3, 0.22, z]; at.quad([a[0], a[1], z - 0.3], [b[0], b[1], z - 0.3], [b[0], b[1], z + 0.3], [a[0], a[1], z + 0.3], '#e8b923', 0, [0.4, 1, 0]); for (const s of [-0.3, 0.3]) for (const n of [1, -1]) at.quad([a[0], a[1], z + s], [b[0], b[1], z + s], [b[0], b[1] + 0.2, z + s], [a[0], a[1] + 0.2, z + s], '#e8b923', 0, [0, 0, n]); H.G.push(...at.geos()); for (const s of [-0.27, 0.27]) H.D.push(B(0.05, 0.22, 0.05, '#9aa0a6', b[0] + 0.1, 0.11, z + s)); for (let k = 1; k < 5; k++) H.D.push(bois(B(0.7, 0.05, 0.07, POT, x, 0.28 * k, z + 0.78), POT)); boite(x - 3.4, z - 0.8, x + 0.8, z + 0.85); H.LO.push(B(1.6, 3.4, 1.6, '#c0392b', x, 1.7, z)); }
      { const x = 101.6, z = -147.6; for (const s of [-1.7, 1.7]) for (const e of [-0.85, 0.85]) { const g = B(0.08, 2.4, 0.08, '#2f6b4a', 0, 0, 0, 0, 0); g.rotateX(-Math.sign(e) * 0.35); H.G.push(deplacer(g, x + s, 1.12, z + e / 2)); } H.G.push(B(3.6, 0.09, 0.09, '#2f6b4a', x, 2.25, z)); for (const dx of [-0.8, 0.8]) { H.G.push(B(0.46, 0.05, 0.2, NOIR, x + dx, 0.48, z)); for (const e of [-0.2, 0.2]) H.D.push(B(0.015, 1.76, 0.015, '#9aa0a6', x + dx + e, 1.36, z)); } boite(x - 1.9, z - 0.95, x + 1.9, z + 0.95); }
      { const x = 106.2, z = -144.0; H.G.push(C(0.14, 0.14, 0.5, 8, '#2b2b30', x, 0.25, z), B(0.8, 0.32, 0.3, '#2e86de', x, 0.68, z), S(0.18, '#2e86de', x + 0.36, 0.95, z), B(0.05, 0.05, 0.3, '#2b2b30', x + 0.2, 1.05, z)); boite(x - 0.5, z - 0.3, x + 0.5, z + 0.3); }
      banc(101.0, -143.1, Math.PI);
      { const x = 113.6, z = -148.2; H.G.push(bois(B(1.8, 0.07, 0.8, BOIS_CLAIR, x, 0.76, z), BOIS_CLAIR)); for (const s of [-0.75, 0.75]) H.G.push(bois(B(1.8, 0.06, 0.28, BOIS_CLAIR, x, 0.45, z + s), BOIS_CLAIR)); for (const s of [-0.65, 0.65]) H.G.push(bois(B(0.1, 0.74, 1.3, BOIS, x + s, 0.37, z), BOIS)); boite(x - 0.9, z - 0.9, x + 0.9, z + 0.9, false, 0.8); contact.tache(x, z, 2, 1.8, 0.28); }
      Object.assign(lieux.garenne, { jeux: { x0, z0, x1, z1, banc: [101.0, -143.1, Math.PI], porte: [x0, zp] }, sente: { x: 96.2, z0: -128.3, z1: -173 } });
      repere('pre-garenne', NOMS.pre, 'lieu', 104.4, -146); repere('sente-pre', NOMS.sente, 'rue', 96.2, -152);
      for (const [e, x, z, h] of [['erable', 99.4, -153.0, 7], ['tilleul', 133.6, -149.6, 7.4], ['chene', 121.4, -184.0 + 1.0, 0]]) if (h) arbre(e, x, z, h, h * 0.29);
    }

    /* -- l'éclairage, les plaques, le panneau du quartier, le cédez-le-passage */
    for (const [s, c, dx, dz] of [[L.s(76.5, -176), 1, 0, 1], [L.s(91, -176.4), -1, 0, -1], [sx(106.5), 1, 0, 1], [L.s(120.6, -168.9), 1, 0, 1], [sz(-158.4), -1, 1, 0], [sz(-150.4), 1, -1, 0]]) { const [x, z] = L.pt(s, c * (OUT - 0.3)); lampadaire(x, z, dx, dz, 0.12); }
    lampadaire(119.6, -130.2, 1, 0);
    {
      const plaque = (x, z, cap, y = 0) => { const nx = Math.sin(cap), nz = Math.cos(cap); atlas.poser(256, 96, PLAQUE('RUE', 'DES MERISIERS'), 0.9, 0.32, x + nx * 0.05, y + 2.55, z + nz * 0.05, cap); const f = atlas.dernier; panneau(x, z, [f], B(0.06, 2.75, 0.06, '#8d9196', x, y + 1.37, z), B(nz ? 0.92 : 0.03, 0.34, nz ? 0.03 : 0.92, '#8d9196', x + nx * 0.03, y + 2.55, z + nz * 0.03)); };
      plaque(119.8, -128.9, 0); { const [x, z] = L.pt(L.s(74.4, -175.6), -(OUT + 0.3)); plaque(x, z, -Math.PI / 2); }
      const x = 116.4, z = -129.6; atlas.poser(384, 96, ENSEIGNE(NOMS.garenne, '#5a6b3a'), 2.0, 0.5, x, 1.3, z + 0.045, 0); const f = atlas.dernier; panneau(x, z, [f], B(2.1, 0.6, 0.07, '#f4f1ea', x, 1.3, z), bois(B(0.1, 1.65, 0.1, BOIS_CLAIR, x - 0.9, 0.82, z - 0.06), BOIS_CLAIR), bois(B(0.1, 1.65, 0.1, BOIS_CLAIR, x + 0.9, 0.82, z - 0.06), BOIS_CLAIR));
      atlas.poser(96, 96, CEDEZ, 0.7, 0.7, 120.2, 2.2, -132.4 - 0.05, Math.PI); const f4 = atlas.dernier; panneau(120.2, -132.4, [f4], B(0.06, 2.6, 0.06, '#8d9196', 120.2, 1.3, -132.4));
    }
  }

  /* ================================================================ ceux qui y vivent (habitants.js : lieux.nord.quartiers)
     Leurs points (sur les trottoirs, dégagés : le banc habitants le vérifie), leurs arêtes, leurs heures ; des prénoms
     inventés ; ce qu'ils disent : textes.js, HABITANTS. */
  function gens() {
    const HH = (h, m = 0) => h * 60 + m, SEMAINE = js => js !== 0, OUVRES = (js, j) => js >= 1 && js <= 5 && !ferie(j), SAMEDI = js => js === 6, FIN = js => js === 6 || js === 0, BACS = js => js === 2 || js === 5;
    const LIBRE = (js, j) => js === 0 || js === 3 || js === 6 || vacances(j) || ferie(j), ECOLE = (js, j) => !LIBRE(js, j);
    /* -- les Hauts du Bourg */
    {
      const U = lieux.hauts, L = U.ligne, w = HAUTS.demi + 0.35, sz = z => { for (let k = 0; k < L.lg * 10; k++) if (L.pt(k / 10)[1] <= z) return k / 10; return L.lg; }, O = z => L.pt(sz(z), w), E = z => L.pt(sz(z), -w), [j0, j1] = U.jumelles;
      const zc = U.cour.portail[1];
      const N = {
        o0: O(-83.6), o1: O(zc), o2: O(-93.4), o3: O(-97.6), o4: O(-106), o5: O(-112.5), o6: O(-118.4), e0: E(-85), e1: E(j1[1]), e2: E(j0[1]), e3: E(-106.5), e4: E(-112), e5: E(-118.2),
        x0: L.pt(sz(-87.5), w), x0e: L.pt(sz(-87.5), -w), x1: O(-98.6), x1e: E(-98.6),
        c0: [74.6, zc], c1: [70.2, zc], c2: [66.2, zc], cl: [64.4, -85.25], cg: [66.5, -91.0], cb: [65.1, -88.6], art: [70.3, -89.7], artS: [70.3, -91.0],
        j1: [j1[0] - 1.1, j1[1]], j0: [j0[0] - 1.1, j0[1]], h: [U.haut[0] - 1.1, U.haut[1]], hb: [U.haut[0] - 1.1, U.banc[1]],
        v0: [79.3, -80.4], v1: [77.9, -78.5], v2: [75.6, -77.7], v3: [71.2, -77.2], ve: [69.4, -73.2], vb: [72.6, -78.0], vr: [61.4, -77.3], v4: [67.2, -76.9], v5: [67.4, -73.0],
        p0: [77.4, -106.0], p1: [75.5, -105.1], p2: [78.2, -109.2], p3: [76.8, -111.6], p4: [76.6, -108.9], pp: [79.2, -109.4], pp2: [80.0, -109.4],
      };
      const A = [['o0', 'x0'], ['x0', 'o1'], ['o1', 'o2'], ['o2', 'o3'], ['o3', 'x1'], ['x1', 'o4'], ['o4', 'o5'], ['o5', 'o6'], ['e0', 'x0e'], ['x0e', 'e1'], ['e1', 'x1e'], ['x1e', 'e2'], ['e2', 'e3'], ['e3', 'e4'], ['e4', 'e5'], ['x0', 'x0e'], ['x1', 'x1e'],
        ['o1', 'c0'], ['c0', 'c1'], ['c1', 'c2'], ['c2', 'cl'], ['c2', 'cb'], ['c1', 'artS'], ['c1', 'cg'], ['c1', 'art'], ['e1', 'j1'], ['e2', 'j0'], ['e4', 'h'], ['e3', 'hb'], ['h', 'hb'],
        ['o0', 'v0'], ['v0', 'v1'], ['v1', 'v2'], ['v2', 'v3'], ['v3', 'vb'], ['v3', 'v4'], ['v4', 'v5'], ['v5', 've'], ['v4', 'vr'], ['o4', 'p0'], ['p0', 'p1'], ['p0', 'p2'], ['p0', 'p4'], ['p4', 'p3'], ['p2', 'pp'], ['pp', 'pp2']];
      const camion = U.cour.artisan, bP = [74.42, -105.1, Math.PI / 2];
      const q = {
        nom: 'hauts', x: 80, z: -97, r: 34, loin: 80, N, A,
        gens: [
          // l'artisan (menuisier) : il charge sa camionnette le matin, la décharge le soir ; le samedi, il balaie la cour
          { id: 'tanguy', chez: 'cg', look: [{ tenue: 'salopette', haut: '#6b4a30', bas: '#4a4036', chaussures: '#2a2420', chapeau: 'bonnet', chapeauC: '#3b3f46', barbe: 'courte' }, { age: 'adulte', hiver: false }],
            prog: [{ de: HH(7, 20), a: HH(8, 30), j: OUVRES, ou: 'cg', pose: 'navette', vers: 'artS', porte: 'carton', aller: true, voiture: camion, dire: 'camionnette' }, { de: HH(17), a: HH(17, 50), j: OUVRES, ou: 'cg', pose: 'navette', vers: 'artS', porte: 'carton', voiture: camion, dire: 'retour' }, { de: HH(10), a: HH(11, 20), j: SAMEDI, ou: 'c1', pose: 'balai', cap: 0.6, dire: 'balai' }] },
          // la voisine du verger : elle taille, elle ramasse, elle parle à ses ruches ; l'après-midi, son banc
          { id: 'solange', chez: 'cl', look: [{ femme: true, tenue: 'veste', haut: '#5d6b3a', bas: '#3a3f47', bottes: true, chaussures: '#2f4a32', chapeau: null, foulard: '#c9a23a' }, { age: 'aine', hiver: false }],
            prog: [{ de: HH(9, 30), a: HH(10, 40), ou: 've', pose: 'debout', cap: Math.PI, dire: 'verger' }, { de: HH(10, 45), a: HH(11, 40), ou: 'vr', pose: 'debout', cap: Math.PI, dire: 'ruches' }, { de: HH(14, 30), a: HH(16, 20), ou: 'vb', pose: 'assis', banc: [72.62, -78.9, 0], dire: 'banc' }] },
          { id: 'aristide', chez: 'h', look: [{ tenue: 'veste', haut: '#3b3b42', bas: '#4a4036', chapeau: 'casquette', chapeauC: '#5d4037', barbe: 'moustache' }, { age: 'aine', canne: true }],
            prog: [{ de: HH(10), a: HH(12), ou: 'p1', pose: 'assis', banc: bP, dire: 'banc' }, { de: HH(14, 45), a: HH(16, 45), ou: 'p1', pose: 'assis', banc: bP, dire: 'banc' }] },
          { id: 'irene', chez: 'j1', look: [{ femme: true, tenue: 'pull', haut: '#8e2a3b', bas: '#2c3038', tablier: '#d9cdb2', chapeau: null }, { age: 'adulte' }],
            prog: [{ de: HH(8), a: HH(9, 10), j: SEMAINE, ou: 'j1', pose: 'balai', cap: -1.2, dire: 'balai' }, { de: HH(15), a: HH(16, 20), ou: 'p3', pose: 'cause', avec: 'blaise', dire: 'cause' }] },
          { id: 'blaise', chez: 'j0', look: [{ tenue: 'pull', haut: '#34495e', bas: '#5d4037', chapeau: null, lunettes: true, barbe: true }, { age: 'adulte' }],
            prog: [{ de: HH(11, 10), a: HH(11, 35), j: OUVRES, ou: 'j0', pose: 'courrier', cap: Math.PI / 2, dire: 'courrier' }, { de: HH(15), a: HH(16, 20), ou: 'p2', pose: 'cause', avec: 'irene', dire: 'cause' }] },
        ],
        flaneurs: [{ zone: [77.5, -97.5, 78.1, -92.5], de: HH(8, 30), a: HH(19) }, { zone: [74.6, -104.0, 77.2, -101.2], de: HH(13), a: HH(17, 30), oa: { age: 'aine' } }],
        oiseaux: { nid: [76.6, -108.8, 80, -104.4], perches: [[78.8, 0.82, -110.4], [79.2, 0.82, -110.3], [74.4, 0.98, -104.6], [74.4, 0.98, -105.6], [73.2, 0.12, -108.4]], n: 7 },
        chat: [{ de: HH(8, 30), a: HH(17), x: 75.8, y: 1.76, z: -91.0, h: 1.2 }, { de: HH(17), a: HH(23), x: 66.1, y: 0.44, z: -86.75, h: 0.4 }],
      };
      lieux.quartiers = [q];
    }
    /* -- la Garenne */
    {
      const U = lieux.garenne, L = U.ligne, w = MERISIERS.demi + 0.3, R = U.residence, J = U.jeux, V = lieux.vie, G = U.potager, Bx = (c, x) => U.bordX(c, x, w), near = (x, z, c) => L.pt(L.s(x, z), c * w), av = id => V[id].portillon;
      const O = (x, z) => near(x, z, 1), I = (x, z) => near(x, z, -1), pav = V['pavillon-garenne'], boi = V['maison-bois'];
      const N = {
        o1: O(82, -176.4), o2: O(88, -176.4), o3: O(96, -174), o4: O(100.5, -171.8), o4b: Bx(1, 102.2), o4c: Bx(1, 104.8), oB: Bx(1, boi.portillon[0]), oBb: Bx(1, boi.bac[0]), o5: O(114, -170.3), b1: Bx(1, U.bande[0][0]), b2: Bx(1, U.bande[1][0]), b3: [U.bande[2][0], -169.05], o6: [127.3, -169.1],
        i1: I(82, -176.4), i2: I(92, -176.4), i3: I(96.6, -174), i4: I(101.4, -171.4), j2: Bx(-1, U.jumelees[1][0]), j1: Bx(-1, U.jumelees[0][0]), i5: I(113.5, -170.3), i6: I(121.5, -168.2), i7: I(127, -158), i8: I(127, -151.4), iP: I(127, pav.portillon[1]),
        dJ1: U.jumelees[0], dJ2: U.jumelees[1], dB1: U.bande[0], dB2: U.bande[1], dB3: U.bande[2], dP: [pav.portillon[0], pav.portillon[1]], dBo: [boi.portillon[0], boi.portillon[1]],
        r0: [R.X1 + 0.75, R.zc], r1: [R.X1 + 0.75, R.z1 + 0.5], hall: [R.hall[0] - 0.35, R.zc], rb: [R.boites[0], R.boites[1]], r2: O(127, -152.9), r3: [R.X1 + 0.75, R.z1 - 2.4], bac: [R.X1 - 1.0, R.z0 - 0.0], r4: [R.X1 + 0.75, R.z0 + 1.0],
        s1: [96.2, -172.4], s2: [96.2, -160], s3: [96.2, J.porte[1]], s4: [96.2, -133], car: [94.4, -127.9], jp: [J.x0 + 0.9, J.porte[1]], jb: [J.banc[0], J.banc[1] - 0.85], jc: [104.4, -145.4], je1: [103.0, -144.6], je2: [109.4, -145.6],
        g0: G.entree, g1: G.milieu, g2: [87.5, G.milieu[1] - 0.6], cb: [U.coin[0] + 0.9, U.coin[1]], cb0: I(125.2, -162.6),
      };
      const A = [['o1', 'o2'], ['o2', 'o3'], ['o3', 'o4'], ['o4', 'o4b'], ['o4b', 'o4c'], ['o4c', 'oB'], ['oB', 'oBb'], ['oB', 'dBo'], ['o5', 'b1'], ['b1', 'b2'], ['b2', 'o6'], ['o6', 'b3'], ['b1', 'dB1'], ['b2', 'dB2'], ['b3', 'dB3'], ['oB', 'o5'], ['i1', 'i2'], ['i2', 'i3'], ['i3', 'i4'], ['i4', 'j2'], ['j2', 'j1'], ['j1', 'i5'], ['i5', 'i6'], ['i6', 'cb0'], ['cb0', 'i7'], ['cb0', 'cb'], ['i7', 'iP'], ['iP', 'i8'], ['iP', 'dP'], ['j1', 'dJ1'], ['j2', 'dJ2'],
        ['i8', 'r2'], ['r2', 'r1'], ['r1', 'r3'], ['r3', 'r0'], ['r0', 'hall'], ['r0', 'r4'], ['r4', 'bac'], ['r0', 'rb'], ['o4', 'i4'], ['o2', 'g0'], ['g0', 'g1'], ['g1', 'g2'], ['o3', 'i3'], ['i3', 's1'], ['s1', 's2'], ['s2', 's3'], ['s3', 'jp'], ['jp', 'je1'], ['je1', 'jc'], ['jc', 'je2'], ['je1', 'jb']];
      // (la chicane de la sente, contournée par l'est ; Hakim vient de la route de la Garenne)
      N.ce1 = [98.2, -137.4]; N.ce2 = [98.0, -141.2]; A.push(['car', 's4'], ['s4', 'ce1'], ['ce1', 'ce2'], ['ce2', 's3']);
      const bJ = [J.banc[0], J.banc[1], Math.PI], auto = [pav.auto0[0], pav.auto0[1]];
      lieux.quartiers.push({
        nom: 'garenne', x: 113, z: -160, r: 40, loin: 80, N, A,
        gens: [
          // les parents : Élodie au banc des jeux pendant que les enfants jouent, le courrier ; Romain sort les bacs, astique
          { id: 'elodie', chez: 'dJ1', look: [{ femme: true, tenue: 'veste', matelasse: true, haut: '#c8553d', bas: '#2c3e50', chapeau: null }, { age: 'adulte' }],
            prog: [{ de: HH(10), a: HH(11, 50), j: LIBRE, ou: 'jb', pose: 'assis', banc: bJ, dire: 'jeux' }, { de: HH(16, 45), a: HH(17, 50), j: ECOLE, ou: 'jb', pose: 'assis', banc: bJ, dire: 'jeux' }, { de: HH(8, 5), a: HH(8, 25), j: ECOLE, ou: 's4', pose: 'debout', cap: 0, dire: 'ecole' }] },
          { id: 'malo', chez: 'dJ1', look: [{ tenue: 'pull', haut: '#2e86de', bas: '#34495e', chapeau: 'bonnet', chapeauC: '#e0b12a' }, { age: 8, hiver: false }],
            prog: [{ de: HH(10), a: HH(11, 45), j: LIBRE, ou: 'je1', pose: 'navette', vers: 'je2', porte: 'ballon', dire: 'jeux' }, { de: HH(14, 30), a: HH(16, 30), j: LIBRE, ou: 'je1', pose: 'navette', vers: 'je2', porte: 'ballon', dire: 'jeux' }, { de: HH(16, 50), a: HH(17, 45), j: ECOLE, ou: 'je1', pose: 'navette', vers: 'je2', porte: 'ballon', dire: 'jeux' }] },
          { id: 'ines', chez: 'dB1', look: [{ femme: true, tenue: 'veste', matelasse: true, haut: '#8e44ad', bas: '#34495e', chapeau: 'bonnet', chapeauC: '#f1efea' }, { age: 7 }],
            prog: [{ de: HH(10, 10), a: HH(11, 40), j: LIBRE, ou: 'jc', pose: 'navette', vers: 'jp', dire: 'jeux' }, { de: HH(14, 40), a: HH(16, 20), j: LIBRE, ou: 'jc', pose: 'navette', vers: 'jp', dire: 'jeux' }] },
          { id: 'romain', chez: 'dP', look: [{ tenue: 'veste', matelasse: true, haut: '#2f5d50', bas: '#2c3038', chapeau: null, barbe: 'courte', lunettes: true }, { age: 'adulte' }],
            prog: [{ de: HH(7, 10), a: HH(7, 50), j: BACS, ou: 'dP', pose: 'navette', vers: 'iP', porte: 'sac', aller: true, dire: 'bacs' }, { de: HH(10), a: HH(11, 30), j: FIN, ou: 'dP', pose: 'balai', cap: 1.4, voiture: auto, dire: 'balai' }, { de: HH(18), a: HH(18, 40), j: SEMAINE, ou: 'i7', pose: 'debout', cap: 2.4, dire: 'soir' }] },
          // Hakim rentre du car, le soir : de la route de la Garenne à la résidence, par la sente et la rue
          { id: 'hakim', chez: 'car', look: [{ tenue: 'veste', haut: '#34495e', col: '#d9cdb2', bas: '#2c3038', chapeau: null, barbe: 'courte' }, { age: 'adulte' }], sacoche: true,
            prog: [{ de: HH(17, 40), a: HH(20), j: OUVRES, ou: 'hall', pose: 'dedans', dire: 'car' }] },
          { id: 'paulette', chez: 'hall', look: [{ femme: true, tenue: 'veste', haut: '#5f8a87', bas: '#3a3f47', chapeau: 'bonnet', chapeauC: '#8e2a3b' }, { age: 'aine', canne: true }],
            prog: [{ de: HH(10, 40), a: HH(11, 5), j: OUVRES, ou: 'rb', pose: 'courrier', cap: Math.PI / 2, dire: 'courrier' }, { de: HH(14, 30), a: HH(16, 30), ou: 'cb', pose: 'assis', banc: [U.coin[0], U.coin[1], U.coin[2]], dire: 'banc' }] },
          { id: 'mathilde', chez: 'dBo', look: [{ femme: true, tenue: 'salopette', haut: '#5d6b3a', bas: '#5d6b3a', bottes: true, chaussures: '#2f4a32', chapeau: null, foulard: '#d9812a' }, { age: 'adulte' }],
            prog: [{ de: HH(9), a: HH(10, 30), j: SEMAINE, ou: 'g2', pose: 'balai', cap: 2.0, dire: 'potager' }, { de: HH(15), a: HH(16, 45), ou: 'g1', pose: 'cause', avec: 'octave', dire: 'cause' }] },
          { id: 'octave', chez: 'dB3', look: [{ tenue: 'gilet', haut: '#6e5a44', bas: '#3b3b42', chapeau: 'beret', chapeauC: '#2a2420', barbe: true }, { age: 'aine' }],
            prog: [{ de: HH(9, 30), a: HH(10, 30), j: SEMAINE, ou: 'dB3', pose: 'balai', cap: 0.3, dire: 'balai' }, { de: HH(15), a: HH(16, 45), ou: 'g2', pose: 'cause', avec: 'mathilde', dire: 'cause' }] },
        ],
        flaneurs: [{ zone: [103.5, -170.3 - w - 0.15, 114.5, -170.3 - w + 0.1], de: HH(8, 20), a: HH(19) }, { zone: [127 - w - 0.1, -158, 127 - w + 0.1, -148.5], de: HH(9), a: HH(18, 40) }],
        oiseaux: { nid: [97.6, -156, 101.2, -151.4], perches: [[98.4, 1.04, -149.6], [101.6, 1.04, -149.6], [104.4, 1.04, -149.6], [113.0, 0.84, -148.2]], n: 6 },
        chat: [{ de: HH(9), a: HH(17, 30), x: 113.9, y: 0.82, z: -148.3, h: 0.8 }],
      });
    }
  }
}
