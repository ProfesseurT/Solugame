/* Les chariots du supermarché des Varennes (Le Grand Panier, quartier.js). Teddy, 09/12/2026 : « les chariots du
   supermarché qui sont transparent, on doit pouvoir les pousser en voiture ou a pied ».

   Le modèle (un seul, partout : emboîtés dans les abris, laissés sur le parking, poussés par les clients) : un panier de fil
   d'acier zingué dont la grille est dessinée dans le shader (modeles.js MAT_GRILLE : nette de près, fondue en gris au loin,
   jamais effacée), son cadre et ses montants en tubes, le rabat arrière qui bascule (le siège enfant rabattu contre lui),
   le châssis en U ouvert à l'arrière (il s'emboîte), le plateau du bas, quatre roulettes pivotantes, la poignée rouge
   et la plaque verte aux couleurs du Grand Panier, les pare-chocs verts. En instances : le corps (les tubes, plein, la
   seule ombre), la grille du panier, les rabats, les roulettes, les courses des clients (cinq appels de dessin, une passe
   d'ombre) ; une matrice n'est refaite que si son chariot a bougé. Dans une file, les paniers emboîtés se recouvrent
   (un tous les 30 cm, 86 cm de long) : la grille d'un sur trois suffit à la couvrir (plus celle du premier et du dernier),
   les rabats levés, cachés dans le panier de devant, ne sont pas dessinés (34 grilles les unes derrière les autres
   coûtaient 2 ms par image devant les abris).

   Ce qui vit :
   - les chariots emboîtés dans les deux abris (quatre files de 12 au plus) : figés, on en prend un (« Prendre un
     chariot »), on en range un (poussé droit dans une file qui a de la place, il s'y emboîte) ;
   - les chariots laissés sur le parking (PLACES : près des places, contre un massif, au bord de l'allée, à côté d'un abri,
     devant l'entrée) : libres. À pied, on les pousse en marchant dedans (ils roulent, pivotent, s'arrêtent peu à peu) ;
     « Pousser le chariot » : les mains sur la poignée, on le pousse en marchant, plus lentement, on tourne moins vite ;
     « Lâcher le chariot ». Un véhicule (le nôtre, garé ou conduit, le car de la ligne 12, les voitures) les pousse selon
     le choc : ils glissent, tournent, se renversent si c'est fort (« Relever le chariot »), avec un bruit de ferraille et
     de roulettes. Ils ne traversent ni les murs, ni les voitures garées, ni une marche de plus de 11 cm (20 tenus à la
     main) ; ils ne gênent personne : ce qui roule les écarte (rien ne s'arrête pour eux ; la conduite assistée passe au
     pas en les poussant, pilote.js : poussable) ;
   - les clients poussent le leur (le même modèle, qui les suit) : un véhicule arrive, ils s'écartent avec ;
   - Kévin, employé du Grand Panier (gilet jaune, casquette rouge), aux heures d'ouverture : il ramène aux abris ceux qu'on a
     éparpillés (déplacés de plus de 1,5 m de leur place, renversés, sortis d'un abri), un à la fois, par les allées
     (une grille de passage faite une fois) ; il relève un chariot couché ; il laisse celui qu'on lui prend, lâche le
     sien et s'écarte devant un véhicule. Loin de la caméra, son travail se fait tout seul. Plus tard, d'autres clients
     laissent de nouveau des chariots aux places vidées (hors de la vue).
   Gardé dans la sauvegarde avec ce qui a bougé dans le monde (main.js instantaneMonde : ch). */
import * as THREE from 'three';
import { B, C, MAT, MAT_GRILLE, T, teinter, fusion, indexer, compacter } from './modeles.js';
import { sol } from './relief.js';
import { natureSol } from './vehicules.js';
import { solQuartier, ouvertQ } from './quartier.js';
import { angle, borne, hache, hasard } from './outils.js';
import { Passant } from './pieton.js';
import { CHARIOTS as TX } from './textes.js';

import { succes } from './succes.js'; // (le carnet)
/* ------------------------------------------------------------------ le modèle
   Repère du chariot : l'avant vers +z, la poignée vers -z, le sol en y = 0. */
const ZR = -0.40, ZF = 0.46, ZF2 = 0.50;   // le panier : l'arrière (le rabat), l'avant en bas et en haut (il penche en avant)
const YH = 0.96, YBR = 0.58, YBF = 0.66;    // le haut du panier ; le fond à l'arrière et à l'avant (il remonte : on emboîte)
const XR = 0.27, XF = 0.215;                // demi-largeurs à l'arrière et à l'avant
const ZP = -0.53, YP = 1.02;                // la poignée
const PIVOTS = [[-0.235, -0.34], [0.235, -0.34], [-0.185, 0.39], [0.185, 0.39]]; // les roulettes (x, z)
const ACIER = '#c4c9cf', FIL = '#cfd4da', NOIR = '#2b2d31', VERT = '#1f4a33', ROUGE = '#c0392b';
const VY = new THREE.Vector3(0, 1, 0), VD = new THREE.Vector3(), QT = new THREE.Quaternion(), PT = new THREE.Vector3(), UN = new THREE.Vector3(1, 1, 1), MT = new THREE.Matrix4();
// un tube de a à b (sans ses bouts), en acier qui brille (T.carrosserie : le reflet du ciel)
function tube(a, b, r, c = ACIER, ty = T.carrosserie) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz);
  const g = C(r, r, L, 5, c, 0, 0, 0, 'y', 0, 0);
  QT.setFromUnitVectors(VY, VD.set(dx / L, dy / L, dz / L));
  g.applyMatrix4(MT.compose(PT.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), QT, UN));
  return teinter(g, c, ty);
}
// un panneau de grillage (un quadrilatère, ses fils dessinés par le shader d'après son type : 41 couché, 42 un côté, 43
// l'avant ou l'arrière)
function panneau(a, b, c, d, ty) {
  const g = new THREE.BufferGeometry(), p = new Float32Array([...a, ...b, ...c, ...a, ...c, ...d]);
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.computeVertexNormals();
  return teinter(g, FIL, ty);
}
const FINIR = l => { const g = fusion(l); indexer(g, true); return compacter(g); };
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
// (rend deux géométries : les tubes et le reste, plein ; les panneaux de grillage)
function geoCorps() {
  const L = [], Lg = [], G = T.grille, r = 0.0095;
  const bAR = [-XR, YBR, ZR], bAR2 = [XR, YBR, ZR], bAV = [-XF, YBF, ZF], bAV2 = [XF, YBF, ZF];
  const hAR = [-XR, YH, ZR], hAR2 = [XR, YH, ZR], hAV = [-XF, YH, ZF2], hAV2 = [XF, YH, ZF2];
  // le grillage : le fond, les deux côtés, l'avant
  Lg.push(panneau(bAR, bAR2, bAV2, bAV, G), panneau(bAR, bAV, hAV, hAR, G + 1), panneau(bAR2, bAV2, hAV2, hAR2, G + 1), panneau(bAV, bAV2, hAV2, hAV, G + 2));
  // le cadre du panier : le haut, le bas, les quatre montants, un renfort à mi-hauteur sur les côtés
  for (const [a, b] of [[hAR, hAV], [hAR2, hAV2], [hAV, hAV2], [hAR, hAR2], [bAR, bAV], [bAR2, bAV2], [bAV, bAV2], [bAR, bAR2], [bAR, hAR], [bAR2, hAR2], [bAV, hAV], [bAV2, hAV2]]) L.push(tube(a, b, r));
  for (const s of [-1, 1]) L.push(tube([s * XR, 0.78, ZR], [s * XF, 0.82, (ZF + ZF2) / 2], 0.007));
  // les montants arrière (des roulettes à la poignée, derrière le panier), les bras de la poignée
  for (const s of [-1, 1]) {
    const pied = [s * 0.235, 0.125, -0.34], haut = [s * 0.268, YH + 0.025, ZR - 0.035], bras = [s * 0.25, YP, ZP + 0.012];
    L.push(tube(pied, haut, 0.012), tube(haut, bras, 0.012));
  }
  // la poignée rouge, sa plaque verte (le Grand Panier), le monnayeur
  L.push(C(0.021, 0.021, 0.52, 8, ROUGE, 0, YP, ZP, 'x'), C(0.0235, 0.0235, 0.16, 8, VERT, 0, YP, ZP, 'x', 0, 0), B(0.075, 0.05, 0.06, ROUGE, -0.165, YP - 0.035, ZP + 0.045));
  // le châssis en U (ouvert à l'arrière : un chariot s'emboîte dans l'autre), ses deux jambes vers le fond du panier
  for (const s of [-1, 1]) L.push(tube([s * 0.235, 0.125, -0.34], [s * 0.185, 0.125, 0.39], 0.013), tube([s * 0.185, 0.125, 0.39], [s * XF, YBF, ZF - 0.02], 0.011));
  L.push(tube([-0.185, 0.125, 0.39], [0.185, 0.125, 0.39], 0.013));
  // le plateau du bas (grillage, un peu penché : deux plateaux emboîtés ne se confondent pas), son cadre, ses appuis
  const p0 = [-0.2, 0.19, -0.26], p1 = [0.2, 0.19, -0.26], p2 = [0.165, 0.225, 0.34], p3 = [-0.165, 0.225, 0.34];
  Lg.push(panneau(p0, p1, p2, p3, G));
  for (const [a, b] of [[p0, p1], [p1, p2], [p2, p3], [p3, p0]]) L.push(tube(a, b, 0.007));
  for (const s of [-1, 1]) L.push(tube([s * 0.2, 0.19, -0.26], [s * 0.226, 0.125, -0.27], 0.007), tube([s * 0.165, 0.225, 0.34], [s * 0.182, 0.125, 0.36], 0.007));
  // les pare-chocs verts : les coins de l'avant du panier, la barre devant les roulettes
  for (const s of [-1, 1]) L.push(B(0.045, 0.1, 0.045, VERT, s * XF, YH - 0.04, ZF2 - 0.005));
  L.push(C(0.026, 0.026, 0.42, 8, VERT, 0, 0.125, 0.405, 'x'));
  return [FINIR(L), FINIR(Lg)];
}
// le rabat arrière (en bas : fermé ; il bascule vers l'avant quand un chariot s'emboîte dedans), le siège enfant rabattu
// contre lui ; sa charnière en (y = YH - 0.005, z = ZR)
const CHARNIERE = [YH - 0.005, ZR];
function geoRabat() {
  const L = [], G = T.grille, z = ZR + 0.004, y0 = 0.6, y1 = YH - 0.015, x = 0.255;
  L.push(panneau([-x, y0, z], [x, y0, z], [x, y1, z], [-x, y1, z], G + 2));
  for (const [a, b] of [[[-x, y0, z], [x, y0, z]], [[-x, y0, z], [-x, y1, z]], [[x, y0, z], [x, y1, z]]]) L.push(tube(a, b, 0.0085));
  // le siège : sa planchette de plastique vert, rabattue (le haut), le grillage de l'assise
  const zs = ZR + 0.026;
  L.push(B(0.36, 0.065, 0.014, VERT, 0, YH - 0.06, zs), panneau([-0.17, 0.72, zs], [0.17, 0.72, zs], [0.17, YH - 0.095, zs], [-0.17, YH - 0.095, zs], G + 2));
  for (const s of [-1, 1]) L.push(tube([s * 0.17, 0.72, zs], [s * 0.17, YH - 0.095, zs], 0.006));
  L.push(tube([-0.17, 0.72, zs], [0.17, 0.72, zs], 0.006));
  return FINIR(L);
}
// une roulette pivotante (son pivot en (0, 0, 0), la roue en traîne derrière : elle suit le mouvement)
function geoRoue() {
  const L = [];
  L.push(C(0.022, 0.022, 0.03, 6, '#8d9399', 0, 0.112, 0), B(0.06, 0.008, 0.06, '#8d9399', 0, 0.096, -0.01));
  for (const s of [-1, 1]) L.push(B(0.007, 0.08, 0.045, '#8d9399', s * 0.022, 0.07, -0.03));
  L.push(C(0.055, 0.055, 0.032, 10, NOIR, 0, 0.055, -0.036, 'x'), C(0.02, 0.02, 0.036, 6, '#b9bec4', 0, 0.055, -0.036, 'x'));
  return FINIR(L);
}
// les courses dans le panier d'un client (sur le fond, qui monte vers l'avant)
function geoCourses() {
  const L = [], fond = z => YBR + (z - ZR) / (ZF - ZR) * (YBF - YBR);
  for (const [x, z, c, h, w] of [[-0.1, -0.1, '#e8c43a', 0.2, 0.16], [0.12, -0.2, ROUGE, 0.14, 0.16], [0.0, 0.18, '#7ab33a', 0.18, 0.18], [0.11, 0.25, '#ecf0f1', 0.25, 0.12], [-0.12, 0.2, '#3a6db3', 0.1, 0.14]])
    L.push(B(w, h, w * 1.1, c, x, fond(z) + h / 2, z));
  L.push(B(0.3, 0.1, 0.06, '#e9d8b4', 0, YBR + 0.07, -0.33)); // (un pack d'eau contre le rabat)
  return FINIR(L);
}

