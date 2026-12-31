// Le bureau au fil des jours (Teddy, 28/11/2026 : « les tâches de la mission 1 doivent être validées et même d'autres
// fictives entre temps ; ça doit être interactif dans la vie de tous les jours »). Une fois la tournée derrière nous
// (mission.js : valider ; main.js : au réveil d'après), Le bureau ne la relance plus. Ce module dit au téléphone et au
// portable du bureau du chai (telephone.js : bureauJours) ce que Le bureau montre ces jours-là :
// - ce qui a été fait (faits) : les cinq tâches de la tournée, datées du jour où elle s'est finie ; puis, le jour de la
//   journée de traitement et celui de l'habillage, des rappels, des commandes signées et livrées, des règlements reçus, une
//   tâche planifiée (textes.js : JOURNEES.jours, fictifs), chacun à son heure ; le jour des invitations des portes ouvertes,
//   les trois livraisons ;
// - aujourd'hui : la consigne du jour (le jeu qui parle), ou les livraisons du jour des invitations ;
// - ces livraisons (livraisons) : la journée qu'ouvre la mission 4 dans mission.js (ouvrirJour), la même mécanique que la
//   tournée (le bureau, la palette du chai, le chargement, la tournée, le bon de livraison) ; son objectif (objectif).
// Les dates : le jour où chaque mission a commencé (debuts : relevé à sa première image, gardé avec la partie : main.js,
// sauver) ; une mission pas jouée (lancée depuis l'accueil) : la veille de la suivante.
import { JOURNEES as JX, CLIENTS, RETARD, PROSPECT, VRAC, MISE } from './textes.js';
import { jourDe, dateJeu, appelPossible } from './outils.js';
import { SAUVE } from './sauvegarde.js';

const ORDRE = ['tournee', 'traitement', 'habillage', 'portes', 'vrac', 'mise']; // (vrac : la mission 5, mission5.js)

export class Journees {
  constructor(jeu) { this.j = jeu; this.debuts = {}; this.L = []; }
  // Le bureau montre les jours d'après : la tournée derrière nous, ou une journée de livraisons ouverte (mission 4)
  get actif() { const m = this.j.mission; return m.etape === 'libre' || !!m.jour; }
  get jour() { return jourDe(this.j.minutes); }
  // la journée de livraisons d'aujourd'hui (mission.js : ouvrirJour ; pas finie hier soir, elle continue), ou null
  get duJour() { const m = this.j.mission; return m.jour && (!m.jour.fini || m.jour.jour === this.jour) ? m.jour : null; }
  // à chaque image de jeu (main.js) : le jour où commence la mission en cours
  update() { const id = this.j.enCoursId; if (this.debuts[id] === undefined) this.debuts[id] = this.jour; }
  instantane() { return { ...this.debuts }; }
  reprendre(o) { if (o) for (const k of ORDRE) if (Number.isFinite(o[k])) this.debuts[k] = o[k]; }
  // le jour où la mission id a commencé (pas jouée : la veille de la suivante)
  debut(id) {
    if (this.debuts[id] !== undefined) return this.debuts[id];
    const i = ORDRE.indexOf(id);
    for (let k = i + 1; k < ORDRE.length; k++) if (this.debuts[ORDRE[k]] !== undefined) return this.debuts[ORDRE[k]] - (k - i);
    return this.jour;
  }
  // la tournée : ses tâches validées le jour où elle s'est finie (la veille de la journée de traitement)
  get jourTournee() { return Math.max(0, this.debut('traitement') - 1); }

