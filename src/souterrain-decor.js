// Ce qui remplit les Caves du domaine (souterrain.js) : le dépôt, les chais, la salle des fêtes, la gare des carriers et sa
// voie. Une salle à la fois (decorer(nom, g, S), appelée par Souterrain.construire), ses maillages dans son groupe : fondus,
// ou en instances quand la même pièce revient. S : le souterrain côté jeu (S.mur : ce qui arrête, S.sols : ce qui est plus
// haut que le sol, S.obstacles : les grands meubles, pour la caméra). Rien au hasard : tout d'après la place.
import * as THREE from 'three';
import { B, C, S as BOULE, T, MAT, MAT_ROCHE, UNI, teinter, indexer, fusion, texturePeinte, tournerY, deplacer, detailler } from './modeles.js';
import { Atelier, barre, geoCarton } from './engins.js';
import { hasard } from './outils.js';
import { SOUTERRAIN as TX } from './textes.js';
import { YS, LAMPES, VOIE, TOUR, creux, voute, salleDe, net } from './souterrain-plan.js';
import { MAT_FALAISE } from './tuffeau.js';
import { matiereFeuillages } from './feuillages.js';
import { creerFaisceaux, creerPoussieres } from './faisceaux.js';
import { TRAVAIL, NICHES, niches } from './souterrain-travail.js'; // (la rue, les chais neufs, l'atelier, les scènes du petit train)

const BOIS = '#6b4a30', BOIS2 = '#5b3a2a', BOIS3 = '#8d7c66', CLAIR = '#a97b4f', DOUELLE = '#6e4227', FER = '#25262a', FER2 = '#5c5f66', TAILLE = '#efe6d3', PIERRE = '#e3dac6', LAMPE = '#ffe1a0', ROUGE = '#7a2433', CUIVRE = '#b06a3a';
const bois = (g, c = BOIS) => teinter(g, c, T.bois), pierre = (g, c = PIERRE) => teinter(g, c, T.pierre);

/* ---------------------------------------------------------------- les deux textures : les culs de bouteilles, les panneaux */
const lampees = m => { m.onBeforeCompile = sh => { sh.uniforms.uLampes = UNI.uLampes; }; m.customProgramCacheKey = () => 'souterrain'; return m; };
let MATS = null;
// les matières des Caves et de la falaise, chacune sur un point sous la terre : leurs programmes naissent avant qu'on arrive sur le quai
export function temoin(leger) { const t = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; const g = new THREE.Group(); g.name = 'souterrain : témoins'; g.position.set(0, -60, 0); g.add(new THREE.Mesh(new THREE.PlaneGeometry(0.01, 0.01), lampees(new THREE.MeshLambertMaterial({ map: t })))); { const o = new THREE.Mesh(teinter(new THREE.PlaneGeometry(0.01, 0.01), '#e2d3ba', T.roche), MAT_ROCHE); o.receiveShadow = false; g.add(o); } 
  // (créé ne suffit pas : le pilote ne finit un programme qu'à son premier dessin ; à cache vide, le quai gelait de 2 à 6 s.
  // 31/12/2026 : hors de la scène, dessinés un par un une fois « Jouer » allumé, main.js preparerCaves ; « Jouer » n'attend plus)
  // (29/12/2026 : la roche des falaises, les feuillages, la piste cirée, les faisceaux et les poussières : leurs programmes aussi)
  const f = new THREE.PlaneGeometry(0.01, 0.01), n4 = f.attributes.position.count; f.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n4 * 3).fill(0.5), 3)); f.setAttribute('aRoche', new THREE.BufferAttribute(new Float32Array(n4 * 2), 2)); f.setAttribute('aMat', new THREE.BufferAttribute(new Float32Array(n4).fill(1), 1)); f.setAttribute('aSouple', new THREE.BufferAttribute(new Float32Array(n4), 1));
  for (const mat of [MAT_FALAISE, matiereFeuillages(), ...(leger ? [] : [MAT_CIRE])]) { const o = new THREE.Mesh(f, mat); o.receiveShadow = true; g.add(o); }
  g.add(creerFaisceaux([{ x: 0, y: -60, z: 0, r0: 0.01, r1: 0.01, h: 0.01, c: '#ffffff', f: 0.1 }], 'témoin'), creerPoussieres(1));
  for (const o of g.children) { o.frustumCulled = false; o.castShadow = false; o.visible = false; }
  return g; }
// la piste cirée : MAT, et le reflet que lui donne son miroir, d'autant plus qu'on la regarde en rasant ; les lames le brisent un peu
const CIRE = { tMiroir: { value: null }, uMiroir: { value: 0 }, uMatMiroir: { value: new THREE.Matrix4() } };
const MAT_CIRE = detailler(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), undefined, { cire: CIRE });
export function matieres() {
  if (MATS) return MATS;
  // (29/12/2026 : le verre plus clair, son reflet franc : les casiers étaient des trous noirs)
  const t = texturePeinte(256, 256, (c, l) => {
    const W = 512; c.scale(l / W, l / W); // (dessiné en 512)
    c.fillStyle = '#17130f'; c.fillRect(0, 0, W, W); const n = 8, p = W / n, rr = hasard(77);
    for (let j = -1; j <= n; j++) for (let i = -1; i <= n; i++) {
      const x = (i + 0.5 + (j & 1 ? 0.5 : 0)) * p, y = (j + 0.5) * p, k = ((i + n) % n) * 13 + ((j + n) % n) * 7, v = ['#4a7458', '#58804a', '#3c5e4e', '#667a46', '#466a60'][k % 5];
      c.fillStyle = v; c.beginPath(); c.arc(x, y, p * 0.47, 0, 7); c.fill(); c.strokeStyle = 'rgba(236,244,214,.75)'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, p * 0.4, 3.6, 5.4); c.stroke();
      c.fillStyle = 'rgba(12,16,12,.75)'; c.beginPath(); c.arc(x, y, p * 0.2, 0, 7); c.fill(); c.fillStyle = `rgba(214,200,170,${0.04 + 0.1 * rr()})`; c.beginPath(); c.arc(x, y, p * 0.47, 3.14, 6.28); c.fill();
    }
  }, 'repos'); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  const P = texturePeinte(1024, PLANCHE, (c, W) => { for (const [k, [x, y, w, h, e]] of Object.entries(CASES)) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); c.scale(e, e); PEINTRES[k.split('-')[0]](c, w / e, h / e, k.split('-')[1]); c.restore(); } void W; }, 'repos');
  return (MATS = { culs: lampees(new THREE.MeshLambertMaterial({ map: t })), panneaux: lampees(new THREE.MeshLambertMaterial({ map: P })) });
}
const PLANCHE = 1024;
// (la planche : [x, y, largeur, hauteur, échelle du dessin] ; 1024 x 1024, chaque case à la taille où on la lit)
const CASES = { ...Object.fromEntries(['depot', 'fetes', 'gare', 'chais', 'sortie', 'bar'].map((k, i) => ['enseigne-' + k, [(i % 3) * 320, (i / 3 | 0) * 80, 320, 80, 0.625]])),
  ...Object.fromEntries([0, 1, 2].map(i => ['tableau-' + i, [i * 256, 160, 256, 192, 0.75]])), ...Object.fromEntries([3, 4, 5, 6, 7, 8, 9].map((n, i) => ['tableau-' + n, [(i % 4) * 256, 640 + (i >> 2) * 192, 256, 192, 0.75]])), ...Object.fromEntries(['futs', 'tirage', 'atelier'].map((k, i) => ['enseigne-' + k, [768, 832 + i * 64, 256, 64, 0.5]])), 'horaires-0': [768, 160, 255, 85, 0.664], 'plan-0': [768, 246, 255, 85, 0.664],
  ...Object.fromEntries(Array.from({ length: 8 }, (_, i) => ['ardoise-' + i, [(i % 6) * 160, 352 + (i / 6 | 0) * 80, 160, 80, 0.625]])), 'vestiaire-0': [320, 432, 160, 80, 0.625], 'elevage-0': [480, 432, 544, 208, 1] };
