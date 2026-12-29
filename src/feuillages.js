// Les feuillages découpés (29/12/2026 ; Teddy : « alpha mapping ») : le lierre, l'herbe qui retombe d'une lèvre, les fougères, les
// touffes sèches, à la place des boules vertes et des franges en dents. Une planche de 1024 x 1024 peinte en code, à fond
// transparent ; la découpe est nette de près comme de loin (l'opacité redressée d'après sa pente à l'écran). Un maillage par
// quartier, une matière. Fiche : .claude/rules/tuffeau.md.
import * as THREE from 'three';
import { UNI } from './modeles.js';
import { hasard } from './outils.js';

const N = 512, CASES = { lierre: [0, 0], herbe: [1, 0], fougere: [0, 1], touffe: [1, 1] };
function planche() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 2 * N; const c = cv.getContext('2d'), r = hasard(29122);
  const case_ = (k, f) => { c.save(); c.translate(CASES[k][0] * N, CASES[k][1] * N); c.beginPath(); c.rect(3, 3, N - 6, N - 6); c.clip(); f(); c.restore(); };
  const ton = (h, s, l) => `hsl(${h}, ${s}%, ${l}%)`;
  // une feuille de lierre : cinq lobes, ses nervures pâles, sa moitié à l'ombre
  const feuille = (x, y, t, a, h, s, l) => {
    c.save(); c.translate(x, y); c.rotate(a); c.scale(t, t);
    const L = [[0, -0.1], [0.32, -0.34], [0.36, 0.02], [0.8, 0.1], [0.42, 0.36], [0.0, 1.0], [-0.42, 0.36], [-0.8, 0.1], [-0.36, 0.02], [-0.32, -0.34]], m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const forme = () => { c.beginPath(); const d = m(L[9], L[0]); c.moveTo(...d); for (let i = 0; i < 10; i++) { const e = m(L[i], L[(i + 1) % 10]); c.quadraticCurveTo(...L[i], ...e); } c.closePath(); };
    c.save(); c.translate(0.09, 0.13); forme(); c.fillStyle = 'rgba(8,14,6,.55)'; c.fill(); c.restore();
    forme(); const g = c.createLinearGradient(-0.8, 0, 0.8, 0.2); g.addColorStop(0, ton(h, s, l * 1.22)); g.addColorStop(0.49, ton(h, s, l)); g.addColorStop(0.52, ton(h, s, l * 0.76)); g.addColorStop(1, ton(h + 6, s, l * 0.92)); c.fillStyle = g; c.fill();
    c.strokeStyle = ton(h - 4, s * 0.6, l * 1.75); c.lineWidth = 0.035; c.beginPath(); for (const q of [L[5], L[3], L[7], L[1], L[9]]) { c.moveTo(0, -0.04); c.lineTo(q[0] * 0.78, q[1] * 0.78); } c.stroke(); c.restore();
  };
  case_('lierre', () => {
    // des brins qui descendent, plus rares vers le bas et sur les bords ; leurs feuilles, des plus sombres aux plus claires
    const B = Array.from({ length: 26 }, (_, i) => { const u = (i + 0.2 + 0.6 * r()) / 26, b = 1 - Math.abs(u - 0.5) * 1.5; return { x: 30 + u * (N - 60), h: N * Math.min(0.97, (0.25 + 0.75 * r()) * (0.45 + 0.75 * b)), p: r() * 6, w: 8 + 14 * r() }; });
    c.lineCap = 'round'; for (const b of B) { c.strokeStyle = '#2d2418'; c.lineWidth = 2.6; c.beginPath(); for (let y = 0; y < b.h; y += 12) { const x = b.x + Math.sin(y / 46 + b.p) * b.w; if (y) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); }
    for (let q = 0; q < 3; q++) for (const b of B) for (let y = 4 + q * 5; y < b.h; y += 13 + 9 * r()) { const x = b.x + Math.sin(y / 46 + b.p) * b.w + (r() - 0.5) * 34, v = r(), roux = v > 0.93; feuille(x, y, 11 + 9 * r() - 4 * y / N, (r() - 0.5) * 1.5, roux ? 28 + 14 * r() : 88 + 26 * r(), roux ? 38 : 26 + 14 * r(), (roux ? 25 : 13 + 11 * r()) + q * 3.4); }
  });
  const brin = (x0, y0, a, L, w, h, s, l, chute) => { // un brin d'herbe : large au pied, une pointe, il retombe
    const P = []; let x = x0, y = y0; for (let i = 0; i <= 12; i++) { P.push([x, y, a]); x += Math.cos(a) * L / 12; y += Math.sin(a) * L / 12; a += chute / 12; }
    const g = c.createLinearGradient(x0, y0, x, y); g.addColorStop(0, ton(h, s, l * 0.55)); g.addColorStop(0.5, ton(h, s, l)); g.addColorStop(1, ton(h - 10, s * 0.9, l * 1.3)); c.fillStyle = g;
    c.beginPath(); for (const k of [1, -1]) { const Q = k > 0 ? P : [...P].reverse(); for (const [i, q] of Q.entries()) { const t = (k > 0 ? i : 12 - i) / 12, e = w * (1 - t * t) * k; const X = q[0] - Math.sin(q[2]) * e, Y = q[1] + Math.cos(q[2]) * e; if (!i && k > 0) c.moveTo(X, Y); else c.lineTo(X, Y); } } c.fill();
  };
  case_('herbe', () => { // (le haut de la case : la lèvre ; les brins montent un peu puis retombent ; elle se raccorde de gauche à droite)
    for (let i = 0; i < 520; i++) { const f = i / 520, x = r() * N, L = 90 + 330 * r() * (0.35 + 0.65 * f), sec = r() < 0.42, a = Math.PI / 2 + (r() - 0.5) * 1.5, h = sec ? 46 + 8 * r() : 74 + 18 * r(), s = sec ? 34 : 32, l = (sec ? 38 : 22) + 14 * r(), ch = (Math.PI / 2 - a) * 0.8; for (const d of [0, x < 90 ? N : -N]) brin(x + d, 6 + 26 * r() * (1 - f), a, L, 4.4 + 3 * r(), h, s, l, ch); }
  });
  case_('fougere', () => { // (le pied en bas, au milieu : huit frondes en éventail, chacune ses folioles)
    for (let i = 0; i < 11; i++) { let a = -Math.PI / 2 + (i - 5) * 0.27 + (r() - 0.5) * 0.12, x = N / 2 + (i - 5) * 4, y = N - 8; const L = 330 + 120 * r() - Math.abs(i - 5) * 22, ch = (i - 5) * 0.012, h = 78 + 22 * r(), roux = r() < 0.25, l = 20 + 12 * r();
      for (let k = 0; k < 46; k++) { const t = k / 46, e = (6 + 62 * Math.sin(Math.PI * Math.min(1, t * 1.05 + 0.08))) * (1 - 0.5 * t); for (const s of [-1, 1]) { c.save(); c.translate(x, y); c.rotate(a + s * (1.15 - 0.35 * t)); c.fillStyle = ton(roux ? 30 : h, roux ? 42 : 34, (roux ? 27 : l) * (0.75 + 0.5 * t) * (s > 0 ? 1.12 : 0.86)); c.beginPath(); c.ellipse(e / 2, 0, e / 2, 4.2 - 1.8 * t, 0, 0, 7); c.fill(); c.restore(); } x += Math.cos(a) * L / 46; y += Math.sin(a) * L / 46; a += ch * (1 + 3 * t); } }
  });
  case_('touffe', () => { for (let i = 0; i < 260; i++) { const a = -Math.PI / 2 + (r() - 0.5) * 1.7, sec = r() < 0.6; brin(N / 2 + (r() - 0.5) * 90, N - 6, a, 170 + 300 * r(), 4.2 + 2.4 * r(), sec ? 42 + 8 * r() : 72 + 16 * r(), 34, (sec ? 40 : 24) + 14 * r(), (a + Math.PI / 2) * 0.9); } });
  const t = new THREE.CanvasTexture(cv); t.premultiplyAlpha = true; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4;
  return t;
}

