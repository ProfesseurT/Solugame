// Animation procédurale des personnages, sans fichier d'animation et sans allocation par image.
// Marche, petite course et course se mélangent selon la vitesse ; les pieds suivent une foulée accordée à la vitesse et à
// la longueur des jambes (foulee) : au sol pendant l'appui, le pied roule du talon à la pointe sans glisser ; le bassin
// descend quand les deux pieds sont au sol et remonte au passage, d'après ce que les jambes atteignent (cinématique
// inverse : pied jamais en l'air pendant l'appui). Au repos : respiration,
// transfert de poids, coups d'œil, parfois un regard au téléphone, de temps en temps une attitude (les mains jointes,
// dans le dos, les bras croisés, une main sur la hanche), le clignement des yeux. Regard vers un point, téléphone en main,
// signe de la main, pose assise, au bureau (taper, la souris, lire, s'adosser : p.clavier), parler (p.parle), fumer
// (p.fume), mains sur le volant, saut de côté, recul contre un mur.
import * as THREE from 'three';
import { OS, DIM, accessoires, cigarette, CIG } from './perso.js';
import { angle, borne, entre, mix, lisse, amortir } from './outils.js';
import { sol } from './relief.js';

const PI = Math.PI, TAU = 2 * Math.PI;
// lissage exponentiel indépendant de la cadence ; dt = 0 : on se place d'un coup
const kl = (dt, r) => (dt === 0 ? 1 : amortir(dt, r));

// temporaires partagés
const UN = new THREE.Vector3(1, 1, 1);
const mB = new THREE.Matrix4(), mP = new THREE.Matrix4(), mT = new THREE.Matrix4(), mBi = new THREE.Matrix4(), mPi = new THREE.Matrix4();
const qB = new THREE.Quaternion(), qP = new THREE.Quaternion(), qPi = new THREE.Quaternion(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
const FK = Array.from({ length: 6 }, () => new THREE.Quaternion());
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), vTel = new THREE.Vector3(), vOeil = new THREE.Vector3(), vG = new THREE.Vector3(), vB = new THREE.Vector3();
const ex = new THREE.Vector3(), ey = new THREE.Vector3(), ez = new THREE.Vector3(), mR = new THREE.Matrix4(), qTel = new THREE.Quaternion();
const eul = new THREE.Euler(0, 0, 0, 'YXZ');
const _t = new THREE.Vector3(), _n = new THREE.Vector3(), _u = new THREE.Vector3(), _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _m = new THREE.Matrix4();
const JAMBES = [[OS.cuisseG, 1, 0], [OS.cuisseD, -1, 0.5]];
// poste de conduite du tracteur (repère de sa caisse) : assise, plancher, centre et rayon du volant ; le van donne le sien (p.poste)
const POSTE_TRACTEUR = { assise: 1.5, plancher: 1.24, volant: new THREE.Vector3(0, 1.9, -0.18), rayon: 0.2 };
const BRAS = [OS.brasG, OS.coudeG, OS.mainG, OS.brasD, OS.coudeD, OS.mainD];
// à vélo (velos.js : p.velo, un Float64Array de VL.N nombres) : le dessus de la selle, les poignées gauche et droite, les
// axes des pédales gauche et droite (x, y, z, repère du vélo penché, en mètres) ; l'angle du pédalier ; danseuse et pied à
// terre (0 à 1) ; le sol sous le pied gauche ; les doigts et la paume de la main gauche (des directions) ; le roulis du vélo
export const VL = { selle: 0, mainG: 3, mainD: 6, pedG: 9, pedD: 12, mani: 15, danseuse: 16, pied: 17, sol: 18, doigts: 21, paume: 24, roulis: 27, N: 28 };
// fumer : la bouche, le filtre, la main (temporaires)
const vBouche = new THREE.Vector3(), qMain = new THREE.Quaternion();
// pose debout gardée le temps de la mélanger à la pose au volant (monter, descendre)
const MEMO = Array.from({ length: 32 }, () => new THREE.Quaternion()), vMemo = new THREE.Vector3();
// la pose de l'image d'avant, le temps qu'un enfant passe d'un jeu à l'autre (poser : lisse)
const PREC = Array.from({ length: 18 }, () => new THREE.Quaternion()), vPrec = new THREE.Vector3();

/* ---------------------------------------------------------------- la foulée
   Repère du personnage : origine au sol sous le bassin, z vers l'avant. La chaussure (perso.js) : du talon à la
   cheville, de la cheville à la pointe (là où le pied plie), hauteur de la cheville au-dessus du sol. */
const TALON = 0.065, POINTE = 0.15, CH = DIM.cheville, L1 = DIM.cuisse, L2 = DIM.tibia;
// (poseDebout calcule sur place, sans petite fonction qui rende un nombre : V8 le mettrait en boîte à chaque appel)
// Les deux pieds, et les réglages de la foulée, rangés dans des tableaux de nombres : passés à une fonction ou rangés dans
// un objet, les nombres à virgule seraient mis en boîte par V8, à chaque image. Pour le pied j, à partir de 6j : cheville
// x, y, z, inclinaison du pied (positive : pointe en bas), lacet, pliure du genou. Foulée : phase du pied, part de l'appui,
// chemin au sol, foulée, course (0 à 1), levée.
const PIEDS = new Float64Array(12), X = 0, Y = 1, Z = 2, TG = 3, LACET = 4, F = 5;
const FOU = new Float64Array(6), Q = 0, BETA = 1, PAS = 2, FS = 3, W = 4, LEVER = 5;
// Une jambe (JB : cheville x, y, z, tangage, lacet, pôle y) et un bras (BR : poignet x, y, z, pôle x, y, z, poids) passent
// aussi par des tableaux : jambeA et brasA, trop longues pour que V8 les insère dans l'appelant, recevraient sinon des
// nombres mis en boîte, sept par appel (mesuré le 28/11/2026 sur la place : 7 Ko jetés par image dans poseDebout). Les
// petites jambe et brasIK, elles, s'insèrent.
const JB = new Float64Array(6), BR = new Float64Array(7);
// Ce que la foulée dit en plus de chaque pied (pour les ancrages) : à partir de 3j, la cheville du pied à plat (z), au sol
// (1) ou en l'air (0), l'avancement de l'envol (0 à 1)
const PL = new Float64Array(6);
/* Les pieds posés restent où ils sont (Teddy, 28/11/2026 : « au plus près de la réalité » : ni pied qui glisse au départ,
   à l'arrêt, dans un virage ou un demi-tour). Chaque personnage garde, par pied, un ancrage (Anim.ap, NA nombres par
   pied, repère du personnage, unités du modèle) : un pied au sol ne bouge plus dans le monde ; on le déplace à chaque
   image du chemin que le corps vient de faire (p.vr, p.om : la vitesse et la rotation que pieton.js a mesurées), à
   rebours. Le pied qui quitte le sol part de là où il était et rejoint la foulée pendant l'envol. À l'arrêt, des pas de
   recalage, un pied à la fois, ramènent les pieds sous le corps ; en tournant sur place, le pied posé pivote un peu, puis
   on fait un pas. AC : au sol (1) ; AX, AZ : la cheville du pied à plat ; AH : son lacet ; AY : le sol sous lui (m, dans le
   monde) ; DX, DZ, DH : l'écart à la foulée au décollage (il s'efface pendant l'envol) ; PU : l'avancement d'un pas de
   recalage (-1 : aucun) ; SX, SZ, SH, SY, SL : d'où il part (la cheville, le lacet, le sol, la hauteur en l'air) ; PD : sa
   durée ; ST : son inclinaison au départ ; DT, DY : l'écart d'inclinaison et de hauteur au décollage ; VX, VZ, VH, VY, LV, VR,
   VT : où le pied était montré à l'image d'avant, le sol sous lui, sa hauteur au-dessus, le talon ou la pointe levé
   (négatif : le talon pivote au sol ; positif : la pointe), son inclinaison ; YL : le sol où il se posera (m, dans le
   monde ; NaN : à chercher), demandé au relief une fois par pas (un appel au relief par image et par pied mettrait des
   nombres en boîte : voir JB). */
const NA = 28, AC = 0, AX = 1, AZ = 2, AH = 3, AY = 4, DX = 5, DZ = 6, DH = 7, PU = 8, SX = 9, SZ = 10, SH = 11, SY = 12, SL = 13, PD = 14, VX = 15, VZ = 16, VH = 17, VY = 18, LV = 19, VR = 20, ST = 21, DT = 22, VT = 23, DY = 24, YL = 25;
// les réglages des pieds, passés par un tableau (poseDebout vers pieds : voir JB)
const PR = new Float64Array(12), LIBRE = new Float64Array(2);
// Le sol sous un point du monde (relief.js) ; les bancs d'essai le remplacent par une pente (TERRAIN.sol)
export const TERRAIN = { sol };
// La cheville quand le talon pivote au sol, la pointe relevée de t ; quand la pointe pivote au sol, le talon levé de t.
// zf : la cheville du pied à plat ; y : au-dessus de sa hauteur à plat
function talon(zf, t, R, k) { R[k + Z] = zf - TALON + TALON * Math.cos(t) - CH * Math.sin(t); R[k + Y] = TALON * Math.sin(t) + CH * Math.cos(t) - CH; R[k + TG] = -t; }
function pointe(zf, t, R, k) { R[k + Z] = zf + POINTE - POINTE * Math.cos(t) + CH * Math.sin(t); R[k + Y] = POINTE * Math.sin(t) + CH * Math.cos(t) - CH; R[k + TG] = t; }
// Le pied à la phase q de sa foulée (0 : le talon touche le sol). Appui (q < beta) : il recule à la vitesse du corps
// (immobile au sol) en roulant : le talon pivote au sol, pointe relevée, puis le pied est à plat, puis il pivote sur la
// pointe, talon levé ; il se pose moins loin devant que là où il quitte le sol derrière (en courant, presque sous le
// corps). Envol : de la pointe qui quitte le sol au talon qui le touche, immobile au sol aux deux bouts (courbe d'Hermite
// dont les tangentes suivent le sol : il ne glisse ni au décollage ni à l'atterrissage), levé de « lever », plus tôt que
// plus tard (le talon remonte en courant). La pliure du genou à garder à l'appui (amorti après l'attaque du talon) fixe la
// hauteur du bassin. w : 0 marche, 1 course (on attaque par le milieu du pied, on pousse plus fort sur la pointe, le
// genou plie davantage). Lit FOU, écrit dans PIEDS à partir de k.
function foulee(k) {
  const R = PIEDS, q = FOU[Q], beta = FOU[BETA], pas = FOU[PAS], S = FOU[FS], w = FOU[W], lever = FOU[LEVER];
  const a0 = 0.41 - 0.07 * w, th0 = 0.3 * (1 - w), u1 = 0.14, u2 = 0.55 - 0.2 * w, ph1 = 0.95 + 0.05 * w;
  if (q < beta) {
    const u = q / beta, zf = pas * (a0 - u);
    if (u < u1) talon(zf, th0 * (1 - u / u1) ** 2, R, k);
    else if (u < u2) { R[k + Z] = zf; R[k + Y] = 0; R[k + TG] = 0; }
    else pointe(zf, ph1 * ((u - u2) / (1 - u2)) ** 1.5, R, k);
    // (en marchant, le genou plie à l'attaque du talon (15 degrés), presque tendu au milieu de l'appui, puis plie de nouveau
    // quand le talon se lève, avant de décoller : 30 à 35 degrés quand la pointe quitte le sol)
    const pre = u > u2 ? (u - u2) / (1 - u2) : 0;
    R[k + F] = mix(0.08 + 0.18 * Math.exp(-(((u - 0.18) / 0.12) ** 2)) + 0.5 * pre * pre, 0.35 + 0.35 * Math.sin(PI * u), w);
    PL[k / 2] = zf; PL[k / 2 + 1] = 1; PL[k / 2 + 2] = u;
    return;
  }
  const u = (q - beta) / (1 - beta), u2c = u * u, u3 = u2c * u;
  PL[k / 2] = pas * a0; PL[k / 2 + 1] = 0; PL[k / 2 + 2] = u; // (en l'air : où il se posera, à plat)
  pointe(pas * (a0 - 1), ph1, R, k); const z0 = R[k + Z], y0 = R[k + Y];
  talon(pas * a0, th0, R, k); const z1 = R[k + Z], y1 = R[k + Y];
  const c = 0.15 + 0.25 * w; // la levée penche vers le début de l'envol (sommet ramené à 1)
  // (en courant, le pied qui quitte le sol remonte vers la fesse en revenant sous le corps, genou très plié, au lieu de
  // rester loin derrière, la jambe tendue : il avance plus tôt dans l'envol)
  const sv = Math.sin(PI * u), rv = (1 - u) * sv;
  R[k + Z] = z0 + (z1 - z0) * (3 * u2c - 2 * u3 + 0.7 * w * rv * rv) - (1 - beta) * S * (2 * u3 - 3 * u2c + u);
  R[k + Y] = mix(y0, y1, lisse(u)) + lever * (Math.sin(PI * u) + c * Math.sin(TAU * u)) / (1 + 1.35 * c * c);
  R[k + TG] = mix(ph1, -th0, entre(0.05, 0.8, u));
  R[k + F] = mix(0.1, 0.35, w);
}

