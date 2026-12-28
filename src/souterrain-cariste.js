// Le cariste des Caves du domaine, et les grilles de la voie du petit train (28/12/2026 ; Teddy : « un endroit de travail, avec du
// passage et de la manutention » ; « on ne peut pas y aller à pied, c'est séparé du reste »).
// Cariste : un chariot élévateur conduit par Rachid va et vient de l'atelier à la cave des bouteilles par la rue des Tonneliers ;
// il y porte un palox, le rapporte. Il s'arrête devant qui est sur son chemin. La manœuvre : remorque.js (Manoeuvre).
import * as THREE from 'three';
import { B, C, T, MAT, teinter, indexer, fusion } from './modeles.js';
import { Manoeuvre, PALOX, CHARIOT, chariot, asseoir, chemin, geoPalox } from './remorque.js';
import { YS, HAUT, net, salleDe } from './souterrain-plan.js';
import { COURBE, surVoie, panneau, matieres } from './souterrain-decor.js';
import { NAVETTE } from './souterrain-travail.js';
import { SOUTERRAIN as TX } from './textes.js';
import { amortir as lisser, lisse, borne } from './outils.js';

const FZ = CHARIOT.FZ, SALLES_C = new Set(['rue', 'porteF', 'porteB', 'futs', 'tirage', 'atelier', 'depot']);
export class Cariste {
  constructor(vie) {
    const c = vie.c, A = NAVETTE.A, ch = this.ch = chariot('#d9a02e'); this.c = c; this.vie = vie; this.gene = false; this.vite = 1; this.p = null;
    ch.groupe.name = 'chariot du cariste'; ch.groupe.traverse(o => { o.userData.bouge = true; if (o.isMesh) o.castShadow = false; }); vie.g.add(ch.groupe); c.finir?.(ch.groupe);
    const M = this.M = new Manoeuvre(ch, { x: A.x - FZ, z: A.z, h: A.h }, null, 1); M.niv = YS; M.moteur = c.moteurChariot; M.etapes = this.tournee(); M.etape = (e, u) => { if (u >= 1) this.poser(e.lieu); }; // (une fois, à la fin de l'étape)
    // le palox : un seul, sur les fourches ou à l'une de ses deux places
    const mk = () => { const m = new THREE.Mesh(geoPalox(false), MAT); m.castShadow = false; m.name = 'palox du cariste'; m.userData.bouge = true; return m; };
    this.porte = mk(); this.porte.position.set(0, -PALOX.plancher, FZ - 1.08); this.porte.rotation.y = Math.PI / 2; this.porte.visible = false; ch.tablier.add(this.porte);
    this.lieu = 'A'; this.sol = mk(); vie.g.add(this.sol); this.placerSol(); M.placer();
  }
  placerSol() { const q = NAVETTE[this.lieu]; this.sol.visible = !!q; if (q) { this.sol.position.set(q.x, YS + 0.01, q.z); this.sol.rotation.y = 0; this.sol.updateMatrixWorld(true); } this.porte.visible = !q; }
  // arrivé, les fourches dessous : il pose ce qu'il porte ; à vide, il prend ce qui est là
  poser(ou) { if (this.lieu === null) this.lieu = ou; else if (this.lieu === ou) this.lieu = null; this.placerSol(); }
  prendre(p) { asseoir(p, this.ch); this.p = this.M.p = p; }
  // le tour : on recule de l'atelier, la rue vers le nord, l'allée des bouteilles jusqu'au bout ; on en ressort en marche arrière,
  // on redescend la rue. Il tient sa droite.
  tournee() {
    const { A, B: Bb } = NAVETTE, O = Math.PI / 2, E = []; let cur = [A.x - FZ, A.z, O];
    const va = (x, z, h, v, recul = false) => { const pts = chemin(...cur, x, z, h, recul, 22); let l = 0; for (let i = 1; i < pts.length; i++) l += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); E.push({ t: 'route', pts, recul, duree: 0.7 + l / v }); cur = [x, z, h]; };
    const fourches = (y, duree) => E.push({ t: 'fourches', y, duree }), pause = duree => E.push({ t: 'gyro', on: true, duree });
    const soi = this, porte = () => E.push({ t: 'fourches', get y() { return soi.lieu === null ? 0.32 : PALOX.plancher + 0.01; }, duree: 0.9 }); // (hautes s'il porte, basses à vide)
    const charge = lieu => { fourches(PALOX.plancher + 0.01, 0.7); E.push({ t: 'charge', lieu, duree: 0.3 }); porte(); };
    pause(5); charge('A'); va(A.x - FZ - 2.2, A.z, O, 0.9, true); va(3.6, 473.6, Math.PI, 1.1, true); va(4.2, 461, Math.PI, 2.2); va(4.4, 452.4, Math.PI, 2.3); va(12.4, 446, O, 1.9); va(34, 446, O, 2.6); va(Bb.x - FZ, Bb.z, O, 1.0);
    charge('B'); pause(6); va(34, 446, O, 1.0, true); va(10.4, 446, O, 1.9, true); va(3, 438.4, 0, 1.3, true); va(1.7, 452, 0, 2.2); va(1.8, 463, 0, 2.3); va(6, A.z, O, 1.5); va(A.x - FZ, A.z, O, 0.9);
    return E;
  }
  // qui est devant (ou derrière, s'il recule) : il attend
  bloque(ego) {
    const M = this.M, e = M.etapes[M.i]; if (!e || e.t !== 'route') return false; const s = e.recul ? -1 : 1, f = [Math.sin(M.h) * s, Math.cos(M.h) * s], dx = ego.x - M.x, dz = ego.z - M.z, a = dx * f[0] + dz * f[1], b = Math.abs(dx * f[1] - dz * f[0]), v = this.c.jeu.auVolant ? 2.6 : 0;
    return a > -0.4 && a < 4.6 + v && b < 1.3 + v * 0.6;
  }
  maj(dt, t, ego, jour) {
    const M = this.M, S = this.vie.S, g = this.ch.groupe, vu = SALLES_C.has(S.salle); g.visible = vu; this.sol.visible = vu && !!NAVETTE[this.lieu]; const n = Math.hypot(ego.x - M.x, ego.z - M.z);
    this.gene = false; if (this.p) this.p.m.groupe.visible = jour;
    if (jour && this.p) {
      this.gene = this.bloque(ego); this.vite += ((this.gene ? 0 : 1) - this.vite) * lisser(dt, 7); const d = this.vite < 0.03 ? 0 : dt * this.vite;
      if (d) { if (M.i >= M.etapes.length) { M.i = 0; M.T = 0; for (const e of M.etapes) e.y0 = undefined; } M.maj(d, t); } else M.placer(0, t);
    }
    // ce qui arrête : sa boîte le suit quand on est près (à pied, au volant)
    const col = this.c.col; if (n < 14 && vu) { if (!this.bt || Math.hypot(this.bx - M.x, this.bz - M.z) > 0.12 || Math.abs(this.bh - M.h) > 0.04) { if (this.bt) col.retirer(this.bt); this.bx = M.x; this.bz = M.z; this.bh = M.h; this.bt = col.boiteO(M.x + Math.sin(M.h) * 0.45, M.z + Math.cos(M.h) * 0.45, 1.15, 3.5, M.h); col.etager(this.bt, YS - 0.5); } } else if (this.bt) { col.retirer(this.bt); this.bt = null; }
  }
}