/* ------------------------------------------------------------------ les lieux
   Les chariots laissés : où les gens les laissent (x, z, cap). Les deux abris (quartier.js, PARK.abris) : deux files
   chacun, à 0,6 m de part et d'autre de son milieu ; on y entre par le sud (+z, l'allée), le chariot tourné vers le fond
   (cap pi) ; le premier emboîté à 1,75 m du fond, un tous les 30 cm. */
const PLACES = [
  [-67.6, -133.8, 0.15], [-71.25, -135.65, Math.PI / 2 + 0.12], [-43.4, -135.65, -Math.PI / 2 + 0.2], [-53.4, -140.2, 2.5],
  [-46.9, -140.4, Math.PI - 0.35], [-54.6, -142.6, Math.PI + 0.1], [-78.6, -141.9, Math.PI / 2 - 0.3], [-47.3, -132.4, 0.9],
  [-73.0, -144.4, 3.0], [-61.3, -131.2, -0.6], [-56.3, -145.1, 0.4],
];
const REMPLIS = [9, 8, 10, 7], CAPACITE = 12, PAS = 0.3, FOND = 1.75, BOUCHE = 2.3;
const PHI_LEVE = 1.25; // le rabat levé d'un chariot emboîté (rad)
// la grille de passage de l'employé (le parking, le parvis, l'entrée, jusqu'à la rue)
const GR = { x0: -86, z0: -150.3, n: 0.7, nx: 75, nz: 42 };
const EMPLOYE = { tenue: 'pull', haut: VERT, col: VERT, bas: '#2c3038', chaussures: '#2a2420', signalisation: '#e3ef3b', chapeau: 'casquette', chapeauC: ROUGE };
const POSTE = { x: -47.4, z: -147.0, zone: { x0: -48.2, z0: -147.6, x1: -46.6, z1: -146.6 } };

/* ------------------------------------------------------------------ la physique
   Un chariot debout : deux cercles le long de son axe ; ses roulettes pivotent, il roule aussi bien dans tous les sens
   (le frottement ne dépend pas de la direction), freiné par le roulement (selon le sol) et un peu par l'air, sa rotation
   amortie par les roulettes. Couché : ses deux cercles du côté où il est tombé, plus gros ; il glisse et racle. */
const R = 0.3, DC = 0.25, RC_COUCHE = 0.42, DX_COUCHE = 0.5, I_ROT = 0.1, E_MUR = 0.35, E_CH = 0.3, MARCHE = 0.11, MARCHE_T = 0.2;
const BASCULE = 0.44, K_BASCULE = 16; // l'angle où il passe de l'autre côté (le centre de gravité au-dessus de la roue) ; g / hauteur
const FROT = { asphalte: 0.55, paves: 0.8, gravier: 1.8, herbe: 2.6, vigne: 3.2 }; // (m/s² ; et 0,25 v de plus : les roulettes qui frottent, l'air)
const P2 = { x: 0, z: 0 };

export class Chariots {
  // c : { scene, camera, hud, col, son, unPassant(extra, r, oa), passantVit(p, dt, danger, ecraseur), lieux (lieux.quartier) }
  constructor(c) {
    this.c = c; this.col = c.col;
    const abris = c.lieux.abrisChariots;
    this.rangs = [];
    for (const [x, z] of abris) for (const dx of [-0.6, 0.6]) this.rangs.push({ x: x + dx, zf: z - FOND, zb: z + BOUCHE, l: [] });
    this.places = PLACES.map(([x, z, h]) => ({ x, z, h, occ: -1, vide: 0 }));
    // la réserve : ceux des abris, ceux laissés ; puis un par client qui pousse le sien
    const N = REMPLIS.reduce((a, b) => a + b, 0) + PLACES.length, NC = 2;
    this.N = N; this.liste = [];
    for (let i = 0; i < N + NC; i++) this.liste.push({ i, x: 0, z: 0, y: 0.03, h: 0, vx: 0, vz: 0, w: 0, etat: 'rang', dort: true, phi: 0, phiV: 0, s: 1, couche: false, rabat: 0, rabatV: 0, place: -1, rang: -1, roues: [0, 0, 0, 0], sale: true, anim: null, client: null, cache: false, tChoc: 0, porteur: null, hP: 0, abandon: 0, bouge: 0 });
    let k = 0;
    this.rangs.forEach((r, ri) => { for (let j = 0; j < REMPLIS[ri]; j++) this.emboiter(this.liste[k++], r, true); });
    this.places.forEach((p, pi) => this.poser(this.liste[k++], pi));
    for (let j = 0; j < NC; j++) { const ch = this.liste[N + j]; ch.etat = 'client'; ch.cache = true; }
    this.clients = [];
    // les maillages
    // (la grille ne porte pas d'ombre : une grille de 4 cm ne tient pas dans la carte d'ombre, dont un texel fait 4 cm ;
    // pleine, elle ferait une ombre de caisse ; le rabat non plus : ses tubes sont minces)
    const n = N + NC, mk = (g, m, nb, ombre) => {
      const im = new THREE.InstancedMesh(g, m, nb); im.castShadow = ombre; im.receiveShadow = true; im.matrixAutoUpdate = false;
      im.boundingSphere = new THREE.Sphere(new THREE.Vector3(-60, 0.5, -140), 30); im.name = 'chariots';
      c.scene.add(im); return im;
    };
    const [gTubes, gGrille] = geoCorps();
    this.corps = mk(gTubes, MAT, n, true); this.mGrille = mk(gGrille, MAT_GRILLE, n, false); this.rabats = mk(geoRabat(), MAT_GRILLE, n, false);
    this.mRoues = mk(geoRoue(), MAT, n * 4, false); this.courses = mk(geoCourses(), MAT, NC, false);
    this.maillages = [this.corps, this.mGrille, this.rabats, this.mRoues, this.courses];
    this.M = new THREE.Matrix4(); this.Mr = new THREE.Matrix4(); this.Mt = new THREE.Matrix4(); this.Mt2 = new THREE.Matrix4();
    this.tenu = null; this.prise = null; this.mains = new Map(); this.vitesses = new WeakMap(); this.change = false;
    this.employe = null; this.rE = hasard(5101); this.j = null; this.penche = null; this.minute = -1; this.G = null; this.tRoule = 0; this.proxies = []; this.nProx = 0;
    this.centre = new THREE.Vector3(-60, 0.5, -140); this.rayon = 30; this.loin = false;
    this.matrices(true);
  }

