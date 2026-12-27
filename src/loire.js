// La Loire, la varenne et la levée (Teddy, 27/12/2026 : « y'a la Loire qui passe sur la Map quelque part, obligatoire ça. Si tu
// peux ajouter une levée avec une route à l'ancienne et des maisons qui jouxtent cette route aussi, ça fera la ville de bord de
// loire parfaite. Les caves de Tuffeau seront à créer un peu partout et des maisons blanches aussi »). Tout le sud de la ville,
// d'ouest en est :
//
// - la varenne, à plat : des prés, des vergers, les jardins des maisons ;
// - la levée (relief.js LEVEE, LIT : le terrain et ses arêtes), haute de 4,4 m, et sa route à l'ancienne : l'enrobé clair usé
//   entre deux rives pavées, les bornes de pierre, les platanes, les réverbères ; elle boucle avec la ville par trois rampes
//   pavées, entre leurs murs : la rue des Carriers, la rue des Vendangeurs prolongée, la rocade ;
// - les maisons blanches contre elle, côté ville : le rez-de-chaussée en bas, dans la varenne, l'étage de plain-pied avec la
//   route ; le Relais des Mariniers, la maison du passeur, les repères de crue gravés (ni date ni hauteur) ;
// - le port : le perré, la cale pavée, les escaliers, les bateaux de Loire (toues cabanées, gabare, fûtreaux) ;
// - la Loire : une seule matière (MAT_LOIRE), son courant, le ciel de l'heure (les uniformes de ciel.js), la rive d'en face
//   reflétée par calcul (ni miroir ni passe de plus) ; les bancs de sable, l'île, les épis ;
// - la rive d'en face, un décor : la falaise de tuffeau, ses maisons blanches, le bois au-dessus.
//
// construireLoire(K) (monde.js, à la suite des quartiers) : les outils de faubourgs.js (outilsQuartier), son propre tirage au
// sort, ce qu'on renverse au rang 15 du registre. Rend { lieux (lieux.loire), reseau, groupes }. PLACES_CAVES : où creuser les
// caves de tuffeau (caves.js). VieLoire (main.js) : les bateaux qui dansent, la gerbe d'eau et le frein de qui entre dans le
// fleuve. Des noms inventés pour le village ; aucun fait, aucune date, aucune hauteur de crue.
import * as THREE from 'three';
import { B, C, S, teinter, deplacer, tournerY, toit, fusion, indexer, T, MAT, MAT_SOL, UNI, BRUIT, SOLEIL, GLSL_BRUME, icosa } from './modeles.js';
import { Atelier } from './engins.js';
import { dalle, terrain, LEVEE, LIT, SOLS_L, zLevee, zGreve, zGue, yRampe, falaiseE, falaiseS, profondeur } from './relief.js';
import { hasard } from './outils.js';
import { lod } from './lod.js';
import { plaque4 } from './hameaux.js';
import { outilsQuartier, MURS, PLAQUE } from './faubourgs.js';

const { TUF, PIERRE, APPUI, MOELLONS, NEUFS, ARD, VITRE, ENR, GRAV, GRAV2, PAVE, TERRE, BOIS, BOIS2, BOIS_CLAIR, FER, HAIE } = MURS;
const CHAUX = '#f1ebdf', BLANC = '#efe7d6', TAILLE = '#efe6d3', PAVES = '#a89c88', CLAIR = '#8f8a80', SABLE = '#d9c79c', SABLE_H = '#a8946c', HERBE = '#87994c', GOUDRON = '#2f2a26';
export const NOMS = { quartier: 'La Levée', route: 'Route de la Levée', cale: 'La cale du Passeur', port: 'Le port des Mariniers', loire: 'La Loire', relais: 'Au Relais des Mariniers', passeur: 'La maison du Passeur', varenne: 'La Varenne', rampeO: 'Rampe des Carriers', rampeC: 'Rampe des Mariniers', rampeE: 'Rampe du Château d\'Eau' };

/* Où creuser les caves (caves.js, l'autre lot) : x, y (le seuil), z (le nu de la roche), cap (la direction de l'ouverture : PI
   vers le nord, 0 vers le sud), large (la place). Neuf sur la falaise d'en face, quatre au pied du coteau de l'est, où l'on va. */
const MODELES_S = ['muree', 'vigneron', 'troglo', 'troglo', 'vigneron', 'fronton', 'muree', 'fronton', 'vigneron'], MODELES_E = ['vigneron', 'fronton', 'muree', 'troglo']; // (les modèles : caves.js ; roche : la falaise est déjà là)
export const PLACES_CAVES = [
  ...[[-168, 6], [-121, 5], [-83, 7], [-36, 6], [4, 5], [52, 7], [93, 5], [137, 6], [184, 5]].map(([x, large], i) => ({ modele: MODELES_S[i], roche: false, decor: true, x, y: 1.3, z: +(zLevee(x) + LIT.vF + 0.1).toFixed(2), cap: Math.PI, large })),
  ...[[224, 5], [246, 6], [270, 5], [294, 6]].map(([x, large], i) => ({ modele: MODELES_E[i], roche: false, x, y: 0.5, z: LIT.zE + 0.7, cap: 0, large })),
];

/* ---------------------------------------------------------------- le terrain (les triangles mêmes de relief.js, terrainL) */
// les lignes de LIT (relief.js), par leur numéro
const L_ZE = 8, L_TETE = 14, L_R0 = 15, L_R1 = 18, L_TS = 19, L_PIED = 20, L_EAU = 22, L_RIVE = 28, L_F0 = 29, L_F1 = 30, L_BOIS = 31;
function terrainLoire(scene, ORDRE) {
  const { X, Z, H, nc, nl } = LIT, P = LEVEE, cale = P.cale, dans = (x, a, b) => x > a && x < b;
  const lg = new THREE.Color(), blocs = [];
  const dy = (c, k) => (k === 0 || k === nl - 1 || c === 0 || c === nc - 1 ? -0.02 : 0);
  // la couleur et la matière d'une maille ; dur : la pierre et les chaussées (MAT, à facettes), sinon le sol (MAT_SOL, lissé)
  const genre = (x, k) => {
    const rampe = P.rampes.some(r => Math.abs(x - r) < P.rampe), mur = P.rampes.some(r => Math.abs(x - r) > P.rampe && Math.abs(x - r) < P.rampe + 0.4), bouche = P.rampes.some(r => Math.abs(x - r) < 9.5), route = dans(x, P.x0 - 5, P.x1 + 5);
    if (k >= 1 && k < L_R0 && rampe) return [PAVES, T.petitsPaves, true];
    if (k >= 1 && k < L_TETE && mur) return [MOELLONS[0], T.moellon, true];
    if (k === L_TETE) return bouche ? [GRAV2, T.gravier, true] : dans(x, -152, 150) ? [PAVE, T.gravier, true] : [HERBE, T.herbe];
    if (k === L_R0 + 1) return route ? [CLAIR, T.enrobe, true] : [GRAV2, T.gravier, true];
    if (k === L_R0 || k === L_R0 + 2) return route ? [PAVES, T.petitsPaves, true] : [HERBE, T.herbe];
    if (x > cale.x0 && x < cale.x1 && k >= L_R1 && k < 26) return k === L_R1 ? [PAVES, T.petitsPaves, true] : [PAVE, T.paves, true];
    if ((dans(x, cale.x0 - 0.4, cale.x0) || dans(x, cale.x1, cale.x1 + 0.4)) && k > L_R1 && k < 26) return [MOELLONS[1], T.moellon, true];
    if (k === L_TS && dans(x, -64, 36)) return [MOELLONS[2], T.moellon, true]; // (le perré du port)
    if (k === L_R1 && dans(x, -64, 36)) return [GRAV2, T.gravier, true];
    if (k < L_ZE || (k >= L_ZE + 1 && k < L_PIED + 1)) return [HERBE, T.herbe];
    if (k === L_ZE) return falaiseE(x) > 1 ? [BLANC, T.pierre, true] : [HERBE, T.herbe];
    if (k === L_PIED + 1) return [SABLE, T.gravier];
    if (k < L_RIVE - 1) return [SABLE_H, T.gravier];
    if (k === L_RIVE - 1) return [SABLE, T.gravier];
    if (k === L_RIVE) return ['#7f9046', T.herbe];
    if (k === L_F0) return [BLANC, T.pierre, true];
    return ['#6f7a45', T.herbe];
  };
  // la normale lissée d'un sommet : la moyenne des mailles autour qui ne font pas d'arête avec la sienne
  const nMaille = new Float32Array((nc - 1) * (nl - 1) * 3);
  for (let c = 0; c < nc - 1; c++) for (let k = 0; k < nl - 1; k++) {
    const a = c * nl + k, b = a + nl, ux = X[c + 1] - X[c], uy = H[b + 1] - H[a], uz = Z[b + 1] - Z[a], vy = H[a + 1] - H[b], vz = Z[a + 1] - Z[b];
    let nx = uy * vz - uz * vy, ny = uz * -ux - ux * vz, nz = ux * vy + uy * ux; if (ny < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const l = Math.hypot(nx, ny, nz) || 1, i = (c * (nl - 1) + k) * 3; nMaille[i] = nx / l; nMaille[i + 1] = ny / l; nMaille[i + 2] = nz / l;
  }
  // (des blocs larges au loin, où l'on ne va pas ; la roche des deux falaises, 1 700 triangles, en un seul maillage)
  const BORDS = [-240, -70, 90, 260, Infinity], COUPE = [0, L_PIED + 2, nl - 1], morceaux = [];
  for (let c0 = 0; c0 < nc - 1;) {
    const bord = BORDS.find(b => b > X[c0] + 1); let c1 = c0 + 1; while (c1 < nc - 1 && X[c1] < bord) c1++;
    for (let q = 0; q < 2; q++) morceaux.push([c0, c1, COUPE[q], COUPE[q + 1], false]);
    c0 = c1;
  }
  morceaux.push([0, nc - 1, 0, nl - 1, true]);
  {
    for (const [c0, c1, k0, k1, dur] of morceaux) {
      const pos = [], nor = [], cols = [], types = [];
      for (let c = c0; c < c1; c++) for (let k = k0; k < k1; k++) {
        const x = (X[c] + X[c + 1]) / 2, [coul, ty, d = false] = genre(x, k); if (d !== dur) continue;
        lg.set(coul);
        const m = (c * (nl - 1) + k) * 3, sommet = (ci, ki) => {
          const i = ci * nl + ki; let nx = 0, ny = 0, nz = 0;
          for (const [a, b] of [[ci - 1, ki - 1], [ci, ki - 1], [ci - 1, ki], [ci, ki]]) { if (a < 0 || b < 0 || a >= nc - 1 || b >= nl - 1) continue; const j = (a * (nl - 1) + b) * 3; if (nMaille[j] * nMaille[m] + nMaille[j + 1] * nMaille[m + 1] + nMaille[j + 2] * nMaille[m + 2] > 0.93) { nx += nMaille[j]; ny += nMaille[j + 1]; nz += nMaille[j + 2]; } }
          const l = Math.hypot(nx, ny, nz) || 1; pos.push(X[ci], H[i] + dy(ci, ki), Z[i]); nor.push(nx / l, ny / l, nz / l); cols.push(lg.r, lg.g, lg.b); types.push(ty);
        };
        sommet(c, k); sommet(c, k + 1); sommet(c + 1, k); sommet(c, k + 1); sommet(c + 1, k + 1); sommet(c + 1, k);
      }
      if (!pos.length) continue;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); g.setAttribute('aMat', new THREE.Float32BufferAttribute(types, 1)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, dur ? MAT : MAT_SOL); m.receiveShadow = true; m.renderOrder = ORDRE.sol; m.name = 'terrain'; m.matrixAutoUpdate = false; scene.add(m); blocs.push(m);
    }
  }
  return blocs;
}

