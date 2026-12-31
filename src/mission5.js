// Mission 5 : « Le vin en vrac » (Teddy, 12/12/2026 : « Le vin en vrac. Livrer une cuve à la coopérative avec une citerne
// sur remorque, pesée au pont-bascule à l'aller et au retour. Vitisoft génère le document des douanes sur Gamma 2. »), au
// réveil après les portes ouvertes (le lundi 21 décembre, dans une partie où tout a tenu). Le déroulé :
// 1. Au réveil, à 7 h, un message de la coopérative des Coteaux de la Garenne : Bertrand rachète 30 hL de chenin 2025, en
//    vrac, pour finir un assemblage ; à livrer aujourd'hui ; l'appeler à 8 h. Marc a sorti la citerne inox sur la
//    remorque, devant le hangar.
// 2. En attendant 8 h, au domaine : en tracteur, Marc aide à atteler la citerne, devant le hangar (remorque.js, le même
//    attelage) ; on l'amène à la grande porte du chai, il guide la marche arrière et branche ; on met la pompe en marche, la
//    jauge monte (la scène va trois fois plus vite doigt posé).
// 3. Le bureau (téléphone), dès 8 h : on appelle Bertrand ; la commande se prépare pendant l'appel (30 hL), il la signe
//    sur son téléphone ; elle arrive dans Vitisoft sans ressaisie.
// 4. Au bureau du chai, dans Vitisoft (pc.js : vrac...) : la commande facturée (vente en vrac, Factur-X), puis le DAE
//    généré sur Gamma 2. Sans DAE, on ne part pas : la citerne attelée ne quitte pas le domaine, Marc le dit (depart).
// 5. À la coopérative (cooperative.js : COOP_PLAN, lu, jamais modifié) : la scène se joue toute seule, en fondus au noir
//    (le pont-bascule et la réception sont trop serrés pour manœuvrer à la main) : la pesée en charge (le feu, le ticket ;
//    Martine parle depuis la cabine), Sylvain, le caviste, vérifie le DAE et pompe dans une cuve de la cuverie (le tuyau
//    longe son mur jusqu'à la porte sud), la pesée à vide (le ticket net), puis on sort par le portail.
// 6. La coopérative confirme par message. Au domaine, la citerne posée devant le chai ; dans Vitisoft, l'envoi de la facture
//    électronique et la DRM de décembre, qui compte la sortie en vrac sous DAE : la mission est gagnée (carte de fin).
// Les choses se font dans l'ordre qu'on veut quand c'est possible (atteler et remplir avant ou après l'appel, la facture) ; l'objectif dit toujours ce qui reste. La nuit (outils.js : la coopérative de 8 h à 17 h 30 en semaine, Marc de
// 7 h à 19 h 30) : ce qui attend la coopérative ou Marc attend le matin ; on dit pourquoi, la balise va sur la maison.
// Textes : textes.js VRAC (ses sources en tête). Ce qui se voit au domaine (la citerne, Marc, le caviste, le ticket, les
// fondus) passe par main.js (jeu.vracMonde : w).
import * as THREE from 'three';
import { VRAC as VX } from './textes.js';
import { son } from './audio.js';
import { ecart } from './reseau.js';
import { ouvert, ouvertLe, heureDe, dateJeu, jourDe, esc, eur, borne } from './outils.js';
import { B, C, T, MAT, teinter, compacter, fusion } from './modeles.js';
import { COOP_PLAN } from './cooperative.js';
import { VANNE, mains } from './remorque.js';
import { sol, COOP } from './relief.js';

const RAPPEL = 8;      // secondes au moins entre deux aides dites en route
const SIGNER = 12;     // secondes entre la commande envoyée et la signature de Bertrand
const CONFIRMER = 25;  // secondes entre la sortie de la coopérative et son message
const PB = COOP_PLAN.PB, ZA = (PB.z0 + PB.z1) / 2; // le pont-bascule et son axe
// les places du tracteur pendant la scène de la coopérative (son centre, son cap) : sur le pont, l'avant au bout, côté
// borne (à l'aller, vers l'est : la borne et le feu au nord du pont, du côté du conducteur) ; à la réception, dans la cour
// entre les bureaux et l'auvent de la réception, tourné vers l'ouest, la vanne de la citerne au coin sud-ouest de la
// cuverie (x = 157) : le tuyau longe son mur sud jusqu'à la porte (x de 166 à 174) ; rien dans l'allée du chariot
// élévateur de la coopérative (z = -294,6, de x = 162,9 à 185 : cooperative.js) ; sur le pont, à l'envers, la cabine de
// pesée du côté du conducteur (au retour, vers l'ouest) ; puis la sortie, par le portail
export const POSES = {
  peseeA: { x: 122.6, z: ZA, h: Math.PI / 2 },
  cuve: { x: 146.6, z: -296.6, h: -Math.PI / 2 },
  peseeB: { x: 113.8, z: ZA, h: -Math.PI / 2 },
};
// les caméras de la scène (gestes.cadre : le point regardé, le cap de la caméra ; elle se tient 6,2 m derrière, camera.js
// cadrer : le point est posé entre elle et ce qu'on montre, pour le voir de plus loin) : le tracteur et sa citerne sur le
// pont, de côté, depuis le nord, la cabine derrière (la caméra à 10 m) ; la réception depuis le sud-ouest, à 11 m de la
// vanne (Sylvain, le tuyau le long du mur jusqu'à la porte de la cuverie)
const CAM_PONT = x => ({ x, z: ZA - 4, h: 0 }), CAM_CUVE = { x: 154.6, z: -293.3, h: 2.35 };
const SORTIE = [[113.8, ZA], [109, -280.5], [106, -279.1], [103.8, -278.0], [99.9, -277.0], [96.4, -275.0], [93.1, -272.8], [89.6, -270.8]];
export const ARRIVEE = { x: 106.5, z: -278.0, y: COOP.y }; // la balise : au portail, au bout de la route (sur le plateau)
const PORTE_CV = { dedans: { x: 169.4, z: -300.4 }, dehors: { x: 167.0, z: -297.3 } }; // Sylvain : de la cuverie à la vanne (le long du mur)
// le domaine (la cour, le chai, le hangar, l'allée jusqu'avant la départementale) : la citerne attelée n'en sort pas sans
// DAE (Vrac.retenir)
export const DOMAINE = { x0: -140, x1: -50, z0: -105, z1: 4 };
// Remplir au chai (Teddy, 26/12/2026 : « ramener le tracteur et la remorque près du chai afin que le tuyau soit pas chelou à
// dérouler tout seul, faudrait aller mettre la pompe en marche ») : la balise devant la grande porte ; la place du tracteur une
// fois la citerne reculée (la vanne à 6 m de la porte, le nez vers le portail) ; la pompe, à côté de la porte
export const AU_CHAI = { x: -86.5, z: -52.5 };
export const RECUL = { x: -86.9, z: -44.3, h: -0.38 };
export const POMPE = { x: -78.4, z: -54.9 };
// la pompe à vin sur son chariot (la même que celle de la halle, monde.js) : moteur rouge, corps inox, coffret, bouton vert
export function pompe() {
  const FER = '#3b3d44', INOX = '#c3c8cc', L = [B(0.9, 0.05, 0.5, FER, 0, 0.3, 0), B(0.05, 0.25, 0.05, FER, 0.38, 0.17, 0)];
  for (const z of [-0.28, 0.28]) L.push(C(0.15, 0.15, 0.06, 10, '#1e1e22', -0.28, 0.15, z, 'z'), C(0.06, 0.06, 0.07, 8, '#9aa1a8', -0.28, 0.15, z, 'z'));
  L.push(C(0.17, 0.17, 0.44, 12, '#c0392b', 0.1, 0.52, 0, 'x'), C(0.14, 0.14, 0.22, 12, INOX, -0.24, 0.5, 0, 'x'), C(0.05, 0.05, 0.16, 8, INOX, -0.24, 0.66, 0));
  for (const z of [-0.2, 0.2]) L.push(B(0.03, 0.55, 0.03, FER, 0.44, 0.58, z));
  L.push(B(0.03, 0.03, 0.43, FER, 0.44, 0.86, 0), B(0.18, 0.22, 0.12, '#e8e4d8', 0.1, 0.8, 0), C(0.028, 0.028, 0.03, 10, '#2f9e63', 0.1, 0.84, -0.07, 'z'), C(0.028, 0.028, 0.03, 10, '#c0392b', 0.1, 0.76, -0.07, 'z'));
  const m = new THREE.Mesh(compacter(fusion(L)), MAT); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = 'pompe'; return m;
}

