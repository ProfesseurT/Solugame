// Le camion de mise en bouteille à domicile (mission 6 ; 27/12/2026) : « L'Embouteillade », un nom inventé (aucune entreprise
// de ce nom trouvée le 27/12/2026). Un semi : le tracteur est le camion du jeu (engins.js : camionConduit), la remorque est à
// nous : une caisse canard à bas crème dont le flanc gauche s'ouvre (le haut se lève en auvent, le bas se couche en
// passerelle, ses béquilles et son escalier), et dedans la ligne : la table des bouteilles vides, le tapis, la rinceuse
// qui retourne les bouteilles, la tireuse (32 becs en rond sous sa cuve), la boucheuse, la table de sortie.
// Repère de la remorque : l'origine au sol, sous le milieu de ses essieux ; +z vers le tracteur, le pivot d'attelage en z = L6 ;
// le flanc qui s'ouvre est du côté -x. Fiche : .claude/rules/embouteilleuse.md
import * as THREE from 'three';
import { B, C, T, MAT, fusion, teinter, compacter, indexer, texturePeinte, RENDU } from './modeles.js';
import { Atelier, bloc, barre, roue, camionConduit, geoBouteille, immat, feuxDomaine, gyrophare, fixe } from './engins.js';
import { lisse, borne, angle } from './outils.js';

export const NOM6 = { grand: "L'Embouteillade", petit: 'Mise en bouteille à domicile' };
const CANARD = '#1f6f78', CREME = '#f3ead6', OCRE = '#d9a23a', INOX = '#a3aab2', INOX2 = '#757c85', NOIR = '#1d1f23', SOMBRE = '#2b2d32';
const L6 = 6.3, ZK = -1.42;               // (du milieu des essieux au pivot ; le pivot, dans le repère du tracteur)
const Z0 = -2.0, Z1 = 9.1, X = 1.25, Y0 = 1.2, Y1 = 3.78; // la caisse
const O0 = -1.55, O1 = 8.7;               // l'ouverture du flanc
const YB = 2.02, PAS = 0.14;              // le dessus du tapis ; d'une bouteille à la suivante
const RIN = { z: 6.1, n: 20 }, TIR = { z: 3.6, n: 32 }, BOU = { z: 1.55, n: 12 };
for (const m of [RIN, TIR, BOU]) m.r = m.n * PAS / (2 * Math.PI);
const ENTREE = 8.1, SORTIE = -0.75;

/* le trajet d'une bouteille : tout droit le long du tapis, un demi-tour devant chaque machine (du côté ouvert) ; tous les
   2 cm : x, z, la bascule de la rinceuse, la montée sous les becs */
const DS = 0.02, TRAJET = (() => {
  const P = [], M = {};
  let z = ENTREE;
  const pt = (x, z, inv = 0, y = 0) => P.push(x, z, inv, y);
  for (const [nom, m] of [['rin', RIN], ['tir', TIR], ['bou', BOU]]) {
    for (; z > m.z + m.r; z -= DS) pt(0, z);
    M[nom] = P.length / 4 * DS;
    const n = Math.round(Math.PI * m.r / DS);
    for (let i = 0; i <= n; i++) {
      const a = Math.PI * i / n, u = i / n, bord = Math.min(1, u / 0.22, (1 - u) / 0.22);
      pt(-Math.sin(a) * m.r, m.z + Math.cos(a) * m.r, nom === 'rin' ? lisse(bord) : 0, nom === 'tir' ? 0.05 * lisse(bord * 1.6) : 0);
    }
    M[nom + '1'] = P.length / 4 * DS;
    z = m.z - m.r;
  }
  for (; z > SORTIE; z -= DS) pt(0, z);
  return { P: Float32Array.from(P), n: P.length / 4, long: P.length / 4 * DS, ...M };
})();
export const LIGNE = { long: TRAJET.long, boucheuse: TRAJET.bou1, sortie: TRAJET.long };

const peint = (g, c) => teinter(g, c, T.carrosserie);
const fin = L => compacter(indexer(fusion(L)));

