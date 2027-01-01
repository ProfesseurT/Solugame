// Les travaux du domaine, des missions annexes (27/12/2026 ; Teddy : « tu vas mettre en place des missions annexes liées
// au métier de vigneron afin de rendre le jeu encore plus complet »). Six gestes du métier en décembre, facultatifs, qu'on
// fait quand on veut, entre les missions ou après :
//   l'ouillage (au chai : refaire le niveau de cinq barriques, au ras de la bonde),
//   le soutirage (au chai : le vin clair d'une cuve à l'autre, la pompe arrêtée quand il se trouble au regard),
//   le palissage (dans les vignes : trois piquets neufs plantés à la masse, les fils agrafés et retendus),
//   le tracteur à laver (sur l'aire : on l'y amène, puis le jet sur la boue),
//   des visiteurs au caveau (au tonneau, devant le bureau : trois vins, trois questions, la facture à la caisse de Vitisoft),
//   les colis de Noël (au chai : trois colis préparés, chargés dans le van, déposés au tabac-presse des Varennes).
// On les lit au tableau du chai (à côté de la porte du bureau : une fenêtre, #tableau-tv), où l'on choisit ceux qu'on ajoute
// à sa journée : ils deviennent des tâches du bureau (telephone.js, Ma journée ; tachesBureau), avec « Y aller » (le GPS).
// On peut aussi les trouver en passant devant ; une balise discrète de près. Ils ne sont pas dans l'appli Missions.
// Chacun revient le lendemain matin. La récompense : un bilan (une à trois étoiles), de l'argent quand c'est une vente
// (les ventes du jour), des succès au carnet.
// Le geste : comme la taille (taille.js), une étape sans fin de gestes.js (gestes.actif cache les autres étiquettes et
// suspend la sauvegarde de la partie) ; on touche les étiquettes posées sur les objets (au clavier : les flèches
// choisissent, E valide ; Échap, ou le manche poussé, arrête) ; un travail arrêté en route ne laisse rien : il se reprend
// du début. L'avancement est gardé à part de la partie (sauvegarde.js : travaux), comme le carnet.
// Légèreté : rien n'est construit tant qu'un travail n'est pas approché ou lancé (chaque travail crée ses objets à la
// demande, une fois) ; loin du domaine, chercher et maj ne font que quelques comparaisons.
import * as THREE from 'three';
import { MAT, B, C, S, fusion, compacter } from './modeles.js';
import { versAngle, hasard, borne, heureDe, jourDe, eur, esc, lisse, ferie } from './outils.js';
import { son } from './audio.js';
import { TRAVAUX_DOMAINE as TX, TRAITEMENT, CAVEAU as CV } from './textes.js';
import { SAUVE } from './sauvegarde.js';
import { succes } from './succes.js';
import { Pieton } from './pieton.js';
import { perso, tirerApparence } from './perso.js';
import { geoCarton, geoBouteille } from './engins.js';
import { pileCartons } from './gestes.js';
import { modeleRepere, rangPalissage } from './taille.js';

const HEURES = [7 * 60 + 30, 18 * 60 + 30], HEURES_CAVEAU = [10 * 60, 18 * 60], FERME = [0, 0];
// (31/12/2026) Noël passé : à partir du 24 décembre (le jour 16 : outils.js, le jour 0 est le mardi 8), les colis ne sont plus
// « de Noël » (leur nom, ce qu'on en dit) et les visiteurs du caveau ne descendent plus « pour Noël » (CAVEAU.visites : noel)
const NOEL_PASSE = 16;
const IDS = TX.liste.map(t => t.id), FICHE = Object.fromEntries(TX.liste.map(t => [t.id, t])), COLIS_NOEL = { nom: FICHE.colis.nom, lieu: FICHE.colis.lieu };
const REPOS = [-0.2, 1.0, 0.28, 0.2, 0.98, 0.24];
const va = new THREE.Vector3(), vb = new THREE.Vector3(), vt = new THREE.Vector3(), PC = new THREE.Vector3(), PR = new THREE.Vector3(), QC = new THREE.Quaternion(), HAUT = new THREE.Vector3(0, 1, 0);
const ht = ttc => Math.round(ttc / 1.2 * 100) / 100;
const dansHeures = (m, H) => { const h = heureDe(m); return h >= H[0] && h < H[1]; };

// un maillage du décor des travaux (bouge : sa matrice suit ; sinon elle est calculée quand on le pose : figer)
function maille(geo, bouge = true, ombre = true) { const m = new THREE.Mesh(geo, MAT); m.castShadow = ombre; m.receiveShadow = true; m.matrixAutoUpdate = bouge; return m; }
const figer = o => { o.updateMatrix(); o.matrixAutoUpdate = false; return o; };
// une matière sans éclairage (le filet de vin, le jet d'eau, le regard du tuyau)
const nue = (couleur, opacite = 1) => new THREE.MeshBasicMaterial({ color: couleur, transparent: opacite < 1, opacity: opacite, fog: true });
// un cylindre d'un point à un autre (le filet, le jet) : un maillage d'un mètre de haut, étiré et tourné
function tendre(m, a, b, r) {
  vt.subVectors(b, a); const l = vt.length() || 1e-3; // (vt : à part, a ou b peuvent être va et vb)
  m.position.copy(a).addScaledVector(vt, 0.5); m.scale.set(r, l, r);
  m.quaternion.setFromUnitVectors(HAUT, vt.multiplyScalar(1 / l));
}
// une bouteille du domaine, debout, le fond à l'origine : le verre, la capsule (rouge : bordeaux ; blanc : jaune ; crémant :
// la coiffe dorée)
const VERRE = { rouge: '#1f3b2a', blanc: '#8f9a4e', cremant: '#1c2b22' }, CAPSULE = { rouge: '#8e2a3b', blanc: '#e3c65a', cremant: '#d9b45a' };
const geoB = {};
function bouteille(vin) {
  if (geoB[vin]) return geoB[vin];
  const V = VERRE[vin], K = CAPSULE[vin], cr = vin === 'cremant';
  return (geoB[vin] = compacter(fusion([C(0.037, 0.037, 0.2, 8, V, 0, 0.1, 0, 'y', 0, 2), C(0.014, 0.037, 0.05, 8, V, 0, 0.225, 0, 'y', 0, 0), C(0.0135, 0.0145, 0.04, 6, V, 0, 0.27, 0, 'y', 0, 0),
    C(cr ? 0.02 : 0.016, cr ? 0.017 : 0.016, cr ? 0.085 : 0.055, 6, K, 0, cr ? 0.292 : 0.3, 0), B(0.05, 0.07, 0.012, '#f1e8d2', 0, 0.1, 0.034)])));
}

/* ====================================================================== un travail : ce que chacun partage
   T : les travaux (plus bas). Un travail dit : site() (où on le commence), offre(p, m) (l'action qu'il propose à pied en
   p, ou null), debut(), maj(dt, t) (vrai : fini ou arrêté), fin() (tout est rangé), vue(pc, pr) (la caméra), monde(cam)
   (ses objets posés dans le monde, hors du geste). */
class Travail {
  constructor(T, id) { this.T = T; this.id = id; this.e = ''; this.te = 0; this.g = null; this.fautes = 0; }
  aller(e) { this.e = e; this.te = 0; }
  get j() { return this.T.c.jeu.joueur; }
  // le groupe de ses objets, créé à la demande
  groupe() { if (!this.g) { this.g = new THREE.Group(); this.g.name = 'travaux : ' + this.id; this.T.c.scene.add(this.g); this.construire(this.g); } return this.g; }
  construire() {}
  monde() {}
  fin() {}
  heures() { return HEURES; }
  // « Y aller », la balise : où on le commence
  site() { return this.lieu; }
  // l'action proposée à pied en p : au site, quand il est à faire
  offre(p) { const s = this.site(); return s && (p.x - s.x) ** 2 + (p.z - s.z) ** 2 < this.portee * this.portee ? this.T.proposer(this, TX.etiquettes[this.id], s.x, s.y ?? 1.7, s.z) : null; }
}
Travail.prototype.portee = 1.9;

/* ---------------------------------------------------------------------- l'ouillage
   Cinq barriques du rang du haut, contre le pignon de la halle (monde.js : x = -74,03 + 0,74 i, la bonde à 1,41 m). Pour
   chacune : ôter la bonde, verser à l'ouillette (le niveau monte), arrêter au ras de la bonde ; on rebouche tout seul. */
const OU = { i0: 2, n: 5, z: -40.3, y: 1.445, zj: -41.22 };
class Ouillage extends Travail {
  constructor(T) { super(T, 'ouillage'); this.recul = 1.0; this.lieu = { x: -71.0, z: -42.2, y: 1.9 }; this.k = 0; this.niv = 0; this.v = 0; this.bons = 0; this.tSon = 0; this.portee = 2.1; }
  // (l'étiquette au-dessus de soi : la caméra de la halle est posée juste au-dessus des barriques, qu'elle ne voit pas)
  offre(p) { const s = this.lieu; return (p.x - s.x) ** 2 + (p.z - s.z) ** 2 < this.portee * this.portee ? this.T.proposer(this, TX.etiquettes.ouillage, p.x, 2.05, p.z - 0.5) : null; }
  bx(k) { return -74.03 + (OU.i0 + k) * 0.74; }
  construire(g) {
    // la bonde de silicone (elle couvre celle du décor), le trou de bonde et le vin qui y monte ; l'ouillette (un broc inox
    // à long bec), le filet de vin
    this.bonde = maille(compacter(fusion([C(0.05, 0.043, 0.05, 8, '#e9e2cf', 0, 0.025, 0), C(0.03, 0.03, 0.02, 6, '#d8cfb8', 0, 0.06, 0)])), true, false);
    this.trou = maille(compacter(C(0.052, 0.052, 0.064, 10, '#1a1210', 0, 0, 0)), true, false);
    this.vin = new THREE.Mesh(compacter(C(0.04, 0.04, 0.004, 10, '#e2c467', 0, 0, 0)), nue(0xd9b64f)); this.vin.matrixAutoUpdate = true;
    const INOX = '#b3bac2';
    this.ouillette = maille(compacter(fusion([C(0.075, 0.085, 0.2, 10, INOX, 0, 0, 0), C(0.079, 0.079, 0.012, 10, '#8e959c', 0, 0.1, 0), C(0.011, 0.02, 0.46, 6, INOX, 0, 0.06, 0.26, 'z'),
      B(0.02, 0.15, 0.02, INOX, 0, 0.02, -0.11), B(0.02, 0.02, 0.06, INOX, 0, 0.09, -0.09), B(0.02, 0.02, 0.06, INOX, 0, -0.05, -0.09)])), true, false);
    this.filet = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.6, 1, 5, 1, true), nue(0xf0d060, 0.9)); this.filet.matrixAutoUpdate = true;
    g.add(this.bonde, this.trou, this.vin, this.ouillette, this.filet);
  }
  debut() {
    this.groupe().visible = true; this.k = 0; this.bons = 0; this.fautes = 0;
    this.T.c.hud.dire(TX.ouillage.debut);
    this.barrique();
  }
  // la barrique k : on va devant elle
  barrique() {
    const r = hasard(this.T.jour * 37 + this.k * 11 + 5);
    this.niv = 0.5 + r() * 0.26; this.v = 0.15 + 0.035 * this.k + r() * 0.05;
    this.bonde.visible = true; this.trou.visible = false; this.vin.visible = false; this.filet.visible = false;
    this.bonde.position.set(this.bx(this.k), OU.y - 0.03, OU.z); this.bonde.rotation.set(0, 0, 0);
    this.aller('va');
  }
  maj(dt, t) {
    const T = this.T, j = this.j, x = this.bx(this.k);
    this.te += dt;
    va.set(x, OU.y + 0.02, OU.z);
    if (this.e === 'va') {
      T.mains(dt, null, null, 0);
      this.tenir(j, 0);
      if (T.marcher(dt, t, x + 0.15, OU.zj) || this.te > 6) {
        this.aller('bonde');
        T.info(TX.ouillage.compte(this.k + 1, OU.n), x, 2.0, OU.z);
        T.choix([{ txt: TX.ouillage.oter, x, y: OU.y + 0.16, z: OU.z, fn: () => { son.jouer('bouchon'); this.aller('ote'); T.choix(null); } }]);
      }
      return false;
    }
    T.tourner(dt, t, 0);
    if (this.e === 'bonde') { T.mains(dt, null, null, 0.2); this.tenir(j, 0); return false; }
    if (this.e === 'ote') {
      // la main gauche prend la bonde et la garde
      const u = lisse(this.te / 0.55);
      T.mains(dt, null, u < 0.5 ? va : null, 0.3);
      if (u >= 0.5 && !this.trou.visible) { this.trou.visible = true; this.trou.position.set(x, 1.413, OU.z); this.vin.visible = true; }
      this.porterBonde(j, u >= 0.5);
      this.niveau(x); this.tenir(j, 0);
      if (this.te > 0.7) { this.aller('pret'); T.choix([{ txt: TX.ouillage.verser, x, y: OU.y + 0.16, z: OU.z, fn: () => this.verser() }]); }
      return false;
    }
    this.porterBonde(j, true);
    if (this.e === 'pret') { T.mains(dt, null, null, 0.3); this.niveau(x); this.tenir(j, 0); T.jauge(TX.ouillage.jauge, this.niv / 1.08, 0.94 / 1.08, 1 / 1.08); return false; }
    if (this.e === 'verse') {
      this.niv += this.v * dt;
      this.verse(dt, j, x, 1);
      T.jauge(TX.ouillage.jauge, this.niv / 1.08, 0.94 / 1.08, 1 / 1.08);
      if ((this.tSon -= dt) <= 0) { this.tSon = 0.85; son.jouer('verser'); }
      if (this.niv > 1) T.c.emettre(x + (Math.random() - 0.5) * 0.08, OU.y, OU.z - 0.03, (Math.random() - 0.5) * 0.5, 0.3, -0.5 - Math.random() * 0.4, 0.7, 0xd9b64f, 0.05, 9.8, 0.05);
      if (this.niv >= 1.07) this.arreter();
      return false;
    }
    if (this.e === 'bouche') {
      // le broc se redresse, la bonde revient, un coup du plat de la main
      const u = lisse(this.te / 0.5);
      this.verse(dt, j, x, 1 - Math.min(1, this.te / 0.25));
      this.filet.visible = false;
      if (u >= 1 && this.trou.visible) { this.trou.visible = false; this.vin.visible = false; this.bonde.position.set(x, OU.y - 0.03, OU.z); this.bonde.rotation.set(0, 0, 0); son.jouer('tap'); }
      if (this.te > 1.5) {
        if (++this.k >= OU.n) { T.info(null); T.terminer(this, this.bons === OU.n ? 3 : this.bons >= 3 ? 2 : 1, TX.ouillage.fin(this.bons, OU.n), 0, TX.ouillage.marc); return true; }
        this.barrique();
      }
      return false;
    }
    return false;
  }
  verser() { this.aller('verse'); this.tSon = 0; this.T.choix([{ txt: TX.ouillage.stop, x: this.bx(this.k), y: OU.y + 0.42, z: OU.z, fn: () => this.arreter() }], () => this.arreter()); }
  arreter() {
    if (this.e !== 'verse') return;
    const T = this.T, n = this.niv, v = n > 1.001 ? 'trop' : n >= 0.94 ? 'bien' : 'bas', x = this.bx(this.k);
    T.choix(null); T.jaugeFin();
    if (v === 'bien') this.bons++; else { this.fautes++; T.c.hud.dire([{ txt: TX.ouillage.conseils[v] }]); }
    T.verdict(TX.ouillage.verdicts[v], x, 1.85, OU.z, v === 'bien');
    this.aller('bouche');
  }
  // le vin dans le trou de bonde : il monte avec le niveau
  niveau(x) { this.vin.position.set(x, 1.4 + 0.046 * borne((this.niv - 0.5) / 0.5, 0, 1), OU.z); }
  // l'ouillette dans la main droite ; penchée de a (0 à 1) au-dessus de la bonde, son bec sur le trou, le filet de vin
  tenir(j, a) {
    const T = this.T, o = this.ouillette, d = T.O.d;
    T.mondeMain(d, j, va); o.position.set(va.x, va.y - 0.02, va.z);
    // (droite au repos ; pour verser, son bec vise le trou de bonde)
    o.rotation.set(0, j.h, 0); if (a > 0) { QC.copy(o.quaternion); vb.set(this.bx(this.k), OU.y - 0.1, OU.z); o.lookAt(vb); o.quaternion.slerpQuaternions(QC, o.quaternion, a); }
  }
  verse(dt, j, x, a) {
    const T = this.T;
    va.set(x - 0.13, 1.33, OU.z - 0.6); // (la main, à hauteur de poitrine : le bec arrive au-dessus du trou)
    T.mains(dt, va, null, 0.2);
    this.tenir(j, a); this.niveau(x);
    const o = this.ouillette; o.updateMatrix();
    va.set(0, 0.06, 0.49).applyMatrix4(o.matrix); vb.set(x, 1.4 + 0.046 * borne((this.niv - 0.5) / 0.5, 0, 1), OU.z);
    this.filet.visible = a > 0.9;
    if (this.filet.visible) tendre(this.filet, va, vb, 0.012);
  }
  // la bonde ôtée, dans la main gauche
  porterBonde(j, tenue) { if (!tenue || !this.trou.visible) return; this.T.mondeMain(this.T.O.g, j, va); this.bonde.position.set(va.x, va.y - 0.05, va.z); this.bonde.rotation.set(0.3, 0, 0.4); }
  // (en plongée, par-dessus les barriques : la bonde, les mains, le visage)
  vue(pc, pr, large) { const x = this.bx(this.k); pc.set(x - (large ? 0.55 : 1.0), large ? 2.45 : 2.2, -39.72); pr.set(x + 0.05, 1.32, -40.8); }
  fin() { if (this.g) this.g.visible = false; }
}

