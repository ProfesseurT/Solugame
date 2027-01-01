// Mission de démo : « La tournée de Noël ».
// 1. Le bureau (téléphone) liste les tâches du jour : 3 rappels (appel, appel, message préparé), un règlement en retard
//    (l'Épicerie du Bourg) et un prospect (l'Auberge du Moulin, aux Grands Champs), qu'on ajoute soi-même à la tournée.
// 2. Chaque commande se prépare dans le bureau et part pour signature en ligne ; le client signe sur son téléphone.
//    Dans le bureau, la quantité part de zéro : on saisit celle que le client a donnée au téléphone. Signée, ses cartons
//    attendent sur la palette du chai.
// 3. La journée se joue dans l'ordre qu'on veut : au chai, on charge ce qui est signé (tout, ou ce qui l'est déjà) ; dans
//    l'écran Tournée du bureau, on lance la tournée de tout ce qui est prêt, ou l'on va à un seul arrêt ; on peut aussi
//    s'arrêter chez un client sans rien lancer. À l'épicerie, on descend chercher le chèque ; à chaque livraison, le client
//    signe le bon de livraison sur notre téléphone ; chez le prospect, on descend lui faire goûter le rouge, la visite est
//    notée dans le bureau, qui dira quand le rappeler.
// 4. Tout est fait dehors : retour au bureau du chai, on dépose le chèque sur le bureau (on peut le faire plus tôt), puis
//    sur le portable, dans Vitisoft (pas d'appli téléphone), on saisit le règlement, on facture les 3 commandes
//    (Factur-X, puis l'envoi de la facture électronique) et on calcule la DRM.
// Pour que le joueur finisse toujours : l'objectif affiché est recalculé à chaque image d'après l'état de la journée ; le
// bureau relance (la pastille du téléphone) quand il reste quelque chose à y faire ; arrêté devant un client qui n'est
// pas prêt, on entend ce qui manque et où le faire.
// La nuit (Teddy, 26/11/2026 : les professionnels ne travaillent pas la nuit ; outils.js, HORAIRES) : les clients ferment
// à 19 h 30, une fois l'affaire en cours finie (clients.js : ils rentrent), et rouvrent à 7 h ; le bureau n'appelle et ne
// relance que de 8 h à 20 h. Arrivé chez un client fermé, on entend pourquoi ; l'objectif propose d'abord ce qui se fait
// seul (charger au chai, les tâches du bureau, Vitisoft au bureau du chai), sinon de rentrer dormir (la balise sur la
// maison) ; au réveil, la journée reprend où elle en était, et le bureau dit ce qui reste. Les étoiles de retard ne
// montent pas quand les clients sont fermés. La tournée part à 15 h (01/01/2027 ; avant, 17 h 40) : elle se finit dans l'après-midi, ou le lendemain.
// Finie (ou une mission suivante lancée depuis l'accueil), elle est validée (valider) : rien ne la relance. Un autre jour de
// livraisons (mission 4, le jour des invitations : ouvrirJour, journees.js) : ses commandes à la place de celles de la
// tournée, la même mécanique (le bureau, la palette, le chai, la tournée, le bon de livraison) ; la mission 4 lit son
// objectif, sa balise, son itinéraire, et sait quand tout est livré (fermerJour).
// Les commandes hors tournée (Teddy, 02/12/2026 : « il y a un souci de chargement des cartons commandés quand les
// entreprises à prospecter spontanément valident leur devis, impossible de les livrer, et de gérer les tournées ») : les
// commandes signées des prospects du coin (restaurateurs.js : commandes, ses objets « h-... » ; extras ici) passent par la
// même mécanique, à tout moment du jeu, sans compter dans la mission : leurs piles sur la palette d'à côté au chai
// (paletteH, main.js), chargées avec celles du jour dans ce qui reste de place (charger : des commandes entières, la
// tournée d'abord), leurs arrêts dans l'écran Tournée (arrets, arretsPrets), livrées avec le bon de livraison, facturées
// dans Vitisoft. Quand la tournée ne se joue pas (une autre mission, ou la tournée finie : menee faux), main.js appelle
// hors : le chai et leurs arrêts s'y font de même, et une tournée lancée pour elles mène la balise, l'itinéraire et
// l'objectif (horsActif) jusqu'à la dernière livrée.
import { DIALOGUES, OBJECTIFS, NOTIFS, BANNIERES, CLIENTS, RETARD, PROSPECT, HORS } from './textes.js';
import { son } from './audio.js';
import { ecart } from './reseau.js';
import { ouvert, appelPossible, heureDe, jourDe } from './outils.js';

import { succes } from './succes.js'; // (le carnet)
export const COULEUR = '#ff7a2f'; // la balise et l'itinéraire de la mission (main.js, hud.js)
// secondes avant chaque nouvelle étoile de retard (31/12/2026 : 70 au lieu de 40. À 40, la conduite assistée sans une
// hésitation en prenait déjà deux, et tout joueur les cinq : elles ne disaient plus rien. À régler avec l'heure de
// départ de la tournée.)
const RETARD_ETOILE = 70;
const ORDRE = ['epicerie', 'cave', 'bar', 'treille', 'auberge']; // ordre des arrêts de la tournée
const LIVRAISONS = ['cave', 'bar', 'treille'];        // les commandes, dans l'ordre de la tournée
const FAITS = { cheque: ['recupere', 'depose', 'saisi'], prospect: ['a_rappeler'], client: ['livree', 'facturee', 'transmise'] };
const PAS_COMMANDE = ['a_traiter', 'proposee', 'commande']; // un client qui n'a pas encore de commande envoyée
const RAPPEL = 8;         // secondes au moins entre deux aides dites en route
const REDIRE = 25;        // la même aide, au même endroit : pas avant 25 s
const RELANCE = 8;        // secondes après la fermeture du téléphone avant que le bureau ne relance
const PROSPECT_LOIN = 25; // parti à plus de 25 m du prospect sans lui avoir servi un verre : la visite est à refaire
// le métier de chaque arrêt, pour ses heures d'ouverture (outils.js : HORAIRES)
const HORAIRE = { epicerie: 'commerce', cave: 'commerce', bar: 'commerce', treille: 'restaurant', auberge: 'restaurant' };
const SOIR = 18 * 60;     // à partir de 18 h, on dit « Bonsoir » ; la facture part « ce soir »
const MENEE = ['journee', 'livraisons', 'chargement']; // les étapes où la tournée se joue (journee)
const AUCUNE = [];        // (pas de commandes hors tournée : pas de restaurateurs, un banc)
const COLONNES = 6;       // colonnes de cartons d'un véhicule (3 cartons chacune : engins.js, cartons)

