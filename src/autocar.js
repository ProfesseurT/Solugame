// Les cars des Cars Tuffeau, un réseau qui n'existe pas (Teddy, 29/11/2026 : « améliore les bus, avec des conducteurs et
// des passagers visibles, et possibilité de voler les bus. Tu mettras les détails. »).
//
// Ici : le modèle du car (autocar : la caisse, l'intérieur, les portes, les feux ; modeleCar : le car qui roule, ses
// maillages à part), ses textes (le nom du réseau, la girouette, le numéro, la plaque), son chemin d'un point par mètre
// (cheminLigne : quartier.js lui donne ses morceaux nommés), ses horaires (la ligne 12 : une rotation par heure, départ du
// quai B à h 22), et le car de la ligne 12 qui vit (LigneCar). Ceux qui attendent au quai, qui montent et qui descendent :
// quartier.js (Quartier). Le car qu'on conduit : main.js (creerVehicule, genre 'car' ; vehicules.js, TEMPERAMENTS.car ;
// gestes.js, MONTEES.car).
import * as THREE from 'three';
import { B, C, fusion, T, MAT, MAT_VITRE, texturePeinte, teinter, indexer, deplacer } from './modeles.js';
import { Atelier, bloc, barre, roue, roues, eclairage, VITRE } from './engins.js';
import { angle, borne, lisse, hasard, heureDe, jourSemaine, ferie } from './outils.js';
import { GARENNE, axeTunnel, autreEtage, bosseEn, vitesseBosse } from './relief.js';
import { COUCHES } from './mobilier.js'; // (les poteaux couchés : il s'arrête devant, les double s'il a la place)

/* ---------------------------------------------------------------- le modèle
   Un autocar de ligne de 12 m (2,55 m de large, 3,3 m de haut), deux essieux, à plancher bas : la caisse en coque (le
   pavillon arrondi), le pare-brise incliné et la girouette au-dessus, les vitres latérales et leurs montants, la porte
   avant à deux vantaux à droite (une ouverture dans la coque, les vantaux à part : ils s'ouvrent), la vitre du conducteur à
   gauche, les passages de roue, les phares, la calandre, le pare-chocs, les rétroviseurs en oreilles de lapin, les
   essuie-glaces, les clignotants ; à l'arrière la lunette, la grille du moteur, les feux, la plaque ; la clim sur le toit.
   Dedans : le plancher, les parois et le plafond, les sièges doubles, les barres de maintien jaunes et leurs boutons
   d'arrêt rouges, le valideur près de la porte, le poste du conducteur (son siège, sa console, son pupitre, la
   cloison de sa cabine). La livrée : blanc cassé, le bas bleu ardoise, un filet ocre tuffeau. Repère : l'avant vers +z, au
   sol ; la gauche (le conducteur) du côté +x, la porte du côté -x. */