  /* ---------------------------------------------------------------- l'état de chacun */
  // emboîté au bout d'une file (au démarrage, ou rangé : sans animation)
  emboiter(ch, r, net = false) {
    const k = r.l.length;
    if (k) { const pr = this.liste[r.l[k - 1]]; pr.rabat = net ? PHI_LEVE : pr.rabat; pr.sale = true; }
    r.l.push(ch.i); ch.etat = 'rang'; ch.rang = this.rangs.indexOf(r); ch.place = -1; ch.couche = false; ch.phi = 0; ch.phiV = 0;
    ch.x = r.x; ch.z = r.zf + PAS * k; ch.h = Math.PI; ch.y = sol(ch.x, ch.z, 0.03); ch.vx = ch.vz = ch.w = 0; ch.dort = true; ch.rabat = 0; ch.sale = true;
    ch.roues.fill(0);
  }
  // laissé à la place pi (un peu de travers, comme on le laisse)
  poser(ch, pi) {
    const p = this.places[pi], j = hache(pi, ch.i);
    ch.etat = 'libre'; ch.place = pi; ch.rang = -1; p.occ = ch.i; ch.couche = false; ch.phi = 0; ch.phiV = 0; ch.rabat = 0;
    ch.x = p.x + (j - 0.5) * 0.3; ch.z = p.z + (hache(ch.i, pi) - 0.5) * 0.3; ch.h = p.h + (j - 0.5) * 0.3; ch.y = sol(ch.x, ch.z, 0.03);
    ch.vx = ch.vz = ch.w = 0; ch.dort = true; ch.sale = true;
    for (let k = 0; k < 4; k++) ch.roues[k] = (hache(ch.i, k) - 0.5) * 3;
  }
  // sorti de sa file (le dernier emboîté) : le rabat du précédent retombe
  sortir(r) {
    const i = r.l.pop(), ch = this.liste[i];
    if (r.l.length) { const pr = this.liste[r.l[r.l.length - 1]]; pr.rabatV = -1; }
    ch.rang = -1; return ch;
  }
  // libéré de sa place (on l'emmène, l'employé le range) : la place est vide depuis maintenant
  quitterPlace(ch, minutes) { if (ch.place >= 0) { const p = this.places[ch.place]; if (p.occ === ch.i) { p.occ = -1; p.vide = minutes; } ch.place = -1; } }
  reveiller(ch) { if (ch.dort) { ch.dort = false; } }
  // ses deux cercles (debout : le long de son axe ; couché : du côté où il est tombé)
  cercles(ch, k) {
    const sx = Math.sin(ch.h), sz = Math.cos(ch.h);
    if (ch.couche || ch.phi > 0.6) { const o = ch.s * DX_COUCHE; P2.x = ch.x + sz * o + sx * k * 0.22; P2.z = ch.z - sx * o + sz * k * 0.22; return RC_COUCHE; }
    P2.x = ch.x + sx * k * DC; P2.z = ch.z + sz * k * DC; return R;
  }

  /* ---------------------------------------------------------------- les chocs */
  // un cercle qui pousse (px, pz, pr), à la vitesse (vx, vz), infiniment lourd (un véhicule, quelqu'un qui marche, un
  // chariot tenu) : le chariot ch est sorti de lui et prend l'impulsion ; fort : il peut se renverser. Rend l'impulsion.
  pousse(ch, px, pz, pr, vx, vz, e, fort, y = null) {
    if (y !== null && Math.abs(y - ch.y) > 2.5) return 0; // (pas au même étage)
    let Jmax = 0;
    for (let k = -1; k <= 1; k += 2) {
      const rc = this.cercles(ch, k), qx = P2.x, qz = P2.z, dx = qx - px, dz = qz - pz, d2 = dx * dx + dz * dz, RR = pr + rc;
      if (d2 >= RR * RR || d2 < 1e-8) continue;
      const d = Math.sqrt(d2), nx = dx / d, nz = dz / d, prof = RR - d;
      ch.x += nx * prof; ch.z += nz * prof; ch.sale = true; ch.dort = false;
      const rx = qx - ch.x - nx * rc, rz = qz - ch.z - nz * rc; // (le point de contact, depuis le milieu du chariot)
      const vpx = ch.vx + ch.w * rz - vx, vpz = ch.vz - ch.w * rx - vz, vn = vpx * nx + vpz * nz;
      if (vn >= 0) continue;
      const rn = rz * nx - rx * nz, J = -(1 + e) * vn / (1 + rn * rn / I_ROT);
      // (et le frottement : ce qui le pousse l'entraîne un peu de côté)
      const vt = -vpx * nz + vpz * nx, rt = rz * -nz - rx * nx, Jt = borne(-vt * 0.35 / (1 + rt * rt / I_ROT), -0.4 * J, 0.4 * J);
      ch.vx += J * nx - Jt * nz; ch.vz += J * nz + Jt * nx; ch.w += (J * rn + Jt * rt) / I_ROT;
      ch.w = borne(ch.w, -14, 14);
      if (J > Jmax) Jmax = J;
      // un choc fort de côté (ou très fort) : il se renverse, du côté où on le pousse
      if (fort && !ch.couche && ch.phiV === 0 && ch.phi === 0) {
        const lat = nx * Math.cos(ch.h) - nz * Math.sin(ch.h);
        if (Math.abs(J * lat) > 3.2 || J > 6.5) { ch.s = lat >= 0 ? 1 : -1; ch.phiV = Math.min(7, 1.2 + Math.abs(J * lat) * 0.55 + (J > 6.5 ? 1.5 : 0)); }
      }
    }
    if (Jmax > 0.9 && this.c.son) this.bruit(ch, 'choc', Math.min(1, Jmax / 7));
    return Jmax;
  }
  bruit(ch, nom, k) {
    if (ch.tChoc > 0 && nom === 'choc') return;
    ch.tChoc = 0.12;
    const cam = this.c.camera.position, d = Math.hypot(ch.x - cam.x, ch.z - cam.z), a = Math.max(0, 1 - d / 45);
    if (a > 0) this.c.son.chariotCourses?.(nom, k * a * a);
  }
  // le véhicule qu'on conduit le touche (vehicules.js heurter, par les AUTOS de main.js : poussable) ; n : de lui vers le chariot
  heurte(ch, qui, nx, nz, prof) {
    const v = this.vitesses.get(qui), vx = v ? v.vx : qui.v * Math.sin(qui.h), vz = v ? v.vz : qui.v * Math.cos(qui.h);
    // (le cercle du chariot le plus près de lui, et celui du véhicule, en arrière de prof)
    let k0 = -1; { this.cercles(ch, -1); const a = P2.x * nx + P2.z * nz; this.cercles(ch, 1); if (P2.x * nx + P2.z * nz < a) k0 = 1; }
    const rc = this.cercles(ch, k0), RV = qui.d ? qui.d.r : 1;
    this.pousse(ch, P2.x - nx * (rc + RV - prof), P2.z - nz * (rc + RV - prof), RV, vx, vz, 0.4, true, qui.pos ? qui.pos.y : null);
  }

