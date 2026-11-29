// La piste de danse de la soirée des portes ouvertes et ses lumières de bal (mission 4 ; Teddy, 29/11/2026 : « tu ajoutes
// des lumières de fête sur la piste de danse »). Le matériel d'un bal de village, sans marque :
// - aux deux coins de la piste côté maison, un pied de lumière (trépied, mât télescopique, barre en T) qui porte deux
//   projecteurs à LED (des PAR, chacun sur sa lyre) et, en haut du mât, un effet à faisceaux (un « derby » : quatre
//   faisceaux fins qui tournent) ;
// - au pied de la façade de la maison, quatre petits projecteurs posés au sol qui la colorent (deux de part et d'autre de
//   la porte, deux aux coins) ;
// - une boule à facettes pendue au croisement des guirlandes, au-dessus du milieu de la piste, son moteur, et le petit
//   projecteur qui la vise (un « pin spot », serré sur le mât des guirlandes côté sono) ;
// - les câbles, au sol, jusqu'à la sono.
// materielPiste(P) (monde.js : decorPortes) : ce matériel en morceaux du décor fusionné (les pieds, les projecteurs et les
// câbles avec la sono, la boule et le pin spot avec les guirlandes : posés avec eux à l'installation, fete.js, rangés avec
// eux), les boîtes de collision des pieds et des projecteurs de la façade.
// Piste (main.js) : la lumière, la nuit de la soirée seulement (portes.js : soiree) : la tache de couleur de chaque PAR sur
// les pavés, son faisceau dans l'air, sa lentille allumée ; la façade colorée ; les faisceaux du derby et leurs points qui
// tournent sur la piste ; les éclats de la boule, les reflets du pin spot sur ses facettes, qui tournent avec elle sur les
// pavés et sur la façade, et quelques éclats sur la boule elle-même. Couleurs et mouvements suivent la musique (portes.js :
// battement, le temps de la musique qu'on entend, audio.js : son.battement ; sans le son, l'horloge du jeu au même tempo) :
// une scène de couleurs par phrase de quatre mesures (seize temps), et dans chaque scène une façon de jouer (les PAR
// alternés à chaque temps, un chenillard qui fait le tour de la piste, une respiration lente) ; la boule tourne à son pas,
// un tour en 28 s : son moteur ne connaît pas la musique. Des couleurs franches mais chaudes (ambre, rose, bleu, violet),
// fondues d'une scène à l'autre, et des faisceaux légers : les danseurs restent lisibles.
// Légèreté : pas de vraie lampe de three.js (elle recompilerait toutes les matières) : un seul maillage additif de quads,
// de la matière des guirlandes allumées (le même programme, la même tache ronde), un appel de dessin ; dessiné et calculé
// seulement pendant la soirée et à portée de vue (rien à plus de 170 m de la piste, rien de calculé hors du champ) ; ses
// tableaux réécrits sur place à chaque image, sans allocation. Le matériel : aucun appel de dessin de plus (le décor).
// Interface : coupe (essais : tout éteint, pour mesurer), allumee (0 à 1 : la lumière, fondue à l'allumage et à
// l'extinction), nMaj (les images calculées), reflets (combien d'éclats de la boule à l'image).
import * as THREE from 'three';
import { B, C, S, UNI, deplacer } from './modeles.js';
import { sol } from './relief.js';
import { lod } from './lod.js';

const Y = 0.03;                  // le dessus des pavés de la cour (relief.js : les dalles), où se pose le matériel
const HB = 2.72;                 // la hauteur de la barre en T des deux pieds
const OUVERTURE = 0.19;          // rad : le demi-angle du faisceau d'un PAR (11 degrés)
const PORTE = -100;              // la porte de la maison du domaine (monde.js : maison, x -100, z -64, 16 x 10, 7,2 m)
const FACADE = { z: -59, x0: -107.9, x1: -92.1, h: 6.9 };
const MUR = FACADE.z + 0.1;      // où la lumière se pose sur la façade : devant les volets et les encadrements des fenêtres
const CHENE = { x: -99.5, z: -46.5 }; // le rond d'herbe de l'arbre de la cour (monde.js), un peu plus haut que les pavés
const BOULE_R = 0.16;            // la boule à facettes (30 cm)
const LOIN = 170;                // plus loin (la caméra), rien n'est dessiné ni calculé
const TOUR = 28;                 // s : un tour de la boule
const BPM = 128;                 // (quand le battement saute : un autre morceau, l'air qui reprend au début)
const NOIR = '#1e1e22', FER = '#3b3d44', LENTILLE = '#2b2d33', FIL = '#2b2b30', MIROIR = '#a3aab2';

const unitaire = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return { x: x / l, y: y / l, z: z / l }; };

