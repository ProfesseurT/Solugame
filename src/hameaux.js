// Les hameaux du nord (Teddy, 23/12/2026 : « ajoute des quartiers en haut avant la CUMA, fais en sorte que ça soit jolie
// et intégré »). Entre le quartier des Varennes et la cave coopérative, deux lieux habités, des noms inventés :
//
// - Les Caves-Blanches, un hameau de vignerons au pied du coteau, le long de la route de la coopérative, côté colline
//   (relief.js : COTEAU, une terrasse taillée dans la pente à la hauteur de la chaussée). Derrière, le front de taille :
//   une falaise de tuffeau de 7 à 8 m, dessinée ici d'après les mailles de la grille du nord, ses caves creusées dans la
//   roche (portails de pierre, vantaux de bois), une maison de vigneron en tuffeau, une longère adossée au rocher dont la
//   cheminée sort du coteau, une maison enduite, la ferme du bout (sa longère, sa grange) ; cours de gravier, murets,
//   treille, puits, vieux pressoir, barriques, potager, fruitiers ; la ligne électrique sur ses poteaux de bois et leurs
//   lanternes ; les panneaux du lieu-dit aux deux bouts.
// - Le Clos des Varennes, un lotissement de cinq pavillons récents sur le plat, au nord de la route de la Garenne, à la
//   sortie de la placette (relief.js : CLOS) : une impasse d'enrobé et sa raquette, trottoirs, bordures, la place de
//   stationnement ouverte devant chaque garage, clôtures et haies, portillons, terrasses, abris de jardin, trampoline,
//   potagers ; une poche de stationnement à l'entrée, l'armoire des boîtes aux lettres, trois lampadaires.
//
// construireHameaux(K) (monde.js, après la coopérative) : son propre tirage au sort (celui du monde ne bouge pas), ses
// maillages à lui (par hameau : le décor qui porte son ombre, les détails et les sols de près seulement, une silhouette
// de loin : lod.js), ses collisions posées une fois les herbes semées (les maisons arrêtent le joueur et la caméra, les
// clôtures qui marche : on n'entre pas chez les gens), ce qu'on renverse (mobilier.js : boîtes aux lettres, poubelles,
// poteaux, lampadaires, panneaux ; rang 5, au bout du registre), la mini-carte, la rue du Clos dans le réseau
// (elle continue par la rue des Merisiers : nord.js), les voitures garées qu'on prend (lieux.garees : main.js, après toutes les autres), les flaques de lumière
// de la nuit (lieux.flaques : monde.js).
import { blanchir } from './blancs.js';
import * as THREE from 'three';
import { facades, souche, futBombe, B, C, S, toit, teinter, fusion, deplacer, tournerY, indexer, T, MAT, lignesFil } from './modeles.js';
import { Atelier } from './engins.js';
import { COTEAU, CLOS, COURS, NORD, GRILLE_N, ROUTE_C, VERGE, dansCoteau, procheCoop, terrain, dalle } from './relief.js';
import { hasard, hache } from './outils.js';
import { lod, QUARTIER } from './lod.js';
import { renversable, lier } from './mobilier.js';

const TUF = '#ebe0c6', PIERRE = '#e3dac6', APPUI = '#d9cdb2', TAILLE = '#efe6d3', SOCLE = '#b9a98b', ROCHE = '#d8cbb0', ROCHE2 = '#cfc3a8';
const MOELLONS = ['#cdbf9f', '#c7b593', '#d3c4a3'], ENDUITS = ['#e6d4b0', '#ead9bb', '#dfcaa4', '#e9d2a8'], NEUFS = ['#efe7d6', '#ece2cc', '#f1ebdf'];
const ARD = ['#5d626e', '#686d78', '#62666f'], VITRE = '#2f3c4f', ALLUMEE = '#4a3a2a', LAMPE = '#ffe1a0';
const ENR = '#4f5158', LIGNE = '#ece6d4', GRAV = '#cfc1a0', GRAV2 = '#c9b993', PAVE = '#cdb998', TROTT = '#b4b0a7', BORD = '#d9cdb2', TERRE = '#7a5c3f';
const BOIS = '#6b4a30', BOIS2 = '#5b3a2a', BOIS3 = '#8d7c66', BOIS_CLAIR = '#a97b4f', FER = '#25262a', ANTH = '#3b3f46', PVC = '#f4f2ec', ZINC = '#4a4d55';
const HAIE = '#4a6340', HAIE2 = '#566f3f', LAURIER = '#4c6a3c', BUIS = '#4d6a34';
export const NOMS = { coteau: 'Les Caves-Blanches', clos: 'Le Clos des Varennes', rue: 'Rue des Pampres' };