export const BL_CAR = '#f2f0ea', BLEU_CAR = '#3d5a73', OCRE_CAR = '#d6a952';
const JAUNE = '#e8b923', NOIR = '#1d1f23', ANTH = '#2b2d32';
export const CAR = {
  L: 12, W: 2.55, H: 3.3, zAv: 3.4, zAr: -2.9, r: 0.5, zR: -6, zF: 5.75, plancher: 0.36,
  porte: [4.32, 5.5],                   // la porte avant (de z0 à z1), à droite
  siege: [0.72, 4.72], assise: 0.92,    // le conducteur : sa place (x, z), le dessus de son assise
  volant: [0.72, 1.3, 5.1], volantR: 0.24, volantInc: -0.5,
  plafond: 2.98,
};
// les places assises : des sièges doubles de chaque côté de l'allée, rang après rang, de l'arrière vers l'avant (x, z du
// milieu de l'assise) ; le dessus de l'assise à 0,46 m du plancher
const RANGS = []; for (let z = -5.2; z < 3.0; z += 0.82) RANGS.push(z);
export const PLACES = [];
for (const z of RANGS) for (const x of [0.95, 0.49, -0.49, -0.95]) PLACES.push({ x, z });
const W = CAR.W / 2;
export function autocar() {
  const at = new Atelier(), atV = new Atelier(), atN = new Atelier(), ex = [], { zR, zF } = CAR, P = [BL_CAR, T.carrosserie];
  const [zp0, zp1] = CAR.porte;
  // la section (un demi-profil, du toit au bas de caisse) : le pavillon arrondi, le flanc, la bande des vitres (de 1,42 à
  // 2,66 m), le bas bleu ; les bandes du flanc droit (côté -x) sont celles de 9 à 12
  const demi = () => [[0, 3.3], [0.9, 3.29], [1.13, 3.22], [1.25, 3.05], [W - 0.003, 2.8], [W - 0.002, 2.66], [W - 0.001, 1.42], [W, 0.95], [W, 0.36]];
  const zv0 = zR + 0.5, zv1 = 4.15; // (les vitres latérales, de l'arrière jusqu'au poste)
  // la coque, ouverte aux vitres (on voit dedans : les passagers), à la porte (le flanc droit, du bas de caisse à 2,8 m),
  // et à la vitre du conducteur (le flanc gauche, devant la porte) ; l'avant, ouvert au pare-brise
  const co = coqueCar(at, [zR, zv0, zv1, zp0, zp1, zF], demi, (g, k) => (k === 7 ? [BLEU_CAR, T.carrosserie] : P),
    (g, k) => (g === 1 && (k === 5 || k === 11)) || (g === 3 && (k === 5 || (k >= 9 && k <= 12))));
  fondCar(at, co.A[0], BL_CAR, T.carrosserie, -1);
  at.poly([[-W + 0.06, 3.0, zF], [W - 0.06, 3.0, zF], [1.25, 3.05, zF], [1.13, 3.22, zF], [0.9, 3.29, zF], [0, 3.3, zF], [-0.9, 3.29, zF], [-1.13, 3.22, zF], [-1.25, 3.05, zF]], BL_CAR, T.carrosserie, [0, 0, 1]);
  // la livrée : le filet ocre sous les vitres, l'arrière bleu jusqu'au toit ; les passages de roue (le flanc droit
  // s'interrompt à la porte)
  const flancs = (k, z0, z1, v0, v1, e, col, ty, dest = at) => { decorCar(dest, co, k, z0, z1, v0, v1, e, col, ty, [1]); for (const [a, b] of [[z0, Math.min(z1, zp0)], [Math.max(z0, zp1), z1]]) if (b > a) decorCar(dest, co, k, a, b, v0, v1, e, col, ty, [-1]); };
  flancs(6, zR, zF, 0.34, 0.6, 0.004, OCRE_CAR, T.carrosserie);
  for (const [k, v1] of [[4, 1], [5, 1], [6, 0.34]]) flancs(k, zR, zR + 0.45, 0, v1, 0.004, BLEU_CAR, T.carrosserie);
  decorCar(at, co, 3, zR, zR + 0.45, 0, 1, 0.004, BLEU_CAR, T.carrosserie);
  for (const z of [CAR.zAv, CAR.zAr]) { decorCar(at, co, 7, z - 0.68, z + 0.68, 0, 1, 0.006, NOIR, 0); decorCar(at, co, 6, z - 0.66, z + 0.66, 0.7, 1, 0.006, NOIR, 0); }
  // les vitres latérales (dans l'ouverture de la coque) et leurs montants (des deux côtés : vus aussi de dedans) ; côté
  // conducteur, sa vitre
  decorCar(atV, co, 5, zv0, zv1, 0, 1, 0, VITRE, T.vitre);
  for (let z = zv0; z <= zv1 + 0.01; z += 1.33) for (const s of [1, -1]) bloc(at, [[s * (W - 0.05), 1.41, z - 0.06], [s * (W + 0.008), 1.41, z - 0.06], [s * (W + 0.008), 1.41, z + 0.06], [s * (W - 0.05), 1.41, z + 0.06], [s * (W - 0.05), 2.67, z - 0.06], [s * (W + 0.008), 2.67, z - 0.06], [s * (W + 0.008), 2.67, z + 0.06], [s * (W - 0.05), 2.67, z + 0.06]], BL_CAR, T.carrosserie);
  const cote = (s, z0, z1, y0, y1, c, ty, e, dest = at) => dest.quad([s * (W + e), y0, z0], [s * (W + e), y0, z1], [s * (W + e), y1, z1], [s * (W + e), y1, z0], c, ty, [s, 0, 0]);
  cote(1, zp0, zp1, 1.42, 2.66, VITRE, T.vitre, 0, atV);
  // l'encadrement de la porte : les deux montants, le linteau (au fond de l'ouverture : l'épaisseur de la paroi)
  for (const z of [zp0, zp1]) bloc(at, [[-W, 0.36, z - 0.03], [-W + 0.06, 0.36, z - 0.03], [-W + 0.06, 0.36, z + 0.03], [-W, 0.36, z + 0.03], [-W, 2.8, z - 0.03], [-W + 0.06, 2.8, z - 0.03], [-W + 0.06, 2.8, z + 0.03], [-W, 2.8, z + 0.03]], ANTH, 0);
  at.quad([-W, 2.76, zp0], [-W, 2.76, zp1], [-W + 0.06, 2.76, zp1], [-W + 0.06, 2.76, zp0], ANTH, 0, [0, -1, 0]);
  // le seuil : une marche en tôle striée et son nez jaune (bien visible)
  ex.push(B(0.3, 0.02, zp1 - zp0 - 0.08, '#8d9298', -W + 0.14, 0.37, (zp0 + zp1) / 2), B(0.035, 0.022, zp1 - zp0 - 0.08, JAUNE, -W + 0.03, 0.375, (zp0 + zp1) / 2));
  // l'avant : le bas (pare-chocs, calandre, phares) en saillie, le pare-brise incliné et ses joues, la girouette
  bloc(at, [[-W, 0.36, zF], [W, 0.36, zF], [W, 0.36, 6.0], [-W, 0.36, 6.0], [-W, 1.0, zF], [W, 1.0, zF], [W, 1.0, 5.98], [-W, 1.0, 5.98]], BL_CAR, T.carrosserie);
  at.quad([-W + 0.04, 0.36, 6.005], [W - 0.04, 0.36, 6.005], [W - 0.04, 0.5, 6.005], [-W + 0.04, 0.5, 6.005], '#3a3d44', 0, [0, 0, 1]);
  at.quad([-0.62, 0.56, 6.004], [0.62, 0.56, 6.004], [0.62, 0.86, 6.0], [-0.62, 0.86, 6.0], ANTH, 0, [0, 0, 1]);
  for (const s of [1, -1]) {
    at.quad([s * 0.78, 0.62, 6.004], [s * 1.12, 0.62, 6.004], [s * 1.12, 0.79, 6.0], [s * 0.78, 0.79, 6.0], '#e9eef2', T.vitre, [0, 0, 1]);
    at.quad([s * 1.14, 0.62, 6.004], [s * 1.24, 0.62, 6.004], [s * 1.24, 0.79, 6.0], [s * 1.14, 0.79, 6.0], '#d98a1e', T.vitre, [0, 0, 1]); // (le clignotant)
  }
  atV.quad([-W + 0.03, 1.0, 5.985], [W - 0.03, 1.0, 5.985], [W - 0.06, 3.0, 5.8], [-W + 0.06, 3.0, 5.8], VITRE, T.vitre, [0, 0.1, 1]);
  for (const s of [1, -1]) at.quad([s * W, 1.0, zF], [s * W, 1.0, 5.985], [s * W, 3.0, 5.8], [s * W, 3.0, zF], BL_CAR, T.carrosserie, [s, 0, 0]);
  bloc(at, [[-W + 0.02, 3.0, zF], [W - 0.02, 3.0, zF], [W - 0.06, 3.0, 5.81], [-W + 0.06, 3.0, 5.81], [-W + 0.1, 3.27, zF], [W - 0.1, 3.27, zF], [W - 0.12, 3.27, 5.79], [-W + 0.12, 3.27, 5.79]], BL_CAR, T.carrosserie);
  at.quad([-1.0, 3.04, 5.815], [1.0, 3.04, 5.815], [1.0, 3.24, 5.805], [-1.0, 3.24, 5.805], '#111214', 0, [0, 0, 1]);
  // les essuie-glaces, au repos en bas du pare-brise : le bras, le balai
  for (const s of [1, -1]) { barre(at, [s * 0.12, 1.06, 5.99], [s * 0.98, 1.14, 5.985], 0.011, NOIR, 0); barre(at, [s * 0.18, 1.1, 5.995], [s * 1.02, 1.17, 5.99], 0.008, '#111214', 0); }
  // les rétroviseurs en oreilles de lapin, devant le pare-brise
  for (const s of [1, -1]) { barre(at, [s * 1.22, 2.95, 5.7], [s * 1.42, 2.82, 6.15], 0.025, NOIR, 0); bloc(at, [[s * 1.32, 2.25, 6.12], [s * 1.52, 2.25, 6.12], [s * 1.52, 2.25, 6.22], [s * 1.32, 2.25, 6.22], [s * 1.32, 2.82, 6.12], [s * 1.52, 2.82, 6.12], [s * 1.52, 2.82, 6.22], [s * 1.32, 2.82, 6.22]], NOIR, 0); at.quad([s * 1.335, 2.28, 6.115], [s * 1.505, 2.28, 6.115], [s * 1.505, 2.79, 6.115], [s * 1.335, 2.79, 6.115], '#9fb4c8', T.vitre, [0, 0, -1]); }
  // les répétiteurs de clignotant sur les flancs, derrière la roue avant
  for (const s of [1, -1]) cote(s, 2.45, 2.62, 0.82, 0.9, '#d98a1e', T.vitre, 0.008);
  // l'arrière : la lunette, la grille du moteur, les feux (et leurs clignotants), le pare-chocs
  at.quad([-1.0, 2.3, zR - 0.004], [1.0, 2.3, zR - 0.004], [1.0, 3.05, zR - 0.004], [-1.0, 3.05, zR - 0.004], VITRE, T.vitre, [0, 0, -1]);
  at.quad([-0.9, 0.62, zR - 0.004], [0.9, 0.62, zR - 0.004], [0.9, 1.4, zR - 0.004], [-0.9, 1.4, zR - 0.004], ANTH, 0, [0, 0, -1]);
  for (let y = 0.7; y < 1.36; y += 0.08) at.quad([-0.86, y, zR - 0.007], [0.86, y, zR - 0.007], [0.86, y + 0.025, zR - 0.007], [-0.86, y + 0.025, zR - 0.007], '#4a4f55', 0, [0, 0, -1]);
  for (const s of [1, -1]) {
    at.quad([s * 1.0, 0.6, zR - 0.006], [s * 1.22, 0.6, zR - 0.006], [s * 1.22, 1.1, zR - 0.006], [s * 1.0, 1.1, zR - 0.006], '#b8261c', 0, [0, 0, -1]);
    at.quad([s * 1.0, 1.12, zR - 0.006], [s * 1.22, 1.12, zR - 0.006], [s * 1.22, 1.35, zR - 0.006], [s * 1.0, 1.35, zR - 0.006], '#d98a1e', 0, [0, 0, -1]);
  }
  at.quad([-W, 0.36, zR - 0.006], [W, 0.36, zR - 0.006], [W, 0.5, zR - 0.006], [-W, 0.5, zR - 0.006], '#3a3d44', 0, [0, 0, -1]);
  at.quad([-0.35, 3.1, zR - 0.006], [0.35, 3.1, zR - 0.006], [0.35, 3.16, zR - 0.006], [-0.35, 3.16, zR - 0.006], '#8a1a14', 0, [0, 0, -1]); // (le troisième feu stop)
  // la clim sur le toit, deux trappes
  ex.push(B(1.6, 0.26, 2.3, '#e6e4de', 0, 3.42, 0.6), B(0.7, 0.05, 0.7, '#d9d6cf', 0, 3.33, -3.3), B(0.7, 0.05, 0.7, '#d9d6cf', 0, 3.33, 3.0));

  /* -- dedans (vu par les vitres) : les parois tournées vers l'intérieur (la coque ne se voit que du dehors) */
  const IN = '#c9ccd0', SOL = '#4a4d53', PLAF = '#dcdcd6';
  at.quad([-W + 0.03, 0.37, zR + 0.03], [W - 0.03, 0.37, zR + 0.03], [W - 0.03, 0.37, 5.7], [-W + 0.03, 0.37, 5.7], SOL, 0, [0, 1, 0]);
  at.quad([-1.2, CAR.plafond, zR + 0.03], [1.2, CAR.plafond, zR + 0.03], [1.2, CAR.plafond, 5.75], [-1.2, CAR.plafond, 5.75], PLAF, 0, [0, -1, 0]);
  const paroi = (s, z0, z1, y0, y1) => at.quad([s * (W - 0.03), y0, z0], [s * (W - 0.03), y0, z1], [s * (W - 0.03), y1, z1], [s * (W - 0.03), y1, z0], IN, 0, [-s, 0, 0]);
  for (const s of [1, -1]) for (const [a, b] of s > 0 ? [[zR + 0.03, 5.7]] : [[zR + 0.03, zp0 - 0.03], [zp1 + 0.03, 5.7]]) { paroi(s, a, b, 0.37, 1.4); paroi(s, a, b, 2.68, CAR.plafond); }
  at.quad([-W + 0.03, 0.37, zR + 0.04], [W - 0.03, 0.37, zR + 0.04], [W - 0.03, CAR.plafond, zR + 0.04], [-W + 0.03, CAR.plafond, zR + 0.04], IN, 0, [0, 0, 1]);
  // les sièges doubles (l'assise, le dossier, le pied, la poignée en haut du dossier)
  const TISSU = '#2f4f6b';
  for (const z of RANGS) for (const s of [1, -1]) {
    const x = s * 0.72;
    ex.push(B(0.92, 0.1, 0.44, TISSU, x, 0.77, z), B(0.92, 0.6, 0.08, TISSU, x, 1.1, z - 0.24), B(0.5, 0.36, 0.3, '#3a3d44', x, 0.55, z), B(0.5, 0.03, 0.03, '#9aa0a6', x, 1.43, z - 0.24));
  }
  // les barres de maintien jaunes : des montants le long de l'allée, à la porte ; deux mains courantes sous le plafond ;
  // les boutons d'arrêt rouges sur les montants
  for (const z of [-3.6, -1.95, -0.3, 1.35, 2.9]) for (const s of [1, -1]) { barre(at, [s * 0.3, 0.37, z], [s * 0.3, CAR.plafond, z], 0.018, JAUNE, 0); ex.push(B(0.05, 0.07, 0.045, '#c0392b', s * 0.3, 1.38, z + 0.03)); }
  for (const z of [zp0 + 0.12, zp1 - 0.12]) barre(at, [-W + 0.22, 0.37, z], [-W + 0.22, CAR.plafond, z], 0.02, JAUNE, 0);
  for (const s of [1, -1]) barre(at, [s * 0.36, 2.72, zR + 0.4], [s * 0.36, 2.72, 3.6], 0.016, JAUNE, 0);
  // le valideur, au pied de la porte : le poteau, le boîtier, l'écran vert, la cible du titre
  ex.push(B(0.06, 0.95, 0.06, '#9aa0a6', -0.62, 0.84, 4.15), B(0.2, 0.28, 0.14, ANTH, -0.62, 1.42, 4.15), B(0.12, 0.08, 0.01, '#3fbf6f', -0.62, 1.48, 4.226), B(0.12, 0.06, 0.01, '#f2f0ea', -0.62, 1.36, 4.226));
  // le poste du conducteur : la console devant lui (plus bas : le volant passe), le pupitre à sa droite (l'écran de vente,
  // l'imprimante de titres), la cloison de sa cabine derrière la porte, son siège sur son socle
  ex.push(B(1.0, 0.42, 0.5, ANTH, 0.72, 1.0, 5.58), B(1.5, 0.52, 0.55, ANTH, -0.48, 1.16, 5.55), B(0.42, 0.06, 0.32, '#3a3d44', 0.72, 1.23, 5.55));
  ex.push(B(0.32, 0.22, 0.03, NOIR, 0.12, 1.5, 5.3, 0), B(0.26, 0.16, 0.012, '#7fb6e6', 0.12, 1.5, 5.284), B(0.26, 0.12, 0.22, '#3a3d44', 0.12, 1.4, 5.15));
  ex.push(B(0.95, 1.15, 0.05, '#3a3d44', 0.74, 0.94, 4.22), B(0.95, 0.55, 0.03, VITRE, 0.74, 1.8, 4.22));
  ex.push(B(0.42, 0.44, 0.42, ANTH, CAR.siege[0], 0.59, CAR.siege[1]), B(0.52, 0.1, 0.5, NOIR, CAR.siege[0], 0.87, CAR.siege[1]), B(0.52, 0.72, 0.1, NOIR, CAR.siege[0], 1.34, CAR.siege[1] - 0.27), B(0.3, 0.18, 0.08, NOIR, CAR.siege[0], 1.8, CAR.siege[1] - 0.29));
  // la colonne de direction, de la console au volant
  { const [vx, vy, vz] = CAR.volant, a = CAR.volantInc; barre(at, [vx, vy - Math.cos(a) * 0.03, vz + Math.sin(a) * 0.03], [vx, vy - Math.cos(a) * 0.36, vz + Math.sin(a) * 0.36], 0.03, NOIR, 0); }
  // le pare-soleil du conducteur
  ex.push(B(0.7, 0.02, 0.28, '#3a3d44', 0.62, 2.78, 5.55));

  /* -- la nuit : les rampes du plafond, la lueur des vitres (un maillage additif, à part) */
  for (const s of [1, -1]) { atN.quad([s * 0.5, CAR.plafond - 0.012, zR + 0.4], [s * 0.62, CAR.plafond - 0.012, zR + 0.4], [s * 0.62, CAR.plafond - 0.012, 4.0], [s * 0.5, CAR.plafond - 0.012, 4.0], '#fff2d6', 0, [0, -1, 0]); }
  for (const s of [1, -1]) atN.quad([s * (W - 0.02), 1.45, zR + 0.5], [s * (W - 0.02), 1.45, 4.15], [s * (W - 0.02), 2.62, 4.15], [s * (W - 0.02), 2.62, zR + 0.5], '#5a4a2c', 0, [s, 0, 0]);

  /* -- les vantaux de la porte (dans leur repère : le milieu de leur face intérieure, au ras du flanc) : un cadre sombre,
     deux vitres, un joint de caoutchouc au milieu */
  const vantail = sg => {
    const a = new Atelier(), lz = (zp1 - zp0) / 2 - 0.02, y0 = 0.42, y1 = 2.74;
    bloc(a, [[-0.035, y0, -lz / 2], [0, y0, -lz / 2], [0, y0, lz / 2], [-0.035, y0, lz / 2], [-0.035, y1, -lz / 2], [0, y1, -lz / 2], [0, y1, lz / 2], [-0.035, y1, lz / 2]], ANTH, 0);
    for (const [v0, v1] of [[0.55, 1.5], [1.6, 2.62]]) a.quad([-0.037, v0, -lz / 2 + 0.06], [-0.037, v0, lz / 2 - 0.06], [-0.037, v1, lz / 2 - 0.06], [-0.037, v1, -lz / 2 + 0.06], VITRE, T.vitre, [-1, 0, 0]);
    a.quad([-0.038, y0, sg * lz / 2 - sg * 0.02], [-0.038, y0, sg * lz / 2], [-0.038, y1, sg * lz / 2], [-0.038, y1, sg * lz / 2 - sg * 0.02], '#111214', 0, [-1, 0, 0]);
    return fusion(a.geos());
  };
  const portes = [vantail(1), vantail(-1)]; // (l'avant, l'arrière : leur joint du côté de l'autre)

  /* -- les feux (sans éclairage, cachés tant qu'ils ne servent pas : aucun appel de dessin) */
  const feux = { stop: [], g: [], d: [], recul: [] };
  for (const s of [1, -1]) {
    feux.stop.push(B(0.2, 0.48, 0.01, '#fff', s * 1.11, 0.85, zR - 0.012));
    feux.recul.push(B(0.14, 0.1, 0.01, '#fff', s * 0.7, 0.55, zR - 0.012));
    const cl = s > 0 ? feux.g : feux.d;
    cl.push(B(0.1, 0.17, 0.01, '#fff', s * 1.19, 0.705, 6.012), B(0.2, 0.22, 0.01, '#fff', s * 1.11, 1.235, zR - 0.012), B(0.012, 0.08, 0.17, '#fff', s * (W + 0.012), 0.86, 2.535));
  }
  feux.stop.push(B(0.7, 0.06, 0.01, '#fff', 0, 3.13, zR - 0.012));

  // les textes : les deux noms sur les flancs, la girouette avant et celle du flanc droit, le numéro arrière, les plaques
  const textes = [
    ...[1, -1].map(s => ({ k: 'nom', w: 3.4, h: 0.44, x: s * (W + 0.012), y: 0.66, z: -1.6, rot: s * Math.PI / 2 })),
    { k: 'girouette', w: 1.96, h: 0.19, x: 0, y: 3.14, z: 5.822, rot: 0 },
    { k: 'girouette', w: 1.1, h: 0.11, x: -W + 0.02, y: 2.52, z: 3.45, rot: -Math.PI / 2, cote: true },
    { k: 'numero', w: 0.5, h: 0.24, x: 0, y: 1.9, z: zR - 0.012, rot: Math.PI },
    { k: 'plaque', w: 0.52, h: 0.11, x: 0, y: 0.43, z: 6.012, rot: 0 },
    { k: 'plaque', w: 0.52, h: 0.11, x: 0, y: 1.52, z: zR - 0.012, rot: Math.PI },
  ];
  return { geos: [...at.geos(), ...ex], vitres: atV.geos(), nuit: atN.geos(), portes, feux, textes, roue: s => roue(CAR.r, 0.3, 14, s, true, '#c4c8cd', 'tole') };
}
// (la coque du car : des sections le long de z, comme engins.js coque ; sauter(g, k) : la bande k du tronçon g est ouverte)
function coqueCar(at, zs, demi, couleur, sauter = () => false) {
  const A = zs.map(z => { const H = demi(z); return [...H, ...H.slice(1).reverse().map(([x, y]) => [-x, y])].map(([x, y]) => [x, y, z]); });
  const N = A[0].length, n = (N - 1) / 2;
  for (let g = 0; g < A.length - 1; g++) for (let k = 0; k < N; k++) {
    if (sauter(g, k)) continue;
    const c = couleur(g, k <= n ? k : 2 * n - k), k2 = (k + 1) % N, a = A[g], b = A[g + 1];
    const tx = a[k2][0] - a[k][0], ty = a[k2][1] - a[k][1];
    at.quad(a[k], a[k2], b[k2], b[k], c[0], c[1], [-ty, tx, 0]);
  }
  return { A, zs };
}
function fondCar(at, anneau, col, ty, sz) {
  let cx = 0, cy = 0;
  for (const p of anneau) { cx += p[0] / anneau.length; cy += p[1] / anneau.length; }
  const c = [cx, cy, anneau[0][2]];
  for (let k = 0; k < anneau.length; k++) at.tri(c, anneau[k], anneau[(k + 1) % anneau.length], col, ty, [0, 0, sz]);
}
// un rectangle posé sur un flanc de la coque (bande k, de z0 à z1, de la fraction v0 à v1 de la bande), des deux côtés
function decorCar(at, co, k, z0, z1, v0, v1, e, col, ty, cotes = [1, -1]) {
  const a = co.A[0];
  // (la normale de la bande, vers le dehors : la section descend le long du flanc +x)
  const pt = (z, v, s) => { const p = a[k], q = a[k + 1], x = p[0] + (q[0] - p[0]) * v, y = p[1] + (q[1] - p[1]) * v, nx = -(q[1] - p[1]), ny = q[0] - p[0], l = Math.hypot(nx, ny) || 1; return [s * (x + nx / l * e), y + ny / l * e, z]; };
  for (const s of cotes) at.quad(pt(z0, v0, s), pt(z1, v0, s), pt(z1, v1, s), pt(z0, v1, s), col, ty, [s, 0, 0]);
}
// les vantaux de la porte, ouverts de k (0 fermés, 1 ouverts) : ils s'écartent du flanc, puis glissent, l'un vers l'avant,
// l'autre vers l'arrière (une porte louvoyante) ; o : la position de chacun (x, z), dans le repère du car
export function placeVantaux(k, o) {
  const [zp0, zp1] = CAR.porte, lz = (zp1 - zp0) / 2, e = 0.13 * lisse(k / 0.3), g = 0.5 * lisse((k - 0.2) / 0.8);
  o[0] = -W - e; o[1] = zp1 - lz / 2 + g; o[2] = -W - e; o[3] = zp0 + lz / 2 - g;
  return o;
}

