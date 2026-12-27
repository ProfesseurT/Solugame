// La rive d'en face, le pont, la falaise et la voie verte (Teddy, 27/12/2026 : « les maisons qui sortent de terre du tuffeau
// c'est très mal fait, tu peux les virer, elles sont uniquement dans une falaise [...] tu vas améliorer les routes qui partent de
// chaque coté de la Loire en version cyclable là ou t'as pas mis de goudron [...] améliorer les caves et les maisons qui sont là
// en bord de falaise [...] mettre un pont aussi pour atteindre l'autre coté, en version Pont Eiffel comme il y a partout sur la
// Loire »).
//
// - le pont des Mariniers : deux poutres en treillis rivetées sur quatre piles de pierre, la chaussée entre elles, un trottoir de
//   planches de chaque côté, dans l'axe de la rampe des Mariniers (relief.js PONT : son tablier est un étage) ;
// - la falaise (falaise()) : la roche de tuffeau par bancs, ses surplombs, ses coulées, l'herbe qui retombe ; une sur la rive
//   d'en face, une au pied du coteau de l'est ; devant le terrain raide de relief.js, dont elle cache le pan lisse ;
// - ce qu'on y a creusé : les caves (caves.js batirEntree), les maisons troglodytes (la façade seule, de plain-pied, le toit est
//   la roche ; hameaux.js logis, sans toit), des maisons bâties contre elle ; les jours et les pigeonniers taillés plus haut ;
// - le quai des Troglodytes : sa route, son parapet, sa voie verte, ses cours ; le chemin des Caves, à l'est, côté ville ;
// - la voie verte : au-delà des maisons, de chaque côté, la levée sans goudron devient une vraie voie pour les vélos.
//
// construireRiveSud(K, loire) (monde.js, juste après construireLoire) : ce qu'elle bâtit rejoint lieux.loire ; ce qu'on renverse
// est au rang 18 du registre (six boîtes aux lettres au rang 16, celui des caves, qui en avait six : les numéros d'après n'ont
// pas bougé). Des noms inventés ; aucun fait, aucune date, aucun nom d'ingénieur affiché.
import { B, C, S, teinter, T } from './modeles.js';
import { Atelier } from './engins.js';
import { terrain, LEVEE, SOLS_L, SUD, PONT, zLevee, quaiS, bordS, frontS, piedS, ySud, falaiseS, falaiseE, LIT } from './relief.js';
import { hasard } from './outils.js';
import { outilsQuartier, MURS, PLAQUE } from './faubourgs.js';
import { batirEntree, poserBoites } from './caves.js';

const { TUF, PIERRE, APPUI, MOELLONS, ARD, GRAV, GRAV2, PAVE, BOIS, BOIS2, BOIS_CLAIR, FER } = MURS;
const TAILLE = '#efe6d3', CLAIR = '#8f8a80', CHAUX = '#f1ebdf', ACIER = '#6f8781', ACIER2 = '#5c736e', NOIR = '#1d1914', HERBE = '#87994c', LIERRE = '#4a5a34';
const STAB = '#d6bf90'; // (le stabilisé de la voie verte : du sable de Loire compacté, sans goudron)
const ROCS = ['#e6dabd', '#ded0b0', '#ebe0c6', '#d8c9a8', '#e2d5b8'], CREUX = '#cbbb99', ROCS_N = ['#f1e8d2', '#eadfc6', '#f4ecd9', '#e6dabf', '#eee3cb'], CREUX_N = '#d6c8a9'; // (_N : la falaise qui regarde le nord, toujours à l'ombre : une roche plus blanche)
const PI = Math.PI;
export const NOMS_S = { pont: 'Le pont des Mariniers', quai: 'Quai des Troglodytes', rive: 'Les Troglodytes', chemin: 'Chemin des Caves', voie: 'La voie verte' };

/* ---------------------------------------------------------------- la roche
   Une grille de facettes devant le terrain raide : des colonnes le long de x, des bancs en hauteur. o : { x0, x1, z(x) le nu,
   s (-1 : elle regarde le nord, 1 : le sud), bas(x), haut(x), fond(x) (de combien le terrain est derrière), yf(x) (sa hauteur
   là-bas), graine, calme : [[x, demi]] (devant une façade, la roche reste au nu), trous : [[x, demi, haut]] }. */
const LITS = [[0, 0.55], [0.07, 0.3], [0.2, 0.05], [0.31, 0.34], [0.345, 0.02], [0.5, 0.12], [0.6, 0.42], [0.64, 0.05], [0.8, 0.2], [0.9, 0.5], [0.95, 0.12], [1, 0.3]];
const onde = (x, g) => Math.sin(x / 5.3 + g) * 0.5 + Math.sin(x / 2.1 + g * 2.7) * 0.27 + Math.sin(x / 13.7 + g * 0.6) * 0.6;
export function falaise(o) {
  const { s, graine: g } = o, RO = s < 0 ? ROCS_N : ROCS, CR = s < 0 ? CREUX_N : CREUX, at = new Atelier(), G = [], rr = hasard(g * 91 + 7);
  const xs = []; for (let x = o.x0; x < o.x1; x += (1.5 + 0.9 * rr()) * (o.large ? o.large(x) : 1)) xs.push(x); xs.push(o.x1);
  const bords = (o.trous || []).flatMap(([x, a]) => [x - a, x + a]), X = xs.filter(x => bords.every(b => Math.abs(b - x) > 0.45)).concat(bords).sort((a, b) => a - b);
  const calme = x => { let k = 1; for (const [c, d] of o.calme || []) k = Math.min(k, Math.max(0, Math.min(1, (Math.abs(x - c) - d) / 1.8))); return k; };
  // de combien la roche avance au-devant de son nu : les contreforts, les bancs, le grain ; bout : elle se fond dans le terrain
  const saillie = (x, t) => { let i = 1; while (i < LITS.length - 1 && LITS[i][0] < t) i++; const [a, b] = [LITS[i - 1], LITS[i]], lit = a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))), k = calme(x); return (lit * (0.6 + 0.4 * k) + Math.max(-0.1, onde(x, g) * (1 - 0.45 * t)) * k) * (o.franc ? o.franc(x) : 1); };
  const nl = LITS.length, P = X.map((x, c) => LITS.map(([t], k) => {
    const y0 = o.bas(x), y1 = o.haut(x), y = y0 + (y1 - y0) * (t + (k && k < nl - 1 ? 0.018 * Math.sin(x * 0.9 + k * 2) : 0)), e = saillie(x, t) + (k && k < nl - 1 ? 0.13 * (rr() - 0.5) * calme(x) : 0);
    return [x + (k && k < nl - 1 && !bords.includes(x) ? 0.35 * (rr() - 0.5) : 0), y, o.z(x) + s * e, c];
  }));
  // les trous : la première rangée au-dessus d'une ouverture descend à son linteau
  const trou = x => (o.trous || []).find(([c, a]) => Math.abs(x - c) < a + 0.01);
  const R0 = X.map((x, c) => { const q = trou(x); if (!q) return 0; let k = P[c].findIndex(p => p[1] >= o.bas(q[0]) + q[2]); if (k < 1) k = nl - 1; P[c][k][1] = o.bas(q[0]) + q[2]; P[c][k][2] = o.z(x); return k; });
  for (let c = 0; c < X.length - 1; c++) {
    const xm = (X[c] + X[c + 1]) / 2, k0 = trou(xm) ? Math.max(R0[c], R0[c + 1]) : 0;
    for (let k = k0; k < nl - 1; k++) {
      const creux = LITS[k + 1][1] - LITS[k][1] < -0.2, col = creux ? CR : RO[Math.floor(Math.abs(Math.sin(k * 5.1 + Math.floor(xm / 7) * 1.7 + g)) * 4.99)];
      at.quad(P[c][k], P[c + 1][k], P[c + 1][k + 1], P[c][k + 1], col, T.enduit, [0, creux ? 0.4 : 0.1, s]);
    }
    // le chapeau : la lèvre d'herbe, puis la pente jusqu'au terrain, derrière
    const a = P[c][nl - 1], b = P[c + 1][nl - 1], L = (p, x) => [p[0], p[1] + 0.26, o.z(x) - s * 0.5], F = x => [x, o.yf(x) + (o.yf(x) > 2 ? 0.06 : -0.3), o.z(x) - s * (o.fond(x) + 1.5)], la = L(a, X[c]), lb = L(b, X[c + 1]);
    at.quad(a, b, lb, la, HERBE, T.herbe, [0, 1, s * 0.5]); at.quad(la, lb, F(X[c + 1]), F(X[c]), HERBE, T.herbe, [0, 1, 0]);
    { // l'herbe qui retombe : une frange basse et inégale, jamais des dents
      const n = 3, pt = (u, m) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - m, a[2] + (b[2] - a[2]) * u + s * 0.06], d = i => (i === 0 ? 0.1 + 0.16 * Math.abs(Math.sin(X[c] * 3.1)) : i === n ? 0.1 + 0.16 * Math.abs(Math.sin(X[c + 1] * 3.1)) : 0.08 + 0.34 * rr());
      let m0 = d(0); for (let i = 0; i < n; i++) { const m1 = d(i + 1); at.quad(pt(i / n, -0.03), pt((i + 1) / n, -0.03), pt((i + 1) / n, m1), pt(i / n, m0), HERBE, T.herbe, [0, 0.4, s]); m0 = m1; }
    }
  }
  // un écran derrière la roche : le soleil passait par la tranche de la feuille (des liserés clairs au pied et contre les murs)
  for (let x = o.x0; x < o.x1; x += 3) { const b = Math.min(o.x1, x + 3); if (Math.min(o.haut(x) - o.bas(x), o.haut(b) - o.bas(b)) < 3.4) continue; const q = t => o.z(t) - s * Math.max(0.3, o.fond(t) - 0.35); at.quad([x, o.bas(x) - 1.5, q(x)], [b, o.bas(b) - 1.5, q(b)], [b, o.haut(b) - 0.1, q(b)], [x, o.haut(x) - 0.1, q(x)], CREUX, T.enduit, [0, 0, s]); }
  G.push(...at.geos());
  // du lierre qui descend de la lèvre, des buissons accrochés aux bancs, des blocs tombés au pied ; jamais devant une façade
  for (let x = o.x0 + 4; x < o.x1 - 4; x += 5 + 7 * rr()) {
    if (o.haut(x) - o.bas(x) < 4 || Math.abs(x) > 330) continue; const y1 = o.haut(x), h = y1 - o.bas(x), k = rr();
    if (k < 0.45) { const n = 3 + Math.floor(rr() * 5), q = (rr() - 0.5) * 0.7; for (let i = 0; i < n; i++) { const c = i % 2 ? LIERRE : '#55663c', y = y1 - 0.2 - 0.55 * i; if (calme(x) < 0.4 && i > 2) break; G.push(teinter(S(0.62 - 0.06 * i, c, x + q * i * 0.4 + (rr() - 0.5) * 0.5, y, o.z(x) + s * (saillie(x, (y - y1 + h) / h) + 0.1), 1.15, 0.85, 0.42, 0), c, T.feuillage)); } }
    else if (k < 0.7) { const t = [0.35, 0.64, 0.95][Math.floor(rr() * 3)], c = rr() < 0.5 ? '#6b5a3e' : '#5d6b3a'; if (calme(x) > 0.5 || t > 0.9) G.push(teinter(S(0.35 + 0.3 * rr(), c, x, o.bas(x) + h * t + 0.25, o.z(x) + s * (saillie(x, t) + 0.05), 1.3, 0.8, 0.8, 0), c, T.feuillage)); }
    else if (calme(x) > 0.9) for (let i = 0; i < 3; i++) { const r = 0.18 + 0.28 * rr(), c = RO[i]; G.push(teinter(S(r, c, x + (rr() - 0.5) * 2, o.bas(x) + r * 0.35 + (o.pied || 0), o.z(x) + s * (1.0 + rr() * 0.7), 1.3, 0.75, 1, 0), c, T.enduit)); }
  }
  return { G, saillie };
}