  // Ce qui a été fait, du plus récent au plus ancien : [{ jour, h, ini, coul, nom, lieu, txt, tag }] ; aujourd'hui, seulement
  // ce dont l'heure est passée. Les jours de missions pas encore commencées n'y sont pas. (Refait à chaque affichage du
  // bureau, pas à chaque image : une liste réutilisée.)
  faits() {
    const L = this.L, now = this.j.minutes, T = JX.tournee, cours = ORDRE.indexOf(this.j.enCoursId);
    L.length = 0;
    const ajouter = (jour, h, x, txt, tag) => { if (jour * 1440 + h <= now) L.push({ jour, h, ini: x.ini, coul: x.coul, nom: x.nom, lieu: x.lieu, txt, tag, cmd: x.cmd || null }); };
    // la tournée (mission 1) : ses cinq tâches, faites
    // (31/12/2026 : pas en jeu libre tant que la mission 1 n'est pas gagnée. Un nouveau joueur qui « rejoint son domaine »
    // lisait ici la tournée d'hier faite, livrée, le chèque récupéré, et dans l'appli Missions « Mission 1 : à venir ».)
    const j1 = this.jourTournee;
    if (!(this.j.libre && !SAUVE.gagnees.tournee)) {
      for (const c of CLIENTS) ajouter(j1, 0, c, T.commande(c), T.tags.commande);
      ajouter(j1, 0, RETARD, T.cheque(RETARD), T.tags.cheque);
      ajouter(j1, 0, PROSPECT, T.prospect, T.tags.prospect);
    }
    // les jours d'après (fictifs), à leur heure
    for (const id of ['traitement', 'habillage']) if (ORDRE.indexOf(id) <= cours) { const d = this.debut(id); for (const x of JX.jours[id]) ajouter(d, x.h, x, x.txt, x.tag); }
    // le jour des invitations (mission 4), une fois passé : ses trois livraisons
    const P = this.j.portes, D = this.duJour;
    if (P && P.livre && !D) {
      const d = P.jourLivre ?? this.debut('portes');
      for (const c of JX.livraisons.clients) ajouter(d, 0, c, T.commande(c) + (c.id === 'chateau' ? JX.livraisons.flyersFait : ''), T.tags.commande);
    }
    // le lendemain des portes ouvertes : la facture de dégustation, une fois faite (mission4.js : sortirDegustation)
    const F = P && P.degust && P.degust.facture;
    if (F) { const m = F.minutes || 0, X = JX.degust; ajouter(Math.floor(m / 1440), m % 1440, X, X.txt(P.numero(F.n), F.lignes.reduce((a, l) => a + l[1], 0)), X.tag); }
    // la commande de la coopérative (mission 5), signée dans Le bureau : à son heure (une vieille partie : le matin de la
    // mission), « Livrée » une fois le vin en cuve (31/12/2026)
    const V = this.j.vrac;
    if (V && V.actif && V.cmd === 'signee') { const X = VRAC.fait, m = Math.floor(V.minSign ?? this.debut('vrac') * 1440 + 8 * 60); ajouter(Math.floor(m / 1440), m % 1440, X, X.txt(V.livree), V.livree ? X.tags.livree : X.tags.signee); }
    L.sort((a, b) => b.jour - a.jour || b.h - a.h);
    return L;
  }
  // l'onglet Commandes, un jour sans livraisons à faire : les commandes du jour faites sans nous (fictives), où elles en sont
  // (la dernière nouvelle de chacune) : [{ ini, coul, nom, numero, cartons, produit, tag }]
  commandes() {
    const jour = this.jour, vues = new Set(), out = [];
    for (const x of this.faits()) if (x.jour === jour && x.cmd && !vues.has(x.cmd.numero)) { vues.add(x.cmd.numero); out.push({ ini: x.ini, coul: x.coul, nom: x.nom, tag: x.tag, ...x.cmd }); }
    return out;
  }
  // la consigne du jour (le jeu qui parle), quand il n'y a pas de livraisons : d'après la mission en cours
  get consigne() {
    const c = this.consigneMission, t = this.taches;
    // (« Rien de prévu au bureau » ne se dit que si rien n'attend)
    return c === JX.consignes.libre && (t.rappels || t.visites || t.livraisons || t.travaux) ? '' : c;
  }
  get consigneMission() {
    const P = this.j.portes, id = this.j.enCoursId, C = JX.consignes;
    if (id === 'traitement' || id === 'habillage') return C[id];
    if (id === 'mise') { const M = this.j.mise; return M && M.etape === 'jour' && !M.posee ? MISE.consigne : C.libre; } // (la mission 6)
    if (id === 'vrac') { const V = this.j.vrac; return V && V.etape === 'jour' && !V.livree ? VRAC.consigne : C.libre; } // (la mission 5)
    if (id === 'portes' && P) {
      const e = P.etape;
      if (['message', 'ciblage', 'campagne', 'courrier', 'relances'].includes(e)) return C.invitations;
      if (e === 'livraisons' || e === 'semaine') return '';
      if (e === 'lendemain') return C.lendemain; // (le lendemain : les statistiques, le merci, la facture de dégustation)
      return e === 'materiel' ? C.portes : P.range ? C.libre : C.fete; // (la veille ; le jour J et son soir ; après)
    }
    return C.libre;
  }
  // Ce qui attend aujourd'hui, tout compris (31/12/2026 : l'écran disait « Pas de rappel aujourd'hui », « 0 rappel du jour »,
  // « Rien de prévu » au-dessus d'un prospect à rappeler et de travaux ajoutés) : les rappels (les clients du jour, les
  // prospects), les visites (à aller voir, à repasser voir), les livraisons (du jour et hors tournée), les travaux du domaine
  // ajoutés à sa journée et pas encore faits.
  get taches() {
    const m = this.j.mission, D = this.duJour, R = this.j.restos, T = this.j.travaux;
    return { rappels: (D ? m.compter('a_traiter') + m.compter('proposee') : 0) + (R ? R.aRappeler : 0), visites: R ? R.aVisiter : 0,
      livraisons: (D ? m.clients.filter(c => !m.fait(c)).length : 0) + m.horsALivrer.length, travaux: T ? T.aFaireBureau : 0 };
  }
  // le sous-titre de Ma journée : ce qui attend, sinon « les livraisons sont faites » ou « pas de rappel »
  get resume() {
    const t = this.taches;
    if (t.rappels || t.visites || t.livraisons || t.travaux) return JX.resume.jour(t.rappels, t.livraisons, t.visites, t.travaux);
    return this.duJour ? JX.resume.fini : JX.resume.rien;
  }

