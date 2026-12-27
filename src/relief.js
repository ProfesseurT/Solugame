// Le relief : plat dans la zone de jeu, collines autour, vallée pour la départementale ; au nord-ouest, la colline du
// château (collines adoucies, plateau aplani au sommet) et la route qui y monte depuis la départementale, taillée dans
// la pente (déblais et remblais, talus). Ce relief retouché est porté par une grille fine (2,6 m), alignée sur le grand
// terrain (15,5 m) : le terrain dessiné (monde.js) et le sol où l'on marche et roule (sol) sont les mêmes triangles,
// ici comme ailleurs.
import { lisse, bruit, mix } from './outils.js';

// Le relief naturel des collines (inchangé depuis le début : le monde lointain garde sa forme)
export function naturelle(x, z) {
  const r = Math.hypot(x, z);
  if (r < 192) return 0;
  const k = lisse((r - 192) / 150);
  const h = k * (14 + 34 * bruit(x * 0.007 + 3, z * 0.007 - 2) + 7 * bruit(x * 0.03, z * 0.03));
  return h * lisse((Math.abs(z - 10) - 9) / 50);
}
// Autour du château, les collines sont adoucies d'un tiers (sinon aucune route ne monte à moins de 15 %)
function adoucir(x, z) {
  const dx = Math.max(-320 - x, 0, x + 165), dz = Math.max(-345 - z, 0, z + 125);
  return 1 - 0.32 * (1 - lisse(Math.hypot(dx, dz) / 45));
}

/* ---------------------------------------------------------------- le château, la route
   Le château au sommet (centre x, z ; plateau aplani à y, sur un rayon plateau) ; la route du tour (rayon tour) ; la
   route du château, de la départementale au tour (points de passage, lissés). DEMI : demi-largeur de la chaussée ;
   VERGE : demi-largeur aplanie (chaussée et bas-côtés), assez large pour qu'aucun triangle de la grille fine qui touche
   la chaussée ne monte sur le talus. */
export const CHATEAU = { x: -280, z: -285, y: 31, tour: 32, plateau: 50 };
export const DEMI = 3, VERGE = 6.8, PENTE = 0.11;
const PASSAGES = [[-176, 6.5], [-176, -70], [-172, -120], [-160, -170], [-142, -220], [-132, -265], [-140, -305], [-175, -333], [-225, -345], [-265, -338], [CHATEAU.x, CHATEAU.z - CHATEAU.tour]];

// Catmull-Rom par les points de passage, rééchantillonné tous les mètres
const cr = (p0, p1, p2, p3, t, t2, t3) => 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (3 * p1 - p0 - 3 * p2 + p3) * t3);
function echantillonner(P) {
  const pts = [], Q = [P[0], ...P, P[P.length - 1]];
  for (let i = 1; i < Q.length - 2; i++) {
    const a = Q[i - 1], b = Q[i], c = Q[i + 1], d = Q[i + 2], n = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) * 2);
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      pts.push([cr(a[0], b[0], c[0], d[0], t, t2, t3), cr(a[1], b[1], c[1], d[1], t, t2, t3)]);
    }
  }
  pts.push(P[P.length - 1]);
  const out = [pts[0]];
  let reste = 1;
  for (let i = 1; i < pts.length; i++) {
    let [ax, az] = pts[i - 1];
    const [bx, bz] = pts[i];
    let d = Math.hypot(bx - ax, bz - az);
    while (d >= reste) { const t = reste / d; ax += (bx - ax) * t; az += (bz - az) * t; out.push([ax, az]); d -= reste; reste = 1; }
    reste -= d;
  }
  return out;
}

/* ---------------------------------------------------------------- la zone d'activités
   À l'est du bourg, de part et d'autre de la départementale (Teddy, 25/11/2026 : « plutôt dans une zone industrielle, une
   petite avec 2 ou 3 boîtes, à l'extérieur du village ») : l'imprimerie Saint-Vincent, le bureau de Solumatic, une
   tonnellerie (monde.js : zoneActivites) ; au nord de la route, la rue de la zone monte jusqu'à Solumatic, au fond, et
   son site clos (Teddy, 27/11/2026 : « une route qui fait le tour du bureau, des arbres de l'autre côté de la route et une
   clôture » ; la clôture jusqu'à z = -106). Ses bâtiments sont posés à y = 0 : le terrain y est à plat, raccordé aux
   collines sur 30 m (au nord-est, un talus). Le rectangle à plat déborde d'une maille du grand terrain (15,5 m) autour de
   ce qui est bâti : les mailles qui le touchent ont leurs quatre sommets à zéro (au nord, la rangée de sommets z = -123,6
   est dans le rectangle ; à l'ouest, celle de x = 185,45 est à plat à un millième près). */
export const ZA = { x0: 186, x1: 258, z0: -124, z1: 62, bati: { x0: 186, x1: 250, z0: -110, z1: 49 } };
const plat = (x, z) => { const dx = Math.max(ZA.x0 - x, 0, x - ZA.x1), dz = Math.max(ZA.z0 - z, 0, z - ZA.z1); return 1 - lisse(Math.hypot(dx, dz) / 30); };
// un point (à m mètres près) de ce qui est bâti dans la zone : ni arbre des collines, ni balle de foin, ni herbe haute
export const dansZA = (x, z, m = 0) => x > ZA.bati.x0 - m && x < ZA.bati.x1 + m && z > ZA.bati.z0 - m && z < ZA.bati.z1 + m;

/* ---------------------------------------------------------------- les faubourgs (faubourgs.js)
   (Teddy, 26/12/2026 : « tu vas ajouter un ou deux autres quartiers de maison à des endroits où y'a rien ») La Croix-Verte,
   au sud-ouest, derrière les vignes de l'ouest : le pied des collines y est mis à plat (comme la zone d'activités : ses
   maisons sont à y = 0), raccordé aux collines sur 30 m ; de même la bande de sa rue, à l'ouest des vignes (acces). Les
   deux rectangles débordent d'un rien les sommets du grand terrain (15,5 m) : les mailles bâties ont leurs quatre sommets
   à zéro. aFaubourg : ni arbre des collines ni balle de foin (à part de reserve, comme aHameau : le tirage du monde ne
   bouge pas). SOLS_F : la nature du sol de leurs chaussées, cours et places (faubourgs.js les y range : x0, z0, x1, z1,
   nature). */
export const FAUBOURG = { x0: -171, x1: -76, z0: 107, z1: 186.5, acces: { x0: -187, x1: -153, z0: 30, z1: 108 } };
const horsRect = (R, x, z) => Math.hypot(Math.max(R.x0 - x, 0, x - R.x1), Math.max(R.z0 - z, 0, z - R.z1));
const platF = (x, z) => 1 - lisse(Math.min(horsRect(FAUBOURG, x, z), horsRect(FAUBOURG.acces, x, z)) / 30);
export const aFaubourg = (x, z, m = 0) => horsRect(FAUBOURG, x, z) < m + 4 || horsRect(FAUBOURG.acces, x, z) < m + 4;
export const SOLS_F = [];
// (27/12/2026) le clos du Clos du Bourg (clos.js) : le pied de la colline de l'est y montait de 60 cm, à son coin ; de même à plat
const CLOS_B = { x0: 112, x1: 187, z0: 56, z1: 109 };
// (27/12/2026) le Midi (midi.js) : ses chaussées, ses trottoirs, ses cours ; le dernier rangé l'emporte
export const SOLS_M = [];
// (28/12/2026) le faubourg de la Croix (croix.js) : son trottoir, ses cours, ses sentes ; de même
export const SOLS_X = [];
// (28/12/2026) l'îlot des Vendangeurs (ilot.js) : de même
export const SOLS_I = [];

/* (27/12/2026) La rocade est (services.js) : le pied de la colline du sud-est, sous la courbe de la rocade et le centre de
   secours, mis à plat, raccordé sur 30 m. Trois rectangles sur les sommets du grand terrain (tous les 15,45 m) : les mailles
   bâties ont leurs quatre sommets à zéro. aRocade : ni arbre des collines ni balle de foin, de l'herbe. */
export const ROCADE = [{ x0: 170, x1: 216.6, z0: 61, z1: 92.9 }, { x0: 123.5, x1: 185.6, z0: 92, z1: 123.8 }, { x0: 123.5, x1: 170.1, z0: 123, z1: 139.2 }];
const horsRocade = (x, z) => Math.min(horsRect(ROCADE[0], x, z), horsRect(ROCADE[1], x, z), horsRect(ROCADE[2], x, z));
const platR = (x, z) => 1 - lisse(horsRocade(x, z) / 30);
export const aRocade = (x, z, m = 0) => horsRocade(x, z) < m + 3;
// (27/12/2026) la Garenne (nord.js) : au nord-est du Clos des Varennes, le pied des collines mis à plat, de même (deux
// rectangles, leurs bords sur les sommets du grand terrain), raccordé aux collines sur 36 m ; aNord : ni arbre des collines ni
// balle de foin, de l'herbe ; SOLS_N : la nature du sol des Hauts du Bourg et de la Garenne ([x, z, x, z...] un polygone
// convexe, nature)
export const GARENNE_N = [{ x0: 60, x1: 139.3, z0: -185.7, z1: -128 }, { x0: 122, x1: 154.8, z0: -170.2, z1: -138.9 }];
const horsNord = (x, z) => Math.min(horsRect(GARENNE_N[0], x, z), horsRect(GARENNE_N[1], x, z));
export const aNord = (x, z, m = 0) => horsNord(x, z) < m + 3;
export const SOLS_N = [];
function chausseeN(x, z) {
  for (let i = SOLS_N.length - 1; i >= 0; i--) {
    const P = SOLS_N[i][0]; let s = 0, k = 0;
    for (; k < P.length; k += 2) { const j = (k + 2) % P.length, c = (P[j] - P[k]) * (z - P[k + 1]) - (P[j + 1] - P[k + 1]) * (x - P[k]); if (c !== 0) { if (s === 0) s = Math.sign(c); else if (s * c < 0) break; } }
    if (k >= P.length) return SOLS_N[i][1];
  }
  return null;
}

/* (27/12/2026) Les Coteaux, à l'entrée est de la commune, au sud de la départementale, en face de la route de la Garenne
   (monde.js : Solumatic y a déménagé, loin du chevet de l'église ; son site clos, sa voie d'accès, le carrefour) : le pied du
   coteau du sud-est mis à plat (les bâtiments sont à y = 0), sur les sommets du grand terrain (tous les 15,45 m : les
   mailles bâties ont leurs quatre sommets à zéro). Le coteau est haut (30 m) : il se raccorde sur 46 m, trois mailles, en
   un talus de la pente du versant d'origine (30 degrés). aCoteaux : ni arbre des collines ni balle de foin, de l'herbe
   (à part de reserve : le tirage du monde ne bouge pas). SOLS_Z : la nature du sol des chaussées du site, de sa voie
   d'accès et des allées du jardin du Presbytère (monde.js les y range : x0, z0, x1, z1, nature ; chausseeZ). */
export const COTEAUX = { x0: 231, x1: 324.7, z0: 10, z1: 77.4 };
export const aCoteaux = (x, z, m = 0) => horsRect(COTEAUX, x, z) < m + 3;
export const SOLS_Z = [];
function chausseeZ(x, z) {
  for (let i = SOLS_Z.length - 1; i >= 0; i--) { const c = SOLS_Z[i]; if (x > c[0] && x < c[2] && z > c[1] && z < c[3]) return c[4]; }
  return null;
}

// Le relief avant la route : collines adoucies, plateau du château aplani (talus d'autant plus large que l'écart est grand),
// la zone d'activités à plat
export function avantRoute(x, z) {
  let h = naturelle(x, z) * adoucir(x, z);
  if (x > ZA.x0 - 40) h *= 1 - plat(x, z);
  if (x > 90 && z > 30) h *= 1 - platR(x, z); // (la rocade est : services.js)
  if (x > 180 && z > 6) h *= lisse(horsRect(COTEAUX, x, z) / 46); // (les Coteaux : Solumatic, monde.js)
  if (x > 82 && z > 26 && z < 139) h *= lisse(horsRect(CLOS_B, x, z) / 30); // (clos.js)
  if (x < -40 && z > -5) h *= 1 - platF(x, z); // (la Croix-Verte et sa rue : faubourgs.js)
  if (x > 20 && x < 195 && z < -90 && z > -225) h *= lisse(horsNord(x, z) / 36); // (la Garenne : nord.js)
  const C = CHATEAU, d = Math.hypot(x - C.x, z - C.z);
  if (d < C.plateau + 40) { const W = Math.min(30, 10 + 1.2 * Math.abs(h - C.y)); h = mix(C.y, h, lisse((d - C.plateau) / W)); }
  return h;
}

// La route : x, z, y (hauteur de la chaussée) de chaque mètre ; profil : le relief lissé, la pente bornée, à plat dans
// la zone de jeu, au niveau du plateau en arrivant
const S = echantillonner(PASSAGES), N = S.length;
export const ROUTE = { x: new Float32Array(N), z: new Float32Array(N), y: new Float32Array(N), n: N };
{
  const R = ROUTE, hn = new Float64Array(N), C = CHATEAU;
  for (let i = 0; i < N; i++) { R.x[i] = S[i][0]; R.z[i] = S[i][1]; hn[i] = avantRoute(S[i][0], S[i][1]); }
  // hauteurs imposées : à plat dans la zone de jeu, le plateau en arrivant (NaN : libre)
  const fixe = new Float64Array(N);
  for (let i = 0; i < N; i++) fixe[i] = Math.hypot(R.x[i], R.z[i]) < 188 ? 0 : Math.hypot(R.x[i] - C.x, R.z[i] - C.z) < C.plateau - 4 ? C.y : NaN;
  const fixer = y => { for (let i = 0; i < N; i++) if (fixe[i] === fixe[i]) y[i] = fixe[i]; };
  const lisser = (y, k) => { const o = new Float64Array(N); for (let i = 0; i < N; i++) { let s = 0, c = 0; for (let j = Math.max(0, i - k); j <= Math.min(N - 1, i + k); j++) { s += y[j]; c++; } o[i] = s / c; } return o; };
  const borner = (y, n) => {
    for (let passe = 0, bouge = 1; passe < n && bouge > 1e-5; passe++) {
      bouge = 0;
      for (let i = 0; i < N; i++) if (fixe[i] === fixe[i]) { bouge = Math.max(bouge, Math.abs(y[i] - fixe[i])); y[i] = fixe[i]; }
      for (let i = 1; i < N; i++) { if (fixe[i] === fixe[i]) continue; const v = Math.min(Math.max(y[i], y[i - 1] - PENTE), y[i - 1] + PENTE); bouge = Math.max(bouge, Math.abs(v - y[i])); y[i] = v; }
      for (let i = N - 2; i >= 0; i--) { if (fixe[i] === fixe[i]) continue; const v = Math.min(Math.max(y[i], y[i + 1] - PENTE), y[i + 1] + PENTE); bouge = Math.max(bouge, Math.abs(v - y[i])); y[i] = v; }
    }
  };
  let y = lisser(hn, 20);
  borner(y, 300);
  // raccords en douceur (courbes en long), et de nouveau la pente bornée jusqu'au plateau
  for (let k = 0; k < 3; k++) { y = lisser(y, 8); fixer(y); }
  borner(y, 60); fixer(y);
  for (let i = 0; i < N; i++) R.y[i] = y[i];
}