/* ---------------------------------------------------------------- l'eau
   Une seule matière, sans miroir : les rides (deux lectures du bruit qui glissent vers l'aval, une troisième pour les veines du
   courant), le ciel que voit chaque ride (le dégradé et la brume de ciel.js : l'heure, la neige et la brume suivent toutes
   seules), et ce qu'elle voit en dessous de l'horizon : la falaise, le bois, la levée, les façades, les réverbères la nuit, par
   un calcul de hauteur. Le fond se voit au bord (aFond : la profondeur, aux sommets de relief.js). Au palier faible (uFin à 0),
   une lecture de moins. */
export function creerEau(ciel) {
  const U = { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uTemps: UNI.uTemps, uFin: UNI.uFin, tBruit: { value: BRUIT }, uDore: UNI.uDore };
  for (const k of ['uBrume', 'uMilieu', 'uZenith', 'uAstre', 'uMeteo', 'uNuit']) U[k] = ciel.U[k];
  return new THREE.ShaderMaterial({
    uniforms: U, fog: true, transparent: true,
    vertexShader: `attribute float aFond;
varying vec3 vP; varying float vFond;
#include <fog_pars_vertex>
void main() { vP = position; vFond = aFond; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`,
    fragmentShader: `varying vec3 vP; varying float vFond;
uniform float uTemps, uFin, uNuit, uDore;
uniform vec3 uBrume, uMilieu, uZenith, uAstre; uniform vec4 uMeteo; uniform sampler2D tBruit;
#include <common>
#include <fog_pars_fragment>
void main() {
  vec3 V = cameraPosition - vP; float dist = length(V); V /= dist;
  // les rides : de petites vagues couchées en travers du courant, qui s'aplatissent avec la distance
  vec2 p = vP.xz; float t = uTemps, loin = 1.0 / (1.0 + dist * 0.018);
  vec4 a = texture(tBruit, vec2((p.x + t * 0.55) * 0.55, p.y * 1.7) * 0.047);
  vec4 b = texture(tBruit, vec2((p.x + p.y * 0.35 + t * 0.8) * 0.62, p.y * 1.5 - p.x * 0.12) * 0.17);
  vec4 veine = texture(tBruit, vec2(p.x * 0.18 + t * 0.12, p.y) * 0.021);
  vec2 n = (vec2(a.r + b.a, a.a + b.r) - 1.0) * (0.05 + 0.10 * loin);
  if (uFin > 0.5) { vec4 c = texture(tBruit, vec2((p.x + t * 1.1) * 0.7, p.y * 1.4 + t * 0.1) * 0.41); n += (c.ra - 0.5) * 0.17 * loin * loin; }
  float calme = smoothstep(0.42, 0.62, veine.g); // (les nappes lisses entre les veines du courant)
  n *= mix(0.55, 1.15, calme);
  vec3 N = normalize(vec3(n.x, 1.0, n.y)), R = reflect(-V, N); R.y = abs(R.y) + 0.004;
  float lum = dot(uMilieu, vec3(0.3, 0.55, 0.15)), nuit = uNuit;
  // le ciel vu par la ride
  vec3 ciel = mix(mix(uBrume, uMilieu, smoothstep(0.0, 0.16, R.y)), uZenith, smoothstep(0.12, 0.8, R.y));
  ciel = mix(ciel, vec3(lum) * 1.12, 0.35 * smoothstep(0.35, 0.7, texture(tBruit, R.xz / (R.y + 0.25) * 0.11 + t * 0.002).g) * uMeteo.w);
  ciel = ciel * (1.0 + 0.9 * nuit) + vec3(0.012, 0.02, 0.042) * nuit; // (la nuit, le fleuve garde la clarté du ciel)
  // ce qu'elle voit de la rive : la hauteur où le rayon touche la falaise (au sud) ou la levée (au nord)
  float axe = 224.0 + 7.0 * sin(p.x / 150.0), dz = R.z > 0.0 ? axe + 118.0 - p.y : p.y - axe - 6.0, u = dz / max(abs(R.z), 0.02), hr = -1.0 + R.y * u, xr = p.x + R.x * u;
  float flou = 1.2 + dz * 0.045;
  if (R.z > 0.0) {
    float hf = 13.0 + 2.2 * sin(xr / 47.0 + 1.0), roche = smoothstep(1.2 - flou, 2.4 + flou, hr);
    vec3 rive = mix(vec3(0.20, 0.23, 0.12), vec3(0.80, 0.74, 0.62), roche);
    rive = mix(rive, vec3(0.17, 0.17, 0.12), smoothstep(hf - flou, hf + flou, hr));
    ciel = mix(ciel, rive * lum * 1.05, (1.0 - smoothstep(hf + 9.0, hf + 15.0, hr)) * 0.86 * (1.0 - smoothstep(330.0, 520.0, abs(xr))));
    // la nuit, les fenêtres des maisons d'en face
    float lf = abs(mod(xr + 60.0, 41.0) - 20.5); ciel += vec3(1.0, 0.6, 0.25) * nuit * smoothstep(3.0, 0.4, lf) * smoothstep(1.0, 3.0, hr) * smoothstep(11.0, 5.0, hr) * 0.32 * step(abs(xr), 230.0);
  } else {
    float ville = step(abs(xr), 150.0), ht = 4.4 + ville * smoothstep(-0.4, 0.3, sin(xr * 0.19) + 0.6 * sin(xr * 0.43)) * 5.5;
    vec3 rive = mix(vec3(0.19, 0.22, 0.11), vec3(0.72, 0.68, 0.58), smoothstep(4.0, 5.2, hr));
    ciel = mix(ciel, rive * lum, (1.0 - smoothstep(ht - flou, ht + flou, hr)) * 0.8);
    // la nuit, la traînée des réverbères
    float lx = abs(mod(xr + 13.0, 26.0) - 13.0);
    ciel += vec3(1.0, 0.66, 0.3) * ville * nuit * smoothstep(2.4, 0.0, lx) * smoothstep(1.0, 6.0, hr) * smoothstep(15.0, 8.0, hr) * 0.55;
  }
  float fr = 0.03 + 0.97 * pow(1.0 - max(dot(N, V), 0.0), 5.0); fr = min(fr * 1.25, 0.94);
  // l'eau elle-même : blonde sur le sable, verte et grise au large
  vec3 eau = mix(vec3(0.36, 0.31, 0.19), vec3(0.115, 0.15, 0.125), smoothstep(0.1, 1.5, vFond)) * (0.9 + 0.3 * veine.a) * lum;
  vec3 c = mix(eau, ciel, fr);
  // le soleil bas, puis la lune : un chemin de paillettes
  float jour = (1.0 - smoothstep(0.35, 0.6, nuit)) * uMeteo.y, k = max(dot(R, uAstre), 0.0), kl = max(dot(R, SOLEIL_DIR), 0.0);
  c += cl_lueur(uBrume) * (pow(k, 260.0) * 2.6 + pow(k, 28.0) * 0.16) * jour + vec3(0.55, 0.65, 0.9) * (pow(kl, 220.0) * 0.8 + pow(kl, 24.0) * 0.05) * smoothstep(0.5, 1.0, nuit) * uMeteo.y;
  // le liseré du bord
  float bord = smoothstep(0.09, 0.02, vFond + (a.r - 0.5) * 0.06); c = mix(c, vec3(0.85) * lum, bord * 0.35);
  gl_FragColor = vec4(c, smoothstep(0.0, 0.06, vFond) * mix(0.55, 1.0, smoothstep(0.05, 0.75, vFond + fr * 0.6)));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`,
  });
}
function eau(scene, ciel) {
  const { X, Z, H, nc, nl } = LIT, pos = [], fond = [], ix = [], k0 = L_EAU - 1, k1 = L_RIVE, n = k1 - k0 + 1;
  const cols = []; for (let c = 0; c < nc; c++) if (Math.abs(X[c]) < 620) cols.push(c);
  for (const c of cols) for (let k = k0; k <= k1; k++) { const i = c * nl + k; pos.push(X[c], LEVEE.eau, Z[i]); fond.push(LEVEE.eau - H[i]); }
  for (let a = 0; a < cols.length - 1; a++) for (let k = 0; k < n - 1; k++) { const i = a * n + k; ix.push(i, i + 1, i + n, i + 1, i + n + 1, i + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aFond', new THREE.Float32BufferAttribute(fond, 1)); g.setIndex(ix);
  g.computeBoundingSphere(); g.computeBoundingBox();
  const m = new THREE.Mesh(g, creerEau(ciel)); m.name = 'la Loire'; m.matrixAutoUpdate = false; m.renderOrder = 1; scene.add(m);
  return m;
}

/* ---------------------------------------------------------------- les bateaux de Loire : des coques à fond plat, l'avant relevé */
function coque(L, l, h, c, o = {}) {
  const at = new Atelier(), n = 10, S4 = [], dedans = o.dedans || '#7a5a3c';
  for (let k = 0; k <= n; k++) { const s = k / n * 2 - 1, e = Math.abs(s), w = l / 2 * (1 - 0.72 * e ** 2.8), r = (s > 0 ? 0.75 : 0.35) * Math.max(0, e - 0.5) ** 2 * 4 * h; S4.push([s * L / 2, w * 0.78, w, r, h + r * 0.8]); }
  for (let k = 0; k < n; k++) {
    const [z0, b0, w0, y0, h0] = S4[k], [z1, b1, w1, y1, h1] = S4[k + 1];
    for (const s of [-1, 1]) {
      at.quad([s * b0, y0, z0], [s * b1, y1, z1], [s * w1, h1, z1], [s * w0, h0, z0], c, T.bois, [s, 0.2, 0]);
      at.quad([s * (b0 - 0.05), y0 + 0.12, z0], [s * (b1 - 0.05), y1 + 0.12, z1], [s * (w1 - 0.07), h1, z1], [s * (w0 - 0.07), h0, z0], dedans, T.bois, [-s, 0.3, 0]);
      at.quad([s * w0, h0, z0], [s * w1, h1, z1], [s * (w1 - 0.1), h1, z1], [s * (w0 - 0.1), h0, z0], o.lisse || '#c9b48a', T.bois, [0, 1, 0]);
    }
    at.quad([-b0, y0 + 0.12, z0], [b0, y0 + 0.12, z0], [b1, y1 + 0.12, z1], [-b1, y1 + 0.12, z1], dedans, T.bois, [0, 1, 0]);
  }
  for (const k of [0, n]) { const [z, b, w, y, hh] = S4[k]; at.quad([-b, y, z], [b, y, z], [w, hh, z], [-w, hh, z], c, T.bois, [0, 0, k ? 1 : -1]); }
  return at.geos();
}
const bois = (g, c) => teinter(g, c, T.bois), feuillage = (g, c) => teinter(g, c, T.feuillage);
const banquettes = (G, zs, l, y) => { for (const z of zs) G.push(bois(B(l, 0.05, 0.3, '#a97b4f', 0, y, z), '#a97b4f')); };
function futreau(c = '#3f4a3a') { const G = coque(6.6, 1.5, 0.52, c); banquettes(G, [-1.8, 0.1, 1.7], 1.3, 0.4); G.push(bois(C(0.03, 0.03, 4.2, 5, '#b08a5e', 0.42, 0.56, 0.2, 'z'), '#b08a5e'), bois(B(0.16, 0.03, 0.7, '#b08a5e', 0.42, 0.56, 2.4), '#b08a5e')); return G; }
function toue(c = '#2f5d50', cab = '#e9e2cf') {
  const G = coque(10.6, 2.5, 0.75, GOUDRON, { lisse: c });
  G.push(bois(B(1.95, 1.35, 4.2, cab, 0, 1.2, -1.5), cab), ...toit(4.4, 1.95, 0.34, '#8a2e2a', 0, 1.88, -1.5, true, { mur: cab, egout: 0.16, rive: 0.14, ep: 0.06 }));
  for (const s of [-1, 1]) for (const z of [-2.7, -1.5, -0.3]) G.push(B(0.03, 0.5, 0.62, c, s * 0.98, 1.38, z), teinter(B(0.04, 0.38, 0.5, VITRE, s * 0.985, 1.38, z), VITRE, T.vitre));
  G.push(B(0.7, 1.15, 0.03, c, 0.25, 1.1, 0.61), C(0.06, 0.06, 0.8, 6, FER, -0.6, 2.5, -2.6), C(0.1, 0.1, 0.06, 6, FER, -0.6, 2.93, -2.6));
  banquettes(G, [2.0, 3.3], 1.9, 0.55); G.push(bois(B(0.1, 0.08, 3.6, '#5b3a2a', 0, 1.05, -5.4), '#5b3a2a'), bois(B(0.06, 1.0, 0.9, '#5b3a2a', 0, 0.5, -6.9), '#5b3a2a')); // (la barre et son safran, la piautre)
  G.push(C(0.2, 0.17, 0.3, 8, '#9a5a3e', 0.7, 0.98, 3.9), feuillage(S(0.24, '#4d6a34', 0.7, 1.24, 3.9), '#4d6a34'));
  return G;
}
function gabare() {
  const G = coque(17.5, 3.6, 1.15, GOUDRON, { lisse: '#c9b48a' });
  // le mât, la vergue, la grande voile carrée à demi carguée, la girouette (le guirouet), le haubanage
  G.push(bois(C(0.1, 0.17, 11.5, 8, '#a97b4f', 0, 6.2, 1.4), '#a97b4f'), bois(C(0.07, 0.07, 7.4, 6, '#a97b4f', 0, 10.4, 1.62, 'x'), '#a97b4f'));
  { const at = new Atelier(), nx = 8, ny = 5, q = (i, j) => { const u = i / nx * 2 - 1, v = j / ny; return [u * 3.4 * (1 - 0.05 * v), 10.3 - v * 4.6 + 0.42 * v * v * u * u, 1.7 + 0.95 * Math.sin(v * 2.6) * (1 - u * u * 0.8)]; };
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const Q = [q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)], cv = i % 2 ? '#e6dcc2' : '#ded2b4'; at.quad(...Q, cv, T.tissu, [0, 0, 1]); at.quad(...Q, cv, T.tissu, [0, 0, -1]); } G.push(...at.geos()); }
  G.push(B(0.5, 0.14, 0.02, '#b8202a', 0.28, 12.05, 1.4), B(0.3, 0.14, 0.02, '#f4f2ec', 0.66, 12.05, 1.4));
  G.push(bois(B(2.4, 1.2, 3.0, '#7a5a3c', 0, 1.7, -5.2), '#7a5a3c'), ...toit(3.2, 2.4, 0.4, ARD[0], 0, 2.3, -5.2, true, { mur: '#7a5a3c', egout: 0.12, rive: 0.1, ep: 0.06 }));
  G.push(bois(B(0.12, 0.1, 5.2, '#5b3a2a', 0, 1.9, -9.2), '#5b3a2a'), bois(B(0.08, 1.5, 1.7, '#5b3a2a', 0, 0.55, -10.4), '#5b3a2a'));
  // des barriques et des sacs au fond : le fret
  for (const [x, z] of [[-0.75, -1.8], [0.1, -1.8], [0.85, -1.8], [-0.35, -0.9], [0.5, -0.9]]) G.push(bois(C(0.31, 0.31, 0.85, 10, '#8a5a34', x, 0.62, z), '#8a5a34'), C(0.325, 0.325, 0.05, 10, '#6b6e75', x, 0.8, z), C(0.325, 0.325, 0.05, 10, '#6b6e75', x, 0.42, z));
  banquettes(G, [4.6, 6.2], 2.8, 0.85);
  return G;
}

