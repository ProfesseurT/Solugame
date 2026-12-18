/* Sauter et enjamber (Teddy, 18/12/2026 : « on peut enjamber maintenant les barrière, clotures à pied et sauter. (espace) »).
   Le joueur à pied seulement (pieton.js : p.sauteur ; main.js le règle). Trois mouvements :
   - le saut (espace, RB à la manette, un second doigt qui tape l'écran : controles.js) : on se ramasse (l'impulsion), une
     parabole (la vitesse qu'on avait est gardée : en courant, on saute plus loin et un peu plus haut), la réception amortie
     et un bruit de pas ; pas de double saut ; en l'air, les murs arrêtent comme au sol ;
   - le saut par-dessus : le saut lancé vers un obstacle bas tout proche (ou qui le touche en l'air, s'il reste assez
     d'élan) passe par-dessus, les jambes repliées (les pieds toujours au-dessus de lui), et se reçoit de l'autre côté ;
   - en avançant contre un obstacle bas (CONTRE secondes, le manche vers lui, à moins de 55° de face) : jusqu'à H_PAS, une
     enjambée (un grand pas, une jambe puis l'autre) ; plus haut, le saut appuyé (on se ramasse, les deux mains sur le
     dessus, et le saut par-dessus, les jambes repliées). Une vraie enjambée à califourchon d'un muret de 50 cm d'épaisseur
     ou d'une barrière à 1 m ferait passer une jambe dans l'obstacle (la hanche n'est qu'à 97 cm du sol).
   Ce qui se franchit : une boîte de collisions qui dit sa hauteur (b.h, en mètres) jusqu'à H_MAX (collisions.js :
   franchissable). Les autres (murs, haies, grilles et portails hauts, ce qui n'a pas de hauteur notée) arrêtent comme
   avant. Un franchissement n'a lieu que si l'on se reçoit de l'autre côté sur une place libre (aucune boîte, aucun rang
   de vigne, dans le monde permis), au plus ECART_SOL plus haut ou plus bas que d'où l'on part, sans trou ni marche entre
   les deux, et si le chemin ne passe qu'au-dessus d'obstacles bas : un endroit fermé exprès (le rond du chêne, l'école,
   un bâtiment) reste fermé, puisque ses murs n'ont pas de hauteur notée et qu'on ne se reçoit pas dans une boîte.
   Pendant un franchissement, le corps suit un chemin calculé d'avance (aucune collision : il a été vérifié) ; s'il est
   bousculé (un véhicule), il s'arrête net et les collisions ordinaires le ramènent hors de l'obstacle. */
import { franchissable, H_MAX } from './collisions.js';
import { angle, borne, lisse, mix } from './outils.js';

export { H_MAX };
export const H_PAS = 0.55;        // jusque-là, un grand pas (et ce qu'on enjambe avec quelque chose dans les bras) ; plus haut, le saut appuyé
export const G = 12;              // la pesanteur du saut (m/s², un peu plus vive que la vraie : le saut ne traîne pas)
export const SAUT_H = 0.42;       // la hauteur d'un saut sur place (m) ; en courant, SAUT_H + 0.08
export const REPLI = 0.3;         // de combien les pieds remontent sous le corps en l'air (m) ; par-dessus un obstacle, REPLI2
export const REPLI2 = 0.58;
export const CONTRE = 0.2;        // contre l'obstacle depuis tant de secondes, le manche vers lui : on l'enjambe (en courant : 0,06)
export const ECART_SOL = 0.5;     // de combien le sol peut monter ou descendre d'un côté à l'autre (m)
export const FACE = 0.57;         // cos 55° : on n'enjambe pas en longeant la clôture (au saut, cos 70° : 0,34)

const P = { x: 0, z: 0 };         // (temporaire : les essais de place)
const MARGE = 0.07;               // au-dessus de l'obstacle, le bas du corps garde tant (l'épaisseur d'une jambe)

/* Les points bas du corps en l'air, les jambes repliées de e (0 : pendantes, 1 : tout à fait), pour e = 0, 1/4, 1/2, 3/4,
   1 : [devant le centre, au-dessus de la plante des pieds] du genou, de la cheville et de la pointe du pied (mesurés sur
   poseBond, anim.js, avec p.repli = REPLI2, sans écart, pour une échelle de 0,96 ; au pire du ramassé de l'impulsion) ;
   s'y ajoutent le milieu de la cuisse, deux points du tibia, le milieu du pied, le bassin et les fesses. */
