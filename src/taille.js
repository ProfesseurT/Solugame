// La taille de la vigne, une activité libre (Teddy, 24/12/2026 : le jeu se passe en décembre, et en décembre le vigneron
// taille). À pied dans un rang d'une parcelle du domaine, l'étiquette « Tailler » sur le cep devant soi ; le personnage
// sort son sécateur, la caméra se pose devant le cep, dessiné de près (la souche, la vieille baguette couchée sur le fil
// et ses sarments, les deux bois de l'année partis du courson de l'an passé) ; on touche le bois à couper. Taille Guyot
// simple : on enlève la vieille baguette, on garde un bois entier (la baguette) et l'on coupe l'autre à deux yeux (le
// courson). Le jeu juge avec bienveillance, puis on passe tout seul au cep suivant ; au bout de quelques ceps réussis,
// « Finir le rang » : le personnage remonte le rang et taille sans s'arrêter.
// Dans le monde : un cep taillé perd ses sarments et montre sa baguette, son courson et ses bois tombés, sans rien
// dessiner de plus (l'état des six ceps d'une travée voyage dans sa couleur d'instance : monde.js tailler, modeles.js
// GLSL_TAILLE) ; une brouette à sarments brûle dans le rang où l'on taille. Rien n'est calculé quand on ne taille pas
// (chercher : six comparaisons hors des parcelles). L'activité ne touche ni l'argent, ni les étoiles, ni l'heure.
import * as THREE from 'three';
import { MAT, B, C, fusion } from './modeles.js';
import { versAngle, hasard, borne } from './outils.js';
import { son } from './audio.js';
import { TAILLE, TRAITEMENT } from './textes.js';

// les parcelles du domaine (leur place dans PARCELLES, monde.js ; celles du registre, textes.js) et leur nom
const DOMAINE = TRAITEMENT.parcelles.map(p => p.i), NOMS = Object.fromEntries(TRAITEMENT.parcelles.map(p => [p.i, p.nom]));
const TAILLE_FAIT = 3, EN_COURS = 1, PLEIN = 0xfff; // (deux bits par cep, six ceps par travée)
const PORTEE = 1.3;       // à quelle distance d'un cep l'étiquette paraît (m)
const RECUL = 0.7;        // où l'on se tient, à côté du rang (m de son axe)
const BONS_TRAIT = 5;     // ceps bien taillés avant de pouvoir finir un rang d'un trait
const V_TRAIT = 4.2;      // l'allure, le rang fini d'un trait (m/s)
const ECORCE = 40;        // (modeles.js : le type de l'écorce)
// les yeux d'un bois de l'année, le long du bois (m depuis sa base), et où l'on coupe au-dessus de chacun ; puis le reste
const YEUX = [0.05, 0.13, 0.215, 0.305], AU_DESSUS = 0.022, HAUT = [0.44, 0.58, 0.74, 0.9, 1.04];
const COUPES = [0, ...YEUX.map(y => y + AU_DESSUS), ...HAUT]; // les anneaux d'un bois : 0 à ras, 1 à 4 au-dessus de l'œil, 5 à 9 plus haut
const COTES = 5, PAR_TRONCON = COTES * 6 + 9; // (indices par tronçon d'un bois : son tube, puis l'œil qu'il porte)

/* ------------------------------------------------------------ géométries réécrites d'un cep à l'autre (aucune allocation) */
const va = new THREE.Vector3(), vb = new THREE.Vector3(), vc = new THREE.Vector3(), vt = new THREE.Vector3(), eul = new THREE.Euler();
class Tampon {
  constructor(nv, ni) {
    this.p = new Float32Array(nv * 3); this.n = new Float32Array(nv * 3); this.c = new Float32Array(nv * 3); this.m = new Float32Array(nv);
    this.i = new Uint16Array(ni); this.nv = 0; this.ni = 0;
    const g = this.g = new THREE.BufferGeometry();
    for (const [nom, a, k] of [['position', this.p, 3], ['normal', this.n, 3], ['color', this.c, 3], ['aMat', this.m, 1]]) { const at = new THREE.BufferAttribute(a, k); at.setUsage(THREE.DynamicDrawUsage); g.setAttribute(nom, at); }
    g.setIndex(new THREE.BufferAttribute(this.i, 1));
  }
  vider() { this.nv = 0; this.ni = 0; }
  fin() { const g = this.g; for (const k in g.attributes) g.attributes[k].needsUpdate = true; g.index.needsUpdate = true; g.setDrawRange(0, this.ni); }
  sommet(x, y, z, nx, ny, nz, c, m) { const k = this.nv++, o = k * 3; this.p[o] = x; this.p[o + 1] = y; this.p[o + 2] = z; this.n[o] = nx; this.n[o + 1] = ny; this.n[o + 2] = nz; this.c[o] = c[0]; this.c[o + 1] = c[1]; this.c[o + 2] = c[2]; this.m[k] = m; return k; }
  // un anneau autour du point i de la ligne pts (x, y, z à plat), de rayon r ; rend son premier sommet
  anneau(pts, i, n, r, cotes, c, m) {
    const a = Math.max(0, i - 1) * 3, b = Math.min(n - 1, i + 1) * 3, o = i * 3;
    vt.set(pts[b] - pts[a], pts[b + 1] - pts[a + 1], pts[b + 2] - pts[a + 2]).normalize();
    if (Math.abs(vt.y) < 0.9) va.set(0, 1, 0); else va.set(1, 0, 0);
    vb.crossVectors(vt, va).normalize(); vc.crossVectors(vt, vb);
    const k0 = this.nv;
    for (let j = 0; j < cotes; j++) {
      const t = j / cotes * 6.2832, co = Math.cos(t), si = Math.sin(t), nx = vb.x * co + vc.x * si, ny = vb.y * co + vc.y * si, nz = vb.z * co + vc.z * si;
      this.sommet(pts[o] + nx * r, pts[o + 1] + ny * r, pts[o + 2] + nz * r, nx, ny, nz, c, m);
    }
    return k0;
  }
  // un tronçon entre deux anneaux
  troncon(k0, k1, cotes) { for (let j = 0; j < cotes; j++) { const a = k0 + j, b = k0 + (j + 1) % cotes, c = k1 + (j + 1) % cotes, d = k1 + j, I = this.i; I[this.ni++] = a; I[this.ni++] = b; I[this.ni++] = c; I[this.ni++] = a; I[this.ni++] = c; I[this.ni++] = d; } }
  // un tube le long de pts (n points), rayons r[i]
  tube(pts, n, r, cotes, c, m) { let k0 = this.anneau(pts, 0, n, r[0], cotes, c, m); for (let i = 1; i < n; i++) { const k1 = this.anneau(pts, i, n, r[i], cotes, c, m); this.troncon(k0, k1, cotes); k0 = k1; } }
  // un œil (un bourgeon) : une petite pyramide posée sur le bois en (x, y, z), pointée vers (dx, dz) et vers le haut
  oeil(x, y, z, dx, dz, c) {
    const l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l, e = 0.0075, I = this.i;
    const a = this.sommet(x - uz * e, y - 0.007, z + ux * e, ux, 0, uz, c, 0), b = this.sommet(x + uz * e, y - 0.007, z - ux * e, ux, 0, uz, c, 0);
    const d = this.sommet(x, y + 0.012, z, ux, 0, uz, c, 0), s = this.sommet(x + ux * 0.017, y + 0.006, z + uz * 0.017, ux, 0, uz, c, 0);
    I[this.ni++] = a; I[this.ni++] = b; I[this.ni++] = s; I[this.ni++] = b; I[this.ni++] = d; I[this.ni++] = s; I[this.ni++] = d; I[this.ni++] = a; I[this.ni++] = s;
  }
}
// une seconde géométrie sur les mêmes tampons (le haut d'un bois coupé, qui tombe : une autre plage d'indices)
function jumelle(g) { const h = new THREE.BufferGeometry(); for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); h.setIndex(g.index); return h; }

