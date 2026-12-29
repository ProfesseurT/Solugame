// La fumée de toutes les cheminées de la carte (29/12/2026 ; Teddy : « particule GPU [...] fumée des cheminée partout »).
// Avant, sept panaches au plus, en cubes, à moins de 95 m, calculés bouffée par bouffée au processeur. Ici, un seul maillage
// en instances, écrit une fois : chaque bouffée ne connaît que sa souche, sa phase et son grain ; où elle en est, comme elle
// enfle, dérive et se dissout, le shader de sommets le déduit de l'heure (uTemps). Rien ne part à la carte graphique d'une image à
// l'autre, rien au processeur. Fiche : .claude/rules/fumees.md.
//
// Les souches : `souche(g)` (modeles.js) marque un pot ou un chapeau de cheminée ; `fusion` relève sa place dans le monde au
// moment où elle le fond dans le décor (SOUCHES). Une maison neuve fume donc toute seule, d'où qu'elle vienne.
import * as THREE from 'three';
import { GRAIN, SOLEIL, SOUCHES, UNI } from './modeles.js';
import { FUMEE } from './particules.js';
import { hache } from './outils.js';

const PAR = 24, PAR_BAS = 11; // (les bouffées d'un panache ; au palier faible)

// les pots d'une même souche (deux ou trois côte à côte), ses copies de loin : une seule fumée, au milieu
export function grouper(L = SOUCHES) {
  const R = [];
  for (const [x, y, z] of L) {
    const q = R.find(c => Math.abs(c.x - x) < 1.1 && Math.abs(c.z - z) < 1.1 && Math.abs(c.y - y) < 2);
    if (q) { q.x += (x - q.x) / ++q.n; q.z += (z - q.z) / q.n; q.y = Math.max(q.y, y); } else R.push({ x, y, z, n: 1 });
  }
  for (const c of R) c.q = hache(Math.round(c.x * 4) * 0.31, Math.round(c.z * 4) * 0.17); // (q : son rang ; elle fume quand il est sous la part du moment)
  return R;
}

export function creerFumees(C) {
  const N = C.length * PAR, S = new Float32Array(N * 4), B = new Float32Array(N * 4);
  // (rangées bouffée par bouffée, pas souche par souche : au palier faible, on n'en dessine que le début)
  for (let k = 0, i = 0; k < PAR; k++) for (const c of C) {
    const bas = k < PAR_BAS ? k / PAR_BAS : (k - PAR_BAS + 0.5) / (PAR - PAR_BAS);
    S.set([c.x, c.y, c.z, c.q], i * 4); B.set([bas + 0.03 * hache(i, 3), hache(i * 0.37, c.x), hache(i * 0.73, c.z), hache(c.x, c.z)], i * 4); i++;
  }
  const g = new THREE.InstancedBufferGeometry(), P = new THREE.PlaneGeometry(2, 2);
  g.setAttribute('position', P.attributes.position); g.setIndex(P.index);
  g.setAttribute('aS', new THREE.InstancedBufferAttribute(S, 4)); g.setAttribute('aB', new THREE.InstancedBufferAttribute(B, 4)); g.instanceCount = N;
  const u = THREE.UniformsUtils.clone(THREE.UniformsLib.fog);
  Object.assign(u, { tG: { value: GRAIN }, uNuit: UNI.uNuit, uDore: UNI.uDore, uSol: { value: SOLEIL }, uTemps: UNI.uTemps, uFeu: { value: 0 }, uPortee: { value: 420 } });
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: u, fog: true, transparent: true, depthWrite: false, fragmentShader: FUMEE.fragmentShader,
    vertexShader: `attribute vec4 aS, aB; uniform float uTemps, uFeu, uPortee;
varying vec2 vC, vG; varying float vA, vH; varying vec3 vT;
#include <fog_pars_vertex>
void main() {
  // l'âge de la bouffée, de 0 (au bord du pot) à 1 (dissoute) ; chaque souche a son rythme et son débit
  float vie = 8.5 + 4.0 * aB.w, a = fract(uTemps / vie + aB.x), feu = clamp((uFeu - aS.w) * 12.0, 0.0, 1.0), h = a * vie;
  vec3 c = aS.xyz + vec3(aB.y - 0.5, 0.0, aB.z - 0.5) * 0.12;
  // elle monte vite, chaude, puis ralentit ; le vent la prend peu à peu et la couche ; deux remous la tordent
  float t = uTemps * 0.35 + aB.w * 40.0;
  c.y += h * 0.95 * (1.0 - 0.42 * a);
  c.xz += (vec2(0.62, 0.16) + 0.22 * vec2(sin(t * 0.31), cos(t * 0.23))) * h * a * 1.15;
  c.xz += vec2(sin(h * 1.3 - t + aB.w * 6.0), cos(h * 1.1 - t * 1.2)) * 0.32 * a + (aB.yz - 0.5) * 1.3 * a;
  float d = distance(c, cameraPosition), r = (0.15 + 1.25 * pow(a, 0.8)) * (0.75 + 0.5 * aB.z), an = aB.y * 6.283 + (aB.z - 0.5) * h * 0.5;
  vec4 mvPosition = viewMatrix * vec4(c, 1.0);
  vC = position.xy; vG = vec2(vC.x * cos(an) - vC.y * sin(an), vC.x * sin(an) + vC.y * cos(an)) * 0.13 + vec2(aB.y, aB.y * 1.7 + aB.z);
  mvPosition.xy += vC * r;
  vA = 0.5 * feu * smoothstep(0.0, 0.05, a) * pow(1.0 - a, 1.5) * (1.0 - smoothstep(uPortee * 0.75, uPortee, d)) * smoothstep(0.7, 2.6, -mvPosition.z);
  vH = 1.0; vT = mix(vec3(0.72, 0.73, 0.76), vec3(0.86, 0.85, 0.84), aB.y);
  // (une bouffée qui ne se voit pas ne coûte aucun pixel)
  gl_Position = vA > 0.004 ? projectionMatrix * mvPosition : vec4(2.0, 2.0, 2.0, 1.0);
#include <fog_vertex>
}`,
  }));
  m.name = 'fumées des cheminées'; m.frustumCulled = false; m.renderOrder = 28; m.matrixAutoUpdate = false; m.castShadow = false;
  m.regler = bas => { g.instanceCount = C.length * (bas ? PAR_BAS : PAR); u.uPortee.value = bas ? 170 : 420; };
  return m;
}