const GENOU = [0.2, 0.43, 0.3, 0.52, 0.36, 0.62, 0.4, 0.74, 0.42, 0.89];
const CHEV = [0.03, 0.08, 0.05, 0.22, 0.07, 0.37, 0.09, 0.51, 0.11, 0.66];
const ORT = [0.18, 0, 0.19, 0.13, 0.2, 0.27, 0.21, 0.4, 0.22, 0.54];
const PB = new Float64Array(20);
function pointsBas(e, k) {
  const i = Math.min(3, Math.floor(e * 4)), f = e * 4 - i, a = 2 * i, b = a + 2, ech = k / 0.96;
  const gx = mix(GENOU[a], GENOU[b], f), gy = mix(GENOU[a + 1], GENOU[b + 1], f), cx = mix(CHEV[a], CHEV[b], f), cy = mix(CHEV[a + 1], CHEV[b + 1], f);
  const ox = mix(ORT[a], ORT[b], f), oy = mix(ORT[a + 1], ORT[b + 1], f);
  PB[0] = gx; PB[1] = gy; PB[2] = cx; PB[3] = cy; PB[4] = ox; PB[5] = oy;
  PB[6] = gx / 2; PB[7] = (gy + 0.93) / 2; PB[8] = mix(gx, cx, 1 / 3); PB[9] = mix(gy, cy, 1 / 3); PB[10] = mix(gx, cx, 2 / 3); PB[11] = mix(gy, cy, 2 / 3);
  PB[12] = (cx + ox) / 2; PB[13] = (cy + oy) / 2 - 0.03; PB[14] = 0; PB[15] = 0.9; PB[16] = -0.12; PB[17] = 0.82; PB[18] = 0.1; PB[19] = 0.86;
  for (let j = 0; j < 20; j++) PB[j] *= ech;
}
// les jambes au temps u du saut par-dessus (d : où en est le corps, hy : sa hauteur au-dessus de la ligne du départ à
// l'arrivée) : pendantes tant que le corps n'est pas monté assez (repliées, les genoux iraient dans l'obstacle quand on
// part tout contre lui), repliées au-dessus de l'obstacle, dépliées passé lui (20 cm) ou vers la fin du saut
function replie(pl, u, d, hy) {
  return mix(pl.e0, 1, lisse((hy - pl.h + 0.6) / 0.4)) * (1 - Math.max(lisse((d - pl.s0 - pl.e - 0.2) / 0.3), 0.8 * lisse((u - 0.7) / 0.3)));
}
// le saut de hauteur Hx garde-t-il chaque point bas du corps à MARGE au-dessus de l'obstacle ?
function audessus(pl, Hx, ech) {
  const yd = pl.yb - pl.ya, haut = pl.h + yd / 2 + MARGE, n0 = pl.s0 - pl.e - 0.03, n1 = pl.s0 + pl.e + 0.03;
  for (let i = 1; i < 40; i++) {
    const u = i / 40, d = pl.D * avance(u, pl.k, pl.u0), hy = pl.a0 * (1 - u) + 4 * Hx * u * (1 - u), y = hy + yd * u;
    pointsBas(replie(pl, u, d, hy), ech);
    for (let j = 0; j < 20; j += 2) { const sx = d + PB[j]; if (sx > n0 && sx < n1 && y + PB[j + 1] < haut) return false; }
  }
  return true;
}

// la place (x, z) est-elle libre pour le personnage (r) : aucune boîte, aucun rang, dans le monde permis
function libre(col, x, z, r, y) {
  P.x = x; P.z = z;
  if (col.resoudre(P, r, false, y)) return false;
  return !col.rangs(P, r, false);
}

/* L'obstacle bas devant soi : le long de (ux, uz) depuis (x, z), un cercle de rayon r qui avance de portee au plus.
   Rend la boîte franchissable touchée la première (sa distance : DEVANT.d), ou null (rien, ou d'abord autre chose). */
