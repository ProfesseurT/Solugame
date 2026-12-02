// Le quartier des Varennes (Teddy, 29/11/2026 : « on va faire passer une nouvelle route derrière le domaine, en retrait,
// avec un joli supermarché inclu dans une petite zone d'habitations à immeubles, pas très hautes. avec un tabac et une
// gare de bus. »).
//
// La place : derrière le domaine, au nord des chemins de vigne (z = -114), là où le terrain est encore plat (relief.js : le
// relief naturel ne monte qu'au-delà de 192 m du centre ; rien n'y est retouché). La rue des Varennes s'embranche sur la
// route du château (le point i = 126 de relief.js ROUTE : un noeud du réseau) et file vers l'est, à z = -125, jusqu'à une
// placette ; la route de la Garenne en repart vers l'est, par le tunnel de la Garenne, jusqu'à la départementale, au-delà
// de la zone d'activités (relief.js : GARENNE ; tunnel.js). Elle ne raccourcit aucun itinéraire du bourg (une boucle vers
// le bourg, par la mairie, aurait fait passer par elle les livraisons du bourg au château, mission 4). Au nord de la rue, d'ouest en est :
// la gare routière des Varennes (une voie à sens unique le long de deux quais abrités, un îlot planté), derrière elle un
// petit immeuble ; le supermarché « Le Grand Panier », son parking, sa cour de livraison ; la résidence des Varennes,
// quatre immeubles autour d'un square, l'aire de jeux, le tabac-presse au pied du premier immeuble.
//
// Ici : le plan (Q), le réseau des rues (reseauQuartier), la nature du sol (solQuartier), le décor (construireQuartier,
// appelé par monde.js : fusionné par quartiers comme le reste, ses collisions posées après les herbes, son propre tirage
// au sort), le car (autocar) et ce qui vit (Quartier : main.js).
import * as THREE from 'three';
import { B, C, S, toit, teinter, fusion, deplacer, T, MAT, MAT_VITRE, UNI, texturePeinte } from './modeles.js';
import { hasard, angle, versAngle, ouvert, jourDe, heureDe, jourSemaine, ferie, assombrir } from './outils.js';
import { Atelier, figer, voiture, camion } from './engins.js';
import { ROUTE, sol, terrain, GARENNE, voieGarenne, autreEtage } from './relief.js';
import { Pieton, Passant } from './pieton.js';
import { CARS } from './textes.js';
import { renversable, lier } from './mobilier.js'; // (les poteaux et les panneaux qu'on renverse en véhicule)
import { CAR, autocar, placeVantaux, DESSINS_CAR, LIGNES, BLEU_CAR, OCRE_CAR, cheminLigne, virage, LigneCar, SERVICE_CAR, enService, prochaineRotation, porteDehors } from './autocar.js';

/* ---------------------------------------------------------------- le plan
   Unités en mètres, nord = -z. La rue : son axe z = rz, de xa (la fin du raccord) à xb (la placette), 6 m de chaussée ;
   le raccord, de la route du château (J) jusqu'à xa, suit le terrain (le talus de la route du château). Chaque bâtiment :
   x0..x1, z0..z1 ; sa façade principale au sud (z1), tournée vers la rue ou le square. */
const IJ = 126; // (relief.js ROUTE : un point sur huit, à partir de 6, est un noeud du réseau ; monde.js)
export const Q = {
  J: [+ROUTE.x[IJ].toFixed(2), +ROUTE.z[IJ].toFixed(2)],
  rz: -125, xa: -146, xb: 44, demi: 3,
  placette: { x: 52, z: -125, r: 9.5 },
  // la gare routière : l'entrée (x = entree), la voie des quais vers l'ouest (z = voie), la sortie (x = sortie) ; l'îlot
  // planté entre la rue et la voie ; les quais (z de quai[0] à quai[1]) ; A et B : le milieu de chaque quai
  gare: { x0: -128, x1: -84, entree: -87, sortie: -125, voie: -140, bord: -145, quai: [-145, -150.5], ilot: [-130.5, -135.5], A: -113, B: -97.5 },
  // le supermarché : le bâtiment ; le parking (ses deux rangs de places, l'allée), son entrée depuis la rue, la voie de
  // service à l'est, la cour de livraison au nord
  sup: { x0: -78, x1: -44, z0: -172.5, z1: -150.5, park: { x0: -82, x1: -37, z0: -130.5, z1: -146 }, allee: -138.3, entree: -57, service: -40, cour: { x0: -62, x1: -37, z0: -181, z1: -172.5 } },
  // la résidence : la bande de stationnement le long de la rue, le trottoir, le square, l'aire de jeux
  res: { x0: -30, x1: 41, park: [-128, -130.2], trott: [-130.2, -132.7], square: { x0: -29, x1: 41, z0: -165, z1: -150 }, jeux: { x0: 27, x1: 40, z0: -148, z1: -134 } },
  imm: [
    { x0: -106, x1: -90, z0: -164, z1: -153, n: 2, enduit: '#efe7d6', volets: '#7a8f6a', porte: -98, nom: 'Les Treilles', num: 2 },
    { x0: -28, x1: -4, z0: -148, z1: -136, n: 3, enduit: '#ece2cc', volets: '#5d7d8f', porte: -9.5, nom: 'Le Chenin', num: 4, tabac: [-28, -19.5] },
    { x0: 2, x1: 24, z0: -147, z1: -136, n: 2, enduit: '#f1ebdf', volets: '#8e6f5a', porte: 13, nom: 'Le Cabernet', num: 6 },
    { x0: -26, x1: -4, z0: -178, z1: -167, n: 2, enduit: '#f1ebdf', volets: '#6b7f99', porte: -15, nom: 'Les Charmilles', num: 8 },
    { x0: 5, x1: 29, z0: -179, z1: -167, n: 3, enduit: '#efe7d6', volets: '#5f8a87', porte: 17, nom: 'Les Vendanges', num: 10 },
  ],
};
// (pour les arbres et les herbes : un point du quartier bâti ou revêtu, à m mètres près ; le square et les pelouses gardent
// leurs herbes)
const REVETU = [
  [Q.xa - 2, Q.rz - Q.demi - 0.6, Q.xb + 2, Q.rz + Q.demi + 0.6], // la rue
  [Q.gare.x0, Q.gare.quai[1], Q.gare.x1, Q.rz - Q.demi], // la gare
  [Q.sup.park.x0, Q.sup.z0, Q.sup.park.x1, Q.rz - Q.demi], // le supermarché, son parking
  [Q.sup.cour.x0, Q.sup.cour.z0, Q.sup.cour.x1, Q.sup.z0], [Q.sup.service - 3, Q.sup.z0, Q.sup.service + 3, Q.sup.park.z1],
  [Q.res.x0, Q.res.trott[1], Q.res.x1, Q.rz - Q.demi], // la bande de stationnement, le trottoir
  [Q.placette.x - Q.placette.r, Q.placette.z - Q.placette.r, Q.placette.x + Q.placette.r, Q.placette.z + Q.placette.r],
];
export const dansQuartier = (x, z, m = 0) => {
  if (z > -112 || z < -185 || x < -150 || x > 64) return false;
  for (const [x0, z0, x1, z1] of REVETU) if (x > x0 - m && x < x1 + m && z > z0 - m && z < z1 + m) return true;
  for (const b of Q.imm) if (x > b.x0 - m && x < b.x1 + m && z > b.z0 - m && z < b.z1 + m) return true;
  return false;
};
// la nature du sol sous les roues (vehicules.js : natureSol) : la rue, la gare, les parkings en enrobé ; null ailleurs
export function solQuartier(x, z) {
  if (z > -114 || z < -183 || x < -172 || x > 63) return null;
  if (Math.hypot(x - Q.placette.x, z - Q.placette.z) < Q.placette.r) return 'asphalte';
  if (x > Q.xa - 26 && x < Q.xb && Math.abs(z - Q.rz) < Q.demi + 0.1) return 'asphalte';
  const G = Q.gare, P = Q.sup.park;
  if (x > G.x0 && x < G.x1 && z > G.bord && z < Q.rz) return 'asphalte';
  if (x > P.x0 && x < P.x1 && z > P.z1 && z < Q.rz) return 'asphalte';
  if (Math.abs(x - Q.sup.service) < 3 && z > Q.sup.cour.z0 && z < P.z1) return 'asphalte';
  const K = Q.sup.cour; if (x > K.x0 && x < K.x1 && z > K.z0 && z < K.z1) return 'asphalte';
  if (x > Q.res.x0 && x < Q.res.x1 && z > Q.res.park[1] && z < Q.rz) return 'asphalte';
  return null;
}

// Le raccord de la route du château à la rue : une courbe qui part du bord de la route du château (Catmull-Rom, un point
// par mètre ; relief.js fait de même pour la route du château)
const RACCORD = (() => {
  const P = [Q.J, [-163.5, -120.6], [-154.5, -124.0], [Q.xa, Q.rz], [Q.xa + 8, Q.rz]], pts = [];
  const cr = (p0, p1, p2, p3, t) => 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t);
  const E = [P[0], ...P, P[P.length - 1]];
  for (let i = 1; i < E.length - 3; i++) {
    const a = E[i - 1], b = E[i], c = E[i + 1], d = E[i + 2], n = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) * 3);
    for (let k = 0; k < n; k++) pts.push([cr(a[0], b[0], c[0], d[0], k / n), cr(a[1], b[1], c[1], d[1], k / n)]);
  }
  pts.push([Q.xa, Q.rz]);
  // rééchantillonné tous les mètres
  const out = [pts[0]];
  let reste = 1;
  for (let i = 1; i < pts.length; i++) {
    let [ax, az] = pts[i - 1];
    const [bx, bz] = pts[i];
    let d = Math.hypot(bx - ax, bz - az);
    while (d >= reste) { const t = reste / d; ax += (bx - ax) * t; az += (bz - az) * t; out.push([ax, az]); d -= reste; reste = 1; }
    reste -= d;
  }
  if (Math.hypot(out[out.length - 1][0] - Q.xa, out[out.length - 1][1] - Q.rz) > 0.3) out.push([Q.xa, Q.rz]); else out[out.length - 1] = [Q.xa, Q.rz];
  return out;
})();

/* ---------------------------------------------------------------- le réseau (reseau.js, monde.js : lieux.reseau)
   La rue, du noeud de la route du château à la placette ; la gare, à sens unique (on entre à l'est, on longe les quais vers
   l'ouest, on ressort à l'ouest) ; le parking du supermarché (l'entrée, l'allée), la voie de service jusqu'à la cour de
   livraison. Au bout, la placette : la route de la Garenne en repart (tunnel.js : ses lignes du réseau). */
const G = Q.gare, SP = Q.sup;
export const RESEAU_Q = [
  [...RACCORD.filter((p, i) => i % 5 === 0 || i === RACCORD.length - 1).map(([x, z]) => [+x.toFixed(2), +z.toFixed(2)]), [G.sortie, Q.rz], [G.entree, Q.rz], [SP.entree, Q.rz], [-10, Q.rz], [Q.xb, Q.rz], [Q.placette.x, Q.placette.z]],
  { sens: true, points: [[G.entree, Q.rz], [G.entree, G.voie + 4.5], [G.entree - 1.2, G.voie + 1.3], [G.entree - 4, G.voie], [G.sortie + 4, G.voie], [G.sortie + 1.2, G.voie + 1.3], [G.sortie, G.voie + 4.5], [G.sortie, Q.rz]] },
  [[SP.entree, Q.rz], [SP.entree, SP.allee]],
  [[SP.park.x0 + 2, SP.allee], [SP.entree, SP.allee], [SP.service, SP.allee], [SP.service, SP.z0 - 2.5], [SP.service - 4, SP.cour.z0 + 4.5]],
];
// les lieux du quartier (les essais, la vie) : devant l'entrée du supermarché (sur l'allée du parking), à la gare (sur la
// voie des quais, au quai B), la porte du tabac, la placette
export const LIEUX_Q = {
  supermarche: { x: -62, z: SP.allee }, gare: { x: G.B, z: G.voie }, placette: { x: Q.placette.x, z: Q.placette.z },
  entreeSuper: { x: -62, z: SP.z1 + 2.2 }, tabac: { x: -23.8, z: Q.imm[1].z1 + 1.4 }, J: { x: Q.J[0], z: Q.J[1] },
};

/* ---------------------------------------------------------------- les couleurs
   Celles des murs et des sols ont leur matière dans modeles.js (TYPES) : l'enduit clair des immeubles (T.crepi), le tuffeau
   (T.pierre), l'ardoise, l'enrobé, les pavés gris, le bardage de bois du supermarché (T.bois). */
const ENR = '#4f5158', LIGNE = '#ece6d4', BORD = '#d9cdb2', TROTT = '#bdb19b', PAVG = '#b4b0a7', TUF = '#ebe0c6', ARD = '#5d626e';
const TAILLE = '#e8decb', SOCLE = '#a99a82', BETON = '#a9a399', ANTH = '#3b3f46', LAMPE = '#ffe1a0', VERRE = '#3a5068', PVC = '#f2efe8';
const BOIS_Q = '#a97b4f', BOIS_Q2 = '#9c6f45', HAIE = '#4f6b3a', HAIE2 = '#5d7a3f', STAB = '#c9b993', GRIS = '#c9ccd1', MEMBRANE = '#8a8c90';
const TRANSL = '#3c3f45', POLY = '#efe6cc'; // (T.translucide : les garde-corps, le grillage, le toit des abris ; dans le maillage des vitrines)

// une tige entre deux points (section ronde)
const tige = (a, b, r, c, seg = 6) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), g = C(r, r, l, seg, c);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3((b[0] - a[0]) / l, (b[1] - a[1]) / l, (b[2] - a[2]) / l)));
  return deplacer(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
};
// un feuillage qui bouge au vent (son poids croît vers le haut)
const feuille = (g, c, k = 1) => {
  g = teinter(g, c, T.feuillage);
  const p = g.attributes.position, n = p.count, w = new Float32Array(n);
  let y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < n; i++) { const y = p.getY(i); if (y < y0) y0 = y; if (y > y1) y1 = y; }
  for (let i = 0; i < n; i++) w[i] = k * (0.25 + 0.75 * (p.getY(i) - y0) / Math.max(0.01, y1 - y0));
  g.setAttribute('aVent', new THREE.BufferAttribute(w, 1));
  return g;
};
const sansVent = g => { if (!g.attributes.aVent) g.setAttribute('aVent', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count), 1)); return g; };

/* ---------------------------------------------------------------- les vitrines allumées
   L'intérieur du supermarché (son mur du fond, peint), son enseigne, l'intérieur du tabac, son bandeau, la carotte : un
   maillage, une texture peinte (1024 x 1024), sans éclairage ; aussi les panneaux rétroéclairés de la gare (les horaires, le
   totem, le plan des lignes dans les abris), les girouettes des cars garés ; la couleur de leurs sommets dit s'ils sont ouverts (1) ou
   fermés (la nuit, éteints) : Quartier.maj la règle d'après l'heure (une fois par minute de jeu, la plage du magasin). */
const TEX = { fond: [0, 0, 1024, 160], enseigne: [0, 164, 1024, 152], tabac: [0, 320, 512, 192], bandeau: [512, 320, 512, 64], carotte: [512, 388, 128, 120], blanc: [656, 392, 24, 24],
  horaires: [0, 520, 512, 384], totem: [528, 520, 160, 400], plan: [704, 520, 256, 320], girA: [0, 912, 512, 48], girB: [0, 964, 512, 48] };