// Un tuyau souple le long de points (monde) ; voir(k) : déroulé de 0 (rien) à 1 (jusqu'au bout)
export function tuyau(pts, r = 0.045, c = '#b8543a') {
  const courbe = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2])), false, 'catmullrom', 0.25);
  const n = Math.max(8, Math.round(courbe.getLength() * 3)), rad = 6;
  const g = compacter(teinter(new THREE.TubeGeometry(courbe, n, r, rad, false), c, T.lisse));
  const m = new THREE.Mesh(g, MAT); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'tuyau';
  const voir = k => { const s = Math.round(borne(k, 0, 1) * n); m.visible = s > 0; g.setDrawRange(0, s * rad * 6); };
  voir(0);
  return { m, voir, oter: () => { m.removeFromParent(); g.dispose(); } };
}

export class Vrac {
  // jeu : main.js ; w : jeu.vracMonde (la remorque et sa citerne, Marc, le caviste, la scène, le fondu, le ticket)
  constructor(jeu, w) {
    this.j = jeu; this.w = w; this.etape = 'avant'; this.t = 0; this.horloge = 0;
    this.raz();
    this.feu = null; this.tuyaux = []; this.pompe = null; this.boitePompe = null;
  }
  raz() {
    if (this.tuyaux) this.nettoyer(); // (une partie relancée au milieu d'une scène)
    this.lu = false; this.dit = false;
    this.minSign = null; // (l'heure du jeu où la commande a été signée : Le bureau la range dans « Fait », journees.js)
    this.cmd = 'aucune'; this.qte = 0; this.tSign = 0; // la commande : aucune, commande (pendant l'appel), envoyee, signee
    this.k = 0; this.remplie = false; this.placee = false; this.arme = true; // le vin dans la citerne (de 0 à 1 : les 30 hL) ; reculée au chai, la pompe branchée ; prête à l'être
    this.facture = null;                               // son numéro, une fois faite
    this.dae = 'aucun'; this.tDae = 0;                 // aucun, attente (Vitisoft alimente Gamma 2), fait
    this.livree = false; this.tConfirme = 0; this.confirmee = false; this.confirmeLu = false;
    this.posee = false; this.transmise = false; this.tEnvoi = 0; this.drm = false;
    this.occupe = false; this.scene = null; this.phase = null; this.marcDit = false; this.departDit = 0;
    this.message = VX.message.apercu; this.fil = 'coop';
    this.objAff = null; this.itin = null; this.tItin = 0; this.tObj = 0;
    this.tRappel = 0; this.aideCle = null; this.aideT = -1e9;
  }
  get actif() { return this.etape !== 'avant'; }
  get att() { return this.w.att; }
  get attelee() { return this.w.att.attelee; }
  get enTracteur() { return this.j.auVolant && this.j.veh.genre === 'tracteur'; }
  get date() { return dateJeu(jourDe(this.j.minutes)); }
  get coopOuverte() { return ouvertLe(this.j.minutes, 'cooperative'); }
  get marcLa() { return ouvert(this.j.minutes, 'domaine'); }
  // avant 8 h, un jour où la coopérative ouvre
  get tot() { const m = this.j.minutes; return heureDe(m) < 8 * 60 && ouvertLe(Math.floor(m / 1440) * 1440 + 8 * 60 + 1, 'cooperative'); }
  // (31/12/2026) Le calendrier de la coopérative (en semaine, hors jours fériés), quelle que soit la date où l'on arrive :
  // main.js (dormir) fait passer le week-end ou le jour férié d'un coup, on se réveille le prochain matin où elle ouvre
  // (reveil) tant qu'elle manque à la mission (attendCoop) ; fermée, la carte du bureau dit le jour où elle rouvre (rouvre :
  // 'demain', ou 'lundi' un vendredi soir)
  get attendCoop() { return (this.etape === 'debut' || this.etape === 'jour') && !this.livree; }
  reveil(m) { let j = jourDe(m); while (!ouvertLe(j * 1440 + 8 * 60 + 1, 'cooperative')) j++; return j === jourDe(m) ? m : j * 1440 + 420; }
  get rouvre() { const j = jourDe(this.j.minutes), r = jourDe(this.reveil((j + 1) * 1440 + 420)); return r === j + 1 ? 'demain' : dateJeu(r).split(' ')[0]; }
  rouvert() { this.j.hud.dire(VX.dialogues.rouvre); }
  get ht() { return VX.vin.hl * VX.vin.pu; }
  auDomaine(p) { const Z = DOMAINE; return p.x > Z.x0 && p.x < Z.x1 && p.z > Z.z0 && p.z < Z.z1; }
  // Marc, au domaine (gens3 : clients.js) : ce qu'il fait pour la mission (main.js : son horaire, s'il ressort le matin)
  occupeAvec(id) { return id === 'salarie' && this.actif && (this.scene === 'remplir' || this.occupe); }
  veut(id) { return id === 'salarie' && this.etape === 'jour' && !this.livree && (!this.remplie || !this.attelee || this.dae !== 'fait'); }

