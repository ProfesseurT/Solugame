// Le chat du domaine (Teddy, 12/12/2026 : « création d'un chat et de toutes les intéractions cools avec »).
//
// Mildiou (« le seul mildiou qu'on ne traite pas ») : un chat de gouttière roux tigré et blanc (le ventre, le plastron, le
// museau, le menton et les quatre chaussettes blancs ; des rayures plus foncées sur les flancs, les pattes et la queue
// annelée au bout sombre, la raie du dos, le front rayé), les yeux ambre à la pupille fendue, le nez rose, les oreilles
// droites roses dedans, quelques moustaches. Environ 25 cm au garrot, 46 cm sans la queue.
//
// Le modèle : comme le chien (chien.js, dont il reprend les volumes tournés), un seul maillage animé de 30 os sur la matière
// des personnages (le poil : la zone « barbe » de l'atlas), construit au premier passage près du domaine ; un os pour les
// yeux (ils se plissent : le clignement lent du chat content, endormi ils se ferment), quatre pour la queue.
//
// L'animation est procédurale, sans allocation par image : des postures mélangées (debout, assis la queue autour des pattes,
// couché en pain, roulé en boule, étalé sur le flanc, sur le dos, l'étirement, à l'affût, le dos rond, en vol, porté dans les
// bras) ; les pattes des postures debout, assis, en pain, à l'affût, le dos rond, l'étirement posées par cinématique inverse
// une fois pour toutes ; aux allures (pas, trot, galop), les pieds posés au sol sans glisser, comme le chien.
//
// Ce qu'il fait (son propre tirage au sort) : il dort au soleil sur le muret du portail (et s'y promène), sur le banc du vieux
// chêne, en haut des barriques du chantier ; il fait sa toilette ; il se balade dans la cour ; il chasse les moineaux du
// parvis (à l'affût, le derrière qui frétille, le bond : ils s'envolent toujours ; il se lèche la patte, digne) ; il va dormir
// sur le capot tiède du tracteur ou du van qu'on vient de garer dans la cour (il saute sur le garde-boue, puis sur le capot),
// et en saute en râlant quand on remonte ; il feule le dos rond quand le chien vient trop près, puis bondit sur un perchoir ;
// il dort contre le chien endormi sur sa couverture, et la nuit (le chien est rentré) sur sa couverture, ses yeux brillent dans
// la nuit ; il vient se frotter contre nos jambes, en huit, la queue en l'air, il nous suit ; certains matins il laisse une
// souris devant la porte de la maison, assis à côté, fier. De temps en temps, le jour, il va sur le toit du hangar par les
// palox empilés contre son pignon : il s'assoit sur le faîtage et regarde la cour, se chauffe au soleil sur le pan sud, puis
// redescend. On le prend dans les bras (« Prendre le chat dans les bras », la touche E) et on le caresse là : il ronronne,
// plisse les yeux, penche la tête contre la main ; il y reste tant qu'on ne le pose pas (« Poser le chat »), sauf si on
// l'emporte hors de chez lui (il se tortille, saute et rentre). Un véhicule qui roule vers lui : il détale comme le chien
// (jamais écrasé). Dessiné et animé à moins de 70 m de la caméra.
//
// Esca (Teddy, 26/12/2026 : « ajoute une chatte noire dans le domaine »), plus bas : la classe Chatte, un Chat dont la robe,
// la silhouette, la voix, les textes, les coins et le caractère sont les siens ; elle connaît Mildiou (autre) et lui cède
// toujours la place : deux chats ne sont jamais au même endroit, sauf quand elle vient dormir contre lui.
import * as THREE from 'three';
import { compacter, MAT, B, C, fusion, UNI } from './modeles.js';
import { Z } from './atlas.js';
import { sol } from './relief.js';
import { hasard, hache, angle, versAngle, borne, lisse, entre, mix, amortir } from './outils.js';
import { Forme, loft, affiner, boule, cone } from './chien.js';
import { CHAT, CHATTE } from './textes.js';
import { MAISON, CHATIERE as CHATIERE_M, COINS_CHAT, PORTES as PORTES_M, pieceDe, dansMaison } from './maison.js'; // la maison du domaine, où il entre
import { succes } from './succes.js'; // (le carnet)

const PI = Math.PI, TAU = 2 * PI;
const SOL_MAISON = 0.03; // (le plancher et les tomettes de la maison du domaine)
const kl = (dt, r) => amortir(dt, r);
const FOURRURE = Z.barbe;

// la robe : roux, rayures plus foncées, crème vers le blanc ; le nez, l'intérieur des oreilles, les yeux, la bouche
const C_ROUX = new THREE.Color('#c87a3d'), C_FONCE = new THREE.Color('#8f461d'), C_CREME = new THREE.Color('#e4bd8a'), C_BLANC = new THREE.Color('#f1ece3');
const C_NEZ = new THREE.Color('#d08585'), C_ROSE = new THREE.Color('#dc9c9a'), C_IRIS = new THREE.Color('#c39a2c'), C_PUPILLE = new THREE.Color('#0a0908'), C_REFLET = new THREE.Color('#f4f6f8');
const C_BOUCHE = new THREE.Color('#7a2f3a'), C_LANGUE = new THREE.Color('#d9737f'), C_DENT = new THREE.Color('#f1ece0'), C_LEVRE = new THREE.Color('#4a2a24'), C_MOUST = new THREE.Color('#f7f4ee');
const TMP = new THREE.Color();

/* ---------------------------------------------------------------- squelette
   Repère du chat : y vers le haut, il regarde vers +z, sa gauche est +x ; l'origine au sol, sous le milieu du corps. */
const BASSIN = 0, DOS = 1, POITRINE = 2, COU = 3, TETE = 4, MACH = 5, LANGUE = 6, OREG = 7, ORED = 8, Q1 = 9, Q2 = 10, Q3 = 11, Q4 = 12, YEUX = 13;
const AV = { y: 0.19, z: 0.085, x: 0.034, L: [0.078, 0.088, 0.03] }, AR = { y: 0.21, z: -0.135, x: 0.04, L: [0.092, 0.094, 0.068] };
// (les anneaux des pattes sont dessinés pour ces longueurs-là, puis mis à l'échelle des vraies : construire)
const L_DESSIN = { av: [0.085, 0.095, 0.034], ar: [0.1, 0.1, 0.075] };
const JAMBES = [
  { s: 1, av: true, os: [14, 15, 16, 17], parent: POITRINE, D: AV },
  { s: -1, av: true, os: [18, 19, 20, 21], parent: POITRINE, D: AV },
  { s: 1, av: false, os: [22, 23, 24, 25], parent: BASSIN, D: AR },
  { s: -1, av: false, os: [26, 27, 28, 29], parent: BASSIN, D: AR },
];
const NOS = 30;
const K_TETE = 1.25; // (la tête agrandie autour de son os : construire)
let TETE_AGRANDIE = false;
const POS = [], PAR = [];
const os = (i, p, x, y, z) => { POS[i] = [x, y, z]; PAR[i] = p; };
os(BASSIN, -1, 0, 0.215, -0.12); os(DOS, BASSIN, 0, 0.218, -0.02); os(POITRINE, DOS, 0, 0.22, 0.065); os(COU, POITRINE, 0, 0.235, 0.125);
os(TETE, COU, 0, 0.3, 0.178); os(MACH, TETE, 0, 0.287, 0.198); os(LANGUE, MACH, 0, 0.285, 0.21);
os(OREG, TETE, 0.025, 0.33, 0.176); os(ORED, TETE, -0.025, 0.33, 0.176); os(YEUX, TETE, 0, 0.309, 0.205);
os(Q1, BASSIN, 0, 0.238, -0.205); os(Q2, Q1, 0, 0.238, -0.27); os(Q3, Q2, 0, 0.238, -0.335); os(Q4, Q3, 0, 0.238, -0.4);
for (const J of JAMBES) {
  const { x, y, z, L } = J.D, X = J.s * x;
  os(J.os[0], J.parent, X, y, z); os(J.os[1], J.os[0], X, y - L[0], z); os(J.os[2], J.os[1], X, y - L[0] - L[1], z); os(J.os[3], J.os[2], X, y - L[0] - L[1] - L[2], z);
}
// le coussinet, sous l'os du pied ; les pieds au repos, debout
const POS_DESSIN = POS.map(p => [...p]); // (avant la tête agrandie : le modèle se dessine deux fois, une par chat)
const PIED_Y = -0.011, PIED_Z = 0.008;
const NEUTRE = [[0.034, 0.095], [-0.034, 0.095], [0.038, -0.15], [-0.038, -0.15]];
// le paturon au repos (rad, vers l'avant) : le chat est digitigrade, l'arrière (le métatarse) presque droit
const PATURON = [0.32, 0.32, 0.2, 0.2];

/* ---------------------------------------------------------------- la robe (repère du chat, pose de construction) */
function robeCorps(x, y, z) {
  // le blanc : le ventre, qui remonte vers le poitrail ; le plastron
  const ligne = 0.17 + 0.04 * entre(-0.02, 0.14, z);
  const blanc = Math.max(1 - entre(ligne - 0.006, ligne + 0.01, y), entre(0.1, 0.135, z) * (1 - entre(0.2, 0.225, y)));
  // les rayures (tigré maquereau), qui descendent du dos ; la raie du dos
  const ph = (z + 0.4 * (0.265 - y)) * TAU / 0.046 + 0.7 * Math.sin(z * 37);
  const ray = entre(0.2, 0.8, Math.sin(ph)) * entre(ligne + 0.006, ligne + 0.03, y);
  const raie = entre(0.244, 0.262, y) * (1 - entre(0.01, 0.028, Math.abs(x)));
  TMP.copy(C_ROUX).lerp(C_FONCE, Math.max(0.78 * ray, 0.85 * raie));
  TMP.lerp(C_CREME, (1 - entre(ligne + 0.004, ligne + 0.03, y)) * 0.55);
  return TMP.lerp(C_BLANC, blanc);
}
// une patte : h, la hauteur au-dessus du sol (debout) ; dedans, de 0 (dehors) à 1 (le côté du corps) : les chaussettes
// blanches, les anneaux plus foncés au-dessus, l'intérieur plus clair
function robePatte(av, h, dedans) {
  const haut = av ? 0.062 : 0.075, blanc = 1 - entre(haut - 0.006, haut + 0.01, h - 0.02 * dedans);
  const ray = entre(0.25, 0.85, Math.sin(h * TAU / 0.034 + 1.1)) * entre(haut + 0.01, haut + 0.03, h);
  TMP.copy(C_ROUX).lerp(C_FONCE, 0.72 * ray).lerp(C_CREME, 0.15 + 0.35 * dedans);
  return TMP.lerp(C_BLANC, blanc);
}
// la queue : s, la distance depuis sa base ; des anneaux, le bout sombre, le dessous plus clair
function robeQueue(s, dessous) {
  const ann = entre(0.15, 0.75, Math.sin(s * TAU / 0.036 + 0.6)) * entre(0.02, 0.04, s), bout = entre(0.235, 0.255, s);
  return TMP.copy(C_ROUX).lerp(C_FONCE, Math.max(0.85 * ann, 0.95 * bout)).lerp(C_CREME, 0.3 * dessous * (1 - bout));
}
// la tête : le blanc du museau, du menton et de la gorge ; les rayures du front (le « M ») ; les lignes des joues ; la crème
// autour des yeux
function robeTete(x, y, z) {
  const ax = Math.abs(x);
  const museau = entre(0.212, 0.22, z) * (1 - entre(0.294, 0.302, y + 0.4 * ax));
  const menton = 1 - entre(0.279, 0.287, y);
  const blanc = Math.max(museau, menton * entre(0.168, 0.19, z));
  const front = entre(0.322, 0.33, y) * entre(0.158, 0.17, z) * (1 - entre(0.2, 0.208, z)) * entre(0.25, 0.85, Math.cos(x * TAU / 0.017));
  const joue = entre(0.03, 0.038, ax) * entre(0.55, 0.92, Math.sin((y - 0.296 + 0.35 * (z - 0.19)) * TAU / 0.017)) * entre(0.155, 0.168, z) * (1 - entre(0.196, 0.204, z)) * (1 - entre(0.315, 0.322, y));
  const yeux = (1 - entre(0.012, 0.02, Math.hypot(ax - 0.019, (y - 0.309) * 1.2, z - 0.203))) * 0.6;
  TMP.copy(C_ROUX).lerp(C_FONCE, Math.max(front, joue) * 0.85).lerp(C_CREME, yeux);
  return TMP.lerp(C_BLANC, blanc);
}

/* ---------------------------------------------------------------- les robes
   Mildiou, roux tigré et blanc (au-dessus) ; Esca, noire : jamais du noir pur (elle disparaîtrait la nuit et à contre-jour),
   un noir chaud que le poil lustré éclaircit sur l'échine, les épaules, le front et les joues, un peu roussi aux flancs comme
   les chats noirs au soleil ; les yeux d'or vert, les moustaches blanches. */
const N_FOND = new THREE.Color('#3d3c41'), N_CREUX = new THREE.Color('#262528'), N_LUSTRE = new THREE.Color('#888a96'), N_ROUX = new THREE.Color('#4a3a32');
const noir = (lustre, roux = 0, creux = 0) => TMP.copy(N_FOND).lerp(N_ROUX, roux).lerp(N_CREUX, creux).lerp(N_LUSTRE, lustre);
const ROBE_MILDIOU = { corps: robeCorps, patte: robePatte, queue: robeQueue, tete: robeTete, blanc: C_BLANC, creme: C_CREME, nez: C_NEZ, rose: C_ROSE, iris: C_IRIS, levre: C_LEVRE, lueur: [0.75, 1, 0.45], fine: false };
const ROBE_ESCA = {
  corps: (x, y, z) => noir(0.62 * entre(0.225, 0.268, y) * (0.75 + 0.25 * Math.sin(z * 60)), 0.5 * entre(0.17, 0.2, y) * (1 - entre(0.21, 0.24, y)), 0.7 * (1 - entre(0.15, 0.19, y))),
  patte: (av, h, dedans) => noir(0.3 * (1 - dedans) * entre(0.02, 0.12, h), 0.15, 0.6 * dedans),
  queue: (s, dessous) => noir(0.5 * (1 - dessous), 0.1, 0.4 * dessous),
  tete: (x, y, z) => { const ax = Math.abs(x); return noir(Math.max(0.55 * entre(0.318, 0.338, y), 0.42 * entre(0.026, 0.042, ax) * (1 - entre(0.31, 0.325, y))), 0.12, 0.5 * (1 - entre(0.276, 0.288, y))); },
  blanc: new THREE.Color('#414045'), creme: new THREE.Color('#5a5558'), nez: new THREE.Color('#5c4d51'), rose: new THREE.Color('#6b5357'), iris: new THREE.Color('#c9c233'), levre: new THREE.Color('#141314'), lueur: [1, 0.95, 0.3], fine: true,
};