  /* ---------------------------------------------------------------- la vie, à chaque image
     X : { t, minutes, joueur, aPied, vehicules (main.js VEHICULES), autos (AUTOS), conduit (le véhicule qu'on conduit),
     danger, ecraseur, geste, dedans, remorque(p, r) } */
  maj(dt, X) {
    if (dt <= 0) return;
    const cam = this.c.camera.position, dCam = Math.hypot(cam.x - this.centre.x, cam.z - this.centre.z) - this.rayon;
    this.loin = dCam > 150;
    // (27/12/2026) derrière la brume (comptée dans l'axe de la caméra, comme main.js voirLoin : hauts d'un mètre, elle les
    // couvre à 6 m de sa fin), ils ne sont plus dessinés : de l'entrée est ou des Coteaux, tournés vers les Varennes,
    // 47 000 triangles et cinq appels de dessin pour rien
    { const fog = this.c.scene.fog, e = this.c.camera.matrixWorld.elements, c = this.centre;
      const voir = !fog || -((c.x - cam.x) * e[8] + (c.y - cam.y) * e[9] + (c.z - cam.z) * e[10]) - this.rayon < fog.far - 6;
      if (this.maillages[0].visible !== voir) for (const m of this.maillages) m.visible = voir; }
    // les vitesses de ce qui peut pousser (d'une image à l'autre)
    for (const v of X.vehicules) this.vitesse(v.p, v.p.pos.x, v.p.pos.z, dt);
    this.lacherSi(X.joueur, X);
    this.employeMaj(dt, X);
    this.majClients(dt, X);
    if (this.loin && !this.tenu) { this.majMinute(X); this.matrices(false); return; }
    // ce qui pousse les chariots libres : nos véhicules (sauf celui qu'on conduit : vehicules.js heurter, par poussable),
    // les autres (le car, les voitures, une voiture lâchée), les chariots des clients, ceux qu'on tient
    const L = this.liste, cx = this.centre.x, cz = this.centre.z, rB = this.rayon + 8;
    for (const v of X.vehicules) {
      const p = v.p; if (p === X.conduit) continue;
      if (Math.abs(p.pos.x - cx) > rB + 6 || Math.abs(p.pos.z - cz) > rB + 6) continue;
      const vv = this.vitesses.get(p), ax = Math.sin(p.h), az = Math.cos(p.h);
      for (const off of p.d.off) this.pousseurs(p.pos.x + ax * off, p.pos.z + az * off, p.d.r, vv ? vv.vx : 0, vv ? vv.vz : 0, 0.3, true, p.pos.y);
    }
    for (const vo of X.autos) {
      if (vo.poussable || vo.chariot || Math.abs(vo.x - cx) > rB + 8 || Math.abs(vo.z - cz) > rB + 8) continue;
      const vv = this.vitesse(vo, vo.x, vo.z, dt), ax = vo.ax ?? vo.sens, az = vo.az ?? 0, dc = vo.dc ?? 1.1, rc = vo.rc ?? 1.0;
      for (let k = -1; k <= 1; k += vo.milieu ? 0.5 : 2) this.pousseurs(vo.x + k * dc * ax, vo.z + k * dc * az, rc, vv.vx, vv.vz, 0.3, true, vo.y ?? 0);
    }
    for (const ch of L) if ((ch.etat === 'client' && !ch.cache) || ch.etat === 'tenu' || ch.etat === 'employe') for (let k = -1; k <= 1; k += 2) { const rc = this.cercles(ch, k); this.pousseurs(P2.x, P2.z, rc, ch.vx, ch.vz, 0.15, false, ch.y, ch); }
    // les chariots libres qui bougent
    let roule = null, vRoule = 0;
    for (const ch of L) {
      if (ch.tChoc > 0) ch.tChoc -= dt;
      if (ch.anim) { this.animer(ch, dt, X); continue; }
      if (ch.etat === 'rang') { if (ch.rabatV) this.rabattre(ch, dt); continue; }
      if (ch.etat !== 'libre' || ch.dort) continue;
      const n = Math.max(1, Math.ceil(Math.hypot(ch.vx, ch.vz) * dt / 0.18));
      for (let s = 0; s < n; s++) this.integrer(ch, dt / n, X);
      const v = Math.hypot(ch.vx, ch.vz), dc2 = (ch.x - cam.x) ** 2 + (ch.z - cam.z) ** 2;
      if (!ch.couche && v > 0.35 && dc2 < 900 && v > vRoule) { roule = ch; vRoule = v; }
    }
    // les roulettes qui roulent (le plus rapide, de près)
    this.tRoule -= dt;
    if (roule && this.tRoule <= 0) { this.tRoule = 0.25; this.bruitRoule(roule, vRoule); }
    if (this.tenu && this.tRoule <= 0 && Math.abs(X.joueur.v) > 0.4) { this.tRoule = 0.25; this.bruitRoule(this.tenu, Math.abs(X.joueur.v)); }
    this.majMinute(X);
    this.matrices(false);
  }
  bruitRoule(ch, v) {
    const cam = this.c.camera.position, a = Math.max(0, 1 - Math.hypot(ch.x - cam.x, ch.z - cam.z) / 30);
    if (a > 0) this.c.son.chariotCourses?.('roule', Math.min(1, v / 2.5) * a * a, v);
  }
  vitesse(o, x, z, dt) {
    let v = this.vitesses.get(o);
    if (!v) { v = { x, z, vx: 0, vz: 0 }; this.vitesses.set(o, v); return v; }
    const vx = (x - v.x) / dt, vz = (z - v.z) / dt;
    if (vx * vx + vz * vz > 900) { v.vx = v.vz = 0; } else { v.vx = vx; v.vz = vz; } // (téléporté : pas un choc)
    v.x = x; v.z = z;
    return v;
  }
  // un cercle qui pousse : tous les chariots libres qu'il touche (sauf moi)
  pousseurs(px, pz, pr, vx, vz, e, fort, y, moi = null) {
    for (const ch of this.liste) {
      if (ch === moi || ch.etat !== 'libre' || ch.anim) continue;
      const lim = pr + 1.0;
      if (Math.abs(ch.x - px) > lim || Math.abs(ch.z - pz) > lim) continue;
      this.pousse(ch, px, pz, pr, vx, vz, e, fort, y);
    }
  }
  // un pas de temps d'un chariot libre : sa chute, son roulement, les murs, les marches, les autres chariots
  integrer(ch, dt, X) {
    // la chute sur le côté (ou il se redresse, s'il n'a pas passé le point de bascule)
    if (ch.phiV !== 0 || (ch.phi > 0 && !ch.couche)) {
      ch.phiV += K_BASCULE * Math.sin(ch.phi - BASCULE) * dt; ch.phi += ch.phiV * dt; ch.sale = true;
      if (ch.phi >= Math.PI / 2) {
        ch.phi = Math.PI / 2;
        if (ch.phiV > 1.2) { this.bruit(ch, 'tombe', Math.min(1, ch.phiV / 5)); ch.phiV = -0.22 * ch.phiV; }
        else { ch.phiV = 0; ch.couche = true; this.change = true; }
      } else if (ch.phi <= 0) { ch.phi = 0; ch.phiV = Math.abs(ch.phiV) > 0.6 ? -0.3 * ch.phiV : 0; }
    }
    // le roulement (selon le sol), l'air ; couché, il racle
    const v = Math.hypot(ch.vx, ch.vz);
    if (v > 1e-4) {
      const sq = solQuartier(ch.x, ch.z), f = ch.couche ? 4.5 : ch.phi > 0.05 ? 2.2 : sq === 'asphalte' ? FROT.asphalte : ch.y > 0.035 && ch.y < 0.2 && sq === null && ch.z < -112 ? FROT.paves : FROT[natureSol(ch.x, ch.z, null, ch.y)] ?? 2.4;
      const nv = Math.max(0, v - (f + 0.25 * v) * dt), k = nv / v; ch.vx *= k; ch.vz *= k;
    }
    ch.w *= Math.exp(-(ch.couche ? 7 : 2.6) * dt);
    const x0 = ch.x, z0 = ch.z, y0 = ch.y;
    ch.x += ch.vx * dt; ch.z += ch.vz * dt; ch.h += ch.w * dt;
    // une marche trop haute : il bute (et rebondit)
    const yn = sol(ch.x, ch.z, y0);
    if (yn - y0 > MARCHE) { ch.x = x0; ch.z = z0; ch.vx *= -E_MUR; ch.vz *= -E_MUR; } else ch.y = yn;
    this.murs(ch, true);
    // les autres chariots (libres : chacun sa part ; les autres ne bougent pas)
    for (const o of this.liste) {
      if (o === ch || o.anim || (o.etat !== 'libre' && o.etat !== 'rang')) continue;
      if (Math.abs(o.x - ch.x) > 1.6 || Math.abs(o.z - ch.z) > 1.6 || o.etat === 'rang') continue;
      this.entre(ch, o);
    }
    ch.sale = true;
    // à l'arrêt : il s'endort (plus rien à calculer)
    if (Math.abs(ch.vx) < 0.02 && Math.abs(ch.vz) < 0.02 && Math.abs(ch.w) < 0.03 && ch.phiV === 0 && (ch.phi === 0 || ch.couche)) { ch.vx = ch.vz = ch.w = 0; ch.dort = true; this.change = true; }
  }
  // contre les murs (col.resoudre : les boîtes, les voitures garées) ; rebond et rotation selon le point touché
  murs(ch, rebond) {
    let dxT = 0, dzT = 0;
    for (let k = -1; k <= 1; k += 2) {
      const rc = this.cercles(ch, k), qx = P2.x, qz = P2.z;
      if (!this.col.resoudre(P2, rc, false, ch.y)) continue;
      const mx = P2.x - qx, mz = P2.z - qz; ch.x += mx; ch.z += mz; dxT += mx; dzT += mz;
      if (!rebond) continue;
      const nx = this.col.nx, nz = this.col.nz, rx = qx - ch.x - nx * rc, rz = qz - ch.z - nz * rc;
      const vpx = ch.vx + ch.w * rz, vpz = ch.vz - ch.w * rx, vn = vpx * nx + vpz * nz;
      if (vn < 0) {
        const rn = rz * nx - rx * nz, J = -(1 + E_MUR) * vn / (1 + rn * rn / I_ROT);
        ch.vx += J * nx; ch.vz += J * nz; ch.w += J * rn / I_ROT;
        if (J > 1.2) this.bruit(ch, 'choc', Math.min(1, J / 6));
      }
    }
    return dxT * dxT + dzT * dzT > 1e-10 ? Math.hypot(dxT, dzT) : 0;
  }
  // deux chariots libres l'un contre l'autre : chacun la moitié du chemin, l'impulsion partagée (même masse)
  entre(a, b) {
    for (let i = -1; i <= 1; i += 2) for (let j = -1; j <= 1; j += 2) {
      const ra = this.cercles(a, i), ax = P2.x, az = P2.z, rb = this.cercles(b, j), bx = P2.x, bz = P2.z;
      const dx = ax - bx, dz = az - bz, d2 = dx * dx + dz * dz, RR = ra + rb;
      if (d2 >= RR * RR || d2 < 1e-8) continue;
      const d = Math.sqrt(d2), nx = dx / d, nz = dz / d, p = (RR - d) / 2;
      a.x += nx * p; a.z += nz * p; b.x -= nx * p; b.z -= nz * p; b.dort = false; b.sale = true;
      const vn = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz;
      if (vn < 0) {
        const J = -(1 + E_CH) * vn / 2;
        a.vx += J * nx; a.vz += J * nz; b.vx -= J * nx; b.vz -= J * nz;
        const rax = ax - a.x, raz = az - a.z, rbx = bx - b.x, rbz = bz - b.z;
        a.w += 0.5 * J * (raz * nx - rax * nz) / I_ROT; b.w -= 0.5 * J * (rbz * nx - rbx * nz) / I_ROT;
        if (J > 0.8) this.bruit(a, 'choc', Math.min(1, J / 5));
      }
    }
  }
  // le rabat qui retombe (le chariot de derrière sorti de la file) ou se lève
  rabattre(ch, dt) {
    if (ch.rabatV < 0) { ch.rabat = Math.max(0, ch.rabat - 4 * dt); if (ch.rabat === 0) ch.rabatV = 0; }
    else { ch.rabat = Math.min(PHI_LEVE, ch.rabat + 5 * dt); if (ch.rabat === PHI_LEVE) ch.rabatV = 0; }
    ch.sale = true;
  }
  // un chariot qu'on range (il glisse dans sa file et s'emboîte) ou qu'on sort d'une file ; relevé
  animer(ch, dt, X) {
    const a = ch.anim; a.t = Math.min(a.d, a.t + dt); const u = a.t / a.d, l = u * u * (3 - 2 * u);
    ch.sale = true;
    if (a.genre === 'relever') {
      ch.phi = a.phi0 * (1 - l);
      if (a.t >= a.d) { ch.anim = null; ch.phi = 0; ch.couche = false; ch.phiV = 0; ch.dort = true; this.change = true; if (a.fin) a.fin(); }
      return;
    }
    const x = a.x0 + (a.x1 - a.x0) * l, z = a.z0 + (a.z1 - a.z0) * l;
    ch.vx = (x - ch.x) / dt; ch.vz = (z - ch.z) / dt; ch.x = x; ch.z = z; ch.h = a.h0 + angle(a.h1 - a.h0) * l; ch.y = sol(x, z, 0.03);
    this.roulettes(ch, dt);
    if (a.t < a.d) return;
    ch.anim = null; ch.vx = ch.vz = 0;
    if (a.genre === 'range') {
      const r = this.rangs[ch.rang], pr = r.l.length > 1 ? this.liste[r.l[r.l.length - 2]] : null;
      if (pr) pr.rabatV = 1;
      ch.etat = 'rang'; ch.dort = true; this.bruit(ch, 'emboite', 0.8); this.change = true;
    }
    if (a.fin) a.fin();
  }
  // les roulettes suivent le mouvement de leur pivot (elles pivotent vers où il va)
  roulettes(ch, dt) {
    const sx = Math.sin(ch.h), sz = Math.cos(ch.h);
    for (let k = 0; k < 4; k++) {
      const [px, pz] = PIVOTS[k], wx = sz * px + sx * pz, wz = -sx * px + sz * pz; // (le pivot, depuis le milieu, dans le monde)
      const vx = ch.vx + ch.w * wz, vz = ch.vz - ch.w * wx, v = Math.hypot(vx, vz);
      if (v < 0.05) continue;
      const lx = vx * sz - vz * sx, lz = vx * sx + vz * sz, voulu = Math.atan2(lx, lz); // (dans le repère du chariot)
      ch.roues[k] += angle(voulu - ch.roues[k]) * Math.min(1, dt * (3 + v * 9));
    }
  }

