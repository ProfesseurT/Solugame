// Le GPS du téléphone du personnage (Teddy, 26/12/2026 : « on ne voit que la carte en haut à droite mais c'est pas
// suffisant pour s'orienter. quand on clique dessus il faut simuler le fait qu'on prenne son téléphone pour ouvrir
// l'application GPS et voir ou naviguer sur la carte d'ici. pareil direct dans le téléphone quand on le prend. »).
// Une appli du téléphone (telephone.js : l'écran 'gps', les actions « gps-... ») : la carte du pays redessinée en
// vectoriel d'après le plan de la mini-carte (monde.js : plan), nette à tous les zooms, le nord en haut ; on la fait
// glisser, on zoome (pincement, molette, double toucher, + et -), on se recentre ; dessus, en direct, le joueur, les
// véhicules du domaine, l'objectif et l'itinéraire de la mission, les noms des lieux et des rues selon le zoom, l'échelle.
// Les lieux (une liste à parcourir et à chercher) : ceux du monde d'avant (la table existants, d'après lieux et textes.js)
// et tout « reperes » trouvé dans les valeurs de lieux (les modules des nouveaux quartiers : { id, nom, genre, x, z }).
// Naviguer : toucher un lieu ou la carte ouvre une fiche (distance par la route, heure d'arrivée calculée), « Y aller »
// lance le guidage (nav : la balise, l'itinéraire de reseau.js, la conduite assistée ; main.js les lit), « Arrêter le
// guidage », l'arrivée. Rien n'est calculé l'appli fermée, sauf le guidage en cours (une distance par image, l'itinéraire
// revu deux fois par seconde) ; la carte n'est redessinée que si elle change (le fond gardé dans un canevas à part).
// Icône, couleurs et interface sont originales (aucune appli de cartes existante n'est copiée).
import { GPS as TX, CLIENTS, RETARD, PROSPECT, RESTAURATEURS, TRAITEMENT, VRAC, HABILLAGE } from './textes.js';
import { CARTE0, CARTE1 } from './monde.js';
import { longueur, ecart } from './reseau.js';
import { croisiere } from './pilote.js';
import { terrain, CHATEAU, ZA, ROUTE, ROUTE_C, TRACE_G } from './relief.js';
import { esc, borne } from './outils.js';
import { son } from './audio.js';

export const COULEUR_GPS = '#0e8f83'; // le guidage du GPS (la carte, la mini-carte, la balise) ; la mission garde l'orange
export const ICONE_GPS = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.2" fill="none" stroke="#fff" stroke-width="1.6" opacity=".55"/><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><path d="M15.9 8.1l-2.3 5.5-5.5 2.3 2.3-5.5z" fill="#fff"/><path d="M15.9 8.1l-2.3 5.5-3.2-3.2z" fill="#ffb37a"/></svg>';

/* ------------------------------------------------------------ le style de la carte */
// les surfaces du plan (monde.js : la couleur du sol sur la mini-carte) rangées par nature, de la plus basse à la plus haute
const CLASSES = {
  '#4a4c55': 'route1', '#5d6068': 'route2', '#55575f': 'route2', '#a89c88': 'pave', '#bdb19b': 'trottoir', '#cdb998': 'place', '#d9cba8': 'place',
  '#c9b993': 'chemin', '#cfc1a0': 'cour', '#7a5c3f': 'vigne', '#4f6b3a': 'parc', '#9aa0a6': 'beton', '#a3aab2': 'metal', '#7d8f8f': 'beton', '#a9a399': 'beton', '#a8a49a': 'beton',
  // (27/12/2026 : les sols des quartiers neufs, qui sortaient tous en dalle claire) trottoirs et pavés de clos.js, services.js,
  // midi.js, nord.js, faubourgs.js ; les allées du jardin du Presbytère ; pelouses, haies, jardins, terrain du stade ; cours
  '#b4b0a7': 'trottoir', '#c9c3b6': 'trottoir', '#b9ad97': 'place', '#d8cba8': 'chemin', '#d6c08e': 'chemin', '#c9bea6': 'cour', '#d8c7a0': 'cour', '#b0705a': 'cour',
  '#8f8a80': 'beton', '#7f7d78': 'beton', '#bdb9b0': 'beton', '#6a6c74': 'beton',
  '#5f7a45': 'parc', '#8fae5e': 'parc', '#9db36a': 'parc', '#9aa67a': 'parc', '#6f9a4a': 'parc', '#7f9a56': 'parc', '#8a9a5a': 'parc',
};
const EAUX = { '#6f9dbd': '#a9cfe6', '#a9b36a': '#cfe3b4', '#e2d3a4': '#f1e6c2', '#c9b993': '#ead9b0' }; // l'eau, l'île, le sable, la cale
const SURFACES = ['dalle', 'beton', 'parc', 'cour', 'chemin', 'trottoir', 'place', 'metal'];
const P = {
  terre: '#e6ecd2', dalle: '#ece7da', beton: '#dfe1de', metal: '#c9d2d8', parc: '#cfe3b4', cour: '#f4ecd9', chemin: '#ead9b0', trottoir: '#e0dacb', place: '#f3e6cc', pave: '#f7f1e2',
  chenin: '#eee6b6', cabernet: '#efd2c6', rangChenin: '#bfae5a', rangCabernet: '#c07f6f',
  route1: '#ffe9a8', bord1: '#d3a544', route2: '#ffffff', bord2: '#b7b0a3', bordChemin: '#cdb886', tunnel: '#d8d3c8', cloture: '#b9aa8e',
  arbre: 'rgba(150,196,120,.85)', arbreBord: 'rgba(104,150,84,.55)', bati: '#dccbb7', batiBord: '#9f8a72', ombre: 'rgba(70,48,24,.2)', courbe: 'rgba(150,124,84,.42)',
  texte: '#3a3344', halo: 'rgba(255,253,246,.92)', quartier: '#6a5e7a', rue: '#6d675f', vigne: '#7d6b3a',
};
// la pastille de chaque genre de lieu, et le zoom (pixels par mètre) à partir duquel son nom s'affiche
const GENRES = {
  domaine: { c: '#8e2a3b', s: 0.85 }, client: { c: '#c9811c', s: 1.15 }, commerce: { c: '#d9662b', s: 1.5 }, service: { c: '#3b6ea8', s: 1.5 }, sante: { c: '#cf4257', s: 1.3 },
  sport: { c: '#3d9960', s: 1.5 }, lieu: { c: '#6b4a8a', s: 0.8 }, vigne: { c: '#7d8a3a', s: 0.95 }, quartier: { c: '#6a5e7a', s: 0 }, rue: { c: '#6d675f', s: 1.7 }, point: { c: '#e8562a', s: 0 },
};
const ORDRE = ['domaine', 'client', 'commerce', 'service', 'sante', 'sport', 'lieu', 'quartier', 'vigne', 'rue'];
const ZOOM0 = 1.55, ZOOM_MAX = 7, TAILLE = CARTE0 + CARTE1;
const LOIN_N = 330; // (29/12/2026 : la nationale va plus loin que la carte, des deux côtés : nationale.js)
const RELIEF = [-830, 790]; // le relief dessiné déborde de la carte (les collines autour, quand on voit tout le pays)
const A_PIED = 3; // m/s : le pas pressé du doigt (pieton.js), pour l'heure d'arrivée à pied
const sans = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); // (chercher sans les accents)