// Le point de la route le plus proche (à moins de portee m) : rend sa distance (ou Infinity), son indice et sa hauteur
// dans PROCHE. Les échantillons sont rangés dans une grille de 12 m.
const CASE = 12, CASES = new Map();
for (let i = 0; i < N; i++) {
  const k = Math.floor(ROUTE.x[i] / CASE) * 4096 + Math.floor(ROUTE.z[i] / CASE);
  let l = CASES.get(k); if (!l) CASES.set(k, l = []); l.push(i);
}
export const PROCHE = { d: Infinity, i: 0, y: 0 };
export function procheRoute(x, z, portee) {
  const P = PROCHE, n = Math.ceil(portee / CASE), cx = Math.floor(x / CASE), cz = Math.floor(z / CASE);
  let d2 = portee * portee, best = -1;
  for (let a = cx - n; a <= cx + n; a++) for (let b = cz - n; b <= cz + n; b++) {
    const l = CASES.get(a * 4096 + b);
    if (!l) continue;
    for (const i of l) { const dx = ROUTE.x[i] - x, dz = ROUTE.z[i] - z, e = dx * dx + dz * dz; if (e < d2) { d2 = e; best = i; } }
  }
  P.i = best; P.d = best < 0 ? Infinity : Math.sqrt(d2); P.y = best < 0 ? 0 : ROUTE.y[best];
  return P;
}

// Le relief retouché, en un point : la route posée sur le relief, ses talus (d : distance à l'axe, y : hauteur de la
// chaussée au plus près)
const PORTEE = VERGE + 26;
const talus = (h, d, y) => d < PORTEE ? mix(y, h, lisse((d - VERGE) / Math.min(24, 4 + 1.4 * Math.abs(h - y)))) : h;
export function forme(x, z) {
  const h = avantRoute(x, z);
  if (x > -90 || x < -300 || z < -380 || (z > -70 && (x > -140 || x < -212))) return formeC(h, x, z); // loin de la route (la coopérative, plus bas)
  const q = procheRoute(x, z, PORTEE);
  return formeC(talus(h, q.d, q.y), x, z, q.d);
}

/* ---------------------------------------------------------------- la coopérative
   (Teddy, 09/12/2026 : « tu vas créer une ferme derrière la zone d'habitation bien plus loin qui va gérer justement toutes
   ces parcelles. tu vas faire attention aux détails. » ; « coopérative, grande avec des cuves, et du matériel, qui fait
   aussi office de CUMA/ETA ») La cave coopérative du pays (cooperative.js : le décor et ce qui vit), au nord des Varennes,
   au fond du vallon qui sépare la grande colline du nord de celle de l'est : un plateau taillé dans la pente (COOP : à plat
   à y, ses talus d'autant plus larges que l'écart est grand, déblais au nord-ouest et à l'est, un peu de remblai au sud),
   et sa route (ROUTE_C : un point par mètre), qui s'embranche sur la route du château (au point JC de ROUTE, à angle
   droit, vers l'est) et suit à flanc de coteau la courbe de niveau des 15 à 20 m, au-dessus du quartier, jusqu'au portail
   (profil : le relief lissé, 8,5 % au plus ; déblai côté colline, remblai côté vallée). Une impasse : elle ne raccourcit
   aucun itinéraire. Le tout est porté par la grille fine du nord (NORD, plus bas) ; ses 40 premiers mètres sont dans celle
   du château (ZONE). Les vignes des adhérents (VIGNES_C : x0, z0, x1, z1, cépage ; rangs le long de z, dans le sens de
   la pente), sur les coteaux autour : ni arbre des collines ni balle de foin (reserve). */
export const COOP = { x0: 104, x1: 188, z0: -346, z1: -266, y: 20, portail: { x: 104, z: -278 } };
export const VIGNES_C = [[-78, -238, -30, -218, 'chenin'], [-20, -238, 38, -218, 'cabernet'], [50, -244, 90, -219, 'chenin'],
  [32, -300, 78, -277, 'cabernet'], [118, -384, 176, -360, 'chenin'], [200, -330, 228, -286, 'cabernet']];
export const JC = 270;
const PENTE_C = 0.085;
const SC = (() => {
  const a = JC - 2, b = JC + 2, l = Math.hypot(ROUTE.x[b] - ROUTE.x[a], ROUTE.z[b] - ROUTE.z[a]), tx = (ROUTE.x[b] - ROUTE.x[a]) / l, tz = (ROUTE.z[b] - ROUTE.z[a]) / l;
  const J = [ROUTE.x[JC], ROUTE.z[JC]], E = [-tz, tx]; // (vers l'est, à angle droit de la route du château)
  return echantillonner([J, [J[0] + E[0] * 12, J[1] + E[1] * 12], [-100, -257.5], [-65, -259.5], [-30, -260.5], [5, -261], [40, -261], [68, -263], [88, -270], [100, -277], [COOP.portail.x + 4, COOP.portail.z]]);
})(), NC = SC.length;
export const ROUTE_C = { x: new Float32Array(NC), z: new Float32Array(NC), y: new Float32Array(NC), n: NC };
{
  // comme celui de la route du château : le relief lissé, la pente bornée ; au départ, la hauteur de la route du château
  // (ses 7 premiers mètres sont sur sa chaussée et son bas-côté) ; en arrivant, celle du plateau (les 6 derniers mètres
  // avant le portail et au-delà)
  const R = ROUTE_C, hn = new Float64Array(NC), fixe = new Float64Array(NC);
  for (let i = 0; i < NC; i++) { R.x[i] = SC[i][0]; R.z[i] = SC[i][1]; hn[i] = avantRoute(SC[i][0], SC[i][1]); fixe[i] = i < 7 ? ROUTE.y[JC] : SC[i][0] > COOP.portail.x - 6 ? COOP.y : NaN; }
  const fixer = y => { for (let i = 0; i < NC; i++) if (fixe[i] === fixe[i]) y[i] = fixe[i]; };
  const lisser = (y, k) => { const o = new Float64Array(NC); for (let i = 0; i < NC; i++) { let s = 0, c = 0; for (let j = Math.max(0, i - k); j <= Math.min(NC - 1, i + k); j++) { s += y[j]; c++; } o[i] = s / c; } return o; };
  const borner = (y, n) => {
    for (let passe = 0, bouge = 1; passe < n && bouge > 1e-5; passe++) {
      bouge = 0; fixer(y);
      for (let i = 1; i < NC; i++) { if (fixe[i] === fixe[i]) continue; const v = Math.min(Math.max(y[i], y[i - 1] - PENTE_C), y[i - 1] + PENTE_C); bouge = Math.max(bouge, Math.abs(v - y[i])); y[i] = v; }
      for (let i = NC - 2; i >= 0; i--) { if (fixe[i] === fixe[i]) continue; const v = Math.min(Math.max(y[i], y[i + 1] - PENTE_C), y[i + 1] + PENTE_C); bouge = Math.max(bouge, Math.abs(v - y[i])); y[i] = v; }
    }
  };
  let y = lisser(hn, 20); fixer(y);
  borner(y, 300);
  for (let k = 0; k < 3; k++) { y = lisser(y, 8); fixer(y); }
  borner(y, 60); fixer(y);
  for (let i = 0; i < NC; i++) R.y[i] = y[i];
}
const CASES_C = new Map();
for (let i = 0; i < NC; i++) {
  const k = Math.floor(ROUTE_C.x[i] / CASE) * 4096 + Math.floor(ROUTE_C.z[i] / CASE);
  let l = CASES_C.get(k); if (!l) CASES_C.set(k, l = []); l.push(i);
}
// le point de la route de la coopérative le plus proche (à moins de portee m) : comme procheRoute
export const PROCHE_C = { d: Infinity, i: 0, y: 0 };
export function procheCoop(x, z, portee) {
  const P = PROCHE_C, n = Math.ceil(portee / CASE), cx = Math.floor(x / CASE), cz = Math.floor(z / CASE);
  let d2 = portee * portee, best = -1;
  for (let a = cx - n; a <= cx + n; a++) for (let b = cz - n; b <= cz + n; b++) {
    const l = CASES_C.get(a * 4096 + b);
    if (!l) continue;
    for (const i of l) { const dx = ROUTE_C.x[i] - x, dz = ROUTE_C.z[i] - z, e = dx * dx + dz * dz; if (e < d2) { d2 = e; best = i; } }
  }
  P.i = best; P.d = best < 0 ? Infinity : Math.sqrt(d2); P.y = best < 0 ? 0 : ROUTE_C.y[best];
  return P;
}
// ce que touche la coopérative (son plateau et ses talus, sa route et ses talus), pour ne rien calculer ailleurs
const BOITE_C = { x0: Math.min(...ROUTE_C.x) - PORTEE, x1: COOP.x1 + 30, z0: COOP.z0 - 30, z1: Math.max(...ROUTE_C.z) + PORTEE };
const NJ = (() => { const a = JC - 2, b = JC + 2, l = Math.hypot(ROUTE.x[b] - ROUTE.x[a], ROUTE.z[b] - ROUTE.z[a]); return [-(ROUTE.z[b] - ROUTE.z[a]) / l, (ROUTE.x[b] - ROUTE.x[a]) / l]; })();
/* ---------------------------------------------------------------- les hameaux (hameaux.js)
   (Teddy, 23/12/2026 : « ajoute des quartiers en haut avant la CUMA, fais en sorte que ça soit jolie et intégré »)
   COTEAU : le hameau des Caves-Blanches, au pied du coteau, le long de la route de la coopérative, côté colline. Une terrasse
   taillée dans la pente, à la hauteur de la chaussée (elle monte avec elle), de l'axe de la route jusqu'à zc ; à ses deux
   bouts (fuite), un pan coupé jusqu'au bas-côté. Derrière, le terrain garde sa hauteur : le front de taille, une
   falaise de tuffeau de 7 à 8 m (hameaux.js la dessine, d'après les mailles de la grille du nord qui sont à plat).
   CLOS : le Clos des Varennes, un lotissement sur le plat, au nord de la route de la Garenne, à la sortie de la placette
   (aucune retouche du relief) : sa rue (l'axe x, de la route à sa raquette, un octogone de rayon r), pour la nature du sol. */
export const COTEAU = { x0: -80, x1: 24, zc: -279.5, fuite: 3 };
export const CLOS = { x: 70, z0: -128.25, z1: -158, demi: 2.6, raquette: { x: 70, z: -162, r: 6.6 } };
// un point de la terrasse du coteau (q : le point de la route de la coopérative au plus près, procheCoop)
export function dansCoteau(x, z, q) {
  const C = COTEAU;
  if (x <= C.x0 || x >= C.x1 || z > -254 || z < C.zc) return false;
  if (!q) q = procheCoop(x, z, PORTEE);
  if (q.i < 0) return false;
  const zr = ROUTE_C.z[q.i];
  return z < zr && z > mix(zr - VERGE, C.zc, lisse(Math.min(x - C.x0, C.x1 - x) / C.fuite));
}
// ce que le hameau du coteau réserve (sa terrasse, sa falaise, le haut du coteau : de l'herbe, ni arbre des collines ni
// balle de foin). À part de reserve : monde.js tire au sort ses arbres des collines puis ne plante pas ceux-là (le tirage du
// monde ne bouge pas)
export const aHameau = (x, z, marge = 0) => x > COTEAU.x0 - 6 - marge && x < COTEAU.x1 + 6 + marge && z > COTEAU.zc - 10 - marge && z < -254;
// la nature du sol des hameaux (chaussee) : l'enrobé de la rue du Clos et de sa raquette ; le gravier des cours du coteau
// (COURS : hameaux.js les y range, x0, z0, x1, z1)
export const COURS = [];
// (26/12/2026) le quartier du Stade (services.js) : ses chaussées, ses trottoirs, ses cours (x0, z0, x1, z1, la nature du sol) ;
// services.js les y range
// (27/12/2026) AXE_S : l'axe de la courbe de la rocade est, un point tous les 2 m
export const SOLS_S = [], AXE_S = [];
function chausseeS(x, z) {
  if (x > 116 && x < 187 && z > 100 && z < 144) {
    let d = 1e9; for (let i = 1; i < AXE_S.length; i++) { const [ax, az] = AXE_S[i - 1], ux = AXE_S[i][0] - ax, uz = AXE_S[i][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz))); d = Math.min(d, Math.hypot(x - ax - ux * t, z - az - uz * t)); }
    if (d < 3.1) return 'asphalte';
  }
  for (let i = SOLS_S.length - 1; i >= 0; i--) { const c = SOLS_S[i]; if (x > c[0] && x < c[2] && z > c[1] && z < c[3]) return c[4]; }
  return null;
}
// (27/12/2026) le Clos du Bourg (clos.js) : de même
export const SOLS_B = [];
function chausseeB(x, z) { for (let i = SOLS_B.length - 1; i >= 0; i--) { const c = SOLS_B[i]; if (x > c[0] && x < c[2] && z > c[1] && z < c[3]) return c[4]; } return null; }
function chausseeH(x, z) {
  const L = CLOS, R = L.raquette;
  if (x > L.x - 8 && x < L.x + 8 && z > R.z - R.r && z < L.z0) { if (Math.abs(x - L.x) < L.demi && z > L.z1 - 1) return 'asphalte'; if (Math.hypot(x - R.x, z - R.z) < R.r) return 'asphalte'; }
  for (const c of COURS) if (x > c[0] && x < c[2] && z > c[1] && z < c[3]) return 'gravier';
  if (x > -90 && x < 95 && z > 111 && z < 187) for (let i = SOLS_M.length - 1; i >= 0; i--) { const c = SOLS_M[i]; if (x > c[0] && x < c[2] && z > c[1] && z < c[3]) return c[4]; } // (le Midi : midi.js)
  if (x > -90 && x < 26 && z > -34 && z < 16) for (let i = SOLS_X.length - 1; i >= 0; i--) { const c = SOLS_X[i]; if (x > c[0] && x < c[2] && z > c[1] && z < c[3]) return c[4]; } // (le faubourg de la Croix : croix.js)
  if (x < -65 && x > -190 && z > 12) for (const c of SOLS_F) if (x > c[0] && x < c[2] && z > c[1] && z < c[3]) return c[4]; // (les faubourgs : faubourgs.js)
  return null;
}
// Le relief retouché par la coopérative, sur la hauteur h déjà retouchée par la route du château (dR : la distance à son
// axe) : le plateau et ses talus, puis la route et les siens. La chaussée de la route du château et ses bas-côtés gardent
// leur hauteur ; de l'autre côté de la route du château (à l'ouest), rien ne change.
export function formeC(h, x, z, dR = Infinity) {
  const B = BOITE_C;
  if (x < B.x0 || x > B.x1 || z < B.z0 || z > B.z1) return h;
  // (à plat 3 m au-delà de la cour : les mailles de la grille qui la touchent ont leurs quatre sommets à y)
  const C = COOP, dx = Math.max(C.x0 - 3 - x, 0, x - C.x1 - 3), dz = Math.max(C.z0 - 3 - z, 0, z - C.z1 - 3), dp = Math.hypot(dx, dz);
  if (dp < 30) h = mix(C.y, h, lisse(dp / Math.min(26, 5 + 1.3 * Math.abs(h - C.y))));
  if (dR > VERGE) {
    const q = procheCoop(x, z, PORTEE);
    if (q.d < PORTEE && !(q.i < 10 && (x - ROUTE.x[JC]) * NJ[0] + (z - ROUTE.z[JC]) * NJ[1] < 0)) h = dansCoteau(x, z, q) ? q.y : talus(h, q.d, q.y); // (la terrasse du coteau : à la hauteur de la chaussée, hameaux.js)
  }
  return h;
}
// un point (à m mètres près) du plateau, de la route et de ses bas-côtés, ou d'une vigne des adhérents
export function dansCoop(x, z, m = 0) {
  const B = BOITE_C, C = COOP;
  if (x < B.x0 - m || x > Math.max(B.x1, 240) + m || z < B.z0 - 40 - m || z > B.z1 + m) return false;
  if (x > C.x0 - 12 - m && x < C.x1 + 12 + m && z > C.z0 - 12 - m && z < C.z1 + 12 + m) return true;
  for (const [x0, z0, x1, z1] of VIGNES_C) if (x > x0 - 3 - m && x < x1 + 3 + m && z > z0 - 3 - m && z < z1 + 3 + m) return true;
  return procheCoop(x, z, VERGE + 6 + m).d < VERGE + 6 + m;
}
// la chaussée de la coopérative (natureSol) : l'enrobé de la route et la cour du plateau, le gravier des bas-côtés
function chausseeC(x, z) {
  const C = COOP;
  if (x > C.x0 - 0.5 && x < C.x1 + 0.5 && z > C.z0 - 0.5 && z < C.z1 + 0.5) return 'asphalte';
  const d = procheCoop(x, z, DEMI + 1).d;
  return d < DEMI + 0.2 ? 'asphalte' : d < DEMI + 0.75 ? 'gravier' : null;
}