/* ---------------------------------------------------------------- les textes du car
   Le nom du réseau sur les flancs, la girouette (ligne et destination, en diodes ambrées), le numéro de ligne à l'arrière,
   une plaque d'immatriculation inventée. Une texture par ligne (512 x 160) : le nom (512 x 64) ; trois girouettes (384 x 32,
   l'une sous l'autre : l'aller, le retour, hors service) ; le numéro (64 x 32) et la plaque (128 x 32) à côté. */
export const DESSINS_CAR = {
  nom: (c, W, H) => { const k = H / 64; c.clearRect(0, 0, W, H); c.fillStyle = '#f2f0ea'; c.font = `italic bold ${Math.round(48 * k)}px Georgia, serif`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('Cars Tuffeau', 16 * k, H * 0.56); c.fillStyle = OCRE_CAR; c.beginPath(); c.arc(W - 46 * k, H / 2, 24 * k, 0, Math.PI * 2); c.fill(); c.fillStyle = BLEU_CAR; c.font = `bold ${Math.round(28 * k)}px Arial, sans-serif`; c.textAlign = 'center'; c.fillText('T', W - 46 * k, H / 2 + 2 * k); },
  girouette: (ligne, dest) => (c, W, H) => { c.fillStyle = '#0c0c0e'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffb02e'; c.font = 'bold 36px "Courier New", monospace'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText(ligne, 12, H / 2 + 2); c.textAlign = 'center'; c.font = 'bold 32px "Courier New", monospace'; c.fillText(dest, W / 2 + 34, H / 2 + 2); },
  numero: ligne => (c, W, H) => { c.fillStyle = '#0c0c0e'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffb02e'; c.font = 'bold 46px "Courier New", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ligne, W / 2, H / 2 + 3); },
  plaque: texte => (c, W, H) => {
    c.fillStyle = '#f4f4f2'; c.fillRect(0, 0, W, H); c.strokeStyle = '#1d1f23'; c.lineWidth = 2; c.strokeRect(1, 1, W - 2, H - 2);
    c.fillStyle = '#2b4c9b'; c.fillRect(1, 1, 13, H - 2); c.fillRect(W - 14, 1, 13, H - 2);
    c.fillStyle = '#1d1f23'; c.font = 'bold 20px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(texte, W / 2, H / 2 + 1);
  },
};
// ce que montre chaque ligne : ses trois girouettes, sa plaque (des numéros inventés)
export const LIGNES = {
  12: { gir: ['GARE ROUTIÈRE', 'ZA DES COTEAUX', 'HORS SERVICE'], plaque: 'FT-512-CT' },
  18: { gir: ['GRANDS CHAMPS', 'GRANDS CHAMPS', 'HORS SERVICE'], plaque: 'GH-318-CT' },
};
const TEXTURES = {};
function textureLigne(l) {
  if (TEXTURES[l]) return TEXTURES[l];
  const L = LIGNES[l];
  return (TEXTURES[l] = texturePeinte(512, 160, c => {
    const zone = (x, y, w, h, d) => { c.save(); c.translate(x, y); c.beginPath(); c.rect(0, 0, w, h); c.clip(); d(c, w, h); c.restore(); };
    zone(0, 0, 512, 64, DESSINS_CAR.nom);
    L.gir.forEach((g, i) => zone(0, 64 + 32 * i, 384, 32, DESSINS_CAR.girouette(String(l), g)));
    zone(384, 64, 64, 32, DESSINS_CAR.numero(String(l)));
    zone(384, 96, 128, 32, DESSINS_CAR.plaque(L.plaque));
  }, 'repos'));
}
// un rectangle de texte (t : autocar().textes) qui montre la zone [u0, v0, u1, v1] de la texture
function planTexte(t, u0, v0, u1, v1) {
  const p = new THREE.PlaneGeometry(t.w, t.h), uv = p.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * (u1 - u0), 1 - (v0 + (1 - uv.getY(i)) * (v1 - v0)));
  p.rotateY(t.rot); p.translate(t.x, t.y, t.z);
  return p;
}
const ZONES = { nom: [0, 0, 1, 0.4], numero: [0.75, 0.4, 0.875, 0.6], plaque: [0.75, 0.6, 1, 0.8] };
const zoneGir = i => [0, 0.4 + 0.2 * i, 0.75, 0.6 + 0.2 * i];

/* ---------------------------------------------------------------- le car qui roule
   modeleCar(ligne) : prêt à poser dans la scène, avec l'interface des véhicules du domaine (vehicules.js : quatre roues,
   deux pivots de direction, une caisse sur ressorts ; gestes.js : la montée par la porte avant) : groupe (au sol), caisse
   (le corps, les vitres, les textes, le volant, les vantaux, les feux, les lampes du plafond), les roues ; ouvrir(k) : les
   vantaux ; girouette(i) : l'aller, le retour, hors service ; phares (engins.js : eclairage) ; nuit : l'intérieur allumé.
   De près seulement (main.js, quartier.js : voirDePres) : le volant, les vantaux. Un car de la ligne 12 qui vit (LigneCar)
   et celui qu'on conduit ont le même. */
const MAT_FEU = { stop: new THREE.MeshBasicMaterial({ color: '#ff2a1f' }), cli: new THREE.MeshBasicMaterial({ color: '#ffa21a' }), recul: new THREE.MeshBasicMaterial({ color: '#fff4dc' }) };
const MAT_NUIT = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
let GEOS = null; // (les géométries du corps, partagées par tous les cars : construites une fois)
export function modeleCar(ligne = 12) {
  if (!GEOS) {
    const A = autocar();
    // (les vantaux fermés, au bout du corps : de loin, où les vrais ne sont plus dessinés, la porte reste fermée, sans appel
    // de dessin de plus ; de près, chaque car arrête sa plage de dessin avant eux, nCorps : voirDePres)
    const pv = placeVantaux(0, [0, 0, 0, 0]), fermes = A.portes.map((g, i) => deplacer(g.clone(), pv[i * 2], 0, pv[i * 2 + 1]));
    let nCorps = 0; for (const g of A.geos) nCorps += g.attributes.position.count;
    GEOS = {
      corps: fusion([...A.geos, ...fermes]), nCorps, vitres: fusion(A.vitres), nuit: fusion(A.nuit), portes: A.portes, textes: A.textes,
      feux: Object.fromEntries(Object.entries(A.feux).map(([k, l]) => [k, fusion(l)])), rG: A.roue(1), rD: A.roue(-1),
      volant: fusion([
        teinter(new THREE.TorusGeometry(CAR.volantR, 0.022, 4, 14).rotateX(Math.PI / 2), '#1d1e22'),
        B(CAR.volantR * 2 - 0.04, 0.02, 0.035, '#2a2b30'), B(0.035, 0.02, CAR.volantR - 0.02, '#2a2b30', 0, 0, -CAR.volantR / 2),
        C(0.06, 0.06, 0.05, 8, '#2a2b30', 0, 0.012, 0),
      ]),
    };
    for (const k of ['corps', 'portes']) for (const g of [].concat(GEOS[k])) indexer(g, true);
  }
  const G = GEOS, groupe = new THREE.Group(), caisse = new THREE.Group();
  groupe.add(caisse); groupe.rotation.order = 'YXZ'; groupe.name = 'car';
  // (le corps : ses sommets et ses indices partagés par tous les cars, envoyés une fois ; à chacun sa plage de dessin, avec
  // ou sans les vantaux fermés du bout)
  if (!G.corps.boundingSphere) G.corps.computeBoundingSphere();
  const geoCorps = new THREE.BufferGeometry(); geoCorps.setIndex(G.corps.index);
  for (const k in G.corps.attributes) geoCorps.setAttribute(k, G.corps.attributes[k]);
  geoCorps.boundingSphere = G.corps.boundingSphere; geoCorps.setDrawRange(0, G.nCorps);
  const corps = new THREE.Mesh(geoCorps, MAT); corps.castShadow = true; corps.receiveShadow = true; caisse.add(corps);
  const vitres = new THREE.Mesh(G.vitres, MAT_VITRE); vitres.renderOrder = 3; caisse.add(vitres);
  // les textes : les noms et les plaques (peints, éclairés comme la caisse), les girouettes et le numéro (des diodes, allumées)
  const tex = textureLigne(ligne), TX = G.textes;
  const peints = new THREE.Mesh(fusion(TX.filter(t => t.k === 'nom' || t.k === 'plaque').map(t => planTexte(t, ...ZONES[t.k]))), new THREE.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: 0.5 }));
  caisse.add(peints);
  const girs = TX.filter(t => t.k === 'girouette'), leds = fusion([...girs.map(t => planTexte(t, ...zoneGir(0))), planTexte(TX.find(t => t.k === 'numero'), ...ZONES.numero)]);
  const mLeds = new THREE.Mesh(leds, new THREE.MeshBasicMaterial({ map: tex })); caisse.add(mLeds);
  // (une girouette : 4 sommets par rectangle, les deux premiers rectangles)
  let gir = 0;
  const girouette = i => {
    if (i === gir) return; gir = i;
    const uv = leds.attributes.uv, [, v0, , v1] = zoneGir(i);
    for (let j = 0; j < 8; j++) uv.setY(j, j % 4 < 2 ? 1 - v0 : 1 - v1);
    uv.needsUpdate = true;
  };
  // le volant (il tourne), sur sa colonne inclinée vers le conducteur
  const support = new THREE.Group(); support.position.set(...CAR.volant); support.rotation.x = CAR.volantInc; caisse.add(support);
  const volant = new THREE.Mesh(G.volant, MAT); support.add(volant);
  // les deux vantaux de la porte
  const vantaux = G.portes.map(g => { const m = new THREE.Mesh(g, MAT); m.receiveShadow = true; caisse.add(m); return m; });
  const pv = [0, 0, 0, 0];
  let ouv = -1;
  const ouvrir = k => {
    k = borne(k, 0, 1); if (k === ouv) return; ouv = k;
    placeVantaux(k, pv); vantaux[0].position.set(pv[0], 0, pv[1]); vantaux[1].position.set(pv[2], 0, pv[3]);
    porte.rotation.y = k;
  };
  const porte = { rotation: { y: 0 } }; // (gestes.js : l'ouverture de la porte, de 0 à 1 ; porteOuverte : 1)
  ouvrir(0);
  // les feux (cachés tant qu'ils ne servent pas)
  const feux = {};
  for (const k of ['stop', 'g', 'd', 'recul']) { const m = new THREE.Mesh(G.feux[k], k === 'stop' ? MAT_FEU.stop : k === 'recul' ? MAT_FEU.recul : MAT_FEU.cli); m.visible = false; caisse.add(m); feux[k] = m; }
  // la nuit : les rampes du plafond et la lueur des vitres
  const nuit = new THREE.Mesh(G.nuit, MAT_NUIT); nuit.visible = false; nuit.renderOrder = 4; caisse.add(nuit);
  // les roues : l'essieu arrière en un maillage, l'avant sur ses pivots
  const { rouesAr, rouesAv, pivots, essieu } = roues(groupe, [G.rG, G.rD, G.rG, G.rD], 1.12, CAR.r, CAR.zAr, 1.12, CAR.r, CAR.zAv);
  for (const r of [rouesAr[0], ...rouesAv]) r.castShadow = false; // (sous la caisse : son ombre les couvre ; trois appels de dessin de moins)
  const phares = eclairage({ av: [0.95, 0.705, 6.02], ar: [1.11, 0.85, -6.02], halo: 0.2 }, caisse, groupe);
  const siege = new THREE.Vector3(CAR.siege[0], 0, CAR.siege[1]);
  // de près : le volant, les vantaux (60 m) ; plus loin, les vantaux fermés du corps (au-delà de 60 m, on voyait
  // l'ouverture de la porte sans rien dedans) ; le nom et les plaques (90 m : plus loin, quelques pixels)
  let pres = true, loin = false;
  const voirDePres = (p, l = false) => { if (l !== loin) { loin = l; peints.visible = !l; } if (p === pres) return; pres = p; volant.visible = p; for (const v of vantaux) v.visible = p; geoCorps.setDrawRange(0, p ? G.nCorps : Infinity); };
  return {
    groupe, caisse, corps, rouesAr, rouesAv, pivots, essieu, volant, feux, phares, nuit, siege, ouvrir, girouette, voirDePres,
    porte, porteOuverte: 1, ligne, echappement: [0.6, 0.32, -6.05], // (particules.js : le pot, sous l'arrière gauche)
    get ouverture() { return ouv; },
    dims: {
      // (cinq cercles qui se chevauchent le long de ses 12 m : l'avant et l'arrière d'abord, pilote.js les lit ainsi)
      rAr: CAR.r, rAv: CAR.r, yAr: CAR.r, yAv: CAR.r, emp: CAR.zAv - CAR.zAr, off: [4.3, -4.3, 0, 2.15, -2.15], r: 1.45, pivot: new THREE.Vector3(0, 1.2, 0),
      zAr: CAR.zAr, zAv: CAR.zAv, xAr: 1.12, xAv: 1.12, assise: CAR.assise, plancher: CAR.plancher,
      emprise: [[-W - 0.05, W + 0.05, CAR.zR - 0.06, 6.05]],
    },
    volantCentre: new THREE.Vector3(...CAR.volant), volantRayon: CAR.volantR, volantInclinaison: CAR.volantInc, plafond: () => CAR.plafond,
    // la montée (gestes.js : MONTEES.car) : le flanc de la porte, son milieu ; la chute du conducteur, en mode WTF (par la
    // porte, du côté droit)
    montee: { genre: 'car', x: -W, z: (CAR.porte[0] + CAR.porte[1]) / 2 }, chute: { x: -W - 0.55, z: (CAR.porte[0] + CAR.porte[1]) / 2 + 0.2, cote: -1 },
    places: PLACES,
  };
}
// la porte avant, vue du dehors (le point où l'on se tient pour monter, au pied de la marche), dans le monde
export function porteDehors(x, z, h, out = { x: 0, z: 0 }) {
  const lx = -W - 0.6, lz = (CAR.porte[0] + CAR.porte[1]) / 2, c = Math.cos(h), s = Math.sin(h);
  out.x = x + lx * c + lz * s; out.z = z - lx * s + lz * c;
  return out;
}