  /* ------------------------------------------------------------ déroulé */
  // au réveil (main.js : dormir, jourVrac), ou lancée depuis l'accueil
  demarrer() {
    this.raz(); this.etape = 'debut'; this.t = 0;
    this.j.hud.banniere(...VX.bannieres.titre(this.date), 4.5);
  }
  aller(e) { this.etape = e; this.t = 0; this.itin = null; this.tObj = 0; }
  // le jeu fini (main.js : finDuJeu) : une partie où tout a tenu, bouclée, le lendemain matin
  partieFin() {
    this.raz();
    Object.assign(this, { lu: true, dit: true, cmd: 'signee', qte: VX.vin.hl, k: 0, remplie: true, dae: 'fait', livree: true, confirmee: true, confirmeLu: true, posee: true, transmise: true, drm: true });
    this.facture = this.numeroFacture();
    this.aller('libre');
    return this.instantane();
  }
  // La sauvegarde (main.js : sauver) : hors des scènes et des gestes ; à la reprise, on est au domaine, à pied, la citerne
  // vide devant le hangar, pleine attelée devant le chai ; livrée : posée devant le chai
  get stable() { return ['debut', 'jour', 'fin', 'dodo', 'libre'].includes(this.etape) && !this.occupe && !this.scene && !this.j.gestes.actif && this.dae !== 'attente' && !this.tEnvoi; }
  instantane() {
    return {
      etape: this.etape === 'debut' ? 'jour' : this.etape === 'fin' ? 'dodo' : this.etape, lu: this.lu || this.etape !== 'debut',
      cmd: this.cmd === 'commande' ? 'aucune' : this.cmd, qte: this.qte, sign: this.minSign, remplie: this.remplie, facture: this.facture, dae: this.dae === 'fait' ? 'fait' : 'aucun',
      livree: this.livree, confirmee: this.confirmee, confirmeLu: this.confirmeLu, posee: this.posee || this.livree, transmise: this.transmise, drm: this.drm,
      // (la partie des portes ouvertes, bouclée, que la mission 5 suit : main.js la remet avant elle)
      portes: this.j.portes ? this.j.portes.instantane() : null,
    };
  }
  reprendre(o) {
    this.raz();
    this.lu = !!o.lu; this.dit = true; this.cmd = o.cmd || 'aucune'; this.qte = o.qte || 0; this.tSign = 5; this.minSign = Number.isFinite(o.sign) ? o.sign : null;
    this.remplie = !!o.remplie; this.k = this.remplie && !o.livree ? 1 : 0;
    this.facture = o.facture || null; this.dae = o.dae === 'fait' ? 'fait' : 'aucun';
    this.livree = !!o.livree; this.confirmee = !!o.confirmee || this.livree; this.confirmeLu = !!o.confirmeLu;
    this.posee = !!o.posee; this.transmise = !!o.transmise; this.drm = !!o.drm;
    this.aller(o.etape === 'debut' ? 'jour' : o.etape || 'jour');
    this.marcDit = true;
    if (!this.lu) this.notifier('messages', VX.message.apercu, 'coop'); // (reprise avant d'avoir lu le message : la pastille revient)
  }
  aider(lignes, cle) {
    if (!lignes || this.tRappel > 0 || (cle === this.aideCle && this.horloge - this.aideT < 25)) return;
    this.j.hud.dire(lignes); this.tRappel = RAPPEL; this.aideCle = cle; this.aideT = this.horloge;
  }
  // (Le bureau : sa notification dit mission.message, comme pour la tournée)
  notifier(app, msg, fil) { if (app === 'bureau' && msg) this.j.mission.message = msg; else if (msg) this.message = msg; if (fil) this.fil = fil; this.j.tel.notifier(app); son.jouer('vibre'); }
  // le message de la coopérative lu (Messages) : on sait quoi faire ; sa confirmation, lue
  messageLu() {
    if (this.confirmee) { this.confirmeLu = true; return; }
    if (this.lu) return;
    this.lu = true;
    if (this.etape === 'debut') this.aller('jour');
    this.j.hud.dire(VX.dialogues.lu);
  }

  // La nuit : ce qui attend la coopérative fermée (l'appel, la livraison) ou Marc rentré chez lui (remplir, atteler), quand
  // rien ne reste à faire seul : la clé de l'objectif (VX.objectifs.nuit), la balise sur la maison ; sinon null
  get nuit() {
    if (this.etape !== 'jour' || !this.lu || this.occupe || this.scene || this.livree) return null;
    const coop = this.coopOuverte || this.tot, prete = this.remplie && this.attelee;
    if (!prete && this.marcLa) return null;
    if (this.cmd === 'commande') return null;
    if (this.cmd === 'envoyee') return coop ? null : 'signature'; // (Bertrand signe aux heures d'ouverture : on ne l'attend pas toute la nuit sans le savoir)
    if (this.cmd === 'signee' && (!this.facture || this.dae !== 'fait')) return null; // (Vitisoft : seul, à toute heure)
    if (this.cmd === 'aucune') return coop ? null : 'appel';
    if (!prete) return 'marc';
    return coop ? null : 'coop';
  }
  // La prochaine destination : la citerne (Marc la remplit), devant son timon (atteler), le bureau du chai (Vitisoft), la
  // coopérative, le chai (la poser), le bureau du chai encore ; la maison la nuit ou pour dormir
  get prochain() {
    const L = this.j.lieux;
    if (this.occupe || this.scene || this.etape !== 'jour' || !this.lu) return null;
    if (this.nuit) return { lieu: L.maison, nom: 'Maison' };
    if (this.cmd === 'commande' || this.cmd === 'envoyee') return null;
    const appeler = this.cmd === 'aucune' && this.coopOuverte;
    if (!this.livree) {
      if (!this.attelee) return appeler ? null : { lieu: this.w.citerneLieu, nom: VX.etiquette };
      if (!this.remplie) return appeler ? null : this.placee ? { lieu: POMPE, nom: VX.pompe.nom } : { lieu: AU_CHAI, nom: 'Le chai' };
      if (this.cmd !== 'signee') return null;
      if (!this.facture || this.dae !== 'fait') return { lieu: L.pc, nom: 'Bureau du chai' };
      return { lieu: ARRIVEE, nom: VX.coopCourt };
    }
    if (!this.posee) return { lieu: L.remorque.chai.arret, nom: 'Le chai' };
    if (!this.transmise || !this.drm) return { lieu: L.pc, nom: 'Bureau du chai' };
    return null;
  }
  get cible() {
    if (this.etape === 'dodo') return this.j.lieux.maison;
    const p = this.prochain;
    return p ? p.lieu : null;
  }
  get nomCible() { if (this.etape === 'dodo') return 'Maison'; const p = this.prochain; return p ? p.nom : ''; }
  get route() {
    const c = this.cible;
    if (!c) return null;
    const j = this.j, o = j.auVolant ? j.tr.pos : j.joueur.pos;
    if (!this.itin || this.itin.c !== c || Math.hypot(this.itin.x - c.x, this.itin.z - c.z) > 3) this.itin = { c, x: c.x, z: c.z, pts: j.reseau.itineraire(o, c) };
    return this.itin.pts;
  }
  // Le véhicule qu'il faut (main.js : guider) : le tracteur, pour atteler, aller à la coopérative, ramener la citerne
  get vehiculeVoulu() {
    if (this.etape !== 'jour' || this.occupe || this.scene || this.nuit) return null;
    const p = this.prochain, L = this.j.lieux;
    if (!p) return null;
    return p.lieu === this.w.citerneLieu || p.lieu === AU_CHAI || p.lieu === ARRIVEE || p.lieu === L.remorque.chai.arret ? { v: 'tracteur', raison: 'citerne' } : null;
  }

