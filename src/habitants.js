// Les habitants des nouveaux quartiers (Teddy, 24/12/2026 : « améliore l'environnement, ajoute tous les détails qui
// peuvent compter ») : le Vieux Bourg (vieuxbourg.js), les Caves-Blanches et le Clos des Varennes (hameaux.js) étaient
// bâtis, mais vides. Ici, ce qui y vit :
// - au Vieux Bourg : Odette sur le banc du mail, Jeanne qui balaie son seuil, Marcel et son banc, la causette sous les
//   tilleuls, le père Anselme entre le presbytère et la sacristie (son bréviaire dans la cour du Cloître), le facteur et
//   sa tournée des boîtes aux lettres, la messe du dimanche ; un chat de gouttière sur le mur du clos, des moineaux ;
// - aux Caves-Blanches : Gaston qui rentre du bois et roule une barrique devant les caves, Marthe au puits et sur son
//   banc, Lucien entre sa grange et sa charrette, la causette du soir, le chien de la ferme couché devant la porte, des
//   moineaux dans la paille ;
// - au Clos des Varennes : Sylvie qui sort ses poubelles le bon jour (le mardi et le vendredi), Karim qui charge la
//   voiture le samedi, Colette et son courrier, Patrick qui astique sa voiture, Théo sur le trampoline le mercredi, le
//   week-end et pendant les vacances (l'enfant à vélo : velos.js, le chemin « clos ») ;
// - partout : les fenêtres qui s'allument le soir, pièce par pièce, et s'éteignent tard.
// Chacun a ses heures et ses jours (outils.js : jourSemaine, ferie, vacances) ; la nuit, tout le monde est rentré. Ils
// marchent d'un lieu à l'autre par un petit réseau de points dégagés (le plus court chemin), s'écartent des véhicules
// comme les passants du bourg (main.js : passantVit, le mode WTF compris), saluent et disent un mot à qui passe à pied,
// et on peut leur servir un verre (verres.js : candidats).
// Légèreté : rien n'est créé tant qu'on n'approche pas d'un quartier (un personnage par image, alors) ; à plus de 140 m
// d'un quartier, rien n'y est calculé ni dessiné ; à plus de 150 m d'un habitant, il est posé d'un coup là où son heure
// le veut, sans marcher ; de 60 à 150 m, une image sur trois. Son propre tirage au sort (celui du monde ne bouge pas).
import * as THREE from 'three';
import { B, C, S, fusion, MAT } from './modeles.js';
import { Passant } from './pieton.js';
import { sol } from './relief.js';
import { hasard, angle, versAngle, borne, jourDe, heureDe, jourSemaine, ferie, vacances } from './outils.js';
import { HABITANTS } from './textes.js';

const LOIN = 140, IMMOBILE2 = 150 * 150, PRES2 = 60 * 60; // m : le quartier endormi ; l'habitant posé d'un coup ; animé à chaque image
const ZONE0 = { x0: 0, z0: 0, x1: 0, z1: 0 };
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), q1 = new THREE.Quaternion(), e1 = new THREE.Euler(0, 0, 0, 'YXZ'), m1 = new THREE.Matrix4();
const H = (h, m = 0) => h * 60 + m;
// les jours : la semaine (du lundi au samedi), le dimanche, l'école finie (mercredi, week-end, vacances)
const SEMAINE = js => js !== 0, DIMANCHE = js => js === 0, SAMEDI = js => js === 6, OUVRES = (js, j) => js >= 1 && js <= 5 && !ferie(j);
const LIBRE_ENFANT = (js, j) => js === 0 || js === 3 || js === 6 || vacances(j) || ferie(j);
const BACS = js => js === 2 || js === 5; // (le Clos : le bac jaune le mardi, le gris le vendredi)
const MESSE = [H(10, 5), H(11, 40)];     // (la messe du dimanche : on y part, on en revient ; des heures inventées)

/* ---------------------------------------------------------------- un habitant qui marche
   Un passant (pieton.js : il s'écarte du véhicule qui arrive, il s'aplatit et se relève en mode WTF), mais sa cible est le
   prochain point de sa route (suite), pas un point tiré dans une zone. */
class Habitant extends Passant {
  constructor(modele, rnd) { super(modele, ZONE0, rnd); this.suite = null; }
  nouvelleCible() { if (this.suite) this.suite(); }
}

/* ---------------------------------------------------------------- les objets qu'ils portent, leurs bêtes
   De petits maillages (la matière du décor) : le fagot de bûches, le sac de la poubelle, le carton, la botte de paille, le
   balai, la sacoche ; la barrique qu'on roule ; le chat assis, le chien couché (un corps, une tête qui tourne). */
const geoFagot = () => fusion([C(0.055, 0.055, 0.5, 6, '#8a6a48', -0.06, 0, 0, 'x'), C(0.06, 0.06, 0.52, 6, '#7a5a3c', 0.06, 0.01, 0.02, 'x'), C(0.05, 0.05, 0.48, 6, '#9a7a56', 0, 0.09, 0.01, 'x'), C(0.045, 0.045, 0.5, 6, '#6b4a30', 0.01, -0.02, 0.1, 'x')]);
const geoSac = c => fusion([S(0.17, c, 0, -0.02, 0, 1, 1.15, 0.9), C(0.02, 0.06, 0.1, 6, c, 0, 0.2, 0)]);
const geoCarton = () => fusion([B(0.44, 0.3, 0.32, '#b58a5a', 0, 0, 0), B(0.45, 0.02, 0.06, '#cdb48a', 0, 0.155, 0)]);
const geoPaille = () => fusion([B(0.5, 0.3, 0.34, '#d6b058', 0, 0, 0), B(0.51, 0.31, 0.02, '#8a6a48', 0, 0, -0.08), B(0.51, 0.31, 0.02, '#8a6a48', 0, 0, 0.08)]);
// le balai, le long de +z depuis la main du haut : le manche, la brosse de paille
const geoBalai = () => fusion([B(0.026, 0.026, 1.42, '#a97b4f', 0, 0, 0.62), B(0.3, 0.05, 0.07, '#6b4a30', 0, 0, 1.34), B(0.28, 0.035, 0.13, '#c9a55a', 0, 0, 1.43)]);
const geoBarrique = () => fusion([C(0.3, 0.34, 0.32, 12, '#8a6a48', 0, 0, -0.32, 'z'), C(0.34, 0.34, 0.32, 12, '#946f4a', 0, 0, 0, 'z'), C(0.34, 0.3, 0.32, 12, '#8a6a48', 0, 0, 0.32, 'z'),
  C(0.325, 0.325, 0.035, 12, '#3a3a3e', 0, 0, -0.3, 'z'), C(0.325, 0.325, 0.035, 12, '#3a3a3e', 0, 0, 0.3, 'z'), B(0.08, 0.02, 0.06, '#5b3a2a', 0, 0.335, 0)]);
const PORTES = {
  fagot: { geo: geoFagot, pos: [0, 0.98, 0.3], demi: 0.24 }, sac: { geo: () => geoSac('#2b2d31'), pos: [0.24, 0.62, 0.06], demi: 0 }, sacJaune: { geo: () => geoSac('#d6c02a'), pos: [0.24, 0.62, 0.06], demi: 0 },
  carton: { geo: geoCarton, pos: [0, 1.0, 0.34], demi: 0.22 }, paille: { geo: geoPaille, pos: [0, 1.0, 0.34], demi: 0.25 },
  ballon: { geo: () => S(0.11, '#e9ecef', 0, 0, 0, 1, 1, 1, 1), pos: [0.27, 0.86, 0.1], demi: 0 }, // (27/12/2026 : Malo, à la Garenne)
  boule: { geo: () => fusion([S(0.042, '#9aa0a6', 0, 0, 0), S(0.042, '#8d9196', 0.02, -0.075, 0.03)]), pos: [0.25, 0.8, 0.06], demi: 0 }, // (26/12/2026 : les boulistes de la Croix-Verte)
};
// le chat de gouttière, assis (gris tigré, le ventre clair) : le corps et la queue ; la tête à part (elle suit qui passe)
function chatAssis() {
  const R = '#7d7a74', F = '#5e5b56', V = '#d9d2c4';
  const corps = new THREE.Mesh(fusion([S(0.105, R, 0, 0.15, -0.02, 0.95, 1.35, 1.1), S(0.085, V, 0, 0.14, 0.05, 0.8, 1.2, 0.7), S(0.05, R, -0.05, 0.03, 0.09, 0.8, 0.6, 1.3), S(0.05, R, 0.05, 0.03, 0.09, 0.8, 0.6, 1.3),
    C(0.022, 0.018, 0.26, 5, F, 0.1, 0.03, -0.08, 'x', 0.5), S(0.07, F, 0, 0.21, -0.07, 0.9, 0.6, 0.7)]), MAT);
  const tete = new THREE.Mesh(fusion([S(0.068, R, 0, 0, 0, 1, 0.9, 0.95), S(0.03, V, 0, -0.02, 0.055, 1.1, 0.7, 0.8), C(0, 0.026, 0.055, 4, F, -0.04, 0.07, 0), C(0, 0.026, 0.055, 4, F, 0.04, 0.07, 0),
    S(0.011, '#c9a23a', -0.027, 0.012, 0.058), S(0.011, '#c9a23a', 0.027, 0.012, 0.058), S(0.008, '#3a2a2a', 0, -0.012, 0.075)]), MAT);
  tete.position.set(0, 0.315, 0.035);
  const g = new THREE.Group(); g.add(corps, tete); g.name = 'chat du Vieux Bourg';
  return { g, tete };
}
// le chien de la ferme, couché en sphinx (un bâtard fauve, le museau noir) : le corps, la tête à part, la queue à part
function chienCouche() {
  const R = '#b08a5e', F = '#8a6a48', N = '#2a2420', V = '#e3d6c0';
  const corps = new THREE.Mesh(fusion([S(0.19, R, 0, 0.19, -0.05, 1, 0.92, 2.1), S(0.16, V, 0, 0.16, 0.2, 0.85, 0.8, 1.0), S(0.15, F, 0, 0.2, -0.36, 1.05, 0.9, 1.0),
    S(0.05, R, -0.12, 0.05, 0.42, 1, 0.9, 2.4), S(0.05, R, 0.12, 0.05, 0.42, 1, 0.9, 2.4), S(0.06, F, -0.2, 0.06, -0.3, 1, 0.9, 2.0), S(0.06, F, 0.2, 0.06, -0.3, 1, 0.9, 2.0)]), MAT);
  const tete = new THREE.Mesh(fusion([S(0.115, R, 0, 0, 0, 0.95, 0.9, 1.05), S(0.062, F, 0, -0.03, 0.12, 0.9, 0.75, 1.5), S(0.028, N, 0, -0.015, 0.205), S(0.018, N, -0.05, 0.03, 0.085), S(0.018, N, 0.05, 0.03, 0.085),
    S(0.05, F, -0.1, 0.0, -0.02, 0.5, 1.5, 0.9), S(0.05, F, 0.1, 0.0, -0.02, 0.5, 1.5, 0.9)]), MAT);
  tete.position.set(0, 0.33, 0.33);
  const queue = new THREE.Mesh(fusion([C(0.022, 0.04, 0.4, 5, F, 0, 0, -0.2, 'z')]), MAT);
  queue.position.set(0, 0.14, -0.5);
  const g = new THREE.Group(); g.add(corps, tete, queue); g.name = 'chien de la ferme';
  return { g, tete, queue };
}

