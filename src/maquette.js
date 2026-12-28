// La maquette (26/12/2026 ; l'identité du jeu, index.html en tête du CSS ; Teddy : « maquette pour moi ») : le pays est un
// bloc de tuffeau scié en six parts, une par mission, posé sur une table bleue. Tout est en plâtre ; une mission ouverte
// est peinte en surface (le métier), gagnée elle l'est jusqu'à la cave (ce qu'on a appris). On tourne le pays du doigt ;
// le nom du jeu, planté devant, se peint de trois lettres par mission.
//
// Son propre moteur de rendu (un autre canevas), le temps de l'accueil puis de la carte de fin : `creerMaquette` la
// construit, `detruire` rend tout à la carte graphique avant que la partie ne commence. Rien ne reste pendant le jeu.
// - E : { ouverte, gagnee (six booléens), choisie (la part devant), perso (0 vigneron, 1 vigneronne), vue ('accueil', 'fin') } ;
// - tout ce qui compose une part est fondu en une géométrie (Moule), une seule matière (plâtre, et la peinture qui la
//   traverse : uP la surface, uC la cave) : une quinzaine d'appels de dessin ;
// - la boucle : la sienne (requestAnimationFrame) ; `externe` : main.js appelle `image` lui-même (la sonde de qualité
//   mesure le monde pendant l'accueil, les deux ne doivent pas dessiner en même temps).
import * as THREE from 'three';
import { CHUNKS } from './chunks.js';
import { arrondi, composer, GLYPHES, lotDe } from './lettres.js';

// les morceaux de shader d'origine (chunks.js), et pas ceux que modeles.js a retouchés pour le monde
const deplier = s => { const D = t => t.replace(/^[ \t]*#include +<([\w./]+)>/gm, (_, n) => D(CHUNKS[n] || '')); s.vertexShader = D(s.vertexShader); s.fragmentShader = D(s.fragmentShader); };
const brute = m => { m.onBeforeCompile = deplier; m.customProgramCacheKey = () => 'maquette-' + m.type; return m; };

// (28/12/2026) construite par morceaux (`batirMaquette`, un générateur) : à l'ouverture, la page garde la main entre deux parts
export function creerMaquette(...a) { const G = batirMaquette(...a); let r; while (!(r = G.next()).done); return r.value; }
export function* batirMaquette(boiteScene, E, { choisir, prendre }) {
const CALME = matchMedia('(prefers-reduced-motion:reduce)').matches;
let mort = false;
const TOUT = () => E.gagnee.every(Boolean), DEBOUT = () => W / Hh < 1.05;
const rendu = new THREE.WebGLRenderer({ antialias: true, alpha: true, stencil: false, powerPreference: 'high-performance' });
rendu.shadowMap.enabled = true; rendu.shadowMap.type = THREE.PCFShadowMap; rendu.setClearColor(0, 0);
boiteScene.append(rendu.domElement);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 4, 140);

/* Les peintures */
const P = { herbe: '#7FA64B', herbe2: '#6E9640', terre: '#8E6B49', tuf: '#E6C68C', mur: '#F0D9A8', mur2: '#E3BD82', pierre: '#D9C39A', ardoise: '#2F5673', ardoise2: '#264860', volet: '#1D8C8C', rouge: '#D8402F', bordeaux: '#93283A', bois: '#9C6B43', bois2: '#6E472A', lum: '#FFD27A',
  rose: '#FF9A94', blanc: '#F4F6F3', metal: '#BFCDD2', sapin: '#1E7A53', route: '#8D979C', pave: '#C9B894', noir: '#1C2E37', carton: '#C98F57', bleu: '#2B5DA8', orange: '#E8763A', peau: '#E7A981', verre: '#2F6B4A', cheveu: '#6B3E26' };

/* Le moule : tout ce qui compose une pièce est fondu en une seule géométrie.
   aI = (occlusion, lumière, étage [0 surface, 1 cave], genre [0 objet, 1 sol, 2 coupe de tuffeau]) */
class Moule {
  constructor() { this.p = []; this.n = []; this.c = []; this.i = []; this.m = [new THREE.Matrix4()]; this.emp = []; }
  dans(x, y, z, ry, f) { const M = this.m.at(-1).clone().multiply(new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z)); this.m.push(M); f(); this.m.pop(); }
  add(g, coul, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, ao = [.72, 1], lum = 0, et = this.et || 0, sol = 0 } = {}) {
    if (g.index) g = g.toNonIndexed();
    const L = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s));
    g = g.clone().applyMatrix4(L); g.computeBoundingBox(); const b = g.boundingBox, h = Math.max(1e-4, b.max.y - b.min.y);
    const c = new THREE.Color(coul), q = g.attributes.position, haut = [];
    for (let k = 0; k < q.count; k++) haut.push((q.getY(k) - b.min.y) / h);
    g.applyMatrix4(this.m.at(-1)); const pp = g.attributes.position.array, nn = g.attributes.normal.array;
    for (let k = 0; k < q.count; k++) { this.p.push(pp[3 * k], pp[3 * k + 1], pp[3 * k + 2]); this.n.push(nn[3 * k], nn[3 * k + 1], nn[3 * k + 2]); this.c.push(c.r, c.g, c.b); this.i.push(ao[0] + (ao[1] - ao[0]) * Math.min(1, haut[k] * 1.6), lum, et, sol); }
  }
  ombre(x, z, w, d, f = 1) { const v = new THREE.Vector3(x, 0, z).applyMatrix4(this.m.at(-1)); this.emp.push([v.x, v.z, w, d, f]); }
  geo() { const g = new THREE.BufferGeometry(), F = (a, n) => new THREE.Float32BufferAttribute(a, n);
    g.setAttribute('position', F(this.p, 3)); g.setAttribute('normal', F(this.n, 3)); g.setAttribute('color', F(this.c, 3)); g.setAttribute('aI', F(this.i, 4)); this.p = this.n = this.c = this.i = null; return g; }
}

/* Une matière pour tout : plâtre, et la peinture qui la traverse */
const uTemps = { value: 0 };
function matiere(ao) {
  const u = { uP: { value: 0 }, uC: { value: 0 }, uA: { value: ao || null }, uL: { value: 7 } };
  const m = new THREE.MeshLambertMaterial({ vertexColors: true }); m.u = u;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aI; varying vec4 vI; varying vec3 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvI = aI; vQ = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vI; varying vec3 vQ; uniform float uP, uC, uL; uniform sampler2D uA; float gLum;')
      .replace('#include <color_fragment>', `
      vec3 teinte = vColor; float occ = vI.x, relief = 1.;
      if (vI.w > 1.5) { // la coupe : les lits du tuffeau, un rang de silex, la terre arable
        float y = vQ.y + .07 * sin(vQ.x * .9 + vQ.z * .7) + .03 * sin(vQ.x * 2.7 - vQ.z);
        float lit = fract(y * 1.45); float trait = smoothstep(.0, .05, lit) * smoothstep(.0, .05, 1. - lit);
        teinte *= mix(.74, 1., trait) * mix(.9, 1.04, step(.5, fract(y * .725)));
        teinte = mix(teinte, vec3(.27, .15, .075), smoothstep(-.62, -.56, y)); relief = mix(.84, 1., trait) * mix(1., .93, smoothstep(-.62, -.56, y));
      } else if (vI.w > .5) occ *= texture2D(uA, vec2((vQ.x + 6.5) / 13., (vQ.z - 3.59) / 7.5)).r;
      float gris = dot(teinte, vec3(.3, .59, .11));
      vec3 brut = vec3(.86, .895, .885) * mix(1., .55 + sqrt(gris) * .55, .3) * relief;
      float bord = (vQ.x + uL + .35 * sin(vQ.y * 2.3 + vQ.z * 1.7) + .15 * sin(vQ.y * 7.)) / (2. * uL);
      float av = vI.z > .5 ? uC : uP, fait = smoothstep(-.012, .012, av * 1.16 - .08 - bord);
      diffuseColor.rgb = mix(brut, teinte, fait) * occ;
      gLum = vI.y * fait; if (vI.z > .5) gLum = max(gLum, .42 * fait * vI.x);`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += teinte * vec3(1., .86, .66) * gLum;'); deplier(s); };
  m.customProgramCacheKey = () => 'maquette'; return m;
}

/* Les formes : des blocs aux arêtes abattues, jamais une arête vive */
const cacheBloc = new Map();
function bloc(w, h, d, b = .045) {
  const cle = [w, h, d, b].map(v => v.toFixed(3)).join(); if (cacheBloc.has(cle)) return cacheBloc.get(cle);
  b = Math.min(b, w / 3, h / 3, d / 3); const X = w / 2, Y = h / 2, Z = d / 2, pos = [];
  const pt = (s, a) => new THREE.Vector3(s[0] * (X - (a === 0 ? 0 : b)), s[1] * (Y - (a === 1 ? 0 : b)), s[2] * (Z - (a === 2 ? 0 : b)));
  const face = V => { const n = V[1].clone().sub(V[0]).cross(V[2].clone().sub(V[0])); if (n.dot(V[0]) < 0) V.reverse(); for (let k = 2; k < V.length; k++) for (const v of [V[0], V[k - 1], V[k]]) pos.push(v.x, v.y + Y, v.z); };
  for (let a = 0; a < 3; a++) { const [i, j] = [0, 1, 2].filter(k => k !== a);
    for (const s of [-1, 1]) face([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => { const v = []; v[a] = s; v[i] = p; v[j] = q; return pt(v, a); }));
    for (const p of [-1, 1]) for (const q of [-1, 1]) { const v = s => { const o = []; o[a] = s; o[i] = p; o[j] = q; return o; }; face([pt(v(-1), i), pt(v(1), i), pt(v(1), j), pt(v(-1), j)]); } }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) face([0, 1, 2].map(a => pt([x, y, z], a)));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); cacheBloc.set(cle, g); return g;
}
const cyl = (r1, r2, h, n = 20) => new THREE.CylinderGeometry(r1, r2, h, n).translate(0, h / 2, 0);
const tour = (prof, n = 22) => (prof.at(-1)[1] < prof[0][1] && (prof = [...prof].reverse()), new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(...p)), n));
const forme = (pts, trous = []) => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))); s.holes = trous.map(t => new THREE.Path(t.map(p => new THREE.Vector2(...p)))); return s; };
const extr = (pts, ep, ch = 0, trous) => { const g = new THREE.ExtrudeGeometry(forme(pts, trous), { depth: ep - 2 * ch, bevelEnabled: ch > 0, bevelSize: ch, bevelThickness: ch, bevelOffset: -ch, bevelSegments: 1, curveSegments: 1 }); return g.translate(0, 0, ch); };
const plaque = (pts, ep, ch = .03) => extr(pts, ep, ch).rotateX(Math.PI / 2); // dessinée en (x, z), le dessus en y = 0

