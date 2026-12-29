// La lumière dans l'air (29/12/2026 ; Teddy : « lumière volumétrique, particule GPU ») : le cône qui descend d'une lampe, le jour
// qui entre par le portail des Caves ou tombe d'un puits, le halo sous les réverbères du quai la nuit ; et les poussières qui
// y flottent. Des cônes en instances, additifs, un appel de dessin par lot ; tout est calculé par la carte graphique : la
// poussière qui dérive dans le cône, la place de chaque grain autour de la caméra. Fiche : .claude/rules/faisceaux.md.
import * as THREE from 'three';
import { GRAIN, UNI } from './modeles.js';

// L : [{ x, y, z, r0, r1, h, c (couleur), f (force), ax, ay, az (l'axe, vers le bas par défaut), g (groupe : 0 à 3, uK) }]
export function creerFaisceaux(L, nom) {
  const n = L.length, A = new Float32Array(n * 4), B = new Float32Array(n * 4), C = new Float32Array(n * 4), c = new THREE.Color(), v = new THREE.Vector3();
  L.forEach((o, i) => { A.set([o.x, o.y, o.z, o.h], i * 4); v.set(o.ax || 0, o.ay ?? -1, o.az || 0).normalize(); B.set([v.x, v.y, v.z, o.r0], i * 4); c.set(o.c).convertLinearToSRGB(); /* (écrit droit à l'écran, sans passer par les tons) */ C.set([c.r * o.f, c.g * o.f, c.b * o.f, o.r1 + 100 * (o.g || 0)], i * 4); });
  const g = new THREE.InstancedBufferGeometry(), P = new THREE.CylinderGeometry(1, 1, 1, 20, 1, true); P.translate(0, 0.5, 0);
  g.setAttribute('position', P.attributes.position); g.setIndex(P.index); g.setAttribute('aA', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('aB', new THREE.InstancedBufferAttribute(B, 4)); g.setAttribute('aC', new THREE.InstancedBufferAttribute(C, 4)); g.instanceCount = n;
  const u = { tG: { value: GRAIN }, uTemps: UNI.uTemps, uK: { value: new THREE.Vector4(1, 1, 1, 1) }, uPortee: { value: 60 } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `attribute vec4 aA, aB, aC; uniform vec4 uK; uniform float uPortee; varying vec3 vP, vN, vL; varying float vT;
void main() {
  vec3 d = aB.xyz, s = normalize(abs(d.y) > 0.9 ? cross(d, vec3(1.0, 0.0, 0.0)) : cross(d, vec3(0.0, 1.0, 0.0))), t = cross(d, s);
  float gr = floor(aC.w / 100.0), r1 = aC.w - 100.0 * gr, r = mix(aB.w, r1, position.y); vT = position.y;
  vec3 e = s * position.x + t * position.z; vP = aA.xyz + d * (aA.w * position.y) + e * r; vN = normalize(e * aA.w - d * (r1 - aB.w));
  vL = aC.rgb * dot(uK, vec4(equal(vec4(gr), vec4(0.0, 1.0, 2.0, 3.0)))) * (1.0 - smoothstep(uPortee * 0.6, uPortee, distance(aA.xyz, cameraPosition)));
  gl_Position = dot(vL, vec3(1.0)) > 0.004 ? projectionMatrix * viewMatrix * vec4(vP, 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
}`,
    fragmentShader: `uniform sampler2D tG; uniform float uTemps; varying vec3 vP, vN, vL; varying float vT;
void main() {
  vec3 v = cameraPosition - vP; float d = length(v), f = abs(dot(normalize(vN), v / d));
  // (vu par la tranche, le cône s'éteint : pas de bord ; il se dissout vers le bas ; la poussière y dérive)
  float p = texture2D(tG, vP.xy * 0.11 + vec2(uTemps * 0.006, -uTemps * 0.004)).r * 0.5 + texture2D(tG, vP.zy * 0.17 + vec2(-uTemps * 0.008, uTemps * 0.005)).r * 0.5;
  float a = f * f * pow(1.0 - vT, 1.4) * smoothstep(0.0, 0.03, vT) * (0.45 + 1.1 * p) * smoothstep(0.3, 2.5, d);
  gl_FragColor = vec4(vL * a, 1.0);
}`,
  }));
  m.name = nom; m.frustumCulled = false; m.renderOrder = 30; m.matrixAutoUpdate = false; m.castShadow = false; m.K = u.uK.value;
  m.regler = p => { u.uPortee.value = p; };
  return m;
}

// Les poussières en suspension : N grains dans un pavé qui suit la caméra ; un grain qui en sort rentre par l'autre bord
export function creerPoussieres(N = 420) {
  const g = new THREE.BufferGeometry(), P = new Float32Array(N * 3), S = new Float32Array(N); for (let i = 0; i < N; i++) { P.set([Math.random(), Math.random(), Math.random()], i * 3); S[i] = Math.random(); }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aS', new THREE.BufferAttribute(S, 1));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: { uTemps: UNI.uTemps, uForce: { value: 1 }, uPix: { value: 900 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float aS; uniform float uTemps, uPix; varying float vA;
void main() {
  vec3 B = vec3(18.0, 7.0, 18.0), t = vec3(uTemps * (0.03 + 0.05 * aS), -uTemps * 0.012 * (0.4 + aS), uTemps * 0.03 * (aS - 0.5)) + 0.25 * vec3(sin(uTemps * 0.31 + aS * 40.0), sin(uTemps * 0.23 + aS * 70.0), cos(uTemps * 0.27 + aS * 50.0));
  vec3 p = cameraPosition + (fract((position * B + t - cameraPosition) / B) - 0.5) * B; vec4 q = viewMatrix * vec4(p, 1.0); float d = -q.z;
  // (le grain tourne : il s'allume et s'éteint)
  vA = smoothstep(0.5, 1.6, d) * (1.0 - smoothstep(5.0, 9.0, d)) * (0.35 + 0.65 * pow(0.5 + 0.5 * sin(uTemps * (0.5 + 1.3 * aS) + aS * 90.0), 3.0));
  gl_PointSize = clamp(uPix * (0.0035 + 0.0035 * aS) / max(d, 0.1), 1.0, 7.0); gl_Position = projectionMatrix * q;
}`,
    fragmentShader: `uniform float uForce; varying float vA; void main() { vec2 q = gl_PointCoord - 0.5; float a = smoothstep(0.5, 0.05, length(q)); gl_FragColor = vec4(vec3(1.0, 0.84, 0.6) * (0.42 * a * vA * uForce), 1.0); }`,
  }));
  m.name = 'poussières'; m.frustumCulled = false; m.renderOrder = 31; m.matrixAutoUpdate = false;
  return m;
}