/* ---------------------------------------------------------------- les quartiers
   Chacun : son centre, ses points (les nœuds d'un petit réseau à pied, dégagés : le banc habitants le vérifie), ses
   arêtes, ses habitants, ses moineaux. Un habitant : chez (le nœud de son seuil : il y paraît, il y rentre), look (ce
   qu'il porte : main.js unPassant, perso.js tirerApparence), prog (son programme, la première ligne qui convient à
   l'heure et au jour) : { de, a (minutes), j (le jour : jour de la semaine, jour du jeu), ou (le nœud), pose, ... }.
   Les poses : 'debout', 'assis' (banc : [x, z, cap]), 'balai', 'frotte', 'cause' (avec : l'autre), 'courrier' (la boîte
   aux lettres devant soi), 'dedans' (il entre : l'église, la sacristie), 'navette' (de ou à vers, porte : ce qu'il
   rapporte de vers, entre : il rentre le poser), 'lit' (la navette, un livre à la main), 'barrique', 'trampoline',
   'tournee' (arrets : le facteur). */
function quartiers(L) {
  const VBL = L.vieuxBourg, CO = L.hameaux.coteau, CL = L.hameaux.clos;
  const porte = id => VBL.maisons.find(m => m.id === id).porte;
  /* -- le Vieux Bourg */
  const TR = -83.3, MZ = -78.4, CZ = -101.6;
  const Nb = {
    // les seuils de la rue du Presbytère et leur bout de trottoir
    dHotel: [porte('hotel').x, -83.75], tHotel: [porte('hotel').x, TR], dMaitre: [porte('maitre').x, -83.75], tMaitre: [porte('maitre').x, TR],
    dPans: [porte('pans-rue').x, -83.75], tPans: [porte('pans-rue').x, TR], tChantres: [118.6, TR], tEst: [139.4, TR],
    // le mail : son bord, devant les deux bancs, sous les tilleuls
    m1: [121.4, MZ], mc: [125.6, MZ - 0.1], m2: [132.6, MZ], b1: [121.4, -77.72], b2: [132.6, -77.72], c1: [125.2, -76.8], c2: [126.35, -76.8],
    // vers la place et le portail de l'église, par le passage de la mairie
    w1: [104.5, -81.2], w2: [96.4, -80.3], w2b: [96.9, -73.5], w3: [99.6, -58], w4: [104, -51.2], eglise: [115.4, -51.2],
    // la venelle des Chantres, la cour du Cloître, ses seuils, ses boîtes aux lettres
    v1: [118.6, -99.0], kc: [118.6, CZ], kPres: [porte('presbytere').x, CZ], dPres: [porte('presbytere').x, -102.75], kO: [106.5, CZ], kChan: [126.3, CZ], kE: [136.2, CZ], kBout: [141.5, CZ],
    bal1: [117.9, -102.55], bal2: [132.1, -102.55], bal3: [104.75, -102.5],
    // la placette, la ruelle du Clos, le jardin du chevet, la porte de la sacristie
    pl: [141, -81], r1: [146, -76.2], r2: [160.8, -76.2], j1: [160.8, -72.2], j2: [163.8, -71.0], j3: [165.1, -68.9], sacristie: [165.8, -67.5],
  };
  const Ab = [['dHotel', 'tHotel'], ['dMaitre', 'tMaitre'], ['dPans', 'tPans'], ['tHotel', 'tChantres'], ['tChantres', 'tMaitre'], ['tMaitre', 'tPans'], ['tPans', 'tEst'], ['tEst', 'pl'],
    ['tChantres', 'm1'], ['tMaitre', 'm1'], ['tMaitre', 'mc'], ['tPans', 'mc'], ['tPans', 'm2'], ['m1', 'mc'], ['mc', 'm2'], ['m1', 'b1'], ['m2', 'b2'], ['mc', 'c1'], ['mc', 'c2'],
    ['tHotel', 'w1'], ['w1', 'w2'], ['w2', 'w2b'], ['w2b', 'w3'], ['w3', 'w4'], ['w4', 'eglise'],
    ['tChantres', 'v1'], ['v1', 'kc'], ['kc', 'kPres'], ['kPres', 'dPres'], ['kPres', 'kO'], ['kc', 'kChan'], ['kChan', 'kE'], ['kE', 'kBout'], ['kc', 'bal1'], ['kE', 'bal2'], ['kChan', 'bal2'], ['kO', 'bal3'],
    ['pl', 'r1'], ['r1', 'r2'], ['r2', 'j1'], ['j1', 'j2'], ['j2', 'j3'], ['j3', 'sacristie']];
  const messe = { de: MESSE[0], a: MESSE[1], j: DIMANCHE, ou: 'eglise', pose: 'dedans', dire: 'messe' };
  const bourg = {
    nom: 'bourg', x: 138, z: -78, r: 48, N: Nb, A: Ab,
    gens: [
      { id: 'odette', chez: 'dMaitre', look: [{ femme: true, tenue: 'veste', haut: '#5a4a6a', bas: '#3a3f47', chapeau: 'bonnet', chapeauC: '#8e2a3b' }, { age: 'aine', canne: true }],
        prog: [messe, { de: H(10), a: H(12), j: SEMAINE, ou: 'b1', pose: 'assis', banc: [121.4, -76.93, Math.PI], dire: 'banc' }, { de: H(14, 30), a: H(16, 45), ou: 'b1', pose: 'assis', banc: [121.4, -76.93, Math.PI], dire: 'banc' }] },
      { id: 'jeanne', chez: 'dPans', look: [{ femme: true, tenue: 'pull', haut: '#7a8f6a', bas: '#3a3f47', tablier: '#6b7f99', chapeau: null }, { age: 'adulte' }],
        prog: [messe, { de: H(8), a: H(9, 20), j: SEMAINE, ou: 'dPans', pose: 'balai', cap: -0.6, dire: 'balai' }, { de: H(9, 40), a: H(10, 15), j: OUVRES, ou: 'eglise', pose: 'dedans', dire: 'cierge' },
          { de: H(15), a: H(17), ou: 'c2', pose: 'cause', avec: 'marcel', dire: 'cause' }] },
      { id: 'marcel', chez: 'dHotel', look: [{ tenue: 'veste', haut: '#4a4f3a', bas: '#3b3b42', chapeau: 'beret', chapeauC: '#1f2a44', barbe: 'moustache' }, { age: 'aine' }],
        prog: [messe, { de: H(10, 30), a: H(12), j: SEMAINE, ou: 'b2', pose: 'assis', banc: [132.6, -76.93, Math.PI], dire: 'banc' }, { de: H(15), a: H(17), ou: 'c1', pose: 'cause', avec: 'jeanne', dire: 'cause' }] },
      // le curé : la sacristie le matin et en fin d'après-midi, son bréviaire dans la cour du Cloître après le déjeuner
      { id: 'anselme', allure: 0.95, chez: 'dPres', look: [{ tenue: 'veste', haut: '#1d1d1f', col: '#f4f1ea', bas: '#1d1d1f', chaussures: '#1b1b1b', chapeau: null, barbe: false, lunettes: true }, { age: 'aine', hiver: false }],
        prog: [{ de: H(9, 15), a: H(12, 10), j: DIMANCHE, ou: 'sacristie', pose: 'dedans', dire: 'chemin' }, { de: H(8, 10), a: H(11, 45), j: SEMAINE, ou: 'sacristie', pose: 'dedans', dire: 'chemin' },
          { de: H(14, 15), a: H(15, 30), ou: 'kO', pose: 'lit', vers: 'kBout', dire: 'breviaire' }, { de: H(17), a: H(18, 20), j: SEMAINE, ou: 'sacristie', pose: 'dedans', dire: 'chemin' }] },
      // le facteur : il arrive par le passage de la mairie, fait les boîtes de la cour du Cloître, repart
      { id: 'facteur', chez: 'w2b', look: [{ tenue: 'veste', haut: '#24324a', col: '#e0b12a', bas: '#2c3038', chapeau: 'casquette', chapeauC: '#24324a', matelasse: true }, { age: 'adulte', hiver: false }], sacoche: true,
        prog: [{ de: H(9, 40), a: H(11), j: (js, j) => js !== 0 && !ferie(j), ou: 'bal3', pose: 'tournee', arrets: ['bal3', 'bal1', 'bal2'], dire: 'tournee' }] },
    ],
    // ceux qui ne font que passer : le tour de l'église par la ruelle du Clos et la venelle du Chevet, la cour du Cloître
    flaneurs: [{ zone: [146.5, -77.4, 174.5, -74.6], de: H(8, 30), a: H(18, 45) }, { zone: [176.1, -72.5, 177.7, -44.5], de: H(9), a: H(18, 15), oa: { canne: true } }, { zone: [106.5, -102.0, 141.5, -100.5], de: H(13, 30), a: H(18, 30) },
      { zone: [146.5, -77.4, 174.5, -74.6], de: H(11, 45), a: H(14, 30) }],
    // les moineaux du mail : où ils picorent, où ils se posent (les bancs, les bornes)
    oiseaux: { nid: [116.5, -77.6, 136.5, -74.2], perches: [[121.0, 0.5, -76.9], [121.9, 0.5, -76.9], [132.3, 0.5, -76.9], [133.1, 0.5, -76.9], [118.32, 1.04, -73.45], [125.76, 1.04, -73.45], [129.48, 1.04, -73.45], [133.2, 1.04, -73.45]], n: 7 },
    // le chat de gouttière : le jour au soleil sur le mur du clos, le soir sur le muret du jardin du chevet
    chat: [{ de: H(8), a: H(17), x: 153.2, y: 2.2, z: -79.55, h: 0.3 }, { de: H(17), a: H(23), x: 156.4, y: 0.9, z: -73.2, h: Math.PI - 0.4 }],
  };

  /* -- les Caves-Blanches (le sol monte d'ouest en est : sol(x, z)) */
  const F = CO.facade, lon = L.hameaux.maisons.find(m => m.id === 'longere'), fer = L.hameaux.maisons.find(m => m.id === 'ferme');
  const xl = lon.x - lon.w / 8, xf = fer.x + fer.w / 8, VG = F + 3.55; // (la porte de la longère, celle de la ferme ; le bas-côté, entre les jardins et la route)
  const Nc = {
    dLon: [xl, F + 0.65], c0: [xl, F + 1.8], bl: [lon.x - 3.6, F + 1.3], bu: [lon.x + 3.9, F + 1.25], pu: [-32.6, F + 1.7],
    cb: [-47.3, F + 1.8], lb: [-47.3, F + 3.9], lbal: [lon.x - 5.0, F + 3.85], cv1: [-48.6, F - 0.9], cv2: [-49.4, F - 4.0], ba: [-55.3, F - 4.4], bb: [-49.6, F - 4.4],
    g1: [lon.x - 2.0, F + 1.7], g2: [lon.x - 5.2, F + 1.7],
    dFer: [xf, F + 0.65], f0: [xf, F + 1.9], fg: [10.7, F + 1.9], gr: [10.7, F + 1.0], ch: [12.6, F + 2.6], f1: [-3.2, F + 1.9], f2: [-3.2, F + 3.4], fbal: [-5.6, F + 3.35],
    vg1: [-8.5, VG], vg2: [lon.x - 0.5, VG],
  };
  const Ac = [['dLon', 'c0'], ['c0', 'bl'], ['c0', 'bu'], ['c0', 'pu'], ['c0', 'cb'], ['cb', 'lb'], ['lb', 'lbal'], ['cb', 'cv1'], ['cv1', 'cv2'], ['cv2', 'ba'], ['cv2', 'bb'], ['c0', 'g1'], ['cb', 'g2'], ['c0', 'g2'],
    ['dFer', 'f0'], ['f0', 'fg'], ['fg', 'gr'], ['fg', 'ch'], ['f0', 'f1'], ['f1', 'f2'], ['f2', 'fbal'], ['f2', 'vg1'], ['vg1', 'vg2'], ['vg2', 'c0']];
  const banc = [lon.x - 3.6, F + 0.47, 0];
  const coteau = {
    nom: 'coteau', x: -24, z: -268, r: 62, N: Nc, A: Ac,
    gens: [
      { id: 'gaston', chez: 'dLon', look: [{ tenue: 'salopette', haut: '#3d5a80', bas: '#3d5a80', bottes: true, chaussures: '#2f4a32', chapeau: 'casquette', chapeauC: '#5d4037', barbe: 'courte' }, { age: 'adulte', hiver: false }],
        prog: [{ de: H(10, 30), a: H(12), j: DIMANCHE, ou: 'g1', pose: 'cause', avec: 'marthe', dire: 'cause' }, { de: H(8, 30), a: H(10), j: SEMAINE, ou: 'dLon', pose: 'navette', vers: 'bu', porte: 'fagot', entre: true, dire: 'bois' },
          { de: H(10, 20), a: H(12), j: SEMAINE, ou: 'ba', pose: 'barrique', dire: 'barrique' }, { de: H(14), a: H(16, 30), j: SEMAINE, ou: 'ba', pose: 'barrique', dire: 'barrique' },
          { de: H(16, 45), a: H(17, 50), ou: 'g1', pose: 'cause', avec: 'lucien', dire: 'cause' }] },
      { id: 'marthe', chez: 'dLon', look: [{ femme: true, tenue: 'veste', haut: '#6e1f2e', bas: '#3a3f47', chapeau: null, foulard: '#d9cdb2' }, { age: 'aine', canne: true }],
        prog: [{ de: H(9, 15), a: H(9, 50), ou: 'pu', pose: 'debout', cap: Math.PI, dire: 'puits' }, { de: H(10, 15), a: H(12), ou: 'bl', pose: 'assis', banc, dire: 'banc' },
          { de: H(12, 5), a: H(12, 25), j: OUVRES, ou: 'lbal', pose: 'courrier', cap: Math.PI, dire: 'courrier' }, { de: H(14, 15), a: H(17, 50), ou: 'bl', pose: 'assis', banc, dire: 'banc' }] },
      { id: 'lucien', chez: 'dFer', look: [{ tenue: 'pull', haut: '#5d6b3a', bas: '#4a4036', bottes: true, chaussures: '#2a2420', chapeau: 'beret', chapeauC: '#3b3b42', barbe: false }, { age: 'aine', hiver: false }],
        prog: [{ de: H(8), a: H(9, 45), j: SEMAINE, ou: 'ch', pose: 'navette', vers: 'gr', porte: 'paille', dire: 'paille' }, { de: H(11, 15), a: H(11, 40), j: OUVRES, ou: 'fbal', pose: 'courrier', cap: Math.PI, dire: 'courrier' },
          { de: H(14, 30), a: H(16, 20), j: SEMAINE, ou: 'ch', pose: 'navette', vers: 'gr', porte: 'paille', dire: 'paille' }, { de: H(16, 45), a: H(17, 50), ou: 'g2', pose: 'cause', avec: 'gaston', dire: 'cause' }] },
    ],
    flaneurs: [{ zone: [-57, VG - 0.12, 15, VG + 0.12], de: H(8, 45), a: H(18, 30) }, { zone: [-57, VG - 0.12, 15, VG + 0.12], de: H(12), a: H(17), oa: { age: 'aine' } }],
    oiseaux: { nid: [9.4, F + 1.9, 12.4, F + 3.4], perches: [[13.7, 1.32, F + 2.2], [13.7, 1.32, F + 3.2], [7.6, 1.22, F + 0.75], [8.5, 1.22, F + 0.8], [5.9, 0.98, F + 0.55], [15.1, 1.32, F + 2.6]], n: 6 },
    chien: { x: xf + 2.5, z: F + 0.75, h: 0.5, de: H(7, 30), a: H(19) },
    barrique: { z: F - 4.4, x0: -55.3, x1: -49.6 },
  };

  /* -- le Clos des Varennes */
  const [E1, E2, E3, O2, O3] = CL.vie, XE = 72.75, XO = 67.25, RQ = CL.rue.raquette;
  const Ns = {
    pE1: [XE + 0.1, E1.portillon[1]], pE2: [XE + 0.1, E2.portillon[1]], pE3: E3.portillon, pO2: [XO - 0.1, O2.portillon[1]], pO3: O3.portillon,
    eN: [XE, -157], oN: [XO, -157], rqE: [RQ.x + 5.4, RQ.z - 0.6], rqO: [RQ.x - 5.4, RQ.z - 0.6], bn: [CL.banc, -168.7],
    bac: O3.bac, oP: [XO, -144.2], pk: [67.6, -139.6], kc: [64.2, -139.6], po: [66.7, -143.0], arm: [63.5, -143.42],
    s1: [66.3, -158.7], s2: [67.5, -158.7], lave: [65.8, O2.place[1]],
  };
  const As = [['pE1', 'pE2'], ['pE2', 'eN'], ['eN', 'rqE'], ['rqE', 'pE3'], ['pE2', 'pO2'], ['pO2', 'oN'], ['oN', 'rqO'], ['rqO', 'pO3'], ['pO3', 'bac'], ['rqO', 'bn'], ['rqE', 'bn'], ['eN', 'oN'],
    ['pO2', 'oP'], ['oP', 'pk'], ['pk', 'kc'], ['pE1', 'pk'], ['oP', 'po'], ['po', 'arm'], ['oN', 's1'], ['oN', 's2'], ['pO2', 'lave']];
  const clos = {
    nom: 'clos', x: 70, z: -150, r: 34, N: Ns, A: As,
    gens: [
      { id: 'sylvie', chez: 'pO3', look: [{ femme: true, tenue: 'veste', matelasse: true, haut: '#2f5d50', bas: '#2c3e50' }, { age: 'adulte' }],
        prog: [{ de: H(7, 15), a: H(7, 55), j: BACS, ou: 'pO3', pose: 'navette', vers: 'bac', porte: 'sac', aller: true, dire: 'bacs' }, { de: H(10), a: H(11, 15), j: SAMEDI, ou: 'pO3', pose: 'balai', cap: 1.2, dire: 'balai' },
          { de: H(17, 45), a: H(18, 30), j: SEMAINE, ou: 's1', pose: 'cause', avec: 'patrick', dire: 'cause' }] },
      { id: 'karim', chez: 'pE2', look: [{ tenue: 'veste', matelasse: true, haut: '#34495e', bas: '#2c3038', chapeau: null, barbe: 'courte' }, { age: 'adulte' }],
        prog: [{ de: H(9), a: H(10, 20), j: SAMEDI, ou: 'pE2', pose: 'navette', vers: 'kc', porte: 'carton', aller: true, voiture: [64.7, -141.3], dire: 'voiture' }] },
      { id: 'colette', chez: 'pE3', look: [{ femme: true, tenue: 'veste', haut: '#8e6f5a', bas: '#3a3f47', chapeau: 'bonnet', chapeauC: '#5f8a87' }, { age: 'aine' }],
        prog: [{ de: H(10, 50), a: H(11, 20), j: OUVRES, ou: 'arm', pose: 'courrier', cap: Math.PI, dire: 'courrier' }, { de: H(14, 45), a: H(16, 30), ou: 'bn', pose: 'assis', banc: [CL.banc, -169.57, 0], dire: 'banc' }] },
      { id: 'patrick', chez: 'pO2', look: [{ tenue: 'pull', haut: '#8a3a32', bas: '#34495e', chapeau: null, lunettes: true }, { age: 'adulte' }],
        prog: [{ de: H(10, 15), a: H(11, 45), j: js => js === 6 || js === 0, ou: 'lave', pose: 'frotte', cap: -Math.PI / 2, voiture: [63.1, -146.2], dire: 'voiture' },
          { de: H(9, 30), a: H(11, 30), j: OUVRES, ou: 'pO2', pose: 'balai', cap: 1.9, dire: 'balai' }, { de: H(17, 45), a: H(18, 30), j: SEMAINE, ou: 's2', pose: 'cause', avec: 'sylvie', dire: 'cause' }] },
      { id: 'theo', chez: null, look: [{ tenue: 'pull', haut: '#e0b12a', bas: '#34495e', chapeau: 'bonnet', chapeauC: '#c8553d' }, { age: 8, hiver: false }],
        prog: [{ de: H(10), a: H(12), j: LIBRE_ENFANT, pose: 'trampoline', dire: 'trampoline' }, { de: H(14, 30), a: H(16, 30), j: LIBRE_ENFANT, pose: 'trampoline', dire: 'trampoline' }], trampoline: E2.trampoline },
    ],
    flaneurs: [{ zone: [67.7, -156.5, 68.5, -145], de: H(8, 20), a: H(19) }, { zone: [71.4, -156.5, 72.2, -133.5], de: H(9), a: H(18, 40) }],
    oiseaux: { nid: [63.2, -132.9, 66.6, -131.6], perches: [[62.9, 1.6, -144.45], [63.9, 1.6, -144.45], [60.9, 1.38, -131.25], [61.9, 1.38, -131.25]], n: 5 },
  };
  return [bourg, coteau, clos, ...faubourgs(L), ...((L.services && L.services.quartiers) || []), ...(L.closBourg ? [L.closBourg.quartier] : []), ...(L.nord ? L.nord.quartiers : []), ...(L.midi ? L.midi.quartiers : []), ...(L.jardin ? [L.jardin.quartier] : []), ...(L.croix ? L.croix.quartiers : []), ...(L.ilot ? [L.ilot.quartier] : []), ...(L.loire ? [L.loire.quartier] : [])]; // (les services, répartis dans la ville : services.js en donne les points, les gens, les heures)
}
/* (26/12/2026) Les faubourgs du sud-ouest (faubourgs.js) : le Faubourg des Carriers (Fernand sur le banc de la placette,
   Nadia qui balaie son seuil, Bruno qui charge sa voiture le samedi et l'astique le dimanche, la causette du soir sur le
   trottoir, un voisin, des moineaux, un chat sur le mur du dernier jardin) et la Croix-Verte (Ginette sous le tilleul,
   Raymond et Jacky au terrain de boules, Mireille qui balaie puis va voir les canards au lavoir, Bastien qui sort ses
   bacs et astique sa voiture, deux voisins sur les trottoirs, des moineaux sur la place, un chat sur le mur). */
