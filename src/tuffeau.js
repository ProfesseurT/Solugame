// La roche des falaises, au dehors (29/12/2026 ; Teddy : « matériaux PBR, normal mapping, alpha mapping [...] texture
// photoréaliste »). Deux choses : ses textures, forgées une fois au démarrage par la carte graphique (aucune image : la formule est
// dans FORGE), et sa forme, une grille fine à normales lissées posée sur les bancs de rivesud.js. Fiche : .claude/rules/tuffeau.md.
//
//   tRocheN : R, G la pente (la carte de normales), B la hauteur, A la rugosité ;
//   tRocheC : R, G, B la couleur (autour de 0,5 : elle module celle du sommet), A l'occlusion des creux.
// Une dalle de 3,2 m, raccordée sur ses bords, lue selon les trois axes (triplanaire) à deux échelles : ni tuile ni étirement.
import * as THREE from 'three';
import { detailler } from './modeles.js';

const SOMMET = `out vec2 v; void main() { v = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const FORGE = `precision highp float;
in vec2 v; out vec4 o; uniform float uQuoi;
float ha(vec2 p, float k) { vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973) + k * 0.137); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
// un bruit de pentes qui se raccorde tous les P
float br(vec2 p, vec2 P, float k) {
  vec2 i = floor(p), f = p - i, u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0); float r = 0.0;
  for (int a = 0; a < 2; a++) for (int b = 0; b < 2; b++) { vec2 c = vec2(a, b), g = mod(i + c, P); float t = ha(g, k) * 6.2832; vec2 w = mix(1.0 - u, u, c); r += dot(vec2(cos(t), sin(t)), f - c) * w.x * w.y; }
  return r;
}
float fbm(vec2 p, vec2 P, float k, int n) { float a = 0.5, s = 0.0; for (int i = 0; i < n; i++) { s += a * br(p, P, k + float(i)); p *= 2.0; P *= 2.0; a *= 0.52; } return s; }
// des cellules : la distance au centre le plus proche, celle au bord, le numéro de la cellule
vec3 cel(vec2 p, vec2 P, float k) {
  vec2 i = floor(p), f = p - i; float d1 = 9.0, d2 = 9.0, n = 0.0;
  for (int a = -1; a < 2; a++) for (int b = -1; b < 2; b++) { vec2 c = vec2(a, b), g = mod(i + c, P); vec2 q = c + vec2(ha(g, k), ha(g, k + 7.0)) - f; float d = dot(q, q); if (d < d1) { d2 = d1; d1 = d; n = ha(g, k + 3.0); } else if (d < d2) d2 = d; }
  return vec3(sqrt(d1), sqrt(d2) - sqrt(d1), n);
}
vec4 roche(vec2 p) { // la hauteur ; les creux ; les fissures ; l'usure
  vec2 w = p + 0.07 * vec2(fbm(p * 4.0, vec2(4.0), 11.0, 3), fbm(p * 4.0, vec2(4.0), 17.0, 3));
  float gros = fbm(w * 3.0, vec2(3.0), 1.0, 7), grain = fbm(p * 48.0, vec2(48.0), 23.0, 3);
  // les lits : la pierre tendre s'est creusée entre deux bancs durs
  float lit = fbm(vec2(w.x * 2.0, w.y * 11.0), vec2(2.0, 11.0), 31.0, 4);
  // les alvéoles : des nids de petits trous, là où l'eau et le gel ont mordu
  float nid = smoothstep(0.1, 0.34, fbm(p * 4.0, vec2(4.0), 41.0, 3) + 0.05);
  vec3 a = cel(w * vec2(22.0, 26.0), vec2(22.0, 26.0), 5.0), b = cel(w * vec2(60.0), vec2(60.0), 9.0);
  float trou = nid * smoothstep(0.62, 0.12, a.x) * step(0.35, a.z), pore = smoothstep(0.42, 0.1, b.x) * step(0.72, b.z);
  // des fissures fines, quelques-unes seulement
  vec3 c = cel(w * vec2(3.0, 2.0) + 0.12 * gros, vec2(3.0, 2.0), 13.0); float fis = smoothstep(0.035, 0.0, c.y) * smoothstep(0.06, 0.2, fbm(p * 3.0, vec2(3.0), 51.0, 2));
  return vec4(gros * 0.55 + lit * 0.22 + grain * 0.05 - trou * 0.2 - pore * 0.05 - fis * 0.12, max(trou, pore * 0.6), fis, nid);
}
void main() {
  vec4 r = roche(v);
  if (uQuoi < 0.5) {
    float e = 1.0 / 1024.0; vec2 g = vec2(roche(v + vec2(e, 0.0)).x - r.x, roche(v + vec2(0.0, e)).x - r.x) / e;
    o = vec4(0.5 + g * 0.045, clamp(0.5 + r.x * 0.9, 0.0, 1.0), clamp(0.86 + 0.14 * r.y - 0.25 * fbm(v * 6.0, vec2(6.0), 61.0, 4), 0.0, 1.0));
  } else {
    float t = fbm(v * 5.0, vec2(5.0), 71.0, 6), u = fbm(v * 2.0, vec2(2.0), 81.0, 5), g = fbm(v * 90.0, vec2(90.0), 91.0, 2);
    vec3 l = cel(v * 13.0 + 0.4 * t, vec2(13.0), 97.0);
    vec3 c = vec3(0.5) * (1.0 + 0.34 * t + 0.2 * u + 0.2 * g + 0.1 * r.x);
    c = mix(c, c * vec3(1.06, 0.99, 0.84), smoothstep(0.02, 0.35, u)); // la rouille du calcaire
    c = mix(c, c * vec3(0.86, 0.87, 0.87), smoothstep(0.0, 0.35, -u - 0.4 * t) * 0.7); // le gris des vieilles faces
    float li = smoothstep(0.42, 0.24, l.x + 0.25 * g) * step(0.8, l.z); // des lichens ronds
    c = mix(c, l.z > 0.93 ? vec3(0.6, 0.5, 0.3) : vec3(0.58, 0.59, 0.54), li * 0.35);
    c *= 1.0 - 0.22 * r.y - 0.25 * r.z; o = vec4(clamp(c, 0.0, 1.0), clamp(1.0 - 0.6 * r.y - 0.55 * r.z + min(r.x, 0.0) * 0.9, 0.0, 1.0));
  }
}`;

export const ROCHE = { tRocheN: { value: null }, tRocheC: { value: null } };
// À appeler une fois, avant le premier dessin (main.js) : bas, un téléphone (512 au lieu de 1024)
export function forger(r, bas) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const m = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: 'in vec3 position;' + SOMMET, fragmentShader: FORGE, uniforms: { uQuoi: { value: 0 } }, depthTest: false, depthWrite: false, toneMapped: false });
  const o = new THREE.Mesh(g, m), sc = new THREE.Scene(), cam = new THREE.Camera(), N = bas ? 512 : 1024, avant = r.getRenderTarget(); o.frustumCulled = false; sc.add(o);
  for (const [i, k] of ['tRocheN', 'tRocheC'].entries()) {
    const c = new THREE.WebGLRenderTarget(N, N, { depthBuffer: false, stencilBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: bas ? 2 : 8 });
    m.uniforms.uQuoi.value = i; r.setRenderTarget(c); r.render(sc, cam); ROCHE[k].value = c.texture;
  }
  r.setRenderTarget(avant); g.dispose(); m.dispose();
}

/* La matière : celle du décor (l'ombre, le ciel, l'hiver, la brume, l'éclat GGX), dont cl_detail n'est plus que cl_tuf.
   aRoche : [mètres sous la lèvre d'herbe, mètres au-dessus du pied]. */
export const GLSL_TUF = `
uniform sampler2D tRocheN, tRocheC;
varying vec3 vNRoche;
varying vec2 vRoche;
vec3 cl_tuf(vec3 col, inout vec3 cl_bosse, inout float cl_brille) {
  vec3 n = normalize(vNRoche), a = abs(n), w = a * a * a; w = w * a / dot(w, a); vec3 p = vPosM; float d = distance(p, cameraPosition);
  // (les pentes d'écran, prises avant les branches : une face ne lit que les axes qu'elle regarde)
  vec3 gx = dFdx(p) * 0.3125, gy = dFdy(p) * 0.3125, q = p * 0.3125; vec4 N = vec4(0.0), C = vec4(0.0); vec3 b = vec3(0.0);
  float pres = 1.0 - smoothstep(40.0, 90.0, d);
#define CL_AXE(P, U, V, W) if (W > 0.03) { vec4 nn = textureGrad(tRocheN, q.P, gx.P, gy.P), cc = textureGrad(tRocheC, q.P, gx.P, gy.P); \\
  vec2 u2 = q.P * 0.231 + 0.37; vec4 n2 = textureGrad(tRocheN, u2, gx.P * 0.231, gy.P * 0.231), c2 = textureGrad(tRocheC, u2, gx.P * 0.231, gy.P * 0.231); \\
  vec2 e = (nn.rg - 0.5) * 1.15 + (n2.rg - 0.5) * 1.5; b -= W * (e.x * U + e.y * V); N += W * nn; C += W * vec4(cc.rgb * mix(vec3(1.0), c2.rgb * 2.0, 0.7), cc.a * (0.45 + 0.55 * c2.a)); }
  CL_AXE(zy, vec3(0.0, 0.0, 1.0), vec3(0.0, 1.0, 0.0), w.x)
  CL_AXE(xz, vec3(1.0, 0.0, 0.0), vec3(0.0, 0.0, 1.0), w.y)
  CL_AXE(xy, vec3(1.0, 0.0, 0.0), vec3(0.0, 1.0, 0.0), w.z)
  C /= w.x * step(0.03, w.x) + w.y * step(0.03, w.y) + w.z * step(0.03, w.z);
  float u = a.x > a.z ? p.z : p.x, g = texture(tBruit, vec2(u, p.y) * 0.041 + 0.3).g, f = texture(tBruit, vec2(u, p.y) * 0.37).r;
  col *= C.rgb * 2.25;
  // les bancs : une pierre plus blonde, une plus grise, d'un lit à l'autre
  float lit = texture(tBruit, vec2(u * 0.004, (p.y + 0.5 * g) * 0.19)).r;
  col *= mix(vec3(0.9, 0.91, 0.93), vec3(1.08, 1.02, 0.9), smoothstep(0.3, 0.7, lit));
  // les coulures noires que la pluie tire de la lèvre d'herbe, le vert des algues à l'ombre, la terre au pied
  float co = smoothstep(0.5, 0.74, texture(tBruit, vec2(u * 0.43, p.y * 0.018 + 0.11)).r * 0.7 + f * 0.3) * (1.0 - smoothstep(0.5, 5.5 + 4.0 * g, vRoche.x)) * smoothstep(-0.4, 0.3, 0.6 - n.y);
  col = mix(col, col * vec3(0.5, 0.49, 0.46), co * 0.75);
  float al = smoothstep(0.42, 0.75, g * 0.6 + f * 0.4) * (1.0 - smoothstep(0.2, 2.6, min(vRoche.y, vRoche.x * 1.3))) * smoothstep(0.3, -0.5, n.z);
  col = mix(col, col * vec3(0.62, 0.7, 0.42), al * 0.75);
  col = mix(col, col * vec3(0.66, 0.58, 0.46), (1.0 - smoothstep(0.05, 0.5 + 0.7 * f, vRoche.y)) * 0.7);
  // de la mousse sur ce qui regarde le ciel
  float mo = smoothstep(0.45, 0.85, n.y + 0.35 * (f - 0.5) + 0.3 * (C.a - 0.7)) * smoothstep(0.3, 0.6, g);
  col = mix(col, vec3(0.085, 0.1, 0.035) * (0.6 + 0.9 * f), mo * 0.8);
  // l'occlusion : les creux de la texture ; et ce qu'une face reçoit du ciel, plus tournée vers lui ou non (à l'ombre, le relief
  // ne se lit que par là)
  vec3 nb = normalize(n + (b - n * dot(b, n)) * 0.9);
  col *= mix(1.0, C.a, 0.6) * (0.98 + 0.42 * nb.y + 0.14 * nb.x);
  cl_bosse = b * pres;
