// La nationale (Teddy, 29/12/2026 : « il faut que les routes aillent jusqu'au bout en version nationales avec du paysage et
// quand on arrive au bout ça fait une cinématique qui nous fait arriver dans l'autre sens. [...] Les maisons se rarifient au
// bout des routes. »). La départementale, des deux côtés du pays, passé la dernière rue : son axe, son profil, le terrain de
// ses deux bandes sont dans relief.js (NATIONALE, zRN, yRN, BANDES). Ici, tout ce qu'on y voit :
//
// - le terrain des bandes : la chaussée (une maille de la grille, l'enrobé même), l'accotement, le fossé, les prés, puis les
//   champs d'hiver en lanières qui suivent la route ; le marquage (les rives, l'axe en tirets, continu dans les courbes et
//   sur la crête, les tirets serrés qui l'annoncent) ;
// - l'équipement : les bornes (tête rouge), les balises des courbes et leurs catadioptres, les glissières, les panneaux
//   (direction, entrée et sortie d'agglomération à l'est, virages, 80), la ligne électrique sur poteaux de béton ;
// - le paysage : les platanes d'alignement, les vignes sur les versants, les haies, les bosquets, les peupliers, un château
//   d'eau à l'ouest ; trois maisons de plus en plus espacées de chaque côté, puis une ferme seule, puis plus rien ;
// - la cinématique du bout (Bout, plus bas) : le véhicule part vers la crête, fondu, il revient dans l'autre sens.
//
// Rang 19 du registre du mobilier. Son propre tirage au sort. Les villes des panneaux sont inventées (NATIONALE_T, textes.js).
import * as THREE from 'three';
import { B, C, S, teinter, fusion, deplacer, tournerY, indexer, T, MAT, MAT_SOL, MAT_VENT, lignesFil } from './modeles.js';
import { Atelier } from './engins.js';
import { NATIONALE as N, BANDES, SOLS_NAT, PLATS_N, zRN, yRN, demiRN, courbureRN, fosseN, ecartRN, terrain, zLevee, ACCES_N } from './relief.js';
import { hasard, hache, angle, borne } from './outils.js';
import { lod } from './lod.js';
import { renversable, lier } from './mobilier.js';
import { outilsQuartier } from './faubourgs.js';
import { arbreHiver, Ramures } from './arbres.js';
import { NATIONALE_T } from './textes.js';

const ROUTE = '#55575f', LIGNE = '#ece6d4', GRAV = '#c9b993', HERBE = '#87994c', FOSSE = '#74853f', GALVA = '#b7bcc2', TERRE = '#7a5c3f', FER = '#8d9196';
const TUF = '#ebe0c6', MO = '#cdbf9f', APPUI = '#d9cdb2', HAIE = '#5d5f3a', HAIE2 = '#6b6440', BETON = '#b9b4a8';
const CHAMPS = ['#93a84e', '#8a6a48', '#a9a24f', '#7d9146', '#b7a262', '#8a6a48', '#56713d', '#93a84e']; // (l'hiver : blés levés, labours, chaumes, prés)
const CHAMPS_G = ['#c9b46a', '#93a84e', '#d8a83c', '#b86b32', '#7d9146', '#8a6a48', '#56713d', '#a9a24f']; // (ceux de monde.js)
// les morceaux d'un côté : quatre, de la ville vers la crête (élagués hors champ, chacun sa silhouette)
const TRANCHES = [240, 385, 530, 680, 900];
const tranche = x => { const a = Math.abs(x); let i = 0; while (i < 3 && a > TRANCHES[i + 1]) i++; return i + (x > 0 ? 4 : 0); };

/* ---------------------------------------------------------------- les vignes, les maisons, les champs : où
   [x0, x1, côté (1 : au sud), de l'axe (m), profondeur, cépage] */
const VIGNES_N = [[-305, -266, 1, 17, 34, 'chenin'], [-390, -344, -1, 16, 30, 'cabernet'], [-476, -432, 1, 18, 38, 'chenin'], [-655, -612, 1, 18, 34, 'cabernet'],
  [404, 436, -1, 17, 30, 'chenin'], [424, 474, 1, 18, 34, 'cabernet'], [572, 622, -1, 17, 40, 'chenin']];