function faubourgs(L) {
  const FB = L.faubourgs;
  if (!FB) return [];
  const CA = FB.carriers, CX = FB.croix, XT = -167.65, V = CA.vie, PL = CA.placette, vie = id => CX.vie[id];
  // -- les Carriers : le trottoir (XT), les six seuils (du sud, 0, au nord, 5), la placette, son banc, le wagonnet
  const Na = { tPl: [XT, 44.0], pl1: [-171.0, 43.85], pl2: [-179.45, 43.85], bPl: [-179.45, PL.banc[1]], pk: [-172.7, PL.auto[1]], fr: [-172.9, PL.auto[1] + 0.2], tS: [XT, 100.4], wag: [-169.9, 104.2] };
  const Aa = [['tPl', 'pl1'], ['pl1', 'pl2'], ['pl2', 'bPl'], ['pl1', 'pk'], ['pl1', 'fr'], ['tS', 'wag']];
  V.forEach((v, k) => { Na['s' + k] = [v.seuil[0], v.seuil[1]]; Na['t' + k] = [XT, v.seuil[1]]; Aa.push(['s' + k, 't' + k], k ? ['t' + (k - 1), 't' + k] : ['tS', 't0']); });
  Aa.push(['t5', 'tPl']);
  Na.c1 = [XT, V[2].seuil[1] - 2.4]; Na.c2 = [XT, V[2].seuil[1] - 3.5]; Aa.push(['t2', 'c1'], ['c1', 'c2']);
  const carriers = {
    nom: 'carriers', x: -172, z: 72, r: 46, loin: 78, N: Na, A: Aa,
    gens: [
      { id: 'fernand', chez: 's5', look: [{ tenue: 'veste', haut: '#4a4036', bas: '#3b3b42', chapeau: 'beret', chapeauC: '#2a2420', barbe: 'moustache' }, { age: 'aine', canne: true }],
        prog: [{ de: H(10), a: H(12), ou: 'bPl', pose: 'assis', banc: PL.banc, dire: 'banc' }, { de: H(14, 30), a: H(16, 30), ou: 'bPl', pose: 'assis', banc: PL.banc, dire: 'banc' }, { de: H(16, 40), a: H(17, 20), ou: 'wag', pose: 'debout', cap: -Math.PI / 2, dire: 'wagonnet' }] },
      { id: 'nadia', chez: 's1', look: [{ femme: true, tenue: 'pull', haut: '#5f8a87', bas: '#2c3038', tablier: '#d9cdb2', chapeau: null }, { age: 'adulte' }],
        prog: [{ de: H(8), a: H(9, 15), j: SEMAINE, ou: 's1', pose: 'balai', cap: 1.2, dire: 'balai' }, { de: H(17, 30), a: H(18, 20), j: SEMAINE, ou: 'c1', pose: 'cause', avec: 'bruno', dire: 'cause' }] },
      { id: 'bruno', chez: 's3', look: [{ tenue: 'salopette', haut: '#6b7f99', bas: '#6b7f99', chaussures: '#2a2420', chapeau: 'casquette', chapeauC: '#3b3f46', barbe: 'courte' }, { age: 'adulte', hiver: false }],
        prog: [{ de: H(9, 30), a: H(10, 50), j: SAMEDI, ou: 's3', pose: 'navette', vers: 'pk', porte: 'carton', aller: true, voiture: PL.auto, dire: 'voiture' }, { de: H(10, 30), a: H(11, 45), j: DIMANCHE, ou: 'fr', pose: 'frotte', cap: -Math.PI / 2, voiture: PL.auto, dire: 'voiture' },
          { de: H(17, 30), a: H(18, 20), j: SEMAINE, ou: 'c2', pose: 'cause', avec: 'nadia', dire: 'cause' }] },
    ],
    flaneurs: [{ zone: [XT - 0.1, 52, XT + 0.15, 99], de: H(8, 40), a: H(18, 40) }],
    oiseaux: { nid: [-173.2, 42.6, -169.4, 45.0], perches: [[PL.banc[0], 0.98, PL.banc[1] - 0.5], [PL.banc[0], 0.98, PL.banc[1] + 0.5], [-172.5, 0.2, 39.1], [-174.5, 0.2, 39.1]], n: 5 },
    chat: [{ de: H(9), a: H(17, 30), x: -177.6, y: 1.8, z: CA.rang.z1 - 0.17, h: 0.2 }],
  };
  // -- la Croix-Verte : les trottoirs (ZN au nord, ZS au sud), la place, le terrain de boules, l'impasse, le pré du lavoir
  const ZN = 131.1, ZS = 136.9, T0 = CX.tilleul, BO = CX.boules, LV = CX.lavoir, zb = (BO.z0 + BO.z1) / 2, v1 = vie('pavillon-etage');
  const xP = id => vie(id).portillon[0];
  const Nx = {
    nO: [-155, ZN], aN1: [xP('vigneron'), ZN], cN1: [vie('vigneron').boite[0], ZN], aN2: [xP('longere'), ZN], aN3: [xP('enduite'), ZN], cN: [-120, ZN], plS: [T0.x, ZN], pkO: [-109, ZN], aN4: [xP('maitre'), ZN],
    sO: [-155.5, ZS], aS1: [xP('pavillon-lames'), ZS], aS2: [xP('grise'), ZS], cS: [-120, ZS], aS3: [xP('angle'), ZS], aS4: [xP('longere-est'), ZS], xE: [-104.5, ZS], xEn: [-104.5, ZN],
    pT: [T0.x, T0.z + 2.5], pW: [T0.x - 3.8, T0.z + 0.4], pB: [T0.x - 3.8, BO.z1 + 1.9], bo1: [BO.x0 + 2.1, zb], bo2: [BO.x1 - 3.2, zb],
    i0: [-116.2, ZS], i0b: [-114.25, ZS], i1: [-114.25, 139.4], i2: [-114.25, 156.6], i3: [-116.4, 161.4], gV1: [v1.portillon[0] + 0.1, v1.portillon[1]], bac: [v1.bac[0] + 0.25, v1.bac[1]], lave: [-118.35, v1.auto0[1]],
    ch0: [-159.4, 137.6], ch1: [-159.4, 160.6], ch2: [-157.6, 164.6], lv: [LV.x - LV.w / 2 - 1.1, LV.z], mr: [-153.6, 170.9], bL0: [LV.banc[0] + 1.2, LV.banc[1] - 2.6], bL: [LV.banc[0] + 1.1, LV.banc[1]],
  };
  const Ax = [['nO', 'aN1'], ['aN1', 'cN1'], ['cN1', 'aN2'], ['aN2', 'aN3'], ['aN3', 'cN'], ['cN', 'plS'], ['plS', 'pkO'], ['pkO', 'xEn'], ['xEn', 'aN4'], ['cN', 'cS'], ['xEn', 'xE'], ['xE', 'aS4'],
    ['sO', 'aS1'], ['aS1', 'aS2'], ['aS2', 'cS'], ['cS', 'aS3'], ['aS3', 'i0'], ['i0', 'i0b'], ['i0b', 'i1'], ['i1', 'i2'], ['i2', 'i3'], ['i3', 'gV1'], ['i3', 'bac'], ['gV1', 'lave'],
    ['plS', 'pT'], ['pT', 'pW'], ['pW', 'pB'], ['pB', 'bo1'], ['bo1', 'bo2'], ['sO', 'ch0'], ['ch0', 'ch1'], ['ch1', 'ch2'], ['ch2', 'lv'], ['ch2', 'bL0'], ['bL0', 'bL'], ['lv', 'mr'], ['bL0', 'mr']];
  const bancT = [T0.x, T0.z + 1.4, 0], boules = { de: H(15), a: H(17, 20), pose: 'navette', porte: 'boule', dire: 'boules' };
  const croix = {
    nom: 'croix', x: -124, z: 146, r: 62, loin: 95, N: Nx, A: Ax,
    gens: [
      { id: 'ginette', chez: 'aN3', look: [{ femme: true, tenue: 'veste', haut: '#6e1f2e', bas: '#3a3f47', chapeau: 'bonnet', chapeauC: '#d9cdb2' }, { age: 'aine', canne: true }],
        prog: [{ de: H(10, 15), a: H(12), ou: 'pT', pose: 'assis', banc: bancT, dire: 'banc' }, { de: H(14, 30), a: H(16, 45), ou: 'pT', pose: 'assis', banc: bancT, dire: 'banc' }] },
      { id: 'raymond', chez: 'aN1', look: [{ tenue: 'veste', haut: '#4a4f3a', bas: '#3b3b42', chapeau: 'beret', chapeauC: '#1f2a44', barbe: false }, { age: 'aine', hiver: false }],
        prog: [{ de: H(11), a: H(11, 25), j: OUVRES, ou: 'cN1', pose: 'courrier', cap: Math.PI, dire: 'courrier' }, { ...boules, ou: 'bo1', vers: 'bo2' }] },
      { id: 'jacky', chez: 'aS4', look: [{ tenue: 'pull', haut: '#8a3a32', bas: '#34495e', chapeau: 'casquette', chapeauC: '#5d4037', barbe: 'courte', lunettes: true }, { age: 'adulte', hiver: false }],
        prog: [{ ...boules, ou: 'bo2', vers: 'bo1' }] },
      { id: 'mireille', chez: 'aS2', look: [{ femme: true, tenue: 'pull', haut: '#7a8f6a', bas: '#3a3f47', tablier: '#6b7f99', chapeau: null }, { age: 'adulte' }],
        prog: [{ de: H(8), a: H(9, 15), j: SEMAINE, ou: 'aS2', pose: 'balai', cap: 2.6, dire: 'balai' }, { de: H(11), a: H(11, 50), ou: 'mr', pose: 'debout', cap: 0.9, dire: 'canards' }] },
      { id: 'bastien', chez: 'gV1', look: [{ tenue: 'veste', matelasse: true, haut: '#34495e', bas: '#2c3038', chapeau: null, barbe: 'courte' }, { age: 'adulte' }],
        prog: [{ de: H(7, 15), a: H(7, 55), j: BACS, ou: 'gV1', pose: 'navette', vers: 'bac', porte: 'sac', aller: true, dire: 'bacs' }, { de: H(10), a: H(11, 30), j: js => js === 6 || js === 0, ou: 'lave', pose: 'frotte', cap: -Math.PI / 2, voiture: [v1.auto0[0], v1.auto0[1]], dire: 'voiture' }] },
    ],
    flaneurs: [{ zone: [-154, ZN - 0.05, -124, ZN + 0.2], de: H(8, 30), a: H(18, 45) }, { zone: [-154, ZS - 0.15, -118, ZS + 0.1], de: H(9, 15), a: H(18, 15), oa: { age: 'aine' } }],
    oiseaux: { nid: [T0.x - 3.5, T0.z + 2.6, T0.x + 3.5, T0.z + 5.6], perches: [[T0.x + 1.4, 0.52, T0.z + 0.4], [T0.x - 1.4, 0.52, T0.z - 0.3], [T0.x, 0.52, T0.z - 1.45], [CX.puits.x, 2.45, CX.puits.z], [CX.puits.x + 0.5, 2.45, CX.puits.z]], n: 7 },
    chat: [{ de: H(8, 30), a: H(17), x: T0.x + 2.4, y: 1.6, z: CX.place.z0 - 0.2, h: 0.3 }],
  };
  return [carriers, croix];
}