// L'implantation, d'après la piste (monde.js : PORTES4 ; piste : x, z son milieu, dx, dz ses demi-côtés ; sono : la table de
// mixage) : les deux pieds, leurs PAR (où, ce qu'ils visent), les derbys, les projecteurs de la façade, la boule et son pin
// spot. Le même calcul pour le matériel (le décor) et pour la lumière.
function implanter(P) {
  const Q = P.piste, R = { pieds: [], pars: [], derbys: [], murs: [], boule: null, pin: null, sono: P.sono };
  for (const s of [-1, 1]) {
    const x = Q.x + s * (Q.dx + 0.75), z = Q.z - Q.dz - 1.05, h = Math.atan2(Q.x - x, Q.z - z);
    const bx = Math.cos(h), bz = -Math.sin(h), fx = Math.sin(h), fz = Math.cos(h);
    R.pieds.push({ x, z, h, bx, bz, fx, fz });
    // le derby, sur le haut du mât, sa lentille vers le milieu de la piste (ph : où en sont ses faisceaux, décalés de ceux
    // de l'autre)
    const d = { x: x + fx * 0.1, y: Y + HB + 0.08, z: z + fz * 0.1, ph: s > 0 ? Math.PI / 4 : 0 };
    d.a = unitaire(Q.x - d.x, Y - d.y, Q.z - d.z);
    R.derbys.push(d);
    // deux PAR sous la barre : celui du côté de la piste vise loin (les faisceaux des deux pieds se croisent au milieu),
    // l'autre le bord proche ; rang : leur ordre autour de la piste (le chenillard)
    for (const j of [-1, 1]) {
      const loin = j === -s, px = x + bx * 0.5 * j, pz = z + bz * 0.5 * j, py = Y + HB - 0.17;
      const tx = Q.x + (loin ? -s * 0.8 : s * 1.9), tz = Q.z + (loin ? 1.5 : -0.7), L = Math.hypot(tx - px, Y - py, tz - pz);
      R.pars.push({ x: px, y: py, z: pz, a: unitaire(tx - px, Y - py, tz - pz), L, tx, tz, r: L * Math.tan(OUVERTURE), rang: s < 0 ? (loin ? 2 : 0) : (loin ? 1 : 3) });
    }
  }
  // les projecteurs de la façade, au sol, à 40 cm du mur, entre les fenêtres (aux coins) et de part et d'autre de la porte
  for (const dx of [-4.8, -1.4, 1.4, 4.8]) R.murs.push({ x: PORTE + dx, z: FACADE.z + 0.4 });
  // la boule, au croisement des deux guirlandes en croix (monde.js : decorPortes, des mâts de la piste à la façade ; à 3,5 m)
  R.boule = { x: Q.x - 0.18, y: 3.08, z: Q.z - 0.5, haut: 3.49 };
  // le pin spot, serré sur le mât des guirlandes du côté de la sono (monde.js : mB), à 3,3 m, vers la boule
  const mx = Q.x - Q.dx - 0.2, mz = Q.z + Q.dz + 0.1, a = unitaire(R.boule.x - mx, R.boule.y - 3.3, R.boule.z - mz);
  R.pin = { mx, mz, x: mx + a.x * 0.1, y: 3.3 + a.y * 0.1, z: mz + a.z * 0.1, a };
  return R;
}