const TH = 1024; // (la hauteur de la texture des vitrines)
const ROUGE_CAROTTE = new THREE.Color('#d8261c');
function peindreVitrines(c) {
  const box = (k, f) => { const [x, y, w, h] = TEX[k]; c.save(); c.translate(x, y); c.beginPath(); c.rect(0, 0, w, h); c.clip(); f(w, h); c.restore(); };
  const r = hasard(808);
  // le mur du fond du supermarché : les néons, les rayons du fond (frais, épicerie, la cave), leurs panneaux suspendus
  box('fond', (W, H) => {
    let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#fbf7ee'); g.addColorStop(0.55, '#efe6d2'); g.addColorStop(1, '#c9bfae');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    const rayons = [['Fruits et légumes', '#3f7a35'], ['Boulangerie', '#b9772e'], ['Crèmerie', '#4a7fa8'], ['Épicerie', '#a0562c'], ['La cave', '#6e1f2e'], ['Droguerie', '#4f6b7d']];
    const lw = W / rayons.length;
    rayons.forEach(([nom, coul], i) => {
      const x0 = i * lw;
      c.fillStyle = coul; c.fillRect(x0 + 18, 8, lw - 36, 22);
      c.fillStyle = '#fbf7ee'; c.font = 'bold 15px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nom, x0 + lw / 2, 19.5);
      // les étagères du mur : quatre rangs de produits, de toutes les couleurs (les frais : des vitrines réfrigérées)
      const frais = i === 2;
      c.fillStyle = frais ? '#dfe8ec' : '#d8cfbd'; c.fillRect(x0 + 4, 40, lw - 8, H - 52);
      for (let k = 0; k < 4; k++) {
        const y = 48 + k * 25;
        c.fillStyle = '#8f8676'; c.fillRect(x0 + 4, y + 20, lw - 8, 3);
        for (let x = x0 + 7; x < x0 + lw - 10; x += 5 + r() * 6) {
          const h = 8 + r() * 11, pal = i === 0 ? ['#d23a2a', '#e8902a', '#7ab33a', '#4f8a2a', '#e8c43a'] : i === 1 ? ['#d9a55a', '#c98a3a', '#e8c88a', '#b97a3a'] : i === 4 ? ['#3a1820', '#6e1f2e', '#26301f', '#d9c27a', '#a8662a'] : ['#c0392b', '#2e86de', '#f1c40f', '#27ae60', '#e67e22', '#ecf0f1', '#8e44ad', '#d35400'];
          c.fillStyle = pal[Math.floor(r() * pal.length)]; c.fillRect(x, y + 20 - h, 4 + r() * 3, h);
        }
      }
      if (frais) { c.fillStyle = 'rgba(220,240,255,0.35)'; c.fillRect(x0 + 4, 40, lw - 8, H - 52); }
    });
    c.fillStyle = '#7d7466'; c.fillRect(0, H - 12, W, 12);
  });
  // l'enseigne : le nom en lettres crème sur un bandeau vert sapin, un panier d'osier et sa feuille de vigne
  box('enseigne', (W, H) => {
    c.fillStyle = '#1f4a33'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#d9b26a'; c.lineWidth = 4; c.strokeRect(8, 8, W - 16, H - 16);
    // le panier
    const px = 150, py = 78;
    c.fillStyle = '#d9b26a'; c.beginPath(); c.moveTo(px - 55, py - 8); c.lineTo(px + 55, py - 8); c.lineTo(px + 42, py + 42); c.lineTo(px - 42, py + 42); c.closePath(); c.fill();
    c.strokeStyle = '#1f4a33'; c.lineWidth = 3; for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(px - 55 + k * 3, py - 8 + k * 12); c.lineTo(px + 55 - k * 3, py - 8 + k * 12); c.stroke(); }
    for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(px + k * 15, py - 8); c.lineTo(px + k * 11.5, py + 42); c.stroke(); }
    c.strokeStyle = '#d9b26a'; c.lineWidth = 7; c.beginPath(); c.arc(px, py - 8, 42, Math.PI, 0); c.stroke();
    c.fillStyle = '#7ab33a'; c.beginPath(); c.ellipse(px + 30, py - 30, 20, 11, -0.6, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#c0392b'; for (const [dx, dy] of [[-18, -16], [-6, -20], [6, -15]]) { c.beginPath(); c.arc(px + dx, py + dy, 9, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = '#f6edd5'; c.textAlign = 'left'; c.textBaseline = 'middle';
    c.font = 'italic bold 78px Georgia, "Times New Roman", serif'; c.fillText('Le Grand Panier', 250, 66);
    c.font = '24px Georgia, serif'; c.fillStyle = '#d9b26a'; c.fillText('supermarché  ·  produits de la région', 256, 122);
  });
  // l'intérieur du tabac-presse : le comptoir, le mur des paquets neutres derrière, les magazines, une lumière chaude
  box('tabac', (W, H) => {
    let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f7dfb2'); g.addColorStop(0.6, '#e3b47a'); g.addColorStop(1, '#8a5a34');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (const x of [W * 0.25, W * 0.7]) { const rg = c.createRadialGradient(x, 14, 2, x, 14, H * 0.8); rg.addColorStop(0, 'rgba(255,244,214,0.9)'); rg.addColorStop(1, 'rgba(255,244,214,0)'); c.fillStyle = rg; c.fillRect(0, 0, W, H); c.fillStyle = '#fff8e6'; c.fillRect(x - 26, 6, 52, 6); }
    // à gauche, les présentoirs de magazines (des couvertures de toutes les couleurs)
    c.fillStyle = '#6b4a30'; c.fillRect(10, 40, W * 0.42, H - 60);
    for (let k = 0; k < 4; k++) for (let x = 16; x < W * 0.42; x += 22) {
      c.fillStyle = ['#c0392b', '#2e86de', '#f1c40f', '#ecf0f1', '#8e44ad', '#16a085', '#e67e22'][Math.floor(r() * 7)]; c.fillRect(x, 46 + k * 32, 18, 26);
      c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(x + 2, 50 + k * 32, 14, 3);
    }
    // derrière le comptoir, le mur des paquets neutres (vert olive, tous pareils) ; le comptoir de bois
    c.fillStyle = '#4a3a2a'; c.fillRect(W * 0.5, 34, W * 0.46, H * 0.5);
    for (let y = 40; y < 34 + H * 0.5 - 8; y += 11) for (let x = W * 0.5 + 6; x < W * 0.96 - 6; x += 9) { c.fillStyle = '#5e5a3c'; c.fillRect(x, y, 7, 8); }
    c.fillStyle = '#8a5a34'; c.fillRect(W * 0.46, H * 0.66, W * 0.52, H * 0.34); c.fillStyle = '#b07a46'; c.fillRect(W * 0.46, H * 0.66, W * 0.52, 8);
    c.fillStyle = '#2b2b30'; c.fillRect(W * 0.62, H * 0.6, 30, 18); c.fillStyle = '#9fd3ff'; c.fillRect(W * 0.62 + 3, H * 0.6 + 3, 24, 11);
  });
  // le bandeau du tabac-presse
  box('bandeau', (W, H) => {
    c.fillStyle = '#1d2f45'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#f4f1ea'; c.font = 'bold 40px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TABAC  ·  PRESSE', W / 2, H / 2 + 2);
    c.fillStyle = '#d8261c'; c.fillRect(10, H / 2 - 12, 14, 24); c.fillRect(W - 24, H / 2 - 12, 14, 24);
  });
  // la face de la carotte : le losange rouge, TABAC écrit de haut en bas
  box('carotte', (W, H) => {
    c.fillStyle = '#d8261c'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#ffffff'; c.font = 'bold 19px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    'TABAC'.split('').forEach((l, i) => c.fillText(l, W / 2, H * 0.22 + i * H * 0.14));
  });
  box('blanc', (W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); });
  // les horaires de la gare (rétroéclairés) : les deux lignes de Cars Tuffeau, leurs départs (ceux que fait le car qui vit :
  // la ligne 12, du lundi au samedi, à h 22), le plan des lignes
  box('horaires', (W, H) => {
    c.fillStyle = '#f7f5ef'; c.fillRect(0, 0, W, H);
    c.fillStyle = BLEU_CAR; c.fillRect(0, 0, W, 58); c.fillStyle = OCRE_CAR; c.fillRect(0, 58, W, 6);
    c.fillStyle = '#f7f5ef'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = 'bold 24px Arial, sans-serif'; c.fillText('Gare routière des Varennes', 16, 22);
    c.font = 'italic 17px Georgia, serif'; c.fillText('Cars Tuffeau  ·  horaires', 16, 46);
    const ligne = (y, num, coul, trajet, quai, deps) => {
      c.fillStyle = coul; c.fillRect(16, y, 46, 34); c.fillStyle = '#ffffff'; c.font = 'bold 24px Arial, sans-serif'; c.textAlign = 'center'; c.fillText(num, 39, y + 18);
      c.fillStyle = '#1d1f23'; c.textAlign = 'left'; c.font = 'bold 17px Arial, sans-serif'; c.fillText(trajet, 72, y + 10);
      c.font = '15px Arial, sans-serif'; c.fillStyle = '#4a4f55'; c.fillText(quai, 72, y + 28);
      c.fillStyle = '#1d1f23'; c.font = '16px "Courier New", monospace';
      deps.forEach((t, i) => c.fillText(t, 20 + (i % 7) * 70, y + 56 + Math.floor(i / 7) * 22));
    };
    ligne(78, '12', BLEU_CAR, 'Les Varennes - Bourg - ZA des Coteaux', 'Quai B  ·  du lundi au samedi', ['7 h 22', '8 h 22', '9 h 22', '10 h 22', '11 h 22', '12 h 22', '13 h 22', '14 h 22', '15 h 22', '16 h 22', '17 h 22', '18 h 22', '19 h 22']);
    ligne(200, '18', '#8a5a2b', 'Les Varennes - Château des Tourelles - Les Grands Champs', 'Quai A  ·  du lundi au samedi', ['8 h 05', '12 h 05', '17 h 05']);
    c.fillStyle = '#4a4f55'; c.font = 'italic 15px Arial, sans-serif'; c.fillText('Pas de car le dimanche ni les jours fériés.', 16, 300);
    // le plan des deux lignes
    c.strokeStyle = BLEU_CAR; c.lineWidth = 6; c.beginPath(); c.moveTo(40, 340); c.lineTo(470, 340); c.stroke();
    c.strokeStyle = '#8a5a2b'; c.beginPath(); c.moveTo(40, 352); c.lineTo(180, 352); c.lineTo(230, 372); c.lineTo(470, 372); c.stroke();
    c.fillStyle = '#1d1f23'; c.font = '12px Arial, sans-serif';
    [['Varennes', 40], ['Bourg', 230], ['ZA', 470]].forEach(([t, x]) => { c.beginPath(); c.arc(x, 340, 6, 0, 7); c.fillStyle = '#ffffff'; c.fill(); c.stroke(); c.fillStyle = '#1d1f23'; c.textAlign = 'center'; c.fillText(t, x, 326); });
    [['Château', 300], ['Grands Champs', 450]].forEach(([t, x]) => { c.fillStyle = '#1d1f23'; c.textAlign = 'center'; c.fillText(t, x, 386 - 6); });
  });
  // le totem de la gare : son nom de haut en bas, le pictogramme du car
  box('totem', (W, H) => {
    c.fillStyle = BLEU_CAR; c.fillRect(0, 0, W, H); c.fillStyle = OCRE_CAR; c.fillRect(0, H - 70, W, 6);
    c.fillStyle = '#f7f5ef'; c.beginPath(); c.roundRect(28, 22, W - 56, 64, 10); c.fill();
    c.fillStyle = BLEU_CAR; c.fillRect(44, 34, W - 88, 30); c.fillStyle = '#f7f5ef'; c.fillRect(52, 40, 18, 14); c.fillRect(76, 40, 18, 14);
    c.fillStyle = BLEU_CAR; c.beginPath(); c.arc(58, 76, 7, 0, 7); c.arc(W - 58, 76, 7, 0, 7); c.fill();
    c.fillStyle = '#f7f5ef'; c.font = 'bold 30px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    'GARE'.split('').forEach((l, i) => c.fillText(l, W / 2, 128 + i * 34));
    c.font = 'bold 19px Arial, sans-serif'; c.fillText('routière', W / 2, 278);
    c.font = 'italic 17px Georgia, serif'; c.fillText('des Varennes', W / 2, 304);
    c.font = 'italic bold 16px Georgia, serif'; c.fillStyle = OCRE_CAR; c.fillText('Cars Tuffeau', W / 2, H - 36);
  });
  // le plan des lignes, dans les abris
  box('plan', (W, H) => {
    c.fillStyle = '#f7f5ef'; c.fillRect(0, 0, W, H); c.fillStyle = BLEU_CAR; c.fillRect(0, 0, W, 40);
    c.fillStyle = '#f7f5ef'; c.font = 'bold 19px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Plan des lignes', W / 2, 21);
    const arrets = [['Les Varennes', 70], ['Bourg', 130], ['Château des Tourelles', 190], ['ZA des Coteaux', 240], ['Les Grands Champs', 290]];
    c.strokeStyle = BLEU_CAR; c.lineWidth = 8; c.beginPath(); c.moveTo(40, 70); c.lineTo(40, 240); c.stroke();
    c.strokeStyle = '#8a5a2b'; c.beginPath(); c.moveTo(56, 70); c.lineTo(56, 130); c.lineTo(56, 190); c.lineTo(56, 290); c.stroke();
    c.textAlign = 'left'; c.font = '15px Arial, sans-serif';
    for (const [t, y] of arrets) { c.fillStyle = '#ffffff'; c.strokeStyle = '#1d1f23'; c.lineWidth = 2; c.beginPath(); c.arc(48, y, 7, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#1d1f23'; c.fillText(t, 70, y + 1); }
  });
  box('girA', (W, H) => DESSINS_CAR.girouette('18', 'GRANDS CHAMPS')(c, W, H));
  box('girB', (W, H) => DESSINS_CAR.girouette('12', 'ZA DES COTEAUX')(c, W, H));
}
class Vitrines {
  constructor() { this.geos = []; this.qui = []; }
  // un rectangle w x h (mètres) qui montre la case k de la texture, tourné de rot, son milieu en (x, y, z) ; qui : 'super' ou 'tabac'
  // (plage : un rectangle qu'on cachera, le car garé de la ligne 18 : ses sommets dans le maillage, maillage)
  plan(k, qui, w, h, x, y, z, rot, plage = null) {
    const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv, [px, py, pw, ph] = TEX[k];
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (px + uv.getX(i) * pw) / 1024, 1 - (py + (1 - uv.getY(i)) * ph) / TH);
    g.rotateY(rot); g.translate(x, y, z);
    this.ajouter(g, qui, null, plage);
  }
  // une forme pleine (la carotte : ses tranches), de la couleur c
  forme(g, qui, c) {
    const [px, py, pw, ph] = TEX.blanc, n = g.attributes.position.count, uv = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { uv[i * 2] = (px + pw / 2) / 1024; uv[i * 2 + 1] = 1 - (py + ph / 2) / TH; }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    this.ajouter(g, qui, c);
  }
  ajouter(g, qui, c, plage = null) {
    for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'uv') g.deleteAttribute(n);
    if (g.index) g = g.toNonIndexed();
    if (plage) (this.plages || (this.plages = [])).push([plage, this.geos.length]);
    const n = g.attributes.position.count, col = new Float32Array(n * 3), k = c || new THREE.Color(1, 1, 1);
    for (let i = 0; i < n; i++) { col[i * 3] = k.r; col[i * 3 + 1] = k.g; col[i * 3 + 2] = k.b; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.geos.push(g); this.qui.push(qui);
  }
  maillage(scene) {
    const plages = { super: [], tabac: [], gare: [] };
    let n = 0;
    this.geos.forEach((g, i) => { const c = g.attributes.position.count; plages[this.qui[i]].push([n, c]); n += c; });
    const geo = fusion(this.geos), tex = texturePeinte(1024, TH, peindreVitrines, 'repos');
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, vertexColors: true, side: THREE.DoubleSide }));
    m.renderOrder = 1; m.name = 'vitrines du quartier'; m.matrixAutoUpdate = false;
    for (const [P, k] of this.plages || []) { let i0 = 0; for (let i = 0; i < k; i++) i0 += this.geos[i].attributes.position.count; P.morceaux.push({ m, i0, n: this.geos[k].attributes.position.count }); }
    scene.add(m);
    const etat = { super: 1, tabac: 1, gare: 1 }, formes = { super: [], tabac: [], gare: [] }, BASES = new WeakMap();
    // la couleur d'origine d'un attribut (copiée au premier changement : main.js, finir, l'a compactée au démarrage, des
    // octets) ; écrire k fois elle
    const teinte = (a, i0, n, k) => {
      let b = BASES.get(a.array); if (!b) BASES.set(a.array, b = a.array.slice());
      const ent = !(a.array instanceof Float32Array), s = a.itemSize;
      for (let i = i0 * s; i < (i0 + n) * s; i++) a.array[i] = ent ? Math.round(b[i] * k) : b[i] * k;
      a.addUpdateRange(i0 * s, n * s); a.needsUpdate = true;
    };
    // allumer(qui, k) : k de 0 (éteint) à 1 ; seule la plage changée repart à la carte graphique
    const allumer = (qui, k) => {
      if (etat[qui] === k) return;
      etat[qui] = k;
      const a = geo.attributes.color;
      for (const [i0, c] of plages[qui]) teinte(a, i0, c, k);
      for (const o of formes[qui]) { const c = o.geometry.attributes.color; teinte(c, 0, c.count, Math.max(k, 0.16)); }
    };
    return { m, allumer, etat, formes };
  }
}

/* ---------------------------------------------------------------- le décor
   K : ce que monde.js prête (construireMonde) : bati (le décor fusionné par quartiers, ombres comprises), proches (les petits
   détails, de près seulement), contact (les ombres de contact), atlas (les panneaux), plan (la mini-carte), col (les
   collisions : posées par plusTard, une fois les herbes semées), vitres (les vitres traversées du regard, et les translucides),
   interieurs (definirInterieur : l'intérieur du supermarché), dallesDe (le sol des dalles), scene. Rend les lieux du quartier
   (lieux.quartier) et ses lignes du réseau. Son propre tirage au sort (hasard(2911)) : rien ne bouge ailleurs. */
export function construireQuartier(K) {
  const { bati, proches, contact, atlas, plan, col, plusTard, vitres, interieurs, dallesDe, scene } = K;
  const L = [], D = [], SURF = [], INT = [], boites = [], boitesO = [], V = new Vitrines();
  const rq = hasard(2911), entre = (a, b) => a + (b - a) * rq();
  const rect = (x0, z0, x1, z1, c) => plan.push({ t: 'r', x0, z0, x1, z1, c });
  const bat = (x0, z0, x1, z1) => { contact.jupe(x0 - 0.07, z0 - 0.07, x1 + 0.07, z1 + 0.07, 1.6, 0.45); plan.push({ t: 'b', x0, z0, x1, z1 }); };
  const boite = (x0, z0, x1, z1) => { const q = [Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)]; boites.push(q); return q; }; // (rend la boîte : un poteau renversable la garde, mobilier.js)
  const boiteC = (x, z, w, d) => boite(x - w / 2, z - d / 2, x + w / 2, z + d / 2);
  // un rectangle de dalle (pavé mince posé au sol : la rue, un trottoir), de x0 à x1, de z0 à z1, son dessus à y
  const pave = (x0, z0, x1, z1, c, y = 0.03, ep = 0.06, dest = SURF) => { const g = B(x1 - x0, ep, z1 - z0, c, (x0 + x1) / 2, y - ep / 2, (z0 + z1) / 2); dest.push(g); return g; };
  const bordure = (x0, z0, x1, z1) => pave(x0, z0, x1, z1, BORD, 0.07, 0.14);

  /* -- la rue : le raccord (il suit le talus de la route du château), puis la chaussée droite jusqu'à la placette */
  {
    const R = RACCORD, n = R.length, P = [];
    const quad = (A, Bq, Cq, Dq) => { for (const [u, v, w] of [[A, Bq, Cq], [Bq, Dq, Cq]]) { const ny = (v[2] - u[2]) * (w[0] - u[0]) - (v[0] - u[0]) * (w[2] - u[2]); P.push(...u, ...(ny >= 0 ? v : w), ...(ny >= 0 ? w : v)); } };
    const pt = (x, z) => [x, terrain(x, z) + 0.04, z];
    // la direction de la route du château au noeud, et le premier profil de la rue hors de sa chaussée
    const a = ROUTE, tx0 = a.x[IJ + 4] - a.x[IJ - 4], tz0 = a.z[IJ + 4] - a.z[IJ - 4], l0 = Math.hypot(tx0, tz0), cx = tx0 / l0, cz = tz0 / l0;
    const dCh = (x, z) => Math.abs((x - Q.J[0]) * cz - (z - Q.J[1]) * cx); // distance à l'axe de la route du château (en ligne droite près du noeud)
    let i0 = 1, av = null;
    const prof = i => {
      const p = R[i], q = R[Math.min(n - 1, i + 1)], o = R[Math.max(0, i - 1)], tx = q[0] - o[0], tz = q[1] - o[1], l = Math.hypot(tx, tz) || 1;
      const nx = -tz / l * Q.demi, nz = tx / l * Q.demi;
      return [pt(p[0] + nx, p[1] + nz), pt(p[0] - nx, p[1] - nz)];
    };
    while (i0 < n - 1) { const [g, d] = prof(i0); if (dCh(g[0], g[2]) > 3.05 && dCh(d[0], d[2]) > 3.05) break; i0++; }
    // la bouche : du bord de la route du château (évasé de 4,5 m de part et d'autre) au premier profil
    {
      const [g, d] = prof(i0), s = (cx * (R[i0][0] - Q.J[0]) + cz * (R[i0][1] - Q.J[1])) >= 0 ? 1 : 1, ex = cz * 3.02, ez = -cx * 3.02; // (le bord, côté rue)
      const sg = Math.sign((g[0] - Q.J[0]) * cx + (g[2] - Q.J[1]) * cz) || 1;
      const bordPt = k => pt(Q.J[0] + ex + cx * k, Q.J[1] + ez + cz * k);
      const kg = (g[0] - Q.J[0]) * cx + (g[2] - Q.J[1]) * cz, kd = (d[0] - Q.J[0]) * cx + (d[2] - Q.J[1]) * cz;
      quad(bordPt(kg + sg * 4.5), bordPt(kd - sg * 4.5), g, d);
      void s;
    }
    for (let i = i0; i < n; i++) { const cur = prof(i); if (av) quad(av[0], av[1], cur[0], cur[1]); av = cur; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals();
    SURF.push(teinter(g, ENR));
    plan.push({ t: 'l', pts: R.filter((p, i) => i % 4 === 0 || i === n - 1), c: '#5d6068', w: 6 });
    // la chaussée droite, sa ligne axiale discontinue
    pave(Q.xa - 0.3, Q.rz - Q.demi, Q.xb + 0.5, Q.rz + Q.demi, ENR);
    for (let x = Q.xa + 4; x < Q.xb - 4; x += 9) SURF.push(B(3, 0.065, 0.12, LIGNE, x + 1.5, 0, Q.rz));
    plan.push({ t: 'l', pts: [[Q.xa, Q.rz], [Q.xb + 1, Q.rz]], c: '#5d6068', w: 6 });
    // la placette : un octogone (trois dalles), sa bordure, ouverte à la rue et à la route de la Garenne
    const PL = Q.placette, r = PL.r, c8 = r * Math.cos(Math.PI / 8), s8 = r * Math.sin(Math.PI / 8);
    pave(PL.x - c8, PL.z - s8, PL.x + c8, PL.z + s8, ENR);
    const oct = (dz, k) => { const P4 = [[PL.x - c8, PL.z + dz * s8], [PL.x + c8, PL.z + dz * s8], [PL.x + s8, PL.z + dz * c8], [PL.x - s8, PL.z + dz * c8]]; const at = new Atelier(); at.quad(...P4.map(([x, z]) => [x, 0.03, z]), ENR, undefined, [0, 1, 0]); for (let j = 0; j < 4; j++) { const p = P4[j], q = P4[(j + 1) % 4]; at.quad([p[0], -0.03, p[1]], [q[0], -0.03, q[1]], [q[0], 0.03, q[1]], [p[0], 0.03, p[1]], ENR, undefined, [(p[0] + q[0]) / 2 - PL.x, 0, (p[1] + q[1]) / 2 - PL.z]); } SURF.push(fusion(at.geos())); void k; };
    oct(1, 0); oct(-1, 1);
    for (let k = 0; k < 8; k++) {
      const a0 = (k + 0.5) / 8 * Math.PI * 2, a1 = (k + 1.5) / 8 * Math.PI * 2;
      if (k === 3 || k === 7) continue; // (l'arrivée de la rue, à l'ouest ; le départ de la route de la Garenne, à l'est)
      const A = [PL.x + Math.cos(a0) * (r + 0.1), PL.z + Math.sin(a0) * (r + 0.1)], Bp = [PL.x + Math.cos(a1) * (r + 0.1), PL.z + Math.sin(a1) * (r + 0.1)], l = Math.hypot(Bp[0] - A[0], Bp[1] - A[1]);
      SURF.push(B(l, 0.14, 0.2, BORD, (A[0] + Bp[0]) / 2, 0, (A[1] + Bp[1]) / 2, -Math.atan2(Bp[1] - A[1], Bp[0] - A[0])));
    }
    plan.push({ t: 'o', x: PL.x, z: PL.z, r: r / 2, c: '#5d6068', w: r });
  }

  /* -- le trottoir nord (la gare, le supermarché), la bande de stationnement et le trottoir de la résidence */
  {
    const zt = [Q.rz - Q.demi - 2.5, Q.rz - Q.demi];
    for (const [x0, x1] of [[G.sortie + 3, G.entree - 3], [G.x1, SP.entree - 3], [SP.entree + 3, Q.res.x0]]) {
      pave(x0, zt[0], x1, zt[1], TROTT, 0.045, 0.09); bordure(x0, zt[1] - 0.11, x1, zt[1] + 0.11);
      rect(x0, zt[0], x1, zt[1], '#bdb19b');
    }
    const R0 = Q.res;
    pave(R0.x0, R0.park[1], R0.x1, R0.park[0], ENR); bordure(R0.x0, R0.park[1] - 0.11, R0.x1, R0.park[1] + 0.11);
    pave(R0.x0, R0.trott[1], R0.x1, R0.trott[0] - 0.11, TROTT, 0.045, 0.09);
    for (let x = R0.x0 + 1; x <= R0.x1 - 1; x += 5.5) SURF.push(B(0.12, 0.065, 2.1, LIGNE, x, 0, (R0.park[0] + R0.park[1]) / 2));
    rect(R0.x0, R0.park[1], R0.x1, Q.rz - Q.demi, '#5d6068'); rect(R0.x0, R0.trott[1], R0.x1, R0.trott[0], '#bdb19b');
  }

  /* -- la gare routière : ses voies d'enrobé, l'îlot planté, les quais */
  {
    const [q0, q1] = G.quai, zi = G.ilot;
    pave(G.x1 - 6, G.bord, G.x1, Q.rz - Q.demi, ENR); pave(G.x0, G.bord, G.x0 + 6, Q.rz - Q.demi, ENR); pave(G.x0 + 6, G.bord, G.x1 - 6, zi[1], ENR);
    rect(G.x0, q1, G.x1, Q.rz - Q.demi, '#5d6068');
    // l'îlot : bordures autour (l'herbe du terrain dedans)
    bordure(G.x0 + 6, zi[1] - 0.11, G.x1 - 6, zi[1] + 0.11); bordure(G.x0 + 5.9, zi[1], G.x0 + 6.1, zi[0]); bordure(G.x1 - 6.1, zi[1], G.x1 - 5.9, zi[0]);
    // le quai : 20 cm de haut, pavé de gris, sa bande d'éveil blanche au bord ; une bordure haute qui le tient
    const qa = G.x0 + 7, qb = G.x1 - 6.5, qm = (qa + qb) / 2; // (au bout est, la place du car qui tourne pour entrer)
    pave(qa, q1, qb, q0, PAVG, 0.2, 0.16);
    SURF.push(B(qb - qa, 0.22, 0.25, '#e3dfd3', qm, 0.1, q0 - 0.12), B(qb - qa, 0.012, 0.42, '#efeadd', qm, 0.206, q0 - 0.5));
    for (const x of [qa, qb]) SURF.push(B(0.25, 0.22, q0 - q1, '#e3dfd3', x, 0.1, (q0 + q1) / 2));
    SURF.push(B(qb - qa + 0.25, 0.22, 0.25, '#e3dfd3', qm, 0.1, q1));
    rect(qa, q1, qb, q0, '#b4b0a7');
    // les marquages : la voie des bus (« BUS » n'est pas écrit : des flèches), les emplacements des deux quais, le passage piéton
    for (const xq of [G.A, G.B]) for (const dx of [-6.6, 6.6]) SURF.push(B(0.15, 0.065, 2.8, LIGNE, xq + dx, 0, q0 + 1.6));
    for (const xq of [G.A, G.B]) SURF.push(B(13.2, 0.065, 0.15, LIGNE, xq, 0, q0 + 3.0));
    for (let z = zi[1] - 0.8; z > q0 + 0.6; z -= 1.0) SURF.push(B(3, 0.065, 0.5, LIGNE, (G.A + G.B) / 2, 0, z));
  }

  /* -- le parking du supermarché, son parvis, sa voie de service, sa cour de livraison */
  const PARK = []; // les places (milieu, cap du véhicule garé nez vers le magasin) : les voitures garées
  {
    const P = SP.park, zA = [P.z0, P.z0 - 5], zB = [P.z1 + 5, P.z1];
    pave(P.x0, P.z1, P.x1, P.z0, ENR); pave(SP.entree - 3, P.z0, SP.entree + 3, Q.rz - Q.demi, ENR);
    rect(P.x0, P.z1, P.x1, Q.rz - Q.demi, '#5d6068');
    // le parvis, sous l'auvent (pavés gris, sa bordure) ; la voie de service et la cour de livraison
    pave(P.x0, SP.z1, SP.service - 3, P.z1, PAVG, 0.045, 0.09); bordure(P.x0, P.z1 - 0.11, SP.service - 3, P.z1 + 0.11);
    pave(SP.service - 3, SP.cour.z1, SP.service + 3, P.z1, ENR); pave(SP.cour.x0, SP.cour.z0, SP.cour.x1, SP.cour.z1, ENR);
    rect(P.x0, SP.z1, SP.service - 3, P.z1, '#b4b0a7'); rect(SP.service - 3, SP.cour.z1, SP.service + 3, P.z1, '#5d6068'); rect(SP.cour.x0, SP.cour.z0, SP.cour.x1, SP.cour.z1, '#5d6068');
    // les rangs : [x0, x1, quoi] d'ouest en est ; 'p' : des places de 2,5 m ; 'a' : un massif et son arbre ; 'h' : la place
    // pour les personnes handicapées ; 'c' : un abri à chariots ; 't' : les conteneurs de tri
    const rangA = [[-82, -72, 'p'], [-72, -70.5, 'a'], [-70.5, -60.5, 'p'], [-54, -44, 'p'], [-44, -42.5, 'a'], [-42.5, -37.5, 'p']];
    const rangB = [[-82, -77, 't'], [-77, -64.5, 'p'], [-64.5, -61.2, 'h'], [-61.2, -58.2, 'c'], [-58.2, -48.2, 'p'], [-48.2, -46.5, 'a'], [-46.5, -43.2, 'c']];
    const rangs = [[rangA, zA, 0], [rangB, zB, Math.PI]];
    const ARBRES = [], ABRIS = [];
    for (const [rang, [za, zb], cap] of rangs) {
      const zm = (za + zb) / 2;
      for (const [x0, x1, q] of rang) {
        if (q === 'p' || q === 'h') {
          const n = q === 'h' ? 1 : Math.round((x1 - x0) / 2.5), w = (x1 - x0) / n;
          for (let k = 0; k <= n; k++) SURF.push(B(0.12, 0.065, 4.8, LIGNE, x0 + k * w, 0, zm));
          for (let k = 0; k < n; k++) PARK.push({ x: x0 + (k + 0.5) * w, z: zm, h: cap, pmr: q === 'h' });
          if (q === 'h') {
            SURF.push(B(x1 - x0 - 0.12, 0.063, 4.8, '#2f6db3', (x0 + x1) / 2, 0, zm));
            PARK.pmr = { x: (x0 + x1) / 2, z: zm };
          }
        } else if (q === 'a') {
          SURF.push(B(x1 - x0, 0.16, 4.6, BORD, (x0 + x1) / 2, 0.02, zm), B(x1 - x0 - 0.3, 0.18, 4.3, '#6f5238', (x0 + x1) / 2, 0.02, zm));
          ARBRES.push([(x0 + x1) / 2, zm]); boite(x0, zm - 2.3, x1, zm + 2.3);
        } else if (q === 'c') ABRIS.push([(x0 + x1) / 2, zm]);
        else if (q === 't') PARK.tri = { x: (x0 + x1) / 2, z: zm };
      }
    }
    PARK.arbres = ARBRES; PARK.abris = ABRIS;
    // le passage piéton de l'allée, devant l'entrée
    for (let z = zA[1] - 0.5; z > zB[0] + 0.3; z -= 1.0) SURF.push(B(3.5, 0.065, 0.5, LIGNE, -62.5, 0, z));
    // la flèche du sens de sortie, à l'entrée ; la cour de livraison : la zone hachurée devant le quai
    SURF.push(B(0.18, 0.065, 1.8, LIGNE, SP.entree + 1.5, 0, Q.rz - Q.demi - 1.4));
    for (let k = -3; k <= 3; k++) SURF.push(B(0.12, 0.065, 4.2, '#e0b13a', -50 + k * 0.9, 0, SP.cour.z1 - 3.2, 0.6));
  }
  const nSurf = SURF.length;
  void nSurf;
  // (la suite : les bâtiments, le mobilier ; plus bas, le maillage des surfaces)
  return finirQuartier({ K, L, D, SURF, INT, boites, boitesO, V, rq, entre, rect, bat, boite, boiteC, pave, PARK });
}