/* ---------------------------------------------------------------- le modèle */
// plus fine (Esca) : le corps, le cou, les pattes et la queue plus minces autour de leur axe, la tête un peu plus étroite, les
// oreilles plus hautes ; les os ne bougent pas : les mêmes postures, les mêmes pas
function affinerCorps(F) {
  const P = F.p, S = F.si;
  for (let i = 0, k = 0; i < P.length; i += 3, k += 4) {
    const b = S[k];
    if (b <= COU) P[i] *= 0.85;
    else if (b === OREG || b === ORED) { const o = POS[b]; P[i + 1] = o[1] + (P[i + 1] - o[1]) * (P[i + 1] > o[1] ? 1.08 : 1); }
    else if (b <= LANGUE || b === YEUX) P[i] *= 0.95;
    else if (b <= Q4) { P[i] *= 0.8; P[i + 1] = 0.238 + (P[i + 1] - 0.238) * 0.8; }
    else { const o = POS[b]; P[i] = o[0] + (P[i] - o[0]) * 0.85; P[i + 2] = o[2] + (P[i + 2] - o[2]) * 0.87; }
  }
}
function construire(robe) {
  const F = new Forme(), { corps: robeCorps, patte: robePatte, queue: robeQueue, tete: robeTete, blanc: C_BLANC, creme: C_CREME, nez: C_NEZ, rose: C_ROSE, iris: C_IRIS, levre: C_LEVRE } = robe;
  // le corps : de la croupe au poitrail. [z, dessus, dessous, demi-largeur, carène, forme]
  const osCorps = (x, y, z) => (z < -0.09 ? [BASSIN, 1, DOS] : z < -0.035 ? [BASSIN, 1 - lisse((z + 0.09) / 0.055), DOS] : z < 0.015 ? [DOS, 1, POITRINE] : z < 0.065 ? [DOS, 1 - lisse((z - 0.015) / 0.05), POITRINE] : [POITRINE, 1, DOS]);
  const CORPS = [[-0.218, 0.222, 0.208, 0, 1, 2], [-0.212, 0.238, 0.188, 0.028, 1, 2.1], [-0.2, 0.252, 0.17, 0.046, 0.95, 2.2], [-0.182, 0.26, 0.158, 0.057, 0.92, 2.3],
    [-0.158, 0.264, 0.151, 0.062, 0.9, 2.3], [-0.128, 0.264, 0.149, 0.061, 0.88, 2.3], [-0.098, 0.26, 0.148, 0.057, 0.86, 2.2], [-0.066, 0.256, 0.146, 0.055, 0.84, 2.2],
    [-0.034, 0.255, 0.146, 0.057, 0.82, 2.2], [-0.002, 0.257, 0.148, 0.06, 0.78, 2.2], [0.03, 0.261, 0.151, 0.062, 0.74, 2.2], [0.062, 0.266, 0.156, 0.061, 0.7, 2.2],
    [0.09, 0.269, 0.163, 0.058, 0.68, 2.2], [0.114, 0.268, 0.173, 0.053, 0.7, 2.2], [0.134, 0.261, 0.186, 0.044, 0.78, 2.1], [0.149, 0.25, 0.2, 0.032, 0.88, 2.05],
    [0.158, 0.236, 0.214, 0.017, 1, 2], [0.162, 0.226, 0.224, 0, 1, 2]];
  // (Teddy, 13/12/2026 : « améliorer le design du chat ». Il était long et fin comme un lévrier, haut sur pattes : le corps
  // plus large de 15 %, le ventre plus bas de 1,6 cm et le dos plus haut de 4 mm au milieu (rien aux deux bouts), les
  // pattes en paraissent plus courtes)
  const plein = z => Math.sin(PI * borne((z + 0.218) / 0.38, 0, 1)) ** 0.7;
  loft(F, affiner(affiner(CORPS.map(([z, h, b, a, ab, p]) => { h += 0.004 * plein(z); b -= 0.016 * plein(z); return { c: [0, (h + b) / 2, z], a: a * 1.15, b: (h - b) / 2, ab, p, d: [0, 0, 1] }; }))), 20, { couleur: robeCorps, os: osCorps, tu: 0.02, tv: 0.035 });
  // le cou : du poitrail et du garrot jusque sous le crâne
  const COUS = [[0.09, 0.218, 0.052, 0.054], [0.115, 0.236, 0.047, 0.05], [0.138, 0.258, 0.042, 0.045], [0.156, 0.278, 0.037, 0.04], [0.168, 0.293, 0.028, 0.03], [0.174, 0.302, 0, 0]];
  loft(F, affiner(COUS.map(([z, y, a, b]) => ({ c: [0, y - 0.004, z], a: a * 1.25, b: b * 1.25, p: 2.2 }))), 18, {
    couleur: (x, y, z) => { const c = robeCorps(x, y, z); return c.lerp(C_BLANC, 1 - entre(0.232, 0.25, y + 0.25 * (z - 0.09))); }, tu: 0.02, tv: 0.035,
    os: (x, y, z, t) => (t < 0.12 ? [POITRINE, 1, COU] : t < 0.4 ? [POITRINE, 1 - lisse((t - 0.12) / 0.28), COU] : t < 0.72 ? [COU, 1, TETE] : [COU, 1 - lisse((t - 0.72) / 0.28) * 0.75, TETE]),
  });
  // la tête : de l'arrière du crâne au nez, ronde, les joues larges, le museau court. [z, centre, demi-largeur, dessus, dessous]
  const h0 = F.nv; // (la tête et ce qu'elle porte, jusqu'aux moustaches : agrandis plus bas, K_TETE)
  const TETES = [[0.141, 0.303, 0, 0, 0], [0.146, 0.303, 0.022, 0.02, 0.02], [0.155, 0.304, 0.035, 0.031, 0.03], [0.166, 0.305, 0.043, 0.036, 0.035],
    [0.178, 0.305, 0.047, 0.037, 0.037], [0.19, 0.303, 0.046, 0.035, 0.036], [0.2, 0.301, 0.041, 0.031, 0.033], [0.209, 0.298, 0.033, 0.025, 0.028],
    [0.217, 0.294, 0.025, 0.018, 0.021], [0.223, 0.293, 0.019, 0.013, 0.016], [0.228, 0.293, 0.013, 0.009, 0.011], [0.231, 0.294, 0, 0, 0]];
  loft(F, affiner(TETES.map(([z, y, a, b, bb]) => ({ c: [0, y, z], a, b, bb, p: 2.15, d: [0, 0, 1] }))), 22, { couleur: robeTete, os: TETE, tu: 0.016, tv: 0.02 });
  // les coussinets des moustaches, de part et d'autre du museau (blancs, bombés)
  for (const s of [1, -1]) boule(F, [s * 0.0105, 0.2905, 0.2245], 0.0105, 0.0085, 0.0085, 10, 5, { os: TETE, couleur: C_BLANC, d: [s * 0.35, 0, 0.94] });
  // la mâchoire (le dessus : l'intérieur de la bouche) ; le palais
  const MACHS = [[0.196, 0.287, 0, 0, 0], [0.2, 0.286, 0.022, 0.005, 0.01], [0.21, 0.284, 0.019, 0.005, 0.009], [0.219, 0.283, 0.015, 0.004, 0.008], [0.225, 0.284, 0.009, 0.003, 0.006], [0.228, 0.285, 0, 0, 0]];
  loft(F, MACHS.map(([z, y, a, b, bb]) => ({ c: [0, y, z], a, b, bb, p: 2.2, d: [0, 0, 1] })), 12, { os: MACH, couleur: (x, y, z, ly) => (ly > 0.002 ? C_BOUCHE : C_BLANC) });
  loft(F, [[0.204, 0], [0.21, 0.016], [0.22, 0.013], [0.226, 0]].map(([z, a]) => ({ c: [0, 0.288, z], a, b: 0.002, p: 2, d: [0, 0, 1] })), 8, { os: TETE, couleur: C_BOUCHE, zone: Z.uni });
  // la langue, les crocs
  boule(F, [0, 0.2865, 0.214], 0.011, 0.0028, 0.017, 8, 4, { os: LANGUE, couleur: C_LANGUE, zone: Z.uni });
  for (const s of [1, -1]) {
    cone(F, [s * 0.009, 0.2895, 0.2245], [s * 0.0088, 0.2852, 0.2255], 0.0016, { os: TETE, couleur: C_DENT });
    cone(F, [s * 0.008, 0.2855, 0.2225], [s * 0.008, 0.289, 0.2235], 0.0013, { os: MACH, couleur: C_DENT });
  }
  // le nez (rose, en triangle arrondi) et la lèvre
  boule(F, [0, 0.2985, 0.2305], 0.0058, 0.0042, 0.0036, 10, 4, { os: TETE, couleur: C_NEZ, zone: Z.cuir });
  loft(F, [[0.2295, 0], [0.231, 0.004], [0.2315, 0]].map(([z, a]) => ({ c: [0, 0.2925, z], a: 0.0012, b: a, p: 2, d: [0, 0, 1] })), 5, { os: TETE, couleur: C_LEVRE, zone: Z.uni });
  // les yeux (sur leur os : ils se plissent) : grands, ambre, la pupille fendue, un reflet ; tournés un peu en dehors
  for (const s of [1, -1]) {
    const d = [s * 0.3, 0.05, 0.95];
    boule(F, [s * 0.0185, 0.309, 0.2045], 0.0098, 0.0094, 0.0075, 12, 6, { os: YEUX, couleur: C_IRIS, zone: Z.uni, d });
    boule(F, [s * 0.0207, 0.309, 0.2115], 0.0021, 0.0075, 0.0012, 6, 3, { os: YEUX, couleur: C_PUPILLE, zone: Z.uni, d });
    boule(F, [s * 0.0168, 0.3125, 0.2122], 0.0016, 0.0016, 0.001, 4, 2, { os: YEUX, couleur: C_REFLET, zone: Z.uni });
  }
  // les oreilles, droites, en triangle, un peu tournées en dehors ; roses dedans (devant)
  for (const [s, b] of [[1, OREG], [-1, ORED]]) {
    const [ox, oy, oz] = POS_DESSIN[b];
    const OR = [[0, -0.006, -0.002, 0.017, 0.0055], [0.003, 0.008, 0, 0.0155, 0.0045], [0.006, 0.019, 0.001, 0.0105, 0.0035], [0.0085, 0.029, 0.002, 0.0045, 0.0025], [0.0095, 0.034, 0.002, 0, 0]];
    loft(F, OR.map(([x, y, z, a, e]) => ({ c: [ox + s * x, oy + y, oz + z], a, b: e, p: 2, o: -0.0015 })), 10, {
      os: (x, y) => (y < oy + 0.006 ? [b, lisse((y - oy + 0.006) / 0.012), TETE] : [b, 1, TETE]), tu: 0.03, tv: 0.03,
      couleur: (x, y, z, ly) => (ly < -0.0005 && y > oy + 0.002 && y < oy + 0.028 ? TMP.copy(C_ROSE).lerp(C_CREME, entre(0.02, 0.028, y - oy)) : robeTete(x, 0.33, 0.17)),
    });
  }
  // les moustaches : trois de chaque côté, fines, blanches (en arrière et un peu vers le bas)
  for (const s of [1, -1]) for (const [dy, dz] of [[0.004, 0], [0, -0.001], [-0.004, -0.002]]) {
    const b = [s * 0.014, 0.2905 + dy, 0.226 + dz];
    cone(F, b, [s * 0.072, 0.287 + dy * 2.4, 0.212 + dz * 3], 0.0007, { os: TETE, couleur: C_MOUST });
  }
  // la tête plus grosse (elle était petite au bout d'un long cou) : ses sommets autour de l'os de la tête, et les os qu'elle
  // porte (la mâchoire, la langue, les oreilles, les yeux), une fois
  {
    const [tx, ty, tz] = POS[TETE];
    for (let i = h0 * 3; i < F.p.length; i += 3) { F.p[i] = tx + (F.p[i] - tx) * K_TETE; F.p[i + 1] = ty + (F.p[i + 1] - ty) * K_TETE; F.p[i + 2] = tz + (F.p[i + 2] - tz) * K_TETE; }
    if (!TETE_AGRANDIE) {
      TETE_AGRANDIE = true;
      for (const b of [MACH, LANGUE, OREG, ORED, YEUX]) POS[b] = POS[b].map((v, k) => POS[TETE][k] + (v - POS[TETE][k]) * K_TETE);
    }
  }
  // la queue : longue, de la même grosseur, arrondie au bout ; quatre os
  const QUEUES = [[-0.192, 0.022], [-0.205, 0.017], [-0.23, 0.0148], [-0.27, 0.014], [-0.31, 0.0138], [-0.35, 0.0134], [-0.39, 0.013], [-0.42, 0.0124], [-0.445, 0.011], [-0.46, 0.008], [-0.468, 0.0045], [-0.471, 0]];
  const osQueue = (x, y, z) => {
    const L = [-0.205, -0.27, -0.335, -0.4], B4 = [Q1, Q2, Q3, Q4];
    for (let i = 3; i >= 0; i--) if (z <= L[i]) {
      if (i < 3 && z < L[i + 1] + 0.012) return [B4[i], 0.5 + 0.5 * lisse((z - L[i + 1] + 0.012) / 0.024), B4[i + 1]];
      if (z > L[i] - 0.012 && i > 0) return [B4[i], 0.5 + 0.5 * lisse((L[i] - z) / 0.012), B4[i - 1]];
      return [B4[i], 1, B4[i]];
    }
    return [Q1, lisse((-0.19 - z) / 0.015), BASSIN];
  };
  loft(F, QUEUES.map(([z, r]) => ({ c: [0, 0.238, z], a: r * 1.35, b: r * 1.35, p: 2, d: [0, 0, -1] })), 12, { tu: 0.02, tv: 0.03, os: osQueue, couleur: (x, y, z) => robeQueue(-0.2 - z, y < 0.236 ? 1 : 0) });
  // les pattes, droites (de haut en bas) ; [y relatif à l'os, demi-largeur, devant, derrière]
  for (const J of JAMBES) {
    const { s, av } = J, [b1, b2, b3, b4] = J.os, X = POS[b1][0], par = J.parent;
    const LD = L_DESSIN[av ? 'av' : 'ar'], L = J.D.L, EP = 1.34; // (1,12 avant le 13/12/2026 : des pattes de lévrier)
    const seg = (b, rings, haut, n = 10) => {
      const [bx, by, bz] = POS[b], i = J.os.indexOf(b), kL = L[i] / LD[i];
      loft(F, rings.map(([y, a, f, r]) => ({ c: [bx, by + (y < 0 ? y * kL : y), bz], a: a * EP, b: f * EP, bb: r * EP, p: 2.2, d: [0, -1, 0] })), n, {
        couleur: (x, y) => robePatte(av, haut(y - by), borne(-(x - X) * s / 0.012, 0, 1)), tu: 0.02, tv: 0.03,
        os: b === b1 ? (x, y) => (y > by + 0.012 ? [b, 0.5 + 0.5 * lisse((by + 0.03 - y) / 0.018), par] : [b, 1, par]) : b,
      });
    };
    if (av) {
      // l'épaule et le bras ; le coude ; l'avant-bras ; le poignet ; le métacarpe
      seg(b1, [[0.035, 0.011, 0.016, 0.018], [0.015, 0.023, 0.028, 0.029], [-0.02, 0.024, 0.027, 0.027], [-0.052, 0.019, 0.02, 0.021], [-0.078, 0.014, 0.015, 0.016], [-0.088, 0, 0, 0]], () => 0.18, 12);
      boule(F, [X, POS[b2][1] + 0.003, POS[b2][2] - 0.009], 0.014, 0.016, 0.014, 8, 4, { os: b2, couleur: robePatte(true, 0.1, 0).clone() });
      seg(b2, [[0.01, 0.0145, 0.015, 0.017], [-0.02, 0.0135, 0.014, 0.014], [-0.05, 0.0118, 0.012, 0.0112], [-0.078, 0.0102, 0.0104, 0.0098], [-0.092, 0.0098, 0.0098, 0.0092], [-0.097, 0, 0, 0]], y => 0.13 + y);
      boule(F, [X, POS[b3][1], POS[b3][2] + 0.001], 0.0108, 0.011, 0.0105, 8, 4, { os: b3, couleur: C_BLANC });
      seg(b3, [[0.004, 0.0102, 0.0102, 0.0102], [-0.016, 0.0108, 0.0112, 0.0102], [-0.03, 0.0098, 0.01, 0.0094], [-0.036, 0, 0, 0]], y => 0.045 + y);
    } else {
      // la cuisse ; le grasset ; la jambe ; la pointe du jarret ; le métatarse
      seg(b1, [[0.04, 0.015, 0.022, 0.025], [0.015, 0.029, 0.038, 0.044], [-0.025, 0.03, 0.036, 0.046], [-0.06, 0.024, 0.029, 0.034], [-0.088, 0.017, 0.019, 0.022], [-0.102, 0, 0, 0]], () => 0.18, 12);
      boule(F, [X, POS[b2][1] + 0.002, POS[b2][2] + 0.006], 0.016, 0.017, 0.015, 8, 4, { os: b2, couleur: robePatte(false, 0.12, 0).clone() });
      seg(b2, [[0.008, 0.017, 0.018, 0.022], [-0.03, 0.0148, 0.0155, 0.02], [-0.064, 0.0118, 0.0118, 0.0148], [-0.092, 0.0098, 0.0098, 0.0102], [-0.103, 0, 0, 0]], y => 0.17 + y * 0.8);
      boule(F, [X, POS[b3][1] + 0.003, POS[b3][2] - 0.009], 0.0085, 0.011, 0.0085, 8, 4, { os: b3, couleur: robePatte(false, 0.085, 0).clone() });
      seg(b3, [[0.006, 0.0098, 0.0098, 0.0112], [-0.03, 0.009, 0.009, 0.0098], [-0.062, 0.0094, 0.0098, 0.009], [-0.077, 0, 0, 0]], y => 0.085 + y);
    }
    // le pied : rond, blanc, quatre doigts
    const [px, py, pz] = POS[b4], k = av ? 1.14 : 1.08;
    boule(F, [px, py - 0.004, pz + 0.006 * k], 0.0138 * k, 0.0085, 0.0158 * k, 10, 4, { os: b4, couleur: C_BLANC });
    for (const [dx, dz] of [[0.0055, 0.0185], [-0.0055, 0.0185], [0.0128, 0.0135], [-0.0128, 0.0135]]) boule(F, [px + dx * k, py - 0.006, pz + dz * k], 0.0055 * k, 0.0058, 0.0062, 6, 3, { os: b4, couleur: C_BLANC });
  }
  if (robe.fine) affinerCorps(F);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(F.p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(F.n, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(F.c, 3));
  g.setAttribute('aMat', new THREE.Float32BufferAttribute(F.m, 1));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(F.si), 4));
  g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(F.sw), 4, true));
  g.setIndex(F.nv < 65536 ? new THREE.Uint16BufferAttribute(F.ix, 1) : new THREE.Uint32BufferAttribute(F.ix, 1));
  return { g, uv: F.uv };
}

/* ---------------------------------------------------------------- postures
   Les paramètres d'une posture, mélangés linéairement : le bassin (hauteur, recul, tangage, roulis), le tangage et le lacet
   du dos, de la poitrine, du cou ; la tête (tangage, roulis) ; la queue (tangage et lacet de ses quatre os) ; les oreilles ;
   puis chaque patte (écart, quatre angles). Les pattes d'une posture qui a des appuis (ik : [x, z, paturon, pied, y] de
   chaque pied, repère du chat) sont calculées par cinématique inverse à la construction. */
const BY = 0, BZ = 1, BRX = 2, BRZ = 3, DRX = 4, DRY = 5, PRX = 6, PRY = 7, CRX = 8, CRY = 9, TRX = 10, TRZ = 11, QP = 12, QY = 16, ORE = 20, PATTES = 21, NP = PATTES + 20;
const IK = [];
function posture(o) {
  const P = new Float32Array(NP);
  P[BY] = o.by ?? POS[BASSIN][1]; P[BZ] = o.bz ?? POS[BASSIN][2]; P[BRX] = o.brx || 0; P[BRZ] = o.brz || 0; P[DRX] = o.drx || 0; P[DRY] = o.dry || 0;
  P[PRX] = o.prx || 0; P[PRY] = o.pry || 0; P[CRX] = o.crx || 0; P[CRY] = o.cry || 0; P[TRX] = o.trx || 0; P[TRZ] = o.trz || 0;
  const q = o.q || [0, 0, 0, 0], qy = o.qy || [0, 0, 0, 0];
  for (let i = 0; i < 4; i++) { P[QP + i] = q[i]; P[QY + i] = qy[i]; }
  P[ORE] = o.ore || 0;
  for (let j = 0; j < 4; j++) {
    const J = JAMBES[j], A = o[['avG', 'avD', 'arG', 'arD'][j]] || o[J.av ? 'av' : 'ar'];
    if (!A) continue;
    P[PATTES + j * 5] = A[0] * J.s; for (let k = 1; k < 5; k++) P[PATTES + j * 5 + k] = A[k];
  }
  IK.push(o.ik || null);
  return P;
}
const DEBOUT = 0, ASSIS = 1, PAIN = 2, ROND = 3, FLANC = 4, SURDOS = 5, ETIRE = 6, AFFUT = 7, DOSROND = 8, VOL = 9, PORTE = 10, NPOST = 11;
const POSTURES = [
  posture({ crx: 0.04, trx: -0.04, q: [-0.05, 0.18, 0.22, 0.22], ik: { av: [0.034, 0.095, PATURON[0], 0, 0], ar: [0.038, -0.15, PATURON[2], 0, 0] } }),
  // assis, droit, les pattes de devant tendues, les jarrets au sol, la queue autour des pattes
  posture({ by: 0.095, brx: -0.72, drx: 0.06, prx: 0.06, crx: 0.12, trx: 0.48, q: [0.62, 0.12, 0.02, 0], qy: [0.3, 0.6, 0.6, 0.55],
    ik: { av: [0.03, 0.08, 0.22, 0, 0], ar: [0.048, -0.025, 1.45, 0, 0] } }),
  // en pain : la poitrine au sol, les pattes de devant repliées dessous, la tête droite
  posture({ by: 0.083, brx: 0.02, crx: 0.12, trx: -0.14, q: [-0.2, 0.08, 0.05, 0.05], qy: [0.3, 0.6, 0.65, 0.55],
    ik: { av: [0.036, 0.075, -1.45, 0, 0.004], ar: [0.052, -0.04, 1.5, 0, 0] } }),
  // roulé en boule, sur le flanc, la tête vers la queue
  posture({ by: 0.06, brz: 1.45, drx: 0.55, prx: 0.55, crx: 0.7, trx: 0.55, q: [-0.6, -0.6, -0.6, -0.5], ore: 0.1,
    av: [0, -0.9, 1.6, 0.4, 0.3], ar: [0, -1.2, 1.3, -0.4, 0.2] }),
  // étalé sur le flanc, les pattes allongées
  posture({ by: 0.07, brz: 1.45, crx: 0.55, trx: -0.15, q: [-0.15, 0.05, 0.05, 0.05], ore: 0.2,
    av: [0.08, -0.55, -0.25, 0.3, 0.4], avD: [-0.06, -0.3, -0.4, 0.4, 0.3], ar: [0.08, -0.6, 0.75, -0.35, 0.3], arD: [-0.06, -0.4, 0.6, -0.3, 0.3] }),
  // sur le dos, les pattes repliées en l'air
  posture({ by: 0.07, brz: 2.75, crx: 0.45, trx: 0.15, q: [-0.2, 0.1, 0.1, 0.1], ore: 0.4, av: [0.25, -1.35, 2.0, 0.9, 0.5], ar: [0.35, -1.25, 1.85, -1.1, 0.5] }),
  // l'étirement : les pattes de devant loin devant, le derrière en l'air
  posture({ by: 0.2, brx: 0.42, drx: 0.05, prx: 0.05, crx: -0.42, trx: -0.05, q: [0.3, 0.2, 0.1, 0.05], ik: { av: [0.036, 0.3, 1.1, 0, 0], ar: [0.04, -0.15, 0.18, 0, 0] } }),
  // à l'affût : ramassé, bas, la tête en avant
  posture({ by: 0.108, brx: -0.04, drx: 0.02, prx: 0.04, crx: -0.18, trx: 0.12, q: [-0.25, 0.02, 0.05, 0.1], ore: 0.6, ik: { av: [0.046, 0.13, 0.7, 0, 0], ar: [0.05, -0.12, 1.1, 0, 0] } }),
  // le dos rond : dressé sur des pattes raides, le dos en arc, la queue dressée
  posture({ by: 0.255, brx: -0.5, drx: 0.52, prx: 0.42, crx: -0.3, trx: -0.14, q: [1.35, 0.1, 0.05, 0.05], ore: -1, ik: { av: [0.03, 0.06, 0.05, 0, 0], ar: [0.035, -0.1, 0.05, 0, 0] } }),
  // en vol : allongé, les pattes de devant tendues devant, celles de derrière derrière
  posture({ by: 0.2, crx: 0.05, trx: -0.05, q: [0.1, 0.02, 0.02, 0.05], av: [0, -1.15, -0.15, 0.25, 0.2], ar: [0, 0.95, 0.35, -0.25, 0.3] }),
  // porté dans les bras, lové (Teddy, 13/12/2026 : il pendait les quatre pattes droites) : les pattes de devant posées sur
  // l'avant-bras, un peu pliées ; celles de derrière repliées sous le ventre, assises dans la main ; la queue qui pend
  posture({ by: 0.2, brx: 0.06, crx: -0.1, trx: 0.06, q: [-1.0, 0.25, 0.2, 0.15], qy: [0.2, 0.3, 0.2, 0.1], av: [0.04, -0.6, 0.95, 0.15, 0.35], ar: [0.07, 0, 0, 0, 0] }), // (les pattes de derrière : celles du pain, construireMaillage)
];
// les chemins d'une posture à l'autre (on s'assoit avant de se coucher, on se couche en pain avant de se rouler en boule)
const VIA = { [DEBOUT]: { [ROND]: [ASSIS, PAIN], [FLANC]: [ASSIS, PAIN], [SURDOS]: [PAIN, FLANC] }, [ASSIS]: { [ROND]: [PAIN], [FLANC]: [PAIN], [SURDOS]: [PAIN, FLANC] },
  [PAIN]: { [SURDOS]: [FLANC] }, [ROND]: { [DEBOUT]: [PAIN], [ASSIS]: [PAIN], [ETIRE]: [PAIN], [SURDOS]: [FLANC] }, [FLANC]: { [DEBOUT]: [PAIN], [ASSIS]: [PAIN], [ETIRE]: [PAIN] },
  [SURDOS]: { [DEBOUT]: [FLANC, PAIN], [ASSIS]: [FLANC, PAIN], [PAIN]: [FLANC], [ETIRE]: [FLANC, PAIN], [ROND]: [FLANC] } };

/* ---------------------------------------------------------------- allures (comme le chien, à l'échelle du chat) */
const PAS = { off: [0.25, 0.75, 0, 0.5], beta: 0.62, lev: 0.022 };
const TROT = { off: [0, 0.5, 0.5, 0], beta: 0.42, lev: 0.035 };
const GALOP = { off: [0.1, 0.22, 0.55, 0.66], beta: 0.28, lev: 0.05 };
const SMAX = 0.15;
const CONTACTS = [];
for (const J of JAMBES) { CONTACTS.push([J.os[3], 0, PIED_Y, PIED_Z], [J.os[2], 0, 0, 0], [J.os[1], 0, 0.004, J.av ? -0.012 : 0.005]); }
CONTACTS.push([POITRINE, 0, -0.08, 0.03], [POITRINE, 0, -0.06, 0.07], [DOS, 0, -0.086, 0.02], [BASSIN, 0, -0.074, 0.02], [BASSIN, 0, -0.046, -0.08], [BASSIN, 0, -0.012, -0.09],
  [DOS, 0.066, -0.026, 0.02], [DOS, -0.066, -0.026, 0.02], [POITRINE, 0.066, -0.026, 0], [POITRINE, -0.066, -0.026, 0], [BASSIN, 0.068, -0.026, -0.03], [BASSIN, -0.068, -0.026, -0.03],
  [DOS, 0, 0.044, 0], [POITRINE, 0, 0.049, 0], [BASSIN, 0, 0.049, 0], [TETE, 0, -0.038, 0.025], [TETE, 0.05, 0, 0.006], [TETE, -0.05, 0, 0.006], [TETE, 0, 0.044, 0], [Q2, 0, -0.012, 0], [Q3, 0, -0.012, -0.03], [Q4, 0, -0.012, -0.05]);

/* ---------------------------------------------------------------- la cour et ses perchoirs (monde.js)
   La cour du domaine, comme le chien ; les perchoirs : le dessus du muret du portail (des deux côtés du portail : il s'y
   promène), le banc circulaire du vieux chêne (on y entre en sautant la bordure de tuffeau), le dessus des barriques du chantier contre le chai (rangé pour les portes ouvertes). Pour chacun : où sauter
   depuis le sol, où atterrir, son cap. */