  /* ---------------------------------------------------------------- à pied (main.js marcher, après le déplacement du joueur) */
  // la vitesse du joueur qui pousse un chariot (plus lente) ; undefined : il n'en tient pas
  allure(force, courir, fleches) { return !this.tenu ? undefined : courir || (!fleches && force > 0.82) ? 3.0 : fleches ? 1.4 : 0.8 + 1.6 * force; }
  pied(j, dt, X) {
    if (dt <= 0) return;
    const vj = this.vitesse(j, j.pos.x, j.pos.z, dt);
    if (this.penche && (this.penche.t -= dt) <= 0) { if (j.outil === this.penche.m) j.outil = null; this.penche = null; }
    if (this.prise) { this.majPrise(j, dt); return; }
    if (this.tenu) { this.tenir(j, this.tenu, dt, X); return; }
    if (this.loin) return;
    // en marchant dedans, on le pousse devant soi ; contre un mur, il nous arrête
    for (const ch of this.liste) {
      if (ch.anim || (ch.etat !== 'libre' && !(ch.etat === 'client' && !ch.cache) && ch.etat !== 'employe')) continue;
      if (Math.abs(ch.x - j.pos.x) > 1.6 || Math.abs(ch.z - j.pos.z) > 1.6) continue;
      if (ch.etat === 'libre') {
        this.pousse(ch, j.pos.x, j.pos.z, j.r, vj.vx, vj.vz, 0.15, false, j.pos.y);
        this.murs(ch, true);
        if (ch.etat === 'libre') for (const o of this.liste) if (o !== ch && o.etat === 'libre' && Math.abs(o.x - ch.x) < 1.6 && Math.abs(o.z - ch.z) < 1.6) this.entre(ch, o);
      }
      // (ce qu'il reste de chevauchement : c'est nous qui reculons)
      for (let k = -1; k <= 1; k += 2) {
        const rc = this.cercles(ch, k), dx = j.pos.x - P2.x, dz = j.pos.z - P2.z, d2 = dx * dx + dz * dz, RR = rc + j.r;
        if (d2 < RR * RR && d2 > 1e-8) { const d = Math.sqrt(d2), p = (RR - d) / d; j.pos.x += dx * p; j.pos.z += dz * p; }
      }
    }
  }
  // tenu à la poignée : devant soi, tourné comme soi ; ce qui l'arrête nous arrête ; on tourne moins vite
  tenir(p, ch, dt, X) {
    if (ch.hP === null) ch.hP = p.h;
    const dh = angle(p.h - ch.hP), lim = 2.6 * dt;
    if (Math.abs(dh) > lim) p.h = ch.hP + Math.sign(dh) * lim;
    ch.hP = p.h;
    const E = p.m.echelle, dist = 0.5 * E - ZP, sx = Math.sin(p.h), sz = Math.cos(p.h);
    const x = p.pos.x + sx * dist, z = p.pos.z + sz * dist;
    ch.vx = (x - ch.x) / dt; ch.vz = (z - ch.z) / dt; ch.w = angle(p.h - ch.h) / dt;
    if (ch.vx * ch.vx + ch.vz * ch.vz > 400) { ch.vx = ch.vz = ch.w = 0; } // (téléporté)
    ch.x = x; ch.z = z; ch.h = p.h; ch.sale = true;
    // une marche trop haute devant, un mur, une voiture garée : il s'arrête, et nous avec
    const yn = sol(ch.x + sx * 0.4, ch.z + sz * 0.4, ch.y);
    if (yn - ch.y > MARCHE_T) { const b = this.vitesses.get(p); if (b) { p.pos.x -= b.vx * dt; p.pos.z -= b.vz * dt; ch.x -= b.vx * dt; ch.z -= b.vz * dt; } }
    else ch.y = sol(ch.x, ch.z, ch.y);
    const x1 = ch.x, z1 = ch.z;
    this.murs(ch, false);
    // nos véhicules (garés ou non) : il ne passe pas au travers
    for (const v of X.vehicules) {
      const q = v.p; if (Math.abs(q.pos.x - ch.x) > 6 || Math.abs(q.pos.z - ch.z) > 6) continue;
      const ax = Math.sin(q.h), az = Math.cos(q.h);
      for (const off of q.d.off) for (let k = -1; k <= 1; k += 2) {
        const rc = this.cercles(ch, k), dx = P2.x - q.pos.x - ax * off, dz = P2.z - q.pos.z - az * off, d2 = dx * dx + dz * dz, RR = rc + q.d.r;
        if (d2 < RR * RR && d2 > 1e-8) { const d = Math.sqrt(d2), pp = (RR - d) / d; ch.x += dx * pp; ch.z += dz * pp; }
      }
    }
    // les chariots emboîtés des abris (leur boîte) et les autres chariots qu'il pousse : pousseurs, plus haut
    p.pos.x += ch.x - x1; p.pos.z += ch.z - z1;
    this.roulettes(ch, dt);
    // poussé droit dans une file qui a de la place : il s'y emboîte
    if (p === X.joueur && Math.abs(p.v) > 0.15) {
      for (const r of this.rangs) {
        if (r.l.length >= CAPACITE || Math.abs(ch.x - r.x) > 0.38 || ch.z - r.zb < 0.15 || ch.z - r.zb > 1.3 || Math.abs(angle(ch.h - Math.PI)) > 0.5) continue;
        this.lacher(false); this.ranger(ch, r); succes.compter('chariots'); return;
      }
    }
  }
  // rangé dans la file r : il glisse jusqu'à sa place (et s'emboîte)
  ranger(ch, r, fin = null) {
    const k = r.l.length; r.l.push(ch.i); ch.rang = this.rangs.indexOf(r); ch.etat = 'rang';
    ch.anim = { genre: 'range', t: 0, d: 0.25 + Math.hypot(ch.x - r.x, ch.z - (r.zf + PAS * k)) * 0.35, x0: ch.x, z0: ch.z, h0: ch.h, x1: r.x, z1: r.zf + PAS * k, h1: Math.PI, fin };
    ch.couche = false; ch.phi = 0; ch.phiV = 0; ch.rabat = 0; ch.dort = false; this.change = true;
  }

  /* ---------------------------------------------------------------- les étiquettes, agir */
  // ce qu'on peut faire, à pied, ici : { txt, x, y, z, ch, r } ou null
  action(j) {
    if (this.prise) return null;
    if (this.tenu) { const ch = this.tenu; return this.act(TX.lacher, ch.x, ch.y + 1.45, ch.z, ch, null); }
    if (this.loin) return null;
    let best = null, bd = 1e9;
    for (const ch of this.liste) {
      if (ch.etat !== 'libre' || ch.anim || ch.phiV !== 0) continue;
      const dx = ch.x - j.pos.x, dz = ch.z - j.pos.z;
      if (dx * dx + dz * dz > 4) continue;
      let d;
      if (ch.couche) d = Math.hypot(dx, dz) - 0.2;
      else { const hx = ch.x + Math.sin(ch.h) * ZP, hz = ch.z + Math.cos(ch.h) * ZP; d = Math.hypot(hx - j.pos.x, hz - j.pos.z); }
      if (d < 1.15 && d < bd) { bd = d; best = ch; }
    }
    if (best) return this.act(best.couche ? TX.relever : TX.pousser, best.x, best.y + (best.couche ? 0.9 : 1.45), best.z, best, null);
    for (const r of this.rangs) {
      if (!r.l.length || r.anim) continue;
      const d = Math.hypot(r.x - j.pos.x, r.zb + 0.6 - j.pos.z);
      if (d < 1.25) return this.act(TX.prendre, r.x, 1.5, r.zb - 0.2, null, r);
    }
    return null;
  }
  act(txt, x, y, z, ch, r) { const a = this.A || (this.A = { txt: '', x: 0, y: 0, z: 0, ch: null, r: null }); a.txt = txt; a.x = x; a.y = y; a.z = z; a.ch = ch; a.r = r; return a; }
  agir(j, minutes) {
    const a = this.action(j);
    if (!a) return false;
    if (this.tenu) { this.lacher(); return true; }
    const ch = a.ch;
    if (a.r) {
      // prendre le dernier emboîté : on le tire de la file à reculons, les mains sur la poignée
      const r = a.r, c2 = this.sortir(r);
      c2.etat = 'libre'; this.change = true;
      const z1 = r.zb + 0.55;
      c2.anim = { genre: 'sort', t: 0, d: 0.3 + (z1 - c2.z) * 0.3, x0: c2.x, z0: c2.z, h0: Math.PI, x1: r.x, z1, h1: Math.PI, fin: () => this.prendre(j, c2, minutes) };
      this.prise = { ch: c2, t: 0, d: c2.anim.d, x0: j.pos.x, z0: j.pos.z, h0: j.h, x1: r.x, z1: z1 + 0.5 * j.m.echelle - ZP, h1: Math.PI, attend: true };
      return true;
    }
    if (ch.couche) {
      // le relever : on se penche, il se redresse
      ch.anim = { genre: 'relever', t: 0, d: 0.75, phi0: ch.phi, fin: null }; ch.vx = ch.vz = ch.w = 0;
      const E = j.m.echelle; this.penche = { t: 0.8, m: { d: [-0.2, 0.55 / E, 0.42], g: [0.2, 0.55 / E, 0.42] } }; j.outil = this.penche.m;
      j.h = Math.atan2(ch.x - j.pos.x, ch.z - j.pos.z);
      if (ch.porteur) this.employeLache('joueur');
      return true;
    }
    // le pousser : on va à la poignée
    const E = j.m.echelle, sx = Math.sin(ch.h), sz = Math.cos(ch.h), d = 0.5 * E - ZP;
    this.prise = { ch, t: 0, d: 0.28, x0: j.pos.x, z0: j.pos.z, h0: j.h, x1: ch.x - sx * d, z1: ch.z - sz * d, h1: ch.h, attend: false };
    ch.vx = ch.vz = ch.w = 0; ch.dort = true;
    this.prendre(j, ch, minutes, false);
    return true;
  }
  // les mains sur la poignée (à l'échelle du personnage : la poignée est à 1,02 m du sol)
  mainsDe(E) { let m = this.mains.get(E); if (!m) this.mains.set(E, m = { d: [-0.2, YP / E, 0.5], g: [0.2, YP / E, 0.5] }); return m; }
  prendre(j, ch, minutes, net = true) {
    if (ch.porteur) this.employeLache('joueur');
    this.quitterPlace(ch, minutes ?? 0);
    ch.etat = 'tenu'; ch.dort = false; ch.hP = null; this.tenu = ch; this.j = j; j.outil = this.mainsDe(j.m.echelle); this.change = true;
    if (net && this.prise) this.prise = null;
  }
  // on s'approche de la poignée (un court instant), puis on le tient
  majPrise(j, dt) {
    const P = this.prise, ch = P.ch;
    P.t = Math.min(P.d, P.t + dt); const u = P.t / P.d, l = u * u * (3 - 2 * u);
    j.pos.x = P.x0 + (P.x1 - P.x0) * l; j.pos.z = P.z0 + (P.z1 - P.z0) * l; j.h = P.h0 + angle(P.h1 - P.h0) * l; j.v = 0;
    if (P.attend) return; // (le chariot sort de sa file : animer ; à la fin, prendre)
    if (P.t >= P.d) { this.prise = null; ch.hP = j.h; }
  }
  // lâcher le chariot : il garde notre élan
  lacher(elan = true) {
    const ch = this.tenu; if (!ch) return;
    const j = this.j;
    this.tenu = null; this.prise = null;
    if (j && j.outil && j.outil.d[1] === YP / j.m.echelle) j.outil = null;
    ch.etat = 'libre'; ch.dort = false; this.change = true;
    if (!elan) { ch.vx = ch.vz = ch.w = 0; }
    else { ch.w *= 0.3; }
  }
  // (une téléportation, un geste, un véhicule, un intérieur : on le lâche sans élan)
  lacherSi(j, X) {
    if (!this.tenu && !this.prise) return;
    if (X.geste || X.dedans || !X.aPied || (this.tenu && Math.hypot(this.tenu.x - j.pos.x, this.tenu.z - j.pos.z) > 3)) {
      if (this.prise && this.prise.ch.anim) { this.prise.ch.anim.fin = null; this.prise.ch.etat = 'libre'; }
      this.prise = null; if (this.tenu) this.lacher(false);
    }
  }

