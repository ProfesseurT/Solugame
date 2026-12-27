// La veille et le lendemain des portes ouvertes, côté monde (mission 4 ; Teddy, 28/11/2026 : « Termine tout alors. Et
// optimise à fond. » ; « il faut qu'on gère vraiment les portes ouvertes de A à Z » ; « on va ranger le parvis, et tout ce
// qui dépasse. ça reviendra le lendemain où il faudra rendre le matos et faire les stats ») :
// - le parvis du chai rangé, la veille au matin : le joueur roule le nettoyeur, la pompe à vin et la brouette jusqu'au chai
//   (étiquettes « Ranger ... », « Poser ... ») ; Marc y rentre deux piles de caisses de vendange ; le reste (le chantier des
//   barriques, le poste de rinçage, les barriques rincées, la remorque plateau, les palettes, les palox, les seaux, le
//   transpalette manuel) part pendant qu'on va à la mairie, quand on ne le voit pas (Marc l'a dit). Un objet rangé est
//   caché du décor fusionné par ses indices (monde.js : PARVIS4), ses boîtes retirées, ses taches de contact effacées ; au
//   chai, le coin rangé montre ce qu'on y a mis (un maillage, un morceau par objet, dessiné avec la halle) ;
// - l'installation, au retour de la mairie : Marc et le joueur sortent le matériel de la remorque et posent les meubles à
//   leur place (le joueur : deux tables et celle de la caisse ; Marc : la troisième table, le buffet, la sono, le bar et,
//   pour finir, les guirlandes et la banderole) ; chaque meuble apparaît quand il est posé (monde.js : decorPortes, un
//   morceau par meuble ; sa banderole, deux plaques de l'atlas) ; les pièces quittent la remorque une à une ;
// - à la mairie, le matériel préparé sur une palette par le comité des fêtes : l'agent municipal rabat la ridelle, monte
//   sur le chariot élévateur de la mairie et la pose sur la remorque d'un seul voyage, le joueur au volant du tracteur ;
//   le lendemain, il la reprend de même et la pose au sol (Teddy, 29/11/2026 : « ça se fait en une fois avec un fenwick de
//   la mairie direct dans la remorque, on sort pas du tracteur. pareil au retour » ; levage, remorque.js : Levage) ; le
//   chariot et la palette ne sont sortis, garés devant la mairie, que la veille et le lendemain (mairie) ;
// - le lendemain matin : tout revient sur le parvis (les ouvriers aussi) ; le matériel, démonté par Marc au petit jour,
//   attend sur la remorque au bord de l'allée.
// Aucun appel de dessin de plus pour le parvis, le décor, la remorque, la banderole (des indices ou des sommets qu'on
// réécrit, seule leur plage repart à la carte graphique) ; rien n'est calculé hors de ces jours-là.
import * as THREE from 'three';
import { MAT, B, C, fusion, geoPlages, Plages, compacter } from './modeles.js';
import { pileCaisses } from './parvis.js';
import { MATERIEL, pieceSeule, voirPiece, surRemorque, chariot, charges, placerChariot, voirChariot, placeChariotMairie, poseLevage, Levage, poserAuSol, oterDuSol, etapesRidelle, asseoir, etapesMonterChariot, etapesDescendreChariot } from './remorque.js';
import { sol } from './relief.js';
import { PORTES_MISSION as PM } from './textes.js';

// ce que le joueur roule jusqu'au chai ; ce que Marc range pendant qu'on va à la mairie
export const J_OBJETS = ['nettoyeur', 'pompe', 'brouette'];
const RESTE = ['chantier', 'rincage', 'rincees', 'remorque', 'palettes', 'palox', 'seaux', 'transpalette'];
// le coin rangé, au chai, au sud de la grande porte (x, z, cap de l'objet) : les deux piles de caisses de Marc en rang,
// le long de l'étagère ; le nettoyeur et la pompe plus près de la porte ; la brouette à côté
const COIN = { nettoyeur: [-74.5, -49.4, Math.PI / 2], pompe: [-73.35, -49.45, 0], brouette: [-72.55, -47.55, 0], c0: [-74.55, -47.5, 0], c1: [-73.85, -47.5, 0] };
const COIN_ORDRE = ['nettoyeur', 'pompe', 'brouette', 'c0', 'c1'];
const COIN_BOITES = { nettoyeur: [0.66, 0.56], pompe: [0.6, 0.62], brouette: [0.64, 1.75], c0: [0.58, 0.4], c1: [0.58, 0.4] };
const PILE = 4, PILES = 2; // (Marc : deux voyages, quatre caisses à chaque fois)
// rouler un objet devant soi : son cap par rapport au nôtre (sa poignée vers nous), sa distance, la poignée (main : sa
// distance devant soi, y : sa hauteur, demi : la demi-largeur des mains) ; prise : où il est dans le décor (tourné de 0)
const ROULE = { nettoyeur: { rot: -Math.PI / 2, d: 0.72, main: 0.47, y: 1.05, demi: 0.25, prise: [-81.6, -47.6] }, pompe: { rot: Math.PI / 2, d: 0.85, main: 0.36, y: 0.88, demi: 0.09, prise: [-78.05, -48.35] },
  brouette: { rot: 0, d: 1.2, main: 0.3, y: 0.74, demi: 0.27, prise: [-81.35, -40.6] } };