export class Mission {
  constructor(jeu) {
    this.j = jeu; this.etape = 'avant'; this.t = 0; this.horloge = 0; this.retard = 0; this.etoiles = 0; this.etoileDite = false;
    this.clients = CLIENTS.map(c => ({ ...c, cartons: 0, statut: 'a_traiter', tSign: 0, tRep: 0, veh: null }));
    // le règlement en retard de l'épicerie : a_planifier (tâche du jour), attendu (à aller chercher), recupere (le chèque),
    // depose (au bureau), saisi (dans Vitisoft)
    this.retardataire = { ...RETARD, statut: 'a_planifier' };
    // le prospect : a_planifier (tâche du jour), attendu (à aller voir), visite (sur place), deguste, a_rappeler
    this.prospect = { ...PROSPECT, statut: 'a_planifier' }; this.tDeg = 0; this.degDit = false;
    this.vehProspect = null; // le véhicule dont on est descendu chez le prospect (on y remonte après)
    this.attenteCheque = false; this.drm = 'a_faire'; // a_faire, calcul, faite
    this.appelEnCours = null; this.attenteBL = null; this.message = NOTIFS.matin;
    this.apresId = null; // (un autre jour, mission 4 : le client livré, ce qui se passe après le bon signé, au château les flyers)
    this.tour = [];     // la tournée lancée : les arrêts qui restent, dans l'ordre (le premier est le prochain)
    this.places = {};   // genre du véhicule -> les 18 cartons qu'il peut porter (colonne i / 3) -> id du client
    this.palette = [];  // les piles de la palette du chai (main.js) : { client, n, groupe }, montrées une fois signées
    this.deposes = [];  // les piles posées devant les clients (userData.client : à qui ; ils les rentrent ensuite : clients.js)
    this.blPret = false; // les cartons sont posés : le client peut signer le bon de livraison
    this.itin = null; this.tItin = 0; // l'itinéraire du moment (route), et quand vérifier qu'on ne s'en est pas écarté
    this.objAff = null; // l'objectif affiché
    this.tRappel = 0; this.aideCle = null; this.aideT = -1e9; this.tRelance = 0; // aides et relances
    this.introDite = false; this.dec = 0;
    this.resume = NOTIFS.matin; // ce que le bureau dit de la journée (Ma journée) : le matin du jour 0, puis au réveil
    // un autre jour de livraisons (mission 4 : ouvrirJour ; journees.js) : ses arrêts, ses commandes ; null : la tournée
    this.jour = null; this.ordre = ORDRE; this.livraisons = LIVRAISONS; this.anciens = []; // (anciens : les commandes de la tournée, un autre jour)
    // les commandes hors tournée : leurs piles au chai (main.js, la palette d'à côté) ; la tournée se joue-t-elle (journee) ;
    // un chargement en cours, quelle que soit l'étape
    this.paletteH = []; this.menee = false; this.enChargement = false;
  }
  client(id) {
    for (const c of this.clients) if (c.id === id) return c;
    // (un prospect du coin peut avoir eu plusieurs commandes, le réassort : le même arrêt, le même id ; celle à livrer
    // d'abord, sinon la dernière. Teddy, 17/12/2026 : la deuxième ne se chargeait jamais, l'id rendait la première)
    let d = null;
    for (const c of this.extras) if (c.id === id) { if (c.statut === 'signee' || c.statut === 'chargee') return c; d = c; }
    return d;
  }
  // la commande d'une ligne de Vitisoft (pc.js : cle) : un client du jour par son id, une commande hors tournée par son numéro
  parCle(k) { return this.clients.find(c => c.id === k) || this.anciens.find(c => c.id === k) || this.extras.find(c => c.numero === k) || this.client(k); }
  /* ------------------------------------------------------------ les commandes hors tournée (restaurateurs.js : commandes)
     Des objets comme les clients du jour (nom, du, produit, pu, cartons, numero, bl, facture, statut : signee, chargee,
     livree, facturee, transmise ; veh), avec hors, ouvert(m) (le prospect est-il là pour signer ?), arrivee(salut), livre. */
  get extras() { const R = this.j.restos; return R ? R.commandes : AUCUNE; }
  estHors(id) { const c = this.client(id); return !!(c && c.hors); }
  // à livrer : signées (sur la palette, ou en attente d'une place), ou chargées
  get horsALivrer() { return this.extras.filter(c => c.statut === 'signee' || c.statut === 'chargee'); }
  // tous les arrêts qu'on peut avoir à faire : ceux de la journée, puis les commandes hors tournée à livrer
  get tous() { const H = this.horsALivrer; return H.length ? [...this.ordre, ...H.map(c => c.id)] : this.ordre; }
  // une tournée lancée pour elles alors que la journée ne se joue pas (une autre mission, ou la tournée finie) : elle
  // mène la balise, l'itinéraire et l'objectif (main.js)
  get horsActif() { return !this.menee && (this.tour.length > 0 || (!!this.attenteBL && this.estHors(this.attenteBL))); }
  compter(statut) { let n = 0; for (const c of this.clients) if (c.statut === statut) n++; return n; }
  // les arrêts de la journée, dans l'ordre de la tournée : le chèque, les livraisons, le prospect ; puis les commandes hors
  // tournée à livrer (et celles livrées aujourd'hui)
  get arrets() {
    const a = this.ordre.map(id => this.arretDe(id)), E = this.extras;
    if (E.length) { const auj = jourDe(this.j.minutes); for (const c of E) if (c.statut === 'signee' || c.statut === 'chargee' || c.jourL === auj) a.push(c); }
    return a;
  }
  // (un autre jour : seulement ses commandes ; l'épicerie y est une livraison)
  arretDe(id) { return this.jour ? this.client(id) : id === RETARD.id ? this.retardataire : id === PROSPECT.id ? this.prospect : this.client(id); }
  genre(a) { return a === this.retardataire ? 'cheque' : a === this.prospect ? 'prospect' : 'client'; }
  // un arrêt est prêt quand on peut y aller : le passage à l'épicerie ou chez le prospect ajouté, la commande chargée
  pret(a) { return a.statut === (this.genre(a) === 'client' ? 'chargee' : 'attendu'); }
  // (rien à faire chez qui n'a rien ce jour-là : clients.js, un client d'un autre jour)
  fait(a) { return !a || FAITS[this.genre(a)].includes(a.statut); }
  get arretsPrets() { return this.tous.filter(id => this.pret(this.arretDe(id))); }
  get arretCourant() { return this.etape === 'livraisons' || this.horsActif ? this.tour[0] || null : null; }
  // les commandes signées qui attendent sur la palette du chai (celles hors tournée : une fois leurs piles posées, main.js)
  get aCharger() {
    const a = this.clients.filter(c => c.statut === 'signee');
    for (const c of this.extras) if (c.statut === 'signee' && c.surPalette) a.push(c);
    return a;
  }
  get dehorsFini() { return this.ordre.every(id => this.fait(this.arretDe(id))); }
  get nbEnvoyees() { return this.clients.filter(c => ['envoyee', 'signee'].includes(c.statut)).length; }
  // tâches du jour faites dans le bureau : commandes envoyées (ou plus loin), passages à l'épicerie et au prospect ajoutés
  get nbTaches() {
    return this.clients.filter(c => !PAS_COMMANDE.includes(c.statut)).length
      + (this.retardataire.statut === 'a_planifier' ? 0 : 1) + (this.prospect.statut === 'a_planifier' ? 0 : 1);
  }
  get ht() { return this.clients.reduce((s, c) => s + this.htClient(c), 0); }