export const DEVANT = { d: 0 };
export function devant(col, x, z, y, ux, uz, portee, r) {
  let best = null, dmin = Infinity;
  const L = portee + r, x1 = x + ux * L, z1 = z + uz * L;
  const ix0 = Math.floor((Math.min(x, x1) - r) / 8), ix1 = Math.floor((Math.max(x, x1) + r) / 8);
  const iz0 = Math.floor((Math.min(z, z1) - r) / 8), iz1 = Math.floor((Math.max(z, z1) + r) / 8);
  for (let ix = ix0; ix <= ix1; ix++) for (let iz = iz0; iz <= iz1; iz++) {
    const l = col.cases.get(col.cle(ix, iz)); if (!l) continue;
    for (let i = 0; i < l.length; i++) {
      const b = l[i];
      if (b.fantome || y >= b.sous || y < b.sur) continue;
      const d = touche(b, x, z, ux, uz, r);
      if (d < dmin && d <= portee) { dmin = d; best = b; }
    }
  }
  DEVANT.d = dmin;
  return best && franchissable(best) ? best : null;
}
// la distance qu'un cercle (r) parcourt le long de (ux, uz) avant de toucher la boîte b (la boîte grossie de r, les coins
// comptés carrés : un peu tôt dans les coins) ; Infinity s'il ne la touche pas ; 0 s'il y est déjà
function touche(b, x, z, ux, uz, r) {
  let lx, lz, dx, dz, hw, hd;
  if (b.o) {
    const o = b.o, ex = x - o.cx, ez = z - o.cz;
    lx = ex * o.co - ez * o.si; lz = ex * o.si + ez * o.co; dx = ux * o.co - uz * o.si; dz = ux * o.si + uz * o.co; hw = o.hw + r; hd = o.hd + r;
  } else {
    lx = x - (b.x0 + b.x1) / 2; lz = z - (b.z0 + b.z1) / 2; dx = ux; dz = uz; hw = (b.x1 - b.x0) / 2 + r; hd = (b.z1 - b.z0) / 2 + r;
  }
  let t0 = 0, t1 = Infinity;
  if (Math.abs(dx) < 1e-9) { if (lx < -hw || lx > hw) return Infinity; }
  else { let a = (-hw - lx) / dx, c = (hw - lx) / dx; if (a > c) { const s = a; a = c; c = s; } if (a > t0) t0 = a; if (c < t1) t1 = c; }
  if (Math.abs(dz) < 1e-9) { if (lz < -hd || lz > hd) return Infinity; }
  else { let a = (-hd - lz) / dz, c = (hd - lz) / dz; if (a > c) { const s = a; a = c; c = s; } if (a > t0) t0 = a; if (c < t1) t1 = c; }
  return t0 > t1 ? Infinity : t0;
}

/* Un obstacle franchissable vu depuis (x, z) : sa normale vers l'autre côté (nx, nz : le sens où on le passe, en travers
   de sa longueur), sa demi-épaisseur e, la distance s0 de (x, z) à son plan du milieu, t : la place le long de lui (demi :
   sa demi-longueur) */
const O = { nx: 0, nz: 0, e: 0, s0: 0, t: 0, demi: 0 };
function geometrie(b, x, z) {
  let cx, cz, ax, az, e, demi;
  if (b.o) {
    const o = b.o;
    cx = o.cx; cz = o.cz;
    // (le x de la boîte vaut (co, -si) dans le monde, son z (si, co) : collisions.js, pousserO)
    if (o.hw <= o.hd) { ax = o.co; az = -o.si; e = o.hw; demi = o.hd; } else { ax = o.si; az = o.co; e = o.hd; demi = o.hw; }
  } else {
    cx = (b.x0 + b.x1) / 2; cz = (b.z0 + b.z1) / 2;
    const w = (b.x1 - b.x0) / 2, d = (b.z1 - b.z0) / 2;
    if (w <= d) { ax = 1; az = 0; e = w; demi = d; } else { ax = 0; az = 1; e = d; demi = w; }
  }
  let s = (x - cx) * ax + (z - cz) * az;
  if (s > 0) { ax = -ax; az = -az; s = -s; }
  O.nx = ax; O.nz = az; O.e = e; O.s0 = -s; O.demi = demi; O.t = -(x - cx) * az + (z - cz) * ax;
  return O;
}

/* Le chemin de (xa, za) à (xb, zb) ne passe-t-il qu'au-dessus d'obstacles bas ? (un cercle de 0,16 m tous les 0,15 m :
   aucune autre boîte, aucun rang ; le sol sans trou ni bosse de plus de ECART_SOL) */
function cheminLibre(col, sol, xa, za, xb, zb, y, ya, yb) {
  const L = Math.hypot(xb - xa, zb - za), n = Math.max(2, Math.ceil(L / 0.15)), bas = Math.min(ya, yb) - ECART_SOL, haut = Math.max(ya, yb) + ECART_SOL;
  for (let k = 0; k <= n; k++) {
    const x = xa + (xb - xa) * k / n, z = za + (zb - za) * k / n;
    if (col.bloque(x, z, 0.16, y)) return false;
    P.x = x; P.z = z; if (col.rangs(P, 0.16, false)) return false;
    const s = sol(x, z, y); if (s < bas || s > haut) return false;
  }
  return true;
}