  /* ------------------------------------------------------------ les livraisons du jour des invitations (mission 4) */
  // La journée qu'ouvre mission.js (ouvrirJour) : le château, l'Épicerie du Bourg, la Cave du Pressoir (textes.js :
  // JOURNEES.livraisons, dans l'ordre de la tournée) ; c : { apres(client, fini) : le château, les flyers et l'affiche (rend
  // vrai s'il s'en charge : fini() après) ; fin() : tout est livré }
  livraisons(c) {
    const jt = dateJeu(this.jourTournee, 'semaine');
    return {
      jour: this.jour, fini: false, apres: c.apres, fin: c.fin, objectif: m => this.objectif(m),
      // (au château, le bon signé : les flyers et l'affiche, au propriétaire ; mission.js : apresId)
      objectifApres: x => (x && x.id === 'chateau' ? JX.objectifs.flyers : null),
      clients: JX.livraisons.clients.map(x => ({ ...x, note: typeof x.note === 'function' ? x.note(jt) : x.note, livre: JX.dialogues.livre(x) })),
    };
  }
  // ce qui se fait d'abord dans Le bureau (l'appel, la commande à préparer) : d'ici là, ni balise ni véhicule (mission4.js)
  bureauDabord(m) {
    const appel = appelPossible(this.j.minutes);
    for (const x of m.clients) if ((appel && x.statut === 'a_traiter') || x.statut === 'commande') return true;
    return false;
  }
  // l'objectif de la journée, d'abord ce qui se fait dans Le bureau (l'appel, la commande à préparer : pour tout charger
  // d'un coup) ; ensuite (null) : charger au chai, la tournée, les signatures (mission.js)
  objectif(m) {
    const O = JX.objectifs, a = m.clients.find(x => x.statut === 'a_traiter');
    if (a && appelPossible(this.j.minutes)) return O.appel(a);
    const k = m.clients.find(x => x.statut === 'commande');
    return k ? O.commande(k) : null;
  }
}