const COUR = { x0: -113, x1: -76.3, z0: -71, z1: -34.5 };
const MURETS = [{ x0: -114.5, x1: -94, z: -33.5, y: 1.1, nom: 'muret' }, { x0: -86.2, x1: -63, z: -33.5, y: 1.1, nom: 'muret' }];
const CHENE = { x: -99.5, z: -46.5, r: 1.55, y: 0.485, nom: 'banc' };
const BARRIQUES = { x: -77, z0: -45.8, z1: -43.1, y: 1.425, sol: -78.15, nom: 'barriques' };
const COUVERTURE = { x: -77.25, z: -63.4, h: -PI / 2 };
const CADEAU = { x: -97.3, z: -57.5 };
// le toit du hangar (monde.js : le hangar ouvert, x de -76,5 à -60, z de -94 à -80 ; bac acier à deux pans, 5 m à l'égout,
// le faîtage en z = -87 ; le dessus du pan : modeles.js toit, 20 cm d'épaisseur, la pente 1,4 / 7,6), et les palox vides
// empilés contre son pignon ouest (trois colonnes de 2, 4 et 6), par où il y monte ; l'allée qui y mène depuis la cour
// (le faîtage : une tuile de 30 cm de large, son dessus 5 cm au-dessus des pans ; il y marche à plat)
const TOIT = {
  nom: 'toit', x0: -76.3, x1: -60.4, z0: -93.7, z1: -80.3, y: 5.2,
  surface: (x, z) => { const v = Math.abs(z + 87); return v < 0.16 ? 6.54 : 5.2 + 0.18421 * (7 - Math.min(7, v)); },
  pente: z => (Math.abs(z + 87) < 0.16 ? 0 : z > -87 ? -0.18421 : 0.18421),
};
const PALOX = [{ nom: 'palox', x: -77.2, z: -91.0, y: 1.53 }, { nom: 'palox', x: -77.2, z: -92.05, y: 3.05 }, { nom: 'palox', x: -77.2, z: -93.1, y: 4.57 }];
const BORD_TOIT = { x: -76.0, z: -92.95 }, PIED_PALOX = { x: -77.05, z: -89.95 };
const ALLEE = { x0: -80.6, x1: -76.65, z0: -90.6, z1: -70.5 };
const ALLEE_PAS = [[-79.4, -69.2], [-79.4, -78.5], [-77.05, -84.7]]; // (de la cour au pied des palox)
const ZONE_OISEAUX = [[-86, -38.6, -79.3, -37.6], [-81, -42.9, -78.6, -42.1]];
const V_PAS = 0.55, V_TROT = 1.35, V_GALOP = 5.2;
// (ce qu'il fait quand on peut le prendre dans les bras : pas en courant, ni à l'affût, ni quand il feule)
const PRENABLE = new Set(['assis', 'pain', 'debout', 'toilette', 'dort', 'frotte', 'suit', 'salue', 'apres', 'cadeau', 'guette', 'contre', 'va', 'etire', 'rate', 'toise', 'nez', 'contreChat']);

const RETOUR = { x: 0, z: 0 };
const vA = new THREE.Vector3(), vB = new THREE.Vector3(), vC = new THREE.Vector3(), INV = new THREE.Matrix4(), SONDE = new THREE.Vector3();
const ANG = new Float32Array(20), FK = new Float32Array(NP), qA = new THREE.Quaternion(), qB = new THREE.Quaternion(), eA = new THREE.Euler(0, 0, 0, 'XYZ');

let COMMUN = null, POSTURES_PRETES = false; // (ce que les deux chats partagent : la géométrie, les postures calculées)
export class Chat {
  // ce qui distingue un chat de l'autre (Chatte les redéfinit)
  get graine() { return 131; }
  get robe() { return ROBE_MILDIOU; }
  get txt() { return CHAT; }
  get ton() { return 1; }
  get nomMaillage() { return 'chat'; }

  // c : { scene, camera, hud, son, col, parvis, chien, modele() : le maillage d'un personnage (sa matière et celle de son
  // ombre), mobiles(f) : chaque véhicule qui peut rouler, f(k, x, z, cap, emprises) ; gens(f) : ceux qu'on ne traverse pas,
  // f(x, z, r, joueur) ; capots(f) : le tracteur et le van, f(k, groupe, genre, occupe) ; dire(texte) : une réplique du
  // joueur ; lacher() : le joueur n'a plus le chat dans les bras }
  constructor(c) {
    this.c = c; this.rnd = hasard(this.graine);
    this.autre = null; this.versLautreFeule = false; this.tFile = 0; // (l'autre chat du domaine : main.js)
    this.m = null; this.g = new THREE.Group(); this.g.visible = false; this.g.name = 'chat'; this.g.rotation.order = 'YXZ';
    // la position (au sol ou sur son perchoir, sous le milieu du corps), le cap, la vitesse ; le perchoir (sur) et sa hauteur
    this.x = -100; this.z = -33.5; this.h = PI / 2; this.v = 0; this.om = 0; this.y = 1.1; this.sur = MURETS[0];
    this.W = new Float32Array(NPOST); this.W[ROND] = 1; this.post = ROND; this.file = []; this.vitePost = 3;
    this.ph = 0; this.wIK = 0; this.wt = 0; this.wg = 0;
    this.pieds = JAMBES.map(() => ({ x: 0, z: 0, y: 0, ax: 0, az: 0, lx: 0, lz: 0, vol: false, saute: false, p3: 0, a3: 0, p4: 0 }));
    // la tête, la queue, les oreilles, les yeux, la gueule
    this.ly = 0; this.lp = 0; this.tCoup = 2; this.cy = 0; this.cp = 0; this.penche = 0;
    this.queueH = 0; this.queueA = 0.05; this.queueF = 2; this.queuePh = 0; this.gonfle = 0; this.bout = 0;
    this.oreilles = 0; this.oreilleT = 0; this.yeux = 1; this.tCligne = 3; this.cligne = 0; this.gueule = 0; this.langue = 0; this.lape = 0;
    this.teteMonde = new THREE.Vector3();
    this.force = null; // (essais, captures : une posture imposée)
    // ce qu'il fait (etat), depuis quand, jusqu'à quand ; où il va ; la suite (plan : les étapes d'un trajet, sauts compris)
    this.etat = 'dort'; this.tEtat = 0; this.duree = 30; this.cible = false; this.cx = 0; this.cz = 0; this.allure = 0; this.hFin = null; this.hVoulu = PI / 2;
    this.plan = []; this.tBloque = 0; this.sansMurs = false; this.fete = false;
    this.dedans = false; // (dans la maison du domaine : il y est entré par sa chatière ; maison.js)
    // un saut : d'où, vers où, sa phase (0 : il se ramasse, 1 : en l'air, 2 : il atterrit), ce sur quoi il atterrit
    this.saut = { ax: 0, ay: 0, az: 0, bx: 0, by: 0, bz: 0, T: 0, haut: 0, phase: 0, t: 0, sur: null, prepa: 0.4 };
    // l'heure ; le joueur (distance, sa vitesse lissée) ; l'humeur
    this.m24 = 0; this.minPrec = NaN; this.dJ = 99; this.qJ = null; this.ejx = 0; this.ejz = 0; this.jvx = 0; this.jvz = 0; this.vuJoueur = 99;
    this.calin = 0.6; this.humeur = 0; this.peur = 0; this.tSalut = 0; this.tFeule = 0; this.tMiaou = 4; this.tRonron = 0; this.ronronne = false;
    // un point libre trouvé (px, pz) ; une sonde
    this.px = 0; this.pz = 0; this.sx = 0; this.sz = 0; this.sOk = true; this.sonderMobile = null;
    // les véhicules : leur dernière position, leur vitesse, depuis quand ils ne roulent plus (le capot tiède)
    this.mx = new Float64Array(16); this.mz = new Float64Array(16); this.mv = new Float64Array(16); this.mvu = new Uint8Array(16); this.arret = new Float32Array(16).fill(1e4); this.dtM = 0;
    this.menace = false; this.mT = 1e9; this.mk = -1; this.calme = 0;
    this.ml = { x: 0, z: 0, h: 0, lx: 0, lz: 0, X0: 0, X1: 0, Z0: 0, Z1: 0, v: 0 };
    this.voirMobile = (k, x, z, h, E) => this.evaluer(k, x, z, h, E);
    this.pousserMobile = (k, x, z, h, E) => this.horsDe(k, x, z, h, E);
    this.pousserGens = (x, z, r, j) => this.horsDeGens(x, z, r, j);
    // le capot où il dort : le véhicule, sa place dessus (repère du véhicule), le chaud
    this.capot = { k: -1, groupe: null, genre: '', x: 0, y: 0, z: 0, h: 0, pente: 0, ox: 0, oz: 0 };
    this.capotVu = null; this.voirCapot = (k, gr, genre, occupe) => this.majCapot(k, gr, genre, occupe);
    // l'oiseau visé (parvis.js : les moineaux s'envolent quand il bondit) ; discret : à l'affût, ils ne le voient qu'au dernier moment
    this.proie = null; this.discret = false; this.versCapotK = -1; this.versChien = false; this.capotSol = null; this.cote = 0; this.angF = NaN; this.sensF = 1; this.tourF = 0; this.arretJ = 0; this.miaule = 0; this.angleChene = 0; this.aPied = false; this.detours = 0;
    this.etq = c.hud.etiquette('', 'bulle'); this.etqJ = c.hud.etiquette('', 'bulle');
    // porté dans les bras (porteur : un point dans les mains du joueur, gestes.js prendreObjet ; caresseBras : la main du joueur
    // qui le caresse, de 0 à 1, main.js) ; le toit du hangar (tToit : dans combien de secondes il pourra y retourner) ; le cadeau
    this.caresseBras = 0; this.tToit = 120; this.tPose = 0; this.dePlan = false; // (tPose : posé, on ne le reprend pas tout de suite)
    this.porteur = new THREE.Object3D(); this.porteur.userData.demi = 0.085; this.porteur.visible = false; this.porteur.name = this.nomMaillage + '-porteur'; this.tPorte = 0; this.tortille = 0;
    this.souris = null; this.cadeau = false; this.cadeauVu = false; this.jourCadeau = -1;
    this.yeuxNuit = null;
  }