/* Le terrain : des plaques empilées, en courbes de niveau, comme chez le maquettiste */
// (27/12/2026, la sixième mission : NB parts ; à largeur égale, une part plus étroite d'angle est plus longue : ce qu'elle porte
// est dessiné comme quand elles étaient cinq, puis avancé de DZ ; le pays entier, à l'échelle ECH, tient à la même place)
const NB = 6, ANG = 2 * Math.PI / NB, DZ = 2.09, ECH = .87;
const TAN = Math.tan(ANG / 2), FACE = 8.1 + DZ, MOYEU = 2.83, PAS = .3, HB = 3.9, NIV = [5.75 + DZ, 4.5 + DZ, 3.35 + DZ];
const bordNiv = (k, a) => NIV[k] + .26 * Math.sin(5 * a + k * 1.3) + .16 * Math.sin(10 * a + k * 2.1);
const alt = (x, z, part) => { const a = part * ANG + Math.atan2(x, z); let h = 0; NIV.forEach((_, k) => { if (z < bordNiv(k, a)) h += PAS; }); return h; };

function maison(M, { x, z, r = 0, w = 1.3, d = 1.1, h = 1, y = 0, mur = P.mur, toit = P.ardoise, th = .62, fen = 2, porte = P.volet, volet = P.volet, chem = 1, vitrine }) {
  M.ombre(x, z, w, d);
  M.dans(x, y, z, r, () => {
    M.add(bloc(w, h + .4, d), mur, { y: -.4 });
    M.add(extr([[-d / 2, 0], [d / 2, 0], [0, th]], w - .02).rotateY(Math.PI / 2), mur, { x: -w / 2 + .01, y: h - .02 });
    const e2 = d / 2 + .12, k = th / (d / 2);
    M.add(extr([[-e2, -.12 * k], [0, th], [e2, -.12 * k], [e2, .1 - .12 * k], [0, th + .14], [-e2, .1 - .12 * k]], w + .2, .02).rotateY(Math.PI / 2), toit, { x: -w / 2 - .1, y: h, ao: [.9, 1] });
    if (chem) { M.add(bloc(.2, .5, .26), P.mur2, { x: w * .32, y: h + th * .55, z: 0 }); M.add(bloc(.26, .06, .32, .02), P.rouge, { x: w * .32, y: h + th * .55 + .5 }); }
    const f = d / 2;
    if (vitrine) { M.add(bloc(w * .82, .62, .1, .02), vitrine, { y: .02, z: f }); M.add(bloc(w * .5, .36, .04, .01), P.lum, { x: -w * .1, y: .1, z: f + .05, lum: .7 }); M.add(bloc(.2, .44, .04, .01), P.lum, { x: w * .28, y: .06, z: f + .05, lum: .5 });
      M.add(bloc(w * .86, .05, .42, .02), P.blanc, { y: .56, z: f + .2, rx: .32 }); M.add(bloc(w * .2, .055, .43, .02), vitrine, { x: -w * .2, y: .561, z: f + .2, rx: .32 }); M.add(bloc(w * .2, .055, .43, .02), vitrine, { x: w * .2, y: .561, z: f + .2, rx: .32 }); }
    else { M.add(bloc(.24, .46, .06, .02), porte, { x: fen > 1 ? 0 : -w * .22, y: 0, z: f }); }
    const et = h > .9 ? [h - .42] : []; if (!vitrine) et.push(.2);
    for (const yy of et) for (let i = 0; i < fen; i++) { const X = fen === 1 ? w * .2 : (i / (fen - 1) - .5) * w * .62; if (!vitrine && yy < .3 && Math.abs(X) < .2) continue;
      M.add(bloc(.17, .26, .04, .01), P.lum, { x: X, y: yy, z: f + .005, lum: .75, ao: [1, 1] }); for (const s of [-1, 1]) M.add(bloc(.08, .29, .05, .01), volet, { x: X + s * .135, y: yy - .015, z: f + .01 }); }
  });
}
function arbre(M, x, y, z, t = 1, g = 7) { let q = g; const al = () => (q = (q * 16807) % 2147483647) / 2147483647; M.ombre(x, z, .3, .3, .6);
  const br = (X, Y, Z, dx, dy, dz, l, r, n) => { const d = new THREE.Vector3(dx, dy, dz).normalize(), c = cyl(r * .62, r, l, 6), Q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d), e = new THREE.Euler().setFromQuaternion(Q); M.add(c, P.bois2, { x: X, y: Y, z: Z, rx: e.x, ry: e.y, rz: e.z, ao: [.85, 1] });
    if (n) for (let i = 0; i < (n > 1 ? 4 : 3); i++) { const a = i / (n > 1 ? 4 : 3) * 6.28 + al() * 1.2, o = .5 + al() * .4; br(X + d.x * l * .95, Y + d.y * l * .95, Z + d.z * l * .95, d.x * .8 + Math.cos(a) * o, d.y + .3, d.z * .8 + Math.sin(a) * o, l * (.55 + al() * .2), r * .6, n - 1); } };
  br(x, y, z, .03, 1, .02, .6 * t, .07 * t, 2); }
function sapin(M, x, y, z, t = 1) { M.ombre(x, z, .8 * t, .8 * t); M.add(cyl(.08, .1, .3 * t, 8), P.bois2, { x, y, z }); [[.62, .8, .2], [.5, .72, .62], [.36, .62, 1.02]].forEach(([r, h, Y], k) => M.add(new THREE.ConeGeometry(r * t, h * t, 9).translate(0, h * t / 2, 0), P.sapin, { x, y: y + Y * t, z, ry: k, ao: [.8, 1] }));
  for (let i = 0; i < 16; i++) { const a = i * 2.4, k = i / 16; M.add(new THREE.IcosahedronGeometry(.05 * t, 1), i % 3 ? P.lum : P.rouge, { x: x + Math.cos(a) * (.56 - .46 * k) * t, z: z + Math.sin(a) * (.56 - .46 * k) * t, y: y + (.3 + 1.2 * k) * t, lum: i % 3 ? .8 : .1 }); }
  M.add(new THREE.OctahedronGeometry(.11 * t), P.lum, { x, y: y + 1.72 * t, z, lum: .8 }); }
