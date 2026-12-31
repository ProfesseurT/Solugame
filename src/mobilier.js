// Le mobilier de la rue qu'on renverse, et les services techniques qui le remettent d'aplomb (Teddy, 01/12/2026 : « tout ce
// qui est poteau ou panneau, tu les fais sauter quand on passe dessus en voiture, y'aura des mecs qui viendront les
// remplacer des fois »).
//
// Le registre, pendant la construction du monde (monde.js, quartier.js, tunnel.js) : renversable(genre, x, z) note un poteau
// ou un panneau, son pied en (x, z) ; it.geos(...) marque ses géométries du décor fusionné (userData.plage : monde.js, Grille,
// note la plage de ses triangles dans le maillage de son quartier), it.face(g) sa face dans l'atlas des enseignes (la plage de
// ses sommets), it.boite(b) ses boîtes de collision (it.differee(q) : une boîte posée plus tard, lier la relie), it.nuit la
// flaque de sa lampe la nuit, it.fils les travées de fils qu'il porte (le poteau électrique), it.tache sa tache de contact.
// MOBILIER.liste : tous (lieux.mobilier).
//
// En jeu (Mobilier, branché dans main.js) :
// - heurter(tr, genre, dt), avant la physique du véhicule conduit (vehicules.js : le mur ne répond pas) : un véhicule à
//   moteur (voiture, van, tracteur, enjambeur, car ; pas le vélo ni à pied) qui touche un poteau debout le renverse. Ses
//   triangles sont recopiés dans un petit maillage à lui (la même matière : rien à compiler), les originaux cachés sans rien
//   redessiner d'autre (leurs indices sur un même sommet, seule leur plage repart à la carte graphique), sa boîte retirée.
//   Il pivote sur son pied dans le sens du choc ; lancé, il saute un peu et glisse ; puis il reste couché par terre, visible,
//   sans gêner personne. Le véhicule est secoué et perd un peu de vitesse selon ce qu'il a heurté (un panneau : presque
//   rien ; un poteau de bois : plus), jamais arrêté net comme contre un mur. Un son (la tôle, la fonte, le bois qui craque,
//   le plastique), des éclats. Un réverbère renversé s'éteint (sa flaque de lumière, sa lampe) ; un poteau électrique emporte
//   ses deux travées de fils.
// - maj(dt, c), à chaque image : la chute ; plus tard, le remplacement. Une à deux heures du jeu après le choc, aux heures
//   des services techniques (du lundi au vendredi, hors jours fériés, de 7 h 30 à 18 h ; sinon le jour ouvré suivant, entre
//   7 h 30 et 9 h), si on le regarde à moins de 150 m, une équipe vient : la camionnette blanche des services techniques
//   apparaît garée tout près, hors de la vue (et à plus de 4,6 m des routes : la conduite assistée ne voit pas les boîtes du
//   décor), deux agents en gilet de signalisation en descendent, l'un pose un cône, ils emportent le poteau tombé à la
//   camionnette (à deux s'il est long), en rapportent un neuf, le relèvent, reprennent le cône et remontent ; la camionnette
//   repart hors de la vue. D'autres poteaux tombés tout près : la même équipe enchaîne. Loin, ou sans qu'on regarde, il est
//   simplement remis, sans équipe, hors de la vue (tout près sans qu'on le regarde : une heure du jeu plus tard) ; jamais
//   sous un véhicule du joueur ni sous ses pieds (on attend qu'il s'en aille). Les agents s'écartent des véhicules comme les
//   passants (main.js : passantVit ; en mode WTF, on les aplatit comme eux, un gag), les voitures de la départementale les
//   voient (obstacles). On s'en éloigne (280 m) : tout est fini d'un coup.
// - camionnettes : la camionnette garée de l'équipe ({ m, x, z, h, boite }, m : un modèle de voiture(), engins.js) ; on peut
//   la prendre (main.js), prendre(c) le dit à l'équipe, qui finit à pied.
// Rien de calculé loin du véhicule conduit (une grille de 8 m) ; aucun appel de dessin de plus tant que rien n'est renversé ;
// un petit maillage par poteau tombé (deux pour un panneau : sa face dans l'atlas).
// Ce qui l'arrête (JOURNAL, lot 44, « Reste » : il se couchait par-dessus une clôture, un mur, dans une façade, sur une
// voiture) : avant sa chute, on cherche où il peut se coucher (ou : le décor fusionné le long de sa chute, coupé par trois
// plans verticaux, son axe et ses deux bords ; les boîtes de collision, pour ce qui n'est pas dans le décor fusionné, les
// troncs, les voitures garées ; les rangs de vigne) : couché par terre s'il y a la place (sa glissade réduite d'autant), sinon
// à côté (100 degrés du choc au plus : par terre, il ne traverse rien ; appuyé, sur ce qu'on ne connaît que par sa boîte, il
// faut deviner sa hauteur), sinon appuyé contre l'obstacle, penché ; tout contre un mur, sans pouvoir pencher, il reste
// debout (sa boîte arrête le véhicule) ; jamais dedans.
// Ce que voient les autres d'un poteau couché (COUCHES : sa trace au sol, un segment et son rayon, refaite à chaque image
// d'après son maillage) : les voitures de la départementale (vehicules.js), celles du château (village.js), le car
// (autocar.js), la conduite assistée (pilote.js) ralentissent, s'arrêtent devant, le contournent s'il y a la place, ou
// attendent ; jamais à travers.
// Les boîtes aux lettres et les poubelles (Teddy, 09/12/2026 : « les boites aux lettres ne se detruisent pas : il faut et
// poubelles aussi avec un effet de lettre ou detritus qui volent » ; qui les remet ? « Comme les poteaux ») : la boîte aux
// lettres sur son poteau de bois au bord de la route du château, les poubelles à roulettes des maisons du bourg et de
// Solumatic, les corbeilles de rue du quartier des Varennes et de l'entrée de Solumatic (GENRES : boite, poubelle,
// corbeille ; pas les conteneurs de tri du supermarché ni ses bacs à quatre roues, ni la benne de l'imprimerie : trop lourds
// pour basculer sous un choc, ils seraient poussés ; ni les boîtes fixées à un mur, à un pilier). Leur porte, leur couvercle
// (it.abattant : un maillage à part, sur sa charnière) s'ouvre au choc et bute à son ouverture la plus grande ; lancée, une
// poubelle s'envole en tournoyant autour de son milieu et retombe couchée (envol) ; une corbeille roule une fois par terre ;
// la boîte aux lettres, plantée, casse au pied et se couche là. Ce qu'elles contiennent s'envole (jaillir : des lettres, des
// enveloppes, des publicités ; des papiers, des canettes, une bouteille, des épluchures), le papier plane (particules.js,
// Debris), le reste se répand quand elle touche le sol ; une part reste par terre jusqu'à l'équipe, qui ne remplace rien :
// elle relève l'objet (une poubelle ramenée à sa place en la roulant) et ramasse ce qui en est tombé (redresser). Un vélo
// lancé les renverse aussi. Gardées dans la sauvegarde avec ce qui est par terre.
import * as THREE from 'three';
import { MAT, B, C, T, fusion, indexer, compacter } from './modeles.js';
import { sol } from './relief.js';
import { hasard, versAngle, lisse, borne, jourDe, heureDe, jourSemaine, ferie } from './outils.js';
import { persoPas, tirerApparence } from './perso.js';
import { Passant } from './pieton.js';
import { voiture } from './engins.js';
import { lod } from './lod.js';
import { TRAVAUX } from './textes.js';
import { Debris, DEBRIS } from './particules.js'; // (ce qui vole d'une boîte aux lettres, d'une poubelle)
import { succes } from './succes.js'; // (le carnet)

/* ---------------------------------------------------------------- le registre (construction du monde) */
export const MOBILIER = { liste: [], ao: null }; // (ao : le maillage des taches de contact, monde.js)
// Les poteaux par terre (qui tombent, couchés, appuyés), vus de ceux qui roulent : { couche: true, x0, z0, x1, z1 (le pied,
// la tête, au sol), x, z (le milieu), r (sa demi-largeur, et la marge), v: 0, it }. Refaite à chaque image (Mobilier : maj) ;
// vide tant que rien n'est renversé.
export const COUCHES = [];
// La distance au sol de (x, z) au poteau couché o, et où, le long de lui (0 au pied, 1 à la tête) : SEG.d, SEG.t, SEG.x, SEG.z
export const SEG = { d: 0, t: 0, x: 0, z: 0 };
export function distCouche(o, x, z) {
  const ex = o.x1 - o.x0, ez = o.z1 - o.z0, l2 = ex * ex + ez * ez || 1, t = Math.max(0, Math.min(1, ((x - o.x0) * ex + (z - o.z0) * ez) / l2));
  SEG.t = t; SEG.x = o.x0 + ex * t; SEG.z = o.z0 + ez * t; SEG.d = Math.hypot(x - SEG.x, z - SEG.z);
  return SEG.d;
}
class Meuble {
  constructor(genre, x, z) {
    this.genre = genre; this.x = x; this.z = z; this.k = MOBILIER.liste.length;
    this.plage = { morceaux: [], it: this }; this.atlas = { morceaux: [] };
    this.nuits = []; this.fils = []; this.taches = []; this.boites = [];
    // en jeu : debout, tombe (il tombe), couche (par terre), equipe (l'équipe s'en occupe)
    this.rang = undefined; // (son rang au registre : Mobilier ; 2, ceux de la coopérative, cooperative.js ; 3, ceux de la rue du Chevet, monde.js ; 4, ceux du Vieux Bourg, vieuxbourg.js)
    this.etat = 'debout'; this.g = null; this.chute = null; this.du = 0; this.h = 1; this.y0 = 0;
    this.large = 0.15; this.obs = null; // (sa demi-largeur, d'après son maillage ; ce que voient ceux qui roulent : COUCHES)
    this.iNuit = undefined; // (sa flaque dans les lumières de Solumatic : monde.js)
    this.ab = null; this.gAb = null; // (sa porte, son couvercle : abattant ; son maillage, renversé)
  }
  // ses géométries du décor fusionné (Grille) ; rend la liste, à pousser telle quelle
  geos(...gs) { for (const g of gs) g.userData.plage = this.plage; return gs; }
  // sa face dans l'atlas des enseignes (Atlas : poser, copie)
  face(g) { if (g) g.userData.plage = this.atlas; return g; }
  boite(b) { this.boites.push(b); return b; }
  // une boîte posée plus tard (le tableau [x0, z0, x1, z1] d'une liste) : lier(q, b) la relie quand elle est posée
  differee(q) { q.meuble = this; return q; }
  nuit(m, i0, n) { this.nuits.push({ m, i0, n }); }
  // sa porte, son couvercle : ses géométries (rend la liste, à pousser telle quelle), sa charnière en (hx, hy, hz), d'axe
  // horizontal (ax, az) : tourné d'un angle positif autour de lui, il s'ouvre ; max : son ouverture la plus grande (rad)
  abattant(hx, hy, hz, ax, az, max, ...gs) {
    this.ab = { plage: { morceaux: [], it: this }, x: hx, y: hy, z: hz, ax, az, max };
    for (const g of gs) g.userData.plage = this.ab.plage;
    return gs;
  }
  tache(a0, a1) { this.taches.push({ a0, a1, alpha: null }); }
}
export function renversable(genre, x, z) { const it = new Meuble(genre, x, z); MOBILIER.liste.push(it); return it; }
// une boîte posée plus tard (plusTard) : si son tableau est marqué (differee), elle revient à son poteau
export function lier(q, b) { if (q.meuble) q.meuble.boites.push(b); return b; }

/* ---------------------------------------------------------------- ce que pèse chaque sorte de mobilier */
// masse : 0 (une balise de plastique) à 1 (un poteau de bois de 8,6 m) ; elle règle la chute (plus lente), la glissade et le
// saut (moindres), ce que perd le véhicule (perte : la part de sa vitesse, à pleine vitesse), le son et les éclats
const GENRES = {
  panneau: { masse: 0.12, son: 'tole', perte: 0.05, eclat: 0xb9bcc2 },
  grand: { masse: 0.45, son: 'tole', perte: 0.16, eclat: 0x5d6b78 },
  reverbere: { masse: 0.55, son: 'fonte', perte: 0.16, eclat: 0x2d2d33, verre: true },
  lampadaire: { masse: 0.5, son: 'tole', perte: 0.14, eclat: 0x3b3f46, verre: true },
  lanterne: { masse: 0.35, son: 'fonte', perte: 0.1, eclat: 0x3b3f46, verre: true },
  poteau: { masse: 1, son: 'bois', perte: 0.32, eclat: 0x8a6a48 },
  balise: { masse: 0.06, son: 'plastique', perte: 0.02, eclat: 0xf1ece2 },
  potelet: { masse: 0.22, son: 'tole', perte: 0.06, eclat: 0x3b3f46 },
  borne: { masse: 0.3, son: 'tole', perte: 0.08, eclat: 0x3b3f46, verre: true },
  // (09/12/2026) la boîte aux lettres sur son poteau de bois (ancre : planté, il casse au pied, elle se couche là), la
  // poubelle à roulettes et la corbeille de rue (voltige : lancées, elles s'envolent en tournoyant ; rouler : la corbeille
  // roule une fois par terre) ; légères, un vélo lancé les renverse aussi (velo) ; l'équipe les relève et ramasse ce qui en
  // est tombé, sans pièce neuve (redresser) ; contenu : ce qui en sort (CONTENUS) ; bouche : la hauteur de leur ouverture,
  // rapportée à la leur ; eclats : la part d'éclats d'un poteau ; lateral : chassée de côté d'autant (1 : à 45 degrés)
  boite: { masse: 0.2, son: 'boite', perte: 0.04, eclat: 0x4a3324, eclats: 0.4, contenu: 'lettres', bouche: 0.88, redresser: true, ancre: true, velo: true, lateral: 0.8 },
  poubelle: { masse: 0.15, son: 'bac', perte: 0.035, eclat: 0x3d5a4a, eclats: 0.25, contenu: 'detritus', bouche: 0.96, redresser: true, voltige: true, velo: true, lateral: 1.1 },
  corbeille: { masse: 0.12, son: 'corbeille', perte: 0.03, eclat: 0x2f5d3a, eclats: 0.25, contenu: 'corbeille', bouche: 0.95, redresser: true, voltige: true, rouler: true, velo: true, lateral: 1.1 },
};
// (les genres du 09/12/2026, rangés après les autres au registre : les numéros des poteaux d'une partie enregistrée avant
// ne bougent pas)
const NOUVEAUX = new Set(['boite', 'poubelle', 'corbeille']);
// Ce qui sort d'une boîte aux lettres, d'une poubelle, d'une corbeille (particules.js : DEBRIS) : au choc, ce qui
// s'envole (choc : [nom, poids au tirage]) ; quand elle touche le sol, ce qui se répand de sa bouche (sol) ; combien, d'un
// choc léger à un choc fort (n, nSol) ; pubs : une ou deux publicités en tête (Teddy : des lettres, des enveloppes blanches,
// kraft, « une ou deux publicités colorées ») ; noir : un sac noir noué, une fois sur deux, en tête de ce qui se répand
const CONTENUS = {
  lettres: { choc: [['lettre', 5], ['kraft', 3]], sol: [['lettre', 3], ['kraft', 2]], n: [5, 12], nSol: [1, 3], pubs: true },
  detritus: { choc: [['papier', 4], ['froisse', 3], ['sac', 2], ['epluchure', 2.5], ['canette', 1.5], ['trognon', 0.5]], sol: [['canette', 3], ['bouteille', 1.2], ['froisse', 2], ['epluchure', 2], ['trognon', 1], ['papier', 1]], n: [6, 15], nSol: [3, 7], noir: true },
  corbeille: { choc: [['papier', 3], ['froisse', 3], ['epluchure', 1], ['canette', 1.5]], sol: [['canette', 2], ['bouteille', 1], ['froisse', 2], ['papier', 1], ['trognon', 1]], n: [4, 10], nSol: [2, 4] },
};
const LOURDS = new Set(['canette', 'bouteille', 'noir', 'trognon']); // (ce qui se répand reste par terre jusqu'à l'équipe)
const MOTEUR = new Set(['tracteur', 'van', 'voiture', 'enjambeur', 'car', 'etroit', 'vendangeuse', 'enjambeurC', 'elevateur', 'gerbeur']); // (pas le vélo ; les machines de la coopérative, main.js : MACHINES)
const V_VELO = 4.2; // m/s : un vélo plus lancé que ça renverse une poubelle, une corbeille, une boîte aux lettres
const CASE = 8;
const REM = { Z0: -3.25, Z1: 2.95, W: 2.3 }; // (la remorque de palox attelée : remorque.js, REMORQUE)
// les heures des services techniques : du lundi au vendredi, hors jours fériés (outils.js), de 7 h 30 à 18 h
const VOIRIE = [7 * 60 + 30, 18 * 60];
const ouvrable = m => { const j = jourDe(m), s = jourSemaine(j), h = heureDe(m); return s >= 1 && s <= 5 && !ferie(j) && h >= VOIRIE[0] && h < VOIRIE[1]; };
const PROCHE = 150;   // m : à moins de ça (de la caméra), une équipe vient ; plus loin, il est remis sans équipe
const LOIN = 230;     // m : au-delà, remis même s'il est dans le champ (la brume)
const ABANDON = 280;  // m : on s'éloigne de l'équipe au travail : tout est fini d'un coup
const BLANC = '#f1f0ea';
// la tenue des agents (perso.js : signalisation, le gilet orange et ses bandes) ; le reste tiré au sort (tirerApparence)
const TENUES = [
  { tenue: 'pull', haut: '#2f4a6b', col: '#2f4a6b', bas: '#353a42', chaussures: '#2a2420', signalisation: '#ff7a1a' },
  { tenue: 'veste', haut: '#2f4a6b', col: '#24324a', bas: '#2c3038', chaussures: '#2a2420', signalisation: '#ff7a1a', chapeau: 'casquette', chapeauC: '#2f4a6b' },
];
// les mains : le poteau sur l'épaule droite (repère du personnage : +x à sa gauche, +z devant) ; le poteau qu'on relève
const EPAULE = { d: [-0.21, 1.55, 0.3], g: [-0.08, 1.5, -0.2] };
const TENIR = { d: [-0.12, 1.22, 0.4], g: [0.1, 1.05, 0.42] };