// Le plan en chemins prêts à dessiner (une fois, à la première ouverture) : chaque nature de surface, les routes par
// largeur, les rangs par cépage, les arbres, les bâtiments ; le relief (un ombrage et des courbes de niveau tous les 5 m,
// d'après relief.js : terrain)
function preparer(plan) {
  const G = { surf: {}, vigne: { chenin: new Path2D(), cabernet: new Path2D() }, rangs: { chenin: new Path2D(), cabernet: new Path2D() }, rect: { route1: new Path2D(), route2: new Path2D(), pave: new Path2D() },
    lignes: [], ronds: [], clotures: new Path2D(), arbres: new Path2D(), petits: new Path2D(), bati: new Path2D(), eaux: [], ombre: null, courbes: new Path2D() };
  for (const k of SURFACES) G.surf[k] = new Path2D();
  const parLargeur = new Map();
  const ligne = (cls, w, tirets) => { const k = cls + w + (tirets ? 't' : ''); let l = parLargeur.get(k); if (!l) { l = { cls, w, tirets: !!tirets, path: new Path2D() }; parLargeur.set(k, l); G.lignes.push(l); } return l.path; };
  for (const e of plan) {
    if (e.t === 'r') {
      const cls = CLASSES[e.c] || 'dalle';
      if (cls === 'vigne') continue; // (le sol d'une parcelle : dessiné avec ses rangs, à la couleur de son cépage)
      (G.rect[cls] || G.surf[cls]).rect(e.x0, e.z0, e.x1 - e.x0, e.z1 - e.z0);
    } else if (e.t === 'rangs') {
      const q = e.q, cep = q.cep === 'chenin' ? 'chenin' : 'cabernet', x1 = q.xr + (q.n - 1) * q.ecart;
      G.vigne[cep].rect(q.xr - q.ecart * 0.6, q.zr0 - 1.2, x1 - q.xr + q.ecart * 1.2, q.zr1 - q.zr0 + 2.4);
      for (let k = 0; k < q.n; k++) { const x = q.xr + k * q.ecart; G.rangs[cep].moveTo(x, q.zr0); G.rangs[cep].lineTo(x, q.zr1); }
    } else if (e.t === 'a') { const r = Math.max(0.9, e.r * 0.8), p = r < 1.6 ? G.petits : G.arbres; p.moveTo(e.x + r, e.z); p.arc(e.x, e.z, r, 0, 6.2832); }
    else if (e.t === 'b') G.bati.rect(e.x0, e.z0, e.x1 - e.x0, e.z1 - e.z0);
    else if (e.t === 'p') { e.pts.forEach(([x, z], i) => (i ? G.bati.lineTo(x, z) : G.bati.moveTo(x, z))); G.bati.closePath(); }
    else if (e.t === 'l') {
      const p = e.w < 1 ? G.clotures : ligne(e.tirets ? 'tunnel' : CLASSES[e.c] === 'chemin' || e.c === '#b9ad94' ? 'chemin' : e.w > 6.2 ? 'route1' : 'route2', e.w, e.tirets);
      e.pts.forEach(([x, z], i) => (i ? p.lineTo(x, z) : p.moveTo(x, z)));
    } else if (e.t === 'o') { const p = new Path2D(); p.arc(e.x, e.z, e.r, 0, 6.2832); G.ronds.push({ w: e.w, path: p }); }
    else if (e.t === 'e') { const p = new Path2D(); e.pts.forEach(([x, z], i) => (i ? p.lineTo(x, z) : p.moveTo(x, z))); p.closePath(); G.eaux.push({ c: EAUX[e.c] || e.c, path: p }); } // (la Loire, son île, ses bancs de sable : loire.js)
  }
  // le relief, jusqu'aux collines d'au-delà de la carte (RELIEF) : les hauteurs sur une grille de 11 m, l'ombrage (éclairé
  // du nord-ouest, adouci sur trois cases) et les courbes de niveau tous les 5 m
  const N = Math.round((RELIEF[1] - RELIEF[0]) / 11), pas = (RELIEF[1] - RELIEF[0]) / N, L = N + 1, h = new Float32Array(L * L), lu = new Float32Array(N * N);
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) h[j * L + i] = terrain(RELIEF[0] + i * pas, RELIEF[0] + j * pas, 999);
  const cv = document.createElement('canvas'); cv.width = cv.height = N;
  const c = cv.getContext('2d'), im = c.createImageData(N, N), d = im.data;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const a = h[j * L + i], b = h[j * L + i + 1], e = h[(j + 1) * L + i], f = h[(j + 1) * L + i + 1];
    const gx = (b + f - a - e) / (2 * pas), gz = (e + f - a - b) / (2 * pas), n = 1 / Math.hypot(gx, 1, gz);
    lu[j * N + i] = ((gx + gz) * 0.62 + 0.48) * n - 0.48; // (la pente qui regarde le nord-ouest s'éclaire)
    const lo = Math.min(a, b, e, f), hi = Math.max(a, b, e, f);
    if (hi - lo < 0.02) continue;
    // les courbes qui traversent la case (carrés en marche) : un segment entre les deux bords coupés
    for (let niv = Math.max(5, Math.ceil(lo / 5) * 5); niv < hi; niv += 5) {
      const x0 = RELIEF[0] + i * pas, z0 = RELIEF[0] + j * pas, pts = [];
      const coupe = (u, v2, ax, az, bx, bz) => { if ((u < niv) !== (v2 < niv)) { const t = (niv - u) / (v2 - u); pts.push(ax + (bx - ax) * t, az + (bz - az) * t); } };
      coupe(a, b, x0, z0, x0 + pas, z0); coupe(b, f, x0 + pas, z0, x0 + pas, z0 + pas); coupe(e, f, x0, z0 + pas, x0 + pas, z0 + pas); coupe(a, e, x0, z0, x0, z0 + pas);
      for (let k2 = 0; k2 + 3 < pts.length; k2 += 4) { G.courbes.moveTo(pts[k2], pts[k2 + 1]); G.courbes.lineTo(pts[k2 + 2], pts[k2 + 3]); }
    }
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    let lum = 0, m = 0;
    for (let v = Math.max(0, j - 1); v <= Math.min(N - 1, j + 1); v++) for (let u = Math.max(0, i - 1); u <= Math.min(N - 1, i + 1); u++) { lum += lu[v * N + u]; m++; }
    lum /= m;
    const k = (j * N + i) * 4;
    if (lum > 0) { d[k] = 255; d[k + 1] = 252; d[k + 2] = 236; d[k + 3] = Math.min(90, lum * 210); } else { d[k] = 92; d[k + 1] = 78; d[k + 2] = 48; d[k + 3] = Math.min(92, -lum * 290); }
  }
  c.putImageData(im, 0, 0); G.ombre = cv;
  return G;
}