const barrique = (M, o, r = .3, l = .8, et) => { const R = u => r * (1 - .2 * (2 * u - 1) ** 2), pr = [[0, 0]]; for (let k = 0; k <= 8; k++) pr.push([R(k / 8), l * k / 8]); pr.push([0, l]); M.add(tour(pr, 18), P.bois, { ...o, ao: [.85, 1] });
  for (const u of [.1, .3, .7, .9]) M.add(tour([[R(u) + .003, l * (u - .035)], [R(u) + .02, l * (u - .035)], [R(u) + .02, l * (u + .035)], [R(u) + .003, l * (u + .035)]], 18), P.ardoise, { ...o, ao: [1, 1] }); };
const profBouteille = [[0, 0], [.145, 0], [.15, .02], [.15, .5], [.13, .6], [.06, .7], [.05, .74], [.05, .95], [.065, .955], [.065, 1], [0, 1]];
const bouteille = (M, o, t = 1, et) => { M.add(tour(profBouteille.map(p => p.map(v => v * t)), 18), P.verre, { ...o, ao: [.85, 1] }); M.add(tour([[.153, .14], [.156, .14], [.156, .42], [.153, .42]].map(p => p.map(v => v * t)), 18), P.blanc, { ...o, ao: [1, 1] }); M.add(tour([[.066, .8], [.07, .8], [.07, 1.005], [0, 1.005]].map(p => p.map(v => v * t)), 14), P.rouge, { ...o, ao: [1, 1] }); };
const carton = (M, o, t = 1) => { M.add(bloc(.62 * t, .46 * t, .46 * t, .02 * t), P.carton, { ...o, ao: [.82, 1] }); M.add(bloc(.1 * t, .465 * t, .465 * t, .01), P.blanc, { ...o, ao: [.85, 1] }); };

