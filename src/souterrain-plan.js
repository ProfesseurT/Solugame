// Le plan des Caves du domaine (souterrain.js) : les salles, la distance à la roche (creux), la voûte, les lampes et leur
// GLSL, le maillage de la roche, les points du contrat. Rien d'autre que des nombres : souterrain-decor.js, souterrain-vie.js
// et galerie.js s'en servent aussi (à part, pour que personne n'attende personne au chargement).
import * as THREE from 'three';
import { T, teinter } from './modeles.js';
import { zLevee, frontS, LEVEE } from './relief.js';
import { borne } from './outils.js';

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
  // (28/12/2026, Teddy : « manque d'endroits de travail [...] des tonneaux pour de l'élevage, des palox de bouteille aussi,
  // beaucoup beaucoup ») la rue des Tonneliers, au sud du dépôt, et ce qu'elle dessert : le chai d'élevage à l'ouest, la cave
  // des bouteilles à l'est (le même plan, en miroir autour de x = 3), l'atelier au bout
  rue: { x0: XP - 4, z0: 420, x1: XP + 4, z1: 466, a: 0.01, H: 6, Hn: 4.2, R: 4 },
  porteF: { x0: -6.5, z0: 442.4, x1: 0, z1: 449.6, a: 0.01, H: 5.2, Hn: 3.6, R: 3.6 },
  porteB: { x0: 6, z0: 442.4, x1: 12.5, z1: 449.6, a: 0.01, H: 5.2, Hn: 3.6, R: 3.6 },
  futs: { x0: -38, z0: 430, x1: -5, z1: 462, a: 3, H: 7.2, Hn: 4.2, R: 7 },
  tirage: { x0: 11, z0: 430, x1: 44, z1: 462, a: 3, H: 7.2, Hn: 4.2, R: 7 },
  atelier: { x0: -9, z0: 464, x1: 15, z1: 478, a: 3, H: 6.6, Hn: 4, R: 6 },
  // (les niches du petit train, le long de la voie : on ne les voit que de la voiture)
  mer: { x: -62.5, z: 389, r: 4.8, H: 5.2, Hn: 3, R: 4 }, gabare: { x: -89, z: 393.6, r: 4.9, H: 5.4, Hn: 3, R: 4 }, abri: { x: -86.8, z: 423.4, r: 4.9, H: 5, Hn: 3, R: 4 },
  pressoir: { x: -57.4, z: 431, r: 4.6, H: 5.4, Hn: 3, R: 4 }, cuvier: { x: -65, z: 421, r: 4.8, H: 5.6, Hn: 3, R: 4 }, eleve: { x: -58.4, z: 412.4, r: 4.5, H: 5, Hn: 3, R: 4 }, lattes: { x: -51.2, z: 421.6, r: 4.3, H: 5, Hn: 3, R: 4 },
  secrete: { pts: SECRET, l: 1.05, H: 2.45, Hn: 1.75, R: 1.0 },
  goutte: { x: 156, z: 387.5, r: 4, H: 4.2, Hn: 2.2, R: 3.4 },
  tresor: { x: 98, z: 395, r: 4.6, H: 4.6, Hn: 2.3, R: 4 },
};
// les piliers tournés, laissés par les carriers [x, z, rayon]
const PAS = 1, PAS_FIN = 0.55, FINES = ['secrete', 'goutte', 'tresor']; // (le pas du maillage : une grille commune, sans couture ; la galerie secrète a la sienne)
export const PILIERS = [[-1.2, 399.6, 1.05], [7.2, 399.6, 1.05], [-1.2, 410.4, 1.05], [7.2, 410.4, 1.05], [18.6, 396.4, 1.0], [18.6, 413.6, 1.0], [-16, 441.2, 0.9], [-32, 441.2, 0.9], [-16, 450.8, 0.9], [-32, 450.8, 0.9], [22, 441.2, 0.9], [38, 441.2, 0.9], [22, 450.8, 0.9], [38, 450.8, 0.9], [-39, 404.4, 0.95], [-46.5, 404.4, 0.95]];