  /* ---------------------------------------------------------------- les clients (quartier.js : passant(..., chariot)) */
  client(t) {
    const k = this.clients.length; if (k >= this.liste.length - this.N) return;
    const ch = this.liste[this.N + k]; ch.client = t; ch.cache = false; this.clients.push(ch);
    t.p.outil = this.mainsDe(t.p.m.echelle); t.allure = Math.min(t.allure, 1.05);
  }
  majClients(dt, X) {
    for (const ch of this.clients) {
      const t = ch.client, p = t.p, vu = p.m.groupe.visible;
      if (!vu) { if (!ch.cache) { ch.cache = true; ch.sale = true; } continue; }
      ch.cache = false;
      const E = p.m.echelle, d = 0.5 * E - ZP, x = p.pos.x + Math.sin(p.h) * d, z = p.pos.z + Math.cos(p.h) * d;
      ch.vx = (x - ch.x) / dt; ch.vz = (z - ch.z) / dt; ch.w = angle(p.h - ch.h) / dt;
      if (ch.vx * ch.vx + ch.vz * ch.vz > 400) ch.vx = ch.vz = ch.w = 0;
      if (Math.abs(x - ch.x) + Math.abs(z - ch.z) + Math.abs(ch.w) * dt < 1e-5) { ch.vx = ch.vz = ch.w = 0; continue; }
      ch.x = x; ch.z = z; ch.h = p.h; ch.y = sol(x, z, p.pos.y); ch.sale = true;
      // un véhicule sur son chariot : il recule avec (comme on repousse un passant hors d'un véhicule)
      for (const v of X.vehicules) {
        const q = v.p; if (Math.abs(q.pos.x - ch.x) > 6 || Math.abs(q.pos.z - ch.z) > 6) continue;
        const ax = Math.sin(q.h), az = Math.cos(q.h);
        for (const off of q.d.off) for (let k = -1; k <= 1; k += 2) {
          const rc = this.cercles(ch, k), dx = P2.x - q.pos.x - ax * off, dz = P2.z - q.pos.z - az * off, d2 = dx * dx + dz * dz, RR = rc + q.d.r;
          if (d2 < RR * RR && d2 > 1e-8) { const dd = Math.sqrt(d2), pp = (RR - dd) / dd; ch.x += dx * pp; ch.z += dz * pp; p.pos.x += dx * pp; p.pos.z += dz * pp; }
        }
      }
      this.roulettes(ch, dt);
    }
  }

