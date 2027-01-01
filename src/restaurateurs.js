// Les restaurateurs du coin : des missions cachées, purement commerciales (Teddy, 26/11/2026 : « si on visite un resto,
// chaque tenancier peut demander une dégustation, et le bureau pourra rappeler de manière aléatoire une relance, et une
// commande signée ou pas des restaurateurs. Mais il faut pour ça aller les voir spontanément pour y avoir accès dans un
// premier temps. Tu peux en mettre pas mal, même vers le château »).
// - Huit restaurants (monde.js : restaurantsBourg, relaisCroisee ; les trois du château, villageTerrasses), chacun son
//   tenancier, devant sa porte ou au bord de sa terrasse de 9 h à 19 h 30 (heuresOuverture). Rien ne les signale : ni
//   balise, ni objectif, ni ligne dans le bureau. On passe près d'eux à pied, ils vous interpellent (accroche).
// - À pied, tout près : « Présenter nos vins ». Il se présente, dit ce qu'il sert et ce qu'il cherche, demande à goûter
//   (ou n'a pas le temps : c'est le coup de feu, repassez) ; on lui sert un verre (verres.js : le geste de toujours) ; il
//   dit ce qu'il en pense (il aime, ou il est partagé : tiré au sort, toujours le même) ; « Je vous note dans le bureau » :
//   il entre dans Le bureau, rubrique « Restaurateurs rencontrés », avec sa note (ce qu'il a goûté, ce qu'il en a dit,
//   quoi lui proposer).
// - Plus tard (un délai tiré au sort, en heures de jeu, pendant ses heures), le bureau propose de le rappeler (Ma
//   journée, une notification). L'appel (l'écran d'appel de la tournée) finit, selon le hasard et ce qu'il avait dit :
//   par une commande préparée pendant l'appel (la quantité dite, une consigne du jeu comme à la tournée), envoyée pour
//   signature, puis signée en ligne un moment après (elle part dans Vitisoft sans ressaisie : pc.js la montre dans la
//   Liste des commandes), ou restée sans signature : le bureau propose de le relancer, et au téléphone il dit non ; par
//   « rappelez-moi la semaine prochaine » (une nouvelle relance, le lendemain) ; ou par un refus poli.
// - Retrouvables : la rubrique du bureau (et l'onglet Commandes), avec combien on en a rencontré ; rien dans l'app Missions.
//   L'état est gardé à part (sauvegarde.js : restos) : il survit aux missions rejouées.
// - Jamais par-dessus une mission : une seule notification à la fois sur le téléphone (celle d'une mission passe devant,
//   telephone.js : notifResto) ; ni relance ni appel pendant un appel, un geste, la carte de fin, sans réseau.
// - Livrée (Teddy, 02/12/2026 : « impossible de les livrer, et de gérer les tournées ») : signée, la commande devient une
//   commande hors tournée (commandes ; mission.js : extras) : ses cartons attendent au chai, on les charge, son arrêt est
//   dans l'écran Tournée du bureau, on les livre (le prospect doit être là : livrable), il signe le bon de livraison, puis
//   rentre ses cartons par sa porte, une pile par voyage (rentrer) ; elle se facture dans Vitisoft. Son arrêt : celui de
//   sa place (lieux.restaurateurs : arret ; ceux du château, lieux.arretsChateau), sinon le point du réseau le plus proche.
// - Chacun a ses heures (horaire : une clé de outils.js, HORAIRES ; les restaurateurs, tenancier) : là, il répond, signe,
//   reçoit ses cartons ; sinon le bureau dit quand (prochaine).
// - Le réassort (Teddy, 26/12/2026 : ni redites, ni les mêmes quantités, des tâches de relance pour les fidéliser) : livré,
//   deux à quatre jours de jeu plus tard (à ses heures), une tâche dans le bureau (motif reassort). Chaque client a sa
//   réserve d'épisodes (reassorts.js : qui fait le premier pas, le vin, la quantité, tout ce qu'il dit) ; nb, ses commandes
//   passées, choisit l'épisode (ep). Il a téléphoné (seul), le bureau propose de l'appeler (appel), il répond « pas encore »
//   et on le relance un jour ou deux plus tard (attend), ou il se décide quand on passe le voir (visite ; et quel que soit
//   l'épisode, passé le voir, il commande sur place). Une tâche nouvelle à la fois, trois ouvertes au plus ; laissée de côté,
//   le bureau insiste deux fois, un jour après l'autre. Signée, c'est une nouvelle livraison (une commande de plus dans
//   commandes ; les anciennes restent, livrées ou facturées, dans Vitisoft).
// Légèreté : les tenanciers sont créés quand la caméra approche (un par image), animés de près, une image sur trois
// plus loin, plus du tout au-delà de 150 m ; rien n'est alloué par image.
import * as THREE from 'three';
import { Pieton } from './pieton.js';
import { perso } from './perso.js';
import { RESTAURATEURS as TX, BUREAU, HORS, DIALOGUES, VINS, GPS } from './textes.js';
import { REASSORTS, RELANCE as RL } from './reassorts.js';
import { son } from './audio.js';
import { SAUVE } from './sauvegarde.js';
import { Gestes } from './gestes.js';
import { hasard, esc, eur, ouvert, ouvertLe, dateJeu } from './outils.js';

// Les heures où les restaurateurs sont devant leur restaurant et répondent au téléphone : de 9 h à 19 h 30. (Un autre
import { succes } from './succes.js'; // (le carnet)
// travail fait fermer les professionnels la nuit et exporte ses heures d'ouverture : à la fusion, ne garder que la sienne.)
export const heuresOuverture = minutes => ouvert(minutes, 'tenancier'); // (outils.js, HORAIRES : la seule source des heures)

const PORTEE = 2.6;      // m : « Présenter nos vins », à pied, à moins de 2,6 m du tenancier
const LOIN_VISITE = 14;  // m : parti sans lui servir le verre, la visite est à refaire
const CREER = 150;       // m : le tenancier est créé quand la caméra approche de son restaurant
const ANIME = 150;       // m : au-delà, il ne bouge plus
const ACCROCHE = 9;      // m : à pied, en passant à moins de 9 m, il vous interpelle (une fois par minute au plus)
const NUM0 = 1197;       // le numéro de la première commande d'un restaurateur (celles de la tournée : C-1194 à C-1196)
const BL0 = 500, FAC0 = 300; // leurs bons de livraison (BL-0500...) et leurs factures (F-2026-0300...) : loin de ceux des missions
const RANGE_APRES = 2.5; // s : le bon signé, le temps de nous voir repartir avant de rentrer ses cartons
const DEDANS = 1.6;      // s : passées dedans entre deux piles
const REASSORT = 2 * 1440 + 90; // min : livré, le réassort au plus tôt deux jours plus tard (vers 10 h 30, s'il est livré vers 9 h)
const REASSORT_PLUS = 2 * 1440; // min : jusqu'à deux jours de plus, selon le client et la commande
const PAS_ENCORE = [1440, 900]; // min : « pas encore », rappelé un jour plus tard, et jusqu'à 15 h de plus
const ESPACE = 90, OUVERTES = 3; // min entre deux tâches de réassort nouvelles ; ouvertes en même temps, au plus
const INSISTE = 1440;    // min : une tâche de réassort laissée de côté, le bureau insiste (deux fois au plus)
const GARDEES = 60;      // commandes gardées par client dans la sauvegarde, les plus récentes (nb les compte toutes)
const H_PONT = 10 * 60;   // min : la fiche de l'Auberge du Moulin ouverte, le bureau propose de le rappeler le lendemain à 10 h
const REVOIR = 120;      // s : une relance pas encore vue est notifiée une seconde fois
const CHATEAU = { 'LE RELAIS DES TOURELLES': 'tourelles', 'CAFÉ DE LA POIVRIÈRE': 'poivriere', 'CRÊPERIE DU CHÂTELET': 'chatelet' };
const REGARD = new THREE.Vector3(), V = new THREE.Vector3();
const mn = m => ((m % 1440) + 1440) % 1440;
// « du Relais », « de la Crêperie », « de Chez Paulette » (textes.js : du, le complément) -> « le Relais », « la Crêperie »,
// « Chez Paulette » (mission.js : du, ce qu'on livre, qui signe le bon)
const article = d => d.replace(/^du /, 'le ').replace(/^des /, 'les ').replace(/^de la /, 'la ').replace(/^de l'/, 'l\'').replace(/^de /, '');

