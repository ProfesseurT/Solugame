// Les visiteurs des portes ouvertes (mission 4, le jour J ; Teddy, 28/11/2026 : « le jour de la porte ouverte, il faut
// que l'ordinateur du bureau soit mis quelque part au niveau du parvis pour gérer la caisse [...] sur une dizaine de
// clients [...] ensuite, c'est son employé qui viendra la remplacer. Et toi, le joueur, tu iras faire déguster ton vin à
// différents invités »). Ils arrivent au domaine en voiture (elle apparaît garée sur une place du parking quand on ne la
// regarde pas) ou à pied par l'allée, passent le portail, flânent dans la cour, regardent le vieux chêne, goûtent au bar
// de dégustation (ils y restent un moment), se servent au buffet (une assiette à la main) et vont s'asseoir aux tables
// nappées pour manger, parler, trinquer, font la queue à la caisse et repartent. Des couples, des amis, des familles avec
// leurs enfants, de tous âges et de toutes apparences (perso.js : tirerApparence, en hiver). La soirée (Teddy,
// 28/11/2026 : « des gens qui s'installent à table et d'autres qui dansent quand la soirée commence à arriver ») : à la
// tombée de la nuit (PORTES.soiree), les guirlandes s'allument, la sono passe au bal (audio.js), on danse sur la piste, à
// deux en se tenant les mains, entre amis, les enfants qui sautent ; d'autres regardent et tapent dans leurs mains ; plus
// de monde à table. À la fermeture (PORTES.fermeture), la musique s'arrête, ils disent au revoir, rejoignent leur voiture
// qui repart par l'allée, phares allumés ; poussée par un choc (chocs.js), ils vont à elle là où elle est, elle repart de
// là si elle peut rejoindre l'allée, sinon elle disparaît hors de la vue avec eux. L'implantation : monde.js, lieux.portesOuvertes (la caisse et sa file, le bar,
// le buffet, les tables, la piste, la sono, l'entrée, le parking des visiteurs, les guirlandes allumées).
// L'interface avec la mission (mission4.js) :
// - ouvrir(plein) : les portes ouvrent (10 h), les visiteurs commencent à arriver (plein : la cour déjà remplie, derrière
//   un fondu : une partie reprise) ; fermer() : c'est fini, ils repartent tous ; la nuit, plus personne ;
// - ouvrirCaisse() : la file de la caisse se forme ; les dix clients de PORTES.clients s'y présentent dans l'ordre, chacun
//   à son apparence (fem, coul) et avec les siens (un couple, une famille) ; comptoir : le visiteur arrivé devant la caisse
//   (sa fiche : comptoir.def), ou null ; il dit bonjour ; servi(ticket) : son ticket est fait, il s'en va avec ses achats
//   (un sac, un coffret ou des cartons), le suivant avance ;
// - releve() : Marc tient la caisse (mission4.js le mène) ; des visiteurs passent chez lui, attendent quelques secondes et
//   repartent servis, chacun son ticket (mission4.js : ticketMarc) ; nServis repart de zéro ;
// - les invités (Teddy, 28/11/2026 : ceux qui avaient promis de venir goûter : Clémence, Gilles, Hugues Ravenel) : chacun à
//   son heure, une fois, à l'apparence de son personnage ailleurs dans le jeu (main.js : c.invites) ; au bar d'abord, puis
//   au buffet, à table ; une réplique (sous-titrée à leur nom) en arrivant, quand on passe près d'eux, quand on leur sert
//   un verre ; Clémence repart avant son service du soir ; ailleurs(id) : il est ici (restaurateurs.js : pas devant son
//   restaurant en même temps) ;
// - le buffet : personne n'y va tant que les plateaux de Clémence n'y sont pas (mission4.js : plateaux) ;
// - candidats(f) : ceux qu'on peut servir (verres.js : f(personne, portée)), au bar de dégustation ou assis à table, et ceux
//   qui boivent le verre qu'on leur a servi ; nServis : combien ont eu leur verre (depuis la relève) ; jamais un enfant ;
// - soiree : la soirée a commencé (on danse) ; dansable(x, z) : on peut danser là (main.js : « Danser ») ; battement : où en
//   est la musique, en temps (anim.js : poseDanse) ;
// - maj(dt, E) à chaque image (main.js : bourg ; E = { t, minutes, ego, joueur, aPied, danger, pousser, voitures }) ;
//   taches(t, vu) : leurs ombres de contact, et celles de leurs voitures ; positions(f) : où ils sont (f(x, z, r)).
// Légèreté : rien de calculé tant que les portes ne sont pas ouvertes (et qu'il ne reste personne) ; les personnages créés
// en étapes (perso.js : persoPas, une étape par image) quand la caméra approche de la cour ; animés de près, une image sur
// deux ou trois plus loin, figés au loin ; une grille de marche de la cour (les boîtes du décor) et un champ de distance
// par endroit où l'on va, calculés une fois (par tranches, un à la fois) ; les assiettes des tables en une instance (un
// appel de dessin), envoyées seulement quand quelqu'un s'assoit ou se lève ; pas d'allocation par image.
import * as THREE from 'three';
import { persoPas, tirerApparence, OS } from './perso.js';
import { Pieton } from './pieton.js';
import { voiture, electrique } from './engins.js';
import { pileCartons } from './gestes.js';
import { B, C, S as SPH, fusion, MAT, UNI } from './modeles.js';
import { son } from './audio.js';
import { PORTES as P, PORTES_VISITEURS as TX, VISITEURS_VOITURE } from './textes.js';
import { hasard, borne, heureDe, angle, lisse } from './outils.js';
import { sol } from './relief.js';

const CHENE = { x: -99.5, z: -46.5 };    // l'arbre centenaire au milieu de la cour (monde.js)
const SORTIE = { x: -90.6, z: 2.5 };     // l'allée du domaine, au bord de la départementale : qui vient et repart à pied
const LOIN = { x: -114, z: 4.2 };        // puis le long de la départementale, sur le bas-côté (hors du chemin des voitures qui repartent)
const ARRIVEES = [[-90.3, -19], [-89.5, -12], [-90.9, -5], [-90.6, 2.5]]; // où apparaît qui vient à pied (du plus proche du portail au plus loin)
const COUR = { x: -92, z: -45 };         // le milieu de la cour (distances de la caméra, du son)
const GRILLE = { x0: -117, z0: -67, x1: -73, z1: 6, pas: 0.4, marge: 0.3 }; // la grille de marche : la cour, l'allée, le parking
const POP = 20, POP_SOIR = 26;           // une vingtaine de visiteurs à la fois, au plus ; un peu plus pour la soirée
const FIGE = 160;                        // plus loin (la caméra, du milieu de la cour), tout s'arrête : de si loin, on ne les voit pas
const CREER = 230;                       // les personnages sont créés quand la caméra est à moins de 230 m de la cour
const PRES = 25, MOYEN = 60;             // animés à chaque image de près, une image sur deux, puis sur trois
const ADULTE_R = 0.34, ENFANT_R = 0.26;
const PORT = [0, 0.95, 0.36];            // les cartons dans les bras (gestes.js : PORT)
// les tables nappées (monde.js : decorPortes) : trois places par banc, le dessus du banc et celui de la table (y du monde),
// où l'on se tient derrière le banc avant de s'asseoir (à 1,3 m du milieu de la table)
const BANC = { places: [-0.58, 0, 0.58], z: 0.72, derriere: 1.3, assise: 0.4925, plateau: 0.784, assiette: 0.5 };
// la piste de danse : quatre endroits sur deux rangs, un groupe chacun ; autour, où l'on regarde danser
const BPM = 128;                         // le bal de la soirée (audio.js : BAL), quand on ne l'entend pas
// les modes d'un visiteur (en plus de marcher ou d'attendre) : s'asseoir, assis, se lever, danser ; ce qu'il fait en arrivant
const ASSOIT = 1, ASSIS = 2, LEVE = 3, DANSE = 4, AU_SIEGE = 1, A_DANSER = 2;
// les styles de danse (anim.js : poseDanse) : se balancer, pas, bras en l'air, en couple, taper dans ses mains, sauter
const BALANCE = 0, PAS = 1, BRAS = 2, COUPLE = 3, MAINS = 4, SAUT = 5;
// les groupes de visiteurs, en plus des dix clients : adultes, enfants
const GROUPES = [[2, 0], [2, 2], [1, 0], [3, 0], [2, 0], [1, 1], [2, 0], [1, 0], [2, 0]];
// qui accompagne chaque client (PORTES.clients, id) : 'f' une femme, 'h' un homme, un nombre : un enfant de cet âge
const AVEC = { robin: ['f'], diallo: ['f', 5, 8], karim: ['f'] };
// les couleurs des vêtements (sous le manteau ou la doudoune que tire tirerApparence)
const HAUTS = ['#c0392b', '#2e86de', '#27ae60', '#8e44ad', '#f39c12', '#16a085', '#d35400', '#7f8c8d', '#e84393', '#34495e', '#f1ece2'];
const BAS = ['#2c3e50', '#34495e', '#5d4037', '#455a64', '#1e272e', '#6d4c41', '#8a7f6a'];
const DOUDOUNES = ['#e74c3c', '#f1c40f', '#3498db', '#e84393', '#1abc9c', '#9b59b6', '#ff7f50', '#27ae60', '#5dade2', '#ff6fa8'];
const LAINES = ['#f1c40f', '#e74c3c', '#ecf0f1', '#9b59b6', '#3498db', '#e84393', '#27ae60', '#ff7f50'];
// les voitures des visiteurs : les couleurs des voitures qui roulent déjà (main.js : la départementale ; village.js : la
// route du château) : leur modèle qui roule (roues à part, phares) est déjà construit, rien à fabriquer en cours de partie
const COULEURS = ['#d64541', '#3867a8', '#f2efe6', '#4f6272', '#6c8f4e', '#c9a23a'];
const VINS = new Set(P.produits.filter(p => ['rouges', 'blancs', 'bulles'].includes(p.famille)).map(p => p.id));
// ce qu'on dit sans parler du buffet (les plateaux pas encore là)
const TABLE_SANS = TX.table.filter(t => !t.includes('Clémence')), VERRE_SANS = TX.verre.filter(t => !t.includes('buffet'));
// Ceux qui avaient promis de venir goûter (textes.js : PORTES_VISITEURS.invites) : l'après-midi du jour J, l'heure où ils
// arrivent (Gilles, puis Hugues Ravenel ; Clémence entre ses deux services, en fin d'après-midi) et celle où ils repartent
// au plus tard (Clémence : son service du soir). Le temps qui saute à la soirée (mission4.js : la fin de l'après-midi) :
// ceux dont c'est l'heure sont déjà là (remplir). Une visite chacun, de cinq activités (le bar d'abord).
const INVITES = [
  { id: 'gilles', h0: 14 * 60, h1: 20 * 60 },
  { id: 'hugues', h0: 15 * 60, h1: 20 * 60 + 30 },
  { id: 'clemence', h0: 16 * 60 + 30, h1: 19 * 60 + 20 },
];
const PROGRAMME_INVITE = 5;
// le chemin des voitures qui repartent : le milieu de l'allée, la file de la départementale vers l'ouest (vehicules.js : zVoie)
const ALLEE_X = -90.6, VOIE_Z = 8.3, VIRAGE = 5.6;
const V = new THREE.Vector3(), VU = new THREE.Vector3(), M4 = new THREE.Matrix4(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0), SONDE = { x: 0, z: 0 };

// L'implantation des portes ouvertes (monde.js) : lieux.portes, ou l'objet de lieux qui a la caisse, le bar et le buffet
// (le nom peut changer : lieux.portes sert aussi aux portes des boutiques des clients)
function implantation(L) {
  if (L.portes && L.portes.caisse && L.portes.bar) return L.portes;
  for (const k in L) { const o = L[k]; if (o && typeof o === 'object' && o.caisse && o.bar && o.buffet && o.parking) return o; }
  return null;
}

/* ---------------------------------------------------------------- les achats qu'on emporte, l'assiette du buffet
   Le sac de papier kraft et le coffret de Noël sont tenus dans la main droite (enfants de l'os de la main, comme la
   cigarette de perso.js : ils suivent le bras qui balance) ; les cartons (six bouteilles ou plus), dans les bras (anim.js :
   p.porte, comme la pile de gestes.js). L'assiette du buffet, à plat devant soi, la main gauche dessous (anim.js :
   p.saisir) ; posée sur la table, c'est une instance des assiettes (couverts). Géométries partagées, créées au premier
   besoin. */
let geoSac = null, geoCoffret = null, geoAssiette = null;
function sac() {
  return geoSac || (geoSac = fusion([B(0.11, 0.3, 0.25, '#b98a55', 0, -0.3, 0.02), B(0.112, 0.014, 0.252, '#a07444', 0, -0.158, 0.02),
    B(0.012, 0.07, 0.012, '#7a5530', 0, -0.12, 0.08), B(0.012, 0.07, 0.012, '#7a5530', 0, -0.12, -0.04), B(0.112, 0.07, 0.09, '#7a2233', 0, -0.3, 0.02)]));
}
function coffret() {
  return geoCoffret || (geoCoffret = fusion([B(0.12, 0.34, 0.27, '#5e2530', 0, -0.33, 0.02), B(0.122, 0.035, 0.272, '#c9a55a', 0, -0.25, 0.02),
    B(0.03, 0.08, 0.03, '#c9a55a', 0, -0.12, 0.02), B(0.06, 0.012, 0.012, '#c9a55a', 0, -0.155, 0.02)]));
}
// une assiette garnie (les plateaux de Clémence : une fouée, un toast de rillettes, un chèvre, du raisin), sa fourchette
function assiette() {
  return geoAssiette || (geoAssiette = fusion([C(0.115, 0.095, 0.016, 12, '#f7f5ef', 0, 0.008, 0), SPH(0.032, '#e2b46a', 0.035, 0.026, 0.025, 1, 0.45, 1),
    B(0.06, 0.016, 0.04, '#d9a55a', -0.04, 0.024, 0.0, 0.4), B(0.045, 0.01, 0.03, '#b07a4f', -0.04, 0.035, 0.0, 0.4), C(0.024, 0.024, 0.026, 8, '#f4efe0', 0.0, 0.03, -0.05),
    SPH(0.012, '#5b2a4a', 0.04, 0.028, -0.035), SPH(0.012, '#5b2a4a', 0.055, 0.028, -0.025), B(0.012, 0.005, 0.15, '#b8bcc2', 0.105, 0.006, 0.01)]));
}

/* ---------------------------------------------------------------- la grille de marche de la cour
   La cour, l'allée et le parking en cases de 40 cm ; ce qui arrête (les boîtes du décor : murs, murets, le chêne, les
   tables de l'événement, sauf les voitures des visiteurs) grossi d'un peu moins que la largeur d'une personne. Pour chaque
   endroit où l'on va (une place au bar, la file, une voiture...), un champ de distance (Dijkstra, huit voisins, sans couper
   les coins), calculé une fois : on y marche en descendant le champ, en visant deux mètres devant. Rien d'écrit en dur :
   une table déplacée, le chemin suit. */
