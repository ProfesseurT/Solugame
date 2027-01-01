// La cave coopérative des Coteaux de la Garenne (Teddy, 09/12/2026 : « tu vas créer une ferme derrière la zone d'habitation
// bien plus loin qui va gérer justement toutes ces parcelles. tu vas faire attention aux détails. » ; « coopérative, grande
// avec des cuves, et du matériel, qui fait aussi office de CUMA/ETA »). Au nord des Varennes, au fond du vallon, sur un
// plateau taillé dans la colline (relief.js : COOP, à plat à 20 m ; sa route, ROUTE_C, qui s'embranche sur la route du
// château et monte à flanc de coteau jusqu'au portail). Un nom inventé, rien qui imite une vraie coopérative.
//
// construireCooperative(K) (monde.js, après le tunnel) : le terrain de la grille fine du nord, la route (enrobé, lignes de
// rive, bas-côtés, balises, glissières sur les remblais, le raccord arrondi et le panneau à l'embranchement), le plateau
// (enrobé, béton, clôture de panneaux rigides, haie, portail coulissant), l'accueil (le totem, le pont-bascule et sa
// cabine de pesée, la borne, le feu ; le caveau de vente et sa vitrine, les bureaux et l'enseigne, le parking des
// visiteurs), le local d'embouteillage (son quai, ses lanières, les palettes filmées, la cage des bouteilles de gaz), la
// cuverie (béton et bardage, bandeau bordeaux, ses deux grandes portes, dedans ses cuves, leur passerelle, la pompe, les
// tuyaux, la paillasse), la réception de la vendange sous son auvent (deux trémies, le quai de l'opérateur et sa sondeuse,
// deux pressoirs pneumatiques, au repos en décembre, lavés), la forêt de cuves inox (trois rangs, chapeaux coniques, trous
// d'homme, vannes, tubes de niveau, ceintures de froid, numéros ; la tour d'escalier, la passerelle et ses garde-corps,
// les échelles à crinoline, le rack de tuyauterie, le groupe froid ; la cuvette de rétention), la CUMA (le hangar ouvert,
// son atelier : pont élévateur, établi, pneus, pièces ; le matériel en commun : machine à vendanger, enjambeur, tracteurs
// vignerons et leurs outils, prétailleuse, broyeur, rogneuse, pulvérisateurs, remorques à vendange), l'aire de lavage des
// pulvérisateurs et la récupération des effluents, la cuve de GNR et sa pompe, le bassin des eaux de lavage, le parking du
// personnel (ses voitures se prennent, comme toutes : main.js), l'éclairage de nuit ; les vignes des adhérents sur les
// coteaux autour (VIGNES_C, en instances, comme celles du monde). Les collisions, le réseau (une impasse : elle ne
// raccourcit rien), les toits pour la caméra, l'éclairage des intérieurs, la mini-carte.
//
// Légèreté : tout le décor est à lui (ni dans les quartiers lointains du monde, ni dans leur ombre) : de près, quatre
// maillages qui portent leur ombre (élagués par la passe d'ombre, monde.js : porteurs), les petits détails à part (lod.js),
// les intérieurs de près seulement ; de loin (au-delà de 190 m environ), une silhouette d'un seul appel de dessin ; les
// vignes des adhérents, de loin, deux appels (deux groupes de trois parcelles). Vu du bourg : la silhouette, la route, les
// sols, les deux groupes de vignes. Ce qui vit (Cooperative) n'est calculé qu'à moins de 140 m de la caméra ; plus loin,
// le portail et les palettes sont cachés.
import * as THREE from 'three';
import { B, C, S, toit, teinter, fusion, deplacer, tournerY, indexer, T, MAT, MAT_SOL, MAT_VITRINE, MAT_VITRE, lignesFil } from './modeles.js';
import { Atelier, bloc, barre, figer, pneuAgricole, voiture, electrique, roues, eclairage, fixe } from './engins.js';
import { enjambeur, deplierEnjambeur } from './enjambeur.js';
import { chariot, transpalette, TRANSPALETTE, asseoir } from './remorque.js';
import { COOP, ROUTE_C, VIGNES_C, NORD, GRILLE_N, JC, ROUTE, DEMI, dalle, sol, terrain, procheRoute, reserve, COTEAU, aHameau } from './relief.js';
import { hache, hasard, borne, angle, versAngle, ouvertLe } from './outils.js';
import { perso } from './perso.js';
import { Pieton } from './pieton.js';
import { son } from './audio.js';
import { COOPERATIVE, CUMA as MACHINES_T } from './textes.js';
import { lod } from './lod.js';
import { renversable, lier } from './mobilier.js'; // (les balises et les panneaux qu'on renverse ; rangés après les autres : COOP)

const Y = COOP.y;
const ENR = '#4f5158', LIGNE = '#ece6d4', GRAV = '#cfc1a0', BETON = '#a9a399', DALLE_B = '#8f8a80', INOX = '#a3aab2', INOX2 = '#757c85';
const BARD = '#d6d3ca', NERV = '#c2bfb6', TOLE = '#8a9098', SOUS_TOLE = '#9aa0a6', BORDEAUX = '#7a2232', ANTH = '#3b3f46', GALVA = '#9aa0a6';
const JAUNE = '#e0b12a', NOIR = '#2b2b30', ROUGE = '#b8442e', BLANC = '#e9ecef', VITRE = '#2d3846', LAMPE = '#ffe1a0', GRILLAGE = '#3c3f45';
const EAU = '#8f877a', VERT = '#4a6b3a', ORANGE = '#d9772b', BOIS = '#a97b4f', ENDUIT = '#efe7d6', PIERRE = '#e3dac6', CARTON = '#c9a87a';
const POLY = '#efe6cc', BLOC = '#cdd0d3', NEON = '#eef0f2', PNEU = '#26262a', HAIE = '#4f6b38';
// le plan (x de 104 à 188, z de -346 à -266 ; nord = -z)
const HG = { x0: 105, x1: 121, z0: -345, z1: -309, hAv: 7.5, hAr: 6.2, at: -333 };   // le hangar de la CUMA (l'atelier : z0..at)
const CV = { x0: 156, x1: 187, z0: -322, z1: -298, h: 10, pS: [166, 174], pO: [-314, -306], hp: 6 }; // la cuverie
const RC = { x0: 138, x1: 156, z0: -322, z1: -302 };                                  // la réception de la vendange (l'auvent)
const EMB = { x0: 160, x1: 187, z0: -290, z1: -270, h: 7 };                           // l'embouteillage
const CAV = { x0: 128, x1: 140, z0: -282, z1: -268, h: 4.4 };                         // le caveau de vente
const BUR = { x0: 140, x1: 156, z0: -282, z1: -268, h: 7.4 };                         // les bureaux
const PB = { x0: 110, x1: 126, z0: -282.3, z1: -279.1 };                              // le pont-bascule
const LAV = { x0: 105, x1: 118, z0: -306, z1: -293 };                                 // l'aire de lavage
const GNR = { x0: 118.6, x1: 121.4, z0: -306.2, z1: -301.0 };                         // la cuve de GNR (à côté de l'aire de lavage)
const BAS = { x0: 129.5, x1: 137.4, z0: -345, z1: -337.6 };                           // le bassin des eaux de lavage
const RANGS = [{ z: -341, r: 2.3, h: 12 }, { z: -334, r: 2.2, h: 12 }, { z: -327.5, r: 2.0, h: 8.5 }];
const COLS = [144, 149.6, 155.2, 160.8, 166.4, 172, 177.6, 183.2];
const W1 = { x0: 135.4, x1: 186, z0: -338.1, z1: -336.9, y: 12.9 };                  // la passerelle des cuves
const TOUR = { xo: 135.9, xe: 137.3, zs: -330.6, zn: -335.0 };                        // la tour d'escalier (ses deux voies)
const STOCK = [176.8, 178.4, 180.0, 181.6, 183.2];                                    // les places des palettes prêtes à partir (le chariot)
const GATE = { x: 104.5, z0: -283.2, z1: -272.8 };
export const COOP_PLAN = { HG, CV, RC, EMB, CAV, BUR, PB, LAV, GNR, BAS, RANGS, COLS, W1, TOUR, GATE, STOCK };

/* ---------------------------------------------------------------- les panneaux (l'atlas des enseignes, monde.js) */
const texte = (c, t, x, y, px, coul = '#1d1d1d', poids = 'bold', align = 'center') => { c.fillStyle = coul; c.font = `${poids} ${px}px Arial, sans-serif`; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(t, x, y); };
// le logo (inventé) : une grappe de grains ronds et sa feuille, bordeaux et vert
const grappe = (c, x, y, k) => {
  c.fillStyle = '#4f7a3a'; c.beginPath(); c.ellipse(x + 7 * k, y - 11 * k, 9 * k, 5 * k, -0.5, 0, 7); c.fill();
  c.fillStyle = '#7a2232';
  for (const [i, j] of [[-2, 0], [0, 0], [2, 0], [-1, 1.7], [1, 1.7], [0, 3.4], [-3, -0.2], [3, -0.2]]) { c.beginPath(); c.arc(x + i * 3.6 * k, y + j * 3.4 * k, 3.4 * k, 0, 7); c.fill(); }
};
const ENSEIGNE = (c, W, H) => {
  const k = W / 1024; c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, W, H);
  grappe(c, 34 * k, 22 * k, 1.6 * k);
  texte(c, 'CAVE COOPÉRATIVE DES COTEAUX DE LA GARENNE', W / 2 + 24 * k, H / 2 + 1, 30 * k, '#7a2232');
};
const VIGNERONS = (c, W, H) => { const k = W / 512; c.clearRect(0, 0, W, H); grappe(c, 22 * k, 22 * k, 1.4 * k); texte(c, 'LES VIGNERONS DE LA GARENNE', W / 2 + 18 * k, H / 2, 25 * k, '#7a2232'); };
const CUMA = (c, W, H) => { const k = W / 512; c.fillStyle = '#b8442e'; c.fillRect(0, 0, W, H); texte(c, 'CUMA DE LA GARENNE  ·  TRAVAUX AGRICOLES', W / 2, H / 2, 22 * k, '#fff'); };
const TOTEM = (c, W, H) => {
  const k = W / 160; c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, W, H); c.fillStyle = '#7a2232'; c.fillRect(0, 0, W, 92 * k);
  grappe(c, W / 2, 34 * k, 2.2 * k);
  texte(c, 'Cave coopérative', W / 2, 68 * k, 15 * k, '#fff'); texte(c, 'des Coteaux de la Garenne', W / 2, 83 * k, 11 * k, '#f4f1ea', 'normal');
  const L = [['Caveau', 'dégustation, vente'], ['Accueil', 'bureaux'], ['Réception', 'vendange, pesée'], ['CUMA', 'travaux agricoles']];
  L.forEach(([a, b], i) => { const y = 116 * k + i * 50 * k; c.fillStyle = '#d9d2c3'; c.fillRect(10 * k, y + 32 * k, W - 20 * k, 1.5 * k); texte(c, a, 14 * k, y + 6 * k, 15 * k, '#1d1d1d', 'bold', 'left'); texte(c, b, 14 * k, y + 22 * k, 11 * k, '#55575f', 'normal', 'left'); texte(c, '→', W - 18 * k, y + 12 * k, 18 * k, '#7a2232'); });
};
const PESEE = (c, W, H) => { c.fillStyle = '#1f4e8c'; c.fillRect(0, 0, W, H); texte(c, 'PESÉE', W / 2, H / 2, H * 0.62, '#fff'); };
const CAVEAU = (c, W, H) => { c.fillStyle = '#3b3f46'; c.fillRect(0, 0, W, H); grappe(c, 24 * W / 256, H / 2 + 4 * W / 256, 0.9 * W / 256); texte(c, 'CAVEAU  ·  DÉGUSTATION  ·  VENTE', W / 2 + 12 * W / 256, H / 2, H * 0.36, '#f4f1ea'); };
const EMBOUT = (c, W, H) => { c.fillStyle = '#3b3f46'; c.fillRect(0, 0, W, H); texte(c, 'EMBOUTEILLAGE  ·  EXPÉDITIONS', W / 2, H / 2, H * 0.5, '#f4f1ea'); };
const QUAI = n => (c, W, H) => { c.fillStyle = '#e0b12a'; c.fillRect(0, 0, W, H); texte(c, 'QUAI ' + n, W / 2, H / 2, H * 0.6); };
const ROND = (fond, bord, t) => (c, W, H) => { c.clearRect(0, 0, W, H); c.beginPath(); c.arc(W / 2, H / 2, W / 2 - 1, 0, 7); c.fillStyle = bord; c.fill(); c.beginPath(); c.arc(W / 2, H / 2, W * 0.4, 0, 7); c.fillStyle = fond; c.fill(); texte(c, t, W / 2, H / 2 + 1, W * 0.36); };
const V10 = ROND('#fff', '#c8202a', '10');
const AFFICHE = (titre, lignes, coul) => (c, W, H) => {
  const k = W / 160; c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.fillStyle = coul; c.fillRect(0, 0, W, 30 * k);
  texte(c, titre, W / 2, 15 * k, 13 * k, '#fff'); lignes.forEach((l, i) => texte(c, l, W / 2, (44 + i * 15) * k, 10.5 * k, '#1d1d1d', 'normal'));
};
const EPI = AFFICHE('ZONE DE TRAVAIL', ['Accès réservé au personnel', 'Chaussures de sécurité', 'et gilet obligatoires'], '#1f4e8c');
const LAVAGE = AFFICHE('AIRE DE LAVAGE', ['Pulvérisateurs : rinçage ici', 'Effluents vers la cuve', 'de récupération'], '#2f6b3a');
const GAZ = AFFICHE('GAZ SOUS PRESSION', ['Bouteilles attachées', 'Ne pas fumer'], '#c8202a');
const GNR_P = AFFICHE('GNR', ['Gazole non routier', 'Moteur arrêté, ne pas fumer'], '#2f6b3a');
const BASSIN = AFFICHE('EAUX DE LAVAGE', ['Bassin de décantation', 'Danger, eau profonde'], '#c8202a');
const CO2 = AFFICHE('ATTENTION CO2', ['Aérer avant d\'entrer', 'dans une cuve'], '#c8202a');
// la direction, sur la route du château : une flèche blanche cerclée de noir (comme tunnel.js), vers la gauche ou la droite
const DIR = gauche => (c, W, H) => {
  const k = W / 256; c.save(); if (!gauche) { c.translate(W, 0); c.scale(-1, 1); }
  c.fillStyle = '#fff'; c.beginPath(); c.moveTo(1.5, H / 2); c.lineTo(H / 2, 1.5); c.lineTo(W - 1.5, 1.5); c.lineTo(W - 1.5, H - 1.5); c.lineTo(H / 2, H - 1.5); c.closePath(); c.fill();
  c.strokeStyle = '#1d1d1d'; c.lineWidth = 3 * k; c.stroke(); c.restore();
  texte(c, 'Cave coopérative · CUMA', W / 2 + (gauche ? 8 : -8) * k, H / 2 + 1 * k, 19 * k);
};
const DIR_G = DIR(true), DIR_D = DIR(false);
// les numéros des cuves : une bande de 24 cases (chaque cuve en montre une : Atlas.copie)
const NUMEROS = (c, W, H) => { const w = W / 24; for (let i = 0; i < 24; i++) { c.fillStyle = '#f2f2ee'; c.fillRect(i * w + 2, 2, w - 4, H - 4); texte(c, String(i + 1), i * w + w / 2, H / 2 + 1, H * 0.62); } };
// la vitrine du caveau, dedans (peinte, éclairée : Atlas, lumineux) : des casiers de bouteilles, le comptoir, les fûts
const VITRINE = (c, W, H) => {
  const k = W / 256; c.fillStyle = '#e8dcc4'; c.fillRect(0, 0, W, H); c.fillStyle = '#d9c7a4'; c.fillRect(0, H * 0.72, W, H * 0.28);
  for (let i = 0; i < 4; i++) {
    const x = 8 * k + i * 62 * k; c.fillStyle = '#7a5838'; c.fillRect(x, 10 * k, 52 * k, 78 * k);
    for (let r = 0; r < 5; r++) for (let j = 0; j < 6; j++) { c.fillStyle = (i + r + j) % 3 ? '#2c3a22' : (i % 2 ? '#d8c48a' : '#5a1626'); c.fillRect(x + 3 * k + j * 8.2 * k, 14 * k + r * 14.5 * k, 6 * k, 11 * k); }
  }
  c.fillStyle = '#6b4a30'; c.fillRect(70 * k, 86 * k, 110 * k, 26 * k); c.fillStyle = '#8a6a48'; c.fillRect(66 * k, 84 * k, 118 * k, 5 * k);
  for (const x of [20, 228]) { c.fillStyle = '#6e4227'; c.beginPath(); c.ellipse(x * k, 104 * k, 15 * k, 18 * k, 0, 0, 7); c.fill(); c.fillStyle = '#3a3a3e'; c.fillRect((x - 15) * k, 96 * k, 30 * k, 2.5 * k); c.fillRect((x - 15) * k, 110 * k, 30 * k, 2.5 * k); }
  c.fillStyle = 'rgba(255,240,200,0.25)'; c.fillRect(0, 0, W, 8 * k);
};

