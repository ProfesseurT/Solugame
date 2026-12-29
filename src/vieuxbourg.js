// Le Vieux Bourg, le quartier ancien qui enserre l'église Saint-Vincent (Teddy, 23/12/2026 : « tu ajoutes des maisons et un
// vrai quartier derrière l'église, afin de remplir. Tu vas mettre des grosses maisons d'époque, histoire que l'église se
// fonde un peu dans la masse. »). Autour de l'église, là où il n'y avait que de l'herbe : au nord, derrière Chez Paulette
// et le parking, la rue du Presbytère (pavée, depuis le parvis de la mairie), son mail de tilleuls le long du parking, une
// rangée de quatre grandes maisons (un hôtel particulier en tuffeau à toit à croupes, une maison de maître en moellons,
// une maison à pans de bois pignon sur rue, une maison enduite à porche cocher) ; par la venelle des Chantres, entre deux
// pignons, la cour du Cloître et ses trois maisons (le presbytère, la maison des chanoines, une maison enduite), leurs
// jardins clos de murs ; à l'est, la placette du Cloître, la ruelle du Clos qui longe le mur de la vigne du voisin et le
// flanc nord de l'église, puis la venelle du Chevet qui tourne derrière le chœur, bordée de cinq hautes maisons étroites
// adossées au mur du jardin du Presbytère (jardin.js ; jusqu'au 27/12/2026, la clôture de Solumatic ; deux à pans de bois, une à porche cocher, une à pignon sur rue), jusqu'au trottoir
// du pied du chœur (la placette de la rue du Chevet : on fait le tour de l'église).
// De grosses maisons d'époque du Val de Loire : deux étages et des combles, des toits d'ardoise hauts et pentus, des
// lucarnes à fronton, de grandes souches de cheminée en brique et tuffeau, corniches, bandeaux, chaînes d'angle harpées,
// encadrements, perrons, balconnets, porches cochers et leurs chasse-roues, lanternes en applique. Elles montent à
// 11,7 à 15,2 m au faîtage : les bas-côtés de l'église (14,75 m) se fondent dans leurs toits.
//
// Ici : le plan (VB), la nature du sol (solVieuxBourg : vehicules.js), la construction (construireVieuxBourg : monde.js
// l'appelle après la rue du Chevet). Tout est fondu dans le décor du quartier (K.bati) ; les détails fins (barreaux,
// descentes d'eau) sont dessinés de près seulement (userData.detail). Rien n'est tiré au sort dans le tirage du monde : le
// quartier a le sien (hasard(2312)) ; ses collisions sont posées une fois les herbes semées, les herbes de ses maisons, de
// ses murs et de ses rues réduites à rien. Ce qu'on renverse (poubelles, boîtes aux lettres, poteaux, réverbères :
// mobilier.js) est au rang 4 du registre, après la rue du Chevet : aucun numéro d'une partie enregistrée ne bouge.
import { blanchir } from './blancs.js';
import * as THREE from 'three';
import { B, C, S, souche as fume, toit, teinter, T, poser, lignesFil } from './modeles.js';
import { renversable, lier } from './mobilier.js';
import { hasard, assombrir } from './outils.js';

/* ------------------------------------------------------------------ le plan
   Les rues (leur chaussée pavée, [x0, z0, x1, z1]) ; rue : la rue du Presbytère, du parvis de la mairie à la placette ;
   trottoir : son trottoir nord, au pied des façades (coupé par la venelle des Chantres) ; mail : le terre-plein de
   tilleuls entre elle et le parking de l'église ; placette : la placette du Cloître ; clos : la ruelle du Clos, le long
   du mur de la vigne ; chevet : la venelle du Chevet, derrière le chœur ; passage : son bout, jusqu'au trottoir du pied
   du chœur (monde.js : CHEVET.parvis) ; chantres : la venelle des Chantres ; cour : la cour du Cloître. facade : le nu
   des façades de chaque rangée. */
export const VB = {
  rue: [103.004, -83.0, 137.6, -78.2], trottoir: [103.004, -84.6, 144.4, -83.0], mail: [113.0, -78.2, 137.6, -73.004],
  placette: [137.6, -83.0, 144.4, -73.004], clos: [144.4, -78.0, 179.0, -73.9], chevet: [175.5, -74.4, 179.0, -42.2],
  passage: [169.404, -42.2, 179.0, -38.404], chantres: [116.6, -99.6, 120.6, -83.0], cour: [104.2, -103.6, 144.4, -99.6],
  facade: { rue: -84.6, cour: -103.6, chevet: 179.0 },
  // (sa ligne du réseau : une impasse, depuis le bout de l'antenne de la mairie ; entre la voiture garée devant la mairie
  // et sa façade, puis l'axe de la rue jusqu'à la placette)
  reseau: [[95, -76.5], [96.6, -80.4], [104, -80.6], [141, -80.6]],
};
const PAVE = ['rue', 'trottoir', 'placette', 'clos', 'chevet', 'passage', 'chantres', 'cour'];
// la nature du sol dans le quartier (vehicules.js : natureSol) : ses pavés, le stabilisé du mail ; sinon rien
export function solVieuxBourg(x, z) {
  if (x < 103 || x > 179 || z < -103.6 || z > -38.4) return null;
  for (let i = 0; i < PAVE.length; i++) { const q = VB[PAVE[i]]; if (x > q[0] && x < q[2] && z > q[1] && z < q[3]) return 'paves'; }
  const m = VB.mail;
  return x > m[0] && x < m[2] && z > m[1] && z < m[3] ? 'gravier' : null;
}

// les couleurs (modeles.js : TYPES ; celles du bourg, monde.js) ; la brique et le hourdis posés par teinter
const TUF = '#ebe0c6', ARD = '#5d626e', ARD2 = '#686d78', ARD3 = '#62666f', PIERRE = '#e3dac6', APPUI = '#d9cdb2', TAILLE = '#e8decb';
const MOELLONS = ['#cdbf9f', '#c7b593', '#d3c4a3'], ENDUITS = ['#e6d4b0', '#ead9bb', '#dfcaa4', '#e9d2a8'], SOCLE = '#b9a98b';
const PAVES = '#a89c88', GROS = '#cdb998', TROTT = '#bdb19b', BORDURE = '#d9cdb2', STAB = '#cfc1a0';
const BLANC = '#efe7d6', VITRE = '#2f3c4f', ALLUMEE = '#4a3a2a', FER = '#25262a', BOIS = '#6b4a30', BRIQUE = '#a8634a', ZINC = '#7a7f88', LAMPE = '#ffe1a0', NOIR = '#2d2d33';

/* Des quadrilatères plaqués sur un mur (encadrements, chaînes d'angle, châssis, vitres, petits-bois), regroupés par
   couleur : deux triangles chacun, au lieu des douze d'un bloc, pour un relief qu'on ne voit pas. face : sur une façade
   (normale le long de z, sens f) ; cote : sur un pignon (normale le long de x, sens s). */
class Plaques {
  constructor() { this.m = new Map(); }
  liste(c, type) { const k = c + '|' + (type ?? ''); let l = this.m.get(k); if (!l) this.m.set(k, l = { c, type, p: [] }); return l.p; }
  face(c, x, y, z, f, l, hh, type) {
    const u = l / 2, v = hh / 2, a = [x + u * f, y - v, z], b = [x - u * f, y - v, z];
    this.liste(c, type).push(...a, b[0], y + v, z, ...b, ...a, a[0], y + v, z, b[0], y + v, z);
  }
  cote(c, x, y, z, s, l, hh, type) {
    const u = l / 2, v = hh / 2, a = [x, y - v, z - u * s], b = [x, y - v, z + u * s];
    this.liste(c, type).push(...a, x, y + v, b[2], ...b, ...a, x, y + v, a[2], x, y + v, b[2]);
  }
  finir(L) {
    for (const { c, type, p } of this.m.values()) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals();
      L.push(teinter(g, c, type));
    }
    this.m.clear();
  }
}
// une pièce de bois de biais, plaquée sur une façade (un pan de bois) : de (x0, y0) à (x1, y1), en z
const biais = (x0, y0, x1, y1, z, c, ep = 0.13) => {
  const g = new THREE.BoxGeometry(Math.hypot(x1 - x0, y1 - y0), ep, 0.07);
  g.rotateZ(Math.atan2(y1 - y0, x1 - x0)); g.translate((x0 + x1) / 2, (y0 + y1) / 2, z);
  return teinter(g, c);
};
/* Un toit à croupes (quatre pans) sur des murs w x d dont le haut est en y : le faîtage le long de x, haut de ht ; pans
   épais, débord tout autour, dessous en voliges, faîtière, deux épis de zinc. Rend une liste de morceaux. */