/* ---------------------------------------------------------------- un immeuble de la résidence
   Un petit collectif d'aujourd'hui dans les tons de la Loire : le rez-de-chaussée habillé de tuffeau (ses assises), un
   bandeau de pierre, les étages en enduit clair, une corniche, le toit d'ardoise à deux pans et ses lucarnes, deux souches.
   Les fenêtres dans leur encadrement de tuffeau, leurs persiennes (ou un volet roulant), leur appui ; au sud, des balcons
   (dalle, garde-corps à barreaux fins : T.translucide), la porte du hall sous son auvent, le nom de la résidence, les
   boîtes aux lettres, l'interphone ; une fenêtre sur cinq allumée (T.allumee : le soir, elles brillent). b : Q.imm[i] ; le
   tabac, s'il y en a un, prend le bout ouest du rez-de-chaussée (b.tabac). */
const H0 = 0.2, HE = 2.9; // le plancher du rez-de-chaussée, la hauteur d'un étage
function immeuble(b, X) {
  const { L, D, V, rq, bat, boite } = X, { atlas, vitres } = X.K;
  const w = b.x1 - b.x0, d = b.z1 - b.z0, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, H = H0 + (b.n + 1) * HE + 0.3, yR = H0 + HE;
  const E = b.enduit, VO = b.volets;
  // les volumes : le rez-de-chaussée de tuffeau, les étages d'enduit, le socle, le bandeau, la corniche
  L.push(B(w + 0.06, yR, d + 0.06, TUF, cx, yR / 2, cz), B(w, H - yR, d, E, cx, (H + yR) / 2, cz));
  L.push(B(w + 0.14, 0.36, d + 0.14, SOCLE, cx, 0.18, cz), B(w + 0.16, 0.16, d + 0.16, TAILLE, cx, yR, cz), B(w + 0.34, 0.22, d + 0.34, TAILLE, cx, H - 0.11, cz));
  // le toit d'ardoise (le faîtage le long de x), ses deux souches, ses lucarnes au sud
  const ht = d * 0.46;
  L.push(...toit(w, d, ht, ARD, cx, H, cz, false, { mur: E, egout: 0.42, rive: 0.24 }));
  for (const fx of [0.28, 0.72]) L.push(B(0.7, 1.5, 0.55, TUF, b.x0 + w * fx, H + ht + 0.2, cz), B(0.8, 0.1, 0.65, TAILLE, b.x0 + w * fx, H + ht + 0.98, cz), B(0.18, 0.3, 0.18, '#8c5a44', b.x0 + w * fx - 0.15, H + ht + 1.15, cz), B(0.18, 0.3, 0.18, '#8c5a44', b.x0 + w * fx + 0.15, H + ht + 1.15, cz));
  const e = 0.42, k = ht / (d / 2 + e);
  // une façade : P(lw, h, ep, c, y, av, le) : un pavé de largeur lw le long du mur, à av mètres devant lui, à la place le
  const face = m => {
    const ns = m === 's' || m === 'n', o = m === 's' || m === 'e' ? 1 : -1, f = ns ? (m === 's' ? b.z1 : b.z0) : m === 'e' ? b.x1 : b.x0;
    const P = (lw, h, ep, c, y, av, le, dest = L) => { const g = ns ? B(lw, h, ep, c, le, y, f + o * av) : B(ep, h, lw, c, f + o * av, y, le); dest.push(g); return g; };
    P.pt = (av, le) => (ns ? [le, f + o * av] : [f + o * av, le]); P.rot = m === 's' ? 0 : m === 'n' ? Math.PI : m === 'e' ? Math.PI / 2 : -Math.PI / 2; P.ns = ns; P.o = o;
    return P;
  };
  const F = { s: face('s'), n: face('n'), e: face('e'), o: face('o') };
  // une fenêtre (centre à y) : l'encadrement de tuffeau (aux étages), le dormant, la vitre (allumée une fois sur cinq), le
  // meneau, l'appui ; ses persiennes ouvertes, ou le coffre d'un volet roulant
  const fenetre = (P, le, y, lw = 1.1, h = 1.4, porteF = false) => {
    if (y > yR) P(lw + 0.36, h + 0.34, 0.03, TAILLE, y + (porteF ? 0.08 : 0), 0.015, le);
    P(lw + 0.08, h + 0.08, 0.06, PVC, y, 0.03, le);
    P(lw - 0.06, h - 0.06, 0.08, rq() < 0.2 ? '#4a3a2a' : '#2f3c4f', y, 0.04, le);
    P(0.05, h - 0.06, 0.1, PVC, y, 0.05, le); if (!porteF) P(lw - 0.06, 0.045, 0.1, PVC, y + h * 0.18, 0.05, le);
    if (!porteF) P(lw + 0.3, 0.07, 0.24, TAILLE, y - h / 2 - 0.04, 0.1, le);
    if (rq() < 0.62 && !porteF) for (const s of [-1, 1]) P(lw / 2 + 0.03, h + 0.04, 0.045, VO, y, 0.05, le + s * (lw * 0.75 + 0.23), D);
    else P(lw + 0.12, 0.24, 0.16, '#e6e2d8', y + h / 2 + 0.14, 0.08, le, D);
  };
  // un balcon devant une porte-fenêtre : la dalle et son nez, le garde-corps de verre (la main courante, ses montants)
  const balcon = (P, le, yp, lw = 2.8) => {
    P(lw, 0.16, 1.25, '#e4dfd4', yp - 0.08, 0.62, le); P(lw + 0.04, 0.05, 1.29, TAILLE, yp - 0.165, 0.64, le);
    P(lw, 0.05, 0.06, ANTH, yp + 1.0, 1.22, le); P(0.045, 0.05, 1.2, ANTH, yp + 1.0, 0.62, le - lw / 2 + 0.03); P(0.045, 0.05, 1.2, ANTH, yp + 1.0, 0.62, le + lw / 2 - 0.03);
    for (const s of [-1, 0, 1]) P(0.04, 1.0, 0.04, ANTH, yp + 0.5, 1.22, le + s * (lw / 2 - 0.03));
    for (const s of [-1, 1]) P(0.04, 1.0, 0.04, ANTH, yp + 0.5, 0.05, le + s * (lw / 2 - 0.03));
    const [px, pz] = P.pt(1.21, le); vitres.push(P.ns ? B(lw - 0.1, 0.9, 0.012, VERRE, px, yp + 0.52, pz) : B(0.012, 0.9, lw - 0.1, VERRE, px, yp + 0.52, pz));
    for (const s of [-1, 1]) { const [qx, qz] = P.pt(0.63, le + s * (lw / 2 - 0.03)); vitres.push(P.ns ? B(0.012, 0.9, 1.15, VERRE, qx, yp + 0.52, qz) : B(1.15, 0.9, 0.012, VERRE, qx, yp + 0.52, qz)); }
  };
  const long = m => (m === 's' || m === 'n' ? w : d), deb = m => (m === 's' || m === 'n' ? b.x0 : b.z0);
  const travees = m => { const l = long(m), nb = Math.max(1, Math.round((l - 1.2) / 3.1)), p = l / nb; return Array.from({ length: nb }, (_, i) => deb(m) + p * (i + 0.5)); };
  const yF = f => H0 + f * HE + 1.55, yP = f => H0 + f * HE;
  const tabac = b.tabac, dansTabac = le => tabac && le > tabac[0] - 0.6 && le < tabac[1] + 0.6;
  for (const m of ['s', 'n', 'e', 'o']) {
    const P = F[m], T0 = travees(m), sud = m === 's';
    T0.forEach((le, i) => {
      const porte = sud && Math.abs(le - b.porte) < 1.6;
      for (let f = 0; f <= b.n; f++) {
        if (f === 0 && (porte || (sud && dansTabac(le)) || (m === 'o' && tabac && Math.abs(le - (b.z1 - 1.6)) < 1.2))) continue;
        const bal = sud && f >= 1 && i % 2 === 1 && !porte && T0.length > 2 && !(f === 1 && dansTabac(le)); // (pas au-dessus du bandeau du tabac)
        if (m !== 'n' && m !== 's' && f === 0 && T0.length > 2 && i === 1) continue; // (un pignon : moins de fenêtres en bas)
        if (bal) { fenetre(P, le, yP(f) + 1.13, 1.3, 2.15, true); balcon(P, le, yP(f) + 0.02); }
        else fenetre(P, le, yF(f), m === 'n' && f > 0 && i % 3 === 1 ? 0.7 : 1.1, m === 'n' && f > 0 && i % 3 === 1 ? 0.9 : 1.4);
      }
    });
  }
  // les lucarnes, au sud : un petit pignon d'enduit, son toit d'ardoise, sa fenêtre
  if (b.n === 2) for (const fx of [0.2, 0.5, 0.8]) {
    const x = b.x0 + w * fx, v = d / 2 * 0.5, yb = H + k * (d / 2 + e - v) - 0.05, zf = cz + v;
    L.push(B(1.3, 1.55, 1.6, E, x, yb + 0.7, zf - 0.8), ...toit(1.3, 1.6, 0.62, ARD, x, yb + 1.48, zf - 0.8, true, { mur: E, egout: 0.12, rive: 0.1 }));
    L.push(B(0.86, 0.96, 0.06, PVC, x, yb + 0.72, zf + 0.02), B(0.74, 0.84, 0.08, rq() < 0.25 ? '#4a3a2a' : '#2f3c4f', x, yb + 0.72, zf + 0.03));
  }
  // l'entrée : le seuil de pierre, la porte vitrée du hall et son imposte, l'encadrement de tuffeau, l'auvent, le numéro,
  // le nom de la résidence, les boîtes aux lettres, l'interphone, une applique
  {
    const P = F.s, x = b.porte;
    P(2.3, 0.18, 1.1, TUF, 0.09, 0.55, x); P(2.0, 2.95, 0.04, TAILLE, H0 + 1.47, 0.01, x);
    P(1.5, 2.55, 0.06, '#2f3d4a', H0 + 1.27, 0.03, x); P(0.06, 2.45, 0.1, '#2f3d4a', H0 + 1.25, 0.05, x); P(1.4, 0.06, 0.1, '#2f3d4a', H0 + 2.1, 0.05, x);
    { const [px, pz] = P.pt(0.075, x); vitres.push(B(1.36, 2.38, 0.01, VERRE, px, H0 + 1.25, pz)); }
    P(1.3, 2.25, 0.04, '#3a3026', H0 + 1.15, 0.035, x, D); // (le hall, dans la pénombre, derrière la vitre)
    P(2.6, 0.1, 1.4, '#3a3d44', H0 + 2.85, 0.7, x); P(2.62, 0.18, 0.06, '#3a3d44', H0 + 2.8, 1.4, x);
    for (const s of [-1, 1]) { const [ax, az] = P.pt(1.35, x + s * 1.2), [bx, bz] = P.pt(0.02, x + s * 1.2); L.push(tige([ax, H0 + 2.88, az], [bx, H0 + 3.7, bz], 0.018, ANTH)); }
    P(0.18, 0.24, 0.12, '#2b2b30', H0 + 2.45, 0.08, x + 1.15, D); P(0.13, 0.15, 0.04, LAMPE, H0 + 2.43, 0.15, x + 1.15, D);
    // les boîtes aux lettres (deux colonnes de cinq), l'interphone
    P(0.66, 1.0, 0.32, '#9aa3ab', H0 + 1.35, 0.16, x - 1.6);
    for (let r = 0; r < 5; r++) for (const s of [-1, 1]) { P(0.28, 0.16, 0.012, '#c5ccd2', H0 + 0.97 + r * 0.19, 0.327, x - 1.6 + s * 0.155, D); P(0.16, 0.012, 0.014, '#2b2b30', H0 + 1.0 + r * 0.19, 0.335, x - 1.6 + s * 0.155, D); }
    P(0.2, 0.34, 0.05, '#2b2b30', H0 + 1.45, 0.03, x + 1.05, D); P(0.12, 0.08, 0.01, '#9fd3ff', H0 + 1.55, 0.056, x + 1.05, D);
    const [px, pz] = P.pt(0.05, x), nom = b.nom, num = b.num;
    atlas.poser(192, 48, (c, W, Hh) => { c.fillStyle = '#efe7d6'; c.fillRect(0, 0, W, Hh); c.strokeStyle = '#5a3f2b'; c.lineWidth = 3; c.strokeRect(2, 2, W - 4, Hh - 4); c.fillStyle = '#5a3f2b'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'italic 13px Georgia, serif'; c.fillText('Résidence', W / 2, 13); c.font = 'bold 19px Georgia, serif'; c.fillText(nom, W / 2, 33); }, 1.3, 0.33, px, H0 + 3.25, pz, P.rot);
    const [nx, nz] = P.pt(0.05, x + 1.25);
    atlas.poser(32, 32, NUM_RUE[num] || (NUM_RUE[num] = (c, W, Hh) => { c.fillStyle = '#1f4e8c'; c.fillRect(0, 0, W, Hh); c.strokeStyle = '#f4f1ea'; c.lineWidth = 2; c.strokeRect(2, 2, W - 4, Hh - 4); c.fillStyle = '#f4f1ea'; c.font = 'bold 18px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(num), W / 2, Hh / 2 + 1); }), 0.2, 0.2, nx, H0 + 2.0, nz, P.rot);
  }
  // le tabac-presse, au bout ouest du rez-de-chaussée
  if (tabac) tabacPresse(b, F, X);
  bat(b.x0, b.z0, b.x1, b.z1);
  boite(b.x0 - 0.1, b.z0 - 0.1, b.x1 + 0.1, b.z1 + 0.1);
  return { H, ht };
}

/* ---------------------------------------------------------------- le tabac-presse
   Au pied du Chenin, à l'angle : la devanture bleu nuit, sa grande vitrine et la porte vitrée, le bandeau « TABAC ·
   PRESSE » (allumé aux heures d'ouverture), la carotte rouge sur sa potence (l'enseigne des buralistes), dehors le
   présentoir des journaux et le chevalet ; dedans, peints, les magazines, le comptoir et le mur des paquets neutres. */
function tabacPresse(b, F, X) {
  const { L, D, V } = X, { vitres, atlas } = X.K, P = F.s, [x0, x1] = b.tabac, xm = (x0 + x1) / 2, lw = x1 - x0, NUIT = '#1d2f45';
  // la devanture : soubassement, montants, traverse haute, la vitrine (vitre et intérieur peint), la porte vitrée
  const xp = x1 - 1.4, gv0 = x0 + 0.35, gv1 = xp - 0.85;
  P(lw, 0.55, 0.16, NUIT, H0 + 0.27, 0.08, xm);
  for (const x of [x0 + 0.15, xp - 0.75, xp + 0.75, x1 - 0.12]) P(0.24, 2.7, 0.2, NUIT, H0 + 1.35, 0.1, x);
  P(lw, 0.35, 0.2, NUIT, H0 + 2.55, 0.1, xm);
  { const [px, pz] = P.pt(0.19, (gv0 + gv1) / 2); vitres.push(B(gv1 - gv0, 1.95, 0.01, VERRE, px, H0 + 1.53, pz)); }
  { const [px, pz] = P.pt(0.03, (gv0 + gv1) / 2); V.plan('tabac', 'tabac', gv1 - gv0, 2.0, px, H0 + 1.5, pz, 0); }
  P(1.3, 0.8, 0.06, NUIT, H0 + 0.4, 0.16, xp); P(0.06, 1.6, 0.08, '#c9a55a', H0 + 1.3, 0.2, xp + 0.45, D);
  { const [px, pz] = P.pt(0.17, xp); vitres.push(B(1.26, 1.55, 0.01, VERRE, px, H0 + 1.6, pz)); const [qx, qz] = P.pt(0.03, xp); V.plan('tabac', 'tabac', 1.26, 2.2, qx, H0 + 1.4, qz, 0); }
  // le bandeau allumé, au-dessus
  P(lw + 0.1, 0.66, 0.16, NUIT, H0 + 2.72, 0.12, xm);
  { const [px, pz] = P.pt(0.205, xm); V.plan('bandeau', 'tabac', lw - 0.5, 0.5, px, H0 + 2.72, pz, 0); }
  // la carotte : un losange rouge à deux faces (TABAC de haut en bas), sur sa potence perpendiculaire à la façade, à l'angle
  {
    const xc = x0 + 0.55, [bx, bz] = P.pt(0, xc), yc = H0 + 3.95, zc = bz + 0.85;
    L.push(B(0.06, 0.06, 1.05, ANTH, xc, yc + 0.72, bz + 0.52), tige([xc, yc + 0.72, bz + 0.05], [xc, yc + 0.28, bz + 0.06], 0.02, ANTH), tige([xc, yc + 0.72, bz + 0.95], [xc, yc + 0.6, bz + 0.85], 0.015, ANTH));
    const hw = 0.3, hh = 0.62, ep = 0.09, at = [];
    // les deux faces (vers l'est et vers l'ouest), la case de la texture
    for (const s of [1, -1]) {
      const g = new THREE.BufferGeometry(), p = [], uv = [], [px, py, pw, ph] = TEX.carotte;
      const U = (u, v) => [(px + u * pw) / 1024, 1 - (py + (1 - v) * ph) / TH];
      const pts = [[0, 0.5, 0], [0.5, 1, hh], [1, 0.5, 0], [0.5, 0, -hh]].map(([u, v, dy]) => ({ u, v, P: [xc + s * ep, yc + dy, zc + (u - 0.5) * 2 * hw * s] }));
      for (const [a, bq, c] of [[0, 1, 2], [0, 2, 3]]) for (const k of (s > 0 ? [a, bq, c] : [a, c, bq])) { p.push(...pts[k].P); uv.push(...U(pts[k].u, pts[k].v)); }
      g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      V.ajouter(g, 'tabac', null); at.push(g);
    }
    // les quatre tranches, rouges
    const S4 = [[0, hh, 0], [0, 0, hw], [0, -hh, 0], [0, 0, -hw]], tr = [];
    for (let i = 0; i < 4; i++) { const a = S4[i], c = S4[(i + 1) % 4], q = (x, v) => [xc + x, yc + v[1], zc + v[2]]; tr.push(...q(ep, a), ...q(-ep, a), ...q(-ep, c), ...q(ep, a), ...q(-ep, c), ...q(ep, c)); }
    const gt = new THREE.BufferGeometry(); gt.setAttribute('position', new THREE.Float32BufferAttribute(tr, 3));
    V.forme(gt, 'tabac', ROUGE_CAROTTE); // (la matière est à deux faces)
    void at;
  }
  // l'angle ouest : une vitrine de plus sur le pignon
  {
    const Po = F.o, z = b.z1 - 1.6;
    Po(2.0, 2.4, 0.18, NUIT, H0 + 1.4, 0.06, z);
    const [px, pz] = Po.pt(0.16, z); vitres.push(B(0.01, 1.9, 1.7, VERRE, px, H0 + 1.5, pz));
    const [qx, qz] = Po.pt(0.03, z); V.plan('tabac', 'tabac', 1.7, 2.0, qx, H0 + 1.5, qz, -Math.PI / 2);
  }
  // dehors : le présentoir des journaux (les unes, de toutes les couleurs) et le chevalet de la presse
  {
    const [px, pz] = P.pt(0.75, xp - 1.75);
    L.push(B(0.9, 0.05, 0.5, '#5f6670', px, 0.15, pz), B(0.04, 1.2, 0.04, '#5f6670', px - 0.43, 0.6, pz + 0.22), B(0.04, 1.2, 0.04, '#5f6670', px + 0.43, 0.6, pz + 0.22));
    for (let r = 0; r < 3; r++) {
      const y = 0.45 + r * 0.32, z = pz + 0.18 - r * 0.12;
      L.push(B(0.9, 0.03, 0.2, '#5f6670', px, y - 0.12, z));
      for (let k = 0; k < 3; k++) { const c = ['#f4f1ea', '#efe9dc', '#f6f2e6'][k]; D.push(B(0.26, 0.34, 0.02, c, px - 0.29 + k * 0.29, y + 0.05, z - 0.06, 0)); D.push(B(0.24, 0.05, 0.022, ['#c0392b', '#1d2f45', '#2e6db3'][(r + k) % 3], px - 0.29 + k * 0.29, y + 0.17, z - 0.06)); D.push(B(0.18, 0.12, 0.022, ['#7d8a99', '#b9a24a', '#8e6f5a'][(r * 2 + k) % 3], px - 0.31 + k * 0.29, y + 0.0, z - 0.06)); }
    }
    X.boiteC(px, pz + 0.1, 1.0, 0.6);
    const [cx, cz] = P.pt(1.0, x1 + 0.9);
    L.push(B(0.6, 0.9, 0.04, NUIT, cx, 0.5, cz + 0.12, 0), B(0.6, 0.9, 0.04, NUIT, cx, 0.5, cz - 0.12, 0));
    atlas.poser(80, 120, (c, W, Hh) => { c.fillStyle = '#1d2f45'; c.fillRect(0, 0, W, Hh); c.fillStyle = '#d8261c'; c.fillRect(0, 0, W, 22); c.fillStyle = '#f4f1ea'; c.font = 'bold 15px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PRESSE', W / 2, 12); c.font = '11px Arial, sans-serif'; ['Journaux', 'Magazines', 'Timbres', 'Cartes', 'postales'].forEach((t, i) => c.fillText(t, W / 2, 40 + i * 16)); }, 0.56, 0.84, cx, 0.52, cz + 0.145, 0);
    X.boiteC(cx, cz, 0.7, 0.45);
  }
}

/* ---------------------------------------------------------------- le supermarché « Le Grand Panier »
   Une halle basse d'aujourd'hui (34 x 22 m, 6,4 m) : les murs d'enduit clair sur un socle de béton, le haut de la façade et
   ses deux piles habillés de bois à claire-voie, la grande façade vitrée (ses montants, la porte automatique à deux
   vantaux), l'auvent sur le parvis (sous-face de bois, ses poteaux, ses spots), l'enseigne allumée aux heures
   d'ouverture. Dedans (vu par la vitrine, éclairé par ses néons : definirInterieur) : le carrelage, le faux plafond, les
   caisses et leurs tapis, les gondoles chargées de produits, le mur du fond peint (les rayons). Derrière, le quai de
   livraison, son sas, sa porte sectionnelle, le camion de l'enseigne, les bacs. Le toit : la membrane, l'acrotère, la clim. */
function supermarche(X) {
  const { L, D, V, bat, boite } = X, { vitres, interieurs, atlas } = X.K;
  const { x0, x1, z0, z1 } = SP, w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, H = 6.4, ep = 0.3, MUR = '#e9ecef';
  const g0 = x0 + 6, g1 = x1 - 5; // la façade vitrée
  // les murs (creux : on voit dedans par la vitrine), le socle, l'acrotère et sa couvertine
  L.push(B(ep, H, d, MUR, x0 + ep / 2, H / 2, cz), B(ep, H, d, MUR, x1 - ep / 2, H / 2, cz), B(w, H, ep, MUR, cx, H / 2, z0 + ep / 2));
  L.push(B(g0 - x0, H, ep, MUR, (x0 + g0) / 2, H / 2, z1 - ep / 2), B(x1 - g1, H, ep, MUR, (g1 + x1) / 2, H / 2, z1 - ep / 2), B(g1 - g0, H - 4.0, ep, MUR, (g0 + g1) / 2, (H + 4.0) / 2, z1 - ep / 2));
  for (const [a, bq, c, e] of [[x0 - 0.04, x1 + 0.04, z0 - 0.04, 'n'], [x0 - 0.04, x1 + 0.04, z1 + 0.04, 's']]) L.push(B(bq - a, 0.8, 0.06, BETON, (a + bq) / 2, 0.4, c)), void e;
  L.push(B(0.06, 0.8, d, BETON, x0 - 0.04, 0.4, cz), B(0.06, 0.8, d, BETON, x1 + 0.04, 0.4, cz));
  L.push(B(w + 0.12, 0.08, d + 0.12, '#c9ccd1', cx, H + 0.04, cz));
  L.push(B(w - 0.6, 0.12, d - 0.6, MEMBRANE, cx, H - 0.35, cz)); // (le toit, sous l'acrotère)
  // le haut de la façade et les deux piles, en bois à claire-voie (des lames verticales sur un fond sombre)
  const claire = (a, bq, ya, yb) => { L.push(B(bq - a, yb - ya, 0.06, '#3b3026', (a + bq) / 2, (ya + yb) / 2, z1 + 0.03)); for (let x = a + 0.08; x < bq - 0.04; x += 0.16) L.push(B(0.09, yb - ya, 0.06, (Math.round(x * 6.25) % 3) ? BOIS_Q : BOIS_Q2, x, (ya + yb) / 2, z1 + 0.08)); };
  claire(x0 - 0.1, g0, 0.8, H); claire(g1, x1 + 0.1, 0.8, H); claire(g0, g1, 4.25, H);
  // la façade vitrée : la vitre, les montants tous les 2,2 m, la traverse, la porte automatique (deux vantaux, un peu ouverts)
  vitres.push(B(g1 - g0, 4.0, 0.02, VERRE, (g0 + g1) / 2, 2.0, z1 - 0.05));
  const xp = -62.5;
  for (let x = g0; x <= g1 + 0.01; x += (g1 - g0) / 10) if (Math.abs(x - xp) > 1.3) L.push(B(0.09, 4.1, 0.16, ANTH, x, 2.05, z1 - 0.04));
  L.push(B(g1 - g0, 0.1, 0.18, ANTH, (g0 + g1) / 2, 4.05, z1 - 0.04), B(g1 - g0, 0.12, 0.18, ANTH, (g0 + g1) / 2, 0.06, z1 - 0.04), B(g1 - g0, 0.06, 0.12, ANTH, (g0 + g1) / 2, 2.9, z1 - 0.02));
  L.push(B(2.7, 0.25, 0.3, ANTH, xp, 2.62, z1), B(0.3, 0.12, 0.1, '#2b2b30', xp, 2.42, z1 + 0.12));
  for (const s of [-1, 1]) { L.push(B(0.07, 2.5, 0.12, ANTH, xp + s * 1.32, 1.25, z1 - 0.02)); for (const k of [0, 1]) { const xv = xp + s * (0.36 + 0.62 * k + 0.05); L.push(B(0.05, 2.45, 0.05, '#7d838b', xv - s * 0.3, 1.25, z1 + 0.04 + k * 0.07), B(0.05, 2.45, 0.05, '#7d838b', xv + s * 0.3, 1.25, z1 + 0.04 + k * 0.07)); vitres.push(B(0.56, 2.4, 0.01, VERRE, xv, 1.25, z1 + 0.04 + k * 0.07)); } }
  // l'enseigne, allumée ; « Bienvenue » sur la porte
  V.plan('enseigne', 'super', 13.5, 2.0, (g0 + g1) / 2 - 1, 5.3, z1 + 0.13, 0);
  atlas.poser(160, 32, (c, W, Hh) => { c.clearRect(0, 0, W, Hh); c.fillStyle = '#1f4a33'; c.font = 'italic bold 21px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Bienvenue', W / 2, Hh / 2); }, 1.2, 0.24, xp, 1.55, z1 + 0.06, 0);
  atlas.poser(160, 80, (c, W, Hh) => { c.fillStyle = '#f6edd5'; c.fillRect(0, 0, W, Hh); c.fillStyle = '#1f4a33'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 15px Georgia, serif'; c.fillText('Ouvert', W / 2, 13); c.font = '12px Georgia, serif'; c.fillText('du lundi au samedi', W / 2, 32); c.fillText('8 h 30 - 20 h', W / 2, 47); c.fillText('le dimanche 9 h - 12 h 30', W / 2, 64); }, 0.6, 0.3, xp + 2.05, 1.5, z1 + 0.05, 0);
  // l'auvent : la toiture mince, sa sous-face de bois, sa rive, ses poteaux, ses spots (la nuit, leurs flaques)
  {
    // (l'auvent couvre le parvis, de la façade jusqu'à 30 cm de la bordure ; ses poteaux, sur le parvis)
    const za = z1, zb = SP.park.z1 - 0.3, zm = (za + zb) / 2, xa = x0 - 1, xb = SP.service - 3.2, xmA = (xa + xb) / 2, zp = zb - 0.45;
    L.push(B(xb - xa, 0.22, za - zb + 0.2, '#dfe2e4', xmA, 4.05, zm), B(xb - xa, 0.05, za - zb, BOIS_Q, xmA, 3.92, zm), B(xb - xa + 0.06, 0.38, 0.08, ANTH, xmA, 4.0, zb + 0.06));
    for (let x = xa + 1.2; x < xb - 0.5; x += 5.9) { L.push(C(0.09, 0.09, 3.9, 10, ANTH, x, 1.95, zp), C(0.16, 0.18, 0.16, 10, ANTH, x, 0.12, zp)); X.boiteC(x, zp, 0.3, 0.3); }
    for (let x = xa + 3.3; x < xb - 1; x += 5.9) L.push(B(0.22, 0.04, 0.22, LAMPE, x, 3.88, zm));
  }
  // dedans (un maillage à part, X.INT : éteint quand le magasin est fermé) : le sol, le faux plafond et ses néons (dans les
  // vitrines allumées), les murs, les caisses, les gondoles ; l'éclairage : definirInterieur
  {
    const xi0 = x0 + ep, xi1 = x1 - ep, zi0 = z0 + ep, zi1 = z1 - 0.12, I = X.INT, PEINT = '#e8e6df';
    I.push(B(xi1 - xi0, 0.03, zi1 - zi0, '#d8d9d4', cx, 0.015, (zi0 + zi1) / 2), B(xi1 - xi0, 0.05, zi1 - zi0, '#f2f1ec', cx, 4.02, (zi0 + zi1) / 2));
    I.push(B(0.02, 4.0, zi1 - zi0, PEINT, xi0 + 0.01, 2.0, (zi0 + zi1) / 2), B(0.02, 4.0, zi1 - zi0, PEINT, xi1 - 0.01, 2.0, (zi0 + zi1) / 2), B(xi1 - xi0, 0.3, 0.02, '#a9a399', cx, 0.15, zi1 - 0.02));
    const lampes = [];
    for (let x = xi0 + 2.5; x < xi1 - 1; x += 4.2) for (let z = zi1 - 2.5; z > zi0 + 1; z -= 4.5) {
      V.forme(B(1.2, 0.03, 0.3, '#ffffff', x, 3.985, z), 'super', new THREE.Color('#f4f8ff'));
      if (lampes.length < 12 && Math.round((x - xi0 - 2.5) / 4.2) % 2 === 0 && Math.round((zi1 - 2.5 - z) / 4.5) % 2 === 0) lampes.push([x, 3.6, z]);
    }
    interieurs.push({ min: [xi0, -1, zi0], max: [xi1, 4.3, zi1 + 0.05], lampes, couleur: [0.97, 0.98, 1.0], fond: [0.5, 0.5, 0.49], force: 1.3, portee: 0.04 });
    // les caisses : le meuble, le tapis, l'écran, le numéro allumé sur son mât
    for (let k = 0; k < 4; k++) {
      const x = g0 + 1.6 + k * 2.6, z = zi1 - 2.6;
      if (Math.abs(x - xp) < 1.6) continue;
      I.push(B(0.8, 0.85, 2.6, '#f2f1ec', x, 0.43, z), B(0.5, 0.04, 2.4, '#2b2b30', x - 0.05, 0.87, z), B(0.7, 0.04, 0.06, GRIS, x, 0.9, z + 1.25));
      I.push(B(0.32, 0.22, 0.04, '#2b2b30', x + 0.25, 1.1, z + 0.6), B(0.28, 0.17, 0.012, '#9fd3ff', x + 0.25, 1.1, z + 0.62), B(0.04, 1.4, 0.04, ANTH, x - 0.3, 1.55, z + 1.1), B(0.3, 0.3, 0.06, '#1f4a33', x - 0.3, 2.35, z + 1.1));
      X.atlasNumero(k + 1, x - 0.3, 2.35, z + 1.14);
    }
    // les gondoles, perpendiculaires à la façade : leurs étagères chargées de produits (des bandes de couleur)
    const rp = hasard(512), PROD = ['#c0392b', '#e67e22', '#f1c40f', '#27ae60', '#2e86de', '#8e44ad', '#ecf0f1', '#d35400', '#7ab33a', '#b9772e', '#3a1820', '#6e1f2e'];
    for (let x = xi0 + 2.2; x < xi1 - 1.5; x += 2.75) {
      const zg0 = zi0 + 4.0, zg1 = zi1 - 5.2, zm = (zg0 + zg1) / 2, lg = zg1 - zg0;
      I.push(B(0.9, 1.75, lg, '#e8e6df', x, 0.875, zm), B(1.0, 0.12, lg + 0.1, '#c9ccd1', x, 0.06, zm), B(0.12, 0.35, 0.9, '#1f4a33', x, 2.1, zg1 - 0.2));
      for (const s of [-1, 1]) for (let r = 0; r < 4; r++) {
        const y = 0.28 + r * 0.4;
        I.push(B(0.06, 0.03, lg, '#b9bec4', x + s * 0.5, y - 0.02, zm));
        for (let z = zg0 + 0.05; z < zg1 - 0.1;) { const l = 0.4 + rp() * 0.9, h = 0.16 + rp() * 0.14; I.push(B(0.05, h, Math.min(l, zg1 - z) - 0.04, PROD[Math.floor(rp() * PROD.length)], x + s * 0.47, y + h / 2, z + l / 2)); z += l; }
      }
    }
    // le mur du fond, peint (allumé aux heures d'ouverture), au-dessus des rayons
    V.plan('fond', 'super', xi1 - xi0 - 0.1, 4.0, cx, 2.0, zi0 + 0.06, 0);
  }
  // le toit : deux groupes de climatisation, une trappe, les ventilations
  L.push(B(2.6, 1.3, 1.6, GRIS, x0 + 8, H - 0.3 + 0.65, z0 + 6), B(2.6, 1.3, 1.6, GRIS, x1 - 9, H - 0.3 + 0.65, z0 + 9), C(0.45, 0.45, 0.1, 12, '#5f6670', x0 + 8, H + 0.36, z0 + 6), C(0.45, 0.45, 0.1, 12, '#5f6670', x1 - 9, H + 0.36, z0 + 9));
  L.push(B(1.0, 0.4, 1.0, GRIS, cx + 3, H - 0.1, cz), C(0.15, 0.15, 0.8, 8, GRIS, cx - 6, H, cz - 4), C(0.15, 0.15, 0.8, 8, GRIS, cx + 9, H, cz + 3));
  bat(x0, z0, x1, z1);
  boite(x0, z0, x1, z1);
  // derrière : le quai de livraison (sa plateforme, ses butoirs, le sas de caoutchouc, la porte sectionnelle), l'escalier,
  // les bacs, le compacteur à cartons ; le camion de l'enseigne, reculé au quai
  {
    const xq = -50.5, zq = z0;
    L.push(B(4.2, 1.1, 2.2, BETON, xq, 0.55, zq - 1.1), B(4.2, 0.08, 0.1, '#e0b13a', xq, 1.12, zq - 2.17));
    for (const s of [-1, 1]) L.push(B(0.35, 0.45, 0.25, '#1d1f23', xq + s * 1.3, 0.85, zq - 2.3));
    L.push(B(3.6, 3.4, 0.5, '#1d1f23', xq, 2.8, zq - 0.2), B(3.0, 2.9, 0.06, '#c9ccd1', xq, 2.6, zq - 0.46));
    for (let y = 1.4; y < 4.0; y += 0.48) L.push(B(3.0, 0.03, 0.08, '#a3a8ad', xq, y, zq - 0.48));
    for (let k = 0; k < 5; k++) L.push(B(0.9, 0.2, 0.28, BETON, xq + 2.6, 0.1 + k * 0.2, zq - 0.3 - k * 0.28));
    boite(xq - 2.1, zq - 2.2, xq + 3.1, zq);
    L.push(B(2.2, 2.0, 1.6, '#2f6f8f', -58, 1.0, zq - 1.0), B(2.3, 0.15, 1.7, '#255a75', -58, 2.05, zq - 1.0)); boite(-59.2, zq - 1.9, -56.8, zq);
    for (const [x, c] of [[-44.2, '#3a7a3a'], [-42.6, '#3a7a3a'], [-41.0, '#e0b13a']]) { L.push(B(1.35, 1.15, 1.0, c, x, 0.62, zq - 0.65), B(1.38, 0.08, 1.05, assombrir(c, 0.8), x, 1.24, zq - 0.65)); for (const s of [-1, 1]) L.push(C(0.1, 0.1, 0.06, 8, '#1d1f23', x + s * 0.5, 0.1, zq - 0.65, 'x')); }
    boite(-45, zq - 1.2, -40.2, zq);
    // le camion de livraison de l'enseigne (un porteur, sa caisse frigorifique blanche, le nom sur les flancs), le cul au quai.
    // Il se prend (Teddy, 01/12/2026 : « tu vas rendre TOUTES les voitures possible à conduire. partout. ») : noté comme ceux
    // de monde.js (K.camions : sa place, ses morceaux dans le décor, son nom dans l'atlas, sa boîte, sa tache ; sa caisse)
    const K = camion('#f2f3f1'), [zp0, zp1] = K.long, cxT = xq, czT = zq - 2.35 - (K.long[1] - zp0) / 2 - 0.2 - 0;
    const caisse = () => [B(2.4, 2.4, zp1 - zp0, '#f4f4f2', 0, K.plateau + 1.2, (zp0 + zp1) / 2), B(2.3, 0.4, 0.2, '#c9ccd1', 0, K.plateau + 2.5, zp1 - 0.1)];
    const geos = [...K.geos, ...caisse()];
    const posT = { x: cxT, z: czT + 0.0 }, capT = Math.PI; // (le nez vers le nord, l'arrière contre le quai)
    for (const g of geos) { g.rotateY(capT); g.translate(posT.x, 0, posT.z - (zp0) * -1 * 0 + 0); }
    // (le camion tourné d'un demi-tour : son arrière, à zp0 dans son repère, est à z = posT.z - zp0 ; on le recule au quai)
    const recul = (zq - 2.3) - (posT.z - zp0);
    const CG = { x: posT.x, z: posT.z + recul, h: capT, y: 0, couleur: '#f2f3f1', genre: 'camion', demi: [1.25, 3.6], P: { morceaux: [], atlas: { morceaux: [] }, boite: null, contact: null }, charge: caisse, noms: [], pris: false };
    if (X.K.camions) X.K.camions.push(CG);
    for (const g of geos) { deplacer(g, 0, 0, recul); g.userData = { ...g.userData, plage: CG.P }; L.push(g); } // (un userData à elle : une roue clonée partage celui de sa géométrie gardée)
    const zc = posT.z + recul - (zp0 + zp1) / 2;
    for (const s of [1, -1]) { const k = X.K.atlas.poser(256, 64, CAMION_SUPER, 3.6, 0.9, posT.x + s * 1.215, K.plateau + 1.4, zc, s * Math.PI / 2), g = k.copies.length ? k.copies[k.copies.length - 1].g : k.g; g.userData.plage = CG.P.atlas; CG.noms.push(g); }
    const lgT = K.long[1] + 2.8;
    X.boitesO.push([posT.x, zc - 0.2, 2.6, lgT + 0.4, 0, CG.P]); // (sa boîte : boitesO, notée)
    { const C0 = X.K.contact, a0 = C0.a.length; C0.tache(posT.x, zc, 1.5, 4.2, 0.4); CG.P.contact = [a0, C0.a.length]; }
  }
  return { xp };
}

/* ---------------------------------------------------------------- le car : autocar.js (le modèle, ses textes, la ligne 12 qui
   vit) */

/* ---------------------------------------------------------------- le reste du décor, puis tout est rangé */
function finirQuartier(X) {
  const { K, L, D, SURF, INT, boites, boitesO, V, rq, entre, rect, bat, boite, boiteC, pave, PARK } = X;
  const { bati, proches, contact, atlas, plan, col, plusTard, vitres, dallesDe, scene } = K;
  X.boiteC = boiteC;
  // le numéro allumé d'une caisse (une case par chiffre)
  X.atlasNumero = (n, x, y, z) => atlas.poser(32, 32, NUMEROS[n] || (NUMEROS[n] = (c, W, H) => { c.fillStyle = '#1f4a33'; c.fillRect(0, 0, W, H); c.fillStyle = '#f6edd5'; c.font = 'bold 22px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), W / 2, H / 2 + 2); }), 0.26, 0.26, x, y, z, 0);

  /* -- les arbres (pas tirés au sort : leur place est dite ; la taille varie d'après leur rang) */
  const ESS = { tilleul: ['#c9a43a', '#b8922f', '#6a5441'], erable: ['#c8602c', '#d98a36', '#5e4a3c'], charme: ['#a8923c', '#b9a24a', '#6f6a5e'], bouleau: ['#dcb84a', '#e8cc62', '#e6e2d8'], chene: ['#7f7a3a', '#8e8a42', '#594634'] };
  let ia = 0;
  const arbre = (x, z, genre, h0, y = 0) => {
    const [c1, c2, ct] = ESS[genre], h = h0 * (0.9 + 0.2 * ((ia * 37) % 11) / 10), a = ia++ * 2.39, ca = Math.cos(a), sa = Math.sin(a), parts = [];
    const boule = (r, c, dx, yy, dz, sx, sy, sz, k = 0.8, d = 0) => parts.push(feuille(S(r, c, x + dx * ca - dz * sa, y + yy, z + dx * sa + dz * ca, sx, sy, sz, d), c, k));
    if (genre === 'bouleau') {
      parts.push(teinter(C(0.08, 0.13, h * 0.8, 6, ct, x, y + h * 0.4, z), ct, T.bois));
      boule(h * 0.2, c1, 0, h * 0.62, 0, 0.85, 1.6, 0.85, 0.8, 1); boule(h * 0.14, c2, 0.45, h * 0.78, 0.2, 0.9, 1.3, 0.9);
    } else if (genre === 'charme') {
      parts.push(teinter(C(0.1, 0.17, h * 0.34, 7, ct, x, y + h * 0.17, z), ct, T.bois));
      boule(h * 0.2, c1, 0, h * 0.58, 0, 0.8, 2.0, 0.8, 0.6, 1); boule(h * 0.13, c2, 0.3, h * 0.76, 0.2, 0.9, 1.6, 0.9, 0.6);
    } else {
      const large = genre === 'chene' ? 1.3 : genre === 'erable' ? 1.1 : 1;
      parts.push(teinter(C(0.15 * large, 0.26 * large, h * 0.52, 7, ct, x, y + h * 0.26, z), ct, T.bois));
      parts.push(teinter(tige([x, y + h * 0.4, z], [x + h * 0.2 * large * ca, y + h * 0.62, z + h * 0.2 * large * sa], 0.075, ct), ct, T.bois));
      boule(h * 0.3, c1, 0, h * 0.66, 0, large, 1.0, large, 0.8, 1);
      boule(h * 0.19, c2, h * 0.17 * large, h * 0.56, h * 0.08, 1, 0.9, 1); boule(h * 0.18, c1, -h * 0.15 * large, h * 0.6, -h * 0.1, 1, 1, 1); boule(h * 0.15, c2, h * 0.02, h * 0.86, -h * 0.04, 1, 1, 1);
    }
    for (const g of parts) sansVent(g);
    L.push(fusion(parts));
    const rc = h * 0.3;
    boiteC(x, z, 0.6, 0.6); plan.push({ t: 'a', x, z, r: rc }); contact.tache(x, z, rc * 0.85, rc * 0.85, 0.3);
  };
  /* -- le mobilier : lampadaires (leur flaque la nuit : monde.js, flaquesNuit), lanternes du square, bancs, corbeilles, haies */
  // (lampadaires et lanternes : renversables en véhicule, mobilier.js)
  const lampadaire = (x, z, dx, dz, h = 6.2, double = false) => {
    const it = renversable('lampadaire', x, z);
    L.push(...it.geos(C(0.065, 0.1, h, 8, ANTH, x, h / 2, z), C(0.15, 0.17, 0.5, 8, ANTH, x, 0.25, z)));
    for (const s of double ? [1, -1] : [1]) {
      const ex = x + dx * s * 1.1, ez = z + dz * s * 1.1;
      L.push(...it.geos(B(Math.abs(dx) * 1.1 + 0.07, 0.07, Math.abs(dz) * 1.1 + 0.07, ANTH, (x + ex) / 2, h - 0.05, (z + ez) / 2)));
      L.push(...it.geos(B(dx ? 0.62 : 0.3, 0.13, dz ? 0.62 : 0.3, ANTH, ex, h - 0.08, ez), B(dx ? 0.5 : 0.22, 0.04, dz ? 0.5 : 0.22, LAMPE, ex, h - 0.16, ez)));
    }
    it.differee(boiteC(x, z, 0.3, 0.3));
  };
  const lanterne = (x, z) => { const it = renversable('lanterne', x, z); L.push(...it.geos(C(0.05, 0.07, 3.4, 8, ANTH, x, 1.7, z), C(0.15, 0.11, 0.35, 8, ANTH, x, 3.55, z), C(0.11, 0.09, 0.22, 8, LAMPE, x, 3.36, z), C(0.03, 0.2, 0.14, 8, ANTH, x, 3.8, z))); it.differee(boiteC(x, z, 0.25, 0.25)); };
  const banc = (x, z, rot, y = 0) => {
    const co = Math.cos(rot), si = Math.sin(rot), P = (w, h, d, c, lx, ly, lz) => L.push(B(w, h, d, c, x + lx * co + lz * si, y + ly, z + lz * co - lx * si, rot));
    for (const k of [-0.15, 0, 0.15]) P(1.8, 0.04, 0.12, BOIS_Q, 0, 0.45, k);
    for (const k of [0.2, 0.34]) P(1.8, 0.1, 0.03, BOIS_Q, 0, 0.55 + (k - 0.2) * 1.3, -0.24 - (k - 0.2) * 0.2);
    for (const s of [-0.75, 0.75]) { P(0.06, 0.45, 0.45, ANTH, s, 0.225, 0); P(0.06, 0.45, 0.05, ANTH, s, 0.62, -0.25); }
    const q = Math.abs(si) > 0.5; boite(x - (q ? 0.35 : 0.95), z - (q ? 0.95 : 0.35), x + (q ? 0.35 : 0.95), z + (q ? 0.95 : 0.35));
  };
  const corbeille = (x, z, y = 0) => { L.push(C(0.24, 0.22, 0.75, 10, '#2f5d3a', x, y + 0.45, z), C(0.02, 0.02, 0.1, 4, ANTH, x, y + 0.04, z), C(0.25, 0.25, 0.05, 10, '#24482f', x, y + 0.85, z)); boiteC(x, z, 0.5, 0.5); };
  const haie = (x0, z0, x1, z1, h = 0.9) => { L.push(feuille(B(x1 - x0, h, z1 - z0, HAIE, (x0 + x1) / 2, h / 2, (z0 + z1) / 2), (Math.round(x0 * 7 + z0) % 2) ? HAIE : HAIE2, 0.15)); boite(x0, z0, x1, z1); };

  /* -- les immeubles, le supermarché */
  const IM = Q.imm.map(b => immeuble(b, X));
  const SUP = supermarche(X);

  /* -- la gare routière : l'îlot (ses arbres, le totem), les deux abris, les poteaux d'arrêt, les horaires, le distributeur,
     les bancs, les corbeilles, l'arceau à vélos (monde.js, garerVelos : velosQuartier), le car de la ligne 18 garé au quai A */
  {
    const zi = (G.ilot[0] + G.ilot[1]) / 2, yq = 0.2, zq = (G.quai[0] + G.quai[1]) / 2;
    arbre(-116, zi, 'tilleul', 8); arbre(-106, zi, 'erable', 7.5); arbre(-96, zi, 'tilleul', 8);
    for (const x of [-111, -101]) L.push(feuille(S(0.9, HAIE2, x, 0.45, zi, 1.4, 0.55, 0.9), HAIE2, 0.2));
    // le totem, au bout est de l'îlot, tourné vers la rue
    {
      const x = G.x1 - 7.6, z = zi;
      L.push(B(0.9, 3.0, 0.36, ANTH, x, 1.5, z), B(1.0, 0.12, 0.46, ANTH, x, 3.06, z));
      for (const s of [1, -1]) V.plan('totem', 'gare', 0.72, 2.8, x, 1.55, z + s * 0.185, s > 0 ? 0 : Math.PI);
      boiteC(x, z, 1.0, 0.5);
    }
    // les abris voyageurs : leur ossature, le toit, le fond et la joue vitrés, le banc, le plan des lignes rétroéclairé
    const abri = x => {
      const z0 = G.quai[1] + 0.35, z1 = z0 + 1.55, l = 4.2;
      for (const dx of [-l / 2, l / 2]) for (const z of [z0, z1]) L.push(B(0.08, 2.5, 0.08, ANTH, x + dx, yq + 1.25, z));
      L.push(B(l + 0.3, 0.1, 1.85, ANTH, x, yq + 2.55, (z0 + z1) / 2 + 0.05), B(l + 0.32, 0.18, 0.06, ANTH, x, yq + 2.5, z1 + 0.18));
      vitres.push(B(l, 2.0, 0.015, VERRE, x, yq + 1.25, z0 + 0.02), B(0.015, 2.0, 1.4, VERRE, x - l / 2, yq + 1.25, (z0 + z1) / 2));
      const tp = new THREE.PlaneGeometry(l + 0.2, 1.75).rotateX(-Math.PI / 2).translate(x, yq + 2.62, (z0 + z1) / 2 + 0.05); vitres.push(teinter(tp, POLY));
      for (const k of [-1, 0, 1]) L.push(B(1.1, 0.05, 0.38, BOIS_Q, x + k * 1.15 - 0.4, yq + 0.46, z0 + 0.3));
      L.push(B(3.6, 0.05, 0.05, ANTH, x - 0.4, yq + 0.43, z0 + 0.12), B(0.05, 0.43, 0.05, ANTH, x - 2.0, yq + 0.21, z0 + 0.3), B(0.05, 0.43, 0.05, ANTH, x + 1.2, yq + 0.21, z0 + 0.3));
      L.push(B(0.06, 1.55, 1.12, ANTH, x + l / 2 - 0.04, yq + 1.3, (z0 + z1) / 2));
      V.plan('plan', 'gare', 0.9, 1.15, x + l / 2 + 0.005, yq + 1.35, (z0 + z1) / 2, Math.PI / 2);
      L.push(B(0.28, 0.08, 0.28, LAMPE, x, yq + 2.46, (z0 + z1) / 2)); // (le plafonnier : la nuit, sa flaque)
      boite(x - l / 2 - 0.1, z0 - 0.05, x + l / 2 + 0.1, z0 + 0.4); boite(x + l / 2 - 0.15, z0, x + l / 2 + 0.1, z1);
      return { x, z: z0 + 0.3, y: yq };
    };
    const abris = [abri(G.A - 2.8), abri(G.B - 2.8)];
    // les poteaux d'arrêt : le mât, le drapeau (la lettre du quai, le réseau, les lignes)
    for (const [xq, lettre, lignes] of [[G.A, 'A', '18'], [G.B, 'B', '12']]) {
      const x = xq - 6.4, z = G.bord - 0.45, it = renversable('panneau', x, z); // (renversable : mobilier.js)
      L.push(...it.geos(C(0.04, 0.04, 2.9, 8, '#9aa0a6', x, yq + 1.45, z)));
      const dessin = (c, W, H) => { c.fillStyle = '#f7f5ef'; c.fillRect(0, 0, W, H); c.fillStyle = BLEU_CAR; c.fillRect(0, 0, W, 46); c.fillStyle = '#f7f5ef'; c.font = 'bold 36px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(lettre, W / 2, 25); c.fillStyle = BLEU_CAR; c.font = 'italic bold 11px Georgia, serif'; c.fillText('Cars Tuffeau', W / 2, 60); c.fillStyle = lignes === '12' ? BLEU_CAR : '#8a5a2b'; c.fillRect(W / 2 - 17, 72, 34, 24); c.fillStyle = '#ffffff'; c.font = 'bold 17px Arial, sans-serif'; c.fillText(lignes, W / 2, 85); c.fillStyle = '#1d1f23'; c.font = '9px Arial, sans-serif'; c.fillText(lignes === '12' ? 'Bourg - ZA' : 'Grands Champs', W / 2, 110); };
      for (const s of [1, -1]) { atlas.poser(64, 128, dessin, 0.4, 0.8, x + s * 0.025, yq + 2.35, z, s * Math.PI / 2); it.face(atlas.dernier); }
      it.differee(boiteC(x, z, 0.2, 0.2));
    }
    // les horaires, à l'ouest du quai, sur deux pieds ; le distributeur de titres ; bancs, corbeilles ; lampadaires
    {
      const x = G.x0 + 9.2, z = G.quai[1] + 0.45;
      L.push(B(1.9, 1.5, 0.12, ANTH, x, yq + 1.55, z), B(0.08, 2.4, 0.08, ANTH, x - 0.9, yq + 1.2, z), B(0.08, 2.4, 0.08, ANTH, x + 0.9, yq + 1.2, z));
      V.plan('horaires', 'gare', 1.78, 1.34, x, yq + 1.56, z + 0.065, 0);
      boiteC(x, z, 2.0, 0.3);
      const xd = (G.A + G.B) / 2 + 1.5;
      L.push(B(0.7, 1.65, 0.5, '#e6e4de', xd, yq + 0.83, G.quai[1] + 0.4), B(0.72, 0.3, 0.52, BLEU_CAR, xd, yq + 1.5, G.quai[1] + 0.4), B(0.4, 0.3, 0.02, '#9fd3ff', xd, yq + 1.2, G.quai[1] + 0.66));
      boiteC(xd, G.quai[1] + 0.4, 0.8, 0.6);
      banc(G.B + 3.6, G.quai[1] + 0.75, 0, yq); corbeille(G.A + 4, G.quai[1] + 0.5, yq); corbeille(G.x1 - 8.2, G.quai[1] + 0.5, yq);
      for (const x2 of [G.x0 + 12, (G.A + G.B) / 2 - 1, G.x1 - 7.6]) lampadaire(x2, G.quai[1] + 0.25, 0, 1, 6.2);
      // (de part et d'autre des voies d'entrée et de sortie, au bout du trottoir de l'îlot : pas dans les voies, assez loin
      // de leur bord pour qu'un car y tourne et qu'un véhicule y fasse demi-tour)
      for (const x2 of [G.sortie + 6.2, G.entree - 6.2]) lampadaire(x2, Q.rz - Q.demi - 1.6, 0, 1, 6.2);
    }
    // le car de la ligne 18, garé au quai A (le nez à l'ouest, sa porte vers le quai) : décor figé, sa girouette allumée.
    // En mode WTF, on le vole (main.js : prendreCar) : chacun de ses morceaux est noté (P18 : ses triangles dans le décor
    // fusionné, ses textes dans l'atlas et les vitrines, sa boîte de collision, sa tache de contact) ; Quartier.retirerCar18
    // les cache sans rien redessiner d'autre.
    {
      const A = autocar(), x = G.A, z = G.bord + 1.42, rot = -Math.PI / 2, P18 = { morceaux: [], atlas: { morceaux: [] }, vitrines: { morceaux: [] }, boite: null, contact: null };
      const pv = placeVantaux(0, [0, 0, 0, 0]);
      const geos = [...A.geos, ...A.vitres, ...[1, -1].flatMap(s => [CAR.zAv, CAR.zAr].map(zr => deplacer(A.roue(s).clone(), s * 1.12, CAR.r, zr))), deplacer(A.portes[0].clone(), pv[0], 0, pv[1]), deplacer(A.portes[1].clone(), pv[2], 0, pv[3])];
      for (const g of geos) { g.rotateY(rot); g.translate(x, 0, z); g.userData.plage = P18; L.push(g); }
      const W = (lx, lz) => [x + lx * Math.cos(rot) + lz * Math.sin(rot), z + lz * Math.cos(rot) - lx * Math.sin(rot)];
      const noter = k => { (k.copies.length ? k.copies[k.copies.length - 1].g : k.g).userData.plage = P18.atlas; };
      for (const t of A.textes) {
        const [wx, wz] = W(t.x, t.z), r = t.rot + rot;
        if (t.k === 'nom') noter(atlas.poser(384, 48, DESSINS_CAR.nom, t.w, t.h, wx, t.y, wz, r));
        else if (t.k === 'girouette') V.plan('girA', 'gare', t.w, t.h, wx, t.y, wz, r, P18.vitrines);
        else if (t.k === 'plaque') noter(atlas.poser(128, 32, PLAQUE18, t.w, t.h, wx, t.y, wz, r));
        else noter(atlas.poser(64, 32, NUMERO18, t.w, t.h, wx, t.y, wz, r));
      }
      boitesO.push([x, z, CAR.W + 0.1, CAR.L + 0.2, rot, P18]);
      { const a0 = contact.a.length; contact.tache(x, z, 6.1, 1.5, 0.45); P18.contact = [a0, contact.a.length]; }
      X.carA = { x, z, rot, h: rot, P: P18 };
    }
    // un chemin de pavés, du quai à la porte de l'immeuble de derrière
    const b0 = Q.imm[0];
    pave(b0.porte - 0.9, b0.z1, b0.porte + 0.9, G.quai[1], PAVG, 0.06, 0.08);
    X.abris = abris;
  }

  /* -- le supermarché, dehors : les arbres de ses massifs, les abris à chariots et leurs chariots emboîtés, quelques
     chariots laissés, les conteneurs de tri, la place réservée et son panneau, les lampadaires, le panneau de l'entrée */
  {
    for (const [x, z] of PARK.arbres) arbre(x, z, rq() < 0.5 ? 'tilleul' : 'charme', 7.5);
    // un chariot (le panier grillagé : T.translucide ; le cadre, la poignée rouge, les roues) ; tourné de rot, en (x, z)
    const chariot = (x, z, rot, dest = L) => {
      const co = Math.cos(rot), si = Math.sin(rot), Wp = (lx, lz) => [x + lx * co + lz * si, z + lz * co - lx * si];
      const P = (w, h, d, c, lx, y, lz) => { const [wx, wz] = Wp(lx, lz); dest.push(B(w, h, d, c, wx, y, wz, rot)); };
      P(0.52, 0.03, 0.85, '#9aa0a6', 0, 0.55, 0); P(0.56, 0.04, 0.04, '#9aa0a6', 0, 0.98, -0.45); P(0.5, 0.06, 0.07, '#c0392b', 0, 1.02, -0.5);
      for (const s of [-1, 1]) P(0.03, 0.5, 0.03, '#9aa0a6', s * 0.24, 0.3, 0.35), P(0.03, 0.55, 0.03, '#9aa0a6', s * 0.27, 0.75, -0.44);
      for (const [lx, lz] of [[-0.2, -0.32], [0.2, -0.32], [-0.18, 0.36], [0.18, 0.36]]) P(0.04, 0.1, 0.1, '#1d1f23', lx, 0.05, lz);
      const [cx, cz] = Wp(0, 0);
      const g = B(0.54, 0.42, 0.88, TRANSL, cx, 0.78, cz, rot); vitres.push(g);
    };
    X.chariot = chariot;
    for (const [x, z] of PARK.abris) {
      // l'abri : quatre poteaux, le toit translucide, la tôle de fond ; deux rangs de chariots emboîtés
      for (const dx of [-1.3, 1.3]) for (const dz of [-2.2, 2.2]) L.push(B(0.07, 2.3, 0.07, ANTH, x + dx, 1.15, z + dz));
      L.push(B(2.8, 0.06, 4.6, ANTH, x, 2.32, z)); vitres.push(teinter(new THREE.PlaneGeometry(2.7, 4.5).rotateX(-Math.PI / 2).translate(x, 2.36, z), POLY));
      L.push(B(2.6, 0.06, 0.06, '#c0392b', x, 1.0, z - 2.2), B(2.6, 0.06, 0.06, '#c0392b', x, 1.0, z + 2.2));
      atlas.poser(128, 64, ABRI_CHARIOTS, 1.0, 0.5, x, 2.0, z + 2.25, 0);
      for (const dx of [-0.6, 0.6]) {
        // (une file de chariots emboîtés : un long panier, une poignée tous les 30 cm)
        L.push(B(0.52, 0.03, 3.9, '#9aa0a6', x + dx, 0.55, z)); vitres.push(B(0.54, 0.42, 3.9, TRANSL, x + dx, 0.78, z));
        for (let k = 0; k < 11; k++) { const zz = z - 1.9 + k * 0.36; D.push(B(0.5, 0.06, 0.07, '#c0392b', x + dx, 1.02, zz)); D.push(B(0.04, 0.1, 0.1, '#1d1f23', x + dx - 0.2, 0.05, zz), B(0.04, 0.1, 0.1, '#1d1f23', x + dx + 0.2, 0.05, zz)); }
      }
      boite(x - 1.4, z - 2.3, x + 1.4, z + 2.3);
    }
    chariot(-68.2, SP.park.z1 + 7.4, 0.5); chariot(-50.8, Q.rz - Q.demi - 6.2, -2.2);
    // les conteneurs de tri : le verre (vert), les emballages (jaune), le papier (bleu) ; leurs pictogrammes
    {
      const T0 = PARK.tri;
      [['#3a7a3a', 'verre'], ['#e0b13a', 'emb'], ['#2e6db3', 'papier']].forEach(([c, k], i) => {
        const x = T0.x - 1.55 + i * 1.55, z = T0.z;
        L.push(B(1.3, 1.5, 1.3, c, x, 0.78, z), C(0.68, 0.68, 0.2, 12, assombrir(c, 0.85), x, 1.62, z), B(0.5, 0.14, 0.04, '#1d1f23', x, 1.25, z + 0.66));
        atlas.poser(64, 64, TRI[k], 0.44, 0.44, x, 0.9, z + 0.655, 0);
      });
      boite(T0.x - 2.3, T0.z - 0.75, T0.x + 2.3, T0.z + 0.75);
      contact.tache(T0.x, T0.z, 2.4, 0.9, 0.35);
    }
    // la place réservée : le panneau (et le même pictogramme peint au sol, couché)
    {
      const p = PARK.pmr, k = atlas.poser(128, 128, PMR, 0.45, 0.45, p.x - 1.45, 1.9, p.z - 2.5, 0), it = renversable('panneau', p.x - 1.45, p.z - 2.52); it.face(atlas.dernier);
      L.push(...it.geos(C(0.03, 0.03, 2.1, 6, '#9aa0a6', p.x - 1.45, 1.05, p.z - 2.52))); it.differee(boiteC(p.x - 1.45, p.z - 2.52, 0.15, 0.15));
      atlas.copie(k, new THREE.PlaneGeometry(1.4, 1.4).rotateX(-Math.PI / 2).rotateY(Math.PI).translate(p.x, 0.068, p.z + 0.6));
    }
    for (const x of [-73.5, -54.5]) lampadaire(x, SP.park.z1 - 0.3, 0, 1, 7, false);
    lampadaire(SP.park.x0 + 2.5, Q.rz - Q.demi - 1.4, 0, 1, 6.2); lampadaire(-46, Q.rz - Q.demi - 1.4, 0, 1, 6.2);
    // le panneau de l'entrée du parking (le P bleu, le nom du magasin)
    {
      const x = SP.entree - 6.2, z = Q.rz - Q.demi - 0.9, it = renversable('panneau', x, z); // (à trois mètres de la voie d'entrée ; renversable)
      L.push(...it.geos(C(0.04, 0.04, 2.6, 6, '#9aa0a6', x, 1.3, z)));
      for (const s of [1, -1]) { atlas.poser(160, 128, ENTREE_P, 0.75, 0.6, x, 2.25, z + s * 0.025, s > 0 ? 0 : Math.PI); it.face(atlas.dernier); }
      it.differee(boiteC(x, z, 0.15, 0.15));
    }
    corbeille(-66.4, SP.z1 + 0.8, 0.045); corbeille(-51, SP.z1 + 0.8, 0.045);
    banc(-56, SP.z1 + 0.9, 0, 0.045);
    // une haie entre la voie de service et la résidence, des cyprès
    haie(SP.service + 3.3, SP.z0 + 2, SP.service + 4.1, SP.park.z1 - 1);
  }

  /* -- la résidence : les jardinets devant (haies, allées), le square (ses allées, ses arbres, le tilleul au milieu et son
     banc rond, les bancs, les lanternes), l'aire de jeux (sa clôture, le toboggan, les balançoires, les jeux à ressort) */
  {
    const R0 = Q.res, zt = R0.trott[1];
    // les allées jusqu'aux portes ; devant le tabac, le trottoir va jusqu'à la vitrine
    const b1 = Q.imm[1], b2 = Q.imm[2];
    pave(b1.porte - 0.9, b1.z1, b1.porte + 0.9, zt, PAVG, 0.06, 0.08); pave(b2.porte - 0.9, b2.z1, b2.porte + 0.9, zt, PAVG, 0.06, 0.08);
    pave(b1.tabac[0], b1.z1, b1.tabac[1] + 1.5, zt, PAVG, 0.045, 0.09);
    // les haies des jardinets (des trouées pour les allées et le passage vers le square)
    const trous = [[b1.tabac[0] - 1, b1.tabac[1] + 1.5], [b1.porte - 1.1, b1.porte + 1.1], [-4.2, 2.2], [b2.porte - 1.1, b2.porte + 1.1], [R0.jeux.x0 - 0.5, R0.x1 + 1]];
    let xa = R0.x0 + 0.5;
    for (const [a, b] of [...trous].sort((p, q) => p[0] - q[0])) { if (a - xa > 0.8) haie(xa, zt - 0.55, a, zt - 0.05, 0.75); xa = Math.max(xa, b); }
    // le passage vers le square, entre les deux immeubles ; l'allée nord-sud ; l'allée du square ; la placette ronde
    const xm = -1, SQ = R0.square;
    pave(xm - 1.3, SQ.z0 + 1, xm + 1.3, zt, STAB, 0.05, 0.08); rect(xm - 1.3, SQ.z0, xm + 1.3, zt, '#c9b993');
    pave(SQ.x0 + 1, -158.6, SQ.x1 - 2, -156.4, STAB, 0.05, 0.08); rect(SQ.x0, -158.6, SQ.x1, -156.4, '#c9b993');
    for (const b of [Q.imm[3], Q.imm[4]]) pave(b.porte - 0.9, -156.4 - 0.01 - (-158.6 - b.z1) * 0, b.porte + 0.9, -158.6, STAB, 0.05, 0.08), pave(b.porte - 0.9, b.z1, b.porte + 0.9, -158.55, STAB, 0.05, 0.08);
    // le tilleul du milieu et son banc rond
    const xc = xm, zc = -157.5;
    arbre(xc - 6, zc - 4.2, 'tilleul', 10);
    for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; L.push(B(1.05, 0.05, 0.4, BOIS_Q, xc - 6 + Math.cos(a) * 1.6, 0.46, zc - 4.2 + Math.sin(a) * 1.6, -a + Math.PI / 2)); }
    L.push(C(1.85, 1.85, 0.42, 16, '#9aa0a6', xc - 6, 0.21, zc - 4.2, 'y', 0, 1), C(1.35, 1.35, 0.44, 16, '#6f5238', xc - 6, 0.22, zc - 4.2, 'y', 0, 1));
    boiteC(xc - 6, zc - 4.2, 3.6, 3.6);
    // les arbres du square, ses bancs le long de l'allée, ses lanternes, une corbeille
    [[-24, -152.5, 'erable'], [-14, -163.2, 'charme'], [9, -152.6, 'tilleul'], [18, -163.4, 'erable'], [31, -152.8, 'bouleau'], [37, -163, 'charme'], [-27, -162.5, 'bouleau']].forEach(([x, z, g]) => arbre(x, z, g, g === 'bouleau' ? 9 : 8));
    for (const [x, rot] of [[-19, Math.PI], [4.5, Math.PI], [25, Math.PI], [-9, 0], [14, 0]]) banc(x, rot ? -155.6 : -159.4, rot);
    for (const x of [-22, -6, 12, 30]) lanterne(x, -155.9);
    corbeille(7, -155.7); corbeille(-12, -159.3);
    // l'aire de jeux
    aireDeJeux(X, R0.jeux);
    // les lampadaires du trottoir, des arbres le long de la rue, côté vignes
    for (const x of [-24.5, -2.5, 19.5, 39]) lampadaire(x, zt + 0.35, 0, 1, 6.2);
    for (const x of [-18, -4, 10, 24, 38]) arbre(x, Q.rz + Q.demi + 3.2, 'tilleul', 7);
    // la placette : un arbre au nord, dans son massif
    arbre(Q.placette.x, Q.placette.z - Q.placette.r - 2.5, 'chene', 9);
    // l'immeuble de derrière la gare : une haie, deux arbres
    const b0 = Q.imm[0];
    arbre(b0.x0 - 3.5, b0.z1 - 2, 'charme', 8); arbre(b0.x1 + 3.2, b0.z0 + 2.5, 'bouleau', 9);
    // les bandes de stationnement de la rue, les lampadaires restants
    lampadaire(G.x1 + 3.2, Q.rz - Q.demi - 1.3, 0, 1, 6.2);
  }

  /* -- les voitures garées (figées dans le décor : pas d'appel de dessin de plus) : dans le parking du supermarché, le long
     de la rue devant la résidence. Chacune se prend (Teddy, 01/12/2026 : « tu vas rendre TOUTES les voitures possible à
     conduire. partout. ») : ses morceaux sont notés (P : ses triangles dans le décor fusionné, sa boîte de collision, sa
     tache de contact) ; main.js (prendreGaree, effacerDuDecor) la cache sans rien redessiner d'autre et met sa jumelle à
     sa place (sa couleur, son modèle : nom). Leurs vitres (JOURNAL, lot 44, « Reste » : opaques tant qu'elle est garée,
     transparentes une fois prise) : celles de sa jumelle, transparentes (MAT_VITRE, rien de plus à compiler), on voit
     l'habitacle ; toutes en un maillage à part (un appel de dessin, sans ombre), chacune note les siennes (P.vitres :
     effacerDuDecor les cache aussi) */
  const GAREES = [], VITRES_G = [];
  {
    const COUL = ['#c9cdd2', '#1f2a3a', '#8a3a32', '#f2efe6', '#5c6f8a', '#3a3c42', '#6c8f4e', '#d8cfa6', '#2f4a6b', '#a3aab2'];
    const garer = (x, z, rot, c) => {
      const m = voiture(c), gs = figer(m), v = m.userData.vitres.clone(), P = { morceaux: [], vitres: { morceaux: [] }, boite: null, contact: null };
      for (const g of gs) { if (!g.attributes.aMat) continue; g.rotateY(rot); g.translate(x, 0.03, z); g.userData = { ...g.userData, plage: P }; L.push(g); }
      v.rotateY(rot); v.translate(x, 0.03, z); v.userData = {}; VITRES_G.push([v, P]); // (un clone, qui partageait le userData de la géométrie gardée)
      boitesO.push([x, z, 1.85, 4.3, rot, P]);
      const q = Math.abs(Math.sin(rot)) > 0.5, a0 = contact.a.length; contact.tache(x, z, q ? 2.2 : 1.05, q ? 1.05 : 2.2, 0.4); P.contact = [a0, contact.a.length];
      GAREES.push({ x, z, h: rot, c, couleur: c, nom: m.userData.nom, y: 0.03, genre: 'voiture', P, pris: false });
    };
    const libres = PARK.filter(p => !p.pmr);
    for (const k of [1, 4, 9, 12, 17, 22, 25]) { const p = libres[k % libres.length]; if (p) garer(p.x, p.z + (p.h ? 0.3 : -0.3), p.h + (rq() < 0.3 ? Math.PI : 0), COUL[Math.floor(rq() * COUL.length)]); }
    for (const x of [-27.25, -10.75, 0.25, 16.75, 33.25]) garer(x, (Q.res.park[0] + Q.res.park[1]) / 2 - 0.0, Math.PI / 2 * (rq() < 0.5 ? 1 : -1), COUL[Math.floor(rq() * COUL.length)]);
    if (VITRES_G.length) {
      let n = 0;
      for (const [g, P] of VITRES_G) { const k = g.attributes.position.count; P.vitres.morceaux.push({ m: null, i0: n, n: k }); n += k; }
      const mv = new THREE.Mesh(fusion(VITRES_G.map(([g]) => g)), MAT_VITRE);
      mv.renderOrder = 3; mv.matrixAutoUpdate = false; mv.name = 'vitres des voitures garées des Varennes';
      for (const [, P] of VITRES_G) P.vitres.morceaux[0].m = mv;
      scene.add(mv);
    }
  }

  /* -- les panneaux : à l'embranchement (la direction du quartier dans les deux sens, le cédez-le-passage, le nom de la rue),
     l'entrée de la zone 30, la gare routière */
  {
    // (tous renversables, mobilier.js : poteau rend le panneau, ses faces s'y ajoutent ; deux : la plaque à deux faces)
    const poteau = (x, z, h = 2.7) => { const it = renversable('panneau', x, z); L.push(...it.geos(C(0.04, 0.04, h, 6, '#9aa0a6', x, h / 2, z))); it.differee(boiteC(x, z, 0.15, 0.15)); return it; };
    const deux = (W, H, dessin, w, h, x, y, z, rot, it) => { for (const s of [0, Math.PI]) { atlas.poser(W, H, dessin, w, h, x + Math.sin(rot + s) * 0.022, y, z + Math.cos(rot + s) * 0.022, rot + s); if (it) it.face(atlas.dernier); } };
    // la direction du quartier : en montant la route du château (sur sa droite, avant l'embranchement), en descendant
    {
      const R = ROUTE, i1 = IJ - 9, tx = R.x[i1 + 2] - R.x[i1 - 2], tz = R.z[i1 + 2] - R.z[i1 - 2], l = Math.hypot(tx, tz), nx = -tz / l, nz = tx / l;
      const x1 = R.x[i1] - nx * -4.6, z1 = R.z[i1] - nz * -4.6, y1 = terrain(x1, z1), it1 = renversable('grand', x1, z1);
      L.push(...it1.geos(C(0.04, 0.04, 2.2, 6, '#9aa0a6', x1 - 0.5, y1 + 1.1, z1), C(0.04, 0.04, 2.2, 6, '#9aa0a6', x1 + 0.5, y1 + 1.1, z1))); it1.differee(boiteC(x1, z1, 1.2, 0.15));
      atlas.poser(256, 96, DIRECTION(1), 1.5, 0.56, x1 - tx / l * 0.03, y1 + 1.75, z1 - tz / l * 0.03, Math.atan2(-tx, -tz)); it1.face(atlas.dernier);
      const i2 = IJ + 9, x2 = R.x[i2] + nx * -4.8, z2 = R.z[i2] + nz * -4.8, y2 = terrain(x2, z2), it2 = renversable('grand', x2, z2);
      L.push(...it2.geos(C(0.04, 0.04, 2.2, 6, '#9aa0a6', x2 - 0.5, y2 + 1.1, z2), C(0.04, 0.04, 2.2, 6, '#9aa0a6', x2 + 0.5, y2 + 1.1, z2))); it2.differee(boiteC(x2, z2, 1.2, 0.15));
      atlas.poser(256, 96, DIRECTION(-1), 1.5, 0.56, x2 + tx / l * 0.03, y2 + 1.75, z2 + tz / l * 0.03, Math.atan2(tx, tz)); it2.face(atlas.dernier);
    }
    // le cédez-le-passage de la rue (pour qui en sort), le nom de la rue sur le même poteau ; la zone 30 en entrant
    {
      const p = RACCORD[9], q = RACCORD[11], tx = q[0] - p[0], tz = q[1] - p[1], l = Math.hypot(tx, tz), nx = -tz / l, nz = tx / l;
      const x = p[0] - nx * (Q.demi + 1.0), z = p[1] - nz * (Q.demi + 1.0), y = terrain(x, z), rot = Math.atan2(tx, tz);
      const ic = renversable('panneau', x, z);
      L.push(...ic.geos(C(0.04, 0.04, 2.6, 6, '#9aa0a6', x, y + 1.3, z))); ic.differee(boiteC(x, z, 0.15, 0.15));
      atlas.poser(128, 112, CEDEZ, 0.75, 0.66, x + Math.sin(rot) * 0.03, y + 2.25, z + Math.cos(rot) * 0.03, rot); ic.face(atlas.dernier);
      deux(256, 64, PLAQUE_RUE, 0.8, 0.2, x, y + 1.6, z, rot + Math.PI / 2, ic);
      const x3 = Q.xa + 2, z3 = Q.rz + Q.demi + 0.9;
      const i3 = poteau(x3, z3, 2.4); atlas.poser(96, 128, ZONE30, 0.5, 0.66, x3 - 0.03, 2.0, z3, -Math.PI / 2); i3.face(atlas.dernier);
      const ip = renversable('panneau', -36, Q.rz - Q.demi - 0.6); // (sans boîte : on la frôlait sans s'y arrêter)
      deux(256, 64, PLAQUE_RUE, 0.8, 0.2, -36, 1.5, Q.rz - Q.demi - 0.6, 0, ip); L.push(...ip.geos(C(0.04, 0.04, 1.6, 6, '#9aa0a6', -36, 0.8, Q.rz - Q.demi - 0.6)));
    }
    // la gare routière : un panneau bleu avant son entrée (pour qui vient de l'embranchement)
    {
      const x = G.x1 + 3.2, z = Q.rz + Q.demi + 0.9;
      const ig = poteau(x, z, 2.4); atlas.poser(192, 96, VERS_GARE, 0.9, 0.45, x - 0.03, 2.05, z, -Math.PI / 2); ig.face(atlas.dernier);
    }
  }

  /* -- les maillages : les surfaces (un maillage, ses dalles : relief.js), le décor (fusionné par quartiers avec le reste),
     les petits détails (de près), les vitrines allumées ; la mini-carte ; les collisions, une fois les herbes semées */
  dallesDe(SURF);
  const surfaces = new THREE.Mesh(fusion(SURF), MAT);
  surfaces.receiveShadow = true; surfaces.renderOrder = 4; surfaces.name = 'surfaces des Varennes'; surfaces.matrixAutoUpdate = false;
  scene.add(surfaces);
  bati.push(...L); proches.push(...D);
  const vit = V.maillage(scene);
  // l'intérieur du supermarché : un maillage à part (pas d'ombre portée), assombri quand le magasin est fermé (la couleur de
  // ses sommets : vit.allumer), dessiné de près seulement (Quartier.maj)
  {
    const m = new THREE.Mesh(fusion(INT), MAT);
    m.receiveShadow = true; m.renderOrder = 1; m.name = 'intérieur du supermarché'; m.matrixAutoUpdate = false; m.geometry.computeBoundingSphere();
    scene.add(m); vit.interieur = m; vit.formes.super.push(m);
  }
  plusTard.push(() => {
    for (const q of boites) { const [a, b, c, d] = q; lier(q, col.boite(a, b, c, d)).haut = d - b > 4 || c - a > 4; }
    for (const [x, z, w, d, rot, P] of boitesO) { const b = col.boiteO(x, z, w, d, rot); b.haut = false; if (P) P.boite = b; }
  });
  return {
    reseau: RESEAU_Q,
    lieux: { ...LIEUX_Q, Q, vitrines: vit, garees: GAREES, abris: X.abris, carA: X.carA, immeubles: Q.imm.map((b, i) => ({ ...b, H: IM[i].H })), porteSuper: { x: SUP.xp, z: SP.z1 } },
  };
}
// (les dessins des panneaux : une fonction chacun, une seule case de l'atlas par dessin)
const NUMEROS = {}, NUM_RUE = {};
const NUMERO18 = DESSINS_CAR.numero('18'), PLAQUE18 = DESSINS_CAR.plaque(LIGNES[18].plaque); // (le car garé de la ligne 18 : une case chacun)
const CAMION_SUPER = (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#1f4a33'; c.font = 'italic bold 31px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Le Grand Panier', W / 2, H * 0.42); c.fillStyle = '#b9772e'; c.font = '14px Georgia, serif'; c.fillText('frais et de saison', W / 2, H * 0.82); };
const ABRI_CHARIOTS = (c, W, H) => { c.fillStyle = '#1f4a33'; c.fillRect(0, 0, W, H); c.fillStyle = '#f6edd5'; c.font = 'bold 20px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Chariots', W / 2, H / 2 + 1); };
const TRI = {
  verre: (c, W, H) => { c.fillStyle = '#f4f1ea'; c.beginPath(); c.arc(W / 2, H / 2, W / 2 - 2, 0, 7); c.fill(); c.fillStyle = '#3a7a3a'; c.fillRect(W / 2 - 7, 18, 14, 30); c.fillRect(W / 2 - 4, 10, 8, 10); },
  emb: (c, W, H) => { c.fillStyle = '#f4f1ea'; c.beginPath(); c.arc(W / 2, H / 2, W / 2 - 2, 0, 7); c.fill(); c.fillStyle = '#c99a1a'; c.fillRect(W / 2 - 12, 18, 24, 28); c.fillStyle = '#f4f1ea'; c.fillRect(W / 2 - 8, 22, 16, 4); },
  papier: (c, W, H) => { c.fillStyle = '#f4f1ea'; c.beginPath(); c.arc(W / 2, H / 2, W / 2 - 2, 0, 7); c.fill(); c.fillStyle = '#2e6db3'; for (let k = 0; k < 4; k++) c.fillRect(W / 2 - 13, 18 + k * 7, 26, 4); },
};
const PMR = (c, W, H) => {
  c.fillStyle = '#2e6db3'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffffff'; c.strokeStyle = '#ffffff'; c.lineWidth = 9;
  c.beginPath(); c.arc(64, 26, 10, 0, 7); c.fill();
  c.beginPath(); c.moveTo(60, 40); c.lineTo(56, 72); c.lineTo(84, 72); c.lineTo(96, 98); c.stroke();
  c.beginPath(); c.arc(58, 86, 24, 0.4, 5.3); c.stroke();
};
const ENTREE_P = (c, W, H) => {
  c.fillStyle = '#2e6db3'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffffff'; c.font = 'bold 78px Arial, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('P', 12, 52);
  c.font = 'italic bold 20px Georgia, serif'; c.fillText('Le Grand', 66, 34); c.fillText('Panier', 66, 60); c.font = '15px Arial, sans-serif'; c.fillText('clients', 12, 108);
};
const DIRECTION = sens => (c, W, H) => {
  c.fillStyle = '#ffffff'; c.beginPath();
  if (sens > 0) { c.moveTo(0, 0); c.lineTo(W - H / 2, 0); c.lineTo(W, H / 2); c.lineTo(W - H / 2, H); c.lineTo(0, H); }
  else { c.moveTo(W, 0); c.lineTo(H / 2, 0); c.lineTo(0, H / 2); c.lineTo(H / 2, H); c.lineTo(W, H); }
  c.closePath(); c.fill(); c.strokeStyle = '#1d1d1d'; c.lineWidth = 5; c.stroke();
  c.fillStyle = '#1d1d1d'; c.textAlign = 'center'; c.textBaseline = 'middle'; const cx = W / 2 - sens * 14;
  c.font = 'bold 22px Arial, sans-serif'; c.fillText('Les Varennes', cx, 24);
  c.font = '17px Arial, sans-serif'; c.fillText('Gare routière', cx, 52); c.fillText('Supermarché', cx, 76);
};
const CEDEZ = (c, W, H) => { c.clearRect(0, 0, W, H); c.beginPath(); c.moveTo(4, 4); c.lineTo(W - 4, 4); c.lineTo(W / 2, H - 4); c.closePath(); c.fillStyle = '#c8202a'; c.fill(); c.beginPath(); c.moveTo(24, 16); c.lineTo(W - 24, 16); c.lineTo(W / 2, H - 30); c.closePath(); c.fillStyle = '#ffffff'; c.fill(); };
const PLAQUE_RUE = (c, W, H) => { c.fillStyle = '#1f4e8c'; c.fillRect(0, 0, W, H); c.strokeStyle = '#f4f1ea'; c.lineWidth = 4; c.strokeRect(5, 5, W - 10, H - 10); c.fillStyle = '#f4f1ea'; c.font = 'bold 28px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Rue des Varennes', W / 2, H / 2 + 2); };
const ZONE30 = (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.strokeStyle = '#1d1d1d'; c.lineWidth = 4; c.strokeRect(3, 3, W - 6, H - 6); c.fillStyle = '#1d1d1d'; c.font = 'bold 22px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ZONE', W / 2, 22); c.beginPath(); c.arc(W / 2, 76, 34, 0, 7); c.fillStyle = '#c8202a'; c.fill(); c.beginPath(); c.arc(W / 2, 76, 26, 0, 7); c.fillStyle = '#ffffff'; c.fill(); c.fillStyle = '#1d1d1d'; c.font = 'bold 30px Arial, sans-serif'; c.fillText('30', W / 2, 78); };
const VERS_GARE = (c, W, H) => { c.fillStyle = '#1f4e8c'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffffff'; c.fillRect(14, 30, 46, 26); c.fillStyle = '#1f4e8c'; c.fillRect(18, 34, 10, 9); c.fillRect(32, 34, 10, 9); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(22, 60, 5, 0, 7); c.arc(52, 60, 5, 0, 7); c.fill(); c.font = 'bold 22px Arial, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('Gare', 72, 32); c.fillText('routière', 72, 62); c.beginPath(); c.moveTo(W - 30, 70); c.lineTo(W - 30, 30); c.lineTo(W - 40, 40); c.moveTo(W - 30, 30); c.lineTo(W - 20, 40); c.strokeStyle = '#ffffff'; c.lineWidth = 5; c.stroke(); };

/* ---------------------------------------------------------------- l'aire de jeux de la résidence
   Clôturée de bois (le portillon à l'ouest), son sol souple ; le toboggan (sa tour, son échelle, son toit, la glissière
   jaune), un portique de deux balançoires, deux jeux à ressort, un banc pour les parents, le panneau des âges. */
function aireDeJeux(X, J) {
  const { L, D, boite, boiteC } = X, { atlas, vitres } = X.K;
  const { x0, x1, z0, z1 } = J, xm = (x0 + x1) / 2, zm = (z0 + z1) / 2, POT = '#7a5a3a', ROUGE = '#c0392b', JAUNE = '#e8b923', VERT = '#3f8a4a';
  X.pave(x0 + 0.3, z0 + 0.3, x1 - 0.3, z1 - 0.3, '#9c5a46', 0.04, 0.06);
  X.pave(x0 + 0.5, z0 + 0.5, xm - 1, zm, '#5e8a4e', 0.045, 0.06);
  // la clôture : des poteaux, deux lisses ; le portillon, à l'ouest
  const lisse2 = (ax, az, bx, bz) => { const l = Math.hypot(bx - ax, bz - az), r = -Math.atan2(bz - az, bx - ax); for (const y of [0.35, 0.8]) L.push(B(l, 0.07, 0.05, '#9a7b55', (ax + bx) / 2, y, (az + bz) / 2, r)); };
  const porte = [zm - 0.7, zm + 0.7];
  for (const [ax, az, bx, bz] of [[x0, z0, x1, z0], [x1, z0, x1, z1], [x1, z1, x0, z1], [x0, z1, x0, porte[1]], [x0, porte[0], x0, z0]]) {
    lisse2(ax, az, bx, bz);
    const n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 1.6));
    for (let k = 0; k <= n; k++) L.push(B(0.1, 1.0, 0.1, POT, ax + (bx - ax) * k / n, 0.5, az + (bz - az) * k / n));
    boite(Math.min(ax, bx) - 0.06, Math.min(az, bz) - 0.06, Math.max(ax, bx) + 0.06, Math.max(az, bz) + 0.06);
  }
  // le toboggan : la tour (quatre poteaux, le plancher, les garde-corps), le toit, l'échelle, la glissière
  {
    const tx = x1 - 3.2, tz = z0 + 3.0, hp = 1.5;
    for (const [dx, dz] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) L.push(B(0.12, 2.9, 0.12, POT, tx + dx, 1.45, tz + dz));
    L.push(B(1.5, 0.08, 1.5, '#9a7b55', tx, hp, tz), B(1.5, 0.5, 0.05, VERT, tx, hp + 0.4, tz - 0.72), B(0.05, 0.5, 1.5, VERT, tx + 0.72, hp + 0.4, tz));
    L.push(...toit(1.7, 1.7, 0.7, ROUGE, tx, 2.9, tz, false, { mur: ROUGE, egout: 0.1, rive: 0.1, dessous: ROUGE }));
    for (const s of [-1, 1]) L.push(tige([tx - 0.72 + s * 0.3, 0, tz + 1.6], [tx - 0.72 + s * 0.3, hp, tz + 0.72], 0.035, POT));
    for (let k = 1; k < 5; k++) { const t = k / 5; L.push(B(0.6, 0.04, 0.06, POT, tx - 0.72, hp * t, tz + 1.6 - 0.88 * t)); }
    const at = new Atelier(), a = [tx - 0.75, hp, tz - 0.25], b = [tx - 3.4, 0.25, tz - 0.25];
    at.quad([a[0], a[1], a[2] - 0.3], [b[0], b[1], b[2] - 0.3], [b[0], b[1], b[2] + 0.3], [a[0], a[1], a[2] + 0.3], JAUNE, 0, [0.4, 1, 0]);
    for (const s of [-1, 1]) at.quad([a[0], a[1], a[2] + s * 0.3], [b[0], b[1], b[2] + s * 0.3], [b[0], b[1] + 0.22, b[2] + s * 0.3], [a[0], a[1] + 0.22, a[2] + s * 0.3], JAUNE, 0, [0, 0, s]);
    L.push(...at.geos(), B(0.5, 0.06, 0.66, JAUNE, b[0] - 0.2, 0.23, b[2]));
    boite(tx - 3.7, tz - 0.8, tx + 0.8, tz + 1.8);
  }
  // le portique : deux pieds en A de chaque côté, la poutre, deux balançoires (les chaînes, le siège)
  {
    const px = x0 + 4.2, pz = z1 - 3.2, lg = 3.4, hp = 2.3;
    for (const s of [-1, 1]) for (const e of [-1, 1]) L.push(tige([px + s * lg / 2, 0, pz + e * 0.9], [px + s * lg / 2, hp, pz], 0.05, ROUGE));
    L.push(tige([px - lg / 2 - 0.1, hp, pz], [px + lg / 2 + 0.1, hp, pz], 0.06, ROUGE));
    for (const dx of [-0.75, 0.75]) { for (const s of [-1, 1]) D.push(tige([px + dx + s * 0.2, hp, pz], [px + dx + s * 0.2, 0.48, pz], 0.008, '#9aa0a6', 4)); L.push(B(0.46, 0.05, 0.18, '#1d1f23', px + dx, 0.46, pz)); }
    boite(px - lg / 2 - 0.2, pz - 1.0, px + lg / 2 + 0.2, pz + 1.0);
  }
  // deux jeux à ressort : un ressort sombre, une petite bête de couleur, ses poignées
  for (const [x, z, c] of [[xm + 2.5, z1 - 2.2, '#2e86de'], [xm + 4.6, z1 - 3.6, '#e67e22']]) {
    L.push(C(0.14, 0.14, 0.5, 8, '#2b2b30', x, 0.25, z), B(0.3, 0.32, 0.8, c, x, 0.68, z), S(0.18, c, x, 0.95, z + 0.36), B(0.3, 0.05, 0.05, '#2b2b30', x, 1.05, z + 0.2));
    boiteC(x, z, 0.6, 1.0);
  }
  // le banc des parents, le panneau des âges (au portillon)
  {
    const co = 1;
    L.push(B(1.6, 0.05, 0.4, BOIS_Q, x0 + 2.0, 0.45, z0 + 0.9), B(1.6, 0.3, 0.05, BOIS_Q, x0 + 2.0, 0.65, z0 + 0.7), B(0.05, 0.45, 0.4, ANTH, x0 + 1.3, 0.22, z0 + 0.9), B(0.05, 0.45, 0.4, ANTH, x0 + 2.7, 0.22, z0 + 0.9));
    boite(x0 + 1.1, z0 + 0.6, x0 + 2.9, z0 + 1.2);
    L.push(B(0.08, 1.6, 0.08, POT, x0 - 0.35, 0.8, porte[1] + 0.4));
    atlas.poser(128, 96, AIRE, 0.6, 0.45, x0 - 0.4, 1.35, porte[1] + 0.4, -Math.PI / 2);
    void co; void vitres;
  }
}
const AIRE = (c, W, H) => { c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, W, H); c.fillStyle = '#3f8a4a'; c.fillRect(0, 0, W, 30); c.fillStyle = '#ffffff'; c.font = 'bold 17px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Aire de jeux', W / 2, 16); c.fillStyle = '#1d1f23'; c.font = '15px Arial, sans-serif'; c.fillText('de 2 à 10 ans', W / 2, 50); c.fillText('sous la garde', W / 2, 70); c.fillText('d\'un adulte', W / 2, 86); };

/* ---------------------------------------------------------------- les vélos garés du quartier (monde.js, garerVelos : à
   la fin de la liste ; velos.js rangeVelos). Leurs arceaux arrêtent comme les autres, mais leurs boîtes ne sont posées
   qu'une fois les herbes semées (sinon, le tirage au sort des herbes changerait partout). */
export function velosQuartier(dest, col, plusTard, rangeVelos) {
  const differe = { boiteO: (...a) => { plusTard.push(() => col.boiteO(...a)); return null; } };
  return [
    [G.x0 + 9.0, G.quai[1] + 2.8, 0, { n: 3, garnis: 3, graine: 71, y: 0.2, genres: ['ville', 'vae', 'vtt', 'course'] }],
    [-47.5, SP.z1 + 2.0, 0, { n: 3, garnis: 4, graine: 73, y: 0.045, genres: ['ville', 'ville', 'vae', 'enfant'] }],
    [4.2, -151.5, Math.PI / 2, { n: 2, garnis: 3, graine: 79, genres: ['ville', 'vtt', 'enfant', 'course'] }],
  ].map(([x, z, rot, o]) => ({ x, z, genre: 'range', n: rangeVelos(dest, differe, x, z, rot, o) }));
}

/* ================================================================ ce qui vit
   Les heures : le supermarché ouvre du lundi au samedi de 8 h 30 à 20 h, le dimanche de 9 h à 12 h 30 ; le tabac-presse de
   7 h à 19 h 30, le dimanche de 8 h à 12 h 30 ; les deux ferment les jours fériés (outils.js : ferie). Le car de la ligne
   12 part du quai B à h 22, de 7 h 22 à 19 h 22, du lundi au samedi (les horaires de la gare le disent). */
export function ouvertQ(minutes, genre) {
  const j = jourDe(minutes), h = heureDe(minutes);
  if (ferie(j)) return false;
  if (jourSemaine(j) === 0) return genre === 'tabac' ? h >= 8 * 60 && h < 12 * 60 + 30 : h >= 9 * 60 && h < 12 * 60 + 30;
  return ouvert(minutes, genre);
}
/* ---------------------------------------------------------------- la chaussée au virage de l'embranchement
   (x, z) est-il sur l'enrobé dessiné là où la rue s'embranche sur la route du château (sa chaussée, à 3 m de son axe ; la
   bouche évasée ; le raccord, à Q.demi de son axe) ? Les mêmes mesures que le décor, plus haut (construireQuartier : la
   rue) ; pour les bancs (carfluide : le car ne coupe pas l'herbe au virage). */
export function surJonction(x, z) {
  // la route du château (l'axe, un point par mètre près du noeud)
  for (let i = IJ - 40; i <= IJ + 40; i++) { const dx = ROUTE.x[i] - x, dz = ROUTE.z[i] - z; if (dx * dx + dz * dz < 9) return true; }
  // le raccord
  const R = RACCORD, n = R.length;
  for (let i = 0; i < n - 1; i++) {
    const A = R[i], Bq = R[i + 1], ex = Bq[0] - A[0], ez = Bq[1] - A[1], t = Math.max(0, Math.min(1, ((x - A[0]) * ex + (z - A[1]) * ez) / (ex * ex + ez * ez || 1)));
    if (Math.hypot(A[0] + ex * t - x, A[1] + ez * t - z) < Q.demi) return true;
  }
  // la bouche : du bord de la route du château, évasé de 4,5 m de part et d'autre, au premier profil de la rue hors d'elle
  const a = ROUTE, tx0 = a.x[IJ + 4] - a.x[IJ - 4], tz0 = a.z[IJ + 4] - a.z[IJ - 4], l0 = Math.hypot(tx0, tz0), cx = tx0 / l0, cz = tz0 / l0;
  const dCh = (px, pz) => Math.abs((px - Q.J[0]) * cz - (pz - Q.J[1]) * cx);
  const prof = i => { const p = R[i], q = R[Math.min(n - 1, i + 1)], o = R[Math.max(0, i - 1)], tx = q[0] - o[0], tz = q[1] - o[1], l = Math.hypot(tx, tz) || 1, nx = -tz / l * Q.demi, nz = tx / l * Q.demi; return [[p[0] + nx, p[1] + nz], [p[0] - nx, p[1] - nz]]; };
  let i0 = 1; while (i0 < n - 1) { const [g, d] = prof(i0); if (dCh(g[0], g[1]) > 3.05 && dCh(d[0], d[1]) > 3.05) break; i0++; }
  const [g, d] = prof(i0), ex = cz * 3.02, ez = -cx * 3.02, sg = Math.sign((g[0] - Q.J[0]) * cx + (g[1] - Q.J[1]) * cz) || 1;
  const bord = k => [Q.J[0] + ex + cx * k, Q.J[1] + ez + cz * k], kg = (g[0] - Q.J[0]) * cx + (g[1] - Q.J[1]) * cz, kd = (d[0] - Q.J[0]) * cx + (d[1] - Q.J[1]) * cz;
  const poly = [bord(kg + sg * 4.5), bord(kd - sg * 4.5), d, g];
  let dedans = false;
  for (let i = 0, j = 3; i < 4; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) dedans = !dedans; }
  return dedans;
}