  /* ------------------------------------------------------------ le modèle, au premier passage près du domaine */
  construireMaillage() {
    const mod = this.c.modele();
    const { g, uv } = construire(this.robe);
    const UVK = mod.material.map ? mod.material.map.repeat.x : 64, q = new Int16Array(uv.length), k = 32767 / UVK;
    for (let i = 0; i < uv.length; i++) { const v = uv[i] * k; q[i] = v >= 32767 ? 32767 : v <= -32767 ? -32767 : Math.round(v); }
    g.setAttribute('uv', new THREE.BufferAttribute(q, 2, true));
    compacter(g);
    // (le second chat : les tableaux que rien ne distingue du premier sont les siens, un seul exemplaire à la carte graphique)
    if (!COMMUN) COMMUN = g;
    else { for (const nom of ['normal', 'uv', 'aMat', 'skinIndex', 'skinWeight']) g.setAttribute(nom, COMMUN.attributes[nom]); g.setIndex(COMMUN.index); }
    const osL = POS.map((p, i) => { const b = new THREE.Bone(), P = PAR[i] < 0 ? [0, 0, 0] : POS[PAR[i]]; b.position.set(p[0] - P[0], p[1] - P[1], p[2] - P[2]); return b; });
    for (let i = 1; i < NOS; i++) osL[PAR[i]].add(osL[i]);
    for (const i of [BASSIN, DOS, POITRINE, COU, TETE, Q1, Q2, Q3, Q4]) osL[i].rotation.order = 'YXZ';
    const maillage = new THREE.SkinnedMesh(g, mod.material);
    maillage.add(osL[0]);
    maillage.bind(new THREE.Skeleton(osL));
    maillage.castShadow = true; maillage.receiveShadow = true; maillage.customDepthMaterial = mod.customDepthMaterial;
    maillage.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.2, 0), 0.6);
    maillage.name = this.nomMaillage;
    this.g.add(maillage);
    const gr = this.g;
    Object.defineProperty(gr, 'matrixWorldAutoUpdate', { get: () => gr.visible && maillage.visible, set() {}, configurable: true });
    this.c.scene.add(gr);
    this.m = { maillage, os: osL, nTri: g.index.count / 3 };
    this.os = osL;
    // les pattes des postures qui ont des appuis : par cinématique inverse, une fois
    gr.position.set(0, 0, 0); gr.rotation.set(0, 0, 0);
    if (!POSTURES_PRETES) for (let p = 0; p < NPOST; p++) {
      const S = IK[p];
      if (!S) continue;
      const P = POSTURES[p];
      this.poserFK(P); gr.updateMatrixWorld(true);
      for (let j = 0; j < 4; j++) {
        const J = JAMBES[j], A = S[['avG', 'avD', 'arG', 'arD'][j]] || S[J.av ? 'av' : 'ar'];
        if (!A) continue;
        vA.set(A[0] * J.s, A[4] || 0, A[1]);
        this.ikPatte(j, vA, A[2], A[3], 0, P, PATTES + j * 5);
      }
    }
    // dans les bras, lové : les pattes de derrière repliées sous le ventre comme couché en pain (assis dans la main), celles
    // de devant posées sur l'avant-bras, à demi repliées
    if (!POSTURES_PRETES) for (const j of [2, 3]) for (let k = 1; k < 5; k++) POSTURES[PORTE][PATTES + j * 5 + k] = POSTURES[PAIN][PATTES + j * 5 + k];
    if (!POSTURES_PRETES) for (const j of [0, 1]) for (let k = 1; k < 5; k++) POSTURES[PORTE][PATTES + j * 5 + k] = mix(POSTURES[PORTE][PATTES + j * 5 + k], POSTURES[PAIN][PATTES + j * 5 + k], 0.8);
    POSTURES_PRETES = true;
    this.poserFK(POSTURES[DEBOUT]);
    this.replacerPieds();
    // les yeux qui brillent la nuit (le tapis clair au fond de l'œil) : deux petits disques sur l'os des yeux, additifs, qui
    // s'allument face à la caméra, la nuit ; une instance aux couleurs RGBA, comme les flammes du mode sport (particules.js
    // Flammes) : leur programme, compilé au démarrage (un simple maillage en compilait un de plus la première nuit)
    {
      const G = new THREE.BufferGeometry(), P = [], Cc = [], I = [];
      for (const s of [1, -1]) {
        const b = P.length / 3, cx = s * 0.0195 * K_TETE, cy = 0, cz = 0.009 * K_TETE;
        P.push(cx, cy, cz); Cc.push(...this.robe.lueur, 1);
        for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; P.push(cx + Math.cos(a) * 0.012 * K_TETE, cy + Math.sin(a) * 0.011 * K_TETE, cz); Cc.push(0, 0, 0, 1); }
        for (let i = 0; i < 8; i++) I.push(b, b + 1 + i, b + 1 + (i + 1) % 8);
      }
      G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 4)); G.setIndex(I);
      const M = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
      M.opacity = 0;
      const ye = new THREE.InstancedMesh(G, M, 1); ye.visible = false; ye.name = this.nomMaillage + '-yeux'; ye.frustumCulled = false; ye.renderOrder = 2;
      osL[YEUX].add(ye);
      this.yeuxNuit = ye;
    }
  }

  /* ------------------------------------------------------------ pose : les os d'après les paramètres P */
  poserFK(P) {
    const o = this.os;
    o[BASSIN].position.set(0, P[BY], P[BZ]); o[BASSIN].rotation.set(P[BRX], 0, P[BRZ]);
    o[DOS].rotation.set(P[DRX], P[DRY], 0); o[POITRINE].rotation.set(P[PRX], P[PRY], 0);
    o[COU].rotation.set(P[CRX], P[CRY], 0); o[TETE].rotation.set(P[TRX], 0, P[TRZ]);
    o[Q1].rotation.set(P[QP], P[QY], 0); o[Q2].rotation.set(P[QP + 1], P[QY + 1], 0); o[Q3].rotation.set(P[QP + 2], P[QY + 2], 0); o[Q4].rotation.set(P[QP + 3], P[QY + 3], 0);
    for (let j = 0; j < 4; j++) this.poserPatte(j, P, PATTES + j * 5);
  }
  poserPatte(j, A, k) {
    const b = JAMBES[j].os, o = this.os;
    o[b[0]].rotation.set(A[k + 1], 0, A[k]); o[b[1]].rotation.set(A[k + 2], 0, 0); o[b[2]].rotation.set(A[k + 3], 0, 0); o[b[3]].rotation.set(A[k + 4], 0, 0);
  }
  // une patte par cinématique inverse (comme le chien : chien.js, ikPatte)
  ikPatte(j, F, p3, p4, cap, A, k) {
    const J = JAMBES[j], L = J.D.L, par = this.os[J.parent], haut = this.os[J.os[0]], fx = Math.sin(cap), fz = Math.cos(cap);
    const s3 = Math.sin(p3), c3 = Math.cos(p3);
    vB.set(F.x - fx * PIED_Z - fx * L[2] * s3, F.y - PIED_Y + L[2] * c3, F.z - fz * PIED_Z - fz * L[2] * s3);
    vB.applyMatrix4(INV.copy(par.matrixWorld).invert());
    const dx = vB.x - haut.position.x, dy = vB.y - haut.position.y, dz = vB.z - haut.position.z;
    const abd = Math.atan2(dx, Math.max(0.02, -dy)), dv = Math.hypot(dx, dy) * (dy < 0 ? 1 : -1);
    const d = borne(Math.hypot(dz, dv), Math.abs(L[0] - L[1]) + 1e-3, (L[0] + L[1]) * 0.999);
    const beta = Math.atan2(dz, dv), a1 = Math.acos(borne((L[0] * L[0] + d * d - L[1] * L[1]) / (2 * L[0] * d), -1, 1));
    const p1 = J.av ? beta - a1 : beta + a1, ez = L[0] * Math.sin(p1), ev = L[0] * Math.cos(p1);
    const p2 = Math.atan2(dz - ez, dv - ev);
    const e = par.matrixWorld.elements, tp = Math.atan2(-e[9], Math.hypot(e[8], e[10]));
    const p3l = p3 + tp;
    A[k] = abd; A[k + 1] = -p1; A[k + 2] = -(p2 - p1); A[k + 3] = -(p3l - p2); A[k + 4] = p4 + p3;
  }

  viser(p, vite = 3) {
    this.vitePost = vite;
    if (p === this.post && !this.file.length) return;
    const fin = this.file.length ? this.file[this.file.length - 1] : this.post;
    if (fin === p) return;
    const de = this.dominante(), via = vite > 6 ? null : VIA[de] && VIA[de][p];
    this.file.length = 0;
    if (via) for (const q of via) this.file.push(q);
    this.file.push(p);
  }
  dominante() { let b = 0; for (let i = 1; i < NPOST; i++) if (this.W[i] > this.W[b]) b = i; return b; }
  poser(p) { this.W.fill(0); this.W[p] = 1; this.post = p; this.file.length = 0; }
  majPostures(dt) {
    if (this.file.length) {
      const p = this.file[0];
      if (this.W[p] > (this.file.length > 1 ? 0.85 : 0.999)) { this.post = p; this.file.shift(); }
    }
    const cible = this.file.length ? this.file[0] : this.post, k = kl(dt, this.vitePost);
    let s = 0;
    for (let i = 0; i < NPOST; i++) { this.W[i] += ((i === cible ? 1 : 0) - this.W[i]) * k; s += this.W[i]; }
    for (let i = 0; i < NPOST; i++) this.W[i] /= s;
    if (!this.file.length && this.W[cible] > 0.999) this.post = cible;
  }

  /* ------------------------------------------------------------ les pieds aux allures (comme le chien) */
  majPieds(dt) {
    const v = this.v, va = Math.abs(v), wt = entre(0.75, 1.05, va), wg = entre(2.1, 2.9, va);
    const beta = mix(mix(PAS.beta, TROT.beta, wt), GALOP.beta, wg), lev = mix(mix(PAS.lev, TROT.lev, wt), GALOP.lev, wg);
    let f = va < 0.03 ? 1.8 : mix(mix(1.1 + 1.4 * va, 1.9 + 0.5 * va, wt), 2.6 + 0.3 * va, wg);
    f = Math.max(f, va * beta / SMAX, Math.abs(this.om) > 0.3 ? 2 : 0);
    this.ph = (this.ph + f * dt) % 1;
    this.wt = wt; this.wg = wg;
    const h = this.h, ch = Math.cos(h), sh = Math.sin(h), bouge = va > 0.04 || Math.abs(this.om) > 0.25;
    const vx = sh * v, vz = ch * v;
    for (let j = 0; j < 4; j++) {
      const p = this.pieds[j], J = JAMBES[j], nx = NEUTRE[j][0], nz = NEUTRE[j][1];
      const o = mix(mix(PAS.off[j], TROT.off[j], wt), GALOP.off[j], wg), q = (this.ph + o) % 1;
      const rx = this.x + nx * ch + nz * sh, rz = this.z - nx * sh + nz * ch;
      if (q >= beta) {
        const u = (q - beta) / (1 - beta);
        if (!p.vol && !p.saute) {
          if (bouge || Math.hypot(p.x - rx, p.z - rz) > 0.025) { p.vol = true; p.ax = p.x; p.az = p.z; p.a3 = p.p3; } else p.saute = true;
        }
        if (p.vol) {
          const T = (1 - q) / f + beta / (2 * f), hh = h + this.om * T, c2 = Math.cos(hh), s2 = Math.sin(hh);
          p.lx = this.x + vx * T + nx * c2 + nz * s2; p.lz = this.z + vz * T - nx * s2 + nz * c2;
          const k = lisse(u * 1.08);
          p.x = mix(p.ax, p.lx, k); p.z = mix(p.az, p.lz, k);
          const sn = Math.sin(PI * u);
          p.y = lev * (J.av ? 1 : 0.85) * (sn + 0.25 * Math.sin(TAU * u)) * (bouge ? 1 : 0.6);
          p.p3 = mix(p.a3, J.av ? -0.8 - 0.6 * wt : -0.3 - 0.3 * wt, Math.sin(PI * Math.min(1, u * 1.15)) ** 0.8);
          if (u > 0.6) p.p3 = mix(p.p3, PATURON[j] + 0.12, entre(0.6, 1, u));
          p.p4 = 0.5 * sn;
        }
      } else {
        if (p.vol) { p.x = p.lx; p.z = p.lz; p.vol = false; }
        p.saute = false; p.y = 0;
        const e = (p.x - rx) * sh + (p.z - rz) * ch;
        p.p3 = PATURON[j] + borne(e * 3.4, -0.45, 0.35);
        p.p4 = borne(-(e + 0.035) * 9, 0, 0.6);
      }
      if (Math.hypot(p.x - rx, p.z - rz) > 0.35) { p.x = rx; p.z = rz; p.vol = false; p.y = 0; }
    }
  }
  replacerPieds() {
    const ch = Math.cos(this.h), sh = Math.sin(this.h);
    for (let j = 0; j < 4; j++) { const p = this.pieds[j], nx = NEUTRE[j][0], nz = NEUTRE[j][1]; p.x = this.x + nx * ch + nz * sh; p.z = this.z - nx * sh + nz * ch; p.y = 0; p.vol = false; p.saute = false; p.p3 = PATURON[j]; p.p4 = 0; }
  }

  /* ------------------------------------------------------------ l'animation de l'image */
  animer(dt, t) {
    const o = this.os, W = this.W, g = this.g, et = this.etat;
    this.majPostures(dt);
    FK.fill(0);
    for (let p = 0; p < NPOST; p++) { const w = W[p]; if (w < 1e-4) continue; const P = POSTURES[p]; for (let i = 0; i < NP; i++) FK[i] += P[i] * w; }
    const enVol = this.saut.phase === 1 && et === 'saut', wik = enVol ? 0 : W[DEBOUT] + W[AFFUT] * 0.999, va = Math.abs(this.v);
    if (wik > 0.02 && this.wIK <= 0.02) this.replacerPieds();
    this.wIK = wik;
    if (wik > 0.02) this.majPieds(dt);
    const wt = this.wt, wg = this.wg, ph = this.ph, s1 = Math.sin(TAU * ph), c2 = Math.cos(2 * TAU * ph), mv = Math.min(1, va / 0.3) * wik;
    // le corps aux allures : souple, il ondule au galop ; la tête reste stable (le chat garde les yeux fixes)
    FK[BY] += mv * ((-0.003 * (1 - wt) - 0.006 * wt * (1 - wg)) * c2 + wg * (0.012 * Math.sin(TAU * ph + 0.6) - 0.01));
    FK[BRX] += mv * wg * 0.16 * Math.sin(TAU * ph + 0.3);
    FK[DRX] += mv * wg * -0.16 * Math.sin(TAU * ph + 1.0);
    FK[PRX] += mv * wg * 0.12 * Math.sin(TAU * ph + 1.6);
    FK[TRX] += mv * (0.015 * (1 - wt) * c2 - wg * 0.1 * Math.sin(TAU * ph + 1.6));
    FK[BRZ] += wik * borne(-this.om * va * 0.04, -0.15, 0.15) + mv * (1 - wt) * 0.025 * s1;
    // la respiration ; à l'affût, le derrière qui frétille avant de bondir
    FK[DRX] += 0.008 * Math.sin(t * (this.etat === 'dort' ? 2.1 : 3.1));
    if (et === 'fremit') { FK[BRZ] += 0.09 * Math.sin(t * 26); FK[BY] += 0.004 * Math.sin(t * 13); }
    // la queue : levée (content, il salue, il suit), basse (à l'affût), gonflée (il feule) ; le bout recourbé
    const wq = W[DEBOUT] + W[AFFUT] + W[DOSROND] * 0.3;
    FK[QP] += this.queueH * 1.1 * wq; FK[QP + 1] += this.queueH * 0.12 * wq; FK[QP + 3] += this.queueH * 0.5 * wq + this.bout * 0.6;
    this.poserFK(FK);
    // le regard : le cou et la tête ; la tête penchée (curieux, ou il se frotte)
    o[COU].rotation.y += this.ly * 0.4 + borne(this.om * 0.1, -0.25, 0.25) * wik;
    o[COU].rotation.x -= this.lp * 0.4;
    o[TETE].rotation.y = this.ly * 0.6; o[TETE].rotation.x -= this.lp * 0.6; o[TETE].rotation.z += this.penche;
    o[DOS].rotation.y += borne(this.om * 0.08, -0.2, 0.2) * wik + mv * (1 - wt) * 0.035 * Math.sin(TAU * ph + 0.4);
    o[POITRINE].rotation.y += borne(this.om * 0.08, -0.2, 0.2) * wik;
    // il se frotte : le corps courbé vers le joueur, la joue d'abord
    if (et === 'frotte') { const f = this.cote * 0.22; o[DOS].rotation.y += f; o[POITRINE].rotation.y += f; o[COU].rotation.y += f * 1.4; o[BASSIN].rotation.z -= this.cote * 0.12; }
    // la queue ondule (le bout suit) ; elle bat quand il est agacé ; elle frémit, droite, quand il est content
    this.queuePh += dt * this.queueF;
    const qa = this.queueA;
    o[Q1].rotation.y += qa * Math.sin(this.queuePh); o[Q2].rotation.y += qa * 1.1 * Math.sin(this.queuePh - 0.7); o[Q3].rotation.y += qa * 1.2 * Math.sin(this.queuePh - 1.4); o[Q4].rotation.y += qa * 1.3 * Math.sin(this.queuePh - 2.1);
    if (this.gonfle > 0.01) { const s = 1 + 0.75 * this.gonfle; for (const b of [Q1, Q2, Q3, Q4]) o[b].scale.set(s, s, 1); }
    else if (o[Q1].scale.x !== 1) for (const b of [Q1, Q2, Q3, Q4]) o[b].scale.set(1, 1, 1);
    // les oreilles : droites et tournées vers ce qu'il écoute, couchées en arrière (il feule, on le porte trop longtemps) ;
    // de temps en temps, l'une pivote
    const ore = this.oreilles + FK[ORE], ox = ore >= 0 ? -0.15 * ore : 0.5 * ore, oz = ore >= 0 ? 0.08 * ore : -0.6 * ore;
    o[OREG].rotation.set(ox, -0.6 * this.oreilleT, -oz); o[ORED].rotation.set(ox, 0.6 * this.oreilleT, oz);
    // les yeux (plissés, fermés) ; la gueule (il miaule, il feule, il lèche) et la langue
    const ye = Math.max(0.06, this.yeux * (1 - this.cligne));
    o[YEUX].scale.set(1, ye, 1);
    // la toilette : assis, la patte de devant droite à la bouche, il la lèche, puis la passe derrière l'oreille
    if (et === 'toilette' || et === 'rate') {
      const T = this.tEtat, w = entre(0.4, 1, T) * (1 - entre(this.duree - 0.6, this.duree, T)) * W[ASSIS];
      if (w > 0.01) {
        const cyc = (T * 0.5) % 1, oreille = cyc > 0.62 ? Math.sin(PI * (cyc - 0.62) / 0.38) : 0, lech = cyc < 0.62 ? 0.5 + 0.5 * Math.sin(T * 14) : 0;
        const b = JAMBES[1].os;
        o[b[0]].rotation.x = mix(o[b[0]].rotation.x, -1.55 - 0.25 * oreille, w); o[b[0]].rotation.z = mix(o[b[0]].rotation.z, 0.12, w);
        o[b[1]].rotation.x = mix(o[b[1]].rotation.x, 2.35 - 0.2 * oreille, w); o[b[2]].rotation.x = mix(o[b[2]].rotation.x, -0.9 + 0.6 * oreille, w); o[b[3]].rotation.x = mix(o[b[3]].rotation.x, 0.6, w);
        o[COU].rotation.x += w * (0.38 - 0.2 * oreille); o[COU].rotation.y += w * -0.15; o[TETE].rotation.x += w * (0.3 - 0.35 * oreille); o[TETE].rotation.z += w * -0.35 * oreille;
        this.langue = Math.max(this.langue, w * lech * 0.8); this.gueule = Math.max(this.gueule, w * lech * 0.12);
      }
    }
    // la gifle au chien (Esca) : assise, la patte de devant levée, trois coups vifs
    if (et === 'gifle') {
      const T = this.tEtat, w = entre(0.15, 0.35, T) * (1 - entre(1.15, 1.4, T)), b = JAMBES[1].os, c3 = Math.sin(T * 19);
      o[b[0]].rotation.x = mix(o[b[0]].rotation.x, -1.75 - 0.35 * c3, w); o[b[0]].rotation.z = mix(o[b[0]].rotation.z, -0.15 + 0.3 * c3, w);
      o[b[1]].rotation.x = mix(o[b[1]].rotation.x, 0.75 + 0.7 * c3, w); o[b[2]].rotation.x = mix(o[b[2]].rotation.x, 0.3, w); o[b[3]].rotation.x = mix(o[b[3]].rotation.x, 0.4, w);
    }
    o[MACH].rotation.x = this.gueule;
    const L = o[LANGUE];
    L.position.z = POS[LANGUE][2] - POS[MACH][2] + 0.012 * this.langue;
    L.position.y = POS[LANGUE][1] - POS[MACH][1] - 0.002 * this.langue;
    L.rotation.x = -0.6 * this.langue;
    // le corps à sa place : au sol, sur son perchoir, sur un capot (repère du véhicule, sa pente), porté
    if (this.sur && this.sur.vehicule) {
      const K = this.capot, G = K.groupe;
      g.position.set(this.x, this.y, this.z);
      G.matrixWorld.decompose(vB, qA, vC); eA.set(K.pente, K.h, 0); g.quaternion.copy(qA).multiply(qB.setFromEuler(eA));
    } else {
      g.position.set(this.x, this.y, this.z);
      // (sur le toit du hangar : le corps suit la pente, le nez levé en montant, penché de côté en long du pan)
      if (this.sur === TOIT) { const sp = TOIT.pente(this.z); g.rotation.set(-Math.atan(sp * Math.cos(this.h)), this.h, -Math.atan(sp * Math.sin(this.h))); }
      else g.rotation.set(0, this.h, 0);
      if (et === 'porte') g.rotation.set(0, this.h, 0.04 * Math.sin(t * 1.3) + (this.tortille > 0 ? 0.25 * Math.sin(t * 17) : 0));
    }
    g.updateMatrixWorld(true);
    if (wik > 0.02) {
      for (let j = 0; j < 4; j++) {
        const p = this.pieds[j];
        vC.set(p.x, (this.sur === TOIT ? TOIT.surface(p.x, p.z) : g.position.y) + p.y, p.z); // (sur le toit : chaque patte sur la pente)
        this.ikPatte(j, vC, p.p3, p.p4, this.h, ANG, j * 5);
        const k = PATTES + j * 5;
        for (let i = 0; i < 5; i++) ANG[j * 5 + i] = mix(FK[k + i], ANG[j * 5 + i], wik);
        this.poserPatte(j, ANG, j * 5);
      }
    }
    // couché, assis : le plus bas du corps touche ce sur quoi il est (en l'air, porté : rien)
    if (wik < 0.98 && !enVol && et !== 'porte') {
      if (wik > 0.02) g.updateMatrixWorld(true);
      INV.copy(g.matrixWorld).invert();
      let min = 1e9;
      for (let i = 0; i < CONTACTS.length; i++) { const Ct = CONTACTS[i]; vA.set(Ct[1], Ct[2], Ct[3]).applyMatrix4(o[Ct[0]].matrixWorld).applyMatrix4(INV); if (vA.y < min) min = vA.y; }
      vB.set(0, -min * (1 - wik), 0).applyQuaternion(g.quaternion);
      g.position.add(vB);
    }
    o[TETE].getWorldPosition(this.teteMonde);
  }

  /* ------------------------------------------------------------ à chaque image (main.js : bourg)
     c : { t, minutes, ego (le joueur ou son véhicule), aPied } */
  maj(dt, c) {
    const cam = this.c.camera.position;
    this.heures(c.minutes);
    const porte = this.etat === 'porte', dCam = Math.hypot(cam.x - this.x, cam.z - this.z), pres = porte || dCam < 70;
    if (pres && !this.m) this.construireMaillage();
    if (this.g.visible !== pres) { this.g.visible = pres; if (pres) this.replacerPieds(); }
    // les véhicules : leur vitesse, depuis quand ils sont arrêtés, la menace la plus pressante (au sol seulement)
    this.dtM = dt; this.mT = 1e9; this.mk = -1; this.tToit -= dt; this.tPose -= dt;
    this.c.mobiles(this.voirMobile);
    this.menace = this.mk >= 0 && !this.sur && this.etat !== 'saut' && !porte;
    if ((this.sur && this.sur.vehicule) || this.versCapotK >= 0) this.c.capots(this.voirCapot);
    this.discret = this.etat === 'affut' || this.etat === 'fremit';
    this.majSouris(c);
    if (!pres && !this.menace) { this.c.hud.placer(this.etq, 0, 0, 0, false); return; }
    this.comportement(dt, c);
    this.deplacer(dt);
    if (!pres || !this.m) { this.majPostures(dt); return; }
    this.expression(dt, c);
    if (this.force != null) this.viser(this.force, 6);
    this.animer(dt, c.t);
    this.majYeux();
    if (this.etq.vu) this.c.hud.placer(this.etq, this.g.position.x, this.g.position.y + 0.65, this.g.position.z, true);
    if (this.etqJ.vu) this.c.hud.placer(this.etqJ, c.ego.x, (c.ego.y || 0) + 2.05, c.ego.z, true);
  }

  // l'heure : il vit dehors jour et nuit. Un saut dans le temps (on a dormi, une mission lancée au matin) : il est d'emblée
  // quelque part ; certains matins, une souris l'attend devant la porte de la maison
  heures(minutes) {
    const m = ((minutes % 1440) + 1440) % 1440, jour = Math.floor(minutes / 1440);
    this.m24 = m;
    const saut = !(Math.abs(minutes - this.minPrec) < 15);
    this.minPrec = minutes;
    if (!saut || this.etat === 'porte') return;
    this.plan.length = 0; this.cible = false; this.v = 0; this.sansMurs = false; this.dedans = false;
    this.placerHeure(m, jour);
    this.replacerPieds();
  }
  placerHeure(m, jour) {
    if (m >= 410 && m < 600 && hache(jour, 17) < 0.5 && this.jourCadeau !== jour) {
      // le cadeau : une souris devant la porte, et lui assis à côté, fier
      this.jourCadeau = jour; this.cadeau = true; this.cadeauVu = false;
      this.sur = null; this.x = CADEAU.x + 0.32; this.z = CADEAU.z + 0.12; this.y = sol(this.x, this.z); this.h = -0.6;
      this.etat = 'cadeau'; this.tEtat = 0; this.duree = 900; this.poser(ASSIS);
    } else if (m >= 1140 || m < 420) {
      // la nuit : sur la couverture du chien (rentré), en boule
      this.sur = null; this.x = COUVERTURE.x; this.z = COUVERTURE.z; this.y = sol(this.x, this.z); this.h = COUVERTURE.h;
      this.etat = 'dort'; this.tEtat = 0; this.duree = 60 + this.rnd() * 60; this.poser(ROND);
    } else {
      // le jour : sur le muret, au soleil
      const M = MURETS[0];
      this.sur = M; this.x = -101 + this.rnd() * 5; this.z = M.z; this.y = M.y; this.h = this.rnd() < 0.5 ? PI / 2 : -PI / 2;
      this.etat = 'dort'; this.tEtat = 0; this.duree = 20 + this.rnd() * 40; this.poser(this.rnd() < 0.5 ? ROND : PAIN);
    }
  }

  /* ------------------------------------------------------------ les véhicules (comme le chien) */
  evaluer(k, x, z, h, E) {
    const px = this.mx[k], pz = this.mz[k], c = Math.cos(h), s = Math.sin(h);
    this.mx[k] = x; this.mz[k] = z;
    let v = 0;
    if (this.mvu[k] && this.dtM > 0) { const dx = x - px, dz = z - pz; if (Math.abs(dx) + Math.abs(dz) < 3) v = (dx * s + dz * c) / this.dtM; }
    this.mvu[k] = 1;
    const vk = this.mv[k] = this.mv[k] + (v - this.mv[k]) * 0.5;
    this.arret[k] = Math.abs(vk) > 0.3 ? 0 : this.arret[k] + this.dtM;
    const dx = this.x - x, dz = this.z - z;
    if (Math.abs(vk) < 0.3 || Math.abs(dx) > 40 || Math.abs(dz) > 40) return;
    const lx = dx * c - dz * s, lz = dx * s + dz * c;
    let X0 = 1e9, X1 = -1e9, Z0 = 1e9, Z1 = -1e9;
    for (let i = 0; i < E.length; i++) { const r = E[i]; if (r[0] < X0) X0 = r[0]; if (r[1] > X1) X1 = r[1]; if (r[2] < Z0) Z0 = r[2]; if (r[3] > Z1) Z1 = r[3]; }
    const A = Math.abs(vk) * 1.6 + 2, M = 0.9;
    const couloir = lx > X0 - M && lx < X1 + M && (vk > 0 ? lz > Z0 - M && lz < Z1 + A : lz > Z0 - A && lz < Z1 + M);
    const pres = lx > X0 - 1.2 && lx < X1 + 1.2 && lz > Z0 - 1.2 && lz < Z1 + 1.2;
    if (!couloir && !pres) return;
    const t = (vk > 0 ? Math.max(0, lz - Z1) : Math.max(0, Z0 - lz)) / Math.abs(vk);
    if (t >= this.mT) return;
    this.mT = t; this.mk = k;
    const L = this.ml; L.x = x; L.z = z; L.h = h; L.lx = lx; L.lz = lz; L.X0 = X0; L.X1 = X1; L.Z0 = Z0; L.Z1 = Z1; L.v = vk;
  }
  // garde-fou : jamais dans l'emprise d'un véhicule (au sol)
  horsDe(k, x, z, h, E) {
    if (this.sur || this.etat === 'porte' || (this.etat === 'saut' && this.saut.phase === 1)) return;
    const dx0 = this.x - x, dz0 = this.z - z;
    if (Math.abs(dx0) > 8 || Math.abs(dz0) > 8) return;
    const c = Math.cos(h), s = Math.sin(h), roule = Math.abs(this.mv[k]) > 0.3, r = roule ? 0.38 : 0.14, fx = Math.sin(this.h), fz = Math.cos(this.h);
    for (let n = 0; n < 2; n++) {
      const o = n ? -0.13 : 0.12, dx = this.x + fx * o - x, dz = this.z + fz * o - z;
      const lx = dx * c - dz * s, lz = dx * s + dz * c;
      for (let i = 0; i < E.length; i++) {
        const R = E[i];
        if (lx < R[0] - r || lx > R[1] + r || lz < R[2] - r || lz > R[3] + r) continue;
        const g = lx - (R[0] - r), d = R[1] + r - lx, ar = lz - (R[2] - r), av = R[3] + r - lz;
        let ex = 0, ez = 0;
        if (roule || Math.min(g, d) < Math.min(ar, av)) ex = g < d ? -g : d; else ez = ar < av ? -ar : av;
        this.x += ex * c + ez * s; this.z += -ex * s + ez * c;
        if (roule && this.etat !== 'fuit') { this.mk = k; this.menace = true; }
      }
    }
  }
  // ceux qu'on ne traverse pas : il s'écarte (de nos jambes, il ne s'écarte qu'à peine quand il s'y frotte)
  horsDeGens(x, z, r, joueur) {
    if (this.sur || this.etat === 'porte' || this.etat === 'saut') return;
    const R = joueur && (this.etat === 'frotte' || this.etat === 'apres' || this.etat === 'cadeau') ? 0.2 : r + 0.14;
    const dx = this.x - x, dz = this.z - z, d2 = dx * dx + dz * dz;
    if (d2 >= R * R) return;
    const d = Math.sqrt(d2) || 0.01; this.x = x + dx / d * R; this.z = z + dz / d * R;
  }
  horsDeLautre() {} // (Mildiou ne se dérange pas : c'est Esca qui s'écarte)
  // le capot tiède : le tracteur et le van, arrêtés dans la cour depuis peu (main.js : capots)
  majCapot(k, gr, genre, occupe) {
    // (sur ce capot : le véhicule repart, on y monte, il a bougé d'un coup : il saute)
    if (this.sur && this.sur.vehicule && this.capot.k === k) {
      const K = this.capot, dx = gr.position.x - K.ox, dz = gr.position.z - K.oz;
      K.ox = gr.position.x; K.oz = gr.position.z;
      if (Math.abs(dx) + Math.abs(dz) > 0.6) { this.tomberDuCapot(); return; }
      if ((occupe || Math.abs(this.mv[k]) > 0.15) && this.etat !== 'saut') this.sauterDuCapot(occupe);
      return;
    }
    if (k === this.versCapotK && (occupe || Math.abs(this.mv[k]) > 0.15)) {
      this.versCapotK = -1;
      if (this.etat === 'va' || (this.etat === 'saut' && this.saut.phase === 0)) { this.plan.length = 0; this.cible = false; this.sur ? this.descendre() : this.faire('assis', 2); }
      return;
    }
    if (occupe || this.arret[k] < 2 || this.arret[k] > 150) return;
    const x = gr.position.x, z = gr.position.z;
    if (x < COUR.x0 + 2 || x > COUR.x1 - 1.5 || z < COUR.z0 + 2 || z > COUR.z1 - 1) return;
    const d = Math.hypot(x - this.x, z - this.z);
    if (d < 28 && (!this.capotVu || d < this.capotVu.d)) { const V = this.capotVu || (this.capotVu = { k: 0, gr: null, genre: '', d: 0 }); V.k = k; V.gr = gr; V.genre = genre; V.d = d; }
  }

  /* ------------------------------------------------------------ se déplacer */
  deplacer(dt) {
    if (this.etat === 'saut') { this.majSaut(dt); return; }
    if (this.etat === 'porte') { this.suivrePorteur(dt); return; }
    if (this.sur && this.sur.vehicule) {
      const K = this.capot; vA.set(K.x, K.y, K.z).applyMatrix4(K.groupe.matrixWorld);
      this.x = vA.x; this.y = vA.y; this.z = vA.z; this.v = 0; this.om = 0; return;
    }
    let vc = 0, hc = this.hVoulu;
    if (this.cible) {
      const dx = this.cx - this.x, dz = this.cz - this.z, d = Math.hypot(dx, dz);
      if (d < (this.etat === 'fuit' ? 0.4 : 0.06)) { this.cible = false; this.hVoulu = this.hFin; hc = this.hFin; }
      else {
        hc = Math.atan2(dx, dz);
        const err = Math.abs(angle(hc - this.h));
        vc = Math.min(this.allure, Math.sqrt(2 * (this.etat === 'fuit' ? 10 : 2.5) * Math.max(0, d - 0.03)) + 0.12) * (err > 1.5 ? 0.1 : err > 0.8 ? 0.45 : 1);
      }
    }
    const fuit = this.etat === 'fuit', taux = (this.v < 0.4 ? 4.2 : this.v < 2 ? 3.6 : 2.8) + (fuit ? 4 : 0), h0 = this.h;
    if (hc != null) this.h = versAngle(this.h, hc, taux * dt);
    this.om = dt > 0 ? angle(this.h - h0) / dt : 0;
    vc *= Math.min(1, (this.W[DEBOUT] + this.W[AFFUT]) * (fuit ? 2.5 : 1.2)) ** 2;
    const acc = fuit ? 18 : this.allure > 2 ? 8 : 4, dec = fuit ? 14 : 7;
    this.v += borne(vc - this.v, -dec * dt, acc * dt);
    const x0 = this.x, z0 = this.z;
    this.x += Math.sin(this.h) * this.v * dt; this.z += Math.cos(this.h) * this.v * dt;
    if (this.sur) {
      // sur le muret : il en suit le dessus ; ailleurs, il ne bouge pas de sa place
      if (this.sur.nom === 'muret') { this.x = borne(this.x, this.sur.x0, this.sur.x1); this.z = this.sur.z; }
      else if (this.sur.nom === 'barriques') { this.x = this.sur.x; this.z = borne(this.z, this.sur.z0, this.sur.z1); }
      // (le toit du hangar : il en suit la pente, sans passer le bord)
      if (this.sur === TOIT) { this.x = borne(this.x, TOIT.x0, TOIT.x1); this.z = borne(this.z, TOIT.z0, TOIT.z1); this.y = TOIT.y = TOIT.surface(this.x, this.z); }
      else this.y = this.sur.y;
    } else {
      if (!this.sansMurs) {
        const fx = Math.sin(this.h), fz = Math.cos(this.h), col = this.c.col;
        for (let n = 0; n < 2; n++) {
          const o = n ? -0.13 : 0.11;
          SONDE.set(this.x + fx * o, 0, this.z + fz * o);
          if (col.resoudre(SONDE, 0.09)) { this.x = SONDE.x - fx * o; this.z = SONDE.z - fz * o; }
        }
        this.borner();
        this.c.gens(this.pousserGens);
        const ch = this.c.chien;
        if (ch && ch.g.visible && ch.dehors && this.etat !== 'contre' && this.etat !== 'contreChat' && !this.versChien) this.horsDeGens(ch.x, ch.z, 0.36, false);
        this.horsDeLautre();
      }
      this.c.mobiles(this.pousserMobile);
      this.y = this.solIci(this.x, this.z);
    }
    const avance = Math.hypot(this.x - x0, this.z - z0);
    this.tBloque = this.cible && vc > 0.25 && avance < vc * dt * 0.25 ? this.tBloque + dt : 0;
  }

  /* ------------------------------------------------------------ sauter
     Il se ramasse (tourné vers où il saute ; le derrière frétille avant un grand saut), bondit (un arc), atterrit. */
  sauter(x, y, z, sur, prepa = 0.35, haut = 0) {
    const S = this.saut;
    S.ax = this.x; S.ay = this.y; S.az = this.z; S.bx = x; S.by = y; S.bz = z; S.sur = sur; S.phase = 0; S.t = 0; S.prepa = prepa;
    const dh = Math.hypot(x - this.x, z - this.z), dy = y - this.y;
    S.T = 0.22 + 0.12 * Math.sqrt(dh) + 0.12 * Math.sqrt(Math.abs(dy));
    S.haut = haut || Math.max(0.06, 0.12 * dh) + (dy > 0 ? 0.12 : 0.03); // (haut : un arc plus haut, par-dessus le bord du toit)
    this.etat = 'saut'; this.tEtat = 0; this.cible = false; this.v = 0;
    this.hVoulu = dh > 0.05 ? Math.atan2(x - this.x, z - this.z) : this.h;
    this.viser(AFFUT, 8);
  }
  majSaut(dt) {
    const S = this.saut;
    S.t += dt;
    if (S.phase === 0) {
      this.h = versAngle(this.h, this.hVoulu, 6 * dt);
      if (S.t > S.prepa && Math.abs(angle(this.h - this.hVoulu)) < 0.3) {
        S.phase = 1; S.t = 0; this.sur = null; this.viser(VOL, 14); this.h = this.hVoulu;
        if (S.by - S.ay > 0.3 || Math.hypot(S.bx - S.ax, S.bz - S.az) > 1) this.son('saut', 0.5);
      }
      return;
    }
    if (S.phase === 1) {
      const u = Math.min(1, S.t / S.T), k = lisse(u);
      this.x = mix(S.ax, S.bx, u); this.z = mix(S.az, S.bz, u);
      this.y = mix(S.ay, S.by, S.by > S.ay ? Math.sqrt(k) : k * k) + Math.sin(PI * u) * S.haut;
      this.om = 0; this.v = 0;
      if (u >= 1) {
        S.phase = 2; S.t = 0; this.sur = S.sur; this.y = S.by; this.x = S.bx; this.z = S.bz;
        if (this.sur && this.sur.vehicule) { const K = this.capot; K.ox = K.groupe.position.x; K.oz = K.groupe.position.z; }
        this.replacerPieds(); this.viser(DEBOUT, 10); this.son('atterrit', 0.6);
      }
      return;
    }
    if (S.t > 0.22) this.suivant();
  }

  /* ------------------------------------------------------------ les étapes d'un trajet (plan) */
  // { t: 'va', x, z, v, murs, h } ; { t: 'saut', x, y, z, sur, prepa, haut } ; { t: 'faire', etat, duree, post, h }
  suivant() {
    const s = this.plan.shift();
    if (!s) { this.choisir(); return; }
    if (s.t === 'va') {
      this.etat = 'va'; this.tEtat = 0; this.cible = true; this.cx = s.x; this.cz = s.z; this.allure = s.v || V_PAS; this.hFin = s.h ?? null; this.hVoulu = null;
      this.tBloque = 0; this.sansMurs = s.murs === false; this.viser(DEBOUT, 4);
    } else if (s.t === 'saut') this.sauter(s.x, s.y, s.z, s.sur || null, s.prepa ?? 0.35, s.haut || 0);
    else if (s.t === 'chatiere') {
      // la chatière : il passe la porte (dedans, ou dehors), le volet bat (maison.js)
      const [x, z] = s.entrer ? CHATIERE_M.dedans : CHATIERE_M.dehors;
      this.dedans = s.entrer;
      this.etat = 'va'; this.tEtat = 0; this.cible = true; this.cx = x; this.cz = z; this.allure = V_PAS; this.hFin = null; this.hVoulu = null;
      this.tBloque = 0; this.sansMurs = true; this.viser(DEBOUT, 4);
    } else { this.faire(s.etat, s.duree, s.h); this.dePlan = true; }
  }
  aller(plan) { this.plan.length = 0; this.detours = 0; for (const s of plan) this.plan.push(s); this.suivant(); }
  // bloqué en chemin (une boîte du décor, un véhicule) : un détour d'un mètre et demi sur le côté libre, puis la suite
  contourner() {
    const fx = Math.sin(this.h), fz = Math.cos(this.h);
    for (const s of this.rnd() < 0.5 ? [1, -1] : [-1, 1]) for (const l of [1.4, 2.4]) {
      const x = this.x + fz * s * l - fx * 0.3, z = this.z - fx * s * l - fz * 0.3;
      if (!this.libre(x, z, 0.22)) continue;
      this.plan.unshift({ t: 'va', x: this.cx, z: this.cz, v: this.allure, h: this.hFin, murs: !this.sansMurs });
      this.cx = x; this.cz = z; this.hFin = null; this.tBloque = 0;
      return true;
    }
    return false;
  }
  faire(nom, duree, h = null) {
    this.etat = nom; this.tEtat = 0; this.duree = duree; this.cible = false; this.sansMurs = false; this.dePlan = false;
    if (h != null) this.hVoulu = h;
    this.versChien = false;
    this.viser(this.postureDe(nom), nom === 'feule' ? 9 : nom === 'etire' ? 2.4 : 2.6);
  }
  postureDe(nom) {
    switch (nom) {
      case 'dort': return this.sur && this.sur.nom === 'muret' && this.rnd() < 0.3 ? FLANC : this.rnd() < 0.75 ? ROND : FLANC;
      case 'pain': return PAIN;
      case 'guette': return this.sur ? PAIN : ASSIS;
      case 'assis': case 'toilette': case 'cadeau': case 'rate': case 'apres': return ASSIS;
      case 'etire': return ETIRE;
      case 'feule': return DOSROND;
      case 'toise': case 'gifle': return ASSIS;
      case 'contre': case 'contreChat': return ROND;
      default: return DEBOUT;
    }
  }
  // dans la cour, rien du décor (les véhicules ne comptent pas : il va à côté de leur roue)
  libreDecor(x, z, r) {
    if (this.dedans ? !pieceDe(x, z, r) : dansMaison(x, z, r)) return false;
    if (x < COUR.x0 || x > COUR.x1 || z < COUR.z0 || z > COUR.z1) return false;
    SONDE.set(x, 0, z);
    return !this.c.col.resoudre(SONDE, r);
  }
  // un point libre (ni mur, ni véhicule) à une distance de r0 à r1 d'ici
  pointLibre(r0, r1) {
    for (let n = 0; n < 12; n++) {
      const a = this.rnd() * TAU, r = r0 + this.rnd() * (r1 - r0), x = borne(this.x + Math.sin(a) * r, COUR.x0 + 0.5, COUR.x1 - 0.5), z = borne(this.z + Math.cos(a) * r, COUR.z0 + 0.5, COUR.z1 - 0.5);
      if (this.libre(x, z, 0.3)) { this.px = x; this.pz = z; return true; }
    }
    return false;
  }
  libre(x, z, r) {
    if (this.dedans ? !pieceDe(x, z, r) : dansMaison(x, z, r)) return false; // (dehors, jamais dans la maison ; dedans, dans une pièce)
    if (x < COUR.x0 || x > COUR.x1 || z < COUR.z0 || z > COUR.z1) return false;
    SONDE.set(x, 0, z);
    if (this.c.col.resoudre(SONDE, r)) return false;
    this.sx = x; this.sz = z; this.sOk = true;
    this.c.mobiles(this.sonderMobile || (this.sonderMobile = (k, X, Z, h, E) => {
      const c = Math.cos(h), s = Math.sin(h), dx = this.sx - X, dz = this.sz - Z, lx = dx * c - dz * s, lz = dx * s + dz * c;
      for (let i = 0; i < E.length; i++) { const R = E[i]; if (lx > R[0] - 0.6 && lx < R[1] + 0.6 && lz > R[2] - 0.6 && lz < R[3] + 0.6) this.sOk = false; }
    }));
    return this.sOk;
  }

  /* ------------------------------------------------------------ les perchoirs : y monter, en descendre */
  // le muret : un point du dessus (x), le pied du muret côté cour
  versMuret(M, x, suite, v = V_PAS) {
    const x1 = Math.min(M.x1, COUR.x1) - 0.4;
    x = borne(x, Math.max(M.x0, COUR.x0) + 0.4, x1);
    let xs = x;
    for (let n = 0; n < 8 && !this.libre(xs, COUR.z1 - 0.05, 0.18); n++) xs = borne(x + (n % 2 ? 1 : -1) * Math.ceil(n / 2) * 0.7, Math.max(M.x0, COUR.x0) + 0.4, x1);
    const hs = this.rnd() < 0.5 ? PI / 2 : -PI / 2;
    this.aller([{ t: 'va', x: xs, z: COUR.z1 - 0.05, v, h: 0 }, { t: 'saut', x: xs, y: M.y, z: M.z, sur: M }, ...suite(hs)]);
  }
  versChene(suite) {
    // le plus proche des huit lattes dont les abords sont libres
    let best = -1, bd = 1e9;
    for (let i = 0; i < 8; i++) {
      const a = (i + 0.5) / 8 * TAU, x = CHENE.x + Math.cos(a) * 4.95, z = CHENE.z + Math.sin(a) * 4.95;
      if (!this.libre(x, z, 0.25)) continue;
      const d = Math.hypot(x - this.x, z - this.z);
      if (d < bd) { bd = d; best = i; }
    }
    if (best < 0) return false;
    const a = (best + 0.5) / 8 * TAU, ca = Math.cos(a), sa = Math.sin(a), P = r => [CHENE.x + ca * r, CHENE.z + sa * r];
    const [x5, z5] = P(4.95), [x4, z4] = P(3.85), [x2, z2] = P(2.12), [x1, z1] = P(CHENE.r);
    const ht = Math.atan2(-sa, ca) + (this.rnd() < 0.5 ? 0 : PI); // (le long de la latte)
    this.aller([{ t: 'va', x: x5, z: z5, v: V_PAS }, { t: 'saut', x: x4, y: sol(x4, z4), z: z4, prepa: 0.2 }, { t: 'va', x: x2, z: z2, v: V_PAS, murs: false },
      { t: 'saut', x: x1, y: CHENE.y, z: z1, sur: CHENE }, ...suite(ht)]);
    this.angleChene = a;
    return true;
  }
  versBarriques(suite) {
    if (this.c.parvis.cache) return false;
    const z = borne(this.z, BARRIQUES.z0, BARRIQUES.z1), zs = Math.round((z + 45.93) / 0.74) * 0.74 - 45.93;
    if (!this.libre(BARRIQUES.sol, zs, 0.15)) return false;
    this.aller([{ t: 'va', x: BARRIQUES.sol, z: zs, v: V_PAS, h: PI / 2 }, { t: 'saut', x: BARRIQUES.x, y: BARRIQUES.y, z: zs, sur: BARRIQUES, prepa: 0.6 }, ...suite(this.rnd() < 0.5 ? 0 : PI)]);
    return true;
  }
  // en descendre (puis suite) : le pied du muret, l'intérieur du rond du chêne puis dehors, le côté du chantier
  descendre(apres = []) {
    const S = this.sur;
    if (!S) { this.aller(apres); return; }
    if (S.vehicule) { this.sauterDuCapot(false); return; }
    if (S.nom === 'muret') {
      const xa = Math.max(S.x0, COUR.x0) + 0.4, xb = Math.min(S.x1, COUR.x1) - 0.4, x = borne(this.x, xa, xb);
      let xs = x;
      for (let n = 0; n < 8 && !this.libre(xs, COUR.z1 - 0.05, 0.18); n++) xs = borne(x + (n % 2 ? 1 : -1) * Math.ceil(n / 2) * 0.7, xa, xb);
      const plan = [];
      if (Math.abs(xs - this.x) > 0.05) plan.push({ t: 'va', x: xs, z: S.z, v: V_PAS });
      plan.push({ t: 'saut', x: xs, y: sol(xs, COUR.z1 - 0.05), z: COUR.z1 - 0.05 });
      this.aller([...plan, ...apres]);
    } else if (S.nom === 'banc') {
      const a = this.angleChene ?? 0, ca = Math.cos(a), sa = Math.sin(a), P = r => [CHENE.x + ca * r, CHENE.z + sa * r];
      const [x2, z2] = P(2.2), [x4, z4] = P(3.85), [x5, z5] = P(4.95);
      this.aller([{ t: 'saut', x: x2, y: sol(x2, z2), z: z2, prepa: 0.25 }, { t: 'va', x: x4, z: z4, v: V_PAS, murs: false }, { t: 'saut', x: x5, y: sol(x5, z5), z: z5, prepa: 0.2 }, ...apres]);
    } else if (S.nom === 'barriques') {
      this.aller([{ t: 'saut', x: BARRIQUES.sol, y: sol(BARRIQUES.sol, this.z), z: this.z, prepa: 0.3 }, ...apres]);
    } else if (S === TOIT) {
      this.aller([{ t: 'va', x: BORD_TOIT.x, z: BORD_TOIT.z, v: V_PAS, h: -PI / 2 }, ...this.descenteToit(3), ...apres]);
    } else if (S.nom === 'palox') {
      this.aller([...this.descenteToit(PALOX.indexOf(S)), ...apres]);
    } else if (S.sol) {
      // (dans la maison : le lit, le fauteuil, le canapé, l'appui de la fenêtre)
      this.aller([{ t: 'saut', x: S.sol[0], y: this.solIci(S.sol[0], S.sol[1]), z: S.sol[1], prepa: 0.2 }, ...apres]);
    } else {
      const [x, z] = this.capotSol || [this.x + 0.8, this.z];
      this.aller([{ t: 'saut', x, y: sol(x, z), z, prepa: 0.15 }, ...apres]);
    }
  }
  // le toit du hangar : de la cour, l'allée jusqu'au pied des palox du pignon ouest ; trois bonds de palox en palox (1,5 m
  // chacun), un dernier sur le toit, par-dessus son bord ; il monte au faîtage, s'y assoit et regarde la cour, puis va se
  // chauffer au soleil sur le pan sud. Il en redescend par le même chemin (descendre)
  versToit() {
    this.tToit = 300 + this.rnd() * 300;
    const plan = [];
    // (au trot : il sait où il va)
    for (const [x, z] of ALLEE_PAS) if (z < this.z - 0.5 || plan.length) plan.push({ t: 'va', x, z, v: V_TROT });
    plan.push({ t: 'va', x: PIED_PALOX.x, z: PIED_PALOX.z, v: V_PAS, h: PI }, { t: 'faire', etat: 'guette', duree: 1 + this.rnd(), h: PI });
    for (const P of PALOX) plan.push({ t: 'saut', x: P.x, y: P.y, z: P.z, sur: P, prepa: 0.45 });
    plan.push({ t: 'faire', etat: 'assis', duree: 1.5 + this.rnd() * 2, h: PI / 2 });
    plan.push({ t: 'saut', x: BORD_TOIT.x, y: TOIT.surface(BORD_TOIT.x, BORD_TOIT.z), z: BORD_TOIT.z, sur: TOIT, prepa: 0.4, haut: 0.45 });
    const xr = -74 + this.rnd() * 9, hr = Math.atan2(-95 - xr, -52 + 87); // (assis sur le faîtage, tourné vers la cour)
    plan.push({ t: 'va', x: -74.2, z: -87.1, v: V_PAS }, { t: 'va', x: xr, z: -87.0, v: V_PAS, h: hr }, { t: 'faire', etat: this.rnd() < 0.5 ? 'guette' : 'assis', duree: 12 + this.rnd() * 18, h: hr });
    plan.push({ t: 'va', x: -74 + this.rnd() * 11, z: -83.4 + this.rnd() * 1.5, v: V_PAS }, { t: 'faire', etat: this.rnd() < 0.55 ? 'dort' : 'pain', duree: 30 + this.rnd() * 60 });
    this.aller(plan);
  }
  // de la colonne de palox depuis (3 : le bord du toit), de palox en palox jusqu'au sol, puis l'allée jusqu'à la cour
  descenteToit(depuis) {
    const p = [];
    for (let i = depuis - 1; i >= 0; i--) p.push({ t: 'saut', x: PALOX[i].x, y: PALOX[i].y, z: PALOX[i].z, sur: PALOX[i], prepa: 0.35, haut: i === 2 ? 0.45 : 0 });
    p.push({ t: 'saut', x: PIED_PALOX.x, y: sol(PIED_PALOX.x, PIED_PALOX.z), z: PIED_PALOX.z, prepa: 0.3 });
    for (let i = ALLEE_PAS.length - 1; i >= 0; i--) p.push({ t: 'va', x: ALLEE_PAS[i][0], z: ALLEE_PAS[i][1], v: V_PAS });
    return p;
  }
  // au sol, il reste chez lui : la cour, et l'allée du hangar (le chemin du toit) ; ramené au bord du plus proche s'il en sort
  borner() {
    const x = this.x, z = this.z;
    if (this.dedans) { const M = MAISON; this.x = borne(x, M.x0 + 0.12, M.x1 - 0.12); this.z = borne(z, M.z0 + 0.12, M.z1 - 0.12); return; }
    if ((x >= COUR.x0 && x <= COUR.x1 && z >= COUR.z0 && z <= COUR.z1) || (x >= ALLEE.x0 && x <= ALLEE.x1 && z >= ALLEE.z0 && z <= ALLEE.z1)) return;
    const ax = borne(x, COUR.x0, COUR.x1), az = borne(z, COUR.z0, COUR.z1), bx = borne(x, ALLEE.x0, ALLEE.x1), bz = borne(z, ALLEE.z0, ALLEE.z1);
    if ((ax - x) ** 2 + (az - z) ** 2 <= (bx - x) ** 2 + (bz - z) ** 2) { this.x = ax; this.z = az; } else { this.x = bx; this.z = bz; }
  }
  // le capot : depuis le sol à côté de la roue avant (le tracteur : sur le garde-boue d'abord), du côté où il est
  versCapot(V) {
    const G = V.gr, tr = V.genre === 'tracteur';
    G.updateMatrixWorld();
    INV.copy(G.matrixWorld).invert();
    vA.set(this.x, 0, this.z).applyMatrix4(INV);
    const s = vA.x >= 0 ? 1 : -1, K = this.capot;
    K.k = V.k; K.groupe = G; K.genre = V.genre;
    const loc = (x, y, z) => { vB.set(x, y, z).applyMatrix4(G.matrixWorld); return [vB.x, vB.y, vB.z]; };
    const [sx, , sz] = loc(s * (tr ? 1.45 : 1.3), 0, tr ? 1.62 : 1.85);
    if (!this.libreDecor(sx, sz, 0.1)) return false;
    this.capotSol = [sx, sz];
    const plan = [{ t: 'va', x: sx, z: sz, v: V_TROT }];
    if (tr) { const [wx, wy, wz] = loc(s * 0.95, 1.4, 1.55); plan.push({ t: 'saut', x: wx, y: wy, z: wz, sur: { nom: 'garde-boue', y: wy, x: wx, z: wz }, prepa: 0.5 }); }
    const [hx, hy, hz] = tr ? loc(0, 2.125, 1.0) : loc(s * 0.3, 1.055, 1.86);
    K.x = tr ? 0 : s * 0.3; K.y = tr ? 2.125 : 1.055; K.z = tr ? 1.0 : 1.86; K.h = tr ? (this.rnd() < 0.5 ? 0 : PI) : s * PI / 2; K.pente = tr ? 0 : 0.3;
    plan.push({ t: 'saut', x: hx, y: hy, z: hz, sur: { nom: 'capot', vehicule: true, y: hy }, prepa: 0.55 }, { t: 'faire', etat: 'dort', duree: 120 + this.rnd() * 120 });
    this.aller(plan);
    this.versCapotK = V.k;
    return true;
  }
  // on remonte dans le véhicule (occupe), ou il repart : il saute à côté, en râlant, et s'éloigne un peu
  sauterDuCapot(occupe) {
    const K = this.capot, G = K.groupe, s = K.x >= 0 ? 1 : -1;
    this.x = this.g.position.x; this.z = this.g.position.z; this.y = this.g.position.y;
    vA.set(s * 1.7, 0, K.z + 0.2).applyMatrix4(G.matrixWorld);
    this.h = Math.atan2(vA.x - this.x, vA.z - this.z); this.poser(DEBOUT);
    this.sur = { nom: 'capot', y: this.y };
    this.plan.length = 0;
    this.sauter(vA.x, sol(vA.x, vA.z), vA.z, null, 0.12);
    this.plan.push({ t: 'faire', etat: 'rate', duree: 4 + this.rnd() * 3 });
    this.son('mraou', 1); this.c.hud.bulle(this.etq, this.txt.bulles.mraou, 1.4);
    if (occupe) this.c.dire(this.txt.capot[Math.floor(this.rnd() * this.txt.capot.length)]);
    this.capot.k = -1;
  }
  // le véhicule déplacé d'un coup (un essai) : il est remis au sol, là où il était
  tomberDuCapot() {
    this.x = this.g.position.x; this.z = this.g.position.z; this.sur = null; this.y = sol(this.x, this.z); this.capot.k = -1;
    this.poser(DEBOUT); this.replacerPieds(); this.plan.length = 0; this.faire('debout', 2);
  }

  /* ------------------------------------------------------------ ce qu'il fait ensuite, au hasard (son propre tirage) */
  choisir() {
    // (une pause d'un trajet finie : la suite du trajet ; le toit a des pauses en chemin)
    if (this.dePlan && this.plan.length) { this.suivant(); return; }
    const r = this.rnd(), m = this.m24, nuit = m >= 1140 || m < 420, midi = m >= 690 && m < 900, joueur = this.aPied && this.dJ < 8;
    if (this.dedans) { this.choisirDedans(r, nuit, joueur); return; }
    this.versChien = false; this.versCapotK = -1;
    this.capotVu = null; this.c.capots(this.voirCapot);
    const S = this.sur;
    // les portes ouvertes (mission 4) : sur le muret de l'ouest, loin du portail et des visiteurs
    if (this.fete) {
      if (S && S.nom === 'muret' && this.x < -104) { this.faire(this.rnd() < 0.6 ? 'dort' : 'pain', 30 + this.rnd() * 40); return; }
      if (S) { this.descendre(); return; }
      this.versMuret(MURETS[0], -112 + this.rnd() * 6, h => [{ t: 'faire', etat: 'dort', duree: 40, h }], V_TROT);
      return;
    }
    // sur un perchoir : y rester (le jour, surtout vers midi), ou en descendre
    if (S && !S.vehicule) {
      const reste = nuit ? 0.35 : midi ? 0.75 : 0.55;
      if (r < reste) {
        const k = this.rnd();
        if (S === TOIT && k < 0.35) { const x = -75 + this.rnd() * 14, z = -84.5 + (this.rnd() - 0.5) * 5; this.aller([{ t: 'va', x, z, v: V_PAS }, { t: 'faire', etat: k < 0.15 ? 'guette' : 'pain', duree: 10 + this.rnd() * 25 }]); return; }
        if (S.nom === 'muret' && k < 0.25) { const x = borne(this.x + (this.rnd() - 0.5) * 12, S.x0 + 0.3, S.x1 - 0.3); this.aller([{ t: 'va', x, z: S.z, v: V_PAS }, { t: 'faire', etat: this.rnd() < 0.5 ? 'guette' : 'assis', duree: 8 + this.rnd() * 12, h: 0 }]); }
        else this.faire(k < 0.55 ? 'dort' : k < 0.75 ? 'pain' : k < 0.88 ? 'toilette' : 'guette', k < 0.55 ? 25 + this.rnd() * 50 : 7 + this.rnd() * 10);
        return;
      }
      this.descendre(); return;
    }
    if (S && S.vehicule) { this.faire('dort', 60); return; }
    // le capot tiède d'un véhicule qu'on vient de garer
    if (this.capotVu && r < 0.7 && this.versCapot(this.capotVu)) return;
    // le joueur, à pied, tout près : il vient se frotter, ou le suit
    if (joueur && this.calin > 0.5 && r < 0.55) { this.calin = 0; if (this.rnd() < 0.65) this.frotter(); else this.suivre(); return; }
    // le chien endort sur sa couverture : il va se rouler en boule contre lui
    const ch = this.c.chien;
    if (!nuit && ch && ch.dehors && ch.etat === 'couche' && ch.dort && Math.hypot(ch.x - COUVERTURE.x, ch.z - COUVERTURE.z) < 0.5 && r < 0.25) { this.contreChien(); return; }
    // de temps en temps, le jour : le toit du hangar (Teddy, 12/12/2026 : « peut aussi se balader sur les toits de temps en
    // temps »), par les palox de son pignon
    if (!nuit && this.tToit <= 0 && this.rnd() < 0.2) { this.versToit(); return; }
    // les moineaux, le jour
    if (!nuit && r < 0.35 && this.chasser()) return;
    const k = this.rnd();
    if (k < (midi ? 0.5 : 0.34)) {
      // un perchoir
      const p = this.rnd(), suite = h => [{ t: 'faire', etat: this.rnd() < 0.6 ? 'dort' : 'pain', duree: 30 + this.rnd() * 60, h }];
      if (p < 0.5) { const M = this.x > -90 ? MURETS[1] : MURETS[0]; this.versMuret(M, this.x + (this.rnd() - 0.5) * 8, suite); return; }
      if (p < 0.78 && this.versChene(suite)) return;
      if (this.versBarriques(suite)) return;
      this.versMuret(MURETS[0], this.x, suite); return;
    }
    if (k < 0.6) {
      // une balade, puis il s'assoit, fait sa toilette, ou s'étire
      if (this.pointLibre(3, 14)) { const q = this.rnd(); this.aller([{ t: 'va', x: this.px, z: this.pz, v: this.rnd() < 0.2 ? V_TROT : V_PAS }, { t: 'faire', etat: q < 0.4 ? 'assis' : q < 0.75 ? 'toilette' : 'etire', duree: q < 0.75 ? 6 + this.rnd() * 8 : 2.6 }]); return; }
    }
    if (k < 0.75) { this.faire('toilette', 7 + this.rnd() * 7); return; }
    // la maison : il y rentre (la nuit, une fois sur deux ; le jour, de temps en temps), par sa chatière
    if (this.rnd() < (nuit ? 0.5 : 0.08) && this.entrerMaison()) return;
    if (k < 0.88 || nuit) {
      // la nuit, la couverture du chien (rentré) ; le jour, le pas de la porte de la maison
      const [x, z, h] = nuit ? [COUVERTURE.x, COUVERTURE.z, COUVERTURE.h] : [CADEAU.x - 0.4, CADEAU.z - 0.6, 0];
      this.aller([{ t: 'va', x, z, v: V_PAS, h }, { t: 'faire', etat: nuit ? 'dort' : 'pain', duree: 25 + this.rnd() * 40 }]); return;
    }
    this.faire('etire', 2.6);
  }
  /* ------------------------------------------------------------ la maison du domaine (maison.js)
     Il y entre et en sort par la chatière de la porte, va de pièce en pièce par les portes, dort sur le piano, le fauteuil,
     le canapé ou son coussin au coin du feu, mange à ses gamelles, regarde la cour sur l'appui de la fenêtre du séjour,
     vient se frotter, suit le joueur ; le jour, il ressort au bout d'un moment. Dedans, il n'en sort que par la chatière. */
  solIci(x, z) { return this.dedans ? SOL_MAISON : sol(x, z); }
  // le chemin d'ici à (x, z) dans la maison : de porte en porte (les pièces en largeur d'abord), puis le point
  cheminDedans(x, z, v = V_PAS) {
    const de = pieceDe(this.x, this.z) || pieceDe(this.x, this.z, -0.35), a = pieceDe(x, z) || pieceDe(x, z, -0.35), etapes = [];
    if (de && a && de !== a) {
      const prec = { [de]: null }, file = [de];
      while (file.length && !(a in prec)) { const p = file.shift(); for (const P of PORTES_M) for (const [u, w] of [[P.a, P.b], [P.b, P.a]]) if (u === p && !(w in prec)) { prec[w] = [p, P]; file.push(w); } }
      const suite = [];
      for (let p = a; prec[p]; p = prec[p][0]) { const [u, P] = prec[p], [d0, d1] = P.a === u ? [P.pa, P.pb] : [P.pb, P.pa]; suite.unshift(d0, d1); }
      for (const [px, pz] of suite) etapes.push({ t: 'va', x: px, z: pz, v });
    }
    etapes.push({ t: 'va', x, z, v });
    return etapes;
  }
  // entrer : jusqu'à la chatière (dehors), la passer ; ensuite, un coin de la maison
  entrerMaison() {
    const [x, z] = CHATIERE_M.dehors;
    if (Math.hypot(this.x - x, this.z - z) > 40 || this.sur) return false;
    this.aller([{ t: 'va', x, z, v: V_PAS, h: PI }, { t: 'chatiere', entrer: true }, { t: 'faire', etat: 'assis', duree: 1.5 + this.rnd() * 2 }]);
    return true;
  }
  // sortir : jusqu'à la chatière (dedans), la passer ; dehors, il s'assoit sur le pas de la porte
  sortirMaison(apres = []) {
    const [x, z] = CHATIERE_M.dedans;
    this.aller([...this.cheminDedans(x, z), { t: 'va', x, z: z + 0.05, v: V_PAS, h: 0 }, { t: 'chatiere', entrer: false }, ...(apres.length ? apres : [{ t: 'faire', etat: 'toilette', duree: 4 + this.rnd() * 4 }])]);
  }
  // un coin de la maison (COINS_CHAT) : y aller, y sauter si c'est un perchoir, y faire (etat) un moment
  versCoin(nom, etat, duree) {
    const K = COINS_CHAT.find(k => k.nom === nom);
    if (!K) return false;
    if (K.perche) this.aller([...this.cheminDedans(K.pied[0], K.pied[1]), { t: 'saut', x: K.x, y: K.y, z: K.z, sur: K, prepa: 0.3 }, { t: 'faire', etat, duree, h: K.h }]);
    else this.aller([...this.cheminDedans(K.x, K.z), { t: 'faire', etat, duree, h: K.h }]);
    return true;
  }
  choisirDedans(r, nuit, joueur) {
    const S = this.sur;
    if (S && !S.vehicule) {
      if (r < (nuit ? 0.75 : 0.5)) { const k = this.rnd(); this.faire(k < 0.6 ? 'dort' : k < 0.8 ? 'pain' : 'toilette', k < 0.6 ? 40 + this.rnd() * 80 : 8 + this.rnd() * 10); return; }
      this.descendre(); return;
    }
    if (joueur && this.calin > 0.5 && r < 0.45) { this.calin = 0; if (this.rnd() < 0.6) this.frotter(); else this.suivre(); return; }
    const k = this.rnd();
    if (nuit) {
      if (k < 0.45) { this.versCoin(this.rnd() < 0.5 ? 'piano' : 'coussin', 'dort', 90 + this.rnd() * 120); return; }
      if (k < 0.65) { this.versCoin('fauteuil', 'dort', 60 + this.rnd() * 90); return; }
      if (k < 0.75) { this.versCoin('gamelles', 'assis', 6 + this.rnd() * 5); return; }
      if (k < 0.85) { this.sortirMaison(); return; }
      this.faire('toilette', 6 + this.rnd() * 6); return;
    }
    if (k < 0.22) { this.sortirMaison(); return; }
    if (k < 0.4) { this.versCoin('fenetre', this.rnd() < 0.5 ? 'guette' : 'pain', 15 + this.rnd() * 25); return; }
    if (k < 0.52) { this.versCoin('gamelles', 'assis', 6 + this.rnd() * 5); return; }
    if (k < 0.75) { const c = ['fauteuil', 'canape', 'coussin', 'piano', 'tapis'][Math.floor(this.rnd() * 5)]; this.versCoin(c, 'dort', 30 + this.rnd() * 60); return; }
    if (k < 0.87) { const c = COINS_CHAT[Math.floor(this.rnd() * COINS_CHAT.length)]; const x = c.pied ? c.pied[0] : c.x, z = c.pied ? c.pied[1] : c.z; this.aller([...this.cheminDedans(x, z), { t: 'faire', etat: this.rnd() < 0.5 ? 'assis' : 'etire', duree: 3 + this.rnd() * 4 }]); return; }
    this.faire('toilette', 6 + this.rnd() * 6);
  }
  // on passe la porte de la maison (main.js, maison.js : passer) : dans les bras, il passe avec nous ; tout près, il suit
  // par sa chatière
  suivreMaison(entrer, p) {
    if (this.etat === 'porte') { this.dedans = entrer; return; }
    if (this.dedans === entrer || this.sur || this.etat === 'saut' || Math.hypot(this.x - p.x, this.z - p.z) > 4.5) return;
    if (entrer) { if (this.etat === 'suit' || this.rnd() < 0.6) this.entrerMaison(); }
    else if (this.etat === 'suit' || this.rnd() < 0.4) this.sortirMaison();
  }
  // la nuit au lit (main.js : dormir) : il a dormi dans le fauteuil, sauf le matin où il attend devant la porte avec sa souris
  nuitMaison(minutes) {
    const m = ((minutes % 1440) + 1440) % 1440, jour = Math.floor(minutes / 1440);
    if (this.etat === 'porte' || (m >= 410 && m < 600 && hache(jour, 17) < 0.5 && this.jourCadeau !== jour)) return; // (heures : le cadeau)
    const K = COINS_CHAT.find(k => k.nom === 'fauteuil'); // (le lit est à l'étage, où il ne monte pas : il a dormi dans le fauteuil du séjour)
    this.minPrec = minutes; this.m24 = m; this.dedans = true;
    this.plan.length = 0; this.cible = false; this.v = 0; this.sansMurs = false;
    this.sur = K; this.x = K.x; this.z = K.z; this.y = K.y; this.h = K.h;
    this.etat = 'dort'; this.tEtat = 0; this.duree = 30 + this.rnd() * 40; this.poser(ROND); this.replacerPieds();
  }
  frotter() { this.etat = 'frotte'; this.tEtat = 0; this.duree = 7 + this.rnd() * 6; this.cible = false; this.angF = NaN; this.sensF = this.rnd() < 0.5 ? 1 : -1; this.tourF = 0; this.cote = 0; this.viser(DEBOUT, 4); }
  suivre() { this.etat = 'suit'; this.tEtat = 0; this.duree = 15 + this.rnd() * 20; this.cible = false; this.arretJ = 0; this.viser(DEBOUT, 4); }
  contreChien() {
    const ch = this.c.chien, c = Math.cos(ch.h), s = Math.sin(ch.h), x = ch.x + c * 0.36 - s * 0.05, z = ch.z - s * 0.36 - c * 0.05;
    this.aller([{ t: 'va', x, z, v: V_PAS, h: ch.h + PI }, { t: 'faire', etat: 'contre', duree: 300 }]);
    this.versChien = true;
  }
  // les moineaux : le plus proche, posé au sol ; il s'approche, se tapit, rampe, frétille, bondit
  chasser() {
    const P = this.c.parvis;
    if (!P || P.cache || !P.vols) return false;
    let b = null, bd = 22;
    for (const o of P.vols) if (o.etat === 'sol') { const d = Math.hypot(o.x - this.x, o.z - this.z); if (d < bd) { bd = d; b = o; } }
    if (!b) return false;
    this.proie = b;
    const dx = this.x - b.x, dz = this.z - b.z, d = Math.hypot(dx, dz) || 1, x = b.x + dx / d * 3, z = b.z + dz / d * 3;
    if (!this.libre(x, z, 0.2)) return false;
    this.aller([{ t: 'va', x, z, v: V_PAS }, { t: 'faire', etat: 'affut', duree: 30 }]);
    return true;
  }
  // il part en courant du côté où il est, hors du couloir du véhicule (comme le chien) ; un perchoir tout près : il y bondit
  fuir() {
    const deja = this.etat === 'fuit';
    this.etat = 'fuit'; this.tEtat = 0; this.calme = 0; this.cible = true; this.allure = V_GALOP; this.hFin = null; this.hVoulu = null; this.sansMurs = false; this.plan.length = 0;
    this.viser(DEBOUT, 16);
    this.refuge();
    if (!deja) { this.peur = 1; if (this.rnd() < 0.5) { this.son('mraou', this.kSon()); this.c.hud.bulle(this.etq, this.txt.bulles.mraou, 1.2); } }
  }
  refuge() {
    const L = this.ml, c = Math.cos(L.h), s = Math.sin(L.h), cote = L.lx >= (L.X0 + L.X1) / 2 ? 1 : -1, M = 2;
    for (let n = 0; n < 2; n++) {
      const sg = n ? -cote : cote, d = Math.max(1.4, sg > 0 ? L.X1 + M - L.lx : L.lx - (L.X0 - M));
      const ux = sg * c - 0.25 * Math.sign(L.v) * s, uz = -sg * s - 0.25 * Math.sign(L.v) * c, ul = Math.hypot(ux, uz);
      const x = borne(this.x + ux / ul * d, COUR.x0 + 0.3, COUR.x1 - 0.3), z = borne(this.z + uz / ul * d, COUR.z0 + 0.3, COUR.z1 - 0.3);
      const lx = (x - L.x) * c - (z - L.z) * s;
      if ((sg > 0 ? lx < L.X1 + 1.2 : lx > L.X0 - 1.2) && n === 0) continue;
      let ok = true;
      for (let f = 0.35; f <= 1.01 && ok; f += 0.325) { SONDE.set(mix(this.x, x, f), 0, mix(this.z, z, f)); if (this.c.col.resoudre(SONDE, 0.15)) ok = false; }
      if (!ok && n === 0) continue;
      this.cx = x; this.cz = z; return;
    }
    const sv = Math.sign(L.v) || 1;
    this.cx = borne(this.x + s * sv * 8 + c * cote * 2, COUR.x0 + 0.3, COUR.x1 - 0.3); this.cz = borne(this.z + c * sv * 8 - s * cote * 2, COUR.z0 + 0.3, COUR.z1 - 0.3);
  }
  son(nom, k) { if (k > 0.02) this.c.son.chat(nom, k, this.ton); }
  kSon() { const p = this.c.camera.position; return borne(1 - Math.hypot(p.x - this.x, p.z - this.z) / 30, 0, 1); }
  miauler(nom = 'miaou') { const k = this.kSon(); this.son(nom, k); if (k > 0.2) this.c.hud.bulle(this.etq, this.txt.bulles[nom] || this.txt.bulles.miaou, 1.3); this.miaule = 0.5; }

  // le chien vient trop près : Mildiou fait le dos rond, feule, puis file sur un perchoir
  devantChien(ch) {
    this.faire('feule', 1.6); this.hVoulu = Math.atan2(ch.x - this.x, ch.z - this.z) + 1.1;
    this.son('feule', this.kSon()); this.c.hud.bulle(this.etq, this.txt.bulles.feule, 1.4);
  }

  /* ------------------------------------------------------------ à deux (les scènes : Chatte, qui les mène)
     toise : assis face à face, sans bouger ; nez : debout, nez à nez ; poursuit : il court derrière l'autre */
  versLautre() { const a = this.autre; return Math.atan2(a.x - this.x, a.z - this.z); }
  dLautre() { const a = this.autre; return a ? Math.hypot(a.x - this.x, a.z - this.z) : 99; }
  // il part en courant, l'autre derrière : deux ou trois points libres de la cour, puis il s'arrête net
  detaler(n = 2) {
    const a = this.autre, plan = [], x0 = this.x, z0 = this.z;
    let ax = a.x, az = a.z;
    for (let i = 0; i < n; i++) {
      let bx = 0, bz = 0, best = -1e9;
      for (let k = 0; k < 5; k++) if (this.pointLibre(3.5, 7)) {
        let ok = true;
        for (let f = 0.15; f < 1 && ok; f += 0.12) { SONDE.set(mix(this.x, this.px, f), 0, mix(this.z, this.pz, f)); if (this.c.col.resoudre(SONDE, 0.2)) ok = false; }
        const q = Math.hypot(this.px - ax, this.pz - az) + (ok ? 0 : -20);
        if (q > best) { best = q; bx = this.px; bz = this.pz; }
      }
      if (best < -5) break;
      plan.push({ t: 'va', x: bx, z: bz, v: 3.1 }); ax = this.x; az = this.z; this.x = bx; this.z = bz;
    }
    this.x = x0; this.z = z0;
    if (!plan.length) return false;
    this.aller([...plan, { t: 'faire', etat: this.rnd() < 0.5 ? 'assis' : 'rate', duree: 5 + this.rnd() * 4 }]);
    a.plan.length = 0; a.faire('poursuit', 14); a.tFile = 0.35;
    return true;
  }

  comportement(dt, c) {
    this.tEtat += dt; this.tSalut -= dt; this.tFeule -= dt; this.tMiaou -= dt;
    const e = c.ego;
    this.aPied = c.aPied;
    this.dJ = c.aPied ? Math.hypot(e.x - this.x, e.z - this.z) : 99;
    this.qJ = e;
    if (dt > 0 && Math.abs(e.x - this.ejx) + Math.abs(e.z - this.ejz) < 2) { const k = kl(dt, 3); this.jvx += ((e.x - this.ejx) / dt - this.jvx) * k; this.jvz += ((e.z - this.ejz) / dt - this.jvz) * k; }
    this.ejx = e.x; this.ejz = e.z;
    this.calin = Math.min(1, this.calin + dt / 90);
    // le joueur arrive (à pied) : réveillé, il vient le saluer, la queue en l'air
    if (this.dJ < 6 && this.vuJoueur > 15 && !this.sur && this.tSalut <= 0 && (this.etat === 'assis' || this.etat === 'debout' || this.etat === 'toilette' || this.etat === 'pain') && this.rnd() < 0.5) {
      this.tSalut = 60; this.etat = 'salue'; this.tEtat = 0; this.cible = false; this.plan.length = 0;
    }
    this.vuJoueur = this.dJ < 8 ? 0 : this.vuJoueur + dt;
    // un véhicule roule vers lui (au sol) : il fuit
    if (this.menace && this.etat !== 'porte') {
      if (this.etat !== 'fuit') this.fuir();
      else { const L = this.ml, c2 = Math.cos(L.h), s2 = Math.sin(L.h), lx = (this.cx - L.x) * c2 - (this.cz - L.z) * s2; if (lx > L.X0 - 1 && lx < L.X1 + 1) this.refuge(); this.cible = true; }
      this.calme = 0;
    }
    // le chien vient trop près (au sol, pas contre lui) : le dos rond, il feule, puis il file sur un perchoir
    const ch = this.c.chien;
    if (ch && ch.g.visible && ch.dehors && !this.sur && this.tFeule <= 0 && Math.hypot(ch.x - this.x, ch.z - this.z) < 1.5 && ch.etat !== 'couche' && ch.etat !== 'caresse'
      && this.etat !== 'contre' && this.etat !== 'contreChat' && !this.versChien && this.etat !== 'saut' && this.etat !== 'porte' && this.etat !== 'fuit' && this.etat !== 'feule') {
      this.tFeule = 25; this.plan.length = 0; this.devantChien(ch);
    }
    // sur des barriques rangées (les portes ouvertes) : il en descend
    if (this.sur === BARRIQUES && this.c.parvis.cache && this.etat !== 'saut') this.descendre();
    switch (this.etat) {
      case 'va':
        if (!this.cible) { if (this.hFin != null && Math.abs(angle(this.h - this.hFin)) > 0.25) break; this.suivant(); }
        else if (this.tBloque > 1.0 && !this.sur && this.detours < 4 && this.contourner()) this.detours++;
        else if (this.tBloque > 1.5) { this.plan.length = 0; this.sur ? this.descendre() : this.faire('assis', 2); }
        break;
      case 'saut': break;
      case 'dort':
        // il dort ; quelqu'un vient tout près : il ouvre un œil, puis se rendort
        if (this.tEtat > this.duree) { if (this.post === ROND || this.post === FLANC) this.faire('etire', 2.6); else this.choisir(); }
        break;
      case 'etire':
        if (this.tEtat > 2.0) this.viser(DEBOUT, 3);
        if (this.tEtat > this.duree) this.choisir();
        break;
      case 'contre': {
        // contre le chien endormi ; il se réveille : le chat s'étire et s'en va
        if (!ch || ch.etat !== 'couche' || !ch.dehors) this.faire('etire', 2.6);
        break;
      }
      case 'affut': {
        // il rampe vers l'oiseau, tout bas ; à un mètre, le derrière frétille, puis il bondit
        const b = this.proie;
        if (!b || b.etat === 'vol' || b.etat === 'perche') { this.proie = null; this.faire('assis', 3); break; }
        this.viser(AFFUT, 4);
        const dx = b.x - this.x, dz = b.z - this.z, d = Math.hypot(dx, dz);
        if (d > 1.15) { this.cible = true; this.cx = b.x; this.cz = b.z; this.allure = 0.2; }
        else { this.cible = false; this.hVoulu = Math.atan2(dx, dz); this.etat = 'fremit'; this.tEtat = 0; this.duree = 0.6 + this.rnd() * 0.5; }
        if (this.tEtat > 25) this.faire('assis', 3);
        break;
      }
      case 'fremit':
        if (this.tEtat > this.duree) {
          const b = this.proie, x = b ? b.x : this.x + Math.sin(this.h), z = b ? b.z : this.z + Math.cos(this.h);
          this.plan.length = 0; this.sauter(x + Math.sin(this.h) * 0.15, sol(x, z), z + Math.cos(this.h) * 0.15, null, 0.02);
          this.plan.push({ t: 'faire', etat: 'rate', duree: 5 + this.rnd() * 3 });
          this.proie = null;
        }
        break;
      case 'feule':
        // tourné de côté vers le chien, le dos rond ; puis un perchoir, ou il file
        if (ch && !this.versLautreFeule) this.hVoulu = Math.atan2(ch.x - this.x, ch.z - this.z) + 1.2;
        if (this.tEtat > this.duree) {
          const suite = h => [{ t: 'faire', etat: 'guette', duree: 10 + this.rnd() * 10, h }];
          if (this.apresFeule(suite)) break;
          if (this.rnd() < 0.5 ? !this.versChene(suite) && !this.versBarriques(suite) : !this.versBarriques(suite) && !this.versChene(suite)) this.versMuret(this.x > -90 ? MURETS[1] : MURETS[0], this.x, suite);
          if (this.etat === 'va') this.allure = V_GALOP;
        }
        break;
      case 'salue': {
        // il vient devant le joueur en trottinant, la queue en l'air, miaule ; puis se frotte
        const vx = e.x - this.x, vz = e.z - this.z, d = Math.hypot(vx, vz);
        if (this.tEtat < 0.1 && d < 7) this.miauler(this.rnd() < 0.5 ? 'mrrp' : 'miaou');
        if (d > 0.55 && this.tEtat < 6) { this.cible = true; this.cx = e.x - vx / d * 0.42; this.cz = e.z - vz / d * 0.42; this.allure = d > 3 ? V_TROT : V_PAS; this.viser(DEBOUT, 4); }
        else this.frotter();
        if (this.dJ > 12) this.choisir();
        break;
      }
      case 'frotte': {
        // en huit autour des jambes du joueur, le flanc contre lui ; il s'en va s'il part
        if (!c.aPied || this.dJ > 1.6 || this.tEtat > this.duree) { if (c.aPied && this.dJ < 6 && this.rnd() < 0.5) this.suivre(); else this.faire('assis', 3 + this.rnd() * 3); break; }
        const jv = Math.hypot(this.jvx, this.jvz);
        if (jv > 0.6) { this.suivre(); break; }
        if (Number.isNaN(this.angF)) this.angF = Math.atan2(this.x - e.x, this.z - e.z);
        const w = 1.05 * this.sensF;
        this.angF += w * dt; this.tourF += Math.abs(w) * dt;
        if (this.tourF > TAU * 0.9) { this.tourF = 0; this.sensF = -this.sensF; }
        const R = 0.28, a2 = this.angF + 0.5 * this.sensF;
        this.cible = true; this.cx = e.x + Math.sin(a2) * R; this.cz = e.z + Math.cos(a2) * R; this.allure = 0.42;
        this.cote += (-this.sensF - this.cote) * kl(dt, 3);
        break;
      }
      case 'suit': {
        // il suit le joueur, un peu derrière ; s'il s'arrête, il vient se frotter
        if (!c.aPied || this.dJ > 20 || this.tEtat > this.duree) { this.faire('assis', 3); break; }
        const d = this.dJ, vx = e.x - this.x, vz = e.z - this.z, jv = Math.hypot(this.jvx, this.jvz);
        let px = e.x - vx / (d || 1) * 0.9, pz = e.z - vz / (d || 1) * 0.9;
        if (jv > 0.5) { const fx = this.jvx / jv, fz = this.jvz / jv; px = e.x - fx * 0.9 + fz * 0.35; pz = e.z - fz * 0.9 - fx * 0.35; }
        const dp = Math.hypot(px - this.x, pz - this.z);
        if (dp > 0.35 && (jv > 0.5 || d > 1.4)) { this.cible = true; this.cx = px; this.cz = pz; this.allure = dp > 4 ? V_GALOP * 0.6 : dp > 1.5 ? V_TROT * 1.3 : Math.max(V_PAS, jv * 1.05); this.arretJ = 0; this.viser(DEBOUT, 4); }
        else { this.cible = false; this.hVoulu = Math.atan2(vx, vz); if ((this.arretJ += dt) > 1.2) this.frotter(); }
        break;
      }
      case 'fuit':
        if (!this.menace) this.calme += dt;
        if (this.calme > 0.6 && (!this.cible || this.v < 0.6)) {
          if (this.apresFuite()) break;
          // passé : souvent sur un perchoir, vexé
          const suite = h => [{ t: 'faire', etat: 'toilette', duree: 6 + this.rnd() * 5, h }];
          if (this.rnd() < 0.5) this.versMuret(this.x > -90 ? MURETS[1] : MURETS[0], this.x, suite); else this.faire('rate', 4 + this.rnd() * 3);
        }
        break;
      case 'cadeau':
        // assis à côté de sa souris, il attend qu'on la voie ; on l'a vue : il ronronne, fier, puis s'en va
        if (this.cadeauVu && this.tEtat > 6) { this.cadeau = false; this.choisir(); }
        if (this.m24 > 600 && !this.cadeauVu) { this.cadeau = false; this.choisir(); }
        if (!this.cadeauVu && c.aPied && this.dJ < 2.6) {
          this.cadeauVu = true; succes.gagner('cadeau'); this.tEtat = 0; this.miauler('mrrp');
          this.c.dire(this.txt.cadeau[Math.floor(this.rnd() * this.txt.cadeau.length)]);
        }
        break;
      case 'apres':
        if (this.tEtat > this.duree) this.choisir();
        break;
      case 'porte': {
        // dans les bras : il ronronne et se laisse caresser, tant qu'on ne le pose pas ; emporté hors de chez lui (la cour,
        // l'allée du hangar) de plus d'un mètre et demi, il se tortille et saute, puis rentre
        this.tPorte += dt;
        const x = this.x, z = this.z, M = 1.5;
        const loin = !(x > COUR.x0 - M && x < COUR.x1 + M && z > COUR.z0 - M && z < COUR.z1 + M) && !(x > ALLEE.x0 - M && x < ALLEE.x1 + M && z > ALLEE.z0 - M && z < ALLEE.z1 + M);
        if (loin && this.tortille <= 0) { this.tortille = 0.9; this.son('mraou', 0.7); this.c.hud.bulle(this.etq, this.txt.bulles.mraou, 1.2); }
        if (this.tortille > 0 && (this.tortille -= dt) <= 0) { RETOUR.x = borne(x, COUR.x0 + 1.5, COUR.x1 - 1.5); RETOUR.z = borne(z, COUR.z0 + 1.5, COUR.z1 - 1.5); this.sauterDesBras(loin ? RETOUR : null); }
        break;
      }
      case 'toise': case 'nez': {
        const a = this.autre;
        if (!a || a.etat !== this.etat || a.sur !== this.sur || this.dLautre() > 2) { if (this.tEtat > 0.3) this.choisir(); break; }
        this.hVoulu = this.versLautre();
        if (this.tEtat > this.duree) this.finADeux();
        break;
      }
      case 'gifle':
        if (this.tEtat > this.duree) this.choisir();
        break;
      case 'poursuit': {
        // derrière l'autre, jusqu'à ce qu'il s'arrête ou saute quelque part
        const a = this.autre, d = this.dLautre();
        if (!a || a.sur || a.dedans !== this.dedans || a.porte || (a.etat !== 'va' && a.etat !== 'saut') || d > 13 || this.tBloque > 1 || this.tEtat > this.duree) { this.cible = false; if (this.v < 0.5) this.faire(this.rnd() < 0.5 ? 'assis' : 'toilette', 4 + this.rnd() * 4); break; }
        if (this.tEtat < (this.tFile || 0)) break;
        this.cible = d > 0.75; this.cx = a.x - Math.sin(a.h) * 0.7; this.cz = a.z - Math.cos(a.h) * 0.7; this.allure = d > 2 ? 3.6 : 2.8; this.hFin = null;
        break;
      }
      case 'contreChat': {
        // contre l'autre qui dort ; il se réveille : on s'étire (sur le muret, on en descend) et l'on s'en va
        const a = this.autre;
        if (!a || !(a.etat === 'dort' || a.etat === 'pain' || a.etat === 'contre') || a.sur !== this.sur || this.dLautre() > 0.8) { if (this.sur) this.descendre(); else this.faire('etire', 2.6); }
        break;
      }
      default:
        if (this.tEtat > this.duree) this.choisir();
    }
  }
  finADeux() { this.choisir(); }
  apresFeule() { return false; }
  apresFuite() { return false; }

  /* ------------------------------------------------------------ la tête, la queue, les oreilles, les yeux, la gueule, les sons */
  expression(dt, c) {
    const e = this.qJ, et = this.etat, t = c.t, k = kl(dt, 5), dort = et === 'dort' || et === 'contre' || et === 'contreChat', adeux = (et === 'toise' || et === 'nez' || et === 'poursuit') && this.autre;
    // ce qu'il regarde : le joueur tout près, le chien qu'il feule, l'oiseau, la route du haut du muret
    let rx = 0, rz = 0, ry = 0.9, voit = false;
    const ch = this.versLautreFeule ? this.autre : this.c.chien;
    if (adeux) { rx = this.autre.x; rz = this.autre.z; ry = 0.3; voit = true; }
    else if ((et === 'feule' || et === 'gifle') && ch) { rx = ch.x; rz = ch.z; ry = 0.6; voit = true; }
    else if ((et === 'affut' || et === 'fremit') && this.proie) { rx = this.proie.x; rz = this.proie.z; ry = 0.05; voit = true; }
    else if (et === 'salue' || et === 'apres' || et === 'suit' || et === 'cadeau' || (this.dJ < 3 && !dort && et !== 'toilette' && et !== 'frotte')) { rx = e.x; rz = e.z; ry = 1.5; voit = true; }
    else if (et === 'guette') { rx = this.x + Math.sin(this.h + 0.5 * Math.sin(t * 0.25)) * 8; rz = this.z + Math.cos(this.h + 0.5 * Math.sin(t * 0.25)) * 8; ry = 0.2; voit = true; }
    let ly = 0, lp = 0;
    if (voit) {
      const dx = rx - this.x, dz = rz - this.z, d = Math.hypot(dx, dz) || 1, a = angle(Math.atan2(dx, dz) - this.h);
      if (Math.abs(a) < 2.4) { ly = borne(a, -1.2, 1.2); lp = borne(Math.atan2(ry - this.teteMonde.y, d), -0.6, 0.55); }
    } else if (!dort && et !== 'toilette' && et !== 'rate') {
      if ((this.tCoup -= dt) <= 0) { this.tCoup = 1.2 + this.rnd() * 3; const r = this.rnd(); this.cy = r < 0.3 ? 0 : (this.rnd() * 2 - 1) * 0.9; this.cp = (this.rnd() - 0.5) * 0.35; }
      ly = this.cy; lp = this.cp;
    }
    if (dort) { ly = 0; lp = 0; }
    this.ly += (ly - this.ly) * k; this.lp += (lp - this.lp) * k;
    // la tête penchée : curieux, ou contre la main qui le caresse (dans les bras)
    const pen = et === 'porte' && this.caresseBras > 0.5 ? 0.3 * Math.sin(t * 1.7) : this.dJ < 2 && (et === 'assis' || et === 'apres') ? 0.22 * Math.sign(Math.sin(t * 0.6)) : 0;
    this.penche += (pen - this.penche) * kl(dt, 4);
    // l'humeur : content près du joueur (caressé, porté : ravi) ; la peur
    const content = et === 'porte' ? 1 : et === 'nez' ? 0.8 : et === 'salue' || et === 'frotte' || et === 'apres' || et === 'cadeau' ? 0.9 : et === 'suit' ? 0.7 : 0;
    this.humeur += (content - this.humeur) * kl(dt, 2);
    this.peur = Math.max(0, this.peur - dt * 0.3);
    // la queue : en l'air quand il est content (le bout recourbé, qui frémit) ; basse à l'affût, le bout qui bat ; elle
    // fouette quand il est agacé (porté trop longtemps, il feule) ; gonflée quand il feule
    const agace = et === 'feule' || this.tortille > 0 || et === 'rate' || et === 'gifle';
    this.queueH += ((this.humeur > 0.5 && !agace ? 1 : et === 'affut' || et === 'fremit' ? -0.35 : 0.1) - this.queueH) * kl(dt, 3);
    const qa = dort ? 0.015 : et === 'toise' ? 0.28 : agace ? 0.4 : et === 'affut' || et === 'fremit' ? 0.08 : this.humeur > 0.5 ? 0.06 : 0.1;
    this.queueA += (qa - this.queueA) * kl(dt, 3); this.queueF = agace ? 9 : et === 'affut' || et === 'fremit' ? 12 : this.humeur > 0.5 ? 14 : 2.2;
    this.bout += ((et === 'affut' || et === 'fremit' ? 0.6 * Math.sin(t * 5) : 0) - this.bout) * kl(dt, 8);
    this.gonfle += ((et === 'feule' ? 1 : 0) - this.gonfle) * kl(dt, et === 'feule' ? 10 : 0.8);
    // les oreilles : couchées (il feule, agacé), droites (il guette, chasse), un peu de côté (il somnole) ; l'une pivote
    const ore = et === 'feule' ? -1 : this.tortille > 0 ? -0.6 : et === 'affut' || et === 'fremit' || et === 'guette' ? 0.9 : dort ? -0.15 : 0.3;
    this.oreilles += (ore - this.oreilles) * kl(dt, 6);
    if (this.rnd() < dt * 0.25 && !dort) this.oreilleT = (this.rnd() - 0.5) * 2; this.oreilleT *= 1 - kl(dt, 0.8);
    // les yeux : fermés quand il dort, mi-clos en pain, plissés (le clignement lent) quand il est content ; ils clignent
    const ye = dort ? 0.06 : et === 'pain' ? 0.45 : et === 'porte' ? 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * 0.9)) ** 3 : et === 'feule' || et === 'affut' || et === 'fremit' ? 1.12 : 1;
    this.yeux += (ye - this.yeux) * kl(dt, 4);
    if ((this.tCligne -= dt) <= 0) { this.tCligne = 2.5 + this.rnd() * 5; this.cligne = 1; }
    this.cligne = Math.max(0, this.cligne - dt * 8);
    // la gueule : il miaule, il feule (grande ouverte, les crocs) ; la langue (toilette : animer)
    this.miaule = Math.max(0, (this.miaule || 0) - dt);
    this.gueule = et === 'feule' ? 0.42 : this.miaule > 0 ? 0.3 * Math.sin(PI * this.miaule / 0.5) : 0;
    this.langue = 0;
    // les sons : il ronronne (caressé, porté, contre nos jambes) ; il miaule de temps en temps près de nous
    this.ronronne = (et === 'porte' && this.tortille <= 0) || et === 'frotte' || et === 'contre' || et === 'contreChat' || (et === 'apres' && this.tEtat < 3) || (et === 'cadeau' && this.cadeauVu);
    if (this.ronronne && (this.tRonron -= dt) <= 0) { this.tRonron = 1.05; this.son('ronron', this.kSon() * (et === 'porte' ? 1 : 0.6)); }
    if ((et === 'suit' || et === 'frotte') && this.tMiaou <= 0) { this.tMiaou = 6 + this.rnd() * 10; this.miauler(this.rnd() < 0.6 ? 'mrrp' : 'miaou'); }
  }
  // les yeux qui brillent la nuit, face à la caméra
  majYeux() {
    const ye = this.yeuxNuit, n = UNI.uNuit.value;
    if (!ye) return;
    let a = 0;
    if (n > 0.2 && this.yeux > 0.5) {
      const cam = this.c.camera.position, dx = cam.x - this.teteMonde.x, dz = cam.z - this.teteMonde.z, d = Math.hypot(dx, dz) || 1;
      const o = this.os[TETE].matrixWorld.elements, f = (o[8] * dx + o[10] * dz) / (d * (Math.hypot(o[8], o[10]) || 1));
      a = entre(0.35, 0.85, f) * entre(0.2, 0.6, n) * (1 - entre(30, 45, d)) * entre(0.5, 0.9, this.yeux);
    }
    ye.visible = a > 0.01;
    ye.material.opacity = a;
  }

  /* ------------------------------------------------------------ le cadeau du matin : une souris devant la porte */
  majSouris(c) {
    if (!this.cadeau && !(this.souris && this.souris.visible)) return;
    if (!this.souris) {
      const g = fusion([B(0.065, 0.032, 0.03, '#7c7570', 0, 0.016, 0), B(0.03, 0.026, 0.026, '#857e78', 0, 0.016, 0.042), C(0.008, 0.008, 0.003, 6, '#c99a96', 0.012, 0.034, 0.045, 'z'),
        C(0.008, 0.008, 0.003, 6, '#c99a96', -0.012, 0.034, 0.045, 'z'), B(0.004, 0.004, 0.09, '#b99a92', 0.004, 0.006, -0.078, 0.25)]);
      compacter(g);
      this.souris = new THREE.Mesh(g, MAT); this.souris.name = 'souris'; this.souris.rotation.set(0, 0.6, PI / 2 - 0.15);
      this.souris.position.set(CADEAU.x, sol(CADEAU.x, CADEAU.z) + 0.016, CADEAU.z); this.souris.matrixAutoUpdate = false; this.souris.updateMatrix();
      this.c.scene.add(this.souris);
    }
    // (on l'a vue, et on est loin ; ou il est plus de 11 h : elle n'est plus là)
    const loin = Math.hypot(c.ego.x - CADEAU.x, c.ego.z - CADEAU.z) > 25;
    this.souris.visible = (this.cadeau || (this.cadeauVu && !loin)) && this.m24 < 660;
  }

  // (essais) posé tout de suite sur un perchoir : 'muret' (x), 'banc', 'barriques' ; dans un état
  percher(nom, x = -101, etat = 'pain') {
    const S = nom === 'banc' ? CHENE : nom === 'barriques' ? BARRIQUES : MURETS[x > -90 ? 1 : 0];
    this.plan.length = 0; this.cible = false; this.v = 0; this.menace = false; this.sur = S; this.y = S.y;
    if (S === CHENE) { const a = 0.5 / 8 * TAU; this.angleChene = a; this.x = CHENE.x + Math.cos(a) * CHENE.r; this.z = CHENE.z + Math.sin(a) * CHENE.r; }
    else if (S === BARRIQUES) { this.x = S.x; this.z = -45.19; }
    else { this.x = x; this.z = S.z; }
    this.faire(etat, 60); this.poser(this.post === PAIN ? PAIN : this.file.length ? this.file[this.file.length - 1] : this.post); this.replacerPieds();
  }

  /* ------------------------------------------------------------ ce que le joueur peut faire (main.js : agir, les étiquettes)
     Teddy, 12/12/2026 : « quand on s'approche du chat et qu'on fait la touche E, ça viendra prendre le chat dans ses bras et
     le caresser et on peut le reposer » : 'prendre' (par terre, sur le muret, sur le banc du chêne ; pas sur les barriques,
     les palox, le toit ni un capot : hors de portée), 'poser' (il est dans les bras), ou null */
  action(p) {
    if (this.etat === 'porte') return 'poser';
    if (!this.m || !this.g.visible || this.menace || this.etat === 'saut' || this.tPose > 0) return null;
    if (Math.hypot(p.x - this.x, p.z - this.z) > 1.9) return null;
    if (this.sur && this.sur.nom !== 'muret' && !this.sur.bras) return null; // (le banc du chêne est dans le rond, où l'on n'entre pas)
    if (!PRENABLE.has(this.etat) || Math.abs(this.v) > 0.9) return null;
    return 'prendre';
  }

  /* ------------------------------------------------------------ dans les bras (main.js : prendre, poser ; gestes.js) */
  // il attend qu'on vienne le prendre : la place du joueur (out : x, z, h), à côté de lui, du côté d'où l'on vient (du
  // muret : depuis la cour), là où rien n'arrête
  debutPrise(px, pz, out) {
    this.etat = 'apres'; this.tEtat = 0; this.cible = false; this.v = 0; this.plan.length = 0;
    let ax = px - this.x, az = pz - this.z;
    if (this.sur && this.sur.nom === 'muret') { ax = 0; az = -1; }
    const base = Math.atan2(ax, az), D = this.sur ? this.sur.bras || 0.55 : 0.5;
    out.x = this.x + Math.sin(base) * D; out.z = this.z + Math.cos(base) * D;
    for (const da of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, PI]) {
      const x = this.x + Math.sin(base + da) * D, z = this.z + Math.cos(base + da) * D;
      SONDE.set(x, 0, z);
      if (!this.c.col.resoudre(SONDE, 0.3)) { out.x = x; out.z = z; break; }
    }
    out.h = Math.atan2(this.x - out.x, this.z - out.z);
  }
  // où il est (le milieu de son corps), pour le prendre ; on le soulève
  centre(v) { return v.set(this.x, this.y + 0.11, this.z); }
  prise() { this.etat = 'porte'; this.tEtat = 0; this.tPorte = 0; this.tortille = 0; this.sur = null; this.plan.length = 0; this.viser(PORTE, 6); this.capot.k = -1; }
  // dans les bras : le milieu de son corps juste au-dessus des mains, en travers de la poitrine, la tête à gauche du joueur
  suivrePorteur(dt) {
    const P = this.porteur, j = P.parent;
    if (!j) return;
    P.getWorldPosition(vA);
    this.x = vA.x; this.z = vA.z; this.y = vA.y - 0.11;
    this.h = versAngle(this.h, j.rotation.y + PI / 2, 5 * dt); this.v = 0; this.om = 0;
  }
  // posé : il s'étire, s'en va ; s'il saute des bras, il atterrit devant
  pose() { this.tPose = 2.5; this.etat = 'debout'; this.y = this.solIci(this.x, this.z); this.poser(DEBOUT); this.replacerPieds(); this.faire(this.rnd() < 0.5 ? 'toilette' : 'assis', 4 + this.rnd() * 4); }
  // vers : un point où il veut aller (on l'emportait hors de chez lui : il saute de ce côté-là, puis y file)
  sauterDesBras(vers = null) {
    const j = this.porteur.parent, h = vers ? Math.atan2(vers.x - this.x, vers.z - this.z) : j ? j.rotation.y : this.h, x = this.x + Math.sin(h) * 0.7, z = this.z + Math.cos(h) * 0.7;
    this.c.lacher();
    this.sur = { nom: 'bras', y: this.y }; this.etat = 'debout'; this.poser(VOL);
    SONDE.set(x, 0, z); const libre = !this.c.col.resoudre(SONDE, 0.1);
    this.plan.length = 0; this.sauter(libre ? x : this.x, this.solIci(x, z), libre ? z : this.z, null, 0.02);
    if (vers) this.plan.push({ t: 'va', x: vers.x, z: vers.z, v: V_TROT }, { t: 'faire', etat: 'toilette', duree: 4 + this.rnd() * 3 });
    else this.plan.push({ t: 'faire', etat: 'toilette', duree: 5 + this.rnd() * 3 });
  }
  get porte() { return this.etat === 'porte'; }
  // (main.js : on monte dans un véhicule, on entre quelque part, le geste est interrompu : il saute)
  lacher() { if (this.etat === 'porte') this.sauterDesBras(); }

  taches(t, vu) {
    if (!this.m || !this.g.visible || this.etat === 'porte' || this.sur === TOIT || (this.sur && this.sur.vehicule)) return;
    const y = this.sur ? this.sur.y : sol(this.x, this.z);
    if (!vu(this.m, this.x, this.z)) return;
    // (27/12/2026 : son ombre portée jusqu'à 14 m, au lieu de 32 pour les gens ; au-delà, un animal de trente centimètres n'a
    // que sa tache de contact, et 8 000 triangles de moins par chat dans la carte d'ombre)
    const C = this.c.camera.position, dx = C.x - this.x, dz = C.z - this.z; if (dx * dx + dz * dz > 196) this.m.maillage.castShadow = false;
    t.poser(this.x, this.z, 0.13, 0.3, this.h, y);
  }
}

