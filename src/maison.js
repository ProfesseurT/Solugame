// La maison du domaine, visitable (Teddy, 18/12/2026 : « la maison du personnage, tu vas la rendre visitable, avec toutes
// les pièces d'une maison. ça sera la chambre et le lit qui permettra de faire passer la nuit. tu va la rendre jolie à
// l'interieur et visitable, avec l'ambiance d'une vieille maison entretenue mais qui a du cachet. avec une vie à
// l'interieur. Le chat peut rentrer aussi »).
//
// La maison de 16 x 10 m (monde.js : maison, `creux`) a son rez-de-chaussée creusé sur place : on y entre par la porte de
// la façade, on voit la cour par les fenêtres (de vraies vitres), le chat passe par sa chatière. L'étage reste plein
// (l'escalier, derrière sa porte, y monte). Murs de tuffeau de 45 cm, plafond à 2,75 m sous des poutres de chêne.
// Les pièces : l'entrée et son couloir (le banc, les manteaux, les bottes, la console et ses clés), la cuisine (la table
// de ferme, la cuisinière émaillée et sa marmite, l'évier de grès sous la fenêtre, le vaisselier, le frigo, les gamelles du
// chat), le cellier (les bocaux, le casier à bouteilles, le lave-linge), la salle de bain (la baignoire à pattes, le lavabo
// sur son meuble), les toilettes (la chasse d'eau haute), le séjour (la cheminée de tuffeau et son feu, le canapé, les deux
// fauteuils, la bibliothèque, le secrétaire, l'horloge comtoise, le sapin de Noël : on est en décembre), la chambre (le lit
// et son édredon, les chevets, l'armoire, la commode). Coordonnées du monde (la maison n'est pas tournée).
//
// Ce module : le plan (`MAISON`, `PIECES`, ses portes), l'intérieur construit une fois (`interieurMaison`, appelé par
// monde.js) et la maison côté jeu (`Maison` : la porte, le lit, la caméra, ce qui vit dedans).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { B, C, S, UNI, T, teinter, fusion } from './modeles.js';
import { $, lisse, mix, heureDe } from './outils.js';

// l'intérieur du rez-de-chaussée (faces des murs de 45 cm), la hauteur sous plafond
export const MAISON = { x0: -107.55, x1: -92.45, z0: -68.55, z1: -59.45, HP: 2.75, cx: -100, cz: -64 };
// les pièces (rectangles entre les faces des cloisons) ; l'entrée a deux morceaux (le vestibule, le couloir du fond)
export const PIECES = {
  cuisine: [[-107.55, -63.94, -101.66, -59.45]],
  cellier: [[-107.55, -68.55, -104.66, -64.06]],
  sdb: [[-104.54, -68.55, -101.66, -64.06]],
  entree: [[-101.54, -62.54, -98.46, -59.45, { n: [-101.54, -99.36] }], [-101.54, -66.84, -99.36, -62.54, { s: [-101.54, -99.36] }]], // (le vestibule ouvert sur le couloir)
  wc: [[-101.54, -68.55, -99.36, -66.96]],
  sejour: [[-98.34, -64.15, -92.45, -59.45]],
  chambre: [[-98.34, -68.55, -92.45, -64.45]],
};
// une pièce, d'après un point (null : dehors, ou dans un mur)
export function pieceDe(x, z, m = 0) {
  for (const k in PIECES) for (const [x0, z0, x1, z1] of PIECES[k]) if (x > x0 + m && x < x1 - m && z > z0 + m && z < z1 - m) return k;
  return null;
}
// dans l'emprise de la maison (murs compris) ?
export const dansMaison = (x, z, m = 0) => x > -108 - m && x < -92 + m && z > -69 - m && z < -59 - m;
// les portes entre deux pièces : le point de chaque côté (le chat y passe, on y passe à pied)
// le panier du chien, devant le feu (chien.js : la nuit, il y dort couché, les pattes repliées ; y : le dessus du coussin)
export const PANIER_CHIEN = { x: -95.42, z: -62.98, h: Math.PI / 2, y: 0.1, px: -95.3 }; // (x : le chien, reculé ; px : le panier)
export const PORTES = [
  { a: 'entree', b: 'cuisine', pa: [-101.2, -61.2], pb: [-102.0, -61.2] },
  { a: 'entree', b: 'sejour', pa: [-98.8, -61.2], pb: [-98.0, -61.2] },
  { a: 'cuisine', b: 'cellier', pa: [-106.0, -63.6], pb: [-106.0, -64.4] },
  { a: 'entree', b: 'sdb', pa: [-101.2, -65.6], pb: [-102.0, -65.6] },
  { a: 'entree', b: 'wc', pa: [-100.47, -66.5], pb: [-100.47, -67.3] },
  { a: 'sejour', b: 'chambre', pa: [-97.62, -63.8], pb: [-97.62, -64.8] },
];
// la porte d'entrée : dehors, le seuil, dedans (gestes.js : passer ; cap : vers l'intérieur, le nord) ; la chatière
export const ENTREE = { dehors: { x: -100, z: -58.3 }, seuil: { x: -100, z: -59.25 }, dedans: { x: -100, z: -60.45 }, cap: Math.PI };
export const CHATIERE = { x: -99.78, dehors: [-99.78, -58.5], dedans: [-99.78, -60.0], z: -59.09 };
// le lit : on s'assoit sur son bord (gestes.js : asseoir ; devant, la chaise), on s'y couche
export const LIT = { devant: { x: -93.75, z: -65.15 }, chaise: { x: -93.75, z: -65.78, h: 0 }, etq: { x: -93.75, y: 1.3, z: -66.2 } };
// les coins du chat dedans (chat.js) : un perchoir (y : sa hauteur ; sol : où il saute pour en descendre ; pied : où il
// prend son élan) ou un coin par terre
export const COINS_CHAT = [
  { nom: 'fauteuil', x: -96.9, z: -62.38, y: 0.5, h: Math.PI / 2, pied: [-96.25, -62.4], sol: [-96.25, -62.4], perche: true },
  { nom: 'canape', x: -94.65, z: -61.12, y: 0.55, h: Math.PI, pied: [-94.3, -61.8], sol: [-94.3, -61.8], perche: true },
  { nom: 'fenetre', x: -96.8, z: -59.24, y: 1.1, h: 0, pied: [-96.8, -60.2], sol: [-96.8, -60.2], perche: true },
  { nom: 'lit', x: -93.5, z: -66.85, y: 0.66, h: Math.PI / 2, pied: [-95.15, -67.0], sol: [-95.15, -67.0], perche: true },
  { nom: 'coussin', x: -93.85, z: -63.55, h: -0.4, perche: false },
  { nom: 'tapis', x: -94.25, z: -62.95, h: Math.PI, perche: false }, // (à côté du panier du chien)
  { nom: 'gamelles', x: -102.6, z: -63.15, h: Math.PI, perche: false, mange: true },
  { nom: 'cuisine', x: -103.0, z: -60.4, h: 0.3, perche: false },
];

const BOIS = '#6e5a44', CHENE = '#5e4a36', CHENE_C = '#9a7b55', NOYER = '#4a3324', PEINT = '#ebe5d6', PLAFOND = '#efeae0';
const TUFFEAU = '#ebe0c6', TOMETTE = '#a8573a', PARQUET = '#8a6d5a', PARQUET2 = '#a98a62', FAIENCE = '#e3e5e3', DAMIER = '#dcdad3';
const LAITON = '#c9a55a', FONTE = '#2b2b2e', EMAIL = '#efe9da', LIN = '#e8e6df', EDREDON = '#7d8a99', VELOURS = '#8f9a82';
const ROUILLE = '#a5583a', ROUGE = '#9e3b32', VERT_SAPIN = '#2f5a35';

/* ------------------------------------------------------------ l'intérieur, construit une fois (monde.js)
   Rend { G : les géométries (MAT), boites : les collisions [x0, z0, x1, z1] (murs, cloisons et meubles), murs : celles des
   murs seuls (la caméra), lumiere : definirInterieur, anim : ce qui bouge (repères), porte : la porte d'entrée }. */
