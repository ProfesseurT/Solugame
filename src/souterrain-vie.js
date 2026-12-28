// La vie des Caves du domaine (souterrain.js) : ceux qui y sont, le petit train des carriers, la fête du vendredi et du
// samedi soir. Tout ne vit que quand on y est (S.quand, appelé par Souterrain.maj) ; les gens arrivent un à un, une étape
// de fabrication par image. Le train : la courbe de la voie (souterrain-decor.js : surVoie) pour la locomotive, ses voitures
// et la caméra ; à bord, une étape sans fin de gestes.js (gestes.actif : ni étiquette, ni sauvegarde pendant le tour).
import * as THREE from 'three';
import { Pieton } from './pieton.js';
import { persoPas, tirerApparence } from './perso.js';
import { SOUTERRAIN as TX } from './textes.js';
import { borne, lisse, hasard, heureDe, jourDe, jourSemaine, ouvert, versAngle, amortir as lisser, angle } from './outils.js';
import { YS, POINTS, creux, salleDe } from './souterrain-plan.js';
import { COURBE, PRES, RONDES, surVoie, train } from './souterrain-decor.js';
import { NICHES } from './souterrain-travail.js';
import { SALLES as PLAN } from './souterrain-plan.js';
import { Cariste, grilles } from './souterrain-cariste.js';
import { Livraisons } from './souterrain-livraisons.js';
import { succes } from './succes.js';

const LIBRE = { resoudre: () => false, rangs: () => false };
export const enFete = m => { const j = jourSemaine(jourDe(m)); return (j === 5 || j === 6) && ouvert(m, 'cavesFete'); };
// (le petit train et la gare : à toute heure ; Teddy, 28/12/2026 : « le petit train est accessible tout le temps »)
const toujours = () => true;
const deJour = m => { const h = heureDe(m); return h >= 420 && h < 1200; };
// la gare : la tête du train arrêté, sur la courbe ; les voitures derrière elle ; les sièges (leur place dans la voiture)
const S0 = 13.6, ECART = 2.6, BANCS = [[-0.26, -0.64], [0.26, -0.64], [-0.26, 0.34], [0.26, 0.34]], ASSISE = 1.02, PLANCHER = 0.57;
const QUAI = { x: -43.2, z: 400.2 }; // (où l'on monte et où l'on descend)
// les arrêts devant les tableaux : l'abscisse de la courbe au plus près, ce qu'on regarde, ce que dit la guide
export const ARRETS = [{ id: 'taille', s: PRES(-76, 388.6) + 2.6, vise: [-76.5, 1.3, 382.6] }, { id: 'carriere', s: PRES(-105.6, 403.6) + 2.6, vise: [-109.4, 1.8, 406] }, { id: 'puits', s: PRES(-79, 436.2) + 2.6, vise: [-78, 1.1, 441.4] },
  // (les sept scènes de souterrain-travail.js ; dans l'ordre de la voie, à 4 m l'une de l'autre au moins)
  ...NICHES.map(id => ({ id, s: PRES(PLAN[id].x, PLAN[id].z) + 2.6, vise: [PLAN[id].x, 1.25, PLAN[id].z] }))].sort((a, b) => a.s - b.s);
for (let k = 1; k < ARRETS.length; k++) ARRETS[k].s = Math.max(ARRETS[k].s, ARRETS[k - 1].s + 4);
const CARR = ARRETS.find(a => a.id === 'carriere').s;
// les plans fixes : entre deux abscisses de la locomotive, où la caméra est posée (toujours dans le vide)
const PLANS = [{ a: S0 + 0.5, b: S0 + 13, x: -41.6, y: 2.5, z: 403.6 }, { a: CARR - 13, b: CARR - 3.5, x: -98.4, y: 3.6, z: 407 }, { a: Math.max(COURBE.l - 22, ARRETS[ARRETS.length - 1].s + 5), b: COURBE.l + 6, x: -36.2, y: 2.6, z: 402.6 }];

const o1 = { x: 0, z: 0, h: 0 }, o2 = { x: 0, z: 0, h: 0 }, vp = new THREE.Vector3(), vr = new THREE.Vector3(), vt = new THREE.Vector3();

