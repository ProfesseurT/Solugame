// Les lieux qui manquaient à la commune (Teddy, 26/12/2026 : « tu rajoutes des endroits qui n'existent pas encore et qui
// sont indispensables pour une ville »), répartis dans la ville (Teddy, 27/12/2026 : « c'est DES nouveaux quartiers raccordés
// à ce qui existe déjà [...] tu vas répartir ces éléments que t'as mis de façon COHÉRENTE. et surtout tout doit être relié
// sur des routes qui sont cohérentes aussi »). Des noms inventés, aucun chiffre, aucune marque réelle :
//
// - la rue des Vendangeurs : elle part de la départementale par un goulet entre deux maisons du bourg, descend entre les
//   vignes et la ville neuve, croise la rue du Pressoir (P1), débouche sur l'avenue du Stade ;
// - la place du Marché, au dos du bourg, ouverte sur la rue du Pressoir (z = 60 : clos.js) : la pharmacie et sa croix verte,
//   la boucherie, l'agence postale et son distributeur ; le passage du Marché, à pied, vers la départementale ;
// - l'avenue du Stade (la salle des fêtes, le cimetière, le stade municipal), prolongée par la rocade est, une courbe douce
//   (P4 : la rue des Treilles ; P3 : la rue du Pressoir) jusqu'à la départementale (P5) ;
// - à l'entrée est, au coin de la départementale et de la rocade : la station-service et le garage ; plus bas sur la rocade,
//   le centre de secours et son camion (on le prend comme tout camion) ;
// - route de la Garenne, près de la gare routière et de la résidence : la maison de santé ;
// - sur la butte : le château d'eau, un repère qu'on voit de partout (son feu rouge la nuit).
//
// construireServices(K) (monde.js, après les hameaux) : son propre tirage au sort (celui du monde ne bouge pas), ses
// maillages à lui (par zone : le décor qui porte son ombre, les détails et les sols de près seulement, une silhouette de
// loin : lod.js), ses collisions posées une fois les herbes semées, ce qu'on renverse (mobilier.js : rang 7, au bout du
// registre), la mini-carte, ses rues dans le réseau, les voitures garées (lieux.garees : main.js), les flaques de
// lumière de la nuit (lieux.flaques : monde.js), les vitrines (éclairées quand c'est ouvert, le rideau baissé sinon :
// services-vie.js), ceux qui y vivent (lieux.quartier : habitants.js), les repères pour l'appli de navigation
// (lieux.reperes).
import * as THREE from 'three';
import { facades, B, C, S, toit, teinter, fusion, deplacer, tournerY, indexer, T, MAT, lignesFil } from './modeles.js';
import { Atelier, camion, caissePompiers } from './engins.js';
import { terrain, dalle, SOLS_S, AXE_S } from './relief.js';
import { PLAN_I } from './ilot.js';
import { hasard, ferie } from './outils.js';
import { lod, QUARTIER } from './lod.js';
import { renversable, lier } from './mobilier.js';

const TUF = '#ebe0c6', PIERRE = '#e3dac6', APPUI = '#d9cdb2', TAILLE = '#efe6d3', SOCLE = '#b9a98b';
const MOELLONS = ['#cdbf9f', '#c7b593', '#d3c4a3'], ENDUITS = ['#e6d4b0', '#ead9bb', '#dfcaa4', '#e9d2a8'], NEUFS = ['#efe7d6', '#ece2cc', '#f1ebdf'];
const ARD = ['#5d626e', '#686d78', '#62666f'], VITRE = '#2f3c4f', LAMPE = '#ffe1a0';
const ENR = '#4f5158', VIEILLE = '#78736b', LIGNE = '#ece6d4', GRAV = '#cfc1a0', PAVE = '#cdb998', PAVES = '#a89c88', TROTT = '#b4b0a7', BORD = '#d9cdb2', BETON = '#bdb9b0';
const BOIS = '#6b4a30', BOIS2 = '#5b3a2a', BOIS_CLAIR = '#a97b4f', FER = '#25262a', NOIR_J = '#1d1d1f', ANTH = '#3b3f46', ZINC = '#4a4d55', ALU = '#c9ccd1', BLANC = '#f4f2ec';
const HAIE = '#4a6340', HAIE2 = '#566f3f', BUIS = '#4d6a34', CYPRES = '#2f4a34';
const ROUGE = '#b3261e', VERT_PH = '#1f9a4c', JAUNE_P = '#f2c230', BLEU_P = '#1f3f7a', BLEU_ST = '#0f6f7a', JAUNE_ST = '#f0b429';
export const NOMS = {
  rue: 'Rue des Vendangeurs', avenue: 'Avenue du Stade', place: 'Place du Marché', station: 'Station Ligéra', garage: 'Garage Bellanger',
  pharmacie: 'Pharmacie des Vignes', sante: 'Maison de santé', poste: 'Agence postale', salle: 'Salle des fêtes', cimetiere: 'Cimetière',
  secours: 'Centre de secours', stade: 'Stade municipal', eau: 'Château d\'eau', rocade: 'Rocade est', boucherie: 'Boucherie du Marché', passage: 'Passage du Marché',
};
// le plan (les axes, les emprises) : services-vie.js et le banc les lisent
export const PLAN_S = {
  ax: 47.35, goulet: { z0: 13.5, z1: 29, demi: 1.95 }, rue: { z0: 33, z1: 134.9, demi: 2.8 },
  avenue: { z: 138, demi: 3.1, x0: 3, x1: 118 },
  // la rocade est : de l'avenue à la départementale, une courbe douce puis tout droit (x) ; les carrefours de la ville
  rocade: { x: 180, demi: 3.1, z0: 13, z1: 104 }, P1: [47.35, 60], P2: [112, 60], P3: [180, 60], P4: [112, 138], P5: [180, 10], S2: [3, 138],
  terrain: { x0: 59.5, z0: 146.5, x1: 93.5, z1: 167.5 }, eau: { x: 124, z: 152 },
};

// l'axe de la courbe de la rocade, de (118, 138) à (180, 104) : une spline par (150, 130) et (172, 118), un point tous les 2 m
export const COURBE_S = (() => {
  const P = [[118, 138], [150, 130], [172, 118], [180, 104]], M = [[34, 0], [27, -10.5], [16.5, -13.5], [0, -17]], fin = [], out = [];
  for (let i = 0; i < 3; i++) for (let k = 0; k < 60; k++) { const t = k / 60, a = 2 * t ** 3 - 3 * t * t + 1, b = t ** 3 - 2 * t * t + t, c = 1 - a, d = t ** 3 - t * t; fin.push([0, 1].map(j => a * P[i][j] + b * M[i][j] + c * P[i + 1][j] + d * M[i + 1][j])); }
  fin.push(P[3]);
  let l = 0; const L = [0]; for (let i = 1; i < fin.length; i++) L.push(l += Math.hypot(fin[i][0] - fin[i - 1][0], fin[i][1] - fin[i - 1][1]));
  const n = Math.round(l / 2);
  for (let k = 0, i = 0; k <= n; k++) { const v = l * k / n; while (i < fin.length - 2 && L[i + 1] < v) i++; const t = (v - L[i]) / (L[i + 1] - L[i]); out.push([fin[i][0] + (fin[i + 1][0] - fin[i][0]) * t, fin[i][1] + (fin[i + 1][1] - fin[i][1]) * t]); }
  return out;
})();