/* Ce que porte chaque part, et la forme de sa cave (trous dans la coupe, en x et y) */
const voute = (x, w, y0, h) => arrondi([[x - w / 2, y0], [x - w / 2, y0 + h, Math.min(w / 2 - .01, h * .9)], [x + w / 2, y0 + h, Math.min(w / 2 - .01, h * .9)], [x + w / 2, y0]], 12);
const rond = (x, y, r) => Array.from({ length: 28 }, (_, i) => [x + Math.cos(i / 28 * 6.2832) * r, y + Math.sin(i / 28 * 6.2832) * r]);
const SOLCAVE = -3.3;
const PARTS = [
  { caves: [voute(0, 4.3, SOLCAVE, 2.45), voute(-3.75, 1.7, SOLCAVE, 1.9), voute(3.75, 1.7, SOLCAVE, 1.9)],
    dessus(M, H) { // le bourg
      maison(M, { x: -1.55, z: 5.35, w: 1.7, d: 1.2, h: 1.15, y: H(-1.55, 6), vitrine: P.bleu, fen: 3 });
      maison(M, { x: -3.25, z: 5.2, w: 1.3, d: 1.2, h: .95, y: 0, mur: P.mur2, porte: P.rouge, volet: P.bleu });
      maison(M, { x: 3.3, z: 5.3, w: 1.35, d: 1.15, h: 1.2, y: 0, vitrine: P.rouge, fen: 2, mur: P.mur });
      maison(M, { x: 1.95, z: 3.75, w: 1.5, d: 1.1, h: .95, y: .6, mur: P.mur2, porte: P.bleu });
      maison(M, { x: -2.1, z: 3.7, r: .25, w: 1.35, d: 1.05, h: .8, y: .6, volet: P.rouge });
      // l'église
      M.ombre(.1, 3.1, 1.2, 1.6); M.dans(.05, .75, 3.1, 0, () => { M.add(bloc(1.05, 2.3, .95, .06), P.pierre, { y: -.4, z: .25 }); M.add(new THREE.ConeGeometry(.78, 1.75, 4).rotateY(Math.PI / 4).translate(0, .875, 0), P.ardoise, { y: 1.9, z: .25, ao: [.9, 1] }); M.add(bloc(.34, .62, .06, .02), P.bois2, { y: 0, z: .74 }); M.add(cyl(.2, .2, .05, 18).rotateX(Math.PI / 2), P.lum, { y: 1.5, z: .72, lum: .6 }); M.add(cyl(.02, .02, .3, 6), P.noir, { y: 3.6, z: .25 }); M.add(bloc(.16, .04, .04, .01), P.noir, { y: 3.8, z: .25 }); });
      sapin(M, .95, 0, 5.75, .95); arbre(M, -4.25, 0, 6.2, 1.15, 11); arbre(M, 4.4, 0, 6.15, 1.2, 5); arbre(M, 2.3, 0, 5.9, .9, 9);
      M.add(cyl(.34, .38, .16, 20), P.pierre, { x: -.15, z: 5.95 }); M.add(cyl(.05, .07, .4, 10), P.pierre, { x: -.15, z: 5.95 });
    },
    cave(M) { // ce qu'on a appris : la commande signée, sur le téléphone ; les cinq cartons sont à part
      M.dans(1.25, SOLCAVE, 6.95, -.25, () => { M.add(bloc(.98, .28, .7), P.bois, {}); M.add(bloc(.8, 1.42, .13, .05), P.noir, { y: .28, rx: -.1 }); M.add(bloc(.68, 1.24, .03, .02), P.blanc, { y: .37, z: .065, rx: -.1, lum: .5 });
        for (let i = 0; i < 4; i++) M.add(bloc(.42, .07, .03, .01), P.ardoise, { x: .02, y: 1.38 - i * .16, z: -.02 + i * .016 }); M.add(bloc(.5, .2, .04, .02), P.rose, { y: .52, z: .075, rx: -.1, lum: .4 }); });
      barrique(M, { x: -3.75, y: SOLCAVE + .5, z: 6.6, rx: Math.PI / 2 }, .48, 1.05); for (let i = 0; i < 5; i++) bouteille(M, { x: 3.2 + i * .27, y: SOLCAVE, z: 7.2 - (i % 2) * .4 }, .95);
      M.add(new THREE.SphereGeometry(.13, 14, 10), P.lum, { y: -1.18, z: 6.9, lum: 1 }); M.add(cyl(.012, .012, .2, 5), P.noir, { y: -1.07, z: 6.9 }); } },
  { caves: [voute(-2.1, 4.4, SOLCAVE, 1.7), voute(2.6, 3.2, SOLCAVE + .5, 1.5)],
    dessus(M, H) { // les vignes : rangs vers le moyeu, piquets, fils, ceps taillés
      for (let i = -6; i <= 6; i++) { const x = i * .62, z0 = Math.max(2.75, Math.abs(x) / TAN + .35 - DZ), n = Math.floor((6.15 - z0) / .5);
        if (n < 1) continue; for (let k = 0; k <= n; k++) { const z = 6.15 - k * .5, y = H(x, z);
          if (k % 2 === 0) M.add(bloc(.055, .62, .055, .01), P.bois, { x, y, z }); M.add(cyl(.028, .045, .26, 5), P.bois2, { x: x + .01, y, z: z - .25 }); M.add(bloc(.035, .035, .4, .01), P.bois2, { x, y: y + .25, z: z - .28, rx: .12 });
          if (k < n) for (const q of [.33, .55]) { const y2 = H(x, z - .5); M.add(new THREE.BoxGeometry(.016, .016, Math.hypot(.5, y2 - y)), P.metal, { x, y: (y + y2) / 2 + q, z: z - .25, rx: Math.atan2(y2 - y, .5) }); } } M.ombre(x, (6.15 + z0) / 2, .1, 6.15 - z0, .5); }
      maison(M, { x: 4.15, z: 6.05, w: .8, d: .8, h: .62, y: 0, fen: 1, th: .5, mur: P.tuf, chem: 0 });
      // l'enjambeur, à cheval sur un rang
      M.dans(-1.24, 0, 6.75, 0, () => { for (const s of [-1, 1]) { M.add(bloc(.14, 1.05, 1.1), P.rouge, { x: s * .42, y: .25 }); for (const z of [-.42, .42]) M.add(cyl(.27, .27, .17, 18).rotateZ(Math.PI / 2), P.noir, { x: s * .42 + .085, y: .27, z }); } M.add(bloc(1.02, .42, 1.25), P.rouge, { y: 1.12 }); M.add(bloc(.62, .55, .6), P.blanc, { y: 1.5, z: .22 }); M.add(bloc(.5, .34, .04, .01), P.ardoise, { y: 1.63, z: .52 }); M.add(cyl(.26, .26, .5, 16), P.bleu, { y: 1.52, z: -.33 }); });
      arbre(M, -4.3, 0, 6.2, 1.1, 21);
    },
    cave(M) { M.dans(-2.1, SOLCAVE, 6.9, .1, () => { M.add(bloc(1.5, .3, .8), P.bois, {}); M.add(bloc(1.15, .8, .1, .04), P.noir, { y: .3 }); M.add(bloc(1, .66, .03, .01), P.blanc, { y: .37, z: .06, lum: .5 }); for (let i = 0; i < 3; i++) M.add(bloc(.6, .07, .03, .01), i ? P.ardoise : P.rose, { y: .85 - i * .17, z: .08 }); });
      for (let i = 0; i < 3; i++) M.add(cyl(.28, .3, .75, 16), P.bleu, { x: 1.9 + i * .7, y: SOLCAVE + .5, z: 6.9 }); for (let i = 0; i < 2; i++) barrique(M, { x: -3.7 + i * 3.1, y: SOLCAVE + .36, z: 6.5, rx: Math.PI / 2 }, .34, .8); } },
  { caves: Array.from({ length: 12 }, (_, i) => { const x = (i % 6 - 2.5) * 1.62, y = SOLCAVE + .05 + Math.floor(i / 6) * 1.25; return voute(x, 1.24, y, .95); }),
    dessus(M, H) { // le labo et l'imprimerie
      M.ombre(2.1, 4.6, 3.4, 2); M.dans(2.1, .1, 4.55, 0, () => { M.add(bloc(3.3, 1.25, 1.9), P.blanc, { y: -.4 }); for (let i = 0; i < 4; i++) { M.add(extr([[0, 0], [.8, 0], [.8, .55]], 1.86, .02), P.volet, { x: -1.61 + i * .81, y: .85, z: -.93 }); }
        M.add(bloc(.9, .7, .06, .02), P.volet, { x: .9, y: -.05, z: .95 }); for (let i = 0; i < 3; i++) M.add(bloc(.42, .3, .05, .01), P.lum, { x: -1.25 + i * .56, y: .32, z: .95, lum: .7 }); });
      M.dans(2.0, 0, 6.05, .35, () => { M.add(cyl(.36, .36, .7, 24), P.blanc, {}); M.add(cyl(.12, .12, .73, 14), P.carton, {}); M.add(bloc(.9, .56, .03, .01), P.rose, { x: .42, y: .07, z: .34 }); });
      M.ombre(-2.7, 4.7, 1.9, 1.5); M.dans(-2.75, .1, 4.7, 0, () => { M.add(bloc(1.8, 1.0, 1.4), P.mur, { y: -.4 }); M.add(bloc(2, .14, 1.6), P.ardoise, { y: .6 }); M.add(bloc(1.3, .4, .05, .01), P.lum, { y: .08, z: .7, lum: .7 }); M.add(cyl(.1, .13, .5, 12), P.metal, { x: .5, y: .74 }); });
      M.ombre(-.75, 5.2, .9, .9); bouteille(M, { x: -.75, y: 0, z: 5.3 }, 2.9); sapinette(M, 4.35, 0, 6.2); arbre(M, -4.3, 0, 6.2, 1, 31); },
    cave(M) { for (let i = 0; i < 12; i++) { const x = (i % 6 - 2.5) * 1.62, y = SOLCAVE + .05 + Math.floor(i / 6) * 1.25; for (let k = 0; k < 3; k++) bouteille(M, { x: x - .36 + k * .36, y, z: 7.85 - (k % 2) * .25 }, .66); } } },
  { caves: [voute(0, 9.2, SOLCAVE, 2.5).map(p => p)],
    dessus(M, H) { // le chai et son parvis
      M.ombre(-.7, 4.3, 5, 2); M.dans(-.7, .15, 4.3, 0, () => { M.add(bloc(4.9, 1.5, 1.9), P.mur, { y: -.4 }); M.add(extr([[-.95, 0], [.95, 0], [0, .95]], 4.88).rotateY(Math.PI / 2), P.mur, { x: -2.44, y: 1.08 });
        M.add(extr([[-1.12, -.17], [0, .95], [1.12, -.17], [1.12, -.03], [0, 1.12], [-1.12, -.03]], 5.15, .02).rotateY(Math.PI / 2), P.ardoise, { x: -2.57, y: 1.1, ao: [.9, 1] });
        M.add(extr(voute(0, 1.3, 0, 1.0), .1, .02), P.bois2, { x: 0, y: -.12, z: .92 }); M.add(extr(voute(0, 1.0, 0, .84), .06, .01), P.lum, { x: 0, y: -.12, z: .98, lum: .75 }); for (const s of [-1.9, -1.2, 1.2, 1.9]) { M.add(extr(voute(0, .3, 0, .5), .05, .01), P.lum, { x: s, y: .25, z: .94, lum: .7 }); } });
      M.ombre(3.4, 5.3, 1.3, 1.3); barrique(M, { x: 3.35, y: 0, z: 5.3 }, .78, 1.7);
      for (const [x, z] of [[-3.3, 6.1], [-1.9, 6.15], [1.3, 6.1]]) { M.ombre(x, z, .8, .6, .7); M.add(cyl(.05, .05, .95, 8), P.bois, { x, z }); M.add(new THREE.ConeGeometry(.62, .34, 8).translate(0, .17, 0), P.rose, { x, y: .9, z, ao: [.9, 1] }); M.add(cyl(.3, .3, .06, 18), P.bois, { x, y: .32, z }); }
      arbre(M, -4.4, 0, 6.2, 1, 41); },
    cave(M) { for (let i = 0; i < 6; i++) { const x = -3.5 + i * 1.4; barrique(M, { x, y: SOLCAVE + .52, z: 6.5, rx: Math.PI / 2 }, .5, 1.1); if (i < 5 && i > 0) barrique(M, { x: x + (i < 3 ? .7 : .7) * 1, y: SOLCAVE + 1.36, z: 6.5, rx: Math.PI / 2 }, .5, 1.1); } } },
  { caves: [rond(-3.5, -2.2, 1.05), rond(0, -2.2, 1.05), rond(3.5, -2.2, 1.05)].concat([voute(-1.75, .8, SOLCAVE, 1.3), voute(1.75, .8, SOLCAVE, 1.3)]),
    dessus(M, H) { // la coopérative
      for (let i = 0; i < 4; i++) { const x = -3.2 + i * 1.12; M.ombre(x, 4.6, 1, 1); M.add(cyl(.5, .5, 1.9 + (i % 2) * .4, 26), P.metal, { x, y: 0, z: 4.6 }); M.add(tour([[.5, 0], [.42, .16], [.2, .28], [0, .3]].reverse().map(p => p), 26), P.metal, { x, y: 1.9 + (i % 2) * .4, z: 4.6, ao: [1, 1] }); for (const q of [.5, 1.1, 1.7]) M.add(cyl(.515, .515, .06, 26), P.volet, { x, y: q, z: 4.6 }); }
      M.add(bloc(4.5, .06, .3, .02), P.ardoise, { x: -1.5, y: 1.35, z: 5.2 }); for (let i = 0; i < 6; i++) M.add(bloc(.04, 1.65, .04, .01), P.ardoise, { x: -3.7 + i * .88, y: 0, z: 5.32 }); M.add(bloc(4.5, .035, .035, .01), P.ardoise, { x: -1.5, y: 1.63, z: 5.32 });
      maison(M, { x: 2.75, z: 4.8, w: 2.3, d: 1.7, h: 1.25, y: .05, fen: 3, th: .7, porte: P.rouge, chem: 0, mur: P.mur2 });
      M.add(bloc(2.3, .05, .8, .02), P.metal, { x: 1.2, y: .02, z: 6.9 }); M.dans(1.2, .07, 6.9, 0, () => { M.add(cyl(.34, .34, 1.7, 22).rotateZ(Math.PI / 2).translate(.85, 0, 0), P.metal, { y: .62 }); M.add(bloc(1.8, .1, .4), P.rouge, { y: .22 }); for (const X of [-.5, .5]) for (const s of [-1, 1]) M.add(cyl(.18, .18, .12, 16).rotateX(Math.PI / 2), P.noir, { x: X, y: .18, z: s * .3 }); });
      arbre(M, 4.45, 0, 6.2, 1.05, 51); arbre(M, -4.4, 0, 6.2, .9, 53); },
    cave(M) { for (const x of [-3.5, 0, 3.5]) M.add(new THREE.SphereGeometry(.92, 26, 18), P.metal, { x, y: -2.2, z: 6.9 }); for (const x of [-1.75, 1.75]) bouteille(M, { x, y: SOLCAVE, z: 7.2 }, 1.05); } },
  { caves: [voute(0, 7.6, SOLCAVE, 2.45)],
    dessus(M, H) { // la cour, le camion de mise en bouteille, son flanc ouvert sur la ligne ; au bout, le bateau de Loire
      M.ombre(-.35, 4.75, 5.4, 1.9); M.dans(-.35, .02, 4.75, 0, () => {
        M.add(bloc(4.1, .16, 1.55, .04), P.noir, { x: -.45, y: .34 }); M.add(bloc(4.1, 1.75, .1, .03), P.blanc, { x: -.45, y: .5, z: -.72 }); M.add(bloc(4.1, .1, 1.55, .03), P.blanc, { x: -.45, y: 2.18 });
        for (const x of [-2.45, 1.55]) M.add(bloc(.1, 1.75, 1.5, .03), P.blanc, { x, y: .5 }); M.add(bloc(3.9, .28, .06, .02), P.volet, { x: -.45, y: 1.9, z: .74 });
        M.add(bloc(3.85, .06, 1.15, .02), P.volet, { x: -.45, y: 2.28, z: 1.2, rx: -.16 }); M.add(bloc(3.7, .07, .6, .02), P.metal, { x: -.45, y: .47, z: 1.02 });
        M.add(bloc(1.15, 1.35, 1.5, .1), P.volet, { x: 2.3, y: .42 }); M.add(bloc(.5, .5, 1.3, .03), P.ardoise, { x: 2.68, y: 1.1 }); M.add(bloc(.3, .5, 1.54, .03), P.ardoise, { x: 2.2, y: 1.1 }); for (const s of [-.45, .45]) M.add(bloc(.06, .16, .26, .02), P.lum, { x: 2.86, y: .6, z: s, lum: .9 });
        for (const x of [-1.9, -1.15, 2.25]) for (const s of [-1, 1]) { M.add(cyl(.34, .34, .24, 22).rotateX(Math.PI / 2), P.noir, { x, y: .34, z: s * .66 - .12 }); M.add(cyl(.16, .16, .26, 14).rotateX(Math.PI / 2), P.metal, { x, y: .34, z: s * .66 - .13 }); }
        M.add(bloc(3.7, .1, .34, .02), P.metal, { x: -.45, y: 1.0, z: .3 }); for (let i = 0; i < 9; i++) bouteille(M, { x: -2.15 + i * .42, y: 1.1, z: .32 }, .62); M.add(cyl(.42, .42, .3, 20), P.metal, { x: -.45, y: 1.85, z: .1 }); });
      for (const [x, y] of [[3.35, 0], [3.35, .62], [4.25, 0]]) { M.ombre(x, 5.6, .8, .7); M.add(bloc(.82, .56, .7, .03), P.bois, { x, y, z: 5.6 }); for (let k = 0; k < 3; k++) M.add(cyl(.09, .09, .1, 10), P.verre, { x: x - .24 + k * .24, y: y + .56, z: 5.6 }); }
      arbre(M, -4.45, 0, 6.2, 1.05, 61); arbre(M, 4.45, 0, 4.7, .8, 63); },
    cave(M) { // les Caves du domaine : la galerie, sa voie de wagonnets, les palox pleins
      for (const s of [-.3, .3]) M.add(bloc(7.2, .07, .07, .02), P.metal, { y: SOLCAVE + .06, z: 7.3 + s }); for (let i = 0; i < 12; i++) M.add(bloc(.16, .06, .9, .02), P.bois2, { x: -3.4 + i * .62, y: SOLCAVE, z: 7.3 });
      M.dans(1.55, SOLCAVE + .12, 7.3, 0, () => { M.add(bloc(1.5, .8, .9, .06), P.rouge, { y: .3 }); for (const x of [-.45, .45]) for (const s of [-1, 1]) M.add(cyl(.2, .2, .1, 16).rotateX(Math.PI / 2), P.noir, { x, y: .2, z: s * .38 - .05 }); for (let i = 0; i < 5; i++) bouteille(M, { x: -.52 + i * .26, y: .75, z: (i % 2) * .2 - .1 }, .72); });
      for (const [x, y] of [[-2.7, 0], [-1.55, 0], [-2.15, .82]]) { M.add(bloc(1.05, .74, .8, .03), P.bois, { x, y: SOLCAVE + y, z: 6.45 }); for (let k = 0; k < 4; k++) M.add(cyl(.09, .09, .1, 10), P.verre, { x: x - .36 + k * .24, y: SOLCAVE + y + .74, z: 6.6 }); }
      for (const x of [-.3, 3.1]) M.add(new THREE.SphereGeometry(.12, 12, 8), P.lum, { x, y: -1.35, z: 6.6, lum: 1 }); } }];
