/* L'hiver qui se voit (24/12/2026 ; Teddy : « ajoute tous les détails qui peuvent compter dans le jeu »). La météo
   (meteo.js) pose déjà le givre et la neige dans les matières ; ici, ce qui en dépend dans le monde. Fiche :
   `.claude/rules/hiver.md`.

   - Les cheminées qui fument : celles du bourg, du Vieux Bourg et des hameaux (pas celle de la maison du domaine : parvis.js),
     le matin et le soir surtout ; les sept plus proches de la caméra seulement (trois au palier faible), à moins de 95 m.
     Une réserve à elle de 96 bouffées, en instances, avec la matière des particules (le même programme, rien à compiler) :
     un appel de dessin tant qu'il y en a, aucun sinon.
   - Les traces dans la neige posée : les pas du joueur et les roues du véhicule qu'il conduit, là où la neige tient (l'herbe,
     la terre des vignes, le gravier de la cour ; pas la chaussée, que le shader laisse dégagée, ni sous un toit). Des
     bandes posées au sol, en instances, dans une réserve tournante (comme `Traces`, particules.js), qui assombrissent et
     bleuissent ce qu'elles couvrent (un mélange par multiplication) ; elles s'effacent quand la neige fond.
   - Le bonhomme de neige de la cour de l'école : seulement quand il y a de la neige au sol ; il fond avec elle.
   - Les tas de neige au pied des murs du bourg et du muret du domaine (ils montent et fondent avec la couche), les glaçons
     au bord des toits du bourg (quand la couche tient). Pas au palier faible.

   Rien ne touche au jeu : aucune collision, aucun tirage au sort du jeu (son propre tirage, `hache`). */
import * as THREE from 'three';
import { B, C, S, teinter, fusion, indexer, MAT, T, UNI } from './modeles.js';
import { sol } from './relief.js';
import { hache } from './outils.js';
import { natureSol } from './vehicules.js';
import { ETAT } from './meteo.js';

const NEIGE = '#cdd6e4', GLACE = '#dfe9f4';
const fm = new THREE.Matrix4(), fq = new THREE.Quaternion(), fp = new THREE.Vector3(), fe = new THREE.Vector3(), fc = new THREE.Color(), feu = new THREE.Euler();
const AXE = new THREE.Vector3(0.6, 1, 0.3).normalize();
const ty = (g, t) => { g.attributes.aMat.array.fill(t); return g; };
// où la neige tient assez pour y laisser une trace (modeles.js, cl_hiver : l'herbe, la terre, le gravier)
const SOLS_NEIGE = new Set(['herbe', 'vigne', 'gravier', 'terre']);

// combien les cheminées fument, d'après l'heure : le matin (de 6 h 30 à 10 h) et le soir (de 17 h à 23 h), toutes ; dans
// la journée, une sur trois ; la nuit, une sur cinq (un feu qui couve)
export function feuxA(minutes) {
  const m = ((minutes % 1440) + 1440) % 1440;
  return (m >= 390 && m < 600) || (m >= 1020 && m < 1380) ? 1 : m >= 600 && m < 1020 ? 0.34 : 0.2;
}