class Grille {
  constructor(col, exclues) {
    const G = GRILLE, p = G.pas;
    this.x0 = G.x0; this.z0 = G.z0; this.p = p; this.nx = Math.ceil((G.x1 - G.x0) / p); this.nz = Math.ceil((G.z1 - G.z0) / p);
    this.n = this.nx * this.nz; this.b = new Uint8Array(this.n);
    const vues = new Set();
    for (let ix = Math.floor(G.x0 / 8); ix <= Math.floor(G.x1 / 8); ix++) for (let iz = Math.floor(G.z0 / 8); iz <= Math.floor(G.z1 / 8); iz++) {
      const l = col.cases.get(col.cle(ix, iz));
      if (l) for (const b of l) if (!vues.has(b)) { vues.add(b); if (!b.fantome && !exclues.has(b)) this.marquer(b, G.marge); }
    }
    // (le tas de la recherche : gardé d'un champ à l'autre)
    this.tasK = new Int32Array(this.n * 6); this.tasD = new Uint16Array(this.n * 6);
  }
  marquer(b, m) {
    const p = this.p, i0 = Math.max(0, Math.floor((b.x0 - m - this.x0) / p)), i1 = Math.min(this.nx - 1, Math.floor((b.x1 + m - this.x0) / p));
    const j0 = Math.max(0, Math.floor((b.z0 - m - this.z0) / p)), j1 = Math.min(this.nz - 1, Math.floor((b.z1 + m - this.z0) / p));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const cx = this.x0 + (i + 0.5) * p, cz = this.z0 + (j + 0.5) * p;
      let dedans;
      if (b.o) { const o = b.o, dx = cx - o.cx, dz = cz - o.cz; dedans = Math.abs(dx * o.co - dz * o.si) < o.hw + m && Math.abs(dx * o.si + dz * o.co) < o.hd + m; }
      else dedans = cx > b.x0 - m && cx < b.x1 + m && cz > b.z0 - m && cz < b.z1 + m;
      if (dedans) this.b[j * this.nx + i] = 1;
    }
  }
  case(x, z) { const i = Math.floor((x - this.x0) / this.p), j = Math.floor((z - this.z0) / this.p); return i < 0 || j < 0 || i >= this.nx || j >= this.nz ? -1 : j * this.nx + i; }
  libre(k) { return k >= 0 && this.b[k] === 0; }
  cx(k) { return this.x0 + (k % this.nx + 0.5) * this.p; }
  cz(k) { return this.z0 + (Math.floor(k / this.nx) + 0.5) * this.p; }
  // la case libre la plus proche de (x, z), en anneaux jusqu'à 2,4 m : son numéro, ou -1
  proche(x, z) {
    const i0 = Math.floor((x - this.x0) / this.p), j0 = Math.floor((z - this.z0) / this.p);
    for (let r = 0; r < 7; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
      if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
      const i = i0 + di, j = j0 + dj;
      if (i >= 0 && j >= 0 && i < this.nx && j < this.nz && this.b[j * this.nx + i] === 0) return j * this.nx + i;
    }
    return -1;
  }
  // Le champ de distance jusqu'à la case k0 (2 par pas droit, 3 en diagonale), calculé par tranches : lancer, puis
  // avancer(C, n) à chaque image (n cases de plus) jusqu'à ce qu'il rende vrai. Toute la cour d'un coup coûte 1,5 à
  // 2,5 ms (6 à 10 ms au processeur ralenti quatre fois) : par tranches de 2 500 cases, 0,3 ms par image. Un seul à la fois
  // (le tas est celui de la grille).
  lancer(k0) {
    const f = new Uint16Array(this.n).fill(65535);
    f[k0] = 0; this.tasK[0] = k0; this.tasD[0] = 0;
    return { f, m: 1 };
  }
  avancer(C, budget) {
    const nx = this.nx, nz = this.nz, b = this.b, f = C.f, K = this.tasK, D = this.tasD, max = K.length;
    let m = C.m;
    while (m > 0 && budget-- > 0) {
      const k = K[0], d = D[0], lk = K[--m], ld = D[m];
      let i = 0;
      for (;;) { let c = 2 * i + 1; if (c >= m) break; if (c + 1 < m && D[c + 1] < D[c]) c++; if (D[c] >= ld) break; K[i] = K[c]; D[i] = D[c]; i = c; }
      K[i] = lk; D[i] = ld;
      if (d > f[k]) continue;
      const ci = k % nx, cj = (k - ci) / nx;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue;
        const i2 = ci + di, j2 = cj + dj;
        if (i2 < 0 || j2 < 0 || i2 >= nx || j2 >= nz) continue;
        const k2 = j2 * nx + i2;
        if (b[k2]) continue;
        if (di && dj && (b[cj * nx + i2] || b[j2 * nx + ci])) continue; // (sans couper les coins)
        const d2 = d + (di && dj ? 3 : 2);
        if (d2 < f[k2] && m < max) {
          f[k2] = d2;
          let j = m++;
          while (j > 0) { const pa = (j - 1) >> 1; if (D[pa] <= d2) break; K[j] = K[pa]; D[j] = D[pa]; j = pa; }
          K[j] = k2; D[j] = d2;
        }
      }
    }
    C.m = m;
    return m === 0;
  }
  // tout d'un coup (essais)
  champ(k0) { const C = this.lancer(k0); this.avancer(C, 1e9); return C.f; }
  // la case voisine qui descend le plus le champ f (k si aucune ne descend)
  descente(k, f) {
    const nx = this.nx, ci = k % nx, cj = (k - ci) / nx, b = this.b;
    let best = k, bv = f[k];
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue;
      const i2 = ci + di, j2 = cj + dj;
      if (i2 < 0 || j2 < 0 || i2 >= nx || j2 >= this.nz) continue;
      const k2 = j2 * nx + i2;
      if (b[k2] || (di && dj && (b[cj * nx + i2] || b[j2 * nx + ci]))) continue;
      if (f[k2] < bv) { bv = f[k2]; best = k2; }
    }
    return best;
  }
}

/* ---------------------------------------------------------------- les visiteurs */
export class Visiteurs {
  // c : { jeu, scene, camera, col, hud, son, lieux }
  constructor(c) {
    this.c = c;
    this.actif = false;     // les portes sont ouvertes (des visiteurs dans la cour)
    this.comptoir = null;   // le visiteur devant la caisse
    this.nServis = 0;       // verres servis (au bar, à table ; depuis la relève)
    this.marc = false;      // Marc tient la caisse
    this.L = null;          // l'implantation (monde.js : lieux.portesOuvertes), trouvée à la première ouverture
    this.gens = [];         // tous les visiteurs (leur personnage créé en approchant)
    this.groupes = [];      // les groupes : les visiteurs, puis les dix clients, puis les invités
    this.invites = [];      // les groupes des invités (INVITES), chacun d'une personne
    this.clients = [];      // les dix groupes des clients de la caisse, dans l'ordre de PORTES.clients
    this.file = [];         // la file de la caisse : file[0] au comptoir
    this.places = [];       // le parking : chaque place et sa voiture
    this.spots = [];        // les endroits où l'on va
    this.sieges = [];       // les places assises des tables nappées
    this.danse = [];        // les quatre endroits de la piste de danse (un groupe chacun)
    this.bords = [];        // autour de la piste, où l'on regarde danser
    this.grille = null; this.nBoites = -1; this.mesBoites = new Set();
    this.aCreer = []; this.enCreation = null; this.aChamp = []; this.calcul = null;
    this.caisse = false;    // la file de la caisse est ouverte
    this.iCaisse = 0;       // le rang du client attendu au comptoir (PORTES.clients)
    this.prochain = 0;      // le prochain client à prendre la file
    this.nMarc = 0;         // les visiteurs servis par Marc, après la relève
    this.soiree = false;    // la soirée a commencé (PORTES.soiree) : on danse
    this.battement = 0;     // où en est la musique, en temps (audio.js : son.battement ; sinon l'horloge du jeu)
    this.allumees = false;  // les guirlandes allumées
    this.couverts = null; this.majCouverts = false; // les assiettes posées sur les tables (une instance par place)
    this.tArrivee = 0; this.tClient = 0; this.nArrivees = 0; this.presents = 0; this.mPrec = null; this.n = 0;
    this.tSon = 0; this.tFoule = 0; this.tParle = 0; this.tBravo = 0; this.rnd = hasard(4404);
    this.bulles = [];       // quelques bulles partagées (une étiquette chacune) : qui parle
  }

  /* ------------------------------------------------------------ l'interface */
  ouvrir(plein = false) {
    if (!this.preparer()) return;
    this.actif = true; this.mPrec = null;
    for (const g of this.groupes) if (g.etat === 'absent') g.tRetour = 0;
    if (plein) this.remplir();
  }
  fermer() {
    const soir = this.actif && this.presents > 0;
    this.actif = false; this.caisse = false; this.comptoir = null;
    for (const v of this.file) v.enFile = false;
    this.file.length = 0;
    let k = 0;
    for (const g of this.groupes) if (g.etat === 'cour' || g.etat === 'file') {
      this.partir(g);
      // (on se dit au revoir : quelques-uns le disent tout haut)
      if (soir && k < this.bulles.length && this.rnd() < 0.6) { k++; this.dire(g.chef, this.choix(TX.depart), 3); }
    }
  }
  ouvrirCaisse() {
    if (!this.actif) this.ouvrir();
    if (!this.L) return;
    this.caisse = true;
    // (une partie reprise : les clients déjà servis ne reviennent pas)
    const i = this.c.jeu.portes?.caisse?.i || 0;
    while (this.iCaisse < i && this.iCaisse < this.clients.length) this.servi(null);
    if (this.prochain < this.iCaisse) this.prochain = this.iCaisse;
  }
  // le ticket du client au comptoir est fait (mission4.js : encaisser) : il part avec ses achats, le suivant avance
  servi(ticket) {
    const g = this.clients[this.iCaisse];
    this.comptoir = null;
    if (!g) { if (this.file[0]) this.serviMarc(this.file[0]); return; }
    this.iCaisse++;
    g.fini = true;
    if (this.prochain < this.iCaisse) this.prochain = this.iCaisse;
    const v = g.chef, k = this.file.indexOf(v);
    if (k >= 0) { this.file.splice(k, 1); v.enFile = false; this.ranger(); }
    if (g.etat === 'cour' || g.etat === 'file') {
      this.emporter(v, (ticket && ticket.lignes) || this.c.jeu.portes?.commande(g.k)?.achats); // (sa commande de la partie : mission4.js, tirer)
      if (ticket !== null) this.dire(v, this.choix(TX.merci), 2.4);
      this.partir(g);
    }
  }
  releve() { this.marc = true; this.nServis = 0; }
  // verres.js : ceux qu'on peut servir (au bar, à table), et ceux qui boivent le verre qu'on leur a servi (pas ceux qui
  // trinquent entre eux, à table : leur verre est le leur)
  candidats(f) {
    for (let i = 0; i < this.gens.length; i++) { const v = this.gens[i], p = v.p; if (p && v.present && (p.servable || (p.verre > 0 && v.verreJ))) f(p, 2.4); }
  }
  // où ils sont (le chien ne les traverse pas : main.js peut les lui passer, chien.js gens)
  positions(f) { for (const v of this.gens) if (v.present) f(v.p.pos.x, v.p.pos.z, v.r); }
  // la piste, le soir : on peut y danser (main.js : « Danser »)
  dansable(x, z) {
    const Q = this.L && this.L.piste;
    return !!Q && this.soiree && Math.abs(x - Q.x) < Q.dx + 0.4 && Math.abs(z - Q.z) < Q.dz + 0.4;
  }
  // combien sont assis, combien dansent (essais)
  get assis() { let n = 0; for (const v of this.gens) if (v.present && v.mode === ASSIS) n++; return n; }
  get danseurs() { let n = 0; for (const v of this.gens) if (v.present && v.mode === DANSE && v.danse.s !== MAINS) n++; return n; }