/* ---------------------------------------------------------------- le chemin
   cheminLigne(morceaux) : morceaux = [{ nom, pts : [[x, z]...] (des points de passage), y(x, z) : le sol, v : la vitesse
   permise (m/s, ou une fonction de x, z), sens : sur la départementale, +1 vers l'est, -1 vers l'ouest (on y double un
   cycliste ; la conduite assistée du joueur lui cède le passage), quai : [x, z] (l'arrêt), cede : vrai (le dernier point :
   on y cède le passage) }]. Lissé (Catmull-Rom), un point par mètre ; rend X, Z, Y, V (la vitesse permise d'après la
   courbure), VB (la vitesse permise en anticipant : on freine en douceur avant un virage), SENS, CLI (les clignotants : 1
   à gauche, -1 à droite, dans les 35 m avant un virage franc), TT (le temps prévu depuis le départ, en secondes : les
   horaires), DB (où il peut doubler un véhicule arrêté hors de la départementale : morceau.double, une route à deux voies,
   loin des virages et des carrefours), n, L, iQuai, iCede, et morceaux : { nom: [début, fin] } ; point(s, o) : le point du
   chemin à l'abscisse s (o.x, o.y, o.z, la tangente o.tx, o.tz), continu, sa tangente aussi.
   Sans saccades (Teddy, 01/12/2026 : « tu améliores les parcours des bus, moins de saccades. ») : entre deux points, le
   chemin est une courbe (Hermite, les tangentes du point d'avant et d'après), pas un segment ; le cap, pris d'un point
   entier à l'autre, sautait à chaque mètre (dans un virage de 7,5 m, 7,6 degrés d'un coup, trois fois par seconde). Le sol
   est lissé sur quelques mètres (les ressorts : une marche de 1 cm d'un triangle du terrain à l'autre ne secoue pas 12 m de
   car). */
// Un virage de rayon R (le milieu du car) entre deux droites : celle d'où l'on vient, par A, de direction a (unitaire),
// celle où l'on va, par B, de direction b ; rend { pts : l'arc, un point tous les pas mètres, ses deux bouts compris ;
// S, E : où il commence et finit ; T : de chaque côté du coin, la longueur qu'il prend }. Pour un car de 12 m, un vrai
// rayon : les points posés à la main tournaient parfois à 2 m (cheminCar, quartier.js).
export function virage(A, a, B, b, R, pas = 1.5) {
  const cr = a[0] * b[1] - a[1] * b[0], th = Math.atan2(cr, a[0] * b[0] + a[1] * b[1]);
  const t = ((B[0] - A[0]) * b[1] - (B[1] - A[1]) * b[0]) / cr, Cx = A[0] + a[0] * t, Cz = A[1] + a[1] * t;
  const T = R * Math.tan(Math.abs(th) / 2), S = [Cx - a[0] * T, Cz - a[1] * T], E = [Cx + b[0] * T, Cz + b[1] * T];
  const sg = Math.sign(cr), O = [S[0] - sg * a[1] * R, S[1] + sg * a[0] * R], f0 = Math.atan2(S[1] - O[1], S[0] - O[0]);
  const n = Math.max(2, Math.ceil(R * Math.abs(th) / pas)), pts = [];
  for (let k = 0; k <= n; k++) { const f = f0 + th * k / n; pts.push([O[0] + R * Math.cos(f), O[1] + R * Math.sin(f)]); }
  return { pts, S, E, T };
}
export function cheminLigne(morceaux) {
  const pts = [], mo = [];
  morceaux.forEach((m, k) => { for (const p of m.pts) { pts.push(p); mo.push(k); } });
  const cr = (p0, p1, p2, p3, t) => 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t);
  const E = [pts[0], ...pts, pts[pts.length - 1]], fin = [], fk = [];
  for (let i = 1; i < E.length - 2; i++) {
    const a = E[i - 1], b = E[i], c = E[i + 1], d = E[i + 2], n = Math.max(1, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) * 3));
    for (let k = 0; k < n; k++) { fin.push([cr(a[0], b[0], c[0], d[0], k / n), cr(a[1], b[1], c[1], d[1], k / n)]); fk.push(mo[i]); } // (un morceau commence au segment qui mène à son premier point, finit à son dernier point)
  }
  fin.push(pts[pts.length - 1]); fk.push(mo[mo.length - 1]);
  const X = [fin[0][0]], Z = [fin[0][1]], K = [fk[0]];
  let reste = 1;
  for (let i = 1; i < fin.length; i++) {
    let [ax, az] = fin[i - 1];
    const [bx, bz] = fin[i];
    let d = Math.hypot(bx - ax, bz - az);
    while (d >= reste) { const t = reste / d; ax += (bx - ax) * t; az += (bz - az) * t; X.push(ax); Z.push(az); K.push(fk[i - 1]); d -= reste; reste = 1; }
    reste -= d;
  }
  // (lissé encore, quatre passes de 1, 2, 1 : la courbure ne saute plus d'un point de passage à l'autre ; les lignes
  // droites ne bougent pas, un virage de 7 m se resserre de 14 cm)
  for (let p = 0; p < 4; p++) {
    let px = X[0], pz = Z[0];
    for (let i = 1; i < X.length - 1; i++) { const x = X[i], z = Z[i]; X[i] = (px + 2 * x + X[i + 1]) / 4; Z[i] = (pz + 2 * z + Z[i + 1]) / 4; px = x; pz = z; }
  }
  const n = X.length, Y = new Float32Array(n), V = new Float32Array(n), SENS = new Int8Array(n), CLI = new Int8Array(n), TT = new Float32Array(n);
  const cap = i => { const a = Math.max(0, i - 3), b = Math.min(n - 1, i + 3); return Math.atan2(X[b] - X[a], Z[b] - Z[a]); };
  const parNom = {};
  // (la vitesse permise : 1,8 m/s² de côté au plus, comme un chauffeur de car qui ménage ses passagers)
  for (let i = 0; i < n; i++) {
    const m = morceaux[K[i]], k = Math.abs(angle(cap(Math.min(n - 1, i + 3)) - cap(Math.max(0, i - 3)))) / 6, vm = typeof m.v === 'function' ? m.v(X[i], Z[i]) : m.v;
    Y[i] = m.y(X[i], Z[i]); V[i] = Math.max(2.8, Math.min(vm, Math.sqrt(1.8 / Math.max(k, 1e-4)))); SENS[i] = m.sens || 0;
    (parNom[m.nom] || (parNom[m.nom] = [i, i]))[1] = i;
  }
  // le sol sous le car, lissé (trois passes de 1, 2, 1 : sur environ 3 m) ; les tangentes du chemin et du sol (Hermite)
  const YS = Float32Array.from(Y), tmp = new Float32Array(n);
  for (let p = 0; p < 3; p++) { tmp.set(YS); for (let i = 1; i < n - 1; i++) YS[i] = (tmp[i - 1] + 2 * tmp[i] + tmp[i + 1]) / 4; }
  const TX = new Float32Array(n), TZ = new Float32Array(n), TY = new Float32Array(n);
  for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), d = b - a; TX[i] = (X[b] - X[a]) / d; TZ[i] = (Z[b] - Z[a]) / d; TY[i] = (YS[b] - YS[a]) / d; }
  // la vitesse permise en anticipant les virages (on y arrive en freinant de 0,75 m/s² au plus)
  const VB = Float32Array.from(V);
  for (let i = n - 2; i >= 0; i--) VB[i] = Math.min(VB[i], Math.sqrt(VB[i + 1] * VB[i + 1] + 2 * 0.75));
  // les clignotants : un virage franc (plus de 50 degrés en 30 m) devant soi, à moins de 35 m
  for (let i = 0; i < n; i++) {
    for (let d = 0; d <= 35; d += 5) {
      const j = Math.min(n - 1, i + d), tour = angle(cap(Math.min(n - 1, j + 30)) - cap(j));
      if (Math.abs(tour) > 0.9) { CLI[i] = tour > 0 ? 1 : -1; break; }
    }
  }
  // le temps prévu : la vitesse permise, atteinte et quittée comme il roule (LigneCar : 0,8 m/s² pour partir, 0,75 pour
  // ralentir, 0,8 pour s'arrêter au quai et au cédez-le-passage ; 6 % de plus pour la souplesse des démarrages)
  let iQuai = 0, iCede = 0;
  for (const m of morceaux) {
    const [a, b] = parNom[m.nom] || [0, 0];
    if (m.quai) { let d = 1e9; for (let i = a; i <= b; i++) { const e = Math.hypot(X[i] - m.quai[0], Z[i] - m.quai[1]); if (e < d) { d = e; iQuai = i; } } }
    if (m.cede) iCede = b;
  }
  const Vp = Float32Array.from(VB);
  for (const i of [iQuai, iCede]) for (let j = Math.max(0, i - 40); j <= Math.min(n - 1, i + 40); j++) Vp[j] = Math.min(Vp[j], Math.max(0.6, Math.sqrt(2 * 0.8 * Math.abs(j - i))));
  for (let i = 1; i < n; i++) Vp[i] = Math.min(Vp[i], Math.sqrt(Vp[i - 1] * Vp[i - 1] + 2 * 0.8));
  for (let i = n - 2; i >= 0; i--) Vp[i] = Math.min(Vp[i], Math.sqrt(Vp[i + 1] * Vp[i + 1] + 2 * 0.75));
  for (let i = 1; i < n; i++) TT[i] = TT[i - 1] + 1.06 / Math.max(0.6, (Vp[i] + Vp[i - 1]) / 2) + (i === iCede ? 3 : 0); // (au cédez-le-passage, l'arrêt et le coup d'œil)
  // (29/12/2026) la nationale, avant et après ce que comptent les horaires (morceau.horsHoraire) : i0, i1, où ils commencent et
  // finissent ; le temps prévu part de zéro en i0 (négatif avant)
  let i0 = 0, i1 = n - 1;
  for (const m of morceaux) if (m.horsHoraire && parNom[m.nom]) { const [a, b] = parNom[m.nom]; if (a === 0) i0 = b + 1; else i1 = a - 1; }
  if (i0) { const t0 = TT[i0]; for (let i = 0; i < n; i++) TT[i] -= t0; }
  // les zones où il n'entre pas tant qu'un véhicule du joueur y manœuvre (zone : { x, z, r }, sur le morceau qui y mène ou
  // qui en part) : il s'arrête l'avant à leur bord (i : son milieu à 6,2 m de plus)
  const zones = [];
  for (const m of morceaux) {
    if (!m.zone) continue;
    const zo = m.zone, a = Math.max(0, (parNom[m.nom] || [0])[0] - 80);
    for (let i = a; i < n; i++) if (Math.hypot(X[i] - zo.x, Z[i] - zo.z) < zo.r + 6.2) { zones.push({ i: Math.max(0, i - 1), x: zo.x, z: zo.z, r: zo.r }); break; }
  }
  // où il peut doubler un véhicule arrêté hors de la départementale (morceau.double : une route à deux voies, la voie d'en
  // face à gauche) : pas dans un virage (la vitesse permise sous 6 m/s, et 15 m de chaque côté), ni près du bout d'un
  // morceau (un carrefour, 25 m), du quai, du cédez-le-passage, d'une zone (la placette)
  const DB = new Uint8Array(n);
  for (const m of morceaux) { if (!m.double || !parNom[m.nom]) continue; const [a, b] = parNom[m.nom]; for (let i = a + 25; i <= b - 25; i++) DB[i] = 1; }
  for (let i = 0; i < n; i++) if (V[i] < 6) for (let j = Math.max(0, i - 15); j <= Math.min(n - 1, i + 15); j++) DB[j] = 0;
  const sans = (a, b) => { for (let i = Math.max(0, a); i <= Math.min(n - 1, b); i++) DB[i] = 0; };
  sans(iQuai - 60, iQuai + 25); sans(iCede - 45, iCede + 15); for (const zo of zones) sans(zo.i - 30, zo.i + 45);
  const Xf = Float32Array.from(X), Zf = Float32Array.from(Z), L = n - 1;
  // le point du chemin en s (Hermite entre deux points ; au-delà des bouts, dans le prolongement)
  const point = (s, o) => {
    if (s <= 0 || s >= L) {
      const i = s <= 0 ? 0 : L, e = s - i;
      o.x = Xf[i] + TX[i] * e; o.z = Zf[i] + TZ[i] * e; o.y = YS[i]; o.tx = TX[i]; o.tz = TZ[i];
      return o;
    }
    const i = Math.floor(s), t = s - i, t2 = t * t, t3 = t2 * t, j = i + 1;
    const h00 = 2 * t3 - 3 * t2 + 1, h10 = t3 - 2 * t2 + t, h01 = 3 * t2 - 2 * t3, h11 = t3 - t2;
    const d00 = 6 * t2 - 6 * t, d10 = 3 * t2 - 4 * t + 1, d11 = 3 * t2 - 2 * t;
    o.x = h00 * Xf[i] + h10 * TX[i] + h01 * Xf[j] + h11 * TX[j];
    o.z = h00 * Zf[i] + h10 * TZ[i] + h01 * Zf[j] + h11 * TZ[j];
    o.y = h00 * YS[i] + h10 * TY[i] + h01 * YS[j] + h11 * TY[j];
    o.tx = d00 * (Xf[i] - Xf[j]) + d10 * TX[i] + d11 * TX[j];
    o.tz = d00 * (Zf[i] - Zf[j]) + d10 * TZ[i] + d11 * TZ[j];
    return o;
  };
  return { X: Xf, Z: Zf, Y: YS, V, VB, SENS, CLI, TT, DB, n, L, i0, i1, iQuai, iCede, zones, morceaux: parNom, point };
}