export class Restaurateurs {
  // c : { jeu, scene, hud, camera, col }
  constructor(c) {
    this.c = c; this.j = c.jeu; this.message = ''; this.nCmd = 0; this.sale = false; this.tSauve = 0;
    this.file = []; this.tNotif = 0; this.n = 0; this.presentable = null; this.prets = 0;
    this.tRelance = 0; // (minutes de jeu : pas de nouvelle tâche de réassort avant)
    this.cmds = []; this.nLiv = 0; // les commandes signées, à livrer puis livrées (mission.js : extras), dans l'ordre des signatures
    const L = c.jeu.lieux, places = { ...L.restaurateurs };
    // ceux du château : au bord du trottoir, devant l'allée de leur terrasse (la porte, 2,9 m plus loin vers la rue)
    for (const q of L.chateau.restos) {
      const id = CHATEAU[q.nom], P = q.porte;
      if (id) places[id] = { x: P.x + Math.sin(P.rot) * 2.9, z: P.z + Math.cos(P.rot) * 2.9, h: P.rot, porte: P };
    }
    // (01/01/2027) le treizième, l'Auberge du Moulin, le prospect de la tournée : sa place, sa porte et son arrêt sont ceux de
    // la mission 1 (lieux.figurants, portes, arrets : « aux Grands Champs »)
    if (L.figurants.auberge) places.auberge = { ...L.figurants.auberge, porte: L.portes.auberge, arret: L.arrets.auberge };
    this.liste = TX.liste.filter(F => places[F.id]).map((F, i) => ({
      id: F.id, F, i, L: places[F.id], p: null, present: false, dtA: 0,
      statut: 'inconnu', gout: null, motif: null, tRel: 0, reste: null, numero: null, cartons: 0, demande: F.demande, signera: false, tSign: 0, appels: 0,
      notifie: 0, tVu: 0, vu: false, sonne: false, visite: null, tVisite: 0, dit: false, tAccroche: -1e9, iAccroche: 0, laisse: 0,
      cmd: null, g: null, range: null, tRange: 0, horaire: F.horaire || 'tenancier', tRea: 0,
      vin: F.vin, nb: 0, ep: null, pas: false, resteRea: null, surPlace: false, tIns: 0, ins: 0, iMot: 0, // (le réassort)
    }));
    // leur arrêt de livraison et leur place, pour la tournée (mission.js : lieux.arrets, lieux.figurants ; « h-... »)
    for (const r of this.liste) {
      const A = r.L.arret || (L.arretsChateau && L.arretsChateau[r.id]) || (() => { const P = c.jeu.reseau.projeter(r.L); return { x: +P.x.toFixed(2), z: +P.z.toFixed(2) }; })();
      L.arrets['h-' + r.id] = A; L.figurants['h-' + r.id] = r.L;
    }
    this.charger();
  }
  // ses heures (outils.js : HORAIRES ; les restaurateurs : tenancier)
  ouvertR(r, m) { return ouvertLe(m, r.horaire); } // (ses jours aussi : la mairie et la tonnellerie, du lundi au vendredi ; outils.js, JOURS)
  // quand il sera là la prochaine fois (« à 9 h », « demain à 9 h », « lundi à 9 h ») ; là mais occupé ailleurs : plus tard
  prochaine(r) {
    const m0 = this.j.minutes, j0 = Math.floor(m0 / 1440);
    if (this.ouvertR(r, m0)) return 'plus tard';
    for (let m = m0 + 15 - (((m0 % 15) + 15) % 15); m < m0 + 5 * 1440; m += 15) if (this.ouvertR(r, m)) {
      const jj = Math.floor(m / 1440), h = this.heureDite(m);
      return jj === j0 ? `à ${h}` : jj === j0 + 1 ? `demain à ${h}` : `${dateJeu(jj, 'semaine')} à ${h}`;
    }
    return 'plus tard';
  }
  get(id) { return this.liste.find(r => r.id === id) || null; }
  get rencontres() { return this.liste.filter(r => r.statut !== 'inconnu'); }
  get signees() { return this.liste.filter(r => r.statut === 'signee'); }
  // pendant ses heures, et pas pendant son coup de feu (repassez). Le jour des portes ouvertes (mission 4), Clémence, le
  // traiteur, attend avec ses plateaux dès 7 h (mission4.js : attendTraiteur) ; venue goûter aux portes ouvertes, elle
  // n'est pas devant son restaurant en même temps (portes.js : ailleurs)
  voulu(r, m) {
    // (l'Auberge du Moulin : pas avant que la tournée l'ait fait connaître, ni tant que l'aubergiste de la mission 1 attend dehors)
    if (r.F.tournee && (r.statut === 'inconnu' || this.j.aubergisteDehors?.())) return false;
    if (r.visite === null && this.j.visiteurs?.ailleurs(r.id)) return false;
    return this.ouvertR(r, m) || r.visite !== null || r.range !== null || (r.id === this.j.lieux.portesOuvertes.traiteur && !!this.j.portes?.attendTraiteur && ouvert(m, 'commerce'));
  }
  occupe(r) { const m = mn(this.j.minutes); return r.F.heures.some(([a, b]) => m >= a && m < b); }
  // la fin de son coup de feu en cours (minutes de jeu), et ce qu'on en dit (« 14 h », « 13 h 30 »)
  finCoupDeFeu(r) {
    const m = this.j.minutes, jm = mn(m), h = r.F.heures.find(([a, b]) => jm >= a && jm < b);
    return h ? m - jm + h[1] : m;
  }
  heureDite(t) { const x = mn(Math.round(t)), h = Math.floor(x / 60), k = x % 60; return `${h} h${k ? ' ' + String(k).padStart(2, '0') : ''}`; }
  // à repasser voir maintenant : son coup de feu est passé, il est là (le rappel du bureau a sonné ou sonnera)
  aRepasser(r) { return r.statut === 'repasser' && this.j.minutes >= r.tRel && this.ouvertR(r, this.j.minutes) && !this.occupe(r); }
  // quand repasser, dit dans le bureau : maintenant, vers l'heure de la fin de son service, ou demain matin s'il est fermé
  quand(r) {
    const m = this.j.minutes;
    if (this.aRepasser(r)) return TX.surPlace;
    if (m < r.tRel) return TX.vers(this.heureDite(r.tRel - 5));
    if (!this.ouvertR(r, m)) return r.horaire === 'tenancier' ? (mn(m) < 9 * 60 ? TX.desNeuf : TX.demain) : this.prochaine(r).replace(/^./, x => x.toUpperCase());
    return TX.vers(this.heureDite(this.finCoupDeFeu(r)));
  }
  // le point (x, z) est-il sous les yeux de la caméra ? (ils arrivent et partent hors de la vue)
  vu(x, z) {
    const cam = this.c.camera, dx = x - cam.position.x, dz = z - cam.position.z, d = Math.hypot(dx, dz);
    if (d > 80) return false;
    if (d < 8) return true;
    cam.getWorldDirection(V);
    return (dx * V.x + dz * V.z) / d > 0.35;
  }