const centre = (c, l, w, y, taille, coul, police = 'Georgia, serif') => { c.fillStyle = coul; c.textAlign = 'center'; c.textBaseline = 'middle'; let t = taille; c.font = `600 ${t}px ${police}`; while (c.measureText(l).width > w * 0.9 && t > 9) c.font = `600 ${--t}px ${police}`; c.fillText(l, w / 2, y); };
const craie = (c, w, h) => { c.fillStyle = '#6b4a30'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a2e2f'; c.fillRect(8, 8, w - 16, h - 16); };
const PEINTRES = {
  enseigne: (c, w, h, k) => { c.fillStyle = '#5b3a2a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d8b56a'; c.lineWidth = 5; c.strokeRect(9, 9, w - 18, h - 18); const [a, b] = TX.enseignes[k]; centre(c, a, w, b ? h * 0.4 : h * 0.52, 50, '#f4e6c4'); if (b) centre(c, b, w, h * 0.74, 24, '#d8b56a'); },
  ardoise: (c, w, h, k) => { craie(c, w, h); const [a, b] = TX.ardoises[k]; centre(c, a, w, h * 0.36, 32, '#f1ece0', '"Comic Sans MS", cursive'); centre(c, b, w, h * 0.7, 22, '#cfd4c8', '"Comic Sans MS", cursive'); },
  tableau: (c, w, h, k) => { c.fillStyle = '#efe6d3'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7a2433'; c.lineWidth = 6; c.strokeRect(8, 8, w - 16, h - 16); const q = TX.tableaux[k]; centre(c, q.titre, w, 44, 32, '#7a2433'); q.lignes.forEach((l, i) => centre(c, l, w, 92 + i * 32, 21, '#3a2a1e')); },
  elevage: (c, w, h) => { c.fillStyle = '#efe6d3'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7a2433'; c.lineWidth = 6; c.strokeRect(7, 7, w - 14, h - 14); const q = TX.elevage; centre(c, q.titre, w, 38, 38, '#7a2433'); q.lignes.forEach((l, i) => centre(c, l, w, 72 + i * 22.4, 22, '#3a2a1e')); },
  plan: (c, w, h) => { c.fillStyle = '#efe6d3'; c.fillRect(0, 0, w, h); c.fillStyle = '#b9a98b'; for (const [x, y, a, b] of [[196, 10, 16, 50], [170, 58, 74, 52], [276, 40, 54, 70], [244, 78, 32, 14], [100, 62, 54, 42], [154, 78, 18, 12]]) c.fillRect(x, y, a, b); c.strokeStyle = '#b9a98b'; c.lineWidth = 7; c.beginPath(); c.ellipse(66, 80, 50, 34, 0, 0, 7); c.stroke(); c.fillStyle = '#7a2433'; c.beginPath(); c.arc(204, 18, 6, 0, 7); c.fill(); },
  horaires: (c, w, h) => { craie(c, w, h); TX.horaires.forEach((l, i) => centre(c, l, w, 30 + i * 34, i ? 20 : 25, i ? '#cfd4c8' : '#f1ece0')); },
  vestiaire: (c, w, h) => { c.fillStyle = '#7a2433'; c.fillRect(0, 0, w, h); centre(c, TX.vestiaire, w, h / 2, 40, '#f4e6c4'); },
};
// un panneau : la case k de la planche, au centre (x, y, z), tourné vers cap
export function panneau(L, k, x, y, z, w, cap, h) {
  const [a, b, cw, ch] = CASES[k], H = h || w * ch / cw, g = new THREE.PlaneGeometry(w, H), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (a + 2 + uv.getX(i) * (cw - 4)) / 1024, 1 - (b + 2 + (1 - uv.getY(i)) * (ch - 4)) / PLANCHE);
  g.rotateY(cap); g.translate(x, y, z); L.push(g);
}

/* ---------------------------------------------------------------- les outils d'une salle */
class Piece {
  constructor(nom, g, S) { this.nom = nom; this.g = g; this.S = S; this.G = []; this.P = []; this.K = []; this.at = new Atelier(); this.rr = hasard(nom.length * 97 + 11); }
  add(...l) { this.G.push(...l); return this; }
  mur(x0, z0, x1, z1, h) { return this.S.mur(x0, z0, x1, z1, h); }
  // (les culs de bouteilles : un pan vertical, u le long, en mètres)
  culs(a, b, y0, y1) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), g = new THREE.BufferGeometry(), k = 1 / 0.8, u0 = a[0] * 1.7 + a[1]; g.setAttribute('position', new THREE.Float32BufferAttribute([a[0], y0, a[1], b[0], y0, b[1], b[0], y1, b[1], a[0], y0, a[1], b[0], y1, b[1], a[0], y1, a[1]], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([u0, y0 * k, u0 + l * k, y0 * k, u0 + l * k, y1 * k, u0, y0 * k, u0 + l * k, y1 * k, u0, y1 * k], 2)); g.computeVertexNormals(); this.K.push(g); }
  finir() {
    this.G.push(...this.at.geos());
    if (this.G.length) { const m = new THREE.Mesh(indexer(fusion(net(this.G)), true), MAT); m.name = 'souterrain : ' + this.nom; this.g.add(m); }
    const M = matieres(); for (const [L, mat, nom] of [[this.K, M.culs, 'bouteilles'], [this.P, M.panneaux, 'panneaux']]) if (L.length) { const m = new THREE.Mesh(fusion(L.map(g => (g.index ? g.toNonIndexed() : g))), mat); m.name = 'souterrain : ' + nom + ' ' + this.nom; this.g.add(m); }
  }
  instances(geo, L, nom, mat = MAT) { const m = new THREE.InstancedMesh(geo, mat, L.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3(); L.forEach(([x, y, z, ry = 0, rz = 0, k = 1], i) => m.setMatrixAt(i, M.compose(p.set(x, y, z), q.setFromEuler(e.set(0, ry, rz)), s.setScalar(k)))); m.name = 'souterrain : ' + nom; m.computeBoundingSphere(); this.g.add(m); return m; }
}
// un casier de pierre, du sol au plafond : montants, tablettes, les bouteilles couchées dedans. De a à b, la face vers n
export function casier(q, a, b, h, n, prof = 0.45) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, m = Math.max(1, Math.round(l / 1.45)), ry = Math.atan2(-uz, ux), nr = Math.round(h / 0.66), dh = h / nr;
  const P = (u, w) => [a[0] + ux * u - n[0] * w, a[1] + uz * u - n[1] * w];
  for (let k = 0; k <= m; k++) { const [x, z] = P(l * k / m, prof / 2); q.add(pierre(B(0.13, h + 0.1, prof, PIERRE, x, YS + h / 2, z, ry))); }
  for (let r = 0; r <= nr; r++) { const [x, z] = P(l / 2, prof / 2 - 0.02); q.add(pierre(B(l + 0.15, r === nr ? 0.14 : 0.07, prof + 0.05, TAILLE, x, YS + r * dh + (r ? 0 : 0.04), z, ry), TAILLE)); }
  const e = 0.09, A = P(0, e), Z = P(l, e), dir = (Z[0] - A[0]) * n[1] - (Z[1] - A[1]) * n[0] < 0; for (let r = 0; r < nr; r++) { const y0 = YS + r * dh + 0.05, plein = 0.72 + 0.28 * Math.abs(Math.sin(r * 2.3 + a[0] + a[1])); q.culs(dir ? Z : A, dir ? A : Z, y0, y0 + (dh - 0.06) * plein); }
  { const y0 = YS + 0.05, [x, z] = P(l / 2, prof - 0.03); q.add(teinter(B(l, h - 0.1, 0.03, '#17130f', x, y0 + h / 2, z, ry), '#17130f', T.lisse)); }
  const c = [P(-0.1, -0.04), P(l + 0.1, prof)]; q.mur(Math.min(c[0][0], c[1][0]), Math.min(c[0][1], c[1][1]), Math.max(c[0][0], c[1][0]), Math.max(c[0][1], c[1][1]), h);
}
// une barrique couchée (axe x), ses cercles, sa bonde ; une seule géométrie, en instances
let GB = null;
export function geoBarrique() {
  if (GB) return GB; const g = [], X = [-0.47, -0.3, 0, 0.3, 0.47], R = [0.3, 0.342, 0.362, 0.342, 0.3];
  for (let k = 0; k < 4; k++) g.push(bois(C(R[k], R[k + 1], X[k + 1] - X[k], 14, DOUELLE, (X[k] + X[k + 1]) / 2, 0, 0, 'x', 0, 0), k === 1 || k === 2 ? '#7a4a2c' : DOUELLE));
  for (const s of [-1, 1]) { g.push(bois(C(0.285, 0.285, 0.02, 14, CLAIR, s * 0.445, 0, 0, 'x'), CLAIR)); for (const [x, r] of [[0.45, 0.312], [0.33, 0.342], [0.17, 0.362]]) g.push(C(r, r, 0.035, 14, '#3a3a3e', s * x, 0, 0, 'x', 0, 0)); }
  g.push(C(0.035, 0.035, 0.04, 8, '#c9b48a', 0, 0.37, 0)); return (GB = indexer(fusion(net(g)), true));
}
// un palox du domaine (nos caisses, vides ou de matériel) : ses lattes, ses patins
let GP = null;
function geoCaisse() { if (GP) return GP; const g = []; for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const c = k % 2 ? '#a8957c' : '#96836b'; g.push(bois(B(1.2, 0.14, 0.03, c, 0, 0.2 + k * 0.165, s * 0.485), c), bois(B(0.03, 0.14, 0.94, c, s * 0.585, 0.2 + k * 0.165, 0), c)); } for (const x of [-0.56, 0.56]) for (const z of [-0.46, 0.46]) g.push(bois(B(0.08, 0.72, 0.08, BOIS, x, 0.4, z))); g.push(bois(B(1.16, 0.04, 0.96, BOIS3, 0, 0.12, 0), BOIS3)); for (const x of [-0.5, 0, 0.5]) g.push(bois(B(0.1, 0.1, 0.96, BOIS2, x, 0.05, 0), BOIS2)); return (GP = indexer(fusion(net(g)), true)); }
// les suspensions : une au-dessous de chaque lampe du plan (souterrain.js : LAMPES) ; l'abat-jour d'émail, l'ampoule
function suspensions(q, noms) {
  for (const [x, y, z, , , , genre] of LAMPES) {
    if (genre || (q.nom === 'entree' && y < 3) || !noms.includes(salleDe(x, z)) || (q.nom === 'salle' && y > 1)) continue; const h = voute(x, z), v = YS + y + 0.28;
    if (y < 1) { q.add(B(0.34, 0.1, 0.34, FER, x, YS + 0.05, z), C(0.11, 0.13, 0.12, 10, CUIVRE, x, YS + 0.15, z), C(0.1, 0.1, 0.02, 10, LAMPE, x, YS + 0.215, z)); continue; } // (celles du sol)
    if (h - y > 0.5) q.add(C(0.012, 0.012, YS + h - v, 4, FER, x, (YS + h + v) / 2, z, 'y', 0, 0));
    q.add(C(0.05, 0.26, 0.16, 12, '#2f4a40', x, v - 0.02, z, 'y', 0, 1), C(0.24, 0.24, 0.02, 12, '#e8e2d0', x, v - 0.095, z), BOULE(0.075, LAMPE, x, v - 0.14, z, 1, 1.2, 1, 1));
  }
}

/* ---------------------------------------------------------------- les mannequins de bois des tableaux
   Des silhouettes de menuisier, habillées de toile : on voit tout de suite que ce sont des figures. J : les articulations
   dans leur repère (avant = +z) ; tournées de cap. */
export function mannequin(q, x, z, cap, pose, outil) {
  const at = new Atelier(), V = (a, b, r, c, ty) => barre(at, a, b, r, c, ty), P = {
    pic: { b: [0, 1.0, 0], c: [0, 1.42, 0.12], t: [0, 1.62, 0.2], mg: [-0.1, 1.72, 0.42], md: [0.12, 1.5, 0.5], pg: [-0.14, 0, 0.3], pd: [0.16, 0, -0.22] },
    scie: { b: [0, 0.92, 0], c: [0, 1.3, 0.24], t: [0, 1.5, 0.38], mg: [-0.12, 1.0, 0.62], md: [0.12, 1.0, 0.62], pg: [-0.15, 0, 0.34], pd: [0.15, 0, -0.28] },
    pousse: { b: [0, 0.9, -0.1], c: [0, 1.22, 0.3], t: [0, 1.4, 0.5], mg: [-0.22, 0.95, 0.8], md: [0.22, 0.95, 0.8], pg: [-0.13, 0, 0.12], pd: [0.13, 0, -0.62] },
    assis: { b: [0, 0.5, 0], c: [0, 0.98, 0.05], t: [0, 1.2, 0.1], mg: [-0.16, 0.66, 0.34], md: [0.18, 0.72, 0.36], pg: [-0.14, 0, 0.5], pd: [0.14, 0, 0.52] },
  }[pose], c = P.c, b = P.b, m = (a, d, k) => [(a[0] + d[0]) / 2, (a[1] + d[1]) / 2, (a[2] + d[2]) / 2 + k], TO = ['#8a7a5c', '#6d7480', '#8b5a44'][Math.floor(Math.abs(x * 7 + z)) % 3], G = [];
  V(b, c, 0.17, TO, T.tissu); V([-0.19, c[1], c[2]], [0.19, c[1], c[2]], 0.085, TO, T.tissu);
  for (const [s, M] of [[-1, P.mg], [1, P.md]]) { const e = [s * 0.21, c[1], c[2]], co = m(e, M, -0.08); V(e, co, 0.055, TO, T.tissu); V(co, M, 0.045, '#d8b98c', T.bois); G.push(BOULE(0.06, '#c9a273', ...M)); }
  for (const [s, F] of [[-1, P.pg], [1, P.pd]]) { const e = [s * 0.1, b[1], b[2]], g = m(e, F, 0.1); V(e, g, 0.08, '#4c4740', T.tissu); V(g, [F[0], 0.08, F[2]], 0.06, '#4c4740', T.tissu); G.push(B(0.11, 0.09, 0.26, BOIS2, F[0], 0.05, F[2] + 0.05)); }
  G.push(bois(BOULE(0.115, '#d8b98c', P.t[0], P.t[1] + 0.06, P.t[2], 0.9, 1.15, 1, 1), '#d8b98c'), C(0.1, 0.17, 0.07, 10, '#4a4038', P.t[0], P.t[1] + 0.17, P.t[2]));
  if (outil === 'pic') { V([-0.1, 1.72, 0.42], [0.14, 1.32, 0.78], 0.02, BOIS3, T.bois); V([-0.32, 1.86, 0.3], [0.02, 1.82, 0.5], 0.028, FER2, T.lisse); }
  if (outil === 'lampe') { G.push(C(0.06, 0.08, 0.16, 8, CUIVRE, P.md[0], P.md[1] - 0.14, P.md[2]), BOULE(0.045, LAMPE, P.md[0], P.md[1] - 0.03, P.md[2])); }
  for (const g of [...at.geos(), ...G]) q.add(deplacer(tournerY(g, cap), x, YS, z));
}
export const bloc = (q, x, y, z, w, h, d, ry = 0) => q.add(pierre(B(w, h, d, TAILLE, x, YS + y + h / 2, z, ry), TAILLE));