const dRect = (s, x, z) => { const a = s.a || 0, qx = Math.abs(x - (s.x0 + s.x1) / 2) - (s.x1 - s.x0) / 2 + a, qz = Math.abs(z - (s.z0 + s.z1) / 2) - (s.z1 - s.z0) / 2 + a; return a - Math.min(Math.max(qx, qz), 0) - Math.hypot(Math.max(qx, 0), Math.max(qz, 0)); };
const dLigne = (P, x, z, ferme) => { let m = 1e9; const n = P.length - (ferme ? 0 : 1); for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % P.length], ux = b[0] - a[0], uz = b[1] - a[1], t = borne(((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz), 0, 1), dx = x - a[0] - ux * t, dz = z - a[1] - uz * t, d = dx * dx + dz * dz; if (d < m) m = d; } return Math.sqrt(m); };
const LS = Object.entries(SALLES).map(([nom, s]) => {
  s.nom = nom; s.fine = FINES.includes(nom); s.d = s.pts ? (x, z) => s.l - dLigne(s.pts, x, z, s.ferme) : s.r ? (x, z) => s.r - Math.hypot(x - s.x, z - s.z) : (x, z) => dRect(s, x, z);
  const P = s.pts ? s.pts.flatMap(([x, z]) => [[x - s.l, z - s.l], [x + s.l, z + s.l]]) : s.r ? [[s.x - s.r, s.z - s.r], [s.x + s.r, s.z + s.r]] : [[s.x0, s.z0], [s.x1, s.z1]];
  s.bb = [Math.min(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[0])), Math.max(...P.map(p => p[1]))];
  return s;
});
export const EMPRISE = { x0: Math.min(...LS.map(s => s.bb[0])) - 1.5, z0: ZF - 1.5, x1: Math.max(...LS.map(s => s.bb[2])) + 1.5, z1: Math.max(...LS.map(s => s.bb[3])) + 1.5 };
// la distance à la roche (positive dans le vide) ; loin de tout : -9
const vide = (x, z, gros) => {
  let m = -9;
  for (let i = 0; i < LS.length; i++) { const s = LS[i], b = s.bb; if ((gros && s.fine) || x < b[0] - 3 || x > b[2] + 3 || z < b[1] - 3 || z > b[3] + 3) continue; const d = s.d(x, z); if (d > m) m = d; }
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
export function voute(x, z, gros) {
  let h = 0, m = -9, hn = 2;
  for (let i = 0; i < LS.length; i++) { const s = LS[i], b = s.bb; if ((gros && s.fine) || x < b[0] - 1 || x > b[2] + 1 || z < b[1] - 1 || z > b[3] + 1) continue; const d = s.d(x, z); if (d > m) { m = d; hn = s.Hn; } if (d > -0.06) { const v = profil(s, d); if (v > h) h = v; } }
  return h || hn; // (un point du bord, coupé un peu dehors dans un angle rond : la naissance de la voûte, pas une pointe)
}
export const salleDe = (x, z) => { let m = -1, n = null; for (const s of LS) { const b = s.bb; if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) continue; const d = s.d(x, z); if (d > m) { m = d; n = s; } } return n && n.nom; };

/* ---------------------------------------------------------------- la lumière
   Chaque lampe : [x, y (du sol), z, portée, couleur, force, genre]. Une pièce ne calcule que celles qui l'atteignent. genre :
   'jour' s'éteint la nuit, 'fete' suit la fête (partie décimale de uLampes). Le GLSL est écrit ici, modeles.js ne fait que
   le poser (b.corps). */