export function croupes(w, d, ht, c, y) {
  const e = 0.45, ep = 0.18, A = w / 2 + e, E = d / 2 + e, r = Math.max(0.4, A - E * 0.92), y0 = y - 0.1, y1 = y + ht;
  const P = [], D = [];
  const quad = (L, p0, p1, p2, p3, n) => {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2], vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    if ((uy * vz - uz * vy) * n[0] + (uz * vx - ux * vz) * n[1] + (ux * vy - uy * vx) * n[2] < 0) [p1, p3] = [p3, p1];
    L.push(...p0, ...p1, ...p2, ...p0, ...p2, ...p3);
  };
  for (const s of [1, -1]) {
    quad(P, [-A, y0 + ep, s * E], [A, y0 + ep, s * E], [r, y1 + ep, 0], [-r, y1 + ep, 0], [0, 1, s]);         // les longs pans
    quad(P, [s * A, y0 + ep, -E], [s * A, y0 + ep, E], [s * r, y1 + ep, 0], [s * r, y1 + ep, 0.001], [s, 1, 0]); // les croupes
    quad(P, [-A, y0, s * E], [A, y0, s * E], [A, y0 + ep, s * E], [-A, y0 + ep, s * E], [0, 0, s]);             // la rive d'égout
    quad(P, [s * A, y0, -E], [s * A, y0, E], [s * A, y0 + ep, E], [s * A, y0 + ep, -E], [s, 0, 0]);
  }
  quad(D, [-A, y0, -E], [A, y0, -E], [A, y0, E], [-A, y0, E], [0, -1, 0]);
  const geo = (p, coul) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return teinter(g, coul); };
  const L = [geo(P, c), geo(D, '#5a3f2b'), B(2 * r + 0.3, 0.12, 0.3, '#8c5a44', 0, y1 + ep, 0)];
  for (const s of [1, -1]) L.push(C(0, 0.07, 0.9, 5, ZINC, s * r, y1 + ep + 0.5, 0), S(0.09, ZINC, s * r, y1 + ep + 0.12, 0, 1, 1, 1, 0));
  return L;
}

/* ------------------------------------------------------------------ une grande maison d'époque
   o : x, z (son centre), w (la façade), d, h (le haut des murs), rot (0 : la façade vers +z), etages (les niveaux), h0 (la
   hauteur du rez-de-chaussée), nf (les travées) ou cols (leurs places le long de la façade), porte, porche (leur travée),
   toit ('pans' : le faîtage le long de la façade ; 'croupes' ; 'pignon' : pignon sur rue), ht, ardoise, mur, chaines (les
   chaînes d'angle harpées : un mur de moellons ou enduit), volets, luc (les travées des lucarnes à fronton), balcon (les
   balconnets de l'étage noble), pans (les étages à pans de bois, en encorbellement), mit ({ g, d } : mitoyenne à gauche, à
   droite : rien sur ce pignon), seuil (la profondeur de la marche), lanterne (sa travée). Repère : la façade en z = d / 2,
   x le long d'elle. Rend son emprise au sol [x0, z0, x1, z1]. */