#if CL_NIVEAU > 1
  cl_rug = mix(1.0, clamp(N.a - 0.3 * co, 0.45, 1.0), pres);
#endif
  cl_brille = 0.3 * co * smoothstep(0.55, 0.8, g) * pres; // (où l'eau suinte)
  return col;
}`;
export const MAT_FALAISE = detailler(new THREE.MeshLambertMaterial({ vertexColors: true }), undefined, { tuf: { glsl: GLSL_TUF, uniformes: ROCHE } });

/* ---------------------------------------------------------------- la forme */
const ha = (i, j, k) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
const lisse = t => t * t * (3 - 2 * t), entre = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return lisse(t); };
const val = (x, y, k) => { const i = Math.floor(x), j = Math.floor(y), u = lisse(x - i), v = lisse(y - j); return (ha(i, j, k) * (1 - u) + ha(i + 1, j, k) * u) * (1 - v) + (ha(i, j + 1, k) * (1 - u) + ha(i + 1, j + 1, k) * u) * v - 0.5; };
// de combien la roche avance en (x, y), en mètres : de gros blocs séparés de fractures, des lits creusés, des bosses
export function relief(x, y, g) {
  const y2 = y + 0.5 * val(x * 0.11, 3, g), b = Math.floor(y2 / 1.9 + ha(1, 2, g)), l = 3.1 + 2.4 * ha(b, 5, g), c = x / l + ha(b, 7, g) * 9 + 0.12 * val(x * 0.6, y * 0.6, g + 1), i = Math.floor(c), u = (c - i) * l;
  const bloc = 0.42 * (ha(i, b, g + 2) - 0.5), fente = Math.min(u, l - u), t = y2 / 1.9 + ha(1, 2, g) - b, joint = Math.min(t, 1 - t) * 1.9;
  return bloc * entre(0, 0.35, fente) * entre(0, 0.3, joint) - 0.16 * (1 - entre(0, 0.28, fente)) * ha(i, b, g + 4) - 0.15 * (1 - entre(0, 0.24, joint))
    + 0.42 * val(x * 0.42, y * 0.55, g + 5) + 0.2 * val(x * 1.05, y * 1.3, g + 6) + 0.09 * val(x * 2.3, y * 2.6, g + 7);
}

// un sac de triangles lissés : sommets (place, couleur, aRoche), faces ; rangé par zone à la fin
export class Roche {
  constructor() { this.p = []; this.c = []; this.r = []; this.n = []; this.f = []; }
  sommet(x, y, z, col, k, lev, pied, n) { this.p.push(x, y, z); this.c.push(col.r * k, col.g * k, col.b * k); this.r.push(lev, pied); this.n.push(...(n || [0, 0, 0])); return this.p.length / 3 - 1; }
  // une face, tournée vers e ; nette : elle ne lisse pas ses sommets (ils ont déjà leur normale)
  tri(a, b, c, e, nette) {
    const P = this.p, A = a * 3, B = b * 3, C = c * 3, ux = P[B] - P[A], uy = P[B + 1] - P[A + 1], uz = P[B + 2] - P[A + 2], vx = P[C] - P[A], vy = P[C + 1] - P[A + 1], vz = P[C + 2] - P[A + 2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; if (nx * nx + ny * ny + nz * nz < 1e-12) return;
    if (nx * e[0] + ny * e[1] + nz * e[2] < 0) { [b, c] = [c, b]; nx = -nx; ny = -ny; nz = -nz; }
    this.f.push(a, b, c); if (!nette) for (const i of [a, b, c]) { this.n[i * 3] += nx; this.n[i * 3 + 1] += ny; this.n[i * 3 + 2] += nz; }
  }
  // un pan net (les joues d'une ouverture) : quatre coins, sa normale, plus sombre au fond (k2, les deux derniers)
  pan(q, n, col, k1, k2) { const I = q.map((v, i) => this.sommet(v[0], v[1], v[2], col, i < 2 ? k1 : k2, 5, 2, n)); this.tri(I[0], I[1], I[2], n, true); this.tri(I[0], I[2], I[3], n, true); }
  // un bloc tombé : une boule bosselée
  bloc(x, y, z, r, col, g) {
    const s = new THREE.IcosahedronGeometry(1, 2), p = s.attributes.position, vus = new Map(), I = [];
    for (let i = 0; i < p.count; i++) {
      const a = p.getX(i), b = p.getY(i), c = p.getZ(i), cle = Math.round(a * 500) + ',' + Math.round(b * 500) + ',' + Math.round(c * 500);
      if (!vus.has(cle)) { const k = r * (0.86 + 0.5 * val(a * 1.6 + 9, b * 1.6 + c * 2.1 + 5, g) + 0.22 * val(a * 4 + 3, c * 4 + b * 3, g + 1)), yy = b * k * 0.72; vus.set(cle, this.sommet(x + a * k * 1.25, y + yy, z + c * k, col, 0.72 + 0.28 * entre(-0.4, 0.5, b), 6, Math.max(0, yy + r * 0.3), null)); }
      I.push(vus.get(cle));
    }
    for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, P = this.p; this.tri(I[i], I[i + 1], I[i + 2], [(P[a] + P[b] + P[c]) / 3 - x, (P[a + 1] + P[b + 1] + P[c + 1]) / 3 - y, (P[a + 2] + P[b + 2] + P[c + 2]) / 3 - z]); }
    s.dispose();
  }
  // les maillages, un par zone (zoneDe(x))
  maillages(zoneDe, nom) {
    const F = new Map(), P = this.p; for (let i = 0; i < this.f.length; i += 3) { const k = zoneDe((P[this.f[i] * 3] + P[this.f[i + 1] * 3] + P[this.f[i + 2] * 3]) / 3); if (!F.has(k)) F.set(k, []); F.get(k).push(this.f[i], this.f[i + 1], this.f[i + 2]); }
    for (let i = 0; i < this.n.length; i += 3) { const l = Math.hypot(this.n[i], this.n[i + 1], this.n[i + 2]) || 1; for (let c = 0; c < 3; c++) this.n[i + c] /= l; }
    const R = new Map();
    for (const [k, f] of F) {
      const neuf = new Map(), ix = f.map(i => { if (!neuf.has(i)) neuf.set(i, neuf.size); return neuf.get(i); }), n = neuf.size, g = new THREE.BufferGeometry();
      const pos = new Float32Array(n * 3), nor = new Int8Array(n * 3), col = new Uint8Array(n * 3), ro = new Float32Array(n * 2);
      for (const [i, j] of neuf) { for (let c = 0; c < 3; c++) { pos[j * 3 + c] = P[i * 3 + c]; nor[j * 3 + c] = Math.round(127 * this.n[i * 3 + c]); col[j * 3 + c] = Math.round(255 * Math.min(1, this.c[i * 3 + c])); } ro[j * 2] = this.r[i * 2]; ro[j * 2 + 1] = this.r[i * 2 + 1]; }
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3, true)); g.setAttribute('color', new THREE.BufferAttribute(col, 3, true));
      g.setAttribute('aRoche', new THREE.BufferAttribute(ro, 2)); g.setAttribute('aMat', new THREE.BufferAttribute(new Uint8Array(n).fill(1), 1)); // (type 1, la pierre : la neige de l'hiver, cl_hiver)
      g.setIndex(new THREE.BufferAttribute(n < 65536 ? new Uint16Array(ix) : new Uint32Array(ix), 1)); g.computeBoundingBox(); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, MAT_FALAISE); m.name = nom; m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; R.set(k, m);
    }
    this.p = this.c = this.r = this.n = this.f = null;
    return R;
  }
}