// le plus court chemin d'un nœud à l'autre (Dijkstra, une quarantaine de nœuds) : la liste des nœuds, sans le premier
function chemin(Q, a, b) {
  if (a === b) return [];
  if (!Q.voisins) {
    Q.voisins = {}; for (const k in Q.N) Q.voisins[k] = [];
    for (const [u, w] of Q.A) { const d = Math.hypot(Q.N[u][0] - Q.N[w][0], Q.N[u][1] - Q.N[w][1]); Q.voisins[u].push([w, d]); Q.voisins[w].push([u, d]); }
  }
  const D = { [a]: 0 }, P = {}, vus = new Set();
  for (;;) {
    let u = null; for (const k in D) if (!vus.has(k) && (u === null || D[k] < D[u])) u = k;
    if (u === null) return [b]; // (pas de chemin : tout droit ; le banc habitants le refuse)
    if (u === b) break;
    vus.add(u);
    for (const [w, d] of Q.voisins[u]) if (D[w] === undefined || D[u] + d < D[w]) { D[w] = D[u] + d; P[w] = u; }
  }
  const r = []; for (let k = b; k !== a; k = P[k]) r.unshift(k);
  return r;
}

export class Habitants {
  // c : { scene, camera, hud, lieux, unPassant(extra, r, oa), passantVit(p, dt, danger, ecraseur), garees() : les voitures
  // garées (main.js : GAREES), son } (main.js)
  constructor(c) {
    this.c = c; this.rnd = hasard(241226); this.Q = quartiers(c.lieux); this.par = {}; this.n = 0; this.minutes = null; this.liste = [];
    for (const Q of this.Q) {
      Q.gens.forEach(d => { d.q = Q; }); Q.vivants = []; Q.pres = false; Q.betes = null;
      // (28/12/2026) un quartier qui donne sa graine a son propre tirage (le faubourg de la Croix, croix.js : voisin du
      // domaine, il s'éveille dès l'accueil ; sur le tirage commun, il décalait celui de tous les autres)
      Q.rnd = Q.graine ? hasard(Q.graine) : this.rnd;
      Q.file = [...Q.gens, ...(Q.flaneurs || []).map((f, i) => ({ id: 'voisin', k: i, q: Q, flane: f, look: [{}, f.oa || {}], prog: [] }))];
    }
    this.fenetres = new Fenetres(c);
    this.tFen = 0;
  }
  // les lignes du réseau à pied de chaque quartier (le banc : aucune ne passe dans un mur)
  aretes() { const o = []; for (const Q of this.Q) for (const [a, b] of Q.A) o.push({ q: Q.nom, a, b, A: Q.N[a], B: Q.N[b] }); return o; }