/* ---------------------------------------------------------------- la construction */
export function* construireCooperative(K) {
  const { scene, contact, atlas, plan, col, plusTard, interieurs, vignes, porteurs, porteur, planter, PAL, ORDRE } = K;
  const rr = hasard(90127); // (son propre tirage au sort : rien ne bouge ailleurs)
  // les morceaux : LOTS, le décor qui porte son ombre (par lot : un maillage chacun) ; DET, les petits détails (de près,
  // lod.js) ; INT, les intérieurs (de près) ; SURF, les surfaces (sans ombre portée) ; TRANS, ce qu'on voit au travers
  // (grillage, lanières, vitrine) ; GAR, les voitures garées (leurs triangles notés : on les prend)
  const LOTS = { route: [], accueil: [], cave: [], cuma: [] }, DET = [], INT = [], SURF = [], TRANS = [], GAR = [], VIT = [];
  const boites = [], boitesO = [], arbres = [], garees = [];
  let L = LOTS.accueil;
  const ATS = new Map(), atDe = l => { let a = ATS.get(l); if (!a) ATS.set(l, a = new Atelier()); return a; };
  // une boîte, un cylindre (y : au-dessus du plateau) dans la liste l (le lot courant par défaut)
  const b = (w, h, d, c, x, y, z, ry = 0, l = L) => { const g = B(w, h, d, c, x, Y + y, z, ry); l.push(g); return g; };
  const cy = (rh, rb, h, c, x, y, z, seg = 12, axe = 'y', l = L, bouts = 3, ry = 0) => { const g = C(rh, rb, h, seg, c, x, Y + y, z, axe, ry, bouts); l.push(g); return g; };
  // une barre de (x0, y0, z0) à (x1, y1, z1), demi-côté r
  const tube = (a, c2, r, coul, l = L) => barre(atDe(l), [a[0], Y + a[1], a[2]], [c2[0], Y + c2[1], c2[2]], r, coul, 0);
  // une boîte allongée de (x0, z0) à (x1, z1), section w x h, son milieu à y
  const long = (x0, z0, x1, z1, w, h, y, c, l = L) => { const lx = x1 - x0, lz = z1 - z0; return b(w, h, Math.hypot(lx, lz), c, (x0 + x1) / 2, y, (z0 + z1) / 2, Math.atan2(lx, lz), l); };
  // un garde-corps droit : lisse, sous-lisse, plinthe, montants tous les 1,5 m environ
  const gardeCorps = (x0, z0, x1, z1, y, l = DET, h = 1.1, c = GALVA) => {
    long(x0, z0, x1, z1, 0.05, 0.05, y + h, c, l); long(x0, z0, x1, z1, 0.035, 0.035, y + h * 0.52, c, l); long(x0, z0, x1, z1, 0.012, 0.12, y + 0.07, c, l);
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.5));
    for (let k = 0; k <= n; k++) b(0.045, h, 0.045, c, x0 + (x1 - x0) * k / n, y + h / 2, z0 + (z1 - z0) * k / n, 0, l);
  };
  // un renversable de la coopérative (12/12/2026 : « les bornes et les panneaux qui vont jusqu'à la CUMA sautent pas ») :
  // rangé au registre après tous ceux d'avant (mobilier.js : rang), les numéros des parties enregistrées ne bougent pas
  const coop = it => { it.rang = 2; return it; };
  const boite = (x0, z0, x1, z1, haut = true, h = 0) => boites.push([Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1), haut, h]); // (h : on l'enjambe, saut.js)
  // une plaque de l'atlas (face vers rot), à y au-dessus du plateau
  const panneau = (W, H, dessin, w, h, x, y, z, rot, lumineux = false) => atlas.poser(W, H, dessin, w, h, x, Y + y, z, rot, lumineux);
  // un panneau sur son poteau (galvanisé, du sol au bas de la plaque ; le poteau en xp), renversable (mobilier.js), sa boîte
  // posée plus tard (le dos de la plaque, nu : celui du panneau lui-même)
  const panneauPoteau = (W, H, dessin, w, h, x, y, z, rot, xp) => {
    const it = coop(renversable('panneau', xp, z));
    panneau(W, H, dessin, w, h, x, y, z, rot); it.face(atlas.dernier);
    const yp = y + h / 2 - 0.05;
    L.push(...it.geos(B(0.04, yp, 0.04, GALVA, xp, Y + yp / 2, z), B(0.03, h * 0.96, w * 0.96, '#8d9196', x - Math.sin(rot) * 0.02, Y + y, z)));
    boitesO.push(it.differee([xp, z, 0.15, 0.15, 0]));
  };
  // une dalle de sol posée sur le plateau (son dessus à Y + dy : relief.js, dalle ; pieds et roues s'y posent)
  const sole = (x0, z0, x1, z1, c, dy = 0.045, l = SURF) => { l.push(B(x1 - x0, 0.06, z1 - z0, c, (x0 + x1) / 2, Y + dy - 0.03, (z0 + z1) / 2)); dalle([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], Y + dy); };
  const ombreSol = (x0, z0, x1, z1, l = 0.9, a = 0.5) => contact.jupe(x0, z0, x1, z1, l, a, Y + 0.08);
  // FLAQUES : les flaques de lumière de la nuit [x, z, r] (monde.js : flaquesNuit) ; CUVES : les cuves de la cour ; NUM :
  // la case de l'atlas des numéros des cuves
  const FLAQUES = [], CUVES = [], NUM = { k: null }, PALISSAGE = [], CHEMIN_V = {}, v0 = new THREE.Vector3();
  /* Une cuve inox (x, z, rayon r, haute de h jusqu'à l'épaule ; f : le côté de sa porte et de ses vannes, comme un cap) :
     la virole et ses soudures, le chapeau conique et son trou d'homme du haut, deux ceintures de froid (l'eau glacée y
     passe), la porte ovale du bas et son cadre, la vanne de vidange et celle de soutirage (leurs papillons), le tube de
     niveau, le robinet de dégustation, le thermomètre, la plaque et le numéro peint (avecNum : celles de la cour) ; les
     grandes sur un socle de béton, les petites (dedans) sur leurs pieds */
  const cuve = (x, z, r, h, f, l, avecNum) => {
    const sf = Math.sin(f), cf = Math.cos(f), haute = h >= 8, y0 = haute ? 0.35 : 0.55, ch = r * 0.36;
    const P = (d, y, lat = 0) => [x + sf * d + cf * lat, y, z + cf * d - sf * lat]; // (d : vers f ; lat : sur le côté)
    if (haute) cy(r + 0.12, r + 0.18, y0, BETON, x, y0 / 2, z, 16, 'y', l, 1);
    else for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; b(0.1, y0 + 0.1, 0.1, INOX2, x + Math.sin(a) * r * 0.72, (y0 + 0.1) / 2, z + Math.cos(a) * r * 0.72, a, l); }
    cy(r, r, h - y0, INOX, x, (y0 + h) / 2, z, 20, 'y', l, 2);
    cy(0.3, r, ch, INOX, x, h + ch / 2, z, 20, 'y', l, 0);
    cy(0.3, 0.3, 0.16, INOX2, x, h + ch + 0.08, z, 12, 'y', l, 1); cy(0.33, 0.33, 0.04, INOX2, x, h + ch + 0.17, z, 12, 'y', DET, 1);
    for (const yc of [h * 0.34, h * 0.72]) cy(r + 0.035, r + 0.035, 0.55, INOX2, x, yc, z, 20, 'y', l, 0);
    for (let y = y0 + 1.6; y < h - 0.5; y += 1.6) cy(r + 0.008, r + 0.008, 0.025, '#8e959d', x, y, z, 20, 'y', DET, 0);
    // la porte ovale du bas, son cadre, ses deux bras ; les vannes et leurs papillons ; le tube de niveau, le robinet
    const [px, py, pz] = P(r + 0.03, y0 + 0.75); b(0.5, 0.72, 0.06, INOX2, px, py, pz, f, l); b(0.6, 0.82, 0.03, '#c9ccd1', ...P(r + 0.005, y0 + 0.75), f, DET);
    for (const s2 of [-1, 1]) b(0.04, 0.04, 0.12, '#5d626a', ...P(r + 0.09, y0 + 0.75 + s2 * 0.2, 0.22), f, DET);
    for (const [yv, lat] of [[y0 + 0.18, -0.45], [y0 + 0.5, 0.48]]) {
      const [vx, vy, vz] = P(r + 0.14, yv, lat);
      l.push(C(0.055, 0.055, 0.3, 8, INOX2, vx, Y + vy, vz, 'z', f, 2)); cy(0.09, 0.09, 0.05, '#c9ccd1', ...P(r + 0.16, yv, lat), 10, 'z', DET, 3, f);
      b(0.28, 0.025, 0.04, ROUGE, ...P(r + 0.2, yv + 0.1, lat), f, DET);
    }
    { const [tx, , tz] = P(r + 0.07, 0, 0.75); cy(0.022, 0.022, h - y0 - 1.0, '#e6eaee', tx, (y0 + 0.4 + h - 0.6) / 2, tz, 6, 'y', DET); }
    b(0.05, 0.05, 0.14, '#c9ccd1', ...P(r + 0.07, y0 + 1.25, -0.2), f, DET);
    cy(0.05, 0.05, 0.04, '#e6eaee', ...P(r + 0.03, h * 0.5, -0.5), 8, 'z', DET, 1, f);
    if (avecNum) {
      const i = CUVES.length, [nx, ny, nz] = P(r + 0.02, 2.4);
      b(0.46, 0.36, 0.015, '#2f3540', nx, ny, nz, f, DET);
      atlas.copie(NUM.k, new THREE.PlaneGeometry(0.4, 0.3).rotateY(f).translate(nx + sf * 0.012, Y + ny, nz + cf * 0.012), i / 24, (i + 1) / 24);
    }
    // (sa boîte : deux carrés, l'un tourné d'un huitième de tour, font un octogone autour du fût ; elle compte pour la caméra)
    const a = r * 0.93; boite(x - a, z - a, x + a, z + a); boitesO.push([x, z, 2 * a, 2 * a, Math.PI / 4]);
    return { x, z, r, h, f };
  };
  /* Une échelle droite contre une cuve (en (x, z), f : vers où l'on tourne le dos en montant), de y0 à y1 : deux montants,
     les barreaux ; cage : la crinoline (des arceaux tous les 0,9 m à partir de 2,3 m, cinq filants) */
  const echelle = (x, z, f, y0, y1, cage) => {
    const sf = Math.sin(f), cf = Math.cos(f), lx = cf * 0.22, lz = -sf * 0.22;
    for (const s2 of [-1, 1]) b(0.05, y1 - y0 + 1.0, 0.05, GALVA, x + lx * s2, (y0 + y1 + 1.0) / 2, z + lz * s2, f);
    for (let y = y0 + 0.28; y < y1; y += 0.28) b(0.44, 0.025, 0.025, GALVA, x, y, z, f, DET);
    if (!cage) return;
    const R2 = 0.36, cx = x + sf * R2, cz = z + cf * R2;
    for (let y = y0 + 2.3; y <= y1 + 1.0; y += 0.9) for (let k = 0; k < 8; k++) {
      const a0 = f - Math.PI / 2 + k / 8 * Math.PI, a1 = f - Math.PI / 2 + (k + 1) / 8 * Math.PI;
      long(cx + Math.sin(a0) * R2, cz + Math.cos(a0) * R2, cx + Math.sin(a1) * R2, cz + Math.cos(a1) * R2, 0.035, 0.035, y, GALVA, DET);
    }
    for (let k = 0; k <= 4; k++) { const a = f - Math.PI / 2 + k / 4 * Math.PI; b(0.03, y1 + 1.0 - y0 - 2.3, 0.03, GALVA, cx + Math.sin(a) * R2, (y0 + 2.3 + y1 + 1.0) / 2, cz + Math.cos(a) * R2, 0, DET); }
  };
  // une ombre de contact qui suit la pente : le pied d'un rang de vigne des adhérents (contact.bande, sur le terrain)
  yield;
  const contactPente = (x, z0, z1) => {
    for (let z = z0; z < z1 - 0.01; z += 3) {
      const zb = Math.min(z1, z + 3), y = (xx, zz) => terrain(xx, zz) + 0.04;
      for (const s2 of [-1, 1]) {
        const xo = x + s2 * 0.85;
        contact.p.push(xo, y(xo, z), z, x, y(x, z), z, xo, y(xo, zb), zb, x, y(x, z), z, x, y(x, zb), zb, xo, y(xo, zb), zb);
        contact.a.push(0, 0.2, 0, 0.2, 0.2, 0);
      }
    }
  };

  const TERRAIN_N = terrainNord(scene, ORDRE);

  /* -- la route : de l'embranchement sur la route du château au portail ; un ruban sur le terrain (un point par mètre) */
  yield;
  const R = ROUTE_C, n = R.n;
  const tan = i => { const a = Math.max(0, i - 2), c2 = Math.min(n - 1, i + 2), dx = R.x[c2] - R.x[a], dz = R.z[c2] - R.z[a], l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l]; };
  const aDroite = (i, w) => { const [tx, tz] = tan(i); return [R.x[i] - tz * w, R.z[i] + tx * w]; };
  // (le départ : hors de la chaussée et du bas-côté de la route du château ; les 6 premiers mètres s'évasent en arrondi)
  let i0 = 0;
  while (i0 < 30 && procheRoute(R.x[i0], R.z[i0], 12).d < DEMI + 0.5) i0++;
  const RA = 6, evase = i => { const t = i - i0; return t >= RA ? 0 : RA - Math.sqrt(Math.max(0, RA * RA - (RA - t) * (RA - t))); };
  const iFin = n - 1;
  {
    const P = [], Lg = [], Ld = [], Gg = [], Gd = [];
    // une section en travers de la route : au point i, ou (f) entre i - 1 et i ; pt(w, dy) : à w de l'axe, dy au-dessus
    // du terrain
    const section = (i, f = 1) => {
      const [tx, tz] = tan(i), x = R.x[i - 1 < 0 ? 0 : i - 1] + (R.x[i] - R.x[i - 1 < 0 ? 0 : i - 1]) * f, z = R.z[i - 1 < 0 ? 0 : i - 1] + (R.z[i] - R.z[i - 1 < 0 ? 0 : i - 1]) * f;
      return (w, dy) => { const X = x - tz * w, Z = z + tx * w; return [X, terrain(X, Z) + dy, Z]; };
    };
    // (le départ au bord même de l'enrobé de la route du château, 5 cm dessus : il commençait au premier mètre hors de son
    // bas-côté, jusqu'à 45 cm d'herbe entre les deux ; l'arrondi coupé en largeurs d'1,5 m au plus : son terrain, le talus
    // de la route du château, n'est pas plan et perçait l'enrobé ; 09/12/2026)
    const dA = i0 > 0 ? procheRoute(R.x[i0 - 1], R.z[i0 - 1], 12).d : 0, dB = procheRoute(R.x[i0], R.z[i0], 12).d;
    const SEC = [{ p: section(i0, i0 > 0 && dB > dA ? Math.min(1, Math.max(-1.5, (DEMI - 0.05 - dA) / (dB - dA))) : 1), e: RA, i: i0 }];
    for (let i = i0; i <= iFin; i++) SEC.push({ p: section(i, 1), e: evase(i), i });
    // la chaussée (évasée au départ). Chaque section a ses sommets en travers (deux, ou d'1,5 m au plus d'écart dans
    // l'arrondi), partagés par les deux travées qui s'y touchent et cousus à ceux de la suivante sans sommet posé au milieu
    // d'un bord (sinon, une marche d'un ou deux centimètres et l'herbe vue par la fente)
    const V = SEC.map(({ p, e }) => { const m = e ? Math.ceil((DEMI + e) / 0.75) : 1; return Array.from({ length: m + 1 }, (_, k) => p(-DEMI - e + k / m * 2 * (DEMI + e), 0.045)); });
    for (let s = 0; s < SEC.length - 1; s++) {
      const A = V[s], Bv = V[s + 1], na = A.length - 1, nb = Bv.length - 1;
      for (let ka = 0, kb = 0; ka < na || kb < nb;) {
        if (kb === nb || (ka < na && (ka + 1) / na <= (kb + 1) / nb)) { P.push([A[ka], A[ka + 1], Bv[kb]]); ka++; } else { P.push([A[ka], Bv[kb + 1], Bv[kb]]); kb++; }
      }
    }
    // (relevée là où le terrain passerait au-dessus : chaque triangle au moins 2 cm au-dessus de `terrain` en tout point,
    // ses trois sommets d'autant ; dans l'arrondi, entre le talus de la route du château et le plat du départ, le terrain
    // n'est pas plan et perçait l'enrobé de 6 cm)
    for (const [u, v, w] of P) {
      let lev = 0;
      for (let a = 0; a <= 8; a++) for (let b = 0; a + b <= 8; b++) { const c = 8 - a - b, x = (u[0] * a + v[0] * b + w[0] * c) / 8, z = (u[2] * a + v[2] * b + w[2] * c) / 8; lev = Math.max(lev, terrain(x, z) + 0.02 - (u[1] * a + v[1] * b + w[1] * c) / 8); }
      if (lev > 0) for (const q of [u, v, w]) q[1] += lev;
    }
    // l'enrobé sur une section, à w de l'axe (dy au-dessus) : pour les lignes, les bas-côtés, le cédez-le-passage
    const surS = (s, w, dy) => { const Q = V[s], e = SEC[s].e, m = Q.length - 1, q = SEC[s].p(w, 0), u = Math.min(m, Math.max(0, (w + DEMI + e) / (2 * (DEMI + e)) * m)), k = Math.min(m - 1, Math.floor(u)); q[1] = Q[k][1] + (Q[k + 1][1] - Q[k][1]) * (u - k) + dy; return q; };
    // les lignes de rive (à 20 cm du bord), les bas-côtés en gravier (contre l'enrobé, 1 cm dessous)
    for (let s = 0; s < SEC.length - 1; s++) {
      const { p: a, e: e0, i } = SEC[s], { p: b, e: e1 } = SEC[s + 1], A = V[s], Bv = V[s + 1], dn = q => [q[0], q[1] - 0.01, q[2]];
      if (!e0 && i < iFin - 7) { Lg.push([surS(s, -DEMI + 0.2, 0.005), surS(s, -DEMI + 0.34, 0.005), surS(s + 1, -DEMI + 0.34, 0.005), surS(s + 1, -DEMI + 0.2, 0.005)]); Ld.push([surS(s, DEMI - 0.34, 0.005), surS(s, DEMI - 0.2, 0.005), surS(s + 1, DEMI - 0.2, 0.005), surS(s + 1, DEMI - 0.34, 0.005)]); }
      if (i < iFin - 5) { Gg.push([a(-DEMI - e0 - 0.55, 0.035), dn(A[0]), dn(Bv[0]), b(-DEMI - e1 - 0.55, 0.035)]); Gd.push([dn(A[A.length - 1]), a(DEMI + e0 + 0.55, 0.035), b(DEMI + e1 + 0.55, 0.035), dn(Bv[Bv.length - 1])]); }
    }
    const at = atDe(SURF);
    for (const t of P) at.tri(t[0], t[1], t[2], ENR, T.enrobe, [0, 1, 0]);
    for (const [Q, c] of [[Lg, LIGNE], [Ld, LIGNE], [Gg, GRAV], [Gd, GRAV]]) for (const q of Q) at.quad(q[0], q[1], q[2], q[3], c, c === LIGNE ? T.peinture : T.gravier, [0, 1, 0]);
    // le cédez-le-passage peint, en arrivant sur la route du château (sur la section du point i0 + 1)
    for (let k = 0; k < 5; k++) { const [x, y, z] = surS(2, -DEMI + 0.6 + k * 0.5, 0.007); at.quad([x - 0.2, y, z - 0.12], [x + 0.2, y, z - 0.12], [x + 0.2, y, z + 0.12], [x - 0.2, y, z + 0.12], LIGNE, T.peinture, [0, 1, 0]); }
    plan.push({ t: 'l', pts: Array.from({ length: Math.ceil(n / 4) }, (_, k) => [R.x[Math.min(n - 1, k * 4)], R.z[Math.min(n - 1, k * 4)]]), c: '#8b857b', w: 6 });
  }
  // les balises (tous les 28 m, en quinconce), les glissières là où la route est en remblai (le terrain d'origine plus de
  // 1,6 m sous la chaussée, à 9 m), les arbres du talus côté colline
  {
    L = LOTS.route;
    const remblai = (i, s) => { const [x, z] = aDroite(i, s * 9); return R.y[i] - terrain(x, z) > 1.6; };
    for (let i = i0 + 24; i < iFin - 10; i += 14) {
      const s = (Math.floor(i / 14) % 2) ? 1 : -1, [x, z] = aDroite(i, s * (DEMI + 1.0)), y = terrain(x, z), [tx, tz] = tan(i), cap = Math.atan2(tx, tz);
      if (remblai(i, s)) continue;
      const it = coop(renversable('balise', x, z)); // (renversable : mobilier.js ; sa boîte reliée quand elle est posée, plusTard)
      L.push(...it.geos(B(0.14, 1.0, 0.14, '#f1ece2', x, y + 0.5, z, cap), B(0.15, 0.2, 0.15, NOIR, x, y + 0.78, z, cap), teinter(B(0.05, 0.12, 0.16, s > 0 ? '#ffb347' : '#f4f4f2', x, y + 0.86, z, cap), s > 0 ? '#ffb347' : '#f4f4f2', T.lampe)));
      boitesO.push(it.differee([x, z, 0.2, 0.2, cap]));
    }
    for (const s of [-1, 1]) {
      let debut = -1;
      for (let i = i0 + 8; i <= iFin - 8; i++) {
        const r = i < iFin - 8 && remblai(i, s);
        if (r && debut < 0) debut = i;
        if ((!r || i === iFin - 8) && debut >= 0) {
          if (i - debut > 8) {
            // la glissière : des poteaux tous les 2 m, la lisse ondulée (de 2 m en 2 m, sur le terrain)
            for (let k = debut; k < i; k += 2) {
              const [x0, z0] = aDroite(k, s * (DEMI + 1.25)), [x1, z1] = aDroite(Math.min(i, k + 2), s * (DEMI + 1.25)), y0 = terrain(x0, z0), y1 = terrain(x1, z1);
              L.push(B(0.1, 0.75, 0.06, GALVA, x0, y0 + 0.375, z0, Math.atan2(x1 - x0, z1 - z0)));
              const lg = Math.hypot(x1 - x0, z1 - z0), g = B(0.05, 0.32, lg, '#b7bcc2', (x0 + x1) / 2, (y0 + y1) / 2 + 0.6, (z0 + z1) / 2, Math.atan2(x1 - x0, z1 - z0));
              L.push(g); boitesO.push([(x0 + x1) / 2, (z0 + z1) / 2, 0.16, lg, Math.atan2(x1 - x0, z1 - z0)]);
            }
          }
          debut = -1;
        }
      }
    }
    // des arbres sur le talus du côté de la colline (pas dans les vignes ni sur la chaussée), un de temps en temps
    for (let i = i0 + 30; i < iFin - 20; i += 23) {
      const s = R.z[i] > -262 ? -1 : 1, [x, z] = aDroite(i, s * 10.5);
      if (VIGNES_C.some(([a, c, d, e]) => x > a - 4 && x < d + 4 && z > c - 4 && z < e + 4) || remblai(i, s)) continue;
      if (x > COTEAU.x0 - 2 && x < COTEAU.x1 + 2 && s < 0) { rr(); rr(); continue; } // (le hameau du coteau, hameaux.js : pas d'arbre du talus dans ses cours ; tiré quand même, la suite du tirage ne bouge pas)
      arbres.push([x, z, ['chene', 'erable', 'charme', 'chene'][Math.floor(rr() * 4)], 8 + rr() * 4]);
    }
    // à l'embranchement, sur la route du château : le panneau de direction, dans les deux sens (sur son bas-côté est)
    const [jx, jz] = [ROUTE.x[JC], ROUTE.z[JC]], a = JC - 2, c2 = JC + 2, l = Math.hypot(ROUTE.x[c2] - ROUTE.x[a], ROUTE.z[c2] - ROUTE.z[a]);
    const tx = (ROUTE.x[c2] - ROUTE.x[a]) / l, tz = (ROUTE.z[c2] - ROUTE.z[a]) / l, ex = -tz, ez = tx; // (vers l'est)
    for (const s of [-1, 1]) {
      const x = jx + ex * 4.6 + tx * s * 11, z = jz + ez * 4.6 + tz * s * 11, y = terrain(x, z), rot = Math.atan2(-tx * s, -tz * s);
      // (s = 1 : qui vient de ce côté a la coopérative à sa gauche ; le dos du panneau, nu)
      const it = coop(renversable('panneau', x, z));
      L.push(...it.geos(C(0.04, 0.04, 2.6, 6, GALVA, x, y + 1.3, z), B(1.96, 0.34, 0.03, GALVA, x, y + 2.3, z, rot)));
      atlas.poser(256, 40, s > 0 ? DIR_G : DIR_D, 1.9, 0.3, x + Math.sin(rot) * 0.02, y + 2.3, z + Math.cos(rot) * 0.02, rot); it.face(atlas.dernier);
      boitesO.push(it.differee([x, z, 0.15, 0.15, 0]));
    }
  }

  /* -- le plateau : l'enrobé de la cour, les bétons (les dalles des bâtiments, de l'aire de lavage, de la cuvette des
     cuves), les marquages, la clôture et sa haie, le portail */
  {
    sole(COOP.x0, COOP.z0, COOP.x1, COOP.z1, ENR, 0.04);
    L = LOTS.accueil;
    // (les bétons : un peu plus haut que l'enrobé)
    for (const [x0, z0, x1, z1] of [[HG.x0, HG.z0, HG.x1 + 1, HG.z1], [CV.x0, CV.z0, CV.x1, CV.z1], [RC.x0, RC.z0, RC.x1, RC.z1], [EMB.x0, EMB.z0 - 3, EMB.x1, EMB.z1], [140.4, -344.4, 187, -324.6], [GNR.x0, GNR.z0, GNR.x1, GNR.z1]]) sole(x0 + 0.003, z0 + 0.003, x1 - 0.003, z1 - 0.003, DALLE_B, 0.05); // (3 mm en retrait : leurs bords dans les murs, pas à fleur)
    // les marquages : la voie des camions, les places des visiteurs et du personnel, le passage piéton devant le caveau
    const at = atDe(SURF), peint = (x0, z0, x1, z1) => at.quad([x0, Y + 0.056, z0], [x1, Y + 0.056, z0], [x1, Y + 0.056, z1], [x0, Y + 0.056, z1], LIGNE, T.peinture, [0, 1, 0]);
    for (let x = 130; x <= 154.1; x += 2.6) peint(x - 0.06, -290, x + 0.06, -285.2);
    peint(130, -285.26, 154.2, -285.14);
    for (let x = 128; x <= 140.6; x += 2.5) peint(x - 0.06, -300.5, x + 0.06, -295.7);
    // (le passage piéton : du parking du personnel au caveau, à travers l'allée des camions ; les bandes dans l'axe de
    // l'allée ; la ligne d'axe en tirets, au-delà)
    for (let k = 0; k < 5; k++) peint(126.6, -295.5 + k, 129.1, -295.0 + k);
    for (let x = 131; x < 186; x += 6) peint(x, -293.56, x + 3, -293.44);
    // la place handicapée (bleue)
    at.quad([151.6, Y + 0.055, -289.9], [154.1, Y + 0.055, -289.9], [154.1, Y + 0.055, -285.3], [151.6, Y + 0.055, -285.3], '#3d5f8e', 0, [0, 1, 0]);
    // la clôture : panneaux rigides de grillage (le grillage dans les translucides : un quadrilatère par côté), soubassement
    // de béton, poteaux tous les 2,5 m ; le portail en est une ouverture (GATE)
    const cloture = (xa, za, xb, zb) => {
      const lg = Math.hypot(xb - xa, zb - za), cx = (xa + xb) / 2, cz = (za + zb) / 2, rot = Math.atan2(xb - xa, zb - za);
      b(0.08, 0.25, lg, BETON, cx, 0.125, cz, rot); b(0.03, 0.045, lg, ANTH, cx, 0.56, cz, rot); b(0.03, 0.045, lg, ANTH, cx, 1.1, cz, rot); b(0.014, 0.014, lg, ANTH, cx, 1.975, cz, rot);
      const np = Math.max(1, Math.round(lg / 2.5)), n0 = L.length;
      for (let k = 0; k <= np; k++) { const t = k / np; b(0.06, 2.02, 0.045, ANTH, xa + (xb - xa) * t, 1.01, za + (zb - za) * t, rot); }
      L.push(fusion(L.splice(n0)));
      const g = teinter(new THREE.PlaneGeometry(lg, 1.73), GRILLAGE); tournerY(g, rot + Math.PI / 2); TRANS.push(deplacer(g, cx, Y + 0.25 + 0.865, cz));
      boites.push([Math.min(xa, xb) - 0.08, Math.min(za, zb) - 0.08, Math.max(xa, xb) + 0.08, Math.max(za, zb) + 0.08, false]);
    };
    const X0 = COOP.x0 + 0.5, X1 = COOP.x1 - 0.5, Z0 = COOP.z0 + 0.5, Z1 = COOP.z1 - 0.5;
    cloture(X0, Z0, X1, Z0); cloture(X1, Z0, X1, Z1); cloture(X0, Z1, X1, Z1); cloture(X0, Z0, X0, GATE.z0 - 0.2); cloture(X0, GATE.z1 + 0.2, X0, Z1);
    plan.push({ t: 'r', x0: COOP.x0, z0: COOP.z0, x1: COOP.x1, z1: COOP.z1, c: '#7f7d78' });
    // la haie, dehors, le long du sud (vers la route) et de l'ouest : des boules de charmille taillée
    const haie = (w, h, d, x, z) => LOTS.route.push(teinter(B(w, h, d, HAIE, x, Y + h / 2, z), HAIE, T.feuillage));
    for (let x = 108; x < 186; x += 1.6) haie(1.5, 1.5 + 0.2 * Math.sin(x * 1.7), 1.2, x, Z1 + 1.4);
    for (let z = GATE.z1 + 2.5; z < Z1 + 1.5; z += 1.6) haie(1.2, 1.5 + 0.15 * Math.sin(z * 1.3), 1.5, X0 - 1.4, z);
    for (let z = Z0 + 1; z < GATE.z0 - 2.5; z += 1.6) haie(1.2, 1.6 + 0.15 * Math.sin(z * 1.3), 1.5, X0 - 1.4, z);
    boite(107.2, Z1 + 0.8, 186, Z1 + 2.0, false); boite(X0 - 2.0, GATE.z1 + 1.8, X0 - 0.8, Z1 + 2, false); boite(X0 - 2.0, Z0 + 0.2, X0 - 0.8, GATE.z0 - 1.8, false);
    // les piliers du portail, le rail, la motorisation, le feu orange, le visiophone
    for (const z of [GATE.z0, GATE.z1]) { b(0.3, 2.2, 0.3, ANTH, X0, 1.1, z); b(0.36, 0.06, 0.36, ANTH, X0, 2.23, z); boite(X0 - 0.17, z - 0.17, X0 + 0.17, z + 0.17, false); }
    b(0.1, 0.03, GATE.z1 - GATE.z0 + 11, '#7d8288', X0 + 0.35, 0.05, (GATE.z0 + GATE.z1) / 2 - 5.5, 0, SURF);
    b(0.34, 0.42, 0.28, '#5b5f66', X0 + 0.65, 0.3, GATE.z0 - 0.6);
    L.push(teinter(C(0.07, 0.08, 0.14, 8, '#ffb347', X0, Y + 2.33, GATE.z0), '#ffb347', T.lampe));
    b(0.05, 1.25, 0.05, ANTH, X0 - 1.4, 0.62, GATE.z1 + 1.6); b(0.22, 0.32, 0.12, '#3d4148', X0 - 1.4, 1.3, GATE.z1 + 1.6);
  }
  // le portail coulissant : un maillage à lui (il roule) ; ouvert, rangé le long de la clôture, dedans, au nord
  const portail = (() => {
    const l = [], lg = GATE.z1 - GATE.z0, x = 0;
    l.push(B(0.06, 0.08, lg, ANTH, x, 0.17, 0), B(0.06, 0.07, lg, ANTH, x, 1.75, 0), B(0.06, 1.66, 0.08, ANTH, x, 0.96, -lg / 2 + 0.04), B(0.06, 1.66, 0.08, ANTH, x, 0.96, lg / 2 - 0.04));
    for (let z = -lg / 2 + 0.14; z < lg / 2 - 0.1; z += 0.12) l.push(B(0.025, 1.55, 0.025, ANTH, x, 0.97, z));
    for (const z of [-lg / 2 + 0.6, lg / 2 - 0.6]) l.push(C(0.09, 0.09, 0.05, 10, '#5b5f66', x, 0.1, z, 'x'));
    const m = new THREE.Mesh(indexer(fusion(l), true), MAT);
    m.castShadow = true; m.receiveShadow = true; m.name = 'portail de la coopérative';
    // (fermé, son milieu dans l'ouverture : z0 ; ouvert, rangé au nord : Cooperative, majPortail)
    m.userData.z0 = (GATE.z0 + GATE.z1) / 2; m.userData.ouvert = 1;
    m.position.set(COOP.x0 + 0.85, Y + 0.04, m.userData.z0 - (lg + 0.3)); m.matrixAutoUpdate = false; m.updateMatrix();
    scene.add(m);
    return m;
  })();

  /* -- l'entrée : le totem, le pont-bascule, sa cabine de pesée, la borne, le feu ; le panneau des 10 km/h */
  {
    L = LOTS.accueil;
    // le totem, dehors, à gauche de qui arrive (face à la route)
    const tx = 99.6, tz = -285.6, rot = -1.05;
    L.push(B(1.2, 2.5, 0.3, '#3b3f46', tx, Y + 1.25, tz, rot), B(1.3, 0.12, 0.4, '#3b3f46', tx, Y + 2.56, tz, rot), B(1.5, 0.25, 0.5, BETON, tx, Y + 0.12, tz, rot));
    atlas.poser(160, 320, TOTEM, 1.0, 2.0, tx + Math.sin(rot) * 0.16, Y + 1.38, tz + Math.cos(rot) * 0.16, rot);
    boitesO.push([tx, tz, 1.3, 0.45, rot]);
    // (le 10 km/h et les EPI, sur leur poteau, à l'entrée : renversables)
    panneauPoteau(64, 64, V10, 0.6, 0.6, COOP.x0 + 2.2, 2.0, GATE.z1 + 1.0, -Math.PI / 2, COOP.x0 + 2.25);
    panneauPoteau(160, 100, EPI, 0.8, 0.5, COOP.x0 + 2.2, 1.5, GATE.z0 - 1.0, -Math.PI / 2, COOP.x0 + 2.25);
    // le pont-bascule : le tablier d'acier, à fleur, son cadre peint en jaune et noir, les plaques de visite, quatre bornes
    const xm = (PB.x0 + PB.x1) / 2, zm = (PB.z0 + PB.z1) / 2;
    sole(PB.x0, PB.z0, PB.x1, PB.z1, '#7d8288', 0.07);
    for (const z of [PB.z0, PB.z1]) for (let x = PB.x0; x < PB.x1; x += 1) b(1, 0.02, 0.14, (x - PB.x0) % 2 ? NOIR : JAUNE, x + 0.5, 0.075, z, 0, SURF);
    for (const x of [PB.x0 + 3, xm, PB.x1 - 3]) b(0.8, 0.012, 0.6, '#6b7076', x, 0.078, zm, 0, SURF);
    for (const [x, z] of [[PB.x0 - 0.4, PB.z0 - 0.5], [PB.x1 + 0.4, PB.z0 - 0.5], [PB.x0 - 0.4, PB.z1 + 0.5], [PB.x1 + 0.4, PB.z1 + 0.5]]) { cy(0.09, 0.09, 1.0, JAUNE, x, 0.5, z, 8); cy(0.095, 0.095, 0.12, NOIR, x, 0.75, z, 8); boite(x - 0.12, z - 0.12, x + 0.12, z + 0.12, false); }
    plan.push({ t: 'r', x0: PB.x0, z0: PB.z0, x1: PB.x1, z1: PB.z1, c: '#9aa0a6' });
    // la cabine de pesée : enduit blanc, toit plat et son acrotère, la fenêtre sur le pont, la porte à l'est, l'enseigne
    const cb = { x0: 112.5, x1: 117.5, z0: -277.6, z1: -273.6 };
    b(cb.x1 - cb.x0, 3.0, cb.z1 - cb.z0, BLANC, (cb.x0 + cb.x1) / 2, 1.5, (cb.z0 + cb.z1) / 2);
    b(cb.x1 - cb.x0 + 0.3, 0.25, cb.z1 - cb.z0 + 0.3, '#5d626a', (cb.x0 + cb.x1) / 2, 3.1, (cb.z0 + cb.z1) / 2);
    b(3.0, 1.1, 0.06, VITRE, 115, 1.65, cb.z0 - 0.02); b(3.1, 0.08, 0.16, ANTH, 115, 1.06, cb.z0 - 0.06); b(3.1, 0.06, 0.08, ANTH, 115, 2.23, cb.z0 - 0.03);
    b(0.06, 2.1, 0.95, '#5d626a', cb.x1 + 0.02, 1.05, -275.0); b(0.06, 0.5, 0.5, VITRE, cb.x1 + 0.03, 1.55, -275.0, 0, DET);
    b(0.18, 0.6, 0.12, '#cfd1cf', cb.x1 + 0.35, 2.4, -273.9, 0, DET); // (la clim)
    panneau(128, 32, PESEE, 1.6, 0.4, 115, 2.6, cb.z0 - 0.03, Math.PI);
    boite(cb.x0, cb.z0, cb.x1, cb.z1);
    ombreSol(cb.x0, cb.z0, cb.x1, cb.z1);
    plan.push({ t: 'b', x0: cb.x0, z0: cb.z0, x1: cb.x1, z1: cb.z1 });
    // la borne du chauffeur (côté conducteur, au nord du pont) : son poteau, l'écran, le lecteur de carte, l'interphone ;
    // le feu (rouge, vert) au bout du pont
    b(0.18, 1.5, 0.18, '#5d626a', 122, 0.75, PB.z0 - 0.9); b(0.42, 0.5, 0.3, '#e9ebe8', 122, 1.6, PB.z0 - 0.9); b(0.28, 0.2, 0.02, NOIR, 122, 1.68, PB.z0 - 0.74, 0, DET); b(0.08, 0.1, 0.02, '#1f4e8c', 122.12, 1.45, PB.z0 - 0.74, 0, DET);
    boite(121.8, PB.z0 - 1.1, 122.2, PB.z0 - 0.7, false);
    cy(0.05, 0.05, 3.0, ANTH, 127.6, 1.5, PB.z0 - 0.9); b(0.3, 0.7, 0.22, NOIR, 127.6, 3.1, PB.z0 - 0.9);
    L.push(teinter(C(0.08, 0.08, 0.04, 10, '#c8202a', 127.6, Y + 3.28, PB.z0 - 0.78, 'z'), '#c8202a', T.lampe), C(0.08, 0.08, 0.04, 10, '#1f5a2a', 127.6, Y + 2.94, PB.z0 - 0.78, 'z'));
    boite(127.4, PB.z0 - 1.1, 127.8, PB.z0 - 0.7, false);
  }

  /* -- le caveau de vente et les bureaux (le long du sud), le parking des visiteurs */
  {
    L = LOTS.accueil;
    // le caveau : murs de pierre, toit plat et son acrotère ; au nord, la grande vitrine (le dedans peint et éclairé derrière
    // la vitre, comme les boutiques du bourg), sa porte vitrée, l'auvent, l'enseigne ; des bacs de lavande
    const c = CAV, xm = (c.x0 + c.x1) / 2;
    b(c.x1 - c.x0, c.h, c.z1 - c.z0 - 0.4, PIERRE, xm, c.h / 2, (c.z0 + c.z1) / 2 + 0.2);
    b(c.x1 - c.x0 + 0.2, 0.4, c.z1 - c.z0 + 0.2, '#5d626a', xm, c.h + 0.2, (c.z0 + c.z1) / 2);
    // (la vitrine : un retrait de 40 cm, le dedans peint, la vitre translucide, les montants)
    panneau(256, 128, VITRINE, 9.0, 3.0, xm, 1.75, c.z0 + 0.36, Math.PI, true); atlas.dernier.userData.ferme = 'caveau'; // (éteinte la nuit, le caveau fermé : monde.js, lieux.fermer)
    TRANS.push(teinter(new THREE.PlaneGeometry(9.2, 3.1).rotateY(Math.PI).translate(xm, Y + 1.8, c.z0 + 0.03), VITRE));
    for (const x of [c.x0 + 1.4, c.x0 + 3.65, c.x0 + 5.9, c.x0 + 8.15, c.x0 + 10.6]) b(0.08, 3.2, 0.1, ANTH, x, 1.8, c.z0 + 0.05);
    b(9.4, 0.1, 0.14, ANTH, xm, 3.38, c.z0 + 0.05); b(9.4, 0.14, 0.4, '#5d626a', xm, 0.15, c.z0 + 0.2);
    b(1.0, 2.3, 0.05, '#3a5068', c.x0 + 5.0, 1.25, c.z0 + 0.02, 0, DET); b(0.04, 0.5, 0.05, '#c9ccd1', c.x0 + 5.4, 1.2, c.z0 - 0.02, 0, DET);
    b(c.x1 - c.x0 + 1.2, 0.18, 2.2, ANTH, xm, 3.9, c.z0 - 1.0); for (const x of [c.x0 + 0.4, c.x1 - 0.4]) b(0.1, 3.8, 0.1, ANTH, x, 1.9, c.z0 - 1.95);
    panneau(256, 48, CAVEAU, 5.0, 0.94, xm, 4.35, c.z0 - 0.02, Math.PI);
    for (const x of [c.x0 + 0.8, c.x1 - 0.8]) { b(0.9, 0.5, 0.5, '#6b6f73', x, 0.25, c.z0 - 0.5); b(0.8, 0.35, 0.4, '#6f7d4f', x, 0.6, c.z0 - 0.5, 0, DET); boite(x - 0.45, c.z0 - 0.75, x + 0.45, c.z0 - 0.25, false); }
    // (une barrique debout et une ardoise, devant la porte : la vendeuse y range des bouteilles)
    cy(0.33, 0.33, 0.95, '#7a4a2a', c.x0 + 3.0, 0.48, c.z0 - 1.2, 12); cy(0.34, 0.34, 0.05, '#3a3a3e', c.x0 + 3.0, 0.8, c.z0 - 1.2, 12, 'y', DET); cy(0.34, 0.34, 0.05, '#3a3a3e', c.x0 + 3.0, 0.16, c.z0 - 1.2, 12, 'y', DET);
    for (let k = 0; k < 4; k++) { cy(0.038, 0.038, 0.22, k % 2 ? '#5a1626' : '#d8c48a', c.x0 + 2.85 + k * 0.1, 1.06, c.z0 - 1.2 + (k % 2) * 0.08, 6, 'y', DET); cy(0.014, 0.014, 0.08, NOIR, c.x0 + 2.85 + k * 0.1, 1.21, c.z0 - 1.2 + (k % 2) * 0.08, 5, 'y', DET); }
    b(0.6, 0.9, 0.04, '#2b2b2b', c.x0 + 7.4, 0.75, c.z0 - 1.4, 0.2, DET); b(0.04, 1.2, 0.04, BOIS, c.x0 + 7.15, 0.6, c.z0 - 1.33, 0.2, DET); b(0.04, 1.2, 0.04, BOIS, c.x0 + 7.65, 0.6, c.z0 - 1.45, 0.2, DET);
    boite(c.x0, c.z0, c.x1, c.z1); boite(c.x0 + 2.6, c.z0 - 1.6, c.x0 + 3.4, c.z0 - 0.8, false);
    // les bureaux : deux niveaux d'enduit, toit plat, deux rangées de fenêtres, la porte d'entrée et son auvent, l'enseigne
    const u = BUR, xu = (u.x0 + u.x1) / 2;
    b(u.x1 - u.x0, u.h, u.z1 - u.z0, ENDUIT, xu, u.h / 2, (u.z0 + u.z1) / 2);
    b(u.x1 - u.x0 + 0.2, 0.45, u.z1 - u.z0 + 0.2, '#5d626a', xu, u.h + 0.22, (u.z0 + u.z1) / 2);
    b(u.x1 - u.x0 + 0.1, 0.15, u.z1 - u.z0 + 0.1, '#d8cfbd', xu, 3.6, (u.z0 + u.z1) / 2);
    for (const [y, xs] of [[1.6, [146, 149, 152, 155]], [5.4, [141.5, 144.5, 147.5, 150.5, 153.5]]]) for (const x of xs) {
      b(1.5, 1.3, 0.06, VITRE, x, y, u.z0 - 0.02); b(1.62, 0.07, 0.14, '#d8cfbd', x, y - 0.68, u.z0 - 0.05);
      b(1.56, 0.06, 0.04, ANTH, x, y + 0.65, u.z0 - 0.04, 0, DET); b(0.04, 1.3, 0.04, ANTH, x, y, u.z0 - 0.04, 0, DET);
      b(1.58, 0.22, 0.1, '#e4e1da', x, y + 0.78, u.z0 - 0.06, 0, DET); // (le coffre du volet roulant)
    }
    for (const x of [u.x0 + 0.4, u.x1 - 0.4]) for (const z of [u.z0 + 0.4, u.z1 - 0.4]) b(0.1, u.h, 0.1, '#5d626a', x, u.h / 2, z, 0, DET); // (les descentes)
    b(1.8, 2.4, 0.06, '#3a5068', 142.0, 1.25, u.z0 - 0.02); b(2.1, 0.12, 0.1, ANTH, 142.0, 2.5, u.z0 - 0.04, 0, DET);
    b(3.0, 0.12, 1.6, ANTH, 142.0, 3.0, u.z0 - 0.8);
    atlas.poser(1024, 48, ENSEIGNE, 14.6, 0.68, xu + 0.6, Y + 4.25, u.z0 - 0.06, Math.PI);
    b(15.0, 0.85, 0.06, '#f4f1ea', xu + 0.6, 4.25, u.z0 - 0.02);
    boite(u.x0, u.z0, u.x1, u.z1);
    ombreSol(c.x0, c.z0, u.x1, u.z1, 1.1, 0.45);
    plan.push({ t: 'b', x0: c.x0, z0: c.z0, x1: u.x1, z1: u.z1 });
    // les bordures du trottoir devant le caveau et les bureaux, ses dalles
    sole(c.x0, c.z0 - 2.3, u.x1, c.z0, '#bdb19b', 0.12);
    b(u.x1 - c.x0, 0.14, 0.15, '#c9c3b4', (c.x0 + u.x1) / 2, 0.07, c.z0 - 2.3);
  }

  /* -- les voitures garées (figées dans le décor, sans appel de dessin de plus ; chacune se prend : main.js, comme celles
     des Varennes). Deux devant le caveau (visiteurs), trois au parking du personnel */
  yield;
  {
    const COUL = ['#c9cdd2', '#1f2a3a', '#8a3a32', '#f2efe6', '#5c6f8a', '#3a3c42', '#6c8f4e', '#d8cfa6'];
    const garer = (x, z, rot, c) => {
      const e = electrique(x, z, c); if (e) c = e[0]; // (une électrique : engins.js)
      const m = voiture(c, e ? e[1] : undefined), gs = figer(m), v = m.userData.vitres.clone(), P = { morceaux: [], vitres: { morceaux: [] }, boite: null, contact: null };
      const lot = [];
      for (const g of gs) { if (!g.attributes.aMat) continue; g.rotateY(rot); g.translate(x, Y + 0.045, z); lot.push(g); }
      GAR.push([lot, P]);
      v.rotateY(rot); v.translate(x, Y + 0.045, z); v.userData = {}; VIT.push([v, P]);
      boitesO.push([x, z, 1.85, 4.3, rot, P]);
      const q = Math.abs(Math.sin(rot)) > 0.5, a0 = contact.a.length; contact.tache(x, z, q ? 2.2 : 1.05, q ? 1.05 : 2.2, 0.4, Y + 0.08); P.contact = [a0, contact.a.length];
      garees.push({ x, z, h: rot, c, couleur: c, nom: m.userData.nom, y: Y + 0.045, genre: 'voiture', P, pris: false });
    };
    garer(131.3, -287.6, Math.PI, COUL[Math.floor(rr() * COUL.length)]);
    garer(141.7, -287.6, 0, COUL[Math.floor(rr() * COUL.length)]);
    for (const x of [129.25, 134.25, 136.75]) garer(x, -298.1, Math.PI, COUL[Math.floor(rr() * COUL.length)]);
  }

  /* -- l'embouteillage : bardage sur un soubassement de béton, toit à deux pentes ; au nord, les deux portes du quai (l'une
     ouverte, ses lanières), l'enseigne ; dehors, les palettes filmées, les palettes vides, la cage des bouteilles de gaz */
  yield;
  {
    L = LOTS.accueil;
    const e = EMB, xm = (e.x0 + e.x1) / 2, zm = (e.z0 + e.z1) / 2;
    b(e.x1 - e.x0, 1.2, e.z1 - e.z0, BETON, xm, 0.6, zm);
    b(e.x1 - e.x0 - 0.1, e.h - 1.2, e.z1 - e.z0 - 0.1, BARD, xm, 1.2 + (e.h - 1.2) / 2, zm);
    for (let x = e.x0 + 0.5; x < e.x1; x += 1) for (const z of [e.z0 - 0.02, e.z1 + 0.02]) b(0.05, e.h - 1.3, 0.04, NERV, x, 1.25 + (e.h - 1.3) / 2, z);
    for (let z = e.z0 + 0.5; z < e.z1; z += 1) for (const x of [e.x0 - 0.02, e.x1 + 0.02]) b(0.04, e.h - 1.3, 0.05, NERV, x, 1.25 + (e.h - 1.3) / 2, z);
    L.push(...toit(e.x1 - e.x0, e.z1 - e.z0, 1.2, TOLE, xm, Y + e.h, zm, false, { egout: 0.35, rive: 0.25, ep: 0.12, dessous: SOUS_TOLE, mur: BARD, faitiere: TOLE }));
    // les portes du quai : ouverte (x de 163 à 167, ses lanières translucides, le noir du dedans), fermée (x de 170 à 174)
    b(4.0, 4.4, 0.1, '#1d1e22', 165, 2.2, e.z0 + 0.3); b(4.3, 0.4, 0.5, '#5d626a', 165, 4.6, e.z0 - 0.15);
    for (let x = 163.2; x < 167; x += 0.3) TRANS.push(teinter(new THREE.PlaneGeometry(0.28, 4.2).rotateY(Math.PI).translate(x, Y + 2.15, e.z0 - 0.05), POLY));
    b(4.0, 4.4, 0.08, '#c9ccd1', 172, 2.2, e.z0 - 0.04); for (let y = 0.5; y < 4.4; y += 0.55) b(4.0, 0.03, 0.05, '#aeb2b8', 172, y, e.z0 - 0.08, 0, DET);
    for (const x of [163, 167, 170, 174]) { b(0.18, 4.5, 0.18, JAUNE, x, 2.25, e.z0 - 0.1); for (let y = 0.25; y < 4.4; y += 0.5) b(0.19, 0.22, 0.19, NOIR, x, y, e.z0 - 0.1, 0, DET); }
    atlas.poser(256, 32, QUAI(1), 0.8, 0.3, 165, Y + 5.0, e.z0 - 0.03, Math.PI); atlas.poser(256, 32, QUAI(2), 0.8, 0.3, 172, Y + 5.0, e.z0 - 0.03, Math.PI);
    panneau(256, 40, EMBOUT, 6.4, 1.0, 180.5, 5.6, e.z0 - 0.03, Math.PI);
    // (les butoirs, la rampe de béton devant les portes)
    for (const x of [163.6, 166.4, 170.6, 173.4]) b(0.3, 0.4, 0.2, NOIR, x, 0.6, e.z0 - 0.12, 0, DET);
    boite(e.x0, e.z0, e.x1, e.z1);
    ombreSol(e.x0, e.z0, e.x1, e.z1);
    plan.push({ t: 'b', x0: e.x0, z0: e.z0, x1: e.x1, z1: e.z1 });
    // les palettes vides (des piles), contre le mur ouest
    const palette = (x, z, y = 0, rot = 0, l = L) => { l.push(B(1.2, 0.03, 0.8, BOIS, x, Y + y + 0.13, z, rot), B(1.2, 0.03, 0.8, BOIS, x, Y + y + 0.015, z, rot)); for (const d of [-0.32, 0, 0.32]) { const dx = Math.cos(rot) * 0, dz = d; l.push(B(1.2, 0.09, 0.1, '#8d6b46', x + Math.sin(rot) * dz, Y + y + 0.07, z + Math.cos(rot) * dz, rot)); } };
    for (const [x, z, k] of [[158.6, -271.5, 9], [158.6, -268.8, 6]]) { for (let i = 0; i < k; i++) palette(x, z, i * 0.145, Math.PI / 2); boite(x - 0.45, z - 0.65, x + 0.45, z + 0.65, false); }
    // (les palettes filmées prêtes à partir, le long du mur à l'est du quai : celles du chariot, Cooperative ; le sol du stock
    // marqué en jaune)
    { const at = atDe(SURF); for (const x of STOCK) for (const [x0, x1] of [[x - 0.5, x - 0.44], [x + 0.44, x + 0.5]]) at.quad([x0, Y + 0.056, -292.1], [x1, Y + 0.056, -292.1], [x1, Y + 0.056, -290.2], [x0, Y + 0.056, -290.2], JAUNE, T.peinture, [0, 1, 0]); }
    // la cage des bouteilles de gaz (CO2, azote, argon), contre le mur ouest de l'embouteillage
    const gx0 = 157.0, gx1 = 159.7, gz0 = -279.2, gz1 = -274.6;
    for (const [x, z] of [[gx0, gz0], [gx1, gz0], [gx0, gz1], [gx1, gz1]]) b(0.06, 2.0, 0.06, '#5d626a', x, 1.0, z, 0, DET);
    b(gx1 - gx0, 0.05, gz1 - gz0, '#5d626a', (gx0 + gx1) / 2, 2.0, (gz0 + gz1) / 2, 0, DET);
    for (const [xa, za, xb, zb] of [[gx0, gz0, gx1, gz0], [gx0, gz1, gx1, gz1], [gx0, gz0, gx0, gz1]]) { const g = teinter(new THREE.PlaneGeometry(Math.hypot(xb - xa, zb - za), 1.9), GRILLAGE); tournerY(g, Math.atan2(xb - xa, zb - za) + Math.PI / 2); TRANS.push(deplacer(g, (xa + xb) / 2, Y + 1.0, (za + zb) / 2)); }
    for (let k = 0; k < 9; k++) {
      const x = gx0 + 0.35 + (k % 3) * 0.32 + (Math.floor(k / 3) % 2) * 0.12, z = gz0 + 0.5 + Math.floor(k / 3) * 1.3, epaule = ['#6b6f75', '#2b2b30', '#2f5a3a'][Math.floor(k / 3)];
      cy(0.115, 0.115, 1.45, '#8a8f96', x, 0.73, z, 10, 'y', DET); cy(0.06, 0.115, 0.16, epaule, x, 1.53, z, 10, 'y', DET); cy(0.03, 0.03, 0.12, '#c9ccd1', x, 1.66, z, 6, 'y', DET);
    }
    b(0.04, 0.04, gz1 - gz0 - 0.3, ANTH, gx0 + 0.25, 1.2, (gz0 + gz1) / 2, 0, DET);
    panneau(160, 100, GAZ, 0.7, 0.44, gx0 - 0.04, 1.4, (gz0 + gz1) / 2, -Math.PI / 2);
    boite(gx0 - 0.05, gz0 - 0.05, gx1 + 0.05, gz1 + 0.05, false);
  }

  /* -- la cuverie : un grand volume de béton (le soubassement) et de bardage, le bandeau bordeaux et ses lettres ; ses deux
     grandes portes (au sud, sur la cour des camions ; à l'ouest, sur la réception) ouvertes le jour ; dedans, de près
     seulement, deux rangs de cuves, leur passerelle, la pompe à vin, les tuyaux, la paillasse du caviste, les néons */
  {
    L = LOTS.cave;
    const c = CV, ep = 0.25, H = c.h, xm = (c.x0 + c.x1) / 2, zm = (c.z0 + c.z1) / 2;
    // un pan de mur de (a, b) le long de x (sur z) ou de z (sur x), de y0 à y1 : soubassement de béton jusqu'à 2,4 m,
    // bardage au-dessus, ses nervures (dehors), le bandeau bordeaux en haut
    const pan = (le, a, bb, autre, y0, y1, dehors) => {
      const lg = bb - a, m = (a + bb) / 2, s = dehors, X = le === 'x';
      const bx = (w, h, y, cc, off = 0, l = L) => X ? b(lg, h, w, cc, m, y, autre + off * s, 0, l) : b(w, h, lg, cc, autre + off * s, y, m, 0, l);
      if (y0 < 2.4) bx(ep, Math.min(2.4, y1) - y0, (y0 + Math.min(2.4, y1)) / 2, BETON);
      if (y1 > 2.4) bx(ep - 0.02, y1 - Math.max(2.4, y0) - (y1 > H - 0.9 ? 0.9 : 0), (Math.max(2.4, y0) + y1 - (y1 > H - 0.9 ? 0.9 : 0)) / 2, BARD);
      if (y1 > H - 0.9) bx(ep + 0.04, 0.9, H - 0.45, BORDEAUX);
      if (y1 > 2.4) for (let k = a + 0.5; k < bb - 0.2; k += 1.0) { const h = Math.min(y1, H - 0.9) - Math.max(2.45, y0); if (h > 0.1) X ? b(0.06, h, 0.04, NERV, k, Math.max(2.45, y0) + h / 2, autre + s * (ep / 2 + 0.02), 0, DET) : b(0.04, h, 0.06, NERV, autre + s * (ep / 2 + 0.02), Math.max(2.45, y0) + h / 2, k, 0, DET); }
    };
    // le sud (la porte des camions), l'ouest (la porte de la réception), le nord, l'est
    pan('x', c.x0, c.pS[0], c.z1, 0, H, 1); pan('x', c.pS[1], c.x1, c.z1, 0, H, 1); pan('x', c.pS[0], c.pS[1], c.z1, c.hp, H, 1);
    pan('z', c.z0, c.pO[0], c.x0, 0, H, -1); pan('z', c.pO[1], c.z1, c.x0, 0, H, -1); pan('z', c.pO[0], c.pO[1], c.x0, c.hp, H, -1);
    pan('x', c.x0, c.x1, c.z0, 0, H, -1); pan('z', c.z0, c.z1, c.x1, 0, H, 1);
    L.push(...toit(c.x1 - c.x0, c.z1 - c.z0, 1.8, TOLE, xm, Y + H, zm, false, { egout: 0.45, rive: 0.3, ep: 0.14, dessous: SOUS_TOLE, mur: BARD, faitiere: TOLE }));
    // les portes sectionnelles relevées (leur coffre en haut de la baie), les montants peints, les butoirs
    for (const [X, a, bb, s] of [['x', c.pS[0], c.pS[1], 1], ['z', c.pO[0], c.pO[1], -1]]) {
      const m = (a + bb) / 2, lg = bb - a, e = X === 'x' ? c.z1 : c.x0;
      if (X === 'x') { b(lg, 0.7, 0.5, '#c9ccd1', m, c.hp - 0.35, e - 0.3); for (const x of [a, bb]) b(0.16, c.hp, 0.3, JAUNE, x, c.hp / 2, e); }
      else { b(0.5, 0.7, lg, '#c9ccd1', e + 0.3, c.hp - 0.35, m); for (const z of [a, bb]) b(0.3, c.hp, 0.16, JAUNE, e, c.hp / 2, z); }
    }
    // les lettres du bandeau (l'atlas), côté cour ; le logo des vignerons au pignon ouest
    panneau(512, 48, VIGNERONS, 12.0, 1.1, xm, H - 0.45, c.z1 + 0.16, 0);
    panneau(512, 48, VIGNERONS, 12.0, 1.1, c.x1 + 0.16, H - 0.45, zm, Math.PI / 2);
    panneau(160, 100, CO2, 0.8, 0.5, c.pS[1] + 0.9, 1.6, c.z1 + 0.14, 0);
    // les projecteurs de la cour (la nuit) et les descentes d'eau
    for (const x of [c.x0 + 3, c.pS[0] - 2, c.pS[1] + 2, c.x1 - 3]) { b(0.4, 0.12, 0.5, ANTH, x, 7.6, c.z1 + 0.35); L.push(teinter(B(0.32, 0.03, 0.36, LAMPE, x, Y + 7.535, c.z1 + 0.38), LAMPE, T.lampe)); FLAQUES.push([x, c.z1 + 2.5, 5.5]); }
    for (const x of [c.x0 + 0.3, c.x1 - 0.3]) b(0.12, H, 0.12, '#8a9098', x, H / 2, c.z1 + 0.22, 0, DET);
    // les murs pour les collisions et la caméra (creux : on y entre par les deux portes)
    boite(c.x0, c.z1 - ep, c.pS[0], c.z1); boite(c.pS[1], c.z1 - ep, c.x1, c.z1); boite(c.x0, c.z0, c.x1, c.z0 + ep);
    boite(c.x1 - ep, c.z0, c.x1, c.z1); boite(c.x0, c.z0, c.x0 + ep, c.pO[0]); boite(c.x0, c.pO[1], c.x0 + ep, c.z1);
    ombreSol(c.x0, c.z0, c.x1, c.z1, 1.2, 0.5);
    plan.push({ t: 'b', x0: c.x0, z0: c.z0, x1: c.x1, z1: c.z1 });
    // dedans (INT : dessiné de près, la porte ouverte) : le sol de béton lissé, ses rigoles et leurs grilles ; deux rangs de
    // cuves sur leurs pieds le long des murs nord et sud (laissant l'allée des camions, de z = -314 à -306), la passerelle
    // au-dessus du rang nord, la pompe à vin et ses tuyaux, la paillasse, l'armoire, le lave-mains, les néons
    L = INT;
    b(c.x1 - c.x0 - 0.6, 0.02, 0.3, '#5d626a', xm, 0.07, -310.0, 0, INT); for (let x = c.x0 + 1; x < c.x1 - 1; x += 1) b(0.02, 0.022, 0.28, '#3b3f46', x, 0.072, -310.0, 0, INT);
    const cuvesDedans = [];
    for (let k = 0; k < 6; k++) cuvesDedans.push([160.4 + k * 4.4, -318.6, 1.7, 6.4, 0]);
    for (const x of [159.2, 162.8, 177.4, 181.0, 184.6]) cuvesDedans.push([x, -301.6, 1.5, 5.2, Math.PI]); // (la porte sud, de 166 à 174, reste libre)
    for (const [x, z, r, h, f] of cuvesDedans) cuve(x, z, r, h, f, INT, false);
    // la passerelle intérieure, le long du rang nord (au-dessus des chapeaux), son escalier contre le mur ouest
    const yp = 7.25;
    b(c.x1 - 0.8 - (c.x0 + 0.6), 0.06, 1.0, GALVA, (c.x0 + 0.6 + c.x1 - 0.8) / 2, yp, -316.2);
    gardeCorps(c.x0 + 2.0, -315.7, c.x1 - 0.8, -315.7, yp, INT);
    for (let x = c.x0 + 5; x < c.x1 - 1; x += 4.4) tube([x, yp, -315.7], [x, 0, -315.7], 0.05, '#6b7076', INT);
    for (let k = 0; k < 24; k++) b(0.9, 0.05, 0.26, GALVA, c.x0 + 1.2, 0.3 * k + 0.15, -321.4 + k * 0.2, 0, INT); // (l'escalier de meunier : du nord vers la passerelle)
    tube([c.x0 + 0.75, 0, -321.6], [c.x0 + 0.75, yp, -316.8], 0.04, GALVA, INT); tube([c.x0 + 1.65, 0, -321.6], [c.x0 + 1.65, yp, -316.8], 0.04, GALVA, INT);
    // la pompe à vin sur son chariot, ses tuyaux souples (rouges) enroulés, la paillasse et l'armoire
    b(0.9, 0.5, 0.55, '#5b6470', 169.2, 0.5, -315.9); cy(0.17, 0.17, 0.5, '#c9ccd1', 169.2, 0.82, -315.9, 10, 'x'); for (const s of [-1, 1]) cy(0.12, 0.12, 0.06, NOIR, 169.2 + s * 0.4, 0.12, -315.9 + 0.25, 8, 'x');
    tube([169.6, 0.82, -315.9], [169.9, 0.55, -316.85], 0.05, '#a8322c', INT);
    for (const [x, z] of [[163.5, -304.8], [176.4, -315.2]]) for (let k = 0; k < 4; k++) cy(0.52 - k * 0.06, 0.52 - k * 0.06, 0.07, '#a8322c', x, 0.1 + k * 0.075, z, 14, 'y', INT, 1);
    b(2.4, 0.9, 0.7, '#e9ebe8', c.x1 - 1.3, 0.45, -307.5); b(2.5, 0.05, 0.75, '#c9ccd1', c.x1 - 1.3, 0.93, -307.5);
    for (let k = 0; k < 6; k++) cy(0.035, 0.035, 0.2, k % 2 ? '#5a1626' : '#d8c48a', c.x1 - 2.2 + k * 0.3, 1.06, -307.6, 6, 'y', INT);
    b(0.5, 2.0, 1.0, '#d9dcdf', c.x1 - 0.55, 1.0, -312.6); b(0.4, 0.4, 0.5, BLANC, c.x1 - 0.48, 0.95, -310.4);
    for (let x = c.x0 + 3; x < c.x1 - 1; x += 6) for (const z of [-314.5, -305.5]) L.push(teinter(B(0.18, 0.06, 1.5, NEON, x, Y + H - 0.4, z), NEON, T.lampe));
    interieurs.push({ min: [c.x0 + 0.1, Y - 1, c.z0 + 0.1], max: [c.x1 - 0.1, Y + H - 0.1, c.z1 - 0.1], lampes: [162, 172, 182].flatMap(x => [[x, Y + 8.6, -314.5], [x, Y + 8.6, -305.5]]), couleur: [0.92, 0.96, 1.0], fond: [0.42, 0.43, 0.45], force: 2.6, portee: 0.03 });
    for (const [x, z, r] of cuvesDedans) boite(x - r * 0.9, z - r * 0.9, x + r * 0.9, z + r * 0.9, false);
    boite(c.x0 + 0.5, -321.8, c.x0 + 1.9, -316.8, false); boite(168.7, -316.2, 169.7, -315.6, false); boite(c.x1 - 2.6, -307.9, c.x1 - 0.1, -307.1, false); boite(c.x1 - 0.8, -313.1, c.x1 - 0.25, -312.1, false);
    L = LOTS.cave;
  }

  /* -- la réception de la vendange, sous l'auvent adossé à la cuverie (un appentis à une pente, de 8 m contre la cuverie à
     6,5 m sur ses poteaux) : deux trémies de réception en inox (on y vide les bennes, d'un côté), leur vis ; le quai de
     l'opérateur entre elles et les pressoirs, son escalier, ses garde-corps, la sondeuse et son pupitre ; deux pressoirs
     pneumatiques (au repos en décembre, lavés), leurs maies, leurs pompes ; la rigole et sa grille. En décembre, tout est
     propre et vide. */
  {
    L = LOTS.cave;
    const r = RC, yB = 6.5, yH = 8.0;
    const yT = x => yB + (yH - yB) * (x - r.x0) / (r.x1 - r.x0);
    // les poteaux (à l'ouest et le long du nord), les pannes, la couverture et son dessous, la gouttière
    for (const z of [r.z0 + 0.2, -315, -308.5, r.z1 - 0.2]) { b(0.26, yB, 0.22, '#6b7076', r.x0 + 0.2, yB / 2, z); boite(r.x0 + 0.05, z - 0.15, r.x0 + 0.35, z + 0.15, false); }
    for (const x of [144, 150]) { b(0.24, yT(x), 0.2, '#6b7076', x, yT(x) / 2, r.z0 + 0.15); boite(x - 0.15, r.z0 + 0.03, x + 0.15, r.z0 + 0.27, false); }
    {
      const at = atDe(L), x0 = r.x0 - 0.6, x1 = r.x1, z0 = r.z0 - 0.3, z1 = r.z1 + 0.5, y0 = Y + yT(x0), y1 = Y + yT(x1);
      at.quad([x0, y0 + 0.14, z0], [x1, y1 + 0.14, z0], [x1, y1 + 0.14, z1], [x0, y0 + 0.14, z1], TOLE, 0, [0, 1, 0]);
      at.quad([x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1], SOUS_TOLE, 0, [0, -1, 0]);
      at.quad([x0, y0, z1], [x1, y1, z1], [x1, y1 + 0.14, z1], [x0, y0 + 0.14, z1], TOLE, 0, [0, 0, 1]);
      at.quad([x0, y0, z0], [x1, y1, z0], [x1, y1 + 0.14, z0], [x0, y0 + 0.14, z0], TOLE, 0, [0, 0, -1]);
      at.quad([x0, y0, z0], [x0, y0, z1], [x0, y0 + 0.14, z1], [x0, y0 + 0.14, z0], TOLE, 0, [-1, 0, 0]);
      for (let z = r.z0 + 2; z < r.z1; z += 4) tube([r.x0, yB - 0.12, z], [r.x1, yH - 0.12, z], 0.07, '#6b7076');
      cy(0.08, 0.08, r.z1 - r.z0 + 0.8, '#8a9098', x0 - 0.05, yT(x0) + 0.05, (r.z0 + r.z1) / 2, 8, 'z', DET);
    }
    // deux trémies (le long de z, à x de 141,4 à 144,4) : la caisse inox évasée, sur ses pieds, son rebord haut de 1,5 m, la
    // vis au fond (vue par-dessus) et son moteur ; un tablier incliné côté benne
    const tremie = (z0, z1) => {
      const at = atDe(L), xa = 141.4, xb = 144.4, ym = Y + 1.55, yf = Y + 0.6, zm = (z0 + z1) / 2;
      const P = [[xa, ym, z0], [xb, ym, z0], [xb, ym, z1], [xa, ym, z1]], F = [[142.6, yf, z0 + 0.1], [143.2, yf, z0 + 0.1], [143.2, yf, z1 - 0.1], [142.6, yf, z1 - 0.1]];
      for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; at.quad(P[i], P[j], F[j], F[i], INOX, T.carrosserie, [((P[i][0] + P[j][0]) / 2 - 142.9), -0.3, ((P[i][2] + P[j][2]) / 2 - zm)]); at.quad(P[i], P[j], F[j], F[i], INOX2, T.carrosserie, [-((P[i][0] + P[j][0]) / 2 - 142.9), 0.3, -((P[i][2] + P[j][2]) / 2 - zm)]); }
      for (const [xa2, xb2, z] of [[xa, xb, z0], [xa, xb, z1]]) b(xb2 - xa2 + 0.1, 0.08, 0.1, INOX2, (xa2 + xb2) / 2, 1.58, z);
      for (const x of [xa, xb]) b(0.1, 0.08, z1 - z0, INOX2, x, 1.58, zm);
      cy(0.17, 0.17, z1 - z0 - 0.3, '#c9ccd1', 142.9, 0.78, zm, 10, 'z'); b(0.5, 0.5, 0.7, '#3f6f9a', 142.9, 0.6, z1 + 0.45);
      for (const x of [xa + 0.2, xb - 0.2]) for (const z of [z0 + 0.3, z1 - 0.3]) b(0.12, 1.5, 0.12, INOX2, x, 0.75, z, 0, DET);
      const atl = atDe(L); atl.quad([xa, Y + 1.6, z0 + 0.1], [xa, Y + 1.6, z1 - 0.1], [xa - 0.9, Y + 1.15, z1 - 0.1], [xa - 0.9, Y + 1.15, z0 + 0.1], INOX2, T.carrosserie, [-0.4, 1, 0]);
      boite(xa - 0.9, z0, xb, z1 + 0.8);
    };
    tremie(-320.2, -313.6); tremie(-310.8, -304.2);
    plan.push({ t: 'r', x0: 141.4, z0: -320.2, x1: 144.4, z1: -304.2, c: '#a3aab2' });
    // le quai de l'opérateur (x de 144,8 à 147,8, à 1,4 m), son escalier au sud, ses garde-corps ; la sondeuse (un mât et son
    // bras au-dessus de chaque trémie) et le pupitre
    const q0 = 144.8, q1 = 147.8, qy = 1.4;
    b(q1 - q0, qy, -303.4 - -320.8, BETON, (q0 + q1) / 2, qy / 2, (-320.8 + -303.4) / 2);
    b(q1 - q0 + 0.06, 0.06, -303.4 - -320.8 + 0.06, '#8a8f96', (q0 + q1) / 2, qy + 0.03, (-320.8 + -303.4) / 2);
    for (let k = 0; k < 7; k++) b(1.1, 0.2 * (k + 1), 0.28, BETON, q1 - 0.55, 0.1 * (k + 1), -303.4 + 0.28 * (7 - k) - 0.14);
    gardeCorps(q0 + 0.05, -320.75, q0 + 0.05, -303.45, qy, L); gardeCorps(q1 - 0.05, -320.75, q1 - 0.05, -301.6, qy, L); gardeCorps(q0, -320.75, q1, -320.75, qy, L);
    for (const z of [-316.9, -307.5]) {
      b(0.18, 3.2, 0.18, '#e0b12a', q0 + 0.5, qy + 1.6, z + 1.8); tube([q0 + 0.5, qy + 3.1, z + 1.8], [142.9, qy + 3.1, z + 0.6], 0.06, '#e0b12a');
      tube([142.9, qy + 3.1, z + 0.6], [142.9, qy + 1.0, z + 0.6], 0.025, '#c9ccd1', DET);
      b(0.7, 1.0, 0.45, '#5d626a', q0 + 1.3, qy + 0.5, z - 0.6); b(0.62, 0.36, 0.06, NOIR, q0 + 1.3, qy + 0.92, z - 0.37, 0, DET);
    }
    boite(q0, -320.8, q1, -301.6);
    // les deux pressoirs pneumatiques (le long de z, à x = 152,4) : la cuve cylindrique couchée et ses fonds bombés, sa
    // porte de chargement sur le dessus, ses cercles, le bâti et ses pieds, la maie dessous, l'armoire de commande ; la
    // pompe de marc
    const pressoir = (zc) => {
      const x = 152.4, yA = 2.55, R0 = 1.15, Lg = 4.6;
      cy(R0, R0, Lg, INOX, x, yA, zc, 18, 'z', L, 0);
      for (const s of [-1, 1]) { cy(R0 * 0.8, R0, 0.35, INOX, x, yA, zc + s * (Lg / 2 + 0.175), 18, 'z', L, 1, s > 0 ? 0 : Math.PI); cy(0.2, 0.2, 0.25, INOX2, x, yA, zc + s * (Lg / 2 + 0.45), 10, 'z'); }
      for (const dz of [-1.6, 0, 1.6]) cy(R0 + 0.04, R0 + 0.04, 0.14, INOX2, x, yA, zc + dz, 18, 'z', L, 0);
      b(1.0, 0.1, 1.6, INOX2, x, yA + R0 + 0.03, zc); b(1.06, 0.05, 1.66, '#c9ccd1', x, yA + R0 + 0.1, zc, 0, DET);
      for (const s of [-1, 1]) { b(0.22, yA, 0.22, '#5d626a', x - 1.0, yA / 2, zc + s * (Lg / 2 + 0.4)); b(0.22, yA, 0.22, '#5d626a', x + 1.0, yA / 2, zc + s * (Lg / 2 + 0.4)); b(2.2, 0.18, 0.2, '#5d626a', x, yA - 0.2, zc + s * (Lg / 2 + 0.4)); }
      b(2.0, 0.35, Lg + 0.4, INOX2, x, 0.45, zc); b(1.8, 0.02, Lg + 0.2, '#6b7076', x, 0.63, zc, 0, DET);
      b(0.8, 1.7, 0.45, '#e9ebe8', x + 1.75, 0.85, zc + Lg / 2 + 0.2); b(0.5, 0.3, 0.02, NOIR, x + 1.75, 1.3, zc + Lg / 2 + 0.43, 0, DET); boite(x + 1.33, zc + Lg / 2 - 0.05, x + 2.17, zc + Lg / 2 + 0.45, false);
      boite(x - 1.2, zc - Lg / 2 - 0.6, x + 1.2, zc + Lg / 2 + 0.6);
      plan.push({ t: 'r', x0: x - 1.2, z0: zc - Lg / 2, x1: x + 1.2, z1: zc + Lg / 2, c: '#a3aab2' });
    };
    pressoir(-316.4); pressoir(-307.6);
    b(0.9, 0.6, 0.6, '#3f6f9a', 154.9, 0.3, -312.0); boite(154.4, -312.4, 155.4, -311.6, false);
    tube([154.9, 0.55, -312.0], [155.6, 2.6, -312.0], 0.06, '#a8322c', DET); tube([155.6, 2.6, -312.0], [155.95, 2.6, -312.0], 0.06, '#a8322c', DET);
    b(0.3, 0.02, r.z1 - r.z0 - 1, '#3b3f46', 150.0, 0.072, (r.z0 + r.z1) / 2, 0, SURF);
    // les tuyaux d'inox vers la cuverie (les moûts), le long de l'auvent
    for (const [y, rr2] of [[4.2, 0.07], [4.45, 0.05]]) cy(rr2, rr2, r.x1 - 141, INOX, (141 + r.x1) / 2, y, r.z0 + 0.6, 10, 'x');
    // (le sol de l'auvent : béton, plus haut)
  }

  /* -- les cuves de la cour (la forêt de cuves) : trois rangs, de 12 m (A et B) et de 8,5 m (C), sur une cuvette de
     rétention bordée d'un muret ; la passerelle W1 au-dessus des chapeaux de A et B, ses garde-corps, ses avancées vers
     chaque trou d'homme ; la tour d'escalier à l'ouest ; les échelles à crinoline des cuves basses et leurs garde-corps de
     toit ; le rack de tuyauterie qui va à la cuverie ; le groupe froid ; les numéros */
  {
    L = LOTS.cave;
    // (la bande des numéros : une case de l'atlas, posée cachée sous une cuve ; chaque cuve en montre une case)
    NUM.k = atlas.poser(504, 22, NUMEROS, 0.01, 0.01, 160, Y + 0.3, -334, 0);
    for (const [ri, R0] of RANGS.entries()) COLS.forEach((x, k) => {
      if (ri === 2 && k === 3) return; // (le passage vers la cuverie)
      const f = ri === 0 ? 0 : ri === 1 ? Math.PI : 0; // (A vers le sud, B vers le nord : l'allée sous la passerelle ; C vers le sud)
      CUVES.push(cuve(x, R0.z, R0.r, R0.h, ri === 2 ? Math.PI : f, L, true));
    });
    // la cuvette de rétention : son radier (béton, plus haut), son muret (deux ouvertures : l'allée, la tour)
    const m0 = 140.4, m1 = 187.0, n0 = -344.4, n1 = -324.6;
    const muret = (x0, z0, x1, z1) => { b(x1 - x0 || 0.2, 0.35, z1 - z0 || 0.2, BETON, (x0 + x1) / 2, 0.175, (z0 + z1) / 2); boite(Math.min(x0, x1) - 0.1, Math.min(z0, z1) - 0.1, Math.max(x0, x1) + 0.1, Math.max(z0, z1) + 0.1, false, 0.35); };
    muret(m0, n0, m1, n0); muret(m0, n1, 159.6, n1); muret(162.0, n1, m1, n1); muret(m1, n0, m1, n1); muret(m0, n0, m0, -332.2); muret(m0, -329.0, m0, n1);
    // la passerelle : le caillebotis, ses garde-corps (les deux côtés), ses consoles sur les chapeaux ; les avancées
    const w = W1, wy = w.y;
    b(w.x1 - w.x0, 0.07, w.z1 - w.z0, GALVA, (w.x0 + w.x1) / 2, wy - 0.035, (w.z0 + w.z1) / 2);
    b(w.x1 - w.x0, 0.16, 0.05, '#8a9098', (w.x0 + w.x1) / 2, wy - 0.08, w.z0); b(w.x1 - w.x0, 0.16, 0.05, '#8a9098', (w.x0 + w.x1) / 2, wy - 0.08, w.z1);
    // (au sud, ouverte sur le palier du haut de la tour)
    gardeCorps(w.x0, w.z0, w.x1, w.z0, wy, L); gardeCorps(w.x0 + 2.4, w.z1, w.x1, w.z1, wy, L); gardeCorps(w.x1, w.z0, w.x1, w.z1, wy, L); gardeCorps(w.x0, w.z0, w.x0, w.z1, wy, L);
    for (const x of COLS) {
      // (l'avancée jusqu'au trou d'homme du chapeau, au-dessus de sa pente)
      for (const [zs, zc] of [[w.z0, RANGS[0].z + 0.8], [w.z1, RANGS[1].z - 0.8]]) {
        b(0.9, 0.06, Math.abs(zc - zs), GALVA, x, wy - 0.03, (zs + zc) / 2);
        for (const s of [-1, 1]) long(x + s * 0.45, zs, x + s * 0.45, zc, 0.04, 0.04, wy + 1.05, GALVA, DET);
      }
      tube([x, wy - 0.15, w.z0], [x, 12.2, RANGS[0].z + 1.8], 0.05, '#6b7076'); tube([x, wy - 0.15, w.z1], [x, 12.2, RANGS[1].z - 1.8], 0.05, '#6b7076');
    }
    // la tour d'escalier : quatre poteaux, trois volées (droites, le long de z), trois paliers, garde-corps partout
    const xo0 = 135.4, xo1 = 136.4, xe0 = 136.8, xe1 = 137.8, zn0 = -337.0, zn1 = -335.0, zs0 = -330.6, zs1 = -329.4;
    const y1 = wy / 3, y2 = wy * 2 / 3;
    for (const x of [xo0, xe1]) for (const z of [zn0, zn1, zs0, zs1]) b(0.12, wy + 1.1, 0.12, '#6b7076', x, (wy + 1.1) / 2, z);
    const palier = (z0, z1, y) => { b(xe1 - xo0, 0.06, z1 - z0, GALVA, (xo0 + xe1) / 2, y - 0.03, (z0 + z1) / 2); b(xe1 - xo0, 0.14, 0.05, '#8a9098', (xo0 + xe1) / 2, y - 0.08, z0); b(xe1 - xo0, 0.14, 0.05, '#8a9098', (xo0 + xe1) / 2, y - 0.08, z1); };
    palier(zn0, zn1, y1); palier(zn0, zn1, wy); palier(zs0, zs1, y2);
    gardeCorps(xo0, zn0, xo0, zn1, y1, L); gardeCorps(xe1, zn0, xe1, zn1, y1, L); gardeCorps(xo0, zn0, xe1, zn0, y1, L);
    gardeCorps(xo0, zs0, xo0, zs1, y2, L); gardeCorps(xe1, zs0, xe1, zs1, y2, L); gardeCorps(xo0, zs1, xe1, zs1, y2, L);
    // (en haut : la volée ouest arrive, la trémie de la volée est reste ouverte dessous)
    gardeCorps(xo0, zn0, xo0, zn1, wy, L); gardeCorps(xo1, zn1, xe1, zn1, wy, L); gardeCorps(xe1, w.z1, xe1, zn1, wy, L);
    const volee = (x0, x1, za, ya, zb, yb) => {
      const n = Math.round(Math.abs(yb - ya) / 0.25), xm2 = (x0 + x1) / 2;
      for (let k = 0; k < n; k++) { const t = (k + 0.5) / n; b(x1 - x0 - 0.06, 0.04, 0.26, GALVA, xm2, ya + (yb - ya) * (k + 1) / n - 0.02, za + (zb - za) * t, 0, DET); }
      for (const x of [x0 + 0.03, x1 - 0.03]) { tube([x, ya - 0.1, za], [x, yb - 0.1, zb], 0.05, '#8a9098'); tube([x, ya + 0.95, za], [x, yb + 0.95, zb], 0.025, GALVA); }
    };
    volee(xo0, xo1, zs0, 0, zn1, y1); volee(xe0, xe1, zn1, y1, zs0, y2); volee(xo0, xo1, zs0, y2, zn1, wy);
    boite(xo0 - 0.1, zn0 - 0.1, xe1 + 0.1, zs1 + 0.1, false);
    panneau(160, 100, EPI, 0.7, 0.44, xe1 + 0.08, 1.5, zs1 - 0.4, Math.PI / 2);
    // les cuves basses (C) : l'échelle à crinoline côté sud, le garde-corps rond du chapeau
    for (const cv of CUVES) if (cv.h < 10) {
      echelle(cv.x + 1.0, cv.z + Math.sqrt(cv.r * cv.r - 1) + 0.25, 0, 0.35, cv.h + 0.3, true);
      const n = 10, rr3 = cv.r * 0.8, yh = cv.h + 0.12;
      for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2; long(cv.x + Math.sin(a0) * rr3, cv.z + Math.cos(a0) * rr3, cv.x + Math.sin(a1) * rr3, cv.z + Math.cos(a1) * rr3, 0.04, 0.04, yh + 1.0, GALVA, DET); b(0.04, 1.0, 0.04, GALVA, cv.x + Math.sin(a0) * rr3, yh + 0.5, cv.z + Math.cos(a0) * rr3, 0, DET); }
    }
    // le rack de tuyauterie (au sud du rang C, le long de x), ses poteaux, trois conduites (l'eau glacée isolée, blanche),
    // leurs descentes vers les vannes du rang C, l'entrée dans le mur nord de la cuverie
    const zr = -323.9;
    for (let x = 135.6; x < 187; x += 5.6) { b(0.16, 3.3, 0.16, '#6b7076', x, 1.65, zr); b(0.16, 0.12, 0.9, '#6b7076', x, 3.25, zr); boite(x - 0.12, zr - 0.12, x + 0.12, zr + 0.12, false); }
    cy(0.11, 0.11, 186.6 - 136.8, BLANC, (136.8 + 186.6) / 2, 3.42, zr - 0.25, 10, 'x'); cy(0.11, 0.11, 186.6 - 136.8, BLANC, (136.8 + 186.6) / 2, 3.42, zr + 0.05, 10, 'x');
    cy(0.07, 0.07, 186.6 - 140.6, INOX, (140.6 + 186.6) / 2, 3.38, zr + 0.32, 10, 'x');
    for (const cv of CUVES) if (cv.h < 10) { tube([cv.x - 0.8, 3.35, zr + 0.32], [cv.x - 0.8, 1.0, cv.z + cv.r * 0.75], 0.035, INOX, DET); tube([cv.x + 0.5, 3.4, zr - 0.25], [cv.x + 0.5, cv.h * 0.72, cv.z + cv.r - 0.05], 0.05, BLANC, DET); }
    for (const x of [162, 176]) tube([x, 3.4, zr + 0.05], [x, 3.4, CV.z0 - 0.05], 0.11, BLANC);
    boite(140.6, zr - 0.15, 186.8, zr + 0.15, false);
    // le groupe froid (à l'ouest de la tour) : le caisson, ses trois ventilateurs, sa grille, son socle ; ses conduites
    b(5.0, 0.2, 2.6, BETON, 131.0, 0.1, -330.6); b(4.6, 2.0, 2.2, '#d9dcdf', 131.0, 1.2, -330.6);
    for (let k = 0; k < 3; k++) { cy(0.62, 0.62, 0.12, '#3b3f46', 129.5 + k * 1.5, 2.26, -330.6, 14, 'y', L, 1); b(1.2, 0.03, 0.04, '#6b7076', 129.5 + k * 1.5, 2.34, -330.6, k, DET); }
    for (let x = 129.0; x < 133.2; x += 0.3) b(0.03, 1.5, 0.02, '#9aa0a6', x, 1.2, -329.48, 0, DET);
    for (const [dx, dz] of [[-0.25, -0.25], [0.05, 0.05]]) { tube([133.0 + dx, 2.2, -329.7], [133.0 + dx, 3.42, -329.7], 0.08, BLANC); tube([133.0 + dx, 3.42, -329.7], [133.0 + dx, 3.42, zr + dz], 0.08, BLANC); }
    boite(128.5, -332.0, 133.5, -329.2);
    plan.push({ t: 'r', x0: m0, z0: n0, x1: m1, z1: n1, c: '#9aa0a6' });
    for (const cv of CUVES) plan.push({ t: 'b', x0: cv.x - cv.r, z0: cv.z - cv.r, x1: cv.x + cv.r, z1: cv.z + cv.r });
    // l'éclairage : deux mâts au bord de la cuvette, leurs projecteurs tournés vers les cuves
    for (const [x, z] of [[139.0, -326.0], [186.0, -323.2]]) { cy(0.1, 0.14, 9.0, '#8a9098', x, 4.5, z, 8); b(0.5, 0.14, 0.35, ANTH, x, 9.05, z - 0.25); L.push(teinter(B(0.42, 0.03, 0.28, LAMPE, x, Y + 8.97, z - 0.25), LAMPE, T.lampe)); FLAQUES.push([x, z - 3, 6.5]); boite(x - 0.15, z - 0.15, x + 0.15, z + 0.15, false); }
  }

  /* -- la CUMA : le hangar de matériel (charpente métallique, bardage vert de gris, toit à une pente, ouvert à l'est),
     l'atelier au nord derrière une cloison (sa porte sectionnelle sur la cour), les travées du matériel ; l'enseigne */
  yield;
  {
    L = LOTS.cuma;
    const h = HG, yT = x => h.hAr + (h.hAv - h.hAr) * (x - h.x0) / (h.x1 - h.x0), VERTG = '#7d8a7a', VERTN = '#6f7c6c';
    // les portiques tous les 6 m : deux poteaux, l'arbalétrier ; les pannes ; les lisses de bardage
    for (let z = h.z0; z <= h.z1 + 0.01; z += 6) {
      const zz = borne(z, h.z0 + 0.15, h.z1 - 0.15);
      b(0.3, h.hAr, 0.22, '#5d6b78', h.x0 + 0.2, h.hAr / 2, zz); b(0.3, h.hAv, 0.22, '#5d6b78', h.x1 - 0.15, h.hAv / 2, zz);
      tube([h.x0 + 0.2, h.hAr - 0.25, zz], [h.x1 - 0.15, h.hAv - 0.25, zz], 0.15, '#5d6b78');
      boite(h.x1 - 0.32, zz - 0.14, h.x1 + 0.02, zz + 0.14, false);
    }
    for (let x = h.x0 + 1.5; x < h.x1; x += 2.6) cy(0.06, 0.06, h.z1 - h.z0, '#5d6b78', x, yT(x) - 0.12, (h.z0 + h.z1) / 2, 6, 'z', DET);
    // le toit à une pente (vers l'ouest), ses plaques translucides (une sur trois)
    {
      const at = atDe(L), x0 = h.x0 - 0.5, x1 = h.x1 + 0.7, z0 = h.z0 - 0.4, z1 = h.z1 + 0.4, y0 = Y + yT(x0), y1 = Y + yT(x1);
      at.quad([x0, y0 + 0.12, z0], [x1, y1 + 0.12, z0], [x1, y1 + 0.12, z1], [x0, y0 + 0.12, z1], TOLE, 0, [0, 1, 0]);
      at.quad([x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1], SOUS_TOLE, 0, [0, -1, 0]);
      for (const [p, q, n] of [[[x0, y0, z1], [x1, y1, z1], [0, 0, 1]], [[x0, y0, z0], [x1, y1, z0], [0, 0, -1]]]) at.quad(p, q, [q[0], q[1] + 0.12, q[2]], [p[0], p[1] + 0.12, p[2]], TOLE, 0, n);
      at.quad([x1, y1, z0], [x1, y1, z1], [x1, y1 + 0.12, z1], [x1, y1 + 0.12, z0], TOLE, 0, [1, 0, 0]);
      at.quad([x0, y0, z0], [x0, y0, z1], [x0, y0 + 0.12, z1], [x0, y0 + 0.12, z0], TOLE, 0, [-1, 0, 0]);
      for (let z = h.z0 + 2; z < h.z1 - 1; z += 6) { const g = new THREE.BufferGeometry(), xa = h.x0 + 3, xb = h.x1 - 3, ya = Y + yT(xa) + 0.125, yb = Y + yT(xb) + 0.125; g.setAttribute('position', new THREE.Float32BufferAttribute([xa, ya, z, xb, yb, z + 1.2, xb, yb, z, xa, ya, z, xa, ya, z + 1.2, xb, yb, z + 1.2], 3)); g.computeVertexNormals(); TRANS.push(teinter(g, POLY)); }
    }
    // le bardage : le mur ouest (sur un soubassement de béton), les deux pignons ; dehors, ses nervures
    const bard = (x0, z0, x1, z1, yh0, yh1) => {
      const lg = Math.hypot(x1 - x0, z1 - z0), rot = Math.atan2(x1 - x0, z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      b(0.2, 1.3, lg, BETON, cx, 0.65, cz, rot);
      const at = atDe(L), n = [Math.cos(rot), 0, -Math.sin(rot)];
      for (const s of [1, -1]) { const o = 0.06 * s; at.quad([x0 + n[0] * o, Y + 1.3, z0 + n[2] * o], [x1 + n[0] * o, Y + 1.3, z1 + n[2] * o], [x1 + n[0] * o, Y + yh1, z1 + n[2] * o], [x0 + n[0] * o, Y + yh0, z0 + n[2] * o], VERTG, 0, [n[0] * s, 0, n[2] * s]); }
      for (let t = 0.6; t < lg; t += 1.0) { const x = x0 + (x1 - x0) * t / lg, z = z0 + (z1 - z0) * t / lg, yh = yh0 + (yh1 - yh0) * t / lg; b(0.05, yh - 1.35, 0.05, VERTN, x + n[0] * 0.08, 1.3 + (yh - 1.3) / 2, z + n[2] * 0.08, rot, DET); }
    };
    bard(h.x0, h.z0, h.x0, h.z1, h.hAr, h.hAr); bard(h.x0, h.z0, h.x1, h.z0, h.hAr, h.hAv); bard(h.x0, h.z1, h.x1, h.z1, h.hAr, h.hAv);
    // l'atelier : la cloison (au sud de l'atelier), le mur est et sa porte sectionnelle relevée (ouverte le jour), la
    // porte du personnel ; ses néons
    bard(h.x0, h.at, h.x1, h.at, h.hAr, h.hAv);
    bard(h.x1, h.z0, h.x1, -342.6, h.hAv, h.hAv); bard(h.x1, -337.4, h.x1, h.at, h.hAv, h.hAv);
    b(0.2, h.hAv - 4.6, 5.2, VERTG, h.x1, 4.6 + (h.hAv - 4.6) / 2, -340.0); b(0.6, 0.6, 5.2, '#c9ccd1', h.x1 - 0.3, 4.3, -340.0);
    for (const z of [-342.6, -337.4]) b(0.2, 4.6, 0.16, JAUNE, h.x1 + 0.05, 2.3, z);
    b(0.06, 2.1, 0.95, '#5d6b78', h.x1 + 0.12, 1.05, -335.0, 0, DET);
    for (let z = h.z0 + 2; z < h.at; z += 3.5) L.push(teinter(B(1.4, 0.06, 0.18, NEON, (h.x0 + h.x1) / 2, Y + h.hAr - 0.5, z), NEON, T.lampe));
    // les projecteurs du hangar sur la cour, l'enseigne de la CUMA sous l'égout
    for (const z of [-339, -327, -315]) { b(0.36, 0.12, 0.45, ANTH, h.x1 + 0.35, h.hAv - 0.5, z); L.push(teinter(B(0.3, 0.03, 0.36, LAMPE, h.x1 + 0.38, Y + h.hAv - 0.565, z), LAMPE, T.lampe)); FLAQUES.push([h.x1 + 3, z, 5.5]); }
    panneau(512, 40, CUMA, 6.4, 0.5, h.x1 + 0.14, h.hAv - 1.0, -321, Math.PI / 2);
    boite(h.x0, h.z0, h.x0 + 0.3, h.z1); boite(h.x0, h.z0, h.x1, h.z0 + 0.3); boite(h.x0, h.z1 - 0.3, h.x1, h.z1); boite(h.x0, h.at - 0.12, h.x1, h.at + 0.12);
    boite(h.x1 - 0.12, h.z0, h.x1 + 0.12, -342.6); boite(h.x1 - 0.12, -337.4, h.x1 + 0.12, h.at);
    ombreSol(h.x0, h.z0, h.x1, h.z1, 1.0, 0.45);
    plan.push({ t: 'b', x0: h.x0, z0: h.z0, x1: h.x1, z1: h.z1 });
  }

  /* -- le matériel de la CUMA : dans les travées (du nord au sud) la machine à vendanger, l'enjambeur (le même modèle que
     celui du domaine, enjambeur.js), la travée vide de la prétailleuse (son tracteur manœuvre dans la cour ou part tailler
     chez un adhérent : Cooperative), un tracteur vigneron et son broyeur ; dans la cour, la rogneuse sur sa béquille,
     deux remorques à vendange (des conquets), un pulvérisateur traîné ; chacun sa boîte, d'après ses géométries */
  // un objet du matériel (ses géométries dans son repère, l'avant vers +z) posé en (x, z), tourné de rot, dans la liste l
  const objet = (gs, x, z, rot, l = L, y = 0.05, avecBoite = true) => {
    const bb = new THREE.Box3();
    for (const g of gs) { g.computeBoundingBox(); bb.union(g.boundingBox); }
    for (const g of gs) { if (rot) g.rotateY(rot); g.translate(x, Y + y, z); l.push(g); }
    if (avecBoite) { const cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2, co = Math.cos(rot), si = Math.sin(rot); boitesO.push([x + cx * co + cz * si, z + cz * co - cx * si, bb.max.x - bb.min.x, bb.max.z - bb.min.z, rot]); }
    return bb;
  };
  const tracteurFige = (couleur, sans = -1) => { const T2 = tracteurEtroit(couleur); return [...T2.corps, ...T2.roues.filter((r, i) => i !== sans).map(r => r.g.translate(r.x, r.y, r.z))]; };
  // une machine qu'on prend (12/12/2026 ; main.js, machines) : ses triangles notés (P : effacés quand on la prend, remis
  // quand elle revient, Cooperative), sa boîte ; x, z, demi : le milieu et les demi-côtés de sa boîte (l'étiquette, la
  // distance) ; ox, oz, h : son origine et son cap (machineConduite la remet là)
  const machine = (genre, gs, x, z, rot) => {
    const P = { morceaux: [], boite: null };
    gs = gs.map(g => { const h = g.index ? g.toNonIndexed() : g; h.userData.plage = P; return h; });
    const bb = objet(gs, x, z, rot, L, 0.05, false), co = Math.cos(rot), si = Math.sin(rot);
    const cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2, bx = x + cx * co + cz * si, bz = z + cz * co - cx * si;
    boitesO.push([bx, bz, bb.max.x - bb.min.x, bb.max.z - bb.min.z, rot, P]);
    MACHINES.push({ id: 'm' + MACHINES.length, genre, x: bx, z: bz, h: rot, demi: [(bb.max.x - bb.min.x) / 2, (bb.max.z - bb.min.z) / 2], ox: x, oz: z, y: Y + 0.05, P, pris: false });
  };
  const MACHINES = [];
  yield;
  {
    L = LOTS.cuma;
    machine('vendangeuse', machineVendanger(), 113.4, -330.0, Math.PI / 2);
    { const e = enjambeur(); deplierEnjambeur(e, 0); machine('enjambeurC', figer(e.groupe), 113.0, -324.0, Math.PI / 2); }
    machine('etroit', tracteurFige('#2f6b3a'), 114.6, -312.0, Math.PI / 2); objet(broyeur(), 111.9, -312.0, Math.PI / 2);
    objet(rogneuse(), 125.4, -343.6, 0);
    objet(conquet('#b8442e'), 133.4, -312.6, 0.04); objet(conquet('#2f5f9a'), 135.9, -312.8, -0.03);
    objet(pulverisateur(), 131.8, -306.6, Math.PI);
    // (la travée de la prétailleuse : le sol marqué de taches d'huile)
    contact.tache(112.6, -318.0, 1.6, 0.9, 0.25, Y + 0.08); contact.tache(114.6, -312.0, 1.3, 0.8, 0.2, Y + 0.08);
  }

  /* -- l'atelier mécanique (dans le hangar, au nord de la cloison) : le pont élévateur à deux colonnes et le tracteur levé
     dessus, une roue avant déposée ; l'établi, son étau, le panneau d'outils, la perceuse à colonne ; les rayonnages de
     pièces, les pneus en pile, le compresseur, les fûts d'huile sur leur bac, la potence d'atelier, le poste à souder ; une
     fontaine de dégraissage. Dessiné de près (INT) */
  yield;
  {
    L = INT;
    const yA = 0.43, zP = -339.8, zR = HG.at - 0.45; // (le dessus des bras du pont ; la rangée des rayonnages)
    for (const s of [-1, 1]) {
      b(0.36, 3.9, 0.36, '#c8442e', 113.0 + s * 1.55, 1.95 + 0.05, zP); b(0.5, 0.1, 0.5, '#c8442e', 113.0 + s * 1.55, 0.1, zP);
      for (const t of [-1, 1]) long(113.0 + s * 1.55, zP, 113.0 + s * 0.55, zP + t * 0.95, 0.1, 0.08, yA - 0.04, '#4a4c52');
      boite(113.0 + s * 1.55 - 0.2, zP - 0.2, 113.0 + s * 1.55 + 0.2, zP + 0.2, false);
    }
    b(3.46, 0.14, 0.3, '#c8442e', 113.0, 3.98, zP);
    for (const g of tracteurFige('#d9772b', 0)) { g.translate(113.0, Y + yA, -340.4); L.push(g); }
    { const g = pneu(0.4, 0.22, 1); g.rotateZ(Math.PI / 2); g.translate(110.0, Y + 0.17, -343.0); L.push(g); }
    boite(111.8, -342.3, 114.2, -338.0, false); boite(109.6, -343.4, 110.4, -342.6, false);
    // l'établi contre le mur ouest, son étau, le panneau perforé et ses outils, la perceuse à colonne, la lampe
    b(0.8, 0.06, 4.6, BOIS, 105.8, 0.92, -341.6); for (const z of [-343.7, -339.5]) b(0.7, 0.88, 0.06, ANTH, 105.8, 0.46, z); b(0.7, 0.04, 4.4, ANTH, 105.8, 0.28, -341.6);
    b(0.22, 0.16, 0.14, '#2f5f9a', 106.0, 1.03, -343.2); b(0.04, 1.2, 3.6, '#d8cfbd', 105.25, 1.8, -341.6);
    for (let k = 0; k < 14; k++) b(0.03, 0.18 + (k % 3) * 0.08, 0.05, ['#c9302c', '#3b3f46', '#c9ccd1'][k % 3], 105.29, 1.55 + (k % 2) * 0.55, -343.1 + k * 0.22, 0, DET);
    b(0.4, 1.7, 0.4, '#3f6b3a', 105.9, 0.85, -338.4); b(0.25, 0.3, 0.45, '#3f6b3a', 105.9, 1.75, -338.4);
    boite(105.2, -343.95, 106.25, -339.25, false); boite(105.65, -338.65, 106.15, -338.15, false);
    // les rayonnages de pièces contre la cloison, leurs caisses de couleur
    for (const x of [107.2, 109.4]) {
      for (const s of [-1, 1]) for (const dx of [-1, 1]) b(0.06, 2.4, 0.06, '#2f5f9a', x + dx * 1.0, 1.25, zR + s * 0.3);
      for (let y = 0.25; y < 2.4; y += 0.6) { b(2.1, 0.04, 0.656, '#c9ccd1', x, y, zR); for (let k = 0; k < 3; k++) b(0.5, 0.28, 0.4, ['#e0b12a', '#2f5f9a', '#c9302c'][(k + Math.round(y * 5)) % 3], x - 0.65 + k * 0.65, y + 0.16, zR, 0, DET); }
      boite(x - 1.05, zR - 0.35, x + 1.05, zR + 0.35, false);
    }
    // les pneus en pile, un pneu debout ; le compresseur ; les fûts d'huile sur leur bac ; la potence ; le poste à souder ;
    // la fontaine de dégraissage
    for (const [x, z, n] of [[118.6, -344.0, 4], [119.9, -344.0, 3], [118.6, -342.7, 2]]) { for (let k = 0; k < n; k++) { cy(0.58, 0.58, 0.32, PNEU, x, 0.21 + k * 0.33, z, 16); cy(0.3, 0.3, 0.33, '#3a3a3e', x, 0.21 + k * 0.33, z, 12, 'y', DET); } boite(x - 0.6, z - 0.6, x + 0.6, z + 0.6, false); }
    b(1.3, 1.3, 0.36, PNEU, 116.0, 0.7, -344.5); boite(115.3, -344.75, 116.7, -344.25, false);
    cy(0.3, 0.3, 1.2, '#c9302c', 106.3, 0.5, -336.0, 12, 'x'); b(0.5, 0.35, 0.4, '#3b3f46', 106.3, 0.97, -336.0); boite(105.65, -336.35, 106.95, -335.65, false);
    b(1.5, 0.2, 0.9, '#e0b12a', 118.7, 0.15, -334.2); for (const [x, c2] of [[118.3, '#2f5f9a'], [119.1, '#2f6b3a']]) { cy(0.29, 0.29, 0.88, c2, x, 0.69, -334.2, 12); cy(0.3, 0.3, 0.04, '#5d626a', x, 0.9, -334.2, 12, 'y', DET); }
    boite(117.9, -334.7, 119.5, -333.7, false);
    tube([110.0, 0.05, -335.2], [110.0, 2.4, -335.2], 0.05, '#e0b12a'); tube([110.0, 2.4, -335.2], [111.4, 1.9, -335.2], 0.05, '#e0b12a'); tube([109.4, 0.11, -335.2], [110.8, 0.11, -335.2], 0.05, '#e0b12a');
    tube([111.4, 1.9, -335.2], [111.4, 1.2, -335.2], 0.01, NOIR, DET); b(0.12, 0.14, 0.12, '#e0b12a', 111.4, 1.15, -335.2, 0, DET);
    boite(109.3, -335.45, 110.25, -334.95, false);
    b(0.5, 0.7, 0.4, '#2f5f9a', 116.6, 0.4, -334.3); cy(0.11, 0.11, 1.2, '#2f6b3a', 117.1, 0.65, -334.3, 8); boite(116.3, -334.55, 117.25, -334.05, false);
    b(0.8, 0.9, 0.5, '#2f6b3a', 108.8, 0.5, -344.4); b(0.85, 0.05, 0.55, '#6b7076', 108.8, 0.97, -344.4); boite(108.35, -344.7, 109.25, -344.1, false);
    // le sol de l'atelier : béton peint, taches d'huile
    b(HG.x1 - HG.x0 - 0.4, 0.012, HG.at - HG.z0 - 0.3, '#7d8288', (HG.x0 + HG.x1) / 2, 0.056, (HG.z0 + HG.at) / 2, 0, SURF);
    contact.tache(113.0, -340.0, 1.3, 1.8, 0.35, Y + 0.08); contact.tache(118.5, -334.2, 0.7, 0.5, 0.3, Y + 0.08);
    L = LOTS.cuma;
  }

  /* -- l'aire de lavage des pulvérisateurs (Teddy : « une aire de lavage des pulvérisateurs avec récupération des
     effluents ») : la dalle en pente vers la grille centrale, ses rebords, le débourbeur et sa trappe, la cuve de stockage
     des effluents (couchée, verte), le nettoyeur haute pression et son enrouleur sur la potence, le panneau ; le
     pulvérisateur qu'on lave (Cooperative : le laveur et son jet) */
  {
    L = LOTS.cuma;
    const a = LAV, xm = (a.x0 + a.x1) / 2, zm = (a.z0 + a.z1) / 2;
    sole(a.x0, a.z0, a.x1, a.z1, '#9a958b', 0.06);
    for (const [x0, z0, x1, z1] of [[a.x0, a.z0, a.x1, a.z0 + 0.2], [a.x0, a.z0, a.x0 + 0.2, a.z1], [a.x1 - 0.2, a.z0, a.x1, a.z1 - 3]]) { b(x1 - x0, 0.16, z1 - z0, BETON, (x0 + x1) / 2, 0.14, (z0 + z1) / 2); boite(x0, z0, x1, z1, false); }
    b(a.x1 - a.x0 - 5, 0.02, 0.36, '#3b3f46', xm + 1.5, 0.072, zm, 0, SURF); for (let x = a.x0 + 4.5; x < a.x1 - 1.5; x += 0.25) b(0.025, 0.022, 0.34, '#6b7076', x, 0.074, zm, 0, DET);
    b(1.0, 0.05, 1.0, '#6b7076', a.x0 + 1.4, 0.085, a.z1 - 1.4);
    // la cuve des effluents contre le rebord ouest, son berceau, son trou d'homme, sa jauge
    cy(1.05, 1.05, 4.2, '#4f6b3a', a.x0 + 1.5, 1.25, zm - 1.4, 16, 'z'); for (const dz of [-1.4, 1.4]) b(1.6, 0.4, 0.3, BETON, a.x0 + 1.5, 0.26, zm - 1.4 + dz);
    cy(0.22, 0.22, 0.2, '#3b3f46', a.x0 + 1.5, 2.38, zm - 2.4, 10); b(0.06, 1.4, 0.06, '#e9ebe8', a.x0 + 2.6, 1.25, zm - 0.2, 0, DET);
    boite(a.x0 + 0.4, zm - 3.55, a.x0 + 2.6, zm + 0.75, false);
    // la potence, l'enrouleur, le nettoyeur haute pression (au sud-est, contre le rebord)
    b(0.2, 4.0, 0.2, '#5d626a', a.x1 - 0.6, 2.05, a.z0 + 0.8); tube([a.x1 - 0.6, 3.9, a.z0 + 0.8], [a.x1 - 3.2, 3.9, a.z0 + 2.4], 0.06, '#5d626a');
    cy(0.32, 0.32, 0.3, '#c9302c', a.x1 - 3.2, 3.6, a.z0 + 2.4, 12, 'x');
    b(0.8, 1.0, 0.6, '#e0b12a', a.x1 - 0.9, 0.56, a.z0 + 2.2); b(0.82, 0.08, 0.62, NOIR, a.x1 - 0.9, 1.1, a.z0 + 2.2);
    panneauPoteau(160, 100, LAVAGE, 0.9, 0.56, a.x1 + 0.02, 1.7, a.z0 + 4.2, Math.PI / 2, a.x1 + 0.1);
    boite(a.x1 - 0.75, a.z0 + 0.65, a.x1 - 0.45, a.z0 + 0.95, false); boite(a.x1 - 1.35, a.z0 + 1.85, a.x1 - 0.45, a.z0 + 2.55, false);
    objet(pulverisateur(), xm + 1.2, zm + 1.6, -Math.PI / 2, L, 0.06);
    plan.push({ t: 'r', x0: a.x0, z0: a.z0, x1: a.x1, z1: a.z1, c: '#a8a49a' });
    LAV.pulve = { x: xm + 1.2, z: zm + 1.6 }; LAV.laveur = { x: xm + 1.2, z: zm - 0.6 };
  }

  /* -- la cuve de GNR (le gazole non routier des tracteurs) : double paroi, couchée sur son socle de béton ; son évent, sa
     jauge ; le distributeur, son pistolet, son flexible ; les bornes de protection ; le panneau. Le bassin des eaux de
     lavage : hors-sol, en béton, son garde-corps, son panneau, la conduite qui vient de l'aire de lavage */
  {
    L = LOTS.cuma;
    const g = GNR, xm = (g.x0 + g.x1) / 2, zm = (g.z0 + g.z1) / 2;
    b(g.x1 - g.x0, 0.25, g.z1 - g.z0, BETON, xm, 0.125, zm);
    cy(0.85, 0.85, 3.6, '#2f6b3a', xm - 0.2, 1.2, zm - 0.3, 16, 'z'); for (const dz of [-1.2, 1.0]) b(1.4, 0.4, 0.3, '#5d626a', xm - 0.2, 0.45, zm - 0.3 + dz);
    b(0.45, 0.1, 0.45, '#3b3f46', xm - 0.2, 2.1, zm - 0.8); cy(0.03, 0.03, 0.9, '#5d626a', xm - 0.5, 2.5, zm - 1.6, 6, 'y', DET); b(0.06, 0.06, 0.4, '#e9ebe8', xm + 0.65, 1.6, zm - 0.6, 0, DET);
    b(0.4, 1.5, 0.55, '#e9ebe8', g.x1 - 0.35, 0.85, zm + 1.7); b(0.02, 0.25, 0.4, NOIR, g.x1 - 0.14, 1.3, zm + 1.7, 0, DET);
    tube([g.x1 - 0.13, 1.1, zm + 1.5], [g.x1 + 0.25, 0.35, zm + 1.2], 0.02, NOIR, DET);
    for (const z of [g.z0 + 0.25, g.z1 - 0.25]) { cy(0.08, 0.08, 1.0, JAUNE, g.x1 + 0.3, 0.5, z, 8); boite(g.x1 + 0.2, z - 0.1, g.x1 + 0.4, z + 0.1, false); }
    panneau(160, 100, GNR_P, 0.7, 0.44, g.x1 + 0.02, 1.6, zm - 0.6, Math.PI / 2);
    boite(g.x0, g.z0, g.x1, g.z1, false);
    plan.push({ t: 'r', x0: g.x0, z0: g.z0, x1: g.x1, z1: g.z1, c: '#4f6b3a' });
    const s = BAS, xb = (s.x0 + s.x1) / 2, zb = (s.z0 + s.z1) / 2;
    for (const [x0, z0, x1, z1] of [[s.x0, s.z0, s.x1, s.z0 + 0.25], [s.x0, s.z1 - 0.25, s.x1, s.z1], [s.x0, s.z0, s.x0 + 0.25, s.z1], [s.x1 - 0.25, s.z0, s.x1, s.z1]]) b(x1 - x0, 1.3, z1 - z0, BETON, (x0 + x1) / 2, 0.65, (z0 + z1) / 2);
    b(s.x1 - s.x0 - 0.5, 0.04, s.z1 - s.z0 - 0.5, EAU, xb, 1.0, zb, 0, LOTS.accueil);
    for (const [x0, z0, x1, z1] of [[s.x0, s.z1, s.x1, s.z1], [s.x1, s.z0, s.x1, s.z1], [s.x0, s.z0, s.x0, s.z1]]) gardeCorps(x0, z0, x1, z1, 1.3, L, 1.0, '#4f6b3a');
    panneau(160, 100, BASSIN, 0.7, 0.44, xb, 0.8, s.z1 + 0.02, 0);
    // (la conduite sort du mur ouest et file au ras du sol, sur ses colliers, à l'ouest du groupe froid, jusqu'au regard
    // où elle s'enterre : elle courait à 1,2 m sans support et traversait le caisson du groupe froid, 09/12/2026)
    { const xc = 128.1, zs = s.z1 - 0.7;
      tube([s.x0 + 0.1, 0.9, zs], [xc, 0.9, zs], 0.06, '#3b3f46', DET); tube([xc, 0.9, zs], [xc, 0.12, zs + 0.5], 0.06, '#3b3f46', DET);
      tube([xc, 0.12, zs + 0.5], [xc, 0.12, -327.9], 0.06, '#3b3f46', DET);
      for (let z = zs + 1.6; z < -328.3; z += 2.2) b(0.18, 0.06, 0.08, '#6b7076', xc, 0.03, z, 0, DET);
      b(0.62, 0.05, 0.62, '#5d626a', xc, 0.025, -327.6, 0, DET); b(0.5, 0.012, 0.5, '#3b3f46', xc, 0.056, -327.6, 0, DET); }
    boite(s.x0, s.z0, s.x1, s.z1);
    plan.push({ t: 'r', x0: s.x0, z0: s.z0, x1: s.x1, z1: s.z1, c: '#7d8f8f' });
  }

  /* -- les mâts d'éclairage de la cour (la nuit : leurs flaques, FLAQUES) ; deux arbres ; les extincteurs */
  {
    L = LOTS.accueil;
    for (const [x, z] of [[121.5, -285.0], [141.8, -297.6], [127.8, -305.0], [157.5, -296.6]]) {
      cy(0.08, 0.12, 7.0, '#8a9098', x, 3.5, z, 8); b(0.9, 0.1, 0.28, ANTH, x + 0.35, 7.0, z);
      L.push(teinter(B(0.7, 0.03, 0.22, LAMPE, x + 0.4, Y + 6.94, z), LAMPE, T.lampe)); FLAQUES.push([x + 0.4, z, 6.0]);
      boite(x - 0.15, z - 0.15, x + 0.15, z + 0.15, false);
    }
    for (const [x, z, e] of [[108.0, -289.0, 'tilleul'], [157.2, -287.0, 'erable']]) arbres.push([x, z, e, 7.5]);
    for (const [x, z] of [[CV.pS[0] - 0.6, CV.z1 + 0.3], [HG.x1 + 0.4, -333.6], [EMB.x0 - 0.3, -287.0]]) { cy(0.09, 0.09, 0.55, '#c8202a', x, 0.62, z, 8, 'y', DET); b(0.24, 0.32, 0.06, '#c8202a', x, 1.1, z + 0.02, 0, DET); }
  }

  /* -- les vignes des adhérents, sur les coteaux autour (VIGNES_C) : les mêmes travées que celles du monde (monde.js :
     vignes.fine, vignes.simple, vignes.loinG), posées sur la pente (cisaillées : chaque travée suit le sol d'un piquet à
     l'autre), en instances, par blocs de 30 m ; leurs piquets de tête, leur palissage, l'enherbement un rang sur deux et
     les tournières (des rubans sur le terrain), leurs rangs dans les collisions et sur la mini-carte. Le terrain dessous
     est de la terre (terrainNord). Dans vignes (monde.maj : de près, de loin), après les parcelles du monde */
  yield;
  {
    const rv = hasard(5531), m = new THREE.Matrix4(), cc = new THREE.Color(), fils = [], at = atDe(SURF);
    const P8 = [-0.5, ...[0, 1, 2, 3, 4, 5].map(i => -0.5 + (i + 0.5) / 6), 0.5]; // (le long d'une travée : son piquet, ses six ceps, son bout)
    const PALC = { chenin: PAL.chenin.map(h => new THREE.Color(h)), cabernet: PAL.cabernet.map(h => new THREE.Color(h)) };
    const TETE = [-1, 1].map(s2 => teinter(new THREE.BoxGeometry(0.11, 2.1, 0.11).translate(0, 1.0, 0).rotateX(s2 * 0.2), '#7d6b55'));
    // un ruban d'herbe sur le terrain, le long de z (de za à zb, centré en x, large de w), ou le long de x, par pas de 1,3 m
    const ruban = (P, c) => { const Q = P.map(([a, c2]) => [a, terrain(a, c2) + 0.05, c2]); at.quad(Q[0], Q[3], Q[2], Q[1], c, T.herbe, [0, 1, 0]); };
    const rubanZ = (x, za, zb, w, c) => { for (let z = za; z < zb - 0.01; z += 1.3) { const z2 = Math.min(zb, z + 1.3); ruban([[x - w / 2, z], [x + w / 2, z], [x + w / 2, z2], [x - w / 2, z2]], c); } };
    const rubanX = (z, xa, xb, w, c) => { for (let x = xa; x < xb - 0.01; x += 1.3) { const x2 = Math.min(xb, x + 1.3); ruban([[x, z - w / 2], [x2, z - w / 2], [x2, z + w / 2], [x, z + w / 2]], c); } };
    // (deux groupes : les trois parcelles au-dessus des Varennes, les trois autour de la coopérative ; chacun, de loin, un seul
    // maillage, un appel de dessin : vu du bourg, deux en tout)
    const GROUPES = [[], []];
    for (const [iv, [x0, z0, x1, z1, cep]] of VIGNES_C.entries()) {
      const q = col.parcelle(x0, z0, x1, z1, 2.2); q.cep = cep; q.zr1T = q.zr1;
      const pal = PALC[cep], blocs = new Map();
      for (let k = 0; k < q.n; k++) {
        const rx = q.xr + k * q.ecart;
        // (une travée est droite : son piquet, ses six ceps, posés sur une droite. Le rang est coupé en travées de 4,5 à 7 m
        // (les ceps de 75 cm à 1,17 m l'un de l'autre) là où leurs pieds restent au plus près du sol : chaque travée sur la
        // droite la plus proche de ses huit points (ses deux bouts, ses six pieds : moindres carrés), le découpage qui en
        // éloigne le moins le pire (programmation dynamique, au pas de 25 cm environ). 09/12/2026 : raccourcies jusqu'à
        // 3 m là où la pente se creuse, les travées serraient leurs six ceps à 50 cm)
        const N = Math.max(1, Math.round((q.zr1 - q.zr0) / 0.25)), pas = (q.zr1 - q.zr0) / N, Hs = 0.125, ns = Math.ceil((q.zr1 - q.zr0) / Hs) + 2;
        const Ys = new Float32Array(ns); for (let j = 0; j < ns; j++) Ys[j] = terrain(rx, q.zr0 + j * Hs);
        const yA = z => { const u = Math.max(0, Math.min(ns - 1.001, (z - q.zr0) / Hs)), j = Math.floor(u); return Ys[j] + (Ys[j + 1] - Ys[j]) * (u - j); };
        const ajuste = (za, l, out) => { let sy = 0, sty = 0, stt = 0; for (const t of P8) { const y = yA(za + (t + 0.5) * l); sy += y; sty += t * y; stt += t * t; } const a = sy / P8.length, b2 = sty / stt; let e = 0; for (const t of P8) e = Math.max(e, Math.abs(yA(za + (t + 0.5) * l) - a - b2 * t)); out[0] = a; out[1] = b2; return e; };
        // (d'abord le pire écart possible du rang, D ; puis, chaque travée à D au plus (à 4 cm si D est moindre), le découpage
        // aux travées les plus proches de 6 m, des ceps à un mètre comme dans les vignes du monde)
        const fit = [0, 0], dev = new Float32Array((N + 1) * 30).fill(-1), cout = new Float64Array(N + 1), prec = new Int32Array(N + 1);
        const ecart = (i, j) => { const k = j * 30 + (j - i); if (dev[k] < 0) dev[k] = Math.ceil(ajuste(q.zr0 + i * pas, (j - i) * pas, fit) * 200) / 200; return dev[k]; };
        const decoupe = (lim) => {
          cout.fill(Infinity); prec.fill(-1); cout[0] = 0;
          for (let j = 1; j <= N; j++) for (let i = j - 1; i >= 0 && (j - i) * pas <= 7.001; i--) {
            if ((j - i) * pas < 4.499 && !(i === 0 && j === N) || cout[i] === Infinity) continue;
            const e = ecart(i, j), l = (j - i) * pas, c = lim < 0 ? Math.max(cout[i], e) : e > lim ? Infinity : cout[i] + (l - 6) * (l - 6);
            if (c < cout[j]) { cout[j] = c; prec[j] = i; }
          }
          return cout[N];
        };
        decoupe(Math.max(decoupe(-1), 0.04));
        const coupes = []; for (let j = N; j > 0 && prec[j] >= 0; j = prec[j]) coupes.unshift([q.zr0 + prec[j] * pas, (j - prec[j]) * pas]);
        if (!coupes.length) coupes.push([q.zr0, q.zr1 - q.zr0]); // (un rang de 7 à 9 m : aucun ne l'a ici)
        for (const [z, l] of coupes) {
          // (un manquant : un ou deux ceps absents au bout d'une longue travée, les autres à leur écart)
          let len = l;
          if (rv() < 0.1 && l > 5.7) len -= Math.min(l - 4.6, 0.8 + rv() * 0.6);
          cc.copy(pal[Math.floor(rv() * pal.length)]);
          ajuste(z, len, fit);
          const cle = Math.floor((rx - x0) / 30) + ',' + Math.floor((z + len / 2 - z0) / 30);
          if (!blocs.has(cle)) blocs.set(cle, { t: [], y: [] });
          blocs.get(cle).t.push(rx, z + len / 2, len, 0.92 + rv() * 0.16, 0.9 + rv() * 0.2, cc.r, cc.g, cc.b); blocs.get(cle).y.push(fit[0], fit[1]);
        }
        // le palissage (trois fils, d'un piquet à l'autre, sur le terrain), les piquets de tête et leurs haubans
        for (const y of [0.62, 1.15, 1.55]) for (let za = q.zr0 - 0.1; za < q.zr1 + 0.1 - 0.01; za += 3) { const zb = Math.min(q.zr1 + 0.1, za + 3); fils.push(rx, terrain(rx, za) + y, za, rx, terrain(rx, zb) + y, zb); }
        for (const s2 of [-1, 1]) {
          const zb = s2 < 0 ? q.zr0 - 0.15 : q.zr1 + 0.15, yb = terrain(rx, zb);
          SURF.push(deplacer(TETE[s2 < 0 ? 0 : 1].clone(), rx, yb, zb));
          fils.push(rx, yb + 1.95, zb + s2 * 0.4, rx, terrain(rx, zb + s2 * 1.5), zb + s2 * 1.5);
        }
        contactPente(rx, q.zr0, q.zr1);
      }
      for (let k = 0; k < q.n - 1; k += 2) rubanZ(q.xr + (k + 0.5) * q.ecart, q.zr0 - 0.6, q.zr1 + 0.6, 1.15, k % 4 ? '#8a9a4c' : '#7f9046');
      rubanX(z0 + 0.8, x0, x1, 1.6, '#7f9046'); rubanX(z1 - 0.8, x0, x1, 1.6, '#7f9046');
      GROUPES[iv < 3 ? 0 : 1].push({ q, blocs });
      plan.push({ t: 'r', x0, z0, x1, z1, c: '#7a5c3f' }, { t: 'rangs', q, c: cep === 'chenin' ? '#b39a74' : '#9c6c58' });
    }
    for (const G of GROUPES) {
      const listes = G.flatMap(({ blocs }) => [...blocs.values()]), nt = listes.reduce((a, l) => a + l.t.length / 8, 0), loin = new THREE.InstancedMesh(vignes.loinG, vignes.mat, nt);
      // (la boîte du groupe : la distance de la caméra au groupe décide de près ou de loin, monde.js maj)
      const q = { x0: Math.min(...G.map(g => g.q.x0)), z0: Math.min(...G.map(g => g.q.z0)), x1: Math.max(...G.map(g => g.q.x1)), z1: Math.max(...G.map(g => g.q.z1)) };
      let it = 0;
      const blocsP = [];
      for (const { t: travees, y: ajustes } of listes) {
        const n2 = travees.length / 8, im = new THREE.InstancedMesh(vignes.fine, vignes.mat, n2), bb = new THREE.Box3(), i0 = it;
        let sx = 0, sz = 0;
        for (let i = 0; i < n2; i++) {
          const o = i * 8, x = travees[o], zc = travees[o + 1], len = travees[o + 2], yc = ajustes[i * 2], pente = ajustes[i * 2 + 1];
          sx += x; sz += zc;
          bb.expandByPoint(v0.set(x - 0.4, yc - Math.abs(pente) / 2, zc - len / 2)).expandByPoint(v0.set(x + 0.4, yc + Math.abs(pente) / 2 + 2, zc + len / 2));
          // (comme les travées du monde, l'échelle (ey, ex, len) ; ici cisaillée : la travée monte de pente le long de sa
          // longueur, sur la droite ajustée à ses pieds)
          m.set(travees[o + 4], 0, 0, x, 0, travees[o + 3], pente, yc, 0, 0, len, zc, 0, 0, 0, 1);
          im.setMatrixAt(i, m); im.setColorAt(i, cc.setRGB(travees[o + 5], travees[o + 6], travees[o + 7]));
          loin.setMatrixAt(it, m); loin.setColorAt(it++, cc);
        }
        im.castShadow = true; im.receiveShadow = true; im.renderOrder = ORDRE.vegetal; im.name = 'vigne des adhérents'; im.computeBoundingSphere(); im.customDepthMaterial = vignes.prof; // (la passe d'ombre des rangs : monde.js)
        scene.add(im); blocsP.push({ im, x: sx / n2, z: sz / n2, t: Float32Array.from(travees), i0, n: n2, traite: new Uint8Array(n2), b: bb.clone() });
        porteurs.push(porteur(im, bb));
      }
      loin.receiveShadow = true; loin.renderOrder = ORDRE.vegetal; loin.name = 'vigne des adhérents, de loin'; loin.visible = false; loin.computeBoundingSphere();
      scene.add(loin);
      vignes.push({ q, loin, blocs: blocsP, adherents: true });
    }
    const gf = new THREE.BufferGeometry(); gf.setAttribute('position', new THREE.Float32BufferAttribute(fils, 3));
    const lf = lignesFil(gf, '#3d3833', 0.004); // (le fil du palissage, fondu au loin comme celui du domaine : modeles.js lignesFil) lf.renderOrder = ORDRE.vegetal; lf.name = 'palissage des adhérents'; lf.matrixAutoUpdate = false; scene.add(lf);
    // (des lignes d'un pixel : au-delà de 120 m, elles ne feraient que des traits sur les champs ; un appel de dessin de moins
    // vu du bourg)
    gf.computeBoundingBox(); lod.ajouter(lf, { portee: 120, boite: gf.boundingBox });
    PALISSAGE.push(lf);
  }

  /* -- un chemin de terre, de la route aux vignes du bas (celles où la CUMA va prétailler : Cooperative) */
  yield;
  {
    const at = atDe(SURF), xa = 56.1, i = (() => { let best = 0, d = Infinity; for (let k = 0; k < n; k++) { const e = Math.abs(R.x[k] - xa); if (e < d) { d = e; best = k; } } return best; })();
    const z0 = R.z[i] - DEMI - 0.55, z1 = VIGNES_C[3][3] + 0.2;
    for (let z = z0; z > z1; z -= 1) { const za = z, zb = Math.max(z1, z - 1), P = [[xa - 1.5, za], [xa + 1.5, za], [xa + 1.5, zb], [xa - 1.5, zb]].map(([x, zz]) => [x, terrain(x, zz) + 0.03, zz]); at.quad(P[0], P[1], P[2], P[3], '#7a5c3f', T.terre, [0, 1, 0]); }
    CHEMIN_V.x = xa; CHEMIN_V.i = i; CHEMIN_V.z0 = VIGNES_C[3][1]; CHEMIN_V.z1 = VIGNES_C[3][3]; // (la parcelle où l'on prétaille : son bout nord, son bout sud)
  }

  /* -- les ateliers (barres, quadrilatères) rendent leurs géométries dans leur liste ; les voitures garées y sont notées */
  for (const [l, a] of ATS) l.push(...a.geos());
  for (const [lot, P] of GAR) for (const g of lot) { g.userData.plage = P; LOTS.accueil.push(g); }
  // un maillage d'une liste : ses géométries nettoyées (ni uv ni index), fusionnées et indexées ; les plages des voitures
  // garées notées (comme monde.js, Grille : effacerDuDecor, main.js, les efface quand on les prend)
  const maillage = (liste, mat, nom, ombre = true) => {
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
    const geo = indexer(fusion(liste), true), m = new THREE.Mesh(geo, mat);
    for (let i = 0; i < plages.length; i += 3) plages[i].morceaux.push({ m, i0: plages[i + 1], n: plages[i + 2] });
    m.castShadow = ombre; m.receiveShadow = true; m.renderOrder = ORDRE.bati; m.name = nom; m.matrixAutoUpdate = false;
    geo.computeBoundingBox(); geo.computeBoundingSphere();
    return m;
  };
  const proche = new THREE.Group(); proche.name = 'la coopérative, de près'; proche.matrixAutoUpdate = false;
  const lots = {};
  yield;
  for (const [k, l] of Object.entries(LOTS)) if (l.length) lots[k] = maillage(l, MAT, 'la coopérative : ' + k);
  yield;
  scene.add(lots.route); porteurs.push(porteur(lots.route, lots.route.geometry.boundingBox)); // (la route, ses balises, ses glissières, la haie : partout)
  for (const k of ['accueil', 'cave', 'cuma']) { proche.add(lots[k]); porteurs.push(porteur(lots[k], lots[k].geometry.boundingBox)); }
  const surf = maillage(SURF, MAT, 'la coopérative : sols', false); surf.renderOrder = ORDRE.sol; scene.add(surf);
  const det = maillage(DET, MAT, 'la coopérative : détails'); proche.add(det);
  yield;
  const int = maillage(INT, MAT, 'la coopérative : dedans', false); proche.add(int);
  const trans = maillage(TRANS, MAT_VITRINE, 'la coopérative : grillages, polyester', false); trans.renderOrder = 3; proche.add(trans);
  if (VIT.length) {
    // (les vitres de chaque voiture : leur plage dans le maillage, qu'on efface quand on la prend, comme leurs triangles)
    let n0 = 0;
    // (chacune indexée à part avant la fusion : sa plage en sommets du maillage fini, quartier.js, 23/12/2026)
    const gs = VIT.map(([g, P]) => { const h = indexer(g.index ? g.toNonIndexed() : g, true), k = h.attributes.position.count; P.vitres.morceaux.push({ m: null, i0: n0, n: k }); n0 += k; return h; });
    const mv = new THREE.Mesh(fusion(gs), MAT_VITRE);
    mv.renderOrder = 3; mv.matrixAutoUpdate = false; mv.name = 'la coopérative : vitres des voitures garées';
    for (const [, P] of VIT) P.vitres.morceaux[0].m = mv;
    proche.add(mv);
  }
  scene.add(proche);
  // de loin (au-delà d'environ 190 m au palier moyen) : la silhouette, un seul appel de dessin
  const loin = maillage(silhouette(), MAT, 'la coopérative, de loin', false); loin.visible = false; scene.add(loin);
  // (les morceaux fusionnés, oubliés : la fermeture laissée dans plusTard vit autant que le monde et garderait sinon ces
  // listes, et chacune de leurs géométries d'avant la fusion, en flottants : 13 Mo de tampons et 4 Mo de tas pour rien, mesurés
  // dans un instantané du tas)
  for (const l of [...Object.values(LOTS), DET, INT, SURF, TRANS, GAR, VIT]) l.length = 0;
  ATS.clear();
  const BOITE = new THREE.Box3(new THREE.Vector3(COOP.x0, Y - 1, COOP.z0), new THREE.Vector3(COOP.x1, Y + 14, COOP.z1));
  lod.ajouter(proche, { niveaux: [proche, loin], tailles: [0.5], boite: BOITE });
  lod.ajouter(det, { taille: 0.14, boite: det.geometry.boundingBox });
  lod.ajouter(int, { portee: 75, boite: int.geometry.boundingBox });
  lod.ajouter(trans, { taille: 0.36, boite: trans.geometry.boundingBox });

  /* -- les collisions (posées une fois les herbes semées) ; les murs et les bâtiments comptent pour la caméra du dehors */
  const portailB = { b: null };
  plusTard.push(() => {
    for (const [x0, z0, x1, z1, haut, h] of boites) { const bo = col.boite(x0, z0, x1, z1); bo.haut = haut; if (h) bo.h = h; }
    for (const q of boitesO) { const [x, z, w, d, rot, P] = q, bo = col.boiteO(x, z, w, d, rot); bo.haut = false; if (P) P.boite = bo; lier(q, bo); } // (lier : la boîte d'une balise, d'un panneau, mobilier.js)
    for (const [x, z, h] of arbres) col.boiteC(x, z, 0.5, 0.5);
    // le portail fermé (la nuit) : une boîte qu'on retire le jour
    portailB.b = col.boite(GATE.x - 0.1, GATE.z0, GATE.x + 0.35, GATE.z1); col.retirer(portailB.b);
  });
  for (const [x, z, e, h] of arbres) planter(e, x, terrain(x, z), z, h);

  /* -- le réseau (lieux.reseau) : une impasse, de l'embranchement sur la route du château au fond de la cour (un nœud tous
     les 8 m de la route ; le premier, le point de la route du château où elle s'embranche) */
  const reseau = [];
  {
    const pts = [[+ROUTE.x[JC].toFixed(2), +ROUTE.z[JC].toFixed(2)]];
    for (let i = 10; i < n - 4; i += 8) pts.push([+R.x[i].toFixed(2), +R.z[i].toFixed(2)]);
    pts.push([+R.x[n - 1].toFixed(2), +R.z[n - 1].toFixed(2)], [116, -286.5], [123.5, -293.5], [124.5, -306], [124.5, -321]);
    reseau.push(pts);
    reseau.push([[123.5, -293.5], [140, -293.5], [170, -293.5]]); // (vers la cuverie et l'embouteillage)
  }
  const lieuxC = {
    portail: { x: GATE.x, z: (GATE.z0 + GATE.z1) / 2 }, entree: { x: 116, z: -286.5 }, caveau: { x: 134.2, z: -284.6, h: 0 },
    hangar: { x: 124.5, z: -321 }, cuverie: { x: 170, z: -293.5 }, garees, machines: MACHINES, plan: COOP_PLAN, y: Y,
    cheminV: CHEMIN_V, portailM: portail, portailB, lavage: { pulve: LAV.pulve, laveur: LAV.laveur },
    toits: [{ x0: HG.x0, z0: HG.z0, x1: HG.x1, z1: HG.z1, y: Y + 5.6 }, { x0: CV.x0, z0: CV.z0, x1: CV.x1, z1: CV.z1, y: Y + 8.6 }, { x0: RC.x0, z0: RC.z0, x1: RC.x1, z1: RC.z1, y: Y + 5.9 }],
    flaques: FLAQUES,
  };
  return { lieux: lieuxC, reseau, portail, portailB, terrain: TERRAIN_N, cuves: CUVES, palissage: PALISSAGE, proche, loin };
}