// le chemin de Marc, de la remorque plateau à la grande porte du chai, entre ce qui encombre encore le parvis ; dedans
const VERS_CHAI = [{ x: -78.1, z: -41.6 }, { x: -78.25, z: -46.9 }, { x: -80.1, z: -47.25 }, { x: -80.1, z: -49.9 }, { x: -77.6, z: -51.7 }, { x: -74.5, z: -51.4 }];
const PRISE_CAISSES = { x: -78.0, z: -36.75 }, CAISSES_PAL = { x: -77.8, y: 0.14, z: -35.55 }, ATTENTE_MARC = { x: -82.2, z: -50.2 };
const PORTE_CHAI = { x: -78.4, z: -51.0 }, DEDANS_CHAI = { x: -74.6, z: -51.5 };
// l'installation : qui pose quoi ; d'où vient la pièce (la remorque, le chai) ; ce qui quitte la remorque quand on la prend
// et quand on la pose (t : une table, b : un banc, ou le numéro d'une pièce : remorque.js, MATERIEL)
const J_MEUBLES = ['table0', 'table1', 'caisse'];
// (les deux tables de plus de la soirée, table3 et table4 : celles du domaine, que Marc sort du chai avec leurs bancs)
const M_MEUBLES = ['table2', 'buffet', 'sono', 'table3', 'table4', 'bar', 'guirlandes'];
const INSTALLE = {
  table0: { prise: ['t'], pose: ['b', 'b'] }, table1: { prise: ['t'], pose: ['b', 'b'] }, table2: { prise: ['t'], pose: ['b', 'b'] },
  caisse: { prise: ['t'], pose: [] }, buffet: { prise: ['t'], pose: [15] }, sono: { prise: [12], pose: [13, 14, 't'] },
  table3: { chai: true, pose: [] }, table4: { chai: true, pose: [] }, bar: { chai: true, pose: [] }, guirlandes: { chai: true, pose: [] },
};
const TENIR = new THREE.Vector3(0, 0.82, 0.45), TENIR_BAS = new THREE.Vector3(0, 0.55, 0.42), V0 = new THREE.Vector3();
const v1 = new THREE.Vector3(), v3 = new THREE.Vector3();

export class Fete {
  // c : { jeu, scene, col, monde, gestes (ceux du joueur), parvis, chien, camera, marc() (gens3 : Marc), agent() (gens4 :
  // l'agent municipal), att et mRem (la remorque : remorque.js), son, accel() (la scène accélérée, doigt posé : 3) }
  constructor(c) {
    this.c = c;
    const M = c.monde, P4 = c.jeu.lieux.portesOuvertes;
    this.P = M.parvis4; this.P4 = P4;
    this.objVu = {}; for (const k in this.P.objets) this.objVu[k] = true;
    this.meubles = P4.meubles; this.decor = M.decorPortes.decor; this.boitesMeubles = this.meubles.ordre.map(() => null);
    this.cacherSommets(this.P.banderole, false); this.banderoleVue = false;
    // le coin rangé, au chai (dessiné avec la halle : maj)
    const geos = this.P.geos, L = COIN_ORDRE.map(k => {
      const [x, z, h] = COIN[k], l = k[0] === 'c' ? [pileCaisses(PILE)] : geos[k]();
      for (const g of l) { g.rotateY(h); g.translate(x, sol(x, z), z); }
      return l;
    });
    const gp = geoPlages(L);
    this.coin = new THREE.Mesh(gp.geo, MAT); this.coin.name = 'coin rangé du chai'; this.coin.castShadow = false; this.coin.receiveShadow = true;
    this.coin.matrixAutoUpdate = false; this.coin.visible = false; c.scene.add(this.coin);
    this.coinP = new Plages(gp.geo, gp.offs, false); this.coinBoites = {};
    // ce qu'on roule (un maillage chacun, créé la première fois) ; la poignée, dans les mains du joueur (anim.js : porte)
    this.roules = {}; this.poignee = new THREE.Object3D();
    // les objets portés à l'installation (une table, une enceinte, la planche du bar, le carton des guirlandes)
    this.geoTable = pieceSeule([0]); this.geoEnceinte = pieceSeule([12]);
    this.geoPlanche = compacter(fusion([B(2.6, 0.05, 0.62, '#6b4a30', 0, 0.025, 0)]));
    this.geoCarton = compacter(fusion([B(0.5, 0.34, 0.4, '#c9a46a', 0, 0.17, 0), B(0.52, 0.02, 0.06, '#7d2333', 0, 0.34, 0), C(0.06, 0.06, 0.1, 6, '#ffe1a0', 0.12, 0.38, 0.05, 'x')]));
    this.geoCaisses = compacter(pileCaisses(PILE));
    // le chariot de la mairie et la palette du comité des fêtes (créés la première fois qu'il en faut : mairie) ; leur état
    // devant la mairie ; le voyage du chariot en cours (levage) ; après un voyage, ils restent là jusqu'à ce qu'on s'éloigne
    this.cm = null; this.etatMairie = 'rien'; this.lev = null; this.apresMairie = false;
    this.etat = 'normal';
    this.raz();
  }
  raz() {
    this.rangement = null; this.installation = null; this.reste = false; this.roule = null; this.tient = null; this.agentVite = 0; this.marcVite = 0;
    this.tracteurARanger = false; this.porteOuverte = false;
  }
  get J() { return this.c.jeu; }
  // les mains prises (un objet qu'on roule, une table portée) ; Marc occupé avec nous (clients.js : il ne rentre pas) ;
  // la balise de la mission (mission4.js : prochain), des lieux qui ne changent pas d'une image à l'autre
  get mains() { return !!(this.roule || this.tient); }
  get marcOccupe() { return !!(this.rangement && !this.rangement.fini) || !!this.installation; }
  // (lue à chaque image : des objets faits une fois)
  get prochain() {
    const L = this.lieux || (this.lieux = { coin: {}, prise: {}, meuble: {}, remorque: { lieu: V0, nom: 'La remorque' } });
    if (this.roule) { const k = this.roule.k; return L.coin[k] || (L.coin[k] = { lieu: { x: COIN[k][0], z: COIN[k][1] }, nom: 'Le chai' }); }
    if (this.tient) { const k = this.tient.k; return L.meuble[k] || (L.meuble[k] = { lieu: this.place(k), nom: k === 'caisse' ? 'La caisse' : 'La table' }); }
    if (this.rangement && !this.rangement.fini) {
      let k = null; for (const q of J_OBJETS) if (this.objVu[q]) { k = q; break; }
      return k ? L.prise[k] || (L.prise[k] = { lieu: { x: ROULE[k].prise[0], z: ROULE[k].prise[1] }, nom: PM.etiquettes.ranger[k].replace('Ranger ', '').replace(/^./, c => c.toUpperCase()) }) : null;
    }
    if (this.installation && this.meubleJ && this.installation.tables.length) { this.ouPrendre; return L.remorque; }
    return null;
  }
  // L'étiquette de la cour, à pied, à cet endroit (main.js : reperes, agir) : { txt, x, y, z, agir() }, ou null
  action(p) {
    const E = PM.etiquettes, G = this.c.gestes;
    if (G.actif) return null;
    const A = this.etq || (this.etq = { txt: '', x: 0, y: 0, z: 0, agir: null });
    const pose = (txt, x, y, z, agir) => { A.txt = txt; A.x = x; A.y = y; A.z = z; A.agir = agir; return A; };
    if (this.roule) {
      if (!this.posable(p)) return null;
      const k = this.roule.k, [x, z] = COIN[k];
      return pose(E.poserObjet[k], x, 1.3, z, () => this.poser(q => this.c.hud.dire(PM.dialogues.objetRange(q))));
    }
    if (this.tient) {
      if (!this.posableMeuble(p)) return null;
      const k = this.tient.k, c = this.place(k);
      return pose(k === 'caisse' ? E.poserCaisse : E.poserTable, c.x, 1.5, c.z, () => this.poserMeuble(q => this.c.hud.dire(PM.dialogues.tablePosee(this.installation ? this.installation.j.length : 3, q === 'caisse'))));
    }
    const k = this.objetProche(p);
    if (k) return pose(E.ranger[k], ROULE[k].prise[0], 1.6, ROULE[k].prise[1], () => this.prendre(k));
    if (this.prenable(p)) { const o = this.ouPrendre; return pose(E.prendreTable, o.x, o.y, o.z, () => this.prendreMeuble()); }
    return null;
  }


