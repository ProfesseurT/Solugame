// Mission 6 : « La mise en bouteille » (Teddy, 27/12/2026 : « une mission en fin qui fait intervenir un camion de mise en
// bouteille à domicile (un gros camion), et une fois qu'ils sont mis en bouteille, il faut aller les déposer dans le
// souterrain »), la dernière du jeu, au réveil après le vin en vrac (le mardi 22 décembre, dans une partie où tout a tenu) :
// 1. À 7 h, un message de L'Embouteillade : un chantier décommandé, le camion est libre ce matin. On prépare : les matières
//    sèches comptées près du portail (bouteilles, bouchons, palox vides), le vin regardé avec Marc devant le chai (à l'œil et
//    au nez : le personnage ne boit jamais). Dès 8 h, on appelle Fabien (Le bureau) ; après midi, il vient le lendemain.
// 2. Tout prêt, le camion attend au bout de l'allée (embouteilleuse.js) : « Guider le camion » ; il recule tout seul dans la
//    cour, « Stop ! » quand son arrière arrive aux plots (toucher l'écran, E ; trop tôt, il continue ; trop tard, il s'arrête).
// 3. On branche le tuyau de la cuve à l'arrière du camion ; on met la pompe en marche : la ligne tourne (la rinceuse, la
//    tireuse, la boucheuse), puis, à la table de sortie, trois bouteilles mal bouchées à retirer (manquées, Nina les a).
// 4. Six palox pleins au bord de l'allée. Marc a sorti la remorque : on l'attelle, Nina charge au chariot ; le camion,
//    replié au bord de la route, s'en va. 5. Aux Caves du domaine (lieux.souterrain), Sabine décharge (paloxNeufs).
// 6. Au bureau du chai, dans Vitisoft : l'intervention « Mise en bouteille » (pc.js : interv6). La mission est gagnée.
// Fiche : .claude/rules/mission6.md
import * as THREE from 'three';
import { MISE as MX, HABILLAGE as HX } from './textes.js';
import { son } from './audio.js';
import { ecart } from './reseau.js';
import { ouvert, heureDe, dateJeu, jourDe, esc, borne, lisse } from './outils.js';
import { B, C, T, MAT, teinter, compacter, fusion, indexer } from './modeles.js';
import { mains, paloxPoses } from './remorque.js';
import { pompe, tuyau, POMPE } from './mission5.js';
import { sol } from './relief.js';
import { LIGNE } from './embouteilleuse.js';

const RAPPEL = 8, DUREE = 150;               // secondes entre deux aides ; minutes du jeu que prend la mise
const ARRIVEE_MIN = 9 * 60 + 30, MIDI = 12 * 60; // le camion n'est pas là avant ; appelé après midi, il vient le lendemain
// Les places, dans la cour et au bord de l'allée (monde.js : chaiEtBureau, le portail en z = -33,5)
const PRES = 2.6;
export const MATIERES = { x: -99.2, z: -18.2 };                       // devant les palettes de bouteilles vides
const PALETTES = [[-100.7, -18.9], [-100.7, -17.5]], BOUCHONS = { x: -100.6, z: -16.1 };
export const STOCK6 = [-23.5, -22, -20.5].flatMap(z => [0, 0.78].map(y => ({ x: -100.6, z, y, h: -Math.PI / 2 }))); // les six palox
export const CHARIOT6 = { x: -99.2, z: -13.2, h: Math.PI };           // le chariot de l'équipe
const MARC_VIN = { x: -78.9, z: -50.9, h: -Math.PI / 2 };             // Marc, devant la grande porte, un verre à la main
const GUIDE = { x: -85.2, z: -50.4 };                                 // d'où l'on guide, du côté du chauffeur
const FIN_AVANT = 0.9;                                                // les plots : à 0,9 m du bout du chemin de recul
const LENT = 6.5;                                                     // les derniers mètres, au pas
const PLACES = { fabien: { x: -92.9, z: -42.2, h: -Math.PI / 2 }, nina: { x: -90.6, z: -51.4, h: Math.PI * 0.75 }, chariot: { x: -97.9, z: -14.6, h: Math.PI * 0.6 } }; // garé, au sol
const JOUEUR_L = [-1.72, -1.15], NINA_L = [-1.78, 0.35], FABIEN_L = [-1.86, 4.9], FABIEN_T = [-1.86, 7.3], NINA_S = [-1.78, 1.95]; // T : pendant la tireuse ; S : à la sortie, elle laisse la place
// // sur la passerelle (repère de la remorque)
const Y_L = 1.215;                                                    // le dessus de la passerelle
const V_TAPIS = 1.0, RATEES = 3;
const TIENT = { d: [-0.16, 0.92, 0.36], g: [0.16, 0.92, 0.36] };      // les mains au bord du tapis

/* les matières sèches : deux palettes de bouteilles vides sous film (des couches et leurs intercalaires), les cartons de
   bouchons ; les six palox vides ; les plots */
function geoMatieres() {
  const L = [], b = g => teinter(g, '#b48c56', T.bois);
  for (const [x, z] of PALETTES) {
    const y0 = sol(x, z);
    for (const d of [-0.42, 0, 0.42]) L.push(b(B(1.0, 0.09, 0.1, '#9c7646', x, y0 + 0.045, z + d)));
    L.push(b(B(1.0, 0.03, 1.2, '#b48c56', x, y0 + 0.105, z)));
    for (let k = 0; k < 5; k++) L.push(teinter(B(0.95, 0.29, 1.14, k % 2 ? '#9dbfae' : '#a9c9b8', x, y0 + 0.28 + k * 0.32, z), k % 2 ? '#9dbfae' : '#a9c9b8', T.lisse), B(0.97, 0.03, 1.16, '#d8c7a2', x, y0 + 0.44 + k * 0.32, z));
    L.push(b(B(1.0, 0.05, 1.2, '#b48c56', x, y0 + 1.75, z)));
  }
  const { x, z } = BOUCHONS, y0 = sol(x, z);
  L.push(b(B(0.8, 0.1, 0.9, '#9c7646', x, y0 + 0.05, z)));
  for (const [dx, y, dz] of [[-0.18, 0.1, -0.2], [-0.18, 0.1, 0.22], [0.2, 0.1, -0.2], [0.2, 0.1, 0.22], [0, 0.44, 0]]) L.push(B(0.36, 0.34, 0.4, '#c59a63', x + dx, y0 + y + 0.17, z + dz), B(0.07, 0.345, 0.405, '#e2cfa4', x + dx, y0 + y + 0.17, z + dz));
  return compacter(indexer(fusion(L)));
}
function geoPaloxVide() {
  const L = [], B2 = '#b48c56', B3 = '#9c7646', bo = (g, c) => teinter(g, c, T.bois);
  for (const z of [-0.42, 0, 0.42]) L.push(bo(B(1.2, 0.1, 0.1, B3, 0, 0.05, z), B3));
  L.push(bo(B(1.18, 0.03, 0.98, B2, 0, 0.115, 0), B2));
  for (const s of [1, -1]) { for (const t of [1, -1]) L.push(bo(B(0.07, 0.66, 0.07, B3, s * 0.565, 0.43, t * 0.465), B3)); for (let k = 0; k < 3; k++) L.push(bo(B(0.03, 0.17, 0.98, B2, s * 0.6, 0.23 + k * 0.215, 0), B2), bo(B(1.17, 0.17, 0.03, B2, 0, 0.23 + k * 0.215, s * 0.49), B2)); }
  return compacter(indexer(fusion(L)));
}
function geoPlots(P) {
  const L = [];
  for (const [x, z] of P) { const y = sol(x, z); L.push(B(0.36, 0.04, 0.36, '#2b2d32', x, y + 0.02, z), C(0.035, 0.14, 0.62, 10, '#e8672a', x, y + 0.35, z), C(0.076, 0.1, 0.13, 10, '#f3f1ea', x, y + 0.37, z)); }
  return compacter(indexer(fusion(L)));
}