/* ---------------------------------------------------------------- le chemin du car de la ligne 12
   Un point par mètre (autocar.js : cheminLigne), en morceaux nommés, dans l'ordre :
   - departementaleAller : il arrive de l'est par la départementale, dans la voie z = 8,3 (vers l'ouest), du bout du monde
     (x = 455, plus loin que le tour des voitures, vehicules.js : BOUT_D) jusqu'à l'embranchement de la route du château ;
     il traverse la zone d'activités et le bourg ;
   - routeMontee : il tourne à droite dans la route du château (x = -176, relief.js : ROUTE) et la monte sur sa file (le
     côté est) jusqu'à la rue des Varennes ;
   - rueAller : il tourne à droite dans la rue (le raccord, puis la chaussée droite, sur sa file) jusqu'à la gare ;
   - gare : il y entre par l'est, longe les quais vers l'ouest, s'arrête au quai B (quai), ressort à l'ouest et tourne à
     gauche (un quart de cercle de 7,5 m, comme pour entrer) ;
   - rueEst : il file vers l'est sur sa file, le long du supermarché et de la résidence, jusqu'à la placette ;
   - garenne : la route de la Garenne sur sa file (relief.js : voieGarenne ; derrière Solumatic, le tunnel), jusqu'à l'arrêt
     avant la départementale (cede : il y cède le passage, l'avant à 1 m de la ligne) ;
   - departementaleEst : il tourne à gauche dans la voie z = 11,7 (vers l'est), jusqu'au bout du monde (x = 455 : il
     disparaît).
   Une boucle : à l'aller par le bourg, au retour par le tunnel (la girouette : « ZA DES COTEAUX » ; Teddy, 29/11/2026 :
   « tu vas rejoindre cette nouvelle route en passant par un tunnel pour arriver à la grande route au fond »).
   Le sol : celui des dalles sur la départementale et la route de la Garenne (relief.js : sol) ; ailleurs, le terrain sous
   l'enrobé.
   Là où il peut doubler un véhicule laissé sur son chemin (double : la route du château, la rue, la route de la Garenne,
   deux voies ; autocar.js : cheminLigne, DB, hors des virages, des carrefours, du quai, de la placette). */