/* ------------------------------------------------------------ le matériel (le décor) */
const UP = new THREE.Vector3(0, 1, 0), QT = new THREE.Quaternion(), DIR = new THREE.Vector3();
// un tube de a à b (rayon r)
function tube(L, a, b, r, c, seg = 6) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz), g = C(r, r, l, seg, c);
  g.applyQuaternion(QT.setFromUnitVectors(UP, DIR.set(dx / l, dy / l, dz / l)));
  L.push(deplacer(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2));
}
// un câble au sol, de a à b ([x, z])
function cable(L, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1];
  L.push(B(Math.hypot(dx, dz) + 0.02, 0.014, 0.022, NOIR, (a[0] + b[0]) / 2, Y + 0.007, (a[1] + b[1]) / 2, Math.atan2(-dz, dx)));
}
// un projecteur (un cylindre le long de sa visée a, centré en p) : le corps, la bague, la lentille
function projecteur(L, p, a, r, long) {
  const at = k => [p.x + a.x * k, p.y + a.y * k, p.z + a.z * k];
  tube(L, at(-long / 2), at(long / 2 - 0.03), r, NOIR, 10);
  tube(L, at(long / 2 - 0.03), at(long / 2), r * 1.08, FER, 10);
  tube(L, at(long / 2 - 0.005), at(long / 2 + 0.004), r * 0.85, LENTILLE, 10);
}
export function materielPiste(P) {
  const R = implanter(P), sono = [], guirlandes = [], boites = [];
  for (const { x, z, h, bx, bz } of R.pieds) {
    // le trépied : le moyeu, trois jambes et leurs entretoises, les patins
    sono.push(C(0.045, 0.055, 0.14, 8, FER, x, Y + 0.6, z));
    for (let k = 0; k < 3; k++) {
      const a = h + Math.PI / 3 + k * 2 * Math.PI / 3, sa = Math.sin(a), ca = Math.cos(a);
      tube(sono, [x + sa * 0.04, Y + 0.58, z + ca * 0.04], [x + sa * 0.55, Y + 0.015, z + ca * 0.55], 0.014, NOIR);
      tube(sono, [x + sa * 0.025, Y + 0.22, z + ca * 0.025], [x + sa * 0.3, Y + 0.3, z + ca * 0.3], 0.008, NOIR, 4);
      sono.push(C(0.026, 0.026, 0.02, 6, NOIR, x + sa * 0.55, Y + 0.01, z + ca * 0.55));
    }
    // le mât télescopique (deux tubes, la bague de serrage), la barre en T et son raccord
    tube(sono, [x, Y + 0.5, z], [x, Y + 1.75, z], 0.024, NOIR, 8);
    sono.push(C(0.034, 0.034, 0.07, 8, FER, x, Y + 1.75, z));
    tube(sono, [x, Y + 1.75, z], [x, Y + HB, z], 0.018, NOIR, 8);
    sono.push(B(0.08, 0.08, 0.07, NOIR, x, Y + HB, z, h));
    tube(sono, [x - bx * 0.68, Y + HB, z - bz * 0.68], [x + bx * 0.68, Y + HB, z + bz * 0.68], 0.017, NOIR, 8);
    for (const s of [-1, 1]) sono.push(C(0.02, 0.02, 0.02, 6, FER, x + bx * 0.68 * s, Y + HB, z + bz * 0.68 * s, 'y'));
    boites.push([x, z, 0.9, 0.9]);
  }
  // les PAR, chacun sur sa lyre (deux joues de part et d'autre, serrées sous la barre)
  R.pars.forEach((p, i) => {
    const pied = R.pieds[i >> 1], { bx, bz, h } = pied;
    sono.push(B(0.05, 0.05, 0.05, FER, p.x, Y + HB, p.z, h), B(0.24, 0.014, 0.05, NOIR, p.x, Y + HB - 0.04, p.z, h));
    for (const s of [-1, 1]) sono.push(B(0.014, 0.16, 0.05, NOIR, p.x + bx * 0.115 * s, p.y + 0.05, p.z + bz * 0.115 * s, h));
    projecteur(sono, p, p.a, 0.092, 0.25);
  });
  // les derbys : un boîtier sur le raccord du mât, sa lentille en dôme
  R.derbys.forEach((d, i) => {
    const { x, z, h, fx, fz } = R.pieds[i];
    sono.push(B(0.3, 0.13, 0.19, NOIR, x - fx * 0.01, Y + HB + 0.1, z - fz * 0.01, h), B(0.32, 0.02, 0.02, FER, x - fx * 0.01, Y + HB + 0.175, z - fz * 0.01, h));
    sono.push(S(0.062, LENTILLE, d.x, d.y, d.z, 1, 0.8, 1, 1));
  });
  // les projecteurs de la façade : un étrier au sol, le projecteur levé vers le mur
  for (const m of R.murs) {
    sono.push(B(0.22, 0.03, 0.16, NOIR, m.x, Y + 0.015, m.z));
    for (const s of [-1, 1]) sono.push(B(0.014, 0.12, 0.04, NOIR, m.x + s * 0.1, Y + 0.08, m.z));
    projecteur(sono, { x: m.x, y: Y + 0.15, z: m.z }, unitaire(0, 1, -0.42), 0.075, 0.18);
    boites.push([m.x, m.z, 0.3, 0.26]);
  }
  // les câbles : du pied côté sono à la sono ; d'un pied à l'autre le long de la façade, en passant par ses projecteurs
  const [p0, p1] = R.pieds, zc = FACADE.z + 0.55, so = R.sono;
  cable(sono, [p0.x - 0.2, p0.z + 0.1], [so.x + 0.3, so.z - 0.15]);
  cable(sono, [p0.x, p0.z - 0.25], [p0.x - 0.15, zc]); cable(sono, [p1.x, p1.z - 0.25], [p1.x + 0.15, zc]);
  cable(sono, [R.murs[0].x, zc], [R.murs[3].x, zc]);
  // la boule à facettes, son moteur, son axe, sa suspension jusqu'au croisement des guirlandes ; le pin spot et son collier
  const b = R.boule;
  guirlandes.push(S(BOULE_R, MIROIR, b.x, b.y, b.z, 1, 1, 1, 2));
  guirlandes.push(C(0.006, 0.006, 0.07, 4, FER, b.x, b.y + BOULE_R + 0.03, b.z), B(0.075, 0.07, 0.075, NOIR, b.x, b.y + BOULE_R + 0.095, b.z));
  tube(guirlandes, [b.x, b.y + BOULE_R + 0.13, b.z], [b.x, b.haut, b.z], 0.004, FIL, 4);
  guirlandes.push(S(0.018, FER, b.x, b.haut + 0.01, b.z));
  const pn = R.pin;
  guirlandes.push(C(0.085, 0.085, 0.05, 8, FER, pn.mx, 3.3, pn.mz));
  projecteur(guirlandes, { x: pn.x + pn.a.x * 0.06, y: pn.y + pn.a.y * 0.06, z: pn.z + pn.a.z * 0.06 }, pn.a, 0.045, 0.16);
  return { sono, guirlandes, boites };
}