  // L'objectif affiché, d'après ce qui reste
  get objectif() {
    const e = this.etape, O = VX.objectifs;
    if (e === 'avant') return null;
    if (e === 'debut' || !this.lu) return O.message;
    if (e === 'fin') return O.fin;
    if (e === 'dodo') return O.dodo;
    if (e === 'libre') return O.libre;
    if (this.scene === 'remplir') return O.remplir;
    if (this.scene === 'coop') return O.scene[this.phase] || O.coop;
    const n = this.nuit;
    if (n) return O.nuit[n];
    if (this.cmd === 'commande') return O.commande;
    if (this.cmd === 'envoyee') return O.signature;
    if (!this.livree) {
      if (this.cmd === 'aucune' && this.coopOuverte) return O.appeler;
      if (!this.attelee) return this.enTracteur ? O.atteler : this.cmd === 'aucune' && this.tot ? O.tot : O.tracteur;
      if (!this.remplie) return this.placee ? O.pompe : this.enTracteur ? O.chai : O.reprendre;
      if (this.cmd === 'aucune') return O.attendre;
      if (!this.facture) return O.facture;
      if (this.dae !== 'fait') return O.dae;
      return this.enTracteur ? O.coop : O.reprendre;
    }
    if (!this.posee) return this.attelee && !this.enTracteur ? O.reprendre : O.poser;
    if (!this.transmise && !this.drm) return O.vitisoft;
    if (!this.transmise) return O.envoi;
    if (!this.drm) return O.drm;
    return O.fin;
  }

  update(dt) {
    const j = this.j, hud = j.hud;
    if (this.etape === 'avant') return;
    this.t += dt; this.horloge += dt;
    this.tRappel = Math.max(0, this.tRappel - dt);
    if (this.itin && (this.tItin -= dt) <= 0) {
      this.tItin = 0.5;
      const o = j.auVolant ? j.tr.pos : j.joueur.pos;
      if (ecart(this.itin.pts, o) > 25) this.itin = null;
    }
    // la signature de Bertrand (aux heures d'ouverture : la nuit, il signera le matin)
    if (this.cmd === 'envoyee' && (this.tSign -= dt) <= 0 && this.coopOuverte) this.signer();
    // Vitisoft alimente Gamma 2 : le DAE est généré ; puis l'envoi de la facture électronique
    if (this.dae === 'attente' && (this.tDae -= dt) <= 0) {
      this.dae = 'fait'; this.itin = null; son.jouer('succes');
      hud.banniere(...VX.bannieres.dae, 3); hud.dire(this.attelee && this.remplie ? VX.dialogues.dae : VX.dialogues.daePasAttelee);
      if (j.pc.ouvert) j.pc.vracFen = 'dae'; // (le DAE généré se montre : pc.js, vracFenetre)
      this.rafraichirPC();
    }
    if (this.tEnvoi > 0 && (this.tEnvoi -= dt) <= 0) {
      this.tEnvoi = 0; this.transmise = true; son.jouer('envoye');
      j.ventes += this.ht; hud.argent(j.ventes); // (les ventes du jour, HT : comme une facture de la tournée, à son envoi ; mission.js, transmettre)
      hud.banniere(...VX.bannieres.transmise, 3); this.rafraichirPC(); this.verifierFin();
    }
    // la confirmation de la coopérative, un peu après la sortie (ou en arrivant au domaine)
    if (this.livree && !this.confirmee && ((this.tConfirme -= dt) <= 0 || j.distance(j.lieux.remorque.chai) < 40)) {
      this.confirmee = true;
      this.notifier('messages', VX.message.recu, 'coop');
      hud.dire(VX.dialogues.confirme);
      j.tel.rafraichir('messages');
    }
    switch (this.etape) {
      case 'debut':
        if (this.t > 1.2 && !this.dit) { this.dit = true; hud.dire(VX.dialogues.reveil(this.date)); this.notifier('messages', VX.message.apercu, 'coop'); }
        if (this.t > 25 && this.dit) this.messageLu(); // (sans l'avoir ouvert, on sait quand même quoi faire)
        break;
      case 'jour': this.jour(dt); this.verifierFin(); break; // (vérifié à chaque image : une partie reprise, tout fait sauf la carte de fin, ne finissait jamais)
      case 'fin': // (la carte de fin attend qu'on se lève du portable)
        if (this.t > 6 && !j.pc.ouvert && !j.tel.ouvert) { this.aller('dodo'); j.finMission5(); }
        break;
    }
    if ((this.tObj -= dt) <= 0 || this.t === dt) {
      this.tObj = 0.1;
      const o = this.objectif;
      if (o && o !== this.objAff) { this.objAff = o; hud.objectif(o); }
    }
  }
  rafraichirPC() { const pc = this.j.pc; if (pc && pc.ouvert) pc.afficher(); }