/* ---------------------------------------------------------------------- le soutirage
   De la quatrième cuve (z = -47,7 : le tuyau de la pompe y est déjà branché, monde.js) à la cinquième (z = -44,4). On
   branche un tuyau de la pompe à la cinquième cuve, on ouvre la vanne de la quatrième, on lance la pompe ; le vin passe au
   regard du tuyau (un tube de verre) : clair, puis trouble quand les lies arrivent. On arrête la pompe à ce moment-là. */
const SO = { pompe: { x: -68.62, z: -46.1 }, a: { x: -67.2, z: -44.4 }, b: { x: -67.2, z: -47.7 }, vy: 0.62, vx: -66.72 };
class Soutirage extends Travail {
  constructor(T) { super(T, 'soutirage'); this.lieu = { x: SO.pompe.x, z: SO.pompe.z, y: 1.5 }; this.tT = 0; this.tP = 0; this.res = ''; this.tSon = 0; this.clair = new THREE.Color(); }
  construire(g) {
    // le tuyau de la pompe à la vanne de la cinquième cuve (posé au sol, en trois tronçons), son regard de verre
    const R = '#b23a2a', L = [];
    const pts = [[-67.35, 0.42, -45.8], [-67.25, 0.08, -45.45], [-67.05, 0.08, -44.7], [-66.9, 0.3, -44.42], [SO.vx - 0.03, SO.vy, -44.4]];
    for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const c = C(0.034, 0.034, l, 6, R, 0, 0, 0); c.rotateX(Math.PI / 2); c.lookAt(va.set(b[0] - a[0], b[1] - a[1], b[2] - a[2])); c.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); L.push(c); }
    for (const p of pts.slice(1, 4)) L.push(S(0.04, R, p[0], p[1], p[2]));
    L.push(C(0.045, 0.045, 0.05, 8, '#8e959c', -67.35, 0.42, -45.8, 'z'), C(0.05, 0.05, 0.04, 8, '#8e959c', SO.vx - 0.02, SO.vy, -44.4, 'x'));
    this.tuyau = figer(maille(compacter(fusion(L)), false));
    this.regard = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.043, 0.2, 8), nue(0xe6cc6a, 0.92)); this.regard.position.set(-67.3, 0.25, -45.62); this.regard.rotation.x = 1.1; figer(this.regard);
    g.add(this.tuyau, this.regard);
  }
  debut() {
    const r = hasard(this.T.jour * 53 + 9);
    this.groupe().visible = true; this.tuyau.visible = false; this.regard.visible = false; this.fautes = 0; this.res = '';
    this.tT = 8.5 + r() * 5; this.tP = 0;
    this.T.c.hud.dire(TX.soutirage.debut);
    this.aller('va0');
  }
  maj(dt, t) {
    const T = this.T, X = TX.soutirage, e = this.e;
    this.te += dt;
    if (e === 'va0') { if (this.marche(dt, t, SO.pompe)) { this.aller('pret'); this.pompe(X.brancher, () => { T.choix(null); this.aller('vaA'); }); } }
    else if (e === 'pret' || e === 'pret2' || e === 'pret3') { T.tourner(dt, t, Math.PI / 2); T.mains(dt, null, null, 0); }
    else if (e === 'vaA') { if (this.marche(dt, t, SO.a)) this.aller('branche'); }
    else if (e === 'branche') {
      if (this.vanne(dt, t, -44.4)) {
        if (!this.tuyau.visible) { this.tuyau.visible = true; this.regard.visible = true; this.regard.material.color.set(0xe6cc6a); son.jouer('claque'); }
        this.aller('pret2'); T.choix([{ txt: X.ouvrir, x: SO.vx, y: 1.0, z: -47.7, fn: () => { T.choix(null); this.aller('vaB'); } }]);
      }
    } else if (e === 'vaB') { if (this.marche(dt, t, SO.b)) this.aller('ouvre'); }
    else if (e === 'ouvre') { if (this.vanne(dt, t, -47.7)) { son.jouer('tap'); this.aller('vaP'); } }
    else if (e === 'vaP') { if (this.marche(dt, t, SO.pompe)) { this.aller('pret3'); this.pompe(X.lancer, () => { this.aller('pompe'); this.tP = 0; this.tSon = 0; son.jouer('remplir'); this.pompe(X.stop, () => this.couper()); }); } }
    else if (e === 'pompe') {
      T.tourner(dt, t, Math.PI / 2); T.mains(dt, null, null, 0.15);
      this.tP += dt;
      // le regard : clair, puis trouble en une seconde et demie ; la pompe ronronne
      const tr = borne((this.tP - this.tT) / 1.5, 0, 1);
      this.clair.setRGB(0.9 - 0.2 * tr, 0.8 - 0.22 * tr, 0.42 + 0.1 * tr); this.regard.material.color.copy(this.clair);
      T.jauge(X.jauge, Math.min(1, this.tP / (this.tT + 1.2)), 2, 2, tr > 0.02 ? X.trouble : X.clair, this.clair);
      if ((this.tSon -= dt) <= 0) { this.tSon = 0.3; son.jet(0.35); }
      if (this.tP > this.tT + 4) this.couper();
    } else if (e === 'coupe') { T.tourner(dt, t, Math.PI / 2); T.mains(dt, null, null, 0); if (this.te > 1.5) { this.aller('pret'); T.choix([{ txt: X.fermer, x: SO.vx, y: 1.0, z: -47.7, fn: () => { T.choix(null); this.aller('vaF'); } }]); } }
    else if (e === 'vaF') { if (this.marche(dt, t, SO.b)) this.aller('ferme'); }
    else if (e === 'ferme') { if (this.vanne(dt, t, -47.7)) { son.jouer('tap'); T.terminer(this, this.res === 'bien' ? 3 : this.res === 'tot' ? 2 : 1, X.fin[this.res], 0, X.marc); this.aller('fini'); } }
    else if (e === 'fini') return true;
    return false;
  }
  marche(dt, t, p) { const T = this.T; T.mains(dt, null, null, 0); return T.marcher(dt, t, p.x, p.z) || this.te > 7; }
  // accroupi devant une vanne : la main droite dessus
  vanne(dt, t, z) { const T = this.T; T.tourner(dt, t, Math.PI / 2); va.set(SO.vx, SO.vy, z); T.mains(dt, va, null, 1); return this.te > 0.95; }
  pompe(txt, fn) { this.T.choix([{ txt, x: -67.6, y: 1.25, z: -46.1, fn }], txt === TX.soutirage.stop ? fn : null); }
  couper() {
    if (this.e !== 'pompe') return;
    const T = this.T, X = TX.soutirage, d = this.tP - this.tT;
    this.res = d < -0.15 ? 'tot' : d <= 1.5 ? 'bien' : 'tard';
    T.choix(null); T.jaugeFin();
    if (this.res !== 'bien') { this.fautes++; T.c.hud.dire([{ txt: X.conseils[this.res] }]); }
    T.verdict(X.verdicts[this.res], -67.4, 1.9, -45.8, this.res === 'bien');
    this.aller('coupe');
  }
  vue(pc, pr) { pc.set(-71.2, 2.25, -48.3); pr.set(-66.9, 1.0, -45.95); }
  fin() { if (this.g) this.g.visible = false; }
}

/* ---------------------------------------------------------------------- le palissage
   Dans la première parcelle du domaine, un rang que Marc a déjà taillé (taille.js : rangPalissage ; on n'y taille pas), près
   de son bout nord : trois piquets cassés, qu'on voit de loin (le moignon, le haut couché contre les fils, un ruban), le fil
   du haut qui pend entre eux. On répare en quatre étapes, une chose à la fois : à chaque piquet, planter le neuf à la masse
   (elle monte et descend : on frappe quand la barre est dans le vert), agrafer le fil du haut, puis celui du bas ; enfin
   retendre le fil au bout du rang. En haut de l'écran, l'étape et ce qu'il reste à faire (hud.js tache) ; un anneau doré
   sur ce qu'il faut toucher. À la fin, le rang réparé, vu en entier. Les piquets neufs restent jusqu'à ce qu'on recharge. */