  /* ------------------------------------------------------------ les heures d'ouverture (outils.js : HORAIRES)
     Un arrêt fermé ne se fait pas (on dit pourquoi) ; le soir, le client rentre une fois l'affaire en cours finie
     (clients.js : horaire, occupe) ; quand tous les arrêts qui restent sont fermés, c'est la nuit de la tournée (fermes) :
     l'objectif propose ce qui se fait seul, sinon de rentrer dormir. */
  horaire(id) { const c = this.jour && this.client(id); return (c && c.metier) || HORAIRE[id] || 'commerce'; }
  // (une commande hors tournée : son prospect est-il là, à ses heures ? restaurateurs.js)
  ouvertA(id) { const c = this.client(id); return c && c.hors ? c.ouvert(this.j.minutes) : ouvert(this.j.minutes, this.horaire(id)); }
  // une affaire en cours avec lui : une livraison (les cartons posés, le bon à signer), le chèque, la dégustation
  occupe(id) { return this.attenteBL === id || (id === RETARD.id && this.attenteCheque) || (id === PROSPECT.id && ['visite', 'deguste'].includes(this.prospect.statut)); }
  get fermes() {
    let reste = false;
    for (const id of this.ordre) { if (this.fait(this.arretDe(id))) continue; reste = true; if (this.ouvertA(id) || this.occupe(id)) return false; }
    return reste;
  }
  get soir() { const h = heureDe(this.j.minutes); return h >= SOIR || h < 5 * 60; }
  get salut() { return heureDe(this.j.minutes) >= SOIR ? 'Bonsoir' : 'Bonjour'; }
  // (un autre jour : ce que dit chacun, avec sa commande)
  arrivee(id) { const c = (this.jour || this.estHors(id)) && this.client(id), A = (c && c.arrivee) || DIALOGUES.arrivee[id]; return typeof A === 'function' ? A(this.salut) : A; }
  // les tâches du bureau qui se font maintenant : une commande à préparer, un passage à ajouter, un appel (de 8 h à 20 h)
  get tachesPossibles() {
    return this.compter('commande') + (this.retardataire.statut === 'a_planifier' ? 1 : 0) + (this.prospect.statut === 'a_planifier' ? 1 : 0)
      + (appelPossible(this.j.minutes) ? this.compter('a_traiter') : 0);
  }
  // ce qu'il y a à faire dans Vitisoft (le chèque à déposer et à saisir, les commandes livrées à facturer, la DRM)
  get aFaireAuPC() {
    const r = this.retardataire.statut, l = [];
    if (r === 'recupere' || r === 'depose') l.push('le règlement');
    // (un autre jour, les factures se font quand on veut : elles n'attendent pas la nuit)
    if (!this.jour && this.clients.some(c => c.statut === 'livree' || c.statut === 'facturee')) l.push('les factures');
    if (this.drm === 'a_faire') l.push('la DRM');
    return l;
  }
  // La nuit de la tournée (fermes) : ce qu'on propose, dans l'ordre : charger au chai, le bureau (une tâche possible, des
  // signatures qui arrivent), Vitisoft au bureau du chai ; sinon rentrer dormir
  get nuit() {
    if (!this.fermes) return null;
    if (this.aCharger.length) return 'chai';
    if (this.tachesPossibles) return 'bureau';
    if (this.compter('envoyee')) return 'signatures';
    if (this.aFaireAuPC.length) return 'pc';
    return 'dormir';
  }
  // ce qui reste de la journée, dit par le bureau au réveil (textes.js : NOTIFS.reveil)
  reste() {
    const r = this.retardataire.statut, p = this.prospect.statut;
    return {
      appels: this.compter('a_traiter') + this.compter('proposee'), commandes: this.compter('commande'),
      livraisons: this.clients.filter(c => ['envoyee', 'signee', 'chargee'].includes(c.statut)).length,
      cheque: r === 'a_planifier' || r === 'attendu', prospect: p === 'a_planifier' || p === 'attendu',
      pc: !this.jour && this.dehorsFini,
    };
  }
  // le sous-titre de Ma journée (telephone.js) : le message du matin tant que rien n'a bougé, puis ce qui reste (01/01/2027)
  get resumeVif() {
    const r = this.reste(), intact = r.appels === 3 && !r.commandes && !r.livraisons && r.cheque && this.prospect.statut === 'a_planifier' && this.retardataire.statut === 'a_planifier';
    return (this.resume === NOTIFS.matin && intact) || this.resume === NOTIFS.reveil(r) ? this.resume : NOTIFS.reste(r);
  }
  // au réveil (main.js : dormir), la journée d'hier pas finie : le bureau dit ce qui reste (« Chaque matin, il vous dit qui
  // rappeler, quoi proposer » : page du bureau)
  reveil() {
    if (!['journee', 'livraisons', 'retour', 'pc'].includes(this.etape)) return;
    this.resume = NOTIFS.reveil(this.reste());
    this.notifier(this.resume);
    this.tRelance = 0;
  }
  // les jours qui passent dans le bureau : le retard de la cave, le silence de La Treille
  tagDe(c) { return c.tagJ ? c.tagJ(jourDe(this.j.minutes)) : c.tag; }
  noteDe(c) { return c.noteJ ? c.noteJ(jourDe(this.j.minutes)) : c.note; }
  htClient(c) { return c.cartons * 6 * c.pu; }
  // les piles de la palette du chai : celles de chaque client, 3 cartons au plus (une colonne du véhicule chacune)
  pilesPrevues() {
    const piles = [];
    for (const id of this.livraisons) for (let n = this.client(id).demande; n > 0; n -= 3) piles.push({ client: id, n: Math.min(3, n) });
    return piles;
  }
  // les cartons que porte le véhicule v (créés au premier chargement)
  placesDe(v) { return this.places[v.genre] || (this.places[v.genre] = new Array(18).fill(null)); }
  // les colonnes du véhicule chargé qui portent les cartons du client id : [{ c, n }]
  colonnesDe(id) {
    const c = this.client(id), P = c.veh ? this.placesDe(c.veh) : [], cols = [];
    for (let k = 0; k < 6; k++) { let n = 0; for (let l = 0; l < 3; l++) if (P[3 * k + l] === id) n++; if (n) cols.push({ c: k, n }); }
    return cols;
  }

  demarrer() { this.etape = 'debut'; this.t = 0; }
  // La tournée derrière nous (main.js : le réveil d'après ; une mission lancée depuis l'accueil sans avoir joué la 1) : ses
  // tâches sont faites (le bureau les montre faites, datées : journees.js), rien ne la relance
  valider() {
    for (const c of this.clients) if (c.statut !== 'transmise') { c.statut = 'transmise'; c.cartons = c.demande; c.veh = null; c.jourF = c.jourF ?? 0; }
    this.retardataire.statut = 'saisi'; this.prospect.statut = 'a_rappeler'; this.drm = 'faite';
    this.tour = []; this.attenteBL = null; this.blPret = false; this.attenteCheque = false; this.appelEnCours = null;
  }
  // Un autre jour de livraisons (mission 4, le jour des invitations : journees.js, livraisons) : ses commandes remplacent
  // celles de la tournée, la même mécanique les mène (le bureau, la palette du chai, le chargement, la tournée, le bon de
  // livraison) ; J : { jour, clients, objectif(m), apres(client, fini), fin() }. main.js refait la palette.
  ouvrirJour(J) {
    this.valider();
    // (les commandes de la tournée restent dans Vitisoft : ses factures, ses commandes ; pc.js lit anciens avec clients)
    if (!this.jour) this.anciens = this.clients.map(c => ({ ...c, jourF: c.jourF ?? 0 }));
    this.jour = J;
    this.clients = J.clients.map(c => ({ ...c, statut: c.statut || 'a_traiter', cartons: c.statut === 'signee' ? c.demande : 0, tSign: 0, tRep: 0, veh: null }));
    this.ordre = this.livraisons = this.clients.map(c => c.id);
    // (ce qui est chargé des commandes hors tournée reste dans son véhicule)
    this.tour = []; this.places = this.placesHors(); this.deposes = []; this.etoiles = 0; this.retard = 0;
    this.objAff = null; this.itin = null; this.tRelance = 0; this.aideCle = null; this.introDite = true;
    this.aller('journee');
  }
  // tout est livré ce jour-là : la mission 4 reprend la main (ses commandes restent, pour Ma journée)
  fermerJour() { if (this.jour) this.jour.fini = true; this.tour = this.tour.filter(id => this.estHors(id)); this.aller('libre'); }
  // la charge de chaque véhicule : les cartons qu'il porte encore (ceux des commandes hors tournée, une fois la journée livrée)
  recompter() {
    for (const v of this.j.vehicules) { const P = this.places[v.genre]; v.p.charge = P ? P.reduce((n, id) => n + (id ? 1 : 0), 0) : 0; }
  }
  // La sauvegarde (sauvegarde.js, main.js) : ce qui fait l'avancement de la tournée, pris à un moment sûr (rien en cours :
  // ni chargement, ni livraison, ni chèque, ni dégustation, ni appel), et sa reprise. Les commandes envoyées ou proposées
  // repartent de leur attente ; à la reprise, on est au domaine (main.js remet ce qui se voit : palette, cartons, clients).
  get stable() {
    return ['journee', 'livraisons', 'retour', 'pc', 'fin', 'dodo'].includes(this.etape) && !this.attenteBL && !this.attenteCheque && !this.appelEnCours
      && !['visite', 'deguste'].includes(this.prospect.statut);
  }
  // (les commandes hors tournée se gardent à part, avec leur prospect : restaurateurs.js ; chargées, elles reviennent sur
  // la palette à la reprise. Leurs places ne sont pas gardées ici, ni leurs arrêts dans la tournée.)
  instantane() {
    const H = id => !!id && this.estHors(id);
    return {
      etape: this.etape === 'fin' ? 'dodo' : this.etape, etoiles: this.etoiles, tour: this.tour.filter(id => !H(id)),
      clients: this.clients.map(c => ({ s: c.statut, n: c.cartons, v: c.veh ? c.veh.genre : null, f: c.jourF ?? null })),
      r: this.retardataire.statut, p: this.prospect.statut, drm: this.drm === 'calcul' ? 'a_faire' : this.drm,
      places: Object.fromEntries(Object.entries(this.places).map(([g, P]) => [g, P.map(id => H(id) ? null : id)])),
    };
  }
  // les places des véhicules où ne restent que les commandes hors tournée (un autre jour de livraisons s'ouvre)
  placesHors() {
    const P = {};
    for (const g in this.places) if (this.places[g].some(id => id && this.estHors(id))) P[g] = this.places[g].map(id => id && this.estHors(id) ? id : null);
    return P;
  }
  // Les véhicules du domaine vidés et rangés (main.js : un réveil qui remet tout à sa place, une mission lancée) : ce qui
  // était chargé des commandes hors tournée revient sur la palette du chai (ses piles y reparaissent : main.js)
  rendreHors() {
    for (const c of this.extras) if (c.statut === 'chargee') { c.statut = 'signee'; c.veh = null; }
    for (const g in this.places) this.places[g] = this.places[g].map(id => id && this.estHors(id) ? null : id);
    if (this.attenteBL && this.estHors(this.attenteBL)) { this.attenteBL = null; this.blPret = false; }
    this.tour = this.tour.filter(id => !this.estHors(id));
  }
  reprendre(o) {
    const vs = this.j.vehicules;
    this.clients.forEach((c, i) => {
      const x = o.clients[i];
      c.statut = x.s; c.cartons = x.n; c.veh = x.v ? vs.find(v => v.genre === x.v) || null : null; if (x.f != null) c.jourF = x.f;
      if (c.statut === 'proposee') c.tRep = 5;
      if (c.statut === 'envoyee') c.tSign = 8;
      if (c.statut === 'chargee' && !c.veh) c.statut = 'signee'; // (ne devrait pas arriver) : la commande attend sur la palette
    });
    this.retardataire.statut = o.r; this.prospect.statut = o.p; this.drm = o.drm; this.etoiles = o.etoiles;
    this.places = {}; for (const g in o.places) this.places[g] = [...o.places[g]];
    this.tour = o.tour.filter(id => this.pret(this.arretDe(id)));
    this.introDite = true;
    if (jourDe(this.j.minutes) > 0) this.resume = NOTIFS.reveil(this.reste()); // (une partie reprise le lendemain)
    this.aller(o.etape === 'livraisons' && !this.tour.length ? 'journee' : o.etape);
  }
  peutFermer() { return !this.appelEnCours; }
  aller(e) { this.etape = e; this.t = 0; this.itin = null; }
  // une nouvelle du bureau : la pastille du téléphone, son aperçu sur l'écran d'accueil ; le portable se met à jour
  notifier(msg, vibre = true) {
    this.message = msg; this.j.tel.notifier('bureau'); son.jouer(vibre ? 'vibre' : 'notif');
    if (this.j.pc.ouvert) this.j.pc.afficher();
  }
  // une aide dite en route (sous-titre) : pas trop souvent, et la même pas deux fois de suite au même endroit
  aider(lignes, cle) {
    if (!lignes || this.tRappel > 0 || (cle === this.aideCle && this.horloge - this.aideT < REDIRE)) return;
    this.j.hud.dire(lignes); this.tRappel = RAPPEL; this.aideCle = cle; this.aideT = this.horloge;
  }