  /* ------------------------------------------------------------ la mise en place (une fois) */
  preparer() {
    if (this.L) return true;
    const L = implantation(this.c.lieux);
    if (!L) return false;
    this.L = L;
    const S = (sorte, x, z, h, rx, ry, rz) => { const s = { id: this.spots.length, sorte, x, z, x0: x, z0: z, h, regard: rx === undefined ? null : new THREE.Vector3(rx, ry, rz), f: null, k: -1, pris: null, demande: false }; this.spots.push(s); return s; };
    const vers = (x, z, ax, az) => Math.atan2(ax - x, az - z);
    // le bar de dégustation et le buffet : leurs places, tournées vers la table
    this.bar = L.bar.places.map(([x, z]) => S('bar', x, z, vers(x, z, L.bar.x, L.bar.z), L.bar.x, 1.0, L.bar.z));
    this.buffet = L.buffet.places.map(([x, z]) => S('buffet', x, z, vers(x, z, L.buffet.x, L.buffet.z), L.buffet.x, 0.9, L.buffet.z));
    // autour du vieux chêne (sur la bordure de son rond d'herbe), le nez en l'air
    this.chene = [0.2, 0.7, 1.75, 2.85, 3.45, 4.55, 5.25].map(a => { const x = CHENE.x + Math.cos(a) * 5.2, z = CHENE.z + Math.sin(a) * 5.2; return S('chene', x, z, vers(x, z, CHENE.x, CHENE.z), CHENE.x, 7.5, CHENE.z); });
    // ce qu'on regarde en flânant : l'arche du portail, les barriques du chai, la sono, la maison, le vieux pressoir, la
    // grande porte du chai, les vignes par-dessus le muret ; le milieu de la cour (on regarde autour de soi)
    const so = L.sono;
    this.flane = [
      S('flane', -88.6, -37.6, vers(-88.6, -37.6, -90, -33.5), -90, 5.6, -33.5), S('flane', -81.8, -42.6, vers(-81.8, -42.6, -77, -44.5), -77, 1.0, -44.5),
      S('flane', so.x + 1.6, so.z - 2.2, vers(so.x + 1.6, so.z - 2.2, so.x, so.z), so.x, 1.0, so.z), S('flane', -97.8, -54.2, vers(-97.8, -54.2, -100, -60), -100, 4.5, -60),
      S('flane', -102.9, -51.6, vers(-102.9, -51.6, -104.8, -53), -104.8, 1.0, -53), S('flane', -78.6, -51.0, vers(-78.6, -51.0, -70, -51.5), -70, 1.5, -51.5),
      S('flane', -96.5, -36.0, Math.PI, -96.5, 1.5, -20), S('flane', -89.5, -45.5, 0),
    ];
    // la file de la caisse, tournée vers le comptoir
    const ca = L.caisse;
    this.slots = ca.file.map(([x, z], j) => { const a = j ? ca.file[j - 1] : [ca.x, ca.z]; return S('file', x, z, vers(x, z, a[0], a[1])); });
    this.sortie = S('sortie', SORTIE.x, SORTIE.z, 0);
    this.loin = S('loin', LOIN.x, LOIN.z, -Math.PI / 2); // (qui repart à pied s'éloigne sur le bas-côté de la départementale)
    // les tables nappées : par banc, un endroit où l'on va (derrière son milieu) et ses trois places (le banc face à la
    // table ; où se tenir derrière avant de s'asseoir) ; les assiettes posées devant chaque place (une instance chacune)
    const pt = (t, lx, lz) => [t[0] + lx * Math.cos(t[2]) + lz * Math.sin(t[2]), t[1] - lx * Math.sin(t[2]) + lz * Math.cos(t[2])];
    for (const t of L.tables || []) for (const s of [1, -1]) {
      const [cx, cz] = pt(t, 0, s * BANC.derriere), h = Math.atan2(-s * Math.sin(t[2]), -s * Math.cos(t[2])), cote = S('table', cx, cz, h);
      for (const lx of BANC.places) {
        const [x, z] = pt(t, lx, s * BANC.z), [ax, az] = pt(t, lx, s * BANC.derriere), [px, pz] = pt(t, lx, s * (BANC.z - BANC.assiette));
        this.sieges.push({ i: this.sieges.length, x, z, h, ax, az, px, pz, y0: sol(x, z), cote, pris: null });
      }
    }
    if (this.sieges.length) {
      this.couverts = new THREE.InstancedMesh(assiette(), MAT, this.sieges.length);
      for (let i = 0; i < this.sieges.length; i++) this.couverts.setMatrixAt(i, ZERO);
      this.couverts.castShadow = false; this.couverts.receiveShadow = true; this.couverts.name = 'assiettes des tables'; this.couverts.frustumCulled = false;
      this.c.scene.add(this.couverts);
    }
    // la piste : son milieu (l'endroit où l'on va), quatre endroits pour danser ; autour, où l'on regarde (le côté de la sono
    // laissé libre)
    const Q = L.piste;
    if (Q) {
      this.spotPiste = S('piste', Q.x, Q.z, 0);
      for (const [lx, lz] of [[-1.55, -1.15], [1.55, -1.15], [-1.55, 1.15], [1.55, 1.15]]) this.danse.push({ x: Q.x + lx * Q.dx / 3.2, z: Q.z + lz * Q.dz / 2.4, a: this.rnd() * 6.28, pris: null });
      const bord = (x, z) => this.bords.push({ x, z, h: vers(x, z, Q.x, Q.z), pris: null });
      for (const lx of [-2.4, -0.8, 0.8, 2.4]) bord(Q.x + lx, Q.z + Q.dz + 0.9);
      for (const lz of [-1.2, 1.2]) bord(Q.x + Q.dx + 0.9, Q.z + lz);
      for (const lx of [-1.6, 1.6]) bord(Q.x + lx, Q.z - Q.dz - 0.9);
    }
    // le parking : une voiture par place (cachée, sa boîte de collision fantôme tant qu'elle n'est pas là) ; où l'on monte
    // dedans : sur le côté tourné vers le portail, ou au bout si une voiture voisine est trop près ; les places le long de
    // l'allée, le nez vers la départementale : leur chemin pour repartir
    const autres = [...L.parking.map(([x, z, h]) => [x, z, h]), ...(this.c.lieux.garees || []).map(([x, z, h]) => [x, z, h])];
    const pres = (x, z, sauf) => autres.some(([ax, az, ah]) => {
      if (ax === sauf[0] && az === sauf[1]) return false;
      const t = Math.abs(Math.sin(ah)) > 0.5, hx = (t ? 3.9 : 1.75) / 2, hz = (t ? 1.75 : 3.9) / 2;
      return Math.hypot(Math.max(0, Math.abs(x - ax) - hx), Math.max(0, Math.abs(z - az) - hz)) < 1.1;
    });
    L.parking.forEach(([x, z, h], k) => {
      const t = Math.abs(Math.sin(h)) > 0.5, e = L.entree;
      let px, pz;
      if (!t) { px = x + Math.sign(e.x - x) * 1.6; pz = z; } else { px = x; pz = z + Math.sign(e.z - z) * 1.6; }
      if (pres(px, pz, [x, z])) { if (!t) { px = x; pz = z + Math.sign(e.z - z) * 2.8; } else { px = x + Math.sign(e.x - x) * 2.8; pz = z; } }
      const b = this.c.col.boiteC(x, z, t ? 3.9 : 1.75, t ? 1.75 : 3.9); b.haut = false; b.fantome = true; this.mesBoites.add(b);
      this.places.push({ k, x, z, h, m: null, boite: b, g: null, spot: S('park', px, pz, vers(px, pz, x, z)), chemin: !t && Math.cos(h) > 0.5 && Math.abs(x - ALLEE_X) < 6 ? this.chemin(x, z) : null, roule: null });
    });
    // les visiteurs : les groupes, les clients ; leur apparence tirée d'avance (créés en approchant)
    const generaux = GROUPES.map(([a, e], i) => this.groupe(null, -1, a, e, hasard(7100 + i * 37)));
    P.clients.forEach((def, k) => this.clients.push(this.groupe(def, k, 1, 0, hasard(8200 + k * 53))));
    // l'ordre de création : les premiers arrivés d'abord (un client, un groupe, ...) ; les invités après
    for (let i = 0; i < Math.max(generaux.length, this.clients.length); i++) for (const g of [this.clients[i], generaux[i]]) if (g) for (const v of g.membres) this.aCreer.push(v);
    // les invités, à l'apparence de leur personnage (main.js : c.invites)
    const looks = this.c.invites ? this.c.invites() : {};
    for (const I of INVITES) if (looks[I.id] && TX.invites[I.id]) { const g = this.groupe(null, -1, 1, 0, hasard(8600), { ...I, o: looks[I.id], tx: TX.invites[I.id] }); this.invites.push(g); this.aCreer.push(g.chef); }
    // les bulles : quatre étiquettes partagées
    for (let i = 0; i < 4; i++) this.bulles.push({ o: this.c.hud.etiquette('', 'bulle'), v: null });
    return true;
  }
  // Le chemin d'une voiture qui repart d'une place le long de l'allée (le nez vers la départementale) : elle se déboîte
  // vers le milieu de l'allée, la descend, tourne à droite sur la départementale (sa file vers l'ouest) et s'éloigne ; un
  // point tous les 50 cm environ (x, z, et la distance parcourue). h0 : une voiture poussée hors de sa place par un choc
  // (cheminPoussee), qui part de là où elle est, le long de son cap, et rejoint le milieu de l'allée par une courbe
  // d'Hermite (n0 : ses points, au début du chemin)
  chemin(x0, z0, h0 = null) {
    const pts = [];
    const add = (x, z) => { const n = pts.length; pts.push(x, z, n ? pts[n - 1] + Math.hypot(x - pts[n - 3], z - pts[n - 2]) : 0); };
    const zA = VOIE_Z - VIRAGE;
    let z1 = z0 + 6.5;
    if (h0 === null) for (let i = 0; i <= 14; i++) { const t = i / 14; add(x0 + (ALLEE_X - x0) * lisse(t), z0 + 6.5 * t); }
    else {
      z1 = z0 + Math.max(6.5, 2.2 * Math.abs(ALLEE_X - x0) + 2);
      const k = (z1 - z0) * 1.1, fx = Math.sin(h0) * k, fz = Math.cos(h0) * k;
      for (let i = 0; i <= 16; i++) { const t = i / 16, t2 = t * t, t3 = t2 * t, a = 2 * t3 - 3 * t2 + 1, b = t3 - 2 * t2 + t, c = 3 * t2 - 2 * t3, d = t3 - t2; add(a * x0 + b * fx + c * ALLEE_X, a * z0 + b * fz + c * z1 + d * k); }
    }
    const n0 = pts.length / 3, lCourbe = pts[pts.length - 1];
    for (let z = z1 + 0.5; z < zA; z += 0.5) add(ALLEE_X, z);
    for (let i = 1; i <= 16; i++) { const a = i / 16 * Math.PI / 2; add(ALLEE_X - VIRAGE + VIRAGE * Math.cos(a), zA + VIRAGE * Math.sin(a)); }
    for (let x = ALLEE_X - VIRAGE - 0.6; x > ALLEE_X - VIRAGE - 55; x -= 0.6) add(x, VOIE_Z);
    // (route : à partir de là, on s'engage sur la départementale ; une voiture poussée : la longueur de sa courbe, puis l'allée)
    return { pts: new Float32Array(pts), n: pts.length / 3, len: pts[pts.length - 1], route: h0 === null ? zA - z0 : lCourbe + zA - z1, n0 };
  }
  // Une voiture poussée hors de sa place (chocs.js : orig) qui repart : de là où elle est, si elle le peut (le nez à moins de
  // 60 degrés de la départementale, à moins de 8 m du milieu de l'allée, assez loin du bout de l'allée, rien en travers de sa
  // courbe jusqu'à l'allée : une autre voiture garée, un arbre, un muret ; sa boîte à elle mise de côté), sinon null : elle
  // disparaîtra hors de la vue avec ses passagers, comme celles qui ne repartent pas par l'allée
  cheminPoussee(pl) {
    const zA = VOIE_Z - VIRAGE;
    if (Math.cos(pl.h) < 0.5 || Math.abs(pl.x - ALLEE_X) > 8 || pl.z > zA - 9) return null;
    const C = this.chemin(pl.x, pl.z, pl.h), col = this.c.col, b = pl.boite, f = b.fantome;
    if (C.pts[(C.n0 - 1) * 3 + 1] > zA - 1) return null;
    b.fantome = true;
    let libre = true;
    for (let i = 1; i < C.n0 && libre; i++) { SONDE.x = C.pts[i * 3]; SONDE.z = C.pts[i * 3 + 1]; if (col.resoudre(SONDE, 0.95)) libre = false; }
    b.fantome = f;
    return libre ? C : null;
  }
  // où les propriétaires d'une voiture poussée hors de sa place vont pour y monter : à sa portière (repère de la voiture :
  // +x à sa gauche, +z devant), sinon de l'autre côté, derrière, devant ; un endroit à part (son champ de distance refait)
  spotPoussee(pl) {
    this.majGrille();
    const G = this.grille, co = Math.cos(pl.h), si = Math.sin(pl.h);
    let s = pl.spotP;
    if (!s) { s = pl.spotP = { id: this.spots.length, sorte: 'park', x: 0, z: 0, x0: 0, z0: 0, h: 0, regard: null, f: null, k: -1, pris: null, demande: false }; this.spots.push(s); }
    let px = pl.x + co * 1.6, pz = pl.z - si * 1.6;
    for (const [lx, lz] of [[1.6, 0.3], [-1.6, 0.3], [0, -3], [0, 3]]) {
      const x = pl.x + lx * co + lz * si, z = pl.z + lz * co - lx * si;
      if (G.libre(G.case(x, z))) { px = x; pz = z; break; }
    }
    s.x = s.x0 = px; s.z = s.z0 = pz; s.h = Math.atan2(pl.x - px, pl.z - pz);
    s.f = null; s.demande = false; s.k = G.proche(px, pz);
    if (s.k >= 0 && !G.libre(G.case(px, pz))) { s.x = G.cx(s.k); s.z = G.cz(s.k); }
    if (this.calcul && this.calcul.s === s) this.calcul = null;
    const i = this.aChamp.indexOf(s); if (i >= 0) this.aChamp.splice(i, 1);
    return s;
  }
  // un groupe : def (un client de la caisse) ou null, a adultes, e enfants ; r : son tirage au sort (l'apparence) ;
  // invite : un des invités (INVITES, son apparence o, ses répliques tx), seul
  groupe(def, k, a, e, r, invite = null) {
    const g = { id: this.groupes.length, def, k, membres: [], chef: null, etat: 'absent', act: null, spot: null, tAct: 0, tTotal: 0, voiture: -1, programme: 0,
      tRetour: 0, fini: false, caisse: false, dit: false, bar: false, assiettes: false, piste: null, bord: null, couple: false, tTchin: 0, loin: false,
      invite: invite ? { ...invite, venu: false, goute: false, parti: false, dit_bonjour: false, dit_verre: false, dit_buffet: false, dit_depart: false } : null };
    const pk = l => l[Math.floor(r() * l.length)];
    const adulte = (femme, age, profil, coul) => {
      const ap = tirerApparence(r, { femme, hiver: true, age, profil, canne: false });
      const o = { haut: pk(HAUTS), bas: pk(BAS), ...ap };
      if (coul) o.haut = coul;
      return this.membre(g, o, false, ap);
    };
    const enfant = (age, parent) => {
      const ap = tirerApparence(r, { enfant: true, hiver: true, profil: parent.ap.profil, teint: parent.ap.teint + Math.floor(r() * 3) - 1 }), doud = pk(DOUDOUNES), sorte = r();
      const o = { ...ap, age, hauteur: 0.95 + (age - 3) * 0.0625 + (r() - 0.5) * 0.05, tenue: sorte < 0.7 ? 'veste' : 'pull', haut: doud, matelasse: true, col: doud, manches: pk(LAINES),
        capuche: sorte < 0.7 && r() < 0.5, bas: pk(BAS), tissuBas: r() < 0.6 ? 'jean' : 'velours', collant: pk(['#e84393', '#2c3e50', '#8e44ad']), chaussures: pk(['#e74c3c', '#2c3e50', '#f4f1ea', '#3498db', '#2b2b30']),
        bottes: r() < 0.2, chapeau: ap.chapeau || 'aucun', chapeauC: ap.chapeauC || pk(LAINES), pompon: pk(LAINES), echarpe: r() < 0.5 ? pk(LAINES) : null,
        corpulence: 0.95 + r() * 0.12, epaules: 0.92, hanches: 1, carreaux: false, imprime: false, lunettes: !!ap.lunettes };
      return this.membre(g, o, true, ap);
    };
    if (invite) {
      // l'invité : son personnage d'ailleurs dans le jeu, tel quel
      const o = invite.o;
      this.membre(g, { ...o }, false, { age: o.age || 'adulte', femme: !!o.femme, coiffure: o.coiffure || 'court', teint: -1 });
    } else if (def) {
      // le client de la caisse : à son apparence (fem, coul) ; ceux qui l'accompagnent (même âge, souvent même famille)
      const chef = adulte(!!def.fem, r() < 0.3 ? 'jeune' : r() < 0.6 ? 'adulte' : 'aine', undefined, def.coul);
      for (const q of AVEC[def.id] || []) { if (typeof q === 'number') enfant(q, chef); else adulte(q === 'f', chef.ap.age, r() < 0.7 ? chef.ap.profil : undefined); }
    } else {
      // un couple (le plus souvent un homme et une femme, du même âge), des amis, quelqu'un seul ; avec des enfants, des
      // parents jeunes ou d'âge moyen
      const f0 = r() < 0.5, age = e ? (r() < 0.5 ? 'jeune' : 'adulte') : r() < 0.3 ? 'jeune' : r() < 0.65 ? 'adulte' : 'aine';
      const chef = adulte(f0, age);
      for (let i = 1; i < a; i++) adulte(i === 1 && r() < 0.85 ? !f0 : r() < 0.5, a === 2 || e ? age : undefined, e && r() < 0.6 ? chef.ap.profil : undefined);
      for (let i = 0; i < e; i++) enfant(4 + Math.floor(r() * 8), chef);
    }
    g.chef = g.membres[0]; g.chef.def = def;
    g.adultes = g.membres.filter(v => !v.enfant);
    this.groupes.push(g);
    return g;
  }
  membre(g, o, enfant, ap) {
    const v = { i: this.gens.length, g, def: null, o, ap, enfant, p: null, present: false, r: enfant ? ENFANT_R : ADULTE_R,
      allure: enfant ? 1.3 : ap.age === 'aine' ? 0.85 : ap.age === 'jeune' ? 1.3 : 1.15, haut: enfant ? 1.55 : 2.25,
      etat: 'repos', spot: null, tx: 0, tz: 0, th: 0, regard: null, place: null, enFile: false, servi: false, tRep: 0, salue: false, dit: false,
      dtA: 0, tBloque: 0, dBest: 1e9, tProche: 0, tCote: 0, cx: 0, cz: 0, accessoire: null, pile: null, bul: null, tMarc: 0, parent: null,
      // la soirée, les tables : le mode (s'asseoir, assis, se lever, danser), ce qu'il fait en arrivant, sa place assise, la
      // transition (s'asseoir, se lever), son assiette à la main, sa danse, à table ses bouchées (anim.js : p.danse, p.table),
      // son verre (servi par le joueur, ou celui qu'on lève à table), où il regarde
      mode: 0, but: 0, siege: null, tr: { u: 0, d: 0.75, leve: false, x0: 0, z0: 0, h0: 0, x1: 0, z1: 0, h1: 0 }, plat: null, saisir: null,
      danse: { s: 0, b: 0, a: 0, d: 0.8, sc: 0, sp: 0, k: 1 }, tab: { h: 0, tM: 2 + Math.random() * 7, uM: -1 }, dA: 0.7 + Math.random() * 0.45, dOff: (Math.random() - 0.5) * 0.08, dMes: -1, dRang: 0, tourne: 0,
      verreJ: false, autoVerre: false, tParle: 2 + Math.random() * 6, tRegard: 0, vise: new THREE.Vector3(), banc: enfant ? { g: 'banc', u: 0, dphi: Math.random() * 6, parle: 0 } : null };
    if (ap.age === 'aine') v.dA *= 0.75;
    if (enfant) v.parent = g.membres.find(m => !m.enfant) || null;
    g.membres.push(v); this.gens.push(v);
    return v;
  }
  // la grille de marche, refaite si le décor a changé (une table posée, retirée : la mission installe l'événement) ; un
  // endroit où l'on ne peut pas se tenir (une table posée dessus) glisse à la case libre la plus proche
  majGrille() {
    const n = this.c.col.boites.length;
    if (this.grille && n === this.nBoites) return;
    this.nBoites = n;
    const G = this.grille = new Grille(this.c.col, this.mesBoites);
    for (const s of this.spots) {
      s.f = null; s.demande = false; s.k = G.proche(s.x0, s.z0);
      if (s.k >= 0 && !G.libre(G.case(s.x0, s.z0))) { s.x = G.cx(s.k); s.z = G.cz(s.k); } else { s.x = s.x0; s.z = s.z0; }
    }
    this.aChamp.length = 0; this.calcul = null;
  }