  /* -- la création : un habitant, ce qu'il porte ; les bêtes et les moineaux du quartier */
  creer(d) {
    if (d.flane) return this.flaneur(d);
    const c = this.c, r = d.q.rnd, w = new Habitant(c.unPassant({ ...d.look[0] }, r, d.look[1]), r), p = w.p, E = p.m.echelle; // (d.look : [la tenue, l'apparence])
    if (d.allure) w.allure = d.allure; // (28/12/2026 : le père Anselme, à 0,63 m/s, mettait deux heures du jeu pour aller à la sacristie par le jardin du Presbytère)
    w.cri = c.hud.etiquette('', 'bulle'); p.etq = w.cri;
    const g = { id: d.id, d, q: d.q, w, p, etq: w.cri, act: null, ou: d.chez, route: [], enRoute: false, present: false, pret: false, t: 0, ph: r() * 6, k: 0, sens: 1, tParle: 0, i: Math.floor(r() * 3), dtA: 0, attend: 0,
      objets: {}, balai: null, assis: false, fini: -1, tDit: 0, y: 0, parle: 0, mains: { d: [0, 0, 0], g: [0, 0, 0] }, courrier: 0, saute: 0 };
    w.suite = () => this.suite(g);
    const objet = (nom, geo, demi = 0) => { const m = new THREE.Mesh(geo, MAT); m.castShadow = true; m.visible = false; m.userData.demi = demi; m.scale.setScalar(1 / E); p.m.groupe.add(m); g.objets[nom] = m; return m; };
    for (const a of d.prog) {
      if (a.porte && !g.objets[a.porte]) { const P = PORTES[a.porte], m = objet(a.porte, P.geo(), P.demi); m.position.set(P.pos[0] / E, P.pos[1] / E, P.pos[2] / E); if (a.porte === 'sac') { const P2 = PORTES.sacJaune, m2 = objet('sacJaune', P2.geo(), 0); m2.position.copy(m.position); } }
      if (a.pose === 'balai' && !g.balai) g.balai = objet('balai', geoBalai());
    }
    if (d.sacoche) { const m = objet('sacoche', fusion([B(0.34, 0.26, 0.13, '#6b4a30', 0, 0, 0), B(0.35, 0.1, 0.14, '#5b3a2a', 0, 0.09, 0), B(0.03, 0.5, 0.03, '#5b3a2a', -0.12, 0.3, -0.06)])); m.position.set(0.24 / E, 0.92 / E, 0.02 / E); m.visible = true; }
    p.m.groupe.visible = false; c.scene.add(p.m.groupe);
    this.par[d.id] = g; d.q.vivants.push(g); this.liste.push(g);
    this.poserSelon(g, true);
    return g;
  }
  // un voisin qui flâne dans sa rue (un passant du bourg, dans sa zone), à ses heures
  flaneur(d) {
    const c = this.c, r = d.q.rnd, [x0, z0, x1, z1] = d.flane.zone, w = new Passant(c.unPassant({ ...(d.flane.look || {}) }, r, d.flane.oa || {}), { x0, z0, x1, z1 }, r), p = w.p;
    if (d.flane.allure) w.allure = d.flane.allure; // (les joueurs du stade courent : services.js)
    w.cri = c.hud.etiquette('', 'bulle'); p.etq = w.cri;
    const g = { id: d.flane.id || 'voisin', d, q: d.q, w, p, etq: w.cri, flane: d.flane, act: null, enRoute: false, present: false, assis: false, tParle: 0, i: Math.floor(r() * 5), dtA: 0, saute: 0, y: 0 };
    p.m.groupe.visible = false; c.scene.add(p.m.groupe);
    d.q.vivants.push(g); this.liste.push(g);
    this.poserSelon(g, true);
    return g;
  }
  betes(Q) {
    const c = this.c, r = Q.rnd, O = Q.oiseaux, B0 = Q.betes = { vols: [], im: null, chat: null, chien: null, bar: null };
    if (O) {
      const geo = fusion([S(0.045, '#7b5a3c', 0, 0.06, 0, 1, 0.85, 1.6), S(0.03, '#5e4430', 0, 0.092, 0.06), B(0.012, 0.01, 0.026, '#3a3a3a', 0, 0.09, 0.095), B(0.035, 0.006, 0.07, '#4f3a28', 0, 0.07, -0.1), B(0.15, 0.006, 0.06, '#8a6a48', 0, 0.076, -0.005)]);
      const im = B0.im = new THREE.InstancedMesh(geo, MAT, O.n); im.frustumCulled = false; im.name = 'moineaux, ' + Q.nom; im.visible = false; c.scene.add(im);
      for (let i = 0; i < O.n; i++) { const [x0, z0, x1, z1] = O.nid, x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0); B0.vols.push({ x, y: sol(x, z) + 0.03, z, h: r() * 6.28, etat: 'sol', t: r(), tSaut: r() * 1.5, pic: 0, ax: x, ay: 0, az: z, bx: x, by: 0, bz: z, dur: 1, haut: 0 }); }
      // (les perchoirs : leur hauteur au-dessus du sol)
      O.P = O.perches.map(([x, y, z]) => [x, sol(x, z) + y, z]);
    }
    if (Q.chat) { const ch = chatAssis(); ch.etq = c.hud.etiquette('', 'bulle'); ch.place = null; ch.cache = 0; ch.t = 0; ch.g.visible = false; c.scene.add(ch.g); B0.chat = ch; }
    if (Q.chien) { const ch = chienCouche(), K = Q.chien; ch.etq = c.hud.etiquette('', 'bulle'); ch.g.position.set(K.x, sol(K.x, K.z), K.z); ch.g.rotation.y = K.h; ch.leve = 0; ch.tAboie = 0; ch.g.visible = false; c.scene.add(ch.g); B0.chien = ch; }
    if (Q.barrique) { const m = new THREE.Mesh(geoBarrique(), MAT), K = Q.barrique; m.castShadow = true; m.name = 'barrique roulée'; m.position.set(K.x0 + 0.75, sol(K.x0, K.z) + 0.34, K.z); c.scene.add(m); B0.bar = m; m.visible = false; }
  }

  /* -- ce que veut l'heure : la ligne du programme qui convient, ou null (chez soi) */
  voulu(g) {
    const m = heureDe(this.minutes), j = jourDe(this.minutes), js = jourSemaine(j);
    for (const a of g.d.prog) if (m >= a.de && m < a.a && (!a.j || a.j(js, j)) && !(a.pose === 'tournee' && g.fini === j)) return a;
    return null;
  }
  // un flâneur est-il dehors à cette heure ? (j : ses jours, s'il en a ; les joueurs du stade, services.js)
  flane(f) { const m = heureDe(this.minutes); if (m < f.de || m >= f.a) return false; if (!f.j) return true; const j = jourDe(this.minutes); return f.j(jourSemaine(j), j); }
  // d'un coup, là où l'heure le veut (créé, de retour dans le quartier, au réveil, ou trop loin pour qu'on le voie marcher)
  poserSelon(g, force = false) {
    if (g.flane) { const veut = this.flane(g.flane); if (force || veut !== g.present) { g.present = veut; g.p.m.groupe.visible = veut && g.q.pres; } return; }
    const a = this.voulu(g);
    if (!force && a === g.act && !g.enRoute) return;
    this.lever(g); this.quitter(g);
    g.act = a; g.route.length = 0; g.enRoute = false; g.k = 0; g.t = 0; g.sens = 1; g.attend = 0;
    const N = g.q.N;
    if (!a || a.pose === 'dedans') { g.present = false; g.ou = a ? a.ou : g.d.chez; g.pret = true; g.p.m.groupe.visible = false; return; }
    g.present = true; g.pret = true;
    if (a.pose === 'trampoline') { const T = g.d.trampoline; g.ou = null; g.p.placer(T[0], T[1], 0); g.p.m.groupe.visible = g.q.pres; return; }
    g.ou = a.pose === 'tournee' ? a.arrets[0] : a.ou;
    const P = N[g.ou];
    g.p.placer(P[0], P[1], a.cap ?? g.p.h); g.w.cible.x = P[0]; g.w.cible.z = P[1]; g.w.attente = 1; g.w.fuite = 0;
    g.p.m.groupe.visible = g.q.pres;
    if (a.pose === 'barrique') { const K = g.q.barrique; g.p.placer(K.x0, K.z, Math.PI / 2); g.w.cible.x = K.x0; g.w.cible.z = K.z; }
  }
  // en route vers le nœud b (par le réseau du quartier)
  aller(g, b) {
    g.route = chemin(g.q, g.ou, b); g.enRoute = g.route.length > 0; g.pret = !g.enRoute;
    if (g.enRoute) { const P = g.q.N[g.route[0]]; g.w.cible.x = P[0]; g.w.cible.z = P[1]; g.w.attente = 0; }
  }
  // arrivé à un point de sa route (Passant.update : nouvelleCible) : le suivant, ou arrivé
  suite(g) {
    if (!g.enRoute) return;
    g.ou = g.route.shift();
    if (g.route.length) { const P = g.q.N[g.route[0]]; g.w.cible.x = P[0]; g.w.cible.z = P[1]; g.w.attente = 0; return; }
    g.enRoute = false; g.pret = true; g.t = 0; g.w.attente = 0.4;
  }
  // se lever d'un banc ; lâcher ce qu'on tient
  lever(g) {
    const p = g.p;
    if (g.assis) { g.assis = false; p.assis = false; const P = g.q.N[g.ou]; p.placer(P[0], P[1], p.h); }
  }
  quitter(g) {
    const p = g.p;
    p.porte = null; p.outil = null; p.telephone = false; p.parle = false; p.regard = null; p.saisir = null; g.courrier = 0; g.saute = 0;
    for (const k in g.objets) if (k !== 'sacoche') g.objets[k].visible = false;
    if (g.q.betes && g.q.betes.bar && g.act && g.act.pose === 'barrique') g.q.betes.bar.visible = false;
  }
  // (x, z) est devant la caméra, à moins de 70 m (on ne sort pas de chez soi sous les yeux de qui regarde, sauf à attendre)
  vu(x, z) {
    const cam = this.c.camera, dx = x - cam.position.x, dz = z - cam.position.z, d = Math.hypot(dx, dz);
    if (d > 70) return false;
    if (d < 5) return true;
    cam.getWorldDirection(v1);
    return (dx * v1.x + dz * v1.z) / d > 0.35;
  }
  dire(g, cle, duree = 3) {
    const T = HABITANTS[g.id]; if (!T) return;
    const l = T[cle] || T.dit; if (!l || !l.length) return;
    this.c.hud.bulle(g.etq, l[g.i++ % l.length], duree);
    if (T.nom) g.etq.el.textContent = T.nom + ' : ' + g.etq.el.textContent;
  }
  // qui passe tout près, à pied, est salué de temps en temps : un signe de la main, un mot (celui de ce qu'on fait)
  parler(g, c, de, dt) {
    g.tParle -= dt;
    // (27/12/2026 : un seul système parle à la fois ; celui que rencontres.js suit, sa fiche p.rc en service, est salué par
    // elle, avec ses mots à lui : rencontres.js, le salut en passant)
    if (g.p.rc && g.p.rc.actif) return;
    if (!c.aPied || de > 2.9 || g.tParle > 0 || g.w.bulle > 0 || g.p.verre > 0 || g.p.aServir) return;
    g.tParle = 40;
    if (!g.assis && !g.p.porte && !g.p.outil) g.p.saluer();
    this.dire(g, g.act && !g.enRoute ? g.act.dire : 'dit');
  }

  /* -- à chaque image. c : { t, minutes, ego, aPied, danger, ecraseur } (main.js : VILLAGE_C) */
  maj(dt, c) {
    const cam = this.c.camera.position, saut = this.minutes === null || Math.abs(c.minutes - this.minutes) > 20;
    this.minutes = c.minutes; this.n++;
    // les fenêtres : deux fois par seconde, et d'un coup après un saut de l'heure
    if ((this.tFen -= dt) <= 0 || saut) { this.tFen = 0.5; this.fenetres.maj(c.minutes, cam); }
    for (const Q of this.Q) {
      const pres = Math.hypot(cam.x - Q.x, cam.z - Q.z) < Q.r + (Q.loin ?? LOIN); // (loin : les faubourgs, à 150 m du domaine, s'éveillent de moins loin)
      if (pres !== Q.pres) {
        Q.pres = pres;
        for (const g of Q.vivants) { if (pres) this.poserSelon(g, true); else g.p.m.groupe.visible = false; }
        if (Q.betes) { const Bt = Q.betes; if (!pres) { if (Bt.im) Bt.im.visible = false; if (Bt.chat) Bt.chat.g.visible = false; if (Bt.chien) Bt.chien.g.visible = false; if (Bt.bar) Bt.bar.visible = false; } }
      }
      if (!pres) continue;
      if (Q.file.length) this.creer(Q.file.shift()); // (un par image)
      else if (!Q.betes) this.betes(Q);
      if (saut) for (const g of Q.vivants) this.poserSelon(g, true);
      for (let i = 0; i < Q.vivants.length; i++) {
        const g = Q.vivants[i], p = g.p, d2 = (p.pos.x - cam.x) ** 2 + (p.pos.z - cam.z) ** 2;
        if (d2 > IMMOBILE2) { this.poserSelon(g); continue; }
        g.dtA += dt;
        if (d2 > PRES2 && (this.n + i) % 3) continue;
        const dtg = g.dtA; g.dtA = 0;
        this.vivre(g, dtg, c);
        if (g.etq.vu) this.c.hud.placer(g.etq, p.pos.x, (g.assis ? g.y : p.pos.y) + (g.assis ? 1.75 : p.m.enfant ? 1.75 : 2.3) + (g.saute || 0), p.pos.z, true);
      }
      if (Q.betes) this.majBetes(Q, dt, c);
    }
  }

  // un habitant, une image : ce que veut l'heure, la marche, la pose
  vivre(g, dt, c) {
    const p = g.p, w = g.w, e = c.ego, N = g.q.N;
    if (g.flane) {
      // (il arrive et repart hors de la vue)
      const veut = this.flane(g.flane);
      if (veut !== g.present && !this.vu(p.pos.x, p.pos.z)) { g.present = veut; p.m.groupe.visible = veut; }
      if (!g.present) return;
      this.c.passantVit(w, dt, c.danger, c.ecraseur);
      this.parler(g, c, Math.hypot(e.x - p.pos.x, e.z - p.pos.z), dt);
      return;
    }
    const a = this.voulu(g);
    // l'heure a tourné : on finit ce qu'on fait (arrivé, rien dans les mains), puis on y va
    if (a !== g.act && !g.enRoute && !(p.verre > 0) && !p.aServir && !(g.act && g.act.pose === 'navette' && p.porte)) {
      if (!g.present) {
        // chez soi, ou dedans (l'église, la sacristie) : on sort (pas sous les yeux, sauf à attendre vingt secondes : une
        // porte qui s'ouvre) ; rien à faire : de là où l'on était entré, on rentre chez soi
        const but = a ? (a.pose === 'tournee' ? a.arrets[0] : a.ou) : g.d.chez;
        if (a && a.pose === 'dedans' && a.ou === g.ou) g.act = a; // (on y est déjà)
        else if (a || g.ou !== g.d.chez) {
          g.attend += dt;
          if ((a && a.pose === 'trampoline') || !this.vu(N[g.ou][0], N[g.ou][1]) || g.attend > 20) {
            g.attend = 0;
            if (a && a.pose === 'trampoline') { this.poserSelon(g, true); return; }
            const P = N[g.ou]; g.present = true; p.placer(P[0], P[1], p.h); p.m.groupe.visible = true; w.cible.x = P[0]; w.cible.z = P[1]; w.fuite = 0;
            this.quitter(g); g.act = a; g.k = 0; g.t = 0; g.sens = 1;
            this.aller(g, but);
          }
        } else g.act = null;
      } else {
        this.lever(g); this.quitter(g);
        if (g.act && g.act.pose === 'trampoline') { this.poserSelon(g, true); return; }
        g.act = a; g.k = 0; g.t = 0; g.sens = 1;
        this.aller(g, a ? (a.pose === 'tournee' ? a.arrets[0] : a.ou) : g.d.chez);
      }
    }
    if (!g.present) return;
    const act = g.act, de = Math.hypot(e.x - p.pos.x, e.z - p.pos.z);
    // arrivé là où l'on rentre (chez soi, l'église, la sacristie) : la porte se referme
    if (!g.enRoute && (!act || act.pose === 'dedans') && !(p.verre > 0) && !p.aServir && w.fuite <= 0 && Math.hypot(p.pos.x - N[g.ou][0], p.pos.z - N[g.ou][1]) < 0.7) {
      g.present = false; p.m.groupe.visible = false; g.etq.vu = false; return;
    }
    if (g.assis) { this.majAssis(g, dt, c, de); return; }
    if (act && act.pose === 'trampoline') { this.majTrampoline(g, dt, c, de); return; }
    // debout : un passant (il s'écarte des véhicules) ; à son poste, il ne flâne pas
    const P = N[g.ou] || null, auPoste = !g.enRoute && Math.hypot(p.pos.x - w.cible.x, p.pos.z - w.cible.z) < 0.6 && w.fuite <= 0 && w.ecrase <= 0;
    if (auPoste) w.attente = Math.max(w.attente, 0.3);
    p.regard = c.aPied && de < 3.2 ? v2.set(e.x, 1.6 + e.y, e.z) : null;
    if (act && act.pose === 'barrique' && !g.enRoute && g.ou === act.ou && w.fuite <= 0 && w.ecrase <= 0) this.barrique(g, dt, c);
    else if (auPoste && act && P) this.poser(g, act, dt, c, de);
    else if (g.enRoute || w.fuite > 0) { if (p.outil) p.outil = null; if (g.balai) g.balai.visible = false; p.saisir = null; if (act && act.pose !== 'lit') p.telephone = false; p.parle = false; }
    this.c.passantVit(w, dt, c.danger, c.ecraseur);
    this.parler(g, c, de, dt);
  }

  // la pose de celui qui est arrivé (debout)
  poser(g, a, dt, c, de) {
    const p = g.p;
    g.t += dt;
    const tourner = cap => { p.h = versAngle(p.h, cap, dt * 4); };
    switch (a.pose) {
      case 'debout': if (a.cap !== undefined) tourner(a.cap); break;
      case 'assis': {
        // on s'assoit : posé sur le banc, tourné comme lui
        const [bx, bz, bh] = a.banc, y = sol(bx, bz);
        g.assis = true; g.y = y; p.assis = true; p.y0 = y; p.h = bh; p.regard = null;
        p.m.groupe.position.set(bx, y - 0.34 + 0.03, bz); p.m.groupe.rotation.y = bh; p.sync(0, 0); p.pos.copy(p.m.groupe.position);
        break;
      }
      case 'balai': case 'frotte': {
        if (a.voiture && !this.garee(a.voiture)) { tourner(a.cap); p.outil = null; if (g.t > 6 && g.tDit <= 0) { g.tDit = 30; this.dire(g, 'sansVoiture'); } g.tDit -= dt; break; }
        // (qui passe tout près : on s'arrête, appuyé sur le balai)
        const pause = c.aPied && de < 2.6;
        if (!pause) g.ph += dt * (a.pose === 'balai' ? 3.4 : 5.2);
        tourner(a.cap + (a.pose === 'balai' ? 0.35 * Math.sin(g.ph * 0.21) : 0));
        const s = Math.sin(g.ph), M = g.mains;
        if (a.pose === 'balai') {
          M.d[0] = -0.12 + 0.05 * s; M.d[1] = 1.1; M.d[2] = 0.16; M.g[0] = 0.02 + 0.2 * s; M.g[1] = 0.8; M.g[2] = 0.36;
          const B2 = g.balai, E = p.m.echelle, lx = M.g[0] - M.d[0], ly = M.g[1] - M.d[1], lz = M.g[2] - M.d[2], ll = Math.hypot(lx, ly, lz);
          B2.visible = true; B2.position.set(M.d[0] / E, (M.d[1] + 0.1) / E, (M.d[2] - 0.07) / E); B2.rotation.set(Math.asin(-ly / ll), Math.atan2(lx, lz), 0);
        } else { const cz = Math.cos(g.ph); M.d[0] = -0.05 + 0.16 * s; M.d[1] = 0.98 + 0.1 * cz; M.d[2] = 0.46; M.g[0] = 0.2; M.g[1] = 0.86; M.g[2] = 0.3; }
        p.outil = M;
        break;
      }
      case 'cause': {
        const o = this.par[a.avec], la = o && o.present && !o.enRoute && o.act && o.act.pose !== 'dedans' && Math.hypot(o.p.pos.x - p.pos.x, o.p.pos.z - p.pos.z) < 4;
        if (la) {
          tourner(Math.atan2(o.p.pos.x - p.pos.x, o.p.pos.z - p.pos.z));
          if (!p.regard) p.regard = v2.set(o.p.pos.x, (o.assis ? o.y + 1.15 : o.p.pos.y + 1.55), o.p.pos.z);
          // chacun son tour : celui dont l'identifiant vient le premier commence, six secondes chacun
          const tour = Math.floor(c.t / 6) % 2 === (g.id < a.avec ? 0 : 1);
          g.parle += ((tour ? 1 : 0) - g.parle) * Math.min(1, dt * 3); p.parle = g.parle > 0.03 ? g.parle : false;
        } else { p.parle = false; if (a.cap !== undefined) tourner(a.cap); }
        break;
      }
      case 'courrier': {
        // devant la boîte : la main s'y tend, puis on lit ce qu'on y a trouvé
        tourner(a.cap);
        g.courrier += dt;
        if (g.courrier < 2.2) { const k = Math.sin(Math.PI * Math.min(1, g.courrier / 2.2)); p.saisir = p.saisir || { x: 0, y: 0, z: 0, w: 0 }; p.saisir.x = 0.12; p.saisir.y = 1.12; p.saisir.z = 0.5; p.saisir.w = k; }
        else { if (p.saisir) p.saisir = null; p.telephone = true; }
        break;
      }
      case 'navette': case 'lit': this.navette(g, a, dt); break;
      case 'tournee': {
        // le facteur : une boîte, la main qui s'y tend, la suivante ; la dernière faite, il repart
        tourner(Math.PI);
        if (g.t < 2.6) { const k = Math.sin(Math.PI * Math.min(1, g.t / 2.6)); p.saisir = p.saisir || { x: 0, y: 0, z: 0, w: 0 }; p.saisir.x = 0.1; p.saisir.y = 1.12; p.saisir.z = 0.5; p.saisir.w = k; }
        else {
          p.saisir = null;
          if (++g.k < a.arrets.length) { g.t = 0; this.aller(g, a.arrets[g.k]); }
          else { g.fini = jourDe(this.minutes); }
        }
        break;
      }
    }
  }

  // l'aller et retour entre deux nœuds (ou : là où l'on pose, vers : là où l'on prend ; aller : on porte de ou à vers) ;
  // une pause à chaque bout ; entre : au bout où l'on pose, on rentre un instant (la porte)
  navette(g, a, dt) {
    const p = g.p, lit = a.pose === 'lit';
    if (lit) { p.telephone = true; if (g.t > 1.2) { g.t = 0; this.aller(g, g.ou === a.ou ? a.vers : a.ou); } return; }
    const auBoutOu = g.ou === a.ou, charge = a.aller ? auBoutOu : !auBoutOu; // (là où l'on prend)
    const nom = a.porte === 'sac' && jourSemaine(jourDe(this.minutes)) === 2 ? 'sacJaune' : a.porte, obj = g.objets[nom];
    if (a.voiture && !this.garee(a.voiture)) { p.porte = null; if (obj) obj.visible = false; if (g.tDit <= 0) { g.tDit = 30; this.dire(g, 'sansVoiture'); } g.tDit -= dt; return; }
    const pause = charge ? 1.6 : 2.4;
    if (a.cap !== undefined && !charge) p.h = versAngle(p.h, a.cap, dt * 4);
    if (a.entre && !charge && g.t > 0.5) p.m.groupe.visible = g.t > pause - 0.4; // (rentré poser le bois)
    if (g.t < pause) return;
    g.t = 0; p.m.groupe.visible = true;
    if (charge && obj) { p.porte = obj; obj.visible = true; } else { p.porte = null; if (obj) obj.visible = false; } // (sans rien à porter : les enfants aux jeux de la Garenne, nord.js)
    this.aller(g, auBoutOu ? a.vers : a.ou);
  }

  // Gaston roule une barrique d'une cave à l'autre : il la pousse, la laisse, en fait le tour, la ramène
  barrique(g, dt, c) {
    const p = g.p, w = g.w, K = g.q.barrique, bar = g.q.betes && g.q.betes.bar, EC = 0.78;
    if (!bar) return;
    // g.k : 0 il la pousse vers l'est, 1 il en fait le tour (par le sud), 2 il la pousse vers l'ouest, 3 le tour
    if (!bar.visible) { bar.visible = true; bar.position.set(K.x0 + EC, sol(K.x0 + EC, K.z) + 0.34, K.z); g.k = 0; g.t = 0; g.tour = 0; }
    if (g.k === 0 || g.k === 2) {
      const dir = g.k === 0 ? 1 : -1, but = g.k === 0 ? K.x1 : K.x0 + EC, reste = (but - bar.position.x) * dir;
      if (reste > 0.03) {
        // il marche derrière elle (un passant : il s'arrête à 50 cm de sa cible, posée plus loin) ; elle roule devant ses mains
        w.cible.x = but - dir * (EC - 0.62); w.cible.z = K.z; w.attente = c.aPied && Math.hypot(c.ego.x - bar.position.x, c.ego.z - K.z) < 1.3 ? 0.4 : 0;
        const x = borne(p.pos.x + dir * EC, Math.min(bar.position.x, but), Math.max(bar.position.x, but)), v = (x - bar.position.x) * dir;
        if (v > 0 && Math.abs(p.pos.z - K.z) < 0.35) { bar.position.x = x; bar.position.y = sol(x, K.z) + 0.34; bar.rotation.z -= v * dir / 0.34; }
        const pres = Math.abs(p.pos.x + dir * EC - bar.position.x) < 0.25 && Math.abs(p.pos.z - K.z) < 0.35, M = g.mains;
        if (pres) { M.d[0] = -0.2; M.d[1] = 0.74; M.d[2] = 0.5; M.g[0] = 0.2; M.g[1] = 0.74; M.g[2] = 0.5; p.outil = M; } else p.outil = null;
      } else { p.outil = null; w.cible.x = p.pos.x; w.cible.z = p.pos.z; w.attente = 0.4; g.t += dt; if (g.t > 3.5) { g.k++; g.t = 0; g.tour = 0; } }
    } else {
      // le tour : un point au sud de la barrique, puis l'autre côté
      p.outil = null;
      const bx = bar.position.x, s = g.k === 1 ? 1 : -1, P = g.tour ? [bx + s * EC, K.z] : [bx + s * 0.2, K.z + 1.0];
      w.cible.x = P[0]; w.cible.z = P[1]; w.attente = 0;
      if (Math.hypot(p.pos.x - P[0], p.pos.z - P[1]) < 0.56) { if (++g.tour >= 2) { g.k = (g.k + 1) % 4; g.t = 0; g.tour = 0; } }
    }
  }

  majAssis(g, dt, c, de) {
    const p = g.p, e = c.ego;
    p.regard = c.aPied && de < 3.5 ? v2.set(e.x, 1.6 + e.y, e.z) : null;
    // (un voisin debout à côté : la causette ; une main parle)
    let voisin = false;
    for (const o of g.q.vivants) if (o !== g && o.act && o.act.pose === 'cause' && o.act.avec === g.id && o.present && !o.enRoute) voisin = true;
    const tour = voisin && Math.floor(c.t / 6) % 2 === 1;
    g.parle += ((tour ? 1 : 0) - g.parle) * Math.min(1, dt * 3); p.parle = g.parle > 0.03 ? g.parle : false;
    p.sync(dt, c.t);
    this.parler(g, c, de, dt);
  }
  // Théo saute sur le trampoline : des bonds, les genoux pliés à la réception
  majTrampoline(g, dt, c, de) {
    const p = g.p, T = g.d.trampoline;
    g.ph += dt * 3.3;
    const u = (g.ph % Math.PI) / Math.PI, h = Math.max(0, Math.sin(Math.PI * u));
    g.saute = 0.78 + 0.55 * h;
    p.h += dt * 0.5; p.pos.x = T[0]; p.pos.z = T[1];
    p.regard = c.aPied && de < 6 ? v2.set(c.ego.x, 1.6 + c.ego.y, c.ego.z) : null;
    p.sync(dt, c.t);
    p.m.groupe.position.y = sol(T[0], T[1]) + g.saute;
    g.tParle -= dt;
    if (c.aPied && de < 6 && g.tParle <= 0) { g.tParle = 40; this.dire(g, 'trampoline'); }
  }
  // la voiture garée à cette place y est-elle encore ? (prise par le joueur : on ne charge pas le vide)
  garee([x, z]) { const G = this.c.garees(); for (let i = 0; i < G.length; i++) { const m = G[i].m.position; if (Math.abs(m.x - x) < 1.2 && Math.abs(m.z - z) < 1.2) return true; } return false; }

  /* -- les bêtes : les moineaux (comme ceux du parvis : parvis.js), le chat, le chien */
  majBetes(Q, dt, c) {
    const Bt = Q.betes, cam = this.c.camera.position, m = heureDe(c.minutes), e = c.ego, r = Q.rnd;
    const pres = Math.hypot(cam.x - Q.x, cam.z - Q.z) < Q.r + 45, jour = m > 450 && m < 1090;
    const im = Bt.im;
    if (im) {
      const vu = pres && jour;
      if (im.visible !== vu) im.visible = vu;
      if (vu) {
        const O = Q.oiseaux, [x0, z0, x1, z1] = O.nid;
        for (let i = 0; i < Bt.vols.length; i++) {
          const b = Bt.vols[i], dj = Math.hypot(e.x - b.x, e.z - b.z);
          let peur = dj < (c.aPied ? 3.5 : 9);
          if (!peur) for (const g of Q.vivants) if (g.present && !g.assis && Math.hypot(g.p.pos.x - b.x, g.p.pos.z - b.z) < 0.9) { peur = true; break; }
          b.t += dt;
          let sx = 0.55;
          if (b.etat === 'sol') {
            if (peur) { const P = O.P[Math.floor(r() * O.P.length)]; this.envol(b, P[0] + (r() - 0.5) * 0.2, P[1], P[2] + (r() - 0.5) * 0.1, 0.8); }
            else if ((b.tSaut -= dt) <= 0) { b.tSaut = 0.3 + r() * 1.3; const a = r() * 6.28, l = 0.08 + r() * 0.22, x = borne(b.x + Math.sin(a) * l, x0, x1), z = borne(b.z + Math.cos(a) * l, z0, z1); this.envol(b, x, sol(x, z) + 0.03, z, 0.06, 0.14); b.etat = 'saut'; }
            else if (r() < dt * 1.5) b.pic = 0.16;
          } else if (b.etat === 'saut' || b.etat === 'vol') {
            const u = Math.min(1, b.t / b.dur);
            b.x = b.ax + (b.bx - b.ax) * u; b.z = b.az + (b.bz - b.az) * u; b.y = b.ay + (b.by - b.ay) * u + Math.sin(Math.PI * u) * b.haut;
            if (b.etat === 'vol') sx = 0.55 + 0.85 * Math.abs(Math.sin(b.t * 55));
            if (u >= 1) { b.etat = b.perche ? 'perche' : 'sol'; b.t = 0; }
          } else if (b.t > 4 + i && !peur && dj > 6) { const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0); this.envol(b, x, sol(x, z) + 0.03, z, 0.5); b.perche = false; }
          b.pic = Math.max(0, b.pic - dt);
          e1.set(b.pic > 0 ? 0.6 : 0, b.h, 0); q1.setFromEuler(e1);
          im.setMatrixAt(i, m1.compose(v1.set(b.x, b.y, b.z), q1, v2.set(sx, 1, 1)));
        }
        im.instanceMatrix.needsUpdate = true;
      }
    }
    const ch = Bt.chat;
    if (ch) {
      const P0 = pres ? Q.chat.find(q => m >= q.de && m < q.a) || null : null;
      ch.cache = Math.max(0, ch.cache - dt);
      if (P0 !== ch.place && !(P0 && ch.cache > 0)) { ch.place = P0; if (P0) { ch.g.position.set(P0.x, P0.y, P0.z); ch.g.rotation.y = P0.h; } }
      const vu = !!ch.place && ch.cache <= 0, P = ch.place;
      if (ch.g.visible !== vu) ch.g.visible = vu;
      if (vu) {
        const dx = e.x - P.x, dz = e.z - P.z, d = Math.hypot(dx, dz);
        // il suit des yeux qui passe ; trop près de lui, sur le muret bas : il saute de l'autre côté, et revient plus tard
        const cap = d < 14 ? borne(angle(Math.atan2(dx, dz) - P.h), -1.3, 1.3) : 0.25 * Math.sin(c.t * 0.3);
        ch.tete.rotation.y += (cap - ch.tete.rotation.y) * Math.min(1, dt * 4);
        if (c.aPied && d < 1.9 && P.y < 1.5) { ch.cache = 45; ch.g.visible = false; this.c.hud.placer(ch.etq, P.x, P.y + 0.6, P.z, true); this.c.hud.bulle(ch.etq, HABITANTS.chat[Math.floor(r() * HABITANTS.chat.length)], 2); this.c.son?.chat?.('miaou', 0.5); }
        else if (ch.etq.vu) this.c.hud.placer(ch.etq, P.x, P.y + 0.6, P.z, true);
      }
    }
    const dg = Bt.chien;
    if (dg) {
      const K = Q.chien, vu = pres && m >= K.de && m < K.a;
      if (dg.g.visible !== vu) dg.g.visible = vu;
      if (vu) {
        const dx = e.x - K.x, dz = e.z - K.z, d = Math.hypot(dx, dz), eveil = d < (c.aPied ? 7 : 14);
        dg.leve += ((eveil ? 1 : 0) - dg.leve) * Math.min(1, dt * 3);
        // la tête posée sur les pattes, ou levée vers qui vient ; la queue bat quand on est tout près
        const a = angle(Math.atan2(dx, dz) - K.h);
        dg.tete.position.y = 0.2 + 0.15 * dg.leve; dg.tete.rotation.set(0.25 * (1 - dg.leve), borne(a, -1.1, 1.1) * dg.leve, 0);
        dg.queue.rotation.y = c.aPied && d < 4 ? 0.5 * Math.sin(c.t * 9) : 0;
        dg.tAboie -= dt;
        if (eveil && d < (c.aPied ? 3.2 : 9) && dg.tAboie <= 0) { dg.tAboie = 30; this.c.hud.bulle(dg.etq, HABITANTS.chien[Math.floor(r() * HABITANTS.chien.length)], 2.2); this.c.son?.chien?.('aboie', c.aPied ? 0.45 : 0.3); }
        if (dg.etq.vu) this.c.hud.placer(dg.etq, K.x, dg.g.position.y + 0.85, K.z, true);
      }
    }
  }
  envol(b, x, y, z, haut, dur) {
    b.ax = b.x; b.ay = b.y; b.az = b.z; b.bx = x; b.by = y; b.bz = z; b.haut = haut; b.t = 0; b.etat = 'vol'; b.perche = haut > 0.6;
    b.dur = dur ?? Math.max(0.6, Math.hypot(x - b.x, y - b.y, z - b.z) / 4.5);
    if (Math.abs(x - b.x) + Math.abs(z - b.z) > 0.01) b.h = Math.atan2(x - b.x, z - b.z);
  }

  // ceux qu'on peut servir (verres.js) : debout, assis sur leur banc
  candidats(f) { for (const g of this.liste) if (g.present && g.q.pres && g.p.m.groupe.visible && !(g.act && g.act.pose === 'trampoline') && !g.p.porte) f(g.p, g.assis ? 2.5 : 2.1); }
  // ceux qu'on croise (rencontres.js : f(personne, passant, sorte, rang, l'habitant) ; son prénom et ses mots : HABITANTS[g.id])
  gens(f) { for (let i = 0; i < this.liste.length; i++) { const g = this.liste[i]; if (g.present && g.q.pres && g.p.m.groupe.visible) f(g.p, g.w, 'habitant', i, g); } }
  // ceux que les cyclistes contournent (velos.js : passants)
  pietons(L) { for (const g of this.liste) if (g.present && g.q.pres && !g.assis) L.push(g.p); }
  // les taches de contact ; vu(m, x, z) : main.js, ombrePerso (dessiné ou non selon la distance)
  taches(t, vu) {
    for (const Q of this.Q) {
      if (!Q.pres) continue;
      for (const g of Q.vivants) {
        const p = g.p;
        if (!g.present || !p.m.groupe.visible) continue;
        if (vu(p.m, p.pos.x, p.pos.z)) t.poser(p.pos.x, p.pos.z, 0.4, 0.4, 0, g.assis ? g.y : g.saute ? sol(p.pos.x, p.pos.z) + 0.78 : p.pos.y);
      }
      const Bt = Q.betes;
      if (Bt && Bt.chien && Bt.chien.g.visible) t.poser(Q.chien.x, Q.chien.z, 0.36, 0.62, Q.chien.h, Bt.chien.g.position.y);
      if (Bt && Bt.bar && Bt.bar.visible) t.poser(Bt.bar.position.x, Bt.bar.position.z, 0.45, 0.55, 0, Bt.bar.position.y - 0.34);
    }
  }
}