/* Le plan d'un franchissement de la boîte b par le personnage p, ou null :
   mode 'enjambe' (on avance contre un obstacle d'au plus H_PAS : un grand pas) ou 'saute' (le saut par-dessus, depuis le
   sol ou en l'air ; appui : on avance contre un obstacle plus haut, le saut appuyé, les mains sur le dessus) ; (ux, uz) :
   où l'on va (il faut être assez de face) ; v : la vitesse qu'on a (le saut va plus loin en courant). Le plan rendu est
   réutilisé (un seul à la fois : le joueur). */
export function planifier(p, col, sol, b, mode, ux, uz, v = 0, appui = false) {
  const x = p.pos.x, z = p.pos.z, y = p.pos.y, r = p.r, O = geometrie(b, x, z), h = b.h;
  if (O.nx * ux + O.nz * uz < (mode === 'saute' ? 0.34 : FACE)) return null; // (de biais : on longe)
  if (O.s0 < O.e + r * 0.5) return null; // (déjà dessus, ou dedans : on n'en sort pas par là)
  if (Math.abs(O.t) > O.demi + r * 0.5) return null; // (au-delà d'un bout : on le contourne)
  if (p.porte && (h > H_PAS || mode !== 'enjambe')) return null; // (quelque chose dans les bras : seulement un grand pas)
  const ya = sol(x, z, y), s0 = O.s0, e = O.e, nx = O.nx, nz = O.nz;
  // la place d'arrivée : juste après l'obstacle, libre (au plus 0,6 m plus loin) ; en sautant lancé, plus loin
  const dMin = s0 + e + r + 0.08;
  let D = dMin;
  if (mode === 'saute') D = Math.min(dMin + 2.4, Math.max(dMin, v * 2 * Math.sqrt(2 * (SAUT_H + 0.08 * Math.min(1, v / 5.6)) / G) * 0.95));
  let ok = false, xb = 0, zb = 0, yb = 0;
  for (let k = 0; k < 5 && !ok; k++) {
    const d = D + k * 0.15;
    xb = x + nx * d; zb = z + nz * d;
    if (!libre(col, xb, zb, r + 0.03, y)) continue;
    yb = sol(xb, zb, y);
    if (Math.abs(yb - ya) > ECART_SOL) continue;
    if (!cheminLibre(col, sol, x, z, xb, zb, y, ya, yb)) continue;
    D = d; ok = true;
  }
  if (!ok) return null;
  if (p.gene && p.gene(x + nx * s0, z + nz * s0, xb, zb)) return null; // (le chat sur le muret, le chien : main.js)
  const pl = PLAN;
  pl.mode = mode; pl.x0 = x; pl.z0 = z; pl.xb = xb; pl.zb = zb; pl.nx = nx; pl.nz = nz; pl.cap = Math.atan2(nx, nz); pl.cap0 = p.h;
  pl.D = D; pl.s0 = s0; pl.e = e; pl.h = h; pl.ya = ya; pl.yb = yb; pl.t = 0; pl.poses = 0; pl.a0 = p.air; pl.appui = appui;
  pl.Hx = 0; pl.Ti = 0; pl.T = 0; pl.e0 = p.air > 0.001 ? p.envol : 0;
  if (mode === 'enjambe') pl.T = 0.7 + 0.5 * h; // (0,33 m : 0,87 s)
  else {
    // une parabole de (0, a0) à (D, yb - ya), de hauteur Hx au-dessus de la ligne du départ à l'arrivée : la plus basse
    // (de 3 cm en 3 cm) où chaque point bas du corps (pointsBas, les jambes repliées comme le dit replie) reste à MARGE
    // au-dessus de l'obstacle tant qu'il est au-dessus de lui ; au moins un saut ordinaire depuis le sol (le corps avance
    // le long de D * avance(u) : depuis le sol, sur place, il monte d'abord, puis passe, puis descend ; lancé ou en l'air,
    // à vitesse constante : pl.k)
    const a0 = p.air, yd = yb - ya, ech = p.m.echelle;
    pl.k = a0 > 0.001 ? 1 : Math.min(1, v / 4); pl.u0 = appui ? 0.28 : 0.18;
    let Hx = a0 <= 0.001 ? SAUT_H : 0.12;
    while (Hx < 1.6 && !audessus(pl, Hx, ech)) Hx += 0.03;
    if (Hx >= 1.6) return null;
    if (a0 <= 0.001) Hx = Math.max(Hx, SAUT_H);
    else if (Hx > a0 + Math.max(0, p.vy) ** 2 / (2 * G) - Math.max(a0, yd) / 2 + 0.35) return null; // (en l'air : plus assez d'élan)
    pl.Hx = Hx;
    pl.T = Math.sqrt(8 * Hx / G);
    pl.Ti = a0 > 0.001 ? 0 : appui ? 0.24 : v > 3 ? 0.05 : 0.11; // (l'impulsion, depuis le sol ; appuyé, on pose d'abord les mains)
  }
  return pl;
}
const PLAN = { mode: '', x0: 0, z0: 0, xb: 0, zb: 0, nx: 0, nz: 0, cap: 0, cap0: 0, D: 0, s0: 0, e: 0, h: 0, ya: 0, yb: 0, t: 0, T: 0, poses: 0,
  a0: 0, appui: false, Hx: 0, Ti: 0, k: 1, e0: 0, u0: 0.18 };