  // la balise : le prochain arrêt de la tournée, le chai s'il y a quelque chose à charger, le bureau du chai au retour
  get cible() {
    const L = this.j.lieux, e = this.etape, p = this.prospect;
    // (une tournée hors tournée lancée, la journée ne se jouant pas : son prochain arrêt ; rien quand on y est)
    if (this.horsActif) return this.attenteBL || !this.tour.length ? null : L.arrets[this.tour[0]];
    if (e === 'dodo') return this.j.finVue ? null : L.maison;
    if (e === 'retour' || e === 'pc') return L.pc;
    if (e !== 'journee' && e !== 'livraisons') return null;
    // on y est (bon de livraison, chèque, prospect qui attend son verre) : plus de balise
    if (this.attenteBL || this.attenteCheque || p.statut === 'visite' || p.statut === 'deguste') return null;
    // la nuit : le chai, le bureau du chai, la maison (rentrer dormir) ; rien quand ça se passe sur le téléphone
    const n = this.nuit;
    if (n) return n === 'chai' ? L.chai : n === 'pc' ? L.pc : n === 'dormir' ? L.maison : null;
    if (e === 'livraisons' && this.tour.length) return L.arrets[this.tour[0]];
    return this.aCharger.length ? L.chai : null;
  }
  get nomCible() {
    if (this.horsActif) return this.tour.length ? this.arretDe(this.tour[0]).nom : '';
    if (this.etape === 'dodo') return 'Maison';
    const n = this.nuit;
    if (n === 'dormir') return 'Maison';
    if (n === 'pc') return 'Bureau du chai';
    if (this.etape === 'livraisons' && this.tour.length && !n) return this.arretDe(this.tour[0]).nom;
    return this.etape === 'retour' || this.etape === 'pc' ? 'Bureau du chai' : 'Chai';
  }
  // l'itinéraire jusqu'à la balise (lieux.reseau, reseau.js) : calculé au départ, refait si l'on s'en écarte ; dans la
  // cour du domaine, vers le chai, le chemin d'origine (par le nord du tracteur garé)
  get route() {
    const c = this.cible;
    if (!c) return null;
    const j = this.j, o = j.auVolant ? j.tr.pos : j.joueur.pos;
    if (!this.itin || this.itin.c !== c) {
      const L = j.lieux, cour = o.x < -86 && o.z < -30 && o.z > -62;
      this.itin = { c, pts: c === L.chai && cour ? L.versChai : j.reseau.itineraire(o, c) };
    }
    return this.itin.pts;
  }
  get pcDispo() { return this.etape === 'retour' || this.etape === 'pc'; }
  // Le véhicule qu'il faut pour aller à la balise (main.js : vehiculeGuide) : charger au chai, le van ou le tracteur (une
  // voiture ni l'enjambeur ne portent de cartons) ; livrer, celui où sont les cartons de ce client ; ailleurs (le chèque, la
  // dégustation, le bureau du chai), à pied ou en n'importe lequel : rien
  get vehiculeVoulu() {
    const e = this.etape;
    // (une tournée hors tournée : le véhicule où sont les cartons du prochain arrêt)
    if (this.horsActif) { const c = !this.attenteBL && this.tour.length && this.client(this.tour[0]); return c && c.veh ? { v: c.veh, raison: 'cartons' } : null; }
    if ((e !== 'journee' && e !== 'livraisons') || this.attenteBL || this.attenteCheque) return null;
    const n = this.nuit, tour = e === 'livraisons' && this.tour.length && !n;
    if (tour) {
      const id = this.tour[0], g = this.genre(this.arretDe(id)), c = g !== 'cheque' && g !== 'prospect' ? this.client(id) : null;
      return c && c.veh ? { v: c.veh, raison: 'cartons' } : null;
    }
    if (n === 'chai' || (!n && this.aCharger.length)) return { v: ['van', 'tracteur'], raison: 'charger' };
    return null;
  }

