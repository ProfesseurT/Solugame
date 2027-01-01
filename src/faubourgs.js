// Les faubourgs du sud-ouest (Teddy, 26/12/2026 : « tu vas ajouter un ou deux autres quartiers de maison à des endroits où
// y'a rien. il faut que ça soit réaliste et pertinent et il faut garder toutes les animations déjà existantes (lampadaire
// toussa) »). Derrière les vignes de l'ouest, là où il n'y avait que de l'herbe et le pied des collines (relief.js :
// FAUBOURG, mis à plat), deux quartiers, des noms inventés, aucun chiffre, aucune date :
//
// - Le Faubourg des Carriers : une rue qui quitte la départementale à l'est du Relais de la Croisée et file au sud entre
//   les vignes et la colline (la rue des Carriers) ; sur son côté ouest, six maisons de bourg mitoyennes, à l'alignement
//   du trottoir, toutes différentes (tuffeau, moellons, enduit ; une basse à lucarne, une remise à porte cochère), leurs
//   jardins clos de murs derrière ; en face, la ligne électrique sur ses poteaux de bois, une lanterne à chacun, le
//   branchement de chaque maison par-dessus la rue ; à l'entrée, la placette de stationnement et son banc ; au bout, le
//   wagonnet des carriers, chargé de blocs de tuffeau.
// - La Croix-Verte : la rue tourne à l'est et devient la rue de la Croix-Verte (le calvaire peint en vert, dans le
//   virage) ; onze maisons toutes différentes (une maison de vigneron, des longères, une maison de maître et sa remise,
//   des pavillons récents), chacune sa cour ou son garage, son muret, son portillon, sa boîte aux lettres, ses bacs ; la
//   place du Tilleul (le grand tilleul et son banc rond, le puits, le terrain de boules, trois places de stationnement,
//   deux réverbères) ; l'impasse des Vendangeurs et sa raquette ; le pré du lavoir (le lavoir, la mare, des fruitiers) ;
//   au bout de la rue, le boulevard du Midi (midi.js), par la placette du hameau voisin, jusqu'à l'avenue du Stade.
//
// construireFaubourgs(K) (monde.js, juste après les hameaux) : son propre tirage au sort (celui du monde ne bouge pas),
// ses maillages (par quartier : le décor qui porte son ombre, les détails et les sols de près, une silhouette de loin :
// lod.js), ses collisions posées une fois les herbes semées, ce qu'on renverse (mobilier.js, rang 6 du registre), la
// mini-carte, ses rues dans le réseau (de la départementale au boulevard du Midi), ses voitures garées (main.js), ses flaques
// de lumière (monde.js : flaquesNuit), ses fenêtres (habitants.js), ses repères (lieux.reperes : l'appli GPS).
import { blanchir } from './blancs.js';
import * as THREE from 'three';
import { facades, B, C, S, toit, teinter, fusion, deplacer, tournerY, indexer, T, MAT, lignesFil } from './modeles.js';
import { Atelier } from './engins.js';
import { dalle, SOLS_F } from './relief.js';
import { hasard } from './outils.js';
import { lod, QUARTIER } from './lod.js';
import { renversable, lier } from './mobilier.js';
import { logis, plaque4 } from './hameaux.js';

const TUF = '#ebe0c6', PIERRE = '#e3dac6', APPUI = '#d9cdb2', TAILLE = '#efe6d3';
const MOELLONS = ['#cdbf9f', '#c7b593', '#d3c4a3'], ENDUITS = ['#e6d4b0', '#ead9bb', '#dfcaa4', '#e9d2a8'], NEUFS = ['#efe7d6', '#ece2cc', '#f1ebdf'];
const ARD = ['#5d626e', '#686d78', '#62666f'], VITRE = '#2f3c4f', LAMPE = '#ffe1a0';
const ENR = '#4f5158', LIGNE = '#ece6d4', GRAV = '#cfc1a0', GRAV2 = '#c9b993', PAVE = '#cdb998', TROTT = '#b4b0a7', BORD = '#d9cdb2', TERRE = '#7a5c3f';
const BOIS = '#6b4a30', BOIS2 = '#5b3a2a', BOIS3 = '#8d7c66', BOIS_CLAIR = '#a97b4f', FER = '#25262a', ANTH = '#3b3f46', PVC = '#f4f2ec', NOIR = '#2d2d33';
const HAIE = '#4a6340', HAIE2 = '#566f3f', LAURIER = '#4c6a3c', BUIS = '#4d6a34', VERT_CROIX = '#2f6b4a';
// (les couleurs, partagées avec midi.js)
export const MURS = { TUF, PIERRE, APPUI, MOELLONS, ENDUITS, NEUFS, ARD, VITRE, LAMPE, ENR, LIGNE, GRAV, GRAV2, PAVE, TROTT, BORD, TERRE, BOIS, BOIS2, BOIS3, BOIS_CLAIR, FER, ANTH, PVC, HAIE, HAIE2, LAURIER, BUIS };
export const NOMS = { carriers: 'Le Faubourg des Carriers', croix: 'La Croix-Verte', rueC: 'Rue des Carriers', rueV: 'Rue de la Croix-Verte', impasse: 'Impasse du Lavoir', place: 'Place du Tilleul', lavoir: 'Le lavoir de la Croix-Verte' };
// le plan des rues (lu aussi par le banc et par habitants.js : lieux.faubourgs.plan)
const RUE = { x: -165, demi: 2.3, zB: 13.0, xB: -161.8, demiB: 2.05, z1: 126, trott: -167.3, facade: -168.8 };       // la rue des Carriers (zB, xB : sa bouche)
const GV = { z: 134, demi: 2.6, x0: -157, x1: -89, nord: 129.9, sud: 138.1 };                                         // la rue de la Croix-Verte (nord, sud : le nu des clôtures)
const IMP = { x: -111, demi: 2.5, z1: 163, raquette: { x: -111, z: 168, r: 6.4 }, ouest: -115.0, est: -107.0 };       // l'impasse des Vendangeurs
const PLACE = { x0: -122.6, x1: -99.6, z0: 112.6, z1: 129.9 };