let MATIERE = null;
export function matiereFeuillages() {
  if (MATIERE) return MATIERE;
  const m = MATIERE = new THREE.MeshLambertMaterial({ map: planche(), side: THREE.DoubleSide });
  m.onBeforeCompile = sh => {
    sh.uniforms.uTemps = UNI.uTemps; sh.uniforms.uNeige = UNI.uNeige; sh.uniforms.uGivre = UNI.uGivre;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSouple; uniform float uTemps; varying vec3 vNF;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvNF = normal; { float t = uTemps * 1.5 + position.x * 0.8 + position.y * 0.5; transformed += normal * ( aSouple * 0.05 * ( sin( t ) + 0.5 * sin( t * 2.3 + 1.0 ) ) ); }');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNeige, uGivre; varying vec3 vNF;')
      .replace('#include <map_fragment>', `vec4 tx = texture2D( map, vMapUv );
{ vec2 dx = dFdx( vMapUv ) * 1024.0, dy = dFdy( vMapUv ) * 1024.0; float niv = max( 0.0, 0.5 * log2( max( dot( dx, dx ), dot( dy, dy ) ) ) );
  // (plus loin, les niveaux réduits rongent la découpe : on la nourrit d'autant ; puis le bord, redressé à un pixel)
  float al = tx.a * ( 1.0 + 0.32 * niv ); if ( ( al - 0.5 ) / max( fwidth( al ), 0.02 ) + 0.5 < 0.5 ) discard;
  vec3 co = tx.rgb / max( tx.a, 0.02 ); diffuseColor.rgb *= co * co * ( 0.35 + 0.65 * co );
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.78, 0.83, 0.9 ), clamp( uNeige * 0.55 + uGivre * 0.3, 0.0, 0.8 ) * smoothstep( 0.25, 0.5, co.g + 0.25 * vNF.y ) ); }`)
      // (une feuille n'a pas d'envers : la normale donnée, celle de la touffe)
      .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal;');
  };
  m.customProgramCacheKey = () => 'feuillages';
  return m;
}