let GEO = null;
function geometries() {
  if (GEO) return GEO;
  const G = {}, at = new Atelier(), L = [], lg = Z1 - Z0, zm = (Z0 + Z1) / 2, e = 0.06;
  // la caisse : plancher, toit, paroi droite, bouts, le tour de l'ouverture ; blanche dedans
  const p = (w, h, d, c, x, y, z) => L.push(peint(B(w, h, d, c, x, y, z), c));
  p(2 * X, 0.1, lg, SOMBRE, 0, Y0 - 0.05, zm);
  L.push(B(2 * X - 0.14, 0.012, lg - 0.14, '#8b9097', 0, Y0 + 0.006, zm));
  p(2 * X, e, lg, CREME, 0, Y1 - e / 2, zm);
  p(e, Y1 - Y0 - e, lg, CANARD, X - e / 2, (Y0 + Y1 - e) / 2, zm);
  p(2 * X - e, Y1 - Y0 - e, e, CANARD, -e / 2, (Y0 + Y1 - e) / 2, Z1 - e / 2); p(2 * X - e, Y1 - Y0 - e, e, CANARD, -e / 2, (Y0 + Y1 - e) / 2, Z0 + e / 2);
  for (const [a, b] of [[Z0 + e, O0], [O1, Z1 - e]]) p(e, Y1 - Y0 - e, b - a, CANARD, -X + e / 2, (Y0 + Y1 - e) / 2, (a + b) / 2);
  // les parois du dedans, claires (6 mm devant la tôle)
  at.quad([X - e - 0.006, Y0, Z0 + e], [X - e - 0.006, Y0, Z1 - e], [X - e - 0.006, Y1 - e, Z1 - e], [X - e - 0.006, Y1 - e, Z0 + e], '#e4e7e6', 0, [-1, 0, 0]);
  at.quad([-X + e, Y0, Z1 - e - 0.006], [X - e, Y0, Z1 - e - 0.006], [X - e, Y1 - e, Z1 - e - 0.006], [-X + e, Y1 - e, Z1 - e - 0.006], '#dfe3e2', 0, [0, 0, -1]);
  at.quad([-X + e, Y0, Z0 + e + 0.006], [X - e, Y0, Z0 + e + 0.006], [X - e, Y1 - e, Z0 + e + 0.006], [-X + e, Y1 - e, Z0 + e + 0.006], '#dfe3e2', 0, [0, 0, 1]);
  // le bas crème, le filet ocre (posés 6 mm devant), à droite, devant et derrière ; à gauche, aux deux bouts
  const bande = (y0, y1, c, d) => {
    at.quad([X + d, y0, Z0], [X + d, y0, Z1], [X + d, y1, Z1], [X + d, y1, Z0], c, T.carrosserie, [1, 0, 0]);
    at.quad([-X, y0, Z0 - d], [X, y0, Z0 - d], [X, y1, Z0 - d], [-X, y1, Z0 - d], c, T.carrosserie, [0, 0, -1]);
    at.quad([-X, y0, Z1 + d], [X, y0, Z1 + d], [X, y1, Z1 + d], [-X, y1, Z1 + d], c, T.carrosserie, [0, 0, 1]);
    for (const [a, b] of [[Z0, O0], [O1, Z1]]) at.quad([-X - d, y0, a], [-X - d, y0, b], [-X - d, y1, b], [-X - d, y1, a], c, T.carrosserie, [-1, 0, 0]);
  };
  bande(Y0, 1.86, CREME, 0.006); bande(1.86, 1.93, OCRE, 0.008);
  // les cornières alu des arêtes, le bandeau du nom au-dessus du flanc qui s'ouvre
  for (const x of [-X, X]) p(0.05, 0.05, lg + 0.03, INOX, x, Y1, zm);
  for (const z of [Z0, Z1]) for (const x of [-X, X]) p(0.055, Y1 - Y0, 0.055, INOX, x, (Y0 + Y1) / 2, z);
  p(0.05, 0.5, 6.2, CREME, -X + 0.03, Y1 + 0.27, 3.55); p(0.06, 0.05, 6.26, OCRE, -X + 0.03, Y1 + 0.54, 3.55);
  for (const z of [0.9, 3.55, 6.2]) barre(at, [-X + 0.1, Y1 + 0.42, z], [-X + 0.6, Y1, z], 0.02, INOX2, T.carrosserie);
  // les portes de derrière (leurs charnières, leurs crémones), l'arrivée du tuyau à droite de l'arrière
  L.push(B(0.03, Y1 - Y0 - 0.2, 0.02, NOIR, 0, (Y0 + Y1) / 2, Z0 - 0.012));
  for (const s of [-1, 1]) { p(0.035, Y1 - Y0 - 0.3, 0.035, INOX, s * 0.32, (Y0 + Y1) / 2, Z0 - 0.035); for (const y of [1.6, 2.5, 3.4]) p(0.16, 0.07, 0.03, INOX2, s * 1.12, y, Z0 - 0.02); }
  L.push(C(0.075, 0.075, 0.12, 10, INOX2, 0.95, 1.42, Z0 - 0.06, 'z'), C(0.1, 0.1, 0.03, 10, OCRE, 0.95, 1.42, Z0 - 0.09, 'z'));
  // le châssis, les garde-boue, les béquilles, les coffres, la barre anti-encastrement, les feux
  for (const s of [1, -1]) {
    L.push(B(0.14, 0.24, lg - 0.4, SOMBRE, s * 0.45, 0.98, zm), B(0.5, 0.05, 2.5, NOIR, s * 0.98, 1.08, 0));
    L.push(B(0.12, 0.66, 0.14, INOX2, s * 0.8, 0.8, L6 - 1.7), B(0.3, 0.05, 0.3, SOMBRE, s * 0.8, 0.46, L6 - 1.7)); // (repliées : au-dessus du sol)
    p(0.05, 0.42, 2.5, CREME, s * 1.2, 0.86, 2.75); p(0.052, 0.05, 2.5, OCRE, s * 1.2, 1.02, 2.75);
    L.push(B(0.36, 0.13, 0.05, '#9a1820', s * 0.95, 0.92, Z0 - 0.02), B(0.12, 0.13, 0.05, '#e9e6e0', s * 0.64, 0.92, Z0 - 0.02));
    for (const z of [0.6, 3.2, 5.8, 8.4]) L.push(B(0.02, 0.05, 0.1, '#e8962a', s * (X + 0.012), Y0 + 0.05, z));
  }
  L.push(B(2.3, 0.1, 0.1, SOMBRE, 0, 0.56, Z0 + 0.06)); for (const x of [-0.7, 0.7]) L.push(B(0.08, 0.5, 0.08, SOMBRE, x, 0.78, Z0 + 0.1));
  L.push(B(0.56, 0.16, 0.02, NOIR, 0, 0.92, Z0 - 0.012)); immat(at, 0.865, Z0 - 0.03, -1);
  /* -- dedans : la rampe d'éclairage, le bâti de la ligne */
  for (const z of [1.2, 3.6, 6.0]) L.push(B(0.14, 0.05, 1.9, '#fff3d6', -0.55, Y1 - e - 0.03, z));
  const zc = (ENTREE + SORTIE) / 2;
  p(0.24, 0.07, ENTREE - SORTIE, INOX, 0, YB - 0.05, zc); L.push(B(0.17, 0.012, ENTREE - SORTIE, '#3c4046', 0, YB - 0.008, zc));
  for (const x of [-0.105, 0.105]) p(0.02, 0.035, ENTREE - SORTIE, INOX2, x, YB + 0.03, zc);
  for (let z = SORTIE + 0.3; z < ENTREE; z += 1.4) for (const x of [-0.08, 0.08]) L.push(B(0.045, YB - Y0 - 0.08, 0.045, INOX2, x, (YB + Y0 - 0.08) / 2, z));
  // le socle de chaque machine : un coffre inox, son pupitre au fond
  for (const m of [RIN, TIR, BOU]) {
    const r = m.r + 0.1;
    L.push(peint(C(r, r, YB - Y0 - 0.16, 20, INOX, 0, Y0 + (YB - Y0 - 0.16) / 2, m.z, 'y', 0, 1), INOX), peint(C(r + 0.02, r + 0.02, 0.05, 20, INOX2, 0, YB - 0.135, m.z), INOX2));
  }
  for (const [z, c] of [[RIN.z, CANARD], [TIR.z, CANARD], [BOU.z, OCRE]]) {
    p(0.2, 0.9, 0.5, INOX, 1.02, Y0 + 1.35, z); L.push(B(0.02, 0.2, 0.3, '#20313a', 0.912, Y0 + 1.56, z));
    for (const [d, k] of [[-0.12, '#3f9a55'], [0, '#c0392b'], [0.12, '#e0b13a']]) L.push(C(0.028, 0.028, 0.03, 8, k, 0.905, Y0 + 1.3, z + d, 'x'));
    p(0.21, 0.05, 0.5, c, 1.02, Y0 + 1.83, z);
  }
  // la table d'entrée (les bouteilles vides, en casiers) et la table de sortie
  p(1.0, 0.05, 0.9, INOX, 0.35, YB - 0.04, 8.45); for (const [x, z] of [[-0.1, 8.1], [0.8, 8.1], [-0.1, 8.8], [0.8, 8.8]]) L.push(B(0.05, YB - Y0, 0.05, INOX2, x, (Y0 + YB) / 2 - 0.05, z));
  L.push(peint(C(0.52, 0.52, 0.05, 20, INOX, 0, YB - 0.03, SORTIE - 0.42), INOX), C(0.07, 0.1, YB - Y0 - 0.05, 8, INOX2, 0, (Y0 + YB) / 2 - 0.03, SORTIE - 0.42));
  // la cuve tampon des bouchons : la trémie au-dessus de la boucheuse, son tube
  L.push(peint(C(0.27, 0.1, 0.34, 12, INOX, 0.36, YB + 1.2, BOU.z), INOX), C(0.25, 0.25, 0.02, 12, '#c9a46a', 0.36, YB + 1.36, BOU.z), C(0.035, 0.035, 0.36, 8, INOX2, 0.2, YB + 0.98, BOU.z));
  // le tuyau du vin, de l'arrière à la tireuse, le long du fond, au plafond
  { const c = '#7d2333', r = 0.035; barre(at, [0.95, 1.42, Z0 + 0.1], [1.05, 3.35, Z0 + 0.3], r, c, 0); barre(at, [1.05, 3.35, Z0 + 0.3], [1.05, 3.35, TIR.z], r, c, 0); barre(at, [1.05, 3.35, TIR.z], [0.05, 3.35, TIR.z], r, c, 0); barre(at, [0, 3.38, TIR.z], [0, 3.0, TIR.z], r, c, 0); }
  G.caisse = fin([...at.geos(), ...L]);

  // les deux panneaux du flanc, dans le repère de leur charnière (le haut pend vers le bas, le bas monte)
  const lo = O1 - O0 - 0.03, zo = (O0 + O1) / 2, yc = 2.46, h1 = Y1 - e - yc - 0.01, h2 = yc - Y0 - 0.01;
  {
    const A = [peint(B(0.045, h1, lo, CANARD, 0, -h1 / 2, zo), CANARD), B(0.012, h1 - 0.12, lo - 0.12, '#dfe3e2', 0.03, -h1 / 2, zo)];
    A.push(peint(B(0.06, 0.05, lo, INOX, 0, -h1 + 0.025, zo), INOX)); G.haut = fin(A);
    const D = [peint(B(0.05, 0.66 - 0.01, lo, CREME, 0, 0.325, zo), CREME), peint(B(0.052, 0.07, lo, OCRE, 0, 0.685, zo), OCRE), peint(B(0.05, h2 - 0.72, lo, CANARD, 0, 0.72 + (h2 - 0.72) / 2, zo), CANARD)];
    D.push(B(0.014, h2 - 0.06, lo - 0.06, '#7f858c', 0.034, h2 / 2, zo)); for (let k = 0; k < 14; k++) D.push(B(0.008, h2 - 0.1, 0.05, '#6a7077', 0.045, h2 / 2, O0 + 0.4 + k * 0.72));
    D.push(peint(B(0.06, 0.05, lo, INOX, 0, h2 - 0.025, zo), INOX)); G.bas = fin(D); G.h1 = h1; G.h2 = h2;
  }
  // ce qui se pose une fois la passerelle couchée : ses béquilles, l'escalier (vers l'avant), la main courante
  {
    const A = [], a2 = new Atelier(), xo = -X - h2;
    for (const z of [O0 + 0.3, 2.0, 5.2, O1 - 0.3]) A.push(B(0.06, Y0 - 0.06, 0.06, INOX2, xo + 0.14, (Y0 - 0.06) / 2, z), B(0.18, 0.02, 0.18, SOMBRE, xo + 0.14, 0.012, z));
    for (let k = 0; k < 4; k++) A.push(peint(B(0.9, 0.05, 0.3, INOX, -X - 0.62, 0.24 + k * 0.24, O0 - 0.95 + k * 0.28), INOX));
    for (const x of [-X - 0.16, -X - 1.08]) { barre(a2, [x, 0.03, O0 - 1.1], [x, 1.14, O0 - 0.02], 0.03, INOX2, T.carrosserie); barre(a2, [x, 0.95, O0 - 1.1], [x, 2.06, O0 - 0.02], 0.02, OCRE, T.carrosserie); barre(a2, [x, 0.08, O0 - 1.05], [x, 1.0, O0 - 1.05], 0.02, INOX2, T.carrosserie); }
    G.pose = fin([...a2.geos(), ...A]);
  }
  // les manèges : le plateau et ses pinces (rinceuse), la cuve et ses becs (tireuse), la tête (boucheuse)
  {
    const A = [peint(C(RIN.r - 0.06, RIN.r - 0.06, 0.04, 20, INOX, 0, 0.12, 0), INOX), peint(C(0.09, 0.12, 1.0, 10, INOX2, 0, 0.45, 0), INOX2), peint(C(RIN.r - 0.1, RIN.r - 0.1, 0.05, 20, CANARD, 0, 0.72, 0), CANARD)];
    for (let k = 0; k < RIN.n; k++) { const a = k / RIN.n * 2 * Math.PI, s = Math.sin(a), c = Math.cos(a); A.push(B(0.05, 0.05, 0.09, k % 2 ? INOX2 : SOMBRE, s * (RIN.r - 0.07), 0.2, c * (RIN.r - 0.07), a)); }
    G.rin = fin(A);
  }
  {
    const r = TIR.r, A = [peint(C(r - 0.05, r - 0.05, 0.04, 28, INOX, 0, 0.0, 0), INOX), peint(C(0.14, 0.18, 1.0, 12, INOX2, 0, 0.4, 0), INOX2)];
    A.push(peint(C(r + 0.02, r + 0.02, 0.36, 28, INOX, 0, 0.74, 0), INOX), peint(C(r + 0.035, r + 0.035, 0.05, 28, CANARD, 0, 0.6, 0), CANARD), peint(C(r - 0.12, r + 0.02, 0.1, 28, INOX2, 0, 0.97, 0, 'y', 0, 1), INOX2));
    for (let k = 0; k < TIR.n; k++) { const a = k / TIR.n * 2 * Math.PI, s = Math.sin(a) * r, c = Math.cos(a) * r; A.push(C(0.022, 0.017, 0.19, 5, k % 4 ? INOX2 : OCRE, s, 0.475, c, 'y', 0, 2)); }
    // le niveau du vin : un trait doré sur la cuve, tous les quarts de tour
    for (let k = 0; k < 4; k++) { const a = (k + 0.5) * Math.PI / 2; A.push(B(0.05, 0.22, 0.012, '#e6c65a', Math.sin(a) * (r + 0.026), 0.78, Math.cos(a) * (r + 0.026), a)); }
    G.tir = fin(A);
  }
  {
    const r = BOU.r, A = [peint(C(r - 0.05, r - 0.05, 0.04, 16, INOX, 0, 0.0, 0), INOX), peint(C(0.08, 0.1, 0.9, 10, INOX2, 0, 0.4, 0), INOX2), peint(C(r + 0.06, r + 0.06, 0.2, 16, OCRE, 0, 0.66, 0), OCRE)];
    for (let k = 0; k < 6; k++) { const a = k / 6 * 2 * Math.PI; A.push(C(0.026, 0.02, 0.22, 6, INOX2, Math.sin(a) * r, 0.46, Math.cos(a) * r, 'y', 0, 2)); }
    G.bou = fin(A);
  }
  // une bouteille vide (le verre clair, le col ouvert) ; la pleine est celle du jeu ; la ratée : son bouchon de travers
  {
    const V = '#6f9a7c', A = [C(0.037, 0.037, 0.2, 8, V, 0, 0.1, 0, 'y', 0, 2), C(0.014, 0.037, 0.05, 8, V, 0, 0.225, 0, 'y', 0, 0), C(0.0135, 0.0145, 0.07, 6, V, 0, 0.285, 0, 'y', 0, 0), C(0.017, 0.017, 0.014, 6, '#8db59a', 0, 0.314, 0)];
    G.vide = fin(A);
    const K = [C(0.037, 0.037, 0.2, 8, '#1f3b2a', 0, 0.1, 0, 'y', 0, 2), C(0.014, 0.037, 0.05, 8, '#1f3b2a', 0, 0.225, 0, 'y', 0, 0), C(0.0135, 0.0145, 0.07, 6, '#1f3b2a', 0, 0.285, 0, 'y', 0, 0)];
    const b = C(0.016, 0.016, 0.075, 6, '#e6b45a', 0, 0.03, 0); b.rotateX(0.6); b.translate(0, 0.32, 0.004); K.push(b);
    G.ratee = fin(K);
  }
  return (GEO = G);
}