/* ---------------------------------------------------------------- les horaires
   La ligne 12 part du quai B à h 22, de 7 h 22 à 19 h 22, du lundi au samedi (pas les jours fériés : outils.js, ferie). Une
   rotation : A, l'heure absolue de son départ (jour x 24 + heure) ; elle arrive au quai cinq minutes avant ; elle part du
   bout est de la départementale le temps du trajet avant (le temps prévu du chemin : une minute de jeu pour deux secondes),
   et y revient après, par le tunnel de la Garenne. Le trajet d'un bout à l'autre prend plus d'une heure de jeu : deux cars se relaient (k = A % 2). */
export const SERVICE_CAR = { de: 7, a: 19, depart: 22, attente: 5 };
export const enService = A => { const j = Math.floor(A / 24), h = A - j * 24; return !ferie(j) && jourSemaine(j) !== 0 && h >= SERVICE_CAR.de && h <= SERVICE_CAR.a; };
const LOIN_CAR = 470; // (à l'est, rien ne cache le car : il n'apparaît ni ne disparaît qu'au-delà de la brume, ou derrière la crête)
export function horaire(A, C) {
  const dep = A * 60 + SERVICE_CAR.depart, arr = dep - SERVICE_CAR.attente;
  return { A, dep, arr, debut: arr - C.TT[C.iQuai] / 2, fin: dep + (C.TT[C.i1] - C.TT[C.iQuai]) / 2 };
}
// le car en service autour de la minute m, k donné (ou null) ; la prochaine rotation à partir de m (le quai : ceux qui
// attendent)
export function rotationDe(m, k, C) {
  const h0 = Math.floor(m / 60);
  for (let A = h0 - 2; A <= h0 + 2; A++) { if (A % 2 !== k || !enService(A)) continue; const H = horaire(A, C); if (m >= H.debut && m < H.fin) return H; }
  return null;
}
export function prochaineRotation(m) { const h0 = Math.floor((m - SERVICE_CAR.depart) / 60); for (let A = h0; A < h0 + 72; A++) if (enService(A) && A * 60 + SERVICE_CAR.depart >= m - 0.5) return A; return null; }
// (en minutes de la journée : pour les essais et l'affichage)
export const heureCar = m => { const h = heureDe(m); return Math.floor(h / 60) + ' h ' + String(Math.floor(h % 60)).padStart(2, '0'); };

/* ---------------------------------------------------------------- le car de la ligne 12, qui vit
   Deux cars se relaient (k : les rotations paires ou impaires). Même interface que les voitures qui roulent pour ce qui
   s'en sert (main.js : AUTOS, pour les chocs du véhicule conduit et la conduite assistée ; OBSTACLES, pour les voitures de
   la départementale et du château ; vehicules.js : cercles, avec veh, h et d ; pilote.js : C, demiCar, sens) : x, z, v,
   son axe ax, az, ses cercles (dc, rc ; milieu : cinq, de -dc à dc), cogner. Absent, il est loin (x = 1e6).
   Il apparaît là où son horaire le met, hors de la vue, sur une place libre ; il arrive de l'est par la départementale
   (dans la voie z = 8,3), tourne à droite dans la route du château, monte, entre dans la rue des Varennes et la gare, s'arrête
   au quai B (il s'agenouille, ses portes s'ouvrent : pschitt), y attend le départ (h 22, et que tout le monde soit monté),
   repart, sort de la gare à gauche, file vers l'est jusqu'à la placette, prend la route de la Garenne (derrière Solumatic,
   le tunnel : ses phares allumés, de jour aussi), cède le passage avant la départementale (aux voitures des deux voies,
   aux cyclistes, au joueur), tourne à gauche dans la voie z = 11,7 et disparaît au bout est (x = 455, plus loin que le
   tour des voitures de la départementale, vehicules.js : BOUT_D). Il s'arrête derrière ce qui lui barre la route (un poteau
   couché aussi : mobilier.js, COUCHES) et klaxonne (de nouveau toutes les 15 s) ; il double un cycliste (ou ce qui est
   arrêté) quand la voie d'en face est libre ; hors de la départementale aussi (sur la route du château, dans la rue, sur la
   route de la Garenne : DB), ce qui est arrêté, un véhicule laissé là, un poteau couché ; un véhicule laissé pour de bon dans
   la placette ne l'empêche plus d'y entrer (occupee) ; il ne s'en va hors de la vue qu'en dernier recours, coincé une minute
   sans pouvoir doubler ; clignotants, feux stop, feux de détresse après un choc ; ses phares et ses lampes
   la nuit. Son conducteur (de près) : les mains au volant qui tourne avec les virages, la tête qui regarde la route, à
   droite et à gauche au stop, la porte au quai. Emprunté (main.js : prendreCar), il disparaît ; un autre reprend la ligne,
   au loin, vingt secondes plus tard au plus tôt.
   Sans saccades (Teddy, 01/12/2026 : « tu améliores les parcours des bus, moins de saccades. ») : le cap va d'un essieu à
   l'autre, posés sur le chemin continu (cheminLigne : point) ; la vitesse suit le chemin entre ses points, l'arrêt se fait
   en douceur, l'accélération change d'au plus 2 m/s³ (vitesse) ; le changement de voie passe par un ressort amorti (doubler) ;
   la caisse tangue et roule sur ses ressorts (poser). Mesuré sur une boucle entière (banc carfluide) : la vitesse de lacet
   changeait jusqu'à 11 rad/s d'une image à l'autre, 0,01 maintenant ; le plus fort freinage, 79 m/s² (l'arrêt d'un coup au
   quai), 0,9. Il roule à chaque image (quartier.js : maj), de loin aussi. */
