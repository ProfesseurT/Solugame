// Particules (feuilles, fumée, gravillons, mottes, eau de la fontaine), ombres de contact sous ce qui bouge, traces de
// pneus, et ce que soulève un véhicule du domaine (EffetsVehicule).
// Réserves fixes d'objets réutilisés : aucune allocation pendant le jeu. Couleurs en nombres (0xrrggbb).
import * as THREE from 'three';
import { sol as solEn } from './relief.js';
import { UNI, GRAIN, SOLEIL } from './modeles.js';

const pm = new THREE.Matrix4(), pq = new THREE.Quaternion(), pp = new THREE.Vector3(), pe = new THREE.Vector3();
const AXE_P = new THREE.Vector3(0.6, 1, 0.3).normalize(), AXE_Y = new THREE.Vector3(0, 1, 0);

// (sans particule, pas d'appel de dessin du tout)
function envoyer(im, n) {
  im.count = n; im.visible = n > 0;
  if (!n) return;
  im.instanceMatrix.clearUpdateRanges(); im.instanceColor.clearUpdateRanges();
  im.instanceMatrix.addUpdateRange(0, n * 16); im.instanceColor.addUpdateRange(0, n * 3);
  im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true;
}
/* Les fumées, la poussière, la vapeur et la buée (27/12/2026, « particles » : elles étaient en petits cubes) : tout ce qui
   monte (gravité négative). Des bouffées rondes tournées vers la caméra, au bord effiloché par le grain des matières
   (GRAIN), qui enflent, tournent et se dissolvent ; éclairées comme une boule molle (le côté du soleil plus clair, le bord
   qui s'allume à contre-jour), fondues dans la brume et au ras du sol. Un appel de dessin tant qu'il y en a. Chaque bouffée
   tient dans sa matrice d'instance : sa place (4e colonne), sa taille, son angle, sa force, son grain (1re), son sol (2e). */
const EAUX = new Set([0xd8eef6, 0xa9d3e6, 0xeaf6fb, 0xdfe9ef]); // (l'eau de la fontaine, du lavage : des gouttes douces, elles aussi)
export const FUMEE = {
  vertexShader: `varying vec2 vC, vG; varying float vA, vH; varying vec3 vT;
#include <fog_pars_vertex>
void main() {
  vec4 i = instanceMatrix[0]; vec3 c = instanceMatrix[3].xyz;
  vec4 mvPosition = viewMatrix * vec4(c, 1.0);
  float s = sin(i.y), k = cos(i.y);
  vC = position.xy; vG = vec2(vC.x * k - vC.y * s, vC.x * s + vC.y * k) * 0.13 + vec2(i.w, i.w * 1.7);
  mvPosition.xy += vC * i.x;
  // (celles qui frôlent l'objectif s'effacent, au lieu de boucher l'image)
  vA = i.z * smoothstep(0.7, 2.6, -mvPosition.z);
  vH = (c.y + vC.y * i.x * 0.8 - instanceMatrix[1].x) / (0.12 + i.x * 0.5); vT = instanceColor;
  gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`,
  fragmentShader: `varying vec2 vC, vG; varying float vA, vH; varying vec3 vT;
uniform sampler2D tG; uniform float uNuit, uDore; uniform vec3 uSol;
#include <common>
#include <fog_pars_fragment>
void main() {
  float r2 = dot(vC, vC); if (r2 > 1.0) discard;
  vec2 g = texture2D(tG, vG).ra;
  float a = smoothstep(1.0, 0.1, r2 + (g.x - 0.5) * 1.5 + (g.y - 0.5) * 0.5) * (1.0 - r2 * r2) * vA * clamp(vH, 0.0, 1.0);
  if (a < 0.004) discard;
  vec3 L = normalize((viewMatrix * vec4(uSol, 0.0)).xyz), n = vec3(vC, sqrt(1.0 - r2));
  float jour = 1.0 - uNuit, dos = max(-L.z, 0.0);
  vec3 lum = mix(vec3(0.62, 0.68, 0.78), vec3(0.07, 0.08, 0.12), uNuit)
    + mix(vec3(0.62, 0.58, 0.5), vec3(0.8, 0.52, 0.28), uDore) * jour * (0.35 + 0.65 * (dot(n, L) * 0.5 + 0.5) + dos * dos * (1.0 - a) * 0.8);
  gl_FragColor = vec4(vT * lum * (0.86 + 0.28 * g.x), a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`,
};
/* Les poussières dans le soleil : de minuscules grains en suspension autour de la caméra, qui ne se voient qu'à
   contre-jour, surtout à l'heure dorée ; rien la nuit, sous la neige, dedans, ni sur téléphone. Un appel de dessin, tout dans le
   shader (comme les flocons : meteo.js). */
function creerPoussieres(N = 420) {
  const base = new Float32Array(N * 16), coin = new Float32Array(N * 8), ix = new Uint16Array(N * 6);
  let s = 27122026; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; // (son propre tirage)
  for (let i = 0; i < N; i++) {
    const b = [rnd(), rnd(), rnd(), rnd()];
    for (let k = 0; k < 4; k++) { base.set(b, (i * 4 + k) * 4); coin.set([k % 2 ? 1 : -1, k > 1 ? 1 : -1], (i * 4 + k) * 2); }
    ix.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3], i * 6);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 12), 3)); g.setAttribute('aBase', new THREE.BufferAttribute(base, 4)); g.setAttribute('aCoin', new THREE.BufferAttribute(coin, 2)); g.setIndex(new THREE.BufferAttribute(ix, 1));
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { uTemps: UNI.uTemps, uDore: UNI.uDore, uForce: { value: 0 }, uSol: { value: SOLEIL } }, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 aBase; attribute vec2 aCoin; uniform float uTemps, uForce; uniform vec3 uSol; varying vec2 vC; varying float vA;
const float L = 13.0;
void main() {
  float a = aBase.w, t = uTemps; vec3 b = aBase.xyz * L;
  b += vec3(t * 0.16 + 0.35 * sin(t * (0.2 + 0.3 * a) + a * 40.0), 0.3 * sin(t * (0.15 + 0.25 * a) + a * 17.0) - t * 0.02, 0.35 * cos(t * (0.18 + 0.2 * a) + a * 23.0));
  vec3 p = mod(b - cameraPosition, L) - 0.5 * L; float d = length(p), k = max(dot(p / max(d, 0.01), normalize(uSol)), 0.0);
  vec4 mv = viewMatrix * vec4(p + cameraPosition, 1.0); mv.xy += aCoin * (0.005 + 0.006 * fract(a * 7.3)) * (0.7 + 0.2 * d); vC = aCoin;
  // (chaque grain scintille en tournant ; la lumière ne vient vers nous qu'autour du soleil)
  vA = uForce * pow(k, 3.0) * (0.45 + 0.55 * sin(t * (0.8 + 2.0 * a) + a * 90.0)) * (1.0 - smoothstep(L * 0.3, L * 0.5, d)) * smoothstep(0.5, 1.4, -mv.z);
  gl_Position = vA > 0.01 ? projectionMatrix * mv : vec4(2.0, 2.0, 2.0, 1.0);
}`,
    fragmentShader: `uniform float uDore; varying vec2 vC; varying float vA;