const PA = { n: 3, enfonce: 0.6, y0: 0.9, seuil: 0.7, haut: 1.15, bas: 0.62, seg: 36 };
class Palissage extends Travail {
  constructor(T) {
    super(T, 'palissage');
    const pi = TRAITEMENT.parcelles[0].i, q = T.c.monde.lieux.parcelles[pi], r = rangPalissage(pi, q);
    this.q = q; this.rx = q.xr + r * q.ecart; this.r = r; this.cote = 1;
    this.zs = [q.zr0 + 13.4, q.zr0 + 8.6, q.zr0 + 3.8]; this.zt = q.zr0 + 0.25; this.calcule = false;
    this.lieu = { x: this.rx + 0.8, z: this.zs[0], y: 1.9 }; this.portee = 2.4;
    this.k = 0; this.prof = 0; this.s = 0; this.ph = 0; this.coup = 0; this.bon = false; this.rates = 0; this.bons = 0; this.fil = 0; this.nA = 0;
    this.pend = [1, 1, 1, 1]; this.but = [1, 1, 1, 1]; this.repare = false; // (le fil du haut : ce qu'il pend entre deux piquets, de 1 à 0)
  }
  // les piquets du rang : aux jonctions des travées (monde.js : les blocs de la parcelle) ; les nôtres, 22 cm plus loin
  jonctions() {
    if (this.calcule) return; this.calcule = true;
    const v = this.T.c.monde.vignes[TRAITEMENT.parcelles[0].i], q = this.q, L = [];
    for (const b of v.blocs) for (let k = 0; k < b.n; k++) { const o = k * 8; if (Math.round((b.t[o] - q.xr) / q.ecart) === this.r) L.push(b.t[o + 1] - b.t[o + 2] / 2); }
    if (L.length) { this.zs = this.zs.map(z => L.reduce((m, x) => (Math.abs(x - z) < Math.abs(m - z) ? x : m), L[0]) + 0.22); this.zt = Math.min(...L) + 0.3; this.lieu.z = this.zs[0]; }
  }
  site() { this.jonctions(); return this.lieu; }
  construire(g) {
    const BOIS = '#d6b176', VIEUX = '#5d5044', x = this.rx, sol = this.T.c.sol;
    this.piquets = [0, 1, 2].map(() => { const m = maille(compacter(fusion([B(0.075, 2.0, 0.075, BOIS, 0, 0, 0), B(0.079, 0.02, 0.079, '#ecd29b', 0, 1.0, 0)]))); m.visible = false; g.add(m); return m; });
    this.agrafes = [0, 1, 2, 3, 4, 5].map(() => { const m = maille(compacter(B(0.045, 0.02, 0.1, '#dfe4ea', 0, 0, 0)), true, false); m.visible = false; g.add(m); return m; });
    // les piquets cassés : le moignon et ses éclats, le haut couché contre le rang, un bout de ruban rouge et blanc
    this.casses = this.zs.map((z, i) => {
      const c = i % 2 ? -1 : 1, haut = B(0.085, 1.25, 0.085, VIEUX, 0, 0, 0), L = [B(0.09, 0.42, 0.09, VIEUX, 0, 0.21, 0), C(0, 0.03, 0.16, 4, '#b99a6b', 0.02, 0.48, 0.015), C(0, 0.025, 0.12, 4, '#a98a5e', -0.022, 0.46, -0.02)];
      haut.rotateX(c * 0.95); haut.translate(0.12, 0.52, c * 0.72); L.push(haut);
      for (let k = 0; k < 4; k++) L.push(B(0.1, 0.035, 0.1, k % 2 ? '#f3f0e8' : '#c0392b', 0, 0.26 + k * 0.035, 0));
      const m = maille(compacter(fusion(L)), false); m.position.set(x, sol(x, z), z); figer(m); g.add(m); return m;
    });
    // le fil du haut, un ruban de deux faces, réécrit quand il bouge
    const n = 4 * PA.seg + 1, geo = new THREE.BufferGeometry(), I = [];
    this.pf = new Float32Array(n * 4 * 3); geo.setAttribute('position', new THREE.BufferAttribute(this.pf, 3).setUsage(THREE.DynamicDrawUsage));
    for (let i = 0; i < n - 1; i++) { const a = i * 4; for (const b of [a, a + 2]) I.push(b, b + 1, b + 5, b, b + 5, b + 4, b, b + 5, b + 1, b, b + 4, b + 5); } // (les deux faces dans la forme : une matière à deux faces aurait son propre programme, compilé en pleine partie)
    geo.setIndex(I); this.fm = new THREE.Mesh(geo, nue(0xc3cad2)); this.fm.frustumCulled = false; g.add(this.fm);
    this.masse = new THREE.Group(); this.masse.matrixAutoUpdate = true;
    const mm = maille(compacter(fusion([C(0.018, 0.02, 0.85, 6, '#8a6a4c', 0, 0, 0.425, 'z'), B(0.2, 0.1, 0.1, '#4a4a50', 0, 0, 0.86), B(0.21, 0.08, 0.08, '#5d5d64', 0, 0, 0.86)])), false); mm.updateMatrix();
    this.masse.add(mm); this.masse.visible = false; g.add(this.masse);
    this.tendeur = maille(compacter(fusion([B(0.07, 0.12, 0.07, '#9aa1a8', 0, 0, 0), C(0.04, 0.04, 0.08, 8, '#5d6066', 0.05, 0, 0, 'x'), B(0.016, 0.016, 0.22, '#c0392b', 0.09, 0.04, 0.07)])), true, false); this.tendeur.visible = false; g.add(this.tendeur);
    this.anneau = modeleRepere(0xffd166); g.add(this.anneau);
    this.tracer();
  }
  // le fil du haut, du bout du rang au premier piquet et un peu après : il pend entre ses points d'attache
  tracer() {
    const P = this.pf, x = this.rx, y0 = this.T.c.sol(x, this.zs[1]) + PA.haut, Z = [this.zt, this.zs[2], this.zs[1], this.zs[0], this.zs[0] + 5];
    for (let s = 0, o = 0; s < 4; s++) for (let i = 0; i <= PA.seg; i++) {
      if (i === PA.seg && s < 3) continue;
      const u = i / PA.seg, z = Z[s] + (Z[s + 1] - Z[s]) * u, y = y0 - 0.42 * this.pend[s] * 4 * u * (1 - u), e = 0.009, l = 0.03 * this.pend[s] * Math.sin(u * 9);
      for (const [a, b] of [[e, 0], [-e, 0], [0, e], [0, -e]]) { P[o++] = x + 0.05 * this.cote + l + a; P[o++] = y + b; P[o++] = z; }
    }
    this.fm.geometry.attributes.position.needsUpdate = true;
  }
  // dans le monde, hors du geste : les piquets cassés et le fil qui pend, tant que le travail est à faire (et le rang taillé)
  monde(cam) {
    const pres = Math.hypot(cam.x - this.rx, cam.z - this.zs[1]) < 95;
    if (!pres && !this.g) return;
    this.T.c.taille?.palisse();
    this.jonctions(); this.groupe().visible = pres;
    if (this.T.actif === this || !pres) return;
    // (le lendemain, un autre jour : trois autres piquets ont lâché ; jamais sous les yeux)
    if (this.repare && this.T.jourFait(this) !== this.T.jour && this.T.horsChamp(this.rx, this.zs[1], 8)) this.remettre();
  }
  remettre() {
    this.repare = false; this.pend.fill(1); this.but.fill(1);
    for (const p of this.piquets) p.visible = false; for (const a of this.agrafes) a.visible = false; for (const c of this.casses) c.visible = true;
    this.masse.visible = this.tendeur.visible = this.anneau.visible = false; this.tracer();
  }
  debut() {
    const j = this.j;
    this.jonctions(); this.groupe().visible = true;
    this.cote = j.pos.x >= this.rx ? 1 : -1; this.k = 0; this.bons = 0; this.fautes = 0; this.nA = 0;
    this.remettre();
    this.T.c.hud.dire(TX.palissage.debut);
    this.piquet();
  }
  // l'étape en haut de l'écran : ce qu'il faut faire maintenant, et rien d'autre
  dire(txt, fait) { this.T.c.hud.tache(TX.palissage.etape(this.k, PA.n), txt, fait); }
  part(u) { return Math.min(1, (this.k + u) / (PA.n + 1)); }
  piquet() { this.prof = 0; this.rates = 0; this.ph = 0; this.coup = 0; this.dire(TX.palissage.va, this.part(0)); this.aller('va'); }
  poserPiquet() { const p = this.piquets[this.k]; p.visible = true; p.position.set(this.rx, this.T.c.sol(this.rx, this.zs[this.k]) + PA.y0 + 0.6 - this.prof, this.zs[this.k]); p.rotation.set(0, 0, 0.02 * this.rates * this.cote); }
  // (l'anneau doré sur ce qu'il faut toucher, tourné vers la caméra)
  montrer(x, y, z, e) { const a = this.anneau; a.visible = true; a.position.set(x, y, z); a.quaternion.copy(this.T.c.camera.quaternion); a.scale.setScalar(e * (1 + 0.15 * Math.sin(this.te * 6))); }
  maj(dt, t) {
    const T = this.T, X = TX.palissage, j = this.j, e = this.e, bout = e === 'vaT' || e === 'tend' || e === 'tendu', z = bout ? this.zt : this.zs[Math.min(this.k, PA.n - 1)], x = this.rx, sol = T.c.sol(x, z), c = this.cote;
    this.te += dt;
    { let bouge = false; for (let i = 0; i < 4; i++) { const d = this.but[i] - this.pend[i]; if (Math.abs(d) > 0.002) { this.pend[i] += d * (1 - Math.exp(-dt * 7)); bouge = true; } } if (bouge) this.tracer(); }
    this.anneau.visible = false;
    if (e === 'va') {
      T.mains(dt, null, null, 0);
      if (T.marcher(dt, t, x + c * 0.78, z, 2.6) || this.te > 12) {
        this.casses[this.k].visible = false; son.jouer('carton');
        this.poserPiquet(); this.masse.visible = true; this.aller('masse'); this.compterCoups();
        T.choix([{ txt: X.frapper, x, y: sol + 2.62, z, fn: () => this.frapper() }], () => this.frapper());
      }
      return false;
    }
    if (e === 'vaT') {
      T.mains(dt, null, null, 0); this.masse.visible = false;
      if (T.marcher(dt, t, x + c * 0.78, this.zt + 0.35, 2.8) || this.te > 14) this.tendre0();
      return false;
    }
    T.tourner(dt, t, Math.atan2(-c, 0));
    if (e === 'masse') {
      // la masse monte et descend (s : 0 sur le piquet, 1 levée) ; un coup : elle tombe d'un trait
      if (this.coup > 0) {
        this.coup -= dt; this.s = Math.max(0, this.s - dt * 9);
        if (this.s <= 0 && this.coup > 0.02) {
          this.coup = 0.02; this.prof = Math.min(PA.enfonce, this.prof + (this.bon ? 0.2 : 0.1)); if (!this.bon) this.rates++;
          this.poserPiquet(); son.marteau(this.bon ? 0.9 : 0.5); this.compterCoups();
          for (let i = 0; i < 4; i++) T.c.emettre(x + (Math.random() - 0.5) * 0.2, sol + 0.05, z + (Math.random() - 0.5) * 0.2, (Math.random() - 0.5) * 1.2, 0.8, (Math.random() - 0.5) * 1.2, 0.5, 0x9a8468, 0.12, 6, 0.02);
        }
        if (this.coup <= 0) { this.ph = 0; if (this.prof >= PA.enfonce - 1e-3) return this.agrafer(0), false; }
      } else { this.ph += dt / 1.8 * Math.PI * 2; this.s = 0.5 - 0.5 * Math.cos(this.ph); }
      T.jauge(X.jaugeMasse, this.s, PA.seuil, 1);
      this.balancer(dt, j, x, sol, z);
      if (this.coup <= 0) this.montrer(x, sol + PA.y0 + 1.6 - this.prof, z, 0.13);
      return false;
    }
    if (e === 'agrafe' || e === 'pose') {
      // une agrafe par fil (1,15 m puis 0,62 m) : la main y va, un petit coup
      const y = sol + (this.nA ? PA.bas : PA.haut);
      va.set(x + c * 0.06, y, z); T.mains(dt, va, null, this.nA ? 0.8 : 0.15);
      this.masse.visible = false;
      if (e === 'agrafe') this.montrer(x + c * 0.06, y, z, 0.11);
      else if (this.te > 0.45) { if (this.nA === 0) this.agrafer(1); else this.suivant(); }
      return false;
    }
    if (e === 'verdict') { T.mains(dt, null, null, 0); if (this.te > 1) { if (++this.k >= PA.n) { this.dire(X.vaT, this.part(0)); this.aller('vaT'); } else this.piquet(); } return false; }
    if (e === 'tend') { va.set(x + c * 0.1, sol + PA.haut, z); T.mains(dt, va, null, 0.15); T.jauge(X.jaugeFil, this.fil, 0.72, 0.9); this.montrer(x + c * 0.06, sol + PA.haut, z, 0.14); return false; }
    if (e === 'tendu') { T.mains(dt, null, null, 0); return this.te > 2.6; }
    return false;
  }
  compterCoups() { const n = Math.round((PA.enfonce - this.prof) / 0.1); this.dire(TX.palissage.planter(Math.ceil(n / 2)), this.part(0.6 * this.prof / PA.enfonce)); }
  frapper() { if (this.e !== 'masse' || this.coup > 0) return; this.bon = this.s >= PA.seuil; this.coup = 0.32; }
  // la masse tenue à deux mains, sa tête au-dessus du piquet (s : de 0, posée dessus, à 1, levée derrière l'épaule)
  balancer(dt, j, x, sol, z) {
    const T = this.T, s = this.s, top = sol + PA.y0 + 0.6 - this.prof + 1.0, c = this.cote;
    va.set(x + c * 0.55 * s, top + 0.06 + 0.6 * s, z); // la tête de la masse
    vb.set(j.pos.x - c * 0.3, Math.min(j.pos.y + 1.12 + 0.5 * s + 0.35 * (1 - this.prof / PA.enfonce), j.pos.y + 1.75), j.pos.z); // les mains
    this.masse.position.copy(vb); this.masse.lookAt(va);
    const l = vb.distanceTo(va); this.masse.scale.set(1, 1, l / 0.86);
    PC.copy(vb); PC.z += 0.07; PR.copy(vb).lerp(va, 0.3); PR.z -= 0.05;
    T.mains(dt, PC, PR, 0.1 * (1 - s), 22);
  }
  agrafer(n) {
    const T = this.T, X = TX.palissage, x = this.rx, z = this.zs[this.k], y = T.c.sol(x, z) + (n ? PA.bas : PA.haut);
    this.nA = n; this.aller('agrafe'); T.jaugeFin(); this.dire(X.agrafes[n], this.part(0.6 + 0.2 * n));
    T.choix([{ txt: X.agrafer[n], x, y: y + 0.24, z, fn: () => {
      const a = this.agrafes[this.k * 2 + n]; a.visible = true; a.position.set(x + this.cote * 0.045, y, z); son.marteau(0.35); T.choix(null);
      if (!n) { this.but[3 - this.k] = 0.35; this.but[2 - this.k] = Math.min(this.but[2 - this.k], 0.6); } // (le fil relevé de ce côté)
      this.aller('pose');
    } }], () => T.fns[0] && T.fns[0]());
  }
  suivant() {
    const T = this.T, X = TX.palissage, x = this.rx, z = this.zs[this.k], bien = this.rates === 0;
    if (bien) this.bons++; else { this.fautes++; T.c.hud.dire([{ txt: X.conseils.travers }]); }
    T.verdict(X.verdicts[bien ? 'bien' : 'travers'], x, T.c.sol(x, z) + 2.2, z, bien);
    this.dire(X.fait(this.k + 1, PA.n), this.part(1));
    this.aller('verdict');
  }
  // au bout du rang : le tendeur, cran par cran ; dans le vert, « C'est tendu »
  tendre0() {
    const T = this.T, X = TX.palissage, x = this.rx, z = this.zt, y = T.c.sol(x, z) + PA.haut;
    this.fil = 0.3; this.aller('tend'); this.tendeur.visible = true; this.tendeur.position.set(x, y, z); this.tendeur.rotation.set(0, 0, 0);
    this.dire(X.tendre, this.part(0.3));
    // (une chose à la fois : « Un cran » ; « C'est tendu » ne paraît qu'une fois dans le vert)
    const cran = { txt: X.cran, x, y: y + 0.32, z, fn: () => {
      this.fil += 0.085 + 0.03 * Math.random(); this.tendeur.rotation.x += 0.7; son.jouer('touche'); this.but.fill(Math.max(0, 0.35 * (1 - (this.fil - 0.3) / 0.5)));
      if (this.fil > 1.02) this.lacher();
      else if (this.fil >= 0.72 && T.nChoix < 2) { this.dire(X.assez, this.part(0.8)); T.choix([{ txt: X.bon, x, y: y + 0.32, z, fn: () => this.lacher() }, { ...cran, y: y - 0.32 }]); }
    } };
    T.choix([cran]);
  }
  lacher() {
    if (this.e !== 'tend') return;
    const T = this.T, X = TX.palissage, v = this.fil > 0.9 ? 'trop' : 'tendu';
    T.choix(null); T.jaugeFin(); this.but.fill(0);
    if (v !== 'tendu') { this.fautes++; T.c.hud.dire([{ txt: X.conseils[v] }]); }
    T.verdict(X.verdicts[v], this.rx, T.c.sol(this.rx, this.zt) + 2.1, this.zt, v === 'tendu');
    this.repare = true; T.c.hud.tache(X.titre, X.fini, 1);
    T.terminer(this, this.fautes === 0 ? 3 : this.fautes <= 2 ? 2 : 1, X.fin(this.bons, PA.n), 0, X.marc);
    this.aller('tendu');
  }
  vue(pc, pr, large) {
    const bout = this.e === 'vaT' || this.e === 'tend', z = bout ? this.zt : this.zs[Math.min(this.k, PA.n - 1)], c = this.cote, q = this.q, y = this.T.c.sol(this.rx, z);
    // (la fin : le rang réparé, vu du bout et de l'autre côté : ses trois piquets et son fil tendu, sous la bannière)
    if (this.e === 'tendu') { pc.set(this.rx - c * 1.3, y + 2.1, this.zt - 3.2); pr.set(this.rx, y + 2.5, this.zs[2] + 3); return; }
    // (de trois quarts, du côté où l'on ne se tient pas : le piquet, le fil et les mains, rien devant)
    const pres = this.e === 'agrafe' || this.e === 'pose' || this.e === 'tend';
    pc.set(this.rx + c * (q.ecart - 0.5), y + (pres ? 1.55 : 1.85), z + (pres ? 1.7 : 2.5) + (large ? 0.3 : 0)); pr.set(this.rx + c * 0.2, y + (pres ? 0.98 : 1.35), z);
  }
  fin() { if (this.g) { this.masse.visible = this.anneau.visible = false; if (!this.repare) this.remettre(); else { this.pend.fill(0); this.tracer(); } } }
}

/* ---------------------------------------------------------------------- le tracteur à laver
   Le nettoyeur haute pression est sur l'aire (lieux.aire), contre le muret ouest. Le tracteur du domaine amené entre les
   deux murets, à pied : la boue paraît (huit plaques : les roues, l'arrière), on fait le tour en trois postes ; on touche
   une plaque, le jet y va, elle part. */
const LA = { x: -88.5, z: -69.3 };
// les postes (repère du tracteur : x à sa gauche, z devant) et leurs plaques de boue [x, y, z, taille]
const POSTES = [
  { p: [2.4, 0.3], b: [[1.34, 0.55, -1.25, 1], [1.34, 1.25, -0.6, 0.9], [1.2, 0.5, 1.55, 0.8]] },
  { p: [0, -3.3], b: [[0.62, 0.95, -1.86, 0.9], [-0.6, 0.7, -1.86, 1]], via: [2.4, -3.1] },
  { p: [-2.4, 0.3], b: [[-1.34, 0.55, -0.55, 1], [-1.34, 1.25, -1.2, 0.9], [-1.2, 0.5, 1.55, 0.8]], via: [-2.4, -3.1] },
];
const N_BOUE = POSTES.reduce((n, P) => n + P.b.length, 0);
class Lavage extends Travail {
  constructor(T) { super(T, 'lavage'); this.lieu = { x: LA.x + 0.75, z: LA.z, y: 1.5 }; this.portee = 1.7; this.k = 0; this.cible = -1; this.tJet = 0; this.faits = 0; this.tSon = 0; this.viaFait = false; this.o = { x: 0, y: 0, z: 0, h: 0 }; this.vp = new THREE.Vector3(); }
  // le nettoyeur, posé sur l'aire dès qu'on approche du domaine (monde) ; la lance, le jet, la boue : au premier lavage
  construire(g) {
    const J = '#e0b12a', N = '#2a2a2e';
    this.nettoyeur = figer(maille(compacter(fusion([B(0.42, 0.5, 0.36, J, LA.x, 0.42, LA.z), B(0.44, 0.1, 0.38, N, LA.x, 0.72, LA.z), C(0.11, 0.11, 0.06, 10, N, LA.x - 0.2, 0.16, LA.z + 0.21, 'z'), C(0.11, 0.11, 0.06, 10, N, LA.x - 0.2, 0.16, LA.z - 0.21, 'z'),
      B(0.04, 0.9, 0.04, N, LA.x - 0.2, 0.7, LA.z + 0.14), B(0.04, 0.9, 0.04, N, LA.x - 0.2, 0.7, LA.z - 0.14), B(0.04, 0.04, 0.32, N, LA.x - 0.2, 1.15, LA.z), C(0.03, 0.03, 0.1, 6, '#c0392b', LA.x + 0.22, 0.5, LA.z, 'x')])), false));
    this.lanceRangee = figer(maille(compacter(fusion([C(0.014, 0.014, 0.95, 6, '#9aa1a8', LA.x + 0.05, 0.6, LA.z + 0.27, 'y'), B(0.05, 0.16, 0.04, N, LA.x + 0.05, 0.2, LA.z + 0.27)])), false, false));
    g.add(this.nettoyeur, this.lanceRangee);
    this.boite = this.T.c.col.boiteC(LA.x, LA.z, 0.6, 0.5);
  }
  outils() {
    if (this.lance) return;
    const g = this.g;
    this.lance = maille(compacter(fusion([C(0.013, 0.013, 0.95, 6, '#9aa1a8', 0, 0, 0.5, 'z'), B(0.045, 0.15, 0.05, '#2a2a2e', 0, -0.06, 0.02), C(0.02, 0.016, 0.05, 6, '#c9a55a', 0, 0, 0.99, 'z')])), true, false);
    this.jet = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 0.5, 1, 6, 1, true), nue(0xe8f4ff, 0.45)); this.jet.matrixAutoUpdate = true;
    this.boue = []; const geo = compacter(S(0.17, '#8a6a48', 0, 0, 0, 1, 0.8, 0.2, 1));
    for (let i = 0; i < N_BOUE; i++) { const m = maille(geo, true, false); m.visible = false; g.add(m); this.boue.push(m); }
    g.add(this.lance, this.jet);
  }
  monde(cam) {
    const pres = (cam.x + 86) ** 2 + (cam.z + 66) ** 2 < 110 * 110;
    if (pres && !this.g) this.groupe();
    if (this.g) this.g.visible = pres;
  }
  get tracteur() { return this.T.c.vehicule('tracteur'); }
  // le tracteur est-il sur l'aire, arrêté ?
  surAire() { const v = this.tracteur; return !!v && Math.abs(v.p.pos.x + 86) < 0.75 && v.p.pos.z > -69.4 && v.p.pos.z < -64.6 && Math.abs(v.p.v) < 0.3 && Math.abs(Math.sin(v.p.h)) < 0.2; }
  offre(p) {
    if ((p.x - this.lieu.x) ** 2 + (p.z - this.lieu.z) ** 2 > this.portee * this.portee) return null;
    // (31/12/2026 : ni la remorque ou la citerne attelée, ni des cartons sur le plateau sous le jet)
    const v = this.tracteur, R = this.T.c.jeu.remorque, non = !this.surAire() ? TX.lavage.ou : R && R.attelee ? TX.lavage.attele : v && v.p.charge > 0 ? TX.lavage.charge : null;
    return this.T.proposer(this, TX.etiquettes.lavage, LA.x, 1.6, LA.z, non);
  }
  // un point du repère du tracteur, dans le monde
  pt(x, y, z, v) { const o = this.o, co = Math.cos(o.h), si = Math.sin(o.h); return v.set(o.x + x * co + z * si, o.y + y, o.z - x * si + z * co); }
  debut() {
    const v = this.tracteur, o = this.o;
    this.groupe().visible = true; this.outils();
    o.x = v.p.pos.x; o.y = v.p.pos.y; o.z = v.p.pos.z; o.h = v.p.h;
    let i = 0;
    for (const P of POSTES) for (const b of P.b) {
      const m = this.boue[i++]; this.pt(b[0], b[1], b[2], m.position); m.rotation.set(0, o.h + (Math.abs(b[0]) > 1 ? Math.PI / 2 : 0), 0); m.scale.setScalar(b[3] * 1.5); m.visible = true; m.userData.k = 1;
    }
    this.k = 0; this.cible = -1; this.faits = 0; this.fautes = 0; this.viaFait = true;
    this.lance.visible = true; this.lanceRangee.visible = false; this.jet.visible = false;
    this.T.c.hud.dire(TX.lavage.debut);
    this.aller('va');
  }
  // la première plaque du poste k (son rang dans this.boue)
  i0(k) { let n = 0; for (let i = 0; i < k; i++) n += POSTES[i].b.length; return n; }
  choisir() {
    const T = this.T, P = POSTES[this.k], i0 = this.i0(this.k), L = [];
    P.b.forEach((b, n) => { const m = this.boue[i0 + n]; if (m.visible) L.push({ txt: TX.lavage.jet, x: m.position.x, y: m.position.y + 0.1, z: m.position.z, fn: () => { this.cible = i0 + n; this.tJet = 0; T.choix(null); } }); });
    if (L.length) T.choix(L); else { T.choix(null); if (++this.k >= POSTES.length) { T.info(null); T.terminer(this, 3, TX.lavage.fin, 0, TX.lavage.marc); this.aller('fini'); } else { this.viaFait = !POSTES[this.k].via; this.aller('va'); } }
  }
  maj(dt, t) {
    const T = this.T, j = this.j, P = POSTES[Math.min(this.k, POSTES.length - 1)];
    this.te += dt;
    if (this.e === 'fini') { this.tenir(dt, j, null); return this.te > 0.6; }
    if (this.e === 'va') {
      // par le coin du tracteur, puis au poste
      const q = this.viaFait ? P.p : P.via, c = this.pt(q[0], 0, q[1], this.vp);
      this.tenir(dt, j, null);
      if (T.marcher(dt, t, c.x, c.z, 2.2) || this.te > 9) { if (!this.viaFait) { this.viaFait = true; this.te = 0; } else { this.aller('poste'); T.info(TX.lavage.compte(this.faits, N_BOUE), this.o.x, this.o.y + 3.3, this.o.z); this.choisir(); } }
      return false;
    }
    // au poste : tourné vers le tracteur ; une plaque visée : le jet, elle fond
    this.pt(0, 0, P.p[1] * (P.p[0] ? 1 : 0.4), va); T.tourner(dt, t, Math.atan2(va.x - j.pos.x, va.z - j.pos.z));
    const m = this.cible >= 0 ? this.boue[this.cible] : null;
    this.tenir(dt, j, m);
    if (m) {
      this.tJet += dt;
      const k = m.userData.k = Math.max(0, 1 - this.tJet / 1.15);
      m.scale.setScalar(Math.max(0.01, k) * 1.5 * (0.8 + 0.2 * Math.sin(t * 40)));
      if ((this.tSon -= dt) <= 0) { this.tSon = 0.28; son.jet(0.8); }
      for (let i = 0; i < 2; i++) T.c.emettre(m.position.x + (Math.random() - 0.5) * 0.3, m.position.y + (Math.random() - 0.5) * 0.3, m.position.z + (Math.random() - 0.5) * 0.3, (j.pos.x - m.position.x) * (0.3 + Math.random() * 0.5), 0.4 + Math.random(), (j.pos.z - m.position.z) * (0.3 + Math.random() * 0.5), 0.5, Math.random() < 0.3 ? 0x7a6650 : 0xe8f4ff, 0.07, 9.8, 0.04);
      if (k <= 0) { m.visible = false; this.cible = -1; this.faits++; son.jouer('tap'); T.info(TX.lavage.compte(this.faits, N_BOUE), this.o.x, this.o.y + 3.3, this.o.z); this.choisir(); }
    }
    return false;
  }
  // la lance à deux mains, pointée vers la plaque visée (ou devant soi, vers le bas) ; le jet
  tenir(dt, j, m) {
    const T = this.T;
    if (m) vb.copy(m.position); else vb.set(j.pos.x + Math.sin(j.h) * 1.6, j.pos.y + 0.3, j.pos.z + Math.cos(j.h) * 1.6);
    va.set(j.pos.x + Math.sin(j.h) * 0.32 - Math.cos(j.h) * 0.16, j.pos.y + 1.02, j.pos.z + Math.cos(j.h) * 0.32 + Math.sin(j.h) * 0.16);
    PC.copy(va).lerp(vb, 0.22); PC.y = Math.max(PC.y, j.pos.y + 0.95);
    T.mains(dt, va, PC, 0.08, 18);
    T.mondeMain(T.O.d, j, va); this.lance.position.copy(va); this.lance.lookAt(vb);
    this.jet.visible = !!m;
    if (m) { this.lance.updateMatrix(); PR.set(0, 0, 1.0).applyMatrix4(this.lance.matrix); tendre(this.jet, PR, vb, 0.03); }
  }
  vue(pc, pr, large) {
    const P = POSTES[Math.min(this.k, POSTES.length - 1)], s = P.p[0] ? Math.sign(P.p[0]) : 0, d = large ? 1.35 : 1;
    if (s) { this.pt(s * 3.0, 2.3, -4.3 * d, pc); this.pt(s * 1.25, 0.9, 0.3, pr); } else { this.pt(2.2 * d, 2.3, -3.3 - 3.0 * d, pc); this.pt(0, 1.0, -1.6, pr); }
  }
  fin() { if (!this.lance) return; this.lance.visible = false; this.jet.visible = false; this.lanceRangee.visible = true; for (const m of this.boue) m.visible = false; }
}