export function interieurMaison() {
  const G = [], boites = [], murs = [], { x0: X0, x1: X1, z0: Z0, z1: Z1, HP } = MAISON;
  const box = (x0, y0, z0, x1, y1, z1, c) => G.push(B(x1 - x0, y1 - y0, z1 - z0, c, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  const col = (x0, z0, x1, z1) => boites.push([Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)]);
  const mur = (x0, z0, x1, z1) => { col(x0, z0, x1, z1); murs.push([Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)]); };
  // un repère tourné : (lx, lz) autour de (x, z), lz vers l'avant (cap h)
  const R = (x, z, h) => (lx, lz) => [x + lx * Math.cos(h) + lz * Math.sin(h), z - lx * Math.sin(h) + lz * Math.cos(h)];
  const bx = (r, h, w, hh, d, c, lx, y, lz) => { const [X, Z] = r(lx, lz); G.push(B(w, hh, d, c, X, y, Z, h)); };
  const cy = (r, ra, rb, hh, c, lx, y, lz, seg = 8) => { const [X, Z] = r(lx, lz); G.push(C(ra, rb, hh, seg, c, X, y, Z)); };
  const sp = (r, ra, c, lx, y, lz, sx = 1, sy = 1, sz = 1) => { const [X, Z] = r(lx, lz); G.push(S(ra, c, X, y, Z, sx, sy, sz)); };
  // l'emprise d'un meuble (cap multiple d'un quart de tour) : w de large, d de profond, autour de (lx, lz)
  const emprise = (r, h, w, d, lx = 0, lz = 0) => { const [X, Z] = r(lx, lz), q = Math.abs(Math.sin(h)) > 0.5; col(X - (q ? d : w) / 2, Z - (q ? w : d) / 2, X + (q ? d : w) / 2, Z + (q ? w : d) / 2); };

  /* -- les murs : les cloisons (12 cm), le refend du séjour (30 cm, la cheminée y est adossée), leurs portes ; les murs de
     tuffeau de la maison (monde.js) arrêtent déjà : ici, leurs boîtes pour la caméra */
  const CL = 0.06, H_PORTE = 2.05, CLOISON = '#e4ddd0';
  murs.push([-108, -69, -92, Z0], [-108, Z1, -92, -59], [-108, -69, X0, -59], [X1, -69, -92, -59]);
  // une cloison (axe 'z' : le long de z, en x = c ; 'x' : le long de x, en z = c), de a à b, percée de portes [centre,
  // largeur, hauteur] (le linteau au-dessus) ; fermee : la porte est dessinée fermée, la cloison arrête quand même
  const cloison = (axe, c, a, b, trous = [], ep = CL, fermee = false) => {
    const pave = (u0, u1, y0, y1) => (axe === 'z' ? box(c - ep, y0, u0, c + ep, y1, u1, CLOISON) : box(u0, y0, c - ep, u1, y1, c + ep, CLOISON));
    const bloc = (u0, u1) => (axe === 'z' ? mur(c - ep, u0, c + ep, u1) : mur(u0, c - ep, u1, c + ep));
    let p = a;
    for (const [m, l, hp] of [...trous].sort((s, t) => s[0] - t[0])) {
      const q = m - l / 2;
      if (q > p + 0.01) { pave(p, q, 0, HP); bloc(p, q); }
      pave(q, m + l / 2, hp, HP); if (fermee) bloc(q, m + l / 2);
      p = m + l / 2;
    }
    if (b > p + 0.01) { pave(p, b, 0, HP); bloc(p, b); }
  };
  cloison('z', -101.6, Z0, Z1, [[-65.6, 0.8, H_PORTE], [-61.2, 0.85, H_PORTE]]);   // A : cuisine, salle de bain | entrée
  cloison('z', -98.4, Z0, Z1, [[-61.2, 1.3, 2.15]]);                              // B : entrée | séjour, chambre
  cloison('z', -99.3, Z0, -62.6);                                                  // C : l'escalier | le couloir, les toilettes
  cloison('x', -64.0, X0, -101.66, [[-106.0, 0.86, H_PORTE]]);                     // D : cuisine | cellier, salle de bain
  cloison('z', -104.6, Z0, -64.06);                                                // E : cellier | salle de bain
  cloison('x', -66.9, -101.54, -99.36, [[-100.47, 0.75, H_PORTE]]);                // W : les toilettes
  cloison('x', -62.6, -99.24, -98.46, [[-98.85, 0.7, H_PORTE]], CL, true);         // S : la porte de l'escalier (fermée)
  cloison('x', -64.3, -98.34, X1, [[-97.62, 0.85, H_PORTE]], 0.15);                // le refend : séjour | chambre
  // les fenêtres des murs de la maison : x, et le côté
  const FEN = { s: [-106.4, -103.2, -96.8, -93.6], n: [-106.4, -103.2, -100, -96.8, -93.6] }, FY0 = 1.08, FY1 = 2.42, FW = 0.98;
  // les trous de chaque côté de chaque pièce, pour habiller ses murs : [côté, centre, largeur, bas, haut]
  const trousDe = (q, cote) => {
    const T = [], [x0, z0, x1, z1] = q, le = (c, m, l, b, h) => T.push([m, l, b, h]);
    const surX = cote === 's' || cote === 'n', c = { s: z1, n: z0, e: x1, o: x0 }[cote], a = surX ? x0 : z0, b = surX ? x1 : z1;
    const dans = m => m > a - 0.01 && m < b + 0.01;
    if (q[4] && q[4][cote]) { const [u0, u1] = q[4][cote]; le(c, (u0 + u1) / 2, u1 - u0, 0, HP + 1); } // (ouvert sur l'autre morceau de la pièce)
    if (cote === 's' && Math.abs(c - Z1) < 0.01) { for (const x of FEN.s) if (dans(x)) le(c, x, FW, FY0, FY1); if (dans(-100)) le(c, -100, 1.15, 0, 2.25); }
    if (cote === 'n' && Math.abs(c - Z0) < 0.01) for (const x of FEN.n) if (dans(x)) le(c, x, FW, FY0, FY1);
    for (const [cc, m, l, h, ax] of PORTES_MURS) if (ax === (surX ? 'x' : 'z') && Math.abs(cc - c) < 0.2 && dans(m)) le(c, m, l, 0, h);
    return T;
  };
  // les portes dans les cloisons : [coordonnée du mur, centre, largeur, hauteur, axe du mur]
  const PORTES_MURS = [[-101.6, -61.2, 0.85, H_PORTE, 'z'], [-101.6, -65.6, 0.8, H_PORTE, 'z'], [-98.4, -61.2, 1.3, 2.15, 'z'], [-64.0, -106.0, 0.86, H_PORTE, 'x'],
    [-66.9, -100.47, 0.75, H_PORTE, 'x'], [-64.3, -97.62, 0.85, H_PORTE, 'x'], [-62.6, -98.85, 0.7, H_PORTE, 'x']];

  /* -- habiller une pièce : le sol, le plafond et ses poutres, la peau des murs (peinture, enduit, faïence), les plinthes */
  const habiller = (q, o) => {
    const [x0, z0, x1, z1] = q, w = x1 - x0, d = z1 - z0;
    G.push(teinter(B(w, 0.03, d, o.sol, (x0 + x1) / 2, 0.015, (z0 + z1) / 2), o.sol, o.sol === TOMETTE || o.sol === DAMIER ? T.carrelage : T.parquet));
    box(x0, HP, z0, x1, HP + 0.04, z1, PLAFOND);
    // les poutres, dans le petit sens de la pièce, tous les 85 cm
    const long = w > d, n = Math.max(1, Math.round((long ? w : d) / 0.85) - 1);
    if (o.poutres !== false) for (let i = 1; i <= n; i++) {
      const t = i / (n + 1);
      if (long) box(x0 + w * t - 0.08, HP - 0.2, z0, x0 + w * t + 0.08, HP, z1, CHENE); else box(x0, HP - 0.2, z0 + d * t - 0.08, x1, HP, z0 + d * t + 0.08, CHENE);
    }
    for (const cote of ['s', 'n', 'e', 'o']) {
      const surX = cote === 's' || cote === 'n', c = { s: z1, n: z0, e: x1, o: x0 }[cote], f = { s: -1, n: 1, e: -1, o: 1 }[cote], a = surX ? x0 : z0, b = surX ? x1 : z1;
      const T = trousDe(q, cote).sort((s, t) => s[0] - t[0]), ep = 0.012, cc = c + f * ep / 2;
      const peau = (u0, u1, y0, y1, coul) => { if (u1 - u0 < 0.005 || y1 - y0 < 0.005) return; if (surX) box(u0, y0, Math.min(cc - ep / 2, cc + ep / 2), u1, y1, Math.max(cc - ep / 2, cc + ep / 2), coul); else box(Math.min(cc - ep / 2, cc + ep / 2), y0, u0, Math.max(cc - ep / 2, cc + ep / 2), y1, u1, coul); };
      const bandes = (u0, u1, y0, y1) => {
        // la faïence en bas (salle de bain, toilettes), le reste peint ; la plinthe au pied
        if (o.faience && y0 < o.faience) { peau(u0, u1, y0, Math.min(y1, o.faience), FAIENCE); if (y1 > o.faience) peau(u0, u1, o.faience, y1, o.mur); }
        else peau(u0, u1, y0, y1, o.mur);
        if (y0 < 0.01 && !o.faience) { const e2 = 0.02, c2 = c + f * (ep + e2 / 2); if (surX) box(u0, 0.03, c2 - e2 / 2, u1, 0.13, c2 + e2 / 2, o.plinthe || CHENE); else box(c2 - e2 / 2, 0.03, u0, c2 + e2 / 2, 0.13, u1, o.plinthe || CHENE); }
      };
      let p = a;
      for (const [m, l, y0, y1] of T) {
        const u0 = Math.max(a, m - l / 2), u1 = Math.min(b, m + l / 2);
        bandes(p, u0, 0, HP); if (y0 > 0.01) bandes(u0, u1, 0, y0); bandes(u0, u1, y1, HP);
        p = Math.max(p, u1);
      }
      bandes(p, b, 0, HP);
    }
  };
  const SOLS = {
    cuisine: { sol: TOMETTE, mur: '#ead9bb' }, cellier: { sol: TOMETTE, mur: '#ead9bb', poutres: false }, sdb: { sol: DAMIER, mur: PEINT, faience: 1.45 },
    entree: { sol: TOMETTE, mur: PEINT }, wc: { sol: DAMIER, mur: PEINT, faience: 1.3, poutres: false }, sejour: { sol: PARQUET, mur: PEINT }, chambre: { sol: PARQUET2, mur: '#dfe3dc' },
  };
  for (const k in PIECES) for (const q of PIECES[k]) habiller(q, SOLS[k]);
  // les seuils des portes (le sol sous la cloison) et les embrasures des fenêtres : une tablette de chêne (le chat s'y
  // assoit, au séjour) ; les ébrasements des portes d'entrée et d'escalier
  for (const [c, m, l, , ax] of PORTES_MURS) { const e = c === -64.3 ? 0.16 : 0.07; if (ax === 'z') box(c - e, 0, m - l / 2, c + e, 0.035, m + l / 2, CHENE); else box(m - l / 2, 0, c - e, m + l / 2, 0.035, c + e, CHENE); }
  box(-100.575, 0, Z1, -99.425, 0.04, -59.02, TUFFEAU);
  for (const x of FEN.s) box(x - FW / 2, FY0 - 0.04, Z1 - 0.03, x + FW / 2, FY0, -59.0, CHENE);
  for (const x of FEN.n) box(x - FW / 2, FY0 - 0.04, -69.0, x + FW / 2, FY0, Z0 + 0.03, CHENE);
  // les chambranles des portes (bois peint), côté de chaque pièce
  for (const [c, m, l, h, ax] of PORTES_MURS) for (const s of [-1, 1]) {
    const e = (c === -64.3 ? 0.16 : 0.075) * s, f = 0.05;
    if (ax === 'z') { box(Math.min(c + e, c + e + s * 0.02), 0, m - l / 2 - f, Math.max(c + e, c + e + s * 0.02), h + f, m - l / 2, '#e4ddd0'); box(Math.min(c + e, c + e + s * 0.02), 0, m + l / 2, Math.max(c + e, c + e + s * 0.02), h + f, m + l / 2 + f, '#e4ddd0'); box(Math.min(c + e, c + e + s * 0.02), h, m - l / 2 - f, Math.max(c + e, c + e + s * 0.02), h + f, m + l / 2 + f, '#e4ddd0'); }
    else { box(m - l / 2 - f, 0, Math.min(c + e, c + e + s * 0.02), m - l / 2, h + f, Math.max(c + e, c + e + s * 0.02), '#e4ddd0'); box(m + l / 2, 0, Math.min(c + e, c + e + s * 0.02), m + l / 2 + f, h + f, Math.max(c + e, c + e + s * 0.02), '#e4ddd0'); box(m - l / 2 - f, h, Math.min(c + e, c + e + s * 0.02), m + l / 2 + f, h + f, Math.max(c + e, c + e + s * 0.02), '#e4ddd0'); }
  }
  // les portes intérieures ouvertes contre le mur (des portes à panneaux, peintes) ; la porte de l'escalier, fermée
  const porteOuverte = (x, z, h, l, hh = H_PORTE) => { const r = R(x, z, h); bx(r, h, l, hh, 0.04, '#e4ddd0', 0, hh / 2, 0); for (const y of [0.55, 1.5]) bx(r, h, l - 0.2, 0.7, 0.05, '#d9d1c2', 0, y, 0); sp(r, 0.03, LAITON, l / 2 - 0.08, 1.0, 0.05); };
  porteOuverte(-102.08, -61.66, 0, 0.82);                   // la cuisine
  porteOuverte(-102.07, -65.22, 0, 0.78);                   // la salle de bain
  porteOuverte(-100.82, -67.34, Math.PI / 2, 0.72);         // les toilettes
  porteOuverte(-98.0, -64.87, Math.PI / 2, 0.82);           // la chambre
  porteOuverte(-106.41, -64.48, Math.PI / 2, 0.84);         // le cellier
  { const r = R(-98.85, -62.58, 0); bx(r, 0, 0.68, H_PORTE, 0.05, '#cfc6b4', 0, H_PORTE / 2, 0); for (const y of [0.55, 1.5]) bx(r, 0, 0.5, 0.7, 0.06, '#c4baa6', 0, y, 0); sp(r, 0.03, LAITON, 0.25, 1.0, 0.05); }
  // la double porte vitrée du séjour : ses deux vantaux ouverts contre la cloison, côté séjour
  for (const [z, s] of [[-61.85, 1], [-60.55, -1]]) { const r = R(-98.02, z + s * 0.03, 0); bx(r, 0, 0.62, 2.12, 0.04, '#e4ddd0', 0, 1.06, 0); bx(r, 0, 0.46, 1.3, 0.045, '#9fb3bf', 0, 1.3, 0); }

  /* -- la cheminée du séjour : le manteau de tuffeau adossé au refend, son foyer, la tablette, les chenets, les bûches,
     les braises (lampe), le pare-feu ; dessus, la pendule, deux bougeoirs, des photos ; au-dessus, un tableau */
  {
    const x = -95.2, zf = -64.15;
    box(x - 0.9, 0, zf, x - 0.5, 1.1, zf + 0.5, TUFFEAU); box(x + 0.5, 0, zf, x + 0.9, 1.1, zf + 0.5, TUFFEAU); // jambages
    box(x - 0.5, 0.92, zf, x + 0.5, 1.1, zf + 0.5, TUFFEAU);                                                // linteau
    box(x - 1.0, 1.1, zf, x + 1.0, 1.18, zf + 0.6, '#d9cdb2');                                              // tablette
    box(x - 0.85, 1.18, zf, x + 0.85, HP, zf + 0.42, TUFFEAU);                                              // la hotte jusqu'au plafond
    box(x - 0.5, 0, zf, x + 0.5, 0.92, zf + 0.06, '#2a2420');                                               // le fond noirci
    box(x - 0.45, 0.88, zf + 0.06, x + 0.45, 0.92, zf + 0.42, '#2a2420');
    box(x - 0.5, 0, zf + 0.05, x + 0.5, 0.05, zf + 0.5, '#3a3430');                                         // l'âtre
    box(x - 0.95, 0, zf + 0.5, x + 0.95, 0.04, zf + 1.0, '#cfc3a8');                                        // la pierre de foyer
    for (const s of [-1, 1]) { box(x + s * 0.28 - 0.025, 0.05, zf + 0.12, x + s * 0.28 + 0.025, 0.12, zf + 0.42, FONTE); box(x + s * 0.28 - 0.03, 0.05, zf + 0.4, x + s * 0.28 + 0.03, 0.26, zf + 0.45, FONTE); }
    for (const [dx, dz, l] of [[-0.06, 0.24, 0.62], [0.04, 0.3, 0.55]]) G.push(C(0.06, 0.06, l, 7, CHENE, x + dx, 0.17 + dz * 0.1, zf + dz, 'x'));
    for (const [dx, dz] of [[-0.18, 0.22], [0.0, 0.3], [0.16, 0.24], [-0.08, 0.34], [0.1, 0.18]]) box(x + dx - 0.05, 0.06, zf + dz - 0.03, x + dx + 0.05, 0.1, zf + dz + 0.03, '#ffe1a0');
    // le pare-feu (un cadre de laiton), le panier de bûches, le seau des cendres, le soufflet
    box(x - 0.42, 0.04, zf + 0.68, x + 0.42, 0.62, zf + 0.7, '#3a3a3e'); box(x - 0.44, 0.6, zf + 0.67, x + 0.44, 0.63, zf + 0.71, LAITON);
    box(x - 1.45, 0, zf + 0.12, x - 1.0, 0.34, zf + 0.5, '#7a5b3a'); for (let i = 0; i < 5; i++) G.push(C(0.055, 0.055, 0.42, 6, CHENE_C, x - 1.36 + (i % 3) * 0.1, 0.38 + Math.floor(i / 3) * 0.1, zf + 0.3, 'x', Math.PI / 2));
    col(x - 1.0, zf, x + 1.0, zf + 0.62); col(x - 1.47, zf, x - 1.0, zf + 0.52);
    // sur la tablette : la pendule de bronze, deux bougeoirs, une photo encadrée, un petit vase
    box(x - 0.12, 1.18, zf + 0.25, x + 0.12, 1.48, zf + 0.37, '#8c6a32'); G.push(C(0.08, 0.08, 0.02, 12, '#f1ead8', x, 1.36, zf + 0.38, 'z'));
    for (const s of [-1, 1]) { G.push(C(0.03, 0.05, 0.22, 7, LAITON, x + s * 0.62, 1.29, zf + 0.3)); G.push(C(0.012, 0.012, 0.12, 5, '#f4efe3', x + s * 0.62, 1.46, zf + 0.3)); }
    box(x + 0.32, 1.18, zf + 0.22, x + 0.48, 1.4, zf + 0.24, '#3a2a20'); box(x + 0.34, 1.2, zf + 0.241, x + 0.46, 1.38, zf + 0.25, '#b9a58a');
    box(x - 0.42, 1.18, zf + 0.25, x - 0.3, 1.3, zf + 0.3, '#5f8a87');
    // le coussin du chat, au coin du feu
    G.push(C(0.3, 0.28, 0.1, 12, '#8e3b2e', -93.85, 0.08, -63.55), C(0.22, 0.22, 0.02, 12, '#b8694a', -93.85, 0.135, -63.55));
    // le panier du chien, devant le pare-feu : l'osier, le coussin, un vieux plaid replié
    {
      const { px, z: pz } = PANIER_CHIEN, lx = 0.6, lz = 0.4, OSIER = '#9a7b55';
      box(px - lx, 0, pz - lz, px + lx, 0.05, pz + lz, OSIER);
      box(px - lx, 0.05, pz - lz, px + lx, 0.2, pz - lz + 0.05, OSIER); box(px - lx, 0.05, pz + lz - 0.05, px + lx, 0.14, pz + lz, OSIER);
      box(px - lx, 0.05, pz - lz, px - lx + 0.05, 0.2, pz + lz, OSIER); box(px + lx - 0.05, 0.05, pz - lz, px + lx, 0.09, pz + lz, OSIER); // (le bord de devant, bas : il y pose les pattes)
      box(px - lx + 0.05, 0.05, pz - lz + 0.05, px + lx - 0.05, 0.1, pz + lz - 0.05, '#56603f');
      box(px + lx - 0.3, 0.1, pz - lz + 0.06, px + lx - 0.07, 0.13, pz + lz - 0.06, '#8e5a3c');
      col(px - lx, pz - lz, px + lx, pz + lz);
    }
    // le tableau au-dessus : un paysage de vignes et de Loire (peint en bandes)
    const yt = 1.55, zt = zf + 0.425;
    box(x - 0.55, yt, zt, x + 0.55, yt + 0.72, zt + 0.03, '#7a5a2a');
    for (const [y0, y1, c] of [[0.05, 0.22, '#6d7a3c'], [0.22, 0.32, '#8a9a4c'], [0.32, 0.4, '#5f8a87'], [0.4, 0.5, '#9aa36a'], [0.5, 0.67, '#c9d3d6']]) box(x - 0.49, yt + y0, zt + 0.03, x + 0.49, yt + y1, zt + 0.035, c);
  }

  /* -- le séjour */
  {
    // le canapé de velours, tourné vers le feu ; ses coussins, un plaid
    const r = R(-95.2, -61.05, Math.PI), h = Math.PI;
    bx(r, h, 2.0, 0.42, 0.85, VELOURS, 0, 0.21, 0); bx(r, h, 2.0, 0.42, 0.2, VELOURS, 0, 0.62, -0.33); for (const s of [-1, 1]) bx(r, h, 0.18, 0.62, 0.85, VELOURS, s * 0.91, 0.31, 0);
    for (const s of [-1, 1]) bx(r, h, 0.8, 0.12, 0.6, '#9aa58e', s * 0.4, 0.47, 0.06);
    for (const [lx, c] of [[-0.62, ROUILLE], [0.65, '#e0c9a0']]) bx(r, h, 0.4, 0.36, 0.12, c, lx, 0.66, -0.18);
    bx(r, h, 0.5, 0.05, 0.62, '#a5583a', 0.3, 0.54, 0.05);
    emprise(r, h, 2.0, 0.85);
    // les deux fauteuils (un Voltaire de velours rouille, un fauteuil club de cuir), la table basse, le tapis
    const fauteuil = (x, z, h, tissu, club) => {
      const f = R(x, z, h);
      bx(f, h, 0.74, 0.4, 0.7, tissu, 0, 0.22, 0.02); bx(f, h, 0.74, club ? 0.5 : 0.75, 0.14, tissu, 0, club ? 0.62 : 0.78, -0.3);
      for (const s of [-1, 1]) bx(f, h, 0.12, club ? 0.6 : 0.24, 0.66, tissu, s * 0.37, club ? 0.3 : 0.55, 0.02);
      if (!club) for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(f, h, 0.05, 0.12, 0.05, NOYER, sx * 0.32, 0.06, sz * 0.28);
      bx(f, h, 0.7, 0.08, 0.6, club ? '#6b3a24' : '#b8694a', 0, 0.44, 0.06);
      emprise(f, h, 0.78, 0.76);
    };
    fauteuil(-96.95, -62.4, Math.PI / 2, ROUILLE, false);
    fauteuil(-93.45, -62.4, -Math.PI / 2, '#6b3a24', true);
    box(-95.7, 0, -62.5, -94.7, 0.4, -62.0, NOYER); box(-95.75, 0.4, -62.55, -94.65, 0.44, -61.95, NOYER); col(-95.75, -62.55, -94.65, -61.95);
    box(-95.6, 0.44, -62.4, -95.3, 0.48, -62.2, '#4f6a7a'); box(-95.55, 0.48, -62.38, -95.32, 0.5, -62.22, '#cbbd9c'); G.push(C(0.04, 0.035, 0.09, 8, '#f1ead8', -95.0, 0.49, -62.25));
    box(-96.5, 0.03, -63.1, -93.9, 0.045, -61.25, '#8e3b2e'); box(-96.35, 0.045, -62.95, -94.05, 0.05, -61.4, '#c9a46a');
    // l'horloge comtoise (le balancier et les aiguilles bougent : Maison), contre le mur sud, à côté de la fenêtre
    {
      const xh = -97.92, zh = -59.68, f = R(xh, zh, Math.PI), h = Math.PI;
      bx(f, h, 0.5, 1.45, 0.32, '#5a3f2b', 0, 0.75, 0); bx(f, h, 0.56, 0.5, 0.36, '#5a3f2b', 0, 1.7, 0); bx(f, h, 0.6, 0.12, 0.38, '#4a3324', 0, 2.0, 0);
      bx(f, h, 0.22, 0.9, 0.02, '#2a2420', 0, 0.9, 0.165); // la vitre du balancier, sombre
      G.push(C(0.17, 0.17, 0.02, 20, '#f1ead8', f(0, 0.185)[0], 1.72, f(0, 0.185)[1], 'z'));
      G.push(C(0.2, 0.2, 0.015, 20, LAITON, f(0, 0.18)[0], 1.72, f(0, 0.18)[1], 'z'));
      col(xh - 0.3, zh - 0.21, xh + 0.3, zh + 0.21);
    }
    // la bibliothèque contre le pignon est : ses livres de toutes les couleurs
    {
      const xb = -92.63, z0 = -64.08, z1 = -62.92;
      box(xb - 0.18, 0, z0, xb + 0.18, 2.1, z0 + 0.04, NOYER); box(xb - 0.18, 0, z1 - 0.04, xb + 0.18, 2.1, z1, NOYER); box(xb + 0.14, 0, z0, xb + 0.18, 2.1, z1, NOYER);
      const COUL = ['#7a2a24', '#2f4a6a', '#3f5a3a', '#cbbd9c', '#6b4a30', '#8e6f5a', '#2b2d31', '#a5583a', '#e0c9a0', '#4f6a7a', '#5d3a4a'];
      let n = 0;
      for (const y of [0.04, 0.45, 0.86, 1.27, 1.68]) {
        box(xb - 0.18, y - 0.03, z0, xb + 0.18, y, z1, NOYER);
        if (y > 2) continue;
        for (let z = z0 + 0.06; z < z1 - 0.08;) { const e = 0.025 + ((n * 37) % 5) * 0.008, hh = 0.24 + ((n * 13) % 7) * 0.016; box(xb - 0.12, y, z, xb + 0.1, y + hh, z + e, COUL[n % COUL.length]); z += e + 0.004; n++; }
      }
      box(xb - 0.18, 2.06, z0, xb + 0.18, 2.1, z1, NOYER);
      col(xb - 0.18, z0, -92.45, z1);
    }
    // le secrétaire (les papiers du domaine, le registre, une lampe), sa chaise
    {
      const f = R(-92.72, -61.1, -Math.PI / 2), h = -Math.PI / 2;
      bx(f, h, 0.95, 0.78, 0.5, NOYER, 0, 0.39, 0); bx(f, h, 0.95, 0.04, 0.6, '#5a3f2b', 0, 0.8, 0.05); bx(f, h, 0.9, 0.5, 0.3, NOYER, 0, 1.06, -0.1);
      for (let i = 0; i < 4; i++) bx(f, h, 0.18, 0.12, 0.02, '#5a3f2b', -0.33 + i * 0.22, 1.12, 0.06);
      bx(f, h, 0.3, 0.02, 0.22, '#f1ead8', -0.15, 0.83, 0.12); bx(f, h, 0.24, 0.04, 0.32, '#6e1f2e', 0.2, 0.84, 0.1);
      { const [X, Z] = f(0.38, 0.0); G.push(C(0.05, 0.07, 0.04, 10, LAITON, X, 0.84, Z), C(0.012, 0.012, 0.3, 6, LAITON, X, 1.0, Z), C(0.09, 0.15, 0.16, 12, '#e8d5a8', X, 1.2, Z)); }
      emprise(f, h, 0.95, 0.6);
      const c = R(-93.42, -61.1, Math.PI / 2), hc = Math.PI / 2;
      bx(c, hc, 0.42, 0.05, 0.42, '#5a3f2b', 0, 0.45, 0); bx(c, hc, 0.42, 0.45, 0.04, '#5a3f2b', 0, 0.7, -0.2); for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(c, hc, 0.04, 0.45, 0.04, '#5a3f2b', sx * 0.18, 0.22, sz * 0.18);
      emprise(c, hc, 0.44, 0.44);
    }
    // le sapin de Noël (on est en décembre), entre les deux fenêtres : son pot, ses étages, ses boules, l'étoile ; ses
    // guirlandes clignotent (Maison)
    {
      const xs = -95.2, zs = -59.98;
      G.push(C(0.22, 0.18, 0.3, 10, '#8e3b2e', xs, 0.15, zs));
      for (let i = 0; i < 5; i++) G.push(C(0.05 + i * 0.01, 0.5 - i * 0.085, 0.5, 9, i % 2 ? VERT_SAPIN : '#355f3a', xs, 0.55 + i * 0.32, zs));
      const BOULES = ['#c42d3a', '#c9a55a', '#f4f1ea', '#2f4a6a'];
      for (let i = 0; i < 18; i++) { const a = i * 2.4, y = 0.45 + (i / 18) * 1.4, r = 0.46 * (1 - (y - 0.4) / 1.75) + 0.03; G.push(S(0.035, BOULES[i % 4], xs + Math.sin(a) * r, y, zs + Math.cos(a) * r * 0.9)); }
      G.push(S(0.06, '#e8c45a', xs, 2.1, zs, 1, 1.3, 0.4));
      for (let i = 0; i < 4; i++) box(xs - 0.55 + i * 0.32, 0.03, zs - 0.42, xs - 0.33 + i * 0.32, 0.2 + (i % 2) * 0.06, zs - 0.2, ['#c42d3a', '#2f4a6a', '#c9a55a', '#3f5a3a'][i]);
      col(xs - 0.52, zs - 0.44, xs + 0.52, Z1);
    }
    // les rideaux de lin aux fenêtres, les tableaux, une plante, la lampe du plafond
    for (const x of [-96.8, -93.6]) for (const s of [-1, 1]) box(x + s * 0.62 - 0.14, 0.15, Z1 - 0.12, x + s * 0.62 + 0.14, 2.45, Z1 - 0.05, '#d8c6a0');
    for (const x of [-96.8, -93.6]) box(x - 0.85, 2.48, Z1 - 0.1, x + 0.85, 2.5, Z1 - 0.07, LAITON);
    box(-98.33, 1.2, -63.9, -98.31, 1.75, -63.4, '#7a5a2a'); box(-98.31, 1.25, -63.85, -98.3, 1.7, -63.45, '#b4a07a');
    box(-92.47, 1.35, -60.0, -92.45, 1.75, -59.7, '#3a2a20'); box(-92.48, 1.39, -59.96, -92.47, 1.71, -59.74, '#cbbd9c');
    G.push(C(0.05, 0.05, 0.6, 8, LAITON, -95.2, HP - 0.3, -61.9), C(0.24, 0.32, 0.22, 14, '#e8d5a8', -95.2, HP - 0.65, -61.9));
  }

  /* -- la chambre */
  {
    // le lit de chêne, son édredon, les oreillers, la couverture pliée au pied ; les chevets et leurs lampes ; un livre
    const xl = -93.52, zl = -66.5;
    box(-92.6, 0, zl - 0.85, -92.45, 1.1, zl + 0.85, CHENE); box(-94.6, 0, zl - 0.85, -94.48, 0.62, zl + 0.85, CHENE); // tête et pied
    for (const s of [-1, 1]) box(-94.6, 0.15, zl + s * 0.8 - 0.05, -92.6, 0.38, zl + s * 0.8 + 0.05, CHENE);
    box(-94.48, 0.3, zl - 0.78, -92.6, 0.56, zl + 0.78, LIN);
    box(-94.4, 0.56, zl - 0.8, -93.15, 0.66, zl + 0.8, EDREDON); box(-93.15, 0.56, zl - 0.78, -92.62, 0.6, zl + 0.78, LIN);
    for (const s of [-1, 1]) G.push(S(0.2, '#f4f1ea', -92.85, 0.68, zl + s * 0.38, 0.9, 0.35, 1.6));
    box(-94.45, 0.66, zl - 0.6, -94.1, 0.7, zl + 0.6, '#a5583a');
    col(-94.62, zl - 0.86, -92.45, zl + 0.86);
    for (const s of [-1, 1]) {
      const zc = zl + s * 1.12;
      box(-92.9, 0, zc - 0.23, -92.47, 0.58, zc + 0.23, NOYER); box(-92.92, 0.58, zc - 0.25, -92.46, 0.61, zc + 0.25, NOYER);
      G.push(C(0.05, 0.07, 0.04, 10, LAITON, -92.68, 0.63, zc), C(0.012, 0.012, 0.22, 6, LAITON, -92.68, 0.76, zc), C(0.09, 0.14, 0.15, 12, '#e8d5a8', -92.68, 0.9, zc));
      col(-92.92, zc - 0.25, -92.45, zc + 0.25);
    }
    box(-92.86, 0.61, zl - 1.2, -92.7, 0.64, zl - 1.04, '#2f4a6a');
    // l'armoire de chêne contre la cloison, ses portes moulurées ; la commode, son miroir, ses objets ; la chaise et ses
    // vêtements ; les pantoufles ; le tapis
    {
      const f = R(-98.03, -67.1, Math.PI / 2), h = Math.PI / 2;
      bx(f, h, 1.6, 2.15, 0.6, CHENE, 0, 1.075, 0); bx(f, h, 1.72, 0.14, 0.68, '#4a3324', 0, 2.2, 0);
      for (const s of [-1, 1]) { bx(f, h, 0.66, 1.5, 0.02, '#6b4a30', s * 0.38, 1.15, 0.31); sp(f, 0.025, LAITON, s * 0.07, 1.15, 0.33); }
      emprise(f, h, 1.6, 0.62);
    }
    {
      const f = R(-95.6, -64.72, 0), h = 0;
      bx(f, h, 1.2, 0.85, 0.5, NOYER, 0, 0.425, 0); bx(f, h, 1.26, 0.04, 0.54, '#5a3f2b', 0, 0.87, 0);
      for (let i = 0; i < 3; i++) { bx(f, h, 1.1, 0.22, 0.02, '#5a3f2b', 0, 0.16 + i * 0.25, 0.255); for (const s of [-1, 1]) sp(f, 0.02, LAITON, s * 0.3, 0.16 + i * 0.25, 0.27); }
      bx(f, h, 0.7, 0.9, 0.03, '#8c6a32', 0, 1.4, -0.22); bx(f, h, 0.6, 0.8, 0.01, '#c9d3d6', 0, 1.4, -0.2);
      bx(f, h, 0.18, 0.12, 0.12, '#e0c9a0', -0.4, 0.95, 0.05); sp(f, 0.05, '#5f8a87', 0.4, 0.95, 0.02, 0.8, 1.2, 0.8);
      emprise(f, h, 1.26, 0.55);
    }
    {
      const c = R(-96.25, -67.95, 0.4), h = 0.4;
      bx(c, h, 0.42, 0.05, 0.42, CHENE_C, 0, 0.45, 0); bx(c, h, 0.42, 0.45, 0.04, CHENE_C, 0, 0.7, -0.2); for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(c, h, 0.04, 0.45, 0.04, CHENE_C, sx * 0.18, 0.22, sz * 0.18);
      bx(c, h, 0.44, 0.06, 0.38, '#4f6a7a', 0, 0.5, 0.02); bx(c, h, 0.36, 0.3, 0.05, '#b9b4aa', 0, 0.62, -0.18);
      emprise(c, h, 0.5, 0.5);
    }
    box(-95.35, 0.03, -66.0, -95.1, 0.07, -65.88, '#8e3b2e'); box(-95.35, 0.03, -65.82, -95.1, 0.07, -65.7, '#8e3b2e');
    box(-95.5, 0.03, -67.25, -94.6, 0.042, -65.75, '#c9a46a'); box(-95.42, 0.042, -67.15, -94.68, 0.046, -65.85, '#8e3b2e');
    for (const x of [-96.8, -93.6]) for (const s of [-1, 1]) box(x + s * 0.62 - 0.14, 0.15, Z0 + 0.05, x + s * 0.62 + 0.14, 2.45, Z0 + 0.12, '#b9c4c8');
    box(-93.3, 1.25, -64.47, -92.7, 1.75, -64.45, '#7a5a2a'); box(-93.26, 1.29, -64.49, -92.74, 1.71, -64.47, '#5f8a87');
    G.push(C(0.04, 0.04, 0.5, 8, LAITON, -95.4, HP - 0.25, -66.4), C(0.2, 0.28, 0.2, 14, '#e8d5a8', -95.4, HP - 0.58, -66.4));
  }

  /* -- la cuisine */
  {
    // la cuisinière émaillée contre le pignon ouest, sa hotte, la marmite (la vapeur : Maison), les casseroles de cuivre
    box(-107.55, 0, -62.5, -106.9, 0.88, -61.5, EMAIL); box(-107.55, 0.88, -62.55, -106.88, 0.92, -61.45, FONTE);
    for (const z of [-62.25, -61.75]) G.push(C(0.1, 0.1, 0.01, 12, '#3a3a3e', -107.2, 0.925, z));
    box(-106.91, 0.2, -62.35, -106.9, 0.6, -61.65, '#3a3a3e'); box(-106.92, 0.66, -62.4, -106.89, 0.68, -61.6, '#c9c9c9');
    box(-107.55, 1.8, -62.6, -106.95, 2.2, -61.4, EMAIL); box(-107.55, 2.2, -62.3, -107.2, HP, -61.7, EMAIL);
    G.push(C(0.13, 0.12, 0.2, 12, '#3a3a3e', -107.2, 1.03, -61.75), C(0.13, 0.13, 0.02, 12, '#2b2b2e', -107.2, 1.14, -61.75));
    box(-107.53, 1.45, -63.3, -107.5, 1.47, -60.7, FONTE);
    for (let i = 0; i < 5; i++) G.push(C(0.09 + i * 0.012, 0.08 + i * 0.012, 0.09 + i * 0.01, 10, '#b8733e', -107.4, 1.32 - i * 0.012, -63.05 + i * 0.5));
    col(-107.55, -62.55, -106.88, -61.45);
    // le plan de travail le long de la façade, l'évier de grès sous la fenêtre, le robinet, la radio, le pain, l'égouttoir
    box(-107.55, 0, -60.05, -104.9, 0.86, -59.45, '#b9a98b'); box(-107.55, 0.86, -60.1, -104.9, 0.9, -59.45, CHENE_C);
    for (let x = -107.4; x < -105.0; x += 0.55) box(x, 0.1, -60.06, x + 0.48, 0.8, -60.05, '#d8cbb0');
    box(-106.85, 0.74, -60.05, -105.95, 0.92, -59.5, '#e3dac6'); box(-106.75, 0.78, -59.98, -106.05, 0.92, -59.57, '#b4ad9f');
    G.push(C(0.015, 0.015, 0.3, 6, '#c9c9c9', -106.4, 1.05, -59.55)); box(-106.42, 1.18, -59.75, -106.38, 1.2, -59.55, '#c9c9c9');
    box(-105.55, 0.9, -59.85, -105.2, 1.12, -59.65, '#5a3f2b'); G.push(C(0.05, 0.05, 0.02, 10, '#c9a55a', -105.38, 1.0, -59.85, 'z'));
    G.push(S(0.12, '#c9a46a', -107.25, 0.97, -59.85, 1.6, 0.6, 1));
    for (let i = 0; i < 4; i++) G.push(C(0.12, 0.12, 0.01, 14, '#f4f1ea', -105.82 + i * 0.03, 1.06, -59.7, 'x'));
    col(-107.55, -60.1, -104.9, -59.45);
    // la table de ferme et ses deux bancs ; dessus, la corbeille de fruits, le pain, une bouteille, deux verres, le journal
    {
      const xt = -104.0, zt = -61.9;
      box(xt - 1.1, 0.74, zt - 0.45, xt + 1.1, 0.8, zt + 0.45, CHENE_C);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(xt + sx * 0.98 - 0.05, 0, zt + sz * 0.36 - 0.05, xt + sx * 0.98 + 0.05, 0.74, zt + sz * 0.36 + 0.05, CHENE);
      box(xt - 1.0, 0.14, zt - 0.03, xt + 1.0, 0.2, zt + 0.03, CHENE);
      for (const s of [-1, 1]) { box(xt - 0.95, 0.42, zt + s * 0.72 - 0.15, xt + 0.95, 0.47, zt + s * 0.72 + 0.15, CHENE_C); for (const sx of [-1, 1]) box(xt + sx * 0.8 - 0.04, 0, zt + s * 0.72 - 0.12, xt + sx * 0.8 + 0.04, 0.42, zt + s * 0.72 + 0.12, CHENE); }
      G.push(C(0.17, 0.12, 0.08, 12, '#8a6d4a', xt + 0.3, 0.84, zt), S(0.05, '#c42d3a', xt + 0.26, 0.9, zt - 0.04), S(0.05, '#d9a33a', xt + 0.36, 0.9, zt + 0.03), S(0.05, '#7f9046', xt + 0.3, 0.92, zt + 0.07));
      G.push(S(0.1, '#c9a46a', xt - 0.4, 0.85, zt + 0.15, 2.2, 0.55, 0.8));
      G.push(C(0.035, 0.035, 0.26, 8, '#2f3a2a', xt - 0.05, 0.93, zt - 0.15), C(0.012, 0.03, 0.06, 6, '#2f3a2a', xt - 0.05, 1.09, zt - 0.15));
      for (const s of [-1, 1]) G.push(C(0.03, 0.022, 0.1, 8, '#d8dde0', xt + 0.12 + s * 0.12, 0.85, zt - 0.28));
      box(xt - 0.85, 0.8, zt - 0.3, xt - 0.5, 0.81, zt + 0.05, '#e8e6df');
      col(xt - 1.1, zt - 0.88, xt + 1.1, zt + 0.88);
    }
    // le vaisselier : son buffet, ses étagères et ses assiettes debout
    {
      const x0 = -104.4, x1 = -102.9, zf = -63.94;
      box(x0, 0, zf, x1, 0.9, zf + 0.48, '#7a5b3a'); box(x0 - 0.02, 0.9, zf, x1 + 0.02, 0.94, zf + 0.5, '#6b4a30');
      box(x0, 0.94, zf, x1, 2.1, zf + 0.04, '#7a5b3a'); for (const x of [x0, x1 - 0.04]) box(x, 0.94, zf, x + 0.04, 2.1, zf + 0.28, '#7a5b3a');
      box(x0 - 0.03, 2.1, zf, x1 + 0.03, 2.2, zf + 0.32, '#6b4a30');
      for (const y of [1.3, 1.7]) { box(x0, y - 0.025, zf, x1, y, zf + 0.26, '#7a5b3a'); for (let i = 0; i < 6; i++) G.push(C(0.12, 0.12, 0.012, 14, i % 2 ? '#f4f1ea' : '#d6dce8', x0 + 0.17 + i * 0.235, y + 0.13, zf + 0.08, 'z')); }
      for (let i = 0; i < 3; i++) box(x0 + 0.08 + i * 0.48, 0.12, zf + 0.48, x0 + 0.48 + i * 0.48, 0.8, zf + 0.49, '#6b4a30');
      col(x0, zf, x1, zf + 0.5);
    }
    // le frigo, les gamelles du chat (eau, croquettes) sur leur set, l'horloge (ses aiguilles : Maison), le calendrier
    box(-102.3, 0, -63.94, -101.66, 1.75, -63.3, '#e9e7e1'); box(-102.31, 1.0, -63.3, -102.28, 1.5, -63.28, '#9aa3ad'); col(-102.3, -63.94, -101.66, -63.3);
    box(-102.85, 0.03, -63.6, -102.35, 0.035, -63.3, '#4f6a7a');
    G.push(C(0.075, 0.06, 0.05, 12, '#c42d3a', -102.73, 0.06, -63.45), C(0.075, 0.06, 0.05, 12, '#2f4a6a', -102.47, 0.06, -63.45));
    G.push(C(0.06, 0.06, 0.01, 10, '#7a5a3a', -102.73, 0.08, -63.45), C(0.06, 0.06, 0.01, 10, '#4f93b8', -102.47, 0.08, -63.45));
    G.push(C(0.16, 0.16, 0.03, 20, '#f1ead8', -101.68, 2.15, -62.4, 'x'), C(0.18, 0.18, 0.025, 20, '#6b4a30', -101.69, 2.15, -62.4, 'x'));
    box(-101.68, 1.25, -63.3, -101.66, 1.7, -62.9, '#f4f1ea'); box(-101.69, 1.6, -63.28, -101.68, 1.68, -62.92, '#c42d3a');
    // la suspension au-dessus de la table, les rideaux bonne femme
    G.push(C(0.02, 0.02, 0.7, 6, FONTE, -104.0, HP - 0.35, -61.9), C(0.08, 0.3, 0.2, 14, '#2f5a35', -104.0, HP - 0.78, -61.9));
    for (const x of [-106.4, -103.2]) box(x - 0.48, 1.1, Z1 - 0.1, x + 0.48, 1.7, Z1 - 0.07, '#f4ede0');
  }

  /* -- le cellier */
  {
    box(-107.55, 0, -68.3, -107.15, 1.95, -65.0, '#8a7a62');
    const BOC = ['#c42d3a', '#d9a33a', '#7f9046', '#8e3b5a', '#e8c45a'];
    for (const [i, y] of [0.35, 0.8, 1.25, 1.7].entries()) { box(-107.55, y - 0.03, -68.3, -107.12, y, -65.0, '#9a8a72'); for (let z = -68.15; z < -65.15; z += 0.2) G.push(C(0.055, 0.055, 0.16, 8, BOC[(i + Math.round(z * 5)) % 5], -107.32, y + 0.08, z)); }
    col(-107.55, -68.3, -107.12, -65.0);
    box(-105.8, 0, -68.55, -104.8, 1.4, -68.2, '#6e5a44');
    for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) G.push(C(0.035, 0.035, 0.3, 6, r % 2 ? '#2f3a2a' : '#5d2a2a', -105.66 + c * 0.16, 0.15 + r * 0.21, -68.36, 'z'));
    col(-105.8, -68.55, -104.8, -68.2);
    box(-105.26, 0, -65.6, -104.66, 0.85, -65.0, '#f1efea'); G.push(C(0.2, 0.2, 0.02, 16, '#9fb3bf', -105.27, 0.45, -65.3, 'x')); col(-105.26, -65.6, -104.66, -65.0);
    for (const [z, c] of [[-67.0, '#2f3a2a'], [-66.85, '#2f3a2a'], [-66.55, '#7a2a24'], [-66.4, '#7a2a24']]) box(-104.95, 0.03, z - 0.06, -104.7, 0.35, z + 0.06, c);
    box(-107.0, 0.03, -64.6, -106.7, 0.45, -64.3, '#cbbd9c'); G.push(C(0.02, 0.02, 1.3, 5, '#9a7b55', -104.76, 0.7, -67.8));
  }

  /* -- la salle de bain : la baignoire à pattes, le lavabo sur son meuble, le miroir, la serviette, le panier */
  {
    box(-104.5, 0.16, -68.4, -103.79, 0.62, -66.7, '#f4f1ea'); box(-104.42, 0.4, -68.32, -103.87, 0.62, -66.78, '#d9e2e6');
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) G.push(S(0.05, LAITON, -104.15 + sx * 0.25, 0.1, -67.55 + sz * 0.72));
    G.push(C(0.015, 0.015, 0.25, 6, LAITON, -104.15, 0.75, -68.45));
    col(-104.54, -68.45, -103.75, -66.65);
    box(-102.16, 0, -67.9, -101.66, 0.78, -67.0, '#6b4a30'); box(-102.2, 0.78, -67.95, -101.66, 0.82, -66.95, '#e3dac6'); box(-102.05, 0.8, -67.75, -101.75, 0.86, -67.15, '#f4f1ea');
    box(-101.68, 1.1, -67.8, -101.66, 1.85, -67.1, '#8c6a32'); box(-101.69, 1.15, -67.75, -101.68, 1.8, -67.15, '#c9d3d6');
    col(-102.2, -67.95, -101.66, -66.95);
    box(-103.6, 0.95, -64.1, -102.8, 0.98, -64.07, LAITON); box(-103.5, 0.55, -64.12, -102.9, 0.95, -64.09, '#c96f3b');
    G.push(C(0.17, 0.15, 0.45, 10, '#9a7b55', -104.2, 0.23, -64.5)); col(-104.4, -64.7, -104.0, -64.3);
  }

  /* -- les toilettes : la cuvette, la chasse d'eau haute et sa chaîne, le lave-mains, une plante sur la fenêtre */
  {
    box(-101.19, 0, -68.5, -100.81, 0.42, -67.95, '#f4f1ea'); box(-101.21, 0.42, -68.5, -100.79, 0.45, -67.92, NOYER);
    box(-101.25, 1.85, -68.55, -100.75, 2.1, -68.35, '#f4f1ea'); G.push(C(0.015, 0.015, 1.4, 5, '#c9c9c9', -100.92, 1.15, -68.45), C(0.006, 0.006, 0.6, 4, LAITON, -100.82, 1.5, -68.33));
    col(-101.22, -68.55, -100.78, -67.9);
    box(-99.85, 0.75, -68.55, -99.4, 0.82, -68.2, '#f4f1ea'); col(-99.85, -68.55, -99.36, -68.2);
    G.push(C(0.07, 0.06, 0.12, 8, '#8e3b2e', -100, 1.14, -68.8), S(0.1, '#4f7a32', -100, 1.28, -68.8, 1, 0.8, 1));
  }

  /* -- l'entrée : le banc et ses bottes, les patères et les manteaux, le porte-parapluie, la console, le miroir, les clés,
     le tapis de couloir, le baromètre, l'applique */
  {
    box(-101.54, 0.42, -60.65, -101.19, 0.46, -59.55, CHENE_C); for (const z of [-60.55, -59.65]) box(-101.5, 0, z - 0.04, -101.23, 0.42, z + 0.04, CHENE);
    col(-101.54, -60.68, -101.17, -59.5);
    for (const [z, c] of [[-60.45, '#2f3a2a'], [-60.3, '#2f3a2a'], [-59.95, '#7a2a24'], [-59.8, '#7a2a24']]) box(-101.45, 0.03, z - 0.06, -101.2, 0.34, z + 0.06, c);
    box(-101.54, 1.65, -60.7, -101.5, 1.75, -59.5, CHENE);
    for (const [z, c] of [[-60.45, '#3f5a3a'], [-60.05, '#6b4a30'], [-59.72, '#2f4a6a']]) { box(-101.5, 0.9, z - 0.14, -101.32, 1.68, z + 0.14, c); box(-101.48, 1.55, z - 0.17, -101.3, 1.7, z + 0.17, c); }
    G.push(C(0.12, 0.1, 0.5, 10, '#2b4f5a', -98.75, 0.25, -59.78)); G.push(C(0.015, 0.015, 0.9, 5, '#2b2b2e', -98.72, 0.6, -59.75), C(0.015, 0.015, 0.85, 5, '#7a2a24', -98.8, 0.55, -59.8));
    col(-98.9, -59.95, -98.6, -59.6);
    box(-99.66, 0.78, -64.4, -99.36, 0.82, -63.4, NOYER); for (const z of [-64.35, -63.45]) box(-99.62, 0, z - 0.03, -99.58, 0.78, z + 0.03, NOYER);
    box(-99.37, 1.1, -64.3, -99.35, 1.85, -63.5, LAITON); box(-99.38, 1.15, -64.25, -99.37, 1.8, -63.55, '#c9d3d6');
    G.push(C(0.1, 0.08, 0.04, 10, '#8a6d4a', -99.5, 0.84, -63.65)); box(-99.58, 0.82, -64.2, -99.42, 0.83, -63.95, '#f4f1ea');
    col(-99.66, -64.42, -99.36, -63.38);
    box(-100.9, 0.03, -66.5, -100.0, 0.04, -59.7, '#8e3b2e'); box(-100.82, 0.04, -66.4, -100.08, 0.043, -59.8, '#b8694a');
    G.push(C(0.12, 0.12, 0.03, 16, '#6b4a30', -98.47, 1.55, -60.05, 'x'), C(0.1, 0.1, 0.01, 16, '#f1ead8', -98.48, 1.55, -60.05, 'x'));
    G.push(C(0.05, 0.05, 0.4, 8, LAITON, -100.0, HP - 0.2, -61.0), C(0.14, 0.2, 0.16, 12, '#e8d5a8', -100.0, HP - 0.48, -61.0));
    G.push(C(0.05, 0.05, 0.4, 8, LAITON, -100.45, HP - 0.2, -64.8), C(0.14, 0.2, 0.16, 12, '#e8d5a8', -100.45, HP - 0.48, -64.8));
  }

  /* -- la lumière (modeles.js : definirInterieur) : le soleil coupé dedans, une pénombre chaude, les lampes pièce par pièce
     (la lumière ne traverse pas les cloisons) */
  const P = (k, lampes) => PIECES[k].map(([x0, z0, x1, z1]) => ({ x0, z0, x1, z1, lampes }));
  const lumiere = {
    min: [X0 - 0.05, -0.5, Z0 - 0.05], max: [X1 + 0.05, HP + 0.06, Z1 + 0.05],
    couleur: [1.0, 0.8, 0.58], fond: [0.42, 0.39, 0.35], force: 1.25, portee: 0.42, relief: true,
    pieces: [...P('cuisine', [[-104.0, 2.0, -61.9], [-106.6, 2.0, -60.6]]), ...P('cellier', [[-106.1, 2.2, -66.3]]), ...P('sdb', [[-103.1, 2.2, -66.3]]), ...P('wc', [[-100.45, 2.2, -67.7]]),
      ...P('entree', [[-100.0, 2.0, -61.0], [-100.45, 2.0, -64.8]]), ...P('sejour', [[-95.2, 2.0, -61.9], [-95.2, 0.5, -63.3], [-92.7, 1.2, -61.1]]), ...P('chambre', [[-95.4, 2.1, -66.4], [-92.7, 0.95, -67.6], [-92.7, 0.95, -65.4]])],
    lampes: [[-100.0, 2.0, -62.0]],
  };
  // ce qui bouge (Maison) : le balancier et les aiguilles de la comtoise, les aiguilles de l'horloge de la cuisine, le feu,
  // les guirlandes du sapin, la vapeur de la marmite
  const anim = {
    comtoise: { x: -97.92, z: -59.68 + -0.2, yCadran: 1.72, yPivot: 1.4, h: Math.PI }, horloge: { x: -101.665, y: 2.15, z: -62.4 },
    feu: { x: -95.2, y: 0.1, z: -63.88 }, sapin: { x: -95.2, z: -59.98 }, marmite: { x: -107.2, y: 1.16, z: -61.75 },
  };
  // (la caméra : les grands meubles l'arrêtent aussi, et les deux vantaux ouverts du séjour)
  murs.push([-98.22, -59.89, -97.62, -59.45], [-98.33, -67.9, -97.71, -66.3], [-104.4, -63.94, -102.9, -63.44], [-92.81, -64.08, -92.45, -62.92], [-102.3, -63.94, -101.66, -63.3],
    [-98.34, -61.87, -97.69, -61.79], [-98.34, -60.61, -97.69, -60.53]);
  return { G, boites, murs, lumiere, anim };
}