  /* ------------------------------------------------------------ le réassort (reassorts.js) */
  // l'épisode en cours (null : sa première commande) ; ses cartons : ceux de l'épisode, d'autres quand la réserve
  // recommence, jamais ceux de sa dernière commande
  episode(r) { const E = REASSORTS[r.id]; return r.ep === null || !E ? null : E.suite[r.ep] || null; }
  cartonsDe(r) {
    const E = this.episode(r), S = REASSORTS[r.id].suite, tour = Math.floor((r.nb - 1) / S.length), haut = S.some(x => x.n >= 12);
    let n = E.n + (tour % 2 ? (haut ? -1 : 1) : 0);
    if (r.cmd && r.cmd.cartons === n) n += haut || n >= 12 ? -1 : 1;
    return Math.max(2, Math.min(12, n));
  }
  reassort(r) { return r.motif === 'reassort' && this.episode(r); }
  // ce que la tâche demande : 'seul' (il a téléphoné), 'appel', 'encore' (il avait dit « pas encore »), 'visite'
  genreRelance(r) { const p = this.episode(r).par; return p === 'attend' ? (r.pas ? 'encore' : 'appel') : p; }
  aVoir(r) { return r.statut === 'a_rappeler' && !!this.reassort(r) && this.genreRelance(r) === 'visite'; }
  noteReassort(r) { const E = this.episode(r), n = r.pas ? E.enc : E.note; return n.charAt(0).toUpperCase() + n.slice(1); }
  // ce que le bureau notifie pour qui est à rappeler (ou à aller voir)
  msgRelance(r) {
    if (!this.reassort(r)) return TX.notifs.relance({ ...r.F, motif: r.motif, numero: r.numero });
    if (r.ins) return RL.insiste[this.aVoir(r) ? 'visite' : 'appel'][r.ins - 1](r.F.nom);
    return `${r.F.nom} : ${r.pas ? this.episode(r).enc : this.episode(r).note}`;
  }
  // une phrase tirée à tour de rôle : d'après le client et le nombre de ses commandes
  tour(L, r) { return L[(r.i + r.nb) % L.length]; }
  // la tâche de réassort : l'épisode de sa prochaine commande (ou la relance après son « pas encore »)
  proposer(r) {
    const m = this.j.minutes;
    r.tRea = 0; r.statut = 'a_rappeler'; r.motif = 'reassort'; r.nb = Math.max(1, r.nb);
    r.ep = (r.nb - 1) % REASSORTS[r.id].suite.length; r.vin = this.episode(r).vin || r.F.vin; r.demande = this.cartonsDe(r);
    r.vu = false; r.notifie = 0; r.ins = 0; r.tIns = m + INSISTE;
    this.tRelance = m + ESPACE;
    this.file.push({ r, msg: this.msgRelance(r), relance: true });
    this.changer();
  }
  // ce qui se dit, au téléphone ou sur place : il commande, ou il n'a besoin de rien pour l'instant
  conversation(r, visite) {
    const E = this.episode(r), F = r.F, vous = txt => ({ qui: 'Vous', txt }), lui = txt => ({ qui: F.qui, txt });
    const debut = vous(this.tour(RL.ouvre[visite ? 'visite' : this.genreRelance(r)] || RL.ouvre.appel, r));
    if (E.par === 'attend' && !r.pas) return { issue: 'pasEncore', lignes: [debut, lui(E.att), vous(this.tour(RL.patiente, r))] };
    return { issue: 'commande', lignes: [debut, ...E.dit.map(x => lui(x.replace('{n}', r.demande))), vous(this.tour(RL.prepare, r)), lui(this.tour(TX.attendLien, r))] };
  }
  // « pas encore » : le bureau redira quand le relancer
  pasEncore(r) {
    const j = this.j;
    r.statut = 'signee'; r.pas = true; r.tRea = j.minutes + PAS_ENCORE[0] + hasard(8800 + r.i * 19 + r.nb)() * PAS_ENCORE[1];
  }
  // la commande à préparer, au bout de l'appel ou de la visite
  preparer(r) {
    const tel = this.j.tel;
    r.statut = 'commande'; r.cartons = 0; r.laisse = 0;
    if (!r.numero || r.motif === 'reassort') r.numero = 'C-' + (NUM0 + this.nCmd++);
    tel.resto = r.id; tel.app = 'restoCmd';
  }
  // passé le voir alors qu'une tâche de réassort l'attend : on en parle sur place
  surPlace(r) {
    const c = this.conversation(r, true);
    r.visite = 'commande'; r.vu = true;
    this.c.hud.dire(c.lignes, () => {
      if (r.visite !== 'commande') return; // (parti au milieu de la conversation : la tâche reste)
      r.visite = null;
      if (r.statut !== 'a_rappeler') return;
      this.retirer(r);
      if (c.issue === 'commande') { this.preparer(r); r.surPlace = true; this.j.tel.ouvrir('restoCmd'); } else this.pasEncore(r);
      this.changer();
    });
  }
  // ses notifications en attente n'ont plus d'objet
  retirer(r) { for (let i = this.file.length - 1; i >= 0; i--) if (this.file[i].r === r) this.file.splice(i, 1); }

  /* ------------------------------------------------------------ dans le monde */
  creer(r) {
    const p = new Pieton(perso(r.F.perso));
    p.placer(r.L.x, r.L.z, r.L.h);
    p.etq = this.c.hud.etiquette('', 'bulle');
    p.surServi = () => this.deguster(r); // (verres.js : le verre servi)
    this.c.scene.add(p.m.groupe);
    r.p = p; r.present = this.voulu(r, this.j.minutes); p.m.groupe.visible = r.present;
  }
  // À chaque image (main.js : bourg). c : { t, minutes, ego, aPied, danger (le véhicule conduit), pousser(p, r) }
  maj(dt, c) {
    const cam = this.c.camera.position;
    // créés quand la caméra approche, un par image
    if (this.prets < this.liste.length) for (const r of this.liste) if (!r.p && (r.L.x - cam.x) ** 2 + (r.L.z - cam.z) ** 2 < CREER * CREER) { this.creer(r); this.prets++; break; }
    this.n++;
    for (const r of this.liste) {
      const p = r.p;
      if (!p) continue;
      const voulu = this.voulu(r, c.minutes);
      if (voulu !== r.present && !this.vu(p.pos.x, p.pos.z)) { r.present = voulu; p.m.groupe.visible = voulu; if (voulu) p.placer(r.L.x, r.L.z, r.L.h); }
      if (!r.present) continue;
      const d2 = (p.pos.x - cam.x) ** 2 + (p.pos.z - cam.z) ** 2;
      // ses cartons livrés : il les rentre (rentrer) ; loin de nous, c'est fait d'un coup
      if (r.range) { if (d2 > ANIME * ANIME) this.finirRange(r); else { this.ranger(r, dt, c); continue; } }
      if (d2 > ANIME * ANIME && !r.visite) continue;
      r.dtA += dt;
      if (d2 > 3600 && !r.visite && (this.n + r.i) % 3) continue;
      const dtg = r.dtA; r.dtA = 0;
      this.vivre(r, dtg, c);
    }
  }
  // Devant son restaurant : il regarde la rue, se tourne vers qui approche à pied et fait signe ; il interpelle qui
  // passe (s'il ne le connaît pas encore) ; il s'écarte d'un saut du véhicule qui fonce sur lui, puis revient à sa place
  vivre(r, dt, c) {
    const p = r.p, F = r.F, hud = this.c.hud, ego = c.ego, d = Math.hypot(ego.x - p.pos.x, ego.z - p.pos.z);
    // un véhicule lancé droit sur lui : un saut de côté, du côté où il est déjà
    const g = c.danger;
    if (g && Math.abs(g.v) > 1.6 && p.sautT <= 0 && !r.visite) {
      const sg = Math.sign(g.v), fx = Math.sin(g.h) * sg, fz = Math.cos(g.h) * sg, rx = p.pos.x - g.x, rz = p.pos.z - g.z;
      const devant = rx * fx + rz * fz, cote = rx * fz - rz * fx;
      if (devant > 0 && devant < 3 + Math.abs(g.v) * 0.9 && Math.abs(cote) < 2.2) {
        const s = cote >= 0 ? 1 : -1;
        p.sauter(fz * s, -fx * s); hud.bulle(p.etq, 'Holà !', 1.6);
      }
    }
    if (p.sautT > 0) { p.update(dt, 0, 0, 0, false, this.c.col, c.t); c.pousser?.(p.pos, 0.34); this.bulle(p); return; }
    // revenir à sa place (après un saut)
    const ex = r.L.x - p.pos.x, ez = r.L.z - p.pos.z, de = Math.hypot(ex, ez);
    if (de > 0.25) {
      p.regard = null; p.salut = false;
      p.update(dt, ex / de, ez / de, 1, false, this.c.col, c.t, Math.min(1.2, 0.3 + de));
      c.pousser?.(p.pos, 0.34); this.bulle(p); return;
    }
    // la visite : tourné vers vous ; parti sans servir le verre, elle est à refaire
    if (r.visite) {
      p.h = Math.atan2(ego.x - p.pos.x, ego.z - p.pos.z); p.salut = false;
      p.regard = REGARD.set(ego.x, (ego.y || 0) + 1.6, ego.z);
      if (r.visite === 'goute' && (r.tVisite -= dt) <= 0 && !r.dit) {
        r.dit = true;
        r.gout = this.gout(r);
        hud.dire([...F[r.gout], TX.noter[r.i % TX.noter.length]], () => this.noter(r));
      }
      if ((r.visite === 'verre' || r.visite === 'parle' || r.visite === 'commande') && d > LOIN_VISITE) {
        r.visite = null; p.servable = false; hud.bulle(p.etq, TX.parti, 2.2);
      }
    } else if (c.aPied && d < 10) {
      p.h = Math.atan2(ego.x - p.pos.x, ego.z - p.pos.z); p.salut = d < 6;
      p.regard = REGARD.set(ego.x, (ego.y || 0) + 1.6, ego.z);
      // il vous interpelle en passant (un inconnu, une fois par minute au plus)
      if (r.statut === 'inconnu' && d < ACCROCHE && d > PORTEE && c.t - r.tAccroche > 60 && !p.etq.vu) {
        r.tAccroche = c.t; hud.bulle(p.etq, F.accroche[r.iAccroche++ % F.accroche.length], 3);
      }
    } else { p.h = r.L.h; p.salut = false; p.regard = null; }
    p.sync(dt, c.t);
    this.bulle(p);
  }
  bulle(p) { if (p.etq.vu) this.c.hud.placer(p.etq, p.pos.x, p.pos.y + 2.3, p.pos.z, p.m.groupe.visible); }
  // les taches de contact ; vu(m, x, z) : main.js, ombrePerso (dessiné ou non selon la distance)
  taches(t, vu) {
    for (const r of this.liste) { const p = r.p; if (p && r.present && p.m.groupe.visible && vu(p.m, p.pos.x, p.pos.z)) t.poser(p.pos.x, p.pos.z, 0.4, 0.4, 0, p.pos.y); }
  }
  // verres.js : ceux à qui l'on peut servir un verre (il l'a demandé), et ceux qui boivent le leur
  candidats(f) { for (const r of this.liste) if (r.p && r.present && (r.p.servable || r.p.verre > 0)) f(r.p, 2.6); }