/* ---------------------------------------------------------------------- des visiteurs au caveau
   Refait le 26/12/2026 (Teddy : plus de redites, « le tonneau sera proche du bureau ou je vais pouvoir leur faire une vraie
   facture avec la caisse de Vitisoft »). Un tonneau debout devant le bureau du chai (entre la porte et le demi-fût du buis,
   hors du chemin des véhicules), trois vins, un crachoir. Des gens de passage (une à trois personnes : CAVEAU.visites),
   de 10 h à 18 h : ils entrent par le portail, on leur sert le vin qu'ils demandent (verres.js), on répond à leurs
   questions ; ils disent ce qu'ils prennent et comment ils paient. La vente : au portable du bureau, Vitisoft, « Caisse »
   (caisse.js : la même qu'aux portes ouvertes, par VenteCaveau) ; la facture sortie, la vente est comptée (une fois), et
   ils repartent avec leurs cartons.
   etat : non ; prepare (créés un par un) ; attendus (au portail) ; arrivent ; la (au tonneau, à accueillir) ; caisse (leur
   commande dite, ils attendent la facture) ; servis (facture faite, ils attendent qu'on ressorte) ; partis ; fini.
   T.E.d (gardé) : combien de fois chaque ligne des réserves a servi (choisir), la commande en attente (en...), le nombre de
   factures (nf) et les six dernières, le jour où ils sont partis sans facture (vn). */
const CA = { x: -78.75, z: -59.1, joueur: { x: -77.85, z: -59.62 }, places: [[-79.6, -58.35], [-79.82, -59.25], [-79.35, -60.08]],
  sortie: [[-81.6, -57.6], [-84.8, -53.5], [-88.5, -44], [-90.6, -35.2], [-90.6, -16]], porte: { x: -76.75, z: -60.6, y: 2.2 } };
const VINS_CV = Object.keys(CV.vins), PATIENCE = 240, FACTURES_CV = 500;
const LIBRE_CV = { resoudre: () => false, rangs: () => false }; // (coincés : ils passent, comme les ouvriers du parvis)
// La caisse de Vitisoft pour ces visiteurs : ce que caisse.js demande à la mission 4 (mission4.js), les mêmes calculs
class VenteCaveau {
  constructor(W) { this.W = W; this.etape = 'caveau'; this.degust = { facture: null }; this.degustAFaire = false; this.feuille = null; this.caisse = { i: 0, tickets: [], bilan: null }; }
  get P4() { return this.W.T.c.jeu.portes; }
  get clientCaisse() { return this.W.enAttente ? this.W.commande : null; }
  get dateJ() { return ''; }
  sousTotal(l) { return this.P4.sousTotal(l); }
  total(l, r) { return this.P4.total(l, r); }
  bouteilles(l) { return this.P4.bouteilles(l); }
  compterService() {}
  aideCaisse() {}
  sortirDegustation() { return null; }
  numero() { return this.W.numero((this.W.T.E.d.nf || 0) + 1); }
  // la facture : null, elle est sortie (la vente comptée : Caveau.facturer) ; sinon ce que redisent les visiteurs
  encaisser(t) {
    const C = this.clientCaisse, r = C && this.P4.verifier(C, t);
    if (!C) return null;
    if (r) return r[1];
    const k = { ...this.P4.ticketDe(C, this.W.T.c.jeu.minutes), no: this.numero() };
    this.caisse.tickets = [k]; this.caisse.i = 1; // (guidé la première fois)
    this.W.facturer(k);
    return null;
  }
}
class Caveau extends Travail {
  constructor(T) {
    super(T, 'caveau'); this.recul = 1.0; this.portee = 2.7; this.lieu = { x: CA.x - 0.5, z: CA.z, y: 2.1 };
    this.etat = 'non'; this.gens = null; this.V = null; this.commande = null; this.vente = new VenteCaveau(this);
    this.k = 0; this.score = 0; this.tAppel = 6; this.boite = null; this.dit = false; this.fautesVin = 0; this.avis = false;
    this.pas = [0, 0, 0]; this.bloque = [0, 0, 0]; this.etqs = []; this.regard = { x: 0, y: 0, z: 0 }; this.patience = 0; this.tServis = 0; this.presse = false; this.ordre = [0, 1, 2]; this.nb = 0; this.nAppel = 0; this.bilan = null; this.tBilan = 0; this.reprise = false;
  }
  get present() { return this.etat !== 'non'; }
  get partis() { return this.etat === 'partis' || this.etat === 'fini'; }
  get enAttente() { return this.etat === 'caisse'; }
  // (bureau.js : au tonneau, « Accueillir les visiteurs » passe devant « Entrer au bureau » ; jamais une fois la commande dite)
  cede(p) { return this.etat === 'la' && !!this.T.offre && this.T.offre.W === this && (p.x - CA.x) ** 2 + (p.z - CA.z) ** 2 < (p.x - CA.porte.x) ** 2 + (p.z - CA.porte.z) ** 2; }
  // (31/12/2026 : personne au caveau un jour férié, Noël, le jour de l'An)
  heures() { return this.T.E.d.vn === this.T.jour + 1 || ferie(jourDe(this.T.c.jeu.minutes)) ? FERME : this.enAttente ? [HEURES_CAVEAU[0], HEURES_CAVEAU[1] + 30] : HEURES_CAVEAU; }
  site() { return this.enAttente ? CA.porte : this.lieu; }