  /* ------------------------------------------------------------ créer, montrer, cacher */
  // une étape de création par image (persoPas) ; fini : tout d'un coup (quelqu'un qui doit être là maintenant)
  creer(v, fini) {
    if (v.p) return true;
    if (!this.enCreation || this.enCreation.v !== v) {
      if (fini && this.enCreation) { const e = this.enCreation; let r = e.it.next(); while (!r.done) r = e.it.next(); this.finCreation(e.v, r.value); }
      this.enCreation = { v, it: persoPas(v.o) };
    }
    const e = this.enCreation;
    let r = e.it.next();
    while (fini && !r.done) r = e.it.next();
    if (!r.done) return false;
    this.finCreation(v, r.value);
    return true;
  }
  // créer d'abord ceux de ce groupe (un client attendu à la caisse)
  prioriser(g) {
    for (let i = g.membres.length - 1; i >= 0; i--) { const v = g.membres[i], k = this.aCreer.indexOf(v); if (k > 0) { this.aCreer.splice(k, 1); this.aCreer.unshift(v); } }
  }
  finCreation(v, m) {
    this.enCreation = null;
    const p = v.p = new Pieton(m);
    p.r = v.r; m.groupe.visible = false;
    p.surServi = () => this.surServi(v);
    // l'assiette tenue devant soi (la main gauche dessous : p.saisir) : à la hauteur du ventre de chacun
    const yb = p.anim.long[4];
    v.saisir = { x: 0.11, y: yb + 0.08, z: 0.27, w: 1 };
    this.c.scene.add(m.groupe);
    const k = this.aCreer.indexOf(v); if (k >= 0) this.aCreer.splice(k, 1);
  }
  montrer(v, x, z, h) {
    this.creer(v, true);
    const p = v.p;
    p.placer(x, z, h); p.m.groupe.visible = true; p.servable = false; p.verre = 0; p.aServir = false; p.regard = null; p.salut = false;
    v.present = true; v.etat = 'repos'; v.servi = false; v.salue = false; v.dit = false; v.tBloque = 0; v.dBest = 1e9; v.tCote = 0; v.tMarc = 0;
    v.mode = 0; v.but = 0; v.verreJ = false; v.autoVerre = false;
    v.tx = x; v.tz = z; v.th = h;
    this.presents++;
  }
  cacher(v) {
    if (!v.present) return;
    const p = v.p;
    this.reinit(v);
    p.m.groupe.visible = false; p.servable = false; p.porte = null; p.regard = null; p.verre = 0;
    if (v.accessoire) v.accessoire.visible = false;
    if (v.pile) v.pile.visible = false;
    if (v.place) { v.place.pris = null; v.place = null; }
    if (v.enFile) { const k = this.file.indexOf(v); if (k >= 0) this.file.splice(k, 1); v.enFile = false; this.ranger(); }
    if (this.comptoir === v) this.comptoir = null;
    for (const b of this.bulles) if (b.v === v) { b.v = null; b.o.t = 0; b.o.vu = false; }
    v.present = false;
    this.presents--;
  }
  // le point (x, z) est-il sous les yeux de la caméra ? (ils arrivent et repartent hors de la vue ; la direction de la
  // caméra : une fois par image, maj)
  vu(x, z) {
    const cam = this.c.camera, dx = x - cam.position.x, dz = z - cam.position.z, d = Math.hypot(dx, dz);
    if (d > 80) return false;
    if (d < 8) return true;
    return (dx * VU.x + dz * VU.z) / d > 0.35;
  }
  // une voiture garée apparaît (ou disparaît) sur sa place ; sa boîte de collision avec elle. Son modèle (engins.js : ses
  // roues qui tournent et ses phares, pour repartir ; une couleur qui roule déjà ailleurs), créé la première fois, immobile
  // (sa matrice une fois) tant qu'elle ne roule pas
  garer(pl, on) {
    // (poussée hors de sa place par un choc, chocs.js : la place reprend sa position et sa boîte de collision d'origine)
    if (pl.orig) { const O = pl.orig, col = this.c.col; if (pl.boite !== O.boite) col.retirer(pl.boite); col.remettre(O.boite); pl.boite = O.boite; pl.x = O.x; pl.z = O.z; pl.h = O.h; pl.orig = null; }
    if (on && !pl.m) {
      const c = COULEURS[pl.k % COULEURS.length], e = electrique(pl.k * 3.7, 11, c), m = pl.m = e ? voiture(e[0], e[1], true) : voiture(c, undefined, true);
      m.receiveShadow = true; m.name = 'voiture de visiteur'; m.matrixAutoUpdate = false;
      this.c.scene.add(m);
    }
    if (pl.m && on) { pl.m.position.set(pl.x, sol(pl.x, pl.z), pl.z); pl.m.rotation.set(0, pl.h, 0); pl.m.updateMatrix(); }
    if (pl.m) { pl.m.visible = on; const ph = pl.m.userData.phares; if (ph && ph.groupe.visible) { ph.groupe.visible = false; ph.flaque.visible = false; } }
    pl.boite.fantome = !on;
    pl.roule = null;
    if (!on) pl.g = null;
  }
  // Les voitures garées sur le parking, qu'on peut prendre (main.js : SOURCES_GAREES ; Teddy, 01/12/2026 : « tu vas rendre
  // TOUTES les voitures possible à conduire. partout. ») : là, immobiles (pas celle qui repart) ; chaque place a la sienne
  // (pl : x, z, h, m). La liste est refaite à chaque appel, sans allocation.
  garees() {
    const l = this.lesGarees || (this.lesGarees = []);
    l.length = 0;
    for (const pl of this.places) if (pl.m && pl.m.visible && !pl.roule) { pl.y = pl.m.position.y; pl.genre = 'voiture'; l.push(pl); }
    return l;
  }
  // Une voiture qui repart, arrêtée (devant nous, le plus souvent) : on l'emprunte, ou en mode WTF on la vole (main.js :
  // voitureProche). (repart : son étiquette, « Emprunter » ; refaite à chaque appel, sans allocation)
  quiRepartent() {
    const l = this.lesRepart || (this.lesRepart = []);
    l.length = 0;
    for (const pl of this.places) if (pl.roule && pl.roule.t <= 0 && pl.roule.v < 0.3 && pl.m && pl.m.visible) {
      const r = pl.sort || (pl.sort = { genre: 'voiture', repart: true, pl }), p = pl.m.position; r.m = pl.m; r.x = p.x; r.z = p.z; r.y = p.y; r.h = pl.m.rotation.y; l.push(r);
    }
    return l;
  }
  // La voiture de la place pl prise par le joueur (main.js : prendreGaree ; sa jumelle prend sa place) : cachée, sa boîte
  // fantôme ; ses propriétaires repartiront à pied, par l'allée (déjà en chemin vers elle : ils changent de cap). La place
  // resservira, hors de la vue, quand aucun véhicule du joueur n'y sera plus (placeLibre).
  prendreVoiture(pl) {
    if (pl.repart) { // (elle repartait : ses occupants en descendent, de l'autre côté, et rentrent à pied par l'allée)
      const { x, z, h } = pl; pl = pl.pl; const g = pl.g;
      this.garer(pl, false);
      if (g) {
        g.voiture = -1;
        g.membres.forEach((v, i) => { if (!v.p) return; const d = -1.9, r = 0.4 - i * 0.9; this.montrer(v, x + Math.cos(h) * d + Math.sin(h) * r, z - Math.sin(h) * d + Math.cos(h) * r, h - Math.PI / 2); });
        this.partir(g);
        if (g.membres[0].present) this.dire(g.membres[0], this.choix(this.c.jeu.wtf ? VISITEURS_VOITURE.vole : VISITEURS_VOITURE.prete), 3);
      }
      return;
    }
    const g = pl.g;
    pl.m.visible = false; pl.boite.fantome = true; pl.g = null; pl.roule = null;
    if (g && g.voiture === pl.k) { g.voiture = -1; if (g.etat === 'part') this.partir(g); }
  }
  // la place est-elle libre ? (personne, aucun véhicule du joueur, pas sous les yeux)
  placeLibre(pl) {
    if (pl.g || pl.roule || this.vu(pl.x, pl.z) || this.vu(pl.spot.x, pl.spot.z)) return false;
    const j = this.c.jeu.joueur.pos;
    if (Math.hypot(j.x - pl.x, j.z - pl.z) < 3.5) return false;
    for (const ve of this.c.jeu.vehicules || []) if (Math.hypot(ve.p.pos.x - pl.x, ve.p.pos.z - pl.z) < 5) return false;
    return true;
  }