  /* ------------------------------------------------------------ les objets du parvis, cachés ou remis */
  voirObjet(cle, vu) {
    const O = this.P.objets[cle];
    if (!O || this.objVu[cle] === vu) return;
    this.objVu[cle] = vu;
    for (const mo of O.morceaux) {
      const ix = mo.m.geometry.index, a = ix.array;
      if (!mo.orig) mo.orig = a.slice(mo.i0, mo.i0 + mo.n);
      if (vu) a.set(mo.orig, mo.i0); else a.fill(a[mo.i0], mo.i0, mo.i0 + mo.n);
      ix.addUpdateRange(mo.i0, mo.n); ix.needsUpdate = true;
    }
    for (const b of O.boites) vu ? this.c.col.remettre(b) : this.c.col.retirer(b);
    // les taches de contact : leur opacité (le 4e octet de la couleur du maillage des taches)
    const ao = this.P.ao, at = ao && ao.geometry.attributes.color;
    if (at) for (const [a0, a1] of O.contact) {
      const A = at.array, s = at.itemSize;
      if (!O.alpha) O.alpha = {};
      if (!O.alpha[a0]) { O.alpha[a0] = []; for (let i = a0; i < a1; i++) O.alpha[a0].push(A[i * s + 3]); }
      for (let i = a0; i < a1; i++) A[i * s + 3] = vu ? O.alpha[a0][i - a0] : 0;
      at.addUpdateRange(a0 * s, (a1 - a0) * s); at.needsUpdate = true;
    }
  }
  // un rectangle de l'atlas (la banderole) : montré, ou ses sommets réunis en un point
  cacherSommets(P, vu) {
    for (const mo of P.morceaux) {
      const at = mo.m.geometry.attributes.position, a = at.array, i0 = mo.i0 * 3, n = mo.n * 3;
      if (!mo.orig) mo.orig = a.slice(i0, i0 + n);
      if (vu) a.set(mo.orig, i0); else for (let i = 0; i < n; i++) a[i0 + i] = mo.orig[i % 3];
      at.addUpdateRange(i0, n); at.needsUpdate = true;
    }
  }
  // un meuble des portes ouvertes posé (ou retiré), ses boîtes avec lui
  voirMeuble(k, vu) {
    const i = this.meubles.ordre.indexOf(k), Pl = this.meubles.plages;
    if (Pl.vu[i] === vu) return;
    Pl.voir(i, vu);
    if (vu) this.boitesMeubles[i] = this.meubles.boites[i].map(([a, b, c, d]) => this.c.col.boite(a, b, c, d));
    else if (this.boitesMeubles[i]) { for (const b of this.boitesMeubles[i]) this.c.col.retirer(b); this.boitesMeubles[i] = null; }
    this.decor.visible = Pl.nVu > 0;
    if (k === 'guirlandes' && this.banderoleVue !== vu) { this.banderoleVue = vu; this.cacherSommets(this.P.banderole, vu); }
  }
  get nMeubles() { return this.meubles.plages.nVu; }
  voirCoin(k, vu) {
    this.coinP.voir(COIN_ORDRE.indexOf(k), vu);
    const [x, z, h] = COIN[k], [w, d] = COIN_BOITES[k];
    if (vu && !this.coinBoites[k]) this.coinBoites[k] = this.c.col.boiteO(x, z, w, d, h);
    else if (!vu && this.coinBoites[k]) { this.c.col.retirer(this.coinBoites[k]); this.coinBoites[k] = null; }
  }