/* ---------------------------------------------------------------- les panneaux (l'atlas des enseignes, monde.js) */
const LIEU_DIT = nom => (c, W, H) => {
  c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, W, H); c.strokeStyle = '#1d1d1d'; c.lineWidth = H * 0.07; c.strokeRect(H * 0.07, H * 0.07, W - H * 0.14, H - H * 0.14);
  c.fillStyle = '#1d1d1d'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${H * (nom.length > 18 ? 0.27 : 0.36)}px Arial, sans-serif`; c.fillText(nom, W / 2, H * 0.53);
};
export const PLAQUE = (l1, l2) => (c, W, H) => {
  c.fillStyle = '#1f4e8c'; c.fillRect(0, 0, W, H); c.strokeStyle = '#f4f1ea'; c.lineWidth = 5; c.strokeRect(7, 7, W - 14, H - 14);
  c.fillStyle = '#f4f1ea'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = 'bold 19px Arial, sans-serif'; c.fillText(l1, W / 2, H * 0.33); c.font = 'bold 25px Arial, sans-serif'; c.fillText(l2, W / 2, H * 0.66);
};
const IMPASSE = (c, W, H) => {
  c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, W, H); c.fillStyle = '#1f4e8c'; c.fillRect(8, 8, W - 16, H - 16);
  c.fillStyle = '#f4f1ea'; c.fillRect(W * 0.41, H * 0.36, W * 0.18, H * 0.52);
  c.fillRect(W * 0.2, H * 0.16, W * 0.6, H * 0.22); c.fillStyle = '#c8202a'; c.fillRect(W * 0.23, H * 0.19, W * 0.54, H * 0.16);
};
const AFFICHES = (c, W, H) => {
  c.fillStyle = '#e9e4d6'; c.fillRect(0, 0, W, H);
  const P = [['#f4f1ea', 0.04, 0.08, 0.28, 0.56], ['#f3e7c9', 0.36, 0.06, 0.3, 0.42], ['#dfe8d2', 0.7, 0.1, 0.26, 0.5], ['#f4f1ea', 0.36, 0.54, 0.3, 0.38], ['#f1d9d2', 0.05, 0.7, 0.26, 0.24]];
  for (const [f, x, y, w, h] of P) { c.fillStyle = f; c.fillRect(W * x, H * y, W * w, H * h); c.fillStyle = '#3b3f46'; c.fillRect(W * (x + 0.03), H * (y + 0.04), W * (w - 0.06), H * 0.05); c.fillStyle = '#8d9196'; for (let k = 0; k < 4; k++) if (y + 0.14 + k * 0.07 < y + h - 0.04) c.fillRect(W * (x + 0.03), H * (y + 0.14 + k * 0.07), W * (w - 0.06 - 0.04 * (k % 2)), H * 0.02); }
};

/* ---------------------------------------------------------------- les outils d'un quartier d'habitations
   (27/12/2026 : partagés avec midi.js.) Les sols, les clôtures, les maisons, les terrains, ce qu'on renverse (rang : leur
   rang au registre du mobilier), les maillages d'un quartier ; o : { rang, graine (son tirage au sort), sols (relief.js : la
   nature de ses sols), lieux (maisons, garees, flaques, fenetres, reperes, mobilier), vie (les fiches de vie des terrains,
   par id) }. ouvrir(zone, i) : la zone { nom, G, D, S, LO, F, poteaux } où l'on dessine, son numéro ; mailler(zones). */
export function outilsQuartier(K, { rang, graine, sols, lieux, vie }) {
  const { scene, contact, atlas, plan, col, plusTard, porteurs, porteur, planter, ORDRE, sansHerbe: SANS_HERBE } = K;
  const rr = hasard(graine), boites = [], { garees, flaques, reperes } = lieux;
  const ANG_F = { S: 0, N: Math.PI, E: Math.PI / 2, O: -Math.PI / 2 };
  const zone = nom => ({ nom, G: [], D: [], S: [], LO: [], F: [], poteaux: [] });
  let H = null, IQ = 0;
  const ouvrir = (h, i) => { H = h; IQ = i; return h; };
  const neuf = it => { it.rang = rang; lieux.mobilier.push(it); return it; }; // (au bout du registre : mobilier.js, Mobilier)
  const repere = (id, nom, genre, x, z) => reperes.push({ id, nom, genre, x, z });
  // une boîte de collision [x0, z0, x1, z1, haut (elle compte pour la caméra), h (on l'enjambe : saut.js)] ; it : un meuble
  // qu'on renverse (sa boîte lui revient quand elle est posée)
  const boite = (x0, z0, x1, z1, haut = false, h = 0, it = null) => { const q = [Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1), haut, h]; if (it) it.differee(q); boites.push(q); return q; };
  const sansHerbe = (x0, z0, x1, z1, m = 0.3) => SANS_HERBE.push([Math.min(x0, x1) - m, Math.min(z0, z1) - m, Math.max(x0, x1) + m, Math.max(z0, z1) + m]);
  const feuillage = (g, c) => teinter(g, c, T.feuillage);
  const bois = (g, c) => teinter(g, c, T.bois);
  // un sol à plat (son dessus à dy : relief.js, dalle ; les pieds et les roues s'y posent) ; nature : pour natureSol
  const sole = (x0, z0, x1, z1, c, dy = 0.04, ty, nature) => {
    const g = B(x1 - x0, 0.06, z1 - z0, c, (x0 + x1) / 2, dy - 0.03, (z0 + z1) / 2); H.S.push(ty === undefined ? g : teinter(g, c, ty));
    dalle([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], dy); sansHerbe(x0, z0, x1, z1, 0.15); if (nature) sols.push([x0, z0, x1, z1, nature]);
  };
  const bordure = (x0, z0, x1, z1) => { H.S.push(B(Math.abs(x1 - x0) + 0.14, 0.15, Math.abs(z1 - z0) + 0.14, BORD, (x0 + x1) / 2, 0.055, (z0 + z1) / 2)); };
  // une chaussée le long d'une ligne de points [x, z, demi-largeur] : ses dalles, sa nature
  const ruban = (P, c, ty, dy, nature) => {
    const at = new Atelier(), G = [], D = [];
    for (let i = 0; i < P.length; i++) {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l;
      // (l'onglet : la largeur gardée dans le coude)
      let k = 1; if (i > 0 && i < P.length - 1) { const u = [P[i][0] - a[0], P[i][1] - a[1]], v = [b[0] - P[i][0], b[1] - P[i][1]], co = (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v)); k = 1 / Math.sqrt((1 + Math.min(1, co)) / 2); }
      G.push([P[i][0] + nx * P[i][2] * k, P[i][1] + nz * P[i][2] * k]); D.push([P[i][0] - nx * P[i][2] * k, P[i][1] - nz * P[i][2] * k]);
    }
    for (let i = 0; i < P.length - 1; i++) {
      const Q = [G[i], G[i + 1], D[i + 1], D[i]];
      at.quad(...Q.map(([x, z]) => [x, dy, z]), c, ty, [0, 1, 0]); dalle(Q, dy);
      const xs = Q.map(q => q[0]), zs = Q.map(q => q[1]), R = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
      sansHerbe(...R, 0.2); if (nature) sols.push([...R, nature]);
    }
    H.S.push(...at.geos());
  };
  // une couronne de Noël sur une porte (du houx, un nœud rouge) : dans les détails
  const couronne = (x, y, z, rot) => { const g = []; for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; g.push(feuillage(S(0.07, k % 2 ? '#2f5d3a' : '#3d6b3a', Math.cos(a) * 0.19, Math.sin(a) * 0.19, 0, 1, 1, 0.7), '#2f5d3a')); } g.push(B(0.16, 0.09, 0.05, '#b8202a', 0, -0.2, 0.03), S(0.03, '#b8202a', 0.12, 0.12, 0.05), S(0.03, '#b8202a', -0.15, -0.02, 0.05)); for (const q of g) { if (rot) tournerY(q, rot); deplacer(q, x, y, z); H.D.push(q); } };
  // un logis posé dans le monde : (x, z) son centre, rot (0 : la façade vers +z, le sud), y son rez-de-chaussée ; sa boîte
  // (elle compte pour la caméra), son ombre de contact, la mini-carte, ses fenêtres éteintes (habitants.js)
  const poserLogis = (o, x, z, rot, y, id) => {
    o = blanchir(o, x, z, id); // (les maisons blanches : blancs.js)
    const m = logis(o, rr), t = Math.abs(Math.sin(rot)) > 0.5, ex = (t ? o.d : o.w) / 2, ez = (t ? o.w : o.d) / 2;
    for (const [src, dst] of [[m.G, H.G], [m.D, H.D], [m.LO, H.LO]]) for (const g of src) { if (rot) tournerY(g, rot); deplacer(g, x, y, z); dst.push(g); }
    boite(x - ex, z - ez, x + ex, z + ez, true);
    if (o.jupe !== false) contact.jupe(x - ex, z - ez, x + ex, z + ez, 0.9, 0.42, y + 0.06); // (loire.js pose les siennes : le bas des murs n'y est pas à y)
    plan.push({ t: 'b', x0: x - ex, z0: z - ez, x1: x + ex, z1: z + ez });
    sansHerbe(x - ex, z - ez, x + ex, z + ez, 0.4);
    const q = { id, x, z, y, rot, w: o.w, d: o.d, h: o.h, x0: x - ex, z0: z - ez, x1: x + ex, z1: z + ez, faite: y + m.faite, quartier: IQ, feu: !!(o.chem && o.chem.length) };
    if (id) lieux.maisons.push(q);
    const co = Math.cos(rot), si = Math.sin(rot);
    for (const [f, u, yy, e, l, hf] of m.F) {
      const a = ANG_F[f], lx = u * Math.cos(a) + e * Math.sin(a) + (f === 'E' ? o.w / 2 : f === 'O' ? -o.w / 2 : 0), lz = e * Math.cos(a) - u * Math.sin(a) + (f === 'S' ? o.d / 2 : f === 'N' ? -o.d / 2 : 0);
      lieux.fenetres.push([x + lx * co + lz * si, y + yy, z + lz * co - lx * si, a + rot, l, hf, IQ, lieux.maisons.length]);
    }
    // (la porte de la façade : son seuil dans le monde ; une couronne de Noël sur certaines)
    const p = (o.ouv || []).find(v => v.t === 'p' && v.f === 'S');
    if (p) { q.porte = [x + p.u * co + (o.d / 2) * si, z + (o.d / 2) * co - p.u * si]; if (o.couronne) couronne(x + p.u * co + (o.d / 2 + 0.17) * si, y + 1.72, z + (o.d / 2 + 0.17) * co - p.u * si, rot); }
    return q;
  };
  // la boîte aux lettres sur son poteau, sa porte vers rot ; la poubelle à roulettes (jaune : le bac de tri) ; renversables
  const boiteAuxLettres = (bx, bz, rot, cb, y) => {
    const vx = Math.sin(rot), vz = Math.cos(rot), it = neuf(renversable('boite', bx, bz));
    H.G.push(...it.geos(B(0.08, 1.05, 0.08, '#4a3324', bx, y + 0.52, bz), B(0.42, 0.3, 0.27, cb, bx - vx * 0.015, y + 1.15, bz - vz * 0.015, rot)),
      ...it.abattant(bx + vx * 0.15, y + 1.0, bz + vz * 0.15, vz, -vx, 1.75, B(0.42, 0.3, 0.03, cb, bx + vx * 0.135, y + 1.15, bz + vz * 0.135, rot), B(0.3, 0.025, 0.015, '#d9cdb2', bx + vx * 0.155, y + 1.2, bz + vz * 0.155, rot)));
    boite(bx - 0.2, bz - 0.2, bx + 0.2, bz + 0.2, false, 0, it);
    return it;
  };
  const poubelle = (x, z, rot, jaune, y, gris = false) => {
    const vx = Math.sin(rot), vz = Math.cos(rot), P = (lx, lz) => [x + lx * vz + lz * vx, z + lz * vz - lx * vx], it = neuf(renversable('poubelle', x, z));
    const cuve = gris ? '#55595f' : '#3d5a4a', cou = jaune ? '#d6a92a' : gris ? '#3f4348' : '#2f4a3c', [hx, hz] = P(0, -0.36), [ax, az] = P(-0.28, -0.27), [bx, bz] = P(0.28, -0.27), [cx, cz] = P(0, -0.37);
    H.G.push(...it.geos(B(0.58, 0.95, 0.68, cuve, x, y + 0.48, z, rot), B(0.48, 0.04, 0.04, cou, hx, y + 0.9, hz, rot), C(0.09, 0.09, 0.05, 8, '#1d1d1d', ax, y + 0.09, az, 'x', rot), C(0.09, 0.09, 0.05, 8, '#1d1d1d', bx, y + 0.09, bz, 'x', rot)),
      ...it.abattant(cx, y + 0.95, cz, -vz, vx, 1.9, B(0.62, 0.06, 0.74, cou, x, y + 0.98, z, rot)));
    const ex = Math.abs(vx) > 0.5 ? 0.7 : 0.6, ez = Math.abs(vx) > 0.5 ? 0.6 : 0.7;
    boite(x - ex / 2, z - ez / 2, x + ex / 2, z + ez / 2, false, 0, it);
    const a0 = contact.a.length; contact.tache(x, z, ex, ez * 0.93, 0.3, y + 0.07); it.tache(a0, contact.a.length);
    return it;
  };
  const corbeille = (x, z, y = 0) => { const it = neuf(renversable('corbeille', x, z)); H.G.push(...it.geos(C(0.24, 0.22, 0.75, 10, '#2f5d3a', x, y + 0.45, z), C(0.02, 0.02, 0.1, 4, ANTH, x, y + 0.04, z), C(0.25, 0.25, 0.05, 10, '#24482f', x, y + 0.85, z))); boite(x - 0.25, z - 0.25, x + 0.25, z + 0.25, false, 0, it); };
  // un poteau de panneau (renversable) : ses faces de l'atlas (posées juste avant), ses morceaux
  const panneau = (x, z, faces, ...geos) => { const it = neuf(renversable('panneau', x, z)); for (const f of faces) it.face(f); H.G.push(...it.geos(...geos)); boite(x - 0.12, z - 0.12, x + 0.12, z + 0.12, false, 0, it); sansHerbe(x - 0.15, z - 0.15, x + 0.15, z + 0.15, 0.05); return it; };
  // le lampadaire des rues neuves (mât anthracite, tête plate, le bras vers (dx, dz)) ; le réverbère de la place (fonte
  // noire, une lanterne) ; leur flaque de lumière, la nuit
  const lampadaire = (x, z, dx, dz, y = 0) => {
    const it = neuf(renversable('lampadaire', x, z)), h = 5.6, ex = x + dx * 1.1, ez = z + dz * 1.1;
    H.G.push(...it.geos(C(0.065, 0.1, h, 8, ANTH, x, y + h / 2, z), C(0.15, 0.17, 0.5, 8, ANTH, x, y + 0.25, z), B(Math.abs(dx) * 1.1 + 0.07, 0.07, Math.abs(dz) * 1.1 + 0.07, ANTH, (x + ex) / 2, y + h - 0.05, (z + ez) / 2), B(dx ? 0.62 : 0.3, 0.13, dz ? 0.62 : 0.3, ANTH, ex, y + h - 0.08, ez), teinter(B(dx ? 0.5 : 0.22, 0.04, dz ? 0.5 : 0.22, LAMPE, ex, y + h - 0.16, ez), LAMPE, T.lampe)));
    boite(x - 0.15, z - 0.15, x + 0.15, z + 0.15, false, 0, it); flaques.push([ex + dx * 0.4, ez + dz * 0.4, 5.5, [it]]); sansHerbe(x - 0.2, z - 0.2, x + 0.2, z + 0.2, 0);
    return it;
  };
  const reverbere = (x, z, dx, dz, y = 0) => {
    const it = neuf(renversable('reverbere', x, z));
    H.G.push(...it.geos(C(0.07, 0.1, 4.6, 6, NOIR, x, y + 2.3, z), C(0.14, 0.18, 0.6, 6, NOIR, x, y + 0.3, z), B(dx ? 1.1 : 0.12, 0.08, dx ? 0.12 : 1.1, NOIR, x + dx * 0.5, y + 4.6, z + dz * 0.5), teinter(B(0.34, 0.22, 0.34, LAMPE, x + dx, y + 4.45, z + dz), LAMPE, T.lampe), B(0.44, 0.06, 0.44, NOIR, x + dx, y + 4.59, z + dz)));
    boite(x - 0.15, z - 0.15, x + 0.15, z + 0.15, false, 0, it); flaques.push([x + dx * 1.2, z + dz * 1.2, 5.0, [it]]);
    return it;
  };
  // un arbre (nu en décembre : arbres.js), son tronc qui arrête ; sur la mini-carte
  const arbre = (espece, x, z, h, r) => { planter(espece, x, 0, z, h, { R: r }); boite(x - 0.3, z - 0.3, x + 0.3, z + 0.3); plan.push({ t: 'a', x, z, r: r * 0.8 }); };
  // un fil tendu de a à b ([x, y, z]), sa flèche ; rend sa plage dans H.F
  const fil = (a, b, fl, n = 8) => { const F = H.F, i0 = F.length / 3; for (let k = 0; k < n; k++) { const t0 = k / n, t1 = (k + 1) / n, y = t => a[1] + (b[1] - a[1]) * t - fl * 4 * t * (1 - t); F.push(a[0] + (b[0] - a[0]) * t0, y(t0), a[2] + (b[2] - a[2]) * t0, a[0] + (b[0] - a[0]) * t1, y(t1), a[2] + (b[2] - a[2]) * t1); } return { m: null, i0, n: 2 * n, bas: 0 }; };
  // un banc (assise de bois sur deux pieds de pierre, son dossier du côté opposé à cap) ; sa boîte
  const banc = (x, z, cap, dossier = true) => {
    const g = [B(1.7, 0.06, 0.46, BOIS_CLAIR, 0, 0.46, 0), B(0.14, 0.43, 0.42, '#8f8a80', -0.65, 0.215, 0), B(0.14, 0.43, 0.42, '#8f8a80', 0.65, 0.215, 0)];
    if (dossier) g.push(B(1.7, 0.36, 0.05, BOIS_CLAIR, 0, 0.78, -0.22), B(0.06, 0.5, 0.06, ANTH, -0.65, 0.7, -0.24), B(0.06, 0.5, 0.06, ANTH, 0.65, 0.7, -0.24));
    for (const q of g) { if (cap) tournerY(q, cap); deplacer(q, x, 0, z); H.G.push(q); }
    const t = Math.abs(Math.sin(cap)) > 0.5; boite(x - (t ? 0.28 : 0.86), z - (t ? 0.86 : 0.28), x + (t ? 0.28 : 0.86), z + (t ? 0.86 : 0.28)); sansHerbe(x - 0.9, z - 0.9, x + 0.9, z + 0.9, 0);
  };
  const rangee = (f, w, n, y, porte = -1, t = 'f') => Array.from({ length: n }, (_, i) => ({ f, u: -w / 2 + (i + 0.5) * w / n, y, t: i === porte ? 'p' : t }));
  const COUL_BOITES = ['#2f5d50', '#8e2a3b', '#2f4a6b', '#3b3f46', '#6b4a30', '#c9c2b0', '#e9ecef'];
  const pioche = l => l[Math.floor(rr() * l.length)];

  /* -- le repère d'un terrain : son coin (ox, oz) sur la ligne de sa clôture de devant, rot (le cap de la façade : 0 vers
     le sud) ; u le long de la rue (vers la droite quand on regarde la maison depuis la rue... à sa gauche : le +x de la
     maison), v depuis la clôture vers le fond. */
  const lot = (ox, oz, rot, larg, P) => {
    const cu = Math.cos(rot), su = Math.sin(rot);
    const W = (u, v) => [ox + u * cu - v * su, oz - u * su - v * cu];
    const R4 = (u0, u1, v0, v1) => { const [xa, za] = W(u0, v0), [xb, zb] = W(u1, v1); return [Math.min(xa, xb), Math.min(za, zb), Math.max(xa, xb), Math.max(za, zb)]; };
    const bte = (u0, u1, v0, v1, haut = false, h = 0) => boite(...R4(u0, u1, v0, v1), haut, h);
    const bloc = (u0, u1, v0, v1, y0, y1, c, dest = H.G, ty) => { const [xa, za, xb, zb] = R4(u0, u1, v0, v1), g = B(xb - xa, y1 - y0, zb - za, c, (xa + xb) / 2, (y0 + y1) / 2, (za + zb) / 2); dest.push(ty === undefined ? g : teinter(g, c, ty)); return g; };
    const sol2 = (u0, u1, v0, v1, c, dy, ty, nature) => sole(...R4(u0, u1, v0, v1), c, dy, ty, nature);
    // une haie taillée ; un mur (de pierre ou d'enduit) et son chaperon : bas, on l'enjambe (saut.js) ; une grille de fer
    // sur un mur bahut ; des lames sur un muret
    const haie = (u0, u1, v0, v1, h = 1.6, c = HAIE) => { const [xa, za, xb, zb] = R4(u0, u1, v0, v1), r = 0.11; bloc(u0, u1, v0, v1, 0, h - 0.22, c, H.G, T.feuillage); H.G.push(feuillage(B(xb - xa - 2 * r, 0.22, zb - za - 2 * r, c, (xa + xb) / 2, h - 0.11, (za + zb) / 2), c)); H.LO.push(B(xb - xa, h, zb - za, c, (xa + xb) / 2, h / 2, (za + zb) / 2)); bte(u0, u1, v0, v1); plan.push({ t: 'r', x0: xa, z0: za, x1: xb, z1: zb, c: '#5f7a45' }); sansHerbe(xa, za, xb, zb, 0.1); };
    const mur = (u0, u1, v0, v1, h, c, chap = APPUI) => { const [xa, za, xb, zb] = R4(u0, u1, v0, v1); bloc(u0, u1, v0, v1, -0.1, h, c); H.G.push(B(xb - xa + 0.08, 0.08, zb - za + 0.08, chap, (xa + xb) / 2, h + 0.04, (za + zb) / 2)); if (h > 1.2) H.LO.push(B(xb - xa, h, zb - za, c, (xa + xb) / 2, h / 2, (za + zb) / 2)); bte(u0, u1, v0, v1, false, h <= 1.0 ? h + 0.08 : 0); sansHerbe(xa, za, xb, zb, 0.1); contact.jupe(xa, za, xb, zb, 0.5, 0.3); if (h > 1.2) plan.push({ t: 'b', x0: xa, z0: za, x1: xb, z1: zb }); };
    const grille = (u0, u1, v0, v1, c = FER) => { mur(u0, u1, v0, v1, 0.5, TUF); const long = Math.abs(u1 - u0) > Math.abs(v1 - v0), n = Math.max(2, Math.round((long ? Math.abs(u1 - u0) : Math.abs(v1 - v0)) / 0.14)); for (const yy of [0.66, 1.42]) bloc(long ? u0 : (u0 + u1) / 2 - 0.02, long ? u1 : (u0 + u1) / 2 + 0.02, long ? (v0 + v1) / 2 - 0.02 : v0, long ? (v0 + v1) / 2 + 0.02 : v1, yy, yy + 0.04, c); for (let k = 0; k <= n; k++) { const t = k / n, [x, z] = W(long ? u0 + (u1 - u0) * t : (u0 + u1) / 2, long ? (v0 + v1) / 2 : v0 + (v1 - v0) * t); H.D.push(B(0.022, 0.98, 0.022, c, x, 1.07, z), C(0, 0.028, 0.1, 4, c, x, 1.61, z, 'y', Math.PI / 4)); } boites[boites.length - 1][5] = 0; };
    const lames = (u0, u1, v0, v1, h, c, y0 = 0) => { const clair = c === '#dfe1e0'; bloc(u0, u1, v0, v1, y0 + 0.04, y0 + h, c, H.G, c === ANTH || clair ? T.lisse : T.bois); const n = Math.max(1, Math.round(Math.max(Math.abs(u1 - u0), Math.abs(v1 - v0)) / 1.9)); for (let k = 0; k <= n; k++) { const t = k / n, [x, z] = W(u0 + (u1 - u0) * t, (v0 + v1) / 2); H.G.push(B(0.09, y0 + h + 0.08, 0.09, clair ? '#c9ccd1' : ANTH, x, (y0 + h + 0.08) / 2, z)); } };
    return { rot, W, R4, bte, bloc, sol2, haie, mur, grille, lames, larg, P, vie: {} };
  };
  // la clôture d'un tronçon (u0..u1, v0..v1) selon son style : { g: 'mur' | 'grille' | 'haie' | 'lames', h, c }
  const cloture = (Lt, st, u0, u1, v0, v1) => {
    if (Math.abs(u1 - u0) < 0.15 || Math.abs(v1 - v0) < 0.15) return;
    if (st.g === 'haie') Lt.haie(u0, u1, v0, v1, st.h || 1.5, st.c || HAIE);
    else if (st.g === 'grille') Lt.grille(u0, u1, v0, v1, st.cg || FER);
    else if (st.g === 'lames') { Lt.mur(u0, u1, v0, v1, 0.6, st.c, '#cfc3a8'); Lt.lames(u0, u1, (v0 + v1) / 2 - 0.03, (v0 + v1) / 2 + 0.03, 0.85, st.cl || ANTH, 0.6); boites[boites.length - 1][5] = 0; }
    else Lt.mur(u0, u1, v0, v1, st.h, st.c, st.chap);
  };
  /* -- un terrain et sa maison. o : pos [ox, oz], rot, larg, P ; F (le recul de la façade) ; maison (logis), uc (le
     milieu de sa façade) ; id ; clot (le style du devant), cour : [u0, u1, v1] (la cour ou la place ouverte sur la rue,
     jusqu'à v1 ; g : son sol) ; cotes : { g, d, f } (les styles des côtés gauche (u = 0), droit, du fond ; null : celui
     du voisin) ; bal : u de la boîte aux lettres ; jaune : un bac de tri ; garee : une voiture dans la cour (sa couleur) ;
     plus(Lt, m) : ce qu'il y a de plus au jardin. Rend le terrain (sa vie : habitants.js). */
  const terrain = o => {
    const Lt = lot(o.pos[0], o.pos[1], o.rot, o.larg, o.P), { W } = Lt, st = o.clot, e = st.g === 'haie' ? 0.7 : 0.3, F = o.F, M = o.maison;
    const m = poserLogis(M, ...W(o.uc, F + M.d / 2), o.rot, 0, o.id);
    for (const a of o.annexes || []) poserLogis(a.maison, ...W(a.uc, (a.F ?? F) + a.maison.d / 2), o.rot, 0, a.id || null);
    const p = (M.ouv || []).find(v => v.t === 'p' && v.f === 'S'), up = o.uc + (p ? p.u : 0), [c0, c1, cv] = o.cour;
    // le devant : la clôture, ouverte devant la cour et au portillon ; ses piliers
    const trous = [[c0, c1], [up - 0.6, up + 0.6]].sort((a, b) => a[0] - b[0]);
    let a = 0.05; for (const [t0, t1] of trous) { if (t0 - a > 0.15) cloture(Lt, st, a, t0, 0, e); a = Math.max(a, t1); } if (o.larg - 0.05 - a > 0.15) cloture(Lt, st, a, o.larg - 0.05, 0, e);
    const cp = st.cp || (st.g === 'haie' || st.g === 'lames' ? NEUFS[0] : TUF), hp = st.g === 'grille' ? 1.75 : Math.max(1.25, (st.h || 0.8) + 0.45);
    for (const u of [up - 0.6, up + 0.6, ...(st.piliers === false ? [] : [c0, c1])]) { const [x, z] = W(u, e / 2); H.G.push(B(0.36, hp, 0.36, cp, x, hp / 2, z), B(0.46, 0.07, 0.46, APPUI, x, hp + 0.035, z)); if (st.g !== 'haie' && st.g !== 'lames') H.G.push(C(0, 0.3, 0.16, 4, APPUI, x, hp + 0.15, z, 'y', Math.PI / 4)); boite(x - 0.2, z - 0.2, x + 0.2, z + 0.2); }
    // le portillon (fermé : il arrête) : des planches, ou des barreaux de fer
    { const [x, z] = W(up, e / 2), t = Math.abs(Math.sin(o.rot)) > 0.5, hg = Math.min(hp - 0.2, 1.2), cg = st.cgp || (st.pg === 'fer' ? FER : '#5d7d8f');
      if (st.pg === 'fer') { for (const yy of [0.14, hg]) H.G.push(B(t ? 0.04 : 0.86, 0.05, t ? 0.86 : 0.04, cg, x, yy, z)); for (let k = -3; k <= 3; k++) H.D.push(B(0.022, hg - 0.1, 0.022, cg, x + (t ? 0 : k * 0.12), 0.1 + hg / 2, z + (t ? k * 0.12 : 0))); }
      else { H.G.push(bois(B(t ? 0.05 : 0.86, hg - 0.1, t ? 0.86 : 0.05, cg, x, 0.08 + (hg - 0.1) / 2, z), cg)); for (const yy of [0.3, hg - 0.2]) H.D.push(B(t ? 0.08 : 0.8, 0.08, t ? 0.8 : 0.08, '#3a2a1e', x, yy, z)); }
      Lt.bte(up - 0.45, up + 0.45, 0, Math.max(e, 0.3)); }
    // la cour (ou la place devant le garage), du trottoir jusqu'à cv ; l'allée du portillon à la porte
    Lt.sol2(c0, c1, -0.02, cv, o.g || GRAV, 0.05, o.gT ?? T.gravier, o.gT === T.enrobe ? 'asphalte' : o.gT === T.paves ? 'paves' : 'gravier');
    Lt.sol2(up - 0.5, up + 0.5, e, F - 0.05, o.allee || '#bdb19b', 0.05);
    // le jardin de devant fermé du côté de la cour ; le fond de la cour
    const cote = (c0 + c1) / 2 < o.uc ? 1 : -1, ur = cote > 0 ? Math.max(c1, o.uc - M.w / 2 - 0.3) : Math.min(c0 - 0.3, o.uc + M.w / 2), stR = st.g === 'grille' ? { g: 'mur', h: 0.9, c: TUF } : st.g === 'lames' ? { g: 'mur', h: 0.6, c: st.c, chap: '#cfc3a8' } : st;
    if (!o.ouvert) cloture(Lt, stR, ur, ur + (stR.g === 'haie' ? 0.6 : 0.3), e, F - 0.1);
    if (o.fondCour) cloture(Lt, o.fondCour, cote > 0 ? c0 - 0.25 : o.uc + M.w / 2, cote > 0 ? o.uc - M.w / 2 : c1 + 0.25, cv, cv + 0.35);
    // les côtés, le fond
    const K2 = o.cotes || {};
    if (K2.g) cloture(Lt, K2.g, 0, K2.g.g === 'haie' ? 0.6 : 0.35, K2.g0 ?? e, o.P);
    if (K2.d) cloture(Lt, K2.d, o.larg - (K2.d.g === 'haie' ? 0.6 : 0.35), o.larg, K2.d0 ?? e, o.P);
    if (K2.f) cloture(Lt, K2.f, 0, o.larg, o.P - (K2.f.g === 'haie' ? 0.7 : 0.35), o.P);
    // au bord du trottoir : la boîte aux lettres, le bac (et le bac jaune), tournés vers la rue
    const ub = o.bal ?? up + 1.1, yT = o.yT ?? 0.12, capR = o.rot;
    boiteAuxLettres(...W(ub, -0.3), capR, pioche(COUL_BOITES), yT);
    poubelle(...W(ub + 0.95, -0.42), capR, false, yT, !!o.gris); if (o.jaune) poubelle(...W(ub + 1.7, -0.42), capR, true, yT, !!o.gris);
    if (o.garee) garees.push([...W((c0 + c1) / 2, o.gareeV ?? Math.min(cv - 2.6, 3.4)), o.rot + (o.gareeNez ? Math.PI : 0), o.garee, 0.05]);
    const auto0 = o.garee ? W((c0 + c1) / 2, o.gareeV ?? Math.min(cv - 2.6, 3.4)) : null;
    Lt.vie = { id: o.id, auto0, portillon: W(up, -0.85), boite: W(ub, -0.95), bac: W(ub + 0.95, -1.1), cour: W((c0 + c1) / 2, -0.9), auto: W(cote > 0 ? c1 - 0.2 : c0 + 0.2, Math.min(cv - 2.6, 3.4)), seuil: W(up, F - 0.7) };
    vie[o.id] = Lt.vie;
    if (o.plus) o.plus(Lt, m);
    return Lt;
  };
  // ce qu'il y a de plus dans un jardin (dans le repère du terrain)
  const terrasse = (Lt, u0, u1, v0, v1, table = true) => {
    Lt.sol2(u0, u1, v0, v1, PAVE, 0.05);
    if (!table) return;
    const [x, z] = Lt.W((u0 + u1) / 2, (v0 + v1) / 2);
    H.G.push(bois(B(1.5, 0.06, 0.9, BOIS_CLAIR, x, 0.8, z), BOIS_CLAIR)); for (const [dx, dz] of [[-0.6, -0.3], [0.6, -0.3], [-0.6, 0.3], [0.6, 0.3]]) H.D.push(B(0.06, 0.74, 0.06, BOIS, x + dx, 0.42, z + dz));
    for (const [dx, dz] of [[-0.5, -0.72], [0.5, -0.72], [-0.5, 0.72], [0.5, 0.72]]) H.D.push(B(0.42, 0.05, 0.42, ANTH, x + dx, 0.47, z + dz), B(0.42, 0.45, 0.04, ANTH, x + dx, 0.72, z + dz + Math.sign(dz) * 0.19), B(0.03, 0.45, 0.4, ANTH, x + dx - 0.19, 0.225, z + dz), B(0.03, 0.45, 0.4, ANTH, x + dx + 0.19, 0.225, z + dz)); /* (01/01/2027 : comme nord.js, les chaises plus près de la table, hors du mur, et leur piètement) */
    boite(x - 0.8, z - 0.5, x + 0.8, z + 0.5);
  };
  const abri = (Lt, u, v, c = '#7d6b55') => {
    const [x, z] = Lt.W(u, v);
    H.G.push(bois(B(2.4, 2.0, 2.0, c, x, 1.0, z), c), ...toit(2.4, 2.0, 0.55, ARD[1], x, 2.0, z, false, { mur: '#7d6b55', egout: 0.18, rive: 0.12, ep: 0.08 }));
    H.D.push(B(0.8, 1.75, 0.03, '#4a3324', x, 0.9, z + 1.01)); H.LO.push(B(2.4, 2.4, 2.0, c, x, 1.2, z));
    boite(x - 1.2, z - 1.0, x + 1.2, z + 1.0); contact.jupe(x - 1.2, z - 1.0, x + 1.2, z + 1.0, 0.5, 0.3); plan.push({ t: 'b', x0: x - 1.2, z0: z - 1.0, x1: x + 1.2, z1: z + 1.0 }); sansHerbe(x - 1.2, z - 1.0, x + 1.2, z + 1.0, 0.2);
  };
  const potager = (Lt, u, v, n = 2) => {
    for (let k = 0; k < n; k++) {
      const [x, z] = Lt.W(u, v + k * 1.7);
      H.G.push(bois(B(2.6, 0.26, 1.2, BOIS_CLAIR, x, 0.13, z), BOIS_CLAIR), B(2.46, 0.03, 1.06, TERRE, x, 0.27, z));
      for (let i = 0; i < 6; i++) H.D.push(k % 2 ? feuillage(B(0.05, 0.34, 0.05, '#7f9a3e', x - 1.0 + i * 0.4, 0.44, z), '#7f9a3e') : feuillage(S(0.16, '#5d7a3a', x - 1.0 + i * 0.4, 0.38, z, 1, 0.8, 1), '#5d7a3a'));
      boite(x - 1.3, z - 0.6, x + 1.3, z + 0.6, false, 0.3); sansHerbe(x - 1.3, z - 0.6, x + 1.3, z + 0.6, 0.1);
    }
  };
  const fruitier = (Lt, u, v, h = 4.4) => { const [x, z] = Lt.W(u, v); arbre('fruitier', x, z, h, h * 0.36); };
  // du bois de chauffage rangé (le long de x), sous une planche d'ardoise
  const bucher = (x, z, l) => { H.G.push(bois(B(l, 1.0, 0.6, '#7a5a3c', x, 0.5, z), '#7a5a3c'), B(l + 0.2, 0.05, 0.8, ARD[1], x, 1.08, z)); for (let k = 0; k < Math.floor(l / 0.32); k++) for (const yy of [0.2, 0.5, 0.8]) { const u = -l / 2 + 0.18 + k * 0.32 + (yy === 0.5 ? 0.12 : 0); if (u < l / 2 - 0.12) H.D.push(C(0.075, 0.075, 0.03, 6, '#b08a5e', x + u, yy, z + 0.3, 'z'), C(0.075, 0.075, 0.03, 6, '#b08a5e', x + u, yy, z - 0.3, 'z')); } boite(x - l / 2, z - 0.3, x + l / 2, z + 0.3); sansHerbe(x - l / 2, z - 0.3, x + l / 2, z + 0.3, 0.1); };
  // le fil à linge : deux poteaux, le fil, des draps et du linge (figés : il gèle)
  const linge = (x0, z0, x1, z1) => { for (const [x, z] of [[x0, z0], [x1, z1]]) { H.G.push(B(0.07, 1.9, 0.07, '#8d9196', x, 0.95, z)); boite(x - 0.1, z - 0.1, x + 0.1, z + 0.1); } H.D.push(B(Math.abs(x1 - x0) + 0.02, 0.015, Math.abs(z1 - z0) + 0.02, '#c9ccd1', (x0 + x1) / 2, 1.85, (z0 + z1) / 2)); const lx = Math.abs(x1 - x0) > Math.abs(z1 - z0); for (const [t, w, hh, c] of [[0.22, 1.1, 0.95, '#f4f1ea'], [0.52, 0.6, 0.6, '#b9c7d6'], [0.76, 0.7, 0.75, '#e6c9c0']]) H.G.push(B(lx ? w : 0.03, hh, lx ? 0.03 : w, c, x0 + (x1 - x0) * t, 1.84 - hh / 2, z0 + (z1 - z0) * t)); };

  /* -- les maillages : par quartier, de près (le décor et son ombre, les détails, les sols, les fils) et de loin (la silhouette) */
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
  const mailler = (zones, taille = QUARTIER.taille, solsLoin = 0) => { // (taille : la silhouette au-delà ; solsLoin : les sols à part, vus de plus loin qu'elle ; lod.js)
  const groupes = [];
  for (const h of zones) {
    const proche = new THREE.Group(); proche.name = h.nom + ', de près'; proche.matrixAutoUpdate = false;
    h.LO.push(...facades(h.G, h.D)); // (les fenêtres, les volets et les portes dans la silhouette : modeles.js)
    const gros = maillage(h.G, h.nom + ' : décor'); proche.add(gros); porteurs.push(porteur(gros, gros.geometry.boundingBox));
    // (27/12/2026) Les détails par cases de 36 m, chacune à sa portée (lod.js QUARTIER.detail, 31 m au palier moyen) : en un
    // seul maillage, les 32 000 triangles de détails du boulevard du Midi (86 m sur 67) étaient dessinés dès qu'on approchait
    // d'un de ses bords, et jusque dans le dos de la caméra. Le groupe garde la portée de l'ensemble.
    const det = new THREE.Group(); det.name = h.nom + ' : détails'; det.matrixAutoUpdate = false; proche.add(det);
    { const cases = new Map(), CASE = 36;
      for (const g of h.D) { g.computeBoundingBox(); const b = g.boundingBox, k = Math.floor((b.min.x + b.max.x) / 2 / CASE) + ' ' + Math.floor((b.min.z + b.max.z) / 2 / CASE); if (!cases.has(k)) cases.set(k, []); cases.get(k).push(g); }
      det.boite = new THREE.Box3();
      for (const [k, l] of cases) { const m = maillage(l, h.nom + ' : détails, case ' + k, false); det.add(m); det.boite.union(m.geometry.boundingBox); lod.ajouter(m, { taille: QUARTIER.detail, boite: m.geometry.boundingBox }); } }
    // (27/12/2026, le lot du moteur) Les sols aussi dans le maillage de loin : la silhouette seule laissait les chaussées,
    // les trottoirs et les cours disparaître avec le groupe de près (les rues s'effaçaient vues de haut ou de loin). Une
    // copie, prise avant la fusion (qui vide ses morceaux) : quelques centaines de triangles, aucun appel de dessin de plus.
    const copieSols = h.S.map(g => { const c = g.clone(); c.userData = {}; return c; });
    const sols = maillage(h.S, h.nom + ' : sols', false); sols.renderOrder = ORDRE.sol; if (solsLoin) { scene.add(sols); lod.ajouter(sols, { taille: solsLoin, boite: sols.geometry.boundingBox }); } else proche.add(sols);
    let fils = null;
    if (h.F.length) {
      const gf = new THREE.BufferGeometry(); gf.setAttribute('position', new THREE.Float32BufferAttribute(h.F, 3));
      fils = lignesFil(gf, '#2b2622', 0.012); fils.name = h.nom + ' : fils'; fils.matrixAutoUpdate = false; proche.add(fils);
      for (const it of h.poteaux) for (const t of it.fils) if (t.m === null) t.m = fils;
    }
    const loin = maillage(h.LO.concat(copieSols), h.nom + ', de loin', false); loin.visible = false;
    scene.add(proche, loin);
    const bx = gros.geometry.boundingBox.clone();
    lod.ajouter(proche, { niveaux: [proche, loin], tailles: [QUARTIER.taille], boite: bx });
    lod.ajouter(det, { taille: QUARTIER.detail, boite: det.boite });
    groupes.push({ nom: h.nom, proche, loin, gros, det, sols, fils, boite: bx });
    for (const l of [h.G, h.D, h.S, h.LO, h.F]) l.length = 0;
  }
  // les collisions, posées une fois les herbes semées
  plusTard.push(() => { for (const q of boites) { const bo = lier(q, col.boite(q[0], q[1], q[2], q[3])); bo.haut = q[4]; if (q[5]) bo.h = q[5]; } boites.length = 0; });
  return groupes;
  };
  return { rr, zone, ouvrir, neuf, repere, mailler, boite, sansHerbe, feuillage, bois, sole, bordure, ruban, couronne, poserLogis, boiteAuxLettres, poubelle, corbeille, panneau, lampadaire, reverbere, arbre, fil, banc, rangee, COUL_BOITES, pioche, lot, cloture, terrain, terrasse, abri, potager, fruitier, bucher, linge };
}

export function* construireFaubourgs(K) {
  const { atlas, plan, planter, contact } = K;
  const garees = [], flaques = [], reperes = [];
  const lieux = { carriers: { vie: [] }, croix: { vie: {} }, maisons: [], garees, flaques, noms: NOMS, mobilier: [], fenetres: [], reperes, plan: { RUE, GV, IMP, PLACE } }, reseau = [];
  yield;
  const O = outilsQuartier(K, { rang: 6, graine: 261226, sols: SOLS_F, lieux, vie: lieux.croix.vie }); // (son propre tirage au sort : rien ne bouge ailleurs)
  const { rr, zone, ouvrir, neuf: neuf6, repere, mailler, boite, sansHerbe, feuillage, bois, sole, bordure, ruban, couronne, poserLogis, boiteAuxLettres, poubelle, corbeille, panneau, lampadaire, reverbere, arbre, fil, banc, rangee, COUL_BOITES, pioche, lot, terrain, terrasse, abri, potager, fruitier, bucher, linge } = O;
  let H = null;
  const ZONES = [zone(NOMS.carriers), zone(NOMS.croix)];

  carriers();
  yield;
  croixVerte();
  yield;
  const groupes = mailler(ZONES);
  return { lieux, reseau, groupes };

  /* ================================================================ Le Faubourg des Carriers
     La rue des Carriers : de la départementale (sa bouche, à l'est du parking du Relais de la Croisée) au virage de la
     Croix-Verte. À l'ouest, le trottoir et les six maisons mitoyennes ; à l'est, le bas-côté, les poteaux, la vigne. */
  function carriers() {
    H = ouvrir(ZONES[0], 0);
    const R = RUE;
    /* -- la chaussée : la bouche (elle recouvre la ligne de rive de la départementale, ouverte), ses pans coupés, le
       cédez-le-passage ; puis elle glisse vers l'ouest derrière le relais et file droit jusqu'au virage */
    const AXE = [[R.xB, R.zB, R.demiB], [R.xB, 24.5, R.demiB], [-162.9, 30.5, 2.15], [-164.4, 36.5, 2.25], [R.x, 42, R.demi], [R.x, R.z1, R.demi]];
    // le virage vers la rue de la Croix-Verte (un quart de cercle de 8 m)
    for (let k = 1; k <= 6; k++) { const a = k / 6 * Math.PI / 2; AXE.push([GV.x0 - 8 * Math.cos(a), R.z1 + 8 * Math.sin(a), R.demi + (GV.demi - R.demi) * k / 6]); }
    ruban(AXE, ENR, T.enrobe, 0.04, 'asphalte');
    {
      const at = new Atelier(), y = 0.04;
      for (const s of [-1, 1]) { const xs = R.xB + s * R.demiB, Q = [[xs, R.zB], [xs + s * 2.2, R.zB], [xs + s * 2.2, 13.5], [xs, 14.2]]; at.quad(...Q.map(([x, z]) => [x, y, z]), ENR, T.enrobe, [0, 1, 0]); dalle(Q, y); }
      for (let k = 0; k < 5; k++) at.quad(...[[0, 0], [0.5, 0], [0.5, 0.3], [0, 0.3]].map(([a, b]) => [R.xB - R.demiB + 0.25 + k * 0.82 + a, y + 0.006, 13.75 + b]), LIGNE, T.peinture, [0, 1, 0]);
      H.S.push(...at.geos());
    }
    plan.push({ t: 'l', pts: AXE.map(p => [p[0], p[1]]), c: '#5d6068', w: 4.6 });
    // (le réseau : deux nœuds de plus sur la départementale, lieux.plan.noeuds, que monde.js glisse dans la ligne de la route
    // du château : aucun trajet d'avant ne change de longueur ; on entre dans la rue en biais, d'un côté ou de l'autre, comme dans l'allée du domaine : la
    // conduite assistée ne prend pas un angle droit coupé court ; puis la rue, la rue de la Croix-Verte, l'impasse)
    lieux.plan.noeuds = [[-154, 10], [R.xB, 10]];
    reseau.push([[-154, 10], [-159.6, 12.8], [R.xB, 19]], [[-166, 10], [-163.4, 12.8], [R.xB, 19]], [[R.xB, 10], [R.xB, 19], [R.xB, 24.5], [-162.9, 30.5], [-164.4, 36.5], [R.x, 42], [R.x, 84], [R.x, R.z1], [-162.66, 131.66], [GV.x0, GV.z]]);
    lieux.carriers.rue = { ...R };
    repere('carriers', NOMS.carriers, 'quartier', -172, 72); repere('rue-carriers', NOMS.rueC, 'rue', R.x, 70);

    // à la bouche : la plaque de la rue et le cédez-le-passage (un poteau, renversable), tournés vers qui sort ; le
    // panneau du lieu-dit, tourné vers la départementale
    {
      const x = R.xB + R.demiB + 0.9, z = 22.6;
      atlas.poser(256, 96, PLAQUE('RUE', 'DES CARRIERS'), 0.9, 0.32, x, 2.72, z - 0.03, Math.PI); const f2 = atlas.dernier;
      panneau(x, z, [f2], B(0.06, 2.9, 0.06, '#8d9196', x, 1.45, z), B(0.92, 0.34, 0.03, '#8d9196', x, 2.72, z));
      const lx = R.xB + R.demiB + 2.0, lz = 24.3;
      atlas.poser(384, 96, LIEU_DIT(NOMS.carriers), 1.9, 0.475, lx, 1.75, lz - 0.035, Math.PI); const f3 = atlas.dernier;
      panneau(lx, lz, [f3], B(0.07, 2.0, 0.07, '#8d9196', lx, 1.0, lz), B(1.92, 0.5, 0.03, '#8d9196', lx, 1.75, lz));
    }
    /* -- le trottoir de l'ouest (pavés gris, sa bordure), de la placette au bout des maisons */
    const zT0 = 37.5, zT1 = 101.5;
    sole(R.facade, zT0, R.trott, zT1, TROTT, 0.12, undefined, 'paves'); bordure(R.trott, zT0, R.trott, zT1);

    /* -- la placette de stationnement, entre le relais et la première maison : du gravier, trois voitures le nez à l'ouest,
       un tilleul, un banc, une corbeille ; un muret bas la ferme au nord (le jardin de la première maison) */
    {
      const x0 = -178.4, x1 = R.trott, z0 = 39.2, z1 = 48.6;
      sole(x0, z0, R.facade, z1, GRAV2, 0.05, T.gravier, 'gravier'); plan.push({ t: 'r', x0, z0, x1, z1, c: '#cfc1a0' });
      for (let k = 0; k <= 3; k++) H.S.push(B(4.6, 0.012, 0.1, LIGNE, x0 + 2.6, 0.086, z0 + 0.5 + k * 2.75));
      garees.push([x0 + 2.6, z0 + 1.9, -Math.PI / 2, '#8a3a32', 0.05], [x0 + 2.6, z0 + 7.4, -Math.PI / 2, '#d8cfa6', 0.05]);
      H.G.push(B(x1 - x0 - 1.4, 0.16, 0.2, BORD, (x0 + R.facade) / 2, 0.08, z0 - 0.1));
      arbre('tilleul', -181.2, 43.6, 8.5, 2.6);
      banc(-180.3, 47.2, Math.PI / 2); corbeille(-170.2, 38.6);
      lieux.carriers.placette = { x0, z0, x1, z1, banc: [-180.3, 47.2, Math.PI / 2], auto: [x0 + 2.6, z0 + 7.4] };
    }
    /* -- les six maisons de bourg, du nord au sud, mitoyennes, à l'alignement du trottoir (la façade vers l'est) ; chacune
       son seuil de pierre, ses volets, sa porte ; derrière, un jardin clos de murs de moellons */
    const ROT = Math.PI / 2, D = 7.0, XJ = -185.3; // (XJ : le mur du fond des jardins)
    const Lr = lot(R.facade, 96.6, ROT, 47, 16.5), maisons = lieux.carriers.maisons = [];
    const GAB = [
      // (du sud, u = 0, au nord)
      { id: 'carrier-sud', w: 8.2, h: 5.7, ht: 3.3, mur: TUF, toit: ARD[0], volets: '#7d8fa0', porteC: '#2f4a6b', n: 3, porte: 1, luc: [-2.2], chem: [[3.2, 0]], couronne: true },
      { id: 'carrier-bleue', w: 6.6, h: 5.3, ht: 3.0, mur: ENDUITS[1], toit: ARD[2], volets: '#5f8a87', porteC: '#2f5d50', n: 2, porte: 0, chem: [[-2.4, 0]] },
      { id: 'carrier-basse', w: 9.2, h: 3.4, ht: 3.0, mur: MOELLONS[1], toit: ARD[1], volets: '#7a8f6a', porteC: '#5b3a2a', n: 4, porte: 2, luc: [-2.6, 2.6], chem: [[4.0, 0]], bas: true, couronne: true },
      { id: 'carrier-remise', w: 7.6, h: 5.9, ht: 3.2, mur: MOELLONS[0], toit: ARD[0], volets: '#7a2a24', porteC: '#4a3324', n: 0, chem: [[-3.0, 0]], remise: true },
      { id: 'carrier-rose', w: 6.8, h: 5.5, ht: 3.1, mur: ENDUITS[3], toit: ARD[1], volets: '#8e6f5a', porteC: '#6e1f2e', n: 2, porte: 1, chem: [[2.5, 0]], couronne: true },
      { id: 'carrier-nord', w: 8.6, h: 6.1, ht: 3.4, mur: TUF, toit: ARD[2], volets: '#3b3f46', porteC: '#25262a', n: 3, porte: 0, luc: [0], chem: [[-3.4, 0], [3.4, 0]] },
    ];
    let u0 = 0;
    for (const [k, g] of GAB.entries()) {
      const w = g.w, uc = u0 + w / 2, [x, z] = Lr.W(uc, D / 2);
      const ouv = g.remise
        ? [{ f: 'S', u: -1.7, t: 'G', l: 2.7, h: 3.0, c: '#5d4030' }, { f: 'S', u: 2.3, t: 'p' }, { f: 'S', u: -2.2, y: 4.5, t: 'f' }, { f: 'S', u: 2.2, y: 4.5, t: 'f' }, { f: 'N', u: 2.0, y: 1.75, t: 'f' }, { f: 'N', u: -2.0, y: 4.5, t: 'f' }]
        : [...rangee('S', w, g.n, 1.75, g.porte), ...(g.bas ? [] : rangee('S', w, g.n, 4.45)), ...rangee('N', w, 2, 1.75), ...(g.bas ? [] : rangee('N', w, 2, 4.45))];
      // (les pignons qui dépassent du voisin : un petit jour sous le faîte)
      if (k === 0) ouv.push({ f: 'O', u: 0, y: 4.3, t: 'f' }); if (k === GAB.length - 1) ouv.push({ f: 'E', u: 0.4, y: 1.75, t: 'f' }, { f: 'E', u: 0, y: 4.5, t: 'f' });
      const m = poserLogis({ w, d: D, h: g.h, ht: g.ht, mur: g.mur, toit: g.toit, volets: g.volets, porteC: g.porteC, luc: g.luc, chem: g.chem, couronne: g.couronne, clos: 0.2, ouv }, x, z, ROT, 0, g.id);
      maisons.push(m);
      // le seuil : une marche de pierre sur le trottoir ; le numéro en moins, une boîte aux lettres scellée près de la porte
      const pu = m.porte ? m.porte[1] : z, sx = R.facade + 0.26;
      H.G.push(B(0.5, 0.1, 1.5, '#cbbf9f', sx, 0.17, pu)); H.D.push(B(0.05, 0.26, 0.36, pioche(COUL_BOITES), R.facade + 0.04, 1.25, pu + 0.95));
      // devant : son bac, contre la façade (renversable) ; un pot de buis, un banc devant la maison basse
      poubelle(R.facade + 0.42, Lr.W(u0 + 0.75, 0)[1], Math.PI / 2, k % 2 === 1, 0.12);
      if (k % 2 === 0) { const [, pz] = Lr.W(uc + (g.porte === 0 ? 1.4 : -1.6), 0); H.D.push(C(0.2, 0.15, 0.34, 8, '#9a5a3e', R.facade + 0.3, 0.29, pz), feuillage(S(0.25, BUIS, R.facade + 0.3, 0.62, pz, 1, 0.9, 1), BUIS)); }
      // le jardin de derrière : son mur mitoyen (au sud de chacun), un détail
      Lr.mur(u0, u0 + 0.35, D, 16.5, 1.7, MOELLONS[k % 3]);
      const [jx, jz] = Lr.W(uc, 11.6);
      if (k === 0) { arbre('fruitier', jx, jz, 4.6, 1.7); }
      else if (k === 1) linge(jx - 1.6, jz - 1.4, jx - 1.6, jz + 1.6);
      else if (k === 2) potager(lot(jx + 1.6, jz + 1.2, 0, 4, 4), 0, 0, 2);
      else if (k === 3) { H.G.push(bois(B(2.2, 2.0, 1.9, '#7d6b55', jx - 2.6, 1.0, jz), '#7d6b55'), ...plaque4([[jx - 3.85, 2.3, jz - 1.1], [jx - 1.35, 2.05, jz - 1.1], [jx - 1.35, 2.05, jz + 1.1], [jx - 3.85, 2.3, jz + 1.1]], 0.07, ARD[1], T.ardoise)); boite(jx - 3.7, jz - 0.95, jx - 1.5, jz + 0.95); sansHerbe(jx - 3.7, jz - 0.95, jx - 1.5, jz + 0.95, 0.1); }
      else if (k === 4) { arbre('fruitier', jx - 1.0, jz + 0.4, 4.0, 1.5); linge(jx + 2.2, jz - 1.2, jx + 2.2, jz + 1.4); }
      else { H.G.push(feuillage(S(0.9, LAURIER, jx - 2.0, 0.8, jz, 1.2, 0.9, 1, 1), LAURIER)); boite(jx - 2.9, jz - 0.8, jx - 1.1, jz + 0.8); }
      lieux.carriers.vie.push({ id: g.id, seuil: [R.facade + 0.75, pu], bac: [R.facade + 1.2, Lr.W(u0 + 0.75, 0)[1]], z0: Lr.W(u0 + w, 0)[1], z1: Lr.W(u0, 0)[1] });
      u0 += w;
    }
    // le mur du nord (le dernier jardin), le mur du fond (tout du long), le pignon du sud dégagé (un mur bas jusqu'au fond)
    Lr.mur(u0 - 0.35, u0, D, 16.5, 1.7, MOELLONS[0]); Lr.mur(0, u0, 16.5, 16.9, 1.8, MOELLONS[1]);
    const zN = Lr.W(u0, 0)[1], zS = 96.6; // (zN : le pignon du nord, vers la départementale ; zS : celui du sud)
    lieux.carriers.rang = { x0: R.facade - D, x1: R.facade, z0: zN, z1: zS, fond: XJ };

    /* -- au sud de la rangée : le wagonnet des carriers sur un bout de voie (une benne de fer rouillé, ses quatre roues,
       des blocs de tuffeau), un jeune bouleau, le panneau du lieu-dit de la Croix-Verte */
    {
      const wx = -171.4, wz = 104.2;
      for (const dx of [-0.36, 0.36]) H.G.push(B(0.07, 0.1, 3.6, '#5a4a3e', wx + dx, 0.05, wz));
      for (let k = 0; k < 6; k++) H.D.push(bois(B(1.3, 0.07, 0.2, BOIS2, wx, 0.035, wz - 1.5 + k * 0.6), BOIS2));
      H.G.push(B(1.1, 0.12, 1.7, '#3a3a3e', wx, 0.42, wz), B(1.3, 0.62, 1.9, '#7a4a32', wx, 0.8, wz));
      for (const dx of [-0.36, 0.36]) for (const dz of [-0.55, 0.55]) H.G.push(C(0.2, 0.2, 0.08, 10, '#2a2420', wx + dx, 0.3, wz + dz, 'x'));
      for (const [dx, dy, dz, r] of [[-0.25, 1.24, -0.45, 0.2], [0.28, 1.22, 0.1, -0.3], [-0.2, 1.2, 0.55, 0.5], [0.1, 1.5, -0.2, 0.1]]) H.G.push(B(0.52, 0.34, 0.44, TUF, wx + dx, dy, wz + dz, r));
      boite(wx - 0.7, wz - 1.85, wx + 0.7, wz + 1.85); contact.jupe(wx - 0.65, wz - 0.95, wx + 0.65, wz + 0.95, 0.6, 0.4); sansHerbe(wx - 0.8, wz - 1.9, wx + 0.8, wz + 1.9, 0.1);
      arbre('bouleau', -175.2, 101.6, 7.5, 1.8);
      lieux.carriers.wagonnet = { x: wx, z: wz }; repere('wagonnet', 'Le wagonnet des carriers', 'lieu', wx, wz);
    }
    /* -- le bas-côté de l'est : la ligne électrique sur quatre poteaux de bois (une lanterne chacun au-dessus de la rue),
       le branchement de chaque maison par-dessus la rue (un poteau renversé emporte ses travées : it.fils) */
    {
      const xp = R.x + R.demi + 1.05, PO = [44, 62, 80, 98, 116].map(z => {
        const it = neuf6(renversable('poteau', xp, z));
        H.G.push(...it.geos(C(0.1, 0.14, 8.6, 6, '#6e5a44', xp, 4.3, z), B(1.5, 0.1, 0.1, '#5e4a36', xp, 8.0, z)));
        for (const dx of [-0.6, 0, 0.6]) H.D.push(...it.geos(C(0.035, 0.05, 0.16, 6, '#e8e4dc', xp + dx, 8.13, z)));
        H.G.push(...it.geos(B(1.5, 0.06, 0.06, ANTH, xp - 0.75, 6.36, z), B(0.42, 0.08, 0.42, NOIR, xp - 1.5, 6.34, z), teinter(B(0.32, 0.2, 0.32, LAMPE, xp - 1.5, 6.2, z), LAMPE, T.lampe)));
        boite(xp - 0.15, z - 0.15, xp + 0.15, z + 0.15, false, 0, it); flaques.push([xp - 1.7, z, 5.5, [it]]); sansHerbe(xp - 0.2, z - 0.2, xp + 0.2, z + 0.2, 0);
        return { it, x: xp, z };
      });
      for (let i = 1; i < PO.length; i++) { const A = PO[i - 1], Bq = PO[i], i0 = H.F.length / 3; for (const dx of [-0.6, 0, 0.6]) fil([A.x + dx, 8.2, A.z], [Bq.x + dx, 8.2, Bq.z], 0.5, 10); const t = { m: null, i0, n: 60, bas: 0 }; A.it.fils.push(t); Bq.it.fils.push(t); }
      for (const m of maisons) {
        const P = PO.reduce((b, p) => (Math.abs(p.z - m.z) < Math.abs(b.z - m.z) ? p : b)), za = m.z + Math.sign(P.z - m.z || 1) * Math.min(m.w / 2 - 0.5, 2.0), ya = m.h - 0.5;
        H.D.push(B(0.3, 0.05, 0.05, ANTH, m.x1 + 0.09, ya, za), C(0.03, 0.04, 0.1, 6, '#e8e4dc', m.x1 + 0.18, ya + 0.06, za));
        P.it.fils.push(fil([P.x - 0.1, 7.5, P.z], [m.x1 + 0.18, ya + 0.08, za], 0.25, 8));
      }
      H.poteaux = PO.map(p => p.it); lieux.carriers.poteaux = PO.map(p => ({ x: p.x, z: p.z }));
    }
    // à l'ouest, au bord de la rue, entre la rangée et le virage : trois tilleuls d'alignement
    for (const z of [109.5, 118.5]) arbre('tilleul', -169.6, z, 7.8, 2.3);
  }

  /* ================================================================ La Croix-Verte
     Sur le plat (y = 0). La rue de la Croix-Verte, d'ouest en est (GV) ; l'impasse des Vendangeurs, vers le sud (IMP) ;
     la place du Tilleul, au nord de la rue. Les terrains : terrain(). */
  function croixVerte() {
    H = ouvrir(ZONES[1], 1);
    const G = GV, I = IMP, RQ = I.raquette, P = PLACE;
    repere('croix-verte', NOMS.croix, 'quartier', -122, 142); repere('rue-croix-verte', NOMS.rueV, 'rue', -138, G.z); repere('impasse-vendangeurs', NOMS.impasse, 'rue', I.x, 152);
    repere('place-tilleul', NOMS.place, 'lieu', -111.5, 121.5); repere('lavoir', NOMS.lavoir, 'lieu', -149, 166); repere('boules', 'Le terrain de boules', 'lieu', -114, 115.6);
    /* -- la rue de la Croix-Verte : la chaussée (au bout, S1 : le boulevard du Midi la prolonge, midi.js), les
       trottoirs et leurs bordures (ouverts devant l'impasse et devant les places de la place) */
    sole(G.x0, G.z - G.demi, G.x1, G.z + G.demi, ENR, 0.04, T.enrobe, 'asphalte');
    plan.push({ t: 'l', pts: [[G.x0, G.z], [G.x1, G.z]], c: '#5d6068', w: 5.2 });
    reseau.push([[G.x0, G.z], [-134, G.z], [I.x, G.z], [G.x1, G.z]]);
    const zTn = G.z - G.demi, zTs = G.z + G.demi;
    for (const [x0, x1] of [[G.x0 + 1.0, -108.2], [P.x1, G.x1]]) { sole(x0, G.nord, x1, zTn, TROTT, 0.12, undefined, 'paves'); bordure(x0, zTn, x1, zTn); }
    for (const [x0, x1] of [[G.x0 + 1.0, I.x - I.demi - 1.2], [I.x + I.demi + 1.2, G.x1]]) { sole(x0, zTs, x1, G.sud, TROTT, 0.12, undefined, 'paves'); bordure(x0, zTs, x1, zTs); }
    /* -- l'impasse des Vendangeurs : la chaussée, sa raquette (un octogone), ses trottoirs */
    sole(I.x - I.demi, zTs, I.x + I.demi, RQ.z - 2, ENR, 0.04, T.enrobe, 'asphalte');
    {
      const at = new Atelier(), y = 0.04, ra = 1.2;
      // les pans coupés de la bouche, le cédez-le-passage
      for (const s of [-1, 1]) { const xs = I.x + s * I.demi, Q = [[xs, zTs], [xs + s * ra, zTs], [xs + s * ra, zTs + 0.01], [xs, zTs + ra]]; at.tri(...[Q[0], Q[1], Q[3]].map(([x, z]) => [x, y, z]), ENR, T.enrobe, [0, 1, 0]); dalle([Q[0], Q[1], Q[3], Q[3]], y); }
      for (let k = 0; k < 6; k++) at.quad(...[[0, 0], [0.5, 0], [0.5, 0.3], [0, 0.3]].map(([a, b]) => [I.x - I.demi + 0.25 + k * 0.82 + a, y + 0.006, zTs + 0.45 + b]), LIGNE, T.peinture, [0, 1, 0]);
      const P8 = Array.from({ length: 8 }, (_, k) => { const a = (k + 0.5) / 8 * Math.PI * 2; return [RQ.x + Math.cos(a) * RQ.r, y, RQ.z + Math.sin(a) * RQ.r]; });
      at.poly(P8, ENR, T.enrobe, [0, 1, 0]);
      const c8 = RQ.r * Math.cos(Math.PI / 8), s8 = RQ.r * Math.sin(Math.PI / 8);
      dalle([[RQ.x - c8, RQ.z - s8], [RQ.x + c8, RQ.z - s8], [RQ.x + c8, RQ.z + s8], [RQ.x - c8, RQ.z + s8]], y);
      for (const dz of [1, -1]) dalle([[RQ.x - c8, RQ.z + dz * s8], [RQ.x + c8, RQ.z + dz * s8], [RQ.x + s8, RQ.z + dz * c8], [RQ.x - s8, RQ.z + dz * c8]], y);
      sansHerbe(RQ.x - RQ.r, RQ.z - RQ.r, RQ.x + RQ.r, RQ.z + RQ.r, 0.3); SOLS_F.push([RQ.x - c8, RQ.z - c8, RQ.x + c8, RQ.z + c8, 'asphalte']);
      H.S.push(...at.geos());
      // la bordure de la raquette (ouverte à la rue, au nord, et aux trois entrées des terrains : l'ouest, l'est, le sud)
      for (let k = 0; k < 8; k++) { if (k === 5 || k === 3 || k === 7 || k === 1 || k === 0) continue; const A = P8[k], Bq = P8[(k + 1) % 8], l = Math.hypot(Bq[0] - A[0], Bq[2] - A[2]); H.S.push(B(l, 0.15, 0.16, BORD, (A[0] + Bq[0]) / 2, 0.055, (A[2] + Bq[2]) / 2, -Math.atan2(Bq[2] - A[2], Bq[0] - A[0]))); }
    }
    plan.push({ t: 'l', pts: [[I.x, zTs], [I.x, RQ.z]], c: '#5d6068', w: 5 }, { t: 'o', x: RQ.x, z: RQ.z, r: RQ.r / 2, c: '#5d6068', w: RQ.r });
    reseau.push([[I.x, G.z], [I.x, 150], [I.x, RQ.z - 0.5]]);
    for (const s of [-1, 1]) { const xa = I.x + s * I.demi, xb = s < 0 ? I.ouest : I.est; sole(Math.min(xa, xb), G.sud, Math.max(xa, xb), 157.2, TROTT, 0.12, undefined, 'paves'); bordure(xa, zTs + 1.3, xa, 157.2); sole(s < 0 ? RQ.x - RQ.r - 1.2 : xa, 157.2, s < 0 ? xa : RQ.x + RQ.r + 1.2, 162.4, TROTT, 0.12, undefined, 'paves'); }
    lieux.croix.rue = { ...G }; lieux.croix.impasse = { x: I.x, demi: I.demi, raquette: { ...RQ } };

    /* -- la Croix-Verte : le calvaire dans le virage (un emmarchement de tuffeau, un fût, la croix de fer peinte en vert),
       un banc, deux ifs taillés ; le panneau du lieu-dit, tourné vers qui arrive */
    {
      const cx = -160.6, cz = 121.4;
      H.G.push(B(2.2, 0.22, 2.2, PIERRE, cx, 0.11, cz), B(1.6, 0.22, 1.6, PIERRE, cx, 0.33, cz), B(1.0, 0.5, 1.0, TUF, cx, 0.69, cz), B(1.14, 0.1, 1.14, APPUI, cx, 0.99, cz), B(0.4, 1.5, 0.4, TUF, cx, 1.79, cz), B(0.54, 0.1, 0.54, APPUI, cx, 2.59, cz),
        B(0.09, 1.7, 0.09, VERT_CROIX, cx, 3.49, cz), B(0.09, 0.09, 0.95, VERT_CROIX, cx, 3.85, cz));
      for (const [dy, dz] of [[4.34, 0], [3.85, 0.5], [3.85, -0.5]]) H.D.push(S(0.075, VERT_CROIX, cx, dy, cz + dz));
      H.LO.push(B(1.0, 2.6, 1.0, TUF, cx, 1.3, cz));
      boite(cx - 0.55, cz - 0.55, cx + 0.55, cz + 0.55, true); contact.jupe(cx - 1.1, cz - 1.1, cx + 1.1, cz + 1.1, 0.6, 0.38); sansHerbe(cx - 1.1, cz - 1.1, cx + 1.1, cz + 1.1, 0.1);
      for (const dz of [-2.3, 2.3]) { H.G.push(feuillage(C(0.12, 0.62, 1.9, 8, '#35523a', cx, 0.95, cz + dz), '#35523a')); boite(cx - 0.5, cz + dz - 0.5, cx + 0.5, cz + dz + 0.5); }
      plan.push({ t: 'b', x0: cx - 0.6, z0: cz - 0.6, x1: cx + 0.6, z1: cz + 0.6 });
      lieux.croix.calvaire = { x: cx, z: cz }; repere('calvaire', 'Le calvaire de la Croix-Verte', 'lieu', cx, cz);
      const lx = -168.6, lz = 113.2;
      atlas.poser(256, 64, LIEU_DIT(NOMS.croix), 1.5, 0.375, lx, 1.85, lz - 0.035, Math.PI); const f = atlas.dernier;
      panneau(lx, lz, [f], B(0.06, 2.05, 0.06, '#8d9196', lx, 1.02, lz), B(1.52, 0.4, 0.03, '#8d9196', lx, 1.85, lz));
    }

    /* -- la place du Tilleul : du stabilisé clair entre deux bandes de pavés ; le grand tilleul et son banc rond, le puits,
       le terrain de boules, le panneau d'affichage, trois places de stationnement sur la rue, deux réverbères */
    {
      sole(P.x0, P.z0, P.x1, P.z1, GRAV, 0.05, T.gravier, 'gravier'); plan.push({ t: 'r', x0: P.x0, z0: P.z0, x1: P.x1, z1: P.z1, c: '#cfc1a0' });
      for (const z of [P.z1 - 0.55, P.z0 + 0.25]) H.S.push(B(P.x1 - P.x0, 0.02, 0.5, PAVE, (P.x0 + P.x1) / 2, 0.075, z));
      // les trois places, ouvertes sur la rue (le trottoir s'interrompt), leurs lignes ; deux voitures, le nez au nord
      const px0 = -108.2, px1 = P.x1;
      sole(px0, 124.6, px1, zTn, ENR, 0.04, T.enrobe, 'asphalte'); plan.push({ t: 'r', x0: px0, z0: 124.6, x1: px1, z1: zTn, c: '#5d6068' });
      for (let k = 0; k <= 3; k++) H.S.push(B(0.1, 0.012, 4.6, LIGNE, px0 + 0.25 + k * 2.75, 0.046, 127.0));
      H.S.push(B(px1 - px0, 0.15, 0.16, BORD, (px0 + px1) / 2, 0.055, 124.6));
      garees.push([px0 + 1.62, 127.2, Math.PI, '#5c6f8a', 0.04], [px0 + 7.12, 127.2, Math.PI, '#e9e6de', 0.04]);
      lieux.croix.places = { x0: px0, x1: px1, z0: 124.6, z1: zTn, autos: [[px0 + 1.62, 127.2], [px0 + 7.12, 127.2]] };
      // le tilleul, son banc rond de pierre
      const tx = -113.2, tz = 121.6;
      planter('tilleul', tx, 0, tz, 12.5, { R: 4.4 }); plan.push({ t: 'a', x: tx, z: tz, r: 3.6 });
      H.G.push(C(1.55, 1.55, 0.44, 16, PIERRE, tx, 0.22, tz), C(1.68, 1.68, 0.07, 16, APPUI, tx, 0.475, tz), C(1.05, 1.05, 0.2, 12, TERRE, tx, 0.5, tz));
      boite(tx - 1.2, tz - 1.2, tx + 1.2, tz + 1.2); contact.tache(tx, tz, 2.3, 2.3, 0.35, 0.09);
      lieux.croix.tilleul = { x: tx, z: tz, r: 1.68 };
      // le puits : sa margelle ronde, sa ferronnerie, la poulie, le seau
      {
        const x = -119.4, z = 126.0;
        H.G.push(C(0.85, 0.9, 0.85, 12, TUF, x, 0.425, z), C(0.95, 0.95, 0.08, 12, APPUI, x, 0.86, z), C(0.68, 0.68, 0.04, 12, VITRE, x, 0.89, z));
        for (const dx of [-0.78, 0.78]) H.G.push(B(0.06, 1.5, 0.06, FER, x + dx, 1.65, z));
        H.G.push(B(1.62, 0.06, 0.06, FER, x, 2.4, z)); H.D.push(C(0.12, 0.12, 0.05, 8, FER, x, 2.25, z, 'z'), B(0.012, 0.9, 0.012, '#8a7a5a', x, 1.8, z), C(0.13, 0.1, 0.22, 8, '#8d9196', x, 1.28, z));
        boite(x - 0.95, z - 0.95, x + 0.95, z + 0.95); contact.tache(x, z, 1.3, 1.3, 0.35, 0.09);
        lieux.croix.puits = { x, z };
      }
      // le terrain de boules : du sable tassé entre quatre madriers, des boules, le cochonnet ; un banc, le râteau
      {
        const x0 = -121.6, x1 = -106.4, z0 = 113.7, z1 = 117.5;
        H.S.push(B(x1 - x0, 0.02, z1 - z0, '#d9cba6', (x0 + x1) / 2, 0.075, (z0 + z1) / 2));
        for (const [a, b, c, d] of [[x0, z0, x1, z0], [x0, z1, x1, z1], [x0, z0, x0, z1], [x1, z0, x1, z1]]) H.G.push(bois(B(Math.abs(c - a) + 0.14, 0.16, Math.abs(d - b) + 0.14, BOIS3, (a + c) / 2, 0.12, (b + d) / 2), BOIS3));
        for (const [bx, bz] of [[-109.1, 115.2], [-108.6, 115.9], [-109.6, 116.3], [-108.2, 114.9], [-110.2, 115.5]]) H.D.push(S(0.045, '#8d9196', bx, 0.13, bz));
        H.D.push(S(0.02, '#d9812a', -108.9, 0.105, 115.5));
        banc(-114, 118.5, Math.PI); banc(-104.3, 115.6, -Math.PI / 2);
        H.D.push(bois(B(0.03, 1.5, 0.03, BOIS_CLAIR, -121.9, 0.8, 118.2, 0, 0.18), BOIS_CLAIR));
        lieux.croix.boules = { x0, z0, x1, z1 };
      }
      // le panneau d'affichage de la commune (deux pieds de bois, un petit toit), face à la rue ; la corbeille
      {
        const x = -118.9, z = 129.2;
        atlas.poser(256, 192, AFFICHES, 1.3, 0.95, x, 1.5, z + 0.05, 0);
        H.G.push(bois(B(0.1, 2.2, 0.1, BOIS, x - 0.75, 1.1, z), BOIS), bois(B(0.1, 2.2, 0.1, BOIS, x + 0.75, 1.1, z), BOIS), B(1.45, 1.1, 0.06, '#3f5a4a', x, 1.5, z), ...toit(1.9, 0.5, 0.2, ARD[0], x, 2.2, z, false, { mur: BOIS, egout: 0.08, rive: 0.06, ep: 0.06 }));
        boite(x - 0.85, z - 0.12, x + 0.85, z + 0.12);
        corbeille(-116.9, 129.2);
      }
      // la plaque de la place, sur son poteau (renversable)
      { const x = -122.0, z = 129.3; atlas.poser(256, 96, PLAQUE('PLACE', 'DU TILLEUL'), 0.9, 0.32, x, 2.55, z + 0.03, 0); const f = atlas.dernier; panneau(x, z, [f], B(0.06, 2.75, 0.06, '#8d9196', x, 1.37, z), B(0.92, 0.34, 0.03, '#8d9196', x, 2.55, z)); }
      reverbere(-121.9, 120.4, 1, 0); reverbere(-100.4, 121.6, -1, 0);
      // un massif au fond (des graminées sèches, deux buis), contre le mur de la vigne
      for (let k = 0; k < 7; k++) { const gx = -104.6 + (k % 4) * 1.2 + 0.3 * rr(), gz = 113.5 + Math.floor(k / 4) * 0.9, c = k % 2 ? '#6b5a3e' : '#5d6b3a'; H.G.push(feuillage(S(0.4, c, gx, 0.3, gz, 1.1, 0.75, 1, 1), c)); }
      // le mur du fond de la place (moellons, on ne passe pas dans la vigne), son chaperon
      { const Lp = lot(P.x0, P.z0, 0, P.x1 - P.x0, 1); Lp.mur(0, P.x1 - P.x0, 0, 0.4, 1.5, MOELLONS[2]); }
      lieux.croix.place = { ...P };
    }

    /* -- les onze maisons. Au nord de la rue (la façade au sud) : N1 à N3, puis N4 au-delà de la place ; au sud (la façade
       au nord) : S1 à S4 ; sur l'impasse : V1 à l'ouest, V2 à l'est, V3 au fond. */
    const MURT = { g: 'mur', h: 0.8, c: TUF }, MURM = { g: 'mur', h: 0.95, c: MOELLONS[0] }, HAUT = c => ({ g: 'mur', h: 1.7, c }), HA = (c = HAIE, h = 1.6) => ({ g: 'haie', h, c });
    const PN = 17.3, PS = 18;
    // N1 : la maison de vigneron (tuffeau, un étage, une lucarne), sa cour de gravier à l'ouest, un mur bahut
    terrain({ id: 'vigneron', pos: [-158, G.nord], rot: 0, larg: 12, P: PN, F: 3.2, uc: 4.6 + 3.8, cour: [0.6, 3.9, 9.0], clot: { ...MURT, pg: 'fer' }, fondCour: HAUT(TUF), garee: '#6c8f4e',
      maison: { w: 7.6, d: 6.4, h: 5.7, mur: TUF, toit: ARD[0], volets: '#7d8fa0', porteC: '#2f4a6b', chem: [[2.6, 0], [-2.6, 0]], luc: [0], couronne: true, ouv: [...rangee('S', 7.6, 3, 1.75, 1), ...rangee('S', 7.6, 3, 4.55), { f: 'O', u: 0.4, y: 4.4, t: 'f' }, { f: 'N', u: -1.8, y: 1.75, t: 'f' }, { f: 'N', u: 1.8, y: 4.5, t: 'f' }, { f: 'E', u: -0.6, y: 1.75, t: 'o' }] },
      cotes: { g: HAUT(MOELLONS[1]), g0: 0, f: HAUT(MOELLONS[1]) },
      plus: (Lt, m) => { fruitier(Lt, 9.4, 13.6); bucher(m.x - 0.4, m.z0 - 0.36, 2.6); for (const s of [-1, 1]) { const [bx, bz] = Lt.W(8.4 + s * 2.4, 1.6); H.G.push(feuillage(S(0.45, BUIS, bx, 0.45, bz, 1, 0.95, 1, 1), BUIS)); boite(bx - 0.4, bz - 0.4, bx + 0.4, bz + 0.4); } } });
    // N2 : la longère basse (moellons, une lucarne, sa treille), sa cour à l'est
    terrain({ id: 'longere', pos: [-146, G.nord], rot: 0, larg: 11.5, P: PN, F: 3.0, uc: 0.7 + 3.7, cour: [8.3, 11.1, 8.6], clot: { ...MURM, pg: 'bois', cgp: '#7a8f6a' }, fondCour: HAUT(MOELLONS[1]),
      maison: { w: 7.4, d: 6.0, h: 3.3, ht: 2.8, mur: MOELLONS[1], toit: ARD[1], volets: '#7a8f6a', porteC: '#5b3a2a', chem: [[-2.6, 0.5]], luc: [1.9], ouv: [...rangee('S', 7.4, 3, 1.7, 0), { f: 'N', u: 1.8, y: 1.7, t: 'f' }, { f: 'N', u: -1.9, y: 1.7, t: 'f' }, { f: 'E', u: 0, y: 1.7, t: 'f' }] },
      cotes: { g: MURM, g0: 3, f: HAUT(MOELLONS[1]) }, jaune: true,
      plus: (Lt, m) => { H.D.push(C(0.05, 0.08, 2.5, 5, '#5e4a36', m.x + 0.4, 1.25, m.z1 + 0.08), B(6.2, 0.02, 0.02, '#3a3a3e', m.x, 2.62, m.z1 + 0.1), teinter(B(5.2, 0.07, 0.07, '#5e4a36', m.x + 0.3, 2.55, m.z1 + 0.08), '#5e4a36', T.ecorce)); potager(Lt, 4.2, 12.4, 2); const [bx, bz] = Lt.W(6.4, 2.55); H.G.push(B(1.5, 0.4, 0.42, PIERRE, bx, 0.2, bz), B(1.6, 0.06, 0.48, APPUI, bx, 0.43, bz)); boite(bx - 0.8, bz - 0.24, bx + 0.8, bz + 0.24, false, 0.48); } });
    // N3 : la maison enduite à étage (volets rouges), son appentis ; son pignon de l'est donne sur la place
    terrain({ id: 'enduite', pos: [-134.5, G.nord], rot: 0, larg: 11.5, P: PN, F: 3.4, uc: 4.2 + 3.5, cour: [0.6, 3.7, 9.4], clot: { g: 'mur', h: 0.9, c: ENDUITS[1], pg: 'bois', cgp: '#7a2a24' }, fondCour: HAUT(ENDUITS[1]),
      maison: { w: 7.0, d: 6.6, h: 5.8, mur: ENDUITS[1], toit: ARD[2], volets: '#7a2a24', porteC: '#4a3324', chem: [[2.4, 0]], ouv: [...rangee('S', 7.0, 3, 1.75, 0), ...rangee('S', 7.0, 3, 4.55), { f: 'E', u: 0.3, y: 4.5, t: 'f' }, { f: 'E', u: -1.2, y: 1.75, t: 'f' }, { f: 'N', u: 0, y: 1.75, t: 'f' }, { f: 'N', u: 1.9, y: 4.5, t: 'f' }, { f: 'O', u: 0.5, y: 1.75, t: 'o' }] },
      cotes: { g: MURM, g0: 0, d: HAUT(MOELLONS[2]), d0: 0, f: HAUT(MOELLONS[1]) },
      plus: Lt => { fruitier(Lt, 8.2, 13.4, 4.8); linge(...Lt.W(1.6, 12.4), ...Lt.W(4.8, 12.4)); } });
    // N4 : la maison de maître (tuffeau, deux lucarnes, la grille sur son mur bahut), sa remise au fond de la cour
    terrain({ id: 'maitre', pos: [-99.2, G.nord], rot: 0, larg: 15.4, P: PN, F: 4.4, uc: 0.9 + 4.8, cour: [11.2, 14.6, 8.6], clot: { g: 'grille', pg: 'fer' }, garee: '#3b3f46',
      maison: { w: 9.6, d: 7.0, h: 6.0, ht: 3.6, mur: TUF, toit: ARD[0], volets: '#e9ecef', porteC: '#6e1f2e', chem: [[3.9, 0], [-3.9, 0]], luc: [-2.4, 2.4], couronne: true, ouv: [...rangee('S', 9.6, 5, 1.8, 2), ...rangee('S', 9.6, 5, 4.7), { f: 'O', u: 0, y: 1.8, t: 'f' }, { f: 'O', u: 0, y: 4.7, t: 'f' }, { f: 'N', u: -2.6, y: 1.8, t: 'f' }, { f: 'N', u: 2.6, y: 4.7, t: 'f' }, { f: 'N', u: -2.6, y: 4.7, t: 'f' }] },
      annexes: [{ id: 'remise', uc: 12.85, F: 8.8, maison: { w: 4.4, d: 6.2, h: 3.6, ht: 2.4, mur: MOELLONS[0], toit: ARD[1], socle: false, chem: [], ouv: [{ f: 'S', u: 0, t: 'G', l: 2.8, h: 2.9 }, { f: 'O', u: 0, y: 2.4, t: 'o' }] } }],
      cotes: { g: HAUT(MOELLONS[2]), g0: 0, d: HAUT(TUF), d0: 0, f: HAUT(MOELLONS[1]) },
      plus: Lt => { for (const u of [3.2, 8.2]) { const [bx, bz] = Lt.W(u, 2.2); H.G.push(feuillage(S(0.5, BUIS, bx, 0.5, bz, 1, 1, 1, 1), BUIS)); boite(bx - 0.45, bz - 0.45, bx + 0.45, bz + 0.45); } const [ax, az] = Lt.W(4.6, 14.4); arbre('erable', ax, az, 8, 2.4); } });
    // S1 : un pavillon récent de plain-pied, le garage dans le volume ; muret enduit et lames
    terrain({ id: 'pavillon-lames', pos: [-145, G.sud], rot: Math.PI, larg: 13, P: PS, F: 5.6, uc: 1.6 + 4.7, cour: [7.7, 10.9, 5.55], clot: { g: 'lames', c: NEUFS[0], cl: ANTH, cgp: ANTH, pg: 'fer', piliers: false }, g: PAVE, gT: T.paves, gris: true, jaune: true, garee: '#8a3a32', gareeV: 2.9, bal: 3.0,
      maison: { w: 9.4, d: 7.4, h: 2.75, st: 'n', mur: NEUFS[0], toit: ARD[0], ht: 2.5, porteC: '#2f4a6b', chem: [[-2.2, -1.2]], velux: [[1, -2.6, 0.55]], ouv: [{ f: 'S', u: 3.0, t: 'g' }, { f: 'S', u: 0.5, t: 'p' }, { f: 'S', u: -2.6, t: 'f', l: 1.5 }, { f: 'N', u: -2.4, t: 'b' }, { f: 'N', u: 2.3, t: 'f' }, { f: 'O', u: 0.2, t: 'f', l: 0.9 }, { f: 'E', u: 0, t: 'f', l: 0.7, h: 0.7, y: 1.75 }] },
      cotes: { g: HA(), g0: 0.4, f: HA(LAURIER, 1.8) },
      plus: Lt => { terrasse(Lt, 2.2, 7.2, 13.1, 16.2); abri(Lt, 10.6, 15.6); } });
    // S2 : une maison ancienne enduite (un étage, volets gris-vert), son mur de moellons, sa cour à l'ouest
    terrain({ id: 'grise', pos: [-131, G.sud], rot: Math.PI, larg: 14, P: PS, F: 3.2, uc: 1.0 + 4.0, cour: [9.4, 12.8, 9.0], clot: { ...MURM, c: MOELLONS[2], pg: 'bois', cgp: '#5f8a87' }, fondCour: HAUT(MOELLONS[2]),
      maison: { w: 8.0, d: 6.2, h: 5.6, mur: ENDUITS[0], toit: ARD[1], volets: '#5f8a87', porteC: '#2f5d50', chem: [[-3.0, 0]], couronne: true, ouv: [...rangee('S', 8.0, 3, 1.75, 1), ...rangee('S', 8.0, 3, 4.5), { f: 'N', u: -2.0, y: 1.75, t: 'f' }, { f: 'N', u: 2.0, y: 1.75, t: 'f' }, { f: 'N', u: 0, y: 4.5, t: 'f' }, { f: 'O', u: 0, y: 4.5, t: 'f' }] },
      cotes: { f: HA(HAIE2, 1.8) },
      plus: Lt => { fruitier(Lt, 4.2, 13.8); fruitier(Lt, 9.6, 15.2, 3.8); } });
    // S3 : à l'angle de l'impasse, une maison de tuffeau à étage et lucarne ; un mur haut le long de l'impasse
    terrain({ id: 'angle', pos: [-115.3, G.sud], rot: Math.PI, larg: 15.7, P: PS, F: 3.0, uc: 1.3 + 4.3, cour: [10.3, 13.9, 9.0], clot: { ...MURT, h: 0.9, pg: 'fer' }, fondCour: HAUT(TUF),
      maison: { w: 8.6, d: 6.4, h: 5.9, mur: TUF, toit: ARD[2], volets: '#8e6f5a', porteC: '#5b3a2a', chem: [[3.4, 0], [-3.4, 0]], luc: [0], ouv: [...rangee('S', 8.6, 3, 1.75, 1), ...rangee('S', 8.6, 3, 4.6), { f: 'O', u: 0, y: 1.75, t: 'f' }, { f: 'O', u: 0, y: 4.6, t: 'f' }, { f: 'N', u: -2.2, y: 1.75, t: 'f' }, { f: 'N', u: 2.2, y: 4.6, t: 'f' }] },
      cotes: { g: HAUT(TUF), g0: 0, d: HA(HAIE, 1.7), d0: 0.4, f: HAUT(MOELLONS[0]) },
      plus: Lt => { const [ax, az] = Lt.W(5.2, 13.6); arbre('fruitier', ax, az, 5, 1.9); potager(Lt, 11.4, 13.2, 2); } });
    // S4 : la longère de l'est (moellons, deux lucarnes), sa cour à l'ouest, le long de l'impasse
    terrain({ id: 'longere-est', pos: [-91.2, G.sud], rot: Math.PI, larg: 15.5, P: PS, F: 3.0, uc: 0.9 + 5.2, cour: [11.7, 14.9, 8.8], clot: { ...MURM, pg: 'bois', cgp: '#5d7d8f' }, fondCour: HAUT(MOELLONS[0]), jaune: true,
      maison: { w: 10.4, d: 6.2, h: 3.4, ht: 3.0, mur: MOELLONS[2], toit: ARD[0], volets: '#5d7d8f', porteC: '#2f5d50', chem: [[-4.2, 0], [2.2, 0]], luc: [-2.6, 2.6], ouv: [...rangee('S', 10.4, 4, 1.7, 2), { f: 'O', u: 0.2, y: 1.7, t: 'f' }, { f: 'N', u: -2.6, y: 1.7, t: 'f' }, { f: 'N', u: 2.6, y: 1.7, t: 'f' }, { f: 'E', u: 0, y: 1.7, t: 'o' }] },
      cotes: { g: HAUT(MOELLONS[0]), g0: 0, d: HAUT(MOELLONS[2]), d0: 0, f: HA(HAIE, 1.8) },
      plus: (Lt, m) => { bucher(m.x + 2.0, m.z1 + 0.36, 2.4); fruitier(Lt, 4.4, 14.2, 4.6); linge(...Lt.W(8.2, 12.2), ...Lt.W(8.2, 15.6)); } });
    // V1 : sur l'impasse, à l'ouest : un pavillon à étage, son garage accolé, des panneaux solaires ; une haie de thuyas
    terrain({ id: 'pavillon-etage', pos: [RQ.x - RQ.r - 1.2, 172.2], rot: Math.PI / 2, larg: 15, P: 17, F: 6.0, uc: 4.4 + 3.7, cour: [0.7, 3.9, 5.95], clot: { g: 'haie', h: 1.4, c: HAIE, cp: '#e9ecef', cgp: '#dfe1e0', pg: 'fer', piliers: false }, g: ENR, gT: T.enrobe, gris: true, jaune: true, garee: '#e9e6de', gareeV: 2.6, allee: GRAV, bal: 10.6,
      maison: { w: 7.4, d: 7.6, h: 5.4, st: 'n', mur: NEUFS[2], toit: ARD[2], ht: 2.4, porteC: '#7a2a24', volets: null, chem: [[2.0, 1.0]], solaire: [[1, -1.2, 2.8, 0.2, 0.62]], ouv: [{ f: 'S', u: -1.9, t: 'p' }, { f: 'S', u: 1.4, t: 'f', l: 1.6 }, { f: 'S', u: -1.9, t: 'f', y: 4.2 }, { f: 'S', u: 1.9, t: 'f', y: 4.2 }, { f: 'N', u: 0, t: 'b', l: 2.8 }, { f: 'N', u: -1.9, t: 'f', y: 4.2 }, { f: 'N', u: 1.9, t: 'f', y: 4.2 }, { f: 'E', u: 0, t: 'f', l: 0.8, y: 4.2 }] },
      annexes: [{ uc: 2.3, maison: { w: 3.5, d: 6.0, h: 2.5, st: 'n', mur: NEUFS[2], toit: ARD[2], ht: 1.0, socle: false, ouv: [{ f: 'S', u: 0, t: 'g', c: '#7a2a24' }] } }],
      cotes: { g: HA(HAIE2), g0: 6.2, d: HA(), d0: 0.8, f: HA(LAURIER, 1.8) },
      plus: Lt => { terrasse(Lt, 5.2, 10.6, 13.7, 16.2); Lt.sol2(0.7, 3.9, -1.8, 0, ENR, 0.05, T.enrobe, 'asphalte'); } });
    // V2 : à l'est : un plain-pied en L (une aile bardée de bois), menuiseries grises, muret bas
    terrain({ id: 'pavillon-bois', pos: [RQ.x + RQ.r + 1.2, 157.2], rot: -Math.PI / 2, larg: 15, P: 17, F: 6.2, uc: 2.2 + 5.2, cour: [9.8, 12.9, 6.15], clot: { g: 'mur', h: 0.9, c: '#e9ecef', chap: '#cfc3a8', cgp: ANTH, pg: 'fer', piliers: false }, g: GRAV, gris: true, garee: '#6c8f4e', gareeV: 2.8, gareeNez: true, bal: 2.6,
      maison: { w: 10.4, d: 6.6, h: 2.8, st: 'n', mur: '#e9ecef', toit: ARD[1], ht: 2.5, menuis: ANTH, porteC: BOIS_CLAIR, garageC: BOIS_CLAIR, chem: [[-3.2, 0.8]], velux: [[1, -3.4, 0.5]], ouv: [{ f: 'S', u: 3.9, t: 'g', l: 2.6 }, { f: 'S', u: 0.6, t: 'p', auvent: false }, { f: 'S', u: -3.0, t: 'f', l: 1.4 }, { f: 'N', u: 2.8, t: 'b' }, { f: 'E', u: 0, t: 'f' }, { f: 'O', u: 0, t: 'f', l: 1.4 }] },
      annexes: [{ uc: 2.2 + 2.3, F: 6.2 + 6.55, maison: { w: 4.6, d: 3.6, h: 2.8, st: 'n', mur: BOIS_CLAIR, toit: ARD[1], ht: 2.1, surZ: true, menuis: ANTH, socle: false, ouv: [{ f: 'N', u: 0, t: 'b', l: 2.6, c: ANTH }] } }],
      cotes: { g: HA(HAIE2), g0: 0.8, d: HA(), d0: 6.4, f: HA(HAIE, 1.8) },
      plus: Lt => { terrasse(Lt, 8.2, 13.2, 12.9, 15.6, false); Lt.sol2(9.8, 12.9, -1.8, 0, GRAV, 0.05, T.gravier, 'gravier'); fruitier(Lt, 4.6, 3.0, 3.6); } });
    // V3 : au fond de la raquette : une petite maison aux combles aménagés (deux lucarnes, un toit raide), des lauriers
    terrain({ id: 'pavillon-fond', pos: [-102.6, RQ.z + RQ.r + 1.2], rot: Math.PI, larg: 16.8, P: 9.6, F: 1.6, uc: 5.2 + 4.3, cour: [0.8, 4.2, 7.6], clot: { g: 'mur', h: 0.7, c: NEUFS[1], chap: '#cfc3a8', cgp: '#2f5d50', pg: 'bois', piliers: false }, g: PAVE, gT: T.paves, gris: true, jaune: true, yT: 0, garee: '#5c6f8a', gareeV: 3.6, bal: 12.6,
      maison: { w: 8.6, d: 6.6, h: 3.0, st: 'n', mur: NEUFS[1], toit: ARD[0], ht: 3.4, porteC: '#2f5d50', volets: '#5f8a87', chem: [[3.0, 0.5]], luc: [-1.9, 1.9], velux: [[-1, 0.5, 0.5]], ouv: [{ f: 'S', u: 0, t: 'p' }, { f: 'S', u: 2.6, t: 'f', l: 1.3 }, { f: 'S', u: -2.6, t: 'f', l: 1.3 }, { f: 'N', u: 2.0, t: 'f' }, { f: 'N', u: -2.0, t: 'f' }, { f: 'O', u: 0, t: 'f', l: 0.9, y: 4.5, volets: null }, { f: 'E', u: 0, t: 'f', l: 0.9, y: 4.5, volets: null }] },
      cotes: { g: HA(LAURIER), g0: 0.4, d: HA(LAURIER), d0: 0.4, f: HA(HAIE2, 1.8) },
      plus: Lt => { Lt.sol2(0.8, 4.2, -3.2, 0, PAVE, 0.05, T.paves, 'paves'); } });

    /* -- les lampadaires de la rue et de l'impasse ; la plaque de l'impasse et le panneau de voie sans issue */
    lampadaire(-146.2, G.nord + 0.6, 0, 1, 0.12); lampadaire(-131, G.sud - 0.6, 0, -1, 0.12); lampadaire(-94.6, G.sud - 0.6, 0, -1, 0.12);
    lampadaire(I.est - 0.6, 150.5, -1, 0, 0.12); lampadaire(RQ.x - 2.4, RQ.z + RQ.r + 0.55, 0, -1);
    {
      const x = I.est + 0.5, z = G.sud + 0.35;
      atlas.poser(256, 96, PLAQUE('IMPASSE', 'DU LAVOIR'), 0.9, 0.32, x, 2.55, z - 0.03, Math.PI); const f1 = atlas.dernier;
      atlas.poser(96, 96, IMPASSE, 0.55, 0.55, x, 1.95, z - 0.03, Math.PI); const f2 = atlas.dernier;
      panneau(x, z, [f1, f2], B(0.06, 2.75, 0.06, '#8d9196', x, 1.37, z), B(0.92, 0.34, 0.03, '#8d9196', x, 2.55, z), B(0.57, 0.57, 0.03, '#8d9196', x, 1.95, z));
      const x2 = G.x0 - 1.6, z2 = G.nord + 0.4;
      atlas.poser(256, 96, PLAQUE('RUE', 'DE LA CROIX-VERTE'), 0.9, 0.32, x2, 2.55, z2 + 0.03, 0); const f3 = atlas.dernier;
      panneau(x2, z2, [f3], B(0.06, 2.75, 0.06, '#8d9196', x2, 1.37, z2), B(0.92, 0.34, 0.03, '#8d9196', x2, 2.55, z2));
    }

    /* -- le pré du lavoir, au sud-ouest : le chemin de gravier qui y descend de la rue, le lavoir (un toit d'ardoise sur
       quatre poteaux de chêne, le bassin de pierre, la planche à laver), la mare et ses roseaux secs, deux canards,
       quatre fruitiers, un banc, une clôture de châtaignier le long du chemin */
    {
      const cx0 = -160.3, cx1 = -158.5;
      sole(cx0, G.sud - 1.5, cx1, 161, GRAV2, 0.045, T.gravier, 'gravier');
      ruban([[(cx0 + cx1) / 2, 161, 0.9], [-157.6, 164.6, 0.9], [-153.6, 166.4, 0.9]], GRAV2, T.gravier, 0.045, 'gravier');
      plan.push({ t: 'l', pts: [[-159.4, G.sud], [-159.4, 161], [-153.6, 166.4]], c: '#c9b993', w: 1.8 });
      // le mur de l'ouest du premier terrain, le long du chemin
      { const Lw = lot(-158.0, G.sud, Math.PI, 0.4, PS); Lw.mur(0, 0.35, 0, PS, 1.6, MOELLONS[1]); }
      const lx = -149.6, lz = 165.6, w = 5.6, d = 3.6;
      sole(lx - w / 2 - 0.5, lz - d / 2 - 0.5, lx + w / 2 + 0.5, lz + d / 2 + 0.5, PAVE, 0.06, T.paves, 'paves');
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const px = lx + sx * (w / 2 - 0.15), pz = lz + sz * (d / 2 - 0.15); H.G.push(bois(B(0.2, 2.5, 0.2, BOIS, px, 1.3, pz), BOIS), B(0.36, 0.3, 0.36, PIERRE, px, 0.2, pz)); boite(px - 0.18, pz - 0.18, px + 0.18, pz + 0.18); }
      H.G.push(...toit(w, d, 1.3, ARD[0], lx, 2.5, lz, false, { mur: BOIS, egout: 0.45, rive: 0.3, ep: 0.14 }), bois(B(w - 0.3, 0.16, 0.16, BOIS, lx, 2.42, lz - d / 2 + 0.15), BOIS), bois(B(w - 0.3, 0.16, 0.16, BOIS, lx, 2.42, lz + d / 2 - 0.15), BOIS));
      H.LO.push(...toit(w, d, 1.3, ARD[0], lx, 2.5, lz, false, { mur: BOIS, egout: 0.45, rive: 0.3, ep: 0.14 }));
      // le bassin : sa margelle de pierre inclinée vers l'eau, l'eau
      H.G.push(B(4.2, 0.42, 0.34, PIERRE, lx, 0.27, lz - 0.85), B(4.2, 0.42, 0.34, PIERRE, lx, 0.27, lz + 0.85), B(0.34, 0.42, 2.04, PIERRE, lx - 2.1, 0.27, lz), B(0.34, 0.42, 2.04, PIERRE, lx + 2.1, 0.27, lz), teinter(B(3.9, 0.04, 1.4, '#4f6f73', lx, 0.36, lz), '#4f6f73', T.eau));
      H.D.push(bois(B(0.9, 0.05, 0.5, BOIS_CLAIR, lx - 0.9, 0.52, lz + 0.95, 0, 0.2), BOIS_CLAIR), C(0.2, 0.16, 0.26, 8, '#8d9196', lx + 1.3, 0.62, lz + 0.9));
      boite(lx - 2.28, lz - 1.03, lx + 2.28, lz + 1.03, false, 0.5); contact.jupe(lx - 2.28, lz - 1.03, lx + 2.28, lz + 1.03, 0.5, 0.3, 0.09);
      plan.push({ t: 'b', x0: lx - w / 2, z0: lz - d / 2, x1: lx + w / 2, z1: lz + d / 2 });
      // la mare : une eau sombre, sa berge de terre, des roseaux secs ; deux canards
      const mx = -148.6, mz = 174.6, at = new Atelier(), E = (rx, rz, y, n = 18) => Array.from({ length: n }, (_, k) => { const a = -k / n * Math.PI * 2, f = 1 + 0.09 * Math.sin(3 * a + 1); return [mx + Math.cos(a) * rx * f, y, mz + Math.sin(a) * rz * f]; });
      at.poly(E(6.3, 4.1, 0.03), '#6b5a44', T.terre, [0, 1, 0]); at.poly(E(5.5, 3.4, 0.05), '#3f5d62', T.eau, [0, 1, 0]);
      H.S.push(...at.geos()); sansHerbe(mx - 6.4, mz - 4.2, mx + 6.4, mz + 4.2, 0);
      plan.push({ t: 'o', x: mx, z: mz, r: 2.0, c: '#6f93a8', w: 4.0 });
      for (let k = 0; k < 16; k++) { const a = 2.2 + k * 0.23 + 0.1 * rr(), rx = 5.7 + 0.5 * rr(), x = mx + Math.cos(a) * rx, z = mz + Math.sin(a) * rx * 0.62, hh = 0.9 + 0.7 * rr(); H.D.push(feuillage(B(0.05, hh, 0.05, '#b39a5e', x, hh / 2, z, rr() * 3, 0.12 * (rr() - 0.5)), '#b39a5e'), feuillage(B(0.04, hh * 0.8, 0.04, '#9a8450', x + 0.14, hh * 0.4, z + 0.1, rr() * 3, 0.16 * (rr() - 0.5)), '#9a8450')); if (k % 3 === 0) H.D.push(C(0.035, 0.035, 0.2, 5, '#5b3a2a', x, hh + 0.06, z)); }
      for (const [dx, dz, r0, c] of [[-1.2, 0.4, 0.6, '#e9e6de'], [0.6, -0.5, 2.4, '#7a6248']]) { const g = [S(0.15, c, 0, 0.13, 0, 0.8, 0.7, 1.35), S(0.075, c === '#e9e6de' ? c : '#2f5d3a', 0, 0.3, 0.19), C(0.02, 0.035, 0.08, 4, '#d9812a', 0, 0.29, 0.28, 'z')]; for (const q of g) { tournerY(q, r0); deplacer(q, mx + dx, 0, mz + dz); H.D.push(q); } }
      boite(mx - 4.2, mz - 2.3, mx + 4.2, mz + 2.3);
      banc(-156.4, 171.2, Math.PI / 2 - 0.0);
      for (const [x, z, hh] of [[-141.6, 162.4, 4.8], [-139.6, 170.6, 4.2], [-141.2, 179.4, 5.0], [-155.6, 180.2, 4.4]]) arbre('fruitier', x, z, hh, hh * 0.36);
      arbre('bouleau', -157.2, 176.4, 8.5, 2.0);
      lieux.croix.lavoir = { x: lx, z: lz, w, d, mare: { x: mx, z: mz, rx: 5.5, rz: 3.4 }, banc: [-156.4, 171.2, Math.PI / 2] };
    }
    // quelques arbres aux bords du quartier (le pré, l'est), un sapin de Noël en pot sur la place
    for (const [e, x, z, hh] of [['chene', -86.5, 147, 9.5], ['erable', -84.6, 168.5, 8], ['chene', -124.6, 181.6, 9]]) arbre(e, x, z, hh, hh * 0.3);
    {
      const x = -103.0, z = 123.0;
      H.G.push(C(0.34, 0.26, 0.5, 8, '#9a5a3e', x, 0.25, z), feuillage(C(0, 0.95, 1.1, 8, '#2f5d3a', x, 1.05, z), '#2f5d3a'), feuillage(C(0, 0.72, 1.0, 8, '#35663f', x, 1.75, z), '#35663f'), feuillage(C(0, 0.46, 0.9, 8, '#3d6b3a', x, 2.4, z), '#3d6b3a'));
      for (let k = 0; k < 14; k++) { const a = k * 2.4, yy = 0.75 + k * 0.13, r0 = 0.86 * (1 - (yy - 0.5) / 2.5) + 0.05; H.D.push(S(0.055, ['#b8202a', '#d6a92a', '#e9ecef'][k % 3], x + Math.cos(a) * r0, yy, z + Math.sin(a) * r0)); }
      H.D.push(S(0.08, '#d6a92a', x, 2.9, z));
      boite(x - 0.45, z - 0.45, x + 0.45, z + 0.45); contact.tache(x, z, 0.9, 0.9, 0.3, 0.09);
    }
  }
}