/* ------------------------------------------------------------ le cep dessiné de près
   Dans son repère : le pied à l'origine, le rang le long de z, la vieille baguette couchée vers +z. Quatre morceaux : la
   souche (le tronc, la tête, le courson de l'an passé), la vieille baguette et ses sarments (elle tombe d'un bloc), et
   les deux bois de l'année partis du courson, A (le plus bas) et B, chacun coupé où l'on touche (le bas reste, le haut
   tombe). Créé au premier cep, réécrit à chaque cep (sa forme tirée de sa place), caché le reste du temps. */
class CepPres {
  constructor(scene) {
    const g = this.g = new THREE.Group(); g.visible = false; g.name = 'cep de près';
    const maille = geo => { const m = new THREE.Mesh(geo, MAT); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.matrixAutoUpdate = true; return m; };
    this.souche = new Tampon(7 * 7 + 3 * 5, 6 * 42 + 2 * 30); g.add(maille(this.souche.g));
    this.vieille = new Tampon(8 * 5 + 6 * 7 * 4, 7 * 30 + 6 * 6 * 24); this.mV = maille(this.vieille.g); g.add(this.mV);
    this.bois = [0, 1].map(() => {
      const t = new Tampon(COUPES.length * (COTES + 4), (COUPES.length - 1) * PAR_TRONCON), bas = maille(t.g), haut = maille(jumelle(t.g));
      g.add(bas, haut);
      return { t, bas, haut, k: -1, pts: new Float32Array(COUPES.length * 3), chute: 0, pivot: new THREE.Vector3() };
    });
    this.ptsV = new Float32Array((8 + 6 * 7) * 3); this.nV = 0; // (la vieille baguette puis ses sarments : où on la touche)
    this.vCoupee = false; this.chuteV = 0; this.pivotV = new THREE.Vector3(0, 0.63, 0.045);
    this.x = 0; this.z = 0; this.sy = 1; this.sens = 1; this.cote = 1;
    scene.add(g);
  }
  // le cep en (x, z), sa vieille baguette vers sens (+1 : +z), haut de sy ; couleur : le bois de sa travée ; cote : de quel
  // côté du rang est la caméra (+1 : +x) ; graine : sa forme
  poser(x, z, sens, sy, couleur, cote, graine) {
    const r = hasard(graine), g = this.g;
    // (les couleurs, linéaires : le bois de l'année, fauve, tiré vers celui de la travée ; ses yeux, sombres ; le bois de
    // deux ans, gris brun ; l'écorce de la souche)
    const clair = [couleur[0] * 0.4 + 0.36, couleur[1] * 0.4 + 0.22, couleur[2] * 0.4 + 0.1];
    const noeud = [0.13, 0.07, 0.04], vieux = [0.2, 0.16, 0.13], ecorce = [0.23, 0.18, 0.14];
    this.x = x; this.z = z; this.sy = sy; this.sens = sens; this.cote = cote;
    g.position.set(x, 0.03, z); g.rotation.y = sens > 0 ? 0 : Math.PI; g.scale.set(1, sy, 1); g.visible = true;
    // la souche : un tronc noueux, un peu penché, la tête renflée ; le courson de l'an passé, court, du côté opposé
    const S = this.souche; S.vider();
    const tr = [0, 0, 0, (r() - 0.5) * 0.03, 0.17, (r() - 0.5) * 0.02, (r() - 0.5) * 0.035, 0.34, 0.012, (r() - 0.5) * 0.02, 0.5, 0.02, 0, 0.6, 0.02, 0, 0.64, 0.022, 0, 0.665, 0.022];
    S.tube(tr, 7, [0.052, 0.043, 0.038, 0.04, 0.054, 0.04, 0.008], 7, ecorce, ECORCE);
    S.tube([0, 0.63, 0.0, 0, 0.685, -0.03, 0, 0.715, -0.042], 3, [0.02, 0.016, 0.013], 5, vieux, ECORCE);
    S.fin();
    // la vieille baguette, pliée sur le fil, et ses sarments de l'année, dressés
    const V = this.vieille, P = this.ptsV; V.vider();
    const bg = [0, 0.63, 0.045, 0, 0.69, 0.1, 0, 0.705, 0.18, 0, 0.675, 0.3, 0, 0.645, 0.45, 0, 0.632, 0.6, 0, 0.63, 0.75, 0, 0.636, 0.86];
    for (let i = 3; i < 24; i += 3) bg[i] = (r() - 0.5) * 0.02;
    V.tube(bg, 8, [0.015, 0.014, 0.013, 0.012, 0.011, 0.011, 0.01, 0.008], 5, vieux, ECORCE);
    P.set(bg, 0); let np = 8;
    const ns = 4 + Math.floor(r() * 3), sar = new Array(21);
    for (let s = 0; s < ns; s++) {
      const zs = 0.17 + s * (0.66 / (ns - 1)) + (r() - 0.5) * 0.04, L = 0.78 + r() * 0.3, px = (r() - 0.5) * 0.16, pz = (r() - 0.5) * 0.14;
      // (sa base : sur la baguette, à cette hauteur)
      let yb = 0.63; for (let i = 0; i < 7; i++) if (zs >= bg[i * 3 + 2] && zs <= bg[i * 3 + 5]) { const u = (zs - bg[i * 3 + 2]) / (bg[i * 3 + 5] - bg[i * 3 + 2]); yb = bg[i * 3 + 1] + (bg[i * 3 + 4] - bg[i * 3 + 1]) * u; }
      for (let i = 0; i < 7; i++) { const u = i / 6; sar[i * 3] = px * u * u + (i % 2 ? 0.007 : -0.007) * (i > 0 ? 1 : 0); sar[i * 3 + 1] = yb + L * u; sar[i * 3 + 2] = zs + pz * u + (i % 2 ? -0.006 : 0.006); }
      V.tube(sar, 7, [0.0085, 0.008, 0.0075, 0.007, 0.006, 0.005, 0.0035], 4, clair, 0);
      P.set(sar, np * 3); np += 7;
    }
    this.nV = np; V.fin();
    this.vCoupee = false; this.chuteV = 0; this.mV.visible = true; this.mV.position.set(0, 0, 0); this.mV.rotation.set(0, 0, 0);
    // les deux bois de l'année, partis du courson : A, le plus bas, s'écarte de la vieille baguette ; B, au bout
    for (let b = 0; b < 2; b++) {
      const O = this.bois[b], t = O.t, pts = O.pts, n = COUPES.length, cx = (b ? -1 : 1) * (0.05 + r() * 0.08), L = 0.92 + r() * 0.16;
      const x0 = 0, y0 = b ? 0.712 : 0.674, z0 = b ? -0.04 : -0.026, pz = b ? 0.2 + r() * 0.12 : -0.62 - r() * 0.2;
      let x = x0, y = y0, z = z0;
      for (let i = 0; i < n; i++) {
        if (i) { const ds = (COUPES[i] - COUPES[i - 1]) * (i > 4 ? L : 1), k = Math.max(0.12, 1 - COUPES[i] / 0.42), dx = cx * k, dz = pz * k, l = Math.hypot(dx, 1, dz); x += dx / l * ds; y += ds / l; z += dz / l * ds; }
        pts[i * 3] = x + (i % 2 ? 0.004 : -0.004) * (i ? 1 : 0); pts[i * 3 + 1] = y; pts[i * 3 + 2] = z;
      }
      t.vider();
      let k0 = t.anneau(pts, 0, n, 0.0105, COTES, clair, 0);
      for (let i = 1; i < n; i++) {
        const k1 = t.anneau(pts, i, n, 0.0098 - i * 0.0006, COTES, clair, 0);
        t.troncon(k0, k1, COTES); k0 = k1;
        // l'œil que porte ce tronçon, juste sous la coupe, d'un côté puis de l'autre du bois (vers la caméra à moitié)
        const o = i * 3, av = i % 2 ? 1 : -1;
        t.oeil(pts[o] + cote * (sens > 0 ? 1 : -1) * 0.006, pts[o + 1] - AU_DESSUS / sy, pts[o + 2] + av * 0.008, cote * (sens > 0 ? 1 : -1) * 0.6, av, noeud);
      }
      t.fin();
      O.k = -1; O.chute = 0; O.bas.geometry.setDrawRange(0, t.ni); O.haut.visible = false; O.bas.visible = true;
    }
  }
  cacher() { this.g.visible = false; }
  // un point du repère du cep, dans le monde
  monde(x, y, z, v) { const s = this.sens > 0 ? 1 : -1; return v.set(this.x + s * x, 0.03 + y * this.sy, this.z + s * z); }
  // où l'on coupe le bois b à l'anneau k (monde)
  coupe(b, k, v) { const p = this.bois[b].pts, o = k * 3; return this.monde(p[o], p[o + 1], p[o + 2], v); }
  // où l'on coupe la vieille baguette : près de la tête
  coupeV(v) { return this.monde(this.ptsV[3], this.ptsV[4], this.ptsV[5], v); }
  // couper le bois b à l'anneau k : le bas reste, le haut tombe
  couper(b, k) {
    const O = this.bois[b];
    O.k = k; O.chute = 1e-4;
    O.bas.geometry.setDrawRange(0, k * PAR_TRONCON); O.bas.visible = k > 0;
    O.haut.geometry.setDrawRange(k * PAR_TRONCON, (COUPES.length - 1 - k) * PAR_TRONCON); O.haut.visible = true;
    O.pivot.set(O.pts[k * 3], O.pts[k * 3 + 1], O.pts[k * 3 + 2]);
  }
  couperVieille() { this.vCoupee = true; this.chuteV = 1e-4; }
  // ce qui tombe : la chute d'un bois autour de sa coupe, qui bascule dans l'inter-rang d'en face et se couche au sol
  maj(dt) {
    const sg = this.cote * (this.sens > 0 ? 1 : -1);
    const tomber = (m, pivot, t, vite) => {
      const bas = Math.min(0.5 * 9.8 * t * t * vite, pivot.y * this.sy - 0.09) / this.sy, a = Math.min(1.5, (2.2 * t + 5 * t * t) * vite) * sg;
      eul.set(a * 0.18, 0, a); va.copy(pivot).applyEuler(eul);
      m.rotation.copy(eul); m.position.set(pivot.x - va.x - sg * Math.min(0.3, t * 0.5), pivot.y - va.y - bas, pivot.z - va.z);
    };
    for (const O of this.bois) if (O.chute > 0 && O.chute < 3) { O.chute += dt; tomber(O.haut, O.pivot, O.chute, 1); }
    if (this.chuteV > 0 && this.chuteV < 3) { this.chuteV += dt; tomber(this.mV, this.pivotV, this.chuteV, 0.8); }
  }
}

