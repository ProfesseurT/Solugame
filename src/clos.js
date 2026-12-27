// Le Clos du Bourg (Teddy, 27/12/2026 : « c'est DES nouveaux quartiers raccordés à ce qui existe déjà et qui soit pertinent
// [...] tu peux faire des maisons et des habitations de toutes sortes [...] et surtout tout doit être relié sur des routes
// qui sont cohérentes aussi »). Le nouveau centre, au dos du bourg, à la place de la vigne du voisin (PARCELLES[8] de
// monde.js, coupée : il n'en reste qu'un clos, à l'est). Des noms inventés, aucun chiffre, aucune date :
//
// - la rue du Pressoir (z = 60), de la rue des Vendangeurs (P1) à la rocade est (P3) ; la rue des Treilles (x = 112), de
//   la rue du Pressoir (P2) à l'avenue du Stade (P4) : chaussées, trottoirs, arrondis, passages piétons, stationnement en
//   long, arbres d'alignement, lampadaires, plaques ;
// - au sud de la rue du Pressoir : deux petits immeubles à commerces (la fleuriste, le coiffeur, la librairie), la maison
//   au porche et sa cour partagée (trois petites maisons autour d'un tilleul), une maison de ville, le café d'angle et sa
//   terrasse ; le long de la rue des Vendangeurs, sous les arbres, quatre maisons mitoyennes ;
// - rue des Treilles : une maison de ville et le square (le toboggan, les balançoires, le tourniquet, le bac à sable, la
//   pergola, la fontaine) ;
// - au nord : l'immeuble de la fromagerie, quatre maisons de ville (une à porte cochère), un petit immeuble à balcons,
//   deux maisons bourgeoises dans leur jardin (l'une de tuffeau, l'autre de brique à tourelle) ; les jardins derrière ;
// - à l'est de la rue des Treilles : le clos, son muret, sa grille, sa loge de vigne.
//
// construireClos(K) (monde.js, après les services) : son propre tirage au sort (celui du monde ne bouge pas), ses maillages
// (trois zones : le décor qui porte son ombre, les détails et les sols de près, une silhouette de loin : lod.js), ses
// collisions posées une fois les herbes semées, ce qu'on renverse (mobilier.js, rang 11), la mini-carte, le réseau, les
// voitures garées (main.js), les flaques de lumière (monde.js), les fenêtres et les gens (habitants.js), les repères (GPS).
// VieClos (main.js, après les habitants) : les vitrines à leurs heures, les balançoires et le tourniquet avec les enfants
// dessus, la voisine à son balcon, les guirlandes.
import { blanchir } from './blancs.js';
import * as THREE from 'three';
import { facades, B, C, S, toit, teinter, fusion, deplacer, tournerY, indexer, T, MAT } from './modeles.js';
import { Atelier } from './engins.js';
import { dalle, SOLS_B } from './relief.js';
import { hasard, heureDe, ouvertLe, jourSemaine, jourDe, ferie, vacances } from './outils.js';
import { lod, QUARTIER } from './lod.js';
import { renversable, lier } from './mobilier.js';
import { logis, plaque4 } from './hameaux.js';
import { croupes } from './vieuxbourg.js';

const TUF = '#ebe0c6', PIERRE = '#e3dac6', APPUI = '#d9cdb2', TAILLE = '#efe6d3', SOCLE = '#b9a98b';
const MOELLONS = ['#cdbf9f', '#c7b593', '#d3c4a3'], ENDUITS = ['#e6d4b0', '#ead9bb', '#dfcaa4', '#e9d2a8'];
const ARD = ['#5d626e', '#686d78', '#62666f'], VITRE = '#2f3c4f', LAMPE = '#ffe1a0', BRIQUE = '#a9694f';
const ENR = '#4f5158', LIGNE = '#ece6d4', GRAV = '#cfc1a0', PAVE = '#cdb998', PAVES = '#a89c88', TROTT = '#b4b0a7', BORD = '#d9cdb2', TERRE = '#7a5c3f';
const BOIS = '#6b4a30', BOIS2 = '#5b3a2a', BOIS3 = '#8d7c66', BOIS_CLAIR = '#a97b4f', FER = '#25262a', ANTH = '#3b3f46', ZINC = '#4a4d55', ALU = '#c9ccd1';
const HAIE = '#4a6340', LAURIER = '#4c6a3c', BUIS = '#4d6a34';
export const NOMS = { quartier: 'Le Clos du Bourg', pressoir: 'Rue du Pressoir', treilles: 'Rue des Treilles', cour: 'Cour des Tonneliers', square: 'Square des Treilles', clos: 'La vigne du Clos', fleuriste: 'Au Fil des Saisons', coiffeur: 'L\'Atelier de Joël', librairie: 'La Page Tournée', cafe: 'Café des Treilles', fromager: 'La Fromagerie du Clos' };
// le plan des voies (lu par le banc) : les axes, les demi-largeurs, les carrefours P1 à P4 (le plan de la ville)
export const PLAN_B = {
  pressoir: { z: 60, demi: 3, x0: 50.15, x1: 176.9 }, treilles: { x: 112, demi: 2.8, z0: 63, z1: 134.9 },
  P1: [47.35, 60], P2: [112, 60], P3: [180, 60], P4: [112, 138],
  clos: { x0: 118, z0: 68, x1: 172, z1: 108 }, cour: { x0: 68.6, z0: 75, x1: 81, z1: 95.6 }, square: { x0: 87, z0: 85, x1: 107, z1: 108 },
};