/* ------------------------------------------------------------ la porte d'entrée (son vantail, monde.js la pose)
   Le vantail ancien (deux panneaux moulurés en bas, le haut vitré et son croisillon, le bouton et la fente de laiton), sa
   charnière à l'ouest ; il s'ouvre vers l'intérieur (rotation positive). En bas, la chatière et son volet (qui bat quand le
   chat passe). Rend { pivot, volet }. */
export function porteMaison(couleur = '#3e4f63') {
  const g = [], L = 1.13, H = 2.22, E = 0.06, x0 = 0.01;
  g.push(B(L, H, E, couleur, x0 + L / 2, H / 2, 0));
  for (const s of [-1, 1]) for (const f of [1, -1]) g.push(B(0.38, 0.85, 0.015, couleur === '#3e4f63' ? '#334255' : couleur, x0 + L / 2 + s * 0.24, 0.72, f * (E / 2 + 0.006)));
  for (const f of [1, -1]) { g.push(B(0.84, 0.62, 0.012, '#2f3c4f', x0 + L / 2, 1.68, f * (E / 2 + 0.004))); g.push(B(0.035, 0.62, 0.02, couleur, x0 + L / 2, 1.68, f * (E / 2 + 0.008)), B(0.84, 0.035, 0.02, couleur, x0 + L / 2, 1.68, f * (E / 2 + 0.008))); }
  for (const f of [1, -1]) g.push(S(0.035, LAITON, x0 + L - 0.13, 1.08, f * (E / 2 + 0.03)));
  g.push(B(0.24, 0.045, 0.015, LAITON, x0 + L / 2, 1.26, E / 2 + 0.008));
  // la chatière : son cadre (le volet est à part)
  const xc = CHATIERE.x - (-100.575);
  for (const f of [1, -1]) { g.push(B(0.26, 0.03, 0.02, '#e9e7e1', xc, 0.33, f * (E / 2 + 0.008)), B(0.26, 0.03, 0.02, '#e9e7e1', xc, 0.08, f * (E / 2 + 0.008))); for (const s of [-1, 1]) g.push(B(0.03, 0.28, 0.02, '#e9e7e1', xc + s * 0.115, 0.205, f * (E / 2 + 0.008))); }
  const pivot = new THREE.Group(); pivot.name = 'porte de la maison';
  return { geos: g, pivot, xc };
}