  // Dehors : Marc et la citerne (atteler devant le hangar, remplir au chai) ; partir sans DAE (non) ; la coopérative ; le chai
  jour() {
    const j = this.j, L = j.lieux, w = this.w, att = this.att;
    if (this.occupe || this.scene || j.gestes.actif || j.tel.ouvert || j.pc.ouvert || !this.lu) return;
    const v = j.auVolant ? Math.abs(j.tr.v) : 0, lent = j.auVolant && v < 2.5, arrete = !j.auVolant || v < 0.6;
    const marc = w.marc, marcDehors = marc && marc.etat === 'dehors';
    // la citerne attelée, pas prête à partir : elle ne quitte pas le domaine (jamais d'échappatoire : Marc le dit)
    if (this.attelee && !this.livree && this.enTracteur) this.retenir();
    if (this.livree) {
      // de retour : la poser devant le chai (le tracteur avance tout seul jusqu'à sa place, on dételle)
      if (!this.posee && this.attelee && this.enTracteur && lent && j.distance(L.remorque.chai) < 12) { this.poser(); return; }
      return;
    }
    const dA = j.distance(att.pos);
    // Marc, la première fois qu'on passe près de lui (de jour) : la citerne à atteler, puis à remplir au chai
    if (!this.marcDit && marcDehors && dA < 16 && !this.attelee) { this.marcDit = true; j.hud.dire(VX.dialogues.marcBonjour); return; }
    if (!this.attelee && dA < 13 && arrete) {
      if (!this.marcLa || !marc || marc.etat === 'dedans') { this.aider(VX.dialogues.marcRentre, 'marc'); return; }
      if (!marcDehors) return; // (il arrive)
      if (this.enTracteur) { if (j.distance(w.citerneLieu) < 7) this.atteler(); }
      else if (j.auVolant) this.aider(VX.dialogues.pasTracteur, 'atteler');
      else if (dA < 5) this.aider(VX.dialogues.chercher, 'atteler');
      return;
    }
    // la citerne attelée, vide : devant la grande porte du chai, Marc guide la marche arrière et branche ; puis la pompe
    // (repartie avant d'être pleine : débranchée ; revenue de plus loin, on recommence)
    if (this.attelee && !this.remplie) {
      const d = Math.hypot(j.tr.pos.x - AU_CHAI.x, j.tr.pos.z - AU_CHAI.z);
      if (this.placee) {
        if (this.enTracteur && Math.hypot(j.tr.pos.x - RECUL.x, j.tr.pos.z - RECUL.z) > 1.5) { this.placee = false; this.arme = false; this.itin = null; this.debrancher(); }
        else if (j.auVolant && this.t > 0 && marcDehors) this.aider(VX.dialogues.versPompe, 'pompe');
        return;
      }
      if (d > 14) this.arme = true;
      if (this.enTracteur && this.arme && lent && d < 7) {
        if (!this.marcLa || !marc || marc.etat === 'dedans') { this.aider(VX.dialogues.marcRentre, 'marc'); return; }
        this.reculer(); return;
      }
    }
    // à la coopérative : la scène (pesée, réception, pesée), si tout est en règle ; sinon, on dit ce qui manque
    if (j.distance(ARRIVEE) < 12 && (lent || !j.auVolant)) {
      if (!this.coopOuverte) { if (arrete) this.aider(VX.dialogues.coopFermee(this.tot), 'coop'); return; }
      if (!this.attelee || !this.enTracteur) { if (arrete) this.aider(VX.dialogues.pasCiterne, 'coop'); return; }
      if (this.dae === 'fait' && this.remplie) { this.coop(); return; }
    }
  }
  // Partir sans DAE : la citerne attelée reste au domaine (DOMAINE : le tracteur n'en passe pas le bord tant qu'il manque
  // la commande, le vin, la facture ou le DAE) ; Marc dit ce qui manque, une fois par tentative
  retenir() {
    const j = this.j, tr = j.tr, Z = DOMAINE, p = tr.pos;
    const manque = this.cmd !== 'signee' ? 'sansCommande' : !this.remplie ? 'vide' : !this.facture ? 'sansFacture' : this.dae !== 'fait' ? 'sansDae' : null;
    if (!manque) return;
    const x = borne(p.x, Z.x0, Z.x1), z = borne(p.z, Z.z0, Z.z1);
    if (x === p.x && z === p.z) { if (p.x > Z.x0 + 6 && p.x < Z.x1 - 6 && p.z > Z.z0 + 6 && p.z < Z.z1 - 6) this.departDit = 0; return; }
    p.x = x; p.z = z;
    tr.v = 0; tr.vT = 0; tr.lacet = 0; tr.sync(0, 0); this.j.retenu = true; // (retenu, pas coincé : main.js, secours)
    if (!this.departDit) {
      this.departDit = 1; this.tRappel = 0; this.aideCle = null;
      son.jouer('erreur');
      this.aider(VX.dialogues[manque], 'depart');
    }
  }

  /* ------------------------------------------------------------ au domaine : remplir, atteler */
  // Devant la grande porte du chai, en tracteur : un fondu, Marc a guidé la marche arrière ; la citerne est là, la vanne vers
  // la porte (RECUL), la pompe sortie à côté de la porte et ses deux tuyaux branchés, courts ; Marc à la vanne
  reculer() {
    const j = this.j, w = this.w, G = j.gestes;
    this.occupe = true; this.itin = null; w.couper(); j.hud.vider();
    G.lancer(w.fondu(() => { w.placer(RECUL); this.brancher(); w.marcA(this.debout()); }), () => {
      this.occupe = false; this.placee = true; j.hud.dire(VX.dialogues.recule);
    });
  }
  // la place de Marc à la vanne, tourné vers elle
  debout() {
    const V = this.att.versMonde(VANNE.x, 0, VANNE.z, { x: 0, y: 0, z: 0 }), D = this.att.versMonde(VANNE.debout.x, 0, VANNE.debout.z, { x: 0, y: 0, z: 0 });
    return { x: D.x, z: D.z, h: Math.atan2(V.x - D.x, V.z - D.z) };
  }
  brancher() {
    this.debrancher();
    const att = this.att, w = this.w, P = POMPE, V = att.versMonde(VANNE.x, VANNE.y, VANNE.z, { x: 0, y: 0, z: 0 }), ca = Math.cos(att.h), sa = Math.sin(att.h);
    const der = (dl, dz) => [V.x - sa * dz + ca * dl, V.z - ca * dz - sa * dl], p1 = der(0, 0.4), p2 = der(-0.25, 1.1), y = (x, z, h) => sol(x, z) + h;
    // du chai à la pompe (par la porte ouverte), de la pompe à la vanne
    const A = tuyau([[-66.76, 0.6, -51], [-67.05, 0.42, -51.02], [-67.4, 0.11, -51.1], [-69.4, 0.11, -51.0], [-73.6, 0.11, -51.4], [-75.6, 0.06, -52.0], [-77.5, 0.06, -52.5], [-78.5, 0.06, -53.4], [P.x + 0.12, 0.1, P.z + 0.75], [P.x + 0.34, 0.3, P.z + 0.36], [P.x + 0.34, 0.5, P.z + 0.1]].map(([x, h, z]) => [x, y(x, z, h), z]));
    const R = tuyau([[P.x - 0.24, y(P.x, P.z, 0.7), P.z], [P.x - 0.5, y(P.x, P.z, 0.62), P.z + 0.06], [P.x - 0.95, y(P.x, P.z, 0.08), P.z + 0.2], [(P.x + p2[0]) / 2 - 0.3, y(P.x - 2, P.z, 0.06), (P.z + p2[1]) / 2 + 0.5], [p2[0], y(p2[0], p2[1], 0.06), p2[1]], [p1[0], V.y - 0.8, p1[1]], [V.x - sa * 0.1, V.y, V.z - ca * 0.1]]);
    for (const T of [A, R]) { T.voir(1); w.scene.add(T.m); this.tuyaux.push(T); }
    const g = pompe(); g.position.set(P.x, y(P.x, P.z, 0), P.z); g.updateMatrix(); w.scene.add(g); this.pompe = g;
    this.boitePompe = att.col.boiteC(P.x, P.z, 0.95, 0.6);
  }
  // la pompe rentrée, les tuyaux rangés
  debrancher() {
    for (const T of this.tuyaux) T.oter(); this.tuyaux = [];
    if (this.pompe) { this.pompe.removeFromParent(); this.pompe.geometry.dispose(); this.pompe = null; }
    if (this.boitePompe) { this.att.col.retirer(this.boitePompe); this.boitePompe = null; }
  }
  // à pied, près de la pompe branchée (main.js : l'étiquette, la touche E)
  get pompeProche() {
    const j = this.j;
    return this.placee && !this.remplie && !this.occupe && !this.scene && !j.auVolant && !j.dedans && !j.gestes.actif && this.marcLa && this.w.marc.etat === 'dehors' && j.distance(POMPE) < 2.3;
  }
  get pompeLieu() { return POMPE; }
  // On met la pompe en marche (le bouton vert) ; Marc tient la vanne, la jauge monte jusqu'aux 30 hL ; il ferme, range.
  // Doigt posé : la scène va trois fois plus vite (main.js : gestes.cadre)
  remplir() {
    const j = this.j, w = this.w, att = this.att, f = w.marc, G = j.gestes, hud = j.hud, P = POMPE;
    if (!this.pompeProche) return;
    this.scene = 'remplir'; this.itin = null; w.relacher(); hud.vider();
    const V = att.versMonde(VANNE.x, VANNE.y, VANNE.z, { x: 0, y: 0, z: 0 }), D = this.debout(), devant = { x: P.x - 0.1, z: P.z - 0.75 };
    f.etat = 'range'; f.gestes.g = null; f.p.salut = false; f.p.regard = null;
    f.gestes.lancer([...f.gestes.allerA(() => D, () => D.h), { maj: (dt, t) => { f.gestes.immobile(dt, t); return this.scene !== 'remplir'; } }]);
    const im = (dt, t) => G.immobile(dt, t), bouton = { versMonde: (x, y, z, W) => W.set(P.x + x, sol(P.x, P.z) + y, P.z + z), h: 0 };
    let tSon = 0, tLiq = 0;
    const tourne = dt => {
      this.pompe.position.y = sol(P.x, P.z) + Math.random() * 0.006; this.pompe.updateMatrix(); // (elle vibre)
      if ((tSon -= dt) <= 0) { tSon = 0.3; son.chariot(0.55, true, false); } if ((tLiq -= dt) <= 0) { tLiq = 2.3; son.jouer('remplir'); }
    };
    G.lancer([
      ...G.allerA(() => devant, () => 0),
      mains(G, bouton, 0.1, 0.82, -0.08, 0.9, () => {}, () => { son.jouer('tap'); hud.dire(VX.dialogues.remplir); }),
      { action: () => G.cadrerEntre({ x: V.x, z: V.z }, { x: P.x, z: P.z }, { p: { pos: j.joueur.pos } }) },
      { duree: 9, maj: (dt, t, u) => { im(dt, t); tourne(dt); this.k = u; w.niveau(u); w.jauge(u); } },
      mains(G, bouton, 0.1, 0.82, -0.08, 0.7, () => {}, () => { this.k = 1; w.niveau(1); w.jauge(1); son.jouer('tap'); }),
      { duree: 1.2, maj: (dt, t, u) => { im(dt, t); for (const T of this.tuyaux) T.voir(1 - u); } },
    ], () => {
      w.jauge(null); this.debrancher();
      this.scene = null; this.remplie = true; this.itin = null;
      // Marc revient sur le côté de la citerne, près du timon, en la contournant par l'arrière
      const A = att.versMonde(2.0, 0, -3.9, { x: 0, y: 0, z: 0 }), B = att.versMonde(2.0, 0, 2.2, { x: 0, y: 0, z: 0 }), hB = att.h + Math.PI / 2;
      f.gestes.g = null;
      f.gestes.lancer([...f.gestes.allerA(() => A, () => att.h), ...f.gestes.allerA(() => B, () => hB)], () => { f.etat = 'dehors'; f.l = { x: f.p.pos.x, z: f.p.pos.z, h: f.p.h }; });
      son.jouer('succes');
      hud.banniere(...VX.bannieres.remplie, 3);
      hud.dire(this.facture && this.dae === 'fait' ? VX.dialogues.dae : VX.dialogues.rempli);
    });
  }
  // Atteler : arrêté près de la citerne, en tracteur ; il se met tout seul devant le timon et recule, Marc lève la béquille et
  // met la goupille (main.js : jeu.vracMonde.atteler)
  atteler() {
    const j = this.j;
    this.occupe = true;
    j.hud.vider(); j.hud.dire(VX.dialogues.marcAide);
    this.w.atteler(() => {
      this.occupe = false; this.itin = null; this.arme = true;
      son.jouer('succes');
      j.hud.banniere(...VX.bannieres.attelee, 3); j.hud.dire(VX.dialogues.atteleeVide);
    });
  }
  // De retour : le tracteur avance tout seul jusqu'à poser la citerne devant le chai, on dételle
  poser() {
    const j = this.j;
    this.occupe = true;
    j.hud.vider();
    this.w.deteler(() => {
      this.occupe = false; this.posee = true; this.itin = null;
      son.jouer('succes');
      j.hud.banniere(...VX.bannieres.posee, 3); j.hud.dire(VX.dialogues.posee);
      this.verifierFin();
    });
  }