  // L'objectif affiché, d'après où en est la journée : recalculé à chaque image, écrit seulement quand il change (il ne
  // peut pas rester en retard sur ce qui s'est passé)
  // (une tournée hors tournée, la journée ne se jouant pas : main.js l'écrit par-dessus l'objectif de la mission en cours)
  get objectifHors() {
    if (this.attenteBL) { const c = this.client(this.attenteBL); return this.blPret ? OBJECTIFS.bl(c.du) : OBJECTIFS.livrer(c.du); }
    const c = this.tour.length && this.client(this.tour[0]);
    return c ? (this.ouvertA(c.id) ? OBJECTIFS.livrer(c.du) : HORS.objectifFerme(c, c.quand())) : null;
  }
  get objectif() {
    const j = this.j, e = this.etape, p = this.prospect, r = this.retardataire;
    if (this.horsActif) return this.objectifHors;
    if (e === 'avant' || e === 'debut') return null;
    if (e === 'dodo') return this.soir ? OBJECTIFS.dodo : OBJECTIFS.dodoJour;
    if (e === 'fin' || e === 'libre') return OBJECTIFS.libre;
    if (e === 'retour') return r.statut === 'recupere' ? OBJECTIFS.retour : j.dedans === 'bureau' ? OBJECTIFS.pcOuvrir : OBJECTIFS.retourPC;
    if (e === 'pc') return this.toutFait ? OBJECTIFS.pcFini : OBJECTIFS.pc(this.tachesFaites);
    if (e === 'chargement') return OBJECTIFS.chai;
    if (this.attenteBL) { const c = this.client(this.attenteBL); return this.blPret ? OBJECTIFS.bl(c.du) : OBJECTIFS.livrer(c.du); }
    // (un autre jour, mission 4 : le bon signé au château, les flyers et l'affiche ; journees.js)
    if (this.apresId && this.jour && this.jour.objectifApres) { const t = this.jour.objectifApres(this.client(this.apresId)); if (t) return t; }
    if (this.attenteCheque) return OBJECTIFS.cheque(r.du);
    if (p.statut === 'visite' || p.statut === 'deguste') return OBJECTIFS.deguster(p.du);
    // pendant la saisie d'une commande (téléphone, ou le bureau sur le portable) : la quantité dite au téléphone
    const tel = j.tel, vu = tel.ouvert || (j.pc.ouvert && j.pc.fenetre === 'bureau'), c = vu && tel.app === 'commande' && this.client(tel.client);
    if (c && c.statut === 'commande') return OBJECTIFS.saisie(c);
    // la nuit, les clients fermés : ce qui se fait seul d'abord, sinon rentrer dormir
    const nuit = this.nuit;
    if (nuit === 'chai') return OBJECTIFS.nuit.chai;
    if (nuit === 'pc') return OBJECTIFS.nuit.pc(this.aFaireAuPC);
    if (nuit === 'dormir') return OBJECTIFS.nuit.dormir;
    if (nuit === 'signatures') return OBJECTIFS.signatures;
    if (e === 'livraisons' && this.tour.length && !nuit) {
      const a = this.arretDe(this.tour[0]), g = this.genre(a);
      return g === 'cheque' ? OBJECTIFS.cheque(a.du) : g === 'prospect' ? OBJECTIFS.prospect(a.du) : OBJECTIFS.livrer(a.du);
    }
    // un autre jour (mission 4) : d'abord ce qui se fait dans le bureau (l'appel, la commande), pour tout charger d'un coup
    const J = this.jour && !nuit && this.jour.objectif(this);
    if (J) return J;
    if (this.aCharger.length) return OBJECTIFS.chai;
    if (this.arretsPrets.length && !nuit) return OBJECTIFS.tournee;
    if (this.jour) return this.compter('a_traiter') && !appelPossible(j.minutes) ? OBJECTIFS.tot : OBJECTIFS.signatures;
    const n = this.nbTaches;
    // le matin, avant 8 h : il ne reste que des appels, le bureau ne les passe pas encore
    if (!this.tachesPossibles && this.compter('a_traiter') && !appelPossible(j.minutes)) return OBJECTIFS.tot;
    if (n < 5) return n === 0 && this.compter('a_traiter') === this.clients.length ? OBJECTIFS.tel : OBJECTIFS.rappels(n);
    return OBJECTIFS.signatures;
  }

  update(dt) {
    const j = this.j, hud = j.hud;
    this.t += dt; this.horloge += dt; this.majVue = true;
    this.tRappel = Math.max(0, this.tRappel - dt);
    // les clients répondent et signent pendant qu'on joue ; signée, la commande attend sur la palette du chai
    for (const c of this.clients) {
      // (le bar répond à son message de 8 h à 20 h : un message du soir, le lendemain matin)
      if (c.statut === 'proposee' && appelPossible(j.minutes) && (c.tRep -= dt) <= 0) {
        c.statut = 'commande';
        this.notifier(NOTIFS.reponse(c));
        hud.dire(DIALOGUES.reponseBar);
      }
      if (c.statut === 'envoyee' && (c.tSign -= dt) <= 0) {
        c.statut = 'signee';
        for (const p of this.palette) if (p.client === c.id) p.groupe.visible = true;
        this.notifier(NOTIFS.signee(c));
        hud.dire(DIALOGUES.signee(c));
      }
    }
    this.suivreItin(dt);
    switch (this.etape) {
      case 'debut':
        if (this.t > 0.8 && !this.introDite) { this.introDite = true; hud.dire(DIALOGUES.intro); }
        if (this.t > 3.6) { this.aller('journee'); this.notifier(NOTIFS.matin); }
        break;
      case 'journee': case 'livraisons':
        this.journee(dt);
        break;
      case 'retour': case 'pc':
        if (this.etape === 'retour' && this.toutFait) { this.gagnee(); break; } // (une partie enregistrée au retour, tout fait)
        if (j.auVolant && j.distance(j.lieux.pc) < 6 && Math.abs(j.tr.v) < 2) this.aider(DIALOGUES.pcTracteur, 'pc');
        break;
      case 'fin':
        if (this.etoiles > 0 && this.t > 1.5 + this.dec) { this.etoiles--; this.dec += 0.3; hud.etoiles(this.etoiles); }
        if (this.t > 7.5 && !j.gestes.actif && !j.tel.ouvert && !j.pc.ouvert) { this.aller('dodo'); j.finDemo(); } // la carte de fin ; puis rentrer dormir (la mission 2 au réveil)
        break;
    }
    this.relancer(dt);
    // étoiles de retard : des clients ont signé et attendent leurs cartons (boutique ouverte : la nuit, personne n'attend)
    // (un autre jour, mission 4 : pas d'étoiles ; l'objectif, la mission 4 l'écrit : mission4.js, livraisons)
    if (this.jour) return;
    if (['journee', 'livraisons', 'chargement'].includes(this.etape) && this.clients.some(c => (c.statut === 'signee' || c.statut === 'chargee') && this.ouvertA(c.id)) && !j.tel.ouvert && !j.gestes.actif) {
      this.retard += dt;
      if (this.retard > RETARD_ETOILE && this.etoiles < 5) { this.retard = 0; this.etoiles++; hud.etoiles(this.etoiles); son.jouer('etoile'); if (this.etoiles === 5) succes.gagner('retard'); if (this.etoiles === 1 && !this.etoileDite) { this.etoileDite = true; hud.dire(DIALOGUES.etoile); } } // (la première : on dit ce qu'elles comptent)
    }
    const o = this.objectif;
    if (o && o !== this.objAff) { this.objAff = o; hud.objectif(o); }
  }
  // l'itinéraire : refait si l'on s'en est écarté de plus de 25 m
  suivreItin(dt) {
    if (!this.itin || (this.tItin -= dt) > 0) return;
    this.tItin = 0.5;
    const j = this.j, o = j.auVolant ? j.tr.pos : j.joueur.pos;
    if (ecart(this.itin.pts, o) > 25) this.itin = null;
  }
  // Les commandes hors tournée quand la journée ne se joue pas (main.js, à chaque image, après la mission en cours ;
  // menee : la tournée vient de jouer sa journée, elle s'en est chargée) : au chai, on charge leurs piles ; chez leur
  // prospect, on livre. Rien de calculé tant qu'il n'y en a aucune à livrer.
  hors(dt, menee) {
    const vue = this.majVue; this.majVue = false;
    this.menee = menee && MENEE.includes(this.etape);
    if (this.menee) return;
    const j = this.j;
    // (une tournée hors tournée dont les arrêts ont disparu : une commande rendue, une partie reprise)
    if (this.tour.length && this.tour.some(id => !this.client(id))) this.tour = this.tour.filter(id => this.client(id));
    if (!this.attenteBL && !this.horsALivrer.length) { if (this.tour.length) this.tour = []; return; }
    if (!vue) { this.horloge += dt; this.tRappel = Math.max(0, this.tRappel - dt); this.suivreItin(dt); } // (la tournée a déjà compté cette image : update)
    if (this.attenteBL || j.gestes.actif || j.tel.ouvert || j.pc.ouvert || this.appelEnCours || j.dedans) return;
    const v = j.auVolant ? Math.abs(j.tr.v) : 0, lent = j.auVolant && v < 2.5, arrete = !j.auVolant || v < 0.6;
    if (this.auChai(lent)) return;
    const H = this.horsALivrer.map(c => c.id), t0 = this.tour[0];
    this.chezLesClients(t0 && H.includes(t0) ? [t0, ...H.filter(id => id !== t0)] : H, lent, arrete);
  }