  /* ---------------------------------------------------------------- l'employé du Grand Panier
     Il ramène aux abris les chariots éparpillés (errant) : par la grille de passage, il va derrière la poignée, le relève
     s'il est couché, le pousse jusque devant une file qui a de la place, l'y emboîte, revient à son poste. */
  errant(ch) {
    if (ch.etat !== 'libre' || ch.anim || !ch.dort || ch.abandon > 0) return false;
    if (ch.x < GR.x0 + 1 || ch.x > GR.x0 + GR.nx * GR.n - 1 || ch.z < GR.z0 + 1 || ch.z > GR.z0 + GR.nz * GR.n - 1) return false;
    if (ch.couche) return true;
    if (ch.place < 0) return true;
    const p = this.places[ch.place];
    return Math.hypot(ch.x - p.x, ch.z - p.z) > 1.5;
  }
  rangLibre(x, z) {
    let best = null, bd = 1e9;
    for (const r of this.rangs) { if (r.l.length >= CAPACITE) continue; const d = Math.hypot(r.x - x, r.zb - z) + r.l.length * 0.3; if (d < bd) { bd = d; best = r; } }
    return best;
  }
  employeMaj(dt, X) {
    const ouv = ouvertQ(X.minutes, 'supermarche'), cam = this.c.camera.position;
    let g = this.employe;
    if (!g) {
      if (!ouv || this.loin) return;
      const t = new Passant(this.c.unPassant(EMPLOYE, this.rE, { canne: false }), POSTE.zone, this.rE);
      t.cri = this.c.hud.etiquette('', 'bulle'); t.p.etq = t.cri; t.allure = 1.15;
      t.p.placer(POSTE.x, POSTE.z, 0); t.p.m.groupe.visible = false; this.c.scene.add(t.p.m.groupe);
      g = this.employe = { t, etat: 'poste', ch: null, r: null, chemin: null, k: 0, tA: 1, tB: 0, present: false, bloque: 0, xB: 0, zB: 0, cL: null, cR: null, dMin: 0, tProgres: 0 };
    }
    const t = g.t, p = t.p, d2 = (p.pos.x - cam.x) ** 2 + (p.pos.z - cam.z) ** 2, vis = d2 < 7225;
    // il arrive et part hors de la vue (aux heures d'ouverture)
    if (g.present !== ouv && (!vis || this.loin)) {
      g.present = ouv;
      if (!ouv) { this.employeLache(null); g.etat = 'poste'; } else p.placer(POSTE.x, POSTE.z, 0);
    }
    const voir = g.present && vis;
    if (p.m.groupe.visible !== voir) p.m.groupe.visible = voir;
    if (!g.present) return;
    if (!voir) { this.employeLoin(g, X); return; }
    g.tA -= dt;
    // devant un véhicule : il lâche le chariot et s'écarte (Passant : la fuite, le saut de côté)
    if ((t.fuite > 0 || p.sautT > 0 || t.ecrase > 0) && g.ch) this.employeLache('saute');
    switch (g.etat) {
      case 'poste': {
        if (g.tA > 0) break;
        g.tA = 2.5;
        let best = null, bd = 1e9;
        for (const ch of this.liste) if (this.errant(ch)) { const d = Math.hypot(ch.x - p.pos.x, ch.z - p.pos.z); if (d < bd) { bd = d; best = ch; } }
        if (!best || !this.rangLibre(best.x, best.z)) break;
        // derrière la poignée (couché : à côté de lui, du côté opposé à sa chute)
        const sx = Math.sin(best.h), sz = Math.cos(best.h);
        const ax = best.couche ? best.x - sz * best.s * 0.7 : best.x - sx * 1.15, az = best.couche ? best.z + sx * best.s * 0.7 : best.z - sz * 1.15;
        const ch = this.chemin(p.pos.x, p.pos.z, ax, az);
        if (!ch) { best.abandon = 120; break; } // (inaccessible : on réessaiera plus tard)
        g.ch = best; g.chemin = ch; g.k = 0; g.etat = 'va'; g.xB = best.x; g.zB = best.z; g.bloque = 0;
        if (this.rE() < 0.5) this.c.hud.bulle(t.cri, this.pick(TX.employe.va), 2.2);
        break;
      }
      case 'va': {
        const ch = g.ch;
        if (!ch || ch.etat !== 'libre' || ch.anim || Math.hypot(ch.x - g.xB, ch.z - g.zB) > 0.8) { this.employeLache(ch && ch.etat === 'tenu' ? 'joueur' : null); break; }
        if (this.suivre(g, dt)) {
          if (ch.couche) { g.etat = 'releve'; g.tA = 1.1; ch.anim = { genre: 'relever', t: 0, d: 0.9, phi0: ch.phi, fin: null }; this.c.hud.bulle(t.cri, this.pick(TX.employe.releve), 2.2); const E = p.m.echelle; p.outil = { d: [-0.2, 0.55 / E, 0.42], g: [0.2, 0.55 / E, 0.42] }; break; }
          this.employePrend(g);
        }
        break;
      }
      case 'releve': {
        t.cible.x = p.pos.x; t.cible.z = p.pos.z; t.attente = 1;
        if (g.tA > 0) break;
        p.outil = null;
        const ch = g.ch, sx = Math.sin(ch.h), sz = Math.cos(ch.h), ax = ch.x - sx * 1.15, az = ch.z - sz * 1.15;
        const c2 = this.chemin(p.pos.x, p.pos.z, ax, az);
        if (!c2) { this.employeLache(null); break; }
        g.chemin = c2; g.k = 0; g.etat = 'va'; g.xB = ch.x; g.zB = ch.z;
        break;
      }
      case 'pousse': {
        const ch = g.ch;
        if (!ch || ch.etat !== 'employe') { this.employeLache(null); break; }
        if (this.suivre(g, dt)) { g.etat = 'aligne'; g.tA = 6; }
        break;
      }
      case 'aligne': {
        // devant la file : tourné vers le fond, il pousse droit dedans
        const ch = g.ch, r = g.r;
        if (!ch || ch.etat !== 'employe') { this.employeLache(null); break; }
        if (r.l.length >= CAPACITE) { this.employeLache(null); break; }
        t.cible.x = r.x; t.cible.z = r.zb - 2; t.attente = 0; t.zone = POSTE.zone;
        if ((ch.z - r.zb < 1.0 && Math.abs(ch.x - r.x) < 0.45) || g.tA < 0) {
          p.outil = null; ch.porteur = null; ch.etat = 'libre';
          this.ranger(ch, r);
          if (this.rE() < 0.6) this.c.hud.bulle(t.cri, this.pick(TX.employe.range), 2.2);
          g.ch = null; g.etat = 'retour'; g.chemin = this.chemin(p.pos.x, p.pos.z, POSTE.x, POSTE.z); g.k = 0; t.allure = 1.15;
        }
        break;
      }
      case 'retour': {
        if (!g.chemin || this.suivre(g, dt)) { g.etat = 'poste'; g.tA = 4; t.zone = POSTE.zone; t.nouvelleCible(); }
        break;
      }
      case 'attend': { if (g.tA <= 0) { g.etat = 'retour'; g.chemin = this.chemin(p.pos.x, p.pos.z, POSTE.x, POSTE.z); g.k = 0; } break; }
    }
    const h0 = p.h;
    this.c.passantVit(t, dt, X.danger, X.ecraseur);
    if (g.ch && g.ch.etat === 'employe') { g.ch.hP = h0; this.tenir(p, g.ch, dt, X); }
  }
  pick(l) { return l[Math.floor(this.rE() * l.length)]; }
  employePrend(g) {
    const ch = g.ch, t = g.t, p = t.p;
    const r = this.rangLibre(ch.x, ch.z);
    if (!r) { this.employeLache(null); return; }
    const A = { x: r.x, z: r.zb + 2.2 + 0.5 * p.m.echelle - ZP };
    const c2 = this.chemin(p.pos.x, p.pos.z, A.x, A.z);
    if (!c2) { ch.abandon = 120; this.employeLache(null); return; }
    this.quitterPlace(ch, this.minutesJeu ?? 0);
    ch.etat = 'employe'; ch.porteur = g; ch.hP = p.h; ch.dort = false;
    p.h = ch.h; p.outil = this.mainsDe(p.m.echelle);
    // (aligné derrière la poignée)
    const E = p.m.echelle, d = 0.5 * E - ZP; p.pos.x = ch.x - Math.sin(ch.h) * d; p.pos.z = ch.z - Math.cos(ch.h) * d;
    g.r = r; g.chemin = c2; g.k = 0; g.etat = 'pousse'; t.allure = 1.0; this.change = true;
  }
  // il laisse le chariot (on le lui prend, un véhicule arrive, il n'y arrive pas) ; pourquoi : 'joueur', 'saute' ou null
  employeLache(pourquoi) {
    const g = this.employe; if (!g) return;
    const ch = g.ch;
    if (ch && ch.etat === 'employe') { ch.etat = 'libre'; ch.porteur = null; ch.dort = false; }
    if (ch && ch.anim && ch.anim.genre === 'relever' && g.etat === 'releve') { /* (il finit de se relever tout seul) */ }
    if (ch) ch.porteur = null;
    g.ch = null; g.t.p.outil = null; g.t.allure = 1.15;
    if (pourquoi === 'joueur') this.c.hud.bulle(g.t.cri, this.pick(TX.employe.joueur), 2.4);
    else if (pourquoi === 'saute') this.c.hud.bulle(g.t.cri, this.pick(TX.employe.saute), 2.0);
    g.etat = 'attend'; g.tA = pourquoi === 'saute' ? 3 : 1.5;
  }
  // suivre son chemin (le Passant marche vers chaque point) ; rend vrai au bout ; bloqué 4 s, ou 8 s sans que le reste du
  // chemin raccourcisse (il tourne autour d'un obstacle) : il abandonne
  suivre(g, dt) {
    const t = g.t, p = t.p, C = g.chemin;
    if (!C || g.k >= C.length) return true;
    if (g.cL !== C) { // (un nouveau chemin : la longueur qui reste après chaque point)
      g.cL = C; g.cR = new Float32Array(C.length); g.dMin = 1e9; g.tProgres = 0;
      for (let i = C.length - 2; i >= 0; i--) g.cR[i] = g.cR[i + 1] + Math.hypot(C[i + 1].x - C[i].x, C[i + 1].z - C[i].z);
    }
    let q = C[g.k];
    const dfin = g.k === C.length - 1 ? 0.55 : 0.75; // (au-delà de 0,5 m : Passant s'arrête et repart ailleurs)
    if (Math.hypot(q.x - p.pos.x, q.z - p.pos.z) < dfin) { g.k++; if (g.k >= C.length) return true; q = C[g.k]; }
    t.cible.x = q.x; t.cible.z = q.z; t.attente = 0;
    // (près du but, il ne ralentirait pas assez tôt : Passant marche à min(allure, 0,35 + 0,9 d))
    g.bloque = Math.abs(p.v) < 0.15 ? g.bloque + dt : 0;
    const reste = Math.hypot(q.x - p.pos.x, q.z - p.pos.z) + g.cR[g.k];
    if (reste < g.dMin - 0.3) { g.dMin = reste; g.tProgres = 0; } else g.tProgres += dt;
    if (g.bloque > 4 || g.tProgres > 8) { if (g.ch) g.ch.abandon = 60; this.employeLache(null); g.bloque = 0; g.tProgres = 0; g.cL = null; }
    return false;
  }
  // loin de la caméra : son travail se fait tout seul (un chariot toutes les trois minutes de jeu)
  employeLoin(g, X) {
    if (g.ch) {
      const ch = g.ch, r = g.r || this.rangLibre(ch.x, ch.z);
      g.t.p.outil = null;
      if (ch.anim) { ch.anim.t = ch.anim.d; this.animer(ch, 1 / 60, X); }
      if (r && (ch.etat === 'employe' || ch.etat === 'libre') && !ch.anim) { ch.porteur = null; this.quitterPlace(ch, X.minutes); this.emboiterVite(ch, r); }
      g.ch = null; g.etat = 'poste'; g.t.p.placer(POSTE.x, POSTE.z, 0);
    }
    if (X.minutes - g.tB < 3) return;
    g.tB = X.minutes;
    // (hors de la vue : un chariot ne saute jamais dans une file sous les yeux du joueur)
    for (const ch of this.liste) if (this.errant(ch) && !this.vu(ch.x, ch.z)) { const r = this.rangLibre(ch.x, ch.z); if (!r || this.vu(r.x, r.zb)) break; this.quitterPlace(ch, X.minutes); this.emboiterVite(ch, r); break; }
  }
  emboiterVite(ch, r) {
    const pr = r.l.length ? this.liste[r.l[r.l.length - 1]] : null;
    this.emboiter(ch, r); if (pr) { pr.rabat = PHI_LEVE; pr.sale = true; } this.change = true;
  }
  // une fois par minute de jeu : de nouveaux chariots laissés aux places vidées (hors de la vue, magasin ouvert) ; ceux
  // emmenés loin (au-delà de la grille) reviennent aux abris au bout de deux heures, hors de la vue
  majMinute(X) {
    const m = Math.floor(X.minutes); if (m === this.minute) return;
    this.minute = m; this.minutesJeu = X.minutes;
    for (const ch of this.liste) if (ch.abandon > 0) ch.abandon--;
    const ouv = ouvertQ(X.minutes, 'supermarche');
    for (const ch of this.liste) {
      if (ch.etat !== 'libre' || !ch.dort || ch.anim) continue;
      const dedans = ch.x > GR.x0 && ch.x < GR.x0 + GR.nx * GR.n && ch.z > GR.z0 && ch.z < GR.z0 + GR.nz * GR.n;
      if (dedans) { ch.bouge = 0; continue; }
      if (++ch.bouge < 120 || this.vu(ch.x, ch.z)) continue;
      const r = this.rangLibre(ch.x, ch.z); if (!r || this.vu(r.x, r.zb)) continue;
      this.quitterPlace(ch, X.minutes); this.emboiterVite(ch, r); ch.bouge = 0;
    }
    if (!ouv) return;
    for (const p of this.places) {
      if (p.occ >= 0 || X.minutes - p.vide < 40 || this.vu(p.x, p.z)) continue;
      if (this.liste.some(ch => ch.etat !== 'rang' && Math.abs(ch.x - p.x) < 1.2 && Math.abs(ch.z - p.z) < 1.2)) continue;
      let r = null; for (const q of this.rangs) if (q.l.length >= 4 && (!r || q.l.length > r.l.length)) r = q;
      if (!r || this.vu(r.x, r.zb)) continue;
      const ch = this.sortir(r); const pr = r.l.length ? this.liste[r.l[r.l.length - 1]] : null; if (pr) { pr.rabat = 0; pr.rabatV = 0; pr.sale = true; }
      this.poser(ch, this.places.indexOf(p)); this.change = true;
      break; // (un par minute)
    }
  }
  // (x, z) se voit-il ? (devant la caméra, à moins de 90 m)
  vu(x, z) {
    const cam = this.c.camera, dx = x - cam.position.x, dz = z - cam.position.z, l = Math.hypot(dx, dz);
    if (l > 90) return false; if (l < 10) return true;
    cam.getWorldDirection(VD);
    return (dx * VD.x + dz * VD.z) / l > 0.2;
  }

