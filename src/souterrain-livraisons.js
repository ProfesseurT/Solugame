// Les livraisons des Caves du domaine (28/12/2026 ; Teddy : « j'ai besoin de plus de passage professionnel, avec des tracteurs qui
// amènent et qui retirent des bouteilles, tonneaux et tout »). Deux tracteurs vignerons et leur remorque se relaient de 7 h à
// 19 h 30 : l'un arrive de l'ouest par le quai, passe le portail, fait le tour du dépôt et se range au quai de chargement (à
// l'est, hors du sens unique : il ne barre la route à personne) ; Moussa et son chariot déchargent ou chargent (remorque.js :
// Navette) ; il repart vers l'est, l'autre entre. Quatre voyages en boucle : des palox de bouteilles apportés, puis repris ; des
// fûts apportés, puis repris. Une seule remorque à la fois dans la galerie d'entrée : l'autre attend sur le quai ; et tous
// laissent passer le véhicule du joueur (les missions 3 et 6 ne changent pas). Rien n'est calculé à plus de 130 m du portail.
import * as THREE from 'three';
import { B, T, MAT, teinter, indexer, fusion } from './modeles.js';
import { Attelage, Navette, CHARIOT, remorque, chariot, placerChariot, asseoir, geoPalox, paloxPoses, parPoses, REMORQUE } from './remorque.js';
import { tracteurEtroit } from './cooperative.js';
import { geoFut } from './souterrain-travail.js';
import { XP, YS, ZF, HAUT, zQ, net } from './souterrain-plan.js';
import { SUD, PONT, sol } from './relief.js';
import { ouvert } from './outils.js';