function batir(o, K, rnd) {
  const L = [], Q = new Plaques(), { w, d, h } = o, nE = o.etages, H0 = o.h0 ?? 3.3, He = nE > 1 ? (h - H0 - 0.35) / (nE - 1) : 0;
  const mur = o.mur || TUF, taille = !o.chaines, cadre = taille ? APPUI : TAILLE, mit = o.mit || {}, ard = o.ardoise || ARD;
  const cols = o.cols || Array.from({ length: o.nf }, (_, i) => -w / 2 + (i + 0.5) * w / o.nf), jz = o.pans ? 0.3 : 0;
  const base = e => (e === 0 ? 0 : H0 + (e - 1) * He);
  // le volume : le soubassement, les murs ; à pans de bois, les étages avancent de 30 cm sur la rue (le hourdis enduit)
  L.push(B(w + 0.12, 0.7, d + 0.12, SOCLE, 0, 0.35, 0));
  if (o.pans) L.push(B(w, H0, d, mur, 0, H0 / 2, 0), B(w, h - H0, d + jz, ENDUITS[1], 0, (H0 + h) / 2, jz / 2));
  else L.push(B(w, h, d, mur, 0, h / 2, 0));
  const zF = e => d / 2 + (e > 0 ? jz : 0), dT = d + jz, zT = jz / 2, murHaut = o.pans ? ENDUITS[1] : mur;
  // le toit
  const ht = o.ht;
  if (o.toit === 'croupes') L.push(...croupes(w, d, ht, ard, h));
  else L.push(...toit(w, dT, ht, ard, 0, h, zT, o.toit === 'pignon', { mur: murHaut, rive: o.toit === 'pignon' ? 0.3 : mit.g || mit.d ? 0.1 : 0.24, egout: 0.42 }));
  // la corniche moulurée sous l'égout (deux assises) ; les bandeaux d'étage, en façade
  const corniche = (lx, lz, x, z) => L.push(B(lx, 0.3, lz, APPUI, x, h - 0.15, z), B(lx + (lx > lz ? 0 : 0.1), 0.1, lz + (lz > lx ? 0 : 0.1), PIERRE, x, h + 0.02, z));
  if (o.toit !== 'pignon') for (const s of [1, -1]) corniche(w + 0.1, 0.24, 0, s * (d / 2 + 0.1) + (s > 0 ? jz : 0));
  if (o.toit !== 'pans') for (const s of [1, -1]) if (!(s < 0 ? mit.g : mit.d)) corniche(0.24, dT + (o.toit === 'croupes' ? 0.44 : 0), s * (w / 2 + 0.1), zT);
  if (!o.pans) for (let e = 1; e < nE; e++) L.push(B(w + 0.06, 0.2, 0.1, APPUI, 0, base(e) - 0.06, d / 2 + 0.04));
  // les chaînes d'angle harpées, aux angles libres
  if (!taille) for (const sx of [1, -1]) for (const sz of [1, -1]) {
    const libre = !(sx < 0 ? mit.g : mit.d), haut = o.pans && sz > 0 ? H0 - 0.3 : h - 0.5;
    for (let i = 0, y = 0.95; y < haut; i++, y += 0.5) {
      const lx = i % 2 ? 0.34 : 0.6;
      Q.face(TAILLE, sx * (w / 2 - lx / 2), y, sz * (d / 2 + 0.006), sz, lx, 0.46);
      if (libre) Q.cote(TAILLE, sx * (w / 2 + 0.006), y, sz * (d / 2 - (0.94 - lx) / 2), sx, 0.94 - lx, 0.46);
    }
  }
  // une fenêtre : son encadrement de pierre, le châssis blanc, la vitre (certaines allumées), les petits-bois ; en façade,
  // l'appui, les volets, le balconnet de fer
  const baie = (x, y, lw, lh, f, z, e, i) => {
    const zf = f * z;
    if (!o.pans || e === 0) Q.face(cadre, x, y + 0.03, zf + f * 0.008, f, lw + 0.36, lh + 0.42);
    Q.face(BLANC, x, y, zf + f * 0.03, f, lw, lh);
    const al = rnd() < 0.26; Q.face(al ? ALLUMEE : VITRE, x, y, zf + f * 0.052, f, lw - 0.2, lh - 0.2);
    if (!al) (o.fen || (o.fen = [])).push([x, y, zf + f * 0.066, f, lw - 0.2, lh - 0.2]); // (éteinte : habitants.js l'allume le soir)
    Q.face(BLANC, x, y, zf + f * 0.076, f, 0.05, lh - 0.2);
    const nt = lh > 1.5 ? 3 : lh > 1.05 ? 2 : 1;
    for (let k = 1; k <= nt; k++) Q.face(BLANC, x, y - lh / 2 + 0.1 + k * (lh - 0.2) / (nt + 1), zf + f * 0.076, f, lw - 0.2, 0.03);
    if (f < 0) return;
    L.push(B(lw + 0.26, 0.09, 0.24, APPUI, x, y - lh / 2 - 0.045, zf + 0.1));
    // une jardinière de bruyère d'hiver sur l'appui du rez-de-chaussée (o.jard : sa couleur ; 24/12/2026)
    if (o.jard && e === 0 && lw < 1.6) {
      const yj = y - lh / 2, zj = zf + 0.13;
      L.push(B(lw - 0.06, 0.15, 0.17, '#6b4a30', x, yj + 0.075, zj));
      for (let k = 0; k < 4; k++) { const g = teinter(S(0.085, '#ffffff', x - lw / 2 + 0.16 + k * (lw - 0.32) / 3, yj + 0.19, zj, 1.25, 0.9, 1, 0), k % 2 ? o.jard : '#4d6a34', T.feuillage); g.userData.detail = 0.2; L.push(g); }
    }
    if (o.volets && lw < 1.3) for (const s of [-1, 1]) L.push(teinter(B(lw / 2, lh, 0.05, o.volets, x + s * (lw * 0.75 + 0.03), y, zf + 0.05), o.volets, T.bois));
    if (e === 1 && !o.pans && o.noble !== false && nE >= 3) L.push(B(lw + 0.5, 0.1, 0.18, APPUI, x, y + lh / 2 + 0.3, zf + 0.07)); // la corniche des fenêtres de l'étage noble
    if (o.balcon && e === 1 && o.balcon.includes(i)) { // le balconnet : deux lisses, des barreaux (de près)
      const yb = y - lh / 2 + 0.02, zb = zf + 0.2;
      L.push(B(lw + 0.3, 0.05, 0.05, FER, x, yb + 0.92, zb), B(lw + 0.3, 0.04, 0.04, FER, x, yb + 0.14, zb), B(lw + 0.3, 0.03, 0.03, FER, x, yb + 0.72, zb));
      for (const s of [-1, 1]) L.push(B(0.04, 0.9, 0.16, FER, x + s * (lw / 2 + 0.15), yb + 0.5, zb - 0.06));
      for (let u = -lw / 2; u <= lw / 2 + 0.01; u += lw / 8) { const g = B(0.022, 0.78, 0.022, FER, x + u, yb + 0.53, zb); g.userData.detail = 0.025; L.push(g); }
    }
  };
  // la porte : deux vantaux moulurés, l'imposte vitrée, l'encadrement et son entablement, la marche
  const porte = x => {
    const lp = o.lp ?? 1.35, hp = 2.5, z = d / 2, pc = o.porteC || '#3e4f63', ps = o.seuil ?? 0.7;
    Q.face(cadre, x, (hp + 0.75) / 2, z + 0.008, 1, lp + 0.44, hp + 0.75);
    L.push(B(lp, hp, 0.1, pc, x, hp / 2 + 0.02, z + 0.02), B(lp + 0.8, 0.16, ps, '#cbbf9f', x, 0.08, z + ps / 2));
    for (const s of [-1, 1]) for (const [yy, hh] of [[0.62, 0.8], [1.7, 1.1]]) Q.face(assombrir(pc, 0.78), x + s * lp / 4, yy, z + 0.09, 1, lp / 2 - 0.16, hh, T.bois);
    Q.face(assombrir(pc, 0.6), x, hp / 2, z + 0.11, 1, 0.03, hp - 0.1, T.bois);
    Q.face(BLANC, x, hp + 0.32, z + 0.03, 1, lp, 0.46); Q.face(rnd() < 0.4 ? ALLUMEE : VITRE, x, hp + 0.32, z + 0.052, 1, lp - 0.14, 0.34);
    L.push(B(lp + 0.74, 0.14, 0.26, APPUI, x, hp + 0.82, z + 0.11), S(0.04, '#c9a55a', x + 0.1, 1.15, z + 0.13));
  };
  // le porche cocher : deux grands vantaux de planches, le guichet, l'encadrement harpé, la clé, les chasse-roues
  const porche = x => {
    const lw = 2.6, hh = Math.min(3.2, H0 - 0.3), z = d / 2, pc = o.porcheC || '#5b3a2a';
    Q.face(cadre, x, (hh + 0.4) / 2, z + 0.008, 1, lw + 0.7, hh + 0.4);
    L.push(B(lw, hh, 0.1, pc, x, hh / 2 + 0.02, z + 0.02), B(0.36, 0.44, 0.14, PIERRE, x, hh + 0.2, z + 0.06));
    for (let u = -lw / 2 + 0.22; u < lw / 2 - 0.1; u += 0.22) Q.face(assombrir(pc, 0.8), x + u, hh / 2, z + 0.085, 1, 0.025, hh - 0.08, T.bois);
    Q.face(assombrir(pc, 0.55), x, hh / 2, z + 0.125, 1, 0.04, hh - 0.04, T.bois);
    for (const yy of [0.5, hh - 0.5]) L.push(B(lw - 0.1, 0.1, 0.03, FER, x, yy, z + 0.1));
    Q.face(assombrir(pc, 0.68), x + lw / 4, 1.02, z + 0.1, 1, 0.8, 1.9, T.bois); // le guichet (la porte piétonne dans le vantail)
    for (const s of [-1, 1]) L.push(C(0.04, 0.17, 0.46, 6, PIERRE, x + s * (lw / 2 + 0.16), 0.23, z + 0.17));
  };
  for (let e = 0; e < nE; e++) for (let i = 0; i < cols.length; i++) {
    const x = cols[i], yb = base(e), He1 = e === 0 ? H0 : He;
    const lh = Math.min(e === 0 ? 1.75 : e === nE - 1 && nE >= 3 ? 1.35 : 1.8, He1 - 1.15), y = yb + (e === 0 ? 1.0 : Math.min(0.72, (He1 - lh) / 2)) + lh / 2, lw = o.lw ?? 1.02;
    baie(x, y, lw, lh, -1, d / 2, e, i);
    if (e === 0 && i === o.porte) { porte(x); continue; }
    if (e === 0 && i === o.porche) { porche(x); continue; }
    if (e === 0 && o.pans && o.echoppe === i) { baie(x, 1.75, 1.9, 1.5, 1, d / 2, e, -1); continue; } // l'ancienne échoppe : une large baie
    baie(x, y, lw, lh, 1, zF(e), e, i);
  }
  // les pans de bois des étages : sablières, poteaux aux tableaux des fenêtres, croix de Saint-André en allège, écharpes
  if (o.pans) {
    const z = d / 2 + jz + 0.03, bc = o.bois || BOIS, lw = o.lw ?? 1.02;
    for (let i = 0; i <= 4; i++) L.push(B(0.16, 0.24, jz + 0.04, bc, -w / 2 + 0.2 + i * (w - 0.4) / 4, H0 - 0.12, d / 2 + jz / 2)); // les abouts des solives
    for (let e = 1; e <= nE; e++) L.push(B(w + 0.06, e === 1 ? 0.26 : 0.2, 0.08, bc, 0, e === nE ? h - 0.1 : base(e) + (e === 1 ? 0.13 : 0.1), z));
    for (let e = 1; e < nE; e++) {
      const y0 = base(e) + (e === 1 ? 0.26 : 0.2), y1 = e === nE - 1 ? h - 0.2 : base(e + 1), lh = Math.min(e === nE - 1 && nE >= 3 ? 1.35 : 1.8, He - 1.15), yf = base(e) + Math.min(0.72, (He - lh) / 2);
      const xs = [-w / 2 + 0.09, w / 2 - 0.09];
      for (const x of cols) xs.push(x - lw / 2 - 0.1, x + lw / 2 + 0.1);
      xs.sort((a, b) => a - b);
      for (const x of xs) L.push(B(0.16, y1 - y0, 0.08, bc, x, (y0 + y1) / 2, z));
      for (const x of cols) { // l'allège : la croix ; le linteau
        if (yf - y0 > 0.3) { L.push(biais(x - lw / 2, y0, x + lw / 2, yf, z + 0.004, bc, 0.11), biais(x - lw / 2, yf, x + lw / 2, y0, z + 0.006, bc, 0.11)); }
        L.push(B(lw + 0.2, 0.12, 0.08, bc, x, yf - 0.06, z), B(lw + 0.2, 0.12, 0.08, bc, x, yf + lh + 0.06, z));
      }
      for (let k = 0; k + 1 < xs.length; k += 2) { const a = xs[k] + 0.08, b = xs[k + 1] - 0.08; if (b - a > 0.55) L.push(biais(k % 4 ? b : a, y0, k % 4 ? a : b, y1, z + 0.004, bc)); } // les écharpes des trumeaux
    }
    if (o.toit === 'pignon') { // le pignon : le poinçon, l'entrait retroussé, deux contrefiches
      const kp = ht / (w / 2 + 0.42), yp = h + kp * (w / 2) - 0.3;
      L.push(B(0.16, yp - h, 0.08, bc, 0, (h + yp) / 2, z), B(w * 0.5, 0.14, 0.08, bc, 0, h + (yp - h) * 0.5, z));
      for (const s of [-1, 1]) L.push(biais(s * w * 0.36, h + 0.05, s * 0.08, h + (yp - h) * 0.48, z + 0.004, bc), B(0.14, (yp - h) * 0.42, 0.08, bc, s * w * 0.25, h + (yp - h) * 0.21, z));
      Q.face(BLANC, 0, h + (yp - h) * 0.22, z - 0.01, 1, 0.62, 0.74); Q.face(VITRE, 0, h + (yp - h) * 0.22, z + 0.01, 1, 0.48, 0.6);
    }
  } else if (o.toit === 'pignon') { // un pignon de pierre sur la rue : la fenêtre des combles, les rampants
    const kp = ht / (w / 2 + 0.42);
    baie(0, h + Math.min(1.5, kp * w / 2 * 0.36), 0.9, 1.2, 1, d / 2, nE, -1);
  }
  // les lucarnes à fronton, de tuffeau, posées sur la corniche à l'aplomb des travées
  if (o.luc && o.toit !== 'pignon') {
    const zf = d / 2 + jz + 0.02, hl = 1.8, ll = 1.34;
    for (const i of o.luc) {
      const x = cols[i];
      L.push(B(ll, hl, 2.2, PIERRE, x, h + hl / 2, zf - 1.1), B(ll + 0.16, 0.1, 0.12, APPUI, x, h + hl - 0.02, zf + 0.03));
      L.push(...toit(ll, 2.2, 0.62, ard, x, h + hl, zf - 1.12, true, { mur: PIERRE, egout: 0.1, rive: 0.16, ep: 0.1 }));
      Q.face(BLANC, x, h + 0.98, zf + 0.015, 1, 0.82, 1.24); Q.face(rnd() < 0.2 ? ALLUMEE : VITRE, x, h + 0.98, zf + 0.037, 1, 0.66, 1.08);
      Q.face(BLANC, x, h + 0.98, zf + 0.06, 1, 0.045, 1.08); Q.face(BLANC, x, h + 1.0, zf + 0.06, 1, 0.66, 0.03);
    }
  }
  // les souches de cheminée : la brique, ses assises de tuffeau, le couronnement, les mitrons
  {
    const E = o.toit === 'pignon' ? w / 2 : d / 2, faite = h + ht * E / (E + 0.42) + 0.25, y0 = h - 0.2, y1 = faite + 1.35;
    const souche = (x, z, lx, lz) => {
      L.push(teinter(B(lx, y1 - y0, lz, '#ffffff', x, (y0 + y1) / 2, z), BRIQUE, T.moellon), B(lx + 0.1, 0.16, lz + 0.1, TUF, x, y1 - 0.62, z), B(lx + 0.1, 0.14, lz + 0.1, TUF, x, y1 - 0.07, z), B(lx + 0.2, 0.1, lz + 0.2, APPUI, x, y1 + 0.05, z));
      const n = Math.max(2, Math.round(Math.max(lx, lz) / 0.42));
      for (let k = 0; k < n; k++) { const u = (k - (n - 1) / 2) * 0.4; L.push(fume(C(0.08, 0.1, 0.36, 6, '#9a5a3e', x + (lx > lz ? u : 0), y1 + 0.28, z + (lx > lz ? 0 : u)))); }
    };
    // (pignon sur rue : au faîte du pignon de derrière ; à croupes : de part et d'autre du faîtage ; sinon dans les pignons)
    const xc = Math.max(0.4, w / 2 + 0.45 - (d / 2 + 0.45) * 0.92) + 1.1;
    const S0 = o.toit === 'pignon' ? [[0.55, -d / 2 + 0.45, 1.1, 0.7]] : o.toit === 'croupes' ? [[-xc, 0, 0.72, 1.5], [xc, 0, 0.72, 1.5]] : [[-w / 2 + 0.42, 0, 0.72, 1.3], [w / 2 - 0.42, 0, 0.72, 1.3]];
    for (const [x, z, lx, lz] of o.souches || S0) souche(x, z + (o.toit === 'pignon' ? 0 : zT), lx, lz);
  }
  // la lanterne en applique (la nuit, sa flaque de lumière : monde.js, flaquesNuit) ; la descente d'eau (de près)
  if (o.lanterne !== undefined) {
    const x = o.lanterne, z = d / 2 + (o.pans ? jz : 0);
    const y = Math.min(2.95, H0 - 0.5);
    L.push(B(0.05, 0.05, 0.5, NOIR, x, y + 0.28, z + 0.25), B(0.05, 0.3, 0.05, NOIR, x, y + 0.16, z + 0.03), B(0.24, 0.34, 0.24, LAMPE, x, y, z + 0.46), B(0.3, 0.05, 0.3, NOIR, x, y + 0.2, z + 0.46), C(0, 0.14, 0.14, 4, NOIR, x, y + 0.29, z + 0.46, 'y', Math.PI / 4));
  }
  if (!o.pans && o.toit !== 'pignon') { const g = C(0.05, 0.05, h - 0.6, 6, ZINC, (mit.d ? -1 : 1) * (w / 2 - 0.16), (h - 0.6) / 2 + 0.3, d / 2 + 0.07, 'y', 0, 0); g.userData.detail = 0.08; L.push(g); }
  Q.finir(L);
  poser(L, o.x, o.z, o.rot || 0, K.bati);
  // son emprise (sa boîte, la mini-carte, l'ombre de contact)
  const t = Math.abs(Math.sin(o.rot || 0)) > 0.5, ex = (t ? d : w) / 2, ez = (t ? w : d) / 2;
  return [o.x - ex, o.z - ez, o.x + ex, o.z + ez];
}