/* ------------------------------------------------------------ le sécateur, la brouette, les repères */
function modeleSecateur() {
  const m = new THREE.Mesh(fusion([B(0.014, 0.016, 0.085, '#b3262b', 0, -0.011, -0.04), B(0.014, 0.015, 0.085, '#9c1f25', 0, 0.012, -0.044), B(0.005, 0.022, 0.05, '#c9ced6', 0, 0.005, 0.028), B(0.011, 0.011, 0.012, '#3b3d44', 0, 0, 0)]), MAT);
  m.castShadow = false; m.visible = false; m.name = 'sécateur';
  return m;
}
// La brouette à sarments : un fût couché, ouvert, sur une roue et deux pieds, ses brancards ; des sarments qui dépassent ;
// le feu (un maillage à part, qui danse)
function modeleBrouette() {
  const g = new THREE.Group(), fer = '#4a4541', rouille = '#6b4a38', bois = '#8a6a4c';
  const corps = [C(0.34, 0.34, 0.95, 10, rouille, 0, 0.62, 0, 'z'), C(0.3, 0.3, 0.97, 10, '#2a2523', 0, 0.66, 0, 'z'), C(0.21, 0.21, 0.07, 12, '#2a2a2e', 0, 0.21, -0.62, 'x'), C(0.06, 0.06, 0.1, 6, fer, 0, 0.21, -0.62, 'x'),
    B(0.04, 0.44, 0.04, fer, -0.24, 0.22, 0.34), B(0.04, 0.44, 0.04, fer, 0.24, 0.22, 0.34), B(0.035, 0.035, 1.5, fer, -0.27, 0.42, 0.2), B(0.035, 0.035, 1.5, fer, 0.27, 0.42, 0.2)];
  const r = hasard(2412);
  for (let i = 0; i < 9; i++) { const s = B(0.014, 0.014, 0.7 + r() * 0.5, bois, 0, 0, 0); s.rotateX((r() - 0.5) * 0.5).rotateY((r() - 0.5) * 0.9); s.translate((r() - 0.5) * 0.3, 0.93 + r() * 0.1, (r() - 0.5) * 0.3); corps.push(s); }
  const m = new THREE.Mesh(fusion(corps), MAT); m.castShadow = true; m.receiveShadow = true; g.add(m);
  const feu = new THREE.Mesh(fusion([C(0, 0.13, 0.5, 5, '#ff9a2e', 0, 1.15, 0.05), C(0, 0.1, 0.38, 5, '#ffc24a', -0.13, 1.08, -0.18), C(0, 0.11, 0.42, 5, '#ff7a1e', 0.12, 1.1, 0.22), C(0, 0.07, 0.3, 4, '#ffe08a', 0.02, 1.05, 0.02)]),
    new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }));
  feu.name = 'feu de sarments'; g.add(feu);
  g.visible = false; g.name = 'brouette à sarments';
  return { g, feu };
}
// un repère : un anneau plat tourné vers la caméra (où couper : la leçon, le clavier)
function modeleRepere(couleur) {
  const p = [], n = 20;
  for (let i = 0; i < n; i++) { const a0 = i / n * 6.2832, a1 = (i + 1) / n * 6.2832; for (const [a, r] of [[a0, 0.75], [a0, 1], [a1, 1], [a0, 0.75], [a1, 1], [a1, 0.75]]) p.push(Math.cos(a) * r, Math.sin(a) * r, 0); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: couleur, depthTest: false, transparent: true, opacity: 0.95, fog: false }));
  m.renderOrder = 999; m.visible = false; m.frustumCulled = false;
  return m;
}