/* ================================================================ Esca, la chatte noire (Teddy, 26/12/2026)
   Le nom d'une maladie du bois, comme Mildiou celui d'une maladie des feuilles. Plus fine, noire, les yeux d'or vert. Son
   caractère : discrète et souveraine. Le jour, elle dort dans ses coins à elle : la brouette du parvis, la pierre du vieux
   pressoir, la remorque à plateau (COINS_ESCA) ; la nuit, elle vit : elle rôde, monte sur le toit du hangar, rentre par la
   chatière. Elle ne vient pas saluer tant qu'on ne l'a pas prise une fois dans les bras ; après, si. Le capot tiède, le muret,
   le banc du chêne et les barriques sont à Mildiou, la souris du matin aussi. Le chien ne lui fait pas peur : elle le gifle, il
   s'assoit. Les portes ouvertes : trop de monde, elle passe la journée dans la maison.
   À deux, c'est elle qui mène (scene) : elle se couche contre Mildiou endormi (par terre, sur le muret, contre le chien) ; ils
   se toisent, assis face à face, et cela finit nez à nez, en course dans la cour (l'un ou l'autre devant), ou par un
   feulement ; jamais quand le joueur est tout près d'eux, que Mildiou est dans les bras, sur un perchoir ou occupé.
   Jamais deux chats au même endroit : elle regarde où il est et où il va (ou), n'y va pas, et s'en va s'il arrive (ceder). */