  /* ------------------------------------------------------------ ce qui se voit d'après l'état (le réveil, une reprise) */
  // parvis : 'normal', 'absents' (la veille au matin : tout est là, personne n'y travaille), 'range' ; decor : 'tout', 'rien'
  // (pendant l'installation, fete.js montre les meubles un à un : on n'y touche pas)
  voir(parvis, decor) {
    if (parvis && parvis !== this.etat) {
      this.etat = parvis; this.reste = false;

      const r = parvis === 'range';
      for (const k in this.P.objets) this.voirObjet(k, !r);
      for (const k of COIN_ORDRE) this.voirCoin(k, r);
      this.c.parvis.fete(parvis);
      this.c.chien.fete = r;
    }
    if (decor && !this.installation) for (const k of this.meubles.ordre) this.voirMeuble(k, decor === 'tout');
  }

  /* ------------------------------------------------------------ vu de la caméra (pour ranger ce qu'on ne regarde pas) */
  vu(x, z) {
    const cam = this.c.camera, dx = x - cam.position.x, dz = z - cam.position.z, d = Math.hypot(dx, dz);
    if (d > 45) return false;
    if (d < 7) return true;
    cam.getWorldDirection(v3);
    return (dx * v3.x + dz * v3.z) / d > 0.3;
  }

  /* ------------------------------------------------------------ la veille : ranger le parvis */
  // au réveil la veille : Marc sur le parvis (fin : la cour rangée ; marcFini : ses deux piles rentrées)
  rangerDebut(fin) {
    this.voir('absents', 'rien');
    this.rangement = { j: new Set(), m: 0, fin, marcFini: false, fini: false };
    const f = this.c.marc();
    f.gestes.g = null; f.p.outil = null; f.p.porte = null; f.ferme = false; f.chemin = null;
    f.p.placer(-80.8, -38.6, Math.PI); f.p.m.groupe.visible = true; f.etat = 'range';
    this.marcVite = 0.5;
    this.marcCaisses(0);
  }
  // Marc : la pile de caisses n (de la remorque plateau au coin rangé du chai), puis la suivante
  marcCaisses(n) {
    const R = this.rangement, f = this.c.marc(), G = f.gestes;
    if (!R) return;
    if (n >= PILES) {
      R.marcFini = true; this.marcVite = 0;
      G.lancer([...G.allerA(() => ({ x: -77.6, z: -51.7 }), () => -Math.PI / 2), ...G.allerA(() => ATTENTE_MARC, () => -Math.PI / 2)], () => { f.etat = 'dehors'; f.l = { x: ATTENTE_MARC.x, z: ATTENTE_MARC.z, h: -Math.PI / 2 }; this.finRangement(); });
      return;
    }
    const k = 'c' + n, [cx, cz] = COIN[k], o = G.objet('caisses', this.geoCaisses, 0.3), Q = { x: cx, z: cz - 0.75 };
    G.lancer([
      ...G.allerA(() => PRISE_CAISSES, () => 0),
      G.prendreObjet(o, w => w.set(CAISSES_PAL.x, CAISSES_PAL.y, CAISSES_PAL.z), TENIR_BAS, () => this.c.parvis.oter(PILE), 0.9),

      ...VERS_CHAI.flatMap(q => G.allerA(() => q, () => f.p.h).slice(0, 1)),
      ...G.allerA(() => Q, () => 0),
      G.poserObjet(o, w => w.set(cx, 0, cz), () => { this.voirCoin(k, true); R.m++; }),
      ...[...VERS_CHAI].reverse().flatMap(q => G.allerA(() => q, () => f.p.h).slice(0, 1)),
    ], () => this.marcCaisses(n + 1));
    this.porteOuverte = true;
  }
  finRangement() {
    const R = this.rangement;
    if (!R || R.fini || !R.marcFini || R.j.size < J_OBJETS.length) return;
    R.fini = true; this.porteOuverte = false; this.reste = true;
    R.fin();
  }
  // le joueur près d'un objet à ranger (à pied, les mains libres) : sa clé, ou null
  objetProche(p) {
    if (!this.rangement || this.roule || this.tient) return null;
    for (const k of J_OBJETS) { const [x, z] = ROULE[k].prise; if (this.objVu[k] && Math.hypot(p.x - x, p.z - z) < 1.6) return k; }
    return null;
  }
  // près de sa place au chai, l'objet qu'on roule
  posable(p) { if (!this.roule) return false; const [x, z] = COIN[this.roule.k]; return Math.hypot(p.x - x, p.z - z) < 1.6; }
  // le prendre : on va à sa poignée, on le saisit ; on le roule devant soi (maj)
  prendre(k, fin) {
    const G = this.c.gestes, R = ROULE[k], [ox, oz] = R.prise;
    let m = this.roules[k];
    if (!m) { m = this.roules[k] = new THREE.Mesh(compacter(fusion(this.P.geos[k]())), MAT); m.castShadow = true; m.visible = false; this.c.scene.add(m); }
    // (du côté de sa poignée : il garde le cap qu'il avait dans le décor)
    const h0 = -R.rot, P = { x: ox - Math.sin(h0) * R.d, z: oz - Math.cos(h0) * R.d };
    G.lancer([...G.allerA(() => P, () => h0), {
      duree: 0.45, debut: () => { this.voirObjet(k, false); m.visible = true; this.roule = { k, m }; this.tenir(R); this.suivre(); son(this.c, 'tap'); },
      maj: (dt, t) => { G.immobile(dt, t); this.suivre(); },
    }], fin);
  }
  // les mains sur la poignée (anim.js : la pose de qui porte)
  tenir(R) {
    const j = this.J.joueur, E = j.m.echelle, q = this.poignee;
    if (q.parent !== j.m.groupe) j.m.groupe.add(q);
    q.position.set(0, R.y / E, R.main / E); q.userData.demi = R.demi; q.scale.setScalar(1);
    j.porte = q;
  }
  // l'objet roulé suit le joueur, devant lui, posé au sol
  suivre() {
    const r = this.roule;
    if (!r) return;
    const j = this.J.joueur, R = ROULE[r.k], x = j.pos.x + Math.sin(j.h) * R.d, z = j.pos.z + Math.cos(j.h) * R.d;
    r.m.position.set(x, sol(x, z), z); r.m.rotation.y = j.h + R.rot;
  }
  // le poser à sa place, au chai
  poser(fin) {
    const r = this.roule, G = this.c.gestes;
    if (!r) return;
    const [x, z, h] = COIN[r.k], j = this.J.joueur, R = ROULE[r.k];
    const a = Math.atan2(x - j.pos.x, z - j.pos.z), P = { x: x - Math.sin(a) * R.d, z: z - Math.cos(a) * R.d };
    let x0 = 0, z0 = 0, h0 = 0;
    G.lancer([...G.allerA(() => P, () => a), {
      duree: 0.5, debut: () => { x0 = r.m.position.x; z0 = r.m.position.z; h0 = r.m.rotation.y; },
      maj: (dt, t, u) => { G.immobile(dt, t); r.m.position.set(x0 + (x - x0) * u, sol(x, z), z0 + (z - z0) * u); r.m.rotation.y = h0 + Math.atan2(Math.sin(h - h0), Math.cos(h - h0)) * u; },
    }, { action: () => { r.m.visible = false; this.voirCoin(r.k, true); this.lacher(); this.rangement.j.add(r.k); son(this.c, 'tap'); } }], () => { fin?.(r.k); this.finRangement(); });
  }
  lacher() { const j = this.J.joueur; if (j.porte === this.poignee) j.porte = null; this.poignee.removeFromParent(); this.roule = null; }
  get nRanges() { return this.rangement ? this.rangement.j.size : 0; }
  // notre part faite (la cour rangée de notre côté, ou nos trois tables posées) : il ne reste que celle de Marc
  get notrePartFaite() {
    const R = this.rangement, I = this.installation;
    return (!!R && !R.fini && R.j.size >= J_OBJETS.length && !this.roule) || (!!I && !I.fini && I.j.length >= J_MEUBLES.length && !this.tient);
  }

