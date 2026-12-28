// La galerie murée (27/12/2026), une quête annexe facultative des Caves du domaine. Une vieille façade murée, tout à l'est du
// quai des Troglodytes (x = 196) : quatre pierres gravées dépassent (marteau, goutte, grappe, soleil). Trois mots laissés
// par les carriers en donnent l'ordre (une borne du quai, le puits du petit train, la cave des Caves-Blanches) ; Basile, le
// gardien, dit où les chercher. Derrière : une galerie dans le noir, à la lampe du téléphone ; une grille et trois anneaux
// (celui que l'eau a choisi) ; au bout, la salle des niches, où chacun de ceux qui ont tenu le domaine a laissé une
// bouteille : on y pose la sienne. Un panneau de bois ouvre derrière la scène de la salle des fêtes.
// L'état (E) est gardé avec le monde (main.js : instantaneMonde, clé gl) ; on suit la quête dans l'appli Missions (carte).
import * as THREE from 'three';
import { B, C, S as BOULE, T, MAT, UNI, teinter, indexer, fusion, texturePeinte } from './modeles.js';
import { GALERIE as TX, SOUTERRAIN as SOUT } from './textes.js';
import { borne, lisse, esc, nomDomaine } from './outils.js';
import { zLevee, frontS } from './relief.js';
import { YS, HAUT, net, salleDe } from './souterrain-plan.js';
import { succes } from './succes.js';
import { lod } from './lod.js';

const X0 = 196, ZM = zLevee(X0) + frontS(X0), SIGNES = ['soleil', 'marteau', 'grappe', 'goutte'], ORDRE = ['marteau', 'goutte', 'grappe'], PAS = 0.42, ZP = ZM - 0.46;
const signeX = i => X0 - (i - 1.5) * PAS; // (vue de dehors, la première est à gauche)
export const BORNE = { x: 53.2, z: 0 }; BORNE.z = zLevee(BORNE.x) + frontS(BORNE.x) - 0.75;
const PUITS = { x: -78, z: 442.4 }, GRILLE = { x: 144, z: 383 }, ANNEAUX = [[153.41, 390.28], [156, 391.28], [158.59, 390.28]], EAU = 2, NICHES = 7, TRESOR = { x: 98, z: 395 }, PANNEAU = { x: 64.0, z: 383.4 };
const niche = i => { const a = 0.32 + i * (Math.PI - 0.64) / (NICHES - 1); return [TRESOR.x + Math.cos(a) * 4.42, TRESOR.z + Math.sin(a) * 4.42, Math.atan2(-Math.cos(a), -Math.sin(a))]; }; // (l'arc du fond : le sud)