const COINS_ESCA = [
  // (nom, sa place, sa hauteur, son cap ; sol : d'où elle saute ; range : rangé pour les portes ouvertes ; bras : à quelle
  // distance on se tient pour l'y prendre)
  { nom: 'pressoir', x: -104.45, z: -52.27, y: 0.46, h: PI / 2, sol: [-104.45, -51.7], bras: 0.6 },
  { nom: 'brouette', x: -81.35, z: -40.62, y: 0.445, h: 0.2, sol: [-82.15, -40.62], range: true, bras: 0.72 },
  { nom: 'remorque', x: -83.4, z: -36.2, y: 0.62, h: -PI / 2, sol: [-83.4, -36.95], range: true, bras: 0.68 },
];
const LIBRE_A_DEUX = new Set(['assis', 'toilette', 'debout', 'pain', 'guette', 'rate', 'apres']);
const OU_A = { S: null, x: 0, z: 0 }, OU_B = { S: null, x: 0, z: 0 };

export class Chatte extends Chat {
  constructor(c) {
    super(c);
    this.privee = 0; this.tDuo = 25; this.duo = true; this.tCede = 0; this.versLui = false; this.tFile = 0; this.scenes = 0; // (duo : false, les essais de Mildiou seul)
    const P = COINS_ESCA[0]; this.x = P.x; this.z = P.z; this.y = P.y; this.h = P.h; this.sur = P;
  }
  get graine() { return 733; }
  get robe() { return ROBE_ESCA; }
  get txt() { return CHATTE; }
  get ton() { return 1.22; }
  get nomMaillage() { return 'chatte'; }