// La silhouette de loin : les volumes (cuverie, embouteillage, bureaux, caveau, hangar, auvent), les cuves en prismes à
// huit pans et leurs chapeaux, la passerelle, la tour ; un seul maillage, sans ombre (au-delà de 190 m, l'ombre ne se
// voit pas)
function silhouette() {
  const l = [], c = (x0, z0, x1, z1, h, col) => l.push(B(x1 - x0, h, z1 - z0, col, (x0 + x1) / 2, Y + h / 2, (z0 + z1) / 2));
  c(CV.x0, CV.z0, CV.x1, CV.z1, CV.h, BARD); l.push(B(CV.x1 - CV.x0, 0.9, CV.z1 - CV.z0 + 0.05, BORDEAUX, (CV.x0 + CV.x1) / 2, Y + CV.h - 0.45, (CV.z0 + CV.z1) / 2));
  l.push(...toit(CV.x1 - CV.x0, CV.z1 - CV.z0, 1.8, TOLE, (CV.x0 + CV.x1) / 2, Y + CV.h, (CV.z0 + CV.z1) / 2, false, { egout: 0.45, rive: 0.3, ep: 0.14, dessous: SOUS_TOLE, mur: BARD, faitiere: TOLE }));
  c(EMB.x0, EMB.z0, EMB.x1, EMB.z1, EMB.h, BARD); l.push(...toit(EMB.x1 - EMB.x0, EMB.z1 - EMB.z0, 1.2, TOLE, (EMB.x0 + EMB.x1) / 2, Y + EMB.h, (EMB.z0 + EMB.z1) / 2, false, { egout: 0.35, rive: 0.25, ep: 0.12, dessous: SOUS_TOLE, mur: BARD, faitiere: TOLE }));
  c(BUR.x0, BUR.z0, BUR.x1, BUR.z1, BUR.h + 0.45, ENDUIT); c(CAV.x0, CAV.z0, CAV.x1, CAV.z1, CAV.h + 0.4, PIERRE);
  c(HG.x0, HG.z0, HG.x1, HG.z1, HG.hAv, '#7d8a7a'); c(RC.x0, RC.z0, RC.x1, RC.z1, 0.3, TOLE); l[l.length - 1].translate(0, 7.2, 0);
  c(112.5, -277.6, 117.5, -273.6, 3.2, BLANC);
  for (const [ri, R0] of RANGS.entries()) COLS.forEach((x, k) => { if (ri === 2 && k === 3) return; l.push(C(R0.r, R0.r, R0.h, 8, INOX, x, Y + R0.h / 2, R0.z, 'y', 0, 0), C(0.3, R0.r, 0.85, 8, INOX, x, Y + R0.h + 0.42, R0.z, 'y', 0, 1)); });
  l.push(B(W1.x1 - W1.x0, 1.2, W1.z1 - W1.z0, GALVA, (W1.x0 + W1.x1) / 2, Y + W1.y + 0.5, (W1.z0 + W1.z1) / 2));
  c(135.4, -337, 137.8, -329.4, 13.2, '#6b7076');
  return l;
}