// (le virage de l'embranchement : FV, DV, les files serrées vers l'axe de la route du château et du raccord ; RV, le rayon ;
// AV, AP, sur combien de mètres il s'en écarte avant et y revient après. Cherchés au banc : la caisse élargie de 15 cm reste
// sur l'enrobé ; sur la route du château, il ne dépasse l'axe que de 0,8 m, une voiture du château qui descend le croise
// sans s'arrêter, village.js ; lui, s'il la voit dans son couloir, l'attend)
const VIRAGE_CAR = { FV: 0.5, DV: 0, RV: 8.5, AV: 30, AP: 14 };
function cheminCar(VIR = VIRAGE_CAR) {
  const R = ROUTE, F = 1.6, D = [];
  const surRoute = (i, sens, f = F) => { const a = Math.max(0, i - 2), b = Math.min(R.n - 1, i + 2), l = Math.hypot(R.x[b] - R.x[a], R.z[b] - R.z[a]) || 1, fx = (R.x[b] - R.x[a]) / l * sens, fz = (R.z[b] - R.z[a]) / l * sens; return [R.x[i] - fz * f, R.z[i] + fx * f]; };
  const surRue = (i, d) => { const n = RACCORD.length, p = RACCORD[i], q = RACCORD[Math.min(n - 1, i + 1)], o = RACCORD[Math.max(0, i - 1)], tx = q[0] - o[0], tz = q[1] - o[1], l = Math.hypot(tx, tz) || 1; return [p[0] - tz / l * d, p[1] + tx / l * d]; };
  const zE = Q.rz + 1.6, zQ = G.bord + 1.42, xE = G.entree, xO = G.sortie, x0 = R.x[0], xS = GARENNE.S.x - F;
  const yR = (x, z) => terrain(x, z) + (x > -126 ? 0.03 : 0.045), yD = (x, z) => sol(x, z);
  const vD = x => (x > 30 && x < 150 ? 8.5 : 10.5); // (dans le bourg, un peu moins vite)
  // l'aller : de l'est, par la départementale (il traverse la zone d'activités et le bourg), la route du château, la rue
  const aller = []; for (let x = 455; x > x0 + 14; x -= 15) aller.push([x, 8.3]);
  D.push({ nom: 'departementaleAller', pts: aller, y: yD, v: vD, sens: -1 });
  // (le virage à droite : un quart de cercle de 7,5 m de rayon, serré, qui passe derrière le panneau de l'embranchement)
  const montee = [[x0 + 9.2, 8.3], [x0 + 5.6, 7.7], [x0 + 3.2, 5.9], [x0 + 1.9, 3.4], [x0 + 1.5, 0.2], [x0 + 1.55, -4]];
  // (le virage à droite dans la rue : un arc de RV mètres de rayon entre la file de la route du château et celle du raccord,
  // qui finit là où il touche le raccord ; Teddy, 01/12/2026 : « moins de saccades » : les points posés de part et d'autre du
  // coin tournaient à 2,2 m, d'un coup, au bord du talus. Pour que ses 12 m restent sur l'enrobé (JOURNAL, lot 43,
  // « Reste » : il coupait l'herbe du coin, l'intérieur de la caisse rentrant d'un demi-mètre sous l'arc, plus sa
  // demi-largeur), il prend le virage large, comme un chauffeur de car : serré vers l'axe de la route du château (FV au lieu
  // de 1,6 m) sur les AV mètres d'avant, vers celui du raccord (DV) au bout de l'arc, et y revient en douceur sur AP mètres)
  const { FV, DV, RV, AV, AP } = VIR, doux = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const dirRoute = i => { const a = Math.max(0, i - 2), b = Math.min(R.n - 1, i + 2), l = Math.hypot(R.x[b] - R.x[a], R.z[b] - R.z[a]) || 1; return [(R.x[b] - R.x[a]) / l, (R.z[b] - R.z[a]) / l]; };
  const dirRue = i => { const n = RACCORD.length, q = RACCORD[Math.min(n - 1, i + 1)], o = RACCORD[Math.max(0, i - 1)], l = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1; return [(q[0] - o[0]) / l, (q[1] - o[1]) / l]; };
  let vr = null;
  for (let k = 2; k < RACCORD.length - 1; k++) { const Bk = surRue(k, DV), V = virage(surRoute(IJ - 6, 1, FV), dirRoute(IJ - 6), Bk, dirRue(k), RV); const e = Math.hypot(V.E[0] - Bk[0], V.E[1] - Bk[1]); if (!vr || e < vr.e) vr = { e, k, V }; }
  const aR = dirRoute(IJ - 6);
  for (let i = 14; i <= IJ; i += 2) {
    const p0 = surRoute(i, 1), d = (vr.V.S[0] - p0[0]) * aR[0] + (vr.V.S[1] - p0[1]) * aR[1];
    if (d > 3 && (i % 4 === 2 || d < AV + 4)) montee.push(surRoute(i, 1, F + (FV - F) * doux(1 - (d - 3) / AV)));
  }
  D.push({ nom: 'routeMontee', pts: montee, y: yR, v: 9, double: true });
  const rueA = [...vr.V.pts]; for (let i = vr.k + 3; i < RACCORD.length; i += 3) rueA.push(surRue(i, DV + (1.6 - DV) * doux((i - vr.k - 2) / AP)));
  rueA.push([Q.xa + 6, zE], [xE - 14, zE]);
  D.push({ nom: 'rueAller', pts: rueA, y: yR, v: 7.2, double: true });
  // (il s'arrête au quai B un peu après son milieu, la porte devant l'abri ; au départ, il déboîte (l'arrière passe un
  // instant au-dessus du bord du quai, haut de 20 cm, comme un vrai) : le car de la ligne 18 est garé au quai A, devant
  // lui ; il le dépasse à plus de 2 m, entre lui et l'îlot, et tourne court vers la sortie ; il en sort à gauche, vers l'est
  // (un quart de cercle de 7,5 m, comme pour entrer : il coupe la voie qui va vers l'ouest)
  const xB = G.B + 4, cx = xO + 7.5, cz = zE - 7.5;
  D.push({ nom: 'gare', pts: [[xE - 7.5, zE], [xE - 3.4, zE - 0.9], [xE - 0.9, zE - 3.6], [xE, zE - 7.5], [xE, G.voie + 5.5], [xE - 0.5, zQ + 3.6], [xE - 2.4, zQ + 1.0], [xE - 5.2, zQ], [xB, zQ], [xB - 4, zQ + 0.2], [xB - 8, zQ + 1.3], [xB - 12.5, zQ + 3.5], [xB - 17, zQ + 5.2], [xO + 8, zQ + 5.8], [xO + 4.5, zQ + 5.9], [xO + 1.8, zQ + 7.1], [xO + 0.3, zQ + 9.3], [xO, zQ + 11.5], [cx - 7.5 * Math.cos(0.5), cz + 7.5 * Math.sin(0.5)], [cx - 7.5 * Math.cos(1.05), cz + 7.5 * Math.sin(1.05)], [cx + 1, zE]], y: yR, v: 7.2, quai: [xB, zQ] });
  // le retour : la rue vers l'est jusqu'à la placette, la route de la Garenne (derrière Solumatic, le tunnel), l'arrêt avant
  // la départementale (l'avant à 1 m de la ligne du cédez-le-passage), à gauche dans la voie z = 11,7, vers l'est
  const rueE = []; for (let x = cx + 12; x < Q.placette.x - 4; x += 12) rueE.push([x, zE]);
  D.push({ nom: 'rueEst', pts: rueE, y: yR, v: 8, double: true });
  const gar = voieGarenne(1, F).filter((p, k) => k % 3 === 0 && p[0] > Q.placette.x - 4 && p[1] < -2.5);
  gar.push([xS, -1.2]);
  // (la placette : il n'y entre pas tant qu'un véhicule du joueur y fait demi-tour)
  D.push({ nom: 'garenne', pts: gar, y: yD, v: 10, cede: true, double: true, zone: { x: Q.placette.x, z: Q.placette.z, r: Q.placette.r + 0.5 } });
  // (le virage à gauche : il coupe la voie z = 8,3 et prend la voie z = 11,7, un quart de cercle de 9 m)
  const retour = [[xS, 1.8], [xS + 1.1, 7.0], [xS + 4.5, 10.5], [xS + 9, 11.7]];
  for (let x = xS + 18; x < 450; x += 15) retour.push([x, 11.7]);
  retour.push([455, 11.7]);
  D.push({ nom: 'departementaleEst', pts: retour, y: yD, v: vD, sens: 1 });
  return cheminLigne(D);
}