/* ---------------------------------------------------------------- la voie : la même courbe pour les rails et pour le train */
export const COURBE = (() => {
  const n = VOIE.length, L = []; for (let i = 0; i < n; i++) { const [a, b, c, d] = [VOIE[(i + n - 1) % n], VOIE[i], VOIE[(i + 1) % n], VOIE[(i + 2) % n]], m = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 0.7)); for (let k = 0; k < m; k++) { const t = k / m; L.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); } }
  let s = 0; const D = L.map((p, i) => { const q = L[(i + 1) % L.length], r = s; s += Math.hypot(q[0] - p[0], q[1] - p[1]); return r; }); return { L, D, l: s };
})();
export function surVoie(s, o) {
  const { L, D, l } = COURBE; s = ((s % l) + l) % l; let i = 0, j = L.length - 1; while (i < j) { const m = (i + j + 1) >> 1; if (D[m] <= s) i = m; else j = m - 1; }
  const a = L[i], b = L[(i + 1) % L.length], e = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = (s - D[i]) / e; o.x = a[0] + (b[0] - a[0]) * t; o.z = a[1] + (b[1] - a[1]) * t; o.h = Math.atan2(b[0] - a[0], b[1] - a[1]); return o;
}
// l'abscisse de la voie au plus près d'un point
export const PRES = (x, z) => { let m = 1e9, s = 0; const o = { x: 0, z: 0, h: 0 }; for (let u = 0; u < COURBE.l; u += 0.5) { surVoie(u, o); const d = Math.hypot(o.x - x, o.z - z); if (d < m) { m = d; s = u; } } return s; };
function rails(q, pts, ferme) {
  const at = q.at, n = pts.length, N = ferme ? n : n - 1, nor = i => { const a = pts[ferme ? (i + n - 1) % n : Math.max(0, i - 1)], b = pts[ferme ? (i + 1) % n : Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; };
  for (const s of [-0.3, 0.3]) for (let i = 0; i < N; i++) {
    const a = pts[i % n], b = pts[(i + 1) % n], na = nor(i % n), nb = nor((i + 1) % n), P = (p, m, d, y) => [p[0] + m[0] * (s + d), YS + y, p[1] + m[1] * (s + d)], e = 0.03;
    at.quad(P(a, na, -e, 0.12), P(b, nb, -e, 0.12), P(b, nb, e, 0.12), P(a, na, e, 0.12), '#8b8f96', T.lisse, [0, 1, 0]);
    for (const d of [-e, e]) at.quad(P(a, na, d, 0), P(b, nb, d, 0), P(b, nb, d, 0.12), P(a, na, d, 0.12), '#5a4338', T.lisse, [na[0] * d, 0, na[1] * d]);
  }
  let r = 0; for (let i = 0; i < N; i++) { const a = pts[i % n], b = pts[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (; r < l; r += 0.72) q.tr.push([a[0] + (b[0] - a[0]) * r / l, YS + 0.03, a[1] + (b[1] - a[1]) * r / l, Math.atan2(b[0] - a[0], b[1] - a[1])]); r -= l; }
}
// un wagonnet basculant (les vieux, à pierre), en instances
let GW = null;
export function geoWagonnet() { if (GW) return GW; const at = new Atelier(), g = [], a = 0.62, b = 0.4, c = 0.75; const p = (x, y, z) => [x, y, z]; for (const s of [-1, 1]) { at.quad(p(s * b, 0.45, -a), p(s * b, 0.45, a), p(s * 0.62, 1.1, c), p(s * 0.62, 1.1, -c), '#6d4a3a', T.lisse, [s, -0.3, 0]); at.quad(p(s * b, 0.45, -a), p(s * b, 0.45, a), p(s * 0.62, 1.1, c), p(s * 0.62, 1.1, -c), '#4c352b', T.lisse, [-s, 0.3, 0]); for (const f of [-1, 1]) at.quad(p(-b, 0.45, s * a), p(b, 0.45, s * a), p(0.62, 1.1, s * c), p(-0.62, 1.1, s * c), f > 0 ? '#6d4a3a' : '#4c352b', T.lisse, [0, 0, s * f]); g.push(B(0.06, 0.06, 1.55, '#4a3228', s * 0.63, 1.11, 0), B(1.3, 0.06, 0.06, '#4a3228', 0, 1.11, s * 0.76), B(0.1, 0.12, 1.5, FER, s * 0.24, 0.33, 0)); for (const z of [-0.38, 0.38]) g.push(C(0.15, 0.15, 0.06, 12, FER2, s * 0.3, 0.27, z, 'x')); } at.quad(p(-b, 0.45, -a), p(b, 0.45, -a), p(b, 0.45, a), p(-b, 0.45, a), '#4c352b', T.lisse, [0, 1, 0]); return (GW = indexer(fusion(net([...at.geos(), ...g])), true)); }

/* ---------------------------------------------------------------- les salles */
const SALLES = {
  entree(q) {
    // deux bancs de pierre taillés le long des murs, des lanternes ; l'enseigne au bout
    for (const s of [-1, 1]) for (const z of [366, 373.4]) { q.add(pierre(B(0.42, 0.44, 2.2, PIERRE, 3 + s * 3.46, YS + 0.22, z))); q.mur(3 + (s > 0 ? 3.24 : -3.7), z - 1.1, 3 + (s > 0 ? 3.7 : -3.24), z + 1.1, 0.44); }
    for (const s of [-1, 1]) for (const z of [362, 370, 378]) q.add(B(0.06, 0.06, 0.3, FER, 3 + s * 3.5, YS + 2.75, z), B(0.18, 0.3, 0.18, LAMPE, 3 + s * 3.36, YS + 2.5, z), B(0.24, 0.04, 0.24, FER, 3 + s * 3.36, YS + 2.67, z), B(0.24, 0.04, 0.24, FER, 3 + s * 3.36, YS + 2.33, z));
    panneau(q.P, 'plan-0', 6.6, YS + 1.75, 382.2, 1.9, -Math.PI / 2); q.add(bois(B(0.06, 0.8, 2.06, BOIS, 6.66, YS + 1.75, 382.2)));
    // la bande de roulement : deux bandes de dalles, usées
    for (const s of [-1, 1]) for (let z = 357.2; z < 384; z += 1.22) q.add(pierre(B(0.86, 0.02, 1.18, z % 2 > 1 ? '#cbbf9f' : '#d9cdb2', 3 + s * 0.92, YS + 0.004, z), '#cbbf9f'));
  },
  depot(q) {
    // les arches de pierre de taille aux passages ; les deux bandes de dalles du tour, où roulent les véhicules
    arche(q, 22.9, 405, true, 3.4, 3.6, 1.8); arche(q, -16.7, 404.5, true, 2.7, 3.1, 1.5); arche(q, 18.8, 388.3, false, 2.2, 2.9, 1.3);
    for (const w of [-0.92, 0.92]) for (let i = 0; i < TOUR.length - 1; i++) { const [ax, az] = TOUR[i], [bx, bz] = TOUR[i + 1], l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, n = Math.max(1, Math.round(l / 1.22)); for (let k = 0; k < n; k++) { const t = (k + 0.5) * l / n, c = (i + k) % 2 ? '#d8c7aa' : '#e6d8bf'; q.add(pierre(B(0.86, 0.02, l / n - 0.04, c, ax + ux * t - uz * w, YS + 0.004 + 0.0008 * (i % 2), az + uz * t + ux * w, Math.atan2(ux, uz)), c)); } }
    // l'îlot : deux grands casiers à deux faces entre les piliers ; le long des murs, d'autres
    for (const x of [0.9, 5.1]) { casier(q, [x + 0.46, 401.4], [x + 0.46, 408.6], 4.0, [1, 0], 0.46); casier(q, [x - 0.46, 401.4], [x - 0.46, 408.6], 4.0, [-1, 0], 0.46); }
    casier(q, [-7.5, 421.4], [-1.7, 421.4], 4.2, [0, -1], 0.42); casier(q, [7.7, 421.4], [11.4, 421.4], 4.2, [0, -1], 0.42); casier(q, [-16.4, 392.8], [-16.4, 400.6], 4.4, [1, 0], 0.42); casier(q, [12.8, 388.7], [15.9, 388.7], 4.4, [0, 1], 0.42);
    // le cœur de l'îlot : la réserve en palox grisés, quatre de haut ; à ses deux bouts, une pyramide de barriques
    const RES = []; for (const x of [2.36, 3.64]) for (let k = 0; k < 6; k++) for (let y = 0; y < 4; y++) RES.push([x, YS + y * 0.78, 402.1 + k * 1.16, Math.PI / 2 + 0.03 * Math.sin(x * 9 + k * 5 + y * 3)]);
    for (const [x, z, n] of [[-13.5, 419.3, 3], [-12.2, 419.4, 4], [-10.9, 419.3, 3], [-9.6, 419.4, 2], [-13.0, 420.5, 4], [-11.7, 420.6, 4], [-10.4, 420.5, 4], [-9.1, 420.6, 3], [21.4, 390.6, 3], [20.1, 390.2, 2]]) { for (let k = 0; k < n; k++) RES.push([x, YS + k * 0.78, z, 0.05 * Math.sin(x * 7 + k * 2)]); q.mur(x - 0.64, z - 0.54, x + 0.64, z + 0.54, n * 0.78); }
    q.instances(geoCaisse(), RES, 'réserve'); const BQ = []; for (const [z, s] of [[399.9, 1], [410.1, -1]]) { for (let r = 0; r < 4; r++) for (let k = 0; k < 5 - r; k++) BQ.push([3 + (k - (4 - r) / 2) * 0.76, YS + 0.37 + r * 0.645, z, Math.PI / 2 * s]); q.mur(0.9, z - 0.5, 5.1, z + 0.5, 2.6); q.add(bois(B(4.2, 0.1, 0.12, BOIS, 3, YS + 0.05, z - 0.3)), bois(B(4.2, 0.1, 0.12, BOIS, 3, YS + 0.05, z + 0.3))); }
    q.instances(geoBarrique(), BQ, 'pyramides'); for (const x of [14.6, 17.1, 19.6]) foudre(q, x, 420.4, true); q.mur(13.3, 418.9, 20.9, 421.8, 2.7);
    // ce qu'on est en train de ranger, dans l'îlot, hors du tour : le casier qu'on remplit, son échelle, des cartons sur une
    // palette et sur un diable, des palettes vides, la table où l'on mire les bouteilles
    { casier(q, [8.5, 401.6], [8.5, 404.6], 1.9, [1, 0], 0.46); const e = [[7.7, 0, 401.9], [7.2, 1.86, 401.9]]; for (const s of [-0.2, 0.2]) barre(q.at, [e[0][0], YS, e[0][2] + s], [8.1, YS + 2.6, e[1][2] + s], 0.03, CLAIR, T.bois); for (let k = 1; k < 8; k++) q.add(bois(B(0.05, 0.03, 0.42, CLAIR, 7.7 + 0.4 * k / 8, YS + 2.6 * k / 8, 401.9), CLAIR)); q.mur(7.55, 401.6, 8.1, 402.2, 1.6);
      const palette = (x, z, n) => { for (let i = 0; i < n; i++) { const y = YS + i * 0.15; for (let k = 0; k < 5; k++) q.add(bois(B(1.2, 0.022, 0.13, '#a98d63', x, y + 0.13, z - 0.42 + k * 0.21), '#a98d63')); for (const k of [-0.54, 0, 0.54]) q.add(bois(B(0.1, 0.1, 0.96, '#8d7450', x + k, y + 0.065, z), '#8d7450')); } }, CT = [], pile = (x, z, nx, nz, h, y0) => { for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) for (let k = 0; k < h - ((i + j) % 2 && h > 2 ? 1 : 0); k++) CT.push([x + (i - (nx - 1) / 2) * 0.44, y0 + k * 0.32, z + (j - (nz - 1) / 2) * 0.34, 0.03 * Math.sin(i * 5 + j * 3 + k)]); };
      palette(-1.9, 402.4, 1); pile(-1.9, 402.4, 2, 2, 3, YS + 0.145); q.mur(-2.5, 401.9, -1.3, 402.9, 1.1); palette(-1.8, 407.6, 5); q.mur(-2.4, 407.1, -1.2, 408.1, 0.8); palette(8.2, 408.4, 1); pile(8.2, 408.4, 2, 2, 2, YS + 0.145); q.mur(7.6, 407.9, 8.8, 408.9, 0.9);
      { const x = -1.9, z = 405; for (const s of [-0.2, 0.2]) { barre(q.at, [x + s, YS + 0.12, z], [x + s, YS + 1.35, z - 0.35], 0.022, '#2f5d8a', T.lisse); q.add(C(0.13, 0.13, 0.06, 14, FER, x + s * 1.35, YS + 0.13, z - 0.05, 'x'), C(0.06, 0.06, 0.07, 10, '#c9ccd1', x + s * 1.35, YS + 0.13, z - 0.05, 'x')); } q.add(B(0.46, 0.02, 0.26, '#2f5d8a', x, YS + 0.03, z + 0.13), B(0.42, 0.03, 0.03, '#2f5d8a', x, YS + 0.7, z - 0.165), B(0.42, 0.03, 0.03, '#2f5d8a', x, YS + 1.33, z - 0.345)); for (let k = 0; k < 2; k++) CT.push([x, YS + 0.05 + k * 0.32, z + 0.16 - k * 0.03, 0]); q.mur(x - 0.3, z - 0.4, x + 0.3, z + 0.34, 1.3); }
      { const x = 8.0, z = 398.6; q.add(bois(B(1.6, 0.06, 0.7, BOIS, x, YS + 0.86, z))); for (const a of [-0.72, 0.72]) for (const b of [-0.28, 0.28]) q.add(bois(B(0.07, 0.84, 0.07, BOIS2, x + a, YS + 0.42, z + b), BOIS2)); for (let k = 0; k < 7; k++) q.add(C(0.037, 0.037, 0.21, 8, '#2c4636', x - 0.62 + k * 0.11, YS + 0.995, z + 0.12 * (k % 2)), C(0.014, 0.03, 0.09, 8, '#2c4636', x - 0.62 + k * 0.11, YS + 1.145, z + 0.12 * (k % 2))); q.add(C(0.02, 0.02, 0.4, 6, FER, x + 0.5, YS + 1.09, z), C(0.05, 0.15, 0.12, 10, '#2f4a40', x + 0.5, YS + 1.32, z, 'y', 0, 1), BOULE(0.05, LAMPE, x + 0.5, YS + 1.26, z, 1, 1, 1, 1), teinter(B(0.3, 0.015, 0.22, '#f0ece4', x + 0.15, YS + 0.9, z - 0.16), '#f0ece4', T.tissu)); q.mur(x - 0.85, z - 0.38, x + 0.85, z + 0.38, 1.0); }
      q.instances(geoCarton(), CT, 'cartons'); }
    // les niches et leurs lampes, taillées aux murs de l'est ; les ornières des véhicules vers les galeries
    for (const z of [391.6, 401.0, 409.2, 418.8]) niche(q, 22.86, z, -1);
    orniere(q, [[12.6, 405], [24, 405], [40, 405]]); orniere(q, [[-6.6, 412.4], [-10, 408.6], [-14, 405], [-27, 404.6]]);
 for (const [a, b] of [[393.2, 399.8], [410.4, 417.4]]) casier(q, [22.4, a], [22.4, b], 4.5, [-1, 0], 0.42);
    casier(q, [-16.4, 411.2], [-16.4, 417.4], 4.4, [1, 0], 0.42);
    // les ardoises des lots, au bout de chaque casier
    [[0.9, 401.3, Math.PI, 0], [5.1, 401.3, Math.PI, 1], [0.9, 408.75, 0, 0], [5.1, 408.75, 0, 1]].forEach(([x, z, cap, i]) => panneau(q.P, 'ardoise-' + i, x, YS + 1.75, z + Math.cos(cap) * 0.02, 0.86, cap));
    for (const [i, z] of [[3, 396.5], [5, 414]]) panneau(q.P, 'ardoise-' + i, 22.36, YS + 4.8, z, 0.9, -Math.PI / 2); panneau(q.P, 'ardoise-6', -4.6, YS + 4.5, 421.36, 0.9, Math.PI);
    // l'élevage en bouteille (Teddy, 27/12/2026) : le panneau, sur le chemin de qui entre, près du bureau de Basile ; les coins des
    // cuvées : un bandeau lie de vin sur les rouges, paille sur les blancs ; le crémant couché sur lattes, à l'ouest de l'îlot
    { const X = -7.8, Z = 389.85, a = 1.15, g = []; for (const e of [-1.45, 1.45]) g.push(bois(B(0.1, 2.75, 0.1, BOIS2, e, 1.37, -0.08), BOIS2)); g.push(bois(B(3.14, 1.28, 0.05, BOIS, 0, 2.05, -0.05))); for (const m of g) q.add(deplacer(tournerY(m, a), X, YS, Z)); panneau(q.P, 'elevage-0', X, YS + 2.05, Z, 3.0, a); for (const e of [-1.1, -0.4, 0.4, 1.1]) q.mur(X + Math.cos(a) * e - 0.3, Z - Math.sin(a) * e - 0.42, X + Math.cos(a) * e + 0.3, Z - Math.sin(a) * e + 0.42, 1.4); }
    for (const [x, c] of [[0.9, '#7a2433'], [5.1, '#d8b56a']]) for (const s of [-1, 1]) q.add(teinter(B(0.03, 0.2, 7.3, c, x + s * 0.475, YS + 4.13, 405), c, T.lisse));
    { const x = -1.9, V = [], LA = []; for (const z of [396.4]) for (let r = 0; r < 9; r++) { for (let k = 0; k < 15 - (r & 1); k++) for (const s of [-1, 1]) V.push([x + s * 0.17, YS + 0.13 + r * 0.108, z - 0.72 + k * 0.1 + (r & 1) * 0.05, s > 0 ? 0 : Math.PI]); for (const s of [-0.36, -0.1, 0.1, 0.36]) LA.push([x + s, YS + 0.082 + r * 0.108, z, 0]); }
      q.instances(indexer(fusion(net([C(0.044, 0.044, 0.2, 8, '#2c4636', 0.06, 0, 0, 'x'), C(0.044, 0.016, 0.1, 8, '#2c4636', -0.09, 0, 0, 'x')])), true), V, 'crémant sur lattes'); q.instances(bois(B(0.035, 0.018, 1.52, CLAIR, 0, 0, 0), CLAIR), LA, 'lattes');
      for (const z of [395.58, 397.22]) for (const s of [-0.42, 0.42]) q.add(bois(B(0.08, 1.2, 0.08, BOIS, x + s, YS + 0.6, z))); q.add(bois(B(0.92, 0.07, 1.72, BOIS, x, YS + 0.035, 396.4))); q.mur(x - 0.46, 395.5, x + 0.46, 397.3, 1.3);
      q.add(bois(B(0.05, 1.0, 0.05, BOIS2, x, YS + 1.55, 395.56), BOIS2)); panneau(q.P, 'ardoise-2', x, YS + 1.9, 395.51, 0.86, Math.PI); panneau(q.P, 'ardoise-2', x - 0.02, YS + 1.9, 395.62, 0.86, 0); }
    // le bureau du gardien : une table, sa lampe, le registre, le poêle, les clés au mur
    const x = -12.6, z = 390.2; q.add(bois(B(0.9, 0.06, 1.7, CLAIR, x, YS + 0.76, z), CLAIR)); for (const a of [-0.36, 0.36]) for (const b of [-0.74, 0.74]) q.add(bois(B(0.07, 0.74, 0.07, BOIS, x + a, YS + 0.37, z + b)));
    q.add(B(0.3, 0.05, 0.42, '#7a2433', x + 0.1, YS + 0.815, z + 0.1), B(0.28, 0.02, 0.4, '#efe6d3', x + 0.1, YS + 0.85, z + 0.1), C(0.07, 0.09, 0.03, 10, FER, x - 0.2, YS + 0.8, z - 0.5), C(0.012, 0.012, 0.34, 5, FER, x - 0.2, YS + 0.97, z - 0.5), C(0.06, 0.15, 0.14, 12, '#2f5d50', x - 0.2, YS + 1.18, z - 0.5), BOULE(0.05, LAMPE, x - 0.2, YS + 1.1, z - 0.5, 1, 1, 1, 1), C(0.045, 0.04, 0.1, 10, '#e9e4d8', x + 0.25, YS + 0.84, z - 0.42));
    q.add(bois(B(0.44, 0.05, 0.44, BOIS2, x - 0.85, YS + 0.46, z), BOIS2)); for (const a of [-0.18, 0.18]) for (const b of [-0.18, 0.18]) q.add(bois(B(0.04, 0.46, 0.04, BOIS2, x - 0.85 + a, YS + 0.23, z + b), BOIS2)); q.add(bois(B(0.04, 0.5, 0.44, BOIS2, x - 1.06, YS + 0.72, z), BOIS2)); q.mur(x - 0.46, z - 0.86, x + 0.46, z + 0.86, 0.8);
    panneau(q.P, 'enseigne-chais', 18.8, YS + 3.35, 388.6, 2.6, 0); panneau(q.P, 'enseigne-fetes', 22.6, YS + 4.7, 405, 3.4, -Math.PI / 2); panneau(q.P, 'enseigne-gare', -15.6, YS + 4.0, 404.5, 3.2, Math.PI / 2); panneau(q.P, 'enseigne-sortie', 3, YS + 5.4, 400.6, 2.8, Math.PI);
    q.add(bois(B(3.0, 0.1, 0.1, BOIS, 3, YS + 5.8, 400.66)), C(0.012, 0.012, 2.4, 4, FER, 1.8, YS + 6.9, 400.66), C(0.012, 0.012, 2.4, 4, FER, 4.2, YS + 6.9, 400.66));
    // le transpalette du dépôt, une échelle contre les casiers, des caisses de bouteilles ouvertes
    { const X = -5.6, Z = 419.9; q.add(B(0.16, 0.08, 1.15, '#d9a02e', X - 0.2, YS + 0.12, Z), B(0.16, 0.08, 1.15, '#d9a02e', X + 0.2, YS + 0.12, Z), B(0.5, 0.42, 0.18, '#d9a02e', X, YS + 0.3, Z - 0.62), C(0.02, 0.02, 1.05, 6, FER, X, YS + 0.95, Z - 0.7), B(0.42, 0.05, 0.05, FER, X, YS + 1.46, Z - 0.7)); q.mur(X - 0.35, Z - 0.8, X + 0.35, Z + 0.6, 0.5); }
  },
  chais(q) {
    arche(q, 18.8, 382.3, false, 2.2, 2.9, 1.3);
    // les barriques sur leurs chantiers, deux rangs de deux étages ; les foudres au fond
    const L = []; for (const [z, s] of [[368.3, 1], [380.9, -1]]) for (let k = 0; k < 16; k++) { const x = 13.4 + k * 0.98; if (s < 0 && x > 15.4 && x < 22.2) continue; L.push([x, YS + 0.52, z, Math.PI / 2]); if (k < 15 && !(s < 0 && x > 14.4 && x < 22.2)) L.push([x + 0.49, YS + 1.14, z, Math.PI / 2]); }
    q.instances(geoBarrique(), L, 'barriques');
    for (const [z, a, b] of [[368.3, 12.9, 28.6], [380.9, 12.9, 15.0], [380.9, 22.3, 28.6]]) { for (const e of [-0.3, 0.3]) q.add(bois(B(b - a, 0.16, 0.14, BOIS, (a + b) / 2, YS + 0.08, z + e))); q.mur(a, z - 0.52, b, z + 0.52, 1.5); }
    for (const z of [371.8, 374.5, 377.2]) { foudre(q, 27.6, z); }
    q.mur(26.4, 370.5, 29.6, 378.5, 2.7); panneau(q.P, 'ardoise-7', 26.5, YS + 3.0, 374.5, 0.9, -Math.PI / 2);
    // la table de tri au milieu : la pipette, les verres, un broc
    q.add(bois(C(0.34, 0.34, 0.9, 14, DOUELLE, 20, YS + 0.45, 374.5), DOUELLE), bois(C(0.5, 0.5, 0.05, 18, BOIS, 20, YS + 0.93, 374.5)), C(0.1, 0.12, 0.24, 10, CUIVRE, 20.12, YS + 1.07, 374.62)); for (const [a, b] of [[-0.2, 0.1], [-0.05, -0.22], [0.2, -0.12]]) q.add(C(0.035, 0.022, 0.09, 8, '#cfd6d6', 20 + a, YS + 1.08, 374.5 + b), C(0.006, 0.03, 0.08, 6, '#cfd6d6', 20 + a, YS + 1.0, 374.5 + b)); q.mur(19.5, 374, 20.5, 375, 0.95);
  },
  galerieE(q) {
    orniere(q, [[24, 405], [40, 405]]);
    arche(q, 36.3, 405, true, 3.4, 3.6, 1.8);
    // des niches et leurs bougies, le long des murs
    for (const z of [401.75, 408.25]) for (const x of [26, 29.5, 33]) { const s = z < 405 ? 1 : -1; q.add(teinter(B(0.8, 1.1, 0.08, '#4d4336', x, YS + 1.75, z + s * 0.1), '#4d4336', T.pierre), pierre(B(1.0, 0.1, 0.34, PIERRE, x, YS + 1.18, z + s * 0.16)), C(0.045, 0.05, 0.2, 8, '#efe6cc', x, YS + 1.33, z + s * 0.2), BOULE(0.03, LAMPE, x, YS + 1.47, z + s * 0.2, 1, 1.8, 1, 0)); }
  },
  galerieO(q) { arche(q, -25.7, 404.5, true, 2.7, 3.1, 1.5); for (const x of [-18.4, -21.4, -24.4]) etai(q, x, 404.5, Math.PI / 2, 2.45, 3.0); },
  salle: salleDesFetes,
  gare,
  voie,
  ...TRAVAIL,
};
// un foudre : couché, son fond vers l'ouest (ou vers le nord : s), sa porte, son robinet
export function foudre(q, X, z, s) {
  const R = 1.18, G = [bois(C(R, R * 1.04, 1.1, 24, DOUELLE, 0.55, 1.42, 0, 'x', 0, 0), DOUELLE), bois(C(R * 1.04, R, 1.1, 24, '#7a4a2c', -0.55, 1.42, 0, 'x', 0, 0), '#7a4a2c'), bois(C(R - 0.05, R - 0.05, 0.05, 24, CLAIR, -1.02, 1.42, 0, 'x'), CLAIR), ...[-0.98, -0.6, 0].map(e => C(R * 1.045, R * 1.045, 0.07, 24, '#3a3a3e', e, 1.42, 0, 'x', 0, 0)), bois(B(0.06, 0.62, 0.46, BOIS, -1.06, 0.86, 0)), B(0.05, 0.08, 0.66, FER, -1.11, 0.86, 0), C(0.03, 0.03, 0.16, 8, CUIVRE, -1.16, 0.52, 0, 'x'), B(0.12, 0.4, 1.9, BOIS2, -0.7, 0.2, 0), B(0.12, 0.4, 1.9, BOIS2, 0.7, 0.2, 0)];
  for (const g of G) q.add(deplacer(s ? tournerY(g, s === true ? -Math.PI / 2 : s) : g, X, YS, z));
}
// une niche en plein cintre dans un mur de l'est ou de l'ouest (s : vers où elle regarde), sa tablette, sa bougie
function niche(q, x, z, s) { q.add(teinter(B(0.1, 1.1, 0.7, '#4d4336', x + s * 0.06, YS + 1.75, z), '#4d4336', T.pierre), pierre(B(0.34, 0.1, 0.95, PIERRE, x + s * 0.16, YS + 1.15, z)), pierre(B(0.2, 0.16, 1.0, TAILLE, x + s * 0.1, YS + 2.38, z), TAILLE), C(0.045, 0.05, 0.2, 8, '#efe6cc', x + s * 0.2, YS + 1.3, z), BOULE(0.03, LAMPE, x + s * 0.2, YS + 1.44, z, 1, 1.8, 1, 0)); }
// deux ornières de terre tassée, le long d'un chemin
export function orniere(q, pts) { for (const w of [-0.86, 0.86]) for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, P = (t, e) => [ax + ux * t - uz * (w + e), YS + 0.007, az + uz * t + ux * (w + e)]; for (const e of [-0.2, 0, 0.2]) q.at.quad(P(-0.1, e - 0.1), P(l + 0.1, e - 0.1), P(l + 0.1, e + 0.1), P(-0.1, e + 0.1), e ? '#b39f82' : '#a08b6e', T.lisse, [0, 1, 0]); } }
// une arche de pierre de taille à l'entrée d'une galerie : ses jambages, ses claveaux (la même ellipse que la voûte)
export function arche(q, x, z, enX, demi, Hn, m, e = 0.36) {
  const at = q.at, P = (u, y, w) => (enX ? [x + w, YS + y, z + u] : [x + u, YS + y, z + w]), N = 13, a = demi - 0.16, b = m - 0.14, L = 0.72, pt = (k, r) => { const t = Math.PI * k / N; return [-(a + r) * Math.cos(t), Hn + (b + r) * Math.sin(t)]; }, no = (u, y, w) => (enX ? [w, y, u] : [u, y, w]);
  for (let k = 0; k < N; k++) { const c = k % 2 ? TAILLE : PIERRE, A = pt(k, 0), Bb = pt(k + 1, 0), Cc = pt(k + 1, L), D = pt(k, L), ta = Math.PI * (k + 0.5) / N; for (const s of [-1, 1]) at.quad(P(A[0], A[1], s * e), P(Bb[0], Bb[1], s * e), P(Cc[0], Cc[1], s * e), P(D[0], D[1], s * e), c, T.pierre, no(0, 0, s)); at.quad(P(A[0], A[1], -e), P(Bb[0], Bb[1], -e), P(Bb[0], Bb[1], e), P(A[0], A[1], e), '#cbbf9f', T.pierre, no(Math.cos(ta), -Math.sin(ta), 0)); at.quad(P(D[0], D[1], -e), P(Cc[0], Cc[1], -e), P(Cc[0], Cc[1], e), P(D[0], D[1], e), '#cbbf9f', T.pierre, no(-Math.cos(ta), Math.sin(ta), 0)); }
  for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const h = Hn / 6, w = L - (k % 2) * 0.12, c = k % 2 ? TAILLE : PIERRE, [X, Y, Z] = P(s * (a + w / 2), (k + 0.5) * h, 0); q.add(pierre(enX ? B(e * 2, h - 0.012, w, c, X, Y, Z) : B(w, h - 0.012, e * 2, c, X, Y, Z), c)); }
}
// un étai : deux montants, un chapeau, ses jambes de force ; en travers du chemin de cap h
function etai(q, x, z, h, demi, haut) {
  const co = Math.cos(h), si = Math.sin(h), at = q.at, P = (u, y) => [x + co * u, YS + y, z - si * u]; if (!q.etais) q.etais = [];
  for (const s of [-1, 1]) { barre(at, P(s * demi, 0), P(s * (demi - 0.06), haut), 0.11, BOIS, T.bois); barre(at, P(s * demi, haut - 0.6), P(s * (demi - 0.55), haut), 0.06, BOIS2, T.bois); }
  barre(at, P(-demi - 0.12, haut + 0.08), P(demi + 0.12, haut + 0.08), 0.12, BOIS, T.bois);
}
export const RONDES = [[39.7, 390.4], [39.7, 396.6], [40.7, 411.2], [40.7, 416.2], [59.3, 410.8], [59.3, 415.8], [59.3, 420.8]];
function salleDesFetes(q) {
  const S = q.S, SC = { x0: 41, x1: 59, z0: 379.2, z1: 386.4, h: 0.9 };
  // la scène : son plancher, sa face à panneaux, l'escalier de côté, le rideau de fond et ses pendants
  q.add(teinter(B(SC.x1 - SC.x0, 0.1, SC.z1 - SC.z0, '#8a5f3c', 50, YS + 0.85, (SC.z0 + SC.z1) / 2), '#8a5f3c', T.parquet)); for (let k = 0; k < 9; k++) q.add(bois(B(1.94, 0.74, 0.06, k % 2 ? BOIS : '#75502f', 42 + k * 2, YS + 0.42, SC.z1 - 0.02), BOIS)); q.add(B(18.1, 0.06, 0.1, '#d8b56a', 50, YS + 0.9, SC.z1 + 0.02));
  S.sols.push([SC.x0, SC.z0 - 1, SC.x1, SC.z1, SC.h]); for (let k = 0; k < 5; k++) { const h = 0.9 - (k + 1) * 0.15, x = SC.x1 + 0.16 + k * 0.32; q.add(bois(B(0.33, h, 1.8, k % 2 ? BOIS : '#75502f', x, YS + h / 2, 385.2))); S.sols.push([SC.x1 + k * 0.32, 384.3, SC.x1 + (k + 1) * 0.32, 386.1, h]); }
  q.mur(SC.x0, SC.z1 - 0.08, SC.x1, SC.z1 + 0.1, 0.9).sceneBord = true; q.mur(SC.x0 - 0.1, SC.z0, SC.x0 + 0.05, SC.z1, 0.9).sceneBord = true; q.mur(SC.x1 - 0.05, SC.z0 + 2.6, SC.x1 + 0.1, 384.28, 0.9).sceneBord = true; q.mur(SC.x1, 384.1, SC.x1 + 1.6, 384.28, 0.9); q.mur(SC.x1, 386.1, SC.x1 + 1.6, 386.3, 0.9);
  const drap = (x0, x1, z, y0, y1, c, n) => { const at = q.at, L = x1 - x0; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2), b = (i + 1) / (n * 2), f = k => z + 0.14 * (k % 2 ? 1 : -1); at.quad([x0 + a * L, y0, f(i)], [x0 + b * L, y0, f(i + 1)], [x0 + b * L, y1, f(i + 1)], [x0 + a * L, y1, f(i)], i % 2 ? c : '#64202c', T.tissu, [0, 0, 1]); } };
  drap(41.2, 58.8, 381.4, YS + 0.9, YS + 5.6, ROUGE, 26); for (const [a, b] of [[39.6, 42.4], [57.6, 60.4]]) drap(a, b, 385.7, YS + (a < 50 ? 0.0 : 1.0), YS + 6.0, ROUGE, 6);
  q.at.quad([39.6, YS + 5.4, 385.9], [60.4, YS + 5.4, 385.9], [60.4, YS + 6.5, 385.9], [39.6, YS + 6.5, 385.9], ROUGE, T.tissu, [0, 0, 1]); q.add(bois(B(21.4, 0.18, 0.2, BOIS2, 50, YS + 6.5, 385.8), BOIS2), B(20.8, 0.05, 0.03, '#d8b56a', 50, YS + 5.42, 385.93)); q.mur(41.2, 381.2, 58.8, 381.6, 5.6).scene = true;
  panneau(q.P, 'enseigne-fetes', 50, YS + 4.2, 381.62, 6.4, 0);
  // la perche des projecteurs, les enceintes, le pied du micro, un piano droit
  q.add(C(0.05, 0.05, 17, 6, FER2, 50, YS + 5.9, 388.6, 'x')); for (let k = 0; k < 8; k++) { const x = 43 + k * 2; q.add(C(0.13, 0.16, 0.34, 10, FER, x, YS + 5.62, 388.5), C(0.12, 0.12, 0.02, 10, ['#ffb0c0', '#a9c0ff', LAMPE][k % 3], x, YS + 5.44, 388.5)); } for (const x of [42.6, 57.4]) q.add(C(0.014, 0.014, 2.6, 4, FER, x, YS + 7.2, 388.6));
  for (const x of [40.2, 60.0]) { q.add(B(0.6, 1.5, 0.55, '#1d1e21', x, YS + 0.75, 387.6), B(0.52, 0.55, 0.5, '#26282c', x, YS + 1.8, 387.6)); for (const [y, r] of [[0.45, 0.2], [1.05, 0.2], [1.8, 0.17]]) q.add(C(r, r, 0.03, 14, '#3a3d42', x, YS + y, 387.88, 'z')); q.mur(x - 0.32, 387.3, x + 0.32, 387.9, 2.0); }
  q.add(bois(B(1.5, 1.2, 0.6, '#2b1d15', 44.2, YS + 1.5, 383.2), '#2b1d15'), B(1.36, 0.05, 0.26, '#f0ece4', 44.2, YS + 1.62, 383.6), B(1.44, 0.1, 0.34, '#2b1d15', 44.2, YS + 1.55, 383.62), B(0.8, 0.42, 0.34, '#2b1d15', 44.2, YS + 1.11, 384.3)); q.mur(43.4, 382.9, 45, 384.5, 2.1); q.add(C(0.014, 0.014, 1.5, 6, FER2, 50, YS + 1.65, 385.2), C(0.17, 0.17, 0.03, 12, FER, 50, YS + 0.92, 385.2), BOULE(0.045, '#2a2c30', 50, YS + 2.43, 385.22));
  // la piste : un parquet en étoile bordé d'un filet clair
  // (29/12/2026 : ciré ; sur ordinateur, un vrai miroir, miroir.js : un maillage à part, sa matière)
  const parquet = new Atelier();
  for (let i = 0; i < 16; i++) for (let j = 0; j < 10; j++) { const x = 42.4 + i * 0.95, z = 389.4 + j, y = YS + 0.016; parquet.quad([x, y, z], [x + 0.95, y, z], [x + 0.95, y, z + 1], [x, y, z + 1], (i + j) % 2 ? '#a9794c' : '#6e4629', T.parquet, [0, 1, 0]); }
  { const cx = 50, cz = 394.4, y = YS + 0.024, P = (a, r, h = 0) => [cx + Math.cos(a) * r, y + h, cz + Math.sin(a) * r], H8 = Math.PI / 8; for (let k = 0; k < 16; k++) parquet.quad(P(0, 0), P(k * H8, 3.3), P((k + 0.5) * H8, 3.3), P((k + 1) * H8, 3.3), '#5b3a2a', T.parquet, [0, 1, 0]); for (let k = 0; k < 8; k++) for (const s of [-1, 1]) { const a = k * 2 * H8; parquet.quad(P(0, 0, 0.007), P(a + s * H8, 1.25, 0.007), P(a + s * H8 * 0.5, 2.1, 0.007), P(a, 3.1, 0.007), s > 0 ? '#d6bf90' : '#a5503a', T.lisse, [0, 1, 0]); } }
 { const m = new THREE.Mesh(indexer(fusion(net(parquet.geos())), true), S.c.leger ? MAT : MAT_CIRE); m.name = 'souterrain : la piste'; m.geometry.computeBoundingBox(); m.userData.y = YS + 0.02; m.userData.U = CIRE; q.g.add(m); S.surPiste?.(m); }
 for (const [x, z, w, d] of [[50, 389.4, 15.4, 0.2], [50, 399.4, 15.4, 0.2], [42.4, 394.4, 0.2, 10.2], [57.6, 394.4, 0.2, 10.2]]) q.add(bois(B(w, 0.03, d, '#d6bf90', x, YS + 0.014, z), '#d6bf90'));
  // les longues tables, leurs nappes, leurs bancs, la vaisselle
  const V = [], BC = []; S.tables = []; for (const x of [47, 53]) {
    const z0 = 409.4, z1 = 421.4, zm = (z0 + z1) / 2, l = z1 - z0; q.add(teinter(B(0.95, 0.05, l, '#f0ece4', x, YS + 0.76, zm), '#f0ece4', T.tissu), teinter(B(0.97, 0.26, l + 0.02, '#e8e2d5', x, YS + 0.62, zm), '#e8e2d5', T.tissu), teinter(B(0.3, 0.008, l, ROUGE, x, YS + 0.79, zm), ROUGE, T.tissu)); for (let z = z0 + 0.6; z < z1; z += 2.7) q.add(bois(B(0.7, 0.7, 0.08, BOIS, x, YS + 0.35, z)));
    for (const s of [-0.82, 0.82]) { q.add(bois(B(0.32, 0.05, l, CLAIR, x + s, YS + 0.46, zm), CLAIR)); for (let z = z0 + 0.8; z < z1; z += 2.6) q.add(bois(B(0.28, 0.44, 0.06, BOIS, x + s, YS + 0.22, z))); }
    for (let z = z0 + 0.5, k = 0; z < z1 - 0.2; z += 0.78, k++) { for (const s of [-1, 1]) V.push([x + s * 0.3, YS + 0.79, z]); if (k % 2) BC.push([x, YS + 0.79, z + 0.2]); } q.mur(x - 1.0, z0 - 0.05, x + 1.0, z1 + 0.05, 0.8); S.tables.push([x, z0, z1]);
  }
  q.instances(indexer(fusion(net([C(0.125, 0.09, 0.015, 14, '#f6f3ec', 0, 0.008, 0), C(0.03, 0.02, 0.09, 8, '#d5dcdc', 0.02, 0.13, 0.19), C(0.005, 0.028, 0.07, 6, '#d5dcdc', 0.02, 0.05, 0.19)])), true), V, 'couverts');
  q.instances(indexer(fusion(net([C(0.05, 0.05, 0.11, 8, '#c9d3cc', 0, 0.06, 0), C(0.02, 0.02, 0.14, 6, '#efe6cc', 0, 0.12, 0), BOULE(0.022, LAMPE, 0, 0.215, 0, 1, 1.9, 1, 0), BOULE(0.07, '#4d6a34', 0.09, 0.04, 0.02, 1.2, 0.6, 1, 0)])), true), BC, 'bougies');
  // les tables rondes, autour de la piste et de chaque côté des grandes tables : la nappe jusqu'au sol, huit couverts, huit chaises
  const CH = [], FL = []; for (const [x, z] of RONDES) { q.add(teinter(C(0.92, 0.92, 0.03, 28, '#f0ece4', x, YS + 0.765, z), '#f0ece4', T.tissu), teinter(C(0.92, 1.02, 0.72, 28, '#e8e2d5', x, YS + 0.39, z, 'y', 0, 0), '#e8e2d5', T.tissu), teinter(C(0.4, 0.4, 0.008, 24, ROUGE, x, YS + 0.786, z), ROUGE, T.tissu)); for (let k = 0; k < 8; k++) { const a = (k + 0.5) * Math.PI / 4, c = Math.cos(a), s = Math.sin(a); V.push([x + c * 0.66, YS + 0.782, z + s * 0.66, -a - Math.PI / 2]); CH.push([x + c * 1.32, YS, z + s * 1.32, -a - Math.PI / 2]); } BC.push([x - 0.12, YS + 0.79, z]); FL.push([x + 0.13, YS + 0.79, z + 0.05]); q.mur(x - 1.15, z - 1.15, x + 1.15, z + 1.15, 0.9); }
  { const g = [bois(B(0.42, 0.05, 0.42, CLAIR, 0, 0.45, 0), CLAIR), bois(B(0.42, 0.16, 0.035, CLAIR, 0, 0.86, -0.2), CLAIR), teinter(B(0.38, 0.04, 0.38, ROUGE, 0, 0.49, 0), ROUGE, T.tissu)]; for (const x of [-0.18, 0.18]) g.push(bois(B(0.04, 0.44, 0.04, BOIS, x, 0.22, 0.18)), bois(B(0.04, 0.94, 0.04, BOIS, x, 0.47, -0.2))); q.instances(indexer(fusion(net(g)), true), CH, 'chaises'); }
  q.instances(indexer(fusion(net([C(0.06, 0.045, 0.14, 8, '#c9d3cc', 0, 0.07, 0), ...[[0, 0.24, 0, '#a5304a'], [0.08, 0.2, 0.03, '#efe6d3'], [-0.07, 0.21, 0.04, '#c25a6e'], [0.01, 0.2, -0.08, '#efe6d3'], [0.03, 0.17, 0.08, '#4d6a34'], [-0.05, 0.17, -0.05, '#4d6a34']].map(([x, y, z, c]) => BOULE(0.06, c, x, y, z, 1, 0.85, 1, 0))])), true), FL, 'bouquets');
  // les instruments sur la scène : la batterie, la contrebasse et la guitare sur leur pied, l'accordéon sur sa chaise, deux amplis
  { const X = 51.6, Z = 383.1, y = YS + 0.9, f = (r, h, x, yy, z, c, ax = 'y') => q.add(C(r, r, h, 18, c, X + x, y + yy, Z + z, ax, 0, 0), C(r - 0.01, r - 0.01, h + 0.02, 18, '#efe9dc', X + x, y + yy, Z + z, ax), C(r + 0.012, r + 0.012, 0.03, 18, '#c9ccd1', X + x + (ax === 'x' ? h / 2 : 0), y + yy + (ax === 'y' ? h / 2 : 0), Z + z + (ax === 'z' ? h / 2 : 0), ax, 0, 0)); f(0.3, 0.4, 0, 0.32, 0.2, ROUGE, 'z'); f(0.17, 0.2, -0.2, 0.78, 0.12, ROUGE); f(0.17, 0.2, 0.2, 0.78, 0.12, ROUGE); f(0.21, 0.34, 0.56, 0.45, -0.1, ROUGE); f(0.18, 0.13, -0.52, 0.62, -0.1, '#c9ccd1'); for (const [x, yy, z, r] of [[-0.72, 1.12, 0.25, 0.22], [0.7, 1.22, 0.25, 0.26], [-0.85, 0.86, -0.2, 0.18]]) q.add(C(r, r, 0.012, 18, '#d8b56a', X + x, y + yy, Z + z), C(0.012, 0.012, yy, 5, FER2, X + x, y + yy / 2, Z + z)); q.add(C(0.16, 0.16, 0.07, 12, FER, X, y + 0.5, Z - 0.42), C(0.02, 0.02, 0.48, 5, FER2, X, y + 0.24, Z - 0.42)); q.mur(X - 0.9, Z - 0.5, X + 0.9, Z + 0.45, 2.1);
    const corps = (x, z, k, c, l) => { q.add(bois(C(0.24 * k, 0.24 * k, 0.12 * k, 16, c, x, y + 0.34 * k, z, 'z'), c), bois(C(0.19 * k, 0.19 * k, 0.12 * k, 16, c, x, y + 0.66 * k, z, 'z'), c), bois(B(0.26 * k, 0.24 * k, 0.118 * k, c, x, y + 0.5 * k, z), c), bois(B(0.06 * k, l, 0.04 * k, BOIS2, x, y + 0.66 * k + l / 2, z + 0.04 * k), BOIS2), C(0.05 * k, 0.05 * k, 0.005, 12, '#1d1712', x, y + 0.58 * k, z + 0.064 * k, 'z')); q.mur(x - 0.3, z - 0.2, x + 0.3, z + 0.2, 2); }; corps(54.6, 383.0, 1.35, '#8a4a24', 0.85); corps(47.6, 383.2, 0.95, '#c98f4e', 0.6);
    for (const x of [46.6, 55.8]) { q.add(B(0.62, 0.56, 0.34, '#1d1e21', x, y + 0.28, 382.6), B(0.54, 0.4, 0.01, '#4a4038', x, y + 0.24, 382.776), B(0.54, 0.05, 0.012, '#c9ccd1', x, y + 0.5, 382.776)); q.mur(x - 0.32, 382.4, x + 0.32, 382.8, 1.5); }
    { const x = 49.0, z = 383.0; q.add(bois(B(0.42, 0.05, 0.42, CLAIR, x, y + 0.45, z), CLAIR), bois(B(0.42, 0.4, 0.04, CLAIR, x, y + 0.75, z - 0.2), CLAIR)); for (const a of [-0.17, 0.17]) for (const b of [-0.17, 0.17]) q.add(bois(B(0.04, 0.44, 0.04, BOIS, x + a, y + 0.22, z + b))); q.add(B(0.13, 0.32, 0.2, ROUGE, x - 0.16, y + 0.64, z), B(0.13, 0.32, 0.2, ROUGE, x + 0.16, y + 0.64, z), B(0.03, 0.3, 0.02, '#f0ece4', x + 0.17, y + 0.64, z + 0.105)); for (let k = 0; k < 6; k++) q.add(B(0.018, 0.29 - (k % 2) * 0.03, 0.18, k % 2 ? '#efe6d3' : '#25262a', x - 0.08 + k * 0.032, y + 0.64, z)); q.mur(x - 0.25, z - 0.25, x + 0.25, z + 0.25, 1.9); } }
  // les tentures : de larges rubans d'un mur à l'autre, pincés à la clé ; les fanions ; les tapisseries entre les piles
  const RU = ['#efe3cb', ROUGE, '#efe3cb', '#b9853f', '#efe3cb', ROUGE]; [389.4, 395.8, 401.4, 407.6, 413.2, 419.8].forEach((z, i) => { const N = 28, pt = (k, w) => { const t = k / N, x = 36.9 + 26.2 * t, u = Math.abs(2 * t - 1), y = Math.min(5.5 + 4.7 * (1 - u) - 1.25 * Math.sin(Math.PI * u), voute(x, z + w * 0.8) - 0.3) - 0.16 * (1 - Math.abs(w)), l = 0.22 + 0.62 * Math.sin(Math.PI * u); return [x, YS + y, z + w * l]; }; for (let k = 0; k < N; k++) for (const [a, b] of [[-1, 0], [0, 1]]) for (const s of [-1, 1]) { const o = p => [p[0], p[1] + s * 0.006, p[2]]; q.at.quad(o(pt(k, a)), o(pt(k + 1, a)), o(pt(k + 1, b)), o(pt(k, b)), RU[i], T.tissu, [0, s, 0]); } });
  for (const [z, d] of [[403.2, 0], [408.8, 3]]) { let p = null; for (let k = 0; k <= 44; k++) { const t = k / 44, x = 36.4 + 27.2 * t, y = YS + 4.9 - 0.9 * (1 - (2 * t - 1) ** 2), c = [ROUGE, '#d8b56a', '#3b5d7a', '#efe6d3', '#4f7a55'][(k + d) % 5]; if (p) { barre(q.at, p, [x, y, z], 0.01, '#efe6d3', T.lisse); if (k < 44) for (const s of [-1, 1]) q.at.tri([x - 0.2, y, z + s * 0.004], [x + 0.2, y, z + s * 0.004], [x, y - 0.46, z + s * 0.004], c, T.tissu, [0, 0, s]); } p = [x, y, z]; } }
  for (const [s, z] of [[-1, 393.6], [-1, 415.4], [1, 406.2], [1, 416.1]]) { const x = 50 + s * 13.62, Q = (z0, z1, y0, y1, c, e) => q.at.quad([x - s * e, YS + y0, z0], [x - s * e, YS + y0, z1], [x - s * e, YS + y1, z1], [x - s * e, YS + y1, z0], c, T.tissu, [-s, 0, 0]); Q(z - 1.25, z + 1.25, 1.0, 4.5, ROUGE, 0); Q(z - 1.1, z + 1.1, 1.16, 4.34, '#d8b56a', 0.008); Q(z - 1.02, z + 1.02, 1.24, 4.26, '#5e1b28', 0.016); for (const [a, b] of [[-0.27, 0], [0, 0], [0.27, 0], [-0.135, -0.24], [0.135, -0.24], [0, -0.48]]) q.add(C(0.13, 0.13, 0.03, 12, '#d8b56a', x - s * 0.03, YS + 2.9 + b, z + a, 'x')); q.add(B(0.03, 0.3, 0.05, '#d8b56a', x - s * 0.03, YS + 3.2, z), bois(C(0.035, 0.035, 2.8, 8, BOIS2, x - s * 0.04, YS + 4.55, z, 'z'), BOIS2)); }
  // la boule à facettes, au-dessus de la piste (ses lumières : souterrain-vie.js, le bal)
  { const P = (i, j, r = 0.42) => { const a = i * Math.PI / 9, b = j * Math.PI / 10; return [50 + r * Math.sin(b) * Math.cos(a), YS + 5.3 + r * Math.cos(b), 396.6 + r * Math.sin(b) * Math.sin(a)]; }, G5 = ['#8d97a3', '#e9eef4', '#5d6874', '#b9c2cc', '#747f8c']; for (let j = 0; j < 10; j++) for (let i = 0; i < 18; i++) { const a = (i + 0.5) * Math.PI / 9, b = (j + 0.5) * Math.PI / 10; q.at.quad(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), G5[(i * 3 + j * 7 + ((i * j) % 4)) % 5], T.lisse, [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)]); } }
  q.add(C(0.012, 0.012, voute(50, 396.6) - 5.7, 4, FER, 50, YS + (voute(50, 396.6) + 5.7) / 2, 396.6));
  // le bar, le long du mur de l'est : son comptoir de barriques, ses étagères ; le vestiaire à l'angle
  { const x = 60.4, z0 = 392, z1 = 400.6, zm = (z0 + z1) / 2; q.add(bois(B(0.7, 0.07, z1 - z0, '#4a2f20', x, YS + 1.1, zm), '#4a2f20')); const L = []; for (let z = z0 + 0.5; z < z1; z += 0.84) L.push([x + 0.02, YS + 0.5, z, 0, Math.PI / 2]); q.instances(geoBarrique(), L, 'comptoir'); q.mur(x - 0.4, z0, x + 0.4, z1, 1.15);
    for (const y of [1.0, 1.55, 2.1]) q.add(bois(B(0.3, 0.05, z1 - z0, BOIS, 63.55, YS + y, zm))); for (let z = z0; z <= z1 + 0.1; z += 1.72) q.add(bois(B(0.32, 2.5, 0.06, BOIS2, 63.55, YS + 1.25, z), BOIS2)); q.mur(63.3, z0, 64, z1, 2.4);
    const BT = []; for (const y of [1.03, 1.58, 2.13]) for (let k = 0; k < 40; k++) { const z = z0 + 0.2 + k * 0.21; if (Math.abs((z - z0) % 1.72) < 0.08) continue; BT.push([63.5, YS + y, z]); } q.instances(indexer(fusion(net([C(0.036, 0.036, 0.2, 7, '#25352b', 0, 0.1, 0), C(0.014, 0.034, 0.05, 7, '#25352b', 0, 0.225, 0, 'y', 0, 0), C(0.014, 0.014, 0.07, 6, ROUGE, 0, 0.28, 0), C(0.037, 0.037, 0.08, 7, '#efe6d3', 0, 0.09, 0, 'y', 0, 0)])), true), BT, 'bouteilles du bar');
    for (const y of [1.0, 1.55, 2.1]) q.add(B(0.03, 0.03, z1 - z0 - 0.1, LAMPE, 63.41, YS + y - 0.045, zm)); q.add(B(0.04, 0.05, z1 - z0 - 0.1, LAMPE, x - 0.33, YS + 1.04, zm)); for (const z of [393, 394.6, 396.2, 397.8, 399.4]) q.add(bois(C(0.18, 0.18, 0.05, 14, CLAIR, x - 0.85, YS + 0.76, z), CLAIR), C(0.02, 0.02, 0.74, 6, FER2, x - 0.85, YS + 0.38, z), C(0.17, 0.19, 0.03, 12, FER, x - 0.85, YS + 0.02, z));
    panneau(q.P, 'enseigne-bar', 63.72, YS + 3.0, zm, 3.2, -Math.PI / 2); for (const z of [394, 396.3, 398.6]) q.add(C(0.01, 0.01, 1.2, 4, FER, x, YS + 3.1, z), C(0.05, 0.17, 0.16, 10, CUIVRE, x, YS + 2.45, z, 'y', 0, 1), BOULE(0.06, LAMPE, x, YS + 2.36, z, 1, 1, 1, 1)); }
  { const x = 37.7; q.add(C(0.02, 0.02, 4, 6, FER2, x, YS + 1.75, 421, 'z'), bois(B(0.06, 1.8, 0.4, BOIS, x, YS + 0.9, 419)), bois(B(0.06, 1.8, 0.4, BOIS, x, YS + 0.9, 423)), bois(B(0.5, 0.05, 4.2, BOIS, x, YS + 1.95, 421))); ['#3b5d7a', '#7a2433', '#4a5240', '#2b2b30', '#8a6a48', '#54606e', '#6b4a30', '#3f3a4c'].forEach((c, i) => { const z = 419.5 + i * 0.42; q.add(teinter(B(0.42, 0.24, 0.12, c, x, YS + 1.58, z), c, T.tissu), teinter(C(0.13, 0.2, 0.8, 7, c, x, YS + 1.1, z), c, T.tissu)); }); q.mur(37.2, 418.9, 38.2, 423.1, 2); panneau(q.P, 'vestiaire-0', 36.35, YS + 2.75, 421, 1.7, Math.PI / 2); }
  // les trois lustres : une roue de fer et ses ampoules, une petite au-dessus ; les guirlandes d'un mur à l'autre
  const AM = [], roue = (x, y, z, r, n) => { for (const f of [r, r - 0.05]) q.add(C(f, f, 0.1, 28, f === r ? CUIVRE : FER, x, y, z, 'y', 0, 0)); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4; barre(q.at, [x - Math.cos(a) * r, y, z - Math.sin(a) * r], [x + Math.cos(a) * r, y, z + Math.sin(a) * r], 0.025, FER, T.lisse); } for (let k = 0; k < n; k++) { const a = k * 2 * Math.PI / n; AM.push([x + Math.cos(a) * r, y + 0.14, z + Math.sin(a) * r, 0, 0, 1.5]); } };
  for (const z of [392.5, 404.5, 416.5]) { const y = YS + 7.0; roue(50, y, z, 1.7, 16); roue(50, y + 0.9, z, 0.85, 8); q.add(C(0.03, 0.03, voute(50, z) - 6.9, 6, FER, 50, (YS + voute(50, z) + y) / 2, z)); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; barre(q.at, [50 + Math.cos(a) * 1.7, y, z + Math.sin(a) * 1.7], [50, y + 2, z], 0.012, FER, T.lisse); } }
  for (const [z0, z1] of [[390, 396], [396, 390], [401, 407], [407, 401], [410, 420], [420, 410]]) { let p = null; for (let k = 0; k <= 34; k++) { const t = k / 34, x = 36.3 + 27.4 * t, z = z0 + (z1 - z0) * t, y = YS + 5.0 - 1.1 * (1 - (2 * t - 1) ** 2) + 0.35; if (p) barre(q.at, p, [x, y, z], 0.008, FER, T.lisse); p = [x, y, z]; if (k % 2) AM.push([x, y - 0.07, z]); } }
  for (let k = 0; k < 18; k++) AM.push([41.5 + k, YS + 0.98, 386.3]); // (la rampe de la scène)
  q.instances(indexer(fusion(net([BOULE(0.042, LAMPE, 0, 0, 0, 1, 1.15, 1, 1)])), true), AM, 'ampoules');
  // les bannières des parcelles, entre les piles engagées ; les piles elles-mêmes, taillées dans le mur
  for (const s of [-1, 1]) for (const z of [388.6, 398.6, 411.2, 421]) { const x = 50 + s * 13.75; if (s < 0 && z > 418) continue; if (s > 0 && z > 390 && z < 402) continue; q.add(teinter(B(0.5, 5.2, 1.0, PIERRE, x, YS + 2.6, z), PIERRE, T.pierre), pierre(B(0.7, 0.22, 1.24, TAILLE, x, YS + 5.0, z), TAILLE), pierre(B(0.66, 0.4, 1.2, PIERRE, x, YS + 0.2, z))); q.mur(x - 0.3, z - 0.55, x + 0.3, z + 0.55, 5); }
}
function gare(q) {
  // le quai de bois, le guichet, la barrière, la plaque tournante et la voie de garage, les wagonnets de pierre
  const S = q.S; q.tr = []; const pts = COURBE.L.filter(([x, z]) => salleDe(x, z) === 'gare'); void pts;
  q.add(bois(B(15, 0.24, 1.9, '#8d7c66', -41.4, YS + 0.12, 400.5), '#8d7c66'), bois(B(15.1, 0.26, 0.1, BOIS, -41.4, YS + 0.13, 399.56))); S.sols.push([-48.9, 399.5, -33.9, 401.45, 0.24]);
  { const x = -31.6, z = 394.2; q.add(bois(B(2.2, 1.0, 0.7, BOIS, x, YS + 0.5, z)), bois(B(2.4, 0.07, 0.9, CLAIR, x, YS + 1.04, z), CLAIR), bois(B(0.1, 2.5, 0.1, BOIS2, x - 1.1, YS + 1.25, z - 0.3), BOIS2), bois(B(0.1, 2.5, 0.1, BOIS2, x + 1.1, YS + 1.25, z - 0.3), BOIS2), bois(B(2.7, 0.1, 1.4, ROUGE, x, YS + 2.5, z), ROUGE)); q.mur(x - 1.2, z - 0.45, x + 1.2, z + 0.45, 1.1); panneau(q.P, 'enseigne-gare', x, YS + 2.82, z + 0.4, 2.3, 0); panneau(q.P, 'horaires-0', x + 0.0, YS + 0.52, z + 0.37, 1.6, 0); q.add(B(0.3, 0.2, 0.22, '#2f5d50', x - 0.6, YS + 1.18, z), B(0.22, 0.03, 0.16, '#efe6d3', x + 0.2, YS + 1.1, z + 0.1)); }
  const G = []; for (let k = 0; k <= 26; k++) { const t = k / 26; G.push([-52 + t * 3, 398 + 0 * t]); } void G;
  // (l'aiguille : la voie de garage quitte la grande voie à l'ouest du quai, passe entre les piliers, jusqu'à la plaque)
  const V = []; for (let k = 0; k <= 24; k++) { const t = k / 24, u = t * t * (3 - 2 * t); V.push([-51.4 + 15.2 * t, 398 + 9.0 * u]); } V.push([-35, 407], [-33.6, 407]); rails(q, V, false);
  q.add(C(1.05, 1.05, 0.08, 28, '#4b4e54', -42.8, YS + 0.05, 408.2), C(0.92, 0.92, 0.1, 28, '#5a4338', -42.8, YS + 0.055, 408.2)); for (const s of [-0.3, 0.3]) q.add(B(1.8, 0.05, 0.06, '#8b8f96', -42.8, YS + 0.13, 408.2 + s));
  q.add(C(0.07, 0.09, 0.5, 8, FER, -50.6, YS + 0.25, 399.2), B(0.05, 0.9, 0.05, FER2, -50.5, YS + 0.75, 399.2, 0), BOULE(0.09, ROUGE, -50.5, YS + 1.22, 399.2)); q.mur(-50.8, 399.05, -50.4, 399.4, 0.6);
  const W = [[-36.6, YS, 406.8, Math.PI / 2 - 0.05], [-34.9, YS, 407, Math.PI / 2], [-42.8, YS + 0.06, 408.2, Math.PI / 2 - 0.5]]; q.instances(geoWagonnet(), W, 'wagonnets'); for (const [x, , z] of W) q.mur(x - 0.8, z - 0.6, x + 0.8, z + 0.6, 1.1);
  for (const [x, y, z, r] of [[-36.6, 0.95, 406.8, 0.2], [-34.9, 0.95, 407, -0.1]]) for (let k = 0; k < 4; k++) bloc(q, x - 0.4 + (k % 2) * 0.55, y - 0.1 + (k >> 1) * 0.24, z - 0.12 + 0.2 * (k % 2), 0.5, 0.26, 0.4, r + k * 0.3);
  // la pile de pierres de taille prêtes, le treuil à bras
  for (let k = 0; k < 11; k++) bloc(q, -51 + (k % 4) * 0.95 + (k > 7 ? 0.5 : 0), Math.floor(k / 4) * 0.5, 414.4 + 0.03 * k, 0.9, 0.48, 0.7, 0.02 * k); q.mur(-51.6, 413.9, -47.6, 415, 1.4);
  q.add(bois(C(0.22, 0.22, 1.3, 12, BOIS, -30.2, YS + 0.95, 413.6, 'x')), C(0.235, 0.235, 0.7, 12, '#a58a5a', -30.2, YS + 0.95, 413.6, 'x', 0, 0)); for (const s of [-0.75, 0.75]) { barre(q.at, [-30.2 + s, YS, 413.1], [-30.2 + s, YS + 1.05, 413.6], 0.06, BOIS2, T.bois); barre(q.at, [-30.2 + s, YS, 414.1], [-30.2 + s, YS + 1.05, 413.6], 0.06, BOIS2, T.bois); q.add(C(0.36, 0.36, 0.05, 14, FER2, -30.2 + s * 1.12, YS + 0.95, 413.6, 'x')); } q.mur(-31.2, 413, -29.2, 414.2, 1.2);
  // les lampes de carrier et les casques, à la patère, sur le mur du nord
  for (let k = 0; k < 9; k++) { const x = -45.6 + k * 0.5; q.add(BOULE(0.13, k % 2 ? '#d9a02e' : '#e8e2d5', x, YS + 1.72, 392.24, 1, 0.75, 1.2, 1), C(0.05, 0.06, 0.13, 8, CUIVRE, x, YS + 1.36, 392.22), BOULE(0.03, LAMPE, x, YS + 1.38, 392.3)); } q.add(bois(B(4.8, 0.12, 0.06, BOIS, -43.6, YS + 1.55, 392.1)), bois(B(4.8, 0.12, 0.06, BOIS, -43.6, YS + 1.84, 392.1)));
  q.instances(bille(), q.tr, 'traverses, gare');
}
let GT = null; const bille = () => GT || (GT = indexer(fusion(net([bois(B(1.05, 0.07, 0.17, '#4f3a28'), '#4f3a28')])), true));
function voie(q) {
  q.tr = []; rails(q, COURBE.L, true); q.instances(bille(), q.tr, 'traverses');
  const o = { x: 0, z: 0, h: 0 }; for (let s = 24; s < COURBE.l - 20; s += 6.2) { surVoie(s, o); if (salleDe(o.x, o.z) !== 'voie' || creux(o.x, o.z) > 1.8 || creux(o.x, o.z) < 1.5) continue; etai(q, o.x, o.z, o.h, 1.5, 2.5); }
  // le câble des lampes, de l'une à l'autre, aux crochets
  // premier tableau : la taille. Deux carriers au front, les lignes de coupe, l'escabeau
  mannequin(q, -74.6, 382.9, Math.PI, 'pic', 'pic'); mannequin(q, -77.4, 383.1, Math.PI + 0.3, 'pic', 'pic'); mannequin(q, -79.6, 384.6, 2.0, 'assis', 'lampe'); q.add(bois(B(0.7, 0.42, 0.42, BOIS, -79.7, YS + 0.21, 384.5)));
  for (let k = 0; k < 5; k++) bloc(q, -73.0 + (k % 3) * 0.8, k > 2 ? 0.5 : 0, 383.4 + 0.15 * k, 0.75, 0.48, 0.6, 0.15 * k); for (const x of [-77.8, -76, -74.2]) q.add(teinter(B(0.05, 2.6, 0.05, '#6b5f4c', x, YS + 1.5, 381.36), '#6b5f4c', T.lisse)); for (const y of [0.5, 1.6, 2.7]) q.add(teinter(B(3.7, 0.05, 0.05, '#6b5f4c', -76, YS + y, 381.36), '#6b5f4c', T.lisse));
  panneau(q.P, 'tableau-0', -72.6, YS + 1.5, 385.6, 1.5, 0.35); pied(q, -72.6, 385.55, 0.35);
  // deuxième tableau : la grande carrière, ses gradins, la grande scie, le chevalet et sa poulie
  for (const [r, h] of [[9.6, 2.6], [8.6, 1.5], [7.6, 0.6]]) for (let k = 0; k < 9; k++) { const a = 2.45 + k * 0.17, x = -104 + Math.cos(a) * r, z = 405 + Math.sin(a) * r * 0.98; bloc(q, x, 0, z, 1.5, h, 1.2, -a + Math.PI / 2); }
  bloc(q, -109, 0, 401.4, 1.6, 0.9, 1.1, 0.3); mannequin(q, -110.0, 402.2, 2.2, 'scie'); mannequin(q, -108.0, 400.4, 2.2 + Math.PI, 'scie'); q.add(teinter(B(1.9, 0.26, 0.02, '#9aa0a6', -109, YS + 1.0, 401.3, -2.45), '#9aa0a6', T.lisse));
  for (const s of [-1, 1]) { barre(q.at, [-109.6 + s * 0.9, YS, 407.4], [-109.6, YS + 4.4, 408.2], 0.09, BOIS, T.bois); } barre(q.at, [-109.6, YS, 410], [-109.6, YS + 4.4, 408.2], 0.09, BOIS, T.bois); q.add(C(0.22, 0.22, 0.1, 14, FER2, -109.6, YS + 4.1, 408.2, 'z'), C(0.012, 0.012, 2.9, 4, '#a58a5a', -109.4, YS + 2.65, 408.2)); bloc(q, -109.4, 0.7, 408.2, 0.8, 0.5, 0.6, 0.2); mannequin(q, -107.4, 409.4, -1.7, 'pousse');
  panneau(q.P, 'tableau-1', -108.2, YS + 1.5, 404.8, 1.5, Math.PI / 2); pied(q, -108.25, 404.8, Math.PI / 2);
  // troisième tableau : le puits de lumière et la nappe d'eau, le wagonnet qu'on pousse
  mannequin(q, -81.3, 440.6, 1.7, 'pousse'); q.instances(geoWagonnet(), [[-79.7, YS, 440.5, 1.6]], 'wagonnet'); for (let k = 0; k < 3; k++) bloc(q, -80 + k * 0.35, 0.8 + 0.1 * k, 440.4, 0.45, 0.3, 0.4, k);
  mannequin(q, -76.4, 441.2, 3.0, 'assis', 'lampe'); q.add(bois(B(0.8, 0.44, 0.44, BOIS, -76.4, YS + 0.22, 441.3))); panneau(q.P, 'tableau-2', -74.2, YS + 1.5, 440.2, 1.5, Math.PI + 0.5); pied(q, -74.2, 440.25, Math.PI + 0.5);
  niches(q);
}
export function pied(q, x, z, cap) { q.add(tournerPied(cap, x, z)); }
const tournerPied = (cap, x, z) => { const g = fusion(net([B(1.62, 1.24, 0.04, BOIS, 0, 1.5, -0.05), B(0.08, 1.0, 0.08, BOIS2, -0.6, 0.5, -0.06), B(0.08, 1.0, 0.08, BOIS2, 0.6, 0.5, -0.06)])); return deplacer(tournerY(g, cap), x, YS, z); };