const P1 = new THREE.Vector3(), P2 = new THREE.Vector3(), PR = new THREE.Vector3(), QC = new THREE.Quaternion(), PC = new THREE.Vector3();

export class Taille {
  // c : { jeu, hud, monde, gestes, col, ctrl, cam (camera.js), camera (three.js), scene, emettre (particules.js),
  //       libre() : rien d'autre en cours (ni téléphone, ni ordinateur) }
  constructor(c) {
    this.c = c;
    this.parc = {};            // les parcelles du domaine déjà rangées par rang (à la demande) : { v, q, rangs, faits, nom }
    this.ceps = 0; this.bons = 0; this.rangs = 0; this.parcelles = 0; // ce qu'on a taillé
    this.cep = null;           // le cep devant soi, qu'on peut tailler : this.vu, ou null
    this.vu = { pi: 0, r: 0, t: null, i: 0, x: 0, z: 0 };
    this.actif = false;        // le geste : 'approche', 'taille', 'verdict', 'trait'
    this.phase = ''; this.tPhase = 0;
    this.cible = { pi: 0, r: 0, t: null, i: 0, x: 0, z: 0 }; // le cep qu'on taille
    this.cote = 1; this.dir = 1; this.sens = 1; this.coupes = 0; this.lecon = false; this.fin = false;
    this.pres = null; this.secateur = null; this.brouette = null; this.reperes = null;
    this.outil = { d: [0, 0, 0], g: [0, 0, 0] }; this.tMain = 0; this.main = new THREE.Vector3();
    this.sel = { b: 0, k: 2, clavier: false, kx: 0, ky: 0 }; // au clavier : le bois choisi (0 la vieille baguette, 1 A, 2 B, 3 « Finir le rang »), la hauteur
    this.etq = c.hud.action(TAILLE.etiquettes.tailler);       // « Tailler », sur le cep (main.js la place et la touche)
    this.etqFinir = c.hud.action(TAILLE.etiquettes.finir);    // « Finir le rang », pendant le geste
    this.etqVerdict = c.hud.etiquette('', 'bulle'); this.etqCompte = c.hud.etiquette('', 'cible');
    this.nMarc = 0; this.tClac = 0; this.vueProche = false; this.tFeu = 0; this.tFumee = 0; this.jourB = -1; this.succes = false;
    this.camP = new THREE.Vector3(); this.camQ = new THREE.Quaternion(); this.tRaccord = 0;
    this.lg = []; // (le rang qu'on taille : ses ceps dans l'ordre, { t, i, z })
    this.geste = (dt, t) => this.avancer(dt, t);
  }

  /* ---------------------------------------------------------- les rangs */
  // la parcelle pi rangée par rang : chaque rang, ses travées du sud au nord ({ b : son bloc, k : sa place dans le bloc })
  indexer(pi) {
    let P = this.parc[pi];
    if (P) return P;
    const v = this.c.monde.vignes[pi], q = v.q, rangs = Array.from({ length: q.n }, () => []);
    for (const b of v.blocs) for (let k = 0; k < b.n; k++) {
      const o = k * 8, r = Math.round((b.t[o] - q.xr) / q.ecart);
      if (r >= 0 && r < q.n) rangs[r].push({ b, k, x: b.t[o], z0: b.t[o + 1] - b.t[o + 2] / 2, len: b.t[o + 2] });
    }
    for (const r of rangs) r.sort((a, b) => a.z0 - b.z0);
    return this.parc[pi] = { v, q, rangs, faits: 0, nom: NOMS[pi] };
  }
  etat(t, i) { return (t.b.taille[t.k] >> (2 * i)) & 3; }
  poserEtat(P, t, i, e) { const m = t.b.taille[t.k]; this.c.monde.tailler(P.v, t.b, t.k, (m & ~(3 << (2 * i))) | (e << (2 * i))); }
  rangFait(rang) { for (const t of rang) if (t.b.taille[t.k] !== PLEIN) return false; return rang.length > 0; }
  // les ceps d'un rang, du sud au nord (une liste réutilisée)
  lister(rang) { const l = this.lg; l.length = 0; for (const t of rang) for (let i = 0; i < 6; i++) l.push({ t, i, z: t.z0 + (i + 0.5) / 6 * t.len }); return l; }

  /* ---------------------------------------------------------- le cep devant soi */
  // libre : à pied, dehors, rien d'autre en cours. Hors des parcelles du domaine : six comparaisons, rien d'autre.
  chercher(libre) {
    this.cep = null;
    if (!libre) return;
    const j = this.c.jeu.joueur, x = j.pos.x, z = j.pos.z, L = this.c.monde.lieux.parcelles;
    for (const pi of DOMAINE) {
      const q = L[pi];
      if (x < q.x0 - 0.6 || x > q.x1 + 0.6 || z < q.zr0 - 0.5 || z > q.zr1 + 0.5) continue;
      const P = this.indexer(pi), f = (x - q.xr) / q.ecart, r0 = Math.floor(f);
      let dm = PORTEE * PORTEE;
      for (let r = r0; r <= r0 + 1; r++) {
        if (r < 0 || r >= q.n) continue;
        const rx = q.xr + r * q.ecart, dx = rx - x;
        if (Math.abs(dx) > PORTEE) continue;
        // (un peu d'avance au rang qu'on regarde)
        const biais = Math.sin(j.h) * dx > 0 ? 0.85 : 1;
        for (const t of P.rangs[r]) {
          if (z < t.z0 - 1 || z > t.z0 + t.len + 1 || t.b.taille[t.k] === PLEIN) continue;
          for (let i = 0; i < 6; i++) {
            if (this.etat(t, i)) continue;
            const zc = t.z0 + (i + 0.5) / 6 * t.len, d = (dx * dx + (zc - z) * (zc - z)) * biais;
            if (d < dm) { dm = d; const V = this.vu; V.pi = pi; V.r = r; V.t = t; V.i = i; V.x = rx; V.z = zc; this.cep = V; }
          }
        }
      }
      return;
    }
  }