/* ------------------------------------------------------------ la maison côté jeu */
const NUIT = new THREE.Color('#ffcf8a'), JOUR = new THREE.Color('#2f3c4f'), VITRE = new THREE.Color();
export class Maison {
  // c : { jeu, scene, gestes, hud, ctrl, cam, son, camera, tel, chat, monde : MONDE_MAISON (monde.js : maisonCreuse),
  // dormir(fin) : la nuit passe (main.js), refus() : pourquoi on ne dort pas (ou null), regarder(dedans) : la vue }
  constructor(c) {
    this.c = c; const M = c.monde;
    this.porte = M.porte; this.volet = M.volet; this.int = M.interieur; this.vitres = M.vitres; this.colPorte = M.colPorte;
    this.murs = M.murs; this.A = M.anim;
    const h = c.hud;
    this.etq = { entrer: h.action('Entrer à la maison'), sortir: h.action('Sortir'), lit: h.action('Dormir') };
    this.etiquettes = Object.values(this.etq);
    this.B = { ...ENTREE, battant: { obj: this.porte, a: 1.5 } };
    this.couche = false; this.tFeu = 0; this.tTic = 0; this.tic = false; this.voletA = 0; this.fumee = 0;
    this.construireVie();
  }
  get ici() { return this.c.jeu.dedans === 'maison'; }
  pres(p, d) { const j = this.c.jeu.joueur.pos; return Math.hypot(j.x - p.x, j.z - p.z) < d; }
  get porteDehors() { const j = this.c.jeu; return !j.dedans && !j.auVolant && this.pres(ENTREE.dehors, 2.2); }
  get porteDedans() { return this.ici && this.pres(ENTREE.dedans, 1.3); }
  get litProche() { return this.ici && !this.couche && this.pres(LIT.devant, 1.25); }