/* ---------------------------------------------------------------- les fenêtres qui s'allument
   Les fenêtres éteintes des trois quartiers (vieuxbourg.js, hameaux.js : fenetres) reçoivent chacune une plaque claire,
   une instance par fenêtre, posée juste devant la vitre : réduite à rien tant que la pièce est éteinte. Chaque pièce a ses
   heures (tirées une fois) : on allume entre 17 h 15 et 20 h 30, on éteint entre 21 h 15 et minuit et demi ; une sur six
   se rallume le matin ; trois sur dix ne s'allument jamais (une chambre vide). Un appel de dessin par quartier, seulement
   quand une fenêtre y est allumée et qu'on est à moins de 320 m. */
const MAT_FENETRE = new THREE.MeshBasicMaterial({ color: '#ffffff', polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -1 }); // (les petits-bois, un centimètre devant, restent devant)
const TEINTES = ['#ffd27a', '#ffc766', '#ffdf9a', '#ffe2b0', '#ffb85a', '#ffcf80', '#f5c46a', '#ffd9a0', '#bcd0f0'];
class Fenetres {
  constructor(c) {
    const r = hasard(51227), L = c.lieux, vb = L.vieuxBourg.fenetres.map(f => [...f]), ha = L.hameaux.fenetres;
    this.groupes = [];
    const geo = new THREE.PlaneGeometry(1, 1);
    for (const [nom, liste, x, z] of [['bourg', vb, 140, -80], ['coteau', ha.filter(f => f[6] === 0), -24, -270], ['clos', ha.filter(f => f[6] === 1), 70, -150],
      ...(L.faubourgs ? [['carriers', L.faubourgs.fenetres.filter(f => f[6] === 0), -172, 72], ['croix', L.faubourgs.fenetres.filter(f => f[6] === 1), -122, 146]] : []), ...(L.closBourg ? [['closbourg', L.closBourg.fenetres, 104, 72]] : []), ...(L.nord ? [['hauts', L.nord.fenetres.filter(f => f[6] === 0), 80, -97], ['garenne', L.nord.fenetres.filter(f => f[6] === 1), 115, -160]] : []), ...(L.midi ? [['midi-moulin', L.midi.fenetres.filter(f => f[6] === 0), -14, 135], ['midi-avenue', L.midi.fenetres.filter(f => f[6] === 1), 44, 131]] : []), ...(L.croix ? [['faubourg-croix', L.croix.fenetres, -30, -2]] : []), ...(L.ilot ? [['ilot', L.ilot.fenetres, 22, 62]] : []), ...(L.loire ? [['levee-ouest', L.loire.fenetres.filter(f => f[0] < -56 && f[2] < 250), -105, 212], ['levee-port', L.loire.fenetres.filter(f => f[0] >= -56 && f[0] < 50 && f[2] < 250), -8, 218], ['levee-est', L.loire.fenetres.filter(f => f[0] >= 50 && f[0] < 200 && f[2] < 250), 100, 222], ['rive-ouest', L.loire.fenetres.filter(f => f[0] < 0 && f[2] > 250), -90, 345], ['rive-est', L.loire.fenetres.filter(f => f[0] >= 0 && f[2] > 250), 90, 350], ['chemin-caves', L.loire.fenetres.filter(f => f[0] >= 200), 262, 196]] : []), ...(L.nationale ? [['nationale-ouest', L.nationale.fenetres.filter(f => f[0] < 0), -330, 8], ['nationale-est', L.nationale.fenetres.filter(f => f[0] > 0), 450, 8]] : [])]) { // (26/12/2026 : les faubourgs, à la suite : les tirages d'avant ne bougent pas)
      if (!liste.length) continue;
      const im = new THREE.InstancedMesh(geo, MAT_FENETRE, liste.length), col = new THREE.Color();
      im.name = 'fenêtres allumées, ' + nom; im.frustumCulled = false; im.visible = false; im.matrixAutoUpdate = false; im.renderOrder = 2;
      const F = liste.map(([fx, fy, fz, cap, l, h, , maison], i) => {
        // (les pièces d'une même maison s'allument dans la même demi-heure, l'une après l'autre)
        const base = 1035 + ((maison * 37) % 11) * 12, jamais = r() < 0.3, on = base + r() * 75, off = 1275 + r() * 195, matin = r() < 0.17 ? 380 + r() * 40 : -1;
        col.set(TEINTES[Math.floor(r() * TEINTES.length)]).multiplyScalar(0.92 + 0.3 * r()); im.setColorAt(i, col);
        e1.set(0, cap, 0); q1.setFromEuler(e1);
        const M = new THREE.Matrix4().compose(v1.set(fx, fy, fz), q1, v2.set(l, h, 1));
        im.setMatrixAt(i, m1.makeScale(0, 0, 0).setPosition(fx, fy, fz));
        return { M, x: fx, y: fy, z: fz, on, off, matin, jamais, allumee: false };
      });
      im.instanceColor.needsUpdate = true;
      c.scene.add(im);
      this.groupes.push({ nom, im, F, x, z, n: 0 });
    }
  }
  // m : les minutes du jeu. Allumée : le soir de « on » à « off » (passé minuit compris), le matin une demi-heure
  allumee(f, h) { return !f.jamais && ((h >= f.on && h < f.off) || (f.off > 1440 && h < f.off - 1440) || (f.matin > 0 && h >= f.matin && h < f.matin + 55)); }
  maj(minutes, cam) {
    const h = heureDe(minutes);
    for (const G of this.groupes) {
      let change = false;
      for (let i = 0; i < G.F.length; i++) {
        const f = G.F[i], a = this.allumee(f, h);
        if (a === f.allumee) continue;
        f.allumee = a; G.n += a ? 1 : -1; change = true;
        G.im.setMatrixAt(i, a ? f.M : m1.makeScale(0, 0, 0).setPosition(f.x, f.y, f.z));
      }
      if (change) G.im.instanceMatrix.needsUpdate = true;
      const vu = G.n > 0 && Math.hypot(cam.x - G.x, cam.z - G.z) < 320;
      if (G.im.visible !== vu) G.im.visible = vu;
    }
  }
}