/* ------------------------------------------------------------------ la construction
   K : { bati, contact, plan, col, plusTard, scene, dallesDe, sansHerbe (la liste), planter, panneau }. Rend ses lieux (le
   banc quartier-eglise) et sa ligne du réseau. */
export function* construireVieuxBourg(K) {
  const { bati, contact, plan, col, plusTard, scene, dallesDe } = K;
  const rnd = hasard(2312), PI2 = Math.PI / 2;
  const L = { maisons: [], murs: [], arbres: [], poteaux: [], reverberes: [], poubelles: [], boites: [], potelets: [], bancs: [], fenetres: [], rues: VB };
  const boites = []; // les collisions, posées une fois les herbes semées : [x0, z0, x1, z1, haut, h]
  const sansHerbe = (x0, z0, x1, z1, m = 0.3) => K.sansHerbe.push([Math.min(x0, x1) - m, Math.min(z0, z1) - m, Math.max(x0, x1) + m, Math.max(z0, z1) + m]);
  const boite = (x0, z0, x1, z1, haut = false, it = null, h = 0) => { const q = [Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1), haut, h]; if (it) it.differee(q); boites.push(q); sansHerbe(q[0], q[1], q[2], q[3], 0.15); return q; };
  const neuf = it => { it.rang = 4; return it; }; // (au bout du registre, après la rue du Chevet : mobilier.js, Mobilier)

  // un sol où l'on pose le pied et les roues (dallesDe), sur la mini-carte ; ep : son épaisseur (son dessus à ep / 2)
  const dalle = ([x0, z0, x1, z1], c, ep = 0.062, carte = '#a89c88') => {
    const g = B(x1 - x0, ep, z1 - z0, c, (x0 + x1) / 2, 0, (z0 + z1) / 2);
    dallesDe([g]); bati.push(g); sansHerbe(x0, z0, x1, z1, 0.25);
    if (carte) plan.push({ t: 'r', x0, z0, x1, z1, c: carte });
  };
  // un mur droit, de hauteur h, son chaperon de pierre (il arrête qui marche ; la caméra, plus haute, passe au-dessus)
  // (bas : un muret qu'on enjambe à pied, sa hauteur dite à sa boîte, b.h : collisions.js, saut.js)
  const mur = (x0, z0, x1, z1, h, c = MOELLONS[1]) => {
    const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    bati.push(B(w, h, d, c, cx, h / 2, cz), B(w + (w > d ? 0.04 : 0.12), 0.1, d + (d > w ? 0.04 : 0.12), APPUI, cx, h + 0.05, cz));
    contact.jupe(x0, z0, x1, z1, 0.9, 0.42);
    plan.push({ t: 'b', x0, z0, x1, z1 });
    sansHerbe(x0, z0, x1, z1); boite(x0, z0, x1, z1, false, null, h <= 1.0 ? h + 0.1 : 0);
    L.murs.push([x0, z0, x1, z1, h]);
  };
  // une porte de jardin dans un mur (fermée : on n'entre pas chez les gens), plaquée sur sa face ; f : le sens de la face
  // (le long de x : sur une face en z ; sinon sur une face en x)
  const porteMur = (x, z, f, surX, l = 1.0, c = '#4a6b5a', hp = 1.95) => {
    const a = surX ? [l + 0.36, hp + 0.3, 0.07] : [0.07, hp + 0.3, l + 0.36], b = surX ? [l, hp, 0.09] : [0.09, hp, l], dx = surX ? 0 : f, dz = surX ? f : 0;
    bati.push(B(a[0], a[1], a[2], TAILLE, x + dx * 0.02, a[1] / 2, z + dz * 0.02), B(b[0], b[1], b[2], c, x + dx * 0.04, hp / 2 + 0.02, z + dz * 0.04));
    for (const s of [-0.25, 0, 0.25]) bati.push(B(surX ? 0.025 : 0.02, hp - 0.1, surX ? 0.02 : 0.025, assombrir(c, 0.75), x + dx * 0.09 + (surX ? s * l : 0), hp / 2 + 0.02, z + dz * 0.09 + (surX ? 0 : s * l)));
  };
  // un arbre (nu en décembre : arbres.js), son tronc qui arrête ; sur la mini-carte
  const arbre = (espece, x, z, h, r) => {
    K.planter(espece, x, 0, z, h, { R: r });
    boite(x - 0.3, z - 0.3, x + 0.3, z + 0.3);
    plan.push({ t: 'a', x, z, r: r * 0.8 }); L.arbres.push([x, z, r]);
  };
  // un banc de pierre (le long de x)
  const banc = (x, z) => { bati.push(B(1.7, 0.42, 0.44, PIERRE, x, 0.21, z), B(1.8, 0.06, 0.5, APPUI, x, 0.45, z)); boite(x - 0.9, z - 0.25, x + 0.9, z + 0.25, false, null, 0.48); contact.tache(x, z, 1.1, 0.5, 0.3); L.bancs.push([x, z]); };

  /* -- les rues : les chaussées de petits pavés, les caniveaux de gros pavés, les trottoirs et leurs bordures, le mail */
  {
    const [rx0, rz0, rx1, rz1] = VB.rue, [tx0, tz0, tx1, tz1] = VB.trottoir, CH = VB.chantres, P = VB.placette, CL = VB.clos, CV = VB.chevet, PS = VB.passage;
    dalle([rx0, rz0 + 0.4, rx1, rz1 - 0.4], PAVES);
    for (const z of [rz0, rz1 - 0.4]) dalle([rx0, z, rx1, z + 0.4], GROS, 0.064, null);
    for (const [a, b] of [[tx0, CH[0]], [CH[2], tx1]]) {
      dalle([a, tz0, b, tz1], TROTT, 0.09, TROTT);
      bati.push(B(b - a + 0.004, 0.14, 0.224, BORDURE, (a + b) / 2, 0, tz1 - 0.108));
    }
    dalle([CH[0], CH[1], CH[2], CH[3]], PAVES);
    dalle(P, PAVES);
    dalle([CL[0], CL[1], CL[2], CL[3] - 0.5], PAVES); dalle([CL[0], CL[3] - 0.5, CV[0], CL[3]], GROS, 0.064, null);
    dalle([CL[0], -79.35, CV[0], CL[1]], TROTT, 0.09, TROTT); bati.push(B(CV[0] - CL[0] + 0.004, 0.14, 0.224, BORDURE, (CL[0] + CV[0]) / 2, 0, CL[1] - 0.108));
    // la venelle du Chevet : sa rigole de gros pavés au milieu
    const xm = (CV[0] + CV[2]) / 2;
    dalle([CV[0], CV[1], xm - 0.2, CV[3]], PAVES); dalle([xm + 0.2, CV[1], CV[2], CV[3]], PAVES); dalle([xm - 0.2, CV[1], xm + 0.2, CV[3]], GROS, 0.05, null);
    dalle(PS, PAVES);
    dalle(VB.cour, PAVES);
    dalle(VB.mail, STAB, 0.055, '#cfc1a0');
  }

  /* -- les maisons */
  const MAISONS = [
    // la rue du Presbytère : l'hôtel particulier, la maison de maître, la maison à pans de bois, la maison du porche
    { id: 'hotel', x: 110.4, z: -89.3, w: 12.4, d: 9.4, h: 10.4, etages: 3, h0: 3.5, nf: 5, porte: 2, toit: 'croupes', ht: 5.2, mur: TUF, volets: '#9aa3ad', porteC: '#2f4a6b', luc: [0, 2, 4], balcon: [2], lanterne: 1.4 },
    { id: 'maitre', jard: '#a04a78', x: 125.8, z: -89.1, w: 10.4, d: 9.0, h: 9.4, etages: 3, h0: 3.3, nf: 3, porte: 1, toit: 'pans', ht: 5.4, mur: MOELLONS[1], chaines: true, volets: '#6b7f99', porteC: '#5b3a2a', luc: [0, 2], mit: { d: true }, lanterne: -1.6, ardoise: ARD2 },
    { id: 'pans-rue', x: 134.4, z: -88.9, w: 6.8, d: 8.6, h: 8.4, etages: 3, h0: 3.0, nf: 2, porte: 0, echoppe: 1, toit: 'pignon', ht: 4.6, mur: TUF, pans: true, porteC: '#6e1f2e', mit: { g: true, d: true }, seuil: 0.5, ardoise: ARD3 },
    { id: 'porche-rue', x: 141.0, z: -88.8, w: 6.4, d: 8.4, h: 9.0, etages: 3, h0: 3.6, cols: [-1.55, 1.85], porche: 0, toit: 'pans', ht: 4.8, mur: ENDUITS[2], chaines: true, volets: '#8e6f5a', luc: [1], mit: { g: true }, lanterne: 0.3 },
    // la cour du Cloître : le presbytère, la maison des chanoines, la maison enduite
    { id: 'presbytere', jard: '#8e3a6b', x: 111.4, z: -107.7, w: 12.0, d: 8.2, h: 7.2, etages: 2, h0: 3.4, nf: 5, porte: 2, toit: 'pans', ht: 5.0, mur: MOELLONS[0], chaines: true, volets: '#7a8f6a', porteC: '#4a3324', luc: [1, 3], lanterne: 1.3, seuil: 0.4 },
    { id: 'chanoines', x: 126.3, z: -107.7, w: 10.6, d: 8.2, h: 9.8, etages: 3, h0: 3.4, nf: 3, porte: 1, toit: 'croupes', ht: 4.8, mur: TUF, volets: '#5d7d8f', porteC: '#2f5d50', luc: [1], balcon: [1], lanterne: 1.7, seuil: 0.4, ardoise: ARD3 },
    { id: 'enduite-cour', jard: '#c0607f', x: 139.4, z: -107.7, w: 9.6, d: 8.2, h: 8.4, etages: 3, h0: 3.4, nf: 3, porte: 0, toit: 'pans', ht: 4.6, mur: ENDUITS[0], chaines: true, volets: '#8e2a3b', porteC: '#6e1f2e', luc: [1], seuil: 0.4, ardoise: ARD2 },
    // la venelle du Chevet (façades vers l'ouest, vers le chœur) : la haute maison de tuffeau, la maison à pans de bois, la
    // maison du porche, la maison étroite à pignon sur rue, la maison de moellons
    { id: 'haute-chevet', jard: '#a04a78', x: 182.0, z: -75.5, w: 7.8, d: 6.0, h: 10.2, rot: -PI2, etages: 3, h0: 3.4, nf: 2, porte: 0, toit: 'pans', ht: 4.2, mur: TUF, volets: '#9aa3ad', porteC: '#3e4f63', luc: [1], mit: { d: true }, seuil: 0.3, lanterne: 0, souches: [[-3.5, 0, 0.7, 1.2]] },
    { id: 'pans-chevet', x: 182.0, z: -68.3, w: 6.6, d: 6.0, h: 8.2, rot: -PI2, etages: 3, h0: 2.9, nf: 2, porte: 1, echoppe: 0, toit: 'pans', ht: 4.0, mur: MOELLONS[2], chaines: true, pans: true, bois: '#5a3f2b', porteC: '#2f5d50', mit: { g: true, d: true }, seuil: 0.3, souches: [[2.9, 0, 0.7, 1.2]], ardoise: ARD2 },
    { id: 'porche-chevet', x: 182.0, z: -61.0, w: 8.0, d: 6.0, h: 9.4, rot: -PI2, etages: 3, h0: 3.6, cols: [-2.35, 0.45, 2.75], porche: 0, toit: 'pans', ht: 4.2, mur: ENDUITS[3], chaines: true, volets: '#5f8a87', luc: [0, 2], mit: { g: true, d: true }, lanterne: -0.8, souches: [[3.6, 0, 0.7, 1.2]] },
    { id: 'etroite', x: 182.0, z: -53.8, w: 6.4, d: 6.0, h: 10.8, rot: -PI2, etages: 4, h0: 3.2, nf: 2, porte: 0, toit: 'pignon', ht: 4.4, mur: TUF, volets: '#6b7f99', porteC: '#7a2a24', mit: { g: true, d: true }, seuil: 0.3, ardoise: ARD3 },
    { id: 'moellons-chevet', jard: '#b5527a', x: 182.0, z: -46.8, w: 7.6, d: 6.0, h: 7.8, rot: -PI2, etages: 3, h0: 3.2, nf: 3, porte: 1, toit: 'pans', ht: 4.4, mur: MOELLONS[2], chaines: true, volets: '#7a8f6a', porteC: '#5b3a2a', luc: [0], mit: { g: true }, seuil: 0.3, lanterne: 1.3, souches: [[3.4, 0, 0.7, 1.2]] },
  ];
  for (const m0 of MAISONS) {
    const m = blanchir(m0, m0.x, m0.z, m0.id); // (les maisons blanches : blancs.js)
    const [x0, z0, x1, z1] = batir(m, K, rnd);
    const E = m.toit === 'pignon' ? m.w / 2 : m.d / 2;
    plan.push({ t: 'b', x0, z0, x1, z1 });
    contact.jupe(x0 - 0.07, z0 - 0.07, x1 + 0.07, z1 + 0.07, 1.7, 0.5);
    sansHerbe(x0, z0, x1, z1, 0.4); boite(x0, z0, x1, z1, true);
    const r = m.rot || 0, col0 = (m.cols || Array.from({ length: m.nf }, (_, i) => -m.w / 2 + (i + 0.5) * m.w / m.nf))[m.porte ?? m.porche];
    // (la porte, devant la façade : le repère de la maison, x le long d'elle, tourné de rot)
    for (const [lx, y, lz, f, lw, lh] of m.fen || []) L.fenetres.push([m.x + lx * Math.cos(r) + lz * Math.sin(r), y, m.z + lz * Math.cos(r) - lx * Math.sin(r), r + (f < 0 ? Math.PI : 0), lw, lh, 0, L.maisons.length]);
    L.maisons.push({ id: m.id, x: m.x, z: m.z, w: m.w, d: m.d, h: m.h, faite: m.h + m.ht * E / (E + 0.42), rot: r, x0, z0, x1, z1,
      porte: { x: m.x + col0 * Math.cos(r) + (m.d / 2 + 0.7) * Math.sin(r), z: m.z + (m.d / 2 + 0.7) * Math.cos(r) - col0 * Math.sin(r) } });
  }

  /* -- les murs : la cour de Paulette, le passage de la mairie, les jardins, l'enceinte, le mur du clos de vigne */
  const HM = 2.2, MO = MOELLONS[1], F = VB.facade;
  mur(103.0, -78.15, 113.0, -77.8, 1.9); mur(103.0, -77.8, 103.35, -74.0, 1.9); mur(112.65, -77.8, 113.0, -74.0, 1.9); // la cour de service de Chez Paulette
  porteMur(109.6, -78.15, -1, true, 1.1, '#8e2a3b');
  mur(102.0, F.rue - 0.2, 104.2, F.rue + 0.2, 2.5); porteMur(103.1, F.rue + 0.2, 1, true, 0.95, '#4a3324'); // entre la mairie et l'hôtel particulier
  mur(103.8, -115.0, 104.2, -94.0, HM); mur(103.8, -115.2, 144.8, -114.8, HM); mur(144.4, -114.8, 144.8, -79.75, HM); // l'enceinte : l'ouest, le nord, le clos à l'est
  mur(104.2, -99.6, 116.6, -99.2, HM); mur(120.6, -99.6, 144.4, -99.2, HM);          // les jardins de la rue, le long de la cour
  mur(116.2, -99.2, 116.6, -94.0, HM); mur(120.6, -99.2, 121.0, -93.6, HM);          // de part et d'autre de la venelle des Chantres
  mur(130.8, -99.2, 131.2, -93.6, HM); mur(137.6, -99.2, 138.0, -93.2, HM);
  porteMur(110.0, -99.6, -1, true, 1.0, '#2f4a6b'); porteMur(127.5, -99.6, -1, true, 1.0, '#5b3a2a'); porteMur(141.0, -99.6, -1, true, 2.2, '#5b3a2a', 2.05);
  mur(104.2, F.cour - 0.3, 105.4, F.cour + 0.1, HM); mur(117.4, F.cour - 0.3, 121.0, F.cour + 0.1, HM); mur(131.6, F.cour - 0.3, 134.6, F.cour + 0.1, HM); // entre les maisons de la cour
  porteMur(119.0, F.cour + 0.1, 1, true, 1.0, '#7a8f6a'); porteMur(133.1, F.cour + 0.1, 1, true, 1.0, '#8e2a3b');
  mur(144.8, -79.75, 179.0, -79.35, 2.1); mur(144.4, -79.75, 144.8, -79.35, HM); porteMur(161.0, -79.35, 1, true, 1.3, '#6b4a30', 1.85);     // le mur du clos, sa porte de vigne
  // la courette au bout de la venelle (27/12/2026 : ses deux murs ouverts d'un passage de 1,3 m, la porte de jardin ôtée ; on la
  // traverse pour gagner le portillon du jardin du Presbytère, jardin.js, là où était Solumatic)
  mur(F.chevet, -43.0, F.chevet + 0.4, -41.35, 2.3); mur(F.chevet, -40.05, F.chevet + 0.4, -38.404, 2.3); mur(184.6, -43.0, 185.0, -41.35, 2.3); mur(184.6, -40.05, 185.0, -38.404, 2.3);

  /* -- le mail : quatre tilleuls, deux bancs, des bornes de pierre du côté du parking ; la croix de mission au coin du
     jardin du chevet, ses buis ; les arbres des jardins */
  yield;
  for (const x of [118.6, 124.2, 129.8, 135.4]) arbre('tilleul', x, -75.2, 7.6 + rnd() * 0.8, 2.1);
  banc(121.4, -76.9); banc(132.6, -76.9);
  // (les potelets de fonte du mail, du côté du parking : on les renverse en véhicule, comme les autres ; mobilier.js)
  for (let x = 114.6; x < 137; x += 3.72) {
    const z = -73.45, it = neuf(renversable('potelet', x, z));
    bati.push(...it.geos(C(0.05, 0.065, 0.9, 8, NOIR, x, 0.45, z), C(0.075, 0.075, 0.05, 8, NOIR, x, 0.74, z), S(0.075, NOIR, x, 0.95, z, 1, 1, 1, 0)));
    boite(x - 0.09, z - 0.09, x + 0.09, z + 0.09, false, it);
    L.potelets.push(it);
  }
  // le muret bas du jardin du chevet, le long de la ruelle du Clos (80 cm et son chaperon : on l'enjambe), ouvert au milieu
  mur(149.2, -73.35, 159.9, -73.05, 0.8, MOELLONS[2]); mur(161.7, -73.35, 173.2, -73.05, 0.8, MOELLONS[2]);
  {
    const x = 147.0, z = -71.6;
    bati.push(B(1.5, 0.3, 1.5, PIERRE, x, 0.15, z), B(1.1, 0.3, 1.1, APPUI, x, 0.45, z), B(0.7, 0.7, 0.7, TUF, x, 0.95, z), B(0.82, 0.1, 0.82, APPUI, x, 1.35, z),
      B(0.26, 2.5, 0.26, TUF, x, 2.65, z), B(1.2, 0.24, 0.24, TUF, x, 3.35, z), S(0.09, APPUI, x, 3.96, z, 1, 1, 1, 0));
    boite(x - 0.75, z - 0.75, x + 0.75, z + 0.75); contact.tache(x, z, 1.5, 1.5, 0.35); L.croix = { x, z };
    for (const dx of [-1.7, 1.7]) { bati.push(teinter(S(0.46, '#ffffff', x + dx, 0.44, z + 0.3, 1, 0.95, 1, 1), '#4d6a34', T.feuillage)); boite(x + dx - 0.4, z - 0.1, x + dx + 0.4, z + 0.7); }
  }
  // (24/12/2026, les coins vides) des buis en pot de part et d'autre de trois portes, au ras des façades (sans boîte : on
  // passe ; un objet de rue qui arrêterait devrait se renverser, mobilier.js : le banc quartier-eglise y veille)
  {
    // (25/12/2026 : deux des trois paires retirées, on y entrait à pied : banc lissage-coeur et lissage-peripherie)
    for (const [px, pz, dx, dz] of [[111.4, F.cour + 0.2, 1.3, 0]]) for (const sg of [-1, 1]) {
      const x = px + sg * dx, z = pz + sg * dz;
      bati.push(C(0.19, 0.14, 0.32, 8, '#9a5a3e', x, 0.16, z), teinter(S(0.24, '#ffffff', x, 0.52, z, 1, 0.95, 1, 1), '#4d6a34', T.feuillage));
    }
  }
  arbre('fruitier', 107.6, -76.0, 4.8, 1.5);
  arbre('fruitier', 107.8, -96.7, 5.4, 1.8); arbre('fruitier', 113.0, -96.5, 5.0, 1.6); arbre('fruitier', 126.6, -96.5, 5.2, 1.7); arbre('erable', 141.2, -96.3, 7.6, 2.0);
  arbre('colonne', 119.2, -108.6, 11.5, 1.3); arbre('colonne', 133.1, -108.6, 10.8, 1.3);
  arbre('tilleul', 141.8, -69.3, 8.8, 2.3); arbre('fruitier', 166.4, -70.4, 5.2, 1.7); arbre('tilleul', 171.3, -68.2, 9.0, 2.4); arbre('fruitier', 182.3, -39.1, 4.8, 1.5); // (27/12/2026 : le fruitier de la courette, écarté de son passage vers le jardin du Presbytère)

  /* -- ce qu'on renverse (mobilier.js) : les poubelles à roulettes au pied des façades et des murs, les boîtes aux lettres
     sur leur poteau aux portes des jardins, les réverbères, les poteaux de la ligne */
  const COUL_BOITES = ['#2f5d50', '#8e2a3b', '#2f4a6b', '#3b3f46', '#6b4a30', '#c9c2b0'];
  function boiteAuxLettres(bx, bz, rot) {
    const vx = Math.sin(rot), vz = Math.cos(rot), it = neuf(renversable('boite', bx, bz)), cb = COUL_BOITES[Math.floor(rnd() * COUL_BOITES.length)];
    bati.push(...it.geos(B(0.08, 1.05, 0.08, '#4a3324', bx, 0.52, bz), B(0.42, 0.3, 0.27, cb, bx - vx * 0.015, 1.15, bz - vz * 0.015, rot)),
      ...it.abattant(bx + vx * 0.15, 1.0, bz + vz * 0.15, vz, -vx, 1.75, B(0.42, 0.3, 0.03, cb, bx + vx * 0.135, 1.15, bz + vz * 0.135, rot), B(0.3, 0.025, 0.015, '#d9cdb2', bx + vx * 0.155, 1.2, bz + vz * 0.155, rot)));
    boite(bx - 0.2, bz - 0.2, bx + 0.2, bz + 0.2, false, it);
    L.boites.push(it); return it;
  }
  function poubelle(x, z, rot, jaune) {
    const vx = Math.sin(rot), vz = Math.cos(rot), P = (lx, lz) => [x + lx * vz + lz * vx, z + lz * vz - lx * vx], it = neuf(renversable('poubelle', x, z));
    const cuve = '#3d5a4a', cou = jaune ? '#d6a92a' : '#2f4a3c', [hx, hz] = P(0, -0.36), [ax, az] = P(-0.28, -0.27), [bx, bz] = P(0.28, -0.27), [cx, cz] = P(0, -0.37);
    bati.push(...it.geos(B(0.58, 0.95, 0.68, cuve, x, 0.48, z, rot), B(0.48, 0.04, 0.04, cou, hx, 0.9, hz, rot), C(0.09, 0.09, 0.05, 8, '#1d1d1d', ax, 0.09, az, 'x', rot), C(0.09, 0.09, 0.05, 8, '#1d1d1d', bx, 0.09, bz, 'x', rot)),
      ...it.abattant(cx, 0.95, cz, -vz, vx, 1.9, B(0.62, 0.06, 0.74, cou, x, 0.98, z, rot)));
    const ex = Math.abs(vx) > 0.5 ? 0.7 : 0.6, ez = Math.abs(vx) > 0.5 ? 0.6 : 0.7;
    boite(x - ex / 2, z - ez / 2, x + ex / 2, z + ez / 2, false, it);
    const a0 = contact.a.length; contact.tache(x, z, ex, ez * 0.93, 0.3, 0.1); it.tache(a0, contact.a.length);
    L.poubelles.push(it); return it;
  }
  for (const [x, jaune] of [[114.1, false], [127.55, true], [134.45, false]]) poubelle(x, F.rue + 0.42, 0, jaune); // sur le trottoir de la rue
  poubelle(120.3, F.cour + 0.52, 0, false); poubelle(134.1, F.cour + 0.52, 0, true); boiteAuxLettres(117.9, F.cour + 0.36, 0); boiteAuxLettres(132.1, F.cour + 0.36, 0); boiteAuxLettres(104.75, F.cour + 0.36, 0);
  poubelle(F.chevet - 0.42, -39.9, -PI2, false); poubelle(F.chevet - 0.42, -41.9, -PI2, true); boiteAuxLettres(F.chevet - 0.3, -40.9, -PI2);
  // les réverbères sur pied : la placette du Cloître, le coin de la venelle du Chevet (son bras : dx, dz)
  for (const [x, z, dx, dz] of [[143.7, -73.75, -1, 0], [174.85, -43.3, 0, 1], [105.0, -100.2, 1, 0]]) {
    const it = neuf(renversable('reverbere', x, z));
    bati.push(...it.geos(C(0.07, 0.1, 4.6, 6, NOIR, x, 2.3, z), B(dx ? 1.1 : 0.12, 0.08, dx ? 0.12 : 1.1, NOIR, x + dx * 0.5, 4.6, z + dz * 0.5), B(0.34, 0.22, 0.34, LAMPE, x + dx, 4.45, z + dz)));
    boite(x - 0.15, z - 0.15, x + 0.15, z + 0.15, false, it);
    L.reverberes.push(it);
  }
  // la ligne électrique : six poteaux de bois, au bord du mail puis de la ruelle du Clos, une lanterne à chacun au-dessus
  // de la rue ; le branchement des maisons (un câble, du poteau le plus proche à la façade, sous la corniche). Un poteau
  // renversé emporte ses travées et ses branchements (it.fils).
  {
    const Fp = [], fil = (a, b, fl, n) => { const i0 = Fp.length / 3; for (let k = 0; k < n; k++) { const t0 = k / n, t1 = (k + 1) / n, y = t => a[1] + (b[1] - a[1]) * t - fl * 4 * t * (1 - t); Fp.push(a[0] + (b[0] - a[0]) * t0, y(t0), a[2] + (b[2] - a[2]) * t0, a[0] + (b[0] - a[0]) * t1, y(t1), a[2] + (b[2] - a[2]) * t1); } return { i0, n: 2 * n }; };
    const PT = [[116.3, -77.75], [127.0, -77.75], [137.15, -77.75], [150.4, -73.55], [163.4, -73.55], [174.95, -73.45]];
    const poteaux = PT.map(([x, z]) => {
      const it = neuf(renversable('poteau', x, z));
      bati.push(...it.geos(C(0.1, 0.14, 8.6, 6, '#6e5a44', x, 4.3, z), B(0.1, 0.1, 1.5, '#5e4a36', x, 8.0, z)));
      for (const dz of [-0.6, 0, 0.6]) bati.push(...it.geos(C(0.035, 0.05, 0.16, 6, '#e8e4dc', x, 8.13, z + dz)));
      bati.push(...it.geos(B(0.06, 0.06, 1.3, '#3b3f46', x, 6.36, z - 0.65), B(0.06, 0.4, 0.06, '#3b3f46', x, 6.18, z - 0.12), B(0.42, 0.08, 0.42, NOIR, x, 6.34, z - 1.25), B(0.32, 0.2, 0.32, LAMPE, x, 6.2, z - 1.25)));
      boite(x - 0.15, z - 0.15, x + 0.15, z + 0.15, false, it);
      return it;
    });
    for (let i = 1; i < PT.length; i++) {
      const i0 = Fp.length / 3, [ax, az] = PT[i - 1], [bx, bz] = PT[i];
      for (const dz of [-0.6, 0, 0.6]) fil([ax, 8.2, az + dz], [bx, 8.2, bz + dz], 0.5, 10);
      const t = { i0, n: 60, bas: 0 }; poteaux[i - 1].fils.push(t); poteaux[i].fils.push(t);
    }
    const branche = (k, x, y, z) => { const t = fil([PT[k][0], 7.5, PT[k][1] - 0.12], [x, y, z], 0.3, 8); poteaux[k].fils.push({ m: null, i0: t.i0, n: t.n, bas: 0 }); };
    for (const [id, k, u] of [['hotel', 0, 4.2], ['maitre', 1, 3.4], ['pans-rue', 2, -2.2], ['porche-rue', 2, 0.2], ['haute-chevet', 5, -2.6], ['pans-chevet', 5, -1.8]]) {
      const m = MAISONS.find(q => q.id === id), r = m.rot || 0, a = m.d / 2 + (m.pans ? 0.3 : 0) + 0.18, y = m.h - 0.6;
      const x = m.x + u * Math.cos(r) + a * Math.sin(r), z = m.z + a * Math.cos(r) - u * Math.sin(r);
      bati.push(B(0.06, 0.06, 0.06, '#3b3f46', x, y, z), C(0.03, 0.04, 0.1, 6, '#e8e4dc', x, y + 0.07, z));
      branche(k, x, y + 0.1, z);
      L.maisons.find(q => q.id === id).branchement = { x, y, z };
    }
    const gf = new THREE.BufferGeometry();
    gf.setAttribute('position', new THREE.Float32BufferAttribute(Fp, 3));
    const lf = lignesFil(gf, '#2b2622', 0.012); lf.name = 'fils du Vieux Bourg';
    scene.add(lf);
    for (const it of poteaux) for (const t of it.fils) if (t.m === null || t.m === undefined) t.m = lf;
    L.poteaux = poteaux;
  }

  /* -- les plaques des rues, sur les murs (l'atlas des enseignes) ; celle du presbytère, de laiton */
  {
    const BLEU = '#1f4e8c';
    const rue = (l1, l2) => (c, W, H) => {
      c.fillStyle = BLEU; c.fillRect(0, 0, W, H); c.strokeStyle = '#f4f1ea'; c.lineWidth = 5; c.strokeRect(7, 7, W - 14, H - 14);
      c.fillStyle = '#f4f1ea'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = 'bold 19px Arial, sans-serif'; c.fillText(l1, W / 2, H * 0.33); c.font = 'bold 27px Arial, sans-serif'; c.fillText(l2, W / 2, H * 0.66);
    };
    K.panneau(rue('RUE', 'DU PRESBYTÈRE'), 0.9, 0.32, 104.95, 2.75, F.rue + 0.03, 0, false, true);
    K.panneau(rue('VENELLE', 'DES CHANTRES'), 0.9, 0.32, 120.6 - 0.03, 2.75, -85.5, -PI2, false, true);
    K.panneau(rue('COUR', 'DU CLOÎTRE'), 0.9, 0.32, 122.0, 2.75, F.cour + 0.03, 0, false, true);
    K.panneau(rue('RUELLE', 'DU CLOS'), 0.9, 0.32, 146.6, 1.75, -79.35 + 0.03, 0, false, true);
    K.panneau(rue('VENELLE', 'DU CHEVET'), 0.9, 0.32, F.chevet - 0.03, 2.75, -78.6, -PI2, false, true);
    K.panneau((c, W, H) => {
      c.fillStyle = '#b8964a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#6e5424'; c.lineWidth = 4; c.strokeRect(5, 5, W - 10, H - 10);
      c.fillStyle = '#3a2c12'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 30px Georgia, serif'; c.fillText('PRESBYTÈRE', W / 2, H / 2 + 2);
    }, 0.62, 0.2, 112.6, 1.7, F.cour + 0.03, 0, false, true);
  }

  plusTard.push(() => { for (const q of boites) { const b = lier(q, col.boite(q[0], q[1], q[2], q[3])); b.haut = q[4]; if (q[5]) b.h = q[5]; } });
  return { lieux: L, reseau: [VB.reseau] };
}