// Le nom sur les flancs et le bandeau : une texture, transparente autour des lettres (comme le van : engins.js)
let MAT_NOM = null;
function matNom() {
  if (MAT_NOM) return MAT_NOM;
  const tex = texturePeinte(1024, 512, (c, l, h) => {
    c.clearRect(0, 0, l, h); c.textAlign = 'center'; c.textBaseline = 'middle';
    const police = "Georgia, 'Times New Roman', serif", ecrire = (t, y, px, st, coul) => { c.font = `${st} ${px}px ${police}`; const w = c.measureText(t).width; if (w > l * 0.95) c.font = `${st} ${Math.floor(px * l * 0.95 / w)}px ${police}`; c.fillStyle = coul; c.fillText(t, l / 2, y); };
    // en haut : pour la caisse canard (crème, puis ocre) ; en bas : pour le bandeau crème (canard)
    ecrire(NOM6.grand, h * 0.2, 150, 'italic bold', CREME); ecrire(NOM6.petit, h * 0.445, 72, 'bold', '#ffd58a');
    ecrire(NOM6.grand, h * 0.76, 140, 'italic bold', '#17565e');
  });
  MAT_NOM = new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.5, alphaToCoverage: RENDU.aa, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  return MAT_NOM;
}
// un rectangle de la texture (v0 à v1), posé face à +x (sens 1) ou -x (sens -1)
function etiquette(l, h, v0, v1, sens) {
  const g = new THREE.PlaneGeometry(l, h), uv = g.attributes.uv;
  for (let i = 0; i < 4; i++) uv.setY(i, v0 + (v1 - v0) * uv.getY(i));
  g.rotateY(sens * Math.PI / 2);
  return g;
}