  /* ------------------------------------------------------------ où est un chat, où il va : la fin de son trajet */
  ou(C, o) {
    const s = C.etat === 'saut';
    o.S = s ? C.saut.sur : C.sur; o.x = s ? C.saut.bx : C.cible ? C.cx : C.x; o.z = s ? C.saut.bz : C.cible ? C.cz : C.z;
    for (const e of C.plan) if (e.t === 'va') { o.x = e.x; o.z = e.z; } else if (e.t === 'saut') { o.S = e.sur || null; o.x = e.x; o.z = e.z; }
    return o;
  }
  // une place (S : un perchoir ; ou un point par terre) prise par Mildiou, ou qu'il va prendre
  prisePar(S, x, z) {
    const a = this.autre;
    if (!a) return false;
    if (S && a.sur === S) return true;
    const o = this.ou(a, OU_A);
    return S ? o.S === S : (!o.S && Math.hypot(o.x - x, o.z - z) < 0.8) || (!a.sur && Math.hypot(a.x - x, a.z - z) < 0.8);
  }
  // Mildiou arrive là où elle est (ou va) : elle lui laisse la place
  ceder() {
    const a = this.autre;
    if (!a || a.porte || this.versLui || this.etat === 'contreChat' || this.etat === 'saut' || this.etat === 'porte' || this.etat === 'toise' || this.etat === 'nez' || this.etat === 'poursuit' || this.etat === 'fuit') return;
    if (this.sur && this.sur.range && this.c.parvis.cache) { this.descendre(); return; }
    if (a.etat === 'poursuit') return;
    const m = this.ou(this, OU_B), o = this.ou(a, OU_A), d = Math.hypot(m.x - o.x, m.z - o.z);
    if (!(m.S ? m.S === o.S && (m.S !== TOIT || d < 1) : !o.S && a.dedans === this.dedans && d < 0.6)) return;
    if (this.sur) { this.descendre(); return; }
    this.plan.length = 0;
    if (this.pointLibre(1.5, 4)) this.aller([{ t: 'va', x: this.px, z: this.pz, v: V_PAS }, { t: 'faire', etat: 'assis', duree: 4 + this.rnd() * 5 }]);
    else this.faire('assis', 2);
  }
  horsDeLautre() {
    const a = this.autre;
    if (a && !a.sur && !a.porte && a.g.visible && !this.versLui && this.etat !== 'contreChat') this.horsDeGens(a.x, a.z, this.etat === 'nez' || a.etat === 'nez' ? 0.26 : 0.18, false);
    // (poussée contre un mur, au coin d'un muret : elle n'y entre pas)
    SONDE.set(this.x, 0, this.z);
    if (this.c.col.resoudre(SONDE, 0.07)) { this.x = SONDE.x; this.z = SONDE.z; }
  }