function sapinette(M, x, y, z) { M.ombre(x, z, .5, .5); M.add(new THREE.ConeGeometry(.32, 1.3, 10).translate(0, .65, 0), P.sapin, { x, y, z }); }

/* Une part : la coupe de tuffeau, les plaques du terrain, la route, les bâtiments, la cave */
function carteAO(emp) { const c = document.createElement('canvas'); c.width = 416; c.height = 240; const g = c.getContext('2d'), k = 32; g.fillStyle = '#fff'; g.fillRect(0, 0, 416, 240); g.shadowOffsetX = 2000;
  for (const [x, z, w, d, f] of emp) { g.shadowColor = `rgba(0,0,0,${.62 * f})`; g.shadowBlur = 15; g.fillStyle = '#000'; g.fillRect((x - w / 2 - .04 + 6.5) * k - 2000, (z - d / 2 - .04 - 3.59) * k, (w + .08) * k, (d + .08) * k); }
  const t = new THREE.CanvasTexture(c); t.flipY = false; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t; }
const pays = new THREE.Group(); pays.scale.setScalar(ECH); pays.position.y = -HB * (1 - ECH); scene.add(pays); const parts = [], prises = [];
for (const [i, D] of PARTS.entries()) {
  yield;
  const M = new Moule(), J = .05, hw = z => z * TAN - J, H = (x, z) => alt(x, z + DZ, i), et1 = -PAS;
  // la coupe de face, percée ; les côtés sciés
  const S = new THREE.ShapeGeometry(forme([[-hw(FACE), -HB], [hw(FACE), -HB], [hw(FACE), et1], [-hw(FACE), et1]], D.caves)); M.add(S, P.tuf, { z: FACE, ao: [.86, 1], sol: 2 });
  for (const s of [-1, 1]) { const g = new THREE.PlaneGeometry(Math.hypot(FACE - MOYEU, hw(FACE) - hw(MOYEU)), HB + et1); M.add(g, P.tuf, { x: s * (hw(FACE) + hw(MOYEU)) / 2, z: (FACE + MOYEU) / 2, y: (et1 - HB) / 2, ry: s * (Math.PI / 2 + ANG / 2), ao: [.8, .97], sol: 2 }); }
  // les caves : la voûte en profondeur, le mur du fond
  for (const t of D.caves) { const g = new THREE.BufferGeometry(), p = [], prof = 2.5; const aire = t.reduce((s, a, k) => { const b = t[(k + 1) % t.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0), sens = aire > 0 ? t : [...t].reverse();
    sens.forEach((a, k) => { const b = sens[(k + 1) % sens.length]; p.push(a[0], a[1], FACE, b[0], b[1], FACE, a[0], a[1], FACE - prof, b[0], b[1], FACE, b[0], b[1], FACE - prof, a[0], a[1], FACE - prof); });
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); const deb = M.i.length; M.add(g, P.tuf, { ao: [1, 1], et: 1 });
    for (let k = 0, n = deb; n < M.i.length; k++, n += 4) M.i[n] = M.p[k * 3 + deb / 4 * 3 + 2] > FACE - .1 ? .9 : .4;
    M.add(new THREE.ShapeGeometry(forme(sens)), P.mur2, { z: FACE - prof, ao: [.36, .42], et: 1 }); }
  // les plaques du terrain
  const contour = f => { const a = [], n = 26; for (let k = 0; k <= n; k++) { const u = (k / n * 2 - 1), z = f(i * ANG + Math.atan(u * TAN)); a.push([u * hw(z), z]); } return [[hw(MOYEU), MOYEU], [-hw(MOYEU), MOYEU], ...a]; };
  M.add(plaque([[hw(MOYEU), MOYEU], [-hw(MOYEU), MOYEU], [-hw(FACE + .1), FACE + .1], [hw(FACE + .1), FACE + .1]], PAS, .035), P.herbe, { ao: [.9, 1], sol: 1 });
  NIV.forEach((_, k) => M.add(plaque(contour(a => bordNiv(k, a)), PAS, .03), k % 2 ? P.herbe : P.herbe2, { y: (k + 1) * PAS, ao: [.8, 1], sol: 1 }));
  // la route des six lieux, et son allée
  M.add(plaque([[-hw(6.45 + DZ), 6.45 + DZ], [-hw(7.4 + DZ), 7.4 + DZ], [hw(7.4 + DZ), 7.4 + DZ], [hw(6.45 + DZ), 6.45 + DZ]], .05, .015), P.route, { y: .035, ao: [1, 1], sol: 1 });
  for (let k = -5; k <= 5; k++) M.add(new THREE.BoxGeometry(.34, .012, .05), P.blanc, { x: k * .92, y: .038, z: 6.92 + DZ, ao: [1, 1] });
  M.dans(0, 0, DZ, 0, () => D.dessus(M, H));
  const emp = M.emp, mat = matiere(carteAO(emp)), m = new THREE.Mesh(M.geo(), mat); m.castShadow = m.receiveShadow = true;
  const g = new THREE.Group(); g.add(m); g.rotation.y = i * ANG; pays.add(g);
  const C = new Moule(); C.et = 1; C.dans(0, 0, DZ, 0, () => D.cave(C)); const mc = new THREE.Mesh(C.geo(), mat); mc.castShadow = mc.receiveShadow = true; g.add(mc);
  m.userData.part = i; prises.push(m); parts.push({ g, m, mc, mat, av: 0, p: 0, c: 0 });
}
// les cinq cartons de la tournée : ils tombent un par un dans la cave
const gc = (() => { const M = new Moule(); M.et = 1; carton(M, {}, 1.18); return M.geo(); })();
const cartons = [[-1.45, 0], [-.68, 0], [.09, 0], [-1.07, 1], [-.3, 1]].map(([x, e]) => { const m = new THREE.Mesh(gc, null); m.position.set(x, 0, 7.05 + DZ); m.y0 = SOLCAVE + e * .545; m.material = parts[0].mat; m.castShadow = m.receiveShadow = true; m.rotation.y = (e ? -.06 : .05) * (x + 1.5); parts[0].g.add(m); return m; });

// le moyeu : la butte et le château, peints les derniers
const moyeu = (() => { const M = new Moule(), R = MOYEU / Math.cos(ANG / 2) - .05; const pent = r => Array.from({ length: NB }, (_, k) => [Math.sin((k + .5) * ANG) * r, Math.cos((k + .5) * ANG) * r]).reverse();
  M.add(plaque(pent(R), HB + 1.35, .05), P.tuf, { y: 1.35, ao: [.8, 1], sol: 2 }); M.add(plaque(pent(R * .93), .2, .03), P.herbe, { y: 1.52 });
  M.dans(0, 1.5, 0, 0, () => { M.add(bloc(2, 1.25, 1.3, .05), P.mur, {}); M.add(extr([[-.72, 0], [0, .85], [.72, 0]], 2.05, .02).rotateY(Math.PI / 2), P.ardoise, { x: -1.02, y: 1.25 });
    for (const [x, z] of [[-1.05, .65], [1.05, .65], [-1.05, -.65], [1.05, -.65]]) { M.add(cyl(.36, .4, 1.75, 18), P.pierre, { x, z }); M.add(cyl(.42, .42, .1, 18), P.mur, { x, y: 1.7, z }); M.add(new THREE.ConeGeometry(.47, 1.15, 18).translate(0, .575, 0), P.ardoise, { x, y: 1.8, z, ao: [.9, 1] }); }
    M.add(extr(voute(0, .4, 0, .62), .06, .01), P.bois2, { z: .65 }); for (const x of [-.5, 0, .5]) M.add(bloc(.16, .28, .04, .01), P.lum, { x, y: .8, z: .65, lum: .7 }); });
  const m = new THREE.Mesh(M.geo(), matiere()); m.material.u.uL.value = 3.4; m.castShadow = m.receiveShadow = true; pays.add(m); return m; })();

// le tracteur de la tournée (sa cabine, son toit clair, le tube d'échappement contre le montant) et sa remorque de cartons
const tracteur = (() => { const M = new Moule(); const roue = (x, r, l, y = r) => { for (const s of [-1, 1]) { M.add(cyl(r, r, .13, 20).rotateX(Math.PI / 2), P.noir, { x, y, z: s * l - .065 }); M.add(cyl(r * .5, r * .5, .15, 12).rotateX(Math.PI / 2), P.rose, { x, y, z: s * l - .075 }); } };
  M.add(bloc(.62, .3, .3), P.bordeaux, { x: .3, y: .24 }); M.add(bloc(.42, .24, .36), P.bordeaux, { x: -.18, y: .24 }); M.add(bloc(.36, .4, .32), P.blanc, { x: -.2, y: .46 }); M.add(bloc(.38, .24, .33, .02), P.ardoise, { x: -.2, y: .53 }); M.add(bloc(.46, .06, .42, .02), P.blanc, { x: -.2, y: .86 }); M.add(cyl(.013, .013, .46, 8), P.noir, { x: 0, y: .42, z: .18 }); roue(-.24, .27, .25); roue(.42, .17, .22);
  M.add(bloc(.3, .04, .05, .01), P.noir, { x: -.52, y: .2 }); M.add(bloc(.95, .08, .5, .02), P.bois, { x: -1.1, y: .27 }); roue(-1.1, .15, .24); for (const [x, y] of [[-1.38, 0], [-1.1, 0], [-.82, 0], [-1.24, 1], [-.96, 1]]) carton(M, { x, y: .35 + y * .185, ry: Math.PI / 2 }, .4);
  const m = new THREE.Mesh(M.geo(), parts[0].mat); m.material = matiere(); m.material.u.uP.value = 1; m.castShadow = m.receiveShadow = true; parts[0].g.add(m); return m; })();

/* Les deux figurines : tournées comme des pions, vêtues comme dans le jeu */
const figs = [0, 1].map(f => { const M = new Moule(), A = { ao: [.85, 1] };
  M.add(tour([[0, .16], [.6, .16], [.66, .1], [.66, 0], [0, 0]], 30), P.blanc, {});
  for (const s of [-1, 1]) { M.add(bloc(.25, .34, .4, .06), P.bois2, { x: s * .16, y: .16, z: .05 }); M.add(cyl(.17, .14, .72, 14), f ? P.ardoise : '#3F5A3C', { x: s * .16, y: .45 }); }
  M.add(tour([[0, .98], [.18, .98], [.34, .9], [.42, .68], [.4, .3], [.37, .02], [.33, 0], [0, 0]], 26), f ? P.sapin : P.bleu, { y: 1.02, ...A }); for (const q of [.22, .42, .62]) M.add(tour([[.402 + q * .02, q - .015], [.425 + q * .02, q], [.402 + q * .02, q + .015]].reverse(), 26), f ? '#145a3c' : '#1c4480', { y: 1.02, ao: [1, 1] });
  for (const s of [-1, 1]) { M.add(new THREE.CapsuleGeometry(.125, .56, 4, 12), f ? P.sapin : P.bleu, { x: s * .47, y: 1.5, z: .04, rz: s * .16, rx: -.12, ...A }); M.add(new THREE.SphereGeometry(.115, 12, 10), P.peau, { x: s * .53, y: 1.1, z: .1 }); }
  M.add(new THREE.TorusGeometry(.2, .095, 10, 22).rotateX(Math.PI / 2), f ? P.rose : P.orange, { y: 2.02 });
  M.add(new THREE.SphereGeometry(.31, 24, 18), P.peau, { y: 2.38, s: [1, 1.06, .98], ao: [.9, 1] }); M.add(new THREE.SphereGeometry(.055, 10, 8), P.peau, { y: 2.35, z: .31 });
  for (const s of [-1, 1]) M.add(new THREE.SphereGeometry(.036, 8, 8), P.noir, { x: s * .11, y: 2.43, z: .28 });
  if (!f) { M.add(tour([[.318, .17], [.338, .13], [.33, .06], [.25, -.02], [.1, -.07], [0, -.08]], 24), P.cheveu, { y: 2.12, z: .012 }); M.add(tour([[0, .36], [.12, .35], [.27, .24], [.345, .06], [.36, .04], [.36, -.07], [.34, -.08]], 24), P.rouge, { y: 2.6, rx: -.1 }); M.add(new THREE.SphereGeometry(.07, 12, 8), P.blanc, { y: 2.99, z: -.035 }); }
  else { M.add(new THREE.SphereGeometry(.345, 24, 16, 0, 6.2832, 0, 1.75), P.cheveu, { y: 2.42, z: -.035, rx: -.42 }); M.add(new THREE.SphereGeometry(.17, 16, 12), P.cheveu, { y: 2.62, z: -.33 }); M.add(tour([[.35, .0], [.365, .05], [.35, .1]].reverse(), 24), P.rose, { y: 2.5, z: -.02, rx: -.42 }); }
  const m = new THREE.Mesh(M.geo(), matiere()); m.material.u.uL.value = .8; m.castShadow = m.receiveShadow = true; m.userData.perso = f; m.p = f ? 0 : 1; scene.add(m); return m; });

/* Le nom, planté dans la table : ses quinze lettres, un lot par mission (lettres.js : lotDe) */
const lettres = Array.from({ length: NB }, () => { const m = new THREE.Mesh(new THREE.BufferGeometry(), matiere()); m.p = 0; m.castShadow = m.receiveShadow = true; m.material.u.uL.value = 9; scene.add(m); return m; });
let logoDeux = null;
function poserLogo(deux) { if (deux === logoDeux) return; logoDeux = deux; const { S, larg } = composer(deux), k = deux ? .155 : .137, M = lettres.map(() => new Moule());
  for (const l of S) { const [, C, Tr] = GLYPHES[l.c]; C.forEach((c, q) => M[lotDe(l.rang)].add(extr(arrondi(c).reverse().map(p => p.map(v => v * k)), deux ? .75 : .8, .035, q ? [] : Tr.map(t => arrondi(t).map(p => p.map(v => v * k)))), P.rose, { x: (l.x - larg / 2) * k, y: l.y * k - HB, z: deux ? 13.6 : 10.9, ao: [.92, 1] })); }
  lettres.forEach((m, i) => { m.geometry.dispose(); m.geometry = M[i].geo(); // la face claire, le flanc plus sourd : le nom se lit d'un coup d'œil
    const n = m.geometry.attributes.normal, a = m.geometry.attributes.aI; for (let k = 0; k < n.count; k++) a.setX(k, n.getZ(k) > .9 ? 1.1 : n.getZ(k) > .3 ? 1.16 : .74); }); }

/* La table et la lumière */
const table = new THREE.Mesh(new THREE.PlaneGeometry(90, 90).rotateX(-Math.PI / 2), brute(new THREE.ShadowMaterial({ color: 0x04384c, opacity: .42 }))); table.position.y = -HB; table.receiveShadow = true; scene.add(table);
{ const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), d = g.createRadialGradient(128, 128, 70, 128, 128, 126); d.addColorStop(0, 'rgba(3,48,66,.62)'); d.addColorStop(1, 'rgba(3,48,66,0)'); g.fillStyle = d; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const o = new THREE.Mesh(new THREE.PlaneGeometry(26, 26).rotateX(-Math.PI / 2), brute(new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }))); o.position.y = -HB + .01; pays.add(o); }
scene.add(new THREE.HemisphereLight(0xeaf6ff, 0x9dbcc4, 1.7));
const soleil = new THREE.DirectionalLight(0xfff0dc, 2.6); soleil.position.set(-10.5, 16, 20); soleil.target.position.set(0, -1, 2); soleil.castShadow = true; scene.add(soleil, soleil.target);
Object.assign(soleil.shadow.camera, { left: -15, right: 15, top: 14, bottom: -14, near: 5, far: 60 }); soleil.shadow.mapSize.set(2048, 2048); soleil.shadow.radius = 2.6; soleil.shadow.bias = -.0006; soleil.shadow.normalBias = .035;