  /* ---------------------------------------------------------- le geste */
  // « Tailler » : le sécateur en main, on se place à côté du cep, la caméra se pose devant lui
  commencer() {
    const V = this.cep, j = this.c.jeu.joueur;
    if (!V || this.actif || this.c.gestes.actif) return false;
    Object.assign(this.cible, V);
    this.cote = j.pos.x >= V.x ? 1 : -1;
    this.dir = Math.cos(j.h) >= 0 ? 1 : -1; // (on remontera le rang du côté où l'on regarde)
    this.actif = true; this.fin = false; this.sel.clavier = false;
    this.equiper();
    this.c.ctrl.relacher?.();
    this.c.gestes.lancer([{ maj: this.geste }], () => this.ranger());
    this.versCep();
    return true;
  }
  // ce qu'il faut pour tailler, créé une fois : le cep de près, le sécateur, les repères
  equiper() {
    const sc = this.c.scene, j = this.c.jeu.joueur;
    if (!this.pres) { this.pres = new CepPres(sc); this.secateur = modeleSecateur(); this.reperes = [modeleRepere(0xffd166), modeleRepere(0xffd166), modeleRepere(0xffffff)]; for (const r of this.reperes) sc.add(r); }
    if (this.secateur.parent !== j.m.groupe) j.m.groupe.add(this.secateur);
    this.secateur.visible = true;
  }
  versCep() { this.phase = 'approche'; this.tPhase = 0; this.pres.cacher(); for (const r of this.reperes) r.visible = false; this.sens = this.sensDe(this.cible); }
  // de quel côté part la vieille baguette de ce cep (tiré de sa place)
  sensDe(V) { return hasard(Math.round(V.x * 131 + V.z * 977))() < 0.5 ? -1 : 1; }
  // où l'on se tient pour tailler le cep visé
  place(v) { const V = this.cible; return v.set(V.x + this.cote * RECUL, 0, V.z - this.sens * 0.58); }