const AXE = new THREE.Vector3(), V3 = new THREE.Vector3(), Q0 = new THREE.Quaternion(), SONDE = new THREE.Vector3();
const Q1 = new THREE.Quaternion(), AXE_Y = new THREE.Vector3(0, 1, 0), AXE_AB = new THREE.Vector3(), V4 = new THREE.Vector3(), RESTES = [];
// la porte, le couvercle de it ouvert de a (rad) : son maillage tourné sur sa charnière
function ouvrir(it, a) { if (it.gAb) it.gAb.quaternion.setFromAxisAngle(AXE_AB.set(it.ab.ax, 0, it.ab.az), a); }
// le cap (dx, dz) et l'angle th depuis la verticale : le poteau penché vers (dx, dz) (son axe y local y pointe)
function orienter(q, dx, dz, th) { AXE.set(dz, 0, -dx); return q.setFromAxisAngle(AXE, th); }

/* ---------------------------------------------------------------- où il peut tomber
   Les triangles du décor fusionné autour du pied (TRI : neuf flottants chacun, relevés une fois par chute) ; ce que la
   chute y touche, dans le plan vertical de chaque direction essayée. PTS : les points touchés (x, z), pour savoir si une
   boîte de collision est déjà dans le décor (sa hauteur est alors connue) ; une boîte sans décor (un tronc, une voiture
   garée, une haie) : sa hauteur d'après ce qu'elle est. */
const MT = T; // (les types de matière, modeles.js : le feuillage ne l'arrête pas)
const TRI = { n: 0, p: new Float32Array(9 * 2048) };
const PTS = { n: 0, p: new Float32Array(2 * 512) };
const S0 = 0.3;          // m : ce qui touche son axe ne compte pas (debout, il le traversait déjà : un avant-toit au-dessus de lui ;
                         // un mur tout contre lui, sa boîte le voit)
const BAS = 0.4;         // m : au ras de son pied (moins de 0,5 m), plus bas que ça : son socle, une bordure
const AU_SOL = 0.3;      // m : couché par terre, il passe par-dessus ce qui est plus bas (une bordure, une dalle)
const ECARTS = [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.4, -1.4, 1.75, -1.75]; // (les directions essayées, depuis celle du choc ; le côté où il part d'abord)
const COINCE = 0.12;     // rad : nulle part il ne penche plus que ça (tout contre un mur, sous un avant-toit) : il ne tombe pas
const ESSAI = { ux: 0, uz: 0, libre: 0, th: 0 };
// où le rayon (x, z) + (ux, uz) s entre dans la boîte b élargie de w, pour s de 0 à L (ou Infinity)
function entree(b, x, z, ux, uz, w, L) {
  let px, pz, dx, dz, hx, hz;
  if (b.o) { const o = b.o; px = (x - o.cx) * o.co - (z - o.cz) * o.si; pz = (x - o.cx) * o.si + (z - o.cz) * o.co; dx = ux * o.co - uz * o.si; dz = ux * o.si + uz * o.co; hx = o.hw + w; hz = o.hd + w; }
  else { const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2; px = x - cx; pz = z - cz; dx = ux; dz = uz; hx = (b.x1 - b.x0) / 2 + w; hz = (b.z1 - b.z0) / 2 + w; }
  let t0 = 0, t1 = L;
  for (const [p, d, hh] of [[px, dx, hx], [pz, dz, hz]]) {
    if (Math.abs(d) < 1e-9) { if (Math.abs(p) > hh) return Infinity; continue; }
    let a = (-hh - p) / d, c = (hh - p) / d; if (a > c) { const e = a; a = c; c = e; }
    if (a > t0) t0 = a; if (c < t1) t1 = c; if (t0 > t1) return Infinity;
  }
  return t0;
}
// (x, z) dans la boîte b élargie de e ?
function dansBoite(b, x, z, e) {
  if (b.o) { const o = b.o, lx = (x - o.cx) * o.co - (z - o.cz) * o.si, lz = (x - o.cx) * o.si + (z - o.cz) * o.co; return Math.abs(lx) <= o.hw + e && Math.abs(lz) <= o.hd + e; }
  return x >= b.x0 - e && x <= b.x1 + e && z >= b.z0 - e && z <= b.z1 + e;
}

/* ---------------------------------------------------------------- les copies et les caches */
// Les triangles de morceaux du décor fusionné (indices i0 à i0 + n de chaque maillage), recopiés dans une géométrie à part,
// leur pied (px, py, pz) à l'origine ; mêmes attributs, déjà compactés (modeles.js : compacter), sans le vent. Une lampe y
// devient une pièce peinte : par terre, elle ne s'allume plus (T.lampe). (py : le bas de son origine ; sinon, son point le
// plus bas : la charnière d'une porte, d'un couvercle)
function copierDecor(morceaux, px, pz, py) {
  let n = 0; for (const mo of morceaux) n += mo.n;
  const ref = morceaux[0].m.geometry.attributes, noms = Object.keys(ref).filter(k => k !== 'aVent');
  const vus = new Map(), src = [], index = new Uint32Array(n);
  let k = 0;
  for (const mo of morceaux) {
    const ix = mo.orig || mo.m.geometry.index.array.subarray(mo.i0, mo.i0 + mo.n), base = mo.m.id * 16777216;
    for (let i = 0; i < mo.n; i++) {
      const v = ix[i], cle = base + v;
      let u = vus.get(cle);
      if (u === undefined) { u = src.length / 2; vus.set(cle, u); src.push(mo.m.geometry, v); }
      index[k++] = u;
    }
  }
  const nv = src.length / 2, g = new THREE.BufferGeometry();
  let y0 = Infinity;
  for (const nom of noms) {
    const a0 = ref[nom], s0 = a0.itemSize, out = new a0.array.constructor(nv * s0);
    for (let u = 0; u < nv; u++) {
      const a = src[2 * u].attributes[nom], v = src[2 * u + 1];
      if (!a) continue;
      const s = a.itemSize, A = a.array, m = Math.min(s, s0);
      for (let j = 0; j < m; j++) out[u * s0 + j] = A[v * s + j];
      for (let j = m; j < s0; j++) out[u * s0 + j] = a0.normalized ? 255 : 1; // (une couleur sans alpha : opaque)
    }
    if (nom === 'position') { if (py !== undefined) y0 = py; else for (let u = 0; u < nv; u++) y0 = Math.min(y0, out[u * 3 + 1]); for (let u = 0; u < nv; u++) { out[u * 3] -= px; out[u * 3 + 1] -= y0; out[u * 3 + 2] -= pz; } }
    if (nom === 'aMat') for (let u = 0; u < nv; u++) if (out[u] === T.lampe) out[u] = T.lisse;
    g.setAttribute(nom, new THREE.BufferAttribute(out, s0, a0.normalized));
  }
  g.setIndex(new THREE.BufferAttribute(nv < 65536 ? Uint16Array.from(index) : index, 1));
  g.computeBoundingSphere();
  return { g, y0 };
}
// Sa face dans l'atlas des enseignes (les sommets i0 à i0 + n du maillage des enseignes : les triangles qui n'ont que ceux-là)
function copierFace(morceaux, px, py, pz) {
  const m = morceaux[0].m, ga = m.geometry, ix = ga.index ? ga.index.array : null, noms = Object.keys(ga.attributes);
  const map = new Map(), ordre = [], tri = [];
  for (const mo of morceaux) {
    const a = mo.i0, b = mo.i0 + mo.n, dans = v => v >= a && v < b;
    const nt = ix ? ix.length : ga.attributes.position.count;
    for (let t = 0; t < nt; t += 3) {
      const v0 = ix ? ix[t] : t, v1 = ix ? ix[t + 1] : t + 1, v2 = ix ? ix[t + 2] : t + 2;
      if (!dans(v0) || !dans(v1) || !dans(v2)) continue;
      for (const v of [v0, v1, v2]) { let u = map.get(v); if (u === undefined) { u = ordre.length; map.set(v, u); ordre.push(v); } tri.push(u); }
    }
  }
  if (!tri.length) return null;
  const g = new THREE.BufferGeometry();
  for (const nom of noms) {
    const a = ga.attributes[nom], s = a.itemSize, out = new a.array.constructor(ordre.length * s);
    for (let u = 0; u < ordre.length; u++) for (let j = 0; j < s; j++) out[u * s + j] = a.array[ordre[u] * s + j];
    if (nom === 'position') for (let u = 0; u < ordre.length; u++) { out[u * 3] -= px; out[u * 3 + 1] -= py; out[u * 3 + 2] -= pz; }
    g.setAttribute(nom, new THREE.BufferAttribute(out, s, a.normalized));
  }
  g.setIndex(tri); g.computeBoundingSphere();
  return { g, mat: m.material };
}
// cacher (vu faux) ou remontrer des triangles du décor fusionné : leurs indices sur un même sommet, seule leur plage repart
function voirIndex(mo, vu) {
  const ix = mo.m.geometry.index, a = ix.array;
  if (!mo.orig) mo.orig = a.slice(mo.i0, mo.i0 + mo.n);
  if (vu) a.set(mo.orig, mo.i0); else a.fill(mo.orig[0], mo.i0, mo.i0 + mo.n);
  ix.addUpdateRange(mo.i0, mo.n); ix.needsUpdate = true;
}
// des sommets (la face dans l'atlas, une flaque de lumière, des fils) : réunis en un point, ou remis
function voirSommets(mo, vu) {
  const at = mo.m.geometry.attributes.position, a = at.array, i0 = mo.i0 * 3, n = mo.n * 3;
  if (!mo.origP) mo.origP = a.slice(i0, i0 + n);
  if (vu) a.set(mo.origP, i0); else for (let i = 0; i < n; i++) a[i0 + i] = mo.origP[i % 3];
  at.addUpdateRange(i0, n); at.needsUpdate = true;
}