  /* ------------------------------------------------------------ la visite */
  // le tenancier à qui l'on peut parler (libre : à pied, rien d'autre en cours) ; son étiquette
  chercher(libre) {
    this.presentable = null;
    if (!libre) return;
    const J = this.j.joueur.pos;
    let dmin = PORTEE;
    for (const r of this.liste) {
      const p = r.p;
      if (!p || !r.present || r.visite || r.range || p.servable || p.verre > 0 || p.sautT > 0) continue;
      const d = Math.hypot(p.pos.x - J.x, p.pos.z - J.z);
      if (d < dmin) { dmin = d; this.presentable = r; }
    }
  }
  libelle(r) { return r.statut === 'inconnu' || r.statut === 'repasser' ? TX.presenter : `Parler à ${r.F.qui}`; }
  // « Présenter nos vins » : il se présente et demande à goûter (ou il n'a pas le temps) ; déjà rencontré, un mot
  presenter(r) {
    const j = this.j, p = r.p, F = r.F, J = j.joueur, hud = this.c.hud;
    J.h = Math.atan2(p.pos.x - J.pos.x, p.pos.z - J.pos.z); J.v = 0;
    hud.vider();
    // (Teddy, 28/11/2026 : « quand on va voir un restaurateur spontanément et qu'il nous renvoie pour passer plus tard,
    // c'est le moment de le mettre dans le bureau et que ça sonne en rappel le bon moment ») En plein coup de feu : noté
    // dans le bureau, « À repasser voir » ; le bureau sonne quand son service est fini (update). Repassé trop tôt : il le
    // redit. Repassé à temps : il se présente, comme la première fois, et demande à goûter.
    if (r.statut === 'inconnu' || r.statut === 'repasser') {
      if (this.occupe(r)) {
        const t = this.finCoupDeFeu(r), deja = r.statut === 'repasser';
        // (un prospect qui n'est pas un restaurant, F.rencontre : pas de coup de feu ni de service, il est occupé)
        const P = F.rencontre ? HORS.occupe : TX;
        hud.dire(deja ? [{ qui: F.qui, txt: P.encoreOccupe[r.iMot++ % P.encoreOccupe.length](this.heureDite(t)) }] : [...F.occupe, ...P.repasserDit[r.i % P.repasserDit.length](this.heureDite(t))], () => {
          if (r.statut !== 'inconnu' && r.statut !== 'repasser') return;
          const neuf = r.statut === 'inconnu';
          r.statut = 'repasser'; r.tRel = t + 5; r.sonne = false;
          if (neuf) { son.jouer('succes'); hud.banniere(...TX.bannieres.repasser(r.F, this.heureDite(t)), 3.2); }
          this.changer();
        });
        return;
      }
      r.visite = 'parle'; r.dit = false; r.sonne = true;
      hud.dire(r.statut === 'repasser' ? [{ qui: F.qui, txt: (F.rencontre ? HORS.occupe : TX).revoila[r.i % 4] }, ...F.presentation.slice(1)] : F.presentation, () => { if (r.visite === 'parle') { r.visite = 'verre'; p.servable = true; } });
      return;
    }
    if (r.statut === 'a_rappeler' && this.reassort(r) && !this.j.mission.appelEnCours) { this.surPlace(r); return; }
    hud.dire([{ qui: F.qui, txt: this.motDuJour(r) }]);
  }
  // repassé le voir, rien à lui vendre : d'abord ce qu'il dit de sa dernière livraison (ou de celle qu'il attend), puis, si
  // l'on insiste, un mot de la pluie et du beau temps ; jamais deux fois de suite le même
  motDuJour(r) {
    const F = r.F, E = REASSORTS[r.id], c = r.cmd, k = r.iMot++;
    const livre = c && !['signee', 'chargee'].includes(c.statut);
    if (r.nb && k % 4) return E.bavarde[(k % 4 + r.nb) % E.bavarde.length];
    if (livre) { const e = c.ep === null ? null : E.suite[c.ep]; return e ? e.rev : F.revoir.livree || HORS.revoirLivree; }
    if (r.statut === 'signee') return c && c.ep !== null ? E.resig[r.nb % E.resig.length] : F.revoir.signee;
    return ['non', 'refusee'].includes(r.statut) ? F.revoir.fini : F.revoir.attente;
  }
  // le verre servi (verres.js) : il goûte ; deux secondes plus tard, il dit ce qu'il en pense (vivre)
  deguster(r) {
    if (r.visite !== 'verre') return;
    r.visite = 'goute'; r.tVisite = 2.2; r.p.servable = false;
  }
  // il aime, ou il est partagé : tiré au sort d'après son penchant, toujours le même pour lui
  gout(r) { return r.F.tournee ? 'aime' : hasard(7700 + r.i * 31)() < 0.3 + 0.6 * r.F.penchant ? 'aime' : 'mitige'; }
  // noté dans le bureau : le bureau proposera de le rappeler un peu plus tard (une à deux heures et demie de jeu)
  noter(r) {
    if (r.visite !== 'goute') return;
    const j = this.j;
    r.visite = null; r.statut = 'rencontre'; r.motif = 'degustation'; succes.compter('prospects');
    r.demande = r.gout === 'aime' ? r.F.demande : Math.max(1, r.F.demande - 2);
    r.tRel = j.minutes + 60 + hasard(4100 + r.i)() * 90;
    son.jouer('succes');
    this.c.hud.banniere(...TX.bannieres.rencontre(r.F), 3.2);
    this.changer();
  }

  // (01/01/2027, l'audit ANX-10) La tournée derrière nous, l'Auberge du Moulin devient le treizième prospect, déjà rencontré :
  // il a goûté le rouge à la mission 1 et demandé qu'on le rappelle ; le bureau le proposera le lendemain à 10 h
  // (l'heure de la partie est connue : main.js l'appelle après l'avoir posée). Le pont vers les douze autres : la rubrique « Prospects
  // rencontrés : 1 sur 13 » existe d'emblée. Une fois pour toutes (gardé avec les autres : sauver).
  pont() {
    const r = this.get('auberge');
    if (!r || r.statut !== 'inconnu') return false;
    r.statut = 'rencontre'; r.gout = 'aime'; r.motif = 'degustation'; r.demande = r.F.demande; r.reste = null; r.tRel = (Math.floor(this.j.minutes / 1440) + 1) * 1440 + H_PONT;
    succes.compter('prospects');
    this.changer();
    return true;
  }