  /* ------------------------------------------------------------ arriver, choisir, repartir */
  // un groupe qui peut venir comme visiteur : pas un client de la caisse (le soir, ceux qui ont acheté reviennent danser) ;
  // un visiteur comme les autres (un client déjà passé à la caisse)
  libreDe(g) { return (!g.def && !g.invite) || (g.fini && this.soiree); }
  // le buffet garni : les plateaux de Clémence y sont (mission4.js ; sans la mission, un banc d'essai : oui)
  get buffetGarni() { const Q = this.c.jeu.portes; return !Q || !Q.actif || Q.plateaux === 'buffet'; }
  // un invité est-il ici (arrivé, pas encore reparti) ? (restaurateurs.js : Clémence n'est pas devant son restaurant)
  ailleurs(id) { for (const g of this.invites) if (g.invite.id === id && g.etat !== 'absent') return true; return false; }
  // un invité dit sa réplique (cle : bonjour, verre, buffet, depart) : sous-titrée à son nom si personne ne parle, sinon dans
  // une bulle ; une fois chacune
  direInvite(v, cle) {
    const I = v.g.invite, txt = I && I.tx[cle], J = this.c.jeu.joueur;
    if (!txt || I['dit_' + cle] || !v.p || Math.hypot(J.pos.x - v.p.pos.x, J.pos.z - v.p.pos.z) > 20) return false; // (trop loin : on ne l'entend pas)
    I['dit_' + cle] = true;
    const hud = this.c.hud;
    if (!hud.parle) hud.dire([{ qui: I.tx.qui, txt }]); else this.dire(v, txt, 3.4);
    this.tParle = 4;
    return true;
  }
  general(g) { return !g.def || g.fini; }
  // le décor de l'événement est installé (monde.js : les tables, la piste, les guirlandes ; main.js : voirPortes)
  get decor() { const G = this.L && this.L.lumieres; return !G || !G.mesh.parent || G.mesh.parent.visible; }
  // le groupe arrive : en voiture (une place libre, hors de la vue) ou à pied par l'allée ; forcer : même sous les yeux
  arriver(g, forcer = false) {
    let pl = null, sx = 0, sz = 0;
    if (g.membres.length > 1 || this.rnd() < 0.6) for (const q of this.places) if (this.placeLibre(q)) { pl = q; break; }
    if (pl) { sx = pl.spot.x; sz = pl.spot.z; }
    else {
      const a = ARRIVEES.find(([x, z]) => !this.vu(x, z));
      if (a) { sx = a[0]; sz = a[1]; } else if (forcer) { sx = SORTIE.x; sz = SORTIE.z; } else return false;
    }
    for (const v of g.membres) this.creer(v, true);
    if (pl) { this.garer(pl, true); pl.g = g; g.voiture = pl.k; } else g.voiture = -1;
    // (côte à côte, face à la cour)
    const h = Math.atan2(COUR.x - sx, COUR.z - sz), n = g.membres.length;
    g.membres.forEach((v, i) => { const o = (i - (n - 1) / 2) * 0.7; this.montrer(v, sx + Math.cos(h) * o, sz - Math.sin(h) * o, h); });
    g.etat = 'cour'; g.act = null; g.programme = 2 + Math.floor(this.rnd() * 3) + (this.soiree ? 2 : 0); g.dit = false; g.caisse = false; g.tTotal = 0; g.assiettes = false;
    this.nArrivees++;
    return true;
  }
  // la cour déjà remplie (une partie reprise, un saut dans le temps, derrière un fondu) : des groupes posés à leur
  // activité ; en fin d'après-midi, beaucoup à table ; le soir, sur la piste
  remplir() {
    this.majGrille();
    const h = heureDe(this.c.jeu.minutes), soir = h >= P.soiree && h < P.fermeture, tard = h >= 17 * 60;
    this.soiree = soir;
    let n = 0;
    for (const g of this.groupes) {
      if (!this.libreDe(g) || g.etat !== 'absent' || n + g.membres.length > (soir ? POP_SOIR : POP) * 0.75) continue;
      for (const v of g.membres) this.creer(v, true);
      const pl = this.places.find(q => !q.g && !q.roule && !this.c.jeu.vehicules?.some(ve => Math.hypot(ve.p.pos.x - q.x, ve.p.pos.z - q.z) < 5));
      if (pl && this.rnd() < 0.7) { this.garer(pl, true); pl.g = g; g.voiture = pl.k; } else g.voiture = -1;
      g.etat = 'cour'; g.act = null; g.programme = 2 + Math.floor(this.rnd() * 3) + (soir || tard ? 3 : 0); g.caisse = false; g.tTotal = 0; g.assiettes = false;
      for (const v of g.membres) this.montrer(v, COUR.x, COUR.z, 0);
      const r = this.rnd();
      this.choisir(g, true, soir ? (r < 0.45 ? 'danse' : r < 0.85 ? 'table' : null) : tard && r < 0.65 ? 'table' : null);
      n += g.membres.length;
    }
    // les invités dont c'est l'heure, pas encore venus : au bar (ils sont venus goûter), ou à table
    for (const g of this.invites) {
      const I = g.invite;
      if (I.venu || g.etat !== 'absent' || h < I.h0 || h >= I.h1 - 30) continue;
      for (const v of g.membres) this.creer(v, true);
      I.venu = true; g.voiture = -1;
      g.etat = 'cour'; g.act = null; g.programme = PROGRAMME_INVITE; g.caisse = false; g.tTotal = 0; g.assiettes = false;
      for (const v of g.membres) this.montrer(v, COUR.x, COUR.z, 0);
      this.choisir(g, true, 'bar');
    }
  }
  // L'activité suivante du groupe : le bar, le buffet (une assiette chacun, puis à table), une table, le chêne, flâner ; le
  // soir, danser, regarder danser ; ou repartir (passer à la caisse avant, chez Marc). poser : chacun d'un coup à sa place
  // (la cour remplie) ; force : l'activité voulue, si elle est possible
  choisir(g, poser = false, force = null) {
    const avant = g.act;
    // (qui était assis se lève ; qui dansait s'arrête ; une assiette qu'on n'a pas posée sur une table est rendue)
    for (const v of g.membres) { this.debout(v); this.poserAssiette(v); }
    this.liberer(g);
    g.assiettes = avant === 'buffet';
    if (this.general(g) && g.programme <= 0) {
      if (this.marc && !g.caisse && !g.invite && this.rnd() < 0.7 && this.file.length < this.slots.length && this.prochain >= this.clients.length) { g.caisse = true; this.enFile(g); return; }
      this.partir(g); return;
    }
    g.programme--;
    const adultes = g.adultes, degust = this.c.jeu.portes?.etape === 'degustation', soir = this.soiree, decor = this.decor;
    const tard = heureDe(this.c.jeu.minutes) >= 17 * 60;
    let libresBar = 0, libresBuf = 0, cheneLibre = false, flaneLibre = false, pisteLibre = false, bordLibre = false;
    for (const s of this.bar) if (!s.pris) libresBar++;
    for (const s of this.buffet) if (!s.pris) libresBuf++;
    for (const s of this.chene) if (!s.pris) cheneLibre = true;
    for (const s of this.flane) if (!s.pris && !(soir && this.surPiste(s.x, s.z))) flaneLibre = true;
    if (decor) { for (const s of this.danse) if (!s.pris) pisteLibre = true; for (const s of this.bords) if (!s.pris) bordLibre = true; }
    const sieges = decor && this.sieges.length && avant !== 'table' ? this.placesA(g) : null;
    const W = POIDS;
    W[0] = libresBar >= adultes.length && avant !== 'bar' ? (degust ? (soir ? 4 : 7) : soir ? 1.5 : 3) : 0;
    W[1] = this.buffetGarni && libresBuf >= 1 && avant !== 'buffet' && !g.assiettes ? (soir ? 1.5 : tard ? 3 : 2) : 0; // (pas de buffet sans les plateaux)
    W[2] = avant !== 'chene' && cheneLibre && !soir ? 2 : 0;
    W[3] = flaneLibre ? (soir ? 0.6 : 2) : 0;
    W[4] = sieges ? (g.assiettes ? 12 : soir ? 4.5 : tard ? 3.5 : 1.5) : 0;
    W[5] = soir && pisteLibre && avant !== 'danse' ? 9 : soir && pisteLibre ? 3 : 0;
    W[6] = soir && bordLibre && avant !== 'regarde' && avant !== 'danse' ? 3 : 0;
    let act = -1;
    if (g.invite && !g.invite.goute && !force) force = 'bar'; // (un invité vient goûter : le bar d'abord)
    if (force) { act = ACTS.indexOf(force); if (!(W[act] > 0)) act = -1; }
    if (act < 0) {
      let tot = 0; for (let i = 0; i < W.length; i++) tot += W[i];
      let x = this.rnd() * tot;
      act = 3;
      for (let i = 0; i < W.length; i++) { x -= W[i]; if (x < 0 && W[i] > 0) { act = i; break; } }
    }
    g.act = ACTS[act]; g.bar = act === 0;
    if (g.invite && act === 0) g.invite.goute = true;
    if (act === 0 || act === 1) {
      // chacun sa place, la plus proche de celle du premier ; les enfants près d'un parent, un pas en arrière ; sans place
      // (le buffet plein), derrière le premier
      const L = act === 0 ? this.bar : this.buffet, t = act === 0 ? this.L.bar : this.L.buffet;
      let s0 = null;
      for (const v of adultes) {
        let best = null, bd = 1e9;
        for (const s of L) if (!s.pris) { const d = s0 ? Math.hypot(s.x - s0.x, s.z - s0.z) : this.rnd(); if (d < bd) { bd = d; best = s; } }
        if (best) { best.pris = v; v.place = best; if (!s0) s0 = best; this.viser(v, best, best.x, best.z, best.h, best.regard); }
        else { const a = s0 || L[0], ex = a.x - t.x, ez = a.z - t.z, l = Math.hypot(ex, ez) || 1; this.viser(v, a, a.x + ex / l * 1.1, a.z + ez / l * 1.1, a.h, a.regard); }
      }
      g.spot = s0;
      g.tAct = act === 0 ? 30 + this.rnd() * 30 : 12 + this.rnd() * 14;
    } else if (act === 4) {
      // à table : tout le groupe sur un banc (ou les deux, face à face) ; chacun va derrière sa place, puis s'assoit
      g.tAct = (soir ? 35 : 45) + this.rnd() * (soir ? 35 : 50); g.tTchin = 6 + this.rnd() * 10;
      sieges.forEach((s, i) => { const v = g.membres[i]; s.pris = v; v.siege = s; v.but = AU_SIEGE; this.viser(v, s.cote, s.ax, s.az, s.h, null); });
    } else if (act === 5 || act === 6) {
      // danser (un des quatre endroits de la piste) : un couple à deux, face à face, les autres en rond ; regarder danser (au
      // bord de la piste, côte à côte, tournés vers elle)
      const L = act === 5 ? this.danse : this.bords;
      let s = null, k = 0;
      for (const q of L) if (!q.pris && this.rnd() * ++k < 1) s = q;
      s.pris = g;
      if (act === 5) { g.piste = s; g.couple = adultes.length === 2 && this.rnd() < 0.75; } else g.bord = s;
      g.tAct = act === 5 ? 40 + this.rnd() * 40 : 14 + this.rnd() * 16;
      g.membres.forEach((v, i) => { v.dRang = i; v.but = A_DANSER; v.dMes = -1; this.posDanse(v); this.viser(v, this.spotPiste, v.tx, v.tz, v.th, null); });
    } else {
      const L = act === 2 ? this.chene : this.flane;
      let s = null, k = 0;
      for (const q of L) if (!q.pris && !(soir && act === 3 && this.surPiste(q.x, q.z)) && this.rnd() * ++k < 1) s = q;
      if (!s) {
        // (tout est pris) : on reste là un moment, à regarder autour de soi
        g.act = 'flane'; g.spot = null; g.tAct = 5 + this.rnd() * 5;
        for (const v of g.membres) { v.etat = 'repos'; v.tx = v.p.pos.x; v.tz = v.p.pos.z; v.th = v.p.h; v.regard = null; v.spot = null; }
        return;
      }
      s.pris = g; g.spot = s;
      const na = adultes.length, cx = Math.cos(s.h), sx = -Math.sin(s.h); // (côte à côte, perpendiculaires à ce qu'on regarde)
      adultes.forEach((v, i) => { const o = (i - (na - 1) / 2) * 0.8; this.viser(v, s, s.x + cx * o, s.z + sx * o, s.h, s.regard); });
      g.tAct = act === 2 ? 8 + this.rnd() * 9 : 6 + this.rnd() * 8;
    }
    if (act !== 4 && act !== 5 && act !== 6) for (const v of g.membres) if (v.enfant) this.suivreParent(v);
    // (l'assiette du buffet, à la main jusqu'à la table)
    if (g.assiettes && act !== 4) g.assiettes = false;
    for (const v of g.membres) { if (g.assiettes) this.prendreAssiette(v); }
    if (poser) {
      for (const v of g.membres) {
        if (v.but === AU_SIEGE) { this.asseoir(v, true); continue; }
        v.p.placer(v.tx, v.tz, v.th);
        if (v.but === A_DANSER) this.commencerDanse(v, true);
        else v.etat = 'repos';
      }
    }
  }
  // un enfant se tient près d'un parent (un pas de côté, en arrière)
  suivreParent(v, suivre = false) {
    const pa = v.parent || v.g.chef, s = pa.spot, k = v.i % 2 ? 1 : -1;
    const fx = Math.sin(pa.th), fz = Math.cos(pa.th);
    this.viser(v, s, pa.tx - fx * 0.7 + fz * 0.55 * k, pa.tz - fz * 0.7 - fx * 0.55 * k, pa.th, pa.regard, suivre);
  }
  // les places de la table pour tout le groupe (les adultes d'abord) : sur un même banc s'il y a la place, sinon face à
  // face ; la table libre la plus proche du chef. Rend un tableau (rangé comme g.membres) ou null
  placesA(g) {
    const n = g.membres.length, c = g.chef.p ? g.chef.p.pos : COUR, T = this.sieges;
    let best = null, bd = 1e9;
    for (let t = 0; t < T.length; t += 6) {
      const d = Math.hypot(T[t + 1].x - c.x, T[t + 1].z - c.z) + this.rnd() * 6;
      if (d >= bd) continue;
      let l0 = 0, l1 = 0;
      for (let i = 0; i < 3; i++) { if (!T[t + i].pris) l0++; if (!T[t + 3 + i].pris) l1++; }
      if (l0 + l1 < n) continue;
      bd = d; best = t;
    }
    if (best === null) return null;
    const R = [];
    let l0 = 0; for (let i = 0; i < 3; i++) if (!T[best + i].pris) l0++;
    const cotes = l0 >= n ? [0, 3] : [3, 0];
    for (const o of cotes) for (let i = 0; i < 3 && R.length < n; i++) { const s = T[best + o + i]; if (!s.pris) R.push(s); }
    return R.length === n ? R : null;
  }
  // (x, z) sur la piste (ou tout près)
  surPiste(x, z) { const Q = this.L && this.L.piste; return !!Q && Math.abs(x - Q.x) < Q.dx + 0.6 && Math.abs(z - Q.z) < Q.dz + 0.6; }
  // quelqu'un du groupe a un verre en main, ou se le fait servir (on attend qu'il ait fini) ; tous arrivés ; un adulte pas
  // encore servi (des boucles : rien d'alloué à chaque image)
  occupe(g) { for (const v of g.membres) if (v.p.aServir || (v.p.verre > 0 && v.verreJ)) return true; return false; }
  arrives(g) { for (const v of g.membres) if (v.etat !== 'repos' || v.mode === LEVE) return false; return true; }
  aServir(g) { for (const v of g.membres) if (!v.enfant && !v.servi) return true; return false; }
  crees(g) { for (const v of g.membres) if (!v.p) return false; return true; }
  // où va le visiteur v : en passant par l'endroit s (son champ de distance), jusqu'au point (x, z), tourné vers h
  // (suivre : le même but qui se déplace, un enfant derrière son parent : on garde la mesure du progrès)
  viser(v, s, x, z, h, regard, suivre = false) {
    v.spot = s; v.tx = x; v.tz = z; v.th = h; v.regard = regard || null;
    if (!suivre || v.etat === 'repos') { v.etat = 'va'; v.tBloque = 0; v.dBest = 1e9; v.tProche = 0; }
  }
  liberer(g) {
    for (const v of g.membres) if (v.place) { v.place.pris = null; v.place = null; }
    if (g.spot && g.spot.pris === g) g.spot.pris = null;
    if (g.piste && g.piste.pris === g) g.piste.pris = null;
    if (g.bord && g.bord.pris === g) g.bord.pris = null;
    g.spot = null; g.piste = null; g.bord = null;
  }
  // le payeur prend la file (un client de la caisse, ou un visiteur chez Marc) ; les siens se tiennent à côté
  enFile(g) {
    this.liberer(g);
    for (const v of g.membres) { this.debout(v); this.poserAssiette(v); }
    g.etat = 'file'; g.act = null;
    const v = g.chef;
    v.enFile = true; v.tMarc = 0;
    this.file.push(v);
    this.ranger();
  }
  // chacun à sa place dans la file (après qu'un client est servi : on avance)
  ranger() {
    for (let j = 0; j < this.file.length; j++) {
      const v = this.file[j], s = this.slots[Math.min(j, this.slots.length - 1)];
      this.viser(v, s, s.x, s.z, s.h, null);
      const g = v.g, fx = Math.sin(s.h), fz = Math.cos(s.h);
      let n = 0;
      for (const m of g.membres) if (m !== v) { n++; const o = n === 1 ? [0.0, 0.85] : n === 2 ? [-0.55, 1.35] : [0.5, 1.4]; this.viser(m, s, s.x - fx * o[0] - fz * o[1], s.z - fz * o[0] + fx * o[1], s.h, null); }
    }
  }
  partir(g) {
    this.liberer(g);
    for (const v of g.membres) { this.debout(v); this.poserAssiette(v); }
    if (g.chef.enFile) { const k = this.file.indexOf(g.chef); if (k >= 0) this.file.splice(k, 1); g.chef.enFile = false; this.ranger(); }
    if (this.comptoir && this.comptoir.g === g) this.comptoir = null;
    g.etat = 'part'; g.act = null; g.tTotal = 0; g.assiettes = false; g.loin = false;
    // (leur voiture, poussée hors de sa place par un choc : ils vont là où elle est)
    const pl = g.voiture >= 0 ? this.places[g.voiture] : null, s = pl ? (pl.orig ? this.spotPoussee(pl) : pl.spot) : this.sortie;
    g.spot = s;
    g.membres.forEach((v, i) => { const o = (i - (g.membres.length - 1) / 2) * 0.75; this.viser(v, s, s.x + Math.cos(s.h) * o, s.z - Math.sin(s.h) * o, s.h, null); });
  }
  // le groupe est arrivé à sa voiture (ou au bout de l'allée) : il disparaît, avec la voiture, quand personne ne regarde
  disparaitre(g) {
    for (const v of g.membres) this.cacher(v);
    if (g.voiture >= 0) this.garer(this.places[g.voiture], false);
    g.voiture = -1; g.etat = 'absent'; g.act = null; g.tRetour = 60 + this.rnd() * 40;
  }
  // arrivés à leur voiture garée le long de l'allée : ils montent (le temps de boucler sa ceinture), elle repart ; poussée
  // hors de sa place par un choc, de là où elle est (cheminPoussee : sinon, rend faux, elle ne repart pas par l'allée)
  embarquer(g) {
    const pl = this.places[g.voiture], C = pl.orig ? this.cheminPoussee(pl) : pl.chemin;
    if (!C) return false;
    for (const v of g.membres) this.cacher(v);
    pl.roule = { s: 0, v: 0, t: 1.4 + this.rnd(), arret: 0, bloque: 0, klaxon: false, C, attente: 0 };
    pl.boite.fantome = true;
    g.etat = 'roule';
    return true;
  }
  // ce qu'on emporte : des cartons (six bouteilles ou plus), le coffret de Noël, ou un sac
  emporter(v, achats) {
    let b = 0, cof = 0;
    for (const [id, q] of achats || []) { if (VINS.has(id)) b += q; if (id === 'coffret') cof += q; }
    const p = v.p, m = p.m;
    this.poserAssiette(v);
    if (b >= 6) {
      if (!v.pile) { v.pile = pileCartons(1); v.pile.scale.setScalar(1 / m.echelle); m.groupe.add(v.pile); }
      const n = Math.min(3, Math.ceil(b / 6));
      v.pile.count = n; v.pile.userData.n = n; v.pile.computeBoundingSphere();
      v.pile.position.set(PORT[0], PORT[1], PORT[2]); v.pile.visible = true; p.porte = v.pile;
      return;
    }
    const geo = cof ? coffret() : sac();
    if (!v.accessoire) { v.accessoire = new THREE.Mesh(geo, MAT); v.accessoire.castShadow = false; m.os[OS.mainD].add(v.accessoire); }
    v.accessoire.geometry = geo; v.accessoire.visible = true;
  }
  // l'assiette du buffet : prise (à plat devant soi, la main gauche dessous), posée (rendue, ou sur la table : couvert)
  prendreAssiette(v) {
    const p = v.p, m = p.m;
    if (p.porte || (v.accessoire && v.accessoire.visible)) return;
    if (!v.plat) { v.plat = new THREE.Mesh(assiette(), MAT); v.plat.castShadow = false; v.plat.scale.setScalar(1 / m.echelle); m.groupe.add(v.plat); }
    v.plat.position.set(0.075, v.saisir.y + 0.035, v.saisir.z + 0.07); v.plat.visible = true;
    p.saisir = v.saisir;
  }
  poserAssiette(v) {
    if (v.plat && v.plat.visible) { v.plat.visible = false; }
    if (v.p && v.p.saisir === v.saisir) v.p.saisir = null;
  }
  // une assiette posée devant la place s (on s'y assoit), ou enlevée (on se lève)
  couvert(s, on) {
    if (!this.couverts) return;
    if (on) M4.makeRotationY(s.h).setPosition(s.px, BANC.plateau + 0.002, s.pz);
    this.couverts.setMatrixAt(s.i, on ? M4 : ZERO);
    this.majCouverts = true;
  }
  // d'un coup, plus assis, plus en train de danser, plus d'assiette (il disparaît : cacher)
  reinit(v) {
    const p = v.p;
    if (v.siege) { if (v.siege.pris === v) v.siege.pris = null; this.couvert(v.siege, false); v.siege = null; }
    p.assis = false; p.table = null; p.transition = null; p.jeu = null; p.danse = null; p.parle = false;
    v.mode = 0; v.but = 0; v.autoVerre = false;
    this.poserAssiette(v);
  }
  // chez Marc (après la relève) : quelques secondes au comptoir, puis on repart servi
  serviMarc(v) {
    const k = this.file.indexOf(v);
    if (k >= 0) { this.file.splice(k, 1); v.enFile = false; this.ranger(); }
    const r = this.rnd(), Q = this.c.jeu.portes, t = Q && Q.actif && Q.releve ? Q.ticketMarc() : null; // (son ticket : mission4.js)
    this.nMarc++;
    this.emporter(v, t ? t.lignes : r < 0.2 ? [['clos2025', 6]] : r < 0.32 ? [['coffret', 1]] : [['closRouge', 2]]);
    this.dire(v, this.choix(this.soiree ? TX.merciSoir : TX.merci), 2.2);
    this.partir(v.g);
  }
  // le verre servi (verres.js, au bar ou à table) : on le compte ; la réplique après la première gorgée
  surServi(v) {
    if (v.servi) return;
    v.servi = true; v.verreJ = true; v.autoVerre = false; v.p.servable = false; v.tRep = 0.75;
    this.nServis++;
    const g = v.g;
    if (g.act === 'bar') g.tAct = Math.max(g.tAct, 0) + 8 + this.rnd() * 6;
    if (g.act === 'table') g.tAct = Math.max(g.tAct, 12);
  }