const VIOLETTE = [0.66, 0.34, 1.0], MINEUR = [1.0, 0.78, 0.56], FROIDE = [0.84, 0.92, 1.0], CHAUD = [1.0, 0.8, 0.56], AMBRE = [1.0, 0.68, 0.38], BLANCHE = [1.0, 0.92, 0.8], JOUR = [0.75, 0.88, 1.0], FROID = [0.5, 0.72, 0.9], ROSE = [1.0, 0.36, 0.5], BLEUE = [0.36, 0.5, 1.0];
export const LAMPES = [
  [XP, 3.2, ZF - 1, 15, JOUR, 2.6, 'jour'], [XP, 4.6, 365, 11, CHAUD, 1.5], [XP, 4.6, 377, 13, CHAUD, 1.6],
  [-10.5, 5.2, 396, 15, BLANCHE, 1.8], [-10.5, 5.2, 412, 15, BLANCHE, 1.8], [3, 6.2, 405, 17, CHAUD, 2.0], [16, 5.2, 404.5, 14, CHAUD, 1.7], [3, 5.6, 392, 12, CHAUD, 1.2], [3, 5.6, 418.5, 12, CHAUD, 1.3], [16, 4.9, 415.6, 12, CHAUD, 1.5], [17, 4.9, 393, 11, CHAUD, 1.3],
  [15, 3.3, 374.5, 9.5, AMBRE, 1.7], [25, 3.3, 374.5, 9.5, AMBRE, 1.7], [18.8, 3.0, 385.5, 7, AMBRE, 1.1],
  [29.5, 3.9, 405, 12, CHAUD, 1.6],
  [50, 7.0, 392.5, 18, CHAUD, 2.3], [50, 7.0, 404.5, 18, CHAUD, 2.3], [50, 7.0, 416.5, 18, CHAUD, 2.3], [62.2, 2.4, 396.3, 8, AMBRE, 1.9], [39.4, 2.2, 394, 6, AMBRE, 0.8], [50, 3.6, 384.6, 11, CHAUD, 1.8],
  // (la fête : la voûte prise par en dessous, une couleur par pile)
  [37.6, 4.4, 389.5, 15, ROSE, 2.7, 'fete'], [62.4, 4.4, 389.5, 15, BLEUE, 3.3, 'fete'], [37.6, 4.4, 411.2, 15, VIOLETTE, 3.0, 'fete'], [62.4, 4.4, 411.2, 15, ROSE, 2.7, 'fete'], [50, 5.4, 423.5, 15, BLEUE, 2.9, 'fete'], [50, 8.6, 400.5, 13, VIOLETTE, 2.2, 'fete'],
  [50, 5.2, 384.6, 12, ROSE, 2.1, 'fete'], [44, 5.0, 390, 14, BLEUE, 3.1, 'fete'], [57, 5.0, 390, 14, AMBRE, 2.5, 'fete'], [45, 4.6, 399, 12, ROSE, 2.2, 'fete'], [57, 4.6, 400, 12, BLEUE, 2.6, 'fete'],
  [-21, 3.4, 404.5, 10, CHAUD, 1.5], [-33, 4.6, 398, 13, CHAUD, 1.8], [-46, 4.6, 398, 13, CHAUD, 1.7], [-39, 4.6, 411, 14, CHAUD, 1.8],
  [-59, 2.7, 396.6, 9, MINEUR, 1.0], [-73, 3.6, 386, 11, FROIDE, 1.5], [-88, 2.7, 387.6, 9, MINEUR, 0.95], [-104, 6.2, 400, 17, FROIDE, 1.9], [-104, 5.4, 411, 14, MINEUR, 1.4], [-93, 2.7, 426, 9, MINEUR, 1.0], [-78, 4.0, 438, 13, FROID, 2.6], [-60, 2.7, 424.6, 9, MINEUR, 1.0],
  // (au ras du sol, contre la roche : des lampes qui éclairent le mur de bas en haut, au pied des piles et des piliers)
  [37.6, 0.5, 394, 7, AMBRE, 2.2], [37.6, 0.5, 414.5, 7, AMBRE, 2.2], [62.6, 0.5, 406.4, 7, AMBRE, 2.2], [62.6, 0.5, 416, 7, AMBRE, 2.2], [50, 0.5, 424.8, 8, AMBRE, 2.2], [50, 5.0, 387.6, 10, CHAUD, 1.7],
  [-15.6, 0.5, 406.6, 7, AMBRE, 2.0], [-9, 0.5, 389.2, 6.5, AMBRE, 1.7], [-1.2, 0.5, 398.2, 6, AMBRE, 1.6], [7.2, 0.5, 411.8, 6, AMBRE, 1.6], [21.6, 0.5, 407.8, 6.5, AMBRE, 1.8],
  [-50, 0.5, 404, 7, AMBRE, 2.0], [-31.4, 0.5, 415.6, 7, AMBRE, 1.9], [-110.6, 0.5, 404.6, 8, AMBRE, 2.2], [-76, 0.5, 382.6, 6, AMBRE, 1.8],
  [-0.2, 2.5, 362, 5, AMBRE, 0.9], [6.2, 2.5, 362, 5, AMBRE, 0.9], [-0.2, 2.5, 370, 5, AMBRE, 0.9], [6.2, 2.5, 370, 5, AMBRE, 0.9], [-0.2, 2.5, 378, 5, AMBRE, 0.9], [6.2, 2.5, 378, 5, AMBRE, 0.9], // (les lanternes de la galerie d'entrée)
  // (28/12/2026 : la rue, le chai d'élevage, la cave des bouteilles, l'atelier)
  [XP, 4.9, 428, 12, BLANCHE, 1.6], [XP, 4.9, 437, 12, BLANCHE, 1.6], [XP, 4.9, 446, 13, BLANCHE, 1.8], [XP, 4.9, 456.5, 12, BLANCHE, 1.6],
  [-11.5, 5.0, 446, 14, CHAUD, 1.8], [-22.5, 5.2, 446, 15, CHAUD, 1.8], [-33, 5.0, 446, 13, CHAUD, 1.7], [-13, 5.0, 434.8, 13, AMBRE, 1.7], [-29, 5.0, 434.8, 13, AMBRE, 1.7], [-13, 5.0, 457.2, 13, AMBRE, 1.7], [-29, 5.0, 457.2, 13, AMBRE, 1.7], [-6.2, 0.5, 440.6, 7, AMBRE, 2.0], [-6.2, 0.5, 451.4, 7, AMBRE, 2.0], [-32, 0.5, 442.6, 6, AMBRE, 1.6], [-16, 0.5, 449.4, 6, AMBRE, 1.6],
  [17.5, 5.0, 446, 14, BLANCHE, 1.8], [28.5, 5.2, 446, 15, BLANCHE, 1.9], [39, 5.0, 446, 13, BLANCHE, 1.8], [19, 5.0, 434.8, 13, CHAUD, 1.7], [35, 5.0, 434.8, 13, CHAUD, 1.7], [19, 5.0, 457.2, 13, CHAUD, 1.7], [35, 5.0, 457.2, 13, CHAUD, 1.7], [12.2, 0.5, 440.6, 7, AMBRE, 2.0], [12.2, 0.5, 451.4, 7, AMBRE, 2.0], [38, 0.5, 442.6, 6, AMBRE, 1.6], [22, 0.5, 449.4, 6, AMBRE, 1.6],
  [-3.6, 4.5, 471, 13, BLANCHE, 2.0], [XP, 4.8, 470, 12, BLANCHE, 1.6], [9.6, 4.5, 471, 13, BLANCHE, 2.0],
  // (les niches du petit train)
  [-62.5, 3.4, 388.6, 9, FROIDE, 1.7], [-89, 3.5, 394.2, 9, CHAUD, 1.7], [-86.8, 3.3, 423, 9, CHAUD, 1.6], [-57.4, 3.5, 431, 9, CHAUD, 1.8], [-65, 3.6, 420.8, 9, CHAUD, 1.8], [-58.4, 3.3, 412, 8.5, AMBRE, 1.8], [-51.2, 3.3, 422, 8.5, CHAUD, 1.8],
  [156, 1.4, 390, 6, FROID, 0.9], [98, 2.4, 396.8, 7.5, AMBRE, 1.9, 'tresor'],
];
// (la dernière colonne : la pénombre de la pièce, sa teinte ; le dépôt chaud, la mine plus sombre et froide)
const DEP = [0.46, 0.38, 0.30], MINE = [0.20, 0.22, 0.25], PIECES = [['rue', -1.6, 423, 7.6, 464.4, [0.38, 0.34, 0.29]], ['futs', -40, 428, -1.6, 463.6, [0.36, 0.28, 0.20]], ['tirage', 7.6, 428, 46, 463.6, [0.36, 0.33, 0.29]], ['atelier', -11, 463.6, 17, 481, [0.42, 0.38, 0.33]], ['entree', -1, 354, 7, 384.5, [0.42, 0.36, 0.29]], ['chais', 10, 365, 31, 384.5, [0.34, 0.25, 0.17]], ['depot', -18, 384.5, 24, 423, DEP], ['galerieE', 24, 400, 36, 410, [0.32, 0.26, 0.21]], ['salle', 35, 378, 64.6, 427, [0.34, 0.28, 0.25]], ['galerieO', -25.4, 400, -18, 410, [0.26, 0.24, 0.22]], ['gare', -54, 391, -25.4, 418, [0.32, 0.30, 0.28]], ['bN', -92, 378, -54, 398, MINE], ['carriere', -115, 378, -92, 422, MINE], ['bS', -92, 398, -46.4, 445, MINE], ['bC', -115, 422, -92, 445, MINE], ['tresor', 92, 388, 104, 401], ['secrete', 64.6, 360, 200, 400]];
const f2 = n => n.toFixed(2), GENRES = ['', 'jour', 'fete', 'tresor'];
// La lumière des Caves est calculée au SOMMET (27/12/2026) : le shader de sommets fait la somme des lampes de sa pièce, en
// une boucle sur la texture des lampes (chaque pièce y a sa tranche), et passe au pixel trois varyings : la
// lumière reçue et la part du dedans (cl_vE), sa direction moyenne (cl_vD), la pénombre de la pièce (cl_vF). Le pixel n'a
// plus qu'un produit scalaire. Ce calcul était dans chaque programme de pixels du jeu : la carte graphique mettait des
// minutes à les compiler. La maille de la roche fait 1 m : assez pour la flaque d'une lampe.
const pres = (p, l) => { const dx = Math.max(p[1] - l[0], 0, l[0] - p[3]), dz = Math.max(p[2] - l[2], 0, l[2] - p[4]); return dx * dx + dz * dz < l[3] * l[3] * 0.8; };
const TRANCHES = (() => { let n = 0; const ids = [], P = PIECES.map(p => { const L = LAMPES.map((l, i) => i).filter(i => pres(p, LAMPES[i])), a = n; ids.push(...L); n += L.length; return { p, a, b: n }; }); return { ids, P }; })();
// les lampes de chaque pièce à la suite, dans une petite texture de nombres (deux lignes : la place et la portée au carré ; la
// couleur et le genre) : écrites en tableaux dans le code, elles allongeaient la compilation de tous les programmes du jeu.
// clone : three.js copie les uniformes de chaque matière, celle-ci reste la même pour toutes.
function table() {
  const n = Math.max(TRANCHES.ids.length, TRANCHES.P.length), D = new Float32Array(n * 20);
  TRANCHES.ids.forEach((k, i) => { const l = LAMPES[k]; D.set([l[0], YS + l[1], l[2], l[3] * l[3]], i * 4); D.set([...l[4].map(v => v * l[5] * 3.6), GENRES.indexOf(l[6] || '')], (n + i) * 4); });
  // (31/12/2026 : les salles aussi, [x0, x1, z0, z1], ses lampes, son fond. Écrites en tests l'un après l'autre dans le shader de
  // sommets, elles coûtaient 0,3 s de compilation à chaque programme du jeu, 0,7 à ceux des personnages)
  TRANCHES.P.forEach(({ p, a, b }, i) => { D.set([p[1], p[3], p[2], p[4]].map(v => +f2(v)), (2 * n + i) * 4); D.set([a, b], (3 * n + i) * 4); D.set((p[5] || [0.02, 0.022, 0.03]).map(v => +v.toFixed(3)), (4 * n + i) * 4); });
  const t = new THREE.DataTexture(D, n, 5, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; t.clone = () => t; return t;
}
// boites : [[min, max], ...] ; decl : dans les deux shaders ; sommetPars, sommet : le shader de sommets ; pixel : cl_l
export function glsl(boites) {
  const v3 = p => `vec3( ${p.map(f2).join(', ')} )`;
  return {
    tex: table(),
    decl: 'varying vec4 cl_vE; varying vec3 cl_vD, cl_vF;',
    sommetPars: `uniform float uLampes; uniform float toneMappingExposure;
uniform highp sampler2D tCaves;`,
    sommet: expo => `cl_vE = vec4( 0.0 ); cl_vD = cl_vF = vec3( 0.0 );
{ vec3 p = ( vec4( mvPosition.xyz - viewMatrix[ 3 ].xyz, 0.0 ) * viewMatrix ).xyz;
  if ( ${boites.map(b => `( all( greaterThan( p, ${v3(b[0])} ) ) && all( lessThan( p, ${v3(b[1])} ) ) )`).join(' || ')} ) {
    vec3 f = vec3( 0.42, 0.36, 0.29 ); int i0 = 0, i1 = 0;
for ( int j = 0; j < ${TRANCHES.P.length}; j ++ ) { vec4 b = texelFetch( tCaves, ivec2( j, 2 ), 0 ); if ( p.x > b.x && p.x < b.y && p.z > b.z && p.z < b.w ) { vec4 t = texelFetch( tCaves, ivec2( j, 3 ), 0 ); i0 = int( t.x ); i1 = int( t.y ); f = texelFetch( tCaves, ivec2( j, 4 ), 0 ).rgb; break; } }
    float u = uLampes, fe = p.x > 35.0 ? fract( u ) : 0.0, s = 0.0; vec3 a = vec3( 0.0 ), D = vec3( 0.0 );
    vec4 g = vec4( ( 0.45 + 0.55 * step( 0.5, mod( floor( u ), 2.0 ) ) ) * ( 1.0 - 0.5 * fe ), 1.0 - 0.94 * clamp( toneMappingExposure - ${expo}, 0.0, 1.0 ), fract( u ), step( 0.5, mod( floor( u / 2.0 ), 2.0 ) ) );
    for ( int i = i0; i < i1; i ++ ) {
      vec4 l = texelFetch( tCaves, ivec2( i, 0 ), 0 ), c = texelFetch( tCaves, ivec2( i, 1 ), 0 ); vec3 d = l.xyz - p; float q = dot( d, d );
      if ( q < l.w ) { float w = 1.0 - q / l.w; w = w * w / ( 1.0 + q * 0.09 ) * dot( g, vec4( equal( vec4( c.w ), vec4( 0.0, 1.0, 2.0, 3.0 ) ) ) ); a += c.rgb * w; w *= c.r + c.g + c.b; s += w; D += d * ( w * inversesqrt( q + 0.01 ) ); }
    }
    cl_vE = vec4( a, 1.0 ); cl_vD = D / max( s, 1e-4 ); cl_vF = f * ( 1.0 - 0.5 * fe ); // (la fête : la salle baisse)
  } }`,
    // (la lampe du téléphone : un cône devant la caméra, au pixel)
    // (29/12/2026 : l'ombre portée, lue dans la carte d'ombre, dont la lumière tombe alors de la voûte, main.js placerLumiere ; sur ce
    // qui regarde vers le haut seulement : elle rase les murs. uLampes + 8 : la carte est celle des Caves)
    pixel: `float cl_om = 1.0;
#ifdef CL_NIVEAU
#if CL_NIVEAU > 1 && defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
    if ( receiveShadow && uLampes >= 8.0 && cl_n.y > 0.25 ) cl_om = mix( 1.0, mix( 0.34, 1.0, getShadow( directionalShadowMap[ 0 ], directionalLightShadows[ 0 ].shadowMapSize, directionalLightShadows[ 0 ].shadowIntensity, directionalLightShadows[ 0 ].shadowBias, directionalLightShadows[ 0 ].shadowRadius, vDirectionalShadowCoord[ 0 ] ) ), smoothstep( 0.25, 0.7, cl_n.y ) );
#endif
#endif
    cl_l = cl_vF * ( 0.93 + 0.1 * cl_n.y ) * ( 0.45 + 0.55 * cl_om ) + cl_vE.rgb * cl_om * ( 0.22 + 0.78 * max( dot( cl_n, cl_vD ), 0.0 ) + 0.2 * ( 1.0 - length( cl_vD ) ) );
    if ( mod( uLampes, 8.0 ) >= 4.0 ) { float q = dot( vViewPosition, vViewPosition ); cl_l += vec3( 1.0, 0.95, 0.86 ) * ( ( 3.1 * smoothstep( 0.80, 0.97, vViewPosition.z * inversesqrt( q ) ) + 0.10 ) / ( 1.0 + q * 0.028 ) * ( 0.4 + 0.6 * max( dot( geometryNormal, normalize( vViewPosition ) ), 0.0 ) ) ); }
#ifdef CL_NIVEAU
#if defined( CL_ROCHE ) || CL_NIVEAU > 1
    // (ce qui est mouillé, un silex, un bois ciré, le verre, le fer (cl_mou) : l'éclat de la lampe la plus forte, d'après la direction moyenne calculée au sommet)
    if ( cl_mou > 0.02 ) { vec3 v = ( vec4( normalize( vViewPosition ), 0.0 ) * viewMatrix ).xyz, h = normalize( v + normalize( cl_vD + vec3( 0.0, 1e-3, 0.0 ) ) ); totalEmissiveRadiance += cl_vE.rgb * ( cl_mou * length( cl_vD ) * ( 0.4 * pow( max( dot( cl_n, h ), 0.0 ), 48.0 ) + 0.05 * pow( 1.0 - max( dot( cl_n, v ), 0.0 ), 3.0 ) ) ); }
#endif
#endif
    `,
  };
}

/* ---------------------------------------------------------------- le maillage de la roche
   Une grille par salle ; chaque case du vide est découpée au bord (marching squares) : un morceau de sol, un de voûte, et un
   pan de mur entre les deux. Une case revient à la salle où elle est la plus profonde. */
const ROCHE = [new THREE.Color('#e2d3ba'), new THREE.Color('#d3c0a4'), new THREE.Color('#ebdfca')], SOLC = new THREE.Color('#d6c4a8'), PLAT = new THREE.Color('#dccbb1');
const grain = (x, y, z) => 0.5 * Math.sin(x * 1.31 + z * 0.77 + y * 0.6) + 0.3 * Math.sin(x * 2.9 - z * 2.3 + y * 1.7) + 0.2 * Math.sin(z * 4.7 + x * 3.9 - y * 2.9);
export function roche(noms) {
  const pos = [], nor = [], cols = [], types = [], cc = new THREE.Color(), g = { x: 0, z: 0 };
  const v = (x, y, z, nx, ny, nz, c, k, ty) => { pos.push(x, y, z); nor.push(nx, ny, nz); cols.push(c.r * k, c.g * k, c.b * k); types.push(ty); };
  const lit = y => ROCHE[Math.floor((y - YS) / 0.92 + 40) % 3]; // (les bancs de pierre, d'une teinte à l'autre)
  for (const nom of noms) {
    const s = SALLES[nom], fine = FINES.includes(nom), p = fine ? PAS_FIN : PAS, b = s.bb, x0 = Math.floor((b[0] - EMPRISE.x0) / p - 1) * p + EMPRISE.x0, z0 = Math.floor((b[1] - EMPRISE.z0) / p - 1) * p + EMPRISE.z0, nx = Math.ceil((b[2] - b[0]) / p) + 3, nz = Math.ceil((b[3] - b[1]) / p) + 3, D = new Float32Array((nx + 1) * (nz + 1));
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) D[j * (nx + 1) + i] = vide(x0 + i * p, z0 + j * p, !fine);
    const haut = (x, z, d) => { const h = voute(x, z, !fine); return YS + h + (d > 0.05 ? 0.13 * grain(x, h, z) * Math.min(1, d) : 0); };
    const nVoute = (x, z, S) => { const e = 0.2, a = voute(x + e, z) - voute(x - e, z), c = voute(x, z + e) - voute(x, z - e), l = Math.hypot(a, c, 2 * e); S[0] = a / l; S[1] = -2 * e / l; S[2] = c / l; return S; }, N = [0, 0, 0];
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const q = [j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i], d = q.map(k => D[k]); if (d.every(k => k <= 0)) continue;
      const xm = x0 + (i + 0.5) * p, zm = z0 + (j + 0.5) * p; { let m = -9, n = null; for (const t of LS) { const bb = t.bb; if (fine !== t.fine) { if (fine && t.d(xm, zm) > 0.1) { n = null; m = 99; break; } continue; } if (xm < bb[0] - 2 || xm > bb[2] + 2 || zm < bb[1] - 2 || zm > bb[3] + 2) continue; const e = t.d(xm, zm); if (e > m) { m = e; n = t; } } if (n !== s) continue; }
      const cx = [x0 + i * p, x0 + (i + 1) * p, x0 + (i + 1) * p, x0 + i * p], cz = [z0 + j * p, z0 + j * p, z0 + (j + 1) * p, z0 + (j + 1) * p], P = [], M = [];
      for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; if (d[k] > 0) P.push([cx[k], cz[k], d[k]]); if (d[k] > 0 !== d[n] > 0) { const t = d[k] / (d[k] - d[n]), w = [cx[k] + (cx[n] - cx[k]) * t, cz[k] + (cz[n] - cz[k]) * t, 0]; P.push(w); M.push(w); } }
      const F = P.map(([x, z, e]) => { const y = haut(x, z, e); nVoute(x, z, N); return [x, z, e, y, N[0], N[1], N[2]]; });
      for (let k = 1; k < P.length - 1; k++) {
        for (const w of [F[0], F[k + 1], F[k]]) v(w[0], YS, w[1], 0, 1, 0, SOLC, 0.6 + 0.4 * Math.min(1, w[2] / 1.7), T.roche);
        for (const w of [F[0], F[k], F[k + 1]]) v(w[0], w[3], w[1], w[4], w[5], w[6], PLAT, 0.8 + 0.2 * Math.min(1, w[2] / 2), T.roche);
      }
      // le mur : de bas en haut, des bancs de 1,1 m ; il ondule, jamais au ras du sol ni de la voûte
      for (let m = 0; m + 1 < M.length; m += 2) {
        let [a, c] = [M[m], M[m + 1]]; penteV((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, g);
        if (nom === 'entree' && g.z > 0.7 && a[1] < ZF + 0.3 && c[1] < ZF + 0.3) continue; // (29/12/2026 : le bout du portail est ouvert ; une paroi le bouchait, vue de dedans)
        if (nom === 'salle' && a[0] > 62.5 && Math.abs((a[1] + c[1]) / 2 - 383.4) < 1.6) continue; // (la porte de la galerie murée : galerie.js la referme de moellons)
        if ((c[0] - a[0]) * g.z - (c[1] - a[1]) * g.x < 0) [a, c] = [c, a];
        // (une colonne ne dépend que de son point : deux cases voisines ont la même, aucune fente entre elles)
        const col = w => { const G = penteV(w[0], w[1], { x: 0, z: 0 }), h = haut(w[0], w[1], 0) - YS, L = [], pt = y => { const e = y > 0 && y < h ? 0.1 * (0.6 + grain(w[0], YS + y, w[1])) : 0; L.push([w[0] + G.x * e, YS + y, w[1] + G.z * e, G.x, G.z, y ? 0.94 : 0.62]); }; for (let y = 0; y < h - 0.6; y += 1.1) pt(y); pt(h); return L; };
        const A = col(a), Z = col(c), tri = L => { cc.copy(ROCHE[Math.round((Math.min(L[0][1], L[1][1], L[2][1]) - YS) / 1.1) % 3]); for (const w of L) v(w[0], w[1], w[2], w[3], 0.05, w[4], cc, w[5], T.roche); };
        for (let r = 0, t = 0; r < A.length - 1 || t < Z.length - 1;) { if (t === Z.length - 1 || (r < A.length - 1 && A[r + 1][1] < Z[t + 1][1])) { tri([A[r], Z[t], A[r + 1]]); r++; } else { tri([A[r], Z[t], Z[t + 1]]); t++; } }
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
export const XO = -6.6, XE = 11.2, TOUR = [[XP, 385.4], [0.4, 388.2], [-3.4, 390.2], [XO, 393.6], [XO, 405], [XO, 412.4], [-3.8, 416.2], [XP, 417.2], [7.8, 415.6], [XE, 412.4], [XE, 405], [XE, 396.4], [9.9, 391.6], [6, 388.6], [XP, 385.4]];
export const zQ = x => +(zLevee(x) + 121.4).toFixed(2);
const PLACES = [-14.8].flatMap(x => [398, 399.6, 401.2].flatMap(z => [0, 0.78].map(y => ({ x, z, y: YS + y, h: -Math.PI / 2 }))));
export const POINTS = {
  approche: { x: XP, z: 351.2, h: 0 }, stock: { x: XO, z: 411, h: 0 }, sortie: { x: XP, z: 351.2, h: Math.PI },
  palox: PLACES, paloxNeufs: PLACES.map(p => ({ ...p, z: p.z + 7.4 })), chariot: { x: -12.6, z: 394.4, h: 0 }, boutons: { dehors: { x: XP + 4.7, z: ZF - 1.7 }, dedans: { x: XP + 3.52, z: 363.6 } }, gardien: { x: -10.4, z: 390.6, h: Math.PI / 2 },
};
export const net = L => L.map(g => { if (g.index) g = g.toNonIndexed(); if (g.attributes.uv) g.deleteAttribute('uv'); if (!g.attributes.aMat) teinter(g, '#ffffff'); return g; });