  /* ------------------------------------------------------------ le bureau : relances, appels, commandes */
  // À chaque image de jeu (main.js : miseAJour) : les relances qui arrivent (pendant ses heures), les signatures, les
  // notifications, la sauvegarde
  update(dt) {
    const j = this.j, m = j.minutes, tel = j.tel;
    for (const r of this.liste) {
      const ouvert = this.ouvertR(r, m);
      if (r.reste !== null) { r.tRel = m + r.reste; r.reste = null; } // (une partie reprise : le délai gardé)
      if (r.resteRea !== null) { r.tRea = m + r.resteRea; r.resteRea = null; }
      // le réassort : le moment venu, à ses heures, une tâche de plus dans le bureau (pas toutes à la fois)
      if (r.statut === 'signee' && r.tRea && m >= r.tRea && ouvert && !r.range && m >= this.tRelance && this.relances < OUVERTES) { this.proposer(r); continue; }
      // une tâche de réassort laissée de côté : le client n'a toujours pas recommandé, le bureau insiste
      if (!r.tIns) r.tIns = m + INSISTE;
      if (r.statut === 'a_rappeler' && r.ins < 2 && m >= r.tIns && ouvert && this.reassort(r)) {
        r.ins++; r.tIns = m + INSISTE; r.vu = false; r.notifie = 0; this.retirer(r);
        this.file.push({ r, msg: this.msgRelance(r), relance: true });
        this.changer();
      }
      if ((r.statut === 'rencontre' || r.statut === 'nonSignee') && ouvert && m >= r.tRel) {
        if (r.statut === 'nonSignee') r.motif = 'signature';
        r.statut = 'a_rappeler'; r.vu = false; r.notifie = 0;
        this.file.push({ r, msg: this.msgRelance(r), relance: true });
        this.changer();
      } else if (r.statut === 'repasser' && !r.sonne && this.aRepasser(r)) {
        r.sonne = true; r.vu = false;
        this.file.push({ r, msg: (r.F.rencontre ? HORS.occupe : TX.notifs).repasser(r.F), repasser: true });
        this.changer();
      } else if (r.statut === 'envoyee' && (r.tSign -= dt) <= 0) {
        if (r.signera) {
          r.statut = 'signee';
          // (elle devient une commande à livrer : ses cartons au chai, son arrêt dans la tournée ; mission.js, main.js)
          if (!r.cmd || r.cmd.numero !== r.numero) { r.cmd = this.nouvelleCmd(r, 'signee', this.nLiv++); this.cmds.push(r.cmd); r.nb++; r.pas = false; r.iMot = 0; }
          const re = r.cmd.ep !== null;
          this.file.push({ r, msg: (re ? RL : HORS).signee(r.cmd), cmd: r.cmd });
          succes.gagner('signe'); son.jouer('succes'); j.hud.banniere(...(re ? RL.banniereSignee(r.cmd) : TX.bannieres.signee({ ...r.F, cartons: r.cartons })), 3.4);
        } else { r.statut = 'nonSignee'; r.tRel = m + 40 + hasard(5200 + r.i * 7 + r.appels)() * 50; }
        this.changer();
      } else if (r.statut === 'a_rappeler' && !r.vu && r.notifie > 0 && r.notifie < 2 && (r.tVu += dt) > REVOIR && !this.file.some(x => x.r === r)) {
        this.file.push({ r, msg: this.msgRelance(r), relance: true });
      } else if (r.statut === 'commande' && !tel.ouvert && !j.pc.ouvert && (r.laisse += dt) > 8 && r.laisse < 9 && !this.file.some(x => x.r === r)) {
        this.file.push({ r, msg: TX.notifs.commande(r.F) }); // une commande laissée en plan
      }
      if (r.statut === 'commande' && (tel.ouvert || j.pc.ouvert)) r.laisse = 0;
    }
    this.notifier(dt);
    if (this.sale && (this.tSauve += dt) > 1) this.sauver();
  }
  // ce que Ma journée compte (31/12/2026 : elle disait « Pas de rappel aujourd'hui » au-dessus d'un prospect à rappeler) :
  // ceux qu'il faut rappeler ou dont la commande attend d'être préparée, ceux qu'il faut aller voir ou repasser voir
  get aRappeler() { let n = 0; for (const r of this.liste) if ((r.statut === 'a_rappeler' && !this.aVoir(r)) || r.statut === 'commande') n++; return n; }
  get aVisiter() { let n = 0; for (const r of this.liste) if (this.aVoir(r) || this.aRepasser(r)) n++; return n; }
  // les tâches de réassort ouvertes : à appeler, à aller voir, ou la commande laissée en plan
  get relances() { let n = 0; for (const r of this.liste) if (r.motif === 'reassort' && (r.statut === 'a_rappeler' || r.statut === 'commande')) n++; return n; }
  // La notification du bureau (une à la fois) : jamais par-dessus celle d'une mission, ni pendant un appel, un geste, la
  // carte de fin, le téléphone ou le portable ouverts, sans réseau
  get reseau() { const R = this.j.traitement; return !R || !R.actif || R.reseau; }
  notifier(dt) {
    const j = this.j, tel = j.tel;
    // (01/01/2027) une nouvelle du bureau restée sans qu'on ouvre le téléphone (« Chez Paulette a signé ») ne retient plus la
    // suivante (le rappel de l'auberge) : au bout de 8 s elle la suit, et la pastille les compte ; celle d'une mission, si
    const attend = !!(tel.notif && tel.notifResto);
    if (!this.file.length || tel.ouvert || (tel.notif && !attend) || j.pc.ouvert || j.gestes.actif || j.finVue || j.mission.appelEnCours || j.mission.attenteBL || !this.reseau) { this.tNotif = 0; return; }
    if ((this.tNotif += dt) < (attend ? 8 : 3)) return;
    this.tNotif = 0;
    // (une tournée en route : le réassort attendra qu'on soit rentré)
    const k = j.mission.tour.length ? this.file.findIndex(y => !(y.relance && this.reassort(y.r))) : 0;
    if (k < 0) return;
    const x = this.file.splice(k, 1)[0], r = x.r;
    if (x.relance && (r.statut !== 'a_rappeler' || r.vu)) return; // (déjà vue, ou déjà rappelé)
    // (déjà repassé le voir ; ou plus le bon moment quand le téléphone se libère : fermé, ou de nouveau en plein coup de feu : il resonnera)
    if (x.repasser && (r.statut !== 'repasser' || !this.aRepasser(r))) { if (r.statut === 'repasser') r.sonne = false; return; }
    if (x.cmd && x.cmd.statut !== 'signee') return; // (déjà chargée ou livrée quand le téléphone se libère : plus la peine)
    if (x.relance) { r.notifie++; r.tVu = 0; }
    this.message = x.msg;
    tel.notifier('bureau', true, attend ? (tel.notifN || 1) + 1 : 1); son.jouer('vibre');
  }
  // quelque chose a changé : la sauvegarde, et l'écran du bureau s'il est affiché (téléphone ou portable)
  changer() {
    this.sale = true;
    const j = this.j, tel = j.tel;
    if (tel.ouvert && ['accueil', 'bureau', 'commande', 'restoCmd', 'missions', 'tournee'].includes(tel.app)) tel.afficher();
    if (j.pc.ouvert && (j.pc.fenetre === 'bureau' || j.pc.fenetre === 'vitisoft')) j.pc.afficher();
  }
  // L'issue d'un appel, tirée au sort d'après ce qu'il avait dit (il aimait : plutôt une commande, et signée) et le
  // nombre d'appels déjà passés ; toujours la même pour une même partie
  issue(r) {
    if (r.F.tournee) { r.signera = true; return 'commande'; } // (il avait demandé qu'on le rappelle : il commande, et il signe)
    const rr = hasard(9301 + r.i * 97 + r.appels * 13), x = rr(), p = r.F.penchant * (r.gout === 'aime' ? 1 : 0.6);
    if (x < p) { r.signera = rr() < (r.gout === 'aime' ? 0.75 : 0.5); return 'commande'; }
    if (r.appels < 2 && x < p + (1 - p) * 0.55) return 'plusTard';
    return 'non';
  }
  peutAppeler(r) { return r.statut === 'a_rappeler' && !this.aVoir(r) && !r.visite && this.ouvertR(r, this.j.minutes) && this.reseau && !this.j.mission.appelEnCours; }
  // L'appel (Ma journée, « Appeler ») : l'écran d'appel de la tournée ; la conversation, puis la commande à préparer, ou la
  // suite (rappeler plus tard, un refus poli, la commande pas signée qu'il ne prendra pas)
  appeler(id) {
    const r = this.get(id), j = this.j, tel = j.tel, m = j.mission, hud = this.c.hud, F = r && r.F;
    if (!r || !this.peutAppeler(r)) return;
    const C = this.reassort(r) ? this.conversation(r) : null, issue = C ? C.issue : r.motif === 'signature' ? 'refus' : this.issue(r);
    if (C) r.signera = true; // (il connaît la maison : il signe)
    m.appelEnCours = 'resto:' + id; r.statut = 'appel'; r.vu = true;
    if (tel.notifResto) tel.notifier(null);
    this.retirer(r);
    tel.appelResto = r.F; tel.tAppel = 0; tel.app = 'appel'; tel.afficher();
    hud.vider();
    const lignes = C ? C.lignes : issue === 'commande' ? [...F.appel.commande(r.demande), { qui: 'Vous', txt: this.tour(TX.prepare, r) }, { qui: F.qui, txt: this.tour(TX.attendLien, r) }] : F.appel[issue];
    hud.dire(lignes, () => {
      m.appelEnCours = null; tel.appelResto = null; r.appels++;
      if (issue === 'commande') {
        r.surPlace = false; this.preparer(r);
      } else {
        if (issue === 'pasEncore') this.pasEncore(r); else
        if (issue === 'plusTard') {
          // « la semaine prochaine » : le bureau le reproposera le lendemain, dans la matinée
          const jour = Math.floor(j.minutes / 1440);
          r.statut = 'rencontre'; r.motif = 'plusTard'; r.tRel = (jour + 1) * 1440 + 540 + hasard(6100 + r.i * 3 + r.appels)() * 150;
        } else r.statut = issue === 'refus' ? 'refusee' : 'non';
        tel.app = 'bureau';
      }
      if (tel.ouvert) tel.afficher();
      this.changer();
    });
    this.changer();
  }
  // la commande, préparée pendant l'appel : la quantité part de zéro (la consigne du jeu rappelle ce qu'il a dit)
  quantite(id, delta) { const r = this.get(id); if (r && r.statut === 'commande') r.cartons = Math.max(0, Math.min(12, r.cartons + delta)); }
  envoyer(id) {
    const r = this.get(id);
    if (!r || r.statut !== 'commande') return true;
    if (r.cartons !== r.demande) return false;
    r.statut = 'envoyee'; r.tSign = r.signera ? 12 + hasard(5300 + r.i + r.nb * 41)() * 14 : 50 + hasard(5400 + r.i)() * 20;
    son.jouer('envoi');
    this.changer();
    return true;
  }
  // Les actions venues du téléphone (ou du bureau sur le portable) : r-appel, r-cmd, r-qte, r-signer. Rend vrai s'il faut
  // redessiner l'écran.
  action(tel, nom, arg) {
    switch (nom) {
      case 'r-appel': this.appeler(arg); return false;
      case 'r-aller': { // (à aller voir : le GPS mène à lui)
        const r = this.get(arg), A = r && this.j.lieux.arrets['h-' + r.id];
        if (A && this.j.gps) { this.j.gps.aller({ id: 'h-' + r.id, nom: r.F.nom, x: A.x, z: A.z }); son.jouer('envoye'); tel.toast(GPS.parti(r.F.nom)); }
        return false;
      }
      case 'r-cmd': tel.resto = arg; tel.app = 'restoCmd'; return true;
      case 'r-qte': this.quantite(tel.resto, Number(arg)); return true;
      case 'r-signer': if (!this.envoyer(tel.resto)) { son.jouer('erreur'); tel.toast(TX.consigne({ ...this.get(tel.resto).F, demande: this.get(tel.resto).demande })); return false; } return true;
    }
    return false;
  }