/* ---------------------------------------------------------------- les grilles
   Le grand terrain : 1 700 m de côté, 110 mailles (monde.js) ; sommet (i, j) en x = -850 + i x PAS, z = -850 + j x PAS ;
   chaque maille coupée en deux triangles par la diagonale qui va de (i, j + 1) à (i + 1, j) (celle de PlaneGeometry). La
   grille fine couvre les mailles i0..i1, j0..j1 du grand terrain, chacune en FIN x FIN ; ses sommets du bord suivent les
   arêtes du grand terrain (pas de fente entre les deux). */
export const GRAND = { taille: 1700, n: 110 };
const PAS = GRAND.taille / GRAND.n, BORD = -GRAND.taille / 2;
// (les sommets du grand terrain déjà calculés : sommetG, plus bas)
const HAUT_G = new Float64Array((GRAND.n + 1) * (GRAND.n + 1)).fill(NaN);
export const FIN = 6;
export const ZONE = { i0: 32, i1: 49, j0: 31, j1: 50 };
ZONE.x0 = BORD + ZONE.i0 * PAS; ZONE.x1 = BORD + ZONE.i1 * PAS; ZONE.z0 = BORD + ZONE.j0 * PAS; ZONE.z1 = BORD + ZONE.j1 * PAS;
ZONE.nx = (ZONE.i1 - ZONE.i0) * FIN; ZONE.nz = (ZONE.j1 - ZONE.j0) * FIN; ZONE.pas = PAS / FIN;
// (la grille fine du nord, plus bas : la coopérative)
export const NORD = { i0: 49, i1: 70, j0: 30, j1: 41 };
NORD.x0 = BORD + NORD.i0 * PAS; NORD.x1 = BORD + NORD.i1 * PAS; NORD.z0 = BORD + NORD.j0 * PAS; NORD.z1 = BORD + NORD.j1 * PAS;
NORD.nx = (NORD.i1 - NORD.i0) * FIN; NORD.nz = (NORD.j1 - NORD.j0) * FIN; NORD.pas = PAS / FIN;
// hauteurs de la grille fine, sommet (a, b) en GRILLE[b * (nx + 1) + a]
export const GRILLE = new Float32Array((ZONE.nx + 1) * (ZONE.nz + 1));
{
  const Z = ZONE, L = Z.nx + 1, D2 = new Float32Array(GRILLE.length).fill(Infinity), YR = new Float32Array(GRILLE.length);
  // la route la plus proche de chaque sommet, d'un seul balayage : chaque mètre de route marque les sommets à sa portée
  for (let i = 0; i < N; i++) {
    const x = ROUTE.x[i], z = ROUTE.z[i];
    const a0 = Math.max(0, Math.ceil((x - PORTEE - Z.x0) / Z.pas)), a1 = Math.min(Z.nx, Math.floor((x + PORTEE - Z.x0) / Z.pas));
    const b0 = Math.max(0, Math.ceil((z - PORTEE - Z.z0) / Z.pas)), b1 = Math.min(Z.nz, Math.floor((z + PORTEE - Z.z0) / Z.pas));
    for (let b = b0; b <= b1; b++) {
      const dz = Z.z0 + b * Z.pas - z;
      for (let a = a0; a <= a1; a++) { const dx = Z.x0 + a * Z.pas - x, d2 = dx * dx + dz * dz, k = b * L + a; if (d2 < D2[k]) { D2[k] = d2; YR[k] = ROUTE.y[i]; } }
    }
  }
  for (let b = 0; b <= Z.nz; b++) for (let a = 0; a <= Z.nx; a++) {
    const x = Z.x0 + a * Z.pas, z = Z.z0 + b * Z.pas;
    let h;
    if (a === 0 || a === Z.nx || b === 0 || b === Z.nz) {
      // sur le bord : sur l'arête du grand terrain, entre ses deux sommets
      const bordX = a === 0 || a === Z.nx, k = (bordX ? b : a) % FIN, t = k / FIN, m = Math.floor((bordX ? b : a) / FIN);
      if (bordX) h = mix(forme(x, Z.z0 + m * PAS), forme(x, Z.z0 + (m + 1) * PAS), t);
      else h = mix(forme(Z.x0 + m * PAS, z), forme(Z.x0 + (m + 1) * PAS, z), t);
      if (k === 0) h = forme(x, z);
      if (a === Z.nx && z >= NORD.z0 && z <= NORD.z1) h = forme(x, z); // (à l'est, contre la grille du nord : la même hauteur des deux côtés, la route de la coopérative y passe)
    } else { const k = b * L + a, d = Math.sqrt(D2[k]); h = formeC(talus(avantRoute(x, z), d, YR[k]), x, z, d); }
    GRILLE[b * L + a] = h;
  }
}

/* La grille fine du nord (NORD) : les mailles i0..i1, j0..j1 du grand terrain (de x = -92,7 à 231,8, de z = -386,4 à
   -216,4 : la route de la coopérative depuis la grille du château, le plateau et ses talus, le vallon), chacune en FIN x FIN,
   comme ZONE. Ses sommets du bord suivent les arêtes du grand terrain, sauf à l'ouest, contre la grille du château : là, les
   deux grilles prennent la hauteur retouchée elle-même (la route de la coopérative passe de l'une à l'autre). */
export const GRILLE_N = new Float32Array((NORD.nx + 1) * (NORD.nz + 1));
{
  const Z = NORD, L = Z.nx + 1;
  for (let b = 0; b <= Z.nz; b++) for (let a = 0; a <= Z.nx; a++) {
    const x = Z.x0 + a * Z.pas, z = Z.z0 + b * Z.pas;
    let h;
    if ((a === 0 && z < ZONE.z0) || a === Z.nx || b === 0 || b === Z.nz) {
      const bordX = a === 0 || a === Z.nx, k = (bordX ? b : a) % FIN, t = k / FIN, m = Math.floor((bordX ? b : a) / FIN);
      if (bordX) h = mix(forme(x, Z.z0 + m * PAS), forme(x, Z.z0 + (m + 1) * PAS), t);
      else h = mix(forme(Z.x0 + m * PAS, z), forme(Z.x0 + (m + 1) * PAS, z), t);
      if (k === 0) h = forme(x, z);
    } else h = forme(x, z);
    GRILLE_N[b * L + a] = h;
  }
}

// hauteur dans une maille (fx, fz entre 0 et 1), sommets ha (0,0), hd (1,0), hb (0,1), hc (1,1)
const maille = (ha, hd, hb, hc, fx, fz) => fx + fz <= 1 ? ha + (hd - ha) * fx + (hb - ha) * fz : hc + (hb - hc) * (1 - fx) + (hd - hc) * (1 - fz);

/* ---------------------------------------------------------------- la route de la Garenne et son tunnel
   (Teddy, 29/11/2026 : « tu vas rejoindre cette nouvelle route en passant par un tunnel pour arriver à la grande route au
   fond et aussi à un accès à Solumatic par derrière ») La rue des Varennes (quartier.js) ne s'arrête plus à sa placette :
   la route de la Garenne en repart vers l'est, au pied des collines, s'infléchit au sud pour passer derrière Solumatic
   (l'embranchement de son accès arrière, au droit de la rue de la zone), entre sous le plateau de l'est par la tête ouest du
   tunnel de la Garenne, tourne d'un quart de tour à droite sous la colline (un virage de 46 m de rayon), ressort par la tête
   sud sur le versant qui descend vers la vallée et rejoint la départementale (le décor : tunnel.js). La chaussée est à
   y = 0 de bout en bout : le pays est plat de la placette à la zone d'activités, le tunnel est de niveau, la vallée aussi.
   Chaque tête est au fond d'une tranchée droite (la tête ouest, tournée vers l'ouest, le long de z ; la tête sud, vers le
   sud, le long de x) bordée de murs en aile. Leur parement (mur), leur dos (dos), le parement et le dos de la tête, le bout
   de la tranchée sont des lignes de la grille fine de l'est (EST, plus bas) : le terrain y passe du fond de la tranchée au
   haut des murs dans leur épaisseur, et la tranchée elle-même (son fond, ses murs, la tête) est un trou dans le terrain
   dessiné, que le décor remplit. Sous la voûte, le sol est la chaussée (terrain : sousVoute).
   Deux étages (Teddy : sur la colline, on passe au-dessus du tunnel comme partout ailleurs) : sol(x, z, y) reçoit la
   hauteur de celui qui demande ; sous la voûte, au-dessous de GARENNE.etage, la chaussée ; au-dessus, la colline (le
   terrain dessiné ; sur une tête, le dessus de la tête, derrière son parapet : dessusTete). Sans hauteur, la chaussée,
   comme avant : les voitures, le car, les cyclistes, les passants sont sur la route. Les piédroits n'arrêtent que ceux
   d'en dessous, les parapets des têtes que ceux d'en haut (tunnel.js ; collisions.js : sous, sur).
   Repères de chaque tête (repereTete) : u, la distance au parement de la tête, vers la tranchée (u > 0 devant, de -tete à 0
   dans son épaisseur) ; w, l'écart à l'axe. Le tunnel (axeTunnel) : s, l'abscisse sur son axe depuis le parement de la
   tête ouest (de 0 à L, le parement de la tête sud) ; v, l'écart à droite de l'axe, en allant de l'ouest vers le sud. */