/* ---------------------------------------------------------------- le matériel de la CUMA, dessiné en code
   Chaque modèle rend des géométries dans son repère (l'avant vers +z, au sol, le milieu des essieux à l'origine), à poser
   dans le décor ; les roues partagées (engins.js : roue, pneuAgricole) sont copiées (le décor les fusionne et les libère). */
const pneu = (r, l, cote, n = 14) => { const g = pneuAgricole(r, l, n, cote, Math.max(8, n - 4)).clone(); g.userData = { roue: 1 }; return g; };
// Le tracteur vigneron étroit (1,5 m hors tout) : capot étroit et sa calandre, masse avant, la cabine (quatre montants,
// toit, vitres teintées), les ailes des roues arrière, le siège, le volant, l'échappement, le relevage arrière. Rend
// { corps, roues : [{ g, x, y, z, r }] (avant gauche, avant droite, arrière gauche, arrière droite ; g centrée), poste }
// (12/12/2026 : deux marchepieds à gauche, devant la roue arrière ; porte : la vitre de la portière gauche et sa poignée à
// part, dans le repère de sa charnière, le montant avant (0,52, 0, 0,08) : machineConduite, qu'on conduit)
export function tracteurEtroit(couleur = '#2f6b3a', porte = false) {
  const L = [], at = new Atelier(), F = '#2b2c31', G = '#3b3d44';
  L.push(B(0.5, 0.32, 3.0, F, 0, 0.5, 0.15));                                                     // le châssis
  bloc(at, [[-0.33, 0.6, 0.15], [0.33, 0.6, 0.15], [0.3, 0.6, 1.9], [-0.3, 0.6, 1.9], [-0.31, 1.32, 0.15], [0.31, 1.32, 0.15], [0.28, 1.12, 1.9], [-0.28, 1.12, 1.9]], couleur, T.carrosserie);
  L.push(B(0.5, 0.36, 0.04, '#1d1d1d', 0, 0.86, 1.92), B(0.6, 0.3, 0.25, F, 0, 0.55, 2.05));     // la calandre, la masse avant
  for (const s of [-1, 1]) L.push(B(0.04, 0.12, 0.2, '#f4f1ea', s * 0.26, 1.02, 1.9));           // les phares
  // la cabine : plancher, quatre montants, le toit, les vitres (devant, derrière, les portes)
  L.push(B(1.08, 0.06, 1.2, F, 0, 1.12, -0.5));
  for (const [x, z] of [[-0.52, 0.08], [0.52, 0.08], [-0.52, -1.08], [0.52, -1.08]]) L.push(B(0.06, 1.42, 0.06, G, x, 1.84, z));
  L.push(peint(B(1.16, 0.1, 1.36, couleur, 0, 2.58, -0.5), couleur), B(1.0, 0.03, 1.2, '#d9dcdf', 0, 2.52, -0.5));
  // (celui qu'on conduit, porte : ses vitres à part, transparentes, on y voit le conducteur : machineConduite)
  const vitres = porte ? [] : L;
  vitres.push(B(0.98, 1.2, 0.02, VITRE, 0, 1.86, 0.08), B(0.98, 1.0, 0.02, VITRE, 0, 1.96, -1.08));
  for (const s of [-1, 1]) if (!porte || s < 0) { vitres.push(B(0.02, 1.2, 1.1, VITRE, s * 0.52, 1.86, -0.5)); L.push(B(0.03, 0.03, 0.18, '#c9ccd1', s * 0.535, 1.6, -0.2)); }
  for (const y of [0.42, 0.8]) L.push(B(0.26, 0.04, 0.3, F, 0.66, y, 0.0)); L.push(B(0.04, 0.5, 0.04, F, 0.78, 0.62, 0.0)); // (les marchepieds)
  for (const s of [-1, 1]) L.push(B(0.02, 0.1, 0.06, G, s * 0.6, 2.2, 0.12), B(0.02, 0.22, 0.14, '#1d1d1d', s * 0.68, 2.12, 0.16)); // les rétroviseurs
  // le siège, le volant ; les ailes arrière ; l'échappement ; le relevage
  L.push(B(0.44, 0.1, 0.42, '#2b2b30', 0, 1.42, -0.62), B(0.44, 0.5, 0.08, '#2b2b30', 0, 1.7, -0.86));
  for (const s of [-1, 1]) { L.push(peint(B(0.36, 0.05, 1.0, couleur, s * 0.62, 1.34, -0.8), couleur), peint(B(0.36, 0.5, 0.05, couleur, s * 0.62, 1.1, -0.3), couleur)); }
  L.push(C(0.045, 0.045, 1.2, 8, '#3a3a3e', 0.36, 1.9, 0.25), C(0.06, 0.05, 0.12, 8, '#2b2b30', 0.36, 2.55, 0.25));
  for (const s of [-1, 1]) L.push(B(0.08, 0.08, 0.7, G, s * 0.3, 0.6, -1.5));
  L.push(B(0.7, 0.1, 0.1, G, 0, 1.0, -1.65));
  const corps = [...L, ...at.geos()];
  const roues = [];
  for (const [x, y, z, r, l] of [[-0.55, 0.4, 1.2, 0.4, 0.22], [0.55, 0.4, 1.2, 0.4, 0.22], [-0.62, 0.62, -0.8, 0.62, 0.3], [0.62, 0.62, -0.8, 0.62, 0.3]]) roues.push({ g: pneu(r, l, x > 0 ? 1 : -1), x, y, z, r });
  const portiere = porte ? [B(0.03, 0.03, 0.18, '#c9ccd1', 0.015, 1.6, -0.28)] : null, porteVitre = porte ? [B(0.02, 1.2, 1.1, VITRE, 0, 1.86, -0.58)] : null;
  return { corps, roues, porte: portiere, porteVitre, vitres: porte ? vitres : null, poste: { assise: 1.47, plancher: 1.15, volant: new THREE.Vector3(0, 1.75, -0.16), rayon: 0.18, inclinaison: -0.7 }, siege: new THREE.Vector3(0, 1.15 - 0.62, -0.62) };
}
const peint = (g, c) => teinter(g, c, T.carrosserie);
// la prétailleuse, portée à l'avant et déportée à droite (x < 0 : la droite du tracteur) : le bras, le mât, deux colonnes
// de disques qui passent sur le rang. disques : à part (ils tournent)
export function pretailleuse(couleur = '#d9772b') {
  const L = [], at = new Atelier();
  L.push(B(0.3, 0.3, 0.3, '#3b3d44', 0, 0.8, 2.3));
  barre(at, [0, 0.8, 2.3], [-1.1, 0.9, 2.4], 0.06, couleur, T.carrosserie);
  L.push(peint(B(0.16, 1.9, 0.16, couleur, -1.1, 1.3, 2.45), couleur), B(0.4, 0.2, 0.3, '#3b3d44', -1.1, 2.25, 2.45));
  // (deux colonnes de part et d'autre du rang, décalées, les disques de l'une entre ceux de l'autre : [géométries centrées
  // sur l'axe de la colonne, x, z])
  const disques = [[-1.3, 2.35, 0], [-0.9, 2.6, 0.1]].map(([x, z, dy]) => {
    const g = [C(0.035, 0.035, 1.5, 8, '#3b3d44', 0, 1.3, 0)];
    for (let k = 0; k < 7; k++) g.push(C(0.26, 0.26, 0.012, 14, '#c9ccd1', 0, 0.7 + dy + k * 0.2, 0, 'y', 0, 3), C(0.07, 0.07, 0.04, 8, '#3b3d44', 0, 0.7 + dy + k * 0.2, 0));
    return [g, x, z];
  });
  L.push(B(0.7, 0.1, 0.5, '#3b3d44', -1.1, 2.1, 2.47));
  return { corps: [...L, ...at.geos()], disques };
}
// la machine à vendanger automotrice : deux flancs qui enjambent le rang, le pont qui les relie, la tête de récolte (les
// secoueurs), deux bennes inox en haut, la cabine vitrée à l'avant, la plate-forme et son échelle, quatre roues
// (12/12/2026, on la conduit : main.js, machines ; la cabine haussée de 25 cm, on s'y assoit la tête sous le toit ;
// l'échelle sur le flanc gauche, devant la roue arrière, comme celle de l'enjambeur : gestes.js, MONTEES.enjambeur ;
// conduite : les roues à part, centrées, pour machineConduite)
export const VENDANGEUSE = { echelle: { x: 1.78, z0: 0.95, z1: 1.35, pas: 0.3 }, palier: 3.78, porte: { x: 0.7, z: 0.8 } };
export function machineVendanger(conduite = false) {
  const L = [], R0 = '#b8442e', W = '#eceae4', F = '#2b2c31', E = VENDANGEUSE.echelle;
  for (const s of [-1, 1]) {
    L.push(peint(B(0.55, 2.5, 4.6, R0, s * 1.05, 1.95, -0.1), R0), B(0.56, 0.5, 4.4, W, s * 1.05, 0.95, -0.1));
    L.push(B(0.6, 0.6, 0.6, F, s * 1.05, 0.75, 1.6), B(0.6, 0.6, 0.6, F, s * 1.05, 0.75, -1.8));
    L.push(B(0.3, 1.4, 3.4, '#5d626a', s * 0.55, 1.4, -0.2)); // (les secoueurs, dans le tunnel)
  }
  L.push(peint(B(2.65, 0.6, 4.6, R0, 0, 3.4, -0.1), R0));
  for (const s of [-1, 1]) L.push(B(1.1, 1.0, 2.0, INOX, s * 0.68, 4.2, -1.1), B(1.14, 0.06, 2.04, INOX2, s * 0.68, 4.72, -1.1));
  L.push(peint(B(1.5, 0.1, 1.45, W, 0, 5.32, 1.4), W), B(1.5, 0.1, 1.4, F, 0, 3.72, 1.4));
  // la cabine : une boîte de verre teinté ; conduite, quatre montants et des vitres transparentes (on y voit le conducteur)
  const vitres = [];
  if (!conduite) L.push(B(1.4, 1.55, 1.3, VITRE, 0, 4.5, 1.4));
  else {
    for (const [x, z] of [[-0.69, 0.76], [0.69, 0.76], [-0.69, 2.04], [0.69, 2.04]]) L.push(B(0.06, 1.55, 0.06, F, x, 4.5, z));
    vitres.push(B(1.32, 1.5, 0.02, VITRE, 0, 4.5, 2.04), B(1.32, 1.5, 0.02, VITRE, 0, 4.5, 0.76), B(0.02, 1.5, 1.22, VITRE, -0.69, 4.5, 1.4), B(0.02, 1.5, 1.22, VITRE, 0.69, 4.5, 1.4));
  }
  // la plate-forme, sa rambarde avant ; l'échelle (deux montants jusqu'au-dessus de la rambarde, un barreau tous les 30 cm)
  L.push(B(0.8, 0.06, 1.0, F, 1.4, 3.75, 1.3), B(0.04, 0.9, 0.04, F, 1.78, 4.2, 1.8), B(0.04, 0.04, 0.5, F, 1.78, 4.65, 1.57));
  for (const z of [E.z0, E.z1]) L.push(B(0.05, 4.75, 0.05, F, E.x, 2.37, z));
  for (let y = 0.3; y < VENDANGEUSE.palier - 0.1; y += E.pas) L.push(B(0.04, 0.035, E.z1 - E.z0, F, E.x, y, (E.z0 + E.z1) / 2));
  L.push(B(0.42, 0.05, 0.06, F, E.x - 0.2, 1.6, E.z0), B(0.42, 0.05, 0.06, F, E.x - 0.2, 1.6, E.z1)); // (ses attaches au flanc)
  const roues = [];
  for (const [x, z, r] of [[-1.05, 1.6, 0.6], [1.05, 1.6, 0.6], [-1.05, -1.8, 0.6], [1.05, -1.8, 0.6]]) { const g = pneu(r, 0.34, x > 0 ? 1 : -1); if (!conduite) g.translate(x + (x > 0 ? 0.1 : -0.1), r, z); roues.push(g); }
  if (conduite) return { corps: L, roues, vitres };
  return [...L, ...roues];
}
/* ---------------------------------------------------------------- les machines qu'on conduit
   (Teddy, 12/12/2026 : « il faut pouvoir utiliser les machines la bas, les voler quoi » ; main.js, machines) : la même
   interface que les véhicules du domaine (engins.js : tracteur ; enjambeur.js) pour la conduite (vehicules.js : Tracteur,
   groupe, caisse, roues, pivots, volant, dims), les gestes (gestes.js : montee, siege, porte), l'animation (le poste) :
   genre 'etroit' (un tracteur vigneron étroit ; o.pretailleuse : celui de la CUMA, sa prétailleuse à l'avant), 'vendangeuse'
   (la machine à vendanger), 'enjambeurC' (l'enjambeur de la CUMA, celui d'enjambeur.js, ses bras repliés), 'elevateur'
   (le chariot élévateur, remorque.js : chariot ; son origine ramenée à l'essieu avant, les roues arrière directrices :
   arriere, que main.js, Machine, tourne à l'envers). Les mêmes origines que dans le décor : prise, elle est où elle était. */
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const verre = gs => { const m = new THREE.Mesh(fusion(gs), MAT_VITRE); m.receiveShadow = true; m.userData.jetable = true; return fixe(m); }; // (les vitres : transparentes)
const maille = (gs, ombre = true) => { const m = new THREE.Mesh(fusion(gs.map(g => g.index ? g.toNonIndexed() : g)), MAT); m.castShadow = ombre; m.receiveShadow = true; m.userData.jetable = true; return fixe(m); };
function volantDe(caisse, c, inclinaison, r) {
  const support = new THREE.Group(); support.position.copy(c); support.rotation.x = inclinaison; caisse.add(fixe(support));
  const v = new THREE.Mesh(fusion([teinter(new THREE.TorusGeometry(r, 0.02, 4, 14).rotateX(Math.PI / 2), '#1f1f23'), B(r * 1.9, 0.025, 0.04, '#2a2a2e'), C(0.04, 0.04, 0.05, 8, '#3b3d44', 0, 0.01, 0)]), MAT);
  v.userData.jetable = true; support.add(v); return v;
}
export function machineConduite(genre, o = {}) {
  if (genre === 'enjambeurC') { const m = enjambeur(); deplierEnjambeur(m, 0); return m; }
  if (genre === 'elevateur') {
    const ch = chariot(o.couleur || '#d2562c'), D = 0.62, vide = () => new THREE.Object3D();
    for (const c of [...ch.caisse.children, ch.rouesAv[0], ...ch.pivots]) { c.position.z -= D; c.updateMatrix(); }
    const s = ch.siege.clone(); s.z -= D;
    return {
      groupe: ch.groupe, caisse: ch.caisse, volant: ch.volant, gyro: ch.gyro, tablier: ch.tablier,
      rouesAv: [ch.rouesAv[0], vide()], rouesAr: [vide(), vide()], pivots: [vide(), vide()], arriere: { pivots: ch.pivots, roues: ch.rouesAr },
      siege: s, volantCentre: V3(0, 1.33, 0.15 - D), volantRayon: 0.16, volantInclinaison: -0.8, plafond: () => 2.05,
      dims: { rAv: 0.3, rAr: 0.22, yAv: 0.3, yAr: 0.22, emp: 1.34, zAv: 0, zAr: -1.34, xAv: 0.43, xAr: 0.38, off: [0.4, -0.55, -1.2], r: 0.62, pivot: V3(0, 0.5, -0.7),
        assise: ch.poste.assise, plancher: ch.poste.plancher, emprise: [[-0.58, 0.58, -1.88, 1.68]] },
      montee: { genre: 'chariot', x: 0.56, z: -0.55, F: ch.poste.plancher },
      echappement: [0.3, 0.3, -1.9],
      // (ses phares de travail, sur les montants du toit de protection ; ses feux à l'arrière du contrepoids)
      phares: eclairage({ av: [0.42, 1.9, -0.3], ar: [0.45, 0.95, -1.88], halo: 0.08 }, ch.caisse, ch.groupe),
    };
  }
  // le gerbeur du domaine (remorque.js : transpalette) : on le conduit debout, à l'arrière, les mains à la poignée du timon
  // (poste.debout : anim.js) ; son origine aux galets sous les fourches, sa roue motrice dirige
  if (genre === 'gerbeur') {
    const ch = transpalette(), D = 2.12, vide = () => new THREE.Object3D(), pied = TRANSPALETTE.pied.z - D;
    for (const c of [...ch.caisse.children, ch.rouesAv[0], ch.pivots[0]]) { c.position.z -= D; c.updateMatrix(); }
    return {
      groupe: ch.groupe, caisse: ch.caisse, volant: ch.volant, gyro: ch.gyro, tablier: ch.tablier, elec: true,
      rouesAv: [ch.rouesAv[0], vide()], rouesAr: [vide(), vide()], pivots: [vide(), vide()], arriere: { pivots: [ch.pivots[0], vide()], roues: [ch.rouesAr[0], vide()] },
      siege: V3(0, 0.147, pied), debout: TRANSPALETTE.mains, volantCentre: V3(0, 1.08, -0.25 - D), volantRayon: 0.2, volantInclinaison: 0, plafond: () => 9,
      dims: { rAv: 0.07, rAr: 0.13, yAv: 0.07, yAr: 0.13, emp: 1.77, zAv: 0, zAr: -1.77, xAv: 0.47, xAr: 0.3, off: [-0.2, -1.1, -2.0], r: 0.6, pivot: V3(0, 0.4, -1.4),
        assise: 1.0, plancher: 0.147, emprise: [[-0.55, 0.55, -2.92, 0.25]] },
      montee: { genre: 'gerbeur', z: pied, F: 0.147 }, echappement: [0.3, 0.3, -2.6],
      phares: eclairage({ av: [0.3, 1.0, -1.2], ar: [0.32, 0.95, -2.3], halo: 0.05 }, ch.caisse, ch.groupe),
    };
  }
  const groupe = new THREE.Group(), caisse = new THREE.Group(); groupe.add(caisse);
  if (genre === 'vendangeuse') {
    const M = machineVendanger(true), F = VENDANGEUSE.palier, A = F + 0.42, sz = 1.25;
    // dans la cabine : le siège, le pupitre, le volant
    caisse.add(maille([...M.corps, B(0.5, 0.1, 0.45, '#2b2b30', 0, A - 0.05, sz), B(0.5, 0.55, 0.08, '#2b2b30', 0, A + 0.25, sz - 0.24), B(0.9, 0.5, 0.25, '#3b3d44', 0, F + 0.25, 1.95)]), verre(M.vitres));
    const R = M.roues, W = roues(groupe, [R[3], R[2], R[1], R[0]], 1.15, 0.6, -1.8, 1.15, 0.6, 1.6);
    const E = VENDANGEUSE; let n = 0; for (let y = 0.3; y < E.palier - 0.1; y += E.echelle.pas) n++;
    const vc = V3(0, F + 0.75, sz + 0.48);
    return {
      groupe, caisse, ...W, volant: volantDe(caisse, vc, -0.6, 0.18), siege: V3(0, A - 0.88, sz),
      volantCentre: vc, volantRayon: 0.18, volantInclinaison: -0.6, plafond: () => 5.24,
      dims: { rAr: 0.6, rAv: 0.6, yAr: 0.6, yAv: 0.6, emp: 3.4, zAr: -1.8, zAv: 1.6, xAr: 1.15, xAv: 1.15, off: [1.25, -1.35, 0], r: 1.42, pivot: V3(0, 1.6, 0),
        assise: A, plancher: F, emprise: [[-1.38, 1.95, -2.45, 2.25]] },
      montee: { genre: 'enjambeur', echelle: { ...E.echelle, n }, palier: F, porte: E.porte, poignee: [E.porte.x + 0.06, F + 0.55, E.porte.z + 0.03] },
      echappement: [-0.55, 5.1, -0.2],
      phares: eclairage({ av: [0.5, 3.5, 2.22], ar: [1.2, 1.6, -2.42], halo: 0.16 }, caisse, groupe),
    };
  }
  // un tracteur vigneron étroit (celui du hangar, ou celui de la CUMA et sa prétailleuse)
  const T2 = tracteurEtroit(o.couleur || '#2f6b3a', true), P = o.pretailleuse ? pretailleuse() : null;
  caisse.add(maille([...T2.corps, ...(P ? P.corps : [])]), verre(T2.vitres));
  if (P) for (const [gs, x, z] of P.disques) { const d = maille(gs, false); d.position.set(x, 0, z); d.updateMatrix(); caisse.add(d); }
  const porte = new THREE.Group(); porte.position.set(0.52, 0, 0.08); caisse.add(porte); porte.add(maille(T2.porte, false), verre(T2.porteVitre));
  const R = T2.roues, W = roues(groupe, [R[3].g, R[2].g, R[1].g, R[0].g], 0.62, 0.62, -0.8, 0.55, 0.4, 1.2);
  const vc = V3(0, 1.75, -0.16);
  return {
    groupe, caisse, ...W, porte, volant: volantDe(caisse, vc, -0.7, 0.18), siege: T2.siege,
    volantCentre: vc, volantRayon: 0.18, volantInclinaison: -0.7, plafond: () => 2.5,
    dims: { rAr: 0.62, rAv: 0.4, yAr: 0.62, yAv: 0.4, emp: 2.0, zAr: -0.8, zAv: 1.2, xAr: 0.62, xAv: 0.55, off: [1.25, -0.95, 0.15], r: 0.78, pivot: V3(0, 0.75, -0.3),
      assise: 1.47, plancher: 1.15, emprise: [[-0.78, 0.82, -1.75, 2.2], ...(P ? [[-1.62, -0.2, 2.05, 2.85]] : [])] },
    // (gestes.js : MONTEES.tracteur ; les deux marchepieds, le seuil de la cabine ; les mains au montant avant, à la poignée
    // du tableau de bord, le long du montant arrière, au volant)
    montee: { genre: 'tracteur', M: [0.44, 0.82, 1.15], F: 1.15, x: 0.66, z: 0.0,
      mains: { montant: [[0.56, 1.25, 0.1], [0.56, 1.65, 0.1]], tableau: [0.3, 1.55, 0.05], rampe: [[0.56, 1.45, -0.3], [0.56, 1.75, -0.5], [0.56, 2.0, -0.62]], volant: [0.15, 1.71, -0.16] } },
    echappement: [0.36, 2.62, 0.25],
    phares: eclairage({ av: [0.26, 1.02, 1.93], ar: [0.62, 1.1, -1.32], halo: 0.12 }, caisse, groupe),
  };
}
// le broyeur d'inter-rang : le carter, le rouleau arrière, l'attelage trois points
export function broyeur() {
  return [peint(B(1.3, 0.55, 0.9, '#d9772b', 0, 0.5, 0), '#d9772b'), C(0.18, 0.18, 1.296, 10, '#5d626a', 0, 0.2, -0.5, 'x'), B(0.12, 0.6, 0.12, '#3b3d44', 0, 0.95, 0.4), B(0.9, 0.08, 0.08, '#3b3d44', 0, 0.7, 0.55), B(1.34, 0.04, 0.94, '#3b3d44', 0, 0.8, 0)];
}
// la rogneuse, posée sur sa béquille : le cadre en U renversé, les lamiers (les barres de coupe), le vérin, les pieds
export function rogneuse() {
  const L = [], at = new Atelier(), O = '#d9772b';
  barre(at, [-1.0, 2.0, 0], [1.0, 2.0, 0], 0.06, O, T.carrosserie);
  for (const s of [-1, 1]) { barre(at, [s * 1.0, 2.0, 0], [s * 1.0, 0.25, 0], 0.05, O, T.carrosserie); L.push(B(0.06, 1.5, 0.22, '#c9ccd1', s * 0.85, 1.15, 0)); }
  L.push(B(1.6, 0.06, 0.22, '#c9ccd1', 0, 1.9, 0));
  for (const s of [-1, 1]) L.push(B(0.08, 0.25, 0.8, '#3b3d44', s * 1.0, 0.12, 0));
  L.push(B(0.3, 0.3, 0.5, '#3b3d44', 0, 2.2, 0.2));
  return [...L, ...at.geos()];
}
// la remorque à vendange (un conquet) : la benne en auge, sa vis au fond, le châssis, le timon, l'essieu et deux roues
export function conquet(couleur = '#b8442e') {
  const at = new Atelier(), L = [];
  bloc(at, [[-0.5, 0.75, -2.0], [0.5, 0.75, -2.0], [0.5, 0.75, 1.6], [-0.5, 0.75, 1.6], [-1.05, 1.75, -2.1], [1.05, 1.75, -2.1], [1.05, 1.75, 1.7], [-1.05, 1.75, 1.7]], couleur, T.carrosserie);
  L.push(B(2.14, 0.06, 3.84, '#8a9098', 0, 1.78, -0.2), B(0.6, 0.1, 1.9, '#3b3d44', 0, 0.62, 2.5), C(0.12, 0.12, 0.5, 8, '#5d626a', 0, 0.75, 1.75, 'z'));
  for (const s of [-1, 1]) { const g = pneu(0.45, 0.28, s); g.translate(s * 0.95, 0.45, -0.3); L.push(g); }
  L.push(B(0.12, 0.5, 0.12, '#3b3d44', 0, 0.25, 3.3));
  return [...L, ...at.geos()];
}
// le pulvérisateur traîné : la cuve (polyéthylène blanc), sa cuve de rinçage, le châssis, le timon, deux roues, la rampe
// repliée à l'arrière, les diffuseurs
export function pulverisateur() {
  const L = [];
  L.push(S(0.62, '#eef0ec', 0, 1.15, -0.2, 0.95, 0.85, 1.45, 1), C(0.2, 0.2, 0.12, 10, '#d9dcdf', 0, 1.75, 0.2));
  L.push(B(0.9, 0.12, 2.6, '#3b3d44', 0, 0.55, -0.1), B(0.1, 0.1, 1.6, '#3b3d44', 0, 0.55, 1.9), B(0.5, 0.3, 0.4, '#2f5f9a', 0, 0.75, 1.0));
  for (const s of [-1, 1]) { const g = pneu(0.42, 0.22, s); g.translate(s * 0.72, 0.42, -0.4); L.push(g); L.push(B(0.06, 2.0, 0.06, '#5d626a', s * 0.4, 1.4, -1.45), B(0.1, 0.1, 0.4, '#c9ccd1', s * 0.4, 1.0 + 0.6 * (s > 0 ? 1 : 0), -1.6)); }
  L.push(B(0.9, 0.06, 0.06, '#5d626a', 0, 2.4, -1.45), B(0.24, 0.5, 0.2, '#3b3d44', 0, 0.3, 2.7));
  return L;
}