  avancer(dt, t) {
    const c = this.c, j = c.jeu.joueur, ct = c.ctrl, V = this.cible;
    if (this.fin || !c.libre()) return true;
    this.tPhase += dt;
    // la main au manche (au doigt, à la souris, au stick) : on range le sécateur ; au clavier, les flèches choisissent le bois
    const manche = Math.hypot(ct.jx, ct.jy) > 0.55;
    if (this.phase === 'trait') return this.trait(dt, t, manche || ct.kx || ct.ky);
    if (manche) return true;
    if (this.phase === 'approche') {
      const p = this.place(P1), dx = p.x - j.pos.x, dz = p.z - j.pos.z, d = Math.hypot(dx, dz);
      if (d < 0.1 || this.tPhase > 3.5) { this.presenter(); return false; }
      j.update(dt, dx, dz, 1, false, c.col, t, Math.min(2.1, 0.5 + d * 2.2));
      this.mainAuRepos(j);
      return false;
    }
    // devant le cep : immobile, tourné vers lui
    j.h = versAngle(j.h, Math.atan2(V.x - j.pos.x, V.z + this.sens * 0.05 - j.pos.z), dt * 7);
    c.gestes.immobile(dt, t);
    this.pres.maj(dt);
    this.tMain -= dt;
    if (this.tMain > 0) this.mainVers(j, this.main); else this.mainAuRepos(j);
    if (this.phase === 'taille') { this.clavier(); this.montrer(dt, t); }
    else if (this.phase === 'verdict' && this.tPhase > (this.lecon ? 2.2 : 0.95)) return this.suivant();
    return false;
  }
  // le cep paraît de près ; les premiers apprennent le geste
  presenter() {
    const V = this.cible, o = V.t.k * 8, T = V.t.b.t, P = this.parc[V.pi], h = this.c.hud;
    this.phase = 'taille'; this.tPhase = 0; this.coupes = 0;
    this.poserEtat(P, V.t, V.i, EN_COURS);
    this.pres.poser(V.x, V.z, this.sens, T[o + 3], [T[o + 5], T[o + 6], T[o + 7]], this.cote, Math.round(V.x * 31 + V.z * 517));
    this.lecon = this.ceps < TAILLE.lecon.length;
    if (this.lecon) { h.dire(TAILLE.lecon[this.ceps]); h.dire([{ txt: h.tactile ? TAILLE.aide.doigt : TAILLE.aide.clavier }]); }
    this.sel.b = 0; this.sel.k = 2;
    this.compter();
    this.placerBrouette();
  }
  // le compteur discret, au-dessus du cep : les ceps taillés, ce rang
  compter() {
    const V = this.cible, P = this.parc[V.pi], rang = P.rangs[V.r], h = this.c.hud;
    let n = 0, tot = 0; for (const t of rang) for (let i = 0; i < 6; i++) { tot++; if (this.etat(t, i) === TAILLE_FAIT) n++; }
    h.bulle(this.etqCompte, TAILLE.compte(this.ceps, n, tot), 1e9);
    h.placer(this.etqCompte, V.x, 1.5, V.z - this.sens * 0.3, true);
  }
  // les repères : la leçon montre où couper ; au clavier, le bois choisi
  montrer(dt, t) {
    const R = this.reperes, pr = this.pres, cam = this.c.camera, bat = 1 + 0.18 * Math.sin(t * 6);
    const poser = (m, v, e) => { m.visible = true; m.position.copy(v); m.quaternion.copy(cam.quaternion); m.scale.setScalar(e); };
    R[0].visible = R[1].visible = R[2].visible = false;
    if (this.lecon) {
      if (!pr.vCoupee) poser(R[0], pr.coupeV(P1), 0.034 * bat);
      if (pr.bois[0].k < 0 && pr.bois[1].k < 0) poser(R[1], pr.coupe(0, 2, P1), 0.03 * bat);
    }
    const s = this.sel, voirFinir = this.bons >= BONS_TRAIT && this.phase === 'taille';
    if (s.clavier && s.b < 3) poser(R[2], s.b === 0 ? pr.coupeV(P1) : pr.coupe(s.b - 1, s.k, P1), 0.026);
    const V = this.cible;
    this.c.hud.placer(this.etqFinir, V.x, 1.46, V.z + this.sens * 0.5, voirFinir);
    if (voirFinir) this.etqFinir.el.classList.toggle('choisie', s.clavier && s.b === 3);
  }
  // au clavier : gauche et droite, le bois ; haut et bas, la hauteur de la coupe ; E coupe (agir)
  clavier() {
    const ct = this.c.ctrl, s = this.sel, kx = Math.sign(ct.kx), ky = Math.sign(ct.ky), pr = this.pres;
    if (kx && kx !== s.kx) {
      s.clavier = true;
      const libre = b => b === 0 ? !pr.vCoupee : b === 3 ? this.bons >= BONS_TRAIT : pr.bois[b - 1].k !== 0;
      for (let n = 0; n < 4; n++) { s.b = (s.b + kx + 4) % 4; if (libre(s.b)) break; }
    }
    if (ky && ky !== s.ky) { s.clavier = true; s.k = borne(s.k - ky, 0, 4); }
    s.kx = kx; s.ky = ky;
  }
  // E, pendant le geste : couper le bois choisi
  agir() {
    if (this.phase !== 'taille') return;
    const s = this.sel;
    if (!s.clavier) { s.clavier = true; return; } // (la première fois : le repère paraît)
    if (s.b === 3) this.finirRang(); else if (s.b === 0) this.couperVieille(); else this.couper(s.b - 1, s.k);
  }
  // un toucher court, pendant le geste : « Finir le rang », ou le bois le plus proche du doigt
  toucher(tp, w, h) {
    if (this.phase !== 'taille') return;
    const cam = this.c.camera, pr = this.pres, e = this.etqFinir.el;
    if (!e.hidden) { const r = e.getBoundingClientRect(); if (tp.x > r.left - 12 && tp.x < r.right + 12 && tp.y > r.top - 12 && tp.y < r.bottom + 12) { this.finirRang(); return; } }
    this.sel.clavier = false;
    const tol = Math.max(30, Math.min(w, h) * 0.045);
    let dm = tol, quoi = -1, ou = 0;
    // la distance du doigt au segment ab (écran) ; rend aussi où le long du segment (u)
    const seg = (ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1, u = borne(((tp.x - ax) * dx + (tp.y - ay) * dy) / l, 0, 1); seg.u = u; return Math.hypot(tp.x - ax - dx * u, tp.y - ay - dy * u); };
    const ecran = v => { v.project(cam); v.x = (v.x + 1) / 2 * w; v.y = (1 - v.y) / 2 * h; return v; };
    for (let b = 0; b < 2; b++) {
      const O = pr.bois[b], n = O.k < 0 ? COUPES.length : O.k + 1; // (coupé : seul le bas se touche encore)
      if (O.k === 0) continue;
      ecran(pr.coupe(b, 0, P1));
      for (let i = 1; i < n; i++) {
        ecran(pr.coupe(b, i, P2));
        const d = seg(P1.x, P1.y, P2.x, P2.y);
        if (d < dm) { dm = d; quoi = b + 1; ou = i - 1 + seg.u; }
        P1.copy(P2);
      }
    }
    if (!pr.vCoupee) {
      const p = pr.ptsV;
      // (la vieille baguette, 8 points, puis ses sarments, 7 points chacun)
      for (let i = 0; i < pr.nV - 1; i++) {
        if (i === 7 || (i > 7 && (i - 8) % 7 === 6)) continue;
        ecran(pr.monde(p[i * 3], p[i * 3 + 1], p[i * 3 + 2], P1)); ecran(pr.monde(p[i * 3 + 3], p[i * 3 + 4], p[i * 3 + 5], P2));
        const d = seg(P1.x, P1.y, P2.x, P2.y) + 6; // (à égalité, plutôt un bois du courson)
        if (d < dm) { dm = d; quoi = 0; }
      }
    }
    if (quoi === 0) this.couperVieille();
    else if (quoi > 0) {
      // l'anneau le plus proche du doigt : à ras tout en bas, au-dessus d'un œil, ou plus haut (le bois reste long)
      const i0 = Math.floor(ou), u = ou - i0, s = COUPES[i0] + (COUPES[Math.min(COUPES.length - 1, i0 + 1)] - COUPES[i0]) * u;
      let k = 0; for (let i = 1; i < COUPES.length; i++) if (Math.abs(COUPES[i] - s) < Math.abs(COUPES[k] - s)) k = i;
      this.couper(quoi - 1, k);
    }
  }
  clac(v) { son.jouer('secateur'); this.main.copy(v); this.tMain = 0.42; this.coupes++; }
  couperVieille() {
    const pr = this.pres;
    if (pr.vCoupee || this.phase !== 'taille') return;
    this.clac(pr.coupeV(P1)); pr.couperVieille();
    if (this.sel.b === 0) this.sel.b = 1;
    this.juger();
  }
  // couper le bois b (0 : A, 1 : B) à l'anneau k ; un bois déjà coupé ne se recoupe que plus bas
  couper(b, k) {
    const pr = this.pres, O = pr.bois[b];
    if (this.phase !== 'taille' || (O.k >= 0 && k >= O.k)) return;
    this.clac(pr.coupe(b, k, P1)); pr.couper(b, k);
    this.juger();
  }
  // Le cep est-il fini ? La vieille baguette enlevée et l'un des deux bois coupé court, ou les deux bois coupés. Le
  // verdict, bienveillant : bien (une baguette entière, un courson à deux yeux), courson trop court (un œil), trop long
  // (trois ou quatre), pas de courson (coupé à ras), plus de baguette (les deux bois coupés).
  juger() {
    const pr = this.pres, a = pr.bois[0].k, b = pr.bois[1].k, court = k => k >= 0 && k < 5, ca = court(a), cb = court(b);
    if (!((pr.vCoupee && (ca || cb)) || (ca && cb))) return;
    const k = ca ? a : b;
    const v = ca && cb ? 'rien' : k === 0 ? 'sans' : k === 1 ? 'court' : k === 2 ? 'bien' : 'long';
    this.conclure(v);
  }
  conclure(v) {
    const V = this.cible, P = this.parc[V.pi], h = this.c.hud;
    this.phase = 'verdict'; this.tPhase = 0;
    for (const r of this.reperes) r.visible = false;
    h.placer(this.etqFinir, 0, 0, 0, false);
    this.ceps++;
    if (v === 'bien') {
      this.bons++;
      if (!this.succes) { this.succes = true; this.signaler('taille-cep'); }
      if (this.bons === BONS_TRAIT) h.dire([TAILLE.debloque]);
    } else if (TAILLE.conseils[v]) h.dire([{ txt: TAILLE.conseils[v] }]);
    h.bulle(this.etqVerdict, TAILLE.verdicts[v], this.lecon ? 2.2 : 1.1); h.placer(this.etqVerdict, V.x, 1.24, V.z + this.sens * 0.2, true);
    son.jouer(v === 'bien' ? 'notif' : 'tap');
    this.compterApres(P, V);
    // une phrase de Marc, de temps en temps (jamais par-dessus une autre)
    if (!this.lecon && v === 'bien' && this.ceps % 7 === 3 && !h.parle) h.dire([TAILLE.marc[this.nMarc++ % TAILLE.marc.length]]);
  }
  compterApres(P, V) {
    let n = 1, tot = 0; for (const t of P.rangs[V.r]) for (let i = 0; i < 6; i++) { tot++; if (this.etat(t, i) === TAILLE_FAIT) n++; }
    this.c.hud.bulle(this.etqCompte, TAILLE.compte(this.ceps, n, tot), 1e9);
  }
  signaler(nom) { try { window.dispatchEvent(new CustomEvent('tg-succes', { detail: nom })); } catch (_) { /* (hors d'un navigateur) */ } }
  // le cep fini : il prend son allure de cep taillé dans le rang ; on passe au suivant, ou le rang est fini
  suivant() {
    const V = this.cible, P = this.parc[V.pi];
    this.poserEtat(P, V.t, V.i, TAILLE_FAIT);
    this.pres.cacher();
    this.c.hud.placer(this.etqVerdict, 0, 0, 0, false);
    if (this.finDeRang(P, V.r)) return true;
    const s = this.prochain(P, V.r, V.z);
    if (!s) return true;
    V.t = s.t; V.i = s.i; V.z = s.z;
    this.versCep();
    return false;
  }
  // le prochain cep à tailler du rang, du côté où l'on va ; sinon de l'autre (on fait demi-tour)
  prochain(P, r, z) {
    const l = this.lister(P.rangs[r]);
    for (let passe = 0; passe < 2; passe++) {
      let m = null;
      for (const e of l) if (!this.etat(e.t, e.i) && (e.z - z) * this.dir > 0.01 && (!m || Math.abs(e.z - z) < Math.abs(m.z - z))) m = e;
      if (m) return m;
      this.dir = -this.dir;
    }
    return null;
  }
  // un rang fini : la bannière, le succès ; la parcelle finie
  finDeRang(P, r) {
    if (!this.rangFait(P.rangs[r])) return false;
    const h = this.c.hud;
    P.faits++; this.rangs++;
    this.signaler('taille-rang');
    son.jouer('signe');
    if (P.faits >= P.q.n) { this.parcelles++; this.signaler('taille-parcelle'); h.banniere(TAILLE.bannieres.parcelle, TAILLE.parcelleFinie(P.nom), 6); h.dire([TAILLE.finParcelle]); }
    else h.banniere(TAILLE.bannieres.rang, TAILLE.rangFini(P.nom, P.faits, P.q.n), 4.5);
    return true;
  }