/* La caméra : une cible, une largeur visible, et l'endroit de l'écran où la poser */
let W = 1, Hh = 1, px = 1; const V = new THREE.Vector3();
const C = { x: 0, y: -1, z: 3, el: .42, az: 0, u: 26, cx: .5, cy: .5 }, but = { ...C };
function cadrer(c, w = W, h = Hh) {
  const p = w * (c.ref || 1) / c.u, d = h / 2 / p / Math.tan(cam.fov * Math.PI / 360); cam.aspect = w / h; cam.near = Math.max(.5, d - 26); cam.far = d + 70;
  cam.position.set(c.x + Math.sin(c.az) * Math.cos(c.el) * d, c.y + Math.sin(c.el) * d, c.z + Math.cos(c.az) * Math.cos(c.el) * d); cam.lookAt(c.x, c.y, c.z); cam.setViewOffset(w, h, w / 2 - c.cx * w, h / 2 - c.cy * h, w, h); cam.updateMatrixWorld();
}
function viser() {
  const tel = DEBOUT();
  if (E.vue === 'fin') { const b = document.querySelector('.carte-fin').getBoundingClientRect(); Object.assign(but, tel ? { x: 0, y: -1.5, z: 8.6, el: .2, az: 0, u: 7.6, cx: .5, cy: Math.max(120, b.top) * .62 / Hh } : { x: 0, y: -1.45, z: 8.6, el: .2, az: -.16, u: 15.4, cx: .295, cy: .5 }); return; }
  Object.assign(but, tel ? { x: 0, y: -1, z: 3, el: .5, az: 0, u: 13.6, cx: .5 } : { x: 0, y: -1, z: 3, el: .41, az: 0, u: Math.max(30, 30 * (W / Hh) / 1.6), cx: .5 });
  const pup = document.querySelector('.acc-bas').getBoundingClientRect();
  // un écran court : le pays recule, pour que ses toits passent sous les touches du haut
  but.u = Math.min(but.u * (tel ? 1.42 : 1.6), Math.max(but.u, W * (tel ? 18.5 : 15.5) / Math.max(1, pup.top - (tel ? 62 : 0))));
  // le bord avant de la table tombe juste sur le haut du pupitre
  const c = { ...but, cy: .5 }; cadrer(c); V.set(0, -HB, tel ? 14.7 : 12.1).project(cam); const y = (1 - V.y) / 2; but.cy = .5 + (pup.top / Hh - y);
  
}