export function construireHiver(K) {
  const { scene, col, maisons, vieuxBourg = [], hameaux = [], toits = [], sapin, chalets = [] } = K;
  const pt = (m, lx, ly, lz) => { const co = Math.cos(m.rot), si = Math.sin(m.rot); return [m.x + lx * co + lz * si, (m.y || 0) + ly, m.z + lz * co - lx * si]; };

  /* ------------------------------------------------------------ les cheminées */
  const CHEMINEES = [];
  for (const m of maisons) if (m.chem && !m.creux) { const [x, y, z] = pt(m, ...m.chem); CHEMINEES.push({ x, y, z, q: hache(x * 0.31, z * 0.17) }); }
  // (le Vieux Bourg et les hameaux : leurs fiches donnent le faîte, pas la souche ; la fumée part du faîtage, au tiers du toit)
  for (const m of vieuxBourg) { const long = m.w >= m.d, [x, , z] = pt({ ...m, y: 0 }, long ? m.w * 0.28 : 0, 0, long ? 0 : m.d * 0.28); CHEMINEES.push({ x, y: m.faite + 0.9, z, q: hache(x * 0.31, z * 0.17) }); }
  for (const m of hameaux) { const long = m.w >= m.d, [x, , z] = pt({ ...m, y: 0 }, long ? m.w * 0.3 : 0, 0, long ? 0 : m.d * 0.3); CHEMINEES.push({ x, y: m.faite + 0.7, z, q: hache(x * 0.31, z * 0.17) }); }
  const MAX_F = 96, fumee = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), new THREE.MeshLambertMaterial({ flatShading: true }), MAX_F);
  fumee.count = 0; fumee.frustumCulled = false; fumee.visible = false; fumee.name = 'fumées des cheminées'; fumee.setColorAt(0, new THREE.Color());
  scene.add(fumee);
  const bouffees = [];
  for (let i = 0; i < MAX_F; i++) bouffees.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, vie: 0, v0: 1, s: 1, r: 0, c: 0 });
  let nF = 0, tChoix = 0, tEmet = 0, tour = 0, actives = [], nActives = 7;

  /* ------------------------------------------------------------ les traces dans la neige */
  const MAX_T = 420, TEINTE = new THREE.Color(0.7, 0.76, 0.9), BLANC = new THREE.Color(1, 1, 1);
  const traces = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false, blending: THREE.MultiplyBlending, fog: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), MAX_T);
  traces.frustumCulled = false; traces.renderOrder = 1; traces.count = 0; traces.visible = false; traces.name = 'traces dans la neige';
  scene.add(traces);
  let nT = 0, cote = 1;
  const der = [null, null];
  const sousToit = (x, z) => { for (const t of toits) if (x > t.x0 && x < t.x1 && z > t.z0 && z < t.z1) return true; return false; };
  const neigeSous = (x, z, y) => UNI.uNeige.value >= 0.5 && SOLS_NEIGE.has(natureSol(x, z, col, y)) && !sousToit(x, z);
  const bande = (x, y, z, cap, pente, l, L) => {
    const i = nT++ % MAX_T;
    fm.compose(fp.set(x, y + 0.06, z), fq.setFromEuler(feu.set(pente, cap, 0, 'YXZ')), fe.set(l, 1, L));
    traces.setMatrixAt(i, fm);
    traces.instanceMatrix.addUpdateRange(i * 16, 16); traces.instanceMatrix.needsUpdate = true;
    traces.count = Math.min(nT, MAX_T); traces.visible = true;
  };

  /* ------------------------------------------------------------ le bonhomme de neige (la cour de l'école) */
  const BONHOMME = { x: 115.8, z: -38.2 };
  const TAS = [];
  {
    const L = TAS, X = BONHOMME.x, Z = BONHOMME.z, Y = sol(X, Z), i0 = TAS.length, N2 = '#dbe3ee', noir = '#1d1d20', fl = (x0, y0, z0, x1, y1, z1, r, c) => { const g = new THREE.CylinderGeometry(r, r, 1, 4, 1, true); const d = new THREE.Vector3(x1 - x0, y1 - y0, z1 - z0), l = d.length(); g.scale(1, l, 1); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return teinter(g, c); };
    L.push(S(0.46, N2, 0, 0.38, 0, 1, 0.9, 1, 1), S(0.33, N2, 0, 0.98, 0, 1, 0.92, 1, 1), S(0.23, N2, 0, 1.42, 0, 1, 1, 1, 1));
    // la carotte, les yeux et les boutons de charbon, le sourire
    L.push(ty(C(0, 0.04, 0.22, 5, '#e0762a', -0.3, 1.42, 0, 'x'), T.lisse));
    for (const dz of [-0.08, 0.08]) L.push(B(0.04, 0.045, 0.045, noir, -0.2, 1.5, dz));
    for (const [y, r] of [[1.1, 0.31], [0.95, 0.335], [0.55, 0.44]]) L.push(B(0.04, 0.05, 0.05, noir, -r, y, 0));
    for (const dz of [-0.07, -0.035, 0, 0.035, 0.07]) L.push(B(0.03, 0.025, 0.025, noir, -0.205, 1.35 + Math.abs(dz) * 0.5, dz));
    // l'écharpe rouge et son pan, le vieux seau sur la tête, les bras de bois
    L.push(ty(C(0.25, 0.27, 0.09, 8, '#b81f2a', 0, 1.24, 0), T.lisse), B(0.04, 0.3, 0.09, '#b81f2a', -0.24, 1.1, 0.1));
    L.push(ty(C(0.15, 0.19, 0.22, 8, '#5d6770', 0, 1.7, 0.02), T.lisse));
    L.push(fl(0, 1.05, 0.28, 0.08, 1.32, 0.78, 0.018, '#4a3424'), fl(0.06, 1.25, 0.66, 0.02, 1.42, 0.76, 0.012, '#4a3424'), fl(0, 1.05, -0.28, -0.1, 0.9, -0.76, 0.018, '#4a3424'), fl(-0.07, 0.95, -0.6, -0.18, 1.0, -0.72, 0.012, '#4a3424'));
    for (let i = i0; i < L.length; i++) L[i].translate(X, Y, Z);
  }

  /* ------------------------------------------------------------ les tas de neige, les glaçons */
  const tas = (x, z, lx, lz, h) => { if (Math.abs(sol(x, z)) > 0.03) return; TAS.push(ty(S(0.5, NEIGE, x, 0, z, lx, h, lz, 0), T.lisse)); };
  for (const m of maisons) {
    const bourg = m.x > 20 && m.x < 190 && m.z > -100 && m.z < 30 && m.y === 0;
    if (!bourg) continue;
    const h = k => hache(m.x * 0.43 + k * 1.9, m.z * 0.29 - k * 0.7), tourne = Math.abs(Math.sin(m.rot)) > 0.5;
    // au pied de la façade, entre la porte et les angles (pas devant une boutique : le commerçant a balayé)
    if (!m.vitrine) for (let k = 0; k < 3; k++) {
      const lx = -m.w / 2 + 0.9 + (m.w - 1.8) * (k + h(k)) / 3;
      if (Math.abs(lx - m.xp) < 1.5) continue;
      const [x, , z] = pt(m, lx, 0, m.d / 2 + 0.2), l = 1.2 + 1.4 * h(k + 5), e = 0.55 + 0.3 * h(k + 9);
      tas(x, z, tourne ? e : l, tourne ? l : e, 0.45 + 0.35 * h(k + 3));
    }
  }
  if (sapin) for (const [dx, dz] of [[-1.6, 0.5], [1.65, -0.3], [0.3, 1.65], [-0.4, -1.65]]) tas(sapin.x + dx, sapin.z + dz, 1.5 - Math.abs(dx) * 0.4, 1.5 - Math.abs(dz) * 0.4, 0.5);
  for (const ch of chalets) for (const s of [-1, 1]) tas(ch.x + s * 1.75, ch.z + 0.2, 0.7, 1.8, 0.6);
  for (let k = 0; k < 9; k++) { const x = k < 4 ? -111 + k * 4.6 + hache(k, 3) : -84 + (k - 4) * 4.4 + hache(k, 7), s = k % 2 ? 1 : -1; tas(x, -33.5 + s * 0.42, 2.2 + hache(k, 1), 0.6, 0.5 + 0.3 * hache(k, 2)); }
  for (const [x, z] of [[78.5, -32], [111.5, -32], [78.5, -60.5], [111.5, -60.5], [86, -58.9], [104, -58.9]]) tas(x + 0.15, z - 0.2, 1.1, 0.9, 0.4);
  const monter = (L, nom) => {
    if (!L.length) return null;
    const m = new THREE.Mesh(indexer(fusion(L), true), MAT);
    m.geometry.computeBoundingBox(); m.receiveShadow = true; m.matrixAutoUpdate = false; m.visible = false; m.name = nom;
    scene.add(m);
    return m;
  };
  // (un seul maillage pour le bonhomme et les tas : posés sur le sol plat, y = 0, leur hauteur suit la couche)
  const congeres = monter(TAS, 'neige posée (bonhomme, tas)'), bonhomme = congeres;
  let kTas = -1, faible = false, tNeige = 0;

  return {
    lieux: { cheminees: CHEMINEES, bonhomme: BONHOMME },
    fumee, traces, bonhomme, congeres, feuxA,
    get nFumee() { return nF; }, get nTraces() { return Math.min(nT, MAX_T); }, get actives() { return actives; },
    regler(q) { faible = q.nom === 'faible'; nActives = faible ? 3 : 7; },
    neigeSous,
    // un pas du joueur en (x, z), cap h : l'empreinte d'un pied, à gauche puis à droite. Rend vrai s'il est dans la neige
    // (le son du pas : main.js)
    pas(x, z, h, y) {
      if (!neigeSous(x, z, y)) return false;
      cote = -cote;
      const px = x + Math.cos(h) * 0.1 * cote, pz = z - Math.sin(h) * 0.1 * cote;
      bande(px, sol(px, pz, y), pz, h, 0, 0.13, 0.29);
      return true;
    },
    // les deux roues arrière du véhicule conduit (tr : sa physique, pos, h, d ; particules.js, derapage) : une bande depuis
    // leur dernier point
    roues(tr, large = 0.24) {
      const D = tr.d || {}, fx = Math.sin(tr.h), fz = Math.cos(tr.h), zr = D.zAr ?? -0.9, xr = D.xAr ?? 0.98;
      for (let k = 0; k < 2; k++) {
        const s = k ? -1 : 1, x = tr.pos.x + fx * zr + fz * xr * s, z = tr.pos.z + fz * zr - fx * xr * s, d = der[k];
        if (!neigeSous(x, z, tr.pos.y)) { der[k] = null; continue; }
        const y = sol(x, z, tr.pos.y);
        if (!d) { der[k] = { x, y, z }; continue; }
        const dx = x - d.x, dz = z - d.z, L = Math.hypot(dx, dz);
        if (L < 0.35) continue;
        if (L < 3) bande((x + d.x) / 2, (y + d.y) / 2, (z + d.z) / 2, Math.atan2(dx, dz), -Math.atan2(y - d.y, L), large, L + 0.04);
        d.x = x; d.y = y; d.z = z;
      }
    },
    lever() { der[0] = der[1] = null; },
    // À chaque image. c : { camera, minutes, dedans }
    maj(dt, c) {
      const cam = c.camera.position, neige = ETAT.neige, dehors = !c.dedans;
      // la neige au sol : les traces pâlissent avec elle (effacées quand il n'y en a plus), le bonhomme et les tas fondent
      tNeige -= dt;
      if (tNeige <= 0) {
        tNeige = 0.5;
        const k = neige > 0.05 ? Math.min(1, 0.2 + neige * 1.1) : 0;
        if (nT) { if (neige <= 0.02) { nT = 0; traces.count = 0; traces.visible = false; der[0] = der[1] = null; } else traces.material.color.copy(BLANC).lerp(TEINTE, Math.min(1, UNI.uNeige.value * 1.2)); }
        const kt = Math.round(k * 40) / 40;
        if (congeres && kt !== kTas) { kTas = kt; congeres.scale.set(1, Math.max(0.001, kt), 1); congeres.updateMatrix(); }
        if (congeres) congeres.visible = dehors && kt > 0 && cam.x > -170 && cam.x < 250 && cam.z > -160 && cam.z < 90;
      }
      traces.visible = dehors && nT > 0;
      // les cheminées : les plus proches, choisies toutes les secondes et demie
      if (!dehors) { if (nF) { nF = 0; fumee.count = 0; fumee.visible = false; } return; }
      tChoix -= dt;
      if (tChoix <= 0) {
        tChoix = 1.5;
        const f = feuxA(c.minutes), l = [];
        for (const ch of CHEMINEES) { if (ch.q >= f) continue; const d = Math.abs(ch.x - cam.x) + Math.abs(ch.z - cam.z); if (d < 95) { ch.d = d; l.push(ch); } }
        l.sort((a, b) => a.d - b.d); l.length = Math.min(l.length, nActives); actives = l;
      }
      tEmet += dt;
      while (tEmet > 0.085 && actives.length) {
        tEmet -= 0.085;
        const ch = actives[tour++ % actives.length];
        if (nF < MAX_F) {
          const p = bouffees[nF++], a = hache(tour * 1.37, ch.x), b = hache(tour * 0.71, ch.z);
          p.x = ch.x + (a - 0.5) * 0.12; p.y = ch.y; p.z = ch.z + (b - 0.5) * 0.12;
          p.vx = 0.2 + a * 0.16; p.vy = 0.55 + b * 0.2; p.vz = 0.05 + (a + b) * 0.05; p.vie = p.v0 = 4.6 + a * 1.2; p.s = 1.5 + b * 0.9; p.r = a * 6; p.c = b < 0.5 ? 0xa9a5a0 : 0xc2beb8;
        }
      }
      if (!actives.length) tEmet = 0;
      let n = 0;
      for (let i = 0; i < nF; i++) {
        const p = bouffees[i];
        p.vie -= dt;
        if (p.vie <= 0) continue;
        const f = 1 - p.vie / p.v0;
        p.vx += dt * 0.05; p.x += p.vx * dt; p.y += p.vy * dt * (1 - 0.45 * f); p.z += p.vz * dt; p.r += dt * 0.9;
        const k = p.s * (0.45 + f * 1.7) * Math.min(1, (1 - f) * 3.2, f * 9 + 0.25);
        fm.compose(fp.set(p.x, p.y, p.z), fq.setFromAxisAngle(AXE, p.r), fe.set(k, k, k));
        fumee.setMatrixAt(n, fm); fumee.setColorAt(n, fc.setHex(p.c));
        if (i !== n) { bouffees[i] = bouffees[n]; bouffees[n] = p; }
        n++;
      }
      if (n) {
        fumee.instanceMatrix.clearUpdateRanges(); fumee.instanceColor.clearUpdateRanges();
        fumee.instanceMatrix.addUpdateRange(0, n * 16); fumee.instanceColor.addUpdateRange(0, n * 3);
        fumee.instanceMatrix.needsUpdate = true; fumee.instanceColor.needsUpdate = true;
      }
      nF = n; fumee.count = n; fumee.visible = n > 0;
    },
  };
}