/* ---------------------------------------------------------------- le terrain de la grille fine du nord (relief.js : NORD)
   Comme celui de la grille du château (monde.js) : les triangles mêmes du sol où l'on marche, l'herbe autour du plateau, de
   la route et des vignes (reserve), la terre sous les vignes des adhérents (enherbée un rang sur deux), des champs ailleurs ;
   en blocs de 6 x 6 mailles du grand terrain, élagués hors champ. */
function terrainNord(scene, ORDRE) {
  const Z = NORD, L = Z.nx + 1, BLOC = 36, c = new THREE.Color();
  const herbe = new THREE.Color('#87994c'), terre = new THREE.Color('#7a5c3f');
  const champs = ['#c9b46a', '#93a84e', '#d8a83c', '#b86b32', '#7d9146', '#8a6a48', '#56713d', '#a9a24f'].map(h => new THREE.Color(h));
  const hG = (a, b) => GRILLE_N[Math.min(Z.nz, Math.max(0, b)) * L + Math.min(Z.nx, Math.max(0, a))];
  const NG = new Float32Array(GRILLE_N.length * 3);
  for (let b = 0; b <= Z.nz; b++) for (let a = 0; a <= Z.nx; a++) {
    const nx = (hG(a - 1, b) - hG(a + 1, b)) / ((Math.min(Z.nx, a + 1) - Math.max(0, a - 1)) * Z.pas), nz = (hG(a, b - 1) - hG(a, b + 1)) / ((Math.min(Z.nz, b + 1) - Math.max(0, b - 1)) * Z.pas);
    const l = Math.hypot(nx, 1, nz), k = (b * L + a) * 3;
    NG[k] = nx / l; NG[k + 1] = 1 / l; NG[k + 2] = nz / l;
  }
  const meshes = [];
  for (let b0 = 0; b0 < Z.nz; b0 += BLOC) for (let a0 = 0; a0 < Z.nx; a0 += BLOC) {
    const a1 = Math.min(Z.nx, a0 + BLOC), b1 = Math.min(Z.nz, b0 + BLOC), n = (a1 - a0) * (b1 - b0) * 6;
    const pos = new Float32Array(n * 3), cols = new Float32Array(n * 3), types = new Float32Array(n), nor = new Float32Array(n * 3);
    let k = 0;
    const sommet = (a, b) => { const j = (b * L + a) * 3; pos[k * 3] = Z.x0 + a * Z.pas; pos[k * 3 + 1] = GRILLE_N[b * L + a] - 0.02; pos[k * 3 + 2] = Z.z0 + b * Z.pas; nor[k * 3] = NG[j]; nor[k * 3 + 1] = NG[j + 1]; nor[k * 3 + 2] = NG[j + 2]; k++; };
    for (let b = b0; b < b1; b++) for (let a = a0; a < a1; a++) for (let t = 0; t < 2; t++) {
      const k0 = k;
      if (t === 0) { sommet(a, b); sommet(a, b + 1); sommet(a + 1, b); } else { sommet(a, b + 1); sommet(a + 1, b + 1); sommet(a + 1, b); }
      const x = (pos[k0 * 3] + pos[k0 * 3 + 3] + pos[k0 * 3 + 6]) / 3, z = (pos[k0 * 3 + 2] + pos[k0 * 3 + 5] + pos[k0 * 3 + 8]) / 3;
      const V = VIGNES_C.find(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1);
      let ty = T.herbe;
      if (V) { c.copy(terre); ty = T.terre; } // (l'enherbement un rang sur deux : des rubans, construireCooperative)
      else if (reserve(x, z, 8) || aHameau(x, z, 8)) c.copy(herbe); // (aHameau : le hameau du coteau, hameaux.js)
      else { c.copy(champs[Math.floor(hache(Math.floor(x / 55) + 7, Math.floor(z / 48) - 3) * champs.length)]); ty = T.champ; }
      for (let q = k0; q < k; q++) { cols[q * 3] = c.r; cols[q * 3 + 1] = c.g; cols[q * 3 + 2] = c.b; types[q] = ty; }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    g.setAttribute('aMat', new THREE.BufferAttribute(types, 1));
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, MAT_SOL);
    m.receiveShadow = true; m.renderOrder = ORDRE.sol; m.name = 'terrain (la coopérative)';
    scene.add(m); meshes.push(m);
  }
  return meshes;
}