  /* ------------------------------------------------------------ s'asseoir, se lever, danser */
  // s'asseoir à sa place (v.siege) : derrière le banc, on l'enjambe en se baissant (0,75 s) ; direct : d'un coup
  asseoir(v, direct = false) {
    const s = v.siege, p = v.p, grp = p.m.groupe, T = v.tr;
    v.but = 0; v.etat = 'repos'; v.mode = ASSOIT;
    this.poserAssiette(v);
    p.assis = true; p.y0 = s.y0; p.siege = BANC.assise - s.y0; p.table = v.enfant ? null : v.tab; v.tab.h = BANC.plateau - s.y0; p.regard = null; p.salut = false; p.jeu = null; p.danse = null;
    if (direct) { T.u = 1; T.leve = false; T.x1 = s.x; T.z1 = s.z; T.h1 = s.h; this.finTransition(v); p.sync(0, 0); return; }
    T.u = 0; T.d = 0.75; T.leve = false; T.x0 = p.pos.x; T.z0 = p.pos.z; T.h0 = p.hv; T.x1 = s.x; T.z1 = s.z; T.h1 = s.h;
    p.transition = 0; grp.position.set(p.pos.x, s.y0, p.pos.z); grp.rotation.y = p.hv;
  }
  // se lever (en se redressant, on enjambe le banc vers l'arrière) ; sa place est libérée tout de suite ; puis il va où
  // viser l'a envoyé
  lever(v) {
    const s = v.siege, p = v.p, grp = p.m.groupe, T = v.tr;
    if (!s) return;
    s.pris = null; this.couvert(s, false);
    p.jeu = null; p.parle = false; p.regard = null; p.servable = false;
    if (v.mode === ASSOIT) { T.leve = true; T.u = 1 - T.u; } else { T.u = 0; T.leve = true; }
    T.d = 0.65; T.x0 = grp.position.x; T.z0 = grp.position.z; T.h0 = grp.rotation.y; T.x1 = s.ax; T.z1 = s.az; T.h1 = grp.rotation.y;
    p.transition = 1; v.mode = LEVE;
  }
  // une image de la transition ; à la fin : assis (l'assiette sur la table), ou debout derrière le banc
  transition(v, dt, t) {
    const p = v.p, T = v.tr, grp = p.m.groupe;
    T.u = Math.min(1, T.u + dt / T.d);
    if (T.leve) {
      const kp = lisse((T.u - 0.2) / 0.8);
      grp.position.x = T.x0 + (T.x1 - T.x0) * kp; grp.position.z = T.z0 + (T.z1 - T.z0) * kp;
      p.transition = 1 - lisse(T.u);
    } else {
      const kr = lisse(T.u / 0.55), kp = lisse((T.u - 0.25) / 0.75);
      grp.position.x = T.x0 + (T.x1 - T.x0) * kp; grp.position.z = T.z0 + (T.z1 - T.z0) * kp; grp.rotation.y = T.h0 + angle(T.h1 - T.h0) * kr;
      p.transition = lisse((T.u - 0.15) / 0.85);
    }
    p.h = p.hv = grp.rotation.y; p.pos.set(grp.position.x, grp.position.y, grp.position.z);
    p.sync(dt, t);
    if (T.u >= 1) this.finTransition(v);
  }
  finTransition(v) {
    const p = v.p, T = v.tr, grp = p.m.groupe, s = v.siege;
    p.transition = null;
    if (T.leve) {
      p.assis = false; p.table = null; p.jeu = null; v.siege = null; v.mode = 0;
      p.placer(T.x1, T.z1, T.h1);
      return;
    }
    grp.position.set(T.x1, s.y0, T.z1); grp.rotation.y = T.h1; p.h = p.hv = T.h1; p.pos.copy(grp.position);
    v.mode = ASSIS; v.tRegard = 0; v.etat = 'repos';
    if (v.enfant) p.jeu = v.banc;
    this.couvert(s, true);
  }
  // debout, quoi qu'il fasse : assis, il se lève (la transition se joue en marchant vers son but) ; il arrête de danser
  debout(v) {
    if (!v.p) return;
    if (v.mode === ASSIS || v.mode === ASSOIT) this.lever(v);
    if (v.mode === DANSE) { v.mode = 0; v.p.danse = null; }
    v.but = 0;
  }
  // où danse le visiteur v (v.tx, v.tz, v.th) : un couple tourne lentement autour de son endroit, face à face ; les
  // autres en rond, tournés vers le milieu ; qui regarde, au bord de la piste, côte à côte
  posDanse(v) {
    const g = v.g;
    if (g.bord) {
      const s = g.bord, n = g.membres.length, o = (v.dRang - (n - 1) / 2) * 0.7;
      v.tx = s.x + Math.cos(s.h) * o; v.tz = s.z - Math.sin(s.h) * o; v.th = s.h;
      return;
    }
    const s = g.piste;
    if (!s) return;
    const b = this.battement, n = g.membres.length;
    if (g.couple && v.dRang < 2) {
      const a = s.a + b * 0.05 + (v.dRang ? Math.PI : 0);
      v.tx = s.x + Math.cos(a) * 0.4; v.tz = s.z + Math.sin(a) * 0.4;
    } else {
      const k = g.couple ? v.dRang - 2 : v.dRang, m = g.couple ? n - 2 : n, r = g.couple ? 0.95 : 0.3 + 0.13 * m, a = s.a + k / m * 6.2832 + (g.couple ? 0.8 : b * 0.01);
      v.tx = s.x + Math.cos(a) * r; v.tz = s.z + Math.sin(a) * r;
    }
    v.th = Math.atan2(s.x - v.tx, s.z - v.tz);
  }
  // il se met à danser (ou à regarder en tapant dans ses mains) ; direct : déjà lancé
  commencerDanse(v, direct = false) {
    const p = v.p, D = v.danse;
    v.but = 0; v.etat = 'repos'; v.mode = DANSE; v.dMes = -1; v.tourne = 0;
    this.poserAssiette(v);
    D.a = direct ? v.dA : 0; D.d = 0.8;
    this.styleDanse(v);
    p.danse = D; p.salut = false;
  }
  // le style de chacun, changé toutes les deux mesures : un couple se tient les mains (le plus souvent), les autres se
  // balancent, font des pas, lèvent les bras, tournent sur eux-mêmes ; les enfants sautent ; qui regarde tape dans ses mains
  styleDanse(v) {
    const D = v.danse, g = v.g, r = this.rnd();
    if (g.bord) { D.s = v.enfant && r < 0.5 ? SAUT : MAINS; return; }
    if (v.enfant) { D.s = r < 0.65 ? SAUT : r < 0.85 ? BRAS : BALANCE; return; }
    if (g.couple && v.dRang < 2) {
      // (les deux du couple changent ensemble : le premier décide)
      if (v.dRang === 1) { D.s = g.adultes[0].danse.s; return; }
      D.s = r < 0.7 ? COUPLE : r < 0.85 ? BALANCE : PAS;
      return;
    }
    D.s = r < 0.38 ? BALANCE : r < 0.7 ? PAS : r < 0.9 ? BRAS : BALANCE;
    if (r > 0.9) v.tourne = 2; // (un tour sur soi-même, en deux temps)
  }