  /* ------------------------------------------------------------ les écrans (telephone.js, pc.js) */
  // Ma journée : en haut, le rappel du moment (quand la tournée n'a rien de plus pressé à montrer)
  carte() {
    const r = this.liste.find(x => x.statut === 'a_rappeler') || this.liste.find(x => x.statut === 'commande') || this.liste.find(x => this.aRepasser(x));
    if (!r) return '';
    if (r.statut === 'repasser') return `<div class="carte-a-faire bureau"><p class="ap-sur">${esc(TX.statuts.repasser[1])}</p><b>${esc(r.F.nom)} · ${esc(r.F.lieu)}</b><span class="ap-note">${esc(this.fil(r))}</span></div>`;
    if (this.aVoir(r)) return `<div class="carte-a-faire bureau"><p class="ap-sur">${esc(RL.tags.visite)}</p><b>${esc(r.F.nom)} · ${esc(r.F.lieu)}</b><span class="ap-note">${esc(this.noteReassort(r))}</span>${this.bouton(r)}</div>`;
    if (r.statut === 'commande') return `<div class="carte-a-faire bureau"><p class="ap-sur">${esc(TX.statuts.commande[1])}</p><b>${esc(r.F.nom)}</b><button class="ap-bt plein" data-a="r-cmd:${r.id}">Préparer la commande</button></div>`;
    const pourquoi = r.motif === 'signature' ? TX.nonSigneeNote({ numero: r.numero }) : this.reassort(r) ? this.noteReassort(r) : TX.propose(r.F);
    return `<div class="carte-a-faire bureau"><p class="ap-sur">${esc(TX.aRappeler)}</p><b>${esc(r.F.nom)}</b><span class="ap-note">${esc(pourquoi)}</span>${this.bouton(r)}</div>`;
  }
  bouton(r) {
    if (r.statut === 'commande') return `<button class="ap-bt plein" data-a="r-cmd:${r.id}">Préparer la commande</button>`;
    if (r.statut === 'repasser') return `<span class="tag ${this.aRepasser(r) ? 'jour' : 'decroche'}">${esc(this.quand(r))}</span>`;
    if (r.statut !== 'a_rappeler') return '';
    // (à aller voir, à pied : le GPS y mène ; pas depuis l'ordinateur, où l'on est assis)
    if (this.aVoir(r) && !this.ouvertR(r, this.j.minutes)) return `<span class="tag decroche">${esc(RL.sera(this.prochaine(r)))}</span>`;
    if (this.aVoir(r)) return this.j.tel.surPortable ? '' : `<button class="ap-bt plein" data-a="r-aller:${r.id}">${esc(RL.yAller)}</button>`;
    if (!this.ouvertR(r, this.j.minutes)) return `<span class="tag decroche">${esc(r.horaire === 'tenancier' ? TX.ferme : TX.ferme.replace(/ en journée$/, ' ' + this.prochaine(r)))}</span>`;
    if (!this.reseau) return `<span class="tag decroche">${esc(TX.sansReseau)}</span>`;
    return `<button class="ap-bt plein" data-a="r-appel:${r.id}"${this.j.mission.appelEnCours ? ' disabled' : ''}>Appeler</button>`;
  }
  // la note du fil du client, d'après où il en est
  fil(r) {
    const F = r.F, c = { numero: r.numero, cartons: r.cartons, produit: VINS[r.vin].produit };
    switch (r.statut) {
      case 'repasser': {
        const P = F.rencontre ? HORS.occupe : TX;
        return this.aRepasser(r) ? P.repasserPret(F) : P.repasserNote(F, this.quand(r).toLowerCase());
      }
      case 'a_rappeler': return r.motif === 'signature' ? TX.nonSigneeNote(c) : this.reassort(r) ? this.noteReassort(r) : `${TX.propose(F)} ${F.notes[r.gout] || ''}`;
      case 'signee': {
        const k = r.cmd;
        if (!k) return TX.signeeNote(c);
        if (r.pas) return RL.pasEncore;
        if (k.statut === 'signee') return k.surPalette ? HORS.fil.signee(k) : HORS.fil.attente(k);
        if (k.statut === 'chargee') return HORS.fil.chargee(k, k.veh && k.veh.genre);
        return k.statut === 'livree' ? HORS.fil.livree(k) : HORS.fil.facturee(k);
      }
      case 'envoyee': return `${BUREAU.envoi(F)}`;
      case 'nonSignee': return TX.nonSigneeNote(c);
      case 'refusee': return TX.refusNote(c);
      case 'non': return `${F.notes[r.gout] || ''} ${TX.nonNote}`;
      case 'rencontre': return `${F.notes[r.gout] || ''} ${r.motif === 'plusTard' ? TX.plusTardNote : TX.dira}`;
      default: return F.notes[r.gout] || '';
    }
  }
  // Ma journée : la rubrique des restaurateurs rencontrés (rien tant qu'on n'en a rencontré aucun) ; ceux qui attendent
  // quelque chose d'abord. Vue : les relances sont vues.
  rubrique() {
    const R = this.rencontres;
    if (!R.length) return '';
    const ordre = { a_rappeler: 0, commande: 1, repasser: 2, appel: 3, envoyee: 4, nonSignee: 5, rencontre: 6, signee: 7, refusee: 8, non: 9 };
    const ligne = r => {
      if (r.statut === 'a_rappeler' || r.statut === 'repasser') r.vu = true;
      const re = r.statut === 'a_rappeler' && this.reassort(r);
      const [k, t] = re ? ['jour', RL.tags[this.genreRelance(r)]] : r.statut === 'signee' && r.pas ? ['decroche', RL.tagPas]
        : (r.statut === 'signee' && r.cmd && HORS.statuts[r.cmd.statut]) || TX.statuts[r.statut] || TX.statuts.a_rappeler;
      // (sa combien de commande : un client fidèle)
      const rang = r.nb > 1 ? ` · ${RL.rang(r.nb)}` : '';
      return `<div class="rappel resto"><span class="av" style="background:${r.F.coul}">${esc(r.F.ini)}</span><div class="rq"><b>${esc(r.F.nom)} · ${esc(r.F.lieu)}</b><span>${esc(r.F.genre)} · ${esc(r.F.qui)}${rang}</span><span>${esc(this.fil(r))}</span><div class="rl"><span class="tag ${k}">${esc(t)}</span>${this.bouton(r)}</div></div></div>`;
    };
    // les clients à relancer pour le réassort d'abord (des tâches), puis tous les autres
    const T = R.filter(r => r.statut === 'a_rappeler' && this.reassort(r)), autres = R.filter(r => !T.includes(r)).sort((a, b) => ordre[a.statut] - ordre[b.statut]);
    return (T.length ? `<p class="ap-h">${esc(RL.rubrique)}</p>${T.map(ligne).join('')}` : '') + (autres.length ? `<p class="ap-h">${esc(HORS.rubrique)} : ${R.length} sur ${this.liste.length}</p>${autres.map(ligne).join('')}` : '');
  }
  // l'onglet Commandes : les commandes des restaurateurs (préparée, envoyée, signée)
  lignesCommandes() {
    const ligne = (F, numero, qte, act, produit = F.produit) => `<div class="arret"><span class="num" style="background:${F.coul}">${esc(F.ini)}</span><div class="rq"><b>${numero} · ${esc(F.nom)}</b><span>${qte} · ${esc(produit)}</span></div>${act}</div>`;
    const enCours = this.liste.filter(r => r.numero && !this.cmds.some(c => c.numero === r.numero) && (['commande', 'envoyee', 'nonSignee', 'refusee'].includes(r.statut) || (r.statut === 'a_rappeler' && r.motif === 'signature'))).map(r => {
      const st = r.statut === 'a_rappeler' ? 'nonSignee' : r.statut, [k, t] = TX.statuts[st];
      const act = r.statut === 'commande' ? `<button class="ap-bt plein" data-a="r-cmd:${r.id}">Préparer</button>` : `<span class="tag ${k}">${esc(t)}</span>`;
      return ligne(r.F, r.numero, r.statut === 'commande' ? 'Quantité à saisir' : `${r.cartons} cartons`, act, VINS[r.vin].produit);
    });
    const livraisons = [...this.cmds].reverse().map(c => { const [k, t] = HORS.statuts[c.statut]; return ligne(c.r.F, c.numero, `${c.cartons} cartons`, `<span class="tag ${k}">${esc(t)}</span>`, c.produit); });
    return [...enCours, ...livraisons].join('');
  }
  // La commande d'un restaurateur (comme celles de la tournée) : le formulaire, puis la confirmation d'envoi
  ecranCommande(tel) {
    const r = this.get(tel.resto), F = r && r.F;
    const tete = tel.entete('Commandes', 'bureau', 'ouvrir:bureau') + tel.onglets('commande');
    if (!r) return tete + '<div class="ap-corps"></div>';
    if (r.statut === 'commande') {
      const bt = r.cartons * 6, V = VINS[r.vin], ht = bt * V.pu;
      return tete + `<div class="ap-corps">
        <p class="consigne">${esc(TX.consigne({ ...F, demande: r.demande }))}</p>
        <p class="ap-sur">Nouvelle commande · ${r.numero}</p><p class="fc-client"><b>${esc(F.nom)}</b><br>${esc(F.lieu)}</p>
        <p class="ap-note">${esc(r.surPlace ? RL.surPlace(F.qui) : BUREAU.commande)}</p>
        <div class="cd-ligne"><span><b>${esc(V.produit)}</b><br><small>${bt} bouteilles · ${eur(V.pu)} HT la bouteille</small></span>
          <div class="pas"><button data-a="r-qte:-1" aria-label="Un carton de moins"${r.cartons <= 0 ? ' disabled' : ''}>−</button><b>${r.cartons}</b><button data-a="r-qte:1" aria-label="Un carton de plus"${r.cartons >= 12 ? ' disabled' : ''}>+</button></div></div>
        <p class="ap-note">Cartons de 6 bouteilles.</p>
        <div class="fc-tot"><span class="g">Total HT</span><b class="g">${eur(ht)}</b></div>
        <button class="ap-bt plein large" data-a="r-signer"${r.cartons ? '' : ' disabled'}>Envoyer pour signature</button></div>`;
    }
    const st = TX.statuts[r.statut] || TX.statuts.envoyee;
    return tete + `<div class="ap-corps">
      ${r.statut === 'envoyee' ? `<div class="fc-ok"><span class="roue petite"></span><b>Commande ${r.numero} envoyée</b></div><p class="ap-txt">${esc(BUREAU.envoi(F))}</p>` : `<p class="ap-sur">Commande ${r.numero ?? ''}</p><p class="fc-client"><b>${esc(F.nom)}</b><br>${esc(F.lieu)}</p><p class="ap-txt">${esc(this.fil(r))}</p>`}
      <span class="tag ${st[0]}">${esc(st[1])}</span>
      <button class="ap-bt plein large" data-a="ouvrir:bureau">Retour à Ma journée</button></div>`;
  }
  /* ------------------------------------------------------------ la livraison (mission.js : extras ; main.js : la palette)
     Une commande signée : un objet comme les clients de la tournée (mission.js le livre, pc.js le facture), qui suit son
     prospect. Son statut changé, la sauvegarde et le bureau suivent. */
  get commandes() { return this.cmds; }
  nouvelleCmd(r, statut, k, numero = r.numero, cartons = r.cartons, ep = r.motif === 'reassort' ? r.ep : null, vin = r.vin) {
    const R = this, F = r.F, V = VINS[vin], E = ep === null ? null : REASSORTS[r.id].suite[ep], lui = txt => [{ qui: F.qui, txt }];
    const c = {
      id: 'h-' + r.id, hors: true, r, k, nom: F.nom, du: article(F.du), de: F.du, lieu: F.lieu, ini: F.ini, coul: F.coul, qui: F.qui, fem: F.fem,
      produit: V.produit, pu: V.pu, court: V.court, vin, ep, cartons, demande: cartons, numero, // (ep : l'épisode du réassort, reassorts.js ; null : sa première commande)
      bl: 'BL-' + String(BL0 + k).padStart(4, '0'), facture: 'F-2026-' + String(FAC0 + k).padStart(4, '0'),
      veh: null, jourF: null, jourL: null, surPalette: false, s: statut,
      get statut() { return this.s; },
      set statut(v) { if (v !== this.s) { this.s = v; R.changer(); } },
      ouvert: m => R.livrable(r, m),
      quand: () => R.prochaine(r),
      absent: () => HORS.absent(c, R.prochaine(r)),
      arrivee: salut => E ? lui(E.arr) : (F.livraison && F.livraison.arrivee) || HORS.arrivee(F.qui, salut),
      get livre() { return [...DIALOGUES.livre(c, false), ...(E ? lui(E.mer) : (F.livraison && F.livraison.merci) || HORS.merci(F.qui))]; },
      livree: piles => R.livree(r, piles),
    };
    return c;
  }
  // il est là pour recevoir ses cartons et signer : à ses heures, devant chez lui (pas parti goûter ailleurs)
  livrable(r, m) { return this.voulu(r, m) && !(this.j.visiteurs && this.j.visiteurs.ailleurs(r.id)); }
  // le bon de livraison signé (mission.js : livrer) : il rentre ses cartons, une pile par voyage
  livree(r, piles) {
    son.jouer('succes'); this.c.hud.banniere(...(r.cmd.ep === null ? HORS.banniere(r.cmd) : RL.banniereLivree(r.cmd)), 3.2);
    r.range = piles.filter(x => x.visible); r.tRange = 0; r.g = null;
    r.iMot = 0; r.tRea = this.j.minutes + REASSORT + Math.round(hasard(8600 + r.i * 23 + r.nb * 7)() * REASSORT_PLUS);
    if (!r.range.length || !r.p || !r.L.porte) this.finirRange(r);
  }
  // le rangement, de près : il attend qu'on reparte, va devant chaque pile, la soulève, la porte à sa porte, rentre,
  // ressort ; à la dernière, il ressort et revient à sa place
  ranger(r, dt, c) {
    const p = r.p;
    if (!r.g) {
      if ((r.tRange += dt) < RANGE_APRES || this.j.mission.attenteBL === 'h-' + r.id) { p.sync(dt, c.t); this.bulle(p); return; }
      const G = r.g = new Gestes({ jeu: this.j, scene: this.c.scene, col: this.c.col, acteur: p }), P = r.L.porte, V = new THREE.Vector3(), etapes = [];
      p.salut = false; p.regard = null;
      r.range.forEach((pile, i) => {
        if (i > 0) etapes.push(...G.sortir(P, DEDANS));
        const devant = () => { const dx = P.x - pile.position.x, dz = P.z - pile.position.z, d = Math.hypot(dx, dz) || 1; return V.set(pile.position.x + dx / d * 0.6, 0, pile.position.z + dz / d * 0.6); };
        etapes.push(...G.allerA(devant, () => Math.atan2(pile.position.x - V.x, pile.position.z - V.z)));
        etapes.push(G.prendre(w => w.copy(pile.position), pile.userData.n, () => { pile.visible = false; }));
        etapes.push(...G.entrer(P));
      });
      etapes.push(...G.sortir(P, DEDANS), ...G.allerA(() => r.L, () => r.L.h));
      G.lancer(etapes, () => { r.range = null; r.g = null; p.porte = null; p.placer(r.L.x, r.L.z, r.L.h); });
    }
    r.g.update(dt, c.t);
    this.bulle(p);
  }
  finirRange(r) {
    if (r.range) for (const pile of r.range) pile.visible = false;
    r.range = null; r.g = null;
    if (r.p) { r.p.porte = null; r.p.m.groupe.visible = r.present; r.p.placer(r.L.x, r.L.z, r.L.h); }
  }