/* ---------------------------------------------------------------- ce qui vit
   Aux heures de travail (outils.js : ouvertLe(minutes, 'cooperative'), du lundi au vendredi, de 8 h à 17 h 30, fermée les
   jours fériés) : deux cavistes (l'un entre les cuves, l'autre là-haut, sur la passerelle, par la tour d'escalier), le
   mécanicien de la CUMA à l'atelier (le pont, la clé, les coups de marteau), le laveur à l'aire de lavage (la lance, le
   jet, les embruns), le cariste et son chariot élévateur (les palettes de l'embouteillage vers le stock), la vendeuse du
   caveau, et le tracteur de la CUMA et sa prétailleuse : il sort de sa travée, passe le portail et part tailler chez un
   adhérent, dans les vignes du bas (un aller dans un inter-rang, un demi-tour, le retour deux rangs plus loin), revient
   et rentre en marche arrière. La nuit : personne, le portail fermé (jamais sous les yeux, ni quand on est dedans ou tout
   près), les lumières. Rien n'est calculé à plus de 140 m (le tracteur, parti dans les vignes : à plus de 140 m de lui
   aussi). Ils n'arrivent ni ne partent sous les yeux. */
const LIBRE = { resoudre: () => false, rangs: () => false }; // (ils suivent des chemins dégagés)
const rv = hasard(7717), w1 = new THREE.Vector3(), w2 = new THREE.Vector3();
const CENTRE = { x: 146, z: -306 };
// un chemin : ses points (lissés : les coins coupés trois fois, sauf brut), l (sa longueur), s (l'abscisse de chaque point)
function chemin(pts, recul = false, vit = 3, o = {}) {
  let P = pts.map(p => [p[0], p[1]]);
  if (!o.brut) for (let it = 0; it < 3; it++) { const Q = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const [a, b] = [P[i], P[i + 1]]; Q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } Q.push(P[P.length - 1]); P = Q; }
  const x = [P[0][0]], z = [P[0][1]], s = [0];
  for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - x[x.length - 1], P[i][1] - z[z.length - 1]); if (d < 1e-4) continue; x.push(P[i][0]); z.push(P[i][1]); s.push(s[s.length - 1] + d); }
  // le cap à chaque point (la moyenne des deux segments qui s'y touchent ; aux bouts, le segment)
  const n = x.length, cap = new Float64Array(n), seg = i => Math.atan2(x[i + 1] - x[i], z[i + 1] - z[i]);
  for (let i = 0; i < n; i++) { const a = seg(Math.max(0, i - 1)), b = seg(Math.min(n - 2, i)); cap[i] = a + angle(b - a) / 2; }
  return { x, z, s, cap, l: s[n - 1], recul, vit, ...o };
}
// un arc de cercle (centre cx, cz ; rayon R ; de l'angle t0 à t1, comptés vers le nord : -z), n + 1 points
const arc = (cx, cz, R, t0, t1, n = 32) => Array.from({ length: n + 1 }, (_, k) => { const t = t0 + (t1 - t0) * k / n; return [cx + R * Math.cos(t), cz - R * Math.sin(t)]; });
// le point à l'abscisse u d'un chemin, et son cap (le sens de la marche ; en marche arrière, l'arrière devant)
function surChemin(C, u, out) {
  const s = C.s; let i = out.i || 0;
  if (i >= s.length - 1 || s[i] > u) i = 0;
  while (i < s.length - 2 && s[i + 1] < u) i++;
  const t = borne((u - s[i]) / ((s[i + 1] - s[i]) || 1), 0, 1);
  out.i = i; out.x = C.x[i] + (C.x[i + 1] - C.x[i]) * t; out.z = C.z[i] + (C.z[i + 1] - C.z[i]) * t;
  out.h = C.cap[i] + angle(C.cap[i + 1] - C.cap[i]) * t + (C.recul ? Math.PI : 0);
  return out;
}