  /* ------------------------------------------------------------ à chaque image */
  maj(dt, E) {
    if (!this.L) { if (this.actif) this.preparer(); return; }
    if (!this.actif && this.presents === 0 && !this.roulent()) { this.sons(0, null, dt); this.guirlandes(false); return; }
    const m = heureDe(E.minutes), cam = this.c.camera.position;
    this.c.camera.getWorldDirection(VU); // (vu : une fois par image)
    const ouvertes = this.actif && m >= P.ouverture && m < P.fermeture, nuit = m >= P.fermeture + 75 || m < 7 * 60;
    // la soirée commence : chacun finit bientôt ce qu'il fait (on va danser, s'attabler)
    const soir = ouvertes && m >= P.soiree;
    if (soir && !this.soiree) for (const g of this.groupes) if (g.etat === 'cour') { g.tAct = Math.min(g.tAct, g.act === 'table' ? 8 + this.rnd() * 30 : 2 + this.rnd() * 14); g.programme += 3; }
    this.soiree = soir;
    // un saut dans le temps (une nuit, un fondu), ou la nuit : plus personne ; la cour remplie si c'est encore ouvert
    const saut = this.mPrec !== null && Math.abs(E.minutes - this.mPrec) > 20;
    this.mPrec = E.minutes;
    if (saut || nuit) {
      // (un invité là au moment du saut, pas encore reparti : toujours là après, si c'est encore son heure ; remplir)
      if (saut) for (const g of this.invites) if (g.etat === 'cour' && !g.invite.parti) g.invite.venu = false;
      if (this.presents > 0 || this.roulent()) { for (const g of this.groupes) if (g.etat !== 'absent') this.disparaitre(g); this.file.length = 0; this.comptoir = null; }
      if (saut && ouvertes && !nuit) this.remplir();
      if (nuit) { this.sons(0, null, dt); this.guirlandes(false); return; }
    }
    if (this.actif && m >= P.fermeture) this.fermer();
    // la musique : le bal le soir (son battement : audio.js) ; sinon l'horloge du jeu, au même tempo
    const bt = son.battement();
    this.battement = bt >= 0 ? bt : this.battement + dt * BPM / 60;
    // les guirlandes : allumées le soir, tant qu'il reste du monde
    this.guirlandes(this.soiree || (m >= P.soiree && this.presents > 0));
    if (this.majCouverts) { this.majCouverts = false; this.couverts.instanceMatrix.needsUpdate = true; }
    const dc = Math.hypot(cam.x - COUR.x, cam.z - COUR.z);
    // les personnages, créés en approchant (une étape par image)
    if (this.aCreer.length && dc < CREER) this.creer(this.enCreation ? this.enCreation.v : this.aCreer[0], false);
    // les voitures qui repartent ; loin, elles sont déjà parties
    this.voitures(dt, E, dc > FIGE);
    if (dc > FIGE) { this.sons(0, null, dt); return; }
    this.majGrille();
    // les champs de distance demandés, un à la fois, par tranches (en attendant, on marche droit au but)
    if (!this.calcul && this.aChamp.length) { const s = this.aChamp.shift(); if (s.k >= 0) this.calcul = { s, C: this.grille.lancer(s.k) }; }
    if (this.calcul && this.grille.avancer(this.calcul.C, 2500)) { this.calcul.s.f = this.calcul.C.f; this.calcul = null; }
    this.n++;
    // les arrivées : vite au début, puis pour garder la cour pleine ; les clients d'abord quand la caisse est ouverte
    this.tArrivee -= dt;
    for (const g of this.groupes) if (g.etat === 'absent' && g.tRetour > 0) g.tRetour -= dt * (this.soiree ? 2.5 : 1);
    if (this.caisse && ouvertes) {
      // la caisse ouverte : les clients attendus bientôt arrivent tout de suite (créés en priorité ; sous les yeux s'il le faut,
      // au bout de trois secondes)
      for (let k = this.iCaisse; k < Math.min(this.clients.length, this.iCaisse + 7); k++) {
        const g = this.clients[k];
        if (g.etat !== 'absent' || g.fini) continue;
        if (!this.crees(g)) { this.prioriser(g); break; }
        this.tClient -= dt;
        if (this.tClient <= 0 && this.arriver(g, this.tClient < -3)) this.tClient = 1.2;
        break;
      }
    }
    const pop = this.soiree ? POP_SOIR : POP;
    if (ouvertes && this.tArrivee <= 0 && this.presents < pop) {
      // (avant la caisse, les quatre premiers clients arrivent parmi les premiers visiteurs, un groupe sur deux)
      let g = null;
      if (this.nArrivees % 2 === 0) for (const c of this.clients) if (c.etat === 'absent' && !c.fini && c.k < this.iCaisse + 4 && this.crees(c)) { g = c; break; }
      if (!g) for (const c of this.groupes) if (this.libreDe(c) && c.etat === 'absent' && c.tRetour <= 0 && this.crees(c) && this.presents + c.membres.length <= pop) { g = c; break; }
      if (g && this.arriver(g)) this.tArrivee = this.presents < 10 ? 2 + this.rnd() * 2 : this.soiree ? 3 + this.rnd() * 4 : 6 + this.rnd() * 6;
      else this.tArrivee = 1;
    }
    // les invités : à leur heure, une fois (créés d'abord) ; à l'heure de repartir (Clémence : son service du soir), ils
    // finissent ce qu'ils font et s'en vont
    for (const g of this.invites) {
      const I = g.invite;
      if (ouvertes && !I.venu && g.etat === 'absent' && m >= I.h0 && m < I.h1 - 30) {
        if (!this.crees(g)) this.prioriser(g);
        else if (this.arriver(g)) { I.venu = true; g.programme = PROGRAMME_INVITE; }
      }
      if (g.etat === 'cour' && m >= I.h1 && !I.parti) { I.parti = true; g.programme = 0; g.tAct = Math.min(g.tAct, 0); this.direInvite(g.chef, 'depart'); }
    }
    // la caisse : le prochain client prend la file (dans l'ordre), le comptoir, Marc après la relève
    if (this.caisse) {
      while (this.prochain < this.clients.length && this.clients[this.prochain].fini) this.prochain++;
      const g = this.clients[this.prochain];
      if (g && g.etat === 'cour' && this.file.length < this.slots.length && !this.occupe(g)) { this.enFile(g); this.prochain++; }
      const v = this.file[0];
      const arrive = v && Math.hypot(v.p.pos.x - this.slots[0].x, v.p.pos.z - this.slots[0].z) < 0.6;
      if (v && arrive && v.g.def && !v.g.fini) {
        if (this.comptoir !== v) { this.comptoir = v; this.dire(v, TX.bonjour[v.g.def.id] || 'Bonjour !', 2.6); }
      } else this.comptoir = null;
      if (v && arrive && (!v.g.def || v.g.fini) && this.marc && (v.tMarc += dt) > 4.5 + (v.i % 3)) this.serviMarc(v);
    }
    // les groupes : l'activité, son temps, la suivante ; repartir
    for (const g of this.groupes) if (g.etat !== 'absent') this.decider(g, dt, E);
    // chacun : marcher, s'arrêter, regarder, s'asseoir, danser ; animés de près à chaque image, plus loin une image sur deux
    // ou trois (qui se tient sans bouger, dès 12 m) ; à chaque image quand un véhicule lancé approche
    const J = E.joueur, dg = E.danger && Math.abs(E.danger.v) > 1 ? E.danger : null;
    this.tBravo -= dt;
    for (const v of this.gens) {
      if (!v.present) continue;
      const p = v.p, d2 = (p.pos.x - cam.x) ** 2 + (p.pos.z - cam.z) ** 2;
      v.dtA += dt;
      const fixe = v.etat === 'repos' && v.mode !== DANSE && v.mode !== ASSOIT && v.mode !== LEVE;
      const pas = d2 < (fixe ? 144 : PRES * PRES) ? 1 : d2 < MOYEN * MOYEN ? 2 : 3;
      if (pas > 1 && (this.n + v.i) % pas && !p.aServir && p.sautT <= 0 && !(dg && (p.pos.x - dg.x) ** 2 + (p.pos.z - dg.z) ** 2 < 225)) continue;
      const dtv = v.dtA; v.dtA = 0;
      this.vivre(v, dtv, E, J);
    }
    // personne ne se traverse ; ni le joueur à pied, ni les véhicules
    this.ecarter(J);
    for (const v of this.gens) if (v.present && v.mode !== ASSIS && v.mode !== ASSOIT && v.mode !== LEVE) E.pousser?.(v.p.pos, v.r);
    this.majBulles(dt);
    this.sons(dc, E, dt);
  }
  // une voiture roule encore (elle repart)
  roulent() { for (const pl of this.places) if (pl.roule) return true; return false; }
  // le groupe g : ce qu'il fait, combien de temps, la suite
  decider(g, dt, E) {
    if (g.etat === 'cour') {
      if (g.act === null) { this.choisir(g); return; }
      g.tTotal += dt;
      const chef = g.chef;
      if (chef.etat !== 'repos' || chef.but) return; // (pas encore arrivé)
      g.tAct -= dt;
      if (g.act === 'table') this.trinquer(g, dt, E);
      if (this.occupe(g)) return;
      // au bar, pendant la dégustation, on attend qu'on vienne servir (pas plus de deux minutes de plus)
      if (g.act === 'bar' && this.general(g) && g.tAct > -120 && this.c.jeu.portes?.etape === 'degustation' && this.aServir(g)) return;
      if (g.tAct <= 0) this.choisir(g);
    } else if (g.etat === 'part') {
      // (arrivés à la voiture, au bout de l'allée ; ou une minute plus tard, où qu'ils soient : ils disparaîtront hors de la vue)
      if (this.arrives(g)) {
        if (g.voiture >= 0 && this.places[g.voiture].chemin) { if (!this.embarquer(g)) g.etat = 'fin'; }
        else if (g.voiture < 0 && !g.loin) { g.loin = true; const s = this.loin; g.membres.forEach((v, i) => this.viser(v, s, s.x - i * 0.8, s.z + (i % 2) * 0.5, s.h, null)); }
        else g.etat = 'fin';
      }
      else if ((g.tTotal += dt) > 60) g.etat = 'fin';
    } else if (g.etat === 'fin') {
      const c = g.chef.p.pos;
      if (!this.vu(c.x, c.z) && (g.voiture < 0 || !this.vu(this.places[g.voiture].x, this.places[g.voiture].z))) this.disparaitre(g);
    }
  }
  // à table, de temps en temps, ceux qui sont assis lèvent leur verre ensemble (« Santé ! ») ; on l'entend de près
  trinquer(g, dt, E) {
    if ((g.tTchin -= dt) > 0) return;
    g.tTchin = 18 + this.rnd() * 22;
    let n = 0, qui = null;
    for (const v of g.adultes) if (v.mode === ASSIS && !(v.p.verre > 0) && !v.p.aServir) n++;
    if (n < 2 && !(n === 1 && this.rnd() < 0.3)) return;
    for (const v of g.adultes) if (v.mode === ASSIS && !(v.p.verre > 0) && !v.p.aServir) { v.p.verre = 4.4; v.p.tVerre = 0.2; v.autoVerre = true; if (!qui) qui = v; }
    const e = E.ego, d = Math.hypot(qui.p.pos.x - e.x, qui.p.pos.z - e.z);
    if (d < 9) { son.jouer('tchin'); this.dire(qui, this.choix(TX.tchin), 2); }
  }
  // un visiteur : un véhicule qui fonce sur lui (un saut de côté), le verre qu'on lui sert, marcher, s'arrêter, regarder ;
  // s'asseoir, assis, se lever ; danser
  vivre(v, dt, E, J) {
    const p = v.p, col = this.c.col, t = E.t;
    if (v.mode === ASSOIT || v.mode === LEVE) { this.transition(v, dt, t); return; }
    if (v.mode === ASSIS) { this.aTable(v, dt, t, J); return; }
    // le verre qu'on lui a servi : il le boit, il le repose
    if (v.verreJ && !(p.verre > 0) && !p.aServir) v.verreJ = false;
    const dg = E.danger;
    if (dg && Math.abs(dg.v) > 1.5 && p.sautT <= 0) {
      const sg = Math.sign(dg.v), fx = Math.sin(dg.h) * sg, fz = Math.cos(dg.h) * sg, rx = p.pos.x - dg.x, rz = p.pos.z - dg.z;
      const devant = rx * fx + rz * fz, cote = rx * fz - rz * fx;
      if (devant > -0.5 && devant < 3 + Math.abs(dg.v) * 0.9 && Math.abs(cote) < 2.4) {
        const s = Math.abs(cote) > 0.15 ? Math.sign(cote) : (v.i % 2 ? 1 : -1);
        // (qui dansait s'arrête ; il y reviendra)
        if (v.mode === DANSE) { v.mode = 0; p.danse = null; v.but = A_DANSER; v.etat = 'va'; v.tBloque = 0; v.dBest = 1e9; v.tProche = 0; }
        p.sauter(fz * s, -fx * s); this.dire(v, this.choix(TX.saut), 1.6);
      }
    }
    if (p.sautT > 0) { p.update(dt, 0, 0, 0, false, col, t); v.etat = v.etat === 'repos' ? 'va' : v.etat; return; }
    if (v.mode === DANSE) { this.danser(v, dt, t, J); return; }
    // on lui sert un verre, il le boit : il ne bouge pas (verres.js le tourne vers celui qui sert)
    if (p.aServir || p.verre > 0) {
      p.update(dt, 0, 0, 0, false, col, t);
      if (v.tRep > 0 && p.tVerre > 0 && (v.tRep -= dt) <= 0 && !(v.g.invite && this.direInvite(v, 'verre'))) this.dire(v, this.choix(this.buffetGarni ? TX.verre : VERRE_SANS), 3);
      return;
    }
    // un enfant suit son parent qui marche
    if (v.enfant && v.etat !== 'repos' && !v.but && v.parent && v.parent.etat === 'va') this.suivreParent(v, true);
    // qui danse en couple suit l'endroit de la piste qui tourne
    if (v.but === A_DANSER) this.posDanse(v);
    let dx = v.tx - p.pos.x, dz = v.tz - p.pos.z;
    const d = Math.hypot(dx, dz);
    // tout près sans pouvoir y être (quelqu'un, un véhicule garé dessus) : au bout de trois secondes, on s'arrête là (pas
    // dans la file : on y attend sa place ; pas un enfant dont le parent marche encore)
    if (v.etat === 'va' && d < 1.0 && !v.enFile && !(v.enfant && v.parent && v.parent.etat === 'va' && !v.but) && (v.tProche += dt) > 3) {
      // (derrière sa place, à table : il s'assoit quand même ; sur la piste, il danse là où il est)
      v.etat = 'repos'; p.v = 0;
      if (v.but === AU_SIEGE && v.siege) { this.asseoir(v); return; }
      if (v.but === A_DANSER && (v.g.piste || v.g.bord)) { this.commencerDanse(v); return; }
      v.tx = p.pos.x; v.tz = p.pos.z;
    }
    if (v.etat === 'va' && d > (v.g.etat === 'part' ? 0.5 : 0.22)) { // (qui repart n'a pas besoin d'être pile à sa portière)
      // la direction : de près, droit au but ; sinon en descendant le champ de distance de l'endroit visé
      if (d > 2.2 && v.spot) this.direction(v, p.pos.x, p.pos.z);
      else { V.x = dx / d; V.z = dz / d; }
      // bloqué (pas de progrès depuis deux secondes) : un pas de côté
      if (d < v.dBest - 0.25) { v.dBest = d; v.tBloque = 0; } else if ((v.tBloque += dt) > 2.2) { v.tBloque = 0; v.dBest = d; v.tCote = 0.8; const s = v.i % 2 ? 1 : -1; v.cx = -V.z * s; v.cz = V.x * s; }
      if (v.tCote > 0) { v.tCote -= dt; V.x = v.cx; V.z = v.cz; }
      const vit = Math.min(p.porte || p.saisir ? 1.0 : v.allure, 0.35 + d * 0.9);
      p.regard = J && Math.hypot(J.pos.x - p.pos.x, J.pos.z - p.pos.z) < 4 ? REGARD.set(J.pos.x, J.pos.y + 1.6, J.pos.z) : null;
      p.update(dt, V.x, V.z, 1, false, col, t, vit);
      // en arrivant, ils croisent le joueur : l'invitation reçue
      if (J && !v.g.dit && v === v.g.chef && v.g.etat === 'cour' && v.g.tTotal < 40 && Math.hypot(J.pos.x - p.pos.x, J.pos.z - p.pos.z) < 5) { v.g.dit = true; if (!(v.g.invite && this.direInvite(v, 'bonjour'))) this.dire(v, this.choix(this.soiree ? TX.arriveeSoir : TX.arrivee), 3); }
      return;
    }
    if (v.etat === 'va') {
      v.etat = 'repos'; p.v = 0; v.salue = false;
      // arrivé : derrière sa place à table, il s'assoit ; sur la piste, il danse
      if (v.but === AU_SIEGE && v.siege) { this.asseoir(v); return; }
      if (v.but === A_DANSER && (v.g.piste || v.g.bord)) { this.commencerDanse(v); return; }
    } else if (d > 0.7) { v.etat = 'va'; v.tBloque = 0; v.dBest = 1e9; v.tProche = 0; } // (écarté de sa place par un voisin, par un saut : il y revient)
    // arrêté : tourné vers ce qu'il regarde ; vers le joueur qui passe à pied (il le salue une fois)
    p.h = v.th;
    const dj = J ? Math.hypot(J.pos.x - p.pos.x, J.pos.z - p.pos.z) : 1e9;
    if (dj < 5 && !v.enFile) {
      p.regard = REGARD.set(J.pos.x, J.pos.y + 1.6, J.pos.z);
      if (dj < 3.2 && !v.salue && !p.porte && !v.accessoire?.visible) {
        v.salue = true; p.salut = !p.saisir;
        const auBuffet = v.place && v.place.sorte === 'buffet';
        if (v.g.invite && (this.direInvite(v, 'bonjour') || (auBuffet && this.direInvite(v, 'buffet')))) { /* (l'invité : sa réplique) */ }
        else if (this.tParle <= 0) this.dire(v, this.choix(v.enfant ? TX.enfant : v.place && v.place.sorte === 'bar' && !v.servi ? TX.attente : auBuffet ? TX.buffet : this.soiree ? TX.salutSoir : TX.salut), 2.6);
      } else p.salut = false;
    } else { p.regard = v.regard; p.salut = false; }
    // au bar, pas encore servi : on peut lui servir un verre (jamais à un enfant)
    p.servable = !v.enfant && !v.servi && !!v.place && v.place.sorte === 'bar' && v.g.etat === 'cour';
    if (col.resoudre(p.pos, p.r)) { /* (poussé contre le décor par un voisin : ramené) */ }
    p.sync(dt, t);
  }
  // assis à table : il mange (anim.js : poseTable), parle à ses voisins, regarde la piste le soir, le joueur qui passe ; le
  // verre qu'on lève ensemble ; on peut lui servir un verre (pas aux enfants)
  aTable(v, dt, t, J) {
    const p = v.p, g = v.g;
    if (v.verreJ && !(p.verre > 0) && !p.aServir) v.verreJ = false;
    if (v.autoVerre) { p.tVerre += dt; if ((p.verre -= dt) <= 0) { p.verre = 0; v.autoVerre = false; } }
    if (v.tRep > 0 && v.verreJ && p.tVerre > 0 && (v.tRep -= dt) <= 0 && !(v.g.invite && this.direInvite(v, 'verre'))) this.dire(v, this.choix(this.buffetGarni ? TX.verre : VERRE_SANS), 3);
    const dj = J ? Math.hypot(J.pos.x - p.pos.x, J.pos.z - p.pos.z) : 1e9;
    if (dj < 3.5) {
      p.regard = REGARD.set(J.pos.x, J.pos.y + 1.6, J.pos.z);
      if (dj < 2.6 && !v.salue && !v.enfant && v.g.invite && this.direInvite(v, 'bonjour')) v.salue = true;
      if (dj < 2.6 && !v.salue && this.tParle <= 0 && !v.enfant) { v.salue = true; this.dire(v, this.choix(this.buffetGarni ? TX.table : TABLE_SANS), 2.8); }
    } else if ((v.tRegard -= dt) <= 0) {
      // un voisin de table, la piste (le soir), devant soi
      v.tRegard = 2.5 + this.rnd() * 5;
      const r = this.rnd(), Q = this.L.piste;
      let w = null;
      for (const o of g.membres) if (o !== v && o.mode === ASSIS && (!w || this.rnd() < 0.5)) w = o;
      if (w && r < 0.65) p.regard = v.vise.set(w.p.pos.x, w.p.pos.y + (w.enfant ? 0.85 : 1.15), w.p.pos.z);
      else if (Q && this.soiree && r < 0.85) p.regard = v.vise.set(Q.x, 1.3, Q.z);
      else p.regard = null;
    }
    // parler : par moments
    if ((v.tParle -= dt) <= 0) { const on = !p.parle; p.parle = on; v.tParle = on ? 1.5 + this.rnd() * 3.5 : 3 + this.rnd() * 9; if (v.enfant && v.banc) v.banc.parle = on ? 1 : 0; }
    p.servable = !v.enfant && !v.servi && !(p.verre > 0) && g.etat === 'cour';
    p.sync(dt, t);
  }
  // sur la piste : à sa place (un couple qui tourne), en rythme (anim.js : poseDanse, le battement de la musique) ; le style
  // change toutes les deux mesures ; un tour sur soi-même de temps en temps ; on regarde son partenaire, le milieu, le joueur
  danser(v, dt, t, J) {
    const p = v.p, D = v.danse, g = v.g;
    this.posDanse(v);
    const k = 1 - Math.exp(-dt * 3);
    p.pos.x += (v.tx - p.pos.x) * k; p.pos.z += (v.tz - p.pos.z) * k;
    D.b = this.battement + v.dOff;
    D.a += (v.dA - D.a) * Math.min(1, dt * 1.2);
    const mes = Math.floor(this.battement / 8);
    if (mes !== v.dMes) { if (v.dMes >= 0) this.styleDanse(v); v.dMes = mes; }
    if (g.couple && v.dRang === 1 && !g.bord) D.s = g.adultes[0].danse.s; // (en couple, on danse le même pas)
    let h = v.th;
    // un couple : face à face (la distance entre eux pour les mains, anim.js)
    if (g.couple && v.dRang < 2 && !g.bord) {
      const o = g.adultes[1 - v.dRang];
      if (o && o.mode === DANSE) { h = Math.atan2(o.p.pos.x - p.pos.x, o.p.pos.z - p.pos.z); D.d = Math.hypot(o.p.pos.x - p.pos.x, o.p.pos.z - p.pos.z); p.regard = v.vise.set(o.p.pos.x, o.p.pos.y + 1.55, o.p.pos.z); }
      else { D.s = BALANCE; p.regard = null; }
    } else p.regard = null;
    if (v.tourne > 0) { v.tourne -= dt * BPM / 60; h += (2 - Math.max(0, v.tourne)) * Math.PI; }
    p.h = p.hv = h;
    // le joueur qui danse tout près, ou qui passe : on l'encourage
    const dj = J ? Math.hypot(J.pos.x - p.pos.x, J.pos.z - p.pos.z) : 1e9;
    if (dj < 4 && J.danse && this.tBravo <= 0 && this.tParle <= 0) { this.tBravo = 9; this.dire(v, this.choix(TX.joueurDanse), 2.4); }
    else if (dj < 2.8 && !v.salue && this.tParle <= 0) { v.salue = true; this.dire(v, this.choix(v.enfant ? TX.enfantDanse : D.s === MAINS ? TX.regarde : TX.danse), 2.4); }
    p.sync(dt, t);
  }
  // la direction (V) pour aller vers v.tx, v.tz par le champ de distance de v.spot (demandé s'il n'est pas encore là)
  direction(v, x, z) {
    const s = v.spot, G = this.grille;
    if (!s.f) {
      if (!s.demande && s.k >= 0) { s.demande = true; this.aChamp.push(s); }
      const dx = v.tx - x, dz = v.tz - z, d = Math.hypot(dx, dz) || 1; V.x = dx / d; V.z = dz / d; return;
    }
    let k = G.case(x, z);
    if (!G.libre(k)) k = G.proche(x, z);
    if (k < 0 || s.f[k] === 65535) { const dx = v.tx - x, dz = v.tz - z, d = Math.hypot(dx, dz) || 1; V.x = dx / d; V.z = dz / d; return; }
    let c = k;
    for (let i = 0; i < 5; i++) { const n = G.descente(c, s.f); if (n === c) break; c = n; }
    let ax = G.cx(c), az = G.cz(c);
    if (s.f[c] === 0) { ax = v.tx; az = v.tz; }
    const dx = ax - x, dz = az - z, d = Math.hypot(dx, dz);
    if (d < 0.05) { const ex = v.tx - x, ez = v.tz - z, l = Math.hypot(ex, ez) || 1; V.x = ex / l; V.z = ez / l; return; }
    V.x = dx / d; V.z = dz / d;
  }
  // personne ne se traverse : deux visiteurs trop près s'écartent l'un de l'autre ; le joueur à pied les écarte ; ceux qui
  // sont assis (dans l'emprise de la table) ne bougent pas
  ecarter(J) {
    const G = this.gens, n = G.length;
    for (let i = 0; i < n; i++) {
      const a = G[i];
      if (!a.present || a.p.sautT > 0 || a.mode === ASSIS || a.mode === ASSOIT || a.mode === LEVE) continue;
      const pa = a.p.pos;
      for (let j = i + 1; j < n; j++) {
        const b = G[j];
        if (!b.present || b.mode === ASSIS || b.mode === ASSOIT || b.mode === LEVE) continue;
        const pb = b.p.pos, dx = pb.x - pa.x, dz = pb.z - pa.z, R = (a.r + b.r) * 0.92, d2 = dx * dx + dz * dz;
        if (d2 >= R * R) continue;
        const d = Math.sqrt(d2) || 0.01, k = (R - d) / d * 0.5;
        // (celui qui est à sa place, au bar ou dans la file, bouge moins que celui qui passe)
        const ka = a.etat === 'repos' && b.etat !== 'repos' ? 0.25 : b.etat === 'repos' && a.etat !== 'repos' ? 1.75 : 1;
        pa.x -= dx * k * ka; pa.z -= dz * k * ka; pb.x += dx * k * (2 - ka); pb.z += dz * k * (2 - ka);
      }
      if (J) {
        const dx = pa.x - J.pos.x, dz = pa.z - J.pos.z, R = a.r + 0.34, d2 = dx * dx + dz * dz;
        if (d2 < R * R) { const d = Math.sqrt(d2) || 0.01; pa.x = J.pos.x + dx / d * R; pa.z = J.pos.z + dz / d * R; }
      }
    }
  }
  /* ------------------------------------------------------------ les voitures qui repartent
     Le long de l'allée : le moteur, puis elle se déboîte, descend l'allée au pas, attend au bout qu'aucune voiture ne
     passe sur la départementale, tourne à droite et s'éloigne (hors de la vue, ou au bout de son chemin, elle est partie) ;
     elle s'arrête devant le joueur, un véhicule, un visiteur, une autre voiture qui repart ; la nuit, ses phares. loin :
     d'un coup. */
  voitures(dt, E, loin) {
    for (const pl of this.places) {
      const R = pl.roule;
      if (!R) continue;
      const g = pl.g;
      if (loin) { this.finVoiture(pl, g); continue; }
      if (R.t > 0) { R.t -= dt; continue; }
      const C = R.C || pl.chemin, m = pl.m, x = m.position.x, z = m.position.z;
      // ce qui est devant elle : le joueur, ses véhicules, les visiteurs, une autre voiture qui repart
      DEV[0] = x; DEV[1] = z; DEV[2] = Math.sin(m.rotation.y); DEV[3] = Math.cos(m.rotation.y); DEV[4] = 12;
      // (la distance de ce qui est devant : on le suit au pas, on s'arrête à 3 m)
      const J = E.joueur;
      let a = J ? devant(J.pos.x, J.pos.z, 0.3) : 1e9;
      const aJ = a;
      for (const ve of this.c.jeu.vehicules || []) a = Math.min(a, devant(ve.p.pos.x, ve.p.pos.z, 1.0) - 1.6);
      for (const v of this.gens) if (v.present) a = Math.min(a, devant(v.p.pos.x, v.p.pos.z, 0.2));
      for (const q of this.places) if (q !== pl && q.roule && q.roule.t <= 0) {
        let d = devant(q.m.position.x, q.m.position.z, 0.9) - 2.2;
        // (deux voitures qui se déboîtent en même temps et se barrent la route l'une à l'autre : la plus avancée passe, à
        // égalité celle de la première place ; l'autre attend derrière)
        if (d < 3.2 && (q.roule.s < R.s - 0.01 || (Math.abs(q.roule.s - R.s) <= 0.01 && q.k > pl.k))) {
          const qx = q.m.position.x, qz = q.m.position.z, sx = Math.sin(q.m.rotation.y), sz = Math.cos(q.m.rotation.y), rx = x - qx, rz = z - qz, av = rx * sx + rz * sz;
          if (av > 0 && av < 12 && Math.abs(rx * sz - rz * sx) < 2.1 && av - 2.2 < 3.2) d = 1e9;
        }
        a = Math.min(a, d);
      }
      let bloque = a < 3.2;
      // (on ne se déboîte que si aucune autre voiture qui repart n'est tout près : chacune son tour)
      if (R.s < 0.3) for (const q of this.places) if (q !== pl && q.roule && q.roule.t <= 0 && q.roule.s >= 0.3 && Math.hypot(q.m.position.x - x, q.m.position.z - z) < 9) bloque = true;
      // au bout de l'allée : on regarde avant de s'engager à droite (une voiture qui arrive de la gauche dans la file qu'on
      // prend, à moins de 35 m ; une qui passe juste devant)
      if (R.s < C.route && R.s + 1.5 + R.v * 0.8 >= C.route) {
        let passe = false;
        for (const vo of E.voitures || []) { const dx = vo.x - ALLEE_X; if (vo.sens < 0 ? dx > -8 && dx < 35 : Math.abs(dx) < 6) passe = true; }
        R.arret += dt;
        if (passe || R.arret < 0.8) bloque = true;
      }
      const vmax = Math.min(R.s < C.route ? 3.4 : 10, Math.max(0.6, (a - 3.2) * 0.9));
      R.v = bloque ? Math.max(0, R.v - dt * 6) : R.v > vmax ? Math.max(vmax, R.v - dt * 4) : Math.min(vmax, R.v + dt * (R.s < C.route ? 1.6 : 2.4));
      // bloquée par le joueur un moment : un coup de klaxon
      R.bloque = bloque && R.v < 0.2 && aJ < 3.2 ? R.bloque + dt : 0;
      if (R.bloque > 6 && !R.klaxon) { R.klaxon = true; son.jouer('klaxon'); }
      R.s += R.v * dt;
      // (partie de là où un choc l'avait poussée, et coincée une demi-minute : elle s'en va hors de la vue)
      R.attente = bloque && R.v < 0.2 ? R.attente + dt : 0;
      if (R.s >= C.len - 0.5 || (R.s > C.route + 12 && !this.vu(x, z)) || (C !== pl.chemin && R.attente > 30 && !this.vu(x, z))) { this.finVoiture(pl, g); continue; }
      // la position sur le chemin, le cap vers un point un peu plus loin
      let i = R.i || 0;
      const P = C.pts;
      while (i < C.n - 2 && P[(i + 1) * 3 + 2] < R.s) i++;
      R.i = i;
      const o = i * 3, u = (R.s - P[o + 2]) / Math.max(0.01, P[o + 5] - P[o + 2]), px = P[o] + (P[o + 3] - P[o]) * u, pz = P[o + 1] + (P[o + 4] - P[o + 1]) * u;
      let j = i; while (j < C.n - 1 && P[j * 3 + 2] < R.s + 1.6) j++;
      const h = Math.atan2(P[j * 3] - px, P[j * 3 + 1] - pz);
      m.position.set(px, sol(px, pz), pz); m.rotation.y = h; m.updateMatrix();
      const es = m.userData.essieux; if (es) for (const e of es) e.rotation.x += R.v * dt / (m.userData.rayon || 0.32);
      const ph = m.userData.phares, on = UNI.uNuit.value > 0.15;
      if (ph && ph.groupe.visible !== on) { ph.groupe.visible = on; ph.flaque.visible = on; }
    }
  }
  finVoiture(pl, g) {
    this.garer(pl, false);
    if (g && g.etat === 'roule') { g.voiture = -1; g.etat = 'absent'; g.act = null; g.tRetour = 60 + this.rnd() * 40; }
  }