/* ---------------------------------------------------------------- les grilles de la voie
   À chaque bout du tunnel, là où la voie quitte la gare : deux vantaux de fer qui s'ouvrent devant le train. Ils n'arrêtent que
   les gens et les véhicules : ouverts ou non, on ne passe pas à pied. */
export function grilles(vie) {
  const c = vie.c, o = { x: 0, z: 0, h: 0 }, bords = []; let avant = null;
  for (let s = 0; s < COURBE.l; s += 0.25) { surVoie(s, o); const n = salleDe(o.x, o.z), g = n === 'gare' || n === 'galerieO'; if (avant !== null && g !== avant && o.x < -45) bords.push(s + (g ? -0.7 : 0.7)); avant = g; }
  const L = bords.map(s => {
    surVoie(s, o); const { x, z, h } = o, w = 1.66, co = Math.cos(h), si = Math.sin(h), dehors = o.z < 405 ? 1 : -1; // (dehors : le côté du tunnel, dans le sens de la voie)
    const V = [-1, 1].map(k => { const G = [], fer = (a, b, e, u, y) => G.push(teinter(B(a, b, e, '#2f3136', u, y, 0), '#2f3136', T.lisse)); for (const y of [0.16, 1.15, 2.3]) fer(w, 0.06, 0.05, -k * w / 2, y); for (let i = 0; i <= 9; i++) fer(0.035, 2.3, 0.035, -k * (0.03 + (w - 0.06) * i / 9), 1.3); for (let i = 0; i <= 9; i++) G.push(C(0, 0.04, 0.12, 6, '#d8b56a', -k * (0.03 + (w - 0.06) * i / 9), 2.5, 0)); const m = new THREE.Mesh(indexer(fusion(net(G)), true), MAT); m.name = 'souterrain : grille'; m.userData.bouge = true; m.position.set(x + co * k * w, YS, z - si * k * w); m.rotation.y = h; vie.g.add(m); return { m, k }; });
    { const P = [], a = h + (dehors > 0 ? Math.PI : 0), n = [Math.sin(a), Math.cos(a)], e = -2.35; panneau(P, 'horaires-0', x + co * e + n[0] * 0.75, YS + 1.5, z - si * e + n[1] * 0.75, 1.1, a); const m = new THREE.Mesh(P[0], matieres().panneaux); m.name = 'souterrain : panneau de la grille'; vie.g.add(m); }
    const b = c.col.boiteO(x, z, 2 * w + 0.6, 0.5, h); c.col.etager(b, YS - 0.5); b.sous = HAUT; return { s, x, z, h, V, k: 0, dehors, b };
  });
  let dit = 0;
  return { L, maj(dt, s, ego, tour) {
    const l = COURBE.l; dit -= dt;
    for (const G of L) {
      const d = Math.min(...[0, l, -l].map(e => Math.abs(s - 3.9 + e - G.s))), but = vie.marche && d < 11 ? 1 : 0; G.k = borne(G.k + Math.sign(but - G.k) * dt / 1.3, 0, 1); if (Math.abs(but - G.k) < 1e-3) G.k = but;
      for (const { m, k } of G.V) m.rotation.y = G.h + k * G.dehors * 1.5 * lisse(G.k);
      if (!tour && !c.jeu.auVolant && dit <= 0 && Math.hypot(ego.x - G.x, ego.z - G.z) < 1.9) { dit = 25; c.hud.dire(TX.grille); }
    }
  } };
}