  /* ------------------------------------------------------------ sa vie */
  versCoinEsca(K, suite) {
    if ((K.range && this.c.parvis.cache) || !this.libre(K.sol[0], K.sol[1], 0.15)) return false;
    this.aller([{ t: 'va', x: K.sol[0], z: K.sol[1], v: V_PAS, h: Math.atan2(K.x - K.sol[0], K.z - K.sol[1]) }, { t: 'saut', x: K.x, y: K.y, z: K.z, sur: K, prepa: 0.45 }, ...suite(K.h + (this.rnd() < 0.5 ? 0 : PI))]);
    return true;
  }
  choisir() {
    if (this.dePlan && this.plan.length) { this.suivant(); return; }
    const r = this.rnd(), m = this.m24, nuit = m >= 1110 || m < 420, joueur = this.aPied && this.dJ < 8 && this.privee > 0;
    this.versLui = false; this.versChien = false;
    // les portes ouvertes : à la maison, au calme
    if (this.fete) {
      if (this.dedans) { if (this.sur || r < 0.4) this.faire(this.sur ? 'dort' : 'toilette', 20 + this.rnd() * 30); else this.versCoin('canape', 'dort', 60 + this.rnd() * 60); return; }
      if (this.sur) { this.descendre(); return; }
      if (this.entrerMaison()) return;
      this.faire('assis', 4); return;
    }
    if (this.dedans) { this.choisirDedans(r, nuit, joueur); return; }
    const S = this.sur, a = this.autre;
    if (S) {
      // (le toit : pas par les palox si Mildiou y passe)
      if (S === TOIT && a && a.sur !== TOIT && a.z < -69) { this.faire('guette', 6); return; }
      if (S.nom !== 'muret' && r < (nuit ? 0.35 : 0.72)) {
        const k = this.rnd();
        if (S === TOIT && k < 0.5) { this.aller([{ t: 'va', x: -75 + this.rnd() * 14, z: k < 0.3 ? -87 : -84.5 + (this.rnd() - 0.5) * 5, v: V_PAS }, { t: 'faire', etat: 'guette', duree: 10 + this.rnd() * 20 }]); return; }
        if (k < (nuit ? 0.2 : 0.6)) this.faire(k < 0.35 ? 'dort' : 'pain', 25 + this.rnd() * 50); else this.faire(k < 0.8 ? 'toilette' : 'assis', 7 + this.rnd() * 9);
        return;
      }
      this.descendre(); return;
    }
    if (joueur && this.calin > 0.5 && r < 0.5) { this.calin = 0; if (this.rnd() < 0.7) this.frotter(); else this.suivre(); return; }
    // la nuit surtout : le toit du hangar, sa silhouette sur le faîtage
    if (this.tToit <= 0 && this.rnd() < (nuit ? 0.4 : 0.08) && !(a && (a.z < -69 || this.ou(a, OU_A).z < -69))) { this.versToit(); return; }
    if (!nuit && r < 0.15 && !(a && a.proie) && this.chasser()) return;
    const k = this.rnd();
    if (k < (nuit ? 0.18 : 0.6)) {
      const i = Math.floor(this.rnd() * COINS_ESCA.length), suite = h => [{ t: 'faire', etat: this.rnd() < 0.65 ? 'dort' : 'pain', duree: 40 + this.rnd() * 70, h }];
      for (let n = 0; n < COINS_ESCA.length; n++) if (this.versCoinEsca(COINS_ESCA[(i + n) % COINS_ESCA.length], suite)) return;
    }
    if (k < 0.8 && this.pointLibre(4, 16)) {
      const q = this.rnd(); // (elle rase les murs, au pas ; la nuit, un petit trot)
      this.aller([{ t: 'va', x: this.px, z: this.pz, v: nuit && q < 0.5 ? V_TROT : V_PAS }, { t: 'faire', etat: q < 0.35 ? 'assis' : q < 0.7 ? 'toilette' : 'etire', duree: q < 0.7 ? 5 + this.rnd() * 8 : 2.6 }]); return;
    }
    if (k < (nuit ? 0.92 : 0.84) && !(a && Math.hypot(a.x - CHATIERE_M.x, a.z - CHATIERE_M.z) < 2) && this.entrerMaison()) return;
    this.faire('toilette', 7 + this.rnd() * 7);
  }
  // dans la maison : jamais le coin où Mildiou est, ni celui où il va
  versCoin(nom, etat, duree) {
    const pris = n => { const K = COINS_CHAT.find(k => k.nom === n); return this.prisePar(K.perche ? K : null, K.x, K.z); };
    if (pris(nom)) { nom = ['canape', 'fenetre', 'tapis', 'cuisine', 'fauteuil'].find(n => !pris(n)); etat = 'pain'; }
    return super.versCoin(nom, etat, duree);
  }
  placerHeure(m, jour) {
    const nuit = m >= 1140 || m < 420, L = COINS_ESCA.filter(K => !(K.range && this.c.parvis.cache)), K = nuit || Number.isNaN(this.jourVu) ? L[0] : L[Math.floor(hache(jour, 23) * L.length)];
    this.jourVu = jour; this.versLui = false;
    this.sur = K; this.x = K.x; this.z = K.z; this.y = K.y; this.h = K.h;
    this.tEtat = 0; this.duree = 15 + this.rnd() * 30;
    if (nuit || this.rnd() < 0.5) { this.etat = 'guette'; this.poser(PAIN); } else { this.etat = 'dort'; this.poser(ROND); }
  }
  get jourVu() { return this._jour ?? NaN; }
  set jourVu(v) { this._jour = v; }
  // la nuit au lit : une fois sur deux, elle a dormi sur le canapé (Mildiou a le fauteuil) ; l'autre, elle a couru les toits
  nuitMaison(minutes) {
    const jour = Math.floor(minutes / 1440);
    if (this.etat === 'porte' || hache(jour, 29) < 0.5) return;
    const K = COINS_CHAT.find(k => k.nom === 'canape');
    this.minPrec = minutes; this.m24 = ((minutes % 1440) + 1440) % 1440; this.dedans = true;
    this.plan.length = 0; this.cible = false; this.v = 0; this.sansMurs = false; this.versLui = false;
    this.sur = K; this.x = K.x; this.z = K.z; this.y = K.y; this.h = K.h;
    this.etat = 'dort'; this.tEtat = 0; this.duree = 30 + this.rnd() * 40; this.poser(ROND); this.replacerPieds();
  }
  prise() { super.prise(); this.privee++; this.versLui = false; }
  // le chien trop près : elle ne bouge pas, lui fait face et le gifle ; il s'assoit (chien.js : remis)
  devantChien(ch) {
    this.faire('gifle', 1.6, Math.atan2(ch.x - this.x, ch.z - this.z)); this.tGifle = 0.55;
    this.son('feule', this.kSon()); this.c.hud.bulle(this.etq, this.txt.bulles.feule, 1.4);
  }

  /* ------------------------------------------------------------ à deux */
  // après un feulement, après une fuite : un de ses coins à elle (le muret, le banc, les barriques sont à Mildiou)
  apresFeule(suite = h => [{ t: 'faire', etat: 'guette', duree: 12, h }]) {
    this.versLautreFeule = false;
    for (const K of COINS_ESCA) if (!this.dedans && this.versCoinEsca(K, suite)) { if (this.etat === 'va') this.allure = V_TROT * 1.6; return true; }
    this.faire('rate', 5); return true;
  }
  apresFuite() { return this.apresFeule(); }
  allerCoin(nom) { return this.versCoinEsca(COINS_ESCA.find(K => K.nom === nom), h => [{ t: 'faire', etat: 'dort', duree: 600, h }]); } // (essais)
  // Mildiou est-il libre pour une scène (rien en cours, par terre, le joueur pas sur lui)
  disponible(C) { return C.m && C.g.visible && !C.porte && !C.menace && !C.fete && !C.sur && !C.plan.length && !C.cible && LIBRE_A_DEUX.has(C.etat) && !(C.aPied && C.dJ < 2.4); }
  scene() {
    const a = this.autre;
    if (!a || !a.m || !a.g.visible || this.dedans !== a.dedans || this.sur === TOIT) return false;
    // il dort : elle va se coucher contre lui
    if ((a.etat === 'dort' || a.etat === 'pain' || a.etat === 'contre') && (!a.sur || a.sur.nom === 'muret') && (a.etat === 'contre' || a.duree - a.tEtat > 10 + this.dLautre() * 1.1) && !(a.aPied && a.dJ < 1.5)) return this.contreLui();
    // (d'un de ses coins, éveillée, elle en descend pour aller le voir)
    const S = this.sur, bas = S && S.sol ? [{ t: 'saut', x: S.sol[0], y: this.solIci(S.sol[0], S.sol[1]), z: S.sol[1], prepa: 0.2 }] : [];
    if ((S && !S.sol) || this.etat === 'dort' || !this.disponible(a) || this.dLautre() > 22) return false;
    // elle vient s'asseoir devant lui
    const h = Math.atan2(this.x - a.x, this.z - a.z);
    for (const da of [0, 0.6, -0.6, 1.2, -1.2, 2, -2]) {
      const x = a.x + Math.sin(h + da) * 1.05, z = a.z + Math.cos(h + da) * 1.05;
      if (!this.libre(x, z, 0.16)) continue;
      const d = this.dLautre(), va = { t: 'va', x, z, v: d > 5 ? V_TROT : V_PAS, h: Math.atan2(a.x - x, a.z - z) };
      a.faire('assis', d * 1.6 + 8, h); // (il la voit venir : il s'assoit et l'attend)
      this.aller([...bas, ...(this.dedans ? this.cheminDedans(x, z).slice(0, -1) : []), va, { t: 'faire', etat: 'toise', duree: 4.5 + this.rnd() * 2.5 }]);
      return true;
    }
    return false;
  }
  // se coucher contre lui : par terre, le long de son dos ; sur le muret, à sa suite ; contre le chien, de l'autre côté
  contreLui() {
    const a = this.autre, faire = h => ({ t: 'faire', etat: 'contreChat', duree: 300, h });
    const plan = [];
    if (this.sur) {
      if (!this.sur.sol) return false;
      plan.push({ t: 'saut', x: this.sur.sol[0], y: this.solIci(this.sur.sol[0], this.sur.sol[1]), z: this.sur.sol[1], prepa: 0.2 });
    }
    if (a.sur) {
      const s = this.x > a.x ? 1 : -1, z = COUR.z1 - 0.05, M = a.sur;
      for (const c of [s, -s]) {
        const x = a.x + c * 0.34;
        if (x < Math.max(M.x0, COUR.x0) + 0.2 || x > Math.min(M.x1, COUR.x1) - 0.2) continue;
        for (const e of [0.3, 0.9, 1.6]) if (this.libre(x + c * e, z, 0.16)) {
          this.aller([...plan, { t: 'va', x: x + c * e, z, v: V_PAS, h: 0 }, { t: 'saut', x: x + c * e, y: M.y, z: M.z, sur: M }, { t: 'va', x, z: M.z, v: 0.3, h: a.h }, faire(a.h)]);
          this.versLui = true; return true;
        }
      }
      return false;
    }
    const ch = this.c.chien, C = a.etat === 'contre' && ch ? ch : a, R = C === ch ? 0.36 : 0.27, c = Math.cos(C.h), s = Math.sin(C.h);
    for (const k of C === ch ? [-1] : [1, -1]) {
      const x = C.x + c * R * k, z = C.z - s * R * k;
      if (!this.libreDecor(x, z, 0.1)) continue;
      const h = C.h + (k > 0 ? PI : 0);
      this.aller([...plan, ...(this.dedans ? this.cheminDedans(x, z).slice(0, -1) : []), { t: 'va', x, z, v: V_PAS, h }, faire(h)]);
      this.versLui = true; return true;
    }
    return false;
  }
  // ils se sont toisés : nez à nez, une course, ou un feulement
  finADeux() {
    const a = this.autre, r = this.rnd();
    if (this.etat === 'nez') { a.faire('toilette', 4 + a.rnd() * 3); if (r < 0.6 || !this.detaler()) this.faire('toilette', 5 + r * 4); return; }
    if (r < 0.34) {
      const d = Math.max(0.01, this.dLautre()), x = a.x + (this.x - a.x) / d * 0.47, z = a.z + (this.z - a.z) / d * 0.47;
      a.faire('nez', 4.5, a.versLautre());
      this.faire('nez', 4, this.versLautre()); this.cible = true; this.cx = x; this.cz = z; this.allure = 0.35; this.hFin = this.versLautre();
      return;
    }
    if (r < 0.8) { const F = r < 0.62 ? this : a; if (!this.dedans && F.detaler(2 + (this.rnd() < 0.4 ? 1 : 0))) { this.son('mraou', this.kSon() * 0.6); return; } }
    a.tFeule = Math.max(a.tFeule, 5);
    this.versLautreFeule = true; this.faire('feule', 1.4, this.versLautre() + 0.9); this.son('feule', this.kSon()); this.c.hud.bulle(this.etq, this.txt.bulles.feule, 1.3);
    a.faire('rate', 4 + a.rnd() * 3);
  }
  comportement(dt, c) {
    // sauvage tant qu'on ne l'a pas prise une fois dans les bras : elle ne vient pas saluer
    if (!this.privee) this.tSalut = 9;
    if (this.etat === 'gifle' && this.tGifle > 0 && (this.tGifle -= dt) <= 0) { const ch = this.c.chien; if (ch && ch.remis) ch.remis(this.x, this.z); }
    const a = this.autre;
    // arrivée devant lui : ils se toisent, s'il est toujours là
    if (this.etat === 'toise' && this.tEtat < 0.2 && a && a.etat !== 'toise') {
      if (this.disponible(a) && this.dLautre() < 1.7) { a.plan.length = 0; a.faire('toise', this.duree + 0.6, a.versLautre()); this.scenes++; }
      else { this.faire('assis', 4); this.tDuo = 12; }
    }
    // couchée contre lui : il dort un peu plus longtemps, il a chaud
    if (this.etat === 'contreChat' && this.tEtat < 0.2 && a && a.etat !== 'contre') { a.duree = Math.max(a.duree, a.tEtat + 35); this.tEtat = 0.2; this.scenes++; }
    if ((this.tCede -= dt) <= 0) { this.tCede = 0.4; this.ceder(); }
    if (this.duo && a && !this.fete && (this.tDuo -= dt) <= 0) {
      const libre = !this.porte && !this.menace && !this.plan.length && !this.cible && this.etat !== 'saut' && this.etat !== 'contreChat' && this.etat !== 'gifle' && this.etat !== 'poursuit' && !(this.aPied && this.dJ < 2.4);
      this.tDuo = libre && this.scene() ? 70 + this.rnd() * 90 : 6;
    }
    super.comportement(dt, c);
  }
}