// Le chariot élévateur : le quai de l'embouteillage (la porte, au nord du local), le stock des palettes prêtes à partir
// (le long du même mur, à l'est : COOP_PLAN.STOCK). Quatre manœuvres sans coin vif, deux arcs chacune (Teddy n'aime pas les
// véhicules qui pivotent sur place) : A, en marche arrière, du quai à l'allée (le nez vers l'est) ; B, en avant, l'allée
// puis le virage vers la place (le nez vers le sud, les fourches sur la place) ; C, en marche arrière, de la place à
// l'allée (le nez vers l'ouest) ; D, en avant, l'allée puis le virage vers le quai. Au quai, le chariot s'arrête la
// palette à 16 cm du rideau de lanières (QZ = ZL + RA ; elle le traversait de 25 cm, 09/12/2026).
const QX = 165, RA = 2.1, ZL = -294.6, QZ = ZL + RA, ZP = -292.94, RB = 1.66, FZ = 1.74;
const trajetsChariot = xs => ({
  A: chemin(arc(QX - RA, QZ, RA, 0, Math.PI / 2), true, 1.0, { brut: true }),
  B: chemin([[QX - RA, ZL], ...arc(xs - RB, ZP, RB, Math.PI / 2, 0)], false, 1.6, { brut: true }),
  C: chemin(arc(xs + RB, ZP, RB, Math.PI, Math.PI / 2), true, 1.0, { brut: true }),
  D: chemin([[xs + RB, ZL], ...arc(QX + RA, QZ, RA, Math.PI / 2, Math.PI)], false, 1.6, { brut: true }),
});
const SUITE = { A: 'B', B: 'pose', C: 'D', D: 'quai' };

export class Cooperative {
  // c : { scene, camera, emettre, col, lieux } (main.js) ; les gens arrivent avec les autres habitants (peupler)
  constructor(c) {
    this.c = c; this.L = c.lieux.cooperative; this.gens = []; this.present = false; this.ferme = false; this.tSon = 0; this.loinDe = true;
    if (this.L.portailM) this.L.portailM.visible = false; // (loin au départ : maj le montre en approchant)
    this.autos = []; // (le tracteur et le chariot : AUTOS, main.js, pour le véhicule qu'on conduit et la conduite assistée)
    const sc = c.scene;
    // le tracteur de la CUMA (le corps et la prétailleuse, les roues, les deux colonnes de disques) : un groupe
    {
      const T2 = tracteurEtroit('#2f6b3a'), P = pretailleuse(), g = new THREE.Group(), caisse = new THREE.Group(); g.add(caisse);
      const mk = (gs, nom) => { const m = new THREE.Mesh(fusion(gs), MAT); m.castShadow = true; m.receiveShadow = true; m.name = nom; return m; };
      caisse.add(mk([...T2.corps, ...P.corps], 'tracteur de la CUMA'));
      this.rouesT = T2.roues.map(r => { const p = new THREE.Group(); p.position.set(r.x, r.y, r.z); const m = new THREE.Mesh(r.g, MAT); m.castShadow = true; p.add(m); caisse.add(p); return { p, m, r: r.r }; });
      this.disques = P.disques.map(([gs, x, z]) => { const m = mk(gs, 'disques de la prétailleuse'); m.castShadow = false; m.position.set(x, 0, z); caisse.add(m); return m; });
      g.visible = false; sc.add(g);
      this.T = { g, caisse, poste: T2.poste, siege: T2.siege, x: 0, z: 0, h: 0, v: 0, seg: -1, u: 0, pause: 0, etat: 'range', tour: 60 + rv() * 120, i: {} };
      this.autos.push(this.obsT = { x: 1e6, z: 1e6, ax: 0, az: 1, dc: 1.2, rc: 0.85, milieu: true, y: Y, v: 0, cogner() {} });
    }
    // le chariot élévateur de la coopérative (remorque.js : chariot, orange), la palette qu'il porte, celles du stock
    {
      const ch = chariot('#d2562c');
      ch.groupe.visible = false; sc.add(ch.groupe);
      const geoP = fusion([B(0.8, 0.14, 1.2, BOIS, 0, 0.07, 0), B(0.78, 1.0, 1.16, CARTON, 0, 0.64, 0), B(0.8, 0.03, 1.18, '#dfe4e2', 0, 1.15, 0),
        ...[0.4, 0.75].map(y => B(0.8, 0.02, 1.18, '#b0905f', 0, y, 0)), ...[-0.25, 0.25].map(z => B(0.81, 1.02, 0.03, '#3b6ea5', 0, 0.65, z))]);
      // (toutes dans un groupe, caché de loin avec le reste : vu du bourg, aucun appel de dessin)
      this.palettes = new THREE.Group(); this.palettes.visible = false; sc.add(this.palettes);
      const mkP = () => { const m = new THREE.Mesh(geoP, MAT); m.castShadow = true; m.receiveShadow = true; m.visible = false; m.name = 'palette filmée'; this.palettes.add(m); return m; };
      this.CH = { ch, porte: mkP(), stock: STOCK.map(mkP), ordre: [], etat: 'quai', u: 0, seg: null, cible: -1, pause: 2, i: {}, leve: 0.08, x: QX, z: QZ, h: 0, braq: 0 };
      this.autos.push(this.obsC = { x: 1e6, z: 1e6, ax: 0, az: 1, dc: 0.8, rc: 0.75, milieu: true, y: Y, v: 0, cogner() {} });
    }
    // la lance du laveur, son jet (un fin cône, additif) ; la clé du mécanicien
    this.lance = new THREE.Mesh(fusion([C(0.012, 0.012, 0.9, 5, '#3b3d44', 0, 0, 0.35, 'z'), B(0.05, 0.12, 0.1, '#e0b12a', 0, -0.04, -0.05)]), MAT);
    this.jet = new THREE.Mesh(new THREE.ConeGeometry(0.09, 1.6, 6, 1, true).rotateX(Math.PI / 2).translate(0, 0, 1.6), new THREE.MeshBasicMaterial({ color: '#dfe9ef', transparent: true, opacity: 0.35, depthWrite: false }));
    this.jet.position.z = 0.75;
    this.cle = new THREE.Mesh(B(0.03, 0.02, 0.28, '#c9ccd1', 0, 0, 0.12), MAT);
    for (const o of [this.lance, this.jet, this.cle]) { o.rotation.order = 'YXZ'; o.visible = false; }
    this.chemins = this.cheminsTracteur();
    this.figerGroupes(true); // (loin au départ)
  }

  // les trajets du tracteur : sortir de sa travée, la cour, le pont-bascule, le portail ; la route (à droite de l'axe)
  // jusqu'au chemin de terre ; le chemin ; un inter-rang en taillant, le demi-tour sur la tournière, l'inter-rang deux rangs
  // plus loin ; le retour par le chemin, la route, la cour ; et rentrer dans sa travée en marche arrière
  cheminsTracteur() {
    const R = ROUTE_C, n = R.n, cv = this.L.cheminV, iV = cv.i;
    const droite = (i, sens, d) => { const a = Math.max(0, i - 2), b = Math.min(n - 1, i + 2), l = Math.hypot(R.x[b] - R.x[a], R.z[b] - R.z[a]) || 1, tx = (R.x[b] - R.x[a]) / l * sens, tz = (R.z[b] - R.z[a]) / l * sens; return [R.x[i] - tz * d, R.z[i] + tx * d]; };
    const route = (i0, i1, sens) => { const p = []; for (let i = i0; sens > 0 ? i < i1 : i > i1; i += sens * 3) p.push(droite(i, sens, 1.5)); p.push(droite(i1, sens, 1.5)); return p; };
    let iG = n - 1; while (iG > 0 && R.x[iG] > 100.5) iG--; // (le dernier point de la route avant le portail)
    const xa = cv.x, xb = cv.x + 4.4, za = cv.z1 - 1.5, zb = cv.z0 - 0.8, r = (xb - xa) / 2, zr = R.z[iV];
    const BAY = [112.6, -318];
    const P = [
      [BAY, [118, -318], [121.6, -318], [124, -316.5], [124.6, -312], [124.5, -300], [122, -292.5], [117.5, -286.5], [111, -281.2], [106.5, -279.4], droite(iG, -1, 1.5)],
      [...route(iG, iV + 4, -1), droite(iV, -1, 1.5)],
      [droite(iV, -1, 1.5), [xa, zr - 4.5], [xa, za + 3], [xa, za]],
      [[xa, za], [xa, zb]],
      arc((xa + xb) / 2, zb, r, Math.PI, 0, 12),
      [[xb, zb], [xb, za]],
      [[xb, za], [xa + 1.2, za + 3], [xa + 0.9, zr - 4.5], droite(iV + 1, 1, 1.5)],
      [droite(iV + 1, 1, 1.5), ...route(iV + 4, iG, 1)],
      [droite(iG, 1, 1.5), [104.5, -277.0], [108.2, -280.2], [111.5, -281.0], [118, -285.5], [122.5, -292], [124.2, -300], [124.4, -311], [125.6, -316.6], [127.6, -320.2], [129.0, -322.4]],
      [[129.0, -322.4], [127.6, -320.2], [125.2, -318.4], [121.6, -318], [116, -318], BAY],
    ];
    const V = [3, 5.5, 2.5, 1.6, 1.4, 1.6, 2.5, 5.5, 3, 1.3];
    return P.map((pts, k) => chemin(pts, k === 9, V[k], { taille: k === 3 || k === 5, brut: k === 4 }));
  }

  peupler(hud) {
    if (this.gens.length) return;
    this.hud = hud;
    const sc = this.c.scene, P = o => new Pieton(perso({ lunettes: false, ...o }));
    const ca = P({ peau: '#d9a47e', cheveux: '#3a2a1e', coiffure: 'court', barbe: 'courte', tenue: 'veste', haut: '#2f4a6b', bas: '#2f3a4a', chaussures: '#2f4a32', bottes: true, chapeau: 'bonnet', chapeauC: '#7a2232' });
    const cp = P({ femme: true, peau: '#f0c8a8', cheveux: '#7a4a2a', coiffure: 'queue', tenue: 'veste', haut: '#2f4a6b', bas: '#2f3a4a', chaussures: '#2f4a32', bottes: true, chapeau: 'casquette', chapeauC: '#e0b12a' });
    const me = P({ peau: '#8a5a3c', cheveux: '#17120f', nature: 'crepu', coiffure: 'court', tenue: 'salopette', haut: '#2f5f9a', bas: '#2f5f9a', chaussures: '#2b2b30', chapeau: 'casquette', chapeauC: '#2b2b30' });
    const la = P({ peau: '#e4b38a', cheveux: '#6e6a66', coiffure: 'court', barbe: 'pleine', tenue: 'veste', haut: '#c9a227', bas: '#2f3a4a', chaussures: '#2f4a32', bottes: true, chapeau: 'bonnet', chapeauC: '#2f4a32' });
    const ve = P({ femme: true, peau: '#c5926c', cheveux: '#17120f', nature: 'boucle', coiffure: 'carre', tenue: 'pull', haut: '#7a2232', bas: '#34343a', chaussures: '#3a3a3a' });
    const cr = P({ peau: '#f0c8a8', cheveux: '#b08a5a', coiffure: 'court', tenue: 'veste', haut: '#d2562c', bas: '#2f3a4a', chaussures: '#2b2b30' });
    const tc = P({ peau: '#d9a47e', cheveux: '#5a3f2b', coiffure: 'court', tenue: 'veste', haut: '#4a5a3a', bas: '#3a3f47', chaussures: '#4a3424', chapeau: 'casquette', chapeauC: '#2f6b3a' });
    const W = COOP_PLAN.W1, TO = COOP_PLAN.TOUR, y1 = W.y / 3, y2 = W.y * 2 / 3;
    // le caviste d'en bas : l'allée entre les rangs B et C, d'une vanne à l'autre ; celle d'en haut : la tour (trois
    // volées : y1, y2, W.y), la passerelle
    this.ca = { p: ca, nom: 'caviste', cible: 0, pause: 3, tParle: 0, i: 0 };
    const montee = [[TO.xo + 0.1, -328.6, 0], [TO.xo, TO.zs + 0.2, 0], [TO.xo, TO.zn - 0.2, y1], [TO.xe, TO.zn - 0.6, y1], [TO.xe, TO.zs + 0.2, y2], [TO.xo, TO.zs + 0.6, y2], [TO.xo, TO.zn - 0.2, W.y], [TO.xo + 0.8, -337.5, W.y]];
    this.cp = { p: cp, nom: 'cavisteHaut', montee, k: 0, sens: 1, x: W.x0 + 3, pause: 0, tParle: 0, i: 0, haut: false };
    this.me = { p: me, nom: 'mecanicien', place: 0, t: 0, ph: 0, tParle: 0, i: 0 };
    this.la = { p: la, nom: 'laveur', t: 0, tParle: 0, i: 0, tSon: 0 };
    this.ve = { p: ve, nom: 'vendeuse', etat: 'dehors', t: 20, tParle: 0, i: 0 };
    this.cr = { p: cr, nom: 'cariste', tParle: 0, i: 0 };
    this.tc = { p: tc, nom: 'tractoriste', tParle: 0, i: 0 };
    const LV = this.L.lavage;
    ca.placer(143, -330.6, Math.PI / 2); cp.placer(montee[0][0], montee[0][1], Math.PI);
    me.placer(MECA[0][0], MECA[0][1], Math.PI); la.placer(LV.laveur.x, LV.laveur.z, 0); ve.placer(131.8, -283.7, Math.PI);
    for (const o of [this.ca, this.cp, this.me, this.la, this.ve, this.cr, this.tc]) { sc.add(o.p.m.groupe); o.p.etq = hud.etiquette('', 'bulle'); o.p.m.groupe.visible = false; }
    // (le cariste et le tractoriste : à leur poste, assis)
    this.poserChariot(QX, QZ, 0, 0.08); asseoir(cr, this.CH.ch);
    this.poserTracteur(BAY_T.x, BAY_T.z, BAY_T.h, 0); asseoir(tc, { caisse: this.T.caisse, siege: this.T.siege, poste: this.T.poste, groupe: this.T.g });
    me.m.groupe.add(this.cle); this.cle.scale.setScalar(1 / me.m.echelle);
    la.m.groupe.add(this.lance); this.lance.scale.setScalar(1 / la.m.echelle); this.lance.add(this.jet);
    this.gens = [this.ca, this.cp, this.me, this.la, this.ve, this.cr, this.tc];
  }

  // (x, z) est devant la caméra, à moins de 70 m (ou tout près)
  vu(x, z) {
    const cam = this.c.camera, dx = x - cam.position.x, dz = z - cam.position.z, d = Math.hypot(dx, dz);
    if (d > 70) return false;
    if (d < 6) return true;
    cam.getWorldDirection(w1);
    return (dx * w1.x + dz * w1.z) / d > 0.35;
  }
  parler(o, c, d, dt) {
    o.tParle -= dt;
    if (!c.aPied || d > 3.2 || o.tParle > 0) return;
    o.tParle = 40;
    const l = COOPERATIVE[o.nom];
    o.p.saluer(); this.hud.bulle(o.p.etq, l[o.i++ % l.length], 3);
  }

  // À chaque image. c : { t, minutes, ego, aPied, danger, pousser } (main.js, comme le parvis et la tonnellerie)
  maj(dt, c) {
    // (01/01/2027) le caveau fermé, la nuit tombée (de 19 h 15 à 6 h 55) : sa vitrine s'éteint (de jour, elle reste peinte) ;
    // une fois par minute de jeu
    const mi = Math.floor(c.minutes);
    if (mi !== this.minuteC) { this.minuteC = mi; const mj = ((mi % 1440) + 1440) % 1440; this.c.lieux.fermer('caveau', !ouvertLe(c.minutes, 'cooperative') && (mj >= 1155 || mj < 415)); }
    if (!this.gens.length) return;
    const cam = this.c.camera.position, dc = Math.hypot(cam.x - CENTRE.x, cam.z - CENTRE.z), T = this.T;
    const dT = T.etat !== 'route' ? dc : Math.min(dc, Math.hypot(cam.x - T.x, cam.z - T.z)); // ('pris' : on nous l'a prêté, machines)
    // le portail : fermé la nuit, jamais sous les yeux ni quand on est dedans ou tout près ; il s'ouvre quand on arrive (le
    // détecteur) ; les flaques de lumière des mâts : monde.js (flaquesNuit)
    const travail = ouvertLe(c.minutes, 'cooperative'), e = c.ego, de = Math.hypot(e.x - this.L.portail.x, e.z - this.L.portail.z);
    const dedans = e.x > COOP.x0 - 1 && e.x < COOP.x1 && e.z > COOP.z0 && e.z < COOP.z1;
    const fermer = !travail && !dedans && de > 30 && T.etat !== 'route';
    if (fermer !== this.ferme && (!fermer || (de > 60 && !this.vu(this.L.portail.x, this.L.portail.z)))) this.ferme = fermer;
    this.majPortail(dt);
    if (dT > 140) {
      if (!this.loinDe) {
        this.loinDe = true;
        for (const o of this.gens) o.p.m.groupe.visible = false;
        this.lance.visible = false; this.jet.visible = false;
        this.CH.ch.groupe.visible = false; this.obsC.x = 1e6; this.palettes.visible = false;
        if (this.L.portailM) this.L.portailM.visible = false; // (de si loin, un trait : un appel de dessin de moins)
        // (le tracteur parti, qu'on ne voit plus : il est rentré)
        if (T.etat === 'route') { T.etat = 'range'; T.tour = 150 + rv() * 150; this.poserTracteur(BAY_T.x, BAY_T.z, BAY_T.h, 0); }
        T.g.visible = false; this.obsT.x = 1e6;
        this.figerGroupes(true);
      }
      return;
    }
    if (this.loinDe) { this.palettes.visible = true; if (this.L.portailM) this.L.portailM.visible = true; this.figerGroupes(false); }
    this.loinDe = false;
    // présents aux heures de travail ; ils arrivent et partent quand on ne les voit pas
    if (this.present !== travail) {
      const vus = this.gens.some(o => o.p.m.groupe.visible && this.vu(o.p.pos.x, o.p.pos.z)) || (T.etat === 'route' && this.vu(T.x, T.z));
      if (!vus) { this.present = travail; this.rentrer(); }
    }
    const P = this.present, pres = dc < 110;
    for (const o of [this.ca, this.cp, this.me, this.la]) o.p.m.groupe.visible = P && pres;
    this.ve.p.m.groupe.visible = P && pres && this.ve.etat !== 'dedans';
    const pC = this.CH.etat === 'pris';
    this.CH.ch.groupe.visible = pres && !pC; if (this.cr.etatM !== 'geste') this.cr.p.m.groupe.visible = this.cr.etatM === 'part' || (P && pres);
    T.g.visible = T.etat === 'route' || (T.etat === 'range' && pres);
    if (P && pres) { this.majCaviste(dt, c); this.majCavisteHaut(dt, c); this.majMecanicien(dt, c); this.majLaveur(dt, c); this.majVendeuse(dt, c); if (!pC) this.majChariot(dt, c); }
    else { this.lance.visible = false; this.jet.visible = false; this.cle.visible = false; }
    if (pC) this.attendre(this.cr, dt, c, P && pres);
    if (pres && !pC) Object.assign(this.obsC, { x: this.CH.x, z: this.CH.z, ax: Math.sin(this.CH.h), az: Math.cos(this.CH.h), y: this.CH.ch.groupe.position.y });
    else this.obsC.x = 1e6;
    this.majTracteur(dt, c, P);
    for (const o of this.gens) if (o.p.etq.vu) this.hud.placer(o.p.etq, o.p.pos.x, (o.p.assis ? o.p.m.groupe.getWorldPosition(w2).y : o.p.pos.y) + 2.25, o.p.pos.z, true);
    // celui qui marche ne traverse ni le tracteur ni le chariot
    if (c.aPied) for (const [ob, rr] of [[this.obsT, 1.15], [this.obsC, 0.95]]) {
      if (ob.x > 1e5) continue;
      for (const k of [-1, 0, 1]) {
        const x = ob.x + k * ob.dc * ob.ax, z = ob.z + k * ob.dc * ob.az, dx = e.x - x, dz = e.z - z, d = Math.hypot(dx, dz);
        if (d < rr && d > 1e-4) { e.x = x + dx / d * rr; e.z = z + dz / d * rr; }
      }
    }
  }
  // de loin, le tracteur, le chariot et les palettes cachés : main.js ne descend plus dans leurs pièces avant chaque rendu
  // (comme pour un personnage caché, perso.js) ; leurs matrices sont refaites en revenant
  figerGroupes(f) { for (const g of [this.T.g, this.CH.ch.groupe, this.palettes]) g.matrixWorldAutoUpdate = !f; }
  // l'heure change (le matin, le soir) sans qu'on les voie : chacun à sa place de départ (ou chez soi), le chariot au quai
  rentrer() {
    this.lance.visible = false; this.jet.visible = false; this.cle.visible = false;
    const H = this.CH;
    if (H.etat !== 'pris' && (H.etat !== 'quai' || H.seg)) { H.etat = 'quai'; H.seg = null; H.porte.visible = false; H.leve = 0.08; this.poserChariot(QX, QZ, 0, 0.08); }
    H.pause = 2;
    this.cp.k = 0; this.cp.sens = 1; this.cp.haut = false; this.cp.pause = 0; this.cp.p.placer(this.cp.montee[0][0], this.cp.montee[0][1], Math.PI);
    this.ve.etat = 'dedans'; this.ve.t = 5;
  }
  majPortail(dt) {
    const p = this.L.portailM, B2 = this.L.portailB, cible = this.ferme ? 0 : 1;
    if (!p) return;
    const k = p.userData.ouvert, n = k + borne(cible - k, -dt * 0.12, dt * 0.12);
    if (n !== k) { p.userData.ouvert = n; p.position.z = p.userData.z0 - n * (GATE.z1 - GATE.z0 + 0.3); p.updateMatrix(); if ((this.tPort = (this.tPort || 0) - dt) <= 0) { this.tPort = 0.5; const cam = this.c.camera.position; son.chariot(0.15 * borne(1 - Math.hypot(cam.x - GATE.x, cam.z - (GATE.z0 + GATE.z1) / 2) / 30, 0, 1), 1, false); } }
    const ferme = n < 0.05;
    if (B2.b && ferme !== !!B2.ferme) { B2.ferme = ferme; if (ferme) this.c.col.remettre(B2.b); else this.c.col.retirer(B2.b); }
  }