  /* ---------------------------------------------------------- finir le rang d'un trait */
  finirRang() {
    if (this.phase !== 'taille' || this.bons < BONS_TRAIT) return;
    const V = this.cible, P = this.parc[V.pi], h = this.c.hud;
    // (le cep en cours : taillé avec les autres)
    this.poserEtat(P, V.t, V.i, 0);
    this.pres.cacher(); for (const r of this.reperes) r.visible = false;
    h.placer(this.etqFinir, 0, 0, 0, false); h.placer(this.etqVerdict, 0, 0, 0, false); h.placer(this.etqCompte, 0, 0, 0, false);
    this.phase = 'trait'; this.tPhase = 0; this.tClac = 0;
    this.camP.copy(this.c.camera.position); this.camQ.copy(this.c.camera.quaternion); this.tRaccord = 1; this.c.cam.pret = false;
  }
  // on remonte le rang au pas de course ; chaque cep dépassé est taillé ; au bout, demi-tour s'il en reste ; la main au
  // manche arrête
  trait(dt, t, arret) {
    const c = this.c, j = c.jeu.joueur, V = this.cible, P = this.parc[V.pi];
    if (arret && this.tPhase > 0.4) return true;
    const l = this.lister(P.rangs[V.r]);
    let reste = null;
    for (const e of l) {
      if (this.etat(e.t, e.i) === TAILLE_FAIT) continue;
      if (Math.abs(e.z - j.pos.z) < 0.55) {
        this.poserEtat(P, e.t, e.i, TAILLE_FAIT); this.ceps++;
        if (t - this.tClac > 0.09) { this.tClac = t; son.jouer('secateur'); }
        this.main.set(V.x, 0.75, e.z); this.tMain = 0.2;
        for (let k = 0; k < 3; k++) c.emettre(V.x + (Math.random() - 0.5) * 0.3, 0.8 + Math.random() * 0.7, e.z + (Math.random() - 0.5) * 0.4, -this.cote * (0.4 + Math.random()), 0.6, (Math.random() - 0.5), 0.9, 0x9a7450, 0.5, 9.8, 0.08);
        continue;
      }
      if ((e.z - j.pos.z) * this.dir > 0 && (!reste || Math.abs(e.z - j.pos.z) < Math.abs(reste.z - j.pos.z))) reste = e;
    }
    this.tMain -= dt;
    if (this.tMain > 0) this.mainVers(j, this.main); else this.mainAuRepos(j);
    if (!reste) {
      if (this.finDeRang(P, V.r)) return true;
      this.dir = -this.dir; // (il en reste derrière soi : demi-tour)
      if (!l.some(e => this.etat(e.t, e.i) !== TAILLE_FAIT)) return true;
      j.update(dt, 0, 0, 0, false, c.col, t);
      return false;
    }
    const dx = (V.x + this.cote * RECUL - j.pos.x) * 2, dz = this.dir;
    j.update(dt, dx, dz, 1, true, c.col, t, V_TRAIT);
    return this.tPhase > 240;
  }

  /* ---------------------------------------------------------- les mains, le sécateur */
  // la main droite (le sécateur) vers un point du monde ; la gauche tient le bois, un peu plus haut
  mainVers(j, v) {
    const co = Math.cos(j.h), si = Math.sin(j.h), dx = v.x - j.pos.x, dz = v.z - j.pos.z, d = this.outil.d, g = this.outil.g;
    d[0] = dx * co - dz * si; d[1] = v.y - j.pos.y; d[2] = dx * si + dz * co;
    const l = Math.hypot(d[0] + 0.18, d[1] - 1.38, d[2]), m = 0.6; // (au bout du bras, pas plus loin)
    if (l > m) { d[0] = -0.18 + (d[0] + 0.18) * m / l; d[1] = 1.38 + (d[1] - 1.38) * m / l; d[2] *= m / l; }
    g[0] = d[0] + 0.2; g[1] = d[1] + 0.16; g[2] = d[2] - 0.02;
    j.outil = this.outil; this.tenir(d);
  }
  mainAuRepos(j) { const d = this.outil.d, g = this.outil.g; d[0] = -0.2; d[1] = 1.0; d[2] = 0.3; g[0] = 0.2; g[1] = 0.98; g[2] = 0.24; j.outil = this.outil; this.tenir(d); }
  tenir(d) { const s = this.secateur; s.position.set(d[0], d[1] + 0.01, d[2] + 0.07); s.rotation.set(-0.5, 0, 0); }

  // le geste fini (le rang fini, la main au manche, Échap) : le sécateur rangé, la caméra revient
  ranger() {
    if (!this.actif) return;
    const c = this.c, h = c.hud, V = this.cible, P = this.parc[V.pi], j = c.jeu.joueur;
    // (un cep quitté en cours de route : entamé, il est fini à la va-vite ; intact, il retrouve ses sarments)
    if (this.phase === 'taille' || this.phase === 'verdict') {
      if (this.phase === 'taille' && this.coupes) this.ceps++;
      this.poserEtat(P, V.t, V.i, this.phase === 'verdict' || this.coupes ? TAILLE_FAIT : 0);
      if (this.rangFait(P.rangs[V.r])) this.finDeRang(P, V.r);
      this.camP.copy(c.camera.position); this.camQ.copy(c.camera.quaternion); this.tRaccord = 1; c.cam.pret = false;
    }
    this.actif = false; this.phase = '';
    if (this.pres) { this.pres.cacher(); for (const r of this.reperes) r.visible = false; this.secateur.visible = false; }
    j.outil = null;
    for (const e of [this.etqFinir, this.etqVerdict, this.etqCompte]) h.placer(e, 0, 0, 0, false);
    this.etqCompte.t = 0;
  }
  // (Échap, espace : main.js) la fin du geste à la prochaine image
  quitter() { this.fin = true; }