const plaque = (fond, encre, bord) => (l1, l2) => (c, W, H) => {
  c.fillStyle = fond; c.fillRect(0, 0, W, H); c.strokeStyle = bord; c.lineWidth = H * 0.05; c.strokeRect(H * 0.06, H * 0.06, W - H * 0.12, H - H * 0.12);
  c.fillStyle = encre; c.textAlign = 'center'; c.textBaseline = 'middle';
  const L = l2 ? [l1, l2] : [l1];
  L.forEach((t, i) => { let p = H * (l2 ? 0.32 : 0.46); c.font = `bold ${p}px Arial, sans-serif`; const w = c.measureText(t).width; if (w > W * 0.86) { p *= W * 0.86 / w; c.font = `bold ${p}px Arial, sans-serif`; } c.fillText(t, W / 2, H * (l2 ? 0.32 + i * 0.37 : 0.53)); });
};
const BLANCHE = plaque('#ffffff', '#1d1d1d', '#1d1d1d'), VERTE = plaque('#1c6b45', '#ffffff', '#ffffff');
const AGGLO = barre => (c, W, H) => {
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c8202a'; c.lineWidth = H * 0.13; c.strokeRect(H * 0.085, H * 0.085, W - H * 0.17, H - H * 0.17);
  c.fillStyle = '#1d1d1d'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${H * 0.5}px Arial, sans-serif`; c.fillText('LE BOURG', W / 2, H * 0.54);
  if (barre) { c.strokeStyle = '#c8202a'; c.lineWidth = H * 0.13; c.beginPath(); c.moveTo(W * 0.06, H * 0.94); c.lineTo(W * 0.94, H * 0.06); c.stroke(); }
};
const ROND80 = (c, W, H) => { c.clearRect(0, 0, W, H); c.beginPath(); c.arc(W / 2, H / 2, W / 2 - 3, 0, 7); c.fillStyle = '#c8202a'; c.fill(); c.beginPath(); c.arc(W / 2, H / 2, W * 0.38, 0, 7); c.fillStyle = '#fff'; c.fill(); c.fillStyle = '#111'; c.font = `bold ${H * 0.42}px Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('80', W / 2, H * 0.53); };
const VIRAGE = droite => (c, W, H) => {
  c.clearRect(0, 0, W, H); const tri = (k, f) => { c.beginPath(); const y0 = H * 0.04 + k * H, y1 = H * 0.94 - k * H * 0.55, m = k * W * 0.92; c.moveTo(W / 2, y0); c.lineTo(W * 0.98 - m, y1); c.lineTo(W * 0.02 + m, y1); c.closePath(); c.fillStyle = f; c.fill(); };
  tri(0, '#c8202a'); tri(0.13, '#ffffff'); c.save(); if (!droite) { c.translate(W, 0); c.scale(-1, 1); }
  c.strokeStyle = '#111'; c.lineWidth = W * 0.075; c.beginPath(); c.moveTo(W * 0.42, H * 0.8); c.quadraticCurveTo(W * 0.42, H * 0.58, W * 0.54, H * 0.5); c.stroke(); c.fillStyle = '#111'; c.beginPath(); c.moveTo(W * 0.64, H * 0.42); c.lineTo(W * 0.6, H * 0.6); c.lineTo(W * 0.47, H * 0.44); c.closePath(); c.fill(); c.restore();
};
const BORNE = n => (c, W, H) => { c.fillStyle = '#f1ece2'; c.fillRect(0, 0, W, H); c.fillStyle = '#b8202a'; c.fillRect(0, 0, W, H * 0.34); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${H * 0.25}px Arial, sans-serif`; c.fillText('N', W / 2, H * 0.19); c.fillStyle = '#1d1d1d'; c.font = `bold ${H * 0.3}px Arial, sans-serif`; c.fillText(String(n), W / 2, H * 0.64); };

/* ---------------------------------------------------------------- le terrain des deux bandes */
function terrainBandes(scene, ORDRE) {
  const cc = new THREE.Color(), blocs = [];
  const nor = (x, z) => { const p = terrain(x + 2.5, z) - terrain(x - 2.5, z), q = terrain(x, z + 1.6) - terrain(x, z - 1.6), a = -p / 5, b = -q / 3.2, l = Math.hypot(a, 1, b); return [a / l, 1 / l, b / l]; };
  for (const Bd of BANDES) {
    const { X, Z, H, nc, nl, route } = Bd, NO = new Float32Array(nc * nl * 3);
    for (let c = 0; c < nc; c++) for (let k = 0; k < nl; k++) { const n = nor(borne(X[c], -847, 847), Z[c * nl + k]); NO.set(n, (c * nl + k) * 3); }
    // (la chaussée : la normale de sa pente, pas celle des bas-côtés)
    for (let c = 0; c < nc; c++) for (const k of [route, route + 1]) { const x = X[c], p = (yRN(x + 1) - yRN(x - 1)) / 2, l = Math.hypot(p, 1); NO.set([-p / l, 1 / l, 0], (c * nl + k) * 3); }
    const lots = new Map();
    for (let c = 0; c < nc - 1; c++) for (let k = 0; k < nl - 1; k++) {
      const a = c * nl + k, b = a + nl, x = (X[c] + X[c + 1]) / 2, z = (Z[a] + Z[a + 1] + Z[b] + Z[b + 1]) / 4, d = Math.abs(k - route), cote = z > zRN(x) ? 1 : -1;
      let coul, ty, dur = false;
      if (d === 0) { coul = ROUTE; ty = Math.abs(x) > (x > 0 ? 392 : 259) ? T.enrobe : T.asphalte; dur = true; } // (l'enrobé de la ville a ses bandes de roulement le long de z = 10, modeles.js : cl_route ; là où l'axe s'en écarte, l'enrobé neuf)
      else if (d === 1) { coul = GRAV; ty = T.gravier; }
      else if (d === 2 || d === 3) { coul = FOSSE; ty = T.herbe; }
      else if (d <= 6) { coul = HERBE; ty = T.herbe; }
      else if (PLATS_N.some(([px, pz, u, v]) => Math.abs(x - px) < u + 4 && Math.abs(z - pz) < v + 5)) { coul = HERBE; ty = T.herbe; }
      else if (VIGNES_N.some(([x0, x1, s, d0, pr]) => s === cote && x > x0 && x < x1 && Math.abs(z - zRN(x)) > d0 - 3 && Math.abs(z - zRN(x)) < d0 + pr + 4)) { coul = TERRE; ty = T.terre; }
      else if ((x > 0 ? x - N.E : N.O - x) < 42) { // (à la jointure, les champs du grand terrain : monde.js)
        if (Math.abs(z - 10) < 22) { coul = HERBE; ty = T.herbe; } else { coul = CHAMPS_G[Math.floor(hache(Math.floor(x / 55) + 7, Math.floor(z / 48) - 3) * 8)]; ty = T.champ; }
      } else {
        // (les champs : des lanières le long de la route, de 45 à 90 m, deux ou trois dans la profondeur du versant)
        const q = Math.floor((d - 7) / 4), i = Math.floor((Math.abs(x) + 23 * q + (cote > 0 ? 11 : 0)) / (52 + 14 * q));
        coul = CHAMPS[Math.floor(hache(i * 3 + (x > 0 ? 40 : 7), q * 5 + (cote > 0 ? 3 : 90)) * CHAMPS.length)]; ty = T.champ;
      }
      const cle = tranche(x) + (dur ? 'r' : 's');
      let L = lots.get(cle); if (!L) lots.set(cle, L = { dur, pos: [], nor: [], cols: [], types: [] });
      cc.set(coul);
      const som = i => { const ci = Math.floor(i / nl), ki = i % nl, bord = ki === 0 || ki === nl - 1 || (ci === 0 && Bd.cote === 'E') || (ci === nc - 1 && Bd.cote === 'O'); L.pos.push(X[ci], H[i] - (bord && !dur ? 0.02 : 0), Z[i]); L.nor.push(NO[i * 3], NO[i * 3 + 1], NO[i * 3 + 2]); L.cols.push(cc.r, cc.g, cc.b); L.types.push(ty); };
      som(a); som(a + 1); som(b); som(a + 1); som(b + 1); som(b);
    }
    for (const L of lots.values()) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(L.pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(L.cols, 3)); g.setAttribute('aMat', new THREE.Float32BufferAttribute(L.types, 1)); g.setAttribute('normal', new THREE.Float32BufferAttribute(L.nor, 3)); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, L.dur ? MAT : MAT_SOL); m.receiveShadow = true; m.renderOrder = ORDRE.sol; m.name = L.dur ? 'nationale : la chaussée' : 'terrain'; m.matrixAutoUpdate = false; scene.add(m); blocs.push(m);
    }
  }
  return blocs;
}

export function* construireNationale(K) {
  const { scene, atlas, plan, col, plusTard, ORDRE, vignes, PAL, porteurs, porteur, contact } = K;
  const lieux = { maisons: [], garees: [], flaques: [], mobilier: [], fenetres: [], reperes: [], noms: NATIONALE_T.noms, arbres: 0, logis: [] };
  const O = outilsQuartier(K, { rang: 19, graine: 291226, sols: SOLS_NAT, lieux, vie: {} });
  const { rr, zone, ouvrir, repere, mailler, boite, poserLogis, neuf, fil, feuillage, bois } = O;
  const ZONES = Array.from({ length: 8 }, (_, i) => zone('La nationale, ' + (i < 4 ? 'ouest' : 'est') + ' ' + (i % 4 + 1)));
  let H = null; const aller = x => (H = ouvrir(ZONES[tranche(x)], tranche(x)));
  // un point de la route : à v mètres de l'axe (vers le sud), en travers ; le cap de la route vers l'est
  const pente = x => (zRN(x + 1) - zRN(x - 1)) / 2;
  const P = (x, v) => { const p = pente(x), l = Math.sqrt(1 + p * p); return [x - v * p / l, zRN(x) + v / l]; };
  const cap = x => Math.atan2(1, pente(x));
  yield;
  const blocs = terrainBandes(scene, ORDRE);

  /* -- le marquage : posé 1 cm au-dessus de la maille de la chaussée, coupé à chaque colonne (il en suit les plis) */
  yield;
  {
    const lots = Array.from({ length: 8 }, () => new Atelier());
    for (const Bd of BANDES) {
      const { X } = Bd, s0 = X[0], pas = Bd.pas, zC = x => { const c = borne(Math.floor((x - s0) / pas), 0, X.length - 2), t = (x - X[c]) / pas; return t; };
      const enX = (x, v) => { const c = borne(Math.floor((x - s0) / pas), 0, X.length - 2), t = (x - X[c]) / pas, q = xx => { const p = pente(xx); return zRN(xx) + v(xx) * Math.sqrt(1 + p * p); }; return [x, yRN(X[c]) + (yRN(X[c + 1]) - yRN(X[c])) * t + 0.012, q(X[c]) + (q(X[c + 1]) - q(X[c])) * t]; };
      const trait = (x0, x1, v, l) => {
        const cs = [x0]; for (let c = 0; c < X.length; c++) if (X[c] > x0 + 0.02 && X[c] < x1 - 0.02) cs.push(X[c]); cs.push(x1);
        for (let i = 0; i < cs.length - 1; i++) { const a = cs[i], b = cs[i + 1], e = 1e-4, at = lots[tranche((a + b) / 2)]; at.quad(enX(a + e, x => v(x) - l / 2), enX(b - e, x => v(x) - l / 2), enX(b - e, x => v(x) + l / 2), enX(a + e, x => v(x) + l / 2), LIGNE, T.peinture, [0, 1, 0]); }
      };
      const [xa, xb] = Bd.cote === 'O' ? [-849, N.O] : [N.E, 849];
      // (les rives : de 3,15 m, comme en ville, à 3,6 m, la bande dérasée au-delà)
      const rive = s => x => s * (demiRN(x) - 0.35 - 0.65 * (demiRN(x) - 3.5) / (N.demi - 3.5));
      for (const s of [-1, 1]) trait(xa, xb, rive(s), 0.18);
      // l'axe : continu dans les courbes et avant la crête ; 60 m avant, des tirets serrés ; ailleurs 3 m tous les 9 m, comme en ville
      const cont = x => Math.abs(courbureRN(x)) > 0.0021 || Math.abs(x) > N.crete - 95, annonce = x => cont(x - 34) || cont(x + 34) || cont(x - 17) || cont(x + 17);
      for (let x = Math.ceil(xa / 9) * 9; x < xb - 9; x += 9) {
        if (cont(x + 4.5)) trait(x, x + 9, () => 0, 0.16);
        else if (annonce(x + 4.5)) for (const k of [0, 4.5]) trait(x + k, x + k + 3, () => 0, 0.16);
        else trait(x - 1.5 + 1.5, x + 3, () => 0, 0.16);
      }
    }
    lots.forEach((at, i) => { const G = at.geos(); if (!G.length) return; const m = new THREE.Mesh(indexer(fusion(G), true), MAT); m.receiveShadow = true; m.renderOrder = ORDRE.sol; m.name = 'nationale : marquage ' + i; m.matrixAutoUpdate = false; m.geometry.computeBoundingBox(); scene.add(m); lod.ajouter(m, { taille: 0.42, boite: m.geometry.boundingBox }); });
  }

  /* -- les arbres : par tranche, le bois (son ombre), les branches de près, l'enveloppe des rameaux ; ils arrêtent */
  const bosquet = Array.from({ length: 8 }, () => ({ gros: [], moyens: [], ram: new Ramures() }));
  const libreA = (x, z, m = 0) => !PLATS_N.some(([px, pz, a, b]) => Math.abs(x - px) < a + 1 + m && Math.abs(z - pz) < b + 1 + m) && !ACCES_N.some(([a, s]) => Math.abs(x - a) < 5 + m && (z - zRN(a)) * s > 0 && Math.abs(z - zRN(a)) < 60 && PLATS_N.some(p => p[0] === a && Math.abs(z - zRN(a)) < Math.abs(p[1] - zRN(a))))
    && !VIGNES_N.some(([x0, x1, s, d0, pr]) => x > x0 - 2 && x < x1 + 2 && (z - zRN(x)) * s > d0 - 2 && (z - zRN(x)) * s < d0 + pr + 3);
  const arbre = (esp, x, z, h, o = {}) => {
    if (!libreA(x, z, 1.5) || Math.abs(ecartRN(x, z)) < demiRN(x) + 3) return;
    const y = terrain(x, z), g = bosquet[tranche(x)], a = arbreHiver(esp, x, y - 0.08, z, h, { loin: true, ...o });
    g.gros.push(a.gros); if (a.moyens) g.moyens.push(a.moyens); g.ram.ajouter(a.couronne); lieux.arbres++;
    boite(x - 0.35, z - 0.35, x + 0.35, z + 0.35);
    plan.push({ t: 'a', x, z, r: h * 0.18 });
  };
  // les platanes d'alignement, au-delà du fossé, des deux côtés ; une dent creuse de temps en temps
  yield;
  for (const [a, b] of [[-404, -262], [-598, -500], [368, 498], [585, 668]]) for (let x = a; x <= b; x += 13) for (const s of [-1, 1]) {
    if (rr() < 0.09 || ACCES_N.some(([q, c]) => c === s && Math.abs(q - x) < 5.5)) continue;
    const [px, pz] = P(x + (rr() - 0.5), s * 10.6); arbre('platane', px, pz, 10.5 + rr() * 2, { R: 3.6 + rr() * 0.6, loin: false }); // (au bord de la route : leurs branches fines aussi)
  }
  // un rideau de peupliers (le bas d'un pré), des bosquets sur les versants, des arbres seuls dans les champs
  yield;
  for (let k = 0; k < 11; k++) { const x = -520 + k * 6.4; arbre('peuplier', x, zRN(x) - 26 - k * 0.5, 13 + rr() * 3, { R: 1.7 }); }
  for (let k = 0; k < 9; k++) { const x = 486 + k * 6.4; arbre('peuplier', x, zRN(x) + 24 + k * 0.4, 12.5 + rr() * 3, { R: 1.7 }); }
  yield;
  for (const [x, v, n, r] of [[-335, 66, 9, 13], [-430, -62, 9, 13], [-560, 58, 10, 15], [-700, -48, 11, 14], [-742, 40, 9, 12], [-800, -30, 8, 11], [-806, 30, 8, 11], [402, 62, 8, 12], [470, -56, 9, 12], [560, 92, 9, 13], [650, 56, 10, 14], [716, -44, 10, 13], [742, 38, 9, 12], [806, -30, 8, 11], [800, 30, 8, 11]])
    for (let k = 0; k < n; k++) { const a = rr() * 6.283, q = Math.sqrt(rr()) * r, px = x + Math.cos(a) * q * 1.4, pz = zRN(x) + v + Math.sin(a) * q; if (Math.abs(ecartRN(px, pz)) > 15 && pz > N.z0 + 2 && pz < N.z1 - 2 && Math.abs(px) < 846) arbre(rr() < 0.3 ? 'charme' : 'chene', px, pz, 7.5 + rr() * 4); }
  yield;
  for (const [x, v] of [[-355, 30], [-455, -34], [-540, 34], [-625, -30], [-675, 27], [452, -31], [520, -38], [604, 40], [684, -26], [700, 24]]) arbre('chene', x, zRN(x) + v, 9.5 + rr() * 2, { R: 3.8 });

  /* -- les haies : le long des champs, et en travers, entre deux lanières ; des buissons serrés, bruns et verts */
  const haie = (pts, h = 1.5) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 2.6)), rot = Math.atan2(x1 - x0, z1 - z0);
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; if (!libreA(x, z, 0.5) || rr() < 0.05) continue;
        aller(x); const hh = h * (0.8 + rr() * 0.45), y = terrain(x, z), c = rr() < 0.5 ? HAIE : HAIE2, l = L / n + 0.5;
        const p = (terrain(x + Math.sin(rot) * 1.3, z + Math.cos(rot) * 1.3) - terrain(x - Math.sin(rot) * 1.3, z - Math.cos(rot) * 1.3)) / 2.6;
        // (des touffes serrées, chacune sa taille : trois par longueur, une plus haute de temps en temps)
        for (const u of [-0.34, 0, 0.34]) { const r = 0.62 + rr() * 0.2, h1 = hh * (0.82 + rr() * 0.3), g = feuillage(S(1, c, (rr() - 0.5) * 0.2, h1 * 0.42, u * l, r, h1 * 0.6, l * 0.3, 1), c), q = g.attributes.position.array, s0 = rr() * 40; for (let j = 0; j < q.length; j += 3) { const n = 0.86 + 0.3 * hache(Math.round(q[j] * 40) + s0, Math.round(q[j + 1] * 40) * 7 + Math.round(q[j + 2] * 40)); q[j] *= n; q[j + 1] = q[j + 1] * n + q[j + 2] * p; q[j + 2] *= n; } tournerY(g, rot); deplacer(g, x, y, z); H.G.push(g); } // (chaque sommet tiré un peu : un buisson, pas une boule taillée)
        { const g = B(1.0, hh, l, c, 0, hh / 2, 0), q = g.attributes.position.array; for (let j = 0; j < q.length; j += 3) q[j + 1] += q[j + 2] * p; tournerY(g, rot); deplacer(g, x, y, z); H.LO.push(teinter(g, c, T.feuillage)); }
        const ex = Math.abs(Math.sin(rot)) * l / 2 + 0.45, ez = Math.abs(Math.cos(rot)) * l / 2 + 0.45; boite(x - ex, z - ez, x + ex, z + ez);
      }
    }
  };
  const long = (x0, x1, v) => { const L = []; for (let x = x0; x < x1 + 0.1; x += (x1 - x0) / Math.max(1, Math.round((x1 - x0) / 10))) L.push([x, zRN(x) + v]); return L; };
  haie(long(-345, -322, -17)); haie(long(-428, -405, 20)); haie(long(-600, -520, 19), 1.7); haie(long(-600, -545, -20)); haie(long(-690, -664, -18));
  yield;
  haie(long(476, 505, -18)); haie(long(560, 640, 20), 1.7); haie(long(630, 668, -18)); haie(long(362, 380, 15));
  yield;
  for (const [x, v0, v1] of [[-342, 18, 60], [-428, 20, 62], [-482, 18, 66], [-520, -21, -60], [-600, 20, 58], [-600, -20, -52], [-664, -18, -52], [398, -48, -18], [480, 20, 60], [560, -20, -54], [640, 20, 62], [630, -18, -50]]) haie([[x, zRN(x) + v0], [x + 2, zRN(x) + (v0 + v1) / 2], [x, zRN(x) + v1]]);

  /* -- les vignes des versants : les travées du pays (monde.js), en instances, posées sur la pente */
  yield;
  VIGNES_N.forEach(vigneN);
  function vigneN([x0, x1, s, d0, prof, cep]) {
    let e0 = s > 0 ? -1e9 : 1e9; for (let x = x0; x <= x1; x += 2) e0 = s > 0 ? Math.max(e0, zRN(x) + d0) : Math.min(e0, zRN(x) - d0);
    const z0 = s > 0 ? e0 : e0 - prof, z1 = s > 0 ? e0 + prof : e0, q = col.parcelle(x0, z0, x1, z1, 2.2); q.cep = cep; q.zr1T = q.zr1;
    SOLS_NAT.push([x0, z0, x1, z1, null]);
    const pal = PAL[cep].map(h => new THREE.Color(h)), L = new Map(), creux = new Set(), fils = [], m = new THREE.Matrix4(), cc = new THREE.Color(), v0 = new THREE.Vector3();
    aller((x0 + x1) / 2);
    const nt = Math.max(1, Math.round((q.zr1 - q.zr0) / 5.6)), len = (q.zr1 - q.zr0) / nt;
    for (let k = 0; k < q.n; k++) {
      const x = q.xr + k * q.ecart;
      for (let i = 0; i < nt; i++) {
        const za = q.zr0 + i * len, ya = terrain(x, za), yb = terrain(x, za + len), cle = Math.floor((x - x0) / 26);
        if (rr() < 0.03) continue;
        // (28/12/2026 : une travée est droite ; sur un talus, un bord de chemin, ses ceps flottaient ou s'enfonçaient jusqu'à
        // 70 cm. La droite au milieu de ce que fait le sol sous elle ; à plus de 7,5 cm, pas de vigne à cet endroit)
        let hi = -1e9, lo = 1e9; for (let j = 0; j <= 12; j++) { const e = terrain(x, za + len * j / 12) - (ya + (yb - ya) * j / 12); if (e > hi) hi = e; if (e < lo) lo = e; }
        if (hi - lo > 0.15) { creux.add(k * nt + i); continue; }
        if (!L.has(cle)) L.set(cle, []); L.get(cle).push([x, za + len / 2, (ya + yb) / 2 + (hi + lo) / 2, yb - ya, 0.92 + rr() * 0.16, 0.9 + rr() * 0.2, pal[Math.floor(rr() * pal.length)]]);
      }
      for (const y of [0.62, 1.15, 1.55]) for (let i = 0; i < nt; i++) { if (creux.has(k * nt + i)) continue; const za = q.zr0 + i * len; fils.push(x, terrain(x, za) + y, za, x, terrain(x, za + len) + y, za + len); }
      for (const t of [-1, 1]) { const z = t < 0 ? q.zr0 - 0.15 : q.zr1 + 0.15; H.G.push(deplacer(teinter(new THREE.BoxGeometry(0.11, 2.1, 0.11).translate(0, 1.0, 0).rotateX(t * 0.2), '#7d6b55', T.bois), x, terrain(x, z), z)); }
    }
    // (l'herbe un rang sur deux)
    const at = new Atelier();
    for (let k = 0; k < q.n - 1; k += 2) { const x = q.xr + (k + 0.5) * q.ecart; for (let z = z0; z < z1 - 0.1; z += 1.5) { const zb = Math.min(z1, z + 1.5), y = (a, b) => terrain(a, b) + 0.05; at.quad([x - 0.58, y(x - 0.58, z), z], [x + 0.58, y(x + 0.58, z), z], [x + 0.58, y(x + 0.58, zb), zb], [x - 0.58, y(x - 0.58, zb), zb], '#8a9a4c', T.herbe, [0, 1, 0]); } }
    H.S.push(...at.geos());
    const listes = [...L.values()], n = listes.reduce((a, l) => a + l.length, 0), loin = new THREE.InstancedMesh(vignes.loinG, vignes.mat, n), blocsP = [];
    let it = 0;
    for (const l of listes) {
      const im = new THREE.InstancedMesh(vignes.fine, vignes.mat, l.length), bb = new THREE.Box3(), i0 = it, t = new Float32Array(l.length * 8); let sx = 0, sz = 0;
      l.forEach(([x, z, y, p, ex, ey, c], i) => {
        m.set(ex, 0, 0, x, 0, ey, p, y, 0, 0, len, z, 0, 0, 0, 1); cc.copy(c);
        im.setMatrixAt(i, m); im.setColorAt(i, cc); loin.setMatrixAt(it, m); loin.setColorAt(it++, cc); t.set([x, z, len, ex, ey, c.r, c.g, c.b], i * 8); sx += x; sz += z;
        bb.expandByPoint(v0.set(x - 0.5, y - Math.abs(p) / 2, z - len / 2)).expandByPoint(v0.set(x + 0.5, y + Math.abs(p) / 2 + 2, z + len / 2));
      });
      im.castShadow = true; im.receiveShadow = true; im.renderOrder = ORDRE.vegetal; im.name = 'vigne de la nationale'; im.computeBoundingSphere(); im.customDepthMaterial = vignes.prof; scene.add(im);
      blocsP.push({ im, x: sx / l.length, z: sz / l.length, t, i0, n: l.length, traite: new Uint8Array(l.length), b: bb }); porteurs.push(porteur(im, bb));
    }
    loin.receiveShadow = true; loin.renderOrder = ORDRE.vegetal; loin.name = 'vigne de la nationale, de loin'; loin.visible = false; loin.computeBoundingSphere(); scene.add(loin);
    vignes.push({ q, loin, blocs: blocsP, adherents: true });
    const gf = new THREE.BufferGeometry(); gf.setAttribute('position', new THREE.Float32BufferAttribute(fils, 3)); gf.computeBoundingBox();
    const lf = lignesFil(gf, '#3d3833', 0.004); lf.renderOrder = ORDRE.vegetal; lf.name = 'palissage de la nationale'; lf.matrixAutoUpdate = false; scene.add(lf); lod.ajouter(lf, { portee: 110, boite: gf.boundingBox });
    plan.push({ t: 'r', x0, z0, x1, z1, c: TERRE }, { t: 'rangs', q, c: cep === 'chenin' ? '#b39a74' : '#9c6c58' });
  }

  /* -- l'équipement : les bornes, les balises des courbes, les glissières, les panneaux */
  const poteau = (x, z, h, faces, l = 1) => { // (faces : [largeur px, hauteur px, dessin, l, h, y, sens (1 : lu par qui va vers l'est)])
    aller(x); const y = terrain(x, z), it = neuf(renversable('panneau', x, z)), G = [];
    for (const u of l > 1.9 ? [-l * 0.36, l * 0.36] : [0]) G.push(C(0.04, 0.04, h + 0.2, 6, FER, x, y + h / 2 - 0.1, z + u));
    for (const [W, HH, dessin, lg, ht, yy, sens, forme] of faces) {
      const rot = sens > 0 ? -Math.PI / 2 : Math.PI / 2, d = Math.sin(rot);
      atlas.poser(W, HH, dessin, lg, ht, x + d * 0.065, y + yy, z, rot); it.face(atlas.dernier);
      if (!forme) G.push(B(0.03, ht, lg, FER, x + d * 0.045, y + yy, z));
    }
    H.G.push(...it.geos(...G)); boite(x - 0.12, z - (l > 1.9 ? l * 0.4 : 0.12), x + 0.12, z + (l > 1.9 ? l * 0.4 : 0.12), false, 0, it);
  };
  const T_ = NATIONALE_T.panneaux, bord = (x, s, d = 1.15) => P(x, s * (demiRN(x) + N.acc + d));
  // (l'agglomération : à l'est, passé le carrefour de la route de la Garenne ; à l'ouest, elle est déjà au faubourg de la Croix)
  poteau(343, 15.4, 2.7, [[384, 106, AGGLO(true), 2.1, 0.58, 2.4, 1]], 2.1); poteau(343, 4.6, 2.7, [[384, 106, AGGLO(false), 2.1, 0.58, 2.4, -1]], 2.1);
  { const [a, b] = bord(388, 1); poteau(a, b, 2.7, [[384, 180, VERTE(T_.est[0], T_.est[1]), 2.4, 1.12, 2.15, 1]], 2.4); }
  { const [a, b] = bord(-280.5, -1); poteau(a, b, 2.7, [[384, 180, VERTE(T_.ouest[0], T_.ouest[1]), 2.4, 1.12, 2.15, -1]], 2.4); }
  { const [a, b] = bord(424, -1); poteau(a, b, 2.5, [[384, 180, BLANCHE(T_.retour[0], T_.retour[1]), 2.2, 1.03, 2.1, -1]], 2.2); }
  { const [a, b] = bord(-300, 1); poteau(a, b, 2.5, [[384, 180, BLANCHE(T_.retourO[0], T_.retourO[1]), 2.2, 1.03, 2.1, 1]], 2.2); }
  { const [a, b] = bord(666, -1); poteau(a, b, 2.5, [[256, 96, BLANCHE('Le Bourg'), 1.7, 0.64, 2.2, -1]]); }
  { const [a, b] = bord(-666, 1); poteau(a, b, 2.5, [[256, 96, BLANCHE('Le Bourg'), 1.7, 0.64, 2.2, 1]]); }
  for (const [x, s] of [[366, 1], [-252, -1], [640, -1], [-640, 1]]) { const [a, b] = bord(x, s); poteau(a, b, 2.4, [[160, 160, ROND80, 0.72, 0.72, 2.1, s, true]]); }
  // (les virages : 45 m avant ; droite pour qui y arrive)
  for (const [x, s, dr] of [[395, 1, true], [-262, -1, false], [622, -1, true], [-506, 1, true], [-488, -1, true], [636, 1, false]]) { const [a, b] = bord(x, s, 1.0); if (libreA(a, b)) poteau(a, b, 2.3, [[160, 144, VIRAGE(dr), 0.86, 0.77, 2.0, s, true]]); }
  { let n = 11; for (const x of [-680, -560, -455, -335, 412, 512, 606, 702]) {
    const s = -1, [px, pz] = bord(x, s, 0.35), y = terrain(px, pz), it = neuf(renversable('balise', px, pz)); aller(px);
    H.G.push(...it.geos(B(0.42, 0.62, 0.3, '#f1ece2', px, y + 0.25, pz), C(0.21, 0.21, 0.3, 12, '#b8202a', px, y + 0.56, pz, 'z')));
    for (const [r, d] of [[0, 1], [Math.PI, -1]]) { atlas.poser(96, 96, BORNE(n), 0.4, 0.4, px, y + 0.38, pz + d * 0.158, r); it.face(atlas.dernier); }
    boite(px - 0.22, pz - 0.18, px + 0.22, pz + 0.18, false, 0, it); n++;
  } }
  // les balises blanches des courbes (tous les 15 m), leurs catadioptres : orange à droite, blancs à gauche, vus des deux sens
  const glissiere = x => Math.abs(courbureRN(x)) > 0.0023;
  for (const cote of [-1, 1]) for (let a = 270; a < 800; a += 15) {
    const x = cote * a; if (Math.abs(courbureRN(x)) < 0.0011 && a < 700) continue;
    for (const s of [-1, 1]) {
      if (ACCES_N.some(([q, c]) => c === s && Math.abs(q - x) < 6) || (glissiere(x) && courbureRN(x) * s < 0)) continue;
      const [px, pz] = bord(x, s, -0.35), y = terrain(px, pz), h = cap(x), it = neuf(renversable('balise', px, pz)); aller(px);
      H.G.push(...it.geos(B(0.12, 1.0, 0.12, '#f1ece2', px, y + 0.45, pz, h), B(0.13, 0.17, 0.13, '#2d2d33', px, y + 0.74, pz, h)));
      for (const d of [-1, 1]) { const c = d * s > 0 ? '#ffb347' : '#f4f4f2'; H.D.push(...it.geos(teinter(B(0.07, 0.11, 0.02, c, px - d * Math.sin(h) * 0.07, y + 0.75, pz - d * Math.cos(h) * 0.07, h), c, T.lampe))); }
      boite(px - 0.1, pz - 0.1, px + 0.1, pz + 0.1, false, 0, it);
    }
  }
  // les glissières, à l'extérieur des courbes les plus serrées : un poteau tous les 4 m, la lisse, ses embouts baissés
  lieux.glissieres = 0;
  for (const cote of [-1, 1]) for (let a = 270; a < 800; a += 4) {
    const x = cote * a; if (!glissiere(x) || !glissiere(x + 4 * cote)) continue;
    const s = courbureRN(x) > 0 ? -1 : 1, [x0, z0] = bord(x, s, -0.25), [x1, z1] = bord(x + 4 * cote, s, -0.25);
    if (ACCES_N.some(([q, c]) => c === s && Math.abs(q - (x + 2 * cote)) < 7)) continue;
    aller(x); const y0 = terrain(x0, z0), y1 = terrain(x1, z1), r = Math.atan2(x1 - x0, z1 - z0), lg = Math.hypot(x1 - x0, z1 - z0);
    H.G.push(B(0.08, 0.8, 0.12, GALVA, x0, y0 + 0.3, z0, r));
    for (const [e, h, w] of [[0.66, 0.1, 0.05], [0.56, 0.1, 0.09], [0.46, 0.1, 0.05]]) { const g = B(w, h, lg + 0.02, GALVA, 0, e, 0), q = g.attributes.position.array; for (let j = 0; j < q.length; j += 3) q[j + 1] += q[j + 2] / lg * (y1 - y0); tournerY(g, r); deplacer(g, (x0 + x1) / 2 + s * 0, (y0 + y1) / 2, (z0 + z1) / 2); H.G.push(g); }
    H.LO.push(B(0.05, 0.3, lg, GALVA, (x0 + x1) / 2, (y0 + y1) / 2 + 0.56, (z0 + z1) / 2, r));
    boite(Math.min(x0, x1), Math.min(z0, z1) - 0.05, Math.max(x0, x1), Math.max(z0, z1) + 0.05); lieux.glissieres++;
  }
  /* -- la ligne électrique : des poteaux de béton, du côté sud à l'ouest, du côté nord à l'est, trois fils */
  yield;
  for (const [a, b, v] of [[-846, -246, 21], [372, 846, -21.5]]) {
    const n = Math.round((b - a) / 43), Q = [];
    for (let k = 0; k <= n; k++) { let x = a + (b - a) * k / n; let z = zRN(x) + v; if (!libreA(x, z, 0.6)) { x += 11; z = zRN(x) + v; } Q.push([x, terrain(x, z), z]); }
    Q.forEach(([x, y, z], k) => {
      aller(x); const g = [C(0.12, 0.19, 9.8, 6, BETON, x, y + 4.6, z), B(0.1, 0.1, 1.9, BETON, x, y + 8.9, z)]; H.G.push(...g); H.LO.push(C(0.12, 0.19, 9.8, 4, BETON, x, y + 4.6, z)); for (const d of [-0.8, 0, 0.8]) H.D.push(C(0.05, 0.06, 0.2, 6, '#5a3f2b', x, y + 9.05, z + d)); boite(x - 0.2, z - 0.2, x + 0.2, z + 0.2);
      if (k) { const [x0, y0, z0] = Q[k - 1]; aller((x + x0) / 2); for (const d of [-0.8, 0, 0.8]) fil([x0, y0 + 9.15, z0 + d], [x, y + 9.15, z + d], 0.9, 8); }
    });
    lieux.poteaux = (lieux.poteaux || 0) + Q.length;
  }

  /* -- les maisons : trois de chaque côté, de plus en plus loin l'une de l'autre, puis une ferme seule, puis plus rien */
  const allee = (xa, s, za, demi = 1.7) => { // l'allée, de l'accotement au terrain (sur le fossé comblé), en gravier
    aller(xa); const at = new Atelier(), z0 = zRN(xa) + s * demiRN(xa), n = Math.ceil(Math.abs(za - z0) / 1.2);
    for (let i = 0; i < n; i++) { const a = z0 + (za - z0) * i / n, b = z0 + (za - z0) * (i + 1) / n, w = i < 3 ? demi + (3 - i) * 0.55 : demi, w1 = i < 2 ? demi + (2 - i) * 0.55 : demi, y = (x, z) => terrain(x, z) + 0.035; for (const [u0, u1] of [[-1, 0], [0, 1]]) at.quad([xa + u0 * w, y(xa + u0 * w, a), a], [xa + u1 * w, y(xa + u1 * w, a), a], [xa + u1 * w1, y(xa + u1 * w1, b), b], [xa + u0 * w1, y(xa + u0 * w1, b), b], GRAV, T.gravier, [0, 1, 0]); }
    H.S.push(...at.geos()); SOLS_NAT.push([xa - demi, Math.min(z0, za), xa + demi, Math.max(z0, za), 'gravier']); plan.push({ t: 'l', pts: [[xa, z0], [xa, za]], c: '#cfc1a0', w: 3 });
  };
  const cour = (x0, z0, x1, z1, y) => { const g = B(x1 - x0, 0.06, z1 - z0, GRAV, (x0 + x1) / 2, y + 0.012, (z0 + z1) / 2); H.S.push(teinter(g, GRAV, T.gravier)); SOLS_NAT.push([x0, z0, x1, z1, 'gravier']); };
  const muret = (x0, z0, x1, z1, y, h = 0.8) => { H.G.push(B(x1 - x0, h + 0.3, z1 - z0, MO, (x0 + x1) / 2, y + h / 2 - 0.15, (z0 + z1) / 2), B(x1 - x0 + 0.08, 0.08, z1 - z0 + 0.08, APPUI, (x0 + x1) / 2, y + h + 0.04, (z0 + z1) / 2)); H.LO.push(B(x1 - x0, h, z1 - z0, MO, (x0 + x1) / 2, y + h / 2, (z0 + z1) / 2)); boite(x0, z0, x1, z1, false, h + 0.08); };
  const F = (f, us, ys, porte) => us.flatMap((u, i) => ys.map((y, j) => ({ f, u, y, t: j === 0 && i === porte ? 'p' : 'f' })));
  const MAISONS = [
    // [x, sorte d'habitation]
    { x: -250, id: 'nat-o1', w: 9.4, d: 7.2, h: 3.3, ht: 3.4, mur: MO, toit: '#62666f', volets: '#5f8a87', porteC: '#2f5d50', luc: [-2.4, 2.4], chem: [[4.0, 0]], us: [-3.3, -1.1, 1.1, 3.3], porte: 1, etages: 1 },
    { x: -271, id: 'nat-o2', w: 8.6, d: 7.4, h: 5.4, ht: 3.1, mur: '#ead9bb', toit: '#5d626e', volets: '#7a2a24', porteC: '#4a3324', chem: [[-3.4, 0]], us: [-2.8, 0, 2.8], porte: 1, etages: 2 },
    { x: -318, id: 'nat-o3', w: 11.2, d: 7.0, h: 3.2, ht: 3.3, mur: '#d3c4a3', toit: '#686d78', volets: '#7d8fa0', porteC: '#2f4a6b', chem: [[-4.8, 0], [4.8, 0]], us: [-4.2, -2.1, 0, 2.1, 4.2], porte: 2, etages: 1 },
    { x: 376, id: 'nat-e1', w: 9.0, d: 7.4, h: 5.3, ht: 3.2, mur: '#ebe0c6', toit: '#5d626e', volets: '#7a8f6a', porteC: '#5b3a2a', luc: [0], chem: [[3.7, 0]], us: [-3.0, 0, 3.0], porte: 1, etages: 2 },
    { x: 398, id: 'nat-e2', w: 9.8, d: 7.2, h: 3.2, ht: 3.3, mur: '#c7b593', toit: '#686d78', volets: '#8e6f5a', porteC: '#6e1f2e', chem: [[-4.1, 0]], us: [-3.6, -1.2, 1.2, 3.6], porte: 2, etages: 1 },
    { x: 446, id: 'nat-e3', w: 10.6, d: 7.0, h: 3.3, ht: 3.4, mur: MO, toit: '#62666f', volets: '#3b3f46', porteC: '#25262a', luc: [-2.6, 2.6], chem: [[4.6, 0]], us: [-4.0, -1.4, 1.4, 4.0], porte: 1, etages: 1 },
  ];
  for (const m of MAISONS) {
    const [px, pz, a, b, dy] = PLATS_N.find(p => p[0] === m.x), s = pz > zRN(px) ? 1 : -1, y = yRN(px) + dy, rot = s > 0 ? Math.PI : 0; aller(px);
    const xm = px - 3.2 * (m.x % 2 ? 1 : -1) * 0 + (m.w > 10 ? -1.6 : -2.2), zm = pz + s * 1.6, ys = m.etages === 2 ? [1.75, 4.4] : [1.75];
    const q = poserLogis({ w: m.w, d: m.d, h: m.h, ht: m.ht, mur: m.mur, toit: m.toit, volets: m.volets, porteC: m.porteC, luc: m.luc, chem: m.chem, couronne: true, fond: 0.8, allume: 0.42, ouv: [...F('S', m.us, ys, m.porte), ...F('N', m.us.filter((_, i) => i % 2 === 0), ys, -1), { f: 'E', u: 0.8, y: 1.75, t: 'f' }] }, xm, zm, rot, y, m.id);
    lieux.logis.push([xm, zm]);
    const zd = pz - s * (b - 0.4), xd = px + a - 2.6; // (le muret de devant, ouvert sur l'allée ; la cour de gravier, à droite de la maison)
    const [z0, z1] = [Math.min(zd, zd + s * 0.32), Math.max(zd, zd + s * 0.32)];
    muret(px - a + 0.2, z0, xd - 2.2, z1, y); 
    cour(xd - 1.9, Math.min(zd, zm + s * 2), xd + 1.9, Math.max(zd, zm + s * 2), y); allee(px, s, zd); { const at = new Atelier(), zq = zd - s * 0.0; H.S.push(...at.geos()); }
    muret(px + a - 0.5, Math.min(zd, pz + s * b), px + a - 0.18, Math.max(zd, pz + s * b), y);
    // un tas de bois, un arbre fruitier, la boîte aux lettres
    H.G.push(bois(B(2.4, 1.0, 0.6, '#7a5a3c', px - a + 2.0, y + 0.5, pz + s * (b - 1.2)), '#7a5a3c')); boite(px - a + 0.8, pz + s * (b - 1.2) - 0.3, px - a + 3.2, pz + s * (b - 1.2) + 0.3);
    if (m.x % 2) lieux.garees.push([xd, zm - s * 1.6, rot, ['#8a3a32', '#5f7f94', '#d8cfa6'][Math.abs(m.x) % 3], y]);
  }
  /* -- les deux fermes : la longère, la grange, deux silos, des balles sous la neige ou la pluie, un tas de fumier */
  for (const [px, pz, a, b, dy] of PLATS_N.filter(p => p[2] > 15)) {
    const s = pz > zRN(px) ? 1 : -1, y = yRN(px) + dy, rot = s > 0 ? Math.PI : 0, W = (u, v) => [px + u * (s > 0 ? -1 : 1), pz + v * s]; aller(px);
    const id = px < 0 ? 'ferme-ouest' : 'ferme-est', L1 = W(-9.5, 9.0), L2 = W(12.0, 6.5);
    poserLogis({ w: 15.5, d: 7.0, h: 3.4, ht: 3.6, mur: px < 0 ? '#c7b593' : MO, toit: '#62666f', volets: '#5f8a87', porteC: '#5b3a2a', luc: [-3.4, 3.4], chem: [[-7.0, 0], [7.0, 0]], fond: 1, allume: 0.4, couronne: true, ouv: [...F('S', [-6.0, -3.6, -1.2, 1.2, 3.6, 6.0], [1.75], 2), ...F('N', [-4, 0, 4], [1.75], -1)] }, L1[0], L1[1], rot, y, id);
    poserLogis({ w: 15.0, d: 10.0, h: 4.8, ht: 4.2, mur: px < 0 ? MO : '#d3c4a3', toit: '#5d626e', fond: 1, allume: 0, ouv: [{ f: 'S', u: 0, t: 'G', l: 4.2, h: 4.0, c: '#5d4030' }, { f: 'S', u: -5.0, y: 3.2, t: 'o' }, { f: 'S', u: 5.0, y: 3.2, t: 'o' }] }, L2[0], L2[1], rot, y, id + '-grange');
    lieux.logis.push(L1, L2);
    const [c0, c1] = [W(-a + 1, -b + 2), W(a - 1, 0.5)]; cour(Math.min(c0[0], c1[0]), Math.min(c0[1], c1[1]), Math.max(c0[0], c1[0]), Math.max(c0[1], c1[1]), y); allee(px, s, pz - s * (b - 2), 2.2);
    for (const u of [-1, 1]) { const [sx, sz] = W(a - 3.2, -b + 6 + u * 2.7); for (const [dst, n] of [[H.G, 16], [H.LO, 8]]) dst.push(C(2.2, 2.2, 8.6, n, '#c3c8cc', sx, y + 4.6, sz), C(0.3, 2.3, 1.3, n, '#aeb4ba', sx, y + 9.5, sz), C(2.3, 2.3, 0.35, n, BETON, sx, y + 0.12, sz)); for (const yy of [2, 3.6, 5.2, 6.8]) H.D.push(C(2.23, 2.23, 0.07, 16, '#a4abb1', sx, y + yy, sz)); H.D.push(B(0.4, 8.4, 0.06, '#8d9196', sx, y + 4.6, sz - s * 2.24)); boite(sx - 2.1, sz - 2.1, sx + 2.1, sz + 2.1, true); contact.jupe(sx - 1.9, sz - 1.9, sx + 1.9, sz + 1.9, 0.9, 0.4, y + 0.07); }
    for (const [u, v, yy] of [[-17, 1.5, 0.75], [-15.4, 1.5, 0.75], [-13.8, 1.5, 0.75], [-16.2, 1.5, 2.05], [-14.6, 1.5, 2.05]]) { const [bx, bz] = W(u, v); H.G.push(C(0.76, 0.76, 1.25, 12, '#c9a94f', bx, y + yy, bz, 'z')); }
    { const [ax, az] = W(-17.9, 0.8), [bx, bz] = W(-13.0, 2.2); boite(ax, az, bx, bz); contact.jupe(Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz), 0.6, 0.35, y + 0.07); H.LO.push(B(4.6, 2.4, 1.25, '#c9a94f', (ax + bx) / 2, y + 1.2, (az + bz) / 2)); }
    repere(id, NATIONALE_T.noms[id], 'lieu', px, pz);
  }
  /* -- le château d'eau, sur la hauteur, à l'ouest : on le voit de loin */
  {
    const x = -566, z = zRN(-566) - 62, y = terrain(x, z) - 0.6; aller(x);
    for (const [dst, n] of [[H.G, 20], [H.LO, 10]]) dst.push(C(2.0, 2.9, 19, n, '#cbbf9f', x, y + 9.5, z), C(5.4, 2.1, 3.6, n, '#d9cdb2', x, y + 20.6, z), C(5.6, 5.6, 4.6, n, '#e3dac6', x, y + 24.6, z), C(1.2, 5.9, 1.3, n, '#b9b4a8', x, y + 27.5, z));
    H.D.push(B(1.0, 2.1, 0.12, '#3b3f46', x, y + 1.7, z + 2.85)); for (let k = 0; k < 3; k++) H.D.push(teinter(B(0.35, 1.0, 0.1, '#2f3c4f', x, y + 6 + k * 4.6, z + 2.62 - k * 0.22), '#2f3c4f', T.vitre));
    boite(x - 2.6, z - 2.6, x + 2.6, z + 2.6, true); lieux.chateauEau = [x, y, z]; repere('chateau-eau-ouest', NATIONALE_T.noms.eau, 'lieu', x, z);
  }

  // les groupes, puis les arbres
  // (faubourgs.js, mailler, veut un sol à chaque morceau : ceux du bout, sans allée, ont une dalle enterrée)
  ZONES.forEach((q, i) => { if (q.G.length && !q.S.length) { const x = (i < 4 ? -1 : 1) * (TRANCHES[i % 4] + 40); q.S.push(teinter(B(0.3, 0.02, 0.3, GRAV, x, yRN(x) - 0.4, zRN(x)), GRAV, T.gravier)); } });
  yield;
  const groupes = mailler(ZONES.filter(q => q.G.length));
  yield;
  for (const b of bosquet) {
    if (!b.gros.length) continue;
    for (const [l, ombre] of [[b.gros, true], [b.moyens, false]]) {
      if (!l.length) continue;
      const g = indexer(fusion(l), true), m = new THREE.Mesh(g, MAT_VENT); g.computeBoundingBox(); g.computeBoundingSphere();
      m.castShadow = ombre; m.receiveShadow = true; m.renderOrder = ORDRE.bati; m.name = 'nationale : arbres'; m.matrixAutoUpdate = false; scene.add(m);
      if (ombre) porteurs.push(porteur(m, g.boundingBox)); else lod.ajouter(m, { portee: 60, boite: g.boundingBox });
    }
    b.ram.construire(scene);
  }

  /* -- la carte, le réseau, les repères */
  yield;
  const trace = (a, b) => { const L = []; for (let x = a; x <= b + 0.1; x += 8) L.push([x, +zRN(x).toFixed(2)]); return L; };
  lieux.trace = [trace(-848, -200), trace(352, 848)];
  for (const pts of lieux.trace) plan.push({ t: 'l', pts, c: '#4a4c55', w: 8.4 });
  repere('nationale-ouest', NATIONALE_T.noms.ouest, 'rue', -430, zRN(-430)); repere('nationale-est', NATIONALE_T.noms.est, 'rue', 500, zRN(500));
  const reseau = [trace(-688, -232).concat([[-215, 10], [-191.5, 10]]).reverse(), [[322, 10], [340, 10]].concat(trace(352, 688))]; // (les nœuds de l'embranchement du château et du carrefour de la Garenne)
  lieux.quartier = null;
  return { lieux, reseau, groupes, blocs };
}

/* ---------------------------------------------------------------- le bout de la route
   Passé NATIONALE.fin, tourné vers l'extérieur : trois plans possibles, tirés sans se répéter. Le véhicule garde sa file et
   sa vitesse (bornée) et part vers la crête, la caméra posée au bord ou qui glisse au ras de l'accotement ; fondu ; il
   revient de la crête, sur la file de droite de l'autre sens, et l'on reprend la main à 706 m, lancé. Toucher (ou une
   touche) : tout de suite le retour. À pied, à vélo, ou si l'on préfère moins de mouvement (prefers-reduced-motion) : un
   simple fondu, on repart de l'autre côté. Un geste (gestes.js) : ni la mission ni la sauvegarde n'avancent pendant ce
   temps ; la remorque suit, puis est remise dans l'axe derrière le fondu. La voie verte de la levée finit pareil.
   w : { gestes, veh() (le véhicule conduit, ou null), joueur, cam, camera, att, voitures, fondu(noir), dire(phrases), moteur(p) } */
export const BOUTS_ROUTE = [
  { nom: 'nationale', fin: N.fin, z: zRN, y: yRN, voie: 1.85, large: 57, bord: 7.4 },
  { nom: 'levee', fin: 397, z: zLevee, y: x => terrain(x, zLevee(x)), voie: 0.35, large: 5, bord: 5.5 },
];
export class Bout {
  constructor(w) {
    this.w = w; this.actif = false; this.passer = false; this.plan = null; this.iPlan = 0; this.iDit = -1; this.fois = 0; this.t0 = 0; this.repos = 0; this.calme = false;
    try { this.mq = matchMedia('(prefers-reduced-motion: reduce)'); } catch (_) { this.mq = null; }
    const saute = e => { if (this.actif && !e.repeat && this.t0 > 0.35) this.passer = true; };
    window.addEventListener('pointerdown', saute, true); window.addEventListener('keydown', saute, true);
  }
  // au bout d'une route, tourné vers l'extérieur ? rend [la route, son côté]
  la(p, h) {
    for (const R of BOUTS_ROUTE) {
      if (Math.abs(p.x) < R.fin || Math.abs(p.x) > R.fin + 60) continue;
      const s = Math.sign(p.x); if (Math.abs(p.z - R.z(p.x)) > R.large || Math.sin(h) * s < 0.35) continue;
      return [R, s];
    }
    return null;
  }
  // à chaque image, hors d'un geste ; rend vrai quand la cinématique commence
  maj(dt) {
    this.repos = Math.max(0, this.repos - dt);
    const w = this.w; if (this.actif || w.gestes.actif || this.repos > 0) return false;
    const v = w.veh(), p = v ? v.p : w.joueur;
    if (Math.abs(p.pos.x) < 390) return false;
    const r = this.la(p.pos, p.h); if (!r || (v && p.v < 0.5) || (!v && p.v < 0.2)) return false;
    this.lancer(r[0], r[1], v); return true;
  }
  dire(genre) {
    const L = NATIONALE_T.bout[genre] || NATIONALE_T.bout.volant; let i = Math.floor(Math.random() * L.length); if (L[i] === this.dit) i = (i + 1) % L.length; this.dit = L[i]; this.w.dire([L[i]]);
  }
  lancer(R, s, v) {
    // (un véhicule qu'on a laissé là, une remorque dételée : on ne passe pas au travers ; un simple fondu, à la première place libre)
    const w = this.w, laisses = w.laisses().filter(q => q.x * s > R.fin - 260 && Math.abs(q.z - R.z(q.x)) < 7);
    const libre = (a, b) => !laisses.some(q => q.x * s > a && q.x * s < b); let xs = R.fin - 1; while (xs > R.fin - 200 && !libre(xs - 14, xs + 9)) xs -= 6;
    const simple = !v || v.genre === 'velo' || Math.abs(v.p.pos.z - R.z(v.p.pos.x)) > 6.5 /* (à travers champs) */ || !libre(R.fin - 14, R.fin + 75) || !!(this.calme || (this.mq && this.mq.matches));
    this.actif = true; this.passer = false; this.fois++; this.t0 = 0; this.fov0 = w.camera.fov;
    const cap = (x, e) => { const p = (R.z(x + 1) - R.z(x - 1)) / 2; return Math.atan2(e, p * e); };
    const point = (x, lat) => { const p = (R.z(x + 1) - R.z(x - 1)) / 2, l = Math.sqrt(1 + p * p); return [x - lat * p / l, R.z(x) + lat / l]; };
    // (la file de droite : au sud quand on va vers l'est)
    const poser = (x, e, vit) => { const [px, pz] = point(x, e * (v ? R.voie : R.voie + (R.nom === 'levee' ? 0 : 3.4))), h = cap(x, e); if (v) { v.p.placer(px, pz, h, R.y(x)); v.p.v = vit; v.p.vT = 0; if (w.att.attelee) w.att.aligner(); w.joueur.sync(0, 0); } else w.joueur.placer(px, pz, h); w.cam.yaw = h; w.cam.pret = false; return h; };
    // (la place de revenir : ni voiture ni rien sur la file du retour ; celles qui y sont repartent de l'autre bout, derrière le noir)
    const degager = () => { for (const o of w.voitures) if (Math.abs(Math.abs(o.x) - R.fin) < 130 && o.x * s > 0 && R.nom === 'nationale') o.revenir(); };
    const ecran = document.getElementById('jeu'), rendre = () => { this.plan = null; ecran.classList.remove('cinema'); const c = w.camera; if (c.fov !== this.fov0) { c.fov = this.fov0; c.updateProjectionMatrix(); } w.cam.pret = false; }; // (la caméra qui suit reprend, avec son champ à elle : camera.js, fovBase)
    const fini = () => { this.actif = false; rendre(); w.gestes.roule = false; this.repos = 0.6; w.fondu(false); w.cam.pret = false; this.dire(v ? (v.genre === 'velo' ? 'velo' : w.att.attelee ? 'attele' : 'volant') : 'pied'); };
    const G = w.gestes, calme = (dt, t) => { this.t0 += dt; if (v) { w.joueur.sync(dt, t); } else G.immobile(dt, t); };
    if (!simple) ecran.classList.add('cinema'); // (l'interface s'efface le temps des plans : index.html)
    if (simple) {
      const vit = v ? Math.min(v.p.v, 6) : 0;
      G.lancer([{ action: () => w.fondu(true) }, { duree: 0.35, maj: calme }, { action: () => { degager(); poser(s * xs, -s, vit); } }, { duree: 0.25, maj: calme }], fini);
      return;
    }
    const p = v.p, vMax = v.genre === 'tracteur' || v.genre === 'enjambeur' || w.att.attelee ? 11 : 19, vA = borne(p.v, 6, vMax), vR = borne(p.v, 7, Math.min(vMax, 16)), Tr = 2.5, xR = R.fin + 13 + vR * Tr;
    let lat = (p.pos.z - R.z(p.pos.x)) * s, x = p.pos.x, vit = p.v;
    // le véhicule mené le long de la file (sens e) : sa position, son cap, sa vitesse ; les roues, la caisse, le moteur
    const mener = (dt, t, e, cible) => {
      // (une voiture devant, dans la même file : on ne lui rentre pas dedans)
      for (const o of w.voitures) { const d = (o.x - x) * e; if (o.sens === e && d > 0 && d < 16) cible = Math.min(cible, o.v * d / 16); }
      this.t0 += dt; vit += borne(cible - vit, -5 * dt, 3 * dt); lat += borne(R.voie - lat, -1.1 * dt, 1.1 * dt);
      const pe = (R.z(x + 1) - R.z(x - 1)) / 2; x += e * vit * dt / Math.sqrt(1 + pe * pe);
      const [px, pz] = point(x, lat * e), h = cap(x, e), dh = angle(h - p.h);
      p.pos.x = px; p.pos.z = pz; p.h = angle(p.h + borne(dh, -0.9 * dt, 0.9 * dt)); p.v = vit; p.vT = 0; p.braq = borne(dh * 0.6, -0.3, 0.3);
      p.sync(dt, t); w.joueur.volant = p.braq; w.joueur.pos.copy(p.pos); w.joueur.sync(dt, t); w.moteur(p);
    };
    const k = this.iPlan = (this.iPlan + 1) % 3, xc = x;
    const suivi = () => [p.pos.x, p.pos.y + 1.1, p.pos.z];
    // les plans : la caméra posée au bord, basse, qui le regarde partir ; le travelling au ras de l'accotement ; la caméra dans
    // le pré, plus loin et plus haut. Au retour : posée face à lui, au bord de la file d'en face
    const sol = (a, b, h) => [a, Math.max(terrain(a, b), R.y(a)) + h, b];
    const allerPlan = k === 0 ? (() => { const [a, b] = point(xc + s * 15, s * R.bord); const q = sol(a, b, 1.15); return () => [q, suivi(), 40]; })()
      : k === 1 ? () => { const [a, b] = point(x - s * (7 + this.t0 * 2.2), s * (R.bord - 1.6)); return [sol(a, b, 0.95), suivi(), 48]; }
      : (() => { const [a, b] = point(xc + s * 24, -s * (R.bord + 7)); const q = sol(a, b, 2.6); return () => [q, suivi(), 34]; })();
    const [ra, rb] = point(s * (R.fin + 13), s * (k === 1 ? R.bord : -R.bord)), rq = sol(ra, rb, k === 2 ? 2.1 : 1.05), retourPlan = () => [rq, suivi(), k === 2 ? 36 : 42];
    const saut = () => this.passer;
    this.plan = allerPlan;
    G.lancer([
      { debut: () => { G.roule = true; }, maj: (dt, t) => { mener(dt, t, s, vA); return saut() || this.t0 > 2.7; } },
      { action: () => w.fondu(true) },
      { duree: 0.3, maj: (dt, t) => mener(dt, t, s, vA) },
      { action: () => { degager(); const direct = this.passer; x = s * (direct ? R.fin + 6 : xR); poser(x, -s, vR); lat = R.voie; vit = vR; if (direct) rendre(); else this.plan = retourPlan; w.fondu(false); this.t0 = 0; } },
      { maj: (dt, t) => { mener(dt, t, -s, vR); if (saut() && this.plan) { rendre(); x = s * (R.fin + 6); poser(x, -s, vR); } return !this.plan || Math.abs(x) <= R.fin + 13.5 || this.t0 > 6; } },
    ], () => { p.v = vR; fini(); });
  }
  // la caméra de la cinématique (main.js) ; rend vrai quand elle l'a posée
  camera() {
    if (!this.actif || !this.plan) return false;
    const [q, v, fov] = this.plan(), c = this.w.camera;
    c.position.set(q[0], Math.max(q[1], terrain(q[0], q[2]) + 0.6), q[2]); c.lookAt(v[0], v[1], v[2]); if (c.fov !== fov) { c.fov = fov; c.updateProjectionMatrix(); }
    this.w.cam.pret = false; return true;
  }
}