  /* les réserves : n lignes parmi les moins servies (cle : la réserve, sauvée dans T.E.d), au hasard entre celles-là */
  choisir(cle, liste, n, r) { const d = this.T.E.d; return liste.map(i => [d[cle + i] || 0, r(), i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, n).map(x => x[2]); }
  servi(cle, i) { const d = this.T.E.d; d[cle + i] = (d[cle + i] || 0) + 1; }
  un(cle, L, r) { const i = this.choisir(cle, L.map((_, k) => k), 1, r)[0]; this.servi(cle, i); return i; }
  hasard() { const d = this.T.E.d; return hasard(9176 + (d.n || 0) * 131 + this.T.jour * 17); }

  construire(g) {
    const CH = '#8a5a34', FER = '#3a3a3e', L = [C(0.29, 0.34, 0.32, 12, CH, CA.x, 0.79, CA.z), C(0.34, 0.34, 0.3, 12, '#946a40', CA.x, 0.48, CA.z), C(0.34, 0.29, 0.32, 12, CH, CA.x, 0.17, CA.z), C(0.3, 0.3, 0.02, 12, '#a27a4e', CA.x, 0.955, CA.z)];
    for (const y of [0.12, 0.36, 0.62, 0.86]) L.push(C(0.345, 0.345, 0.035, 12, FER, CA.x, y, CA.z));
    // le crachoir, deux verres retournés
    L.push(C(0.075, 0.055, 0.15, 10, '#b3bac2', CA.x + 0.02, 1.04, CA.z - 0.19), C(0.03, 0.02, 0.07, 8, '#dfe9ee', CA.x - 0.18, 1.0, CA.z - 0.1), C(0.03, 0.02, 0.07, 8, '#dfe9ee', CA.x + 0.18, 1.0, CA.z - 0.08));
    this.table = figer(maille(compacter(fusion(L)), false));
    g.add(this.table);
    // une bouteille par vin du domaine ; on montre les trois du jour (dresser)
    this.bts = VINS_CV.map(id => { const m = figer(maille(bouteille(CV.vins[id].verre), false)); g.add(m); return m; });
  }
  dresser() { VINS_CV.forEach((id, i) => { const k = this.V.vins.indexOf(id), m = this.bts[i]; m.visible = k >= 0; if (k >= 0) { m.position.set(CA.x - 0.14 + k * 0.13, 0.965, CA.z + 0.13); m.updateMatrix(); } }); }
  // La visite du jour : qui vient, les trois vins (le Clos 2025 une fois habillé : la mission 3 gagnée)
  tirer() {
    const apres = jourDe(this.T.c.jeu.minutes) >= NOEL_PASSE;
    const r = this.hasard(), i = this.choisir('v', CV.visites.map((_, k) => k).filter(k => !(apres && CV.visites[k].noel)), 1, r)[0], ok = VINS_CV.map((_, k) => k).filter(k => VINS_CV[k] !== 'clos2025' || SAUVE.gagnees.habillage);
    this.V = { i, F: CV.visites[i], vins: this.choisir('w', ok, 3, r).sort((a, b) => a - b).map(k => VINS_CV[k]), compte: false };
  }
  // la commande de la visite : les produits, la remise due, le règlement (la caisse : comme un client de la mission 4)
  commander(tier, p, a) {
    const P4 = this.T.c.jeu.portes, { F, vins, i } = this.V, X = CV.commande;
    const achats = CV.paniers[tier][p].map(([w, q]) => [typeof w === 'number' ? vins[w] : w, q]), c = { carte: F.fiche === 'carte', club: F.fiche === 'club' }, du = P4.remiseDe(achats, c), tot = P4.total(achats, du.taux);
    const percu = F.paie === 'especes' ? Math.ceil(tot / 10) * 10 : 0, un = X.produits;
    const dits = achats.map(([id, q]) => (q > 1 ? X.nombres[q] + ' ' + un[id][1] : un[id][0])), l = dits.length > 1 ? dits.slice(0, -1).join(', ') + ' et ' + dits[dits.length - 1] : dits[0];
    const paie = F.paie === 'especes' ? X.paie.especes(percu) : X.paie[F.paie];
    const dit = [X.debut[tier][a].replace('{l}', l).replace('{L}', l[0].toUpperCase() + l.slice(1)), F.fiche ? X.fiche[F.fiche] : '', paie + ', ' + X.ticket[F.ticket]].filter(Boolean).join(' ');
    this.commande = { id: 'caveau' + i, caveau: true, nom: F.nom, ini: F.ini, coul: F.coul, fem: F.gens[0][1], nouveau: F.fiche === 'nouveau', ...c, email: F.fiche !== 'nouveau', points: F.fiche === 'carte' || F.fiche === 'club' ? 40 + i * 10 : 0,
      dit, achats, paiement: F.paie, percu, ticket: F.ticket, remise: du.taux, motif: du.motif, du, tier };
    this.vente.caisse.i = this.T.E.d.nf ? 1 : 0;
  }
  creer() {
    const F = this.V.F, k = this.gens ? this.gens.length : 0, T = this.T;
    if (k >= F.gens.length) return true;
    const r = hasard(97 * this.V.i + 13 * k + 5), [nom, femme, age] = F.gens[k], P = CA.places[k];
    const p = new Pieton(perso(tirerApparence(r, { femme, age, hiver: true, canne: false })));
    p.nomCv = nom; p.h0 = Math.atan2(CA.x - P[0], CA.z - P[1]); p.placer(P[0], P[1], p.h0);
    p.etq = this.etqs[k] || (this.etqs[k] = T.c.hud.etiquette('', 'bulle')); p.m.groupe.visible = false; T.c.scene.add(p.m.groupe);
    p.servable = true; p.surServi = () => {}; // (verres.js : ni la réplique du premier verre, ni la dégustation de la tournée)
    if (this.gens) this.gens.push(p); else this.gens = [p];
    return this.gens.length >= F.gens.length;
  }
  dressable(cam) {
    const T = this.T, d2 = (cam.x - CA.x) ** 2 + (cam.z - CA.z) ** 2;
    if (!(T.horsChamp(CA.x, CA.z, 2.5) || d2 > 45 * 45)) return false;
    va.set(CA.x, 0, CA.z); T.c.pousser?.(va, 1.1); // (un véhicule laissé là : pas de tonneau dessous)
    return Math.hypot(va.x - CA.x, va.z - CA.z) < 0.01;
  }
  // deux fois par seconde : le tonneau se pose hors du champ ou de loin, ils entrent par le portail ; la patience
  monde(cam, m) {
    const T = this.T, E = T.E, jour = jourDe(m), jeu = T.c.jeu, d2 = (cam.x - CA.x) ** 2 + (cam.z - CA.z) ** 2, pres = d2 < 95 * 95;
    // une commande dite un autre jour (la nuit, une partie reprise plus tard) : ils sont repartis
    if (E.e.caveau && E.d.enJ !== jour + 1 && this.etat !== 'caisse') T.etape(this, 0);
    const voulu = pres && T.aFaire(this, m) && !T.c.cour() && (E.t || E.v.caveau || jour > 0); // (le premier soir, la cour reste comme elle est : une fois le tableau lu, ou à partir du lendemain)
    if (this.etat === 'non') {
      if (!voulu || !this.dressable(cam)) return;
      const attend = E.e.caveau > 0;
      if (attend) { const i = E.d.enV % CV.visites.length; this.V = { i, F: CV.visites[i], vins: String(E.d.enW).split('').map(k => VINS_CV[k - 1]), compte: true }; } else this.tirer();
      this.groupe().visible = true; this.dresser(); this.etat = 'prepare'; this.reprise = attend;
      if (!this.boite) this.boite = T.c.col.boiteC(CA.x, CA.z, 0.7, 0.7);
      return;
    }
    if (this.etat === 'prepare') { if (this.creer()) this.etat = 'attendus'; return; }
    if (T.actif === this) return;
    if (this.tBilan > 0 && (this.tBilan -= 0.5) <= 0 && !jeu.dedans && !jeu.pc.ouvert && !jeu.tel.ouvert) T.c.hud.banniere(...this.bilan, 5);
    if (this.etat === 'caisse') {
      if (E.d.enJ !== jour + 1) { T.etape(this, 0); this.ranger(); return; }
      const occupe = jeu.dedans === 'bureau' || (jeu.pc && jeu.pc.ouvert) || (jeu.tel && jeu.tel.ouvert);
      if (!occupe) {
        this.patience -= 0.5;
        if (this.patience < 45 && !this.presse && pres) { this.presse = true; T.c.hud.bulle(this.gens[0].etq, CV.presse, 3.5); }
        if (this.patience <= 0 || T.c.cour() || !dansHeures(m, this.heures())) this.abandon();
      }
      return;
    }
    if (this.etat === 'servis') { if (!jeu.dedans && !jeu.pc.ouvert && (this.tServis += 0.5) >= 1) this.repartir(); return; }
    if (this.etat === 'partis') return;
    // (un autre jour, le tonneau encore devant nous : il reste, d'autres arrivent)
    if (this.etat === 'fini') { if (voulu) { this.congedier(); this.tirer(); this.dresser(); this.reprise = false; this.etat = 'prepare'; } else if (!pres || T.horsChamp(CA.x, CA.z, 2.5)) this.ranger(); return; }
    if (!voulu) {
      if (!pres || this.etat === 'attendus') this.ranger();
      else { T.c.hud.bulle(this.gens[0].etq, CV.parti.avant, 3); this.filer(); }
      return;
    }
    if (this.etat === 'attendus') {
      const n = CA.sortie.length, A = CA.sortie[n - 1], loin = d2 > 75 * 75 || this.reprise;
      if (loin || (cam.x - A[0]) ** 2 + (cam.z - A[1]) ** 2 > 30 * 30 || T.horsChamp(A[0], A[1], 2)) {
        this.gens.forEach((p, i) => { p.m.groupe.visible = true; if (loin) p.placer(CA.places[i][0], CA.places[i][1], p.h0); else p.placer(A[0] + i * 0.7, A[1] + i * 0.9, Math.PI); this.pas[i] = n - 2; this.bloque[i] = 0; });
        this.etat = loin ? 'la' : 'arrivent';
        if (this.reprise) { this.reprise = false; const d = E.d; this.commander(d.enS, d.enP, d.enA); this.attendre(); }
      }
    }
  }
  attendre() { this.etat = 'caisse'; this.patience = PATIENCE; this.presse = false; this.tAppel = 12; }
  // ils repartent sans facture : poliment, et l'on n'en revoit plus de la journée
  abandon() { const T = this.T; T.E.d.vn = T.jour + 1; T.etape(this, 0); this.commande = null; T.c.hud.bulle(this.gens[0].etq, CV.parti.caisse, 3.5); T.c.hud.dire(CV.annulee); this.filer(); }
  filer() { this.etat = 'partis'; this.pas.fill(0); this.bloque.fill(0); }
  // la facture faite, le joueur ressorti : un mot, les cartons dans les bras, le portail
  repartir() {
    const T = this.T, n = Math.min(4, Math.max(1, Math.ceil(this.nb / 6))), G = this.gens, deux = G.length > 1 && n > 1;
    G.forEach((p, i) => { if (i === 0 || (i === 1 && deux)) this.porter(p, i ? Math.floor(n / 2) : deux ? Math.ceil(n / 2) : Math.min(3, n)); });
    T.c.hud.bulle(G[0].etq, this.V.F.adieu, 4); T.c.hud.dire([{ qui: 'Vous', txt: CV.merci[this.un('g', CV.merci, this.hasard())] }]);
    this.tBilan = this.bilan ? 4.5 : 0; // (la bannière, sortie pendant qu'on était au portable, se revoit dehors : après leur adieu, jamais par-dessus)
    T.sauver(); this.filer();
  }
  porter(p, n) { const o = pileCartons(n); o.scale.setScalar(1 / p.m.echelle); o.position.set(0, 0.95, 0.36); o.visible = true; o.computeBoundingSphere?.(); p.m.groupe.add(o); p.porte = o; }
  // les visiteurs d'avant, rendus à la mémoire
  congedier() {
    const T = this.T;
    if (this.gens) for (const p of this.gens) { T.c.scene.remove(p.m.groupe); p.m.groupe.traverse(o => { if (o.isSkinnedMesh) { o.geometry.dispose(); o.skeleton.dispose(); } }); T.c.hud.placer(p.etq, 0, 0, 0, false); }
    this.gens = null;
  }
  ranger() {
    const T = this.T;
    this.etat = 'non'; this.commande = null; this.V = null; if (this.g) this.g.visible = false;
    this.congedier();
    if (this.boite) { T.c.col.retirer(this.boite); this.boite = null; }
  }
  offre(p, m) {
    if (this.etat === 'la') return super.offre(p, m);
    if (this.etat !== 'caisse' || (p.x - this.lieu.x) ** 2 + (p.z - this.lieu.z) ** 2 > this.portee * this.portee) return null;
    return this.T.proposer(this, CV.etiquette, CA.x, 2.1, CA.z, null, () => this.T.c.hud.dire([{ qui: this.gens[0].nomCv, txt: this.commande.dit }, { txt: CV.consigne }]));
  }
  // marcher vers un point ; bloqué trois secondes, on passe au travers (jamais plantés dans la cour) ; hors des véhicules
  marcher(p, i, x, z, dt, t) {
    const T = this.T, dx = x - p.pos.x, dz = z - p.pos.z, ax = p.pos.x, az = p.pos.z;
    p.update(dt, dx, dz, 1, false, this.bloque[i] > 3 ? LIBRE_CV : T.c.col, t, 1.35);
    this.ecarter(p);
    if (Math.hypot(p.pos.x - ax, p.pos.z - az) < 0.3 * dt) this.bloque[i] += dt; else if (this.bloque[i] < 3) this.bloque[i] = 0;
  }
  ecarter(p) { if (this.bloque[this.gens.indexOf(p)] > 6) return; this.T.c.pousser?.(p.pos, p.r); }
  // ils vivent (maj des travaux, chaque image tant qu'ils sont là et près) : ils attendent, appellent ; partis, ils marchent
  vivre(dt, t, cam) {
    const T = this.T, G = this.gens, h = T.c.hud;
    if (!G || !G[0].m.groupe.visible) return false;
    const d2 = (cam.x - G[0].pos.x) ** 2 + (cam.z - G[0].pos.z) ** 2, S = CA.sortie;
    for (const p of G) h.placer(p.etq, p.pos.x, p.pos.y + 2.05, p.pos.z, p.etq.t > 0);
    if (this.etat === 'partis') {
      // vers le portail, l'un derrière l'autre ; hors de la vue, ils disparaissent
      let finis = 0;
      G.forEach((p, i) => {
        p.regard = null;
        const q = S[Math.min(this.pas[i], S.length - 1)];
        if (Math.hypot(q[0] + i * 0.7 - p.pos.x, q[1] - p.pos.z) < 0.6 && this.pas[i] < S.length) { this.pas[i]++; this.bloque[i] = 0; }
        if (this.pas[i] >= S.length) { finis++; p.update(dt, 0, 0, 0, false, T.c.col, t); } else this.marcher(p, i, q[0] + i * 0.7, q[1], dt, t);
      });
      if ((finis === G.length || d2 > 70 * 70) && G.every(p => T.horsChamp(p.pos.x, p.pos.z, 2))) { for (const p of G) { p.m.groupe.visible = false; h.placer(p.etq, 0, 0, 0, false); } this.etat = 'fini'; return false; }
      return true;
    }
    if (this.etat === 'arrivent') {
      // par le portail puis la cour, l'un derrière l'autre, jusqu'à leur place autour du tonneau
      let finis = 0;
      G.forEach((p, i) => {
        const k = this.pas[i], q = k >= 0 ? S[k] : CA.places[i], x = q[0] + (k >= 0 ? i * 0.7 : 0), d = Math.hypot(x - p.pos.x, q[1] - p.pos.z);
        if (k >= 0 && d < 0.6) { this.pas[i]--; this.bloque[i] = 0; }
        if (k < 0 && d < 0.14) { finis++; p.h = versAngle(p.h, p.h0, dt * 4); p.update(dt, 0, 0, 0, false, T.c.col, t); } else this.marcher(p, i, x, q[1], dt, t);
      });
      if (finis === G.length || d2 > 80 * 80) { if (finis < G.length) G.forEach((p, i) => p.placer(CA.places[i][0], CA.places[i][1], p.h0)); this.etat = 'la'; }
      return true;
    }
    if (d2 > 60 * 60) return this.present;
    const j = this.j, pres = Math.hypot(j.pos.x - CA.x, j.pos.z - CA.z) < 14 && !T.c.jeu.dedans, R = this.regard;
    R.x = j.pos.x; R.y = j.pos.y + 1.55; R.z = j.pos.z;
    G.forEach(p => {
      p.regard = pres || T.actif === this ? R : null;
      p.h = versAngle(p.h, T.actif === this || pres ? Math.atan2(j.pos.x - p.pos.x, j.pos.z - p.pos.z) : p.h0, dt * 3);
      p.update(dt, 0, 0, 0, false, T.c.col, t); this.ecarter(p);
    });
    if (!T.actif && pres && (this.etat === 'la' || this.etat === 'caisse') && (this.tAppel -= dt) <= 0) {
      const L = this.etat === 'la' ? this.V.F.appels : CV.attente, p = G[Math.floor(Math.random() * G.length)];
      this.tAppel = (this.etat === 'la' ? 9 : 20) + Math.random() * 6; this.nAppel = ((this.nAppel || 0) + 1) % L.length;
      h.bulle(p.etq, L[this.nAppel], 2.6); p.salut = !p.salut;
    }
    return true;
  }
  // (verres.js : pendant la dégustation seulement, et tant qu'ils ont un verre à finir ; sinon « Servir un verre » passerait
  // devant « Accueillir les visiteurs »)
  candidats(f) { const G = this.gens; if (G && !this.partis && (this.T.actif === this || (this.etat === 'la' && G.some(p => p.verre > 0)))) for (const p of G) if (p.m.groupe.visible) f(p, 2.2); }
  debut() {
    const T = this.T, V = this.V, d = T.E.d, r = this.hasard();
    this.k = 0; this.score = 0; this.fautes = 0; this.dit = false; this.avis = false;
    // la visite et ses vins comptent une fois, même si l'on s'arrête en route et qu'on recommence
    if (!V.compte) { V.compte = true; this.servi('v', V.i); V.vins.forEach(id => this.servi('w', VINS_CV.indexOf(id))); }
    d.n = (d.n || 0) + 1;
    V.dem = V.vins.map(id => CV.demandes[id][this.un('d' + VINS_CV.indexOf(id) + '-', CV.demandes[id], r)]);
    V.av = V.vins.map(id => CV.avis[id][this.un('a' + VINS_CV.indexOf(id) + '-', CV.avis[id], r)]);
    V.qs = this.choisir('q', CV.questions.map((_, i) => i), 3, r); V.moi = CV.moi[this.un('m', CV.moi, r)];
    this.ordre = [1, 2, 3].map(i => [r(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    T.sauver();
    T.c.hud.dire([{ qui: this.gens[0].nomCv, txt: V.F.bonjour }, { qui: 'Vous', txt: V.F.moi }]);
    this.aller('va');
  }
  // qui boit le vin k, qui pose la question
  qui(k) { return this.gens[k % this.gens.length]; }
  demander() {
    const T = this.T, V = this.V, vin = V.vins[this.k], p = this.qui(this.k), txt = V.dem[this.k];
    this.aller('choix');
    T.c.hud.dire([{ qui: p.nomCv, txt }]);
    T.info(txt, CA.x, 3.08, CA.z);
    p.salut = !p.salut;
    this.fautesVin = this.fautes;
    T.choix(V.vins.map((v, i) => ({ txt: CV.vins[v].servir, x: CA.x, y: 2.72 - i * 0.34, z: CA.z, fn: () => {
      if (v !== vin) { this.fautes++; son.jouer('erreur'); T.c.hud.bulle(p.etq, CV.erreur[this.un('e', CV.erreur, Math.random)].replace('{vin}', CV.vins[vin].nom), 2.4); return; }
      if (this.fautesVin === this.fautes) this.score++;
      T.choix(null); T.info(null); T.c.verres.servir(p); this.aller('sert');
      if (!this.dit) { this.dit = true; T.c.hud.dire([{ qui: 'Vous', txt: V.moi }]); }
    } })));
  }
  questionner() {
    const T = this.T, i = this.V.qs[this.k], Q = CV.questions[i], p = this.qui(this.k + 1), o = this.ordre;
    this.aller('question'); this.servi('q', i); T.sauver();
    T.c.hud.dire([{ qui: p.nomCv, txt: Q[0] }]);
    T.info(Q[0], CA.x, 3.08, CA.z);
    T.choix([0, 1, 2].map(n => { const k = o[(n + this.k) % 3]; return { txt: Q[k], x: CA.x, y: 2.72 - n * 0.34, z: CA.z, fn: () => {
      const bon = k === 1;
      if (bon) this.score++; else this.fautes++;
      T.choix(null); T.info(null);
      T.c.hud.dire([{ qui: 'Vous', txt: Q[k] + '.' }, { qui: p.nomCv, txt: Q[bon ? 4 : 5] }]);
      son.jouer(bon ? 'notif' : 'tap'); p.salut = !p.salut;
      this.aller('reponse');
    } }; }));
  }
  maj(dt, t) {
    const T = this.T, j = this.j, h = T.c.hud;
    this.te += dt;
    if (this.e === 'va') { T.mains(dt, null, null, 0); if (T.marcher(dt, t, CA.joueur.x, CA.joueur.z) || this.te > 6) { this.aller('salue'); } return false; }
    // (les mains devant soi : sans cela, à l'arrêt, le personnage sort son téléphone ; pendant le service, verres.js les mène)
    if (!j.service) { T.mains(dt, null, null, 0); T.tourner(dt, t, Math.atan2(CA.x - j.pos.x - 0.5, CA.z - j.pos.z)); } else { j.outil = null; T.c.gestes.immobile(dt, t); }
    if (this.e === 'salue') { if (this.te > 1.6 && (!h.parle || this.te > 9)) this.demander(); }
    else if (this.e === 'sert') {
      const p = this.qui(this.k);
      if (!j.service && this.te > 1 && !this.avis) { this.avis = true; h.bulle(p.etq, this.V.av[this.k], 2.8); }
      if (!j.service && this.te > 5.4) { this.avis = false; this.questionner(); }
    } else if (this.e === 'reponse') {
      if (this.te > 2.5 && (!h.parle || this.te > 10)) { if (++this.k >= 3) this.conclure(); else this.demander(); }
    } else if (this.e === 'vente') { if (this.te > 2 && (!h.parle || this.te > 14)) return true; }
    return false;
  }
  // la dégustation finie : ils disent leur commande (gardée : une page fermée n'y change rien le même jour), on passe au bureau
  conclure() {
    const T = this.T, d = T.E.d, V = this.V, r = this.hasard(), tier = this.score >= 5 ? 3 : this.score >= 3 ? 2 : 1;
    const p = this.un('p' + tier + '-', CV.paniers[tier], r), a = this.un('o' + tier + '-', CV.commande.debut[tier], r), b = this.un('b', CV.auBureau, r);
    d.enV = V.i; d.enS = tier; d.enP = p; d.enA = a; d.enW = Number(V.vins.map(id => VINS_CV.indexOf(id) + 1).join('')); d.enJ = T.jour + 1;
    this.commander(tier, p, a); this.attendre(); T.etape(this, 1);
    T.info(this.commande.dit, CA.x, 2.95, CA.z);
    T.c.hud.dire([{ qui: this.gens[0].nomCv, txt: this.commande.dit }, { qui: 'Vous', txt: CV.auBureau[b] }, { txt: CV.consigne }]);
    this.aller('vente');
  }
  numero(n) { return 'F-2026-' + String(FACTURES_CV + n).padStart(4, '0'); }
  // la facture sortie de la caisse (VenteCaveau) : la vente comptée, une fois ; ils attendent qu'on ressorte
  facturer(k) {
    const T = this.T, d = T.E.d, P4 = T.c.jeu.portes, n = d.nf = (d.nf || 0) + 1, e = P4.ht(k.lignes, k.total), tier = this.commande.tier;
    d['f' + n] = Math.round(k.total * 100); d['fv' + n] = this.V.i; d['fj' + n] = T.jour;
    for (const c of ['f', 'fv', 'fj']) delete d[c + (n - 6)];
    this.nb = P4.bouteilles(k.lignes); this.etat = 'servis'; this.tServis = 0;
    const txt = CV.fin(this.nb, k.no, eur(e));
    this.bilan = [TX.banniere + ' ' + '★'.repeat(tier) + '☆'.repeat(3 - tier), FICHE[this.id].nom + '. ' + txt];
    T.terminer(this, tier, txt, e, null);
  }
  // les dernières factures du caveau, la plus récente d'abord (pc.js : la liste des factures de Vitisoft)
  factures() { const d = this.T.E.d, L = []; for (let n = d.nf || 0; n > 0 && d['f' + n] !== undefined; n--) L.push({ no: this.numero(n), jour: d['fj' + n], nom: CV.visites[d['fv' + n] % CV.visites.length].nom, ttc: d['f' + n] / 100 }); return L; }
  vue(pc, pr, large) { pc.set(CA.x - 1.0, large ? 2.3 : 2.05, CA.z + (large ? 5.2 : 4.3)); pr.set(CA.x, large ? 1.75 : 1.5, CA.z - 0.2); }
  fin() { this.avis = false; this.T.info(null); }
}

/* ---------------------------------------------------------------------- les colis de Noël
   Une table de préparation dans la halle (au sud du passage des véhicules) : un carton ouvert, des bouteilles des trois
   vins. Trois colis de trois bouteilles, d'après leur bon ; fermés, ils s'empilent au bout de la table (étape 1). Le van
   du domaine près de la porte du chai : on les y porte (gestes.js : prendre, auVehicule, poser ; étape 2). Au tabac-presse
   des Varennes (quartier.js), à ses heures, le van garé devant : on les dépose (la vente comptée). */
const CO = { x: -72.0, z: -56.3, zj: -55.52, y: 0.84, pile: { x: -73.25, z: -56.3 }, porte: [{ x: -74.6, z: -52 }, { x: -78.4, z: -52 }] };
const VINS = ['rouge', 'blanc', 'cremant'];
class Colis extends Travail {
  constructor(T) {
    super(T, 'colis'); this.recul = 1.0;
    this.lieu = { x: CO.x, z: CO.zj, y: 1.9 }; this.portee = 1.8; this.k = 0; this.reste = []; this.n = 0; this.pile = null; this.la = false; this.boite = null; this.depose = null; this.tDepose = 0; this.main = 0; this.tMain = 0;
    const tb = T.c.monde.lieux.quartier && T.c.monde.lieux.quartier.tabac;
    this.tabac = tb ? { x: tb.x, z: tb.z } : null;
  }
  get etape() { return this.T.E.e.colis || 0; }
  site() { return this.etape === 2 && this.tabac ? this.tabac : this.lieu; }
  construire(g) {
    const BOIS = '#9a7b55', L = [B(1.7, 0.05, 0.7, BOIS, CO.x, CO.y - 0.025, CO.z)];
    for (const [dx, dz] of [[-0.78, -0.3], [0.78, -0.3], [-0.78, 0.3], [0.78, 0.3]]) L.push(B(0.06, CO.y - 0.05, 0.06, '#6b4a30', CO.x + dx, (CO.y - 0.05) / 2, CO.z + dz));
    // le rouleau d'adhésif, les bons, du papier de calage
    L.push(C(0.05, 0.05, 0.05, 10, '#c9a55a', CO.x - 0.72, CO.y + 0.025, CO.z + 0.22), B(0.15, 0.004, 0.21, '#f4efe2', CO.x - 0.7, CO.y + 0.002, CO.z - 0.12), B(0.3, 0.06, 0.22, '#d9cdb4', CO.x - 0.05, CO.y + 0.03, CO.z + 0.2));
    this.table = figer(maille(compacter(fusion(L)), false));
    // les bouteilles, quatre de chaque vin, en instances
    this.rangs = VINS.map((v, i) => {
      const im = new THREE.InstancedMesh(bouteille(v), MAT, 4), M = new THREE.Matrix4();
      for (let k = 0; k < 4; k++) im.setMatrixAt(k, M.makeTranslation(CO.x + 0.2 + i * 0.3 + (k % 2) * 0.085, CO.y, CO.z - 0.16 + (k >> 1) * 0.09));
      im.castShadow = true; im.receiveShadow = true; im.matrixAutoUpdate = false; im.computeBoundingSphere(); g.add(im); return im;
    });
    // le carton ouvert (ses rabats), les trois bouteilles qu'on y couche
    this.ouvert = figer(maille(compacter(fusion([B(0.36, 0.01, 0.32, '#b98a55', 0, 0.005, 0), B(0.36, 0.28, 0.01, '#b98a55', 0, 0.14, 0.155), B(0.36, 0.28, 0.01, '#b98a55', 0, 0.14, -0.155), B(0.01, 0.28, 0.32, '#b98a55', 0.175, 0.14, 0), B(0.01, 0.28, 0.32, '#b98a55', -0.175, 0.14, 0),
      B(0.36, 0.01, 0.13, '#a97c4b', 0, 0.285, 0.22), B(0.36, 0.01, 0.13, '#a97c4b', 0, 0.285, -0.22), B(0.13, 0.01, 0.32, '#a97c4b', 0.24, 0.285, 0), B(0.13, 0.01, 0.32, '#a97c4b', -0.24, 0.285, 0)].map(x => { x.translate(CO.x - 0.36, CO.y, CO.z - 0.02); return x; }))), false));
    this.dedans = [0, 1, 2].map(i => { const m = maille(bouteille('rouge'), true, false); m.visible = false; m.position.set(CO.x - 0.36 - 0.1 + i * 0.1, CO.y + 0.02, CO.z - 0.02); g.add(m); return m; });
    this.ferme = maille(geoCarton(), true); this.ferme.visible = false;
    this.pile = pileCartons(0); this.pile.position.set(CO.pile.x, 0.14, CO.pile.z); this.pile.matrixAutoUpdate = false; this.pile.updateMatrix(); this.pile.visible = false;
    g.add(this.table, this.ouvert, this.ferme, this.pile);
  }
  montrerPile(n) { const p = this.pile; p.count = n; p.userData.n = n; p.visible = n > 0; p.computeBoundingSphere(); }
  // la table dans la halle, quand on la voit ; les colis prêts ; ceux déposés devant le tabac, un moment
  monde(cam, m) {
    const T = this.T, pres = (cam.x + 72) ** 2 + (cam.z + 54) ** 2 < 75 * 75, e = this.etape, voulu = pres && (e === 1 || (e === 0 && T.aFaire(this, m) && (T.E.t || T.E.v.colis)) || T.actif === this); // (la table : une fois le tableau lu)
    const halle = T.c.monde.halleChai, cache = !halle || !halle.visible || T.horsChamp(CO.x, CO.z, 2);
    if (voulu && !this.g && halle && halle.visible) { this.groupe(); this.la = true; this.montrerPile(e === 1 ? 3 : 0); }
    if (this.g) {
      // (la : la table est posée ; elle n'arrive ni ne part sous les yeux)
      if (voulu !== this.la && (cache || T.actif === this)) { this.la = voulu; if (voulu) this.montrerPile(e === 1 ? 3 : 0); }
      const vu = this.la && (!halle || halle.visible);
      if (this.table.visible !== vu) { this.table.visible = this.ouvert.visible = vu; for (const r of this.rangs) r.visible = vu; if (!vu) { this.ferme.visible = false; for (const b of this.dedans) b.visible = false; } }
      this.pile.visible = vu && this.pile.count > 0;
      if (!this.la && this.boite) { T.c.col.retirer(this.boite); this.boite = null; } else if (this.la && !this.boite) this.boite = T.c.col.boiteC(CO.x, CO.z, 1.75, 0.75);
    }
    if (this.depose && this.depose.visible && (this.tDepose -= 0.5) <= 0 && T.horsChamp(this.depose.position.x, this.depose.position.z, 1.5)) this.depose.visible = false;
  }
  get van() { return this.T.c.vehicule('van'); }
  offre(p, m) {
    const T = this.T, e = this.etape, X = TX.colis;
    if (e === 0) return this.g && this.table.visible ? super.offre(p, m) : null;
    if (e === 1) {
      if (!this.g || !this.pile.visible || (p.x - CO.pile.x) ** 2 + (p.z - CO.pile.z) ** 2 > 3.2) return null;
      const v = this.van, pres = !!v && Math.hypot(v.p.pos.x + 80, v.p.pos.z + 52) < 13 && Math.abs(v.p.v) < 0.3;
      return T.proposer(this, TX.etiquettes.charger, CO.pile.x, 1.35, CO.pile.z, pres ? null : X.vanLoin, () => this.charger());
    }
    const tb = this.tabac;
    if (!tb || (p.x - tb.x) ** 2 + (p.z - tb.z) ** 2 > 9) return null;
    const v = this.van, pres = !!v && Math.hypot(v.p.pos.x - tb.x, v.p.pos.z - tb.z) < 26 && Math.abs(v.p.v) < 0.3;
    return T.proposer(this, TX.etiquettes.deposer, tb.x, 2.2, tb.z - 0.9, !T.c.tabacOuvert() ? X.ferme2 : pres ? null : X.vanLoinRelais, () => this.deposer());
  }
  // le lot du jour (31/12/2026) : trois clients et leurs bons parmi douze, d'après le jour où l'on prépare les colis (gardé :
  // E.e.colisj, le jour + 1 ; une partie d'avant, des colis déjà prêts : le premier lot, celui d'alors)
  get lot() { const j = (this.T.E.e.colisj || 1) - 1, n = Math.floor(TX.colis.clients.length / 3); return (((j % n) + n) % n) * 3; }
  debut() {
    this.T.E.e.colisj = jourDe(this.T.c.jeu.minutes) + 1;
    this.groupe().visible = true; this.la = true; this.k = 0; this.fautes = 0; this.montrerPile(0);
    this.T.c.hud.dire(this.T.apresNoel ? TX.colis.apres.debut : TX.colis.debut);
    this.aller('va');
  }
  colis() {
    const T = this.T, X = TX.colis;
    this.reste = [...X.bons[this.lot + this.k]]; this.n = 0;
    for (const b of this.dedans) b.visible = false;
    this.ouvert.visible = true; this.ferme.visible = false;
    this.aller('choix'); this.afficher();
    T.choix(VINS.map((v, i) => ({ txt: X.bouteilles[v], x: CO.x + 0.24 + i * 0.3, y: CO.y + 0.46 + i * 0.2, z: CO.z - 0.1, fn: () => this.mettre(v, i) })));
  }
  // le bon : ce qui reste à mettre dans ce colis
  afficher() {
    const X = TX.colis, parts = [];
    for (const v of VINS) { const n = this.reste.filter(x => x === v).length; if (n) parts.push(n + ' ' + X.mots[v][n > 1 ? 1 : 0]); }
    this.T.info(X.bon(X.clients[this.lot + this.k], parts.join(', ')), CO.x + 0.2, CO.y + 1.62, CO.z);
  }
  mettre(v, i) {
    if (this.e !== 'choix') return;
    const T = this.T, k = this.reste.indexOf(v);
    if (k < 0) { this.fautes++; son.jouer('erreur'); T.verdict(TX.colis.erreur, CO.x, CO.y + 1.0, CO.z, false, true); return; }
    this.reste.splice(k, 1);
    const b = this.dedans[this.n++]; b.geometry = bouteille(v); b.visible = true; son.jouer('tchin');
    this.main = i; this.tMain = 0.35;
    if (this.reste.length) this.afficher(); else { T.choix(null); T.info(null); this.aller('ferme'); }
  }
  maj(dt, t) {
    const T = this.T;
    this.te += dt;
    if (this.e === 'va') { T.mains(dt, null, null, 0); if (T.marcher(dt, t, CO.x - 0.1, CO.zj) || this.te > 7) this.colis(); return false; }
    T.tourner(dt, t, Math.PI);
    if (this.e === 'choix') {
      // la main droite va à la rangée qu'on vient de toucher, puis au carton
      this.tMain -= dt;
      if (this.tMain > 0.17) { va.set(CO.x + 0.24 + this.main * 0.3, CO.y + 0.3, CO.z - 0.12); T.mains(dt, va, null, 0.25, 20); }
      else if (this.tMain > 0) { va.set(CO.x - 0.36, CO.y + 0.35, CO.z); T.mains(dt, va, null, 0.25, 20); } else T.mains(dt, null, null, 0.1);
    } else if (this.e === 'ferme') {
      // les rabats rabattus (le carton fermé prend sa place), l'adhésif, puis sur la pile
      const u = lisse((this.te - 0.5) / 0.7);
      va.set(CO.x - 0.5, CO.y + 0.32, CO.z); vb.set(CO.x - 0.22, CO.y + 0.32, CO.z); T.mains(dt, this.te < 0.5 ? va : null, this.te < 0.5 ? vb : null, 0.3);
      if (this.te > 0.35 && !this.ferme.visible) { this.ouvert.visible = false; for (const b of this.dedans) b.visible = false; this.ferme.visible = true; son.jouer('carton'); T.verdict(TX.colis.ferme, CO.x - 0.36, CO.y + 0.9, CO.z, true); }
      if (this.ferme.visible) this.ferme.position.set(CO.x - 0.36 + (CO.pile.x - CO.x + 0.36) * u, CO.y + 0.14 + (0.14 + this.k * 0.29 - CO.y - 0.14) * u + 0.35 * Math.sin(u * Math.PI), CO.z - 0.02 + (CO.pile.z - CO.z + 0.02) * u);
      if (this.te > 1.35) {
        this.ferme.visible = false; this.montrerPile(this.k + 1);
        if (++this.k >= 3) { T.E.e.colisf = this.fautes; T.etape(this, 1); T.c.hud.dire(TX.colis.prets); return true; }
        this.colis();
      }
    }
    return false;
  }
  // (de l'autre côté de la table, par-dessus les palettes de cartons : le carton, les bouteilles, les mains, le visage)
  // (l'écran en hauteur : du bout de la table, en enfilade, le carton devant, les bouteilles derrière)
  vue(pc, pr, large) { if (large) { pc.set(CO.x - 2.35, 2.35, CO.z - 0.8); pr.set(CO.x + 0.3, CO.y + 0.2, CO.z + 0.05); } else { pc.set(CO.x - 1.0, 2.15, CO.z - 1.95); pr.set(CO.x - 0.1, CO.y + 0.22, CO.z + 0.12); } }
  fin() { if (this.g && this.etape === 0) { this.montrerPile(0); this.ferme.visible = false; for (const b of this.dedans) b.visible = false; this.ouvert.visible = this.table.visible; } }
  // étape 1 : les trois colis portés au van, par la grande porte
  charger() {
    const T = this.T, G = T.c.gestes, v = this.van, k = G.cote(v, CO.porte[1].x, CO.porte[1].z), dehors = v.p.pos.x < -76.2;
    const via = dehors ? CO.porte : null, devant = { x: CO.pile.x + 0.62, z: CO.pile.z };
    T.c.ctrl.relacher?.(); T.suivi = true;
    G.lancer([...G.allerA(() => devant, () => -Math.PI / 2),
      G.prendre(w => w.set(CO.pile.x, 0.14, CO.pile.z), 3, () => this.montrerPile(0)),
      ...G.auVehicule(v, k, via), ...G.ouvrirCote(v),
      G.poser(w => G.colonneMonde(v, 5, w), () => {}, v.m.ridelle || 0),
      ...G.fermerCote(v),
      { action: () => { T.etape(this, 2); T.c.hud.dire(TX.colis.charges); } }], () => { if (this.etape === 1) this.montrerPile(3); if (T.suivi) { T.suivi = false; T.camP.copy(T.c.camera.position); T.camQ.copy(T.c.camera.quaternion); T.tRaccord = 1; T.c.cam.pret = false; } });
  }
  // étape 2 : du van au tabac-presse ; la vente comptée
  deposer() {
    const T = this.T, G = T.c.gestes, v = this.van, tb = this.tabac, k = G.cote(v, tb.x, tb.z), sol = T.c.sol, P = TX.prix;
    const e = ht(TX.colis.bons.slice(this.lot, this.lot + 3).flat().reduce((s, x) => s + P[x], 0)), f = T.E.e.colisf || 0, seuil = { x: tb.x, z: tb.z - 0.2 }, pose = { x: tb.x + 0.75, z: tb.z - 1.0 };
    T.c.ctrl.relacher?.();
    if (!this.depose) { this.depose = pileCartons(3); this.depose.visible = false; this.depose.matrixAutoUpdate = false; T.c.scene.add(this.depose); }
    G.lancer([...G.auVehicule(v, k), ...G.ouvrirCote(v),
      G.prendre(w => G.colonneMonde(v, 5, w), 3, () => {}, v.m.ridelle || 0), ...G.fermerCote(v),
      ...G.allerA(() => seuil, () => Math.atan2(pose.x - seuil.x, pose.z - seuil.z)),
      G.poser(w => w.set(pose.x, sol(pose.x, pose.z) + 0.14, pose.z), () => { const d = this.depose; d.position.set(pose.x, sol(pose.x, pose.z) + 0.14, pose.z); d.updateMatrix(); d.visible = true; this.tDepose = 40; }),
      { action: () => { T.etape(this, 0); T.c.hud.dire(T.apresNoel ? TX.colis.apres.depot : TX.colis.depot); T.terminer(this, f === 0 ? 3 : f <= 2 ? 2 : 1, TX.colis.fin(eur(e)), e, null); } }], () => {});
  }
}

/* ====================================================================== les travaux */
export class Travaux {
  // c : { jeu, hud, monde, gestes, col, ctrl, cam (camera.js), camera (three.js), scene, emettre (particules.js), verres,
  //       sol(x, z), libre() : ni téléphone, ni ordinateur, en jeu ; stable() : la mission en cours ne fait rien d'autre
  //       (main.js : enCours().stable) ; cour() : la cour est prise (les portes ouvertes) ; vehicule(genre) : un véhicule du
  //       domaine ; tabacOuvert() ; payer(euros) : une vente du jour ; enJeu() : une partie est en cours (pas l'accueil) }
  constructor(c) {
    this.c = c;
    const lu = SAUVE.travaux || {};
    // v : connus ; f : fois faits ; j : le jour où ils ont été faits (jour + 1) ; m : le meilleur bilan (étoiles) ;
    // e : l'étape d'un travail en plusieurs temps (les colis) ; t : le tableau lu ;
    // a : ceux qu'on a ajoutés à sa journée (le jour + 1)
    this.E = { v: { ...lu.v }, f: { ...lu.f }, j: { ...lu.j }, m: { ...lu.m }, e: { ...lu.e }, t: lu.t ? 1 : 0, a: { ...lu.a }, d: { ...lu.d } }; // (d : les visiteurs du caveau, ce qui a déjà servi)
    this.liste = [new Ouillage(this), new Soutirage(this), new Palissage(this), new Lavage(this), new Caveau(this), new Colis(this)];
    this.par = Object.fromEntries(this.liste.map(W => [W.id, W]));
    this.caveau = this.par.caveau;
    this.actif = null; this.fin = false; this.jour = 0; this.minutes = 0; this.apresNoel = false;
    this.offre = null; this.prop = { W: null, txt: '', x: 0, y: 0, z: 0, non: null, fn: null, d: 0 };
    this.etq = c.hud.action('');                  // l'action proposée (main.js la touche : agir)
    this.etqBalise = c.hud.etiquette('', 'cible'); // la balise discrète du travail le plus proche
    this.etqInfo = c.hud.etiquette('', 'cible');   // pendant le geste : le compteur, le bon, la question
    this.etqV = c.hud.etiquette('', 'bulle');      // le verdict
    this.etqs = []; this.nChoix = 0; this.fns = []; this.partout = null; this.sel = -1; this.kx = 0; this.tGeste = 0;
    this.O = { d: [REPOS[0], REPOS[1], REPOS[2]], g: [REPOS[3], REPOS[4], REPOS[5]], penche: 0 };
    this.cd = [0, 0, 0]; this.cg = [0, 0, 0];
    this.camP = new THREE.Vector3(); this.camQ = new THREE.Quaternion(); this.tRaccord = 0; this.vueProche = false; this.suivi = false;
    this.dlg = document.getElementById('tableau-tv'); this.brancher();
    this.tMonde = 0; this.tBalise = 0; this.vivant = false; this.tableau = null; this.jg = null; this.aide = false; this.nSuite = 0;
    this.champ = new THREE.Frustum(); this.mc = new THREE.Matrix4(); this.boule = new THREE.Sphere();
    this.geste = (dt, t) => this.avancer(dt, t);
    // la zone où chercher : autour des sites du domaine (le tabac-presse à part)
    { const Z = this.zone = [1e9, 1e9, -1e9, -1e9]; for (const s of [TABLEAU, ...this.liste.map(W => W.lieu)]) { Z[0] = Math.min(Z[0], s.x - 8); Z[1] = Math.min(Z[1], s.z - 8); Z[2] = Math.max(Z[2], s.x + 8); Z[3] = Math.max(Z[3], s.z + 8); } }
    // le GPS (gps.js ramasse lieux.*.reperes) : le tableau et chaque travail
    c.jeu.lieux.travaux = { reperes: [{ id: 'tv-tableau', nom: TX.tableau.lieu, genre: 'lieu', x: TABLEAU.x, z: TABLEAU.z }, ...this.liste.map(W => ({ id: 'tv-' + W.id, nom: FICHE[W.id].lieu, genre: 'lieu', x: W.lieu.x, z: W.lieu.z }))] };
  }
  get total() { return IDS.length; }
  get faits() { return IDS.filter(id => this.E.f[id] > 0).length; }
  jourFait(W) { return (this.E.j[W.id] || 0) - 1; }
  // ce travail est-il à faire maintenant (pas fait aujourd'hui, à ses heures) ?
  aFaire(W, m) { return this.jourFait(W) !== jourDe(m) && dansHeures(m, W.heures()); }
  sauver() { SAUVE.enregistrerTravaux(this.E); }
  etape(W, e) { if (e) this.E.e[W.id] = e; else delete this.E.e[W.id]; this.E.v[W.id] = 1; this.sauver(); }
  connaitre(W) { if (!this.E.v[W.id]) { this.E.v[W.id] = 1; this.sauver(); } }

  /* ---------------------------------------------------------- ce qu'on propose, à pied */
  // (les travaux s'en servent dans offre) non : des répliques qui disent pourquoi pas maintenant ; fn : une autre action
  // que commencer le geste
  proposer(W, txt, x, y, z, non = null, fn = null) { const P = this.prop; P.W = W; P.txt = txt; P.x = x; P.y = y; P.z = z; P.non = non; P.fn = fn; return P; }
  // libre : à pied, dehors ou dans la halle, rien d'autre à faire là (main.js : reperes). Rend l'offre, ou null.
  chercher(libre) {
    const c = this.c, h = c.hud, j = c.jeu.joueur.pos, m = this.minutes = c.jeu.minutes;
    this.jour = jourDe(m);
    let O = null;
    if (libre && !this.actif) {
      // (hors du domaine et loin du tabac : deux comparaisons)
      const Z = this.zone, pres = j.x > Z[0] && j.x < Z[2] && j.z > Z[1] && j.z < Z[3], colis = this.E.e.colis === 2;
      if (pres || colis) {
        if (pres && (j.x - TABLEAU.x) ** 2 + (j.z - TABLEAU.z) ** 2 < 3.2 && this.tableau) O = this.proposer(null, TX.tableau.etiquette, TABLEAU.mx, 2.25, TABLEAU.z, null, () => this.lire());
        else for (const W of this.liste) {
          if (!pres && W.id !== 'colis') continue;
          if (!(W.id === 'colis' && W.etape) && !this.aFaire(W, m)) continue;
          const o = W.offre(j, m);
          if (o) { O = o; break; }
        }
        if (O && O.W && !c.stable()) O = null;
      }
    }
    this.offre = O;
    if (O) h.libeller(this.etq, O.txt);
    h.placer(this.etq, O ? O.x : 0, O ? O.y : 0, O ? O.z : 0, !!O);
    return O;
  }
  // E, ou l'étiquette touchée (main.js) : pendant le geste, valider le choix ; sinon, l'action proposée
  agir() {
    if (this.actif) { this.valider(); return true; }
    const O = this.offre;
    if (!O) return false;
    if (O.non) { this.c.hud.dire(O.non); if (O.W) this.connaitre(O.W); return true; }
    if (O.fn) O.fn(); else this.commencer(O.W);
    return true;
  }

  /* ---------------------------------------------------------- le tableau des travaux */
  // une vraie fenêtre (index.html : #tableau-tv), dans l'identité du jeu : chaque travail, ce qu'il demande, où, quand, où il
  // en est, et un bouton pour l'ajouter à sa journée (Le bureau)
  lire() {
    const h = this.c.hud, m = this.c.jeu.minutes, premier = !this.E.t;
    for (const W of this.liste) this.E.v[W.id] = 1;
    this.E.t = 1; this.sauver();
    son.jouer('notif');
    if (!this.liste.some(W => this.jourFait(W) !== jourDe(m))) h.dire(TX.tableau.rien); else if (premier) h.dire(TX.tableau.marc);
    this.c.ctrl.relacher?.();
    this.dessinerTableau();
    const D = this.dlg; if (D && !D.open) { D.showModal(); D.scrollTop = 0; D.querySelector('h2').focus({ preventScroll: true }); }
  }
  get tableauOuvert() { return !!this.dlg && this.dlg.open; }
  brancher() {
    const D = this.dlg; if (!D) return;
    // (rien de ce qu'on y fait ne descend au jeu : controles.js écoute la page)
    for (const t of ['keydown', 'keyup', 'pointerdown', 'pointermove', 'pointerup', 'wheel', 'contextmenu']) D.addEventListener(t, e => e.stopPropagation());
    D.addEventListener('click', e => {
      if (e.target === D) { D.close(); return; } // (à côté de la fenêtre)
      const b = e.target.closest('[data-a]'); if (!b) return;
      const [nom, id] = b.dataset.a.split(':');
      if (nom === 'tv-fermer') { D.close(); return; }
      son.jouer('tap'); this.action(nom, id);
      if (D.open) { this.dessinerTableau(); const n = D.querySelector(`[data-id="${id}"]`); if (n) n.focus({ preventScroll: true }); }
    });
  }
  // la manette devant le tableau (main.js) : le stick ou la croix passe d'un bouton à l'autre, A le touche, B referme
  manetteTableau(actions, ct) {
    const D = this.dlg, L = [...D.querySelectorAll('button:not(:disabled)')], a = Math.abs(ct.ky) > Math.abs(ct.kx) ? ct.ky : ct.kx, k = Math.abs(a) > 0.5 ? Math.sign(a) : 0;
    if (k && k !== this.kt && L.length) { const i = L.indexOf(document.activeElement); L[(i < 0 ? (k > 0 ? 0 : L.length - 1) : i + k + L.length) % L.length].focus(); }
    this.kt = k;
    if (actions.includes('agir') && L.includes(document.activeElement)) document.activeElement.click(); else if (actions.includes('echap')) D.close();
  }
  etatDe(W) { const fait = this.jourFait(W) === jourDe(this.c.jeu.minutes), cours = this.actif === W || this.E.e[W.id] > 0; return cours ? 'cours' : fait ? 'fait' : 'faire'; }
  etoilesDe(W) { const n = this.E.m[W.id]; return n ? `<s aria-label="${esc(TX.mieux(n))}">${'★'.repeat(n)}${'☆'.repeat(3 - n)}</s>` : ''; }
  // (01/01/2027, l'audit ANX-I3) la taille au tableau : une septième fiche, sans bouton (elle ne s'ajoute pas à la journée : on
  // taille quand on passe dans un rang), où en est chaque parcelle d'après les rangs vraiment taillés (taille.js : avancement)
  ficheTaille() {
    const T = this.c.taille, X = TX.tableau.taille; if (!T || !X) return '';
    const A = T.avancement(), faits = A.reduce((n, p) => n + p.faits, 0), tot = A.reduce((n, p) => n + p.tot, 0);
    const etat = faits >= tot ? 'fait' : faits ? 'cours' : 'faire';
    return `<li data-tv="taille"><h3>${esc(X.nom)}</h3><b class="tb-e ${etat}">${esc(X.etats[etat])}</b><p>${esc(X.texte)}</p>
      <dl><dt>${esc(TX.tableau.ou)}</dt><dd>${esc(X.ou)}</dd>${A.map(p => `<dt>${esc(p.nom)}</dt><dd>${esc(X.rangs(p.faits, p.tot))}</dd>`).join('')}</dl></li>`;
  }
  dessinerTableau() {
    const D = this.dlg, X = TX.tableau; if (!D) return;
    const cartes = this.liste.map(W => {
      const F = FICHE[W.id], etat = this.etatDe(W), mis = this.ajoute(W), n = this.E.f[W.id] || 0;
      const bt = etat === 'fait' ? `<p class="tb-demain">${esc(X.demain)}</p>`
        : `<button class="bt petite" data-a="tv-${mis ? 'retirer' : 'ajouter'}:${W.id}" data-id="${W.id}" aria-pressed="${mis}">${esc(mis ? X.mis : X.ajouter)}</button>`;
      return `<li data-tv="${W.id}"><h3>${esc(F.nom)}</h3><b class="tb-e ${etat}">${esc(TX.etats[etat])}</b><p>${esc(F.texte)}</p>
        <dl><dt>${esc(X.ou)}</dt><dd>${esc(F.ou)}</dd><dt>${esc(X.quand)}</dt><dd>${esc(W === this.caveau ? TX.heuresCaveau : TX.heures)}</dd>${n ? `<dt>${esc(X.fait)}</dt><dd>${esc(TX.fois(n))} ${this.etoilesDe(W)}</dd>` : ''}</dl>${bt}</li>`;
    }).join('') + this.ficheTaille();
    D.innerHTML = `<h2 id="tb-h" tabindex="-1">${esc(TX.titre)}</h2><p>${esc(X.sous)}</p><ul>${cartes}</ul><button class="bt" data-a="tv-fermer">${esc(X.fermer)}</button>`;
  }
  construireTableau() {
    // un panneau de liège dans son cadre, des feuilles épinglées, sur la façade du chai, entre la porte du bureau et la grande porte
    const L = [B(0.05, 0.74, 0.96, '#6b4a30', 0, 0, 0), B(0.03, 0.64, 0.86, '#b89466', -0.025, 0, 0)];
    const r = hasard(271);
    IDS.forEach((id, i) => {
      const y = 0.17 - Math.floor(i / 3) * 0.3, z = -0.27 + (i % 3) * 0.27;
      L.push(B(0.006, 0.24, 0.2, i % 2 ? '#f4efe2' : '#fbf6e6', -0.043, y, z));
      for (let k = 0; k < 3; k++) L.push(B(0.004, 0.012, 0.1 + r() * 0.05, '#4a4541', -0.047, y + 0.06 - k * 0.045, z - 0.01));
      L.push(C(0.012, 0.012, 0.012, 6, ['#c0392b', '#2f6db0', '#e0b12a'][i % 3], -0.05, y + 0.1, z, 'x'));
    });
    const m = maille(compacter(fusion(L)), false, false); m.position.set(TABLEAU.mx, 1.58, TABLEAU.z); m.name = 'tableau des travaux'; figer(m);
    this.c.scene.add(m); this.tableau = m;
  }

  /* ---------------------------------------------------------- le geste */
  commencer(W) {
    const c = this.c;
    if (this.actif || c.gestes.actif || !W) return false;
    this.actif = W; this.fin = false; this.sel = -1; this.tGeste = 0; this.fini = null;
    this.connaitre(W);
    const O = this.O; for (let i = 0; i < 3; i++) { O.d[i] = REPOS[i]; O.g[i] = REPOS[i + 3]; } O.penche = 0;
    c.ctrl.relacher?.();
    c.hud.placer(this.etq, 0, 0, 0, false); c.hud.placer(this.etqBalise, 0, 0, 0, false);
    if (!this.aide) { this.aide = true; c.hud.dire([{ txt: c.hud.tactile ? TX.quitter.doigt : c.ctrl.manette ? TX.quitter.manette : TX.quitter.clavier }]); }
    c.hud.vider(); // (les répliques en attente : celles du travail d'avant)
    W.debut();
    c.gestes.lancer([{ maj: this.geste }], () => this.ranger());
    return true;
  }
  avancer(dt, t) {
    const c = this.c, W = this.actif, ct = c.ctrl;
    if (!W || this.fin || !c.libre()) return true;
    this.tGeste += dt;
    if (this.tGeste > 0.5 && Math.hypot(ct.jx, ct.jy) > 0.55) return true; // (la main au manche : on arrête)
    this.clavier();
    return W.maj(dt, t);
  }
  // le geste fini ou arrêté : tout est rangé ; fini, le bilan
  ranger() {
    const W = this.actif, c = this.c, h = c.hud, j = c.jeu.joueur;
    if (!W) return;
    this.choix(null); this.jaugeFin(); this.info(null);
    h.placer(this.etqV, 0, 0, 0, false);
    j.outil = null; this.O.penche = 0; h.tache(null);
    W.fin();
    this.camP.copy(c.camera.position); this.camQ.copy(c.camera.quaternion); this.tRaccord = 1; c.cam.pret = false;
    this.actif = null; this.tMonde = 0;
  }
  quitter() { this.fin = true; }
  // Le travail fait : compté, le bilan (une à trois étoiles), la vente, les succès ; une phrase de Marc
  terminer(W, etoiles, texte, euros, marc) {
    const E = this.E, h = this.c.hud, id = W.id, avant = this.faits;
    E.f[id] = (E.f[id] || 0) + 1; E.j[id] = jourDe(this.c.jeu.minutes) + 1; E.v[id] = 1;
    const mieux = etoiles > (E.m[id] || 0); if (mieux) E.m[id] = etoiles;
    delete E.e[id]; delete E.e[id + 'f'];
    this.sauver();
    if (euros > 0) this.c.payer(euros);
    son.jouer('signe');
    h.banniere(TX.banniere + ' ' + '★'.repeat(etoiles) + '☆'.repeat(3 - etoiles), FICHE[id].nom + '. ' + texte, 6);
    const dit = [{ txt: TX.bilan[etoiles] }];
    if (marc) dit.push(...marc);
    if (this.faits === this.total && avant < this.total) dit.push(...TX.tout); else if (marc && this.nSuite < TX.suite.length && this.liste.some(X => this.jourFait(X) !== this.jour)) dit.push(TX.suite[this.nSuite++]);
    h.dire(dit);
    succes.gagner('tv-' + id); succes.compter('tvFaits');
    if (mieux && etoiles === 3) succes.compter('tvOr');
    if (this.faits === this.total) succes.gagner('tvTous');
  }

  /* ---------------------------------------------------------- les choix : des étiquettes posées sur les objets */
  // liste : [{ txt, x, y, z, fn }] (quatre au plus), ou null ; partout : ce que fait un toucher ailleurs (arrêter de verser)
  choix(liste, partout = null) {
    const h = this.c.hud, n = liste ? liste.length : 0;
    while (this.etqs.length < n) this.etqs.push(h.action(''));
    for (let i = 0; i < this.etqs.length; i++) {
      const e = this.etqs[i], L = i < n ? liste[i] : null;
      if (L) h.libeller(e, L.txt);
      h.placer(e, L ? L.x : 0, L ? L.y : 0, L ? L.z : 0, !!L);
      e.el.classList.remove('choisie');
      this.fns[i] = L ? L.fn : null;
    }
    this.nChoix = n; this.partout = partout; this.sel = -1;
  }
  // un toucher court, pendant le geste
  toucher(tp) {
    // (deux étiquettes qui se touchent : celle dont le milieu est le plus près du doigt)
    let k = -1, dm = 1e9;
    for (let i = 0; i < this.nChoix; i++) {
      const e = this.etqs[i].el;
      if (e.hidden) continue;
      const r = e.getBoundingClientRect();
      if (tp.x > r.left - 12 && tp.x < r.right + 12 && tp.y > r.top - 12 && tp.y < r.bottom + 12) { const d = Math.hypot(tp.x - (r.left + r.right) / 2, tp.y - (r.top + r.bottom) / 2); if (d < dm) { dm = d; k = i; } }
    }
    if (k >= 0) { this.sel = -1; this.fns[k](); } else if (this.partout) this.partout();
  }
  // au clavier, à la manette : gauche et droite (ou haut et bas) changent de choix ; E ou A valide
  clavier() {
    const ct = this.c.ctrl, a = Math.abs(ct.kx) > Math.abs(ct.ky) ? ct.kx : -ct.ky, k = Math.abs(a) > 0.5 ? Math.sign(a) : 0;
    if (k && k !== this.kx && this.nChoix > 1) { this.sel = ((this.sel < 0 ? (k > 0 ? -1 : 0) : this.sel) + k + this.nChoix) % this.nChoix; for (let i = 0; i < this.nChoix; i++) this.etqs[i].el.classList.toggle('choisie', i === this.sel); }
    this.kx = k;
  }
  valider() {
    if (this.nChoix === 1) { this.fns[0](); return; }
    if (this.nChoix > 1) { if (this.sel < 0) { this.sel = 0; this.etqs[0].el.classList.add('choisie'); } else this.fns[this.sel](); return; }
    if (this.partout) this.partout();
  }

  /* ---------------------------------------------------------- la jauge, l'information, le verdict */
  // v : de 0 à 1 ; la zone visée de a à b (au-delà de 1 : pas de zone) ; mot, couleur : le regard du tuyau
  jauge(titre, v, a, b, mot = null, couleur = null) {
    let J = this.jg;
    if (!J) {
      const el = document.getElementById('tv-jauge');
      if (!el) return;
      J = this.jg = { el, t: el.querySelector('b'), z: el.querySelector('.tv-z'), f: el.querySelector('.tv-f'), m: el.querySelector('.tv-m'), txt: '', mot: null, v: -1 };
    }
    if (J.el.hidden) J.el.hidden = false;
    if (J.txt !== titre) { J.txt = titre; J.t.textContent = titre; }
    const p = Math.round(borne(v, 0, 1) * 1000) / 10;
    if (p !== J.v) { J.v = p; J.f.style.width = p + '%'; }
    const za = a <= 1 ? a * 100 + '%' : '';
    if (J.za !== za) { J.za = za; J.z.hidden = a > 1; if (a <= 1) { J.z.style.left = za; J.z.style.width = (b - a) * 100 + '%'; } }
    if (mot !== J.mot) { J.mot = mot; J.m.hidden = !mot; J.m.textContent = mot || ''; }
    if (couleur && mot) J.m.style.setProperty('--tv', '#' + couleur.getHexString());
    J.f.classList.toggle('bon', a <= 1 && v >= a && v <= b);
  }
  jaugeFin() { const J = this.jg; if (J && !J.el.hidden) { J.el.hidden = true; J.v = -1; } }
  info(txt, x = 0, y = 0, z = 0) { const h = this.c.hud, e = this.etqInfo; if (txt) { if (e.el.textContent !== txt) e.el.textContent = txt; h.placer(e, x, y, z, true); } else h.placer(e, 0, 0, 0, false); }
  verdict(txt, x, y, z, bon, muet = false) { const h = this.c.hud; h.bulle(this.etqV, txt, 1.5); h.placer(this.etqV, x, y, z, true); if (!muet) son.jouer(bon ? 'notif' : 'tap'); }

  /* ---------------------------------------------------------- le personnage : marcher, se tourner, les mains */
  marcher(dt, t, x, z, v = 2.0) {
    const c = this.c, j = c.jeu.joueur, dx = x - j.pos.x, dz = z - j.pos.z, d = Math.hypot(dx, dz);
    if (d < 0.1) { j.update(dt, 0, 0, 0, false, c.col, t); return true; }
    j.update(dt, dx, dz, 1, false, c.col, t, Math.min(v, 0.5 + d * 2.2));
    return false;
  }
  tourner(dt, t, h) { const j = this.c.jeu.joueur; j.h = versAngle(j.h, h, dt * 7); this.c.gestes.immobile(dt, t); }
  // un point du monde dans le repère du personnage (x à sa gauche, z devant lui), ramené au bout du bras
  local(w, j, ex, penche, out) {
    const co = Math.cos(j.h), si = Math.sin(j.h), wx = w.x - j.pos.x, wz = w.z - j.pos.z, ey = 1.38 - 0.26 * penche, ez = 0.02 + 0.34 * penche, m = 0.62;
    let x = wx * co - wz * si, y = w.y - j.pos.y, z = wx * si + wz * co;
    const l = Math.hypot(x - ex, y - ey, z - ez);
    if (l > m) { x = ex + (x - ex) * m / l; y = ey + (y - ey) * m / l; z = ez + (z - ez) * m / l; }
    out[0] = x; out[1] = y; out[2] = z;
  }
  // les mains glissent vers d et g (des points du monde, ou null : au repos) ; penche : de 0 à 1 (anim.js : poseTaille)
  mains(dt, d, g, penche, vite = 11) {
    const j = this.c.jeu.joueur, O = this.O, cd = this.cd, cg = this.cg;
    if (d) this.local(d, j, -0.18, penche, cd); else { cd[0] = REPOS[0]; cd[1] = REPOS[1] - 0.2 * penche; cd[2] = REPOS[2] + 0.1 * penche; }
    if (g) this.local(g, j, 0.18, penche, cg); else { cg[0] = REPOS[3]; cg[1] = REPOS[4] - 0.2 * penche; cg[2] = REPOS[5] + 0.1 * penche; }
    const k = 1 - Math.exp(-dt * vite);
    for (let i = 0; i < 3; i++) { O.d[i] += (cd[i] - O.d[i]) * k; O.g[i] += (cg[i] - O.g[i]) * k; }
    O.penche = penche; j.outil = O;
  }
  // un point du repère du personnage, dans le monde
  mondeMain(a, j, v) { const co = Math.cos(j.h), si = Math.sin(j.h); return v.set(j.pos.x + a[0] * co + a[2] * si, j.pos.y + a[1], j.pos.z - a[0] * si + a[2] * co); }
  // ce point est-il hors de ce que voit la caméra ?
  horsChamp(x, z, r = 1.5) {
    const cam = this.c.camera;
    if (Math.hypot(cam.position.x - x, cam.position.z - z) > 90) return true;
    cam.updateMatrixWorld();
    this.champ.setFromProjectionMatrix(this.mc.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    this.boule.center.set(x, 0.9, z); this.boule.radius = r;
    return !this.champ.intersectsSphere(this.boule);
  }

  /* ---------------------------------------------------------- la caméra */
  // posée par le travail (vue), que l'écran soit en hauteur ou en largeur ; rend faux quand elle ne mène pas
  camera(dt) {
    const W = this.actif, suit = !W && this.suivi && this.c.gestes.actif;
    if (!suit && (!W || !W.vue)) return false;
    const C = this.c.cam, cam = C.c, large = cam.aspect < 0.8;
    if (suit) {
      // (27/12/2026) les colis portés de la halle au van : la caméra du fond de la halle les montrait de trop loin ; elle
      // suit le joueur à quelques mètres, du côté du fond de la halle ; dehors, elle regarde par la grande porte ouverte
      const j = this.c.jeu.joueur.pos, S = this.c.monde.lieux.chaiSalle.camera, d = large ? 4.9 : 4.2, dedans = j.x > -76;
      const ax = dedans ? S.x : -74.6, az = dedans ? S.z : -52, l = Math.hypot(ax - j.x, az - j.z) || 1;
      PC.set(j.x + (ax - j.x) / l * Math.min(d, l), large ? 2.9 : 2.5, j.z + (az - j.z) / l * Math.min(d, l));
      if (dedans) { PC.x = Math.min(-64.9, Math.max(-75.2, PC.x)); PC.z = Math.min(-39.9, Math.max(-58.8, PC.z)); }
      else if (PC.x > -77.2) { PC.x = -75.2; PC.z = Math.min(-50.8, Math.max(-53.2, PC.z)); }
      PR.set(j.x, j.y + 1.2, j.z);
    } else {
      W.vue(PC, PR, large);
      if (large) PC.sub(PR).multiplyScalar(W.recul || 1.3).add(PR);
    }
    if (!this.vueProche) { this.vueProche = true; C.pos.copy(cam.position); cam.getWorldDirection(va); C.regard.copy(cam.position).addScaledVector(va, 3); }
    const k = C.pret ? 1 - Math.exp(-dt * 3.2) : 1;
    C.pos.lerp(PC, k); C.regard.lerp(PR, k);
    cam.position.copy(C.pos); cam.lookAt(C.regard);
    if (Math.abs(cam.fov - C.fovBase) > 0.02) { cam.fov = C.fovBase; cam.updateProjectionMatrix(); }
    C.fovPose = cam.fov; C.fovPlus = 0; C.pret = true;
    return true;
  }
  // le geste fini, la caméra d'après reprend sans à-coup (main.js, après la caméra)
  raccord(dt) {
    if (this.tRaccord <= 0) { if (!this.actif && !this.suivi) this.vueProche = false; return; }
    const cam = this.c.camera;
    this.tRaccord = Math.max(0, this.tRaccord - dt * 2.2);
    const u = this.tRaccord * this.tRaccord * (3 - 2 * this.tRaccord);
    PC.copy(cam.position); QC.copy(cam.quaternion);
    cam.position.lerpVectors(PC, this.camP, u); cam.quaternion.slerpQuaternions(QC, this.camQ, u);
  }

  /* ---------------------------------------------------------- chaque image (main.js)
     Deux fois par seconde : les objets posés dans le monde (le tableau, le nettoyeur, la table des colis, le couple du
     caveau), créés quand on approche ; la balise. Chaque image seulement tant que le couple est là et près. */
  maj(dt, t) {
    const c = this.c, cam = c.camera.position;
    if (!c.enJeu()) return; // (l'accueil : rien)
    if (this.vivant) this.vivant = this.caveau.vivre(dt, t, cam);
    if ((this.tMonde -= dt) > 0) return;
    this.tMonde = 0.5;
    const m = c.jeu.minutes; this.jour = jourDe(m);
    // (Noël passé, les colis changent de nom : le tableau, Le bureau, le GPS, le bilan)
    if ((this.jour >= NOEL_PASSE) !== this.apresNoel) { const N = (this.apresNoel = !this.apresNoel) ? TX.colis.apres : COLIS_NOEL, R = c.jeu.lieux.travaux.reperes.find(x => x.id === 'tv-colis'); FICHE.colis.nom = N.nom; FICHE.colis.lieu = N.lieu; if (R) R.nom = N.lieu; }
    const Z = this.zone, pres = cam.x > Z[0] - 110 && cam.x < Z[2] + 110 && cam.z > Z[1] - 110 && cam.z < Z[3] + 110;
    if (pres || this.caveau.present || this.par.colis.depose) {
      if (pres && !this.tableau && (cam.x - TABLEAU.x) ** 2 + (cam.z - TABLEAU.z) ** 2 < 130 * 130) this.construireTableau();
      for (const W of this.liste) W.monde(cam, m);
      this.vivant = this.caveau.present || (this.caveau.gens ? this.caveau.gens[0].m.groupe.visible : false);
    }
    this.baliser(m);
  }
  // la balise discrète : le travail connu, à faire, le plus proche (de 6 à 60 m) ; le tableau tant qu'on ne l'a pas lu
  baliser(m) {
    const c = this.c, h = c.hud, j = c.jeu.joueur.pos;
    let best = null, dm = 60 * 60, nom = '';
    const Z = this.zone;
    if (!this.actif && !c.gestes.actif && !c.jeu.auVolant && !c.jeu.dedans && c.libre() && j.x > Z[0] - 50 && j.x < Z[2] + 50 && j.z > Z[1] - 50 && j.z < Z[3] + 50) {
      if (!this.E.t && this.tableau) { const d = (j.x - TABLEAU.x) ** 2 + (j.z - TABLEAU.z) ** 2; if (d < 45 * 45) { best = TABLEAU; dm = d; nom = TX.tableau.lieu; } }
      for (const W of this.liste) {
        if (!this.E.v[W.id] || c.jeu.gps?.nav?.lieu?.id === 'tv-' + W.id || !this.aFaire(W, m) || (W === this.caveau && !W.present)) continue;
        const s = W.site(), d = (j.x - s.x) ** 2 + (j.z - s.z) ** 2;
        if (d < dm) { dm = d; best = s; nom = FICHE[W.id].nom; }
      }
    }
    const d = Math.sqrt(dm), vu = !!best && d > 6;
    if (vu) { const txt = TX.balise(nom, Math.round(d)); if (this.etqBalise.el.textContent !== txt) this.etqBalise.el.textContent = txt; }
    h.placer(this.etqBalise, vu ? best.x : 0, vu ? (best.y ?? 2.2) + 0.5 : 0, vu ? best.z : 0, vu);
  }
  // ceux qu'on peut servir (verres.js) : le couple du caveau
  candidats(f) { this.caveau.candidats(f); }

  /* ---------------------------------------------------------- sa journée : les travaux ajoutés, dans Le bureau */
  // ajouté, et encore d'aujourd'hui : fait un jour d'avant depuis qu'on l'a ajouté, il quitte la liste
  ajoute(W) {
    const a = this.E.a[W.id]; if (!a) return false;
    const f = this.jourFait(W), auj = jourDe(this.c.jeu.minutes);
    return !(f >= a - 1 && f < auj);
  }
  // la rubrique de Ma journée (telephone.js bureau, bureauJours ; l'ordinateur la montre aussi) : rien tant qu'on n'a pas lu
  // le tableau ni rien ajouté
  get aFaireBureau() { let n = 0; for (const W of this.liste) if (this.ajoute(W) && this.etatDe(W) !== 'fait') n++; return n; }
  tachesBureau() {
    const X = TX.bureau, L = this.liste.filter(W => this.ajoute(W));
    if (!L.length) return this.E.t ? `<p class="ap-h">${esc(X.titre)}</p><p class="ap-note">${esc(X.vide)}</p>` : '';
    const m = this.c.jeu.minutes, lignes = L.map(W => {
      const F = FICHE[W.id], etat = this.etatDe(W), et = this.E.e[W.id] || 0, ferme = etat !== 'fait' && !et && !dansHeures(m, W.heures()), fer = W === this.caveau && ferie(jourDe(m));
      const tag = `<span class="tag ${etat === 'fait' ? 'ok' : etat === 'cours' ? 'jour' : 'decroche'}">${esc(TX.etats[etat])}</span>`;
      return `<div class="rappel" data-tv="${W.id}"><span class="av" style="background:#4d6b3f">${esc(F.ini)}</span><div class="rq"><b>${esc(F.nom)}</b><span>${esc(X.etapes[W.id]?.[et] || F.texte)}</span><span>${esc(ferme ? (fer ? TX.ferie : W === this.caveau ? TX.heuresCaveau : TX.heures) : X.ous[W.id]?.[et] || F.ou)}</span>
        <div class="rl">${tag}${etat === 'fait' ? '' : `<button class="ap-bt plein" data-a="tv-aller:${W.id}">${esc(TX.yAller)}</button>`}<button class="ap-bt" data-a="tv-retirer:${W.id}">${esc(X.retirer)}</button></div></div></div>`;
    }).join('');
    const n = L.filter(W => this.etatDe(W) === 'fait').length;
    return `<p class="ap-h">${esc(X.titre)} : ${esc(X.faits(n, L.length))}</p>${lignes}`;
  }
  // le tableau, Le bureau : ajouter à sa journée, retirer ; « Y aller » : le GPS y mène (gps.js), le téléphone se range
  action(nom, arg) {
    const j = this.c.jeu, W = this.par[arg];
    if (nom === 'tv-ajouter' && W) { this.E.a[arg] = jourDe(j.minutes) + 1; this.sauver(); return; }
    if (nom === 'tv-retirer' && W) { delete this.E.a[arg]; this.sauver(); return; }
    if (nom !== 'tv-aller' || !W) return;
    const s = W.site(), et = this.E.e[arg] || 0; // (les colis chargés : le point relais)
    if (j.gps) j.gps.aller({ id: 'tv-' + arg, nom: (W !== this.par.colis || et === 2) && TX.bureau.ous[arg]?.[et] || FICHE[arg].lieu, x: s.x, z: s.z });
    if (j.tel && j.tel.ouvert) j.tel.fermer();
  }
}
// le tableau : sur la façade ouest du chai, au sud de la porte du bureau (x : où l'on se tient ; mx : le panneau)
// (27/12/2026 : il était au-dessus de la couverture du chien, on lisait debout dessus ; il est entre le buis et la grande porte)
const TABLEAU = { x: -76.95, z: -55.6, mx: -76.1, y: 1.7 };