/* ------------------------------------------------------------ la lumière */
const lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const AMBRE = lin('#ffa23a'), ROSE = lin('#ff4d8f'), BLEU = lin('#4f72ff'), VIOLET = lin('#a05cff'), ROUGE = lin('#ff4a36'), OR = lin('#ffd27a'), TURQUOISE = lin('#33d1c4');
const BLANC = lin('#fff0d8'), AMPOULE = lin('#ffd890'); // (la lumière du pin spot ; une ampoule des guirlandes)
// les scènes : trois couleurs chacune (les PAR jouent les deux premières, la façade la troisième et la première)
const SCENES = [[AMBRE, ROSE, BLEU], [BLEU, VIOLET, AMBRE], [ROSE, OR, VIOLET], [ROUGE, AMBRE, BLEU], [TURQUOISE, VIOLET, ROSE], [VIOLET, AMBRE, TURQUOISE]];
// les quads du maillage, dans l'ordre : les taches des PAR au sol, la façade, les points des derbys au sol ; les faisceaux
// des PAR, des derbys, du pin spot ; les halos (lentilles des PAR, des derbys, des projecteurs de la façade, du pin spot ;
// la boule), les éclats sur la boule (le pin spot, les guirlandes qu'elle reflète), ses reflets
const N = { taches: 4, murs: 4, points: 8, fPar: 4, fDerby: 8, fPin: 1, halos: 12, eclats: 16, scint: 10, reflets: 200 };
const O = {}; { let o = 0; for (const k in N) { O[k] = o; o += N[k]; } O.total = o; }
const NF = 420; // les facettes de la boule (leurs normales, réparties sur la sphère)

export class Piste {
  // c : { scene, camera, lieux (monde.js : lieux ; portesOuvertes : la piste, la sono), carte (la tache ronde des guirlandes) }
  constructor(c) {
    this.c = c; const P = c.lieux.portesOuvertes; this.Q = P.piste; this.R = implanter(P);
    this.coupe = false; this.allumee = 0; this.nMaj = 0; this.reflets = 0;
    this.t = 0; this.b = 0; this.tps = null; this.nTps = 0; this.ph = null; this.scene = 0; this.rot = 0; this.angle = 0; this.pret = false;
    this.y0 = Y; this.nRefl = N.reflets; this.nEcl = N.eclats; this.nScint = N.scint;
    // les couleurs du moment (lissées vers ce que joue la scène) : PAR, façade ; la part des derbys, de la boule
    this.cPar = new Float32Array(12); this.cMur = new Float32Array(12); this.kDerby = 1; this.kBoule = 0.8;
    const n = O.total * 4, g = new THREE.BufferGeometry();
    this.pos = new Float32Array(n * 3); this.col = new Float32Array(n * 3);
    const uv = new Float32Array(n * 2), idx = new Uint16Array(O.total * 6);
    for (let q = 0; q < O.total; q++) {
      const faisceau = q >= O.fPar && q < O.fPin + N.fPin, u = q * 8;
      if (faisceau) uv.set([0, 0.5, 1, 0.5, 1, 0.5, 0, 0.5], u); else uv.set([0, 0, 1, 0, 1, 1, 0, 1], u);
      idx.set([q * 4, q * 4 + 1, q * 4 + 2, q * 4, q * 4 + 2, q * 4 + 3], q * 6);
    }
    this.aPos = new THREE.BufferAttribute(this.pos, 3); this.aCol = new THREE.BufferAttribute(this.col, 3);
    this.aPos.setUsage(THREE.DynamicDrawUsage); this.aCol.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', this.aPos); g.setAttribute('color', this.aCol); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(this.Q.x, 2, this.Q.z - 1.5), 17);
    // (la matière des guirlandes allumées, monde.js : le même programme ; sa tache ronde, sans mipmaps)
    const m = this.mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: c.carte, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    m.renderOrder = 4; m.visible = false; m.matrixAutoUpdate = false; m.name = 'lumières de la piste'; c.scene.add(m);
    // les normales des facettes de la boule (une spirale de Fibonacci), dans son repère : elle tourne autour de y
    const F = this.facettes = new Float32Array(NF * 3);
    for (let k = 0; k < NF; k++) { const y = 1 - 2 * (k + 0.5) / NF, r = Math.sqrt(1 - y * y), a = k * 2.399963; F[k * 3] = Math.cos(a) * r; F[k * 3 + 1] = y; F[k * 3 + 2] = Math.sin(a) * r; }
    // la lumière du pin spot, qui arrive sur la boule
    const b = this.R.boule, p = this.R.pin; this.inc = unitaire(b.x - p.x, b.y - p.y, b.z - p.z);
  }
  // au premier allumage : la hauteur des pavés (les dalles, relief.js), les quads qui ne bougent pas (les taches des PAR au
  // sol, la lumière sur la façade)
  preparer() {
    this.pret = true;
    const y0 = this.y0 = sol(this.Q.x, this.Q.z) + 0.022;
    this.R.pars.forEach((p, i) => {
      // (la tache d'un faisceau oblique : une ellipse allongée dans sa direction, un peu au-delà du point visé)
      const hx = p.tx - p.x, hz = p.tz - p.z, l = Math.hypot(hx, hz), ux = hx / l, uz = hz / l, el = (p.y - Y) / p.L;
      const b = p.r, a = b * Math.min(1.8, 1 / el), sh = (a - b) * 0.35;
      this.quad(O.taches + i, p.tx + ux * sh, y0, p.tz + uz * sh, ux * a, 0, uz * a, uz * b, 0, -ux * b);
      p.k = 0.26 * Math.min(1.2, 4.5 / p.L); // (plus loin, plus étalée : moins vive)
    });
    this.R.murs.forEach((m, i) => this.quad(O.murs + i, m.x, 1.85, MUR, 1.1, 0, 0, 0, 2.75, 0));
  }