  // Le bureau relance (la pastille du téléphone et son aperçu) un moment après qu'on l'a refermé, tant qu'il reste quelque
  // chose à y faire : une commande à préparer, des tâches du jour, une tournée à lancer. Pas la nuit : de 8 h à 20 h.
  relancer(dt) {
    const j = this.j, tel = j.tel;
    // (la relance d'un restaurateur du coin ne retient pas celle de la tournée : telephone.js, notifResto)
    if (tel.ouvert || (tel.notif && !tel.notifResto) || j.pc.ouvert || j.gestes.actif || !['journee', 'livraisons'].includes(this.etape) || !appelPossible(j.minutes)) { this.tRelance = 0; return; }
    if ((this.tRelance += dt) < RELANCE) return;
    this.tRelance = 0;
    const c = this.clients.find(x => x.statut === 'commande');
    const taches = this.compter('a_traiter') + (this.retardataire.statut === 'a_planifier' ? 1 : 0) + (this.prospect.statut === 'a_planifier' ? 1 : 0);
    const prets = this.etape === 'journee' && !this.aCharger.length && !this.fermes ? this.arretsPrets.length : 0;
    const msg = c ? NOTIFS.commande(c) : taches ? NOTIFS.taches(taches) : prets ? NOTIFS.prets(prets) : null;
    if (msg) { this.message = msg; tel.notifier('bureau'); }
  }

  // La journée, dehors : au chai, on charge ce qui est signé ; chez un client prêt (le prochain arrêt de la tournée
  // d'abord), on livre, on récupère le chèque, on fait goûter ; arrêté chez un client qui n'est pas prêt, on dit ce qui
  // manque.
  journee(dt) {
    const j = this.j, hud = j.hud, L = j.lieux, p = this.prospect;
    this.menee = true; // (la journée se joue : main.js, hors, n'aura rien à faire)
    if (p.statut === 'deguste' && (this.tDeg += dt) > 2.2 && !this.degDit) { this.degDit = true; hud.dire(DIALOGUES.degustation, () => this.noterProspect()); }
    if (this.attenteBL || this.attenteCheque || j.gestes.actif || p.statut === 'deguste') return;
    // chez le prospect, on lui sert un verre (main.js) ; parti sans l'avoir fait, la visite est à refaire
    if (p.statut === 'visite') {
      if (j.distance(L.figurants.auberge) > PROSPECT_LOIN) { p.statut = 'attendu'; this.vehProspect = null; j.prospectServable(false); }
      return;
    }
    // téléphone ou portable ouvert, appel en cours : rien ne commence (on y lit, on y signe, on y parle)
    if (j.tel.ouvert || j.pc.ouvert || this.appelEnCours) return;
    const v = j.auVolant ? Math.abs(j.tr.v) : 0, lent = j.auVolant && v < 2.5, arrete = !j.auVolant || v < 0.6;
    if (this.auChai(lent)) return;
    // chez un client (le prochain arrêt de la tournée d'abord ; les commandes hors tournée aussi)
    const O = this.tous, ids = this.etape === 'livraisons' && this.tour.length ? [this.tour[0], ...O.filter(id => id !== this.tour[0])] : O;
    this.chezLesClients(ids, lent, arrete);
  }
  // Au chai : arrêté devant, ou engagé vers la grande porte (même lancé) ; on charge ce qui est signé et tient dans le
  // véhicule (charger). Le tracteur attelé (une mission en cours : la remorque des palox, celle de la mairie, la citerne)
  // n'entre pas : il reste devant la porte, on porte les piles jusqu'à son plateau (chai.js, dehors). Rend vrai si le
  // chargement commence.
  auChai(lent) {
    const j = this.j, L = j.lieux, d = j.distance(L.chai), devant = j.devantChai;
    if (d > 5.5 && !devant) return false;
    const piles = this.pilesSignees();
    if (j.auVolant && piles.length && (lent || devant)) {
      const V = j.veh;
      // une voiture empruntée, l'enjambeur, un vélo : pas de plateau
      if (!V.m.cartons) this.aider(DIALOGUES.sansPlateau(V.genre), 'chai');
      else if (!this.colonnesLibres(V)) this.aider(HORS.plein(V.genre), 'chai');
      else if (V.genre === 'tracteur' && j.remorque && j.remorque.attelee) {
        // (arrêté seulement : on descend ; la porte bouchée, par le tracteur lui-même ou un autre véhicule, on le dit)
        if (Math.abs(j.tr.v) > 0.6) return false;
        if (!j.passageChai()) { this.aider(HORS.bouche, 'chai'); return false; }
        this.charger(piles, true); return true;
      }
      else { this.charger(piles); return true; }
    }
    if (j.auVolant && !piles.length && lent && this.menee) {
      const n = this.compter('envoyee');
      if (n) this.aider(DIALOGUES.attenteSignature(n), 'chai');
      else if (this.clients.some(c => PAS_COMMANDE.includes(c.statut))) this.aider(DIALOGUES.rienACharger, 'chai');
    }
    if (!j.auVolant && piles.length && (d < 4 || devant)) this.aider(DIALOGUES.aPied, 'chai');
    return false;
  }
  // les piles signées qui attendent au chai : celles de la journée (quand elle se joue), puis celles hors tournée
  pilesSignees() {
    const ok = x => x.groupe.visible && this.client(x.client) && this.client(x.client).statut === 'signee';
    return this.menee ? [...this.palette.filter(ok), ...this.paletteH.filter(ok)] : this.paletteH.filter(ok);
  }
  // les colonnes vides d'un véhicule (3 cartons chacune)
  colonnesLibres(V) { let n = 0; for (let c = 0; c < COLONNES; c++) if (!V.m.cartons[3 * c].visible) n++; return n; }
  // Chez un client : prêt (le prochain arrêt de la tournée d'abord), on livre, on récupère le chèque, on fait goûter ;
  // arrêté chez un client qui n'est pas prêt, ou fermé, on dit ce qui manque
  chezLesClients(ids, lent, arrete) {
    const j = this.j, hud = j.hud, L = j.lieux;
    for (const id of ids) {
      const c = this.arretDe(id), g = this.genre(c);
      if (this.fait(c)) continue;
      // d : à l'arrêt (où le véhicule se gare) ; dF : au client, devant chez lui
      const f = L.figurants[id], d = j.distance(L.arrets[id]), dF = j.distance(f);
      // fermé à cette heure-ci (la nuit) : on le dit, rien ne commence ; on repassera demain matin (avant 7 h : à l'ouverture)
      if (!this.ouvertA(id)) {
        // (une commande hors tournée : son prospect n'est pas là, ou pas à cette heure-ci ; il dit quand repasser)
        if (arrete && (j.auVolant ? d < 6.5 : d < 4.5 || dF < 3.5)) this.aider(c.hors ? c.absent() : DIALOGUES.ferme(c, heureDe(j.minutes) < 7 * 60), id);
        continue;
      }
      if (!this.pret(c)) {
        // arrêté devant un client qui n'est pas prêt : ce qui manque, et où le faire
        if (arrete && (j.auVolant ? d < 6.5 : d < 4.5 || dF < 3.5)) this.aider(this.pasPret(c), id);
        continue;
      }
      if (g === 'prospect') {
        // on arrive (en véhicule ou à pied) : on va le voir, il nous accueille ; on lui sert un verre (main.js), il goûte.
        // En véhicule, aussi arrêté un peu plus loin : le chemin finit contre la maison voisine, à 8 m de l'arrêt
        if ((lent && (d < 7 || dF < 9)) || (!j.auVolant && (d < 5 || dF < 4))) {
          c.statut = 'visite';
          hud.vider();
          this.vehProspect = j.aborder(f, this.arrivee(id));
          j.prospectServable(true);
          return;
        }
      } else if (g === 'cheque') {
        // le chèque : arrêté devant, on descend le chercher au comptoir ; à pied, on va au comptoir
        if ((lent && d < 6.5) || (!j.auVolant && (d < 4.5 || dF < 3.5))) {
          this.attenteCheque = true;
          hud.vider();
          j.chercherCheque(f, this.arrivee(id), () => this.recupererCheque());
          return;
        }
      } else {
        // une livraison : avec le véhicule où sont ses cartons ; on descend, on les porte jusqu'au client (gestes.js),
        // puis il signe le bon de livraison
        const bon = j.auVolant && j.tr === c.veh.p;
        if (bon && lent && d < 6.5) {
          this.attenteBL = c.id; this.blPret = false;
          hud.vider();
          hud.dire(this.arrivee(id));
          j.decharger(f, this.colonnesDe(c.id), x => { x.userData.client = c.id; this.deposes.push(x); }, () => {
            this.blPret = true;
            if (this.attenteBL === c.id && !j.tel.ouvert) j.tel.ouvrir('bl');
          });
          return;
        }
        if ((lent && d < 6.5) || (!j.auVolant && d < 5)) this.aider(DIALOGUES.sansCartons(c.veh.genre), id);
      }
    }
  }
  // ce qui manque à un arrêt pour être prêt (aide dite sur place)
  pasPret(c) {
    const g = this.genre(c), P = DIALOGUES.pasPret;
    if (g !== 'client') return g === 'cheque' ? P.cheque(c) : P.prospect(c);
    return c.statut === 'signee' ? P.chai(c) : c.statut === 'envoyee' ? P.signature(c) : P.commande(c);
  }
  // Au chai : on descend, on porte les piles signées de la palette dans le véhicule, on remonte (main.js, gestes.js)
  // Ce qui tient : des commandes entières (toutes leurs piles), dans les colonnes encore vides du véhicule, la journée
  // d'abord, puis les commandes hors tournée dans l'ordre où elles ont été signées ; le reste attend sur la palette.
  // (dehors : le tracteur attelé, resté devant la porte : chai.js)
  charger(toutes, dehors = false) {
    const j = this.j, hud = j.hud, V = j.veh, avant = this.etape, menee = this.menee;
    let libres = this.colonnesLibres(V);
    const piles = [], ids = [...new Set(toutes.map(x => x.client))];
    for (const id of ids) {
      const ps = toutes.filter(x => x.client === id);
      if (ps.length <= libres) { piles.push(...ps); libres -= ps.length; }
    }
    if (!piles.length) { this.aider(HORS.plein(V.genre), 'chai'); return; } // (une commande plus grosse que la place qui reste)
    const laisse = ids.length - new Set(piles.map(x => x.client)).size;
    if (menee) this.aller('chargement');
    this.enChargement = true;
    const P = this.placesDe(V), clients = new Set(piles.map(x => x.client));
    if (dehors) hud.dire(HORS.remorque);
    j.charger(piles, (c, x) => {
      for (let l = 0; l < x.n; l++) P[3 * c + l] = x.client;
      V.p.charge += x.n;
    }, () => {
      this.enChargement = false;
      for (const id of clients) { const c = this.client(id); c.statut = 'chargee'; c.veh = V; }
      // (la journée reprend où elle en était ; hors d'elle, l'étape n'a pas bougé)
      if (menee) this.aller(avant === 'livraisons' && this.tour.length ? 'livraisons' : 'journee');
      const n = clients.size;
      this.notifier(NOTIFS.chargees(n, this.arretsPrets.length), false);
      // le véhicule plein, d'autres attendent ; signées pendant le chargement, d'autres attendent déjà sur la palette ;
      // ou d'autres signatures à venir ; ou tout
      hud.dire(laisse ? HORS.chargePlein(n, V.genre) : this.aCharger.length ? DIALOGUES.chargeReste(n)
        : menee && this.clients.some(c => PAS_COMMANDE.includes(c.statut) || c.statut === 'envoyee') ? DIALOGUES.chargeEnPartie(n) : DIALOGUES.charge);
    }, dehors);
  }