const PI = Math.PI, O = PI / 2, QX = 16.55, QZ = 395.9;                 // le quai de chargement : le tracteur, le nez au nord
const RETOUR = { x: 20.9, z: 393.2, h: 0 }, PLACES = [399.4, 400.55, 401.7].flatMap(z => [0, 0.78].map(y => ({ x: 22.1, z, y: YS + y, h: O })));
const X0 = SUD.x0 + 20, X1 = SUD.x1 - 18, voieQ = x => zQ(x) + 2.6 - 1.1 * Math.exp(-(((x - 35) / 8) ** 2)) - 0.95 * Math.exp(-(((x - 52) / 8) ** 2)), GARE = x => zQ(x) + 5; // (serrés à droite sur le quai, d'ouest en est : on se croise ; l'attente, sur le gravier)
const quai = (a, b) => { const L = []; for (let x = a; x < b - 3; x += 7) L.push([x, voieQ(x), O]); L.push([b, voieQ(b), O]); return L; };
const ENTRE = parPoses([...quai(X0, -52), [-38, GARE(-38), O], [-21, GARE(-21), O], [-8, zQ(-8) + 3, O + 0.12], [XP - 0.2, 354.2, 0], [XP, 362, 0], [XP, 383.4, 0], [-6.4, 395.2, 0], [-6.4, 409.4, 0], [3.4, 418.0, O], [QX, 406.2, PI], [QX, QZ, PI]]);
const SORT = parPoses([[QX, QZ, PI], [QX - 0.2, 394.8, PI + 0.16], [10.6, 391, PI + 1.05], [4.6, 386.4, PI + 0.7], [XP + 1.2, 378.5, PI], [XP + 1.6, 351.4, PI], [16.5, voieQ(16.5), O], ...quai(21, X1)]);
const mesurer = P => { const c = [0]; for (let i = 1; i < P.length; i++) c.push(c[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { P, c, l: c[c.length - 1] }; };
const CE = mesurer(ENTRE), CS = mesurer(SORT);
const surC = (C, s, o) => { const { P, c } = C; let i = o.i || 1; if (c[i - 1] > s) i = 1; while (i < P.length - 1 && c[i] < s) i++; o.i = i; const a = P[i - 1], b = P[i], f = Math.min(1, Math.max(0, (s - c[i - 1]) / Math.max(1e-6, c[i] - c[i - 1]))); o.x = a[0] + (b[0] - a[0]) * f; o.z = a[1] + (b[1] - a[1]) * f; o.h = Math.atan2(b[0] - a[0], b[1] - a[1]); return o; };
const ou = (C, f) => C.c[C.P.findIndex(f)];
const S_ATTEND = ou(CE, p => p[0] > -21), S_PORTE = ou(CE, p => p[1] > ZF - 9 && p[0] > -8), S_SORTI = ou(CS, p => p[0] > 24 && p[1] < ZF); // (où l'on attend son tour ; où le portail s'ouvre ; où la place est libre)
const COULEURS = ['#2f5d8a', '#b5532c'], angle = a => Math.atan2(Math.sin(a), Math.cos(a));

// un fût couché sur son berceau, à la place d'un palox (les mêmes cotes : le même chariot, la même remorque)
let GB = null;
function geoBerceau() {
  if (GB) return GB; const f = geoFut().clone(); f.scale(0.94, 0.9, 0.9); f.translate(0, 0.45, 0); const b = '#6b4a30', L = [f];
  for (const x of [-0.3, 0.3]) L.push(teinter(B(0.1, 0.12, 0.96, b, x, 0.06, 0), b, T.bois)); for (const x of [-0.3, 0.3]) for (const z of [-0.3, 0.3]) L.push(teinter(B(0.1, 0.12, 0.12, b, x, 0.17, z), b, T.bois));
  return (GB = indexer(fusion(net(L)), true));
}

export class Livraisons {
  constructor(vie) {
    this.vie = vie; this.c = vie.c; this.L = []; this.n = 0; this.nav = null; this.p = null; this.pause = 0; this.autos = []; this.fait = 0; this.boites = [];
    this.E = this.batir();
  }
  // une pièce par image : rien ne se voit en approchant
  *batir() {
    const c = this.c;
    for (let k = 0; k < 2; k++) {
      const T2 = tracteurEtroit(COULEURS[k]), g = new THREE.Group(), caisse = new THREE.Group(); g.name = 'tracteur des Caves'; g.add(caisse); caisse.position.z = -0.45; // (son relevage touche l'anneau de la remorque)
      const mk = (geo, o) => { const m = new THREE.Mesh(geo, MAT); m.castShadow = m.receiveShadow = true; o.add(m); return m; };
      mk(indexer(fusion(net(T2.corps)), true), caisse); const roues = T2.roues.map(r => { const m = mk(r.g, caisse); m.position.set(r.x, r.y, r.z); m.rotation.order = 'YXZ'; return { m, r: r.r, av: r.z > 0 }; });
      yield;
      const R = remorque(); for (const m of [R.materiel, R.citerne]) if (m) (m.groupe || m).visible = false; R.groupe.name = 'remorque des Caves';
      yield;
      const att = new Attelage(R, c.col), tr = { pos: new THREE.Vector3(), h: 0, v: 0, T: {}, autres: [], m: { groupe: g }, sync() {} }; att.atteler(tr); att.y = YS;
      for (const o of [g, R.groupe]) { o.visible = false; c.garder(o); c.finir?.(o); o.traverse(q => { if (q !== o && !roues.some(r => r.m === q) && !R.roues.includes(q) && !R.ridelles.includes(q)) { q.updateMatrix(); } q.matrixAutoUpdate = true; }); c.scene.add(o); }
      const obs = [1.2, 2.3].map((dc, i) => ({ x: 1e6, z: 1e6, ax: 0, az: 1, dc, rc: [0.85, 1.1][i], milieu: true, y: YS, v: 0, cogner() {} })); this.autos.push(...obs);
      this.L.push({ k, g, caisse, roues, att, tr, obs, poste: T2.poste, siege: T2.siege, etat: 'loin', s: 0, v: 0, o: {}, p: null, b: [], tSon: 0 });
      yield;
    }
    const ch = this.ch = chariot('#3f7d4e'); ch.groupe.name = 'chariot du quai'; ch.groupe.traverse(o => { o.userData.bouge = true; if (o.isMesh) o.castShadow = false; }); this.vie.g.add(ch.groupe); c.finir?.(ch.groupe); ch.groupe.traverse(o => { o.matrixAutoUpdate = true; });
    placerChariot(ch, RETOUR, c.col, YS + 0.5); if (this.p) asseoir(this.p, ch);
    yield;
    this.sol = paloxPoses(PLACES); this.sol.castShadow = false; this.sol.name = 'livraisons au dépôt'; this.vie.g.add(this.sol); this.sol.updateMatrixWorld(true); // (un palox, un fût : la même place)
    this.bSol = [[398.85, 401.1], [401.1, 402.25]].map(([a, b]) => { const m = c.col.boite(21.45, a, 22.9, b); m.sous = HAUT; m.fantome = true; return m; });
    // (en arrivant, un voyage est déjà en route : le premier est au quai, plein)
    if (this.jour() && !this.genant()) { const t = this.L[0]; this.charger(t); t.etat = 'quai'; t.s = CE.l; this.placer(t, CE, 0, true); }
  }
  jour() { const h = this.c.jeu.minutes / 60 % 24; return h > 7 && h < 19.5; }
  get futs() { return this.n % 4 > 1; } get apporte() { return this.n % 2 === 0; }
  conducteur(k, p) { if (k === 2) { this.p = p; if (this.ch) { asseoir(p, this.ch); if (this.nav) this.nav.p = p; } return; } const t = this.L[k]; t.p = p; asseoir(p, { caisse: t.caisse, siege: t.siege, poste: t.poste, groupe: t.g }); }
  // ce que porte la remorque au départ de ce voyage
  charger(t) {
    const g = this.futs ? geoBerceau() : geoPalox(false); t.att.r.palox.geometry = g; t.futs = this.futs; t.apporte = this.apporte;
    if (t.apporte) { t.att.recharger(); this.sol.geometry = g; } else t.att.vider();
  }
  // le véhicule du joueur, dans les Caves ou devant le portail : les livraisons lui laissent la galerie
  genant() { const j = this.c.jeu, e = this.ego; if (!j.auVolant || !e) return false; return (this.vie.S.ici && e.z < 421) || (Math.abs(e.x - XP) < 30 && Math.abs(e.z - 349) < 12); }
  // quelqu'un, un véhicule arrêté, devant (dans le sens de la marche)
  bloque(x, z, h, v, long) {
    const f = Math.sin(h), g = Math.cos(h), dv = 1.6 + v * 1.1, test = (p, r, l = r) => { const dx = p.x - x, dz = p.z - z, a = dx * f + dz * g, b = Math.abs(dx * g - dz * f); return a > 0 && a < long + dv + r && b < 1.15 + l; };
    if (test(this.ego, this.c.jeu.auVolant ? 1.6 : 0.4, this.c.jeu.auVolant ? (z < ZF - 6 ? 0.35 : 1.1) : 0.4)) return true;
    for (const p of this.c.genants()) if (Math.abs(p.y - YS) < 3 && test(p, 1.5)) return true;
    const R = this.vie.cariste?.M; return !!R && z > 416 && test(R, 1.2);
  }
  placer(t, C, dt, droit = false) {
    const o = surC(C, t.s, t.o), y = sol(o.x, o.z, YS), dh = angle(o.h - t.tr.h); t.tr.pos.set(o.x, y, o.z); t.tr.h += droit ? dh : dh * (dt ? 1 - Math.exp(-dt * 7) : 1); t.tr.v = t.v;
    t.g.position.set(o.x, y, o.z); t.g.rotation.set(0, t.tr.h, 0); const br = Math.max(-0.6, Math.min(0.6, dh * 2.2));
    for (const r of t.roues) { r.m.rotation.x += t.v * dt / r.r; if (r.av) r.m.rotation.y += (br - r.m.rotation.y) * Math.min(1, dt * 6); }
    if (droit) t.att.aligner(); else t.att.maj(dt, false);
    const a = t.att, e = t.obs; Object.assign(e[0], { x: o.x, z: o.z, ax: Math.sin(t.tr.h), az: Math.cos(t.tr.h), v: t.v, y }); Object.assign(e[1], { x: a.pos.x, z: a.pos.z, ax: Math.sin(a.h), az: Math.cos(a.h), v: t.v, y });
  }
  cacher(t) { t.g.visible = t.att.r.groupe.visible = false; for (const e of t.obs) e.x = e.z = 1e6; this.boite(t, false); }
  // ce qui arrête qui marche : deux boîtes qui suivent le tracteur et sa remorque, de près
  boite(t, oui) {
    const col = this.c.col, a = t.att;
    if (oui && t.b.length && Math.hypot(t.bx - t.tr.pos.x, t.bz - t.tr.pos.z) < 0.12) return;
    for (const b of t.b) col.retirer(b); t.b.length = 0; if (!oui) return;
    t.bx = t.tr.pos.x; t.bz = t.tr.pos.z; const y = t.tr.pos.y;
    for (const [x, z, w, l, h] of [[t.bx + Math.sin(t.tr.h) * -0.3, t.bz + Math.cos(t.tr.h) * -0.3, 1.5, 3.7, t.tr.h], [a.pos.x, a.pos.z, REMORQUE.W, 6.3, a.h]]) { const b = col.boiteO(x, z, w, l, h); col.etager(b, y); b.sous = HAUT; t.b.push(b); }
  }
  maj(dt, t, ego, ici) {
    const c = this.c; this.ego = ego; const d = Math.hypot(ego.x - XP, ego.z - ZF), loin = !ici && (d > 130 || ego.y > HAUT);
    if (this.E) { if (d < 60 || ici) { if (this.E.next().done) this.E = null; } return; }
    const S = this.vie.S, dedans = ici || S.k > 0; this.ch.groupe.visible = this.sol.visible = dedans && (!ici || VOIENT.has(S.salle)); this.sol.visible &&= this.sol.count > 0;
    if (loin) { for (const x of this.L) { x.g.visible = x.att.r.groupe.visible = false; for (const e of x.obs) e.x = e.z = 1e6; if (x.b.length) this.boite(x, false); } return; }
    const gen = this.genant(), cam = c.camera.position;
    if (this.pause > 0) this.pause -= dt;
    for (const x of this.L) {
      const autre = this.L[1 - x.k], libre = autre.etat === 'loin' || (autre.etat === 'sort' && autre.s > S_SORTI);
      if (x.etat === 'loin') {
        // (le suivant part dès que l'autre quitte le quai ; jamais sous les yeux du joueur)
        if (autre.etat === 'sort' && this.jour() || autre.etat === 'loin' && this.jour() && this.pause <= 0 && x.k === this.n % 2) { if (Math.hypot(cam.x - X0, cam.z - voieQ(X0)) > 90) { this.charger(x); x.etat = 'entre'; x.s = 0; x.v = 4; x.o = {}; this.placer(x, CE, 0, true); } }
        else continue;
        if (x.etat === 'loin') continue;
      }
      const C = x.etat === 'sort' ? CS : CE; let vit = 0;
      if (x.etat === 'entre' || x.etat === 'sort') {
        const q = x.tr.pos, dehors = q.z < ZF - 6; vit = dehors ? 6 : 2.6; if (x.etat === 'entre') vit = Math.min(vit, 0.25 + (CE.l - x.s) * 0.7);
        const prochain = x.etat === 'entre' ? S_PORTE - x.s : 1e9; if (dehors && prochain > 0 && prochain < 14) vit = Math.min(vit, 2.4);
        if (x.etat === 'entre' && x.s < S_ATTEND + 0.5 && (!libre || gen)) vit = Math.min(vit, Math.max(0, (S_ATTEND - x.s) * 0.6));
        // (le portail : on l'ouvre devant soi, on le tient ouvert derrière la remorque ; fermé, on attend devant)
        if (Math.abs(q.x - XP) < 16 && q.z > ZF - 14 && q.z < ZF + 17 && (x.etat === 'sort' || x.s > S_ATTEND + 1)) { S.ouvrir(2.5); if (S.k < 0.95 && Math.abs(q.z - ZF) > 3) { const e = x.etat === 'entre' ? ZF - 5.4 - q.z : q.z - ZF - 6.4; if (e > -1.5) vit = Math.min(vit, Math.max(0, e * 0.7)); } }
        // (le carrefour du pont : la remorque attend avant tant que le véhicule du joueur en descend ou y tourne ; quinze secondes
        // au plus, s'il s'y est arrêté)
        const ar = PONT.x - 13 - q.x; if (x.etat === 'sort' && dehors && ar > -1.5 && ar < 12) { const pr = c.jeu.auVolant && Math.abs(ego.x - PONT.x) < 15 && ego.z > zQ(PONT.x) - 50; x.tPont = pr ? (x.tPont || 0) + dt : 0; if (pr && x.tPont < 15) vit = Math.min(vit, Math.max(0, ar * 0.7)); } else x.tPont = 0;
        if (this.bloque(q.x, q.z, x.tr.h, x.v, 1.9)) { vit = 0; x.gene = true; } else x.gene = false;
        x.v += Math.sign(vit - x.v) * Math.min(Math.abs(vit - x.v), dt * (vit < x.v ? 4 : 1.3)); x.s = Math.min(C.l, x.s + x.v * dt); this.placer(x, C, dt);
        if (x.etat === 'entre' && x.s > CE.l - 0.05) { x.etat = 'quai'; x.v = 0; x.attente = 1.5; }
        if (x.etat === 'sort' && x.s > CS.l - 1) { x.etat = 'loin'; x.v = 0; this.pause = 10; this.cacher(x); continue; }
      } else if (!this.nav && !x.pret && (x.attente = (x.attente || 0) - dt) <= 0) {
        this.nav = new Navette({ ch: this.ch, att: x.att, P: PLACES, chariot: RETOUR, sens: x.apporte ? -1 : 1, conducteur: this.p, col: c.col, vite: 1.4, montrer: n => { this.sol.userData.montrer(n); for (const [i, b] of this.bSol.entries()) b.fantome = n <= i * 4; }, moteur: c.moteurChariot });
        this.nav.porte.geometry = x.futs ? geoBerceau() : geoPalox(false); this.nav.porte.castShadow = false;
      } else if (this.nav) {
        const M = this.nav; if (this.p) this.p.m.groupe.visible = true;
        const e = M.etapes[M.i], rec = e && e.recul ? -1 : 1, dx = ego.x - M.x - Math.sin(M.h) * rec * 1.7, dz = ego.z - M.z - Math.cos(M.h) * rec * 1.7; this.gene = e && e.t === 'route' && Math.hypot(dx, dz) < (c.jeu.auVolant ? 3 : 1.9);
        if (!this.gene) M.maj(dt, t); else M.placer(0, t);
        if (M.fini) { this.nav = null; x.pret = true; this.fait++; }
      } else if (x.pret && !gen && (autre.etat !== 'entre' || autre.s <= S_ATTEND + 0.6)) { x.pret = false; x.etat = 'sort'; x.s = 0; x.o = {}; this.n++; }
      const q = x.tr.pos, vu = q.z > ZF + 8 ? dedans && (!ici || VOIENT.has(S.salle)) : (!ici || S.k > 0) && Math.hypot(q.x - cam.x, q.z - cam.z) < 260; x.g.visible = x.att.r.groupe.visible = vu;
      // (garé au quai, c'est un meuble : une boîte, pour tout le monde ; plus un véhicule à qui la conduite assistée céderait)
      const gare = x.etat === 'quai'; if (gare) for (const e of x.obs) e.x = e.z = 1e6;
      this.boite(x, vu && (gare || !c.jeu.auVolant) && Math.hypot(ego.x - q.x, ego.z - q.z) < (gare ? 40 : 16));
      if (x.p) { x.p.m.groupe.visible = vu; if (vu) { x.p.pos.set(q.x, 0, q.z); x.p.sync(dt, t); } }
      if ((x.tSon -= dt) <= 0 && x.etat !== 'quai') { x.tSon = 0.25; c.moteurChariot(q.x, q.z, x.v > 0.2 ? 1 : 0, 0); }
    }
    if (!this.nav && this.p && this.ch.groupe.visible) { const g = this.ch.groupe.position; this.p.pos.set(g.x, g.y, g.z); this.p.sync(dt, t); }
  }
}
const VOIENT = new Set(['entree', 'depot', 'rond', 'galerieE', 'galerieO', 'rue', 'chais', 'passage', 'salle', 'atelier']);
export const TRAJETS = { CE, CS, PLACES, RETOUR, S_ATTEND, S_PORTE, S_SORTI, surC }; // (le banc)