/* le petit train : la locomotive et ses trois voitures, chacune un groupe qui suit la voie */
export function train() {
  const roues = L => { const g = []; for (const z of L) for (const s of [-1, 1]) g.push(C(0.17, 0.17, 0.07, 12, FER2, s * 0.3, 0.29, z, 'x'), C(0.21, 0.21, 0.02, 12, FER, s * 0.265, 0.29, z, 'x')); return g; }, V = '#2f5d50', CR = '#e8dcc0', mk = (g, nom) => { const m = new THREE.Mesh(indexer(fusion(net(g)), true), MAT), o = new THREE.Group(); o.name = 'souterrain : ' + nom; o.userData.bouge = true; m.userData.bouge = true; m.matrixAutoUpdate = false; o.add(m); return o; };
  const loco = mk([...roues([-0.55, 0.55]), B(0.86, 0.2, 2.3, FER, 0, 0.45, 0), B(0.8, 0.62, 1.25, V, 0, 0.86, 0.45), C(0.4, 0.4, 1.25, 14, V, 0, 1.14, 0.45, 'z', 0, 1), B(0.92, 0.75, 0.9, V, 0, 0.9, -0.62), B(0.94, 0.06, 0.92, CR, 0, 1.29, -0.62), ...[-1, 1].flatMap(s => [B(0.05, 0.8, 0.05, V, s * 0.43, 1.7, -0.2), B(0.05, 0.8, 0.05, V, s * 0.43, 1.7, -1.05)]), B(1.06, 0.07, 1.16, CR, 0, 2.12, -0.62), C(0.08, 0.1, 0.42, 10, FER, 0, 1.68, 0.75), C(0.13, 0.13, 0.05, 10, CUIVRE, 0, 1.87, 0.75), C(0.15, 0.17, 0.14, 12, CUIVRE, 0, 1.36, 1.12, 'z'), C(0.13, 0.13, 0.02, 12, LAMPE, 0, 1.36, 1.2, 'z'), B(0.9, 0.12, 0.12, ROUGE, 0, 0.45, 1.2), C(0.07, 0.07, 0.12, 10, CUIVRE, 0, 1.62, 0.25), B(0.82, 0.05, 0.02, CR, 0, 0.72, 1.085), ...[-1, 1].map(s => B(0.02, 0.05, 1.2, CR, s * 0.405, 0.72, 0.45))], 'locomotive');
  const voitures = [0, 1, 2].map(i => { const c = [ROUGE, V, '#8a5a2e'][i]; return mk([...roues([-0.6, 0.6]), B(1.0, 0.12, 2.3, FER, 0, 0.45, 0), bois(B(1.12, 0.06, 2.3, CLAIR, 0, 0.54, 0), CLAIR), ...[-1, 1].flatMap(s => [bois(B(1.1, 0.72, 0.06, c, 0, 0.92, s * 1.12), c), B(1.16, 0.05, 0.1, CUIVRE, 0, 1.3, s * 1.12), bois(B(0.05, 0.34, 2.24, c, s * 0.54, 0.74, 0), c), B(0.06, 0.05, 2.24, CUIVRE, s * 0.54, 0.93, 0)]), ...[-0.62, 0.36].flatMap(z => [bois(B(0.98, 0.07, 0.42, CLAIR, 0, 0.98, z), CLAIR), bois(B(0.98, 0.4, 0.06, CLAIR, 0, 1.2, z - 0.22), CLAIR), bois(B(0.9, 0.38, 0.06, BOIS, 0, 0.76, z + 0.16))]), C(0.03, 0.03, 0.5, 6, FER, 0, 0.42, 1.3, 'z')], 'voiture ' + (i + 1)); });
  return { loco, voitures };
}

/* une salle meublée (Souterrain.construire) */
export function decorer(nom, g, S) {
  const f = SALLES[nom]; if (!f) return; const q = new Piece(nom, g, S); f(q); suspensions(q, { depot: ['depot', 'rond'], chais: ['chais', 'passage'], voie: ['voie', 'taille', 'carriere', 'puits', ...NICHES] }[nom] || [nom]); q.finir();
}