/* ---------------------------------------------------------------- les panneaux */
const velo = (c, x, y, k, coul = '#f4f1ea') => { c.strokeStyle = coul; c.lineWidth = 5 * k; c.lineJoin = c.lineCap = 'round'; for (const d of [-22, 22]) { c.beginPath(); c.arc(x + d * k, y + 10 * k, 14 * k, 0, 7); c.stroke(); } c.beginPath(); c.moveTo(x - 22 * k, y + 10 * k); c.lineTo(x - 9 * k, y - 14 * k); c.lineTo(x + 13 * k, y - 14 * k); c.lineTo(x, y + 10 * k); c.lineTo(x - 22 * k, y + 10 * k); c.moveTo(x - 9 * k, y - 14 * k); c.lineTo(x, y + 10 * k); c.moveTo(x + 22 * k, y + 10 * k); c.lineTo(x + 11 * k, y - 24 * k); c.lineTo(x + 19 * k, y - 25 * k); c.moveTo(x - 15 * k, y - 20 * k); c.lineTo(x - 5 * k, y - 20 * k); c.stroke(); };
const VOIE = (c, W, H) => { c.fillStyle = '#1f4e8c'; c.fillRect(0, 0, W, H); c.strokeStyle = '#f4f1ea'; c.lineWidth = 5; c.strokeRect(6, 6, W - 12, H - 12); velo(c, W / 2, H * 0.36, W / 100); c.fillStyle = '#f4f1ea'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${W * 0.15}px Arial, sans-serif`; c.fillText('VOIE', W / 2, H * 0.68); c.fillText('VERTE', W / 2, H * 0.84); };
const FLECHE = (l1, sens) => (c, W, H) => { c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, W, H); c.fillStyle = '#2f6b4a'; c.fillRect(6, 6, W - 12, H - 12); velo(c, sens > 0 ? 44 : W - 44, H * 0.5, 0.8); c.fillStyle = '#f4f1ea'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${H * 0.36}px Arial, sans-serif`; c.fillText(l1, W / 2 + sens * 14, H * 0.53); c.beginPath(); const x = sens > 0 ? W - 34 : 34; c.moveTo(x - sens * 10, H * 0.25); c.lineTo(x + sens * 16, H * 0.5); c.lineTo(x - sens * 10, H * 0.75); c.fill(); };
const PLAN_VOIE = (c, W, H) => {
  c.fillStyle = '#efe6d3'; c.fillRect(0, 0, W, H); c.fillStyle = '#2f6b4a'; c.fillRect(0, 0, W, 44); c.fillStyle = '#f4f1ea'; c.font = 'bold 26px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('La voie verte', W / 2, 23);
  const y = x => 150 + 16 * Math.sin(x / 60); c.strokeStyle = '#8fb6cc'; c.lineWidth = 52; c.beginPath(); for (let x = 0; x <= W; x += 8) (x ? c.lineTo(x, y(x)) : c.moveTo(x, y(x))); c.stroke();
  c.strokeStyle = '#2f6b4a'; c.lineWidth = 5; for (const d of [-38, 38]) { c.beginPath(); for (let x = 10; x <= W - 10; x += 8) (x > 10 ? c.lineTo(x, y(x) + d) : c.moveTo(x, y(x) + d)); c.stroke(); } c.strokeStyle = '#5c736e'; c.lineWidth = 7; c.beginPath(); c.moveTo(W * 0.56, y(W * 0.56) - 40); c.lineTo(W * 0.56, y(W * 0.56) + 40); c.stroke();
  c.fillStyle = '#3a2a1e'; c.font = '18px Arial, sans-serif'; c.fillText('La ville', W * 0.5, 84); c.fillText('Les Troglodytes', W * 0.5, 216); c.fillText('La Loire', W * 0.22, y(W * 0.22) + 2); velo(c, W * 0.86, 88, 0.7, '#2f6b4a');
};