/* ------------------------------------------------------------ les lieux */
// Les lieux du monde d'avant le 26/12/2026 : leur place vient de lieux (monde.js et ses modules), leur nom de textes.js.
// Chaque ligne se tait si son lieu manque (un module retiré ne casse pas la liste).
function existants(L) {
  const R = [], N = TX.noms;
  const aj = (id, nom, genre, p, sous = '') => { if (p && Number.isFinite(p.x) && Number.isFinite(p.z) && nom) R.push({ id, nom, genre, x: p.x, z: p.z, sous }); };
  const milieu = q => (q ? { x: (q.x0 + q.x1) / 2, z: (q.z0 + q.z1) / 2 } : null), rect = r => (r ? { x: (r[0] + r[2]) / 2, z: (r[1] + r[3]) / 2 } : null);
  // le domaine
  aj('maison', N.maison, 'domaine', L.maison); aj('chai', N.chai, 'domaine', L.chai); aj('bureau', N.bureau, 'domaine', L.pc);
  aj('hangar', N.hangar, 'domaine', L.tracteur); aj('aire', N.aire, 'domaine', L.aire);
  for (const p of TRAITEMENT.parcelles) aj('vigne-' + p.id, p.nom, 'vigne', milieu(L.parcelles && L.parcelles[p.i]), p.cep);
  // les clients de la tournée, les prospects du coin (la mairie : un service)
  for (const c of [...CLIENTS, RETARD, PROSPECT]) aj('c-' + c.id, c.nom, 'client', L.arrets && L.arrets[c.id], c.lieu);
  for (const r of RESTAURATEURS.liste) if (!r.tournee) aj('h-' + r.id, r.nom, r.id === 'mairie' ? 'service' : 'commerce', L.arrets && L.arrets['h-' + r.id], r.genre);
  // les services, les lieux
  aj('ecole', N.ecole, 'service', L.ecole && L.ecole.portail && L.ecole.portail.dehors); aj('eglise', N.eglise, 'lieu', L.eglise && L.eglise.dehors);
  aj('gare', N.gare, 'service', L.quartier && L.quartier.gare); aj('tabac', N.tabac, 'commerce', L.quartier && L.quartier.tabac);
  aj('labo', N.labo, 'service', L.arrets && L.arrets.labo); aj('imprimerie', HABILLAGE.imprimerie, 'service', L.entrepot && L.entrepot.arret, N.za);
  aj('solumatic', N.solumatic, 'lieu', L.solumatic && L.solumatic.dehors, N.za);
  aj('chateau', N.chateau, 'lieu', L.arrets && L.arrets.chateau);
  const C = L.cooperative;
  if (C) { aj('coop', VRAC.coop, 'lieu', C.portail, VRAC.lieu); aj('caveau', N.caveau, 'commerce', C.caveau, VRAC.coopCourt); aj('cuma', N.cuma, 'service', C.hangar, VRAC.coopCourt); }
  // les quartiers
  aj('q-domaine', N.domaine, 'quartier', L.depart); aj('q-bourg', N.bourg, 'quartier', milieu(L.place));
  const VB = L.vieuxBourg && L.vieuxBourg.rues, Q = L.quartier && L.quartier.Q, H = L.hameaux;
  if (VB) aj('q-vieuxbourg', N.vieuxBourg, 'quartier', rect(VB.cour));
  if (Q) aj('q-varennes', N.varennes, 'quartier', { x: (Q.xa + Q.xb) / 2, z: Q.rz - 22 });
  if (H && H.noms) {
    if (H.coteau) aj('q-coteau', H.noms.coteau, 'quartier', { x: (H.coteau.x0 + H.coteau.x1) / 2, z: H.coteau.facade });
    if (H.clos && H.clos.rue) aj('q-clos', H.noms.clos, 'quartier', { x: H.clos.rue.x + 16, z: (H.clos.rue.z0 + H.clos.rue.z1) / 2 });
  }
  aj('q-za', N.za, 'quartier', milieu(ZA.bati)); aj('q-chateau', N.village, 'quartier', { x: CHATEAU.x, z: CHATEAU.z - CHATEAU.tour - 16 });
  aj('q-champs', N.grandsChamps, 'quartier', L.arrets && L.arrets.auberge && { x: L.arrets.auberge.x, z: L.arrets.auberge.z + 16 });
  // les rues (a : l'angle de leur nom sur la carte ; -90 degrés : une rue nord-sud)
  const rue = (id, nom, p, a = 0) => { if (p && nom) R.push({ id: 'rue-' + id, nom, genre: 'rue', x: p.x, z: p.z, sous: '', a }); };
  const V = -Math.PI / 2, U = TX.rues, sur = (T, k) => { const i = Math.round(T.n * k), j = Math.min(T.n - 1, i + 2); let a = Math.atan2(T.z[j] - T.z[i], T.x[j] - T.x[i]); if (a > Math.PI / 2) a -= Math.PI; if (a < -Math.PI / 2) a += Math.PI; return [{ x: T.x[i], z: T.z[i] }, a]; };
  for (const x of [-150, -20, 250]) rue('dep' + x, U.departementale, { x, z: 10 });
  rue('place', U.place, { x: 95, z: -14 }, V); // (monde.js : la rue de la place, x de 92 à 98)
  if (VB) { rue('presbytere', U.presbytere, rect(VB.rue)); rue('chantres', U.chantres, rect(VB.chantres), V); rue('cloitre', U.cloitre, rect(VB.cour)); rue('clos', U.clos, rect(VB.clos)); rue('chevet', U.chevet, rect(VB.chevet), V); }
  if (Q) rue('varennes', U.varennes, { x: (Q.xa + Q.xb) / 2 - 40, z: Q.rz });
  if (H && H.noms && H.clos && H.clos.rue) rue('pampres', H.noms.rue, { x: H.clos.rue.x, z: (H.clos.rue.z0 + H.clos.rue.z1) / 2 }, V);
  rue('chateau', U.chateau, ...sur(ROUTE, 0.45)); rue('coop', U.coop, ...sur(ROUTE_C, 0.5)); rue('garenne', U.garenne, ...sur(TRACE_G, 0.2));
  return R;
}
// Les repères des autres modules : tout « reperes » trouvé dans lieux ou dans une de ses valeurs ([{ id, nom, genre, x,
// z }] ; genre : commerce, service, sante, sport, quartier, rue, lieu). Un genre inconnu devient « lieu ».
function ramasser(L, R) {
  const vus = new Set(R.map(r => r.id));
  const prendre = l => { if (Array.isArray(l)) for (const r of l) if (r && r.nom && Number.isFinite(r.x) && Number.isFinite(r.z)) { const id = String(r.id ?? r.nom); if (vus.has(id)) continue; vus.add(id); R.push({ id, nom: String(r.nom), genre: GENRES[r.genre] && r.genre !== 'point' ? r.genre : 'lieu', x: r.x, z: r.z, sous: r.sous ? String(r.sous) : '', a: r.a || 0 }); } };
  prendre(L.reperes);
  for (const v of Object.values(L)) if (v && typeof v === 'object' && !Array.isArray(v)) prendre(v.reperes);
  return R;
}