let TEX = null;
const matGravure = () => {
  if (TEX) return TEX;
  const t = texturePeinte(1024, 128, (c, W, H) => {
    c.fillStyle = '#d9cdb2'; c.fillRect(0, 0, W, H); c.strokeStyle = c.fillStyle = '#5b4a36'; c.lineWidth = 9; c.lineCap = 'round'; c.lineJoin = 'round';
    const D = { soleil: () => { c.beginPath(); c.arc(64, 64, 22, 0, 7); c.stroke(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; c.beginPath(); c.moveTo(64 + Math.cos(a) * 34, 64 + Math.sin(a) * 34); c.lineTo(64 + Math.cos(a) * 48, 64 + Math.sin(a) * 48); c.stroke(); } }, marteau: () => { c.beginPath(); c.moveTo(64, 46); c.lineTo(64, 108); c.stroke(); c.fillRect(30, 22, 68, 26); }, grappe: () => { for (const [x, y] of [[40, 48], [64, 48], [88, 48], [52, 68], [76, 68], [64, 88]]) { c.beginPath(); c.arc(x, y, 11, 0, 7); c.fill(); } c.beginPath(); c.moveTo(64, 38); c.lineTo(70, 18); c.stroke(); }, goutte: () => { c.beginPath(); c.moveTo(64, 18); c.quadraticCurveTo(104, 70, 88, 90); c.arc(64, 84, 26, 0.3, Math.PI - 0.3); c.quadraticCurveTo(24, 70, 64, 18); c.fill(); } };
    SIGNES.forEach((s, i) => { c.save(); c.translate(i * 96, 0); c.scale(0.75, 0.75); D[s](); c.restore(); });
    c.textAlign = 'center'; c.textBaseline = 'middle'; [...TX.noms, ''].forEach((n, i) => { c.font = '600 27px Georgia, serif'; c.fillText(n, 73 + i * 146, 113); });
    c.save(); c.translate(384, 0); c.scale(0.75, 0.75); for (let i = 0; i < 4; i++) c.fillRect(30, 24 + i * 24, 180 - (i % 2) * 40, 6); c.restore();
  }, 'repos');
  const m = new THREE.MeshLambertMaterial({ map: t }); m.onBeforeCompile = sh => { sh.uniforms.uLampes = UNI.uLampes; }; m.customProgramCacheKey = () => 'souterrain'; return (TEX = m);
};
function plaque(x, y, z, w, h, cap, u0, v0, uw, vh) { const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, (u0 + uv.getX(i) * uw) / 1024, 1 - (v0 + (1 - uv.getY(i)) * vh) / 128); g.rotateY(cap); g.translate(x, y, z); return g; }
const maille = (L, mat = MAT) => { const m = new THREE.Mesh(mat === MAT ? indexer(fusion(net(L)), true) : fusion(L.map(g => (g.index ? g.toNonIndexed() : g))), mat); m.receiveShadow = true; m.matrixAutoUpdate = false; return m; };
const pierre = (g, c = '#e3dac6') => teinter(g, c, T.pierre), bois = (g, c = '#6b4a30') => teinter(g, c, T.bois);