  /* ------------------------------------------------------------ l'installation, au retour de la mairie */
  // fin : tout est posé. Marc sort du chai ; le joueur est descendu du tracteur (main.js)
  installerDebut(fin) {
    this.voir('range', null);
    for (const k of this.meubles.ordre) this.voirMeuble(k, false);
    // (les tables et les bancs, du dessus de leur pile au dessous ; Marc enlève d'abord les sangles)
    const I = this.installation = { j: [], m: [], fin, tables: [5, 4, 3, 2, 1, 0], bancs: [11, 10, 9, 8, 7, 6], fini: false };
    voirPiece(this.c.mRem.materiel, MATERIEL.SANGLES, false);
    const f = this.c.marc();
    f.gestes.g = null; f.p.outil = null; f.p.porte = null; f.ferme = false;
    f.p.placer(PORTE_CHAI.x, PORTE_CHAI.z, -Math.PI / 2); f.p.m.groupe.visible = true; f.etat = 'range';
    this.marcVite = 0.6; this.porteOuverte = true;
    this.marcMeuble(0);
    return I;
  }
  // une pièce de la remorque (t : la table du dessus, b : le banc du dessus, ou son numéro)
  piece(q) { const I = this.installation; return q === 't' ? I.tables.shift() : q === 'b' ? I.bancs.shift() : q; }
  oter(liste) { for (const q of liste) { const k = this.piece(q); if (k !== undefined) voirPiece(this.c.mRem.materiel, k, false); } }
  // le meuble suivant pour le joueur (celui qu'il porte, ou le prochain à prendre), ou null
  get meubleJ() { const I = this.installation; if (I) for (const k of J_MEUBLES) if (!I.j.includes(k)) return k; return null; }
  // la place d'un meuble (x, z, le côté d'où on le pose)
  place(k) {
    const P4 = this.P4, D = this.places || (this.places = {});
    if (D[k]) return D[k];
    if (k.startsWith('table')) { const [x, z] = P4.tables[+k[5]]; return (D[k] = { x, z }); }
    if (k === 'guirlandes') return (D[k] = { x: -90.6, z: -35.4 });
    return (D[k] = { x: P4[k].x, z: P4[k].z });
  }