  /* ------------------------------------------------------------ la coopérative : le pont-bascule, la réception */
  // le feu du pont (rouge : on pèse ; vert : on peut y aller), posé devant celui de la coopérative (cooperative.js : le
  // feu, au bout du pont, côté borne)
  feuCoop(etat) {
    if (!this.feu) {
      const Y = this.j.lieux.cooperative.y, x = 127.6, z = PB.z0 - 0.75;
      const rouge = new THREE.Mesh(compacter(fusion([teinter(C(0.075, 0.075, 0.02, 12, '#ff3b2f', x, Y + 3.28, z, 'z'), '#ff3b2f', T.lampe)])), MAT);
      const vert = new THREE.Mesh(compacter(fusion([C(0.085, 0.085, 0.02, 12, '#2a1416', x, Y + 3.28, z, 'z'), teinter(C(0.075, 0.075, 0.02, 12, '#3ee26a', x, Y + 2.94, z, 'z'), '#3ee26a', T.lampe)])), MAT);
      for (const m of [rouge, vert]) { m.matrixAutoUpdate = false; m.updateMatrix(); m.visible = false; this.w.scene.add(m); }
      this.feu = { rouge, vert };
    }
    this.feu.rouge.visible = etat === 'rouge'; this.feu.vert.visible = etat === 'vert';
  }
  // La scène : arrêté au portail avec la citerne pleine, le DAE fait. Fondu : sur le pont (pesée en charge, le ticket) ;
  // fondu : à la réception (Sylvain vérifie le DAE, branche, pompe en cuve) ; fondu : sur le pont à l'envers (pesée à vide,
  // le ticket net) ; puis le tracteur sort tout seul par le portail. Jamais d'arrêt au milieu (stable : non)
  coop() {
    const j = this.j, w = this.w, G = j.gestes, hud = j.hud, v = j.veh, D = VX.dialogues, K = VX.ticket, P = VX.poids;
    this.scene = 'coop'; this.phase = null; this.itin = null; this.objAff = null;
    w.couper();
    const im = (dt, t) => G.immobile(dt, t);
    const attendre = duree => ({ duree, maj: im });
    const parle = () => ({ maj: (dt, t) => { im(dt, t); this.majCaviste(dt, t); return !hud.parle; } });
    const cav = w.caviste, Y = j.lieux.cooperative.y;
    let T2 = null, tSon = 0, tLiq = 0;
    // le ticket : la date et l'heure, les pesées, le véhicule en pied (lignes : [libellé, valeur, classe])
    const ticket = lignes => w.ticket(K.titre, [[dateJeu(jourDe(j.minutes), 'chiffres'), j.heureTxt], ...lignes, [K.vehicule, '', 'pied']]);
    // (le milieu du tracteur et de sa citerne, sur le pont : la caméra le regarde de côté)
    const pont = () => w.cadrer(CAM_PONT((v.p.pos.x + this.att.pos.x) / 2));
    let S = null; // (la place de Sylvain : à côté de la vanne)
    G.lancer([
      { action: () => hud.dire(D.arrivee) },
      { maj: (dt, t) => { im(dt, t); return !hud.parle; } },
      ...w.fondu(() => { w.placer(POSES.peseeA); this.feuCoop('rouge'); pont(); this.phase = 'pont'; }),
      attendre(1.6),
      { action: () => { son.jouer('notif'); ticket([[K.charge, K.kg(P.charge), 'fort']]); hud.dire(D.pesee1); } },
      { maj: (dt, t) => { im(dt, t); return !hud.parle; } },
      { action: () => { this.feuCoop('vert'); son.jouer('tap'); } },
      attendre(1.4),
      ...w.fondu(() => {
        w.ticket(null); this.feuCoop(null); w.placer(POSES.cuve); this.phase = 'cuve';
        cav.p.placer(PORTE_CV.dedans.x, PORTE_CV.dedans.z, 0); cav.p.m.groupe.visible = true;
        w.cadrer(CAM_CUVE);
        // la vanne, à l'arrière de la citerne (vers l'est) ; Sylvain sort par la porte et longe le mur jusqu'à elle
        const V = this.att.versMonde(VANNE.x, VANNE.y, VANNE.z, { x: 0, y: 0, z: 0 });
        S = this.att.versMonde(VANNE.debout.x, 0, VANNE.debout.z, { x: 0, y: 0, z: 0 }); // (côté cour : on le voit)
        cav.gestes.lancer([...cav.gestes.allerA(() => PORTE_CV.dehors, () => -Math.PI / 2), ...cav.gestes.allerA(() => S, () => Math.atan2(V.x - S.x, V.z - S.z))]);
        const s = Y + 0.06;
        T2 = tuyau([[V.x + 0.12, V.y, V.z], [V.x + 0.5, V.y - 0.9, V.z - 0.2], [V.x + 1.1, s, -297.55], [162, s, -297.7], [166.4, s, -297.75], [167.3, s + 0.05, -299.3]]);
        w.scene.add(T2.m); this.tuyaux.push(T2);
      }),
      { maj: (dt, t) => { im(dt, t); this.majCaviste(dt, t); return !cav.gestes.actif; } },
      { action: () => { cav.p.salut = true; hud.dire(D.caviste); } },
      parle(),
      { duree: 2.2, maj: (dt, t, u) => { im(dt, t); this.majCaviste(dt, t); T2.voir(u); } },
      { action: () => { son.jouer('tap'); hud.dire(D.pompe); } },
      { duree: 8, maj: (dt, t, u) => {
        im(dt, t); this.majCaviste(dt, t);
        if ((tSon -= dt) <= 0) { tSon = 0.3; son.chariot(0.55, true, false); } if ((tLiq -= dt) <= 0) { tLiq = 2.3; son.jouer('remplir'); }
        this.k = 1 - u; w.niveau(1 - u); w.jauge(1 - u);
      } },
      { action: () => { this.k = 0; w.niveau(0); w.jauge(null); son.jouer('tap'); this.livree = true; hud.banniere(...VX.bannieres.livree, 3); } },
      { duree: 1.8, maj: (dt, t, u) => { im(dt, t); this.majCaviste(dt, t); T2.voir(1 - u); } },
      { action: () => { hud.dire(D.vidange); cav.gestes.lancer([...cav.gestes.allerA(() => PORTE_CV.dehors, () => Math.PI / 2), ...cav.gestes.allerA(() => PORTE_CV.dedans, () => Math.PI)]); } },
      { maj: (dt, t) => { im(dt, t); this.majCaviste(dt, t); return !hud.parle && !cav.gestes.actif; } },
      ...w.fondu(() => {
        cav.p.m.groupe.visible = false; T2.oter(); this.tuyaux = this.tuyaux.filter(x => x !== T2);
        w.placer(POSES.peseeB); this.feuCoop('rouge'); pont(); this.phase = 'vide';
      }),
      attendre(1.4),
      { action: () => {
        son.jouer('notif');
        ticket([[K.charge, K.kg(P.charge)], [K.vide, K.kg(P.vide), 'fort'], [K.net, K.kg(P.charge - P.vide), 'net']]);
        hud.dire(D.pesee2);
      } },
      { maj: (dt, t) => { im(dt, t); return !hud.parle; } },
      { action: () => { this.feuCoop('vert'); w.ticket(null); } },
      G.rouler(v, SORTIE, 9.5),
      { action: () => this.feuCoop(null) },
    ], () => {
      this.scene = null; this.itin = null; this.tConfirme = CONFIRMER;
      w.recadrer();
      son.jouer('succes');
      hud.dire(D.retour);
    });
  }
  // Sylvain, pendant la scène : ses gestes (marcher), sinon il reste là et regarde la vanne
  majCaviste(dt, t) {
    const c = this.w.caviste;
    if (!c.p.m.groupe.visible) return;
    if (c.gestes.actif) c.gestes.update(dt, t); else c.gestes.immobile(dt, t);
  }