  /* ------------------------------------------------------------ actions venues du téléphone */
  rappel(id) {
    const c = this.client(id), j = this.j;
    if (c.statut !== 'a_traiter' || this.appelEnCours) return;
    // le bureau appelle les clients de 8 h à 20 h (le bouton le dit : telephone.js)
    if (!appelPossible(j.minutes)) { son.jouer('erreur'); j.tel.toast(DIALOGUES.appelNuit(heureDe(j.minutes) < 12 * 60)); return; }
    if (this.etape === 'debut') this.aller('journee');
    if (c.mode === 'message') { j.tel.client = id; j.tel.app = 'message'; j.tel.afficher(); return; }
    this.appelEnCours = id;
    j.tel.notifier(null);
    j.hud.vider(); // (ce qu'on se disait avant l'appel s'efface : l'écran d'appel montre la conversation)
    j.tel.client = id; j.tel.tAppel = 0; j.tel.app = 'appel'; j.tel.afficher();
    j.hud.dire(c.appel || DIALOGUES.appel[id], () => {
      this.appelEnCours = null;
      c.statut = 'commande';
      j.tel.client = id; j.tel.app = 'commande'; j.tel.afficher();
    });
  }
  envoyerMessage(id) {
    const c = this.client(id);
    if (c.statut !== 'a_traiter') return;
    if (!appelPossible(this.j.minutes)) { son.jouer('erreur'); this.j.tel.toast(DIALOGUES.appelNuit(heureDe(this.j.minutes) < 12 * 60)); return; }
    c.statut = 'proposee'; c.tRep = 5;
    son.jouer('envoi');
  }
  // la quantité saisie doit être celle que le client a demandée (sinon le téléphone le rappelle)
  quantite(id, delta) { const c = this.client(id); if (c.statut === 'commande') c.cartons = Math.max(0, Math.min(12, c.cartons + delta)); }
  envoyerCommande(id) {
    const c = this.client(id);
    if (c.statut !== 'commande') return true;
    if (c.cartons !== c.demande) return false;
    c.statut = 'envoyee'; c.tSign = 8 + this.nbEnvoyees * 3;
    son.jouer('envoi');
    return true;
  }
  // tâches du jour : le règlement en retard (on y récupérera le chèque), le prospect (on lui fera goûter le rouge) ; on
  // ajoute le passage à la tournée
  planifier(a, dialogue) {
    if (a.statut !== 'a_planifier') return;
    a.statut = 'attendu';
    son.jouer('notif');
    this.j.hud.dire(dialogue);
  }
  planifierCheque() { this.planifier(this.retardataire, DIALOGUES.chequePlanifie); }
  planifierProspect() { this.planifier(this.prospect, DIALOGUES.prospectPlanifie); }
  // on vient de lui servir un verre (main.js) : il goûte, il dit ce qu'il en pense (journee)
  degustee() {
    const p = this.prospect;
    if (p.statut !== 'visite') return;
    p.statut = 'deguste'; this.tDeg = 0; this.degDit = false;
    this.j.prospectServable(false);
  }
  // la visite est notée dans le fil du client, le bureau dira quand le rappeler ; on retourne au volant
  noterProspect() {
    const p = this.prospect, j = this.j;
    if (p.statut !== 'deguste') return;
    p.statut = 'a_rappeler';
    this.notifier(NOTIFS.prospectNote(p), false);
    son.jouer('succes');
    j.hud.banniere(...BANNIERES.prospect, 3.2);
    this.arretFait(PROSPECT.id);
    if (this.vehProspect) { j.remonter(this.vehProspect); this.vehProspect = null; }
  }
  // La tournée : tous les arrêts prêts, dans l'ordre (une tournée complète, ou avec ce qui est déjà signé et chargé) ;
  // ou un seul arrêt (id). Lancée pendant une autre, elle la remplace.
  // (Hors de la journée, une tournée des commandes hors tournée : l'étape ne change pas, elle mène la balise : horsActif.)
  // (01/01/2027) la tournée du premier jour prête à lancer, plus rien à traiter ni à charger : le téléphone s'ouvre sur
  // l'écran Tournée (telephone.js, ouvrir)
  get tourneePrete() { return this.etape === 'journee' && !this.jour && !this.horsActif && this.nbTaches >= 5 && !this.aCharger.length && this.arretsPrets.length > 0 && !this.nuit && this.tourneePossible; }
  get tourneePossible() { return (this.menee ? ['journee', 'livraisons'].includes(this.etape) : true) && !this.attenteBL && !this.attenteCheque && !this.enChargement; }
  demarrerTournee(id) {
    if (!this.tourneePossible) return;
    const j = this.j, prets = id ? [id].filter(x => this.client(x) || x === RETARD.id || x === PROSPECT.id).filter(x => this.pret(this.arretDe(x))) : this.arretsPrets;
    const ids = prets.filter(x => this.ouvertA(x)); // (la nuit, les clients sont fermés : la tournée attend le matin)
    if (!ids.length) {
      if (prets.length) { son.jouer('erreur'); { const H = prets.every(x => this.estHors(x)) && prets.map(x => this.client(x)); j.hud.dire(H ? HORS.tourneeAbsents(H, H[0].quand()) : DIALOGUES.tourneeNuit); } }
      return;
    }
    this.tour = ids; this.itin = null;
    if (this.menee) this.aller('livraisons');
    j.tel.notifier(null); j.tel.fermer();
    j.hud.dire(id ? DIALOGUES.versArret(this.arretDe(id).nom) : DIALOGUES.tournee);
  }
  // un arrêt est fait (pendant une tournée ou non) : on passe au suivant ; la tournée finie, la suite de la journée ;
  // tout est fait dehors, retour au bureau du chai
  arretFait(id) {
    const j = this.j, i = this.tour.indexOf(id);
    if (i >= 0) this.tour.splice(i, 1);
    this.itin = null;
    // une commande hors tournée livrée : la journée n'en dépend pas ; la tournée finie, on le dit
    if (this.estHors(id)) {
      if (!this.tour.length) {
        if (this.etape === 'livraisons') this.aller('journee');
        if (i >= 0) j.hud.dire(DIALOGUES.tourneeFinie);
      }
      return;
    }
    if (this.dehorsFini) {
      // (les commandes hors tournée qui restent dans la tournée continuent, hors de la journée : horsActif ; ce qu'elles
      // pèsent reste dans leur véhicule)
      this.tour = this.tour.filter(x => this.estHors(x));
      // (un autre jour, mission 4 : tout est livré, elle reprend la main)
      if (this.jour) { this.recompter(); const fin = this.jour.fin; this.fermerJour(); if (fin) fin(); return; }
      // (le règlement, les factures et la DRM déjà faits, avant la dernière visite : rien ne reste dans Vitisoft, la mission
      // est gagnée ici ; Teddy, 26/12/2026 : « la mission m'oblige à retourner à vitisoft alors que j'ai plus rien à faire »)
      if (this.toutFait) { this.recompter(); this.gagnee(); return; }
      this.aller('retour'); this.recompter();
      j.hud.dire(this.chequeADeposer ? DIALOGUES.retour : DIALOGUES.retourPC);
      return;
    }
    if (this.etape === 'livraisons' && !this.tour.length) {
      this.aller('journee');
      j.hud.dire(DIALOGUES.tourneeFinie);
    }
  }
  recupererCheque() {
    const r = this.retardataire;
    this.attenteCheque = false;
    if (r.statut !== 'attendu') return;
    r.statut = 'recupere';
    son.jouer('succes');
    this.j.hud.banniere(...BANNIERES.cheque(r), 3.2);
    this.arretFait(RETARD.id);
  }
  livrer() {
    const id = this.attenteBL;
    if (!id || !this.blPret) return;
    const j = this.j, c = this.client(id);
    c.statut = 'livree'; this.attenteBL = null; this.blPret = false;
    // on décharge les cartons de ce client
    const P = this.placesDe(c.veh);
    for (let i = 0; i < P.length; i++) if (P[i] === id) { c.veh.m.cartons[i].visible = false; P[i] = null; }
    c.veh.p.charge = Math.max(0, c.veh.p.charge - c.cartons);
    son.jouer('carton'); succes.compter('cartons', c.cartons); if (c.hors) succes.compter('livres');
    j.hud.dire(c.livre || DIALOGUES.livre(c, this.soir));
    // (01/01/2027) le bon signé : une bannière, comme pour le chèque (les ventes du jour ne montent qu'à la facture,
    // dans Vitisoft : jusque-là le compteur restait à 0 € et rien ne fêtait la première livraison)
    if (!c.hors && !this.jour) j.hud.banniere(...BANNIERES.livree(c, this.htClient(c)), 3.2);
    // (une commande hors tournée : livrée aujourd'hui ; son prospect rentre ses cartons, restaurateurs.js)
    if (c.hors) { j.hud.dire(HORS.resteFacture); c.jourL = jourDe(j.minutes); c.livree(this.deposes.filter(x => x.userData.client === id && x.visible)); }
    // (un autre jour, mission 4 : au château, les flyers et l'affiche avant de repartir ; main.js s'en charge, puis fini)
    const veh = c.veh, fini = () => { this.apresId = null; this.arretFait(id); j.remonter(veh); }; // on retourne au volant
    if (!c.hors && this.jour && this.jour.apres && this.jour.apres(c, fini)) { this.apresId = id; return; }
    fini();
  }

