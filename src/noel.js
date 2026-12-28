/* Noël au village (24/12/2026 ; Teddy : « améliore l'environnement, ajoute tous les détails qui peuvent compter dans le jeu
   et rends-le légendaire »). Le jeu se passe du 8 au 25 décembre : le bourg le sait. Fiche : `.claude/rules/noel.md`.

   Ce qui est posé (construireNoel, appelé par monde.js avant la fusion du décor ; son propre tirage au sort : celui du
   monde ne bouge pas) :
   - au bourg : le grand sapin de la place (son bac, sa barrière, ses boules, sa guirlande, ses cadeaux, son étoile), les
     guirlandes en travers de la départementale et de la rue de la place (un motif au milieu : une étoile ou un flocon), la
     banderole « JOYEUSES FÊTES », les rideaux de lumière au bord des toits de la place et de la mairie, une ligne de
     lumières au bord du toit d'une maison sur trois, une couronne aux portes, une branche de sapin au-dessus de certaines,
     une guirlande de sapin et ses lumières sur la corniche des boutiques, les ifs de l'église enguirlandés, deux chalets
     du marché de Noël (fermés) de part et d'autre de la rue de la mairie, le sapin de l'école dans sa cour ;
   - ailleurs, une touche : le portail du domaine (l'arche soulignée de lumières, une couronne sur chaque pilier), le bord
     du toit du chai et de la maison, l'Auberge du Moulin, le caveau de la coopérative, les maisons du village du château.

   Le décor monte au fil des jours (etapeA) : le mardi 8, les rues, la place et les portes ; le jeudi 10, le marché, la
   mairie, l'église, l'école ; le samedi 12, le domaine, la coopérative, le château. Par zone (bourg, domaine, champs,
   coopérative, château), trois maillages : l'essentiel (MAT, porte une ombre), les détails (MAT, de près seulement, pas au
   palier faible), les lumières. Dans chacun, les morceaux rangés par étape : une étape de plus, c'est une plage de dessin
   plus longue (setDrawRange), rien d'autre.

   Les lumières : pas de vraie lampe (three.js recompilerait tout). Un maillage additif par zone, une matière à elle
   (MAT_LUM, compilée au démarrage avec le reste) : chaque ampoule est un carré tourné vers la caméra, son cœur et son halo
   calculés au pixel, jamais plus petite qu'un pixel et demi (de loin, elle garde sa lumière sans clignoter), qui scintille
   doucement (sa phase, le temps du jeu) ; des taches au sol ; éteintes le jour (le maillage caché), allumées de 17 h au
   matin. Le post-traitement (rendu.js) leur donne leur halo. */
import * as THREE from 'three';
import { lod } from './lod.js';
import { B, C, S, toit, teinter, fusion, indexer, poser, tournerY, deplacer, MAT, T, UNI } from './modeles.js';
import { sol } from './relief.js';
import { hasard, hache } from './outils.js';
import { ETAT } from './meteo.js'; // (la neige posée : les glaçons au bord des toits)

// les couleurs du décor (leur type de matière est donné à la main, `ty` : aucune n'a besoin d'être dans la table TYPES)
const VERT = '#1f4a2d', VERT2 = '#2a5c37', VERT3 = '#18402a', BOIS = '#8a5a34', BOIS2 = '#6b4528', BOIS3 = '#a8743f', TRONC = '#4a3424';
const GLACE = '#dfe9f4', ROUGE = '#b81f2a', OR = '#d9a531', ARGENT = '#cfd4da', BLANC = '#f1efe8', FIL = '#26272b', TERRE = '#a8623c';
// les lumières (tons d'écran) : blanc chaud, blanc froid, rouge, vert, bleu, or
const CHAUD = [1.0, 0.8, 0.5], FROID = [0.72, 0.86, 1.0], L_ROUGE = [1.0, 0.2, 0.14], L_VERT = [0.2, 0.95, 0.4], L_BLEU = [0.25, 0.55, 1.0], L_OR = [1.0, 0.66, 0.16];
const MULTI = [L_ROUGE, L_OR, L_VERT, L_BLEU, CHAUD];

// le décor monte au fil des jours (le jour 0 est le mardi 8 décembre)
export const etapeA = minutes => { const j = Math.floor(minutes / 1440); return j >= 4 ? 3 : j >= 2 ? 2 : 1; };
// allumées de 17 h à 8 h 30 (les illuminations d'un village : à la tombée du soir, jusqu'au matin), plus vives la nuit noire
export function allumeA(minutes, n) {
  const m = ((minutes % 1440) + 1440) % 1440;
  const soir = Math.min(1, Math.max(0, (m - 1010) / 25)), matin = Math.min(1, Math.max(0, (520 - m) / 25));
  return Math.max(soir, matin) * (0.6 + 0.4 * Math.min(1, n * 1.6));
}