export const GARENNE = {
  y: 0, voie: 3.25,                 // la chaussée (deux voies de 3,25 m)
  demi: 4.5,                        // l'intérieur du tunnel : d'un piédroit à l'autre
  mur: 6.5, dos: 7.3,               // la tranchée : le parement des murs en aile, leur dos
  tete: 1.2, haut: 9.0,             // l'épaisseur de la tête ; le dessus de son bandeau (le terrain derrière elle), le parapet au-dessus
  O: { x: 268, z: -116, Lw: 9 },    // la tête ouest : son parement (en x), l'axe (en z), la longueur de sa tranchée (vers l'ouest)
  S: { x: 316, z: -24, Lw: 20 },    // la tête sud : l'axe (en x), son parement (en z), la longueur de sa tranchée (vers le sud)
  C: { x: 270, z: -70 }, R: 46,     // le virage sous la colline : son centre, son rayon (à l'axe)
  acces: 208.5,                     // l'accès arrière de Solumatic, au droit de la rue de la zone (monde.js : SITE.rue)
  zN: -116, zP: -125,               // la route derrière Solumatic ; la rue des Varennes, à sa placette (quartier.js : Q.rz)
  carrefour: { x: 316, z: 10 },     // sur la départementale ; sa bouche (les arrondis de 6 m) de x0 à x1
  couv: 8.0,                        // le terrain au-dessus du tunnel : jamais plus bas (la voûte et ce qui la couvre)
  etage: 4.0,                       // les deux étages (sol, collisions.js) : plus bas, la route et le tunnel ; plus haut, la colline
};
{
  const G = GARENNE;
  G.A0 = 2; G.A1 = G.A0 + G.R * Math.PI / 2; G.L = G.A1 + (G.S.z - G.C.z);
  G.carrefour.x0 = G.S.x - G.voie - 6; G.carrefour.x1 = G.S.x + G.voie + 6;
}
// le point de l'axe du tunnel à l'abscisse s, et sa direction (AXE : x, z, dx, dz)
export const AXE = { x: 0, z: 0, dx: 1, dz: 0 };
export function pointAxe(s) {
  const G = GARENNE, A = AXE;
  if (s <= G.A0) { A.x = G.O.x + s; A.z = G.O.z; A.dx = 1; A.dz = 0; }
  else if (s < G.A1) { const t = (s - G.A0) / G.R; A.x = G.C.x + G.R * Math.sin(t); A.z = G.C.z - G.R * Math.cos(t); A.dx = Math.cos(t); A.dz = Math.sin(t); }
  else { A.x = G.S.x; A.z = G.C.z + (s - G.A1); A.dx = 0; A.dz = 1; }
  return A;
}
// (x, z) dans le repère du tunnel : TUN.s, TUN.v (à droite de l'axe), TUN.d (l'écart à l'axe, s hors de [0, L] compris)
export const TUN = { s: 0, v: 0, d: 0 };
export function axeTunnel(x, z) {
  const G = GARENNE, T = TUN;
  T.d = Infinity;
  // la ligne droite de l'ouest (s jusqu'à A0, sans borne en deçà), le virage, la ligne droite du sud (sans borne au-delà)
  const s1 = x - G.O.x;
  if (s1 <= G.A0) { T.s = s1; T.v = z - G.O.z; T.d = Math.abs(T.v); if (s1 < 0) T.d = Math.hypot(T.v, s1); }
  const ex = x - G.C.x, ez = z - G.C.z, t = Math.atan2(ex, -ez);
  if (t >= 0 && t <= Math.PI / 2) { const r = Math.hypot(ex, ez), v = G.R - r; if (Math.abs(v) < T.d) { T.s = G.A0 + G.R * t; T.v = v; T.d = Math.abs(v); } }
  const s3 = G.A1 + ez;
  if (s3 >= G.A1) { const v = G.S.x - x, d = s3 > G.L ? Math.hypot(v, s3 - G.L) : Math.abs(v); if (d < T.d) { T.s = s3; T.v = v; T.d = d; } }
  return T;
}
// sous la voûte (ou sous la tête) : de la chaussée jusqu'aux piédroits, d'un parement de tête à l'autre
export function sousVoute(x, z) {
  const G = GARENNE;
  if (x < G.O.x || x > G.S.x + G.demi || z < G.O.z - G.demi || z > G.S.z) return false;
  const T = axeTunnel(x, z);
  return T.s >= 0 && T.s <= G.L && Math.abs(T.v) < G.demi;
}
// sur le dessus d'une tête (dans son épaisseur, d'un dos de mur en aile à l'autre) : on y marche, de la colline, à la
// hauteur de son bandeau (le parapet arrête avant le bord : tunnel.js)
export function dessusTete(x, z) {
  const G = GARENNE;
  return (x >= G.O.x && x <= G.O.x + G.tete && z > G.O.z - G.dos && z < G.O.z + G.dos) || (z <= G.S.z && z >= G.S.z - G.tete && x > G.S.x - G.dos && x < G.S.x + G.dos);
}
// au-dessus du tunnel, en plan (à m mètres près) : sous la voûte, ses piédroits, les têtes ; là, deux étages (ce qui est
// posé sur la colline n'arrête pas ce qui passe dessous : main.js, une voiture garée laissée là-haut)
export function surTunnel(x, z, m = 0) {
  const G = GARENNE;
  if (x < G.O.x - m || x > G.S.x + G.mur + m || z < G.O.z - G.mur - m || z > G.S.z + m) return false;
  const T = axeTunnel(x, z);
  return T.s >= -m && T.s <= G.L + m && Math.abs(T.v) < G.dos + m;
}
// deux choses au même endroit, en plan (x, z : l'une d'elles), sont-elles à deux étages (l'une sur la colline ou sur une
// tête, ya ou yb plus haut que GARENNE.etage, l'autre sur la route, dans le tunnel ou sa tranchée) ? Alors elles ne se
// touchent pas (vehicules.js, chocs.js, main.js, quartier.js, autocar.js : ce qui se pousse ou se voit en plan). Sans
// hauteur : la route. Ailleurs, jamais (l'étage d'abord : presque rien quand les deux sont du même côté)
export const autreEtage = (x, z, ya, yb) => (ya > GARENNE.etage) !== (yb > GARENNE.etage) && surTunnel(x, z, 8);
// (x, z) dans le repère de la tête P (GARENNE.O ou GARENNE.S) : TETE.u, TETE.w
export const TETE = { u: 0, w: 0 };
export function repereTete(P, x, z) {
  const G = GARENNE;
  if (P === G.O) { TETE.u = G.O.x - x; TETE.w = z - G.O.z; } else { TETE.u = z - G.S.z; TETE.w = x - G.S.x; }
  return TETE;
}

// Le tracé de la route, un point par mètre (TRACE_G : x, z), de la placette au carrefour de la départementale : la route
// derrière Solumatic (un S très doux de la rue des Varennes, à z = -125, à la route du dos de Solumatic, à z = -116), la
// tranchée ouest, l'axe du tunnel, la tranchée sud, la descente vers la départementale. AIR : ses morceaux à l'air libre
// (la route jusqu'au bout de la tranchée ouest ; du bout de la tranchée sud au carrefour), pour aplanir le terrain.
const zRoute = x => x < 120 ? GARENNE.zP : x > 175 ? GARENNE.zN : GARENNE.zP + (GARENNE.zN - GARENNE.zP) * lisse((x - 120) / 55);
const TRACE0 = [], AIR = [[], []];
{
  const G = GARENNE, P = [];
  for (let x = 52; x < G.O.x; x += 0.25) P.push([x, zRoute(x)]);
  for (let s = 0; s < G.L; s += 0.25) { const A = pointAxe(s); P.push([A.x, A.z]); }
  for (let z = G.S.z; z <= G.carrefour.z + 1e-6; z += 0.25) P.push([G.S.x, z]);
  // rééchantillonné tous les mètres
  let reste = 1;
  TRACE0.push(P[0]);
  for (let i = 1; i < P.length; i++) {
    let [ax, az] = P[i - 1];
    const [bx, bz] = P[i];
    let d = Math.hypot(bx - ax, bz - az);
    while (d >= reste) { const t = reste / d; ax += (bx - ax) * t; az += (bz - az) * t; TRACE0.push([ax, az]); d -= reste; reste = 1; }
    reste -= d;
  }
  const fin = TRACE0[TRACE0.length - 1];
  if (Math.hypot(fin[0] - G.S.x, fin[1] - G.carrefour.z) > 0.3) TRACE0.push([G.S.x, G.carrefour.z]); else TRACE0[TRACE0.length - 1] = [G.S.x, G.carrefour.z];
  for (const p of TRACE0) {
    if (p[0] <= G.O.x - G.O.Lw + 1e-6 && p[1] < -100) AIR[0].push(p);
    else if (p[0] === G.S.x && p[1] >= G.S.z + G.S.Lw - 1e-6) AIR[1].push(p);
  }
}
export const TRACE_G = { x: Float32Array.from(TRACE0, p => p[0]), z: Float32Array.from(TRACE0, p => p[1]), n: TRACE0.length };
// La file de droite (à voie mètres de l'axe, 1,6 comme la conduite assistée), un point par mètre : vers la départementale
// (sens = 1 : de la placette au carrefour) ou vers la placette (sens = -1). Pour ce qui roule sur la route (le car de la
// ligne 12 : quartier.js) ; le carrefour (GARENNE.carrefour : la bouche de x0 à x1, sur le bord nord de la départementale,
// z = 6,5) et le bord est de la placette (x = 60,78) en sont les deux bouts.
export function voieGarenne(sens = 1, voie = 1.6) {
  const n = TRACE0.length, out = [];
  for (let k = 0; k < n; k++) {
    const i = sens > 0 ? k : n - 1 - k, a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), dx = (TRACE0[b][0] - TRACE0[a][0]) * sens, dz = (TRACE0[b][1] - TRACE0[a][1]) * sens, l = Math.hypot(dx, dz) || 1;
    out.push([TRACE0[i][0] - dz / l * voie, TRACE0[i][1] + dx / l * voie]);
  }
  return out;
}
// les points les plus proches, rangés dans une grille de 12 m (comme ceux de la route du château)
function rangement(pts) {
  const M = new Map();
  pts.forEach(([x, z], i) => { const k = Math.floor(x / CASE) * 4096 + Math.floor(z / CASE); let l = M.get(k); if (!l) M.set(k, l = []); l.push(i); });
  return M;
}
const CASES_G = rangement(TRACE0), AIRS = AIR.map(l => ({ pts: l, cases: rangement(l), x0: Math.min(...l.map(p => p[0])), x1: Math.max(...l.map(p => p[0])), z0: Math.min(...l.map(p => p[1])), z1: Math.max(...l.map(p => p[1])) }));
const plusProche = (pts, cases, x, z, portee) => {
  const n = Math.ceil(portee / CASE), cx = Math.floor(x / CASE), cz = Math.floor(z / CASE);
  let d2 = portee * portee, best = -1;
  for (let a = cx - n; a <= cx + n; a++) for (let b = cz - n; b <= cz + n; b++) {
    const l = cases.get(a * 4096 + b);
    if (!l) continue;
    for (const i of l) { const dx = pts[i][0] - x, dz = pts[i][1] - z, e = dx * dx + dz * dz; if (e < d2) { d2 = e; best = i; } }
  }
  return best < 0 ? Infinity : Math.sqrt(d2);
};
// l'écart au tracé (à moins de portee m ; Infinity au-delà), au mètre près
export const procheGarenne = (x, z, portee) => (x < 40 || z < -140 || z > 22 || x > 340) ? Infinity : plusProche(TRACE0, CASES_G, x, z, portee);
// dans une tranchée (son fond, entre les murs en aile)
const dansTranchee = (x, z) => { for (const P of [GARENNE.O, GARENNE.S]) { const T = repereTete(P, x, z); if (Math.abs(T.w) < GARENNE.mur && T.u > -GARENNE.tete && T.u < P.Lw) return true; } return false; };
// sur la chaussée (ou à m mètres près), tunnel compris
export const surGarenne = (x, z, m = 0) => procheGarenne(x, z, GARENNE.voie + m + 1.5) < GARENNE.voie + m;
// ce que la route et son tunnel réservent (ni arbre, ni balle de foin ; à m mètres près) : la route et ses bas-côtés, le
// dessus du tunnel, les tranchées et l'arrière des têtes
export function dansGarenne(x, z, m = 0) {
  if (x < 40 || x > 345 || z < -150 || z > 22) return false;
  const G = GARENNE;
  if (procheGarenne(x, z, 9 + m) < 9 + m) return true;
  for (const P of [G.O, G.S]) { const T = repereTete(P, x, z); if (Math.abs(T.w) < G.dos + 4 + m && T.u > -G.tete - 6 - m && T.u < P.Lw + 4 + m) return true; }
  return false;
}

/* Le terrain retouché autour de la route et du tunnel (formeE) : le relief d'avant, la route aplanie à la chaussée avec ses
   talus (comme la route du château) là où elle est à l'air libre, les tranchées (leur fond, leurs murs, le déblai derrière
   eux, en pente de 1,2 pour 1, et l'entaille du coteau au-dessus de chaque tête), et jamais moins que COUV au-dessus du
   tunnel. Le haut des murs en aile (sommetMur) suit le terrain derrière eux : il descend de la tête (au niveau du
   bandeau) jusqu'au bout de la tranchée, sans jamais remonter, sans jamais être plus bas que le terrain qu'il retient. */
const PENTE_D = 1.2, VERGE_G = 7.0, PORTEE_G = VERGE_G + 26;
const MURS = new Map(); // tête et côté (-1, 1) : le haut du mur tous les 50 cm, de la tête au bout de la tranchée
{
  const G = GARENNE;
  for (const P of [G.O, G.S]) for (const c of [-1, 1]) {
    const n = Math.round(P.Lw * 2) + 1, T = new Float32Array(n);
    for (let k = 0; k < n; k++) {
      const u = k / 2, w = c * (G.dos + 1.5), x = P === G.O ? G.O.x - u : G.S.x + w, z = P === G.O ? G.O.z + w : G.S.z + u;
      T[k] = Math.min(G.haut, Math.max(0.6, avantRoute(x, z)));
    }
    for (let k = n - 2; k >= 0; k--) T[k] = Math.max(T[k], T[k + 1]); // (jamais plus bas que plus loin de la tête)
    for (let k = 0; k < n; k++) T[k] = Math.max(T[k], G.haut - Math.max(0, k / 2 - 1.5) * 1.6); // (la tête, puis un rampant)
    T[n - 1] = 0.6;
    for (let k = n - 2; k > 0 && T[k] - T[k + 1] > 1.6 * 0.5; k--) T[k] = T[k + 1] + 0.8; // (au bout, il descend en pente douce)
    MURS.set(P.Lw * 10 + c, T);
  }
}
export function sommetMur(P, c, u) {
  const T = MURS.get(P.Lw * 10 + (c < 0 ? -1 : 1)), f = Math.max(0, Math.min(P.Lw, u)) * 2, k = Math.min(T.length - 2, Math.floor(f));
  return T[k] + (T[k + 1] - T[k]) * (f - k);
}
// le déblai d'une tête (enveloppe : le terrain n'est jamais plus haut) ; c le côté
function deblai(P, u, w) {
  const G = GARENNE, aw = Math.abs(w), c = w < 0 ? -1 : 1;
  const base = u <= 0 ? G.haut : u <= P.Lw ? sommetMur(P, c, u) : sommetMur(P, c, P.Lw) * Math.max(0, 1 - (u - P.Lw) / 4);
  return base + PENTE_D * (Math.max(0, aw - G.dos) + Math.max(0, -u - G.tete) + Math.max(0, u - P.Lw - 8));
}
const talusG = (h, d) => mix(0, h, lisse((d - VERGE_G) / Math.min(24, 4 + 1.4 * Math.abs(h))));
export function formeE(x, z) {
  const G = GARENNE;
  let h = forme(x, z);
  // la route à l'air libre, aplanie (pas dans les tranchées ni sur la colline du tunnel : elle s'efface au bout des tranchées)
  let k = 1;
  for (const P of [G.O, G.S]) { const T = repereTete(P, x, z); if (Math.abs(T.w) < 40 && T.u > -60) k = Math.min(k, lisse((T.u - P.Lw) / 6)); }
  if (k > 0) {
    let d = Infinity;
    for (const A of AIRS) if (x > A.x0 - PORTEE_G && x < A.x1 + PORTEE_G && z > A.z0 - PORTEE_G && z < A.z1 + PORTEE_G) d = Math.min(d, plusProche(A.pts, A.cases, x, z, PORTEE_G));
    if (d < PORTEE_G) h = mix(h, talusG(h, d), k);
  }
  // les tranchées, leurs murs, l'entaille au-dessus des têtes
  for (const P of [G.O, G.S]) {
    const T = repereTete(P, x, z), u = T.u, w = T.w;
    if (Math.abs(w) > 60 || u < -60 || u > P.Lw + 60) continue;
    if (Math.abs(w) <= G.mur + 1e-6 && u >= -1e-6 && u <= P.Lw + 8) return 0; // le fond de la tranchée (et la route juste après)
    h = Math.min(h, deblai(P, u, w));
  }
  // au-dessus du tunnel
  const A = axeTunnel(x, z);
  if (A.s > G.tete && A.s < G.L - G.tete && Math.abs(A.v) < G.dos + 2) h = Math.max(h, G.couv);
  return h;
}