  /* -- ce qui vit dedans : le feu (des flammes qui dansent), le balancier et les aiguilles de la comtoise, l'horloge de la
     cuisine, les guirlandes du sapin, la vapeur de la marmite. Des maillages à part, petits, dessinés avec l'intérieur. */
  construireVie() {
    const A = this.A, g = this.int;
    const additif = c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
    // le feu : trois flammes en croix (deux plans chacune)
    this.flammes = [];
    // (une flamme : deux plans en croix, un seul maillage)
    const geoF = mergeGeometries([new THREE.PlaneGeometry(0.22, 0.42).translate(0, 0.21, 0), new THREE.PlaneGeometry(0.22, 0.42).translate(0, 0.21, 0).rotateY(Math.PI / 2)]), matF = additif('#ff9a3a'), matC = additif('#ffd27a');
    for (let i = 0; i < 4; i++) {
      const f = new THREE.Mesh(geoF, i === 3 ? matC : matF);
      f.position.set(A.feu.x + (i - 1.5) * 0.13, A.feu.y, A.feu.z + (i % 2) * 0.05); f.userData.ph = i * 1.7;
      if (i === 3) f.scale.setScalar(0.7);
      g.add(f); this.flammes.push(f);
    }
    // la comtoise : le balancier (une tige et sa lentille de laiton), ses deux aiguilles ; l'horloge de la cuisine
    const C0 = A.comtoise, laiton = new THREE.MeshLambertMaterial({ color: '#c9a55a' }), noir = new THREE.MeshBasicMaterial({ color: '#1e1c1a' });
    this.balancier = new THREE.Group(); this.balancier.position.set(C0.x, C0.yPivot, C0.z - 0.0);
    this.balancier.add(new THREE.Mesh(mergeGeometries([new THREE.BoxGeometry(0.012, 0.75, 0.01).translate(0, -0.37, 0).toNonIndexed(), new THREE.CylinderGeometry(0.075, 0.075, 0.015, 16).rotateX(Math.PI / 2).translate(0, -0.78, 0).toNonIndexed()]), laiton));
    g.add(this.balancier);
    const aiguille = (l, e) => new THREE.Mesh(new THREE.BoxGeometry(e, l, 0.004).translate(0, l / 2 - 0.02, 0), noir);
    this.aigC = [aiguille(0.09, 0.012), aiguille(0.14, 0.008)];
    for (const a of this.aigC) { a.position.set(C0.x, C0.yCadran, C0.z + 0.004); a.rotation.y = Math.PI; g.add(a); }
    const H0 = A.horloge;
    this.aigH = [aiguille(0.08, 0.012), aiguille(0.12, 0.008)];
    for (const a of this.aigH) { a.position.set(H0.x + 0.022, H0.y, H0.z); a.rotation.order = 'YXZ'; a.rotation.y = Math.PI / 2; g.add(a); }
    // les guirlandes du sapin : trois couleurs qui s'allument tour à tour
    this.guirlandes = [];
    const S0 = A.sapin;
    for (let k = 0; k < 3; k++) {
      const pts = [];
      for (let i = 0; i < 14; i++) { const u = (i + k / 3) / 14, a = u * 21 + k * 2.1, y = 0.5 + u * 1.45, r = 0.5 * (1 - (y - 0.45) / 1.75) + 0.04; pts.push(S(0.018, '#ffffff', S0.x + Math.sin(a) * r, y, S0.z + Math.cos(a) * r * 0.92)); }
      const m = new THREE.Mesh(fusion(pts), new THREE.MeshBasicMaterial({ color: ['#ffd27a', '#ff5a4a', '#8fd0ff'][k], fog: false }));
      g.add(m); this.guirlandes.push(m);
    }
    // la vapeur de la marmite : quatre volutes blanches qui montent et s'effacent
    this.vapeurs = [];
    const matV = new THREE.MeshBasicMaterial({ color: '#f4f1ea', transparent: true, opacity: 0.25, depthWrite: false, fog: false });
    for (let i = 0; i < 4; i++) { const v = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), matV.clone()); v.userData.ph = i / 4; g.add(v); this.vapeurs.push(v); }
  }

  /* -- l'action (E, une étiquette touchée) : rend vrai si elle concernait la maison */
  agir() {
    if (this.couche) return true;
    if (this.porteDedans) { this.passer(false); return true; }
    if (this.litProche) { const non = this.c.refus(); if (non) this.c.hud.dire(non); else this.coucher(); return true; }
    if (this.porteDehors) { this.passer(true); return true; }
    return false;
  }
  // passer la porte : elle s'ouvre, on passe le seuil (fondu au noir), elle se referme ; le chat tout près, ou dans les
  // bras, passe avec nous (chat.js : suivreMaison)
  passer(entrer) {
    const c = this.c;
    c.ctrl.relacher();
    this.colPorte.fantome = true;
    c.gestes.passer(this.B, entrer, {
      fondu: noir => $('fondu').classList.toggle('noir', noir),
      passe: () => {
        c.jeu.dedans = entrer ? 'maison' : false; c.cam.pret = false; c.cam.yaw = entrer ? Math.PI : 0;
        c.regarder(entrer);
        if (c.chat) c.chat.suivreMaison(entrer, c.jeu.joueur.pos);
        this.voir(true);
      },
      fin: () => { this.colPorte.fantome = false; },
    });
  }
  // se coucher : on s'assoit au bord du lit, le noir, la nuit passe (main.js : dormir), on se relève au matin
  coucher() {
    const c = this.c;
    c.ctrl.relacher();
    if (c.chat && c.chat.porte) c.chat.lacher(); // (le chat dans les bras : il saute sur le lit ; dormir le couche au pied)
    this.couche = true;
    c.gestes.asseoir({ devant: LIT.devant, chaise: LIT.chaise }, () => {
      c.jeu.joueur.clavier = false;
      c.dormir(() => {
        c.gestes.lever({ devant: LIT.devant, chaise: LIT.chaise }, () => { this.couche = false; });
      });
    });
  }

  // (essais : téléporté dedans, ou dehors)
  placer(dedans) { const c = this.c; c.jeu.dedans = dedans ? 'maison' : false; c.regarder(dedans); c.cam.pret = false; this.voir(true); }
  // l'intérieur dessiné (dedans, ou la caméra à moins de 40 m : on le voit par les fenêtres) ; les vitres, plus claires de
  // près (on voit au travers), sombres de loin (l'intérieur n'y est plus) et chaudes la nuit (les lampes)
  voir(force = false) {
    const cam = this.c.camera.position, d = Math.hypot(cam.x - MAISON.cx, cam.z - MAISON.cz), pres = this.ici || d < 40;
    if (this.int.visible !== pres || force) this.int.visible = pres;
    const n = UNI.uNuit.value, loin = pres ? 0 : 1, m = this.vitres.material;
    m.opacity = mix(pres ? 0.14 : 0.9, pres ? 0.1 : 0.92, n);
    m.color.copy(VITRE.copy(JOUR).lerp(NUIT, n * (0.35 + 0.65 * loin)));
  }

  /* -- chaque image : les étiquettes, ce qu'on voit, ce qui vit. Rend vrai si une étiquette de la maison est proposée. */
  // (bloque : une autre étiquette passe avant, « Danser » sur la piste toute proche ; au bord du lit, pendant la fête, une
  // phrase dit pourquoi on ne dort pas, une fois en arrivant : mission4.js, refusDormir)
  maj(dt, t, bloque = false) {
    const c = this.c, h = c.hud, libre = !bloque && !c.tel.ouvert && !c.gestes.actif && !c.jeu.joueur.service;
    this.voir();
    const dehors = libre && this.porteDehors, dedans = libre && this.porteDedans, pres = libre && this.litProche, non = pres && c.refus(), lit = pres && !non;
    if (non && !this.nonDit) { this.nonDit = true; h.dire(non); } else if (!pres) this.nonDit = false;
    h.placer(this.etq.entrer, ENTREE.dehors.x, 2.6, ENTREE.dehors.z - 0.6, dehors);
    // (« Sortir » : devant soi, à hauteur des yeux ; entré, la porte est dans le dos, et la caméra, contre elle, ne voit pas
    // au-dessus de la tête)
    { const j = c.jeu.joueur; h.placer(this.etq.sortir, j.pos.x + Math.sin(j.h) * 0.6, 1.9, j.pos.z + Math.cos(j.h) * 0.6, dedans); }
    h.placer(this.etq.lit, LIT.etq.x, LIT.etq.y, LIT.etq.z, lit);
    this.vivre(dt, t);
    return dehors || dedans || lit;
  }
  vivre(dt, t) {
    const c = this.c, m = heureDe(c.jeu.minutes), vu = this.int.visible;
    // le feu : il brûle le matin (de 6 h 30 à 9 h 30) et le soir (de 17 h à 1 h) ; le reste du temps, des braises
    const feu = (m >= 390 && m < 570) || m >= 1020 || m < 60;
    for (const f of this.flammes) {
      f.visible = vu && feu;
      if (!f.visible) continue;
      const p = f.userData.ph, k = 0.75 + 0.25 * Math.sin(t * 9.3 + p) * Math.sin(t * 5.1 + p * 2) + 0.12 * Math.sin(t * 17 + p);
      f.scale.set(0.9 + 0.15 * Math.sin(t * 7 + p), k, 1); f.rotation.y = 0.3 * Math.sin(t * 2 + p);
    }
    const cam = c.camera.position, dF = Math.hypot(cam.x - this.A.feu.x, cam.z - this.A.feu.z);
    if (feu && this.ici && (this.tFeu -= dt) <= 0) { this.tFeu = 0.3; c.son.feu(Math.max(0, 1 - dF / 7) ** 2 * 0.8); }
    if (!vu) return;
    // la comtoise : un balancier qui bat la seconde (2 s l'aller-retour), le tic-tac de près ; les aiguilles à l'heure du jeu
    const a = Math.sin(t * Math.PI) * 0.11; this.balancier.rotation.z = a;
    const hh = m / 60, ah = -(hh % 12) / 12 * Math.PI * 2, am = -(m % 60) / 60 * Math.PI * 2;
    this.aigC[0].rotation.z = ah; this.aigC[1].rotation.z = am;
    this.aigH[0].rotation.x = -ah; this.aigH[1].rotation.x = -am;
    if (this.ici) {
      const d = Math.hypot(cam.x - this.A.comtoise.x, cam.z - this.A.comtoise.z), s = Math.sign(a);
      if (s !== this.tic && d < 6) { this.tic = s; c.son.tic(Math.max(0, 1 - d / 6), s > 0); }
    }
    // les guirlandes : tour à tour, et toutes ensemble de temps en temps
    const ph = Math.floor(t * 1.3) % 6;
    for (let k = 0; k < 3; k++) this.guirlandes[k].visible = ph >= 3 || ph === k;
    // la vapeur de la marmite
    for (const v of this.vapeurs) {
      const u = (t * 0.35 + v.userData.ph) % 1, M0 = this.A.marmite;
      v.position.set(M0.x + Math.sin(u * 9 + v.userData.ph * 6) * 0.04, M0.y + u * 0.55, M0.z + Math.cos(u * 7) * 0.03);
      v.scale.setScalar(0.6 + u * 1.6); v.material.opacity = 0.22 * (1 - u) * lisse(u * 5);
    }
    // le volet de la chatière : il bat quand le chat passe, puis retombe
    if (this.volet) { const ch = c.chat, z = ch ? ch.z : 0, pres = ch && Math.abs(ch.x - CHATIERE.x) < 0.3 && Math.abs(z - CHATIERE.z) < 0.35 && ch.y < 0.2; const but = pres ? (z > CHATIERE.z ? -1.1 : 1.1) : 0; this.voletA += (but - this.voletA) * Math.min(1, dt * (pres ? 12 : 3)); this.volet.rotation.x = this.voletA * (1 - Math.min(1, Math.abs(this.porte.rotation.y) * 3)); }
  }
  // la caméra dedans : derrière soi, à hauteur d'homme, sous les poutres (camera.js : interieur)
  camera(dt) {
    const c = this.c, j = c.jeu.joueur, d = c.cam.interieur(dt, j.pos.x, j.pos.z, j.h, j.v, this.murs, MAISON.HP - 0.15, PORTES_CAM);
    const voir = d > 0.45 || c.gestes.actif;
    if (j.m.groupe.visible !== voir) j.m.groupe.visible = voir;
  }
  // le bruit des pas : le parquet, les tomettes, le carrelage
  sol(x, z) { const p = pieceDe(x, z); return p === 'sejour' || p === 'chambre' ? 'bois' : 'paves'; }
}
// les embrasures des portes (la caméra y passe sous le linteau)
const PORTES_CAM = [[-101.7, -61.65, -101.5, -60.75], [-101.7, -66.0, -101.5, -65.2], [-98.5, -61.85, -98.3, -60.55], [-106.45, -64.1, -105.55, -63.9], [-100.85, -66.95, -100.1, -66.85], [-98.05, -64.45, -97.2, -64.15], [-100.6, -59.5, -99.4, -59.0]];

// ce que monde.js a construit pour la maison (maisonCreuse) : l'intérieur, les vitres, la porte, sa chatière, sa boîte
export const MONDE_MAISON = {};