/* ---------------------------------------------------------------- les enseignes (l'atlas des enseignes, monde.js) */
const texte = (c, t, x, y, px, coul, police = 'Arial, sans-serif', gras = 'bold') => { c.fillStyle = coul; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${gras} ${px}px ${police}`; c.fillText(t, x, y); };
const bandeau = (t, fond, encre, police, liseré) => (c, W, H) => { c.fillStyle = fond; c.fillRect(0, 0, W, H); if (liseré) { c.strokeStyle = liseré; c.lineWidth = H * 0.06; c.strokeRect(H * 0.08, H * 0.08, W - H * 0.16, H - H * 0.16); } texte(c, t, W / 2, H * 0.54, H * 0.56, encre, police); };
const croix = (c, x, y, r, coul) => { c.fillStyle = coul; c.fillRect(x - r, y - r / 3, 2 * r, 2 * r / 3); c.fillRect(x - r / 3, y - r, 2 * r / 3, 2 * r); };
const E_PHARMA = (c, W, H) => { c.fillStyle = '#f4f6f2'; c.fillRect(0, 0, W, H); c.fillStyle = VERT_PH; c.fillRect(0, H * 0.86, W, H * 0.14); croix(c, H * 0.55, H * 0.45, H * 0.3, VERT_PH); croix(c, W - H * 0.55, H * 0.45, H * 0.3, VERT_PH); texte(c, 'PHARMACIE', W / 2, H * 0.47, H * 0.56, '#177a3b'); };
const E_SANTE = (c, W, H) => { c.fillStyle = '#f4f2ec'; c.fillRect(0, 0, W, H); c.fillStyle = '#2f6f8f'; c.fillRect(0, 0, H, H); croix(c, H / 2, H / 2, H * 0.3, '#f4f2ec'); texte(c, 'MAISON DE SANTÉ', H + (W - H) / 2, H * 0.54, H * 0.5, '#2f4f63'); };
const P_SANTE = (c, W, H) => { c.fillStyle = '#e9e6de'; c.fillRect(0, 0, W, H); c.strokeStyle = '#2f6f8f'; c.lineWidth = 5; c.strokeRect(5, 5, W - 10, H - 10); ['Médecins généralistes', 'Cabinet infirmier', 'Kinésithérapeute', 'Sage-femme'].forEach((l, i) => texte(c, l, W / 2, H * (0.17 + i * 0.22), H * 0.13, '#2f4f63', 'Georgia, serif')); };
const enveloppe = (c, x, y, l, coul) => { c.strokeStyle = coul; c.lineWidth = l * 0.09; c.lineJoin = 'round'; c.strokeRect(x - l / 2, y - l * 0.33, l, l * 0.66); c.beginPath(); c.moveTo(x - l / 2, y - l * 0.33); c.lineTo(x, y + l * 0.08); c.lineTo(x + l / 2, y - l * 0.33); c.stroke(); };
const E_POSTE = (c, W, H) => { c.fillStyle = JAUNE_P; c.fillRect(0, 0, W, H); enveloppe(c, H * 0.7, H / 2, H * 0.62, BLEU_P); texte(c, 'AGENCE POSTALE', H * 0.7 + (W - H * 0.7) / 2, H * 0.54, H * 0.48, BLEU_P); };
const E_BOUCHERIE = (c, W, H) => { c.fillStyle = '#7a1f26'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e4c578'; c.lineWidth = H * 0.04; c.strokeRect(H * 0.1, H * 0.1, W - H * 0.2, H - H * 0.2); texte(c, 'BOUCHERIE · CHARCUTERIE', W / 2, H * 0.54, H * 0.46, '#f5e6c8', 'Georgia, serif'); };
const A_BOUCHERIE = (c, W, H) => { c.fillStyle = '#24282a'; c.fillRect(0, 0, W, H); texte(c, 'Aujourd\'hui', W / 2, H * 0.14, H * 0.12, '#f5e6c8', 'Georgia, serif', 'italic'); ['Rillettes maison', 'Rôti du dimanche', 'Boudin blanc', 'Volailles de Noël'].forEach((l, i) => texte(c, l, W / 2, H * (0.34 + i * 0.17), H * 0.078, i === 3 ? '#e4c578' : '#e9e6de', 'Georgia, serif')); };
const E_PASSAGE = (c, W, H) => { c.fillStyle = '#1f4e8c'; c.fillRect(0, 0, W, H); c.strokeStyle = '#f4f1ea'; c.lineWidth = 4; c.strokeRect(6, 6, W - 12, H - 12); texte(c, 'PASSAGE DU MARCHÉ', W / 2, H * 0.54, 29, '#f4f1ea'); };
const E_DAB = (c, W, H) => { c.fillStyle = '#20324a'; c.fillRect(0, 0, W, H); texte(c, 'RETRAIT', W / 2, H * 0.3, H * 0.34, '#f4f2ec'); texte(c, 'Caisse du Val', W / 2, H * 0.72, H * 0.26, '#9fd0e0', 'Georgia, serif', 'italic'); };
const ECRAN_DAB = (c, W, H) => { c.fillStyle = '#0d2b3a'; c.fillRect(0, 0, W, H); c.fillStyle = '#2f93ad'; c.fillRect(0, 0, W, H * 0.22); texte(c, 'Caisse du Val', W / 2, H * 0.12, H * 0.12, '#f4f2ec', 'Georgia, serif', 'italic'); texte(c, 'Insérez votre carte', W / 2, H * 0.52, H * 0.12, '#d8eef5'); c.fillStyle = '#f0b429'; c.fillRect(W * 0.3, H * 0.72, W * 0.4, H * 0.1); };
const logoLigera = (c, x, y, r) => { c.fillStyle = JAUNE_ST; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = BLEU_ST; c.lineWidth = r * 0.22; c.beginPath(); for (let k = 0; k <= 20; k++) { const u = k / 20, px = x - r * 0.62 + u * r * 1.24, py = y + Math.sin(u * 6.283) * r * 0.26; if (k) c.lineTo(px, py); else c.moveTo(px, py); } c.stroke(); };
const E_STATION = (c, W, H) => { c.fillStyle = BLEU_ST; c.fillRect(0, 0, W, H); c.fillStyle = JAUNE_ST; c.fillRect(0, H * 0.84, W, H * 0.16); logoLigera(c, H * 0.6, H * 0.42, H * 0.32); texte(c, 'LIGÉRA', W / 2 + H * 0.3, H * 0.44, H * 0.56, '#f4f2ec'); };
const E_TOTEM = (c, W, H) => {
  c.fillStyle = BLEU_ST; c.fillRect(0, 0, W, H); logoLigera(c, W / 2, H * 0.13, W * 0.3); texte(c, 'LIGÉRA', W / 2, H * 0.3, W * 0.22, '#f4f2ec');
  ['Carburants', 'Boutique', 'Gonflage', 'Garage'].forEach((l, i) => { c.fillStyle = i % 2 ? '#0c5f69' : '#0a545d'; c.fillRect(W * 0.08, H * (0.4 + i * 0.145), W * 0.84, H * 0.125); texte(c, l, W / 2, H * (0.465 + i * 0.145), W * 0.15, i === 0 ? JAUNE_ST : '#f4f2ec'); });
};
const E_GARAGE = (c, W, H) => { c.fillStyle = '#23272e'; c.fillRect(0, 0, W, H); c.fillStyle = '#c8202a'; c.fillRect(0, H * 0.82, W, H * 0.18); texte(c, 'GARAGE BELLANGER', W / 2, H * 0.45, H * 0.5, '#f4f2ec'); };
const E_GARAGE2 = (c, W, H) => { c.fillStyle = '#f4f2ec'; c.fillRect(0, 0, W, H); texte(c, 'Mécanique · Carrosserie · Pneus', W / 2, H * 0.54, H * 0.5, '#23272e', 'Georgia, serif', 'italic'); };
const E_BOUTIQUE = bandeau('BOUTIQUE', '#f4f2ec', BLEU_ST);
const E_SECOURS = (c, W, H) => { c.clearRect(0, 0, W, H); texte(c, 'CENTRE DE SECOURS', W / 2, H * 0.54, H * 0.66, '#f4f2ec'); };
const E_CAISSE = (c, W, H) => { c.clearRect(0, 0, W, H); texte(c, 'SAPEURS-POMPIERS', W / 2, H * 0.54, H * 0.8, '#f4f2ec'); };
const E_18 = (c, W, H) => { c.clearRect(0, 0, W, H); texte(c, '18', W / 2, H * 0.54, H * 0.9, '#f4f2ec'); };
const E_TRAVEE = n => (c, W, H) => { c.clearRect(0, 0, W, H); texte(c, n, W / 2, H * 0.54, H * 0.9, '#f4f2ec'); };
const E_TRAVEES = ['1', '2', '3'].map(E_TRAVEE);
const E_POMPIERS = (c, W, H) => { c.clearRect(0, 0, W, H); texte(c, 'SAPEURS', W / 2, H * 0.3, H * 0.36, '#f4f2ec'); texte(c, 'POMPIERS', W / 2, H * 0.74, H * 0.36, '#f4f2ec'); };
const E_SALLE = bandeau('SALLE DES FÊTES', '#efe6d3', '#5b3a2a', 'Georgia, serif', '#8a6a48');
const E_STADE = (c, W, H) => { c.fillStyle = '#1f5a3a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#f4f2ec'; c.lineWidth = H * 0.06; c.strokeRect(H * 0.1, H * 0.1, W - H * 0.2, H - H * 0.2); texte(c, 'STADE MUNICIPAL', W / 2, H * 0.54, H * 0.5, '#f4f2ec'); };
const E_VESTIAIRES = bandeau('VESTIAIRES', '#f4f2ec', '#1f5a3a');
const E_BUVETTE = bandeau('BUVETTE', '#1f5a3a', '#f4f2ec');
const E_TABLEAU = (c, W, H) => { c.fillStyle = '#15181c'; c.fillRect(0, 0, W, H); c.strokeStyle = '#6b6e75'; c.lineWidth = 6; c.strokeRect(3, 3, W - 6, H - 6); texte(c, 'LOCAUX', W * 0.27, H * 0.28, H * 0.2, '#f0b429'); texte(c, 'VISITEURS', W * 0.73, H * 0.28, H * 0.2, '#f0b429'); c.fillStyle = '#23272e'; c.fillRect(W * 0.12, H * 0.48, W * 0.3, H * 0.4); c.fillRect(W * 0.58, H * 0.48, W * 0.3, H * 0.4); };
const E_CIMETIERE = bandeau('CIMETIÈRE', '#efe6d3', '#3b3f46', 'Georgia, serif');
const plaqueRue = (l1, l2) => (c, W, H) => { c.fillStyle = '#1f4e8c'; c.fillRect(0, 0, W, H); c.strokeStyle = '#f4f1ea'; c.lineWidth = 5; c.strokeRect(7, 7, W - 14, H - 14); texte(c, l1, W / 2, H * 0.33, 19, '#f4f1ea'); texte(c, l2, W / 2, H * 0.66, 26, '#f4f1ea'); };
const PL_RUE = plaqueRue('RUE', 'DES VENDANGEURS'), PL_AVENUE = plaqueRue('AVENUE', 'DU STADE'), PL_PLACE = plaqueRue('PLACE', 'DU MARCHÉ'), PL_ROCADE = plaqueRue('ROCADE', 'EST');
// un panneau de direction : des lignes, la flèche à gauche (-1) ou à droite (1)
const direction = (lignes, sens) => (c, W, H) => {
  c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, W, H); c.strokeStyle = '#1d1d1d'; c.lineWidth = 5; c.strokeRect(4, 4, W - 8, H - 8);
  const n = lignes.length, xa = sens < 0 ? 34 : W - 34;
  c.fillStyle = '#1d1d1d'; c.beginPath(); c.moveTo(xa + sens * 20, H / 2); c.lineTo(xa - sens * 8, H / 2 - 22); c.lineTo(xa - sens * 8, H / 2 + 22); c.fill();
  lignes.forEach((l, i) => { c.fillStyle = '#1d1d1d'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${Math.min(26, H / n * 0.62)}px Arial, sans-serif`; c.fillText(l, W / 2 - sens * 18, H * (i + 0.5) / n + 1); });
};
const L_BOURG = ['Place du Marché', 'Pharmacie · Poste', 'Stade · Salle des fêtes', 'Cimetière'], DIR_BOURG = direction(L_BOURG, 1), DIR_BOURG2 = direction(L_BOURG, -1);
const DIR_OUEST = direction(['Cimetière'], -1), DIR_EST = direction(['Stade', 'Salle des fêtes'], 1);
const DIR_MARCHE = direction(['Place du Marché', 'Pharmacie · Poste'], -1), DIR_MARCHE2 = direction(['Place du Marché', 'Pharmacie · Poste'], 1), DIR_STADE = direction(['Stade', 'Salle des fêtes'], 1);
const L_P5 = ['Centre de secours', 'Stade · Salle des fêtes'], DIR_P5 = direction(L_P5, 1), DIR_P5B = direction(L_P5, -1), DIR_SANTE = direction(['Maison de santé'], 1), DIR_SANTE2 = direction(['Maison de santé'], -1);
const CEDEZ = (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#c8202a'; c.beginPath(); c.moveTo(4, 6); c.lineTo(W - 4, 6); c.lineTo(W / 2, H - 4); c.fill(); c.fillStyle = '#f4f1ea'; c.beginPath(); c.moveTo(22, 17); c.lineTo(W - 22, 17); c.lineTo(W / 2, H - 26); c.fill(); };
const PARKING = (c, W, H) => { c.fillStyle = '#1f4e8c'; c.fillRect(0, 0, W, H); c.strokeStyle = '#f4f1ea'; c.lineWidth = 5; c.strokeRect(5, 5, W - 10, H - 10); texte(c, 'P', W / 2, H * 0.55, H * 0.72, '#f4f1ea'); };

/* ---------------------------------------------------------------- les intérieurs éclairés des vitrines
   Une seule image, cinq cases (la pharmacie, la maison de santé, l'agence postale, la boutique de la station, la boucherie) : des
   rayonnages, un comptoir, vus de la rue. Une plaque par vitrine la montre quand c'est ouvert (services-vie.js). */
export const CASES = { pharmacie: 0, sante: 1, poste: 2, station: 3, boucherie: 4 }, NCASES = 5;
function texInterieurs() {
  const cv = document.createElement('canvas'); cv.width = 256 * NCASES; cv.height = 256;
  const c = cv.getContext('2d'), r = hasard(7741);
  const rayons = (x0, fond, etag, coul, bas = 196) => {
    c.fillStyle = fond; c.fillRect(x0, 0, 256, 256);
    const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(255,255,255,0.28)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,0.22)'); c.fillStyle = g; c.fillRect(x0, 0, 256, 256);
    for (let e = 0; e < etag; e++) {
      const y = 26 + e * (bas - 26) / etag, hh = (bas - 26) / etag - 8;
      c.fillStyle = 'rgba(60,50,40,0.55)'; c.fillRect(x0 + 8, y + hh, 240, 4);
      for (let x = x0 + 12; x < x0 + 240;) { const l = 7 + r() * 13, h2 = hh * (0.45 + 0.5 * r()); c.fillStyle = coul[Math.floor(r() * coul.length)]; c.fillRect(x, y + hh - h2, l, h2); x += l + 2 + r() * 3; }
    }
    c.fillStyle = 'rgba(40,30,24,0.4)'; c.fillRect(x0, bas + 6, 256, 256 - bas);
  };
  // la pharmacie : des boîtes blanches et vertes, le comptoir, une croix
  rayons(0, '#eef3ea', 4, ['#ffffff', '#dfeee2', '#bfe0c8', '#8ecba4', '#e9f0f6', '#f6d9d9', '#c9dcef']);
  c.fillStyle = '#f7f7f2'; c.fillRect(40, 176, 176, 54); c.fillStyle = VERT_PH; c.fillRect(40, 176, 176, 6); croix(c, 128, 206, 14, VERT_PH);
  // la maison de santé : la salle d'attente (un mur clair, des chaises, une plante, une affiche)
  c.fillStyle = '#e9e3d4'; c.fillRect(256, 0, 256, 256); c.fillStyle = '#d7cfbd'; c.fillRect(256, 170, 256, 86);
  { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(255,255,255,0.3)'); g.addColorStop(1, 'rgba(0,0,0,0.18)'); c.fillStyle = g; c.fillRect(256, 0, 256, 256); }
  for (let k = 0; k < 4; k++) { const x = 286 + k * 44; c.fillStyle = '#2f6f8f'; c.fillRect(x, 150, 34, 30); c.fillRect(x, 178, 34, 8); c.fillStyle = '#51565c'; c.fillRect(x + 3, 186, 3, 30); c.fillRect(x + 28, 186, 3, 30); }
  c.fillStyle = '#f4f2ec'; c.fillRect(300, 40, 62, 82); c.fillStyle = '#2f6f8f'; c.fillRect(306, 48, 50, 10); c.fillStyle = '#b9c7cf'; for (let k = 0; k < 5; k++) c.fillRect(306, 66 + k * 10, 50 - (k % 2) * 14, 4);
  c.fillStyle = '#8a5a3a'; c.fillRect(470, 178, 26, 40); c.fillStyle = '#3f7a45'; c.beginPath(); c.ellipse(483, 138, 24, 46, 0, 0, 7); c.fill();
  c.fillStyle = '#c9a55a'; c.fillRect(392, 52, 70, 50); c.fillStyle = '#f4f2ec'; c.fillRect(397, 57, 60, 40);
  // l'agence postale : le guichet jaune, les casiers, une affiche
  rayons(512, '#e8e2d2', 3, ['#c9a55a', '#b58a5a', '#d8c9a8', '#a8825a', '#e3dac6'], 150);
  c.fillStyle = JAUNE_P; c.fillRect(512, 160, 256, 60); c.fillStyle = BLEU_P; c.fillRect(512, 160, 256, 7); enveloppe(c, 640, 194, 34, BLEU_P);
  // la boutique de la station : les rayons, une armoire réfrigérée, la machine à café
  rayons(768, '#ece8dd', 4, ['#c8202a', '#f0b429', '#2f93ad', '#3f7a45', '#f4f2ec', '#e07a2f', '#6b4a8a']);
  c.fillStyle = '#dfe8ee'; c.fillRect(960, 40, 56, 170); c.strokeStyle = '#8d9196'; c.lineWidth = 3; c.strokeRect(960, 40, 56, 170); c.fillStyle = '#2f93ad'; c.fillRect(960, 40, 56, 16);
  // la boucherie : le carrelage blanc, la barre et ses jambons, la vitrine réfrigérée et ses plateaux, la balance
  c.fillStyle = '#f0ece2'; c.fillRect(1024, 0, 256, 256); c.fillStyle = '#d9d4c8'; for (let k = 1; k < 9; k++) { c.fillRect(1024, k * 20, 256, 1.5); c.fillRect(1024 + k * 28, 0, 1.5, 180); }
  c.fillStyle = '#7a1f26'; c.fillRect(1024, 18, 256, 10); c.fillStyle = '#9aa0a6'; c.fillRect(1036, 44, 232, 4);
  for (let k = 0; k < 9; k++) { const x = 1050 + k * 26, l = 30 + r() * 22; c.fillStyle = ['#9a4a3a', '#7d3428', '#b5654a'][k % 3]; c.beginPath(); c.ellipse(x, 52 + l / 2, 8 + r() * 3, l / 2, 0, 0, 7); c.fill(); }
  c.fillStyle = '#dfe8ee'; c.fillRect(1024, 138, 256, 62); c.fillStyle = '#ffffff'; c.fillRect(1024, 138, 256, 5); c.fillStyle = '#7a1f26'; c.fillRect(1024, 200, 256, 56);
  for (let k = 0; k < 8; k++) { const x = 1032 + k * 31; c.fillStyle = '#f7f7f2'; c.fillRect(x, 172, 27, 20); c.fillStyle = ['#b3392f', '#d98a78', '#8a2f2a', '#e3b9a0'][k % 4]; c.fillRect(x + 3, 164 + r() * 4, 21, 18); c.fillStyle = '#5d8a36'; c.fillRect(x + 11, 160, 4, 6); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 2; t.generateMipmaps = true;
  return t;
}

/* ---------------------------------------------------------------- un bâtiment
   Dans son repère (la façade vers +z, le sol à y = 0, son centre à l'origine) ; o : w (le long de la façade), d, h (les
   murs), mur, murT (sa matière), toit : 'plat' (un acrotère) ou des pans (ht, ard, surZ), socle, creux (pas de volume : les
   murs sont posés à part), ouv : les ouvertures par face (f : S la façade, N, E, O ; u le long de la face ; t : v vitrine,
   p porte vitrée, f fenêtre, g porte sectionnelle, P porte pleine ; l, h, y, c). Rend G (ce qui porte son ombre), D (les
   détails fins), LO (la silhouette), V (les vitrines : [face, u, y, l, h, bande de l'image]). */
function batiment(o) {
  const { w, d, h } = o, G = [], D = [], LO = [], V = [];
  const mt = o.murT ?? T.enduit, mur = g => teinter(g, o.mur, mt), cadre = o.cadre || ANTH;
  if (!o.creux) for (const l of [G, LO]) l.push(mur(B(w, h + 0.3, d, o.mur, 0, (h - 0.3) / 2, 0)));
  if (o.toit === 'plat') { for (const l of [G, LO]) l.push(B(w + 0.24, 0.4, d + 0.24, o.rive || '#d9d6ce', 0, h + 0.2, 0)); G.push(B(w - 0.3, 0.04, d - 0.3, '#6b6e75', 0, h + 0.41, 0)); }
  else if (o.toit !== 'sans') for (const l of [G, LO]) l.push(...toit(w, d, o.ht ?? 2.4, o.ard || ARD[0], 0, h, 0, !!o.surZ, { mur: o.mur, ...(o.to || {}) }));
  if (o.socle !== false) G.push(B(w + 0.1, 0.5, d + 0.1, o.socle || SOCLE, 0, 0.25, 0));
  if (o.corniche) for (const s of [1, -1]) G.push(B(w + 0.12, 0.24, 0.18, APPUI, 0, h - 0.18, s * (d / 2 + 0.07)));
  const ANG = { S: 0, N: Math.PI, E: Math.PI / 2, O: -Math.PI / 2 };
  const poseF = (f, gs, dest) => { const a = ANG[f], dx = f === 'E' ? w / 2 : f === 'O' ? -w / 2 : 0, dz = f === 'S' ? d / 2 : f === 'N' ? -d / 2 : 0; for (const g of gs) { if (a) tournerY(g, a); deplacer(g, dx, 0, dz); dest.push(g); } };
  for (const q of o.ouv || []) {
    const g = [], dd = [], u = q.u, cc = q.c || cadre;
    if (q.t === 'v') {
      const l = q.l ?? 2.6, hv = q.h ?? 2.0, y0 = q.y0 ?? 0.55, yc = y0 + hv / 2;
      g.push(B(l + 0.18, hv + 0.18, 0.07, cc, u, yc, 0.012), teinter(B(l, hv, 0.09, VITRE, u, yc, 0.02), VITRE, T.vitre), B(l + 0.26, 0.08, 0.2, o.appui || APPUI, u, y0 - 0.13, 0.07));
      const n = Math.max(1, Math.round(l / 1.35)); for (let k = 1; k < n; k++) dd.push(B(0.05, hv, 0.03, cc, u - l / 2 + k * l / n, yc, 0.105));
      V.push([q.f, u, yc, l, hv, q.uv || [0.04, 0.96]]);
    } else if (q.t === 'p') {
      const l = q.l ?? 1.1, hp = q.h ?? 2.2;
      g.push(B(l + 0.16, hp + 0.08, 0.07, cc, u, hp / 2 + 0.04, 0.012), teinter(B(l, hp - 0.12, 0.09, VITRE, u, hp / 2 + 0.06, 0.02), VITRE, T.vitre), B(l + 0.5, 0.1, 0.5, '#cfc3a8', u, 0.05, 0.25));
      if (l > 1.4) dd.push(B(0.05, hp - 0.12, 0.03, cc, u, hp / 2 + 0.06, 0.105));
      for (const s of l > 1.4 ? [-1, 1] : [1]) dd.push(B(0.035, 0.5, 0.05, ALU, u + s * (l > 1.4 ? 0.14 : l / 2 - 0.16), 1.1, 0.12));
      V.push([q.f, u, hp / 2 + 0.06, l, hp - 0.12, q.uv || [0.4, 0.6]]);
    } else if (q.t === 'f') {
      const l = q.l ?? 1.1, hf = q.h ?? 1.25, y = q.y ?? 1.6;
      if (q.pierre) g.push(B(l + 0.3, hf + 0.3, 0.012, TAILLE, u, y, 0.006));
      { const gl = q.allume ? '#4a3a2a' : VITRE; g.push(B(l, hf, 0.07, q.cadre || BLANC, u, y, 0.015), teinter(B(l - 0.14, hf - 0.14, 0.09, gl, u, y, 0.02), gl, q.allume ? T.allumee : T.vitre), B(l + 0.14, 0.07, 0.18, APPUI, u, y - hf / 2 - 0.035, 0.06)); } // (allume : une fenêtre éclairée, plus vive la nuit)
      if (l > 0.9) dd.push(B(0.05, hf - 0.14, 0.02, q.cadre || BLANC, u, y, 0.072));
      if (q.volets) g.push(B(l / 2, hf, 0.05, q.volets, u - l * 0.76, y, 0.04), B(l / 2, hf, 0.05, q.volets, u + l * 0.76, y, 0.04));
    } else if (q.t === 'g') {
      const l = q.l ?? 3.6, hg = q.h ?? 3.8;
      g.push(B(l + 0.3, hg + 0.15, 0.06, cadre, u, hg / 2 + 0.07, 0.012), B(l, hg, 0.1, cc, u, hg / 2, 0.02));
      for (let y = 0.5; y < hg - 0.2; y += 0.5) dd.push(B(l, 0.025, 0.02, q.joint || '#b9bcc0', u, y, 0.075));
      if (q.hublots) for (let k = 0; k < q.hublots; k++) dd.push(teinter(B(l / q.hublots - 0.3, 0.4, 0.03, VITRE, u - l / 2 + (k + 0.5) * l / q.hublots, hg * 0.62, 0.065), VITRE, T.vitre));
    } else if (q.t === 'P') {
      const l = q.l ?? 0.95, hp = q.h ?? 2.1;
      g.push(B(l + 0.14, hp + 0.07, 0.06, cadre, u, hp / 2 + 0.035, 0.012), B(l, hp, 0.08, cc, u, hp / 2, 0.02)); dd.push(B(0.03, 0.22, 0.05, ALU, u + l / 2 - 0.14, 1.05, 0.08));
    }
    poseF(q.f, g, G); poseF(q.f, dd, D);
  }
  return { G, D, LO, V };
}
// une plaque inclinée (un auvent, un abri) : ses quatre coins du dessus [x, y, z], dans l'ordre du tour, son épaisseur
function plaque4(P, ep, c, ty, dessous = '#d9d6ce') {
  const at = new Atelier(), Q = P.map(([x, y, z]) => [x, y - ep, z]), m = [0, 1, 2, 3].reduce((s, i) => [s[0] + P[i][0] / 4, s[1] + P[i][1] / 4, s[2] + P[i][2] / 4], [0, 0, 0]);
  at.quad(P[0], P[1], P[2], P[3], c, ty, [0, 1, 0]); at.quad(Q[0], Q[1], Q[2], Q[3], dessous, T.lisse, [0, -1, 0]);
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; at.quad(P[i], P[j], Q[j], Q[i], c, ty, [(P[i][0] + P[j][0]) / 2 - m[0], 0, (P[i][2] + P[j][2]) / 2 - m[2]]); }
  return at.geos();
}

/* ---------------------------------------------------------------- la construction */
export function* construireServices(K) {
  const { scene, contact, atlas, plan, col, plusTard, porteurs, porteur, planter, ORDRE, sansHerbe: SANS_HERBE, camions } = K;
  const rr = hasard(261226); // (son propre tirage au sort : rien ne bouge ailleurs)
  const boites = [], garees = [], flaques = [], reperes = [], reseau = [];
  const lieux = { garees, flaques, reperes, noms: NOMS, plan: PLAN_S, mobilier: [], maisons: [], vitrines: {}, vie: {} };
  const ANG_F = { S: 0, N: Math.PI, E: Math.PI / 2, O: -Math.PI / 2 };
  const zone = nom => ({ nom, G: [], D: [], S: [], LO: [], F: [] });
  const ZONES = [zone('La rue des Vendangeurs'), zone('La place du Marché'), zone('Le quartier du Stade'), zone('La rocade est'), zone('L\'entrée est'), zone('La maison de santé')], [Z_RUE, Z_PLACE, Z_STADE, Z_ROCADE, Z_EST, Z_SANTE] = ZONES;
  let H = Z_RUE;
  // Le repère d'un lieu : ce qui est dessiné dans `dans(R, f)` l'est dans ses coordonnées à lui (celles de sa première place,
  // le bloc du 26/12/2026), puis tourné de R.rot (des quarts de tour) autour de l'origine et déplacé de (R.dx, R.dz). Les
  // géométries poussées par f sont tournées à la fin ; ce qui se dit en coordonnées (collisions, dalles, meubles, enseignes,
  // carte, flaques, repères) passe par p (un point), v (une direction) et cap.
  const repereLocal = (rot, dx, dz) => { const c = Math.round(Math.cos(rot)), k = Math.round(Math.sin(rot)); return { rot, dx, dz, p: (x, z) => [x * c + z * k + dx, z * c - x * k + dz], v: (x, z) => [x * c + z * k, z * c - x * k], cap: h => h + rot }; };
  const MONDE = repereLocal(0, 0, 0), R_PLACE = repereLocal(0, 0, -78), R_SANTE = repereLocal(Math.PI, 135.1, 14), R_STATION = repereLocal(-Math.PI / 2, 317.8, 10), R_SECOURS = repereLocal(Math.PI / 2, 42, 108.5);
  let R = MONDE;
  const dans = (R2, f) => {
    const n = ['G', 'D', 'S', 'LO'].map(k => [H[k], H[k].length]); R = R2; f(); R = MONDE;
    for (const [l, i0] of n) for (let i = i0; i < l.length; i++) { if (R2.rot) tournerY(l[i], R2.rot); deplacer(l[i], R2.dx, 0, R2.dz); }
  };
  const quad4 = (x0, z0, x1, z1) => { const [a, b] = R.p(x0, z0), [c, d] = R.p(x1, z1); return [Math.min(a, c), Math.min(b, d), Math.max(a, c), Math.max(b, d)]; };
  const carte = (...os) => { for (const o of os) { if (o.t === 'l') plan.push({ ...o, pts: o.pts.map(q => R.p(q[0], q[1])) }); else if (o.x0 !== undefined) { const [x0, z0, x1, z1] = quad4(o.x0, o.z0, o.x1, o.z1); plan.push({ ...o, x0, z0, x1, z1 }); } else { const [x, z] = R.p(o.x, o.z); plan.push({ ...o, x, z }); } } };
  const jupe = (x0, z0, x1, z1, ...q) => contact.jupe(...quad4(x0, z0, x1, z1), ...q);
  const tache = (x, z, rx, rz, ...q) => { const t = Math.abs(Math.sin(R.rot)) > 0.5; contact.tache(...R.p(x, z), t ? rz : rx, t ? rx : rz, ...q); };
  const affiche = (w, h, dessin, w3, h3, x, y, z, cap, lum) => { const [a, b] = R.p(x, z); return atlas.poser(w, h, dessin, w3, h3, a, y, b, R.cap(cap), lum); };
  const flaque = (x, z, r, its = []) => flaques.push([...R.p(x, z), r, its]);
  const auto = (...l) => { for (const [x, z, h, c, y] of l) garees.push([...R.p(x, z), R.cap(h), c, y]); };
  const meuble = (genre, x, z) => neuf7(renversable(genre, ...R.p(x, z)));
  const charniere = (x, y, z, ax, az) => { const [a, b] = R.p(x, z); return [a, y, b, ...R.v(ax, az)]; };
  const neuf7 = it => { it.rang = 7; lieux.mobilier.push(it); return it; }; // (au bout du registre : mobilier.js, Mobilier)
  // une boîte de collision [x0, z0, x1, z1, haut (elle compte pour la caméra), h (on l'enjambe : saut.js)] ; it : un meuble
  const boite = (x0, z0, x1, z1, haut = false, h = 0, it = null) => { const q = [...quad4(x0, z0, x1, z1), haut, h]; if (it) it.differee(q); boites.push(q); return q; };
  const sansHerbe = (x0, z0, x1, z1, m = 0.3) => { const [a, b, c, d] = quad4(x0, z0, x1, z1); SANS_HERBE.push([a - m, b - m, c + m, d + m]); };
  const feuillage = (g, c) => teinter(g, c, T.feuillage), bois = (g, c) => teinter(g, c, T.bois);
  const NAT = { [T.enrobe]: 'asphalte', [T.asphalte]: 'asphalte', [T.gravier]: 'gravier', [T.paves]: 'paves', [T.petitsPaves]: 'paves' };
  const aplat = (P, y) => dalle(P.map(([x, z]) => R.p(x, z)), y);
  // un sol à plat (son dessus à dy : relief.js, dalle ; les pieds et les roues s'y posent ; nat : la nature du sol)
  const sole = (x0, z0, x1, z1, c, dy = 0.04, ty, nat = NAT[ty] || 'paves') => {
    const g = B(x1 - x0, 0.06, z1 - z0, c, (x0 + x1) / 2, dy - 0.03, (z0 + z1) / 2); H.S.push(ty === undefined ? g : teinter(g, c, ty));
    aplat([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], dy); sansHerbe(x0, z0, x1, z1, 0.15); if (nat) SOLS_S.push([...quad4(x0, z0, x1, z1), nat]);
  };
  const bordure = (x0, z0, x1, z1, h = 0.15) => { H.S.push(B(Math.abs(x1 - x0) + 0.14, h, Math.abs(z1 - z0) + 0.14, BORD, (x0 + x1) / 2, h / 2 - 0.02, (z0 + z1) / 2)); };
  const trottoir = (x0, z0, x1, z1, c = TROTT) => sole(x0, z0, x1, z1, c, 0.12, undefined, 'paves');
  const peint = (x0, z0, x1, z1, dy = 0.046, c = LIGNE) => H.S.push(teinter(B(x1 - x0, 0.012, z1 - z0, c, (x0 + x1) / 2, dy, (z0 + z1) / 2), c, T.peinture));
  const rect = (x0, z0, x1, z1, c) => carte({ t: 'r', x0, z0, x1, z1, c });
  const repere = (id, nom, genre, x, z) => { const [a, b] = R.p(x, z); reperes.push({ id, nom, genre, x: a, z: b }); };
  // un bâtiment posé dans le monde : (x, z) son centre, rot (0 : la façade vers +z, le sud) ; sa boîte (elle compte pour
  // la caméra), son ombre de contact, la mini-carte ; ses vitrines (lieu : celui qui les allume, services-vie.js)
  const VIT = {};
  const vitrine = (lieu, xl, y, zl, capl, l, h, uv) => {
    const [x, z] = R.p(xl, zl), cap = R.cap(capl), V = VIT[lieu] || (VIT[lieu] = { lum: [], rideau: [], x, z }), k = CASES[lieu] ?? 0, nx = Math.sin(cap), nz = Math.cos(cap);
    const p = new THREE.PlaneGeometry(l - 0.02, h - 0.02), a = p.attributes.uv;
    for (let i = 0; i < a.count; i++) a.setXY(i, (k + uv[0] + (uv[1] - uv[0]) * a.getX(i)) / NCASES, 0.1 + 0.86 * a.getY(i));
    p.rotateY(cap); p.translate(x + nx * 0.004, y, z + nz * 0.004); V.lum.push(p);
    V.rideau.push(B(l + 0.1, h + 0.1, 0.05, '#aeb2b6', x + nx * 0.06, y, z + nz * 0.06, cap));
    for (let yy = y - h / 2 + 0.12; yy < y + h / 2; yy += 0.24) V.rideau.push(B(l + 0.1, 0.03, 0.02, '#8f9398', x + nx * 0.09, yy, z + nz * 0.09, cap));
  };
  const poser = (o, x, z, rot = 0, id = null, lieu = null, y = 0) => {
    const m = batiment(o), t = Math.abs(Math.sin(rot)) > 0.5, ex = (t ? o.d : o.w) / 2, ez = (t ? o.w : o.d) / 2;
    for (const [src, dst] of [[m.G, H.G], [m.D, H.D], [m.LO, H.LO]]) for (const g of src) { if (rot) tournerY(g, rot); deplacer(g, x, y, z); dst.push(g); }
    if (!o.creux) { boite(x - ex, z - ez, x + ex, z + ez, true); jupe(x - ex, z - ez, x + ex, z + ez, 0.9, 0.42, y + 0.06); }
    carte({ t: 'b', x0: x - ex, z0: z - ez, x1: x + ex, z1: z + ez }); sansHerbe(x - ex, z - ez, x + ex, z + ez, 0.4);
    const q = { id, x, z, y, rot, w: o.w, d: o.d, h: o.h, x0: x - ex, z0: z - ez, x1: x + ex, z1: z + ez };
    // (un point de sa façade, dans le monde : u le long d'elle, e devant elle)
    q.F = (u, e = 0, f = 'S') => { const a = ANG_F[f], lx = u * Math.cos(a) + e * Math.sin(a) + (f === 'E' ? o.w / 2 : f === 'O' ? -o.w / 2 : 0), lz = e * Math.cos(a) - u * Math.sin(a) + (f === 'S' ? o.d / 2 : f === 'N' ? -o.d / 2 : 0); return [x + lx * Math.cos(rot) + lz * Math.sin(rot), z + lz * Math.cos(rot) - lx * Math.sin(rot), a + rot]; };
    // (la fiche rendue : dans le repère du lieu ; celle des lieux du jeu : dans le monde)
    if (id) { const [X, Z] = R.p(x, z), [X0, Z0, X1, Z1] = quad4(q.x0, q.z0, q.x1, q.z1), Rl = R; lieux.maisons.push({ ...q, x: X, z: Z, rot: rot + R.rot, x0: X0, z0: Z0, x1: X1, z1: Z1, F: (...a) => { const [u, v, h] = q.F(...a); return [...Rl.p(u, v), Rl.cap(h)]; } }); }
    if (lieu) for (const [f, u, yy, l, hv, uv] of m.V) { const [vx, vz, cap] = q.F(u, 0.066, f); vitrine(lieu, vx, y + yy, vz, cap, l, hv, uv); }
    return q;
  };
  // une enseigne sur une façade (ou n'importe où) : face vers cap
  const enseigne = (w, h, dessin, w3, h3, x, y, z, cap, fond = null, lumineux = false) => { const nx = Math.sin(cap), nz = Math.cos(cap); if (fond) H.G.push(B(w3 + 0.1, h3 + 0.1, 0.07, fond, x - nx * 0.04, y, z - nz * 0.04, cap)); return affiche(w, h, dessin, w3, h3, x, y, z, cap, lumineux); };
  // ce qu'on renverse (mobilier.js) : le lampadaire (mât anthracite, tête plate, le bras vers (dx, dz)), le potelet, la
  // corbeille de rue, la poubelle à roulettes, la boîte aux lettres, un panneau sur son poteau
  const lampadaire = (x, z, dx, dz, h = 5.6, y = 0.12) => {
    const it = meuble('lampadaire', x, z), ex = x + dx * 1.1, ez = z + dz * 1.1;
    H.G.push(...it.geos(C(0.065, 0.1, h, 8, ANTH, x, y + h / 2, z), C(0.15, 0.17, 0.5, 8, ANTH, x, y + 0.25, z), B(Math.abs(dx) * 1.1 + 0.07, 0.07, Math.abs(dz) * 1.1 + 0.07, ANTH, (x + ex) / 2, y + h - 0.05, (z + ez) / 2), B(dx ? 0.62 : 0.3, 0.13, dz ? 0.62 : 0.3, ANTH, ex, y + h - 0.08, ez), teinter(B(dx ? 0.5 : 0.22, 0.04, dz ? 0.5 : 0.22, LAMPE, ex, y + h - 0.16, ez), LAMPE, T.lampe)));
    boite(x - 0.15, z - 0.15, x + 0.15, z + 0.15, false, 0, it); sansHerbe(x - 0.15, z - 0.15, x + 0.15, z + 0.15, 0.05);
    flaque(ex + dx * 0.4, ez + dz * 0.4, 5.5, [it]);
    return it;
  };
  // (le candélabre de la place : plus bas, une lanterne à quatre faces)
  const candelabre = (x, z, y = 0.12) => {
    const it = meuble('reverbere', x, z), h = 3.6;
    H.G.push(...it.geos(C(0.05, 0.08, h, 8, FER, x, y + h / 2, z), C(0.13, 0.15, 0.4, 8, FER, x, y + 0.2, z), B(0.4, 0.05, 0.4, FER, x, y + h + 0.02, z), teinter(B(0.3, 0.36, 0.3, LAMPE, x, y + h + 0.22, z), LAMPE, T.lampe), C(0, 0.28, 0.18, 4, FER, x, y + h + 0.49, z, 'y', Math.PI / 4)));
    boite(x - 0.14, z - 0.14, x + 0.14, z + 0.14, false, 0, it); sansHerbe(x - 0.14, z - 0.14, x + 0.14, z + 0.14, 0.05);
    flaque(x, z, 4.2, [it]);
    return it;
  };
  const potelet = (x, z, y = 0.12) => { const it = meuble('potelet', x, z); H.G.push(...it.geos(C(0.05, 0.065, 0.9, 8, ANTH, x, y + 0.45, z), C(0.075, 0.075, 0.05, 8, ANTH, x, y + 0.74, z), S(0.075, ANTH, x, y + 0.95, z, 1, 1, 1, 0))); boite(x - 0.09, z - 0.09, x + 0.09, z + 0.09, false, 0, it); return it; };
  const corbeille = (x, z, y = 0.12) => { const it = meuble('corbeille', x, z); H.G.push(...it.geos(C(0.24, 0.22, 0.75, 10, '#2f5d3a', x, y + 0.45, z), C(0.02, 0.02, 0.1, 4, ANTH, x, y + 0.04, z), C(0.25, 0.25, 0.05, 10, '#24482f', x, y + 0.85, z))); boite(x - 0.25, z - 0.25, x + 0.25, z + 0.25, false, 0, it); return it; };
  const poubelle = (x, z, rot, jaune, y = 0, gris = false) => {
    const vx = Math.sin(rot), vz = Math.cos(rot), P = (lx, lz) => [x + lx * vz + lz * vx, z + lz * vz - lx * vx], it = meuble('poubelle', x, z);
    const cuve = gris ? '#55595f' : '#3d5a4a', cou = jaune ? '#d6a92a' : gris ? '#3f4348' : '#2f4a3c', [hx, hz] = P(0, -0.36), [ax, az] = P(-0.28, -0.27), [bx, bz] = P(0.28, -0.27), [cx, cz] = P(0, -0.37);
    H.G.push(...it.geos(B(0.58, 0.95, 0.68, cuve, x, y + 0.48, z, rot), B(0.48, 0.04, 0.04, cou, hx, y + 0.9, hz, rot), C(0.09, 0.09, 0.05, 8, '#1d1d1d', ax, y + 0.09, az, 'x', rot), C(0.09, 0.09, 0.05, 8, '#1d1d1d', bx, y + 0.09, bz, 'x', rot)),
      ...it.abattant(...charniere(cx, y + 0.95, cz, -vz, vx), 1.9, B(0.62, 0.06, 0.74, cou, x, y + 0.98, z, rot)));
    const ex = Math.abs(vx) > 0.5 ? 0.7 : 0.6, ez = Math.abs(vx) > 0.5 ? 0.6 : 0.7;
    boite(x - ex / 2, z - ez / 2, x + ex / 2, z + ez / 2, false, 0, it);
    const a0 = contact.a.length; tache(x, z, ex, ez * 0.93, 0.3, y + 0.07); it.tache(a0, contact.a.length);
    return it;
  };
  const boiteAuxLettres = (bx, bz, rot, cb, y = 0) => {
    const vx = Math.sin(rot), vz = Math.cos(rot), it = meuble('boite', bx, bz);
    H.G.push(...it.geos(B(0.08, 1.05, 0.08, '#4a3324', bx, y + 0.52, bz), B(0.42, 0.3, 0.27, cb, bx - vx * 0.015, y + 1.15, bz - vz * 0.015, rot)),
      ...it.abattant(...charniere(bx + vx * 0.15, y + 1.0, bz + vz * 0.15, vz, -vx), 1.75, B(0.42, 0.3, 0.03, cb, bx + vx * 0.135, y + 1.15, bz + vz * 0.135, rot), B(0.3, 0.025, 0.015, '#d9cdb2', bx + vx * 0.155, y + 1.2, bz + vz * 0.155, rot)));
    boite(bx - 0.2, bz - 0.2, bx + 0.2, bz + 0.2, false, 0, it);
    return it;
  };
  // un panneau sur son poteau : faces : [[w px, h px, dessin, w3, h3, y, cap]] (une plaque de tôle derrière chacune)
  const panneau = (x, z, faces, hp = 2.75, y = 0.12) => {
    const it = meuble('panneau', x, z), gs = [B(0.06, hp, 0.06, '#8d9196', x, y + hp / 2, z)];
    for (const [w, h, dessin, w3, h3, yy, cap, nu] of faces) {
      const nx = Math.sin(cap), nz = Math.cos(cap);
      affiche(w, h, dessin, w3, h3, x + nx * 0.05, y + yy, z + nz * 0.05, cap); it.face(atlas.dernier);
      if (!nu) gs.push(B(w3 + 0.03, h3 + 0.03, 0.03, '#8d9196', x + nx * 0.03, y + yy, z + nz * 0.03, cap));
    }
    H.G.push(...it.geos(...gs));
    boite(x - 0.12, z - 0.12, x + 0.12, z + 0.12, false, 0, it); sansHerbe(x - 0.15, z - 0.15, x + 0.15, z + 0.15, 0.05);
    return it;
  };
  // un arbre (nu en décembre : arbres.js), son tronc qui arrête ; sur la mini-carte ; son entourage de pavés
  const arbre = (espece, x, z, h, r, fosse = false) => { { const [a, b] = R.p(x, z); planter(espece, a, 0, b, h, { R: r }); } boite(x - 0.3, z - 0.3, x + 0.3, z + 0.3); carte({ t: 'a', x, z, r: r * 0.8 }); if (fosse) { H.S.push(teinter(B(1.5, 0.05, 1.5, '#6b5a48', x, 0.115, z), '#6b5a48', T.terre), B(1.7, 0.06, 1.7, BORD, x, 0.1, z)); } sansHerbe(x - 0.6, z - 0.6, x + 0.6, z + 0.6, 0.1); };
  // un banc (assise de bois, pieds de fonte), le long de x ou de z ; face : là où l'on regarde assis
  const banc = (x, z, cap, y = 0.12) => {
    const t = Math.abs(Math.sin(cap)) > 0.5, nx = Math.sin(cap), nz = Math.cos(cap);
    H.G.push(bois(B(t ? 0.46 : 1.7, 0.06, t ? 1.7 : 0.46, BOIS_CLAIR, x, y + 0.45, z), BOIS_CLAIR), bois(B(t ? 0.06 : 1.7, 0.4, t ? 1.7 : 0.06, BOIS_CLAIR, x - nx * 0.22, y + 0.72, z - nz * 0.22), BOIS_CLAIR));
    for (const s of [-0.7, 0.7]) H.D.push(B(t ? 0.44 : 0.06, 0.45, t ? 0.06 : 0.44, FER, x + (t ? 0 : s), y + 0.22, z + (t ? s : 0)));
    boite(x - (t ? 0.3 : 0.9), z - (t ? 0.9 : 0.3), x + (t ? 0.3 : 0.9), z + (t ? 0.9 : 0.3), false, 0.6);
    tache(x, z, t ? 0.6 : 1.8, t ? 1.8 : 0.6, 0.28, y + 0.02);
    return [...R.p(x + nx * 0.02, z + nz * 0.02), R.cap(cap)];
  };
  const haie = (x0, z0, x1, z1, h = 1.2, c = HAIE) => { H.G.push(feuillage(B(x1 - x0, h, z1 - z0, c, (x0 + x1) / 2, h / 2, (z0 + z1) / 2), c)); boite(x0, z0, x1, z1); rect(x0, z0, x1, z1, '#5f7a45'); sansHerbe(x0, z0, x1, z1, 0.1); };
  // un muret (le long de x ou de z) : bas, on l'enjambe (saut.js)
  const muret = (x0, z0, x1, z1, h, c = TUF, ty = T.pierre, chap = APPUI) => {
    const [a, b, e, f] = [Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)];
    H.G.push(teinter(B(e - a, h + 0.3, f - b, c, (a + e) / 2, (h - 0.3) / 2, (b + f) / 2), c, ty), B(e - a + 0.1, 0.09, f - b + 0.1, chap, (a + e) / 2, h + 0.045, (b + f) / 2));
    boite(a, b, e, f, false, h <= 1.1 ? h + 0.09 : 0); carte({ t: 'b', x0: a, z0: b, x1: e, z1: f }); sansHerbe(a, b, e, f, 0.1); jupe(a, b, e, f, 0.5, 0.3);
  };
  // un fil tendu (les filets des buts, la main courante) : des segments dans H.F
  const seg = (a, b) => H.F.push(a[0], a[1], a[2], b[0], b[1], b[2]);
  // un massif bas (des graminées sèches, des buis)
  const massif = (x0, z0, x1, z1, n, y = 0.12) => { H.S.push(teinter(B(x1 - x0, 0.1, z1 - z0, '#6b5a48', (x0 + x1) / 2, y, (z0 + z1) / 2), '#6b5a48', T.terre)); for (let k = 0; k < n; k++) { const c = [BUIS, '#6b5a3e', '#5d6b3a', '#7a6a3e'][k % 4], r = 0.28 + 0.2 * rr(); H.G.push(feuillage(S(r, c, x0 + 0.4 + rr() * (x1 - x0 - 0.8), y + r * 0.7, z0 + 0.35 + rr() * (z1 - z0 - 0.7), 1.1, 0.8, 1, 1), c)); } boite(x0, z0, x1, z1, false, 0.5); sansHerbe(x0, z0, x1, z1, 0.1); };

  // un coin de carrefour : (kx, kz) là où se coupent les deux bords de chaussée, le pâté de maisons vers (sx, sz) ; l'arrondi
  // de rayon r : la chaussée jusqu'à l'arc, la bordure, le trottoir derrière lui (trott : false, l'herbe)
  const coin = (kx, kz, sx, sz, r = 3, trott = true) => {
    const at = new Atelier(), n = 6, cx = kx + sx * r, cz = kz + sz * r, A = Array.from({ length: n + 1 }, (_, k) => { const a = k / n * Math.PI / 2; return [cx - sx * r * Math.cos(a), cz - sz * r * Math.sin(a)]; }), h = ([x, z], y) => [x, y, z];
    SOLS_S.push([Math.min(kx, cx), Math.min(kz, cz), Math.max(kx, cx), Math.max(kz, cz), 'asphalte']);
    if (trott) { const e = r * 0.3; SOLS_S.push([Math.min(kx + sx * e, cx), Math.min(kz + sz * e, cz), Math.max(kx + sx * e, cx), Math.max(kz + sz * e, cz), 'paves']); }
    for (let k = 0; k < n; k++) {
      const a = A[k], b = A[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      at.tri(h([kx, kz], 0.04), h(a, 0.04), h(b, 0.04), ENR, T.enrobe, [0, 1, 0]); dalle([[kx, kz], a, b, [kx, kz]], 0.04);
      if (trott) { at.tri(h([cx, cz], 0.12), h(a, 0.12), h(b, 0.12), TROTT, undefined, [0, 1, 0]); dalle([[cx, cz], a, b, [cx, cz]], 0.12); }
      H.S.push(B(l + 0.04, 0.15, 0.14, BORD, (a[0] + b[0]) / 2, 0.055, (a[1] + b[1]) / 2, -Math.atan2(b[1] - a[1], b[0] - a[0])));
    }
    H.S.push(...at.geos()); sansHerbe(kx, kz, cx, cz, 0.15);
  };
  // un passage piéton : ses bandes, en travers d'une chaussée qui va le long de x ('x') ou de z ('z'), entre a et b
  const passage = (axe, u, a, b, l = 2.4) => { const n = Math.floor((b - a - 0.4) / 0.85), d = (b - a - n * 0.85 + 0.35) / 2; for (let k = 0; k < n; k++) { const v = a + d + k * 0.85; if (axe === 'x') peint(u - l / 2, v, u + l / 2, v + 0.5); else peint(v, u - l / 2, v + 0.5, u + l / 2); } };
  // un cédez-le-passage peint (des blocs de 50 cm) le long de x ou de z, sur la demi-chaussée de qui arrive
  const cedezSol = (axe, u, a, b) => { for (let v = a + 0.2; v < b - 0.4; v += 0.9) { if (axe === 'x') peint(v, u - 0.15, v + 0.5, u + 0.15); else peint(u - 0.15, v, u + 0.15, v + 0.5); } };

  const AX = PLAN_S.ax, AV = PLAN_S.avenue, AZ = AV.z;
  // (l'ordre des appels est celui du registre des meubles : rue, avenue, station, place, salle, cimetière, secours, stade)
  rue(); passageMarche();
  avenue(); rocade();
  H = Z_EST; dans(R_STATION, station);
  yield;
  H = Z_PLACE; dans(R_PLACE, place);
  H = Z_STADE; salle(); cimetiere();
  H = Z_EST; dans(R_SECOURS, secours);
  H = Z_STADE; stade();
  yield;
  H = Z_SANTE; dans(R_SANTE, sante); abordsSante();
  const eauG = chateauDeau();
  quartiers();

  /* -- les maillages : par zone, de près (le décor et son ombre, les détails, les sols, les fils) et de loin (la silhouette) */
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
    let fils = null;
    if (h.F.length) {
      const gf = new THREE.BufferGeometry(); gf.setAttribute('position', new THREE.Float32BufferAttribute(h.F, 3));
      fils = lignesFil(gf, '#e9ecef', 0.014); fils.name = h.nom + ' : fils'; fils.matrixAutoUpdate = false; proche.add(fils);
      lod.ajouter(fils, { taille: 0.06, boite: new THREE.Box3().setFromBufferAttribute(gf.attributes.position) });
    }
    const LO = h.LO.concat(solsLoin), loin = LO.length ? maillage(LO, h.nom + ', de loin', false) : new THREE.Group(); loin.visible = false;
    scene.add(proche, loin);
    const bx = gros.geometry.boundingBox.clone();
    lod.ajouter(proche, { niveaux: [proche, loin], tailles: [QUARTIER.taille], boite: bx });
    lod.ajouter(det, { taille: QUARTIER.detail, boite: det.geometry.boundingBox });
    groupes.push({ nom: h.nom, proche, loin, gros, det, sols, fils, boite: bx });
    for (const l of [h.G, h.D, h.S, h.LO, h.F]) l.length = 0;
  }
  // les vitrines : par lieu, la plaque de lumière (l'intérieur peint) et le rideau baissé ; services-vie.js montre l'un
  // ou l'autre selon l'heure
  {
    const tex = texInterieurs(), mat = new THREE.MeshBasicMaterial({ map: tex, color: '#ffffff', polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -1 });
    lieux.matVitrines = mat;
    for (const id in VIT) {
      const lum = new THREE.Mesh(fusion(VIT[id].lum), mat); lum.name = 'vitrines éclairées, ' + id; lum.matrixAutoUpdate = false; lum.visible = false; lum.renderOrder = 2;
      const rid = maillage(VIT[id].rideau, 'rideaux baissés, ' + id, false); rid.visible = false;
      scene.add(lum, rid);
      lieux.vitrines[id] = { lum, rideau: rid, ouvert: null, pres: null, x: VIT[id].x, z: VIT[id].z };
    }
  }
  // le château d'eau : un maillage à lui, toujours dessiné (on le voit de partout : c'est fait pour)
  yield;
  {
    const m = maillage(eauG, 'Le château d\'eau : décor'), gr = new THREE.Group(); gr.name = 'Le château d\'eau'; gr.matrixAutoUpdate = false; gr.add(m); scene.add(gr);
    porteurs.push(porteur(m, m.geometry.boundingBox));
    groupes.push({ nom: 'Le château d\'eau', proche: gr, loin: gr, gros: m, det: m, sols: m, fils: null, boite: m.geometry.boundingBox.clone(), toujours: true });
  }
  // les collisions, posées une fois les herbes semées
  plusTard.push(() => { for (const q of boites) { const bo = lier(q, col.boite(q[0], q[1], q[2], q[3])); bo.haut = q[4]; if (q[5]) bo.h = q[5]; if (q.apres) q.apres(bo); } boites.length = 0; });
  return { lieux, reseau, groupes };

  /* ================================================================ la rue des Vendangeurs
     De la départementale à l'avenue du Stade : le goulet entre les deux maisons du bourg (3,9 m de mur à mur, une vieille
     chaussée, sa rigole pavée au milieu), puis la rue (5,6 m d'enrobé), son trottoir à l'ouest ; à l'est la place du Marché,
     le carrefour de la rue du Pressoir (P1 : sa chaussée, de z = 57 à 63, est à clos.js), des arbres (le vieux chêne du monde
     en fait partie). */
  function rue() {
    H = Z_RUE;
    const G0 = PLAN_S.goulet, U = PLAN_S.rue, z1 = AZ - AV.demi, zP = PLAN_S.P1[1];
    // le goulet : il recouvre le trottoir de la départementale (un bateau), jusqu'au caniveau
    sole(AX - G0.demi, G0.z0, AX + G0.demi, G0.z1, VIEILLE, 0.058, T.asphalte);
    H.S.push(teinter(B(0.5, 0.012, G0.z1 - 17.6, PAVES, AX, 0.064, (G0.z1 + 17.6) / 2), PAVES, T.petitsPaves));
    for (let k = -2; k <= 1; k++) peint(AX - 0.25 + k * 0.95 + 0.2, 13.75, AX + 0.25 + k * 0.95 + 0.2, 13.95, 0.066);
    // l'évasement, puis la rue jusqu'à l'avenue
    {
      const at = new Atelier(), y = 0.05;
      at.quad([AX - G0.demi, y, G0.z1], [AX + G0.demi, y, G0.z1], [AX + U.demi, y, U.z0], [AX - U.demi, y, U.z0], ENR, T.enrobe, [0, 1, 0]);
      H.S.push(...at.geos()); dalle([[AX - G0.demi, G0.z1], [AX + G0.demi, G0.z1], [AX + U.demi, U.z0], [AX - U.demi, U.z0]], y);
      sansHerbe(AX - U.demi, G0.z1, AX + U.demi, U.z0, 0.2); SOLS_S.push([AX - U.demi, G0.z1, AX + U.demi, U.z0, 'asphalte']);
    }
    sole(AX - U.demi, U.z0, AX + U.demi, z1, ENR, 0.04, T.enrobe);
    carte({ t: 'l', pts: [[AX, 13.5], [AX, AZ]], c: '#5d6068', w: 5.6 });
    // les trottoirs : à l'ouest d'un bout à l'autre ; à l'est le long de la place, puis près de l'avenue ; entre les deux, une
    // bordure basse et l'herbe ; les deux arrondis de la rue du Pressoir
    const xt = AX - U.demi, xe = AX + U.demi, r = 3;
    // (28/12/2026 : ouverts devant la rue de la Serpette et la rue des Sarments, V3 et V2 ; leurs arrondis sont à ilot.js)
    { let a = 34; for (const [b0, b1] of [...PLAN_I.bouches, [z1 - 2.5, 0]]) { trottoir(xt - 2, a, xt, b0); bordure(xt, a, xt, b0); a = b1; } }
    trottoir(xe, 34, xe + 1.5, zP - 3 - r); bordure(xe, 34, xe, zP - 3 - r); sole(xe + 1.5, zP - 3 - r - 0.02, xe + r, zP - 3 - r, TROTT, 0.12);
    coin(xe, zP - 3, 1, -1, r); coin(xe, zP + 3, 1, 1, r);
    H.S.push(B(0.12, 0.1, 112 - (zP + 3 + r), BORD, xe + 0.06, 0.02, (112 + zP + 3 + r) / 2));
    trottoir(xe, 112, xe + 1.8, z1 - r); bordure(xe, 112, xe, z1 - r);
    passage('z', 52.6, xt, xe); passage('z', 128.6, xt, xe);
    // les arbres de l'est (le chêne du monde est en (52, 70))
    for (const [z, e, h] of [[84.5, 'tilleul', 8], [99, 'erable', 7.2]]) arbre(e, 52.6, z, h, h * 0.3);
    // les lampadaires du trottoir, le bras vers la rue ; deux bancs sous eux, tournés vers l'est
    for (const z of [37, 59, 81, 108.6]) lampadaire(xt - 1.7, z, 1, 0); // (28/12/2026 : le dernier 5,6 m plus au sud, hors de l'arrondi de la rue des Sarments, V2)
    const bancs = [banc(xt - 1.55, 66.5, Math.PI / 2), banc(xt - 1.55, 92, Math.PI / 2)];
    corbeille(xt - 1.55, 68.4); corbeille(xt - 1.55, 90.1);
    // à la sortie du goulet : la plaque de la rue ; sur le trottoir de la départementale : les directions, pour les deux sens ;
    // avant le carrefour du Pressoir, dans les deux sens : la place du Marché
    panneau(AX + U.demi + 0.9, 33.2, [[256, 96, PL_RUE, 0.9, 0.32, 2.5, Math.PI]], 2.75, 0);
    panneau(42.6, 14.3, [[320, 150, DIR_BOURG, 1.5, 0.7, 2.35, -Math.PI / 2], [320, 150, DIR_BOURG2, 1.5, 0.7, 2.35, Math.PI / 2]], 2.8, 0.045);
    panneau(xt - 1.6, 51.2, [[320, 110, DIR_MARCHE, 1.4, 0.48, 2.45, Math.PI]], 2.8); // (28/12/2026 : 2,7 m plus au sud, hors de la bouche de la rue de la Serpette) panneau(xe + 0.9, 67.6, [[320, 110, DIR_MARCHE2, 1.4, 0.48, 2.45, 0]], 2.8, 0);
    // (28/12/2026 : la lisse de châtaignier du bord de la vigne est retirée, l'îlot des Vendangeurs est bâti jusqu'au trottoir : ilot.js)
    // (on y entre en biais, d'un côté ou de l'autre : dans un angle droit coupé court, la conduite assistée croirait le point
    // visé derrière elle et ferait demi-tour, comme le tracteur l'a fait au banc ; de même 3 m avant et après P1)
    reseau.push([[AX - 3, 10], [AX, 15.4], [AX, 22], [AX, 31], [AX, zP - 3], [AX, zP], [AX, zP + 3], [AX, 100], [AX, 124], [AX, AZ]], [[AX + 3, 10], [AX, 15.4]]);
    repere('rue', NOMS.rue, 'rue', AX, 80);
    lieux.vie.bancsRue = bancs; lieux.vie.trottoir = xt - 0.55;
  }

  /* -- le passage du Marché : à pied, de la départementale à la place, entre deux maisons du bourg (le mur de clôture qui les
     reliait est retiré : monde.js) ; une arche de tuffeau, sa lanterne et sa plaque, une allée pavée entre deux haies */
  function passageMarche() {
    H = Z_PLACE;
    const xa = 74.75, xb = 76.95, z = 18.75, xm = (xa + xb) / 2;
    sole(xa, 17.5, xb, 34.62, PAVE, 0.05, T.paves); rect(xa, 17.5, xb, 34.6, '#cdb998');
    H.S.push(teinter(B(0.36, 0.012, 17, PAVES, xm, 0.056, 26.1), PAVES, T.petitsPaves));
    // l'arche : deux piles, le linteau cintré, son chaperon ; le mur jusqu'à la maison de l'est
    for (const [a, b] of [[74.0, xa], [xb, 77.45]]) { H.G.push(B(b - a, 3.0, 0.62, TUF, (a + b) / 2, 1.5, z), B(b - a + 0.1, 0.14, 0.76, APPUI, (a + b) / 2, 2.42, z)); boite(a, z - 0.31, b, z + 0.31, true); }
    H.G.push(B(3.45, 0.62, 0.62, TUF, 75.725, 3.2, z), B(3.6, 0.14, 0.8, APPUI, 75.725, 3.58, z), B(0.3, 0.42, 0.7, TAILLE, xm, 3.1, z));
    H.G.push(teinter(B(79 - 77.45, 2.1, 0.45, MOELLONS[0], (79 + 77.45) / 2, 1.05, z), MOELLONS[0], T.moellon), B(79 - 77.45, 0.14, 0.6, APPUI, (79 + 77.45) / 2, 2.17, z)); boite(77.45, z - 0.23, 79, z + 0.23, true);
    carte({ t: 'b', x0: 74, z0: z - 0.3, x1: xa, z1: z + 0.3 }, { t: 'b', x0: xb, z0: z - 0.3, x1: 79, z1: z + 0.3 });
    for (const s of [-1, 1]) enseigne(384, 64, E_PASSAGE, 1.9, 0.32, xm, 3.22, z + s * 0.37, s > 0 ? 0 : Math.PI);
    H.G.push(B(0.04, 0.3, 0.04, FER, xm, 2.75, z), teinter(B(0.24, 0.32, 0.24, LAMPE, xm, 2.45, z), LAMPE, T.lampe), C(0, 0.22, 0.14, 4, FER, xm, 2.67, z, 'y', Math.PI / 4)); flaque(xm, z, 2.6);
    // les haies qui bordent l'allée derrière les maisons ; derrière la place, une haie basse
    haie(74.05, 27.9, 74.65, 34.4, 1.3); haie(77.1, 26.9, 77.7, 34.4, 1.3, HAIE2);
    haie(52.2, 33.5, 74.05, 34.1, 1.2, HAIE2); haie(77.7, 33.5, 88, 34.1, 1.2, HAIE2);
    repere('passage', NOMS.passage, 'rue', xm, 22);
  }

  /* ================================================================ l'avenue du Stade
     D'ouest en est (6,2 m d'enrobé, ses deux trottoirs), du boulevard du Midi (S2, midi.js) au carrefour de la rue des Treilles
     (P4 : sa chaussée, x de 109,2 à 114,8, jusqu'à z = 134,9, est à clos.js), où commence la courbe de la rocade. */
  function avenue() {
    H = Z_STADE;
    const zN = AZ - AV.demi, zS = AZ + AV.demi, xt = AX - PLAN_S.rue.demi, xe = AX + PLAN_S.rue.demi, tn = zN - 1.8, ts = zS + 1.8, r = 3, xT = PLAN_S.P4[0];
    sole(AV.x0, zN, AV.x1, zS, ENR, 0.04, T.enrobe);
    carte({ t: 'l', pts: [[AV.x0, AZ], [AV.x1, AZ], ...COURBE_S.filter((_, i) => i % 3 === 0), [180, 104], [180, 13.5]], c: '#5d6068', w: 6.2 });
    // l'axe en pointillés (interrompu aux carrefours), les cédez-le-passage de la rue des Vendangeurs, les passages piétons
    for (let x = AV.x0 + 2; x < AV.x1 - 3; x += 6) if (Math.abs(x + 1.5 - AX) > 6 && Math.abs(x + 1.5 - xT) > 6) peint(x, AZ - 0.06, x + 3, AZ + 0.06);
    cedezSol('x', zN - 0.6, xt, AX);
    for (const x of [55.5, 39, 104.4]) passage('x', x, zN, zS);
    // les trottoirs : au nord, ouvert devant les deux rues (des arrondis) ; au sud, d'un bout à l'autre, un bateau devant le
    // parking du stade ; un abaissé de bordure n'est qu'un trottoir plus bas
    for (const [a, b] of [[AV.x0, xt - 2.5], [xe + r, xT - 2.8 - r]]) { trottoir(a, tn, b, zN); bordure(a, zN, b, zN); }
    coin(xt, zN, -1, -1, 2.5); coin(xe, zN, 1, -1, r); coin(xT - 2.8, zN, -1, -1, r); coin(xT + 2.8, zN, 1, -1, 3.2);
    const pk = [94.6, 99.4];
    for (const [a, b] of [[AV.x0, 40.8], [46.6, pk[0]], [pk[1], AV.x1]]) { trottoir(a, zS, b, ts); bordure(a, zS, b, zS); }
    sole(pk[0], zS, pk[1], ts, ENR, 0.045, T.enrobe);
    // (27/12/2026 : de x = 40,8 à 46,6, le trottoir s'ouvre sur la rampe des Mariniers, qui monte à la levée : loire.js)
    // le parking du stade : du gravier, quatre places en bataille sous une haie, leurs butées
    const g0 = ts, g1 = 154.6, gx1 = 107.4;
    sole(98.2, g0, gx1, g1, '#c9b993', 0.05, T.gravier); sole(pk[0], g0, 98.2, g0 + 1.6, '#c9b993', 0.05, T.gravier); rect(98.2, g0, gx1, g1, '#cfc1a0');
    for (let k = 0; k < 4; k++) H.G.push(bois(B(0.16, 0.16, 1.7, BOIS_CLAIR, gx1 - 0.5, 0.13, g0 + 1.6 + k * 2.6), BOIS_CLAIR));
    haie(gx1 + 0.1, g0 + 0.4, gx1 + 0.8, g1, 1.2, HAIE2);
    lieux.vie.parking = [[gx1 - 2.8, g0 + 1.6], [gx1 - 2.8, g0 + 1.6 + 2 * 2.6]];
    reseau.push([PLAN_S.S2, [21, AZ], [AX, AZ], [70, AZ], [98.5, AZ], [xT - 3, AZ], PLAN_S.P4, [xT + 3, AZ], [AV.x1, AZ], ...COURBE_S.slice(1, -1).filter((_, i) => i % 3 === 2), [180, 104], [180, 63], PLAN_S.P3, [180, 57], [180, 41], [180, 33], [180, 15.4], PLAN_S.P5], [[180, 15.4], [177, 10]], [[180, 15.4], [183, 10]]);
    repere('avenue', NOMS.avenue, 'rue', 70, AZ);
    // les lampadaires (au sud, le bras vers la chaussée), celui du carrefour, celui de P4
    for (const x of [9, 27, 52.2, 60, 77, 93]) lampadaire(x, ts - 0.3, 0, -1);
    lampadaire(xe + 1.5, 125.5, -1, 0); lampadaire(xT, ts - 0.3, 0, -1);
    // au carrefour : le cédez-le-passage (au bout de la rue, à droite de qui descend), le nom de l'avenue, les directions
    panneau(xt - 1.5, tn - 1.6, [[96, 96, CEDEZ, 0.7, 0.7, 2.2, Math.PI, true]], 2.6);
    panneau(xe + 3.6, tn + 0.25, [[256, 96, PL_AVENUE, 0.9, 0.32, 2.5, 0], [256, 96, PL_AVENUE, 0.9, 0.32, 2.5, Math.PI]]);
    panneau(AX + 2.4, ts - 0.3, [[320, 70, DIR_OUEST, 1.3, 0.3, 2.75, Math.PI], [320, 110, DIR_EST, 1.3, 0.45, 2.3, Math.PI]], 3.05);
    panneau(pk[0] - 0.8, ts - 0.25, [[96, 96, PARKING, 0.5, 0.5, 2.3, Math.PI]], 2.6);
  }

  /* ================================================================ la rocade est
     De l'avenue à la départementale : la courbe (COURBE_S, un ruban), puis tout droit au nord (x = 180). Un trottoir du côté
     de la ville d'un bout à l'autre ; de l'autre côté, un trottoir le long du centre de secours et de la station ; des
     lampadaires, des arbres sur le talus ; P3 : la rue du Pressoir (sa chaussée jusqu'à x = 176,9, clos.js) ; P5 : la bouche
     arrondie sur la départementale, le cédez-le-passage, un passage piéton. */
  function rocade() {
    H = Z_ROCADE;
    const Q = PLAN_S.rocade, X = Q.x, d = Q.demi, xo = X - d, xe = X + d, zP = PLAN_S.P3[1], r = 3, zD = 13.5, rD = 5;
    // la courbe : la chaussée, le trottoir à gauche (vers la ville), sa bordure ; à droite une bordure basse
    const N2 = COURBE_S.length, nor = COURBE_S.map((_, i) => { if (!i) return [0, -1]; if (i === N2 - 1) return [-1, 0]; const a = COURBE_S[i - 1], b = COURBE_S[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; });
    const de = (i, w) => [COURBE_S[i][0] + nor[i][0] * w, COURBE_S[i][1] + nor[i][1] * w]; // (w > 0 : à gauche, vers la ville)
    const ruban = (i0, i1, w0, w1, y, c, ty) => { const at = new Atelier(); for (let i = i0; i < i1; i++) { const P = [de(i, w0), de(i, w1), de(i + 1, w1), de(i + 1, w0)]; at.quad(...P.map(([x, z]) => [x, y, z]), c, ty, [0, 1, 0]); if (w1 - w0 > 1) { dalle(P, y); sansHerbe(Math.min(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[0])), Math.max(...P.map(p => p[1])), 0.1); } } H.S.push(...at.geos()); };
    ruban(0, N2 - 1, -d, d, 0.04, ENR, T.enrobe); ruban(0, N2 - 1, d, d + 1.8, 0.12, TROTT, undefined);
    for (let i = 0; i < N2 - 1; i++) {
      for (const [w, h, y] of [[d, 0.15, 0.055], [-d - 0.06, 0.1, 0.02]]) { const a = de(i, w), b = de(i + 1, w); H.S.push(B(Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.05, h, 0.14, BORD, (a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, -Math.atan2(b[1] - a[1], b[0] - a[0]))); }
      if (i % 4 < 2) ruban(i, i + 1, -0.06, 0.06, 0.047, LIGNE, T.peinture);
    }
    for (const p of COURBE_S) AXE_S.push(p); // (relief.js : la nature du sol de la courbe)
    // tout droit, jusque sur la ligne de rive de la départementale
    sole(xo, Q.z0, xe, Q.z1, ENR, 0.04, T.enrobe);
    for (let z = 20; z < Q.z1 - 3; z += 6) if (Math.abs(z + 1.5 - zP) > 6) peint(X - 0.06, z, X + 0.06, z + 3);
    // à l'ouest : le trottoir, ouvert à la rue du Pressoir ; à l'est : ouvert devant la sortie de la station, l'aire des
    // pompiers et le parking des volontaires
    for (const [a, b] of [[zD + rD, zP - 3 - r], [zP + 3 + r, Q.z1]]) { trottoir(xo - 1.8, a, xo, b); bordure(xo, a, xo, b); }
    coin(xo, zP - 3, -1, -1, r); coin(xo, zP + 3, -1, 1, r); coin(xo, zD, -1, 1, rD); coin(xe, zD, 1, 1, rD);
    for (const [a, b] of [[zD + rD, 32.6], [41.4, 68], [84, 86], [90.6, 93]]) { trottoir(xe, a, xe + 1.6, b); bordure(xe, a, xe, b); }
    H.S.push(B(0.12, 0.1, Q.z1 - 93, BORD, xe + 0.06, 0.02, (Q.z1 + 93) / 2));
    // P5 : le cédez-le-passage de qui sort vers la départementale (à droite : à l'est, en montant vers le nord), le passage
    cedezSol('x', zD + 0.35, X, xe); passage('z', 19.8, xo, xe); passage('z', 53, xo, xe); passage('z', 94.5, xo, xe);
    // le trottoir de la départementale, du bout de celui du bourg au coin de la rocade, puis devant la station
    for (const [a, b] of [[155, xo - rD], [195.6, 204.6]]) { trottoir(a, zD + 0.1, b, 15.3); bordure(a, zD + 0.1, b, zD + 0.1); }
    // les lampadaires (du côté de la ville), les arbres de l'autre côté de la courbe, deux bancs
    for (const i of [8, 21, 34]) { const [x, z] = de(i, d + 1.5), [nx, nz] = nor[i], t = Math.abs(nx) > Math.abs(nz); lampadaire(x, z, t ? -Math.sign(nx) : 0, t ? 0 : -Math.sign(nz)); }
    for (const z of [97, 74, 48, 27]) lampadaire(xo - 1.5, z, 1, 0);
    [[5, 'tilleul'], [13, 'erable'], [25, 'tilleul'], [31, 'erable'], [38, 'tilleul']].forEach(([i, e]) => { const [x, z] = de(i, -d - 3.4); arbre(e, x, z, 7.2, 2.2); });
    lieux.vie.bancsRocade = [banc(xo - 2.3, 71, Math.PI / 2, 0)]; corbeille(xo - 2.2, 72.6, 0);
    // les panneaux : à P5, le cédez-le-passage, les directions pour les deux sens de la départementale, la plaque
    panneau(xe + 1.2, 18.9, [[96, 96, CEDEZ, 0.7, 0.7, 2.2, 0, true]], 2.6);
    panneau(171.2, 16.0, [[320, 110, DIR_P5, 1.5, 0.52, 2.4, -Math.PI / 2], [320, 110, DIR_P5B, 1.5, 0.52, 2.4, Math.PI / 2]], 2.8, 0);
    panneau(xo - 1.3, 21.8, [[256, 96, PL_ROCADE, 0.9, 0.32, 2.5, Math.PI / 2], [256, 96, PL_ROCADE, 0.9, 0.32, 2.5, -Math.PI / 2]]);
    repere('rocade', NOMS.rocade, 'rue', X, 100);
    lieux.vie.rocade = { xo: xo - 0.85, xe: xe + 0.85 };
  }

  /* -- la station Ligéra et le garage Bellanger, au coin de la départementale et de la rocade. Dans son repère (R_STATION : +x
     vers le sud, +z vers la rocade, à l'ouest) : au bord de la départementale l'auvent et ses pompes, puis la boutique, la
     travée fermée, la travée ouverte de l'atelier ; on entre par la départementale, on sort sur la rocade. */
  function station() {
    const x0 = 5.4, xE = 41.4, z0 = 112.9, zS = 133.1;
    sole(x0, z0, xE, zS, '#5a5c63', 0.04, T.enrobe); sole(22.6, zS, 31.4, zS + 1.6, '#5a5c63', 0.045, T.enrobe); sole(3.5, 122.6, x0, 129.7, '#5a5c63', 0.045, T.enrobe);
    rect(x0, z0, xE, zS, '#6a6c74');
    H.S.push(B(0.16, 0.14, zS - z0, BORD, xE + 0.08, 0.04, (z0 + zS) / 2), B(xE - x0, 0.14, 0.16, BORD, (x0 + xE) / 2, 0.04, z0 - 0.0));
    // le bâtiment (18 x 8,4 m, un toit plat) : la boutique, la travée fermée, puis au bout la travée ouverte de l'atelier (ses
    // murs posés à part : on y entre)
    const bx0 = 22.5, bx1 = 40.5, bz0 = 113, bz1 = 121.4, hb = 4.3, MUR = '#e9e6de', xa = 34.9; // (xa : la cloison entre le reste et la travée ouverte)
    const M = poser({ w: xa - bx0, d: bz1 - bz0, h: hb, mur: MUR, murT: T.enduit, toit: 'plat', rive: '#23272e', socle: '#8f8a80', cadre: ANTH,
      ouv: [{ f: 'S', u: (xa - bx0) / 2 - 2.3, t: 'g', l: 3.7, h: 3.5, c: '#dfe1e0', hublots: 4 }, { f: 'S', u: -1.2, t: 'v', l: 3.2, h: 2.1, uv: [0.02, 0.7] }, { f: 'S', u: -4.35, t: 'p', l: 1.7, uv: [0.7, 0.98] }, { f: 'O', u: 0, t: 'v', l: 3.4, h: 1.5, y0: 1.0, uv: [0.2, 0.98] }] },
    (bx0 + xa) / 2, (bz0 + bz1) / 2, 0, 'station', 'station');
    // la travée ouverte : le mur du bout, le fond, le plafond (le toit plat continue), le sol de béton peint
    const mur = (a, b, c, d2, haut = hb) => { H.G.push(teinter(B(c - a, haut + 0.3, d2 - b, MUR, (a + c) / 2, (haut - 0.3) / 2, (b + d2) / 2), MUR, T.enduit)); H.LO.push(B(c - a, haut + 0.3, d2 - b, MUR, (a + c) / 2, (haut - 0.3) / 2, (b + d2) / 2)); boite(a, b, c, d2, true); };
    mur(bx1 - 0.3, bz0, bx1, bz1); mur(xa, bz0, bx1, bz0 + 0.3);
    for (const l of [H.G, H.LO]) l.push(B(bx1 - xa + 0.12, 0.7, bz1 - bz0 + 0.24, '#23272e', (bx1 + xa) / 2 + 0.06, hb - 0.15 + 0.2, (bz0 + bz1) / 2));
    H.G.push(B(bx1 - xa, 0.5, 0.3, MUR, (bx1 + xa) / 2, hb - 0.55, bz1 - 0.15)); // (le linteau)
    H.S.push(teinter(B(bx1 - xa - 0.3, 0.05, bz1 - bz0 - 0.3, '#8f9aa3', (bx1 + xa) / 2 - 0.15, 0.045, (bz0 + bz1) / 2 + 0.15), '#8f9aa3', T.lisse)); aplat([[xa, bz0], [bx1, bz0], [bx1, bz1], [xa, bz1]], 0.07);
    carte({ t: 'b', x0: xa, z0: bz0, x1: bx1, z1: bz1 });
    // dedans : le pont à deux colonnes (ses bras au sol), l'établi et son étau, la servante rouge, des pneus, un bidon ; au
    // mur, le panneau d'outils
    const cxA = (bx1 - 0.3 + xa) / 2, czA = 117.4;
    for (const s of [-1, 1]) { H.G.push(B(0.32, 3.3, 0.5, '#2f6f8f', cxA + s * 1.55, 1.65, czA), B(0.7, 0.04, 0.9, '#2f6f8f', cxA + s * 1.55, 0.09, czA)); for (const t of [-1, 1]) H.D.push(B(1.0, 0.09, 0.12, '#f0b429', cxA + s * 1.0, 0.17, czA + t * 0.75, s * t * 0.5)); boite(cxA + s * 1.55 - 0.2, czA - 0.3, cxA + s * 1.55 + 0.2, czA + 0.3); }
    H.G.push(bois(B(2.6, 0.08, 0.7, BOIS_CLAIR, cxA + 0.6, 0.92, bz0 + 0.7), BOIS_CLAIR), B(2.5, 0.85, 0.6, '#51565c', cxA + 0.6, 0.45, bz0 + 0.7), B(0.75, 0.95, 0.5, '#c8202a', cxA - 1.7, 0.5, bz0 + 0.65));
    H.D.push(B(0.2, 0.16, 0.14, '#2b2d31', cxA + 1.5, 1.04, bz0 + 0.75), B(2.2, 1.0, 0.04, '#6b4a30', cxA + 0.6, 1.9, bz0 + 0.33));
    for (let k = 0; k < 7; k++) H.D.push(B(0.05, 0.3 + 0.25 * rr(), 0.03, k % 2 ? '#c9ccd1' : '#c8202a', cxA + 1.5 - k * 0.3, 1.9, bz0 + 0.37));
    boite(cxA - 2.1, bz0 + 0.3, cxA + 1.95, bz0 + 1.05);
    for (let k = 0; k < 4; k++) H.G.push(C(0.33, 0.33, 0.22, 12, '#1d1d1f', bx1 - 0.75, 0.11 + k * 0.22, bz1 - 0.9)); boite(bx1 - 1.15, bz1 - 1.3, bx1 - 0.35, bz1 - 0.5);
    H.G.push(C(0.3, 0.3, 0.85, 10, '#2f5d8a', xa + 0.6, 0.43, bz1 - 0.9)); H.D.push(C(0.31, 0.31, 0.03, 10, ALU, xa + 0.6, 0.6, bz1 - 0.9)); boite(xa + 0.25, bz1 - 1.25, xa + 0.95, bz1 - 0.55);
    // deux néons au plafond de la travée (la nuit : sa flaque)
    for (const dz of [-1.6, 1.6]) H.G.push(teinter(B(2.4, 0.06, 0.16, LAMPE, cxA, hb - 0.28, czA + dz), LAMPE, T.lampe));
    flaque(cxA, czA, 4.2);
    // les enseignes : le garage au-dessus des travées, la boutique
    enseigne(512, 80, E_GARAGE, 5.6, 0.875, 35.4, hb - 0.05, bz1 + 0.16, 0, '#23272e');
    enseigne(512, 40, E_GARAGE2, 4.2, 0.33, 32.6, 3.72, bz1 + 0.05, 0);
    enseigne(256, 56, E_BOUTIQUE, 2.6, 0.56, 26.2, 3.2, bz1 + 0.06, 0, BLEU_ST);
    // devant la boutique : le casier des bouteilles de gaz, le bac à glace ; une corbeille
    { const gx = 29.6, gz = bz1 + 0.5; H.G.push(B(1.1, 1.7, 0.7, '#8d9196', gx, 0.9, gz)); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) H.D.push(C(0.17, 0.17, 0.6, 8, j ? '#2f5d8a' : '#c8202a', gx - 0.26 + i * 0.52, 0.42 + j * 0.8, gz + 0.24)); H.D.push(B(1.12, 0.04, 0.72, '#51565c', gx, 0.87, gz)); boite(gx - 0.55, gz - 0.35, gx + 0.55, gz + 0.35); }
    H.G.push(B(0.9, 0.9, 0.7, '#e9ecef', 23.0, 0.5, bz1 + 0.45), B(0.92, 0.08, 0.72, '#2f93ad', 23.0, 0.98, bz1 + 0.45)); boite(22.55, bz1 + 0.1, 23.45, bz1 + 0.8);
    corbeille(21.8, bz1 + 0.6, 0.04);
    repere('garage', NOMS.garage, 'service', 33.5, bz1 + 5);
    // l'auvent des pompes : une dalle blanche à bandeau bleu canard sur quatre poteaux, ses plafonniers ; deux îlots,
    // deux pompes chacun (ni prix ni chiffre : l'écran est éteint), le seau et la raclette
    const ax0 = 8.1, ax1 = 20.9, az0 = 117.4, az1 = 129.6, ha = 4.9, acx = (ax0 + ax1) / 2, acz = (az0 + az1) / 2;
    for (const l of [H.G, H.LO]) l.push(B(ax1 - ax0, 0.55, az1 - az0, '#f4f2ec', acx, ha + 0.27, acz));
    H.G.push(B(ax1 - ax0 + 0.06, 0.12, az1 - az0 + 0.06, JAUNE_ST, acx, ha + 0.12, acz), B(ax1 - ax0 + 0.08, 0.34, az1 - az0 + 0.08, BLEU_ST, acx, ha + 0.38, acz));
    enseigne(384, 80, E_STATION, 3.4, 0.7, acx, ha + 0.3, az1 + 0.06, 0, null, true); enseigne(384, 80, E_STATION, 3.4, 0.7, ax1 + 0.06, ha + 0.3, acz, Math.PI / 2, null, true); enseigne(384, 80, E_STATION, 3.4, 0.7, ax0 - 0.06, ha + 0.3, acz, -Math.PI / 2, null, true); enseigne(384, 80, E_STATION, 3.4, 0.7, acx, ha + 0.3, az0 - 0.06, Math.PI, null, true);
    const ILOTS = [120.8, 126.8];
    for (const zi of ILOTS) {
      H.G.push(B(6.4, 0.16, 1.15, BETON, acx, 0.1, zi)); boite(acx - 3.2, zi - 0.57, acx + 3.2, zi + 0.57, false, 0.2);
      for (const s of [-1, 1]) { H.G.push(C(0.14, 0.14, ha, 8, '#e9ecef', acx + s * 2.95, ha / 2, zi), B(0.5, 0.5, 0.5, BLEU_ST, acx + s * 2.95, 0.42, zi)); boite(acx + s * 2.95 - 0.25, zi - 0.25, acx + s * 2.95 + 0.25, zi + 0.25, true); }
      for (const dx of [-1.25, 1.25]) {
        const px = acx + dx;
        H.G.push(B(0.95, 1.55, 0.5, '#f4f2ec', px, 0.95, zi), B(0.99, 0.3, 0.54, BLEU_ST, px, 1.85, zi), B(0.99, 0.16, 0.54, JAUNE_ST, px, 0.28, zi));
        for (const t of [-1, 1]) { H.D.push(teinter(B(0.6, 0.34, 0.02, '#15181c', px, 1.42, zi + t * 0.26), '#15181c', T.vitre), B(0.09, 0.3, 0.1, '#1d1d1f', px - 0.3, 0.95, zi + t * 0.29), B(0.09, 0.3, 0.1, '#3f7a45', px + 0.3, 0.95, zi + t * 0.29), B(0.03, 0.55, 0.03, '#1d1d1f', px - 0.3, 0.6, zi + t * 0.31), B(0.03, 0.55, 0.03, '#1d1d1f', px + 0.3, 0.6, zi + t * 0.31)); }
        boite(px - 0.5, zi - 0.27, px + 0.5, zi + 0.27);
      }
      // (le seau de lave-glace et sa raclette, la borne de papier, au milieu de l'îlot)
      H.D.push(C(0.15, 0.12, 0.3, 8, '#2f5d8a', acx, 0.33, zi), B(0.03, 0.6, 0.03, '#1d1d1f', acx + 0.05, 0.6, zi, 0.3), B(0.28, 0.4, 0.2, '#e9ecef', acx, 1.1, zi + 0.0)); H.D.push(B(0.05, 0.9, 0.05, '#8d9196', acx, 0.63, zi + 0.12));
    }
    for (const dx of [-3.2, 0, 3.2]) for (const dz of [-3.6, 0, 3.6]) H.G.push(teinter(B(0.9, 0.05, 0.9, LAMPE, acx + dx, ha - 0.03, acz + dz), LAMPE, T.lampe));
    for (const a of [-3, 3]) for (const b of [-3, 3]) flaque(acx + a, acz + b, 6.5);
    for (const zi of ILOTS) tache(acx, zi, 6.6, 1.3, 0.3, 0.06);
    // le sens de passage peint au sol (une flèche entre les îlots : de la départementale vers la boutique)
    for (const x of [10.5, 17.5]) { peint(x - 0.6, 123.7, x + 1.2, 123.9); H.S.push(teinter(C(0, 0.45, 0.012, 3, LIGNE, x + 1.3, 0.047, 123.8, 'y', Math.PI / 2), LIGNE, T.peinture)); }
    // le totem au coin des deux routes (fixe) ; le gonflage ; la boîte aux lettres du garage ; les bacs au bout
    { const tx = 9.4, tz = zS - 0.9; H.G.push(B(1.5, 5.6, 0.36, BLEU_ST, tx, 2.9, tz), B(1.7, 0.3, 0.5, '#8f8a80', tx, 0.15, tz)); H.LO.push(B(1.5, 5.6, 0.36, BLEU_ST, tx, 2.9, tz)); for (const s of [1, -1]) affiche(160, 560, E_TOTEM, 1.4, 4.9, tx, 3.05, tz + s * 0.185, s > 0 ? 0 : Math.PI, true); boite(tx - 0.85, tz - 0.25, tx + 0.85, tz + 0.25, true); jupe(tx - 0.8, tz - 0.22, tx + 0.8, tz + 0.22, 0.6, 0.35, 0.06); flaque(tx, tz + 1.2, 3); }
    { const gx = 40.6, gz = 130.6; H.G.push(B(0.5, 1.5, 0.5, '#f0b429', gx, 0.8, gz), B(0.54, 0.25, 0.54, '#23272e', gx, 1.65, gz)); H.D.push(C(0.02, 0.02, 1.0, 5, '#1d1d1f', gx - 0.3, 0.9, gz), teinter(B(0.3, 0.2, 0.02, '#15181c', gx, 1.2, gz + 0.26), '#15181c', T.vitre)); boite(gx - 0.3, gz - 0.3, gx + 0.3, gz + 0.3); }
    boiteAuxLettres(33.2, zS - 0.5, 0, '#23272e', 0.04);
    poubelle(41.2, 114.2, Math.PI / 2, false, 0, true); poubelle(41.2, 115.1, Math.PI / 2, true, 0, true);
    // les places devant l'atelier (deux voitures en attente), une haie au bout
    for (const x of [34.0, 36.8, 39.6]) peint(x - 0.05, 124.6, x + 0.05, 129.6);
    haie(xE + 0.9, z0, xE + 1.7, zS - 1, 1.3, HAIE2);
    // les voitures : celle de l'atelier (le capot vers la rocade), deux en attente, une cliente à la pompe de l'ouest
    auto([cxA, czA, 0, '#6c8f4e', 0.07], [38.2, 127.1, Math.PI, '#d8cfa6', 0.04], [35.4, 127.2, Math.PI, '#8a3a32', 0.04], [acx + 0.9, ILOTS[1] + 2.25, Math.PI / 2, '#5c6f8a', 0.04]);
    lieux.vie.pompe = R.p(acx + 1.5, ILOTS[1] + 1.0); lieux.vie.capot = R.p(cxA, czA + 3.05); lieux.vie.boutique = R.p(...M.F(-4.35, 0.9));
    // le passage par la station, à sens unique : on entre par la départementale (en biais, d'un côté ou de l'autre), on passe
    // entre les îlots, on sort sur la rocade, d'un côté ou de l'autre (cout : jamais un raccourci)
    { const A1 = [191.8, 15.6], S1 = [186.6, 37]; reseau.push({ sens: true, cout: 3, points: [[189, 10], A1, [193.5, 20.5], [194, 25], [194, 31], [191.4, 35.2], S1, [180, 41]] }, { sens: true, cout: 3, points: [[198, 10], A1] }, { sens: true, cout: 3, points: [S1, [180, 33]] }); }
    repere('station', NOMS.station, 'service', 12, 123.8);
  }

  /* -- la place du Marché (R_PLACE : glissée de 78 m au nord de sa première place) : ses pavés clairs, la pharmacie, la
     boucherie, l'agence postale ; devant, le stationnement en bataille, ouvert sur la rue du Pressoir */
  function place() {
    const xO = AX + PLAN_S.rue.demi + 1.5, zS = 133.1, xE = 88, zF = 121.2, zR = 135; // (zF : le nu des façades ; zR : le bord de la rue du Pressoir)
    // le stationnement : huit places de 2,6 m, de la rue (un bateau) à la place ; leurs lignes, leurs butées
    const px0 = 59.5, px1 = 80.3, pz0 = 127.4, xc = AX + PLAN_S.rue.demi + 3;
    sole(xO, 112.6, xE, pz0, PAVE, 0.12, T.paves); sole(xO, pz0, px0, 132, PAVE, 0.12, T.paves); sole(xc, 132, px0, zS, PAVE, 0.12, T.paves); sole(px1, pz0, xE, zS, PAVE, 0.12, T.paves); rect(xO, 112.6, xE, zS, '#cdb998');
    for (const [a, b] of [[xc, px0], [px1, xE]]) { trottoir(a, zS, b, zR); bordure(a, zR, b, zR); }
    sole(px0, pz0, px1, zR, ENR, 0.05, T.enrobe); rect(px0, pz0, px1, zR, '#5d6068');
    for (let k = 0; k <= 8; k++) peint(px0 + k * 2.6 - 0.05, pz0 + 0.3, px0 + k * 2.6 + 0.05, zS + 1.4, 0.056);
    for (let k = 0; k < 8; k++) H.S.push(B(1.8, 0.12, 0.16, BETON, px0 + 1.3 + k * 2.6, 0.11, pz0 + 0.55));
    H.S.push(B(px1 - px0, 0.2, 0.18, BORD, (px0 + px1) / 2, 0.04, pz0 - 0.09));
    for (const x of [px0 - 0.35, px1 + 0.35]) H.S.push(B(0.18, 0.2, zR - pz0, BORD, x + (x < 70 ? 0.26 : -0.26), 0.04, (pz0 + zR) / 2));
    for (let k = 0; k < 7; k++) potelet(px0 + 2.6 + k * 2.6, pz0 - 0.5);
    auto([px0 + 1.3, pz0 + 2.9, Math.PI, '#e9e6de', 0.05], [px0 + 1.3 + 2 * 2.6, pz0 + 3.0, Math.PI, '#8a3a32', 0.05], [px0 + 1.3 + 5 * 2.6, pz0 + 2.8, 0, '#3b3f46', 0.05], [px0 + 1.3 + 7 * 2.6, pz0 + 3.0, Math.PI, '#d8cfa6', 0.05]);
    panneau(px1 + 0.9, zS - 0.5, [[96, 96, PARKING, 0.5, 0.5, 2.3, 0]], 2.6);
    panneau(xO + 2.6, zS - 0.7, [[256, 96, PL_PLACE, 0.9, 0.32, 2.5, 0]]);
    // la pharmacie des Vignes : enduit clair, ardoise, une grande vitrine et sa porte, le bandeau vert, la croix en potence
    const ph = poser({ w: 9.4, d: 8.2, h: 3.95, mur: NEUFS[2], toit: 'pans', ht: 2.6, ard: ARD[0], socle: '#cfc3a8', cadre: '#177a3b', corniche: true,
      ouv: [{ f: 'S', u: -1.9, t: 'v', l: 3.6, h: 2.05, uv: [0.02, 0.62] }, { f: 'S', u: 2.4, t: 'p', l: 1.7, uv: [0.62, 0.98] }, { f: 'E', u: 0.5, t: 'f', l: 1.2, y: 1.8 }, { f: 'O', u: 0, t: 'v', l: 3.2, h: 1.6, y0: 0.95, uv: [0.05, 0.6] }, { f: 'N', u: 2, t: 'P', c: '#e3e1da' }] }, 58.6, zF - 4.1, 0, 'pharmacie', 'pharmacie');
    enseigne(512, 80, E_PHARMA, 5.4, 0.84, 58.2, 3.02, zF + 0.07, 0, '#177a3b', true);
    // (la croix : un boîtier noir en potence au coin de la rue ; ses branches allumées : services-vie.js)
    { const cx = ph.x0 + 0.5, cy = 3.55, cz = zF + 0.95; H.G.push(B(0.06, 0.06, 1.0, FER, cx, cy + 0.6, zF + 0.5), B(0.06, 0.5, 0.06, FER, cx, cy + 0.4, cz)); for (const [w, h] of [[1.06, 0.38], [0.38, 1.06]]) H.G.push(B(0.14, h, w, '#15181c', cx, cy - 0.35, cz)); const [X, Z] = R.p(cx, cz); lieux.vie.croix = { x: X, y: cy - 0.35, z: Z }; }
    repere('pharmacie', NOMS.pharmacie, 'sante', ...ph.F(2.4, 3).slice(0, 2));
    // la boucherie : une maison de bourg à étage, sa devanture lie-de-vin, l'étal en vitrine, la banne rayée, l'ardoise
    const bo = poser({ w: 10.4, d: 8.2, h: 5.9, mur: ENDUITS[1], toit: 'pans', ht: 3.1, ard: ARD[2], socle: SOCLE, cadre: '#7a1f26', corniche: true,
      ouv: [{ f: 'S', u: -2.2, t: 'v', l: 4.4, h: 1.9, y0: 0.7, uv: [0.02, 0.8] }, { f: 'S', u: 1.7, t: 'p', l: 1.4, uv: [0.75, 0.98] }, { f: 'S', u: 4.0, t: 'P', c: BOIS2 }, ...[-3.4, 0, 3.4].map((u, k) => ({ f: 'S', u, t: 'f', y: 4.55, l: 1.05, h: 1.4, pierre: true, volets: '#7f8f86', allume: k === 1 })), { f: 'E', u: -1, t: 'f', y: 4.55, l: 1.0, h: 1.35, pierre: true }, { f: 'E', u: 1.5, t: 'f', y: 1.8, l: 0.9, h: 1.1, pierre: true }, { f: 'N', u: 1, t: 'f', y: 4.5, l: 1.0, h: 1.3, pierre: true }, { f: 'N', u: -3, t: 'P', c: BOIS2 }] }, 69.3, zF - 4.1, 0, 'boucherie', 'boucherie');
    enseigne(512, 60, E_BOUCHERIE, 5.8, 0.68, bo.x - 0.9, 3.42, zF + 0.09, 0, '#7a1f26');
    for (let k = 0; k < 13; k++) { const x = bo.x - 4.6 + k * 0.4; H.G.push(...plaque4([[x, 2.98, zF + 0.06], [x + 0.4, 2.98, zF + 0.06], [x + 0.4, 2.55, zF + 1.25], [x, 2.55, zF + 1.25]], 0.05, k % 2 ? '#f4f2ec' : '#8a2a31', T.lisse, '#d8cdb8')); H.D.push(B(0.4, 0.2, 0.03, k % 2 ? '#f4f2ec' : '#8a2a31', x + 0.2, 2.44, zF + 1.25)); }
    for (const sx of [1, -1]) for (let i = 0, y = 0.85; y < 5.5; i++, y += 0.5) { const lx = i % 2 ? 0.32 : 0.56; H.D.push(B(lx, 0.46, 0.016, TAILLE, bo.x + sx * (5.2 - lx / 2), y, zF + 0.008)); }
    { const ax = bo.x + 2.9, az = zF + 1.0; H.G.push(bois(B(0.62, 0.95, 0.05, '#3a2a1e', ax, 0.62, az, 0), '#3a2a1e'), bois(B(0.05, 0.9, 0.3, '#3a2a1e', ax, 0.55, az - 0.18), '#3a2a1e')); affiche(256, 340, A_BOUCHERIE, 0.54, 0.72, ax, 0.68, az + 0.03, 0); boite(ax - 0.32, az - 0.35, ax + 0.32, az + 0.06, false, 0.95); }
    { const [X, Z] = R.p(bo.x + 1.7, zF + 0.75); lieux.vie.boucherie = [X, Z]; }
    repere('boucherie', NOMS.boucherie, 'commerce', bo.x + 1.7, zF + 3);
    // l'agence postale : une maison de tuffeau à étage (l'ancienne poste), sa devanture jaune, le distributeur de
    // billets dans le mur, la boîte aux lettres jaune scellée
    const po = poser({ w: 8.6, d: 8.2, h: 6.0, mur: TUF, murT: T.pierre, toit: 'pans', ht: 3.3, ard: ARD[1], socle: SOCLE, cadre: BLEU_P, corniche: true,
      ouv: [{ f: 'S', u: -2.2, t: 'v', l: 2.4, h: 1.7, y0: 0.85, uv: [0.02, 0.66] }, { f: 'S', u: 0.55, t: 'p', l: 1.1, uv: [0.66, 0.98] }, ...[-2.6, 0, 2.6].map(u => ({ f: 'S', u, t: 'f', y: 4.5, l: 1.0, h: 1.35, pierre: true, volets: '#5d6f86', allume: u === 2.6 })), { f: 'E', u: 0, t: 'f', y: 4.5, l: 1.0, h: 1.35, pierre: true }, { f: 'O', u: 1, t: 'f', y: 1.8, l: 1.0, h: 1.35, pierre: true }, { f: 'N', u: -2, t: 'P', c: BOIS2 }] }, 82.2, zF - 4.1, 0, 'poste', 'poste');
    enseigne(512, 72, E_POSTE, 4.6, 0.65, po.x - 1.0, 3.0, zF + 0.07, 0, BLEU_P);
    for (const sx of [1, -1]) for (let i = 0, y = 0.85; y < 5.6; i++, y += 0.5) { const lx = i % 2 ? 0.32 : 0.56; H.D.push(B(lx, 0.46, 0.016, TAILLE, po.x + sx * (4.3 - lx / 2), y, zF + 0.008)); }
    { const dx = po.x + 2.95, dz = zF; H.G.push(B(1.1, 2.0, 0.1, '#20324a', dx, 1.25, dz + 0.05), B(1.3, 0.08, 0.5, '#51565c', dx, 2.34, dz + 0.25), B(0.8, 0.06, 0.3, ALU, dx, 1.02, dz + 0.2)); H.D.push(B(0.3, 0.12, 0.04, '#15181c', dx + 0.2, 0.9, dz + 0.11), B(0.36, 0.26, 0.05, '#8d9196', dx - 0.15, 0.82, dz + 0.11)); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) H.D.push(B(0.07, 0.05, 0.02, '#d9dcdf', dx - 0.25 + i * 0.1, 0.9 - j * 0.075, dz + 0.14)); enseigne(160, 72, E_DAB, 0.9, 0.4, dx, 1.98, dz + 0.105, 0); affiche(128, 100, ECRAN_DAB, 0.5, 0.39, dx, 1.42, dz + 0.105, 0, true); H.G.push(teinter(B(1.0, 0.04, 0.3, LAMPE, dx, 2.29, dz + 0.3), LAMPE, T.lampe)); lieux.vie.dab = R.p(dx, dz + 0.95); flaque(dx, dz + 0.9, 2.2); }
    { const bx = po.x0 + 0.55, bz = zF + 0.3; H.G.push(B(0.62, 0.8, 0.42, JAUNE_P, bx, 1.15, bz), B(0.14, 0.75, 0.14, '#51565c', bx, 0.42, bz), B(0.66, 0.1, 0.46, '#d6a92a', bx, 1.58, bz)); H.D.push(B(0.4, 0.04, 0.02, '#15181c', bx, 1.36, bz + 0.215)); affiche(64, 48, (c, W, Hh) => { c.fillStyle = JAUNE_P; c.fillRect(0, 0, W, Hh); enveloppe(c, W / 2, Hh / 2, 30, BLEU_P); }, 0.3, 0.22, bx, 1.05, bz + 0.215, 0); boite(bx - 0.33, bz - 0.22, bx + 0.33, bz + 0.22); lieux.vie.boiteJaune = R.p(bx, bz + 0.85); }
    repere('poste', NOMS.poste, 'service', ...po.F(0.55, 3).slice(0, 2));
    repere('distributeur', 'Distributeur de billets', 'service', po.x + 2.95, zF + 3);
    repere('place', NOMS.place, 'lieu', 70, 124.5);
    // la place : trois arbres dans leur fosse, deux bancs dos à dos au milieu, trois candélabres, un range-vélos, des
    // corbeilles, une jardinière devant la boucherie
    for (const x of [54.4, 68.2, 84.2]) arbre(x === 68.2 ? 'tilleul' : 'erable', x, 125.2, 6.5, 2.0, true);
    const bancs = [banc(63, 124.6, Math.PI), banc(63, 125.25, 0), banc(76.6, 124.6, Math.PI), banc(76.6, 125.25, 0)];
    candelabre(60.2, 125.6); candelabre(73.4, 125.6); candelabre(xO + 0.5, 116.5);
    corbeille(61.4, 124.95); corbeille(82.0, 124.9);
    for (let k = 0; k < 4; k++) { const x = 79.0 + k * 0.6; H.D.push(B(0.04, 0.8, 0.04, ALU, x, 0.52, 125.6), B(0.04, 0.8, 0.04, ALU, x, 0.52, 126.3), B(0.04, 0.04, 0.74, ALU, x, 0.92, 125.95)); } boite(78.8, 125.5, 81.0, 126.4, false, 0.85);
    for (const x of [64.7]) { H.G.push(B(1.0, 0.5, 0.5, '#51565c', x, 0.37, zF + 0.45)); for (let k = 0; k < 2; k++) H.G.push(feuillage(S(0.26, BUIS, x - 0.24 + k * 0.48, 0.78, zF + 0.45, 1, 0.9, 1, 1), BUIS)); boite(x - 0.5, zF + 0.2, x + 0.5, zF + 0.7, false, 0.9); }
    // entre la pharmacie et la boucherie, un mur bas ; entre elle et la poste, le passage du Marché débouche sur la place
    muret(ph.x1, zF - 0.6, bo.x0, zF - 0.3, 1.8, NEUFS[2], T.enduit);
    haie(po.x1 + 0.1, 113.2, po.x1 + 0.9, zF, 1.4);
    poubelle(xO + 0.6, 113.6, Math.PI / 2, false, 0.12); poubelle(xO + 0.6, 114.5, Math.PI / 2, true, 0.12);
    lieux.vie.place = { bancs };
  }

  /* -- la maison de santé, route de la Garenne (R_SANTE : la façade au nord) : un volume bas et large, enduit blanc et bardage
     de bois, un toit plat, l'auvent de l'entrée, la plaque des praticiens */
  function sante() {
    const zF = 121.2, ms = poser({ w: 12.6, d: 9, h: 3.4, mur: '#f1ebdf', toit: 'plat', rive: '#51565c', socle: '#cfc3a8', cadre: '#2f6f8f',
      ouv: [{ f: 'S', u: -3.4, t: 'v', l: 3.8, h: 1.5, y0: 1.0, uv: [0.02, 0.98] }, { f: 'S', u: 1.0, t: 'p', l: 1.8, uv: [0.3, 0.7] }, { f: 'S', u: 4.3, t: 'f', l: 2.0, h: 1.0, y: 1.9, cadre: '#2f6f8f' }, { f: 'E', u: -1.5, t: 'f', l: 1.4, h: 1.0, y: 1.9, cadre: '#2f6f8f' }, { f: 'E', u: 2, t: 'f', l: 1.4, h: 1.0, y: 1.9, cadre: '#2f6f8f', allume: true }, { f: 'O', u: 0, t: 'f', l: 1.4, h: 1.0, y: 1.9, cadre: '#2f6f8f' }, { f: 'N', u: -3.5, t: 'f', l: 1.6, h: 1.0, y: 1.9, cadre: '#2f6f8f' }, { f: 'N', u: 0, t: 'P', c: '#51565c' }, { f: 'N', u: 3.5, t: 'f', l: 1.6, h: 1.0, y: 1.9, cadre: '#2f6f8f' }] }, 70.6, zF - 4.5, 0, 'sante', 'sante');
    H.G.push(bois(B(4.3, 3.0, 0.06, BOIS_CLAIR, ms.x + 4.1, 1.95, zF + 0.03), BOIS_CLAIR)); for (let k = 0; k < 14; k++) H.D.push(bois(B(0.05, 3.0, 0.04, '#8d6a44', ms.x + 2.05 + k * 0.31, 1.95, zF + 0.07), '#8d6a44'));
    H.D.push(teinter(B(2.0, 1.0, 0.03, VITRE, ms.x + 4.3, 1.9, zF + 0.1), VITRE, T.vitre), B(2.14, 1.14, 0.02, '#2f6f8f', ms.x + 4.3, 1.9, zF + 0.085));
    H.G.push(...plaque4([[ms.x - 0.4, 2.75, zF], [ms.x + 2.4, 2.75, zF], [ms.x + 2.4, 2.62, zF + 1.7], [ms.x - 0.4, 2.62, zF + 1.7]], 0.1, '#51565c', T.lisse)); for (const dx of [-0.3, 2.3]) { H.D.push(C(0.04, 0.04, 2.5, 6, ALU, ms.x + dx, 1.37, zF + 1.6)); boite(ms.x + dx - 0.06, zF + 1.54, ms.x + dx + 0.06, zF + 1.66); }
    H.G.push(teinter(B(1.0, 0.05, 0.3, LAMPE, ms.x + 1.0, 2.58, zF + 0.8), LAMPE, T.lampe)); flaque(ms.x + 1.0, zF + 1.4, 3.2);
    enseigne(512, 72, E_SANTE, 5.0, 0.7, ms.x - 2.9, 3.05, zF + 0.06, 0, '#2f6f8f');
    enseigne(160, 150, P_SANTE, 0.62, 0.58, ms.x + 2.55, 1.55, zF + 0.05, 0);
    repere('sante', NOMS.sante, 'sante', ...ms.F(1.0, 2.6).slice(0, 2));
    lieux.vie.sante = { porte: R.p(ms.x + 1.0, zF + 0.7), zF: R.p(0, zF)[1] };
  }
  // devant elle (dans le monde) : le parvis pavé, quatre places en bataille et leur allée ouverte sur la route, le trottoir et
  // le passage piéton vers le Clos des Varennes, une haie, deux arbres, le candélabre, le banc
  function abordsSante() {
    H = Z_SANTE;
    const zF = lieux.vie.sante.zF, z1 = -121.72, zA = -119.9, zB = -115.3, zC = -110.3, x0 = 57.2, x1 = 71.2, xe0 = 66.4;
    sole(x0, zC, x1, zF, PAVE, 0.12, T.paves); rect(x0, zC, x1, zF, '#cdb998');
    sole(x0 + 1.4, zA, x1, zC, ENR, 0.05, T.enrobe); sole(xe0, z1, x1, zA, ENR, 0.045, T.enrobe); rect(x0 + 1.4, zA, x1, zC, '#5d6068');
    H.S.push(B(x1 - x0, 0.2, 0.18, BORD, (x0 + x1) / 2, 0.04, zC - 0.02));
    for (let k = 0; k <= 4; k++) peint(x0 + 1.5 + k * 2.6 - 0.05, zB, x0 + 1.5 + k * 2.6 + 0.05, zC - 0.4, 0.056);
    for (let k = 0; k < 4; k++) H.S.push(B(1.8, 0.12, 0.16, BETON, x0 + 2.8 + k * 2.6, 0.11, zC - 0.55));
    trottoir(x1, z1, 75.2, z1 + 1.7); bordure(x1, z1, 75.2, z1); sole(x1, z1 + 1.7, x1 + 1.5, zF, TROTT, 0.12);
    passage('x', 73.4, -128.2, z1);
    cedezSol('x', z1 + 0.35, x1 - 2.3, x1);
    haie(x0 + 0.5, zA + 0.2, x0 + 1.2, zC - 0.3, 1.1, HAIE2); haie(x0 + 1.4, z1 + 1.15, 63.4, zA - 0.05, 0.8);
    massif(x0 + 0.2, zF - 0.95, x0 + 3.4, zF - 0.15, 4);
    for (const [x, z, e] of [[55.6, -112.4, 'tilleul'], [74.4, -113.6, 'erable']]) arbre(e, x, z, 6.8, 2.1);
    lieux.vie.sante.banc = banc(59.8, zF - 1.7, Math.PI); candelabre(x0 + 0.5, zC + 0.6); candelabre(x1 + 1.85, -116.2); corbeille(61.4, zF - 1.6);
    panneau(x1 + 0.2, z1 + 2.0, [[320, 70, DIR_SANTE, 1.3, 0.3, 2.45, Math.PI / 2], [320, 70, DIR_SANTE2, 1.3, 0.3, 2.45, -Math.PI / 2]], 2.7);
    poubelle(71.9, zF + 0.6, Math.PI / 2, false, 0, true); poubelle(71.9, zF + 1.5, Math.PI / 2, true, 0, true);
    auto([x0 + 2.8, zC - 2.9, 0, '#5c6f8a', 0.05], [x0 + 2.8 + 2 * 2.6, zC - 3.0, 0, '#e9e6de', 0.05]);
  }

  /* -- la salle des fêtes : un grand volume de tuffeau sous l'ardoise, son pignon à fronton vers l'avenue, trois hautes
     portes vitrées, le parvis de gravier, le panneau d'affichage (vide : aucune date) */
  function salle() {
    H = Z_STADE;
    const x = 99.2, zF = 125, w = 14, d = 11;
    sole(x - w / 2 - 1.5, zF, x + w / 2 + 0.9, 133.1, GRAV, 0.05, T.gravier); rect(x - w / 2 - 1.5, zF, x + w / 2 + 0.9, 133.1, '#cfc1a0');
    const s = poser({ w, d, h: 5.2, mur: TUF, murT: T.pierre, toit: 'pans', ht: 4.2, ard: ARD[2], surZ: true, socle: SOCLE, cadre: '#5b3a2a', corniche: false,
      ouv: [...[-3.6, 0, 3.6].map(u => ({ f: 'S', u, t: 'p', l: 1.9, h: 3.0, c: '#5b3a2a' })), ...[-3, 3].map(u => ({ f: 'E', u, t: 'f', l: 1.3, h: 2.2, y: 2.6, pierre: true, cadre: '#5b3a2a' })), ...[-3, 3].map(u => ({ f: 'O', u, t: 'f', l: 1.3, h: 2.2, y: 2.6, pierre: true, cadre: '#5b3a2a' })), { f: 'N', u: 3, t: 'P', c: BOIS2 }] }, x, zF - d / 2, 0, 'salle');
    for (const u of [-3.6, 0, 3.6]) H.G.push(B(2.5, 3.5, 0.014, TAILLE, x + u, 1.75, zF + 0.007), C(1.25, 1.25, 0.014, 12, TAILLE, x + u, 3.5, zF + 0.007, 'z'), teinter(C(0.95, 0.95, 0.03, 12, VITRE, x + u, 3.45, zF + 0.015, 'z'), VITRE, T.vitre));
    enseigne(512, 80, E_SALLE, 5.6, 0.875, x, 5.75, zF + 0.06, 0, '#8a6a48');
    H.G.push(teinter(C(0.55, 0.55, 0.05, 14, VITRE, x, 7.6, zF + 0.02, 'z'), VITRE, T.vitre), C(0.7, 0.7, 0.03, 14, TAILLE, x, 7.6, zF + 0.012, 'z'));
    for (const sx of [1, -1]) for (let i = 0, y = 0.85; y < 4.9; i++, y += 0.5) { const lx = i % 2 ? 0.32 : 0.56; H.D.push(B(lx, 0.46, 0.016, TAILLE, x + sx * (w / 2 - lx / 2), y, zF + 0.008)); }
    H.G.push(B(w - 2, 0.16, 1.6, '#cbbf9f', x, 0.08, zF + 0.8), B(w - 2.6, 0.16, 1.2, '#cbbf9f', x, 0.24, zF + 0.6)); aplat([[x - w / 2 + 1, zF], [x + w / 2 - 1, zF], [x + w / 2 - 1, zF + 1.6], [x - w / 2 + 1, zF + 1.6]], 0.17);
    // deux lanternes de part et d'autre de la porte du milieu (la nuit : leur flaque), le panneau d'affichage
    for (const u of [-1.8, 1.8]) { H.G.push(B(0.06, 0.06, 0.4, FER, x + u, 3.3, zF + 0.2), teinter(B(0.24, 0.34, 0.24, LAMPE, x + u, 3.05, zF + 0.38), LAMPE, T.lampe), C(0, 0.22, 0.14, 4, FER, x + u, 3.29, zF + 0.38, 'y', Math.PI / 4)); flaque(x + u, zF + 1.4, 3.4); }
    { const px = x - w / 2 - 0.5, pz = zF + 4.6; H.G.push(bois(B(0.1, 2.0, 0.1, BOIS2, px, 1.0, pz - 0.75), BOIS2), bois(B(0.1, 2.0, 0.1, BOIS2, px, 1.0, pz + 0.75), BOIS2), B(0.08, 1.1, 1.5, '#3f5a44', px, 1.4, pz), ...toit(0.5, 1.8, 0.2, ARD[0], px, 2.0, pz, true, { mur: BOIS2, egout: 0.1, rive: 0.06, ep: 0.06 })); for (const [dy, dz, c] of [[0.2, -0.4, '#f4f2ec'], [0.15, 0.25, '#f6e3a8'], [-0.25, -0.1, '#f4f2ec']]) H.D.push(B(0.02, 0.36, 0.28, c, px + 0.05, 1.4 + dy, pz + dz)); boite(px - 0.15, pz - 0.85, px + 0.15, pz + 0.85); }
    for (const sx of [-1, 1]) { H.G.push(feuillage(S(0.55, BUIS, x + sx * (w / 2 - 0.9), 0.55, zF + 0.75, 1, 1, 1, 1), BUIS), C(0.42, 0.34, 0.5, 8, '#9a5a3e', x + sx * (w / 2 - 0.9), 0.25, zF + 0.75)); boite(x + sx * (w / 2 - 0.9) - 0.45, zF + 0.3, x + sx * (w / 2 - 0.9) + 0.45, zF + 1.2); }
    poubelle(x + w / 2 + 0.55, zF - 2, -Math.PI / 2, false, 0, true); poubelle(x + w / 2 + 0.55, zF - 3, -Math.PI / 2, true, 0, true);
    auto([x + w / 2 - 0.9, zF + 4.2, Math.PI / 2, '#5c6f8a', 0.05]);
    repere('salle', NOMS.salle, 'lieu', x, zF + 4);
    lieux.vie.salle = { s, porte: [x, zF + 2.2] };
  }

  /* -- le cimetière : son mur de moellons, le portail de fer entre deux piliers, l'allée de gravier et sa croix, les
     tombes en rangs (pierre, granit ; ni nom ni date), des chrysanthèmes, deux cyprès, le point d'eau et ses arrosoirs */
  function cimetiere() {
    const x0 = 3.5, x1 = 21.5, z0 = 146.4, z1 = 169.4, xp = 12.5, hm = 1.7, MC = MOELLONS[1];
    const pan = (a, b, c, d2) => { H.G.push(teinter(B(c - a, hm + 0.3, d2 - b, MC, (a + c) / 2, (hm - 0.3) / 2, (b + d2) / 2), MC, T.moellon), B(c - a + 0.14, 0.12, d2 - b + 0.14, APPUI, (a + c) / 2, hm + 0.06, (b + d2) / 2)); H.LO.push(B(c - a, hm, d2 - b, MC, (a + c) / 2, hm / 2, (b + d2) / 2)); boite(a, b, c, d2); carte({ t: 'b', x0: a, z0: b, x1: c, z1: d2 }); sansHerbe(a, b, c, d2, 0.1); jupe(a, b, c, d2, 0.6, 0.35); };
    pan(x0, z0 - 0.2, xp - 1.3, z0 + 0.2); pan(xp + 1.3, z0 - 0.2, x1, z0 + 0.2); pan(x0, z1 - 0.2, x1, z1 + 0.2); pan(x0 - 0.2, z0, x0 + 0.2, z1); pan(x1 - 0.2, z0, x1 + 0.2, z1);
    // le portail : deux piliers de tuffeau coiffés d'une croix, les vantaux de fer ouverts vers l'intérieur
    for (const s of [-1, 1]) { const px = xp + s * 1.3; H.G.push(B(0.6, 2.5, 0.6, TUF, px, 1.25, z0), B(0.74, 0.14, 0.74, APPUI, px, 2.57, z0), B(0.08, 0.5, 0.08, FER, px, 2.9, z0), B(0.3, 0.08, 0.08, FER, px, 2.98, z0)); boite(px - 0.3, z0 - 0.3, px + 0.3, z0 + 0.3, true); for (let k = 0; k < 9; k++) H.D.push(B(0.025, 1.7, 0.025, FER, px - s * 0.25, 0.95, z0 + 0.35 + k * 0.12)); H.G.push(B(0.04, 0.05, 1.1, FER, px - s * 0.25, 0.15, z0 + 0.85), B(0.04, 0.05, 1.1, FER, px - s * 0.25, 1.75, z0 + 0.85)); boite(px - s * 0.25 - 0.05, z0 + 0.3, px - s * 0.25 + 0.05, z0 + 1.4); }
    enseigne(256, 56, E_CIMETIERE, 1.5, 0.33, xp - 3.4, 1.25, z0 - 0.215, Math.PI);
    // devant : le trottoir s'élargit jusqu'au portail ; l'allée, la croix au fond
    sole(xp - 1.6, AZ + AV.demi + 1.8, xp + 1.6, z0 - 0.2, GRAV, 0.06, T.gravier);
    sole(xp - 1.2, z0 - 0.2, xp + 1.2, 158.2, GRAV, 0.05, T.gravier); sole(xp - 1.2, 159.6, xp + 1.2, z1 - 2.6, GRAV, 0.05, T.gravier); sole(x0 + 1.2, 158.2, x1 - 1.2, 159.6, GRAV, 0.05, T.gravier);
    rect(x0, z0, x1, z1, '#9aa67a'); rect(xp - 1.2, z0, xp + 1.2, z1 - 2.6, '#cfc1a0'); rect(x0 + 1.2, 158.2, x1 - 1.2, 159.6, '#cfc1a0');
    { const cz = z1 - 1.7; H.G.push(B(1.5, 0.3, 1.5, PIERRE, xp, 0.15, cz), B(1.0, 0.3, 1.0, PIERRE, xp, 0.45, cz), B(0.42, 2.2, 0.42, TUF, xp, 1.7, cz), B(0.36, 1.3, 0.3, PIERRE, xp, 3.4, cz), B(1.2, 0.32, 0.3, PIERRE, xp, 3.6, cz)); boite(xp - 0.75, cz - 0.75, xp + 0.75, cz + 0.75); jupe(xp - 0.7, cz - 0.7, xp + 0.7, cz + 0.7, 0.5, 0.35, 0.06); }
    // les tombes : quatre travées de part et d'autre de l'allée, la tête à l'ouest ou à l'est, des pierres variées
    const GRANITS = ['#8f8a80', '#a8a39a', '#6b6e75', '#9a8478', '#cfc8b8', '#4a4d55', '#b9a98b'], FLEURS = ['#d8a02a', '#c8553d', '#8e3a6a', '#e8dcc0', '#b3261e', '#d87a2f'];
    const tombes = [];
    for (const [tx, tete] of [[6.0, -1], [9.6, 1], [15.4, -1], [19.0, 1]]) for (const tz of [149.3, 151.9, 154.5, 157.1, 160.7, 163.3, 165.9]) {
      const c = GRANITS[Math.floor(rr() * GRANITS.length)], hs = 0.7 + 0.5 * rr(), genre = rr();
      if (genre < 0.12) { H.G.push(teinter(S(0.5, '#6b5a48', tx, 0.08, tz, 1.95, 0.62, 0.95, 1), '#6b5a48', T.terre), bois(B(0.07, 0.9, 0.07, BOIS2, tx + tete * 0.8, 0.45, tz), BOIS2), bois(B(0.07, 0.07, 0.5, BOIS2, tx + tete * 0.8, 0.68, tz), BOIS2)); }
      else {
        H.G.push(teinter(B(2.0, 0.26, 1.0, c, tx, 0.13, tz), c, T.pierre), teinter(B(1.86, 0.08, 0.86, c, tx, 0.3, tz), c, T.lisse));
        if (genre < 0.75) H.G.push(teinter(B(0.16, hs, 0.9, c, tx + tete * 0.9, 0.26 + hs / 2, tz), c, T.lisse));
        else H.G.push(teinter(B(0.14, hs + 0.3, 0.2, c, tx + tete * 0.9, 0.26 + (hs + 0.3) / 2, tz), c, T.lisse), teinter(B(0.14, 0.2, 0.66, c, tx + tete * 0.9, 0.26 + hs * 0.85, tz), c, T.lisse));
        if (rr() < 0.6) { const f = FLEURS[Math.floor(rr() * FLEURS.length)], fx = tx + tete * (0.35 + 0.3 * rr()), fz = tz + (rr() - 0.5) * 0.4; H.D.push(C(0.13, 0.1, 0.16, 7, '#9a5a3e', fx, 0.42, fz), feuillage(S(0.19, f, fx, 0.6, fz, 1, 0.75, 1, 1), f)); }
        if (rr() < 0.35) H.D.push(teinter(B(0.3, 0.22, 0.04, '#e9e6de', tx + tete * 0.55, 0.42, tz + 0.2, 0.3), '#e9e6de', T.lisse));
      }
      boite(tx - 1.0, tz - 0.5, tx + 1.0, tz + 0.5, false, 0.45); tombes.push([tx, tz, tete]);
    }
    // deux cyprès de part et d'autre de la croix, un banc de pierre, le point d'eau près de l'entrée (un robinet, deux arrosoirs)
    for (const s of [-1, 1]) { const cx = xp + s * 3.2, cz = z1 - 1.6; for (const l of [H.G, H.LO]) l.push(feuillage(C(0, 0.75, 5.6, 8, CYPRES, cx, 3.3, cz), CYPRES)); H.G.push(teinter(C(0.1, 0.12, 0.6, 6, '#5e4a36', cx, 0.3, cz), '#5e4a36', T.bois)); boite(cx - 0.4, cz - 0.4, cx + 0.4, cz + 0.4); carte({ t: 'a', x: cx, z: cz, r: 0.9 }); }
    { const ex = x1 - 0.75, ez = z0 + 1.0; H.G.push(B(0.3, 1.0, 0.3, PIERRE, ex, 0.5, ez), B(0.7, 0.3, 0.5, PIERRE, ex - 0.1, 0.15, ez + 0.4)); H.D.push(C(0.02, 0.02, 0.2, 5, '#8a6a2a', ex, 0.8, ez + 0.2, 'z')); for (const [dx, dz] of [[-0.75, 0.1], [-0.85, 0.55]]) H.D.push(C(0.13, 0.11, 0.3, 8, '#3f7a45', ex + dx, 0.15, ez + dz), C(0.02, 0.03, 0.34, 5, '#3f7a45', ex + dx - 0.2, 0.24, ez + dz, 'x')); boite(ex - 0.3, ez - 0.2, ex + 0.2, ez + 0.7); lieux.vie.robinet = [ex - 1.85, ez + 0.1]; }
    corbeille(xp - 2.3, z0 - 1.0, 0); candelabre(xp + 2.4, z0 - 1.1, 0);
    // le long de l'avenue, à l'ouest du portail : trois places en long sur le gravier, une voiture
    sole(x0, AZ + AV.demi + 1.8, xp - 1.6, z0 - 0.2, '#c9b993', 0.05, T.gravier); auto([6.6, z0 - 1.7, Math.PI / 2, '#3b3f46', 0.05]);
    repere('cimetiere', NOMS.cimetiere, 'lieu', xp, z0 - 2);
    lieux.vie.cimetiere = { x0, z0, x1, z1, xp, tombes };
  }

  /* -- le centre de secours, sur la rocade (R_SECOURS : la façade à l'ouest, la tour au nord) : la remise (trois portes
     rouges), la tour de séchage, l'aire de béton jusqu'à la chaussée, le parking des volontaires au sud, la pelouse au nord ; le
     camion devant la porte du milieu (il se prend : lieux.camions), le mât et son drapeau, des cônes */
  function secours() {
    const x0 = 24.5, x1 = 40.5, zA = 141.1, zF = 152.5, d = 10, hR = 5.4, cx = 31.0;
    sole(x0, zA, x1, zF, BETON, 0.05, T.lisse, 'asphalte'); rect(x0, zA, x1, zF, '#bdb9b0');
    for (const x of [x0 + 5.35, x0 + 10.65]) H.S.push(B(0.04, 0.012, zF - zA - 2, '#8f8a80', x, 0.056, (zA + zF) / 2 + 1));
    // (27/12/2026, Teddy : « la texture du camion de pompier aussi et de la caserne est à revoir » : le vieil enduit des maisons,
    // fendu, couvrait la remise, et tout était rouge, du sol au toit) un crépi blanc neuf, des piliers de béton, un bandeau de
    // cassettes anthracite, un auvent ; le rouge pour les portes et un filet
    const CREPI = '#ecebe5', v = (g, c) => teinter(g, c, T.carrosserie), RP = '#a8231c', RP2 = '#96201a', PIL = '#bdb9b0', us = [-4.1, 0, 4.1];
    const re = poser({ w: 12.4, d, h: hR, mur: CREPI, murT: T.crepi, toit: 'plat', rive: ANTH, socle: '#7d7f82', cadre: '#51565c',
      ouv: [{ f: 'E', u: 2, t: 'f', l: 1.4, h: 1.0, y: 2.2, cadre: '#51565c' }, { f: 'O', u: 0, t: 'f', l: 2.0, h: 1.0, y: 2.2, cadre: '#51565c', allume: true }, { f: 'N', u: -4, t: 'P', c: '#51565c' }, { f: 'N', u: 2.5, t: 'f', l: 2.0, h: 1.0, y: 2.2, cadre: '#51565c' }] }, cx, zF + d / 2, Math.PI, 'secours');
    // les trois portes sectionnelles : huit panneaux nervurés, une rangée vitrée continue, le joint au sol, le numéro dessus
    us.forEach((u, k) => {
      const x = cx + u, l = 3.5, hp = 4.16, n = 8, hs = hp / n, z = zF - 0.04;
      H.G.push(B(l + 0.24, hp + 0.12, 0.06, '#3b3f46', x, hp / 2 + 0.06, zF - 0.012));
      for (let i = 0; i < n; i++) { const y = (i + 0.5) * hs; H.G.push(v(B(l, hs - 0.025, 0.07, i % 2 ? RP : RP2, x, y, z), i % 2 ? RP : RP2)); if (i !== 5) for (const e of [-0.13, 0, 0.13]) H.D.push(v(B(l - 0.06, 0.018, 0.014, '#7d1a15', x, y + e, z - 0.04), '#7d1a15')); }
      for (let i = 0; i < 4; i++) { const xv = x - l / 2 + (i + 0.5) * l / 4; H.G.push(B(l / 4 - 0.1, 0.42, 0.03, NOIR_J, xv, 5.5 * hs, z - 0.035), teinter(B(l / 4 - 0.18, 0.34, 0.03, VITRE, xv, 5.5 * hs, z - 0.045), VITRE, T.vitre)); }
      H.G.push(B(l, 0.07, 0.09, NOIR_J, x, 0.085, z)); H.D.push(v(B(0.34, 0.05, 0.05, ALU, x, 0.62, z - 0.06), ALU));
    });
    for (const u of [-6.02, -2.05, 2.05, 6.02]) { const l = Math.abs(u) > 5 ? 0.36 : 0.42; H.G.push(teinter(B(l, 4.3, 0.16, PIL, cx + u, 2.15, zF - 0.08), PIL, T.lisse)); for (let k = 0; k < 4; k++) H.G.push(teinter(B(l + 0.012, 0.13, 0.172, k % 2 ? '#1d1d1f' : JAUNE_P, cx + u, 0.22 + k * 0.13, zF - 0.082), k % 2 ? '#1d1d1f' : JAUNE_P, T.peinture)); } // (le pied des piliers, jaune et noir)
    // le bandeau de cassettes, ses joints, le filet rouge, le nom en lettres claires ; l'auvent et ses appliques
    H.G.push(v(B(12.5, 1.02, 0.1, ANTH, cx, 4.9, zF - 0.05), ANTH), v(B(12.52, 0.09, 0.13, ROUGE, cx, 5.4, zF - 0.06), ROUGE)); for (let k = 1; k < 10; k++) H.D.push(B(0.018, 1.0, 0.012, '#26282d', cx - 6.25 + k * 1.25, 4.9, zF - 0.103));
    affiche(640, 72, E_SECOURS, 7.4, 0.83, cx, 4.94, zF - 0.115, Math.PI);
    for (const l of [H.G, H.LO]) l.push(v(B(12.6, 0.12, 1.0, ANTH, cx, 4.36, zF - 0.5), ANTH)); us.forEach((u, k) => affiche(64, 64, E_TRAVEES[k], 0.42, 0.42, cx + u, 3.9, zF - 0.085, Math.PI));
    for (const s of [-1, 1]) { H.G.push(teinter(B(0.9, 0.04, 0.16, LAMPE, cx + s * 2.05, 4.285, zF - 0.55), LAMPE, T.lampe)); flaque(cx + s * 2.05, zF - 2.6, 5); }
    // la sortie du camion : des hachures jaunes devant les portes, les guides de chaque travée
    for (let k = 0; k < 14; k++) { const x = cx - 6 + k * 0.92, at = new Atelier(); at.quad([x, 0.058, zF - 1.5], [x + 0.18, 0.058, zF - 1.5], [Math.min(x + 0.88, cx + 6.2), 0.058, zF - 0.8], [Math.min(x + 0.7, cx + 6.2), 0.058, zF - 0.8], JAUNE_P, T.peinture, [0, 1, 0]); H.S.push(...at.geos()); }
    for (const u of us) for (const s of [-1, 1]) H.S.push(teinter(B(0.1, 0.012, 7.2, '#f4f2ec', cx + u + s * 1.55, 0.056, zF - 5.4), '#f4f2ec', T.peinture));
    // la tour de séchage (les tuyaux y sèchent pendus) : un fût de béton clair, ses jours en hauteur, son bandeau rouge,
    // la sirène au sommet ; on la voit de loin
    { const tx = x1 - 1.6, tz = zF + 1.6, ht = 13.5; for (const l of [H.G, H.LO]) l.push(teinter(B(3.2, ht, 3.2, CREPI, tx, ht / 2, tz), CREPI, T.crepi), v(B(1.5, ht - 2.6, 0.12, ANTH, tx, ht / 2 + 1.2, tz - 1.61), ANTH), v(B(3.3, 0.28, 3.3, ROUGE, tx, ht - 0.35, tz), ROUGE), v(B(3.5, 0.2, 3.5, ANTH, tx, ht + 0.1, tz), ANTH)); H.G.push(teinter(B(3.28, 0.5, 3.28, '#7d7f82', tx, 0.25, tz), '#7d7f82', T.lisse));
      for (let y = 3.4; y < ht - 3.2; y += 0.3) H.D.push(v(B(1.3, 0.05, 0.08, '#55585e', tx, y, tz - 1.69), '#55585e')); affiche(96, 96, E_18, 1.25, 1.25, tx, ht - 1.75, tz - 1.685, Math.PI); // (les lames d'aération, le numéro d'appel)
       H.G.push(C(0.3, 0.42, 0.5, 10, '#8d9196', tx, ht + 0.45, tz), C(0.5, 0.5, 0.06, 10, '#51565c', tx, ht + 0.73, tz)); H.D.push(B(0.9, 2.1, 0.06, '#51565c', tx, 1.05, tz - 1.62)); boite(tx - 1.6, tz - 1.6, tx + 1.6, tz + 1.6, true); jupe(tx - 1.6, tz - 1.6, tx + 1.6, tz + 1.6, 0.9, 0.42, 0.06); carte({ t: 'b', x0: tx - 1.6, z0: tz - 1.6, x1: tx + 1.6, z1: tz + 1.6 }); { const [X, Z] = R.p(tx, tz); lieux.vie.tour = { x: X, z: Z, h: ht }; } }
    // le mât et son drapeau tricolore (immobile), deux cônes, le dévidoir contre le mur, un banc, un bac
    { const mx = x0 + 0.9, mz = zA + 2.6; H.G.push(C(0.04, 0.06, 7.5, 6, ALU, mx, 3.75, mz), S(0.07, ALU, mx, 7.55, mz)); for (const [k, c] of [[0, '#2a4d9b'], [1, '#f4f2ec'], [2, '#c8202a']]) H.G.push(B(0.42, 0.85, 0.02, c, mx + 0.25 + k * 0.42, 6.95, mz)); boite(mx - 0.1, mz - 0.1, mx + 0.1, mz + 0.1); }
    for (const [qx, qz] of [[cx - 1.9, zA + 7.9], [cx + 1.9, zA + 7.9]]) { H.G.push(C(0.03, 0.14, 0.5, 8, '#e07a2f', qx, 0.31, qz), B(0.34, 0.04, 0.34, '#1d1d1f', qx, 0.07, qz)); H.D.push(C(0.07, 0.1, 0.12, 8, '#f4f2ec', qx, 0.36, qz)); boite(qx - 0.17, qz - 0.17, qx + 0.17, qz + 0.17, false, 0.55); }
    { const dx = x0 + 0.55, dz = zF - 0.45; H.G.push(C(0.42, 0.42, 0.22, 12, ROUGE, dx + 0.4, 1.1, dz + 0.3, 'z'), B(0.08, 1.5, 0.08, '#51565c', dx + 0.4, 0.75, dz + 0.3)); H.D.push(C(0.3, 0.3, 0.24, 12, '#e9e6de', dx + 0.4, 1.1, dz + 0.3, 'z')); boite(dx - 0.05, dz + 0.1, dx + 0.85, dz + 0.45); }
    poubelle(x0 - 0.5, zF + 1.2, Math.PI / 2, false, 0, true);
    // le camion (engins.js : camion, caissePompiers) ; noté : main.js l'efface du décor quand on le prend, sa jumelle porte la même caisse
    {
      const tz = zA + 4.6, cap = Math.PI, Kc = camion(ROUGE, false, true), caisse = () => caissePompiers(ROUGE);
      const [wx, wz] = R.p(cx, tz), CG = { x: wx, z: wz, h: R.cap(cap), y: 0, couleur: ROUGE, genre: 'camion', nu: true, demi: [1.25, 3.6], P: { morceaux: [], atlas: { morceaux: [] }, boite: null, contact: null }, charge: caisse, noms: [], pris: false };
      for (const g of [...Kc.geos, ...caisse()]) { tournerY(g, cap); deplacer(g, cx, 0.05, tz); g.userData = { ...g.userData, plage: CG.P }; H.G.push(g); }
      for (const s of [1, -1]) { const k = affiche(256, 100, E_POMPIERS, 0.78, 0.3, cx - s * 1.152, 1.57, tz - 2.66, -s * Math.PI / 2), g = k.copies.length ? k.copies[k.copies.length - 1].g : k.g; g.userData.plage = CG.P.atlas; CG.noms.push(g); }
      for (const s of [1, -1]) { const k = affiche(512, 56, E_CAISSE, 2.7, 0.27, cx - s * 1.214, 2.9, tz + 0.72, -s * Math.PI / 2), g = k.copies.length ? k.copies[k.copies.length - 1].g : k.g; g.userData.plage = CG.P.atlas; CG.noms.push(g); }
      boite(cx - 1.45, tz - 3.45, cx + 1.45, tz + 3.45).apres = bo => { CG.P.boite = bo; };
      { const a0 = contact.a.length; tache(cx, tz, 1.5, 3.6, 0.4, 0.07); CG.P.contact = [a0, contact.a.length]; }
      if (camions) camions.push(CG);
      lieux.camion = CG;
    }
    // deux voitures des volontaires, au sud, sur le gravier ; des haies tout autour, deux arbres sur la pelouse du nord
    sole(17.4, zA + 1.6, 23.6, 152.4, '#c9b993', 0.05, T.gravier); sole(17.9, zA, 22.5, zA + 1.6, '#c9b993', 0.05, T.gravier, 'gravier'); rect(17.4, zA, 23.6, 152.4, '#cfc1a0');
    haie(16.5, zA + 1.9, 17.1, 153.4, 1.2, HAIE2); haie(17.1, 152.8, 24.2, 153.4, 1.2, HAIE2); haie(41.1, zA + 2.6, 41.7, zF + d, 1.2);
    auto([19.0, 149.4, 0, '#8a3a32', 0.05], [21.9, 149.6, Math.PI, '#e9e6de', 0.05]);
    arbre('tilleul', 44.8, 147.5, 7, 2.2); arbre('erable', 45.4, 156.5, 7.4, 2.3);
    repere('secours', NOMS.secours, 'service', cx, zA + 0.5);
    { const p = (x, z) => R_SECOURS.p(x, z); lieux.vie.secours = { p, x0, x1, zA, zF, cx, aire: quad4(x0, zA, x1, zF), porte: p(cx + 4.1, zF) }; }
  }

  /* -- le stade municipal : l'entrée et son portique, les vestiaires et la buvette sous un auvent, le terrain (tonte en
     bandes, lignes blanches), les buts et leurs filets, la main courante (on l'enjambe), les quatre mâts de projecteurs,
     le tableau d'affichage (éteint), les abris de touche */
  function stade() {
    const Tn = PLAN_S.terrain, { x0, z0, x1, z1 } = Tn, xm = (x0 + x1) / 2, zm = (z0 + z1) / 2, zT = AZ + AV.demi + 1.8;
    // le terrain : une dalle d'herbe tondue, à plat ; ses bandes, ses lignes
    const nb = 10, lb = (x1 - x0) / nb;
    // (la matière du feuillage, pas celle de l'herbe : le shader de l'herbe sème des taupinières)
    for (let k = 0; k < nb; k++) { const c = k % 2 ? '#5f8f3e' : '#55833a'; H.S.push(teinter(B(lb, 0.06, z1 - z0 + 3, c, x0 + (k + 0.5) * lb, 0.005, zm), c, T.feuillage)); }
    H.S.push(teinter(B(1.5, 0.06, z1 - z0 + 3, '#55833a', x0 - 0.75, 0.005, zm), '#55833a', T.feuillage), teinter(B(1.5, 0.06, z1 - z0 + 3, '#5f8f3e', x1 + 0.75, 0.005, zm), '#5f8f3e', T.feuillage));
    aplat([[x0 - 1.5, z0 - 1.5], [x1 + 1.5, z0 - 1.5], [x1 + 1.5, z1 + 1.5], [x0 - 1.5, z1 + 1.5]], 0.035); sansHerbe(x0 - 1.5, z0 - 1.5, x1 + 1.5, z1 + 1.5, 0.2);
    rect(x0 - 1.5, z0 - 1.5, x1 + 1.5, z1 + 1.5, '#6f9a4a');
    const L = (a, b, c, d2) => peint(a, b, c, d2, 0.041, '#f4f2ec');
    L(x0, z0 - 0.05, x1, z0 + 0.05); L(x0, z1 - 0.05, x1, z1 + 0.05); L(x0 - 0.05, z0, x0 + 0.05, z1); L(x1 - 0.05, z0, x1 + 0.05, z1); L(xm - 0.05, z0, xm + 0.05, z1);
    for (const s of [-1, 1]) { const xb = s < 0 ? x0 : x1; L(Math.min(xb, xb - s * 5.5), zm - 6.5, Math.max(xb, xb - s * 5.5), zm - 6.4); L(Math.min(xb, xb - s * 5.5), zm + 6.4, Math.max(xb, xb - s * 5.5), zm + 6.5); L(xb - s * 5.5 - 0.05, zm - 6.5, xb - s * 5.5 + 0.05, zm + 6.5); H.S.push(teinter(C(0.12, 0.12, 0.012, 8, '#f4f2ec', xb - s * 4, 0.041, zm), '#f4f2ec', T.peinture)); }
    { const at = new Atelier(), n = 28, r0 = 3.4, r1 = 3.5, y = 0.047; for (let k = 0; k < n; k++) { const a = k / n * 6.2832, b = (k + 1) / n * 6.2832; at.quad([xm + Math.cos(a) * r0, y, zm + Math.sin(a) * r0], [xm + Math.cos(a) * r1, y, zm + Math.sin(a) * r1], [xm + Math.cos(b) * r1, y, zm + Math.sin(b) * r1], [xm + Math.cos(b) * r0, y, zm + Math.sin(b) * r0], '#f4f2ec', T.peinture, [0, 1, 0]); } H.S.push(...at.geos()); }
    // les buts (5 x 2 m, des tubes blancs), leurs filets ; les poteaux de corner
    const buts = [];
    for (const s of [-1, 1]) {
      const xb = s < 0 ? x0 : x1, xf = xb + s * 1.3, yb = 2.03;
      for (const dz of [-2.5, 2.5]) { H.G.push(C(0.05, 0.05, 2.0, 8, '#f4f2ec', xb, 1.03, zm + dz)); H.D.push(C(0.025, 0.025, 2.4, 5, '#c9ccd1', (xb + xf) / 2, 1.03, zm + dz, 'z', 0), B(1.3, 0.04, 0.04, '#c9ccd1', (xb + xf) / 2, 0.06, zm + dz)); boite(xb - 0.06, zm + dz - 0.06, xb + 0.06, zm + dz + 0.06); }
      H.G.push(C(0.05, 0.05, 5.1, 8, '#f4f2ec', xb, yb, zm, 'z')); H.D.push(B(0.04, 0.04, 5.0, '#c9ccd1', xf, 0.06, zm));
      for (let k = 0; k <= 10; k++) { const z = zm - 2.5 + k * 0.5; seg([xb, yb, z], [xf, 0.06, z]); }
      for (let k = 1; k <= 3; k++) { const t = k / 4, x = xb + (xf - xb) * t, y = yb + (0.06 - yb) * t; seg([x, y, zm - 2.5], [x, y, zm + 2.5]); }
      for (const dz of [-2.5, 2.5]) for (let k = 1; k <= 3; k++) { const y = k * 0.5; seg([xb, y, zm + dz], [xb + (xf - xb) * (1 - y / yb), y, zm + dz]); }
      boite(Math.min(xb, xf) - 0.03, zm - 2.5, Math.max(xb, xf) + 0.03, zm + 2.5).filet = true;
      buts.push([xb, zm, s]);
    }
    for (const [cx, cz] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) H.D.push(C(0.015, 0.015, 1.5, 5, '#f4f2ec', cx, 0.78, cz), B(0.3, 0.2, 0.012, '#e0b12a', cx + 0.16, 1.42, cz));
    // la main courante : une lisse blanche à 1,05 m sur des poteaux, à 2,2 m des lignes ; ouverte devant les vestiaires
    // (deux passages) ; on l'enjambe
    const mx0 = x0 - 2.2, mx1 = x1 + 2.2, mz0 = z0 - 2.0, mz1 = z1 + 2.0, lisse = (a, b, c, d2) => {
      const lx = Math.abs(c - a), lz = Math.abs(d2 - b), n = Math.max(1, Math.round(Math.max(lx, lz) / 2.4));
      const ya = Math.max(terrain(a, b), terrain(c, d2), 0.03);
      H.G.push(B(lx + 0.07, 0.07, lz + 0.07, '#f4f2ec', (a + c) / 2, ya + 1.05, (b + d2) / 2));
      for (let k = 0; k <= n; k++) { const x = a + (c - a) * k / n, z = b + (d2 - b) * k / n; H.D.push(B(0.06, 1.35, 0.06, '#f4f2ec', x, ya + 0.38, z)); }
      boite(Math.min(a, c) - 0.05, Math.min(b, d2) - 0.05, Math.max(a, c) + 0.05, Math.max(b, d2) + 0.05, false, 1.1);
    };
    lisse(mx0, mz0, mx1, mz0); lisse(mx1, mz0, mx1, mz1); lisse(mx0, mz1, mx1, mz1);
    lisse(mx0, mz0, mx0, zm - 5.2); lisse(mx0, zm - 3.4, mx0, zm + 3.4); lisse(mx0, zm + 5.2, mx0, mz1);
    // les mâts de projecteurs (fixes) : un fût d'acier, une herse de quatre projecteurs tournés vers le terrain
    const mats = [];
    for (const [px, pz] of [[mx0 - 0.5, mz0 - 0.4], [mx1 + 0.5, mz0 - 0.4], [mx0 - 0.5, mz1 + 0.4], [mx1 + 0.5, mz1 + 0.4]]) {
      const y = Math.max(0, terrain(px, pz)) - 0.3, hm = 13, vx = Math.sign(xm - px), vz = Math.sign(zm - pz), cap = Math.atan2(vx, vz);
      for (const l of [H.G, H.LO]) l.push(C(0.1, 0.19, hm + 0.3, 8, '#9aa1a8', px, y + (hm + 0.3) / 2, pz));
      H.G.push(B(0.5, 0.4, 0.5, BETON, px, y + 0.5, pz), B(1.9, 0.08, 0.08, '#6b6e75', px, y + hm + 0.2, pz, cap), B(1.9, 0.08, 0.08, '#6b6e75', px, y + hm - 0.5, pz, cap));
      for (const [du, dy] of [[-0.6, 0.2], [0.6, 0.2], [-0.6, -0.5], [0.6, -0.5]]) { const lx = px + Math.cos(cap) * du + vx * 0.16, lz = pz - Math.sin(cap) * du + vz * 0.16; H.G.push(B(0.5, 0.42, 0.28, '#3b3f46', lx, y + hm + dy, lz, cap)); }
      boite(px - 0.25, pz - 0.25, px + 0.25, pz + 0.25, true); tache(px, pz, 0.7, 0.7, 0.3, Math.max(0, terrain(px, pz)) + 0.05);
      mats.push({ x: px, y: y + hm, z: pz, cap, vx, vz });
    }
    // les vestiaires (à l'ouest, la façade vers le terrain) : enduit clair, un toit d'ardoise bas, trois portes, la
    // buvette et son comptoir ; un auvent sur poteaux abrite trois rangs de gradins de bois
    const vx0 = 46.5, vz0 = 147.6, vw = 13.6, vd = 6.6, vcx = vx0 + vd / 2, vcz = vz0 + vw / 2;
    const ve = poser({ w: vw, d: vd, h: 3.0, mur: NEUFS[0], toit: 'pans', ht: 1.5, ard: ARD[1], socle: '#cfc3a8', cadre: '#1f5a3a',
      ouv: [{ f: 'S', u: 5.0, t: 'P', c: '#1f5a3a' }, { f: 'S', u: 2.6, t: 'P', c: '#1f5a3a' }, { f: 'S', u: 0.4, t: 'P', c: '#51565c', l: 0.85 }, { f: 'S', u: -4.0, t: 'v', l: 3.0, h: 1.2, y0: 1.1, c: '#1f5a3a', uv: [0.1, 0.9] }, { f: 'N', u: 0, t: 'f', l: 1.2, h: 0.6, y: 2.3 }, { f: 'N', u: 4, t: 'f', l: 1.2, h: 0.6, y: 2.3 }, { f: 'E', u: 0, t: 'P', c: '#51565c' }] }, vcx, vcz, Math.PI / 2, 'vestiaires');
    const xf = ve.x1;
    enseigne(256, 48, E_VESTIAIRES, 2.4, 0.45, xf + 0.05, 2.62, vcz - 3.8, Math.PI / 2, '#1f5a3a'); enseigne(256, 48, E_BUVETTE, 2.2, 0.41, xf + 0.05, 2.62, vcz + 4.0, Math.PI / 2, '#f4f2ec');
    // (la buvette : son comptoir de bois sous la baie, fermée par un volet ; pas de vitrine éclairée)
    H.G.push(bois(B(0.5, 0.06, 3.3, BOIS_CLAIR, xf + 0.25, 1.06, vcz + 4.0), BOIS_CLAIR), teinter(B(0.05, 1.2, 3.0, '#aeb2b6', xf + 0.1, 1.7, vcz + 4.0), '#aeb2b6', T.lisse)); for (let y = 1.25; y < 2.3; y += 0.22) H.D.push(B(0.02, 0.03, 3.0, '#8f9398', xf + 0.13, y, vcz + 4.0));
    sole(xf, vz0 - 0.5, mx0 - 0.1, vz0 + vw + 0.5, '#c9b993', 0.05, T.gravier); rect(xf, vz0 - 0.5, mx0 - 0.1, vz0 + vw + 0.5, '#cfc1a0');
    // les gradins sous l'auvent (trois marches de béton coiffées de bois), entre les deux passages
    { const gz0 = zm - 3.2, gz1 = zm + 3.2, gx = xf + 3.2; H.G.push(...plaque4([[xf, 3.05, gz0 - 0.5], [xf, 3.05, gz1 + 0.5], [gx + 1.0, 2.7, gz1 + 0.5], [gx + 1.0, 2.7, gz0 - 0.5]], 0.1, '#51565c', T.lisse)); for (const z of [gz0 - 0.3, gz1 + 0.3]) H.D.push(C(0.05, 0.05, 2.7, 6, '#f4f2ec', gx + 0.8, 1.35, z)); }
    // (les gradins regardent le terrain : adossés à la main courante, côté vestiaires)
    { const gx = mx0 - 0.55; for (let k = 0; k < 2; k++) { H.G.push(B(0.7, 0.4 + k * 0.38, 6.2, BETON, gx - k * 0.7, (0.4 + k * 0.38) / 2 + 0.03, zm), bois(B(0.5, 0.05, 6.0, BOIS_CLAIR, gx - k * 0.7, 0.46 + k * 0.38, zm), BOIS_CLAIR)); } boite(gx - 1.05, zm - 3.1, gx + 0.35, zm + 3.1, false, 0.82); lieux.vie.gradin = [gx - 0.02, zm, Math.PI / 2]; lieux.vie.buvette = [xf + 1.15, vcz + 4.0]; }
    // l'entrée du stade : deux piliers et un bandeau au-dessus du passage, depuis le trottoir de l'avenue ; une allée de gravier
    { const ex = xf + 1.2, ez = zT + 1.2; sole(ex - 1.3, zT, ex + 1.3, vz0 - 0.5, '#c9b993', 0.05, T.gravier); for (const s of [-1, 1]) { H.G.push(B(0.36, 3.2, 0.36, NEUFS[0], ex + s * 1.6, 1.6, ez)); boite(ex + s * 1.6 - 0.18, ez - 0.18, ex + s * 1.6 + 0.18, ez + 0.18, true); } H.G.push(B(3.8, 0.75, 0.16, '#1f5a3a', ex, 3.3, ez)); for (const s of [1, -1]) affiche(512, 80, E_STADE, 3.5, 0.55, ex, 3.3, ez + s * 0.085, s > 0 ? 0 : Math.PI); lieux.vie.entreeStade = [ex, ez]; haie(vx0 - 0.2, ez - 0.35, ex - 1.85, ez + 0.35, 1.2, HAIE2); }
    // le tableau d'affichage (derrière le but de l'est, éteint), deux abris de touche au nord, une corbeille, les bacs
    { const tx = mx1 + 0.9, tz = zm - 6; H.G.push(B(0.12, 3.6, 0.12, '#6b6e75', tx, 1.8, tz - 1.1), B(0.12, 3.6, 0.12, '#6b6e75', tx, 1.8, tz + 1.1), B(0.14, 1.5, 3.0, '#15181c', tx, 3.3, tz)); affiche(256, 128, E_TABLEAU, 2.9, 1.45, tx - 0.075, 3.3, tz, -Math.PI / 2); boite(tx - 0.1, tz - 1.2, tx + 0.1, tz + 1.2); }
    for (const dx of [-7, 7]) { const ax = xm + dx, az = mz0 + 0.55; H.G.push(...plaque4([[ax - 1.6, 1.9, az - 0.6], [ax + 1.6, 1.9, az - 0.6], [ax + 1.6, 1.75, az + 0.55], [ax - 1.6, 1.75, az + 0.55]], 0.05, '#2f6f8f', T.lisse), teinter(B(3.2, 1.75, 0.04, '#9fc4d6', ax, 0.9, az - 0.58), '#9fc4d6', T.vitre), bois(B(3.0, 0.05, 0.4, BOIS_CLAIR, ax, 0.48, az - 0.25), BOIS_CLAIR)); for (const s of [-1, 1]) H.D.push(B(0.04, 1.8, 1.1, '#2f6f8f', ax + s * 1.6, 0.9, az - 0.05)); boite(ax - 1.65, az - 0.65, ax + 1.65, az + 0.1); }
    corbeille(xf + 0.45, vcz - 0.9, 0.05); poubelle(vx0 + 0.6, vz0 - 0.5, Math.PI, false, 0, true); /* (contre la façade : la rampe des Mariniers passe à l'ouest, loire.js) */
    // deux voitures sur le parking (avenue : V.parking)
    { const [a, b] = lieux.vie.parking; auto([a[0], a[1], Math.PI / 2, '#d8cfa6', 0.05], [b[0], b[1], -Math.PI / 2, '#6c8f4e', 0.05]); }
    repere('stade', NOMS.stade, 'sport', xf + 2.3, zT - 0.4);
    lieux.vie.stade = { x0, z0, x1, z1, xm, zm, mats, buts, ve, xf, mx0, mz0, mx1, mz1 };
  }

  /* ================================================================ le château d'eau
     Sur la butte au bout de l'avenue : un fût de béton qui s'évase en coupe, 31 m de haut. Un maillage à lui, toujours
     dessiné (on le voit de partout : c'est fait pour) ; à son pied, le local technique et la clôture ; le sentier de
     gravier qui y monte depuis l'avenue. */
  function chateauDeau() {
    const { x, z } = PLAN_S.eau, y0 = Math.min(terrain(x - 4, z - 4), terrain(x + 4, z - 4), terrain(x - 4, z + 4), terrain(x + 4, z + 4)) - 0.6, yS = terrain(x, z);
    const BT = '#dedad0', BT2 = '#cfcabd', G = [], hf = 21;
    G.push(teinter(C(2.5, 3.5, hf + 1.2, 16, BT, x, y0 + (hf + 1.2) / 2, z), BT, T.enduit), teinter(C(7.6, 2.5, 5.2, 16, BT, x, y0 + hf + 1.2 + 2.6, z), BT, T.enduit), teinter(C(7.6, 7.6, 3.6, 16, BT2, x, y0 + hf + 6.4 + 1.8, z), BT2, T.enduit),
      C(7.8, 7.8, 0.3, 16, '#2f6f8f', x, y0 + hf + 8.2, z), C(7.75, 7.75, 0.25, 16, '#b9b4a6', x, y0 + hf + 10.1, z), teinter(C(2.2, 7.6, 1.5, 16, BT2, x, y0 + hf + 10.95, z), BT2, T.enduit), C(1.1, 1.1, 0.8, 10, '#9aa1a8', x, y0 + hf + 12.1, z));
    // la porte au pied, l'échelle à crinoline le long du fût, les antennes et le mât du feu au sommet
    G.push(B(0.2, 2.1, 1.1, '#51565c', x - 3.42, yS + 1.05, z), B(0.5, hf - 1, 0.08, '#8d9196', x + 2.95, y0 + hf / 2 + 2.2, z + 0.2, 0));
    for (const [dx, dz, h] of [[-0.6, 0.3, 3.2], [0.5, -0.4, 2.4], [0.2, 0.6, 1.8]]) G.push(C(0.03, 0.04, h, 5, '#6b6e75', x + dx, y0 + hf + 12.5 + h / 2, z + dz));
    for (const a of [0.6, 2.7, 4.8]) G.push(B(0.3, 1.5, 0.12, '#e9ecef', x + Math.cos(a) * 7.72, y0 + hf + 9.3, z + Math.sin(a) * 7.72, -a + Math.PI / 2));
    const ySommet = y0 + hf + 12.5 + 3.3;
    // le local technique et la clôture de treillis (on ne la franchit pas)
    const lx = x - 5.2, lz = z + 5.4, ly = terrain(lx, lz);
    G.push(teinter(B(3, 2.9, 2.4, '#e9e6de', lx, ly + 1.0, lz), '#e9e6de', T.enduit), B(3.3, 0.16, 2.7, '#51565c', lx, ly + 2.5, lz), B(0.9, 1.9, 0.06, '#3f5a44', lx, ly + 0.95, lz + 1.22));
    const cl = 9.5, pieux = [];
    for (const [a, b, c, d2] of [[-cl, -cl, cl, -cl], [cl, -cl, cl, cl], [-cl, cl, cl, cl], [-cl, -cl, -cl, -1.8], [-cl, 1.8, -cl, cl]]) {
      const n = Math.max(1, Math.round(Math.hypot(c - a, d2 - b) / 2.4));
      for (let k = 0; k < n; k++) { const xa = x + a + (c - a) * k / n, za = z + b + (d2 - b) * k / n, xb = x + a + (c - a) * (k + 1) / n, zb = z + b + (d2 - b) * (k + 1) / n, ya = terrain(xa, za), yb = terrain(xb, zb), ym = Math.max(ya, yb); pieux.push([xa, ya, za]); G.push(teinter(B(Math.abs(xb - xa) + 0.03, 1.7, Math.abs(zb - za) + 0.03, '#5f7a62', (xa + xb) / 2, ym + 0.8, (za + zb) / 2), '#5f7a62', T.lisse)); }
      boite(x + Math.min(a, c) - 0.08, z + Math.min(b, d2) - 0.08, x + Math.max(a, c) + 0.08, z + Math.max(b, d2) + 0.08);
    }
    for (const [px, py, pz] of pieux) G.push(B(0.07, 2.0, 0.07, '#3f5a44', px, py + 0.9, pz));
    for (const s of [-1, 1]) G.push(B(0.1, 2.1, 0.1, '#3f5a44', x - cl, terrain(x - cl, z + s * 1.8) + 1.0, z + s * 1.8));
    // le sentier, du trottoir de l'avenue au portillon : des dalles de gravier posées sur le terrain, mètre par mètre
    {
      const at = new Atelier(), A = [110.5, AZ + AV.demi + 1.75], Bq = [x - cl, z], Cq = [110.6, z], n = 22, pt = t => { const u = 1 - t; return [u * u * A[0] + 2 * u * t * Cq[0] + t * t * Bq[0], u * u * A[1] + 2 * u * t * Cq[1] + t * t * Bq[1]]; };
      let pa = null;
      for (let k = 0; k <= n; k++) {
        const [px, pz] = pt(k / n), [qx, qz] = pt(Math.min(1, (k + 0.5) / n)), [ox, oz] = pt(Math.max(0, (k - 0.5) / n)), tx = qx - ox, tz = qz - oz, l = Math.hypot(tx, tz) || 1, nx = -tz / l * 1.1, nz = tx / l * 1.1;
        const P = [[px + nx, pz + nz], [px - nx, pz - nz]].map(([u, v]) => [u, Math.max(terrain(u, v), 0) + 0.07, v]);
        if (pa) { at.quad(pa[0], pa[1], P[1], P[0], GRAV, T.gravier, [0, 1, 0]); SOLS_S.push([Math.min(pa[0][0], pa[1][0], P[0][0], P[1][0]), Math.min(pa[0][2], pa[1][2], P[0][2], P[1][2]), Math.max(pa[0][0], pa[1][0], P[0][0], P[1][0]), Math.max(pa[0][2], pa[1][2], P[0][2], P[1][2]), 'gravier']); }
        pa = P;
      }
      G.push(...at.geos());
      carte({ t: 'l', pts: Array.from({ length: 9 }, (_, k) => pt(k / 8)), c: '#cfc1a0', w: 2.2 });
    }
    boite(x - 3.4, z - 3.4, x + 3.4, z + 3.4, true); boite(lx - 1.5, lz - 1.2, lx + 1.5, lz + 1.2, true);
    carte({ t: 'o', x, z, r: 3.6, c: '#dedad0', w: 7.2 }, { t: 'o', x, z, r: 7.4, c: '#8f8a80', w: 0.8 });
    repere('eau', NOMS.eau, 'lieu', x - cl - 2, z);
    lieux.eau = { x, z, y: ySommet, base: yS, rayon: 7.6, cloture: cl };
    return G;
  }

  /* ================================================================ ceux qui y vivent (habitants.js : cinq petits quartiers)
     La place et la rue, le stade et l'avenue, la station, le centre de secours, la maison de santé : chacun ses points (dégagés :
     le banc services le vérifie), ses arêtes, ses gens et leurs heures. Les commerces suivent outils.js (HORAIRES, ouvertLe) :
     services-vie.js allume les vitrines aux mêmes heures. */
  function quartiers() {
    const V = lieux.vie, Hh = (h, m = 0) => h * 60 + m, ST = V.stade, SE = V.secours, CI = V.cimetiere, Mz = id => lieux.maisons.find(m => m.id === id);
    const OUVRES = (js, j) => js >= 1 && js <= 5 && !ferie(j), SEMAINE = (js, j) => js !== 0 && !ferie(j), SOIRS = (js, j) => (js === 2 || js === 4 || js === 5) && !ferie(j), MERCREDI = js => js === 3 || js === 6;
    const BOUCHER = (js, j) => js >= 2 && !ferie(j), SAMEDI = js => js === 6;
    const tn = AZ - AV.demi - 0.6, ts = AZ + AV.demi + 0.6, xo = V.trottoir, xe = AX + PLAN_S.rue.demi + 0.6, xy = p => [p[0], p[1]];
    /* -- la place du Marché, la rue des Vendangeurs, le passage */
    const ph = Mz('pharmacie'), po = Mz('poste'), bo = Mz('boucherie'), zp = po.z1 + 2.2, bPl = V.place.bancs, bRue = V.bancsRue;
    const marche = {
      nom: 'marche', x: 66, z: 62, r: 42, loin: 95,
      N: { r0: [xo, 36], r0b: [xo, 52.6], r1: [xo, 65.2], r2: [xo, 93.3], r3: [xo, 119], b1: [xo - 0.3, 66.5], b2: [xo - 0.3, 92], cE: [xe, 52.6], cE2: [55.6, 50.6],
        pl: [56.6, zp], ph: xy(ph.F(2.4, 0.7)), ph2: [ph.F(2.4)[0], zp], bo: V.boucherie, bo2: [V.boucherie[0], zp], po: xy(po.F(0.55, 0.7)), po2: [po.F(0.55)[0], zp], dab: V.dab, dab2: [V.dab[0], zp], bj: V.boiteJaune, bj2: [V.boiteJaune[0], zp],
        q1: [63, zp], q3: [76.6, zp], pE: [86.6, zp], pE2: [86.6, 55.6], pO2: [56.2, 55.6], ps: [75.85, zp], p1: [75.85, 36], p2: [75.85, 26], p3: [75.85, 17.0] },
      A: [['r0', 'r0b'], ['r0b', 'r1'], ['r1', 'r2'], ['r2', 'r3'], ['r1', 'b1'], ['r2', 'b2'], ['r0b', 'cE'], ['cE', 'cE2'], ['cE2', 'pl'], ['pO2', 'pl'], ['pl', 'ph2'], ['ph2', 'ph'], ['ph2', 'q1'], ['q1', 'bo2'], ['bo2', 'bo'], ['bo2', 'ps'], ['ps', 'q3'], ['q3', 'bj2'], ['bj2', 'bj'], ['bj2', 'po2'], ['po2', 'po'], ['po2', 'dab2'], ['dab2', 'dab'], ['dab2', 'pE'], ['pE', 'pE2'], ['ps', 'p1'], ['p1', 'p2'], ['p2', 'p3']],
      gens: [
        // la pharmacienne : elle balaie son seuil avant l'ouverture, se tient sur le pas de sa porte en fin de matinée
        { id: 'helene', chez: 'ph', look: [{ femme: true, tenue: 'chemise', haut: '#f4f6f2', bas: '#2f4f3f', chapeau: null, lunettes: true }, { age: 'adulte', hiver: false }],
          prog: [{ de: Hh(8, 30), a: Hh(8, 58), j: SEMAINE, ou: 'ph', pose: 'balai', cap: 0.4, dire: 'balai' }, { de: Hh(11, 20), a: Hh(11, 50), j: SEMAINE, ou: 'ph', pose: 'debout', cap: 0, dire: 'seuil' }, { de: Hh(16, 30), a: Hh(16, 50), j: SEMAINE, ou: 'ph', pose: 'debout', cap: 0, dire: 'seuil' }] },
        // le boucher : l'ardoise du matin, le pas de la porte entre deux clients
        { id: 'boucher', chez: 'bo', look: [{ tenue: 'chemise', haut: '#f4f2ec', bas: '#2c3038', tablier: '#7a1f26', chapeau: null, barbe: 'moustache' }, { age: 'adulte', hiver: false }],
          prog: [{ de: Hh(7, 30), a: Hh(8, 10), j: BOUCHER, ou: 'bo', pose: 'balai', cap: 0.3, dire: 'balai' }, { de: Hh(9, 50), a: Hh(10, 40), j: BOUCHER, ou: 'bo', pose: 'debout', cap: 0.2, dire: 'seuil' }, { de: Hh(15, 30), a: Hh(16, 10), j: BOUCHER, ou: 'bo', pose: 'debout', cap: -0.2, dire: 'seuil' }, { de: Hh(18), a: Hh(18, 30), j: BOUCHER, ou: 'bo', pose: 'debout', cap: 0, dire: 'soir' }] },
        // Huguette : la pharmacie, le boucher, le banc ; l'après-midi, le banc de la rue
        { id: 'huguette', chez: 'p3', look: [{ femme: true, tenue: 'veste', haut: '#7a4a5a', bas: '#3a3f47', chapeau: 'bonnet', chapeauC: '#d9cdb2' }, { age: 'aine', canne: true }],
          prog: [{ de: Hh(9, 30), a: Hh(9, 50), j: OUVRES, ou: 'ph', pose: 'dedans', dire: 'ordonnance' }, { de: Hh(9, 50), a: Hh(10, 15), j: BOUCHER, ou: 'bo2', pose: 'debout', cap: Math.PI, dire: 'boucher' }, { de: Hh(10, 15), a: Hh(11, 40), j: OUVRES, ou: 'q3', pose: 'assis', banc: bPl[2], dire: 'banc' }, { de: Hh(15), a: Hh(16, 15), ou: 'b2', pose: 'assis', banc: bRue[1], dire: 'banc' }] },
        // la guichetière de l'agence postale : elle relève la boîte jaune, fait une pause devant sa porte
        { id: 'nadine', chez: 'po', look: [{ femme: true, tenue: 'pull', haut: BLEU_P, bas: '#2c3038', chapeau: null, foulard: JAUNE_P }, { age: 'adulte', hiver: false }],
          prog: [{ de: Hh(9, 5), a: Hh(9, 25), j: OUVRES, ou: 'bj', pose: 'courrier', cap: Math.PI, dire: 'levee' }, { de: Hh(15, 30), a: Hh(15, 50), j: OUVRES, ou: 'bj', pose: 'courrier', cap: Math.PI, dire: 'levee' }, { de: Hh(12, 5), a: Hh(12, 30), j: OUVRES, ou: 'po', pose: 'debout', cap: 0, dire: 'seuil' }] },
        // un client au distributeur, puis à la poste
        { id: 'thierry', chez: 'pE2', look: [{ tenue: 'veste', matelasse: true, haut: '#4a5a3a', bas: '#34495e', chapeau: 'casquette', chapeauC: '#3b3b42' }, { age: 'adulte' }],
          prog: [{ de: Hh(10, 10), a: Hh(10, 22), j: SEMAINE, ou: 'dab', pose: 'courrier', cap: Math.PI, dire: 'dab' }, { de: Hh(10, 22), a: Hh(10, 45), j: OUVRES, ou: 'po', pose: 'dedans', dire: 'colis' }, { de: Hh(17, 20), a: Hh(17, 32), ou: 'dab', pose: 'courrier', cap: Math.PI, dire: 'dab' }, { de: Hh(17, 32), a: Hh(18, 10), ou: 'q3', pose: 'assis', banc: bPl[2], dire: 'banc' }] },
      ],
      flaneurs: [{ zone: [xo - 0.25, 36, xo + 0.25, 119], de: Hh(8, 15), a: Hh(18, 50) }, { zone: [xo - 0.25, 36, xo + 0.25, 119], de: Hh(11, 30), a: Hh(14, 15), oa: { age: 'aine' } },
        { zone: [53.5, zp - 0.4, 86.8, zp + 0.4], de: Hh(9), a: Hh(18, 45) }, { zone: [53.5, zp - 0.4, 86.8, zp + 0.4], de: Hh(10), a: Hh(12, 30) }, { zone: [75.6, 16.4, 76.1, 45.6], de: Hh(8, 30), a: Hh(19) }, { zone: [75.6, 16.4, 76.1, 45.6], de: Hh(16), a: Hh(18, 30) }],
      oiseaux: { nid: [61, 44.2, 79, 48.6], perches: [[63, 0.84, 46.4], [76.6, 0.84, 46.4], [62.6, 0.84, 47.45], [79.0, 0.94, 47.95], [80.8, 0.94, 47.95], [64.7, 1.08, po.z1 + 0.45]], n: 6 },
    };
    /* -- l'avenue, le cimetière, la salle des fêtes, le stade */
    const xs = V.salle.porte[0], zs = V.salle.porte[1], terr = [ST.x0 + 3, ST.z0 + 2.5, ST.x1 - 3, ST.z1 - 2.5], MAILLOTS = ['#c8202a', '#c8202a', '#c8202a', '#e0b12a', '#e0b12a', '#e0b12a'];
    const stadeQ = {
      nom: 'stade', x: 56, z: 146, r: 58, loin: 95,
      N: { cO: [xo, ts], cE: [55.5, ts], tN: [55.5, tn], aE: [90, tn], sf: [xs, tn], sf1: [xs, zs], sf2: [xs - 6, zs + 2.4], sP: [12.5, ts], sPO: [5, ts],
        // le cimetière : le portail, l'allée, la croix, deux tombes, le robinet
        ci0: [CI.xp, CI.z0 - 2.2], ci1: [CI.xp, CI.z0 + 1.9], ci2: [CI.xp, 158.9], ci3: [CI.xp, CI.z1 - 3.3], rob: V.robinet, t1: [7.8, 158.9], t1b: [7.8, 151.9], t2: [17.2, 158.9], t2b: [17.2, 160.7],
        // le stade : l'entrée, devant les vestiaires, la buvette, le gradin, les deux passages de la main courante
        e0: [V.entreeStade[0], ts], e1: [V.entreeStade[0], 147.3], ve: [ST.xf + 1.0, ST.zm - 5.0], bu: V.buvette, g0: [ST.mx0 - 0.4, ST.zm - 4.3], g1: [ST.mx0 + 1.0, ST.zm - 4.3], g2: [ST.mx0 - 2.4, ST.zm - 4.3], gr: [ST.mx0 - 2.25, ST.zm], tch: [ST.xm - 7, ST.mz0 + 1.5] },
      A: [['cO', 'sP'], ['sP', 'sPO'], ['cO', 'e0'], ['e0', 'cE'], ['cE', 'tN'], ['tN', 'aE'], ['aE', 'sf'], ['sf', 'sf1'], ['sf1', 'sf2'], ['sP', 'ci0'], ['ci0', 'ci1'], ['ci1', 'ci2'], ['ci2', 'ci3'], ['ci1', 'rob'], ['ci2', 't1'], ['t1', 't1b'], ['ci2', 't2'], ['t2', 't2b'],
        ['e0', 'e1'], ['e1', 've'], ['ve', 'g2'], ['g2', 'g0'], ['g0', 'g1'], ['g2', 'gr'], ['gr', 'bu'], ['g1', 'tch']],
      gens: [
        // au cimetière : Suzanne remplit l'arrosoir, nettoie la tombe, s'y recueille ; un vieux monsieur l'après-midi
        { id: 'suzanne', chez: 'sPO', look: [{ femme: true, tenue: 'veste', haut: '#3b3b42', bas: '#2c3038', chapeau: null, foulard: '#8e3a6a' }, { age: 'aine' }],
          prog: [{ de: Hh(9, 45), a: Hh(10), ou: 'rob', pose: 'debout', cap: Math.PI / 2, dire: 'eau' }, { de: Hh(10), a: Hh(10, 40), ou: 't1b', pose: 'frotte', cap: -Math.PI / 2, dire: 'tombe' }, { de: Hh(10, 40), a: Hh(11, 5), ou: 't1b', pose: 'debout', cap: -Math.PI / 2, dire: 'recueil' }] },
        { id: 'firmin', chez: 'sPO', look: [{ tenue: 'veste', haut: '#4a4036', bas: '#3b3b42', chapeau: 'feutre', chapeauC: '#3b3b42', barbe: false }, { age: 'aine', canne: true }],
          prog: [{ de: Hh(15, 10), a: Hh(15, 50), ou: 't2b', pose: 'debout', cap: Math.PI / 2, dire: 'recueil' }] },
        // la salle des fêtes : Monique, du comité, balaie le parvis, rentre des cartons de décorations, prend l'air
        { id: 'monique', chez: 'sf1', look: [{ femme: true, tenue: 'pull', haut: '#8e3a6a', bas: '#3a3f47', tablier: '#d9cdb2', chapeau: null, lunettes: true }, { age: 'aine', hiver: false }],
          prog: [{ de: Hh(9), a: Hh(9, 50), j: SEMAINE, ou: 'sf1', pose: 'balai', cap: 0.3, dire: 'balai' }, { de: Hh(10), a: Hh(11, 30), j: SEMAINE, ou: 'sf1', pose: 'navette', vers: 'sf2', porte: 'carton', entre: true, dire: 'cartons' }, { de: Hh(16), a: Hh(17), ou: 'sf1', pose: 'debout', cap: 0.2, dire: 'seuil' }] },
        // au stade : l'entraîneur au bord du terrain les soirs d'entraînement et le mercredi, la buvette le samedi
        { id: 'coach', chez: 've', look: [{ tenue: 'veste', matelasse: true, haut: '#1f5a3a', bas: '#1d1d1f', chapeau: 'bonnet', chapeauC: '#1f5a3a' }, { age: 'adulte', hiver: false }],
          prog: [{ de: Hh(17, 50), a: Hh(19, 45), j: SOIRS, ou: 'tch', pose: 'debout', cap: 2.6, dire: 'entrainement' }, { de: Hh(14, 20), a: Hh(16, 10), j: MERCREDI, ou: 'tch', pose: 'debout', cap: 2.6, dire: 'entrainement' }] },
        { id: 'josiane', chez: 've', look: [{ femme: true, tenue: 'pull', haut: '#1f5a3a', bas: '#3a3f47', tablier: '#f4f2ec', chapeau: null }, { age: 'aine', hiver: false }],
          prog: [{ de: Hh(14), a: Hh(16, 20), j: MERCREDI, ou: 'bu', pose: 'debout', cap: Math.PI / 2, dire: 'buvette' }, { de: Hh(18), a: Hh(19, 40), j: SOIRS, ou: 'gr', pose: 'assis', banc: V.gradin, dire: 'gradin' }] },
      ],
      // ceux qui passent ; les joueurs (ballon : services-vie.js leur donne le ballon à suivre), les soirs d'entraînement et le
      // mercredi après-midi
      flaneurs: [{ zone: [6, ts - 0.2, 92, ts + 0.2], de: Hh(8, 40), a: Hh(19, 20) }, { zone: [60, tn - 0.2, 102, tn + 0.2], de: Hh(10), a: Hh(18, 10), oa: { age: 'aine' } },
        ...MAILLOTS.map((c, i) => ({ zone: terr, de: Hh(18), a: Hh(19, 40), j: SOIRS, allure: 2.9 + 0.25 * (i % 3), ballon: true, id: 'joueur', look: { tenue: 'pull', haut: c, bas: '#1d1d1f', chapeau: null }, oa: { age: 'jeune', hiver: false } })),
        ...MAILLOTS.slice(1, 5).map((c, i) => ({ zone: terr, de: Hh(14, 30), a: Hh(16), j: MERCREDI, allure: 2.2 + 0.2 * i, ballon: true, id: 'joueur', look: { tenue: 'pull', haut: c, bas: '#1d1d1f', chapeau: null }, oa: { age: 9 + i, hiver: false } }))],
    };
    /* -- la station et le garage (les points dans leur repère : p) */
    const p = R_STATION.p, dBo = V.boutique, auVol = k => [garees[k][0], garees[k][1]], O = -Math.PI / 2; // (O : tourné vers l'ouest, la rocade)
    const stationQ = {
      nom: 'station', x: 194, z: 36, r: 26, loin: 95,
      N: { bo: dBo, bo2: p(25.3, 124.2), pp: V.pompe, pp1: p(18.9, 124.2), pp3: p(18.9, 127.75), ca: V.capot, ca2: p(37.7, 124.0), pn: p(32.6, 122.9), s0: p(31.6, 131.8), t0: [V.rocade.xe, 43], t1: [V.rocade.xe, 66], d0: [203, 14.5], d1: [197.4, 14.5] },
      A: [['bo', 'bo2'], ['bo2', 'pp1'], ['pp1', 'pp3'], ['pp3', 'pp'], ['bo2', 'pn'], ['pn', 'ca2'], ['ca2', 'ca'], ['bo2', 's0'], ['s0', 't0'], ['t0', 't1'], ['d0', 'd1'], ['d1', 'pp1']],
      gens: [
        // le garagiste et son apprenti : le capot de la voiture de l'atelier, les pièces, la pause sur le seuil
        { id: 'bellanger', chez: 'bo', look: [{ tenue: 'salopette', haut: '#2f4a6b', bas: '#2f4a6b', chaussures: '#1d1d1f', chapeau: 'casquette', chapeauC: '#23272e', barbe: 'moustache' }, { age: 'adulte', hiver: false }],
          prog: [{ de: Hh(8, 10), a: Hh(12), j: OUVRES, ou: 'ca', pose: 'frotte', cap: -O, voiture: auVol(0), dire: 'capot' }, { de: Hh(14), a: Hh(17, 40), j: OUVRES, ou: 'ca', pose: 'frotte', cap: -O, voiture: auVol(0), dire: 'capot' }, { de: Hh(8, 30), a: Hh(12), j: SAMEDI, ou: 'ca2', pose: 'debout', cap: O, dire: 'samedi' }] },
        { id: 'enzo', chez: 'bo', look: [{ tenue: 'salopette', haut: '#2f4a6b', bas: '#2f4a6b', chaussures: '#1d1d1f', chapeau: null }, { age: 'jeune', hiver: false }],
          prog: [{ de: Hh(8, 20), a: Hh(11, 50), j: OUVRES, ou: 'ca2', pose: 'navette', vers: 'bo', porte: 'carton', dire: 'pieces' }, { de: Hh(14, 10), a: Hh(17, 30), j: OUVRES, ou: 'ca2', pose: 'balai', cap: O + 0.3, dire: 'balai' }] },
        // le pompiste : il fait la boutique, sort nettoyer la piste ; une cliente fait le plein
        { id: 'pompiste', chez: 'bo', look: [{ tenue: 'gilet', haut: BLEU_ST, bas: '#2c3038', chapeau: 'casquette', chapeauC: BLEU_ST }, { age: 'jeune', hiver: false }],
          prog: [{ de: Hh(7, 10), a: Hh(7, 50), ou: 'bo2', pose: 'balai', cap: O + 0.2, dire: 'balai' }, { de: Hh(10, 30), a: Hh(11), ou: 'bo', pose: 'debout', cap: O, dire: 'seuil' }, { de: Hh(15, 15), a: Hh(15, 45), ou: 'bo', pose: 'debout', cap: O, dire: 'seuil' }] },
        { id: 'cliente', chez: 'bo', look: [{ femme: true, tenue: 'veste', matelasse: true, haut: '#8e2a3b', bas: '#2c3e50' }, { age: 'adulte' }],
          prog: [[Hh(8, 40), Hh(9, 30)], [Hh(12, 10), Hh(13)], [Hh(17, 10), Hh(18)]].map(([de, a]) => ({ de, a, ou: 'pp', pose: 'frotte', cap: O, voiture: auVol(3), dire: 'plein' })) },
      ],
      flaneurs: [{ zone: [V.rocade.xe - 0.15, 42.5, V.rocade.xe + 0.15, 66.5], de: Hh(9), a: Hh(18, 30) }],
    };
    /* -- le centre de secours */
    const q = SE.p;
    const secoursQ = {
      nom: 'secours', x: 192, z: 78, r: 26, loin: 95,
      N: { se1: q(SE.cx - 4.6, SE.zA + 5.2), se2: q(SE.cx + 4.4, SE.zA + 5.4), se3: q(SE.cx + 4.4, SE.zA + 0.6), se4: q(SE.cx - 2.3, SE.zA + 5.0), se5: q(SE.cx + 4.6, SE.zF - 1.2), se6: q(SE.cx - 4.6, SE.zA + 0.6), t0: [V.rocade.xo, 66.5], t1: [V.rocade.xo, 103] },
      A: [['se1', 'se4'], ['se1', 'se6'], ['se6', 'se3'], ['se3', 'se2'], ['se2', 'se5'], ['t0', 't1']],
      gens: [
        // l'un passe le balai sur l'aire, l'autre vérifie le camion ; le soir, la causette
        { id: 'adjudant', chez: 'se5', look: [{ tenue: 'veste', haut: '#1f2a44', col: ROUGE, bas: '#1f2a44', chaussures: '#1b1b1b', chapeau: null, barbe: false }, { age: 'adulte', hiver: false }],
          prog: [{ de: Hh(8), a: Hh(9, 30), ou: 'se4', pose: 'debout', cap: Math.PI, dire: 'camion' }, { de: Hh(14), a: Hh(15), ou: 'se4', pose: 'debout', cap: Math.PI, dire: 'camion' }, { de: Hh(17, 30), a: Hh(18, 15), ou: 'se2', pose: 'cause', avec: 'sapeur', dire: 'cause' }] },
        { id: 'sapeur', chez: 'se5', look: [{ femme: true, tenue: 'veste', haut: '#1f2a44', col: ROUGE, bas: '#1f2a44', chaussures: '#1b1b1b', chapeau: null }, { age: 'jeune', hiver: false }],
          prog: [{ de: Hh(9), a: Hh(10, 40), ou: 'se1', pose: 'balai', cap: 1.8, dire: 'balai' }, { de: Hh(15, 30), a: Hh(16, 30), ou: 'se1', pose: 'balai', cap: 1.8, dire: 'balai' }, { de: Hh(17, 30), a: Hh(18, 15), ou: 'se3', pose: 'cause', avec: 'adjudant', dire: 'cause' }] },
      ],
      flaneurs: [{ zone: [V.rocade.xo - 0.15, 66.5, V.rocade.xo + 0.15, 103], de: Hh(8, 50), a: Hh(18, 40) }],
    };
    /* -- la maison de santé */
    const SA = V.sante, [sx, sz] = SA.porte, za = SA.zF - 2.35;
    const santeQ = {
      nom: 'sante', x: 65, z: -113, r: 14, loin: 92,
      N: { ms: [sx, sz], ms1: [sx, za], bn: [59.8, za - 0.1], au: [62.65, za - 0.15], k1: [70.4, za], t0: [72.1, za], t1: [72.1, -120.9], t2: [74.6, -120.9] },
      A: [['ms', 'ms1'], ['ms1', 'au'], ['au', 'bn'], ['ms1', 'k1'], ['k1', 't0'], ['t0', 't1'], ['t1', 't2']],
      gens: [
        // le docteur : il sort prendre l'air à midi sur le banc du parvis, une minute sur le seuil l'après-midi
        { id: 'docteur', chez: 'ms', look: [{ tenue: 'veste', haut: '#3f5a6a', col: '#f4f2ec', bas: '#2c3038', chapeau: null, lunettes: true, barbe: 'courte' }, { age: 'adulte', hiver: false }],
          prog: [{ de: Hh(12, 35), a: Hh(13, 25), j: OUVRES, ou: 'bn', pose: 'assis', banc: SA.banc, dire: 'pause' }, { de: Hh(16, 5), a: Hh(16, 20), j: OUVRES, ou: 'ms', pose: 'debout', cap: Math.PI, dire: 'seuil' }] },
        // l'infirmier : il charge sa voiture avant sa tournée ; une patiente attend son tour dehors
        { id: 'yannick', chez: 'ms', look: [{ tenue: 'veste', matelasse: true, haut: '#2f6f8f', bas: '#2c3038', chapeau: null, barbe: false }, { age: 'jeune', hiver: false }],
          prog: [{ de: Hh(8, 35), a: Hh(9, 20), j: SEMAINE, ou: 'ms', pose: 'navette', vers: 'au', porte: 'carton', aller: true, voiture: auVol(garees.length - 1), dire: 'tournee' }, { de: Hh(17, 30), a: Hh(18), j: SEMAINE, ou: 'au', pose: 'frotte', cap: 0.6, voiture: auVol(garees.length - 1), dire: 'voiture' }] },
        { id: 'aurelie', chez: 't2', look: [{ femme: true, tenue: 'veste', haut: '#5f8a87', bas: '#34495e', chapeau: 'bonnet', chapeauC: '#d8a02a' }, { age: 'adulte' }],
          prog: [{ de: Hh(9, 40), a: Hh(10, 15), j: OUVRES, ou: 'bn', pose: 'assis', banc: SA.banc, dire: 'attente' }, { de: Hh(10, 15), a: Hh(10, 45), j: OUVRES, ou: 'ms', pose: 'dedans', dire: 'attente' }, { de: Hh(15), a: Hh(15, 40), j: OUVRES, ou: 'bn', pose: 'assis', banc: SA.banc, dire: 'attente' }] },
      ],
      flaneurs: [],
    };
    lieux.quartiers = [marche, stadeQ, stationQ, secoursQ, santeQ];
    lieux.entrainement = { soirs: SOIRS, mercredi: MERCREDI, de: Hh(18), a: Hh(19, 40), de2: Hh(14, 30), a2: Hh(16) };
  }
}