  // la pièce k sur la remorque (repère de la remorque : remorque.js, surRemorque) ; son dessus, au-dessus du sol
  pos(k, out = v1) { return surRemorque(this.c.mRem, k, out); }
  // le point de la remorque d'où l'on prend une pièce (le flanc le plus proche de p, en face d'elle), au sol
  flanc(p, k, out) {
    const att = this.c.att, P = this.pos(k), loc = att.versMonde(0, 0, P.z, v3), gx = Math.cos(att.h), gz = -Math.sin(att.h);
    const s = (p.x - loc.x) * gx + (p.z - loc.z) * gz >= 0 ? 1 : -1;
    att.versMonde(s * 1.7, 0, P.z, out);
    return out;
  }
  // à côté de la remorque, les mains libres : on peut y prendre une table
  prenable(p) {
    const I = this.installation;
    if (!I || this.tient || this.roule || !this.meubleJ || !I.tables.length) return false;
    const att = this.c.att, P = this.pos(I.tables[0]), c = att.versMonde(P.x, 0, P.z, v1);
    return Math.hypot(p.x - c.x, p.z - c.z) < 3.4 && Math.hypot(p.x - att.pos.x, p.z - att.pos.z) < 5;
  }
  // l'étiquette « Prendre une table » : au-dessus de la pile de tables
  get ouPrendre() { const I = this.installation, P = this.pos(I && I.tables.length ? I.tables[0] : 0); return this.c.att.versMonde(P.x, 1.9, P.z, V0); }
  prendreMeuble(fin) {
    const k = this.meubleJ, G = this.c.gestes, j = this.J.joueur;
    if (!k) return;
    const I = this.installation, piece = I.tables[0], o = G.objet('table', this.geoTable, 0.5), P = this.flanc(j.pos, piece, { x: 0, y: 0, z: 0 });
    const att = this.c.att, Rm = this.pos(piece, { x: 0, y: 0, z: 0 }), A = att.versMonde(0, 0, Rm.z, { x: 0, y: 0, z: 0 });
    G.lancer([...G.allerA(() => P, () => Math.atan2(A.x - P.x, A.z - P.z)),
      G.prendreObjet(o, w => { att.versMonde(Rm.x, 1.06 + Rm.y, Rm.z, w); return w; }, TENIR, () => { this.oter(INSTALLE[k].prise); }, 0.9)],
    () => { this.tient = { k, o }; fin?.(k); });
  }
  // près de sa place, la table portée
  posableMeuble(p) { if (!this.tient) return false; const c = this.place(this.tient.k); return Math.hypot(p.x - c.x, p.z - c.z) < 2.4; }
  poserMeuble(fin) {
    const t = this.tient, G = this.c.gestes, j = this.J.joueur;
    if (!t) return;
    const c = this.place(t.k), a = Math.atan2(c.x - j.pos.x, c.z - j.pos.z), P = { x: c.x - Math.sin(a) * 1.35, z: c.z - Math.cos(a) * 1.35 };
    G.lancer([...G.allerA(() => P, () => a), G.poserObjet(t.o, w => w.set(c.x, sol(c.x, c.z) + 0.05, c.z), () => {
      this.oter(INSTALLE[t.k].pose); this.voirMeuble(t.k, true); this.installation.j.push(t.k); this.tient = null;
    })], () => { fin?.(t.k); this.finInstallation(); });
  }
  // Marc : le meuble n de sa liste ; de la remorque (ou du chai) à sa place, puis le suivant
  marcMeuble(n) {
    const I = this.installation, f = this.c.marc(), G = f.gestes;
    if (!I) return;
    if (n >= M_MEUBLES.length) {
      // tout est posé de son côté : il attend à côté de la remorque
      const P = this.flanc({ x: -92, z: -44 }, 0, { x: 0, y: 0, z: 0 });
      G.lancer([...G.allerA(() => ({ x: P.x - 1.2, z: P.z }), () => Math.PI / 2)], () => { f.etat = 'dehors'; f.l = { x: f.p.pos.x, z: f.p.pos.z, h: f.p.h }; I.marcFini = true; this.finInstallation(); });
      return;
    }
    const k = M_MEUBLES[n], D = INSTALLE[k], c = this.place(k), e = [];
    let o;
    if (D.chai) {
      const tb = k.startsWith('table');
      o = G.objet(tb ? 'table' : k, k === 'bar' ? this.geoPlanche : tb ? this.geoTable : this.geoCarton, k === 'bar' ? 0.32 : tb ? 0.5 : 0.24);
      e.push(...G.allerA(() => PORTE_CHAI, () => Math.PI / 2), ...G.allerA(() => DEDANS_CHAI, () => Math.PI / 2));
      e.push(G.prendreObjet(o, w => w.set(DEDANS_CHAI.x + 0.6, tb ? 0.5 : 0.2, DEDANS_CHAI.z), TENIR, () => {}, 0.8));
      e.push(...G.allerA(() => PORTE_CHAI, () => -Math.PI / 2));
    } else {
      const piece = D.prise[0] === 't' ? I.tables[0] : D.prise[0], att = this.c.att, Rm = this.pos(piece, { x: 0, y: 0, z: 0 }), P = { x: 0, y: 0, z: 0 }, A = { x: 0, y: 0, z: 0 };
      o = G.objet(D.prise[0] === 't' ? 'table' : 'enceinte', D.prise[0] === 't' ? this.geoTable : this.geoEnceinte, D.prise[0] === 't' ? 0.5 : 0.2);
      e.push(...G.allerA(() => this.flanc(c, piece, P), () => { att.versMonde(0, 0, Rm.z, A); return Math.atan2(A.x - P.x, A.z - P.z); }));
      e.push(G.prendreObjet(o, w => { att.versMonde(Rm.x, 1.06 + Rm.y, Rm.z, w); return w; }, D.prise[0] === 't' ? TENIR : TENIR_BAS, () => this.oter(D.prise), 0.9));
    }
    const vers = { x: 0, z: 0 };
    e.push(...G.allerA(() => { const a = Math.atan2(c.x - f.p.pos.x, c.z - f.p.pos.z); vers.x = c.x - Math.sin(a) * 1.4; vers.z = c.z - Math.cos(a) * 1.4; return vers; }, () => Math.atan2(c.x - vers.x, c.z - vers.z)));
    if (k === 'guirlandes') e.push({ duree: 1.4, maj: (dt, t) => G.immobile(dt, t) }); // (il accroche la banderole à l'arche, les guirlandes)
    e.push(G.poserObjet(o, w => w.set(c.x, sol(c.x, c.z) + (k === 'guirlandes' ? 1.6 : 0.05), c.z), () => {
      this.oter(D.pose); this.voirMeuble(k, true); I.m.push(k);
    }));
    G.lancer(e, () => this.marcMeuble(n + 1));
  }
  finInstallation() {
    const I = this.installation;
    if (!I || I.fini || !I.marcFini || I.j.length < J_MEUBLES.length) return;
    I.fini = true; this.marcVite = 0; this.porteOuverte = false;
    this.installation = null;
    this.tracteurARanger = true;
    I.fin();
  }
  get nInstalles() { const I = this.installation; return I ? I.j.length + I.m.length : this.nMeubles; }