  /* ------------------------------------------------------------ le téléphone : Le bureau, Messages */
  // la carte de Ma journée (telephone.js : bureauJours), avant tout le reste
  carteBureau() {
    if (this.etape !== 'jour' || !this.lu) return '';
    const K = VX.carte, B = VX.bertrand;
    if (this.cmd === 'commande') return `<div class="carte-a-faire bureau"><p class="ap-sur">${esc(K.sur)}</p><b>${esc(K.titre)}</b><button class="ap-bt plein" data-a="v5-cmd">Préparer la commande</button></div>`;
    if (this.cmd === 'envoyee') return `<div class="carte-a-faire bureau"><p class="ap-sur">${esc(K.sur)}</p><b>${esc(K.titre)}</b><span class="tag jour">En attente de signature</span></div>`;
    if (this.cmd === 'signee') return this.livree ? '' : `<div class="carte-a-faire bureau"><p class="ap-sur">${esc(K.sur)}</p><b>${esc(K.titre)}</b><span class="tag ok">${esc(K.signee)}</span></div>`;
    const ouv = this.coopOuverte, bt = ouv ? `<button class="ap-bt plein" data-a="v5-appel"${this.j.mission.appelEnCours ? ' disabled' : ''}>${esc(K.appeler)}</button>`
      : `<button class="ap-bt" disabled>${esc(this.tot ? K.tot : K.demain(this.rouvre))}</button>`;
    return `<div class="carte-a-faire bureau"><p class="ap-sur">${esc(K.sur)} · ${esc(B.nom)}</p><b>${esc(K.titre)}</b><span class="ap-note">${esc(VX.message.fil[1])}</span>${bt}</div>`;
  }
  // l'appel : l'écran d'appel du téléphone (telephone.js : appelResto), la conversation, puis la commande à préparer
  appeler(tel) {
    const j = this.j, m = j.mission, hud = j.hud;
    if (this.cmd !== 'aucune' || m.appelEnCours) return;
    if (!this.coopOuverte) { hud.dire(VX.appelFerme(this.tot)); return; }
    m.appelEnCours = 'vrac';
    if (tel.notif === 'bureau') tel.notifier(null);
    tel.appelResto = VX.bertrand; tel.tAppel = 0; tel.app = 'appel'; tel.afficher();
    hud.vider();
    hud.dire(VX.appel, () => {
      m.appelEnCours = null; tel.appelResto = null;
      this.cmd = 'commande'; this.qte = 0;
      tel.app = 'vracCmd';
      if (tel.ouvert) tel.afficher();
    });
  }
  // la commande, préparée pendant l'appel : à l'hectolitre, de 5 en 5
  quantite(d) { if (this.cmd === 'commande') this.qte = Math.max(0, Math.min(60, this.qte + d * 5)); }
  envoyer(tel) {
    if (this.cmd !== 'commande') return true;
    if (this.qte !== VX.vin.hl) { son.jouer('erreur'); tel.toast(VX.consigneCmd); return false; }
    this.cmd = 'envoyee'; this.tSign = SIGNER;
    son.jouer('envoi');
    return true;
  }
  signer() {
    const j = this.j;
    this.cmd = 'signee'; this.itin = null; this.minSign = j.minutes;
    this.notifier('bureau', `${VX.bertrand.nom} a signé la commande ${VX.commande}.`);
    son.jouer('succes');
    j.hud.banniere(...VX.bannieres.signee, 3); j.hud.dire(VX.dialogues.signee);
    j.tel.rafraichir('bureau'); j.tel.rafraichir('vracCmd'); this.rafraichirPC();
  }
  // l'écran de la commande (telephone.js : vracCmd), préparée pendant l'appel ; envoyée, puis signée
  ecranCommande(tel) {
    const tete = tel.entete('Commandes', 'bureau', 'ouvrir:bureau') + tel.onglets('commande'), V = VX.vin, B = VX.bertrand;
    if (this.cmd === 'commande') {
      return tete + `<div class="ap-corps">
        <p class="consigne">${esc(VX.consigneCmd)}</p>
        <p class="ap-sur">Nouvelle commande · ${VX.commande}</p><p class="fc-client"><b>${esc(VX.coop)}</b><br>${esc(VX.lieu)}</p>
        <p class="ap-note">${esc(VX.noteCmd)}</p>
        <div class="cd-ligne"><span><b>${esc(V.produit)}</b><br><small>${eur(V.pu)} HT l'hectolitre</small></span>
          <div class="pas"><button data-a="v5-qte:-1" aria-label="5 hL de moins"${this.qte <= 0 ? ' disabled' : ''}>−</button><b>${this.qte} hL</b><button data-a="v5-qte:1" aria-label="5 hL de plus"${this.qte >= 60 ? ' disabled' : ''}>+</button></div></div>
        <div class="fc-tot"><span class="g">Total HT</span><b class="g">${eur(this.qte * V.pu)}</b></div>
        <button class="ap-bt plein large" data-a="v5-signer"${this.qte ? '' : ' disabled'}>Envoyer pour signature</button></div>`;
    }
    const signee = this.cmd === 'signee';
    return tete + `<div class="ap-corps">
      ${signee ? `<p class="ap-sur">Commande ${VX.commande}</p><p class="fc-client"><b>${esc(VX.coop)}</b><br>${esc(V.produit)} · ${V.hl} hL · ${eur(this.ht)} HT</p><p class="ap-txt">${esc(VX.carte.signee)}</p>`
        : `<div class="fc-ok"><span class="roue petite"></span><b>Commande ${VX.commande} envoyée</b></div><p class="ap-txt">${esc(`${B.nom} reçoit un lien personnel, propre à cette commande : il la relit, la confirme et la signe sur son téléphone, sans créer de compte.`)}</p>`}
      <span class="tag ${signee ? 'ok' : 'jour'}">${signee ? 'Signée en ligne' : 'En attente de signature'}</span>
      <button class="ap-bt plein large" data-a="ouvrir:bureau">Retour à Ma journée</button></div>`;
  }
  // les actions venues du téléphone (ou du bureau sur le portable) : v5-appel, v5-cmd, v5-qte, v5-signer. Rend vrai s'il
  // faut redessiner l'écran
  action(tel, nom, arg) {
    switch (nom) {
      case 'v5-appel': this.appeler(tel); return false;
      case 'v5-cmd': tel.app = 'vracCmd'; return true;
      case 'v5-qte': this.quantite(Number(arg)); return true;
      case 'v5-signer': return this.envoyer(tel);
    }
    return false;
  }
  // le fil de la coopérative (Messages) : son message du matin ; sa confirmation après la livraison
  get filMessages() {
    const M = VX.message;
    return { id: 'coop', de: M.de, apercu: this.confirmee ? M.recu : M.apercu, fil: this.confirmee ? [...M.fil, ...M.recuFil(VX.cuve)] : M.fil };
  }