/* La grille fine de l'est (EST) : les mailles i0..i1, j0..j1 du grand terrain (de x = 139 à 355, de z = -155 à 15 : la route
   derrière Solumatic, la zone d'activités, le plateau de l'est et son versant, jusqu'au sud de la départementale), chacune en
   FIN x FIN, plus des lignes aux parements, aux dos et aux bouts des murs des tranchées et des têtes (une ligne trop proche
   d'elles, à moins de 35 cm, est retirée). Une grille rectiligne : xs, zs (les lignes), H (les hauteurs, sommet (a, b) en
   H[b * (nx + 1) + a]) ; ses sommets du bord suivent les arêtes du grand terrain. trou : les mailles de la tranchée (fond,
   murs, tête), que le terrain dessiné laisse au décor (tunnel.js). Les zones d'activités et la vallée y sont à plat comme
   avant ; le plateau garde sa forme, à la grille près. */
export const EST = { i0: 64, i1: 78, j0: 45, j1: 56 };
{
  const E = EST, G = GARENNE;
  E.x0 = BORD + E.i0 * PAS; E.x1 = BORD + E.i1 * PAS; E.z0 = BORD + E.j0 * PAS; E.z1 = BORD + E.j1 * PAS;
  const lignes = (a, n, speciales) => {
    const L = [];
    for (let k = 0; k <= n * FIN; k++) { const v = a + k * PAS / FIN; if (k === 0 || k === n * FIN || !speciales.some(s => Math.abs(s - v) < 0.35)) L.push(v); }
    return Float64Array.from([...L, ...speciales].sort((p, q) => p - q));
  };
  E.xs = lignes(E.x0, E.i1 - E.i0, [G.O.x, G.O.x + G.tete, G.O.x - G.O.Lw, G.S.x - G.dos, G.S.x - G.mur, G.S.x + G.mur, G.S.x + G.dos]);
  E.zs = lignes(E.z0, E.j1 - E.j0, [G.O.z - G.dos, G.O.z - G.mur, G.O.z + G.mur, G.O.z + G.dos, G.S.z, G.S.z - G.tete, G.S.z + G.S.Lw]);
  E.nx = E.xs.length - 1; E.nz = E.zs.length - 1;
  // (pour retrouver la maille : la dernière ligne à gauche de chaque mètre)
  const index = (L, a, n) => { const t = new Int16Array(n + 2); let i = 0; for (let m = 0; m <= n + 1; m++) { while (i < L.length - 2 && L[i + 1] <= a + m) i++; t[m] = i; } return t; };
  E.ix = index(E.xs, E.x0, Math.ceil(E.x1 - E.x0)); E.iz = index(E.zs, E.z0, Math.ceil(E.z1 - E.z0));
  const L = E.nx + 1;
  E.H = new Float32Array(L * (E.nz + 1));
  for (let b = 0; b <= E.nz; b++) for (let a = 0; a <= E.nx; a++) {
    const x = E.xs[a], z = E.zs[b];
    let h;
    if (a === 0 || a === E.nx) { const m = Math.min(E.j1 - E.j0 - 1, Math.floor((z - E.z0) / PAS + 1e-9)), z0 = E.z0 + m * PAS; h = mix(forme(x, z0), forme(x, z0 + PAS), (z - z0) / PAS); }
    else if (b === 0 || b === E.nz) { const m = Math.min(E.i1 - E.i0 - 1, Math.floor((x - E.x0) / PAS + 1e-9)), x0 = E.x0 + m * PAS; h = mix(forme(x0, z), forme(x0 + PAS, z), (x - x0) / PAS); }
    else h = formeE(x, z);
    E.H[b * L + a] = h;
  }
  // les trous : la tranchée de chaque tête, ses murs et la tête
  E.trou = new Uint8Array(E.nx * E.nz);
  for (let b = 0; b < E.nz; b++) for (let a = 0; a < E.nx; a++) {
    const x = (E.xs[a] + E.xs[a + 1]) / 2, z = (E.zs[b] + E.zs[b + 1]) / 2;
    for (const P of [G.O, G.S]) { const T = repereTete(P, x, z); if (Math.abs(T.w) < G.dos && T.u > -G.tete && T.u < P.Lw) E.trou[b * E.nx + a] = 1; }
  }
}
// la hauteur du terrain dessiné de l'est en (x, z) (dans EST)
function hautEst(x, z) {
  const E = EST, xs = E.xs, zs = E.zs;
  let a = E.ix[Math.floor(x - E.x0)], b = E.iz[Math.floor(z - E.z0)];
  while (a < E.nx - 1 && xs[a + 1] <= x) a++;
  while (b < E.nz - 1 && zs[b + 1] <= z) b++;
  const L = E.nx + 1, k = b * L + a, H = E.H;
  return maille(H[k], H[k + 1], H[k + L], H[k + L + 1], (x - xs[a]) / (xs[a + 1] - xs[a]), (z - zs[b]) / (zs[b + 1] - zs[b]));
}

/* ---------------------------------------------------------------- les dalles
   Chaussées, cours, trottoirs, sols du chai, du bureau, du hangar... sont des dalles posées un peu au-dessus du terrain
   (de 2 à 6 cm : elles ne se mêlent pas à lui). Les pieds, les roues, les ombres de contact se posaient sur le terrain : on
   s'y enfonçait (Teddy, 26/11/2026 : « on a l'impression qu'on est enfoncé »). monde.js enregistre le dessus de chaque
   dalle pendant la construction (dalle : un quadrilatère, ses quatre coins, sa hauteur) ; une fois le monde construit
   (activerDalles), sol rend le plus haut des deux, le terrain ou la dalle. Le décor posé avec sol pendant la construction
   reste donc où il était. Rangées dans une grille de 8 m. */
const CASE_D = 8, DALLES = new Map();
let dallesActives = false;
export function dalle(P, y) {
  // P : quatre coins [x, z] dans l'ordre du tour (sens quelconque) ; boîte englobante pour la grille
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const [x, z] of P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  const d = { P: P.flat(), y, x0, z0, x1, z1 };
  for (let i = Math.floor(x0 / CASE_D); i <= Math.floor(x1 / CASE_D); i++) for (let j = Math.floor(z0 / CASE_D); j <= Math.floor(z1 / CASE_D); j++) {
    const k = (i + 512) * 1024 + (j + 512);
    let l = DALLES.get(k); if (!l) DALLES.set(k, l = []);
    l.push(d);
  }
}
export function activerDalles() { dallesActives = true; }
// le dessus de la plus haute dalle sous (x, z), ou -Infinity
function dessus(x, z) {
  const l = DALLES.get((Math.floor(x / CASE_D) + 512) * 1024 + (Math.floor(z / CASE_D) + 512));
  let y = -Infinity;
  if (!l) return y;
  for (let n = 0; n < l.length; n++) {
    const d = l[n];
    if (d.y <= y || x < d.x0 || x > d.x1 || z < d.z0 || z > d.z1) continue;
    // dans le quadrilatère : du même côté des quatre bords
    const P = d.P;
    let pos = 0, neg = 0;
    for (let i = 0; i < 8; i += 2) {
      const ax = P[i], az = P[i + 1], bx = P[(i + 2) % 8], bz = P[(i + 3) % 8], c = (bx - ax) * (z - az) - (bz - az) * (x - ax);
      if (c > 1e-9) pos++; else if (c < -1e-9) neg++;
    }
    if (!pos || !neg) y = d.y;
  }
  return y;
}

// Le sol où l'on marche et roule : le terrain, ou le dessus d'une dalle (une fois le monde construit). y : la hauteur de
// celui qui demande (ses pieds, ses roues, à l'image d'avant), pour l'étage où il est au-dessus du tunnel de la Garenne
// (terrain) ; sans y, l'étage de la route
// Les étages des maisons qu'on visite (maison.js : la maison du domaine, son escalier, son étage) : dans leur emprise, le
// sol de l'escalier, ou celui de l'étage où l'on est (y : la hauteur d'avant) ; null : le sol d'ici, comme dehors
const ETAGES = [];
export function etage(e) { ETAGES.push(e); }
export function sol(x, z, y) {
  for (let i = 0; i < ETAGES.length; i++) { const e = ETAGES[i]; if (x > e.x0 && x < e.x1 && z > e.z0 && z < e.z1) { const h = e.sol(x, z, y); if (h !== null) return h; } }
  const t = terrain(x, z, y);
  if (!dallesActives) return t;
  const d = dessus(x, z);
  return (d > t ? d : t) + bosseEn(x, z);
}
// le sol sans les bosses, dalles comprises même pendant la construction (bosses.js : le pied de chaque bosse)
export function solNu(x, z) { const t = terrain(x, z), d = dessus(x, z); return d > t ? d : t; }

/* ---------------------------------------------------------------- les bosses (Teddy, 25/12/2026 : « permettre aux
   véhicules de sauter quand on passe sur une bosse »)
   Le relief du jeu est trop doux pour décoller (un saut de 7 cm en huit trajets à fond). De vraies occasions, petites et
   localisées, posées PAR-DESSUS le sol (terrain ou dalle) : sol rend le sol plus la bosse ; bosses.js en fait le maillage
   (les mêmes hauteurs), le marquage et les panneaux. Une bosse : son milieu (x, z), son cap (le sens où on la prend : avant
   = (sin cap, cos cap)), sa longueur L le long du cap, sa largeur l, sa hauteur H, son profil :
   - dos : un dos-d'âne (une arche de cosinus) ;
   - plateau : un plateau surélevé (deux rampes de `rampe` mètres, le dessus à plat) ;
   - crete : deux pans droits et une arête arrondie (on décolle au sommet, dans les deux sens) ;
   - tremplin : un pan qui monte dans le sens du cap jusqu'à la lèvre, puis retombe court (un talus).
   bord : la largeur sur laquelle elle s'efface de chaque côté (un ralentisseur va d'un caniveau à l'autre : court ; une
   butte de terre : large). ralentir : la vitesse (m/s) à laquelle la conduite assistée et les voitures la passent
   (pilote.js, vehicules.js : Voiture) ; sans elle, personne ne ralentit (c'est un tremplin). matiere : la couleur du
   maillage (bosses.js). Ajouter une bosse : une ligne ici, rien d'autre (le banc `gravite` les passe toutes). */
export const BOSSES = [];
let rBosses = 0; // (le plus grand rayon : rejet rapide)
export function bosse(o) {
  const b = { profil: 'dos', l: 6, bord: 0.4, rampe: 1.4, ralentir: 0, matiere: 'enrobe', marque: false, panneaux: false, ...o };
  b.sx = Math.sin(b.cap); b.sz = Math.cos(b.cap); b.r = Math.hypot(b.L, b.l) / 2;
  if (b.r > rBosses) rBosses = b.r;
  BOSSES.push(b);
  return b;
}
// la hauteur d'une bosse à u mètres de son milieu le long de son cap, w de côté
export function profilBosse(b, u, w) {
  const dl = b.L / 2, dw = b.l / 2, aw = Math.abs(w);
  if (u <= -dl || u >= dl || aw >= dw) return 0;
  let h;
  if (b.profil === 'plateau') { const d = dl - Math.abs(u); h = d >= b.rampe ? 1 : lisse(d / b.rampe); }
  else if (b.profil === 'crete') { const d = 1 - Math.abs(u) / dl, a = 0.14; h = d > 1 - a ? 1 - a - (1 - d) * (1 - d) / (2 * a) : d < a ? d * d / (2 * a) : d - a / 2; h /= 1 - a; }
  else if (b.profil === 'tremplin') { const fin = dl - b.rampe; h = u < fin ? (() => { const d = (u + dl) / (fin + dl), a = 0.3; return d < a ? d * d / (2 * a) / (1 - a / 2) : (d - a / 2) / (1 - a / 2); })() : lisse((dl - u) / b.rampe); }
  else h = 0.5 + 0.5 * Math.cos(Math.PI * u / dl);
  return b.H * h * (dw - aw >= b.bord ? 1 : lisse((dw - aw) / b.bord));
}
export function bosseEn(x, z) {
  let h = 0;
  for (let i = 0; i < BOSSES.length; i++) {
    const b = BOSSES[i], dx = x - b.x, dz = z - b.z;
    if (dx > b.r || dx < -b.r || dz > b.r || dz < -b.r) continue;
    const v = profilBosse(b, dx * b.sx + dz * b.sz, dx * b.sz - dz * b.sx);
    if (v > h) h = v;
  }
  return h;
}
/* ---------------------------------------------------------------- la Loire
   (Teddy, 27/12/2026 : « y'a la Loire qui passe sur la Map quelque part, obligatoire ça. Si tu peux ajouter une levée avec une
   route à l'ancienne et des maisons qui jouxtent cette route aussi, ça fera la ville de bord de loire parfaite. ») Tout le sud
   de la carte (loire.js : le décor, l'eau, les maisons) : la varenne, à plat, la levée (LEVEE : sa tête à 4,4 m, sa route), le
   franc-bord et la grève, le lit, puis la rive d'en face, sa falaise de tuffeau, son coteau.
   Une grille à part (LIT), de z = 139,1 à 386,4 et d'un bord à l'autre du grand terrain : ses colonnes sont à x constant (les
   sommets du grand terrain, trois fois plus serrées au milieu, plus les bords des rampes et de la cale), ses lignes SUIVENT la
   levée (Z : chaque colonne a les siennes). Les arêtes (le pied et la tête des talus, les bords de la route, la ligne d'eau, la
   falaise) sont des arêtes de triangles : une levée nette avec 10 000 triangles, là où une grille carrée en demanderait dix fois
   plus. Le terrain dessiné (monde.js) et celui où l'on marche (terrainL) sont les mêmes triangles. naturelle, avantRoute et
   forme ne changent pas : le tirage au sort du monde non plus. */