const ty = (g, t) => { g.attributes.aMat.array.fill(t); return g; };
// un fil, une branche : un prisme à trois faces de a à b (rayon r)
function fil(a, b, r, c, type = T.lisse) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 1e-6;
  let ux = dz, uy = 0, uz = -dx, lu = Math.hypot(ux, uz);
  if (lu < 1e-5) { ux = 1; uz = 0; lu = 1; }
  ux /= lu; uz /= lu;
  const vx = (dy * uz - dz * uy) / l, vy = (dz * ux - dx * uz) / l, vz = (dx * uy - dy * ux) / l;
  const P = [], N = [], co = [];
  for (let k = 0; k < 3; k++) { const t = k * 2.0944, c0 = Math.cos(t) * r, s0 = Math.sin(t) * r; co.push([ux * c0 + vx * s0, uy * c0 + vy * s0, uz * c0 + vz * s0]); }
  for (let k = 0; k < 3; k++) {
    const p = co[k], q = co[(k + 1) % 3], nx = p[0] + q[0], ny = p[1] + q[1], nz = p[2] + q[2], ln = Math.hypot(nx, ny, nz) || 1;
    const A = [a[0] + p[0], a[1] + p[1], a[2] + p[2]], Bq = [a[0] + q[0], a[1] + q[1], a[2] + q[2]], Cq = [b[0] + q[0], b[1] + q[1], b[2] + q[2]], D = [b[0] + p[0], b[1] + p[1], b[2] + p[2]];
    P.push(...A, ...Bq, ...Cq, ...A, ...Cq, ...D);
    for (let i = 0; i < 6; i++) N.push(nx / ln, ny / ln, nz / ln);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  return teinter(g, c, type);
}
// une étoile à cinq branches, épaisse au milieu, dans le plan x y (face vers +z), centrée à l'origine
function etoile(R, r, ep, c, type = T.lampe) {
  const P = [], pts = [];
  for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; pts.push([Math.cos(a) * q, Math.sin(a) * q]); }
  for (let i = 0; i < 10; i++) {
    const p = pts[i], q = pts[(i + 1) % 10];
    P.push(p[0], p[1], 0, q[0], q[1], 0, 0, 0, ep, q[0], q[1], 0, p[0], p[1], 0, 0, 0, -ep);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals();
  return teinter(g, c, type);
}
// une couronne de sapin (face vers +z, centrée à l'origine) : l'anneau, son nœud rouge et ses deux pans, trois baies
function couronne(r = 0.25) {
  const L = [ty(teinter(new THREE.TorusGeometry(r, r * 0.3, 5, 10), VERT2), T.feuillage)];
  L.push(B(r * 0.62, r * 0.3, 0.05, ROUGE, 0, -r, r * 0.3), B(r * 0.2, r * 0.5, 0.04, ROUGE, -r * 0.2, -r * 1.36, r * 0.28), B(r * 0.2, r * 0.5, 0.04, ROUGE, r * 0.2, -r * 1.36, r * 0.28));
  for (const a of [0.6, 2.2, 3.9]) L.push(B(0.05, 0.05, 0.05, ROUGE, Math.cos(a) * r, Math.sin(a) * r, r * 0.3));
  return L;
}

/* Les lumières d'une zone : des carrés (quatre sommets au même point, leur coin dans aCoin), rangés par étape.
   aLum : rayon (m), phase, sorte (0 une ampoule tournée vers la caméra, 1 une tache au sol), force. */
class Lumieres {
  constructor() { this.l = [[], [], [], []]; this.n = 0; }
  ampoule(st, x, y, z, c, r = 0.17, f = 1) { this.l[st].push([x, y, z, c, r, 0, f]); this.n++; }
  tache(st, x, y, z, c, r, f = 1) { this.l[st].push([x, y, z, c, r, 1, f]); }
  maillage(nom) {
    const tous = this.l.flat(), n = tous.length;
    if (!n) return null;
    const P = new Float32Array(n * 12), Cc = new Float32Array(n * 12), Co = new Float32Array(n * 8), Lu = new Float32Array(n * 16), I = new Uint16Array(n * 6);
    const COINS = [-1, -1, 1, -1, 1, 1, -1, 1];
    tous.forEach(([x, y, z, c, r, sorte, f], i) => {
      const ph = hache(x * 3.7 + y * 1.3, z * 5.1 - y);
      for (let k = 0; k < 4; k++) {
        P.set([x, y, z], i * 12 + k * 3); Cc.set(c, i * 12 + k * 3); Co.set([COINS[k * 2], COINS[k * 2 + 1]], i * 8 + k * 2); Lu.set([r, ph, sorte, f], i * 16 + k * 4);
      }
      I.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(Cc, 3));
    g.setAttribute('aCoin', new THREE.BufferAttribute(Co, 2)); g.setAttribute('aLum', new THREE.BufferAttribute(Lu, 4));
    g.setIndex(new THREE.BufferAttribute(I, 1));
    g.computeBoundingBox(); g.boundingBox.expandByScalar(7); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere());
    const m = new THREE.Mesh(g, MAT_LUM);
    m.renderOrder = 5; m.visible = false; m.matrixAutoUpdate = false; m.name = nom;
    let s = 0; m.userData.plages = this.l.map(l => (s += l.length * 6)); // (la fin de chaque étape dans l'index)
    return m;
  }
}
// La matière des lumières : additive, sans brouillard de three.js (la brume les éteint ici, uBrume : début et fin), sans
// étalonnage (des tons d'écran, comme les flaques des réverbères). uAllume : de 0 (éteintes) à 1 ; uVue : la hauteur de
// l'image en pixels fois la focale (une ampoule ne descend pas sous un pixel et demi de rayon).
export const UNI_NOEL = { uTemps: UNI.uTemps, uAllume: { value: 0 }, uVue: { value: 800 }, uBrume: { value: new THREE.Vector2(75, 350) } };
const MAT_LUM = new THREE.ShaderMaterial({
  uniforms: UNI_NOEL,
  vertexShader: `
attribute vec2 aCoin;
attribute vec4 aLum;
attribute vec3 color;
uniform float uTemps, uAllume, uVue;
uniform vec2 uBrume;
varying vec2 vUv;
varying vec4 vC;
void main() {
  vUv = aCoin;
  float f = aLum.w;
  vec4 mv;
  if (aLum.z < 0.5) {
    mv = modelViewMatrix * vec4(position, 1.0);
    float px = aLum.x * uVue / max(0.1, -mv.z), k = max(1.0, 1.5 / px);
    mv.xyz *= 1.0 - 0.16 / max(0.4, length(mv.xyz)); // (16 cm vers la caméra : devant l'ampoule éteinte et son fil)
    mv.xy += aCoin * aLum.x * k;
    // (elle scintille doucement, chacune à son rythme ; une sur six cligne franchement, lentement)
    float w = 1.1 + fract(aLum.y * 7.31) * 1.9, s = 0.8 + 0.2 * sin(uTemps * w + aLum.y * 6.2832);
    if (fract(aLum.y * 13.7) < 0.17) s *= 0.55 + 0.45 * smoothstep(-0.3, 0.3, sin(uTemps * 0.9 + aLum.y * 40.0));
    f *= s / (k * k);
  } else {
    mv = modelViewMatrix * vec4(position + vec3(aCoin.x, 0.0, aCoin.y) * aLum.x, 1.0);
    f *= 0.92 + 0.08 * sin(uTemps * 0.7 + aLum.y * 6.2832);
  }
  float brume = 1.0 - smoothstep(uBrume.x, uBrume.y, -mv.z);
  vC = vec4(color * f * uAllume * brume, aLum.z);
  gl_Position = projectionMatrix * mv;
}`,
  fragmentShader: `
varying vec2 vUv;
varying vec4 vC;
void main() {
  float r2 = dot(vUv, vUv), a;
  if (vC.a < 0.5) a = 0.5 * exp(-r2 * 7.0) + 1.0 - smoothstep(0.0, 0.14, r2);
  else { a = max(0.0, 1.0 - r2); a *= a; }
  if (r2 > 1.0) discard;
  gl_FragColor = vec4(vC.rgb * a, 1.0);
}`,
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false,
});
MAT_LUM.name = 'lumières de Noël';