// la part du chemin faite au temps u (de 0 à 1) : à vitesse constante (k = 1 : lancé, ou en l'air) ; sur place (k = 0),
// on monte d'abord tout droit (jusqu'à u0 : 0,18 ; appuyé, 0,28), on passe, puis on descend tout droit (les genoux repliés
// iraient dans l'obstacle si l'on avançait en montant)
const avance = (u, k, u0) => mix(lisse(borne((u - u0) / (0.82 - u0), 0, 1)), u, k);

/* L'enjambée (un grand pas), image par image : le corps, les pieds (p.appuis, anim.js : poseAppuis, dans le repère du
   personnage, à son échelle). Le pied droit passe d'abord, puis le gauche, un peu en dehors (le genou ouvert) ; chacun
   monte, passe au-dessus de l'obstacle (la semelle à h + 12 cm, et jamais plus bas que le dessus tant qu'il est au-dessus)
   et se pose de l'autre côté ; le corps passe quand le premier pied est posé. Rend vrai quand c'est fini. */
export function enjamber(p, pl, dt, sol) {
  pl.t = Math.min(pl.T, pl.t + dt);
  const u = pl.t / pl.T, A = p.franchA, s = p.m.echelle, D = pl.D, h = pl.h, s0 = pl.s0, e = pl.e;
  const sc = D * (u < 0.12 ? 0.03 * lisse(u / 0.12) : u < 0.62 ? mix(0.03, 0.62, lisse((u - 0.12) / 0.5)) : mix(0.62, 1, lisse((u - 0.62) / 0.28)));
  const cap = pl.cap0 + angle(pl.cap - pl.cap0) * lisse(u / 0.14);
  const x = pl.x0 + pl.nx * sc, z = pl.z0 + pl.nz * sc;
  p.pos.x = x; p.pos.z = z; p.h = p.hv = cap; p.air = 0;
  const gy = sol(x, z, p.pos.y), co = Math.cos(cap), si = Math.sin(cap), cx = Math.cos(pl.cap), sx = Math.sin(pl.cap), xh = p.m.dim.xh * s;
  for (let j = 0; j < 2; j++) {
    const sg = j ? -1 : 1, premier = j === 1, u0 = premier ? 0.08 : 0.46, u1 = premier ? 0.5 : 0.9;
    const sA = D + (premier ? -0.03 : 0.03), v = borne((u - u0) / (u1 - u0), 0, 1);
    const sf = sA * lisse((v - 0.1) / 0.8), dehors = premier ? 0 : 0.12 * Math.sin(Math.PI * v);
    const lat = sg * (xh + 0.02 + dehors), fx = pl.x0 + pl.nx * sf + cx * lat, fz = pl.z0 + pl.nz * sf - sx * lat;
    const yS = v <= 0 ? pl.ya : v >= 1 ? pl.yb : sol(fx, fz, p.pos.y);
    let fy = yS + (h + 0.12) * Math.min(lisse(v / 0.3), lisse((1 - v) / 0.3));
    if (v > 0 && v < 1 && sf + 0.18 > s0 - e - 0.03 && sf - 0.09 < s0 + e + 0.03) fy = Math.max(fy, mix(pl.ya, pl.yb, 0.5) + h + 0.08);
    const k0 = 3 + 5 * j, ddx = fx - x, ddz = fz - z;
    A[k0] = (ddx * co - ddz * si) / s; A[k0 + 1] = (fy - gy) / s; A[k0 + 2] = (ddx * si + ddz * co) / s;
    A[k0 + 3] = 0.4 * Math.sin(Math.PI * v); A[k0 + 4] = sg * (0.08 + (premier ? 0 : 0.3 * Math.sin(Math.PI * v)));
    // un bruit de pas quand il se pose
    if (v >= 1 && !(pl.poses & (1 << j))) { pl.poses |= 1 << j; p.evtPas++; p.evtV = 1.6; }
  }
  A[16] = A[20] = 0;
  // les jambes viennent de la pose debout et y reviennent ; le buste se penche un peu ; le bassin suit les pieds
  A[0] = lisse(u / 0.06) * (1 - lisse((u - 0.92) / 0.08));
  A[1] = 0.16 * Math.sin(Math.PI * borne((u - 0.05) / 0.9, 0, 1));
  A[2] = 1;
  p.appuis = A;
  return u >= 1;
}

