// L'église Saint-Vincent du bourg (Teddy, 01/12/2026 : « créer une oeuvre d'art dans l'eglise, je veux me retrouver dans
// une eglise de Loire atlantique majestueuse et authentique [...] la meilleure église intérieur et extérieure ») : une
// grande église du vignoble nantais, néo-gothique, comme on en a tant rebâti au XIXe siècle en Loire-Atlantique. Granit
// gris du pays (ses grains de mica) pour les murs, tuffeau pour les parements et les sculptures, ardoise pour les toits.
// Le plan, d'ouest en est : le clocher-porche (son portail à voussures, son tympan, son gâble, sa rose, son beffroi, sa
// flèche de pierre octogonale à lucarnes et crochets, le coq), la nef de cinq travées et ses bas-côtés, le transept, le
// chœur et son chevet à cinq pans flanqué de deux absidioles ; contreforts, arcs-boutants, pinacles à crochets, gargouilles.
// Dedans : la nef voûtée d'ogives, ses colonnes à chapiteaux feuillagés, le chœur à la voûte bleue étoilée d'or, les vitraux
// peints en code (saint Vincent et la grappe, les noces de Cana, les vendanges, des saints de l'Ouest, trois roses) dont la
// lumière colore le dallage, les rayons dans la poussière, le maître-autel et son retable doré, la chaire, les bancs, les
// stalles, les confessionnaux, les fonts baptismaux, l'orgue sur sa tribune, le chemin de croix, les statues, les ex-voto,
// la plaque aux morts, les lustres, les cierges, les lumignons, la crèche de Noël et ses sapins.
//
// Ici : le plan (EG), la construction (construireEglise : monde.js l'appelle à la place de l'ancienne petite église ; le
// dehors fondu dans le décor, le dedans un maillage à part, dessiné seulement dedans ou porte ouverte et tout près), et le
// jeu (Eglise : entrer et sortir, la caméra sous les voûtes, allumer un lumignon, s'asseoir, ceux qui y viennent, l'orgue).
// Rien n'est tiré au sort dans le tirage du monde : l'église a le sien (hasard(1874)).
import * as THREE from 'three';
import { B, C, S, fusion, teinter, deplacer, tournerY, indexer, MAT, UNI, T, SOLEIL, texturePeinte } from './modeles.js';
import { Atelier } from './engins.js';
import { dalle } from './relief.js';
import { persoPas, tirerApparence } from './perso.js';
import { Pieton } from './pieton.js';
import { EGLISE as TXT } from './textes.js';
import { $, hasard, ouvert, jourDe, heureDe, dateJeu, angle, lisse, borne, jourSemaine, HORAIRES } from './outils.js';

import { succes } from './succes.js'; // (le carnet)
/* ------------------------------------------------------------------ le plan
   L'axe de l'église le long de x (la façade à l'ouest, sur la place ; le chevet à l'est), en z = ZC. v : l'écart à l'axe
   (z - ZC, positif au sud). Le sol de l'église (Y0) est trois marches au-dessus du parvis. Les hauteurs sont celles du
   monde (y). */
const ZC = -52, Y0 = 0.45;
export const EG = {
  zc: ZC, y0: Y0,
  // le clocher-porche : x de 117 à 126,5, 9,5 m de côté, murs de 1,4 m ; le portail en avant-corps jusqu'à x = 116,2
  tour: { x0: 117, x1: 126.5, d: 4.75, ep: 1.4, xp: 116.2 },
  // la façade des bas-côtés, en retrait de la tour (son nu en x = 121,05)
  facade: 121.5,
  // les piliers de la nef (x), le transept (x de 151,5 à 161,5), le chœur (jusqu'à 167,5), le chevet (centre, rayon)
  piles: [126.5, 131.5, 136.5, 141.5, 146.5, 151.5], transept: [151.5, 161.5], choeur: 167.5, abside: 5.0,
  // demi-largeurs : la nef (axe des piliers), les bas-côtés (nu intérieur et extérieur du mur), le bras du transept
  nef: 5.0, bas: [9.6, 10.5], bras: [15.6, 16.5],
  // hauteurs : chapiteaux des piles, naissance et clé des voûtes (nef, bas-côtés), haut des murs, faîtages
  cap: 7.95, vn: [13.5, 19.95], va: [7.95, 11.3], murBas: 11.75, murHaut: 21.3, faite: 29.1, toitBas: 14.75,
  // la flèche : sa base, sa pointe ; la croix et le coq au-dessus
  fleche: [31.5, 66.0],
};
const TX0 = EG.tour.x0, TX1 = EG.tour.x1, TD = EG.tour.d, TEP = EG.tour.ep, TXP = EG.tour.xp;
const XF = EG.facade, PILES = EG.piles, XT0 = EG.transept[0], XT1 = EG.transept[1], XCH = EG.choeur, RA = EG.abside;
const VN = EG.nef, VA0 = EG.bas[0], VA1 = EG.bas[1], VB0 = EG.bras[0], VB1 = EG.bras[1];
const HAUT = EG.murHaut, BAS = EG.murBas;

// les couleurs (modeles.js : TYPES ; 31 à 39, l'église) : le granit, le tuffeau sculpté, le dallage, la dorure, la voûte
// étoilée, le marbre, le chêne ciré, l'enduit à faux joints, le vitrail vu du dehors
export const COUL = {
  granit: '#8f9094', granit2: '#9b9a97', granit3: '#7f8185', tuf: '#ddd1b6', tuf2: '#cfc2a4', dalle: '#d6ccb8', dalleN: '#3e4045',
  or: '#c9a24a', or2: '#b38a36', etoiles: '#2b4a8c', marbre: '#e9e6df', marbreR: '#8e3b36', marbreN: '#2a2b2e', chene: '#5a3a22',
  chene2: '#6b4628', enduit: '#e8dfcc', vitrail: '#2a3440',
};
const GR = COUL.granit, GR2 = COUL.granit2, GR3 = COUL.granit3, TU = COUL.tuf, TU2 = COUL.tuf2, ARD = '#5d626e', PLOMB = '#6f767d', FER = '#2b2b30';
const OR = COUL.or, OR2 = COUL.or2, CH = COUL.chene, CH2 = COUL.chene2, EN = COUL.enduit, MB = COUL.marbre, VIT = COUL.vitrail;
const BOIS_P = '#5b3a2a', CIRE = '#f2eadc', LAMPE = '#ffe1a0', ROUGE = '#7a1f24', BLEU = '#2f4f8a', BLANC = '#f2efe8';

/* ------------------------------------------------------------------ les briques de géométrie
   Un plan (face) : une origine o, un vecteur U le long du mur (horizontal), la normale N (vers dehors). Un point du plan :
   p(u, y, d) = o + U u + (0, y, 0) + N d (d : vers dehors). Les faces sont orientées par Atelier (engins.js) d'après la
   direction donnée (ext). */
const face = (o, U, N) => ({ o, U, N });
const fp = (F, u, y, d = 0) => [F.o[0] + F.U[0] * u + F.N[0] * d, y, F.o[2] + F.U[2] * u + F.N[2] * d];
const fv = (F, du, dy, dd) => [F.U[0] * du + F.N[0] * dd, dy, F.U[2] * du + F.N[2] * dd];
// un arc brisé : demi-ouverture a, rayon R (en demi-ouvertures : 1 plein cintre, 2 arc équilatéral) ; n points par moitié.
// Rend les points [u, y] de la naissance gauche (-a, 0) à la naissance droite (a, 0), en passant par la clé.
function arcBrise(a, R, n) {
  const r = R * a, cx = a - r, t1 = Math.acos(Math.min(1, (r - a) / r)), P = [];
  for (let i = 0; i <= n; i++) { const t = t1 * i / n; P.push([-(cx + r * Math.cos(t)), r * Math.sin(t)]); }
  for (let i = n - 1; i >= 0; i--) { const t = t1 * i / n; P.push([cx + r * Math.cos(t), r * Math.sin(t)]); }
  return P;
}
const flecheArc = (a, R) => { const r = R * a; return Math.sqrt(Math.max(0, 2 * r * a - a * a)); };
// la hauteur d'un arc brisé au-dessus de ses naissances, à l'écart u de son axe (0 hors de l'arc)
function hArc(a, R, u) {
  const r = R * a, cx = a - r, x = Math.abs(u);
  if (x >= a) return 0;
  return Math.sqrt(Math.max(0, r * r - (x - cx) * (x - cx)));
}
// le profil d'une voûte, normalisé : t de 0 (la clé) à 1 (la naissance), de 1 à 0 (un arc légèrement brisé)
const RV = 1.4, KV = Math.sqrt(2 * RV - 1);
const profil = t => Math.sqrt(Math.max(0, RV * RV - (Math.min(1, t) + RV - 1) ** 2)) / KV;

// Un mur plan : ses bandes verticales, de yBas(u) à yHaut(u), aux abscisses us ; les trous (fenêtres, portes) : { c, a, ys,
// yk, R } (axe, demi-largeur, appui, naissance de l'arc, rayon) ou { c, a, ys, yk, rond: true } (une rose : centre en yk,
// rayon a). d : la profondeur de la face (0 : le nu du mur), sens : 1 vers dehors, -1 vers dedans.
function paroi(at, F, us, yBas, yHaut, trous, d, sens, col, ty) {
  const ext = fv(F, 0, 0, sens);
  for (let i = 1; i < us.length; i++) {
    const u0 = us[i - 1], u1 = us[i], um = (u0 + u1) / 2;
    const b0 = yBas(u0), b1 = yBas(u1), h0 = yHaut(u0), h1 = yHaut(u1);
    // les trous qui passent ici (une porte, une rose et des baies peuvent s'empiler) : on garde le mur entre eux
    const T = trous.filter(t => um > t.c - t.a && um < t.c + t.a);
    if (!T.length) { if (h0 > b0 + 1e-4 || h1 > b1 + 1e-4) at.quad(fp(F, u0, b0, d), fp(F, u1, b1, d), fp(F, u1, h1, d), fp(F, u0, h0, d), col, ty, ext); continue; }
    const bas = (t, u) => t.rond ? t.yk - Math.sqrt(Math.max(0, t.a * t.a - (u - t.c) ** 2)) : t.ys;
    const haut = (t, u) => t.rond ? t.yk + Math.sqrt(Math.max(0, t.a * t.a - (u - t.c) ** 2)) : t.yk + hArc(t.a, t.R, u - t.c);
    T.sort((p, q) => bas(p, um) - bas(q, um));
    let c0 = b0, c1 = b1;
    for (const t of T) {
      const s0 = Math.max(c0, Math.min(h0, bas(t, u0))), s1 = Math.max(c1, Math.min(h1, bas(t, u1)));
      if (s0 > c0 + 1e-4 || s1 > c1 + 1e-4) at.quad(fp(F, u0, c0, d), fp(F, u1, c1, d), fp(F, u1, s1, d), fp(F, u0, s0, d), col, ty, ext);
      c0 = Math.max(c0, Math.min(h0, haut(t, u0))); c1 = Math.max(c1, Math.min(h1, haut(t, u1)));
    }
    if (h0 > c0 + 1e-4 || h1 > c1 + 1e-4) at.quad(fp(F, u0, c0, d), fp(F, u1, c1, d), fp(F, u1, h1, d), fp(F, u0, h0, d), col, ty, ext);
  }
}
// les abscisses d'une paroi : serrées sur les trous (arcs, roses), lâches ailleurs ; plus des points imposés
function abscisses(u0, u1, trous, plus = [], pas = 0.14) {
  const s = new Set([u0, u1, ...plus]);
  for (const t of trous) {
    const n = t.rond ? 24 : Math.max(6, Math.ceil(2 * t.a / pas));
    for (let k = 0; k <= n; k++) { const u = t.c - t.a + 2 * t.a * k / n; if (u > u0 && u < u1) s.add(+u.toFixed(4)); }
  }
  return [...s].sort((a, b) => a - b);
}
// le contour d'un trou, du bas du jambage gauche au bas du jambage droit (u, y), élargi de k (ébrasement, moulure)
function contour(t, k = 0, n = 7) {
  if (t.rond) { const P = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2; P.push([t.c + Math.cos(a) * (t.a + k), t.yk + Math.sin(a) * (t.a + k)]); } return P; }
  const a = t.a + k, arc = arcBrise(a, t.R * t.a / a, n).map(([u, y]) => [t.c + u, t.yk + y]);
  return [[t.c - a, t.ys - (k > 0 ? 0 : 0)], ...arc, [t.c + a, t.ys]];
}
// L'embrasure d'un trou : le contour à la profondeur d0, élargi de k0, relié au contour à la profondeur d1, élargi de k1
// (les jambages, l'intrados de l'arc ; l'appui en glacis si appui) ; tournée vers l'axe du trou
function embrasure(at, F, t, d0, k0, d1, k1, col, appui = true, ty) {
  const A = contour(t, k0), Bc = contour(t, k1), cy = t.rond ? t.yk : (t.ys + t.yk) / 2;
  for (let i = 1; i < A.length; i++) {
    const mu = (A[i][0] + A[i - 1][0]) / 2, my = (A[i][1] + A[i - 1][1]) / 2;
    at.quad(fp(F, A[i - 1][0], A[i - 1][1], d0), fp(F, A[i][0], A[i][1], d0), fp(F, Bc[i][0], Bc[i][1], d1), fp(F, Bc[i - 1][0], Bc[i - 1][1], d1), col, ty, fv(F, t.c - mu, cy - my, 0));
  }
  if (appui && !t.rond) at.quad(fp(F, t.c - t.a - k0, t.ys, d0), fp(F, t.c + t.a + k0, t.ys, d0), fp(F, t.c + t.a + k1, t.ys + (d1 > d0 ? -0.02 : 0.02) * 0, d1), fp(F, t.c - t.a - k1, t.ys, d1), col, ty, [0, 1, 0]);
}
// Un ruban de section rectangulaire le long d'un contour (dans le plan F) : de l'écart o0 à o1 du contour (vers dehors du
// trou), de la profondeur e0 à e1 (une moulure, un larmier, un meneau) ; ouvert aux deux bouts
function ruban(at, F, P, o0, o1, e0, e1, col, ty, centre) {
  const n = P.length, N = [];
  for (let i = 0; i < n; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], tu = b[0] - a[0], ty_ = b[1] - a[1], l = Math.hypot(tu, ty_) || 1;
    let nu = ty_ / l, ny = -tu / l;
    if (centre && nu * (P[i][0] - centre[0]) + ny * (P[i][1] - centre[1]) < 0) { nu = -nu; ny = -ny; }
    N.push([nu, ny]);
  }
  const q = (i, o, e) => fp(F, P[i][0] + N[i][0] * o, P[i][1] + N[i][1] * o, e);
  for (let i = 1; i < n; i++) {
    const nm = [(N[i][0] + N[i - 1][0]) / 2, (N[i][1] + N[i - 1][1]) / 2];
    at.quad(q(i - 1, o0, e1), q(i, o0, e1), q(i, o1, e1), q(i - 1, o1, e1), col, ty, fv(F, 0, 0, Math.sign(e1 - e0) || 1)); // la face
    at.quad(q(i - 1, o1, e0), q(i, o1, e0), q(i, o1, e1), q(i - 1, o1, e1), col, ty, fv(F, nm[0], nm[1], 0));            // le dessus
    at.quad(q(i - 1, o0, e0), q(i, o0, e0), q(i, o0, e1), q(i - 1, o0, e1), col, ty, fv(F, -nm[0], -nm[1], 0));          // le dessous
  }
}
// un polygone plan (convexe), en éventail depuis son centre
function polygone(at, P, col, ty, ext) {
  let cx = 0, cy = 0, cz = 0;
  for (const p of P) { cx += p[0]; cy += p[1]; cz += p[2]; }
  const c = [cx / P.length, cy / P.length, cz / P.length];
  for (let i = 0; i < P.length; i++) at.tri(c, P[i], P[(i + 1) % P.length], col, ty, ext);
}
// un prisme vertical à base polygonale (x, z), de y0 à y1, ses faces tournées vers dehors ; dessus et dessous si demandés
function prisme(at, P, y0, y1, col, dessus = true, dessous = false, ty) {
  let cx = 0, cz = 0;
  for (const p of P) { cx += p[0]; cz += p[1]; }
  cx /= P.length; cz /= P.length;
  for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length];
    at.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], col, ty, [(a[0] + b[0]) / 2 - cx, 0, (a[1] + b[1]) / 2 - cz]);
  }
  if (dessus) polygone(at, P.map(([x, z]) => [x, y1, z]), col, ty, [0, 1, 0]);
  if (dessous) polygone(at, P.map(([x, z]) => [x, y0, z]), col, ty, [0, -1, 0]);
}
// une pyramide (une flèche, un pinacle, un clocheton) : base polygonale (x, z) en y0, pointe (x, z) en y1
function pyramide(at, P, y0, px, pz, y1, col, ty) {
  for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length];
    at.tri([a[0], y0, a[1]], [b[0], y0, b[1]], [px, y1, pz], col, ty, [(a[0] + b[0]) / 2 - px, 0.3, (a[1] + b[1]) / 2 - pz]);
  }
}
const octo = (x, z, r, rot = Math.PI / 8, n = 8) => { const P = []; for (let i = 0; i < n; i++) { const a = rot + i / n * Math.PI * 2; P.push([x + Math.cos(a) * r, z + Math.sin(a) * r]); } return P; };
const carre = (x, z, w, d) => [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]];
// des géométries posées marquées comme détail fin (monde.js, Grille : dessinées seulement de près ; t : leur taille)
const fin = (gs, t) => { for (const g of gs) g.userData.detail = t; return gs; };

/* ------------------------------------------------------------------ pinacles, gâbles, crochets
   Le vocabulaire néo-gothique : le crochet (une feuille recourbée posée sur une arête, tous les 1,2 à 1,6 m), le fleuron
   (quatre feuilles en croix et un bouton, au sommet), le pinacle (un fût carré, ses quatre petits gâbles, son aiguille à
   crochets), le gâble (un fronton aigu au-dessus d'un portail ou d'une baie, ses rampants à crochets). Les crochets et les
   fleurons sont des détails fins (dessinés de près seulement : monde.js, Grille). */
// un crochet sur une arête : en (x, y, z), tourné vers dehors (dx, dz), de taille s
function crochet(D, x, y, z, dx, dz, s, col) {
  const l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l;
  D.push(S(s, col, x + ux * s * 0.55, y + s * 0.25, z + uz * s * 0.55, 1.05, 0.7, 1.05, 0), S(s * 0.55, col, x + ux * s * 1.15, y + s * 0.75, z + uz * s * 1.15, 1, 0.8, 1, 0));
}
// un fleuron au sommet (x, y, z), de taille s
function fleuron(D, x, y, z, s, col) {
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; D.push(S(s * 0.42, col, x + Math.cos(a) * s * 0.42, y + s * 0.35, z + Math.sin(a) * s * 0.42, 1.1, 0.55, 1.1, 0)); }
  D.push(C(s * 0.18, s * 0.26, s * 0.5, 6, col, x, y + s * 0.25, z), S(s * 0.3, col, x, y + s * 0.85, z, 1, 1.2, 1, 0));
}
// un pinacle : fût carré de côté w de y0 à y1, quatre gâbles, aiguille jusqu'à y2, crochets, fleuron ; tourné de rot
function pinacle(at, D, x, z, w, y0, y1, y2, col, rot = 0) {
  const c = Math.cos(rot), s = Math.sin(rot), Q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + (a * c - b * s) * w / 2, z + (a * s + b * c) * w / 2]);
  prisme(at, Q, y0, y1, col, false);
  // les quatre gâbles du fût, puis l'aiguille (posée un peu en retrait)
  const g = w * 0.75;
  for (let i = 0; i < 4; i++) {
    const a = Q[i], b = Q[(i + 1) % 4], mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, nx = mx - x, nz = mz - z, nl = Math.hypot(nx, nz), ex = nx / nl * 0.03, ez = nz / nl * 0.03;
    at.tri([a[0] + ex, y1, a[1] + ez], [b[0] + ex, y1, b[1] + ez], [mx + ex, y1 + g, mz + ez], col, undefined, [nx, 0, nz]);
    // le rampant du gâble, vers l'aiguille
    at.tri([a[0] + ex, y1, a[1] + ez], [mx + ex, y1 + g, mz + ez], [x, y1 + g * 0.9, z], col, undefined, [nx + (a[0] - mx), 0.6, nz + (a[1] - mz)]);
    at.tri([mx + ex, y1 + g, mz + ez], [b[0] + ex, y1, b[1] + ez], [x, y1 + g * 0.9, z], col, undefined, [nx + (b[0] - mx), 0.6, nz + (b[1] - mz)]);
    if (D) fleuron(D, mx + ex, y1 + g, mz + ez, w * 0.22, col);
  }
  const Q2 = Q.map(([qx, qz]) => [x + (qx - x) * 0.78, z + (qz - z) * 0.78]);
  pyramide(at, Q2, y1 + 0.02, x, z, y2, col);
  if (D) {
    const n = Math.max(2, Math.round((y2 - y1) / (w * 1.1)));
    for (const [qx, qz] of Q2) for (let k = 1; k < n; k++) { const u = k / n; crochet(D, qx + (x - qx) * u, y1 + (y2 - y1) * u, qz + (z - qz) * u, qx - x, qz - z, w * 0.16, col); }
    fleuron(D, x, y2 - 0.05, z, w * 0.42, col);
  }
}
// un gâble dans le plan F : base de u0 à u1 en y0, pointe en y1, épais de e, devant le nu de d ; crochets sur ses rampants,
// un fleuron au sommet
function gable(at, D, F, u0, u1, y0, y1, d, e, col, crochets = true) {
  const um = (u0 + u1) / 2, out = fv(F, 0, 0, 1);
  at.tri(fp(F, u0, y0, d + e), fp(F, u1, y0, d + e), fp(F, um, y1, d + e), col, undefined, out);
  // les rampants (le dessus), en biseau
  const l = Math.hypot(um - u0, y1 - y0);
  at.quad(fp(F, u0, y0, d + e), fp(F, um, y1, d + e), fp(F, um, y1, d), fp(F, u0, y0, d), col, undefined, fv(F, -(y1 - y0) / l, (um - u0) / l, 0));
  at.quad(fp(F, um, y1, d + e), fp(F, u1, y0, d + e), fp(F, u1, y0, d), fp(F, um, y1, d), col, undefined, fv(F, (y1 - y0) / l, (um - u0) / l, 0));
  if (D && crochets) {
    const n = Math.max(2, Math.round(l / 0.75));
    for (const s of [-1, 1]) for (let k = 1; k < n; k++) { const t = k / n, u = um + s * (um - u0) * (1 - t), y = y0 + (y1 - y0) * t, p = fp(F, u, y, d + e * 0.5), dir = fv(F, s * (y1 - y0) / l, 0.2, 0); crochet(D, p[0], p[1], p[2], dir[0], dir[2], 0.13, col); }
    const p = fp(F, um, y1, d + e * 0.5);
    fleuron(D, p[0], p[1], p[2], 0.34, col);
  }
}
// un contrefort contre le plan F, à l'abscisse u : large de w ; étages : [[y, saillie]...] du bas vers le haut, chacun fini
// par un glacis de tuffeau (colG) jusqu'à la saillie suivante (0 au dernier : il meurt dans le mur)
function contrefort(at, F, u, w, etages, col, colG) {
  let y = 0;
  for (let i = 0; i < etages.length; i++) {
    const [yh, p] = etages[i], pn = i + 1 < etages.length ? etages[i + 1][1] : 0, g = Math.min(0.5, (p - pn) * 0.8);
    const Q = [fp(F, u - w / 2, 0, 0), fp(F, u + w / 2, 0, 0), fp(F, u + w / 2, 0, p), fp(F, u - w / 2, 0, p)].map(q => [q[0], q[2]]);
    prisme(at, Q, y, yh - g, col, false);
    // le glacis : un plan incliné de la saillie p à la suivante pn, et ses deux joues
    at.quad(fp(F, u - w / 2, yh - g, p), fp(F, u + w / 2, yh - g, p), fp(F, u + w / 2, yh, pn), fp(F, u - w / 2, yh, pn), colG, undefined, fv(F, 0, p - pn, g));
    at.tri(fp(F, u - w / 2, yh - g, p), fp(F, u - w / 2, yh, pn), fp(F, u - w / 2, yh - g, pn), colG, undefined, fv(F, -1, 0, 0));
    at.tri(fp(F, u + w / 2, yh - g, p), fp(F, u + w / 2, yh, pn), fp(F, u + w / 2, yh - g, pn), colG, undefined, fv(F, 1, 0, 0));
    if (pn > 0) { const Q2 = [fp(F, u - w / 2, 0, 0), fp(F, u + w / 2, 0, 0), fp(F, u + w / 2, 0, pn), fp(F, u - w / 2, 0, pn)].map(q => [q[0], q[2]]); prisme(at, Q2, yh - g, yh, col, false); }
    y = yh;
  }
}
// une gargouille : un bec de pierre (une bête) qui sort de (x, y, z) vers (dx, dz), long de l
function gargouille(D, x, y, z, dx, dz, l, col) {
  const n = Math.hypot(dx, dz) || 1, ux = dx / n, uz = dz / n;
  const corps = C(0.16, 0.21, l, 6, col, 0, 0, 0, 'z');
  tournerY(corps, Math.atan2(ux, uz)); deplacer(corps, x + ux * l / 2, y, z + uz * l / 2);
  const tete = S(0.2, col, x + ux * (l + 0.08), y + 0.06, z + uz * (l + 0.08), 1, 0.85, 1.2, 0);
  const g1 = S(0.07, col, x + ux * (l + 0.2) + uz * 0.08, y + 0.2, z + uz * (l + 0.2) - ux * 0.08, 1, 1.6, 1, 0); // les oreilles
  const g2 = S(0.07, col, x + ux * (l + 0.2) - uz * 0.08, y + 0.2, z + uz * (l + 0.2) + ux * 0.08, 1, 1.6, 1, 0);
  const aile = B(0.06, 0.3, l * 0.5, col, x + ux * l * 0.45, y + 0.2, z + uz * l * 0.45, Math.atan2(ux, uz));
  D.push(corps, tete, g1, g2, aile);
}
// une statue (debout, drapée), haute de h, en (x, y, z), tournée de rot (regarde vers +z sans rotation) ; o : robe, manteau,
// chair, voile, nimbe, couronne (couleurs) ; attribut : 'livre', 'palme', 'grappe', 'crosse', 'enfant', 'lys', 'croix', 'epee'
function statue(L, x, y, z, rot, h, o = {}) {
  const robe = o.robe || TU, man = o.manteau || robe, chair = o.chair || robe, k = h / 1.7, G = [];
  G.push(C(0.17 * k, 0.26 * k, 1.05 * k, 8, robe, 0, 0.525 * k, 0));                 // la robe, jusqu'aux pieds
  G.push(C(0.19 * k, 0.25 * k, 0.75 * k, 8, man, 0, 0.82 * k, -0.025 * k));           // le manteau
  G.push(C(0.12 * k, 0.17 * k, 0.32 * k, 8, robe, 0, 1.28 * k, 0));                   // le buste
  G.push(S(0.105 * k, chair, 0, 1.53 * k, 0.01 * k, 0.9, 1.12, 0.95, 1));             // la tête
  if (o.voile) G.push(S(0.125 * k, o.voile, 0, 1.55 * k, -0.025 * k, 1, 1.15, 1, 1));
  G.push(C(0.05 * k, 0.07 * k, 0.4 * k, 6, man, 0.15 * k, 1.12 * k, 0.1 * k), C(0.05 * k, 0.07 * k, 0.4 * k, 6, man, -0.15 * k, 1.12 * k, 0.1 * k)); // les bras
  G.push(S(0.045 * k, chair, 0.12 * k, 0.95 * k, 0.2 * k), S(0.045 * k, chair, -0.12 * k, 0.95 * k, 0.2 * k)); // les mains
  if (o.nimbe) G.push(C(0.17 * k, 0.17 * k, 0.015 * k, 14, o.nimbe, 0, 1.6 * k, -0.08 * k, 'z'));
  if (o.couronne) G.push(C(0.09 * k, 0.08 * k, 0.07 * k, 8, o.couronne, 0, 1.67 * k, 0.01 * k));
  const at = o.attribut;
  if (at === 'livre') G.push(B(0.16 * k, 0.2 * k, 0.05 * k, o.attC || '#7a1f24', 0.04 * k, 1.0 * k, 0.24 * k, 0.2));
  if (at === 'palme') G.push(C(0.012 * k, 0.012 * k, 0.6 * k, 4, '#4f7a3a', -0.16 * k, 1.2 * k, 0.22 * k), S(0.06 * k, '#4f7a3a', -0.16 * k, 1.5 * k, 0.22 * k, 0.6, 2.2, 0.4, 0));
  if (at === 'grappe') for (let i = 0; i < 6; i++) G.push(S(0.03 * k, '#4a2a5a', 0.14 * k + (i % 2) * 0.03 * k, (1.0 - i * 0.035) * k, 0.24 * k, 1, 1, 1, 0));
  if (at === 'crosse') G.push(C(0.014 * k, 0.014 * k, 1.75 * k, 4, o.attC || OR, -0.2 * k, 0.88 * k, 0.12 * k), C(0.05 * k, 0.05 * k, 0.02 * k, 8, o.attC || OR, -0.2 * k, 1.78 * k, 0.12 * k, 'x'));
  if (at === 'lys') G.push(C(0.01 * k, 0.01 * k, 0.5 * k, 4, '#4f7a3a', 0.15 * k, 1.15 * k, 0.22 * k), S(0.05 * k, BLANC, 0.15 * k, 1.42 * k, 0.22 * k, 1, 1.3, 1, 0));
  if (at === 'croix') G.push(B(0.03 * k, 0.5 * k, 0.03 * k, o.attC || BOIS_P, 0, 1.15 * k, 0.26 * k), B(0.25 * k, 0.03 * k, 0.03 * k, o.attC || BOIS_P, 0, 1.27 * k, 0.26 * k));
  if (at === 'epee') G.push(B(0.03 * k, 0.75 * k, 0.012 * k, '#c9cdd2', -0.17 * k, 0.75 * k, 0.2 * k), B(0.14 * k, 0.03 * k, 0.03 * k, OR, -0.17 * k, 1.1 * k, 0.2 * k));
  if (at === 'enfant') { G.push(C(0.07 * k, 0.09 * k, 0.26 * k, 6, o.enfantC || BLANC, 0.1 * k, 1.1 * k, 0.18 * k), S(0.06 * k, chair, 0.1 * k, 1.29 * k, 0.18 * k, 1, 1.1, 1, 0)); if (o.nimbe) G.push(C(0.08 * k, 0.08 * k, 0.01 * k, 12, o.nimbe, 0.1 * k, 1.33 * k, 0.13 * k, 'z')); }
  for (const g of G) { if (rot) tournerY(g, rot); deplacer(g, x, y, z); L.push(g); }
}

/* ------------------------------------------------------------------ les murs et leurs baies
   Chaque mur percé : son plan (F), son épaisseur (ep : le nu intérieur à d = -ep), ses baies (trous) et le vitrail de
   chacune (v : son dessin dans l'atlas, VITRAUX ; double : deux lancettes et un oculus). La vitre est posée à d = -vit
   (l'embrasure du dehors, en tuffeau, de 0 à -vit ; l'ébrasement du dedans, plus large, de -vit à -ep). */
const FS = face([0, 0, ZC + VA1], [1, 0, 0], [0, 0, 1]), FN = face([0, 0, ZC - VA1], [1, 0, 0], [0, 0, -1]);
const FHS = face([0, 0, ZC + VN + 0.35], [1, 0, 0], [0, 0, 1]), FHN = face([0, 0, ZC - VN - 0.35], [1, 0, 0], [0, 0, -1]);
const FTO = face([TX0, 0, 0], [0, 0, 1], [-1, 0, 0]);
const FBS = face([0, 0, ZC + VB1], [1, 0, 0], [0, 0, 1]), FBN = face([0, 0, ZC - VB1], [1, 0, 0], [0, 0, -1]);
const FBO = face([XT0 - 0.45, 0, 0], [0, 0, 1], [-1, 0, 0]), FBE = face([XT1 + 0.45, 0, 0], [0, 0, 1], [1, 0, 0]);
const FFA = face([XF - 0.45, 0, 0], [0, 0, 1], [-1, 0, 0]);
// le chevet : cinq pans d'un décagone (axe des murs à RA du centre), leurs coins de -90 à 90 degrés ; le pan k entre les
// coins k et k + 1, son plan posé sur le nu extérieur (0,45 m devant l'axe)
const COINS = [0, 1, 2, 3, 4, 5].map(k => { const a = (-90 + 36 * k) * Math.PI / 180; return [XCH + RA * Math.cos(a), ZC + RA * Math.sin(a)]; });
const PANS = [0, 1, 2, 3, 4].map(k => {
  const a = COINS[k], b = COINS[k + 1], ux = b[0] - a[0], uz = b[1] - a[1], L = Math.hypot(ux, uz), am = (-72 + 36 * k) * Math.PI / 180, nx = Math.cos(am), nz = Math.sin(am);
  // (le nu extérieur est plus long que l'axe : on part du coin du polygone décalé)
  const e = 0.45 * Math.tan(18 * Math.PI / 180);
  return { F: face([a[0] + nx * 0.45 - ux / L * e, 0, a[1] + nz * 0.45 - uz / L * e], [ux / L, 0, uz / L], [nx, 0, nz]), L: L + 2 * e, Li: L - 2 * e, a: am };
});
// les absidioles : la moitié d'un octogone (quatre pans) autour de (XCH, ZC ± 7,5), axe des murs à 2,4 m : elles ferment
// les bas-côtés du chœur
const ABS = [-1, 1].map(s => { const cz = ZC + s * 7.5, P = [-90, -45, 0, 45, 90].map(d => { const a = d * Math.PI / 180; return [XCH + 2.4 * Math.cos(a), cz + 2.4 * Math.sin(a)]; }); return { s, cz, P }; });
const PANS_ABS = ABS.flatMap(A => [0, 1, 2, 3].map(k => {
  const a = A.P[k], b = A.P[k + 1], ux = b[0] - a[0], uz = b[1] - a[1], L = Math.hypot(ux, uz), am = (-67.5 + 45 * k) * Math.PI / 180, nx = Math.cos(am), nz = Math.sin(am), e = 0.35 * Math.tan(22.5 * Math.PI / 180);
  // (le pan tourné vers le chevet n'a pas de baie)
  return { F: face([a[0] + nx * 0.35 - ux / L * e, 0, a[1] + nz * 0.35 - uz / L * e], [ux / L, 0, uz / L], [nx, 0, nz]), L: L + 2 * e, s: A.s, k, cz: A.cz, aveugle: A.s > 0 ? k === 0 : k === 3 };
}));
const XB = [124, 129, 134, 139, 144, 149]; // l'axe des travées des bas-côtés
const VS = ['grisA', 'vincent', 'cana', 'vendanges', 'martin', 'clair'], VNo = ['bapteme', 'annonciation', 'nativite', 'anne', 'hilaire', 'felix'];
export const BAIES = [];
const baie = (F, ep, vit, t, v, o = {}) => { const b = { F, ep, vit, t, v, ...o }; BAIES.push(b); return b; };
for (let i = 0; i < 6; i++) {
  baie(FS, VA1 - VA0, 0.3, { c: XB[i], a: 0.95, ys: 3.4, yk: 8.6, R: 1.3 }, VS[i], { double: true });
  baie(FN, VA1 - VA0, 0.3, { c: XB[i], a: 0.95, ys: 3.4, yk: 8.6, R: 1.3 }, VNo[i], { double: true });
}
for (const x of [129, 134, 139, 144, 149, 164.5]) for (const F of [FHS, FHN]) baie(F, 0.7, 0.22, { c: x, a: 0.75, ys: 15.0, yk: 17.85, R: 1.45 }, (x / 5) % 2 < 1 ? 'grisA' : 'grisB');
for (const s of [-1, 1]) for (const F of [FBO, FBE]) baie(F, 0.9, 0.3, { c: ZC + s * 13.05, a: 1.0, ys: 5.0, yk: 15.2, R: 1.35 }, 'vigne', { double: true });
for (const F of [FBS, FBN]) {
  baie(F, 0.9, 0.3, { c: (XT0 + XT1) / 2, a: 2.6, yk: 15.6, rond: true }, F === FBS ? 'roseS' : 'roseN');
  for (const du of [-1.55, 0, 1.55]) baie(F, 0.9, 0.3, { c: (XT0 + XT1) / 2 + du, a: 0.5, ys: 5.0, yk: 10.4, R: 1.45 }, 'grisA');
}
baie(FTO, TEP, 0.35, { c: ZC, a: 2.35, yk: 16.6, rond: true }, 'roseO');
for (const F of [FS, FN]) baie(F, VA1 - VA0, 0.3, { c: 164.6, a: 0.8, ys: 3.4, yk: 8.6, R: 1.3 }, 'grisB');
PANS.forEach((P, k) => baie(P.F, 0.9, 0.3, { c: P.L / 2, a: 0.62, ys: k === 0 || k === 4 ? 15.0 : 5.2, yk: 17.6, R: 1.5 }, ['grisB', 'vierge', 'christ', 'joseph', 'grisB'][k], { pan: k }));
PANS_ABS.forEach(P => { if (!P.aveugle) baie(P.F, 0.7, 0.25, { c: P.L / 2, a: 0.36, ys: 3.4, yk: 7.6, R: 1.5 }, 'grisA'); });
for (const s of [-1, 1]) baie(FFA, 0.9, 0.3, { c: ZC + s * 7.6, a: 0.7, ys: 5.2, yk: 9.4, R: 1.4 }, 'grisB');
const trousDe = F => BAIES.filter(b => b.F === F).map(b => b.t);
// les hauteurs de la tour (étages, beffroi, parapet) et de la flèche
const TOUR_H = { bandes: [12.0, 22.0, 29.4], corniche: 37.6, parapet: 38.9, beffroi: [30.4, 35.0], horloge: 25.6 };
const XTC = (TX0 + TX1) / 2; // l'axe de la tour (x)

// Le remplage d'une baie : le meneau entre les deux lancettes et leurs arcs, l'oculus et ses quatre lobes (double) ; le
// réseau d'une rose (son cercle, ses rayons, son oculus) ; de d0 à d1 (épaisseur du remplage)
function remplage(at, b, d0, d1, col) {
  const { F, t } = b, w = 0.075;
  if (t.rond) {
    const r = t.a, n = 12, cen = [t.c, t.yk];
    const cercle = (rr, m = 36) => { const P = []; for (let i = 0; i <= m; i++) { const a = i / m * Math.PI * 2; P.push([t.c + Math.cos(a) * rr, t.yk + Math.sin(a) * rr]); } return P; };
    ruban(at, F, cercle(r * 0.3), -w, w, d0, d1, col, undefined, cen);
    ruban(at, F, cercle(r * 0.62), -w * 0.8, w * 0.8, d0, d1, col, undefined, cen);
    for (let k = 0; k < n; k++) {
      const a = k / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      ruban(at, F, [[t.c + c * r * 0.3, t.yk + s * r * 0.3], [t.c + c * r, t.yk + s * r]], -w * 0.7, w * 0.7, d0, d1, col);
      const a2 = a + Math.PI / n, c2 = Math.cos(a2), s2 = Math.sin(a2), rc = r * 0.16, cx = t.c + c2 * r * 0.81, cy = t.yk + s2 * r * 0.81;
      const P = []; for (let i = 0; i <= 14; i++) { const q = i / 14 * Math.PI * 2; P.push([cx + Math.cos(q) * rc, cy + Math.sin(q) * rc]); }
      ruban(at, F, P, -w * 0.5, w * 0.5, d0, d1, col, undefined, [cx, cy]);
    }
    return;
  }
  if (!b.double) return;
  const a2 = (t.a - w) / 2, yk = t.yk, R2 = 1.6;
  ruban(at, F, [[t.c, t.ys], [t.c, yk + 0.05]], -w, w, d0, d1, col);
  for (const s of [-1, 1]) {
    const c = t.c + s * (a2 + w), P = arcBrise(a2, R2, 6).map(([u, y]) => [c + u, yk + y]);
    ruban(at, F, P, -w * 0.8, w * 0.8, d0, d1, col, undefined, [c, yk]);
  }
  // l'oculus au-dessus des deux lancettes, et ses quatre lobes
  const hT = yk + flecheArc(t.a, t.R), hL = yk + flecheArc(a2, R2), r = Math.min(a2 * 0.95, (hT - hL) * 0.42), cy = (hT + hL) / 2;
  const P = []; for (let i = 0; i <= 24; i++) { const q = i / 24 * Math.PI * 2; P.push([t.c + Math.cos(q) * r, cy + Math.sin(q) * r]); }
  ruban(at, F, P, -w * 0.8, w * 0.8, d0, d1, col, undefined, [t.c, cy]);
  for (let k = 0; k < 4; k++) {
    const q0 = k * Math.PI / 2 + Math.PI / 4, cx = t.c + Math.cos(q0) * r * 0.5, cyy = cy + Math.sin(q0) * r * 0.5, P2 = [];
    for (let i = 0; i <= 10; i++) { const q = q0 - 1.6 + i / 10 * 3.2; P2.push([cx + Math.cos(q) * r * 0.42, cyy + Math.sin(q) * r * 0.42]); }
    ruban(at, F, P2, -w * 0.5, w * 0.5, d0, d1, col, undefined, [cx, cyy]);
  }
}

/* ------------------------------------------------------------------ dehors
   Fondu dans le décor (monde.js : bati) : X, ce qui porte son ombre ; D, les détails fins (crochets, fleurons, petits
   ornements : dessinés de près seulement) ; DG, les ornements moyens (gargouilles, statues du portail). */
function dehors(K) {
  const at = new Atelier(), atD = new Atelier(), X = [], D = [], DG = []; // (atD : les moulures et les remplages, détails fins)
  const roof = (a, b, c, d, ext, col = ARD) => at.quad(a, b, c, d, col, undefined, ext);

  /* -- les murs des bas-côtés, leur socle, leurs fenêtres, leur corniche */
  for (const F of [FS, FN]) {
    const tr = trousDe(F).filter(t => t.c < XT0);
    paroi(at, F, abscisses(XF - 0.45, XT0 - 0.45, tr, [126.5, 131.5, 136.5, 141.5, 146.5], 0.12), () => 0, () => BAS, tr, 0, 1, GR);
    X.push(B(XT0 - XF, 0.75, 0.14, GR3, (XF + XT0) / 2 - 0.45, 0.375, F.o[2] + F.N[2] * 0.07));
    // la corniche à modillons, sous l'égout du toit
    X.push(B(XT0 - XF + 0.3, 0.32, 0.36, TU, (XF + XT0) / 2 - 0.45, BAS + 0.12, F.o[2] + F.N[2] * 0.12));
    for (let x = XF + 0.1; x < XT0 - 0.6; x += 0.62) D.push(B(0.16, 0.22, 0.24, TU2, x, BAS - 0.14, F.o[2] + F.N[2] * 0.12));
  }
  // les murs du chœur (bas-côtés du chœur) et la sacristie au nord
  for (const F of [FS, FN]) {
    const tr = trousDe(F).filter(t => t.c > XT1);
    paroi(at, F, abscisses(XT1 + 0.45, XCH, tr, [], 0.12), () => 0, () => BAS, tr, 0, 1, GR);
    X.push(B(XCH - XT1 - 0.45, 0.32, 0.36, TU, (XCH + XT1 + 0.45) / 2, BAS + 0.12, F.o[2] + F.N[2] * 0.12));
  }
  // les fenêtres : l'embrasure de tuffeau, le larmier au-dessus de l'arc, la vitre (le vitrail vu du dehors), le remplage
  for (const b of BAIES) {
    const { F, t } = b;
    embrasure(at, F, t, 0.001, 0.14, -b.vit, 0, TU, true);
    if (!t.rond) {
      const P = contour(t, 0.2).slice(1, -1);
      const P2 = [[P[0][0] - 0.25, P[0][1]], ...P, [P[P.length - 1][0] + 0.25, P[P.length - 1][1]]];
      ruban(atD, F, P2, 0, 0.12, 0, 0.11, TU, undefined, [t.c, t.yk]);
    } else {
      const P = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2; P.push([t.c + Math.cos(a) * (t.a + 0.2), t.yk + Math.sin(a) * (t.a + 0.2)]); }
      ruban(atD, F, P, 0, 0.18, 0, 0.12, TU, undefined, [t.c, t.yk]);
    }
    const G = contour(t, 0).map(([u, y]) => fp(F, u, y, -b.vit));
    polygone(at, G, VIT, undefined, fv(F, 0, 0, 1));
    remplage(atD, b, -b.vit + 0.09, -b.vit - 0.05, TU);
  }

  /* -- les contreforts des bas-côtés, leurs culées, leurs pinacles et les arcs-boutants de la nef */
  for (const F of [FS, FN]) {
    const s = F === FS ? 1 : -1;
    for (const x of [126.5, 131.5, 136.5, 141.5, 146.5]) {
      contrefort(at, F, x, 0.9, [[4.6, 1.3], [8.6, 1.0], [BAS - 0.2, 0.75]], GR, TU);
      // la culée qui monte au-dessus du toit, et son pinacle
      const zc = ZC + s * (VA1 + 0.42);
      prisme(at, carre(x, zc, 0.8, 0.85), BAS - 0.2, 15.4, GR, false);
      pinacle(at, D, x, zc, 0.78, 15.4, 16.6, 19.6, TU);
      // l'arc-boutant : de la culée au mur haut de la nef, son dessus droit, son intrados en arc
      const v0 = VA1 + 0.0, v1 = VN + 0.35, n = 10, w = 0.25;
      for (let k = 0; k < n; k++) {
        const u0 = k / n, u1 = (k + 1) / n;
        const P = u => { const v = v0 + (v1 - v0) * u, yt = 15.0 + (18.0 - 15.0) * u, yb = 13.2 + (16.6 - 13.2) * u + Math.sin(u * Math.PI) * 1.25; return [v, yt, Math.min(yb, yt - 0.35)]; };
        const [va, ta, ba] = P(u0), [vb, tb, bb] = P(u1), za = ZC + s * va, zb = ZC + s * vb;
        for (const dx of [-w, w]) at.quad([x + dx, ba, za], [x + dx, bb, zb], [x + dx, tb, zb], [x + dx, ta, za], GR, undefined, [dx, 0, 0]);
        at.quad([x - w, ta, za], [x + w, ta, za], [x + w, tb, zb], [x - w, tb, zb], TU, undefined, [0, 1, 0]);
        at.quad([x - w, ba, za], [x + w, ba, za], [x + w, bb, zb], [x - w, bb, zb], GR, undefined, [0, -1, 0]);
      }
      gargouille(DG, x, BAS - 0.35, ZC + s * (VA1 + 1.25), 0, s, 0.9, TU2);
    }
  }

  /* -- les façades des bas-côtés (de part et d'autre de la tour), leurs portes latérales, leurs pignons en appentis */
  {
    const F = FFA;
    for (const s of [-1, 1]) {
      const u0 = s < 0 ? ZC - VA1 : ZC + TD, u1 = s < 0 ? ZC - TD : ZC + VA1;
      const porte = { c: ZC + s * 7.6, a: 0.75, ys: Y0, yk: 3.0, R: 1.3 }, tr = [porte, ...trousDe(F).filter(t => Math.sign(t.c - ZC) === s)];
      const toitY = u => BAS + 0.25 + (VA1 + 0.35 - Math.abs(u - ZC)) / 5.5 * (EG.toitBas - BAS - 0.25);
      paroi(at, F, abscisses(u0, u1, tr, [], 0.12), () => 0, u => Math.max(BAS, toitY(u) + 0.05), tr, 0, 1, GR);
      embrasure(at, F, porte, 0.001, 0.3, -0.45, 0, TU, false);
      polygone(at, contour(porte, 0).map(([u, y]) => fp(F, u, y, -0.45)), BOIS_P, undefined, fv(F, 0, 0, 1));
      for (const y of [1.1, 2.3]) X.push(B(0.03, 0.06, 1.2, FER, F.o[0] - 0.47, y, porte.c));
      gable(at, D, F, porte.c - 1.1, porte.c + 1.1, 3.25, 4.9, 0, 0.18, TU);
      // le rampant du pignon, couvert de tuffeau
      for (let k = 0; k < 8; k++) { const ua = u0 + (u1 - u0) * k / 8, ub = u0 + (u1 - u0) * (k + 1) / 8; at.quad(fp(F, ua, toitY(ua) + 0.05, 0.12), fp(F, ub, toitY(ub) + 0.05, 0.12), fp(F, ub, toitY(ub) + 0.3, 0.12), fp(F, ua, toitY(ua) + 0.3, 0.12), TU, undefined, fv(F, 0, 0, 1)); }
      contrefort(at, F, ZC + s * (VA1 - 0.45), 0.9, [[4.6, 1.3], [8.6, 1.0], [BAS - 0.2, 0.7]], GR, TU);
      contrefort(at, s < 0 ? FN : FS, XF, 0.9, [[4.6, 1.3], [8.6, 1.0], [BAS - 0.2, 0.7]], GR, TU);
      pinacle(at, D, XF - 0.9, ZC + s * (VA1 + 0.9), 0.85, BAS - 0.2, BAS + 1.2, BAS + 4.2, TU);
    }
  }

  /* -- les toits des bas-côtés (appentis), de la nef, du transept, du chœur, du chevet, des absidioles */
  {
    const yE = BAS + 0.25, yH = EG.toitBas;
    for (const s of [-1, 1]) {
      const ve = ZC + s * (VA1 + 0.38), vh = ZC + s * (VN + 0.35);
      for (const [x0, x1] of [[XF - 0.6, XT0 - 0.45], [XT1 + 0.45, XCH + 0.05]]) {
        roof([x0, yE, ve], [x1, yE, ve], [x1, yH, vh], [x0, yH, vh], [0, 1, s * 0.5]);
        roof([x0, yE - 0.12, ve], [x1, yE - 0.12, ve], [x1, yE, ve], [x0, yE, ve], [0, 0, s], PLOMB);
        X.push(B(x1 - x0, 0.12, 0.18, PLOMB, (x0 + x1) / 2, yH - 0.02, vh + s * 0.08));
      }
    }
    // la nef et le chœur : deux pans, de la tour au chevet
    const yE2 = HAUT + 0.3, vE = VN + 0.75, yF = EG.faite;
    for (const s of [-1, 1]) {
      roof([TX1, yE2, ZC + s * vE], [XCH, yE2, ZC + s * vE], [XCH, yF, ZC], [TX1, yF, ZC], [0, 1, s * 0.8]);
      roof([TX1, yE2 - 0.15, ZC + s * vE], [XCH, yE2 - 0.15, ZC + s * vE], [XCH, yE2, ZC + s * vE], [TX1, yE2, ZC + s * vE], [0, 0, s], PLOMB);
      X.push(B(XCH - TX1, 0.36, 0.42, TU, (TX1 + XCH) / 2, HAUT + 0.12, ZC + s * (VN + 0.5)));
      for (let x = TX1 + 0.4; x < XCH; x += 0.7) D.push(B(0.16, 0.24, 0.26, TU2, x, HAUT - 0.16, ZC + s * (VN + 0.47)));
    }
    X.push(B(XCH - TX1, 0.14, 0.2, PLOMB, (TX1 + XCH) / 2, yF + 0.05, ZC));
    for (let x = TX1 + 1; x < XCH; x += 1.5) D.push(S(0.12, PLOMB, x, yF + 0.22, ZC, 0.7, 1.4, 0.7, 0)); // la crête de faîtage
    // le transept : deux pans le long de z, du faîtage de la nef aux pignons
    const xm = (XT0 + XT1) / 2, xE = (XT1 - XT0) / 2 + 0.4;
    for (const sv of [-1, 1]) for (const s of [-1, 1]) {
      const z0 = ZC + sv * 0.0, z1 = ZC + sv * (VB1 + 0.3);
      roof([xm + s * xE, yE2, z0], [xm + s * xE, yE2, z1], [xm, yF, z1], [xm, yF, z0], [s * 0.8, 1, 0]);
      roof([xm + s * xE, yE2 - 0.15, z0], [xm + s * xE, yE2 - 0.15, z1], [xm + s * xE, yE2, z1], [xm + s * xE, yE2, z0], [s, 0, 0], PLOMB);
      X.push(B(0.42, 0.36, VB1 - VA1, TU, xm + s * (xE - 0.25), HAUT + 0.12, ZC + sv * (VA1 + VB1) / 2));
    }
    // le chevet : cinq pans en demi-cône jusqu'au faîtage
    const rE = RA + 0.9;
    for (let k = 0; k < 5; k++) {
      const a0 = (-90 + 36 * k) * Math.PI / 180, a1 = (-54 + 36 * k) * Math.PI / 180, k0 = rE / Math.cos(18 * Math.PI / 180) * (k === 0 || k === 4 ? 1 : 1);
      const P0 = [XCH + Math.cos(a0) * (k === 0 ? rE : k0), yE2, ZC + Math.sin(a0) * (k === 0 ? rE : k0)], P1 = [XCH + Math.cos(a1) * (k === 4 ? rE : k0), yE2, ZC + Math.sin(a1) * (k === 4 ? rE : k0)];
      at.tri(P0, P1, [XCH, yF, ZC], ARD, undefined, [Math.cos((a0 + a1) / 2), 0.8, Math.sin((a0 + a1) / 2)]);
      at.quad([P0[0], yE2 - 0.15, P0[2]], [P1[0], yE2 - 0.15, P1[2]], P1, P0, PLOMB, undefined, [Math.cos((a0 + a1) / 2), 0, Math.sin((a0 + a1) / 2)]);
    }
    // les absidioles : trois pans en demi-cône, sous l'égout des bas-côtés
    for (const A of ABS) {
      const r = 2.4 + 0.75;
      for (let k = 0; k < 4; k++) {
        const a0 = (-90 + 45 * k) * Math.PI / 180, a1 = (-45 + 45 * k) * Math.PI / 180, q0 = k === 0 ? r : r / Math.cos(22.5 * Math.PI / 180), q1 = k === 3 ? r : r / Math.cos(22.5 * Math.PI / 180);
        const P0 = [XCH + Math.cos(a0) * q0, yE, A.cz + Math.sin(a0) * q0], P1 = [XCH + Math.cos(a1) * q1, yE, A.cz + Math.sin(a1) * q1];
        at.tri(P0, P1, [XCH, yE + 1.7, A.cz], ARD, undefined, [Math.cos((a0 + a1) / 2), 0.8, Math.sin((a0 + a1) / 2)]);
        at.quad([P0[0], yE - 0.12, P0[2]], [P1[0], yE - 0.12, P1[2]], P1, P0, PLOMB, undefined, [Math.cos((a0 + a1) / 2), 0, Math.sin((a0 + a1) / 2)]);
      }
      // au-dessus de l'absidiole, le mur qui ferme le bout du toit du bas-côté du chœur
      const Fx = face([XCH, 0, 0], [0, 0, 1], [1, 0, 0]), u0 = A.s > 0 ? ZC + VN + 0.35 : ZC - VA1 - 0.38, u1 = A.s > 0 ? ZC + VA1 + 0.38 : ZC - VN - 0.35;
      const toitY = u => yE + (VA1 + 0.38 - Math.abs(u - ZC)) / (VA1 + 0.38 - VN - 0.35) * (EG.toitBas - yE);
      paroi(at, Fx, abscisses(u0, u1, [], [], 0.5), () => BAS - 0.2, u => toitY(u), [], 0, 1, GR);
    }
  }

  /* -- les murs hauts de la nef et du chœur (au-dessus des toits des bas-côtés), leurs fenêtres hautes */
  for (const F of [FHS, FHN]) {
    const tr = trousDe(F);
    for (const [u0, u1] of [[TX1, XT0], [XT1, XCH]]) paroi(at, F, abscisses(u0, u1, tr.filter(t => t.c > u0 && t.c < u1), [131.5, 136.5, 141.5, 146.5], 0.1), () => EG.toitBas - 0.1, () => HAUT, tr, 0, 1, GR);
  }

  /* -- le transept : ses bras, leurs murs, leurs pignons, leurs roses */
  for (const sv of [-1, 1]) {
    const Fe = sv > 0 ? FBS : FBN, tr = trousDe(Fe);
    paroi(at, Fe, abscisses(XT0 - 0.45, XT1 + 0.45, tr, [], 0.12), () => 0, () => HAUT, tr, 0, 1, GR);
    // le pignon, son rampant couvert, la croix au sommet
    const xm = (XT0 + XT1) / 2, e = (XT1 - XT0) / 2 + 0.45;
    for (let k = 0; k < 12; k++) {
      const ua = XT0 - 0.45 + 2 * e * k / 12, ub = XT0 - 0.45 + 2 * e * (k + 1) / 12, yA = HAUT + (EG.faite - HAUT) * (1 - Math.abs(ua - xm) / e), yB = HAUT + (EG.faite - HAUT) * (1 - Math.abs(ub - xm) / e);
      at.quad(fp(Fe, ua, HAUT, 0), fp(Fe, ub, HAUT, 0), fp(Fe, ub, yB, 0), fp(Fe, ua, yA, 0), GR, undefined, fv(Fe, 0, 0, 1));
      at.quad(fp(Fe, ua, yA, 0.12), fp(Fe, ub, yB, 0.12), fp(Fe, ub, yB + 0.32, 0.12), fp(Fe, ua, yA + 0.32, 0.12), TU, undefined, fv(Fe, 0, 0, 1));
    }
    const pc = fp(Fe, xm, EG.faite + 0.3, 0.05);
    X.push(B(0.22, 1.6, 0.22, TU, pc[0], pc[1] + 0.8, pc[2]), B(0.9, 0.2, 0.22, TU, pc[0], pc[1] + 1.15, pc[2]));
    // une petite rose aveugle dans le pignon (un oculus de tuffeau)
    { const P = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2; P.push([xm + Math.cos(a) * 0.9, 24.3 + Math.sin(a) * 0.9]); } ruban(at, Fe, P, 0, 0.16, 0, 0.12, TU, undefined, [xm, 24.3]); }
    // les murs ouest et est du bras (au-dessus des toits des bas-côtés), leurs grandes baies
    for (const Fw of [FBO, FBE]) {
      const t2 = trousDe(Fw).filter(t => Math.sign(t.c - ZC) === sv), ua = sv > 0 ? ZC + VN + 0.35 : ZC - VB1, ub = sv > 0 ? ZC + VB1 : ZC - VN - 0.35;
      const yb = u => { const v = Math.abs(u - ZC); return v >= VA1 + 0.35 ? 0 : Math.max(0, EG.toitBas - 0.1 - (v - VN - 0.35) / (VA1 - VN) * (EG.toitBas - BAS - 0.25)); };
      paroi(at, Fw, abscisses(ua, ub, t2, [ZC + sv * (VA1 + 0.35)], 0.12), yb, () => HAUT, t2, 0, 1, GR);
    }
    // les contreforts d'angle et leurs pinacles
    for (const x of [XT0, XT1]) {
      contrefort(at, Fe, x, 0.95, [[5, 1.35], [12, 1.05], [19, 0.75]], GR, TU);
      const Fw = x === XT0 ? FBO : FBE;
      contrefort(at, Fw, ZC + sv * (VB1 - 0.5), 0.95, [[5, 1.35], [12, 1.05], [19, 0.75]], GR, TU);
      const px = x + (x === XT0 ? -0.75 : 0.75), pz = ZC + sv * (VB1 + 0.75);
      prisme(at, carre(px, pz, 0.85, 0.85), 19, HAUT + 0.4, GR, false);
      pinacle(at, D, px, pz, 0.85, HAUT + 0.4, HAUT + 1.8, HAUT + 5.2, TU);
      gargouille(DG, px, HAUT - 0.1, pz, x === XT0 ? -1 : 1, sv, 0.9, TU2);
    }
  }

  /* -- le chevet : ses cinq pans, ses grandes baies, ses contreforts ; les absidioles */
  PANS.forEach((P, k) => {
    const tr = trousDe(P.F);
    const yb = k === 0 || k === 4 ? (u => u < P.L * 0.55 === (k === 0) ? 0 : 0) : () => 0;
    paroi(at, P.F, abscisses(0, P.L, tr, [], 0.1), yb, () => HAUT, tr, 0, 1, GR);
    X.push(B(P.L, 0.75, 0.14, GR3, 0, 0, 0)); X.pop(); // (le socle est posé avec les contreforts)
    const m = fp(P.F, P.L / 2, HAUT + 0.12, 0.12);
    X.push(tournerY(B(P.L + 0.1, 0.36, 0.42, TU, 0, 0, 0), Math.atan2(P.F.U[0], P.F.U[2]) - Math.PI / 2));
    deplacer(X[X.length - 1], m[0], m[1], m[2]);
  });
  for (let k = 1; k <= 4; k++) {
    const a = (-90 + 36 * k) * Math.PI / 180, nx = Math.cos(a), nz = Math.sin(a), o = [XCH + nx * (RA + 0.45), 0, ZC + nz * (RA + 0.45)];
    const F = face(o, [-nz, 0, nx], [nx, 0, nz]);
    contrefort(at, F, 0, 0.9, [[5.5, 1.5], [12, 1.15], [18.5, 0.8]], GR, TU);
    const px = o[0] + nx * 0.5, pz = o[2] + nz * 0.5;
    prisme(at, carre(px, pz, 0.8, 0.8), 18.5, HAUT + 0.4, GR, false);
    pinacle(at, D, px, pz, 0.8, HAUT + 0.4, HAUT + 1.7, HAUT + 4.8, TU, a);
    gargouille(DG, px, HAUT - 0.1, pz, nx, nz, 0.85, TU2);
  }
  PANS_ABS.forEach(P => { const tr = trousDe(P.F); paroi(at, P.F, abscisses(0, P.L, tr, [], 0.1), () => 0, () => BAS + 0.3, tr, 0, 1, GR); });

  /* -- la sacristie, au nord du chœur : un petit bâtiment de granit, son toit à croupes, sa porte */
  {
    const x0 = XT1 + 0.6, x1 = XCH - 0.3, z0 = ZC - VA1 - 4.2, z1 = ZC - VA1, h = 5.0;
    prisme(at, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], 0, h, GR, false);
    X.push(B(x1 - x0 + 0.3, 0.25, z1 - z0 + 0.3, TU, (x0 + x1) / 2, h + 0.1, (z0 + z1) / 2));
    const xm = (x0 + x1) / 2;
    roof([x0 - 0.2, h + 0.2, z0 - 0.2], [x1 + 0.2, h + 0.2, z0 - 0.2], [x1 - 1.6, h + 2.2, (z0 + z1) / 2], [x0 + 1.6, h + 2.2, (z0 + z1) / 2], [0, 1, -0.8]);
    at.tri([x0 - 0.2, h + 0.2, z0 - 0.2], [x0 + 1.6, h + 2.2, (z0 + z1) / 2], [x0 - 0.2, h + 0.2, z1], ARD, undefined, [-0.8, 1, 0]);
    at.tri([x1 + 0.2, h + 0.2, z0 - 0.2], [x1 + 0.2, h + 0.2, z1], [x1 - 1.6, h + 2.2, (z0 + z1) / 2], ARD, undefined, [0.8, 1, 0]);
    X.push(B(1.0, 2.2, 0.08, BOIS_P, x1 - 1.4, 1.1, z0 - 0.04), B(1.2, 0.18, 0.12, TU, x1 - 1.4, 2.3, z0 - 0.06), B(0.7, 1.0, 0.06, VIT, xm - 0.6, 2.6, z0 - 0.03), B(0.86, 0.12, 0.14, TU, xm - 0.6, 2.06, z0 - 0.07));
  }

  /* -- la tour : ses quatre faces, son portail, sa rose, son horloge, son beffroi, sa corniche, son parapet, ses pinacles,
     ses gâbles de couronnement ; la flèche de pierre, ses lucarnes, ses crochets, la croix et le coq */
  {
    const HT = TOUR_H.corniche, Fo = FTO;
    const Fn = face([0, 0, ZC - TD], [1, 0, 0], [0, 0, -1]), Fs = face([0, 0, ZC + TD], [1, 0, 0], [0, 0, 1]), Fe = face([TX1, 0, 0], [0, 0, 1], [1, 0, 0]);
    const bef = c => [{ c: c - 1.15, a: 0.72, ys: TOUR_H.beffroi[0], yk: TOUR_H.beffroi[1], R: 1.5 }, { c: c + 1.15, a: 0.72, ys: TOUR_H.beffroi[0], yk: TOUR_H.beffroi[1], R: 1.5 }];
    const portail = { c: ZC, a: 1.62, ys: 0, yk: 4.3, R: 1.25 };
    // l'ouest : le portail (sous l'avant-corps), la rose, le beffroi
    const trO = [portail, ...trousDe(Fo), ...bef(ZC)];
    paroi(at, Fo, abscisses(ZC - TD, ZC + TD, trO, [], 0.12), () => 0, () => HT, trO, 0, 1, GR);
    for (const F of [Fn, Fs]) {
      const tr = bef(XTC);
      // au-dessus du toit du bas-côté seulement à l'est de la façade
      paroi(at, F, abscisses(TX0, TX1, tr, [XF - 0.45], 0.12), u => u > XF - 0.45 ? EG.toitBas - 0.1 : 0, () => HT, tr, 0, 1, GR);
    }
    { const tr = bef(ZC); paroi(at, Fe, abscisses(ZC - TD, ZC + TD, tr, [], 0.12), u => 21.6 + (EG.faite - 21.6) * (1 - Math.abs(u - ZC) / (VN + 0.75)) - 0.2, () => HT, tr, 0, 1, GR); }
    // les bandeaux qui marquent les étages, la corniche, le parapet
    for (const y of TOUR_H.bandes) X.push(...[[0, -TD - 0.08, 2 * TD + 0.32, 0.26], [0, TD + 0.08, 2 * TD + 0.32, 0.26]].map(([, z]) => B(TX1 - TX0 + 0.32, 0.24, 0.26, TU, XTC, y, ZC + z)), B(0.26, 0.24, 2 * TD + 0.32, TU, TX0 - 0.08, y, ZC), B(0.26, 0.24, 2 * TD + 0.32, TU, TX1 + 0.08, y, ZC));
    X.push(B(TX1 - TX0 + 0.7, 0.45, 2 * TD + 0.7, TU, XTC, HT + 0.2, ZC));
    // le parapet ajouré (une rangée de quatre-feuilles), posé sur la corniche
    for (const [cx, cz, w, d] of [[XTC, ZC - TD - 0.1, TX1 - TX0 + 0.5, 0.22], [XTC, ZC + TD + 0.1, TX1 - TX0 + 0.5, 0.22], [TX0 - 0.1, ZC, 0.22, 2 * TD + 0.5], [TX1 + 0.1, ZC, 0.22, 2 * TD + 0.5]]) {
      X.push(B(w, 0.22, d, TU, cx, HT + 0.53, cz), B(w + 0.06, 0.16, d + 0.06, TU, cx, TOUR_H.parapet - 0.08, cz));
      const n = Math.round(Math.max(w, d) / 0.55), L = Math.max(w, d);
      for (let i = 0; i <= n; i++) { const u = -L / 2 + L * i / n; X.push(w > d ? B(0.09, 0.62, 0.2, TU, cx + u, HT + 0.95, cz) : B(0.2, 0.62, 0.09, TU, cx, HT + 0.95, cz + u)); if (i < n) D.push(w > d ? C(0.13, 0.13, 0.06, 8, TU, cx + u + L / n / 2, HT + 0.95, cz, 'z') : C(0.13, 0.13, 0.06, 8, TU, cx, HT + 0.95, cz + u + L / n / 2, 'x')); }
    }
    // les gâbles de couronnement au-dessus du beffroi, sur les quatre faces
    gable(at, D, Fo, ZC - 2.4, ZC + 2.4, HT - 0.4, HT + 3.6, 0, 0.3, TU);
    gable(at, D, Fe, ZC - 2.4, ZC + 2.4, HT - 0.4, HT + 3.6, 0, 0.3, TU);
    gable(at, D, Fn, XTC - 2.4, XTC + 2.4, HT - 0.4, HT + 3.6, 0, 0.3, TU);
    gable(at, D, Fs, XTC - 2.4, XTC + 2.4, HT - 0.4, HT + 3.6, 0, 0.3, TU);
    // les baies du beffroi : leurs embrasures, les abat-sons, le meneau central
    for (const [F, c] of [[Fo, ZC], [Fe, ZC], [Fn, XTC], [Fs, XTC]]) {
      for (const t of bef(c)) {
        embrasure(at, F, t, 0.001, 0.16, -0.9, 0.0, TU, true);
        const P = contour(t, 0.22).slice(1, -1);
        ruban(at, F, [[P[0][0] - 0.2, P[0][1]], ...P, [P[P.length - 1][0] + 0.2, P[P.length - 1][1]]], 0, 0.12, 0, 0.12, TU, undefined, [t.c, t.yk]);
        polygone(at, contour(t, 0).map(([u, y]) => fp(F, u, y, -1.2)), '#1d1f24', undefined, fv(F, 0, 0, 1));
        for (let y = t.ys + 0.25; y < t.yk + 0.5; y += 0.42) {
          const p = fp(F, t.c, y, -0.6), g = B(2 * t.a, 0.04, 0.5, '#4a4f58', 0, 0, 0);
          g.rotateX(0.55); tournerY(g, Math.atan2(F.U[0], F.U[2]) - Math.PI / 2); deplacer(g, p[0], p[1], p[2]); X.push(g);
        }
      }
      const pm = fp(F, c, (TOUR_H.beffroi[0] + TOUR_H.beffroi[1]) / 2, -0.25);
      X.push(C(0.17, 0.17, TOUR_H.beffroi[1] - TOUR_H.beffroi[0], 8, TU, pm[0], pm[1], pm[2]));
    }
    // les contreforts d'angle de l'ouest, à retraites
    const et = [[12, 1.4], [22, 1.1], [29.4, 0.85], [HT - 0.2, 0.55]];
    for (const s of [-1, 1]) {
      contrefort(at, Fo, ZC + s * (TD - 0.55), 1.1, et, GR, TU);
      contrefort(at, s < 0 ? Fn : Fs, TX0 + 0.55, 1.1, et, GR, TU);
    }
    // les clochetons des quatre angles : octogonaux, ajourés d'arcatures peintes, leurs aiguilles à crochets
    for (const [cx, cz] of [[TX0 + 0.35, ZC - TD + 0.35], [TX0 + 0.35, ZC + TD - 0.35], [TX1 - 0.35, ZC - TD + 0.35], [TX1 - 0.35, ZC + TD - 0.35]]) {
      prisme(at, octo(cx, cz, 0.78), HT + 0.4, HT + 3.4, TU, false);
      for (let k = 0; k < 8; k++) { const a = Math.PI / 8 + k * Math.PI / 4 + Math.PI / 8, p = [cx + Math.cos(a) * 0.73, cz + Math.sin(a) * 0.73]; X.push(B(0.12, 1.6, 0.12, '#1d1f24', p[0], HT + 2.1, p[1], -a)); }
      X.push(C(0.86, 0.86, 0.18, 8, TU, cx, HT + 3.45, cz, 'y', Math.PI / 8));
      pyramide(at, octo(cx, cz, 0.7), HT + 3.5, cx, cz, HT + 7.9, TU);
      const P = octo(cx, cz, 0.7);
      for (const [qx, qz] of P) for (let k = 1; k < 4; k++) { const u = k / 4; crochet(D, qx + (cx - qx) * u, HT + 3.5 + 4.4 * u, qz + (cz - qz) * u, qx - cx, qz - cz, 0.11, TU); }
      fleuron(D, cx, HT + 7.85, cz, 0.32, TU);
    }
    // la flèche : huit pans de granit, deux bagues, quatre grandes lucarnes aux faces cardinales, quatre petites aux faces
    // diagonales, des crochets sur les huit arêtes, le fleuron, la croix de fer et le coq doré
    const yF0 = EG.fleche[0], yF1 = EG.fleche[1], rF = 4.05, base = octo(XTC, ZC, rF, Math.PI / 8);
    X.push(C(rF + 0.15, rF + 0.25, 0.6, 8, GR2, XTC, yF0 + 0.1, ZC, 'y', Math.PI / 8));
    pyramide(at, base, yF0 + 0.4, XTC, ZC, yF1, GR2);
    const rAt = y => rF * (yF1 - y) / (yF1 - yF0 - 0.4);
    for (const y of [47.5, 58.0]) X.push(C(rAt(y) + 0.12, rAt(y - 0.4) + 0.14, 0.4, 8, TU, XTC, y, ZC, 'y', Math.PI / 8));
    for (const [y0, w, hh, diag] of [[yF0 + 1.0, 1.5, 2.6, 0], [49.5, 1.0, 1.8, 1]]) {
      for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 2 + (diag ? Math.PI / 4 : 0), nx = Math.cos(a), nz = Math.sin(a), r0 = rAt(y0) * Math.cos(Math.PI / 8);
        const F = face([XTC + nx * (r0 + 0.25), 0, ZC + nz * (r0 + 0.25)], [-nz, 0, nx], [nx, 0, nz]);
        const ouv = { c: 0, a: w * 0.32, ys: y0 + 0.3, yk: y0 + hh * 0.62, R: 1.4 };
        paroi(at, F, abscisses(-w / 2, w / 2, [ouv], [], 0.08), () => y0, () => y0 + hh, [ouv], 0, 1, GR2);
        polygone(at, contour(ouv, 0).map(([u, y]) => fp(F, u, y, -0.25)), '#1d1f24', undefined, fv(F, 0, 0, 1));
        for (const s of [-1, 1]) { const q0 = fp(F, s * w / 2, y0, 0), q1 = fp(F, s * w / 2, y0 + hh, 0), q2 = fp(F, s * w / 2, y0 + hh, -1.2), q3 = fp(F, s * w / 2, y0, -1.2); at.quad(q0, q1, q2, q3, GR2, undefined, fv(F, s, 0, 0)); }
        gable(at, D, F, -w / 2 - 0.08, w / 2 + 0.08, y0 + hh, y0 + hh + w * 1.15, 0, 0.16, TU);
        for (const s of [-1, 1]) { const g0 = fp(F, s * w / 2, y0 + hh, 0.08), g1 = fp(F, 0, y0 + hh + w * 1.15, 0.08), g2 = fp(F, 0, y0 + hh + w * 1.0, -1.3), g3 = fp(F, s * w / 2, y0 + hh, -1.3); at.quad(g0, g1, g2, g3, ARD, undefined, [nx * 0.3 + F.U[0] * s, 0.8, nz * 0.3 + F.U[2] * s]); }
      }
    }
    for (const [qx, qz] of base) {
      const n = 20;
      for (let k = 1; k < n; k++) { const u = k / n, y = yF0 + 0.4 + (yF1 - yF0 - 0.4) * u; if (y > 70.5) continue; crochet(D, qx + (XTC - qx) * u, y, qz + (ZC - qz) * u, qx - XTC, qz - ZC, 0.19 * (1 - u * 0.5), GR2); }
    }
    X.push(C(0.3, 0.42, 0.5, 8, TU, XTC, yF1 - 0.2, ZC));
    fleuron(DG, XTC, yF1 + 0.05, ZC, 0.95, TU);
    X.push(B(0.13, 2.6, 0.13, FER, XTC, yF1 + 2.2, ZC), B(1.3, 0.12, 0.12, FER, XTC, yF1 + 2.7, ZC), S(0.11, OR, XTC, yF1 + 1.0, ZC));
    // le coq : le corps, la queue en éventail, la crête (doré)
    X.push(S(0.3, OR, XTC, yF1 + 3.75, ZC, 1.4, 0.8, 0.45, 0), S(0.16, OR, XTC + 0.36, yF1 + 4.0, ZC, 1, 1, 0.6, 0), B(0.42, 0.5, 0.05, OR, XTC - 0.38, yF1 + 4.0, ZC, 0), B(0.08, 0.14, 0.04, OR2, XTC + 0.4, yF1 + 4.2, ZC), B(0.05, 0.3, 0.05, FER, XTC, yF1 + 3.4, ZC));

    /* -- l'avant-corps du portail : ses voussures, ses colonnettes et leurs statues, le linteau, le tympan, le trumeau et saint
       Vincent sous son dais, les vantaux et leurs pentures, le gâble ; l'horloge */
    const Fp = face([TXP, 0, 0], [0, 0, 1], [-1, 0, 0]), dP = TX0 - TXP;
    paroi(at, Fp, abscisses(ZC - 3.3, ZC + 3.3, [{ c: ZC, a: 3.0, ys: 0, yk: 4.3, R: 1.25 }], [], 0.12), () => 0, () => 10.0, [{ c: ZC, a: 3.0, ys: 0, yk: 4.3, R: 1.25 }], 0, 1, GR);
    for (const s of [-1, 1]) at.quad([TXP, 0, ZC + s * 3.3], [TX0, 0, ZC + s * 3.3], [TX0, 10.0, ZC + s * 3.3], [TXP, 10.0, ZC + s * 3.3], GR, undefined, [0, 0, s]);
    at.quad([TXP, 10.0, ZC - 3.3], [TXP, 10.0, ZC + 3.3], [TX0, 10.6, ZC + 3.3], [TX0, 10.6, ZC - 3.3], TU, undefined, [-0.5, 1, 0]);
    gable(at, D, Fp, ZC - 3.25, ZC + 3.25, 9.6, 13.7, 0, 0.3, TU);
    { const P = []; for (let i = 0; i <= 30; i++) { const a = i / 30 * Math.PI * 2; P.push([ZC + Math.cos(a) * 0.85, 11.2 + Math.sin(a) * 0.85]); } ruban(at, Fp, P, 0, 0.14, 0.3, 0.42, TU, undefined, [ZC, 11.2]); }
    for (const s of [-1, 1]) { prisme(at, carre(TXP - 0.05, ZC + s * 3.05, 0.55, 0.55), 0, 10.6, TU, false); pinacle(at, D, TXP - 0.05, ZC + s * 3.05, 0.55, 10.6, 11.4, 13.6, TU); }
    const VOUS = [2.85, 2.53, 2.21, 1.89, 1.6], XV = [TXP, TXP + 0.38, TXP + 0.76, TXP + 1.14, TXP + 1.52];
    for (let i = 0; i < 5; i++) {
      const a = VOUS[i], xd = XV[i], F = face([xd, 0, 0], [0, 0, 1], [-1, 0, 0]);
      const P = arcBrise(a, 1.25 * 2.85 / a, 9).map(([u, y]) => [ZC + u, 4.3 + y]);
      ruban(at, F, P, -0.32, 0, -0.38, 0, i % 2 ? TU2 : TU, undefined, [ZC, 4.3]);
      for (const s of [-1, 1]) {
        // le jambage en ressaut, la colonnette, sa base et son chapiteau
        X.push(B(0.38, 3.85, 0.32, GR, xd + 0.19, 0.45 + 1.925, ZC + s * (a - 0.16)));
        X.push(C(0.1, 0.1, 3.1, 8, TU, xd - 0.02, 0.95 + 1.55, ZC + s * (a - 0.16)), B(0.3, 0.5, 0.3, TU, xd - 0.02, 0.7, ZC + s * (a - 0.16)), C(0.2, 0.12, 0.32, 8, TU, xd - 0.02, 4.12, ZC + s * (a - 0.16)));
        if (i < 3) {
          X.push(B(0.42, 0.14, 0.42, TU, xd - 0.15, 1.38, ZC + s * (a - 0.16)), C(0.2, 0.05, 0.26, 6, TU, xd - 0.15, 1.18, ZC + s * (a - 0.16)));
          statue(DG, xd - 0.15, 1.45, ZC + s * (a - 0.16), -Math.PI / 2 + s * 0.3, 1.75, { attribut: ['livre', 'crosse', 'palme'][i], nimbe: TU2 });
          X.push(C(0.32, 0.22, 0.5, 8, TU, xd - 0.15, 3.55, ZC + s * (a - 0.16)), C(0, 0.3, 0.5, 8, TU, xd - 0.15, 4.0, ZC + s * (a - 0.16))); // le dais
        }
      }
      // les saints et les anges dans la gorge de la voussure : un petit motif tous les 25 cm (détail)
      const P2 = arcBrise(a - 0.16, 1.25 * 2.85 / (a - 0.16), 9).map(([u, y]) => [ZC + u, 4.3 + y]);
      for (let k = 1; k < P2.length - 1; k += 2) { const p = fp(F, P2[k][0], P2[k][1], 0.02); D.push(S(0.1, TU2, p[0], p[1], p[2], 0.8, 1.3, 0.8, 0)); }
    }
    // le linteau sculpté (une frise de pampres), le tympan (le Christ en gloire dans sa mandorle, deux anges, la grappe et
    // l'épi), le trumeau et saint Vincent, le dais
    const xT = TXP + 1.9;
    X.push(B(0.4, 0.42, 3.3, TU, xT - 0.1, 4.08, ZC));
    for (let k = 0; k < 14; k++) D.push(S(0.08, TU2, xT - 0.32, 4.08 + Math.sin(k * 1.7) * 0.07, ZC - 1.55 + k * 0.24, 0.6, 1, 1, 0));
    polygone(at, contour({ c: ZC, a: 1.6, ys: 4.3, yk: 4.3, R: 1.25 * 2.85 / 1.6 }, 0).map(([u, y]) => [xT - 0.02, y, u]), TU2, undefined, [-1, 0, 0]);
    { const P = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI * 2; P.push([ZC + Math.cos(a) * 0.55, 5.45 + Math.sin(a) * 0.82]); } ruban(at, face([xT, 0, 0], [0, 0, 1], [-1, 0, 0]), P, 0, 0.09, 0.02, 0.12, TU, undefined, [ZC, 5.45]); }
    statue(DG, xT - 0.12, 4.75, ZC, -Math.PI / 2, 1.3, { nimbe: OR2, attribut: 'livre', robe: TU });
    for (const s of [-1, 1]) statue(DG, xT - 0.1, 4.5, ZC + s * 1.05, -Math.PI / 2 - s * 0.5, 0.95, { nimbe: TU2 });
    X.push(B(0.34, 3.45, 0.3, TU, xT + 0.12, Y0 + 1.725, ZC), B(0.5, 0.18, 0.5, TU, xT - 0.18, 1.38, ZC), C(0.25, 0.06, 0.4, 6, TU, xT - 0.18, 1.1, ZC));
    statue(DG, xT - 0.18, 1.47, ZC, -Math.PI / 2, 1.75, { attribut: 'grappe', robe: TU, nimbe: OR2 });
    X.push(C(0.34, 0.26, 0.4, 8, TU, xT - 0.18, 3.5, ZC), C(0, 0.34, 0.45, 8, TU, xT - 0.18, 3.92, ZC));
    // les vantaux : celui du nord, fixe ; celui du sud s'ouvre (construireEglise : la porte)
    const xP = TX0 + TEP - 0.1;
    X.push(B(0.1, 3.42, 1.2, BOIS_P, xP, Y0 + 1.71, ZC - 0.75));
    for (const y of [Y0 + 0.5, Y0 + 1.7, Y0 + 2.9]) X.push(B(0.03, 0.07, 1.1, FER, xP - 0.06, y, ZC - 0.75));
    X.push(B(0.12, 0.12, 2.7, '#4a3324', xP, Y0 + 3.47, ZC));
    // l'horloge, son cadran (dans l'atlas : K.atlas, plus bas) et son encadrement
    { const P = []; for (let i = 0; i <= 30; i++) { const a = i / 30 * Math.PI * 2; P.push([ZC + Math.cos(a) * 1.0, TOUR_H.horloge + Math.sin(a) * 1.0]); } ruban(at, Fo, P, 0, 0.16, 0, 0.16, TU, undefined, [ZC, TOUR_H.horloge]); }
    X.push(C(0.98, 0.98, 0.1, 24, '#e9e4d6', TX0 - 0.04, TOUR_H.horloge, ZC, 'x'));
    // l'arcature aveugle sous la rose
    for (let k = 0; k < 9; k++) {
      const c = ZC - 3.2 + k * 0.8, t = { c, a: 0.32, ys: 12.4, yk: 13.1, R: 1.4 };
      ruban(at, Fo, contour(t, 0), 0, 0.06, 0, 0.1, TU, undefined, [c, 12.8]);
      X.push(C(0.05, 0.05, 0.75, 6, TU, TX0 - 0.06, 12.75, c - 0.4));
    }
    // les gargouilles des angles, sous la corniche
    for (const [x, z, dx, dz] of [[TX0 - 0.2, ZC - TD - 0.2, -1, -1], [TX0 - 0.2, ZC + TD + 0.2, -1, 1], [TX1 + 0.2, ZC - TD - 0.2, 1, -1], [TX1 + 0.2, ZC + TD + 0.2, 1, 1]]) gargouille(DG, x, HT - 0.1, z, dx, dz, 1.1, TU2);
  }

  /* -- la flèche de croisée : une flèche de plomb sur le faîtage, sa lanterne ajourée, sa croix */
  {
    const x = (XT0 + XT1) / 2, y0 = EG.faite - 0.6;
    prisme(at, octo(x, ZC, 1.15), y0, y0 + 2.9, PLOMB, false);
    for (let k = 0; k < 8; k++) { const a = Math.PI / 8 + k * Math.PI / 4 + Math.PI / 8, p = [x + Math.cos(a) * 1.1, ZC + Math.sin(a) * 1.1]; X.push(B(0.16, 1.7, 0.16, '#1d1f24', p[0], y0 + 1.6, p[1], -a)); }
    X.push(C(1.3, 1.3, 0.16, 8, PLOMB, x, y0 + 2.95, ZC, 'y', Math.PI / 8));
    pyramide(at, octo(x, ZC, 1.05), y0 + 3.0, x, ZC, y0 + 10.5, PLOMB);
    X.push(B(0.08, 1.4, 0.08, FER, x, y0 + 11.1, ZC), B(0.7, 0.07, 0.07, FER, x, y0 + 11.3, ZC), S(0.12, OR, x, y0 + 10.5, ZC));
  }

  /* -- les socles : une plinthe de granit au pied de tous les murs */
  X.push(B(TX1 - TX0 + 0.3, 0.8, 0.16, GR3, XTC, 0.4, ZC - TD - 0.05), B(TX1 - TX0 + 0.3, 0.8, 0.16, GR3, XTC, 0.4, ZC + TD + 0.05));
  X.push(B(0.16, 0.8, 2 * VB1, GR3, XT0 - 0.5, 0.4, ZC), B(0.16, 0.8, 2 * VB1, GR3, XT1 + 0.5, 0.4, ZC));

  X.push(...at.geos());
  return { X, D, DG, DA: atD.geos() };
}

/* ------------------------------------------------------------------ le parvis
   Des dalles de granit devant la façade, trois marches usées au milieu (le pas des fidèles depuis cent cinquante ans), deux
   ifs taillés, une grille basse de fer forgé sur les côtés, le panneau des horaires des messes, la vitrine de l'affichage
   paroissial, la plaque. Rend ses géométries ; les dalles et les marches sont des sols (relief.js : dalle). */
function parvis(K) {
  const X = [], D = [], PAV = '#b4b0a7';
  // les dalles du parvis (x de 111,6 à la façade), devant les bas-côtés aussi
  const sols = [B(TXP - 111.6, 0.1, 2 * VA1 + 1.2, PAV, (111.6 + TXP) / 2, 0.0, ZC), B(XF - 0.45 - TXP, 0.1, 2 * (VA1 - TD) + 1.2, PAV, (TXP + XF - 0.45) / 2, 0.0, ZC - (TD + VA1) / 2 - 0.3), B(XF - 0.45 - TXP, 0.1, 2 * (VA1 - TD) + 1.2, PAV, (TXP + XF - 0.45) / 2, 0.0, ZC + (TD + VA1) / 2 + 0.3)];
  K.dallesDe(sols); X.push(...sols);
  // les marches : chacune creusée au milieu par l'usure (un peu plus bas, aux arêtes arrondies), le palier sous le porche
  const M = [[113.3, 114.25, 0.15], [114.25, 115.2, 0.3], [115.2, TX0 + TEP - 0.15, Y0]];
  for (const [x0, x1, y] of M) {
    const w = x1 - x0, cx = (x0 + x1) / 2, l = x1 === TX0 + TEP - 0.15 ? 2.9 : 3.6;
    X.push(B(w, y, 2 * l, GR2, cx, y / 2, ZC + (l > 3 ? 0 : 0)));
    if (l > 3) X.push(B(w - 0.02, 0.014, 2.2, '#a9a8a4', cx, y + 0.002, ZC)); // (l'usure : plus lisse et plus claire au milieu)
    dalle([[x0, ZC - l], [x1, ZC - l], [x1, ZC + l], [x0, ZC + l]], y);
  }
  // deux ifs taillés en cône, de part et d'autre des marches, et leur rond de terre
  for (const s of [-1, 1]) {
    const x = 114.2, z = ZC + s * 5.6;
    X.push(teinter(C(0.05, 1.15, 3.6, 10, '#ffffff', x, 2.15, z), '#2f4a2c', T.feuillage), C(0.1, 0.14, 0.5, 6, '#4a3424', x, 0.25, z), C(1.3, 1.3, 0.06, 12, '#6f5238', x, 0.05, z));
    K.contact.tache(x, z, 1.4, 1.4, 0.3);
  }
  // la grille basse : des piles de granit, deux lisses et des barreaux (de près : détail fin), sur les côtés du parvis
  for (const s of [-1, 1]) {
    const z = ZC + s * (VA1 + 0.55);
    for (const x of [111.9, 114.9, XF - 0.6]) X.push(B(0.42, 1.05, 0.42, GR2, x, 0.53, z), B(0.5, 0.1, 0.5, GR, x, 1.1, z));
    for (const [a, b] of [[111.9, 114.9], [114.9, XF - 0.6]]) {
      for (const y of [0.25, 0.85]) X.push(B(b - a - 0.4, 0.04, 0.04, FER, (a + b) / 2, y, z));
      for (let x = a + 0.32; x < b - 0.2; x += 0.13) D.push(B(0.02, 0.85, 0.02, FER, x, 0.55, z), S(0.03, FER, x, 0.98, z, 1, 1.6, 1, 0));
    }
  }
  // le panneau des horaires : deux poteaux de chêne, un petit toit d'ardoise, la feuille sous verre (K.atlas) ; au nord de
  // l'if, à côté de lui (en ZC - 6,3, il était planté dans l'if, un poteau dans le cône ; lissage du 09/12/2026)
  {
    const x = 113.9, z = ZC - 7.7;
    X.push(B(0.1, 2.1, 0.1, CH, x, 1.05, z - 0.5), B(0.1, 2.1, 0.1, CH, x, 1.05, z + 0.5), B(0.08, 1.2, 1.1, CH, x + 0.03, 1.45, z), B(0.5, 0.06, 1.3, ARD, x, 2.12, z));
    K.atlas.poser(180, 200, dessinHoraires, 0.9, 1.0, x - 0.02, 1.45, z, -Math.PI / 2);
  }
  // sur la façade du bas-côté nord, la vitrine de l'affichage paroissial ; sur celle du sud, la plaque de l'église
  {
    const x = XF - 0.46;
    X.push(B(0.08, 0.86, 1.14, CH2, x - 0.02, 1.75, ZC - 5.7), B(0.02, 0.76, 1.04, '#cfdbe0', x - 0.07, 1.75, ZC - 5.7));
    K.atlas.poser(240, 176, dessinAffichage, 1.0, 0.74, x - 0.065, 1.75, ZC - 5.7, -Math.PI / 2);
    X.push(B(0.05, 0.56, 0.78, '#d8d2c4', x - 0.01, 2.0, ZC + 5.6));
    K.atlas.poser(220, 156, dessinPlaque, 0.74, 0.52, x - 0.04, 2.0, ZC + 5.6, -Math.PI / 2);
  }
  // le cadran de l'horloge (ses aiguilles : construireEglise)
  K.atlas.poser(160, 160, dessinCadran, 1.92, 1.92, TX0 - 0.105, TOUR_H.horloge, ZC, -Math.PI / 2);
  return { X, D };
}

/* ------------------------------------------------------------------ les dessins de l'atlas du décor (monde.js : Atlas)
   Le panneau des horaires des messes (fictifs : la paroisse et ses clochers sont inventés), l'affichage paroissial, la plaque
   de l'église, le cadran de l'horloge. Les heures d'ouverture affichées sont celles du jeu (outils.js : HORAIRES.eglise). */
const hm = m => { const h = Math.floor(m / 60), mi = m % 60; return mi ? `${h} h ${String(mi).padStart(2, '0')}` : `${h} h`; };
function dessinHoraires(c, w, h) {
  c.fillStyle = '#f3efe3'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#7a1f24'; c.fillRect(0, 0, w, 34);
  c.fillStyle = '#f3efe3'; c.textAlign = 'center'; c.font = 'bold 13px Georgia, serif'; c.fillText(TXT.paroisse[0], w / 2, 15); c.font = '11px Georgia, serif'; c.fillText(TXT.paroisse[1], w / 2, 29);
  c.fillStyle = '#2b2b30'; c.textAlign = 'left';
  let y = 52;
  for (const l of TXT.horaires(hm(HORAIRES.eglise[0]), hm(HORAIRES.eglise[1]))) {
    c.font = l.t ? 'bold 11px Georgia, serif' : '10px Georgia, serif';
    if (l.t) { y += 4; c.fillStyle = '#7a1f24'; } else c.fillStyle = '#2b2b30';
    c.fillText(l.txt, 10, y); y += l.t ? 14 : 13;
  }
}
function dessinAffichage(c, w, h) {
  c.fillStyle = '#d9cdb2'; c.fillRect(0, 0, w, h);
  // trois affiches punaisées : le concert de Noël, la messe de la nuit de Noël, la quête pour le chauffage
  const A = TXT.affiches;
  [[8, 8, 104, 80, '#1f3b5c', '#f2d488'], [124, 8, 108, 96, '#f3efe3', '#7a1f24'], [8, 96, 104, 72, '#f3efe3', '#2f4a3a']].forEach(([x, y, aw, ah, fond, encre], i) => {
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x + 2, y + 2, aw, ah);
    c.fillStyle = fond; c.fillRect(x, y, aw, ah);
    c.fillStyle = encre; c.textAlign = 'center';
    A[i].forEach((l, k) => { c.font = (k === 0 ? 'bold 11px' : '9px') + ' Georgia, serif'; c.fillText(l, x + aw / 2, y + 16 + k * 13); });
    c.fillStyle = '#b8382f'; c.beginPath(); c.arc(x + aw / 2, y + 4, 2.5, 0, 7); c.fill();
  });
  c.fillStyle = '#2b2b30'; c.font = '9px Georgia, serif'; c.textAlign = 'left'; c.fillText(TXT.affiches[3], 124, 120); c.fillText(TXT.affiches[4], 124, 134);
}
function dessinPlaque(c, w, h) {
  c.fillStyle = '#e4ded0'; c.fillRect(0, 0, w, h);
  c.strokeStyle = '#8a8170'; c.lineWidth = 3; c.strokeRect(5, 5, w - 10, h - 10);
  c.fillStyle = '#3a3630'; c.textAlign = 'center';
  TXT.plaque.forEach((l, k) => { c.font = (k === 0 ? 'bold 15px' : '11px') + ' Georgia, serif'; c.fillText(l, w / 2, 30 + k * (k === 0 ? 22 : 18) + (k ? 6 : 0)); });
}
function dessinCadran(c, w, h) {
  const r = w / 2;
  c.fillStyle = '#efe9da'; c.beginPath(); c.arc(r, r, r - 2, 0, 7); c.fill();
  c.strokeStyle = '#2b2b30'; c.lineWidth = 3; c.beginPath(); c.arc(r, r, r - 4, 0, 7); c.stroke();
  c.lineWidth = 1; c.beginPath(); c.arc(r, r, r - 22, 0, 7); c.stroke();
  const ROM = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  c.fillStyle = '#1d1d22'; c.font = 'bold 13px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 - Math.PI / 2; c.save(); c.translate(r + Math.cos(a) * (r - 13), r + Math.sin(a) * (r - 13)); c.rotate(a + Math.PI / 2); c.fillText(ROM[i], 0, 0); c.restore(); }
  for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; c.fillRect(r + Math.cos(a) * (r - 24) - 1, r + Math.sin(a) * (r - 24) - 1, 2, 2); }
}

/* ------------------------------------------------------------------ les voûtes d'ogives
   Une travée rectangulaire (x0..x1, z0..z1), voûtée de la naissance ys à la clé yc : deux berceaux brisés qui se croisent
   (la voûte est le plus haut des deux : les arêtes, où ils se rencontrent, sont les diagonales du plan). En coordonnées
   réduites (u, v de -1 à 1), la hauteur est ys + (yc - ys) * profil(min(|u|, |v|)) : chaque voûtain est une surface réglée
   (ses génératrices horizontales). Les ogives suivent les diagonales, les doubleaux les bords en u, les formerets les bords
   en v. */
function voute(at, x0, x1, z0, z1, ys, yc, col, n = 10) {
  const xc = (x0 + x1) / 2, zc = (z0 + z1) / 2, hx = (x1 - x0) / 2, hz = (z1 - z0) / 2, H = yc - ys, dn = [0, -1, 0];
  const T = []; for (let i = 0; i <= 2 * n; i++) T.push(-1 + i / n);
  const P = (u, v, y) => [xc + u * hx, y, zc + v * hz];
  for (let i = 1; i < T.length; i++) {
    const a = T[i - 1], b = T[i], ya = ys + H * profil(Math.abs(a)), yb = ys + H * profil(Math.abs(b));
    for (const s of [-1, 1]) {
      at.quad(P(a, s, ya), P(b, s, yb), P(b, s * Math.abs(b), yb), P(a, s * Math.abs(a), ya), col, undefined, dn); // contre les bords en v
      at.quad(P(s, a, ya), P(s, b, yb), P(s * Math.abs(b), b, yb), P(s * Math.abs(a), a, ya), col, undefined, dn); // contre les bords en u
    }
  }
}
// la courbe d'une voûte le long d'un bord ou d'une diagonale : n + 1 points du monde
function courbeVoute(x0, x1, z0, z1, ys, yc, sorte, n = 12) {
  const xc = (x0 + x1) / 2, zc = (z0 + z1) / 2, hx = (x1 - x0) / 2, hz = (z1 - z0) / 2, H = yc - ys, P = [];
  for (let i = 0; i <= n; i++) {
    const t = -1 + 2 * i / n, y = ys + H * profil(Math.abs(t));
    if (sorte === 'd1') P.push([xc + t * hx, y, zc + t * hz]);
    else if (sorte === 'd2') P.push([xc + t * hx, y, zc - t * hz]);
    else if (sorte === 'u0' || sorte === 'u1') P.push([sorte === 'u0' ? x0 : x1, y, zc + t * hz]);
    else P.push([xc + t * hx, y, sorte === 'v0' ? z0 : z1]);
  }
  return P;
}
// une nervure (une ogive, un doubleau) sous une courbe du monde : sa face du dessous et ses deux joues, large de w, haute de h
function nervure(at, P, w, h, col) {
  const n = P.length, S_ = [], D_ = [];
  for (let i = 0; i < n; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2], tl = Math.hypot(tx, ty, tz) || 1;
    let sx = -tz, sz = tx; const sl = Math.hypot(sx, sz) || 1; sx /= sl; sz /= sl;
    // le dessous : perpendiculaire à la courbe et à la joue, vers le bas
    let dx = sz * ty / tl - 0, dy = -(sx * tz - sz * tx) / tl, dz = -sx * ty / tl;
    if (dy > 0) { dx = -dx; dy = -dy; dz = -dz; }
    const dl = Math.hypot(dx, dy, dz) || 1; S_.push([sx, sz]); D_.push([dx / dl, dy / dl, dz / dl]);
  }
  const q = (i, s, d) => [P[i][0] + S_[i][0] * s * w / 2 + D_[i][0] * d, P[i][1] + D_[i][1] * d + 0.02, P[i][2] + S_[i][1] * s * w / 2 + D_[i][2] * d];
  for (let i = 1; i < n; i++) {
    at.quad(q(i - 1, -1, h), q(i, -1, h), q(i, 1, h), q(i - 1, 1, h), col, undefined, D_[i]);
    for (const s of [-1, 1]) at.quad(q(i - 1, s, 0), q(i, s, 0), q(i, s, h), q(i - 1, s, h), col, undefined, [S_[i][0] * s, 0, S_[i][1] * s]);
  }
}
// les ogives, les doubleaux (bords en u) et les formerets (bords en v) d'une travée ; sa clé de voûte (dorée, ou pas)
function nervures(at, I, x0, x1, z0, z1, ys, yc, col, o = {}) {
  for (const s of ['d1', 'd2']) nervure(at, courbeVoute(x0, x1, z0, z1, ys, yc, s, 14), 0.24, 0.26, col);
  if (o.doubleaux !== false) for (const s of ['u0', 'u1']) nervure(at, courbeVoute(x0, x1, z0, z1, ys, yc, s, 14), 0.42, 0.34, col);
  if (o.formerets !== false) for (const s of ['v0', 'v1']) nervure(at, courbeVoute(x0, x1, z0, z1, ys, yc, s, 12), 0.16, 0.14, col);
  const xc = (x0 + x1) / 2, zc = (z0 + z1) / 2, cle = o.cle || TU;
  I.push(C(0.36, 0.3, 0.22, 12, cle, xc, yc - 0.16, zc), S(0.2, o.bouton || OR, xc, yc - 0.3, zc, 1, 0.6, 1, 1));
  for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; I.push(S(0.1, cle, xc + Math.cos(a) * 0.28, yc - 0.24, zc + Math.sin(a) * 0.28, 1, 0.6, 1, 0)); }
}
// Un pilier cantonné : socle octogonal, fût et ses quatre colonnettes, chapiteau à crochets de feuilles, tailloir carré ;
// r : le rayon du fût ; cap : le haut du tailloir ; grand : huit colonnettes (la croisée)
function pilier(I, x, z, r, cap, grand = false) {
  I.push(C(r + 0.36, r + 0.42, 0.46, 8, TU2, x, Y0 + 0.23, z, 'y', Math.PI / 8), C(r + 0.24, r + 0.32, 0.18, 16, TU, x, Y0 + 0.55, z));
  const h = cap - Y0 - 1.25;
  I.push(C(r, r, h, 16, TU, x, Y0 + 0.64 + h / 2, z));
  const n = grand ? 8 : 4;
  for (let k = 0; k < n; k++) { const a = k * Math.PI * 2 / n, px = x + Math.cos(a) * (r + 0.06), pz = z + Math.sin(a) * (r + 0.06); I.push(C(0.15, 0.15, h, 8, TU, px, Y0 + 0.64 + h / 2, pz), C(0.2, 0.22, 0.12, 8, TU, px, Y0 + 0.7, pz)); }
  // la corbeille du chapiteau, ses deux rangs de feuilles recourbées, le tailloir
  const yb = cap - 0.61;
  I.push(C(r + 0.32, r + 0.02, 0.5, 16, TU, x, yb + 0.25, z), C(r + 0.12, r + 0.12, 0.08, 16, TU2, x, yb, z));
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6 + (k % 2) * 0.1, rr = r + 0.18 + (k % 2) * 0.1; I.push(S(0.15, TU, x + Math.cos(a) * rr, yb + 0.24 + (k % 2) * 0.16, z + Math.sin(a) * rr, 1, 1.3, 1, 0)); }
  I.push(B(2 * r + 0.95, 0.14, 2 * r + 0.95, TU2, x, cap - 0.07, z));
}
// un fût engagé contre un mur, de y0 à y1, et son petit chapiteau
function fut(I, x, z, y0, y1, r = 0.14) { I.push(C(r, r, y1 - y0, 8, TU, x, (y0 + y1) / 2, z), C(r + 0.12, r, 0.22, 8, TU, x, y1 - 0.11, z), B(2 * r + 0.3, 0.08, 2 * r + 0.3, TU2, x, y1 + 0.03, z)); }

/* ------------------------------------------------------------------ l'atlas du dedans
   Un atlas peint en code (texturePeinte : le canevas rendu une fois envoyé ; les plombs des vitraux à part, texturesDedans) :
   les vitraux (leurs cases), le chemin de croix, la plaque aux morts, les ex-voto, deux dalles funéraires, le tableau des
   cantiques, le ciel de la crèche.
   Les cases rangées « en ligne d'horizon », comme l'atlas des enseignes (monde.js). */
const CASES = [
  ...['vincent', 'cana', 'vendanges', 'martin', 'clair', 'annonciation', 'nativite', 'anne', 'hilaire', 'felix', 'bapteme'].map(id => [id, 144, 448]),
  ['vigne', 112, 512], ['grisA', 96, 288], ['grisB', 96, 288], ['christ', 96, 640], ['vierge', 96, 640], ['joseph', 96, 640],
  ['roseO', 288, 288], ['roseN', 288, 288], ['roseS', 288, 288],
  ...Array.from({ length: 14 }, (_, i) => ['st' + (i + 1), 64, 80]), ['morts', 192, 144], ['exvoto', 128, 64], ['tombe1', 64, 128], ['tombe2', 64, 128],
  ['cantiques', 64, 96], ['ciel', 256, 128],
];
export const ATLAS_E = (() => {
  const C0 = {}, L = 1024;
  let ciel = [{ x: 0, y: 0, w: L }], H = 0;
  for (const [id, w, h] of [...CASES].sort((a, b) => b[1] - a[1] || b[2] - a[2])) {
    let mieux = null;
    for (let i = 0; i < ciel.length && ciel[i].x + w <= L; i++) {
      let y = 0;
      for (let j = i, reste = w; reste > 0; j++) { y = Math.max(y, ciel[j].y); reste -= ciel[j].w; }
      if (!mieux || y < mieux.y) mieux = { x: ciel[i].x, y };
    }
    C0[id] = { x: mieux.x, y: mieux.y, w, h }; H = Math.max(H, mieux.y + h);
    const x0 = mieux.x, x1 = Math.min(L, x0 + w + 2), neuf = [];
    for (const q of ciel) {
      if (q.x + q.w <= x0 || q.x >= x1) { neuf.push(q); continue; }
      if (q.x < x0) neuf.push({ x: q.x, y: q.y, w: x0 - q.x });
      if (q.x <= x0) neuf.push({ x: x0, y: mieux.y + h + 2, w: x1 - x0 });
      if (q.x + q.w > x1) neuf.push({ x: x1, y: q.y, w: q.x + q.w - x1 });
    }
    ciel = neuf.filter(q => q.w > 0).reduce((l, q) => { const d = l[l.length - 1]; if (d && d.y === q.y) d.w += q.w; else l.push({ ...q }); return l; }, []);
  }
  return { cases: C0, L, H: Math.ceil(H / 8) * 8 };
})();
// (u, v) de la texture pour le point (fu, fv) de 0 à 1 d'une case (fv vers le haut)
const uvCase = (id, fu, fv) => { const c = ATLAS_E.cases[id]; return [(c.x + fu * c.w) / ATLAS_E.L, 1 - (c.y + (1 - fv) * c.h) / ATLAS_E.H]; };
// un rectangle du monde (quatre coins, du bas gauche au haut gauche) qui montre une case
function panneau(G, id, p0, p1, p2, p3) {
  const g = new THREE.BufferGeometry(), [a, b, c, d] = [uvCase(id, 0, 0), uvCase(id, 1, 0), uvCase(id, 1, 1), uvCase(id, 0, 1)];
  g.setAttribute('position', new THREE.Float32BufferAttribute([...p0, ...p1, ...p2, ...p0, ...p2, ...p3], 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 2));
  g.computeVertexNormals(); G.push(g);
}
// un panneau debout dans le plan F (u0..u1, y0..y1) à la profondeur d
const panneauF = (G, id, F, u0, u1, y0, y1, d) => {
  // (tourné vers le dedans : la face avant regarde -N ; sinon on le retourne, l'image dans le bon sens)
  if (Math.sign(u1 - u0) * (-F.U[2] * -F.N[0] + F.U[0] * -F.N[2]) < 0) [u0, u1] = [u1, u0];
  panneau(G, id, fp(F, u0, y0, d), fp(F, u1, y0, d), fp(F, u1, y1, d), fp(F, u0, y1, d));
};

/* ------------------------------------------------------------------ dedans
   Le sol et ses degrés, les murs et leurs ébrasements, les grandes arcades, le triforium aveugle, les voûtes d'ogives et
   leurs clés, les piliers, la tribune et l'orgue, les autels, la chaire, les bancs, les stalles, les confessionnaux, les
   fonts baptismaux, les statues, le chemin de croix, la plaque aux morts, les ex-voto, les lustres, les lumignons, la crèche et
   ses sapins. Un maillage à part (I : MAT), un pour les panneaux peints (PG : l'atlas du dedans) ; les collisions et les
   lieux pour le jeu. */
const VNI = VN - 0.35, VNE = VN + 0.35; // le nu des murs hauts, côté nef et côté bas-côté
const VN0 = EG.vn[0], VN1 = EG.vn[1], CAP = EG.cap, VA_0 = EG.va[0], VA_1 = EG.va[1];
const NIV = { croisee: Y0 + 0.3, choeur: Y0 + 0.45, sanctuaire: Y0 + 0.75, predelle: Y0 + 1.05 }; // les niveaux du sol
const XAUTEL = XCH + 1.6; // le maître-autel, au fond du chevet
const XTRIB = 128.8; // le devant de la tribune
const YTRIB = 5.6;   // son plancher
const XORGUE = TX0 + TEP + 3.75; // la console de l'orgue (l'organiste lui tourne le dos à la nef)
function dedans(K) {
  const at = new Atelier(), I = [], PG = [], murs = [], boites = [], R = hasard(1874), doux = new Doux();
  const L = (x0, z0, x1, z1, camera = false) => { boites.push([x0, z0, x1, z1]); if (camera) murs.push([x0, z0, x1, z1]); };
  const fines = (u0, u1, pas = 0.15) => { const P = []; for (let u = u0; u <= u1 + 1e-6; u += pas) P.push(+u.toFixed(4)); return P; };
  const dalleS = (x0, z0, x1, z1, y) => dalle([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y);

  /* -- les sols : le dallage de la nef et des bas-côtés, le transept ; la croisée et son estrade ; le chœur en damier noir et
     blanc, trois degrés ; le sanctuaire, deux degrés ; la prédelle du maître-autel. Tous des sols (relief.js : dalle). */
  // (un sol surélevé est un bloc plein jusqu'au dallage : ses contremarches se voient)
  const sol = (x0, z0, x1, z1, y, col = COUL.dalle) => { const h = Math.max(0.06, y - Y0 + 0.06); I.push(B(x1 - x0, h, z1 - z0, col, (x0 + x1) / 2, y - h / 2, (z0 + z1) / 2)); dalleS(x0, z0, x1, z1, y); };
  sol(TX0 + TEP - 0.05, ZC - 3.4, TX1, ZC + 3.4, Y0);
  sol(XF + 0.45, ZC - VA0, XT1, ZC + VA0, Y0);
  sol(XT0 + 0.45, ZC - VB0, XT1 - 0.45, ZC - VA0, Y0); sol(XT0 + 0.45, ZC + VA0, XT1 - 0.45, ZC + VB0, Y0);
  sol(XT1, ZC - VA0, XCH + 0.1, ZC - VN, Y0); sol(XT1, ZC + VN, XCH + 0.1, ZC + VA0, Y0);
  // l'estrade de la croisée (l'autel face au peuple, l'ambon) : un degré tout autour
  { const x0 = 153.6, x1 = 159.8, w = 3.6; sol(x0 - 0.35, ZC - w - 0.35, x1 + 0.35, ZC + w + 0.35, Y0 + 0.15, '#e2dccd'); sol(x0, ZC - w, x1, ZC + w, NIV.croisee, '#e2dccd'); doux.rect(x0 - 0.35, ZC - w - 0.35, x1 + 0.35, ZC + w + 0.35, Y0, 0.3, 0.35); doux.rect(x0, ZC - w, x1, ZC + w, Y0 + 0.15, 0.24, 0.25); }
  // les trois degrés du chœur, son damier de marbre noir et blanc, puis les deux degrés du sanctuaire
  for (let k = 0; k < 3; k++) { sol(XT1 - 0.9 + k * 0.3, ZC - VNI, XT1 + 0.3, ZC + VNI, Y0 + 0.15 * (k + 1), '#e2dccd'); doux.rect(XT1 - 0.9 + k * 0.3, ZC - VNI, XT1 + 0.3, ZC + VNI, Y0 + 0.15 * k, 0.24, 0.24); }
  for (let x = XT1 + 0.3; x < XCH - 0.6 - 1e-6; x += 0.5) for (let z = ZC - VNI; z < ZC + VNI - 1e-6; z += 0.5) {
    const n = Math.round((x - XT1) / 0.5) + Math.round((z - ZC) / 0.5), z1 = Math.min(z + 0.5, ZC + VNI);
    I.push(B(0.5, 0.05, z1 - z, n % 2 ? '#2f3034' : '#e2dccd', x + 0.25, NIV.choeur - 0.025, (z + z1) / 2));
  }
  dalleS(XT1 + 0.3, ZC - VNI, XCH - 0.6, ZC + VNI, NIV.choeur);
  I.push(B(XCH - XT1 - 0.9, NIV.choeur - Y0 + 0.03, 2 * VNI + 0.02, '#e2dccd', (XT1 + 0.3 + XCH - 0.6) / 2, (NIV.choeur + Y0) / 2 - 0.04, ZC)); // (le bloc du chœur, sous le damier)
  for (let k = 0; k < 2; k++) { sol(XCH - 0.6 + k * 0.3, ZC - VNI, XCH + 0.1, ZC + VNI, NIV.choeur + 0.15 * (k + 1), '#e2dccd'); doux.rect(XCH - 0.6 + k * 0.3, ZC - VNI, XCH + 0.1, ZC + VNI, NIV.choeur + 0.15 * k, 0.24, 0.24); }
  // le sanctuaire : le sol du chevet (un éventail de dalles), la bordure de marbre rouge
  {
    const P = [[XCH, ZC - 4.55], ...COINS.slice(1, 5).map(([x, z]) => [XCH + (x - XCH) * 0.905, ZC + (z - ZC) * 0.905]), [XCH, ZC + 4.55]];
    for (let i = 1; i < P.length; i++) {
      at.tri([XCH + 0.1, NIV.sanctuaire, ZC], [P[i - 1][0], NIV.sanctuaire, P[i - 1][1]], [P[i][0], NIV.sanctuaire, P[i][1]], '#e2dccd', undefined, [0, 1, 0]);
      dalle([[XCH + 0.1, ZC], [P[i - 1][0], P[i - 1][1]], [P[i][0], P[i][1]], [P[i][0], P[i][1]]], NIV.sanctuaire);
    }
    I.push(B(0.3, 0.04, 2 * VNI, COUL.marbreR, XCH + 0.25, NIV.sanctuaire + 0.005, ZC));
    sol(XAUTEL - 1.0, ZC - 2.1, XAUTEL + 1.1, ZC + 2.1, NIV.predelle, '#e2dccd'); doux.rect(XAUTEL - 1.0, ZC - 2.1, XAUTEL + 1.1, ZC + 2.1, NIV.sanctuaire, 0.28, 0.3);
  }
  // le sol des absidioles (un demi-octogone)
  for (const A of ABS) for (let i = 1; i < A.P.length; i++) {
    const p0 = [XCH + (A.P[i - 1][0] - XCH) * 0.85, A.cz + (A.P[i - 1][1] - A.cz) * 0.85], p1 = [XCH + (A.P[i][0] - XCH) * 0.85, A.cz + (A.P[i][1] - A.cz) * 0.85];
    at.tri([XCH, Y0, A.cz], [p0[0], Y0, p0[1]], [p1[0], Y0, p1[1]], COUL.dalle, undefined, [0, 1, 0]);
    dalle([[XCH - 0.2, A.cz], p0, p1, p1], Y0);
  }
  // deux dalles funéraires dans la nef, usées (l'atlas : leurs croix et leurs lettres effacées)
  panneau(PG, 'tombe1', [132.6, Y0 + 0.004, ZC - 0.5], [132.6, Y0 + 0.004, ZC + 0.5], [134.6, Y0 + 0.004, ZC + 0.5], [134.6, Y0 + 0.004, ZC - 0.5]);
  panneau(PG, 'tombe2', [150.1, Y0 + 0.004, ZC - 0.5], [150.1, Y0 + 0.004, ZC + 0.5], [152.1, Y0 + 0.004, ZC + 0.5], [152.1, Y0 + 0.004, ZC - 0.5]);

  /* -- les murs : leur nu intérieur (l'enduit à faux joints), les ébrasements des baies (tuffeau), leur remplage */
  const bas = ys => () => ys;
  for (const F of [FS, FN]) {
    const tr = trousDe(F);
    paroi(at, F, abscisses(XF + 0.45, XT0 + 0.45, tr.filter(t => t.c < XT0), [], 0.12), bas(Y0 - 0.02), bas(VA_1 + 0.5), tr, -(VA1 - VA0), -1, EN);
    paroi(at, F, abscisses(XT1 - 0.45, XCH + 0.1, tr.filter(t => t.c > XT1), [], 0.12), bas(Y0 - 0.02), bas(VA_1 + 0.5), tr, -(VA1 - VA0), -1, EN);
    // une plinthe de pierre au pied du mur
    I.push(B(XT0 - XF, 0.5, 0.06, TU2, (XF + XT0) / 2 + 0.45, Y0 + 0.25, F.o[2] - F.N[2] * (VA1 - VA0 + 0.03)));
  }
  // la façade des bas-côtés (dedans : le baptistère au nord, l'escalier de la tribune au sud), les murs de la tour
  {
    const tr = [...trousDe(FFA), ...[-1, 1].map(s => ({ c: ZC + s * 7.6, a: 0.75, ys: Y0, yk: 3.0, R: 1.3 }))];
    for (const s of [-1, 1]) paroi(at, FFA, abscisses(s < 0 ? ZC - VA0 : ZC + TD, s < 0 ? ZC - TD : ZC + VA0, tr.filter(t => Math.sign(t.c - ZC) === s), [], 0.12), bas(Y0 - 0.02), bas(VA_1 + 0.5), tr, -0.9, -1, EN);
    for (const s of [-1, 1]) polygone(at, contour({ c: ZC + s * 7.6, a: 0.75, ys: Y0, yk: 3.0, R: 1.3 }, 0).map(([u, y]) => fp(FFA, u, y, -0.75)), BOIS_P, undefined, [1, 0, 0]);
    const Fn = face([0, 0, ZC - TD], [1, 0, 0], [0, 0, -1]), Fs = face([0, 0, ZC + TD], [1, 0, 0], [0, 0, 1]);
    for (const F of [Fn, Fs]) paroi(at, F, abscisses(TX0 + TEP, TX1, [], [], 0.5), bas(Y0 - 0.02), bas(21.4), [], -TEP, -1, EN);
    // dans le bas-côté, la face de la tour (le baptistère, l'escalier), jusqu'à la voûte du bas-côté
    for (const F of [Fn, Fs]) paroi(at, F, abscisses(XF + 0.45, TX1, [], [], 0.5), bas(Y0 - 0.02), bas(VA_1 + 0.5), [], 0, 1, EN);
    const porte = { c: ZC, a: 1.35, ys: Y0, yk: 3.9, R: 0 };
    const trO = [porte, ...trousDe(FTO)];
    paroi(at, FTO, abscisses(ZC - 3.35, ZC + 3.35, trO, [], 0.12), bas(Y0 - 0.02), bas(21.4), trO, -TEP, -1, EN);
    // le vantail du nord, vu de dedans, et le linteau
    I.push(B(0.06, 3.42, 1.2, BOIS_P, TX0 + TEP - 0.03, Y0 + 1.71, ZC - 0.75), B(0.3, 0.12, 2.9, TU, TX0 + TEP + 0.05, 3.96, ZC));
    for (const y of [Y0 + 0.5, Y0 + 1.7, Y0 + 2.9]) I.push(B(0.03, 0.07, 1.1, FER, TX0 + TEP + 0.01, y, ZC - 0.75));
  }
  // les ébrasements de toutes les baies (côté dedans, plus larges) et leur remplage vu de dedans
  for (const b of BAIES) {
    if (b.F === FTO && !b.t.rond) continue;
    embrasure(at, b.F, b.t, -b.vit, 0, -b.ep, b.t.rond ? 0.25 : 0.32, TU, true);
    remplage(at, b, -b.vit + 0.05, -b.vit - 0.09, TU);
  }

  /* -- l'arc de la tour (entre la tour et la nef), les murs hauts de la nef et du chœur sur leurs grandes arcades, le
     triforium aveugle, les fûts des voûtes ; les arcs qui ouvrent les bas-côtés sur le transept */
  {
    const Fa = face([TX1, 0, 0], [0, 0, 1], [1, 0, 0]), arc = { c: ZC, a: 3.35, ys: Y0, yk: 12.6, R: 1.45 };
    paroi(at, Fa, abscisses(ZC - VNI, ZC + VNI, [arc], fines(ZC - VNI, ZC + VNI, 0.3), 0.12), bas(Y0 - 0.02), u => VN0 + (VN1 - VN0) * profil(Math.abs(u - ZC) / VNI), [arc], 0, 1, EN);
    paroi(at, Fa, abscisses(ZC - 3.35, ZC + 3.35, [arc], [], 0.12), bas(Y0 - 0.02), bas(21.4), [arc], -TEP, -1, EN);
    embrasure(at, Fa, arc, 0, -0.002, -TEP, -0.002, TU, false); // (2 mm en retrait : ses jambages ne se confondent pas avec les murs de la tour, qui scintillaient)
    ruban(at, Fa, contour(arc, 0).slice(1, -1), 0, 0.22, 0, 0.1, TU2, undefined, [ZC, 12.6]);
  }
  const ARC = { R: 1.95, a: 1.88 };
  const travees = [[TX1, 131.5], [131.5, 136.5], [136.5, 141.5], [141.5, 146.5], [146.5, XT0], [XT1, XCH]];
  for (const F of [FHS, FHN]) {
    const tr = trousDe(F);
    for (const [u0, u1] of travees) {
      const c = (u0 + u1) / 2, a = (u1 - u0) / 2 - 0.62, arc = { c, a, ys: CAP, yk: CAP, R: ARC.R * ARC.a / a };
      const yb = u => CAP + hArc(a, arc.R, u - c), hb = (u1 - u0) / 2;
      const us = abscisses(u0, u1, tr.filter(t => t.c > u0 && t.c < u1), fines(u0, u1, 0.14), 0.1);
      paroi(at, F, us, yb, u => VN0 + (VN1 - VN0) * profil(Math.abs(u - c) / hb), tr.filter(t => t.c > u0 && t.c < u1), -0.7, -1, EN);
      paroi(at, F, us, yb, bas(VA_1 + 0.6), [], 0, 1, EN);
      embrasure(at, F, arc, 0, 0, -0.7, 0, TU, false);
      const P = contour(arc, 0).slice(1, -1);
      ruban(at, F, P, 0, 0.2, -0.7, -0.78, TU2, undefined, [c, CAP]);
      ruban(at, F, P, 0, 0.2, 0, 0.08, TU2, undefined, [c, CAP]);
      // le triforium aveugle : quatre arcatures sur colonnettes, entre deux cordons
      if (u1 <= XT0) {
        for (const y of [11.55, 13.25]) { const p = fp(F, c, y, -0.76); I.push(tournerY(B(u1 - u0, 0.16, 0.14, TU2, 0, 0, 0), F.U[0] ? 0 : Math.PI / 2)); deplacer(I[I.length - 1], p[0], p[1], p[2]); }
        for (let k = 0; k < 4; k++) {
          const ck = u0 + (k + 0.5) * (u1 - u0) / 4, t = { c: ck, a: (u1 - u0) / 8 - 0.1, ys: 11.65, yk: 12.6, R: 1.5 };
          ruban(at, F, contour(t, 0), 0, 0.07, -0.7, -0.8, TU, undefined, [ck, 12.2]);
          const p = fp(F, ck - t.a - 0.05, 12.12, -0.78); I.push(C(0.045, 0.045, 0.95, 6, TU, p[0], p[1], p[2]));
        }
      }
      // le fût qui porte la voûte, au droit de chaque pile (côté nef)
      for (const u of [u0, u1]) { if (u === TX1) continue; const p = fp(F, u, 0, -0.76); fut(I, p[0], p[2], CAP, VN0, 0.15); }
    }
  }
  // le transept : ses murs (le nu intérieur), et au-dessus des bas-côtés, les arcs qui les ouvrent sur ses bras
  for (const sv of [-1, 1]) {
    const Fe = sv > 0 ? FBS : FBN, tr = trousDe(Fe), hb = (XT1 - XT0) / 2;
    paroi(at, Fe, abscisses(XT0 + 0.45, XT1 - 0.45, tr, fines(XT0 + 0.45, XT1 - 0.45, 0.3), 0.12), bas(Y0 - 0.02), u => VN0 + (VN1 - VN0) * profil(Math.abs(u - (XT0 + XT1) / 2) / hb), tr, -0.9, -1, EN);
    for (const Fw of [FBO, FBE]) {
      const t2 = trousDe(Fw).filter(t => Math.sign(t.c - ZC) === sv), ua = sv > 0 ? ZC + VNI : ZC - VB0, ub = sv > 0 ? ZC + VB0 : ZC - VNI;
      const vc = ZC + sv * (VB0 + VNI) / 2, hv = (VB0 - VNI) / 2, ac = ZC + sv * (VNE + VA0) / 2, aa = (VA0 - VNE) / 2 - 0.15;
      const arcB = { c: ac, a: aa, ys: Y0, yk: CAP, R: 1.6 };
      const yb = u => { const v = Math.abs(u - ZC); return v > VNE + 0.02 && v < VA0 ? CAP + hArc(aa, 1.6, u - ac) : Y0 - 0.02; };
      paroi(at, Fw, abscisses(ua, ub, t2, fines(ua, ub, 0.2), 0.12), yb, u => VN0 + (VN1 - VN0) * profil(Math.abs(u - vc) / hv), t2, -0.9, -1, EN);
      // l'arc entre le bas-côté et le bras : son intrados
      embrasure(at, Fw, { ...arcB, ys: CAP }, -0.9, 0, 0.0, 0, TU, false);
      const P = contour({ ...arcB, ys: CAP }, 0).slice(1, -1);
      ruban(at, Fw, P, 0, 0.18, -0.9, -0.98, TU2, undefined, [ac, CAP]);
    }
  }

  /* -- les voûtes : la tour, la nef, la croisée, les bras du transept, le chœur, les bas-côtés et ceux du chœur ; le
     chevet (ses voûtains rayonnants) et les absidioles. La voûte du chœur et du chevet bleue, semée d'étoiles d'or. */
  const nefZ = [ZC - VNI, ZC + VNI];
  voute(at, TX0 + TEP, TX1, ZC - 3.35, ZC + 3.35, 18.4, 21.3, EN, 8); nervures(at, I, TX0 + TEP, TX1, ZC - 3.35, ZC + 3.35, 18.4, 21.3, TU);
  for (const [x0, x1] of travees.slice(0, 5)) { voute(at, x0, x1, ...nefZ, VN0, VN1, EN); nervures(at, I, x0, x1, ...nefZ, VN0, VN1, TU); }
  voute(at, XT0, XT1, ...nefZ, VN0, VN1, EN); nervures(at, I, XT0, XT1, ...nefZ, VN0, VN1, TU, { cle: OR, bouton: OR2 });
  for (const s of [-1, 1]) {
    const z0 = s > 0 ? ZC + VNI : ZC - VB0, z1 = s > 0 ? ZC + VB0 : ZC - VNI;
    voute(at, XT0 + 0.45, XT1 - 0.45, z0, z1, VN0, VN1, EN); nervures(at, I, XT0 + 0.45, XT1 - 0.45, z0, z1, VN0, VN1, TU, { doubleaux: false });
    for (const [x0, x1] of [[XF + 0.45, TX1], ...travees.slice(0, 5)]) { const za = s > 0 ? ZC + VNE : ZC - VA0, zb = s > 0 ? ZC + VA0 : ZC - VNE; voute(at, x0, x1, za, zb, VA_0, VA_1, EN, 6); nervures(at, I, x0, x1, za, zb, VA_0, VA_1, TU); }
    { const za = s > 0 ? ZC + VNE : ZC - VA0, zb = s > 0 ? ZC + VA0 : ZC - VNE; voute(at, XT1, XCH, za, zb, VA_0, VA_1, EN, 6); nervures(at, I, XT1, XCH, za, zb, VA_0, VA_1, TU); }
  }
  voute(at, XT1, XCH, ...nefZ, VN0, VN1, COUL.etoiles); nervures(at, I, XT1, XCH, ...nefZ, VN0, VN1, OR2, { cle: OR, bouton: OR });
  // le chevet : cinq voûtains entre six nervures qui montent des coins vers la clé ; leurs formerets au-dessus des baies
  {
    const key = [XCH, VN1, ZC], Ri = (RA - 0.45) / Math.cos(18 * Math.PI / 180) * 0.995;
    const coin = k => { const a = (-90 + 36 * k) * Math.PI / 180; return [XCH + Math.cos(a) * (k === 0 || k === 5 ? VNI : Ri), ZC + Math.sin(a) * (k === 0 || k === 5 ? VNI : Ri)]; };
    const NS = 8, NR = 7, Hf = 4.1;
    for (let k = 0; k < 5; k++) {
      const A = coin(k), Bc = coin(k + 1), W = (s, r) => { const wx = A[0] + (Bc[0] - A[0]) * s, wz = A[1] + (Bc[1] - A[1]) * s, yf = VN0 + Hf * profil(Math.abs(2 * s - 1)); return [wx + (key[0] - wx) * r, yf + (VN1 - yf) * profil(1 - r), wz + (key[2] - wz) * r]; };
      for (let i = 0; i < NS; i++) for (let j = 0; j < NR; j++) at.quad(W(i / NS, j / NR), W((i + 1) / NS, j / NR), W((i + 1) / NS, (j + 1) / NR), W(i / NS, (j + 1) / NR), COUL.etoiles, undefined, [0, -1, 0]);
      // le formeret
      const P = []; for (let i = 0; i <= NS; i++) P.push(W(i / NS, 0.0)); nervure(at, P, 0.14, 0.12, OR2);
      // et le mur du pan, jusqu'au formeret (le nu intérieur), sa baie
      const Pn = PANS[k], tr = trousDe(Pn.F), off = (Pn.L - Pn.Li) / 2;
      paroi(at, Pn.F, abscisses(off, Pn.L - off, tr, fines(off, Pn.L - off, 0.2), 0.1), bas(Y0 - 0.02), u => VN0 + Hf * profil(Math.abs(2 * (u - off) / Pn.Li - 1)), tr, -0.9, -1, EN);
    }
    for (let k = 0; k <= 5; k++) { const A = coin(k), P = []; for (let j = 0; j <= NR * 2; j++) { const r = j / (NR * 2); P.push([A[0] + (key[0] - A[0]) * r, VN0 + (VN1 - VN0) * profil(1 - r), A[1] + (key[2] - A[1]) * r]); } nervure(at, P, 0.24, 0.26, OR2); if (k > 0 && k < 5) fut(I, A[0] + (XCH - A[0]) * 0.03, A[1] + (ZC - A[1]) * 0.03, NIV.sanctuaire, VN0, 0.17); }
    I.push(C(0.5, 0.42, 0.3, 12, OR, XCH, VN1 - 0.2, ZC), S(0.3, OR2, XCH, VN1 - 0.42, ZC, 1, 0.7, 1, 1));
  }
  // les absidioles : leurs murs, une voûte en cul-de-four à nervures
  for (const A of ABS) {
    PANS_ABS.filter(P => P.s === A.s).forEach(P => { const tr = trousDe(P.F); paroi(at, P.F, abscisses(0, P.L, tr, [], 0.1), bas(Y0 - 0.02), bas(8.0), tr, -0.7, -1, EN); });
    const key = [XCH + 0.15, 9.9, A.cz], ri = 2.05;
    for (let k = 0; k < 4; k++) {
      const a0 = (-90 + 45 * k) * Math.PI / 180, a1 = a0 + Math.PI / 4, Pa = [XCH + Math.cos(a0) * ri, A.cz + Math.sin(a0) * ri], Pb = [XCH + Math.cos(a1) * ri, A.cz + Math.sin(a1) * ri];
      const W = (s, r) => { const wx = Pa[0] + (Pb[0] - Pa[0]) * s, wz = Pa[1] + (Pb[1] - Pa[1]) * s, yf = 7.6 + 0.9 * profil(Math.abs(2 * s - 1)); return [wx + (key[0] - wx) * r, yf + (key[1] - yf) * profil(1 - r), wz + (key[2] - wz) * r]; };
      for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) at.quad(W(i / 5, j / 5), W((i + 1) / 5, j / 5), W((i + 1) / 5, (j + 1) / 5), W(i / 5, (j + 1) / 5), COUL.etoiles, undefined, [0, -1, 0]);
      const P = []; for (let j = 0; j <= 8; j++) P.push(W(0, j / 8)); nervure(at, P, 0.16, 0.16, OR2);
    }
    at.quad([XCH, 7.6, A.cz - ri], [XCH, 7.6, A.cz + ri], [XCH, 11.4, A.cz + ri], [XCH, 11.4, A.cz - ri], EN, undefined, [-1, 0, 0]); // (le tympan au-dessus de l'absidiole)
  }

  /* -- les piliers : la nef (cantonnés), la croisée (huit colonnettes), les répondants contre la tour et le chevet */
  for (const x of [131.5, 136.5, 141.5, 146.5]) for (const s of [-1, 1]) { pilier(I, x, ZC + s * VN, 0.55, CAP); L(x - 0.85, ZC + s * VN - 0.85, x + 0.85, ZC + s * VN + 0.85, true); doux.rond(x, ZC + s * VN, 0.95, Y0, 0.56, 0.5); }
  // (à l'entrée du chevet, une pile engagée de chaque côté, sous la retombée des arcades du chœur)
  for (const s of [-1, 1]) { pilier(I, XCH - 0.1, ZC + s * VN, 0.5, CAP); L(XCH - 0.85, ZC + s * VN - 0.8, XCH + 0.6, ZC + s * VN + 0.8, true); doux.rond(XCH - 0.1, ZC + s * VN, 0.9, Y0, 0.54, 0.5); }
  for (const x of [XT0, XT1]) for (const s of [-1, 1]) {
    pilier(I, x, ZC + s * VN, 0.72, CAP, true); L(x - 1.05, ZC + s * VN - 1.05, x + 1.05, ZC + s * VN + 1.05, true); doux.rond(x, ZC + s * VN, 1.12, Y0, 0.58, 0.55);
    for (const [dx, dz] of [[-0.62, -0.62 * s], [0.62, -0.62 * s], [-0.62, 0.62 * s], [0.62, 0.62 * s]]) fut(I, x + dx, ZC + s * VN + dz, CAP, VN0, 0.13);
    fut(I, x, ZC + s * (VN - 0.95), CAP, VN0, 0.2);
  }
  for (const s of [-1, 1]) { const z = ZC + s * VN; I.push(C(0.4, 0.4, CAP - Y0, 12, TU, TX1 + 0.15, (CAP + Y0) / 2, z)); L(TX1, z - 0.55, TX1 + 0.6, z + 0.55, true); doux.rond(TX1 + 0.15, z, 0.4, Y0, 0.4, 0.5); }

  /* -- la tribune au revers de la façade : son plancher, ses trois arcs, sa balustrade ajourée ; le grand orgue (le buffet de
     chêne, ses trois tourelles et ses plates-faces de tuyaux d'étain, leurs claires-voies dorées), le positif de dos sur la
     balustrade, la console et le banc de l'organiste ; dessous, les deux bénitiers */
  {
    const Ft = face([XTRIB, 0, 0], [0, 0, 1], [1, 0, 0]), arcs = [-1, 0, 1].map(k => ({ c: ZC + k * 3.1, a: 1.32, ys: Y0, yk: 3.7, R: 1.4 }));
    paroi(at, Ft, abscisses(ZC - VNI, ZC + VNI, arcs, [], 0.1), bas(Y0 - 0.02), bas(YTRIB), arcs, 0, 1, TU);
    paroi(at, Ft, abscisses(ZC - VNI, ZC + VNI, arcs, [], 0.1), bas(Y0 - 0.02), bas(YTRIB - 0.4), arcs, -0.45, -1, TU);
    for (const t of arcs) { embrasure(at, Ft, t, 0, 0, -0.45, 0, TU2, false); ruban(at, Ft, contour(t, 0).slice(1, -1), 0, 0.14, 0, 0.06, TU2, undefined, [t.c, 3.7]); }
    I.push(B(XTRIB - TX0 - TEP + 0.02, 0.4, 2 * VNI, TU2, (XTRIB + TX0 + TEP) / 2, YTRIB - 0.2, ZC));
    for (let x = TX0 + TEP + 0.6; x < XTRIB - 0.3; x += 1.2) I.push(B(0.22, 0.24, 2 * VNI, CH, x, YTRIB - 0.52, ZC));
    // la balustrade : un socle, une main courante, des arcatures trilobées (de tuffeau)
    I.push(B(0.34, 0.18, 2 * VNI, TU, XTRIB + 0.05, YTRIB + 0.09, ZC), B(0.38, 0.12, 2 * VNI, TU, XTRIB + 0.05, YTRIB + 1.02, ZC));
    for (let z = ZC - VNI + 0.3; z < ZC + VNI - 0.2; z += 0.42) {
      I.push(B(0.12, 0.78, 0.07, TU, XTRIB + 0.05, YTRIB + 0.57, z));
      const t = { c: z + 0.21, a: 0.15, ys: YTRIB + 0.2, yk: YTRIB + 0.7, R: 1.5 };
      if (z + 0.42 < ZC + VNI) ruban(at, face([XTRIB + 0.12, 0, 0], [0, 0, 1], [1, 0, 0]), contour(t, 0).slice(1, -1), 0, 0.04, 0, 0.06, TU, undefined, [t.c, t.yk]);
    }
    // le grand orgue
    const xo = TX0 + TEP + 0.15, xf = xo + 1.55, y0 = YTRIB;
    I.push(B(1.6, 2.3, 6.6, CH, xo + 0.8, y0 + 1.15, ZC), B(1.7, 0.14, 6.8, CH2, xo + 0.85, y0 + 2.35, ZC));
    for (let k = -3; k <= 3; k++) I.push(B(0.03, 1.6, 0.8, CH2, xf + 0.03, y0 + 1.1, ZC + k * 0.92));
    const tours = [[ZC, 1.0, 6.9, 9], [ZC - 2.45, 0.6, 5.6, 5], [ZC + 2.45, 0.6, 5.6, 5], [ZC - 1.38, 0.42, 4.4, 5], [ZC + 1.38, 0.42, 4.4, 5]];
    for (const [z, w, h, n] of tours) {
      const ya = y0 + 2.42;
      I.push(B(1.2, h, 0.08, CH, xo + 0.7, ya + h / 2, z - w), B(1.2, h, 0.08, CH, xo + 0.7, ya + h / 2, z + w), B(1.25, 0.18, 2 * w + 0.2, CH2, xo + 0.72, ya + h + 0.09, z));
      I.push(B(0.1, h, 2 * w, '#2b2420', xo + 0.6, ya + h / 2, z));
      for (let i = 0; i < n; i++) {
        const zp = z - w + (i + 0.5) * 2 * w / n, m = Math.abs(i - (n - 1) / 2) / Math.max(1, (n - 1) / 2), lp = h * (w > 0.9 ? 0.86 - 0.28 * m : 0.5 + 0.3 * m), r = Math.min(0.095, w / n * 0.9);
        I.push(C(r, r, lp, 8, '#a3aab2', xf - 0.1, ya + 0.35 + lp / 2, zp), C(r * 0.4, r, 0.3, 8, '#a3aab2', xf - 0.1, ya + 0.2, zp), B(r * 1.4, 0.12, 0.04, OR, xf - 0.02, ya + 0.6, zp));
      }
      // la claire-voie dorée au-dessus des tuyaux, le couronnement
      ruban(at, face([xf + 0.02, 0, 0], [0, 0, 1], [1, 0, 0]), arcBrise(w * 0.9, 1.4, 6).map(([u, y]) => [z + u, ya + h - 0.55 + y * 0.6]), -0.05, 0.05, 0, 0.04, OR, undefined, [z, ya + h - 0.6]);
      if (w > 0.9) { gable(at, null, face([xf + 0.05, 0, 0], [0, 0, 1], [1, 0, 0]), z - w - 0.1, z + w + 0.1, ya + h + 0.18, ya + h + 1.7, 0, 0.1, CH2, false); I.push(S(0.16, OR, xf, ya + h + 1.8, z)); }
      for (const s of [-1, 1]) { I.push(B(0.16, 0.9, 0.16, CH2, xf - 0.05, ya + h + 0.6, z + s * w)); I.push(C(0, 0.1, 0.5, 4, OR, xf - 0.05, ya + h + 1.3, z + s * w)); }
    }
    // la console, son banc ; le positif de dos sur la balustrade
    I.push(B(0.85, 1.05, 1.9, CH, XORGUE - 0.45, y0 + 0.52, ZC), B(0.5, 0.04, 1.2, '#f1ece0', XORGUE - 0.05, y0 + 0.86, ZC), B(0.42, 0.04, 1.2, '#f1ece0', XORGUE - 0.12, y0 + 0.98, ZC), B(0.36, 0.04, 1.2, '#f1ece0', XORGUE - 0.18, y0 + 1.1, ZC));
    for (const s of [-1, 1]) for (let k = 0; k < 8; k++) I.push(C(0.025, 0.025, 0.06, 6, k % 2 ? BLANC : '#2b2b30', XORGUE - 0.2, y0 + 1.1 + (k >> 1) * 0.11, ZC + s * (0.72 + (k % 2) * 0.08), 'x'));
    I.push(B(0.36, 0.5, 1.3, CH2, XORGUE + 0.55, y0 + 0.25, ZC), B(0.6, 0.02, 0.45, '#efe8d8', XORGUE - 0.25, y0 + 1.42, ZC, 0)); // (le banc, la partition)
    I.push(B(0.6, 1.5, 1.7, CH, XTRIB - 0.3, y0 + 1.15 + 0.4, ZC), B(0.66, 0.12, 1.8, CH2, XTRIB - 0.3, y0 + 2.36, ZC));
    for (let i = 0; i < 9; i++) { const zp = ZC - 0.7 + i * 0.175, lp = 0.6 + 0.35 * (1 - Math.abs(i - 4) / 4); I.push(C(0.05, 0.05, lp, 8, '#a3aab2', XTRIB + 0.02, y0 + 1.45 + lp / 2, zp)); }
    // les bénitiers, sous la tribune : une coquille de pierre sur un fût
    for (const s of [-1, 1]) { const z = ZC + s * 2.0, x = 127.6; I.push(C(0.1, 0.13, 0.85, 8, TU, x, Y0 + 0.43, z), C(0.36, 0.18, 0.2, 12, TU, x, Y0 + 0.95, z), C(0.3, 0.3, 0.02, 12, '#8fa6b0', x, Y0 + 1.04, z)); L(x - 0.38, z - 0.38, x + 0.38, z + 0.38); doux.rond(x, z, 0.13, Y0, 0.36, 0.32); }
  }
  // les ombres douces au pied des murs, sous la tribune, au pied de ses piles, sous l'orgue
  for (const s of [-1, 1]) {
    const zm = ZC + s * VA0;
    doux.mur(XF + 0.45, zm, XT0 + 0.45, zm, 0, -s, Y0); doux.mur(XT1 - 0.45, zm, XCH + 0.1, zm, 0, -s, Y0);
    doux.mur(XF + 0.45, ZC + s * TD, XF + 0.45, zm, 1, 0, Y0);
    doux.mur(XF + 0.45, ZC + s * TD, TX1, ZC + s * TD, 0, s, Y0);
    doux.mur(TX0 + TEP, ZC + s * 3.35, TX1, ZC + s * 3.35, 0, -s, Y0);
    doux.mur(XT0 + 0.45, ZC + s * VB0, XT1 - 0.45, ZC + s * VB0, 0, -s, Y0);
    doux.mur(XT0 + 0.45, ZC + s * VA0, XT0 + 0.45, ZC + s * VB0, 1, 0, Y0); doux.mur(XT1 - 0.45, ZC + s * VA0, XT1 - 0.45, ZC + s * VB0, -1, 0, Y0);
  }
  doux.mur(TX0 + TEP, ZC - 3.35, TX0 + TEP, ZC - 1.4, 1, 0, Y0); doux.mur(TX0 + TEP, ZC + 1.4, TX0 + TEP, ZC + 3.35, 1, 0, Y0);
  for (const Pn of PANS) { const off = (Pn.L - Pn.Li) / 2, a = fp(Pn.F, off, 0, -0.9), b = fp(Pn.F, Pn.L - off, 0, -0.9); doux.mur(a[0], a[2], b[0], b[2], -Pn.F.N[0], -Pn.F.N[2], NIV.sanctuaire); }
  for (const P of PANS_ABS) { const a = fp(P.F, 0, 0, -0.7), b = fp(P.F, P.L, 0, -0.7); doux.mur(a[0], a[2], b[0], b[2], -P.F.N[0], -P.F.N[2], Y0); }
  doux.rect(TX0 + TEP, ZC - VNI, XTRIB, ZC + VNI, Y0, 0.16, 1.2);
  for (const [z0, z1] of [[ZC - VNI, ZC - 4.42], [ZC - 1.78, ZC - 1.32], [ZC + 1.32, ZC + 1.78], [ZC + 4.42, ZC + VNI]]) doux.rect(XTRIB - 0.45, z0, XTRIB, z1, Y0, 0.4, 0.4);
  doux.rect(TX0 + TEP + 0.15, ZC - 3.3, TX0 + TEP + 1.75, ZC + 3.3, YTRIB, 0.35, 0.4); doux.rect(XORGUE - 0.9, ZC - 0.95, XORGUE + 0.75, ZC + 0.95, YTRIB, 0.3, 0.3);
  // les murs pour la caméra du dedans (camera.js : nef) : le tour de l'église, épais vers dehors
  for (const s of [-1, 1]) {
    const z = (a, b) => s < 0 ? [ZC - b, ZC - a] : [ZC + a, ZC + b];
    { const [z0, z1] = z(VA0, VA1 + 1); murs.push([XF - 0.45, z0, XT0 + 0.45, z1], [XT1 - 0.45, z0, XCH + 0.5, z1]); }
    { const [z0, z1] = z(VA0, VB1 + 1); murs.push([XT0 - 1.5, z0, XT0 + 0.45, z1], [XT1 - 0.45, z0, XT1 + 1.5, z1]); }
    { const [z0, z1] = z(VB0, VB1 + 1); murs.push([XT0 - 0.5, z0, XT1 + 0.5, z1]); }
    { const [z0, z1] = z(TD, VA1 + 1); murs.push([XF - 1.5, z0, XF + 0.45, z1]); }
    { const [z0, z1] = z(3.35, TD); murs.push([TX0, z0, TX1, z1]); }
  }
  murs.push([TX0 - 1.5, ZC - TD, TX0 + TEP, ZC + TD], [XCH + 4.3, ZC - 5.2, XCH + 6.5, ZC + 5.2]);
  for (const A of ABS) murs.push([XCH + 1.95, A.cz - 2.6, XCH + 3.5, A.cz + 2.6]);
  return { at, I, PG, murs, boites, L, doux };
}

/* ------------------------------------------------------------------ le mobilier, les statues, la crèche, les lumières
   F3 : les flammes (x, y, z, sorte : 0 une flamme de cierge, 1 la lampe du sanctuaire, 2 une lumière de sapin, allumée) ;
   LAMPES : les lampes du dedans par volume (definirInterieur) ; lieux : ce dont le jeu a besoin (bancs, lumignons, lieux où
   prier, l'orgue, l'autel, la sacristie). */
const LIN_ = (x0, x1, n) => Array.from({ length: n }, (_, i) => x0 + (x1 - x0) * i / (n - 1));
function dedans2(K, D) {
  const { at, I, PG, L, doux } = D, F3 = [], LAMPES = { nef: [], tour: [], basN: [], basS: [], transept: [], choeur: [], basChN: [], basChS: [], abside: [], absN: [], absS: [] };
  const lieux = { bancs: [], lumignons: [], prier: {}, chemins: {} };
  const flamme = (x, y, z, sorte = 0, on = 1) => { F3.push([x, y, z, sorte, on]); return F3.length - 1; };
  const tourner = (G, rot, x, y, z) => { for (const g of G) { if (rot) tournerY(g, rot); deplacer(g, x, y, z); I.push(g); } };

  /* -- les bancs de la nef : vingt et un rangs de chaque côté de l'allée, tournés vers le chœur ; près de la chaire, les bancs
     du nord sont plus courts */
  const RANGS = LIN_(129.6, 148.6, 21);
  for (const x of RANGS) for (const s of [-1, 1]) {
    const court = s < 0 && Math.abs(x - 141.5) < 1.3, z0 = ZC + s * 1.05, z1 = ZC + s * (court ? 3.0 : 4.25), zc = (z0 + z1) / 2, l = Math.abs(z1 - z0);
    I.push(B(0.42, 0.05, l, CH, x, Y0 + 0.45, zc), B(0.05, 0.5, l, CH, x - 0.23, Y0 + 0.74, zc), B(0.18, 0.03, l, CH2, x - 0.31, Y0 + 0.93, zc), B(0.16, 0.07, l, CH2, x + 0.3, Y0 + 0.13, zc));
    for (const z of [z0, z1]) { I.push(B(0.66, 0.98, 0.05, CH2, x - 0.03, Y0 + 0.49, z), S(0.12, CH2, x - 0.03, Y0 + 1.0, z, 1.6, 0.6, 0.4, 0)); doux.rect(x - 0.36, z - 0.025, x + 0.3, z + 0.025, Y0, 0.42, 0.12); }
    doux.rect(x - 0.36, Math.min(z0, z1), x + 0.38, Math.max(z0, z1), Y0, 0.36, 0.26);
    for (const k of court ? [0.45] : [0.45, 1.5, 2.6]) lieux.bancs.push({ x: x + 0.05, z: ZC + s * (1.05 + k), h: Math.PI / 2, s, rang: x, bout: k < 1 });
  }
  L(129.25, ZC - 4.33, 149.0, ZC - 0.97); L(129.25, ZC + 0.97, 149.0, ZC + 4.33);
  // des chaises paillées dans le bras nord du transept
  for (const x of LIN_(153.2, 158.6, 6)) for (const z of LIN_(ZC - 14.2, ZC - 10.4, 6)) {
    const P = '#7a5c3a';
    for (const [dx, dz] of [[-0.18, -0.18], [-0.18, 0.18], [0.18, -0.18], [0.18, 0.18]]) I.push(B(0.035, dx < 0 ? 0.95 : 0.45, 0.035, P, x + dx, Y0 + (dx < 0 ? 0.475 : 0.225), z + dz));
    I.push(B(0.4, 0.04, 0.4, '#c4a05a', x, Y0 + 0.46, z), B(0.03, 0.06, 0.38, P, x - 0.18, Y0 + 0.72, z), B(0.03, 0.06, 0.38, P, x - 0.18, Y0 + 0.88, z));
    doux.rect(x - 0.2, z - 0.2, x + 0.2, z + 0.2, Y0, 0.24, 0.16);
  }
  L(152.9, ZC - 14.5, 158.9, ZC - 10.1);

  /* -- la chaire à prêcher, contre le pilier nord du milieu : la cuve à six pans sculptés sur sa colonne, l'escalier qui
     tourne autour du pilier, le dossier, l'abat-voix et son ange */
  {
    const x = 141.5, z = ZC - VN + 1.15, y = Y0 + 2.4;
    I.push(C(0.16, 0.22, 2.4, 8, CH, x, Y0 + 1.2, z), C(0.72, 0.45, 0.35, 6, CH, x, y - 0.17, z), C(0.74, 0.74, 1.0, 6, CH, x, y + 0.5, z), C(0.8, 0.8, 0.08, 6, CH2, x, y + 1.02, z));
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6, nx = Math.cos(a), nz = Math.sin(a); if (nz < -0.3) continue; const F = face([x + nx * 0.66, 0, z + nz * 0.66], [-nz, 0, nx], [nx, 0, nz]); ruban(at, F, contour({ c: 0, a: 0.22, ys: y + 0.12, yk: y + 0.6, R: 1.5 }, 0), 0, 0.04, 0, 0.04, OR2, undefined, [0, y + 0.4]); }
    for (let k = 0; k < 9; k++) { const t = k / 9; I.push(B(0.32, 0.06, 0.8, CH2, x + 1.0 - t * 0.25, Y0 + 0.24 + t * 2.16, z - 0.9 + t * 0.6)); }
    I.push(B(0.06, 1.0, 0.06, CH, x + 0.95, Y0 + 1.4, z - 0.3), B(0.06, 2.4, 0.9, CH, x, y + 1.8, z - 0.72), C(1.0, 1.0, 0.22, 6, CH, x, y + 3.15, z), C(1.02, 0.9, 0.12, 6, OR2, x, y + 3.0, z));
    pinacle(at, I, x, z, 0.32, y + 3.26, y + 3.6, y + 4.6, OR2);
    statue(I, x, y + 4.62, z, 0, 0.6, { robe: BLANC, chair: '#e8d2b8', nimbe: OR, attribut: 'livre' });
    L(x - 0.9, z - 1.3, x + 1.25, z + 0.8);
    doux.rond(x, z, 0.22, Y0, 0.4, 0.45); doux.rect(x + 0.75, z - 1.25, x + 1.2, z - 0.5, Y0, 0.3, 0.3);
    lieux.chaire = { x, y, z };
  }

  /* -- la croisée : l'estrade, l'autel face au peuple (son devant d'autel violet de l'Avent), l'ambon, le siège, la couronne
     de l'Avent et ses quatre bougies (trois violettes, une rose : allumées selon la semaine) */
  {
    const x = 157.2, y = NIV.croisee;
    I.push(B(1.0, 0.95, 2.1, MB, x, y + 0.475, ZC), B(1.06, 0.03, 2.2, BLANC, x, y + 0.96, ZC), B(0.02, 0.82, 1.9, '#5b3a6e', x - 0.52, y + 0.53, ZC), B(0.025, 0.5, 0.06, OR, x - 0.535, y + 0.6, ZC), B(0.025, 0.06, 0.32, OR, x - 0.535, y + 0.7, ZC));
    for (const s of [-1, 1]) { I.push(C(0.06, 0.08, 0.25, 8, OR, x, y + 1.1, ZC + s * 0.85), C(0.025, 0.025, 0.3, 6, CIRE, x, y + 1.38, ZC + s * 0.85)); flamme(x, y + 1.56, ZC + s * 0.85); }
    // l'ambon et son voile violet ; le siège de celui qui préside, deux tabourets
    I.push(B(0.5, 1.15, 0.55, MB, 155.1, y + 0.575, ZC + 2.7), B(0.6, 0.06, 0.6, MB, 154.95, y + 1.18, ZC + 2.7, 0), B(0.02, 0.5, 0.42, '#5b3a6e', 154.82, y + 0.8, ZC + 2.7));
    I.push(B(0.6, 0.5, 0.6, CH, 159.3, y + 0.25, ZC - 2.4), B(0.08, 1.4, 0.6, CH, 159.58, y + 0.7, ZC - 2.4), B(0.42, 0.06, 0.6, '#7a1f24', 159.3, y + 0.52, ZC - 2.4));
    // la couronne de l'Avent, sur son trépied, devant l'ambon
    const cx = 154.6, cz = ZC - 2.5, cy = Y0 + 1.15;
    I.push(C(0.03, 0.05, 1.1, 6, FER, cx, Y0 + 0.6, cz), C(0.3, 0.3, 0.03, 12, FER, cx, cy - 0.04, cz));
    for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; I.push(S(0.09, k % 3 ? '#2f5a34' : '#3f6b3a', cx + Math.cos(a) * 0.32, cy + 0.02, cz + Math.sin(a) * 0.32, 1.3, 0.7, 1.3, 0)); if (k % 4 === 1) I.push(S(0.03, '#a02028', cx + Math.cos(a) * 0.34, cy + 0.08, cz + Math.sin(a) * 0.34)); }
    lieux.avent = [];
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4, px = cx + Math.cos(a) * 0.32, pz = cz + Math.sin(a) * 0.32; I.push(C(0.035, 0.035, 0.26, 8, k === 2 ? '#d88aa8' : '#5b3a6e', px, cy + 0.15, pz)); lieux.avent.push(flamme(px, cy + 0.31, pz, 0, 0)); }
    doux.rect(x - 0.5, ZC - 1.05, x + 0.5, ZC + 1.05, y, 0.36, 0.3); doux.rect(154.85, ZC + 2.42, 155.35, ZC + 2.98, y, 0.33, 0.25);
    doux.rect(159.0, ZC - 2.7, 159.62, ZC - 2.1, y, 0.33, 0.25); doux.rond(cx, cz, 0.06, y, 0.3, 0.25);
    // (l'estrade se parcourt, ses degrés aussi : l'autel, l'ambon, le siège et la couronne arrêtent)
    L(x - 0.55, ZC - 1.1, x + 0.55, ZC + 1.1); L(154.8, ZC + 2.4, 155.4, ZC + 3.0); L(158.95, ZC - 2.75, 159.65, ZC - 2.05); L(cx - 0.36, cz - 0.36, cx + 0.36, cz + 0.36);
    lieux.autelCroisee = { x, z: ZC };
    LAMPES.transept.push([156.5, 11.5, ZC], [156.5, 4.5, ZC]);
  }

  /* -- la table de communion : le haut des degrés du chœur, une balustrade de fer forgé et de marbre, ouverte au milieu */
  {
    const x = XT1 + 0.42, y = NIV.choeur;
    for (const s of [-1, 1]) {
      const z0 = ZC + s * 0.75, z1 = ZC + s * VNI, zc = (z0 + z1) / 2, l = Math.abs(z1 - z0);
      I.push(B(0.32, 0.07, l, MB, x, y + 0.82, zc), B(0.36, 0.12, l, '#2a2b2e', x, y + 0.06, zc));
      for (let z = Math.min(z0, z1) + 0.1; z < Math.max(z0, z1); z += 0.16) I.push(B(0.025, 0.66, 0.025, FER, x, y + 0.44, z));
      for (let z = Math.min(z0, z1) + 0.4; z < Math.max(z0, z1); z += 0.8) I.push(C(0.12, 0.12, 0.02, 10, OR2, x, y + 0.45, z, 'x'));
      L(x - 0.2, Math.min(z0, z1), x + 0.2, Math.max(z0, z1)); doux.rect(x - 0.18, Math.min(z0, z1), x + 0.18, Math.max(z0, z1), y, 0.32, 0.22);
    }
  }

  /* -- les stalles du chœur, de chaque côté : deux rangs de chêne, le haut dossier et son dais à pinacles */
  for (const s of [-1, 1]) {
    const z = ZC + s * (VNI - 0.45), x0 = XT1 + 0.9, x1 = XCH - 0.9, l = x1 - x0, xm = (x0 + x1) / 2, y = NIV.choeur;
    I.push(B(l, 0.18, 0.9, CH2, xm, y + 0.09, z), B(l, 0.06, 0.5, CH, xm, y + 0.62, z - s * 0.05), B(l, 2.6, 0.08, CH, xm, y + 1.5, z + s * 0.4), B(l + 0.2, 0.14, 0.6, CH2, xm, y + 2.85, z + s * 0.15));
    for (let k = 0; k <= 6; k++) { const x = x0 + l * k / 6; I.push(B(0.06, 0.9, 0.5, CH2, x, y + 0.55, z)); pinacle(at, I, x, z + s * 0.3, 0.14, y + 2.92, y + 3.1, y + 3.6, CH2); if (k < 6) lieux.bancs.push({ x: x + l / 12, z: z - s * 0.02, h: -s * Math.PI / 2, s: 0, stalle: true, y0: y + 0.18 }); }
    I.push(B(l, 0.95, 0.35, CH, xm, y + 0.48, z - s * 0.75), B(l, 0.04, 0.42, CH2, xm, y + 0.97, z - s * 0.75));
    L(x0 - 0.1, Math.min(z - s * 1.0, z + s * 0.5), x1 + 0.1, Math.max(z - s * 1.0, z + s * 0.5));
    doux.rect(x0, Math.min(z - s * 0.92, z + s * 0.44), x1, Math.max(z - s * 0.92, z + s * 0.44), y, 0.36, 0.3);
  }

  /* -- le maître-autel et son retable doré : la table de marbre et ses arcatures dorées, l'Agneau, les gradins, le tabernacle
     et sa porte, les six chandeliers, le crucifix ; le retable à trois niches (saint Pierre, saint Vincent, saint Paul) sous
     leurs gâbles, les pinacles ; les fleurs ; la lampe du sanctuaire */
  {
    const x = XAUTEL, y = NIV.predelle, Fa = face([x - 0.48, 0, 0], [0, 0, 1], [-1, 0, 0]);
    I.push(B(0.95, 1.0, 2.7, MB, x, y + 0.5, ZC), B(1.02, 0.07, 2.8, MB, x, y + 1.03, ZC), B(1.0, 0.025, 2.75, BLANC, x - 0.02, y + 1.075, ZC));
    for (let k = -2; k <= 2; k++) ruban(at, Fa, contour({ c: ZC + k * 0.5, a: 0.19, ys: y + 0.12, yk: y + 0.62, R: 1.5 }, 0), 0, 0.045, 0, 0.04, OR, undefined, [ZC + k * 0.5, y + 0.5]);
    I.push(C(0.2, 0.2, 0.04, 16, OR, x - 0.5, y + 0.52, ZC, 'x'), S(0.1, '#f4f1ea', x - 0.52, y + 0.52, ZC, 0.5, 0.8, 1.2, 0));
    I.push(B(0.36, 0.2, 2.5, MB, x + 0.42, y + 1.18, ZC), B(0.3, 0.2, 2.2, MB, x + 0.62, y + 1.38, ZC));
    // le tabernacle doré, sa porte et sa croix, son petit dôme ; l'exposition au-dessus, sous un dais à pinacles
    I.push(B(0.6, 0.78, 0.74, OR, x + 0.35, y + 1.5, ZC), B(0.04, 0.5, 0.42, OR2, x + 0.03, y + 1.45, ZC), B(0.05, 0.3, 0.05, '#f4f1ea', x + 0.0, y + 1.47, ZC), B(0.05, 0.05, 0.2, '#f4f1ea', x + 0.0, y + 1.53, ZC));
    I.push(C(0.05, 0.42, 0.45, 8, OR, x + 0.35, y + 2.12, ZC), B(0.04, 0.4, 0.04, OR, x + 0.35, y + 2.52, ZC), B(0.04, 0.04, 0.22, OR, x + 0.35, y + 2.6, ZC));
    // les six chandeliers et leurs cierges
    for (const dz of [-1.15, -0.8, -0.45, 0.45, 0.8, 1.15]) { const xx = x + 0.55, yy = y + 1.48; I.push(C(0.09, 0.12, 0.08, 8, OR, xx, yy + 0.04, ZC + dz), C(0.025, 0.035, 0.55, 6, OR, xx, yy + 0.32, ZC + dz), C(0.06, 0.03, 0.06, 8, OR, xx, yy + 0.62, ZC + dz), C(0.03, 0.03, 0.42, 6, CIRE, xx, yy + 0.86, ZC + dz)); flamme(xx, yy + 1.1, ZC + dz); }
    // le crucifix
    I.push(B(0.05, 1.2, 0.07, OR, x + 0.6, y + 2.95, ZC), B(0.05, 0.07, 0.6, OR, x + 0.6, y + 3.25, ZC), S(0.05, '#e8d2b8', x + 0.56, y + 3.35, ZC), C(0.04, 0.03, 0.42, 6, '#e8d2b8', x + 0.56, y + 3.05, ZC));
    // les fleurs (la sacristine les change) : deux vases de lys et de roses rouges
    lieux.fleurs = [];
    for (const s of [-1, 1]) { const fz = ZC + s * 1.55, fx = x + 0.45; I.push(C(0.07, 0.05, 0.22, 8, OR2, fx, y + 1.39, fz)); for (let k = 0; k < 7; k++) I.push(S(0.06, k % 3 ? BLANC : '#a8182a', fx + Math.cos(k * 2.4) * 0.11, y + 1.6 + (k % 3) * 0.07, fz + Math.sin(k * 2.4) * 0.11, 1, 1, 1, 0)); lieux.fleurs.push({ x: fx, z: fz }); }
    // le retable : son soubassement, trois niches au fond bleu étoilé sous leurs arcs et leurs gâbles dorés, les pinacles
    const xr = x + 0.95, y0 = y + 1.3, Fr = face([xr - 0.12, 0, 0], [0, 0, 1], [-1, 0, 0]);
    I.push(B(0.3, 0.55, 4.4, OR2, xr, y0 + 0.27, ZC));
    const NICHES = [[ZC - 1.45, 0.55, 3.0, { attribut: 'livre', robe: '#e9e2cf', manteau: '#7a1f24' }], [ZC, 0.75, 3.9, { attribut: 'grappe', robe: BLANC, manteau: '#8a1f2a', nimbe: OR }], [ZC + 1.45, 0.55, 3.0, { attribut: 'epee', robe: '#e9e2cf', manteau: '#2f4f8a' }]];
    for (const [z, a, h, o] of NICHES) {
      const t = { c: z, a, ys: y0 + 0.55, yk: y0 + 0.55 + h, R: 1.45 };
      polygone(at, contour(t, 0).map(([u, yy]) => fp(Fr, u, yy, -0.1)), COUL.etoiles, undefined, [-1, 0, 0]);
      ruban(at, Fr, contour(t, 0), 0, 0.12, -0.1, 0.06, OR, undefined, [z, t.yk]);
      statue(I, xr - 0.2, y0 + 0.62, z, -Math.PI / 2, h * 0.62, { nimbe: OR, chair: '#e8d2b8', ...o });
      gable(at, I, Fr, z - a - 0.14, z + a + 0.14, t.yk + flecheArc(a, 1.45) * 0.4, t.yk + flecheArc(a, 1.45) + 1.1 + (a > 0.6 ? 0.8 : 0), 0.08, 0.1, OR);
    }
    for (const z of [ZC - 2.2, ZC - 0.85, ZC + 0.85, ZC + 2.2]) { I.push(B(0.22, 4.2, 0.22, OR2, xr - 0.05, y0 + 2.6, z)); pinacle(at, I, xr - 0.05, z, 0.22, y0 + 4.7, y0 + 5.0, y0 + 6.1, OR); }
    I.push(B(0.12, 2.2, 0.12, OR, xr - 0.05, y0 + 7.4, ZC), B(0.12, 0.12, 0.9, OR, xr - 0.05, y0 + 7.9, ZC));
    L(x - 0.55, ZC - 2.3, xr + 0.3, ZC + 2.3);
    doux.rect(x - 0.48, ZC - 1.35, x + 0.48, ZC + 1.35, y, 0.38, 0.3);
    lieux.autel = { x: x - 0.85, z: ZC, y: NIV.sanctuaire };
    // la lampe du sanctuaire, rouge, suspendue à sa chaîne
    const lx = x - 1.7, lz = ZC - 2.4;
    I.push(B(0.02, 14.5, 0.02, OR2, lx, 11.6, lz), C(0.14, 0.07, 0.3, 8, OR, lx, 4.3, lz), C(0.08, 0.08, 0.16, 8, '#a01f1f', lx, 4.42, lz), C(0.15, 0.08, 0.06, 8, OR, lx, 4.55, lz));
    flamme(lx, 4.46, lz, 1);
    LAMPES.abside.push([x - 1.0, 4.2, ZC], [x - 2.5, 9.0, ZC]);
    LAMPES.choeur.push([164.5, 9.0, ZC - 2.0], [164.5, 9.0, ZC + 2.0], [x - 1.5, 3.5, ZC]);
  }

  /* -- les autels des absidioles : la Vierge à l'Enfant au nord (devant elle, le présentoir des lumignons, le tronc, un
     prie-Dieu, les ex-voto au mur), saint Joseph au sud */
  for (const A of ABS) {
    const nord = A.s < 0, x = XCH + 1.15, z = A.cz;
    I.push(B(0.6, 0.95, 1.4, MB, x, Y0 + 0.475, z), B(0.66, 0.05, 1.5, MB, x, Y0 + 0.97, z), B(0.62, 0.02, 1.42, BLANC, x - 0.01, Y0 + 1.0, z), C(0.32, 0.36, 0.7, 8, TU, x + 0.55, Y0 + 1.35, z));
    statue(I, x + 0.55, Y0 + 1.7, z, -Math.PI / 2, 1.55, nord ? { robe: BLANC, manteau: '#3d6fb0', voile: '#3d6fb0', chair: '#ecd6bc', nimbe: OR, couronne: OR, attribut: 'enfant' } : { robe: '#d9c9a8', manteau: '#7a5a3a', chair: '#e3c9a8', nimbe: OR, attribut: 'lys' });
    for (const dz of [-0.45, 0.45]) { I.push(C(0.05, 0.07, 0.2, 8, OR, x - 0.05, Y0 + 1.1, z + dz), C(0.03, 0.03, 0.26, 6, CIRE, x - 0.05, Y0 + 1.33, z + dz)); flamme(x - 0.05, Y0 + 1.48, z + dz); }
    L(x - 0.35, z - 0.8, XCH + 2.2, z + 0.8); doux.rect(x - 0.3, z - 0.7, x + 0.3, z + 0.7, Y0, 0.38, 0.3); doux.rond(x + 0.55, z, 0.36, Y0, 0.35, 0.3);
    (nord ? LAMPES.absN : LAMPES.absS).push([x - 0.4, 2.2, z]);
    lieux.prier[nord ? 'vierge' : 'joseph'] = { x: XCH - 0.9, z, h: Math.PI / 2 };
    if (nord) {
      // le présentoir des lumignons : un plateau de fer en gradins, trois rangs de huit, le tronc à côté
      const px = XCH - 1.55, pz = z;
      I.push(B(0.05, 0.85, 0.05, FER, px - 0.25, Y0 + 0.42, pz - 0.75), B(0.05, 0.85, 0.05, FER, px - 0.25, Y0 + 0.42, pz + 0.75), B(0.05, 1.05, 0.05, FER, px + 0.25, Y0 + 0.52, pz - 0.75), B(0.05, 1.05, 0.05, FER, px + 0.25, Y0 + 0.52, pz + 0.75));
      for (let r = 0; r < 3; r++) {
        const yy = Y0 + 0.86 + r * 0.1, xx = px - 0.18 + r * 0.18;
        I.push(B(0.17, 0.02, 1.6, '#3a3a3e', xx, yy, pz));
        for (let k = 0; k < 8; k++) { const zz = pz - 0.7 + k * 0.2; I.push(C(0.035, 0.035, 0.03, 8, '#d8d4c8', xx, yy + 0.025, zz)); lieux.lumignons.push(flamme(xx, yy + 0.07, zz, 0, R_LUMIGNONS[r * 8 + k])); }
      }
      I.push(B(0.3, 0.5, 0.3, '#4a3324', px, Y0 + 1.1, pz + 1.1), B(0.32, 0.03, 0.32, FER, px, Y0 + 1.36, pz + 1.1), B(0.3, 0.75, 0.05, FER, px - 0.05, Y0 + 0.4, pz + 1.1));
      I.push(B(0.6, 0.12, 0.5, CH, XCH - 0.6, Y0 + 0.06, pz), B(0.08, 0.9, 0.5, CH, XCH - 0.88, Y0 + 0.45, pz), B(0.22, 0.04, 0.5, CH2, XCH - 0.8, Y0 + 0.92, pz, 0)); // (le prie-Dieu)
      L(px - 0.35, pz - 0.85, px + 0.35, pz + 1.3);
      for (const [dx, dz] of [[-0.25, -0.75], [-0.25, 0.75], [0.25, -0.75], [0.25, 0.75]]) doux.rond(px + dx, pz + dz, 0.03, Y0, 0.3, 0.14);
      doux.rect(px - 0.15, pz + 0.95, px + 0.15, pz + 1.25, Y0, 0.32, 0.2); doux.rect(XCH - 0.9, pz - 0.25, XCH - 0.3, pz + 0.25, Y0, 0.3, 0.2);
      lieux.cierge = { x: px - 0.75, z: pz, h: Math.PI / 2, rack: { x: px, z: pz } };
      LAMPES.basChN.push([px, 1.6, pz]);
      // les ex-voto au mur du bas-côté du chœur, près de la Vierge
      panneauF(PG, 'exvoto', FN, XCH - 2.9, XCH - 1.3, 1.7, 2.5, -(VA1 - VA0) - 0.02);
    }
  }

  /* -- les confessionnaux : un dans chaque bas-côté, contre le mur ; la loge du prêtre et sa porte à claire-voie, les deux
     côtés des pénitents et leurs rideaux rouges, le fronton et sa croix */
  for (const [x, s] of [[138.0, -1], [143.4, 1]]) {
    const z = ZC + s * (VA0 - 0.55), r = s < 0 ? 0 : Math.PI;
    const G = [B(1.0, 2.5, 0.95, CH, 0, 1.25, 0), B(0.8, 1.6, 0.05, CH2, 0, 1.0, 0.48), B(0.5, 0.4, 0.06, '#2b2420', 0, 1.5, 0.5)];
    for (const d of [-1, 1]) G.push(B(0.85, 2.05, 0.95, CH, d * 0.92, 1.03, 0), B(0.7, 1.7, 0.03, '#7a1f24', d * 0.92, 0.95, 0.49), B(0.85, 0.12, 1.0, CH2, d * 0.92, 2.1, 0));
    G.push(B(2.8, 0.14, 1.05, CH2, 0, 2.55, 0), B(0.06, 0.6, 0.06, CH2, 0, 3.15, 0.2), B(0.36, 0.06, 0.06, CH2, 0, 3.3, 0.2));
    tourner(G, r, x, Y0, z);
    gable(at, I, face([x, 0, z + (s < 0 ? 0.5 : -0.5)], [s < 0 ? 1 : -1, 0, 0], [0, 0, s < 0 ? 1 : -1]), -0.6, 0.6, Y0 + 2.62, Y0 + 3.35, 0, 0.06, CH2, false);
    L(x - 1.4, z - 0.5, x + 1.4, z + 0.5); doux.rect(x - 1.38, z - 0.48, x + 1.38, z + 0.48, Y0, 0.42, 0.36);
  }

  /* -- le baptistère (la première travée du bas-côté nord) : les fonts de pierre, leur couvercle de cuivre et sa croix ; le
     cierge pascal, éteint pendant l'Avent ; une grille basse */
  {
    const x = 124.0, z = ZC - 7.3;
    I.push(C(0.5, 0.62, 0.3, 8, TU2, x, Y0 + 0.15, z, 'y', Math.PI / 8), C(0.18, 0.24, 0.6, 8, TU, x, Y0 + 0.6, z), C(0.62, 0.38, 0.45, 8, TU, x, Y0 + 1.12, z, 'y', Math.PI / 8), C(0.6, 0.6, 0.06, 8, '#7a5a3a', x, Y0 + 1.37, z, 'y', Math.PI / 8), C(0.04, 0.56, 0.5, 8, '#6e4a2e', x, Y0 + 1.65, z, 'y', Math.PI / 8), B(0.04, 0.4, 0.04, OR, x, Y0 + 2.05, z), B(0.04, 0.04, 0.22, OR, x, Y0 + 2.1, z));
    I.push(C(0.08, 0.12, 1.2, 6, OR2, x + 1.2, Y0 + 0.6, z + 0.9), C(0.06, 0.06, 0.8, 8, CIRE, x + 1.2, Y0 + 1.6, z + 0.9), B(0.02, 0.18, 0.12, '#a8182a', x + 1.14, Y0 + 1.6, z + 0.9));
    for (let xx = 121.95 + 0.2; xx < 126.4; xx += 0.14) I.push(B(0.02, 0.85, 0.02, FER, xx, Y0 + 0.42, ZC - VNE - 0.25));
    I.push(B(4.4, 0.04, 0.04, FER, 124.2, Y0 + 0.85, ZC - VNE - 0.25));
    L(121.95, ZC - VNE - 0.32, 126.3, ZC - VNE - 0.18); L(x - 0.65, z - 0.65, x + 0.65, z + 0.65);
    doux.rond(x, z, 0.62, Y0, 0.4, 0.45); doux.rond(x + 1.2, z + 0.9, 0.12, Y0, 0.3, 0.2); doux.rect(121.95, ZC - VNE - 0.27, 126.3, ZC - VNE - 0.23, Y0, 0.18, 0.12);
  }

  /* -- les statues des piliers (plâtre peint, sur leur console, sous un petit dais) : Jeanne d'Arc, sainte Thérèse, saint
     Antoine, le Sacré-Cœur, saint Vincent ; le tableau des cantiques */
  for (const [x, s, o] of [
    [131.5, -1, { robe: '#b8bec6', manteau: '#c9cdd2', chair: '#ecd6bc', attribut: 'epee', nimbe: OR }],
    [136.5, -1, { robe: '#6b4a30', manteau: '#efe6d3', chair: '#ecd6bc', voile: '#2b2420', attribut: 'croix', attC: OR, nimbe: OR }],
    [146.5, -1, { robe: '#6b4a30', manteau: '#6b4a30', chair: '#e3c9a8', attribut: 'enfant', nimbe: OR }],
    [136.5, 1, { robe: BLANC, manteau: '#9a1f28', chair: '#ecd6bc', nimbe: OR }],
    [146.5, 1, { robe: BLANC, manteau: '#8a1f2a', chair: '#e3c9a8', attribut: 'grappe', nimbe: OR }],
  ]) {
    const z = ZC + s * (VN - 0.78), y = Y0 + 2.6;
    I.push(B(0.5, 0.12, 0.42, TU, x, y - 0.06, z), C(0.25, 0.04, 0.35, 6, TU, x, y - 0.3, z), C(0, 0.3, 0.45, 6, TU, x, y + 2.05, z), B(0.5, 0.05, 0.45, OR2, x, y + 1.82, z));
    statue(I, x, y, z, s < 0 ? 0 : Math.PI, 1.65, o);
    if (o.attribut === 'grappe') I.push(S(0.06, '#4f7a3a', x - 0.16, y + 1.45, z - s * 0.2, 0.6, 2.2, 0.4, 0));
  }
  panneau(PG, 'cantiques', [XT0 - 0.74, Y0 + 2.0, ZC - VN - 0.4], [XT0 - 0.74, Y0 + 2.0, ZC - VN + 0.4], [XT0 - 0.74, Y0 + 3.2, ZC - VN + 0.4], [XT0 - 0.74, Y0 + 3.2, ZC - VN - 0.4]);

  /* -- le chemin de croix : quatorze stations dans leurs cadres dorés à gâble, aux murs des bas-côtés et du transept */
  {
    const st = [];
    for (const x of [126.5, 131.5, 136.5, 141.5, 146.5]) st.push([FN, x, -(VA1 - VA0)]);
    st.push([FBE, ZC - 10.75, -0.9], [FBE, ZC - 15.0, -0.9], [FBE, ZC + 15.0, -0.9], [FBE, ZC + 10.75, -0.9]);
    for (const x of [146.5, 141.5, 136.5, 131.5, 126.5]) st.push([FS, x, -(VA1 - VA0)]);
    st.forEach(([F, u, d], i) => {
      const y0 = Y0 + 2.0;
      const p = fp(F, u, y0 + 0.42, d - 0.04), rot = Math.atan2(F.N[0], F.N[2]);
      I.push(tournerY(B(0.66, 0.86, 0.05, OR2, 0, 0, 0), rot)); deplacer(I[I.length - 1], p[0], p[1], p[2]);
      panneauF(PG, 'st' + (i + 1), F, u - 0.27, u + 0.27, y0 + 0.08, y0 + 0.76, d - 0.075);
      gable(at, null, F, u - 0.36, u + 0.36, y0 + 0.84, y0 + 1.22, d - 0.07, 0.04, OR2, false);
      const q = fp(F, u, y0 + 1.36, d - 0.08); I.push(B(0.03, 0.22, 0.03, OR2, q[0], q[1], q[2]), tournerY(B(0.14, 0.03, 0.03, OR2, 0, 0, 0), rot)); deplacer(I[I.length - 1], q[0], q[1] + 0.05, q[2]);
    });
  }

  /* -- la plaque aux morts (bras sud du transept, au mur ouest), son drapeau tricolore replié, la palme de bronze */
  {
    const u = ZC + 10.95, d = -0.92;
    panneauF(PG, 'morts', FBO, u + 0.62, u - 0.62, Y0 + 1.6, Y0 + 2.55, d - 0.025);
    const p = fp(FBO, u, Y0 + 2.07, d + 0.02); I.push(B(0.04, 1.05, 1.36, '#d8d2c4', p[0], p[1], p[2]));
    for (const [k, c] of [[0, '#1f3b7a'], [1, BLANC], [2, '#b8202a']]) { const q = fp(FBO, u - 0.66, Y0 + 2.9 - k * 0.0, d - 0.04 - k * 0.0); I.push(B(0.03, 0.5, 0.08, c, q[0], q[1] - 0.3, q[2] + 0.08 * (k - 1))); }
    const q = fp(FBO, u, Y0 + 1.42, d - 0.03); I.push(B(0.03, 0.04, 0.9, '#8a6a2a', q[0], q[1], q[2])); // (une baguette de bronze sous la plaque)
  }

  /* -- la crèche de Noël (bras sud du transept) : le rocher et la mousse, l'étable et son toit de chaume, la mangeoire vide
     (l'Enfant n'y sera que la nuit de Noël), Marie, Joseph, le bœuf et l'âne, deux bergers, les moutons, l'ange, l'étoile ;
     le ciel étoilé peint par les enfants du catéchisme ; deux sapins et leurs guirlandes ; la barrière */
  {
    const x0 = 152.8, x1 = 160.2, z0 = ZC + 12.2, z1 = ZC + VB0 - 0.05, xc = (x0 + x1) / 2, y = Y0 + 0.3;
    I.push(B(x1 - x0, 0.3, z1 - z0, '#6b5a44', xc, Y0 + 0.15, (z0 + z1) / 2));
    const r2 = hasard(25);
    for (let k = 0; k < 22; k++) I.push(S(0.25 + r2() * 0.35, r2() < 0.5 ? '#7d7466' : '#5e6a3a', x0 + r2() * (x1 - x0), y + 0.05, z0 + 0.4 + r2() * (z1 - z0 - 0.6), 1.4, 0.55, 1.2, 0));
    // l'étable : quatre poteaux, le toit de chaume, le fond de planches, la mangeoire et la paille
    for (const [dx, dz] of [[-1.3, 0], [1.3, 0], [-1.3, 1.9], [1.3, 1.9]]) I.push(B(0.12, 2.1, 0.12, '#5a3f2b', xc + dx, y + 1.05, z0 + 0.8 + dz));
    { const g = B(3.1, 0.12, 2.4, '#b8965a', 0, 0, 0); g.rotateX(-0.42); deplacer(g, xc, y + 2.28, z0 + 1.75); I.push(g); }
    I.push(B(2.7, 1.9, 0.06, '#6e5a44', xc, y + 0.95, z0 + 2.75), B(0.7, 0.3, 0.4, '#7a5a3a', xc, y + 0.25, z0 + 1.45), S(0.32, '#d8b860', xc, y + 0.42, z0 + 1.45, 1.1, 0.25, 0.6, 0), S(0.4, '#c9a85a', xc + 0.9, y + 0.05, z0 + 2.2, 1.4, 0.3, 1, 0));
    statue(I, xc - 0.65, y, z0 + 1.35, Math.PI * 0.85 - Math.PI, 1.0, { robe: BLANC, manteau: '#3d6fb0', voile: '#3d6fb0', chair: '#ecd6bc', nimbe: OR });
    statue(I, xc + 0.7, y, z0 + 1.4, -Math.PI * 0.2 - Math.PI * 0.8, 1.45, { robe: '#8a6a4a', manteau: '#6b4a30', chair: '#e3c9a8', nimbe: OR, attribut: 'croix', attC: '#6b4a30' });
    // le bœuf et l'âne
    for (const [dx, c, k] of [[-0.85, '#7a5134', 1], [0.85, '#8d8a86', 0.8]]) {
      const bx = xc + dx, bz = z0 + 2.25;
      I.push(B(0.8 * k, 0.5 * k, 0.4 * k, c, bx, y + 0.42 * k, bz), S(0.17 * k, c, bx + (dx < 0 ? 0.48 : -0.48) * k, y + 0.6 * k, bz - 0.05, 1.3, 1, 0.9, 0));
      for (const [lx, lz] of [[-0.3, -0.14], [0.3, -0.14], [-0.3, 0.14], [0.3, 0.14]]) I.push(B(0.07 * k, 0.32 * k, 0.07 * k, c, bx + lx * k, y + 0.16 * k, bz + lz * k));
    }
    // deux bergers, l'un avec un agneau ; les moutons
    statue(I, x0 + 1.1, y, z0 + 0.9, Math.PI * 0.75, 1.3, { robe: '#7a6a4a', manteau: '#5a6a3a', chair: '#d9b896', attribut: 'croix', attC: '#5a3f2b' });
    statue(I, x1 - 1.0, y, z0 + 0.8, -Math.PI * 0.7, 1.25, { robe: '#8a5a3a', manteau: '#b8a27a', chair: '#c9a07a', attribut: 'enfant', enfantC: '#f2efe8' });
    for (const [mx, mz] of [[x0 + 1.9, z0 + 0.6], [x0 + 2.5, z0 + 1.0], [x1 - 1.9, z0 + 0.5], [x1 - 2.4, z0 + 1.1]]) I.push(S(0.2, '#ece6d8', mx, y + 0.22, mz, 1.4, 0.9, 1, 1), S(0.07, '#3a3530', mx + 0.25, y + 0.3, mz, 1.2, 1, 0.9, 0));
    // l'ange au-dessus de l'étable, ses ailes ; l'étoile dorée et sa lumière
    statue(I, xc, y + 2.55, z0 + 1.2, Math.PI, 0.85, { robe: BLANC, chair: '#ecd6bc', nimbe: OR });
    I.push(B(0.04, 0.5, 0.35, '#f4f1ea', xc - 0.18, y + 3.1, z0 + 1.3, 0.4), B(0.04, 0.5, 0.35, '#f4f1ea', xc + 0.18, y + 3.1, z0 + 1.3, -0.4));
    I.push(S(0.16, OR, xc, y + 3.9, z0 + 1.7, 1, 1, 0.4, 1), B(0.04, 0.6, 0.03, OR, xc, y + 3.9, z0 + 1.7), B(0.6, 0.04, 0.03, OR, xc, y + 3.9, z0 + 1.7), B(0.025, 0.9, 0.02, OR, xc, y + 3.55, z0 + 1.7));
    flamme(xc, y + 3.9, z0 + 1.62, 2);
    panneau(PG, 'ciel', [x1 - 0.1, Y0 + 0.4, z1 - 0.03], [x0 + 0.1, Y0 + 0.4, z1 - 0.03], [x0 + 0.1, Y0 + 4.2, z1 - 0.03], [x1 - 0.1, Y0 + 4.2, z1 - 0.03]);
    // deux sapins, leurs boules rouges et leurs petites lumières
    for (const sx of [x0 + 0.3, x1 - 0.3]) {
      const sz = z0 + 1.6;
      I.push(C(0.07, 0.09, 0.5, 6, '#5a3f2b', sx, y + 0.25, sz));
      for (let k = 0; k < 4; k++) I.push(teinter(C(0.08, 0.85 - k * 0.17, 0.9, 10, '#ffffff', sx, y + 0.75 + k * 0.62, sz), k % 2 ? '#24452c' : '#2b5233', T.feuillage));
      for (let k = 0; k < 14; k++) { const a = k * 2.4, hh = 0.5 + (k / 14) * 2.3, rr = 0.85 * (1 - hh / 3.2) + 0.05; const px = sx + Math.cos(a) * rr, pz = sz + Math.sin(a) * rr; if (k % 3 === 0) I.push(S(0.05, '#b8202a', px, y + hh, pz)); else flamme(px, y + hh, pz, 2); }
      I.push(S(0.09, OR, sx, y + 3.4, sz, 1, 1.4, 1, 0));
    }
    for (let x = x0; x <= x1; x += 0.6) I.push(B(0.05, 0.6, 0.05, '#6e4a2e', x, Y0 + 0.3, z0 - 0.15));
    I.push(B(x1 - x0, 0.05, 0.04, '#6e4a2e', xc, Y0 + 0.55, z0 - 0.15), B(x1 - x0, 0.05, 0.04, '#6e4a2e', xc, Y0 + 0.3, z0 - 0.15));
    L(x0 - 0.1, z0 - 0.25, x1 + 0.1, z1); doux.rect(x0, z0, x1, z1, Y0, 0.36, 0.32);
    lieux.prier.creche = { x: xc, z: z0 - 0.9, h: 0 };
    LAMPES.transept.push([xc, 3.2, z0 + 0.6]);
  }

  /* -- les lustres : un dans chaque travée de la nef, une couronne à la croisée, un dans chaque bras ; deux suspensions dans
     le chœur et dans chaque bas-côté. Leurs ampoules en forme de bougie (des lampes du décor : allumées dedans, le jour) */
  const lustre = (x, y, z, r, n, ht) => {
    I.push(B(0.025, ht - y, 0.025, '#4a4036', x, (ht + y) / 2, z));
    for (const [rr, yy, k] of [[r, y, n], [r * 0.6, y + 0.5, Math.round(n * 0.6)]]) {
      for (let i = 0; i < 12; i++) { const a0 = i / 12 * Math.PI * 2, a1 = (i + 1) / 12 * Math.PI * 2, mx = x + Math.cos((a0 + a1) / 2) * rr, mz = z + Math.sin((a0 + a1) / 2) * rr; I.push(B(rr * 0.55, 0.05, 0.04, '#3e3428', mx, yy, mz, Math.PI / 2 - (a0 + a1) / 2)); }
      for (let i = 0; i < k; i++) { const a = i / k * Math.PI * 2, px = x + Math.cos(a) * rr, pz = z + Math.sin(a) * rr; I.push(C(0.022, 0.022, 0.14, 6, CIRE, px, yy + 0.11, pz), S(0.035, LAMPE, px, yy + 0.21, pz, 0.7, 1.2, 0.7, 0)); }
    }
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; I.push(B(0.02, 0.9, 0.02, '#3e3428', x + Math.cos(a) * r * 0.5, y + 0.45, z + Math.sin(a) * r * 0.5)); }
  };
  for (const x of [129, 134, 139, 144, 149]) { lustre(x, 9.6, ZC, 0.85, 10, VN1 - 0.3); LAMPES.nef.push([x, 9.4, ZC]); }
  lustre(156.5, 11.8, ZC, 1.4, 16, VN1 - 0.3);
  for (const s of [-1, 1]) { lustre(156.5, 9.8, ZC + s * 11.0, 0.8, 8, VN1 - 0.3); LAMPES.transept.push([156.5, 9.6, ZC + s * 11.0]); }
  for (const s of [-1, 1]) for (const x of [129, 139, 149]) {
    const z = ZC + s * (VA0 + VNE) / 2;
    I.push(B(0.02, VA_1 - 6.0, 0.02, '#4a4036', x, (VA_1 + 6.0) / 2, z), C(0.16, 0.24, 0.3, 8, '#3e3428', x, 5.9, z), S(0.12, LAMPE, x, 5.75, z, 1, 1.1, 1, 0));
    LAMPES[s < 0 ? 'basN' : 'basS'].push([x, 5.6, z]);
  }
  LAMPES.tour.push([122.5, 7.5, ZC], [125.0, 3.4, ZC]);
  for (const s of [-1, 1]) LAMPES[s < 0 ? 'basChN' : 'basChS'].push([164.5, 6.0, ZC + s * 7.4]);
  // le jour qui entre par les baies : une lampe devant chaque grande baie des bas-côtés (plus claire au sud, au soleil)
  for (const x of XB) { LAMPES.basS.push([x, 6.0, ZC + VA0 - 1.0]); LAMPES.basN.push([x, 6.0, ZC - VA0 + 1.0]); }
  // l'orgue : la console et son pupitre éclairé
  LAMPES.tour.push([XORGUE, YTRIB + 2.0, ZC]);

  // les lieux pour le jeu : l'orgue (la place de l'organiste), la sacristie (sa porte dans le bas-côté nord du chœur)
  lieux.orgue = { x: XORGUE + 0.62, z: ZC, h: -Math.PI / 2, y0: YTRIB, siege: 0.5 };
  lieux.sacristie = { x: XT1 + 3.2, z: ZC - VA0 + 0.5, porte: { x: XT1 + 3.2, z: ZC - VA0 } };
  I.push(B(1.0, 2.2, 0.06, BOIS_P, XT1 + 3.2, Y0 + 1.1, ZC - VA0 + 0.03), B(1.2, 0.18, 0.1, TU, XT1 + 3.2, Y0 + 2.3, ZC - VA0 + 0.05));
  return { F3, LAMPES, lieux };
}
/* ------------------------------------------------------------------ les vitraux et leur lumière
   Les verres vus de dedans (un maillage, la texture peinte) : ils s'allument au jour (uJour), plus fort au soleil (ceux du
   sud et de l'ouest : le soleil du jeu ne bouge pas, il est bas, au sud-ouest). La lumière de chaque baie au soleil, projetée
   le long des rayons sur le dallage (ou sur le mur du nord) : une flaque colorée, l'image même du vitrail, floue ; et le
   rayon dans la poussière, de la baie à la flaque ; des grains de poussière qui y flottent. */
const SOL = SOLEIL.clone().normalize(), RAY = SOL.clone().negate();
// la case et ses coordonnées pour un point (u, y) d'une baie : de dedans, la droite de l'image est vers -U
function uvBaie(b, u, y) {
  const t = b.t, y0 = t.rond ? t.yk - t.a : t.ys, y1 = t.rond ? t.yk + t.a : t.yk + flecheArc(t.a, t.R);
  return uvCase(b.v, 1 - (u - (t.c - t.a)) / (2 * t.a), (y - y0) / (y1 - y0));
}
// un point du sol de l'église ? (la nef et les bas-côtés, le transept, le chœur et ses bas-côtés)
const dansNef = (x, z) => { const v = Math.abs(z - ZC); return (x > XF + 0.5 && x < XCH && v < VA0 - 0.05) || (x > XT0 + 0.5 && x < XT1 - 0.5 && v < VB0 - 0.05); };
// Ce qui fait de l'ombre à la lumière des vitraux (sa flaque sur le dallage, sur le mur du nord) : les piliers (des cylindres
// jusqu'au-dessus des chapiteaux, là où les arcades prennent le relais) et les bancs de la nef (un bloc, de leur pied à leur
// dossier). Le rayon part du point éclairé vers le soleil ; l'ombre est d'autant plus floue que ce qui la porte est loin (la
// baie est une grande source). Rend la part de lumière qui passe.
const PILIERS_O = [
  ...[131.5, 136.5, 141.5, 146.5].flatMap(x => [-1, 1].map(s => [x, ZC + s * VN, 0.78, EG.cap + 1.2])),
  ...[XT0, XT1].flatMap(x => [-1, 1].map(s => [x, ZC + s * VN, 0.95, EG.cap + 2.0])),
  ...[-1, 1].map(s => [XCH - 0.1, ZC + s * VN, 0.72, EG.cap + 1.2]), ...[-1, 1].map(s => [TX1 + 0.15, ZC + s * VN, 0.45, EG.cap]),
];
const f4 = v => v.toFixed(4);
const GLSL_OMBRES = `
const vec3 SOLD = vec3(${f4(SOL.x)}, ${f4(SOL.y)}, ${f4(SOL.z)});
float pilier(vec3 P, vec4 q) {
  float u = dot(q.xy - P.xz, SOLD.xz) / ${f4(SOL.x * SOL.x + SOL.z * SOL.z)};
  if (u <= 0.0 || P.y + SOLD.y * u > q.w) return 1.0;
  float d = length(P.xz + SOLD.xz * u - q.xy), pen = 0.08 + 0.11 * u;
  return smoothstep(q.z - pen, q.z + pen, d);
}
float ombres(vec3 P) {
  float k = 1.0;
${PILIERS_O.map(([x, z, r, h]) => `  k *= pilier(P, vec4(${f4(x)}, ${f4(z)}, ${f4(r)}, ${f4(h)}));`).join('\n')}
  for (int j = 0; j < 3; j++) {
    float u = (${f4(Y0 + 0.22)} + 0.32 * float(j) - P.y) / SOLD.y;
    if (u <= 0.0) continue;
    vec2 Q = P.xz + SOLD.xz * u; float v = abs(Q.y - ${f4(ZC)});
    k *= 1.0 - 0.5 * smoothstep(129.0, 129.5, Q.x) * (1.0 - smoothstep(148.8, 149.3, Q.x)) * smoothstep(0.8, 1.15, v) * (1.0 - smoothstep(4.15, 4.5, v));
  }
  return k;
}`;

/* ------------------------------------------------------------------ les ombres douces du dedans
   Dedans, le soleil est coupé et la carte d'ombre n'est pas lue : sans rien, bancs, piliers, autels et statues semblaient
   flotter. Deux ancrages : (1) dans les couleurs des sommets, le pied de chaque face verticale posée sur un sol (un banc, un
   socle de pilier, un autel, une stalle, un confessionnal : plus sombre en bas ; ombrer), sans rien de plus à dessiner ;
   (2) des taches floues posées sur le sol et au pied des murs, multipliées à l'image (Doux : un maillage, un appel de
   dessin) : sous et autour des bancs, au pied des piliers, le long des murs, au pied des marches, sous la tribune, les
   autels, les meubles. Les gens ont leur tache de contact (main.js : majTaches, Eglise.taches). */
function ombrer(g, niveaux, k = 0.68, hMax = 2.7) {
  const p = g.attributes.position.array, c = g.attributes.color.array, n = p.length / 9;
  let nb = 0;
  for (let t = 0; t < n; t++) {
    const o = t * 9;
    const ux = p[o + 3] - p[o], uy = p[o + 4] - p[o + 1], uz = p[o + 5] - p[o + 2], vx = p[o + 6] - p[o], vy = p[o + 7] - p[o + 1], vz = p[o + 8] - p[o + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz);
    if (!l || Math.abs(ny) / l > 0.35) continue;
    const y0 = Math.min(p[o + 1], p[o + 4], p[o + 7]), y1 = Math.max(p[o + 1], p[o + 4], p[o + 7]);
    if (y1 - y0 < 0.04 || y1 - y0 > hMax || !niveaux.some(y => Math.abs(y - y0) < 0.03)) continue;
    // (plus la face est basse, plus son pied est sombre : un socle de 46 cm, un banc d'un mètre, une stalle de 2,6 m)
    const kk = 1 - (1 - k) * Math.min(1, 0.55 + 0.35 / (y1 - y0));
    for (let v = 0; v < 3; v++) if (p[o + v * 3 + 1] < y0 + 0.01) { const i = (t * 3 + v) * 3; c[i] *= kk; c[i + 1] *= kk; c[i + 2] *= kk; nb++; }
  }
  return nb;
}
const DOUX_K = 1.3; // (la force de toutes les taches, réglée sur les captures)
class Doux {
  constructor() { this.P = []; this.Q = []; this.F = []; this.K = []; }
  quad(a, b, c, d, qa, qb, qc, qd, F, k) { for (const [p, q] of [[a, qa], [b, qb], [c, qc], [a, qa], [c, qc], [d, qd]]) { this.P.push(...p); this.Q.push(...q); this.F.push(...F); this.K.push(Math.min(0.85, k * DOUX_K)); } }
  // à plat en y : centre (x, z), demi-côtés (hx, hz), coins arrondis de r, flou f, force k (0 rien, 1 noir)
  plat(x, z, hx, hz, r, f, k, y) {
    const e = r + f, X0 = x - hx - e, X1 = x + hx + e, Z0 = z - hz - e, Z1 = z + hz + e;
    y += 0.008;
    this.quad([X0, y, Z0], [X1, y, Z0], [X1, y, Z1], [X0, y, Z1], [-hx - e, -hz - e], [hx + e, -hz - e], [hx + e, hz + e], [-hx - e, hz + e], [hx, hz, r, f], k);
  }
  rect(x0, z0, x1, z1, y, k = 0.35, f = 0.3) { this.plat((x0 + x1) / 2, (z0 + z1) / 2, Math.abs(x1 - x0) / 2, Math.abs(z1 - z0) / 2, 0, f, k, y); }
  rond(x, z, r, y, k = 0.4, f = 0.5) { this.plat(x, z, 0, 0, r, f, k, y); }
  // le pied d'un mur de (x0, z0) à (x1, z1), sa face tournée vers (nx, nz), son sol en y : une bande sur le sol, une sur le mur
  mur(x0, z0, x1, z1, nx, nz, y, k = 0.3, f = 0.7, h = 1.0) {
    const L = Math.hypot(x1 - x0, z1 - z0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, ux = (x1 - x0) / L, uz = (z1 - z0) / L, a = L / 2;
    const P = (u, w, yy) => [mx + ux * u + nx * w, yy, mz + uz * u + nz * w];
    this.quad(P(-a, 0, y + 0.008), P(a, 0, y + 0.008), P(a, f, y + 0.008), P(-a, f, y + 0.008), [-a, 0], [a, 0], [a, f], [-a, f], [a, 0, 0, f], k);
    this.quad(P(-a, 0.012, y), P(a, 0.012, y), P(a, 0.012, y + h), P(-a, 0.012, y + h), [-a, 0], [a, 0], [a, h], [-a, h], [a, 0, 0, h], k * 0.75);
  }
  maillage() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('aQ', new THREE.Float32BufferAttribute(this.Q, 2));
    g.setAttribute('aF', new THREE.Float32BufferAttribute(this.F, 4)); g.setAttribute('aK', new THREE.Float32BufferAttribute(this.K, 1));
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor,
      vertexShader: `attribute vec2 aQ; attribute vec4 aF; attribute float aK; varying vec2 vQ; varying vec4 vF; varying float vK;
void main() { vQ = aQ; vF = aF; vK = aK; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `varying vec2 vQ; varying vec4 vF; varying float vK;
void main() {
  vec2 q = abs(vQ) - vF.xy;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - vF.z, s = clamp((d + 0.25 * vF.w) / (1.25 * vF.w), 0.0, 1.0);
  gl_FragColor = vec4(vec3(1.0 - vK * (1.0 - s) * (1.0 - s)), 1.0);
}`,
    }));
    m.name = 'ombres douces'; m.renderOrder = 1;
    return m;
  }
}
function vitraux({ couleur: tex, plombs }) {
  const G = { pos: [], uv: [], n: [] }, Lp = { pos: [], uv: [], k: [] }, Ry = { pos: [], c: [], st: [] }, rayons = [];
  for (const b of BAIES) {
    const { F, t } = b, d = -b.vit - 0.012, P = contour(t, 0), y0 = t.rond ? t.yk - t.a : t.ys, y1 = t.rond ? t.yk + t.a : t.yk + flecheArc(t.a, t.R), cy = (y0 + y1) / 2;
    const ctr = fp(F, t.c, cy, d), cuv = uvBaie(b, t.c, cy);
    for (let i = 0; i < P.length; i++) {
      const a = P[i], q = P[(i + 1) % P.length];
      if (Math.hypot(a[0] - q[0], a[1] - q[1]) < 1e-5) continue;
      G.pos.push(...ctr, ...fp(F, a[0], a[1], d), ...fp(F, q[0], q[1], d));
      G.uv.push(...cuv, ...uvBaie(b, a[0], a[1]), ...uvBaie(b, q[0], q[1]));
      for (let k = 0; k < 3; k++) G.n.push(F.N[0], 0, F.N[2]);
    }
    // au soleil : sa flaque de lumière et son rayon
    const soleil = F.N[0] * SOL.x + F.N[2] * SOL.z;
    if (soleil < 0.15) continue;
    const coins = [[t.c - t.a, y0], [t.c + t.a, y0], [t.c + t.a, y1], [t.c - t.a, y1]].map(([u, y]) => ({ w: fp(F, u, y, -b.vit), uv: uvBaie(b, u, y) }));
    const surSol = coins.map(c => { const s = (c.w[1] - Y0 - 0.012) / -RAY.y; return [c.w[0] + RAY.x * s, Y0 + 0.012, c.w[2] + RAY.z * s]; });
    let H = null, k = 0.55;
    if (surSol.every(p => dansNef(p[0], p[2]))) H = surSol;
    else {
      const zw = ZC - VA0 + 0.03, surMur = coins.map(c => { const s = (zw - c.w[2]) / RAY.z; return [c.w[0] + RAY.x * s, c.w[1] + RAY.y * s, zw]; });
      if (surMur.every(p => p[1] > Y0 && p[1] < VA_1 - 0.2 && p[0] > XF + 0.6 && p[0] < XT0 - 0.4)) { H = surMur; k = 0.38; }
    }
    if (!H) continue;
    for (const [i, j, l] of [[0, 1, 2], [0, 2, 3]]) { Lp.pos.push(...H[i], ...H[j], ...H[l]); Lp.uv.push(...coins[i].uv, ...coins[j].uv, ...coins[l].uv); Lp.k.push(k, k, k); }
    // le rayon (seulement des baies basses, dont la lumière tombe sur le dallage : les autres traverseraient toute la nef) :
    // les quatre faces du volume entre la baie et sa flaque ; st : (le long, en travers)
    if (H !== surSol) continue;
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4, A = coins[i].w, Bw = coins[j].w;
      for (const [p, s, w] of [[A, 0, 0], [Bw, 0, 1], [H[j], 1, 1], [A, 0, 0], [H[j], 1, 1], [H[i], 1, 0]]) { Ry.pos.push(...p); Ry.c.push(...cuv); Ry.st.push(s, w); }
    }
    rayons.push({ coins: coins.map(c => c.w), H });
  }
  const geo = (o, a) => { const g = new THREE.BufferGeometry(); for (const [n, v, s] of a) g.setAttribute(n, new THREE.Float32BufferAttribute(v, s)); return g; };
  const U = { map: { value: tex }, plombs: { value: plombs }, uJour: { value: 1 }, uDore: UNI.uDore, uTemps: UNI.uTemps, uTaille: { value: new THREE.Vector2(ATLAS_E.L, ATLAS_E.H) } };
  const FIN_ = '#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}';
  // Les verres : la couleur (map) et la couverture des plombs et de la pierre (plombs) ; fw : les texels sous un pixel. Agrandie
  // (fw < 1), la couverture est seuillée sur un pixel : des plombs fins et nets ; de loin, sa moyenne (les mipmaps). Le grain du
  // verre ancien (des bulles, des ondes étirées dans le sens de la coulée), plus fin qu'un texel, seulement de près.
  const verre = new THREE.Mesh(geo(G, [['position', G.pos, 3], ['uv', G.uv, 2], ['normal', G.n, 3]]), new THREE.ShaderMaterial({
    uniforms: U, side: THREE.DoubleSide,
    vertexShader: `varying vec2 vUv; varying float vSol;
void main() { vUv = uv; vSol = max(dot(normal, vec3(${SOL.x.toFixed(4)}, ${SOL.y.toFixed(4)}, ${SOL.z.toFixed(4)})), 0.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform sampler2D map, plombs; uniform float uJour, uDore; uniform vec2 uTaille; varying vec2 vUv; varying float vSol;
float h21(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0)), f.x), f.y); }
void main() {
  vec4 t = vec4(texture2D(map, vUv).rgb, texture2D(plombs, vUv).r);
  vec2 px = vUv * uTaille;
  float fw = max(length(dFdx(px)), length(dFdy(px)));
  float net = 1.0 - smoothstep(0.55, 1.4, fw), w = clamp(fw * 0.55, 0.03, 0.5);
  float plomb = mix(t.a, smoothstep(0.56 - w, 0.56 + w, t.a), net);
  float gr = (vn(px * 2.6) - 0.5) * 0.8 + (vn(px * vec2(0.55, 3.8) + 7.1) - 0.5) * 0.6 + (h21(floor(px * 0.5)) - 0.5) * 0.35;
  vec3 c = t.rgb * (1.0 + gr * 0.26 * net);
  float k = uJour * (0.62 + 1.5 * vSol) + 0.025;
  vec3 pl = vec3(0.03, 0.027, 0.024) * (0.4 + 0.6 * uJour);
  gl_FragColor = vec4(mix(c * k * mix(vec3(1.0), vec3(1.06, 0.98, 0.88), uDore * 0.7), pl, plomb), 1.0);
${FIN_}`,
  }));
  verre.name = 'vitraux';
  // la lumière des vitraux sur le dallage : l'image floue de la baie (un niveau de mipmap plus grossier, sans ce que couvrent
  // plombs et pierre), additive ; masquée par les piliers et les bancs qui sont entre elle et la baie (ombres)
  const flaques = new THREE.Mesh(geo(Lp, [['position', Lp.pos, 3], ['uv', Lp.uv, 2], ['aK', Lp.k, 1]]), new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: `attribute float aK; varying vec2 vUv; varying float vK; varying vec3 vP; void main() { vUv = uv; vK = aK; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform sampler2D map, plombs; uniform float uJour, uDore; varying vec2 vUv; varying float vK; varying vec3 vP;
${GLSL_OMBRES}
void main() {
  vec4 t = vec4(texture2D(map, vUv, 2.2).rgb, texture2D(plombs, vUv, 2.2).r);
  vec3 c = t.rgb * (1.0 - t.a);
  gl_FragColor = vec4(c * c * 1.6 * vK * uJour * ombres(vP) * mix(vec3(1.0), vec3(1.1, 0.95, 0.8), uDore * 0.6), 1.0);
${FIN_}`,
  }));
  flaques.name = 'lumière des vitraux'; flaques.renderOrder = 5;
  // les rayons : de la couleur moyenne du vitrail (le plus petit niveau de mipmap), plus forts près de la baie, aux bords doux,
  // qui ondoient un peu (la poussière)
  const rais = new THREE.Mesh(geo(Ry, [['position', Ry.pos, 3], ['aC', Ry.c, 2], ['aSt', Ry.st, 2]]), new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide,
    vertexShader: `attribute vec2 aC; attribute vec2 aSt; varying vec2 vC; varying vec2 vSt; varying vec3 vP;
void main() { vC = aC; vSt = aSt; vec4 p = modelMatrix * vec4(position, 1.0); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: `uniform sampler2D map, plombs; uniform float uJour, uTemps; varying vec2 vC; varying vec2 vSt; varying vec3 vP;
void main() {
  vec4 tm = vec4(texture2D(map, vC, 9.0).rgb, texture2D(plombs, vC, 9.0).r);
  vec3 c = mix(vec3(1.0, 0.9, 0.74), tm.rgb * (1.0 - tm.a) * 3.0, 0.2);
  float bord = sin(3.14159 * clamp(vSt.y, 0.0, 1.0)), le = smoothstep(0.0, 0.15, vSt.x) * (1.0 - smoothstep(0.4, 1.0, vSt.x));
  float on = 0.75 + 0.25 * sin(vP.x * 1.3 + vP.y * 0.7 + uTemps * 0.35) * sin(vP.z * 1.1 - uTemps * 0.21);
  // (de près, dans le rayon même, il s'efface : on ne voit un rayon que de loin, de côté)
  float pres = smoothstep(2.0, 9.0, distance(vP, cameraPosition));
  gl_FragColor = vec4(c * 0.014 * bord * bord * le * on * pres * uJour, 1.0);
${FIN_}`,
  }));
  rais.name = 'rayons des vitraux'; rais.renderOrder = 6;
  // la poussière dans les rayons : 420 grains qui flottent et scintillent
  const r = hasard(1868), dp = [], dph = [];
  for (let i = 0; i < 420 && rayons.length; i++) {
    const R0 = rayons[Math.floor(r() * rayons.length)], s = 0.08 + r() * 0.8, w = r(), h = r();
    const lerp = (A, Bv, t) => A.map((v, k) => v + (Bv[k] - v) * t), bil = Q => lerp(lerp(Q[0], Q[1], w), lerp(Q[3], Q[2], w), h);
    dp.push(...lerp(bil(R0.coins), bil(R0.H), s)); dph.push(r() * 100);
  }
  const poussiere = new THREE.Points(geo(null, [['position', dp, 3], ['aPh', dph, 1]]), new THREE.ShaderMaterial({
    uniforms: { ...U, uEchelle: { value: 400 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    vertexShader: `attribute float aPh; uniform float uTemps, uEchelle; varying float vA;
void main() {
  vec3 p = position + vec3(sin(uTemps * 0.13 + aPh) * 0.22, sin(uTemps * 0.07 + aPh * 1.3) * 0.35, cos(uTemps * 0.11 + aPh * 0.7) * 0.22);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = clamp(0.012 * uEchelle / -mv.z, 1.0, 3.5);
  vA = 0.25 + 0.75 * pow(0.5 + 0.5 * sin(uTemps * 1.7 + aPh * 5.0), 4.0);
  gl_Position = projectionMatrix * mv;
}`,
    fragmentShader: `uniform float uJour; varying float vA;
void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float a = (1.0 - dot(q, q)) * vA * uJour; if (a <= 0.0) discard; gl_FragColor = vec4(vec3(1.0, 0.93, 0.8) * a * 0.55, 1.0);
${FIN_}`,
  }));
  poussiere.name = 'poussière'; poussiere.frustumCulled = false;
  return { verre, flaques, rais, poussiere, U };
}
// Les flammes : des cierges, des lumignons, la lampe rouge du sanctuaire, les petites lumières des sapins. Des points qui
// dessinent une flamme en goutte (et son halo), qui vacille ; éteints : de taille nulle (aOn).
function flammes(F3) {
  const p = [], s = [], on = [], ph = [], r = hasard(77);
  for (const [x, y, z, sorte, o] of F3) { p.push(x, y, z); s.push(sorte); on.push(o); ph.push(r() * 50); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aSorte', new THREE.Float32BufferAttribute(s, 1));
  g.setAttribute('aOn', new THREE.Float32BufferAttribute(on, 1)); g.setAttribute('aPh', new THREE.Float32BufferAttribute(ph, 1));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: { uTemps: UNI.uTemps, uEchelle: { value: 400 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    vertexShader: `attribute float aSorte, aOn, aPh; uniform float uTemps, uEchelle; varying float vS; varying float vF;
void main() {
  vS = aSorte;
  float f = 0.82 + 0.1 * sin(uTemps * 11.0 + aPh) + 0.08 * sin(uTemps * 23.0 + aPh * 3.1);
  vF = f;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float taille = aSorte < 0.5 ? 0.11 : aSorte < 1.5 ? 0.16 : 0.07;
  gl_PointSize = aOn * clamp(taille * f * uEchelle / -mv.z, 1.5, 64.0);
  gl_Position = projectionMatrix * mv;
}`,
    fragmentShader: `varying float vS; varying float vF;
void main() {
  vec2 q = gl_PointCoord * 2.0 - 1.0; q.y = -q.y;
  vec3 c;
  if (vS < 0.5) {
    // la goutte : plus large en bas, pointue en haut ; le cœur blanc, le bord orangé ; un halo
    float y = q.y + 0.35, l = length(vec2(q.x * (1.9 + max(y, 0.0) * 2.2) , y * 0.95));
    float coeur = 1.0 - smoothstep(0.2, 0.62, l), halo = (1.0 - smoothstep(0.0, 1.0, length(q))) * 0.22;
    c = mix(vec3(1.0, 0.42, 0.08), vec3(1.0, 0.92, 0.7), coeur) * (coeur * 1.6 + 0.0) + vec3(1.0, 0.6, 0.25) * halo;
  } else if (vS < 1.5) {
    float l = length(q); c = vec3(1.0, 0.15, 0.08) * ((1.0 - smoothstep(0.1, 0.5, l)) * 1.4 + (1.0 - smoothstep(0.0, 1.0, l)) * 0.3);
  } else {
    float l = length(q); c = vec3(1.0, 0.78, 0.42) * ((1.0 - smoothstep(0.0, 0.45, l)) * 1.3 + (1.0 - l) * 0.15 * step(l, 1.0));
  }
  if (max(c.r, max(c.g, c.b)) < 0.01) discard;
  gl_FragColor = vec4(c * vF, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  }));
  m.name = 'flammes'; m.frustumCulled = false;
  return m;
}

/* ------------------------------------------------------------------ les vitraux peints (dans le style des ateliers du XIXe
   siècle : des personnages en pied sous un dais d'architecture jaune et blanc, sur un fond de mosaïque bleue ou rouge
   quadrillée de plomb, une bordure perlée ; des scènes en médaillons ; des grisailles ornementales ; trois roses). Chaque case
   est peinte à la forme de sa baie (une lancette, deux lancettes et leur oculus, une rose) : le remplage de pierre y est en
   noir (vu de dedans, contre le jour, la pierre est sombre) ; hors de la baie, noir aussi (la lumière ne passe pas). */
const PLOMB_ = '#17130f', CHAIR = '#efcfb0', JAUNE = '#f0cf5a', OR_V = '#e8b830', BLANC_V = '#f2ecd8';
const VERRES = { bleu: '#1f4fa8', bleu2: '#163a86', rouge: '#b0141e', rouge2: '#8a0f1a', vert: '#2f7a3a', vert2: '#1f5a2c', violet: '#5a2a7a', pourpre: '#7a1f4a', brun: '#7a4a24', ocre: '#c98a2a', ciel: '#5a8ad0' };
// la géométrie de chaque sorte de case (rapport de l'arc, R, double)
const FORMES = {};
for (const b of BAIES) if (!FORMES[b.v]) { const t = b.t; FORMES[b.v] = t.rond ? { rond: true } : { R: t.R, part: flecheArc(t.a, t.R) / (t.yk + flecheArc(t.a, t.R) - t.ys), double: !!b.double }; }
// le chemin d'une lancette dans un rectangle (x, y, w, h) : jambages droits, arc brisé de rapport part en haut
function cheminLancette(c, x, y, w, h, part, R) {
  const P = arcBrise(1, R, 10), hA = flecheArc(1, R), ya = y + h * part;
  c.beginPath(); c.moveTo(x, y + h);
  P.forEach(([u, v]) => c.lineTo(x + (u + 1) / 2 * w, ya - v / hA * h * part));
  c.lineTo(x + w, y + h); c.closePath();
}
// le fond d'une lancette : mosaïque de losanges, sertis de plomb, de deux tons
function mosaique(c, x, y, w, h, c1, c2, pas = 10) {
  c.fillStyle = c1; c.fillRect(x, y, w, h);
  // (le ton plus sombre au bord de chaque losange, puis le plomb fin qui les sertit)
  for (const [col, l] of [[c2, 1.7], [PLOMB_, 1.05]]) {
    c.strokeStyle = col; c.lineWidth = l;
    for (let k = -h; k < w + h; k += pas) { c.beginPath(); c.moveTo(x + k, y); c.lineTo(x + k + h, y + h); c.stroke(); c.beginPath(); c.moveTo(x + k, y + h); c.lineTo(x + k + h, y); c.stroke(); }
  }
  c.fillStyle = 'rgba(255,255,255,0.12)';
  for (let k = 0; k < w * h / 80; k++) c.fillRect(x + ((k * 37) % w), y + ((k * 61) % h), 2, 2);
}
// une forme pleine, sertie de plomb
function piece(c, col, trace, plomb = 2) { c.beginPath(); trace(); c.fillStyle = col; c.fill(); c.strokeStyle = PLOMB_; c.lineWidth = plomb; c.stroke(); }
const rond = (c, x, y, r) => () => c.arc(x, y, r, 0, Math.PI * 2);
const poly = (c, P) => () => { c.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) c.lineTo(P[i][0], P[i][1]); c.closePath(); };
// un personnage en pied (pieds en (x, y), haut de h pixels), drapé : o.robe, o.manteau, o.nimbe, o.mitre, o.couronne,
// o.barbe, o.cheveux, o.attr ('palme', 'grappe', 'livre', 'crosse', 'lys', 'enfant', 'epee', 'cles', 'croix', 'baton',
// 'aiguiere', 'ailes', 'coupe', 'serpe'), o.sens (-1 tourné à gauche)
function personnage(c, x, y, h, o = {}) {
  const s = h / 100, sens = o.sens || 1, robe = o.robe || VERRES.rouge, man = o.manteau || VERRES.bleu;
  if (o.attr === 'ailes') { piece(c, BLANC_V, poly(c, [[x - 8 * s, y - 70 * s], [x - 34 * s, y - 92 * s], [x - 26 * s, y - 50 * s]])); piece(c, BLANC_V, poly(c, [[x + 8 * s, y - 70 * s], [x + 34 * s, y - 92 * s], [x + 26 * s, y - 50 * s]])); }
  if (o.nimbe !== false) piece(c, o.nimbe || OR_V, rond(c, x, y - 86 * s, 13 * s));
  // la robe, évasée jusqu'aux pieds ; les plis ; le manteau qui croise
  piece(c, robe, poly(c, [[x - 11 * s, y - 72 * s], [x + 11 * s, y - 72 * s], [x + 19 * s, y], [x - 19 * s, y]]));
  c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 1.2;
  for (const dx of [-9, -3, 4, 10]) { c.beginPath(); c.moveTo(x + dx * s * 0.6, y - 60 * s); c.lineTo(x + dx * s, y - 2 * s); c.stroke(); }
  piece(c, man, poly(c, [[x - 12 * s * sens, y - 72 * s], [x - 3 * s * sens, y - 74 * s], [x + 16 * s * sens, y - 20 * s], [x + 6 * s * sens, y - 8 * s], [x - 17 * s * sens, y - 30 * s]]));
  if (o.mitre) piece(c, BLANC_V, poly(c, [[x - 8 * s, y - 92 * s], [x, y - 110 * s], [x + 8 * s, y - 92 * s]]));
  // la tête, les cheveux, la barbe
  piece(c, CHAIR, rond(c, x, y - 84 * s, 8 * s), 1.5);
  if (o.cheveux !== false) { c.beginPath(); c.arc(x, y - 86 * s, 8.3 * s, Math.PI * 1.05, Math.PI * 1.95); c.fillStyle = o.cheveux || '#6a3a1a'; c.fill(); }
  if (o.voile) piece(c, o.voile, poly(c, [[x - 10 * s, y - 92 * s], [x, y - 95 * s], [x + 10 * s, y - 92 * s], [x + 12 * s, y - 70 * s], [x - 12 * s, y - 70 * s]]), 1.5), piece(c, CHAIR, rond(c, x, y - 84 * s, 6.5 * s), 1);
  if (o.barbe) piece(c, o.barbe, poly(c, [[x - 6 * s, y - 82 * s], [x + 6 * s, y - 82 * s], [x, y - 70 * s]]), 1);
  if (o.couronne) piece(c, OR_V, poly(c, [[x - 8 * s, y - 92 * s], [x - 8 * s, y - 99 * s], [x - 4 * s, y - 95 * s], [x, y - 101 * s], [x + 4 * s, y - 95 * s], [x + 8 * s, y - 99 * s], [x + 8 * s, y - 92 * s]]), 1);
  c.fillStyle = '#3a2a1a'; c.fillRect(x - 3.5 * s, y - 85 * s, 1.5 * s, 1.5 * s); c.fillRect(x + 2 * s, y - 85 * s, 1.5 * s, 1.5 * s);
  // les mains et l'attribut
  const mx = x + 9 * s * sens, my = y - 50 * s;
  piece(c, CHAIR, rond(c, mx, my, 3.2 * s), 1); piece(c, CHAIR, rond(c, x - 7 * s * sens, y - 54 * s, 3.2 * s), 1);
  const at = o.attr;
  if (at === 'palme') { c.strokeStyle = '#2f7a3a'; c.lineWidth = 3 * s; c.beginPath(); c.moveTo(mx, my); c.quadraticCurveTo(mx + 6 * s * sens, my - 25 * s, mx + 2 * s * sens, my - 42 * s); c.stroke(); for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(mx + 3 * s * sens, my - 14 * s - k * 5 * s); c.lineTo(mx + (k % 2 ? 9 : -4) * s * sens, my - 18 * s - k * 5 * s); c.stroke(); } }
  if (at === 'grappe' || o.grappe) { const gx = x - 8 * s * sens, gy = y - 50 * s; for (let k = 0; k < 10; k++) piece(c, VERRES.violet, rond(c, gx + ((k % 3) - 1) * 3.4 * s, gy + Math.floor(k / 3) * 3.6 * s, 2.4 * s), 1); piece(c, VERRES.vert, poly(c, [[gx - 6 * s, gy - 3 * s], [gx + 6 * s, gy - 5 * s], [gx, gy - 9 * s]]), 1); }
  if (at === 'livre') piece(c, VERRES.rouge2, poly(c, [[mx - 6 * s, my - 6 * s], [mx + 5 * s, my - 8 * s], [mx + 6 * s, my + 6 * s], [mx - 5 * s, my + 8 * s]]), 1.5);
  if (at === 'crosse') { c.strokeStyle = OR_V; c.lineWidth = 3 * s; c.beginPath(); c.moveTo(mx, y); c.lineTo(mx, y - 92 * s); c.arc(mx - 5 * s * sens, y - 92 * s, 5 * s, 0, Math.PI, true); c.stroke(); }
  if (at === 'baton') { c.strokeStyle = '#6a4a2a'; c.lineWidth = 2.5 * s; c.beginPath(); c.moveTo(mx, y); c.lineTo(mx, y - 80 * s); c.stroke(); }
  if (at === 'lys') { c.strokeStyle = VERRES.vert; c.lineWidth = 2 * s; c.beginPath(); c.moveTo(mx, my); c.lineTo(mx, my - 30 * s); c.stroke(); for (let k = 0; k < 3; k++) piece(c, BLANC_V, rond(c, mx + (k - 1) * 3 * s, my - 30 * s - k % 2 * 5 * s, 3.4 * s), 1); }
  if (at === 'epee') piece(c, '#c8d0d8', poly(c, [[mx - 1.5 * s, my], [mx + 1.5 * s, my], [mx + 1 * s, my - 40 * s], [mx, my - 44 * s], [mx - 1 * s, my - 40 * s]]), 1);
  if (at === 'cles') { c.strokeStyle = OR_V; c.lineWidth = 2.5 * s; c.beginPath(); c.moveTo(mx, my); c.lineTo(mx, my - 22 * s); c.stroke(); c.beginPath(); c.arc(mx, my - 25 * s, 3.5 * s, 0, 7); c.stroke(); }
  if (at === 'croix') { piece(c, VERRES.brun, poly(c, [[mx - 1.5 * s, y], [mx + 1.5 * s, y], [mx + 1.5 * s, y - 90 * s], [mx - 1.5 * s, y - 90 * s]]), 1); piece(c, VERRES.brun, poly(c, [[mx - 9 * s, y - 75 * s], [mx + 9 * s, y - 75 * s], [mx + 9 * s, y - 72 * s], [mx - 9 * s, y - 72 * s]]), 1); }
  if (at === 'enfant') { piece(c, BLANC_V, poly(c, [[x - 4 * s, y - 62 * s], [x + 10 * s, y - 62 * s], [x + 8 * s, y - 42 * s], [x - 2 * s, y - 42 * s]]), 1); piece(c, OR_V, rond(c, x + 3 * s, y - 68 * s, 6 * s), 1); piece(c, CHAIR, rond(c, x + 3 * s, y - 67 * s, 4 * s), 1); }
  if (at === 'aiguiere') piece(c, '#9ab0c0', poly(c, [[mx - 4 * s, my], [mx + 4 * s, my], [mx + 5 * s, my - 10 * s], [mx + 2 * s, my - 14 * s], [mx - 3 * s, my - 12 * s]]), 1);
  if (at === 'coupe') piece(c, OR_V, poly(c, [[mx - 5 * s, my - 10 * s], [mx + 5 * s, my - 10 * s], [mx + 1 * s, my - 3 * s], [mx + 3 * s, my + 2 * s], [mx - 3 * s, my + 2 * s], [mx - 1 * s, my - 3 * s]]), 1);
  if (at === 'serpe') { c.strokeStyle = '#c8d0d8'; c.lineWidth = 2 * s; c.beginPath(); c.arc(mx + 3 * s * sens, my - 4 * s, 4 * s, Math.PI, Math.PI * 2.2); c.stroke(); }
}
// le dais d'architecture au-dessus d'un personnage : un arc trilobé, deux pinacles, des fenêtres, jaune et blanc
function dais(c, x, y, w, h) {
  piece(c, BLANC_V, poly(c, [[x, y + h], [x, y + h * 0.35], [x + w / 2, y], [x + w, y + h * 0.35], [x + w, y + h]]));
  piece(c, JAUNE, poly(c, [[x + w * 0.15, y + h], [x + w * 0.15, y + h * 0.55], [x + w / 2, y + h * 0.22], [x + w * 0.85, y + h * 0.55], [x + w * 0.85, y + h]]));
  for (const px of [x + w * 0.05, x + w * 0.95]) piece(c, JAUNE, poly(c, [[px - 3, y + h], [px - 3, y + h * 0.4], [px, y + h * 0.1], [px + 3, y + h * 0.4], [px + 3, y + h]]), 1.5);
  c.fillStyle = VERRES.rouge; for (let k = 0; k < 3; k++) c.fillRect(x + w * (0.33 + k * 0.13), y + h * 0.62, w * 0.07, h * 0.22);
  c.strokeStyle = PLOMB_; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y + h); c.lineTo(x + w, y + h); c.stroke();
}
// la banderole du nom, au pied
function nom(c, x, y, w, txt) {
  piece(c, BLANC_V, poly(c, [[x, y], [x + w, y], [x + w - 4, y + 11], [x + 4, y + 11]]), 1.5);
  c.fillStyle = '#3a2a1a'; c.font = 'bold 8px Georgia, serif'; c.textAlign = 'center'; c.fillText(txt, x + w / 2, y + 8.5);
}
// une lancette entière (x, y, w, h : son rectangle ; part, R : son arc) : fond, bordure perlée, dais, scène, le reste en noir
function lancette(c, x, y, w, h, part, R, fond, scene) {
  c.save(); cheminLancette(c, x, y, w, h, part, R); c.clip();
  mosaique(c, x, y, w, h, fond[0], fond[1]);
  scene(c, x, y, w, h);
  c.restore();
  cheminLancette(c, x + 3, y + 3, w - 6, h - 4, part, R);
  c.strokeStyle = VERRES.rouge2; c.lineWidth = 5; c.stroke();
  c.setLineDash([1, 5]); c.strokeStyle = BLANC_V; c.lineWidth = 3; c.stroke(); c.setLineDash([]);
  cheminLancette(c, x, y, w, h, part, R); c.strokeStyle = PLOMB_; c.lineWidth = 2; c.stroke();
}
// les scènes des vitraux : chaque dessin, une ou deux lancettes (g, d) et l'emblème de l'oculus
const SAINT = (o, titre) => (c, x, y, w, h) => { dais(c, x + 4, y + h * 0.1, w - 8, h * 0.2); personnage(c, x + w / 2, y + h * 0.86, h * 0.52, o); nom(c, x + 5, y + h * 0.88, w - 10, titre); };
const MEDAILLONS = (scenes) => (c, x, y, w, h) => {
  const n = scenes.length;
  scenes.forEach((sc, i) => {
    const cy = y + h * (0.32 + (0.6 * (i + 0.5) / n)), r = Math.min(w * 0.42, h * 0.3 / n);
    piece(c, VERRES.rouge, rond(c, x + w / 2, cy, r + 4));
    c.save(); c.beginPath(); c.arc(x + w / 2, cy, r, 0, 7); c.clip(); c.fillStyle = VERRES.ciel; c.fillRect(x, cy - r, w, 2 * r); sc(c, x + w / 2, cy, r); c.restore();
    c.strokeStyle = PLOMB_; c.lineWidth = 2; c.beginPath(); c.arc(x + w / 2, cy, r, 0, 7); c.stroke();
  });
  dais(c, x + 4, y + h * 0.1, w - 8, h * 0.14);
};
const sol_ = (c, x, cy, r, col = VERRES.vert) => piece(c, col, poly(c, [[x - r, cy + r * 0.45], [x + r, cy + r * 0.35], [x + r, cy + r], [x - r, cy + r]]), 1.5);
const DESSINS = {
  vincent: { g: SAINT({ robe: VERRES.rouge, manteau: '#d8b040', attr: 'palme', grappe: true, cheveux: '#4a2a12' }, 'S. VINCENTIVS'),
    d: MEDAILLONS([(c, x, cy, r) => { sol_(c, x, cy, r); for (let k = -1; k <= 1; k++) { piece(c, VERRES.brun, poly(c, [[x + k * r * 0.6 - 1, cy + r * 0.5], [x + k * r * 0.6 + 1, cy + r * 0.5], [x + k * r * 0.6 + 1, cy - r * 0.2], [x + k * r * 0.6 - 1, cy - r * 0.2]]), 1); for (let g = 0; g < 5; g++) piece(c, VERRES.violet, rond(c, x + k * r * 0.6 + (g % 2) * 3 - 1, cy - r * 0.05 + g * 2.5, 2), 0.8); } },
      (c, x, cy, r) => { sol_(c, x, cy, r); personnage(c, x - r * 0.3, cy + r * 0.6, r * 1.1, { robe: VERRES.rouge, manteau: '#d8b040', nimbe: OR_V }); personnage(c, x + r * 0.35, cy + r * 0.6, r * 0.9, { robe: VERRES.brun, manteau: VERRES.vert, nimbe: false, attr: 'coupe', sens: -1 }); }]), e: 'grappe', fond: ['bleu', 'bleu2'] },
  cana: { g: MEDAILLONS([(c, x, cy, r) => { sol_(c, x, cy, r, VERRES.ocre); personnage(c, x - r * 0.3, cy + r * 0.6, r, { robe: VERRES.rouge, manteau: VERRES.bleu, barbe: '#6a3a1a' }); personnage(c, x + r * 0.35, cy + r * 0.6, r * 0.9, { robe: BLANC_V, manteau: VERRES.bleu2, voile: VERRES.bleu2, sens: -1 }); }]),
    d: MEDAILLONS([(c, x, cy, r) => { sol_(c, x, cy, r, VERRES.ocre); for (let k = 0; k < 6; k++) piece(c, k % 2 ? '#b8a890' : '#c9b9a0', poly(c, [[x - r * 0.75 + k * r * 0.27, cy + r * 0.75], [x - r * 0.62 + k * r * 0.27, cy + r * 0.75], [x - r * 0.6 + k * r * 0.27, cy + r * 0.3], [x - r * 0.77 + k * r * 0.27, cy + r * 0.3]]), 1); personnage(c, x + r * 0.1, cy + r * 0.32, r * 0.75, { robe: VERRES.brun, manteau: VERRES.ocre, nimbe: false, attr: 'aiguiere' }); },
      (c, x, cy, r) => { sol_(c, x, cy, r, VERRES.ocre); piece(c, BLANC_V, poly(c, [[x - r * 0.8, cy + r * 0.2], [x + r * 0.8, cy + r * 0.2], [x + r * 0.8, cy + r * 0.32], [x - r * 0.8, cy + r * 0.32]]), 1); for (let k = -2; k <= 2; k++) piece(c, VERRES.rouge2, rond(c, x + k * r * 0.3, cy + r * 0.12, r * 0.08), 1); personnage(c, x, cy + r * 0.2, r * 0.7, { robe: VERRES.violet, manteau: VERRES.rouge, nimbe: false, attr: 'coupe' }); }]), e: 'coupe', fond: ['rouge', 'rouge2'] },
  vendanges: { g: MEDAILLONS([(c, x, cy, r) => { sol_(c, x, cy, r); for (let k = 0; k < 3; k++) piece(c, VERRES.vert2, rond(c, x - r * 0.6 + k * r * 0.6, cy - r * 0.2, r * 0.3)); for (let k = 0; k < 3; k++) piece(c, VERRES.violet, rond(c, x - r * 0.6 + k * r * 0.6, cy + r * 0.05, r * 0.1), 1); personnage(c, x - r * 0.2, cy + r * 0.7, r * 0.85, { robe: VERRES.bleu, manteau: VERRES.ocre, nimbe: false, attr: 'serpe', cheveux: '#3a2010' }); },
      (c, x, cy, r) => { sol_(c, x, cy, r); personnage(c, x, cy + r * 0.7, r * 0.9, { robe: VERRES.rouge, manteau: VERRES.brun, nimbe: false }); piece(c, '#8a5a2a', poly(c, [[x + r * 0.05, cy - r * 0.35], [x + r * 0.45, cy - r * 0.35], [x + r * 0.38, cy + r * 0.1], [x + r * 0.12, cy + r * 0.1]]), 1.5); for (let k = 0; k < 4; k++) piece(c, VERRES.violet, rond(c, x + r * 0.15 + k * r * 0.08, cy - r * 0.4, r * 0.07), 1); }]),
    d: MEDAILLONS([(c, x, cy, r) => { sol_(c, x, cy, r, VERRES.ocre); piece(c, '#8a5a2a', poly(c, [[x - r * 0.6, cy + r * 0.8], [x + r * 0.6, cy + r * 0.8], [x + r * 0.5, cy + r * 0.1], [x - r * 0.5, cy + r * 0.1]])); piece(c, VERRES.pourpre, poly(c, [[x - r * 0.5, cy + r * 0.12], [x + r * 0.5, cy + r * 0.12], [x + r * 0.5, cy + r * 0.25], [x - r * 0.5, cy + r * 0.25]]), 1); personnage(c, x, cy + r * 0.15, r * 0.8, { robe: VERRES.bleu2, manteau: VERRES.rouge, nimbe: false }); },
      (c, x, cy, r) => { sol_(c, x, cy, r); for (let k = 0; k < 3; k++) piece(c, '#7a4a24', poly(c, [[x - r * 0.7 + k * r * 0.5, cy + r * 0.75], [x - r * 0.35 + k * r * 0.5, cy + r * 0.75], [x - r * 0.38 + k * r * 0.5, cy + r * 0.25], [x - r * 0.67 + k * r * 0.5, cy + r * 0.25]]), 1); piece(c, OR_V, rond(c, x, cy - r * 0.35, r * 0.22), 1.5); }]), e: 'calice', fond: ['bleu', 'bleu2'], don: 'DON DES VIGNERONS DU BOURG 1873' },
  martin: { g: (c, x, y, w, h) => { dais(c, x + 4, y + h * 0.1, w - 8, h * 0.2); const bx = x + w / 2, by = y + h * 0.82; piece(c, '#e8e0d0', poly(c, [[bx - 26, by - 30], [bx + 22, by - 34], [bx + 26, by - 18], [bx - 24, by - 14]])); for (const dx of [-20, -10, 12, 20]) piece(c, '#e8e0d0', poly(c, [[bx + dx - 2, by - 16], [bx + dx + 2, by - 16], [bx + dx + 2, by], [bx + dx - 2, by]]), 1); piece(c, '#e8e0d0', poly(c, [[bx + 20, by - 34], [bx + 34, by - 46], [bx + 38, by - 38], [bx + 26, by - 28]])); personnage(c, bx - 2, by - 26, h * 0.32, { robe: '#c8d0d8', manteau: VERRES.rouge, attr: 'epee', cheveux: '#4a2a12' }); nom(c, x + 5, y + h * 0.88, w - 10, 'S. MARTINVS'); },
    d: SAINT({ robe: '#a89878', manteau: VERRES.rouge, nimbe: false, attr: 'baton', barbe: '#8a8a8a', cheveux: '#8a8a8a', sens: -1 }, 'PAVPER'), e: 'croix', fond: ['bleu', 'bleu2'] },
  clair: { g: SAINT({ robe: BLANC_V, manteau: VERRES.rouge, attr: 'crosse', mitre: true, barbe: '#6a4a2a' }, 'S. CLARVS'), d: SAINT({ robe: BLANC_V, manteau: VERRES.vert, attr: 'livre', mitre: true, barbe: '#9a9a9a', sens: -1 }, 'S. FELIX'), e: 'mitre', fond: ['rouge', 'rouge2'] },
  annonciation: { g: SAINT({ robe: BLANC_V, manteau: VERRES.vert, attr: 'ailes', cheveux: '#c89a3a' }, 'AVE MARIA'), d: SAINT({ robe: BLANC_V, manteau: VERRES.bleu, voile: VERRES.bleu, attr: 'lys', sens: -1 }, 'GRATIA PLENA'), e: 'colombe', fond: ['rouge', 'rouge2'] },
  nativite: { g: SAINT({ robe: BLANC_V, manteau: VERRES.bleu, voile: VERRES.bleu, attr: 'enfant' }, 'NATVS EST'), d: SAINT({ robe: VERRES.brun, manteau: VERRES.ocre, attr: 'baton', barbe: '#6a4a2a', sens: -1 }, 'S. IOSEPH'), e: 'etoile', fond: ['bleu', 'bleu2'] },
  anne: { g: SAINT({ robe: VERRES.rouge, manteau: VERRES.vert, voile: '#e8e0d0', attr: 'livre' }, 'S. ANNA'), d: SAINT({ robe: BLANC_V, manteau: VERRES.bleu, voile: false, cheveux: '#c89a3a', sens: -1 }, 'MARIA'), e: 'lys', fond: ['rouge', 'rouge2'] },
  hilaire: { g: SAINT({ robe: BLANC_V, manteau: VERRES.violet, attr: 'crosse', mitre: true, barbe: '#9a9a9a' }, 'S. HILARIVS'), d: SAINT({ robe: VERRES.bleu, manteau: VERRES.rouge, attr: 'livre', barbe: '#6a4a2a', sens: -1 }, 'S. IOANNES'), e: 'livre', fond: ['bleu', 'bleu2'] },
  felix: { g: SAINT({ robe: BLANC_V, manteau: VERRES.rouge, attr: 'crosse', mitre: true, barbe: '#bbb' }, 'S. FELIX NANNET.'), d: MEDAILLONS([(c, x, cy, r) => { piece(c, '#3a6aa8', poly(c, [[x - r, cy + r * 0.3], [x + r, cy + r * 0.3], [x + r, cy + r], [x - r, cy + r]]), 1); piece(c, VERRES.brun, poly(c, [[x - r * 0.5, cy + r * 0.25], [x + r * 0.5, cy + r * 0.25], [x + r * 0.35, cy + r * 0.45], [x - r * 0.35, cy + r * 0.45]]), 1); piece(c, BLANC_V, poly(c, [[x, cy - r * 0.6], [x, cy + r * 0.22], [x + r * 0.45, cy + r * 0.2]]), 1); }]), e: 'ancre', fond: ['rouge', 'rouge2'] },
  bapteme: { g: SAINT({ robe: '#a87a4a', manteau: VERRES.brun, attr: 'aiguiere', barbe: '#4a2a12', cheveux: '#4a2a12' }, 'S. IOANNES BAPT.'), d: (c, x, y, w, h) => { dais(c, x + 4, y + h * 0.1, w - 8, h * 0.2); piece(c, '#3a7ab8', poly(c, [[x, y + h * 0.72], [x + w, y + h * 0.7], [x + w, y + h], [x, y + h]])); personnage(c, x + w / 2, y + h * 0.84, h * 0.48, { robe: CHAIR, manteau: VERRES.rouge, barbe: '#6a3a1a', sens: -1 }); piece(c, BLANC_V, poly(c, [[x + w / 2 - 8, y + h * 0.3], [x + w / 2 + 8, y + h * 0.3], [x + w / 2, y + h * 0.36]]), 1); nom(c, x + 5, y + h * 0.88, w - 10, 'HIC EST FILIVS'); }, e: 'colombe', fond: ['bleu', 'bleu2'] },
};
// les emblèmes des oculus
function embleme(c, x, y, r, e) {
  piece(c, VERRES.bleu, rond(c, x, y, r));
  if (e === 'grappe' || e === 'calice') { if (e === 'calice') piece(c, OR_V, poly(c, [[x - r * 0.45, y - r * 0.4], [x + r * 0.45, y - r * 0.4], [x + r * 0.1, y + r * 0.1], [x + r * 0.35, y + r * 0.55], [x - r * 0.35, y + r * 0.55], [x - r * 0.1, y + r * 0.1]]), 1.5); else for (let k = 0; k < 9; k++) piece(c, VERRES.violet, rond(c, x + ((k % 3) - 1) * r * 0.24, y - r * 0.3 + Math.floor(k / 3) * r * 0.25, r * 0.15), 1); }
  else if (e === 'coupe') piece(c, '#c9b9a0', poly(c, [[x - r * 0.35, y + r * 0.5], [x + r * 0.35, y + r * 0.5], [x + r * 0.45, y - r * 0.3], [x - r * 0.45, y - r * 0.3]]));
  else if (e === 'croix' || e === 'ancre') { piece(c, OR_V, poly(c, [[x - r * 0.1, y - r * 0.6], [x + r * 0.1, y - r * 0.6], [x + r * 0.1, y + r * 0.6], [x - r * 0.1, y + r * 0.6]]), 1.5); piece(c, OR_V, poly(c, [[x - r * 0.45, y - r * 0.25], [x + r * 0.45, y - r * 0.25], [x + r * 0.45, y - r * 0.05], [x - r * 0.45, y - r * 0.05]]), 1.5); }
  else if (e === 'mitre') piece(c, BLANC_V, poly(c, [[x - r * 0.4, y + r * 0.4], [x, y - r * 0.6], [x + r * 0.4, y + r * 0.4]]));
  else if (e === 'colombe') piece(c, BLANC_V, poly(c, [[x - r * 0.6, y], [x, y - r * 0.15], [x + r * 0.6, y - r * 0.5], [x + r * 0.2, y + r * 0.1], [x, y + r * 0.45]]));
  else if (e === 'etoile') { const P = []; for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, rr = k % 2 ? r * 0.28 : r * 0.7; P.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); } piece(c, OR_V, poly(c, P)); }
  else if (e === 'lys') { for (let k = -1; k <= 1; k++) piece(c, BLANC_V, poly(c, [[x + k * r * 0.3, y + r * 0.4], [x + k * r * 0.45, y - r * 0.2], [x + k * r * 0.15, y - r * 0.5]]), 1.5); }
  else if (e === 'livre') piece(c, VERRES.rouge, poly(c, [[x - r * 0.45, y - r * 0.3], [x + r * 0.45, y - r * 0.3], [x + r * 0.45, y + r * 0.35], [x - r * 0.45, y + r * 0.35]]));
  c.strokeStyle = VERRES.rouge; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r - 1.5, 0, 7); c.stroke();
}
// une baie double : deux lancettes, l'oculus, le remplage de pierre en noir
function peindreDouble(c, w, h, f, D) {
  c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
  const m = w * 0.075, wl = (w - m) / 2, R2 = 1.6;
  // (la même géométrie que le remplage : remplage(), à l'échelle de la case)
  const a = 1, a2 = (a - 0.075 * a * 2 / 2) / 2, hT = flecheArc(1, f.R), hL = flecheArc(a2, R2), totH = 1 / f.part * hT;
  const pxH = h / totH, yk = h - (totH - hT) * pxH, ykL = yk;
  const hl = (totH - hT) * pxH + hL * pxH;
  const fond = [VERRES[D.fond[0]], VERRES[D.fond[1]]];
  lancette(c, 0, ykL - hL * pxH, wl, hl, hL * pxH / hl, R2, fond, D.g);
  lancette(c, w - wl, ykL - hL * pxH, wl, hl, hL * pxH / hl, R2, fond, D.d);
  const r = Math.min(wl * 0.47, (hT - hL) * pxH * 0.42), cy = yk - (hT + hL) / 2 * pxH;
  embleme(c, w / 2, cy, r, D.e);
  if (D.don) { c.fillStyle = BLANC_V; c.font = '6px Georgia, serif'; c.textAlign = 'center'; c.fillText(D.don, w / 2, h - 3); }
}
// une grisaille : des losanges de verre gris-vert peints de rinceaux, un filet de couleur, un petit médaillon
function peindreGrisaille(c, w, h, f, variante) {
  lancette(c, 0, 0, w, h, 0.0001, 1, ['#b8c0b0', '#7a8478'], (c2, x, y, ww, hh) => {
    c2.strokeStyle = '#5a6458'; c2.lineWidth = 1.5;
    for (let yy = y + 12; yy < y + hh; yy += 18) { c2.beginPath(); for (let xx = x; xx <= x + ww; xx += 4) c2.lineTo(xx, yy + Math.sin(xx * 0.3 + yy) * 4); c2.stroke(); }
    for (let k = 0; k < 4; k++) { const cy = y + hh * (0.3 + k * 0.18); piece(c2, k % 2 ? VERRES.rouge : VERRES.bleu, rond(c2, x + ww / 2, cy, ww * 0.18)); piece(c2, variante ? OR_V : VERRES.vert, rond(c2, x + ww / 2, cy, ww * 0.08), 1.5); }
  });
}
// un grand saint debout, seul dans une haute lancette (le chevet), sous un dais très haut, sur un socle et sa banderole
function peindreGrand(c, w, h, f, o, titre) {
  c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
  lancette(c, 0, 0, w, h, f.part, f.R, [VERRES.rouge, VERRES.rouge2], (c2, x, y, ww, hh) => {
    mosaique(c2, x, y + hh * 0.16, ww, hh * 0.5, VERRES.bleu, VERRES.bleu2);
    dais(c2, x + 4, y + hh * 0.04, ww - 8, hh * 0.13); dais(c2, x + 6, y + hh * 0.15, ww - 12, hh * 0.08);
    personnage(c2, x + ww / 2, y + hh * 0.6, hh * 0.38, o);
    nom(c2, x + 6, y + hh * 0.615, ww - 12, titre);
    // le registre du bas : des médaillons de grisaille
    for (let k = 0; k < 3; k++) { const cy = y + hh * (0.72 + k * 0.09); piece(c2, '#b8c0b0', rond(c2, x + ww / 2, cy, ww * 0.3)); piece(c2, k % 2 ? OR_V : VERRES.bleu, rond(c2, x + ww / 2, cy, ww * 0.12), 1.5); }
  });
}
// une rose : douze pétales autour d'un médaillon, le réseau de pierre en noir (le même que le remplage des roses)
function peindreRose(c, w, h, sorte) {
  c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
  const x = w / 2, y = h / 2, R = w / 2 - 2, n = 12;
  piece(c, VERRES.bleu2, rond(c, x, y, R));
  for (let k = 0; k < n; k++) {
    const a = k / n * Math.PI * 2 + Math.PI / n, px = x + Math.cos(a) * R * 0.62, py = y + Math.sin(a) * R * 0.62;
    // le pétale entre deux rayons
    c.save(); c.beginPath(); c.moveTo(x + Math.cos(a - Math.PI / n) * R * 0.3, y + Math.sin(a - Math.PI / n) * R * 0.3); c.arc(x, y, R * 0.98, a - Math.PI / n, a + Math.PI / n); c.closePath(); c.clip();
    mosaique(c, x - R, y - R, 2 * R, 2 * R, k % 2 ? VERRES.rouge : VERRES.bleu, k % 2 ? VERRES.rouge2 : VERRES.bleu2, 9);
    if (sorte === 'roseO') personnage(c, px, py + R * 0.16, R * 0.34, { robe: BLANC_V, manteau: k % 2 ? VERRES.vert : OR_V, attr: 'ailes', cheveux: '#c89a3a' });
    else if (sorte === 'roseN') { const P = []; for (let q = 0; q < 10; q++) { const b = q * Math.PI / 5, rr = q % 2 ? R * 0.05 : R * 0.12; P.push([px + Math.cos(b) * rr, py + Math.sin(b) * rr]); } piece(c, OR_V, poly(c, P)); }
    else personnage(c, px, py + R * 0.14, R * 0.3, { robe: k % 3 ? VERRES.rouge : BLANC_V, manteau: VERRES.vert, barbe: '#6a4a2a', attr: 'livre' });
    c.restore();
    // le petit cercle entre les pétales (celui du remplage), en couleur
    const a2 = a + Math.PI / n;
    piece(c, k % 2 ? OR_V : VERRES.vert, rond(c, x + Math.cos(a2) * R * 0.81, y + Math.sin(a2) * R * 0.81, R * 0.13), 2);
  }
  // le médaillon du centre
  piece(c, VERRES.rouge, rond(c, x, y, R * 0.3));
  if (sorte === 'roseN') personnage(c, x, y + R * 0.25, R * 0.42, { robe: BLANC_V, manteau: VERRES.bleu, voile: VERRES.bleu, couronne: true, attr: 'enfant' });
  else if (sorte === 'roseS') { piece(c, BLANC_V, poly(c, [[x - R * 0.17, y + R * 0.05], [x + R * 0.12, y + R * 0.02], [x + R * 0.18, y - R * 0.09], [x + R * 0.1, y + R * 0.14], [x - R * 0.15, y + R * 0.16]])); piece(c, OR_V, rond(c, x + R * 0.14, y - R * 0.12, R * 0.07), 1); }
  else piece(c, OR_V, poly(c, [[x - R * 0.05, y - R * 0.2], [x + R * 0.05, y - R * 0.2], [x + R * 0.05, y + R * 0.2], [x - R * 0.05, y + R * 0.2]]), 1.5), piece(c, OR_V, poly(c, [[x - R * 0.15, y - R * 0.08], [x + R * 0.15, y - R * 0.08], [x + R * 0.15, y], [x - R * 0.15, y]]), 1.5);
  // le réseau : l'oculus, le cercle des pétales, les rayons (noir)
  c.strokeStyle = PLOMB_; c.lineWidth = 7;
  c.beginPath(); c.arc(x, y, R * 0.3, 0, 7); c.stroke(); c.beginPath(); c.arc(x, y, R * 0.98, 0, 7); c.stroke();
  for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; c.beginPath(); c.moveTo(x + Math.cos(a) * R * 0.3, y + Math.sin(a) * R * 0.3); c.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); c.stroke(); }
}
// le chemin de croix : chaque station, un petit tableau (le ciel, la colline, Jésus et sa croix, les siens) et son numéro
const ROMAINS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV'];
function peindreStation(c, w, h, i) {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5a6e8a'); g.addColorStop(0.6, '#c9b48a'); g.addColorStop(1, '#6a5a3a');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = '#7a6a48'; c.beginPath(); c.moveTo(0, h * 0.75); c.quadraticCurveTo(w * 0.5, h * (0.55 + (i % 3) * 0.05), w, h * 0.7); c.lineTo(w, h); c.lineTo(0, h); c.fill();
  const r = hasard(300 + i), x = w * (0.35 + 0.3 * r()), y = h * 0.8, tombe = [2, 6, 8].includes(i);
  // la croix sur l'épaule (sauf la crucifixion et la mise au tombeau), le Christ, deux personnages
  if (i < 10) { c.save(); c.translate(x, y - (tombe ? 10 : 26)); c.rotate(tombe ? 1.2 : 0.5); c.fillStyle = '#5a3a1a'; c.fillRect(-2, -26, 4, 48); c.fillRect(-12, -16, 24, 4); c.restore(); }
  else if (i < 12) { c.fillStyle = '#5a3a1a'; c.fillRect(w / 2 - 2, h * 0.18, 4, h * 0.6); c.fillRect(w / 2 - 14, h * 0.28, 28, 4); c.fillStyle = '#e8d0b0'; c.fillRect(w / 2 - 3, h * 0.27, 6, 22); }
  const fig = (fx, fy, s, robe, chair = '#e8d0b0') => { c.fillStyle = robe; c.beginPath(); c.moveTo(fx - 5 * s, fy); c.lineTo(fx + 5 * s, fy); c.lineTo(fx + 3 * s, fy - 20 * s); c.lineTo(fx - 3 * s, fy - 20 * s); c.fill(); c.fillStyle = chair; c.beginPath(); c.arc(fx, fy - 23 * s, 3.2 * s, 0, 7); c.fill(); };
  if (i < 10) { fig(x, tombe ? y - 2 : y, tombe ? 0.7 : 1, '#e9e2d0'); c.fillStyle = '#e8b830'; c.beginPath(); c.arc(x, (tombe ? y - 2 : y) - 23, 5, 0, 7); c.globalAlpha = 0.5; c.fill(); c.globalAlpha = 1; }
  fig(w * 0.18, y + 2, 0.9, ['#2f4f8a', '#7a1f24', '#6a5a3a'][i % 3]); fig(w * 0.82, y + 2, 0.85, ['#7a1f24', '#3f6a3a', '#2f4f8a'][i % 3]);
  if (i >= 12) { c.fillStyle = '#e9e2d0'; c.fillRect(w * 0.3, y - 8, w * 0.4, 5); }
  c.fillStyle = '#2a2018'; c.fillRect(0, 0, w, 13); c.fillStyle = '#e8c860'; c.font = 'bold 10px Georgia, serif'; c.textAlign = 'center'; c.fillText(ROMAINS[i], w / 2, 10);
  c.strokeStyle = '#2a2018'; c.lineWidth = 3; c.strokeRect(1.5, 1.5, w - 3, h - 3);
}
// mode : null (tout, tel quel), 'verre' (les vitraux sans leurs plombs, le reste tel quel), 'masque' (les vitraux seuls : leurs
// plombs et leur pierre en rouge, le verre en noir ; texturesDedans)
function peindreAtlasE(c0, Lw, H, mode = null) {
  const cv = mode ? enveloppe(c0, mode) : c0;
  c0.fillStyle = mode === 'masque' ? '#f00' : '#000'; c0.fillRect(0, 0, Lw, H);
  for (const id in ATLAS_E.cases) {
    const k = ATLAS_E.cases[id], f = FORMES[id], c = f ? cv : c0;
    if (mode === 'masque' && !f) continue;
    c.save(); c.translate(k.x, k.y); c.beginPath(); c.rect(0, 0, k.w, k.h); c.clip();
    if (DESSINS[id]) peindreDouble(c, k.w, k.h, f, DESSINS[id]);
    else if (id === 'vigne') peindreDouble(c, k.w, k.h, f, { fond: ['bleu', 'bleu2'], e: 'grappe', g: VIGNE_L, d: VIGNE_L });
    else if (id === 'grisA' || id === 'grisB') peindreGrisaille(c, k.w, k.h, f, id === 'grisB');
    else if (id === 'christ') peindreGrand(c, k.w, k.h, f, { robe: BLANC_V, manteau: VERRES.rouge, attr: 'livre', barbe: '#6a3a1a', cheveux: '#6a3a1a', nimbe: OR_V }, 'EGO SVM VITIS');
    else if (id === 'vierge') peindreGrand(c, k.w, k.h, f, { robe: BLANC_V, manteau: VERRES.bleu, voile: VERRES.bleu, couronne: true, attr: 'enfant' }, 'REGINA COELI');
    else if (id === 'joseph') peindreGrand(c, k.w, k.h, f, { robe: VERRES.brun, manteau: VERRES.ocre, attr: 'lys', barbe: '#6a4a2a' }, 'S. IOSEPH');
    else if (id.startsWith('rose')) peindreRose(c, k.w, k.h, id);
    else if (id.startsWith('st')) peindreStation(c, k.w, k.h, +id.slice(2) - 1);
    else PANNEAUX_E[id](c, k.w, k.h);
    c.restore();
  }
}
const VIGNE_L = (c2, x, y, ww, hh) => {
  c2.strokeStyle = '#6a4a24'; c2.lineWidth = 3;
  c2.beginPath(); for (let yy = y + hh; yy > y; yy -= 6) c2.lineTo(x + ww / 2 + Math.sin(yy * 0.05) * ww * 0.25, yy); c2.stroke();
  for (let yy = y + hh * 0.2; yy < y + hh; yy += 28) { const xx = x + ww / 2 + Math.sin(yy * 0.05) * ww * 0.25; piece(c2, VERRES.vert, poly(c2, [[xx, yy], [xx + 16, yy - 8], [xx + 12, yy + 6]]), 1.5); piece(c2, VERRES.vert2, poly(c2, [[xx, yy + 10], [xx - 16, yy + 2], [xx - 10, yy + 16]]), 1.5); for (let k = 0; k < 6; k++) piece(c2, VERRES.violet, rond(c2, xx + 6 + (k % 2) * 4, yy + 12 + Math.floor(k / 2) * 4, 2.6), 1); }
};
// les panneaux peints du dedans : la plaque aux morts, les ex-voto, les dalles funéraires, le tableau des cantiques, le ciel
// de la crèche
const PANNEAUX_E = {
  morts(c, w, h) {
    c.fillStyle = '#ece8de'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a8170'; c.lineWidth = 3; c.strokeRect(4, 4, w - 8, h - 8);
    const M = TXT.morts; c.fillStyle = '#1d1d22'; c.textAlign = 'center';
    M.titre.forEach((l, k) => { c.font = 'bold 9px Georgia, serif'; c.fillText(l, w / 2, 17 + k * 10); });
    c.font = 'bold 10px Georgia, serif'; c.fillText(M.dates, w / 2, 53);
    c.font = '7.5px Georgia, serif';
    M.noms.forEach((n, k) => { c.textAlign = 'left'; c.fillText(n, k < 8 ? 18 : w / 2 + 6, 67 + (k % 8) * 8.6); });
    c.textAlign = 'center'; c.font = 'italic 8px Georgia, serif'; c.fillText(M.fin, w / 2, h - 8);
  },
  exvoto(c, w, h) {
    c.fillStyle = '#d8d2c4'; c.fillRect(0, 0, w, h);
    TXT.exvoto.forEach((t, k) => { const x = (k % 2) * w / 2 + 3, y = Math.floor(k / 2) * h / 2 + 3, ww = w / 2 - 6, hh = h / 2 - 6; c.fillStyle = k % 3 ? '#f2efe6' : '#e4e0d6'; c.fillRect(x, y, ww, hh); c.strokeStyle = '#a8a090'; c.lineWidth = 1; c.strokeRect(x + 1.5, y + 1.5, ww - 3, hh - 3); c.fillStyle = '#5a4a2a'; c.font = (t.length > 12 ? '6px' : 'bold 9px') + ' Georgia, serif'; c.textAlign = 'center'; const L2 = t.length > 16 ? [t.slice(0, t.lastIndexOf(' ', 16)), t.slice(t.lastIndexOf(' ', 16) + 1)] : [t]; L2.forEach((l, i) => c.fillText(l, x + ww / 2, y + hh / 2 + 3 + (i - (L2.length - 1) / 2) * 8)); });
  },
  tombe1(c, w, h) { tombe(c, w, h, 1); },
  tombe2(c, w, h) { tombe(c, w, h, 2); },
  cantiques(c, w, h) {
    c.fillStyle = '#4a3020'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a1a10'; c.fillRect(4, 4, w - 8, h - 8);
    c.fillStyle = '#f2ecd8'; c.textAlign = 'center'; c.font = 'bold 9px Georgia, serif'; c.fillText('AVENT', w / 2, 16);
    c.font = 'bold 13px Georgia, serif'; ['E 27', 'F 154', 'G 14'].forEach((t, k) => c.fillText(t, w / 2, 38 + k * 20));
  },
  ciel(c, w, h) {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0d1a3a'); g.addColorStop(1, '#2a3a6a'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const r = hasard(2412);
    for (let k = 0; k < 60; k++) { const x = r() * w, y = r() * h * 0.75, s = 1 + r() * 2.5; c.fillStyle = r() < 0.3 ? '#f2d870' : '#e8e8f8'; c.beginPath(); for (let q = 0; q < 10; q++) { const a = q * Math.PI / 5 - Math.PI / 2, rr = q % 2 ? s * 0.45 : s; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.fill(); }
    c.fillStyle = '#f2d870'; c.beginPath(); c.arc(w * 0.8, h * 0.2, 7, 0, 7); c.fill(); c.fillStyle = '#1a2a5a'; c.beginPath(); c.arc(w * 0.82, h * 0.18, 6, 0, 7); c.fill();
    c.fillStyle = '#1a1a2a'; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 16) c.lineTo(x, h - 18 - ((x * 7) % 23) - (x % 48 < 16 ? 12 : 0)); c.lineTo(w, h); c.fill();
    c.fillStyle = '#e8c860'; for (let k = 0; k < 7; k++) c.fillRect(20 + k * 33, h - 18, 3, 3);
  },
};
function tombe(c, w, h, k) {
  c.fillStyle = k === 1 ? '#8e8a82' : '#7e7b75'; c.fillRect(0, 0, w, h);
  const r = hasard(80 + k); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},0.06)`; c.fillRect(r() * w, r() * h, 3, 3); }
  c.strokeStyle = 'rgba(40,36,30,0.6)'; c.lineWidth = 2; c.strokeRect(5, 5, w - 10, h - 10);
  c.beginPath(); c.moveTo(w / 2, 18); c.lineTo(w / 2, 56); c.moveTo(w / 2 - 12, 30); c.lineTo(w / 2 + 12, 30); c.stroke();
  c.fillStyle = 'rgba(40,36,30,0.5)'; c.font = '7px Georgia, serif'; c.textAlign = 'center';
  (k === 1 ? ['CI-GÎT', 'MESSIRE', 'I. B. DV...', 'PRÊTRE', '17..'] : ['ICI REPOSE', 'DAME', 'M... LE R...', 'PRIEZ DIEV', 'POVR ELLE']).forEach((l, i) => c.fillText(l, w / 2, 70 + i * 10));
}
export const peindreDedans = (c, w, h) => peindreAtlasE(c, w, h);

/* ------------------------------------------------------------------ les verres et leurs plombs
   Agrandis (on s'approche, on regarde depuis la nef), des plombs peints dans la couleur restaient flous : un texel fait
   1,4 cm, un plomb de deux texels devenait une bande grise de dix pixels. L'atlas est donc peint deux fois par le même
   dessin, dont on détourne les couleurs (enveloppe) : les verres seuls (les plombs pas tracés : sous un plomb, le verre de
   la pièce ; RGBA, sRGB, comme avant), puis la couverture des plombs et de la pierre (un seul canal, R8, linéaire : 2,2 Mo
   de plus avec ses mipmaps). Le shader des verres (vitraux) mêle verre et plomb selon cette couverture : de loin filtrée par
   les mipmaps (la part de plomb moyennée, rien qui scintille), agrandie seuillée à un pixel d'écran près (le bord du plomb
   net à toutes les distances), et le grain du verre ancien dessiné plus fin qu'un texel. Deux canevas envoyés tels quels
   (texturePeinte, chacun quand le navigateur est au repos) : aucune lecture des pixels (une première version lisait et
   assemblait les deux en RGBA, même taille qu'avant mais 230 à 370 ms d'un coup au repos, la lecture de 7 Mo deux fois). */
const estPlomb = v => v === PLOMB_, estPierre = v => v === '#000' || v === '#000000';
// le contexte 2D, ses couleurs détournées : 'verre' (aucun trait de plomb), 'masque' (plomb et pierre en rouge, verre en noir)
function enveloppe(c, mode) {
  let trait = null;
  const tracer = () => { if (!estPlomb(trait)) c.stroke(); };
  return new Proxy(c, {
    get(t, k) { if (k === 'stroke' && mode === 'verre') return tracer; const v = t[k]; return typeof v === 'function' ? v.bind(t) : v; },
    set(t, k, v) {
      if (k === 'strokeStyle') { trait = v; if (mode === 'masque') v = estPlomb(v) ? '#f00' : '#000'; }
      else if (k === 'fillStyle' && mode === 'masque') v = estPierre(v) || estPlomb(v) ? '#f00' : '#000';
      t[k] = v; return true;
    },
  });
}
// les deux textures : la couleur des verres, la couverture des plombs (texturePeinte : peintes au repos, canevas lâchés)
function texturesDedans() {
  const L = ATLAS_E.L, H = ATLAS_E.H;
  const couleur = texturePeinte(L, H, (c, l, h) => peindreAtlasE(c, l, h, 'verre'), 'repos');
  const plombs = texturePeinte(L, H, (c, l, h) => peindreAtlasE(c, l, h, 'masque'), 'repos');
  plombs.format = THREE.RedFormat; plombs.colorSpace = THREE.NoColorSpace; plombs.userData.octets = Math.round(L * H * 4 / 3);
  return { couleur, plombs };
}

// les lumignons déjà allumés au départ (un tirage à part : huit sur vingt-quatre)
const R_LUMIGNONS = (() => { const r = hasard(1225), l = new Array(24).fill(0); let n = 0; while (n < 8) { const k = Math.floor(r() * 24); if (!l[k]) { l[k] = 1; n++; } } return l; })();

/* ------------------------------------------------------------------ la construction
   K : ce que monde.js prête (comme à quartier.js et tunnel.js) : bati, proches, contact, atlas, plan, col, plusTard,
   interieurs, scene, dallesDe, sansHerbe. Rend les maillages du dedans, la porte, les aiguilles de l'horloge, les lieux. */
export function* construireEglise(K) {
  const { bati, contact, plan, col, plusTard, scene, sansHerbe } = K;
  yield;
  const E = dehors(K), Pv = parvis(K);
  yield;
  bati.push(...E.X, ...Pv.X);
  bati.push(...fin([...E.D, ...Pv.D], 0.1), ...fin(E.DG, 0.24), ...fin(E.DA, 0.12));
  const nt = L => L.reduce((n, g) => n + (g.index ? g.index.count : g.attributes.position.count) / 3, 0);
  const stats = { dehors: nt(E.X) + nt(Pv.X), details: nt(E.D) + nt(Pv.D) + nt(E.DA), ornements: nt(E.DG) };
  // la porte : le vantail du sud, sur ses gonds (côté sud), qui s'ouvre vers dedans (gestes.js : passer)
  const porte = new THREE.Group(), vantail = new THREE.Group();
  {
    const l = 1.2, h = 3.42, m = new THREE.Mesh(fusion([B(l, h, 0.1, BOIS_P, l / 2, h / 2, 0), ...[0.5, 1.7, 2.9].map(y => B(l - 0.1, 0.07, 0.03, FER, l / 2 + 0.05, y, -0.065)), ...[0.5, 1.7, 2.9].map(y => B(l - 0.1, 0.07, 0.03, FER, l / 2 + 0.05, y, 0.065)), B(0.05, 0.2, 0.05, FER, l - 0.15, 1.15, -0.09)]), MAT);
    m.castShadow = true; m.receiveShadow = true; vantail.add(m);
    porte.position.set(TX0 + TEP - 0.1, Y0, ZC + 1.35); porte.rotation.y = Math.PI / 2; porte.add(vantail); scene.add(porte);
    m.updateMatrix(); m.matrixAutoUpdate = false;
  }
  // les aiguilles de l'horloge (construireEglise : maj, à l'heure du jeu)
  const aig = [0.55, 0.8].map((l, i) => { const g = new THREE.Mesh(fusion([B(i ? 0.05 : 0.08, l, 0.03, '#1d1d22', 0, l / 2 - 0.08, 0)]), MAT); g.position.set(TX0 - 0.14 - i * 0.02, TOUR_H.horloge, ZC); g.rotation.order = 'YXZ'; g.rotation.y = -Math.PI / 2; scene.add(g); return g; });

  /* -- les collisions (posées après les herbes : leur tirage au sort ne bouge pas ; celles qui tombent sur l'église sont
     réduites à rien) ; les boîtes de l'ancienne petite église, posées avant les herbes comme avant, sont retirées */
  const S2 = (x0, z0, x1, z1) => sansHerbe.push([x0 - 0.5, z0 - 0.5, x1 + 0.5, z1 + 0.5]);
  S2(111.5, ZC - VA1 - 1.5, XT0, ZC + VA1 + 1.5); S2(XT0 - 1.6, ZC - VB1 - 1.6, XT1 + 1.6, ZC + VB1 + 1.6); S2(XT1, ZC - VA1 - 4.8, XCH + RA + 2.5, ZC + VA1 + 1.5);
  const murs = [], portesC = [];
  const L = (x0, z0, x1, z1, h = true) => { const b = col.boite(x0, z0, x1, z1); b.haut = h; return b; };
  const O = (cx, cz, w, d, rot) => { const b = col.boiteO(cx, cz, w, d, rot); b.haut = true; return b; };
  let colPorte = null;
  plusTard.push(() => {
    for (const b of K.ancienne || []) col.retirer(b);
    // la tour : ses murs, l'avant-corps et les ressauts du portail, le trumeau, le vantail du nord, celui du sud (la porte)
    const xP = TX0 + TEP - 0.1;
    for (const s of [-1, 1]) {
      L(TX0, s < 0 ? ZC - TD : ZC + TD - TEP, TX1, s < 0 ? ZC - TD + TEP : ZC + TD);
      L(TXP - 0.05, s < 0 ? ZC - 3.35 : ZC + 1.5, xP - 0.06, s < 0 ? ZC - 1.5 : ZC + 3.35);
      L(TX0, s < 0 ? ZC - TD : ZC + 3.35, TX0 + TEP, s < 0 ? ZC - 3.35 : ZC + TD);
      L(TX0 - 1.4, ZC + s * (TD - 0.55) - 0.55, TX0, ZC + s * (TD - 0.55) + 0.55);
      L(TX0, s < 0 ? ZC - TD - 1.4 : ZC + TD, TX0 + 1.1, s < 0 ? ZC - TD : ZC + TD + 1.4);
    }
    L(TXP + 1.75, ZC - 0.18, TXP + 2.15, ZC + 0.18);
    L(xP - 0.06, ZC - 1.5, xP + 0.06, ZC - 0.15);
    colPorte = L(xP - 0.06, ZC + 0.15, xP + 0.06, ZC + 1.5);
    // les bas-côtés : la façade, les murs, les contreforts ; les murs du chœur ; le transept
    for (const s of [-1, 1]) {
      const z = (a, b) => s < 0 ? [ZC - b, ZC - a] : [ZC + a, ZC + b];
      { const [z0, z1] = z(TD, VA1); L(XF - 0.45, z0, XF + 0.45, z1); }
      { const [z0, z1] = z(VA0, VA1); L(XF - 0.45, z0, XT0 + 0.45, z1); L(XT1 - 0.45, z0, XCH + 0.2, z1); }
      for (const x of [126.5, 131.5, 136.5, 141.5, 146.5]) { const [z0, z1] = z(VA1, VA1 + 1.3); L(x - 0.45, z0, x + 0.45, z1); }
      { const [z0, z1] = z(VA1 - 0.9, VA1 + 1.3); L(XF - 1.75, z0, XF - 0.45, z1); }
      { const [z0, z1] = z(VA0, VB1); L(XT0 - 0.45, z0, XT0 + 0.45, z1); L(XT1 - 0.45, z0, XT1 + 0.45, z1); }
      { const [z0, z1] = z(VB0, VB1); L(XT0 - 0.45, z0, XT1 + 0.45, z1); }
      for (const x of [XT0, XT1]) { const [z0, z1] = z(VB1, VB1 + 1.35); L(x - 0.48, z0, x + 0.48, z1); const [w0, w1] = z(VB1 - 0.98, VB1 - 0.02); L(x === XT0 ? x - 1.8 : x + 0.45, w0, x === XT0 ? x - 0.45 : x + 1.8, w1); }
      /* (lissage du 09/12/2026 : ce qu'on traversait) le contrefort d'angle de la façade, son retour sur le mur du bas-côté ;
         le socle des ressauts du portail, sur le palier ; l'if taillé ; la grille basse et ses piles, le long du parvis */
      { const [z0, z1] = z(VA1, VA1 + 1.3); L(XF - 0.45, z0, XF + 0.5, z1); }
      { const [z0, z1] = z(2.45, 3.4); L(115.8, z0, TXP, z1, false); }
      col.boiteC(114.2, ZC + s * 5.6, 1.7, 1.7);
      { const zg = ZC + s * (VA1 + 0.55); L(111.65, zg - 0.25, XF - 0.35, zg + 0.25, false); }
    }
    // le panneau des horaires (parvis)
    col.boiteC(113.9, ZC - 7.7, 0.2, 1.2);
    // le chevet et ses contreforts, les absidioles (des boîtes tournées), la sacristie
    PANS.forEach(P => { const c = fp(P.F, P.L / 2, 0, -0.45); O(c[0], c[2], P.L, 0.9, Math.atan2(-P.F.U[2], P.F.U[0])); });
    for (let k = 1; k <= 4; k++) { const a = (-90 + 36 * k) * Math.PI / 180; O(XCH + Math.cos(a) * (RA + 1.2), ZC + Math.sin(a) * (RA + 1.2), 0.9, 1.6, Math.atan2(-Math.cos(a), Math.sin(a)) + Math.PI / 2); }
    PANS_ABS.forEach(P => { const c = fp(P.F, P.L / 2, 0, -0.35); O(c[0], c[2], P.L, 0.7, Math.atan2(-P.F.U[2], P.F.U[0])); });
    L(XT1 + 0.6, ZC - VA1 - 4.2, XCH - 0.3, ZC - VA1);
    // l'église compte pour la caméra du dehors sans arrêter personne (dedans : les piliers, les meubles ; dedans())
    for (const [x0, z0, x1, z1] of [[TXP, ZC - TD, TX1, ZC + TD], [XF - 0.45, ZC - VA1, XT0, ZC + VA1], [XT0 - 0.45, ZC - VB1, XT1 + 0.45, ZC + VB1], [XT1, ZC - VA1, XCH + 3.2, ZC + VA1], [XCH, ZC - RA - 0.4, XCH + RA + 0.5, ZC + RA + 0.4]]) { const f = L(x0, z0, x1, z1); f.fantome = true; }
  });
  // la mini-carte, les ombres de contact au pied des murs
  for (const [x0, z0, x1, z1] of [[TXP, ZC - TD, TX1, ZC + TD], [XF - 0.45, ZC - VA1, XT0, ZC + VA1], [XT0 - 0.45, ZC - VB1, XT1 + 0.45, ZC + VB1], [XT1, ZC - VA1, XCH, ZC + VA1], [XT1 + 0.6, ZC - VA1 - 4.2, XCH - 0.3, ZC - VA1]]) {
    plan.push({ t: 'b', x0, z0, x1, z1 });
    contact.jupe(x0, z0, x1, z1, 1.6, 0.4);
  }
  plan.push({ t: 'b', x0: XCH, z0: ZC - RA - 0.5, x1: XCH + RA + 0.6, z1: ZC + RA + 0.5 });
  contact.jupe(XCH, ZC - RA - 0.5, XCH + RA + 0.6, ZC + RA + 0.5, 1.6, 0.4);

  /* -- le dedans : un maillage (MAT), les panneaux peints (l'atlas du dedans), les vitraux, leur lumière, les flammes ; tout
     dans un groupe, caché tant qu'on n'est pas dedans (ou la porte ouverte, tout près) */
  yield;
  const D = dedans(K), D2 = dedans2(K, D);
  yield;
  const TX = texturesDedans(), tex = TX.couleur;
  const V = vitraux(TX), feux = flammes(D2.F3);
  const interieur = new THREE.Group(); interieur.name = 'intérieur de l\'église'; interieur.visible = false;
  yield;
  const gI = fusion([...D.I, ...D.at.geos()]);
  yield;
  stats.pieds = ombrer(gI, [Y0, Y0 + 0.15, NIV.croisee, NIV.choeur, NIV.choeur + 0.15, NIV.sanctuaire, NIV.predelle, YTRIB]);
  yield;
  const mI = new THREE.Mesh(indexer(gI, true), MAT);
  yield;
  mI.receiveShadow = true; mI.castShadow = false; mI.name = 'église (dedans)'; stats.dedans = mI.geometry.index.count / 3;
  const mD = D.doux.maillage(); stats.doux = D.doux.K.length / 6;
  const mP = new THREE.Mesh(fusion(D.PG), new THREE.MeshLambertMaterial({ map: tex })); mP.name = 'église (tableaux)';
  interieur.add(mI, mD, mP, V.verre, V.flaques, V.rais, V.poussiere, feux);
  for (const o of interieur.children) { o.updateMatrix(); o.matrixAutoUpdate = false; }
  scene.add(interieur);
  // l'éclairage du dedans (modeles.js : definirInterieur) : le soleil coupé, une pénombre, les lampes de chaque volume
  {
    const LA = D2.LAMPES, o = { couleur: [1.0, 0.78, 0.52], fond: [0.24, 0.24, 0.285], force: 1.2, portee: 0.035, relief: true };
    const poly = (cx, cz, n, a0, da, ap, xMin, yMax) => {
      const t = []; for (let k = 0; k < n; k++) { const a = (a0 + da * k) * Math.PI / 180; t.push(`dot( cl_pm.xz - vec2( ${cx.toFixed(2)}, ${cz.toFixed(2)} ), vec2( ${Math.cos(a).toFixed(4)}, ${Math.sin(a).toFixed(4)} ) ) - ${ap.toFixed(3)}`); }
      t.push(`${xMin.toFixed(2)} - cl_pm.x`, `cl_pm.y - ${yMax.toFixed(2)}`);
      return t.reduce((e, x) => `max( ${e}, ${x} )`);
    };
    const bx = (x0, z0, x1, z1, y1, lampes) => K.interieurs.push({ min: [x0, -1, z0], max: [x1, y1, z1], lampes, ...o });
    bx(TX0 + TEP - 0.15, ZC - 3.5, TX1 + 0.15, ZC + 3.5, 21.5, LA.tour);
    bx(TX1 - 0.15, ZC - VNI - 0.15, XT0 + 0.3, ZC + VNI + 0.15, VN1 + 0.15, LA.nef);
    bx(XF + 0.3, ZC - VA0 - 0.15, XT0 + 0.3, ZC - VNE + 0.15, VA_1 + 0.15, LA.basN);
    bx(XF + 0.3, ZC + VNE - 0.15, XT0 + 0.3, ZC + VA0 + 0.15, VA_1 + 0.15, LA.basS);
    bx(XT0 + 0.3, ZC - VB0 - 0.15, XT1 - 0.3, ZC + VB0 + 0.15, VN1 + 0.15, LA.transept);
    bx(XT1 - 0.3, ZC - VNI - 0.15, XCH + 0.05, ZC + VNI + 0.15, VN1 + 0.15, LA.choeur);
    bx(XT1 - 0.3, ZC - VA0 - 0.15, XCH + 0.05, ZC - VNE + 0.15, VA_1 + 0.15, LA.basChN);
    bx(XT1 - 0.3, ZC + VNE - 0.15, XCH + 0.05, ZC + VA0 + 0.15, VA_1 + 0.15, LA.basChS);
    K.interieurs.push({ min: [XCH - 0.05, -1, ZC - 4.6], max: [XCH + 4.6, VN1 + 0.2, ZC + 4.6], forme: poly(XCH, ZC, 5, -72, 36, (RA * Math.cos(18 * Math.PI / 180) - 0.45) + 0.15, XCH - 0.05, VN1 + 0.15), lampes: LA.abside, ...o });
    for (const A of ABS) K.interieurs.push({ min: [XCH - 0.05, -1, A.cz - 2.2], max: [XCH + 2.2, 10.2, A.cz + 2.2], forme: poly(XCH, A.cz, 4, -67.5, 45, 2.4 * Math.cos(22.5 * Math.PI / 180) - 0.35 + 0.15, XCH - 0.05, 10.1), lampes: A.s < 0 ? LA.absN : LA.absS, ...o });
  }
  plusTard.push(() => { for (const [x0, z0, x1, z1] of D.boites) col.boite(x0, z0, x1, z1); });

  /* -- la façade éclairée la nuit : des projecteurs au pied du parvis, un voile de lumière chaude qui monte sur la tour et le
     portail (un maillage additif, caché le jour : Eglise.maj) */
  let facade;
  {
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 128;
    const c = cv.getContext('2d'), img = c.createImageData(64, 128);
    for (let y = 0; y < 128; y++) for (let x = 0; x < 64; x++) { const u = (x + 0.5) / 64, v = (y + 0.5) / 128, a = (0.25 + 0.75 * Math.pow(v, 1.3)) * Math.pow(Math.sin(Math.PI * u), 0.7), i = (y * 64 + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = 255 * a; img.data[i + 3] = 255; }
    c.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter;
    const G = [];
    const voile = (x, z, w, h, y0, ry, k) => { const g = new THREE.PlaneGeometry(w, h).rotateY(ry).translate(x, y0 + h / 2, z), n = g.attributes.position.count; g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(n * 3).fill(k), 3)); G.push(g); };
    // (31/12/2026 : le voile de la tour est troué devant le portail, en sommets : les deux voiles s'y ajoutaient sur le
    // tuffeau clair, tympan, voussures et vantaux d'un blanc uni)
    {
      const w = 2 * TD + 1.8, g = new THREE.PlaneGeometry(w, 40, 12, 16).rotateY(-Math.PI / 2).translate(TX0 - 0.16, 20.2, ZC), P = g.attributes.position, n = P.count, c = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { const dz = Math.abs(P.getZ(i) - ZC), y = P.getY(i), k = 1 - 0.9 * (1 - lisse((dz - 3.2) / 2.4)) * (1 - lisse((y - 11) / 6)); c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = k; }
      g.setAttribute('color', new THREE.BufferAttribute(c, 3)); G.push(g);
    }
    voile(TXP - 0.14, ZC, 6.8, 14, 0.1, -Math.PI / 2, 0.2);
    for (const s of [-1, 1]) voile(XF - 0.6, ZC + s * 7.6, 5.4, 13, 0.1, -Math.PI / 2, 0.6);
    voile(XTC, ZC + TD + 0.16, TX1 - TX0 + 1.0, 34, 0.2, 0, 0.7);
    facade = new THREE.Mesh(fusion(G), new THREE.MeshBasicMaterial({ map: t, color: '#ffd9a6', vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false, opacity: 0, side: THREE.DoubleSide }));
    facade.visible = false; facade.renderOrder = 4; facade.name = 'façade éclairée'; facade.matrixAutoUpdate = false; scene.add(facade);
  }

  return {
    porte: vantail, aiguilles: aig, interieur, stats, doux: mD, col, verre: V.verre, flaques: V.flaques, rais: V.rais, poussiere: V.poussiere, U: V.U, flammes: feux, facade, tex, texPlombs: TX.plombs,
    get colPorte() { return colPorte; },
    lieux: {
      // devant la porte (sur le palier des marches), le seuil, dedans ; le cap pour entrer (vers l'est) ; le vantail
      dehors: { x: TXP - 0.5, z: ZC + 0.78 }, seuil: { x: TX0 + TEP - 0.1, z: ZC + 0.78 }, dedans: { x: TX0 + TEP + 1.4, z: ZC + 0.78 }, cap: Math.PI / 2,
      battant: { obj: vantail, a: -1.4 }, zc: ZC, y0: Y0, murs: D.murs, ...D2.lieux,
      // les bornes du dedans (pour la caméra : sous la tribune, pas plus haut que son plancher)
      tribune: { x0: TX0 + TEP, x1: XTRIB + 0.3, v: VNI, y: YTRIB - 0.45 }, xAutel: XAUTEL, xChoeur: XT1, niv: NIV,
    },
  };
}

/* ================================================================== le jeu
   Entrer (la porte, un fondu ; dedans, l'extérieur retiré de la scène : main.js, isoler), sortir ; la caméra sous les voûtes
   (camera.js : nef) ; allumer un lumignon (une pièce dans le tronc) ; s'asseoir sur un banc, se lever. Fermée la nuit (8 h 30
   à 18 h 30 : outils.js, HORAIRES.eglise) : on le dit, et à la fermeture la sacristine nous raccompagne. Ceux qui y viennent,
   créés en approchant (une étape par image, perso.js : persoPas) : l'organiste qui répète à la tribune (audio.js : orgue), la
   sacristine qui change les fleurs de l'autel et range, quatre fidèles (un banc, un lumignon et une prière devant la Vierge, la
   crèche), une grand-mère et son petit-fils devant la crèche à la sortie de l'école. Dedans, les flammes vacillent, les
   vitraux s'allument au jour, leur lumière et ses rayons, la poussière ; dehors, la façade éclairée le soir, l'horloge. */
const LIBRE_ = { nx: 0, nz: 0, resoudre: () => false, rangs: () => false };
/* -- les allées : une grille de 20 cm sur toute l'église, une case libre si quelqu'un de 32 cm de rayon y tient sans rien
   toucher (les collisions mêmes du jeu : murs, piliers, bancs, autels, meubles ; collisions.js, resoudre) ; on y cherche un
   chemin (A*, huit voisins sans couper les coins, comme les bureaux de Solumatic, solumatic.js : Grille), tendu jusqu'au plus
   loin qu'on voit. Construite par morceaux en approchant (d'un coup en entrant, derrière le fondu) ; les chemins déjà
   cherchés gardés ; autour de qui gêne (le joueur, un fidèle arrêté), des cases marquées le temps d'une recherche. Ses
   tableaux (49 000 cases, 1,7 Mo) ne sont faits qu'à la première approche : rien pour qui ne vient jamais à l'église. */
const MARGE = 0.32;
class Allees {
  constructor(col) {
    this.col = col; this.p = 0.2; this.x0 = TX0 - 0.4; this.z0 = ZC - VB1 - 0.6;
    this.nx = Math.ceil((XCH + RA + 1.6 - this.x0) / this.p); this.nz = Math.ceil((2 * VB1 + 1.2) / this.p);
    this.b = null; this.k = 0; this.tour = 0; this.evL = []; this.cache = new Map(); this.q = { x: 0, z: 0 };
  }
  get pret() { return !!this.b && this.k >= this.b.length; }
  // n cases de plus (rend vrai quand c'est fini)
  construire(n = 1e9) {
    if (!this.b) {
      const m = this.nx * this.nz;
      this.b = new Uint8Array(m); this.g = new Float32Array(m); this.de = new Int32Array(m); this.tg = new Uint32Array(m); this.tf = new Uint32Array(m);
      this.ev = new Uint8Array(m); this.tasF = new Float32Array(2 * m); this.tasK = new Int32Array(2 * m);
    }
    const q = this.q, N = this.b.length;
    for (; n > 0 && this.k < N; n--, this.k++) {
      const i = this.k % this.nx, j = (this.k - i) / this.nx;
      q.x = this.x0 + (i + 0.5) * this.p; q.z = this.z0 + (j + 0.5) * this.p;
      this.b[this.k] = this.col.resoudre(q, MARGE) ? 1 : 0;
    }
    return this.pret;
  }
  bloque(i, j) { if (i < 0 || j < 0 || i >= this.nx || j >= this.nz) return true; const k = j * this.nx + i; return this.b[k] === 1 || this.ev[k] === 1; }
  libre(x, z) { return !this.bloque(Math.floor((x - this.x0) / this.p), Math.floor((z - this.z0) / this.p)); }
  // la case libre la plus proche, en anneaux jusqu'à 1,6 m : son numéro, ou -1
  proche(x, z) {
    const i0 = Math.floor((x - this.x0) / this.p), j0 = Math.floor((z - this.z0) / this.p);
    for (let r = 0; r < 8; r++) {
      let m = -1, dm = 1e9;
      for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
        if (Math.max(Math.abs(di), Math.abs(dj)) !== r || this.bloque(i0 + di, j0 + dj)) continue;
        const cx = this.x0 + (i0 + di + 0.5) * this.p, cz = this.z0 + (j0 + dj + 0.5) * this.p, d = (cx - x) ** 2 + (cz - z) ** 2;
        if (d < dm) { dm = d; m = (j0 + dj) * this.nx + i0 + di; }
      }
      if (m >= 0) return m;
    }
    return -1;
  }
  // rien ne gêne en ligne droite de a à b ? (chaque case traversée, Amanatides et Woo)
  vue(ax, az, bx, bz) {
    const p = this.p, fx = (ax - this.x0) / p, fz = (az - this.z0) / p, gx = (bx - this.x0) / p, gz = (bz - this.z0) / p;
    let i = Math.floor(fx), j = Math.floor(fz);
    const i1 = Math.floor(gx), j1 = Math.floor(gz), dx = gx - fx, dz = gz - fz, si = dx > 0 ? 1 : -1, sj = dz > 0 ? 1 : -1;
    const ddx = dx ? Math.abs(1 / dx) : 1e30, ddz = dz ? Math.abs(1 / dz) : 1e30;
    let tx = dx ? (dx > 0 ? i + 1 - fx : fx - i) * ddx : 1e30, tz = dz ? (dz > 0 ? j + 1 - fz : fz - j) * ddz : 1e30;
    for (let n = Math.abs(i1 - i) + Math.abs(j1 - j) + 1; n > 0; n--) {
      if (this.bloque(i, j)) return false;
      if (tx < tz) { tx += ddx; i += si; } else { tz += ddz; j += sj; }
    }
    return true;
  }
  marquer(e) {
    const p = this.p, r = e.r, i0 = Math.max(0, Math.floor((e.x - r - this.x0) / p)), i1 = Math.min(this.nx - 1, Math.floor((e.x + r - this.x0) / p));
    const j0 = Math.max(0, Math.floor((e.z - r - this.z0) / p)), j1 = Math.min(this.nz - 1, Math.floor((e.z + r - this.z0) / p));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const cx = this.x0 + (i + 0.5) * p, cz = this.z0 + (j + 0.5) * p;
      if ((cx - e.x) ** 2 + (cz - e.z) ** 2 < r * r) { const k = j * this.nx + i; if (!this.ev[k]) { this.ev[k] = 1; this.evL.push(k); } }
    }
  }
  // Le chemin de a à b : des points [x, z] (le premier après a, le dernier b), ou null ; evite : des disques { x, z, r } à
  // contourner (rétrécis pour laisser libres le départ et l'arrivée). Un chemin du cache est partagé : on ne le modifie pas.
  chemin(ax, az, bx, bz, evite = null) {
    const cle = evite ? null : Math.round(ax * 20) + ',' + Math.round(az * 20) + '>' + Math.round(bx * 20) + ',' + Math.round(bz * 20);
    if (cle) { const c = this.cache.get(cle); if (c !== undefined) return c; }
    if (evite) for (const e of evite) { const r = Math.min(e.r, Math.hypot(e.x - ax, e.z - az) - 0.06, Math.hypot(e.x - bx, e.z - bz) - 0.06); if (r > 0.3) this.marquer({ x: e.x, z: e.z, r }); }
    const res = this.chercher(ax, az, bx, bz);
    for (const k of this.evL) this.ev[k] = 0;
    this.evL.length = 0;
    if (cle) { if (this.cache.size > 300) this.cache.clear(); this.cache.set(cle, res); }
    return res;
  }
  chercher(ax, az, bx, bz) {
    if (this.vue(ax, az, bx, bz)) return [[bx, bz]];
    const a = this.proche(ax, az), b = this.proche(bx, bz);
    if (a < 0 || b < 0) return null;
    const nx = this.nx, nz = this.nz, g = this.g, de = this.de, tg = this.tg, tf = this.tf, T = ++this.tour, B = this.b, EV = this.ev, F = this.tasF, K = this.tasK, cap = F.length;
    const bi = b % nx, bj = (b - bi) / nx;
    const hf = k => { const i = k % nx, di = Math.abs(i - bi), dj = Math.abs((k - i) / nx - bj); return 1.4 * (di > dj ? di + 0.414 * dj : dj + 0.414 * di); };
    let n = 0, trouve = false, max = 40000;
    const pousser = (k, f) => { if (n >= cap) return; let i = n++; while (i > 0) { const q = (i - 1) >> 1; if (F[q] <= f) break; F[i] = F[q]; K[i] = K[q]; i = q; } F[i] = f; K[i] = k; };
    g[a] = 0; de[a] = -1; tg[a] = T; pousser(a, 0);
    while (n > 0 && max-- > 0) {
      const k = K[0], fl = F[--n], kl = K[n];
      let i = 0;
      for (;;) { const c1 = 2 * i + 1; if (c1 >= n) break; const c = c1 + 1 < n && F[c1 + 1] < F[c1] ? c1 + 1 : c1; if (F[c] >= fl) break; F[i] = F[c]; K[i] = K[c]; i = c; }
      F[i] = fl; K[i] = kl;
      if (tf[k] === T) continue; tf[k] = T;
      if (k === b) { trouve = true; break; }
      const ci = k % nx, cj = (k - ci) / nx, gk = g[k];
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue;
        const ii = ci + di, jj = cj + dj;
        if (ii < 0 || jj < 0 || ii >= nx || jj >= nz) continue;
        const kk = jj * nx + ii;
        if (B[kk] || EV[kk] || (di && dj && (B[k + di] || EV[k + di] || B[k + dj * nx] || EV[k + dj * nx]))) continue;
        const ng = gk + (di && dj ? 1.414 : 1);
        if (tg[kk] !== T || ng < g[kk]) { tg[kk] = T; g[kk] = ng; de[kk] = k; pousser(kk, ng + hf(kk)); }
      }
    }
    if (!trouve) return null;
    const pts = []; for (let k = b; k !== -1; k = de[k]) { const i = k % nx; pts.push([this.x0 + (i + 0.5) * this.p, this.z0 + ((k - i) / nx + 0.5) * this.p]); }
    pts.reverse(); pts.push([bx, bz]);
    const res = []; let cx = ax, cz = az, i = 0;
    while (i < pts.length - 1) { let j = i + 1; for (let k = i + 2; k < pts.length; k++) if (this.vue(cx, cz, pts[k][0], pts[k][1])) j = k; res.push(pts[j]); cx = pts[j][0]; cz = pts[j][1]; i = j; }
    return res;
  }
}
// La porte (on arrive et l'on repart par là) et les places où l'on se tient, une personne chacune (réservées) : devant le
// présentoir des lumignons, à genoux devant la Vierge et devant saint Joseph, devant la crèche (la grand-mère et son
// petit-fils côte à côte), à l'autel et à la porte de la sacristie (la sacristine). [x, z, cap]
const PORTE_E = [TX0 + TEP + 1.4, ZC + 0.4];
const vers = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
const PLACES = {
  cierge: [[XCH - 2.3, ZC - 7.9, Math.PI / 2], [XCH - 2.3, ZC - 7.05, Math.PI / 2]],
  vierge: [[XCH - 0.95, ZC - 7.5, Math.PI / 2], [XCH - 0.3, ZC - 8.3, vers(XCH - 0.3, ZC - 8.3, XCH + 1.7, ZC - 7.5)]],
  joseph: [[XCH - 0.95, ZC + 7.5, Math.PI / 2], [XCH - 0.3, ZC + 8.3, vers(XCH - 0.3, ZC + 8.3, XCH + 1.7, ZC + 7.5)]],
  creche: [[154.4, ZC + 11.25, 0], [158.7, ZC + 11.25, 0], [157.4, ZC + 11.0, 0]],
  crecheM: [[155.8, ZC + 11.25, 0]], crecheE: [[156.55, ZC + 11.4, -0.15]],
  autel: [[XAUTEL - 1.05, ZC - 0.5, Math.PI / 2], [XAUTEL - 1.05, ZC + 0.6, Math.PI / 2]],
  sac: [[XT1 + 3.2, ZC - VA0 + 0.55, Math.PI]],
};
// ceux qui y viennent : leur apparence (leur propre tirage), ce qu'ils y font
const GENS = [
  { id: 'organiste', nom: 'Lucien', o: { femme: false, age: 'aine', hiver: true, assis: true, canne: false }, g: 31, garde: { lunettes: true } },
  { id: 'sacristine', nom: 'Madeleine', o: { femme: true, age: 'aine', hiver: false }, g: 32, garde: { tenue: 'gilet', haut: '#5a4a6a' } },
  { id: 'f1', o: { age: 'aine', hiver: true, canne: true }, g: 33 }, { id: 'f2', o: { hiver: true, femme: true }, g: 34 },
  { id: 'f3', o: { age: 'aine', hiver: true, femme: true }, g: 35 }, { id: 'f4', o: { hiver: true, age: 'adulte' }, g: 36 },
  { id: 'mamie', o: { age: 'aine', femme: true, hiver: true }, g: 37 }, { id: 'enfant', enfant: true, g: 38 },
];
const ACTIVITES = ['banc', 'cierge', 'creche', 'vierge', 'banc', 'joseph'];
export class Eglise {
  // c : { jeu, monde, scene, camera, gestes, hud, ctrl, cam, son, regarder(dedans, loin), isoler(oui), garder(objet) } (main.js)
  constructor(c) {
    this.c = c; this.E = c.monde.eglise; this.L = this.E.lieux;
    const h = c.hud, T = TXT.etiquettes;
    this.etq = { entrer: h.action(T.entrer), sortir: h.action(T.sortir), cierge: h.action(T.cierge), asseoir: h.action(T.asseoir), lever: h.action(T.lever) };
    this.etiquettes = Object.values(this.etq);
    for (const o of [this.E.interieur, this.E.porte.parent]) c.garder(o);
    this.gens = []; this.n = 0; this.enCreation = null; this.vu = false; this.assis = null; this.tH = 0; this.mAig = -1; this.jourL = -1; this.tBulle = 0; this.dit = false; this.ligneFerme = null;
    this.aOn = this.E.flammes.geometry.attributes.aOn; this.orgue = false; this.rnd = hasard(1874); this.sans = {};
    this.allees = new Allees(this.E.col); this.res = {}; // (les allées : construites en approchant ; les places prises)
  }
  get dedans() { return this.c.jeu.dedans === 'eglise'; }
  pres(p, d) { const j = this.c.jeu.joueur.pos; return Math.hypot(j.x - p.x, j.z - p.z) < d; }
  get porteDehors() { const j = this.c.jeu; return !j.dedans && !j.auVolant && this.pres(this.L.dehors, 2.3); }
  get porteDedans() { return this.dedans && !this.assis && this.pres(this.L.dedans, 1.7); }
  get ouverte() { return true; } // (Teddy, 18/12/2026 : « on peut rentrer n'importe quand » ; avant : HORAIRES.eglise, la sacristine raccompagnait à la fermeture)
  get quand() { const m = this.c.jeu.minutes, h = heureDe(m), o = HORAIRES.eglise[0]; return (h < o ? 'à ' : 'demain à ') + `${Math.floor(o / 60)} h ${String(o % 60).padStart(2, '0')}`; }
  // un banc tout près (le bout d'un rang, côté allée), le présentoir des lumignons
  get banc() { if (!this.dedans || this.assis || this.c.jeu.auVolant) return null; const j = this.c.jeu.joueur.pos; let m = null, d = 1.05; for (const b of this.L.bancs) { if ((!b.bout && !b.stalle) || (!b.stalle && this.gens.some(o => o.banc && o.banc.rang === b.rang && o.banc.s === b.s))) continue; const e = Math.hypot(j.x - b.x - 0.4, j.z - (b.z - Math.sign(b.z - ZC) * 0.35)); if (e < d) { d = e; m = b; } } return m; }
  get presCierge() { return this.dedans && !this.assis && this.pres(this.L.cierge, 1.3); }
  agir() {
    const c = this.c;
    if (this.assis) { this.lever(); return true; }
    if (this.porteDedans) { this.passer(false); return true; }
    if (this.porteDehors) {
      if (this.ouverte) this.passer(true);
      else if (!this.ligneFerme) { c.hud.dire([{ qui: '', txt: TXT.ferme(this.quand) }]); this.ligneFerme = c.hud.file.length ? c.hud.file[c.hud.file.length - 1] : c.hud.ligne; }
      return true;
    }
    if (this.presCierge) { this.allumer(); return true; }
    const b = this.banc;
    if (b) { this.asseoir(b); return true; }
    return false;
  }
  passer(entrer) {
    const c = this.c, E = this.E;
    c.ctrl.relacher();
    if (entrer) { while (this.n < GENS.length) this.creer(true); this.allees.construire(); this.horaires(true); }
    if (E.colPorte) E.colPorte.fantome = true;
    c.gestes.passer(this.L, entrer, {
      fondu: noir => $('fondu').classList.toggle('noir', noir),
      passe: () => {
        c.jeu.dedans = entrer ? 'eglise' : false; c.regarder(entrer, 95); c.isoler(entrer);
        c.cam.pret = false; c.cam.yaw = entrer ? Math.PI / 2 : -Math.PI / 2; this.voir();
        if (entrer && !this.dit) { this.dit = true; c.hud.dire([{ qui: '', txt: TXT.entree }]); }
        if (entrer && this.orgue) c.hud.dire([{ qui: '', txt: TXT.organiste }]);
      },
      fin: () => { if (E.colPorte) E.colPorte.fantome = false; },
    });
  }
  // le dedans : dessiné dedans, ou la porte ouverte et la caméra tout près ; qui se voit
  voir() {
    const E = this.E, d = this.dedans, cam = this.c.camera.position;
    E.interieur.visible = d || (Math.abs(E.porte.rotation.y) > 0.01 && Math.hypot(cam.x - TX0, cam.z - ZC) < 26);
    for (const g of this.gens) if (g.p) g.p.m.groupe.visible = g.mode !== 'cache' && E.interieur.visible;
  }

  /* -- les lumignons : la pièce dans le tronc, la main tendue, une flamme de plus */
  allumer() {
    const c = this.c, P = this.L.cierge, j = c.jeu.joueur, libres = this.L.lumignons.filter(i => !this.aOn.array[i]);
    c.ctrl.relacher();
    if (!libres.length) { c.hud.dire([{ qui: '', txt: TXT.ciergesPleins }]); return; }
    const k = libres[Math.floor(this.rnd() * libres.length)];
    c.gestes.lancer([...c.gestes.allerA(() => P, () => P.h), {
      duree: 2.6,
      debut: () => { j.outil = { d: [-0.08, 1.02, 0.55], g: [0.14, 1.0, 0.3] }; },
      maj: (dt, t, u, T) => { c.gestes.immobile(dt, t); if (T > 1.6 && !this.aOn.array[k]) { this.aOn.array[k] = 1; this.aOn.needsUpdate = true; c.son.jouer('pas'); succes.gagner('lumignon'); } },
    }, { action: () => { j.outil = null; c.hud.dire([{ qui: '', txt: TXT.cierge[Math.floor(this.rnd() * TXT.cierge.length)] }]); } }]);
  }

  /* -- s'asseoir sur un banc (au bout d'un rang, côté allée) et se lever ; assis, la caméra se pose, le monde continue */
  asseoir(b) {
    const c = this.c, j = c.jeu.joueur, s = Math.sign(b.z - ZC) || 1, a = { x: b.x + 0.55, z: ZC + s * 0.62 }, d = { x: b.x + 0.55, z: b.z }, A = { x: 0, z: 0, h: 0 };
    c.ctrl.relacher();
    const marche = (p, vmax = 1.1) => ({ maj: (dt, t, u, T) => { const dx = p.x - j.pos.x, dz = p.z - j.pos.z, l = Math.hypot(dx, dz); if (l < 0.08 || T > 6) return true; j.update(dt, dx, dz, 1, false, LIBRE_, t, Math.min(vmax, 0.3 + l * 1.5)); return false; } });
    c.gestes.lancer([marche(a), marche(d, 0.6), {
      duree: 0.9,
      debut: () => { A.x = j.pos.x; A.z = j.pos.z; A.h = j.h; j.assis = true; j.transition = 0; j.y0 = b.y0 ?? Y0; j.siege = 0.45; j.v = 0; },
      maj: (dt, t, u) => {
        const g = j.m.groupe, k = lisse(u * 1.3);
        g.position.set(A.x + (b.x - A.x) * k, 0, A.z + (b.z - A.z) * k); g.rotation.set(0, A.h + angle(b.h - A.h) * k, 0);
        j.transition = lisse((u - 0.2) / 0.8); j.sync(dt, t); j.pos.x = g.position.x; j.pos.z = g.position.z; j.h = g.rotation.y;
      },
    }, { action: () => { j.transition = null; this.assis = { b, d }; c.hud.dire([{ qui: '', txt: TXT.banc[Math.floor(this.rnd() * TXT.banc.length)] }]); } }]);
  }
  lever() {
    const c = this.c, j = c.jeu.joueur, { b, d } = this.assis;
    this.assis = null;
    c.gestes.lancer([{
      duree: 0.8,
      debut: () => { j.transition = 1; },
      maj: (dt, t, u) => { const g = j.m.groupe; g.position.set(b.x + (d.x - b.x) * lisse((u - 0.3) / 0.7), 0, b.z + (d.z - b.z) * lisse((u - 0.3) / 0.7)); j.transition = 1 - lisse(u / 0.8); j.sync(dt, t); j.pos.x = g.position.x; j.pos.z = g.position.z; },
    }, { action: () => { j.pos.set(d.x, 0, d.z); j.assis = false; j.transition = null; j.y0 = 0; j.siege = 0; j.sync(0.016, 0); } }]);
  }
  // main.js (marcher) : assis, on ne marche pas ; pousser le manche fait se lever
  assisJ(dt, force, t) {
    if (!this.assis) return false;
    if (force > 0.35 && !this.c.gestes.actif) this.lever(); else this.c.jeu.joueur.sync(dt, t);
    return true;
  }

  /* -- ceux qui y viennent : créés en approchant, une étape par image (fini : tous d'un coup, en entrant) */
  creer(fini = false) {
    if (this.n >= GENS.length) return true;
    if (!this.enCreation) {
      const G = GENS[this.n], r = hasard(4100 + G.g);
      let o;
      if (G.enfant) o = { ...tirerApparence(r, { enfant: true, hiver: true, femme: false }), age: 7, hauteur: 1.2, corpulence: 1.0, epaules: 0.92, hanches: 1, tenue: 'veste', haut: '#c8553d', matelasse: true, bas: '#2c3e50', chapeau: 'tuque', chapeauC: '#e0b13a' };
      else o = { ...tirerApparence(r, { ...G.o, teint: Math.floor(r() * 7) }), ...(G.garde || {}) };
      this.enCreation = { G, it: persoPas(o) };
    }
    const C0 = this.enCreation;
    let r = C0.it.next();
    while (fini && !r.done) r = C0.it.next();
    if (!r.done) return false;
    this.enCreation = null;
    const p = new Pieton(r.value);
    p.m.groupe.visible = false; this.c.scene.add(p.m.groupe); this.c.garder(p.m.groupe);
    this.gens.push({ G: C0.G, id: C0.G.id, p, mode: 'cache', voulu: null, ch: null, k: 0, apres: null, tache: null, tT: 0, etq: this.c.hud.etiquette('', 'bulle'), tParle: 0, ph: this.n * 1.3 });
    this.n++;
    return true;
  }
  // ce que chacun fait à cette heure-ci : { quoi, ... } ou null (pas là)
  voulu(g, m) {
    const j = jourDe(m), h = heureDe(m), s = jourSemaine(j);
    if (!ouvert(m, 'eglise')) return null;
    if (g.id === 'organiste') return s >= 1 && s <= 6 && ((h >= 600 && h < 705) || (h >= 870 && h < 990)) ? { quoi: 'orgue' } : null;
    if (g.id === 'sacristine') return h >= 525 && h < 690 ? { quoi: 'sacristine' } : null;
    if (g.id === 'mamie' || g.id === 'enfant') {
      const ec = sorteEcoleJ(m), [a, b] = ec === 'ecole' ? [1010, 1045] : ec === 'loisirs' ? [900, 935] : [630, 665];
      return h >= a && h < b ? { quoi: 'creche', enfant: g.id === 'enfant' } : null;
    }
    // un fidèle : une ou deux visites par jour, d'un quart d'heure à une demi-heure, à des heures tirées pour ce jour-là
    const r = hasard(j * 131 + GENS.findIndex(x => x.id === g.id) * 17 + 5);
    for (let v = 0; v < 2; v++) {
      const a = 545 + Math.floor(r() * 520), d = 14 + Math.floor(r() * 16), q = ACTIVITES[Math.floor(r() * ACTIVITES.length)], b = Math.floor(r() * 1000);
      if (v === 1 && r() < 0.5) break;
      if (h >= a && h < a + d) return { quoi: q, banc: b };
    }
    return null;
  }
  // l'arrivée (par la porte si on est dedans ; sinon, déjà à sa place), le départ (vers la porte, ou d'un coup)
  horaires(sauter = false) {
    const m = this.c.jeu.minutes, dedans = this.dedans && !sauter;
    // (par la porte, un seul à la fois : pas deux qui apparaissent l'un dans l'autre)
    let porte = dedans && this.gens.some(g => g.mode !== 'cache' && Math.hypot(g.p.pos.x - PORTE_E[0], g.p.pos.z - PORTE_E[1]) < 1.0);
    for (const g of this.gens) {
      const v = this.voulu(g, m), cle = v ? v.quoi + (v.banc ?? '') : null;
      if (cle === g.cle) continue;
      if (!v) { g.cle = cle; g.voulu = v; if (dedans && g.mode !== 'cache' && g.id !== 'organiste') { if (!g.part) this.partir(g); } else this.cacher(g); continue; }
      // (déjà là, pour autre chose : il ressort, et revient pour la suite ; à la porte, pas si le joueur s'y tient)
      if (dedans && g.mode !== 'cache' && g.id !== 'organiste') { if (!g.part) this.partir(g); continue; }
      if (dedans && g.id !== 'organiste' && g.id !== 'sacristine') { if (porte || this.pres({ x: PORTE_E[0], z: PORTE_E[1] }, 1.4)) continue; porte = true; }
      g.cle = cle; g.voulu = v;
      this.commencer(g, !dedans || g.id === 'organiste');
    }
  }
  cacher(g) { const p = g.p; this.liberer(g); g.banc = null; g.part = false; p.assis = false; p.outil = null; p.caresse = null; p.clavier = false; p.transition = null; p.regard = null; g.mode = 'cache'; g.ch = null; g.tr = null; p.m.groupe.visible = false; this.c.hud.placer(g.etq, 0, 0, 0, false); }
  montrer(g) { g.p.m.groupe.visible = this.E.interieur.visible; }
  // une place libre de sa sorte (PLACES), réservée pour g : [x, z, cap], ou null
  prendre(g, sorte) {
    this.liberer(g);
    const L = PLACES[sorte];
    for (let i = 0; i < L.length; i++) { const k = sorte + i; if (!this.res[k]) { this.res[k] = g; g.place = k; return L[i]; } }
    return null;
  }
  liberer(g) { if (g.place && this.res[g.place] === g) delete this.res[g.place]; g.place = null; }
  // un banc pour g : un rang (et un côté) où personne n'est, ni le joueur assis au bout
  prendreBanc(g, n) {
    const B = this.L.bancs.filter(b => !b.stalle), pris = b => (this.assis && this.assis.b.rang === b.rang && this.assis.b.s === b.s) || this.gens.some(o => o !== g && o.banc && o.banc.rang === b.rang && o.banc.s === b.s);
    for (let i = 0; i < B.length; i++) { const b = B[(((n + i * 7) % B.length) + B.length) % B.length]; if (!pris(b)) { g.banc = b; return b; } }
    return null;
  }
  // Marcher jusqu'à (x, z) par les allées (Allees), puis par les points de fin (l'entrée d'un banc), puis apres() ; debut :
  // des points d'abord (la sortie d'un banc), le chemin cherché depuis le dernier.
  marcher(g, x, z, apres, fin = null, debut = null) {
    const p = g.p, A = this.allees, d = debut ? debut[debut.length - 1] : [p.pos.x, p.pos.z];
    p.assis = false; p.caresse = null; p.outil = null; p.clavier = false; p.transition = null; p.regard = null;
    const ch = (A.pret && A.chemin(d[0], d[1], x, z)) || [[x, z]];
    g.ch = [...(debut || []), ...ch, ...(fin || [])]; g.n0 = debut ? debut.length : 0; g.n1 = g.n0 + ch.length;
    g.k = 0; g.apres = apres; g.mode = 'marche'; g.attente = 0; g.tRefait = 0; g.but = [x, z]; g.fin = fin;
  }
  // aller à une place de sa sorte, puis faire(P) : d'un coup si on ne regarde pas (place), sinon à pied
  rejoindre(g, sorte, faire, place) {
    const P = this.prendre(g, sorte);
    if (!P) return false;
    const ici = () => { g.p.h = P[2]; faire(P); };
    if (place) { g.p.placer(P[0], P[1], P[2]); ici(); } else this.marcher(g, P[0], P[1], ici);
    return true;
  }
  // ce que fait chacun, une fois arrivé : s'asseoir sur un banc, s'agenouiller, regarder la crèche, allumer un lumignon,
  // jouer de l'orgue, ranger (la sacristine) ; place : d'un coup, à sa place (on ne regarde pas), sinon par la porte
  commencer(g, place) {
    const p = g.p, v = g.voulu, q = v.quoi;
    this.liberer(g); g.banc = null; g.part = false; g.tr = null; p.assis = false; p.caresse = null; p.outil = null; p.regard = null; p.transition = null;
    if (q === 'orgue') { const o = this.L.orgue; p.placer(o.x, o.z, o.h); this.poser(g, o, true); p.clavier = true; p.clavierZ = 0.62; g.mode = 'orgue'; this.montrer(g); return; }
    if (q === 'sacristine') {
      if (place) this.rejoindre(g, 'autel', () => this.travail(g, 'autel'), true);
      else { const P = PLACES.sac[0]; p.placer(P[0], P[1], P[2]); this.sacristine(g); }
      this.montrer(g); return;
    }
    if (!place) { const e = g.id === 'enfant'; p.placer(PORTE_E[0] - (e ? 0.6 : 0), PORTE_E[1] + (e ? 0.65 : 0), Math.PI / 2); }
    this.montrer(g);
    const sorte = q === 'creche' ? (g.id === 'mamie' ? 'crecheM' : g.id === 'enfant' ? 'crecheE' : 'creche') : q;
    const faire = {
      cierge: () => { g.mode = 'cierge'; g.tT = 0; p.outil = { d: [-0.08, 1.02, 0.55], g: [0.14, 1.0, 0.3] }; },
      creche: () => { g.mode = 'regarde'; p.regard = { x: 156.5, y: 1.2, z: ZC + 13.6 }; },
      vierge: () => this.genou(g), joseph: () => this.genou(g),
    }[q];
    if (q !== 'banc' && this.rejoindre(g, sorte, faire, place)) return;
    // un banc (ou, toutes les places prises, un banc quand même)
    const b = this.prendreBanc(g, v.banc ?? 0);
    if (!b) { if (!this.rejoindre(g, 'creche', () => { g.mode = 'regarde'; p.regard = { x: 156.5, y: 1.2, z: ZC + 13.6 }; }, place)) g.mode = 'debout'; return; }
    if (place) { this.poser(g, b); g.mode = 'prie'; return; }
    const s = Math.sign(b.z - ZC);
    this.marcher(g, b.x + 0.5, ZC + s * 0.5, () => this.asseoirG(g, b), [[b.x + 0.5, b.z]]);
  }
  genou(g) { g.mode = 'genou'; g.p.caresse = { x: 0, y: 0.95, z: 0.26, w: 0 }; }
  // s'asseoir à une place { x, z, h, y0 } (d'un coup)
  poser(g, l, clavier = false) {
    const p = g.p, grp = p.m.groupe;
    p.assis = true; p.transition = null; p.y0 = l.y0 ?? Y0; p.siege = l.siege ?? 0.45; p.clavier = clavier;
    grp.position.set(l.x, 0, l.z); grp.rotation.y = l.h; p.h = p.hv = l.h; p.pos.set(l.x, 0, l.z); p.sync(0, 0);
  }
  // s'asseoir sur un banc (entré dans le rang : on se tourne, on s'assoit, 0,9 s) ; se lever (0,8 s, devant le banc)
  asseoirG(g, b) {
    const p = g.p;
    g.mode = 'assoit'; g.tr = { t: 0, d: 0.9, x0: p.pos.x, z0: p.pos.z, h0: p.h, b, apres: null };
    p.assis = true; p.transition = 0; p.y0 = b.y0 ?? Y0; p.siege = 0.45; p.v = 0;
  }
  leverG(g, apres) { g.mode = 'leve'; g.tr = { t: 0, d: 0.8, b: g.banc, apres }; g.p.transition = 1; }
  relever(g, apres) { g.mode = 'releve'; g.tr = { apres }; }
  // repartir par la porte : se lever d'abord (sortir du rang par l'allée), se relever d'un genou
  partir(g) {
    g.part = true; this.liberer(g);
    const fin = () => this.cacher(g), aller = debut => this.marcher(g, PORTE_E[0], PORTE_E[1], fin, null, debut);
    const b = g.banc, allee = b ? [[b.x + 0.5, ZC + Math.sign(b.z - ZC) * 0.5]] : null;
    if (g.mode === 'prie' || g.mode === 'assoit') this.leverG(g, () => aller(allee));
    else if (g.mode === 'leve') g.tr.apres = () => aller(allee);
    else if (g.mode === 'genou' || g.mode === 'releve') this.relever(g, () => aller(null));
    else if (g.mode === 'marche' && b && g.k >= g.n1) aller(allee);
    else aller(null);
  }
  // la sacristine : les fleurs de l'autel, les cierges de la Vierge, la crèche, un tour par la sacristie
  sacristine(g) {
    const r = this.rnd(), sorte = r < 0.45 ? 'autel' : r < 0.7 ? 'vierge' : r < 0.88 ? 'creche' : 'sac';
    if (!this.rejoindre(g, sorte, () => this.travail(g, sorte), false) && !this.rejoindre(g, 'autel', () => this.travail(g, 'autel'), false)) this.travail(g, 'sac');
  }
  travail(g, sorte) {
    const p = g.p;
    g.mode = 'travail'; g.tT = sorte === 'sac' ? 8 : 25 + this.rnd() * 40;
    if (sorte === 'autel') p.outil = { d: [-0.15, 1.25, 0.5], g: [0.15, 1.25, 0.5] };
    else if (sorte === 'vierge') p.outil = { d: [-0.05, 1.1, 0.45], g: [0.2, 0.95, 0.35] };
    else if (sorte === 'creche') p.regard = { x: 156.5, y: 1.0, z: ZC + 13.6 };
  }
  // (o, en (ox, oz), est-il juste devant p qui marche vers (ux, uz) ?)
  devantDe(p, ux, uz, ox, oz, loin) { const rx = ox - p.pos.x, rz = oz - p.pos.z, av = rx * ux + rz * uz; return av > 0.05 && av < loin && Math.abs(rx * uz - rz * ux) < 0.5; }
  // (o marche-t-il dans le même sens ?)
  memeSens(o, ux, uz) { const q = o.ch && o.ch[o.k]; if (!q || o.attente > 0) return false; const dx = q[0] - o.p.pos.x, dz = q[1] - o.p.pos.z, l = Math.hypot(dx, dz) || 1; return (dx * ux + dz * uz) / l > 0.5; }
  // Un pas le long de son chemin. Quelqu'un devant (le joueur, un autre arrêté ou qui vient en face) : on attend, puis on le
  // contourne (le chemin refait autour de lui, s'il n'est pas trop long ; sinon on attend qu'il passe) ; dans le même sens,
  // on le suit à son pas. Dans un rang de bancs (les points du début et de la fin), on attend seulement.
  pas(g, dt, t, J) {
    const p = g.p, q = g.ch[g.k];
    if (!q) { g.mode = 'debout'; g.ch = null; const f = g.apres; g.apres = null; if (f) f(); return; }
    const dern = g.k === g.ch.length - 1, ex = q[0] - p.pos.x, ez = q[1] - p.pos.z, dd = Math.hypot(ex, ez);
    if (dd < (dern ? 0.1 : 0.28)) { g.k++; return; }
    const ux = ex / dd, uz = ez / dd, i = this.gens.indexOf(g);
    g.tRefait -= dt;
    let o = null, suivre = 0, moi = false;
    if (!J.assis && this.devantDe(p, ux, uz, J.pos.x, J.pos.z, 0.95)) { o = { x: J.pos.x, z: J.pos.z, r: 0.72 }; moi = true; }
    else for (let k = 0; k < this.gens.length; k++) {
      const h = this.gens[k];
      if (h === g || h.mode === 'cache' || h.id === 'organiste' || h.p.assis || !this.devantDe(p, ux, uz, h.p.pos.x, h.p.pos.z, 0.85)) continue;
      if (h.mode === 'marche' && this.memeSens(h, ux, uz)) { suivre = Math.max(0.12, h.p.v); continue; }
      // (deux qui se croisent : le premier de la liste contourne, l'autre attend un peu plus)
      o = { x: h.p.pos.x, z: h.p.pos.z, r: 0.64, prio: h.mode === 'marche' && k < i };
      break;
    }
    if (o) {
      g.attente += dt;
      const dans = g.k >= g.n0 && g.k < g.n1;
      if (dans && g.tRefait <= 0 && g.attente > (o.prio ? 2.5 : 0.6) && this.allees.pret) {
        g.tRefait = 1.5;
        const reste = Math.hypot(g.ch[g.n1 - 1][0] - p.pos.x, g.ch[g.n1 - 1][1] - p.pos.z);
        const ch = this.allees.chemin(p.pos.x, p.pos.z, g.but[0], g.but[1], [o]);
        let l = 0; if (ch) { let x = p.pos.x, z = p.pos.z; for (const [a, b] of ch) { l += Math.hypot(a - x, b - z); x = a; z = b; } }
        if (ch && l < reste * 2.2 + 5) { g.ch = [...ch, ...(g.fin || [])]; g.n0 = 0; g.n1 = ch.length; g.k = 0; g.attente = 0; g.contourne = (g.contourne || 0) + 1; }
        else if (moi) g.attendJ = (g.attendJ || 0) + 1;
      }
      if (p.m.groupe.visible) p.update(dt, 0, 0, 0, false, LIBRE_, t + g.ph);
      return;
    }
    g.attente = 0;
    let v = Math.min(g.id === 'enfant' ? 1.05 : g.G.o?.age === 'aine' ? 0.8 : 1.0, (dern ? 0.3 : 0.62) + dd * 1.4);
    if (suivre) v = Math.min(v, suivre + 0.05);
    p.update(dt, ux, uz, 1, false, LIBRE_, t + g.ph, v);
  }
  // personne ne traverse personne : ceux qui sont debout s'écartent l'un de l'autre (celui qui marche bouge), et le joueur est
  // tenu hors d'eux (il ne les traverse pas)
  ecarter(J, joueur) {
    const L = this.gens.filter(g => g.mode !== 'cache' && g.id !== 'organiste' && !g.p.assis), R = 0.58;
    for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) {
      const A = L[a].p.pos, Bp = L[b].p.pos, dx = Bp.x - A.x, dz = Bp.z - A.z, d = Math.hypot(dx, dz);
      if (d >= R || d < 1e-5) continue;
      const ma = L[a].mode === 'marche', mb = L[b].mode === 'marche', e = R - d, ka = ma && mb ? 0.5 : ma ? 1 : 0, kb = ma && mb ? 0.5 : mb ? 1 : 0;
      A.x -= dx / d * e * ka; A.z -= dz / d * e * ka; Bp.x += dx / d * e * kb; Bp.z += dz / d * e * kb;
    }
    for (const g of L) { g.p.m.groupe.position.x = g.p.pos.x; g.p.m.groupe.position.z = g.p.pos.z; }
    if (!joueur) return;
    for (const g of L) {
      const P = g.p.pos, dx = J.pos.x - P.x, dz = J.pos.z - P.z, d = Math.hypot(dx, dz), Rj = J.r + 0.26;
      if (d >= Rj || d < 1e-5) continue;
      J.pos.x = P.x + dx / d * Rj; J.pos.z = P.z + dz / d * Rj; J.m.groupe.position.x = J.pos.x; J.m.groupe.position.z = J.pos.z;
    }
  }
  // une image de la vie : marcher, s'asseoir et se lever, prier, allumer, travailler ; une parole quand on passe tout près
  vivre(dt, t) {
    const c = this.c, J = c.jeu.joueur, j = J.pos, cam = c.camera.position;
    this.tBulle -= dt;
    for (const g of this.gens) {
      const p = g.p;
      if (g.mode === 'cache') continue;
      const vu = p.m.groupe.visible, dc = Math.hypot(cam.x - p.pos.x, cam.z - p.pos.z), T = g.tr;
      if (g.mode === 'marche') this.pas(g, dt, t, J);
      else if (g.mode === 'assoit') {
        T.t += dt; const u = Math.min(1, T.t / T.d), k = lisse(u * 1.3), grp = p.m.groupe, b = T.b;
        grp.position.set(T.x0 + (b.x - T.x0) * k, 0, T.z0 + (b.z - T.z0) * k); grp.rotation.set(0, T.h0 + angle(b.h - T.h0) * k, 0);
        p.transition = lisse((u - 0.2) / 0.8); p.pos.x = grp.position.x; p.pos.z = grp.position.z; p.h = p.hv = grp.rotation.y; p.sync(dt, t + g.ph);
        if (u >= 1) { this.poser(g, b); g.mode = 'prie'; g.tr = null; }
      } else if (g.mode === 'leve') {
        T.t += dt; const u = Math.min(1, T.t / T.d), b = T.b, dx = b.x + 0.5, k = lisse((u - 0.3) / 0.7), grp = p.m.groupe;
        grp.position.set(b.x + (dx - b.x) * k, 0, b.z); p.transition = 1 - lisse(u / 0.8); p.pos.x = grp.position.x; p.pos.z = b.z; p.sync(dt, t + g.ph);
        if (u >= 1) { p.assis = false; p.transition = null; p.y0 = 0; p.siege = 0; p.placer(dx, b.z, b.h); g.tr = null; g.mode = 'debout'; if (T.apres) T.apres(); }
      } else if (g.mode === 'releve') {
        if (p.caresse) p.caresse.w = Math.max(0, p.caresse.w - dt * 1.8);
        if (!p.caresse || p.caresse.w <= 0) { p.caresse = null; g.mode = 'debout'; g.tr = null; if (T.apres) T.apres(); }
        else if (vu) p.update(dt, 0, 0, 0, false, LIBRE_, t + g.ph);
      } else if (p.assis) { if (vu && dc < 60) p.sync(dt, t + g.ph); }
      else {
        if (g.mode === 'genou' && p.caresse) p.caresse.w = Math.min(1, p.caresse.w + dt * 1.5);
        if (g.mode === 'cierge') {
          g.tT += dt;
          if (g.tT > 3 && p.outil) {
            p.outil = null; const libres = this.L.lumignons.filter(i => !this.aOn.array[i]);
            if (libres.length) { this.aOn.array[libres[Math.floor(this.rnd() * libres.length)]] = 1; this.aOn.needsUpdate = true; }
            if (!this.rejoindre(g, 'vierge', () => this.genou(g), false)) g.mode = 'regarde';
            continue;
          }
        }
        if (g.mode === 'travail') { g.tT -= dt; if (g.tT <= 0) { p.outil = null; p.regard = null; this.sacristine(g); continue; } }
        if (vu && dc < 60) p.update(dt, 0, 0, 0, false, LIBRE_, t + g.ph);
      }
      // une parole, tout près (pas l'organiste, là-haut)
      if (g.id !== 'organiste' && vu) {
        g.tParle -= dt;
        const d = Math.hypot(j.x - p.pos.x, j.z - p.pos.z);
        if (d < 2.2 && g.tParle <= 0 && this.tBulle <= 0 && !c.gestes.actif) {
          g.tParle = 45; this.tBulle = 4;
          const L2 = g.id === 'sacristine' ? TXT.sacristine : g.mode === 'regarde' && g.id === 'mamie' ? [TXT.crechier] : TXT.fideles;
          c.hud.bulle(g.etq, (g.id === 'sacristine' ? 'Madeleine : ' : '') + L2[Math.floor(this.rnd() * L2.length)], 3.4);
        }
        if (g.etq.vu) c.hud.placer(g.etq, p.pos.x, (p.assis ? Y0 + 1.5 : p.pos.y + 2.0), p.pos.z, true);
      }
    }
    this.ecarter(J, !this.assis && !c.gestes.actif && !c.jeu.auVolant);
  }

  /* -- par image (main.js : avec les étiquettes) ; rend vrai si une étiquette de l'église est montrée */
  maj(dt, t) {
    const c = this.c, J = c.jeu, h = c.hud, E = this.E, L = this.L, U = UNI, m = J.minutes;
    const libre = !c.tel.ouvert && !c.gestes.actif;
    const dehors = libre && this.porteDehors, dedans = libre && this.porteDedans, cierge = libre && this.presCierge && !this.assis, banc = libre && !cierge && !dedans ? this.banc : null, lever = libre && !!this.assis;
    if (dehors) h.libeller(this.etq.entrer, this.ouverte ? TXT.etiquettes.entrer : TXT.etiquetteFerme(this.quand));
    h.placer(this.etq.entrer, L.dehors.x + 0.3, 2.7, L.dehors.z, dehors);
    h.placer(this.etq.sortir, L.seuil.x + 0.9, Y0 + 2.4, L.seuil.z, dedans);
    h.placer(this.etq.cierge, L.cierge.rack.x, Y0 + 1.5, L.cierge.rack.z, cierge);
    h.placer(this.etq.asseoir, banc ? banc.x : 0, Y0 + 1.3, banc ? banc.z : 0, !!banc);
    h.placer(this.etq.lever, J.joueur.pos.x, Y0 + 1.9, J.joueur.pos.z, lever);
    if (this.ligneFerme && h.ligne !== this.ligneFerme && !h.file.includes(this.ligneFerme)) this.ligneFerme = null;
    // l'horloge de la tour, à l'heure du jeu
    const mn = Math.floor(m);
    if (mn !== this.mAig) { this.mAig = mn; const hm = heureDe(mn); E.aiguilles[0].rotation.x = -(hm % 720) / 720 * Math.PI * 2; E.aiguilles[1].rotation.x = -(hm % 60) / 60 * Math.PI * 2; for (const a of E.aiguilles) a.updateMatrix(); }
    // la façade éclairée, de la tombée de la nuit à 23 h 30
    { const n = U.uNuit.value, hh = heureDe(m), k = n > 0.03 && (hh > 900 || hh < 60) && hh < 1410 ? lisse(n) : 0; E.facade.visible = k > 0.01 && !J.dedans; E.facade.material.opacity = 0.55 * k; }
    // les lumignons rallumés chaque matin (ceux de la veille ont brûlé)
    { const jr = jourDe(m); if (jr !== this.jourL) { this.jourL = jr; this.L.lumignons.forEach((i, k) => { this.aOn.array[i] = R_LUMIGNONS[(k + jr * 5) % 24]; }); this.aOn.needsUpdate = true; this.avent(jr); } }
    const vu = J.dedans === 'eglise' || Math.abs(E.porte.rotation.y) > 0.01;
    if (vu !== this.vu || (vu && (this.tV = (this.tV || 0) + dt) > 0.5)) { this.vu = vu; this.tV = 0; this.voir(); }
    // ceux qui y viennent : leurs heures
    const ego = J.auVolant ? J.tr.pos : J.joueur.pos, dE = Math.hypot(ego.x - 140, ego.z - ZC); // (l'orgue s'entend dehors à moins de 45 m)
    // (créés en approchant de la porte, à pied ou non, à moins de 45 m ; pas depuis un autre intérieur : chez Solumatic, à 60 m,
    // ils changeaient la scène retirée)
    if (this.n < GENS.length && (!J.dedans || this.dedans) && Math.hypot(ego.x - L.dehors.x, ego.z - L.dehors.z) < 45) this.creer(false);
    else if (!this.allees.pret && (!J.dedans || this.dedans) && Math.hypot(ego.x - L.dehors.x, ego.z - L.dehors.z) < 45) this.allees.construire(2500); // (puis les allées, par morceaux)
    if ((this.tH -= dt) <= 0) { this.tH = 0.5; this.horaires(); }
    this.orgue = this.gens.some(g => g.id === 'organiste' && g.mode === 'orgue');
    if (this.dedans) {
      // le jour par les vitraux, les flammes à la taille de l'écran ; la vie
      const jour = 1 - lisse(Math.min(1, U.uNuit.value * 1.4));
      E.U.uJour.value = jour; const kE = c.renderer ? c.renderer.domElement.height / (2 * Math.tan(c.camera.fov * Math.PI / 360)) : 400;
      E.flammes.material.uniforms.uEchelle.value = kE; E.poussiere.material.uniforms.uEchelle.value = kE;
      E.rais.visible = E.poussiere.visible = jour > 0.05 && !this.sans.rais; E.flaques.visible = jour > 0.05 && !this.sans.flaques; E.verre.visible = !this.sans.verre; // (sans : essais)
      this.vivre(dt, t);
      // la fermeture : la sacristine raccompagne (une fois, pas pendant un geste)
      if (!this.ouverte && !c.gestes.actif && !this.ferme) { this.ferme = true; if (this.assis) { this.assis = null; const j = J.joueur; j.assis = false; j.transition = null; j.y0 = 0; } c.hud.dire(TXT.fermeture); J.joueur.placer(L.dedans.x + 0.6, L.dedans.z, -Math.PI / 2); this.passer(false); }
    } else this.ferme = false;
    // l'orgue : dedans, plein ; dehors, tout près, à travers les murs
    c.son.eglise(this.dedans, this.orgue, this.dedans ? 1 : Math.max(0, 1 - dE / 45) * (J.auVolant ? 0.3 : 1));
    return dehors || dedans || cierge || !!banc || lever;
  }
  // la couronne de l'Avent : une bougie de plus chaque dimanche (le 29 novembre, les 6, 13 et 20 décembre 2026)
  avent(j) {
    const n = j < 5 ? 2 : j < 12 ? 3 : 4;
    this.L.avent.forEach((i, k) => { this.aOn.array[i] = k < n ? 1 : 0; });
    this.aOn.needsUpdate = true;
  }
  // la caméra sous les voûtes (camera.js : nef)
  camera(dt) {
    const c = this.c, j = c.jeu.joueur, T = this.L.tribune;
    const sous = (x, z) => x > T.x0 && x < T.x1 && Math.abs(z - ZC) < T.v + 0.3 ? T.y : 99;
    const d = c.cam.nef(dt, j.pos.x, j.pos.z, Y0, j.h, j.v, this.L.murs, sous, this.assis ? 1 : 0);
    const voir = d > 0.5 || c.gestes.actif;
    if (j.m.groupe.visible !== voir) j.m.groupe.visible = voir;
  }
  // les taches de contact de ceux qui sont debout, dedans (main.js : majTaches)
  taches(T) { for (const g of this.gens) if (g.mode !== 'cache' && !g.p.assis && g.p.m.groupe.visible) T.poser(g.p.pos.x, g.p.pos.z, 0.4, 0.4, 0, g.p.pos.y); }
  // (essais) où en est chacun
  etats() { return this.gens.map(g => ({ id: g.id, mode: g.mode, quoi: g.voulu && g.voulu.quoi, x: +g.p.pos.x.toFixed(2), z: +g.p.pos.z.toFixed(2), visible: g.p.m.groupe.visible, assis: g.p.assis, place: g.place, banc: g.banc ? g.banc.rang + ':' + g.banc.s : null, entree: g.mode === 'marche' && (g.k < g.n0 || g.k >= g.n1), contourne: g.contourne || 0, attendJ: g.attendJ || 0 })); }
}
Eglise.PLACES = PLACES; // (essais)
// l'école ce jour-là (outils.js : sorteEcole), pour la grand-mère et son petit-fils
const sorteEcoleJ = m => { const j = jourDe(m), s = jourSemaine(j); return s === 0 || s === 6 ? 'ferme' : s === 3 ? 'loisirs' : 'ecole'; };