/* ---------------------------------------------------------------- les panneaux (l'atlas des enseignes, monde.js) */
// le lieu-dit : blanc à listel noir, comme un panneau de hameau
const LIEU_DIT = (c, W, H) => {
  c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, W, H); c.strokeStyle = '#1d1d1d'; c.lineWidth = H * 0.07; c.strokeRect(H * 0.07, H * 0.07, W - H * 0.14, H - H * 0.14);
  c.fillStyle = '#1d1d1d'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${H * 0.42}px Arial, sans-serif`; c.fillText(NOMS.coteau, W / 2, H * 0.53);
};
const PLAQUE_RUE = (c, W, H) => {
  c.fillStyle = '#1f4e8c'; c.fillRect(0, 0, W, H); c.strokeStyle = '#f4f1ea'; c.lineWidth = 5; c.strokeRect(7, 7, W - 14, H - 14);
  c.fillStyle = '#f4f1ea'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = 'bold 19px Arial, sans-serif'; c.fillText('RUE', W / 2, H * 0.33); c.font = 'bold 28px Arial, sans-serif'; c.fillText('DES PAMPRES', W / 2, H * 0.66);
};
const ENSEIGNE_CLOS = (c, W, H) => {
  c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, W, H); c.fillStyle = '#5a6b3a'; c.fillRect(0, H * 0.82, W, H * 0.18);
  c.fillStyle = '#3b3f46'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${H * 0.36}px Arial, sans-serif`; c.fillText(NOMS.clos, W / 2, H * 0.42);
};
const CAVE = (c, W, H) => {
  c.fillStyle = '#efe6d3'; c.fillRect(0, 0, W, H); c.strokeStyle = '#6e1f2e'; c.lineWidth = 4; c.strokeRect(5, 5, W - 10, H - 10);
  c.fillStyle = '#6e1f2e'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${H * 0.5}px Georgia, serif`; c.fillText('CAVE', W / 2, H * 0.54);
};

/* ---------------------------------------------------------------- un logis
   Une maison dans son repère (la façade vers +z, le sol du rez-de-chaussée à y = 0, son centre à l'origine) ; o : w (le
   long de la façade), d, h (les murs), st ('a' ancien : fenêtres à petits bois, volets, corniche, encadrements de tuffeau ;
   'n' pavillon récent : menuiseries blanches, volets roulants), mur, toit (l'ardoise), ht, surZ (le faîtage d'avant en
   arrière), fond (les murs descendent d'autant sous le sol : une pente), ouv (les ouvertures, par face : S la façade, N
   l'arrière, E et O les pignons ; u le long de la face, y la hauteur du milieu ; t : f fenêtre, p porte, g garage, b baie
   vitrée, G porte de grange, o petit jour), chem (les souches : [x, z]), luc (les lucarnes de la façade : u), velux,
   solaire. rr : le tirage au sort. Rend { G (ce qui porte son ombre), D (les détails fins), LO (la silhouette) }. */
export function logis(o, rr) {
  const { w, d, h, st = 'a' } = o, fond = o.fond ?? 0.4, G = [], D = [], LO = [];
  const F = []; // (les fenêtres éteintes : [face, u, y, z devant le nu du mur, l, h] ; habitants.js les allume le soir, pièce par pièce)
  const neuf = st === 'n', surZ = !!o.surZ, ard = o.toit || ARD[0], ht = o.ht ?? Math.min(w, d) * (neuf ? 0.42 : 0.55);
  const pierre = !neuf && o.mur !== TUF, cadre = neuf ? (o.menuis || PVC) : '#efe7d6';
  const vitre = () => (rr() < (o.allume ?? (neuf ? 0.3 : 0.24)) ? ALLUMEE : VITRE);
  const TO = { mur: o.mur, ...(neuf ? { egout: 0.32, rive: 0.16, ep: 0.16, faitiere: ZINC, dessous: '#e9ecef' } : {}) };
  for (const l of [G, LO]) { const mm = B(w, h + fond, d, o.mur, 0, (h - fond) / 2, 0); l.push(o.murT === undefined ? mm : teinter(mm, o.mur, o.murT)); l.push(...(o.toitG ? o.toitG(w, d, ht, ard, h) : toit(w, d, ht, ard, 0, h, 0, surZ, o.murT === undefined ? TO : { ...TO, mur: o.mur }))); } // (murT : la matière du mur, toitG : un autre toit ; clos.js)
  if (o.socle !== false) G.push(B(w + 0.12, 0.55 + fond, d + 0.12, o.socle || (neuf ? '#cfc3a8' : SOCLE), 0, (0.55 - fond) / 2, 0));
  const eg = TO.egout ?? 0.4, ep = TO.ep ?? 0.2, E = (surZ ? w : d) / 2, kp = ht / (E + eg), faite = h + kp * E + ep;
  if (!neuf) {
    // la corniche sous l'égout ; les chaînes d'angle de tuffeau sur les murs de moellons ou d'enduit
    if (surZ) for (const s of [1, -1]) G.push(B(0.18, 0.26, d + 0.12, APPUI, s * (w / 2 + 0.07), h - 0.2, 0));
    else for (const s of [1, -1]) G.push(B(w + 0.12, 0.26, 0.18, APPUI, 0, h - 0.2, s * (d / 2 + 0.07)));
    if (pierre && o.chaines !== false) for (const sx of [1, -1]) for (const sz of [1, -1]) for (let i = 0, y = 0.85; y < h - 0.4; i++, y += 0.5) {
      const lx = i % 2 ? 0.32 : 0.56, lz = i % 2 ? 0.56 : 0.32;
      D.push(B(lx, 0.46, 0.016, TAILLE, sx * (w / 2 - lx / 2), y, sz * (d / 2 + 0.008)), B(0.016, 0.46, lz, TAILLE, sx * (w / 2 + 0.008), y, sz * (d / 2 - lz / 2)));
    }
  }
  // les souches de cheminée
  for (const [cx, cz] of o.chem || []) {
    const haut = faite + (neuf ? 0.55 : 0.95);
    if (neuf) G.push(B(0.5, 1.6, 0.5, o.mur, cx, haut - 0.8, cz), souche(B(0.62, 0.07, 0.62, ZINC, cx, haut + 0.035, cz)));
    else { G.push(B(0.78, 2.4, 0.62, APPUI, cx, haut - 1.2, cz), B(0.92, 0.1, 0.76, PIERRE, cx, haut + 0.05, cz)); for (const dx of [-0.17, 0.17]) D.push(souche(B(0.16, 0.3, 0.16, '#9a5a3e', cx + dx, haut + 0.25, cz))); }
  }
  // une face : ses morceaux, écrits comme ceux de la façade (z = 0 au nu du mur, vers +z), tournés et posés
  const ANG = { S: 0, N: Math.PI, E: Math.PI / 2, O: -Math.PI / 2 };
  const poseF = (f, gs, dest) => { const a = ANG[f], dx = f === 'E' ? w / 2 : f === 'O' ? -w / 2 : 0, dz = f === 'S' ? d / 2 : f === 'N' ? -d / 2 : 0; for (const g of gs) { if (a) tournerY(g, a); deplacer(g, dx, 0, dz); dest.push(g); } };
  for (const q of o.ouv || []) {
    const g = [], dd = [], u = q.u, vol = q.volets === undefined ? o.volets : q.volets;
    if (q.t === 'f' && !neuf) {
      const y = q.y ?? 1.75;
      if (pierre) g.push(B(1.2, 1.58, 0.012, TAILLE, u, y, 0.006));
      g.push(B(0.98, 1.34, 0.08, cadre, u, y, 0.02));
      const clos = vol && rr() < (o.clos ?? 0.12);
      if (clos) g.push(B(0.47, 1.32, 0.06, vol, u - 0.24, y, 0.09), B(0.47, 1.32, 0.06, vol, u + 0.24, y, 0.09));
      else {
        const cv = vitre(); g.push(B(0.74, 1.1, 0.1, cv, u, y, 0.035)); if (cv === VITRE) F.push([q.f, u, y, 0.087, 0.74, 1.1]);
        dd.push(B(0.05, 1.1, 0.02, cadre, u, y, 0.09), B(0.74, 0.026, 0.02, cadre, u, y - 1.1 / 6, 0.09), B(0.74, 0.026, 0.02, cadre, u, y + 1.1 / 6, 0.09));
        if (vol) g.push(B(0.46, 1.32, 0.06, vol, u - 0.75, y, 0.05), B(0.46, 1.32, 0.06, vol, u + 0.75, y, 0.05));
      }
      g.push(B(1.12, 0.08, 0.2, APPUI, u, y - 0.71, 0.07));
    } else if (q.t === 'f') {
      const y = q.y ?? 1.55, l = q.l ?? 1.1, hf = q.h ?? 1.25;
      const cv = vitre(); g.push(B(l, hf, 0.07, cadre, u, y, 0.015), B(l - 0.14, hf - 0.14, 0.09, cv, u, y, 0.02)); if (cv === VITRE) F.push([q.f, u, y, 0.067, l - 0.14, hf - 0.14]);
      if (l > 0.9) dd.push(B(0.05, hf - 0.14, 0.02, cadre, u, y, 0.072));
      g.push(B(l + 0.08, 0.17, 0.1, cadre, u, y + hf / 2 + 0.085, 0.03), B(l + 0.14, 0.06, 0.16, '#cfc3a8', u, y - hf / 2 - 0.03, 0.06));
      // (le volet roulant à demi baissé, une fois sur trois ; ou des volets battants de couleur)
      if (vol) g.push(B(l / 2 - 0.02, hf, 0.05, vol, u - l / 2 - l / 4, y, 0.04), B(l / 2 - 0.02, hf, 0.05, vol, u + l / 2 + l / 4, y, 0.04));
      else if (rr() < 0.34) { const k = 0.25 + 0.5 * rr(); g.push(B(l - 0.14, k * (hf - 0.14), 0.02, '#dfe1e0', u, y + (hf - 0.14) * (1 - k) / 2, 0.075)); }
    } else if (q.t === 'o') {
      const y = q.y ?? 2.0; g.push(B(0.62, 0.62, 0.06, neuf ? cadre : TAILLE, u, y, 0.015), B(0.42, 0.42, 0.08, vitre(), u, y, 0.02));
    } else if (q.t === 'p' && !neuf) {
      const pc = q.c || o.porteC || BOIS2;
      if (pierre) g.push(B(1.45, 2.48, 0.012, TAILLE, u, 1.24, 0.006));
      g.push(B(1.15, 2.25, 0.12, pc, u, 1.12, 0.04), B(1.5, 0.14, 0.42, '#cbbf9f', u, 0.07, 0.21));
      dd.push(B(0.84, 0.62, 0.02, VITRE, u, 1.68, 0.11), B(0.035, 0.62, 0.03, pc, u, 1.68, 0.116), B(0.84, 0.035, 0.03, pc, u, 1.68, 0.116), S(0.035, '#c9a55a', u + 0.42, 1.08, 0.14));
    } else if (q.t === 'p') {
      const pc = q.c || o.porteC || ANTH;
      g.push(B(1.1, 2.2, 0.07, cadre, u, 1.1, 0.012), B(0.94, 2.1, 0.1, pc, u, 1.05, 0.02), B(1.4, 0.12, 0.5, '#cfc3a8', u, 0.06, 0.25));
      dd.push(B(0.16, 1.3, 0.02, VITRE, u + 0.22, 1.2, 0.075), B(0.03, 0.26, 0.05, '#c9ccd1', u - 0.34, 1.05, 0.09));
      if (q.auvent !== false) g.push(B(1.5, 0.05, 0.85, ZINC, u, 2.42, 0.43));
    } else if (q.t === 'g') {
      const gc = q.c || o.garageC || '#e3e1da', l = q.l ?? 2.5;
      g.push(B(l + 0.16, 2.24, 0.06, cadre, u, 1.12, 0.012), B(l, 2.14, 0.08, gc, u, 1.07, 0.02));
      for (const y of [0.55, 1.08, 1.61]) dd.push(B(l, 0.02, 0.02, ANTH, u, y, 0.062));
    } else if (q.t === 'b') {
      const cb = q.c || cadre, l = q.l ?? 2.3;
      g.push(B(l, 2.15, 0.07, cb, u, 1.075, 0.015));
      for (const s of [-1, 1]) g.push(B(l / 2 - 0.13, 1.98, 0.09, vitre(), u + s * (l / 4 - 0.01), 1.08, 0.02));
      g.push(B(l + 0.08, 0.17, 0.1, cb, u, 2.235, 0.03));
    } else if (q.t === 'G') {
      // la porte de grange : son encadrement de tuffeau, deux vantaux de planches, leurs traverses, le guichet
      const l = q.l ?? 3.0, hh = q.h ?? 3.3, pc = q.c || BOIS;
      g.push(B(l + 0.6, hh + 0.3, 0.014, TAILLE, u, (hh + 0.3) / 2, 0.007), B(l, hh, 0.1, pc, u, hh / 2, 0.03));
      dd.push(B(0.03, hh, 0.03, '#3a2a1e', u, hh / 2, 0.085));
      for (const y of [0.5, hh - 0.5]) dd.push(teinter(B(l - 0.1, 0.14, 0.03, '#553827', u, y, 0.085), '#553827', T.bois));
      dd.push(teinter(B(0.8, 1.85, 0.02, '#5d4030', u - l / 4, 0.95, 0.085), '#5d4030', T.bois));
    }
    poseF(q.f, g, G); poseF(q.f, dd, D);
  }
  // les lucarnes de tuffeau sur le pan de la façade (le faîtage le long de la façade)
  if (!surZ) for (const u of o.luc || []) {
    const zf = d / 2 - 0.15, y0 = h + kp * (d / 2 - zf) + 0.1, hb = 1.5 + 1.7 * kp, cl = neuf ? o.mur : PIERRE;
    G.push(B(1.3, hb, 1.6, cl, u, y0 + 1.5 - hb / 2, zf - 0.8), ...toit(1.3, 1.6, 0.62, ard, u, y0 + 1.5, zf - 0.8, true, { mur: cl, egout: 0.12, rive: 0.14, ep: 0.12 }));
    G.push(B(0.72, 0.92, 0.07, cadre, u, y0 + 0.78, zf + 0.02), B(0.54, 0.74, 0.09, vitre(), u, y0 + 0.78, zf + 0.03));
  }
  // sur un pan du toit (s : 1 la façade, -1 l'arrière), de u0 à u1 et de v0 à v1 (v : du faîtage, 0, à l'égout, 1) : les
  // fenêtres de toit, les panneaux solaires
  if (!surZ) {
    const at = new Atelier(), pan = (s, u0, u1, v0, v1, dy, c, ty) => {
      const P = v => { const z = s * v * (d / 2 + eg * 0.5); return [z, h + kp * (d / 2 - Math.abs(z)) + ep + dy]; }, [za, ya] = P(v0), [zb, yb] = P(v1);
      at.quad([u0, ya, za], [u1, ya, za], [u1, yb, zb], [u0, yb, zb], c, ty, [0, 1, s * kp]);
    };
    for (const [s, u, v] of o.velux || []) { pan(s, u - 0.46, u + 0.46, v - 0.16, v + 0.16, 0.035, ZINC, T.lisse); pan(s, u - 0.38, u + 0.38, v - 0.12, v + 0.12, 0.05, rr() < 0.3 ? ALLUMEE : VITRE); }
    for (const [s, u0, u1, v0, v1] of o.solaire || []) { pan(s, u0, u1, v0, v1, 0.05, '#20242e', T.vitre); const n = Math.round((u1 - u0) / 1.0); for (let k = 1; k < n; k++) pan(s, u0 + k * (u1 - u0) / n - 0.012, u0 + k * (u1 - u0) / n + 0.012, v0, v1, 0.058, '#9aa0a6', T.lisse); }
    G.push(...at.geos());
  }
  return { G, D, LO, faite, F };
}
// une plaque inclinée (un appentis, un auvent, un abri) : ses quatre coins du dessus [x, y, z], dans l'ordre du tour, son
// épaisseur
export function plaque4(P, ep, c, ty) {
  const at = new Atelier(), Q = P.map(([x, y, z]) => [x, y - ep, z]), m = [0, 1, 2, 3].reduce((s, i) => [s[0] + P[i][0] / 4, s[1] + P[i][1] / 4, s[2] + P[i][2] / 4], [0, 0, 0]);
  at.quad(P[0], P[1], P[2], P[3], c, ty, [0, 1, 0]); at.quad(Q[0], Q[1], Q[2], Q[3], '#5a3f2b', T.bois, [0, -1, 0]);
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; at.quad(P[i], P[j], Q[j], Q[i], c, ty, [(P[i][0] + P[j][0]) / 2 - m[0], 0, (P[i][2] + P[j][2]) / 2 - m[2]]); }
  return at.geos();
}

/* ---------------------------------------------------------------- la construction */
export function* construireHameaux(K) {
  const { scene, contact, atlas, plan, col, plusTard, porteurs, porteur, planter, ORDRE, sansHerbe: SANS_HERBE } = K;
  const rr = hasard(231226); // (son propre tirage au sort : rien ne bouge ailleurs)
  const boites = [], garees = [], flaques = [], lieux = { coteau: {}, clos: {}, maisons: [], garees, flaques, noms: NOMS, mobilier: [], fenetres: [] }, reseau = [];
  const ANG_F = { S: 0, N: Math.PI, E: Math.PI / 2, O: -Math.PI / 2 };
  // un hameau : G le décor qui porte son ombre, D les détails fins, S les sols (sans ombre portée), LO la silhouette de
  // loin, F les fils (des segments), box : son emprise (lod)
  const hameau = nom => ({ nom, G: [], D: [], S: [], LO: [], F: [] });
  let H = null;
  const neuf5 = it => { it.rang = 5; lieux.mobilier.push(it); return it; }; // (au bout du registre : mobilier.js, Mobilier)
  // une boîte de collision [x0, z0, x1, z1, haut (elle compte pour la caméra), h (on l'enjambe : saut.js)] ; it : un meuble
  // qu'on renverse (sa boîte lui revient quand elle est posée)
  const boite = (x0, z0, x1, z1, haut = false, h = 0, it = null) => { const q = [Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1), haut, h]; if (it) it.differee(q); boites.push(q); return q; };
  const sansHerbe = (x0, z0, x1, z1, m = 0.3) => SANS_HERBE.push([Math.min(x0, x1) - m, Math.min(z0, z1) - m, Math.max(x0, x1) + m, Math.max(z0, z1) + m]);
  const feuillage = (g, c) => teinter(g, c, T.feuillage);
  const bois = (g, c) => teinter(g, c, T.bois);
  // un logis posé dans le monde : (x, z) son centre, rot (0 : la façade vers +z, le sud), y le sol de son rez-de-chaussée ;
  // sa boîte (elle compte pour la caméra), son ombre de contact, la mini-carte
  const poserLogis = (o, x, z, rot, y, id) => {
    o = blanchir(o, x, z, id); // (les maisons blanches : blancs.js)
    const m = logis(o, rr), t = Math.abs(Math.sin(rot)) > 0.5, ex = (t ? o.d : o.w) / 2, ez = (t ? o.w : o.d) / 2;
    for (const [src, dst] of [[m.G, H.G], [m.D, H.D], [m.LO, H.LO]]) for (const g of src) { if (rot) tournerY(g, rot); deplacer(g, x, y, z); dst.push(g); }
    boite(x - ex, z - ez, x + ex, z + ez, true);
    if ((o.fond ?? 0.4) <= 0.75) contact.jupe(x - ex, z - ez, x + ex, z + ez, 0.9, 0.42, y + 0.06);
    plan.push({ t: 'b', x0: x - ex, z0: z - ez, x1: x + ex, z1: z + ez });
    const q = { id, x, z, y, rot, w: o.w, d: o.d, h: o.h, x0: x - ex, z0: z - ez, x1: x + ex, z1: z + ez, faite: y + m.faite };
    if (id) lieux.maisons.push(q);
    // (ses fenêtres éteintes, dans le monde : [x, y, z, cap, l, h, hameau (0 le coteau, 1 le Clos), maison])
    for (const [f, u, yy, e, l, hf] of m.F) {
      const a = ANG_F[f], lx = u * Math.cos(a) + e * Math.sin(a) + (f === 'E' ? o.w / 2 : f === 'O' ? -o.w / 2 : 0), lz = e * Math.cos(a) - u * Math.sin(a) + (f === 'S' ? o.d / 2 : f === 'N' ? -o.d / 2 : 0);
      lieux.fenetres.push([x + lx * Math.cos(rot) + lz * Math.sin(rot), y + yy, z + lz * Math.cos(rot) - lx * Math.sin(rot), a + rot, l, hf, H === lieux.coteau.h ? 0 : 1, lieux.maisons.length]);
    }
    return q;
  };
  // la boîte aux lettres sur son poteau (comme celles de la route du château), sa porte vers rot ; la poubelle à roulettes
  // (comme celles du bourg ; jaune : le bac de tri) ; renversables (mobilier.js)
  const boiteAuxLettres = (bx, bz, rot, cb, y) => {
    const vx = Math.sin(rot), vz = Math.cos(rot), it = neuf5(renversable('boite', bx, bz));
    H.G.push(...it.geos(B(0.08, 1.05, 0.08, '#4a3324', bx, y + 0.52, bz), B(0.42, 0.3, 0.27, cb, bx - vx * 0.015, y + 1.15, bz - vz * 0.015, rot)),
      ...it.abattant(bx + vx * 0.15, y + 1.0, bz + vz * 0.15, vz, -vx, 1.75, B(0.42, 0.3, 0.03, cb, bx + vx * 0.135, y + 1.15, bz + vz * 0.135, rot), B(0.3, 0.025, 0.015, '#d9cdb2', bx + vx * 0.155, y + 1.2, bz + vz * 0.155, rot)));
    boite(bx - 0.2, bz - 0.2, bx + 0.2, bz + 0.2, false, 0, it);
    return it;
  };
  const poubelle = (x, z, rot, jaune, y, gris = false) => {
    const vx = Math.sin(rot), vz = Math.cos(rot), P = (lx, lz) => [x + lx * vz + lz * vx, z + lz * vz - lx * vx], it = neuf5(renversable('poubelle', x, z));
    const cuve = gris ? '#55595f' : '#3d5a4a', cou = jaune ? '#d6a92a' : gris ? '#3f4348' : '#2f4a3c', [hx, hz] = P(0, -0.36), [ax, az] = P(-0.28, -0.27), [bx, bz] = P(0.28, -0.27), [cx, cz] = P(0, -0.37);
    H.G.push(...it.geos(B(0.58, 0.95, 0.68, cuve, x, y + 0.48, z, rot), B(0.48, 0.04, 0.04, cou, hx, y + 0.9, hz, rot), C(0.09, 0.09, 0.05, 8, '#1d1d1d', ax, y + 0.09, az, 'x', rot), C(0.09, 0.09, 0.05, 8, '#1d1d1d', bx, y + 0.09, bz, 'x', rot)),
      ...it.abattant(cx, y + 0.95, cz, -vz, vx, 1.9, B(0.62, 0.06, 0.74, cou, x, y + 0.98, z, rot)));
    const ex = Math.abs(vx) > 0.5 ? 0.7 : 0.6, ez = Math.abs(vx) > 0.5 ? 0.6 : 0.7;
    boite(x - ex / 2, z - ez / 2, x + ex / 2, z + ez / 2, false, 0, it);
    const a0 = contact.a.length; contact.tache(x, z, ex, ez * 0.93, 0.3, y + 0.07); it.tache(a0, contact.a.length);
    return it;
  };
  // un arbre (nu en décembre : arbres.js), son tronc qui arrête ; sur la mini-carte
  const arbre = (espece, x, z, h, r, y = terrain(x, z)) => { planter(espece, x, y, z, h, { R: r }); boite(x - 0.3, z - 0.3, x + 0.3, z + 0.3); plan.push({ t: 'a', x, z, r: r * 0.8 }); };
  // un fil tendu de a à b ([x, y, z]), sa flèche ; rend sa plage dans H.F
  const fil = (a, b, fl, n = 8) => { const F = H.F, i0 = F.length / 3; for (let k = 0; k < n; k++) { const t0 = k / n, t1 = (k + 1) / n, y = t => a[1] + (b[1] - a[1]) * t - fl * 4 * t * (1 - t); F.push(a[0] + (b[0] - a[0]) * t0, y(t0), a[2] + (b[2] - a[2]) * t0, a[0] + (b[0] - a[0]) * t1, y(t1), a[2] + (b[2] - a[2]) * t1); } return { m: null, i0, n: 2 * n, bas: 0 }; };
  // du bois de chauffage rangé contre un mur, sous une planche d'ardoise (le long de x ; f : le côté des bouts, en z)
  const bucher = (x, z, l, f, y) => {
    H.G.push(bois(B(l, 1.0, 0.6, '#7a5a3c', x, y + 0.5, z), '#7a5a3c'), B(l + 0.2, 0.05, 0.8, ARD[1], x, y + 1.08, z));
    for (let k = 0; k < Math.floor(l / 0.32); k++) for (const yy of [0.2, 0.5, 0.8]) { const u = -l / 2 + 0.18 + k * 0.32 + (yy === 0.5 ? 0.12 : 0); if (u < l / 2 - 0.12) H.D.push(C(0.075, 0.075, 0.03, 6, '#b08a5e', x + u, y + yy, z + f * 0.3, 'z')); }
    boite(x - l / 2, z - 0.3, x + l / 2, z + 0.3);
  };
  // une barrique debout ou couchée (le parvis d'une cave)
  yield;
  const barrique = (x, z, y, couchee = false, ry = 0) => {
    // (01/01/2027 : bombées, modeles.js futBombe ; avant, des cylindres droits)
    const [G, F] = couchee ? futBombe('#6e4227', x, y + 0.34, z, 'z', ry, 0.33, 0.92) : futBombe('#6e4227', x, y + 0.45, z, 'y', 0, 0.3, 0.9);
    H.G.push(...G); H.D.push(...F);
    boite(x - 0.4, z - 0.4, x + 0.4, z + 0.4);
  };

  coteau();
  yield;
  clos();

  /* -- les maillages : par hameau, de près (le décor et son ombre, les détails, les sols, les fils) et de loin (la silhouette) */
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
  yield;
  for (const h of [lieux.coteau.h, lieux.clos.h]) {
    const proche = new THREE.Group(); proche.name = h.nom + ', de près'; proche.matrixAutoUpdate = false;
    h.LO.push(...facades(h.G, h.D)); // (les fenêtres, les volets et les portes dans la silhouette : modeles.js)
    const gros = maillage(h.G, h.nom + ' : décor'); proche.add(gros); porteurs.push(porteur(gros, gros.geometry.boundingBox));
    const det = maillage(h.D, h.nom + ' : détails', false); proche.add(det);
    // (27/12/2026, le lot du moteur) Les sols aussi dans le maillage de loin : la silhouette seule laissait les chaussées,
    // les trottoirs et les cours disparaître avec le groupe de près (les rues s'effaçaient vues de haut ou de loin). Une
    // copie, prise avant la fusion (qui vide ses morceaux) : quelques centaines de triangles, aucun appel de dessin de plus.
    const solsLoin = h.S.map(g => { const c = g.clone(); c.userData = {}; return c; });
    const sols = maillage(h.S, h.nom + ' : sols', false); sols.renderOrder = ORDRE.sol; proche.add(sols);
    let fils = null;
    if (h.F.length) {
      const gf = new THREE.BufferGeometry(); gf.setAttribute('position', new THREE.Float32BufferAttribute(h.F, 3));
      fils = lignesFil(gf, '#2b2622', 0.012); fils.name = h.nom + ' : fils'; fils.matrixAutoUpdate = false; proche.add(fils);
      for (const it of h.poteaux || []) for (const t of it.fils) if (t.m === null) t.m = fils;
    }
    const loin = maillage(h.LO.concat(solsLoin), h.nom + ', de loin', false); loin.visible = false;
    scene.add(proche, loin);
    const bx = gros.geometry.boundingBox.clone();
    lod.ajouter(proche, { niveaux: [proche, loin], tailles: [QUARTIER.taille], boite: bx });
    lod.ajouter(det, { taille: QUARTIER.detail, boite: det.geometry.boundingBox });
    groupes.push({ nom: h.nom, proche, loin, gros, det, sols, fils, boite: bx });
    // (les morceaux fusionnés, oubliés : la fermeture laissée dans plusTard vit autant que le monde)
    for (const l of [h.G, h.D, h.S, h.LO, h.F]) l.length = 0;
  }
  delete lieux.coteau.h; delete lieux.clos.h;
  // les collisions, posées une fois les herbes semées
  plusTard.push(() => { for (const q of boites) { const bo = lier(q, col.boite(q[0], q[1], q[2], q[3])); bo.haut = q[4]; if (q[5]) bo.h = q[5]; if (q.relief) bo.relief = true; } boites.length = 0; });
  return { lieux, reseau, groupes };

  /* ================================================================ Les Caves-Blanches
     La terrasse (relief.js : COTEAU) va du bas-côté de la route au front de taille. Tout est posé sur le terrain (il monte
     avec la route, d'ouest en est) : les maisons à la hauteur de leur coin le plus haut, leurs murs descendus dessous. */
  function coteau() {
    H = hameau(NOMS.coteau); lieux.coteau.h = H;
    const Z = NORD, Lg = Z.nx + 1, pas = Z.pas, X = a => Z.x0 + a * pas, ZZ = b => Z.z0 + b * pas, HG = (a, b) => GRILLE_N[b * Lg + a];
    const R = ROUTE_C, zr = x => { let i = 0; while (i < R.n - 2 && R.x[i + 1] < x) i++; const t = (x - R.x[i]) / (R.x[i + 1] - R.x[i] || 1); return R.z[i] + (R.z[i + 1] - R.z[i]) * Math.max(0, Math.min(1, t)); };
    const ys = (x, z) => terrain(x, z);
    // une nappe posée sur le terrain (gravier, pavés, terre), dy au-dessus : ses sommets sur les lignes de la grille du nord
    // (les triangles mêmes du terrain, à dy près)
    const nappe = (x0, z0, x1, z1, c, ty, dy = 0.04) => {
      const xs = [x0], zs = [z0], at = new Atelier();
      for (let a = Math.ceil((x0 - Z.x0) / pas + 1e-6); X(a) < x1 - 1e-6; a++) xs.push(X(a));
      for (let b = Math.ceil((z0 - Z.z0) / pas + 1e-6); ZZ(b) < z1 - 1e-6; b++) zs.push(ZZ(b));
      xs.push(x1); zs.push(z1);
      const p = (x, z) => [x, ys(x, z) + dy, z];
      for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < zs.length - 1; j++) { at.tri(p(xs[i], zs[j]), p(xs[i], zs[j + 1]), p(xs[i + 1], zs[j]), c, ty, [0, 1, 0]); at.tri(p(xs[i], zs[j + 1]), p(xs[i + 1], zs[j + 1]), p(xs[i + 1], zs[j]), c, ty, [0, 1, 0]); }
      H.S.push(...at.geos());
    };
    const cour = (x0, z0, x1, z1, c = GRAV) => { nappe(x0, z0, x1, z1, c, T.gravier); COURS.push([x0, z0, x1, z1]); plan.push({ t: 'r', x0, z0, x1, z1, c: '#cfc1a0' }); };

    /* -- le front de taille. Les mailles à plat (leurs quatre sommets sur la terrasse ou sur la plate-forme de la route) ;
       à leur bord, là où le terrain d'à côté monte : la paroi, 30 cm en avant du bord (elle cache la rampe que fait la
       maille voisine), à facettes ; au-dessus, un chapeau d'herbe qui rejoint le terrain d'en haut. */
    const a0 = Math.floor((COTEAU.x0 - Z.x0) / pas), a1 = Math.ceil((COTEAU.x1 - Z.x0) / pas), b0 = Math.floor((COTEAU.zc - 6 - Z.z0) / pas), b1 = Math.ceil((-262 - Z.z0) / pas);
    const BAS = new Map(), cle = (a, b) => a * 4096 + b;
    const bas = (a, b) => { const k = cle(a, b); let v = BAS.get(k); if (v === undefined) { const x = X(a), z = ZZ(b); v = dansCoteau(x, z) || procheCoop(x, z, VERGE + 1).d < VERGE - 0.4; BAS.set(k, v); } return v; };
    const plate = (a, b) => bas(a, b) && bas(a + 1, b) && bas(a, b + 1) && bas(a + 1, b + 1); // (la maille (a, b) : ses sommets (a..a+1, b..b+1))
    // le haut de la paroi au sommet (a, b) du bord : un peu sous le plus bas de ses voisins d'en haut ; où il recule
    const HAUT = new Map();
    const haut = (a, b) => {
      const k = cle(a, b); let v = HAUT.get(k); if (v) return v;
      const y0 = HG(a, b); let t = Infinity, sx = 0, sz = 0;
      for (let da = -1; da <= 1; da++) for (let db = -1; db <= 1; db++) if ((da || db) && !bas(a + da, b + db) && HG(a + da, b + db) > y0 + 0.5) t = Math.min(t, HG(a + da, b + db));
      for (const [ca, cb] of [[a - 1, b - 1], [a, b - 1], [a - 1, b], [a, b]]) if (plate(ca, cb)) { sx += ca === a ? 1 : -1; sz += cb === b ? 1 : -1; }
      sx = Math.sign(sx); sz = Math.sign(sz);
      // (sous 1,3 m, pas de paroi : le talus d'herbe suffit, la paroi voisine y meurt en sifflet)
      const vrai = t !== Infinity && t - 0.25 - y0 >= 1.3, yt = vrai ? t - 0.25 : y0 + 0.03, x = X(a), z = ZZ(b), hh = k2 => hache(a * 1.7 + k2 * 3.1, b * 2.3 - k2);
      // (quatre lits : le pied, deux ressauts, la lèvre du haut ; chacun avance plus ou moins hors de la roche)
      const lits = (vrai ? [[y0 - 0.3, 0.5 + 0.3 * hh(1)], [y0 + (yt - y0) * (0.26 + 0.1 * hh(4)), 0.14 + 0.55 * hh(2)], [y0 + (yt - y0) * (0.62 + 0.1 * hh(5)), 0.36 + 0.42 * hh(3)], [yt, 0.55]] : [[y0 - 0.3, 0], [y0 - 0.2, 0], [y0 - 0.1, 0], [y0 + 0.03, 0]]).map(([y, s]) => [x + sx * s, y, z + sz * s]);
      v = { y0, yt, sx, sz, lits, x, z, vrai }; HAUT.set(k, v); return v;
    };
    const atR = new Atelier(), atC = new Atelier(), capes = new Map();
    let zFront = Infinity;
    const dedans = a => X(a) > COTEAU.x0 - 0.1 && X(a) < COTEAU.x1 + 0.1;
    for (let a = a0; a < a1; a++) for (let b = b0; b < b1; b++) {
      if (plate(a, b)) {
        // ses quatre bords : le voisin qui n'est pas à plat et monte
        for (const [va, vb, wa, wb, na, nb] of [[a, b, a + 1, b, a, b - 1], [a + 1, b, a + 1, b + 1, a + 1, b], [a + 1, b + 1, a, b + 1, a, b + 1], [a, b + 1, a, b, a - 1, b]]) {
          if (plate(na, nb) || !dedans(va) || !dedans(wa)) continue;
          const P = haut(va, vb), Q = haut(wa, wb);
          if (!P.vrai && !Q.vrai) continue;
          const ext = [(P.sx + Q.sx) / 2, 0.15, (P.sz + Q.sz) / 2];
          for (let k = 0; k < 3; k++) { const c = k === 0 ? ROCHE2 : [ROCHE, PIERRE, ROCHE2, TUF][Math.floor(hache(va * 3.3 + k, vb + wa) * 4)]; atR.quad(P.lits[k], Q.lits[k], Q.lits[k + 1], P.lits[k + 1], c, T.pierre, ext); }
          if (nb === b - 1 && P.yt - P.y0 > 4) zFront = Math.min(zFront, ZZ(b));
        }
      } else {
        // une maille du bord : elle a un sommet d'en bas, au bord d'une maille à plat, et un sommet d'en haut ; son chapeau
        const S4 = [[a, b], [a, b + 1], [a + 1, b], [a + 1, b + 1]], bs = S4.filter(([p, q]) => bas(p, q));
        if (!bs.length || bs.length === 4 || !dedans(a) || !dedans(a + 1)) continue;
        const ymin = Math.min(...bs.map(([p, q]) => HG(p, q)));
        if (!S4.some(([p, q]) => !bas(p, q) && HG(p, q) > ymin + 0.5) || !bs.some(([p, q]) => haut(p, q).vrai)) continue;
        const pt = ([p, q]) => { if (!bas(p, q)) return [X(p), HG(p, q) + 0.03, ZZ(q)]; return haut(p, q).lits[3]; };
        atC.tri(pt(S4[0]), pt(S4[1]), pt(S4[2]), '#8a9a4c', T.herbe, [0, 1, 0]); atC.tri(pt(S4[1]), pt(S4[3]), pt(S4[2]), '#8a9a4c', T.herbe, [0, 1, 0]);
        if (!capes.has(b)) capes.set(b, []);
        capes.get(b).push(a);
      }
    }
    for (const g of atR.geos()) { H.G.push(g); H.LO.push(g.clone()); }
    for (const g of atC.geos()) { H.G.push(g); H.LO.push(g.clone()); }
    // (ses boîtes : les mailles du chapeau, un peu élargies, par rangées ; elles comptent pour la caméra)
    for (const [b, as] of capes) { as.sort((p, q) => p - q); for (let i = 0; i < as.length;) { let j = i; while (j + 1 < as.length && as[j + 1] === as[j] + 1) j++; boite(X(as[i]) - 0.45, ZZ(b) - 0.45, X(as[j] + 1) + 0.45, ZZ(b + 1) + 0.45, true).relief = true; i = j + 1; } } // (relief : du terrain, pas un mur dessiné ; mobilier.js)
    const ZF = zFront + 0.3; // (le nu de la paroi, dans sa partie droite ; la roche avance de 20 à 75 cm)
    lieux.coteau.front = ZF; lieux.coteau.x0 = COTEAU.x0; lieux.coteau.x1 = COTEAU.x1;
    // en haut, au bord du vide : des buissons nus et des touffes, quelques arbres sur le coteau
    for (let x = COTEAU.x0 + 9; x < COTEAU.x1 - 8; x += 3.1 + 2.6 * rr()) {
      const z = ZF - 3.2 - 0.8 * rr(), y = ys(x, z), r = 0.55 + 0.5 * rr(), c = rr() < 0.5 ? '#6b5a3e' : '#5d6b3a';
      H.G.push(feuillage(S(r, c, x, y + r * 0.55, z, 1.25, 0.8, 1, 1), c));
    }
    for (const [x, dz, e, h] of [[-66, -7.5, 'chene', 10], [-39, -9, 'fruitier', 6], [-20, -8, 'chene', 9], [6, -8.5, 'erable', 9], [-52, -11, 'fruitier', 5.5]]) arbre(e, x, ZF + dz, h, h * 0.3);
    // du lierre qui retombe de la lèvre, par touffes
    for (let x = COTEAU.x0 + 7; x < COTEAU.x1 - 6; x += 4 + 5 * rr()) { const y = ys(x, ZF - 3.4) , r = 0.5 + 0.5 * rr(); H.G.push(feuillage(S(r, '#4a5a34', x, y - 0.55 - 0.5 * r, ZF + 0.3, 1.5, 1.2, 0.5, 1), '#4a5a34')); }

    // une cave creusée dans la roche : son portail de tuffeau (pieds-droits, arc en plein cintre), ses vantaux de bois ;
    // l : la largeur de la porte ; petite : une porte basse (un cellier)
    const cave = (x, l = 2.4, o = {}) => {
      const y = ys(x, ZF + 1.2), hp = o.h ?? 2.0, r = l / 2, zf = ZF + 0.95, pc = o.c || BOIS;
      H.G.push(B(l + 1.1, hp + 0.1, 1.5, TUF, x, y + (hp + 0.1) / 2 - 0.2, zf - 0.75), C(r + 0.55, r + 0.55, 1.5, 14, TUF, x, y + hp, zf - 0.75, 'z'));
      H.LO.push(B(l + 1.1, hp + r + 0.5, 1.5, TUF, x, y + (hp + r + 0.5) / 2 - 0.2, zf - 0.75));
      H.G.push(bois(B(l, hp, 0.12, pc, x, y + hp / 2, zf - 0.02), pc), bois(C(r, r, 0.12, 14, pc, x, y + hp, zf - 0.02, 'z'), pc));
      H.D.push(B(0.04, hp + r - 0.05, 0.03, '#2a1e16', x, y + (hp + r) / 2, zf + 0.05));
      for (const s of [-1, 1]) for (const yy of [0.45, hp - 0.25]) H.D.push(B(r - 0.12, 0.09, 0.03, FER, x + s * r / 2, y + yy, zf + 0.05));
      H.D.push(S(0.05, '#1d1d1d', x + 0.14, y + 1.05, zf + 0.07), B(l + 1.3, 0.1, 0.5, '#cbbf9f', x, y + 0.03, zf + 0.2));
      // la clé de l'arc et les sommiers, en saillie
      H.D.push(B(0.34, 0.42, 0.06, TAILLE, x, y + hp + r + 0.3, zf + 0.02)); for (const s of [-1, 1]) H.D.push(B(0.5, 0.22, 0.06, TAILLE, x + s * (r + 0.3), y + hp, zf + 0.02));
      if (o.jour) { H.G.push(B(0.6, 0.6, 0.5, TUF, x + o.jour, y + 2.6 + r, zf - 0.6), B(0.4, 0.4, 0.05, VITRE, x + o.jour, y + 2.6 + r, zf - 0.33)); }
      if (o.plaque) { atlas.poser(128, 48, CAVE, 0.8, 0.3, x, y + hp + r + 0.85, zf + 0.012, 0); }
      contact.jupe(x - l / 2 - 0.55, zf - 1.0, x + l / 2 + 0.55, zf, 0.7, 0.4, y + 0.07);
      boite(x - l / 2 - 0.6, ZF - 0.3, x + l / 2 + 0.6, zf + 0.05, true);
    };
    // un muret de pierre le long de x (de x0 à x1, en z), en redans sur la pente : h au-dessus du sol ; trous : les
    // portillons [x, l]
    const muret = (x0, x1, z, h, c, trous = [], ep = 0.4) => {
      const T2 = trous.map(([x, l]) => [x - l / 2, x + l / 2]).sort((p, q) => p[0] - q[0]);
      let a = x0;
      const bout = (u, v) => { for (let x = u; x < v - 0.05;) { const xb = Math.min(v, x + 2.4), y = Math.max(ys(x, z), ys(xb, z)), yb = Math.min(ys(x, z), ys(xb, z)); H.G.push(B(xb - x, y + h - yb + 0.3, ep, c, (x + xb) / 2, (y + h + yb - 0.3) / 2, z), B(xb - x + 0.04, 0.09, ep + 0.12, APPUI, (x + xb) / 2, y + h + 0.045, z)); x = xb; } };
      for (const [u, v] of T2) { if (u > a) bout(a, u); a = v; }
      if (x1 > a) bout(a, x1);
      for (const [u, v] of T2) for (const x of [u, v]) { const y = ys(x, z); H.G.push(B(0.46, h + 0.55, 0.46, TUF, x, y + (h + 0.55) / 2 - 0.1, z), B(0.58, 0.09, 0.58, APPUI, x, y + h + 0.5, z), C(0, 0.36, 0.18, 4, APPUI, x, y + h + 0.63, z, 'y', Math.PI / 4)); }
      boite(x0, z - Math.max(ep, 0.46) / 2, x1, z + Math.max(ep, 0.46) / 2, false, h + 0.09); // (h : on l'enjambe, saut.js)
      plan.push({ t: 'b', x0, z0: z - ep / 2, x1, z1: z + ep / 2 });
    };
    // le même le long de z (à plat : la terrasse ne monte que d'ouest en est)
    const muretZ = (x, z0, z1, h, c, ep = 0.4) => { const y = Math.max(ys(x, z0), ys(x, z1)); H.G.push(B(ep, h + 0.5, z1 - z0, c, x, y + h / 2 - 0.25, (z0 + z1) / 2), B(ep + 0.12, 0.09, z1 - z0 + 0.04, APPUI, x, y + h + 0.045, (z0 + z1) / 2)); boite(x - ep / 2, z0, x + ep / 2, z1, false, h + 0.09); plan.push({ t: 'b', x0: x - ep / 2, z0, x1: x + ep / 2, z1 }); };
    // un portillon fermé dans un muret (le long de x) : planches (bois) ou barreaux (fer)
    const portillon = (x, z, l, genre, c, h = 1.1) => {
      const y = ys(x, z);
      if (genre === 'bois') { H.G.push(bois(B(l - 0.5, h - 0.1, 0.05, c, x, y + 0.05 + (h - 0.1) / 2, z), c)); for (const yy of [0.3, h - 0.25]) H.D.push(bois(B(l - 0.56, 0.1, 0.08, '#4a3324', x, y + yy, z), '#4a3324')); }
      else { for (const yy of [0.12, h - 0.06]) H.G.push(B(l - 0.5, 0.05, 0.04, c, x, y + yy, z)); for (let u = -l / 2 + 0.32; u < l / 2 - 0.28; u += 0.12) H.D.push(B(0.022, h - 0.12, 0.022, c, x + u, y + 0.1 + (h - 0.12) / 2, z), C(0, 0.026, 0.09, 4, c, x + u, y + h + 0.02, z, 'y', Math.PI / 4)); }
    };
    // le perron : des marches du sol au seuil (le rez-de-chaussée est à la hauteur du coin le plus haut)
    const perron = (x, zf, y0, l = 1.7) => { const yb = ys(x, zf + 0.6), n = Math.max(1, Math.ceil((y0 - yb) / 0.17)); for (let k = 0; k < n; k++) H.G.push(B(l, (y0 - yb + 0.3) * (n - k) / n, 0.3, '#cbbf9f', x, yb - 0.3 + (y0 - yb + 0.3) * (n - k) / n / 2, zf + 0.15 + k * 0.3)); };
    // le sol d'une maison : la hauteur de son coin le plus haut ; ce dont ses murs descendent
    const assise = (x, z, w, d) => { const zn = Math.max(z - d / 2, ZF + 0.8), hs = [[-1, zn], [1, zn], [-1, z + d / 2], [1, z + d / 2], [0, z + d / 2]].map(([sx, zz]) => ys(x + sx * w / 2, zz)); const y = Math.max(...hs) + 0.1; return [y, y - Math.min(...hs) + 0.6]; };
    // derrière une maison, jusqu'à la roche : on ne s'y glisse pas
    const dos = m => boite(m.x0, ZF - 0.5, m.x1, m.z0 + 0.1, true);
    const rangee = (f, w, n, y, porte = -1, t = 'f') => Array.from({ length: n }, (_, i) => ({ f, u: -w / 2 + (i + 0.5) * w / n, y, t: i === porte ? 'p' : t }));
    const FACADE = -270.6; // (le nu des façades, face à la route)
    lieux.coteau.facade = FACADE; lieux.coteau.zr = zr; // (habitants.js : ceux qui y vivent)
    const maisons = lieux.coteau.maisons = [];
    const COUL_BOITES = ['#2f5d50', '#8e2a3b', '#2f4a6b', '#3b3f46', '#6b4a30', '#c9c2b0'];
    // devant une maison, au bord du bas-côté : sa boîte aux lettres, sa poubelle (tournées vers la route)
    const courrier = (x, jaune) => { const z = zr(x) - 7.25; boiteAuxLettres(x, z, 0, COUL_BOITES[Math.floor(rr() * COUL_BOITES.length)], ys(x, z)); poubelle(x + 1.15, z - 0.1, 0, jaune, ys(x + 1.15, z - 0.1)); };

    /* -- A. la maison de vigneron (tuffeau, un étage, une lucarne) ; son jardinet clos d'un mur bahut, deux buis */
    {
      const w = 9.6, d = 6.3, x = -63.6, z = FACADE - d / 2, [y, fond] = assise(x, z, w, d);
      const m = poserLogis({ w, d, h: 5.7, mur: TUF, toit: ARD[0], fond, volets: '#7d8fa0', porteC: '#2f4a6b', chem: [[w * 0.32, 0], [-w * 0.32, 0]], luc: [0],
        ouv: [...rangee('S', w, 3, 1.75, 1), ...rangee('S', w, 3, 4.55), { f: 'O', u: 0.4, y: 4.4, t: 'f' }, { f: 'E', u: -0.6, y: 1.75, t: 'f' }] }, x, z, 0, y, 'vigneron');
      maisons.push(m); perron(x, FACADE, y); dos(m);
      const zm = zr(x) - 7.6;
      muret(x - 5.6, x + 5.6, zm, 0.75, TUF, [[x, 1.5]]); portillon(x, zm, 1.5, 'fer', FER, 1.25);
      muretZ(x - 5.6, FACADE + 0.2, zm, 0.75, TUF); muretZ(x + 5.6, FACADE + 0.2, zm, 0.75, TUF);
      for (const s of [-1, 1]) { const bx = x + s * 2.6, bz = FACADE + 1.3, by = ys(bx, bz); H.G.push(feuillage(S(0.45, BUIS, bx, by + 0.45, bz, 1, 0.95, 1, 1), BUIS)); boite(bx - 0.4, bz - 0.4, bx + 0.4, bz + 0.4); }
      nappe(x - 0.7, FACADE + 0.4, x + 0.7, zr(x) - 3.6, PAVE, T.paves, 0.035);
      courrier(x + 2.3, false);
    }
    /* -- la cour des caves : deux portails dans la roche, le vieux pressoir, des barriques, un banc */
    {
      const x0 = -57.2, x1 = -47.4, zv = zr(-52) - 3.6;
      cour(x0, ZF + 0.7, x1, zv);
      // (27/12/2026) la première s'ouvre : caves.js bâtit son portail et sa galerie ; ici, sa plaque et son ombre
      { const x = -54.9, y = ys(x, ZF + 1.2); lieux.coteau.visite = { x, y, front: ZF }; atlas.poser(128, 48, CAVE, 0.8, 0.3, x, y + 3.62, ZF + 1.075, 0); contact.jupe(x - 2.15, ZF, x + 2.15, ZF + 1.0, 0.7, 0.4, y + 0.07); }
      cave(-50.0, 1.9, { h: 1.85, c: BOIS2, jour: 1.9 });
      // le pressoir à vis : sa maie de pierre, sa cage de douelles, la vis et sa barre
      { const px = -55.4, pz = -272.9, y = ys(px, pz); H.G.push(C(1.0, 1.05, 0.34, 12, PIERRE, px, y + 0.17, pz), bois(C(0.74, 0.74, 0.85, 12, '#7a5a3c', px, y + 0.77, pz), '#7a5a3c'), C(0.06, 0.06, 1.5, 6, FER, px, y + 1.6, pz), B(1.7, 0.08, 0.1, FER, px, y + 2.1, pz, 0.5)); for (const yy of [0.5, 1.05]) H.D.push(C(0.76, 0.76, 0.05, 12, '#3a3a3e', px, y + yy, pz, 'y', 0, 0)); boite(px - 1.0, pz - 1.0, px + 1.0, pz + 1.0); contact.tache(px, pz, 1.4, 1.4, 0.35, y + 0.07); }
      barrique(-52.2, ZF + 1.75, ys(-52.2, ZF + 1.75)); barrique(-51.55, ZF + 1.55, ys(-51.55, ZF + 1.55)); barrique(-48.3, ZF + 1.6, ys(-48.3, ZF + 1.6), true, 0.3);
      garees.push([-52.2, zr(-52.2) - 9.4, Math.PI / 2 + 0.06, '#d8cfa6', ys(-52.2, zr(-52.2) - 9.4) + 0.04]);
    }
    /* -- B. la longère adossée au rocher (moellons, basse) : sa treille, son bûcher ; sa cheminée sort du coteau */
    {
      const w = 11.6, d = ZF - 0.4 - FACADE, x = -41.0, z = FACADE - (FACADE - (ZF - 0.4)) / 2, dd = Math.abs(d), [y, fond] = assise(x, z, w, dd);
      const m = poserLogis({ w, d: dd, h: 3.25, ht: 2.5, mur: MOELLONS[1], toit: ARD[1], fond, volets: '#7a8f6a', porteC: '#5b3a2a', chem: [[-w * 0.3, 0.6]], luc: [2.9],
        ouv: [...rangee('S', w, 4, 1.7, 1), { f: 'O', u: -0.4, y: 1.7, t: 'f' }] }, x, z, 0, y, 'longere');
      maisons.push(m); perron(x - w / 8, FACADE, y);
      // la cheminée du fond, creusée dans la roche : sa souche sort de l'herbe, en haut
      { const cx = x + 3.4, cz = ZF - 2.4, cy = ys(cx, cz); H.G.push(B(0.8, 1.9, 0.66, APPUI, cx, cy + 0.75, cz), B(0.94, 0.1, 0.8, PIERRE, cx, cy + 1.75, cz)); H.D.push(souche(B(0.16, 0.3, 0.16, '#9a5a3e', cx - 0.17, cy + 1.95, cz)), B(0.16, 0.3, 0.16, '#9a5a3e', cx + 0.17, cy + 1.95, cz)); H.LO.push(B(0.8, 1.9, 0.66, APPUI, cx, cy + 0.75, cz)); boite(cx - 0.45, cz - 0.4, cx + 0.45, cz + 0.4); lieux.coteau.souche = { x: cx, y: cy + 2.1, z: cz }; }
      // la treille : le cep, le fil de fer, le cordon de vieux bois (nu en décembre)
      { const xt = x + 0.2, zt = FACADE + 0.08; H.D.push(C(0.05, 0.08, 2.5, 5, '#5e4a36', xt, y + 1.25, zt), B(w - 1.2, 0.02, 0.02, '#3a3a3e', x, y + 2.62, zt + 0.02), teinter(B(w - 2.4, 0.07, 0.07, '#5e4a36', x + 0.3, y + 2.55, zt), '#5e4a36', T.ecorce)); for (let k = 0; k < 9; k++) H.D.push(teinter(B(0.03, 0.3 + 0.3 * rr(), 0.03, '#6e5a44', x - w / 2 + 1.6 + k * (w - 2.6) / 9, y + 2.75, zt + 0.02, 0), '#6e5a44', T.ecorce)); }
      cour(x - w / 2 - 0.2, FACADE + 0.05, x + w / 2 + 0.2, zr(x) - 3.6, GRAV2);
      bucher(x + 3.9, FACADE + 0.42, 2.6, 1, ys(x + 3.9, FACADE + 0.42));
      // deux pots de terre cuite de part et d'autre de la porte, un banc de pierre sous une fenêtre
      for (const s of [-1, 1]) { const px = x - w / 8 + s * 1.15, pz = FACADE + 0.45, py = ys(px, pz); H.D.push(C(0.2, 0.15, 0.34, 8, '#9a5a3e', px, py + 0.17, pz), feuillage(S(0.24, BUIS, px, py + 0.5, pz, 1, 0.9, 1), BUIS)); }
      { const bx = x - 3.6, by = ys(bx, FACADE + 0.45); H.G.push(B(1.6, 0.4, 0.42, PIERRE, bx, by + 0.2, FACADE + 0.45), B(1.7, 0.06, 0.48, APPUI, bx, by + 0.43, FACADE + 0.45)); boite(bx - 0.85, FACADE + 0.2, bx + 0.85, FACADE + 0.7); }
      courrier(x - 5.0, true);
    }
    /* -- une cave seule, le puits devant */
    {
      const x0 = -34.6, x1 = -29.2;
      cour(x0, ZF + 0.7, x1, zr(-32) - 3.6);
      cave(-31.9, 2.2, { c: '#5d4030' });
      const px = -32.6, pz = -270.4, y = ys(px, pz);
      H.G.push(C(0.85, 0.85, 0.85, 12, TUF, px, y + 0.425, pz), C(0.92, 0.92, 0.08, 12, APPUI, px, y + 0.86, pz), C(0.68, 0.68, 0.04, 12, VITRE, px, y + 0.89, pz));
      for (const dx of [-0.72, 0.72]) H.G.push(bois(B(0.1, 1.55, 0.1, BOIS, px + dx, y + 0.9 + 0.775, pz), BOIS));
      H.G.push(bois(B(1.7, 0.1, 0.1, BOIS, px, y + 2.5, pz), BOIS), ...toit(2.0, 1.4, 0.45, ARD[0], px, y + 2.55, pz, false, { mur: BOIS })); H.D.push(C(0.07, 0.07, 1.2, 6, BOIS3, px, y + 2.2, pz, 'x'));
      boite(px - 0.9, pz - 0.9, px + 0.9, pz + 0.9); contact.tache(px, pz, 1.3, 1.3, 0.35, y + 0.07);
    }
    /* -- C. la maison enduite (un étage), son jardin de devant derrière un muret de moellons, un fruitier */
    {
      const w = 8.6, d = 6.3, x = -23.4, z = FACADE - d / 2, [y, fond] = assise(x, z, w, d);
      const m = poserLogis({ w, d, h: 5.9, mur: ENDUITS[1], toit: ARD[2], fond, volets: '#7a2a24', porteC: '#4a3324', chem: [[w * 0.3, 0]],
        ouv: [...rangee('S', w, 3, 1.75, 0), ...rangee('S', w, 3, 4.55), { f: 'E', u: 0.3, y: 4.5, t: 'f' }, { f: 'O', u: 0.5, y: 1.75, t: 'o' }] }, x, z, 0, y, 'enduite');
      maisons.push(m); perron(x - w / 3, FACADE, y); dos(m);
      const zm = zr(x) - 7.6;
      muret(x - 5.4, x + 5.4, zm, 0.95, MOELLONS[0], [[x - w / 3, 1.3]]); portillon(x - w / 3, zm, 1.3, 'bois', '#7a2a24');
      muretZ(x - 5.4, FACADE + 0.2, zm, 0.95, MOELLONS[0]); muretZ(x + 5.4, FACADE + 0.2, zm, 0.95, MOELLONS[0]);
      nappe(x - w / 3 - 0.6, FACADE + 0.4, x - w / 3 + 0.6, zr(x) - 3.6, GRAV, T.gravier, 0.035);
      arbre('fruitier', x + 2.6, FACADE + 2.0, 4.6, 1.6);
      courrier(x - w / 3 + 1.9, false);
    }
    /* -- le potager du coteau : ses planches, sa cabane, une cave basse au fond ; derrière une clôture de châtaignier */
    {
      const x0 = -16.6, x1 = -9.4, zc = zr(-13) - 7.6;
      cave(-12.6, 1.6, { h: 1.75, c: BOIS2 });
      // la clôture de piquets (une ganivelle) : une lisse, des piquets serrés
      for (let x = x0; x < x1 - 0.05; x += 2.4) { const xb = Math.min(x1, x + 2.4), y = Math.max(ys(x, zc), ys(xb, zc)); H.G.push(bois(B(xb - x, 0.9, 0.05, BOIS3, (x + xb) / 2, y + 0.5, zc), BOIS3)); for (let u = x + 0.1; u < xb; u += 0.22) H.D.push(bois(B(0.04, 0.24, 0.04, BOIS3, u, y + 1.05, zc), BOIS3)); }
      boite(x0, zc - 0.15, x1, zc + 0.15, false, 1.05); // (la ganivelle : on l'enjambe)
      for (const xx of [x0, x1]) { const y = ys(xx, zc); H.G.push(bois(B(0.06, 0.95, zc - ZF - 0.8, BOIS3, xx, y + 0.5, (zc + ZF + 0.8) / 2), BOIS3)); boite(xx - 0.15, ZF + 0.8, xx + 0.15, zc, false, 1.0); }
      for (const [k, xx] of [[0, -15.3], [1, -13.1]]) {
        const zz = zc - 3.0, y = ys(xx, zz);
        H.G.push(bois(B(1.4, 0.3, 3.4, BOIS, xx, y + 0.13, zz), BOIS), B(1.28, 0.04, 3.28, TERRE, xx, y + 0.29, zz));
        for (let i = 0; i < 8; i++) H.D.push(k ? feuillage(B(0.05, 0.36, 0.05, '#7f9a3e', xx + (i % 2 ? 0.3 : -0.3), y + 0.48, zz - 1.4 + i * 0.4), '#7f9a3e') : feuillage(S(0.17, '#5d7a3a', xx + (i % 2 ? 0.3 : -0.3), y + 0.4, zz - 1.4 + i * 0.4, 1, 0.8, 1), '#5d7a3a'));
        boite(xx - 0.7, zz - 1.7, xx + 0.7, zz + 1.7);
      }
      // la cabane à outils, en planches, son toit d'une pente
      { const cx = -10.6, cz = ZF + 2.4, y = Math.max(ys(cx - 0.9, cz), ys(cx + 0.9, cz)); H.G.push(bois(B(1.8, 2.0, 1.6, '#7d6b55', cx, y + 0.9, cz), '#7d6b55'), ...plaque4([[cx - 1.05, y + 2.25, cz - 0.95], [cx + 1.05, y + 2.25, cz - 0.95], [cx + 1.05, y + 1.95, cz + 1.0], [cx - 1.05, y + 1.95, cz + 1.0]], 0.07, ARD[1], T.ardoise)); H.D.push(bois(B(0.7, 1.7, 0.04, BOIS2, cx - 0.2, y + 0.87, cz + 0.81), BOIS2)); boite(cx - 0.9, cz - 0.8, cx + 0.9, cz + 0.8); }
    }
    /* -- la ferme du bout : la longère (moellons, deux lucarnes), la grange (sa grande porte), la cour, le tilleul */
    {
      const w = 13.2, d = 6.3, x = -0.9, z = FACADE - d / 2, [y, fond] = assise(x, z, w, d);
      const m = poserLogis({ w, d, h: 3.5, ht: 3.0, mur: MOELLONS[2], toit: ARD[0], fond, volets: '#5d7d8f', porteC: '#2f5d50', chem: [[-w * 0.36, 0], [w * 0.2, 0]], luc: [-3.3, 3.3],
        ouv: [...rangee('S', w, 4, 1.7, 2), { f: 'O', u: 0.2, y: 1.7, t: 'f' }, { f: 'O', u: 0.2, y: 4.3, t: 'o' }] }, x, z, 0, y, 'ferme');
      maisons.push(m); perron(x + w / 8, FACADE, y); dos(m);
      const wg = 8.4, dg = 6.9, xg = 11.3, zg = FACADE - dg / 2 + 0.3, [yg, fg] = assise(xg, zg, wg, dg);
      const g = poserLogis({ w: wg, d: dg, h: 5.0, ht: 3.4, mur: MOELLONS[0], toit: ARD[1], fond: fg, socle: false, ouv: [{ f: 'S', u: -0.6, t: 'G', l: 3.1, h: 3.5 }, { f: 'S', u: 3.0, y: 4.0, t: 'o' }, { f: 'O', u: 0, y: 3.9, t: 'o' }] }, xg, zg, 0, yg, 'grange');
      maisons.push(g); dos(g);
      cour(x - w / 2 - 0.4, FACADE + 0.35, xg + wg / 2 + 0.4, zr(2) - 3.6);
      // devant la grange : une vieille charrette (plateau, ridelles, deux roues, les brancards), des bottes de paille
      { const cx = 14.4, cz = FACADE + 2.6, cy = ys(cx, cz); H.G.push(bois(B(1.5, 0.12, 2.6, BOIS, cx, cy + 0.82, cz), BOIS)); for (const s of [-1, 1]) { H.G.push(bois(B(0.06, 0.45, 2.6, BOIS3, cx + s * 0.75, cy + 1.08, cz), BOIS3), C(0.5, 0.5, 0.08, 12, BOIS2, cx + s * 0.86, cy + 0.5, cz + 0.3, 'x')); H.D.push(bois(B(0.06, 0.06, 1.6, BOIS3, cx + s * 0.4, cy + 0.66, cz + 2.0), BOIS3)); } boite(cx - 0.95, cz - 1.3, cx + 0.95, cz + 1.4); contact.tache(cx, cz, 1.3, 1.7, 0.3, cy + 0.07); }
      for (const [bx, bz, r] of [[7.6, FACADE + 0.75, 0], [8.5, FACADE + 0.8, 0.2]]) { const by = ys(bx, bz); H.G.push(C(0.6, 0.6, 1.1, 10, '#d6b058', bx, by + 0.6, bz, 'x', r)); boite(bx - 0.6, bz - 0.6, bx + 0.6, bz + 0.6); }
      barrique(5.9, FACADE + 0.55, ys(5.9, FACADE + 0.55));
      arbre('tilleul', -9.2, FACADE + 2.6, 8.5, 2.6);
      garees.push([1.6, zr(1.6) - 5.7, Math.PI / 2, '#5c6f8a', ys(1.6, zr(1.6) - 5.7) + 0.04]);
      courrier(-5.6, true);
    }
    /* -- au bout, à l'est : le calvaire (un fût de tuffeau, sa croix de fer) et un vieux fruitier ; à l'ouest, un noyer */
    {
      const cx = 19.4, cz = zr(19.4) - 8.2, y = ys(cx, cz);
      H.G.push(B(1.3, 0.3, 1.3, PIERRE, cx, y + 0.15, cz), B(0.9, 0.3, 0.9, PIERRE, cx, y + 0.45, cz), B(0.42, 1.9, 0.42, TUF, cx, y + 1.55, cz), B(0.56, 0.1, 0.56, APPUI, cx, y + 2.55, cz), B(0.07, 1.15, 0.07, FER, cx, y + 3.17, cz), B(0.62, 0.07, 0.07, FER, cx, y + 3.38, cz));
      boite(cx - 0.7, cz - 0.7, cx + 0.7, cz + 0.7); contact.jupe(cx - 0.65, cz - 0.65, cx + 0.65, cz + 0.65, 0.5, 0.35, y + 0.07);
      arbre('fruitier', 18.4, FACADE + 0.6, 5.2, 1.8);
    }
    // (24/12/2026, les coins vides) dans la cour des caves, contre le pignon de la maison de vigneron : une brouette ; au
    // pied de la cave seule : des fagots de sarments, liés ; contre la grange : deux pots de lait
    {
      const bx = -57.7, bz = FACADE - 0.4, y = ys(bx, bz);
      H.G.push(B(0.6, 0.24, 0.95, '#4a6b5a', bx, y + 0.5, bz), C(0.18, 0.18, 0.08, 10, '#1d1d1d', bx, y + 0.18, bz - 0.62, 'x'), bois(B(0.04, 0.04, 0.6, BOIS, bx - 0.24, y + 0.52, bz + 0.75), BOIS), bois(B(0.04, 0.04, 0.6, BOIS, bx + 0.24, y + 0.52, bz + 0.75), BOIS));
      H.D.push(B(0.04, 0.4, 0.04, FER, bx - 0.22, y + 0.2, bz + 0.4), B(0.04, 0.4, 0.04, FER, bx + 0.22, y + 0.2, bz + 0.4));
      boite(bx - 0.32, bz - 0.7, bx + 0.32, bz + 0.6, false, 0.64); contact.tache(bx, bz, 0.6, 1.2, 0.28, y + 0.07);
      const fx = -29.62, fz = ZF + 1.15, fy = ys(fx, fz);
      for (const [dx, dy, dz, r0] of [[0, 0.16, 0, 0.16], [0, 0.16, 0.34, 0.15], [0, 0.44, 0.17, 0.15]]) { H.G.push(bois(C(r0, r0, 1.1, 7, '#7a6248', fx + dx, fy + dy, fz + dz, 'x'), '#7a6248')); H.D.push(C(r0 + 0.012, r0 + 0.012, 0.04, 7, '#c9a55a', fx + dx - 0.3, fy + dy, fz + dz, 'x', 0, 0), C(r0 + 0.012, r0 + 0.012, 0.04, 7, '#c9a55a', fx + dx + 0.3, fy + dy, fz + dz, 'x', 0, 0)); }
      boite(fx - 0.58, fz - 0.2, fx + 0.58, fz + 0.54, false, 0.62); contact.tache(fx, fz + 0.17, 1.2, 0.8, 0.28, fy + 0.07);
      for (const [px, pz] of [[15.0, FACADE + 0.62], [15.32, FACADE + 0.95]]) { const py = ys(px, pz); H.G.push(C(0.1, 0.15, 0.42, 8, '#9aa1a8', px, py + 0.21, pz), C(0.07, 0.1, 0.12, 8, '#9aa1a8', px, py + 0.48, pz)); }
      boite(14.8, FACADE + 0.42, 15.5, FACADE + 1.15, false, 0.56);
    }
    // les panneaux du lieu-dit, aux deux bouts, tournés vers qui arrive (un poteau chacun, renversable)
    for (const [x, rot] of [[-77.5, -Math.PI / 2], [21.8, Math.PI / 2]]) {
      const z = zr(x) - 4.7, y = ys(x, z), it = neuf5(renversable('panneau', x, z));
      atlas.poser(256, 64, LIEU_DIT, 1.5, 0.375, x + Math.sin(rot) * 0.03, y + 1.85, z, rot); it.face(atlas.dernier);
      H.G.push(...it.geos(B(0.06, 2.05, 0.06, '#8d9196', x, y + 1.02, z), B(0.03, 0.4, 1.52, '#8d9196', x, y + 1.85, z)));
      boite(x - 0.12, z - 0.12, x + 0.12, z + 0.12, false, 0, it);
    }
    // la ligne électrique : quatre poteaux de bois sur le bas-côté, côté colline ; à chacun une lanterne au-dessus de la
    // route ; le branchement de chaque maison, sous sa corniche (un poteau renversé emporte ses travées : it.fils)
    {
      const XP = [-74.6, -46.2, -17.6, 6.4], PO = XP.map(x => {
        const z = zr(x) - 5.5, y = ys(x, z), it = neuf5(renversable('poteau', x, z));
        H.G.push(...it.geos(C(0.1, 0.14, 8.6, 6, '#6e5a44', x, y + 4.3, z), B(0.1, 0.1, 1.5, '#5e4a36', x, y + 8.0, z)));
        for (const dz of [-0.6, 0, 0.6]) H.D.push(...it.geos(C(0.035, 0.05, 0.16, 6, '#e8e4dc', x, y + 8.13, z + dz)));
        H.G.push(...it.geos(B(0.06, 0.06, 1.5, ANTH, x, y + 6.36, z + 0.75), B(0.42, 0.08, 0.42, '#2d2d33', x, y + 6.34, z + 1.5), teinter(B(0.32, 0.2, 0.32, LAMPE, x, y + 6.2, z + 1.5), LAMPE, T.lampe)));
        boite(x - 0.15, z - 0.15, x + 0.15, z + 0.15, false, 0, it);
        flaques.push([x, z + 1.6, 5.5, [it]]);
        return { it, x, y, z };
      });
      for (let i = 1; i < PO.length; i++) { const A = PO[i - 1], Bq = PO[i], i0 = H.F.length / 3; for (const dz of [-0.6, 0, 0.6]) fil([A.x, A.y + 8.2, A.z + dz], [Bq.x, Bq.y + 8.2, Bq.z + dz], 0.6, 10); const t = { m: null, i0, n: 60, bas: 0 }; A.it.fils.push(t); Bq.it.fils.push(t); }
      for (const m of maisons) {
        const P = PO.reduce((b, p) => (Math.abs(p.x - m.x) < Math.abs(b.x - m.x) ? p : b)), xa = m.x + Math.sign(P.x - m.x || 1) * Math.min(m.w / 2 - 0.5, 2.2), ya = m.y + m.h - 0.5;
        H.D.push(B(0.05, 0.05, 0.3, ANTH, xa, ya, m.z1 + 0.09), C(0.03, 0.04, 0.1, 6, '#e8e4dc', xa, ya + 0.06, m.z1 + 0.18));
        P.it.fils.push(fil([P.x, P.y + 7.5, P.z - 0.1], [xa, ya + 0.08, m.z1 + 0.18], 0.3, 8));
      }
      H.poteaux = PO.map(p => p.it); lieux.coteau.poteaux = PO.map(p => ({ x: p.x, z: p.z }));
    }
    plan.push({ t: 'l', pts: [[COTEAU.x0 + 6, ZF + 0.6], [COTEAU.x1 - 6, ZF + 0.6]], c: '#b9ad94', w: 1.6 });
  }

  /* ================================================================ Le Clos des Varennes
     Sur le plat (y = 0) : la rue d'axe x = CLOS.x, de la route de la Garenne (z0) à sa raquette ; les lots de part et
     d'autre. Chaque pavillon tourne sa façade vers la rue ; devant son garage, sa place de stationnement ouverte sur la
     rue (les voitures qu'on y prend) ; le reste du terrain est clos. */
  function clos() {
    H = hameau(NOMS.clos); lieux.clos.h = H;
    const L = CLOS, X = L.x, RQ = L.raquette, XE = X + L.demi + 1.5, XO = X - L.demi - 1.5; // (XE, XO : le nu des clôtures, derrière les trottoirs)
    // un sol à plat (son dessus à dy : relief.js, dalle ; les pieds et les roues s'y posent)
    const sole = (x0, z0, x1, z1, c, dy = 0.04, ty) => { const g = B(x1 - x0, 0.06, z1 - z0, c, (x0 + x1) / 2, dy - 0.03, (z0 + z1) / 2); H.S.push(ty === undefined ? g : teinter(g, c, ty)); dalle([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], dy); sansHerbe(x0, z0, x1, z1, 0.15); };
    const bordure = (x0, z0, x1, z1) => { H.S.push(B(Math.abs(x1 - x0) + 0.14, 0.15, Math.abs(z1 - z0) + 0.14, BORD, (x0 + x1) / 2, 0.055, (z0 + z1) / 2)); };
    /* -- la rue : la chaussée (elle recouvre la ligne de rive de la route de la Garenne, ouverte), les arrondis de la
       bouche, le cédez-le-passage ; les trottoirs et leur bordure ; la raquette (un octogone) et sa bordure */
    const zB = L.z0 + 0.4; // (jusque sur la ligne de rive)
    sole(X - L.demi, L.z1 - 1.2, X + L.demi, zB, ENR, 0.04, T.enrobe);
    {
      const at = new Atelier(), ra = 2.6, y = 0.04;
      for (const s of [-1, 1]) {
        const xc = X + s * (L.demi + ra), zc = L.z0 - ra, P0 = [X + s * L.demi, y, L.z0], arc = Array.from({ length: 7 }, (_, k) => { const a = k / 6 * Math.PI / 2; return [xc - s * ra * Math.cos(a), y, zc + ra * Math.sin(a)]; });
        for (let k = 0; k < 6; k++) at.tri(P0, arc[k], arc[k + 1], ENR, T.enrobe, [0, 1, 0]);
        at.quad([X + s * L.demi, y, L.z0], [X + s * (L.demi + ra), y, L.z0], [X + s * (L.demi + ra), y, zB], [X + s * L.demi, y, zB], ENR, T.enrobe, [0, 1, 0]);
        dalle([[X + s * L.demi, L.z0 - ra], [X + s * (L.demi + ra), L.z0 - ra * 0.3], [X + s * (L.demi + ra), zB], [X + s * L.demi, zB]], y);
        sansHerbe(X + s * L.demi, L.z0 - ra, X + s * (L.demi + ra), zB, 0.2);
      }
      for (let k = 0; k < 6; k++) at.quad(...[[0, 0], [0.5, 0], [0.5, 0.3], [0, 0.3]].map(([a, b]) => [X - L.demi + 0.3 + k * 0.82 + a, y + 0.006, L.z0 - 0.75 + b]), LIGNE, T.peinture, [0, 1, 0]);
      // la raquette
      const P8 = Array.from({ length: 8 }, (_, k) => { const a = (k + 0.5) / 8 * Math.PI * 2; return [RQ.x + Math.cos(a) * RQ.r, y, RQ.z + Math.sin(a) * RQ.r]; });
      at.poly(P8, ENR, T.enrobe, [0, 1, 0]);
      const c8 = RQ.r * Math.cos(Math.PI / 8), s8 = RQ.r * Math.sin(Math.PI / 8);
      dalle([[RQ.x - c8, RQ.z - s8], [RQ.x + c8, RQ.z - s8], [RQ.x + c8, RQ.z + s8], [RQ.x - c8, RQ.z + s8]], y);
      for (const dz of [1, -1]) dalle([[RQ.x - c8, RQ.z + dz * s8], [RQ.x + c8, RQ.z + dz * s8], [RQ.x + s8, RQ.z + dz * c8], [RQ.x - s8, RQ.z + dz * c8]], y);
      sansHerbe(RQ.x - RQ.r, RQ.z - RQ.r, RQ.x + RQ.r, RQ.z + RQ.r, 0.3);
      H.S.push(...at.geos());
      // sa bordure (ouverte à la rue, au sud, et aux deux entrées des lots du fond, à l'est et à l'ouest)
      for (let k = 0; k < 8; k++) {
        if (k === 1 || k === 7 || k === 3 || k === 5) continue; // (k = 5 : le nord, la rue des Merisiers ; k = 1 : le sud, la rue ; 7 et 3 : l'est et l'ouest... les entrées charretières)
        const A = P8[k], Bq = P8[(k + 1) % 8], l = Math.hypot(Bq[0] - A[0], Bq[2] - A[2]);
        H.S.push(B(l, 0.15, 0.16, BORD, (A[0] + Bq[0]) / 2, 0.055, (A[2] + Bq[2]) / 2, -Math.atan2(Bq[2] - A[2], Bq[0] - A[0])));
      }
    }
    plan.push({ t: 'l', pts: [[X, L.z0 + 3], [X, RQ.z]], c: '#5d6068', w: 5.2 }, { t: 'o', x: RQ.x, z: RQ.z, r: RQ.r / 2, c: '#5d6068', w: RQ.r });
    reseau.push([[X, -125], [X, -140], [X, -152], [X, RQ.z + 0.5]]);
    lieux.clos.rue = { x: X, z0: L.z0, z1: L.z1, demi: L.demi, raquette: { ...RQ } };

    // les lots : cote (1 à l'est, -1 à l'ouest), de z0 (le nord) à z1 (le sud) le long de la rue, xf la clôture de devant,
    // P la profondeur du terrain. Dans le repère d'un lot : u le long de la rue, depuis son bord sud vers le nord ; v
    // depuis la clôture de devant vers le fond.
    const lot = (cote, z0, z1, xf, P) => {
      const s = cote, rot = -s * Math.PI / 2, larg = z1 - z0;
      const W = (u, v) => [xf + s * v, z1 - u];
      const R4 = (u0, u1, v0, v1) => { const [xa, za] = W(u0, v0), [xb, zb] = W(u1, v1); return [Math.min(xa, xb), Math.min(za, zb), Math.max(xa, xb), Math.max(za, zb)]; };
      const bte = (u0, u1, v0, v1, haut = false, h = 0) => boite(...R4(u0, u1, v0, v1), haut, h);
      const bloc = (u0, u1, v0, v1, y0, y1, c, dest = H.G, ty) => { const [xa, za, xb, zb] = R4(u0, u1, v0, v1), g = B(xb - xa, y1 - y0, zb - za, c, (xa + xb) / 2, (y0 + y1) / 2, (za + zb) / 2); dest.push(ty === undefined ? g : teinter(g, c, ty)); return g; };
      const sol2 = (u0, u1, v0, v1, c, dy, ty) => sole(...R4(u0, u1, v0, v1), c, dy, ty);
      // une haie taillée (thuya, laurier) ; un muret enduit et son chaperon ; des lames sur le muret, entre des poteaux
      const haie = (u0, u1, v0, v1, h = 1.6, c = HAIE) => { bloc(u0, u1, v0, v1, 0, h - 0.22, c, H.G, T.feuillage); { const [xa, za, xb, zb] = R4(u0, u1, v0, v1), r = 0.11; H.G.push(feuillage(B(xb - xa - 2 * r, 0.22, zb - za - 2 * r, c, (xa + xb) / 2, h - 0.11, (za + zb) / 2), c)); } bte(u0, u1, v0, v1); const [xa, za, xb, zb] = R4(u0, u1, v0, v1); plan.push({ t: 'r', x0: xa, z0: za, x1: xb, z1: zb, c: '#5f7a45' }); sansHerbe(xa, za, xb, zb, 0.1); };
      // (bas : on l'enjambe, saut.js ; pas sous des lames)
      const muret = (u0, u1, v0, v1, h, c, bas = h <= 1.0, chap = '#cfc3a8') => { bloc(u0, u1, v0, v1, 0, h, c); const [xa, za, xb, zb] = R4(u0, u1, v0, v1); H.G.push(B(xb - xa + 0.06, 0.06, zb - za + 0.06, chap, (xa + xb) / 2, h + 0.03, (za + zb) / 2)); bte(u0, u1, v0, v1, false, bas ? h + 0.06 : 0); sansHerbe(xa, za, xb, zb, 0.1); contact.jupe(xa, za, xb, zb, 0.5, 0.3); };
      const lames = (u0, u1, v0, v1, h, c, y0 = 0) => { const clair = c === '#dfe1e0'; bloc(u0, u1, v0, v1, y0 + 0.04, y0 + h, c, H.G, c === ANTH || clair ? T.lisse : T.bois); const n = Math.max(1, Math.round(Math.max(Math.abs(u1 - u0), Math.abs(v1 - v0)) / 1.9)); for (let k = 0; k <= n; k++) { const t = k / n, [x, z] = W(u0 + (u1 - u0) * t, (v0 + v1) / 2); H.G.push(B(0.09, y0 + h + 0.08, 0.09, clair ? '#c9ccd1' : ANTH, x, (y0 + h + 0.08) / 2, z)); } };
      const vie = {}; lieux.clos.vie.push(vie); // (habitants.js : devant le garage, la boîte aux lettres, les bacs)
      return { s, rot, W, R4, bte, bloc, sol2, haie, muret, lames, larg, z0, z1, xf, P, vie };
    };
    // le devant d'un lot : la clôture le long de la rue (st), ouverte devant le garage (de ug0 à ug1 : la place de
    // stationnement, jusqu'à la façade, à F), son portillon fermé (en up) ; les retours qui séparent la place du jardin
    // (deux : des deux côtés)
    const devant = (Lt, F, [ug0, ug1], up, st, deux = false) => {
      const { W, muret, haie, lames, sol2, bte } = Lt, e = st.genre === 'haie' ? (st.ep || 0.7) : 0.2, fin = Lt.larg - 0.1;
      const segs = up < ug0 ? [[0.1, up - 0.6], [up + 0.6, ug0], [ug1, fin]] : [[0.1, ug0], [ug1, up - 0.6], [up + 0.6, fin]];
      for (const [a, b] of segs) {
        if (b - a < 0.2) continue;
        if (st.genre === 'haie') haie(a, b, 0, e, st.h || 1.5, st.c || HAIE);
        else { muret(a, b, 0, e, st.h, st.c, !st.lames && st.h <= 1.0); if (st.lames) lames(a, b, e / 2 - 0.03, e / 2 + 0.03, st.lames, st.cl || ANTH, st.h); }
      }
      // les piliers du portillon, son vantail
      for (const u of [up - 0.6, up + 0.6]) { const [x, z] = W(u, e / 2); H.G.push(B(0.3, 1.45, 0.3, st.cp || st.c || NEUFS[0], x, 0.725, z), B(0.38, 0.06, 0.38, '#cfc3a8', x, 1.48, z)); }
      { const [x, z] = W(up, e / 2); H.G.push(B(0.05, 1.15, 0.96, st.cg || ANTH, x, 0.66, z)); for (const yy of [0.35, 0.95]) H.D.push(B(0.07, 0.05, 0.96, '#c9ccd1', x, yy, z)); bte(up - 0.75, up + 0.75, 0, Math.max(e, 0.3)); }
      // la place de stationnement, du trottoir à la porte du garage ; l'allée du portillon à la porte
      sol2(ug0, ug1, -0.02, F - 0.05, st.sol || PAVE, 0.05, st.solT);
      Lt.vie.portillon = W(up, -1.25); Lt.vie.garage = W((ug0 + ug1) / 2, F - 0.75); Lt.vie.place = W((ug0 + ug1) / 2, (F - 0.05) / 2); Lt.vie.rue = W((ug0 + ug1) / 2, -1.0); Lt.vie.cote = Lt.s; // (habitants.js)
      sol2(up - 0.55, up + 0.55, e, F - 0.05, st.allee || '#bdb19b', 0.05);
      const retour = (u0, u1) => { if (st.genre === 'haie') haie(u0 - 0.25, u1 + 0.25, e, F - 0.1, st.h || 1.5, st.c || HAIE); else muret(u0, u1, e, F - 0.1, st.h, st.c); };
      if (up > ug1 || deux) retour(ug1, ug1 + 0.2);
      if (up < ug0 || deux) retour(ug0 - 0.2, ug0);
    };
    // la boîte aux lettres sur son poteau, les bacs (le gris, le jaune), au bord du trottoir (y : son dessus)
    const service = (Lt, u, jaune = true, y = 0.12) => {
      const [bx, bz] = Lt.W(u, -0.32); boiteAuxLettres(bx, bz, Lt.rot, ['#3b3f46', '#e9ecef', '#2f5d50', '#6b4a30'][Math.floor(rr() * 4)], y);
      const [px, pz] = Lt.W(u + 1.0, -0.45); poubelle(px, pz, Lt.rot, false, y, true);
      Lt.vie.boite = Lt.W(u, -0.95); Lt.vie.bac = Lt.W(u + 1.0, -1.2);
      if (jaune) { const [qx, qz] = Lt.W(u + 1.75, -0.45); poubelle(qx, qz, Lt.rot, true, y, true); }
    };
    // la terrasse derrière la maison (ses dalles), sa table et ses chaises ; un abri de jardin ; un trampoline ; un potager
    const terrasse = (Lt, u0, u1, v0, v1, table = true) => {
      Lt.sol2(u0, u1, v0, v1, PAVE, 0.05);
      if (!table) return;
      const [x, z] = Lt.W((u0 + u1) / 2, (v0 + v1) / 2 + 0.3);
      H.G.push(bois(B(1.5, 0.06, 0.9, BOIS_CLAIR, x, 0.8, z), BOIS_CLAIR)); for (const [dx, dz] of [[-0.6, -0.3], [0.6, -0.3], [-0.6, 0.3], [0.6, 0.3]]) H.D.push(B(0.06, 0.74, 0.06, BOIS, x + dx, 0.42, z + dz));
      for (const [dx, dz] of [[-0.5, -0.72], [0.5, -0.72], [-0.5, 0.72], [0.5, 0.72]]) H.D.push(B(0.42, 0.05, 0.42, ANTH, x + dx, 0.47, z + dz), B(0.42, 0.45, 0.04, ANTH, x + dx, 0.72, z + dz + Math.sign(dz) * 0.19), B(0.03, 0.45, 0.4, ANTH, x + dx - 0.19, 0.225, z + dz), B(0.03, 0.45, 0.4, ANTH, x + dx + 0.19, 0.225, z + dz)); /* (01/01/2027 : comme nord.js, les chaises plus près de la table, hors du mur, et leur piètement) */
      boite(x - 0.8, z - 0.5, x + 0.8, z + 0.5);
    };
    const abri = (Lt, u, v, c = '#7d6b55') => {
      const [x, z] = Lt.W(u, v);
      H.G.push(bois(B(2.4, 2.0, 2.0, c, x, 1.0, z), c), ...toit(2.4, 2.0, 0.55, ARD[1], x, 2.0, z, false, { mur: '#7d6b55', egout: 0.18, rive: 0.12, ep: 0.08 }));
      H.D.push(B(0.03, 1.75, 0.8, '#4a3324', x - Lt.s * 1.21, 0.9, z));
      H.LO.push(B(2.4, 2.4, 2.0, c, x, 1.2, z));
      boite(x - 1.2, z - 1.0, x + 1.2, z + 1.0); contact.jupe(x - 1.2, z - 1.0, x + 1.2, z + 1.0, 0.5, 0.3); plan.push({ t: 'b', x0: x - 1.2, z0: z - 1.0, x1: x + 1.2, z1: z + 1.0 }); sansHerbe(x - 1.2, z - 1.0, x + 1.2, z + 1.0, 0.2);
    };
    const trampoline = (Lt, u, v) => {
      const [x, z] = Lt.W(u, v);
      Lt.vie.trampoline = [x, z];
      H.G.push(C(1.5, 1.5, 0.08, 14, '#2f6b8f', x, 0.72, z), C(1.3, 1.3, 0.09, 14, '#1d1d1d', x, 0.725, z));
      for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, px = x + Math.cos(a) * 1.45, pz = z + Math.sin(a) * 1.45; H.D.push(B(0.05, 0.72, 0.05, '#8d9196', px, 0.36, pz), B(0.04, 1.6, 0.04, '#2f6b8f', px, 1.55, pz)); }
      boite(x - 1.5, z - 1.5, x + 1.5, z + 1.5); contact.tache(x, z, 1.7, 1.7, 0.28); sansHerbe(x - 1.4, z - 1.4, x + 1.4, z + 1.4, 0);
    };
    const potager = (Lt, u, v, n = 2) => {
      for (let k = 0; k < n; k++) {
        const [x, z] = Lt.W(u + k * 1.7, v);
        H.G.push(bois(B(2.6, 0.26, 1.2, BOIS_CLAIR, x, 0.13, z), BOIS_CLAIR), B(2.46, 0.03, 1.06, TERRE, x, 0.27, z));
        for (let i = 0; i < 6; i++) H.D.push(k % 2 ? feuillage(B(0.05, 0.34, 0.05, '#7f9a3e', x - 1.0 + i * 0.4, 0.44, z), '#7f9a3e') : feuillage(S(0.16, '#5d7a3a', x - 1.0 + i * 0.4, 0.38, z, 1, 0.8, 1), '#5d7a3a'));
        boite(x - 1.3, z - 0.6, x + 1.3, z + 0.6); sansHerbe(x - 1.3, z - 0.6, x + 1.3, z + 0.6, 0.1);
      }
    };
    // un portique de balançoires
    const balancoire = (Lt, u, v) => { const [x, z] = Lt.W(u, v); for (const s of [-1, 1]) for (const t of [-1, 1]) H.D.push(bois(B(0.08, 2.2, 0.08, BOIS_CLAIR, x + s * 1.2, 1.08, z + t * 0.5), BOIS_CLAIR)); H.G.push(bois(B(2.6, 0.1, 0.1, BOIS_CLAIR, x, 2.15, z), BOIS_CLAIR)); for (const dx of [-0.5, 0.5]) { H.D.push(B(0.42, 0.04, 0.16, '#c8202a', x + dx, 0.55, z)); for (const e of [-0.19, 0.19]) H.D.push(B(0.015, 1.6, 0.015, '#3a3a3e', x + dx + e, 1.35, z)); } boite(x - 1.3, z - 0.6, x + 1.3, z + 0.6); };

    lieux.clos.vie = [];
    const PROF = 20.6, COUL_M = { e1: NEUFS[0], e2: NEUFS[2], e3: '#e9ecef', o2: NEUFS[1], o3: NEUFS[0] };
    const maisons = lieux.clos.maisons = [];
    // un pavillon posé dans son lot : le milieu de sa façade à (u, F) ; rend sa fiche. Dans la maison, le long de la
    // façade, u compte vers le sud à l'est de la rue (uLot = u - uMaison), vers le nord à l'ouest (uLot = u + uMaison).
    const pavillon = (Lt, o, u, F, id) => { const [x, z] = Lt.W(u, F + o.d / 2); const m = poserLogis(o, x, z, Lt.rot, 0, id); if (id) maisons.push(m); sansHerbe(m.x0, m.z0, m.x1, m.z1, 0.4); return m; };
    // les haies d'un lot : au sud et au nord (depuis v, ou rien : la haie du voisin), au fond
    const tour = (Lt, sud, nord, fond = HAIE, h = 1.6) => {
      if (sud !== null) Lt.haie(0, 0.6, sud, Lt.P, h, HAIE);
      if (nord !== null) Lt.haie(Lt.larg - 0.6, Lt.larg, nord, Lt.P, h, HAIE2);
      if (fond) Lt.haie(0, Lt.larg, Lt.P - 0.7, Lt.P, h + 0.2, fond);
    };

    /* -- E1 : un plain-pied, le garage dans le volume ; muret enduit et lames grises */
    {
      const Lt = lot(1, -143.6, -131.9, XE, PROF), F = 5.6, w = 9.4, d = 7.4, uc = 1.1 + w / 2;
      pavillon(Lt, { w, d, h: 2.75, st: 'n', mur: COUL_M.e1, toit: ARD[0], ht: 2.5, porteC: '#2f4a6b', chem: [[-2.2, -1.2]], velux: [[1, -2.6, 0.55]],
        ouv: [{ f: 'S', u: 3.0, t: 'g' }, { f: 'S', u: 0.5, t: 'p' }, { f: 'S', u: -2.6, t: 'f', l: 1.5 }, { f: 'N', u: -2.4, t: 'b' }, { f: 'N', u: 2.3, t: 'f' }, { f: 'O', u: 0.2, t: 'f', l: 0.9 }, { f: 'E', u: 0, t: 'f', l: 0.7, h: 0.7, y: 1.75 }] }, uc, F, 'e1');
      devant(Lt, F, [uc - 4.55, uc - 1.45], uc - 0.5, { h: 0.6, c: COUL_M.e1, lames: 0.85, cl: ANTH, cg: ANTH, sol: PAVE });
      tour(Lt, F + 0.2, 0.3);
      terrasse(Lt, 1.4, 6.4, F + d + 0.05, F + d + 3.2);
      abri(Lt, 9.4, 17.6); potager(Lt, 2.4, 17.4, 2);
      service(Lt, uc + 0.6);
      garees.push([...Lt.W(uc - 3.0, 2.9), -Math.PI / 2, '#8a3a32', 0.05]);
    }
    /* -- E2 : la maison à étage, son garage accolé (un toit bas) ; une haie de thuyas, le portillon blanc */
    {
      const Lt = lot(1, -155.4, -143.6, XE, PROF), F = 6.0, w = 7.4, d = 7.6, uc = 0.6 + w / 2;
      pavillon(Lt, { w, d, h: 5.4, st: 'n', mur: COUL_M.e2, toit: ARD[2], ht: 2.4, porteC: '#7a2a24', volets: null, chem: [[2.0, 1.0]], solaire: [[1, -1.2, 2.8, 0.2, 0.62]],
        ouv: [{ f: 'S', u: -1.9, t: 'p' }, { f: 'S', u: 1.4, t: 'f', l: 1.6 }, { f: 'S', u: -1.9, t: 'f', y: 4.2 }, { f: 'S', u: 1.9, t: 'f', y: 4.2 }, { f: 'N', u: 0, t: 'b', l: 2.8 }, { f: 'N', u: -1.9, t: 'f', y: 4.2 }, { f: 'N', u: 1.9, t: 'f', y: 4.2 }, { f: 'E', u: 0, t: 'f', l: 0.8, y: 4.2 }] }, uc, F, 'e2');
      pavillon(Lt, { w: 3.5, d: 6.0, h: 2.5, st: 'n', mur: COUL_M.e2, toit: ARD[2], ht: 1.0, socle: false, ouv: [{ f: 'S', u: 0, t: 'g', c: '#7a2a24' }] }, 8.0 + 1.75, F, null);
      devant(Lt, F, [8.15, 11.35], uc + 1.9, { genre: 'haie', h: 1.4, c: HAIE, cp: '#e9ecef', cg: '#dfe1e0', sol: ENR, solT: T.enrobe, allee: GRAV });
      tour(Lt, null, null);
      terrasse(Lt, 1.2, 6.6, F + d + 0.05, F + d + 3.4);
      trampoline(Lt, 8.6, 16.2);
      // (24/12/2026) sur la pelouse : un ballon, un tracteur à pédales
      { const [x, z] = Lt.W(5.6, 16.6); H.G.push(S(0.11, '#f2efe6', x, 0.11, z, 1, 1, 1, 1)); const [tx, tz] = Lt.W(4.2, 14.9); H.G.push(B(0.3, 0.2, 0.62, '#3f7a3a', tx, 0.3, tz), B(0.26, 0.12, 0.2, '#2b2d31', tx, 0.46, tz - 0.12)); for (const [dx, dz, r0] of [[-0.17, -0.2, 0.14], [0.17, -0.2, 0.14], [-0.15, 0.22, 0.09], [0.15, 0.22, 0.09]]) H.D.push(C(r0, r0, 0.05, 8, '#1d1d1d', tx + dx, r0, tz + dz, 'x')); }
      service(Lt, 2.6);
    }
    /* -- E3, au fond, sur la raquette : un plain-pied en L (une aile bardée de bois vers le jardin), menuiseries grises */
    {
      const Lt = lot(1, -170.2, -155.4, RQ.x + RQ.r + 1.4, 17.4), F = 6.2, w = 10.4, d = 6.6, uc = 2.4 + w / 2;
      pavillon(Lt, { w, d, h: 2.8, st: 'n', mur: COUL_M.e3, toit: ARD[1], ht: 2.5, menuis: ANTH, porteC: BOIS_CLAIR, garageC: BOIS_CLAIR, chem: [[-3.2, 0.8]], velux: [[1, -3.4, 0.5]],
        ouv: [{ f: 'S', u: 1.1, t: 'g', l: 2.7 }, { f: 'S', u: -1.8, t: 'p', auvent: false }, { f: 'S', u: -4.0, t: 'f', l: 1.0 }, { f: 'S', u: 4.0, t: 'f', l: 1.2 }, { f: 'N', u: 2.8, t: 'b' }, { f: 'E', u: 0, t: 'f' }, { f: 'O', u: 0, t: 'f', l: 1.4 }] }, uc, F, 'e3');
      // l'aile vers le jardin : son pignon et ses murs bardés de bois, une grande baie
      { const m = pavillon(Lt, { w: 4.6, d: 3.6, h: 2.8, st: 'n', mur: BOIS_CLAIR, toit: ARD[1], ht: 2.1, surZ: true, menuis: ANTH, socle: false, ouv: [{ f: 'N', u: 0, t: 'b', l: 2.6, c: ANTH }] }, 2.4 + 2.3, F + d - 0.05, null); void m; }
      Lt.sol2(5.0, 8.0, -1.95, 0, GRAV, 0.05, T.gravier);
      devant(Lt, F, [5.0, 8.0], uc + 1.8, { h: 0.9, c: COUL_M.e3, cg: ANTH, sol: GRAV, solT: T.gravier }, true);
      Lt.haie(0, 0.5, 0, 17.4, 1.6, HAIE2); Lt.haie(0.5, 14.8, 16.7, 17.4, 1.8, HAIE);
      terrasse(Lt, 7.4, 12.4, F + d + 0.05, F + d + 2.6, false);
      balancoire(Lt, 2.6, 3.0);
      service(Lt, uc + 2.9, false, 0);
      garees.push([...Lt.W(6.5, 2.4), Math.PI / 2, '#e9e6de', 0.05]);
    }
    /* -- O2 : la maison aux combles aménagés (deux lucarnes, un toit raide), le garage dans le volume ; muret, laurier */
    {
      const Lt = lot(-1, -155.4, -143.6, XO, PROF), F = 5.8, w = 9.6, d = 7.0, uc = 1.0 + w / 2;
      pavillon(Lt, { w, d, h: 3.0, st: 'n', mur: COUL_M.o2, toit: ARD[0], ht: 3.5, porteC: '#2f5d50', volets: '#5f8a87', chem: [[3.0, 0.5]], luc: [0.9, 3.0], velux: [[-1, 0.5, 0.5], [-1, -2.6, 0.5]],
        ouv: [{ f: 'S', u: -3.2, t: 'g', c: '#e3e1da' }, { f: 'S', u: -0.6, t: 'p' }, { f: 'S', u: 2.6, t: 'f', l: 1.3 }, { f: 'N', u: 2.0, t: 'b' }, { f: 'N', u: -2.4, t: 'f' }, { f: 'O', u: 0, t: 'f', l: 0.9, y: 4.5, volets: null }, { f: 'E', u: 0, t: 'f', l: 0.9, y: 4.5, volets: null }] }, uc, F, 'o2');
      devant(Lt, F, [uc - 4.8, uc - 1.6], uc - 0.6, { h: 0.7, c: COUL_M.o2, cg: '#2f5d50', sol: PAVE });
      Lt.haie(6.4, Lt.larg - 0.1, 0.25, 0.95, 1.2, LAURIER);
      tour(Lt, F + 0.2, null); Lt.haie(Lt.larg - 0.6, Lt.larg, 0.2, 4.6, 1.6, HAIE2);
      terrasse(Lt, 1.6, 6.4, F + d + 0.05, F + d + 3.0);
      potager(Lt, 2.2, 16.6, 3); abri(Lt, 9.6, 17.4, '#5f6b58');
      service(Lt, uc + 0.5);
      garees.push([...Lt.W(uc - 3.2, 2.8), Math.PI / 2, '#5c6f8a', 0.05]);
    }
    /* -- O3, au fond, sur la raquette : une maison à étage, son garage accolé, sa véranda ; muret et lames blanches */
    {
      const Lt = lot(-1, -170.2, -155.4, RQ.x - RQ.r - 1.4, 16.6), F = 5.6, w = 6.6, d = 7.4, uc = 8.0 + w / 2;
      pavillon(Lt, { w, d, h: 5.5, st: 'n', mur: COUL_M.o3, toit: ARD[1], ht: 2.3, porteC: ANTH, chem: [[2.0, -0.8]],
        ouv: [{ f: 'S', u: -2.1, t: 'p' }, { f: 'S', u: 0.9, t: 'f', l: 1.5 }, { f: 'S', u: -1.6, t: 'f', y: 4.25 }, { f: 'S', u: 1.6, t: 'f', y: 4.25 }, { f: 'N', u: -1.6, t: 'f', y: 4.25 }, { f: 'N', u: 1.6, t: 'f', y: 4.25 }, { f: 'N', u: 1.6, t: 'f', l: 1.4 }, { f: 'O', u: 0, t: 'f', y: 4.25, l: 0.8 }] }, uc, F, 'o3');
      pavillon(Lt, { w: 3.6, d: 6.2, h: 2.5, st: 'n', mur: COUL_M.o3, toit: ARD[1], ht: 1.1, socle: false, ouv: [{ f: 'S', u: 0, t: 'g', c: ANTH }] }, 4.4 + 1.8, F, null);
      // la véranda derrière la maison (verre et aluminium, un toit d'une pente)
      { const [xa, za, xb, zb] = Lt.R4(8.6, 12.2, F + d, F + d + 2.7); H.G.push(B(xb - xa, 0.5, zb - za, COUL_M.o3, (xa + xb) / 2, 0.25, (za + zb) / 2), teinter(B(xb - xa - 0.1, 1.75, zb - za - 0.1, VITRE, (xa + xb) / 2, 1.37, (za + zb) / 2), VITRE, T.vitre), ...plaque4([[xa - 0.1, 2.3, za - 0.1], [xa - 0.1, 2.3, zb + 0.1], [xb + 0.1, 2.75, zb + 0.1], [xb + 0.1, 2.75, za - 0.1]], 0.06, '#3a5068', T.vitre)); for (const x of [xa, xb]) for (const z of [za, zb]) H.D.push(B(0.08, 2.3, 0.08, '#e9ecef', x, 1.15, z)); H.LO.push(B(xb - xa, 2.4, zb - za, VITRE, (xa + xb) / 2, 1.2, (za + zb) / 2)); boite(xa, za, xb, zb, true); plan.push({ t: 'b', x0: xa, z0: za, x1: xb, z1: zb }); sansHerbe(xa, za, xb, zb, 0.2); }
      Lt.sol2(4.6, 7.8, -1.95, 0, ENR, 0.05, T.enrobe);
      devant(Lt, F, [4.6, 7.8], uc - 2.1, { h: 0.6, c: COUL_M.o3, lames: 0.9, cl: '#dfe1e0', cg: '#dfe1e0', sol: ENR, solT: T.enrobe }, true);
      Lt.haie(0, 0.5, 0, 16.6, 1.6, HAIE); Lt.haie(0.5, 14.8, 15.9, 16.6, 1.8, HAIE2);
      terrasse(Lt, 1.2, 4.2, F + 1.0, F + 5.0);
      service(Lt, uc + 1.2, true, 0); // (24/12/2026 : à uc + 2,2, le bac jaune était planté dans la haie du nord)
    }
    // la haie du nord, derrière la raquette et les deux lots du fond, ouverte à la rue des Merisiers (nord.js ; 27/12/2026) ; un
    // banc au bord de la raquette
    { const z = -170.6; for (const [xa, xb] of [[RQ.x - RQ.r - 1.3, RQ.x - 3.6], [RQ.x + 6.4, RQ.x + RQ.r + 1.3]]) { H.G.push(feuillage(B(xb - xa, 1.5, 0.8, HAIE2, (xa + xb) / 2, 0.75, z), HAIE2)); boite(xa, z - 0.4, xb, z + 0.4); sansHerbe(xa, z - 0.4, xb, z + 0.4, 0.1); } const bx = lieux.clos.banc = RQ.x - 4.6; H.G.push(B(1.7, 0.42, 0.44, '#8f8a80', bx, 0.21, z + 1.0), bois(B(1.7, 0.05, 0.5, BOIS_CLAIR, bx, 0.45, z + 1.0), BOIS_CLAIR)); boite(bx - 0.85, z + 0.75, bx + 0.85, z + 1.25); }

    /* -- les trottoirs (pavés gris, leur bordure), des deux côtés ; à l'ouest, à l'entrée : la poche de stationnement
       (trois places, leurs lignes), l'armoire des boîtes aux lettres, le massif, le panneau du lotissement */
    const zT0 = L.z0 - 2.6, zT1 = RQ.z + RQ.r * 0.55;
    for (const s of [-1, 1]) {
      const xa = X + s * L.demi, xb = X + s * (L.demi + 1.5);
      // (à l'ouest, le trottoir s'interrompt devant la poche)
      for (const [za, zb] of s < 0 ? [[zT1, -143.4], [-133.6, zT0]] : [[zT1, zT0]]) { sole(Math.min(xa, xb), za, Math.max(xa, xb), zb, TROTT, 0.12); bordure(xa, za, xa, zb); }
    }
    {
      const x0 = X - L.demi - 5.2, x1 = X - L.demi, z0 = -143.2, z1 = -133.8;
      sole(x0, z0, x1, z1, ENR, 0.04, T.enrobe);
      for (let k = 0; k <= 3; k++) H.S.push(B(4.8, 0.012, 0.1, LIGNE, (x0 + x1) / 2 + 0.2, 0.046, z0 + 0.5 + k * 2.8));
      bordure(x0, z0, x0, z1); bordure(x0, z0, x1 - 0.2, z0); bordure(x0, z1, x1 - 0.2, z1);
      plan.push({ t: 'r', x0, z0, x1, z1, c: '#5d6068' });
      garees.push([x0 + 2.5, z0 + 1.9, Math.PI / 2, '#6c8f4e', 0.04], [x0 + 2.5, z0 + 7.5, Math.PI / 2, '#d8cfa6', 0.04]);
      // derrière la poche : une haie basse ; au nord et au sud, un massif (des graminées sèches, un érable)
      H.G.push(feuillage(B(0.8, 1.1, z1 - z0 + 1.6, LAURIER, x0 - 0.7, 0.55, (z0 + z1) / 2), LAURIER)); boite(x0 - 1.1, z0 - 0.8, x0 - 0.3, z1 + 0.8); sansHerbe(x0 - 1.1, z0 - 0.8, x0 - 0.3, z1 + 0.8, 0.1);
      for (let k = 0; k < 6; k++) { const gx = x0 + 0.9 + (k % 3) * 1.5 + 0.4 * rr(), gz = z1 + 0.9 + Math.floor(k / 3) * 0.9, c = k % 2 ? '#6b5a3e' : '#5d6b3a'; H.G.push(feuillage(S(0.42, c, gx, 0.3, gz, 1.1, 0.75, 1, 1), c)); }
      // l'armoire des boîtes aux lettres (un bloc gris sur deux pieds, ses portillons), sous le lampadaire de l'entrée
      { const bx = x0 + 1.3, bz = z0 - 1.25; H.G.push(B(1.5, 1.05, 0.38, '#7d838a', bx, 1.05, bz), B(0.08, 0.55, 0.08, ANTH, bx - 0.6, 0.27, bz), B(0.08, 0.55, 0.08, ANTH, bx + 0.6, 0.27, bz)); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) H.D.push(B(0.32, 0.4, 0.02, '#c9ccd1', bx - 0.54 + i * 0.36, 0.8 + j * 0.5, bz + 0.2)); boite(bx - 0.75, bz - 0.2, bx + 0.75, bz + 0.2); sansHerbe(bx - 0.75, bz - 0.2, bx + 0.75, bz + 0.2, 0.1); }
      arbre('erable', x0 + 2.6, z1 + 3.4, 6.5, 2.0, 0);
    }
    // le panneau du lotissement, à l'entrée, côté ouest (deux poteaux de bois, tourné vers la route de la Garenne ; renversable)
    {
      const x = X - L.demi - 6.3, z = L.z0 - 2.5; // (à l'ouest de la bouche : à l'est, la balise de la route de la Garenne est à 3 m)
      const it = neuf5(renversable('panneau', x, z));
      atlas.poser(384, 96, ENSEIGNE_CLOS, 2.4, 0.6, x, 1.35, z + 0.045, 0); it.face(atlas.dernier);
      H.G.push(...it.geos(B(2.5, 0.7, 0.07, '#f4f1ea', x, 1.35, z), bois(B(0.1, 1.75, 0.1, BOIS_CLAIR, x - 1.1, 0.87, z - 0.06), BOIS_CLAIR), bois(B(0.1, 1.75, 0.1, BOIS_CLAIR, x + 1.1, 0.87, z - 0.06), BOIS_CLAIR)));
      boite(x - 1.25, z - 0.15, x + 1.25, z + 0.1, false, 0, it); sansHerbe(x - 1.25, z - 0.2, x + 1.25, z + 0.15, 0.1);
    }
    // à l'entrée : le nom de la rue, tourné vers la route (un poteau, renversable ; 27/12/2026 : le panneau de voie sans issue est
    // parti, la rue continue par la rue des Merisiers, nord.js)
    {
      const x = X - L.demi - 3.4, z = L.z0 - 1.6, it = neuf5(renversable('panneau', x, z));
      atlas.poser(256, 96, PLAQUE_RUE, 0.9, 0.32, x, 2.55, z + 0.03, 0); it.face(atlas.dernier);
      H.G.push(...it.geos(B(0.06, 2.75, 0.06, '#8d9196', x, 1.37, z), B(0.92, 0.34, 0.03, '#8d9196', x, 2.55, z)));
      boite(x - 0.12, z - 0.12, x + 0.12, z + 0.12, false, 0, it); sansHerbe(x - 0.15, z - 0.15, x + 0.15, z + 0.15, 0.05);
    }
    // les lampadaires (mât anthracite, tête plate, le bras vers la rue) : à l'entrée, au milieu, sur la raquette
    for (const [x, z, dx, dz] of [[X + L.demi + 0.85, -134.6, -1, 0], [X - L.demi - 0.85, -149.6, 1, 0], [RQ.x + 5.6, RQ.z - RQ.r - 0.55, -1, 0]]) {
      const it = neuf5(renversable('lampadaire', x, z)), h = 5.6, ex = x + dx * 1.1, ez = z + dz * 1.1;
      H.G.push(...it.geos(C(0.065, 0.1, h, 8, ANTH, x, h / 2, z), C(0.15, 0.17, 0.5, 8, ANTH, x, 0.25, z), B(Math.abs(dx) * 1.1 + 0.07, 0.07, Math.abs(dz) * 1.1 + 0.07, ANTH, (x + ex) / 2, h - 0.05, (z + ez) / 2), B(dx ? 0.62 : 0.3, 0.13, dz ? 0.62 : 0.3, ANTH, ex, h - 0.08, ez), teinter(B(dx ? 0.5 : 0.22, 0.04, dz ? 0.5 : 0.22, LAMPE, ex, h - 0.16, ez), LAMPE, T.lampe)));
      boite(x - 0.15, z - 0.15, x + 0.15, z + 0.15, false, 0, it);
      flaques.push([ex + dx * 0.4, ez + dz * 0.4, 5.5, [it]]);
    }
    lieux.clos.lots = { xe: XE, xo: XO, z0: -170.2, z1: -131.9, prof: PROF };
  }
}