/* ---------------------------------------------------------------- en jeu */
export class Mobilier {
  // c : { scene, camera, col, hud, son, emettre, reseau (reseau.js), passantVit(p, dt, danger, ecraseur), secouer(k) }
  constructor(c) {
    this.c = c; this.liste = MOBILIER.liste; this.r = hasard(20261201);
    // (les boîtes aux lettres et les poubelles après les poteaux et les panneaux : NOUVEAUX ; puis les balises et les
    // panneaux de la coopérative, 12/12/2026 : rang 2, cooperative.js ; puis ceux de la rue du Chevet, 18/12/2026 : rang 3,
    // monde.js, rueChevet ; puis ceux du Vieux Bourg, 23/12/2026 : rang 4, vieuxbourg.js ; ceux des hameaux du nord : rang 5, hameaux.js. Les numéros d'une partie enregistrée
    // avant ne bougent pas)
    { const L = this.liste, rang = it => it.rang ?? (NOUVEAUX.has(it.genre) ? 1 : 0), R = [...new Set([0, 1, 2, 3, ...L.map(rang)])].sort((p, q) => p - q).map(r => L.filter(it => rang(it) === r)); L.length = 0; for (const l of R) L.push(...l); L.forEach((it, k) => { it.k = k; }); }
    // ce qui vole d'une boîte aux lettres, d'une poubelle (particules.js) ; une canette qui tombe et roule, une bouteille
    // de plastique, entendues de près (pas deux à la fois)
    this.debris = new Debris(c.scene, c.camera, c.col);
    this.tBruit = 0;
    this.debris.bruit = (nom, x, z, k) => {
      const cam = this.c.camera.position, d = Math.hypot(cam.x - x, cam.z - z);
      if (d > 30 || this.tBruit > 0) return;
      this.tBruit = 0.12; this.c.son?.renverse?.(nom === 'canette' ? 'canette' : 'plastique', k * (1 - d / 30) * (nom === 'canette' ? 1 : 0.35));
    };
    this.grille = new Map();
    for (const it of this.liste) this.ranger(it);
    // ce qui arrête un poteau qui tombe : le décor fusionné (ses maillages, monde.js : Grille ; pas les détails fins), les
    // boîtes de collision, sauf celles du mobilier (on ne s'appuie pas sur un autre poteau, qu'on renverserait)
    this.decor = c.scene.children.filter(o => o.isMesh && (o.name === 'décor' || o.name === 'détails') && o.geometry.index);
    // (les hameaux du nord ont leur décor à eux, hameaux.js : sans lui, un poteau renversé ne voyait de leurs murets et de
    // leurs clôtures que des boîtes d'un mètre, et passait à travers ce qui est plus haut ; 24/12/2026)
    for (const o of c.scene.children) if (o.isGroup) for (const e of o.children) if (e.isMesh && / : décor$/.test(e.name) && e.geometry.index) this.decor.push(e);
    for (const m of this.decor) if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
    this.siennes = new Set(); for (const it of this.liste) for (const b of it.boites) this.siennes.add(b);
    this.vuB = 0; // (une boîte vue une fois par essai)
    this.tombent = [];      // ceux qui tombent (animés)
    this.couches = [];      // ceux qui sont par terre, à remplacer
    this.camionnettes = []; // la camionnette garée de l'équipe (main.js : on peut la prendre)
    this.equipe = null;     // l'équipe au travail (ou en route)
    this.agents = null;     // les deux agents, créés une fois (persoPas : une étape par image)
    this.gen = null; this.cone = null;
    // la camionnette, faite dès le départ : sa géométrie (engins.js, voiture : une par modèle et par couleur) reprend la roue
    // du modèle ; une voiture du même modèle prise par le joueur (voitureConduite) compacte cette roue en place, et une
    // fourgonnette d'une autre couleur faite ensuite ne se fusionnait plus (mergeGeometries : null)
    this.van = this.camionnette();
    this.minutes = 0; this.tDu = 0; this.essais = 0; this.tParle = 0;
    // les voitures de la départementale voient les agents (main.js : OBSTACLES) ; loin de tout quand ils n'y sont pas
    this.obstacles = [0, 1].map(() => ({ x: 1e6, z: 1e6, v: 0, sens: 1, ax: 0, az: 0, r: 0.5, demi: 0.5, cogner() {} }));
    this.stats = { renverses: 0, remis: 0, parEquipe: 0, equipes: 0 };
    // les routes, de 2 en 2 m, par cases de 8 m : à quelle distance d'une route est-on (la camionnette se gare hors des
    // voies : la conduite assistée ne voit pas les boîtes du décor)
    this.routes = new Map();
    const R = c.reseau;
    if (R) for (const s of R.seg) {
      const A = R.n[s.a], Bn = R.n[s.b], l = Math.hypot(Bn.x - A.x, Bn.z - A.z), n = Math.max(1, Math.ceil(l / 2));
      for (let i = 0; i <= n; i++) { const x = A.x + (Bn.x - A.x) * i / n, z = A.z + (Bn.z - A.z) * i / n, k = this.cle(Math.floor(x / CASE), Math.floor(z / CASE)); let L = this.routes.get(k); if (!L) this.routes.set(k, L = []); L.push(x, z); }
    }
  }
  cle(i, j) { return (i + 512) * 1024 + (j + 512); }
  // son emprise (ses boîtes, ou son pied) rangée dans la grille
  ranger(it) {
    let x0 = it.x - 0.1, z0 = it.z - 0.1, x1 = it.x + 0.1, z1 = it.z + 0.1;
    for (const b of it.boites) { x0 = Math.min(x0, b.x0); z0 = Math.min(z0, b.z0); x1 = Math.max(x1, b.x1); z1 = Math.max(z1, b.z1); }
    for (let i = Math.floor(x0 / CASE); i <= Math.floor(x1 / CASE); i++) for (let j = Math.floor(z0 / CASE); j <= Math.floor(z1 / CASE); j++) {
      const k = this.cle(i, j); let l = this.grille.get(k); if (!l) this.grille.set(k, l = []); l.push(it);
    }
  }
  // la distance de (x, z) à la route la plus proche (8 m au plus)
  route(x, z) {
    let d2 = 64; const i0 = Math.floor(x / CASE), j0 = Math.floor(z / CASE);
    for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) {
      const L = this.routes.get(this.cle(i, j)); if (!L) continue;
      for (let k = 0; k < L.length; k += 2) { const dx = L[k] - x, dz = L[k + 1] - z, e = dx * dx + dz * dz; if (e < d2) { d2 = e; this.routeX = L[k]; this.routeZ = L[k + 1]; } }
    }
    return Math.sqrt(d2);
  }
  // le cercle (x, z, r) touche-t-il ce poteau (ses boîtes ; sans boîte, son pied) ?
  touche(it, x, z, r) {
    if (!it.boites.length) return Math.hypot(x - it.x, z - it.z) < r + 0.1;
    for (const b of it.boites) {
      let dx, dz;
      if (b.o) {
        const o = b.o, lx = (x - o.cx) * o.co - (z - o.cz) * o.si, lz = (x - o.cx) * o.si + (z - o.cz) * o.co;
        dx = lx - Math.max(-o.hw, Math.min(o.hw, lx)); dz = lz - Math.max(-o.hd, Math.min(o.hd, lz));
      } else { dx = x - Math.max(b.x0, Math.min(b.x1, x)); dz = z - Math.max(b.z0, Math.min(b.z1, z)); }
      if (dx * dx + dz * dz < r * r) return true;
    }
    return false;
  }
  // Avant la physique du véhicule conduit (main.js : conduire) : ses cercles (vehicules.js : d.off, d.r), là où ils seront
  // dans un instant, contre les poteaux debout de leurs cases. Rend le nombre de poteaux renversés.
  // (un vélo : seulement une poubelle, une corbeille, une boîte aux lettres, et lancé, à plus de V_VELO)
  heurter(tr, genre, dt) {
    const velo = genre === 'velo';
    if (!velo && !MOTEUR.has(genre)) return 0;
    const fx = Math.sin(tr.h), fz = Math.cos(tr.h), vx = fx * tr.v + fz * tr.vT, vz = fz * tr.v - fx * tr.vT, s = Math.hypot(vx, vz);
    if (s < (velo ? V_VELO : 0.15)) return 0;
    const OFF = tr.d.off, R = tr.d.r + 0.04, ax = vx * dt * 1.5, az = vz * dt * 1.5;
    let n = 0;
    for (let i = 0; i < OFF.length; i++) n += this.cercle(tr.pos.x + fx * OFF[i] + ax, tr.pos.z + fz * OFF[i] + az, R, vx, vz, tr, velo);
    if (!velo && tr.d.emprise) n += this.emprise(tr, fx, fz, ax, az, vx, vz);
    return n;
  }
  // Ses rectangles au sol aussi (vehicules.js : d.emprise), en plus des cercles (lissage du 09/12/2026 : les roues arrière
  // du tracteur, 2,76 m de large, débordent de ses cercles aux coins ; une boîte aux lettres frôlée y entrait de 70 cm avant
  // d'être touchée, la roue passait au travers) ; touché sur le côté, il est poussé depuis l'axe du véhicule
  emprise(tr, fx, fz, ax, az, vx, vz) {
    const px = tr.pos.x + ax, pz = tr.pos.z + az, M = 0.12;
    let n = 0;
    for (const [x0, x1, z0, z1] of tr.d.emprise) {
      const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, cx = px + fz * mx + fx * mz, cz = pz - fx * mx + fz * mz, R = Math.hypot(x1 - x0, z1 - z0) / 2 + M;
      for (let i = Math.floor((cx - R) / CASE); i <= Math.floor((cx + R) / CASE); i++) for (let j = Math.floor((cz - R) / CASE); j <= Math.floor((cz + R) / CASE); j++) {
        const l = this.grille.get(this.cle(i, j));
        if (!l) continue;
        for (let k = 0; k < l.length; k++) {
          const it = l[k];
          if (it.etat !== 'debout' || !it.plage.morceaux.length) continue;
          const dx = it.x - px, dz = it.z - pz, lx = dx * fz - dz * fx, lz = dx * fx + dz * fz;
          if (lx < x0 - M || lx > x1 + M || lz < z0 - M || lz > z1 + M) continue;
          // (poussé depuis l'axe, à sa hauteur ; pas en s'en éloignant, comme pour un cercle)
          const ox = px + fx * lz, oz = pz + fz * lz;
          if ((it.x - ox) * vx + (it.z - oz) * vz < -0.3 * Math.hypot(it.x - ox, it.z - oz) * Math.hypot(vx, vz)) continue;
          if (this.renverser(it, vx, vz, ox, oz, tr)) n++;
        }
      }
    }
    return n;
  }
  // la remorque attelée (remorque.js : elle bute contre le décor, même un poteau fin) : ses cercles le long de son plateau,
  // avec la vitesse du tracteur
  heurterRemorque(att, tr, dt) {
    if (!att || !att.tr || !tr) return 0;
    const fx = Math.sin(tr.h), fz = Math.cos(tr.h), vx = fx * tr.v, vz = fz * tr.v, s = Math.abs(tr.v);
    if (s < 0.15) return 0;
    const hx = Math.sin(att.h), hz = Math.cos(att.h), R = REM.W / 2 + 0.04;
    let n = 0;
    for (let z = REM.Z0 + R; z <= REM.Z1 - R + 0.6; z += R) n += this.cercle(att.pos.x + hx * z + vx * dt * 1.5, att.pos.z + hz * z + vz * dt * 1.5, R, vx, vz, tr);
    return n;
  }
  cercle(cx, cz, R, vx, vz, tr, velo = false) {
    let n = 0;
    for (let i = Math.floor((cx - R) / CASE); i <= Math.floor((cx + R) / CASE); i++) for (let j = Math.floor((cz - R) / CASE); j <= Math.floor((cz + R) / CASE); j++) {
      const l = this.grille.get(this.cle(i, j));
      if (!l) continue;
      for (let k = 0; k < l.length; k++) {
        const it = l[k];
        if (it.etat !== 'debout' || !it.plage.morceaux.length || (velo && !GENRES[it.genre].velo) || !this.touche(it, cx, cz, R)) continue;
        // (on ne renverse pas en s'en éloignant : en reculant contre un poteau qu'on vient de longer)
        if ((it.x - cx) * vx + (it.z - cz) * vz < -0.3 * Math.hypot(it.x - cx, it.z - cz) * Math.hypot(vx, vz)) continue;
        if (this.renverser(it, vx, vz, cx, cz, tr, velo)) n++;
      }
    }
    return n;
  }

  // Le poteau it renversé par un véhicule qui va à (vx, vz), touché par son cercle centré en (cx, cz) ; rend faux s'il ne
  // peut pas tomber (coincé tout contre un mur : il reste debout, sa boîte arrête le véhicule) ; velo : par un vélo
  renverser(it, vx, vz, cx, cz, tr, velo = false) {
    if (it.coinceM !== undefined && this.minutes < it.coinceM) return false; // (coincé il y a un instant : on ne recommence pas)
    const G = GENRES[it.genre] || GENRES.panneau, c = this.c, r = this.r, s = Math.hypot(vx, vz), m = G.masse;
    // il tombe dans le sens du véhicule, un peu écarté de son milieu (frôlé de côté, il part de côté)
    let dx = vx / s, dz = vz / s;
    { const rx = it.x - cx, rz = it.z - cz, l = Math.hypot(rx, rz) || 1; dx += rx / l * 0.6; dz += rz / l * 0.6; const k = Math.hypot(dx, dz) || 1; dx /= k; dz /= k; }
    // (le côté où il part : celui où le véhicule l'a frôlé)
    const cote = (vx * (it.z - cz) - vz * (it.x - cx)) >= 0 ? 1 : -1;
    for (const b of it.boites) c.col.retirer(b);
    this.construire(it);
    this.voir(it, false);
    // (une poubelle, une boîte aux lettres : chassée de côté, hors du chemin du véhicule, du côté où il l'a prise ; de face,
    // d'un côté ou de l'autre ; le véhicule ne lui roule pas dessus, on la voit voler)
    // Assez de côté pour que sa tête, couchée, finisse hors de la trace du véhicule (lissage du 09/12/2026 : à 39 degrés, une
    // boîte aux lettres prise par le tracteur, 2,76 m de large, se couchait sous sa roue arrière) : le pied à |p| de l'axe du
    // véhicule, la tête à h plus loin (construire l'a mesuré), au-delà de sa demi-largeur et 35 cm
    if (G.lateral) {
      const ux = vx / s, uz = vz / s, ax = tr ? tr.pos.x : cx, az = tr ? tr.pos.z : cz, p = (it.x - ax) * uz - (it.z - az) * ux;
      const sg = Math.abs(p) > 0.05 ? Math.sign(p) : (r() < 0.5 ? -1 : 1), E = tr?.d?.emprise;
      const W = E ? Math.max(...E.map(e => Math.max(-e[0], e[1]))) : 1, a = Math.max(Math.atan(G.lateral), Math.asin(borne((W + 0.35 - Math.abs(p)) / Math.max(0.5, it.h), 0, 1)));
      dx = ux * Math.cos(a) + uz * sg * Math.sin(a); dz = uz * Math.cos(a) - ux * sg * Math.sin(a);
    }
    const h = it.h, k = Math.min(1, s / 8);
    let vb = s * (1 - m) * 0.5, vy = s > 4 ? (s - 4) * 0.35 * (1 - m) : 0;
    // (une boîte aux lettres : son poteau planté casse au pied, elle se couche là ; une poubelle, une corbeille, lancées :
    // elles s'envolent, leur vol et leur glissade comptés pour savoir où elles finiront ; envol)
    const vol = G.voltige && s > 5.5 && !velo;
    if (G.ancre) { vb = 0; vy = 0; } else if (vol) { vb = 0.5 * s * (1 - m); vy = 1.0 + 0.3 * s; }
    // où il finira : couché par terre au bout de sa glissade (l'angle pour que sa tête touche le sol, en pente), ou appuyé
    // contre ce qui l'arrête ; ce qu'il faut le soulever pour que rien ne passe sous le sol (une traverse, un bras de lampe)
    const O = this.ou(it, dx, dz, cote, vb, vy);
    if (O.coince) {
      this.voir(it, true); for (const b of it.boites) c.col.remettre(b);
      c.scene.remove(it.g); for (const o of it.g.children) o.geometry.dispose(); it.g = null; it.gAb = null;
      it.coinceM = this.minutes + 0.75;
      return false;
    }
    dx = O.dx; dz = O.dz;
    if (!O.couche) { vb = 0; vy = 0; } // (appuyé : il pivote sur son pied, sans sauter ni glisser)
    const rest = O.rest;
    const ch = it.chute = { dx, dz, sx: dx, sz: dz, th: 0, om: s / (h * (0.6 + m)) * 1.6 + 0.25, vb, vy, y: 0, bx: it.x, bz: it.z, rest, lev: this.soulever(it, dx, dz, rest), rebonds: 0, posee: false, sol0: sol(it.x, it.z), gl: 0, glMax: O.gl, appui: !O.couche };
    // (une boîte aux lettres, une poubelle : la force du choc, ce qui en sortira ; sa porte, son couvercle lancé, jusqu'où
    // il s'ouvrira ; une corbeille, couchée, roulera de côté ; une poubelle lancée s'envole)
    if (G.contenu) ch.k = k;
    if (it.ab) { ch.ouv = 0; ch.ouvV = (5 + 8 * k) * (0.8 + 0.4 * r()); ch.ouvM = this.ouvertureMax(it, dx, dz, rest, ch.lev); ch.ouvF = 0; ch.tOuv = 0; }
    if (G.rouler && O.couche) { ch.rv = (r() < 0.5 ? -1 : 1) * (0.35 + 1.2 * k) * (0.6 + 0.4 * r()); ch.ro = 0; ch.rr = Math.min(0.3, it.large); }
    if (vol && O.couche) this.envol(it, s);
    it.etat = 'tombe'; this.tombent.push(it); this.stats.renverses++; succes.compter('poteaux');
    it.du = this.echeance(this.minutes);
    // le véhicule : secoué, un peu ralenti (jamais arrêté net ; un vélo, plus : « Oups ! »)
    const perte = G.perte * (0.45 + 0.55 * k);
    if (tr && velo) { tr.v *= 1 - 0.3 * k; if (!(tr.tDit > 0)) { tr.dire = 'oups'; tr.tDit = 3; } }
    else if (tr) { tr.v *= 1 - perte; tr.vT *= 1 - perte * 0.5; if (tr.tgv !== undefined) { tr.tgv -= Math.sign(tr.v || 1) * (0.15 + 0.8 * m) * k; tr.rlv += (r() - 0.5) * 0.5 * m * k; } }
    c.secouer?.(Math.min(1, 0.08 + (0.12 + 0.6 * m) * k));
    c.son?.renverse?.(G.son, Math.min(1, 0.35 + 0.65 * k));
    if (G.verre && s > 3) c.son?.renverse?.('verre', Math.min(1, s / 10));
    // ce qu'elle contient s'envole (des lettres, des détritus), avec le froissement des papiers
    if (G.contenu) { this.jaillir(it, 'choc', s); c.son?.renverse?.('papiers', Math.min(1, 0.35 + 0.65 * k)); }
    // des éclats (peinture, bois, plastique ; le verre d'une lampe)
    if (c.emettre) {
      const y = it.y0 + Math.min(1.1, h * 0.4), nE = Math.round((6 + 8 * k) * (G.eclats ?? 1));
      for (let i = 0; i < nE; i++) c.emettre(it.x + (r() - 0.5) * 0.3, y + r() * 0.4, it.z + (r() - 0.5) * 0.3, dx * s * (0.25 + r() * 0.3) + (r() - 0.5) * 2, 1.2 + r() * 2.2, dz * s * (0.25 + r() * 0.3) + (r() - 0.5) * 2, 0.9 + r() * 0.5, G.eclat, 0.35, 9.8, 0.05);
      if (G.verre && s > 3) for (let i = 0; i < 8; i++) { const yy = it.y0 + h * 0.92; c.emettre(it.x + dx * 0.4, yy, it.z + dz * 0.4, dx * s * 0.4 + (r() - 0.5) * 3, 0.5 + r() * 1.5, dz * s * 0.4 + (r() - 0.5) * 3, 1.1, 0xfff3c4, 0.25, 9.8, 0.05); }
    }
    // l'équipe au travail tout près le voit faire
    const E = this.equipe;
    if (E && E.A && Math.hypot(E.it.x - it.x, E.it.z - it.z) < 70) this.dire(E.A.w, TRAVAUX.encore, 2.6, true);
    return true;
  }
  // le petit maillage du poteau tombé : ses triangles recopiés du décor, sa face de l'atlas ; son pied à l'origine
  construire(it) {
    if (!it.plage.morceaux.length) return false;
    const { g, y0 } = copierDecor(it.plage.morceaux, it.x, it.z);
    it.y0 = y0;
    const grp = new THREE.Group(), mesh = new THREE.Mesh(g, MAT);
    mesh.castShadow = true; mesh.receiveShadow = true; mesh.renderOrder = 1; grp.add(mesh);
    let h = 0, l2 = 0; const p = g.attributes.position.array;
    for (let i = 1; i < p.length; i += 3) { h = Math.max(h, p[i]); l2 = Math.max(l2, p[i - 1] * p[i - 1] + p[i + 1] * p[i + 1]); }
    // sa porte, son couvercle (abattant) : un maillage à part, son origine sur la charnière (ouvrir le fait tourner)
    if (it.ab && it.ab.plage.morceaux.length) {
      const A = it.ab, ga = copierDecor(A.plage.morceaux, A.x, A.z, A.y).g, ma = new THREE.Mesh(ga, MAT), q = ga.attributes.position.array;
      ma.castShadow = true; ma.receiveShadow = true; ma.renderOrder = 1; ma.position.set(A.x - it.x, A.y - y0, A.z - it.z);
      grp.add(ma); it.gAb = ma;
      for (let i = 0; i < q.length; i += 3) { const xx = q[i] + ma.position.x, zz = q[i + 2] + ma.position.z; h = Math.max(h, q[i + 1] + ma.position.y); l2 = Math.max(l2, xx * xx + zz * zz); }
    }
    it.large = Math.max(0.08, Math.sqrt(l2));
    if (it.atlas.morceaux.length) {
      const f = copierFace(it.atlas.morceaux, it.x, y0, it.z);
      if (f) { const mf = new THREE.Mesh(f.g, f.mat); mf.renderOrder = 1; grp.add(mf); const q = f.g.attributes.position.array; for (let i = 1; i < q.length; i += 3) h = Math.max(h, q[i]); }
    }
    it.h = Math.max(0.6, h);
    grp.position.set(it.x, y0, it.z); grp.name = 'mobilier renversé';
    this.c.scene.add(grp);
    it.g = grp;
    return true;
  }
  // couché à l'angle th dans le sens (dx, dz) : de combien le soulever pour que rien ne passe sous son pied
  soulever(it, dx, dz, th) {
    orienter(Q0, dx, dz, th);
    let y = 0;
    for (const m of it.g.children) {
      const p = m.geometry.attributes.position.array;
      for (let i = 0; i < p.length; i += 3) { V3.set(p[i], p[i + 1], p[i + 2]).applyQuaternion(m.quaternion).add(m.position).applyQuaternion(Q0); if (V3.y < y) y = V3.y; }
    }
    return -y + 0.015;
  }
  // jusqu'où sa porte, son couvercle peut s'ouvrir, couché à th dans le sens (dx, dz), soulevé de lev : le plus grand angle
  // (de son ouverture la plus grande, de 0,15 en 0,15 rad) où rien de lui ne passe sous le sol (couché dessus : à peine)
  ouvertureMax(it, dx, dz, th, lev) {
    const L = it.gAb; if (!L) return 0;
    const P = L.geometry.attributes.position.array;
    orienter(Q0, dx, dz, th); AXE_AB.set(it.ab.ax, 0, it.ab.az);
    for (let a = it.ab.max; a > 0.04; a -= 0.15) {
      Q1.setFromAxisAngle(AXE_AB, a);
      let ok = true;
      for (let i = 0; i < P.length && ok; i += 3) { V3.set(P[i], P[i + 1], P[i + 2]).applyQuaternion(Q1).add(L.position).applyQuaternion(Q0); if (V3.y + lev < 0.02) ok = false; }
      if (ok) return a;
    }
    return 0;
  }
  // Une poubelle, une corbeille lancée (GENRES : voltige) : elle s'envole, son milieu sur une parabole, en tournant sur
  // elle-même (des tours entiers, autant que sa vitesse en donne), et retombe couchée là où ou l'a permis (sa glissade
  // comptée), à l'angle où elle se couche (rest, à des tours près). Trop court (un obstacle tout près) : la chute
  // ordinaire, sur son pied.
  envol(it, s) {
    const c = it.chute, hc = it.h * 0.45, sr = Math.sin(c.rest), cr = Math.cos(c.rest);
    let T = 0, Dl = 0, fx = it.x, fz = it.z;
    for (let i = 0; i < 2; i++) {
      const dy = sol(fx, fz) - c.sol0 + c.lev + hc * cr - hc;
      T = (c.vy + Math.sqrt(Math.max(0, c.vy * c.vy - 2 * 9.81 * dy))) / 9.81;
      Dl = Math.min(c.glMax, c.vb * T - hc * sr);
      fx = it.x + c.dx * Dl; fz = it.z + c.dz * Dl;
    }
    if (T < 0.3 || Dl < 0.25) return;
    const omD = 6 + 0.7 * s, tours = Math.max(0, Math.round((omD * T - c.rest) / (2 * Math.PI)));
    c.vol = 1; c.t = 0; c.T = T; c.vh = (Dl + hc * sr) / T; c.hc = hc; c.om = (c.rest + 2 * Math.PI * tours) / T;
    c.cx0 = it.x; c.cy0 = it.y0 + hc; c.cz0 = it.z;
  }
  // Ce qui sort d'une boîte aux lettres, d'une poubelle (CONTENUS ; particules.js, Debris) : au choc, par son ouverture, ce
  // qui s'envole (vers où roulait le véhicule, en gerbe ; le papier plane) ; une fois par terre, ce qui se répand de sa
  // bouche (une canette roule). Autant que le choc est fort (chute.k) ; ce qui se répand de lourd, un tiers du reste et un
  // papier envolé sur cinq restent par terre jusqu'à l'équipe, qui les ramasse (au plus neuf par objet, 130 en tout)
  jaillir(it, quand, s = 0) {
    const G = GENRES[it.genre], C = CONTENUS[G.contenu], D = this.debris, c = it.chute, r = this.r, k = c.k ?? 0.5, choc = quand === 'choc';
    let ox, oy, oz;
    if (choc) { ox = it.x; oy = it.y0 + G.bouche * it.h; oz = it.z; }
    else { V3.set(0, G.bouche * it.h, 0).applyQuaternion(it.g.quaternion).add(it.g.position); ox = V3.x; oy = V3.y + 0.04; oz = V3.z; }
    const [n0, n1] = choc ? C.n : C.nSol, n = Math.round(n0 + (n1 - n0) * k), L = choc ? C.choc : C.sol;
    let tot = 0; for (const e of L) tot += e[1];
    let a = 0, b = 0; for (const Lp of D.listes) for (const p of Lp) if (p.reste) { b++; if (p.it === it) a++; }
    const pubs = choc && C.pubs ? 1 + (k > 0.5 || r() < 0.3 ? 1 : 0) : 0;
    for (let i = 0; i < n; i++) {
      let nom = L[L.length - 1][0];
      if (i < pubs) nom = 'pub';
      else if (!choc && C.noir && i === 0 && r() < 0.5) nom = 'noir';
      else { let u = r() * tot; for (const e of L) if ((u -= e[1]) < 0) { nom = e[0]; break; } }
      // (au choc, le dernier lancé reste toujours : l'équipe a toujours de quoi ramasser)
      const reste = a < 9 && b < 130 && (choc ? i === n - 1 || r() < 0.2 : LOURDS.has(nom) || r() < 0.35);
      if (reste) { a++; b++; }
      let vx, vy, vz;
      if (choc) {
        const fwd = s * (0.1 + 0.3 * r()), e = 2.6 * (0.4 + 0.6 * k);
        vx = c.dx * fwd + (r() - 0.5) * e; vz = c.dz * fwd + (r() - 0.5) * e; vy = (2.2 + 3.4 * r()) * (0.5 + 0.5 * k) + (DEBRIS[nom].p > 0.5 ? 0.8 : 0);
      } else {
        const fwd = (0.6 + 1.6 * r()) * (0.5 + 0.5 * k);
        vx = c.dx * fwd + (r() - 0.5) * 1.3; vz = c.dz * fwd + (r() - 0.5) * 1.3; vy = 0.4 + 1.4 * r();
      }
      D.lancer(nom, ox + (r() - 0.5) * 0.2, oy + (r() - 0.5) * 0.1, oz + (r() - 0.5) * 0.2, vx, vy, vz, null, it, reste);
    }
  }
  // couchée pour la première fois : ce qu'elle contient se répand de sa bouche, les papiers froissés
  verser(it) {
    const c = it.chute;
    if (!GENRES[it.genre].contenu || c.verse) return;
    c.verse = 1; this.jaillir(it, 'sol');
    this.c.son?.renverse?.('papiers', 0.2 + 0.3 * (c.k ?? 0.5));
  }
  // La porte, le couvercle : lancé par le choc, il s'ouvre (l'élan freiné ; ce qu'il contient le pousse : il finit ouvert),
  // bute à son ouverture la plus grande (ouvertureMax), y rebondit (le couvercle claque), puis s'y arrête
  battre(it, c, dt) {
    if (c.ouvM === undefined || c.ouvF) return;
    c.tOuv += dt;
    c.ouvV += (6 - 1.5 * c.ouvV) * dt;
    c.ouv += c.ouvV * dt;
    if (c.ouv >= c.ouvM) { c.ouv = c.ouvM; if (c.ouvV > 1.5) { if (c.ouvV > 3) this.c.son?.renverse?.('couvercle', Math.min(1, c.ouvV / 12)); c.ouvV *= -0.3; } else { c.ouvV = 0; c.ouvF = 1; } }
    else if (c.ouv < 0) { c.ouv = 0; c.ouvV = Math.abs(c.ouvV) * 0.3; }
    if (c.tOuv > 5) { c.ouv = c.ouvM; c.ouvF = 1; }
    ouvrir(it, c.ouv);
  }
  // Une corbeille couchée roule de côté, sur son flanc, freinée, jusqu'à ce qui l'arrête (les boîtes de collision)
  rouler(it, c, dt) {
    const d = c.rv * dt, nx = c.bx - c.dz * d, nz = c.bz + c.dx * d;
    SONDE.set(nx + c.dx * it.h / 2, 0, nz + c.dz * it.h / 2);
    if (this.c.col.resoudre(SONDE, c.rr)) { c.rv = 0; return; }
    c.bx = nx; c.bz = nz; c.ro += d / c.rr;
    const v = Math.max(0, Math.abs(c.rv) - 1.3 * dt); c.rv = v < 0.03 ? 0 : Math.sign(c.rv) * v;
  }

  /* -------------------------------------------------------------- où il tombe (rien ne le traverse) */
  // Le poteau it, poussé vers (dx, dz) (cote : le côté où il part s'il ne peut pas tomber droit devant), lancé (vb : sa
  // glissade, vy : son saut) : rend { dx, dz, rest, gl, couche } : sa direction, l'angle où il s'arrête depuis la verticale,
  // ce qu'il peut glisser, couché par terre (ou appuyé contre un obstacle).
  ou(it, dx, dz, cote, vb, vy) {
    const h = it.h, w = Math.min(0.35, it.large);
    // la glissade qu'il ferait (au sol, freinée à 6 m/s² ; en l'air, sur son élan)
    const gl0 = vb > 0 ? vb * (vy > 0 ? 2 * vy / 9.81 : 0) + vb * vb / 12 : 0;
    this.trianglesPres(it.x, it.z, Math.min(gl0, 12) + h + 1.5);
    let mieux = null;
    for (let k = 0; k < ECARTS.length; k++) {
      const a = ECARTS[k];
      const E = this.essai(it, dx, dz, a * cote, h, w, gl0 + h);
      // il a la place de se coucher : par terre, sa glissade jusqu'à ce qui l'arrête
      if (E.libre >= h + 0.1) {
        const gl = Math.min(gl0, Math.max(0, E.libre - h - 0.1)), ux = E.ux, uz = E.uz, fx = it.x + ux * gl, fz = it.z + uz * gl;
        const rest = Math.max(1.05, Math.min(2.1, Math.PI / 2 + Math.atan2(sol(fx, fz) - sol(fx + ux * h, fz + uz * h), h)));
        return { dx: ux, dz: uz, rest, gl, couche: true };
      }
      // sinon, appuyé : là où il penche le plus (à 40 degrés du choc au plus, si c'est assez penché ; sinon plus loin)
      if (Math.abs(a) < 1 || !mieux || mieux.th < 0.3) if (!mieux || E.th > mieux.th + 0.02) mieux = { dx: E.ux, dz: E.uz, th: E.th };
    }
    return { dx: mieux.dx, dz: mieux.dz, rest: Math.max(0, mieux.th - 0.01), gl: 0, couche: false, coince: mieux.th < COINCE };
  }
  // Une direction essayée (l'écart a depuis (dx, dz)) : ESSAI.libre, la place qu'il a devant lui, au ras du sol (ce qui est
  // plus haut que AU_SOL) ; ESSAI.th, l'angle où il touche le premier obstacle (depuis la verticale), s'il tombe de son pied
  essai(it, dx, dz, a, h, w, L) {
    const c = Math.cos(a), s = Math.sin(a), ux = dx * c - dz * s, uz = dx * s + dz * c, E = ESSAI;
    E.ux = ux; E.uz = uz; E.libre = Infinity; E.th = Infinity;
    const yF = it.y0, base = it.y0 - sol(it.x, it.z); // (le pied : sur une dalle, une bordure)
    this.decorVu(it.x, it.z, yF, base, ux, uz, h, w, L);
    this.boitesVues(it.x, it.z, yF, base, ux, uz, h, w, L);
    this.rangsVus(it.x, it.z, yF, ux, uz, h, w, L);
    return E;
  }
  // les triangles du décor fusionné dont l'emprise touche le carré de demi-côté R autour de (x, z) (cachés : un poteau
  // tombé, un vélo pris, sautés ; le feuillage aussi : il passe à travers)
  trianglesPres(x, z, R) {
    let n = 0, T = TRI.p;
    for (const m of this.decor) {
      const bb = m.geometry.boundingBox;
      if (x + R < bb.min.x || x - R > bb.max.x || z + R < bb.min.z || z - R > bb.max.z) continue;
      const ix = m.geometry.index.array, P = m.geometry.attributes.position.array, x0 = x - R, x1 = x + R, z0 = z - R, z1 = z + R;
      const at = m.geometry.attributes.aMat, ty = at ? at.array : null;
      for (let t = 0; t < ix.length; t += 3) {
        const a = ix[t], b = ix[t + 1], cc = ix[t + 2];
        if ((a === b && b === cc) || (ty && ty[a] === MT.feuillage)) continue;
        const ax = P[a * 3], bx = P[b * 3], cx = P[cc * 3];
        if ((ax < x0 && bx < x0 && cx < x0) || (ax > x1 && bx > x1 && cx > x1)) continue;
        const az = P[a * 3 + 2], bz = P[b * 3 + 2], cz = P[cc * 3 + 2];
        if ((az < z0 && bz < z0 && cz < z0) || (az > z1 && bz > z1 && cz > z1)) continue;
        if ((n + 1) * 9 > T.length) { const T2 = new Float32Array(T.length * 2); T2.set(T); T = TRI.p = T2; }
        const k = n * 9;
        T[k] = ax; T[k + 1] = P[a * 3 + 1]; T[k + 2] = az; T[k + 3] = bx; T[k + 4] = P[b * 3 + 1]; T[k + 5] = bz; T[k + 6] = cx; T[k + 7] = P[cc * 3 + 1]; T[k + 8] = cz;
        n++;
      }
    }
    TRI.n = n;
  }
  // Le décor fusionné le long de la chute : chaque triangle coupé par trois plans verticaux (l'axe du poteau, ses deux bords),
  // le morceau coupé vu dans le plan de chute (s le long de la chute, y au-dessus du pied). ESSAI.th : le plus petit angle
  // depuis la verticale de ce qu'il atteint (à moins de h de son pied : l'angle d'un segment vu du pied varie dans un seul
  // sens, ses bouts suffisent) ; ESSAI.libre : le plus proche de ce qui dépasse du sol de plus de AU_SOL
  decorVu(x, z, yF, base, ux, uz, h, w, L) {
    const E = ESSAI, T = TRI.p, nx = -uz, nz = ux;
    PTS.n = 0;
    for (const o of [0, -w, w]) {
      const ox = x + nx * o, oz = z + nz * o;
      for (let t = 0; t < TRI.n; t++) {
        const k = t * 9;
        const d0 = (T[k] - ox) * nx + (T[k + 2] - oz) * nz, d1 = (T[k + 3] - ox) * nx + (T[k + 5] - oz) * nz, d2 = (T[k + 6] - ox) * nx + (T[k + 8] - oz) * nz;
        if ((d0 > 0 && d1 > 0 && d2 > 0) || (d0 < 0 && d1 < 0 && d2 < 0)) continue;
        // les deux points où ses côtés traversent le plan (un triangle couché dans le plan : sauté)
        let np = 0, ax = 0, ay = 0, az = 0, bx = 0, by = 0, bz = 0;
        for (let e = 0; e < 3; e++) {
          const j = (e + 1) % 3, di = e === 0 ? d0 : e === 1 ? d1 : d2, dj = j === 0 ? d0 : j === 1 ? d1 : d2;
          let f;
          if (di === 0) f = 0; else if ((di > 0 && dj < 0) || (di < 0 && dj > 0)) f = di / (di - dj); else continue;
          const px = T[k + e * 3] + (T[k + j * 3] - T[k + e * 3]) * f, py = T[k + e * 3 + 1] + (T[k + j * 3 + 1] - T[k + e * 3 + 1]) * f, pz = T[k + e * 3 + 2] + (T[k + j * 3 + 2] - T[k + e * 3 + 2]) * f;
          if (np === 0) { ax = px; ay = py; az = pz; } else { bx = px; by = py; bz = pz; }
          np++;
        }
        if (np !== 2) continue;
        // dans le plan de chute : s le long de la chute (coupé à S0..L), g au-dessus du sol là où il est, y au-dessus du pied
        let sA = (ax - ox) * ux + (az - oz) * uz, sB = (bx - ox) * ux + (bz - oz) * uz;
        if ((sA < S0 && sB < S0) || (sA > L && sB > L)) continue;
        let gA = ay - sol(ax, az), gB = by - sol(bx, bz), yA = ay - yF, yB = by - yF;
        if (sA > sB) { let e = sA; sA = sB; sB = e; e = gA; gA = gB; gB = e; e = yA; yA = yB; yB = e; e = ax; ax = bx; bx = e; e = az; az = bz; bz = e; }
        if (sB - sA > 1e-6) {
          const c0 = Math.max(0, (S0 - sA) / (sB - sA)), c1 = Math.min(1, (L - sA) / (sB - sA)), ds = sB - sA, dg = gB - gA, dy = yB - yA;
          const s0 = sA + ds * c0, s1 = sA + ds * c1; gB = gA + dg * c1; gA += dg * c0; yB = yA + dy * c1; yA += dy * c0; sA = s0; sB = s1;
        }
        // ce qui touche le pied et reste bas : son socle, une bordure
        if (gA - base < BAS && gB - base < BAS && sB < 0.5) continue;
        // la place au ras du sol : jusqu'à ce qui dépasse de plus de AU_SOL (noté : une boîte où il y en a est vue ici)
        const hA = gA - base - AU_SOL, hB = gB - base - AU_SOL;
        if ((hA > 0 || hB > 0) && PTS.n < 512) { PTS.p[PTS.n * 2] = (ax + bx) / 2; PTS.p[PTS.n * 2 + 1] = (az + bz) / 2; PTS.n++; }
        if (hA > 0) { if (sA < E.libre) E.libre = sA; }
        else if (hB > 0) { const sc = sA + (sB - sA) * hA / (hA - hB); if (sc < E.libre) E.libre = sc; }
        // l'angle où il touche (le segment, à la portée du poteau)
        const ds = sB - sA, dy = yB - yA;
        let t0 = 0, t1 = 1;
        const qa = ds * ds + dy * dy, qb = 2 * (sA * ds + yA * dy), qc = sA * sA + yA * yA - h * h;
        if (qa > 1e-12) {
          const D = qb * qb - 4 * qa * qc; if (D < 0) continue;
          const r = Math.sqrt(D); t0 = Math.max(t0, (-qb - r) / (2 * qa)); t1 = Math.min(t1, (-qb + r) / (2 * qa));
        } else if (qc > 0) continue;
        if (t0 > t1) continue;
        for (const tt of [t0, t1]) { const ph = Math.atan2(sA + ds * tt, yA + dy * tt); if (ph < E.th) E.th = ph; }
      }
    }
  }
  // Les boîtes de collision le long de la chute (pas celles du mobilier ; pas celle où il se tient, une boîte de tout un
  // terrain) : leur bord, et leur hauteur (le décor l'a vue : rien à deviner ; sinon un bâtiment, un tronc, haut ; une
  // voiture garée, 1,45 m ; autre chose, une haie, un banc, 1 m)
  boitesVues(x, z, yF, base, ux, uz, h, w, L) {
    const E = ESSAI, col = this.c.col, ex = x + ux * L, ez = z + uz * L, vu = ++this.vuB;
    for (let i = Math.floor((Math.min(x, ex) - w) / 8); i <= Math.floor((Math.max(x, ex) + w) / 8); i++) for (let j = Math.floor((Math.min(z, ez) - w) / 8); j <= Math.floor((Math.max(z, ez) + w) / 8); j++) {
      const l = col.cases.get(col.cle(i, j)); if (!l) continue;
      for (const b of l) {
        if (b.vuM === vu || b.fantome || this.siennes.has(b)) continue;
        b.vuM = vu;
        if (dansBoite(b, x, z, -0.05)) continue;
        const sb = entree(b, x, z, ux, uz, w, L);
        if (sb === Infinity) continue;
        // (le décor l'a vue : il la connaît mieux ; sauf tout contre lui, où il ne regarde pas, S0)
        let deja = sb < S0 ? false : null;
        for (let k = 0; k < PTS.n && deja === null; k++) if (dansBoite(b, PTS.p[k * 2], PTS.p[k * 2 + 1], 0.3)) deja = true;
        if (deja && !b.relief) continue; // (relief : une boîte de terrain, le coteau des Caves-Blanches ; le décor ne dessine pas ce qui la remplit)
        const petite = b.x1 - b.x0 < 1.6 && b.z1 - b.z0 < 1.6, H = b.haut || (petite && !b.vehicule) ? 40 : b.vehicule ? 1.45 : 1.0;
        if (sb < E.libre) E.libre = sb;
        if (sb >= h) continue;
        const yb = sol(x + ux * sb, z + uz * sb) + H - yF;
        const th = Math.max(Math.atan2(sb, Math.max(0.05, yb)), Math.asin(Math.min(1, sb / h)));
        if (th < E.th) E.th = th;
      }
    }
  }
  // les rangs de vigne (collisions.js : parcelle ; des rangs le long de z, 0,64 m de large, 1,2 m de haut en décembre)
  rangsVus(x, z, yF, ux, uz, h, w, L) {
    const E = ESSAI, ex = x + ux * L, ez = z + uz * L;
    if (Math.abs(ux) < 1e-3) return;
    for (const q of this.c.col.parcelles) {
      if (Math.max(x, ex) < q.x0 || Math.min(x, ex) > q.x1 || Math.max(z, ez) < q.zr0 || Math.min(z, ez) > q.zr1) continue;
      for (let k = 0; k < q.n; k++) {
        const rx = q.xr + k * q.ecart - Math.sign(ux) * (0.32 + w), sb = (rx - x) / ux;
        if (sb < 0 || sb > L) continue;
        const zz = z + uz * sb; if (zz < q.zr0 || zz > q.zr1) continue;
        if (sb < E.libre) E.libre = sb;
        if (sb < h) { const th = Math.max(Math.atan2(sb, Math.max(0.05, sol(x + ux * sb, zz) + 1.2 - yF)), Math.asin(Math.min(1, sb / h))); if (th < E.th) E.th = th; }
      }
    }
  }
  // montrer ou cacher le poteau dans le décor : ses triangles, sa face, sa lampe la nuit, ses fils, sa tache de contact
  voir(it, vu) {
    for (const mo of it.plage.morceaux) voirIndex(mo, vu);
    if (it.ab) for (const mo of it.ab.plage.morceaux) voirIndex(mo, vu);
    for (const mo of it.atlas.morceaux) voirSommets(mo, vu);
    for (const mo of it.nuits) voirSommets(mo, vu);
    // une travée de fils est tendue entre deux poteaux : cachée tant que l'un des deux est par terre
    for (const f of it.fils) { const avant = f.bas; f.bas += vu ? -1 : 1; if ((avant === 0) !== (f.bas === 0)) voirSommets(f, f.bas === 0); }
    const ao = MOBILIER.ao, at = ao && ao.geometry.attributes.color;
    if (at) for (const t of it.taches) {
      const A = at.array, s = at.itemSize;
      if (!t.alpha) { t.alpha = []; for (let i = t.a0; i < t.a1; i++) t.alpha.push(A[i * s + 3]); }
      for (let i = t.a0; i < t.a1; i++) A[i * s + 3] = vu ? t.alpha[i - t.a0] : 0;
      at.addUpdateRange(t.a0 * s, (t.a1 - t.a0) * s); at.needsUpdate = true;
    }
  }
  // quand le remplacer : une à deux heures du jeu plus tard, aux heures des services techniques, sinon le jour ouvré suivant
  echeance(m) {
    let du = m + 60 + this.r() * 60;
    for (let k = 0; k < 12 && !ouvrable(du); k++) {
      const j = jourDe(du), h = heureDe(du);
      du = (h < VOIRIE[0] ? j : j + 1) * 1440 + VOIRIE[0] + this.r() * 90;
    }
    return du;
  }
  // tout de suite (essais : le banc poteaux)
  forcer(it) { it.du = this.minutes; this.tDu = 0; }

  /* -------------------------------------------------------------- la chute */
  tomber(it, dt) {
    const c = it.chute, h = it.h, g = it.g;
    // (une poubelle, une corbeille lancée : en vol, son milieu sur sa parabole, elle tourne autour de lui ; envol)
    if (c.vol) {
      c.t += dt; const t = Math.min(c.t, c.T);
      c.th = c.om * t;
      orienter(g.quaternion, c.dx, c.dz, c.th);
      V3.set(0, c.hc, 0).applyQuaternion(g.quaternion);
      g.position.set(c.cx0 + c.dx * c.vh * t - V3.x, c.cy0 + c.vy * t - 4.905 * t * t - V3.y, c.cz0 + c.dz * c.vh * t - V3.z);
      if (it.ab) this.battre(it, c, dt);
      if (c.t >= c.T) {
        // posée, couchée : elle rebondit un peu, glisse encore (jusqu'à ce que ou a permis), ce qu'elle contient se répand
        c.vol = 0; c.th = c.rest; c.bx = g.position.x; c.bz = g.position.z; c.gl = (c.bx - it.x) * c.dx + (c.bz - it.z) * c.dz;
        c.y = 0; c.vy = 0; c.vb = c.vh * 0.25; c.om = -Math.min(3.5, c.om * 0.25); c.rebonds = 1; c.posee = false;
        this.c.son?.renverse?.('sol', Math.min(1, 0.35 + 0.05 * c.vh)); this.poussiere(it, 1);
        if (it.ab && !c.ouvF) c.ouvV += 3;
        this.verser(it);
      }
      return false;
    }
    // (sa glissade : jusqu'à ce qui l'arrêterait, pas plus : ou)
    if (c.vb > 0) {
      const lim = c.glMax ?? Infinity, d = Math.min(c.vb * dt, lim - (c.gl || 0));
      c.bx += c.sx * d; c.bz += c.sz * d; c.gl = (c.gl || 0) + d;
      if (c.gl >= lim - 1e-4) c.vb = 0; else if (c.y <= 0) c.vb = Math.max(0, c.vb - 6 * dt);
    }
    if (c.y > 0 || c.vy > 0) {
      c.vy -= 9.81 * dt; c.y += c.vy * dt;
      if (c.y <= 0) { c.y = 0; if (c.vy < -1.5) { c.vy *= -0.3; this.poussiere(it, 0.4); } else c.vy = 0; }
    }
    if (!c.posee) {
      if (c.y <= 0) c.om += 1.5 * 9.81 / h * Math.sin(Math.max(0.08, c.th)) * dt; // (la pesanteur le couche ; en l'air, il tourne sur son élan)
      c.th += c.om * dt;
      if (c.th < 0.05 && c.om < 0) { c.th = 0.05; c.om = 0; } // (rebondi, il ne repasse pas la verticale : il retombe du même côté)
      if (c.th >= c.rest) {
        c.th = c.rest;
        const fort = c.om;
        if (c.om > 2.2 && c.rebonds < 2) { c.om *= -0.22; c.rebonds++; } else { c.om = 0; if (c.y <= 0) c.posee = true; }
        if (fort > 0.5 && c.rebonds <= 1) { this.c.son?.renverse?.('sol', Math.min(1, 0.3 + fort * 0.08 + GENRES[it.genre].masse * 0.5)); this.poussiere(it, 1); }
        this.verser(it); // (une poubelle, une boîte aux lettres : ce qu'elle contient se répand)
      }
    }
    if (c.posee && c.rv) this.rouler(it, c, dt);
    if (it.ab) this.battre(it, c, dt);
    const lev = c.lev * Math.min(1, Math.max(0, c.th / c.rest));
    g.position.set(c.bx, it.y0 + sol(c.bx, c.bz) - c.sol0 + c.y + lev, c.bz);
    orienter(g.quaternion, c.dx, c.dz, c.th);
    if (c.ro) g.quaternion.multiply(Q1.setFromAxisAngle(AXE_Y, c.ro)); // (une corbeille qui a roulé sur son flanc)
    return c.posee && c.vb <= 0 && c.y <= 0 && c.vy === 0 && !c.rv && (!it.ab || !!c.ouvF || c.ouvM === undefined);
  }
  // un peu de poussière le long du poteau, là où il touche le sol
  poussiere(it, k) {
    const e = this.c.emettre, c = it.chute, r = this.r;
    if (!e) return;
    for (let i = 0; i < 4 + 6 * k; i++) { const u = r() * it.h, x = c.bx + c.dx * u, z = c.bz + c.dz * u; e(x, sol(x, z) + 0.15, z, (r() - 0.5) * 0.8, 0.3 + r() * 0.5, (r() - 0.5) * 0.8, 1.2, 0xcfc1a0, 0.9, -0.2); }
  }
  // couché pour de bon : son maillage ne bouge plus (ses matrices calculées une fois)
  figer(it) { const g = it.g; g.updateMatrix(); g.updateMatrixWorld(true); g.matrixAutoUpdate = false; for (const o of g.children) { o.updateMatrix(); o.matrixAutoUpdate = false; } }
  degeler(it) { const g = it.g; g.matrixAutoUpdate = true; for (const o of g.children) o.matrixAutoUpdate = true; }
  // remis d'aplomb dans le décor : ses triangles, sa face, sa lampe, ses fils, sa boîte ; le petit maillage jeté
  remettre(it) {
    this.voir(it, true);
    for (const b of it.boites) this.c.col.remettre(b);
    if (it.g) { this.c.scene.remove(it.g); for (const o of it.g.children) o.geometry.dispose(); it.g = null; it.gAb = null; }
    this.debris.vider(it); // (ce qui en était tombé : ramassé)
    it.etat = 'debout'; it.chute = null;
    const i = this.couches.indexOf(it); if (i >= 0) this.couches.splice(i, 1);
    this.stats.remis++; this.essais = 0;
  }
  // quelqu'un (le joueur, un de ses véhicules) sur sa place : on attend qu'il s'en aille (sa boîte le repousserait)
  occupe(it, c) {
    if (Math.hypot(c.ego.x - it.x, c.ego.z - it.z) < 2.6) return true;
    for (const v of c.vehicules || []) { const p = v.p.pos; if (Math.hypot(p.x - it.x, p.z - it.z) < 3.4) return true; }
    return false;
  }
  // un véhicule du joueur arrêté sur le poteau couché (l'équipe ne pourrait pas le prendre : elle attend qu'il s'en aille)
  dessus(it, c) {
    const ch = it.chute; if (!ch) return false;
    for (const v of c.vehicules || []) { const p = v.p.pos; if (this.segment(p.x, p.z, ch.bx, ch.bz, ch.bx + ch.dx * it.h, ch.bz + ch.dz * it.h) < v.p.d.r + 1.6) return true; }
    return false;
  }
  // vu de la caméra (le poteau couché : sa boule englobante)
  vu(it) {
    const g = it.g; if (!g) return lod.vu(it.x, it.y0 + 1, it.z, 2);
    return lod.vu(g.position.x + (it.chute ? it.chute.dx : 0) * it.h / 2, g.position.y + 0.5, g.position.z + (it.chute ? it.chute.dz : 0) * it.h / 2, it.h / 2 + 0.5);
  }

  /* -------------------------------------------------------------- ce que voient ceux qui roulent */
  // COUCHES : chaque poteau par terre (qui tombe, couché, appuyé, posé par l'équipe ; pas porté à l'épaule, ni rentré dans la
  // camionnette), la trace au sol de son axe d'après son maillage, plus large d'autant que lui (un panneau, un bras de lampe)
  majCouches() {
    COUCHES.length = 0;
    for (let i = 0; i < this.tombent.length; i++) this.couche(this.tombent[i]);
    for (let i = 0; i < this.couches.length; i++) this.couche(this.couches[i]);
  }
  couche(it) {
    const g = it.g, E = this.equipe;
    if (!g || !g.visible || (E && E.it === it && E.porte)) return;
    V3.set(0, 1, 0).applyQuaternion(g.quaternion);
    if (Math.hypot(V3.x, V3.z) * it.h < 0.4) return; // (presque debout : relevé)
    const o = it.obs || (it.obs = { couche: true, it, x0: 0, z0: 0, x1: 0, z1: 0, x: 0, z: 0, r: 0.4, v: 0 });
    o.x0 = g.position.x; o.z0 = g.position.z; o.x1 = o.x0 + V3.x * it.h; o.z1 = o.z0 + V3.z * it.h;
    o.x = (o.x0 + o.x1) / 2; o.z = (o.z0 + o.z1) / 2; o.r = 0.25 + Math.min(0.5, it.large);
    COUCHES.push(o);
  }

  /* -------------------------------------------------------------- à chaque image */
  // c : { t, minutes, ego, danger, ecraseur, vehicules } (main.js : bourg)
  maj(dt, c) {
    this.minutes = c.minutes;
    this.debris.maj(dt); this.tBruit -= dt; // (ce qui vole d'une boîte aux lettres, d'une poubelle)
    for (let i = this.tombent.length - 1; i >= 0; i--) {
      const it = this.tombent[i];
      if (this.tomber(it, dt)) { this.tombent.splice(i, 1); it.etat = 'couche'; this.figer(it); this.couches.push(it); }
    }
    if (this.gen) this.creer();
    if (this.equipe) this.travailler(dt, c);
    this.majCouches();
    // les échéances, une fois par seconde
    if ((this.tDu -= dt) > 0 || !this.couches.length) return;
    this.tDu = 1;
    const cam = this.c.camera.position;
    for (const it of this.couches) {
      if (it.etat !== 'couche' || this.minutes < it.du) continue;
      if (!ouvrable(this.minutes)) { it.du = this.echeance(this.minutes); continue; }
      const E = this.equipe, d = Math.hypot(cam.x - it.x, cam.z - it.z);
      // l'équipe est déjà là : elle enchaîne s'il est tout près de sa camionnette
      if (E && Math.hypot(E.vx - it.x, E.vz - it.z) < 70) { if (!E.file.includes(it) && E.it !== it) E.file.push(it); continue; }
      // tout près et sous nos yeux : une équipe vient (pas tant qu'un véhicule du joueur est garé dessus) ; loin, ou sans qu'on
      // le regarde, il est remis, simplement (tout près sans le regarder : on lui laisse une heure du jeu pour qu'on se
      // retourne)
      const vu = d < LOIN && this.vu(it);
      if (d < PROCHE && vu && this.essais < 4) { if (!E && !this.dessus(it, c)) { this.appeler(it, c); return; } continue; }
      if ((!vu && (d > PROCHE || this.minutes > it.du + 60)) || (vu && (d > LOIN || this.essais >= 4))) { if (!this.occupe(it, c)) this.remettre(it); }
    }
  }

  /* -------------------------------------------------------------- l'équipe */
  // les deux agents, créés une fois, en dix-huit étapes (une par image : perso.js, persoPas) ; le cône ; la camionnette
  creer() {
    const G = this.gen;
    for (const p of G) if (!p.fait) { const r = p.it.next(); if (r.done) { p.fait = true; p.m = r.value; } return; }
    const { scene, hud } = this.c;
    this.agents = G.map((p, i) => {
      const w = new Passant(p.m, { x0: 0, z0: 0, x1: 0, z1: 0 }, hasard(4243 + i));
      w.allure = 1.15; w.cri = hud.etiquette('', 'bulle'); w.p.etq = w.cri;
      w.p.m.groupe.visible = false; scene.add(w.p.m.groupe);
      return { w, but: { x: 0, z: 0 }, dedans: true, i, vide: new THREE.Object3D(), dMin: 1e9, bloque: 0 };
    });
    for (const a of this.agents) a.vide.userData.demi = 0.22;
    // le cône de signalisation (orange, sa bande blanche rétroréfléchissante, son socle noir)
    const gc = compacter(indexer(fusion([B(0.36, 0.035, 0.36, '#262626', 0, 0.0175, 0), C(0.025, 0.155, 0.52, 12, '#ff6a13', 0, 0.295, 0), C(0.072, 0.094, 0.09, 12, '#f2f2ee', 0, 0.34, 0)]), true));
    this.cone = new THREE.Mesh(gc, MAT); this.cone.castShadow = true; this.cone.userData.demi = 0.16; this.cone.visible = false; this.cone.name = 'cône';
    scene.add(this.cone);
    this.gen = null;
  }
  // la camionnette blanche des services techniques (une fourgonnette, engins.js ; sa rampe orange sur le toit) : à part, pour
  // qu'on puisse la prendre (elle reste un modèle de voiture(), son nom et sa couleur dans userData)
  camionnette() {
    const m = voiture(BLANC, 'utilitaire');
    m.traverse(o => { if (!o.geometry) return; if (!o.geometry.index && o.material && (o.material.flatShading || o.material.facettes)) indexer(o.geometry, true); compacter(o.geometry); });
    if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
    // (le toit : le plus haut près de l'axe, sans l'antenne)
    const bb = m.geometry.boundingBox, pa = m.geometry.attributes.position.array, zc = bb.min.z + (bb.max.z - bb.min.z) * 0.62;
    let y = 0; for (let i = 0; i < pa.length; i += 3) if (Math.abs(pa[i]) < 0.2) y = Math.max(y, pa[i + 1]);
    const rampe = new THREE.Mesh(compacter(indexer(fusion([B(1.0, 0.07, 0.24, '#2b2b30', 0, y + 0.035, zc), B(0.36, 0.09, 0.2, '#ff8f1f', 0.3, y + 0.11, zc), B(0.36, 0.09, 0.2, '#ff8f1f', -0.3, y + 0.11, zc)]), true)), MAT);
    rampe.castShadow = true; m.add(rampe);
    m.castShadow = true; m.receiveShadow = true; m.name = 'camionnette des services techniques';
    return m;
  }
  // Une équipe pour le poteau it : la camionnette garée hors de la vue (et des routes), les agents qui en descendent
  appeler(it, c) {
    if (!this.agents) { if (!this.gen) this.gen = TENUES.map((o, i) => ({ it: persoPas({ ...tirerApparence(hasard(7717 + i * 31), { actif: true }), ...o }), fait: false, m: null })); return; }
    const P = this.garer(it, c);
    if (!P) { this.essais++; this.tDu = 3; return; } // (pas de place hors de la vue pour l'instant : on réessaie, puis on renonce)
    this.essais = 0;
    if (!this.van) this.van = this.camionnette();
    const m = this.van, { col, scene } = this.c;
    m.position.set(P.x, sol(P.x, P.z), P.z); m.rotation.set(0, P.h, 0); m.visible = true;
    if (!m.parent) scene.add(m);
    const boite = col.boiteO(P.x, P.z, 1.8, 4.3, P.h); boite.haut = false;
    const cv = { m, x: P.x, z: P.z, h: P.h, boite };
    this.camionnettes.length = 0; this.camionnettes.push(cv);
    this.equipe = { it, file: [], cv, vx: P.x, vz: P.z, vh: P.h, phase: 0, t: 0, porte: null, A: this.agents[0], B: this.agents[1], dit: false };
    this.stats.equipes++;
    this.debut(this.equipe);
  }
  // la place de la camionnette : autour du poteau, de 7 à 36 m, hors de la vue, hors des voies, sur un sol à peu près plat,
  // sans rien dessous, un chemin à pied dégagé jusqu'au poteau
  garer(it, c) {
    const col = this.c.col, r = this.r, cam = this.c.camera.position, ch = it.chute;
    const mx = ch ? ch.bx + ch.dx * it.h / 2 : it.x, mz = ch ? ch.bz + ch.dz * it.h / 2 : it.z;
    let mieux = null, score = 1e9;
    this.route(it.x, it.z);
    const rx = this.routeX ?? it.x + 1, rz = this.routeZ ?? it.z, h0 = Math.atan2(rx - it.x, rz - it.z) + Math.PI / 2;
    for (const d of [7, 9, 12, 15, 19, 24, 30, 36]) {
      const a0 = r() * Math.PI * 2;
      for (let k = 0; k < 16; k++) {
        const a = a0 + k * Math.PI / 8, x = it.x + Math.cos(a) * d, z = it.z + Math.sin(a) * d;
        if (Math.hypot(x - cam.x, z - cam.z) < 12 || lod.vu(x, sol(x, z) + 1.2, z, 2.8)) continue;
        if ((c.vehicules || []).some(v => Math.hypot(v.p.pos.x - x, v.p.pos.z - z) < 5)) continue;
        // hors des voies, le long de la route la plus proche (sinon, le long de celle du poteau)
        const dr = this.route(x, z);
        if (dr < 4.6) continue;
        const h = dr < 8 ? Math.atan2(x - this.routeX, z - this.routeZ) + Math.PI / 2 : h0, fx = Math.sin(h), fz = Math.cos(h);
        let libre = true;
        for (const o of [-1.35, 0, 1.35]) { SONDE.set(x + fx * o, 0, z + fz * o); if (col.resoudre(SONDE, 1.0) || col.rangs(SONDE, 1.0, false)) { libre = false; break; } }
        if (!libre) continue;
        const yA = sol(x + fx * 2, z + fz * 2), yR = sol(x - fx * 2, z - fz * 2), yG = sol(x + fz, z - fx), yD = sol(x - fz, z + fx);
        if (Math.abs(yA - yR) > 0.55 || Math.abs(yG - yD) > 0.3) continue;
        // pas sur le poteau couché
        if (ch && this.segment(x, z, ch.bx, ch.bz, ch.bx + ch.dx * it.h, ch.bz + ch.dz * it.h) < 2.6) continue;
        // à pied, de sa porte au poteau : rien en travers
        const px = x - fz * 1.4, pz = z + fx * 1.4, L = Math.hypot(mx - px, mz - pz), n = Math.ceil(L / 0.5);
        for (let i = 1; i < n - 2 && libre; i++) { SONDE.set(px + (mx - px) * i / n, 0, pz + (mz - pz) * i / n); if (col.resoudre(SONDE, 0.32) || col.rangs(SONDE, 0.32, false)) libre = false; }
        if (!libre) continue;
        const sc = d + (dr < 5.5 ? 12 : 0);
        if (sc < score) { score = sc; mieux = { x, z, h }; }
      }
      if (mieux && score < d + 6) break;
    }
    return mieux;
  }
  segment(x, z, ax, az, bx, bz) {
    const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    return Math.hypot(x - ax - dx * t, z - az - dz * t);
  }
  // une réplique d'un agent (une à la fois ; urgent : même si on vient d'en dire une)
  dire(w, liste, duree = 2.6, urgent = false) {
    if (!w || !w.p.m.groupe.visible || (!urgent && this.tParle > 0)) return;
    this.c.hud.bulle(w.cri, liste[Math.floor(this.r() * liste.length)], duree); this.tParle = duree + 7;
  }
  // un agent va en (x, z) (Passant : sa zone réduite à ce point)
  // (bloque : depuis quand il n'approche plus ; on ne l'attend pas indéfiniment à un pas de sa place, derrière un obstacle)
  aller(a, x, z) { const w = a.w; a.but.x = x; a.but.z = z; w.zone.x0 = w.zone.x1 = x; w.zone.z0 = w.zone.z1 = z; w.cible.x = x; w.cible.z = z; w.attente = 0; a.dMin = 1e9; a.bloque = 0; }
  arrive(a, d = 0.7) { if (a.dedans) return true; const e = Math.hypot(a.w.p.pos.x - a.but.x, a.w.p.pos.z - a.but.z); return e < d || (a.bloque > 2 && e < 3.5) || a.bloque > 6; }
  // il descend de la camionnette (sa porte latérale, côté trottoir) ; il y remonte
  sortir(a, E) {
    const fx = Math.sin(E.vh), fz = Math.cos(E.vh), x = E.vx - fz * 1.35 + fx * (0.4 - a.i * 0.8), z = E.vz + fx * 1.35 + fz * (0.4 - a.i * 0.8);
    a.w.p.placer(x, z, E.vh - Math.PI / 2); a.w.p.m.groupe.visible = true; a.dedans = false; a.w.attente = 0; a.w.fuite = 0;
    this.aller(a, x, z);
  }
  rentrer(a) { a.dedans = true; a.w.p.m.groupe.visible = false; a.w.p.porte = null; a.w.p.outil = null; a.w.cri.vu = false; }
  porte(E) { const fx = Math.sin(E.vh), fz = Math.cos(E.vh); return { x: E.vx - fz * 1.35, z: E.vz + fx * 1.35 }; }
  // ce qui est long se porte à deux
  long(it) { return it.h > 3.4; }
  // les points d'un remplacement : où tombe le cône (côté route), où l'on prend le poteau couché (un bout et l'autre, à
  // deux), où l'on se tient pour le relever
  points(E) {
    const it = E.it, c = it.chute, h = it.h, P = this.porte(E);
    // le côté du poteau couché où l'on se tient : celui de la camionnette
    let px = -c.dz, pz = c.dx;
    if ((P.x - c.bx) * px + (P.z - c.bz) * pz < 0) { px = -px; pz = -pz; }
    const d = this.route(it.x, it.z), rx = this.routeX, rz = this.routeZ;
    let cx = it.x + px * 1.3, cz = it.z + pz * 1.3;
    if (d < 7.5 && rx !== undefined) { const l = Math.hypot(rx - it.x, rz - it.z) || 1; cx = it.x + (rx - it.x) / l * Math.min(1.6, l * 0.5); cz = it.z + (rz - it.z) / l * Math.min(1.6, l * 0.5); }
    const lng = this.long(it), u = lng ? 0.85 : 0.5;
    // (chaque place où se tenir, d'un côté ou de l'autre du poteau, en revenant vers son pied tant qu'elle tombe dans le
    // décor : un poteau couché en travers d'une grille, d'un mur, se prend par le bout qu'on atteint)
    const place = (bx, bz, u0, cote) => {
      for (let v = u0; v >= -0.3; v -= 0.3) for (const s of [cote, -cote]) {
        const x = bx + c.dx * h * Math.max(0, v) + px * s, z = bz + c.dz * h * Math.max(0, v) + pz * s;
        if (this.libre(x, z)) return { x, z };
      }
      return { x: bx + px * cote, z: bz + pz * cote };
    };
    // (redresser : le milieu de ce qui est couché, et d'où le prendre, à son côté, celui de la camionnette d'abord)
    V4.set(0, h / 2, 0).applyQuaternion(it.g.quaternion).add(it.g.position);
    const mil = { x: V4.x, z: V4.z };
    let prise = { x: mil.x + c.dx * (h / 2 + 0.5), z: mil.z + c.dz * (h / 2 + 0.5) };
    for (const s of [0.65, -0.65]) if (this.libre(mil.x + px * s, mil.z + pz * s)) { prise = { x: mil.x + px * s, z: mil.z + pz * s }; break; }
    return {
      mil, prise, px, pz, cone: this.libre(cx, cz) ? { x: cx, z: cz } : place(it.x, it.z, 0, 1.3),
      prendA: place(c.bx, c.bz, u, 0.45), prendB: place(c.bx, c.bz, 0.35 / h, 0.45), poserA: place(it.x, it.z, u, 0.45),
      leverA: place(it.x, it.z, 0, 0.75), leverB: place(it.x, it.z, 0, -0.75),
    };
  }
  // un agent peut-il se tenir là (rien du décor, pas dans les vignes) ?
  libre(x, z) { SONDE.set(x, 0, z); if (this.c.col.resoudre(SONDE, 0.3)) return false; SONDE.set(x, 0, z); return !this.c.col.rangs(SONDE, 0.3, false); }
  // l'arrière de la camionnette (on y range le poteau tombé, on y prend le neuf)
  arriere(E) { const fx = Math.sin(E.vh), fz = Math.cos(E.vh); return { x: E.vx - fx * 2.9, z: E.vz - fz * 2.9 }; }
  debut(E) {
    E.phase = 0; E.t = 0; E.pts = this.points(E); E.dit = false;
    E.it.etat = 'equipe'; this.degeler(E.it);
    for (const a of [E.A, E.B]) { this.sortir(a, E); a.pc = null; a.pris = false; a.tR = -1; }
    // (une poubelle, une boîte aux lettres : on la relève, phase 30, redresser ; A va la prendre, ou ramasse d'abord)
    const G = GENRES[E.it.genre];
    if (G.redresser) { E.phase = 30; E.sa = 0; E.sb = 0; E.ta = 0; E.tb = 0; if (!G.ancre) this.aller(E.A, E.pts.prise.x, E.pts.prise.z); }
    else this.aller(E.A, E.pts.prendA.x, E.pts.prendA.z);
    this.aller(E.B, E.pts.cone.x, E.pts.cone.z);
    // B porte le cône
    const cn = this.cone; E.B.w.p.m.groupe.add(cn); cn.position.set(0, 0.92, 0.36); cn.rotation.set(0, 0, 0); cn.visible = true; E.B.w.p.porte = cn;
  }
  phase(E, k) { E.phase = k; E.t = 0; }
  // la pose du poteau porté : sur l'épaule de A (un poteau court), ou de A à B (long, A devant)
  epaule(a, out) {
    const p = a.w.p, k = p.m.echelle || 1, h = p.hv;
    out.set(p.pos.x - Math.cos(h) * 0.19 * k, p.pos.y + 1.6 * k, p.pos.z + Math.sin(h) * 0.19 * k);
    return out;
  }
  porter(E, k = 1) {
    const it = E.it, g = it.g, h = it.h, SA = this.epaule(E.A, V3);
    let ux, uz, mx = SA.x, my = SA.y, mz = SA.z;
    if (E.porte === 'AB') {
      const SB = this.epaule(E.B, new THREE.Vector3());
      ux = SA.x - SB.x; uz = SA.z - SB.z; const l = Math.hypot(ux, uz) || 1; ux /= l; uz /= l;
      mx = (SA.x + SB.x) / 2; my = (SA.y + SB.y) / 2; mz = (SA.z + SB.z) / 2;
    } else { ux = Math.sin(E.A.w.p.hv); uz = Math.cos(E.A.w.p.hv); }
    // son milieu à l'épaule, couché le long de la marche
    const x = mx - ux * h / 2, z = mz - uz * h / 2;
    orienter(Q0, ux, uz, Math.PI / 2);
    if (k >= 1) { g.position.set(x, my, z); g.quaternion.copy(Q0); }
    else { g.position.lerp(V3.set(x, my, z), k); g.quaternion.slerp(Q0, k); }
  }
  // couché à sa place (au pied du poteau neuf), à l'angle th
  coucher(E, th, k = 1) {
    const it = E.it, c = it.chute, lev = c.lev * Math.min(1, th / c.rest);
    orienter(Q0, c.dx, c.dz, th); V3.set(it.x, it.y0 + lev, it.z);
    if (k >= 1) { it.g.position.copy(V3); it.g.quaternion.copy(Q0); } else { it.g.position.lerp(V3, k); it.g.quaternion.slerp(Q0, k); }
  }
  // tourner un agent vers (x, z)
  regarder(a, x, z, dt) { const p = a.w.p; p.h = versAngle(p.h, Math.atan2(x - p.pos.x, z - p.pos.z), 5 * dt); }
  // s'accroupir (porte : un objet invisible, bas : anim.js s'accroupit d'autant plus qu'il est bas) ; y de 0,9 à 0,25
  accroupir(a, y) { const v = a.vide; v.position.set(0, y, 0.38); a.w.p.porte = v; }
  // à chaque image, l'équipe : les agents vivent (ils s'écartent des véhicules), les étapes avancent
  travailler(dt, c) {
    const E = this.equipe, it = E.it, cam = this.c.camera.position;
    this.tParle = Math.max(0, this.tParle - dt);
    for (const a of [E.A, E.B]) if (!a.dedans) {
      this.c.passantVit(a.w, dt, c.danger, c.ecraseur);
      const e = Math.hypot(a.w.p.pos.x - a.but.x, a.w.p.pos.z - a.but.z);
      if (e < a.dMin - 0.15) { a.dMin = e; a.bloque = 0; } else a.bloque += dt;
    }
    for (let i = 0; i < 2; i++) { const a = [E.A, E.B][i], o = this.obstacles[i]; if (a.dedans) { o.x = 1e6; o.z = 1e6; } else { o.x = a.w.p.pos.x; o.z = a.w.p.pos.z; } }
    // on s'en va loin : tout est fini d'un coup
    if (Math.hypot(cam.x - E.vx, cam.z - E.vz) > ABANDON) { this.terminer(c); return; }
    if (E.porte && it.g) this.porter(E, Math.min(1, E.lever ?? 1));
    // un agent qui s'écarte d'un véhicule, ou aplati (mode WTF) : le travail attend
    const trouble = [E.A, E.B].some(a => !a.dedans && (a.w.ecrase > 0 || a.w.fuite > 0 || a.w.p.sautT > 0));
    if ([E.A, E.B].some(a => !a.dedans && a.w.p.sautT > 0 && a.w.ecrase <= 0)) this.dire([E.A, E.B].find(a => a.w.p.sautT > 0).w, TRAVAUX.saute, 2.2);
    // on passe près d'eux (à pied, ou au pas) : un mot
    if (!E.dit && Math.hypot(c.ego.x - E.A.w.p.pos.x, c.ego.z - E.A.w.p.pos.z) < 30 && !E.A.dedans) { E.dit = true; this.dire(E.A.w, TRAVAUX.arrivee, 2.6); }
    else if (!E.A.dedans && Math.hypot(c.ego.x - it.x, c.ego.z - it.z) < 9 && (!c.danger || Math.abs(c.danger.v) < 4)) this.dire(this.r() < 0.5 ? E.A.w : E.B.w, TRAVAUX.joueur, 3);
    if (trouble) return;
    E.t += dt;
    const P = E.pts, A = E.A, Bg = E.B, lng = this.long(it), coince = (E.t > 45 || [A, Bg].some(a => !a.dedans && a.bloque > 8)) && !this.vuAgents(E);
    switch (E.phase) {
      case 0: // A va au poteau tombé, B porte le cône
        if (coince) this.teleporter(E);
        if (this.arrive(Bg)) { this.regarder(Bg, it.x, it.z, dt); this.phase(E, 1); this.dire(Bg.w, TRAVAUX.cone, 2); }
        break;
      case 1: { // B pose le cône
        const u = Math.min(1, E.t / 1.0);
        this.regarder(Bg, it.x, it.z, dt);
        this.cone.position.y = 0.92 - 0.72 * lisse(u);
        if (u >= 1) {
          this.poserCone(Bg);
          if (lng) this.aller(Bg, P.prendB.x, P.prendB.z);
          this.phase(E, 2);
        }
        break;
      }
      case 2: // à leur place pour le prendre
        if (coince) this.teleporter(E);
        if (this.arrive(A) && (!lng || this.arrive(Bg))) {
          for (const a of lng ? [A, Bg] : [A]) { this.regarder(a, it.chute.bx + it.chute.dx * it.h / 2, it.chute.bz + it.chute.dz * it.h / 2, dt); }
          if (E.t > 0.4) this.phase(E, 3);
        }
        break;
      case 3: { // accroupis, ils le prennent ; il monte à l'épaule
        const u = Math.min(1, E.t / 0.7);
        for (const a of lng ? [A, Bg] : [A]) this.accroupir(a, u < 0.5 ? 0.9 - 1.3 * u : 0.25 + 1.3 * (u - 0.5));
        if (u >= 1) {
          for (const a of lng ? [A, Bg] : [A]) { a.w.p.porte = null; a.w.p.outil = EPAULE; }
          E.porte = lng ? 'AB' : 'A'; E.lever = 0;
          const R = this.arriere(E); this.aller(A, R.x, R.z);
          if (!lng) this.aller(Bg, P.leverB.x, P.leverB.z);
          this.phase(E, 4);
        }
        break;
      }
      case 4: // à la camionnette (B suit, à deux)
        E.lever = Math.min(1, E.t / 0.8);
        if (lng) this.suivre(E);
        if (coince) this.teleporter(E);
        if (this.arrive(A, 1.1)) { it.g.visible = false; this.phase(E, 5); }
        break;
      case 5: // le vieux dans la camionnette, le neuf sorti
        if (lng) this.suivre(E);
        if (E.t > 1.4) { it.g.visible = true; this.aller(A, P.poserA.x, P.poserA.z); this.phase(E, 6); }
        break;
      case 6: // le neuf porté jusqu'à sa place
        if (lng) this.suivre(E);
        if (coince) this.teleporter(E);
        if (this.arrive(A) && (!lng || this.arrive(Bg, 1.6))) { E.porte = null; E.pose = 0; this.phase(E, 7); }
        break;
      case 7: { // posé à terre, au pied de sa place
        const u = Math.min(1, E.t / 0.8);
        this.coucher(E, it.chute.rest, u);
        if (u >= 1) {
          for (const a of [A, Bg]) a.w.p.outil = null;
          this.aller(A, P.leverA.x, P.leverA.z); this.aller(Bg, P.leverB.x, P.leverB.z);
          this.phase(E, 8);
        }
        break;
      }
      case 8: // de part et d'autre du pied
        if (coince) this.teleporter(E);
        if (this.arrive(A, 0.5) && this.arrive(Bg, 0.5)) { for (const a of [A, Bg]) a.w.p.outil = TENIR; this.dire(Bg.w, TRAVAUX.lever, 2.8, true); this.phase(E, 9); }
        break;
      case 9: { // ils le relèvent
        for (const a of [A, Bg]) this.regarder(a, it.x, it.z, dt);
        const u = Math.min(1, E.t / 4.5);
        this.coucher(E, it.chute.rest * (1 - lisse(u)));
        if (u >= 1) {
          for (const a of [A, Bg]) a.w.p.outil = null;
          this.remettre(it); this.stats.parEquipe++; succes.compter('equipes');
          this.aller(Bg, P.cone.x, P.cone.z);
          this.phase(E, 10);
        }
        break;
      }
      case 10: // B reprend le cône
        if (coince) this.teleporter(E);
        if (this.arrive(Bg)) {
          this.regarder(Bg, this.cone.position.x, this.cone.position.z, dt);
          if (E.t > 0.3) { const cn = this.cone, p = Bg.w.p; p.m.groupe.add(cn); cn.position.set(0, 0.2, 0.36); cn.rotation.set(0, 0, 0); p.porte = cn; this.dire(A.w, TRAVAUX.fini, 2.4); this.phase(E, 11); }
        }
        break;
      case 11: { // relevé, le cône à la main ; à la camionnette
        const u = Math.min(1, E.t / 0.9);
        this.cone.position.y = 0.2 + 0.72 * lisse(u);
        if (u >= 1) { if (E.cv) { const D = this.porte(E); this.aller(A, D.x, D.z); this.aller(Bg, D.x, D.z); } else this.aPied(E); this.phase(E, 12); }
        break;
      }
      case 12: // ils remontent (sans camionnette, prise par le joueur : ils s'en vont à pied, cachés hors de la vue ; arrêtés par une façade encore sous les yeux, au bout d'une minute quand même)
        if (coince) this.teleporter(E);
        for (const a of [A, Bg]) if (!a.dedans && (E.cv ? this.arrive(a, 1.0) : (!this.vuAgent(a) || this.loinCam(a) > 45 || E.t > 60) && (this.arrive(a, 2) || E.t > 20))) { this.rentrer(a); if (a === Bg) this.cone.visible = false; }
        if (A.dedans && Bg.dedans) {
          const suivant = E.cv && E.file.find(x => x.etat === 'couche');
          E.file = E.file.filter(x => x.etat === 'couche' && x !== suivant);
          if (suivant) { E.it = suivant; this.debut(E); } else this.phase(E, 13);
        }
        break;
      case 13: // la camionnette repart, hors de la vue
        if (!E.cv || !lod.vu(E.vx, sol(E.vx, E.vz) + 1.2, E.vz, 3) || Math.hypot(cam.x - E.vx, cam.z - E.vz) > 220) this.partir();
        break;
      case 30: // une poubelle, une corbeille, une boîte aux lettres : relevée, ce qui en est tombé ramassé (puis phase 10)
        this.redresser(E, dt, coince);
        break;
    }
  }
  // le cône que B tenait, posé par terre devant lui
  poserCone(a) {
    const cn = this.cone; cn.updateMatrixWorld(true); cn.getWorldPosition(V3);
    this.c.scene.add(cn); cn.position.set(V3.x, sol(V3.x, V3.z), V3.z); cn.rotation.set(0, this.r() * 6, 0); a.w.p.porte = null;
  }
  // Phase 30 : une poubelle, une corbeille, une boîte aux lettres (GENRES : redresser ; Teddy, 09/12/2026 : « Comme les
  // poteaux ») : rien à remplacer. B pose le cône puis ramasse ce qui en est tombé (ramasser) ; A relève la poubelle là où
  // elle est couchée (son couvercle se rabat), la ramène à sa place en la roulant devant lui, puis ramasse aussi ; la boîte
  // aux lettres, plantée, se relève à deux sur son pied une fois tout ramassé (sa porte se referme). Fini : remise dans le
  // décor, B reprend le cône (phase 10, comme pour un poteau). E.sa, E.sb : où en sont A et B.
  redresser(E, dt, coince) {
    const it = E.it, A = E.A, Bg = E.B, G = GENRES[it.genre], P = E.pts, g = it.g, c = it.chute;
    if (coince) this.teleporter(E);
    // B : le cône, puis ramasser ; pour une boîte aux lettres, ensuite, de l'autre côté de son pied
    if (E.sb === 0) { if (this.arrive(Bg)) { E.sb = 1; E.tb = 0; this.dire(Bg.w, TRAVAUX.cone, 2); } }
    else if (E.sb === 1) {
      E.tb += dt; const u = Math.min(1, E.tb / 1.0);
      this.regarder(Bg, it.x, it.z, dt); this.cone.position.y = 0.92 - 0.72 * lisse(u);
      if (u >= 1) { this.poserCone(Bg); E.sb = 2; }
    } else if (E.sb === 2 && this.ramasser(E, Bg, dt)) { E.sb = 3; if (G.ancre) this.aller(Bg, P.leverB.x, P.leverB.z); }
    switch (E.sa) {
      case 0: // (une boîte aux lettres : A ramasse d'abord ; une poubelle : il va la prendre)
        if (G.ancre) { if (this.ramasser(E, A, dt)) { this.aller(A, P.leverA.x, P.leverA.z); E.sa = 6; } }
        else if (this.arrive(A, 0.5)) { E.sa = 1; E.ta = 0; }
        break;
      case 1: { // accroupi, il la prend
        E.ta += dt; const u = Math.min(1, E.ta / 0.7);
        this.regarder(A, P.mil.x, P.mil.z, dt); this.accroupir(A, u < 0.5 ? 0.9 - 1.3 * u : 0.25 + 1.3 * (u - 0.5));
        if (u >= 1) { A.w.p.porte = null; A.w.p.outil = TENIR; E.p0 = g.position.clone(); E.q0 = g.quaternion.clone(); E.o0 = c.ouv || 0; E.sa = 2; E.ta = 0; }
        break;
      }
      case 2: { // il la relève là où elle est (son couvercle se rabat)
        E.ta += dt; const u = lisse(Math.min(1, E.ta / 1.1));
        g.position.lerpVectors(E.p0, V4.set(P.mil.x, it.y0 + sol(P.mil.x, P.mil.z) - c.sol0, P.mil.z), u); g.quaternion.slerpQuaternions(E.q0, Q1.identity(), u);
        if (it.gAb) { c.ouv = E.o0 * (1 - u); ouvrir(it, c.ouv); }
        if (u >= 1) {
          const dx = A.w.p.pos.x - it.x, dz = A.w.p.pos.z - it.z, l = Math.hypot(dx, dz) || 1;
          if (Math.hypot(P.mil.x - it.x, P.mil.z - it.z) < 0.35) { E.sa = 4; E.ta = 0; E.p0.copy(g.position); }
          else { this.aller(A, it.x + dx / l * 0.7, it.z + dz / l * 0.7); E.sa = 3; }
        }
        break;
      }
      case 3: { // il la roule jusqu'à sa place, devant lui
        const p = A.w.p, x = p.pos.x + Math.sin(p.h) * 0.62, z = p.pos.z + Math.cos(p.h) * 0.62;
        g.position.set(x, it.y0 + sol(x, z) - c.sol0, z);
        if (this.arrive(A, 0.3)) { E.sa = 4; E.ta = 0; E.p0.copy(g.position); }
        break;
      }
      case 4: { // posée à sa place
        E.ta += dt; const u = lisse(Math.min(1, E.ta / 0.4));
        g.position.lerpVectors(E.p0, V4.set(it.x, it.y0, it.z), u); g.quaternion.identity();
        if (u >= 1) { A.w.p.outil = null; E.sa = 5; }
        break;
      }
      case 5: if (this.ramasser(E, A, dt)) E.sa = 9; break; // (il ramasse aussi)
      case 6: // une boîte aux lettres : tout ramassé, les deux de part et d'autre de son pied
        if (E.sb === 3 && this.arrive(A, 0.5) && this.arrive(Bg, 0.5)) { for (const a of [A, Bg]) a.w.p.outil = TENIR; this.dire(Bg.w, TRAVAUX.lever, 2.8, true); E.sa = 7; E.ta = 0; }
        break;
      case 7: { // ils la relèvent (sa porte se referme)
        for (const a of [A, Bg]) this.regarder(a, it.x, it.z, dt);
        E.ta += dt; const u = Math.min(1, E.ta / 2.5);
        this.coucher(E, c.rest * (1 - lisse(u)));
        if (it.gAb) ouvrir(it, (c.ouv || 0) * (1 - lisse(u)));
        if (u >= 1) E.sa = 9;
        break;
      }
    }
    if (E.sa === 9 && E.sb === 3) {
      for (const a of [A, Bg]) { a.w.p.outil = null; a.w.p.porte = null; }
      this.remettre(it); this.stats.parEquipe++; succes.compter('equipes');
      this.aller(Bg, P.cone.x, P.cone.z); this.phase(E, 10);
    }
  }
  // Un agent ramasse ce qui est tombé de E.it (ses morceaux gardés, Debris.restes), le plus proche d'abord (pas celui que
  // l'autre va prendre) : il y va, s'accroupit, le prend (il disparaît), se relève. Rend vrai quand il n'y a plus rien pour lui.
  ramasser(E, a, dt) {
    if (a.pc && !a.pris && (a.pc.fin > 0 || !a.pc.reste)) a.pc = null; // (disparu entre-temps)
    if (!a.pc) {
      RESTES.length = 0; this.debris.restes(E.it, RESTES);
      const autre = a === E.A ? E.B : E.A, q = a.w.p.pos;
      let mieux = null, dm = 1e9;
      for (const p of RESTES) { if (p === autre.pc) continue; const d = Math.hypot(p.x - q.x, p.z - q.z); if (d < dm) { dm = d; mieux = p; } }
      if (!mieux) return true;
      a.pc = mieux; a.pris = false; a.tR = -1; this.aller(a, mieux.x, mieux.z);
    }
    const p = a.pc;
    if (a.tR < 0) { if (this.arrive(a, 0.55)) a.tR = 0; return false; }
    a.tR += dt; const u = Math.min(1, a.tR / 0.8);
    this.regarder(a, p.x, p.z, dt);
    this.accroupir(a, u < 0.5 ? 0.9 - 1.3 * u : 0.25 + 1.3 * (u - 0.5));
    if (u >= 0.5 && !a.pris) { a.pris = true; this.debris.retirer(p); }
    if (u >= 1) { a.w.p.porte = null; a.pc = null; a.pris = false; }
    return false;
  }
  // sans camionnette (le joueur l'a prise) : ils s'en vont à pied, à l'opposé de la caméra
  aPied(E) {
    const cam = this.c.camera.position, dx = E.vx - cam.x, dz = E.vz - cam.z, l = Math.hypot(dx, dz) || 1;
    for (const a of [E.A, E.B]) if (!a.dedans) this.aller(a, E.vx + dx / l * 40 + (a.i - 0.5) * 2.5, E.vz + dz / l * 40);
  }
  loinCam(a) { const c = this.c.camera.position, p = a.w.p.pos; return Math.hypot(c.x - p.x, c.z - p.z); }
  // B suit A, à la longueur du poteau
  suivre(E) {
    const A = E.A.w.p, Bp = E.B.w.p, dx = A.pos.x - Bp.pos.x, dz = A.pos.z - Bp.pos.z, l = Math.hypot(dx, dz) || 1, e = Math.min(E.it.h * 0.62, 5);
    this.aller(E.B, A.pos.x - dx / l * e, A.pos.z - dz / l * e);
  }
  vuAgent(a) { const p = a.w.p.pos; return lod.vu(p.x, p.y + 1, p.z, 1); }
  vuAgents(E) { return [E.A, E.B].some(a => !a.dedans && this.vuAgent(a)); }
  // coincés (un mur, un véhicule garé) et hors de la vue : posés là où ils allaient
  teleporter(E) { for (const a of [E.A, E.B]) if (!a.dedans && !this.arrive(a)) { a.w.p.placer(a.but.x, a.but.z, a.w.p.h); a.dMin = 0; a.bloque = 0; } E.t = 0; }
  // l'équipe s'en va : la camionnette retirée (sa boîte aussi), les agents cachés
  partir() {
    const E = this.equipe;
    if (E.cv) { this.c.col.retirer(E.cv.boite); this.c.scene.remove(E.cv.m); }
    this.camionnettes.length = 0;
    for (const a of [E.A, E.B]) this.rentrer(a);
    this.cone.visible = false; if (this.cone.parent !== this.c.scene) this.c.scene.add(this.cone);
    for (const o of this.obstacles) { o.x = 1e6; o.z = 1e6; }
    this.equipe = null;
  }
  // tout fini d'un coup (on est parti loin) : ce qui reste à remettre est remis, l'équipe s'en va
  terminer(c) {
    const E = this.equipe;
    for (const it of [E.it, ...E.file]) if (it.etat === 'equipe' || it.etat === 'couche') { it.etat = 'couche'; if (!this.occupe(it, c)) this.remettre(it); else this.figerSur(it); }
    E.porte = null;
    for (const a of [E.A, E.B]) { a.w.p.outil = null; a.w.p.porte = null; }
    this.partir();
  }
  // (un poteau que l'équipe laisse en plan : à terre à sa place, à remettre plus tard)
  figerSur(it) { if (it.g) { it.g.visible = true; this.coucher({ it }, it.chute.rest); this.figer(it); } it.du = this.minutes + 30; }
  // le joueur prend la camionnette (main.js : prendreVoiture) : elle n'est plus à l'équipe, qui finit son travail à pied
  prendre(c) {
    const i = this.camionnettes.indexOf(c);
    if (i >= 0) this.camionnettes.splice(i, 1);
    this.c.col.retirer(c.boite);
    if (c.m.parent) c.m.parent.remove(c.m);
    const E = this.equipe;
    if (!E || E.cv !== c) return;
    E.cv = null; this.van = null; E.file.length = 0;
    // (ils y étaient remontés : ils en redescendent et s'en vont à pied, loin de la caméra, cachés hors de la vue)
    if (E.phase >= 12 && E.phase < 30) { // (30 : redresser, en plein travail)
      for (const a of [E.A, E.B]) if (a.dedans) this.sortir(a, E);
      this.aPied(E);
      if (this.cone.parent !== this.c.scene) this.c.scene.add(this.cone);
      this.cone.visible = false; E.B.w.p.porte = null; this.phase(E, 12);
    }
    this.dire(E.A.w, TRAVAUX.camionnette, 3, true);
  }

  /* -------------------------------------------------------------- la sauvegarde (main.js : instantaneMonde, reprendreMonde)
     Ce qui est par terre, pas encore remis : son numéro au registre, son état (0 couché, 1 qui tombe encore), son échéance
     (du, en minutes du jeu : le temps qui reste avant l'équipe, gardé), sa chute (les nombres de it.chute, tels quels : la
     reprise y retrouve ce que la chute y a mis) et, couché, la pose de son petit maillage (position, quaternion). Celui que
     l'équipe avait en main : couché à sa place, au pied du poteau (figerSur), l'équipe reviendra tout de suite. L'équipe et
     sa camionnette ne se gardent pas. Une poubelle, une boîte aux lettres : sa porte, son couvercle (dans sa chute : ouv) et
     ce qui en est tombé et attend l'équipe (Debris.garder : [nom, x, z, cap, tour, couleur], reposé par terre). */
  instantane() {
    const out = [], r3 = x => Math.round(x * 1000) / 1000;
    for (const it of this.liste) {
      const c = it.chute;
      if (it.etat === 'debout' || !c || !it.g) continue;
      const ch = {};
      for (const k in c) {
        const v = c[k];
        if (typeof v === 'number') ch[k] = r3(v); else if (typeof v === 'boolean') ch[k] = v;
        else if (Array.isArray(v) && v.every(x => typeof x === 'number')) ch[k] = v.map(r3);
      }
      const g = it.g, pose = it.etat === 'couche' ? [g.position.x, g.position.y, g.position.z, g.quaternion.x, g.quaternion.y, g.quaternion.z, g.quaternion.w].map(r3) : 0;
      // (une poubelle, une boîte aux lettres : ce qui en est tombé et attend l'équipe ; sa porte, son couvercle : dans ch)
      const deb = this.debris.garder(it);
      out.push([it.k, it.etat === 'tombe' ? 1 : it.etat === 'equipe' ? 2 : 0, Math.round(it.etat === 'equipe' ? Math.min(it.du, this.minutes) : it.du), ch, pose, ...(deb.length ? [deb] : [])]);
    }
    return out;
  }
  // une partie reprise : chacun couché là où il était (qui tombait finit sa chute), caché du décor, sa boîte retirée
  reprendre(L) {
    for (const [k, e, du, ch, pose, deb] of Array.isArray(L) ? L : []) {
      const it = this.liste[k];
      if (!it || it.etat !== 'debout' || !ch || !this.construire(it)) continue;
      for (const b of it.boites) this.c.col.retirer(b);
      this.voir(it, false);
      it.chute = { ...ch };
      if (ch.ouv) ouvrir(it, ch.ouv); // (sa porte, son couvercle, ouverts comme ils l'étaient)
      if (Array.isArray(deb)) for (const d of deb) if (Array.isArray(d) && DEBRIS[d[0]]) this.debris.poser(d[0], d[1], d[2], d[3], d[4], d[5], it);
      if (e === 1) { it.etat = 'tombe'; this.tombent.push(it); }
      else {
        it.etat = 'couche'; this.couches.push(it);
        if (e === 0 && pose) { it.g.position.set(pose[0], pose[1], pose[2]); it.g.quaternion.set(pose[3], pose[4], pose[5], pose[6]).normalize(); this.figer(it); }
        else this.figerSur(it);
      }
      it.du = du;
    }
  }
}