// où l'on en est sur un itinéraire [x, z] : le segment le plus proche, la place dessus, ce qu'il reste à parcourir
const OU = { i: 0, t: 0, x: 0, z: 0, d: 0 };
function avancement(pts, p) {
  let dmin = 1e9;
  OU.i = 0; OU.t = 0; OU.d = 0;
  for (let i = 1; i < pts.length; i++) {
    const A = pts[i - 1], B = pts[i], dx = B[0] - A[0], dz = B[1] - A[1], t = borne(((p.x - A[0]) * dx + (p.z - A[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1);
    const x = A[0] + dx * t, z = A[1] + dz * t, d = Math.hypot(p.x - x, p.z - z);
    if (d < dmin) { dmin = d; OU.i = i; OU.t = t; OU.x = x; OU.z = z; }
  }
  if (pts.length > 1) { const B = pts[OU.i]; OU.d = Math.hypot(B[0] - OU.x, B[1] - OU.z); for (let i = OU.i + 1; i < pts.length; i++) OU.d += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); }
  return OU;
}

export class Gps {
  // jeu : l'état du jeu (lieux, reseau, hud, tel, minutes, auVolant, veh) ; plan : les primitives de la mini-carte
  // (monde.js) ; vehs : les véhicules repérés ([{ pos, h }], main.js : VEH_CARTE) ; sol : la hauteur du sol (la balise)
  constructor({ jeu, plan, vehs, sol, couleurMission }) {
    this.jeu = jeu; this.plan = plan; this.vehs = vehs; this.sol = sol; this.coulM = couleurMission;
    this.nav = null;                 // le guidage en cours : { lieu, arret, nom, route, e, bout, id } (main.js le lit)
    this.G = null; this.liste = null; this.el = null;
    this.cx = 0; this.cz = 0; this.s = ZOOM0; this.W = 0; this.H = 0; this.dpr = 1;
    this.suivre = true; this.sale = true; this.fondSale = true;
    this.ego = { x: 0, z: 0 }; this.cap = 0; this.genre = null; this.cibleM = null; this.routeM = null; this.nomM = '';
    this.fiche = null; this.panneau = false; this.cat = 'tout'; this.requete = '';
    this.vu = { x: 1e9, z: 0, h: 0, vk: 0, rm: null, cm: null, rn: null }; // ce qui était dessiné (redessiner seulement si ça change)
    this.tNav = 0; this.tTxt = 0; this.boites = []; this.pointeurs = new Map(); this.geste = null; this.tape = null;
    this.halte = false;              // arrivé au volant : le doigt encore posé ne fait pas repartir (main.js : conduire)
    this.ferme = true; this.aTailler = false; this.echM = 0; this.echS = 0; this.cv = null; this.ctx = null; this.fond = null; this.fc = null; this.dom = null; this.police = '';
  }
  get actif() { const T = this.jeu.tel; return !!T && T.ouvert && T.app === 'gps'; }
  // tous les lieux (la table d'avant et les repères des modules), une fois ; les genres dans l'ordre des catégories
  get lieux() {
    if (!this.liste) { this.liste = ramasser(this.jeu.lieux, existants(this.jeu.lieux)); this.liste.forEach((r, i) => { r.i = i; r.cle = sans(r.nom + ' ' + r.sous); }); }
    return this.liste;
  }
  lieu(id) { return this.lieux.find(r => r.id === id) || null; }

  /* ------------------------------------------------------------ le guidage */
  // la distance par la route de o à p (l'itinéraire de reseau.js, plus ce qui sépare ses bouts de o et de p)
  parRoute(o, p) {
    const pts = this.jeu.reseau.itineraire(o, p), a = pts[0], b = pts[pts.length - 1];
    return { pts, d: longueur(pts) + Math.hypot(a[0] - o.x, a[1] - o.z) + Math.hypot(b[0] - p.x, b[1] - p.z) };
  }
  // la durée du trajet, en vrai temps de jeu (26/12/2026 : l'heure du jeu à l'arrivée, une minute toutes les 2 s, annonçait
  // une heure pour 360 m à pied) : à pied au pas pressé, au volant à 80 % de la vitesse de croisière du véhicule (pilote.js)
  arrivee(d) {
    const v = this.genre ? croisiere(this.genre) * 0.8 : A_PIED, t = d / v;
    return t < 50 ? 'moins d\'une minute' : Math.round(t / 60) + ' min';
  }
  // « Y aller » : p { x, z, nom } (un lieu de la liste, ou un point posé sur la carte)
  aller(p) {
    const o = this.position();
    this.nav = { id: p.id || null, nom: p.nom, lieu: { x: p.x, z: p.z, y: this.sol(p.x, p.z) }, arret: { x: p.x, z: p.z }, route: null, e: 0, bout: false, reste: 0 };
    this.tracer(o); this.tNav = 0.5; this.fiche = null; this.suivre = true; this.sale = true;
    this.rappel(); this.rafraichir();
    return this.nav;
  }
  tracer(o) {
    const N = this.nav, pts = this.jeu.reseau.itineraire(o, N.lieu), b = pts[pts.length - 1];
    N.route = pts; N.e = pts.length > 1 ? ecart(pts, o) : 1e9; N.arret.x = b[0]; N.arret.z = b[1]; N.bout = false;
  }
  // silencieux : sans mot (la mission a changé, on a dormi)
  arreter(silencieux = false) {
    if (!this.nav) return;
    this.nav = null; this.sale = true; this.rappel(); this.rafraichir();
    if (!silencieux && this.actif) this.jeu.tel.toast(TX.arrete);
  }
  position() { const j = this.jeu; return j.auVolant ? j.tr.pos : j.joueur.pos; }
  // le rappel sous l'objectif (index.html : #gps-rappel) : écrit seulement quand il change
  rappel() {
    const el = document.getElementById('gps-rappel'), t = this.nav ? TX.rappel(this.nav.nom) : '';
    if (!el || el.textContent === t) return;
    el.textContent = t; el.hidden = !t; this.jeu.hud.tCadres = 0;
  }
  // à chaque image (main.js) : le guidage en cours (l'arrivée, l'itinéraire revu si l'on s'en écarte), puis la carte si
  // l'appli est à l'écran. ego : où l'on est ; cap ; genre : le véhicule conduit (null à pied) ; cible, route, nom : la
  // balise de la mission (ou du bon véhicule)
  maj(dt, ego, cap, genre, cible, route, nom) {
    const N = this.nav;
    if (N) {
      const d = Math.hypot(N.lieu.x - ego.x, N.lieu.z - ego.z), da = Math.hypot(N.arret.x - ego.x, N.arret.z - ego.z), loin = Math.hypot(N.arret.x - N.lieu.x, N.arret.z - N.lieu.z);
      if (d < (genre ? 12 : 6) || (da < (genre ? 7 : 4) && loin <= 30)) {
        this.nav = null; this.sale = true; this.rappel(); this.rafraichir();
        this.jeu.hud.banniere(TX.arrive, N.nom, 3.2); son.jouer('envoye'); this.halte = !!genre; // (au volant, le doigt posé : main.js garde le véhicule arrêté)
      } else {
        // au bout de la route, le lieu plus loin (un point posé dans les vignes) : on le dit une fois, la balise reste
        if (!N.bout && genre && da < 7) { N.bout = true; this.jeu.hud.banniere(TX.finRoute, TX.aPied(N.nom, TX.distance(d)), 3.6); }
        if ((this.tNav -= dt) <= 0) {
          this.tNav = 0.5;
          const e = N.route.length > 1 ? ecart(N.route, ego) : 1e9;
          if (e > N.e + 25) this.tracer(ego); else if (e < N.e) N.e = Math.max(1, e);
        }
      }
    }
    if (!this.actif || !this.el || !this.el.isConnected) return;
    this.ego.x = ego.x; this.ego.z = ego.z; this.cap = cap; this.genre = genre; this.cibleM = cible; this.routeM = route; this.nomM = nom || '';
    if (this.suivre && !this.geste && (Math.abs(this.cx - ego.x) + Math.abs(this.cz - ego.z) > 0.05)) { this.cx = ego.x; this.cz = ego.z; this.fondSale = true; }
    // ce qui bouge : le joueur, les véhicules, les itinéraires (leur identité), la balise
    const V = this.vu; let vk = 0;
    for (const v of this.vehs) vk += v.pos.x * 3.1 + v.pos.z * 7.3 + v.h + 1;
    const rn = this.nav ? this.nav.route : null;
    if (Math.abs(ego.x - V.x) + Math.abs(ego.z - V.z) > 0.12 || Math.abs(cap - V.h) > 0.02 || vk !== V.vk || route !== V.rm || cible !== V.cm || rn !== V.rn) { V.x = ego.x; V.z = ego.z; V.h = cap; V.vk = vk; V.rm = route; V.cm = cible; V.rn = rn; this.sale = true; }
    if ((this.tTxt -= dt) <= 0) { this.tTxt = 0.25; this.textes(); }
    if (this.sale || this.fondSale) this.dessiner();
  }

  /* ------------------------------------------------------------ l'écran */
  // l'écran du téléphone (telephone.js : gps) : un trou, où brancher met la carte gardée d'une ouverture à l'autre
  html() { return '<div class="gps-trou"></div>'; }
  brancher(ecran) {
    const trou = ecran.querySelector('.gps-trou');
    if (!trou) return;
    if (!this.el) this.construire();
    const neuf = !this.el.isConnected || this.ferme;
    trou.replaceWith(this.el);
    if (!this.G) this.G = preparer(this.plan);
    if (neuf) { // on sort le téléphone sur le GPS : la carte centrée sur soi, la liste et la fiche refermées
      const o = this.position(); this.ego.x = o.x; this.ego.z = o.z;
      this.cx = o.x; this.cz = o.z; this.s = ZOOM0; this.suivre = true; this.fiche = null; this.panneau = false; this.requete = ''; this.cat = 'tout';
      this.ferme = false;
    }
    this.tailler(); this.rafraichir(); this.sale = this.fondSale = true; this.tTxt = 0;
  }
  // (telephone.js : le téléphone rangé, ou une autre appli : la prochaine ouverture repart de soi)
  quitter() { this.ferme = true; this.pointeurs.clear(); this.geste = null; }
  construire() {
    const el = this.el = document.createElement('div');
    el.className = 'gps';
    el.innerHTML = `<canvas class="gps-cv" aria-label="${esc(TX.carte)}"></canvas>
      <div class="gps-haut"><button class="gps-ret" data-a="accueil" aria-label="${esc(TX.retour)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        <button class="gps-rech" data-a="gps-lieux"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.2" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M15.3 15.3L20 20" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg><span>${esc(TX.chercher)}</span></button></div>
      <button class="gps-obj" data-a="gps-objectif" hidden></button>
      <div class="gps-outils"><button class="gps-nord" data-a="gps-tout" aria-label="${esc(TX.tout)}"><i></i><b>${esc(TX.nord)}</b></button>
        <button data-a="gps-plus" aria-label="${esc(TX.plus)}">+</button><button data-a="gps-moins" aria-label="${esc(TX.moins)}">&minus;</button>
        <button class="gps-moi" data-a="gps-moi" aria-label="${esc(TX.moi)}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="6.4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="2.4" fill="currentColor"/><path d="M12 2.5v3.2M12 18.3v3.2M2.5 12h3.2M18.3 12h3.2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div>
      <div class="gps-pied"><div class="gps-echelle"><i></i><span></span></div><div class="gps-bas"></div></div>
      <div class="gps-liste" hidden><div class="gps-lt"><button class="gps-ret" data-a="gps-carte" aria-label="${esc(TX.voirCarte)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button><input class="gps-q" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${esc(TX.chercher)}" aria-label="${esc(TX.chercher)}"></div>
        <div class="gps-chips"></div><div class="gps-lieux"></div></div>`;
    const q = s => el.querySelector(s);
    this.cv = q('.gps-cv'); this.ctx = this.cv.getContext('2d'); this.fond = document.createElement('canvas'); this.fc = this.fond.getContext('2d');
    this.dom = { obj: q('.gps-obj'), ech: q('.gps-echelle'), echT: q('.gps-echelle span'), echB: q('.gps-echelle i'), bas: q('.gps-bas'), liste: q('.gps-liste'), q: q('.gps-q'), chips: q('.gps-chips'), lieux: q('.gps-lieux'), moi: q('.gps-moi') };
    this.dom.q.addEventListener('input', () => { this.requete = this.dom.q.value; this.lister(); });
    // (Entrée dans la recherche : le premier lieu trouvé)
    this.dom.q.addEventListener('keydown', e => { if (e.key === 'Enter') { const l = this.dom.lieux.querySelector('.gps-l'); if (l) { this.dom.q.blur(); l.click(); } } });
    this.police = getComputedStyle(document.documentElement).getPropertyValue('--ui').trim() || 'system-ui, sans-serif';
    addEventListener('resize', () => { this.aTailler = true; });
    this.gestes();
  }
  tailler() {
    const w = this.el.clientWidth, h = this.el.clientHeight;
    this.aTailler = false;
    if (!w || !h) return;
    const d = Math.min(2, window.devicePixelRatio || 1);
    if (w === this.W && h === this.H && d === this.dpr) return;
    this.W = w; this.H = h; this.dpr = d;
    for (const c of [this.cv, this.fond]) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    this.fondSale = true;
  }
  get zoomMin() { return Math.min(this.W, this.H) / (TAILLE + 60); }
  // la vue : zoomer autour d'un point de l'écran, rester dans la carte
  zoomer(k, px = this.W / 2, py = this.H / 2) {
    const s = borne(this.s * k, this.zoomMin, ZOOM_MAX), wx = this.cx + (px - this.W / 2) / this.s, wz = this.cz + (py - this.H / 2) / this.s;
    if (s === this.s) return;
    this.s = s; this.cx = wx - (px - this.W / 2) / s; this.cz = wz - (py - this.H / 2) / s;
    if (Math.abs(px - this.W / 2) + Math.abs(py - this.H / 2) > 2) this.libre(); // (zoomer au centre en se suivant : on se suit toujours)
    this.cadrer();
  }
  cadrer() { this.cx = borne(this.cx, -CARTE0 - LOIN_N, CARTE1 + LOIN_N); this.cz = borne(this.cz, -CARTE0, CARTE1); this.fondSale = true; }
  libre() { if (this.suivre) { this.suivre = false; this.dom.moi.classList.remove('on'); } }
  centrer(x, z, s) { this.cx = x; this.cz = z; if (s) this.s = borne(s, this.zoomMin, ZOOM_MAX); this.libre(); this.cadrer(); }
  monde(px, py) { return { x: this.cx + (px - this.W / 2) / this.s, z: this.cz + (py - this.H / 2) / this.s }; }

  // les gestes sur la carte : un doigt (ou la souris) la fait glisser, deux doigts la pincent, la molette zoome, un toucher
  // court choisit un lieu ou pose un point, un second toucher aussitôt zoome (et défait le premier)
  gestes() {
    const cv = this.cv, P = this.pointeurs, pos = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * this.W / (b.width || 1), (e.clientY - b.top) * this.H / (b.height || 1)]; };
    cv.addEventListener('pointerdown', e => {
      const [x, y] = pos(e);
      P.set(e.pointerId, { x, y });
      try { cv.setPointerCapture(e.pointerId); } catch (_) { /* rien */ }
      if (P.size === 1) this.geste = { x0: x, y0: y, t0: performance.now(), loin: 0, d: 0 };
      else if (P.size === 2) { const [a, b] = [...P.values()]; this.geste = { x0: x, y0: y, t0: 0, loin: 99, d: Math.hypot(a.x - b.x, a.y - b.y) }; }
      e.preventDefault();
    });
    cv.addEventListener('pointermove', e => {
      const p = P.get(e.pointerId), g = this.geste;
      if (!p || !g) return;
      const [x, y] = pos(e), dx = x - p.x, dy = y - p.y;
      if (P.size === 1) {
        g.loin = Math.max(g.loin, Math.hypot(x - g.x0, y - g.y0));
        p.x = x; p.y = y;
        if (g.loin > 6) { this.cx -= dx / this.s; this.cz -= dy / this.s; this.libre(); this.cadrer(); }
      } else if (P.size === 2) {
        p.x = x; p.y = y;
        const [a, b] = [...P.values()], d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        this.cx -= dx / 2 / this.s; this.cz -= dy / 2 / this.s;
        if (g.d > 20 && d > 20) this.zoomer(d / g.d, mx, my);
        g.d = d; this.libre(); this.cadrer();
      }
    });
    const fin = e => {
      const p = P.get(e.pointerId), g = this.geste;
      if (!p) return;
      P.delete(e.pointerId);
      if (P.size === 1) { const r = [...P.values()][0]; this.geste = { x0: r.x, y0: r.y, t0: 0, loin: 99, d: 0 }; return; } // (un doigt reste après le pincement : il fait glisser, sans toucher)
      this.geste = null;
      if (e.type === 'pointerup' && g && g.loin < 8 && performance.now() - g.t0 < 350) this.toucher(p.x, p.y);
    };
    cv.addEventListener('pointerup', fin); cv.addEventListener('pointercancel', fin);
    cv.addEventListener('wheel', e => { const [x, y] = pos(e); this.zoomer(Math.exp(-borne(e.deltaY, -240, 240) * 0.0022), x, y); e.preventDefault(); }, { passive: false });
    cv.addEventListener('contextmenu', e => e.preventDefault());
  }
  toucher(px, py) {
    const t = performance.now(), T = this.tape;
    // le second toucher d'un double : on zoome là, la fiche ouverte par le premier se referme
    if (T && t - T.t < 320 && Math.hypot(px - T.x, py - T.y) < 28) { this.tape = null; this.fiche = T.avant; this.zoomer(2, px, py); this.rafraichir(); return; }
    this.tape = { t, x: px, y: py, avant: this.fiche };
    son.jouer('tap');
    // le lieu affiché le plus proche du doigt, sinon un point posé là
    let best = null, dmin = 26;
    for (const r of this.lieux) {
      if (r.genre === 'rue' || r.genre === 'quartier' || this.s < GENRES[r.genre].s) continue;
      const d = Math.hypot((r.x - this.cx) * this.s + this.W / 2 - px, (r.z - this.cz) * this.s + this.H / 2 - py);
      if (d < dmin) { dmin = d; best = r; }
    }
    const w = this.monde(px, py);
    if (!best && (w.x < -CARTE0 - LOIN_N || w.x > CARTE1 + LOIN_N || w.z < -CARTE0 || w.z > CARTE1)) return;
    this.ouvrirFiche(best || { id: null, nom: TX.point, genre: 'point', x: w.x, z: w.z, sous: '' }, false);
  }
  // la fiche d'un lieu : son nom, la distance par la route, l'heure d'arrivée, « Y aller » ; centrer : la carte va dessus
  ouvrirFiche(r, centrer = true) {
    const R = this.parRoute(this.position(), r);
    this.fiche = { r, pts: R.pts, d: R.d };
    this.panneau = false;
    if (centrer) { this.centrer(r.x, r.z, Math.max(this.s, r.genre === 'quartier' ? 1.1 : 1.9)); this.cz += 46 / this.s; this.cadrer(); } // (le lieu au-dessus de sa fiche)
    this.sale = true; this.rafraichir();
  }
  // les actions des boutons (telephone.js : tout « gps-... »)
  action(nom, arg) {
    switch (nom) {
      case 'gps-lieux': this.panneau = true; this.fiche = null; break;
      case 'gps-carte': this.panneau = false; break;
      case 'gps-cat': this.cat = arg; this.lister(); return;
      case 'gps-voir': { const r = this.lieux[Number(arg)]; if (r) this.ouvrirFiche(r); return; }
      case 'gps-fermer': this.fiche = null; break;
      case 'gps-aller': if (this.fiche) { son.jouer('envoye'); this.aller(this.fiche.r); this.jeu.tel.toast(TX.parti(this.nav.nom)); } return;
      case 'gps-arreter': this.arreter(); return;
      case 'gps-plus': this.zoomer(1.6); break;
      case 'gps-moins': this.zoomer(1 / 1.6); break;
      case 'gps-moi': { const o = this.position(); this.cx = o.x; this.cz = o.z; this.s = Math.max(this.s, 1.2); this.suivre = true; this.cadrer(); break; }
      case 'gps-tout': this.centrer((CARTE1 - CARTE0) / 2, (CARTE1 - CARTE0) / 2, this.zoomMin); break; // la boussole : tout le pays
      case 'gps-objectif': if (this.cibleM) this.centrer(this.cibleM.x, this.cibleM.z, Math.max(this.s, 1.6)); break;
      case 'gps-destination': if (this.nav) this.centrer(this.nav.lieu.x, this.nav.lieu.z, Math.max(this.s, 1.6)); break;
    }
    this.sale = true; this.rafraichir();
  }
  // ce qui s'écrit par-dessus la carte : la fiche ou le guidage en bas, la liste ; refait quand l'état change
  rafraichir() {
    if (!this.el) return;
    const D = this.dom, F = this.fiche, N = this.nav;
    D.moi.classList.toggle('on', this.suivre);
    D.liste.hidden = !this.panneau;
    if (this.panneau) { if (D.q.value !== this.requete) D.q.value = this.requete; this.lister(); }
    let h = '';
    if (F) {
      const r = F.r, G = GENRES[r.genre] || GENRES.lieu, enCours = N && ((N.id && N.id === r.id) || (N.lieu.x === r.x && N.lieu.z === r.z));
      h = `<div class="gps-fiche"><button class="gps-x" data-a="gps-fermer" aria-label="${esc(TX.fermer)}">&times;</button>
        <p class="gps-fn"><i style="background:${G.c}"></i>${esc(r.nom)}</p>
        <p class="gps-fs">${esc([TX.genres[r.genre] || TX.genres.lieu, r.sous].filter(Boolean).join(' · '))}</p>
        <p class="gps-fd"><b>${esc(TX.parRoute(TX.distance(F.d)))}</b><span>${esc(TX.arriveeVers(this.arrivee(F.d), TX.modes[this.genre || 'pied'] || TX.modes.volant))}</span></p>
        ${enCours ? `<button class="gps-go stop" data-a="gps-arreter">${esc(TX.arreter)}</button>` : `<button class="gps-go" data-a="gps-aller">${esc(TX.yAller)}</button>`}</div>`;
    } else if (N) {
      h = `<div class="gps-guidage"><button class="gps-gd" data-a="gps-destination"><small>${esc(TX.guidage)}</small><b>${esc(N.nom)}</b><span class="gps-gr"></span></button>
        <button class="gps-go stop" data-a="gps-arreter">${esc(TX.arreter)}</button></div>`;
    }
    if (D.bas.dataset.h !== h) { D.bas.dataset.h = h; D.bas.innerHTML = h; }
    this.tTxt = 0;
  }
  // quatre fois par seconde : la distance qui reste, l'objectif de la mission (écrits seulement s'ils changent)
  textes() {
    if (this.aTailler) this.tailler();
    const D = this.dom, N = this.nav, o = this.ego;
    const ecrire = (el, t) => { if (el && el.textContent !== t) el.textContent = t; };
    const c = this.cibleM, to = c && !this.panneau ? `${TX.objectif} · ${this.nomM || TX.balise} · ${TX.distance(Math.hypot(c.x - o.x, c.z - o.z))}` : '';
    ecrire(D.obj, to); if (D.obj.hidden !== !to) D.obj.hidden = !to;
    if (N && !this.fiche) {
      const A = avancement(N.route, o), d = A.d + Math.hypot(N.arret.x - N.lieu.x, N.arret.z - N.lieu.z) + Math.hypot(A.x - o.x, A.z - o.z);
      N.reste = d;
      ecrire(D.bas.querySelector('.gps-gr'), `${TX.distance(d)} · ${TX.arriveeVers(this.arrivee(d), TX.modes[this.genre || 'pied'] || TX.modes.volant)}`);
    }
  }
  // la liste des lieux : les catégories (des puces), ce qui correspond à la recherche, du plus proche au plus loin
  lister() {
    const D = this.dom, L = this.lieux, o = this.position(), q = sans(this.requete.trim());
    const presents = ORDRE.filter(g => L.some(r => r.genre === g));
    D.chips.innerHTML = ['tout', ...presents].map(g => `<button class="${g === this.cat ? 'on' : ''}" data-a="gps-cat:${g}">${esc(TX.categories[g])}</button>`).join('');
    const ligne = r => { const G = GENRES[r.genre]; return `<button class="gps-l" data-a="gps-voir:${r.i}"><i style="background:${G.c}"></i><span><b>${esc(r.nom)}</b><small>${esc([q ? TX.genres[r.genre] : '', r.sous].filter(Boolean).join(' · '))}</small></span><em>${esc(TX.distance(r.d))}</em></button>`; };
    const vus = new Set(); // (une rue nommée trois fois le long de la carte : une seule ligne, la plus proche)
    const garder = L.filter(r => (this.cat === 'tout' || r.genre === this.cat) && (!q || r.cle.includes(q)));
    for (const r of garder) r.d = Math.hypot(r.x - o.x, r.z - o.z);
    garder.sort((a, b) => a.d - b.d);
    const uniques = garder.filter(r => { const k = r.genre + r.nom; if (vus.has(k)) return false; vus.add(k); return true; });
    let h;
    if (!uniques.length) h = `<p class="gps-vide">${esc(TX.aucun)}</p>`;
    else if (this.cat === 'tout' && !q) h = presents.map(g => { const l = uniques.filter(r => r.genre === g); return l.length ? `<h3>${esc(TX.categories[g])}</h3>` + l.map(ligne).join('') : ''; }).join('');
    else h = uniques.map(ligne).join('');
    D.lieux.innerHTML = h; D.lieux.scrollTop = 0;
  }

  /* ------------------------------------------------------------ le dessin */
  dessiner() {
    if (!this.W || !this.G) { this.tailler(); if (!this.W || !this.G) return; }
    if (this.fondSale) { this.dessinerFond(); this.fondSale = false; }
    this.sale = false;
    const c = this.ctx, d = this.dpr, s = this.s, W = this.W, H = this.H, X = x => (x - this.cx) * s + W / 2, Z = z => (z - this.cz) * s + H / 2;
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(this.fond, 0, 0);
    c.setTransform(d, 0, 0, d, 0, 0); c.lineJoin = c.lineCap = 'round';
    const tracer = (pts, i0 = 1, x0, z0) => { c.beginPath(); if (x0 !== undefined) c.moveTo(X(x0), Z(z0)); else c.moveTo(X(pts[0][0]), Z(pts[0][1])); for (let i = i0; i < pts.length; i++) c.lineTo(X(pts[i][0]), Z(pts[i][1])); };
    const N = this.nav, F = this.fiche, o = this.ego;
    // l'itinéraire de la mission (en tirets, à sa couleur) ; sous le guidage du GPS, plus discret
    if (this.routeM && this.routeM.length > 1) {
      c.globalAlpha = N ? 0.45 : 0.95; c.strokeStyle = this.coulM; c.lineWidth = 4; c.setLineDash([7, 7]); tracer(this.routeM); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
    }
    // l'itinéraire d'une fiche ouverte (ce que « Y aller » suivrait), en pointillés
    if (F && F.pts.length > 1) { c.strokeStyle = 'rgba(14,143,131,.75)'; c.lineWidth = 4; c.setLineDash([1, 8]); tracer(F.pts); c.stroke(); c.setLineDash([]); }
    // le guidage : ce qui reste à faire, de soi à la destination (un liseré blanc dessous), puis à pied jusqu'au lieu
    if (N && N.route.length > 0) {
      const A = avancement(N.route, o), ax = A.x, az = A.z, i0 = A.i;
      if (N.route.length > 1) {
        c.strokeStyle = '#fff'; c.lineWidth = 9; tracer(N.route, i0, ax, az); c.stroke();
        c.strokeStyle = COULEUR_GPS; c.lineWidth = 5.5; tracer(N.route, i0, ax, az); c.stroke();
      }
      c.strokeStyle = COULEUR_GPS; c.lineWidth = 3; c.setLineDash([1, 7]);
      c.beginPath(); c.moveTo(X(N.arret.x), Z(N.arret.z)); c.lineTo(X(N.lieu.x), Z(N.lieu.z)); c.stroke();
      if (Math.hypot(ax - o.x, az - o.z) > 4) { c.beginPath(); c.moveTo(X(o.x), Z(o.z)); c.lineTo(X(ax), Z(az)); c.stroke(); }
      c.setLineDash([]);
    }
    // les véhicules du domaine : un pavé bleu dans leur sens (pas celui qu'on conduit)
    for (const v of this.vehs) {
      if (this.genre && Math.abs(v.pos.x - o.x) + Math.abs(v.pos.z - o.z) < 0.5) continue;
      c.save(); c.translate(X(v.pos.x), Z(v.pos.z)); c.rotate(-v.h);
      c.fillStyle = '#3d7bea'; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.roundRect(-4.5, -7, 9, 14, 3); c.fill(); c.stroke();
      c.restore();
    }
    // la balise de la mission : un rond à sa couleur ; la destination du GPS, le lieu d'une fiche : une épingle
    const M = this.cibleM;
    if (M) { const x = X(M.x), y = Z(M.z); c.fillStyle = 'rgba(255,122,47,.22)'; c.beginPath(); c.arc(x, y, 15, 0, 7); c.fill(); c.fillStyle = this.coulM; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 7.5, 0, 7); c.fill(); c.stroke(); }
    if (N) this.epingle(c, X(N.lieu.x), Z(N.lieu.z), COULEUR_GPS);
    if (F) this.epingle(c, X(F.r.x), Z(F.r.z), '#e8562a');
    // soi : un halo, une flèche dans le sens où l'on regarde (le nord en haut : cap h, avant = (sin h, cos h))
    const x = X(o.x), y = Z(o.z);
    c.fillStyle = 'rgba(14,143,131,.16)'; c.beginPath(); c.arc(x, y, 22, 0, 7); c.fill();
    c.save(); c.translate(x, y); c.rotate(Math.PI - this.cap);
    c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 11.5, 0, 7); c.fill();
    c.fillStyle = COULEUR_GPS; c.beginPath(); c.moveTo(0, -9.5); c.lineTo(7, 7); c.lineTo(0, 3.4); c.lineTo(-7, 7); c.closePath(); c.fill();
    c.restore();
    // l'échelle : une longueur ronde d'environ 70 pixels
    const m = [5, 10, 20, 50, 100, 200, 500].find(v => v * s >= 46) || 500, t = TX.distance(m);
    if (this.echM !== m || this.echS !== s) { this.echM = m; this.echS = s; this.dom.echB.style.width = Math.round(m * s) + 'px'; this.dom.echT.textContent = t; }
  }
  epingle(c, x, y, coul) {
    c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(x, y + 1, 6, 2.6, 0, 0, 7); c.fill();
    c.fillStyle = coul; c.strokeStyle = '#fff'; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x - 4, y - 9, x - 11, y - 13, x - 11, y - 21); c.arc(x, y - 21, 11, Math.PI, 0); c.bezierCurveTo(x + 11, y - 13, x + 4, y - 9, x, y); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y - 21, 4.2, 0, 7); c.fill();
  }
  // le fond : la carte elle-même à la vue courante (redessiné seulement quand on la fait glisser ou qu'on zoome)
  dessinerFond() {
    const c = this.fc, G = this.G, d = this.dpr, s = this.s, W = this.W, H = this.H, a = s * d;
    c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = P.terre; c.fillRect(0, 0, W, H);
    c.setTransform(a, 0, 0, a, (W / 2 - this.cx * s) * d, (H / 2 - this.cz * s) * d);
    c.lineJoin = c.lineCap = 'round';
    const px = k => k / s; // k pixels, en mètres
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(G.ombre, RELIEF[0], RELIEF[0], RELIEF[1] - RELIEF[0], RELIEF[1] - RELIEF[0]);
    c.strokeStyle = P.courbe; c.lineWidth = px(s > 0.8 ? 0.9 : 0.6); c.stroke(G.courbes);
    for (const e of G.eaux) { c.fillStyle = e.c; c.fill(e.path); }
    for (const k of SURFACES) { c.fillStyle = P[k]; c.fill(G.surf[k]); }
    // les vignes : la parcelle à la teinte de son cépage, ses rangs dès qu'on les distingue
    for (const cep of ['chenin', 'cabernet']) {
      c.fillStyle = P[cep]; c.fill(G.vigne[cep]);
      if (s >= 1.05) { c.strokeStyle = cep === 'chenin' ? P.rangChenin : P.rangCabernet; c.lineWidth = px(Math.min(1.5, 0.45 * s)); c.globalAlpha = Math.min(1, (s - 0.85) * 1.6); c.lineCap = 'butt'; c.stroke(G.rangs[cep]); c.lineCap = 'round'; c.globalAlpha = 1; }
    }
    // les routes : les bords d'abord (les carrefours se fondent), puis les chaussées, les secondaires sous les grandes
    const large = l => Math.max(l.w, px(l.cls === 'chemin' ? 1.6 : 2.6));
    for (const l of G.lignes) { if (l.cls === 'tunnel') continue; c.strokeStyle = l.cls === 'chemin' ? P.bordChemin : l.cls === 'route1' ? P.bord1 : P.bord2; c.lineWidth = large(l) + px(l.cls === 'chemin' ? 1.4 : 2.2); c.stroke(l.path); }
    c.lineJoin = 'miter';
    for (const k of ['pave', 'route2', 'route1']) { c.strokeStyle = k === 'route1' ? P.bord1 : P.bord2; c.lineWidth = px(2.2); c.stroke(G.rect[k]); }
    c.lineJoin = 'round';
    c.strokeStyle = P.bord2; for (const r of G.ronds) { c.lineWidth = r.w + px(2.2); c.stroke(r.path); }
    for (const l of G.lignes) if (l.cls === 'chemin') { c.strokeStyle = P.chemin; c.lineWidth = large(l); c.stroke(l.path); }
    for (const l of G.lignes) if (l.cls === 'tunnel') { c.strokeStyle = P.bord2; c.lineWidth = large(l); c.setLineDash([l.w * 0.9, l.w * 0.7]); c.lineCap = 'butt'; c.stroke(l.path); c.setLineDash([]); c.lineCap = 'round'; }
    c.fillStyle = P.route2; c.fill(G.rect.route2); c.strokeStyle = P.route2;
    for (const l of G.lignes) if (l.cls === 'route2') { c.lineWidth = large(l); c.stroke(l.path); }
    for (const r of G.ronds) { c.lineWidth = r.w; c.stroke(r.path); }
    c.fillStyle = P.route1; c.fill(G.rect.route1); c.strokeStyle = P.route1;
    for (const l of G.lignes) if (l.cls === 'route1') { c.lineWidth = large(l); c.stroke(l.path); }
    c.fillStyle = P.pave; c.fill(G.rect.pave);
    if (s >= 1.6) { c.strokeStyle = P.cloture; c.lineWidth = px(1); c.stroke(G.clotures); }
    // les arbres (les petits seulement de près), les bâtiments et leur ombre portée
    c.fillStyle = P.arbre; c.fill(G.arbres); if (s >= 1.2) c.fill(G.petits);
    if (s >= 2.2) { c.strokeStyle = P.arbreBord; c.lineWidth = px(1); c.stroke(G.arbres); c.stroke(G.petits); }
    if (s >= 1.1) { c.save(); c.translate(0.9, 0.9); c.fillStyle = P.ombre; c.fill(G.bati); c.restore(); }
    c.fillStyle = P.bati; c.fill(G.bati); c.strokeStyle = P.batiBord; c.lineWidth = px(s < 1 ? 0.6 : 1); c.lineJoin = 'miter'; c.stroke(G.bati);
    this.noms(c);
  }
  // les noms : les quartiers de loin, puis les lieux, les parcelles, les rues à mesure qu'on zoome ; un nom qui en
  // chevaucherait un autre, plus important, se tait (sa pastille reste)
  noms(c) {
    const d = this.dpr, s = this.s, W = this.W, H = this.H, B = this.boites, F = this.police;
    let n = 0;
    c.setTransform(d, 0, 0, d, 0, 0); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const libre = (x0, y0, x1, y1) => { for (let i = 0; i < n; i += 4) if (x1 > B[i] && x0 < B[i + 2] && y1 > B[i + 1] && y0 < B[i + 3]) return false; B[n++] = x0; B[n++] = y0; B[n++] = x1; B[n++] = y1; return true; };
    const ecrire = (t, x, y, coul, halo = 3.4) => { c.lineWidth = halo; c.strokeStyle = P.halo; c.strokeText(t, x, y); c.fillStyle = coul; c.fillText(t, x, y); };
    const L = this.lieux, X = r => (r.x - this.cx) * s + W / 2, Y = r => (r.z - this.cz) * s + H / 2, vu = (x, y) => x > -80 && x < W + 80 && y > -30 && y < H + 30;
    // les quartiers, en capitales espacées (de loin surtout)
    if (s <= 2.7) {
      c.font = `800 ${s < 0.8 ? 10 : 11.5}px ${F}`; if ('letterSpacing' in c) c.letterSpacing = '1.4px';
      for (const r of L) {
        if (r.genre !== 'quartier') continue;
        const x = X(r), y = Y(r), t = r.maj || (r.maj = r.nom.toUpperCase());
        if (!vu(x, y)) continue;
        const w = c.measureText(t).width / 2 + 4;
        if (libre(x - w, y - 8, x + w, y + 8)) { c.globalAlpha = 0.9; ecrire(t, x, y, P.quartier, 4); c.globalAlpha = 1; }
      }
      if ('letterSpacing' in c) c.letterSpacing = '0px';
    }
    // les pastilles des lieux, toutes ; puis leurs noms, les plus importants d'abord, là où il reste de la place
    for (const r of L) {
      const g = GENRES[r.genre];
      if (r.genre === 'quartier' || r.genre === 'rue' || r.genre === 'vigne' || s < g.s) continue;
      const x = X(r), y = Y(r);
      if (!vu(x, y)) continue;
      c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 6.2, 0, 7); c.fill(); c.fillStyle = g.c; c.beginPath(); c.arc(x, y, 4.4, 0, 7); c.fill();
      B[n++] = x - 7; B[n++] = y - 7; B[n++] = x + 7; B[n++] = y + 7;
    }
    for (const passe of ORDRE_NOMS) for (const r of L) {
      if (r.genre !== passe) continue;
      const g = GENRES[r.genre], x = X(r), y = Y(r);
      if (s < g.s || !vu(x, y)) continue;
      if (r.genre === 'rue') {
        c.font = `italic 500 10.5px ${F}`;
        const w = c.measureText(r.nom).width / 2 + 3, co = Math.abs(Math.cos(r.a)), si = Math.abs(Math.sin(r.a)), bw = w * co + 7 * si, bh = w * si + 7 * co;
        if (!libre(x - bw, y - bh, x + bw, y + bh)) continue;
        c.save(); c.translate(x, y); c.rotate(r.a); ecrire(r.nom, 0, 0, P.rue, 3); c.restore();
      } else if (r.genre === 'vigne') {
        if (s > 4.5) continue;
        c.font = `italic 600 11px ${F}`;
        const w = c.measureText(r.nom).width / 2 + 3;
        if (libre(x - w, y - 7, x + w, y + 7)) ecrire(r.nom, x, y, P.vigne);
      } else {
        c.font = `700 11px ${F}`;
        const w = c.measureText(r.nom).width / 2 + 3;
        if (libre(x - w, y + 8, x + w, y + 21)) ecrire(r.nom, x, y + 14.5, P.texte);
      }
    }
  }
}
// l'ordre où les noms prennent leur place : les lieux qui comptent d'abord
const ORDRE_NOMS = ['domaine', 'lieu', 'client', 'sante', 'service', 'commerce', 'sport', 'vigne', 'rue'];