export const LEVEE = { h: 4.4, demi: 2.6, tete: 4.3, pied: 13.2, rampe: 2.5, zR: 148, rampes: [-165, 43.7, 160], x0: -165, x1: 160, eau: -1, gue: 0.5, cale: { x0: -15, x1: -1, v0: 4.8, pente: 0.167 } };
const zAxe = x => 224 + 7 * Math.sin(x / 150);
export const zLevee = zAxe;
// (en haut de chaque rampe, la tête de la levée s'élargit de 4 m vers la ville : la place de tourner ; devant l'ancienne grève
// du port, la berge s'avance : la plage de sable)
const cloche = (x, a, b, f) => lisse((x - a) / f) * (1 - lisse((x - b) / f));
export const elargie = x => { let g = 0; for (const xr of LEVEE.rampes) g = Math.max(g, 4 * (1 - lisse((Math.abs(x - xr) - 6.5) / 4))); return g; };
const plage = x => 13 * cloche(x, 62, 118, 26) + 7 * cloche(x, -118, -78, 22);
export const zGreve = x => zAxe(x) + 23 + plage(x); // la ligne d'eau, côté ville
// la rampe de la rue à la levée : une pente régulière, arrondie en bas et en haut (6,5 à 8 %)
export function yRampe(x, z) {
  const L = LEVEE, a = L.zR, b = zAxe(x) - L.tete - 4, l = b - a, r = 9, p = L.h / (l - r), t = z - a;
  return t <= 0 ? 0 : t >= l ? L.h : t < r ? p * t * t / (2 * r) : t > l - r ? L.h - p * (l - t) * (l - t) / (2 * r) : p * (t - r / 2);
}
export const surRampe = (x, z, m = 0) => { for (const xr of LEVEE.rampes) if (Math.abs(x - xr) < LEVEE.rampe + m && z > LEVEE.zR - 10 && z < zAxe(x) - LEVEE.demi) return true; return false; };
// la falaise du coteau de l'est (au pied du coteau de Solumatic) et celle de la rive d'en face : leur hauteur
export const falaiseE = x => 9.5 * cloche(x, 204, 316, 16) * (0.86 + 0.14 * Math.sin(x / 9));
export const falaiseS = x => 17.2 + 2.3 * Math.sin(x / 47 + 1) + 1.1 * Math.sin(x / 17);
export const LIT = { z0: BORD + 64 * PAS, z1: BORD + 80 * PAS, zE: 190, vF: 134 };
/* La rive d'en face, où l'on va depuis le pont (Teddy, 27/12/2026 : « tu vas mettre un pont aussi pour atteindre l'autre
   coté ») : un quai à la hauteur de la levée (LEVEE.h), au pied de la falaise ; à chaque bout la falaise s'avance jusqu'au
   fleuve et le ferme. Tout en v, compté depuis l'axe de la levée. quaiS : 1 le long du quai, 0 à ses bouts ; bordS : le haut
   du perré ; piedS : le pied de la falaise ; frontS : le nu de la roche dessinée (rivesud.js), trois mètres devant. */
export const SUD = { x0: -205, x1: 215, eau: 108, gue: 105.6, roche: 3.2 };
export const quaiS = x => cloche(x, SUD.x0 - 30, SUD.x1, 30);
export const bordS = x => mix(110, 114.4, quaiS(x));
export const piedS = x => mix(111.5, LIT.vF + 1.4 * Math.sin(x / 31), quaiS(x));
export const frontS = x => piedS(x) - SUD.roche * quaiS(x);
export const ySud = x => mix(0.4, LEVEE.h, quaiS(x));
/* Le pont des Mariniers (rivesud.js), dans l'axe de la rampe des Mariniers, de la levée au quai d'en face : tout droit, à
   plat. demi : la demi-largeur de la chaussée ; bord : celle du tablier, trottoirs compris ; culee : jusqu'où descend le
   massif de pierre du nord. Un étage (sol, plus bas : TABLIER) : qui est sous `dessous` passe dessous. */
export const PONT = { x: 43.7, demi: 3.0, bord: 5.2, y: 4.44, dessous: 2.4, culee: 13.6 };
PONT.z0 = zAxe(PONT.x) + 4.25; PONT.z1 = zAxe(PONT.x) + 114.5;
export const surPont = (x, z, y, m = 0) => Math.abs(x - PONT.x) < PONT.bord + m && z > PONT.z0 - m && z < PONT.z1 + m && !(y < PONT.dessous);
// (le tablier du pont : qui vient par en bas, sur la grève, reste sur la grève)
etage({ x0: PONT.x - PONT.bord, x1: PONT.x + PONT.bord, z0: PONT.z0, z1: PONT.z1, sol: (x, z, y) => (y < PONT.dessous ? null : PONT.y) });
{
  const L = LEVEE, X = [];
  for (let i = 0; i <= GRAND.n; i++) { X.push(BORD + i * PAS); if (i >= 40 && i < 76) X.push(BORD + (i + 1 / 3) * PAS, BORD + (i + 2 / 3) * PAS); }
  const nets = [L.cale.x0, L.cale.x0 - 0.4, L.cale.x1, L.cale.x1 + 0.4];
  for (const xr of L.rampes) nets.push(xr - L.rampe, xr + L.rampe, xr - L.rampe - 0.4, xr + L.rampe + 0.4, xr - 7, xr + 7, xr - 10.5, xr + 10.5);
  const grands = new Set(Array.from({ length: GRAND.n + 1 }, (_, i) => BORD + i * PAS));
  const Xs = X.filter(x => grands.has(x) || nets.every(n => Math.abs(n - x) > 0.8)).concat(nets.filter(n => !grands.has(n))).sort((a, b) => a - b);
  // les lignes d'une colonne : [z, y]
  const colonne = x => {
    const A = zAxe(x), g = elargie(x), e = plage(x), tN = A - L.tete - g, C = L.cale, enCale = x >= C.x0 && x <= C.x1, enR = L.rampes.some(r => Math.abs(x - r) <= L.rampe + 1e-6);
    const Hc = falaiseE(x), plat3 = 1 - lisse(Math.hypot(Math.max(147 - x, 0, x - 175)) / 24);
    const nord = z => { let h = mix(avantRoute(x, z), Hc, lisse((z - 150) / 40)); h = mix(h, 0, x > 120 ? plat3 : 0); return enR ? yRampe(x, z) : h; };
    const cale = v => enCale ? Math.max(-2.6, L.h - C.pente * Math.max(0, v - C.v0)) : null;
    const l = [[LIT.z0, null], ...[148, 152, 156, 163, 170, 177, 184].map(z => [z, nord(z)]), [LIT.zE, enR ? yRampe(x, LIT.zE) : Hc], [LIT.zE + 0.7, enR ? yRampe(x, LIT.zE + 0.7) : Hc > 0.05 ? 0.5 : 0], [197, enR ? yRampe(x, 197) : 0]];
    for (const [z, h] of [[tN - 8.9, 0], [tN - 5.5, L.h * 0.40], [tN - 2.4, L.h * 0.76], [tN, L.h]]) l.push([z, enR ? yRampe(x, z) : h]);
    for (const [v, h] of [[-L.demi, L.h], [-L.demi + 0.6, L.h], [L.demi - 0.6, L.h], [L.demi, L.h], [L.tete, L.h], [L.pied, 0.2], [19 + e * 0.35, -0.35], [23 + e, L.eau], [27 + e, L.eau - L.gue], [35 + e, -2.2], [44 + e, -2.6], [100, -2.6], [SUD.eau, L.eau], [bordS(x), ySud(x)], [piedS(x), ySud(x)], [piedS(x) + 0.9, falaiseS(x)], [piedS(x) + 11, falaiseS(x) + 3]]) l.push([A + v, (v < 90 ? cale(v) : null) ?? h]);
    l.push([LIT.z1, null]);
    return l;
  };
  const nc = Xs.length, K = Xs.map(colonne), nl = K[0].length, Z = new Float64Array(nc * nl), H = new Float32Array(nc * nl);
  // (au nord et au sud, la grille suit les arêtes du grand terrain : aucune fente)
  const bord = (x, z) => { const u = (x - BORD) / PAS, i = Math.min(GRAND.n - 1, Math.floor(u + 1e-9)), t = u - i; return mix(forme(BORD + i * PAS, z), forme(BORD + (i + 1) * PAS, z), t); };
  for (let c = 0; c < nc; c++) for (let k = 0; k < nl; k++) { const [z, h] = K[c][k]; Z[c * nl + k] = z; H[c * nl + k] = h === null ? bord(Xs[c], z) : h; }
  // (la colonne d'un x : par cases d'un mètre)
  const n = GRAND.taille, CX = new Uint16Array(n + 1); for (let m = 0, c = 0; m <= n; m++) { while (c < nc - 2 && Xs[c + 1] <= BORD + m) c++; CX[m] = c; }
  Object.assign(LIT, { X: Float64Array.from(Xs), Z, H, nc, nl, CX });
}
export function terrainL(x, z) {
  const { X, Z, H, nc, nl, CX } = LIT;
  let c = CX[Math.max(0, Math.min(GRAND.taille, Math.floor(x - BORD)))]; while (c < nc - 2 && X[c + 1] <= x) c++;
  const t = Math.max(0, Math.min(1, (x - X[c]) / (X[c + 1] - X[c]))), a = c * nl, b = a + nl;
  let i = 0, j = nl - 1; // la ligne : z entre celles de i et de i + 1
  while (j - i > 1) { const m = (i + j) >> 1; if (Z[a + m] + (Z[b + m] - Z[a + m]) * t <= z) i = m; else j = m; }
  const zd = Z[a + i + 1] + (Z[b + i] - Z[a + i + 1]) * t, hd = H[a + i + 1] + (H[b + i] - H[a + i + 1]) * t; // (la diagonale)
  const k = z <= zd ? i : i + 1, zb = Z[a + k] + (Z[b + k] - Z[a + k]) * t, hb = H[a + k] + (H[b + k] - H[a + k]) * t, l = zd - zb;
  return Math.abs(l) < 1e-9 ? hd : hb + (hd - hb) * (z - zb) / l;
}
/* ---------------------------------------------------------------- la nationale (nationale.js)
   (Teddy, 29/12/2026 : « il faut que les routes aillent jusqu'au bout en version nationales avec du paysage et quand on
   arrive au bout ça fait une cinématique qui nous fait arriver dans l'autre sens. Les maisons se rarifient au bout des
   routes. ») La départementale ne s'arrête plus dans l'herbe à x = ±420 : au-delà de la dernière maison du bourg, des deux
   côtés, elle devient une nationale qui suit son vallon entre les collines, en courbes douces (rayon de 250 m au moins),
   monte et descend (6 % au plus), jusqu'à une crête à x = ±820 derrière laquelle elle disparaît. On y roule jusqu'à
   NATIONALE.fin ; au-delà, la cinématique. Son axe est une fonction de x : zRN(x), sa hauteur yRN(x), sa demi-chaussée
   demiRN(x) (3,5 m en ville, 4,6 ensuite : deux voies de 3,5 et leurs bandes dérasées).
   Deux bandes de grille fine, à la façon de LIT : de x = ±850 au bout du monde bâti (à l'ouest -231,8 ; à l'est 355,3,
   contre EST), de z = -77,3 à 139,1 ; une colonne tous les 5,15 m, dont les lignes suivent la route (la chaussée est une
   maille plate de la grille : ni dalle ni jour), l'accotement, le fossé (comblé devant les accès), puis le versant,
   qui rejoint les collines d'avant au bord des bandes. Les bords suivent les arêtes du grand terrain. PLATS : ce qu'on met à
   plat pour bâtir (une maison, une ferme) : [x, z, demi-largeur, demi-profondeur, hauteur au-dessus de la route]. */