/* ---------------------------------------------------------------- la construction */
export function construireRiveSud(K, loire) {
  const { scene, atlas, plan, planter, col, plusTard } = K; void scene;
  const lieux = { maisons: [], garees: [], flaques: [], mobilier: [], fenetres: [], reperes: [], entrees: [], biais: [], pont: { ...PONT }, voies: [] }, reseau = [];
  const O = outilsQuartier(K, { rang: 18, graine: 271228, sols: SOLS_L, lieux, vie: {} });
  const { rr, zone, ouvrir, repere, mailler, boite, sansHerbe, ruban, sole, poserLogis, boiteAuxLettres, corbeille, panneau, reverbere, COUL_BOITES, pioche } = O;
  const noms = ['Les Troglodytes, à l\'ouest', 'Les Troglodytes, le pont', 'Les Troglodytes, à l\'est', 'Le chemin des Caves', 'Le pont des Mariniers', 'La voie verte, à l\'ouest', 'La voie verte, à l\'est'], Z7 = noms.map(zone);
  const Y = LEVEE.h, bois = (g, c) => teinter(g, c, T.bois), feuil = (g, c) => teinter(g, c, T.feuillage), hautes = []; // (hautes : les boîtes du pont, qui ne comptent que pour qui est dessus)
  let H = null; const zoneS = x => (x < -62 ? 0 : x < 84 ? 1 : 2), en = i => (H = ouvrir(Z7[i], i)), enS = x => en(zoneS(x));
  const zS = (x, v) => zLevee(x) + v, V = 121.4; // (V : l'axe de la route du quai)

  pont(); quai(); chemin(); voieVerte();
  rochers(); coteau();
  const groupes = mailler(Z7);
  plusTard.push(() => { for (const [x0, z0, x1, z1, sur, sous] of hautes) { const b = col.boite(x0, z0, x1, z1); if (sur !== null) b.sur = sur; if (sous !== null) b.sous = sous; } });
  // tout rejoint la Loire
  for (const k of ['maisons', 'garees', 'flaques', 'fenetres', 'reperes', 'biais']) loire.lieux[k].push(...lieux[k]);
  loire.lieux.mobilierSud = lieux.mobilier; loire.lieux.sud = { ...lieux, front: x => zS(x, frontS(x)) }; loire.reseau.push(...reseau); loire.groupes.push(...groupes);
  return { lieux, groupes };

  /* ================================================================ le pont : deux poutres en treillis sur des piles de pierre */
  function pont() {
    en(4); const { x: xp, z0, z1, demi, bord, y } = PONT, at = new Atelier(), ad = new Atelier(), za = zS(xp, 0), LG = z1 - z0, zp = z0 + 3.4, zq = z1 - 3.4, LP = zq - zp, zm = (zp + zq) / 2, /* (les poutres, d'une culée à l'autre : aux deux bouts, toute la largeur pour tourner) */ xt = demi + 0.32, bas = y - 0.85, haut = y + 1.72;
    // le tablier : l'enrobé, ses rives claires, les planches des trottoirs ; dessous, les entretoises et les longerons
    for (const [a, b] of [[z0, zp], [zq, z1]]) H.S.push(teinter(B(2 * bord, 0.1, b - a, CLAIR, xp, y - 0.045, (a + b) / 2), CLAIR, T.enrobe));
    H.S.push(teinter(B(2 * demi - 0.5, 0.1, LG, CLAIR, xp, y - 0.05, (z0 + z1) / 2), CLAIR, T.enrobe)); for (const s of [-1, 1]) H.S.push(teinter(B(0.25, 0.14, LP, PIERRE, xp + s * (demi - 0.125), y - 0.03, zm), PIERRE, T.pierre));
    for (const s of [-1, 1]) { const xa = demi + 0.62, l = bord - xa; H.G.push(bois(B(l, 0.09, LP, '#9a8767', xp + s * (xa + l / 2), y - 0.045, zm), '#9a8767')); for (let z = zp + 0.6; z < zq; z += 0.62) H.D.push(B(l, 0.005, 0.02, '#4f3a28', xp + s * (xa + l / 2), y + 0.002, z)); }
    for (let z = z0 + 1.6, k = 0; z < z1 - 1; z += 3.2, k++) { H.G.push(teinter(B(2 * bord, 0.32, 0.16, ACIER2, xp, y - 0.32, z), ACIER2, T.lisse)); }
    for (const u of [-1.7, 0, 1.7]) H.G.push(teinter(B(0.16, 0.26, LG, ACIER2, xp + u, y - 0.24, (z0 + z1) / 2), ACIER2, T.lisse));
    sole(xp - bord, za + LEVEE.demi - 0.65, xp + bord, z0 + 0.1, CLAIR, Y + 0.03, T.enrobe, 'asphalte'); // (de la route de la levée au tablier)
    H.LO.push(B(2 * bord, 0.5, LG, ACIER2, xp, y - 0.3, (z0 + z1) / 2));
    // les poutres : la membrure du haut, celle du bas, les montants, le treillis serré (chaque barre : deux faces), ses goussets
    const barre = (x, za_, ya, zb, yb, e, n) => { const l = Math.hypot(zb - za_, yb - ya), oz = -(yb - ya) / l * e, oy = (zb - za_) / l * e; for (const f of [-1, 1]) at.quad([x + f * n, ya + oy, za_ + oz], [x + f * n, yb + oy, zb + oz], [x + f * n, yb - oy, zb - oz], [x + f * n, ya - oy, za_ - oz], ACIER, T.lisse, [f, 0, 0]); };
    const NP = Math.round(LP / 1.55), pas = LP / NP;
    for (const s of [-1, 1]) {
      const x = xp + s * xt;
      for (const [yy, h, l] of [[haut, 0.16, 0.42], [bas, 0.18, 0.42]]) H.G.push(teinter(B(l, 0.05, LP, ACIER, x, yy + (yy === haut ? h / 2 : -h / 2), zm), ACIER, T.lisse), teinter(B(0.12, h + 0.12, LP, ACIER, x, yy, zm), ACIER, T.lisse));
      for (let k = -1; k < NP; k++) { const a = Math.max(0, k), b = Math.min(NP, k + 2), t = v => (v - k) / 2, yy = v => bas + (haut - bas) * v; barre(x, zp + a * pas, yy(t(a)), zp + b * pas, yy(t(b)), 0.07, 0.05); barre(x, zp + a * pas, yy(1 - t(a)), zp + b * pas, yy(1 - t(b)), 0.07, 0.075); }
      for (let k = 0; k <= NP; k += 4) { H.G.push(teinter(B(0.26, haut - bas + 0.1, 0.14, ACIER2, x, (haut + bas) / 2, zp + k * pas), ACIER2, T.lisse)); for (const f of [-1, 1]) for (const yy of [haut - 0.12, bas + 0.12]) ad.quad([x + f * 0.14, yy - 0.16, zp + k * pas - 0.3], [x + f * 0.14, yy + 0.16, zp + k * pas - 0.3], [x + f * 0.14, yy + 0.16, zp + k * pas + 0.3], [x + f * 0.14, yy - 0.16, zp + k * pas + 0.3], ACIER2, T.lisse, [f, 0, 0]); }
      // les rivets de la membrure du haut, le long de la chaussée et du trottoir
      for (let k = 0; k < NP * 3; k++) for (const f of [-1, 1]) H.D.push(B(0.02, 0.035, 0.035, '#82988f', x + f * 0.068, haut, zp + (k + 0.5) * pas / 3));
      // le garde-corps du trottoir, au bord : des croisillons fins sous une main courante
      const xg = xp + s * (bord - 0.08); H.G.push(teinter(B(0.08, 0.07, LG, ACIER2, xg, y + 1.02, (z0 + z1) / 2), ACIER2, T.lisse), teinter(B(0.05, 0.05, LG, ACIER2, xg, y + 0.1, (z0 + z1) / 2), ACIER2, T.lisse));
      const n = Math.round(LG / 1.1); for (let k = 0; k <= n; k++) H.G.push(teinter(B(0.045, 1.0, 0.045, ACIER2, xg, y + 0.52, z0 + LG * k / n), ACIER2, T.lisse)); for (let k = 0; k < n; k++) for (const d of [0, 1]) { const zA = z0 + LG * k / n, zB = z0 + LG * (k + 1) / n; barreD(xg, d ? zB : zA, y + 0.12, d ? zA : zB, y + 1.0); }
      H.LO.push(B(0.12, haut - bas, LP, ACIER, x, (haut + bas) / 2, zm));
      hautes.push([x - 0.24, zp, x + 0.24, zq, PONT.dessous, null], [xg - 0.12, z0 - 0.4, xg + 0.12, z1 + 0.4, PONT.dessous, null]);
    }
    function barreD(x, za_, ya, zb, yb) { for (const f of [-1, 1]) ad.quad([x + f * 0.012, ya, za_ - 0.02], [x + f * 0.012, yb, zb - 0.02], [x + f * 0.012, yb, zb + 0.02], [x + f * 0.012, ya, za_ + 0.02], ACIER2, T.lisse, [f, 0, 0]); }
    // les piles : un corps de pierre de taille, ses avant-becs ronds, son socle, son chapeau ; le sable remonte à leur pied
    lieux.pont.piles = [];
    for (const v of [32.5, 51.5, 70.5, 89.5]) {
      const z = za + v, yb = -3.3, yh = bas - 0.32, h = yh - yb, w = 3.7;
      for (const [r, y0, y1, c] of [[1.32, yb, -0.35, '#b9ad92'], [1.02, -0.35, yh - 0.42, TUF], [1.24, yh - 0.42, yh, APPUI]]) { H.G.push(teinter(B(2 * w, y1 - y0, 2 * r, c, xp, (y0 + y1) / 2, z), c, T.pierre)); for (const s of [-1, 1]) H.G.push(teinter(C(r, r, y1 - y0, 14, c, xp + s * w, (y0 + y1) / 2, z), c, T.pierre)); }
      for (const s of [-1, 1]) { H.G.push(teinter(C(0.25, 1.24, 0.5, 14, PIERRE, xp + s * w, yh + 0.2, z), PIERRE, T.pierre), teinter(B(0.7, 0.3, 0.8, ACIER2, xp + s * xt, yh + 0.12, z), ACIER2, T.lisse)); }
      H.LO.push(B(2 * w + 2, h, 2.1, TUF, xp, yb + h / 2, z)); lieux.pont.piles.push([xp, z]); hautes.push([xp - w - 1.3, z - 1.35, xp + w + 1.3, z + 1.35, null, PONT.dessous]);
    }
    // les culées : le massif du nord, jusque sur le franc-bord ; celui du sud, dans le perré du quai
    { const a = z0 - 0.05, b = za + PONT.culee; H.G.push(teinter(B(2 * bord + 0.5, 5.2, b - a, TUF, xp, bas - 0.3 - 2.6, (a + b) / 2), TUF, T.pierre), B(2 * bord + 0.8, 0.28, b - a + 0.15, APPUI, xp, bas - 0.2, (a + b) / 2)); hautes.push([xp - bord - 0.3, a + 0.6, xp + bord + 0.3, b, null, PONT.dessous + 1.6]); H.LO.push(B(2 * bord + 0.5, 5.2, b - a, TUF, xp, bas - 2.9, (a + b) / 2)); }
    H.G.push(teinter(B(2 * bord + 0.5, 6.4, 6.6, TUF, xp, bas - 3.4, z1 - 3.2), TUF, T.pierre), B(2 * bord + 0.8, 0.28, 6.7, APPUI, xp, bas - 0.2, z1 - 3.2));
    // (dessous, l'eau aux genoux arrête, des deux côtés)
    hautes.push([xp - bord - 1.6, za + 26.4, xp + bord + 1.6, za + 27.4, null, PONT.dessous], [xp - bord - 1.6, za + SUD.gue - 1, xp + bord + 1.6, za + SUD.gue, null, PONT.dessous]);
    // les quatre piliers des entrées, leur lanterne, la plaque ; les réverbères du trottoir
    for (const [z, e] of [[zp - 0.4, -1], [zq + 0.4, 1]]) for (const s of [-1, 1]) {
      const x = xp + s * (xt + 0.12); H.G.push(teinter(B(0.95, 2.7, 0.95, TUF, x, Y + 1.35, z), TUF, T.pierre), B(1.15, 0.35, 1.15, '#b9a98b', x, Y + 0.17, z), B(1.16, 0.2, 1.16, APPUI, x, Y + 2.75, z), B(0.08, 0.5, 0.08, FER, x, Y + 3.05, z), teinter(B(0.36, 0.46, 0.36, '#ffe1a0', x, Y + 3.5, z), '#ffe1a0', T.lampe), B(0.48, 0.08, 0.48, FER, x, Y + 3.77, z), S(0.07, FER, x, Y + 3.86, z));
      hautes.push([x - 0.5, z - 0.5, x + 0.5, z + 0.5, PONT.dessous, null]); lieux.flaques.push([x, z + e * 1.4, 4.4, []]); H.LO.push(B(0.95, 2.9, 0.95, TUF, x, Y + 1.45, z));
      if (s === -e) atlas.poser(320, 96, (c, W, HH) => { c.fillStyle = '#ebe0c6'; c.fillRect(0, 0, W, HH); c.fillStyle = '#4a4234'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '600 34px Georgia, serif'; c.fillText('PONT', W / 2, HH * 0.3); c.fillText('DES MARINIERS', W / 2, HH * 0.7); }, 0.86, 0.26, x, Y + 2.1, z + e * 0.49, e > 0 ? 0 : PI);
    }
    for (const v of [22.5, 42, 61, 80, 99]) { const s = v % 2 ? 1 : -1; reverbere(xp + s * (bord - 0.32), za + v, -s, 0, y); }
    H.G.push(...at.geos()); H.D.push(...ad.geos());
    // la carte, le réseau, le repère
    plan.push({ t: 'l', pts: [[xp, za + 2], [xp, zS(xp, V - 2)]], c: '#77848a', w: 6.4 });
    const P = [[xp, +za.toFixed(2)]]; for (let v = 12; v < 110; v += 14) P.push([xp, +(za + v).toFixed(2)]); P.push([xp, +zS(xp, V).toFixed(2)]);
    reseau.push(P); lieux.pont.ligne = P;
    // (les biais des deux carrefours : au large des garde-corps, qui commencent au bord de la route)
    for (const s of [-1, 1]) for (const [v0, e] of [[0, 1], [V, -1]]) { const pt = (dx, v) => [+(xp + s * dx).toFixed(2), +(v0 ? zS(xp + s * dx, v0 + e * v) : zLevee(xp + s * dx) + v).toFixed(2)], [x2, z2] = pt(9, 0); reseau.push([[x2, z2], pt(3, 1.1), pt(0.7, 5.6), pt(0, 12)]); if (v0) lieux.biais.push([x2, z2]); }
    repere('pont-mariniers', NOMS_S.pont, 'lieu', xp, za + 57);
  }

  /* ================================================================ le quai : la route, le parapet, la voie verte, les cours */
  function quai() {
    const X0 = SUD.x0 + 14, X1 = SUD.x1 - 12, ligne = (v, d, a, b, pas = 6) => { const L = []; for (let x = a; x < b - 1; x += pas) L.push([x, zS(x, v), d]); L.push([b, zS(b, v), d]); return L; };
    const bandes = [[X0, -62], [-62, 84], [84, X1]];
    for (const [i, [a, b]] of bandes.entries()) {
      en(i); ruban(ligne(V + 6.3, 3.95, a, b), GRAV, T.gravier, Y + 0.02, 'gravier'); ruban(ligne(V, 2.5, a, b), CLAIR, T.enrobe, Y + 0.04, 'asphalte'); ruban(ligne(116.2, 1.25, a - (i ? 0 : 8), b + (i === 2 ? 8 : 0)), STAB, T.enduit, Y + 0.035, 'gravier');
      for (const v of [V - 2.65, V + 2.65]) { const at = new Atelier(), L = ligne(v, 0.15, a, b); for (let k = 0; k < L.length - 1; k++) at.quad([L[k][0], Y + 0.055, L[k][1] - 0.15], [L[k + 1][0], Y + 0.055, L[k + 1][1] - 0.15], [L[k + 1][0], Y + 0.055, L[k + 1][1] + 0.15], [L[k][0], Y + 0.055, L[k][1] + 0.15], PIERRE, T.petitsPaves, [0, 1, 0]); H.S.push(...at.geos()); }
    }
    // la croisée du pont ; les places de tourner aux deux bouts
    en(1); sole(PONT.x - PONT.bord, PONT.z1 - 0.1, PONT.x + PONT.bord, zS(PONT.x, V), CLAIR, Y + 0.045, T.enrobe, 'asphalte');
    // le parapet, au-dessus du perré : ouvert au pont et aux deux escaliers ; on l'enjambe
    const trous = [[PONT.x - PONT.bord - 0.25, PONT.x + PONT.bord + 0.25], [-31.3, -28.7], [108.7, 111.3]];
    for (let x = X0 - 6; x < X1 + 5.9; x += 4) { let l = [[x, x + 4]]; for (const [t0, t1] of trous) l = l.flatMap(([u, v]) => (t1 <= u || t0 >= v ? [[u, v]] : [[u, t0], [t1, v]].filter(([p, q]) => q - p > 0.15))); for (const [a, b] of l) { enS((a + b) / 2); const m = (a + b) / 2, z = zS(m, bordS(m) + 0.32), r = -Math.atan(7 / 150 * Math.cos(m / 150)); H.G.push(teinter(B(b - a + 0.03, 0.7, 0.34, MOELLONS[0], m, Y + 0.3, z, r), MOELLONS[0], T.moellon), B(b - a + 0.03, 0.1, 0.46, APPUI, m, Y + 0.69, z, r)); boite(a, z - 0.24, b, z + 0.24, false, 0.74); } }
    // les escaliers jusqu'à l'eau
    for (const xe of [-30, 110]) { enS(xe); const n = 17, va = bordS(xe), vb = SUD.eau - 0.6, pas = (va - vb) / n; for (let k = 0; k < n; k++) { const y = Y - (k + 0.5) * (Y + 1.3) / n; H.G.push(B(2.4, 0.6, pas + 0.06, PIERRE, xe, y - 0.16, zS(xe, va - (k + 0.5) * pas))); } }
    // les platanes, les réverbères, les bancs face au fleuve, les corbeilles
    const loin = (x, m) => Math.abs(x - PONT.x) > m;
    for (let x = X0 + 8, k = 0; x < X1; x += 13, k++) { enS(x); if (!loin(x, 11)) continue; const z = zS(x, 118.12); if (k % 2) { planter('platane', x, Y, z - 0.05, 8 + rr() * 1.6, { R: 2.7 }); boite(x - 0.3, z - 0.35, x + 0.3, z + 0.25); plan.push({ t: 'a', x, z, r: 2.2 }); H.S.push(teinter(B(1.1, 0.03, 0.8, '#7a5c3f', x, Y + 0.03, z), '#7a5c3f', T.terre)); } else reverbere(x, z - 0.1, 0, 1, Y); }
    for (const [i, x] of [-150.5, -85.5, -33.5, 18.5, 70.5, 109.5, 161.5].entries()) { enS(x); const z = zS(x, 117.85); H.G.push(bois(B(1.8, 0.07, 0.44, BOIS_CLAIR, x, Y + 0.47, z), BOIS_CLAIR), B(0.16, 0.44, 0.4, CLAIR, x - 0.66, Y + 0.23, z), B(0.16, 0.44, 0.4, CLAIR, x + 0.66, Y + 0.23, z)); boite(x - 0.9, z - 0.24, x + 0.9, z + 0.24, false, 0.5); if (i % 2) corbeille(x + 1.5, z, Y); }
    // le réseau, la carte, les repères ; des voitures garées dans les cours
    const P = []; for (let x = X0 + 6; x <= X1 - 5; x += 12.5) if (loin(x, 10.5)) P.push([+x.toFixed(2), +zS(x, V).toFixed(2)]); for (const x of [PONT.x - 9, PONT.x, PONT.x + 9]) P.push([+x.toFixed(2), +zS(x, V).toFixed(2)]); P.sort((a, b) => a[0] - b[0]); reseau.push({ cout: 1.1, points: P }); lieux.ligne = P;
    plan.push({ t: 'l', pts: ligne(V, 0, X0, X1, 12).map(q => [q[0], q[1]]), c: '#8f8a80', w: 5 }, { t: 'l', pts: ligne(116.2, 0, X0 - 8, X1 + 8, 12).map(q => [q[0], q[1]]), c: '#d9c08a', w: 2.2 });
    lieux.garees.push([-143, zS(-143, 126.2), PI / 2, '#8a3a32', Y + 0.02], [-63, zS(-63, 126.2), -PI / 2, '#e9e6de', Y + 0.02], [62.5, zS(62.5, 126.2), PI / 2, '#3b5d7a', Y + 0.02], [129, zS(129, 126.2), -PI / 2, '#6c8f4e', Y + 0.02]);
    repere('quai-troglodytes', NOMS_S.quai, 'rue', 100, zS(100, V)); repere('troglodytes', NOMS_S.rive, 'quartier', -60, zS(-60, V));
    for (const [x, s] of [[PONT.x - 8.6, -1], [PONT.x + 8.6, 1]]) { en(1); const z = zS(x, 124.7); atlas.poser(256, 96, PLAQUE('QUAI DES', 'TROGLODYTES'), 0.9, 0.32, x, Y + 2.5, z - 0.03, PI); panneau(x, z, [atlas.dernier], B(0.06, 2.7, 0.06, '#8d9196', x, Y + 1.35, z), B(0.92, 0.34, 0.03, '#8d9196', x, Y + 2.5, z)); void s; }
  }

  /* ================================================================ ce qui est creusé dans la falaise
     L : [x, genre, options]. genre : un modèle de caves.js ('vigneron', 'fronton', 'remise', 'muree') ; 'troglo' : la façade
     d'une maison creusée ; 'bati' : une maison contre la roche. */
  function creuser(L, { cap, zN, y, s, zoneDe, nom }) {
    const calme = [], trous = [], VOL = ['#6f8f9a', '#4f6f5f', '#8e3a3a', '#5d7d8f', '#8a8f9a', '#7a8f6a'], PORTES = [BOIS2, '#2f4a6b', '#5b2a2a', '#3f5d50']; let boitesL = 0;
    L.forEach(([x, genre, o = {}], i) => {
      en(zoneDe(x)); const z = zN(x), id = nom + '-' + (i + 1);
      if (genre === 'troglo' || genre === 'bati') {
        const w = o.w || 8, deux = !!o.deux, bati = genre === 'bati', h = deux ? 5.75 : 3.35, d = bati ? 6.2 : 1.1, n = Math.max(2, Math.round(w / 2.7)), us = Array.from({ length: n }, (_, k) => -w / 2 + (k + 0.5) * w / n), kp = i % n;
        const ouv = us.map((u, k) => ({ f: 'S', u, y: 1.72, t: k === kp ? 'p' : 'f' })); if (deux) for (const u of us) ouv.push({ f: 'S', u, y: 4.4, t: 'f' });
        if (bati) { ouv.push({ f: 'E', u: 0.8, y: 1.72, t: 'f' }); if (deux) ouv.push({ f: 'O', u: 0.8, y: 4.4, t: 'f' }); }
        // la façade d'une maison creusée : pas de toit, un couronnement de pierre ; un pignon, un petit appentis d'ardoise, ou rien
        const tete = o.tete ?? i % 3, toitG = bati ? undefined : (W, D, _h, ard, hh) => {
          const at = new Atelier(), q = [B(W + 0.3, 0.2, D + 0.28, APPUI, 0, hh + 0.06, 0), B(W + 0.12, 0.14, D + 0.12, PIERRE, 0, hh - 0.1, 0)];
          if (tete === 1) { for (const [z0, y0, z1, y1] of [[D / 2 + 0.75, hh - 0.05, -D / 2 - 0.2, hh + 1.05]]) { const e = W / 2 + 0.25; at.quad([-e, y0 + 0.14, z0], [e, y0 + 0.14, z0], [e, y1 + 0.14, z1], [-e, y1 + 0.14, z1], ard, T.ardoise, [0, 1, 0]); at.quad([-e, y0, z0], [e, y0, z0], [e, y1, z1], [-e, y1, z1], BOIS, T.bois, [0, -1, 0]); at.quad([-e, y0, z0], [e, y0, z0], [e, y0 + 0.14, z0], [-e, y0 + 0.14, z0], BOIS, T.bois, [0, 0, 1]); for (const k of [-1, 1]) { at.quad([k * e, y0, z0], [k * e, y1, z1], [k * e, y1 + 0.14, z1], [k * e, y0 + 0.14, z0], BOIS, T.bois, [k, 0, 0]); at.tri([k * W / 2, hh, D / 2], [k * W / 2, y1, z1], [k * W / 2, hh, z1], TUF, T.pierre, [k, 0, 0]); } } for (let u = -W / 2 + 0.3; u < W / 2; u += 1.2) q.push(bois(B(0.1, 0.1, 0.8, BOIS, u, hh - 0.08, D / 2 + 0.35), BOIS)); }
          if (tete === 2) { const l = 1.5, y0 = hh + 0.16, zz = D / 2 - 0.02; at.quad([-l, y0, zz], [l, y0, zz], [l, y0 + 1.35, zz], [-l, y0 + 1.35, zz], TUF, T.pierre, [0, 0, 1]); at.tri([-l - 0.15, y0 + 1.35, zz + 0.04], [l + 0.15, y0 + 1.35, zz + 0.04], [0, y0 + 2.35, zz + 0.04], TUF, T.pierre, [0, 0, 1]); q.push(B(2 * l, 1.35, 0.8, TUF, 0, y0 + 0.67, zz - 0.42), B(0.95, 1.05, 0.06, TAILLE, 0, y0 + 0.75, zz), B(0.68, 0.8, 0.08, MURS.VITRE, 0, y0 + 0.75, zz + 0.01), B(2 * l + 0.4, 0.12, 0.3, APPUI, 0, y0 + 1.36, zz)); for (const k of [-1, 1]) { at.quad([k * (l + 0.2), y0 + 1.32, zz + 0.14], [0, y0 + 2.4, zz + 0.14], [0, y0 + 2.56, zz + 0.14], [k * (l + 0.2), y0 + 1.48, zz + 0.14], APPUI, T.pierre, [0, 0, 1]); at.quad([k * (l + 0.2), y0 + 1.48, zz + 0.14], [0, y0 + 2.56, zz + 0.14], [0, y0 + 2.56, zz - 0.8], [k * (l + 0.2), y0 + 1.48, zz - 0.8], ard, T.ardoise, [k, 1, 0]); } }
          q.push(...at.geos()); return q;
        };
        const zc = z + s * (bati ? d / 2 - 1.8 : 0), mur = o.mur || [TUF, CHAUX, TUF][i % 3];
        const q = poserLogis({ w, d, h, ht: 3.0 + rr() * 0.5, mur, st: 'a', chaines: mur !== TUF, fond: 0.5, toit: ARD[i % 3], toitG, volets: VOL[i % VOL.length], porteC: PORTES[i % 4], chem: bati ? [[(i % 2 ? 1 : -1) * (w / 2 - 0.5), 0]] : [], luc: bati && !deux ? [-w / 4, w / 4] : undefined, couronne: i % 2 === 0, ouv, clos: 0.15, allume: 0.14 }, x, zc, cap, y(x), id);
        if (bati) { const hh = h - 0.12; H.G.push(teinter(B(w + 0.7, hh + 0.4, 2.1, TUF, x, y(x) + hh / 2 - 0.2, z), TUF, T.pierre), B(w + 0.84, 0.12, 2.2, APPUI, x, y(x) + hh + 0.02, z)); } // (le mur de pierre où elle entre dans la roche)
        calme.push([x, w / 2 + (bati ? 0.5 : 0)]);
        // sa cheminée, qui sort de l'herbe au-dessus ; devant : un banc, des pots, une treille, sa boîte aux lettres
        const F = (u, v) => [x + s * u, zc + s * (d / 2 + v)];
        if (!bati) { const t = s < 0 ? falaiseS(x) : falaiseE(x), zc2 = z - s * 2.1, k = (i % 2 ? 1 : -1) * w * 0.22; H.G.push(B(0.8, 2.6, 0.66, TUF, x + k, t + 0.8, zc2), B(0.96, 0.12, 0.82, APPUI, x + k, t + 2.1, zc2)); for (const e of [-0.17, 0.17]) H.G.push(B(0.17, 0.32, 0.17, '#9a5a3e', x + k + e, t + 2.32, zc2)); H.LO.push(B(0.8, 2.6, 0.66, TUF, x + k, t + 0.8, zc2)); }
        const Yy = (px, pz) => (s < 0 ? Y + 0.02 : terrain(px, pz));
        { const [bx, bz] = F(us[(kp + 1) % n], 0.45), yy = Yy(bx, bz); H.G.push(B(1.5, 0.1, 0.4, PIERRE, bx, yy + 0.47, bz), B(0.2, 0.46, 0.32, PIERRE, bx - 0.5, yy + 0.22, bz), B(0.2, 0.46, 0.32, PIERRE, bx + 0.5, yy + 0.22, bz)); boite(bx - 0.75, bz - 0.22, bx + 0.75, bz + 0.22, false, 0.52); }
        for (const e of [-0.95, 0.95]) { const [px, pz] = F(us[kp] + e, 0.42), yy = Yy(px, pz); H.G.push(C(0.2, 0.15, 0.34, 8, '#9a5a3e', px, yy + 0.17, pz), feuil(S(0.25, '#4d6a34', px, yy + 0.5, pz), '#4d6a34')); }
        if (i % 4 === 1 && !bati) { const l = w - 1, y0 = y(x); for (const e of [-l / 2, 0, l / 2]) { const [px, pz] = F(e, 2.3); H.G.push(bois(B(0.11, 2.5, 0.11, BOIS, px, y0 + 1.25, pz), BOIS)); boite(px - 0.1, pz - 0.1, px + 0.1, pz + 0.1); const [qx, qz] = F(e, 1.15); H.G.push(bois(B(0.08, 0.1, 2.4, BOIS, qx, y0 + 2.52, qz), BOIS)); } for (const v of [0.5, 1.4, 2.3]) { const [px, pz] = F(0, v); H.G.push(bois(B(l + 0.4, 0.07, 0.07, BOIS, px, y0 + 2.6, pz), BOIS)); } for (let k = 0; k < 9; k++) { const [px, pz] = F((rr() - 0.5) * l, 0.4 + rr() * 2); H.D.push(teinter(C(0.02, 0.03, 1.6, 4, '#7a6146', px, y0 + 2.68, pz, 'x', rr() * 2), '#7a6146', T.bois)); } }
        if (s < 0 && boitesL < 6 && !o.sansBoite) { const [bx, bz] = F(-w / 2 - 0.2, 1.3); const it = boiteAuxLettres(bx, bz, cap, pioche(COUL_BOITES), Y + 0.02); it.rang = 16; boitesL++; }
        lieux.entrees.push({ id, modele: genre, x, z: zc + s * d / 2, y: y(x), cap, large: w, devant: { x: x + s * us[kp], z: zc + s * (d / 2 + 1.4) }, maison: q });
      } else {
        const P = { x, z: z + s * 0.12, y: y(x) + 0.04, cap, modele: genre, roche: false, devant: 0, graine: 40 + i * 7, ...o }, e = batirEntree(P, (px, pz) => (s < 0 ? Y + 0.02 : terrain(px, pz)));
        const a = { vigneron: 2.25, fronton: 2.0, remise: 2.2, muree: 1.75 }[genre], b = { vigneron: 3.95, fronton: 3.3, remise: 3.75, muree: 3.3 }[genre];
        H.G.push(...e.G); H.D.push(...e.D); H.S.push(...e.S); H.LO.push(B(2 * a, b, 0.7, TUF, x, y(x) + b / 2, z)); plusTard.push(() => poserBoites(col, e.boites)); calme.push([x, a + 0.15]); trous.push([x, a - 0.12, b - 0.1]);
        for (const [fx, fz, r] of e.lampes) lieux.flaques.push([fx, fz, r, []]);
        lieux.entrees.push({ id, modele: genre, x, z: P.z, y: P.y, cap, large: 2 * a, devant: { x, z: P.z + s * 2.2 }, boites: e.boites });
      }
    });
    return { calme, trous };
  }
  // les jours, les pigeonniers et les portes hautes, taillés dans la roche entre les façades
  function tailles(L, { s, zN, y, F, zoneDe }) {
    for (const [x, genre, h] of L) {
      en(zoneDe(x)); const y0 = y(x) + h, H0 = (s < 0 ? falaiseS(x) - 0.5 : falaiseE(x)) - y(x), z = zN(x) + s * (F.saillie(x, h / H0) - 0.05), P = (u, v, l, hh, c, e = 0.3) => H.G.push(B(l, hh, e, c, x + u, y0 + v, z));
      if (genre === 'jour') { P(0, 0, 1.15, 1.35, TAILLE, 0.42); P(0, 0, 0.8, 1.0, NOIR, 0.46); P(0, -0.74, 1.35, 0.14, APPUI, 0.6); H.D.push(B(0.05, 1.0, 0.5, BOIS2, x, y0, z), B(0.8, 0.05, 0.5, BOIS2, x, y0 + 0.1, z)); }
      else if (genre === 'pigeons') { P(0, 0, 2.5, 1.9, PIERRE, 0.36); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) P(-1.0 + i * 0.4, -0.66 + j * 0.44, 0.2, 0.24, NOIR, 0.4); P(0, -1.02, 2.7, 0.12, APPUI, 0.6); }
      else { P(0, 0, 1.3, 2.2, TAILLE, 0.42); P(0, -0.05, 0.95, 1.95, '#4f6f5f', 0.46); H.G.push(bois(B(2.4, 0.1, 1.1, BOIS, x, y0 - 1.12, z + s * 0.6), BOIS)); for (const e of [-1.15, 0, 1.15]) H.G.push(B(0.05, 0.95, 0.05, FER, x + e, y0 - 0.6, z + s * 1.12)); H.G.push(B(2.4, 0.05, 0.05, FER, x, y0 - 0.12, z + s * 1.12)); for (const e of [-0.9, 0.9]) H.G.push(bois(B(0.12, 0.7, 0.12, BOIS, x + e, y0 - 1.45, z + s * 0.35), BOIS)); } // (la porte haute et son balcon)
    }
  }
  function rochers() {
    const zN = x => zS(x, frontS(x)), y = () => Y + 0.02, zoneDe = zoneS;
    const L = [[-187, 'muree'], [-176, 'troglo', { w: 7.6 }], [-164.5, 'vigneron'], [-152, 'troglo', { w: 9.6, deux: true, tete: 2 }], [-137.5, 'bati', { w: 9 }], [-125, 'vigneron'], [-113, 'troglo', { w: 8, tete: 1 }], [-101, 'remise', { outils: true }], [-88, 'troglo', { w: 10.4, deux: true, tete: 0 }], [-73, 'bati', { w: 8.4, deux: true }], [-61, 'fronton'], [-49.5, 'troglo', { w: 8.4, tete: 1 }], [-37.5, 'vigneron'], [-25.5, 'troglo', { w: 9, deux: true, tete: 2, mur: CHAUX }], [-10.5, 'bati', { w: 10 }], [3, 'remise'], [15, 'troglo', { w: 8.2, tete: 1 }], [27, 'fronton'],
      [PONT.x, 'troglo', { w: 11.4, deux: true, tete: 2, mur: TUF, sansBoite: true }], [59, 'vigneron'], [71, 'bati', { w: 9.4, deux: true }], [84.5, 'troglo', { w: 7.8, tete: 0 }], [96, 'remise'], [109.5, 'troglo', { w: 9.4, deux: true, tete: 1 }], [122, 'vigneron'], [135, 'bati', { w: 8.6 }], [147.5, 'fronton'], [159.5, 'troglo', { w: 8.6, tete: 2, mur: CHAUX }], [172, 'vigneron'], [184, 'troglo', { w: 7.4, tete: 0 }], [196, 'muree']];
    const { calme, trous } = creuser(L, { cap: PI, zN, y, s: -1, zoneDe, nom: 'troglo' });
    // la roche, d'un bout à l'autre, par tronçons de zone
    const F = falaise({ x0: -440, x1: 440, large: x => (x < SUD.x0 - 40 || x > SUD.x1 + 40 ? 3.2 : 1), franc: x => 0.45 + 0.55 * quaiS(x), z: zN, s: -1, bas: x => ySud(x) - 0.35, haut: x => falaiseS(x) - 0.55, fond: x => piedS(x) - frontS(x), yf: falaiseS, graine: 3, calme, trous, pied: 0.35 });
    lieux.roche = F; repartir(F.G);
    tailles([[-181.5, 'jour', 6.4], [-170, 'pigeons', 7.6], [-158.4, 'jour', 7.4], [-144.6, 'porte', 7.2], [-119, 'pigeons', 7.2], [-107, 'jour', 6.8], [-94.6, 'jour', 7.6], [-80.6, 'pigeons', 8.4], [-67, 'jour', 8.2], [-55, 'porte', 6.6], [-43.5, 'jour', 6.6], [-31.6, 'pigeons', 7.4], [-18, 'jour', 7.4], [-3.4, 'jour', 6.4], [9, 'pigeons', 7.0], [21, 'jour', 6.4], [33.4, 'jour', 7.6], [53, 'porte', 6.8], [65, 'jour', 7.8], [78, 'jour', 7.2], [90, 'pigeons', 7.0], [103, 'jour', 7.0], [116, 'jour', 7.6], [128.5, 'pigeons', 7.4], [141.5, 'jour', 6.4], [153.5, 'jour', 7.0], [166, 'porte', 6.6], [178, 'jour', 6.2]], { s: -1, zN, y, F, zoneDe });
    // le bois du coteau, au-dessus, et sa lisière ; au-delà des bouts du quai, la falaise lisse du terrain se perd dans les broussailles
    const br = hasard(78), pose = (e, x, v, h, R) => { const z = zS(x, piedS(x) + v); planter(e, x, terrain(x, z) - 0.2, z, h, { R, loin: true }); };
    for (let x = -330, i = 0; x < 330; x += 17, i++) pose(['charme', 'erable', 'chene'][i % 3], x + br() * 8, 3.4 + br() * 5, 5 + br() * 3, 3.2);
    for (let i = 0; i < 70; i++) { const x = -330 + br() * 660, h = 11 + br() * 6, e = ['chene', 'charme', 'erable', 'peuplier'][i % 4]; pose(e, x, 7.5 + br() * br() * 42, e === 'peuplier' ? h * 1.1 : h * 0.8, e === 'peuplier' ? 1.9 : 3.8); }
  }
  // un gros morceau de roche, rangé dans la zone de chaque facette (l'Atelier fond tout ce qui a la même couleur)
  function repartir(G) {
    for (const g0 of G) {
      const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position, n = p.count, parts = new Map();
      for (let i = 0; i < n; i += 3) { const k = zoneS((p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3); if (!parts.has(k)) parts.set(k, []); parts.get(k).push(i, i + 1, i + 2); }
      for (const [k, ix] of parts) { const q = g.clone(); if (parts.size > 1) for (const nom of Object.keys(g.attributes)) { const a = g.attributes[nom], t = new a.array.constructor(ix.length * a.itemSize); ix.forEach((i, m) => { for (let c = 0; c < a.itemSize; c++) t[m * a.itemSize + c] = a.array[i * a.itemSize + c]; }); q.setAttribute(nom, new a.constructor(t, a.itemSize, a.normalized)); } Z7[k].G.push(q); Z7[k].LO.push(q.clone()); }
    }
  }

  /* ================================================================ côté ville : le chemin des Caves, au pied du coteau de l'est */
  function chemin() {
    en(3); const P = [[162.6, 144.6], [167, 149.5], [170.2, 158], [171.6, 180], [174, 194], [181, 201], [193, 203.4], [214, 203.4], [262, 203], [306, 203.4]], xr = LEVEE.rampes[2];
    const doux = []; for (let i = 0; i < P.length - 1; i++) { const [a, b, c, d] = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(P.length - 1, i + 2)]], n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 3)); for (let k = 0; k < n; k++) { const t = k / n; doux.push([0, 1].map(m => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t))); } } doux.push(P[P.length - 1]);
    ruban(doux.map(([x, z]) => [x, z, 1.9]), GRAV2, T.gravier, 0.05, 'gravier'); sole(299, 199, 313, 208, GRAV2, 0.045, T.gravier, 'gravier'); // (au bout, la place de tourner)
    reseau.push([[xr, 141], ...P.slice(1)]); lieux.biais.push([xr, 141]); lieux.chemin = P; plan.push({ t: 'l', pts: doux, c: '#c9b993', w: 3.8 });
    repere('chemin-caves', NOMS_S.chemin, 'rue', 262, 203);
    for (const x of [206, 240, 280]) reverbere(x, 206.2, 0, -1, 0);
    atlas.poser(256, 96, PLAQUE('CHEMIN', 'DES CAVES'), 0.9, 0.32, 167.8, 2.5, 146.6 - 0.03, PI); panneau(167.8, 146.6, [atlas.dernier], B(0.06, 2.7, 0.06, '#8d9196', 167.8, 1.35, 146.6), B(0.92, 0.34, 0.03, '#8d9196', 167.8, 2.5, 146.6));
  }
  function coteau() {
    const zN = () => LIT.zE + 2.7, y = () => 0.36, zoneDe = () => 3;
    const L = [[221.5, 'vigneron'], [233.5, 'troglo', { w: 8, tete: 1 }], [246, 'remise', { outils: true }], [258.5, 'troglo', { w: 9.4, tete: 2, mur: CHAUX }], [271, 'fronton'], [283.5, 'troglo', { w: 8, tete: 0 }], [295.5, 'vigneron'], [306.5, 'muree']];
    const { calme, trous } = creuser(L, { cap: 0, zN, y, s: 1, zoneDe, nom: 'coteau' }), k = x => Math.min(1, falaiseE(x) / 5);
    const F = falaise({ x0: 210, x1: 326, z: zN, s: 1, bas: x => Math.min(-0.1, falaiseE(x) - 1), haut: x => falaiseE(x) - 0.35, franc: x => k(x), fond: x => 2.7 * Math.max(0.15, k(x)), yf: falaiseE, graine: 8, calme, trous, pied: 0.2 });
    en(3); H.G.push(...F.G); H.LO.push(...F.G.map(g => g.clone())); lieux.rocheE = F;
    tailles([[227.5, 'jour', 5.9], [252, 'pigeons', 5.9], [264.8, 'jour', 5.6], [277.4, 'jour', 5.8], [289.8, 'pigeons', 5.8]], { s: 1, zN, y, F, zoneDe });
  }

  /* ================================================================ la voie verte : la levée au-delà des maisons, des deux côtés
     Sa surface : le terrain lui-même (loire.js, terrainLoire : du stabilisé entre deux filets de pierre). Ici, ce qui en fait une
     voie pour les vélos : l'entrée et ses bornes, les panneaux, les haltes (bancs, table, arceaux, station de gonflage), l'ombre. */
  function voieVerte() {
    const X0 = LEVEE.x0 - 5, X1 = LEVEE.x1 + 5;
    for (const [i, x0, s] of [[5, X0, -1], [6, X1, 1]]) {
      en(i); const en_ = (d, v) => [x0 + s * d, zS(x0 + s * d, v)];
      // l'entrée : trois bornes de bois (celle du milieu laisse passer un tracteur d'un côté... on roule où l'on veut), le panneau, le plan
      for (const v of [-2.5, 2.5]) { const [x, z] = en_(4, v); H.G.push(bois(B(0.2, 1.15, 0.2, BOIS_CLAIR, x, Y + 0.57, z), BOIS_CLAIR), B(0.21, 0.12, 0.21, '#f4f1ea', x, Y + 0.95, z)); boite(x - 0.12, z - 0.12, x + 0.12, z + 0.12); }
      { const [x, z] = en_(5.5, -3.3), c = -s * PI / 2; atlas.poser(160, 224, VOIE, 0.62, 0.87, x + Math.sin(c) * 0.04, Y + 2.0, z, c); panneau(x, z, [atlas.dernier], B(0.07, 2.4, 0.07, '#8d9196', x, Y + 1.2, z), B(0.66, 0.91, 0.03, '#8d9196', x, Y + 2.0, z, c)); }
      { const [x, z] = en_(14, -3.55); atlas.poser(384, 240, PLAN_VOIE, 1.7, 1.06, x, Y + 1.45, z + 0.05, 0); H.G.push(bois(B(1.86, 1.2, 0.08, BOIS, x, Y + 1.45, z), BOIS), ...[-0.85, 0.85].map(e => bois(B(0.12, 2.1, 0.12, BOIS, x + e, Y + 1.05, z), BOIS)), bois(B(2.1, 0.1, 0.5, BOIS, x, Y + 2.15, z + 0.08), BOIS)); boite(x - 0.95, z - 0.1, x + 0.95, z + 0.1); }
      // trois haltes : le banc face au fleuve ; à la première, la table, les arceaux et la pompe
      for (const [k, d] of [19, 74, 140].entries()) {
        const [x, z] = en_(d, 3.55); H.G.push(bois(B(1.9, 0.08, 0.46, BOIS_CLAIR, x, Y + 0.47, z), BOIS_CLAIR), bois(B(1.9, 0.34, 0.06, BOIS_CLAIR, x, Y + 0.82, z - 0.24), BOIS_CLAIR), ...[-0.7, 0.7].flatMap(e => [B(0.14, 0.45, 0.42, CLAIR, x + e, Y + 0.22, z), B(0.06, 0.6, 0.06, FER, x + e, Y + 0.7, z - 0.26)])); boite(x - 0.95, z - 0.3, x + 0.95, z + 0.26);
        { const [xp, zp] = en_(d + 3.2, 3.45); H.S.push(teinter(B(11.5, 0.05, 1.5, GRAV, xp, Y + 0.005, zp, -Math.atan(7 / 150 * Math.cos(xp / 150))), GRAV, T.gravier)); } // (son sol de gravier, au bord de la voie)
        if (k < 2) corbeille(x + 1.5, z, Y);
        const [xa, za_] = en_(d + 6.5, 3.6); H.D.push(...[0, 0.9, 1.8].flatMap(e => [B(0.05, 0.8, 0.05, '#8d9196', xa + e, Y + 0.4, za_ - 0.3), B(0.05, 0.8, 0.05, '#8d9196', xa + e, Y + 0.4, za_ + 0.3), B(0.05, 0.05, 0.65, '#8d9196', xa + e, Y + 0.8, za_)]));
        if (!k) {
          const [xt, zt] = en_(27, -3.5); H.G.push(bois(B(2.0, 0.07, 0.74, BOIS_CLAIR, xt, Y + 0.76, zt), BOIS_CLAIR), ...[-0.62, 0.62].map(e => bois(B(2.0, 0.06, 0.26, BOIS_CLAIR, xt, Y + 0.45, zt + e), BOIS_CLAIR)), ...[-0.7, 0.7].flatMap(e => [bois(B(0.09, 0.74, 0.6, BOIS, xt + e, Y + 0.37, zt), BOIS), bois(B(0.09, 0.08, 1.4, BOIS, xt + e, Y + 0.4, zt), BOIS)])); boite(xt - 1, zt - 0.76, xt + 1, zt + 0.76);
          const [xg, zg] = en_(31, 3.6); H.G.push(B(0.34, 1.35, 0.26, '#2f6b4a', xg, Y + 0.68, zg), B(0.36, 0.08, 0.28, '#f4f1ea', xg, Y + 1.12, zg), C(0.025, 0.025, 0.7, 5, '#1d1d1d', xg + 0.24, Y + 0.6, zg)); boite(xg - 0.2, zg - 0.16, xg + 0.2, zg + 0.16);
        }
      }
      // l'ombre : un rang de jeunes frênes et de peupliers côté ville ; des bornes basses côté fleuve, à claire-voie
      for (let d = 36, k = 0; d < 205; d += 12, k++) { const x = x0 + s * d; if (Math.abs(d - 74) < 4 || Math.abs(d - 140) < 4) continue; const z = zS(x, -5.6); planter(k % 3 ? 'erable' : 'peuplier', x, terrain(x, z), z, k % 3 ? 6.5 + rr() * 1.5 : 12 + rr() * 2, { R: k % 3 ? 2.2 : 1.5 }); boite(x - 0.3, z - 0.3, x + 0.3, z + 0.3); }
      for (let d = 40; d < 200; d += 5) { const x = x0 + s * d; if (Math.abs(d - 74) < 9 || Math.abs(d - 140) < 9) continue; const z = zS(x, 3.2); H.G.push(bois(B(0.13, 0.6, 0.13, BOIS_CLAIR, x, Y + 0.3, z), BOIS_CLAIR)); }
      // les flèches : la ville d'un côté, l'autre bout de l'autre
      { const [x, z] = en_(2, 3.4); for (const [yy, t, e] of [[2.25, 'Voie verte', s], [1.85, 'Le pont', -s]]) { atlas.poser(256, 64, FLECHE(t, e), 1.2, 0.3, x, Y + yy, z - 0.045, PI); lieux.voies.push(atlas.dernier); } const f = lieux.voies.splice(0); panneau(x, z, f, B(0.08, 2.6, 0.08, BOIS, x, Y + 1.3, z), B(1.24, 0.34, 0.05, '#2f6b4a', x, Y + 2.25, z), B(1.24, 0.34, 0.05, '#2f6b4a', x, Y + 1.85, z)); }
      const pts = []; for (let d = 0; d <= 235; d += 12) pts.push([x0 + s * d, zLevee(x0 + s * d)]); plan.push({ t: 'l', pts, c: '#d9c08a', w: 3.6 });
      repere('voie-verte-' + (s < 0 ? 'ouest' : 'est'), NOMS_S.voie, 'rue', x0 + s * 22, zS(x0 + s * 22, 0));
    }
    void sansHerbe; void PAVE;
  }
}