/* ---------------------------------------------------------------- les gens du quartier
   Des habitants qui vont et viennent sur les trottoirs et dans le square (les passants du jeu : ils s'écartent du véhicule
   qui arrive, main.js : passantVit), des clients qui poussent leur chariot devant le supermarché, ceux qui attendent le car
   au quai B, au tabac un fumeur et un lecteur de journaux, sur les bancs du square deux personnes. Chacun à ses heures (le
   quartier dort la nuit) ; ils arrivent et partent hors de la vue. Créés quand on approche (deux par image), animés de
   près, une image sur trois plus loin, ni dessinés ni animés au-delà de 85 m de la caméra ; plus rien au-delà de 240 m.
   Les cars de la ligne 12 (autocar.js : LigneCar) roulent toujours (un point sur leur chemin) ; leurs passagers :
   - ceux qui attendent au quai B (deux debout, un assis sous l'abri, qui ne prend pas ce car-là) : ils arrivent vingt
     minutes avant le départ ; le car arrivé, ses portes ouvertes, ceux qui descendent d'abord, puis ils vont à la porte et
     montent : ils s'assoient dedans (le même personnage) ; le car parti et loin, ils reviennent au quai, hors de la vue,
     pour le suivant ;
   - ceux qui arrivent : assis dans le car quand il approche (un à trois, créés une fois, partagés par les deux cars), ils
     en descendent au quai et s'en vont à pied ;
   - le car emprunté (main.js : prendreCar) : tous descendent, ou s'enfuient en mode WTF (des passants, qu'on peut aplatir).
   Vus par les vitres de près (60 m) : un appel de dessin chacun. */