export class Galerie {
  static lieux = { X0, ZM, SIGNES, ORDRE, signeX, BORNE, PUITS, GRILLE, ANNEAUX, EAU, TRESOR, PANNEAU, niche, NICHES }; // (pour le banc)
  // e : 0 rien, 1 commencée, 2 le mur ouvert, 3 la grille levée, 4 les chandelles allumées, 5 finie ; i : les indices lus
  constructor(S) {
    this.S = S; this.lieux = Galerie.lieux; const c = this.c = S.c; S.galerie = this; c.jeu.galerie = this; this.E = { e: 0, i: {} }; this.suite = []; this.k = [0, 0, 0, 0]; this.but = [0, 0, 0, 0]; this.kG = 0; this.kP = 0; this.t = 0; this.dit = {};
    this.etq = c.hud.action(''); this.offre = null;
    // dehors : les quatre pierres du mur, la borne du quai
    // (elles ne se dessinent que de près, sans ombre portée : de loin, le mur suffit)
    this.dehors = new THREE.Group(); this.dehors.name = 'galerie : dehors'; this.decale = 0; const y = YS + 1.22, mur = new THREE.Group(), borne = new THREE.Group();
    this.blocs = new THREE.InstancedMesh(indexer(fusion(net([pierre(B(0.37, 0.4, 0.34, '#efe6d3', 0, 0, 0.12), '#d9cdb2')])), true), MAT, 4); this.blocs.receiveShadow = true; this.blocs.name = 'galerie : pierres'; this.blocs.frustumCulled = false;
    this.gravures = maille(SIGNES.map((s, i) => plaque(signeX(i), y, ZP, 0.34, 0.34, Math.PI, i * 96 + 4.5, 4.5, 87, 87)), matGravure()); this.gravures.name = 'galerie : gravures'; this.gravures.frustumCulled = false; mur.add(this.blocs, this.gravures); this.pierres = mur; this.poserPierres();
    borne.add(maille([pierre(B(0.6, 0.95, 0.34, '#d9cdb2', BORNE.x, YS + 0.46, BORNE.z), '#d9cdb2'), pierre(C(0.17, 0.3, 0.14, 8, '#d9cdb2', BORNE.x, YS + 1.0, BORNE.z), '#d9cdb2')]), maille([plaque(BORNE.x, YS + 0.6, BORNE.z - 0.176, 0.46, 0.4, Math.PI, 388.5, 4.5, 180, 87)], matGravure()));
    this.dehors.add(mur, borne); for (const [g, x, z, t] of [[mur, X0, ZP, 0.4], [borne, BORNE.x, BORNE.z, 0.9]]) lod.ajouter(g, { portee: t * 70, centre: { x, y, z } });
    c.scene.add(this.dehors); { const b = c.col.boite(BORNE.x - 0.3, BORNE.z - 0.17, BORNE.x + 0.3, BORNE.z + 0.17); b.sous = HAUT; b.h = 1.0; }
    // dedans : bâti avec la galerie (decor : 'secrete')
    this.bGrille = c.col.boite(GRILLE.x - 0.25, GRILLE.z - 1.6, GRILLE.x + 0.25, GRILLE.z + 1.6); this.bPan = c.col.boite(PANNEAU.x - 0.12, PANNEAU.z - 1.5, PANNEAU.x + 0.12, PANNEAU.z + 1.5); this.bSeuil = c.col.boite(X0 - 1.5, 365.0, X0 + 1.5, 365.75); for (const b of [this.bGrille, this.bPan, this.bSeuil]) b.sous = HAUT;
    S.quand.push((dt, ego, ici) => this.maj(dt, ego, ici));
  }
  // les quatre pierres : leurs blocs en une instance, leurs gravures en un maillage ; on ne les récrit que quand une s'enfonce
  poserPierres() { const M = new THREE.Matrix4(), a = this.gravures.geometry.attributes.position; for (let i = 0; i < 4; i++) { const z = ZP + this.decale + 0.06 * lisse(this.k[i]); this.blocs.setMatrixAt(i, M.makeTranslation(signeX(i), YS + 1.22, z)); for (let k = i * 6; k < i * 6 + 6; k++) a.setZ(k, z - 0.056); } this.blocs.instanceMatrix.needsUpdate = a.needsUpdate = true; }
  batir(g) {
    const G = [], P = [], h = 2.6;
    // la grille, le panneau derrière la scène : des maillages à part, ils bougent
    const gr = []; for (let k = -3; k <= 3; k++) gr.push(C(0.022, 0.022, h, 6, '#3a3a3e', 0, h / 2, k * 0.28)); for (const y of [0.5, 1.25, 2.0]) gr.push(B(0.04, 0.05, 2.1, '#2b2b30', 0, y, 0)); this.gr = maille(gr); this.gr.matrixAutoUpdate = true; this.gr.userData.bouge = true; this.gr.position.set(GRILLE.x, YS, GRILLE.z); g.add(this.gr);
    const pa = []; for (let k = 0; k < 6; k++) pa.push(bois(B(0.09, 2.5, 0.36, k % 2 ? '#5b3a2a' : '#6b4a30', 0, 1.25, 0.2 + k * 0.38), '#6b4a30')); for (const y of [0.4, 2.0]) pa.push(bois(B(0.16, 0.14, 2.24, '#4c3a2c', 0, y, 1.14))); this.pan = maille(pa); this.pan.matrixAutoUpdate = true; this.pan.userData.bouge = true; this.pan.position.set(PANNEAU.x, YS, PANNEAU.z - 1.16); this.pan.rotation.y = 0; 
    // (le panneau se voit de la salle et de la galerie : il reste avec ce qui est toujours là)
    this.gp = new THREE.Group(); this.gp.userData.toujours = true; this.gp.add(this.pan); this.S.g.add(this.gp);
    G.push(teinter(B(0.36, 3.3, 4.4, '#d9cdb2', PANNEAU.x + 0.02, YS + 2.75 + 1.65, PANNEAU.z), '#d9cdb2', T.moellon), ...[-1, 1].map(s => teinter(B(0.36, 2.76, 0.9, '#d9cdb2', PANNEAU.x + 0.02, YS + 1.38, PANNEAU.z + s * 1.75), '#d9cdb2', T.moellon)), pierre(B(0.5, 2.72, 0.3, '#d9cdb2', PANNEAU.x - 0.1, YS + 1.36, PANNEAU.z - 1.32)), pierre(B(0.5, 2.72, 0.3, '#d9cdb2', PANNEAU.x - 0.1, YS + 1.36, PANNEAU.z + 1.32)), pierre(B(0.5, 0.3, 2.94, '#d9cdb2', PANNEAU.x - 0.1, YS + 2.65, PANNEAU.z)));
    // la salle de l'eau : trois bassins de pierre, trois anneaux au mur ; un seul bassin est plein
    ANNEAUX.forEach(([x, z], i) => { G.push(pierre(C(0.46, 0.36, 0.5, 12, '#d9cdb2', x, YS + 0.25, z - 0.3)), C(0.37, 0.37, 0.02, 12, i === EAU ? '#4f7f8c' : '#6b5f4c', x, YS + 0.505, z - 0.3)); G.push(pierre(B(0.44, 0.5, 0.3, '#d9cdb2', x, YS + 1.42, z + 0.29))); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; G.push(B(0.05, 0.05, 0.03, '#3a3a3e', x + Math.cos(a) * 0.13, YS + 1.38 + Math.sin(a) * 0.13, z + 0.11)); } if (i === EAU) G.push(teinter(B(0.5, 1.6, 0.03, '#5f6f64', x, YS + 1.5, z + 0.24), '#5f6f64', T.pierre)); });
    // la salle des niches : l'arc du fond, sept arches, six bouteilles, un nom sous chacune ; un tonneau et sa chandelle
    for (let i = 0; i < NICHES; i++) { const [x, z, cap] = niche(i), pose = (lx, y, lz, geo) => { geo.rotateY(cap); geo.translate(x + Math.sin(cap) * lz + Math.cos(cap) * lx, YS + y, z + Math.cos(cap) * lz - Math.sin(cap) * lx); return geo; };
      for (const s of [-1, 1]) G.push(pose(s * 0.42, 1.35, 0.1, pierre(B(0.16, 1.3, 0.36, '#efe6d3'), '#efe6d3'))); G.push(pose(0, 0.62, 0.14, pierre(B(1.0, 0.16, 0.5, '#efe6d3'), '#efe6d3')), pose(0, 2.05, 0.1, pierre(B(1.0, 0.18, 0.36, '#efe6d3'), '#efe6d3')), pose(0, 1.35, -0.06, B(0.72, 1.3, 0.04, '#3a3026')), pose(0, 0.3, 0.1, pierre(B(0.8, 0.6, 0.36, '#d9cdb2'), '#d9cdb2')));
      const q = plaque(0, 0, 0, 0.72, 0.17, 0, 6 + i * 146, 98, 134, 29); q.rotateY(cap); q.translate(x + Math.sin(cap) * 0.3, YS + 0.34, z + Math.cos(cap) * 0.3); P.push(q);
      if (i < NICHES - 1) for (const b of bouteille(['#25352b', '#3d4a2c', '#2a2320'][i % 3])) G.push(pose(0, 0.7, 0.14, b)); G.push(pose(0.26, 0.76, 0.24, C(0.03, 0.035, 0.14, 7, '#efe6cc')));
    }
    { const bt = []; for (const b of bouteille('#1f3b2a', '#7a2433')) bt.push(b); this.mienne = maille(bt); this.mienne.matrixAutoUpdate = true; this.mienne.userData.bouge = true; const [x, z, cap] = niche(NICHES - 1); this.mienne.position.set(x + Math.sin(cap) * 0.14, YS + 0.7, z + Math.cos(cap) * 0.14); g.add(this.mienne); }
    G.push(bois(C(0.3, 0.34, 0.45, 12, '#6e4227', TRESOR.x, YS + 0.22, TRESOR.z), '#6e4227'), bois(C(0.34, 0.3, 0.45, 12, '#6e4227', TRESOR.x, YS + 0.67, TRESOR.z), '#6e4227'), C(0.07, 0.09, 0.03, 10, '#b06a3a', TRESOR.x, YS + 0.915, TRESOR.z), C(0.03, 0.035, 0.18, 8, '#efe6cc', TRESOR.x, YS + 1.01, TRESOR.z)); { const b = this.c.col.boite(TRESOR.x - 0.34, TRESOR.z - 0.34, TRESOR.x + 0.34, TRESOR.z + 0.34); b.sous = HAUT; b.h = 0.9; }
    // les flammes (allumées à l'étape 4) ; la goutte qui tombe toujours au même endroit
    const F = [BOULE(0.035, '#ffe1a0', TRESOR.x, YS + 1.13, TRESOR.z, 1, 2, 1, 1)]; for (let i = 0; i < NICHES; i++) { const [x, z, cap] = niche(i); F.push(BOULE(0.026, '#ffe1a0', x + Math.sin(cap) * 0.24 + Math.cos(cap) * 0.26, YS + 0.87, z + Math.cos(cap) * 0.24 - Math.sin(cap) * 0.26, 1, 2, 1, 1)); }
    this.fl = maille(F); g.add(this.fl); this.go = maille([BOULE(0.035, '#cfe6ea', 0, 0, 0, 1, 1.6, 1, 1)]); this.go.matrixAutoUpdate = true; this.go.userData.bouge = true; g.add(this.go);
    g.add(maille(G), maille(P, matGravure())); this.bati = true; this.remettre();
  }
  // la gravure du puits (avec la voie)
  batirPuits(g) { g.add(maille([pierre(B(1.0, 0.8, 0.5, '#d9cdb2', PUITS.x, YS + 1.3, PUITS.z + 0.95), '#d9cdb2')]), maille([plaque(PUITS.x, YS + 1.3, PUITS.z + 0.69, 0.7, 0.5, Math.PI, 388.5, 4.5, 180, 87)], matGravure())); }
  remettre() { const e = this.E.e; this.kG = e >= 3 ? 1 : 0; this.kP = 0; this.bGrille.fantome = e >= 3; this.bPan.fantome = e >= 5; if (this.bati) { this.gr.position.y = YS + 2.3 * this.kG; this.fl.visible = e >= 4; this.mienne.visible = e >= 5; } }
  instantane() { return this.E.e || Object.keys(this.E.i).length ? { e: this.E.e, i: Object.keys(this.E.i) } : undefined; }
  reprendre(o) { if (!o || typeof o !== 'object') return; this.E.e = borne(Math.floor(+o.e || 0), 0, 5); this.E.i = {}; for (const k of Array.isArray(o.i) ? o.i : []) if (Object.hasOwn(TX.resume, k)) this.E.i[k] = 1; this.remettre(); }
  avance(e) { if (e > this.E.e) this.E.e = e; }
  // la gravure du puits : lue de la voiture, à l'arrêt du petit train (on ne va plus dans les galeries à pied ; 28/12/2026)
  lirePuits() { if (this.E.i.puits) return; this.E.i.puits = 1; this.avance(1); this.c.son.jouer('notif'); this.c.hud.dire([...SOUT.tour.puits, { txt: TX.indices.puits }]); }
  indice(k) { if (!this.E.i[k]) { this.E.i[k] = 1; this.avance(1); this.c.son.jouer('notif'); } this.c.hud.dire([{ txt: TX.indices[k] }]); }
  parler(g) { if (g.F.id !== 'gardien' || this.E.i.basile || this.E.e >= 2) return false; this.E.i.basile = 1; this.avance(1); this.c.hud.dire(TX.basile); g.p.saluer(); return true; }

  /* à chaque image */
  maj(dt, ego, ici) {
    const c = this.c, E = this.E, S = this.S; this.t += dt; const salle = ici ? salleDe(ego.x, ego.z) : null, noir = salle === 'secrete' || salle === 'goutte' || salle === 'tresor';
    S.torche = noir; S.tresor = E.e >= 4; if (noir !== this.noir) { this.noir = noir; if (noir && !this.dit.dedans && E.e < 5) { this.dit.dedans = true; c.hud.dire(TX.dedans); } }
    for (let i = 0; i < 4; i++) if (this.k[i] !== this.but[i]) { this.k[i] += Math.sign(this.but[i] - this.k[i]) * Math.min(Math.abs(this.but[i] - this.k[i]), dt * 3); this.poserPierres(); }
    if (this.bati && ici) {
      const bg = E.e >= 3 ? 1 : 0; if (this.kG !== bg) { this.kG = borne(this.kG + dt * 0.55, 0, 1); this.gr.position.y = YS + 2.3 * lisse(this.kG); if (this.kG === 1) this.bGrille.fantome = true; }
      const dp = Math.hypot(ego.x - PANNEAU.x, ego.z - PANNEAU.z), bp = E.e >= 5 && dp < 4.2 ? 1 : 0; this.kP = borne(this.kP + Math.sign(bp - this.kP) * dt * 1.4, 0, 1); this.pan.rotation.y = -1.75 * lisse(this.kP); this.bPan.fantome = E.e >= 5;
      if (salle === 'goutte' || noir) { const u = this.t % 1.7 / 0.62, [x, z] = ANNEAUX[EAU]; this.go.visible = u < 1; this.go.position.set(x, YS + 3.3 - 2.75 * u * u, z - 0.3); if (this.u0 < 1 && u >= 1 && salle === 'goutte') c.son.jouer('goutte'); this.u0 = u; }
      if (salle === 'goutte' && E.e < 3 && !this.dit.grille) { this.dit.grille = true; c.hud.dire(TX.grille); }
    }
    this.chercher(ego, ici, salle);
  }
  chercher(p, ici, salle) {
    const c = this.c, j = c.jeu, E = this.E; let O = null; const L = TX.etiquettes, pres = (x, z, d) => (p.x - x) ** 2 + (p.z - z) ** 2 < d * d;
    if (!j.auVolant && !j.dedans && !c.gestes.actif && c.libre() && p.y < HAUT) {
      if (!ici) {
        if (Math.abs(p.x - X0) < 1.7 && p.z > ZM - 1.9 && p.z < ZM + 0.6) {
          if (E.e >= 2) O = { txt: L.entrer, x: X0, y: YS + 2.0, z: ZM - 0.2, fn: () => this.passer(true) };
          else if (!E.e) O = { txt: L.mur, x: X0, y: YS + 2.0, z: ZM - 0.2, fn: () => { this.avance(1); c.hud.dire(TX.mur); } };
          else { let i = 0, m = 9; for (let k = 0; k < 4; k++) { const d = Math.abs(p.x - signeX(k)); if (d < m) { m = d; i = k; } } if (!this.suite.includes(i)) O = { txt: L.pousser(TX.signes[SIGNES[i]]), x: signeX(i), y: YS + 1.75, z: ZM - 0.25, fn: () => this.pousser(i) }; }
        } else if (pres(BORNE.x, BORNE.z, 1.7)) O = { txt: L.lire, x: BORNE.x, y: YS + 1.5, z: BORNE.z, fn: () => this.indice('quai') };
      }
      else if (salle === 'goutte' && E.e < 3) { for (let i = 0; i < 3; i++) if (pres(ANNEAUX[i][0], ANNEAUX[i][1] - 0.9, 1.15)) O = { txt: L.anneau, x: ANNEAUX[i][0], y: YS + 1.75, z: ANNEAUX[i][1], fn: () => this.tirer(i) }; }
      else if (salle === 'tresor') { const [x, z, cap] = niche(NICHES - 1); if (E.e === 3 && pres(TRESOR.x, TRESOR.z, 1.6)) O = { txt: L.chandelle, x: TRESOR.x, y: YS + 1.5, z: TRESOR.z, fn: () => { this.avance(4); this.fl.visible = true; c.hud.dire([...TX.tresor, { txt: TX.vide }]); } }; else if (E.e === 4 && pres(x + Math.sin(cap), z + Math.cos(cap), 1.5)) O = { txt: L.poser, x, y: YS + 1.9, z, fn: () => this.poser() }; }
      else if (salle === 'secrete' && pres(X0, 366.6, 1.7)) O = { txt: L.sortir, x: X0, y: YS + 1.7, z: 366, fn: () => this.passer(false) };
    }
    this.offre = O; if (O) c.hud.libeller(this.etq, O.txt); c.hud.placer(this.etq, O ? O.x : 0, O ? O.y : 0, O ? O.z : 0, !!O);
  }
  agir() { const O = this.offre; if (!O || this.c.gestes.actif) return false; O.fn(); return true; }
  // les pierres du mur : trois dans l'ordre ; à la troisième, on sait
  pousser(i) {
    const c = this.c; this.but[i] = 1; this.suite.push(i); c.son.jouer('pierre'); if (this.suite.length < 3) return;
    const bon = this.suite.every((k, n) => SIGNES[k] === ORDRE[n]); this.suite = [];
    if (!bon) { setTimeout(() => { this.but.fill(0); c.son.jouer('erreur'); }, 500); c.hud.dire([{ txt: TX.rate }]); return; }
    this.avance(2); c.son.jouer('portail'); c.hud.dire(TX.ouvre, () => {}); this.passer(true, 1.4);
  }
  tirer(i) { const c = this.c; if (i !== EAU) { c.son.jouer('tap'); c.hud.dire([{ txt: TX.sec }]); return; } this.avance(3); c.son.jouer('portail'); c.hud.dire([{ txt: TX.leve }]); }
  poser() { const c = this.c; this.avance(5); this.remettre(); this.kG = 1; c.son.jouer('signe'); c.hud.dire(TX.pose(nomDomaine())); c.hud.banniere(TX.banniere, TX.bannTexte, 6); succes.gagner('galerie'); }
  // le mur pivote : un fondu, on est de l'autre côté
  passer(entrer, attente = 0) {
    const c = this.c, j = c.jeu.joueur, noir = n => document.getElementById('fondu').classList.toggle('noir', n); c.ctrl.relacher(); const reste = { maj: (dt, t) => c.gestes.immobile(dt, t) };
    c.gestes.lancer([{ duree: 0.05 + attente, ...reste }, { action: () => noir(true) }, { duree: 0.45, ...reste }, { action: () => { if (entrer) { this.S.construire(true); j.placer(X0, 367.2, 0, YS); } else j.placer(X0, ZM - 1.4, Math.PI, YS); c.cam.pret = false; c.cam.yaw = entrer ? 0 : Math.PI; } }, { duree: 0.35, ...reste }, { action: () => noir(false) }], () => {});
  }
  // la ligne de l'appli Missions (telephone.js), dès que la quête a commencé
  carte() {
    const E = this.E, K = TX.carte; if (!E.e) return ''; const lus = Object.keys(TX.resume).filter(k => E.i[k]), M = Object.keys(TX.manque).filter(k => !E.i[k]);
    const suite = E.e >= 5 ? K.fini : E.e >= 2 ? K.ouvert : !M.length ? K.pret : E.i.basile ? K.chercher(M.map(k => TX.manque[k]).join(', ')) : TX.mur[1].txt;
    return `<div class="ms" data-gl="${E.e}"><p class="ms-n">${esc(TX.sous)}<b class="ms-e ${E.e >= 5 ? 'ok' : 'cours'}">${esc(E.e >= 5 ? K.fait : K.cours)}</b></p><p class="ms-t">${esc(TX.titre)}</p>${E.e < 2 ? lus.map(k => `<p class="ap-note">${esc(TX.resume[k])}</p>`).join('') : ''}<p class="ap-note">${esc(suite)}</p></div>`;
  }
}
const bouteille = (v, cap = '#5b4a36') => [C(0.048, 0.048, 0.25, 10, v, 0, 0.125, 0), C(0.018, 0.048, 0.07, 10, v, 0, 0.285, 0, 'y', 0, 0), C(0.018, 0.018, 0.09, 8, v, 0, 0.36, 0), C(0.021, 0.021, 0.05, 8, cap, 0, 0.4, 0), C(0.0495, 0.0495, 0.1, 10, '#e2d6b8', 0, 0.12, 0, 'y', 0, 0)];