  /* ------------------------------------------------------------ la mairie : la palette, le chariot, l'agent municipal */
  // le chariot de la mairie (vert, celui des services techniques) et la palette du comité des fêtes (au sol, sur les
  // fourches) : créés la première fois qu'il en faut
  get chariot() {
    if (!this.cm) {
      const ch = chariot('#4f7a3a'), [auSol, porte] = charges();
      ch.groupe.visible = false; ch.groupe.name = 'chariot de la mairie';
      this.c.scene.add(ch.groupe); this.c.scene.add(auSol);
      this.cm = { ch, auSol, porte, sorti: false };
    }
    return this.cm;
  }
  // Devant la mairie (main.js : voirPortes) : 'veille' (la palette au sol, le chariot garé derrière elle), 'lendemain' (le
  // chariot garé, la place de la palette libre), 'rien' (rentrés : ni l'un ni l'autre, sans rien créer). Pendant un voyage
  // du chariot, ou après, tant qu'on n'est pas loin, rien ne change.
  mairie(etat) {
    if (etat === this.etatMairie || this.lev || (this.apresMairie && etat === 'rien')) return;
    if (this.cm && this.cm.ch.pris) { if (etat === 'rien') return; this.c.rendreEngin?.('eM'); } // (pris par le joueur, engins-pretes.js : on en a besoin, il revient ; sinon il le garde jusqu'au matin)
    this.etatMairie = etat;
    if (etat === 'rien' && !this.cm) return;
    const cm = this.chariot, S = this.P4.materiel, col = this.c.col;
    if (etat === 'rien') {
      cm.sorti = false; cm.ch.groupe.visible = false;
      if (cm.ch.boite) { col.retirer(cm.ch.boite); cm.ch.boite = null; }
      oterDuSol(cm.auSol, col);
      return;
    }
    placerChariot(cm.ch, placeChariotMairie(S), col); cm.ch.gyro.visible = false; cm.sorti = true;
    if (etat === 'veille') poserAuSol(cm.auSol, S, col); else oterDuSol(cm.auSol, col);
  }
  // Le voyage du chariot est-il possible, d'où la remorque s'est arrêtée ? (sens : 1 charger, -1 rendre) ; remorque.js :
  // poseLevage, { ok, raison }
  possible(sens) {
    const cm = this.chariot;
    if (cm.ch.pris) this.c.rendreEngin?.('eM'); // (l'agent municipal en a besoin)
    return poseLevage(this.c.att, this.P4.materiel, sens, this.c.col, [cm.ch.boite, cm.auSol.userData.boite]);
  }
  // L'agent municipal (a : son entrée de gens4) charge la palette (sens 1) ou la reprend (sens -1) : il va rabattre la
  // ridelle, monte sur le chariot (par le marchepied), fait le voyage, en descend, relève la ridelle, revient à sa place et fait signe ; le
  // joueur reste au volant. fin : tout est fait. Rend les poses du voyage (main.js : la caméra cadre la palette et la
  // remorque)
  levage(a, sens, fin) {
    const L = this.possible(sens), cm = this.chariot, G = a.gestes, att = this.c.att, S = this.P4.materiel, A = this.P4.agent;
    // (la ridelle : à côté de la palette sur la remorque, du côté le plus libre ; on y va et on en revient en passant au bout
    // de la palette au sol, du même côté ; on monte et on descend du chariot de ce côté-là)
    const zR = L.zP - 1.85 >= -2.9 ? L.zP - 1.85 : L.zP + 1.85, R = att.versMonde(L.cote * 1.66, 0, zR, { x: 0, y: 0, z: 0 });
    const ax = Math.cos(S.h), az = -Math.sin(S.h), sr = (R.x - S.x) * ax + (R.z - S.z) * az >= 0 ? 1 : -1;
    const via = { x: S.x + ax * sr * 1.9, z: S.z + az * sr * 1.9 }, gar = L.garage, siege = { x: gar.x + ax * sr * 1.05, z: gar.z + az * sr * 1.05 };
    const vers = q => () => Math.atan2(q.x - a.p.pos.x, q.z - a.p.pos.z);
    a.etat = 'range'; G.g = null; a.p.salut = false; a.p.regard = null; a.p.porte = null;
    this.agentVite = 0.7; this.apresMairie = true;
    // (le moteur du chariot : plus fort de près, audio.js chariot)
    const moteur = (x, z, roule, leve) => { const cam = this.c.camera.position, k = Math.max(0, 1 - Math.hypot(x - cam.x, z - cam.z) / 45); this.c.son?.chariot(k * k, roule, leve); };
    G.lancer([...G.allerA(() => via, vers(R)), ...etapesRidelle(G, att, L.cote, zR, true), ...G.allerA(() => via, vers(siege)), ...G.allerA(() => siege, () => gar.h - sr * Math.PI / 2), ...etapesMonterChariot(G, cm.ch)], () => {
      asseoir(a.p, cm.ch); a.p.baisse = undefined; a.etat = 'pilote';
      this.lev = new Levage({ ch: cm.ch, att, G: L, porte: cm.porte, auSol: cm.auSol, conducteur: a.p, col: this.c.col, vite: 1.5, son: n => son(this.c, n), moteur });
      this.lev.fini$ = () => {
        a.etat = 'range';
        G.lancer([...etapesDescendreChariot(G, cm.ch, this.c.scene, sr), ...G.allerA(() => via, vers(R)), ...etapesRidelle(G, att, L.cote, zR, false), ...G.allerA(() => A, () => A.h),
          { action: () => a.p.saluer?.() }, { duree: 0.8, maj: (dt, t) => G.immobile(dt, t) }],
        () => { this.agentVite = 0; a.etat = 'dehors'; a.l = { x: a.p.pos.x, z: a.p.pos.z, h: a.p.h }; a.t = 0; fin(); });
      };
    });
    // (la caméra : vue presque de côté, du côté opposé au tracteur et un peu de celui de la palette : le chariot de profil,
    // la ridelle rabattue, le tracteur au fond ; elle suit le milieu entre la palette et sa place sur la remorque, tiré vers
    // qui travaille, l'agent municipal ou le chariot : maj, cadrer)
    const C = att.versMonde(L.xP, 0, L.zP, { x: 0, y: 0, z: 0 }), tr = att.tr || att, lat = (tr.pos.x - S.x) * ax + (tr.pos.z - S.z) * az;
    L.milieu = { x: (S.x + C.x) / 2, z: (S.z + C.z) / 2 };
    L.cadre = { x: L.milieu.x, z: L.milieu.z, h: S.h + (lat >= 0 ? 1.2 : -1.2) };
    this.cadreLev = L;
    return L;
  }
  // la caméra pendant le voyage du chariot : le milieu, tiré vers le chariot (le devant de ses fourches) ou vers l'agent
  // municipal à pied
  cadrer() {
    const L = this.cadreLev, M = L.milieu, c = L.cadre, a = this.c.agent(), lev = this.lev;
    const x = lev ? lev.x + Math.sin(lev.h) * 1.4 : a.p.pos.x, z = lev ? lev.z + Math.cos(lev.h) * 1.4 : a.p.pos.z;
    c.x = M.x + (x - M.x) * 0.6; c.z = M.z + (z - M.z) * 0.6;
  }
  // un personnage (cercle p, r) repoussé hors du chariot de la mairie qui roule (main.js : horsDesVehicules)
  pousser(p, r) { if (this.lev) this.lev.pousser(p, r); }