export class VieSouterrain {
  constructor(S) {
    this.S = S; const c = this.c = S.c; this.g = new THREE.Group(); this.g.name = 'souterrain : ceux qui y sont'; this.g.userData.toujours = true; S.g.add(this.g);
    this.gens = []; this.t = 0; this.s = S0; this.v = 0; this.tour = null; this.auto = 25; this.kFete = 0; this.tGoutte = 1; this.r = hasard(2812); this.T = null; this.offre = null; this.nBulle = 0; this.tBulle = 3;
    this.etq = c.hud.action(''); this.arret = 0; this.fait = 0;
    this.fiches = this.plan(); S.quand.push((dt, ego, ici) => this.maj(dt, ego, ici));
  }
  // qui est là, où, quand ; mode : debout, marche (pts), train (voiture, banc), danse, table
  plan() {
    const G = TX.gens, L = [], jour = deJour, tr = toujours, f = enFete, U = { tenue: 'chemise', haut: '#efe6d3', col: '#efe6d3', bas: '#3a3a40', tablier: '#5b2a2a' };
    L.push({ salle: 'depot', quand: jour, mode: 'debout', ...POINTS.gardien, fiche: G.gardien, id: 'gardien', ap: { femme: false, aine: true, chapeau: 'casquette', barbe: true }, o: { tenue: 'pull', haut: '#4a5a4a', bas: '#4a4038', chapeau: 'casquette' } });
    L.push({ salle: 'chais', quand: jour, mode: 'marche', pts: [[15.5, 371.2, 0], [23.6, 371.4, 0], [24.8, 375.8, Math.PI / 2], [17.4, 378.6, Math.PI]], fiche: G.caviste, id: 'caviste', ap: { femme: true }, o: { tenue: 'chemise', haut: '#5c7f8c', bas: '#33333a', tablier: '#2f4a40' } });
    // ceux qui travaillent (28/12/2026) : chacun ses postes, un geste des deux mains à chacun (mains : t => où elles vont)
    const O = Math.PI / 2, main = (d, g, f1, a) => t => { const k = Math.sin(t * f1); return { d: [d[0], d[1] + a * k, d[2]], g: [g[0], g[1] - a * 0.6 * k, g[2]] }; }, P = (salle, id, pts, mains, ap, o) => L.push({ salle, quand: jour, mode: 'marche', pts, fiche: G[id], id, mains, ap, o });
    P('futs', 'ouilleur', [[-7.55, 458.6, -O], [-7.55, 456.4, -O], [-9.7, 454.4, O], [-9.7, 458.0, O]], main([-0.1, 1.2, 0.46], [0.14, 1.12, 0.42], 1.3, 0.05), { femme: false, aine: true }, { tenue: 'chemise', haut: '#6b7a8c', bas: '#33333a', tablier: '#3d4a2c' });
    P('futs', 'maitre', [[-25.2, 441.6, Math.PI], [-14.2, 443.4, Math.PI], [-22.2, 448.7, 0], [-34, 446, -O]], main([-0.12, 1.24, 0.34], [0.16, 1.05, 0.34], 0.7, 0.05), { femme: true }, { tenue: 'chemise', haut: '#efe6d3', bas: '#2e3a4a', tablier: LIE });
    P('tirage', 'remueuse', [[16.05, 453.4, -O], [16.05, 455.8, -O], [16.35, 458.6, O], [16.35, 455, O]], main([-0.2, 1.1, 0.42], [0.2, 1.0, 0.42], 5.2, 0.05), { femme: true }, { tenue: 'chemise', haut: '#8a5a44', bas: '#4a4038', tablier: '#2f4a40' });
    P('atelier', 'laveur', [[-5.4, 470.7, Math.PI], [-6.6, 469.4, O], [-5.4, 468.1, 0]], main([-0.16, 1.0, 0.46], [0.18, 1.08, 0.44], 2.4, 0.12), { femme: false }, { tenue: 'salopette', haut: '#3f6a86', col: '#e9e1cf', bas: '#3f6a86', bottes: true });
    P('atelier', 'mireuse', [[4.6, 476.25, 0], [8.6, 476.25, 0]], main([-0.12, 1.34, 0.4], [0.12, 1.2, 0.4], 0.9, 0.06), { femme: true }, { tenue: 'chemise', haut: '#5c7f8c', bas: '#33333a', tablier: '#efe6d3' });
    L.push({ salle: 'rue', quand: jour, mode: 'chariot', fiche: G.cariste, id: 'cariste', ap: { femme: false }, o: { tenue: 'pull', haut: '#d9662a', bas: '#2e3a4a', chapeau: 'casquette' } });
    // (les livraisons : deux conducteurs et le cariste du quai)
    for (const [k, id, h, ch] of [[2, 'quai', '#3f7d4e', 'bonnet'], [0, 'livreur1', '#4a5a3a', 'casquette'], [1, 'livreur2', '#7a3a2c', 'bonnet']]) L.push({ salle: 'depot', quand: jour, mode: 'livraison', k, fiche: G[id], id, ap: { femme: k === 1 }, o: { tenue: 'veste', haut: h, bas: '#2f3a4a', chapeau: ch } });
    L.push({ salle: 'gare', quand: tr, mode: 'debout', x: -31.6, z: 393.3, h: 0, fiche: G.accueil, id: 'accueil', ap: { femme: true }, o: U });
    L.push({ salle: 'gare', quand: tr, mode: 'train', car: 0, x: 0, z: -0.62, y: 1.0, plancher: 0.55, h: 0, fiche: G.conducteur, id: 'conducteur', ap: { femme: false }, o: { tenue: 'chemise', haut: '#2f4a6b', bas: '#26303f', chapeau: 'casquette' } });
    L.push({ salle: 'gare', quand: tr, mode: 'train', car: 1, banc: 2, fiche: G.guide, id: 'guide', ap: { femme: true }, o: { ...U, tablier: undefined } });
    for (const [car, banc] of [[2, 0], [2, 1], [2, 3], [3, 0], [3, 2]]) L.push({ salle: 'gare', quand: tr, mode: 'train', car, banc, visiteur: true });
    for (const pts of [[[-47.4, 403, Math.PI / 2], [-49, 409.6, 2], [-44, 412.6, 0.4]], [[-36, 394, Math.PI], [-44, 393.6, Math.PI], [-39.8, 402.4, 0]]]) L.push({ salle: 'gare', quand: tr, mode: 'marche', pts, visiteur: true });
    for (const [x, z, h, s] of [[46.2, 392.4, 0.8, 1], [47.4, 393.4, -2.3, 1], [52.6, 392, 0.3, 2], [53.6, 393.6, -2.4, 5], [50, 396.4, 3.1, 0], [48.6, 397.2, 2.3, 2], [55.4, 396.8, -1.6, 5], [45, 397, 1.5, 4]]) L.push({ salle: 'salle', quand: f, mode: 'danse', x, z, h, style: s, fete: true });
    for (const [x, z, h, s] of [[44.4, 391, 1.2, 4], [56.2, 391.6, -1.2, 1], [54.8, 398.4, -2.4, 2], [46.6, 390.8, 0.4, 5], [51.6, 393.8, 2.8, 4]]) L.push({ salle: 'salle', quand: f, mode: 'danse', x, z, h, style: s, fete: true });
    for (const [i, k] of [[0, 0], [0, 3], [1, 2], [1, 5], [2, 1], [2, 4], [3, 6], [4, 0], [4, 3], [5, 2], [6, 5]]) { const [x, z] = RONDES[i], a = (k + 0.5) * Math.PI / 4; L.push({ salle: 'salle', quand: f, mode: 'table', x: x + Math.cos(a) * 1.32, z: z + Math.sin(a) * 1.32, h: -a - Math.PI / 2, fete: true }); }
    for (const [z, h] of [[393.8, 1.5], [396.9, 1.7], [398.7, 1.3]]) L.push({ salle: 'salle', quand: f, mode: 'debout', x: 59.0, z, h, fete: true });
    for (const [t, z, s] of [[1, 411, -1], [1, 411.8, 1], [1, 413.4, -1], [2, 412.6, 1], [2, 415, -1], [2, 415.6, 1]]) L.push({ salle: 'salle', quand: f, mode: 'table', x: [41.6, 47, 53, 58.4][t] + s * 0.82, z, h: s > 0 ? -Math.PI / 2 : Math.PI / 2, fete: true });
    L.push({ salle: 'salle', quand: f, mode: 'debout', x: 62.2, z: 396.4, h: -Math.PI / 2, fiche: G.bar, id: 'bar', ap: { femme: false }, o: { ...U, tablier: '#1d1d1d' } });
    L.push({ salle: 'salle', quand: f, mode: 'danse', x: 50, z: 384.6, h: 0, style: 4, fete: true });
    return L;
  }
  // une étape de fabrication par image, ceux qu'il faut maintenant d'abord
  creer(m, tout) {
    const F = this.enCours || this.fiches.find(f => !f.g && f.quand(m) && !(f.mode === 'livraison' && this.livraisons.E) && (this.c.bas ? !(f.fete && this.fiches.indexOf(f) % 2) : true)); if (!F) return false;
    if (!this.enCours) { this.enCours = F; const i = this.fiches.indexOf(F), r = hasard(9100 + i * 37), a = tirerApparence(r, { hiver: false, actif: !F.visiteur, ...(F.mode === 'train' || F.mode === 'table' || F.mode === 'chariot' || F.mode === 'livraison' ? { assis: true } : {}), ...F.ap }), H = ['#7a4b5a', '#4f6f7a', '#8a7a4a', '#5a6a4a', '#94593f', '#4a4f6a'], B = ['#33333a', '#4a4038', '#2e3a4a']; F.it = persoPas({ haut: H[i % 6], bas: B[i % 3], ...a, ...(F.o || {}) }); }
    let r = F.it.next(); while (tout && !r.done) r = F.it.next(); if (!r.done) return true;
    this.enCours = null; const p = new Pieton(r.value), g = { p, F, etq: this.c.hud.etiquette('', 'bulle'), i: 0, k: 0, at: 0, ph: this.fiches.indexOf(F) * 1.3 }; F.g = g; p.m.maillage.castShadow = false; this.g.add(p.m.groupe); this.gens.push(g);
    p.pos.y = YS;
    if (F.mode === 'train') { p.passager = true; p.assis = true; const q = this.voiture(F.car, o1); p.pos.set(q.x, YS, q.z); } else if (F.mode === 'table') { p.passager = true; p.assis = true; p.y0 = YS; p.siege = 0.48; p.h = F.h; p.m.groupe.position.set(F.x, YS - 0.34 + 0.02, F.z); p.m.groupe.rotation.y = F.h; p.pos.set(F.x, YS, F.z); }
    else if (F.mode === 'chariot') this.cariste.prendre(p);
    else if (F.mode === 'livraison') this.livraisons.conducteur(F.k, p);
    else if (F.mode === 'marche') p.placer(F.pts[0][0], F.pts[0][1], F.pts[0][2], YS); else p.placer(F.x, F.z, F.h, F.z < 386 && F.salle === 'salle' ? YS + 0.9 : YS);
    if (F.mode === 'danse') p.danse = { s: F.style, b: 0, a: 1, d: 0.8, sc: F.style, sp: F.style, k: 1 };
    this.c.finir?.(p.m.groupe); return true;
  }
  // ceux des livraisons : une phrase quand on leur barre le passage, ou qu'on est tout près
  livreur(g, dt) {
    const L = this.livraisons, k = g.F.k, x = L.L[k], q = k === 2 ? L.ch.groupe.position : x.tr.pos, gene = k === 2 ? L.gene : x.gene && x.etat !== 'loin', c = this.c, j = c.jeu.joueur, D = g.F.fiche.dit;
    if (g.etq.vu) c.hud.placer(g.etq, q.x, YS + 2.9, q.z, true);
    g.dit = Math.max(0, (g.dit || 0) - dt); const d = Math.hypot(q.x - j.pos.x, q.z - j.pos.z);
    if (!g.dit && !this.tour && !c.jeu.auVolant && (gene ? d < 7 : k < 2 && x.etat === 'quai' && d < 4)) { g.dit = gene ? 8 : 16; c.hud.bulle(g.etq, gene ? D[0] : D[1 + (g.i++ % (D.length - 1))], 3, g.F.fiche.nom); }
  }
  siege(car, banc) { return BANCS[banc]; }
  // où est la voiture k (0 : la locomotive) quand la tête du train est en s
  voiture(k, o) { return surVoie(this.s - ECART * k, o); }
  // assis dans le train : p posé dans la voiture, tourné comme elle
  poserSiege(p, car, x, z, y, plancher, dt, t) {
    const q = this.voiture(car, o1), co = Math.cos(q.h), si = Math.sin(q.h), X = q.x + x * co + z * si, Z = q.z - x * si + z * co;
    p.y0 = YS + plancher; p.siege = y - plancher; p.h = p.hv = q.h; const g = p.m.groupe; g.position.set(X, YS + plancher - 0.34, Z); g.rotation.set(0, q.h, 0); p.sync(dt, t); p.pos.set(X, YS, Z);
  }
  maj(dt, ego, ici) {
    const S = this.S, c = this.c, m = c.jeu.minutes; this.t += dt; const t = this.t;
    if (S.pret < S.nBlocs) return;
    if (!this.T) { this.T = train(); for (const x of [this.T.loco, ...this.T.voitures]) { this.g.add(x); } this.poserTrain(); this.cariste = new Cariste(this); this.grilles = grilles(this); }
    if (!this.livraisons) this.livraisons = new Livraisons(this); if (!this.sansLivraisons) this.livraisons.maj(dt, t, ego, ici); /* (sansLivraisons : un banc qui compare un état au repos) */
    this.g.visible = ici || S.k > 0; if (!ici) { if (this.etqVue) this.offrir(null); if (this.son) { this.son = false; c.son.grotte(0); if (this.sono) { this.sono = false; c.son.sono(0); } } S.fete = 0; this.kFete = 0; return; }
    this.creer(m);
    const salle = S.salle, vu = VOIT[salle] || salle, fete = enFete(m);
    // la lumière et la musique de la fête
    this.kFete += ((fete ? 1 : 0) - this.kFete) * lisser(dt, 0.8); S.fete = this.kFete < 0.02 ? 0 : this.kFete * (0.8 + 0.14 * Math.sin(t * 2.1));
    { const kS = fete ? (salle === 'salle' ? 1 : salle === 'galerieE' ? 0.55 : salle === 'depot' ? 0.22 : 0) : 0; if (kS > 0 || this.sono) { this.sono = kS > 0; c.son.sono(kS, 1); if (kS > 0 && Math.random() < dt * 0.7) c.son.foule?.(kS, 12); } }
    this.bal(dt, t);
    this.son = true; c.son.grotte(1, salle === 'salle' || salle === 'carriere' ? 1 : salle === 'depot' || salle === 'gare' ? 0.6 : 0);
    if ((this.tGoutte -= dt) <= 0) { this.tGoutte = 1.6 + Math.random() * (salle === 'puits' || salle === 'goutte' || salle === 'secrete' ? 2.2 : 9); if (!(fete && salle === 'salle')) c.son.jouer('goutte'); }
    this.rouler(dt, t, ego); this.grilles.maj(dt, this.s, ego, !!this.tour); this.cariste.maj(dt, t, ego, deJour(m));
    const j = c.jeu.joueur, bt = c.son.battement?.() ?? -1, beat = bt >= 0 ? bt : t * 1.9; let pres = null, dp = 2.6;
    for (const g of this.gens) {
      if (g.F.mode === 'chariot') { if (g.etq.vu) c.hud.placer(g.etq, p0(g).x, YS + 2.7, p0(g).z, true); if (this.cariste.gene && !g.dit) { g.dit = 9; c.hud.bulle(g.etq, TX.gens.cariste.dit[0], 2.5, 'Rachid'); } g.dit = Math.max(0, (g.dit || 0) - dt); continue; }
      if (g.F.mode === 'livraison') { this.livreur(g, dt); continue; }
      const F = g.F, p = g.p, la = F.quand(m), d = Math.hypot(p.pos.x - c.camera.position.x, p.pos.z - c.camera.position.z), meme = F.mode === 'train' ? VUE_TRAIN.has(salle) : (vu.includes?.(F.salle) || F.salle === salle);
      const v = la && meme && d < 60; if (p.m.groupe.visible !== v) p.m.groupe.visible = v; if (!v) continue;
      const dj = Math.hypot(p.pos.x - j.pos.x, p.pos.z - j.pos.z), proche = dj < 4.5 && !c.jeu.auVolant; p.regard = proche && F.mode !== 'danse' ? (g.reg || (g.reg = { x: 0, y: 0, z: 0 })) : null; if (p.regard) { g.reg.x = j.pos.x; g.reg.y = j.pos.y + 1.6; g.reg.z = j.pos.z; }
      if (F.mode === 'train') this.poserSiege(p, F.car, F.banc === undefined ? F.x : BANCS[F.banc][0], F.banc === undefined ? F.z : BANCS[F.banc][1], F.y || ASSISE, F.plancher || PLANCHER, dt, t);
      else if (F.mode === 'marche') this.marcher(g, dt, t, proche && dj < 2.4);
      else { if (F.mode === 'danse') { p.danse.b = beat + g.ph * 0.02; } else if (F.mode === 'debout' && proche && dj < 3) p.h = versAngle(p.h, Math.atan2(j.pos.x - p.pos.x, j.pos.z - p.pos.z), dt * 2.5); else if (F.mode === 'debout') p.h = versAngle(p.h, F.h, dt * 1.5); p.sync(dt, t); }
      if (g.etq.vu) c.hud.placer(g.etq, p.pos.x, p.m.groupe.position.y + (p.assis ? 1.95 : 2.2), p.pos.z, true);
      if (F.fiche && dj < dp && !this.tour) { dp = dj; pres = g; }
    }
    if ((this.tBulle -= dt) <= 0) { this.tBulle = 7; const L = this.gens.filter(g => !g.F.fiche && g.p.m.groupe.visible && Math.hypot(g.p.pos.x - j.pos.x, g.p.pos.z - j.pos.z) < 9); if (L.length && !this.tour) { const g = L[this.nBulle % L.length], D = g.F.fete ? TX.gens.fete : TX.gens.visiteurs; c.hud.bulle(g.etq, D[this.nBulle++ % D.length], 3); } }
    this.chercher(pres);
  }
  // les lumières du bal : huit faisceaux de la perche et leur tache sur la piste, les éclats de la boule à facettes qui
  // tournent sur le sol, les murs et la voûte. Un seul maillage, de la matière des lumières de la cour (piste.js : le même
  // programme) ; rien d'écrit sans fête ni hors de la salle.
  bal(dt, t) {
    const S = this.S, k = Math.min(1, this.kFete), sal = S.salle; let M = this.mBal; const vu = k > 0.03 && (sal === 'salle' || sal === 'galerieE');
    if (!vu) { if (M) M.visible = false; return; }
    if (!M) {
      const n = NB * 4, g = new THREE.BufferGeometry(), uv = new Float32Array(n * 2), idx = new Uint16Array(NB * 6), A = (N, d) => { const a = new THREE.BufferAttribute(new Float32Array(N * d), d); a.setUsage(THREE.DynamicDrawUsage); return a; };
      for (let q = 0; q < NB; q++) { uv.set(q < 8 ? [0, 0.5, 1, 0.5, 1, 0.5, 0, 0.5] : [0, 0, 1, 0, 1, 1, 0, 1], q * 8); idx.set([q * 4, q * 4 + 1, q * 4 + 2, q * 4, q * 4 + 2, q * 4 + 3], q * 6); }
      g.setAttribute('position', A(n, 3)); g.setAttribute('color', A(n, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(idx, 1));
      M = this.mBal = new THREE.Mesh(g, this.c.matBal); M.frustumCulled = false; M.renderOrder = 4; M.name = 'souterrain : bal'; this.g.add(M);
      this.ecl = Array.from({ length: NB - 16 }, (_, i) => { const y = 1 - 2 * (i + 0.5) / (NB - 16); return [i * 2.399963, y * 0.95]; });
    }
    M.visible = true; const P = M.geometry.attributes.position.array, K = M.geometry.attributes.color.array, cam = this.c.camera.position, bt = this.c.son.battement?.() ?? -1, b = bt >= 0 ? bt : t * 1.9, f = b - Math.floor(b), ph = Math.floor(b / 8);
    const met = (q, x, y, z, ax, ay, az, bx, by, bz, c, i0, i1) => { let o = q * 12; const w = (sa, sb, i) => { P[o] = x + ax * sa + bx * sb; P[o + 1] = y + ay * sa + by * sb; P[o + 2] = z + az * sa + bz * sb; K[o] = c[0] * i; K[o + 1] = c[1] * i; K[o + 2] = c[2] * i; o += 3; }; w(-1, -1, i0); w(1, -1, i0); w(1, 1, i1); w(-1, 1, i1); };
    for (let i = 0; i < 8; i++) {
      const hx = 43 + i * 2, hy = YS + 5.42, hz = 388.5, gx = 50 + (i - 3.5) * 1.7 + 2.4 * Math.sin(b * 0.39 + i * (ph % 2 ? 0.8 : 1.57)), gz = 394.6 + 3.6 * Math.sin(b * 0.27 + i * 1.1 + ph), gy = YS + 0.05, c = COUL[(i + ph) % COUL.length], I = k * (0.55 + 0.45 * ((Math.floor(b) + i) % 2 ? 1 - f : f * f));
      const ux = gx - hx, uy = gy - hy, uz = gz - hz, cx = cam.x - hx, cy = cam.y - hy, cz = cam.z - hz; let sx = uy * cz - uz * cy, sy = uz * cx - ux * cz, sz = ux * cy - uy * cx; const l = Math.hypot(sx, sy, sz) || 1; sx /= l; sy /= l; sz /= l;
      let o = i * 12; for (const [e, r, v] of [[-1, 0.09, 0.3], [1, 0.09, 0.3], [1, 0.7, 0.05], [-1, 0.7, 0.05]]) { const bas = r > 0.1; P[o] = (bas ? gx : hx) + sx * e * r; P[o + 1] = (bas ? gy : hy) + sy * e * r; P[o + 2] = (bas ? gz : hz) + sz * e * r; K[o] = c[0] * v * I; K[o + 1] = c[1] * v * I; K[o + 2] = c[2] * v * I; o += 3; }
      met(8 + i, gx, gy, gz, 1.15, 0, 0, 0, 0, -1.0, c, 0.5 * I, 0.5 * I);
    }
    for (let i = 0; i < this.ecl.length; i++) { // (un rayon de la boule : là où il touche le sol, un mur ou la voûte)
      const [a0, y] = this.ecl[i], a = a0 + t * 0.22, r = Math.sqrt(1 - y * y), dx = Math.cos(a) * r, dz = Math.sin(a) * r, X = 50, Y = 5.3, Z = 396.6; let d = 40, nx = 0, ny = 0, nz = 0; const T = (v, x, yy, z) => { if (v > 0.01 && v < d) { d = v; nx = x; ny = yy; nz = z; } };
      if (y < 0) T((0.06 - Y) / y, 0, 1, 0); if (dx) T(((dx > 0 ? 63.3 : 36.7) - X) / dx, dx > 0 ? -1 : 1, 0, 0); if (dz) T(((dz > 0 ? 425.3 : 387) - Z) / dz, 0, 0, dz > 0 ? -1 : 1); if (y > 0.3) d = 40;
      const vu1 = d < 30, px = X + dx * d, py = YS + Y + y * d, pz = Z + dz * d, e = 0.09 + d * 0.012, c = COUL[(i + ph) % COUL.length];
      if (nx) met(16 + i, px, py, pz, 0, 0, -nx * e, 0, e, 0, c, vu1 ? 0.55 * k : 0, vu1 ? 0.55 * k : 0); else if (nz) met(16 + i, px, py, pz, nz * e, 0, 0, 0, e, 0, c, vu1 ? 0.55 * k : 0, vu1 ? 0.55 * k : 0); else met(16 + i, px, py, pz, e, 0, 0, 0, 0, -e, c, vu1 && ny ? 0.55 * k : 0, vu1 && ny ? 0.55 * k : 0);
    }
    M.geometry.attributes.position.needsUpdate = M.geometry.attributes.color.needsUpdate = true;
  }
  marcher(g, dt, t, arret) {
    const p = g.p, P = g.F.pts, q = P[g.k], dx = q[0] - p.pos.x, dz = q[1] - p.pos.z, d = Math.hypot(dx, dz);
    if (arret || d < 0.2) { if (g.F.mains) p.outil = d < 0.2 && !arret ? g.F.mains(t + g.ph) : null; if (d < 0.2) { g.at += dt; if (g.F.id === 'laveur' && !arret && Math.random() < dt * 6) this.c.emettre?.(-5.4 + (Math.random() - 0.5) * 0.7, YS + 1.1, 469.4, 0, 0.5, 0, 1.6, 0xe4e6e6, 0.34, -0.04); if (!arret) p.h = versAngle(p.h, q[2], dt * 3); if (g.at > 6 + g.ph % 5) { g.at = 0; g.k = (g.k + 1) % P.length; } } p.update(dt, 0, 0, 0, false, LIBRE, t); return; }
    p.outil = null;
    // (les piliers et les voies de la gare : on contourne la roche)
    let ux = dx / d, uz = dz / d; if (creux(p.pos.x + ux * 0.8, p.pos.z + uz * 0.8) < 0.5) { const k = uz; uz = -ux; ux = k; } p.update(dt, ux, uz, 1, false, LIBRE, t, Math.min(1.0, 0.3 + d));
  }
  poserTrain() { const L = [this.T.loco, ...this.T.voitures]; L.forEach((x, k) => { const q = this.voiture(k, o1); x.position.set(q.x, YS, q.z); x.rotation.y = q.h; x.updateMatrixWorld(true); }); }
  // la vitesse : 2,8 m/s, au pas devant les tableaux, arrêté à la gare ; quelqu'un sur la voie : on attend
  rouler(dt, t, ego) {
    const c = this.c, l = COURBE.l; let but = 0;
    if (this.v0 === undefined) this.v0 = 0;
    if (!this.marche) { this.v = 0; if (!this.tour && (VUE_TRAIN.has(this.S.salle)) && (this.auto -= dt) <= 0) this.partir(); }
    else {
      const vite = this.tour && (c.ctrl.id !== null || c.ctrl.ky < -0.3) ? 2.4 : 1; but = 2.8 * vite;
      if (this.arret > 0) { this.arret -= dt * vite; but = 0; } else { const A = ARRETS[this.nA]; if (A) { const d = A.s - this.s; if (d < 0.05) { this.nA++; this.arret = 5.5; but = 0; if (this.tour) { c.hud.dire(TX.tour[A.id]); if (A.id === 'puits') this.S.galerie.lirePuits(); } } else but = Math.min(but, Math.sqrt(2 * 1.1 * d) + 0.12); } else { const d = S0 + l - this.s; if (d < 0.05) { this.arriver(); return; } but = Math.min(but, Math.sqrt(2 * 0.9 * d) + 0.12); } }
      if (!this.tour) { surVoie(this.s + 2.4, o1); if (Math.hypot(ego.x - o1.x, ego.z - o1.z) < 2.2) but = 0; }
      this.v += borne(but - this.v, -3 * dt, 1.0 * vite * dt); const s0 = this.s; this.s = Math.min(this.s + Math.max(0, this.v) * dt, S0 + l);
      if (Math.floor(s0 / 3.2) !== Math.floor(this.s / 3.2)) { const d = Math.hypot(ego.x - this.T.loco.position.x, ego.z - this.T.loco.position.z); if (d < 22) c.son.jouer('rail'); }
      if (this.v > 0.3 && Math.random() < dt * 5) { const q = this.voiture(0, o1); c.emettre?.(q.x + Math.sin(q.h) * 0.75, YS + 1.95, q.z + Math.cos(q.h) * 0.75, 0, 0.45, 0, 1.4, 0xd8d4cc, 0.28, -0.05); }
    }
    this.poserTrain();
    // on ne traverse pas le train à pied
    if (!this.tour && !c.jeu.auVolant) { const p = c.jeu.joueur.pos; for (let k = 0; k < 4; k++) { const q = this.voiture(k, o1), dx = p.x - q.x, dz = p.z - q.z, co = Math.cos(q.h), si = Math.sin(q.h), a = dx * co - dz * si, b = dx * si + dz * co; if (Math.abs(a) < 0.95 && Math.abs(b) < 1.35) { const e = (a < 0 ? -0.95 : 0.95) - a; p.x += co * e; p.z -= si * e; } } }
  }
  partir() { this.marche = true; this.nA = 0; this.arret = 1.2; this.v = 0; this.c.son.jouer('cloche-train'); }
  arriver() { this.marche = false; this.s = S0; this.v = 0; this.auto = 40; this.fait++; this.poserTrain(); if (this.tour) this.tour.fin = true; }

  /* ce qu'on propose, à pied : monter dans le train, parler */
  offrir(O) { const h = this.c.hud; this.offre = O; this.etqVue = !!O; if (O) h.libeller(this.etq, O.txt); h.placer(this.etq, O ? O.x : 0, O ? O.y : 0, O ? O.z : 0, !!O); }
  chercher(pres) {
    const c = this.c, j = c.jeu, p = j.joueur.pos; if (j.auVolant || c.gestes.actif || !c.libre() || this.tour) return this.offrir(null);
    if (!this.marche && Math.abs(p.x - QUAI.x) < 6 && p.z > 398.8 && p.z < 401.9) return this.offrir({ txt: TX.etiquettes.monter, x: -43.9, y: YS + 2.2, z: 398, fn: () => this.embarquer() });
    if (pres) return this.offrir({ txt: TX.etiquettes.parler, x: pres.p.pos.x, y: YS + 2.35, z: pres.p.pos.z, fn: () => this.parler(pres) });
    this.offrir(null);
  }
  parler(g) { const c = this.c, D = g.F.fiche; if (this.S.galerie?.parler(g)) return; c.hud.bulle(g.etq, D.dit[g.i++ % D.dit.length], 4, D.nom.startsWith('Au') || /^L[ea] /.test(D.nom) ? '' : D.nom); g.p.saluer(); }
  agir() { const O = this.offre; if (!O || this.c.gestes.actif) return false; O.fn(); return true; }

  /* le tour : on s'assoit dans la première voiture, le train part ; Échap : on redescend (un fondu, le train à quai) */
  embarquer() {
    const c = this.c, j = c.jeu.joueur; c.ctrl.relacher(); this.offrir(null); this.tour = { t: 0, fin: false, k: 0, x: j.pos.x, z: j.pos.z };
    j.outil = null; j.telephone = false; this.S.vue = dt => this.camera(dt); c.hud.dire(TX.tour.depart); c.cam.pret = false; this.camPrete = false;
    c.gestes.lancer([...c.gestes.allerA(() => ({ x: -44.1, z: 399.75 }), () => Math.PI), { action: () => { j.assis = true; j.passager = true; j.transition = null; this.partir(); this.tour.t = 0; } }, { maj: (dt, t) => {
      const T = this.tour; if (!T) return true; T.t += dt; if (T.quitte) { this.s = S0; this.marche = false; this.arriver(); }
      this.poserSiege(j, 1, BANCS[1][0], BANCS[1][1], ASSISE, PLANCHER, dt, t); return T.fin; } }], () => this.debarquer());
  }
  quitter() { if (this.tour) this.tour.quitte = true; }
  debarquer() { const c = this.c, j = c.jeu.joueur, q = !!this.tour?.quitte; j.assis = false; j.passager = false; j.y0 = 0; j.siege = 0; j.placer(QUAI.x, QUAI.z, 0, YS + 0.24); this.tour = null; this.S.vue = null; c.cam.pret = false; if (!q) { c.hud.dire(TX.tour.fin); succes.gagner('caves'); } }
  // la caméra du tour : des plans posés (le départ, l'entrée dans la carrière, le retour) ; entre eux, au-dessus de la
  // voiture, sur la voie même (toujours dans le vide), le regard devant, puis vers le tableau
  camera(dt) {
    const c = this.c, cam = c.camera, C = c.cam, P = this.tour && this.tour.t > 0 ? PLANS.find(p => this.s > p.a && this.s < p.b) : null, loco = this.T.loco.position;
    let coupe = !this.camPrete || this.planVu !== P; this.planVu = P; this.camPrete = true;
    if (!this.marche && this.tour && this.tour.t === 0) { vp.set(-41.6, YS + 2.5, 403.6); vr.set(-44.5, YS + 1.2, 398); }
    else if (P) { vp.set(P.x, YS + P.y, P.z); this.voiture(1, o2); vr.set(o2.x, YS + 1.35, o2.z); }
    else {
      surVoie(this.s - ECART - 1.75, o2); vp.set(o2.x, YS + 2.42, o2.z); surVoie(this.s + 5.5, o2); vr.set(o2.x, YS + 1.25, o2.z);
      let A = null, k = 0; for (const a of ARRETS) { const e = this.s - a.s, w = e < 0 ? 1 + e / 5 : 1 - e / 4; if (w > k) { k = w; A = a; } } if (A) { k = lisse(k) * 0.92; vt.set(A.vise[0], YS + A.vise[1], A.vise[2]); vr.lerp(vt, k); }
    }
    const f = coupe ? 1 : lisser(dt, P ? 6 : 3.4); C.pos.lerp(vp, coupe ? 1 : lisser(dt, 9)); C.regard.lerp(vr, f); cam.position.copy(C.pos); cam.lookAt(C.regard); if (Math.abs(cam.fov - C.fovBase - 6) > 0.02) { cam.fov = C.fovBase + 6; cam.updateProjectionMatrix(); } C.fovPose = cam.fov; void loco; void angle;
    return true;
  }
  taches(t) { for (const g of this.gens) if (g.p.m.groupe.visible && !g.p.assis) t.poser(g.p.pos.x, g.p.pos.z, 0.4, 0.4, 0, g.p.pos.y); }
}
const p0 = g => g.p.pos, LIE = '#5b2a2a';
const NB = 76, COUL = [[1.0, 0.36, 0.42], [0.35, 0.5, 1.0], [1.0, 0.7, 0.3], [0.72, 0.36, 1.0], [0.36, 0.85, 0.75]]; // (le bal)
const VUE_TRAIN = new Set(['gare', 'voie', 'taille', 'carriere', 'puits', 'galerieO', ...NICHES]);
const NEUVES = ['rue', 'futs', 'tirage', 'atelier'], VOIT = { rue: [...NEUVES, 'depot'], porteF: NEUVES, porteB: NEUVES, futs: NEUVES, tirage: NEUVES, atelier: NEUVES, depot: ['depot', 'chais', 'galerieE', 'gare', ...NEUVES], rond: ['depot'], entree: ['depot'], galerieE: ['depot', 'salle'], salle: ['salle'], galerieO: ['gare', 'depot'], gare: ['gare'], voie: ['gare'], taille: ['gare'], chais: ['chais', 'depot'], passage: ['chais', 'depot'], secrete: ['salle'] };
void salleDe;