/* Les poses */
let rot = 0, rotBut = 0, vit = 0, tenu = null, plongee = 0, cart = 0;
const buts = i => ({ av: E.choisie === i ? 1 : 0, p: E.ouverte[i] ? 1 : 0, c: E.gagnee[i] ? 1 : 0 });
function appliquer(t) {
  pays.rotation.y = rot;
  parts.forEach((q, i) => { q.g.position.set(Math.sin(i * ANG) * q.av * 1.05, 0, Math.cos(i * ANG) * q.av * 1.05); q.mat.u.uP.value = q.p; q.mat.u.uC.value = q.c; q.mc.visible = q.c > .02; q.mc.position.y = 0; });
  cartons.forEach((m, i) => { const k = Math.max(0, Math.min(1, (cart - i * .28) / .42)), r = k < .7 ? (k / .7) ** 2 : 1 - .12 * Math.sin((k - .7) / .3 * Math.PI); m.visible = k > 0; m.position.y = m.y0 + (1 - r) * 1.3; });
  moyeu.material.u.uP.value = moyeu.p || 0; lettres.forEach(m => m.material.u.uP.value = M.blanches ? 0 : m.p); // (blanches : l'image de partage)
 
  figs.forEach(m => { m.material.u.uP.value = m.p; m.rotation.y = .32; });
  const L = 3.1, rr = .24, per = 4 * L + 2 * Math.PI * rr, s = (t * .85 + 4.9) % per; let x, z, a; // aller par la file de devant, demi-tour, retour
  if (s < 2 * L) { x = -L + s; z = 7.16; a = 0; } else if (s < 2 * L + Math.PI * rr) { const u = (s - 2 * L) / rr; x = L + Math.sin(u) * rr; z = 6.92 + Math.cos(u) * rr; a = u; } else if (s < 4 * L + Math.PI * rr) { x = L - (s - 2 * L - Math.PI * rr); z = 6.68; a = Math.PI; } else { const u = (s - 4 * L - Math.PI * rr) / rr; x = -L - Math.sin(u) * rr; z = 6.92 - Math.cos(u) * rr; a = Math.PI + u; }
  tracteur.position.set(x, .04, z + DZ); tracteur.rotation.y = a;
}
function sauter() { parts.forEach((q, i) => Object.assign(q, buts(i))); moyeu.p = TOUT() ? 1 : 0; lettres.forEach((m, i) => m.p = E.gagnee[i] ? 1 : 0); figs.forEach((m, i) => m.p = i === E.perso ? 1 : 0); cart = E.gagnee[0] ? 9 : 0; rot = rotBut; }
const vers = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), lin = (a, b, v) => a < b ? Math.min(b, a + v) : Math.max(b, a - v);

/* La boucle : ne dessine que quand la maquette se voit */
let der = 0, marche = 0, tps = 0, vues = 0, lentes = 0, t1 = 0;
// un appareil qui peine (vingt images de suite à plus de 45 ms) : au rapport de pixels 1, puis sans ombres ; jamais pendant
// que main.js mène les images (le monde se construit ou se mesure)
function alleger(ms) {
  if (M.externe || vues < 20) { t1 = ms; return; }
  lentes = ms - t1 > 45 && ms - t1 < 400 ? lentes + 1 : 0; t1 = ms;
  if (lentes < 20) return;
  lentes = 0; if (px > 1) { plafond = 1; taille(true); } else if (soleil.castShadow) soleil.castShadow = false;
}
let plafond = 2;
// ce qui bouge en ce moment (le doigt, le pays qui tourne, une part ou une figurine qui se peint)
const bouge = () => vues < 3 || tenu !== null || plongee || Math.abs(rotBut - rot) + Math.abs(vit) > .002 || parts.some((q, i) => { const b = buts(i); return Math.abs(q.av - b.av) + Math.abs(q.p - b.p) + Math.abs(q.c - b.c) > .01; })
  || figs.some((m, i) => Math.abs(m.p - (i === E.perso ? 1 : 0)) > .01) || lettres.some((m, i) => Math.abs(m.p - (E.gagnee[i] ? 1 : 0)) > .01);