  /* ------------------------------------------------------------ au bureau du chai, et sur le portable (Vitisoft) */
  // le chèque récupéré se dépose sur le bureau (dès qu'on passe au bureau du chai) ; on ne s'assoit au portable qu'après
  get chequeADeposer() { return this.retardataire.statut === 'recupere'; }
  deposerCheque() {
    if (!this.chequeADeposer) return;
    this.retardataire.statut = 'depose';
    son.jouer('carton');
    this.j.hud.dire(DIALOGUES.chequeDepose);
  }
  // assis au portable : au retour de la tournée, c'est la dernière étape. Rend l'onglet à ouvrir : Vitisoft s'il y a
  // quelque chose à y faire, sinon le bureau
  ouvrirPC() {
    if (this.etape === 'retour') this.aller('pc');
    const aFaire = this.pcDispo || this.retardataire.statut === 'depose' || [...this.clients, ...this.extras].some(c => c.statut === 'livree' || c.statut === 'facturee')
      || (this.nuit === 'pc' && this.drm === 'a_faire'); // (la nuit, la DRM du mois dernier, en attendant demain)
    return aFaire ? 'vitisoft' : 'bureau';
  }
  get tachesFaites() { return (this.retardataire.statut === 'saisi' ? 1 : 0) + (this.toutTransmis ? 1 : 0) + (this.drm === 'faite' ? 1 : 0); }
  saisirReglement() {
    const r = this.retardataire;
    if (r.statut !== 'depose') return;
    r.statut = 'saisi'; son.jouer('notif');
  }
  calculerDRM() { if (this.drm === 'a_faire') { this.drm = 'calcul'; son.jouer('envoi'); } }
  drmCalculee() { if (this.drm === 'calcul') { this.drm = 'faite'; son.jouer('envoye'); } }
  facturer(id) { const c = this.parCle(id); if (c && c.statut === 'livree') { c.statut = 'facturee'; c.jourF = jourDe(this.j.minutes); son.jouer('notif'); } } // (jourF : la date de la facture, qui ne bouge plus)
  transmettre(id) {
    const c = this.parCle(id), j = this.j;
    if (!c || c.statut !== 'facturee') return;
    c.statut = 'transmise';
    j.ventes += this.htClient(c); j.hud.argent(j.ventes);
    son.jouer(this.toutTransmis ? 'succes' : 'envoye');
  }
  get toutTransmis() { return this.clients.every(c => c.statut === 'transmise'); }
  get toutFait() { return this.tachesFaites === 3; }
  // on ferme Vitisoft (ou l'on se lève du portable) : tout est fait au retour de la tournée, c'est la fin
  fermerPC() {
    if (this.etape !== 'pc' || !this.toutFait) return;
    this.gagnee();
  }
  // la mission 1 gagnée : Vitisoft fermé, ou la dernière visite faite quand Vitisoft l'est déjà
  gagnee() {
    const j = this.j;
    j.gagner('tournee'); // la mission 1 est gagnée (sauvegarde.js : on pourra la rejouer)
    this.aller('fin'); this.dec = 0;
    j.hud.banniere(...BANNIERES.fin(this.ht), 4.5);
    setTimeout(() => j.hud.dire(DIALOGUES.merci(this.soir)), 900);
  }
}
