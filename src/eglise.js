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
// les absidioles : trois pans d'un octogone autour de (XCH, ZC ± 7,5), axe des murs à 2,4 m
const ABS = [-1, 1].map(s => { const cz = ZC + s * 7.5, P = [-67.5, -22.5, 22.5, 67.5].map(d => { const a = d * Math.PI / 180; return [XCH + 2.4 * Math.cos(a), cz + 2.4 * Math.sin(a)]; }); return { s, cz, P }; });
const PANS_ABS = ABS.flatMap(A => [0, 1, 2].map(k => {
  const a = A.P[k], b = A.P[k + 1], ux = b[0] - a[0], uz = b[1] - a[1], L = Math.hypot(ux, uz), am = (-45 + 45 * k) * Math.PI / 180, nx = Math.cos(am), nz = Math.sin(am), e = 0.35 * Math.tan(22.5 * Math.PI / 180);
  return { F: face([a[0] + nx * 0.35 - ux / L * e, 0, a[1] + nz * 0.35 - uz / L * e], [ux / L, 0, uz / L], [nx, 0, nz]), L: L + 2 * e, s: A.s };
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
PANS_ABS.forEach(P => baie(P.F, 0.7, 0.25, { c: P.L / 2, a: 0.36, ys: 3.4, yk: 7.6, R: 1.5 }, 'grisA'));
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
  const at = new Atelier(), X = [], D = [], DG = [];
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
      ruban(at, F, P2, 0, 0.12, 0, 0.11, TU, undefined, [t.c, t.yk]);
    } else {
      const P = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2; P.push([t.c + Math.cos(a) * (t.a + 0.2), t.yk + Math.sin(a) * (t.a + 0.2)]); }
      ruban(at, F, P, 0, 0.18, 0, 0.12, TU, undefined, [t.c, t.yk]);
    }
    const G = contour(t, 0).map(([u, y]) => fp(F, u, y, -b.vit));
    polygone(at, G, VIT, undefined, fv(F, 0, 0, 1));
    remplage(at, b, -b.vit + 0.09, -b.vit - 0.05, TU);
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
      for (let k = 0; k < 3; k++) {
        const a0 = (-67.5 + 45 * k) * Math.PI / 180, a1 = (-22.5 + 45 * k) * Math.PI / 180, q = r / Math.cos(22.5 * Math.PI / 180);
        const P0 = [XCH + Math.cos(a0) * q, yE, A.cz + Math.sin(a0) * q], P1 = [XCH + Math.cos(a1) * q, yE, A.cz + Math.sin(a1) * q];
        at.tri(P0, P1, [XCH, yE + 2.4, A.cz], ARD, undefined, [Math.cos((a0 + a1) / 2), 0.8, Math.sin((a0 + a1) / 2)]);
      }
      at.tri([XCH, yE, A.cz - A.s * 0 - 3.2], [XCH, yE, A.cz + 3.2], [XCH, yE + 2.4, A.cz], ARD, undefined, [-1, 0, 0]);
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
  for (const A of ABS) X.push(B(1.2, BAS + 0.3, 0.9, GR, XCH - 0.1, (BAS + 0.3) / 2, A.cz + A.s * 2.75)); // (le mur qui relie l'absidiole au bas-côté)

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
  return { X, D, DG };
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
  // le panneau des horaires : deux poteaux de chêne, un petit toit d'ardoise, la feuille sous verre (K.atlas)
  {
    const x = 113.9, z = ZC - 6.3;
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

/* ------------------------------------------------------------------ dedans (provisoire) */
function dedans(K) {
  return { interieur: null, lieux: {} };
}

/* ------------------------------------------------------------------ la construction
   K : ce que monde.js prête (comme à quartier.js et tunnel.js) : bati, proches, contact, atlas, plan, col, plusTard,
   interieurs, scene, dallesDe, sansHerbe. Rend les maillages du dedans, la porte, les aiguilles de l'horloge, les lieux. */
export function construireEglise(K) {
  const { bati, contact, plan, col, plusTard, scene, sansHerbe } = K;
  const E = dehors(K), Pv = parvis(K);
  bati.push(...E.X, ...Pv.X);
  bati.push(...fin([...E.D, ...Pv.D], 0.14), ...fin(E.DG, 0.3));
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
    }
    // le chevet et ses contreforts, les absidioles (des boîtes tournées), la sacristie
    PANS.forEach(P => { const c = fp(P.F, P.L / 2, 0, -0.45); O(c[0], c[2], P.L, 0.9, Math.atan2(-P.F.U[2], P.F.U[0])); });
    for (let k = 1; k <= 4; k++) { const a = (-90 + 36 * k) * Math.PI / 180; O(XCH + Math.cos(a) * (RA + 1.2), ZC + Math.sin(a) * (RA + 1.2), 0.9, 1.6, Math.atan2(-Math.cos(a), Math.sin(a)) + Math.PI / 2); }
    PANS_ABS.forEach(P => { const c = fp(P.F, P.L / 2, 0, -0.35); O(c[0], c[2], P.L, 0.7, Math.atan2(-P.F.U[2], P.F.U[0])); });
    for (const A of ABS) L(XCH - 0.7, A.cz + A.s * 2.3, XCH + 0.5, A.cz + A.s * 3.2);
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

  const D = dedans(K);
  return {
    porte: vantail, aiguilles: aig, ...D,
    get colPorte() { return colPorte; },
    lieux: {
      // devant la porte (sur le palier des marches), le seuil, dedans ; le cap pour entrer (vers l'est) ; le vantail
      dehors: { x: TXP - 0.5, z: ZC + 0.78 }, seuil: { x: TX0 + TEP - 0.1, z: ZC + 0.78 }, dedans: { x: TX0 + TEP + 1.4, z: ZC + 0.78 }, cap: Math.PI / 2,
      battant: { obj: vantail, a: -1.4 }, zc: ZC, y0: Y0, ...D.lieux,
    },
  };
}