function image(ms) {
  marche = 0; if (!actif()) return;
  // (28/12/2026) pendant que le monde se construit, elle ne se redessine que si quelque chose bouge : le temps va au chargement
  if (M.externe && !bouge()) { der = ms; demande(); return; }
  const dt = Math.min(.05, (ms - der) / 1000 || .016); der = ms; if (!CALME) tps += dt;
  if (tenu === null) { const f = 46, z = 10.5; vit += ((rotBut - rot) * f - vit * z) * dt; rot += vit * dt; }
  const fin = E.vue === 'fin';
  parts.forEach((q, i) => { const b = buts(i); q.av = vers(q.av, b.av, 6, dt); q.p = lin(q.p, b.p, dt / 1.15); q.c = lin(q.c, b.c, dt / 1.1); });
  cart = E.gagnee[0] ? cart + (parts[0].c > .55 ? dt : 0) : 0; moyeu.p = lin(moyeu.p || 0, TOUT() ? 1 : 0, dt / 1.2);
  lettres.forEach((m, i) => m.p = lin(m.p, E.gagnee[i] ? 1 : 0, dt / .9)); figs.forEach((m, i) => { m.p = lin(m.p, i === E.perso ? 1 : 0, dt / .45); m.position.y = -HB + Math.max(0, Math.sin(m.p * Math.PI)) * .35 * (i === E.perso); });
  if (plongee) { plongee += dt; Object.assign(but, { x: 0, y: .3, z: 6.4, u: 3, el: .16, cy: .5 }); }
  for (const k in but) C[k] = vers(C[k], but[k], plongee ? 3.6 : 4.6, dt);
  appliquer(tps); cadrer(C); rendu.render(scene, cam); vues++; alleger(ms); demande();
}
const actif = () => !document.hidden && !mort;
const demande = () => { if (!marche && actif()) marche = requestAnimationFrame(image); };
document.addEventListener('visibilitychange', demande);

/* Tailles et vues */
function figurines() { const tel = DEBOUT(); figs.forEach((m, i) => { m.visible = E.vue === 'accueil' && !tel; const s = 1.12; m.scale.setScalar(s); m.position.set(-12.6 + i * 1.75, -HB, 7.6 + i * 1.1); }); lettres.forEach(m => m.visible = E.vue === 'accueil'); }
function taille(saut) {
  const r = boiteScene.getBoundingClientRect(); if (!r.width) return; W = Math.round(r.width); Hh = Math.round(r.height); px = Math.min(devicePixelRatio, plafond);
  rendu.setPixelRatio(px); rendu.setSize(W, Hh, false); poserLogo(DEBOUT() && E.vue === 'accueil'); figurines(); viser(); if (saut) Object.assign(C, but); }
const observe = new ResizeObserver(() => { if (!mort) { taille(true); der = performance.now(); demande(); } }); observe.observe(boiteScene);

/* Des photos de la maquette, pour les touches et la planche */
function photo(cible, c, etat, seul) {
  const w = cible.width, h = cible.height, vis = scene.children.map(o => o.visible), svE = { ...E }; Object.assign(E, etat); const r0 = [rot, rotBut]; rot = rotBut = -E.choisie * ANG; const sv = [parts.map(q => ({ av: q.av, p: q.p, c: q.c })), lettres.map(m => m.p), figs.map(m => m.p), cart, moyeu.p];
  sauter(); if (seul) seul(); appliquer(1.2); rendu.setPixelRatio(1); rendu.setSize(w, h, false); cadrer({ cx: .5, cy: .5, az: 0, ...c }, w, h); rendu.render(scene, cam); const g = cible.getContext('2d'); g.clearRect(0, 0, w, h); g.drawImage(rendu.domElement, 0, 0);
  Object.assign(E, svE); [rot, rotBut] = r0; parts.forEach((q, i) => Object.assign(q, sv[0][i])); lettres.forEach((m, i) => m.p = sv[1][i]); figs.forEach((m, i) => m.p = sv[2][i]); cart = sv[3]; moyeu.p = sv[4]; scene.children.forEach((o, i) => o.visible = vis[i]);
}
function* portraits() { let i = -1; for (const c of document.querySelectorAll('.perso canvas')) { i++; photo(c, { x: 0, y: 1.5, z: 0, el: .12, az: -.1, u: 2.55, ref: 1 }, {}, () => { scene.children.forEach(o => { if (o.isMesh || o === pays) o.visible = false; }); const f = figs[i >> 1]; f.visible = true; f.p = i % 2 ? 0 : 1; f.scale.setScalar(1); f.position.set(0, 0, 0); }); taille(true); yield; } }
/* Le doigt : tourner le pays, toucher une part ou une figurine */
const rayon = new THREE.Raycaster(); let parcours = 0; const ECOUTE = [], ecoute = (n, f) => { ECOUTE.push([n, f]); boiteScene.addEventListener(n, f); };
ecoute('pointerdown', v => { if (E.vue === 'fin') return; tenu = v.clientX; parcours = 0; vit = 0; boiteScene.setPointerCapture(v.pointerId); boiteScene.classList.add('tenue'); });
ecoute('pointermove', v => { if (tenu === null) return; const d = v.clientX - tenu; tenu = v.clientX; parcours += Math.abs(d); const k = d / W * (DEBOUT() ? 2.1 : 2.6); rot += k; vit = k * 40; });
const lacher = v => { if (tenu === null) return; tenu = null; boiteScene.classList.remove('tenue');
  if (parcours < 7) { const r = boiteScene.getBoundingClientRect(); rayon.setFromCamera(new THREE.Vector2((v.clientX - r.left) / r.width * 2 - 1, 1 - (v.clientY - r.top) / r.height * 2), cam); const o = rayon.intersectObjects([...prises, ...figs.filter(f => f.visible)])[0]?.object; if (o?.userData.perso !== undefined) prendre(o.userData.perso); else if (o) choisir(o.userData.part); return; }
  const n = Math.round(-(rot + Math.max(-.5, Math.min(.5, vit * .12))) / ANG); choisir(((n % NB) + NB) % NB); };
ecoute('pointerup', lacher); ecoute('pointercancel', v => { parcours = 99; lacher(v); });
const M = {
  E, rendu, scene, blanches: false, externe: false,
  // l'état a changé (la mission choisie, le personnage, une victoire) : le pays tourne, les couleurs suivent
  etat() { const b = -E.choisie * ANG; rotBut = b + Math.round((rot - b) / (2 * Math.PI)) * 2 * Math.PI; if (CALME) { sauter(); vit = 0; } if (!plongee) viser(); demande(); },
  // entrer dans une vue ; en fin de mission, la cave de la part gagnée se peint sous les yeux du joueur
  vue(v) {
    E.vue = v; plongee = 0; sauter(); this.etat(); rot = rotBut; vit = 0;
    if (v === 'fin' && !CALME) { const i = E.choisie; parts[i].c = 0; lettres[i].p = 0; if (!i) cart = 0; }
    taille(true); if (v === 'fin' && !CALME) C.u = but.u * 1.7;
    der = performance.now(); demande();
  },
  plonger() { plongee = .001; demande(); },
  image(ms) { const e = this.externe; this.externe = false; image(ms); this.externe = e; }, // (une image tout de suite : banc accueil)
  // externe : le monde se construit ou se mesure (main.js) ; libre : elle s'anime de nouveau sans cesse
  libre() { if (this.externe) { this.externe = false; der = performance.now(); demande(); } },
  detruire() {
    if (mort) return; mort = true; cancelAnimationFrame(marche); observe.disconnect(); document.removeEventListener('visibilitychange', demande);
    for (const [n, f] of ECOUTE) boiteScene.removeEventListener(n, f);
    scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { o.material.map?.dispose(); o.material.u?.uA.value?.dispose(); o.material.dispose(); } });
    soleil.shadow.map?.dispose(); rendu.dispose(); rendu.forceContextLoss(); rendu.domElement.remove(); cacheBloc.clear();
  },
};
sauter(); taille(true); yield; yield* portraits(); taille(true);
return M;
}