const LIBRE_Q = { resoudre: () => false, rangs: () => false };
const MAINS_CHARIOT = { d: [-0.21, 1.0, 0.52], g: [0.21, 1.0, 0.52] };
const vQ = new THREE.Vector3(), PD = { x: 0, z: 0 };
// où vont ceux qui descendent au quai B (du côté du quai : jamais à travers le car) : le chemin de l'immeuble de derrière, le
// bout est du quai
const SORTIES = [{ x0: -99.5, z0: -153.5, x1: -97, z1: -151.5 }, { x0: -92.5, z0: -150, x1: -91, z1: -147.6 }];
export class Quartier {
  // c : { scene, camera, hud, lieux, son(nom), unPassant(extra, r, oa), passantVit(p, dt, danger, ecraseur), conducteur(vo,
  // tenue) : assis au volant du car, autres() : les voitures du château, voitures : celles de la départementale } (main.js)
  constructor(c) {
    this.c = c; this.L = c.lieux.quartier; this.gens = []; this.file = []; this.prepare = false; this.vus = false; this.n = 0; this.r = hasard(4207);
    this.centre = { x: -45, z: -150 }; this.minute = -1; this.pos = [];
    // les deux cars de la ligne 12 (un même chemin), leur conducteur ; ceux qui en sont descendus ; ceux qui arrivent par le car
    const C = cheminCar();
    this.cars = [0, 1].map(k => new LigneCar(this, k, C));
    for (const car of this.cars) { car.asseoir(); car.conducteur.m.groupe.visible = false; car.cri = c.hud.etiquette('Tût tût !', 'bulle'); }
    this.autos = this.cars;
    this.arrivants = []; this.rA = hasard(4211); this.descendus = []; this.sorties = null;
    this.car18 = this.L.carA; // (le car garé de la ligne 18 : son décor, à voler en mode WTF)
    this.CTX = { minutes: 0, t: 0, obstacles: [], autres: [], voitures: c.voitures || [], cars: this.cars, cam: c.camera.position, son: c.son, pied: null, conduit: null };
    this.vuCar = (x, z, d) => this.vu(x, z, d); // (pour les cars : une fonction faite une fois)
    this.surJonction = surJonction; this.cheminCar = cheminCar; // (les bancs : le car reste sur la chaussée au virage de l'embranchement)
  }
  // le car qui compte pour le quai : celui qui y est, sinon celui qui y va, sinon le premier qui roule
  get car() { return this.cars.find(k => k.etat === 'quai') || this.cars.find(k => k.etat === 'route') || this.cars.find(k => k.etat !== 'absent') || this.cars[0]; }
  // (x, z) est devant la caméra, à moins de d mètres
  vu(x, z, d = 80) {
    const cam = this.c.camera, dx = x - cam.position.x, dz = z - cam.position.z, l = Math.hypot(dx, dz);
    if (l > d) return false;
    if (l < 8) return true;
    cam.getWorldDirection(vQ);
    return (dx * vQ.x + dz * vQ.z) / l > 0.3;
  }
  preparer() {
    this.prepare = true;
    const r = this.r, Z = {
      trottoirGare: { x0: -120, z0: -130.1, x1: -92, z1: -128.7 }, trottoirRes: { x0: -27, z0: -132.3, x1: 38, z1: -130.9 },
      square: { x0: -24, z0: -158.2, x1: 37, z1: -156.8 }, parvis: { x0: -75, z0: -149.7, x1: -46, z1: -147.4 }, quai: { x0: -119, z0: -149.6, x1: -92, z1: -146.2 },
    };
    // les habitants : sur les trottoirs, dans le square, sur le quai
    // (dans le square, une habitante aux cheveux afro : la seule du monde était chez Solumatic, dont l'équipe est blanche
    // depuis le 01/12/2026 ; la diversité voulue par Teddy le 26/11/2026)
    const afro = { oa: { profil: 2, femme: true, chapeau: null }, extra: { nature: 'crepu', coiffure: 'afro' } };
    for (const [z, n] of [[Z.trottoirGare, 2], [Z.trottoirRes, 3], [Z.square, 3], [Z.quai, 1]]) for (let i = 0; i < n; i++) this.file.push(() => this.passant(z, r, 'habitant', false, z === Z.square && i === 0 ? afro : null));
    // les clients du supermarché, leur chariot
    for (let i = 0; i < 3; i++) this.file.push(() => this.passant(Z.parvis, r, 'client', i < 2));
    // ceux qui attendent le car (deux debout, un assis sous l'abri)
    for (let i = 0; i < 3; i++) this.file.push(() => this.voyageur(r, i));
    // au tabac : un fumeur, un lecteur de journaux ; sur les bancs du square
    this.file.push(() => this.tabac(r, 'fumeur'), () => this.tabac(r, 'lecteur'));
    for (const [x, z, h] of [[-19, -155.6, Math.PI], [14, -159.4, 0]]) this.file.push(() => this.surBanc(x, z, h, r)); // (deux bancs du square : finirQuartier)
  }
  ajouter(g) { g.p.m.groupe.visible = this.vus && g.present; g.etq = g.etq || this.c.hud.etiquette('', 'bulle'); g.dtA = 0; this.gens.push(g); }
  passant(zone, r, genre, chariot = false, force = null) {
    const t = new Passant(this.c.unPassant(force ? force.extra : {}, r, { canne: !chariot, ...(force ? force.oa : {}) }), zone, r);
    t.cri = this.c.hud.etiquette('', 'bulle'); t.p.etq = t.cri; t.bulle = 0;
    if (chariot) {
      // le chariot qu'il pousse, devant lui (à l'échelle du personnage), ses mains sur la poignée
      const E = t.p.m.echelle, gc = new THREE.Group(), L = [];
      const P = (w, h, d, col, x, y, z) => L.push(B(w, h, d, col, x, y, z));
      for (const s of [-1, 1]) { P(0.025, 0.42, 0.025, '#9aa0a6', s * 0.26, 0.78, -0.43); P(0.025, 0.42, 0.025, '#9aa0a6', s * 0.26, 0.78, 0.43); P(0.025, 0.025, 0.88, '#9aa0a6', s * 0.26, 0.99, 0); P(0.025, 0.025, 0.88, '#9aa0a6', s * 0.26, 0.57, 0); P(0.025, 0.5, 0.025, '#9aa0a6', s * 0.24, 0.3, 0.35); }
      for (const z of [-0.43, 0.43]) { P(0.54, 0.025, 0.025, '#9aa0a6', 0, 0.99, z); P(0.54, 0.025, 0.025, '#9aa0a6', 0, 0.57, z); }
      for (let k = -3; k <= 3; k++) P(0.012, 0.4, 0.012, '#b9bec4', k * 0.07, 0.78, 0.44);
      P(0.52, 0.02, 0.86, '#b9bec4', 0, 0.56, 0); P(0.5, 0.06, 0.07, '#c0392b', 0, 1.03, -0.5);
      for (const [x, z] of [[-0.2, -0.32], [0.2, -0.32], [-0.18, 0.36], [0.18, 0.36]]) P(0.04, 0.1, 0.1, '#1d1f23', x, 0.05, z);
      // (des courses dans le panier)
      for (const [x, z, col, hh] of [[-0.1, 0.1, '#e8c43a', 0.2], [0.12, -0.05, '#c0392b', 0.14], [0.0, 0.25, '#7ab33a', 0.18], [0.1, 0.3, '#ecf0f1', 0.25]]) P(0.16, hh, 0.16, col, x, 0.6 + hh / 2, z);
      const m = new THREE.Mesh(fusion(L), MAT); m.castShadow = false; gc.add(m);
      gc.scale.setScalar(1 / E); gc.position.set(0, 0, 1.03 / E);
      t.p.m.groupe.add(gc); t.p.outil = MAINS_CHARIOT; t.allure = Math.min(t.allure, 1.05);
    }
    this.c.scene.add(t.p.m.groupe);
    this.ajouter({ p: t.p, t, genre, present: true, h0: 7 * 60 + Math.floor(r() * 90), h1: 19 * 60 + Math.floor(r() * 120) });
  }
  // qui attend le car au quai B : debout près de l'abri (le téléphone à la main, parfois), ou assis sur son banc ; rot : la
  // rotation qu'il attend (autocar.js : heure absolue du départ) ; etat : 'attend', 'monte' (à la porte), 'abord' (assis dans
  // le car), 'descend' (descendu d'un car emprunté : pa, un passant)
  voyageur(r, i) {
    const A = this.L.abris[1], assis = i === 2; // (l'abri du quai B ; A.z : le milieu de son banc)
    const p = new Pieton(this.c.unPassant({}, r, assis ? { assis: true } : { canne: true }));
    const g = { p, genre: 'voyageur', present: false, assis, k: i, etat: 'attend', rot: null, car: null, pa: null, tFin: 0, tMonte: 0, place: assis ? { x: A.x - 0.4, z: A.z, h: 0 } : { x: A.x + 2.3 + i * 0.9, z: A.z + 1.1 - i * 0.5, h: Math.PI / 2 + (i - 0.5) * 0.6 }, t: r() * 8 };
    if (assis) { p.assis = true; p.y0 = 0.2; p.h = 0; p.m.groupe.position.set(g.place.x, 0.2 - 0.34, g.place.z); p.m.groupe.rotation.y = 0; p.sync(0, 0); p.pos.copy(p.m.groupe.position); }
    else p.placer(g.place.x, g.place.z, g.place.h);
    this.c.scene.add(p.m.groupe);
    this.ajouter(g);
  }
  tabac(r, quoi) {
    const b = Q.imm[1], p = new Pieton(this.c.unPassant(quoi === 'fumeur' ? { chapeau: 'casquette' } : {}, r, { canne: true }));
    const pl = quoi === 'fumeur' ? { x: b.tabac[0] + 0.9, z: b.z1 + 1.3, h: Math.PI * 0.85 } : { x: b.tabac[1] - 3.15, z: b.z1 + 1.35, h: Math.PI };
    p.placer(pl.x, pl.z, pl.h);
    if (quoi === 'fumeur') p.fume = true;
    this.c.scene.add(p.m.groupe);
    this.ajouter({ p, genre: quoi, present: false, place: pl, t: r() * 10 });
  }
  surBanc(x, z, h, r) {
    const p = new Pieton(this.c.unPassant({}, r, { assis: true }));
    p.assis = true; p.y0 = 0; p.h = h;
    p.m.groupe.position.set(x, -0.34, z); p.m.groupe.rotation.y = h;
    p.sync(0, 0); p.pos.copy(p.m.groupe.position);
    this.c.scene.add(p.m.groupe);
    this.ajouter({ p, genre: 'banc', present: false, t: r() * 20 });
  }