  /* ------------------------------------------------------------ à chaque image (main.js : avantRendu) */
  // V : les visiteurs (portes.js : soiree, battement) ; temps : l'horloge du jeu (s)
  maj(V, temps) {
    const dt0 = Math.max(0, temps - this.t), dt = Math.min(0.25, dt0), M = this.mesh;
    this.t = temps;
    // (le fondu compte tout le temps passé : un saut dans le temps, plusieurs pas du jeu entre deux images des essais)
    const on = !this.coupe && V.soiree;
    this.allumee = on ? Math.min(1, this.allumee + dt0 / 1.2) : Math.max(0, this.allumee - dt0 / 1.5);
    if (this.allumee <= 0) { if (M.visible) M.visible = false; this.tps = null; this.ph = null; return; }
    const cam = this.c.camera, Q = this.Q;
    if (Math.hypot(cam.position.x - Q.x, cam.position.z - Q.z) > LOIN) { if (M.visible) M.visible = false; return; }
    if (!this.pret) this.preparer();
    if (!M.visible) M.visible = true;
    // la musique : le temps, la phrase (une scène de plus), ce que joue la scène
    const b = V.battement, t = Math.floor(b), f = b - t;
    let db = b - this.b; this.b = b;
    if (!(db >= 0 && db < 1)) db = dt * BPM / 60;
    if (t !== this.tps) { if (this.tps !== null) this.nTps++; this.tps = t; }
    const ph = Math.floor(b / 16);
    if (ph !== this.ph) { if (this.ph !== null) this.scene++; this.ph = ph; }
    const Sc = SCENES[this.scene % SCENES.length], mode = this.scene % 3;
    this.rot += db * Math.PI / 4 * (this.scene % 2 ? 1 : -1); // (les derbys : un tour en huit temps, dans un sens puis l'autre)
    this.angle += dt * 2 * Math.PI / TOUR;
    const kl = Math.min(1, dt * 10), kd = Math.min(1, dt * 2.5);
    // les PAR : alternés à chaque temps, un chenillard autour de la piste, une respiration ; leurs couleurs lissées
    for (let i = 0; i < 4; i++) {
      const r = this.R.pars[i].rang;
      let c0 = Sc[0], c1 = Sc[0], m = 0, I;
      if (mode === 0) { if ((this.nTps + r) % 2) c0 = c1 = Sc[1]; I = 0.72 + 0.28 * (1 - f) * (1 - f); }
      else if (mode === 1) { const acc = this.nTps % 4 === r; if (acc) c0 = c1 = Sc[1]; I = acc ? 0.6 + 0.4 * (1 - f) : 0.42; }
      else { c1 = Sc[1]; m = 0.5 + 0.5 * Math.sin(b * Math.PI / 4 + r * Math.PI / 2); I = 0.82; }
      for (let k = 0; k < 3; k++) { const v = (c0[k] + (c1[k] - c0[k]) * m) * I, j = i * 3 + k; this.cPar[j] += (v - this.cPar[j]) * kl; }
    }
    // la façade : la troisième couleur aux coins, la première près de la porte (une mesure sur deux, échangées, pendant le
    // chenillard) ; un peu plus vive sur le premier temps de chaque mesure
    const mes = Math.floor(b / 4), fm = 1 - (b - mes * 4) / 4, Im = 0.82 + 0.18 * fm * fm;
    for (let j = 0; j < 4; j++) {
      const coin = j === 0 || j === 3, c = (mode === 1 ? (mes + j) % 2 === 1 : coin) ? Sc[2] : Sc[0];
      for (let k = 0; k < 3; k++) { const i = j * 3 + k; this.cMur[i] += (c[k] * Im - this.cMur[i]) * kd; }
    }
    this.kDerby += ((mode === 2 ? 0.15 : 1) - this.kDerby) * Math.min(1, dt * 1.5);
    this.kBoule += ((mode === 2 ? 1 : 0.8) - this.kBoule) * Math.min(1, dt * 1.5);
    if (!lod.vu(Q.x, 2.5, Q.z - 1.5, 13)) return; // (hors du champ : rien à écrire)
    this.nMaj++;
    this.ecrire(Sc, cam);
    this.aPos.needsUpdate = true; this.aCol.needsUpdate = true;
  }
  ecrire(Sc, cam) {
    const R = this.R, y0 = this.y0, K = this.allumee * (0.3 + 0.7 * UNI.uNuit.value);
    cam.updateMatrixWorld();
    const e = cam.matrixWorld.elements, cp = cam.position, rx = e[0], ry = e[1], rz = e[2], ux = e[4], uy = e[5], uz = e[6];
    this.cam = cp; this.rx = rx; this.ry = ry; this.rz = rz; this.ux = ux; this.uy = uy; this.uz = uz;
    // les PAR : la tache au sol, le faisceau, la lentille
    for (let i = 0; i < 4; i++) {
      const p = R.pars[i], r = this.cPar[i * 3] * K, g = this.cPar[i * 3 + 1] * K, bl = this.cPar[i * 3 + 2] * K;
      this.teinte(O.taches + i, r * p.k, g * p.k, bl * p.k);
      const lx = p.x + p.a.x * 0.13, ly = p.y + p.a.y * 0.13, lz = p.z + p.a.z * 0.13;
      this.faisceau(O.fPar + i, lx, ly, lz, p.tx, y0 + 0.3, p.tz, 0.06, p.r * 0.75);
      this.degrade(O.fPar + i, r * 0.16, g * 0.16, bl * 0.16, r * 0.015, g * 0.015, bl * 0.015);
      const vx = cp.x - lx, vy = cp.y - ly, vz = cp.z - lz, d = Math.hypot(vx, vy, vz), fa = Math.max(0, (p.a.x * vx + p.a.y * vy + p.a.z * vz) / d), h = 0.2 + 1.1 * fa * fa;
      this.halo(O.halos + i, lx + p.a.x * 0.02, ly + p.a.y * 0.02, lz + p.a.z * 0.02, 0.13 + 0.12 * fa, r * h, g * h, bl * h);
    }
    // la façade, et la lentille de ses projecteurs
    for (let j = 0; j < 4; j++) {
      const m = R.murs[j], r = this.cMur[j * 3] * K, g = this.cMur[j * 3 + 1] * K, bl = this.cMur[j * 3 + 2] * K;
      this.teinte(O.murs + j, r * 0.42, g * 0.42, bl * 0.42);
      this.halo(O.halos + 6 + j, m.x, y0 + 0.24, m.z - 0.03, 0.1, r * 0.7, g * 0.7, bl * 0.7);
    }
    // les derbys : quatre faisceaux qui tournent, leurs points en rond sur la piste (le rond qui s'ouvre et se resserre :
    // jamais hors de la piste) ; les couleurs de la scène qui passent d'un faisceau à l'autre à chaque temps
    const kD = this.kDerby * K, Q = this.Q, ro = 0.5 + 0.4 * Math.sin(this.b * Math.PI / 8);
    for (let i = 0; i < 2; i++) {
      const d = R.derbys[i];
      let hr = 0, hg = 0, hb = 0;
      for (let k = 0; k < 4; k++) {
        const q = i * 4 + k, th = this.rot + d.ph + k * Math.PI / 2;
        if (kD < 0.01) { this.eteindre(O.fDerby + q); this.eteindre(O.points + q); continue; }
        const c = Sc[(k + this.nTps) % 3], px = Q.x + Math.cos(th) * (Q.dx - 0.9) * ro, pz = Q.z + Math.sin(th) * (Q.dz - 0.7) * ro;
        let ax = px - d.x, ay = y0 - d.y, az = pz - d.z; { const l = Math.hypot(ax, ay, az); ax /= l; ay /= l; az /= l; }
        this.faisceau(O.fDerby + q, d.x + ax * 0.06, d.y + ay * 0.06, d.z + az * 0.06, px, y0 + 0.05, pz, 0.012, 0.08);
        this.degrade(O.fDerby + q, c[0] * kD * 0.24, c[1] * kD * 0.24, c[2] * kD * 0.24, c[0] * kD * 0.04, c[1] * kD * 0.04, c[2] * kD * 0.04);
        const l = Math.hypot(ax, az) || 1, hx = ax / l, hz = az / l, s = 0.12, a = s * Math.min(2.4, 1 / -ay);
        this.quad(O.points + q, px, y0, pz, hx * a, 0, hz * a, hz * s, 0, -hx * s);
        this.teinte(O.points + q, c[0] * kD * 0.75, c[1] * kD * 0.75, c[2] * kD * 0.75);
        hr += c[0]; hg += c[1]; hb += c[2];
      }
      const kh = kD * 0.22;
      this.halo(O.halos + 4 + i, d.x + d.a.x * 0.05, d.y + d.a.y * 0.05, d.z + d.a.z * 0.05, 0.11, hr * kh, hg * kh, hb * kh);
    }
    // le pin spot : son faisceau fin jusqu'à la boule, sa lentille ; la boule, son halo
    const B0 = R.boule, pn = R.pin, kB = this.kBoule * K, W = BLANC;
    this.faisceau(O.fPin, pn.x + pn.a.x * 0.15, pn.y + pn.a.y * 0.15, pn.z + pn.a.z * 0.15, B0.x - this.inc.x * 0.12, B0.y - this.inc.y * 0.12, B0.z - this.inc.z * 0.12, 0.018, 0.05);
    this.degrade(O.fPin, W[0] * K * 0.07, W[1] * K * 0.07, W[2] * K * 0.07, W[0] * K * 0.035, W[1] * K * 0.035, W[2] * K * 0.035);
    this.halo(O.halos + 10, pn.x + pn.a.x * 0.155, pn.y + pn.a.y * 0.155, pn.z + pn.a.z * 0.155, 0.06, W[0] * K * 0.4, W[1] * K * 0.4, W[2] * K * 0.4);
    this.halo(O.halos + 11, B0.x, B0.y, B0.z, 0.36, W[0] * kB * 0.17, W[1] * kB * 0.17, W[2] * kB * 0.17);
    this.boule(kB, y0);
  }
  // Les reflets du pin spot sur les facettes de la boule : chaque facette tournée vers lui renvoie un éclat (la réflexion de
  // sa lumière), qui tombe sur les pavés ou sur la façade ; plus loin, plus grand et plus pâle ; allongé quand il arrive de
  // biais. Ceux qui partent vers le ciel, derrière la maison ou trop loin ne se voient pas ; celles qui renvoient la lumière
  // vers la caméra brillent sur la boule.
  boule(kB, y0) {
    const B0 = this.R.boule, F = this.facettes, ix = this.inc.x, iy = this.inc.y, iz = this.inc.z, W = BLANC;
    const ca = Math.cos(this.angle), sa = Math.sin(this.angle), cp = this.cam;
    let vx = cp.x - B0.x, vy = cp.y - B0.y, vz = cp.z - B0.z; { const l = Math.hypot(vx, vy, vz); vx /= l; vy /= l; vz /= l; }
    let nr = 0, ne = 0, ns = 0;
    for (let k = 0; k < NF; k++) {
      const lx = F[k * 3], ly = F[k * 3 + 1], lz = F[k * 3 + 2], nx = lx * ca + lz * sa, ny = ly, nz = lz * ca - lx * sa;
      // (une facette tournée vers la caméra qui reflète une ampoule des guirlandes, de loin en loin à mesure qu'elle tourne)
      if (ns < N.scint && nx * vx + ny * vy + nz * vz > 0.35) {
        const tw = (k * 0.618034 + this.angle * 2.2) % 1;
        if (tw < 0.045) { const I = kB * 0.5 * (1 - tw / 0.045), A = AMPOULE; this.halo(O.scint + ns++, B0.x + nx * BOULE_R * 1.03, B0.y + ny * BOULE_R * 1.03, B0.z + nz * BOULE_R * 1.03, 0.016, A[0] * I, A[1] * I, A[2] * I); }
      }
      const d = ix * nx + iy * ny + iz * nz;
      if (d >= 0) continue; // (la facette ne voit pas le pin spot)
      const rx = ix - 2 * d * nx, ry = iy - 2 * d * ny, rz = iz - 2 * d * nz;
      // (renvoyée vers la caméra : un éclat sur la boule)
      const g = rx * vx + ry * vy + rz * vz;
      if (g > 0.78 && ne < N.eclats) {
        const e = (g - 0.78) / 0.22, s = 0.012 + 0.032 * e * e * e, I = kB * (0.18 + 0.82 * e * e);
        this.halo(O.eclats + ne++, B0.x + nx * BOULE_R * 1.03, B0.y + ny * BOULE_R * 1.03, B0.z + nz * BOULE_R * 1.03, s, W[0] * I, W[1] * I, W[2] * I);
      }
      if (nr >= N.reflets) continue;
      const tf = rz < -1e-3 ? (MUR - B0.z) / rz : Infinity, tg = ry < -1e-3 ? (y0 - B0.y) / ry : Infinity;
      let px, py, pz, t, mur = false;
      if (tf < tg) {
        t = tf; px = B0.x + rx * t; py = B0.y + ry * t; pz = MUR;
        if (px < FACADE.x0 || px > FACADE.x1 || py > FACADE.h) continue;
        mur = true;
      } else if (tg < Infinity) {
        t = tg; px = B0.x + rx * t; pz = B0.z + rz * t; py = y0;
        if (t > 13 || pz < FACADE.z) continue;
        const dc = Math.hypot(px - CHENE.x, pz - CHENE.z);
        if (dc < 4.65) { if (dc > 4.3) continue; py = 0.095; } // (sur le rond d'herbe ; pas sur sa bordure)
      } else continue;
      const I = kB * 0.9 / (1 + (t / 6.5) * (t / 6.5)), s = 0.022 + 0.006 * t, q = O.reflets + nr++;
      if (mur) {
        const l = Math.hypot(rx, ry) || 1, ex = rx / l, ey = ry / l, a = s * Math.min(2.5, 1 / Math.max(0.05, -rz));
        this.quad(q, px, py, pz, ex * a, ey * a, 0, -ey * s, ex * s, 0);
      } else {
        const l = Math.hypot(rx, rz) || 1, ex = rx / l, ez = rz / l, a = s * Math.min(2.5, 1 / Math.max(0.05, -ry));
        this.quad(q, px, py, pz, ex * a, 0, ez * a, ez * s, 0, -ex * s);
      }
      this.teinte(q, W[0] * I, W[1] * I, W[2] * I);
    }
    // (ceux de l'image d'avant qui ne servent plus : éteints)
    for (let i = nr; i < this.nRefl; i++) this.eteindre(O.reflets + i);
    for (let i = ne; i < this.nEcl; i++) this.eteindre(O.eclats + i);
    for (let i = ns; i < this.nScint; i++) this.eteindre(O.scint + i);
    this.nRefl = nr; this.nEcl = ne; this.nScint = ns; this.reflets = nr;
  }