void main() { float r = dot(vC, vC); gl_FragColor = vec4(mix(vec3(1.0, 0.97, 0.9), vec3(1.0, 0.8, 0.5), uDore), vA * (1.0 - smoothstep(0.0, 1.0, r))); }`,
  }));
  m.frustumCulled = false; m.renderOrder = 31; m.name = 'poussières'; m.visible = false; m.matrixAutoUpdate = false;
  return m;
}
export class Particules {
  // rnd : le tirage au sort du jeu (main.js), partagé : mêmes tirages qu'avant pour les passants
  constructor(scene, camera, rnd, max = 220) {
    this.camera = camera; this.rnd = rnd; this.max = max; this.n = 0; this.tFontaine = 0;
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), new THREE.MeshLambertMaterial({ flatShading: true }), max);
    im.count = 0; im.frustumCulled = false; im.name = 'particules';
    im.setColorAt(0, new THREE.Color());
    scene.add(im);
    this.im = im;
    const u = THREE.UniformsUtils.clone(THREE.UniformsLib.fog); Object.assign(u, { tG: { value: GRAIN }, uNuit: UNI.uNuit, uDore: UNI.uDore, uSol: { value: SOLEIL } });
    const fu = this.fu = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ ...FUMEE, uniforms: u, fog: true, transparent: true, depthWrite: false }), max);
    fu.count = 0; fu.frustumCulled = false; fu.name = 'fumées'; fu.renderOrder = 28; fu.visible = false; fu.setColorAt(0, new THREE.Color()); scene.add(fu);
    this.grains = creerPoussieres(); scene.add(this.grains);
    this.pool = [];
    for (let i = 0; i < max; i++) this.pool.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, vie: 0, v0: 1, c: new THREE.Color(), s: 1, g: 0, r: 0, sol: 0.05, eau: false });
    this.emettre = this.emettre.bind(this); // passée telle quelle (main.js), sans fonction neuve à chaque appel
    this.flammes = new Flammes(scene); // (les flammes d'échappement du mode sport : EffetsVehicule)
  }
  // les poussières dans le soleil : force de 0 à 1 (main.js, à chaque image)
  soleil(force) { const g = this.grains; g.visible = force > 0.02; g.material.uniforms.uForce.value = force; }
  // une particule en (x, y, z), vitesse (vx, vy, vz), durée de vie, couleur, taille, gravité (négative : elle monte),
  // hauteur du sol où elle se pose ; r : son angle de départ (sinon tiré au sort ; la buée de meteo.js le donne, pour ne
  // rien changer aux tirages du jeu)
  emettre(x, y, z, vx, vy, vz, vie, couleur, taille, grav, sol = 0.05, r) {
    if (this.n >= this.max) return;
    const p = this.pool[this.n++];
    p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.vie = vie; p.v0 = vie; p.c.setHex(couleur); p.s = taille; p.g = grav; p.r = r ?? this.rnd() * 6; p.sol = sol; p.eau = grav > 0 && EAUX.has(couleur);
  }
  maj(dt) {
    const pool = this.pool, im = this.im, fu = this.fu, cam = this.camera.position;
    let n = 0, a = 0, b = 0; // (les vivantes ; les solides, les fumées)
    for (let i = 0; i < this.n; i++) {
      const p = pool[i];
      p.vie -= dt;
      if (p.vie <= 0) continue;
      p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (p.y < p.sol) { p.y = p.sol; p.vy = 0; p.vx *= 0.8; p.vz *= 0.8; }
      p.r += dt * 4;
      const cx = p.x - cam.x, cy = p.y - cam.y, cz = p.z - cam.z, f = 1 - p.vie / p.v0;
      if (p.g < 0 || p.eau) {
        const e = pm.elements, t0 = p.eau ? p.s * 0.11 : p.s * 0.17 * (1 + f * 2.4);
        e[0] = t0; e[1] = p.r * 0.12; e[2] = p.eau ? 0.8 * Math.min(1, p.vie * 5) : 0.62 * Math.min(1, f * 7) * (1 - f) * (1.4 - 0.4 * f); e[3] = (p.r * 0.37) % 1 - f * 0.05;
        e[4] = p.sol <= p.y ? p.sol : p.y - 9; e[12] = p.x; e[13] = p.y; e[14] = p.z;
        fu.setMatrixAt(b, pm); fu.setColorAt(b++, p.c);
      } else {
        const k = cx * cx + cy * cy + cz * cz < 9 ? 0.001 : p.s * Math.min(1, p.vie * 2);
        pq.setFromAxisAngle(AXE_P, p.r);
        pm.compose(pp.set(p.x, p.y, p.z), pq, pe.set(k, k, k));
        im.setMatrixAt(a, pm); im.setColorAt(a++, p.c);
      }
      if (i !== n) { pool[i] = pool[n]; pool[n] = p; } // garde les vivantes au début, sans rien créer
      n++;
    }
    // seulement les particules vivantes partent à la carte graphique (rien quand il n'y en a pas ; avant, les 220 à chaque
    // image : 17 Ko)
    this.n = n; envoyer(im, a); envoyer(fu, b);
    this.flammes.maj(dt);
  }
  // la fontaine f (x, y, z) coule : quatre filets du bassin haut vers le bassin bas, un petit jet au centre ; seulement
  // si la caméra est à moins de 80 m
  fontaine(dt, f) {
    const cam = this.camera.position, rnd = this.rnd;
    if (Math.abs(cam.x - f.x) + Math.abs(cam.z - f.z) > 80) return;
    this.tFontaine += dt;
    while (this.tFontaine > 0.016) {
      this.tFontaine -= 0.016;
      const a = Math.floor(rnd() * 4) * Math.PI / 2 + 0.4 + (rnd() - 0.5) * 0.12, v = 0.85 + rnd() * 0.15;
      this.emettre(f.x + Math.cos(a) * 0.74, f.y - 0.02, f.z + Math.sin(a) * 0.74, Math.cos(a) * v, 0.5 + rnd() * 0.2, Math.sin(a) * v, 0.7, rnd() < 0.5 ? 0xd8eef6 : 0xa9d3e6, 0.6, 9.8, 0.7);
      if (rnd() < 0.3) this.emettre(f.x + (rnd() - 0.5) * 0.1, f.y + 0.05, f.z + (rnd() - 0.5) * 0.1, (rnd() - 0.5) * 0.3, 1.6 + rnd() * 0.4, (rnd() - 0.5) * 0.3, 0.4, 0xeaf6fb, 0.36, 9.8, 2.6);
    }
  }
}

/* Les flammes d'échappement du mode sport (vehicules.js : SPORT ; EffetsVehicule, plus bas) : au lever de pied, haut dans
   les tours, l'échappement d'un moteur à essence crache des langues de feu, au rythme de ses pétarades (audio.js). Refaites
   le 02/12/2026 (« les flammes du mode sport sont petites ») : une langue d'environ un mètre (un mètre et demi sur la
   Vrille), au cœur bleu à la sortie du pot, blanche puis jaune, orange, rouge qui s'éteint au bout ; vue de derrière, de la
   caméra qui suit, un disque au cœur bleu et blanc ; autour, un halo orangé, faible (en plein jour, il ne se voit presque
   pas ; la nuit, il éclaire le pare-chocs et la route). En instances, dessinées en lumière ajoutée (ce qui brille s'ajoute
   à ce qui est derrière : elles brillent la nuit sans lampe, et de jour restent plus claires que la route) ; un appel de
   dessin tant qu'il y en a, aucun sinon. Leur matière est celle des taches de contact (couleurs par sommet avec leur alpha,
   en instances ; ni DoubleSide, ni couleur par instance, ni toneMapped à part) : pas de programme de plus à compiler.
   Chaque face est doublée à l'envers (vue des deux côtés sans DoubleSide). */
const fm4 = new THREE.Matrix4(), fq = new THREE.Quaternion(), fp = new THREE.Vector3(), fe = new THREE.Vector3(), fEu = new THREE.Euler(0, 0, 0, 'YXZ');
// (en lumière ajoutée, chaque sommet ajoute sa couleur fois son alpha ; des couleurs linéaires, saturées : à l'écran, un
// bleu électrique, un blanc chaud, un jaune vif, un orange franc, un rouge qui s'éteint)
// La langue, le long de z (de -0,1, dans le pot, à 1, le bout ; les largeurs en x et y, rapportées à la largeur de la
// flamme) : pour chaque rang, z, le demi-diamètre r du corps, la couleur du cœur (au milieu), celle de l'enveloppe (à
// 0,55 r), le halo au bord du corps (son alpha en r ; il s'éteint en HALO)
const LANGUE = [
  [-0.04, 0.1, [0.02, 0.1, 0.8, 0.9], [0.02, 0.08, 0.6, 0.5], 0],
  [0.08, 0.17, [0.03, 0.13, 0.9, 1], [0.03, 0.1, 0.7, 0.6], 0.03],
  [0.18, 0.26, [0.35, 0.4, 0.9, 1], [0.7, 0.3, 0.2, 0.6], 0.08],
  [0.3, 0.38, [1, 0.8, 0.42, 1], [1, 0.4, 0.07, 0.8], 0.13],
  [0.45, 0.44, [1, 0.57, 0.13, 1], [1, 0.26, 0.03, 0.78], 0.11],
  [0.66, 0.38, [1, 0.31, 0.05, 0.85], [0.92, 0.15, 0.02, 0.55], 0.07],
  [0.85, 0.24, [0.85, 0.13, 0.02, 0.45], [0.7, 0.07, 0.01, 0.22], 0.02],
  [1, 0.04, [0.6, 0.05, 0.01, 0], [0.5, 0.03, 0, 0], 0],
];
const HALO = 1.35, HALO_C = [1, 0.3, 0.04];
// le disque vu de derrière (en z = 0,03, face à la caméra qui suit) : de son centre au halo, rayon et couleur
const DISQUE = [[0, [0.03, 0.14, 0.85, 1]], [0.16, [0.05, 0.18, 0.9, 0.9]], [0.26, [0.9, 0.6, 0.25, 0.85]], [0.42, [1, 0.3, 0.04, 0.6]], [0.6, [1, 0.25, 0.03, 0.14]], [1.5, [1, 0.2, 0.02, 0]]];
function geoFlamme() {
  const pos = [], col = [];
  // un triangle, et le même à l'envers
  const tri = (a, b, c) => { pos.push(...a.p, ...b.p, ...c.p, ...a.p, ...c.p, ...b.p); col.push(...a.c, ...b.c, ...c.c, ...a.c, ...c.c, ...b.c); };
  const quad = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); };
  // trois plans qui se croisent sur l'axe, à 60 degrés : de côté, sous tous les angles, une langue aux bords doux
  for (let k = 0; k < 3; k++) {
    const ca = Math.cos(k * Math.PI / 3), sa = Math.sin(k * Math.PI / 3), rangs = [];
    for (const [z, r, cc, ce, h] of LANGUE) {
      const hl = h ? HALO : r * 1.2, pt = (u, c) => ({ p: [u * ca, u * sa, z], c });
      const bord = [...HALO_C, h], fin = [...HALO_C, 0];
      rangs.push([pt(-hl, fin), pt(-r, bord), pt(-0.55 * r, ce), pt(0, cc), pt(0.55 * r, ce), pt(r, bord), pt(hl, fin)]);
    }
    for (let i = 0; i + 1 < rangs.length; i++) for (let j = 0; j + 1 < 7; j++) quad(rangs[i][j], rangs[i][j + 1], rangs[i + 1][j + 1], rangs[i + 1][j]);
  }
  // le disque, en anneaux de douze
  const N = 12, anneaux = DISQUE.map(([r, c]) => { const a = []; for (let i = 0; i < N; i++) { const t = i / N * Math.PI * 2; a.push({ p: [Math.cos(t) * r, Math.sin(t) * r, 0.03], c }); } return a; });
  for (let i = 0; i < N; i++) tri(anneaux[0][0], anneaux[1][i], anneaux[1][(i + 1) % N]);
  for (let k = 1; k + 1 < anneaux.length; k++) for (let i = 0; i < N; i++) quad(anneaux[k][i], anneaux[k + 1][i], anneaux[k + 1][(i + 1) % N], anneaux[k][(i + 1) % N]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(col), 4));
  return g;
}
export class Flammes {
  constructor(scene, max = 48) {
    const m = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const im = new THREE.InstancedMesh(geoFlamme(), m, max);
    im.frustumCulled = false; im.renderOrder = 6; im.count = 0; im.name = 'flammes'; // (visible jusqu'à la première image : compilée avec le reste, qualite.js)
    scene.add(im);
    this.im = im; this.max = max; this.n = 0;
    this.pool = [];
    for (let i = 0; i < max; i++) this.pool.push({ x: 0, y: 0, z: 0, vx: 0, vz: 0, h: 0, p: 0, t: 0, vie: 0, l: 0, w: 0, r: 0 });
  }
  // une flamme sortie en (x, y, z), vers le cap h (radians, comme les véhicules : avant = (sin h, cos h)), relevée de p (rad,
  // positif vers le haut), qui suit la vitesse (vx, vz) du véhicule ; longueur l, largeur w (m), vie (s)
  emettre(x, y, z, h, vx, vz, l, w, vie, p = 0) {
    if (this.n >= this.max) return;
    const f = this.pool[this.n++];
    // (r : ses trois plans tournés d'un angle au hasard, de 0 à 60 degrés : ils se répètent au-delà)
    f.x = x; f.y = y; f.z = z; f.h = h; f.p = p; f.vx = vx; f.vz = vz; f.l = l; f.w = w; f.vie = vie; f.t = 0; f.r = Math.random() * 1.05;
  }
  maj(dt) {
    const pool = this.pool, im = this.im, R = Math.random;
    let n = 0;
    for (let i = 0; i < this.n; i++) {
      const f = pool[i];
      // (une flamme de cette image n'avance pas encore : le véhicule a déjà fait son pas, elle est au ras du pot ; avancée,
      // elle entrerait d'autant dans la carrosserie, d'un demi-mètre à 30 m/s)
      if (f.t > 0) { f.x += f.vx * dt; f.z += f.vz * dt; }
      f.t += dt;
      if (f.t >= f.vie) continue;
      // elle jaillit (un cinquième de sa vie), puis se rétracte en s'élargissant un peu ; elle tremble d'une image à l'autre
      const u = f.t / f.vie, monte = Math.min(1, u / 0.2), d = u > 0.2 ? (u - 0.2) / 0.8 : 0;
      const kl = (0.5 + 0.5 * monte) * (1 - 0.7 * d * d) * (0.88 + 0.24 * R());
      const kw = (0.65 + 0.35 * monte) * (1 + 0.2 * d - 0.75 * d * d * d) * (0.94 + 0.12 * R());
      fq.setFromEuler(fEu.set(-f.p, f.h, f.r + u * 1.5));
      fm4.compose(fp.set(f.x, f.y, f.z), fq, fe.set(f.w * kw, f.w * kw, f.l * kl));
      im.setMatrixAt(n, fm4);
      if (i !== n) { pool[i] = pool[n]; pool[n] = f; }
      n++;
    }
    if (n) { im.instanceMatrix.clearUpdateRanges(); im.instanceMatrix.addUpdateRange(0, n * 16); im.instanceMatrix.needsUpdate = true; }
    this.n = n; im.count = n; im.visible = n > 0;
  }
}

/* Ombres de contact sous les personnages et les véhicules : taches douces, toujours là (ancrage au sol), plus marquées
   quand la carte d'ombre est coupée ou loin (opacité réglée par le palier de qualité). Refaites à chaque image :
   debut(), poser() pour chacune, fin(). */
const tm4 = new THREE.Matrix4(), tq = new THREE.Quaternion(), tp = new THREE.Vector3(), te = new THREE.Vector3();
export class Taches {
  constructor(scene, max = 40) {
    const g = new THREE.CircleGeometry(1, 14).rotateX(-Math.PI / 2), nv = g.attributes.position.count, c = new Float32Array(nv * 4);
    for (let i = 0; i < nv; i++) { const r = Math.hypot(g.attributes.position.getX(i), g.attributes.position.getZ(i)); c[i * 4 + 3] = r < 0.01 ? 1 : 0; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 4));
    this.mat = new THREE.MeshBasicMaterial({ color: '#1e1830', vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    const im = new THREE.InstancedMesh(g, this.mat, max);
    im.frustumCulled = false; im.renderOrder = 2; im.count = 0; im.name = 'taches';
    scene.add(im);
    this.im = im; this.max = max; this.n = 0;
  }
  debut() { this.n = 0; }
  // une tache en (x, z), demi-axes (rx, rz), tournée de rot ; à la hauteur y du sol (penchée comme q, un véhicule)
  poser(x, z, rx, rz, rot, y = 0, q = null) {
    if (this.n >= this.max) return;
    tm4.compose(tp.set(x, y + 0.075, z), q || tq.setFromAxisAngle(AXE_Y, rot), te.set(rx, 1, rz));
    this.im.setMatrixAt(this.n++, tm4);
  }
  fin() {
    const im = this.im; im.count = this.n; im.visible = this.n > 0;
    if (this.n) { im.instanceMatrix.clearUpdateRanges(); im.instanceMatrix.addUpdateRange(0, this.n * 16); im.instanceMatrix.needsUpdate = true; }
  }
}

/* Traces de pneus laissées en dérapant sur l'asphalte et les pavés : bandes sombres posées au sol, en instances, dans une
   réserve tournante (les plus anciennes sont reprises). Seule la bande ajoutée est envoyée à la carte graphique. */
const qm = new THREE.Matrix4(), qq = new THREE.Quaternion(), qp = new THREE.Vector3(), qe = new THREE.Vector3();
export class Traces {
  constructor(scene, max = 360) {
    const g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    const m = new THREE.MeshBasicMaterial({ color: '#1b1816', transparent: true, opacity: 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const im = new THREE.InstancedMesh(g, m, max);
    im.frustumCulled = false; im.renderOrder = 1; im.count = 0; im.name = 'traces'; im.visible = false; // (montrées à la première trace)
    scene.add(im);
    this.im = im; this.max = max; this.n = 0; this.der = [null, null]; // dernier point de chaque roue
  }
  // la roue k passe en (x, z), le sol à y : une bande depuis son dernier point (largeur l), penchée comme la pente
  marquer(k, x, z, l, y = 0) {
    const d = this.der[k];
    if (!d) { this.der[k] = { x, z, y }; return; }
    const dx = x - d.x, dz = z - d.z, L = Math.hypot(dx, dz);
    if (L < 0.3) return;
    if (L < 3) {
      const i = this.n++ % this.max;
      qm.compose(qp.set((x + d.x) / 2, (y + d.y) / 2 + 0.07, (z + d.z) / 2), qq.setFromEuler(qeu.set(-Math.atan2(y - d.y, L), Math.atan2(dx, dz), 0, 'YXZ')), qe.set(l, 1, L + 0.05));
      this.im.setMatrixAt(i, qm);
      this.im.instanceMatrix.addUpdateRange(i * 16, 16);
      this.im.instanceMatrix.needsUpdate = true;
      this.im.count = Math.min(this.n, this.max); this.im.visible = true;
    }
    d.x = x; d.z = z; d.y = y;
  }
  lever() { this.der[0] = this.der[1] = null; }
}
const qeu = new THREE.Euler();

/* ---------------------------------------------------------------- ce qui vole d'une boîte aux lettres, d'une poubelle
   Une boîte aux lettres ou une poubelle renversée en véhicule (mobilier.js ; Teddy, 09/12/2026 : « les boites aux lettres
   ne se detruisent pas : il faut et poubelles aussi avec un effet de lettre ou detritus qui volent ») : des lettres, des
   enveloppes de kraft, une ou deux publicités, des papiers, des papiers froissés, des canettes, une bouteille, un sac, un sac
   noir noué, des épluchures. Le papier freine fort dans l'air et plane, une fois l'élan du choc passé : une feuille se
   balance d'un côté à l'autre en penchant dans le sens où elle glisse (elle descend plus vite au milieu du balancement),
   ou tourne sur elle-même en glissant (en hélice) ; le reste retombe, rebondit, une canette roule. Par terre, ils restent un
   moment puis rétrécissent ; ceux qui restent (reste : ce que les services techniques ramassent) attendent qu'on les retire.
   Rien ne traverse un mur (les boîtes de collision). En instances : trois formes (une plaque, un cylindre, une boule), un
   appel de dessin chacune tant qu'il y en a (aucun sinon, ni loin de la caméra) ; la matière des particules (le même
   programme, rien à compiler) ; seuls les morceaux qui bougent partent à la carte graphique, rien quand tout est posé. */
// f : la forme (0 une plaque, dans le plan x z ; 1 un cylindre, le long de y ; 2 une boule) ; t : sa taille (x, y, z : la
// plaque entière, le rayon et la hauteur du cylindre, les rayons de la boule) ; c : ses couleurs ; p : sa prise à l'air (1 :
// une feuille de papier, qui plane ; 0 : rien) ; r : ce qu'il rebondit ; roule : par terre, il roule (couché sur le flanc).
// (Un peu plus grands que nature, le papier surtout : de la caméra du jeu, à 8 m, une vraie lettre ne fait que quelques
// points)
export const DEBRIS = {
  lettre: { f: 0, t: [0.29, 0.005, 0.15], c: [0xf6f4ee, 0xffffff, 0xedf0f5], p: 1 },
  kraft: { f: 0, t: [0.31, 0.006, 0.21], c: [0xc99a5b, 0xb98a4e, 0xd3ab72], p: 1 },
  pub: { f: 0, t: [0.27, 0.004, 0.38], c: [0xe5463b, 0xf2c230, 0x3d8bd6, 0x6dbb45, 0xe06aa8], p: 1 },
  papier: { f: 0, t: [0.23, 0.005, 0.18], c: [0xf2efe6, 0xe6e1d3, 0xdcd6c6], p: 0.9 },
  sac: { f: 0, t: [0.36, 0.007, 0.29], c: [0xe9eef1, 0xd3dde4], p: 0.8 },
  epluchure: { f: 0, t: [0.1, 0.014, 0.045], c: [0xdc8a2e, 0xd9c548, 0x9b7a3e], p: 0.3 },
  canette: { f: 1, t: [0.04, 0.14, 0.04], c: [0xc8202a, 0xc2c6cc, 0x2f8f4a, 0x2a5db0], p: 0, r: 0.35, roule: true },
  bouteille: { f: 1, t: [0.05, 0.29, 0.05], c: [0xa9d6e8, 0xc9e7ef], p: 0.05, r: 0.45, roule: true },
  froisse: { f: 2, t: [0.065, 0.06, 0.07], c: [0xeeebe3, 0xd9d3c4], p: 0.35, r: 0.3 },
  noir: { f: 2, t: [0.21, 0.18, 0.19], c: [0x34363c], p: 0, r: 0.12 },
  trognon: { f: 2, t: [0.035, 0.05, 0.035], c: [0xd8c08a], p: 0, r: 0.2 },
};
const dm4 = new THREE.Matrix4(), dqa = new THREE.Quaternion(), dqb = new THREE.Quaternion(), dp = new THREE.Vector3(), de = new THREE.Vector3();
const AXE_X = new THREE.Vector3(1, 0, 0), DSONDE = new THREE.Vector3(), DEUXPI = Math.PI * 2;
const ramener = a => a - DEUXPI * Math.round(a / DEUXPI); // (un angle entre -pi et pi)
export class Debris {
  // col : les collisions (rien ne traverse un mur) ; max : combien à la fois
  constructor(scene, camera, col, max = 256) {
    this.camera = camera; this.col = col; this.max = max;
    const mat = new THREE.MeshLambertMaterial({ flatShading: true }); // (les mêmes réglages que les particules : le même programme)
    const geos = [new THREE.BoxGeometry(1, 1, 1), new THREE.CylinderGeometry(1, 1, 1, 8), new THREE.IcosahedronGeometry(1, 0)];
    this.ims = geos.map(g => {
      const im = new THREE.InstancedMesh(g, mat, max);
      im.count = 0; im.frustumCulled = false; im.name = 'débris'; im.setColorAt(0, new THREE.Color()); im.visible = false;
      scene.add(im); return im;
    });
    this.listes = [[], [], []];
    this.libres = [];
    for (let i = 0; i < max; i++) this.libres.push({ s: null, nom: '', f: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, pit: 0, pr: 0, spin: 0, wp: 0, ws: 0, wy: 0, ph: 0, A: 0, w: 0, tilt: 0, ua: 0, helice: false, mode: 0, t: 0, vie: 0, fin: 0, k: 1, c: new THREE.Color(), it: null, reste: false, gx: 1e9, gz: 1e9, gy: 0, lev: 0, rebonds: 0, sale: 0, tombe: 0 });
    this.bruit = null; // (nom, x, z, k) : un bruit (mobilier.js : une canette qui tombe et roule)
    this.stats = { lances: 0, retires: 0, poses: 0 };
  }
  get n() { return this.listes[0].length + this.listes[1].length + this.listes[2].length; }
  // un morceau (nom : DEBRIS) en (x, y, z), lancé à (vx, vy, vz) ; sa couleur (sinon, l'une des siennes) ; à qui il est
  // (it : ce qui l'a laissé tomber, mobilier.js) ; reste : il attend qu'on le ramasse (retirer)
  lancer(nom, x, y, z, vx, vy, vz, couleur = null, it = null, reste = false) {
    const S = DEBRIS[nom], p = S && this.libres.pop();
    if (!p) return null;
    const R = Math.random;
    p.s = S; p.nom = nom; p.f = S.f; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz;
    p.t = 0; p.mode = 0; p.fin = 0; p.k = 1; p.it = it; p.reste = reste; p.rebonds = 0; p.tombe = 0;
    p.vie = reste ? Infinity : 22 + R() * 20;
    p.c.setHex(couleur ?? S.c[Math.floor(R() * S.c.length)]);
    // le balancement d'une feuille (dans le plan vertical de ua, de A mètres, w rad/s, penchée jusqu'à tilt) ; ou l'hélice
    p.helice = S.p > 0.5 && R() < 0.35; p.ph = R() * DEUXPI; p.A = 0.18 + R() * 0.32; p.w = 2.6 + R() * 2.2; p.tilt = 0.4 + R() * 0.5;
    p.ua = R() * DEUXPI; p.wy = (R() - 0.5) * 0.5;
    p.yaw = S.p > 0.5 ? p.ua : R() * DEUXPI; p.pit = R() * DEUXPI; p.pr = p.pit; p.spin = R() * DEUXPI;
    p.wp = (R() < 0.5 ? -1 : 1) * (6 + R() * 10); p.ws = (R() - 0.5) * 10;
    p.gx = 1e9; p.lev = 0.012 + R() * 0.01; p.sale = 2;
    this.listes[p.f].push(p); this.stats.lances++;
    return p;
  }
  // posé par terre, tel quel (une partie reprise : mobilier.js, reprendre)
  poser(nom, x, z, yaw, spin, couleur, it) {
    const p = this.lancer(nom, x, 0, z, 0, 0, 0, couleur, it, true);
    if (!p) return null;
    p.yaw = yaw; p.spin = spin; p.gx = x; p.gz = z; p.gy = solEn(x, z); this.coucher(p); p.mode = 2; p.vx = p.vz = 0;
    return p;
  }
  // couché par terre (la plaque à plat, le cylindre sur le flanc ; la boule comme elle est) : sa hauteur ; son assiette
  // quand il s'y pose
  coucher(p, assiette = true) {
    const S = p.s;
    if (S.f === 0) { if (assiette) { p.pit = (Math.random() - 0.5) * 0.06; p.pr = p.pit; } p.y = p.gy + S.t[1] / 2 + p.lev; }
    else if (S.f === 1) { if (assiette) { p.pit = Math.PI / 2; p.pr = p.pit; } p.y = p.gy + S.t[0]; }
    else p.y = p.gy + S.t[1] * 0.8;
  }
  // les morceaux gardés de it, par terre (mobilier.js : l'équipe les ramasse) ; dans out
  restes(it, out) {
    for (const L of this.listes) for (const p of L) if (p.it === it && p.reste && p.fin <= 0 && p.mode === 2) out.push(p);
    return out;
  }
  // ramassé : il disparaît (il rétrécit)
  retirer(p) { if (p.fin <= 0) p.fin = 0.3; p.reste = false; p.vie = 0; this.stats.retires++; }
  // tout ce qui reste de it (remis sans équipe ; une partie qu'on quitte)
  vider(it) { for (const L of this.listes) for (const p of L) if (p.it === it) { p.it = null; if (p.fin <= 0) p.fin = 0.3; p.reste = false; } }
  // ce qu'on garde de it (la sauvegarde) : [nom, x, z, cap, tour, couleur] de chaque morceau gardé
  garder(it) {
    const out = [], r3 = v => Math.round(v * 1000) / 1000;
    for (const L of this.listes) for (const p of L) if (p.it === it && p.reste && p.fin <= 0) out.push([p.nom, r3(p.x), r3(p.z), r3(p.yaw), r3(p.spin), p.c.getHex()]);
    return out;
  }
  // combien en l'air, par terre, gardés (essais)
  compter() {
    let air = 0, sol = 0, gardes = 0, papierAir = 0;
    for (const L of this.listes) for (const p of L) { if (p.fin > 0) continue; if (p.mode === 0) { air++; if (p.s.p > 0.5) papierAir++; } else sol++; if (p.reste) gardes++; }
    return { air, sol, gardes, papierAir, n: this.n };
  }
  // Un pas : rend faux s'il a fini de disparaître
  avancer(p, dt) {
    const S = p.s;
    if (p.fin > 0) { p.fin -= dt; p.k = Math.max(0, p.fin / 0.6); p.sale = p.sale || 1; return p.fin > 0; }
    if (p.mode === 2) { if (p.vie !== Infinity && (p.vie -= dt) <= 0) p.fin = 0.6; return true; }
    p.t += dt; p.sale = p.sale || 1;
    let x = p.x, z = p.z;
    if (p.mode === 0) {
      // en l'air : une traînée (linéaire), presque nulle pendant l'élan du choc (il monte), forte ensuite pour le papier (il
      // plane à 1 m/s)
      const P = S.p, u = Math.min(1, p.t / 0.7), kd = 0.15 + P * 9.5 * u * u, e = Math.exp(-kd * dt), vt = 9.81 / kd;
      p.vx *= e; p.vz *= e; p.vy = (p.vy + vt) * e - vt;
      let sx = 0, sz = 0, sy = 0;
      if (P > 0.5) {
        // le vol plané, une fois l'élan passé (b de 0 à 1) : son plan tourne doucement, il s'y balance ou s'y vrille
        const b = Math.min(1, Math.max(0, (p.t - 0.25) / 0.7));
        p.ph += p.w * dt; p.ua += p.wy * dt;
        const ux = Math.sin(p.ua), uz = Math.cos(p.ua);
        p.yaw = p.ua;
        p.pit += p.wp * dt * (p.helice ? 1 : 1 - b); p.spin += p.ws * dt * (1 - b);
        if (p.helice) { p.wp += (Math.sign(p.wp) * 9 - p.wp) * Math.min(1, dt * 2); sx = ux * 0.5 * b; sz = uz * 0.5 * b; p.pr = p.pit; }
        else {
          const sw = p.A * p.w * Math.cos(p.ph) * b; sx = ux * sw; sz = uz * sw; sy = -0.35 * b * Math.cos(2 * p.ph);
          p.pit = ramener(p.pit); p.pr = p.pit * (1 - b) + p.tilt * Math.sin(p.ph) * b; // (il penche du côté où il glisse)
        }
      } else { p.pit += p.wp * dt; p.spin += p.ws * dt; p.pr = p.pit; }
      x += (p.vx + sx) * dt; z += (p.vz + sz) * dt; p.y += (p.vy + sy) * dt;
      if (Math.abs(x - p.gx) + Math.abs(z - p.gz) > 0.4) { p.gx = x; p.gz = z; p.gy = solEn(x, z); }
      // un mur, une façade, une voiture garée : il s'y arrête
      if (p.y < p.gy + 3) { DSONDE.set(x, 0, z); if (this.col.resoudre(DSONDE, 0.06)) { x = DSONDE.x; z = DSONDE.z; p.vx *= -0.15; p.vz *= -0.15; p.wy = -p.wy; } }
      const bas = S.f === 0 ? S.t[0] * 0.25 : S.f === 1 ? Math.max(S.t[0], S.t[1] * 0.35) : S.t[1] * 0.8;
      if (p.y <= p.gy + bas && p.vy + sy < 0) {
        if (S.r && p.vy < -1.6 && p.rebonds < 2) {
          // il rebondit (une canette : elle tinte)
          p.y = p.gy + bas; p.vy = -p.vy * S.r; p.vx *= 0.6; p.vz *= 0.6; p.wp *= 0.5; p.rebonds++;
          if (!p.tombe) { p.tombe = 1; this.bruit?.(p.nom, x, z, Math.min(1, 0.3 + Math.abs(p.vy) * 0.2)); }
        } else {
          // posé : une plaque glisse un peu à plat ; un cylindre se couche en travers de sa course et roule ; une boule roule
          p.mode = 1; p.vy = 0;
          const v = Math.hypot(p.vx, p.vz);
          if (S.f === 0) { p.vx *= 0.3; p.vz *= 0.3; }
          else if (S.f === 1) { if (v > 0.01) p.yaw = Math.atan2(p.vx, p.vz) + Math.PI / 2; p.spin = 0; p.vx *= 0.75; p.vz *= 0.75; }
          else { p.vx *= 0.45; p.vz *= 0.45; }
          this.coucher(p);
          if (!p.tombe) { p.tombe = 1; if (S.f === 1) this.bruit?.(p.nom, x, z, 0.35); }
        }
      }
    } else {
      // par terre : il glisse, roule, s'arrête
      const v = Math.hypot(p.vx, p.vz), dec = S.roule ? 0.8 : S.f === 2 ? 2.5 : 4.5;
      if (v < 0.03) { p.mode = 2; p.vx = p.vz = 0; this.stats.poses++; }
      else {
        const k = Math.max(0, v - dec * dt) / v; p.vx *= k; p.vz *= k;
        x += p.vx * dt; z += p.vz * dt;
        if (S.f === 1) p.spin += (p.vz * Math.sin(p.yaw) - p.vx * Math.cos(p.yaw)) * dt / S.t[0]; // (il roule sur son flanc)
        else if (S.f === 2) p.pit += v * dt / S.t[1];
        else { p.pit *= Math.exp(-10 * dt); p.pr = p.pit; }
        if (S.f !== 0) p.pr = p.pit;
        DSONDE.set(x, 0, z); if (this.col.resoudre(DSONDE, 0.06)) { x = DSONDE.x; z = DSONDE.z; p.vx = p.vz = 0; }
        if (Math.abs(x - p.gx) + Math.abs(z - p.gz) > 0.4) { p.gx = x; p.gz = z; p.gy = solEn(x, z); }
        this.coucher(p, false);
      }
    }
    p.x = x; p.z = z;
    return true;
  }
  maj(dt) {
    const cam = this.camera.position;
    for (let f = 0; f < 3; f++) {
      const L = this.listes[f], im = this.ims[f];
      if (!L.length) { if (im.visible) { im.visible = false; im.count = 0; } continue; }
      let n = 0, d0 = 1e9, d1 = -1, dmin = 1e9;
      for (let i = 0; i < L.length; i++) {
        const p = L[i];
        if (!this.avancer(p, dt)) { p.it = null; p.s = null; this.libres.push(p); continue; }
        if (i !== n) { L[n] = p; p.sale = 2; }
        const cx = p.x - cam.x, cy = p.y - cam.y, cz = p.z - cam.z, d2 = cx * cx + cy * cy + cz * cz;
        if (d2 < dmin) dmin = d2;
        if (p.sale) {
          const S = p.s, k = d2 < 0.16 ? 0.001 : p.k;
          dqa.setFromAxisAngle(AXE_Y, p.yaw); dqb.setFromAxisAngle(AXE_X, p.pr); dqa.multiply(dqb); dqb.setFromAxisAngle(AXE_Y, p.spin); dqa.multiply(dqb);
          dm4.compose(dp.set(p.x, p.y, p.z), dqa, de.set(S.t[0] * k, S.t[1] * k, S.t[2] * k));
          im.setMatrixAt(n, dm4);
          if (p.sale === 2) im.setColorAt(n, p.c);
          if (n < d0) d0 = n; if (n > d1) d1 = n;
          p.sale = 0;
        }
        n++;
      }
      L.length = n;
      // (seuls les morceaux qui ont bougé partent à la carte graphique)
      if (d1 >= 0) {
        im.instanceMatrix.clearUpdateRanges(); im.instanceColor.clearUpdateRanges();
        im.instanceMatrix.addUpdateRange(d0 * 16, (d1 - d0 + 1) * 16); im.instanceColor.addUpdateRange(d0 * 3, (d1 - d0 + 1) * 3);
        im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true;
      }
      im.count = n; im.visible = n > 0 && dmin < 160 * 160; // (loin, plus rien de dessiné)
    }
  }
}

/* ---------------------------------------------------------------- ce que soulève un véhicule du domaine
   Fumée d'échappement (au démarrage, en roulant : le tube du tracteur, le long de sa cabine, le pot bas à l'arrière du van),
   traces de pneus sur l'asphalte et les pavés et fumée des pneus (ou poussière ailleurs) en dérapage, feuilles dans les
   vignes, gravillons sur le gravier et mottes de terre derrière les roues arrière. */
const FEUILLES = { cabernet: [0xc2562e, 0xb0402c, 0xd0702f], chenin: [0xe2b23a, 0xd9a832, 0xeac24a] };
const GRAVIERS = [0xcfc1a0, 0xb9ab88, 0xe0d4b4], MOTTES = [0x6b4a30, 0x5a3e28, 0x7a5c3f];
const POUSSIERE = { gravier: 0xcfc1a0, herbe: 0x9a8f6a, vigne: 0x7a5c3f };
const ECH = { x: 0, y: 0, z: 0 };
// un diesel en mode sport : la taille de ses bouffées noires (EffetsVehicule.sport)
const SPORT_DIESEL = { tracteur: 0.62, enjambeur: 0.62, car: 0.75, camion: 0.7 };
// (sa fumée : un gris de suie, pas du noir d'encre)
const NOIRS = [0x45434a, 0x56535c];
// la poupe d'un modèle (le bout arrière de son emprise, engins.js), cherchée une fois
const POUPES = new WeakMap();
function arriere(m) {
  let z = POUPES.get(m);
  if (z === undefined) { const E = m.dims && m.dims.emprise; z = E && E.length ? Infinity : -2; if (E) for (const e of E) z = Math.min(z, e[2]); POUPES.set(m, z); }
  return z;
}

export class EffetsVehicule {
  // particules : Particules ; traces : Traces ; col : Collisions (les parcelles de vigne) ; rnd : le tirage au sort du jeu
  constructor(particules, traces, col, rnd) {
    this.emettre = particules.emettre; this.traces = traces; this.col = col; this.rnd = rnd;
    // le mode sport (vehicules.js : SPORT) : les flammes, au rythme des pétarades (tr.pet) ; tFlamme : combien de temps
    // encore le feu lèche le pot (tJet : son prochain jet) ; nCl, iCl, tCl : les claquements de la dernière pétarade, combien,
    // lequel vient, dans combien de temps ; bouffee : le premier est une bouffée ; petVu, petDe : la dernière pétarade vue, de
    // quel véhicule ; tNoir : la prochaine bouffée noire d'un diesel
    this.flammes = particules.flammes; this.tFlamme = 0; this.tJet = 0; this.petVu = 0; this.petDe = null; this.tNoir = 0;
    this.nCl = 0; this.iCl = 0; this.tCl = 0; this.bouffee = false;
  }
  choisir(a) { return a[Math.floor(this.rnd() * a.length)]; }
  // point de sortie des gaz du véhicule v (cap : sin sx, cos sz)
  echappement(v, sx, sz) {
    const p = v.p.pos, E = v.m.echappement;
    // (un modèle qui dit où sort son échappement : le tracteur, le long du montant de sa cabine ; l'enjambeur, en haut derrière la sienne)
    if (E) { ECH.x = p.x + sx * E[2] + sz * E[0]; ECH.y = p.y + E[1]; ECH.z = p.z + sz * E[2] - sx * E[0]; }
    else if (v.genre !== 'tracteur') { const a = v.genre === 'van' ? 2.3 : 2.0; ECH.x = p.x - sx * a + sz * 0.45; ECH.y = p.y + 0.3; ECH.z = p.z - sz * a - sx * 0.45; }
    else { ECH.x = p.x + sx * 1.45 + sz * 0.3; ECH.y = p.y + 2.55; ECH.z = p.z + sz * 1.45 - sx * 0.3; }
    return ECH;
  }
  // le moteur démarre : une bouffée de fumée
  demarrer(v) {
    if (v.m.elec) return; // (une électrique : aucune fumée, jamais ; engins.js)
    const r = this.rnd, e = this.echappement(v, Math.sin(v.p.h), Math.cos(v.p.h));
    for (let i = 0; i < 8; i++) this.emettre(e.x, e.y, e.z, (r() - 0.5) * 0.6, 1.2 + r(), (r() - 0.5) * 0.6, 0.9, 0x7d7a85, 1, -0.4);
  }
  // en roulant (v : le véhicule conduit, { genre, p })
  maj(dt, v) {
    const tr = v.p, r = this.rnd, van = v.genre === 'van' || v.genre === 'voiture'; // (le van, une voiture : le pot en bas, derrière)
    this.derapage(dt, v);
    if (tr.ms > 0 || this.tFlamme > 0 || this.iCl < this.nCl || tr.pet !== this.petVu) this.sport(dt, v);
    const sx = Math.sin(tr.h), sz = Math.cos(tr.h);
    // (une cheminée, le tracteur, l'enjambeur : une fumée claire, en décembre presque de la vapeur, et menue, qui reste en
    // arrière ; lissage du 09/12/2026 : grise, de 12 à 30 cm, elle suivait le tracteur à 80 % de sa vitesse et volait
    // au-dessus de lui en gros cubes sombres)
    if (!v.m.elec && r() < dt * (3 + Math.abs(tr.v) * 0.4)) {
      const e = this.echappement(v, sx, sz), k = van ? -0.3 : 0.3;
      this.emettre(e.x, e.y, e.z, sx * tr.v * k + (r() - 0.5) * 0.4, (van ? 0.3 : 1) + r() * 0.6, sz * tr.v * k + (r() - 0.5) * 0.4, 0.7, van ? 0x8a8790 : 0xd2d1d6, 0.5, -0.3);
    }
    if (tr.vignes && Math.abs(tr.v) > 0.8 && r() < dt * 30) {
      let c = null;
      for (const q of this.col.parcelles) if (tr.pos.x > q.x0 - 2 && tr.pos.x < q.x1 + 2 && tr.pos.z > q.z0 - 2 && tr.pos.z < q.z1 + 2) { c = q; break; }
      const teinte = this.choisir(c && c.cep === 'cabernet' ? FEUILLES.cabernet : FEUILLES.chenin);
      this.emettre(tr.pos.x + (r() - 0.5) * 2, tr.pos.y + 1.2 + r(), tr.pos.z + (r() - 0.5) * 2, (r() - 0.5) * 3, 2 + r() * 2, (r() - 0.5) * 3, 2.2, teinte, 0.9, 5);
    }
    const av = Math.abs(tr.v);
    if ((tr.sol === 'gravier' || tr.sol === 'vigne') && av > 1.5 && r() < dt * av * 1.2) {
      // (derrière les roues arrière : celles du tracteur, 1,86 m, finissent plus loin)
      const xr = tr.d.xAr ?? 0.98, cote = r() < 0.5 ? xr : -xr, ar = v.genre === 'tracteur' ? 1.75 : 1.3, bx = tr.pos.x - sx * ar + sz * cote, bz = tr.pos.z - sz * ar - sx * cote;
      const gr = tr.sol === 'gravier', k = gr ? 0.25 : 0.35;
      this.emettre(bx, tr.pos.y + 0.3, bz, -sx * tr.v * k + (r() - 0.5), 1.2 + r() * 1.6, -sz * tr.v * k + (r() - 0.5), 0.9, this.choisir(gr ? GRAVIERS : MOTTES), gr ? 0.4 : 0.7, 9, tr.pos.y + 0.05);
    }
  }
  // Le mode sport (vehicules.js : SPORT ; tirages par Math.random : le tirage du jeu, partagé avec les passants, n'en voit
  // rien). Un moteur à essence : à chaque pétarade (tr.pet change, audio.js la fait claquer), ses claquements (petN), aux
  // mêmes instants que ceux d'audio.js (petarades : le premier à 0,02 s, puis tous les 0,07 s, à 0,035 s près) ; au lever de
  // pied (deux à quatre claquements), le premier est une bouffée de feu : une longue langue et trois courtes et larges qui
  // partent de travers ; les suivants, des jets de plus en plus courts ; entre eux, le feu lèche encore le pot (tFlamme).
  // (Pas de suie : les particules sont des cubes, de près ils se voyaient.) Le crépitement d'après (un claquement de loin en loin), un jet seul. La Vrille crache par ses
  // deux sorties. Un diesel (le tracteur, l'enjambeur, le car, un camion) : à pleine charge, il crache des bouffées de fumée
  // noire.
  sport(dt, v) {
    const tr = v.p, h = tr.h, sx = Math.sin(h), sz = Math.cos(h), R = Math.random;
    if (this.petDe !== tr) { this.petDe = tr; this.petVu = tr.pet; this.tFlamme = 0; this.nCl = this.iCl = 0; }
    else if (tr.pet !== this.petVu) {
      this.petVu = tr.pet; this.nCl = tr.petN || 1; this.iCl = 0; this.tCl = 0.02 + R() * 0.035; this.bouffee = this.nCl > 1;
      this.tFlamme = Math.max(this.tFlamme, 0.07 + 0.075 * this.nCl); this.tJet = 0.06;
    }
    // ce qui sort cette image : 2, la bouffée ; 1, un claquement (de force f) ; 3, le feu qui lèche le pot entre deux
    let cl = 0, f = 1;
    if (this.iCl < this.nCl && (this.tCl -= dt) <= 0) {
      cl = this.iCl === 0 && this.bouffee ? 2 : 1; f = 1 - 0.12 * this.iCl;
      this.iCl++; this.tCl = 0.07 + R() * 0.035; this.tJet = 0.035;
    } else if (this.tFlamme > 0 && (this.tJet -= dt) <= 0) { cl = 3; this.tJet = 0.03 + R() * 0.04; } // (par jets : le feu claque, il ne coule pas)
    if (this.tFlamme > 0) this.tFlamme -= dt;
    if (cl) {
      // les sorties, au ras de la poupe (le bout de l'emprise du modèle : dedans, la carrosserie cacherait le plus gros
      // du feu) : la Vrille en a deux, de part et d'autre du milieu ; les autres, un pot, du côté de leur fumée
      const zR = arriere(v.m) - 0.03, vx = sx * tr.v + sz * tr.vT, vz = sz * tr.v - sx * tr.vT, F = this.flammes, ar = h + Math.PI;
      const n = tr.sport ? 2 : 1, gros = tr.sport ? 1.3 : 1, y = tr.pos.y + (tr.sport ? 0.255 : 0.3);
      for (let k = 0; k < n; k++) {
        const o = tr.sport ? (k ? -0.34 : 0.34) : 0.45, x = tr.pos.x + sx * zR + sz * o, z = tr.pos.z + sz * zR - sx * o;
        if (cl === 2) {
          // la bouffée : la langue longue, droit derrière, un peu relevée ; trois courtes et larges en gerbe (vue de derrière,
          // de la caméra qui suit, une boule de feu ; de côté, une langue qui s'ouvre)
          F.emettre(x, y, z, ar + (R() - 0.5) * 0.12, vx, vz, (1.5 + 0.4 * R()) * gros, 0.42 * gros, 0.16 + 0.06 * R(), 0.04 + 0.06 * R());
          for (let i = 0; i < 3; i++) F.emettre(x, y, z, ar + (i - 1) * 0.42 + (R() - 0.5) * 0.3, vx, vz, (0.65 + 0.25 * R()) * gros, (0.46 + 0.12 * R()) * gros, 0.12 + 0.07 * R(), -0.06 + 0.45 * R());
        } else {
          // un claquement : une langue, et une plus courte et plus large autour, qui part un peu de travers ; le feu qui
          // lèche le pot entre deux, plus court
          const l = (cl === 3 ? 0.55 + 0.3 * R() : (0.85 + 0.45 * R()) * f) * gros, w = (0.3 + 0.1 * R()) * gros;
          F.emettre(x, y, z, ar + (R() - 0.5) * 0.2, vx, vz, l, w, cl === 3 ? 0.05 + 0.04 * R() : 0.07 + 0.05 * R(), 0.05 + 0.1 * R());
          F.emettre(x, y, z, ar + (R() - 0.5) * 0.7, vx, vz, l * 0.45, w * 1.5, 0.05 + 0.03 * R(), 0.25 * R());
        }
      }
    }
    // un diesel, à pleine charge, en mode sport : la fumée noire (le tracteur, l'enjambeur par leur cheminée)
    const K = SPORT_DIESEL[v.genre];
    if (K && tr.ms > 0.5 && tr.pedale > 0.6 && (this.tNoir -= dt) <= 0) {
      this.tNoir = 0.07 + R() * 0.1;
      const e = this.echappement(v, sx, sz), haut = v.genre === 'tracteur' || v.genre === 'enjambeur';
      this.emettre(e.x, e.y, e.z, sx * tr.v * (haut ? 0.6 : -0.2) + (R() - 0.5) * 0.5, (haut ? 1.4 : 0.5) + R() * 0.7, sz * tr.v * (haut ? 0.6 : -0.2) + (R() - 0.5) * 0.5, 0.8 + R() * 0.4, R() < 0.5 ? NOIRS[0] : NOIRS[1], K * (0.8 + R() * 0.4), -0.3);
    }
  }
  // en dérapage : traces derrière les roues arrière, fumée des pneus sur le dur, poussière ailleurs
  derapage(dt, v) {
    const tr = v.p, g = tr.glisse, D = tr.d, r = this.rnd;
    if (g < 0.18 || Math.abs(tr.v) + Math.abs(tr.vT) < 1.5) { this.traces.lever(); return; }
    const fx = Math.sin(tr.h), fz = Math.cos(tr.h), zr = D.zAr ?? -0.9, xr = D.xAr ?? 0.98, dur = tr.sol === 'asphalte' || tr.sol === 'paves';
    for (let k = 0; k < 2; k++) {
      const s = k ? -1 : 1, x = tr.pos.x + fx * zr + fz * xr * s, z = tr.pos.z + fz * zr - fx * xr * s;
      const y = solEn(x, z, tr.pos.y); // (à son étage, au-dessus du tunnel de la Garenne : relief.js)
      if (dur) this.traces.marquer(k, x, z, v.genre === 'tracteur' ? 0.58 : v.genre === 'enjambeur' ? 0.26 : 0.22, y); else this.traces.lever();
      if (r() < dt * 26 * g) this.emettre(x, y + 0.25, z, (r() - 0.5) * 0.8, 0.5 + r() * 0.6, (r() - 0.5) * 0.8, 1.1, dur ? 0xd9d5cc : POUSSIERE[tr.sol] ?? 0xcfc1a0, dur ? 1.1 : 0.9, -0.25);
    }
  }
}