const M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), V4 = new THREE.Vector3(), U4 = new THREE.Vector3(1, 1, 1), E4 = new THREE.Euler();

export class Embouteilleuse {
  constructor(scene) {
    const G = geometries(), g = this.groupe = new THREE.Group();
    g.name = 'embouteilleuse'; g.visible = false; scene.add(g);
    // le tracteur : le camion du jeu, à nos couleurs, la caisse nue
    const K = this.K = camionConduit(CANARD, { nu: true });
    g.add(K.groupe); K.phares.groupe.visible = false; if (K.phares.flaque) K.phares.flaque.visible = false;
    const R = this.R = new THREE.Group(); g.add(R);
    const mk = (geo, parent = R, ombre = true) => { const m = new THREE.Mesh(geo, MAT); m.castShadow = ombre; m.receiveShadow = true; parent.add(m); return m; };
    fixe(mk(G.caisse));
    this.haut = mk(G.haut); this.haut.position.set(-X + 0.0225, Y1 - 0.065, 0);
    this.bas = mk(G.bas); this.bas.position.set(-X + 0.025, Y0 + 0.004, 0);
    this.pose = fixe(mk(G.pose)); this.pose.visible = false;
    // le nom : à droite, sur le panneau du haut à gauche, sur le bandeau
    const nom = (geo, x, y, z, parent = R) => { const m = new THREE.Mesh(geo, matNom()); m.position.set(x, y, z); m.renderOrder = 3; parent.add(m); return fixe(m); };
    nom(etiquette(6.6, 1.65, 0.5, 1, 1), X + 0.012, 2.82, 3.55);
    nom(etiquette(4.6, 1.15, 0.5, 1, -1), -0.034, -G.h1 / 2 + 0.02, 3.55, this.haut);
    nom(etiquette(3.9, 0.46, 0.09, 0.41, -1), -X - 0.006, Y1 + 0.265, 3.55);
    // les roues : deux essieux jumelés
    const r = (c, d) => roue(0.46, 0.27, 16, c, d, '#d9dcdf', 'tole').clone(), RW = [];
    for (const s of [1, -1]) for (const [d, w] of [[0.14, false], [-0.14, true]]) { const q = r(s, w); q.translate(s * (0.96 + d), 0, 0); RW.push(q); }
    const gr = compacter(indexer(fusion(RW)));
    this.roues = [0.62, -0.62].map(z => { const m = mk(gr); m.position.set(0, 0.46, z); return m; });
    this.feux = feuxDomaine(R, [[0.36, 0.13, 0.01, 0.95, 0.92, Z0 - 0.05]], [[0.12, 0.13, 0.01, 0.64, 0.92, Z0 - 0.05]]);
    this.gyro = gyrophare(K.caisse, 0, 3.12, 2.4);
    // la ligne : les trois manèges, les bouteilles
    this.maneges = [[G.rin, RIN], [G.tir, TIR], [G.bou, BOU]].map(([q, m]) => { const o = mk(q); o.position.set(0, YB, m.z); return { o, m }; });
    const N = this.N = Math.ceil(TRAJET.long / PAS) + 1;
    const inst = (geo, n, nm) => { const m = new THREE.InstancedMesh(geo, MAT, n); m.name = nm; m.castShadow = false; m.receiveShadow = true; m.count = 0; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); R.add(m); return m; };
    this.vides = inst(G.vide, N + 40, 'bouteilles vides'); this.pleines = inst(geoBouteille(false), N + 26, 'bouteilles pleines');
    this.ratee = mk(G.ratee, R, false); this.ratee.visible = false;
    // les bouteilles qui attendent (la table d'entrée), celles de la table ronde de sortie
    this.attente = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 8; j++) this.attente.push([0.12 + i * 0.13 + (j % 2) * 0.06, 8.06 + j * 0.1]);
    this.tableS = []; for (let i = 0; i < 24; i++) { const k = i < 8 ? 0 : 1, a = i * (k ? Math.PI / 8 : Math.PI / 4); this.tableS.push([Math.sin(a) * (k ? 0.4 : 0.2), SORTIE - 0.42 + Math.cos(a) * (k ? 0.4 : 0.2)]); }
    this.s = 0; this.v = 0; this.ouvert = 0; this.auBec = 0; this.sR = -1; this.nTable = 0;
    this.x = 0; this.z = 0; this.h = 0; this.ht = 0; this.boites = null; this.w = 0;
    this.ouvrir(0); this.placerLigne();
  }
  get visible() { return this.groupe.visible; }
  // la remorque (ses essieux) en (x, z), cap h ; le tracteur, son cap ht
  placer(x, z, h, ht = h) {
    const av = (x - this.x) * Math.sin(h) + (z - this.z) * Math.cos(h);
    this.x = x; this.z = z; this.h = h; this.ht = ht;
    this.R.position.set(x, 0, z); this.R.rotation.y = h;
    const kx = x + Math.sin(h) * L6, kz = z + Math.cos(h) * L6, K = this.K, px = kx - Math.sin(ht) * ZK, pz = kz - Math.cos(ht) * ZK;
    K.groupe.position.set(px, 0, pz); K.groupe.rotation.y = ht;
    if (Math.abs(av) < 3) { this.w += av / 0.46; for (const m of this.roues) m.rotation.x = this.w; K.rouesAr[0].rotation.x = this.w; for (const m of K.rouesAv) m.rotation.x = this.w; }
    const b = borne(angle(ht - h) * 0.9, -0.6, 0.6); for (const p of K.pivots) p.rotation.y = b;
  }
  // un point de la remorque dans le monde
  monde(x, y, z, W) { const c = Math.cos(this.h), s = Math.sin(this.h); W.x = this.x + x * c + z * s; W.y = y; W.z = this.z - x * s + z * c; return W; }
  // le flanc : 0 fermé, 1 ouvert (le haut se lève d'abord, puis le bas se couche)
  ouvrir(k) {
    this.ouvert = k;
    this.haut.rotation.z = -lisse(borne(k / 0.62, 0, 1)) * 1.72; this.bas.rotation.z = lisse(borne((k - 0.38) / 0.62, 0, 1)) * Math.PI / 2;
    this.pose.visible = k > 0.985;
  }
  // ses collisions, une fois garé (la passerelle comprise si elle est ouverte) ; col null : retirées
  heurter(col) {
    if (this.boites) { for (const [c, b] of this.boites) c.retirer(b); this.boites = null; }
    if (!col) return;
    const P = this.monde(0, 0, (Z0 + Z1) / 2, { x: 0, y: 0, z: 0 }), L = [[col, col.boiteO(P.x, P.z, 2 * X, Z1 - Z0, this.h)]], T0 = this.K.groupe.position;
    L.push([col, col.boiteO(T0.x + Math.sin(this.ht) * 2.7, T0.z + Math.cos(this.ht) * 2.7, 2.4, 1.9, this.ht)]);
    if (this.ouvert > 0.9) { this.monde(-X - 0.64, 0, (O0 + O1) / 2 - 0.5, P); L.push([col, col.boiteO(P.x, P.z, 1.3, O1 - O0 + 1.1, this.h)]); }
    this.boites = L;
  }
  phares(n) { const on = n > 0.05 && this.groupe.visible; this.K.phares.groupe.visible = on; if (this.K.phares.flaque) this.K.phares.flaque.visible = on; }
  // la ligne avance : v (m/s de tapis) ; amorce : de 0 (vide) à 1 (pleine de bout en bout)
  tourner(dt, v) {
    this.v = v; if (v <= 0) return;
    this.s += v * dt; if (this.auBec < TRAJET.long) this.auBec = Math.min(TRAJET.long, this.auBec + v * dt);
    if (this.sR >= 0) { this.sR += v * dt; if (this.sR >= TRAJET.long) this.sR = -1; }
    for (const { o, m } of this.maneges) o.rotation.y = -this.s / m.r;
    this.placerLigne();
  }
  vider() { this.auBec = 0; this.s = 0; this.sR = -1; this.nTable = 0; this.placerLigne(); }
  // une bouteille mal bouchée sort de la boucheuse : la suivante ; elle roule jusqu'à la sortie (sR : où elle en est)
  rater() { const k = Math.ceil((TRAJET.bou1 - this.s % PAS) / PAS); this.sR = this.s % PAS + k * PAS; }
  retirer() { this.sR = -1; }
  ouRatee(W) { const i = Math.min(TRAJET.n - 1, Math.round(this.sR / DS)) * 4, P = TRAJET.P; return this.monde(P[i], YB + P[i + 3], P[i + 1], W); }
  placerLigne() {
    const P = TRAJET.P, zF = TRAJET.tir + (TRAJET.tir1 - TRAJET.tir) * 0.55; let a = 0, b = 0;
    const p0 = this.s % PAS;
    this.ratee.visible = false;
    for (let s = p0; s < this.auBec; s += PAS) {
      const i = Math.min(TRAJET.n - 1, Math.round(s / DS)) * 4, x = P[i], z = P[i + 1], inv = P[i + 2], y = YB + P[i + 3];
      if (this.sR >= 0 && Math.abs(s - this.sR) < PAS * 0.5) { this.ratee.visible = true; this.ratee.position.set(x, y, z); continue; }
      // (la rinceuse retourne la bouteille : elle bascule vers l'extérieur du manège, le goulot en bas)
      if (inv > 0) { const dz = z - RIN.z, l = Math.hypot(x, dz) || 1; V4.set(-dz / l, 0, x / l); Q4.setFromAxisAngle(V4, -inv * Math.PI); V4.set(x, y + inv * 0.34, z); } else { Q4.identity(); V4.set(x, y, z); }
      M4.compose(V4, Q4, U4);
      if (s < zF) this.vides.setMatrixAt(a++, M4); else this.pleines.setMatrixAt(b++, M4);
    }
    if (this.ouvert > 0.05) {
      for (const [x, z] of this.attente) this.vides.setMatrixAt(a++, M4.makeTranslation(x, YB - 0.015, z));
      for (let i = 0; i < this.nTable; i++) this.pleines.setMatrixAt(b++, M4.makeTranslation(this.tableS[i][0], YB - 0.005, this.tableS[i][1]));
    }
    this.vides.count = a; this.pleines.count = b; this.vides.instanceMatrix.needsUpdate = this.pleines.instanceMatrix.needsUpdate = true;
    this.vides.visible = a > 0; this.pleines.visible = b > 0;
  }
}