export const NATIONALE = { O: -231.8181818181818, E: BORD + 78 * PAS, fin: 690, crete: 820, demi: 4.6, acc: 1.5, couloir: 56, z0: BORD + 50 * PAS, z1: BORD + 64 * PAS };
const COURBES_N = { E: [[395, 625, 34], [640, 870, -32]], O: [[262, 492, 36], [506, 736, -34]] };
export function zRN(x) {
  let z = 10;
  for (const [a, b, d] of x > 0 ? COURBES_N.E : COURBES_N.O) z += d * lisse((Math.abs(x) - a) / (b - a));
  return z;
}
// la courbure (1/m) : le marquage continu, les balises, la vitesse
export const courbureRN = x => (zRN(x + 6) - 2 * zRN(x) + zRN(x - 6)) / 36;
// le profil : des pentes, adoucies sur 44 m
const PENTES_N = { E: [[455, 560, 0.04], [645, 700, -0.02], [712, 820, 0.06], [820, 900, -0.06]], O: [[330, 420, 0.035], [470, 540, -0.02], [600, 655, 0.015], [712, 820, 0.06], [820, 900, -0.06]] };
const rampeN = (a, p) => { const u = (a + 22) / 44; return u <= 0 ? 0 : u >= 1 ? a * p : 22 * u * u * p; }; // (la pente p à partir de 0, prise en 44 m)
export function yRN(x) {
  let y = 0.03; const a = Math.abs(x);
  for (const [u, v, p] of x > 0 ? PENTES_N.E : PENTES_N.O) y += rampeN(a - u, p) - rampeN(a - v, p);
  return y;
}
export const demiRN = x => mix(3.5, NATIONALE.demi, lisse((x > 0 ? x - NATIONALE.E - 4 : NATIONALE.O - 4 - x) / 40));
export const surBande = (x, z) => (x < NATIONALE.O || x > NATIONALE.E) && Math.abs(x) < -BORD && z > NATIONALE.z0 && z < NATIONALE.z1;
// l'écart signé à l'axe, mesuré en travers de la route (vers le sud : positif)
export const ecartRN = (x, z) => { const p = (zRN(x + 1) - zRN(x - 1)) / 2; return (z - zRN(x)) / Math.sqrt(1 + p * p); };
export const surNationale = (x, z, m = 0) => (x < NATIONALE.O || x > NATIONALE.E) && Math.abs(x) < -BORD && Math.abs(ecartRN(x, z)) < demiRN(x) + m;
// les accès (x, côté -1 nord, 1 sud) : le fossé y est comblé
export const ACCES_N = [[-250, 1], [-271, -1], [-318, 1], [-412, -1], [-560, 1], [376, -1], [398, 1], [446, -1], [536, 1], [655, -1]];
export const PLATS_N = [
  [-250, 32, 9, 8, 0.1], [-271, -13, 9, 8, 0.3], [-318, 40, 9.5, 8.5, 0.5], [-412, -4, 21, 15, 0.9],
  [376, -12.5, 9, 8, 0.2], [398, 32, 9, 8, 0.3], [446, -13, 9.5, 8.5, 0.6], [536, 74, 22, 17, 1.4],
];
export const fosseN = (x, s) => { let f = 1; for (const [a, c] of ACCES_N) if (c === s) f = Math.min(f, lisse((Math.abs(x - a) - 4.5) / 6)); return f * lisse((x > 0 ? x - NATIONALE.E - 10 : NATIONALE.O - 10 - x) / 25); };
// la hauteur du terrain des bandes (hors de la chaussée, du fossé)
function formeN(x, z) {
  const N = NATIONALE, zA = zRN(x), yR = yRN(x), d = Math.abs(z - zA), E = z < zA ? zA - N.z0 : N.z1 - zA;
  const h0 = lisse((Math.hypot(x, z) - 192) / 150) * (14 + 34 * bruit(x * 0.007 + 3, z * 0.007 - 2) + 7 * bruit(x * 0.03, z * 0.03));
  const bosses = 0.9 * bruit(x * 0.045 + 9, z * 0.045 + 4) - 0.35; // (le vallon ondule un peu)
  let h = mix(yR + bosses * lisse((d - 14) / 14), h0, Math.pow(lisse((d - 17) / (E - 17)), 1.7));
  h = mix(forme(x, z), h, lisse((x > 0 ? x - N.E : N.O - x) / 60));
  for (const [px, pz, a, b, dy] of PLATS_N) {
    const e = Math.hypot(Math.max(0, Math.abs(x - px) - a), Math.max(0, Math.abs(z - pz) - b));
    if (e < 16) h = mix(yRN(px) + dy, h, lisse(e / 16));
  }
  return h;
}
export const BANDES = [];
{
  const N = NATIONALE, pas = PAS / 3, bordZ = (x, z) => { const u = (x - BORD) / PAS, i = Math.min(GRAND.n - 1, Math.floor(u + 1e-9)), t = u - i; return mix(forme(BORD + i * PAS, z), forme(BORD + (i + 1) * PAS, z), t); };
  const bordX = (x, z) => { const v = (z - BORD) / PAS, j = Math.min(GRAND.n - 1, Math.floor(v + 1e-9)), t = v - j; return mix(forme(x, BORD + j * PAS), forme(x, BORD + (j + 1) * PAS), t); };
  const LN = 10, LS = 13, FL = 6; // (lignes du versant nord, du versant sud ; de la demi-route : bord, accotement, fossé)
  for (const [i0, i1, cote] of [[0, 40, 'O'], [78, 110, 'E']]) {
    const nc = (i1 - i0) * 3 + 1, nl = LN + LS + 2 * FL, X = new Float64Array(nc), Z = new Float64Array(nc * nl), H = new Float32Array(nc * nl), cj = cote === 'O' ? nc - 1 : 0;
    for (let c = 0; c < nc; c++) {
      const x = X[c] = BORD + (i0 + c / 3) * PAS, zA = zRN(x), p = (zRN(x + 1) - zRN(x - 1)) / 2, k = Math.sqrt(1 + p * p), dm = demiRN(x), yR = yRN(x), L = [];
      const demi = s => { const f = fosseN(x, s), a = dm + N.acc; return [[dm, yR], [a, yR - 0.03], [a + 1.1, yR - 0.03 - 0.5 * f], [a + 1.7, yR - 0.03 - 0.52 * f], [a + 3.1, null], [14.5, null]].map(([v, h]) => { const z = zA + s * v * k; return [z, h === null ? mix(yR - 0.03, formeN(x, z), v > 14 ? 1 : 0.6) : h]; }); };
      const zn = zA - 14.5 * k, zs = zA + 14.5 * k;
      for (let q = 0; q < LN; q++) { const z = N.z0 + (zn - N.z0) * q / LN; L.push([z, q ? formeN(x, z) : bordZ(x, z)]); }
      L.push(...demi(-1).reverse(), ...demi(1));
      for (let q = 1; q <= LS; q++) { const z = zs + (N.z1 - zs) * q / LS; L.push([z, q < LS ? formeN(x, z) : bordZ(x, z)]); }
      if (c === cj) {
        // (contre le grand terrain ou la grille de l'est : une ligne sur chaque rangée, ses hauteurs sur l'arête)
        for (let j = 51; j < 64; j++) { const zj = BORD + j * PAS; let b = 1; for (let q = 1; q < nl - 1; q++) if (Math.abs(L[q][0] - zj) < Math.abs(L[b][0] - zj)) b = q; if (Math.abs(b - (nl - 1) / 2) > 1) L[b][0] = zj; }
        for (const l of L) l[1] = Math.max(bordX(x, l[0]), Math.abs(l[0] - zA) < dm + 0.01 ? yR : -9);
      }
      for (let q = 0; q < nl; q++) { Z[c * nl + q] = L[q][0]; H[c * nl + q] = L[q][1]; }
    }
    // (route : les lignes entre lesquelles est la chaussée ; bas : les deux lignes de l'accotement et du fossé, de chaque côté)
    BANDES.push({ cote, X, Z, H, nc, nl, pas, x0: X[0], x1: X[nc - 1], route: LN + FL - 1 });
  }
}
function terrainN(x, z) {
  const B = BANDES[x < 0 ? 0 : 1], { X, Z, H, nc, nl } = B, c = Math.min(nc - 2, Math.max(0, Math.floor((x - B.x0) / B.pas)));
  const t = Math.max(0, Math.min(1, (x - X[c]) / B.pas)), a = c * nl, b = a + nl;
  let i = 0, j = nl - 1;
  while (j - i > 1) { const m = (i + j) >> 1; if (Z[a + m] + (Z[b + m] - Z[a + m]) * t <= z) i = m; else j = m; }
  const zd = Z[a + i + 1] + (Z[b + i] - Z[a + i + 1]) * t, hd = H[a + i + 1] + (H[b + i] - H[a + i + 1]) * t; // (la diagonale)
  const k = z <= zd ? i : i + 1, zb = Z[a + k] + (Z[b + k] - Z[a + k]) * t, hb = H[a + k] + (H[b + k] - H[a + k]) * t, l = zd - zb;
  return Math.abs(l) < 1e-9 ? hd : hb + (hd - hb) * (z - zb) / l;
}
// ce que la nationale réserve (à part de reserve : le tirage du monde n'en sait rien) : la route et ses bords, les terrains
// bâtis ; ni arbre des collines ni balle de foin
export const aNationale = (x, z, m = 0) => surBande(x, z) && (Math.abs(ecartRN(x, z)) < 19 + m || PLATS_N.some(([px, pz, a, b]) => Math.abs(x - px) < a + 9 + m && Math.abs(z - pz) < b + 9 + m) || SOLS_NAT.some(q => x > q[0] - 5 - m && x < q[2] + 5 + m && z > q[1] - 5 - m && z < q[3] + 5 + m));
// les cours, les chemins, les vignes et les labours de la nationale : x0, z0, x1, z1, nature (nationale.js les range)
export const SOLS_NAT = [];
function chausseeNat(x, z) {
  for (let i = SOLS_NAT.length - 1; i >= 0; i--) { const c = SOLS_NAT[i]; if (c[4] && x > c[0] && x < c[2] && z > c[1] && z < c[3]) return c[4]; }
  const a = Math.abs(ecartRN(x, z)), d = demiRN(x);
  return a < d ? 'asphalte' : a < d + NATIONALE.acc ? 'gravier' : null;
}

// jusqu'où l'on entre dans l'eau : jusqu'aux genoux (LEVEE.gue), plus loin sur la cale ; dansCale : entre ses deux murs
const dansCale = x => x > LEVEE.cale.x0 && x < LEVEE.cale.x1;
export const zGue = x => dansCale(x) ? zAxe(x) + LEVEE.cale.v0 + (LEVEE.h - LEVEE.eau + LEVEE.gue) / LEVEE.cale.pente : zGreve(x) + 4;
// la profondeur de l'eau sous un point (0 : au sec)
// (y : la hauteur de qui demande ; sur le pont, au sec)
export const profondeur = (x, z, y) => z < 236 || y > LEVEE.eau + 1.6 ? 0 : Math.max(0, LEVEE.eau - terrain(x, z));
// ce que la Loire réserve : ni arbre des collines ni balle de foin (à part de reserve : le tirage du monde n'en sait rien)
export const aLoire = (x, z, m = 0) => z > (x > 140 && x < 182 ? 136 : Math.abs(x) < 200 ? 168 : 186) - m && z < zAxe(x) + LIT.vF + 9 + m;
// la nature du sol : l'enrobé clair entre ses rives pavées, les rampes et la cale pavées, la grève ; SOLS_L : les cours
export const SOLS_L = [];
function chausseeL(x, z, y) {
  if (surPont(x, z, y)) return Math.abs(x - PONT.x) < PONT.demi ? 'asphalte' : 'paves';
  for (let i = SOLS_L.length - 1; i >= 0; i--) { const c = SOLS_L[i]; if (x > c[0] && x < c[2] && z > c[1] && z < c[3]) return c[4]; }
  if (surRampe(x, z)) return z > LEVEE.zR - 4 ? 'paves' : null;
  const v = z - zAxe(x), a = Math.abs(v);
  if (dansCale(x) && v > 2.6 && v < 46) return 'paves';
  if (a < LEVEE.demi) return x < LEVEE.x0 - 5 || x > LEVEE.x1 + 5 ? 'gravier' : a < 2 ? 'asphalte' : 'paves';
  return (v > 19 && v < 40) || (v > 100 && v < 109) ? 'gravier' : null;
}

// Le terrain lui-même (et où l'on pose les arbres) : les triangles mêmes du terrain dessiné ; sous la voûte du tunnel de
// la Garenne (et sous ses têtes), la chaussée ; qui y est plus haut que GARENNE.etage (y) marche sur la colline au-dessus,
// ou sur le dessus d'une tête
export function terrain(x, z, y) {
  const E = EST;
  if (x > E.x0 && x < E.x1 && z > E.z0 && z < E.z1) return y > GARENNE.etage ? (dessusTete(x, z) ? GARENNE.haut : hautEst(x, z)) : sousVoute(x, z) ? GARENNE.y : hautEst(x, z);
  const Z = ZONE;
  if (x > Z.x0 && x < Z.x1 && z > Z.z0 && z < Z.z1) {
    const u = (x - Z.x0) / Z.pas, v = (z - Z.z0) / Z.pas, a = Math.min(Z.nx - 1, Math.floor(u)), b = Math.min(Z.nz - 1, Math.floor(v)), L = Z.nx + 1, k = b * L + a;
    return maille(GRILLE[k], GRILLE[k + 1], GRILLE[k + L], GRILLE[k + L + 1], u - a, v - b);
  }
  const N = NORD; // (la coopérative)
  if (x > N.x0 && x < N.x1 && z > N.z0 && z < N.z1) {
    const u = (x - N.x0) / N.pas, v = (z - N.z0) / N.pas, a = Math.min(N.nx - 1, Math.floor(u)), b = Math.min(N.nz - 1, Math.floor(v)), L = N.nx + 1, k = b * L + a;
    return maille(GRILLE_N[k], GRILLE_N[k + 1], GRILLE_N[k + L], GRILLE_N[k + L + 1], u - a, v - b);
  }
  if (z > LIT.z0 && z < LIT.z1) return terrainL(x, z); // (la Loire, la levée, la varenne)
  if (surBande(x, z)) return terrainN(x, z); // (la nationale, des deux côtés)
  if (x * x + z * z < 170 * 170) return 0; // au cœur du monde, tout est plat
  const u = (x - BORD) / PAS, v = (z - BORD) / PAS, i = Math.floor(u), j = Math.floor(v);
  if (i >= 0 && j >= 0 && i < GRAND.n && j < GRAND.n) return maille(sommetG(i, j), sommetG(i + 1, j), sommetG(i, j + 1), sommetG(i + 1, j + 1), u - i, v - j);
  const x0 = BORD + i * PAS, z0 = BORD + j * PAS;
  return maille(forme(x0, z0), forme(x0 + PAS, z0), forme(x0, z0 + PAS), forme(x0 + PAS, z0 + PAS), u - i, v - j);
}
// (27/12/2026, le lot du moteur) Les sommets du grand terrain, gardés à mesure qu'on les demande. Hors des grilles fines et
// à plus de 170 m du centre (la Croix-Verte, les collines), chaque lecture du sol refaisait quatre fois `forme` (les
// collines, les mises à plat, la route la plus proche) : 1,6 µs la lecture contre 0,14 ailleurs, et la suspension en fait
// seize par pas de conduite. `forme` ne dépend que de constantes du module : sa valeur ne change jamais.
function sommetG(i, j) {
  const k = j * (GRAND.n + 1) + i;
  let h = HAUT_G[k];
  if (h !== h) h = HAUT_G[k] = forme(BORD + i * PAS, BORD + j * PAS);
  return h;
}

/* ---------------------------------------------------------------- où l'on peut aller
   Partout, collines comprises (Teddy, 24/11/2026 : « on doit pouvoir aller partout, dans l'herbe et tout »), jusqu'à
   MONDE mètres du centre : au-delà, la brume, et plus rien à voir. Les obstacles sont dans collisions.js (les maisons du
   village du château, ses murs, les arbres des collines). SORTIE : le point permis le plus proche et la normale. */
export const MONDE = 470;
export const LARGE = VERGE - 0.8; // demi-largeur de la chaussée et de ses bas-côtés, de part et d'autre de l'axe de la route
// la cour du château et son allée (repère du château : x vers l'est, z vers le sud), en gravier
export const COUR = [[-10, -14, 10, 0.5], [-3.6, -30, 3.6, -14]];
export const SORTIE = { x: 0, z: 0, nx: 0, nz: 0 };
// (la Loire : on y entre jusqu'aux genoux, zGue ; un véhicule s'y arrête de même)
/* ---- les Caves du domaine (souterrain.js) : ce qui est creusé sous la falaise. e : { x0, z0, x1, z1, creux(x, z) : la
   distance à la roche, positive dans le vide, pente(x, z, S) : la direction qui en éloigne }. On y va jusqu'à r de la roche. */