  // Le caviste d'en bas : d'une vanne à l'autre dans l'allée, il s'arrête, se tourne vers la cuve, tourne la vanne, repart
  majCaviste(dt, c) {
    const o = this.ca, p = o.p, e = c.ego, d = Math.hypot(e.x - p.pos.x, e.z - p.pos.z);
    const xs = COOP_PLAN.COLS, ex = xs[o.cible] - 0.7 - p.pos.x, ez = -330.6 - p.pos.z, l = Math.hypot(ex, ez);
    let f = 0;
    if (l > 0.15 && o.pause <= 0) f = 1;
    else {
      o.pause -= dt;
      if (o.pause <= -0.1) { o.cible = (o.cible + 1 + Math.floor(rv() * 3)) % xs.length; o.pause = 3 + rv() * 6; o.cote = rv() < 0.5 ? Math.PI : 0; }
      else { p.h = versAngle(p.h, o.cote ?? Math.PI, dt * 3); p.outil = o.pause > 1 && o.pause < 2.5 ? { d: [-0.15, 1.15, 0.4], g: [0.15, 1.15, 0.4] } : null; }
    }
    if (f) p.outil = null;
    p.regard = c.aPied && d < 3.5 ? w2.set(e.x, p.pos.y + 1.6, e.z) : null;
    p.update(dt, f ? ex / l : 0, f ? ez / l : 0, f, false, LIBRE, c.t, f ? 1.1 : undefined);
    c.pousser(p.pos, 0.34);
    this.parler(o, c, d, dt);
  }
  // La caviste d'en haut : elle monte la tour (trois volées), longe la passerelle, s'arrête aux trous d'homme, redescend
  majCavisteHaut(dt, c) {
    const o = this.cp, p = o.p, M = o.montee, W = COOP_PLAN.W1, e = c.ego;
    let tx, tz;
    if (!o.haut) { tx = M[o.k][0]; tz = M[o.k][1]; } else { tx = o.x; tz = -337.5; }
    const ex = tx - p.pos.x, ez = tz - p.pos.z, l = Math.hypot(ex, ez);
    let f = 0;
    if (o.pause > 0) { o.pause -= dt; if (o.haut) p.h = versAngle(p.h, o.cote, dt * 3); }
    else if (l > 0.12) f = 1;
    else if (!o.haut) {
      o.k += o.sens;
      if (o.k >= M.length) { o.haut = true; o.k = M.length - 1; o.x = W.x0 + 4; }
      else if (o.k < 0) { o.k = 0; o.sens = 1; o.pause = 20 + rv() * 30; }
    } else {
      const cols = COOP_PLAN.COLS;
      if (o.x >= cols[cols.length - 1] - 0.1 || (o.x > cols[2] && rv() < 0.15)) { o.haut = false; o.sens = -1; o.k = M.length - 1; }
      else { o.x = cols.find(x => x > o.x + 0.5) ?? cols[cols.length - 1]; o.pause = 5 + rv() * 8; o.cote = rv() < 0.5 ? Math.PI : 0; }
    }
    // la hauteur : sur une volée, d'après la place entre ses deux bouts ; la pente sous les pieds (anim.js)
    let y = W.y;
    if (!o.haut) {
      const a = M[borne(o.k - o.sens, 0, M.length - 1)], b = M[o.k], lab = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const u = lab > 0.01 ? borne(1 - Math.hypot(b[0] - p.pos.x, b[1] - p.pos.z) / lab, 0, 1) : 1;
      y = a[2] + (b[2] - a[2]) * u;
      const monte = Math.abs(b[2] - a[2]) > 0.5 && f;
      p.tPente = 9; p.penteV = monte ? 0.6 * Math.sign((b[2] - a[2]) * ((Math.sin(p.h) * (b[0] - a[0]) + Math.cos(p.h) * (b[1] - a[1])) || 1)) : 0;
    } else p.tPente = 9, p.penteV = 0;
    p.regard = !f && Math.hypot(e.x - p.pos.x, e.z - p.pos.z) < 4 ? w2.set(e.x, Y + 1.6, e.z) : null;
    p.update(dt, f ? ex / l : 0, f ? ez / l : 0, f, false, LIBRE, c.t, f ? (o.haut ? 1.0 : 0.6) : undefined);
    p.pos.y = Y + y; p.m.groupe.position.y = Y + y;
  }
  // Le mécanicien : devant le tracteur levé sur le pont, la clé ; quelques coups ; de temps en temps à l'établi
  majMecanicien(dt, c) {
    const o = this.me, p = o.p, e = c.ego, d = Math.hypot(e.x - p.pos.x, e.z - p.pos.z);
    const [px, pz, ph] = MECA[o.place], ex = px - p.pos.x, ez = pz - p.pos.z, l = Math.hypot(ex, ez), arrive = l < 0.12;
    o.t += dt;
    if (arrive && o.t > (o.place === 2 ? 12 : 22)) { o.t = 0; o.place = o.place === 2 ? Math.floor(rv() * 2) : rv() < 0.3 ? 2 : 1 - o.place; }
    if (arrive) {
      p.h = versAngle(p.h, ph, dt * 3);
      o.ph += dt;
      const coup = o.place !== 2 && (o.ph % 2.6) < 0.9, k = coup ? Math.abs(Math.sin(o.ph * 9)) : 0, E = p.m.echelle;
      p.outil = { d: [-0.18, 1.3 + 0.12 * k, 0.42], g: [0.12, 1.25, 0.4] };
      this.cle.visible = o.place !== 2; this.cle.position.set(-0.18 / E, (1.3 + 0.12 * k) / E, 0.42 / E); this.cle.rotation.set(-0.6, 0, 0);
      if (coup && (this.tSon -= dt) <= 0) { this.tSon = 0.32; son.marteau(0.35 * borne(1 - d / 35, 0, 1) ** 2); }
    } else { p.outil = null; this.cle.visible = false; }
    p.regard = c.aPied && d < 3.5 ? w2.set(e.x, p.pos.y + 1.6, e.z) : arrive && o.place !== 2 ? w2.set(113.0, Y + 1.1, -339.4) : null;
    p.update(dt, arrive ? 0 : ex / l, arrive ? 0 : ez / l, arrive ? 0 : 1, false, LIBRE, c.t, arrive ? undefined : 1.0);
    c.pousser(p.pos, 0.34);
    this.parler(o, c, d, dt);
  }
  // Le laveur : la lance dans les mains, il longe le pulvérisateur, le jet et les embruns ; il fait des pauses
  majLaveur(dt, c) {
    const o = this.la, p = o.p, e = c.ego, d = Math.hypot(e.x - p.pos.x, e.z - p.pos.z), LV = this.L.lavage;
    o.t += dt;
    const marche = (o.t % 30) < 24, u = Math.sin(o.t * 0.18) * 1.6;
    const px = LV.pulve.x + u, pz = LV.pulve.z - 2.0, ex = px - p.pos.x, ez = pz - p.pos.z, l = Math.hypot(ex, ez), E = p.m.echelle;
    p.h = versAngle(p.h, 0, dt * 3);
    p.outil = { d: [-0.12, 1.05, 0.32], g: [0.1, 1.1, 0.48] };
    this.lance.visible = true; this.lance.position.set(-0.1 / E, 1.08 / E, 0.35 / E);
    this.lance.rotation.set(0.35 + 0.1 * Math.sin(o.t * 1.7), 0.15 * Math.sin(o.t * 0.9), 0);
    this.jet.visible = marche;
    if (marche) {
      if (rv() < dt * 30) this.c.emettre(px + (rv() - 0.5) * 0.6, Y + 0.6 + rv() * 0.8, LV.pulve.z - 0.9 + (rv() - 0.5) * 0.3, (rv() - 0.5) * 1.2, 0.6 + rv() * 0.8, -0.4 - rv() * 0.6, 0.7, 0xdfe9ef, 0.12, 4);
      if ((o.tSon -= dt) <= 0) { o.tSon = 0.5; son.jet(borne(1 - d / 28, 0, 1) ** 2); }
    }
    p.regard = c.aPied && d < 3.5 ? w2.set(e.x, p.pos.y + 1.6, e.z) : null;
    p.update(dt, l > 0.1 ? ex / l : 0, l > 0.1 ? ez / l : 0, l > 0.1 ? 0.4 : 0, false, LIBRE, c.t, l > 0.1 ? 0.5 : undefined);
    c.pousser(p.pos, 0.34);
    this.parler(o, c, d, dt);
  }
  // La vendeuse du caveau : devant la porte, elle range les bouteilles sur la barrique, rentre un moment, ressort
  majVendeuse(dt, c) {
    const o = this.ve, p = o.p, e = c.ego, d = Math.hypot(e.x - p.pos.x, e.z - p.pos.z), PORTE = [133.0, -282.4];
    o.t -= dt;
    let dx = 0, dz = 0, f = 0;
    if (o.etat === 'dedans') { if (o.t <= 0 && !this.vu(PORTE[0], PORTE[1])) { o.etat = 'sort'; p.placer(PORTE[0], PORTE[1], Math.PI); p.m.groupe.visible = true; } }
    else {
      const [tx, tz] = o.etat === 'rentre' ? PORTE : [131.8, -283.75], ex = tx - p.pos.x, ez = tz - p.pos.z, l = Math.hypot(ex, ez);
      if (l > 0.12) { dx = ex / l; dz = ez / l; f = 1; }
      else if (o.etat === 'sort') { o.etat = 'dehors'; o.t = 25 + rv() * 30; }
      else if (o.etat === 'dehors') { p.h = versAngle(p.h, -2.6, dt * 3); p.outil = (o.t % 4) < 2 ? { d: [-0.2, 1.05, 0.38], g: [0.15, 1.0, 0.35] } : null; if (o.t <= 0 && d > 4) { o.etat = 'rentre'; p.outil = null; } }
      else if (o.etat === 'rentre') { o.etat = 'dedans'; o.t = 15 + rv() * 20; p.m.groupe.visible = false; }
    }
    if (f) p.outil = null;
    p.regard = c.aPied && d < 4 ? w2.set(e.x, p.pos.y + 1.6, e.z) : null;
    p.update(dt, dx, dz, f, false, LIBRE, c.t, f ? 1.0 : undefined);
    c.pousser(p.pos, 0.34);
    this.parler(o, c, d, dt);
  }

  // Le chariot : au quai, une palette filmée sort de l'embouteillage (quand on ne la voit pas) ; il la lève, recule, va à
  // une place libre du stock, la pose, revient. Les palettes posées restent ; la plus ancienne part (expédiée) quand on ne
  // la voit pas, au plus tard quand il faut sa place
  poserChariot(x, z, h, leve) {
    const H = this.CH, g = H.ch.groupe;
    g.position.set(x, sol(x, z, Y + 1), z); g.rotation.y = h; H.ch.tablier.position.y = leve; g.updateMatrix();
    H.x = x; H.z = z; H.h = h;
  }
  poserPalette(m, x, z, h, y) { m.position.set(x, y ?? sol(x, z, Y + 1), z); m.rotation.y = h; m.visible = true; }
  majChariot(dt, c) {
    const H = this.CH;
    if (!H.init) { H.init = true; H.ordre = [0, 1, 2]; for (const j of H.ordre) this.poserPalette(H.stock[j], STOCK[j], ZP + FZ, 0); }
    let roule = 0, leve = false;
    if (H.pause > 0) H.pause -= dt;
    else if (H.etat === 'quai') {
      if (!H.porte.visible) { if (!this.vu(QX, QZ + FZ)) H.porte.visible = true; else H.pause = 2; }
      else {
        H.leve = Math.min(0.3, H.leve + dt * 0.25); leve = true;
        if (H.leve >= 0.3) {
          // une place libre ; sinon la plus ancienne, si on ne la voit pas (expédiée) ; sinon, il attend
          let k = STOCK.findIndex((_, j) => !H.ordre.includes(j));
          if (k < 0) { const j = H.ordre[0], m = H.stock[j]; if (!this.vu(m.position.x, m.position.z)) { m.visible = false; H.ordre.shift(); k = j; } }
          if (k < 0) H.pause = 4;
          else { H.cible = k; H.traj = trajetsChariot(STOCK[k]); H.etat = 'A'; H.seg = H.traj.A; H.u = 0; H.i = {}; }
        }
      }
    } else if (H.etat === 'pose') {
      H.leve = Math.max(0.08, H.leve - dt * 0.25); leve = true;
      if (H.leve <= 0.08) { this.poserPalette(H.stock[H.cible], H.porte.position.x, H.porte.position.z, H.h); H.porte.visible = false; H.ordre.push(H.cible); H.etat = 'C'; H.seg = H.traj.C; H.u = 0; H.i = {}; H.pause = 0.8; }
    }
    if (H.seg && H.pause <= 0) {
      // personne ni véhicule à moins de 2,2 m (3 m pour un véhicule) dans le sens de la marche
      const e = c.ego, sens = H.seg.recul ? -1 : 1, bx = H.x + Math.sin(H.h) * sens * 2, bz = H.z + Math.cos(H.h) * sens * 2;
      const gene = Math.hypot(e.x - bx, e.z - bz) < 2.2 || (c.danger && Math.hypot(c.danger.x - bx, c.danger.z - bz) < 3);
      const h0 = H.h;
      if (!gene) { H.u = Math.min(H.seg.l, H.u + H.seg.vit * dt); roule = sens; }
      const q = surChemin(H.seg, H.u, H.i);
      this.poserChariot(q.x, q.z, q.h, H.leve);
      // les roues arrière directrices (le braquage d'après le virage de l'image), les roues
      if (roule) { const k = angle(q.h - h0) / (H.seg.vit * dt * sens); H.braq += (borne(-Math.atan(1.34 * k), -0.9, 0.9) - H.braq) * Math.min(1, dt * 8); }
      for (const pv of H.ch.pivots) pv.rotation.y = H.braq;
      for (const w of [...H.ch.rouesAv, ...H.ch.rouesAr]) w.rotation.x += roule * H.seg.vit * dt / 0.26;
      if (H.u >= H.seg.l) { const s = SUITE[H.etat]; H.etat = s; H.seg = s === 'B' || s === 'D' ? H.traj[s] : null; H.u = 0; H.i = {}; if (s === 'quai') H.pause = 6 + rv() * 8; }
    }
    // la palette portée, sur les fourches
    if (H.porte.visible) { const g = H.ch.groupe; H.porte.position.set(H.x + Math.sin(H.h) * FZ, g.position.y + H.leve - 0.08, H.z + Math.cos(H.h) * FZ); H.porte.rotation.y = H.h; }
    if ((H.tSon = (H.tSon || 0) - dt) <= 0) { H.tSon = 0.25; const cam = this.c.camera.position, k = Math.max(0, 1 - Math.hypot(H.x - cam.x, H.z - cam.z) / 45); son.chariot(k * k, roule ? 1 : 0, leve); }
    this.cr.p.sync(dt, c.t);
    this.parler(this.cr, c, Math.hypot(c.ego.x - H.x, c.ego.z - H.z), dt);
  }

  // Le tracteur de la CUMA : rangé dans sa travée ; de temps en temps (aux heures de travail), il part prétailler
  majTracteur(dt, c, P) {
    const T = this.T, S = this.chemins, e = c.ego;
    if (T.etat === 'pris') { this.obsT.x = 1e6; this.attendre(this.tc, dt, c, P && Math.hypot(this.c.camera.position.x - CENTRE.x, this.c.camera.position.z - CENTRE.z) < 110); return; }
    if (T.etat === 'range') {
      this.tc.p.m.groupe.visible = false;
      if (P && (T.tour -= dt) <= 0 && !this.vu(BAY_T.x, BAY_T.z)) { T.etat = 'route'; T.seg = 0; T.u = 0; T.i = {}; T.pause = 1; }
      Object.assign(this.obsT, { x: T.x + Math.sin(T.h) * 0.3, z: T.z + Math.cos(T.h) * 0.3, ax: Math.sin(T.h), az: Math.cos(T.h), v: 0, y: T.g.position.y });
      return;
    }
    this.tc.p.m.groupe.visible = true;
    const C2 = S[T.seg];
    // personne ni véhicule devant (dans le sens de la marche) : il attend
    const sens = C2.recul ? -1 : 1, bx = T.x + Math.sin(T.h) * sens * 3.6, bz = T.z + Math.cos(T.h) * sens * 3.6;
    const gene = Math.hypot(e.x - bx, e.z - bz) < 3.2 || (c.danger && Math.hypot(c.danger.x - bx, c.danger.z - bz) < 4.2);
    let v = 0;
    if (T.pause > 0) T.pause -= dt;
    else if (!gene) { v = Math.min(C2.vit, 0.6 + (C2.l - T.u) * 0.8, 0.6 + T.u * 1.2); T.u = Math.min(C2.l, T.u + v * dt); }
    const q = surChemin(C2, T.u, T.i);
    this.poserTracteur(q.x, q.z, q.h, v * sens, dt);
    if (C2.taille) for (const [k, m] of this.disques.entries()) m.rotation.y += (k ? -1 : 1) * dt * 22;
    if (C2.taille && v > 0 && rv() < dt * 10) { const s = Math.sin(q.h), co = Math.cos(q.h), x = q.x + s * 2.45 - co * 1.1, z = q.z + co * 2.45 + s * 1.1; this.c.emettre(x + (rv() - 0.5) * 0.3, sol(x, z) + 0.6 + rv() * 0.8, z, (rv() - 0.5) * 1.2, 0.4 + rv() * 0.6, (rv() - 0.5) * 1.2, 0.8, 0x8a6a48, 0.05, 3); }
    if (T.u >= C2.l) {
      T.seg++; T.u = 0; T.i = {}; T.pause = 1.2;
      if (T.seg >= S.length) { T.etat = 'range'; T.tour = 150 + rv() * 150; this.poserTracteur(BAY_T.x, BAY_T.z, BAY_T.h, 0); }
    }
    if ((T.tSon = (T.tSon || 0) - dt) <= 0) { T.tSon = 0.25; const cam = this.c.camera.position, k = Math.max(0, 1 - Math.hypot(T.x - cam.x, T.z - cam.z) / 60); son.chariot(k * k * 1.3, v ? 1 : 0, C2.taille); }
    this.tc.p.sync(dt, c.t);
    if (!v) this.parler(this.tc, c, Math.hypot(e.x - T.x, e.z - T.z), dt);
  }
  poserTracteur(x, z, h, v, dt = 0) {
    const T = this.T, fx = Math.sin(h), fz = Math.cos(h);
    // (le tangage d'après le sol sous les roues avant et arrière ; le roulis d'après le sol sous les deux côtés)
    const yAv = sol(x + fx * 1.2, z + fz * 1.2, Y + 1), yAr = sol(x - fx * 0.8, z - fz * 0.8, Y + 1);
    const yG = sol(x - fz * 0.6, z + fx * 0.6, Y + 1), yD = sol(x + fz * 0.6, z - fx * 0.6, Y + 1);
    T.x = x; T.z = z; T.h = h; T.v = v;
    T.g.position.set(x, (yAv * 0.8 + yAr * 1.2) / 2, z); T.g.rotation.set(Math.atan2(yAr - yAv, 2.0), h, Math.atan2(yG - yD, 1.2) * 0.8, 'YXZ'); T.g.updateMatrix();
    for (const w of this.rouesT) w.m.rotation.x += v * dt / w.r;
    Object.assign(this.obsT, { x: x + fx * 0.3, z: z + fz * 0.3, ax: fx, az: fz, y: T.g.position.y, v });
  }

  /* -- les machines qu'on prend (Teddy, 12/12/2026 : « il faut pouvoir utiliser les machines la bas, les voler quoi » ;
     main.js, machines). Celles du hangar (lieux.machines : figées dans le décor) ; le tracteur de la CUMA rangé dans sa
     travée (personne dessus) ou arrêté en route (son tractoriste nous le prête) ; le chariot élévateur à son quai (aux
     heures de travail, le cariste nous le prête). Prise, une machine quitte le décor (ses triangles, sa boîte), ou le
     tracteur et le chariot de la coopérative sont cachés ('pris') ; celui qui la conduisait en descend (main.js, le
     geste ; etatM : 'geste'), s'éloigne de quelques pas, puis, quand on ne le voit pas, l'attend à sa place, debout
     (attendre : 'attend' ; il le dit quand on passe). Elle revient le lendemain matin (main.js, rendreMachines : rendre). */
  machines() {
    const l = this.dispo || (this.dispo = []), T = this.T, H = this.CH;
    l.length = 0;
    for (const M of this.L.machines) if (!M.pris) l.push(M);
    if (!this.gens.length || this.loinDe) return l;
    if (T.etat === 'range' || (T.etat === 'route' && T.v === 0 && T.g.visible)) {
      const e = this.vT || (this.vT = { id: 'mT', genre: 'etroit', pretailleuse: true, vivant: 'T', demi: [0.8, 2.2] }), s = Math.sin(T.h), co = Math.cos(T.h);
      Object.assign(e, { x: T.x + s * 0.5, z: T.z + co * 0.5, h: T.h, ox: T.x, oz: T.z, y: T.g.position.y, conducteur: T.etat === 'route' ? this.tc : null });
      l.push(e);
    }
    if (H.etat === 'quai' && H.ch.groupe.visible) {
      const e = this.vC || (this.vC = { id: 'mC', genre: 'elevateur', vivant: 'C', demi: [0.6, 1.6] }), s = Math.sin(H.h), co = Math.cos(H.h);
      Object.assign(e, { x: H.x + s * 0.3, z: H.z + co * 0.3, h: H.h, ox: H.x + s * 0.62, oz: H.z + co * 0.62, y: H.ch.groupe.position.y, conducteur: this.present ? this.cr : null });
      l.push(e);
    }
    return l;
  }
  // on la prend : rend celui qui la conduisait (le geste de descendre : main.js), ou null
  prendre(M) {
    if (M.vivant) {
      const T = M.vivant === 'T', o = T ? this.tc : this.cr;
      if (T) { this.T.etat = 'pris'; this.T.g.visible = false; this.obsT.x = 1e6; }
      else { const H = this.CH; H.etat = 'pris'; H.seg = null; H.porte.visible = false; H.ch.groupe.visible = false; this.obsC.x = 1e6; }
      o.p.porte = null; o.attente = 0;
      if (M.conducteur) { o.etatM = 'geste'; return o; }
      this.aPied(o, false, true);
      return null;
    }
    M.pris = true; this.voirMachine(M, false);
    return null;
  }
  // une machine figée : ses triangles effacés (ceux d'avant gardés) ou remis, sa boîte retirée ou remise
  voirMachine(M, oui) {
    for (const mo of M.P.morceaux) {
      const ix = mo.m.geometry.index, a = ix.array;
      if (!oui) { if (!mo.sauve) mo.sauve = a.slice(mo.i0, mo.i0 + mo.n); a.fill(a[mo.i0], mo.i0, mo.i0 + mo.n); } else if (mo.sauve) a.set(mo.sauve, mo.i0);
      ix.addUpdateRange(mo.i0, mo.n); ix.needsUpdate = true;
    }
    if (M.P.boite) { if (oui) this.c.col.remettre(M.P.boite); else this.c.col.retirer(M.P.boite); }
  }
  // celui qui la conduisait est descendu (main.js : fin du geste ; vole : en mode WTF, il s'enfuit) ; tout de suite : il
  // n'était pas là (le tracteur rangé, le chariot la nuit), il attend déjà à sa place
  aPied(o, vole, tout = false) {
    const p = o.p, sc = this.c.scene;
    if (p.m.groupe.parent !== sc) { p.m.groupe.removeFromParent(); sc.add(p.m.groupe); }
    p.assis = false; p.poste = null; p.transition = null; p.appuis = null;
    o.etatM = tout ? 'attend' : 'part'; o.fuite = vole ? 2.6 : 1.2; o.t = 4 + rv() * 2; o.tParle = tout ? 0 : 6;
    const [x, z, h] = o === this.tc ? ATTENTE_T : ATTENTE_C;
    if (tout) p.placer(x, z, h); else { const cam = this.c.camera.position, dx = p.pos.x - cam.x, dz = p.pos.z - cam.z, d = Math.hypot(dx, dz) || 1; o.fx = dx / d; o.fz = dz / d; }
  }
  // il s'éloigne, puis l'attend à sa place (debout, il regarde qui passe ; visible : aux heures de travail, de près)
  attendre(o, dt, c, visible) {
    if (o.etatM === 'geste' || !o.etatM) return;
    const p = o.p, e = c.ego;
    if (o.etatM === 'part') {
      p.m.groupe.visible = true;
      p.update(dt, o.fx, o.fz, 1, o.fuite > 2, LIBRE, c.t, o.fuite);
      if ((o.t -= dt) <= 0 && !this.vu(p.pos.x, p.pos.z)) { const [x, z, h] = o === this.tc ? ATTENTE_T : ATTENTE_C; p.placer(x, z, h); o.etatM = 'attend'; }
      return;
    }
    p.m.groupe.visible = visible;
    if (!visible) return;
    const d = Math.hypot(e.x - p.pos.x, e.z - p.pos.z);
    p.regard = c.aPied && d < 4 ? w2.set(e.x, p.pos.y + 1.6, e.z) : null;
    p.update(dt, 0, 0, 0, false, LIBRE, c.t);
    c.pousser(p.pos, 0.34);
    o.tParle -= dt;
    if (c.aPied && d < 3.2 && o.tParle <= 0) { o.tParle = 40; const l = MACHINES_T.attente[o.nom]; p.saluer(); this.hud.bulle(p.etq, l[(o.attente = (o.attente || 0) + 1) % l.length], 3); }
  }
  // elle revient à sa place (main.js : rendreMachines, le lendemain matin) ; celui qui l'attendait se remet au volant
  rendre(id) {
    if (id === 'mT' || id === 'mC') {
      const T = id === 'mT', o = T ? this.tc : this.cr;
      if (T) { if (this.T.etat !== 'pris') return; this.T.etat = 'range'; this.T.tour = 150 + rv() * 150; this.poserTracteur(BAY_T.x, BAY_T.z, BAY_T.h, 0); }
      else { const H = this.CH; if (H.etat !== 'pris') return; H.etat = 'quai'; H.seg = null; H.pause = 2; H.leve = 0.08; this.poserChariot(QX, QZ, 0, 0.08); }
      o.etatM = null; o.p.regard = null;
      asseoir(o.p, T ? { caisse: this.T.caisse, siege: this.T.siege, poste: this.T.poste, groupe: this.T.g } : this.CH.ch);
      return;
    }
    const M = this.L.machines.find(m => m.id === id);
    if (M && M.pris) { M.pris = false; this.voirMachine(M, true); }
  }

  // les taches de contact ; vu(m, x, z) : main.js, ombrePerso
  taches(t, vu) {
    if (this.loinDe) return;
    for (const o of this.gens) if (!o.p.assis && o.p.m.groupe.visible && vu(o.p.m, o.p.pos.x, o.p.pos.z)) t.poser(o.p.pos.x, o.p.pos.z, 0.4, 0.4, 0, o.p.pos.y);
    const T = this.T; if (T.g.visible) t.poser(T.x, T.z, 0.95, 2.1, T.h, T.g.position.y - 0.05);
    const H = this.CH; if (H.ch.groupe.visible) t.poser(H.x, H.z, 0.7, 1.4, H.h, H.ch.groupe.position.y);
  }
}
const BAY_T = { x: 112.6, z: -318, h: Math.PI / 2 }; // (la travée du tracteur, sous le hangar ; le nez vers la cour)
// (où attendent le tractoriste et le cariste quand on leur a pris leur machine : machines ; [x, z, cap])
const ATTENTE_T = [118.2, -315.6, -Math.PI / 2], ATTENTE_C = [161.6, -291.0, Math.PI * 0.75];
const MECA = [[112.5, -337.5, Math.PI], [113.6, -337.5, Math.PI], [106.6, -341.2, -Math.PI / 2]]; // (devant le pont, à l'établi)