/* Le saut par-dessus, image par image : la parabole, les jambes repliées (poseBond) ; appuyé, les mains sur le dessus
   (p.appuis : les mains seules) tant qu'elles l'atteignent. Rend vrai à l'arrivée. */
export function sauterPar(p, pl, dt, sol) {
  pl.t += dt;
  const ti = pl.t - pl.Ti;
  p.h = p.hv = pl.cap0 + angle(pl.cap - pl.cap0) * lisse(pl.t / 0.12);
  let mains = 0;
  if (ti < 0) {
    // l'impulsion : on se ramasse sur place, les bras en arrière (appuyé : les mains vont sur le dessus)
    const u = pl.t / pl.Ti;
    p.ramasse = 0.6 * lisse(u); p.envol = 0; p.wBond = 1; p.bondBras = pl.appui ? 0.6 : -lisse(u); p.repli = REPLI2; p.air = 0; p.ecart = 0;
    mains = lisse(u / 0.6);
  } else {
    const u = Math.min(1, ti / pl.T), d = pl.D * avance(u, pl.k, pl.u0), x = pl.x0 + pl.nx * d, z = pl.z0 + pl.nz * d;
    p.pos.x = x; p.pos.z = z;
    const yd = pl.yb - pl.ya, y = pl.a0 * (1 - u) + yd * u + 4 * pl.Hx * u * (1 - u);
    p.air = Math.max(0, pl.ya + y - sol(x, z, p.pos.y));
    p.vy = (-pl.a0 + yd + 4 * pl.Hx * (1 - 2 * u)) / pl.T;
    // les jambes repliées comme planifier l'a vérifié (replie), tendues pour se recevoir
    p.ramasse = (pl.a0 > 0.001 ? 0 : 0.6) * (1 - lisse(ti / 0.1));
    p.envol = replie(pl, u, d, pl.a0 * (1 - u) + 4 * pl.Hx * u * (1 - u));
    p.wBond = 1; p.bondBras = 1 - 0.7 * lisse((u - 0.55) / 0.45); p.repli = REPLI2; p.ecart = mix(p.ecart, 0, lisse(u / 0.15));
    mains = u < 0.5 ? 1 - lisse(p.air / 0.35) : 0;
    if (u >= 1) mains = 0;
  }
  if (pl.appui) {
    // les mains sur le dessus, du côté d'où l'on vient (le bras se tend vers elles ; il les lâche quand le corps monte)
    const A = p.franchA, s = p.m.echelle, co = Math.cos(p.h), si = Math.sin(p.h), cx = Math.cos(pl.cap), sx = Math.sin(pl.cap);
    const gy = sol(p.pos.x, p.pos.z, p.pos.y) + p.air, sm = pl.s0 - pl.e * 0.4;
    for (let i = 0; i < 2; i++) {
      const k0 = 13 + 4 * i, sg = i ? -1 : 1, hx = pl.x0 + pl.nx * sm + cx * sg * 0.2 - p.pos.x, hz = pl.z0 + pl.nz * sm - sx * sg * 0.2 - p.pos.z;
      A[k0] = (hx * co - hz * si) / s; A[k0 + 1] = (mix(pl.ya, pl.yb, 0.5) + pl.h + 0.04 - gy) / s; A[k0 + 2] = (hx * si + hz * co) / s; A[k0 + 3] = mains;
    }
    A[0] = 0; A[1] = 0.3 * mains; A[2] = 0;
    p.appuis = mains > 0.001 ? A : null;
  }
  return ti >= pl.T;
}