  /* -- les passagers des cars (autocar.js : LigneCar les appelle) */
  // le car arrive au quai : ceux qui en descendent d'abord (maj), puis ceux qui attendaient montent
  arrivee(car) { car.tSortie = 0; }
  // tout le monde est-il descendu et monté ?
  pret(car) {
    for (const a of this.arrivants) if (a.etat === 'abord' && a.car === car) return false;
    // (loin du quartier, personne n'attend : ceux qui allaient monter attendront le suivant, depart)
    if (this.vus) for (const g of this.gens) if (g.genre === 'voyageur' && !g.assis && ((g.etat === 'monte' && g.car === car) || (g.etat === 'attend' && g.present))) return false;
    return car.tQuai > 2.5;
  }
  // il part : qui n'est pas monté attend le suivant
  depart(car) { for (const g of this.gens) if (g.genre === 'voyageur' && g.etat === 'monte' && g.car === car) { g.etat = 'attend'; g.car = null; } }
  // il s'en va (ou il est emprunté, passagers déjà sortis) : ceux qui y sont encore assis sont rendus, hors de la vue
  vide(car) {
    for (const a of this.arrivants) if (a.etat === 'abord' && a.car === car) this.libererArrivant(a);
    for (const g of this.gens) if (g.genre === 'voyageur' && g.car === car) { if (g.etat === 'abord') this.rendre(g); else if (g.etat === 'monte') { g.etat = 'attend'; g.car = null; } }
  }
  libererArrivant(a) { if (a.car) a.car.lever(a.p); a.car = null; a.etat = 'libre'; a.pa = null; const g = a.p.m.groupe; this.c.scene.add(g); g.visible = false; g.scale.setScalar(a.p.m.echelle); }
  // un voyageur revient au quai (hors de la vue) pour le prochain car
  rendre(g) {
    const p = g.p, gr = p.m.groupe;
    if (g.car) g.car.lever(p);
    this.c.scene.add(gr); gr.rotation.set(0, 0, 0); gr.scale.setScalar(p.m.echelle); gr.visible = false;
    g.car = null; g.pa = null; g.etat = 'attend'; g.present = false; g.rot = null; p.assis = false; p.passager = false;
    if (g.pa === null && g.etq) g.etq.vu = false;
    p.placer(g.place.x, g.place.z, g.place.h);
  }
  // qui doit-il attendre ? (la rotation à venir ; elle passée, la suivante, une fois hors de la vue)
  voyageurVoulu(g, m) {
    if (g.assis) return enService(Math.floor(m / 60)) && heureDe(m) % 60 < 50;
    if (g.etat !== 'attend') return g.present;
    // (son car en retard, encore en route : on l'attend)
    const enRoute = g.rot !== null && this.cars.some(k => k.rot === g.rot && (k.etat === 'route' || (k.etat === 'quai' && !k.fermer)));
    // (passée, ou loin devant : le temps a sauté, on a dormi)
    if (g.rot === null || (!g.present && !enRoute && Math.abs(m - g.rot * 60 - SERVICE_CAR.depart + 38) > 42)) g.rot = prochaineRotation(m);
    if (g.rot === null) return false;
    const dep = g.rot * 60 + SERVICE_CAR.depart;
    return (m >= dep - 20 && (m <= dep + 4 || enRoute)) || this.cars.some(k => k.etat === 'quai' && !k.fermer);
  }
  // quelqu'un descend du car : de la porte, il s'en va à pied (un passant : il s'écarte des véhicules ; en mode WTF, il
  // s'enfuit, et l'on peut l'aplatir) ; m : le modèle du car, x, z, h : sa place
  descendre(rec, x, z, h, fuite, zone, t) {
    const p = rec.p, g = p.m.groupe;
    if (rec.car) rec.car.lever(p); else { p.assis = false; p.passager = false; }
    this.c.scene.add(g); g.rotation.set(0, 0, 0); g.scale.setScalar(p.m.echelle); g.visible = true;
    porteDehors(x, z, h, PD);
    const ox = -Math.cos(h), oz = Math.sin(h), dh = Math.atan2(ox, oz), j = (this.rA() - 0.5) * 0.8;
    const pa = new Passant(p.m, zone, this.rA);
    pa.p.placer(PD.x + Math.sin(h) * j - ox * 0.35, PD.z + Math.cos(h) * j - oz * 0.35, dh); pa.attente = 0;
    pa.cri = rec.etq || (rec.etq = this.c.hud.etiquette('', 'bulle')); pa.p.etq = pa.cri; pa.bulle = 0;
    if (fuite) { pa.fuite = 2.6; pa.fx = ox; pa.fz = oz; this.c.hud.bulle(pa.cri, CARS.fuite[Math.floor(this.rA() * CARS.fuite.length)], 2.2); }
    rec.pa = pa; rec.etat = 'descend'; rec.car = null; rec.tFin = t + (fuite ? 18 : 32);
    this.descendus.push(rec);
  }
  // le car emprunté (main.js : prendreCar) : ses passagers passent dans celui qu'on conduit (m : son modèle, à la même
  // place), puis descendent un à un ; le car de la ligne disparaît, un autre reprendra la ligne vingt secondes plus tard au
  // plus tôt
  preter(car, m, wtf) {
    const l = [];
    car.places.forEach((p, i) => { if (p) l.push([p, i]); });
    for (const [p] of l) { const P = p.m.groupe.position.clone(); m.caisse.add(p.m.groupe); p.m.groupe.position.copy(P); }
    car.places.fill(null);
    const recs = l.map(([p]) => this.arrivants.find(a => a.p === p) || this.gens.find(g => g.p === p));
    for (const r of recs) if (r) r.car = null;
    car.conducteur = null; car.rotFaite = car.rot; car.pourquoi = 'emprunté'; car.absent(); car.attente = 20;
    this.sorties = { m, recs: recs.filter(Boolean), wtf, t: 0, k: 0 };
  }
  // le car garé de la ligne 18 volé (mode WTF) : il disparaît du décor (ses triangles, ses textes, sa boîte, sa tache) ;
  // rend sa place. col : les collisions ; ao : le maillage des taches de contact (monde.js)
  retirerCar18(col, ao) {
    const A = this.car18, P = A.P;
    A.pris = true;
    for (const mo of P.morceaux) { const ix = mo.m.geometry.index, a = ix.array; a.fill(a[mo.i0], mo.i0, mo.i0 + mo.n); ix.addUpdateRange(mo.i0, mo.n); ix.needsUpdate = true; }
    for (const mo of [...P.atlas.morceaux, ...P.vitrines.morceaux]) { const at = mo.m.geometry.attributes.position, a = at.array, i0 = mo.i0 * 3, n = mo.n * 3; for (let i = 3; i < n; i++) a[i0 + i] = a[i0 + i % 3]; at.addUpdateRange(i0, n); at.needsUpdate = true; }
    if (P.boite) col.retirer(P.boite);
    const at = ao && ao.geometry.attributes.color;
    if (at && P.contact) { const [a0, a1] = P.contact, s = at.itemSize; for (let i = a0; i < a1; i++) at.array[i * s + 3] = 0; at.addUpdateRange(a0 * s, (a1 - a0) * s); at.needsUpdate = true; }
    return { x: A.x, z: A.z, h: A.h };
  }
  // un car à emprunter (ou à voler), tout près de sa porte : celui de la ligne 12 arrêté ; en mode WTF, aussi celui de la
  // ligne 18, garé. Rend { car } ou { garee } (et où mettre l'étiquette : x, z), ou null
  carProche(x, z, wtf) {
    let best = null, dmin = 2.6;
    for (const car of this.cars) {
      if (car.etat === 'absent' || Math.abs(car.v) > 0.6 || !car.conducteur) continue;
      porteDehors(car.x, car.z, car.h, PD);
      const d = Math.hypot(x - PD.x, z - PD.z);
      if (d < dmin) { dmin = d; best = { car, x: PD.x, y: car.y, z: PD.z }; }
    }
    const A = this.car18;
    if (wtf && A && !A.pris) { porteDehors(A.x, A.z, A.h, PD); const d = Math.hypot(x - PD.x, z - PD.z); if (d < dmin) best = { garee: A, x: PD.x, y: 0.2, z: PD.z }; }
    return best;
  }

  // à chaque image. c : { t, minutes, ego, aPied, danger, ecraseur, obstacles } (main.js : VILLAGE_C) ; autres() : les
  // voitures du château
  maj(dt, c, klaxon) {
    const cam = this.c.camera.position, dc = Math.hypot(cam.x - this.centre.x, cam.z - this.centre.z), m = ((c.minutes % 1440) + 1440) % 1440;
    // les vitrines : allumées aux heures d'ouverture (une fois par minute de jeu)
    const mi = Math.floor(c.minutes);
    if (mi !== this.minute) { this.minute = mi; const V = this.L.vitrines; V.allumer('super', ouvertQ(c.minutes, 'supermarche') ? 1 : 0.08); V.allumer('tabac', ouvertQ(c.minutes, 'tabac') ? 1 : 0.08); }
    // l'intérieur du supermarché : de près seulement (on ne le voit que par la vitrine)
    { const I = this.L.vitrines.interieur, vis = (cam.x + 61) ** 2 + (cam.z + 161) ** 2 < 4900; if (I && I.visible !== vis) I.visible = vis; }
    // les gens : seulement quand on approche
    const pres = dc < 240;
    if (pres && !this.prepare) this.preparer();
    if (pres !== this.vus) { this.vus = pres; for (const g of this.gens) if (g.etat !== 'abord' && g.etat !== 'descend') g.p.m.groupe.visible = pres && g.present; }
    // les cars roulent toujours ; leur conducteur et leurs passagers se voient de près ; leurs phares la nuit
    const X = this.CTX, nuit = UNI.uNuit.value > 0.25, vu = this.vuCar;
    X.minutes = c.minutes; X.t = c.t; X.obstacles = c.obstacles; X.autres = this.c.autres ? this.c.autres() : X.autres;
    X.pied = c.aPied ? c.ego : null; X.conduit = c.aPied ? null : c.ego; // (le joueur à pied ; le véhicule où il est)
    for (const car of this.cars) {
      if (car.update(dt, X, vu) && Math.hypot(car.x - c.ego.x, car.z - c.ego.z) < 50) klaxon(car, true);
      if (car.etat === 'absent') continue;
      car.vivre(dt, c.t, cam, nuit);
      if (car.cri.vu) this.c.hud.placer(car.cri, car.x, car.y + 3.7, car.z, true);
      // à pied contre le car : on est repoussé hors de sa caisse
      if (c.aPied && c.ego && !c.geste) this.repousser(car, c.ego); // (pas pendant un geste : il mène le personnage)
      this.passagers(car, dt, c, cam);
    }
    this.sortir(dt, c);
    // ceux qui sont descendus d'un car : à pied, ils s'en vont (puis, hors de la vue, on les rend)
    for (let i = this.descendus.length - 1; i >= 0; i--) {
      const r = this.descendus[i], pa = r.pa, p = pa.p, d2 = (p.pos.x - cam.x) ** 2 + (p.pos.z - cam.z) ** 2;
      if (c.t > r.tFin && pa.ecrase <= 0 && !this.vu(p.pos.x, p.pos.z, 90)) {
        this.descendus.splice(i, 1); if (r.etq) r.etq.vu = false;
        if (r.genre === 'voyageur') this.rendre(r); else this.libererArrivant(r);
        continue;
      }
      const vis = d2 < 7225; if (p.m.groupe.visible !== vis) p.m.groupe.visible = vis;
      if (vis) this.c.passantVit(pa, dt, c.danger, c.ecraseur);
    }
    if (!pres) return;
    for (let k = 0; k < 2 && this.file.length; k++) this.file.shift()();
    const sup = ouvertQ(c.minutes, 'supermarche'), tab = ouvertQ(c.minutes, 'tabac'), mn = m % 60;
    this.n++;
    for (let gi = 0; gi < this.gens.length; gi++) {
      const g = this.gens[gi], p = g.p;
      if (g.etat === 'abord' || g.etat === 'descend') continue; // (dans le car, ou descendu d'un car : plus haut)
      let voulu;
      if (g.genre === 'habitant') voulu = m >= g.h0 && m < g.h1;
      else if (g.genre === 'client') voulu = sup && m >= 8 * 60 + 40;
      else if (g.genre === 'voyageur') voulu = this.voyageurVoulu(g, c.minutes);
      else if (g.genre === 'fumeur' || g.genre === 'lecteur') voulu = tab && (g.genre === 'lecteur' || mn % 20 < 11);
      else voulu = m >= 9 * 60 && m < 17 * 60 + 30;
      // ils arrivent et partent hors de la vue
      if (g.present !== voulu && !this.vu(p.pos.x, p.pos.z, 90)) { g.present = voulu; p.m.groupe.visible = voulu; if (voulu && g.t && g.t.nouvelleCible) g.t.nouvelleCible(); if (voulu && g.genre === 'voyageur' && !g.assis) p.placer(g.place.x, g.place.z, g.place.h); }
      if (!g.present) continue;
      // de près, à chaque image ; plus loin, une image sur trois ; au-delà de 85 m, ni dessiné ni animé (de la cour du
      // domaine, à 80 m et plus, ce n'était qu'une poignée de pixels dans la brume : 16 appels de dessin pour rien)
      const d2 = (p.pos.x - cam.x) ** 2 + (p.pos.z - cam.z) ** 2, vis = d2 < 7225;
      if (p.m.groupe.visible !== vis) p.m.groupe.visible = vis;
      g.dtA += dt;
      if (!vis && g.etat !== 'monte') continue;
      if (d2 > 3600 && (this.n + gi) % 3 && g.etat !== 'monte') continue;
      const dtg = Math.min(g.dtA, 0.25); g.dtA = 0; // (resté loin longtemps : pas un pas de géant d'un coup)
      const de = Math.hypot(c.ego.x - p.pos.x, c.ego.z - p.pos.z);
      if (g.genre === 'habitant' || g.genre === 'client') this.c.passantVit(g.t, dtg, c.danger, c.ecraseur);
      else if (g.genre === 'voyageur') this.majVoyageur(g, dtg, c, de);
      else {
        // assis sur un banc, au tabac : sur place ; ils regardent qui passe tout près, le téléphone de temps en temps
        g.t -= dtg; if (g.t < 0) { p.telephone = g.genre !== 'fumeur' && !p.telephone; g.t = p.telephone ? 5 + Math.random() * 6 : 10 + Math.random() * 16; }
        p.regard = c.aPied && de < 3.5 ? vQ.set(c.ego.x, 1.6 + (c.ego.y || 0), c.ego.z) : null;
        if (p.assis) p.sync(dtg, c.t); else { if (g.genre === 'lecteur') p.h = versAngle(p.h, g.place.h, dtg * 2); p.update(dtg, 0, 0, 0, false, LIBRE_Q, c.t); }
      }
      if (g.etq && g.etq.vu) this.c.hud.placer(g.etq, p.pos.x, (p.assis ? p.m.groupe.position.y + 0.34 : p.pos.y) + (p.assis ? 1.75 : 2.3), p.pos.z, true);
    }
  }
  // les passagers d'un car qui roule : ceux qui arrivent s'assoient quand il approche (il les perd s'il s'éloigne avant le
  // quai) ; au quai, portes ouvertes, ils descendent un à un, puis ceux qui attendaient vont à la porte ; dessinés de près
  passagers(car, dt, c, cam) {
    const d2 = (car.x - cam.x) ** 2 + (car.z - cam.z) ** 2, pres = d2 < 3600;
    if (car.etat === 'route' && car.s < car.C.iQuai - 4) {
      let n = 0; for (const a of this.arrivants) if (a.car === car && a.etat === 'abord') n++;
      if (d2 < 8100 && n < car.nArr) {
        let a = this.arrivants.find(x => x.etat === 'libre');
        if (!a && this.arrivants.length < 3) { a = { p: new Pieton(this.c.unPassant({}, this.rA, { canne: true })), genre: 'arrivant', etat: 'libre', car: null, pa: null, tFin: 0, etq: null }; this.c.scene.add(a.p.m.groupe); a.p.m.groupe.visible = false; this.arrivants.push(a); }
        if (a && car.assoir(a.p)) { a.car = car; a.etat = 'abord'; }
      } else if (d2 > 12100) for (const a of this.arrivants) if (a.car === car && a.etat === 'abord') this.libererArrivant(a);
    }
    if (car.etat === 'quai' && car.ouv > 0.9 && !car.fermer) {
      car.tSortie = (car.tSortie || 0) - dt;
      const a = this.arrivants.find(x => x.car === car && x.etat === 'abord');
      if (a) { if (car.tSortie <= 0) { car.tSortie = 0.9; this.descendre(a, car.x, car.z, car.h, false, SORTIES[Math.floor(this.rA() * SORTIES.length)], c.t); } }
      else if (this.vus) for (const g of this.gens) if (g.genre === 'voyageur' && !g.assis && g.etat === 'attend' && g.present) { g.etat = 'monte'; g.car = car; g.tMonte = 0.2 + g.k * 0.7; }
    }
    // ceux qui sont montés au quai B : le car loin (et le quai hors de la vue), ils y reviennent pour le prochain
    if (d2 > 14400 && car.etat !== 'quai') for (const g of this.gens) if (g.genre === 'voyageur' && g.etat === 'abord' && g.car === car && !this.vu(g.place.x, g.place.z, 100)) this.rendre(g);
    // dedans, de près : visibles (un appel de dessin chacun), animés une image sur deux
    for (let i = 0; i < car.places.length; i++) {
      const p = car.places[i];
      if (!p) continue;
      if (p.m.groupe.visible !== pres) p.m.groupe.visible = pres;
      if (pres && (this.n + i) % 2 === 0) p.sync(dt * 2, c.t);
    }
  }
  // le car emprunté : ses passagers descendent un à un (main.js a lancé la descente du conducteur)
  sortir(dt, c) {
    const S = this.sorties;
    if (!S) return;
    S.t -= dt;
    if (S.t > 0) return;
    const r = S.recs[S.k++];
    if (!r) { this.sorties = null; return; }
    S.t = S.wtf ? 0.35 : 0.8;
    const G = S.m.groupe, h = G.rotation.y;
    if (r.car) r.car.lever(r.p);
    // (ils s'en vont du côté de la porte : 4 m devant elle, dans un carré de 8 m)
    porteDehors(G.position.x, G.position.z, h, PD);
    const zx = PD.x - Math.cos(h) * 4, zz = PD.z + Math.sin(h) * 4;
    this.descendre(r, G.position.x, G.position.z, h, S.wtf, { x0: zx - 4, z0: zz - 4, x1: zx + 4, z1: zz + 4 }, c.t);
  }
  // qui attend le car : sur place (debout ou assis) ; le car arrivé, ceux qui sont debout vont à sa porte et y montent
  // (ils s'assoient dedans)
  majVoyageur(g, dt, c, de) {
    const p = g.p, car = g.car && g.car.etat === 'quai' ? g.car : this.car;
    if (g.assis) { p.regard = car.etat === 'route' && Math.hypot(car.x - p.pos.x, car.z - p.pos.z) < 60 ? vQ.set(car.x, 2, car.z) : null; p.sync(dt, c.t); return; }
    if (g.etat === 'monte' && g.car && g.car.etat !== 'quai') { g.etat = 'attend'; g.car = null; } // (parti sans lui)
    if (g.etat === 'monte' && g.car) {
      g.tMonte -= dt;
      if (g.tMonte > 0) { p.update(dt, 0, 0, 0, false, LIBRE_Q, c.t); return; }
      // la porte du car (à l'avant, à sa droite), puis la marche
      porteDehors(g.car.x, g.car.z, g.car.h, PD);
      const ex = PD.x - p.pos.x, ez = PD.z - p.pos.z, d = Math.hypot(ex, ez);
      if (d < 0.45) {
        if (g.car.assoir(p)) { g.etat = 'abord'; g.present = false; if (g.etq) g.etq.vu = false; }
        else { g.etat = 'attend'; g.car = null; }
        return;
      }
      p.telephone = false; p.update(dt, ex / d, ez / d, 1, false, LIBRE_Q, c.t, 1.2);
      return;
    }
    g.t -= dt; if (g.t < 0) { p.telephone = !p.telephone; g.t = p.telephone ? 6 + Math.random() * 8 : 8 + Math.random() * 10; }
    p.regard = car.etat === 'route' && Math.hypot(car.x - p.pos.x, car.z - p.pos.z) < 60 ? vQ.set(car.x, 2, car.z) : c.aPied && de < 3.5 ? vQ.set(c.ego.x, 1.6, c.ego.z) : null;
    p.update(dt, 0, 0, 0, false, LIBRE_Q, c.t);
  }
  // le personnage, à pied, ne traverse pas le car : repoussé hors de sa caisse (un rectangle de 12 x 2,55 m)
  repousser(car, e) {
    const ex = e.x - car.x, ez = e.z - car.z, lo = ex * car.ax + ez * car.az, la = ex * car.az - ez * car.ax, hl = CAR.L / 2 + 0.3, hw = CAR.W / 2 + 0.3;
    if (Math.abs(lo) > hl || Math.abs(la) > hw || autreEtage(e.x, e.z, e.y, car.y)) return; // (sur la colline, au-dessus du tunnel de la Garenne : il passe dessous)
    const dl = hl - Math.abs(lo), dw = hw - Math.abs(la);
    if (dw < dl) { const k = Math.sign(la) * dw; e.x += car.az * k; e.z -= car.ax * k; } else { const k = Math.sign(lo) * dl; e.x += car.ax * k; e.z += car.az * k; }
  }
  // les taches de contact ; vu(m, x, z) : main.js, ombrePerso
  taches(t, vu) {
    for (const car of this.cars) if (car.etat !== 'absent' && car.mesh.visible) t.poser(car.x, car.z, 1.45, 6.2, car.h, car.y);
    for (const r of this.descendus) { const p = r.pa.p; if (p.m.groupe.visible && vu(p.m, p.pos.x, p.pos.z)) t.poser(p.pos.x, p.pos.z, 0.4, 0.4, 0, p.pos.y); }
    if (!this.vus) return;
    for (const g of this.gens) {
      const p = g.p;
      if (!g.present || !p.m.groupe.visible || g.etat === 'abord' || g.etat === 'descend') continue;
      const x = p.assis ? p.m.groupe.position.x : p.pos.x, z = p.assis ? p.m.groupe.position.z : p.pos.z;
      if (vu(p.m, x, z)) t.poser(x, z, 0.4, 0.4, 0, p.assis ? p.m.groupe.position.y + 0.34 : p.pos.y);
    }
  }
}