const V1 = new THREE.Vector3(), PT = { x: 0, y: 0, z: 0, tx: 0, tz: 1 };
const GAUCHE = new Float32Array(2 * 140); // (la voie de gauche, le long de son chemin : enFace)
// sous la voûte du tunnel de la Garenne, ou sur la route à moins de 40 m de sa tête ouest, de 25 m de sa tête sud (pas
// sur la départementale ; relief.js) : les phares s'allument, de jour aussi
function presTunnel(x, z) {
  if (x < 220 || x > 330 || z < -130 || z > 20) return false;
  const T = axeTunnel(x, z);
  return Math.abs(T.v) < 5 && T.s > -40 && T.s < GARENNE.L + 25;
}
// la demi-largeur d'un véhicule du joueur (o : sa position, o.veh : sa physique ; son emprise, vehicules.js)
const demiLargeur = o => { const E = o.veh.d && o.veh.d.emprise; return E ? Math.max(-E[0][0], E[0][1]) : 1; };
export class LigneCar {
  // q : le quartier (quartier.js), qui donne : c.scene, c.conducteur(car, tenue), ses passagers (arrivee, depart, pret) ;
  // k : 0 ou 1 ; C : son chemin (cheminLigne)
  constructor(q, k, C) {
    this.q = q; this.k = k; this.C = C; this.s = 0; this.v = 0; this.a = 0; this.x = 1e6; this.z = 1e6; this.y = 0; this.ax = 0; this.az = 1; this.h = 0;
    this.dc = 4.3; this.rc = 1.45; this.milieu = true; this.demiCar = 6; this.sens = 0; this.veh = this; this.d = { off: [4.3, -4.3], r: 1.45 };
    this.corps = null; this.rigide = true; // (les chocs entre véhicules, chocs.js : très lourd, il suit son chemin ; vehicules.js, heurter, le lui laisse)
    this.etat = 'absent'; this.rot = null; this.H = null; this.rotFaite = -1; this.tQuai = 0; this.arret = 0; this.klaxon = false; this.detresse = 0; this.cri = null; this.conducteur = null;
    this.dec = 0; this.decBut = 0; this.dep = 0; this.tDep = 0; this.passe = null; this.obst = null; this.suivi = 0; this.cedeFait = false; this.tCede = 0; this.zoneAttente = false;
    this.ouv = 0; this.genou = 0; this.fermer = false; this.tCli = 0; this.tDepart = 0; this.braq = 0; this.coince = 0; this.attente = 0; this.tKlax = 0;
    // (sans saccades : le décalage de côté et sa vitesse, le but lissé ; la caisse sur ses ressorts, tangage et roulis et
    // leur vitesse ; le cap de l'image d'avant ; arrêté derrière quelque chose, il attend qu'il y ait de la place pour
    // repartir ; les roues avant voulues)
    this.decV = 0; this.decA = 0; this.decF = 0; this.tg = 0; this.tgV = 0; this.rl = 0; this.rlV = 0; this.hPrec = 0; this.retenu = false; this.braqVoulu = 0;
    this.uO = 0; this.obstPrec = null; this.libPrec = 0; this.libre = 1e9; this.engage = false; // (ce qui est devant lui : sa vitesse estimée, l'écart ; vitesse)
    this.nArr = 0; this.places = new Array(PLACES.length).fill(null); this.r = hasard(4219 + k); this.pourquoi = ''; // (pourquoi il a disparu : les essais)
    const m = this.m = modeleCar(12);
    this.mesh = m.groupe; m.groupe.visible = false; m.groupe.name = 'car de la ligne 12';
    m.groupe.userData.poste = { siege: m.siege, assise: CAR.assise, plancher: CAR.plancher, volant: m.volantCentre, rayon: CAR.volantR, inclinaison: CAR.volantInc, plafond: m.plafond };
    this.phares = m.phares; this.feux = m.feux;
    q.c.scene.add(m.groupe);
  }
  // un véhicule (ou le personnage) le touche : il s'arrête, feux de détresse
  cogner(qui, nx, nz, force) { this.v *= 0.3; this.a = 0; this.detresse = Math.max(this.detresse, (force ?? 0.5) > 0.6 ? 4 : 1); }
  // son conducteur (assis à sa place, dans la caisse : il s'agenouille avec elle)
  asseoir() {
    if (this.conducteur) return;
    this.q.c.conducteur(this, UNIFORME);
    const p = this.conducteur; this.m.caisse.add(p.m.groupe); p.m.groupe.position.copy(this.m.siege); p.m.groupe.visible = this.mesh.visible;
  }
  // le car en s, décalé de dec vers la gauche : son milieu sur le chemin, son cap d'un essieu à l'autre (chacun à sa place
  // sur le chemin : l'avant tourne le premier, comme un vrai), le sol sous ses deux essieux ; dt : depuis l'image d'avant
  // (les ressorts de la caisse ; 0 : posé d'un coup)
  poser(dt = 0) {
    const C = this.C, P = PT, s = this.s;
    C.point(s + CAR.zAv, P); const fx = P.x, fz = P.z, fy = P.y + bosseEn(P.x, P.z), tav = Math.atan2(P.tx, P.tz); // (bosseEn : un ralentisseur sous l'essieu, relief.js)
    C.point(s + CAR.zAr, P); const rx = P.x, rz = P.z, ry = P.y + bosseEn(P.x, P.z);
    C.point(s, P);
    let ax = fx - rx, az = fz - rz; const l = Math.hypot(ax, az) || 1; ax /= l; az /= l;
    // (en changeant de voie, il s'oriente vers où il va : sa vitesse de côté, vers la gauche, sur sa vitesse)
    const h0 = Math.atan2(ax, az), lacet = Math.atan2(this.decV, Math.sqrt(this.v * this.v + 4)), h = h0 + lacet;
    const x = P.x + az * this.dec, z = P.z - ax * this.dec;
    this.x = x; this.z = z; this.h = h; this.ax = Math.sin(h); this.az = Math.cos(h);
    this.y = ry + (fy - ry) * -CAR.zAr / (CAR.zAv - CAR.zAr);
    // (les roues avant : la tangente du chemin sous l'essieu avant, par rapport à la caisse ; en changeant de voie, un peu
    // plus de côté)
    this.braqVoulu = angle(tav - h0) + borne(this.decA * 0.06, -0.12, 0.12);
    this.mesh.position.set(x, this.y, z);
    this.mesh.rotation.set(-Math.atan2(fy - ry, l), h, 0);
    // la caisse, sur ses ressorts : agenouillée au quai (le côté de la porte descend), elle plonge au freinage et se
    // redresse en se balançant à l'arrêt, penche dans les virages (d'après la vitesse de lacet)
    const kg = lisse(this.genou), tgVoulu = 0.02 * Math.tanh(-0.2 * this.a);
    if (dt > 0) {
      const w = angle(h - this.hPrec) / dt, rlVoulu = 0.02 * Math.tanh(0.8 * this.v * w);
      this.tgV += ((tgVoulu - this.tg) * 48 - this.tgV * 5) * dt; this.tg += this.tgV * dt;
      this.rlV += ((rlVoulu - this.rl) * 40 - this.rlV * 7) * dt; this.rl += this.rlV * dt;
    } else { this.tg = tgVoulu; this.tgV = 0; this.rl = 0; this.rlV = 0; }
    this.hPrec = h;
    const c = this.m.caisse;
    c.rotation.set(this.tg, 0, kg * 0.035 + this.rl);
    c.position.y = -kg * 0.045;
  }
  absent() {
    this.etat = 'absent'; this.mesh.visible = false; this.x = this.z = 1e6; this.v = 0; this.sens = 0;
    this.phares.groupe.visible = this.phares.flaque.visible = false; this.m.nuit.visible = false;
    if (this.conducteur) this.conducteur.m.groupe.visible = false;
    this.q.vide(this); // (ses passagers rendus : quartier.js)
  }
  // le premier obstacle devant lui, sur son chemin (90 m : dans un virage aussi ; à 2,1 m de côté au plus ; vu de loin,
  // il freine en douceur, à 32 m il freinait fort) : l'écart libre
  // (mesuré depuis son milieu : il fait 12 m ; d'axe à axe, 14 m derrière un autre car, 10 m derrière un véhicule, 7,8 m
  // derrière un piéton ou un cycliste)
  ecart(liste, libre, c = null) {
    const C = this.C, i0 = Math.floor(this.s) + 1, i1 = Math.min(C.n - 1, i0 + 90), ox = this.az * this.dec, oz = -this.ax * this.dec;
    for (let k = 0; k < liste.length; k++) {
      const o = liste[k];
      if (!o || o === this || o.x === undefined || o.x > 1e5 || (this.engage && o.zVoie !== undefined && o.sens < 0)) continue;
      const ex = o.x - this.x, ez = o.z - this.z;
      if (ex * ex + ez * ez > 8464 || ex * this.ax + ez * this.az < -2 || autreEtage(o.x, o.z, o.y, this.y)) continue; // (o.y : sur la colline, au-dessus du tunnel de la Garenne, il ne le gêne pas)
      // (le point du chemin le plus proche, de mètre en mètre ; à moins de 2,1 m, ou, un véhicule du joueur arrêté, lui
      // dedans ou tout près : s'il ne reste pas la place d'un homme entre les deux, place)
      let d2 = c && this.joueurPres(o, c) ? (CAR.W / 2 + demiLargeur(o) + 0.9) ** 2 : 4.41, lo = -1;
      for (let j = i0; j <= i1; j++) { const dx = o.x - C.X[j] - ox, dz = o.z - C.Z[j] - oz, e = dx * dx + dz * dz; if (e < d2) { d2 = e; lo = j - this.s; } }
      if (lo > 0) {
        const g = o.demiCar || (o.veh && o.veh.genre === 'car') ? 14 : o.veh || o.C || o.zVoie !== undefined ? 10 : 7.8;
        if (lo - g < libre) { libre = lo - g; this.obst = o; }
      }
      // (un véhicule du joueur en travers, qui manœuvre : son milieu est à côté du chemin, mais l'un de ses deux cercles
      // y est ; l'écart compté depuis ce cercle. Un véhicule dans le sens de la route, sur l'autre voie, seulement s'il touche
      // sa caisse, 3 cm près (10 jusqu'au 27/12/2026 : le tracteur attelé qui l'attendait, droit dans sa file, le retenait) : le gros tracteur, 2,76 m de large, à peine décalé, retenait le car, qui le retenait lui aussi)
      const V = o.veh;
      if (V && V !== o && V.d && V.d.off && V.genre !== 'car' && V.genre !== 'velo') {
        const sx = Math.sin(V.h), cz = Math.cos(V.h), lim = (CAR.W / 2 + (Math.abs(Math.sin(V.h - this.h)) > 0.4 ? V.d.r + 0.25 : demiLargeur(o) + 0.03)) ** 2;
        for (let q = 0; q < 2; q++) {
          const px = o.x + sx * V.d.off[q], pz = o.z + cz * V.d.off[q];
          let e2 = lim, l2 = -1;
          for (let j = i0; j <= i1; j++) { const dx = px - C.X[j] - ox, dz = pz - C.Z[j] - oz, e = dx * dx + dz * dz; if (e < e2) { e2 = e; l2 = j - this.s; } }
          if (l2 > 0 && l2 - (9 + V.d.r) < libre) { libre = l2 - (9 + V.d.r); this.obst = o; } // (son avant à 3 m : la place de finir sa manœuvre)
        }
      }
    }
    return libre;
  }
  // les poteaux couchés (mobilier.js : COUCHES) sur son chemin, à 90 m : le premier de leurs points (tous les 60 cm) à moins
  // de sa demi-largeur, plus la leur, plus 20 cm, du chemin ; son avant s'arrête à 2,5 m
  ecartCouches(libre) {
    if (!COUCHES.length) return libre;
    const C = this.C, i0 = Math.floor(this.s) + 1, i1 = Math.min(C.n - 1, i0 + 90), ox = this.az * this.dec, oz = -this.ax * this.dec;
    for (let k = 0; k < COUCHES.length; k++) {
      const o = COUCHES[k];
      if ((o.x - this.x) ** 2 + (o.z - this.z) ** 2 > 10816) continue;
      const n = Math.max(1, Math.ceil(Math.hypot(o.x1 - o.x0, o.z1 - o.z0) / 0.6)), lim = (CAR.W / 2 + o.r + 0.2) ** 2;
      for (let q = 0; q <= n; q++) {
        const px = o.x0 + (o.x1 - o.x0) * q / n, pz = o.z0 + (o.z1 - o.z0) * q / n;
        for (let j = i0; j <= i1; j++) { const dx = px - C.X[j] - ox, dz = pz - C.Z[j] - oz; if (dx * dx + dz * dz < lim) { const lo = j - this.s - 8.5; if (lo < libre) { libre = lo; this.obst = o; } break; } }
      }
    }
    return libre;
  }
  // la voie d'en face est-elle libre, devant lui, sur portee mètres ? Sur la départementale : les voitures qui viennent en
  // face, ce qui est dans la voie d'en face. Ailleurs (Teddy, JOURNAL lot 43, « Reste » : un véhicule laissé sur son chemin
  // le retenait jusqu'à ce qu'il s'en aille hors de la vue), le long de son chemin, la voie de gauche (à 3,3 m) : ni voiture
  // du château, ni l'autre car, ni véhicule du joueur, ni cycliste, ni poteau couché ; une voiture du château qui
  // descendrait plus tard s'arrête devant lui (village.js), le temps qu'il finisse
  enFace(c, portee) {
    const sens = this.sens;
    if (sens) {
      for (const v of c.voitures) { const dx = (v.x - this.x) * sens; if (v.sens !== sens && dx > -12 && dx < portee) return false; }
      const zA = this.C.Z[Math.floor(this.s)] + (sens > 0 ? -3.4 : 3.4);
      for (const o of c.obstacles) { if (!o || o === this || o.x === undefined) continue; const dx = (o.x - this.x) * sens; if (Math.abs(o.z - zA) < 2.4 && dx > -8 && dx < (o.velo && o.ax !== undefined && o.ax * sens < -0.3 ? Math.min(portee, 110) : 45)) return false; } // (27/12/2026 : un cycliste qui vient en face compte jusqu'à 110 m, plus 45 : le car met dix secondes à doubler, il le croisait en pleine manœuvre, à hauteur du véhicule doublé, et pilait)
      for (const o of COUCHES) {
        // (le morceau du poteau dans la voie d'en face : à moins de la demi-largeur du car, plus la sienne, de son axe)
        const lim = CAR.W / 2 + o.r + 0.2, za = o.z0 - zA, zb = o.z1 - zA;
        if ((za > lim && zb > lim) || (za < -lim && zb < -lim)) continue;
        let ta = 0, tb = 1;
        if (Math.abs(zb - za) > 1e-6) { let t0 = (-lim - za) / (zb - za), t1 = (lim - za) / (zb - za); if (t0 > t1) { const e = t0; t0 = t1; t1 = e; } ta = Math.max(0, t0); tb = Math.min(1, t1); if (ta > tb) continue; }
        const a = (o.x0 + (o.x1 - o.x0) * ta - this.x) * sens, b = (o.x0 + (o.x1 - o.x0) * tb - this.x) * sens;
        if (Math.max(a, b) > -8 && Math.min(a, b) < 45) return false;
      }
      return true;
    }
    const C = this.C, i0 = Math.max(0, Math.floor(this.s) - 8), i1 = Math.min(C.n - 2, Math.floor(this.s) + portee), G = GAUCHE;
    // (les points de la voie de gauche, tous les 2 m)
    let n = 0;
    for (let j = i0; j <= i1; j += 2) { const a = Math.max(0, j - 1), b = j + 1, l = Math.hypot(C.X[b] - C.X[a], C.Z[b] - C.Z[a]) || 1; G[n * 2] = C.X[j] + (C.Z[b] - C.Z[a]) / l * 3.3; G[n * 2 + 1] = C.Z[j] - (C.X[b] - C.X[a]) / l * 3.3; if (++n >= G.length / 2) break; }
    const R2 = (portee + 12) ** 2;
    for (const Lst of [c.voitures, c.autres, c.cars, c.obstacles]) for (const o of Lst) {
      if (!o || o === this || o.x === undefined || o.x > 1e5 || (o.x - this.x) ** 2 + (o.z - this.z) ** 2 > R2) continue;
      const r = (o.demiCar ? 6.5 : 2.8) ** 2;
      for (let k = 0; k < n; k++) if ((o.x - G[k * 2]) ** 2 + (o.z - G[k * 2 + 1]) ** 2 < r) return false;
    }
    for (const o of COUCHES) {
      const m = Math.max(1, Math.ceil(Math.hypot(o.x1 - o.x0, o.z1 - o.z0) / 0.6)), r = (CAR.W / 2 + o.r + 0.3) ** 2;
      for (let q = 0; q <= m; q++) { const px = o.x0 + (o.x1 - o.x0) * q / m, pz = o.z0 + (o.z1 - o.z0) * q / m; for (let k = 0; k < n; k++) if ((px - G[k * 2]) ** 2 + (pz - G[k * 2 + 1]) ** 2 < r) return false; }
    }
    return true;
  }
  // au bas de la route du château : peut-il tourner à gauche dans la départementale ? (les voitures des deux voies, les
  // cyclistes, le joueur à pied ou en véhicule, un autre car)
  cedeOk(c) {
    const x0 = this.C.X[this.C.iCede];
    for (const v of c.voitures) { const ex = (x0 - v.x) * v.sens; if (ex > -9 && ex < 12 + v.v * 6) return false; }
    // (un cycliste qui vient vers le carrefour, à moins de 30 m, ou qui y est ; le joueur, un véhicule, tout près)
    for (const o of c.obstacles) {
      if (!o || o === this || o.x === undefined || o.x > 1e5 || o.z < 4 || o.z > 16) continue;
      // (27/12/2026 : celui qui vient de passer vers l'est, où le car va tourner, compte jusqu'à 24 m au-delà : parti sous son nez, le car le rattrapait dans son virage, le cycliste s'écartait devant lui et le car pilait net)
      if (o.velo && o.ax !== undefined) { const ex = (x0 - o.x) * Math.sign(o.ax || 1); if (ex > (o.ax > 0.3 && Math.abs(o.v || 0) > 0.5 ? -24 : -4) && ex < 30) return false; } // (28/12/2026 : tant qu'il roule ; arrêté 20 m plus loin pour faire demi-tour, le cycliste du bourg attendait que le car passe, qui attendait qu'il s'éloigne : le car ne repartait plus, la route de la Garenne et la départementale se remplissaient derrière eux, banc carnet2) else if (Math.abs(o.x - x0) < 16) return false;
    }
    // (l'autre car qui arrive par la départementale : on l'attend, sauf s'il est déjà engagé dans son virage, devant nous)
    const mm = this.C.morceaux.routeMontee, m0 = mm ? mm[0] : -1e9;
    for (const o of c.cars) if (o !== this && o.etat !== 'absent' && o.z > 4 && o.z < 16 && Math.abs(o.x - x0) < 40 && !(o.s > m0 - 12 && o.s < m0 + 30)) return false;
    return true;
  }
  // apparaître (absent) : la rotation que son horaire lui donne maintenant, là où il devrait être, hors de la vue, sur une
  // place libre (en avance ou en retard de quelques dizaines de mètres s'il le faut)
  apparaitre(c, vu) {
    const m = c.minutes, H = rotationDe(m, this.k, this.C);
    if (!H || H.A === this.rotFaite || m > H.fin - 3) return false;
    const C = this.C, sDe = t => { let a = 0, b = C.L; while (b - a > 1) { const mi = (a + b) >> 1; if (C.TT[mi] < t) a = mi; else b = mi; } return a; };
    const avant = m < H.arr, s0 = avant ? sDe((m - H.debut) * 2) : m < H.dep ? C.iQuai : sDe(C.TT[C.iQuai] + (m - H.dep) * 2);
    // (k = 17 : la caméra est sur la nationale, à l'est, elle le verrait surgir : il vient de derrière la crête, un peu en retard)
    for (let k = 0; k <= 17; k++) {
      if (k === 17 && !(avant && C.i0 && c.cam.x > 300 && m < H.debut + 25)) break;
      const s = k === 17 ? 3 : s0 + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * 12;
      if (s < 2 || (k < 17 && s < C.i0 + 2) || s > C.i1 - 30 || (avant ? s > C.iQuai : s < C.iQuai + 18)) continue;
      if (s > C.iQuai - 30 && s < C.iQuai) continue; // (pas dans la gare : il y entre)
      if (Math.abs(s - C.iCede) < 30 || C.V[s] < 5) continue; // (ni au carrefour d'en bas, ni dans un virage)
      const x = C.X[s], z = C.Z[s];
      if (vu(x, z, k === 17 ? 90 : x > 330 ? LOIN_CAR : 150) || !this.placeLibre(c, x, z)) continue;
      // il y est : ses passagers (ceux qui descendront au quai), son conducteur, en route
      this.rot = H.A; this.H = H; this.s = s; this.v = Math.min(C.VB[s], 7); this.a = 0; this.dec = 0; this.decV = 0; this.decA = 0; this.decF = 0; this.retenu = false; this.dep = 0; this.passe = null; this.suivi = 0;
      this.etat = avant ? 'route' : 'depart'; this.cedeFait = s > C.iCede; this.tCede = 0; this.ouv = 0; this.genou = 0; this.fermer = false; this.coince = 0; this.arret = 0; this.klaxon = false; this.detresse = 0;
      this.nArr = avant ? 1 + Math.floor(this.r() * 3) : 0;
      this.mesh.visible = true; this.m.ouvrir(0); this.m.girouette(avant ? 0 : 1); this.asseoir(); this.conducteur.m.groupe.visible = true;
      this.poser(); this.braq = this.braqVoulu;
      return true;
    }
    return false;
  }
  placeLibre(c, x, z) {
    for (const l of [c.obstacles, c.autres, c.voitures, c.cars]) for (const o of l) { if (!o || o === this || o.x === undefined) continue; if (Math.abs(o.x - x) < 18 && Math.abs(o.z - z) < 18) return false; }
    return true;
  }
  // à chaque image (c : { minutes, t, obstacles, autres, voitures, cars, cam }) ; rend vrai quand il klaxonne
  update(dt, c, vu) {
    if (this.etat === 'absent') {
      if (this.attente > 0) { this.attente -= dt; return false; } // (emprunté : la ligne reprend vingt secondes plus tard au plus tôt)
      this.apparaitre(c, vu);
      return false;
    }
    const C = this.C, m = c.minutes, H = this.H;
    // le temps a sauté (on a dormi), il a pris beaucoup de retard, ou il est resté bloqué longtemps : il s'en va, hors de la vue
    if ((m > H.fin + 45 || m < H.debut - 8 || this.coince > 60) && !vu(this.x, this.z, 120)) { this.pourquoi = this.coince > 60 ? 'coincé' : 'hors horaire'; this.rotFaite = this.rot; this.absent(); return false; }
    this.obst = null;
    // (engagé sur la départementale après le cédez-le-passage, il dégage le carrefour : les voitures qui vont vers l'ouest
    // s'arrêtent pour lui (vehicules.js), il ne s'arrête pas en travers de leur voie)
    this.engage = this.cedeFait && this.s > C.iCede - 1 && this.s < C.iCede + 24;
    let libre = this.ecartCouches(this.ecart(c.cars, this.ecart(c.voitures, this.ecart(c.autres, this.ecart(c.obstacles, 1e9, c)))));
    let but = C.L;
    if (this.etat === 'route') but = C.iQuai;
    else if (this.etat === 'quai') {
      but = this.s; this.tQuai += dt;
      this.ouv = Math.min(1, this.ouv + dt * (this.fermer ? -1.4 : 1.4) * (this.tQuai > 0.6 || this.fermer ? 1 : 0));
      if (this.fermer) this.ouv = Math.max(0, this.ouv);
      this.genou = borne(this.genou + dt * (this.fermer ? -0.9 : 0.9), 0, 1);
      // le départ : h 22 passé, au moins six secondes au quai, tout le monde monté (quartier.js : pret) ; les portes se
      // ferment, il se relève, il part
      if (!this.fermer && ((m >= H.dep && this.tQuai > 6 && this.q.pret(this)) || this.tQuai > 45)) { this.fermer = true; this.pschitt(c); this.q.depart(this); }
      if (this.fermer && this.ouv <= 0 && this.genou <= 0) { this.etat = 'depart'; this.fermer = false; this.tDepart = 0; this.m.girouette(1); }
    } else if (this.etat === 'depart' && !this.cedeFait) {
      but = C.iCede;
      if (this.s >= C.iCede - 1.2 && this.v < 0.3) { this.tCede += dt; if (this.tCede > 1.2 && this.cedeOk(c)) this.cedeFait = true; }
    }
    if (this.etat === 'depart') this.tDepart += dt;
    // (une zone où manœuvre un véhicule du joueur, devant lui : il attend à son bord, sans klaxonner)
    this.zoneAttente = false;
    for (const Zo of C.zones) if (this.s < Zo.i && this.s > Zo.i - 60 && this.occupee(Zo, c)) { but = Math.min(but, Zo.i); this.zoneAttente = true; }
    // doubler : sur la départementale, un cycliste qu'on suit (ou ce qui est arrêté devant), la voie d'en face libre
    const i = Math.min(C.n - 1, Math.floor(this.s));
    this.sens = C.SENS[i];
    this.doubler(dt, c, Math.min(libre, but - this.s));
    if (this.dep === 2) libre = this.ecartDouble(c);
    const libreB = but - this.s; // (son but : le quai, le cédez-le-passage, le bord d'une zone occupée, le bout)
    this.vitesse(dt, libre, libreB);
    libre = this.libre = Math.min(libre, libreB);
    this.s = Math.min(C.L, this.s + this.v * dt);
    if (this.etat === 'route' && this.s >= C.iQuai - 0.5 && this.v < 0.2) { this.etat = 'quai'; this.tQuai = 0; this.fermer = false; this.pschitt(c); this.q.arrivee(this); }
    if (this.etat === 'depart' && (this.s >= C.L - 0.5 || (this.s >= C.i1 - 0.5 && !vu(this.x, this.z, LOIN_CAR)))) { this.pourquoi = 'au bout'; this.rotFaite = this.rot; this.absent(); return false; } // (au bout est : x = 455)
    // arrêté devant quelque chose (pas à son arrêt) : il klaxonne une fois ; longtemps, il est coincé
    let cri = false;
    const aSonArret = this.etat === 'quai' || (this.etat === 'depart' && !this.cedeFait && this.s >= C.iCede - 1.2) || this.zoneAttente;
    // (retenu longtemps, sans pouvoir doubler : il klaxonne de nouveau toutes les 15 s)
    if (this.v < 0.3 && libre < 9 && !aSonArret) { this.arret += dt; this.coince += dt; if (this.arret > 1.5 && (!this.klaxon || this.arret > this.tKlax + 15)) { this.klaxon = true; this.tKlax = this.arret; cri = true; } } else { this.arret = 0; this.klaxon = false; this.tKlax = 0; if (this.v > 1) this.coince = 0; }
    if (this.zoneAttente && this.v < 0.3) this.coince += dt; // (un véhicule laissé là pour de bon : il finit par s'en aller, hors de la vue)
    // les roues tournent et braquent (poser : braqVoulu) ; le volant, les mains du conducteur
    this.braq += (this.braqVoulu - this.braq) * Math.min(1, dt * 6);
    const r = this.v * dt / CAR.r, M = this.m;
    M.rouesAr[0].rotation.x += r; M.rouesAv[0].rotation.x += r; M.rouesAv[1].rotation.x += r;
    M.pivots[0].rotation.y = M.pivots[1].rotation.y = this.braq;
    this.poser(dt);
    this.feuxMaj(dt, c, libre);
    return cri;
  }
  // sa vitesse (Teddy, 01/12/2026 : « moins de saccades ») : celle du chemin, ses virages anticipés (VB, prise entre deux
  // points, pas d'un mètre à l'autre) ; s'arrêter devant ce qui barre la route (libreO : l'écart, à suivre à sa vitesse
  // quand ça roule) ou à son but (libreB : le quai, le cédez-le-passage, une zone occupée), en freinant de 0,8 m/s² et de
  // moins en moins à la fin (l'arrêt sans à-coup) ; l'accélération change d'au plus 2 m/s³ (la secousse), sauf si quelque
  // chose se met devant lui, tout près : il freine fort ; arrêté derrière quelque chose, il attend un peu de place pour
  // repartir (pas à petits coups). Avant, l'écart pris d'un mètre à l'autre, 9 m/s³ au freinage, l'arrêt d'un coup au quai
  // et au cédez-le-passage (de 1 m/s à 0 en une image).
  vitesse(dt, libreO, libreB) {
    const C = this.C, i = Math.min(C.n - 2, Math.floor(this.s)), f = borne(this.s - i, 0, 1), v = this.v;
    let vC = C.VB[i] + (C.VB[i + 1] - C.VB[i]) * f;
    if (this.detresse > 0) { this.detresse -= dt; vC = 0; }
    if (this.dep === 1) vC = Math.min(vC, Math.max(v, 3));
    if (this.dep === 2 && this.dec < this.decBut - 0.4) vC = Math.min(vC, 2.5); // (tant qu'il n'a pas quitté sa voie, au pas)
    vC = Math.min(vC, vitesseBosse(this.x, this.z, this.ax, this.az, 0.9, 9)); // (un ralentisseur : au pas, ses 12 m passés ; relief.js)
    // (le chemin : on suit sa vitesse ; en arrivant sur un virage, on freine déjà de ce qu'elle descend)
    const pente = v > vC - 0.6 ? Math.min(0, (C.VB[i + 1] * C.VB[i + 1] - C.VB[i] * C.VB[i]) / 2) : 0;
    let aD = borne(1.2 * (vC - v) + pente, -1.2, 0.8), besoin = 0;
    // (ce qui est devant : sa vitesse, d'après l'écart qui change, lissée ; une autre chose devant, on repart de zéro)
    if (this.obst !== this.obstPrec || !(dt > 0) || Math.abs(libreO - this.libPrec) > 3) this.uO = 0;
    else this.uO += (borne(v + (libreO - this.libPrec) / dt, 0, 15) - this.uO) * Math.min(1, dt * 3);
    this.obstPrec = this.obst; this.libPrec = libreO;
    const B = 0.8, c0 = 0.35;
    for (let k = 0; k < 2; k++) {
      const u = k ? 0 : this.uO, d = (k ? libreB : libreO) - (k ? 0.25 : 0.25 + 0.9 * u);
      if (d > 90) continue;
      // (la vitesse qui permet de s'arrêter à d, ou d'arriver à u ; près du but, la décélération s'éteint)
      const vS = d > 0 ? Math.sqrt(2 * B * d + u * u + c0 * c0) - c0 : 0, bk = v > u ? (v * v - u * u) / (2 * Math.max(0.05, d)) : 0;
      let aS = 1.5 * (vS - v) - B * Math.max(0, vS - u) / (vS + c0);
      // (vu tard, déjà trop vite pour la courbe : la décélération qu'il faut, constante, pas plus)
      if (v > vS && d > 0.5) aS = Math.max(aS, -1.1 * bk - 0.1);
      aD = Math.min(aD, aS); besoin = Math.max(besoin, bk);
    }
    // (arrêté derrière quelque chose, ou à son but : il repart quand il y a de la place, pas centimètre par centimètre)
    if (this.retenu) { if (Math.min(libreO - 0.9 * this.uO, libreB) > 1.4) this.retenu = false; else aD = Math.min(aD, -2.3 * v); }
    // (quelque chose s'est mis devant lui, tout près : il freine aussi fort qu'il faut)
    const urgence = besoin > 1.8;
    if (urgence) aD = Math.min(aD, -Math.min(5, besoin));
    // (presque arrêté : la décélération s'éteint avec la vitesse, jamais plus de 4 fois la vitesse ; avant, il freinait
    // encore de 2 cm/s² à 1 mm/s et la vitesse tombait d'un coup à zéro : la secousse de la dernière image, 4 à 4,7 m/s³,
    // faisait tomber le banc carfluide une fois sur trois)
    else if (aD < 0 && v < 0.05) aD = Math.max(aD, -4 * v);
    const J = urgence ? 12 : 2;
    this.a += borne(aD - this.a, -J * dt, J * dt);
    this.v = Math.min(11, v + this.a * dt);
    // (arrêté : la vitesse s'éteint d'elle-même près du but, sans dernier coup de frein ; collé à ce qui est devant :
    // arrêté net)
    if (this.v < 1e-4 || (libreO < -1 && this.v > 0)) { this.v = 0; if (this.a < 0 || libreO < -1) this.a = 0; }
    if (this.v < 0.02 && Math.min(libreO - 0.9 * this.uO, libreB) < 1.05) this.retenu = true;
  }
  // un véhicule du joueur (un de ses deux cercles) dans la zone Zo, qui y manœuvre : le joueur au volant, ou tout près à pied,
  // ou il roule encore (laissé là pour de bon, arrêté, le joueur loin : le car entre, et s'arrête derrière lui ou le double,
  // comme ailleurs ; ecart)
  occupee(Zo, c) {
    for (const o of c.obstacles) {
      const V = o && o.veh;
      if (!V || V === o || !V.d || !V.d.off || V.genre === 'velo') continue;
      if (o !== c.conduit && Math.abs(V.v || 0) < 0.3 && !(c.pied && Math.abs(c.pied.x - o.x) < 15 && Math.abs(c.pied.z - o.z) < 15)) continue;
      const sx = Math.sin(V.h), cz = Math.cos(V.h);
      for (let q = 0; q < 2; q++) if (Math.hypot(o.x + sx * V.d.off[q] - Zo.x, o.z + cz * V.d.off[q] - Zo.z) < Zo.r + V.d.r) return true;
    }
    return false;
  }
  // en doublant : ce qui est devant lui, là où il est (sauf celui qu'il double ; tant qu'il n'a pas quitté sa voie, il va
  // au pas : vitesse)
  ecartDouble(c) {
    return this.devant(c.cars, this.devant(c.voitures, this.devant(c.obstacles, 1e9)));
  }
  // un véhicule du joueur arrêté, le joueur dedans ou tout près à pied (il en descend, il y charge, il livre : au bourg, le
  // véhicule de la tournée s'arrête au milieu de la chaussée, devant l'épicerie et la Treille)
  joueurPres(o, c) {
    const V = o.veh;
    if (!V || o.demiCar || Math.abs(V.v || 0) > 0.3) return false; // (pas un car de la ligne)
    // (seulement tourné comme lui, dans sa file : un véhicule garé en face, sur l'autre file, se croise ; devant le labo, le
    // van tourné vers l'est arrêtait le car nez à nez, et ne pouvait plus faire demi-tour)
    if (Math.sin(V.h) * this.ax + Math.cos(V.h) * this.az < 0.3) return false;
    const P = c.pied;
    return o === c.conduit || (P !== null && Math.abs(P.x - o.x) < 10 && Math.abs(P.z - o.z) < 10);
  }
  // le doubler : seulement s'il reste la place d'un homme entre les deux (sinon le car attend derrière)
  place(o, c) {
    if (!this.joueurPres(o, c)) return true;
    const la = (o.x - this.x) * this.az - (o.z - this.z) * this.ax;
    return 3.4 - la - CAR.W / 2 - demiLargeur(o) > 0.9;
  }
  devant(L, l) {
    for (let k = 0; k < L.length; k++) {
      const o = L[k];
      if (!o || o === this || o === this.passe || o.x === undefined || o.x > 1e5) continue;
      const ex = o.x - this.x, ez = o.z - this.z, lo = ex * this.ax + ez * this.az, la = ex * this.az - ez * this.ax;
      if (lo > 0 && lo < 40 && Math.abs(la) < 2.1) l = Math.min(l, lo - (o.veh || o.zVoie !== undefined || o.demiCar ? 10 : 7.8));
    }
    // (les poteaux couchés, sauf celui qu'il double)
    for (let k = 0; k < COUCHES.length; k++) {
      const o = COUCHES[k];
      if (o === this.passe) continue;
      const n = Math.max(1, Math.ceil(Math.hypot(o.x1 - o.x0, o.z1 - o.z0) / 0.6));
      for (let q = 0; q <= n; q++) {
        const ex = o.x0 + (o.x1 - o.x0) * q / n - this.x, ez = o.z0 + (o.z1 - o.z0) * q / n - this.z, lo = ex * this.ax + ez * this.az, la = ex * this.az - ez * this.ax;
        if (lo > 0 && lo < 40 && Math.abs(la) < CAR.W / 2 + o.r + 0.2) l = Math.min(l, lo - 8.5);
      }
    }
    return l;
  }
  // de combien son milieu a dépassé ce qu'il double, le long de son cap (un poteau couché : son bout le plus loin ; 13 m,
  // c'est l'avant 3,5 m au-delà)
  depasse(P) {
    if (!P) return 99;
    if (P.couche) return Math.min((this.x - P.x0) * this.ax + (this.z - P.z0) * this.az, (this.x - P.x1) * this.ax + (this.z - P.z1) * this.az) - P.r + 3.5;
    return (this.x - P.x) * this.ax + (this.z - P.z) * this.az;
  }
  // ce qui est arrêté dans sa propre voie, à sa hauteur ou juste devant (de 9 m derrière son milieu à 18 m devant, à moins
  // de 2,1 m de l'axe de son chemin) : il ne se rabat pas dessus (27/12/2026)
  dansSaVoie(c, sauf) {
    const C = this.C, i0 = Math.max(0, Math.floor(this.s) - 9), i1 = Math.min(C.n - 1, Math.floor(this.s) + 18);
    for (const Lst of [c.obstacles, c.voitures, c.autres]) for (const o of Lst) {
      if (!o || o === this || o === sauf || o.velo || o.x === undefined || o.x > 1e5 || (o.x - this.x) ** 2 + (o.z - this.z) ** 2 > 900) continue;
      if (Math.abs(o.v || (o.veh && o.veh.v) || 0) > 0.5) continue;
      for (let j = i0; j <= i1; j++) if ((o.x - C.X[j]) ** 2 + (o.z - C.Z[j]) ** 2 < 4.41) return o;
    }
    return null;
  }
  doubler(dt, c, libre) {
    const sens = this.sens, o = this.obst, C = this.C, i = Math.min(C.n - 1, Math.floor(this.s)), db = sens || C.DB[i];
    if (!db) { if (this.dep && this.dep < 3) { this.dep = 3; } } // (ni sur la départementale, ni là où il peut doubler : on revient dans sa voie)
    // (de quoi finir : sur la départementale, encore elle 90 m plus loin ; ailleurs, 50 m où il peut doubler)
    const assez = () => { if (sens) { const j = Math.min(C.n - 1, i + 90); return C.SENS[j] === sens; } for (let j = i; j <= Math.min(C.n - 1, i + 50); j += 5) if (!C.DB[j]) return false; return true; };
    if (this.dep === 0 && db && o && libre < 18 && assez()) {
      const arrete = o.velo ? false : (Math.abs(o.v || (o.veh && o.veh.v) || 0) < 0.3);
      this.suivi += dt;
      // (hors de la départementale, seulement ce qui est arrêté : un véhicule laissé là, un poteau couché ; un cycliste, il le
      // suit)
      if ((o.velo && sens && this.suivi > 1.2) || (arrete && this.arret > 3 && this.place(o, c))) {
        // (240 m libres en face, aussi pour un véhicule arrêté : parti à l'arrêt derrière lui, le car met une dizaine de
        // secondes à le doubler, et une voiture qui arrive à 11 m/s en fait 120 ; avec 120 m, elle s'arrêtait nez à nez avec
        // lui en pleine manœuvre et chacun attendait l'autre, relevé le 01/12/2026 sous la charge des bancs)
        if (this.enFace(c, 240)) { this.dep = 1; this.tDep = 0; this.passe = o; this.decBut = o.velo ? 2.2 : sens ? 3.4 : 3.3; }
      }
    } else if (this.dep === 0) this.suivi = Math.max(0, this.suivi - dt);
    if (this.dep) this.tDep += dt;
    if (this.dep === 1 && this.tDep > 1.2) this.dep = 2;
    if (this.dep === 2) {
      let P = this.passe, av = this.depasse(P);
      // (27/12/2026 : ce qu'il doublait est reparti, une voiture arrêtée derrière un véhicule laissé là, ou il l'a passé :
      // ce qui reste arrêté dans sa voie devient ce qu'il double ; avant, il se rabattait sur le van resté derrière elle,
      // jusque dans sa caisse, et pilait net)
      if (P && !P.couche && (av > 13 || Math.abs(P.v || (P.veh && P.veh.v) || 0) > 1.5)) { const q = this.dansSaVoie(c, P); if (q) { P = this.passe = q; av = this.depasse(P); } else if (av <= 13) av = 99; }
      // quelqu'un arrive en face : encore derrière (son avant pas encore à sa hauteur), on se rabat derrière ; engagé, on
      // finit (celui d'en face s'arrête pour lui : vehicules.js ; s'en retourner, c'était rentrer dans ce qu'on double)
      if (!this.enFace(c, 150) && av < -10) { this.dep = 3; this.tDep = 0; this.suivi = -5; } // (150 m : le temps de se rabattre avant qu'elle n'arrive)
      else if (av > 13) { this.dep = 3; this.tDep = 0; }
    }
    if (this.dep === 3 && Math.abs(this.dec) < 0.03 && Math.abs(this.decV) < 0.05) { this.dep = 0; this.passe = null; } // (le reste s'éteint de lui-même)
    // (de côté, en douceur : le but lissé, puis un ressort amorti, d'autant plus vif qu'il roule ; sa vitesse de côté
    // l'oriente, son accélération de côté braque un peu les roues : poser. Avant, il glissait de côté à vitesse
    // constante, et son cap sautait de 14 degrés au début et à la fin du changement de voie)
    const but = this.dep === 2 ? this.decBut : 0, w = 0.75 + 0.09 * Math.min(this.v, 9);
    this.decF += (but - this.decF) * Math.min(1, w * dt);
    this.decA = w * w * (this.decF - this.dec) - 2 * w * this.decV;
    this.decV += this.decA * dt; this.dec += this.decV * dt;
  }
  // les portes au quai : le soupir de l'air comprimé, de près
  pschitt(c) { if (c.son && Math.hypot(this.x - c.cam.x, this.z - c.cam.z) < 45) c.son('pschitt'); }
  feuxMaj(dt, c, libre) {
    const F = this.feux, C = this.C, i = Math.min(C.n - 1, Math.floor(this.s));
    this.tCli += dt;
    const on = this.tCli % 0.7 < 0.38, det = this.detresse > 0 && on;
    // les clignotants : le virage qui vient, en partant du quai (à gauche), en doublant (à gauche, puis à droite)
    let cli = this.etat === 'quai' ? (this.fermer ? 1 : 0) : C.CLI[i];
    if (this.etat === 'depart' && this.tDepart < 3) cli = 1;
    if (this.dep === 1 || this.dep === 2) cli = this.dep === 1 ? 1 : 0;
    if (this.dep === 3) cli = -1;
    if (this.etat === 'depart' && !this.cedeFait && this.s > C.iCede - 30) cli = 1;
    F.g.visible = (cli === 1 && on) || det; F.d.visible = (cli === -1 && on) || det;
    F.stop.visible = this.a < -0.6 || (this.v < 0.4 && (libre < 14 || this.etat === 'quai'));
  }
  // de près : le conducteur (ses mains, sa tête), le volant, les vantaux, les lampes la nuit ; dt : depuis la dernière fois
  vivre(dt, t, cam, nuit) {
    const d2 = (this.x - cam.x) ** 2 + (this.z - cam.z) ** 2, pres = d2 < 6400, M = this.m;
    M.voirDePres(d2 < 3600, d2 > 8100);
    M.ouvrir(this.ouv);
    M.volant.rotation.y = this.braq * 10;
    M.nuit.visible = nuit && d2 < 25600;
    this.phares.groupe.visible = this.phares.flaque.visible = nuit || presTunnel(this.x, this.z);
    const co = this.conducteur;
    if (!co) return;
    if (co.m.groupe.visible !== pres) co.m.groupe.visible = pres;
    if (!pres) return;
    co.volant = this.braq;
    // où il regarde : la route devant lui ; au stop, à gauche puis à droite ; au quai, la porte (le rétroviseur)
    const C = this.C;
    if (this.etat === 'quai') { porteDehors(this.x, this.z, this.h, V1); V1.y = 1.4; }
    else if (this.etat === 'depart' && !this.cedeFait && this.s > C.iCede - 4) { const g = Math.floor(t / 1.4) % 2; V1.set(this.x + (g ? -25 : 25), 1.6, 9); }
    else { C.point(this.s + 16 + this.v * 1.5, PT); V1.set(PT.x + this.az * this.dec, 1.8, PT.z - this.ax * this.dec); } // (un point qui glisse, pas d'un mètre à l'autre)
    co.regard = V1;
    co.pos.set(this.x, this.y, this.z); co.sync(dt, t);
  }
  // une place libre (au hasard, d'abord vers l'avant), ou -1
  placeLibreDedans() {
    const n = PLACES.length, i0 = Math.floor(this.r() * 8);
    for (let k = 0; k < n; k++) { const i = n - 1 - ((i0 + k) % n); if (!this.places[i]) return i; }
    return -1;
  }
  // un passager s'assoit (p : un Pieton du quartier), ou se lève
  assoir(p) {
    const i = this.placeLibreDedans();
    if (i < 0) return false;
    this.places[i] = p;
    const P = PLACES[i], g = p.m.groupe;
    this.m.caisse.add(g); g.position.set(P.x, CAR.plancher - 0.34, P.z + 0.04); g.rotation.set(0, 0, 0); g.scale.setScalar(p.m.echelle);
    p.assis = true; p.passager = true; p.y0 = CAR.plancher; p.siege = 0.46; p.transition = null; p.regard = null; p.telephone = false; p.outil = null;
    p.m.maillage.castShadow = false; p.sync(0, 0);
    return true;
  }
  lever(p) { const i = this.places.indexOf(p); if (i >= 0) this.places[i] = null; p.assis = false; p.passager = false; p.y0 = 0; p.siege = 0; }
  get passagers() { return this.places.filter(Boolean); }
}
// la tenue du conducteur des Cars Tuffeau : un pull marine sur une chemise bleu ciel, un pantalon marine, son badge
export const UNIFORME = { tenue: 'pull', haut: '#24324a', col: '#a9c6e0', bas: '#1d2533', badge: '#2f5d8a' };