  /* ------------------------------------------------------------ les quads */
  // un quad : son milieu c, ses demi-axes u et v (u x v : le côté vers lequel il se voit)
  quad(q, cx, cy, cz, ux, uy, uz, vx, vy, vz) {
    const P = this.pos, o = q * 12;
    P[o] = cx - ux - vx; P[o + 1] = cy - uy - vy; P[o + 2] = cz - uz - vz;
    P[o + 3] = cx + ux - vx; P[o + 4] = cy + uy - vy; P[o + 5] = cz + uz - vz;
    P[o + 6] = cx + ux + vx; P[o + 7] = cy + uy + vy; P[o + 8] = cz + uz + vz;
    P[o + 9] = cx - ux + vx; P[o + 10] = cy - uy + vy; P[o + 11] = cz - uz + vz;
  }
  // tourné vers la caméra (rayon s)
  halo(q, x, y, z, s, r, g, b) {
    this.quad(q, x, y, z, this.rx * s, this.ry * s, this.rz * s, this.ux * s, this.uy * s, this.uz * s);
    this.teinte(q, r, g, b);
  }
  // un faisceau de a à b, large de 2 w0 puis 2 w1, tourné vers la caméra autour de son axe
  faisceau(q, ax, ay, az, bx, by, bz, w0, w1) {
    const P = this.pos, o = q * 12, cp = this.cam, dx = bx - ax, dy = by - ay, dz = bz - az;
    const cx = cp.x - (ax + bx) / 2, cy = cp.y - (ay + by) / 2, cz = cp.z - (az + bz) / 2;
    let sx = dy * cz - dz * cy, sy = dz * cx - dx * cz, sz = dx * cy - dy * cx;
    const l = Math.hypot(sx, sy, sz) || 1; sx /= l; sy /= l; sz /= l;
    P[o] = ax - sx * w0; P[o + 1] = ay - sy * w0; P[o + 2] = az - sz * w0;
    P[o + 3] = ax + sx * w0; P[o + 4] = ay + sy * w0; P[o + 5] = az + sz * w0;
    P[o + 6] = bx + sx * w1; P[o + 7] = by + sy * w1; P[o + 8] = bz + sz * w1;
    P[o + 9] = bx - sx * w1; P[o + 10] = by - sy * w1; P[o + 11] = bz - sz * w1;
  }
  teinte(q, r, g, b) { const C = this.col; for (let o = q * 12, i = 0; i < 4; i++, o += 3) { C[o] = r; C[o + 1] = g; C[o + 2] = b; } }
  // le début (les deux premiers coins) d'une couleur, la fin de l'autre
  degrade(q, r0, g0, b0, r1, g1, b1) {
    const C = this.col, o = q * 12;
    C[o] = C[o + 3] = r0; C[o + 1] = C[o + 4] = g0; C[o + 2] = C[o + 5] = b0;
    C[o + 6] = C[o + 9] = r1; C[o + 7] = C[o + 10] = g1; C[o + 8] = C[o + 11] = b1;
  }
  // un quad qui ne sert pas : réduit à un point, noir (rien à dessiner)
  eteindre(q) { this.pos.fill(0, q * 12, q * 12 + 12); this.col.fill(0, q * 12, q * 12 + 12); }
}