const REG = new THREE.Vector3(), RAT = { x: 0, y: 0, z: 0 };
export class Mise {
  // jeu : main.js ; w : jeu.miseMonde (le camion, son chemin, les gens, la caméra, la remorque, la scène)
  constructor(jeu, w) {
    this.j = jeu; this.w = w; this.etape = 'avant'; this.t = 0; this.horloge = 0;
    this.decor = null; this.tuyaux = []; this.pompeM = null; this.boiteP = null; this.boites = [];
    this.raz();
  }
  raz() {
    if (this.w) this.nettoyer();
    this.lu = false; this.dit = false; this.tFil = null;
    this.rdv = null;                                   // le jour où le camion vient (null : pas encore appelé)
    this.verre = false; this.vin = false;              // les matières sèches comptées, le vin regardé
    this.camion = 'aucun'; this.tCamion = 0;           // aucun, route (au bout de l'allée), gare (dans la cour, ouvert), bord (replié, au bord de la route : la cour est libre), parti
    this.branche = false; this.faite = false; this.charge = false; this.posee = false; // le tuyau ; la mise ; les palox chargés, posés
    this.retirees = 0; this.guidage = null;            // les bouteilles mal bouchées attrapées ; au poil, bien, tard
    this.interv = false; this.minInterv = null; this.brouillon = null; // l'intervention (pc.js : interv6)
    this.occupe = false; this.scene = null; this.jeu = null; this.cam = null; // jeu : ce qu'un toucher fait (stop, retirer)
    this.message = MX.message.apercu; this.fil = 'mise';
    this.objAff = null; this.itin = null; this.tItin = 0; this.tObj = 0; this.tRappel = 0; this.aideCle = null; this.aideT = -1e9; this.marcDit = false;
  }
  get actif() { return this.etape !== 'avant'; }
  get att() { return this.w.att; }
  get attelee() { return this.w.att.attelee; }
  get enTracteur() { return this.j.auVolant && this.j.veh.genre === 'tracteur'; }
  get marcLa() { return ouvert(this.j.minutes, 'domaine'); }
  get aujourdhui() { return jourDe(this.j.minutes); }
  get tot() { return heureDe(this.j.minutes) < 8 * 60; }                 // Fabien ne répond pas encore
  get joignable() { const h = heureDe(this.j.minutes); return h >= 8 * 60 && h < 18 * 60; }
  get prete() { return this.verre && this.vin; }
  occupeAvec(id) { return (id === 'salarie' || id === 'caves' || id === 'fabien' || id === 'nina') && this.actif && this.occupe; }
  // Marc : là pour regarder le vin, puis à la pompe, puis à la remorque (main.js : gens3, s'il ressort le matin)
  veut(id) { return id === 'salarie' && this.etape === 'jour' && !(this.attelee && this.charge) && !this.posee; }