  /* ---------------------------------------------------------------- la grille de passage (une fois, à la première sortie) */
  grille() {
    if (this.G) return this.G;
    const G = new Uint8Array(GR.nx * GR.nz), P = { x: 0, z: 0 };
    for (let j = 0; j < GR.nz; j++) for (let i = 0; i < GR.nx; i++) {
      P.x = GR.x0 + (i + 0.5) * GR.n; P.z = GR.z0 + (j + 0.5) * GR.n;
      G[j * GR.nx + i] = this.col.resoudre(P, 0.5, false, 0.05) ? 0 : 1;
    }
    return (this.G = G);
  }
  // le plus court chemin (sur la grille, en huit directions), lissé ; null : pas de passage
  chemin(ax, az, bx, bz) {
    const G = this.grille(), NX = GR.nx, NZ = GR.nz;
    const cel = (x, z) => { const i = Math.floor((x - GR.x0) / GR.n), j = Math.floor((z - GR.z0) / GR.n); return i < 0 || j < 0 || i >= NX || j >= NZ ? -1 : j * NX + i; };
    const libreProche = c => {
      if (c < 0) return -1; if (G[c]) return c;
      const i0 = c % NX, j0 = (c - i0) / NX;
      for (let r = 1; r <= 3; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
        const i = i0 + di, j = j0 + dj; if (i < 0 || j < 0 || i >= NX || j >= NZ) continue; if (G[j * NX + i]) return j * NX + i;
      }
      return -1;
    };
    const a = libreProche(cel(ax, az)), b = libreProche(cel(bx, bz));
    if (a < 0 || b < 0) return null;
    const prec = this.prec || (this.prec = new Int32Array(NX * NZ)), file = this.file || (this.file = new Int32Array(NX * NZ));
    prec.fill(-1); prec[a] = a; let deb = 0, fin = 0; file[fin++] = a;
    while (deb < fin) {
      const c = file[deb++]; if (c === b) break;
      const i = c % NX, j = (c - i) / NX;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue;
        const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= NX || jj >= NZ) continue;
        const n = jj * NX + ii; if (!G[n] || prec[n] >= 0) continue;
        if (di && dj && (!G[j * NX + ii] || !G[jj * NX + i])) continue;
        prec[n] = c; file[fin++] = n;
      }
    }
    if (prec[b] < 0) return null;
    const pts = []; for (let c = b; ; c = prec[c]) { const i = c % NX; pts.push({ x: GR.x0 + (i + 0.5) * GR.n, z: GR.z0 + ((c - i) / NX + 0.5) * GR.n }); if (c === a) break; }
    pts.reverse(); pts[pts.length - 1] = { x: bx, z: bz };
    // lissé : on va droit tant qu'on voit le point suivant
    const voit = (p, q) => { const L = Math.hypot(q.x - p.x, q.z - p.z), n = Math.ceil(L / 0.3); for (let k = 1; k < n; k++) { const c = cel(p.x + (q.x - p.x) * k / n, p.z + (q.z - p.z) * k / n); if (c < 0 || !G[c]) return false; } return true; };
    const out = []; let k = 0;
    while (k < pts.length - 1) { let m = pts.length - 1; while (m > k + 1 && !voit(pts[k], pts[m])) m--; out.push(pts[m]); k = m; }
    return out.length ? out : [{ x: bx, z: bz }];
  }

  /* ---------------------------------------------------------------- les AUTOS de la conduite (main.js) : les chariots libres
     près du véhicule qu'on conduit, poussables (vehicules.js heurter les pousse ; la conduite assistée passe au pas) */
  autos(conduit) {
    this.nProx = 0;
    if (!conduit || this.loin) return this.proxies.length = 0, this.proxies;
    const P = this.proxies; let n = 0;
    for (const ch of this.liste) {
      if (ch.etat !== 'libre' || ch.anim) continue;
      if (Math.abs(ch.x - conduit.pos.x) > 40 || Math.abs(ch.z - conduit.pos.z) > 40) continue;
      let o = P[n]; if (!o) { const self = this; o = P[n] = { x: 0, z: 0, ax: 0, az: 0, dc: DC, rc: R, y: 0, v: 0, sens: 1, poussable: true, chariot: null, pousse(qui, nx, nz, prof) { self.heurte(this.chariot, qui, nx, nz, prof); } }; }
      const cx = ch.couche ? ch.x + Math.cos(ch.h) * ch.s * DX_COUCHE : ch.x, cz = ch.couche ? ch.z - Math.sin(ch.h) * ch.s * DX_COUCHE : ch.z;
      o.x = cx; o.z = cz; o.ax = Math.sin(ch.h); o.az = Math.cos(ch.h); o.dc = ch.couche ? 0.22 : DC; o.rc = ch.couche ? RC_COUCHE : R; o.y = ch.y; o.chariot = ch;
      n++;
    }
    P.length = n; this.nProx = n;
    return P;
  }

  /* ---------------------------------------------------------------- l'image : les matrices de ceux qui ont bougé */
  matrices(tout) {
    const M = this.M, Mr = this.Mr, Mt = this.Mt, L = this.liste;
    let n = 0, sx = 0, sz = 0, bouge = false;
    // (une file qui a changé : la grille et le rabat de chacun des siens se revoient)
    for (const r of this.rangs) if (r.nVu !== r.l.length) { r.nVu = r.l.length; for (const i of r.l) L[i].sale = true; }
    for (const ch of L) {
      if (!ch.cache) { sx += ch.x; sz += ch.z; n++; }
      if (!ch.sale && !tout) continue;
      ch.sale = false;
      if (ch.cache) M.makeScale(0, 0, 0);
      else {
        M.makeRotationY(ch.h).setPosition(ch.x, ch.y, ch.z);
        if (ch.phi > 0) { const o = ch.s * 0.26; M.multiply(Mt.makeTranslation(o, 0, 0)).multiply(Mr.makeRotationZ(-ch.s * ch.phi)).multiply(Mt.makeTranslation(-o, 0, 0)); }
      }
      this.corps.setMatrixAt(ch.i, M);
      // dans une file : la grille d'un sur trois (en comptant du dernier) et du premier ; le rabat du dernier, et de ceux
      // dont le rabat bouge encore
      let grille = true, rabat = true;
      if (ch.etat === 'rang' && !ch.anim && ch.rang >= 0) {
        const l = this.rangs[ch.rang].l, k = l.indexOf(ch.i), dernier = k === l.length - 1;
        grille = k === 0 || (l.length - 1 - k) % 3 === 0; rabat = dernier || ch.rabatV !== 0 || ch.rabat < PHI_LEVE - 0.01;
      }
      this.mGrille.setMatrixAt(ch.i, ch.cache || !grille ? ZERO : M);
      // le rabat, sur sa charnière
      if (ch.cache || !rabat) this.rabats.setMatrixAt(ch.i, ZERO);
      else { Mr.copy(M).multiply(Mt.makeTranslation(0, CHARNIERE[0], CHARNIERE[1])).multiply(this.Mt2.makeRotationX(-ch.rabat)).multiply(Mt.makeTranslation(0, -CHARNIERE[0], -CHARNIERE[1])); this.rabats.setMatrixAt(ch.i, Mr); }
      for (let k = 0; k < 4; k++) {
        if (ch.cache) { this.mRoues.setMatrixAt(ch.i * 4 + k, M); continue; }
        Mr.copy(M).multiply(Mt.makeTranslation(PIVOTS[k][0], 0, PIVOTS[k][1])).multiply(this.Mt2.makeRotationY(ch.roues[k]));
        this.mRoues.setMatrixAt(ch.i * 4 + k, Mr);
      }
      if (ch.i >= this.N) this.courses.setMatrixAt(ch.i - this.N, M);
      bouge = true;
    }
    if (!bouge) return;
    for (const m of this.maillages) m.instanceMatrix.needsUpdate = true;
    // la sphère qui les contient tous (le tri par la caméra et celle de l'ombre) ; les abris compris
    if (n) {
      const cx = sx / n, cz = sz / n; let r2 = 0;
      for (const ch of L) if (!ch.cache) r2 = Math.max(r2, (ch.x - cx) ** 2 + (ch.z - cz) ** 2);
      this.centre.set(cx, 0.6, cz); this.rayon = Math.sqrt(r2) + 1.3;
      for (const m of this.maillages) { m.boundingSphere.center.copy(this.centre); m.boundingSphere.radius = this.rayon; }
    }
  }

  /* ---------------------------------------------------------------- les taches de contact (main.js majTaches) */
  taches(t, vu) {
    if (this.loin) return;
    const cam = this.c.camera.position; let n = 0;
    for (const ch of this.liste) {
      if (ch.cache || ch.etat === 'rang' || n >= 8) continue;
      if ((ch.x - cam.x) ** 2 + (ch.z - cam.z) ** 2 > 900) continue;
      if (ch.couche) t.poser(ch.x + Math.cos(ch.h) * ch.s * 0.45, ch.z - Math.sin(ch.h) * ch.s * 0.45, 0.6, 0.55, ch.h, ch.y);
      else t.poser(ch.x, ch.z, 0.32, 0.5, ch.h, ch.y);
      n++;
    }
    void vu;
  }

  /* ---------------------------------------------------------------- la sauvegarde (main.js instantaneMonde : ch)
     { r : les files (les numéros des chariots, du fond à la bouche), l : les libres [numéro, x, z, cap, couché (0, ou le côté
     : -1, 1), hauteur], p : la place de chacun (le numéro du chariot qui y est, -1 : vide) } ; rien si rien n'a bougé */
  instantane() {
    if (!this.change) return undefined;
    const r2 = x => Math.round(x * 100) / 100, r3 = x => Math.round(x * 1000) / 1000, l = [];
    for (const ch of this.liste) {
      if (ch.i >= this.N || ch.etat === 'rang') continue;
      l.push([ch.i, r2(ch.x), r2(ch.z), r3(ch.h), ch.couche || ch.phi > 0.8 ? ch.s : 0, r2(ch.y)]);
    }
    return { r: this.rangs.map(r => r.l.slice()), l, p: this.places.map(p => p.occ) };
  }
  reprendre(S) {
    if (!S || !Array.isArray(S.r) || !Array.isArray(S.l)) return;
    // (chacun une fois, et seulement les nôtres : sinon on garde la place de départ)
    const vus = new Set(), ok = i => Number.isInteger(i) && i >= 0 && i < this.N && !vus.has(i) && vus.add(i);
    if (S.r.length !== this.rangs.length || !S.r.every(l => Array.isArray(l) && l.length <= CAPACITE && l.every(ok)) || !S.l.every(e => Array.isArray(e) && ok(e[0])) || vus.size !== this.N) return;
    for (const r of this.rangs) r.l.length = 0;
    for (const p of this.places) p.occ = -1;
    S.r.forEach((l, ri) => { const r = this.rangs[ri]; for (const i of l) this.emboiter(this.liste[i], r, true); });
    for (const [i, x, z, h, s, y] of S.l) {
      const ch = this.liste[i];
      ch.etat = 'libre'; ch.rang = -1; ch.place = -1; ch.x = x; ch.z = z; ch.h = h; ch.y = sol(x, z, y ?? 0.03);
      ch.couche = !!s; ch.s = s || 1; ch.phi = s ? Math.PI / 2 : 0; ch.phiV = 0; ch.rabat = 0; ch.vx = ch.vz = ch.w = 0; ch.dort = true; ch.sale = true;
    }
    if (Array.isArray(S.p)) S.p.forEach((i, pi) => { const ch = this.liste[i], p = this.places[pi]; if (p && ch && ch.etat === 'libre') { p.occ = i; ch.place = pi; } });
    this.change = true;
    this.matrices(true);
  }
}