  /* ------------------------------------------------------------ la sauvegarde (sauvegarde.js : restos, à part) */
  // ce qui se garde : où en est chacun ; un délai en minutes de jeu qui restent (la partie reprise a son heure à elle) ;
  // un appel ou une visite en cours repartent de leur attente
  sauver() {
    this.sale = false; this.tSauve = 0;
    const m = this.j.minutes, r = {};
    for (const x of this.liste) {
      if (x.statut === 'inconnu') continue;
      r[x.id] = { s: x.statut === 'appel' ? 'a_rappeler' : x.statut, g: x.gout, m: x.motif, d: x.demande, num: x.numero, c: x.cartons, sg: x.signera, ts: Math.max(0, x.tSign), a: x.appels,
        reste: x.statut === 'rencontre' || x.statut === 'nonSignee' || x.statut === 'repasser' ? Math.max(0, Math.round(x.tRel - m)) : 0 };
      // (ses commandes à livrer et livrées : où elles en sont ; chargée, elle revient sur la palette à la reprise ; le réassort
      // dans combien de minutes)
      const ls = this.cmds.filter(c => c.r === x).slice(-GARDEES);
      if (ls.length) r[x.id].ls = ls.map(c => ({ s: c.statut === 'chargee' ? 'signee' : c.statut, k: c.k, n: c.numero, c: c.cartons, jf: c.jourF, jl: c.jourL, e: c.ep, v: c.vin }));
      Object.assign(r[x.id], { nb: x.nb, e: x.ep, v: x.vin, pas: x.pas });
      if (x.resteRea !== null) r[x.id].rea = x.resteRea; else if (x.tRea) r[x.id].rea = Math.max(1, Math.round(x.tRea - m));
    }
    SAUVE.enregistrerRestos({ n: this.nCmd, nl: this.nLiv, r });
  }
  // (o : ce que la sauvegarde a gardé ; toutFait, le jeu fini)
  charger(o = SAUVE.restos) {
    if (!o || !o.r) return;
    this.nCmd = o.n || 0; this.nLiv = o.nl || 0;
    // (l'épisode et le vin relus : rien d'inconnu ; une partie d'avant les réassorts variés n'en a pas)
    const epDe = (x, e) => Number.isInteger(e) && e >= 0 && e < REASSORTS[x.id].suite.length ? e : null, vinDe = (x, v) => typeof v === 'string' && Object.hasOwn(VINS, v) ? v : x.F.vin;
    for (const x of this.liste) {
      const s = o.r[x.id];
      if (!s || !TX.statuts[s.s]) continue;
      x.statut = s.s; x.gout = s.g || 'aime'; x.motif = s.m || null; x.demande = s.d || x.F.demande; x.numero = s.num || null; x.cartons = s.c || 0;
      x.signera = !!s.sg; x.tSign = s.ts || 0; x.appels = s.a || 0; x.reste = s.reste || 0;
      if (x.statut === 'commande') x.cartons = 0;
      x.ep = epDe(x, s.e); x.vin = vinDe(x, s.v); x.pas = s.pas === true;
      // ses commandes (une commande signée d'une partie d'avant ces livraisons : à livrer)
      const ls = s.ls || (x.statut === 'signee' ? [{ s: 'signee', n: x.numero, c: x.cartons }] : []);
      for (const l of ls) {
        const k = l.k ?? this.nLiv++, c = this.nouvelleCmd(x, HORS.statuts[l.s] ? (l.s === 'chargee' ? 'signee' : l.s) : 'signee', k, l.n || x.numero, l.c || x.cartons, epDe(x, l.e), vinDe(x, l.v));
        this.nLiv = Math.max(this.nLiv, k + 1);
        c.jourF = l.jf ?? null; c.jourL = l.jl ?? null;
        this.cmds.push(c); x.cmd = c;
      }
      x.nb = Math.max(Number.isInteger(s.nb) ? s.nb : 0, ls.length);
      if (s.rea) x.resteRea = s.rea; // (compté depuis l'heure de la partie reprise : update)
      if (x.statut === 'a_rappeler' && x.motif === 'reassort') {
        // (une partie d'avant : son réassort était déjà proposé, il prend le premier épisode)
        if (x.ep === null) { x.nb = Math.max(1, x.nb); x.ep = (x.nb - 1) % REASSORTS[x.id].suite.length; x.vin = this.episode(x).vin || x.F.vin; x.demande = this.cartonsDe(x); }
        x.tIns = 0; // (l'heure de la partie reprise n'est pas encore connue : update)
      }
      if (x.statut === 'a_rappeler') this.file.push({ r: x, msg: this.msgRelance(x), relance: true });
    }
    this.cmds.sort((a, b) => a.k - b.k); // (dans l'ordre des signatures : la palette, la tournée)
  }
  // Le jeu fini, les treize prospects aussi (sauvegarde.js : ESSAI, l'adresse ?fin=tout ; main.js, au démarrage) : chacun
  // rencontré (il a aimé ou il a été partagé : gout, comme en jouant), rappelé, sa commande signée en ligne, livrée,
  // facturée et la facture transmise, comme une partie enregistrée (charger). Livrées les jours de mission où l'on roule
  // (les jours ouvrés d'avant la fête : la mairie et la tonnellerie n'ouvrent qu'en semaine ; la semaine qui passe en
  // dormant, rien) : du mercredi 9 au vendredi 11, puis la veille, le vendredi 18. Leurs réassorts arrivent ensuite, l'un
  // après l'autre, à partir d'une heure et demie de jeu.
  toutFait() {
    const JOURS = [1, 1, 1, 2, 2, 2, 3, 3, 3, 10, 10, 10, 10], r = {}; // (le treizième, l'Auberge du Moulin, rappelée après la tournée : le vendredi 18)
    this.liste.forEach((x, k) => {
      const num = 'C-' + (NUM0 + k), j = JOURS[k % JOURS.length], c = x.F.demande;
      r[x.id] = { s: 'signee', g: this.gout(x), d: c, num, c, sg: true, a: 1, ls: [{ s: 'transmise', k, n: num, c, jf: j, jl: j }], rea: 90 + k * 200 };
    });
    this.charger({ n: this.liste.length, nl: this.liste.length, r });
  }
}