export function* construireNoel(K) {
  const { scene, col, contact, plusTard, porteurs, porteur, maisons, enseigne, sansHerbe } = K;
  const rnd = hasard(241226);
  const ZONES = {}, boites = [];
  const zone = nom => ZONES[nom] || (ZONES[nom] = { nom, E: [[], [], [], []], D: [[], [], [], []], G: [], L: new Lumieres() });
  // une boîte de collision du décor, posée une fois les herbes semées (leur tirage ne bouge pas) ; st : l'étape où elle
  // paraît (au-delà de 1 : retirée tant que le décor n'y est pas)
  const boite = (st, x0, z0, x1, z1, quoi) => {
    const f = { st, x0, z0, x1, z1, quoi, b: null, la: true };
    boites.push(f);
    plusTard.push(() => { f.b = col.boite(x0, z0, x1, z1); f.b.haut = true; });
    return f;
  };
  // d'un point du repère d'une maison (façade en z = d / 2, x le long de la façade) au monde
  const pt = (m, lx, ly, lz) => { const co = Math.cos(m.rot), si = Math.sin(m.rot); return [m.x + lx * co + lz * si, m.y + ly, m.z + lz * co - lx * si]; };
  const zoneDe = m => (m.y > 25 ? 'chateau' : m.x < -85 && m.x > -120 && m.z < -30 && m.z > -80 ? 'domaine' : m.z > 100 && m.x < 0 ? 'champs' : m.x > 20 && m.x < 190 && m.z > -100 && m.z < 30 ? 'bourg' : null);

  /* ------------------------------------------------------------ un sapin décoré
     H : sa hauteur ; o.bac (un bac de bois carré, sinon un pot) ; o.n : ses étages ; o.boules, o.lumieres ; les boules et
     la guirlande vont avec l'arbre (l'essentiel), les ampoules éteintes dans les détails. */
  function sapin(Z, st, x, z, H, o = {}) {
    const y0 = sol(x, z), E = Z.E[st], D = Z.D[st], n = o.n || Math.max(4, Math.round(H * 0.85)), R = o.R || H * 0.21;
    const hb = o.bac ? 0.62 : H * 0.11, yb = y0 + hb + (o.pied ?? H * 0.07), Hf = y0 + H - yb; // (le bas et la hauteur du feuillage)
    const r = rnd() * 6;
    if (o.bac) {
      const b = 1.5;
      E.push(B(b, hb, b, BOIS, x, y0 + hb / 2, z), B(b + 0.12, 0.09, b + 0.12, BOIS2, x, y0 + hb, z), B(b + 0.08, 0.08, b + 0.08, BOIS2, x, y0 + 0.06, z));
      E.push(ty(B(b - 0.16, 0.04, b - 0.16, '#4a3a2c', x, y0 + hb + 0.03, z), T.terre));
    } else E.push(ty(C(H * 0.085, H * 0.065, hb, 8, TERRE, x, y0 + hb / 2, z), T.lisse), ty(C(H * 0.095, H * 0.095, 0.05, 8, TERRE, x, y0 + hb, z), T.lisse));
    E.push(ty(C(H * 0.018, H * 0.026, H * 0.24, 6, TRONC, x, y0 + hb + H * 0.1, z, 'y', 0, 0), T.bois));
    // les étages : des cônes qui se recouvrent, de plus en plus petits, tournés l'un par rapport à l'autre
    const rayon = t => R * (1 - t) ** 0.85 + 0.03 * H * t; // (le rayon du feuillage à la fraction t de sa hauteur)
    for (let i = 0; i < n; i++) {
      const t0 = i / n, hE = Hf / n * 1.75, yE = yb + Hf * t0;
      const dernier = i === n - 1, h = dernier ? Hf * (1 - t0) : hE;
      // (chaque étage en deux : le haut, raide, garde son vert sous la neige ; le bas, une jupe qui s'évase, la porte au bout
      // des branches : modeles.js, cl_hiver, d'après la pente)
      const R0 = rayon(t0), c = [VERT, VERT2, VERT3][i % 3], hj = h * 0.3;
      E.push(ty(C(dernier ? 0 : R0 * 0.3, R0 * 0.6, h - hj, 9, c, x, yE + hj + (h - hj) / 2, z, 'y', r + i * 0.35, 0), T.feuillage));
      E.push(ty(C(R0 * 0.6, R0, hj, 9, c, x, yE + hj / 2, z, 'y', r + i * 0.35, 2), T.feuillage));
    }
    // un point à la surface du feuillage (t : la hauteur, a : l'angle), un peu dedans (dr)
    const P = (t, a, dr = 0) => { const k = i => { const u = (t * n - i) / 1.75; return rayon(i / n) * (u < 0.3 ? 1 - u / 0.3 * 0.4 : 0.6 - (u - 0.3) / 0.7 * 0.3); }, i0 = Math.min(n - 1, Math.floor(t * n)); const q = Math.max(k(i0), i0 > 0 ? k(i0 - 1) : 0, 0.05) + dr; return [x + Math.cos(a) * q, yb + Hf * t, z + Math.sin(a) * q]; };
    // les boules : rouges, dorées, argentées, en spirale régulière (l'angle d'or), plus grosses en bas
    const nb = o.boules ?? Math.round(H * 7);
    for (let k = 0; k < nb; k++) {
      const t = 0.04 + 0.88 * (k + 0.5) / nb, [bx, by, bz] = P(t, r + k * 2.39996, -0.02);
      E.push(S(H * 0.0125 * (1.25 - 0.5 * t), [ROUGE, OR, ROUGE, ARGENT, OR][k % 5], bx, by - 0.05, bz));
    }
    // la guirlande dorée : une spirale qui descend en festons
    const tours = o.tours ?? Math.max(2.5, H * 0.55), ns = Math.round(tours * 14);
    let av = null;
    for (let k = 0; k <= ns; k++) {
      const u = k / ns, t = 0.94 - 0.9 * u, q = P(t, r + u * tours * 6.2832, 0.03);
      q[1] -= 0.035 * H * 0.1 * (1 - Math.cos(k * Math.PI)); // (festons : un point sur deux plus bas)
      if (av) E.push(fil(av, q, 0.012 + H * 0.0022, OR));
      av = q;
    }
    // l'étoile
    const et = etoile(H * 0.058, H * 0.025, H * 0.014, OR);
    tournerY(et, r); deplacer(et, x, y0 + H + H * 0.03, z);
    E.push(et, ty(C(0.012, 0.02, H * 0.05, 4, OR, x, y0 + H - H * 0.01, z, 'y', 0, 0), T.lisse));
    Z.L.ampoule(st, x, y0 + H + H * 0.03, z, L_OR, 0.5 + H * 0.05, 0.9);
    // les lumières : une autre spirale, plus serrée ; blanc chaud, une sur quatre en couleur
    const nl = o.lumieres ?? Math.round(H * 26), tl = tours * 1.9;
    for (let k = 0; k < nl; k++) {
      const u = (k + 0.5) / nl, t = 0.97 - 0.95 * Math.sqrt(u) ** 1.15, [lx, ly, lz] = P(t, r + 1 + u ** 0.6 * tl * 6.2832, 0.05);
      const c = k % 4 === 1 ? MULTI[(k >> 2) % 4] : CHAUD;
      Z.L.ampoule(st, lx, ly, lz, c, 0.15);
      if (o.eteintes !== false && k % 2 === 0) D.push(ty(C(0.03, 0, 0.07, 3, '#e9e2cf', lx, ly, lz, 'y', 0, 0), T.lisse));
    }
    Z.L.tache(st, x, y0 + 0.12, z, CHAUD, R * 2.6 + 1.2, 0.34);
    return { x, z, y: y0, h: H, r: R };
  }
  // des cadeaux au pied d'un sapin : des boîtes de couleur, leur ruban en croix
  function cadeaux(Z, st, x, z, d, nb) {
    for (let k = 0; k < nb; k++) {
      const a = k / nb * 6.2832 + rnd() * 0.6, q = d * (0.75 + 0.3 * rnd()), cx = x + Math.cos(a) * q, cz = z + Math.sin(a) * q, y0 = sol(cx, cz);
      const w = 0.32 + rnd() * 0.3, h = 0.22 + rnd() * 0.3, p = 0.3 + rnd() * 0.25, ro = rnd() * 3, c = [ROUGE, '#1f5a3a', OR, '#2f4f8a', BLANC][k % 5], ru = k % 5 === 2 ? ROUGE : k % 5 === 4 ? ROUGE : OR;
      Z.E[st].push(ty(B(w, h, p, c, cx, y0 + h / 2, cz, ro), T.lisse), ty(B(w + 0.012, h + 0.012, 0.06, ru, cx, y0 + h / 2, cz, ro), T.lisse), ty(B(0.06, h + 0.012, p + 0.012, ru, cx, y0 + h / 2, cz, ro), T.lisse));
    }
  }

  /* ------------------------------------------------------------ une guirlande en travers d'une rue
     De a à b (x, y, z), le fil qui pend (fl au milieu), une ampoule tous les 45 cm ; au milieu, un motif de lumières sur
     son cadre de fil : une étoile ou un flocon (rm : son rayon). Le plus bas reste au-dessus de 5 m : l'enjambeur passe. */
  function travee(Z, st, a, b, fl, motif, rm = 0.7) {
    const E = Z.E[st], D = Z.D[st], L = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const p = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - fl * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
    let av = p(0);
    for (let i = 1; i <= 12; i++) { const q = p(i / 12); E.push(fil(av, q, 0.014, FIL)); av = q; }
    const n = Math.round(L / 0.45);
    for (let k = 1; k < n; k++) {
      const t = k / n;
      if (motif && Math.abs(t - 0.5) * L < rm * 0.8) continue;
      const [x, y, z] = p(t);
      Z.L.ampoule(st, x, y - 0.07, z, CHAUD, 0.14);
      D.push(ty(C(0.028, 0, 0.07, 3, '#e9e2cf', x, y - 0.05, z, 'y', 0, 0), T.lisse));
    }
    if (!motif) return;
    // le motif, dans le plan de la guirlande : u le long d'elle, v vers le haut
    const [cx, cy, cz] = p(0.5), ux = (b[0] - a[0]) / L, uz = (b[2] - a[2]) / L, M = (u, v) => [cx + ux * u, cy + v, cz + uz * u];
    const trait = (u0, v0, u1, v1, c, pas = 0.15) => {
      E.push(fil(M(u0, v0), M(u1, v1), 0.012, ARGENT));
      const l = Math.hypot(u1 - u0, v1 - v0), m = Math.max(1, Math.round(l / pas));
      for (let k = 0; k < m; k++) { const t = (k + 0.5) / m, q = M(u0 + (u1 - u0) * t, v0 + (v1 - v0) * t); Z.L.ampoule(st, q[0], q[1], q[2], c, 0.13); }
    };
    if (motif === 'etoile') {
      const pts = [];
      for (let i = 0; i < 10; i++) { const an = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? rm * 0.42 : rm; pts.push([Math.cos(an) * q, Math.sin(an) * q]); }
      for (let i = 0; i < 10; i++) trait(...pts[i], ...pts[(i + 1) % 10], L_OR);
    } else {
      for (let i = 0; i < 6; i++) {
        const an = i * Math.PI / 3 + Math.PI / 6, c0 = Math.cos(an), s0 = Math.sin(an);
        trait(0, 0, c0 * rm, s0 * rm, FROID);
        for (const s of [-1, 1]) { const a2 = an + s * 0.9; trait(c0 * rm * 0.58, s0 * rm * 0.58, c0 * rm * 0.58 + Math.cos(a2) * rm * 0.3, s0 * rm * 0.58 + Math.sin(a2) * rm * 0.3, FROID, 0.14); }
      }
    }
  }

  // le bord du toit d'une maison, côté façade : deux points du monde (ses pans tombent vers la façade : pas surZ)
  const egout = (m, av = 0.44, dy = -0.1) => [pt(m, -m.w / 2 + 0.15, m.h + dy, m.d / 2 + av), pt(m, m.w / 2 - 0.15, m.h + dy, m.d / 2 + av)];
  // un rideau de lumière (des stalactites de longueurs inégales) ou une ligne de lumières, de a à b
  function rideau(Z, st, a, b, c = FROID, pas = 0.3) {
    const L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.round(L / pas), LONG = [1, 3, 2, 4, 1, 2, 3, 1, 4, 2];
    for (let k = 0; k <= n; k++) {
      const t = k / n, x = a[0] + (b[0] - a[0]) * t, z = a[2] + (b[2] - a[2]) * t, y = a[1] + (b[1] - a[1]) * t;
      for (let j = 0; j < LONG[k % 10]; j++) Z.L.ampoule(st, x, y - 0.05 - j * 0.17, z, c, 0.1, 0.85);
    }
  }
  function ligne(Z, st, a, b, couleurs, pas = 0.36) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(2, Math.round(L / pas));
    for (let k = 0; k <= n; k++) { const t = k / n; Z.L.ampoule(st, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, couleurs[k % couleurs.length], 0.12); }
  }
  // une guirlande de sapin en festons, de a à b (repère d'une maison : poser la met en place) ; ses nœuds rouges
  function festons(L, x0, x1, y, z, pas = 0.9, r = 0.06) {
    const n = Math.max(1, Math.round((x1 - x0) / pas)), l = (x1 - x0) / n;
    for (let k = 0; k < n; k++) {
      const xa = x0 + k * l;
      for (let j = 0; j < 4; j++) { const t0 = j / 4, t1 = (j + 1) / 4, f = t => -0.16 * 4 * t * (1 - t); L.push(fil([xa + l * t0, y + f(t0), z], [xa + l * t1, y + f(t1), z], r, j % 2 ? VERT : VERT2, T.feuillage)); }
      if (k) L.push(B(0.14, 0.1, 0.06, ROUGE, xa, y - 0.02, z + 0.03));
    }
  }

  /* ------------------------------------------------------------ les maisons : portes, toits, boutiques */
  const lesMaisons = maisons.map((m, i) => ({ ...m, i, zone: zoneDe(m) }));
  yield;
  for (const m of lesMaisons) {
    if (!m.zone) continue;
    const Z = zone(m.zone), place = m.zone === 'bourg' && m.z < -30 && m.z > -95 && m.x < 115, rueP = m.zone === 'bourg' && m.z < -8 && m.z > -30 && m.x > 80 && m.x < 110;
    const st = m.zone === 'bourg' ? ((m.x === 95 && m.z === -87) || m.x > 150 ? 2 : 1) : m.zone === 'champs' ? 1 : 3;
    const h = k => hache(m.x * 0.61 + k * 2.3, m.z * 0.47 - k * 1.1), Lm = [];
    if (m.vitrine) {
      // la corniche de la devanture (monde.js, devanture) : une guirlande de sapin, ses nœuds, ses lumières de couleur
      const X0 = Math.max(-m.w / 2 + 0.3, -m.w * 0.42 - 0.3), X1 = Math.min(m.w / 2 - 0.3, m.w * 0.33 + 0.85), zc = m.d / 2 + 0.5;
      festons(Lm, X0 - 0.1, X1 + 0.1, 3.5, zc);
      const n = Math.round((X1 - X0 + 0.2) / 0.22);
      for (let k = 0; k <= n; k++) { const t = k / n, u = (t * Math.round((X1 - X0 + 0.2) / 0.9)) % 1, q = pt(m, X0 - 0.1 + (X1 - X0 + 0.2) * t, 3.5 - 0.16 * 4 * u * (1 - u), zc + 0.07); Z.L.ampoule(st, q[0], q[1], q[2], MULTI[k % 5], 0.1, 0.9); }
    } else if (!m.creux) {
      // la porte (1,15 x 2,25 m) : une couronne, ou une branche de sapin au-dessus, ou les deux
      const q = h(1);
      if (q < 0.8) { const c = couronne(0.24); for (const g of c) { deplacer(g, m.xp, 1.66, m.d / 2 + 0.13); Lm.push(g); } }
      if (q > 0.55) { festons(Lm, m.xp - 0.75, m.xp + 0.75, 2.56, m.d / 2 + 0.1, 0.75, 0.05); }
    }
    if (Lm.length) poser(Lm, m.x, m.z, m.rot, Z.D[st], m.y);
    // les glaçons, sous le bord du toit des maisons du bourg, côté façade (Z.G : en tête du maillage des détails, montrés
    // quand la neige tient)
    if (!m.surZ && m.zone === 'bourg') for (let lx = -m.w / 2 + 0.3; lx < m.w / 2 - 0.3; lx += 0.24) {
      const q = hache(lx * 7.3 + m.x, m.z + lx * 1.7);
      if (q > 0.5) continue;
      const len = 0.14 + 0.5 * q * (0.5 + hache(lx, m.x)), [gx, gy, gz] = pt(m, lx, m.h - 0.02, m.d / 2 + 0.42);
      Z.G.push(ty(C(0.028, 0, len, 3, GLACE, gx, gy - len / 2, gz, 'y', q * 6, 0), T.vitre));
    }
    // le bord du toit : sur la place et à la mairie, un rideau de lumière ; ailleurs, une maison sur trois, une ligne
    if (!m.surZ) {
      const [a, b] = egout(m);
      if (place) rideau(Z, st, a, b);
      else if (rueP || m.zone === 'domaine') ligne(Z, st, a, b, [CHAUD]);
      else if (h(2) < (m.zone === 'chateau' ? 0.5 : 0.38)) ligne(Z, st, a, b, h(3) < 0.4 ? MULTI : h(3) < 0.7 ? [CHAUD] : [FROID]);
    }
  }
  // (la mairie : une étoile de lumière entre ses fenêtres de l'étage, une branche de sapin sur sa porte)
  {
    const m = lesMaisons.find(q => q.x === 95 && q.z === -87), Z = zone('bourg');
    for (const sx of [-3.5, 3.5]) {
      const o = pt(m, sx, 6.0, m.d / 2 + 0.12);
      for (let i = 0; i < 10; i++) {
        const a0 = Math.PI / 2 + i * Math.PI / 5, a1 = a0 + Math.PI / 5, r0 = i % 2 ? 0.3 : 0.7, r1 = i % 2 ? 0.7 : 0.3;
        for (let k = 0; k < 3; k++) { const t = (k + 0.5) / 3, u = Math.cos(a0) * r0 * (1 - t) + Math.cos(a1) * r1 * t, v = Math.sin(a0) * r0 * (1 - t) + Math.sin(a1) * r1 * t; Z.L.ampoule(2, o[0] + u, o[1] + v, o[2], L_OR, 0.12); }
      }
    }
  }

  /* ------------------------------------------------------------ le bourg : la place, les rues */
  const BG = zone('bourg');
  // le grand sapin de la place : dans la boucle à sens unique, à l'ouest de la fontaine (à 3,4 m d'elle), sa barrière à
  // plus de 2 m de l'axe de la boucle (elle passe au sud-ouest et à l'ouest : 4,4 m du tronc) et à 1,5 m du chemin des
  // écoliers qui traverse la place en biais (banc noel) ; son bac, sa barrière basse, ses cadeaux
  const SAPIN = { x: 88.0, z: -44.0, h: 9.4 };
  {
    const { x, z } = SAPIN, c = 1.45;
    sapin(BG, 1, x, z, SAPIN.h, { bac: true, n: 9, R: 1.8, pied: 1.0, boules: 74, lumieres: 250, tours: 5.2 });
    cadeaux(BG, 1, x, z, 1.02, 7);
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) BG.E[1].push(B(0.09, 0.62, 0.09, BOIS2, x + sx * c, 0.31, z + sz * c));
    for (const yy of [0.28, 0.52]) { BG.E[1].push(B(2 * c, 0.06, 0.05, BOIS3, x, yy, z - c), B(2 * c, 0.06, 0.05, BOIS3, x, yy, z + c), B(0.05, 0.06, 2 * c, BOIS3, x - c, yy, z), B(0.05, 0.06, 2 * c, BOIS3, x + c, yy, z)); }
    SAPIN.boite = boite(1, x - c - 0.05, z - c - 0.05, x + c + 0.05, z + c + 0.05, 'sapin');
    contact.jupe(x - 0.8, z - 0.8, x + 0.8, z + 0.8, 1.6, 0.42);
  }
  // la départementale : neuf guirlandes d'une façade à l'autre (rangée nord, rangée sud), une étoile, un flocon, tour à tour
  const TRAVEES = [];
  yield;
  {
    const N = lesMaisons.filter(m => m.zone === 'bourg' && Math.abs(m.z + 2.75) < 0.5 && m.rot === 0), Sd = lesMaisons.filter(m => m.zone === 'bourg' && Math.abs(m.z - 22.75) < 0.5);
    const sur = (l, x) => l.find(m => Math.abs(x - m.x) < m.w / 2 - 0.4);
    [[37, 37], [46, 44], [55, 55], [62.6, 63.8], [80, 80.5], [105.3, 104], [113, 113], [126, 126], [139, 139]].forEach(([xn, xs], i) => {
      const mn = sur(N, xn), ms = sur(Sd, xs);
      if (!mn || !ms) return;
      const y = Math.min(mn.h, ms.h) - 0.12, a = [xn, y, mn.z + mn.d / 2 + (mn.vitrine ? 0.5 : 0.06)], b = [xs, y, ms.z - ms.d / 2 - (ms.vitrine ? 0.5 : 0.06)];
      travee(BG, 1, a, b, 0.3, i % 2 ? 'flocon' : 'etoile', 0.7);
      TRAVEES.push([a, b, y - 0.3 - 0.7]);
    });
    // la rue de la place : quatre guirlandes plus courtes, d'une maison à celle d'en face
    [-11.2, -16.4, -22, -26.6].forEach((z, i) => {
      const y = 7.1, a = [90.06, y, z], b = [99.94, y, z];
      travee(BG, 1, a, b, 0.25, i % 2 ? 'etoile' : 'flocon', 0.55);
      TRAVEES.push([a, b, y - 0.25 - 0.55]);
    });
  }
  // la banderole, à l'entrée de la rue de la place, lisible des deux côtés : son fil, ses deux pans, ses lumières
  const BANDEROLE = { x: 95, y: 6.25, z: -9.75, w: 6.4, h: 0.86 };
  {
    const { x, y, z, w, h } = BANDEROLE, ya = 7.15;
    for (const rot of [0, Math.PI]) enseigne('JOYEUSES FÊTES', { x, z: z + (rot ? -0.012 : 0.012), rot }, y, w, h, '#9c1c26', '#f6e7c1', '#d9a531');
    BG.E[1].push(fil([90.06, ya, z], [x - w / 2, y + h / 2, z], 0.014, FIL), fil([99.94, ya, z], [x + w / 2, y + h / 2, z], 0.014, FIL), fil([90.06, ya - 1.2, z], [x - w / 2, y - h / 2, z], 0.01, FIL), fil([99.94, ya - 1.2, z], [x + w / 2, y - h / 2, z], 0.01, FIL));
    ligne(BG, 1, [x - w / 2, y + h / 2 + 0.06, z], [x + w / 2, y + h / 2 + 0.06, z], [CHAUD], 0.3);
    ligne(BG, 1, [x - w / 2, y - h / 2 - 0.06, z], [x + w / 2, y - h / 2 - 0.06, z], [CHAUD], 0.3);
    TRAVEES.push([[90.06, ya, z], [99.94, ya, z], y - h / 2 - 0.1]);
  }
  // les deux ifs taillés de l'église (eglise.js : un cône de 3,6 m), enguirlandés
  for (const s of [-1, 1]) {
    const x = 114.2, z = -52 + s * 5.6;
    for (let k = 0; k < 64; k++) { const u = (k + 0.5) / 64, y = 0.5 + 3.3 * (1 - u), r = 0.07 + 1.12 * (3.95 - y) / 3.6, a = u ** 0.7 * 5.5 * 6.2832 + s; BG.L.ampoule(2, x + Math.cos(a) * r, y, z + Math.sin(a) * r, CHAUD, 0.13); }
    BG.L.ampoule(2, x, 4.02, z, L_OR, 0.42, 0.8);
  }

  // le marché de Noël : deux chalets de bois, fermés, de part et d'autre de la rue de la mairie (sur l'herbe, hors de la
  // chaussée et des pavés de la place), tournés vers la place
  const CHALETS = [{ x: 90.15, z: -65.7 }, { x: 100.2, z: -65.7 }];
  for (const [i, ch] of CHALETS.entries()) {
    const w = 2.8, d = 2.1, hm = 2.15, Lc = [], zf = d / 2;
    Lc.push(B(w + 0.1, 0.12, d + 0.1, BOIS2, 0, 0.06, 0), ty(B(w, hm, d, BOIS, 0, 0.12 + hm / 2, 0), T.bois));
    for (const sx of [-1, 1]) Lc.push(B(0.12, hm, 0.12, BOIS2, sx * (w / 2 - 0.03), 0.12 + hm / 2, zf + 0.02));
    // le volet du comptoir, rabattu et fermé : ses planches, ses deux barres ; la tablette ; l'ardoise
    Lc.push(ty(B(w - 0.5, 1.05, 0.05, BOIS3, 0, 1.52, zf + 0.03), T.bois), B(w - 0.5, 0.07, 0.03, BOIS2, 0, 1.2, zf + 0.065), B(w - 0.5, 0.07, 0.03, BOIS2, 0, 1.85, zf + 0.065), B(w - 0.3, 0.06, 0.3, BOIS2, 0, 0.96, zf + 0.15));
    Lc.push(ty(B(0.9, 0.5, 0.03, '#2b2f33', i ? 0.7 : -0.7, 0.55, zf + 0.03), T.lisse), ty(B(0.96, 0.56, 0.02, BOIS3, i ? 0.7 : -0.7, 0.55, zf + 0.02), T.bois));
    Lc.push(...toit(w, d, 0.85, BOIS2, 0, 0.12 + hm, 0, true, { mur: BOIS, egout: 0.28, rive: 0.3, ep: 0.09 }).map(g => ty(g, T.bois)));
    for (const g of couronne(0.2)) { deplacer(g, 0, 2.52, zf + 0.34); Lc.push(g); }
    festons(Lc, -w / 2 + 0.1, w / 2 - 0.1, 2.2, zf + 0.12, 0.65, 0.05);
    const et = etoile(0.2, 0.085, 0.04, OR); deplacer(et, 0, 0.12 + hm + 0.85 + 0.2, zf + 0.3); Lc.push(et);
    poser(Lc, ch.x, ch.z, 0, BG.E[2], sol(ch.x, ch.z));
    // les lumières : les deux rives du pignon, le bord du comptoir
    const y0 = sol(ch.x, ch.z) + 0.12 + hm, zl = ch.z + zf + 0.33;
    ligne(BG, 2, [ch.x - w / 2 - 0.25, y0 - 0.03, zl], [ch.x, y0 + 0.85 + 0.06, zl], [CHAUD], 0.2);
    ligne(BG, 2, [ch.x + w / 2 + 0.25, y0 - 0.03, zl], [ch.x, y0 + 0.85 + 0.06, zl], [CHAUD], 0.2);
    BG.L.ampoule(2, ch.x, y0 + 1.05, zl, L_OR, 0.4, 0.8);
    BG.L.tache(2, ch.x, sol(ch.x, ch.z) + 0.1, ch.z + 1.9, CHAUD, 2.4, 0.22);
    ch.boite = boite(2, ch.x - w / 2 - 0.1, ch.z - d / 2 - 0.1, ch.x + w / 2 + 0.1, ch.z + d / 2 + 0.36, 'chalet');
    sansHerbe.push([ch.x - w / 2 - 0.35, ch.z - d / 2 - 0.35, ch.x + w / 2 + 0.35, ch.z + d / 2 + 0.6]);
  }
  // le sapin de l'école, dans sa cour, près de la grille (on le voit de la place) ; l'enceinte est déjà une boîte
  const ECOLE = { sapin: { x: 115.7, z: -35.9, h: 3.4 } };
  sapin(BG, 2, ECOLE.sapin.x, ECOLE.sapin.z, ECOLE.sapin.h, { n: 5, boules: 26, lumieres: 70, tours: 3 });
  cadeaux(BG, 2, ECOLE.sapin.x, ECOLE.sapin.z, 0.6, 3);

  /* ------------------------------------------------------------ le domaine (le portail, le chai) */
  {
    const Z = zone('domaine'), Zp = -33.5;
    // l'arche du portail (monde.js : une demi-ellipse, 3,2 m par 1,35 m, à 5,45 m) soulignée de lumières ; les montants
    for (let i = 0; i <= 34; i++) { const t = Math.PI * (1 - i / 34); Z.L.ampoule(3, -90 + 3.2 * Math.cos(t), 5.45 + 1.35 * Math.sin(t), Zp, CHAUD, 0.13); }
    for (const s of [-1, 1]) for (let y = 2.95; y < 5.4; y += 0.3) Z.L.ampoule(3, -90 + s * 3.0, y, Zp, CHAUD, 0.12);
    // une couronne sur chaque pilier, des deux côtés
    for (const x of [-93, -87]) for (const s of [-1, 1]) {
      const c = couronne(0.27);
      for (const g of c) { if (s < 0) tournerY(g, Math.PI); deplacer(g, x, 1.85, Zp + s * 0.43); Z.D[3].push(g); }
    }
    // le chai (façade vers l'ouest, x = -76, de z = -65 à -39, égout à 6,2 m) : un rideau de lumière au bord du toit
    rideau(Z, 3, [-76.45, 6.1, -64.8], [-76.45, 6.1, -39.2], CHAUD, 0.34);
  }
  /* ------------------------------------------------------------ la coopérative : le bord du toit du caveau, au nord */
  {
    // (son auvent : cooperative.js, une dalle de 2,2 m devant la vitrine, son dessous à 3,81 m)
    const Z = zone('coop'), y = K.coop.y + 3.78, z = K.coop.z0 - 2.14;
    rideau(Z, 3, [K.coop.x0 - 0.5, y, z], [K.coop.x1 + 0.5, y, z], FROID, 0.32);
  }
  /* ------------------------------------------------------------ le château illuminé : une couronne de lumières au cordon
     de mâchicoulis de chacune de ses six tours (monde.js, chateau : x, z, rayon, hauteur dans son repère), le mur de la cour */
  {
    const Z = zone('chateau'), CH = K.chateau;
    for (const [x, z, r, h] of [[-15, 11.5, 3.9, 17.5], [15, 11.5, 3.9, 17.5], [12.5, -14.5, 2.5, 12.5], [-12.5, -14.5, 2.5, 12.5], [3.3, -14.8, 1.75, 8.2], [-3.3, -14.8, 1.75, 8.2]]) {
      const n = Math.round(6.2832 * (r + 0.55) / 0.42);
      for (let k = 0; k < n; k++) { const a = k / n * 6.2832; Z.L.ampoule(3, CH.x + x + Math.sin(a) * (r + 0.58), CH.y + h - 0.62, CH.z + z + Math.cos(a) * (r + 0.58), CHAUD, 0.15); }
      Z.L.tache(3, CH.x + x, sol(CH.x + x, CH.z + z - r - 1.2) + 0.12, CH.z + z - r - 1.2, CHAUD, r + 2.2, 0.2);
    }
    for (const s of [-1, 1]) ligne(Z, 3, [CH.x + s * 5.1, CH.y + 3.52, CH.z - 14.45], [CH.x + s * 10, CH.y + 3.52, CH.z - 14.45], [CHAUD], 0.4);
  }

  /* ------------------------------------------------------------ les maillages */
  const zones = {};
  yield;
  for (const Z of Object.values(ZONES)) {
    const z = zones[Z.nom] = { nom: Z.nom, ess: null, det: null, lum: null };
    const monter = (listes, nom, ombre) => {
      const G = [], fins = []; let s = 0;
      for (const l of listes) { if (l.length) { const g = indexer(fusion(l), true); G.push(g); s += g.index.count; } fins.push(s); }
      if (!G.length) return null;
      const geo = G.length > 1 ? fusion(G) : G[0];
      geo.computeBoundingBox(); geo.computeBoundingSphere();
      const m = new THREE.Mesh(geo, MAT);
      m.castShadow = ombre; m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = nom; m.userData.plages = fins;
      scene.add(m);
      if (ombre) porteurs.push(porteur(m, geo.boundingBox));
      return m;
    };
    z.ess = monter(Z.E, 'Noël, ' + Z.nom, true);
    // (les détails : en tête, les glaçons, hors de la plage de dessin tant que la neige ne tient pas : userData.tete)
    z.det = monter([Z.G, ...Z.D.slice(1)], 'Noël, ' + Z.nom + ' (détails)', false);
    if (z.det) z.det.userData.tete = z.det.userData.plages[0];
    z.lum = Z.L.maillage('Noël, ' + Z.nom + ' (lumières)');
    if (z.lum) scene.add(z.lum);
    z.boite = new THREE.Box3();
    for (const m of [z.ess, z.det, z.lum]) if (m) z.boite.union(m.geometry.boundingBox);
    z.ampoules = Z.L.n;
  }

  /* ------------------------------------------------------------ la vie du décor */
  let etape = 0, faible = false, forcee = 0, allumeForce = null, glace = false;
  const voir = (m, e) => { if (!m) return; const d = glace ? 0 : m.userData.tete || 0; m.geometry.setDrawRange(d, m.userData.plages[e] - d); };
  function monterEtape(e) {
    etape = e;
    for (const z of Object.values(zones)) { voir(z.ess, e); voir(z.det, e); voir(z.lum, e); }
    for (const f of boites) {
      if (!f.b) continue;
      const la = f.st <= e;
      if (la !== f.la) { f.la = la; if (la) col.remettre(f.b); else col.retirer(f.b); }
    }
  }
  const noel = {
    lieux: { sapin: SAPIN, chalets: CHALETS, travees: TRAVEES, banderole: BANDEROLE, ecole: ECOLE, boites, maisons: lesMaisons, zones },
    uni: UNI_NOEL, etapeA, allumeA,
    get etape() { return etape; }, get glace() { return glace; },
    // (essais) l'étape imposée (0 : celle du jour), les lumières imposées (null : celles de l'heure)
    forcer(e = 0) { forcee = e; }, allumer(k = null) { allumeForce = k; },
    // le palier : au palier faible, l'essentiel et les lumières, pas les détails
    regler(q) { faible = !!q.bas; },
    // À chaque image. c : { minutes, camera, hauteur (de l'image, en pixels), sansVue (dans une pièce d'où l'on ne voit
    // pas dehors), loin (jusqu'où la caméra dessine), brume ([début, fin]) }
    maj(c) {
      const e = forcee || etapeA(c.minutes), g = ETAT.neige > 0.45;
      if (e !== etape || g !== glace) { glace = g; monterEtape(e); }
      const k = allumeForce ?? allumeA(c.minutes, UNI.uNuit.value), cam = c.camera;
      UNI_NOEL.uAllume.value = k;
      UNI_NOEL.uVue.value = c.hauteur * 0.5 * cam.projectionMatrix.elements[5];
      if (c.brume) UNI_NOEL.uBrume.value.set(c.brume[0] * 1.2, c.brume[1] * 1.5);
      const px = cam.position.x, py = cam.position.y, pz = cam.position.z;
      for (const z of Object.values(zones)) {
        const b = z.boite, d = Math.hypot(Math.max(b.min.x - px, 0, px - b.max.x), Math.max(b.min.y - py, 0, py - b.max.y), Math.max(b.min.z - pz, 0, pz - b.max.z));
        const vu = !c.sansVue && d < c.loin;
        if (z.ess) z.ess.visible = vu;
        if (z.det) { const v = vu && !faible && d < 75 && z.det.geometry.drawRange.count !== 0; if (faible || c.sansVue) z.det.visible = v; else lod.montrer(z.det, v); } // (en fondu : lod.js)
        // (les lumières : jusqu'où la brume les laisse voir, uBrume)
        if (z.lum) z.lum.visible = vu && k > 0.01 && z.lum.userData.plages[etape] > 0 && d < UNI_NOEL.uBrume.value.y + 8;
        if (z.ess && z.ess.userData.plages[etape] === 0) z.ess.visible = false;
      }
    },
  };
  return noel;
}