  /* ------------------------------------------------------------ les bulles, le son, les guirlandes */
  choix(l) { return l[Math.floor(this.rnd() * l.length)]; }
  // v dit texte pendant duree secondes (une des bulles partagées)
  dire(v, texte, duree) {
    let b = this.bulles.find(x => x.v === v) || this.bulles.find(x => x.o.t <= 0) || null;
    if (!b) { b = this.bulles[0]; for (const x of this.bulles) if (x.o.t < b.o.t) b = x; }
    b.v = v; this.c.hud.bulle(b.o, texte, duree);
    this.tParle = 4;
  }
  majBulles(dt) {
    this.tParle -= dt;
    for (const b of this.bulles) {
      const v = b.v;
      if (!v) continue;
      if (b.o.t <= 0 || !v.present) { b.v = null; continue; }
      const p = v.p, g = p.m.groupe, assis = v.mode === ASSIS || v.mode === ASSOIT || v.mode === LEVE;
      this.c.hud.placer(b.o, assis ? g.position.x : p.pos.x, (assis ? g.position.y - 0.45 : p.pos.y) + v.haut, assis ? g.position.z : p.pos.z, g.visible);
    }
  }
  // la rumeur de la foule et la sono, seulement près de la cour (audio.js) ; le soir, le bal, plus fort, entendu de plus loin
  sons(dc, E, dt) {
    if (!E) { if (this.tSon !== -1) { son.sono(0); this.tSon = -1; } return; }
    if ((this.tSon -= dt) > 0) return;
    this.tSon = 0.12;
    const e = E.ego, so = this.L.sono, enVehicule = !E.aPied, dedans = !!this.c.jeu.dedans;
    const m = heureDe(E.minutes), ouvertes = this.actif && m >= P.ouverture && m < P.fermeture;
    const ds = Math.hypot(e.x - so.x, e.z - so.z), loin = this.soiree ? 60 : 40, ks = ouvertes ? borne(1 - (ds - 6) / loin, 0, 1) * (enVehicule || dedans ? 0.35 : 1) : 0;
    son.sono(ks, this.soiree ? 1 : 0);
    if ((this.tFoule -= 0.12) > 0) return;
    this.tFoule = 0.35;
    const df = Math.hypot(e.x - COUR.x, e.z - COUR.z), kf = borne(1 - (df - 4) / 42, 0, 1) * (dedans ? 0.3 : 1);
    son.foule(kf * Math.min(1, this.presents / 8), this.presents);
  }
  // les guirlandes allumées (monde.js : lieux.portesOuvertes.lumieres, un enfant du décor) : les ampoules et leurs flaques
  // de lumière au sol, plus vives à la nuit
  guirlandes(on) {
    const G = this.L && this.L.lumieres;
    if (!G) return;
    if (on !== this.allumees) { this.allumees = on; G.mesh.visible = on; }
    // (au premier allumage, les flaques posées au ras du sol, les dalles comprises (relief.js) : plus haut, elles
    // éclaireraient les chaussures comme si l'on marchait dedans)
    if (on && !G.pose) {
      G.pose = true;
      const pa = G.mesh.geometry.attributes.position;
      for (let i = G.sol0; i < pa.count; i++) pa.setY(i, sol(pa.getX(i), pa.getZ(i)) + 0.02);
      pa.needsUpdate = true; G.mesh.geometry.computeBoundingSphere();
    }
    if (on) G.mesh.material.opacity = 0.4 + 0.6 * UNI.uNuit.value;
  }

  /* ------------------------------------------------------------ les ombres de contact */
  taches(t, vu) {
    if (!this.L || (!this.actif && this.presents === 0 && !this.roulent())) return;
    for (const v of this.gens) {
      if (!v.present) continue;
      const p = v.p, g = p.m.groupe, assis = v.mode === ASSIS || v.mode === ASSOIT || v.mode === LEVE;
      const x = assis ? g.position.x : p.pos.x, z = assis ? g.position.z : p.pos.z;
      if (vu(p.m, x, z)) t.poser(x, z, v.enfant ? 0.3 : 0.4, v.enfant ? 0.3 : 0.4, 0, assis ? g.position.y : p.pos.y);
    }
    for (const pl of this.places) if (pl.m && pl.m.visible) t.poser(pl.m.position.x, pl.m.position.z, 1.1, 2.25, pl.m.rotation.y, 0);
  }
}
const REGARD = new THREE.Vector3();
// ce qui est devant une voiture qui repart (voitures) : DEV = [x, z, cap x, cap z, portée] de la voiture ; rend la distance
// devant elle (1e9 : rien dans son couloir)
const DEV = new Float64Array(5);
function devant(ox, oz, r) { const rx = ox - DEV[0], rz = oz - DEV[1], a = rx * DEV[2] + rz * DEV[3], c = rx * DEV[3] - rz * DEV[2]; return a > 0 && a < DEV[4] && Math.abs(c) < 1.2 + r ? a : 1e9; }
// les activités (choisir : leur poids, dans cet ordre)
const ACTS = ['bar', 'buffet', 'chene', 'flane', 'table', 'danse', 'regarde'];
const POIDS = new Float64Array(ACTS.length);