  /* ------------------------------------------------------------ déroulé */
  demarrer() { // au réveil (main.js : dormir, jourMise), ou lancée depuis l'accueil
    this.raz(); this.etape = 'debut'; this.t = 0; this.installer();
    this.j.hud.banniere(...MX.bannieres.titre(dateJeu(this.aujourdhui)), 4.5);
  }
  aller(e) { this.etape = e; this.t = 0; this.itin = null; this.tObj = 0; }
  partieFin(minutes) { // le jeu fini (main.js : finDuJeu)
    this.raz();
    Object.assign(this, { lu: true, dit: true, rdv: Math.floor(minutes / 1440), verre: true, vin: true, camion: 'parti', branche: true, faite: true, charge: true, posee: true, retirees: 3, interv: true, minInterv: minutes, etape: 'libre' });
    const o = this.instantane(); this.raz(); this.etape = 'avant';
    return o;
  }
  // La sauvegarde (main.js : sauver) : hors des scènes ; à la reprise on est au domaine, à pied, la remorque dételée
  get stable() { return ['debut', 'jour', 'fin', 'dodo', 'libre'].includes(this.etape) && !this.occupe && !this.scene && !this.j.gestes.actif && this.j.mission.appelEnCours !== 'mise'; }
  instantane() {
    return {
      etape: this.etape === 'debut' ? 'jour' : this.etape === 'fin' ? 'dodo' : this.etape, lu: this.lu || this.etape !== 'debut',
      rdv: this.rdv, verre: this.verre, vin: this.vin, camion: this.camion === 'route' ? 'aucun' : this.camion, branche: this.branche, faite: this.faite,
      charge: this.charge, posee: this.posee, ret: this.retirees, interv: this.interv, minI: this.minInterv,
      // (les portes ouvertes et le vrac, bouclés, que la mission 6 suit : main.js les remet avant elle)
      vrac: this.j.vrac ? this.j.vrac.instantane() : null,
    };
  }
  reprendre(o) {
    this.raz();
    this.lu = !!o.lu; this.dit = true; this.rdv = Number.isFinite(o.rdv) ? o.rdv : null; this.verre = !!o.verre; this.vin = !!o.vin;
    this.posee = !!o.posee; this.charge = !!o.charge || this.posee; this.faite = !!o.faite || this.charge; this.branche = !!o.branche || this.faite;
    this.camion = this.charge ? 'parti' : this.faite ? 'bord' : this.branche ? 'gare' : o.camion === 'gare' ? 'gare' : 'aucun'; this.tCamion = 4;
    this.retirees = o.ret || 0; this.interv = !!o.interv; this.minInterv = Number.isFinite(o.minI) ? o.minI : null; this.marcDit = this.faite;
    this.aller(o.etape === 'debut' ? 'jour' : o.etape || 'jour');
    this.installer();
    if (!this.lu) this.notifier('messages', MX.message.apercu, 'mise');
  }
  /* ce qui se voit d'après l'état : les matières sèches, le camion ouvert dans la cour et son équipe, le tuyau, les palox
     pleins, la remorque et Marc, les palox neufs aux Caves */
  installer() {
    this.nettoyer();
    const w = this.w, S = this.j.souterrain;
    S.montrerNeufs(this.posee ? 6 : 0);
    if (!['debut', 'jour'].includes(this.etape)) { this.gens(false); return; }
    if (!this.charge) this.poserDecor();
    if (this.camion === 'gare') { w.E.vider(); w.RECUL.placer(w.E, this.sGare); w.E.ouvrir(1); w.E.groupe.visible = true; w.E.heurter(w.col); }
    if (this.camion === 'bord') this.auBord();
    this.gens(this.camion === 'gare' || this.camion === 'bord');
    if (this.branche && !this.faite) this.brancher(1);
    if (this.faite && !this.posee) this.sortirRemorque();
    else if (!this.faite) w.marcA(MARC_VIN);
  }
  // le camion replié, au bord de la départementale : la cour et le portail libres pour le tracteur
  auBord() { const w = this.w; w.E.heurter(null); w.E.vider(); w.E.ouvrir(0); w.DEPART.placer(w.E, w.DEPART.long); w.E.groupe.visible = true; w.E.heurter(w.col); this.camion = 'bord'; }
  get sGare() { return this.w.RECUL.long - FIN_AVANT; }
  nettoyer() {
    const w = this.w; if (!w || !w.E) return;
    w.E.heurter(null); w.E.ouvrir(0); w.E.groupe.visible = false; this.debrancher(); w.ticket(null);
    if (this.decor) this.decor.g.visible = false;
    for (const b of this.boites) w.col.retirer(b); this.boites = [];
    this.gens(false);
  }
  // les matières sèches, les palox (vides : les k derniers ; pleins : les n premiers)
  poserDecor() {
    const w = this.w;
    if (!this.decor) {
      const g = new THREE.Group(); g.name = 'matières sèches'; w.scene.add(g);
      const mk = geo => { const m = new THREE.Mesh(geo, MAT); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); g.add(m); return m; };
      const M4 = new THREE.Matrix4(), v = new THREE.InstancedMesh(geoPaloxVide(), MAT, 6);
      [...STOCK6].reverse().forEach((S, k) => v.setMatrixAt(k, M4.makeRotationY(S.h + Math.PI / 2).setPosition(S.x, sol(S.x, S.z) + S.y, S.z)));
      v.castShadow = v.receiveShadow = true; v.matrixAutoUpdate = false; v.computeBoundingSphere(); g.add(v);
      const p = paloxPoses(STOCK6); g.add(p);
      const [x, z] = w.RECUL.point(this.sGare), c = [[x - 1.55, z - 2.35], [x + 1.55, z - 2.35]];
      this.decor = { g, secs: mk(geoMatieres()), plots: mk(geoPlots(c)), vides: v, pleins: p };
    }
    const D = this.decor; D.g.visible = true;
    D.secs.visible = !this.faite; D.plots.visible = !this.faite; this.palox(this.faite ? 6 : 0);
    for (const b of this.boites) w.col.retirer(b);
    this.boites = [w.col.boite(-101.25, -24.2, -100, -19.8)];
    if (!this.faite) this.boites.push(w.col.boite(-101.3, -19.6, -100.1, -15.6));
  }
  palox(n) { const D = this.decor; if (!D) return; D.pleins.userData.montrer(n); D.vides.count = 6 - n; D.vides.visible = n < 6; }
  // Fabien et Nina : à leur place dans la cour, ou absents
  gens(la) {
    const bord = this.camion === 'bord'; // (Fabien au volant ; Nina à côté de son chariot)
    for (const [f, P] of [[this.w.fabien, PLACES.fabien], [this.w.nina, bord ? PLACES.chariot : PLACES.nina]]) {
      if (!f) continue;
      f.gestes.g = null; f.p.outil = null; f.p.assis = null; const vu = la && !(bord && f === this.w.fabien); f.etat = vu ? 'dehors' : 'dedans'; f.p.m.groupe.visible = vu; f.l0 = f.l = { ...P };
      if (vu) f.p.placer(P.x, P.z, P.h);
    }
    this.w.chariot(la);
  }
  // la remorque vide au bord de l'allée, Marc à côté (partie reprise, déjà chargée : les palox dessus)
  sortirRemorque() { this.j.remorque.preparer(this.charge); this.j.souterrain.montrerPalox(0, true); }
  aider(lignes, cle) {
    if (!lignes || this.tRappel > 0 || (cle === this.aideCle && this.horloge - this.aideT < 25)) return;
    this.j.hud.dire(lignes); this.tRappel = RAPPEL; this.aideCle = cle; this.aideT = this.horloge;
  }
  notifier(app, msg, fil) { if (msg) this.message = msg; if (fil) this.fil = fil; this.j.tel.notifier(app); son.jouer('vibre'); }
  messageLu() {
    if (this.lu) return;
    this.lu = true;
    if (this.etape === 'debut') this.aller('jour');
    this.j.hud.dire(MX.dialogues.lu);
  }

  // La nuit (l'équipe, Marc ou les Caves fermés), quand rien ne reste à faire seul : la clé de l'objectif
  get nuit() {
    if (this.etape !== 'jour' || !this.lu || this.occupe || this.scene || this.posee) return null;
    if (this.charge) return this.marcLa ? null : 'caves';
    if (!this.marcLa) return 'marc';
    if (this.camion === 'gare') return null;
    if (this.rdv !== null) return this.prete && this.aujourdhui < this.rdv ? 'demain' : null;
    return this.prete && !this.joignable && !this.tot ? 'appel' : null;
  }
  get prochain() {
    const L = this.j.lieux, N = MX.lieux;
    if (this.occupe || this.scene || this.etape !== 'jour' || !this.lu) return null;
    if (this.nuit) return { lieu: L.maison, nom: 'Maison' };
    if (this.camion === 'aucun') {
      if (this.rdv === null && this.joignable) return null;
      return !this.verre ? { lieu: MATIERES, nom: N.verre } : !this.vin ? { lieu: this.w.lieuVin, nom: N.vin } : null;
    }
    if (this.camion === 'route') return { lieu: GUIDE, nom: N.guider };
    if (!this.faite) return this.branche ? { lieu: POMPE, nom: N.pompe } : { lieu: this.prise, nom: N.tuyau };
    if (!this.charge) return { lieu: this.j.remorque.approche, nom: N.remorque };
    if (!this.posee) return this.attelee ? { lieu: L.souterrain.stock, nom: 'Caves du domaine' } : { lieu: this.j.remorque.approche, nom: N.remorque };
    return this.interv || this.j.dedans === 'bureau' || this.j.pc.ouvert ? null : { lieu: L.pc, nom: 'Bureau du chai' };
  }
  get cible() { if (this.etape === 'dodo') return this.j.lieux.maison; const p = this.prochain; return p ? p.lieu : null; }
  get nomCible() { if (this.etape === 'dodo') return 'Maison'; const p = this.prochain; return p ? p.nom : ''; }
  get route() {
    const c = this.cible; if (!c) return null;
    const j = this.j, o = j.auVolant ? j.tr.pos : j.joueur.pos;
    if (!this.itin || this.itin.c !== c || Math.hypot(this.itin.x - c.x, this.itin.z - c.z) > 3) this.itin = { c, x: c.x, z: c.z, pts: (this.attelee ? j.reseauAttele : j.reseau).itineraire(o, c) };
    return this.itin.pts;
  }
  get vehiculeVoulu() { return this.etape === 'jour' && this.faite && !this.posee && !this.occupe && !this.scene && !this.nuit ? { v: 'tracteur', raison: 'pleins' } : null; }
  get objectif() {
    const e = this.etape, O = MX.objectifs;
    if (e === 'avant') return null;
    if (e === 'debut' || !this.lu) return O.message;
    if (e !== 'jour') return O[e];
    if (this.scene) return O[this.scene];
    const n = this.nuit; if (n) return O.nuit[n];
    if (this.camion === 'aucun') {
      if (this.rdv === null && this.joignable) return O.appeler;
      return !this.verre ? O.verre : !this.vin ? O.vin : this.rdv === null ? O.attendre : O.arrive;
    }
    if (this.camion === 'route') return O.guider;
    if (!this.faite) return this.branche ? O.pompe : O.tuyau;
    if (!this.posee) {
      if (!this.attelee) return this.enTracteur ? O.atteler : this.charge ? O.rechercher : O.tracteur; // (rechercher : une partie reprise, la remorque chargée mais dételée)
      if (!this.enTracteur) return O.reprendre;
      return this.j.souterrain.dedans(this.j.tr.pos.x, this.j.tr.pos.z, this.j.tr.pos.y) ? O.cavesDedans : O.caves;
    }
    return this.interv ? O.fin : this.j.pc.ouvert ? O.intervPC : O.interv;
  }

  update(dt) {
    const j = this.j, hud = j.hud;
    if (this.etape === 'avant') return;
    this.t += dt; this.horloge += dt; this.tRappel = Math.max(0, this.tRappel - dt);
    if (this.itin && (this.tItin -= dt) <= 0) { this.tItin = 0.5; if (ecart(this.itin.pts, j.auVolant ? j.tr.pos : j.joueur.pos) > 25) this.itin = null; }
    switch (this.etape) {
      case 'debut':
        if (this.t > 1.2 && !this.dit) { this.dit = true; hud.dire(MX.dialogues.reveil(dateJeu(this.aujourdhui))); this.notifier('messages', MX.message.apercu, 'mise'); }
        if (this.t > 25 && this.dit) this.messageLu();
        break;
      case 'jour': this.jour(dt); break;
      case 'fin': if (this.t > 6 && !j.pc.ouvert && !j.tel.ouvert) { this.aller('dodo'); j.finMission6(); } break;
    }
    if ((this.tObj -= dt) <= 0) { this.tObj = 0.1; const o = this.objectif; if (o && o !== this.objAff) { this.objAff = o; hud.objectif(o); } }
  }
  jour(dt) {
    const j = this.j, L = j.lieux, D = MX.dialogues;
    if (this.occupe || this.scene || j.gestes.actif || j.tel.ouvert || j.pc.ouvert || !this.lu) return;
    // tout est prêt, le rendez-vous est pris : le camion arrive au bout de l'allée (jamais avant 9 h 30, jamais la nuit)
    if (this.camion === 'aucun' && this.prete && this.rdv !== null && this.aujourdhui >= this.rdv && this.marcLa && !j.dedans && !j.auVolant && !j.hud.parle && (this.tCamion -= dt) <= 0) { this.arriver(); return; }
    if (!this.faite || this.posee) return;
    const v = j.auVolant ? Math.abs(j.tr.v) : 0, arrete = !j.auVolant || v < 0.6, R = j.remorque, marc = this.w.marc;
    if (!this.attelee) {
      if (j.distance(this.att.pos) > 14 && j.distance(R.approche) > 6) return;
      if (!arrete) return;
      if (!this.marcLa || !marc || marc.etat === 'dedans') { this.aider(D.marcRentre, 'marc'); return; }
      if (!j.auVolant) { if (!this.marcDit && j.distance(this.att.pos) < 9) { this.marcDit = true; j.hud.dire(D.chercher); } return; }
      if (!this.enTracteur) this.aider(D.pasTracteur, 'remorque');
      else if (R.peutAtteler()) this.atteler();
      else this.aider(D.timon, 'remorque');
      return;
    }
    const S = L.souterrain;
    if (this.charge && (this.enTracteur ? v < 2.5 && j.distance(S.stock) < 7 : arrete && j.distance(S.gardien) < 5)) {
      if (!this.marcLa) { if (arrete) this.aider(D.cavesFermees(heureDe(j.minutes) < 7 * 60), 'caves'); }
      else if (this.enTracteur) this.deposer();
      else this.aider(D.cavesSansRemorque, 'caves');
    }
  }

  // à chaque image (main.js) : les phares, le gyrophare, ce que voient les voitures ; le soir, l'équipe s'en va, elle revient le matin
  vivre(dt) {
    const w = this.w, E = w.E, vu = E.groupe.visible, O = w.obstacles;
    const loin = !vu; if (loin) { if (O[0].x !== 9999) for (const o of O) o.x = o.z = 9999; return; }
    const T = E.K.groupe.position, W = E.monde(0, 0, 1, this._o || (this._o = {}));
    O[0].x = T.x; O[0].z = T.z; O[1].x = W.x; O[1].z = W.z;
    E.phares(this.occupe || this.camion === 'route' ? Math.max(0.12, w.nuit()) : 0);
    if (E.gyro.visible = this.camion === 'route' || this.scene === 'guider' || this.scene === 'recule') E.gyro.rotation.y += dt * 7;
    if ((this.camion === 'gare' || this.camion === 'bord') && !this.occupe && w.nina && this.marcLa !== w.nina.p.m.groupe.visible) this.gens(this.marcLa);
  }
  // la caméra d'une scène (this.cam : [x, y, z, visé x, y, z, plan]) : d'un coup d'un plan à l'autre, sans à-coup dans un plan ;
  // un écran en hauteur recule un peu
  camera(dt, C) {
    const V = this.cam; if (!V) { this.planVu = null; return false; }
    const c = C.c, k = c.aspect < 0.8 ? 1.42 : 1;
    c.position.set(V[3] + (V[0] - V[3]) * k, V[1] + (k - 1) * 0.9, V[5] + (V[2] - V[5]) * k); REG.set(V[3], V[4], V[5]);
    // (un écran en hauteur, à la sortie de la ligne : le regard va chercher la mal bouchée, au bord de l'image sinon)
    if (k > 1 && this.scene === 'retirer' && this.w.E.sR >= 0) { const P = this.w.E.ouRatee(RAT); this.suitR = Math.min(1, (this.suitR || 0) + dt * 2.5); REG.x += (P.x - REG.x) * 0.75 * this.suitR; REG.z += (P.z - REG.z) * 0.75 * this.suitR; } else this.suitR = 0;
    c.lookAt(REG);
    if (Math.abs(c.fov - C.fovBase) > 0.02) { c.fov = C.fovBase; c.updateProjectionMatrix(); }
    C.fovPose = c.fov; C.fovPlus = 0; C.pos.copy(c.position); C.regard.copy(REG); C.pret = false; this.planVu = V[6];
    return true;
  }

  /* ------------------------------------------------------------ à pied : ce qui se touche (main.js : l'étiquette, E) */
  // la prise du vin, à l'arrière du camion garé
  get prise() { const P = this._prise || (this._prise = { x: 0, y: 0, z: 0 }); return this.w.E.monde(0.95, 1.42, -2.75, P); }
  // ce qu'on peut faire ici : { x, y, z (l'étiquette), t (son texte), k }, ou null
  get offre() {
    const j = this.j;
    if (this.etape !== 'jour' || !this.lu || this.occupe || this.scene || j.auVolant || j.dedans || j.gestes.actif) return null;
    const E = MX.etiquettes, o = (P, y, k, r = PRES) => (j.distance(P) < r ? { x: P.x, y, z: P.z, t: E[k], k } : null);
    if (!this.verre) { const a = o(MATIERES, 1.9, 'verre', 3.2); if (a) return a; }
    if (!this.vin && this.w.marc && this.w.marc.etat === 'dehors') { const P = this.w.marc.p.pos, a = o(P, 2.25, 'vin', 3); if (a) return a; }
    if (!this.marcLa) return null;
    if (this.camion === 'route') return o(GUIDE, 1.9, 'guider', 5);
    if (this.camion === 'gare' && !this.faite) return this.branche ? o(POMPE, 1.5, 'pompe', 2.3) : o(this.prise, 2.0, 'tuyau', 3);
    return null;
  }
  agir() {
    const o = this.offre; if (!o) return false;
    ({ verre: () => this.compter(), vin: () => this.regarder(), guider: () => this.guider(), tuyau: () => this.poserTuyau(), pompe: () => this.lancer() })[o.k]();
    return true;
  }
  // un toucher pendant une scène (main.js : agir, toucher) : « Stop ! », « La retirer ! »
  toucher() { const f = this.jeu; if (!f) return false; f(); return true; }
  // l'étiquette du jeu en cours : { x, y, z, t } ou null
  get etiquetteJeu() { return this.jeu ? this.etqJ : null; }

  compter() {
    const j = this.j, G = j.gestes, P = { x: MATIERES.x - 0.1, z: MATIERES.z };
    this.occupe = true; j.hud.vider();
    G.lancer([...G.allerA(() => P, () => -Math.PI / 2), { action: () => { j.joueur.outil = { d: [-0.2, 1.15, 0.5], g: [0.12, 1.0, 0.42] }; j.hud.dire(MX.dialogues.verre); } },
      { duree: 1.7, maj: (dt, t, u) => { j.joueur.outil.d[0] = -0.3 + 0.5 * u; j.joueur.outil.d[1] = 1.2 + 0.14 * Math.sin(u * 14); G.immobile(dt, t); } }, { action: () => { j.joueur.outil = null; son.jouer('stylo'); } }],
      () => { this.occupe = false; this.verre = true; this.finPrep(); });
  }
  // Le vin, un verre levé vers le jour : on le regarde, on le sent ; personne ne boit
  regarder() {
    const j = this.j, G = j.gestes, f = this.w.marc, p = f.p, moi = j.joueur, X = p.pos.x, Z = p.pos.z;
    this.occupe = true; j.hud.vider();
    const leve = (q, k) => { q.verre = 1; q.tVerre = 0.4 + 0.75 * k; }; // (anim.js poseBoire : le verre levé, jamais jusqu'à boire)
    G.lancer([...G.allerA(() => ({ x: X - 1.05, z: Z + 0.55 }), () => Math.atan2(1.05, -0.55)),
      { action: () => { f.etat = 'pilote'; p.salut = false; p.regard = null; j.hud.dire(MX.dialogues.vin1); son.jouer('verser'); G.cadre = { x: X - 0.6, z: Z + 0.3, h: 2.5 }; } },
      { maj: (dt, t) => { this.tV = (this.tV || 0) + dt; const k = lisse(borne(this.tV / 1.2, 0, 1)); leve(p, k); leve(moi, k); p.h = Math.atan2(moi.pos.x - X, moi.pos.z - Z); p.sync(dt, t); G.immobile(dt, t); return this.tV > 3.5 && !j.hud.parle; } }],
    () => { this.tV = 0; p.verre = moi.verre = 0; f.etat = 'dehors'; this.occupe = false; this.vin = true; this.finPrep(); });
  }
  finPrep() {
    this.itin = null; son.jouer('succes');
    if (!this.prete) return;
    this.j.hud.banniere(...MX.bannieres.pret, 3);
    if (this.rdv === null) this.j.hud.dire(MX.dialogues.pret);
    this.tCamion = 3;
  }
  // Le camion au bout de l'allée : l'heure avance jusqu'à 9 h 30 (derrière un fondu), le klaxon
  arriver() {
    const j = this.j, w = this.w, E = w.E;
    this.occupe = true; w.couper(); j.hud.vider();
    j.gestes.lancer(w.fondu(() => {
      w.liberer(); // (les véhicules laissés dans l'allée ou la cour : à leur place)
      if (heureDe(j.minutes) < ARRIVEE_MIN) w.heure(this.aujourdhui * 1440 + ARRIVEE_MIN);
      E.vider(); E.ouvrir(0); w.RECUL.placer(E, 0); E.groupe.visible = true; E.heurter(w.col); this.camion = 'route'; w.recadrer();
    }), () => { this.occupe = false; this.itin = null; son.jouer('klaxonCar'); j.hud.dire(MX.dialogues.portail); });
  }
  /* Guider : le camion recule tout seul ; une vue de la route, une vue de l'allée, puis de la cour, par-dessus l'épaule ;
     les derniers mètres au pas, « Stop ! » ; il finit toujours aux plots */
  guider() {
    const j = this.j, w = this.w, E = w.E, G = j.gestes, D = MX.dialogues, Q = w.RECUL, but = this.sGare, lent = but - LENT, moi = j.joueur;
    let s = 0, v = 0, stop = false, tBip = 0, essais = 0; const h = Math.atan2(-3.2, 14);
    this.occupe = true; this.scene = 'guider'; this.objAff = null; w.relacher(); j.hud.vider(); E.heurter(null);
    const vue = (c, k) => { this.cam = [...c, k]; };
    G.lancer([...G.allerA(() => GUIDE, () => h), { action: () => { j.hud.dire(D.guide); moi.salut = true; vue([-95.2, 3.3, -3.5, -109, 2.1, 8], 0); G.cadre = { x: GUIDE.x, z: GUIDE.z, h }; } },
      { maj: (dt, t) => {
        G.immobile(dt, t); moi.salut = true;
        const loin = s < lent, vit = stop ? 0 : loin ? 4.6 : 1.15;
        v += borne(vit - v, -2.4 * dt, 1.6 * dt); if (loin) v = Math.min(v, Math.sqrt(1.3 + 2.4 * (lent - s))); s = Math.min(Q.long, s + v * dt); Q.placer(E, s);
        E.gyro && (E.gyro.visible = true);
        if ((tBip -= dt) <= 0) { tBip = loin ? 0.9 : 0.55; son.jouer('recul'); }
        if (s > Q.long * 0.3 && s < Q.long * 0.6) vue([-97.5, 4.2, -30.5, -91.5, 1.6, -8], 1); else if (s >= Q.long * 0.6) vue([-82.4, 3.3, -57.2, -88.4, 1.3, -42.5], 2);
        if (!loin) {
          G.cadre = null; // (plus d'accéléré : c'est au joueur)
          if (this.scene !== 'recule') { this.scene = 'recule'; this.tObj = 0; }
          const P = E.monde(0, 0, -2.1, this.etqJ || (this.etqJ = {})); P.y = 3.0; P.t = MX.etiquettes.stop;
          this.jeu = () => { if (stop) return; if (s < but - 1.6) { essais++; son.jouer('erreur'); if (essais === 1) j.hud.dire(D.tot); } else { stop = true; this.jeu = null; son.jouer('tap'); } };
        }
        if (s >= Q.long - 0.02) stop = true;
        return stop && v < 0.02;
      } },
      { action: () => {
        this.jeu = null; const d = s - but; this.guidage = Math.abs(d) < 0.45 ? 'pile' : s >= Q.long - 0.05 ? 'tard' : 'bien';
        son.jouer('pschitt'); j.hud.vider(); j.hud.dire(D[this.guidage]); G.cadre = { x: GUIDE.x, z: GUIDE.z, h };
      } },
      { duree: 1.6, maj: (dt, t, u) => { G.immobile(dt, t); Q.placer(E, s + (but - s) * lisse(u)); } },
      ...w.fondu(() => { moi.salut = false; vue([-101.5, 3.4, -36, -90.5, 2.2, -43.6], 3); this.gens(true); }),
      { duree: 5, maj: (dt, t, u) => { G.immobile(dt, t); E.ouvrir(u); if ((tBip -= dt) <= 0) { tBip = 0.45; son.chariot(0.35, false, true); } } },
      { duree: 0.8, maj: (dt, t) => G.immobile(dt, t) },
    ], () => {
      E.ouvrir(1); E.heurter(w.col); this.scene = null; this.occupe = false; this.camion = 'gare'; this.cam = null; this.itin = null; w.recadrer();
      j.hud.banniere(...MX.bannieres.gare, 3); j.hud.dire(D.tuyau);
    });
  }

  /* ------------------------------------------------------------ le tuyau, la pompe */
  // de la cuve à la pompe par la grande porte, de la pompe à l'arrière du camion
  brancher(k) {
    this.debrancher();
    const w = this.w, P = POMPE, y = (x, z, h) => sol(x, z) + h, V = this.prise;
    const A = tuyau([[-66.76, 0.6, -51], [-67.05, 0.42, -51.02], [-67.4, 0.11, -51.1], [-69.4, 0.11, -51.0], [-73.6, 0.11, -51.4], [-75.6, 0.06, -52.0], [-77.5, 0.06, -52.5], [-78.5, 0.06, -53.4], [P.x + 0.12, 0.1, P.z + 0.75], [P.x + 0.34, 0.3, P.z + 0.36], [P.x + 0.34, 0.5, P.z + 0.1]].map(([x, h, z]) => [x, y(x, z, h), z]), 0.045, '#7d2333');
    const R = tuyau([[P.x - 0.24, y(P.x, P.z, 0.7), P.z], [P.x - 0.5, y(P.x, P.z, 0.62), P.z + 0.06], [P.x - 0.95, y(P.x, P.z, 0.08), P.z + 0.2], [-82.5, y(-82.5, -53.2, 0.06), -53.2], [-86, y(-86, -52.4, 0.06), -52.4], [V.x + 0.1, y(V.x, V.z, 0.3), V.z - 1.0], [V.x, 1.15, V.z - 0.45], [V.x, 1.42, V.z + 0.2], [V.x, 1.42, V.z + 0.6]], 0.045, '#7d2333');
    A.voir(1); R.voir(k); for (const t of [A, R]) { w.scene.add(t.m); this.tuyaux.push(t); }
    const g = pompe(); g.position.set(P.x, y(P.x, P.z, 0), P.z); g.updateMatrix(); w.scene.add(g); this.pompeM = g; this.boiteP = w.col.boiteC(P.x, P.z, 0.95, 0.6);
  }
  debrancher() {
    for (const t of this.tuyaux) t.oter(); this.tuyaux = [];
    if (this.pompeM) { this.pompeM.removeFromParent(); this.pompeM.geometry.dispose(); this.pompeM = null; }
    if (this.boiteP) { this.w.col.retirer(this.boiteP); this.boiteP = null; }
  }
  poserTuyau() {
    const j = this.j, G = j.gestes, P = this.prise, X = P.x, Z = P.z, faux = { versMonde: (x, y, z, W) => W.set(X + x, y, Z + z), h: 0 };
    this.occupe = true; j.hud.vider(); this.brancher(0);
    G.lancer([{ duree: 1.4, maj: (dt, t, u) => { G.immobile(dt, t); this.tuyaux[1].voir(u); } }, ...G.allerA(() => ({ x: X, z: Z - 0.35 }), () => 0),
      mains(G, faux, 0, 1.38, 0.32, 1.5, u => { if (u > 0.5 && !this.serre) { this.serre = true; son.jouer('portiere'); } }, () => { this.serre = false; son.jouer('claque'); })],
    () => { this.occupe = false; this.branche = true; this.itin = null; son.jouer('succes'); j.hud.dire(MX.dialogues.branche); });
  }

  /* La ligne tourne : la pompe, puis quatre vues (le camion entier, la rinceuse, la tireuse, la boucheuse), puis la table de
     sortie, où l'on retire les mal bouchées ; les palox se remplissent au bord de l'allée ; deux heures et demie passent */
  lancer() {
    const j = this.j, w = this.w, E = w.E, G = j.gestes, hud = j.hud, P = POMPE, moi = j.joueur, D = MX.dialogues, J = MX.jauge, W = { x: 0, y: 0, z: 0 };
    const bouton = { versMonde: (x, y, z, V) => V.set(P.x + x, sol(P.x, P.z) + y, P.z + z), h: 0 }, total = MX.vin.palox * MX.vin.parPalox;
    const m0 = j.minutes, dm = borne(19 * 60 - heureDe(m0), 20, DUREE);
    this.occupe = true; this.scene = 'ligne'; this.objAff = null; w.relacher(); hud.vider();
    const pose = (p, L, h) => { E.monde(L[0], 0, L[1], W); p.pos.x = W.x; p.pos.z = W.z; p.h = p.hv = E.h + h; p.v = 0; p.maj = true; };
    const vue = (a, b, k) => { E.monde(a[0], a[1], a[2], W); const c = [W.x, a[1], W.z]; E.monde(b[0], b[1], b[2], W); this.cam = [...c, W.x, b[1], W.z, k]; };
    let k = 0, tS = 0, tP = 0, tR = 0, n = 0, seuil = 0, aff = -1, duree = 0;
    const equipe = (dt, t, dehors) => { // sur la passerelle (dehors : le joueur est resté à la pompe)
      const pl = this.cam ? this.cam[6] : 0;
      for (const [f, L, h] of [[w.fabien, pl === 12 ? FABIEN_T : FABIEN_L, Math.PI / 2], [w.nina, dehors ? NINA_L : NINA_S, Math.PI / 2 + 0.25]]) { const p = f.p; pose(p, L, h); p.outil.d[2] = 0.36 + 0.05 * Math.sin(t * 2.6 + L[1]); p.outil.g[1] = 0.92 + 0.04 * Math.sin(t * 3.1 + L[1]); p.sync(dt, t); p.m.groupe.position.y = Y_L; }
      if (!dehors) { pose(moi, JOUEUR_L, Math.PI / 2); moi.sync(dt, t); moi.m.groupe.position.y = Y_L; }
    };
    const tourne = (dt, t) => {
      E.tourner(dt, V_TAPIS);
      if (this.pompeM) { this.pompeM.position.y = sol(P.x, P.z) + Math.random() * 0.006; this.pompeM.updateMatrix(); }
      if ((tS -= dt) <= 0) { tS = 0.42; son.jouer('ligne'); } if ((tP -= dt) <= 0) { tP = 2.3; son.jouer('remplir'); }
      E.nTable = E.auBec >= LIGNE.long ? Math.floor(E.s * 4) % 25 : 0; // (la table de sortie se remplit, Nina la vide dans le palox)
      const b = Math.round(k * total / 12) * 12, c = Math.floor(k * 6 + 1e-6);
      if (b !== aff) { aff = b; w.ticket(J.titre, [[J.bouteilles, J.n(b)], ...(n ? [[J.retirees, String(this.retirees)]] : [])], k); this.palox(c); w.heure(m0 + dm * k); }
    };
    // une vue : de k0 à k1, la caméra glisse un peu ; on peut l'accélérer (doigt posé)
    const plan = (i, d, k1, a, b, g) => { let k0 = 0; return { duree: d, debut: () => { k0 = k; vue(a, b, i); G.cadre = { x: P.x, z: P.z, h: 0 }; }, maj: (dt, t, u) => { k = k0 + (k1 - k0) * u; vue([a[0] + g[0] * u, a[1] + g[1] * u, a[2] + g[2] * u], b, i); equipe(dt, t, true); G.immobile(dt, t); tourne(dt, t); } }; };
    G.lancer([
      ...G.allerA(() => ({ x: P.x - 0.1, z: P.z - 0.75 }), () => 0),
      mains(G, bouton, 0.1, 0.82, -0.08, 0.9, () => {}, () => { son.jouer('tap'); hud.dire(D.ligne); }),
      { action: () => { this.scene = 'ligne'; E.vider(); E.auBec = LIGNE.long * 0.45; for (const f of [w.fabien, w.nina]) { f.etat = 'pilote'; f.p.salut = false; f.p.regard = null; f.p.outil = { d: [...TIENT.d], g: [...TIENT.g] }; } } },
      plan(10, 6, 0.14, [-10.5, 3.0, 9.5], [-0.4, 1.9, 3.2], [1.2, 0, -2.2]),
      plan(11, 5, 0.27, [-3.5, 3.0, 8.4], [0, 2.25, 6.1], [0.3, 0, -1.2]),
      plan(12, 6, 0.42, [-3.5, 2.75, 5.9], [0, 2.45, 3.6], [0.4, 0, -1.6]),
      plan(13, 4.5, 0.52, [-2.8, 2.65, 3.1], [0, 2.3, 1.5], [0.2, 0, -0.8]),
      ...w.fondu(() => { this.scene = 'retirer'; this.tObj = 0; vue([-4.1, 3.3, 1.5], [-0.4, 1.95, -0.6], 14); this.surPasserelle = true; moi.outil = { d: [...TIENT.d], g: [...TIENT.g] }; hud.vider(); hud.dire(D.sortie); G.cadre = null; }),
      { maj: (dt, t) => {
        duree += dt; const fini = n >= RATEES && E.sR < 0; tR += dt;
        k = Math.min(1, 0.52 + 0.48 * Math.min((n + (E.sR < 0 ? 0 : 0.6)) / RATEES, duree / 22 + (fini ? 1 : 0)));
        equipe(dt, t, false); tourne(dt, t);
        if (E.sR < 0 && n < RATEES && tR > (n ? 2.6 : 3.4)) { n++; tR = 0; seuil = 0; E.rater(); }
        if (E.sR >= 0) {
          const o = E.ouRatee(this.etqJ || (this.etqJ = {})); o.y += 0.62; o.t = MX.etiquettes.retirer; moi.outil.d = [-0.05, 1.0 + 0.1 * Math.sin(t * 5), 0.5];
          this.jeu = () => { if (E.sR < 0) return; E.retirer(); this.jeu = null; this.retirees++; son.jouer('tchin'); tR = 0; hud.vider(); hud.dire(D.vue[this.retirees - 1]); };
          if (E.sR > LIGNE.sortie - 0.05) { E.retirer(); this.jeu = null; tR = 0; son.jouer('tap'); if (!seuil++) { hud.vider(); hud.dire(D.ratee); } }
        } else this.jeu = null;
        return fini && tR > 1.6 && k >= 0.999;
      } },
      { action: () => { k = 1; this.jeu = null; if (this.retirees >= RATEES) j.succes.gagner('bouchons'); } },
      ...w.fondu(() => {
        this.surPasserelle = false; this.faite = true; w.ticket(null); E.vider(); this.debrancher(); w.heure(m0 + dm);
        moi.outil = null; moi.placer(-93.6, -31.2, 0.35); this.auBord(); this.gens(true); this.poserDecor(); this.sortirRemorque(); this.cam = null; w.recadrer();
      }),
    ], () => {
      this.scene = null; this.occupe = false; this.itin = null; this.cam = null; son.jouer('succes');
      hud.banniere(...MX.bannieres.ligne, 3.5); hud.dire(D.finie);
    });
  }

  /* ------------------------------------------------------------ la remorque, le départ du camion, les Caves */
  atteler() {
    const j = this.j, D = MX.dialogues;
    this.occupe = true; j.hud.vider(); j.hud.dire(D.marcAide);
    j.remorque.atteler(this.w.marc, () => {
      this.itin = null; son.jouer('succes');
      if (this.charge) { this.occupe = false; j.hud.dire(D.chargeeSeule); return; } // (une partie reprise, déjà chargée)
      this.charger();
    });
  }
  charger() {
    const j = this.j, w = this.w, p = j.tr.pos, S = { x: p.x, z: p.z, h: j.tr.h };
    this.occupe = true; this.scene = 'charger'; j.hud.dire(MX.dialogues.charge); w.chariot(true);
    j.caves.jouer({ f: w.nina, ch: w.ch, P: STOCK6, chariot: CHARIOT6, stock: S, sens: 1, montrer: n => this.palox6(n) }, () => {
      this.charge = true; j.hud.banniere(...MX.bannieres.chargee, 3); j.hud.dire(MX.dialogues.chargee); son.jouer('succes');
      this.partir();
    });
  }
  palox6(n) { const D = this.decor; if (D) { D.pleins.userData.montrer(n); D.vides.visible = false; } }
  // Nina remonte, le camion s'en va vers l'ouest
  partir() {
    const j = this.j, w = this.w, E = w.E, G = j.gestes, Q = w.DEPART; let s = Q.long, v = 0;
    const vue = (c, k) => { this.cam = [...c, k]; }, im = (dt, t) => G.immobile(dt, t);
    G.lancer([
      { duree: 2.2, maj: im },
      ...w.fondu(() => { this.gens(false); E.heurter(null); vue([-101.5, 2.6, -1.5, -118, 2.0, 4.5], 4); G.cadre = { x: -105, z: 0, h: 0 }; }),
      { action: () => son.jouer('klaxonCar') },
      { maj: (dt, t) => { im(dt, t); v = Math.min(9, v + 2.0 * dt); s = Math.max(0, s - v * dt); Q.placer(E, s); return s < Q.long - 42; } },
      ...w.fondu(() => { E.groupe.visible = false; this.camion = 'parti'; if (this.decor) this.decor.g.visible = false; for (const b of this.boites) w.col.retirer(b); this.boites = []; this.cam = null; w.recadrer(); }),
    ], () => {
      this.scene = null; this.occupe = false; this.itin = null; this.cam = null;
      this.notifier('messages', MX.message.fini, 'mise'); j.tel.rafraichir('messages');
    });
  }
  // Aux Caves du domaine : Sabine décharge les six palox à la place des neufs (main.js : jeu.caves)
  deposer() {
    const j = this.j, D = MX.dialogues;
    this.occupe = true; this.scene = 'depose'; this.itin = null; j.hud.vider(); j.hud.dire(D.caves);
    j.caves.deposer(() => {
      this.scene = null; this.occupe = false; this.posee = true; this.itin = null; son.jouer('succes');
      j.hud.banniere(...MX.bannieres.posee, 3); j.hud.dire(D.cavesFini);
    });
  }

  /* ------------------------------------------------------------ le téléphone : Le bureau, Messages */
  carteBureau() {
    if (this.etape !== 'jour' || !this.lu || this.camion !== 'aucun') return '';
    const K = MX.carte, tete = `<div class="carte-a-faire bureau"><p class="ap-sur">${esc(K.sur)}</p><b>${esc(K.titre)}</b>`;
    if (this.rdv !== null) return tete + `<span class="tag ok">${esc(this.rdv > this.aujourdhui ? K.demain : K.pris)}</span></div>`;
    return tete + `<span class="ap-note">${esc(MX.message.fil[1])}</span>` + (this.joignable ? `<button class="ap-bt plein" data-a="v6-appel"${this.j.mission.appelEnCours ? ' disabled' : ''}>${esc(K.appeler)}</button>` : `<button class="ap-bt" disabled>${esc(this.tot ? K.tot : K.tard)}</button>`) + '</div>';
  }
  appeler(tel) {
    const j = this.j, m = j.mission, hud = j.hud;
    if (this.rdv !== null || m.appelEnCours || this.etape !== 'jour') return;
    if (!this.joignable) { hud.dire(MX.appelFerme(this.tot)); return; }
    const matin = heureDe(j.minutes) < MIDI;
    m.appelEnCours = 'mise'; tel.appelResto = MX.fabien; tel.tAppel = 0; tel.app = 'appel'; tel.afficher(); hud.vider();
    hud.dire(MX.appel(matin), () => {
      m.appelEnCours = null; tel.appelResto = null;
      this.rdv = this.aujourdhui + (matin ? 0 : 1); this.tCamion = 5; this.itin = null; son.jouer('succes');
      hud.dire(matin ? MX.dialogues.pris : MX.dialogues.prisDemain);
      if (tel.ouvert) { tel.app = 'bureau'; tel.afficher(); }
    });
  }
  action(tel, nom) { if (nom === 'v6-appel') this.appeler(tel); return false; }
  get filMessages() {
    const M = MX.message, f = [...M.fil];
    if (this.rdv !== null) f.push(...M.vientFil); if (this.charge) f.push(...M.finiFil);
    return { id: 'mise', de: M.de, apercu: this.charge ? M.fini : this.rdv !== null ? M.vient : M.apercu, fil: f };
  }

  /* ------------------------------------------------------------ Vitisoft : l'intervention (pc.js : interv6) */
  get intervAFaire() { return this.etape === 'jour' && this.posee && !this.interv; }
  nouvelleIntervention() {
    const R = MX.interv.refus;
    if (this.interv) return R.fait; if (!this.intervAFaire) return R.pasPret;
    if (!this.brouillon) this.brouillon = { mode: null, preleve: null, qte: 0, final: null, titre: false };
    return null;
  }
  reglerInterv(k, v) {
    const b = this.brouillon, X = HX.interv; if (!b) return;
    if (k === 'titre') b.titre = true; else if (k === 'qte') b.qte = borne(b.qte + Math.sign(v) * X.parPalox, 0, X.max); else b[k] = v;
  }
  annulerIntervention() { this.brouillon = null; }
  get qteVoulue() { return MX.vin.palox * MX.vin.parPalox; }
  get guideInterv() {
    const b = this.brouillon, q = this.qteVoulue; if (!b) return null;
    return b.mode !== 'principal' ? 'principal' : b.preleve !== 'clos' ? 'preleve' : b.qte < q ? 'plus' : b.qte > q ? 'moins' : b.final !== MX.interv.final ? 'final' : !b.titre ? 'titre' : 'valider';
  }
  verifierInterv() {
    const b = this.brouillon, X = MX.interv, R = X.refus;
    if (!b) return R.pasPret;
    if (b.mode !== 'principal') return b.mode ? R.depots : R.mode;
    if (!b.preleve) return R.preleve; if (b.preleve !== 'clos') return R.autreVin(X.vracs.find(v => v[0] === b.preleve)[1]);
    if (!b.qte) return R.qte0; if (b.qte !== this.qteVoulue) return R.qte(b.qte.toLocaleString('fr-FR'));
    if (!b.final) return R.final; if (b.final !== X.final) return R.autreFinal(HX.interv.tb(b.final));
    return b.titre ? null : R.titre;
  }
  noterIntervention() {
    if (!this.intervAFaire) return this.interv ? MX.interv.refus.fait : MX.interv.refus.pasPret;
    const err = this.verifierInterv(); if (err) return err;
    this.interv = true; this.minInterv = this.j.minutes; this.brouillon = null; this.itin = null;
    this.aller('fin'); this.j.gagner('mise'); son.jouer('succes');
    this.j.hud.banniere(...MX.bannieres.fin, 4.5); setTimeout(() => this.j.hud.dire(MX.dialogues.fin), 900);
    return null;
  }
  // ce que les écrans communs montrent une fois la mise notée (mission3.js : stock, interventions)
  get ligneInterv() { const X = MX.interv; return this.interv ? [X.numero, dateJeu(jourDe(this.minInterv ?? this.j.minutes), 'chiffres'), X.titre, X.vracs[0][1], HX.interv.tb(X.final), this.qteVoulue] : null; }
  get misEnStock() { return this.interv ? this.qteVoulue : 0; }
}