let CREUX = null; const P_ROCHE = { x: 0, z: 0 };
export const creuser = e => { CREUX = e; };
const dansCreux = (x, z, r) => CREUX !== null && x > CREUX.x0 && x < CREUX.x1 && z > CREUX.z0 && z < CREUX.z1 && CREUX.creux(x, z) > r;
function ramenerCreux(x, z, r) {
  const C = CREUX; if (!C || x < C.x0 || x > C.x1 || z < C.z0 + 3.4 || z > C.z1 || C.creux(x, z) < -3) return false;
  const S = SORTIE; S.x = x; S.z = z;
  for (let i = 0; i < 5; i++) { const d = C.creux(S.x, S.z); if (d > r) break; C.pente(S.x, S.z, P_ROCHE); S.x += P_ROCHE.x * (r + 0.004 - d); S.z += P_ROCHE.z * (r + 0.004 - d); }
  S.nx = P_ROCHE.x; S.nz = P_ROCHE.z; return true;
}
// (la nationale : son couloir, jusqu'un peu après l'endroit où joue la cinématique)
const couloirN = (x, z, r) => Math.abs(x) < NATIONALE.fin + 34 - r && (x < NATIONALE.O || x > NATIONALE.E) && Math.abs(z - zRN(x)) < NATIONALE.couloir - r;
export function permis(x, z, r = 0) { return couloirN(x, z, r) || x * x + z * z < (MONDE - r) * (MONDE - r) && (z < 236 || z < zGue(x) - r || surPont(x, z, undefined, 0.5) || rive(x, z, r) || dansCreux(x, z, r)); }
// (la rive d'en face : de l'eau aux genoux au pied de la falaise)
const rive = (x, z, r) => x > SUD.x0 - 20 + r && x < SUD.x1 + 20 - r && z > zAxe(x) + SUD.gue && z < zAxe(x) + piedS(x) - r;
export function ramener(x, z, r) {
  if (z > 350 && ramenerCreux(x, z, r)) return Math.max(0, Math.hypot(SORTIE.x - x, SORTIE.z - z)); // (les Caves du domaine)
  const d = Math.hypot(x, z) || 1, k = (MONDE - r - 0.01) / d, S = SORTIE;
  // (sorti par le côté ou par le bout du couloir de la nationale : on y revient, si c'est plus près que le cercle)
  if (d >= MONDE - r && Math.abs(z - zRN(x)) < NATIONALE.couloir + 40) {
    const bx = NATIONALE.fin + 34 - r - 0.01, xc = Math.max(-bx, Math.min(bx, x)), zA = zRN(xc), w = NATIONALE.couloir - r - 0.01, zc = Math.max(zA - w, Math.min(zA + w, z)), e = Math.hypot(xc - x, zc - z);
    if (e < d - (MONDE - r)) { S.x = xc; S.z = zc; S.nx = e > 1e-6 ? (xc - x) / e : xc > 0 ? -1 : 1; S.nz = e > 1e-6 ? (zc - z) / e : 0; return e; }
  }
  if (d >= MONDE - r) { S.x = x * k; S.z = z * k; S.nx = -x / d; S.nz = -z / d; } else { S.x = x; S.z = z; S.nx = 0; S.nz = -1; }
  if (S.z > 236 && !permis(S.x, S.z, r)) {
    const A = zAxe(S.x), dp = S.x - PONT.x;
    if (Math.abs(dp) < PONT.bord + 2 && S.z > PONT.z0 + 12 && S.z < PONT.z1 - 10) { S.nx = dp > 0 ? -1 : 1; S.nz = 0; S.x = PONT.x - S.nx * (PONT.bord + 0.45); return Math.max(0, Math.hypot(S.x - x, S.z - z)); } // (le bord du pont)
    if (S.z > A + 66) { // (la rive d'en face : la falaise, l'eau, ses deux bouts)
      const xs = Math.max(SUD.x0 - 19.99 + r, Math.min(SUD.x1 + 19.99 - r, S.x)), a = zAxe(xs) + SUD.gue + 0.01, b = zAxe(xs) + piedS(xs) - r - 0.01;
      if (xs !== S.x) { S.nx = xs > S.x ? 1 : -1; S.nz = 0; } else S.nz = S.z < a ? 1 : -1;
      S.x = xs; S.z = Math.max(Math.min(a, b), Math.min(b, S.z)); return Math.max(0, Math.hypot(S.x - x, S.z - z));
    }
    // au bord de l'eau : tout droit vers la berge ; sorti de la cale par le côté (ses murs l'empêchent), on y revient
    const zb = zGue(S.x) - r - 0.01, C = LEVEE.cale, c = S.x <= C.x0 ? C.x0 : C.x1;
    if (S.z - zb > 1.5 && Math.abs(S.x - c) < 1.5 && S.z < zGue((C.x0 + C.x1) / 2) - r) { S.nx = c === C.x0 ? 1 : -1; S.nz = 0; S.x = c + S.nx * 0.01; }
    else { S.z = zb; S.nx = 0; S.nz = -1; }
  }
  return Math.max(0, Math.hypot(S.x - x, S.z - z));
}

// Ce que la route et le château réservent (pas d'arbre des collines, pas de balle de foin) : marge en mètres
export function reserve(x, z, marge = 0) {
  const C = CHATEAU;
  if (Math.hypot(x - C.x, z - C.z) < C.plateau + 12 + marge) return true;
  if (dansCoop(x, z, marge)) return true; // (la coopérative : son plateau, sa route, les vignes des adhérents)
  return procheRoute(x, z, VERGE + 6 + marge).d < VERGE + 6 + marge;
}
// la chaussée (pour la nature du sol) : 'asphalte' sur la route du château, 'paves' sur le tour, null ailleurs ; y : la
// hauteur de celui qui demande (sur la colline, au-dessus du tunnel de la Garenne, pas d'enrobé : sol)
export function chaussee(x, z, y) {
  const C = CHATEAU, d = Math.hypot(x - C.x, z - C.z);
  if (d < C.plateau + 2) {
    if (Math.abs(d - C.tour) < DEMI) return 'paves';
    const dx = x - C.x, dz = z - C.z;
    for (const [x0, z0, x1, z1] of COUR) if (dx > x0 && dx < x1 && dz > z0 && dz < z1) return 'gravier';
  }
  if (x > 40 && x < 330 && z > -130 && z < 12 && !(y > GARENNE.etage) && (surGarenne(x, z, 0.1) || sousVoute(x, z) || dansTranchee(x, z))) return 'asphalte'; // la route de la Garenne, son tunnel, ses tranchées
  if (x > BOITE_C.x0 && x < BOITE_C.x1 && z > BOITE_C.z0 && z < BOITE_C.z1) { const c = chausseeC(x, z); if (c) return c; } // (la coopérative)
  if (surBande(x, z)) return chausseeNat(x, z); // (la nationale : nationale.js)
  { const c = chausseeH(x, z); if (c) return c; } // (les hameaux : hameaux.js)
  if (z > LEVEE.zR - 10) { const c = chausseeL(x, z, y); if (c) return c; } // (la levée, ses rampes, la cale, la grève : loire.js)
  if (x > 50 && x < 178 && z > 33 && z < 136) { const c = chausseeB(x, z); if (c) return c; } // (le Clos du Bourg : clos.js)
  if (x > -3 && x < 45 && z > 13.4 && z < 111) for (let i = SOLS_I.length - 1; i >= 0; i--) { const c = SOLS_I[i]; if (x > c[0] && x < c[2] && z > c[1] && z < c[3]) return c[4]; } // (l'îlot des Vendangeurs : ilot.js)
  if (x > 184 && x < 326 && z > -112 && z < 80) { const c = chausseeZ(x, z); if (c) return c; } // (Solumatic aux Coteaux, le jardin du Presbytère : monde.js)
  if (x > 0 && x < 212 && z < 172 && (z > 12.9 || (x > 56 && x < 77 && z < -98 && z > -122))) { const c = chausseeS(x, z); if (c) return c; } // (les services de la commune : services.js)
  if (x > 56 && x < 156 && z < -74 && z > -188) { const c = chausseeN(x, z); if (c) return c; } // (les Hauts du Bourg, la Garenne : nord.js)
  if (x > ZONE.x1 + 30 || z > -60 && (x > -170 || x < -182)) return null;
  return procheRoute(x, z, DEMI + 0.4).d < DEMI + 0.2 ? 'asphalte' : null;
}
// la place partagée du boulevard du Midi (midi.js) : la conduite assistée et la croisière y roulent à v (m/s)
const PARTAGEE = { x0: -69.5, x1: -31, z0: 135.6, z1: 144.4, v: 4 };
// La vitesse à laquelle passer la bosse qu'on a devant soi (m/s ; Infinity : aucune), pour qui roule en (x, z) dans la
// direction (fx, fz) : on freine à `a` m/s² pour l'aborder à sa vitesse (ralentir), et on la garde jusqu'au bout (m : ce
// qui dépasse derrière, l'empattement). La conduite assistée (pilote.js) et les voitures de la départementale
// (vehicules.js) passent ainsi les ralentisseurs au pas.
export function vitesseBosse(x, z, fx, fz, a = 2.2, m = 3) {
  let v = Infinity;
  // (la placette des Grands Champs, une place partagée : on ralentit avant d'y entrer, on y roule au pas ; midi.js)
  { const P = PARTAGEE, dx = x < P.x0 ? (fx > 0.5 ? P.x0 - x : 99) : x > P.x1 ? (fx < -0.5 ? x - P.x1 : 99) : 0, dz = z < P.z0 ? (fz > 0.5 && x > P.x0 && x < P.x1 ? P.z0 - z : 99) : z > P.z1 ? 99 : 0, d = dx + dz; if (d < 40) v = Math.sqrt(P.v * P.v + 2 * a * d); }
  for (let i = 0; i < BOSSES.length; i++) {
    const b = BOSSES[i];
    if (!b.ralentir) continue;
    const dx = b.x - x, dz = b.z - z;
    if (dx > 60 || dx < -60 || dz > 60 || dz < -60) continue;
    const lo = dx * fx + dz * fz, la = dx * fz - dz * fx, ax = Math.abs(fx * b.sx + fz * b.sz);
    if (ax < 0.5 || Math.abs(la) > b.l / 2 + 1 || lo < -b.L / 2 - m) continue; // (en travers, à côté, ou passée)
    const d = lo - b.L / 2 - 1, vb = d <= 0 ? b.ralentir : Math.sqrt(b.ralentir * b.ralentir + 2 * a * d);
    if (vb < v) v = vb;
  }
  return v;
}
/* Les bosses du monde. Les ralentisseurs (marqués, annoncés par un panneau, passés au pas par la conduite assistée, les
   voitures et le car) : un plateau surélevé à chaque entrée du bourg sur la départementale, un devant la place (la rue de
   la place, le chemin de l'école), un dos-d'âne dans la rue du Clos des Varennes, un dos sur la route de la coopérative
   après les Caves-Blanches. Les autres, pour sauter : le dos du chemin des Grands Champs (en terre : la conduite assistée
   le passe doucement, le van est chargé), le tremplin du pré des Varennes (un talus qu'on prend vers l'est, au nord-est du
   Clos), la butte du pied de la colline du sud (une arête qu'on prend d'est en ouest ou d'ouest en est). */
{
  const i = 185, cap = Math.atan2(ROUTE_C.x[i + 4] - ROUTE_C.x[i - 4], ROUTE_C.z[i + 4] - ROUTE_C.z[i - 4]);
  bosse({ nom: 'bourg-ouest', profil: 'plateau', x: 8, z: 10, cap: Math.PI / 2, L: 9, l: 7.02, H: 0.12, rampe: 1.25, bord: 0.05, ralentir: 5, matiere: 'paves', marque: true, panneaux: 2 });
  bosse({ nom: 'bourg-est', profil: 'plateau', x: 143, z: 10, cap: Math.PI / 2, L: 9, l: 7.02, H: 0.12, rampe: 1.25, bord: 0.05, ralentir: 5, matiere: 'paves', marque: true, panneaux: 2 });
  bosse({ nom: 'place', profil: 'plateau', x: 95.25, z: -10, cap: 0, L: 7, l: 5.6, H: 0.11, rampe: 1.2, bord: 0.3, ralentir: 4.5, matiere: 'clair', marque: true, panneaux: 2 });
  bosse({ nom: 'clos', profil: 'dos', x: CLOS.x, z: -140.5, cap: Math.PI, L: 3.6, l: 2 * CLOS.demi, H: 0.11, bord: 0.3, ralentir: 4, matiere: 'enrobe', marque: true }); // (pas de panneau : il tombait à 5 m du lampadaire de l'entrée, dans l'axe du trottoir)
  bosse({ nom: 'cooperative', profil: 'dos', x: ROUTE_C.x[i], z: ROUTE_C.z[i], cap, L: 12, l: 2 * DEMI - 0.1, H: 0.42, bord: 0.35, ralentir: 6.5, matiere: 'enrobe', marque: true, panneaux: 2 });
  bosse({ nom: 'chemin', profil: 'dos', x: -55, z: 67, cap: 0, L: 9, l: 6.4, H: 0.36, bord: 0.9, ralentir: 4.5, matiere: 'terre', trace: [[-55, 13.5], [-55, 124.5]] });
  bosse({ nom: 'tremplin', profil: 'tremplin', x: 114, z: -136.5, cap: 1.9, L: 11.5, l: 7.5, H: 1.6, rampe: 4, bord: 2.2, matiere: 'herbe' });
  bosse({ nom: 'croix-verte', profil: 'dos', x: -128.5, z: 134, cap: Math.PI / 2, L: 3.6, l: 5.2, H: 0.11, bord: 0.3, ralentir: 4, matiere: 'enrobe', marque: true, panneaux: 2 }); // (27/12/2026 : la rue de la Croix-Verte n'est plus une impasse)
  bosse({ nom: 'butte', profil: 'crete', x: -30, z: 193, cap: Math.PI / 2, L: 22, l: 11, H: 1.8, bord: 3.5, matiere: 'herbe' });
  // (27/12/2026) la rue des Hauts, avant d'arriver sur la place par le parvis de la mairie (nord.js)
  bosse({ nom: 'hauts', profil: 'dos', x: 84.5, z: -104.6, cap: -0.29, L: 3.6, l: 5.6, H: 0.11, bord: 0.3, ralentir: 4, matiere: 'enrobe', marque: true, panneaux: 1, cote: 1.0, avant: 7.4 });
}