// Cinématique inverse à deux os. a : os haut, b : os bas (articulation en charnière sur son axe x).
// cible et pole dans le repère du parent de a. sens +1 : bras (l'avant-bras plie vers l'avant) ; -1 : jambe.
// (les longueurs des deux os : T[k] et T[k + 1], lues dans le tableau du personnage, Anim.long : des nombres passés en
// arguments seraient mis en boîte par V8 à chaque appel)
function ik(a, b, T, k, cible, pole, sens) {
  const l1 = T[k], l2 = T[k + 1];
  _t.subVectors(cible, a.position);
  let d = _t.length();
  if (d < 1e-5) { _t.set(0, -1, 0); d = 1e-5; } else _t.multiplyScalar(1 / d);
  d = borne(d, Math.abs(l1 - l2) + 1e-3, (l1 + l2) * 0.9995);
  const cA = borne((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), sA = Math.sqrt(1 - cA * cA);
  _n.copy(pole).addScaledVector(_t, -pole.dot(_t));
  if (_n.lengthSq() < 1e-8) _n.set(0, _t.z, -_t.y);
  _n.normalize();
  _u.copy(_t).multiplyScalar(cA).addScaledVector(_n, sA); // direction de l'os haut
  _y.copy(_u).negate();
  _x.crossVectors(_t, _n).multiplyScalar(sens).normalize();
  _z.crossVectors(_x, _y);
  a.quaternion.setFromRotationMatrix(_m.makeBasis(_x, _y, _z));
  const cB = borne((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), -1, 1);
  b.rotation.set(-sens * (PI - Math.acos(cB)), 0, 0);
}

export class Anim {
  constructor(m) {
    this.m = m; this.o = m.os;
    // cuisse, tibia, bras, avant-bras, hauteur du bassin debout (perso.js : m.dim ; un enfant les a plus courts)
    const d = m.dim;
    this.long = new Float64Array([d.L1 || DIM.cuisse, d.L2 || DIM.tibia, d.bras || DIM.bras, d.avantBras || DIM.avantBras, d.yB || DIM.yBassin]);
    for (const i of [OS.bassin, OS.ventre, OS.poitrine, OS.tete]) this.o[i].rotation.order = 'YXZ';
    const r = Math.random;
    this.ph = r(); this.va = 0; this.wPas = 0; this.bank = 0; this.pench = 0; this.resp = r() * 10;
    this.ry = 0; this.rp = 0; this.cy = 0; this.cp = 0; this.tCoup = 1 + r() * 3;
    this.poids = 0; this.poidsC = r() < 0.5 ? 1 : -1; this.tPoids = 2 + r() * 5;
    this.wTel = 0; this.envie = 0; this.tEnvie = 8 + r() * 20; this.repos = 0;
    this.wSalut = 0; this.salut = 0; this.tSalut = 0;
    this.conduite = false; this.hp = 0; this.px = 0; this.pz = 0; this.braq = 0; this.lat = 0;
    this.meche = 0; this.mecheV = 0; this.telVu = false; this.vt = 0;
    this.wServ = 0; this.wVerre = 0;
    this.wPorte = 0; this.wOutil = 0; this.accroupi = 0; this.pile = new THREE.Vector3(0, 0.95, 0.36); this.pileL = 0.2;
    this.F = new Float64Array(4);
    this.wFume = 0; this.tFume = 2 + r() * 6; this.uFume = -1; this.fRepos = r() < 0.6 ? 1 : 0; this.fAutre = r() < 0.5 ? 1 : 0;
    this.wParle = 0; this.att = 0; this.tAtt = 4 + r() * 10; this.wAtt = 0; this.tCligne = 0.5 + r() * 4; this.cligne = 0;
    // (déclarés ici aussi : une seule forme d'objet pour tous, voir pieton.js) l'enfant qui change de jeu, à vélo, au bureau
    this.jeuPrec = undefined; this.tLisse = 0; this.colonne = 0; this.epaule = 0; this.bur = null;
    // les pieds posés (ancrages : voir NA), marcher ou se tenir, où se tiennent les pieds à l'arrêt, le temps depuis le
    // dernier pas de recalage, une envie de changer d'appui, la pente sous les pas, la tête qui précède le virage
    this.ap = new Float64Array(2 * NA); this.ancre = false; this.marche = false; this.zRepos = 0; this.tPas = 0; this.envieDePas = false;
    this.pente = 0; this.virage = 0; this.yPrec = NaN;
  }

  // dt = 0 : tout se place d'un coup (placement, changement de personnage)
  poser(dt, p, t) {
    const o = this.o, m = this.m, g = m.groupe;
    this.F[0] = dt; this.F[1] = t; // (lus par vivre, cligner, poseClavier, poseFume : sans nombre à virgule en argument)
    const conduite = p.assis && p.conduite;
    const r = Math.random;
    // (les facteurs de lissage, calculés sur place : kl, si le moteur ne l'insère pas ici (le palier Maglev de V8, où ces
    // fonctions passent le plus clair de leur temps), rendrait un nombre mis en boîte à chaque appel, dix par personnage)
    const z0 = dt === 0, k10 = z0 ? 1 : 1 - Math.exp(-dt * 10), k9 = z0 ? 1 : 1 - Math.exp(-dt * 9), k8 = z0 ? 1 : 1 - Math.exp(-dt * 8), k7 = z0 ? 1 : 1 - Math.exp(-dt * 7);
    const k6 = z0 ? 1 : 1 - Math.exp(-dt * 6), k5 = z0 ? 1 : 1 - Math.exp(-dt * 5), k45 = z0 ? 1 : 1 - Math.exp(-dt * 4.5), k18 = z0 ? 1 : 1 - Math.exp(-dt * 1.8);

    /* ------------------------------------------------ états lissés et petites envies */
    this.va += ((p.assis ? 0 : p.vr) - this.va) * k10;
    const va = Math.abs(this.va), sens = this.va < -0.05 ? -1 : 1;
    const immobile = va < 0.2 && !conduite && p.saut === 0;
    this.repos = immobile ? this.repos + dt : 0;
    this.resp += dt;
    // transfert de poids d'une jambe sur l'autre
    if ((this.tPoids -= dt) <= 0) { this.tPoids = 3 + r() * 6; this.poidsC = r() < 0.2 ? 0 : -Math.sign(this.poidsC || 1); this.envieDePas = immobile && r() < 0.5; }
    this.poids += ((immobile ? this.poidsC : 0) - this.poids) * k18;
    // coups d'œil autour de soi
    if ((this.tCoup -= dt) <= 0) {
      this.tCoup = immobile ? 1.5 + r() * 3.5 : 3 + r() * 5;
      const a = immobile ? 1 : 0.45;
      if (r() < 0.35) { this.cy = 0; this.cp = 0; } else { this.cy = (r() * 2 - 1) * 0.95 * a; this.cp = (r() - 0.6) * 0.25 * a; }
    }
    // de temps en temps, un regard au téléphone quand on attend
    if (immobile && !m.enfant && this.repos > 4 && this.envie <= 0 && (this.tEnvie -= dt) <= 0) { this.envie = 2.5 + r() * 3.5; this.tEnvie = 14 + r() * 24; }
    if (!immobile) this.envie = 0;
    this.envie = Math.max(0, this.envie - dt);
    // porter une pile de cartons (gestes.js) : p.porte est la pile, un groupe enfant du personnage (repère du personnage) ;
    // on s'accroupit d'autant plus qu'elle est basse (la prendre sur la palette, la poser au sol)
    const pile = p.porte;
    if (pile) { this.pile.copy(pile.position); this.pileL = (pile.userData.demi || 0.18) * pile.scale.x; } // une pile de cartons, ou le chèque (gestes.js)
    this.wPorte += ((pile ? 1 : 0) - this.wPorte) * k8;
    this.accroupi += ((pile ? borne((0.92 - pile.position.y) / 0.55, 0, 1) : 0) - this.accroupi) * k9;
    if (pile || p.outil) this.envie = 0;
    this.wTel += (((p.telephone || this.envie > 0) && !conduite && !pile && !p.outil ? 1 : 0) - this.wTel) * k5;
    // signe de la main
    if (this.salut > 0) this.salut -= dt;
    this.tSalut = Math.max(0, this.tSalut - dt);
    this.wSalut += ((this.salut > 0.25 && !conduite ? 1 : 0) - this.wSalut) * k7;

    /* ------------------------------------------------ regard : lacet et tangage de la tête par rapport au corps */
    let cy = this.cy, cp = this.cp;
    if (p.regard) {
      let X, Y, Z, cap;
      if (conduite) { X = p.pos.x; Z = p.pos.z; Y = 2.2; cap = (g.parent.rotation.y + (g.parent.parent ? g.parent.parent.rotation.y : 0)); }
      else if (p.assis) { X = g.position.x; Z = g.position.z; Y = g.position.y + 1.45 * m.echelle; cap = g.rotation.y; }
      else { X = p.pos.x; Z = p.pos.z; Y = p.pos.y + 1.68 * m.echelle; cap = p.hv; }
      const dx = p.regard.x - X, dz = p.regard.z - Z, ly = angle(Math.atan2(dx, dz) - cap);
      if (Math.abs(ly) < 2.6) { cy = borne(ly, -1.35, 1.35); cp = borne(Math.atan2(Y - p.regard.y, Math.hypot(dx, dz)), -0.5, 0.6); }
    } else if (conduite) { cy = cy * 0.3; cp = 0.05; }
    if (this.wTel > 0.01) { cy = mix(cy, -0.2, this.wTel); cp = mix(cp, 0.52, this.wTel); }
    if (this.wSalut > 0.01) { cy *= 1 - this.wSalut * 0.5; cp = mix(cp, -0.05, this.wSalut); }
    this.ry += (cy - this.ry) * k45; this.rp += (cp - this.rp) * k45;

    const br = Math.sin(this.resp * TAU / 3.8) * (immobile || p.assis ? 0.016 : 0.006);
    // (un enfant qui joue : ecole.js ; quand il passe d'un jeu à l'autre, sa pose glisse de l'ancienne à la nouvelle ; de
    // même quand on monte sur un vélo ou qu'on en descend, velos.js)
    const lisse = (m.enfant || p.velo || this.jeuPrec === 'velo' || this.tLisse > 0) && this.changeJeu(p, dt);
    // (les pieds posés ne valent que debout : assis, au volant, à vélo, à un jeu, on les reposera en se relevant)
    if (p.velo || p.assis) this.ancre = false;
    if (p.jeu) this.poseJeu(dt, p, t, va, sens, br);
    else if (p.velo) this.poseVelo(p, br); // à vélo (velos.js)
    else if (p.transition != null && p.assis) this.poseTransition(dt, p, t, br, conduite);
    else if (conduite) this.poseConduite(dt, p, t, br);
    else if (p.assis) this.poseAssise(br, p);
    else this.poseDebout(dt, p, va, sens, br);
    if (p.danse && !p.assis && !p.jeu && !p.velo) this.poseDanse(p, br); else if (p.table && p.assis && !conduite && !p.jeu) this.poseTable(p); // (portes.js : danser ; à table)
    this.conduite = conduite;
    this.vivre(p, conduite, immobile, pile);
    // fumer (p.fume), debout ou assis
    if (p.fume || (this.wFume > 0.01)) this.poseFume(p, conduite);
    if (p.appuis) this.poseAppuis(p.appuis);
    if (p.caresse && p.caresse.w > 0.01 && !p.assis) this.poseCaresse(p.caresse);
    if (lisse) this.lisserJeu(dt);

    /* ------------------------------------------------ la pile de cartons, tenue des deux mains par le carton du bas */
    if (this.wPorte > 0.01) {
      const P = this.pile, l = this.pileL + 0.03;
      this.brasIK(0, P.x + l, P.y + 0.02, P.z - 0.03, 0.8, -0.5, -0.5, this.wPorte);
      this.brasIK(3, P.x - l, P.y + 0.02, P.z - 0.03, -0.8, -0.5, -0.5, this.wPorte);
    }

    /* ------------------------------------------------ un outil tenu des deux mains (parvis.js : la lance du nettoyeur) :
       p.outil = { d: [x, y, z], g: [x, y, z] }, où vont la main droite et la main gauche, dans le repère du personnage */
    this.wOutil += ((p.outil ? 1 : 0) - this.wOutil) * k6;
    if (this.wOutil > 0.01 && p.outil) {
      const { d, g } = p.outil;
      this.brasIK(3, d[0], d[1], d[2], -0.8, -0.6, -0.3, this.wOutil);
      this.brasIK(0, g[0], g[1], g[2], 0.8, -0.6, -0.3, this.wOutil);
    }

    /* ------------------------------------------------ la main gauche sur une poignée (gestes.js : une portière qu'on
       ouvre ou referme) : p.saisir = { x, y, z, w }, dans le repère du personnage, w de 0 à 1 */
    const sa = p.saisir;
    if (sa && sa.w > 0.01) this.brasIK(0, sa.x, sa.y, sa.z, 0.7, -0.5, -0.6, sa.w);

    /* ------------------------------------------------ téléphone en main (main droite, l'autre vient le tenir) */
    const yB = o[OS.bassin].position.y;
    if (this.wTel > 0.01) {
      vTel.set(-0.085, yB + 0.47, 0.28);
      vOeil.set(0, yB + 0.76, 0.08);
      ex.subVectors(vOeil, vTel).normalize();              // l'écran regarde les yeux (paume vers +x)
      ey.set(0, 1, 0).addScaledVector(ex, -ex.y).normalize().negate(); // les doigts vers le haut de l'écran
      ez.crossVectors(ex, ey);
      qTel.setFromRotationMatrix(mR.makeBasis(ex, ey, ez));
      // poignet = centre du téléphone moins son décalage dans la main
      v1.copy(vTel).addScaledVector(ex, -0.043).addScaledVector(ey, 0.072).addScaledVector(ez, -0.004);
      this.brasIK(3, v1.x, v1.y, v1.z, -0.7, -0.7, -0.2, this.wTel);
      this.mainVers(3, qTel, this.wTel);
      this.brasIK(0, vTel.x + 0.08, vTel.y - 0.065, vTel.z - 0.005, 0.7, -0.7, -0.2, this.wTel * 0.85);
    }
    const telVu = this.wTel > 0.45;
    if (telVu !== this.telVu) { this.telVu = telVu; o[OS.tel].scale.setScalar(telVu ? 1 : 0.001); }

    /* ------------------------------------------------ servir un verre (bouteille à droite, verre à gauche) ; boire (verre à droite) */
    this.wServ += ((p.service ? 1 : 0) - this.wServ) * k9;
    if (p.service || (m.acc && m.acc.bouteille.visible)) this.poseService(p.service, yB, this.wServ);
    this.wVerre += ((p.verre > 0 ? 1 : 0) - this.wVerre) * k7;
    if (p.verre > 0 || (m.acc && m.acc.verre.visible && !p.service)) this.poseBoire(p, yB, this.wVerre);

    /* ------------------------------------------------ signe de la main (bras droit levé, l'avant-bras balance) */
    if (this.wSalut > 0.01) {
      const w = this.wSalut, osc = Math.sin(t * 11);
      for (let i = 3; i < 6; i++) FK[i].copy(o[BRAS[i]].quaternion);
      o[OS.brasD].rotation.set(-0.25, 0, -2.45); o[OS.coudeD].rotation.set(-0.3, 0, -0.2 + 0.5 * osc); o[OS.mainD].rotation.set(0, -1.35, 0.1);
      for (let i = 3; i < 6; i++) { q1.copy(o[BRAS[i]].quaternion); o[BRAS[i]].quaternion.copy(FK[i]).slerp(q1, w); }
      { const r = o[OS.tete].rotation; r.set(r.x + 0.05 * w * Math.sin(t * 5.5), r.y, r.z + 0.08 * w); }
    }

    /* ------------------------------------------------ queue de cheval : balance avec les pas et pend malgré la tête */
    if (m.queue) {
      const tete = o[OS.tete].rotation, inclin = o[OS.bassin].rotation.x + o[OS.ventre].rotation.x + o[OS.poitrine].rotation.x + tete.x;
      const vise = 0.12 + Math.min(0.5, va * 0.08) - inclin * 0.85 + (p.saut > 0 ? -0.4 : 0);
      this.mecheV += ((vise - this.meche) * 60 - this.mecheV * 7) * Math.min(dt, 0.05);
      this.meche += this.mecheV * Math.min(dt, 0.05);
      if (dt === 0) { this.meche = vise; this.mecheV = 0; }
      o[OS.meche].rotation.set(this.meche, 0, 0.25 * Math.sin(TAU * this.ph) * Math.min(1, va) - tete.z - tete.y * 0.3);
    }
    if (m.paupieres) this.cligner();
  }

  // Parler (hors du bureau), les attitudes au repos (méthode à part : poser reste assez court pour que le moteur
  // JavaScript y garde ses petites fonctions en ligne, sans mettre de nombres en boîte)
  vivre(p, conduite, immobile, pile) {
    const o = this.o, r = Math.random, dt = this.F[0], t = this.F[1];
    // parler (p.parle, vrai ou de 0 à 1 ; au bureau, poseClavier s'en charge) : la tête hoche et tourne, une main accompagne
    const pa = p.parle === true ? 1 : +p.parle || 0;
    // (sans appel inutile à kl : le nombre qu'elle rend serait mis en boîte, à chaque image)
    if (pa || this.wParle) { this.wParle += (pa - this.wParle) * (dt === 0 ? 1 : 1 - Math.exp(-dt * 4)); if (!pa && this.wParle < 0.002) this.wParle = 0; }
    const libres = !p.fume && !pile && !p.outil && this.wTel < 0.05 && this.wSalut < 0.05 && !p.service && !(p.verre > 0) && !p.appuis && !p.saisir && !(p.caresse && p.caresse.w > 0.01) && !p.jeu && !p.velo;
    if (this.wParle > 0.01 && !(p.assis && p.clavier) && !conduite) {
      const w = this.wParle;
      // (une seule écriture par os : chacune refait son quaternion)
      { const r = o[OS.tete].rotation; r.set(r.x + w * (0.05 * Math.sin(t * 3.3) + 0.03 * Math.sin(t * 7.1 + 1)), r.y + w * 0.14 * Math.sin(t * 0.8 + this.resp), r.z + w * 0.04 * Math.sin(t * 1.3)); }
      if (libres) {
        const yb = o[OS.bassin].position.y, gs = w * (0.55 + 0.45 * Math.sin(t * 0.9 + this.resp * 2));
        this.brasIK(0, 0.15 + 0.05 * Math.sin(t * 1.7), yb + 0.2 + 0.05 * Math.sin(t * 2.9), 0.26 + 0.03 * Math.sin(t * 2.3), 0.7, -0.5, -0.6, gs);
        { const r = o[OS.mainG].rotation; r.set(r.x - 0.6 * gs, r.y + 0.9 * gs, r.z); }
      }
    }
    // Une attitude, à l'arrêt, de temps en temps (un adulte debout, les mains libres) : les mains jointes devant, dans le
    // dos, les bras croisés (pas en manteau ni en doudoune), une main sur la hanche. Fondue en 0,6 s.
    const tr = this.m.traits, debout = immobile && !p.assis && libres && !this.m.enfant && this.wParle < 0.05 && !(tr && tr.canne);
    if ((this.tAtt -= dt) <= 0) {
      this.tAtt = 6 + r() * 12;
      const x = r(), epais = tr && (tr.tenue === 'manteau' || tr.tenue === 'doudoune');
      this.att = x < 0.5 ? 0 : x < 0.65 ? 1 : x < 0.8 ? 2 : x < 0.9 && !epais ? 3 : 4;
    }
    const vAtt = debout && this.repos > 2 && this.att ? 1 : 0;
    if (vAtt || this.wAtt) { this.wAtt += (vAtt - this.wAtt) * (dt === 0 ? 1 : 1 - Math.exp(-dt * 3)); if (!vAtt && this.wAtt < 0.002) this.wAtt = 0; }
    if (this.wAtt > 0.01 && this.att && !p.assis && !p.jeu && !p.velo) {
      const w = this.wAtt, yb = o[OS.bassin].position.y, dm = this.m.dim;
      if (this.att === 1) { this.brasIK(0, 0.035, yb - 0.07, 0.15, 0.8, -0.3, 0.2, w); this.brasIK(3, -0.035, yb - 0.06, 0.16, -0.8, -0.3, 0.2, w); }
      else if (this.att === 2) { this.brasIK(0, 0.05, yb + 0.03, -0.17, 1, -0.2, -0.6, w); this.brasIK(3, -0.05, yb + 0.05, -0.18, -1, -0.2, -0.6, w); }
      else if (this.att === 3) { this.brasIK(0, -0.11, yb + 0.37, 0.17, 1, -0.4, 0.2, w); this.brasIK(3, 0.11, yb + 0.35, 0.2, -1, -0.4, 0.2, w); }
      else this.brasIK(0, dm.xh + 0.12, yb + 0.08, 0.01, 1, -0.1, -0.4, w);
    }
  }

  // Le clignement (perso.js : les paupières fermées, sur l'os de la mèche de qui n'a pas de queue de cheval ; l'œil ouvert,
  // l'os les écrase dans le pli de la paupière et les recule) : toutes les 2 à 6,5 s, fermé en 80 ms, rouvert en 80 ms ;
  // parfois deux fois de suite
  cligner() {
    const dt = this.F[0];
    if ((this.tCligne -= dt) <= 0) { this.tCligne = Math.random() < 0.15 ? 0.3 : 2 + Math.random() * 4.5; this.cligne = 0.16; }
    this.cligne = Math.max(0, this.cligne - dt);
    const c = this.cligne > 0 ? Math.sin(PI * this.cligne / 0.16) : 0, b = this.o[OS.meche];
    b.scale.y = 0.03 + 0.97 * c; b.position.z = this.m.mecheZ - 0.004 * (1 - c);
  }

  // Bras par cinématique inverse, mélangé à la pose déjà posée. c : 0 gauche, 3 droit ; cible et pôle dans le repère du personnage.
  brasIK(c, x, y, z, px, py, pz, w) { BR[0] = x; BR[1] = y; BR[2] = z; BR[3] = px; BR[4] = py; BR[5] = pz; BR[6] = w; this.brasA(c); }
  brasA(c) {
    const o = this.o, a = o[BRAS[c]], b = o[BRAS[c + 1]], w = BR[6];
    if (w < 0.999) { FK[c].copy(a.quaternion); FK[c + 1].copy(b.quaternion); }
    v1.set(BR[0], BR[1], BR[2]).applyMatrix4(mPi);
    v2.set(BR[3], BR[4], BR[5]).applyQuaternion(qPi);
    ik(a, b, this.long, 2, v1, v2, 1);
    if (w < 0.999) {
      q1.copy(a.quaternion); a.quaternion.copy(FK[c]).slerp(q1, w);
      q1.copy(b.quaternion); b.quaternion.copy(FK[c + 1]).slerp(q1, w);
    }
  }

  // Jambe : cheville en (x, y, z) dans le repère du personnage, pied incliné (tangage) et tourné (lacet)
  jambe(i, sg, x, y, z, tangage, lacet, poleY = 0) { JB[0] = x; JB[1] = y; JB[2] = z; JB[3] = tangage; JB[4] = lacet; JB[5] = poleY; this.jambeA(i, sg, JB, 0); }
  // la même, la cheville et le pied lus dans A à partir de k (x, y, z, tangage, lacet ; le pôle y : JB[5])
  jambeA(i, sg, A, k) {
    const o = this.o, cuisse = o[i], genou = o[i + 1], pied = o[i + 2];
    v1.set(A[k], A[k + 1], A[k + 2]).applyMatrix4(mBi);
    v2.set(sg * 0.12, JB[5], 1);
    ik(cuisse, genou, this.long, 0, v1, v2, -1);
    q1.copy(qB).multiply(cuisse.quaternion).multiply(genou.quaternion).invert();
    q2.setFromEuler(eul.set(A[k + 3], A[k + 4], 0));
    pied.quaternion.multiplyQuaternions(q1, q2);
  }

  // Matrices du bassin et de la poitrine dans le repère du personnage (pour placer pieds et mains)
  reperes() {
    const o = this.o, b = o[OS.bassin], v = o[OS.ventre], p = o[OS.poitrine];
    mB.compose(b.position, b.quaternion, UN);
    mP.copy(mB).multiply(mT.compose(v.position, v.quaternion, UN)).multiply(mT.compose(p.position, p.quaternion, UN));
    mBi.copy(mB).invert(); mPi.copy(mP).invert();
    qB.copy(b.quaternion); qP.copy(qB).multiply(v.quaternion).multiply(p.quaternion); qPi.copy(qP).invert();
  }

  /* ---------------------------------------------------------------- debout : repos, marche, course
     D'après la biomécanique (marche : Perry, Murray 1964-1967, Winter ; course : Novacheck 1998) : la cadence et la foulée
     suivent la vitesse et la hauteur de la hanche (relation d'Alexander) ; à la marche, 60 % du cycle au sol, dont deux
     doubles appuis, le pas étroit (10 cm entre les talons), les pieds un peu ouverts ; le bassin tourne de 4 à 5 degrés de
     chaque côté, penche du côté de la jambe qui passe et glisse vers celle qui porte, monte au milieu de l'appui ; les
     épaules tournent à l'inverse ; les bras balancent davantage derrière que devant (l'épaule), le coude plie en passant
     devant ; le buste presque droit ; la tête stable, qui regarde où l'on va (et précède le virage). À la course, un
     tiers du cycle au sol ou moins, en l'air entre deux pas, le bassin au plus bas au milieu de l'appui, coudes à angle
     droit, buste penché ; dans un virage, le corps penche vers l'intérieur. Les pieds posés ne glissent pas (ancrages :
     voir NA et pieds) ; sur une pente, chaque pied se pose sur son sol, à plat, on penche le buste vers l'amont et l'on
     raccourcit le pas. fixe : la pose seule, sans ancrage (gestes.js : monter, s'asseoir). */
  poseDebout(dt, p, va, sens, br, fixe = false) {
    const o = this.o, dm = this.m.dim, E = this.m.echelle, tr = this.m.traits;
    // (un enfant : ses jambes, plus courtes ; il court plus tôt, à vitesse égale, et à plus petits pas : kv, sa vitesse
    // ramenée à des jambes d'adulte, comme le nombre de Froude)
    const LG = this.long, L1 = LG[0], L2 = LG[1], enf = this.m.enfant, kv = enf ? Math.sqrt(0.806 / ((L1 + L2) * E)) : 1, vk = va * kv;
    const ai = this.m.aine ? 1 : 0, K = dm.K || 1;
    // (bornes, transitions et lissages écrits sur place, comme dans poser : sans petite fonction qui rende un nombre)
    const z0 = dt === 0, om = Math.min(1, Math.abs(p.om) / 2.2), u1 = Math.min(1, Math.max(0, (va - 0.4) / 0.8)), u2 = Math.min(1, Math.max(0, (va - 0.03) / 0.47)), u3 = Math.min(1, Math.max(0, (vk - 2.4) / 2.2));
    const k5 = z0 ? 1 : 1 - Math.exp(-dt * 5), k6 = z0 ? 1 : 1 - Math.exp(-dt * 6), k8 = z0 ? 1 : 1 - Math.exp(-dt * 8);
    const tourne = om * (1 - u1 * u1 * (3 - 2 * u1));
    this.wPas += ((tourne > 0.2 && this.marche ? 1 : 0) - this.wPas) * k8;
    const wg = u2 * u2 * (3 - 2 * u2), w = u3 * u3 * (3 - 2 * u3);
    // la pente sous les pas, le long du regard (seulement en marchant : à l'arrêt, elle ne change pas) : de combien le sol
    // sous le corps (pieton.js, relief.js) est monté depuis l'image d'avant, rapporté au chemin fait ; placé d'un coup, on
    // la demande au relief, de part et d'autre
    const g = this.m.groupe, surSol = !fixe && g.parent !== null && g.parent.isScene === true;
    if (!surSol) { this.pente = 0; this.yPrec = NaN; }
    else {
      const ds = p.vr * dt, dy = p.pos.y - this.yPrec;
      if (z0) {
        const sh = Math.sin(p.hv) * 0.45, ch = Math.cos(p.hv) * 0.45, d = (TERRAIN.sol(p.pos.x + sh, p.pos.z + ch) - TERRAIN.sol(p.pos.x - sh, p.pos.z - ch)) / 0.9;
        this.pente = d < -0.5 ? -0.5 : d > 0.5 ? 0.5 : d;
      } else if (va > 0.05 && (ds > 0.004 || ds < -0.004) && dy > -0.3 && dy < 0.3) {
        const d = dy / ds;
        this.pente += ((d < -0.5 ? -0.5 : d > 0.5 ? 0.5 : d) - this.pente) * k5;
      }
      this.yPrec = p.pos.y;
    }
    const pn = this.pente, apn = Math.abs(pn);
    // Cadence (cycles de deux pas par seconde). En marchant, la foulée suit la hauteur de la hanche (relation d'Alexander :
    // foulée / hanche = 2,45 x (v² / g x hanche)^0,3, ici à peine allongée : 1,47 m et 114 pas par minute à 1,4 m/s pour la
    // hanche à 0,96 m) : des jambes courtes font des pas plus courts et plus vifs ; sur une pente, des pas plus courts, et
    // les aînés un peu plus vifs ; en courant, la cadence monte doucement avec la vitesse (180 pas par minute à 5,6 m/s).
    // Foulée (S, repère du personnage : à son échelle, sinon les pieds glisseraient) ; part du cycle où le pied est au sol
    // (beta : 62 % en marchant doucement, 58 % en se pressant, 36 % en petite course, 27 % en courant vite), chemin qu'il y
    // fait (pas) : au plus une longueur de jambe, l'appui raccourcit plutôt que de glisser.
    const jw = (L1 + L2 + CH - DIM.yHanche) * E, vw = Math.max(va, 0.03);
    const cadM = vw / (2.45 * jw * Math.pow(vw * vw / (9.81 * jw), 0.3)) * (1 + 0.4 * apn) * (1 + 0.06 * ai);
    const cad = cadM + ((1.25 + 0.045 * va) * (enf ? Math.sqrt(kv) : 1) - cadM) * w;
    const S = va > 0.03 ? va / (cad * E) : 0, cap = 1.05 * (L1 + L2) / 0.84;
    let beta = (0.665 - 0.045 * Math.min(va, 2.4) + 0.03 * ai) * (1 - w) + (0.47 - 0.036 * va) * w;
    if (S * beta > cap) beta = cap / S;
    // marcher ou se tenir (avec un peu d'hystérésis) ; en partant, le cycle commence par le pied qui doit décoller
    const bouge = !fixe && p.saut === 0 && (va > 0.08 || (this.marche && va > 0.04));
    if (bouge !== this.marche && this.ancre) { if (bouge) this.partir(beta); else this.arreter(cad, beta); }
    this.marche = bouge;
    if (bouge) { this.ph += dt * Math.max(va > 0.03 ? cad : 0, this.wPas * 1.7) * sens; this.ph -= Math.floor(this.ph); }
    const ph = this.ph, pas = beta * S;
    // la levée du pied en l'air : en marchant, la semelle passe à 2 ou 3 cm du sol au milieu de l'envol (moins chez les
    // aînés, qui traînent un peu les pieds) ; en courant, le talon remonte vers la fesse
    const lever = ((0.022 + 0.04 * Math.min(1, vk / 1.4)) * (1 - 0.3 * ai) * (1 - w) + 0.26 * w * (L1 + L2) / 0.84) * Math.min(1, 2.5 * wg) + 0.07 * this.wPas * (1 - wg);
    const c1 = Math.cos(TAU * ph), s1 = Math.sin(TAU * ph), cR = Math.cos(TAU * (ph - beta / 2));
    const choc = p.choc * p.choc, sj = p.saut > 0 ? Math.sin(PI * p.saut) : 0, att = p.atterri / 0.28;
    // pencher dans un virage : l'angle que demande la force centrifuge (v² / g R = v x om / g), un peu moins
    const bk = p.om * va * 0.08, pc = p.acc * 0.03;
    this.bank += (-(bk < -0.22 ? -0.22 : bk > 0.22 ? 0.22 : bk) - this.bank) * k6;
    this.pench += ((pc < -0.14 ? -0.14 : pc > 0.2 ? 0.2 : pc) - this.pench) * k5;
    // la tête précède le virage (on regarde où l'on va)
    const vi = p.om * 0.14 * wg;
    this.virage += ((vi < -0.4 ? -0.4 : vi > 0.4 ? 0.4 : vi) - this.virage) * k6;
    const cr = this.accroupi;

    // pieds : où est chaque cheville (repère du personnage), son inclinaison, son lacet ; les pieds posés restent où ils
    // sont (pieds) ; en sautant de côté, la pose du saut
    FOU[BETA] = beta; FOU[PAS] = pas; FOU[FS] = S; FOU[W] = w; FOU[LEVER] = lever;
    PR[0] = dt; PR[1] = wg; PR[2] = w; PR[3] = cad; PR[4] = E;
    PR[5] = dm.xh * (1 - wg) + (dm.xh * 0.58 + 0.03 * (K - 1) + 0.02 * ai) * wg * (1 - w) + dm.xh * 0.36 * w; // le pas : étroit en marchant, plus encore en courant
    PR[6] = 0.09 - 0.04 * w + 0.07 * (1 - wg) + 0.03 * ai; // les pieds un peu ouverts
    PR[7] = dm.xh + 0.012; PR[8] = pn; PR[9] = beta;
    // (en sautant de côté, en montant, en dansant : poseDanse, après, pose ses pieds à elle : sans ancrage)
    const raz = fixe || p.saut > 0 || !!p.appuis || !!p.danse;
    if (raz) this.ancre = false;
    this.pieds(p, surSol, raz);
    const avance = sj * 0.2, monte = sj * 0.26, recule = -sj * 0.12, monteD = sj * 0.4;
    if (sj > 0) for (let j = 0; j < 2; j++) {
      const sg = JAMBES[j][1], P = PIEDS, k = 6 * j;
      P[k + Y] += sg > 0 ? monte : monteD; P[k + Z] += sg > 0 ? avance : recule; P[k + TG] -= 0.3 * sj;
    }

    // bassin : rotation avec les jambes (4 à 5 degrés de chaque côté à 1,4 m/s, davantage plus vite), bascule (il penche
    // du côté de la jambe qui passe), glisse vers la jambe d'appui (2 cm), inclinaison dans les virages ; à l'arrêt, au-dessus
    // des pieds, porté par celui qui porte. Sa hauteur suit ce que les jambes atteignent : bas quand les deux pieds sont au
    // sol, haut quand la jambe d'appui passe sous lui (le balancement de la marche), jamais plus haut que la pose voulue ;
    // en courant, il plonge au milieu de l'appui.
    const lacetB = -(0.05 + 0.02 * Math.min(va, 2.5)) * wg * (1 - 0.5 * w) * c1;
    const roulisB = (0.07 * (1 - w) * s1 + 0.05 * w * cR) * wg + 0.045 * this.poids * (1 - wg);
    const P = PIEDS, mz = (P[Z] + P[6 + Z]) * 0.5;
    let bx = 0.03 * this.poids * (1 - wg) + (0.022 * s1 * (1 - w) + 0.008 * w * cR) * wg - this.bank * 0.35 + PR[10] * (1 - wg);
    const bz = -0.06 * choc - 0.12 * cr + (mz < -0.15 ? -0.15 : mz > 0.2 ? 0.2 : mz) * 0.8 * (1 - wg) - 0.03 * ai;
    let yb = LG[4] - 0.014 + wg * (0.011 * (1 - w) - 0.062 * w) - 0.03 * w * wg * Math.cos(2 * TAU * (ph - beta / 2)) - 0.02 * ai;
    for (let j = 0; j < 2; j++) {
      // la hanche au plus haut pour que la jambe atteigne sa cheville, le genou plié de f (longueur de la jambe : Le²)
      const sg = JAMBES[j][1], k = 6 * j, Le2 = L1 * L1 + L2 * L2 + 2 * L1 * L2 * Math.cos(P[k + F] + 0.08 * ai);
      const dx = P[k + X] - bx - sg * dm.xh, dz = P[k + Z] - bz + sg * dm.xh * Math.sin(lacetB);
      const haut = P[k + Y] + Math.sqrt(Math.max(0.01, Le2 - dx * dx - dz * dz)) - DIM.yHanche - sg * dm.xh * roulisB + LIBRE[j];
      // le plus petit des deux, raccordé sans cassure sur 2 cm
      const h = Math.max(0.02 - Math.abs(yb - haut), 0) / 0.02;
      yb = Math.min(yb, haut) - h * h * 0.005;
    }
    const b = o[OS.bassin];
    b.position.set(bx, yb - 0.13 * att - 0.4 * cr, bz);
    b.rotation.set(0.03 + 0.05 * w + 0.35 * cr, lacetB, roulisB + this.bank * 0.5);
    // buste : presque droit en marchant (3 à 5 degrés), penché en courant (10 degrés) et en accélérant, vers l'amont sur
    // une pente ; épaules en contre-rotation, respiration, regard ; penché pour ramasser
    const marche = wg * (1 - w), hoche = 0.022 * marche * Math.cos(2 * TAU * (ph - 0.08));
    const pen = 0.025 + 0.035 * marche + 0.1 * w + this.pench - 0.5 * choc + 0.3 * sj + 0.25 * cr + 0.45 * pn * wg + 0.06 * ai;
    o[OS.ventre].rotation.set(pen * 0.45 + br * 0.3, -lacetB * 0.5 + this.ry * 0.12, -roulisB * 0.8 + this.bank * 0.3);
    o[OS.poitrine].rotation.set(pen * 0.55 - br + this.rp * 0.12 + hoche * 0.4, -lacetB * (0.8 + 0.35 * marche) + this.ry * 0.22 + this.virage * 0.3, -roulisB * (0.25 + 0.25 * marche) + this.bank * 0.2);
    o[OS.tete].rotation.set(-pen * 0.75 - 0.45 * choc + this.rp * 0.85 - hoche, lacetB * 0.3 + this.ry * 0.66 + this.virage * 0.7, -roulisB * 0.1 - this.bank * 0.6);
    this.reperes();
    JB[5] = 0;
    for (let j = 0, k = 0; j < 2; j++, k += 6) this.jambeA(JAMBES[j][0], JAMBES[j][1], PIEDS, k);

    // Bras : balancier opposé aux jambes. L'épaule balance davantage derrière que devant (à 1,4 m/s, de 18 degrés derrière
    // à 11 devant), le coude plie en passant devant (de 15 à 40 degrés), un peu en retard sur l'épaule ; la main vient vers
    // le milieu en avançant. En courant, coudes à angle droit, l'épaule de 30 degrés de chaque côté. Bras levés en sautant,
    // en avant au choc. Au repos, un peu écartés du corps (davantage pour une forte corpulence ou une doudoune : les bras ne
    // rentrent pas dans le corps), coudes légèrement pliés (des bras tout droits collés au corps font mannequin). Les aînés
    // balancent moins les bras, coudes plus pliés.
    const vb = Math.min(vk, 2.4), kb = (1 - 0.45 * ai) * (enf ? 1.1 : 1);
    const A = ((0.1 + 0.11 * vb) * kb * (1 - w) + 0.55 * w) * wg * sens, c0 = ((-0.04 - 0.025 * Math.min(vk, 2)) * (1 - w) + 0.06 * w) * wg + 0.04 * (1 - wg);
    const retard = 0.06 * (1 - w);
    const cG = Math.cos(TAU * (ph - 0.5 - retard)), cD = Math.cos(TAU * (ph - retard)), flot = Math.sin(this.resp * 0.9) * 0.02;
    const eG = Math.cos(TAU * (ph - 0.5 - 2 * retard)), eD = Math.cos(TAU * (ph - 2 * retard)); // le coude, encore un peu plus en retard
    const t0 = tr && tr.tenue, gonfle = t0 === 'doudoune' ? 0.12 : t0 === 'manteau' ? 0.06 : 0;
    const dedansG = 0.06 * marche * Math.max(0, cG) / K, dedansD = 0.06 * marche * Math.max(0, cD) / K, ecart = 0.1 + 0.03 * marche + 0.12 * w + 0.28 * Math.max(0, K - 1) + gonfle;
    o[OS.brasG].rotation.set(-(A * cG + c0) - 0.9 * choc - 0.5 * sj + flot, 0.06 * marche * cG, ecart + 1.9 * sj - dedansG);
    o[OS.brasD].rotation.set(-(A * cD + c0) - 0.9 * choc - 0.5 * sj - flot, -0.06 * marche * cD, -(ecart + 1.9 * sj - dedansD));
    const fb = (0.24 + 0.08 * vb + 0.15 * ai) * (1 - w), fa = (0.15 + 0.12 * vb) * wg * (1 - w);
    const fG = fb + fa * Math.max(0, eG) + (1.45 + 0.2 * cG) * w, fD = fb + fa * Math.max(0, eD) + (1.45 + 0.2 * cD) * w;
    o[OS.coudeG].rotation.set(-fG - 0.6 * choc - 0.5 * sj, 0, 0);
    o[OS.coudeD].rotation.set(-fD - 0.6 * choc - 0.5 * sj, 0, 0);
    // les mains : détendues, le poignet qui suit un peu le balancement
    o[OS.mainG].rotation.set(-0.14 - 0.2 * w + 0.12 * marche * eG, 0.1, 0.08);
    o[OS.mainD].rotation.set(-0.14 - 0.2 * w + 0.12 * marche * eD, -0.1, -0.08);
    // La canne de certains aînés (perso.js, main gauche) : le bras qui la tient balance à peine, et le poignet la garde
    // droite, l'embout près du sol ; elle avance avec le pas
    if (tr && tr.canne) {
      const bg = o[OS.brasG].rotation, cg = o[OS.coudeG].rotation;
      bg.x = bg.x * 0.3 - 0.04; cg.x = cg.x * 0.5 - 0.1;
      o[OS.mainG].rotation.x = -(bg.x + cg.x) - 0.06;
    }
  }

  /* Les pieds debout, posés ou en l'air (PIEDS), d'après la foulée (marcher) ou le repos (se tenir), et les ancrages (ap :
     voir NA). PR : [0] dt, [1] poids de la marche, [2] de la course, [3] cadence, [4] échelle, [5] demi-écart des pieds en
     marchant, [6] leur lacet, [7] demi-écart au repos, [8] la pente, [9] la part d'appui ; rend [10] : le bassin qui se
     porte sur le pied d'appui pendant un pas de recalage. raz : les pieds où la pose les veut, sans ancrage. Une semelle
     en l'air ne passe jamais sous le sol. */
  pieds(p, surSol, raz) {
    const A = this.ap, P = PIEDS, dt = PR[0], wg = PR[1], E = PR[4], xF = PR[5], lF = PR[6], xR = PR[7], tg0 = -Math.atan(PR[8]);
    const y0 = p.pos.y, h = p.hv, ch = Math.cos(h), shh = Math.sin(h), px = p.pos.x, pz = p.pos.z, ai = this.m.aine ? 1 : 0;
    const k9 = dt === 0 ? 1 : 1 - Math.exp(-dt * 9);
    PR[10] = 0; LIBRE[0] = 0; LIBRE[1] = 0;
    // le chemin du corps depuis l'image d'avant, à rebours : ce qui est posé au sol (et le point d'où part un pas, et le pied
    // montré à l'image d'avant) recule et tourne dans le repère du personnage
    if (this.ancre && dt > 0 && !raz) {
      const dz = p.vr * dt / E, da = p.om * dt, c = Math.cos(da), s = Math.sin(da);
      for (let a = 0; a < 2 * NA; a += NA) {
        let x = A[a + AX], z = A[a + AZ] - dz;
        A[a + AX] = x * c - z * s; A[a + AZ] = x * s + z * c; A[a + AH] -= da;
        x = A[a + SX]; z = A[a + SZ] - dz;
        A[a + SX] = x * c - z * s; A[a + SZ] = x * s + z * c; A[a + SH] -= da;
        x = A[a + VX]; z = A[a + VZ] - dz;
        A[a + VX] = x * c - z * s; A[a + VZ] = x * s + z * c; A[a + VH] -= da;
      }
    }
    // pas encore d'ancrage (placé d'un coup, après un saut, une montée, au volant) : les pieds où la pose les veut
    if (!this.ancre || dt === 0 || raz) {
      for (let j = 0; j < 2; j++) {
        const sg = JAMBES[j][1], a = NA * j, k = 6 * j;
        let x = sg * xR, z = 0, l = sg * (0.16 + 0.03 * ai), c = 1;
        if (this.marche) { const q = this.ph + JAMBES[j][2]; FOU[Q] = q - Math.floor(q); foulee(k); x = sg * xF; z = PL[3 * j]; l = sg * lF; c = PL[3 * j + 1]; }
        A[a + AC] = c; A[a + AX] = x; A[a + AZ] = z; A[a + AH] = l; A[a + PU] = -1;
        A[a + DX] = 0; A[a + DZ] = 0; A[a + DH] = 0; A[a + DT] = 0; A[a + DY] = 0; A[a + VX] = x; A[a + VZ] = z; A[a + VH] = l; A[a + LV] = 0; A[a + VR] = 0; A[a + VT] = 0;
        A[a + AY] = surSol ? TERRAIN.sol(px + E * (x * ch + z * shh), pz + E * (z * ch - x * shh)) : y0; A[a + SY] = A[a + AY]; A[a + VY] = A[a + AY]; A[a + YL] = NaN;
      }
      this.ancre = !raz; this.zRepos = 0; this.tPas = 0;
    }
    if (this.marche) {
      /* ---- en marchant : la foulée dit quand chaque pied se pose et décolle, et où il va */
      for (let j = 0; j < 2; j++) {
        const sg = JAMBES[j][1], a = NA * j, k = 6 * j, q = this.ph + JAMBES[j][2];
        FOU[Q] = q - Math.floor(q); foulee(k);
        const xc = sg * xF, lc = sg * lF, zf = PL[3 * j], u = PL[3 * j + 2];
        if (PL[3 * j + 1] > 0) {
          // au sol : il se pose (talon devant) ; puis il reste où il est, la cheville roulant du talon à la pointe
          if (A[a + AC] === 0) { A[a + AC] = 1; A[a + AX] = xc; A[a + AZ] = zf; A[a + AH] = lc; A[a + AY] = A[a + VY]; }
          if (A[a + AZ] - zf > 0.9 || zf - A[a + AZ] > 0.9 || A[a + AX] - xc > 0.5 || xc - A[a + AX] > 0.5) { A[a + AX] = xc; A[a + AZ] = zf; A[a + AH] = lc; } // (déplacé d'un coup)
          // le corps a beaucoup tourné : le pied pivote (sur la pointe)
          const dh = angle(A[a + AH] - lc);
          if (dh > 0.6) this.pivoter(a, lc + 0.6); else if (dh < -0.6) this.pivoter(a, lc - 0.6);
          // (le talon ou la pointe levé d'autant moins qu'on marche lentement : la semelle pivote toujours sur ce qui touche le
          // sol, elle n'y entre pas ; la cheville roule le long du pied, tourné de son lacet, pas le long du corps : en
          // tournant, la pointe ne glisse pas)
          const te = P[k + TG] * wg;
          if (te > 0.0005) pointe(0, te, P, k); else if (te < -0.0005) talon(0, -te, P, k); else { P[k + Z] = 0; P[k + Y] = 0; P[k + TG] = 0; }
          A[a + VR] = te; A[a + LV] = P[k + Y];
          P[k + X] = A[a + AX] + P[k + Z] * Math.sin(A[a + AH]); P[k + Z] = A[a + AZ] + P[k + Z] * Math.cos(A[a + AH]); P[k + LACET] = A[a + AH];
          P[k + Y] += CH + (A[a + AY] - y0) / E; P[k + TG] += tg0;
        } else {
          // il décolle : l'écart entre là où il était et la foulée (position, lacet, inclinaison, hauteur), qui s'efface
          // pendant l'envol
          const lv0 = P[k + Y] * Math.max(Math.min(1, 2.5 * wg), this.wPas), tp = P[k + TG] * wg;
          if (A[a + AC] > 0) {
            A[a + AC] = 0; A[a + DX] = A[a + VX] - xc; A[a + DZ] = A[a + VZ] - P[k + Z]; A[a + DH] = angle(A[a + VH] - lc); A[a + SY] = A[a + AY];
            A[a + DT] = A[a + VT] - tp - tg0; A[a + DY] = A[a + LV] - lv0; A[a + YL] = NaN;
          }
          const e = u > 0.75 ? 1 : u / 0.75, f = 1 - e * e * (3 - 2 * e), ey = u * u * (3 - 2 * u);
          // le sol où il se posera : demandé une fois, au décollage, là où il se posera (le corps aura avancé d'ici là)
          if (surSol && A[a + YL] !== A[a + YL]) {
            const zl = PL[3 * j] + p.vr * (1 - u) * (1 - PR[9]) / (PR[3] > 0.3 ? PR[3] : 0.3) / E;
            A[a + YL] = TERRAIN.sol(px + E * (xc * ch + zl * shh), pz + E * (zl * ch - xc * shh));
          }
          const yl = surSol ? A[a + YL] : y0;
          const dd = Math.sqrt(A[a + DX] * A[a + DX] + A[a + DZ] * A[a + DZ]), extra = (dd * 0.3 > 0.06 ? 0.06 : dd * 0.3) * Math.sqrt(Math.sin(PI * u));
          const lv = Math.max(lv0 + A[a + DY] * f, extra), gy = (A[a + SY] + (yl - A[a + SY]) * ey - y0) / E;
          P[k + X] = xc + A[a + DX] * f; P[k + Z] += A[a + DZ] * f; P[k + LACET] = lc + A[a + DH] * f;
          P[k + Y] = CH + lv + gy; P[k + TG] = tp + tg0 * ey + A[a + DT] * f;
          this.auDessus(k, gy);
          // (pour la hauteur du bassin : un pied en l'air ne le retient qu'au moment de se poser ; avant, la jambe plie et
          // le pied peut rester un peu court, derrière)
          LIBRE[j] = 0.4 * (1 - u) * Math.sqrt(1 - u);
          A[a + VY] = yl; A[a + LV] = P[k + Y] - CH - gy;
        }
        A[a + VX] = P[k + X]; A[a + VZ] = P[k + Z]; A[a + VH] = P[k + LACET]; A[a + VT] = P[k + TG];
      }
      return;
    }
    /* ---- à l'arrêt : les pieds posés restent où ils sont (un talon levé redescend, la pointe au sol) ; un pas de recalage (un
       pied à la fois) quand l'un s'écarte trop de là où il se tient (après s'être arrêté, en tournant sur place), ou quand on
       change d'appui (le pied libre en avant) */
    this.tPas += dt;
    let pasEnCours = -1;
    for (let j = 0; j < 2; j++) {
      const sg = JAMBES[j][1], a = NA * j, k = 6 * j, libre = Math.max(0, -sg * this.poids);
      const xr = sg * xR, zr = this.zRepos + 0.05 * libre, lr = sg * (0.16 + 0.03 * ai);
      if (A[a + PU] >= 0) {
        pasEnCours = j;
        A[a + PU] += dt / A[a + PD];
        // (le pied décolle avant d'avancer : il ne traîne pas la pointe ; il est à plat à mi-pas)
        const u = A[a + PU] > 1 ? 1 : A[a + PU], e = u * u * (3 - 2 * u), uh = u < 0.12 ? 0 : (u - 0.12) / 0.88, eh = uh * uh * (3 - 2 * uh), ut = u > 0.5 ? 1 : 2 * u;
        const x = A[a + SX] + (xr - A[a + SX]) * eh, z = A[a + SZ] + (zr - A[a + SZ]) * eh, l = A[a + SH] + angle(lr - A[a + SH]) * eh;
        if (surSol && A[a + YL] !== A[a + YL]) A[a + YL] = TERRAIN.sol(px + E * (xr * ch + zr * shh), pz + E * (zr * ch - xr * shh)); // (une fois par pas)
        const yl = surSol ? A[a + YL] : y0;
        const dx = xr - A[a + SX], dz = zr - A[a + SZ], haut = Math.min(0.07, 0.03 + 0.12 * Math.sqrt(dx * dx + dz * dz)), su = Math.sin(PI * u);
        const gy = (A[a + SY] + (yl - A[a + SY]) * e - y0) / E;
        P[k + X] = x; P[k + Z] = z; P[k + LACET] = l;
        P[k + Y] = CH + haut * su + A[a + SL] * (1 - e) + gy; P[k + TG] = A[a + ST] * (1 - ut * ut * (3 - 2 * ut)) + 0.2 * su * (1 - u) + tg0 * e; P[k + F] = 0.1 + 0.5 * su;
        this.auDessus(k, gy);
        // le poids passe sur l'autre pied
        PR[10] = -sg * 0.022 * su;
        A[a + VY] = yl; A[a + LV] = P[k + Y] - CH - gy;
        if (u >= 1) { A[a + PU] = -1; A[a + AC] = 1; A[a + AX] = xr; A[a + AZ] = zr; A[a + AH] = lr; A[a + AY] = yl; A[a + VR] = 0; this.tPas = 0; }
      } else {
        // posé : le corps qui tourne fait pivoter le pied, un peu ; déplacé d'un coup (plus de 70 cm), il est remis à sa place
        if (A[a + AX] - xr > 0.7 || xr - A[a + AX] > 0.7 || A[a + AZ] - zr > 0.7 || zr - A[a + AZ] > 0.7) {
          A[a + AX] = xr; A[a + AZ] = zr; A[a + AH] = lr; A[a + VR] = 0; A[a + AY] = surSol ? TERRAIN.sol(px + E * (xr * ch + zr * shh), pz + E * (zr * ch - xr * shh)) : y0;
        }
        // (en pivotant, le talon se lève : on tourne sur la plante)
        const dh = angle(A[a + AH] - lr);
        if (dh > 0.75 || dh < -0.75) { this.pivoter(a, dh > 0 ? lr + 0.75 : lr - 0.75); if (A[a + VR] < 0.3) A[a + VR] = 0.3; }
        // le talon ou la pointe qui était levé se repose, en roulant
        const r = A[a + VR] * (1 - k9);
        A[a + VR] = r;
        if (r > 0.002) pointe(0, r, P, k); else if (r < -0.002) talon(0, -r, P, k); else { P[k + Z] = 0; P[k + Y] = 0; P[k + TG] = 0; }
        A[a + LV] = P[k + Y];
        P[k + X] = A[a + AX] + P[k + Z] * Math.sin(A[a + AH]); P[k + Z] = A[a + AZ] + P[k + Z] * Math.cos(A[a + AH]); P[k + LACET] = A[a + AH];
        P[k + Y] += CH + (A[a + AY] - y0) / E; P[k + TG] += tg0; P[k + F] = 0.06;
      }
      A[a + VX] = P[k + X]; A[a + VZ] = P[k + Z]; A[a + VH] = P[k + LACET]; A[a + VT] = P[k + TG];
    }
    // un pas de recalage ? le pied le plus loin de sa place (à 11 cm, ou tourné de 30 degrés : il faut bouger)
    if (pasEnCours < 0 && this.tPas > 0.12) {
      let pire = -1, eMax = 1;
      for (let j = 0; j < 2; j++) {
        const sg = JAMBES[j][1], a = NA * j, libre = Math.max(0, -sg * this.poids);
        const dx = A[a + AX] - sg * xR, dz = A[a + AZ] - (this.zRepos + 0.05 * libre), dh = angle(A[a + AH] - sg * (0.16 + 0.03 * ai));
        const d = Math.sqrt(dx * dx + dz * dz);
        let e = d / 0.11 + Math.abs(dh) / 0.52;
        if (this.envieDePas && libre > 0.5 && d > 0.025) e += 1;
        if (e > eMax) { eMax = e; pire = j; }
      }
      this.envieDePas = false;
      if (pire >= 0) {
        const a = NA * pire, dx = A[a + AX] - JAMBES[pire][1] * xR, dz = A[a + AZ] - this.zRepos, d = Math.sqrt(dx * dx + dz * dz);
        A[a + PU] = 0; A[a + AC] = 0; A[a + PD] = (0.26 + 0.1 * ai) * (this.m.enfant ? 0.85 : 1) * (1 + 0.4 * (d > 0.5 ? 0.5 : d)); A[a + YL] = NaN;
        A[a + SX] = A[a + VX]; A[a + SZ] = A[a + VZ]; A[a + SH] = A[a + VH]; A[a + SY] = A[a + AY]; A[a + SL] = A[a + LV]; A[a + ST] = A[a + VT];
        if (d < 0.11) this.zRepos *= 0.6; // (en tournant sur place, on se recentre)
      }
    }
  }
  // Le pied posé (ancrage a) pivote sur sa plante (là où le pied plie, POINTE devant la cheville) jusqu'au lacet l : la
  // plante reste où elle est
  pivoter(a, l) {
    const A = this.ap, s0 = Math.sin(A[a + AH]), c0 = Math.cos(A[a + AH]), s1 = Math.sin(l), c1 = Math.cos(l);
    A[a + AX] += POINTE * (s0 - s1); A[a + AZ] += POINTE * (c0 - c1); A[a + AH] = l;
  }
  // Une semelle en l'air (le pied de 6j dans PIEDS, le sol à gy dans le repère du personnage) : jamais sous le sol, ni le talon
  // ni la pointe
  auDessus(k, gy) {
    const P = PIEDS, c = Math.cos(P[k + TG]), s = Math.sin(P[k + TG]);
    const bas = P[k + Y] - CH * c + (s > 0 ? -POINTE * s : TALON * s);
    if (bas < gy + 0.002) P[k + Y] += gy + 0.002 - bas;
  }
  // On se met en marche : le cycle repart du pied qui doit décoller (celui qui fait un pas de recalage, sinon le plus en
  // arrière) ; l'autre reste posé
  partir(beta) {
    const A = this.ap;
    let j0 = A[PU] >= 0 ? 0 : A[NA + PU] >= 0 ? 1 : A[AZ] < A[NA + AZ] - 0.02 ? 0 : A[NA + AZ] < A[AZ] - 0.02 ? 1 : this.poids > 0 ? 1 : 0;
    const q = beta + 0.01 - JAMBES[j0][2];
    this.ph = q - Math.floor(q);
    for (let a = 0; a < 2 * NA; a += NA) {
      if (A[a + PU] >= 0) { A[a + AC] = 1; A[a + AY] = A[a + VY]; } // (en l'air : il repart de là où il est)
      A[a + PU] = -1;
    }
  }
  // On s'arrête : le pied en l'air finit son pas sous le corps (un pas de recalage, du temps qu'il lui restait) ; on se
  // tiendra là où est le pied posé
  arreter(cad, beta) {
    const A = this.ap;
    let n = 0, zs = 0;
    for (let j = 0; j < 2; j++) {
      const a = NA * j;
      if (A[a + AC] > 0) { n++; zs += A[a + AZ]; continue; }
      const q = this.ph + JAMBES[j][2], u = (q - Math.floor(q) - beta) / (1 - beta), reste = (1 - (u < 0 ? 0 : u)) * (1 - beta) / Math.max(cad, 0.8);
      A[a + PU] = 0; A[a + PD] = reste < 0.14 ? 0.14 : reste > 0.32 ? 0.32 : reste; A[a + YL] = NaN;
      A[a + SX] = A[a + VX]; A[a + SZ] = A[a + VZ]; A[a + SH] = A[a + VH]; A[a + SY] = A[a + VY]; A[a + SL] = A[a + LV]; A[a + ST] = A[a + VT];
    }
    const z = n ? zs / n : 0;
    this.zRepos = z < -0.16 ? -0.16 : z > 0.2 ? 0.2 : z;
    this.tPas = 0;
  }

  // Un enfant change de jeu (s'asseoir, se relever, s'accroupir, sauter) : on garde la pose de l'image d'avant ; rend vrai
  // tant qu'il faut glisser de l'une à l'autre (lisserJeu, après la nouvelle pose)
  changeJeu(p, dt) {
    const jeu = p.jeu ? p.jeu.g : p.velo ? 'velo' : null;
    if (jeu !== this.jeuPrec) { if (this.jeuPrec !== undefined && dt > 0) this.tLisse = 0.4; this.jeuPrec = jeu; }
    if (!(this.tLisse > 0 && dt > 0)) return false;
    const o = this.o;
    for (let i = 0; i < o.length; i++) PREC[i].copy(o[i].quaternion);
    vPrec.copy(o[OS.bassin].position);
    return true;
  }
  lisserJeu(dt) {
    const o = this.o, k = 1 - Math.exp(-dt * 10);
    this.tLisse -= dt;
    for (let i = 0; i < o.length; i++) { q1.copy(o[i].quaternion); o[i].quaternion.copy(PREC[i]).slerp(q1, k); }
    v1.copy(o[OS.bassin].position); o[OS.bassin].position.copy(vPrec).lerp(v1, k);
  }

  /* ---------------------------------------------------------------- les jeux des enfants (ecole.js)
     p.jeu = { g, u, ... } : g le jeu, u sa phase (de 0 à 1) ; mg, md : où vont la main gauche et la main droite (repère du
     personnage, unités du modèle), ou null (ecole.js les calcule : tenir la main d'un autre dans la ronde, tourner la
     corde, la main dans celle de son parent). Longueurs à l'échelle des jambes de l'enfant (L : cuisse et tibia).
     - debout : marcher, courir (poseDebout), les mains où l'on veut ;
     - saut : sauter à pieds joints (la corde : J.corde, celle qu'on tourne soi-même) ; cloche : à cloche-pied (J.pied :
       1 le pied gauche, -1 le droit ; J.deux : on se reçoit sur les deux pieds, écartés, dans les cases doubles) ;
     - accroupi : J.v 'billes' (une main pousse la bille : J.k), 'sable' (les deux mains creusent), sinon les mains libres ;
     - balancoire : assis sur le siège (l'origine du groupe), les mains aux chaînes (J.cx : leur écart), J.p : de 0 les
       jambes repliées sous le siège à 1 tendues devant (on « pompe ») ; ressort : à califourchon sur le jeu à ressort,
       les pieds sur les repose-pieds, les mains aux poignées ; glisse : assis sur le toboggan, les jambes tendues, les
       bras en l'air (J.bras) ou aux bords ;
     - banc : assis (poseAssise), les jambes qui pendent se balancent, une main parle (J.parle, de 0 à 1) ;
     - tir : un coup de pied dans le ballon (J.u : l'élan, la frappe, l'accompagnement) ;
     - croise, dos : un adulte qui surveille, les bras croisés ou les mains dans le dos. */
  poseJeu(dt, p, t, va, sens, br) {
    const J = p.jeu, o = this.o, dm = this.m.dim, b = o[OS.bassin], g = J.g;
    if (g !== 'debout' && g !== 'tir' && g !== 'croise' && g !== 'dos' && g) this.ancre = false;
    const L = this.long[0] + this.long[1], yB0 = this.long[4], xh = dm.xh, k = L / 0.84;
    switch (g) {
      case 'saut': case 'cloche': {
        // en l'air pendant la part « air » du saut (une parabole), puis l'amorti à la réception, genoux pliés
        const u = J.u, air = J.air ?? 0.55, h = (J.h ?? 0.13) * k, enAir = u < air;
        const lift = enAir ? h * Math.sin(PI * u / air) : 0, c = enAir ? 0 : 0.07 * L * Math.sin(PI * (u - air) / (1 - air));
        b.position.set(0, yB0 - 0.02 * L - c + lift, 0);
        this.dos(0.06 + c * 1.5, 0.05 + c, 0.04 + c * 0.5, -0.08 - c, br);
        const pointe = enAir ? 0.4 * Math.sin(PI * u / air) : 0;
        if (g === 'saut' || J.deux) for (let j = 0; j < 2; j++) { const sg = JAMBES[j][1]; this.jambe(JAMBES[j][0], sg, sg * (xh + (J.deux ? 0.08 : 0.015)), CH + lift, 0.02, pointe, sg * 0.1); }
        else for (let j = 0; j < 2; j++) {
          // à cloche-pied : la jambe d'appui sous le corps, l'autre repliée derrière
          const sg = JAMBES[j][1];
          if (sg === (J.pied || 1)) this.jambe(JAMBES[j][0], sg, sg * (xh - 0.01), CH + lift, 0.03, pointe, sg * 0.08);
          else this.jambe(JAMBES[j][0], sg, sg * (xh + 0.01), CH + lift + 0.34 * L, -0.24 * L, 0.7, sg * 0.1);
        }
        const yb = b.position.y;
        if (g === 'cloche') { const d = 0.03 * Math.sin(TAU * u); for (let c0 = 0; c0 <= 3; c0 += 3) { const s = c0 ? -1 : 1; this.brasIK(c0, s * 0.4, yb + 0.24 + d, 0.08, s * 0.8, -0.6, -0.3, 1); } }
        else if (J.corde) {
          // sa corde à sauter : les mains tournent les poignées, un tour par saut
          const f = TAU * u + (J.dphi || 0);
          for (let c0 = 0; c0 <= 3; c0 += 3) { const s = c0 ? -1 : 1; this.brasIK(c0, s * 0.27, yb + 0.02 + 0.05 * Math.cos(f), 0.12 + 0.05 * Math.sin(f), s * 0.8, -0.6, -0.3, 1); }
        } else for (let c0 = 0; c0 <= 3; c0 += 3) { const s = c0 ? -1 : 1; this.brasIK(c0, s * 0.25, yb + 0.03, 0.12, s * 0.8, -0.6, -0.3, 1); }
        break;
      }
      case 'accroupi': {
        // accroupi, les cuisses presque à plat, penché en avant, les pieds écartés, les genoux devant
        const yS = CH + 0.42 * L + 0.02 + (J.dy || 0);
        b.position.set(0, yS, -0.08 * k);
        this.dos(0.35, 0.25, 0.15, -0.35 + (J.baisse || 0), br);
        for (let j = 0; j < 2; j++) { const sg = JAMBES[j][1]; this.jambe(JAMBES[j][0], sg, sg * (xh + 0.07), CH, 0.06, 0, sg * 0.25, 0); }
        if (J.v === 'billes') {
          const f = J.k || 0;
          this.brasIK(3, -0.05, 0.03 + 0.03 * (1 - f), 0.34 * k + 0.07 * f, -0.7, -0.3, -0.5, 1);
          this.brasIK(0, xh + 0.05, yS + 0.05, 0.28 * k, 0.8, -0.4, -0.5, 1);
        } else if (J.v === 'sable') {
          const s1 = Math.sin(t * 5.2 + (J.dphi || 0));
          this.brasIK(3, -0.08, 0.04 + 0.1 * Math.max(0, s1), 0.33 * k, -0.7, -0.3, -0.5, 1);
          this.brasIK(0, 0.09, 0.04 + 0.1 * Math.max(0, -s1), 0.3 * k, 0.7, -0.3, -0.5, 1);
        }
        break;
      }
      case 'balancoire': case 'ressort': case 'glisse': {
        // assis sur le jeu, dont le siège est l'origine du groupe (ecole.js le pose et le fait bouger)
        const pp = g === 'balancoire' ? J.p : 0;
        b.position.set(0, 0.1, -0.02);
        if (g === 'balancoire') this.dos(-0.12 - 0.25 * pp, 0.06 - 0.06 * pp, 0.05 - 0.05 * pp, 0.05 + 0.18 * pp, br);
        else if (g === 'ressort') this.dos(0.02 + (J.k || 0) * 0.12, 0.05, 0.04, -0.05, br);
        else this.dos(-0.3, 0.12, 0.1, 0.12, br);
        for (let j = 0; j < 2; j++) {
          const sg = JAMBES[j][1];
          if (g === 'balancoire') this.jambe(JAMBES[j][0], sg, sg * (xh + 0.02), mix(0.05 - 0.8 * L, 0.0 - 0.1 * L, pp), mix(0.04, 0.92 * L, pp), mix(0.25, -0.25, pp), sg * 0.06, 0.7);
          else if (g === 'ressort') this.jambe(JAMBES[j][0], sg, sg * (xh + 0.1), 0.06 - 0.55 * L, 0.24 * k, 0, sg * 0.15, 0.3);
          else this.jambe(JAMBES[j][0], sg, sg * (xh + 0.03), 0.07, 0.93 * L, -0.35, sg * 0.1, 0.5);
        }
        for (let c0 = 0; c0 <= 3; c0 += 3) {
          const s = c0 ? -1 : 1;
          if (g === 'balancoire') this.brasIK(c0, s * J.cx, 0.62, 0.01, s * 0.8, -0.2, -0.6, 1);
          else if (g === 'ressort') this.brasIK(c0, s * 0.09, 0.42, 0.25 * k, s * 0.8, -0.5, -0.3, 1);
          else if (J.bras) this.brasIK(c0, s * 0.26, 0.98, 0.12, s * 0.8, 0.2, -0.4, 1);
          else this.brasIK(c0, s * 0.25, 0.08, 0.06, s * 0.8, -0.5, -0.4, 1);
        }
        break;
      }
      case 'banc': {
        // assis : les jambes qui pendent se balancent l'une après l'autre ; une main accompagne ce qu'on raconte
        this.poseAssise(br, p);
        const s = this.m.echelle, gr = this.m.groupe, yP = (((p.y0) || 0) - gr.position.y) / s + CH, yb = b.position.y;
        for (let j = 0; j < 2; j++) { const sg = JAMBES[j][1]; this.jambe(JAMBES[j][0], sg, sg * (xh + 0.04), yP, 0.3 + 0.14 * Math.sin(t * 2.6 + sg * 1.3 + (J.dphi || 0)), 0.2, sg * 0.12, 0.6); }
        if (J.parle > 0.01) this.brasIK(3, -0.1 + 0.04 * Math.sin(t * 4.3), yb + 0.3 + 0.05 * Math.sin(t * 6.1), 0.27, -0.7, -0.5, -0.4, J.parle);
        break;
      }
      case 'tir': {
        // l'élan (la jambe droite part en arrière), la frappe, l'accompagnement (le pied monte devant), le retour
        this.poseDebout(dt, p, va, sens, br);
        const u = J.u, e = entre(0, 0.35, u) * (1 - entre(0.35, 0.5, u)), f = entre(0.35, 0.55, u) * (1 - entre(0.75, 1, u));
        const z = mix(mix(0.02, -0.28 * k, e), 0.5 * k, f), y = CH + mix(0.18 * L * e, 0.3 * L, f);
        b.rotation.x -= 0.15 * f; this.reperes();
        this.jambe(OS.cuisseG, 1, xh + 0.02, CH, 0.04, 0, 0.1);
        this.jambe(OS.cuisseD, -1, -xh, y, z, mix(0.3 * e, -0.2, f), -0.05);
        o[OS.brasG].rotation.set(-0.5 * f, 0, 0.6 + 0.4 * f);
        break;
      }
      case 'croise': case 'dos': {
        this.poseDebout(dt, p, va, sens, br);
        const yb = b.position.y;
        if (g === 'croise') { this.brasIK(0, -0.11, yb + 0.37, 0.16, 1, -0.4, 0.2, 1); this.brasIK(3, 0.11, yb + 0.35, 0.19, -1, -0.4, 0.2, 1); }
        else { this.brasIK(0, 0.05, yb + 0.03, -0.17, 1, -0.2, -0.6, 1); this.brasIK(3, -0.05, yb + 0.05, -0.18, -1, -0.2, -0.6, 1); }
        break;
      }
      default: this.poseDebout(dt, p, va, sens, br); // debout
    }
    // les mains où ecole.js les veut (la ronde, la corde qu'on tourne, la main dans celle d'un autre)
    if (J.mg) this.brasIK(0, J.mg[0], J.mg[1], J.mg[2], 0.8, -0.5, -0.3, J.wg ?? 1);
    if (J.md) this.brasIK(3, J.md[0], J.md[1], J.md[2], -0.8, -0.5, -0.3, J.wd ?? 1);
  }

  // le dos d'un enfant qui joue : bassin, ventre, poitrine, tête penchés (en avant : positif), le regard en plus
  dos(pb, pv, pp, pt, br) {
    const o = this.o;
    o[OS.bassin].rotation.set(pb, 0, 0.02 * this.poids);
    o[OS.ventre].rotation.set(pv + br * 0.3, this.ry * 0.12, 0);
    o[OS.poitrine].rotation.set(pp - br + this.rp * 0.12, this.ry * 0.22, 0);
    o[OS.tete].rotation.set(pt + this.rp * 0.85, this.ry * 0.66, 0);
    this.reperes();
  }

  /* ---------------------------------------------------------------- assis sur un banc ou une chaise */
  poseAssise(br, p) {
    // (p.y0 : la hauteur du sol sous la chaise ; les terrasses et les bancs du village du château sont sur son plateau)
    const o = this.o, g = this.m.groupe, s = this.m.echelle, dm = this.m.dim, y0 = (p && p.y0) || 0;
    const yB = (y0 + ((p && p.siege) || 0.46) + 0.1 - g.position.y) / s + 0.1, yP = (y0 - g.position.y) / s + DIM.cheville;
    o[OS.bassin].position.set(0, yB, -0.02);
    o[OS.bassin].rotation.set(-0.14, 0, 0.02 * this.poids);
    o[OS.ventre].rotation.set(0.1 + br * 0.3, this.ry * 0.12, 0);
    o[OS.poitrine].rotation.set(0.08 - br + this.rp * 0.12, this.ry * 0.22, -0.02 * this.poids);
    o[OS.tete].rotation.set(-0.02 + this.rp * 0.85, this.ry * 0.66, 0);
    this.reperes();
    for (let j = 0; j < 2; j++) { const sg = JAMBES[j][1]; this.jambe(JAMBES[j][0], sg, sg * (dm.xh + 0.04), yP, 0.42 + (sg * this.poids > 0 ? 0.06 : 0), 0, sg * 0.12, 0.6); }
    // mains posées sur les cuisses ; au bureau (p.clavier), au travail : poseClavier
    if (p && p.clavier) { this.F[2] = (y0 + 0.82 - g.position.y) / s; this.F[3] = yB; this.poseClavier(p); return; }
    this.brasIK(0, dm.xh + 0.03, yB + 0.06, 0.24, 0.6, -0.4, -1, 1);
    this.brasIK(3, -dm.xh - 0.03, yB + 0.06, 0.24, -0.6, -0.4, -1, 1);
    o[OS.mainG].rotation.set(-0.5, 0, 0.3); o[OS.mainD].rotation.set(-0.5, 0, -0.3);
  }

  /* ---------------------------------------------------------------- au bureau (p.clavier : assis devant un clavier)
     On travaille : on tape (penché vers l'écran, les mains qui sautillent sur les touches, par rafales), on prend la
     souris (la main droite à droite du clavier, qui glisse), on lit (plus penché, les mains posées), on s'adosse un moment
     (pas le héros, au portable : le joueur s'en sert). Un état tiré au hasard toutes les 3 à 11 s, les poses fondues l'une
     dans l'autre. p.parle (vrai, ou de 0 à 1) : on parle au casque ou au téléphone, la tête hoche et tourne, la main
     gauche fait des gestes, la droite reste sur la souris. Le clavier : à 0,82 m du sol, à p.clavierZ (m) devant soi (par
     défaut : les poignets à 0,44 m, le clavier des postes de Solumatic à 0,5 m ; le portable du héros, plus loin). yC : sa hauteur, repère du personnage. */
  poseClavier(p) {
    const dt = this.F[0], t = this.F[1], yC = this.F[2], yB = this.F[3], s = this.m.echelle;
    const o = this.o, dm = this.m.dim, heros = !!(this.m.traits && this.m.traits.heros), B = this.bur || (this.bur = new Float64Array(16));
    const kz = p.clavierZ != null ? p.clavierZ / s : heros ? 0.62 : 0.46;
    // B : [état, minuteur, poids de taper, de la souris, de lire, d'adossé, de parler, phase de la rafale, rafale]
    if (dt === 0 || (B[1] -= dt) <= 0) {
      const r = Math.random();
      B[0] = r < 0.46 ? 0 : r < 0.72 ? 1 : r < 0.88 || heros ? 2 : 3; B[1] = 3 + Math.random() * 8;
      if (dt === 0) for (let k = 2; k < 6; k++) B[k] = k - 2 === B[0] ? 1 : 0;
    }
    const pa = p.parle === true ? 1 : +p.parle || 0, kk = dt === 0 ? 1 : 1 - Math.exp(-dt * 3);
    for (let k = 0; k < 4; k++) B[2 + k] += ((B[0] === k ? 1 : 0) - B[2 + k]) * kk;
    B[6] += (pa - B[6]) * (dt === 0 ? 1 : 1 - Math.exp(-dt * 4));
    const wT = B[2], wS = B[3], wL = B[4], wA = B[5], wP = B[6];
    // la rafale : on tape par à-coups (une enveloppe lente), chaque main à son rythme
    B[7] += dt * (0.6 + 0.5 * Math.sin(t * 0.37 + this.resp));
    const raf = wT * Math.max(0, Math.sin(B[7] * 2.1) * 1.3 - 0.2);
    // le buste : penché vers l'écran pour taper, davantage pour lire, en arrière adossé
    const pen = 0.12 * wT + 0.1 * wS + 0.2 * wL - 0.1 * wA, penP = 0.1 * wT + 0.08 * wS + 0.15 * wL - 0.12 * wA;
    o[OS.ventre].rotation.x += pen; o[OS.poitrine].rotation.x += penP;
    // (le regard reste sur l'écran ; en parlant, la tête hoche et tourne un peu, le buste suit : une écriture par os)
    let tx = 0.06 * wL - 0.06 * wA - 0.6 * this.rp * (1 - wA), ty = -this.ry * 0.45 * (1 - wA), tz = 0;
    if (wP > 0.01) {
      tx += wP * (0.05 * Math.sin(t * 3.3) + 0.03 * Math.sin(t * 7.1 + 1)); ty += wP * 0.16 * Math.sin(t * 0.8 + this.resp); tz = wP * 0.05 * Math.sin(t * 1.3);
      o[OS.poitrine].rotation.y += wP * 0.05 * Math.sin(t * 0.8 + this.resp);
    }
    { const r = o[OS.tete].rotation; r.set(r.x + tx, r.y + ty, r.z + tz); }
    this.reperes();
    // la main droite : sur le clavier, ou sur la souris (aussi en parlant et adossé)
    const surSouris = Math.min(1, wS + wA + wP);
    const tapD = raf * 0.012 * Math.max(0, Math.sin(t * 19.3 + 1.1)), tapG = raf * 0.012 * Math.max(0, Math.sin(t * 17.1 + 2.7));
    const xd0 = -0.13 + 0.012 * Math.sin(t * 4.1) * wT, xd = xd0 + (-0.33 + 0.02 * Math.sin(t * 1.3) - xd0) * surSouris;
    const yd = yC + tapD + (-0.015 - tapD) * surSouris, zd = kz + (-0.03 + 0.015 * Math.sin(t * 1.7)) * surSouris;
    this.brasIK(3, xd, yd, zd, -0.7, -0.5, -0.6, 1);
    o[OS.mainD].rotation.set(0.25, 0, -0.2 + 0.15 * surSouris);
    // la main gauche : sur le clavier ; posée sur la cuisse, adossé ; des gestes, en parlant (par moments)
    const geste = wP * (0.55 + 0.45 * Math.sin(t * 0.9 + this.resp * 2)), cuisse = wA * (1 - geste);
    let xg = 0.13 + 0.012 * Math.sin(t * 3.7) * wT, yg = yC + tapG, zg = kz;
    xg += (dm.xh + 0.05 - xg) * cuisse; yg += (yB + 0.07 - yg) * cuisse; zg += (0.3 - zg) * cuisse;
    xg += (0.12 + 0.05 * Math.sin(t * 1.7) - xg) * geste; yg += (yC + 0.12 + 0.05 * Math.sin(t * 2.9) - yg) * geste; zg += (kz - 0.14 + 0.03 * Math.sin(t * 2.3) - zg) * geste;
    this.brasIK(0, xg, yg, zg, 0.7, -0.5, -0.6, 1);
    o[OS.mainG].rotation.set(0.25 - 0.75 * cuisse - 0.6 * geste, 0.9 * geste, 0.2 + 0.1 * cuisse + 0.2 * geste);
  }

  /* ---------------------------------------------------------------- au volant (tracteur ou van) */
  poseConduite(dt, p, t, br) {
    const o = this.o, g = this.m.groupe, s = this.m.echelle, dm = this.m.dim, gp = g.position;
    // braquage déduit du mouvement du tracteur (h' = v / 2,3 x tan(braquage)) si main.js ne le donne pas
    const hp = (g.parent.rotation.y + (g.parent.parent ? g.parent.parent.rotation.y : 0));
    if (this.conduite && dt > 0) {
      const om = angle(hp - this.hp) / dt, vx = (p.pos.x - this.px) / dt, vz = (p.pos.z - this.pz) / dt;
      const vt = vx * Math.sin(hp) + vz * Math.cos(hp);
      if (Math.abs(vt) > 0.4) this.braq += (Math.atan(om * 2.3 / vt) - this.braq) * kl(dt, 10);
      else this.braq += (0 - this.braq) * kl(dt, 1);
      this.lat += (borne(om * vt, -8, 8) - this.lat) * kl(dt, 4);
      this.vt = vt;
    } else { this.braq = 0; this.lat = 0; this.vt = 0; }
    this.hp = hp; this.px = p.pos.x; this.pz = p.pos.z;
    const vol = p.volant ?? this.braq;
    const sec = Math.sin(t * 19) * 0.006 * Math.min(1, Math.abs(this.vt || 0) / 4);
    const roul = borne(this.lat * 0.012, -0.12, 0.12);

    const P = p.poste || POSTE_TRACTEUR;
    const yB = (P.assise - (p.creux || 0) - gp.y) / s + 0.1 + sec, yP = (P.plancher - gp.y) / s + DIM.cheville;
    o[OS.bassin].position.set(0, yB, -0.03);
    o[OS.bassin].rotation.set(-0.12, 0, roul * 0.3);
    o[OS.ventre].rotation.set(0.1 + br * 0.3, this.ry * 0.12, roul * 0.5);
    o[OS.poitrine].rotation.set(0.1 - br, this.ry * 0.2 + vol * 0.12, roul * 0.4);
    o[OS.tete].rotation.set(0.0 + this.rp * 0.85, this.ry * 0.66 + vol * 0.45, -roul * 1.2);
    this.reperes();
    for (let j = 0; j < 2; j++) { const sg = JAMBES[j][1]; this.jambe(JAMBES[j][0], sg, sg * (dm.xh + 0.05), yP, 0.5, 0, sg * 0.1, 0.5); }
    // mains sur le volant (centre et rayon dans le repère du véhicule), qui tournent avec lui
    const cx = (P.volant.x - gp.x) / s, cy = (P.volant.y - gp.y) / s, cz = (P.volant.z - gp.z) / s - 0.025, R = P.rayon / s;
    // plan de la jante : vertical pour le tracteur (prise d'origine) ; incliné pour le van (son « midi » monte et s'éloigne,
    // les doigts passent la jante vers l'avant et le bas)
    const inc = P.inclinaison, uy = inc === undefined ? 1 : -Math.sin(inc), uz = inc === undefined ? 0 : Math.cos(inc);
    const fy = inc === undefined ? 0 : -Math.cos(inc), fz = inc === undefined ? 1 : -Math.sin(inc);
    for (let c = 0; c <= 3; c += 3) {
      const sg = c === 0 ? 1 : -1, a = sg * 1.2 + vol * 1.8;
      const gx = cx + Math.sin(a) * R, gy = cy + Math.cos(a) * R * uy, gz = cz + Math.cos(a) * R * uz;
      // prise : les doigts traversent la jante (vers l'avant et le moyeu), la paume tournée vers le moyeu
      v2.set(-Math.sin(a), -Math.cos(a) * uy, -Math.cos(a) * uz);   // vers le moyeu
      ey.set(v2.x * 0.35, v2.y * 0.35 + fy, v2.z * 0.35 + fz).normalize(); // direction des doigts
      v2.addScaledVector(ey, -v2.dot(ey)).normalize();
      ex.copy(v2).multiplyScalar(-sg);                                // paume = -x (gauche) ou +x (droite)
      ey.negate();                                                    // les doigts sont le -y de la main
      ez.crossVectors(ex, ey);
      qTel.setFromRotationMatrix(mR.makeBasis(ex, ey, ez));
      // poignet = prise moins la position de la paume dans la main
      v1.set(gx, gy, gz).addScaledVector(ex, sg * 0.02).addScaledVector(ey, 0.085);
      this.brasIK(c, v1.x, v1.y, v1.z, sg * 0.8, -0.6, -0.3, 1);
      this.mainVers(c, qTel, 1);
    }
  }

  /* ---------------------------------------------------------------- monter dans un véhicule, en descendre, temps par temps
     (gestes.js : appuis) : les pieds posés sur le sol, les marches, les barreaux, le plancher, les mains sur les poignées ;
     le bassin jamais plus haut que ce que les pieds posés permettent : le corps ne monte que quand la jambe d'en haut
     pousse et que celle d'en bas quitte sa marche (Teddy, 25/11/2026 : « on dirait qu'il fait du toboggan »).
     A (repère du personnage, Float64Array) : [0] poids des jambes posées, [1] buste penché, [2] poids du bassin retenu,
     puis chaque pied (x, y de la semelle, z, tangage, lacet ; gauche à 3, droit à 8) et chaque main (x, y, z du poignet,
     poids ; gauche à 13, droite à 17). */
  poseAppuis(A) {
    const o = this.o, dm = this.m.dim, wj = A[0], pen = A[1], L1 = this.long[0], L2 = this.long[1];
    if (pen) { o[OS.ventre].rotation.x += pen * 0.55; o[OS.poitrine].rotation.x += pen * 0.45; o[OS.tete].rotation.x -= pen * 0.55; }
    if (wj > 0.001 && A[2] > 0.001) {
      const bp = o[OS.bassin].position, Lm = (L1 + L2) * 0.975;
      let yb = bp.y;
      for (let j = 0; j < 2; j++) {
        // la hanche au plus haut pour que la jambe atteigne sa cheville (raccordé sans cassure sur 3 cm)
        const k = 3 + 5 * j, dx = A[k] - bp.x - JAMBES[j][1] * dm.xh, dz = A[k + 2] - bp.z;
        const haut = A[k + 1] + CH + Math.sqrt(Math.max(0.0025, Lm * Lm - dx * dx - dz * dz)) - DIM.yHanche;
        const h = Math.max(0.03 - Math.abs(yb - haut), 0) / 0.03;
        yb = Math.min(yb, haut) - h * h * 0.0075;
      }
      bp.y += (yb - bp.y) * wj * A[2];
    }
    this.reperes();
    if (wj > 0.001) for (let j = 0; j < 2; j++) { const k = 3 + 5 * j; this.jambeW(JAMBES[j][0], JAMBES[j][1], A[k], A[k + 1] + CH, A[k + 2], A[k + 3], A[k + 4], wj); }
    if (A[16] > 0.01) this.brasIK(0, A[13], A[14], A[15], 0.8, -0.45, -0.5, A[16]);
    if (A[20] > 0.01) this.brasIK(3, A[17], A[18], A[19], -0.8, -0.45, -0.5, A[20]);
  }
  // une jambe (jambe) mélangée à la pose déjà posée, de w
  jambeW(i, sg, x, y, z, tangage, lacet, w) {
    const o = this.o;
    if (w >= 0.999) { this.jambe(i, sg, x, y, z, tangage, lacet); return; }
    for (let k = 0; k < 3; k++) FK[k].copy(o[i + k].quaternion);
    this.jambe(i, sg, x, y, z, tangage, lacet);
    for (let k = 0; k < 3; k++) { q1.copy(o[i + k].quaternion); o[i + k].quaternion.copy(FK[k]).slerp(q1, w); }
  }

  /* ---------------------------------------------------------------- monter dans un véhicule, en descendre ; s'asseoir sur une
     chaise, se lever (gestes.js). p.transition : 0 debout, 1 assis (au volant ou sur la chaise) ; les deux poses sont
     calculées puis mélangées os par os. Les mains ne prennent le volant qu'à la fin (sa position suppose le personnage
     déjà tourné vers l'avant) ; on se baisse pour passer. */
  poseTransition(dt, p, t, br, conduite) {
    const o = this.o, w = p.transition, n = o.length;
    this.poseDebout(dt, p, 0, 1, br, true);
    for (let i = 0; i < n; i++) MEMO[i].copy(o[i].quaternion);
    vMemo.copy(o[OS.bassin].position);
    // (sur une chaise : la pose assise de p, ses mains au clavier comprises (Solumatic) : elles y arrivent à la fin)
    if (conduite) this.poseConduite(dt, p, t, br); else this.poseAssise(br, p);
    const wb = entre(0.8, 1, w);
    for (let i = 0; i < n; i++) { q1.copy(o[i].quaternion); o[i].quaternion.copy(MEMO[i]).slerp(q1, BRAS.includes(i) ? wb : w); }
    v1.copy(o[OS.bassin].position); o[OS.bassin].position.copy(vMemo).lerp(v1, w);
    const baisse = Math.sin(PI * w) * (p.baisse ?? 0.3);
    o[OS.ventre].rotation.x += baisse * 0.6; o[OS.poitrine].rotation.x += baisse * 0.5; o[OS.tete].rotation.x -= baisse * 0.5;
  }

  // Servir : S = { t, duree }. On lève le verre et la bouteille, on verse, on range la bouteille, on tend le verre ;
  // à 80 % le verre passe à l'autre (main.js), puis les bras redescendent.
  poseService(S, yB, w) {
    const A = accessoires(this.m);
    if (!S) { A.bouteille.visible = false; A.verre.visible = false; return; }
    const u = borne(S.t / S.duree, 0, 1), wg = entre(0, 0.1, u) * (1 - entre(0.84, 1, u)) * w;
    const tend = entre(0.6, 0.78, u), verse = entre(0.13, 0.22, u) * (1 - entre(0.5, 0.58, u));
    // le verre, main gauche : devant la poitrine, puis tendu
    vG.set(0.07 - 0.05 * tend, yB + 0.27 + 0.09 * tend, 0.33 + 0.15 * tend);
    A.verre.visible = u < 0.8 && wg > 0.05; A.verre.position.copy(vG); A.verre.rotation.set(0, 0, 0);
    A.vin.scale.y = Math.max(0.02, entre(0.2, 0.52, u));
    this.brasIK(0, vG.x + 0.035, vG.y + 0.01, vG.z - 0.06, 0.7, -0.7, -0.2, wg);
    // la bouteille, main droite : au repos contre soi, penchée au-dessus du verre pendant qu'on verse, puis rangée
    const rz = -0.35 - 1.55 * verse, mx = -Math.sin(rz) * 0.3, my = Math.cos(rz) * 0.3; // goulot dans le repère de la bouteille tournée
    vB.set(-0.12, yB + 0.16, 0.26);
    v2.set(vG.x - mx, vG.y + 0.17 - my, vG.z + 0.01);
    vB.lerp(v2, verse);
    A.bouteille.visible = wg > 0.05 && u < 0.66; A.bouteille.position.copy(vB); A.bouteille.rotation.set(0, 0, rz);
    // poignet : sur le corps de la bouteille (un tiers de sa hauteur), décalé vers l'extérieur
    v1.set(vB.x - Math.sin(rz) * 0.1 - 0.04, vB.y + Math.cos(rz) * 0.1 - 0.03, vB.z - 0.05);
    this.brasIK(3, v1.x, v1.y, v1.z, -0.7, -0.7, -0.2, wg * (1 - entre(0.6, 0.68, u)));
  }

  // Boire : p.tVerre (s depuis qu'on a reçu le verre) ; on le reçoit, on trinque (« Santé ! »), on boit, on le baisse
  poseBoire(p, yB, w) {
    const A = accessoires(this.m), t = p.tVerre || 0, o = this.o;
    if (!(p.verre > 0)) { A.verre.visible = false; return; }
    const sante = entre(0.4, 1.0, t) * (1 - entre(1.5, 1.9, t)), boit = entre(1.6, 2.1, t) * (1 - entre(3.3, 3.8, t));
    const baisse = entre(3.4, 4.0, t);
    vG.set(-0.05, yB + 0.38, 0.42);                                   // reçu, bras tendu
    vG.lerp(v1.set(-0.1, yB + 0.62, 0.34), sante);                    // levé pour trinquer
    vG.lerp(v1.set(-0.03, yB + 0.64, 0.17), boit);                    // au bord des lèvres
    vG.lerp(v1.set(-0.09, yB + 0.33, 0.24), baisse * (1 - boit));     // redescendu, vide
    A.verre.visible = w > 0.05; A.verre.position.copy(vG); A.verre.rotation.set(-1.15 * boit, 0, 0);
    A.vin.scale.y = Math.max(0.02, 1 - entre(1.9, 3.3, t));
    this.brasIK(3, vG.x - 0.035, vG.y + 0.01, vG.z - 0.06, -0.7, -0.7, -0.2, w);
    o[OS.tete].rotation.x -= 0.22 * boit * w;                         // la tête part un peu en arrière en buvant
  }

  /* ---------------------------------------------------------------- à genoux pour caresser le chien (gestes.js : caresser)
     C = { x, y, z, w } : où va la main droite (repère du personnage), w de 0 (debout) à 1. Le genou droit à terre, le pied
     sur la pointe ; le pied gauche à plat devant, le genou levé ; le buste penché vers le chien ; la main gauche posée sur
     le genou gauche. Mélangée à la pose debout. */
  poseCaresse(C) {
    const o = this.o, dm = this.m.dim, w = C.w, b = o[OS.bassin];
    b.position.y = mix(b.position.y, 0.53, w); b.position.z = mix(b.position.z, -0.06, w);
    b.rotation.set(mix(b.rotation.x, 0.1, w), mix(b.rotation.y, 0.12, w), b.rotation.z * (1 - w));
    o[OS.ventre].rotation.x = mix(o[OS.ventre].rotation.x, 0.3, w);
    o[OS.poitrine].rotation.x = mix(o[OS.poitrine].rotation.x, 0.24, w);
    this.reperes();
    this.jambeW(OS.cuisseG, 1, dm.xh + 0.05, CH, 0.32, 0, 0.12, w);
    this.jambeW(OS.cuisseD, -1, -dm.xh - 0.02, 0.13, -0.36, 1.15, -0.08, w);
    this.brasIK(3, C.x, C.y, C.z, -0.7, -0.5, -0.5, w);
    this.brasIK(0, dm.xh + 0.08, 0.47, 0.34, 0.6, -0.4, -1, w);
  }

  /* ---------------------------------------------------------------- à table (portes.js : les portes ouvertes)
     Après la pose assise (ou la transition pour s'asseoir, se lever) : p.table = { h, tM, uM } : la hauteur du plateau
     au-dessus du sol (le bord de la table à une trentaine de centimètres devant soi, l'assiette au-delà), la prochaine
     bouchée, celle qu'on porte à la bouche. Les avant-bras posés sur la table ; de temps en temps, la main gauche porte
     une bouchée de l'assiette à la bouche (la main droite reste posée, ou tient le verre qu'on lui sert : poseBoire,
     après ; en parlant, la main gauche accompagne : vivre, après). En s'asseyant ou en se levant, les jambes passent
     par-dessus le banc (les cuisses levées au milieu du geste). Assis à table, ni téléphone ni attitude au repos. */
  poseTable(p) {
    const T = p.table, o = this.o, g = this.m.groupe, s = this.m.echelle, dt = this.F[0], tr = p.transition, w = tr != null ? tr : 1;
    this.repos = 0; this.envie = 0;
    if (tr != null) { q2.setFromAxisAngle(AXE_X, -0.95 * Math.sin(PI * w)); o[OS.cuisseG].quaternion.premultiply(q2); o[OS.cuisseD].quaternion.premultiply(q2); }
    const wb = entre(0.8, 1, w);
    if (wb < 0.001) return;
    this.reperes();
    const yB = o[OS.bassin].position.y, yT = ((p.y0 || 0) + T.h - g.position.y) / s;
    if (T.uM < 0 && (T.tM -= dt) <= 0) { T.uM = 0; T.tM = 4 + Math.random() * 8; }
    let m = 0;
    if (T.uM >= 0) { T.uM += dt; m = entre(0, 0.45, T.uM) * (1 - entre(1.05, 1.55, T.uM)); if (T.uM > 1.6) T.uM = -1; }
    this.brasIK(0, 0.14 - 0.1 * m, yT + 0.045 + (yB + 0.58 - yT - 0.045) * m, 0.43 - 0.26 * m, 0.8, -0.6, -0.3, wb);
    this.brasIK(3, -0.15, yT + 0.04, 0.41, -0.8, -0.6, -0.3, wb);
    if (wb > 0.99) { o[OS.mainG].rotation.set(0.15 - 0.9 * m, 0.25, 0.3); o[OS.mainD].rotation.set(0.15, -0.25, -0.3); }
  }

  /* ---------------------------------------------------------------- danser (portes.js : la soirée ; main.js : le joueur)
     Après la pose debout, qu'elle remplace : p.danse = { s, b, a, d, sc, sp, k } : le style voulu (DANSES) ; le battement,
     en temps (il avance avec la musique : portes.js) ; l'ampleur (de 0 à 1,3 : on la monte en commençant) ; la distance du
     partenaire (m, en couple) ; le style montré, le précédent et le passage de l'un à l'autre (0,45 s : on glisse d'un pas
     à l'autre). Les pieds restent posés, écartés (sauf les pas et les sauts) ; le bassin plie sur chaque temps et passe
     d'un pied sur l'autre tous les deux temps, le buste répond, la tête hoche. 0 se balancer (les avant-bras devant, qui
     suivent) ; 1 des pas sur place (le pied du temps se lève, les bras balancent) ; 2 les bras en l'air, les mains qui
     ondulent ; 3 en couple, face à face, les deux mains dans celles de l'autre ; 4 taper dans ses mains, sur chaque temps
     (on regarde danser) ; 5 sauter à pieds joints sur chaque temps, les bras en l'air (les enfants). En dansant, ni
     téléphone ni attitude au repos. */
  poseDanse(p, br) {
    const D = p.danse, o = this.o, dm = this.m.dim, LG = this.long, b = o[OS.bassin], dt = this.F[0];
    this.repos = 0; this.envie = 0;
    if (D.s !== D.sc) { D.sp = D.sc; D.sc = D.s; D.k = dt > 0 ? 0 : 1; }
    if (dt > 0 && D.k < 1) D.k = Math.min(1, D.k + dt / 0.45);
    const kk = D.k * D.k * (3 - 2 * D.k), s1 = D.sc, s0 = D.sp, A = D.a, bt = D.b, i = Math.floor(bt), u = bt - i, pair = i & 1;
    const k = (LG[0] + LG[1]) / 0.84, xh = dm.xh, plie = 0.5 + 0.5 * Math.cos(TAU * u), cote = Math.sin(PI * bt);
    const amp = mix(s0 === 4 ? 0.45 : 1, s1 === 4 ? 0.45 : 1, kk), wS = mix(s0 === 5 ? 1 : 0, s1 === 5 ? 1 : 0, kk), wP = mix(s0 === 1 ? 1 : 0, s1 === 1 ? 1 : 0, kk);
    const saut = u < 0.42 ? Math.sin(PI * u / 0.42) * wS : 0, lift = saut * 0.11 * k * A;
    const yb = LG[4] - 0.015 - mix(0.038 * plie, (1 - saut) * 0.05 * plie, wS) * k * A * amp + lift;
    const roul = -0.07 * cote * A * amp, lac = 0.1 * Math.sin(PI * bt + 0.6) * A * amp;
    b.position.set(0.045 * k * cote * A * amp, yb, 0);
    b.rotation.set(0.04 + 0.05 * plie * A * amp, lac, roul);
    o[OS.ventre].rotation.set(0.04 + br * 0.3, -lac * 0.6 + this.ry * 0.12, -roul * 0.7);
    o[OS.poitrine].rotation.set(0.03 - br + this.rp * 0.12, -lac * 0.5 + this.ry * 0.22, -roul * 0.5 + 0.04 * cote * A);
    o[OS.tete].rotation.set(-0.04 + 0.07 * plie * A * amp + this.rp * 0.85, this.ry * 0.66, 0.06 * cote * A * amp);
    this.reperes();
    JB[5] = 0;
    for (let j = 0; j < 2; j++) {
      const sg = JAMBES[j][1], l = pair === j ? Math.sin(PI * u) * wP : 0;
      this.jambe(JAMBES[j][0], sg, sg * (xh + 0.07 * k), CH + lift + 0.09 * k * l * A, 0.02 + 0.05 * l * A, saut * 0.35 + 0.25 * l, sg * 0.12);
    }
    // les mains : la cible de chaque style (DQ : ce qu'en lit mainDanse), celle d'avant et la nouvelle, mêlées
    DQ[0] = yb; DQ[1] = bt; DQ[2] = plie; DQ[3] = cote; DQ[4] = A; DQ[5] = pair; DQ[6] = Math.min(0.48, Math.max(0.2, (D.d || 0.8) * 0.5 / this.m.echelle - 0.02));
    for (let c = 0; c <= 3; c += 3) {
      mainDanse(c, s1, 0, kk); if (kk < 1) mainDanse(c, s0, 6, 1 - kk);
      if (kk < 1) for (let n = 0; n < 6; n++) DM[n] += DM[6 + n];
      this.brasIK(c, DM[0], DM[1], DM[2], DM[3], DM[4], DM[5], 1);
    }
    o[OS.mainG].rotation.set(-0.2, 0.1, 0.15); o[OS.mainD].rotation.set(-0.2, -0.1, -0.15);
  }

  /* ---------------------------------------------------------------- à vélo (velos.js)
     p.velo : la pose demandée (indices VL), dans le repère du vélo penché, en mètres ; le personnage est posé à son origine,
     sans rotation. Assis sur la selle, le buste penché juste ce qu'il faut pour que les mains tiennent le cintre (un angle
     calculé : un vélo de ville se conduit droit, un vélo de course couché sur le cintre), les pieds sur les pédales qui
     tournent (la cheville suit la pédale ; le pied pointe vers le bas en bas du coup de pédale, le talon descend en haut),
     les mains aux poignées, le regard devant. En danseuse : debout sur les pédales, le bassin au-dessus du pédalier, qui
     balance du côté de la pédale qui descend. Pied à terre : glissé devant la selle, le pied gauche au sol, le droit sur la
     pédale haute, le corps droit quand le vélo penche. Une jambe ne tire jamais : le bassin descend s'il le faut. */
  poseVelo(p, br) {
    const o = this.o, V = p.velo, k = 1 / this.m.echelle, dm = this.m.dim;
    if (!this.colonne) { this.colonne = o[OS.ventre].position.y + o[OS.poitrine].position.y + o[OS.brasG].position.y; this.epaule = Math.abs(o[OS.brasG].position.x); }
    const dan = V[VL.danseuse], pied = V[VL.pied], th = V[VL.mani];
    // le bassin : sur la selle ; en danseuse, au-dessus des pédales ; pied à terre, glissé devant
    const bal = Math.sin(th) * 0.05 * dan;
    let bx = V[VL.selle] * k + bal, by = V[VL.selle + 1] * k + 0.105 + 0.12 * dan - 0.06 * pied, bz = V[VL.selle + 2] * k - 0.035 + 0.1 * dan + 0.2 * pied;
    // les chevilles : la plante du pied sur la pédale (ou le pied gauche au sol), le pied penché selon le tour de pédale
    for (let j = 0; j < 2; j++) {
      const P = j ? VL.pedD : VL.pedG, phi = j ? th : th + PI, tg = 0.21 + 0.14 * Math.cos(phi), c = Math.cos(tg), s = Math.sin(tg);
      let ax = V[P] * k, ay = V[P + 1] * k + 0.016 * k + CH * c + 0.11 * s, az = V[P + 2] * k + CH * s - 0.11 * c, a = tg;
      if (j === 0 && pied > 0) { ax += (V[VL.sol] * k - ax) * pied; ay += (V[VL.sol + 1] * k + CH - ay) * pied; az += (V[VL.sol + 2] * k - az) * pied; a = tg * (1 - pied); }
      PIEDS[6 * j + X] = ax; PIEDS[6 * j + Y] = ay; PIEDS[6 * j + Z] = az; PIEDS[6 * j + TG] = a;
      // la jambe atteint sa cheville : le bassin pas plus haut (raccordé sans cassure sur 3 cm)
      const sg = JAMBES[j][1], dx = ax - bx - sg * dm.xh, dz = az - bz, Lm = (L1 + L2) * 0.985;
      const haut = ay + Math.sqrt(Math.max(0.0025, Lm * Lm - dx * dx - dz * dz)) - DIM.yHanche, h = Math.max(0.03 - Math.abs(by - haut), 0) / 0.03;
      by = Math.min(by, haut) - h * h * 0.0075;
    }
    // le buste : penché pour que les épaules soient à une longueur de bras (coudes un peu pliés) des poignées
    const gy = (V[VL.mainG + 1] + V[VL.mainD + 1]) * 0.5 * k - by, gz = (V[VL.mainG + 2] + V[VL.mainD + 2]) * 0.5 * k - bz;
    // (en danseuse, les bras plus tendus et le buste plus couché, au-dessus du cintre)
    const ecart = Math.max(0, Math.abs(V[VL.mainG] - V[VL.mainD]) * 0.5 * k - this.epaule), Ls = this.colonne, dT = (0.86 + 0.06 * dan) * (DIM.bras + DIM.avantBras);
    const R = Math.hypot(gy, gz), cA = borne((R * R + Ls * Ls - (dT * dT - ecart * ecart)) / (2 * Ls * R), -1, 1);
    const al = borne(Math.max(Math.atan2(gz, gy) - Math.acos(cA), 0.6 * dan), 0.04, 1.3);
    // le corps reste droit quand le vélo penche, pied à terre ; il balance un peu en pédalant
    const roul = V[VL.roulis] * pied * 0.85 + 0.025 * Math.sin(th) * (1 - pied) + 0.06 * bal * 8;
    const b = o[OS.bassin];
    b.position.set(bx, by, bz);
    b.rotation.set(0.3 * al, -0.04 * Math.sin(th) * (1 - pied), roul);
    o[OS.ventre].rotation.set(0.3 * al + br * 0.3, this.ry * 0.1, -roul * 0.4);
    o[OS.poitrine].rotation.set(0.4 * al - br, this.ry * 0.2 + 0.03 * Math.sin(th) * (1 - pied), -roul * 0.3);
    o[OS.tete].rotation.set(-Math.min(0.95 * al, 0.95) + 0.04 + this.rp * 0.85, this.ry * 0.66, -roul * 0.3); // (le regard devant soi, la nuque relevée)
    this.reperes();
    JB[5] = 0.6;
    for (let j = 0; j < 2; j++) { PIEDS[6 * j + LACET] = JAMBES[j][1] * (0.05 + 0.12 * pied * (1 - j)); this.jambeA(JAMBES[j][0], JAMBES[j][1], PIEDS, 6 * j); }
    // les mains aux poignées : la paume (velos.js : celle de la main gauche ; la droite en miroir), les doigts autour
    const fx = V[VL.doigts], fy = V[VL.doigts + 1], fz = V[VL.doigts + 2], nx = V[VL.paume], ny = V[VL.paume + 1], nz = V[VL.paume + 2];
    for (let c = 0; c <= 3; c += 3) {
      const sg = c === 0 ? 1 : -1, P = c === 0 ? VL.mainG : VL.mainD;
      ex.set(-nx, -sg * ny, -sg * nz);
      ey.set(-sg * fx, -fy, -fz).addScaledVector(ex, -(ex.x * -sg * fx + ex.y * -fy + ex.z * -fz)).normalize();
      ez.crossVectors(ex, ey);
      qTel.setFromRotationMatrix(mR.makeBasis(ex, ey, ez));
      v1.set(V[P] * k, V[P + 1] * k, V[P + 2] * k).addScaledVector(ex, sg * 0.02).addScaledVector(ey, 0.085);
      this.brasIK(c, v1.x, v1.y, v1.z, sg * 0.8, -0.6, -0.3, 1);
      this.mainVers(c, qTel, 1);
    }
  }

  /* ---------------------------------------------------------------- fumer (p.fume : debout, ou assis)
     La cigarette (perso.js : cigarette, CIG) entre l'index et le majeur de la main droite ; le bras le long du corps ou le
     coude plié (la cigarette à hauteur de poitrine), selon les gens ; l'autre main dans la poche, ou le bras croisé sous le
     coude. Toutes les 8 à 15 s, une bouffée : la main monte, le filtre aux lèvres (la paume vers le visage), on tire, la
     main redescend, on souffle la fumée la tête un peu relevée. Le transfert du poids, les coups d'œil : ceux du repos.
     Rend, pour la fumée (particules.js) : p.bout, le bout allumé en coordonnées du monde, et p.bouffee, vrai à l'image où
     la fumée sort de la bouche (p.bouche : où). */
  poseFume(p, conduite) {
    const dt = this.F[0], t = this.F[1];
    const o = this.o, m = this.m, dm = m.dim, fume = !!p.fume && !conduite && !(p.assis && p.clavier) && !p.velo && !p.jeu;
    this.wFume += ((fume ? 1 : 0) - this.wFume) * kl(dt, 4);
    const cig = cigarette(m), w = this.wFume;
    cig.visible = w > 0.3;
    p.bouffee = false;
    if (w <= 0.01) return;
    // la bouffée : u de 0 à 3,6 s ; la prochaine dans 8 à 15 s
    if (this.uFume < 0 && (this.tFume -= dt) <= 0 && fume) { this.uFume = 0; this.tFume = 8 + Math.random() * 7; }
    const u0 = this.uFume;
    if (this.uFume >= 0) { this.uFume += dt; if (this.uFume > 3.6) this.uFume = -1; }
    const u = this.uFume, levee = u >= 0 ? entre(0, 0.85, u) * (1 - entre(1.7, 2.5, u)) : 0, souffle = u >= 0 ? entre(2.1, 2.5, u) * (1 - entre(3.0, 3.6, u)) : 0;
    p.bouffee = fume && u0 >= 0 && u0 < 2.2 && u >= 2.2;
    this.reperes();
    const yb = o[OS.bassin].position.y, assis = p.assis;
    // la bouche (repère du personnage) : de la tête (son échelle comprise), par la poitrine
    const te = o[OS.tete], k = te.scale.x;
    vBouche.set(0, 0.126 * k, 0.116 * k).applyQuaternion(te.quaternion).add(te.position).applyMatrix4(mP);
    // au repos : la main droite le long du corps, ou le coude plié (assis : sur la cuisse, la cigarette levée)
    const coude = assis || this.fRepos;
    let x = assis ? -0.1 : -0.16, y = assis ? yb + 0.13 : yb + 0.2, z = assis ? 0.3 : 0.17;
    const wr = coude ? w * (1 - levee) : 0;
    if (wr > 0.01) this.brasIK(3, x, y, z, -0.8, -0.6, -0.2, wr);
    if (coude) o[OS.mainD].rotation.set(-0.2, -0.3, -0.5);
    // la bouffée : la paume vers le visage, les doigts vers le haut et vers l'autre épaule, le filtre aux lèvres
    if (levee > 0.01) {
      ex.set(0.3, 0, -1).normalize(); ey.set(-0.45, -0.85, -0.1); ey.addScaledVector(ex, -ey.dot(ex)).normalize(); ez.crossVectors(ex, ey);
      qMain.setFromRotationMatrix(mR.makeBasis(ex, ey, ez));
      v1.copy(vBouche).addScaledVector(ex, -CIG.filtre[0]).addScaledVector(ey, -CIG.filtre[1]).addScaledVector(ez, -CIG.filtre[2]);
      const lx = v1.x, ly = v1.y, lz = v1.z, wl = w * levee;
      this.brasIK(3, lx, ly, lz, -0.8, -0.7, -0.4, wl);
      this.mainVers(3, qMain, wl);
    }
    // l'autre main : dans la poche, ou le bras croisé sous le coude (le coude plié, debout)
    if (!assis) {
      if (this.fAutre && coude) this.brasIK(0, -0.07, yb + 0.16, 0.15, 0.8, -0.6, 0.3, w * (1 - 0.6 * levee));
      else this.brasIK(0, dm.xh + 0.1, yb - 0.05, 0.05, 0.8, -0.2, -0.3, w);
    }
    // souffler : la tête se relève un peu
    if (souffle > 0) te.rotation.set(te.rotation.x - 0.16 * souffle * w, te.rotation.y + 0.1 * souffle * w, te.rotation.z);
    // le bout allumé, en coordonnées du monde
    if (!p.bout) p.bout = new THREE.Vector3();
    cig.updateWorldMatrix(true, false);
    p.bout.set(CIG.bout[0] - CIG.pos[0], CIG.bout[1] - CIG.pos[1], CIG.bout[2] - CIG.pos[2]).applyMatrix4(cig.matrixWorld);
    if (p.bouffee) { if (!p.bouche) p.bouche = new THREE.Vector3(); p.bouche.copy(vBouche).applyMatrix4(m.maillage.matrixWorld); }
  }

  // Oriente la main (c : 0 gauche, 3 droite) selon q, exprimé dans le repère du personnage
  mainVers(c, q, w) {
    const o = this.o;
    q1.copy(qP).multiply(o[BRAS[c]].quaternion).multiply(o[BRAS[c + 1]].quaternion).invert().multiply(q);
    o[BRAS[c + 2]].quaternion.slerp(q1, w);
  }
}

/* ---------------------------------------------------------------- danser : la main c (0 gauche, 3 droite) du style st,
   pondérée de w, écrite dans DM à partir de o (cible x, y, z, pôle x, y, z ; repère du personnage). DQ : le bassin, le
   battement, la flexion, le balancement, l'ampleur, le temps pair ou impair, la demi-distance du partenaire (poseDanse) */
const DQ = new Float64Array(7), DM = new Float64Array(12), AXE_X = new THREE.Vector3(1, 0, 0);
function mainDanse(c, st, o, w) {
  const sg = c ? -1 : 1, yb = DQ[0], bt = DQ[1], plie = DQ[2], cote = DQ[3], A = DQ[4], pair = DQ[5];
  let x, y, z, px = sg * 0.8, py = -0.5, pz = -0.3;
  if (st === 2 || st === 5) { x = sg * (0.24 + 0.07 * Math.sin(PI * bt * 0.5 + c)); y = yb + 0.88 - 0.06 * plie; z = 0.08; px = sg * 0.9; py = -0.1; }
  else if (st === 3) { x = sg * 0.17 + 0.03 * cote; y = yb + 0.27 + 0.03 * plie; z = DQ[6]; }
  else if (st === 4) { x = sg * (0.035 + 0.11 * (1 - plie)); y = yb + 0.4; z = 0.27; }
  else { x = sg * 0.2 + 0.06 * cote * A; y = yb + 0.2 + 0.04 * plie * A + 0.04 * sg * cote * A; z = 0.22 + (st === 1 ? (pair === (c ? 1 : 0) ? 0.08 : -0.04) * A : 0); py = -0.6; pz = -0.4; }
  DM[o] = x * w; DM[o + 1] = y * w; DM[o + 2] = z * w; DM[o + 3] = px * w; DM[o + 4] = py * w; DM[o + 5] = pz * w;
}