/* ---------------------------------------------------------------- les panneaux et les enseignes (l'atlas, monde.js) */
const texte = (c, t, x, y, px, coul, police = 'Georgia, serif', gras = 'bold') => { c.fillStyle = coul; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${gras} ${px}px ${police}`; c.fillText(t, x, y); };
const PEINTE = (l1, l2, fond = '#e9e2cf', encre = '#2f4a6b') => (c, W, H) => { c.fillStyle = fond; c.fillRect(0, 0, W, H); texte(c, l1, W / 2, H * 0.3, H * 0.24, encre, 'Georgia, serif', 'italic'); texte(c, l2, W / 2, H * 0.68, H * 0.4, encre); };
const LIEU = nom => (c, W, H) => { c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, W, H); c.strokeStyle = '#1d1d1d'; c.lineWidth = H * 0.07; c.strokeRect(H * 0.07, H * 0.07, W - H * 0.14, H - H * 0.14); texte(c, nom, W / 2, H * 0.53, H * 0.42, '#1d1d1d', 'Arial, sans-serif'); };
const FLEUVE = (c, W, H) => { c.fillStyle = '#1f4e8c'; c.fillRect(0, 0, W, H); c.strokeStyle = '#f4f1ea'; c.lineWidth = 5; c.strokeRect(7, 7, W - 14, H - 14); texte(c, 'La Loire', W / 2, H * 0.4, H * 0.42, '#f4f1ea', 'Arial, sans-serif'); c.lineWidth = 4; c.beginPath(); for (let x = W * 0.2; x <= W * 0.8; x += 4) c.lineTo(x, H * 0.76 + Math.sin(x / 9) * 4); c.stroke(); };
// les repères de crue, gravés dans une pierre du relais : des traits et des mots, ni date ni hauteur
const CRUES = (c, W, H) => {
  c.fillStyle = '#e3dac6'; c.fillRect(0, 0, W, H); c.strokeStyle = '#a99a82'; c.lineWidth = 3; c.strokeRect(5, 5, W - 10, H - 10);
  const G = '#5a4c38'; texte(c, 'REPÈRES DE CRUE', W / 2, H * 0.075, W * 0.095, G);
  for (const [y, t] of [[0.2, 'la grande crue'], [0.39, 'crue de la débâcle'], [0.55, 'crue d\'automne'], [0.76, 'crue de printemps']]) { c.strokeStyle = G; c.lineWidth = 4; c.beginPath(); c.moveTo(W * 0.1, H * y); c.lineTo(W * 0.9, H * y); c.stroke(); c.beginPath(); c.moveTo(W * 0.1, H * y); c.lineTo(W * 0.17, H * (y - 0.022)); c.lineTo(W * 0.17, H * (y + 0.022)); c.fillStyle = G; c.fill(); texte(c, t, W * 0.54, H * (y + 0.05), W * 0.1, G, 'Georgia, serif', 'italic'); }
};

/* ---------------------------------------------------------------- la construction */
export function construireLoire(K) {
  const { scene, contact, atlas, plan, planter, ORDRE, ciel } = K;
  const lieux = { maisons: [], garees: [], flaques: [], noms: NOMS, mobilier: [], fenetres: [], reperes: [], vie: {}, plan: { LEVEE } }, reseau = [], { garees, vie: V } = lieux;
  const O = outilsQuartier(K, { rang: 15, graine: 271227, sols: SOLS_L, lieux, vie: {} });
  const { rr, zone, ouvrir, repere, mailler, boite, sansHerbe, sole, poserLogis, poubelle, boiteAuxLettres, corbeille, panneau, reverbere, couronne, lot, potager, abri, pioche, COUL_BOITES, bordure, fil } = O;
  const ZONES = [zone('La Levée, à l\'ouest'), zone('La Levée, le port'), zone('La Levée, à l\'est')];
  const Y = LEVEE.h, PI = Math.PI;
  let H = null;
  const oz = x => ouvrir(ZONES[H_(x)], H_(x)), H_ = x => (x < -56 ? 0 : x < 50 ? 1 : 2);
  const en = x => { H = oz(x); return H; };
  en(0);
  const blocs = terrainLoire(scene, ORDRE), fleuve = eau(scene, ciel);
  lieux.eau = fleuve; lieux.terrain = blocs;

  route();
  rampes();
  maisons();
  port();
  varenne();
  const bateaux = flotte();
  riveSud();
  carte();
  habitants();
  lieux.reseau0 = reseau;
  const groupes = mailler(ZONES);
  lieux.bateaux = bateaux;
  return { lieux, reseau, groupes };

  // un arbre à sa hauteur (les outils des quartiers plantent à zéro)
  function arbre(e, x, z, h, r, o = {}) { const y = terrain(x, z); planter(e, x, y, z, h, { R: r, ...o }); if (!o.loin || o.arrete) boite(x - 0.35, z - 0.35, x + 0.35, z + 0.35); if (Math.abs(x) < 340 && z < 340) plan.push({ t: 'a', x, z, r: r * 0.8 }); }

  /* ================================================================ la route de la levée : ce qui la borde
     (son enrobé, ses rives pavées : le terrain lui-même) */
  function route() {
    const libre = (x, m = 0) => LEVEE.rampes.every(r => Math.abs(x - r) > 8 + m) && (x < LEVEE.cale.x0 - 1.5 - m || x > LEVEE.cale.x1 + 1.5 + m);
    // côté fleuve : les bornes de pierre (là où il n'y a pas le parapet du port), les platanes, les réverbères
    for (let x = -176; x <= 172; x += 8) { if (x > -66 && x < 38) continue; en(x); const z = zLevee(x) + 3.35; H.G.push(C(0.15, 0.2, 0.75, 7, PIERRE, x, Y + 0.36, z), S(0.155, PIERRE, x, Y + 0.72, z, 1, 0.6, 1, 0)); boite(x - 0.2, z - 0.2, x + 0.2, z + 0.2, false, 0.8); }
    for (let x = -152, i = 0; x <= 156; x += 19, i++) { const xa = x + (rr() - 0.5) * 3; if (!libre(xa, 1) || [-52, 24, 96].some(e => Math.abs(xa - e) < 3.2)) continue; en(xa); arbre('platane', xa, zLevee(xa) + (xa > -66 && xa < 38 ? 3.2 : 5.2), 9.5 + rr() * 2, 3.4); }
    for (let k = -6; k <= 5; k++) { const x = k * 26 + (k ? 4 : 5.9); if (!libre(x)) continue; en(x); reverbere(x, zLevee(x) + 3.6, 0, -1, Y); /* contre le parapet : on fait demi-tour au large */ }
    // le parapet du port, ouvert à la cale et aux escaliers ; les bancs face au fleuve, à travers ses ouvertures
    const trous = [[-54, -50], [LEVEE.cale.x0 - 1.2, LEVEE.cale.x1 + 1.2], [22.4, 25.6]];
    for (let x = -64; x < 35.9; x += 4) for (const [a, b] of decoupe(x, x + 4, trous)) mur(a, b, 3.95, 4.3, 0.62);
    for (const x of [-58, -30, 9, 72, 112, -98]) { en(x); const z = zLevee(x) + 3.4; banc(x, z, Y); }
    for (const x of [-32, 12, 110]) { en(x); corbeille(x + 1.4, zLevee(x) + 3.3, Y); }
    // les escaliers vers l'eau : des marches de pierre dans le talus, entre deux limons
    for (const xe of [-52, 24, 96]) {
      en(xe); const z = zLevee(xe), n = 15, y1 = 0.2, pas = (LEVEE.pied - LEVEE.tete) / n;
      for (let k = 0; k < n; k++) { const y = Y - (k + 0.5) * (Y - y1) / n; H.G.push(B(2.4, 0.5, pas + 0.06, PIERRE, xe, y - 0.22 + 0.12, z + LEVEE.tete + (k + 0.5) * pas)); }
      for (const s of [-1, 1]) H.G.push(...plaque4([[xe + s * 1.45 - 0.2, Y + 0.32, z + LEVEE.tete - 0.1], [xe + s * 1.45 + 0.2, Y + 0.32, z + LEVEE.tete - 0.1], [xe + s * 1.45 + 0.2, y1 + 0.3, z + LEVEE.pied + 0.2], [xe + s * 1.45 - 0.2, y1 + 0.3, z + LEVEE.pied + 0.2]], 0.55, APPUI, T.pierre));
    }
    // les panneaux : le nom du fleuve en haut de la rampe des Mariniers, l'entrée du lieu-dit à chaque bout
    for (const [x, dessin, cap] of [[52.6, FLEUVE, -PI / 2 + 0.5], [LEVEE.x0 + 12, LIEU(NOMS.quartier), -PI / 2], [LEVEE.x1 - 12.5, LIEU(NOMS.quartier), PI / 2]]) {
      en(x); const z = zLevee(x) + (x > 0 && x < 100 ? 3.4 : cap < 0 ? 3.1 : -3.2); atlas.poser(320, 96, dessin, 1.7, 0.51, x + Math.sin(cap) * 0.05, Y + 1.9, z + Math.cos(cap) * 0.05, cap); const f = atlas.dernier;
      panneau(x, z, [f], B(0.07, 2.2, 0.07, '#8d9196', x, Y + 1.1, z), B(1.74, 0.55, 0.03, '#8d9196', x, Y + 1.9, z, cap));
    }
    // le réseau : un point tous les douze mètres, d'une rampe à l'autre
    const P = []; const xs = []; for (let x = LEVEE.x0; x <= LEVEE.x1; x += 12.5) xs.push(x); xs.push(LEVEE.rampes[1], LEVEE.x1, -8); xs.sort((a, b) => a - b);
    for (const x of xs) if (!P.length || x - P[P.length - 1][0] > 4 || LEVEE.rampes.includes(x)) { if (P.length && x - P[P.length - 1][0] <= 4) P.pop(); P.push([x, +zLevee(x).toFixed(2)]); }
    reseau.push({ cout: 1.12, points: P }); lieux.ligne = P;
    repere('levee', NOMS.quartier, 'quartier', -100, zLevee(-100)); repere('route-levee', NOMS.route, 'rue', 100, zLevee(100)); repere('loire', NOMS.loire, 'lieu', 72, zLevee(72));
    lieux.route = { P };
  }
  function decoupe(a, b, trous) { let l = [[a, b]]; for (const [t0, t1] of trous) l = l.flatMap(([u, v]) => (t1 <= u || t0 >= v ? [[u, v]] : [[u, t0], [t1, v]].filter(([p, q]) => q - p > 0.15))); return l; }
  // un parapet bas le long de la levée (de v0 à v1 de l'axe), qui suit sa courbe ; on l'enjambe
  function mur(a, b, v0, v1, h) {
    en((a + b) / 2); const za = zLevee(a), zb = zLevee(b), vm = (v0 + v1) / 2, y = Y;
    H.G.push(...plaque4([[a, y + h, za + v0], [b, y + h, zb + v0], [b, y + h, zb + v1], [a, y + h, za + v1]], h + 0.3, MOELLONS[0], T.moellon), ...plaque4([[a, y + h + 0.1, za + v0 - 0.05], [b, y + h + 0.1, zb + v0 - 0.05], [b, y + h + 0.1, zb + v1 + 0.05], [a, y + h + 0.1, za + v1 + 0.05]], 0.1, APPUI, T.pierre));
    boite(a, Math.min(za, zb) + v0, b, Math.max(za, zb) + v1, false, h + 0.1); void vm;
  }
  // un banc de pierre et de bois, face au fleuve
  function banc(x, z, y) {
    H.G.push(bois(B(1.8, 0.07, 0.46, BOIS_CLAIR, x, y + 0.46, z), BOIS_CLAIR), B(0.16, 0.43, 0.42, '#8f8a80', x - 0.68, y + 0.215, z), B(0.16, 0.43, 0.42, '#8f8a80', x + 0.68, y + 0.215, z), bois(B(1.8, 0.34, 0.05, BOIS_CLAIR, x, y + 0.8, z - 0.23), BOIS_CLAIR), B(0.06, 0.5, 0.06, FER, x - 0.68, y + 0.72, z - 0.25), B(0.06, 0.5, 0.06, FER, x + 0.68, y + 0.72, z - 0.25));
    boite(x - 0.9, z - 0.3, x + 0.9, z + 0.3); (V.bancs = V.bancs || []).push([x, z, 0]);
  }

  /* ================================================================ les trois rampes : pavées, entre deux murs, et leurs départs */
  function rampes() {
    for (const [i, xr] of LEVEE.rampes.entries()) {
      en(xr); const z1 = zLevee(xr) - LEVEE.tete - 4, R = LEVEE.rampe;
      let z0 = LEVEE.zR; while (yRampe(xr, z0) < 0.12) z0 += 0.5; if (i === 1) z0 = Math.max(z0, 161.4); // (au centre, les vestiaires du stade longent le bas de la rampe)
      for (const s of [-1, 1]) {
        const xa = xr + s * R, xb = xr + s * (R + 0.4), n = Math.ceil((z1 - z0) / 5);
        for (let k = 0; k < n; k++) {
          const a = z0 + (z1 - z0) * k / n, b = z0 + (z1 - z0) * (k + 1) / n, ya = yRampe(xr, a) + 0.7, yb = yRampe(xr, b) + 0.7, x0 = Math.min(xa, xb), x1 = Math.max(xa, xb);
          H.G.push(...plaque4([[x0, ya, a], [x1, ya, a], [x1, yb, b], [x0, yb, b]], Math.max(ya, yb) + 0.2, MOELLONS[i % 3], T.moellon), ...plaque4([[x0 - 0.05, ya + 0.1, a], [x1 + 0.05, ya + 0.1, a], [x1 + 0.05, yb + 0.1, b], [x0 - 0.05, yb + 0.1, b]], 0.1, APPUI, T.pierre));
          H.LO.push(...plaque4([[x0, ya, a], [x1, ya, a], [x1, yb, b], [x0, yb, b]], Math.max(ya, yb) + 0.2, MOELLONS[i % 3], T.moellon));
        }
        boite(Math.min(xa, xb), z0, Math.max(xa, xb), z1);
        // les deux piliers du pied, la borne du haut
        if (i !== 1) { H.G.push(B(0.62, 1.7, 0.62, TUF, xr + s * (R + 0.35), 0.8, z0 - 0.1), B(0.76, 0.12, 0.76, APPUI, xr + s * (R + 0.35), 1.7, z0 - 0.1), S(0.2, PIERRE, xr + s * (R + 0.35), 1.92, z0 - 0.1)); boite(xr + s * (R + 0.35) - 0.32, z0 - 0.42, xr + s * (R + 0.35) + 0.32, z0 + 0.22, true); }
        H.G.push(B(0.56, 1.25, 0.56, TUF, xr + s * (R + 0.3), Y + 0.6, z1), B(0.7, 0.1, 0.7, APPUI, xr + s * (R + 0.3), Y + 1.25, z1)); boite(xr + s * (R + 0.3) - 0.3, z1 - 0.3, xr + s * (R + 0.3) + 0.3, z1 + 0.3);
      }
      sansHerbe(xr - R - 0.6, 122, xr + R + 0.6, 183);
      const pl = [[xr, z0], [xr, zLevee(xr) - 1]]; plan.push({ t: 'l', pts: [[xr, LEVEE.zR - 8], ...pl], c: '#a89c88', w: 2 * R });
    }
    // à l'ouest : la rue des Carriers file tout droit à la place de tourner
    const [xo, xc, xe] = LEVEE.rampes; en(xo);
    sole(xo - 2.3, 125.6, xo + 2.3, LEVEE.zR + 0.1, ENR, 0.036, T.enrobe, 'asphalte');
    // au centre : de l'avenue à la rampe (services.js ouvre son trottoir)
    en(xc); sole(xc - 2.5, 141.0, xc + 2.5, LEVEE.zR + 0.1, PAVES, 0.04, T.petitsPaves, 'paves');
    // à l'est : de la rocade à la rampe
    en(xe); sole(xe - 2.5, 122.8, xe + 2.5, LEVEE.zR + 0.1, PAVES, 0.034, T.petitsPaves, 'paves');
    for (const s of [-1, 1]) { const at = new Atelier(); at.tri([xe + s * 2.5, 0.034, 128.8 - s * 1.7], [xe + s * 6.5, 0.034, 125.6 - s * 2.2], [xe + s * 2.5, 0.034, 132.8 - s * 1.7], PAVES, T.petitsPaves, [0, 1, 0]); H.S.push(...at.geos()); }
    // le réseau : un carrefour à chaque bout (monde.js : lieux.raccords, noeuds)
    const zt = x => +zLevee(x).toFixed(2), b = 7;
    reseau.push([[xo, 126], [xo, 138], [xo, 150], [xo, 180], [xo, zt(xo) - b], [xo, zt(xo)]], [[xc, 138], [xc, 143], [xc, 180], [xc, zt(xc) - b], [xc, zt(xc)]], [[xe, 124.6], [xe, 134], [xe, 150], [xe, 180], [xe, zt(xe) - b], [xe, zt(xe)]]);
    // (en haut, on entre sur la levée en biais, d'un côté ou de l'autre : la conduite assistée arrondit)
    lieux.biais = [];
    for (const [k, x] of [xo, xc, xe].entries()) for (const s of [-1, 1]) { if ((k === 0 && s < 0) || (k === 2 && s > 0)) continue; const x2 = x + s * b, z2 = zt(x2); reseau.push([[x, zt(x) - b], [x + s * 2.2, zt(x) - 2.4], [x2, z2]]); lieux.biais.push([+x2.toFixed(2), z2]); }
    // les plaques des rampes, à leur pied
    for (const [x, z, l1, l2, cap] of [[xo + 3.6, 146.6, 'RAMPE', 'DES CARRIERS', PI], [xc - 3.9, 142.6, 'RAMPE', 'DES MARINIERS', PI], [xe + 3.8, 141, 'RAMPE', 'DU CHÂTEAU D\'EAU', PI]]) { en(x); atlas.poser(256, 96, PLAQUE(l1, l2), 0.9, 0.32, x, 2.5, z - 0.03, cap); panneau(x, z, [atlas.dernier], B(0.06, 2.7, 0.06, '#8d9196', x, 1.35, z), B(0.92, 0.34, 0.03, '#8d9196', x, 2.5, z)); }
    repere('rampe-carriers', NOMS.rampeO, 'rue', xo, 176); repere('rampe-mariniers', NOMS.rampeC, 'rue', xc, 176); repere('rampe-chateau-eau', NOMS.rampeE, 'rue', xe, 176);
    // en haut, sur les places de tourner : des voitures garées le long du mur
    garees.push([xo + 6.2, zLevee(xo + 6.2) - 6.9, PI / 2, '#6c8f4e', Y], [xc - 6.6, zLevee(xc - 6.6) - 6.9, PI / 2, '#e9e6de', Y], [xc + 6.8, zLevee(xc + 6.8) - 6.9, -PI / 2, '#8a3a32', Y], [xe - 6.6, zLevee(xe - 6.6) - 6.9, PI / 2, '#3b5d7a', Y]);
  }

  /* ================================================================ les maisons de la levée
     Chacune a son plancher à la hauteur de la route et ses murs qui descendent dans la varenne : un étage de moins vu de la
     levée, un de plus vu des jardins. x, w, d, h (au-dessus de la route), r (le retrait), puis ce qui la distingue. */
  function maisons() {
    const VOL = ['#6f8f9a', '#4f6f5f', '#8e3a3a', '#8a8f9a', '#5d7d8f', '#b9b29c', '#3f5d7a', '#7a8f6a'];
    const M = [
      { id: 'levee-1', x: -147, w: 9.2, h: 3.0, mur: CHAUX, luc: [-2.2, 2.2] }, { id: 'levee-2', x: -133.5, w: 7.8, h: 5.6, mur: TUF, r: 0.5 },
      { id: 'levee-3', x: -117.5, w: 11, h: 3.2, mur: TUF, luc: [-3.4, 0, 3.4], r: 0.3 }, { id: 'levee-4', x: -107.6, w: 7.6, h: 5.4, mur: CHAUX, luc: [0] }, { id: 'levee-5', x: -98.6, w: 9, h: 3.0, mur: NEUFS[0], r: 0.7, luc: [-1.8] },
      { id: 'levee-6', x: -80.5, w: 12, h: 5.8, mur: TUF, luc: [-3.6, 3.6], r: 0.4 }, { id: 'levee-7', x: -66.4, w: 7.4, h: 3.0, mur: CHAUX, surZ: true },
      { id: 'levee-8', x: -46.5, w: 10, h: 5.5, mur: CHAUX, luc: [-2.4, 2.4], r: 0.3 }, { id: 'passeur', x: -33.4, w: 6.8, h: 2.9, mur: TUF, luc: [0], r: 0.6, volets: '#3f5d7a' },
      { id: 'relais', x: -9, w: 16.4, h: 6.1, mur: TUF, luc: [-5.4, 0, 5.4], volets: '#2f4a6b', croupe: true }, { id: 'levee-9', x: 5.4, w: 8.6, h: 3.1, mur: CHAUX, r: 0.5, luc: [-1.6, 1.9] },
      { id: 'levee-10', x: 15.2, w: 9.8, h: 5.6, mur: NEUFS[1] === '#ece2cc' ? CHAUX : TUF, r: 0.2 }, { id: 'levee-11', x: 27.6, w: 8.8, h: 3.0, mur: TUF, luc: [-2, 2], r: 0.8 },
      { id: 'levee-12', x: 60, w: 10.4, h: 3.2, mur: CHAUX, luc: [-3, 0, 3] }, { id: 'levee-13', x: 70.2, w: 7.8, h: 5.5, mur: TUF, r: 0.5, luc: [0] }, { id: 'levee-14', x: 87, w: 12.4, h: 5.9, mur: TUF, r: 0.3, luc: [-3.8, 3.8] },
      { id: 'levee-15', x: 104.5, w: 8.6, h: 3.0, mur: CHAUX, r: 0.8, luc: [-1.9, 1.9] }, { id: 'levee-16', x: 113.8, w: 8, h: 5.4, mur: NEUFS[2], surZ: true, r: 0.2 }, { id: 'levee-17', x: 131.5, w: 11, h: 3.1, mur: TUF, luc: [-3.2, 0.2, 3.4], r: 0.4 }, { id: 'levee-18', x: 144.4, w: 7.6, h: 3.0, mur: CHAUX, luc: [0], r: 0.6 },
    ];
    V.maisons = [];
    M.forEach((m, i) => {
      en(m.x); const r = m.r || 0, d = m.d || 8.9 + rr() * 0.6, zF = zLevee(m.x) - LEVEE.tete - 0.3 - r, z = zF - d / 2, vol = m.volets || VOL[i % VOL.length], { w, h } = m, deux = h > 4.5;
      const up = m.id === 'relais' ? 0 : m.surZ ? -w / 2 + 1.5 : [-1, 1, 0][i % 3] * (w / 2 - (w > 9 ? 3.2 : 1.6)), n = Math.max(2, Math.round(w / 2.7)), us = Array.from({ length: n }, (_, k) => -w / 2 + (k + 0.5) * w / n), kp = us.reduce((b, u, k) => (Math.abs(u - up) < Math.abs(us[b] - up) ? k : b), 0);
      const ouv = us.map((u, k) => ({ f: 'S', u, y: 1.72, t: k === kp ? 'p' : 'f' }));
      if (m.id === 'relais') ouv.pop(); // (la place de la pierre des crues)
      if (deux) for (const u of us) ouv.push({ f: 'S', u, y: 4.35, t: 'f' });
      const nn = Math.max(2, n - 1), un = Array.from({ length: nn }, (_, k) => -w / 2 + (k + 0.5) * w / nn);
      for (const u of un) { ouv.push({ f: 'N', u, y: 1.7, t: 'f' }); if (deux) ouv.push({ f: 'N', u, y: 4.35, t: 'f' }); }
      un.forEach((u, k) => { if (k) ouv.push({ f: 'N', u, y: -2.6, t: 'f' }); });
      if (rr() < 0.7) ouv.push({ f: 'E', u: (rr() - 0.5) * 2, y: 1.75, t: 'f' }); if (rr() < 0.7) ouv.push({ f: 'O', u: (rr() - 0.5) * 2, y: 1.75, t: 'f' });
      const cotes = rr() < 0.5 ? [[-w / 2 + 0.45, 0]] : [[w / 2 - 0.45, 0]]; if (w > 11) cotes.push([-cotes[0][0], 0]); if (m.surZ) cotes[0] = [0, -d / 2 + 0.45];
      const q = poserLogis({ w, d, h, ht: m.surZ ? w * 0.52 : 3.6 + rr() * 0.7, mur: m.mur, st: 'a', chaines: m.mur !== TUF, fond: Y + 0.3, socle: false, jupe: false, toit: ARD[i % 3], volets: vol, porteC: [BOIS2, '#2f4a6b', '#5b2a2a', '#3f5d50'][i % 4], luc: m.luc, chem: cotes, surZ: m.surZ, couronne: i % 2 === 0, ouv, clos: 0.2, allume: 0.12 }, m.x, z, 0, Y, m.id);
      q.etage = Y; contact.jupe(q.x0, q.z0, q.x1, q.z0 + 0.1, 0.9, 0.4, 0.08); contact.jupe(q.x0, q.z1 - 0.1, q.x1, q.z1, 0.7, 0.35, Y + 0.09);
      // le perron, de la façade à la rive pavée ; le soubassement du côté de la route
      sole(q.x0, q.z1, q.x1, Math.min(zLevee(q.x0), zLevee(q.x1)) - LEVEE.demi - 0.06, i % 3 ? PAVE : '#bdb19b', Y + 0.07, undefined, 'paves');
      H.G.push(B(w + 0.1, 0.5, 0.1, '#b9a98b', m.x, Y + 0.25, q.z1 + 0.03));
      // en bas, côté jardin : la porte du cellier (deux vantaux, un arc de tuffeau), son seuil ; le bandeau à la hauteur de la route
      { const u = m.x - un[0] * -1, zN = q.z0, c = [BOIS, '#4f6f5f', BOIS2][i % 3], yb = 0.05; H.G.push(B(2.5, 2.7, 0.03, TAILLE, u, yb + 1.3, zN - 0.01), B(2.0, 2.3, 0.1, c, u, yb + 1.12, zN - 0.02), B(w + 0.1, 0.18, 0.1, APPUI, m.x, Y - 0.05, zN - 0.04), B(2.3, 0.12, 0.7, '#cbbf9f', u, 0.06, zN - 0.35)); H.D.push(B(0.03, 2.3, 0.03, '#3a2a1e', u, yb + 1.12, zN - 0.075)); H.LO.push(B(2.0, 2.3, 0.06, c, u, yb + 1.12, zN - 0.03)); q.cellier = [u, zN - 1.0]; }
      // la vigne vierge nue ou la glycine sur un angle, un banc de pierre devant une façade sur trois, un pot de buis
      const xb = q.x0 + 0.5; H.G.push(C(0.2, 0.15, 0.34, 8, '#9a5a3e', xb, Y + 0.24, q.z1 + 0.35), feuillage(S(0.25, '#4d6a34', xb, Y + 0.57, q.z1 + 0.35), '#4d6a34'));
      if (i % 3 === 1 && w > 7.7) { const u = m.x + us[kp ? 0 : n - 1]; H.G.push(B(1.3, 0.1, 0.36, PIERRE, u, Y + 0.5, q.z1 + 0.28), B(0.2, 0.42, 0.3, PIERRE, u - 0.45, Y + 0.24, q.z1 + 0.28), B(0.2, 0.42, 0.3, PIERRE, u + 0.45, Y + 0.24, q.z1 + 0.28)); }
      if (i % 2) boiteAuxLettres(q.x1 - 0.35, q.z1 + 0.42, 0, pioche(COUL_BOITES), Y + 0.06); if (i % 3 === 0) poubelle(q.x1 + 0.55, q.z0 + 1.2, PI / 2, i % 2 === 0, terrain(q.x1 + 0.55, q.z0 + 1.2), true);
      V.maisons.push({ id: m.id, seuil: [q.porte[0], q.z1 + 0.75], cellier: q.cellier });
    });
    // le relais des mariniers : l'enseigne peinte sur la façade, l'enseigne pendue, les anneaux, les repères de crue
    const R = lieux.maisons.find(m => m.id === 'relais'), Pa = lieux.maisons.find(m => m.id === 'passeur'); en(R.x);
    atlas.poser(640, 128, PEINTE('Au Relais', 'des Mariniers', '#ebe0c6'), 6.4, 1.28, R.x, Y + 3.05, R.z1 + 0.05, 0);
    { const x = R.x + 5.45, z = R.z1; H.G.push(B(0.05, 0.05, 1.15, FER, x, Y + 3.5, z + 0.55), B(0.05, 0.5, 0.05, FER, x, Y + 3.3, z + 0.08)); H.G.push(B(0.05, 0.75, 0.85, '#2f4a6b', x, Y + 3.0, z + 0.62)); for (const s of [-1, 1]) atlas.poser(128, 112, (c, W, HH) => { c.fillStyle = '#2f4a6b'; c.fillRect(0, 0, W, HH); c.strokeStyle = '#efe6d3'; c.fillStyle = '#efe6d3'; c.lineWidth = 7; c.beginPath(); c.arc(W / 2, HH * 0.2, 8, 0, 7); c.moveTo(W / 2, HH * 0.28); c.lineTo(W / 2, HH * 0.84); c.moveTo(W * 0.34, HH * 0.38); c.lineTo(W * 0.66, HH * 0.38); c.stroke(); c.beginPath(); c.arc(W / 2, HH * 0.52, HH * 0.32, 0.35, Math.PI - 0.35); c.stroke(); }, 0.8, 0.7, x + s * 0.03, Y + 3.0, z + 0.62, s * PI / 2); }
    atlas.poser(160, 288, CRUES, 1.05, 1.89, R.x + 6.8, Y + 1.5, R.z1 + 0.035, 0); lieux.crues = [R.x + 6.8, R.z1];
    H.G.push(B(1.25, 0.1, 0.14, APPUI, R.x + 6.8, Y + 2.52, R.z1 + 0.05));
    for (const u of [-6.9, -2.5, 2.5]) H.D.push(C(0.09, 0.09, 0.03, 8, FER, R.x + u, Y + 0.75, R.z1 + 0.1, 'z'));
    { const x = R.x - 4.1, z = R.z1 + 0.4; for (const dx of [-0.38, 0.38]) { H.G.push(bois(C(0.32, 0.32, 0.9, 10, '#8a5a34', x + dx, Y + 0.5, z), '#8a5a34'), C(0.33, 0.33, 0.05, 10, '#51565c', x + dx, Y + 0.75, z)); boite(x + dx - 0.33, z - 0.33, x + dx + 0.33, z + 0.33); } }
    // la maison du passeur : sa cloche, sa plaque, une rame et un filet au mur
    en(Pa.x); atlas.poser(320, 96, PEINTE('La maison', 'du Passeur', '#ebe0c6', '#5a4c38'), 1.3, 0.39, Pa.x + 2.05, Y + 0.72, Pa.z1 + 0.03, 0);
    { const x = Pa.x1 - 0.5, z = Pa.z1; H.G.push(B(0.06, 0.06, 0.5, FER, x, Y + 2.3, z + 0.25), C(0.05, 0.14, 0.24, 8, '#b08a3e', x, Y + 2.12, z + 0.42)); H.G.push(bois(B(0.05, 2.7, 0.05, '#b08a5e', Pa.x0 + 0.35, Y + 1.5, z + 0.06, 0), '#b08a5e'), bois(B(0.18, 0.75, 0.04, '#b08a5e', Pa.x0 + 0.35, Y + 2.7, z + 0.06), '#b08a5e')); }
    repere('relais-mariniers', NOMS.relais, 'lieu', R.x, R.z1 + 2.4); repere('passeur', NOMS.passeur, 'lieu', Pa.x, Pa.z1 + 1.8);
    V.relais = R; V.passeur = Pa;
  }

  /* ================================================================ le port : la cale, ses murs, les pieux, les amarres, les filets */
  function port() {
    en(0); const { x0, x1 } = LEVEE.cale, zc = zLevee(-8);
    // les murs de la cale (ils la bordent jusqu'au bout, à fleur des pavés, plus hauts vers le large)
    for (const [a, b] of [[x0 - 0.4, x0], [x1, x1 + 0.4]]) for (let v = 5; v < 41; v += 4) {
      const y = v2 => Math.max(LEVEE.eau - 1.6, Y - LEVEE.cale.pente * (v2 - LEVEE.cale.v0)) + 0.3; H.G.push(...plaque4([[a, y(v), zc + v], [b, y(v), zc + v], [b, y(v + 4), zc + v + 4], [a, y(v + 4), zc + v + 4]], 2.6, APPUI, T.pierre));
    }
    for (const [a, b] of [[x0 - 0.45, x0 + 0.02], [x1 - 0.02, x1 + 0.45]]) boite(a, zc + 5.6, b, zc + 46);
    for (const x of [x0 - 0.2, x1 + 0.2]) { H.G.push(C(0.2, 0.26, 1.0, 8, PIERRE, x, Y + 0.5, zc + 5.0), S(0.21, PIERRE, x, Y + 1.0, zc + 5.0, 1, 0.6, 1, 0)); boite(x - 0.25, zc + 4.75, x + 0.25, zc + 5.6); }
    // les pieux d'amarrage, les ducs-d'Albe et leurs cordages
    V.pieux = [];
    for (const [x, v] of [[-60, 28], [-45, 28.4], [-34, 28], [-22, 28.4], [4, 27.8], [14, 28], [82, 45], [98, 45]]) { en(x); const z = zLevee(x) + v; H.G.push(bois(C(0.11, 0.13, 3.6, 7, '#6b5a48', x, 0.1, z), '#6b5a48'), C(0.125, 0.125, 0.1, 7, '#2b2622', x, 1.55, z)); V.pieux.push([x, z]); }
    en(0);
    // sur le quai : des filets qui sèchent, des nasses, une barque retournée, un tas de cordages, un panneau
    { const x = 13, z = zLevee(13) + 16.6, y = terrain(x, z); for (const dx of [-2.4, 0, 2.4]) H.G.push(bois(C(0.04, 0.05, 1.9, 6, BOIS, x + dx, y + 0.9, z), BOIS)); H.G.push(bois(C(0.03, 0.03, 5.2, 5, BOIS, x, y + 1.8, z, 'x'), BOIS)); H.G.push(teinter(B(4.7, 1.25, 0.02, '#7f8a78', x, y + 1.15, z), '#7f8a78', T.tissu)); boite(x - 2.6, z - 0.15, x + 2.6, z + 0.15); }
    for (const [x, v] of [[-26, 17], [-25.2, 17.4], [18.4, 16.2]]) { const z = zLevee(x) + v, y = terrain(x, z); H.G.push(bois(C(0.24, 0.24, 0.95, 8, '#a08050', x, y + 0.24, z, 'x'), '#a08050')); }
    { const x = -40, z = zLevee(-40) + 18.6, y = terrain(x, z), G = futreau('#5a4a3a'); for (const g of G) { g.rotateZ(PI); tournerY(g, 1.35); deplacer(g, x, y + 0.72, z); H.G.push(g); } boite(x - 3.2, z - 1.0, x + 3.2, z + 1.0); }
    { const x = 6.5, z = zLevee(6.5) + 21.2, y = terrain(x, z), G = futreau('#8e3a3a'); for (const g of G) { tournerY(g, 0.35); deplacer(g, x, y - 0.03, z); H.G.push(g); } boite(x - 1.3, z - 3.1, x + 1.3, z + 3.1); }
    // le sapin du port, au bord du parapet
    { const x = -20.5, z = zLevee(-20.5) + 3.25; for (const [r, h, yy, c] of [[0.8, 1.0, 0.95, '#2f5d3a'], [0.6, 0.9, 1.55, '#35663f'], [0.38, 0.8, 2.1, '#3d6b3a']]) H.G.push(feuillage(C(0, r, h, 8, c, x, Y + yy, z), c)); H.G.push(C(0.3, 0.24, 0.45, 8, '#9a5a3e', x, Y + 0.22, z)); for (let i = 0; i < 12; i++) { const a = i * 2.4, yy = 0.7 + i * 0.13, r0 = 0.74 * (1 - (yy - 0.5) / 2.3) + 0.04; H.D.push(S(0.05, ['#b8202a', '#d6a92a', '#e9ecef'][i % 3], x + Math.cos(a) * r0, Y + yy, z + Math.sin(a) * r0)); } boite(x - 0.4, z - 0.4, x + 0.4, z + 0.4); }
    repere('cale', NOMS.cale, 'lieu', -8, zLevee(-8)); repere('port', NOMS.port, 'lieu', -46, zLevee(-46));
    lieux.cale = { x0, x1, z: zc };
  }

  /* ================================================================ la varenne : les jardins des maisons, les vergers, les saules du franc-bord */
  function varenne() {
    // des jardins derrière quelques maisons (un muret bas, des planches, une cabane)
    for (const [k, id] of ['levee-3', 'levee-6', 'relais', 'levee-10', 'levee-12', 'levee-14', 'levee-17'].entries()) {
      const m = lieux.maisons.find(q => q.id === id); en(m.x); const z0 = m.z0 - 13;
      const Lm = lot(0, 0, 0, 0, 0), murJ = (a, b, c, d) => Lm.mur(a, c, -d, -b, 0.85, MOELLONS[k % 3]);
      murJ(m.x0 - 0.8, z0, m.x0 - 0.5, m.z0); murJ(m.x1 + 0.5, z0, m.x1 + 0.8, m.z0); murJ(m.x0 - 0.8, z0 - 0.3, m.x - 0.7, z0); murJ(m.x + 0.7, z0 - 0.3, m.x1 + 0.8, z0);
      potager(Lm, m.x0 + 1.5, -(z0 + 6.6), 3);
      sole(m.x - 0.55, z0, m.x + 0.55, m.z0 - 0.6, '#bdb19b', 0.05, T.gravier, 'gravier');
      if (k % 2) abri(lot(0, 0, 0, 0, 0), m.x1 - 1.6, -(z0 + 2.0), ['#7d6b55', '#6f7f6a'][k % 4 === 1 ? 0 : 1]);
      arbre('fruitier', m.x1 - 2, z0 + 6.2, 4.2, 1.5);
    }
    // les vergers de la varenne, en rangs, et une haie de saules têtards le long du fossé
    for (const [x0, x1, z0] of [[-146, -124, 190], [62, 84, 178], [100, 118, 184]]) for (let x = x0; x <= x1; x += 7.3) for (const z of [z0, z0 + 7.2]) { en(x); arbre('fruitier', x + rr(), z + rr(), 4 + rr(), 1.6); }
    for (const x of [-92, -70, 124, 140]) { en(x); tetard(x, 187 + rr() * 3); }
    for (const [x, v, h] of [[-140, 17, 4.6], [-128, 18.4, 5], [-104, 17.4, 4.4], [-72, 18, 5], [44, 17.6, 5], [56, 18.6, 4.4], [122, 18, 5], [136, 17.2, 4.6], [151, 18.3, 5]]) { en(x); tetard(x, zLevee(x) + v, h); }
    for (const [x, v] of [[-182, 20], [-158, 21], [148, 21.5], [176, 20], [196, 19]]) arbre('peuplier', x, zLevee(x) + v, 15 + rr() * 3, 1.9);
    // des touffes de roseaux au bord
    for (let i = 0; i < 46; i++) { const x = -175 + rr() * 350; if ((x > -66 && x < 16) || (x > 60 && x < 122)) continue; en(x); const z = zGreve(x) - 0.4 + rr() * 1.6, y = terrain(x, z); for (let k = 0; k < 4; k++) { const h = 0.9 + rr() * 0.7; H.D.push(feuillage(B(0.05, h, 0.05, '#b39a5e', x + (rr() - 0.5) * 1.1, y + h / 2, z + (rr() - 0.5) * 0.7, rr()), '#b39a5e')); } }
    // le parking de la varenne, au pied de la rampe des Mariniers
    repere('varenne', NOMS.varenne, 'quartier', 0, 196);
  }
  // un saule têtard : le tronc court, la tête noueuse, les brins droits de l'hiver
  function tetard(x, z, h = 4.4) {
    const y = terrain(x, z), E = '#6b5a48', ht = h * 0.42; H.G.push(teinter(C(0.26, 0.4, ht, 8, E, x, y + ht / 2, z), E, T.bois), teinter(S(0.46, E, x, y + ht, z, 1, 0.8, 1, 1), E, T.bois));
    for (let k = 0; k < 11; k++) { const a = k * 2.4, e = 0.25 + 0.5 * rr(), l = h * (0.45 + 0.2 * rr()), g = C(0.012, 0.035, l, 4, '#a8783e', 0, l / 2, 0); g.rotateX(e * 0.62); tournerY(g, a); deplacer(g, x + Math.sin(a) * 0.25, y + ht + 0.2, z + Math.cos(a) * 0.25); H.G.push(teinter(g, '#a8783e', T.bois)); }
    boite(x - 0.4, z - 0.4, x + 0.4, z + 0.4); plan.push({ t: 'a', x, z, r: 1.2 });
  }

  /* ================================================================ les bateaux amarrés, les bancs de sable, l'île, les épis */
  function flotte() {
    const G = [], poser = (gs, x, v, cap, enf) => { const z = zLevee(x) + v; for (const g of gs) { tournerY(g, cap); deplacer(g, x, LEVEE.eau - enf, z); G.push(g); } };
    poser(gabare(), -51, 33.5, PI / 2 + 0.05, 0.42); poser(toue(), -27.5, 31.8, PI / 2 + 0.03, 0.28); poser(toue('#8e3a3a', '#dfe3e4'), 9.5, 32, -PI / 2 + 0.06, 0.28); poser(futreau(), -21.4, 36.2, 0.3, 0.16); poser(futreau('#2f4a6b'), 2.6, 38, PI + 0.2, 0.16); poser(toue('#3f5d7a', '#e9e2cf'), 90, 48.5, PI / 2, 0.28);
    for (const g of G) { if (g.attributes.uv) g.deleteAttribute('uv'); }
    const geo = indexer(fusion(G.map(g => { const q = g.index ? g.toNonIndexed() : g; if (q.attributes.uv) q.deleteAttribute('uv'); if (!q.attributes.aMat) teinter(q, '#ffffff'); return q; })), true), m = new THREE.Mesh(geo, MAT);
    m.name = 'les bateaux de la Loire'; m.castShadow = true; m.receiveShadow = true; m.renderOrder = ORDRE.bati; m.matrixAutoUpdate = false; geo.computeBoundingSphere(); geo.computeBoundingBox(); scene.add(m); lod.ajouter(m, { portee: 330, boite: geo.boundingBox.clone() });
    return m;
  }

  function riveSud() {
    // les bancs de sable, l'île : des buttes basses (des anneaux déformés), hors de portée ; leur sable mouillé au bord
    const G = [], butte = (x, z, a, b, h, rot, c, ty, graine) => {
      const at = new Atelier(), r2 = hasard(graine), n = 22, P = Array.from({ length: n }, () => 0.86 + 0.28 * r2()), co = Math.cos(rot), si = Math.sin(rot);
      const pt = (k, r, y) => { const t = k / n * PI * 2, q = r * (P[k % n] * 0.7 + P[(k + 1) % n] * 0.3), u = Math.cos(t) * a * q, v = Math.sin(t) * b * q; return [x + u * co - v * si, y, z + u * si + v * co]; };
      const R = [[1.12, -0.5], [1, 0.03], [0.8, h * 0.45], [0.45, h * 0.86], [0, h]];
      for (let k = 0; k < n; k++) for (let i = 0; i < 4; i++) { const [r0, y0] = R[i], [r1, y1] = R[i + 1], cc = i === 0 ? SABLE_H : i === 1 ? SABLE : c, tt = i < 2 ? T.gravier : ty, E = LEVEE.eau; if (r1 === 0) at.tri(pt(k, r0, E + y0), pt(k + 1, r0, E + y0), [x, E + y1, z], cc, tt, [0, 1, 0]); else at.quad(pt(k, r0, E + y0), pt(k + 1, r0, E + y0), pt(k + 1, r1, E + y1), pt(k, r1, E + y1), cc, tt, [0, 1, 0]); }
      G.push(...at.geos());
    };
    const zl = zLevee;
    butte(-96, zl(-96) + 63, 34, 7.5, 0.55, 0.05, SABLE, T.gravier, 11); butte(-152, zl(-152) + 84, 26, 6, 0.4, -0.04, SABLE, T.gravier, 12); butte(36, zl(36) + 58, 22, 5, 0.42, 0.06, SABLE, T.gravier, 13);
    butte(132, zl(132) + 70, 46, 12.5, 1.7, 0.03, '#8a9a4c', T.herbe, 14); butte(196, zl(196) + 62, 20, 5, 0.4, 0, SABLE, T.gravier, 15); butte(-14, zl(-14) + 88, 30, 5.5, 0.45, 0.02, SABLE, T.gravier, 16); butte(-240, zl(-240) + 60, 40, 9, 1.2, 0.02, '#8a9a4c', T.herbe, 17);
    // l'île : ses saules, ses peupliers nus, ses broussailles
    for (const [x, dz, e, h, r] of [[108, 1, 'peuplier', 15, 1.8], [118, -4, 'chene', 9, 3.4], [126, 4, 'peuplier', 17, 2], [134, -2, 'charme', 9, 3], [143, 3, 'peuplier', 16, 1.9], [152, -3, 'chene', 8.5, 3.2], [161, 1, 'peuplier', 14, 1.8], [-240, 1, 'chene', 9, 3.4], [-226, -2, 'peuplier', 15, 1.8], [-255, 2, 'peuplier', 15, 1.8]]) planter(e, x, LEVEE.eau + 1.1, zl(x) + 70 + dz - (x < 0 ? 10 : 0), h, { R: r, loin: true });
    const br = hasard(77); for (let i = 0; i < 26; i++) { const x = 96 + br() * 72, c = ['#7d6b45', '#6b6a3a', '#8a7448'][i % 3]; G.push(feuillage(S(0.7 + br() * 0.7, c, x, LEVEE.eau + 0.9, zl(x) + 70 + (br() - 0.5) * 13, 1.3, 0.8, 1, 0), c)); }
    // les épis : des lignes de pierres jetées dans le courant, en biais vers l'aval
    for (const [x, v0, n, dx] of [[-112, 24, 15, -1.1], [31, 24, 13, -1.0], [146, 24, 16, -1.2], [-172, 24, 14, -1.0]]) for (let k = 0; k < n; k++) { const t = 0.55 + br() * 0.5, g = S(t, k % 3 ? '#b9b2a2' : '#a39c8c', x + dx * k + (br() - 0.5), LEVEE.eau - 0.05 - k * 0.012, zl(x) + v0 + k * 1.45, 1.25, 0.62, 1, 0); G.push(teinter(g, k % 3 ? '#b9b2a2' : '#a39c8c', T.pierre)); }
    // un héron sur l'épi, des mouettes sur le sable, un cormoran sur son pieu : immobiles
    { const x = -119, z = zl(-119) + 35; G.push(C(0.02, 0.02, 0.6, 4, '#4a4a42', x, LEVEE.eau + 0.55, z), S(0.2, '#8f98a3', x, LEVEE.eau + 1.0, z, 0.8, 0.8, 1.6), C(0.04, 0.06, 0.6, 5, '#c9ced4', x, LEVEE.eau + 1.35, z + 0.25), S(0.08, '#c9ced4', x, LEVEE.eau + 1.68, z + 0.3), B(0.03, 0.03, 0.24, '#c8a13a', x, LEVEE.eau + 1.67, z + 0.48)); }
    for (let i = 0; i < 14; i++) { const x = [-96, 36, -14][i % 3] + (br() - 0.5) * 24, z = zl(x) + [63, 58, 88][i % 3] + (br() - 0.5) * 3, y = LEVEE.eau + 0.42; G.push(S(0.14, '#f4f4f0', x, y + 0.2, z, 1.7, 0.9, 0.9), S(0.075, '#f4f4f0', x + 0.2, y + 0.35, z), B(0.3, 0.05, 0.12, '#9aa3ad', x - 0.12, y + 0.24, z)); }
    /* -- la rive d'en face : le pied de la falaise, ses maisons blanches, le bois du coteau */
    const F = LIT.vF, maison = (x, w, d, h, mur, dv = 0, ard = 0) => {
      const z = zl(x) + F - 5.4 - dv, y = 0.9; G.push(B(w, h, d, mur, x, y + h / 2, z), ...toit(w, d, d * 0.5, ARD[ard % 3], x, y + h, z, false, { mur, egout: 0.35, rive: 0.2, ep: 0.2 }), B(0.8, 2.6, 0.7, APPUI, x + w / 2 - 0.7, y + h + d * 0.42, z));
      const n = Math.max(2, Math.round(w / 2.8)); for (let e = 0; e < (h > 4.5 ? 2 : 1); e++) for (let k = 0; k < n; k++) { const u = x - w / 2 + (k + 0.5) * w / n, p = !e && k === 1; G.push(B(p ? 1.1 : 0.85, p ? 2.1 : 1.25, 0.08, p ? BOIS2 : br() < 0.34 ? '#4a3a2a' : VITRE, u, y + (p ? 1.05 : 1.7 + e * 2.7), z - d / 2 - 0.03)); if (!p) for (const s of [-1, 1]) G.push(B(0.42, 1.25, 0.06, ['#6f8f9a', '#8a8f9a', '#4f6f5f'][ard % 3], u + s * 0.66, y + 1.7 + e * 2.7, z - d / 2 - 0.03)); }
    };
    [[-190, 9, 6, 3.1, CHAUX], [-148, 10, 6.4, 5.6, TUF], [-137, 7.5, 6, 3, CHAUX], [-104, 9, 6.2, 5.4, CHAUX], [-60, 11, 6.4, 3.2, TUF], [-49.4, 8, 6, 5.5, CHAUX], [-18, 9.5, 6, 3.1, CHAUX], [22, 10, 6.4, 5.7, TUF], [32.4, 8, 6, 3, CHAUX], [73, 12, 6.6, 5.8, CHAUX], [114, 9, 6, 3.1, TUF], [160, 10, 6.2, 5.5, CHAUX], [206, 9, 6, 3.1, CHAUX]].forEach(([x, w, d, h, c], i) => maison(x, w, d, h, c, (i % 3) * 1.1, i));
    // la falaise : des bancs de roche plus clairs, des contreforts, des plis (le plan du terrain seul était trop lisse)
    for (let x = -330, i = 0; x < 330; x += 11 + br() * 9, i++) { const w = 3.5 + br() * 7, hf = falaiseS(x), h = (hf - 2.2) * (0.5 + br() * 0.42), e = 0.5 + br() * 0.9; if (PLACES_CAVES.some(p => p.cap > 1 && Math.abs(p.x - x) < p.large / 2 + w / 2 + 0.5)) continue; const c = ['#efe6d3', '#e3dac6', '#ebe0c6'][i % 3]; G.push(teinter(B(w, h, e * 2, c, x, 1.2 + h / 2, zl(x) + F + 0.7), c, T.pierre)); }
    for (let x = -330; x < 330; x += 15.5) for (const k of [0.36, 0.7]) G.push(teinter(B(15.6, 0.35, 0.8, '#d9cdb2', x, 1.2 + (falaiseS(x) - 1) * k, zl(x) + F + 0.35 + k * 0.5, -Math.atan(7 / 150 * Math.cos(x / 150))), '#d9cdb2', T.pierre));
    // la lisière du bois au-dessus, et des broussailles au pied
    for (let x = -330, i = 0; x < 330; x += 19, i++) { const x1 = x + br() * 9, z = zl(x1) + F + 3.5 + br() * 7; planter(['charme', 'erable', 'chene'][i % 3], x1, terrain(x1, z) - 0.2, z, 5 + br() * 3, { R: 3.2, loin: true }); }
    for (let i = 0; i < 66; i++) { const x = -330 + br() * 660, h = 11 + br() * 6, z = zl(x) + F + 8 + br() * br() * 52, e = ['chene', 'charme', 'erable', 'peuplier'][i % 4]; planter(e, x, terrain(x, z) - 0.2, z, e === 'peuplier' ? h * 1.1 : h * 0.8, { R: e === 'peuplier' ? 1.9 : 3.8, loin: true }); }
    // (en attendant les caves de caves.js : une bouche sombre dans la roche ; à retirer quand il les creuse)
    const bouches = []; for (const p of PLACES_CAVES) { const s = Math.cos(p.cap), l = Math.min(3, p.large * 0.5), b = [B(l, 2.3, 0.3, '#2a241d', p.x, p.y + 1.15, p.z + s * 0.02), C(l / 2, l / 2, 0.3, 10, '#2a241d', p.x, p.y + 2.3, p.z + s * 0.02, 'z')]; for (const g of b) bouches.push(teinter(g, '#2a241d', T.lisse)); }
    if (!K.sansBouches) G.push(...bouches);
    for (const g of G) if (g.attributes.uv) g.deleteAttribute('uv');
    // (deux maillages : les bancs, l'île et les épis ; la rive d'en face. Ni ombre portée, ni détail : on ne les voit que du bord)
    const geo = indexer(fusion(G.map(g => { const q = g.index ? g.toNonIndexed() : g; if (q.attributes.uv) q.deleteAttribute('uv'); if (!q.attributes.aMat) teinter(q, '#ffffff'); return q; })), true), m = new THREE.Mesh(geo, MAT);
    m.name = 'la rive d\'en face'; m.receiveShadow = false; m.renderOrder = ORDRE.bati; m.matrixAutoUpdate = false; geo.computeBoundingSphere(); scene.add(m); lieux.rive = m;
    // la falaise de l'est arrête qui vient par en bas
    lieux.falaise = { z0: LIT.zE - 0.4 };
    for (let x = 206; x < 330; x += 8) if (falaiseE(x + 4) > 1.5) boite(x, LIT.zE - 0.4, x + 8, LIT.zE + 0.75);
  }

  /* ================================================================ la carte : la Loire en bleu, les sables, la levée */
  function carte() {
    const X = []; for (let x = -400; x <= 380; x += 20) X.push(x);
    plan.push({ t: 'e', c: '#6f9dbd', pts: [...X.map(x => [x, zGreve(x)]), ...[...X].reverse().map(x => [x, zLevee(x) + 108])] });
    plan.push({ t: 'e', c: '#a9b36a', pts: Array.from({ length: 16 }, (_, k) => [132 + 46 * Math.cos(k / 8 * PI), zLevee(132) + 70 + 12 * Math.sin(k / 8 * PI)]) });
    for (const [x, v, a, b] of [[-96, 63, 34, 7.5], [36, 58, 22, 5], [-14, 88, 30, 5.5], [-152, 84, 26, 6]]) plan.push({ t: 'e', c: '#e2d3a4', pts: Array.from({ length: 12 }, (_, k) => [x + a * Math.cos(k / 6 * PI), zLevee(x) + v + b * Math.sin(k / 6 * PI)]) });
    plan.push({ t: 'e', c: '#c9b993', pts: [[LEVEE.cale.x0, zLevee(-8) + 4], [LEVEE.cale.x1, zLevee(-8) + 4], [LEVEE.cale.x1, zLevee(-8) + 37], [LEVEE.cale.x0, zLevee(-8) + 37]] });
    const pts = []; for (let x = LEVEE.x0; x <= LEVEE.x1 + 0.1; x += 12.5) pts.push([x, zLevee(x)]); plan.push({ t: 'l', pts, c: '#8f8a80', w: 5.4 });
  }

  /* ================================================================ ceux qui y vivent (habitants.js : un quartier de plus) */
  function habitants() {
    const h = (a, b = 0) => a * 60 + b, OUVRES = (js) => js >= 1 && js <= 5, N = {}, A = [], S0 = id => V.maisons.find(m => m.id === id);
    // le trottoir des maisons, d'un perron à l'autre ; le bord du fleuve, en face, par le port
    const ordre = V.maisons.filter(m => m.seuil[0] > -60 && m.seuil[0] < 34).sort((a, b) => a.seuil[0] - b.seuil[0]); let av = null;
    for (const m of ordre) { const k = 't-' + m.id; N['s-' + m.id] = m.seuil; N[k] = [m.seuil[0], +(zLevee(m.seuil[0]) - 3.0).toFixed(2)]; A.push([k, 's-' + m.id]); if (av) A.push([av, k]); av = k; }
    const f = (x, v) => [x, +(zLevee(x) + v).toFixed(2)];
    N.f1 = f(-28.2, 3.3); N.fa = f(-29.5, 2.3); N.fb = f(-45, 2.3); N.f0 = f(-47, 3.3); N.f2 = f(-17.6, 3.3); N.f3 = f(-8, 2.75); N.f4 = f(7.0, 3.3); N.fc = f(7.3, 2.2); N.fd = f(14.4, 2.2); N.f5 = f(17, 3.3); // (on se tient hors de la chaussée : un tracteur attendrait sans fin)
    A.push(['t-passeur', 'f1'], ['f1', 'fa'], ['fa', 'fb'], ['fb', 'f0'], ['t-relais', 'f3'], ['t-levee-8', 'f0'], ['t-levee-9', 'f4'], ['f4', 'fc'], ['fc', 'fd'], ['fd', 'f5'], ['t-levee-10', 'f5'], ['t-relais', 'f2']);
    lieux.quartier = {
      nom: 'levee', x: -8, z: zLevee(-8) - 6, r: 52, loin: 90, N, A,
      gens: [
        { id: 'barnabe', chez: 's-passeur', look: [{ tenue: 'veste', haut: '#2f4a6b', bas: '#3b3b42', chapeau: 'casquette', chapeauC: '#1f2a44', barbe: true }, { age: 'aine' }], prog: [{ de: h(8, 30), a: h(9, 30), ou: 's-passeur', pose: 'balai', cap: 0.2, dire: 'balai' }, { de: h(10), a: h(12), ou: 'f1', pose: 'assis', banc: [-30, zLevee(-30) + 3.4, 0], dire: 'fleuve' }, { de: h(14, 30), a: h(16, 30), ou: 'f2', pose: 'debout', cap: 0.2, dire: 'bateaux' }] },
        { id: 'radegonde', chez: 's-relais', look: [{ femme: true, tenue: 'veste', haut: '#8e3a3a', bas: '#3a3f47', chapeau: null, foulard: '#e9e2cf' }, { age: 'adulte' }], prog: [{ de: h(8), a: h(9, 40), ou: 's-relais', pose: 'balai', cap: 0, dire: 'seuil' }, { de: h(15), a: h(16, 30), ou: 't-relais', pose: 'debout', cap: 0.1, dire: 'crues' }] },
        { id: 'mahaut', chez: 's-levee-9', look: [{ femme: true, tenue: 'pull', haut: '#4f6f5f', bas: '#34495e', chapeau: 'bonnet', chapeauC: '#e0b12a' }, { age: 'adulte' }], prog: [{ de: h(9), a: h(10, 30), j: OUVRES, ou: 'f4', pose: 'debout', cap: 0, dire: 'dessin' }, { de: h(14), a: h(16), ou: 'f4', pose: 'assis', banc: [9, zLevee(9) + 3.4, 0], dire: 'dessin' }] },
      ],
      flaneurs: [{ zone: [-24, zLevee(-20) - 3.5, 0, zLevee(-20) - 3.0], de: h(9), a: h(18, 30) }, { zone: [-28, zLevee(-25) + 3.0, -22, zLevee(-25) + 3.4], de: h(10), a: h(17, 30) }],
      oiseaux: { nid: f(-24, 3.4).concat(f(-21.8, 3.7)).map((q, i) => (i === 1 ? q - 0.4 : q)), perches: [[-34, Y + 0.78, zLevee(-34) + 4.1], [-25, Y + 0.78, zLevee(-25) + 4.1], [-24, Y + 0.78, zLevee(-24) + 4.1]], n: 5 },
    };
  }
}

/* Les départs des rampes dans le réseau déjà fait (monde.js, tout à la fin) : le centre sur l'avenue du Stade, l'est là où la
   rocade passe à x = 160 ; de part et d'autre, on y entre en biais (clos.js : raccorder). */
export function raccorderLoire(reseau, lieux, raccorder) {
  const pts = L => (Array.isArray(L) ? L : L.points), rampes = lieux.reseau0.filter(L => Array.isArray(L) && L[0][1] < 145), [, c, e] = rampes, xe = LEVEE.rampes[2];
  for (const L of reseau) { const l = pts(L); if (l === e) continue; for (let k = 1; k < l.length; k++) { const [a, b] = [l[k - 1], l[k]]; if ((a[0] - xe) * (b[0] - xe) <= 0 && a[0] !== b[0] && Math.abs(a[1] - 125) < 14 && Math.abs(b[1] - 125) < 14) e[0] = [xe, a[1] + (b[1] - a[1]) * (xe - a[0]) / (b[0] - a[0])]; } }
  c.propre = e.propre = true; raccorder(reseau, c[0], c[1], 3.65); raccorder(reseau, e[0], e[1], 8); delete c.propre; delete e.propre;
  reseau.push([[47.35, 130.6], [46.2, 136.4], [...c[1]]]); // (de la rue des Vendangeurs, en face)
}

/* ---------------------------------------------------------------- la vie du fleuve (main.js)
   Les bateaux dansent sur leurs amarres ; ce qui entre dans l'eau (le véhicule qu'on conduit, à pied le joueur) y soulève une
   gerbe, freine, et s'arrête où l'eau vient aux genoux (relief.js : permis, zGue). maj(dt, camera). */
export class VieLoire {
  constructor({ lieux, emettre, son, secousse }) { this.L = lieux; this.emettre = emettre; this.son = son; this.secousse = secousse; this.t = 0; this.tG = 0; this.tP = 0; this.dedans = false; this.gerbes = 0; }
  goutte(x, z, vx, vy, vz, k) { this.emettre(x, LEVEE.eau + 0.05, z, vx, vy, vz, 0.5 + 0.5 * Math.random(), Math.random() < 0.5 ? 0xe4eef0 : 0xb9ccd0, k, 9.8, LEVEE.eau + 0.02); }
  // tr : le véhicule qu'on conduit, juste après son pas de conduite. Il freine d'autant plus que l'eau monte devant lui, jamais
  // quand il en ressort ; la gerbe à l'entrée, puis des éclaboussures sous les roues
  rouler(tr, dt) {
    const fx = Math.sin(tr.h), fz = Math.cos(tr.h), s = tr.v < 0 ? -1 : 1, e = 1.5, pa = profondeur(tr.pos.x + fx * e * s, tr.pos.z + fz * e * s), pr = profondeur(tr.pos.x - fx * e * s, tr.pos.z - fz * e * s), av = Math.abs(tr.v), p = Math.max(pa, pr);
    if (p < 0.02) { this.dedans = false; return; }
    if (tr.pos.y > LEVEE.eau + 1.2) return; // (en l'air, au-dessus)
    if (p > 0.1) tr.chocVu = 0; // (l'eau qui l'arrête : ni bruit de tôle ni dégât)
    tr.v *= Math.exp(-dt * (pa > pr + 0.01 ? 0.6 + 15 * pa : 0.5));
    if (!this.dedans && av > 2.5) {
      this.dedans = true; this.gerbes++; const k = Math.min(1, av / 12), n = 10 + Math.round(34 * k); this.son.jouer('plouf'); this.secousse(0.12 + 0.3 * k);
      for (let i = 0; i < n; i++) { const c = i % 2 ? 1 : -1, l = 0.8 + Math.random() * 0.5, u = 1.2 + Math.random(); this.goutte(tr.pos.x + fx * u * s + fz * l * c, tr.pos.z + fz * u * s - fx * l * c, fz * c * (1 + 3.5 * k * Math.random()) + fx * tr.v * 0.35, (1.6 + 4.2 * k) * (0.4 + 0.6 * Math.random()), -fx * c * (1 + 3.5 * k * Math.random()) + fz * tr.v * 0.35, 0.7 + 0.9 * k * Math.random()); }
    } else if (av > 0.6 && (this.tG -= dt) < 0) { this.tG = 0.05; for (const c of [-1, 1]) this.goutte(tr.pos.x + fx * e * s + fz * 0.85 * c, tr.pos.z + fz * e * s - fx * 0.85 * c, fz * c * (0.5 + Math.random()), 0.8 + av * 0.18, -fx * c * (0.5 + Math.random()), 0.6); }
  }
  // joueur : à pied (null au volant)
  maj(dt, cam, joueur) {
    this.t += dt; const b = this.L.bateaux;
    if (cam.z > 90 && b.visible) { b.position.y = Math.sin(this.t * 0.9) * 0.025 + Math.sin(this.t * 0.53 + 1) * 0.02; b.updateMatrix(); b.matrixWorldNeedsUpdate = true; }
    if (!joueur || joueur.pos.z < 236 || (this.tP -= dt) > 0) return;
    if (joueur.v > 0.4 && profondeur(joueur.pos.x, joueur.pos.z) > 0.04) { this.tP = 0.75 / Math.max(1, joueur.v); this.son.jouer('clapot'); for (let i = 0; i < 6; i++) { const a = Math.random() * 6.28; this.goutte(joueur.pos.x + Math.sin(a) * 0.2, joueur.pos.z + Math.cos(a) * 0.2, Math.sin(a) * 0.9, 0.8 + Math.random() * joueur.v * 0.4, Math.cos(a) * 0.9, 0.34); } }
    else if (profondeur(joueur.pos.x, joueur.pos.z + 5) > 0) { this.tP = 1.6 + Math.random() * 2.4; this.son.jouer('clapot'); } else this.tP = 0.4;
  }
}
export { zGue };