/* La manœuvre : la remorque recule le long d'un chemin (ses essieux le suivent, son cap est la tangente) ; le tracteur pousse
   par le pivot : son cap est la direction où va le pivot. pts : [[x, z]...], du départ à l'arrivée ; avant : dans l'autre sens. */
export class Recul {
  constructor(pts) {
    const P = [[...pts[0]]];
    for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx, bz] = pts[i], d = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(d / 0.25)); for (let k = 1; k <= n; k++) P.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]); }
    // les coins arrondis : une moyenne qui glisse (5 m), les bouts gardés droits
    const Q = P.map((_, i) => { const w = Math.min(10, i, P.length - 1 - i); let x = 0, z = 0; for (let k = -w; k <= w; k++) { x += P[i + k][0]; z += P[i + k][1]; } return [x / (2 * w + 1), z / (2 * w + 1)]; });
    this.Q = Q; this.S = [0]; for (let i = 1; i < Q.length; i++) this.S.push(this.S[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]));
    this.long = this.S[Q.length - 1];
  }
  point(s) {
    const S = this.S; s = borne(s, 0, this.long);
    let a = 0, b = S.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (S[m] <= s) a = m; else b = m; }
    const u = S[b] > S[a] ? (s - S[a]) / (S[b] - S[a]) : 0, [ax, az] = this.Q[a], [bx, bz] = this.Q[b];
    return [ax + (bx - ax) * u, az + (bz - az) * u];
  }
  // le cap de la remorque en s : à l'inverse du chemin (elle recule)
  cap(s) { const [ax, az] = this.point(s - 0.7), [bx, bz] = this.point(s + 0.7); return Math.atan2(ax - bx, az - bz); }
  pivot(s) { const [x, z] = this.point(s), h = this.cap(s); return [x + Math.sin(h) * L6, z + Math.cos(h) * L6]; }
  placer(E, s) { const [x, z] = this.point(s), h = this.cap(s), a = this.pivot(Math.max(0, s - 0.6)), b = this.pivot(Math.min(this.long, s + 0.6)); E.placer(x, z, h, Math.atan2(a[0] - b[0], a[1] - b[1])); }
}