/* F : [{ g: 'lierre', x, y (le haut), l, h, s, nu(x, y) (la roche), trait }, { g: 'herbe', x, y, z, l, h, s, pente, biais },
   { g: 'fougere' | 'touffe', x, y (le pied), z, l, h, s }] ; s : vers où regarde la paroi (z). Rend les maillages par zone. */
export function feuillages(F, zoneDe, nom) {
  const Z = new Map(), rr = hasard(515);
  for (const f of F) {
    const k = zoneDe(f.x); if (!Z.has(k)) Z.set(k, { p: [], n: [], u: [], v: [], i: [] }); const M = Z.get(k), [cu, cv] = CASES[f.g];
    const mis = rr() < 0.5, S = (x, y, z, nx, ny, nz, a, b, so) => { M.p.push(x, y, z); const l = Math.hypot(nx, ny, nz); M.n.push(nx / l, ny / l, nz / l); const A = mis ? 1 - a : a; M.u.push((cu + 0.008 + 0.984 * A) / 2, 1 - (cv + 0.008 + 0.984 * b) / 2); M.v.push(so); return M.p.length / 3 - 1; };
    const nappe = (na, nb, pt) => { const I = []; for (let b = 0; b <= nb; b++) for (let a = 0; a <= na; a++) I.push(pt(a / na, b / nb)); for (let b = 0; b < nb; b++) for (let a = 0; a < na; a++) { const q = b * (na + 1) + a; M.i.push(I[q], I[q + 1], I[q + na + 2], I[q], I[q + na + 2], I[q + na + 1]); } };
    if (f.g === 'lierre') nappe(Math.max(2, Math.round(f.l / 0.7)), Math.max(2, Math.round(f.h / 0.6)), (a, b) => { const x = f.x + (a - 0.5) * f.l, y = f.y - b * f.h, bo = 0.1 * Math.sin(a * 9 + f.x) + 0.08 * Math.sin(b * 11 + f.x); return S(x, y, f.nu(x, y) + f.s * (f.trait + 0.07 + bo * 0.6), (a - 0.5) * 0.9, 0.35 + bo * 2, f.s, a, b, b * 0.4); });
    else if (f.g === 'herbe') nappe(1, 2, (a, b) => { const u = (a - 0.5) * f.l; return S(f.x + u, f.y + f.pente * u - b * f.h + 0.1 * Math.sin(b * 3), f.z + f.biais * u + f.s * (0.02 + 0.3 * Math.sin(b * 2.2)), 0, 0.8, f.s, a, b, b); });
    else for (const [i, an] of [-0.75, 0.05, 0.8].entries()) nappe(1, 1, (a, b) => { const u = (a - 0.5) * f.l * 1.5, v = (1 - b) * f.h, c = Math.cos(an), s = Math.sin(an), av = 0.45 * v + 0.05; return S(f.x + u * c, f.y + v, f.z + f.s * (av - 0.08 + Math.abs(u) * Math.abs(s) * 0.8 + 0.02 * i), u * 0.6, 0.9, f.s, a, b, (1 - b) * 0.8); });
  }
  const R = new Map();
  for (const [k, M] of Z) {
    const g = new THREE.BufferGeometry(), n = M.p.length / 3; g.setAttribute('position', new THREE.Float32BufferAttribute(M.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Int8Array.from(M.n, v => Math.round(v * 127)), 3, true)); g.setAttribute('uv', new THREE.Float32BufferAttribute(M.u, 2)); g.setAttribute('aSouple', new THREE.Float32BufferAttribute(M.v, 1));
    g.setIndex(new THREE.BufferAttribute(n < 65536 ? new Uint16Array(M.i) : new Uint32Array(M.i), 1)); g.computeBoundingBox(); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, matiereFeuillages()); m.name = nom; m.receiveShadow = true; m.castShadow = false; m.matrixAutoUpdate = false; R.set(k, m);
  }
  return R;
}