/* ---------------------------------------------------------------- les enseignes (l'atlas, monde.js) */
const texte = (c, t, x, y, px, coul, police = 'Georgia, serif', gras = 'bold') => { c.fillStyle = coul; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${gras} ${px}px ${police}`; c.fillText(t, x, y); };
const ENSEIGNE = (t, fond, encre, police, gras) => (c, W, H) => { c.fillStyle = fond; c.fillRect(0, 0, W, H); c.strokeStyle = encre; c.globalAlpha = 0.55; c.lineWidth = 2; c.strokeRect(6, 6, W - 12, H - 12); c.globalAlpha = 1; texte(c, t, W / 2, H * 0.54, H * 0.58, encre, police, gras); };
const PLAQUE = (l1, l2) => (c, W, H) => { c.fillStyle = '#1f4e8c'; c.fillRect(0, 0, W, H); c.strokeStyle = '#f4f1ea'; c.lineWidth = 5; c.strokeRect(7, 7, W - 14, H - 14); texte(c, l1, W / 2, H * 0.33, 19, '#f4f1ea', 'Arial, sans-serif'); texte(c, l2, W / 2, H * 0.66, 27, '#f4f1ea', 'Arial, sans-serif'); };
const CEDEZ = (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#c8202a'; c.beginPath(); c.moveTo(4, 6); c.lineTo(W - 4, 6); c.lineTo(W / 2, H - 4); c.fill(); c.fillStyle = '#f4f1ea'; c.beginPath(); c.moveTo(22, 17); c.lineTo(W - 22, 17); c.lineTo(W / 2, H - 26); c.fill(); };
const DIRECTION = (lignes, sens) => (c, W, H) => {
  c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, W, H); c.strokeStyle = '#1d1d1d'; c.lineWidth = 5; c.strokeRect(4, 4, W - 8, H - 8);
  const xa = sens < 0 ? 34 : W - 34; c.fillStyle = '#1d1d1d'; c.beginPath(); c.moveTo(xa + sens * 20, H / 2); c.lineTo(xa - sens * 8, H / 2 - 22); c.lineTo(xa - sens * 8, H / 2 + 22); c.fill();
  lignes.forEach((l, i) => texte(c, l, W / 2 - sens * 18, H * (i + 0.5) / lignes.length + 1, 26, '#1d1d1d', 'Arial, sans-serif'));
};
const ARDOISE = (c, W, H) => { c.fillStyle = '#23282a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#8d6a48'; c.lineWidth = 8; c.strokeRect(4, 4, W - 8, H - 8); texte(c, 'Aujourd\'hui', W / 2, H * 0.2, 20, '#f4f1ea', 'Georgia, serif', 'italic'); ['Vin chaud', 'Chocolat', 'Tarte aux noix'].forEach((l, i) => texte(c, l, W / 2, H * (0.42 + i * 0.19), 19, ['#f4f1ea', '#e9d2a8', '#f4f1ea'][i], 'Georgia, serif', 'normal')); };
const REGLES = (c, W, H) => { c.fillStyle = '#2f5d3a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#f4f1ea'; c.lineWidth = 4; c.strokeRect(6, 6, W - 12, H - 12); texte(c, 'SQUARE', W / 2, H * 0.32, 26, '#f4f1ea'); texte(c, 'DES TREILLES', W / 2, H * 0.66, 24, '#f4f1ea'); };

/* ---------------------------------------------------------------- les intérieurs des vitrines : une image, cinq cases */
export const BOUTIQUES = {
  fleuriste: { k: 0, coul: '#3f6b57', encre: '#f3ead2', banne: ['#3f6b57', '#efe6d3'] },
  coiffeur: { k: 1, coul: '#2f3c55', encre: '#f0d9a6' },
  librairie: { k: 2, coul: '#6e2a34', encre: '#f3e2bd', banne: ['#6e2a34', '#6e2a34'] },
  cafe: { k: 3, coul: '#8a4b24', encre: '#fbeed0', banne: ['#a8552a', '#f3e7cc'] },
  fromager: { k: 4, coul: '#c08a2a', encre: '#fff6df', banne: ['#c08a2a', '#fbf2dc'] },
};
function texBoutiques() {
  const cv = document.createElement('canvas'); cv.width = 1280; cv.height = 256;
  const c = cv.getContext('2d'), r = hasard(4417), N = 256;
  const fond = (k, haut, bas) => { const g = c.createLinearGradient(0, 0, 0, N); g.addColorStop(0, haut); g.addColorStop(1, bas); c.fillStyle = g; c.fillRect(k * N, 0, N, N); };
  const rond = (x, y, a, b, f) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fill(); };
  // la fleuriste : des seaux de zinc sur trois gradins, des bouquets ronds, des branches, des couronnes au mur
  fond(0, '#e8ead8', '#8f9a7c');
  for (const x of [40, 128, 216]) { rond(x, 44, 26, 26, '#2f5d3a'); rond(x, 44, 14, 14, '#dfe3cc'); rond(x, 70, 7, 5, '#b8202a'); }
  for (let e = 0; e < 3; e++) { const y = 128 + e * 50; c.fillStyle = '#8a6a48'; c.fillRect(6, y + 16, 244, 7); for (let i = 0; i < 7; i++) { const x = 24 + i * 35 + (e % 2) * 6; c.fillStyle = '#9aa0a6'; c.fillRect(x - 10, y - 6, 20, 22); const f = ['#c8202a', '#e9a3b4', '#f4f1ea', '#e0a52a', '#8e4a8a', '#f2c9a0', '#d8d9e8'][Math.floor(r() * 7)]; for (let j = 0; j < 9; j++) rond(x + (r() - 0.5) * 28, y - 16 - r() * 16, 5.5, 5.5, j % 3 ? f : '#4d7a45'); } }
  // le coiffeur : un mur clair, trois miroirs ronds éclairés, trois fauteuils, le portant des serviettes
  fond(1, '#eee9e0', '#b9ad9c');
  c.fillStyle = '#8f7a62'; c.fillRect(N, 214, N, 42);
  for (let i = 0; i < 3; i++) { const x = N + 48 + i * 80; rond(x, 86, 31, 38, '#c9a55a'); rond(x, 86, 27, 34, '#dfeaf0'); rond(x - 8, 76, 8, 15, '#f7fbfd'); c.fillStyle = '#5b3a2a'; c.fillRect(x - 34, 136, 68, 9); c.fillStyle = '#23272e'; c.fillRect(x - 19, 150, 38, 36); c.fillRect(x - 25, 184, 50, 13); c.fillStyle = '#8d9196'; c.fillRect(x - 3, 197, 6, 22); c.fillRect(x - 14, 217, 28, 5); for (let j = 0; j < 4; j++) { c.fillStyle = ['#c8553d', '#2f6f8f', '#e0b12a', '#f4f2ec'][j]; c.fillRect(x - 28 + j * 9, 122, 5, 14); } }
  // la librairie : des rayonnages jusqu'au plafond, une table de nouveautés, une échelle
  fond(2, '#c9a877', '#6b4a30');
  for (let e = 0; e < 5; e++) { const y = 8 + e * 36; c.fillStyle = '#4a3020'; c.fillRect(2 * N + 4, y + 31, 248, 5); for (let x = 2 * N + 8; x < 3 * N - 10;) { const l = 4 + r() * 6, h = 18 + r() * 11; c.fillStyle = ['#8a2a34', '#2f4a6b', '#d9c79a', '#3f6b57', '#c8803a', '#e9e2cf', '#5b3a5a', '#1f2a34'][Math.floor(r() * 8)]; c.fillRect(x, y + 31 - h, l, h); x += l + 1; } }
  c.strokeStyle = '#d9b98a'; c.lineWidth = 5; c.beginPath(); c.moveTo(2 * N + 205, 10); c.lineTo(2 * N + 222, 214); c.moveTo(2 * N + 228, 10); c.lineTo(2 * N + 245, 214); c.stroke();
  c.fillStyle = '#7a5233'; c.fillRect(2 * N + 20, 204, 170, 14); for (let i = 0; i < 9; i++) { c.fillStyle = ['#c8202a', '#f4f1ea', '#e0b12a', '#2f6f8f', '#3f7a45'][i % 5]; c.fillRect(2 * N + 26 + i * 18, 182 + (i % 3) * 4, 14, 22 - (i % 3) * 4); }
  // le café : le comptoir, les bouteilles, le percolateur, les suspensions, deux guéridons
  fond(3, '#d9a765', '#7a4a2a');
  c.fillStyle = '#5b3420'; c.fillRect(3 * N, 60, N, 6); c.fillRect(3 * N, 100, N, 6);
  for (let i = 0; i < 26; i++) for (const y of [60, 100]) { c.fillStyle = ['#2f5d3a', '#8a2a34', '#c8803a', '#e9d2a8', '#3b3b42'][Math.floor(r() * 5)]; const h = 18 + r() * 12; c.fillRect(3 * N + 8 + i * 9.4, y - h, 5.5, h); }
  c.fillStyle = '#4a2c1c'; c.fillRect(3 * N, 146, N, 74); c.fillStyle = '#c9a55a'; c.fillRect(3 * N, 142, N, 6); c.fillStyle = '#b9bdc2'; c.fillRect(3 * N + 150, 112, 58, 30); c.fillStyle = '#e9ecef'; c.fillRect(3 * N + 156, 118, 46, 8);
  for (const x of [52, 128, 204]) { c.fillStyle = '#2b2622'; c.fillRect(3 * N + x - 1, 0, 2, 26); rond(3 * N + x, 32, 15, 9, '#fff1c4'); }
  for (const x of [62, 186]) { rond(3 * N + x, 208, 27, 6, '#e9e2d2'); c.fillStyle = '#2b2622'; c.fillRect(3 * N + x - 2, 210, 4, 40); }
  // la fromagerie : la banque, les meules, les pyramides de chèvres, les jambons, le carrelage blanc
  fond(4, '#f6f1e4', '#cdbd98');
  c.strokeStyle = 'rgba(120,130,130,0.28)'; c.lineWidth = 1; for (let x = 0; x <= 256; x += 16) { c.beginPath(); c.moveTo(4 * N + x, 0); c.lineTo(4 * N + x, 130); c.stroke(); } for (let y = 0; y < 130; y += 16) { c.beginPath(); c.moveTo(4 * N, y); c.lineTo(5 * N, y); c.stroke(); }
  c.fillStyle = '#8a6238'; c.fillRect(4 * N + 8, 58, 240, 6); c.fillRect(4 * N + 8, 112, 240, 6);
  for (let i = 0; i < 6; i++) { rond(4 * N + 30 + i * 39, 44, 17, 13, ['#d9a23a', '#e9c96a', '#c98a3a'][i % 3]); rond(4 * N + 30 + i * 39, 98, 16, 13, ['#efe6cf', '#c77a2a', '#e3b04a'][i % 3]); }
  c.fillStyle = '#e9ecef'; c.fillRect(4 * N, 150, N, 74); c.fillStyle = '#9fb6bd'; c.fillRect(4 * N, 134, N, 20); for (let i = 0; i < 9; i++) for (let j = 0; j < 3 - (i % 2); j++) rond(4 * N + 20 + i * 27 + j * 3, 148 - j * 7, 8, 4.5, ['#f4efe0', '#b9b4a4', '#e9c96a'][i % 3]);
  for (let k = 0; k < 5; k++) { const g = c.createLinearGradient(0, 0, 0, N); g.addColorStop(0, 'rgba(255,240,205,0.25)'); g.addColorStop(0.55, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,12,8,0.4)'); c.fillStyle = g; c.fillRect(k * N, 0, N, N); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 2;
  return t;
}

/* ---------------------------------------------------------------- le réseau : raccorder une rue à celles qu'elle rejoint
   P : le carrefour ; A : le premier point de la rue neuve, à r mètres de P. Si une ligne d'une autre rue passe par P sans y
   avoir de nœud, elle en reçoit un ; de chaque côté de P, un nœud à r mètres et la diagonale jusqu'à A : on tourne en biais
   (dans un angle droit coupé court, la conduite assistée croit le point visé derrière elle : services.js). Une ligne coupée
   en deux au même endroit garde sa longueur : aucun trajet ne change. */
export function raccorder(reseau, P, A, r = 5.5) {
  const pres = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.06, pts = L => (Array.isArray(L) ? L : L.points), neufs = [];
  for (const L of reseau) {
    const l = pts(L); if (!l || l.propre) continue;
    let i = l.findIndex(p => pres(p, P));
    if (i < 0) for (let k = 1; k < l.length; k++) { const [a, b] = [l[k - 1], l[k]], dx = b[0] - a[0], dz = b[1] - a[1], d = Math.hypot(dx, dz), t = ((P[0] - a[0]) * dx + (P[1] - a[1]) * dz) / (d * d || 1); if (t > 0 && t < 1 && Math.hypot(a[0] + dx * t - P[0], a[1] + dz * t - P[1]) < 0.06) { l.splice(k, 0, [...P]); i = k; break; } }
    if (i < 0) continue;
    for (const s of [1, -1]) {
      // (le long de la ligne, jusqu'à r mètres de P, par-dessus les nœuds plus proches)
      const k = l.findIndex(p => pres(p, P)), loin = p => Math.hypot(p[0] - P[0], p[1] - P[1]); let m = k + s; if (!l[m]) continue;
      while (l[m + s] && loin(l[m]) < r - 0.5) m += s;
      let p = l[m]; const d1 = loin(p), a = l[m - s], d0 = loin(a);
      if (d1 > r + 0.5 && d1 > d0) { const t = (r - d0) / (d1 - d0); p = [a[0] + (p[0] - a[0]) * t, a[1] + (p[1] - a[1]) * t]; l.splice(s > 0 ? m : m + 1, 0, p); }
      if (!neufs.some(n => pres(n[0], p))) neufs.push([[...p], [...A]]);
    }
  }
  reseau.push(...neufs);
  return neufs.length;
}

/* ---------------------------------------------------------------- la construction */
export function construireClos(K) {
  const { scene, contact, atlas, plan, col, plusTard, porteurs, porteur, planter, ORDRE, sansHerbe: SANS_HERBE } = K;
  const rr = hasard(271226); // (son propre tirage au sort : rien ne bouge ailleurs)
  const boites = [], garees = [], flaques = [], reperes = [], reseau = [], VIT = {};
  const lieux = { maisons: [], garees, flaques, reperes, noms: NOMS, plan: PLAN_B, mobilier: [], fenetres: [], vitrines: {}, vie: {} };
  const ANG = { S: 0, N: Math.PI, E: Math.PI / 2, O: -Math.PI / 2 };
  const zone = nom => ({ nom, G: [], D: [], S: [], LO: [] });
  const ZONES = [zone('Le Clos du Bourg, au nord'), zone('Le Clos du Bourg, au sud'), zone('Le Clos du Bourg, le square et la vigne')];
  let H = ZONES[0];
  const neuf11 = it => { it.rang = 11; lieux.mobilier.push(it); return it; }; // (au bout du registre : mobilier.js)
  const repere = (id, nom, genre, x, z, a) => reperes.push({ id, nom, genre, x, z, ...(a ? { a } : {}) });
  // une boîte de collision ; haut : elle compte pour la caméra ; h : on l'enjambe (saut.js) ; it : un meuble qu'on renverse
  const boite = (x0, z0, x1, z1, haut = false, h = 0, it = null) => { const q = [Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1), haut, h]; if (it) it.differee(q); boites.push(q); return q; };
  const sansHerbe = (x0, z0, x1, z1, m = 0.2) => SANS_HERBE.push([Math.min(x0, x1) - m, Math.min(z0, z1) - m, Math.max(x0, x1) + m, Math.max(z0, z1) + m]);
  const feuillage = (g, c) => teinter(g, c, T.feuillage), bois = (g, c) => teinter(g, c, T.bois);
  const NAT = { [T.enrobe]: 'asphalte', [T.gravier]: 'gravier', [T.herbe]: 'herbe' };
  // un sol à plat : son dessus à dy (relief.js, dalle), sa nature (SOLS_B)
  const sole = (x0, z0, x1, z1, c, dy = 0.04, ty, nat = NAT[ty] || 'paves') => {
    if (x1 - x0 < 0.02 || z1 - z0 < 0.02) return;
    const g = B(x1 - x0, 0.06, z1 - z0, c, (x0 + x1) / 2, dy - 0.03, (z0 + z1) / 2); H.S.push(ty === undefined ? g : teinter(g, c, ty));
    dalle([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], dy); sansHerbe(x0, z0, x1, z1, 0.15); SOLS_B.push([x0, z0, x1, z1, nat]);
  };
  const trottoir = (x0, z0, x1, z1) => sole(x0, z0, x1, z1, TROTT, 0.12);
  const bordure = (x0, z0, x1, z1) => { H.S.push(B(Math.abs(x1 - x0) + 0.14, 0.15, Math.abs(z1 - z0) + 0.14, BORD, (x0 + x1) / 2, 0.055, (z0 + z1) / 2)); };
  const peint = (x0, z0, x1, z1, dy = 0.046) => H.S.push(teinter(B(x1 - x0, 0.012, z1 - z0, LIGNE, (x0 + x1) / 2, dy, (z0 + z1) / 2), LIGNE, T.peinture));
  const rect = (x0, z0, x1, z1, c) => plan.push({ t: 'r', x0, z0, x1, z1, c });
  // un arrondi de carrefour : le coin (cx, cz) où se croisent deux bords de chaussée, le trottoir du côté (sx, sz), le rayon
  const arrondi = (cx, cz, sx, sz, r) => {
    const at = new Atelier(), n = 6, ox = cx + sx * r, oz = cz + sz * r, P = Array.from({ length: n + 1 }, (_, k) => { const a = k / n * Math.PI / 2; return [ox - sx * r * Math.sin(a), oz - sz * r * Math.cos(a)]; });
    for (let k = 0; k < n; k++) {
      const [a, b] = [P[k], P[k + 1]];
      at.tri([cx, 0.04, cz], [a[0], 0.04, a[1]], [b[0], 0.04, b[1]], ENR, T.enrobe, [0, 1, 0]); dalle([[cx, cz], a, b, [(cx + b[0]) / 2, (cz + b[1]) / 2]], 0.04);
      at.tri([ox, 0.12, oz], [a[0], 0.12, a[1]], [b[0], 0.12, b[1]], TROTT, T.paves, [0, 1, 0]); dalle([[ox, oz], a, b, [(ox + b[0]) / 2, (oz + b[1]) / 2]], 0.12);
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]); H.S.push(B(l + 0.05, 0.15, 0.14, BORD, (a[0] + b[0]) / 2, 0.055, (a[1] + b[1]) / 2, -Math.atan2(b[1] - a[1], b[0] - a[0])));
    }
    H.S.push(...at.geos()); sansHerbe(cx, cz, ox, oz); SOLS_B.push([Math.min(cx, ox), Math.min(cz, oz), Math.max(cx, ox), Math.max(cz, oz), 'paves'], [Math.min(cx, cx + sx * r * 0.29), Math.min(cz, cz + sz * r * 0.29), Math.max(cx, cx + sx * r * 0.29), Math.max(cz, cz + sz * r * 0.29), 'asphalte']);
  };
  // un passage piéton : des bandes le long de la chaussée ; axe 'x' : la chaussée va d'ouest en est
  const passage = (x0, z0, x1, z1, axe) => { if (axe === 'x') for (let z = z0 + 0.25; z + 0.5 < z1; z += 0.9) peint(x0, z, x1, z + 0.5); else for (let x = x0 + 0.25; x + 0.5 < x1; x += 0.9) peint(x, z0, x + 0.5, z1); };

  /* -- ce qu'on renverse (mobilier.js), les bancs, les arbres */
  const lampadaire = (x, z, dx, dz, y = 0.12) => {
    const it = neuf11(renversable('lampadaire', x, z)), h = 5.4, ex = x + dx * 1.1, ez = z + dz * 1.1;
    // (une crosse et sa cloche : l'éclairage du centre, plus travaillé que celui des avenues)
    H.G.push(...it.geos(C(0.06, 0.095, h, 8, FER, x, y + h / 2, z), C(0.15, 0.18, 0.55, 8, FER, x, y + 0.27, z), C(0.1, 0.1, 0.08, 8, FER, x, y + 2.9, z), B(Math.abs(dx) * 1.1 + 0.06, 0.06, Math.abs(dz) * 1.1 + 0.06, FER, (x + ex) / 2, y + h - 0.03, (z + ez) / 2), B(Math.abs(dx) * 0.62 + 0.045, 0.045, Math.abs(dz) * 0.62 + 0.045, FER, x + dx * 0.3, y + h - 0.5, z + dz * 0.3), C(0.1, 0.3, 0.22, 10, FER, ex, y + h - 0.2, ez), teinter(C(0.24, 0.17, 0.14, 8, LAMPE, ex, y + h - 0.37, ez), LAMPE, T.lampe), S(0.09, FER, x, y + h + 0.05, z)));
    boite(x - 0.15, z - 0.15, x + 0.15, z + 0.15, false, 0, it); sansHerbe(x, z, x, z, 0.25); flaques.push([ex + dx * 0.4, ez + dz * 0.4, 5.5, [it]]);
    return it;
  };
  const candelabre = (x, z, y = 0.1) => {
    const it = neuf11(renversable('reverbere', x, z)), h = 3.4;
    H.G.push(...it.geos(C(0.05, 0.08, h, 8, FER, x, y + h / 2, z), C(0.13, 0.16, 0.42, 8, FER, x, y + 0.21, z), B(0.4, 0.05, 0.4, FER, x, y + h + 0.02, z), teinter(B(0.3, 0.36, 0.3, LAMPE, x, y + h + 0.22, z), LAMPE, T.lampe), C(0, 0.28, 0.18, 4, FER, x, y + h + 0.49, z, 'y', Math.PI / 4)));
    boite(x - 0.14, z - 0.14, x + 0.14, z + 0.14, false, 0, it); flaques.push([x, z, 4.4, [it]]);
    return it;
  };
  const potelet = (x, z, y = 0.12) => { const it = neuf11(renversable('potelet', x, z)); H.G.push(...it.geos(C(0.045, 0.06, 0.9, 8, FER, x, y + 0.45, z), S(0.075, FER, x, y + 0.94, z, 1, 1, 1, 0))); boite(x - 0.09, z - 0.09, x + 0.09, z + 0.09, false, 0, it); };
  const corbeille = (x, z, y = 0.12) => { const it = neuf11(renversable('corbeille', x, z)); H.G.push(...it.geos(C(0.24, 0.22, 0.75, 10, '#2f5d3a', x, y + 0.45, z), C(0.02, 0.02, 0.1, 4, ANTH, x, y + 0.04, z), C(0.25, 0.25, 0.05, 10, '#24482f', x, y + 0.85, z))); boite(x - 0.25, z - 0.25, x + 0.25, z + 0.25, false, 0, it); };
  const poubelle = (x, z, rot, jaune = false, y = 0.12) => {
    const vx = Math.sin(rot), vz = Math.cos(rot), P = (lx, lz) => [x + lx * vz + lz * vx, z + lz * vz - lx * vx], it = neuf11(renversable('poubelle', x, z));
    const cuve = '#55595f', cou = jaune ? '#d6a92a' : '#3f4348', [hx, hz] = P(0, -0.36), [ax, az] = P(-0.28, -0.27), [bx, bz] = P(0.28, -0.27), [cx, cz] = P(0, -0.37);
    H.G.push(...it.geos(B(0.58, 0.95, 0.68, cuve, x, y + 0.48, z, rot), B(0.48, 0.04, 0.04, cou, hx, y + 0.9, hz, rot), C(0.09, 0.09, 0.05, 8, '#1d1d1d', ax, y + 0.09, az, 'x', rot), C(0.09, 0.09, 0.05, 8, '#1d1d1d', bx, y + 0.09, bz, 'x', rot)),
      ...it.abattant(cx, y + 0.95, cz, -vz, vx, 1.9, B(0.62, 0.06, 0.74, cou, x, y + 0.98, z, rot)));
    const ex = Math.abs(vx) > 0.5 ? 0.7 : 0.6, ez = Math.abs(vx) > 0.5 ? 0.6 : 0.7;
    boite(x - ex / 2, z - ez / 2, x + ex / 2, z + ez / 2, false, 0, it);
    const a0 = contact.a.length; contact.tache(x, z, ex, ez * 0.93, 0.3, y + 0.07); it.tache(a0, contact.a.length);
  };
  const boiteAuxLettres = (bx, bz, rot, cb, y = 0.12) => {
    const vx = Math.sin(rot), vz = Math.cos(rot), it = neuf11(renversable('boite', bx, bz));
    H.G.push(...it.geos(B(0.08, 1.05, 0.08, '#4a3324', bx, y + 0.52, bz), B(0.42, 0.3, 0.27, cb, bx - vx * 0.015, y + 1.15, bz - vz * 0.015, rot)),
      ...it.abattant(bx + vx * 0.15, y + 1.0, bz + vz * 0.15, vz, -vx, 1.75, B(0.42, 0.3, 0.03, cb, bx + vx * 0.135, y + 1.15, bz + vz * 0.135, rot), B(0.3, 0.025, 0.015, '#d9cdb2', bx + vx * 0.155, y + 1.2, bz + vz * 0.155, rot)));
    boite(bx - 0.2, bz - 0.2, bx + 0.2, bz + 0.2, false, 0, it);
  };
  // un panneau : faces [[px l, px h, dessin, l, h, y, cap, nu]]
  const panneau = (x, z, faces, hp = 2.75, y = 0.12) => {
    const it = neuf11(renversable('panneau', x, z)), gs = [B(0.06, hp, 0.06, '#8d9196', x, y + hp / 2, z)];
    for (const [w, h, dessin, w3, h3, yy, cap, nu] of faces) { const nx = Math.sin(cap), nz = Math.cos(cap); atlas.poser(w, h, dessin, w3, h3, x + nx * 0.05, y + yy, z + nz * 0.05, cap); it.face(atlas.dernier); if (!nu) gs.push(B(w3 + 0.03, h3 + 0.03, 0.03, '#8d9196', x + nx * 0.03, y + yy, z + nz * 0.03, cap)); }
    H.G.push(...it.geos(...gs)); boite(x - 0.12, z - 0.12, x + 0.12, z + 0.12, false, 0, it); sansHerbe(x, z, x, z, 0.2);
  };
  const arbre = (espece, x, z, h, r, fosse = false) => { planter(espece, x, 0, z, h, { R: r }); boite(x - 0.28, z - 0.28, x + 0.28, z + 0.28); plan.push({ t: 'a', x, z, r: r * 0.8 }); if (fosse) H.S.push(teinter(B(1.3, 0.05, 1.3, '#6b5a48', x, 0.115, z), '#6b5a48', T.terre), B(1.5, 0.06, 1.5, FER, x, 0.1, z)); };
  const banc = (x, z, cap, y = 0.12) => {
    const t = Math.abs(Math.sin(cap)) > 0.5, nx = Math.sin(cap), nz = Math.cos(cap);
    for (const k of [-0.14, 0, 0.14]) H.G.push(bois(B(t ? 0.12 : 1.7, 0.05, t ? 1.7 : 0.12, BOIS_CLAIR, x + nx * k, y + 0.45, z + nz * k), BOIS_CLAIR));
    for (const yy of [0.62, 0.8]) H.G.push(bois(B(t ? 0.05 : 1.7, 0.12, t ? 1.7 : 0.05, BOIS_CLAIR, x - nx * 0.23, y + yy, z - nz * 0.23), BOIS_CLAIR));
    for (const s of [-0.7, 0.7]) H.G.push(B(t ? 0.46 : 0.06, 0.05, t ? 0.06 : 0.46, FER, x + (t ? 0 : s), y + 0.4, z + (t ? s : 0)), B(0.06, 0.85, 0.06, FER, x - nx * 0.21 + (t ? 0 : s), y + 0.42, z - nz * 0.21 + (t ? s : 0)), B(0.06, 0.42, 0.06, FER, x + nx * 0.18 + (t ? 0 : s), y + 0.21, z + nz * 0.18 + (t ? s : 0)));
    boite(x - (t ? 0.3 : 0.9), z - (t ? 0.9 : 0.3), x + (t ? 0.3 : 0.9), z + (t ? 0.9 : 0.3), false, 0.6); contact.tache(x, z, t ? 0.6 : 1.8, t ? 1.8 : 0.6, 0.28, y + 0.02);
    return [x + nx * 0.02, z + nz * 0.02, cap];
  };
  // un mur (le long de x ou de z) et son chaperon : bas, on l'enjambe ; une grille de fer sur un mur bahut ; une haie
  const mur = (x0, z0, x1, z1, h, c = MOELLONS[0], chap = APPUI) => {
    H.G.push(B(x1 - x0, h + 0.2, z1 - z0, c, (x0 + x1) / 2, (h - 0.2) / 2, (z0 + z1) / 2), B(x1 - x0 + 0.1, 0.09, z1 - z0 + 0.1, chap, (x0 + x1) / 2, h + 0.045, (z0 + z1) / 2));
    if (h > 1.2) H.LO.push(B(x1 - x0, h, z1 - z0, c, (x0 + x1) / 2, h / 2, (z0 + z1) / 2));
    contact.jupe(x0, z0, x1, z1, 0.5, 0.3); plan.push({ t: 'b', x0, z0, x1, z1 }); sansHerbe(x0, z0, x1, z1, 0.1);
    return boite(x0, z0, x1, z1, false, h <= 1.0 ? h + 0.09 : 0);
  };
  const barreaux = (x0, z0, x1, z1, y0, y1, pas = 0.14, pointe = true, c = FER) => { const l = Math.max(x1 - x0, z1 - z0), t = z1 - z0 > x1 - x0, xm = (x0 + x1) / 2, zm = (z0 + z1) / 2, n = Math.max(1, Math.round(l / pas)); for (const y of [y0 + 0.08, y1 - 0.1]) H.G.push(B(t ? 0.035 : l, 0.04, t ? l : 0.035, c, xm, y, zm)); for (let k = 0; k <= n; k++) { const u = -l / 2 + k * l / n; H.D.push(B(0.022, y1 - y0, 0.022, c, xm + (t ? 0 : u), (y0 + y1) / 2, zm + (t ? u : 0))); if (pointe) H.D.push(C(0, 0.03, 0.09, 4, c, xm + (t ? 0 : u), y1 + 0.04, zm + (t ? u : 0))); } };
  const grille = (x0, z0, x1, z1) => { const b = mur(x0, z0, x1, z1, 0.55, TUF); b[5] = 0; barreaux(x0, z0, x1, z1, 0.64, 1.6); };
  const haie = (x0, z0, x1, z1, h = 1.5, c = HAIE) => { H.G.push(feuillage(B(x1 - x0, h, z1 - z0, c, (x0 + x1) / 2, h / 2, (z0 + z1) / 2), c), feuillage(B(x1 - x0 - 0.16, 0.12, z1 - z0 - 0.16, c, (x0 + x1) / 2, h + 0.05, (z0 + z1) / 2), c)); H.LO.push(B(x1 - x0, h, z1 - z0, c, (x0 + x1) / 2, h / 2, (z0 + z1) / 2)); boite(x0, z0, x1, z1); rect(x0, z0, x1, z1, '#5f7a45'); sansHerbe(x0, z0, x1, z1, 0.1); };
  const pilier = (x, z, h = 1.9) => { H.G.push(B(0.44, h, 0.44, TUF, x, h / 2, z), B(0.56, 0.1, 0.56, APPUI, x, h + 0.05, z), S(0.17, PIERRE, x, h + 0.24, z)); boite(x - 0.23, z - 0.23, x + 0.23, z + 0.23); };
  // un portail de fer à deux vantaux, fermé (il arrête), le long de x
  const portail = (x0, x1, z, h = 1.8, c = FER) => { for (const [a, b] of [[x0, (x0 + x1) / 2 - 0.03], [(x0 + x1) / 2 + 0.03, x1]]) { barreaux(a, z - 0.02, b, z + 0.02, 0.1, h, 0.13, true, c); H.G.push(B(b - a, 0.5, 0.03, c, (a + b) / 2, 0.4, z)); } boite(x0, z - 0.1, x1, z + 0.1); };
  const buis = (x, z, r = 0.42, y = 0) => { H.G.push(feuillage(S(r, BUIS, x, y + r * 0.9, z, 1, 0.95, 1, 1), BUIS)); };
  const pot = (x, z, y = 0.12, c = '#9a5a3e', f = BUIS) => { H.G.push(C(0.2, 0.15, 0.34, 8, c, x, y + 0.17, z), feuillage(S(0.25, f, x, y + 0.5, z, 1, 0.95, 1, 1), f)); };
  const abri = (x, z, c = '#7d6b55', t = false) => { const w = t ? 2 : 2.4, d = t ? 2.4 : 2; H.G.push(bois(B(w, 2, d, c, x, 1, z), c), ...toit(w, d, 0.55, ARD[1], x, 2, z, t, { mur: '#7d6b55', egout: 0.18, rive: 0.12, ep: 0.08 }), B(0.8, 1.75, 0.03, '#4a3324', x, 0.9, z + d / 2 + 0.015)); H.LO.push(B(w, 2.4, d, c, x, 1.2, z)); boite(x - w / 2, z - d / 2, x + w / 2, z + d / 2); plan.push({ t: 'b', x0: x - w / 2, z0: z - d / 2, x1: x + w / 2, z1: z + d / 2 }); };
  const potager = (x, z, t = false) => { const w = t ? 1.1 : 2.4, d = t ? 2.4 : 1.1; H.G.push(bois(B(w, 0.26, d, BOIS_CLAIR, x, 0.13, z), BOIS_CLAIR), B(w - 0.14, 0.03, d - 0.14, TERRE, x, 0.27, z)); for (let i = 0; i < 5; i++) H.D.push(feuillage(S(0.15, '#5d7a3a', x + (t ? 0 : -0.9 + i * 0.45), 0.38, z + (t ? -0.9 + i * 0.45 : 0), 1, 0.8, 1), '#5d7a3a')); boite(x - w / 2, z - d / 2, x + w / 2, z + d / 2, false, 0.3); };
  const linge = (x0, z, x1) => { for (const x of [x0, x1]) { H.G.push(B(0.07, 1.9, 0.07, '#8d9196', x, 0.95, z)); boite(x - 0.1, z - 0.1, x + 0.1, z + 0.1); } H.D.push(B(x1 - x0, 0.015, 0.015, ALU, (x0 + x1) / 2, 1.85, z)); for (const [t, w, h, c] of [[0.24, 1.0, 0.95, '#f4f1ea'], [0.56, 0.55, 0.6, '#b9c7d6'], [0.8, 0.6, 0.75, '#e6c9c0']]) H.G.push(B(w, h, 0.03, c, x0 + (x1 - x0) * t, 1.84 - h / 2, z)); };
  const tableJardin = (x, z, y = 0.05) => { H.G.push(bois(B(1.4, 0.06, 0.8, BOIS_CLAIR, x, y + 0.75, z), BOIS_CLAIR)); for (const [a, b] of [[-0.55, -0.28], [0.55, -0.28], [-0.55, 0.28], [0.55, 0.28]]) H.D.push(B(0.06, 0.72, 0.06, BOIS, x + a, y + 0.37, z + b)); for (const s of [-1, 1]) H.G.push(bois(B(1.3, 0.05, 0.28, BOIS_CLAIR, x, y + 0.45, z + s * 0.68), BOIS_CLAIR)); for (const s of [-1, 1]) for (const a of [-0.5, 0.5]) H.D.push(B(0.06, 0.43, 0.24, BOIS, x + a, y + 0.22, z + s * 0.68)); boite(x - 0.75, z - 0.82, x + 0.75, z + 0.82, false, 0.85); };
  const velo = (x, z, rot, c) => { const g = []; for (const s of [-0.52, 0.52]) { for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; g.push(B(0.03, 0.225, 0.03, '#1d1d1f').rotateX(-a).translate(0, 0.34 + Math.sin(a) * 0.33, s + Math.cos(a) * 0.33)); } g.push(C(0.03, 0.03, 0.06, 6, ALU, 0, 0.34, s, 'x')); } const tube = (a, b) => { const dy = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dy, dz); g.push(B(0.035, 0.035, l, c).rotateX(-Math.atan2(dy, dz)).translate(0, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2)); }; tube([0.34, -0.52], [0.36, -0.08]); tube([0.36, -0.08], [0.82, -0.2]); tube([0.36, -0.08], [0.74, 0.36]); tube([0.78, -0.18], [0.78, 0.35]); tube([0.34, 0.52], [0.98, 0.32]); g.push(B(0.14, 0.05, 0.24, '#2b2622', 0, 0.88, -0.22), B(0.52, 0.03, 0.03, FER, 0, 1.0, 0.3)); for (const q of g) { tournerY(q, rot); deplacer(q, x, 0.1, z); H.D.push(q); } };

  /* -- un bâtiment : un logis (hameaux.js) et ce que la ville y ajoute, dans le même repère (la façade vers +z). En plus des
     options de logis : croup (un toit à croupes), bandes (les bandeaux d'étage : leurs hauteurs), pf (les portes-fenêtres :
     { f, u, y (leur seuil), bal: [longueur, avancée] un balcon, ou un garde-corps }), bout (les boutiques : { id, u, l,
     porte: le côté de la porte, f }), pans (des pans de bois sur l'étage : [y0, y1]), plus(poser) : ce qu'on veut (poser(face,
     géométries, détails) : z = 0 au nu du mur). passe : [largeur, hauteur], un porche qui traverse (le logis posé dessus). */
  const batir = (o, x, z, rot, id, y = 0) => {
    o = blanchir(o, x, z, id); // (les maisons blanches : blancs.js)
    const { w, d } = o, m = logis({ ...o, ...(o.croup ? { toitG: croupes } : {}) }, rr), zF = d / 2;
    const pose = (f, gs, dd = []) => { const a = ANG[f], dx = f === 'E' ? w / 2 : f === 'O' ? -w / 2 : 0, dz = f === 'S' ? zF : f === 'N' ? -zF : 0; for (const [l, dest] of [[gs, m.G], [dd, m.D]]) for (const g of l) { if (a) tournerY(g, a); deplacer(g, dx, 0, dz); dest.push(g); } };
    const ens = [], vit = [];
    for (const yb of o.bandes || []) { for (const f of ['S', 'N']) pose(f, [B(w + 0.08, 0.16, 0.1, APPUI, 0, yb, 0.04)]); for (const f of ['E', 'O']) pose(f, [B(d + 0.08, 0.16, 0.1, APPUI, 0, yb, 0.04)]); }
    for (const q of o.pf || []) {
      const f = q.f || 'S', u = q.u, g = [], dd = [], vol = q.volets === undefined ? o.volets : q.volets, cv = rr() < 0.2 ? '#4a3a2a' : VITRE;
      g.push(B(1.24, 2.3, 0.014, TAILLE, u, q.y + 1.15, 0.007), B(1.04, 2.16, 0.08, '#efe7d6', u, q.y + 1.08, 0.02), B(0.84, 1.98, 0.1, cv, u, q.y + 1.07, 0.03)); if (cv === VITRE) m.F.push([f, u, q.y + 1.07, 0.083, 0.84, 1.98]);
      dd.push(B(0.05, 1.98, 0.02, '#efe7d6', u, q.y + 1.07, 0.088)); for (const k of [0.55, 1.2]) dd.push(B(0.84, 0.03, 0.02, '#efe7d6', u, q.y + 0.1 + k, 0.088));
      if (vol) g.push(B(0.5, 2.14, 0.05, vol, u - 0.8, q.y + 1.08, 0.04), B(0.5, 2.14, 0.05, vol, u + 0.8, q.y + 1.08, 0.04));
      const [l, p] = q.bal || [1.5, 0.22];
      if (q.bal !== null) {
        g.push(B(l, 0.15, p, APPUI, u, q.y - 0.05, p / 2), B(l, 0.045, 0.045, FER, u, q.y + 1.0, p - 0.05), B(l, 0.035, 0.035, FER, u, q.y + 0.12, p - 0.05));
        if (p > 0.5) for (const s of [-1, 1]) g.push(B(0.16, 0.36, p * 0.72, APPUI, u + s * (l / 2 - 0.35), q.y - 0.28, p * 0.36), B(0.045, 0.045, p, FER, u + s * (l / 2 - 0.03), q.y + 1.0, p / 2));
        const n = Math.round(l / 0.13); for (let k = 0; k <= n; k++) dd.push(B(0.02, 0.92, 0.02, FER, u - l / 2 + 0.03 + k * (l - 0.06) / n, q.y + 0.54, p - 0.05));
        if (p > 0.5) for (const s of [-1, 1]) for (let k = 1; k < p / 0.14; k++) dd.push(B(0.02, 0.92, 0.02, FER, u + s * (l / 2 - 0.03), q.y + 0.54, k * 0.14));
        if (q.fleurs) for (let k = 0; k < Math.floor(l / 0.42); k++) g.push(feuillage(S(0.15, k % 3 ? '#8e4a6a' : '#5d7a3a', u - l / 2 + 0.3 + k * 0.42, q.y + 0.86, p + 0.06, 1, 0.8, 0.8, 0), k % 3 ? '#8e4a6a' : '#5d7a3a')), dd.push(B(0.38, 0.14, 0.18, '#7a4a32', u - l / 2 + 0.3 + k * 0.42, q.y + 0.74, p + 0.06));
      }
      pose(f, g, dd);
    }
    // une devanture : l'encadrement de bois peint, le soubassement à panneaux, la vitrine et la porte, le bandeau, la corniche,
    // le store ; l'enseigne et l'intérieur peint passent par l'atlas et par VIT
    for (const q of o.bout || []) {
      const f = q.f || 'S', Bq = BOUTIQUES[q.id], c = Bq.coul, g = [], dd = [], u = q.u, l = q.l, lp = 1.05, sp = q.porte ?? 1, up = u + sp * (l / 2 - 0.28 - lp / 2), lv = l - 0.28 * 2 - lp - 0.2, uv = u - sp * (l / 2 - 0.28 - lv / 2);
      g.push(B(l, 3.05, 0.12, c, u, 1.525, 0.05), B(l + 0.16, 0.12, 0.34, c, u, 3.1, 0.15), B(l, 0.62, 0.2, c, u, 2.76, 0.08));
      for (const s of [-1, 1]) g.push(B(0.2, 2.5, 0.2, c, u + s * (l / 2 - 0.1), 1.25, 0.09), B(0.26, 0.34, 0.24, APPUI, u + s * (l / 2 - 0.1), 0.17, 0.1));
      g.push(B(lv, 1.78, 0.05, VITRE, uv, 1.52, 0.105), B(lv + 0.12, 0.07, 0.2, c, uv, 0.58, 0.12), B(lp - 0.24, 1.86, 0.05, VITRE, up, 1.42, 0.105), B(lp + 0.3, 0.12, 0.45, '#cbbf9f', up, 0.06, 0.24));
      const n = Math.max(1, Math.round(lv / 1.3)); for (let k = 1; k < n; k++) dd.push(B(0.05, 1.78, 0.04, c, uv - lv / 2 + k * lv / n, 1.52, 0.145)); dd.push(B(lv, 0.04, 0.04, c, uv, 2.02, 0.145));
      for (let k = 0; k < n; k++) dd.push(B(lv / n - 0.2, 0.3, 0.02, APPUI, uv - lv / 2 + (k + 0.5) * lv / n, 0.33, 0.115), B(lv / n - 0.26, 0.24, 0.02, c, uv - lv / 2 + (k + 0.5) * lv / n, 0.33, 0.121));
      dd.push(B(0.03, 0.5, 0.05, '#c9a55a', up - sp * 0.32, 1.12, 0.15));
      if (Bq.banne) { const at = new Atelier(), nb = Math.round((l - 0.3) / 0.36), lb = (l - 0.3) / nb; for (let k = 0; k < nb; k++) { const a = u - l / 2 + 0.15 + k * lb, b = a + lb, cb = Bq.banne[k % 2]; at.quad([a, 2.98, 0.24], [b, 2.98, 0.24], [b, 2.42, 1.28], [a, 2.42, 1.28], cb, T.lisse, [0, 1, 0.5]); at.quad([a, 2.96, 0.24], [b, 2.96, 0.24], [b, 2.4, 1.28], [a, 2.4, 1.28], cb, T.lisse, [0, -1, -0.5]); at.quad([a, 2.42, 1.285], [b, 2.42, 1.285], [b, 2.24, 1.285], [a, 2.24, 1.285], cb, T.lisse, [0, 0, 1]); } g.push(...at.geos()); for (const s of [-1, 1]) dd.push(B(0.03, 0.03, 1.1, FER, u + s * (l / 2 - 0.2), 2.44, 0.7)); }
      pose(f, g, dd);
      vit.push([q.id, f, uv, 1.52, lv, 1.78, 0.02, 0.98], [q.id, f, up, 1.42, lp - 0.24, 1.86, 0.4, 0.62]); ens.push([q.id, f, u, l, Bq]);
      (o.portes || (o.portes = {}))[q.id] = [up, f];
    }
    if (o.pans) { const [y0, y1] = o.pans, c = '#5b3a2a', g = [], n = Math.round(w / 1.05); for (const yy of [y0, y1]) g.push(B(w, 0.2, 0.05, c, 0, yy, 0.015)); for (let k = 0; k <= n; k++) g.push(B(0.16, y1 - y0, 0.045, c, -w / 2 + 0.08 + k * (w - 0.16) / n, (y0 + y1) / 2, 0.01)); for (const s of [-1, 1]) { const q = B(0.14, 2.1, 0.04, c); q.rotateZ(s * 0.42).translate(s * (w / 2 - 0.62), (y0 + y1) / 2, 0.012); g.push(q); } pose('S', g); }
    // les descentes d'eau, aux deux bouts de la façade
    if (o.eau !== false) for (const s of o.eau || [1]) pose('S', [], [C(0.05, 0.05, o.h - 0.3, 6, ZINC, s * (w / 2 - 0.16), (o.h - 0.3) / 2 + 0.1, 0.08)]);
    if (o.plus) o.plus(pose, m);
    const t = Math.abs(Math.sin(rot)) > 0.5, ex = (t ? d : w) / 2, ez = (t ? w : d) / 2;
    for (const [src, dst] of [[m.G, H.G], [m.D, H.D], [m.LO, H.LO]]) for (const g of src) { if (rot) tournerY(g, rot); deplacer(g, x, y, z); dst.push(g); }
    const q = { id, x, z, y, rot, w, d, h: o.h + y, x0: x - ex, z0: z - ez, x1: x + ex, z1: z + ez, faite: y + m.faite, feu: !!(o.chem && o.chem.length), etages: o.et ?? 1, bouts: (o.bout || []).map(b => b.id) };
    const co = Math.cos(rot), si = Math.sin(rot);
    q.F = (u, e = 0, f = 'S') => { const a = ANG[f], lx = u * Math.cos(a) + e * Math.sin(a) + (f === 'E' ? w / 2 : f === 'O' ? -w / 2 : 0), lz = e * Math.cos(a) - u * Math.sin(a) + (f === 'S' ? zF : f === 'N' ? -zF : 0); return [x + lx * co + lz * si, z + lz * co - lx * si, a + rot]; };
    if (o.passe) { // (deux jambes, et le dessus qui ne compte qu'à partir de l'étage)
      const [lp, hp] = o.passe; for (const s of [-1, 1]) { const [xa, za] = q.F(s * lp / 2, 0), [xb, zb] = q.F(s * w / 2, -d); boite(xa, za, xb, zb, true); contact.jupe(Math.min(xa, xb), Math.min(za, zb), Math.max(xa, xb), Math.max(za, zb), 0.8, 0.4); }
      boite(q.x0, q.z0, q.x1, q.z1, true).apres = b => { b.sur = hp; };
    } else { boite(q.x0, q.z0, q.x1, q.z1, true); contact.jupe(q.x0, q.z0, q.x1, q.z1, 0.9, 0.42, 0.06); }
    plan.push({ t: 'b', x0: q.x0, z0: q.z0, x1: q.x1, z1: q.z1 }); sansHerbe(q.x0, q.z0, q.x1, q.z1, 0.4);
    lieux.maisons.push(q);
    for (const [f, u, yy, e, l, hf] of m.F) { const [fx, fz, cap] = q.F(u, e, f); lieux.fenetres.push([fx, y + yy, fz, cap, l, hf, 0, lieux.maisons.length]); }
    for (const [bid, f, u, yy, l, hv, u0, u1] of vit) {
      const V = VIT[bid] || (VIT[bid] = { lum: [], rideau: [] }), [vx, vz, cap] = q.F(u, 0.134, f), p = new THREE.PlaneGeometry(l - 0.02, hv - 0.02), a = p.attributes.uv, k = BOUTIQUES[bid].k;
      for (let i = 0; i < a.count; i++) a.setXY(i, (k + u0 + (u1 - u0) * a.getX(i)) / 5, 0.05 + 0.93 * a.getY(i));
      p.rotateY(cap); p.translate(vx, yy, vz); V.lum.push(p);
      const [rx, rz] = q.F(u, 0.16, f); V.rideau.push(B(l, hv, 0.03, '#aeb2b6', rx, yy, rz, cap)); for (let r = yy - hv / 2 + 0.12; r < yy + hv / 2; r += 0.22) { const [sx, sz] = q.F(u, 0.18, f); V.rideau.push(B(l, 0.03, 0.02, '#8f9398', sx, r, sz, cap)); }
    }
    for (const [bid, f, u, l, Bq] of ens) { const [ex2, ez2, cap] = q.F(u, 0.19, f), le = Math.min(l - 0.5, 4.6); atlas.poser(Math.round(110 * le), 56, ENSEIGNE(NOMS[bid], Bq.coul, Bq.encre, bid === 'coiffeur' ? 'Arial, sans-serif' : undefined), le, 0.5, ex2, 2.78, ez2, cap); }
    const p = (o.ouv || []).find(v => v.t === 'p' && v.f === 'S') || o.porteVie;
    if (p) { q.porte = q.F(p.u, 0).slice(0, 2); q.seuil = q.F(p.u, 0.85).slice(0, 2); if (o.couronne) couronne(...q.F(p.u, 0.17), y + 1.72); }
    for (const bid in o.portes || {}) { const [up, f] = o.portes[bid]; lieux.vie[bid] = q.F(up, 0.95, f); const [rx, rz] = q.F(up, 1.3, f); repere(bid, NOMS[bid], 'commerce', +rx.toFixed(2), +rz.toFixed(2)); }
    return q;
  };
  const couronne = (x, z, cap, y) => { const g = []; for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, c = k % 2 ? '#2f5d3a' : '#3d6b3a'; g.push(feuillage(S(0.07, c, Math.cos(a) * 0.19, Math.sin(a) * 0.19, 0, 1, 1, 0.7, 0), c)); } g.push(B(0.16, 0.09, 0.05, '#b8202a', 0, -0.2, 0.03), S(0.03, '#b8202a', 0.12, 0.12, 0.05, 1, 1, 1, 0)); for (const q of g) { if (cap) tournerY(q, cap); deplacer(q, x, y, z); H.D.push(q); } };
  const rangee = (f, w, n, y, porte = -1) => Array.from({ length: n }, (_, i) => ({ f, u: -w / 2 + (i + 0.5) * w / n, y, t: i === porte ? 'p' : 'f' }));

  voies();
  nord();
  sud();
  cour();
  treilles();
  square();
  vigne();
  quartier();

  /* -- les maillages : par zone, de près (le décor et son ombre, les détails, les sols) et de loin (la silhouette) */
  const maillage = (liste, nom, ombre = true) => {
    const plages = [];
    let n0 = 0;
    for (let i = 0; i < liste.length; i++) {
      let g = liste[i];
      if (g.index) g = liste[i] = g.toNonIndexed();
      if (g.attributes.uv) g.deleteAttribute('uv');
      if (!g.attributes.aMat) teinter(g, '#ffffff');
      const c = g.attributes.position.count;
      if (g.userData.plage) plages.push(g.userData.plage, n0, c);
      n0 += c;
    }
    const geo = indexer(fusion(liste), true), m = new THREE.Mesh(geo, MAT);
    for (let i = 0; i < plages.length; i += 3) { const P = plages[i], d = P.morceaux[P.morceaux.length - 1]; if (d && d.m === m && d.i0 + d.n === plages[i + 1]) d.n += plages[i + 2]; else P.morceaux.push({ m, i0: plages[i + 1], n: plages[i + 2] }); }
    m.castShadow = ombre; m.receiveShadow = true; m.renderOrder = ORDRE.bati; m.name = nom; m.matrixAutoUpdate = false;
    geo.computeBoundingBox(); geo.computeBoundingSphere();
    return m;
  };
  const groupes = [];
  for (const h of ZONES) {
    const proche = new THREE.Group(); proche.name = h.nom + ', de près'; proche.matrixAutoUpdate = false;
    h.LO.push(...facades(h.G, h.D)); // (les fenêtres, les volets et les portes dans la silhouette : modeles.js)
    const gros = maillage(h.G, h.nom + ' : décor'); proche.add(gros); porteurs.push(porteur(gros, gros.geometry.boundingBox));
    const det = maillage(h.D, h.nom + ' : détails', false); proche.add(det);
    // (27/12/2026, le lot du moteur) Les sols aussi dans le maillage de loin : la silhouette seule laissait les chaussées,
    // les trottoirs et les cours disparaître avec le groupe de près (les rues s'effaçaient vues de haut ou de loin). Une
    // copie, prise avant la fusion (qui vide ses morceaux) : quelques centaines de triangles, aucun appel de dessin de plus.
    const solsLoin = h.S.map(g => { const c = g.clone(); c.userData = {}; return c; });
    const sols = maillage(h.S, h.nom + ' : sols', false); sols.renderOrder = ORDRE.sol; proche.add(sols);
    const loin = maillage(h.LO.concat(solsLoin), h.nom + ', de loin', false); loin.visible = false;
    scene.add(proche, loin);
    const bx = gros.geometry.boundingBox.clone();
    lod.ajouter(proche, { niveaux: [proche, loin], tailles: [QUARTIER.taille], boite: bx });
    lod.ajouter(det, { taille: QUARTIER.detail, boite: det.geometry.boundingBox });
    groupes.push({ nom: h.nom, proche, loin, gros, det, sols, boite: bx });
    for (const l of [h.G, h.D, h.S, h.LO]) l.length = 0;
  }
  // les vitrines : l'intérieur éclairé quand c'est ouvert, le rideau quand c'est fermé (VieClos)
  {
    const mat = lieux.matVitrines = new THREE.MeshBasicMaterial({ map: texBoutiques(), color: '#ffffff', polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -1 });
    for (const id in VIT) {
      const lum = new THREE.Mesh(fusion(VIT[id].lum), mat); lum.name = 'vitrine éclairée, ' + id; lum.matrixAutoUpdate = false; lum.visible = false; lum.renderOrder = 2;
      const rideau = maillage(VIT[id].rideau, 'rideau baissé, ' + id, false); rideau.visible = false;
      scene.add(lum, rideau); lieux.vitrines[id] = { lum, rideau, ouvert: null };
    }
  }
  plusTard.push(() => { for (const q of boites) { const bo = lier(q, col.boite(q[0], q[1], q[2], q[3])); bo.haut = q[4]; if (q[5]) bo.h = q[5]; if (q.apres) q.apres(bo); } boites.length = 0; });
  return { lieux, reseau, groupes };

  /* ================================================================ les voies */
  function voies() {
    H = ZONES[0];
    const P = PLAN_B.pressoir, R = PLAN_B.treilles, zN = P.z - P.demi, zS = P.z + P.demi, xO = R.x - R.demi, xE = R.x + R.demi, r = 4;
    // la rue du Pressoir, son axe en tirets ; ses arrondis sur la rue des Vendangeurs (P1), la rue des Treilles (P2), la rocade (P3)
    sole(P.x0, zN, P.x1, zS, ENR, 0.04, T.enrobe); plan.push({ t: 'l', pts: [[PLAN_B.P1[0], P.z], [P.x1, P.z]], c: '#5d6068', w: 6 });
    for (let x = P.x0 + 8; x < P.x1 - 9; x += 6) if (Math.abs(x + 1.5 - R.x) > 8) peint(x, P.z - 0.06, x + 3, P.z + 0.06);
    // (P1, P3, P4 : leurs arrondis sont dessinés par services.js, avec la rue des Vendangeurs, la rocade et l'avenue)
     arrondi(xO, zS, -1, 1, r); arrondi(xE, zS, 1, 1, r);
    // les cédez-le-passage peints (la file de droite), les passages piétons
    for (let k = 0; k < 3; k++) { peint(P.x0 + 0.75, zN + 0.3 + k * 0.9, P.x0 + 1.05, zN + 0.8 + k * 0.9); peint(P.x1 - 1.05, zS - 0.8 - k * 0.9, P.x1 - 0.75, zS - 0.3 - k * 0.9); peint(xE - 0.8 - k * 0.9, zS + 0.7, xE - 0.3 - k * 0.9, zS + 1.0); }
    passage(55.4, zN, 57.8, zS, 'x'); passage(103.2, zN, 105.6, zS, 'x'); passage(170.2, zN, 172.6, zS, 'x');
    // au nord : le trottoir au pied des façades (z de 52,7 à 54,9), puis la bande où alternent stationnement et arbres
    const zf = 52.7, zb = 54.9, BAIES = [[95, 100.9], [119.4, 125.2], [133, 144.4], [147, 153], [166.6, 172.2]], ENTREES = [[127.4, 130.6], [155.6, 159], [161.4, 164.8]];
    let a = 88; for (const [e0, e1] of ENTREES) { trottoir(a, zf, e0, zb); sole(e0, zf, e1, zN, PAVE, 0.07, T.paves); a = e1; } trottoir(a, zf, 173.9, zb);
    const occ = [...BAIES, ...ENTREES].sort((p, q) => p[0] - q[0]); a = 88;
    for (const [e0, e1] of [...occ, [173.9, 173.9]]) { if (e0 - a > 0.1) { trottoir(a, zb, e0, zN); bordure(a, zN, e0, zN); } a = e1; }
    for (const [b0, b1] of BAIES) { sole(b0, zb, b1, zN, PAVES, 0.045, T.petitsPaves); bordure(b0, zb, b1, zb); bordure(b0, zb, b0, zN); bordure(b1, zb, b1, zN); peint(b0, zN - 0.05, b1, zN + 0.05); const n = Math.round((b1 - b0) / 5.7); for (let k = 1; k < n; k++) peint(b0 + k * (b1 - b0) / n - 0.05, zb + 0.1, b0 + k * (b1 - b0) / n + 0.05, zN, 0.052); rect(b0, zb, b1, zN, '#8f8a80'); }
    rect(88, zf, 173.9, zb, '#c9c3b6'); lieux.vie.baies = BAIES;
    const O = -Math.PI / 2;
    garees.push([98.0, 55.95, O, '#5c6f8a', 0.05], [122.2, 55.95, O, '#8a3a32', 0.05], [135.8, 55.95, O, '#d8cfa6', 0.05], [141.6, 55.95, O, '#3b3f46', 0.05], [150.0, 55.95, O, '#6c8f4e', 0.05], [169.4, 55.95, O, '#8d9aa6', 0.05]);
    for (const [x, e] of [[93.6, 'tilleul'], [117.6, 'erable'], [131.8, 'tilleul'], [145.7, 'erable'], [160.2, 'tilleul']]) arbre(e, x, 55.9, 7.2, 1.9, true);
    for (const x of [109.6, 126.3, 154.3, 165.7]) lampadaire(x, 56.6, 0, 1);
    for (const x of [107.4, 111.4, 113.4, 115.4]) potelet(x, 56.75);
    corbeille(118.9, 54.95); corbeille(146.4, 55.0);
    // au sud : le trottoir, de l'arrondi de P1 à celui de P2 (devant le café, la terrasse), puis le long du clos
    H = ZONES[1];
    trottoir(53.15, zS, xO - r, 65.4); bordure(53.15, zS, xO - r, zS); rect(53.15, zS, xO, 65.4, '#c9c3b6');
    for (const x of [60.8, 83.2, 99.6]) lampadaire(x, 63.35, 0, -1);
    for (const x of [71.0, 75.4]) potelet(x, 63.25);
    corbeille(79.4, 63.45); corbeille(90.2, 63.45);
    // la promenade de la rue des Vendangeurs : l'herbe et les arbres (services.js), le trottoir au pied des quatre maisons
    trottoir(53.4, 67, 55.6, 108.2); trottoir(50.15, 108.2, 55.6, 112); H.S.push(B(0.12, 0.14, 41.2, BORD, 53.34, 0.05, 87.6)); sole(53.15, 65.4, 55.6, 67, TROTT, 0.12); rect(53.4, 67, 55.6, 112, '#c9c3b6');
    lieux.vie.bancO = banc(52.7, 88.4, O, 0); corbeille(52.7, 90.1, 0);
    // la rue des Treilles : la chaussée, les trottoirs des deux côtés, les arrondis sur l'avenue (P4)
    H = ZONES[2];
    sole(xO, R.z0, xE, R.z1, ENR, 0.04, T.enrobe); plan.push({ t: 'l', pts: [[R.x, P.z], [R.x, PLAN_B.P4[1]]], c: '#5d6068', w: 5.6 });
    for (let z = 72.5; z < 126; z += 6) peint(R.x - 0.06, z, R.x + 0.06, z + 3);
    trottoir(107, 67, xO, 131.9); trottoir(xE, 67, xE + 2, 131.9); bordure(xO, 67, xO, 131.9); bordure(xE, 67, xE, 131.9); rect(107, 67, xO, 131.9, '#c9c3b6'); rect(xE, 67, xE + 2, 131.9, '#c9c3b6'); sole(105.2, 65.4, 107, 67, TROTT, 0.121);
    
    passage(xO, 67.8, xE, 70.2, 'z'); passage(xO, 94, xE, 96.2, 'z'); passage(xO, 128.2, xE, 130.6, 'z');
    for (let k = 0; k < 3; k++) peint(xO + 0.3 + k * 0.9, R.z1 - 0.95, xO + 0.8 + k * 0.9, R.z1 - 0.65);
    for (const [x, z, dx] of [[108.95, 73, 1], [115.05, 88, -1], [108.95, 104.5, 1], [115.05, 120.5, -1]]) lampadaire(x, z, dx, 0);
    for (const [z, e] of [[112.5, 'tilleul'], [118.5, 'erable'], [124.5, 'tilleul']]) arbre(e, 105.7, z, 7.4, 2);
    for (const [z, e] of [[112.8, 'erable'], [125.6, 'tilleul']]) arbre(e, 118.4, z, 7.2, 2);
    lieux.vie.bancT = banc(116.35, 100.4, O, 0.12); corbeille(116.4, 102);
    // le long du clos : le trottoir, une bande d'herbe et ses arbres
    trottoir(xE + r, zS, 173.9, 65); bordure(xE + r, zS, 173.9, zS); rect(xE + r, zS, 173.9, 65, '#c9c3b6');
    for (const [x, e] of [[124, 'tilleul'], [135, 'erable'], [156, 'tilleul'], [167, 'erable']]) arbre(e, x, 66.2, 7.2, 1.9);
    for (const x of [129.5, 150.5, 172.0]) lampadaire(x, 63.35, 0, -1);
    lieux.vie.bancC = banc(140.4, 64.6, Math.PI, 0.12); corbeille(138.9, 64.6);
    // les plaques, les directions, le cédez-le-passage de la rue des Treilles
    const PP = PLAQUE('RUE', 'DU PRESSOIR'), PT = PLAQUE('RUE', 'DES TREILLES');
    H = ZONES[1]; panneau(53.0, 66.0, [[256, 96, PP, 0.9, 0.32, 2.5, O], [256, 96, PP, 0.9, 0.32, 2.5, -O]]);
    H = ZONES[2]; panneau(117.9, 66.0, [[256, 96, PT, 0.9, 0.32, 2.55, 0], [256, 96, PT, 0.9, 0.32, 2.55, Math.PI], [256, 96, PP, 0.9, 0.32, 2.15, O], [256, 96, PP, 0.9, 0.32, 2.15, -O]]);
    panneau(116.3, 71.4, [[96, 96, CEDEZ, 0.7, 0.7, 2.2, 0, true]], 2.6);
    panneau(174.2, 65.6, [[256, 96, PP, 0.9, 0.32, 2.5, -O], [256, 96, PP, 0.9, 0.32, 2.5, O]]);
    H = ZONES[0]; panneau(112.4, 55.2, [[320, 110, DIRECTION(['Commerces', 'Place du Marché'], -1), 1.3, 0.45, 2.75, 0], [320, 110, DIRECTION(['Le clos', 'Rocade'], 1), 1.3, 0.45, 2.25, 0]], 3.05);
    // le réseau : on y entre et on en sort en biais (raccorder : monde.js l'appelle quand toutes les rues sont là)
    const e = 5.5, X = PLAN_B;
    const ligne = l => { l.propre = true; reseau.push(l); };
    ligne([X.P1, [X.P1[0] + e, 60], [80, 60], [X.P2[0] - e, 60], X.P2, [X.P2[0] + e, 60], [146, 60], [X.P3[0] - e, 60], X.P3]);
    ligne([X.P2, [112, 60 + e], [112, 95], [112, X.P4[1] - e], X.P4]);
    ligne([[112 - e, 60], [112, 60 + e]]); ligne([[112 + e, 60], [112, 60 + e]]);
    lieux.raccords = [[X.P1, [X.P1[0] + e, 60]], [X.P3, [X.P3[0] - e, 60]], [X.P4, [112, X.P4[1] - e]]];
    repere('clos-bourg', NOMS.quartier, 'quartier', 96, 72); repere('rue-pressoir', NOMS.pressoir, 'rue', 140, 60); repere('rue-pressoir-o', NOMS.pressoir, 'rue', 74, 60); repere('rue-treilles', NOMS.treilles, 'rue', 112, 100, -Math.PI / 2);
  }

  /* ================================================================ au nord de la rue du Pressoir (la façade au sud, z = 52,7) */
  function nord() {
    H = ZONES[0];
    const zf = 52.7, zJ = 34.2, pos = (o, x0) => [x0 + o.w / 2, zf - o.d / 2, 0];
    const jardins = [];
    const mais = (o, x0, id) => { const q = batir(o, ...pos(o, x0), id); jardins.push([x0, x0 + o.w, q.z0]); return q; };
    // l'immeuble de la fromagerie : deux étages de tuffeau, des garde-corps à l'étage noble, trois lucarnes ; son pignon sur la place
    mais({ w: 13.2, d: 9.2, h: 9.3, ht: 4.4, et: 3, mur: TUF, toit: ARD[0], volets: '#8fa3a8', porteC: '#2f4a6b', chem: [[5.6, 0], [-5.6, 0]], luc: [-4.4, 0, 4.4], bandes: [3.45], couronne: true,
      bout: [{ id: 'fromager', u: -2.9, l: 6.4, porte: 1 }], pf: [-4.4, 0, 4.4].map(u => ({ u, y: 3.75 })), eau: [-1, 1],
      ouv: [{ f: 'S', u: 1.8, t: 'p' }, { f: 'S', u: 4.6, y: 1.75, t: 'f' }, ...[-4.4, -2.2, 0, 2.2, 4.4].map(u => ({ f: 'S', u, y: 7.75, t: 'f' })), ...[-2.2, 2.2].map(u => ({ f: 'S', u, y: 4.95, t: 'f' })), ...rangee('N', 13.2, 4, 1.75, 1), ...rangee('N', 13.2, 4, 4.95), ...rangee('N', 13.2, 4, 7.75), ...[-2.2, 1.6].flatMap(u => [1.75, 4.95, 7.75].map(y => ({ f: 'O', u, y, t: 'f' }))), { f: 'E', u: 0, y: 7.75, t: 'f' }] }, 92, 'imm-fromager');
    // quatre maisons de ville, mitoyennes : l'étroite à pans de bois, la blanche à deux étages, la basse, la porte cochère
    mais({ w: 6.0, d: 8.4, h: 6.3, ht: 3.9, mur: ENDUITS[3], toit: ARD[2], volets: null, porteC: '#6e1f2e', chem: [[2.3, 0]], luc: [0], pans: [3.25, 6.0], chaines: false, ouv: [...rangee('S', 6, 2, 1.75, 0), ...rangee('S', 6, 2, 4.7), ...rangee('N', 6, 2, 1.75, 1), ...rangee('N', 6, 2, 4.6)] }, 105.2, 'pans-de-bois');
    mais({ w: 7.4, d: 9.0, h: 8.7, ht: 3.4, et: 2, mur: '#efe7d6', murT: T.enduit, toit: ARD[1], volets: '#5d7d8f', porteC: '#2f5d50', chem: [[-3, 0]], bandes: [3.2], couronne: true, ouv: [...rangee('S', 7.4, 3, 1.75, 2), ...rangee('S', 7.4, 3, 4.75), ...rangee('S', 7.4, 3, 7.35), ...rangee('N', 7.4, 2, 1.75, 0), ...rangee('N', 7.4, 2, 4.75), ...rangee('N', 7.4, 2, 7.35)] }, 111.2, 'haute');
    mais({ w: 6.6, d: 8.0, h: 3.6, ht: 3.8, mur: MOELLONS[0], toit: ARD[0], volets: '#7a8f6a', porteC: '#5b3a2a', chem: [[2.6, 0]], luc: [-1.6, 1.6], ouv: [...rangee('S', 6.6, 3, 1.75, 1), ...rangee('N', 6.6, 2, 1.75, 0)] }, 118.6, 'basse');
    mais({ w: 8.0, d: 9.0, h: 6.2, ht: 3.7, mur: MOELLONS[2], toit: ARD[2], volets: '#7a2a24', porteC: '#4a3324', chem: [[-3.4, 0], [3.4, 0]], luc: [0], bandes: [3.35], ouv: [{ f: 'S', u: -0.2, t: 'G', l: 2.7, h: 2.8, c: '#5d4030' }, { f: 'S', u: -3.0, t: 'p' }, { f: 'S', u: 2.9, y: 1.75, t: 'f' }, ...rangee('S', 8, 3, 4.8), { f: 'N', u: 0.2, t: 'G', l: 2.6, h: 2.8 }, { f: 'N', u: -2.8, y: 1.75, t: 'f' }, ...rangee('N', 8, 3, 4.8)] }, 125.2, 'cochere');
    // le petit immeuble à balcons : deux étages d'enduit clair, une travée de balcons profonds
    mais({ w: 11.2, d: 9.2, h: 9.0, ht: 3.4, et: 3, mur: '#e7d7bd', murT: T.enduit, toit: ARD[1], volets: '#6b7f6a', porteC: '#3b3f46', chem: [[4.8, 0]], luc: [-2.2, 2.2], bandes: [3.3], eau: [-1, 1], couronne: true,
      pf: [-3.5, 3.5].flatMap(u => [3.55, 6.35].map((y, k) => ({ u, y, bal: [2.9, 1.25], fleurs: k === 0 || u > 0 }))),
      ouv: [{ f: 'S', u: 0, t: 'p' }, ...[-4.3, -2.3, 2.3, 4.3].map(u => ({ f: 'S', u, y: 1.75, t: 'f' })), { f: 'S', u: 0, y: 4.75, t: 'f' }, { f: 'S', u: 0, y: 7.5, t: 'f' }, ...rangee('N', 11.2, 4, 1.75, 2), ...rangee('N', 11.2, 4, 4.75), ...rangee('N', 11.2, 4, 7.5), ...[-2, 2].flatMap(u => [4.75, 7.5].map(y => ({ f: 'E', u, y, t: 'f' })))] }, 133.2, 'imm-balcons');
    { const q = lieux.maisons[lieux.maisons.length - 1], [bx, bz] = q.F(3.1, 0.66); lieux.vie.balcon = { banc: [bx, bz, 0.35], y: 3.6 }; // (la chaise du balcon)
      H.G.push(bois(B(0.42, 0.04, 0.42, BOIS_CLAIR, bx, 3.6 + 0.44, bz), BOIS_CLAIR), bois(B(0.42, 0.42, 0.04, BOIS_CLAIR, bx, 3.6 + 0.7, bz - 0.22), BOIS_CLAIR)); for (const s of [-1, 1]) for (const t of [-1, 1]) H.D.push(B(0.035, 0.42, 0.035, BOIS, bx + s * 0.18, 3.6 + 0.22, bz + t * 0.18)); }
    // les seuils, les boîtes aux lettres scellées, un pot ou un banc, les bacs contre la façade
    for (const q of lieux.maisons) { const [px] = q.porte; H.G.push(B(1.4, 0.1, 0.42, '#cbbf9f', px, 0.17, zf + 0.2)); H.D.push(B(0.34, 0.26, 0.05, ['#2f5d50', '#8e2a3b', '#2f4a6b', '#3b3f46'][Math.floor(rr() * 4)], px + 0.92, 1.25, zf + 0.04)); }
    pot(105.75, zf + 0.35); pot(118.95, zf + 0.35, 0.12, '#8d9196', LAURIER); pot(124.8, zf + 0.35);
    for (const [x, j] of [[104.5, false], [112.0, true], [124.1, false], [132.6, true], [140.0, false], [140.8, true]]) poubelle(x, zf + 0.42, 0, j);
    // les jardins de derrière, clos de murs, chacun son coin
    jardins.forEach(([x0, x1, z0], k) => {
      mur(x0 - 0.15, zJ, x0 + 0.15, z0, 1.8, MOELLONS[k % 3]); const xm = (x0 + x1) / 2;
      sole(xm - 2, z0 - 2.6, xm + 2, z0 - 0.05, PAVE, 0.05, T.paves);
      if (k === 0) { tableJardin(xm, z0 - 1.6); arbre('fruitier', x0 + 3, 38, 4.4, 1.6); arbre('fruitier', x1 - 3, 37.4, 4.8, 1.8); potager(xm, 36.4); }
      else if (k === 1) { linge(x0 + 1, 39, x1 - 1); potager(xm, 36); }
      else if (k === 2) { abri(x1 - 1.7, 35.8); arbre('fruitier', x0 + 2.4, 38.4, 4.6, 1.7); }
      else if (k === 3) { potager(xm - 1, 37.4); potager(xm - 1, 39.2); tableJardin(xm, z0 - 1.6); }
      else if (k === 4) { // (la remise au fond de la cour cochère)
        sole(x0 + 2.2, 40.4, x0 + 6, z0 - 2.6, GRAV, 0.045, T.gravier); const w = 5.4, d = 3.8, X = xm, Z = 38; H.G.push(B(w, 2.6, d, MOELLONS[1], X, 1.3, Z), ...toit(w, d, 1.7, ARD[1], X, 2.6, Z, false, { mur: MOELLONS[1] }), B(2.6, 2.2, 0.08, BOIS, X, 1.1, Z + d / 2 + 0.02)); H.LO.push(B(w, 3.6, d, MOELLONS[1], X, 1.8, Z)); boite(X - w / 2, Z - d / 2, X + w / 2, Z + d / 2, true); plan.push({ t: 'b', x0: X - w / 2, z0: Z - d / 2, x1: X + w / 2, z1: Z + d / 2 }); contact.jupe(X - w / 2, Z - d / 2, X + w / 2, Z + d / 2, 0.8, 0.4); }
      else { arbre('erable', x0 + 3.2, 38.4, 7, 2.2); tableJardin(x1 - 3, 39); haie(x0 + 0.4, zJ + 0.5, x1 - 0.4, zJ + 1.1, 1.5, LAURIER); }
    });
    mur(91.85, zJ - 0.3, 144.55, zJ, 1.9, MOELLONS[1]);
    // deux maisons bourgeoises dans leur jardin : la grille sur la rue, la cour de gravier, les murs
    const zg = 52.4, bourgeoise = (x0, x1, cour, up) => {
      mur(x0, zJ, x0 + 0.35, zg, 1.8, MOELLONS[0]); mur(x0, zJ - 0.3, x1, zJ, 1.9, MOELLONS[2]);
      const trous = [cour, [up - 0.6, up + 0.6]].sort((a, b) => a[0] - b[0]); let a = x0; for (const [t0, t1] of trous) { grille(a, zg, t0 - 0.2, zg + 0.3); a = t1 + 0.2; } if (x1 - a > 0.3) grille(a, zg, x1, zg + 0.3);
      for (const x of [cour[0], cour[1], up - 0.6, up + 0.6]) pilier(x, zg + 0.15); portail(up - 0.4, up + 0.4, zg + 0.15, 1.6);
    };
    // la maison de tuffeau, à croupes : cinq travées, un perron, une marquise ; deux buis, un cèdre jeune
    bourgeoise(144.6, 160.2, [155.9, 158.8], 150.0);
    batir({ w: 10.6, d: 8.6, h: 6.7, ht: 4.2, croup: true, mur: TUF, toit: ARD[0], volets: '#e9ecef', porteC: '#2f4a6b', chem: [[2.9, 0], [-2.9, 0]], luc: [0], bandes: [3.5], eau: [-1, 1], couronne: true,
      ouv: [...rangee('S', 10.6, 5, 1.95, 2), ...rangee('S', 10.6, 5, 5.0), ...rangee('N', 10.6, 3, 1.95, 1), ...rangee('N', 10.6, 3, 5.0), ...[-2, 2].flatMap(u => [1.95, 5.0].flatMap(y => [{ f: 'E', u, y, t: 'f' }, { f: 'O', u, y, t: 'f' }]))],
      plus: pose => { pose('S', [B(2.6, 0.16, 1.5, '#cbbf9f', 0, 0.08, 0.75), B(2.0, 0.16, 1.0, '#cbbf9f', 0, 0.2, 0.5), ...plaque4([[-1.1, 2.95, 0], [1.1, 2.95, 0], [1.1, 2.75, 1.2], [-1.1, 2.75, 1.2]], 0.05, '#8fa3ad', T.vitre)], [B(0.04, 0.5, 0.04, FER, -1.0, 2.6, 0.2), B(0.04, 0.5, 0.04, FER, 1.0, 2.6, 0.2), B(2.2, 0.06, 0.04, FER, 0, 2.74, 1.2)]); } }, 150.0, 43.4, 0, 'bourgeoise');
    sole(149.4, 48.0, 150.6, zg, GRAV, 0.05, T.gravier); sole(155.9, 40.6, 158.8, zg + 0.3, GRAV, 0.05, T.gravier); sole(150.6, 48.6, 155.9, 50.2, GRAV, 0.05, T.gravier);
    garees.push([157.35, 47.4, 0, '#2f3f55', 0.05]);
    for (const x of [147.2, 152.4]) { buis(x, 50.9, 0.5); boite(x - 0.4, 50.5, x + 0.4, 51.3); } arbre('erable', 146.8, 36.6, 8, 2.4); arbre('fruitier', 152.4, 36.2, 4.6, 1.7);
    { const x = 157.3, z = 37.2; H.G.push(B(3.6, 2.5, 4.2, MOELLONS[1], x, 1.25, z), ...toit(3.6, 4.2, 1.7, ARD[1], x, 2.5, z, true, { mur: MOELLONS[1] }), B(2.5, 2.1, 0.08, '#5d7d8f', x, 1.05, z + 2.12)); H.LO.push(B(3.6, 3.4, 4.2, MOELLONS[1], x, 1.7, z)); boite(x - 1.8, z - 2.1, x + 1.8, z + 2.1, true); plan.push({ t: 'b', x0: x - 1.8, z0: z - 2.1, x1: x + 1.8, z1: z + 2.1 }); }
    boiteAuxLettres(151.4, 53.05, 0, '#2f4a6b'); poubelle(154.6, 53.1, 0);
    // la maison de brique et de tuffeau : sa tourelle d'angle au toit pointu, un pignon, un massif
    bourgeoise(160.2, 174.4, [161.6, 164.6], 168.6); mur(174.05, zJ, 174.4, zg, 1.8, MOELLONS[0]);
    batir({ w: 8.6, d: 8.2, h: 6.5, ht: 4.6, mur: BRIQUE, murT: T.moellon, toit: ARD[2], volets: null, porteC: '#6b4a30', chem: [[-3.6, 0]], luc: [-1.2], bandes: [3.4], eau: [-1], couronne: true,
      ouv: [{ f: 'S', u: 0.2, t: 'p' }, { f: 'S', u: -2.8, y: 1.85, t: 'f' }, ...[-2.8, 0.2].map(u => ({ f: 'S', u, y: 4.95, t: 'f' })), ...rangee('N', 8.6, 3, 1.85, 1), ...rangee('N', 8.6, 3, 4.95), ...[-1.8, 1.8].flatMap(u => [1.85, 4.95].map(y => ({ f: 'O', u, y, t: 'f' }))), { f: 'E', u: -1.8, y: 4.95, t: 'f' }, { f: 'E', u: -1.8, y: 1.85, t: 'f' }],
      plus: (pose, m) => { for (const l of [m.G, m.LO]) l.push(teinter(C(1.55, 1.55, 7.9, 12, BRIQUE, 3.3, 3.85, 3.1), BRIQUE, T.moellon), C(0, 1.95, 3.6, 12, ARD[0], 3.3, 9.55, 3.1)); m.G.push(C(1.63, 1.63, 0.2, 12, APPUI, 3.3, 3.4, 3.1), C(1.68, 1.68, 0.26, 12, APPUI, 3.3, 7.65, 3.1), C(1.64, 1.64, 0.5, 12, SOCLE, 3.3, 0.25, 3.1), C(0, 0.06, 0.8, 5, ZINC, 3.3, 11.6, 3.1)); for (const [a, y] of [[0, 1.95], [0, 5.0], [0.8, 5.0], [0.8, 1.95]]) { for (const g of [B(1.0, 1.6, 0.1, TAILLE, 0, 0, 1.5), B(0.76, 1.3, 0.1, VITRE, 0, 0, 1.53), B(1.1, 0.1, 0.24, APPUI, 0, -0.78, 1.56)]) { tournerY(g, a); deplacer(g, 3.3, y, 3.1); m.G.push(g); } } } }, 168.4, 43.2, 0, 'tourelle');
    boite(170.1, 45.7, 173.3, 47.9, true);
    sole(168.0, 47.3, 169.2, zg, GRAV, 0.05, T.gravier); sole(161.6, 41, 164.0, zg + 0.3, GRAV, 0.05, T.gravier); garees.push([162.85, 45.4, 0, '#7a2f38', 0.05]);
    arbre('tilleul', 170.8, 36.6, 8.4, 2.6); arbre('fruitier', 163.6, 36.8, 4.6, 1.7); buis(166.4, 50.8, 0.5); boite(166, 50.4, 166.8, 51.2); buis(171.6, 50.6, 0.6); boite(171.1, 50.1, 172.1, 51.1);
    boiteAuxLettres(170.0, 53.05, 0, '#8e2a3b'); poubelle(172.0, 53.1, 0, true);
  }

  /* ================================================================ au sud de la rue du Pressoir (la façade au nord, z = 65,4) */
  function sud() {
    H = ZONES[1];
    const zf = 65.4, PI = Math.PI, O = -PI / 2, n0 = lieux.maisons.length;
    // l'immeuble d'angle : la fleuriste et le coiffeur ; deux étages, l'enduit ocre, un balcon filant au premier
    batir({ w: 13.4, d: 9.4, h: 9.4, ht: 4.2, et: 3, mur: '#e3c99c', murT: T.enduit, toit: ARD[1], volets: '#7d8fa0', porteC: '#2f4a6b', chem: [[5.7, 0], [-5.7, 0]], luc: [-4.2, 0, 4.2], bandes: [3.4], eau: [-1, 1], couronne: true,
      bout: [{ id: 'fleuriste', u: 3.95, l: 4.9, porte: -1 }, { id: 'coiffeur', u: -3.95, l: 4.9, porte: 1 }], pf: [{ u: -4.2, y: 3.75 }, { u: 0, y: 3.75, bal: [4.4, 0.95], fleurs: true }, { u: 4.2, y: 3.75 }],
      ouv: [{ f: 'S', u: 0, t: 'p' }, ...[-4.2, -1.4, 1.4, 4.2].map(u => ({ f: 'S', u, y: 7.85, t: 'f' })), ...rangee('N', 13.4, 4, 1.75, 1), ...rangee('N', 13.4, 4, 4.95), ...rangee('N', 13.4, 4, 7.85), ...[-2.4, 0, 2.4].flatMap(u => [4.95, 7.85].map(y => ({ f: 'E', u, y, t: 'f' }))), { f: 'E', u: -2.4, y: 1.75, t: 'f' }, { f: 'E', u: 1.8, y: 1.75, t: 'f' }] }, 62.3, zf + 4.7, PI, 'imm-fleurs');
    // l'étal de la fleuriste : des seaux, des sapins en pot, sous le store
    for (const [x, c] of [[56.7, '#c8202a'], [57.4, '#e9a3b4'], [58.1, '#f4f1ea']]) { H.G.push(C(0.17, 0.13, 0.34, 8, '#9aa0a6', x, 0.29, 64.85)); for (let k = 0; k < 5; k++) H.G.push(feuillage(S(0.09, k % 3 ? c : '#4d7a45', x + Math.cos(k * 1.3) * 0.11, 0.6 + (k % 2) * 0.09, 64.85 + Math.sin(k * 1.3) * 0.11, 1, 1, 1, 0), k % 3 ? c : '#4d7a45')); }
    boite(56.45, 64.6, 58.35, 65.1, false, 0.7);
    // la maison au porche : la cour des Tonneliers derrière ; l'étage par-dessus le passage, deux lucarnes
    {
      const hp = 3.25, lp = 3.0, w = 8.4, d = 9.0;
      const q = batir({ w, d, h: 3.05, ht: 3.7, fond: 0, socle: false, et: 1, mur: MOELLONS[0], toit: ARD[2], volets: '#8a5a3a', chem: [[3.6, 0]], luc: [-2, 2], passe: [lp, hp], eau: false, ouv: [...rangee('S', w, 3, 1.6), ...rangee('N', w, 3, 1.6)] }, 73.2, zf + d / 2, PI, 'porche', hp);
      const lj = (w - lp) / 2; for (const s of [-1, 1]) { const x = 73.2 + s * (lp + lj) / 2; for (const l of [H.G, H.LO]) l.push(B(lj, hp + 0.3, d, MOELLONS[0], x, (hp - 0.3) / 2, zf + d / 2)); H.G.push(B(lj + 0.08, 0.5, d + 0.1, SOCLE, x, 0.25, zf + d / 2), B(0.34, hp, 0.4, TAILLE, 73.2 + s * (lp / 2 + 0.12), hp / 2, zf + 0.1), B(0.34, hp, 0.4, TAILLE, 73.2 + s * (lp / 2 + 0.12), hp / 2, zf + d - 0.1), C(0.16, 0.24, 0.55, 8, PIERRE, 73.2 + s * (lp / 2 - 0.12), 0.35, zf - 0.12)); }
      for (const z of [zf - 0.05, zf + d + 0.05]) H.G.push(B(lp + 0.7, 0.42, 0.24, TAILLE, 73.2, hp - 0.1, z), B(0.36, 0.56, 0.32, TAILLE, 73.2, hp - 0.08, z));
      for (let z = zf + 0.6; z < zf + d; z += 0.85) H.D.push(bois(B(lp, 0.2, 0.18, BOIS2, 73.2, hp - 0.14, z), BOIS2));
      // (en bas : la porte d'un côté, une fenêtre de l'autre ; la lanterne sous la voûte)
      H.G.push(B(1.45, 2.4, 0.03, TAILLE, 70.3, 1.2, zf - 0.01), B(1.1, 2.2, 0.12, '#5b3a2a', 70.3, 1.1, zf - 0.02), B(1.4, 0.1, 0.4, '#cbbf9f', 70.3, 0.17, zf - 0.2), B(1.2, 1.55, 0.03, TAILLE, 76.1, 1.75, zf - 0.01), B(0.96, 1.32, 0.08, '#efe7d6', 76.1, 1.75, zf - 0.02), B(0.74, 1.1, 0.1, VITRE, 76.1, 1.75, zf - 0.035), B(1.1, 0.08, 0.2, APPUI, 76.1, 1.04, zf - 0.07));
      H.G.push(B(0.05, 0.5, 0.05, FER, 73.2, hp - 0.4, zf + 4.5), teinter(B(0.26, 0.3, 0.26, LAMPE, 73.2, 2.6, zf + 4.5), LAMPE, T.lampe), C(0, 0.24, 0.14, 4, FER, 73.2, 2.82, zf + 4.5, 'y', PI / 4)); flaques.push([73.2, zf + 4.5, 3.2, []]);
      atlas.poser(448, 60, ENSEIGNE('Cour des Tonneliers', '#efe6d3', '#5b3a2a'), 2.7, 0.36, 73.2, hp + 0.32, zf - 0.03, PI);
      q.porte = [70.3, zf]; q.seuil = [70.3, zf - 0.85]; sole(71.7, zf, 74.7, 74.9, PAVES, 0.11, T.petitsPaves);
    }
    // l'immeuble de la librairie : la pierre blanche, deux étages, des balcons
    batir({ w: 11.6, d: 9.2, h: 9.2, ht: 4.6, et: 3, mur: TUF, toit: ARD[0], volets: '#9a4a3a', porteC: '#6e2a34', chem: [[4.9, 0], [-4.9, 0]], luc: [-3, 3], bandes: [3.4, 6.35], eau: [-1, 1], couronne: true,
      bout: [{ id: 'librairie', u: 1.9, l: 6.6, porte: -1 }], pf: [{ u: -3.6, y: 3.7, bal: [2.6, 1.05], fleurs: true }, { u: 3.6, y: 3.7, bal: [2.6, 1.05] }, { u: 0, y: 6.5 }],
      ouv: [{ f: 'S', u: -3.6, t: 'p' }, { f: 'S', u: 0, y: 4.9, t: 'f' }, ...[-3.6, 3.6].map(u => ({ f: 'S', u, y: 7.75, t: 'f' })), ...rangee('N', 11.6, 4, 1.75, 2), ...rangee('N', 11.6, 4, 4.9), ...rangee('N', 11.6, 4, 7.7), { f: 'E', u: 1, y: 7.7, t: 'f' }] }, 83.2, zf + 4.6, PI, 'imm-librairie');
    { const x = 85.6; H.G.push(bois(B(1.1, 0.5, 0.5, BOIS_CLAIR, x, 0.75, 64.85), BOIS_CLAIR)); for (const s of [-0.45, 0.45]) H.D.push(B(0.06, 0.6, 0.4, BOIS, x + s, 0.42, 64.85)); for (let k = 0; k < 12; k++) H.D.push(B(0.06, 0.22 + (k % 3) * 0.03, 0.17, ['#8a2a34', '#2f4a6b', '#d9c79a', '#3f6b57', '#c8803a'][k % 5], x - 0.46 + k * 0.083, 1.08, 64.85)); boite(x - 0.55, 64.6, x + 0.55, 65.1, false, 1.0); } // (le bac à livres)
    // une maison de ville étroite et haute, puis le café d'angle, en retrait (sa terrasse), son toit à croupes
    batir({ w: 7.4, d: 9.0, h: 6.2, ht: 4.0, mur: '#dfd3bf', murT: T.enduit, toit: ARD[2], volets: '#5f8a87', porteC: '#2f5d50', chem: [[3.2, 0]], luc: [-1.7, 1.7], bandes: [3.3], ouv: [...rangee('S', 7.4, 3, 1.75, 0), ...rangee('S', 7.4, 3, 4.75), ...rangee('N', 7.4, 2, 1.75, 1), ...rangee('N', 7.4, 2, 4.75)] }, 92.8, zf + 4.5, PI, 'verte');
    batir({ w: 10.4, d: 8.4, h: 9.1, ht: 3.9, croup: true, et: 3, mur: '#ead6b6', murT: T.enduit, toit: ARD[0], volets: '#7a4a32', porteC: '#5b3a2a', chem: [[2.6, 0]], luc: [0], bandes: [3.4], eau: [1], couronne: true,
      bout: [{ id: 'cafe', u: -1.05, l: 7.9, porte: -1 }, { id: 'cafe', f: 'O', u: 1.2, l: 5.2, porte: -1 }], pf: [-3.3, 0, 3.3].map(u => ({ u, y: 3.75 })),
      ouv: [{ f: 'S', u: 4.2, t: 'p' }, ...[-3.3, 0, 3.3].map(u => ({ f: 'S', u, y: 7.7, t: 'f' })), ...[-2.4, 0.4, 2.8].flatMap(u => [4.95, 7.7].map(y => ({ f: 'O', u, y, t: 'f' }))), ...rangee('N', 10.4, 3, 4.95), ...rangee('N', 10.4, 3, 7.7), { f: 'N', u: 3, y: 1.75, t: 'f' }] }, 101.8, 67.6 + 4.2, PI, 'cafe-angle');
    lieux.vie.cafe = lieux.maisons[lieux.maisons.length - 1].F(-1.05 - 3.15, 0.95);
    // la terrasse : quatre guéridons et leurs chaises de rotin, des bacs de buis, l'ardoise
    sole(96.5, zf, 105.2, 67.6, PAVES, 0.12, T.petitsPaves); sole(105.2, 67, 107, 67.6, PAVES, 0.12, T.petitsPaves);
    lieux.vie.chaises = [];
    for (const x of [97.9, 100.2, 102.5]) {
      const z = 66.25; H.G.push(C(0.34, 0.34, 0.04, 12, '#e9e2d2', x, 0.86, z), C(0.03, 0.03, 0.72, 6, FER, x, 0.48, z), C(0.2, 0.22, 0.03, 8, FER, x, 0.14, z)); boite(x - 0.3, z - 0.3, x + 0.3, z + 0.3);
      for (const s of [-1, 1]) { const cx = x + s * 0.72; H.G.push(teinter(B(0.42, 0.05, 0.42, '#b98a4a', cx, 0.57, z), '#b98a4a', T.bois), teinter(B(0.05, 0.42, 0.42, '#b98a4a', cx + s * 0.2, 0.8, z), '#b98a4a', T.bois)); for (const a of [-0.17, 0.17]) for (const b of [-0.17, 0.17]) H.D.push(B(0.035, 0.42, 0.035, '#8a5a30', cx + a, 0.34, z + b)); lieux.vie.chaises.push([cx, z, -s * PI / 2]); }
      H.D.push(C(0.04, 0.03, 0.08, 6, '#f4f2ec', x + 0.1, 0.92, z - 0.08));
    }
    for (const x of [96.95, 104.4]) { H.G.push(bois(B(0.5, 0.5, 1.0, BOIS2, x, 0.37, 66.05), BOIS2), feuillage(B(0.42, 0.45, 0.9, BUIS, x, 0.8, 66.05), BUIS)); boite(x - 0.25, 65.55, x + 0.25, 66.55); }
    { const x = 103.7, z = 65.15; atlas.poser(160, 224, ARDOISE, 0.6, 0.84, x, 0.6, z - 0.05, PI); H.G.push(B(0.64, 0.9, 0.05, '#4a3324', x, 0.58, z)); H.D.push(B(0.6, 0.9, 0.04, '#4a3324', x, 0.56, z + 0.22)); boite(x - 0.32, z - 0.1, x + 0.32, z + 0.3); }
    // les seuils, les boîtes scellées, les bacs
    for (const q of lieux.maisons.slice(n0)) if (q.id !== 'porche') { const [px, pz] = q.porte; H.G.push(B(1.4, 0.1, 0.42, '#cbbf9f', px, 0.17, pz - 0.2)); H.D.push(B(0.34, 0.26, 0.05, ['#2f5d50', '#8e2a3b', '#2f4a6b', '#3b3f46'][Math.floor(rr() * 4)], px + 0.92, 1.25, pz - 0.04)); }
    poubelle(69.1, 64.95, PI); poubelle(91.0, 64.95, PI, true); poubelle(91.8, 64.95, PI); pot(94.3, 65.05); pot(77.6, 65.05, 0.12, '#8d9196');

    /* -- le long de la rue des Vendangeurs, sous les arbres : quatre maisons mitoyennes (la façade à l'ouest, x = 55,6) */
    const G = [
      { id: 'mail-tuffeau', w: 7.8, h: 6.0, ht: 3.6, mur: TUF, toit: ARD[0], volets: '#7d8fa0', porteC: '#2f4a6b', n: 3, porte: 1, luc: [0], chem: [[3.3, 0]], couronne: true },
      { id: 'mail-rose', w: 6.4, h: 8.5, ht: 3.2, et: 2, mur: '#e2c3a8', murT: T.enduit, toit: ARD[1], volets: '#8e6f5a', porteC: '#6e1f2e', n: 2, porte: 1, chem: [[-2.6, 0]], trois: true },
      { id: 'mail-moellons', w: 8.6, h: 3.5, ht: 3.6, mur: MOELLONS[1], toit: ARD[2], volets: '#5d7d8f', porteC: '#5b3a2a', n: 4, porte: 2, luc: [-2.4, 2.4], chem: [[3.7, 0]], bas: true, couronne: true },
      { id: 'mail-grise', w: 7.2, h: 6.1, ht: 3.3, mur: '#d9d2c2', murT: T.enduit, toit: ARD[0], volets: '#6e2a34', porteC: '#25262a', n: 3, porte: 0, chem: [[-3, 0]], pans: null },
    ];
    let z0 = 74.8; const d = 7.6;
    lieux.vie.mail = [];
    for (const [k, g] of G.entries()) {
      const { w, n } = g, fin = k === 3, ouv = [...rangee('S', w, n, 1.75, g.porte), ...(g.bas ? [] : rangee('S', w, n, 4.65)), ...(g.trois ? rangee('S', w, n, 7.25) : []), ...rangee('N', w, 2, 1.75, 0), ...(g.bas ? [] : rangee('N', w, 2, 4.65)), ...(g.trois ? rangee('N', w, 2, 7.25) : [])];
      if (fin) ouv.push(...[-1.6, 1.6].flatMap(u => [1.75, 4.65].map(y => ({ f: 'E', u, y, t: 'f' }))));
      const q = batir({ ...g, d, ouv, bandes: g.bas ? [] : [3.2] }, 55.6 + d / 2, z0 + w / 2, O, g.id), [px, pz] = q.porte;
      H.G.push(B(0.42, 0.1, 1.4, '#cbbf9f', px - 0.2, 0.17, pz)); H.D.push(B(0.05, 0.26, 0.34, ['#2f5d50', '#8e2a3b', '#2f4a6b', '#6b4a30'][k], px - 0.04, 1.25, pz + 0.92));
      poubelle(55.6 - 0.42, z0 + 0.6, O, k % 2 === 1); if (k % 2 === 0) pot(55.28, z0 + w - 0.5, 0.12, '#9a5a3e', k ? BUIS : LAURIER);
      // le jardin de derrière, jusqu'au mur de la cour
      if (k) mur(63.2, z0 - 0.15, 68.3, z0 + 0.15, 1.7, MOELLONS[k % 3]);
      const zm = z0 + w / 2; if (k === 0) { arbre('fruitier', 65.8, zm + 0.6, 4.2, 1.5); } else if (k === 1) potager(66.4, zm, true); else if (k === 2) { tableJardin(65.6, zm - 1); arbre('fruitier', 66, zm + 2.6, 4.2, 1.4); } else { abri(66.6, zm - 1.4); potager(65.6, zm + 2, false); }
      lieux.vie.mail.push(q.seuil); z0 += w;
    }
    mur(68.3, 74.95, 68.6, 107.7, 1.9, MOELLONS[0]); mur(55.6, 107.7, 87, 108.05, 1.8, MOELLONS[1]); mur(55.6, z0, 55.95, 107.7, 1.5, MOELLONS[2]);
  }

  /* ================================================================ la cour des Tonneliers : trois petites maisons, un tilleul */
  function cour() {
    H = ZONES[1];
    const Cq = PLAN_B.cour, PI = Math.PI;
    sole(Cq.x0, 74.9, Cq.x1, 96.2, PAVES, 0.1, T.petitsPaves); rect(Cq.x0, 74.9, Cq.x1, 96.2, '#a89c88');
    H.S.push(B(0.4, 0.02, 9.6, PAVE, 73.2, 0.105, 79.7)); // (la rigole, depuis le porche)
    // au fond : deux petites maisons mitoyennes ; à l'est : l'ancien atelier du tonnelier, bas, sa grande porte vitrée
    batir({ w: 6.4, d: 5.8, h: 5.2, ht: 2.9, mur: ENDUITS[0], toit: ARD[1], volets: '#7a8f6a', porteC: '#2f5d50', chem: [[2.6, 0]], couronne: true, ouv: [...rangee('S', 6.4, 2, 1.7, 0), ...rangee('S', 6.4, 2, 4.0), ...rangee('N', 6.4, 2, 1.7), ...rangee('N', 6.4, 2, 4.0)] }, 71.8, 96.2 + 2.9, PI, 'cour-ocre');
    batir({ w: 6.0, d: 5.8, h: 3.3, ht: 3.2, mur: MOELLONS[2], toit: ARD[0], volets: '#8e6f5a', porteC: '#6e1f2e', chem: [[-2.4, 0]], luc: [0], ouv: [...rangee('S', 6, 2, 1.7, 1), ...rangee('N', 6, 2, 1.7), { f: 'O', u: 0, y: 1.7, t: 'f' }] }, 78.0, 96.2 + 2.9, PI, 'cour-lucarne');
    batir({ w: 9.0, d: 5.6, h: 3.4, ht: 2.8, mur: MOELLONS[1], toit: ARD[2], volets: '#5d7d8f', porteC: '#2f4a6b', chem: [[3.6, 0]], luc: [-2.6], ouv: [{ f: 'S', u: -2.4, t: 'b', l: 2.8, c: '#3e4f63' }, { f: 'S', u: 0.9, t: 'p' }, { f: 'S', u: 3, y: 1.7, t: 'f' }, ...rangee('N', 9, 3, 1.75), { f: 'E', u: 0, y: 1.75, t: 'f' }] }, 81 + 2.8, 89.0, -PI / 2, 'cour-atelier');
    mur(81, 74.6, 81.3, 84.5, 1.9, MOELLONS[0]);
    // le tilleul et son banc rond ; la pompe à bras et son auge ; trois barriques ; des vélos ; un sapin en pot ; la table
    const tx = 76.6, tz = 86.4; planter('tilleul', tx, 0.1, tz, 8.6, { R: 2.8 }); plan.push({ t: 'a', x: tx, z: tz, r: 2.2 });
    H.G.push(C(1.2, 1.2, 0.4, 14, PIERRE, tx, 0.3, tz), C(1.32, 1.32, 0.07, 14, APPUI, tx, 0.53, tz), C(0.8, 0.8, 0.16, 12, TERRE, tx, 0.54, tz)); boite(tx - 0.95, tz - 0.95, tx + 0.95, tz + 0.95); lieux.vie.bancCour = [tx - 1.08, tz, -PI / 2]; contact.tache(tx, tz, 1.8, 1.8, 0.35, 0.13);
    { const x = 69.5, z = 79.4; H.G.push(C(0.13, 0.16, 1.25, 8, '#2f5d50', x, 0.72, z), S(0.15, '#2f5d50', x, 1.4, z), B(0.42, 0.06, 0.06, '#2f5d50', x + 0.24, 1.05, z), B(0.05, 0.75, 0.05, FER, x - 0.26, 1.1, z), B(0.95, 0.42, 0.6, PIERRE, x + 0.62, 0.31, z), teinter(B(0.75, 0.03, 0.4, '#4f6f73', x + 0.62, 0.53, z), '#4f6f73', T.eau)); boite(x - 0.3, z - 0.35, x + 1.1, z + 0.35, false, 0.6); }
    for (const [x, z] of [[80.4, 76.1], [79.6, 76.0], [80.4, 76.95]]) { H.G.push(C(0.3, 0.33, 0.4, 12, '#8a6a48', x, 0.72, z), C(0.33, 0.3, 0.4, 12, '#946f4a', x, 0.32, z)); for (const y of [0.24, 0.52, 0.8]) H.D.push(C(0.335, 0.335, 0.04, 12, '#3a3a3e', x, y, z)); } boite(79.25, 75.65, 80.75, 77.3);
    velo(69.0, 84.2, 0.06, '#2f6f8f'); velo(69.45, 84.3, -0.04, '#8e2a3b'); boite(68.75, 83.3, 69.7, 85.2);
    { const x = 70.4, z = 91.8; H.G.push(C(0.34, 0.26, 0.5, 8, '#9a5a3e', x, 0.35, z)); for (const [r0, y, h, c] of [[0.85, 1.1, 1.1, '#2f5d3a'], [0.64, 1.75, 1.0, '#35663f'], [0.4, 2.35, 0.85, '#3d6b3a']]) H.G.push(feuillage(C(0, r0, h, 8, c, x, y, z), c)); for (let k = 0; k < 14; k++) { const a = k * 2.4, yy = 0.8 + k * 0.12, r0 = 0.8 * (1 - (yy - 0.55) / 2.4) + 0.05; H.D.push(S(0.05, ['#b8202a', '#d6a92a', '#e9ecef'][k % 3], x + Math.cos(a) * r0, yy, z + Math.sin(a) * r0, 1, 1, 1, 0)); } boite(x - 0.4, z - 0.4, x + 0.4, z + 0.4); lieux.vie.sapin = [x, z]; }
    pot(69.1, 95.7, 0.1); pot(74.6, 95.75, 0.1, '#8d9196', LAURIER); pot(80.6, 93.0, 0.1);
    for (const q of lieux.maisons.slice(-3)) H.G.push(B(Math.abs(Math.sin(q.rot)) > 0.5 ? 0.4 : 1.3, 0.1, Math.abs(Math.sin(q.rot)) > 0.5 ? 1.3 : 0.4, '#cbbf9f', q.porte[0] + Math.sin(q.rot) * 0.2, 0.15, q.porte[1] + Math.cos(q.rot) * 0.2));
    candelabre(79.9, 82.4); poubelle(80.45, 79.0, -PI / 2, false, 0.1); poubelle(80.45, 79.8, -PI / 2, true, 0.1); boiteAuxLettres(75.6, 76.2, 0, '#6b4a30', 0.1);
    // la venelle de la cour au square ; les jardins des petites maisons
    sole(81, 93.8, 87, 96.2, PAVES, 0.09, T.petitsPaves); mur(81, 96.2, 87, 96.5, 1.7, MOELLONS[1]); mur(80.85, 96.5, 81.15, 107.7, 1.7, MOELLONS[2]); mur(74.85, 102.0, 75.15, 107.7, 1.5, MOELLONS[0]);
    arbre('fruitier', 71.6, 105, 4.2, 1.5); potager(78, 104.6); linge(82.2, 100.4, 86); arbre('fruitier', 84.2, 104.6, 4.6, 1.7);
    repere('cour-tonneliers', NOMS.cour, 'lieu', 73.2, 82);
    // les jardins entre l'immeuble de la librairie, la maison verte et la rue des Treilles
    mur(81.3, 84.2, 90, 84.5, 1.8, MOELLONS[1]); mur(89, 74.4, 89.3, 84.2, 1.7, MOELLONS[2]); mur(96.5, 76, 96.8, 84.5, 1.7, MOELLONS[0]); mur(90, 84.2, 98.4, 84.5, 1.8, MOELLONS[1]);
    tableJardin(84.6, 77.6, 0); arbre('erable', 84.8, 81.4, 6.4, 1.9); arbre('fruitier', 93.6, 81, 4.4, 1.6); potager(92.6, 77.2);
  }

  /* ================================================================ la rue des Treilles : une maison de ville, à l'angle du square */
  function treilles() {
    H = ZONES[2];
    const q = batir({ w: 8.6, d: 8.6, h: 6.2, ht: 3.9, mur: MOELLONS[0], toit: ARD[1], volets: '#5d6f8f', porteC: '#2f4a6b', chem: [[3.7, 0], [-3.7, 0]], luc: [0], bandes: [3.3], couronne: true, ouv: [...rangee('S', 8.6, 3, 1.75, 1), ...rangee('S', 8.6, 3, 4.75), ...rangee('N', 8.6, 2, 1.75, 0), ...rangee('N', 8.6, 2, 4.75), ...[-2.2, 1.8].flatMap(u => [1.75, 4.75].map(y => ({ f: 'O', u, y, t: 'f' })))] }, 107 - 4.3, 76 + 4.3, Math.PI / 2, 'treilles');
    H.G.push(B(0.42, 0.1, 1.4, '#cbbf9f', 107.2, 0.17, q.porte[1])); poubelle(107.42, 77.0, Math.PI / 2); pot(107.35, 83.6);
    // la vieille treille, conduite sur la façade
    H.G.push(teinter(C(0.05, 0.08, 2.7, 5, '#5e4a36', 107.12, 1.35, 78.4), '#5e4a36', T.ecorce), teinter(B(0.07, 0.07, 6.8, '#5e4a36', 107.12, 2.9, 80.6), '#5e4a36', T.ecorce)); for (let k = 0; k < 9; k++) H.D.push(teinter(B(0.03, 0.5, 0.03, '#6b4a30', 107.16, 2.72 - (k % 2) * 0.1, 77.6 + k * 0.72), '#6b4a30', T.bois));
  }

  /* ================================================================ le square des Treilles */
  function square() {
    H = ZONES[2];
    const Q = PLAN_B.square, x0 = Q.x0, x1 = Q.x1, z0 = Q.z0, z1 = Q.z1, xm = 97, PI = Math.PI;
    // l'allée de la rue à la cour, l'aire de jeux (du sable stabilisé), l'herbe au nord ; la clôture basse qu'on enjambe
    sole(x0, 94, x1, 96.2, GRAV, 0.05, T.gravier); sole(x0 + 0.4, 96.2, x1 - 0.4, z1 - 0.5, '#d8c7a0', 0.045, T.gravier, 'gravier'); rect(x0, z0, x1, 94, '#8fae5e'); rect(x0, 94, x1, z1, '#d8c7a0');
    const basse = (a, b, c, d) => { const t = d - b > c - a; H.G.push(B(c - a, 0.24, d - b, PIERRE, (a + c) / 2, 0.12, (b + d) / 2)); barreaux(a, b, c, d, 0.24, 0.9, 0.16, false, '#2f5d3a'); boite(t ? a : a, b, c, d, false, 0.92); };
    basse(x1 - 0.25, z0 - 0.3, x1 - 0.05, 93.8); basse(x1 - 0.25, 96.4, x1 - 0.05, z1); basse(x0, z1 - 0.2, x1 - 0.25, z1); basse(98.4, z0 - 0.35, x1 - 0.25, z0 - 0.15); basse(x0, 96.5, x0 + 0.2, z1 - 0.2);
    for (const z of [93.7, 96.5]) { H.G.push(B(0.36, 1.25, 0.36, TUF, x1 - 0.15, 0.62, z), B(0.46, 0.08, 0.46, APPUI, x1 - 0.15, 1.29, z), S(0.14, PIERRE, x1 - 0.15, 1.45, z)); boite(x1 - 0.33, z - 0.18, x1 + 0.03, z + 0.18); }
    panneau(106.2, 97.4, [[224, 112, REGLES, 0.8, 0.4, 1.5, PI / 2], [224, 112, REGLES, 0.8, 0.4, 1.5, -PI / 2]], 1.75, 0.045);
    haie(x0 + 0.3, 97.2, x0 + 0.95, z1 - 0.6, 1.3, LAURIER); haie(x0 + 1.4, z1 - 0.95, x1 - 1, z1 - 0.35, 1.1, HAIE);
    lieux.vie.bancs = [banc(94.4, 93.45, 0, 0.0), banc(97.9, 93.45, 0, 0.0), banc(103.1, 93.45, 0, 0.0)]; corbeille(99.6, 93.4, 0); corbeille(105.9, 93.0, 0);
    candelabre(90.2, 93.4, 0); candelabre(104.6, 93.4, 0); candelabre(94.2, 102.6, 0.045);
    // le toboggan : la tour et son toit, l'échelle, la glissière vers l'est
    {
      const x = 89.9, z = 99.0, y = 1.5;
      for (const a of [-0.55, 0.55]) for (const b of [-0.55, 0.55]) H.G.push(bois(B(0.1, 2.9, 0.1, BOIS_CLAIR, x + a, 1.45, z + b), BOIS_CLAIR));
      H.G.push(bois(B(1.2, 0.08, 1.2, BOIS_CLAIR, x, y, z), BOIS_CLAIR), C(0, 1.05, 0.8, 4, '#c8553d', x, 3.2, z, 'y', PI / 4), B(1.1, 0.7, 0.05, '#2f6f8f', x, y + 0.4, z + 0.55), B(0.05, 0.7, 1.1, '#2f6f8f', x - 0.55, y + 0.4, z));
      for (let k = 0; k < 5; k++) H.G.push(B(0.7, 0.05, 0.06, '#e0b12a', x, 0.3 + k * 0.27, z - 0.95 + k * 0.08)); for (const s of [-1, 1]) { const g = B(0.05, 1.85, 0.05, '#e0b12a'); g.rotateX(0.28).translate(x + s * 0.36, 0.85, z - 0.8); H.G.push(g); }
      const at = new Atelier(), xa = x + 0.6, xb = x + 3.1, zs = 0.28; at.quad([xa, y, z - zs], [xa, y, z + zs], [xb - 0.5, 0.36, z + zs], [xb - 0.5, 0.36, z - zs], '#c9ccd1', T.carrosserie, [0.4, 1, 0]); at.quad([xb - 0.5, 0.36, z - zs], [xb - 0.5, 0.36, z + zs], [xb, 0.32, z + zs], [xb, 0.32, z - zs], '#c9ccd1', T.carrosserie, [0, 1, 0]);
      for (const s of [-1, 1]) for (const n of [1, -1]) at.quad([xa, y + 0.25, z + s * zs], [xb - 0.5, 0.6, z + s * zs], [xb - 0.5, 0.26, z + s * zs], [xa, y - 0.1, z + s * zs], '#c8553d', T.lisse, [0, 0, n]); H.G.push(...at.geos(), B(0.06, 0.32, 0.5, FER, xb - 0.2, 0.17, z), B(0.06, 0.85, 0.5, FER, x + 1.6, 0.42, z));
      boite(x - 0.65, z - 1.1, x + 0.65, z + 0.65); boite(x + 0.65, z - 0.32, xb, z + 0.32); contact.jupe(x - 0.6, z - 0.6, x + 0.6, z + 0.6, 0.5, 0.35, 0.06); contact.tache(x + 1.9, z, 2.4, 0.7, 0.3, 0.06);
    }
    // le bac à sable et ses jouets
    { const x = 90.4, z = 103.6; for (const [a, b, c, d] of [[-1.5, -1.3, 1.5, -1.3], [-1.5, 1.3, 1.5, 1.3], [-1.5, -1.3, -1.5, 1.3], [1.5, -1.3, 1.5, 1.3]]) H.G.push(bois(B(Math.abs(c - a) + 0.2, 0.28, Math.abs(d - b) + 0.2, BOIS_CLAIR, x + (a + c) / 2, 0.16, z + (b + d) / 2), BOIS_CLAIR)); H.S.push(teinter(B(2.8, 0.04, 2.4, '#e6d5a6', x, 0.17, z), '#e6d5a6', T.gravier)); H.D.push(C(0.12, 0.09, 0.17, 8, '#c8202a', x - 0.5, 0.27, z + 0.3), C(0, 0.22, 0.2, 8, '#dcc894', x + 0.4, 0.28, z - 0.2), B(0.06, 0.02, 0.3, '#2f6f8f', x + 0.1, 0.21, z + 0.5, 0.6)); boite(x - 1.6, z - 1.4, x + 1.6, z + 1.4, false, 0.32); lieux.vie.sable = [x, z]; }
    // les balançoires : le portique (les deux nacelles et leurs chaînes bougent : VieClos), son sol amortissant
    { const xa = 95.4, xb = 100.2, z = 103.6, y = 2.35; for (const x of [xa, xb]) for (const s of [-1, 1]) { const g = C(0.045, 0.045, 2.48, 6, '#2f6f8f'); g.rotateX(-s * 0.3).translate(x, y / 2 + 0.02, z + s * 0.36); H.G.push(g); } H.G.push(C(0.05, 0.05, xb - xa + 0.1, 8, '#2f6f8f', (xa + xb) / 2, y, z, 'x')); sole(xa - 0.3, z - 1.9, xb + 0.3, z + 1.9, '#8a5a44', 0.05, T.lisse, 'gravier'); for (const x of [xa, xb]) for (const s of [-1, 1]) boite(x - 0.1, z + s * 0.68 - 0.1, x + 0.1, z + s * 0.68 + 0.1); lieux.vie.balancoires = { x: [96.9, 98.7], z, y: y - 0.05 }; }
    // le tourniquet (il tourne : VieClos), deux jeux à ressort : une poule, un petit tracteur
    { const x = 103.6, z = 100.6; H.S.push(teinter(C(1.7, 1.7, 0.02, 18, '#8a5a44', x, 0.05, z), '#8a5a44', T.lisse)); lieux.vie.tourniquet = [x, z, 1.25]; boite(x - 1.0, z - 1.0, x + 1.0, z + 1.0); contact.tache(x, z, 2.4, 2.4, 0.35, 0.07); }
    for (const [x, z, k] of [[95.4, 98.4, 0], [98.4, 98.4, 1]]) {
      H.G.push(C(0.12, 0.12, 0.34, 8, '#8d9196', x, 0.2, z), C(0.22, 0.22, 0.04, 8, FER, x, 0.07, z)); for (const y of [0.12, 0.2, 0.28]) H.D.push(C(0.15, 0.15, 0.03, 8, FER, x, y, z));
      if (k) H.G.push(B(0.24, 0.24, 0.8, '#c8202a', x, 0.55, z), B(0.3, 0.06, 0.3, '#1d1d1f', x, 0.7, z - 0.18), C(0.2, 0.2, 0.08, 12, '#1d1d1f', x - 0.17, 0.5, z - 0.25, 'x'), C(0.2, 0.2, 0.08, 12, '#1d1d1f', x + 0.17, 0.5, z - 0.25, 'x'), B(0.03, 0.2, 0.03, FER, x + 0.05, 0.77, z + 0.25), B(0.4, 0.03, 0.03, FER, x, 0.72, z + 0.05));
      else H.G.push(S(0.27, '#e9e2d2', x, 0.6, z, 0.75, 0.85, 1.25), S(0.13, '#e9e2d2', x, 0.92, z + 0.3), B(0.03, 0.1, 0.14, '#c8202a', x, 1.07, z + 0.3), C(0, 0.04, 0.1, 5, '#e0a52a', x, 0.9, z + 0.46, 'z'), B(0.42, 0.03, 0.03, FER, x, 0.82, z + 0.12));
      boite(x - 0.3, z - 0.42, x + 0.3, z + 0.42, false, 0.75);
    }
    // au nord : la pergola et sa vigne vierge, un banc dessous ; la fontaine ; les arbres, un massif
    { const xa = 88.2, xb = 94.6, za = 86.2, zb2 = 88.8, h = 2.5; sole(xa - 0.2, za - 0.2, xb + 0.2, zb2 + 0.2, PAVE, 0.05, T.paves); for (let k = 0; k < 4; k++) for (const z of [za, zb2]) { const x = xa + k * (xb - xa) / 3; H.G.push(B(0.3, 0.5, 0.3, PIERRE, x, 0.25, z), bois(B(0.13, h - 0.5, 0.13, BOIS2, x, 0.5 + (h - 0.5) / 2, z), BOIS2)); boite(x - 0.16, z - 0.16, x + 0.16, z + 0.16); } for (const z of [za, zb2]) H.G.push(bois(B(xb - xa + 0.7, 0.16, 0.1, BOIS2, (xa + xb) / 2, h + 0.06, z), BOIS2)); for (let k = 0; k < 11; k++) H.G.push(bois(B(0.07, 0.12, zb2 - za + 0.8, BOIS2, xa - 0.15 + k * (xb - xa + 0.3) / 10, h + 0.2, (za + zb2) / 2), BOIS2));
      for (let k = 0; k < 16; k++) H.D.push(teinter(B(1.1 + rr(), 0.035, 0.035, '#5e4a36', xa + rr() * 5.4 + 0.5, h + 0.3 + rr() * 0.06, za - 0.2 + rr() * 3, (rr() - 0.5) * 1.6), '#5e4a36', T.ecorce)); for (let k = 0; k < 4; k++) H.D.push(teinter(C(0.03, 0.05, h, 5, '#5e4a36', xa + k * (xb - xa) / 3 + 0.12, h / 2, zb2 + 0.05), '#5e4a36', T.ecorce));
      lieux.vie.bancPergola = banc(91.4, 86.75, 0, 0.05); }
    { const x = 101.4, z = 88.4; sole(x - 2.2, z - 2.2, x + 2.2, z + 2.2, PAVE, 0.05, T.paves); H.G.push(C(1.5, 1.6, 0.5, 12, PIERRE, x, 0.27, z), C(1.62, 1.62, 0.1, 12, APPUI, x, 0.55, z), teinter(C(1.28, 1.28, 0.04, 12, '#4f6f73', x, 0.59, z), '#4f6f73', T.eau), C(0.2, 0.3, 1.0, 8, PIERRE, x, 0.95, z), C(0.72, 0.3, 0.26, 12, PIERRE, x, 1.5, z), teinter(C(0.6, 0.6, 0.03, 12, '#4f6f73', x, 1.635, z), '#4f6f73', T.eau), C(0.08, 0.14, 0.5, 8, PIERRE, x, 1.85, z), S(0.16, PIERRE, x, 2.18, z)); boite(x - 1.25, z - 1.25, x + 1.25, z + 1.25); contact.tache(x, z, 2.2, 2.2, 0.35, 0.08); sole(x - 0.6, z + 2.2, x + 0.6, 94, GRAV, 0.045, T.gravier); lieux.vie.fontaine = [x, z]; }
    sole(90.8, 89, 92, 94, GRAV, 0.045, T.gravier);
    arbre('tilleul', 97.4, 87.6, 9, 2.9); arbre('erable', 105.0, 90.6, 7.6, 2.2); arbre('erable', 88.7, 91.2, 7, 2); arbre('tilleul', 104.8, 105.4, 8, 2.4);
    for (let k = 0; k < 9; k++) { const x = 99.2 + (k % 5) * 1.2 + rr() * 0.4, z = 85.3 + Math.floor(k / 5) * 0.7, c = [BUIS, '#6b5a3e', '#7a6a3e'][k % 3]; H.G.push(feuillage(S(0.32, c, x, 0.24, z, 1.1, 0.8, 1, 1), c)); }
    repere('square', NOMS.square, 'lieu', 104.6, 95.1);
  }

  /* ================================================================ le clos : le muret, la grille, la loge de vigne */
  function vigne() {
    H = ZONES[2];
    const V = PLAN_B.clos, e = 0.4, c = MOELLONS[1], h = 0.9, gx0 = 143.4, gx1 = 146.8;
    mur(V.x0 - 0.5, V.z0 - 0.5, gx0, V.z0 - 0.1, h, c); mur(gx1, V.z0 - 0.5, V.x1 + 0.5, V.z0 - 0.1, h, c); mur(V.x0 - 0.5, V.z1 + 0.1, V.x1 + 0.5, V.z1 + 0.5, h, c); mur(V.x0 - 0.5, V.z0 - 0.1, V.x0 - 0.5 + e, V.z1 + 0.1, h, c); mur(V.x1 + 0.1, V.z0 - 0.1, V.x1 + 0.5, V.z1 + 0.1, h, c);
    pilier(gx0, V.z0 - 0.3, 2.3); pilier(gx1, V.z0 - 0.3, 2.3); portail(gx0 + 0.22, gx1 - 0.22, V.z0 - 0.3, 2.0);
    atlas.poser(256, 64, ENSEIGNE('Le Clos', '#efe6d3', '#6e1f2e'), 1.0, 0.25, gx0, 1.6, V.z0 - 0.535, Math.PI);
    sole(gx0 + 0.2, 65, gx1 - 0.2, V.z0, GRAV, 0.05, T.gravier);
    // la loge : le tuffeau, un toit pointu à quatre pans, une porte, un petit jour, un banc de pierre
    { const x = 168.6, z = 70.2; H.G.push(B(2.6, 2.5, 2.2, TUF, x, 1.15, z), B(2.76, 0.2, 2.36, APPUI, x, 2.42, z), C(0, 2.05, 1.9, 4, ARD[0], x, 3.45, z, 'y', Math.PI / 4), S(0.12, PIERRE, x, 4.45, z), B(0.9, 1.85, 0.08, '#5d7d8f', x, 0.95, z + 1.12), B(1.15, 0.2, 0.14, TAILLE, x, 1.98, z + 1.1)); H.D.push(B(0.42, 0.42, 0.06, VITRE, x - 1.32, 1.5, z, Math.PI / 2)); H.LO.push(B(2.6, 2.5, 2.2, TUF, x, 1.25, z), C(0, 2.05, 1.9, 4, ARD[0], x, 3.45, z, 'y', Math.PI / 4)); boite(x - 1.3, z - 1.1, x + 1.3, z + 1.1, true); contact.jupe(x - 1.3, z - 1.1, x + 1.3, z + 1.1, 0.7, 0.4); plan.push({ t: 'b', x0: x - 1.3, z0: z - 1.1, x1: x + 1.3, z1: z + 1.1 }); lieux.vie.loge = [x, z]; }
    repere('vigne-clos', NOMS.clos, 'lieu', 145.1, 64.3);
  }

  /* ================================================================ ceux qui y vivent (habitants.js : un quartier de plus)
     Des prénoms inventés, leurs heures ; les points dégagés des trottoirs, de la cour, du square. */
  function quartier() {
    const V = lieux.vie, Mz = id => lieux.maisons.find(m => m.id === id), h = (a, b = 0) => a * 60 + b, PI = Math.PI;
    const OUVRES = (js, j) => js >= 1 && js <= 5 && !ferie(j), SEMAINE = js => js !== 0, BACS = js => js === 2 || js === 5;
    const LIBRE = (js, j) => js === 0 || js === 3 || js === 6 || vacances(j) || ferie(j), ECOLE = (js, j) => !LIBRE(js, j);
    const zs = 64.15, zn = 53.95, xm = 54.4, xt = 108.2, s = id => Mz(id).seuil;
    const N = {
      // la promenade de l'ouest (x = 54,75), le trottoir du sud de la rue du Pressoir (z = 64,15)
      m0: [xm, 107], m4: [xm, V.mail[3][1]], m3: [xm, V.mail[2][1]], m2: [xm, V.mail[1][1]], m1: [xm, V.mail[0][1]], mb: [xm, 84.2], a0: [xm, zs], a1: [V.fleuriste[0], zs], a2: [V.coiffeur[0], zs], a3: [70.3, zs], po: [73.2, zs], a4: [V.librairie[0], zs], a5: [s('verte')[0], zs], a6: [97.0, zs], a7: [105.2, zs], ck: [107.6, 65.6],
      fl: V.fleuriste.slice(0, 2).map((v, i) => (i ? 64.45 : v)), co: [V.coiffeur[0], 64.45], li: [V.librairie[0], 64.45], ca: [V.cafe[0], 66.7], ca1: [105.95, 65.6], ve: [s('verte')[0], 64.45], ch: [101.35, 67.05], ch1: [105.5, 67.05],
      // la traversée, le trottoir du nord (z = 53,95)
      x1: [104.4, zs], x2: [104.4, 55.9], n0: [92.8, zn], n1: [V.fromager[0], zn], nx: [104.4, zn], n2: [s('pans-de-bois')[0], zn], n3: [s('haute')[0], zn], n4: [s('basse')[0], zn], n5: [s('cochere')[0], zn], n6: [s('imm-balcons')[0], zn], n7: [150, 53.8], n8: [168.6, 53.8],
      // le porche, la cour, la venelle
      p1: [73.2, 74.2], c1: [73.2, 80.4], c2: [73.2, 86.4], c3: [73.6, 94.4], cb: [74.6, 86.4], co1: [s('cour-ocre')[0], 95.1], co2: [s('cour-lucarne')[0], 95.1], at: [s('cour-atelier')[0], s('cour-atelier')[1]], ve0: [79.8, 95.0], ve1: [87.6, 95.1], bois: [70.6, 77.3], vl: [70.3, 84.3],
      // le square : l'allée, les bancs, les jeux ; la rue des Treilles
      q1: [91.4, 95.1], q2: [97.4, 95.1], q3: [101.4, 95.1], q4: [105.6, 95.1], t0: [xt, 95.1], t1: [xt, s('treilles')[1]], t2: [xt, 68.6], b1: [94.4, 94.3], b2: [97.9, 94.3], b3: [103.1, 94.3], j0: [93.9, 97.0], j1: [94.2, 100.6], j2: [97.8, 101.0], j3: [101.4, 99.4], fo: [101.4, 91.0], pe: [91.4, 87.9], pe1: [91.4, 93.0], sb: [92.6, 103.6],
      t3: [xt, 107], bl: [142.3, zn],
    };
    N.th = [107.95, s('treilles')[1]];
    const A = [['m0', 'm4'], ['m4', 'm3'], ['m3', 'm2'], ['m2', 'mb'], ['mb', 'm1'], ['m1', 'a0'], ['a0', 'a1'], ['a1', 'a2'], ['a2', 'a3'], ['a3', 'po'], ['po', 'a4'], ['a4', 'a5'], ['a5', 'a6'], ['a6', 'x1'], ['x1', 'a7'], ['a7', 'ca1'], ['ca1', 'ca'], ['a7', 'ck'], ['ck', 't2'], ['ca', 'ch1'], ['ch1', 'ch'],
      ['a1', 'fl'], ['a2', 'co'], ['a4', 'li'], ['a5', 've'], ['x1', 'x2'], ['x2', 'nx'], ['n0', 'n1'], ['n1', 'nx'], ['nx', 'n2'], ['n2', 'n3'], ['n3', 'n4'], ['n4', 'n5'], ['n5', 'n6'], ['n6', 'bl'], ['bl', 'n7'], ['n7', 'n8'],
      ['po', 'p1'], ['p1', 'c1'], ['c1', 'c2'], ['c2', 'cb'], ['c2', 'c3'], ['c3', 'co1'], ['c3', 'co2'], ['co2', 've0'], ['ve0', 'at'], ['ve0', 've1'], ['ve1', 'q1'], ['p1', 'bois'], ['c1', 'vl'],
      ['q1', 'q2'], ['q2', 'q3'], ['q3', 'q4'], ['q4', 't0'], ['t0', 't1'], ['t1', 'th'], ['t1', 't2'], ['t0', 't3'], ['q1', 'b1'], ['q2', 'b2'], ['q3', 'b3'], ['q1', 'j0'], ['j0', 'j1'], ['j1', 'j2'], ['j2', 'j3'], ['j1', 'sb'], ['q3', 'fo'], ['q1', 'pe1'], ['pe1', 'pe']];
    const jeux = pose => [{ de: h(10, 30), a: h(12), j: LIBRE, dire: 'jeux', ...pose }, { de: h(14, 15), a: h(17), j: LIBRE, dire: 'jeux', ...pose }, { de: h(16, 40), a: h(17, 40), j: ECOLE, dire: 'gouter', ...pose }];
    const BA = V.balancoires, TQ = V.tourniquet, auto = garees[3];
    const gens = [
      { id: 'capucine', chez: 'fl', look: [{ femme: true, tenue: 'pull', haut: '#7a8f6a', bas: '#34495e', tablier: '#3f6b57', chapeau: null }, { age: 'jeune', hiver: false }],
        prog: [{ de: h(8, 30), a: h(9), j: SEMAINE, ou: 'fl', pose: 'balai', cap: 2.8, dire: 'balai' }, { de: h(10), a: h(10, 50), j: SEMAINE, ou: 'fl', pose: 'debout', cap: PI, dire: 'seuil' }, { de: h(15), a: h(15, 40), j: SEMAINE, ou: 'fl', pose: 'debout', cap: PI, dire: 'seuil' }] },
      { id: 'joel', chez: 'co', look: [{ tenue: 'chemise', haut: '#2b2d31', bas: '#23272e', chapeau: null, barbe: 'courte' }, { age: 'adulte', hiver: false }],
        prog: [{ de: h(9, 5), a: h(9, 40), j: SEMAINE, ou: 'co', pose: 'debout', cap: PI, dire: 'seuil' }, { de: h(11, 30), a: h(12), j: SEMAINE, ou: 'a3', pose: 'cause', avec: 'solene', dire: 'cause' }, { de: h(16), a: h(16, 30), j: SEMAINE, ou: 'co', pose: 'balai', cap: 3.4, dire: 'balai' }] },
      { id: 'solene', chez: 'li', look: [{ femme: true, tenue: 'pull', haut: '#8e3a4a', bas: '#3a3f47', chapeau: null, lunettes: true, foulard: '#d9b06a' }, { age: 'adulte', hiver: false }],
        prog: [{ de: h(9, 40), a: h(10, 30), j: SEMAINE, ou: 'li', pose: 'navette', vers: 'a5', porte: 'carton', entre: true, dire: 'cartons' }, { de: h(11, 30), a: h(12), j: SEMAINE, ou: 'po', pose: 'cause', avec: 'joel', dire: 'cause' }, { de: h(14, 30), a: h(15, 15), j: SEMAINE, ou: 'li', pose: 'lit', vers: 'po', dire: 'lit' }] },
      { id: 'gerard', chez: 'ca', look: [{ tenue: 'chemise', haut: '#f4f2ec', bas: '#23272e', tablier: '#23272e', chapeau: null, barbe: 'moustache' }, { age: 'adulte', hiver: false }],
        prog: [{ de: h(7, 20), a: h(8, 10), ou: 'ch1', pose: 'balai', cap: -1.6, dire: 'balai' }, { de: h(10, 30), a: h(11, 20), ou: 'ca', pose: 'debout', cap: PI, dire: 'seuil' }, { de: h(14, 30), a: h(16, 30), ou: 'ca', pose: 'debout', cap: 2.6, dire: 'seuil' }] },
      { id: 'yvette', chez: 'a7', look: [{ femme: true, tenue: 'veste', haut: '#5a4a6a', bas: '#3a3f47', chapeau: 'beret', chapeauC: '#8e2a3b' }, { age: 'aine', assis: true }],
        prog: [{ de: h(10), a: h(12), ou: 'ch', pose: 'assis', banc: V.chaises[3], dire: 'terrasse' }, { de: h(15), a: h(17), ou: 'ch', pose: 'assis', banc: V.chaises[3], dire: 'terrasse' }] },
      { id: 'bernard', chez: 'a6', look: [{ tenue: 'veste', haut: '#4a4f3a', bas: '#3b3b42', chapeau: 'casquette', chapeauC: '#5d4037', barbe: 'moustache' }, { age: 'aine', assis: true }],
        prog: [{ de: h(8, 20), a: h(9, 30), ou: 'ch', pose: 'assis', banc: V.chaises[2], dire: 'terrasse' }, { de: h(10, 10), a: h(11, 50), ou: 'ch', pose: 'assis', banc: V.chaises[2], dire: 'terrasse' }, { de: h(15, 15), a: h(16, 50), ou: 'ch', pose: 'assis', banc: V.chaises[2], dire: 'terrasse' }] },
      { id: 'agathe', chez: 'n1', look: [{ femme: true, tenue: 'chemise', haut: '#f4f2ec', bas: '#3a3f47', tablier: '#c08a2a', chapeau: null }, { age: 'adulte', hiver: false }],
        prog: [{ de: h(8), a: h(8, 45), j: SEMAINE, ou: 'n1', pose: 'navette', vers: 'n0', porte: 'carton', entre: true, dire: 'cartons' }, { de: h(11), a: h(11, 40), j: SEMAINE, ou: 'n1', pose: 'debout', cap: 0, dire: 'seuil' }, { de: h(17), a: h(17, 40), j: SEMAINE, ou: 'n1', pose: 'debout', cap: 0, dire: 'seuil' }] },
      // la voisine à son balcon (VieClos la hausse jusqu'à sa chaise ; elle monte de la porte de l'immeuble)
      { id: 'rosalie', chez: 'n6', look: [{ femme: true, tenue: 'pull', haut: '#9a5a6a', bas: '#4a4f5a', chapeau: null, foulard: '#e9e2d2' }, { age: 'aine', assis: true }],
        prog: [{ de: h(9, 30), a: h(12), ou: 'n6', pose: 'assis', banc: V.balcon.banc, haut: V.balcon.y, dire: 'balcon' }, { de: h(14), a: h(17, 15), ou: 'n6', pose: 'assis', banc: V.balcon.banc, haut: V.balcon.y, dire: 'balcon' }] },
      // au square : trois enfants sur les jeux, leur mère, un grand-père ; le mercredi, le week-end, à la sortie de l'école
      { id: 'lila', chez: 've1', look: [{ femme: true, tenue: 'veste', matelasse: true, haut: '#c8553d', bas: '#34495e', chapeau: 'bonnet', chapeauC: '#e0b12a' }, { age: 7, hiver: false }], prog: jeux({ ou: 'j2', pose: 'assis', banc: [BA.x[0], BA.z, PI], jeu: 'balancoire', k: 0 }) },
      { id: 'noe', chez: 't3', look: [{ tenue: 'veste', matelasse: true, haut: '#2f6f8f', bas: '#2c3038', chapeau: 'bonnet', chapeauC: '#c8202a' }, { age: 9, hiver: false }], prog: jeux({ ou: 'j2', pose: 'assis', banc: [BA.x[1], BA.z, PI], jeu: 'balancoire', k: 1 }) },
      { id: 'zoe', chez: 've1', look: [{ femme: true, tenue: 'veste', matelasse: true, haut: '#8e4a8a', bas: '#3a3f47', chapeau: 'bonnet', chapeauC: '#f4f1ea' }, { age: 6, hiver: false }], prog: jeux({ ou: 'j3', pose: 'assis', banc: [TQ[0], TQ[1] - 0.8, 0], jeu: 'tourniquet' }) },
      { id: 'claire', chez: 've1', look: [{ femme: true, tenue: 'veste', haut: '#34495e', bas: '#2c3038', chapeau: null, foulard: '#c8553d' }, { age: 'adulte', assis: true }], prog: jeux({ ou: 'b2', pose: 'assis', banc: V.bancs[1] }) },
      { id: 'armand', chez: 'th', look: [{ tenue: 'veste', haut: '#5a4a3a', bas: '#3b3b42', chapeau: 'feutre', chapeauC: '#3b3b42' }, { age: 'aine', canne: true, assis: true }],
        prog: [{ de: h(10, 15), a: h(11, 50), ou: 'b3', pose: 'assis', banc: V.bancs[2], dire: 'banc' }, { de: h(14, 30), a: h(16, 50), ou: 'b3', pose: 'assis', banc: V.bancs[2], dire: 'banc' }] },
      // la cour : Étienne et sa bicyclette, Blandine et ses bacs ; le soir, la causette ; Mathieu qui rentre avec son pain
      { id: 'etienne', chez: 'at', look: [{ tenue: 'salopette', haut: '#5d7d8f', bas: '#5d7d8f', chaussures: '#2a2420', chapeau: 'bonnet', chapeauC: '#3b3f46', barbe: 'courte' }, { age: 'adulte', hiver: false }],
        prog: [{ de: h(9, 30), a: h(11, 30), ou: 'vl', pose: 'frotte', cap: -PI / 2, dire: 'velo' }, { de: h(14), a: h(15, 30), ou: 'at', pose: 'navette', vers: 'bois', porte: 'fagot', entre: true, dire: 'bois' }, { de: h(17, 30), a: h(18, 20), ou: 'c3', pose: 'cause', avec: 'blandine', dire: 'cause' }] },
      { id: 'blandine', chez: 'co1', look: [{ femme: true, tenue: 'pull', haut: '#c08a5a', bas: '#3a3f47', chapeau: null }, { age: 'adulte' }],
        prog: [{ de: h(7, 15), a: h(7, 55), j: BACS, ou: 'co1', pose: 'navette', vers: 'c1', porte: 'sac', aller: true, dire: 'bacs' }, { de: h(15), a: h(16, 10), ou: 'cb', pose: 'assis', banc: V.bancCour, dire: 'cour' }, { de: h(17, 30), a: h(18, 20), ou: 'co1', pose: 'cause', avec: 'etienne', dire: 'cause' }] },
      { id: 'mathieu', chez: 'n5', look: [{ tenue: 'veste', haut: '#2f3c55', bas: '#23272e', chapeau: null, lunettes: true, foulard: '#8d9196' }, { age: 'jeune' }],
        prog: [{ de: h(7, 30), a: h(7, 55), j: OUVRES, ou: 'x2', pose: 'debout', cap: 0, dire: 'matin' }, { de: h(17, 45), a: h(18, 25), j: OUVRES, ou: 'ca', pose: 'dedans', dire: 'soir' }, { de: h(10), a: h(11, 30), j: js => js === 6 || js === 0, ou: 'n6', pose: 'frotte', cap: 0, voiture: [auto[0], auto[1]], dire: 'voiture' }] },
      { id: 'delphine', chez: 'n3', look: [{ femme: true, tenue: 'veste', matelasse: true, haut: '#6b7f6a', bas: '#2c3038', chapeau: 'bonnet', chapeauC: '#e9e2d2' }, { age: 'adulte' }],
        prog: [{ de: h(8), a: h(8, 40), j: SEMAINE, ou: 'n3', pose: 'balai', cap: 0.4, dire: 'balai' }, { de: h(9, 30), a: h(10), j: SEMAINE, ou: 'n1', pose: 'dedans', dire: 'courses' }, { de: h(10), a: h(10, 20), j: SEMAINE, ou: 'fl', pose: 'dedans', dire: 'courses' }, { de: h(10, 20), a: h(11), j: SEMAINE, ou: 'li', pose: 'dedans', dire: 'courses' }] },
    ];
    // (Mathieu astique la voiture devant l'immeuble : la place la plus proche)
    N.au = [auto[0], 54.5]; A.push(['n6', 'au']); gens.find(g => g.id === 'mathieu').prog[2].ou = 'au';
    const flaneurs = [
      { zone: [57, zs - 0.2, 95, zs + 0.15], de: h(8, 15), a: h(19, 15) }, { zone: [57, zs - 0.2, 95, zs + 0.15], de: h(9, 30), a: h(18, 30) }, { zone: [93, zn - 0.25, 131, zn + 0.25], de: h(8, 40), a: h(18, 50) }, { zone: [100, zn - 0.25, 143, zn + 0.25], de: h(10), a: h(17, 30), oa: { age: 'aine' } },
      { zone: [54.2, 76, 54.55, 106], de: h(9), a: h(18) }, { zone: [107.8, 86, 108.4, 128], de: h(9, 20), a: h(18, 20) }, { zone: [120, 63.8, 170, 64.4], de: h(10, 15), a: h(17, 15) },
      { zone: [93.4, 99.9, 101.4, 101.4], de: h(14, 15), a: h(17), j: LIBRE, allure: 2.1, id: 'gamin', look: { tenue: 'veste', matelasse: true, haut: '#e0b12a', bas: '#34495e', chapeau: 'bonnet', chapeauC: '#2f5d50' }, oa: { age: 8, hiver: false } },
      { zone: [93.4, 99.9, 101.4, 101.4], de: h(16, 30), a: h(17, 40), allure: 2.3, id: 'gamin', look: { femme: true, tenue: 'veste', matelasse: true, haut: '#3f7a45', bas: '#3a3f47', chapeau: null }, oa: { age: 7, hiver: false } },
    ];
    lieux.quartier = { nom: 'closbourg', x: 100, z: 76, r: 62, loin: 78, N, A, gens, flaneurs,
      oiseaux: { nid: [94.6, 89.4, 99.4, 92.6], perches: [[94.4, 0.95, 93.2], [97.9, 0.95, 93.2], [103.1, 0.95, 93.2], [101.4, 1.68, 88.9], [100.9, 0.62, 87.0], [89.5, 2.82, 87.5]], n: 7 },
      chat: [{ de: h(8, 30), a: h(17, 30), x: V.loge[0] - 46, y: 0.99, z: PLAN_B.clos.z0 - 0.3, h: PI }] };
  }
}

/* ================================================================ ce qui vit en plus (main.js, juste après les habitants) */
const LOIN_V = 150, LOIN_J = 90;
export class VieClos {
  // c : { scene, camera, lieux (lieux.closBourg), habitants }
  constructor(c) {
    this.c = c; const L = this.L = c.lieux, V = L.vie, scene = c.scene; this.minutes = -1; this.pres = null; this.t = 0; this.amp = [0.04, 0.05]; this.vT = 0; this.aT = 0;
    // les deux nacelles : leurs chaînes et leur planche, pendues à la barre
    const B0 = V.balancoires; this.nac = B0.x.map((x, i) => { const l = 1.78, m = new THREE.Mesh(fusion([B(0.02, l, 0.02, '#8d9196', -0.24, -l / 2, 0), B(0.02, l, 0.02, '#8d9196', 0.24, -l / 2, 0), B(0.56, 0.045, 0.24, i ? '#c8553d' : '#2f6f8f', 0, -l, 0)]), MAT); m.position.set(x, B0.y, B0.z); m.castShadow = true; m.visible = false; m.name = 'balançoire'; m.userData.l = l; scene.add(m); return m; });
    // le tourniquet : le plateau rayé, les arceaux, le volant
    { const [x, z, r] = V.tourniquet, g = [C(0.1, 0.12, 0.9, 8, FER, 0, 0.45, 0), C(0.26, 0.26, 0.04, 12, '#e0b12a', 0, 0.92, 0)]; for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, q = B(r * 0.98, 0.07, r * 0.98, k % 2 ? '#c8553d' : '#e9e2d2', r * 0.42, 0.24, 0); tournerY(q, a); g.push(q); if (k % 2) { for (const h of [0.45, 0.75]) { const b = B(0.035, h === 0.45 ? 0.55 : 0.035, h === 0.45 ? 0.035 : 0.5, '#2f6f8f', r * 0.86, h === 0.45 ? 0.52 : 0.8, h === 0.45 ? -0.25 : 0); tournerY(b, a); g.push(b); } const b2 = B(0.035, 0.55, 0.035, '#2f6f8f', r * 0.86, 0.52, 0.25); tournerY(b2, a); g.push(b2); } } g.push(C(r, r, 0.05, 18, '#6b7f8a', 0, 0.26, 0)); for (let k = 0; k < 3; k++) { const b = B(0.42, 0.07, 0.3, '#c8553d', 0, 0.7, r * 0.78), p = B(0.08, 0.44, 0.08, FER, 0, 0.47, r * 0.78); tournerY(b, k * Math.PI * 2 / 3); tournerY(p, k * Math.PI * 2 / 3); g.push(b, p); } // (trois petits sièges)
      const m = new THREE.Mesh(fusion(g), MAT); m.position.set(x, 0.045, z); m.castShadow = true; m.visible = false; m.name = 'tourniquet'; scene.add(m); this.tq = m; }
    // les guirlandes de Noël : trois en travers de la rue du Pressoir, une dans la cour, le sapin ; allumées du soir au matin
    { const G = [], pt = (x, y, z, c, r = 0.045) => { const g = new THREE.OctahedronGeometry(r, 0), n = g.attributes.position.count, k = new THREE.Color(c), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) k.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g.translate(x, y, z); G.push(g); };
      const CO = ['#ffd27a', '#ffdf9a', '#ff8f5a', '#ffd27a', '#9fd0ff'], corde = (a, b, f, n) => { for (let k = 0; k <= n; k++) { const t = k / n; pt(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - f * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t, CO[k % 5]); } };
      for (const [xa, xb, zb, yb] of [[94.5, 93, 65.3, 5.6], [103.4, 102.8, 67.4, 5.9], [129.5, 129.5, 63.4, 5.3]]) corde([xa, 5.9, 52.8], [xb, yb, zb], 0.9, 30);
      corde([68.6, 4.4, 76.5], [81.2, 3.4, 87], 0.7, 28); corde([68.6, 3.6, 92], [81.2, 3.4, 87], 0.6, 26);
      const [sx, sz] = V.sapin; for (let k = 0; k < 26; k++) { const a = k * 2.4, y = 0.8 + k * 0.07, r = 0.86 * (1 - (y - 0.55) / 2.4) + 0.07; pt(sx + Math.cos(a) * r, y, sz + Math.sin(a) * r, CO[k % 5], 0.035); } pt(sx, 2.86, sz, '#ffe9a0', 0.12);
      const m = this.guirlandes = new THREE.Mesh(fusion(G), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })); m.name = 'guirlandes du Clos du Bourg'; m.matrixAutoUpdate = false; m.visible = false; scene.add(m); }
  }
  enfant(id) { const g = this.c.habitants.par[id]; return g && g.assis && g.present && g.q.pres && g.act && g.act.jeu ? g : null; }

  // c : { minutes, ... } (main.js : VILLAGE_C)
  maj(dt, c) {
    const cam = this.c.camera.position, L = this.L, d = Math.hypot(cam.x - 104, cam.z - 72), pres = d < LOIN_V;
    if (pres !== this.pres) { this.pres = pres; this.minutes = -1; if (!pres) { for (const id in L.vitrines) { L.vitrines[id].lum.visible = false; L.vitrines[id].rideau.visible = false; } this.guirlandes.visible = false; } }
    if (!pres) return;
    if (Math.floor(c.minutes) !== this.minutes) {
      this.minutes = Math.floor(c.minutes); const h = heureDe(c.minutes), nuit = h > 1080 || h < 440;
      for (const id in L.vitrines) { const V = L.vitrines[id], o = ouvertLe(c.minutes, id); V.ouvert = o; V.lum.visible = o; V.rideau.visible = !o; }
      L.matVitrines.color.setScalar(nuit ? 1 : 0.72); this.guirlandes.visible = h > 1000 || h < 520;
    }
    // la voisine à son balcon
    const R = this.c.habitants.par.rosalie; if (R && R.assis && R.act && R.act.haut) { R.p.m.groupe.position.y = R.act.haut - 0.31; R.p.y0 = R.y = R.act.haut; }
    // les jeux : les nacelles, le tourniquet ; les enfants suivent
    const q = this.L.vie.square0 || (this.L.vie.square0 = this.L.vie.tourniquet), jeu = Math.hypot(cam.x - q[0], cam.z - q[1]) < LOIN_J;
    for (const m of this.nac) m.visible = jeu; this.tq.visible = jeu;
    if (!jeu) return;
    this.t += dt;
    for (let i = 0; i < 2; i++) {
      const g = this.enfant(i ? 'noe' : 'lila'), m = this.nac[i], l = m.userData.l;
      this.amp[i] += ((g ? 0.62 - i * 0.12 : 0.03) - this.amp[i]) * Math.min(1, dt * 0.5);
      const a = this.amp[i] * Math.sin(this.t * 2.32 + i * 1.7); m.rotation.x = a;
      if (g) { const G = g.p.m.groupe, y = -l - 0.75; G.position.set(m.position.x, m.position.y + y * Math.cos(a), m.position.z + y * Math.sin(a)); G.rotation.set(a, g.p.h, 0); g.p.y0 = m.position.y - l * Math.cos(a) - 0.44; g.y = g.p.y0; } // (y0 : le sol sous l'assise, pour la pose des jambes ; anim.js, poseAssise)
    }
    const z = this.enfant('zoe'); this.vT += ((z ? 1.5 : 0) - this.vT) * Math.min(1, dt * 0.6); this.aT += this.vT * dt; this.tq.rotation.y = this.aT;
    if (z) { const [x, zz, r] = this.L.vie.tourniquet, a = this.aT; const G = z.p.m.groupe; G.position.set(x + Math.sin(a) * r * 0.76, 0.3 - 0.31, zz + Math.cos(a) * r * 0.76); G.rotation.set(0, a + Math.PI, 0); z.p.y0 = 0.3; }
  }
}