  /* ------------------------------------------------------------ Vitisoft (pc.js : vrac...) */
  // le numéro de la facture : le suivant de ceux des portes ouvertes (la facture de dégustation), sinon un numéro fixe
  numeroFacture() {
    const Q = this.j.portes;
    if (Q && Q.numero && Q.caisse) { const n = (Q.degust && Q.degust.facture ? Q.degust.facture.n : Q.caisse.tickets.length) + 1; return Q.numero(n); }
    return 'F-2026-0180';
  }
  facturer() {
    if (this.cmd !== 'signee' || this.facture) return false;
    this.facture = this.numeroFacture(); this.itin = null;
    son.jouer('succes');
    this.j.hud.banniere(...VX.bannieres.facture, 3); this.j.hud.dire(VX.dialogues.factureFaite);
    return true;
  }
  genererDae() {
    if (!this.facture || this.dae !== 'aucun') return false;
    this.dae = 'attente'; this.tDae = 1.6; son.jouer('envoi');
    return true;
  }
  envoyerFacture() {
    if (!this.facture || !this.livree || this.transmise || this.tEnvoi) return false;
    this.tEnvoi = 1.1; son.jouer('envoi');
    return true;
  }
  voirDrm() {
    if (!this.livree || this.drm) return false;
    this.drm = true; son.jouer('succes');
    this.j.hud.banniere(...VX.bannieres.drm, 3);
    this.verifierFin();
    return true;
  }
  // ce qui reste à faire dans Vitisoft (pc.js : l'icône mise en évidence, la vue, la consigne, le pense-bête) ; null : rien
  get aFairePC() {
    if (this.etape !== 'jour' || this.cmd !== 'signee') return null;
    if (!this.facture) return 'facture';
    if (this.dae === 'aucun') return 'dae';
    if (!this.livree) return null;
    if (!this.transmise && !this.tEnvoi) return 'envoi';
    if (!this.drm) return 'drm';
    return null;
  }
  // tout fait : la citerne posée, la facture partie, la DRM regardée ; la mission est gagnée
  verifierFin() {
    const j = this.j;
    if (this.etape !== 'jour' || !this.posee || !this.transmise || !this.drm) return;
    this.aller('fin'); j.gagner('vrac');
    son.jouer('succes');
    j.hud.banniere(...VX.bannieres.fin, 4.5);
    setTimeout(() => j.hud.dire(VX.dialogues.fin), 900);
  }
  // les tuyaux oubliés (une partie relancée au milieu d'une scène) : retirés
  nettoyer() { this.debrancher(); if (this.feu) this.feuCoop(null); if (this.w) this.w.ticket(null); }
}