  /* ------------------------------------------------------------ à chaque image */
  // dt, t ; ego : le joueur ou son véhicule
  maj(dt, t) {
    // le coin rangé est dessiné avec la halle du chai
    const h = this.c.monde.halleChai.visible && this.coinP.nVu > 0;
    if (this.coin.visible !== h) this.coin.visible = h;
    if (this.roule) this.suivre();
    // (Marc et l'agent municipal pressent le pas : un supplément de leurs gestes ; notre part faite, Marc presse encore le
    // pas, et plus encore quand on ne le regarde pas : on n'attend pas à le regarder finir)
    if (this.marcVite) {
      const f = this.c.marc();
      if (f.etat === 'range' && f.gestes.actif) f.gestes.update(dt * (this.marcVite + (this.notrePartFaite ? (this.vu(f.p.pos.x, f.p.pos.z) ? 2.2 : 6) : 0)), t);
    }
    if (this.agentVite) { const a = this.c.agent(); if (a && a.etat === 'range' && a.gestes.actif) a.gestes.update(dt * this.agentVite, t); }
    // le chariot de la mairie : son voyage (plus vite, doigt posé) ; dessiné de près ; rentré quand on s'est éloigné
    const cm = this.cm;
    if (cm && cm.sorti) {
      // (le chariot et la palette au sol, dessinés de près seulement)
      const cam = this.c.camera.position;
      voirChariot(cm.ch, cam.x, cam.z);
      const vu = !!cm.auSol.userData.boite && cm.ch.groupe.visible;
      if (cm.auSol.visible !== vu) cm.auSol.visible = vu;
      if (this.lev) {
        this.lev.maj(dt * (this.c.accel ? this.c.accel() : 1), t);
        if (this.lev.fini) { const f = this.lev.fini$; this.lev = null; f?.(); }
      }
      if (this.agentVite && this.cadreLev) this.cadrer();
      else if (this.apresMairie && !this.agentVite) {
        const e = this.J.auVolant ? this.J.tr.pos : this.J.joueur.pos, S = this.P4.materiel;
        if (Math.hypot(e.x - S.x, e.z - S.z) > 80) { this.apresMairie = false; this.mairie('rien'); }
      }
    }
    // le reste du parvis, rangé par Marc pendant qu'on va à la mairie : quand on ne le regarde pas
    if (this.reste) {
      let encore = false;
      for (const k of RESTE) {
        if (!this.objVu[k]) continue;
        const O = this.P.objets[k];
        if (!this.vu(O.x, O.z)) { this.voirObjet(k, false); if (k === 'remorque') this.c.parvis.fete('range'); } else encore = true;
      }
      if (!encore) { this.reste = false; this.etat = 'range'; this.c.parvis.fete('range'); this.c.chien.fete = true; }
    }
  }
}
// un son de l'audio du jeu (c.son : audio.js)
function son(c, nom) { if (c.son) c.son.jouer(nom); }