  /* ---------------------------------------------------------- la caméra */
  // posée dans l'inter-rang, devant le cep : la tête du cep et ses bois dans le cadre, que l'écran soit en hauteur ou en
  // largeur ; rend faux quand elle ne mène pas (le rang fini d'un trait : la caméra qui suit)
  camera(dt) {
    if (!this.actif || this.phase === 'trait' || this.phase === '') return false;
    const C = this.c.cam, cam = C.c, V = this.cible, th = Math.tan(cam.fov * Math.PI / 360), tl = th * cam.aspect;
    const d = borne(Math.max(1.0 / 2 / th, 0.8 / 2 / tl), 1.3, 1.82), k = C.pret ? 1 - Math.exp(-dt * (this.phase === 'approche' ? 3.2 : 5)) : 1;
    PC.set(V.x + this.cote * d, 1.02, V.z + this.sens * 0.3); PR.set(V.x, 0.92, V.z + this.sens * 0.12);
    if (!this.vueProche) { this.vueProche = true; C.pos.copy(cam.position); cam.getWorldDirection(P1); C.regard.copy(cam.position).addScaledVector(P1, 3); }
    C.pos.lerp(PC, k); C.regard.lerp(PR, k);
    cam.position.copy(C.pos); cam.lookAt(C.regard);
    if (Math.abs(cam.fov - C.fovBase) > 0.02) { cam.fov = C.fovBase; cam.updateProjectionMatrix(); }
    C.fovPose = cam.fov; C.fovPlus = 0; C.pret = true;
    return true;
  }
  // le geste fini, la caméra qui suit reprend sans à-coup : fondue depuis celle du cep (main.js, après la caméra)
  raccord(dt) {
    if (this.tRaccord <= 0) { if (!this.actif) this.vueProche = false; return; }
    const cam = this.c.camera;
    this.tRaccord = Math.max(0, this.tRaccord - dt * 2.2);
    const u = this.tRaccord * this.tRaccord * (3 - 2 * this.tRaccord);
    PC.copy(cam.position); QC.copy(cam.quaternion);
    cam.position.lerpVectors(PC, this.camP, u); cam.quaternion.slerpQuaternions(QC, this.camQ, u);
  }

  /* ---------------------------------------------------------- la brouette à sarments */
  // dans l'inter-rang où l'on taille, quelques pas derrière soi ; déplacée quand on s'en est éloigné ; ôtée quand on
  // prend un véhicule (elle ne gêne aucun passage), le lendemain, ou de loin
  placerBrouette() {
    const V = this.cible, jeu = this.c.jeu;
    if (!this.brouette) { this.brouette = modeleBrouette(); this.c.scene.add(this.brouette.g); }
    const g = this.brouette.g, x = V.x + this.cote * 1.1, z = V.z - this.dir * 2.6;
    if (g.visible && Math.abs(g.position.x - x) < 0.1 && Math.abs(g.position.z - z) < 7) return;
    const q = this.parc[V.pi].q;
    g.position.set(x, 0.05, borne(z, q.zr0 + 0.5, q.zr1 - 0.5)); g.rotation.y = this.dir > 0 ? Math.PI : 0; g.visible = true;
    this.jourB = Math.floor(jeu.minutes / 1440);
  }
  // chaque image (main.js) : rien tant qu'il n'y a pas de brouette ; le feu danse, fume et crépite de près
  maj(dt, temps) {
    const B = this.brouette;
    if (!B || !B.g.visible) return;
    const jeu = this.c.jeu, cam = this.c.camera.position, g = B.g, d = Math.hypot(cam.x - g.position.x, cam.z - g.position.z);
    if ((jeu.auVolant && !this.actif) || Math.floor(jeu.minutes / 1440) !== this.jourB || d > 160) { g.visible = false; return; }
    if (d > 90) return;
    B.feu.scale.set(1 + 0.12 * Math.sin(temps * 9.1), 1 + 0.22 * Math.sin(temps * 13.3) + 0.12 * Math.sin(temps * 7.7), 1 + 0.12 * Math.sin(temps * 11.2));
    B.feu.position.y = -(B.feu.scale.y - 1) * 0.95;
    if ((this.tFumee -= dt) <= 0) {
      this.tFumee = 0.16;
      this.c.emettre(g.position.x + (Math.random() - 0.5) * 0.25, 1.55, g.position.z + (Math.random() - 0.5) * 0.25, 0.35 + Math.random() * 0.2, 0.9 + Math.random() * 0.4, 0.1, 3.2, Math.random() < 0.5 ? 0xd9d6cf : 0xbfbcb6, 0.55, -0.2);
    }
    if (d < 14 && (this.tFeu -= dt) <= 0) { this.tFeu = 0.35; son.feu((1 - d / 14) * 0.7); }
  }

  /* ---------------------------------------------------------- la sauvegarde (main.js : instantaneMonde, reprendreMonde) */
  // les ceps taillés, par parcelle et par rang : une lettre par travée (ses six ceps, un bit chacun) ; rien si rien
  instantane() {
    if (!this.ceps) return undefined;
    const p = {};
    for (const pi in this.parc) {
      const P = this.parc[pi], R = {};
      P.rangs.forEach((rang, r) => {
        let s = '';
        for (const t of rang) { let b = 0; for (let i = 0; i < 6; i++) if (this.etat(t, i) === TAILLE_FAIT) b |= 1 << i; s += String.fromCharCode(48 + b); }
        s = s.replace(/0+$/, '');
        if (s) R[r] = s;
      });
      if (Object.keys(R).length) p[pi] = R;
    }
    return { c: this.ceps, b: this.bons, p };
  }
  reprendre(d) {
    if (!d || typeof d !== 'object') return;
    this.ceps = d.c | 0; this.bons = d.b | 0; this.succes = this.bons > 0; this.rangs = 0; this.parcelles = 0;
    for (const pi in d.p || {}) {
      if (!DOMAINE.includes(+pi)) continue;
      const P = this.indexer(+pi), R = d.p[pi];
      for (const r in R) {
        const rang = P.rangs[r], s = String(R[r]);
        if (!rang) continue;
        for (let k = 0; k < rang.length && k < s.length; k++) {
          const b = (s.charCodeAt(k) - 48) & 63, t = rang[k];
          let m = 0; for (let i = 0; i < 6; i++) if (b >> i & 1) m |= TAILLE_FAIT << (2 * i);
          if (m) this.c.monde.tailler(P.v, t.b, t.k, m);
        }
      }
      // (tout le tampon repart d'un coup, comme les travées traitées : monde.js retraiter)
      for (const b of P.v.blocs) { const ci = b.im.instanceColor; ci.clearUpdateRanges(); ci.needsUpdate = true; }
      { const cl = P.v.loin.instanceColor; cl.clearUpdateRanges(); cl.needsUpdate = true; }
      P.faits = P.rangs.filter(rang => this.rangFait(rang)).length;
      this.rangs += P.faits; if (P.faits >= P.q.n) this.parcelles++;
    }
  }
}
