// La mission 4 « Les portes ouvertes » (Teddy, 28/11/2026 ; textes.js : PORTES, ses sources en tête du bloc).
// Ce module tient l'état de la mission et sa logique commune :
// - le ciblage dans Vitisoft (Clients / contacts, la recherche multi-critères : filtrer, rechercher, compte) ;
// - la campagne : créée en un clic depuis la sélection (ouvrirCampagne), l'email et le SMS dans Brevo (envoyerEmail,
//   envoyerSms), le courrier en publipostage depuis Vitisoft (envoyerCourrier), les relances automatiques par mail
//   (activerRelances) ;
// - la caisse du jour J (Vitisoft, la caisse caveau) : le client au comptoir (clientCaisse : portes.js le fait venir),
//   sa commande, tirée pour la partie (tirer : les dix clients gardent qui ils sont, leurs commandes changent d'une partie
//   à l'autre ; le rang de la partie est gardé dans le navigateur, sauvegarde.js : caisse), sa remise d'après les règles
//   du domaine (remiseDe : carte de fidélité 5 %, dès 12 bouteilles de vin 10 %, Club des amis du Clos 15 %, la plus
//   forte), ce que le joueur a saisi vérifié contre sa commande (une facture validée ne se modifie plus : la caisse ne
//   laisse pas passer une erreur, caisse.js, et le jeu aide, aideCaisse : les aides comptées par sorte ; encaisser), les
//   factures (caisse.tickets ; leur numéro, la série des factures du domaine : numero) ; le temps de service
//   (compterService) ; après le dixième, le bilan (médaille, meilleur service) ; ensuite Marc tient la caisse : ses clients
//   ont aussi leur facture (ticketMarc, comblerMarc) ; les ventes du jour, HT, produit par produit (ht : chaque produit a
//   son taux de TVA) ;
// - la feuille de dégustation du bar (le jour J : une bouteille de chaque cuvée ouverte à 10 h, le Clos 2025 suivant les
//   verres servis : degust, servirDegust, feuille) et, le lendemain, sa facture, une seule, au client « Dégustation au
//   domaine » (sortirDegustation ; caisse.js, le bouton Dégustation) ;
// - les statistiques des portes ouvertes, tirées des tickets (stats : tickets, dont ceux de Marc, chiffre d'affaires,
//   panier, remises, bouteilles de vin, clients ciblés venus acheter, nouvelles fiches), et le merci par mail aux clients
//   passés en caisse dont on a l'adresse e-mail (envoyerMerci) ;
// - la caisse rejouée seule, la mission gagnée (partieCaisse : le jour J à 10 h, tout installé, de nouvelles commandes ;
//   main.js : lancer('caisse'), l'app Missions et l'accueil).
// Chaque action réussie appelle signal(nom) : le déroulé de la mission (les étapes, les objectifs, la logistique) s'y
// branche. pc.js (l'ordinateur) lit cet état et appelle ces méthodes ; portes.js (les visiteurs) fait venir les clients.
//
// Le déroulé (Teddy, 28/11/2026 : « préparer les portes ouvertes avec Vitisoft sur un ordinateur et envoyer les
// invitations à tous les particuliers de la région (...) ; laisser passer un peu de délai ; avec le tracteur aller
// chercher du matériel genre des tables, de la sono, et de la nourriture chez un traiteur ; le jour de la porte ouverte,
// l'ordinateur du bureau sur le parvis pour la caisse : une dizaine de clients ; puis l'employé la remplace et le joueur
// fait déguster le vin à différents invités : la mission est réussie ; en supplément, des stats et des mails de
// remerciement à tous les gens qui sont passés ») :
// - le jour des invitations (au réveil, le lendemain de l'habillage ; message, puis ciblage, campagne, courrier,
//   relances : l'étape suit ce qui est fait, recaler) : au bureau du chai, l'ordinateur ; tout parti (semaine), on rentre
//   dormir et une semaine passe (main.js : dormir) ;
//   (entre les deux, livraisons : la campagne partie, le bureau avertit d'une commande signée du château ; trois
//   livraisons avant d'aller dormir, menées par mission.js, ouvrirJour ; au château, les flyers et l'affiche ; journees.js)
// - la veille (materiel) : d'abord, on range la cour avec Marc (le joueur roule le nettoyeur, la pompe à vin et la brouette
//   jusqu'au chai, Marc y rentre les caisses ; le reste part pendant qu'on va à la mairie : fete.js) ; Marc a sorti la
//   remorque, vide, au bord de l'allée ; en tracteur, il attelle ; à la mairie, sur la place du bourg, l'agent municipal
//   pose la palette du comité des fêtes sur la remorque, au chariot élévateur, d'un seul voyage, on reste au volant
//   (auChariot ; fete.js : levage) ; dans la cour, on l'installe avec Marc, meuble par meuble
//   (installation : le joueur pose deux tables et celle de la caisse, Marc le reste) ; on rentre dormir ;
// - le jour J : en van, les plateaux de Clémence (traiteur), portés au buffet ; le portable du bureau, posé sur la table de
//   la caisse (portable) ; 10 h, les portes ouvrent (en avance, le temps saute à 10 h) ; la caisse : dix clients
//   (caisse) ; Marc prend la caisse (releve) ; au bar de dégustation, cinq invités servis (degustation) : gagnée (fin, la
//   carte de fin) ; la soirée (soiree : on n'attend pas, le temps saute à la fin de l'après-midi ; à la tombée de la nuit,
//   les guirlandes, le bal, on danse, Marc garde la caisse ; à 21 h, les invités repartent, on rentre dormir).
// - le lendemain (Teddy, 28/11/2026 : « Les statistiques arrivent que le lendemain » ; « ça reviendra le lendemain où il
//   faudra rendre le matos et faire les stats ») : le parvis revenu comme avant, le matériel démonté par Marc sur la
//   remorque ; dans l'ordre qu'on veut : le rendre à la mairie (Marc attelle, l'agent municipal reprend la palette au
//   chariot, on reste au volant, et il remercie), et au bureau du chai, les statistiques dans Vitisoft, puis le merci par
//   mail, et la facture de dégustation dans la caisse (Teddy, 29/11/2026 : « sortir les bouteilles de dégustation dans la
//   caisse avec une seule facture en dégustation au domaine de toutes les bouteilles notées ») ; tout fait : libre.
// Pour finir toujours : l'objectif est recalculé d'après l'état ; arrivé trop tôt quelque part, on entend ce qui manque ;
// la nuit (outils.js : HORAIRES), Marc, la mairie et Clémence sont fermés : on le dit, on rentre dormir, ça reprend le
// matin (les portes ouvertes pas finies le jour J reprennent le lendemain). Ce qui se voit et les gestes passent par
// main.js (jeu.portesMonde : la remorque, le matériel, les plateaux, le portable, la caisse, Marc, le temps qui saute).
import { PORTES as P, PORTES_MISSION as PM, PORTES_ORDI as PO } from './textes.js';
import { JOURNEES as JX } from './textes.js'; // (les livraisons du jour des invitations : journees.js)
import { son } from './audio.js';
import { ecart } from './reseau.js';
import { ouvert, heureDe, dateJeu, jourDe, HORAIRES, hasard, jourSemaine } from './outils.js';
import { SAUVE } from './sauvegarde.js';

import { succes } from './succes.js'; // (le carnet)
const PRODUITS = new Map(P.produits.map(p => [p.id, p]));
const arrondi = x => Math.round(x * 100) / 100;
const centimes = id => Math.round(PRODUITS.get(id).ttc * 100); // (les montants en centimes entiers : pas d'écart d'arrondi)
const VINS = new Set(['rouges', 'blancs', 'bulles']); // les bouteilles de vin (un coffret de Noël en compte trois)
const RANG = { or: 0, argent: 1, bronze: 2 };
const RAPPEL = 8;    // secondes au moins entre deux aides dites en route
const SERVIS = 5;    // les invités servis au bar de dégustation : la mission est gagnée
const FACTURE0 = 133; // la dernière facture du domaine avant les portes ouvertes (textes.js : JOURNEES, le jour des invitations)
// les métiers (outils.js : HORAIRES) : l'agent municipal, Clémence le jour J (elle prépare les plateaux dès 7 h), Marc
const METIER = { mairie: 'commerce', traiteur: 'commerce', salarie: 'domaine' };
// (livraisons : la campagne partie, le bureau avertit d'une commande du château ; trois livraisons avant d'aller dormir)
const JOUR_A = ['message', 'ciblage', 'campagne', 'courrier', 'relances', 'livraisons', 'semaine'];
const JOUR_J = ['traiteur', 'portable', 'caisse', 'releve', 'degustation'];
const APRES = ['fin', 'soiree', 'lendemain', 'libre'];
// au retour de la mairie, le tracteur s'arrête au milieu de la cour (la conduite assistée, 4 m avant) : la remorque passe
// tout entière le portail
const COUR4 = { x: -89.5, z: -49.5 };

export class PortesOuvertes {
  // jeu : l'objet jeu de main.js (jeu.visiteurs : portes.js ; jeu.pc, jeu.tel, jeu.hud...) ; c : ce que main.js passe
  constructor(jeu, c = {}) {
    this.j = jeu; this.c = c;
    this.actif = false; this.etape = 'avant';
    this.filtres = {}; for (const f of P.filtres) this.filtres[f.id] = f.options[0][0];
    this.selection = null; // { total, email, sms, courrier } : la recherche lancée avec les bons filtres
    this.campagne = { ouverte: false, email: false, sms: false, courrier: false, relances: false };
    // la caisse : i, le rang du client au comptoir (PORTES.clients) ; tickets, les factures faites (les nôtres, puis celles
    // de Marc) ; aides, par sorte (produits, quantite, remise, paiement, especes, ticket) et leur nombre (une par client et
    // par sorte : aidesVues) ; temps, le temps de service (en secondes, un client au comptoir et l'ordinateur ouvert sur la
    // caisse) ; bilan, après la dixième facture (caisse.js le montre)
    this.caisse = { ouverte: false, i: 0, tickets: [], aides: {}, nAides: 0, temps: 0, bilan: null };
    this.aidesVues = new Set();
    // la feuille de dégustation du bar : bar, ouvert le jour J (les bouteilles de 10 h notées) ; verres, servis par le joueur
    // ce jour-là ; facture, celle de la dégustation, le lendemain ({ n, lignes, minutes }) ; nVu : les verres de portes.js
    // déjà comptés (nServis)
    this.degust = { bar: false, verres: 0, facture: null, nVu: 0 };
    this.tirage = 0; this.commandes = null; this.tirer(0); // les commandes des dix clients, pour cette partie
    this.merci = false;
    // le déroulé
    this.t = 0; this.horloge = 0; this.jourJ = null; this.occupe = false; this.dit = false;
    this.attelee = false;    // la remorque attelée au tracteur (la veille)
    this.annonce = false;    // Marc a dit que la remorque est prête
    this.materiel = 'aucun'; // charge : sur la remorque ; installation : on l'installe ; installe : dans la cour (le décor
    // des portes ouvertes) ; le lendemain, demonte : sur la remorque, au bord de l'allée ; rendu : à la mairie
    this.rangee = false;     // la veille : la cour rangée (fete.js)
    this.plateaux = 'aucun'; // van : chargés chez Clémence ; buffet : sur le buffet
    this.portable = 'bureau'; // porte : dans les mains ; pose : sur la table de la caisse
    this.ouvert = false;     // les portes ont ouvert (portes.js : ouvrir) ; ferme : 21 h, les visiteurs sont repartis
    this.ferme = false;
    this.releve = false;     // Marc tient la caisse
    this.aLaCaisse = false;  // le joueur à la table de la caisse, l'ordinateur ouvert (main.js : tenirCaisse)
    this.servis = 0; this.servis0 = 0; // les invités servis au bar (servis0 : avant une reprise)
    this.range = false;      // la nuit d'après : le décor rangé, le portable revenu au bureau
    this.saute = false; this.tReleve = 0;
    this.minuteReleve = null; // l'heure où Marc a pris la caisse (ses tickets jusqu'à 21 h : comblerMarc)
    this.rndMarc = null;      // le tirage des clients de Marc (ticketMarc)
    this.reportDit = false; this.decale = false; // la veille : la nuit tombée, la cour pas prête (on le dit) ; le jour J décalé d'un jour (au réveil)
    this.caisseLancee = false; // les clients appelés à la caisse (portes.js : ouvrirCaisse, au premier « Tenir la caisse »)
    this.statsVues = false;    // le supplément : les statistiques regardées (pc.js : signal 'statsVues')
    // la soirée : le temps a sauté (ou n'avait pas à sauter) ; le bal annoncé ; le joueur a dansé (main.js) ; la bulle de Marc
    this.soireeFaite = false; this.balDit = false; this.aDanse = false; this.tMarc = 0;
    this.objAff = null; this.itin = null; this.tItin = 0; this.tObj = 0;
    this.tRappel = 0; this.aideCle = null; this.aideT = -1e9;
    this.livOuverte = false; // les livraisons du jour des invitations ouvertes dans mission.js (ouvrirJour)
    this.livre = false;      // les trois livraisons faites (le château, l'Épicerie du Bourg, la Cave du Pressoir)
    this.jourLivre = null;   // le jour où elles l'ont été
  }

  /* ------------------------------------------------------------ le ciblage (Vitisoft : Clients / contacts) */
  filtrer(id, valeur) { if (this.filtres[id] !== valeur) { this.filtres[id] = valeur; this.selection = null; } }
  // le nombre de contacts que donnent les filtres choisis (affiché dans la recherche, avant de la lancer)
  get compte() {
    let n = P.fichier;
    for (const f of P.filtres) { const o = f.options.find(x => x[0] === this.filtres[f.id]); n *= o ? o[2] : 1; }
    return Math.round(n);
  }
  // les filtres que veut la mission (tous les particuliers de la région) : ce qui manque encore, ou null
  get filtreAttendu() { return P.filtres.find(f => this.filtres[f.id] !== f.voulu) || null; }
  // lancer la recherche : avec les bons filtres, la sélection ; sinon rend le filtre à corriger (son id)
  rechercher() {
    const f = this.filtreAttendu;
    if (f) { this.selection = null; return f.id; }
    this.selection = { ...P.selection };
    this.signal('selection');
    return null;
  }

  /* ------------------------------------------------------------ la campagne */
  // « Créer la campagne » : un clic depuis la sélection ; ouvre Brevo (pc.js)
  ouvrirCampagne() { if (!this.selection) return false; if (!this.campagne.ouverte) { this.campagne.ouverte = true; this.signal('campagne'); } return true; }
  envoyerEmail() { if (!this.campagne.ouverte || this.campagne.email) return false; this.campagne.email = true; this.signal('email'); return true; }
  envoyerSms() { if (!this.campagne.ouverte || this.campagne.sms) return false; this.campagne.sms = true; this.signal('sms'); return true; }
  // le courrier : pour ceux qui n'ont pas d'adresse e-mail (publipostage, étiquettes, routage)
  envoyerCourrier() { if (!this.selection || this.campagne.courrier) return false; this.campagne.courrier = true; this.signal('courrier'); return true; }
  activerRelances() { if (!this.campagne.email || this.campagne.relances) return false; this.campagne.relances = true; this.signal('relances'); return true; }
  get invitationsParties() { const C = this.campagne; return C.email && C.sms && C.courrier && C.relances; }

  /* ------------------------------------------------------------ la caisse */
  // Les commandes de la partie n (le rang de la mission 4 commencée sur cet appareil : demarrer ; gardé dans la
  // sauvegarde : une partie reprise garde ses commandes) : pour chaque client de PORTES.clients, l'une des siennes, au
  // hasard (reproductible : hasard) ; la première partie prend la première de chacun ; deux parties qui se suivent n'ont
  // jamais les mêmes dix commandes. Chaque commande : le client (qui il est) et ce qu'il prend, avec sa remise (remiseDe).
  tirer(n) {
    const variantes = m => { const r = hasard(4111 + m * 7919); return P.clients.map(c => (m ? Math.floor(r() * c.commandes.length) : 0)); };
    const v = variantes(n);
    if (n > 0) { const a = variantes(n - 1); if (v.every((x, k) => x === a[k])) { const k = n % v.length; v[k] = (v[k] + 1) % P.clients[k].commandes.length; } }
    this.tirage = n;
    this.commandes = P.clients.map((c, k) => {
      const cmd = c.commandes[v[k]], du = this.remiseDe(cmd.achats, c);
      return { id: c.id, nom: c.nom, ini: c.ini, coul: c.coul, fem: !!c.fem, nouveau: !!c.nouveau, carte: !!c.carte, club: !!c.club, email: !!c.email, variante: v[k],
        dit: cmd.dit, achats: cmd.achats, paiement: cmd.paiement, percu: cmd.percu || 0, ticket: cmd.ticket, remise: du.taux, motif: du.motif, du };
    });
    return this.commandes;
  }
  // la commande du client de rang k (portes.js : ce qu'il emporte)
  commande(k) { return this.commandes[k] || null; }
  // les bouteilles de vin de lignes [[produit, quantité]] (un coffret de Noël en compte trois)
  bouteilles(lignes) {
    let b = 0;
    for (const [id, q] of lignes) { const p = PRODUITS.get(id); if (p) b += p.famille === 'coffrets' ? 3 * q : VINS.has(p.famille) ? q : 0; }
    return b;
  }
  // La remise due (PORTES.remises : la plus forte de celles qui s'appliquent, jamais cumulées) : { taux, motif, nom,
  // carte, club, b (bouteilles de vin), coffret (un coffret dans la commande) }
  remiseDe(achats, c) {
    const R = P.remises, b = this.bouteilles(achats), ok = { fidelite: !!c.carte, carton: b >= R.carton, club: !!c.club };
    let regle = null;
    for (const x of R.regles) if (ok[x.id] && (!regle || x.taux > regle.taux)) regle = x;
    return { taux: regle ? regle.taux : 0, motif: regle ? regle.id : null, nom: regle ? regle.nom : '', carte: !!c.carte, club: !!c.club, b,
      coffret: achats.some(([id]) => PRODUITS.get(id)?.famille === 'coffrets') };
  }
  // le client au comptoir (sa commande de la partie), une fois arrivé devant la caisse (portes.js : comptoir), ou null
  get clientCaisse() {
    const V = this.j.visiteurs;
    if (!this.caisse.ouverte || this.caisse.i >= P.clients.length || !V || !V.comptoir) return null;
    return this.commandes[this.caisse.i];
  }
  // le sous-total TTC de lignes [[produit, quantité]], en centimes ; le total avec une remise en %, en euros
  sousTotal(lignes) { let c = 0; for (const [id, q] of lignes) if (PRODUITS.has(id)) c += centimes(id) * q; return c; }
  total(lignes, remise = 0) { return Math.round(this.sousTotal(lignes) * (100 - remise) / 100) / 100; }
  // le temps de service (caisse.js, à chaque image, l'ordinateur ouvert sur la caisse) : un client au comptoir
  compterService(dt) { if (this.caisse.i < P.clients.length && this.clientCaisse) this.caisse.temps += dt; }
  // Une erreur que la caisse n'a pas laissé passer, pour le client au comptoir : le jeu a aidé (le bilan la compte, une
  // fois par client et par sorte : produits, quantite, remise, paiement, especes, ticket)
  aideCaisse(sorte) {
    const K = this.caisse, cle = K.i + ':' + sorte;
    if (this.aidesVues.has(cle)) return;
    this.aidesVues.add(cle); K.nAides++; K.aides[sorte] = (K.aides[sorte] || 0) + 1;
  }
  // La facture du client au comptoir : t = { lignes: [[produit, quantité]], remise (%, sur toute la facture), paiement
  // (PORTES.paiements), percu (espèces : ce que le client a donné), ticket ('a4', 'facturette' ou 'mail') }. Rend null (la
  // facture part, le client s'en va : portes.js servi) ou ce que redit le client (PORTES.refus ; l'aide comptée). La caisse
  // (caisse.js) vérifie tout avant : une facture validée ne se modifie plus.
  encaisser(t) {
    const C = this.clientCaisse;
    if (!C) return null;
    const r = this.verifier(C, t);
    if (r) { this.aideCaisse(r[0]); return r[1]; }
    const ticket = this.ticketDe(C, this.j.minutes);
    this.caisse.tickets.push(ticket);
    this.vendre(ticket);
    this.caisse.i++;
    if (this.j.visiteurs) this.j.visiteurs.servi(ticket);
    this.signal('ticket');
    if (this.caisse.i >= P.clients.length) { this.caisse.bilan = this.faireBilan(); this.signal('caisseFinie'); }
    return null;
  }
  // le ticket du client C, servi comme il le demande (encaisser ; partieFin), à l'heure minutes
  ticketDe(C, minutes) {
    const st = this.sousTotal(C.achats) / 100, tot = this.total(C.achats, C.remise);
    return { n: this.caisse.tickets.length + 1, par: 'joueur', client: C.id, nom: C.nom, lignes: C.achats.map(([id, q]) => [id, q]), remise: C.remise, motif: C.motif, sousTotal: st, total: tot,
      paiement: C.paiement, ticket: C.ticket, rendu: C.paiement === 'especes' ? arrondi(C.percu - tot) : 0, minutes,
      fiche: C.nouveau ? 'nouveau' : 'connu', email: C.email || C.ticket === 'mail' }; // (un nouveau donne son adresse pour le ticket par mail)
  }
  // Le HT de lignes [[produit, quantité]] vendues total euros TTC (la remise répartie sur les lignes, comme stats) : chaque
  // produit à son taux de TVA (PORTES.produits : 20 % le vin, 5,5 % le jus de raisin et le confit)
  ht(lignes, total) {
    const brut = lignes.map(([id, q]) => centimes(id) * q), S = brut.reduce((a, x) => a + x, 0) || 1;
    let h = 0;
    lignes.forEach(([id, q], i) => { h += total * 100 * brut[i] / S / (1 + (PRODUITS.get(id).tva ?? 20) / 100); });
    return Math.round(h) / 100;
  }
  // un ticket fait : les ventes du jour (HT, comme celles de la tournée : le HUD)
  vendre(t) { this.j.ventes = arrondi(this.j.ventes + this.ht(t.lignes, t.total)); this.j.hud?.argent(this.j.ventes); }
  // le numéro de la n-ième facture de la caisse (1, 2...) : la série des factures du domaine (les ventes au caveau en sont,
  // textes.js : VITISOFT.anciennes), à la suite des dernières (le jour des invitations : F-2026-0133)
  numero(n) { return 'F-2026-' + String(FACTURE0 + n).padStart(4, '0'); }
  get nMarc() { let n = 0; for (const t of this.caisse.tickets) if (t.par === 'marc') n++; return n; }
  // Un client de Marc (après la relève ; portes.js : serviMarc, ou comblerMarc) : sa commande, l'une de celles de PORTES (des
  // commandes plausibles) ; un client du fichier (ciblé par les invitations) ou nouveau ; un client connu a parfois la carte
  // de fidélité, et souvent une adresse e-mail ; un nouveau prend parfois son ticket par mail (sa fiche se crée) ; la remise
  // d'après les règles du domaine. Un ticket comme les autres (les statistiques, le merci) ; rend le ticket. (minutes, vendre :
  // partieFin, ses tickets faits d'avance, hors des ventes du jour)
  ticketMarc(minutes = this.j.minutes, vendre = true) {
    const K = this.caisse, r = this.rndMarc || (this.rndMarc = hasard(9301 + this.tirage * 7 + K.tickets.length));
    const toutes = P.clients.flatMap(c => c.commandes), cmd = toutes[Math.floor(r() * toutes.length)];
    const fiche = r() < 0.7 ? 'connu' : 'nouveau', carte = fiche === 'connu' && r() < 0.25;
    const ticket = fiche === 'nouveau' ? (r() < 0.6 ? 'mail' : 'facturette') : cmd.ticket;
    const email = ticket === 'mail' || (fiche === 'connu' && r() < 0.65);
    const du = this.remiseDe(cmd.achats, { carte }), tot = this.total(cmd.achats, du.taux);
    const t = { n: K.tickets.length + 1, par: 'marc', client: null, nom: '', lignes: cmd.achats.map(([id, q]) => [id, q]), remise: du.taux, motif: du.motif, sousTotal: this.sousTotal(cmd.achats) / 100, total: tot,
      paiement: cmd.paiement === 'especes' ? 'carte' : cmd.paiement, ticket, rendu: 0, minutes, fiche, email };
    K.tickets.push(t);
    if (vendre) this.vendre(t);
    return t;
  }
  // À la fermeture (ou au réveil, la fête finie) : Marc a tenu la caisse de la relève à 21 h, même quand on ne le regardait
  // pas (loin de la cour, le temps qui saute à la soirée) : un ticket toutes les 25 minutes au moins
  comblerMarc() {
    if (!this.releve || this.jourJ === null) return;
    const debut = this.minuteReleve ?? this.jourJ * 1440 + 11 * 60, attendus = Math.floor(Math.max(0, this.jourJ * 1440 + P.fermeture - debut) / 25);
    for (let k = this.nMarc; k < attendus; k++) this.ticketMarc();
  }
  // ce qui ne va pas dans la saisie t pour le client C : [sorte, ce qu'il redit], ou null ; dans l'ordre de la caisse (les
  // produits et leurs quantités, la remise, le règlement, les espèces, le ticket)
  verifier(C, t) {
    const R = P.refus, voulu = new Map(), saisi = new Map();
    for (const [id, q] of C.achats) voulu.set(id, (voulu.get(id) || 0) + q);
    for (const [id, q] of t.lignes || []) if (q > 0) saisi.set(id, (saisi.get(id) || 0) + q);
    if (!saisi.size) return ['produits', R.vide];
    for (const id of saisi.keys()) if (!voulu.has(id)) return ['produits', R.enTrop(PRODUITS.get(id).nom)];
    for (const [id, q] of voulu) { const n = PRODUITS.get(id).nom; if (!saisi.has(id)) return ['produits', R.manque(n)]; if (saisi.get(id) !== q) return ['quantite', R.quantite(n, q, saisi.get(id))]; }
    if ((t.remise || 0) !== C.remise) return ['remise', R.remise(C.du, t.remise || 0)];
    if (t.paiement !== C.paiement) return ['paiement', R.paiement(PO.caisse.guide.comment[C.paiement] || P.paiements[C.paiement])];
    if (C.paiement === 'especes' && arrondi(t.percu || 0) !== C.percu) return ['especes', R.especes(C.percu)];
    if (t.ticket !== C.ticket) return ['ticket', R.ticket(C.ticket)];
    return null;
  }
  // Après la dixième facture : les chiffres du service, la médaille (PORTES_ORDI.caisse.bilan.seuils : l'or sans aide en
  // 5 minutes au plus, l'argent 2 aides au plus en 8 minutes au plus, sinon le bronze), le meilleur service gardé dans le
  // navigateur (sauvegarde.js : caisse ; d'abord la médaille, puis moins d'aides, puis plus vite ; gardé sous son ancien
  // nom, corrections : les parties d'avant ce lot comptaient des corrections)
  faireBilan() {
    const K = this.caisse, s = this.statsDe(K.tickets.filter(x => x.par !== 'marc')), n = K.nAides, t = Math.round(K.temps), S = PO.caisse.bilan.seuils;
    const medaille = n <= S.or[0] && t <= S.or[1] ? 'or' : n <= S.argent[0] && t <= S.argent[1] ? 'argent' : 'bronze';
    const moi = { medaille, corrections: n, temps: t, ca: s.ca }, X = SAUVE.caisse, m = X.meilleur;
    if (medaille === 'or') succes.gagner('caisseOr');
    const record = !m || RANG[medaille] < RANG[m.medaille] || (medaille === m.medaille && (n < m.corrections || (n === m.corrections && t < m.temps)));
    if (record) { X.meilleur = moi; SAUVE.enregistrerCaisse(X); }
    // (premier : aucun service avant sur cet appareil ; avant : le meilleur d'avant, battu ou pas)
    return { tickets: s.tickets, ca: s.ca, remises: s.remises, aides: n, sortes: { ...K.aides }, temps: t, medaille, record: record && !!m, premier: !m, avant: m, lecon: this.tirage };
  }

  /* ------------------------------------------------------------ la feuille de dégustation du bar, sa facture */
  // Le jour J, un verre servi par le joueur (au bar, à table : portes.js, nServis ; update) : le Clos 2025, une bouteille de
  // plus tous les PORTES.degustation.verres verres (on le dit, elle est notée sur la feuille)
  servirDegust(k) {
    const avant = this.bouteillesClos;
    this.degust.verres += k;
    const apres = this.bouteillesClos;
    if (apres > avant && this.j.hud) this.j.hud.dire(PM.dialogues.bouteille(apres));
  }
  get bouteillesClos() { return Math.max(1, Math.ceil(this.degust.verres / P.degustation.verres)); }
  // la feuille de dégustation : [[produit, bouteilles]] (une de chaque cuvée du tour, ouverte à 10 h ; le Clos 2025 suivant
  // les verres servis), ou [] si le bar n'a pas ouvert
  get bouteillesDegust() { const G = P.degustation; return this.degust.bar ? G.tour.map(id => [id, id === G.vedette ? this.bouteillesClos : 1]) : []; }
  get nBouteilles() { let n = 0; for (const [, q] of this.bouteillesDegust) n += q; return n; }
  // le lendemain, la facture de dégustation reste à faire (au bureau du chai, la caisse de Vitisoft)
  get degustAFaire() { return this.actif && this.etape === 'lendemain' && !this.degust.facture && this.degust.bar; }
  // ce que la caisse doit facturer pour la dégustation (caisse.js : cible), comme la commande d'un client
  get feuille() { return { id: 'degust', degust: true, nom: P.degustation.client, achats: this.bouteillesDegust, remise: 0, paiement: null, ticket: 'a4' }; }
  // La facture de dégustation (caisse.js, le bouton Dégustation, A4) : une seule, toutes les bouteilles de la feuille, au
  // client « Dégustation au domaine », à 0,00 € (un choix du jeu : hors des ventes, ni statistiques ni chiffre d'affaires) ;
  // son numéro à la suite des factures de la caisse. Rend la facture, ou null (pas à faire, ou la saisie ne correspond pas)
  sortirDegustation(lignes) {
    if (!this.degustAFaire) return null;
    const v = new Map(), s = new Map();
    for (const [id, q] of this.bouteillesDegust) v.set(id, q);
    for (const [id, q] of lignes) s.set(id, (s.get(id) || 0) + q);
    if (v.size !== s.size) return null;
    for (const [id, q] of v) if (s.get(id) !== q) return null;
    const f = { n: this.caisse.tickets.length + 1, lignes: this.bouteillesDegust.map(l => l.slice()), minutes: this.j.minutes };
    this.degust.facture = f;
    this.signal('degust');
    return f;
  }

  /* ------------------------------------------------------------ les statistiques, le merci */
  // Les chiffres des tickets faits (ceux du joueur et ceux de Marc), une vue indépendante du moment où on la regarde (pc.js,
  // Analyse > Statistiques) : tickets (dont ceux de Marc), chiffre d'affaires, panier moyen, remises accordées (montant,
  // nombre de tickets remisés), bouteilles de vin (un coffret en compte trois), ventes par famille (après remise : la remise
  // d'un ticket répartie sur ses lignes au centime, leur somme fait le chiffre d'affaires) ; clients ciblés venus acheter
  // (du fichier : les invitations sont allées à tous les particuliers de la région), nouvelles fiches (un nouveau, son
  // ticket par mail) ; destinataires du merci (une adresse e-mail) ; la campagne. Rien d'autre que les tickets : ni
  // visiteurs ni invités comptés (aucune source ne dit que Vitisoft les compte).
  get stats() { return this.statsDe(this.caisse.tickets); }
  statsDe(T) {
    const parFamille = {};
    let ca = 0, remises = 0, nRemises = 0, bouteilles = 0;
    for (const t of T) {
      const L = t.lignes, brut = L.map(([id, q]) => centimes(id) * q), S = brut.reduce((a, x) => a + x, 0), tot = Math.round(t.total * 100), rem = S - tot;
      ca += tot; if (rem > 0) { remises += rem; nRemises++; }
      let reste = rem;
      L.forEach(([id, q], i) => {
        const p = PRODUITS.get(id), k = parFamille[p.famille] || (parFamille[p.famille] = { q: 0, ca: 0, c: 0 });
        const part = i === L.length - 1 ? reste : Math.round(rem * brut[i] / (S || 1));
        reste -= part; k.q += q; k.c += brut[i] - part; k.ca = k.c / 100;
      });
      bouteilles += this.bouteilles(L);
    }
    ca /= 100; remises /= 100;
    // (un ticket d'une vieille partie : sa fiche et son adresse e-mail d'après son client)
    const def = t => P.clients.find(c => c.id === t.client), fiche = t => t.fiche || (def(t)?.nouveau ? 'nouveau' : 'connu');
    const mail = t => t.email ?? (!!def(t)?.email || t.ticket === 'mail');
    const B = P.bilan, marc = T.filter(t => t.par === 'marc').length;
    return { tickets: T.length, marc, ca, panier: T.length ? arrondi(ca / T.length) : 0, remises, nRemises, bouteilles, parFamille,
      cibles: T.filter(t => fiche(t) === 'connu').length, fiches: T.filter(t => fiche(t) === 'nouveau' && t.ticket === 'mail').length,
      ouvertures: B.ouvertures, clics: B.clics, envoyes: { ...P.selection }, destinataires: T.filter(mail).length };
  }
  envoyerMerci() { if (this.merci) return false; this.merci = true; this.signal('merci'); return true; }

  /* ------------------------------------------------------------ le déroulé */
  // une action réussie (nom : 'selection', 'campagne', 'email', 'sms', 'courrier', 'relances', 'ticket', 'caisseFinie',
  // 'statsVues', 'merci', 'degust') : une bannière, ce qu'on se dit, l'étape d'après
  signal(nom) {
    const j = this.j, hud = j.hud, B = PM.bannieres, D = PM.dialogues;
    if (!hud) return;
    if (nom === 'selection') { son.jouer('succes'); hud.banniere(...B.selection(P.selection), 3); hud.dire(D.selection(P.selection)); }
    else if (nom === 'campagne') hud.dire(D.campagne);
    else if (nom === 'email' || nom === 'sms' || nom === 'courrier' || nom === 'relances') { son.jouer('envoye'); hud.banniere(...B[nom], 3); hud.dire(D[nom]); }
    else if (nom === 'ticket') hud.banniere(...B.ticket(this.caisse.i, P.clients.length), 2.2); // (le son : la caisse, caisse.js)
    else if (nom === 'caisseFinie') { this.aller('releve'); this.tReleve = 1.8; hud.banniere(...B.caisseFinie, 3); }
    else if (nom === 'statsVues') this.statsVues = true; // (pc.js : les statistiques des portes ouvertes regardées)
    else if (nom === 'merci') { son.jouer('envoye'); hud.banniere(...B.merci(this.stats.destinataires), 3); hud.dire(D.merci); this.boucler(); }
    else if (nom === 'degust') { const n = this.nBouteilles; son.jouer('succes'); hud.banniere(...B.degust(n), 3); hud.dire(D.degust(n)); this.boucler(); }
    this.recaler();
    this.itin = null; this.tObj = 0;
  }
  get M() { return this.j.portesMonde; } // (main.js : ce qui se voit, les gestes, Marc)
  get V() { return this.j.visiteurs; }   // (portes.js : les visiteurs)
  get date() { return dateJeu(jourDe(this.j.minutes)); }
  // le jour des portes ouvertes (outils.js : jourDe) et sa date, que disent les invitations (pc.js : Brevo, le courrier) :
  // une semaine et un jour après celui des invitations ; reporté si la veille a pris plus d'une journée
  get jourPrevu() { return this.jourJ ?? jourDe(this.j.minutes) + P.semaine + 1; }
  get dateJ() { return dateJeu(this.jourPrevu); }
  get tot() { return heureDe(this.j.minutes) < HORAIRES.commerce[0]; }
  ouvertA(id) { return ouvert(this.j.minutes, METIER[id]); }
  get enTracteur() { return this.j.auVolant && this.j.veh.genre === 'tracteur'; }
  get enVan() { return this.j.auVolant && this.j.veh.genre === 'van'; }
  get porte() { return this.portable === 'porte'; } // le portable dans les mains
  // Clémence est devant son restaurant dès 7 h, le jour J, tant qu'on n'a pas pris ses plateaux (restaurateurs.js)
  get attendTraiteur() { return this.actif && this.etape === 'traiteur' && this.plateaux === 'aucun'; }
  // le portable n'est plus sur le bureau du chai (on ne s'y assoit plus : main.js), dès qu'il faut le prendre, le jour J
  get portableAilleurs() { return this.actif && !this.range && (this.portable !== 'bureau' || this.etape === 'portable' || this.etape === 'traiteur'); }
  // L'appli que l'ordinateur ouvre (main.js : jeu.appliPC, tenirCaisse ; pc.js : son icône mise en évidence) : Vitisoft
  // pour le ciblage, créer la campagne, le courrier, les statistiques ; Brevo pour l'email et le SMS, les relances ; la
  // caisse le jour J ; null hors de la mission (l'ordinateur décide)
  get appli() {
    const e = this.etape;
    if (!this.actif) return null;
    if (e === 'message' || e === 'ciblage' || e === 'courrier' || (e === 'lendemain' && !this.merci)) return 'vitisoft';
    if (e === 'campagne') return this.campagne.ouverte ? 'brevo' : 'vitisoft';
    if (e === 'relances') return 'brevo';
    if (e === 'caisse') return 'caisse';
    return null;
  }

  // les statistiques des portes ouvertes : prêtes le lendemain matin (pc.js : avant, Vitisoft dit qu'on les regardera
  // demain) ; à regarder, puis le merci (pc.js : aFaire, le pense-bête)
  get statsPretes() { return this.range || this.etape === 'lendemain'; }
  get statsAFaire() { return this.actif && this.etape === 'lendemain' && !this.merci; }
  get F() { return this.M && this.M.fete; } // (fete.js : le parvis rangé, l'installation)

  // au réveil, le lendemain de l'habillage (main.js : dormir), ou lancée depuis l'accueil
  demarrer() {
    this.actif = true; this.jourJ = jourDe(this.j.minutes) + P.semaine + 1; this.dit = false; this.rangee = false;
    // les commandes de la caisse : d'après le rang de cette partie sur l'appareil (sauvegarde.js), le suivant pour la prochaine
    const X = SAUVE.caisse; this.tirer(X.parties || 0); X.parties = (X.parties || 0) + 1; SAUVE.enregistrerCaisse(X);
    this.aller('message');
    this.j.hud.vider(); this.j.hud.banniere(...PM.bannieres.titre(this.date), 4.5);
  }
  // La caisse rejouée seule (Teddy, 28/11/2026 : « que le joueur aime recommencer la mission et utiliser la caisse de
  // Vitisoft » ; l'app Missions, l'accueil, une fois la mission gagnée) : une partie faite au jour J, 10 h, comme si tout
  // avait tenu (le jour des invitations le lendemain de l'habillage, main.js : lancer('portes') ; la campagne partie, les
  // livraisons faites, la cour installée, les plateaux au buffet, le portable sur la table de la caisse), la caisse ouverte,
  // de nouvelles commandes (le rang suivant sur l'appareil : tirer). main.js la reprend comme une partie enregistrée
  // (reprendrePartie). Après le dixième ticket, la suite : Marc, la dégustation, la soirée. Rend { minutes, etat }.
  partieCaisse() {
    const X = SAUVE.caisse, n = X.parties || 0; X.parties = n + 1; SAUVE.enregistrerCaisse(X);
    const jA = 3, jJ = jA + P.semaine + 1, filtres = {};
    for (const f of P.filtres) filtres[f.id] = f.voulu;
    const etat = { filtres, selection: true, campagne: { ouverte: true, email: true, sms: true, courrier: true, relances: true },
      caisse: { ouverte: true, i: 0, tickets: [], tirage: n, aides: {}, nAides: 0, temps: 0 }, merci: false, degust: { bar: false, verres: 0, facture: null },
      etape: 'caisse', jourJ: jJ, materiel: 'installe', plateaux: 'buffet', portable: 'pose', ouvert: false, ferme: false, releve: false, servis: 0,
      range: false, annonce: false, rangee: true, livre: true, jl: jA, liv: null };
    return { minutes: jJ * 1440 + P.ouverture, etat };
  }
  // Le jeu fini (sauvegarde.js : ESSAI, les adresses ?fin et ?fin=tout ; main.js : finDuJeu) : une partie où tout a tenu,
  // bouclée (libre), au matin du lundi d'après les portes ouvertes, 8 h (un jour ouvré : la mairie et la tonnellerie
  // ouvertes). Le jour des invitations le lendemain de l'habillage (le vendredi 11) : la campagne partie, les trois livraisons
  // faites ; le jour J (le samedi 19) : les dix clients servis à la caisse sans aide, de 10 h à 11 h (les commandes de la
  // première partie : tirer(0)), Marc à la caisse de 11 h à 21 h (un ticket toutes les 25 minutes, comme comblerMarc), cinq
  // invités servis au bar ; le dimanche, le matériel rendu à la mairie, le merci parti, la dégustation facturée. Faite ici
  // comme en jouant, puis rendue par instantane (la forme d'une partie enregistrée, celle d'une mission 4 jouée jusqu'au
  // bout : banc fin) ; main.js la reprend comme une partie enregistrée. Rend { minutes, etat }.
  partieFin() {
    const jA = 3, jJ = jA + P.semaine + 1, K = this.caisse, ouv = jJ * 1440 + P.ouverture, D = this.degust;
    for (const f of P.filtres) this.filtres[f.id] = f.voulu;
    this.selection = { ...P.selection };
    Object.assign(this.campagne, { ouverte: true, email: true, sms: true, courrier: true, relances: true });
    this.livre = true; this.jourLivre = jA; this.jourJ = jJ;
    this.tirer(0); this.rndMarc = null; this.aidesVues.clear();
    Object.assign(K, { ouverte: true, i: 0, tickets: [], aides: {}, nAides: 0, temps: 0, bilan: null });
    for (const C of this.commandes) { K.tickets.push(this.ticketDe(C, ouv + 2 + 5 * K.i)); K.i++; }
    this.releve = true; this.minuteReleve = ouv + 60;
    for (let t = this.minuteReleve + 25; t <= jJ * 1440 + P.fermeture; t += 25) this.ticketMarc(t, false);
    this.servis = 5; D.bar = true; D.verres = 5;
    D.facture = { n: K.tickets.length + 1, lignes: this.bouteillesDegust.map(l => l.slice()), minutes: (jJ + 1) * 1440 + 10 * 60 + 20 };
    this.merci = true; this.statsVues = true;
    Object.assign(this, { materiel: 'rendu', plateaux: 'buffet', portable: 'pose', ouvert: true, ferme: true, range: true, annonce: true, rangee: false });
    this.aller('libre');
    return { minutes: (jJ + 2) * 1440 + 8 * 60, etat: this.instantane() };
  }
  aller(e) { this.etape = e; this.t = 0; this.itin = null; this.tObj = 0; }
  // le jour des invitations : l'étape d'après ce qui est fait (l'ordinateur peut prendre un autre ordre)
  recaler() {
    if (!JOUR_A.includes(this.etape) || this.etape === 'message') return;
    const C = this.campagne, avant = this.etape;
    const e = !C.ouverte && !this.selection ? 'ciblage' : !(C.email && C.sms) ? 'campagne' : !C.courrier ? 'courrier' : !C.relances ? 'relances' : !this.livre ? 'livraisons' : 'semaine';
    if (e === avant) return;
    this.aller(e);
    // (la campagne partie : les livraisons du jour ; le bureau avertit un instant plus tard, update)
    if (e === 'livraisons') this.j.hud.dire(JX.dialogues.campagne);
    if (e === 'semaine' && !this.livre) this.j.hud.dire(PM.dialogues.semaine);
  }
  /* ------------------------------------------------------------ les livraisons du jour des invitations (journees.js)
     La campagne partie, le bureau avertit (la notification, le téléphone vibre) : le château a signé une commande, à
     livrer aujourd'hui, avec celle de l'Épicerie du Bourg et la Cave du Pressoir à rappeler. Trois livraisons avant
     d'aller dormir : mission.js les mène comme la tournée (ouvrirJour : le bureau, la palette du chai, le chargement, la
     tournée, le bon de livraison ; la nuit, les clients fermés, ça reprend le matin) ; ici, on lit son objectif, sa balise,
     son itinéraire, le véhicule qu'il faut. Au château, les flyers et l'affiche (main.js : jeu.livraisonsMonde). Tout
     livré : la semaine. */
  ouvrirLivraisons(annoncer = true) {
    const j = this.j, m = j.mission, W = j.livraisonsMonde;
    this.livOuverte = true;
    m.ouvrirJour(j.journees.livraisons({ apres: (c, fini) => !!W && W.apres(c, fini), fin: () => this.finLivraisons() }));
    if (W) W.ouvrir();
    if (!annoncer) return;
    m.notifier(JX.notifs.chateau(m.client('chateau')));
    j.hud.dire(JX.dialogues.chateau);
    this.itin = null; this.tObj = 0;
  }
  finLivraisons() {
    const j = this.j;
    this.livre = true; this.jourLivre = jourDe(j.minutes); // (le jour où tout est livré : Ma journée, les jours d'après)
    son.jouer('succes'); j.hud.banniere(...JX.bannieres.fin, 3.5); j.hud.dire(JX.dialogues.fin);
    this.recaler();
  }
  // (essais : les trois livraisons faites d'un coup, l'affiche et les flyers au château)
  livrerTout() {
    const m = this.j.mission;
    if (this.etape !== 'livraisons') return;
    if (!this.livOuverte) this.ouvrirLivraisons(false);
    for (const c of m.clients) { c.statut = 'livree'; c.cartons = c.demande; }
    if (this.j.livraisonsMonde) this.j.livraisonsMonde.voir();
    const fin = m.jour && m.jour.fin; m.fermerJour(); if (fin) fin();
  }
  // Une nuit passe (main.js : dormir, derrière le fondu au noir, l'heure déjà au matin). Rend ce qui commence au réveil :
  // 'veille' (une semaine a passé), 'jourJ', 'reprise' (le jour J pas fini : les portes ouvertes reprennent aujourd'hui),
  // 'lendemain' (le lendemain des portes ouvertes : le décor rangé, le parvis revenu, le matériel à rendre), ou null.
  nuitPassee() {
    if (!this.actif) return null;
    const jour = jourDe(this.j.minutes), e = this.etape;
    // (les livraisons pas finies : elles reprennent ce matin, le bureau dit ce qui reste ; pas de semaine qui passe)
    if (e === 'livraisons') { if (this.livOuverte) this.j.mission.reveil(); return null; }
    if (e === 'semaine') { if (jour >= this.jourJ) this.jourJ = jour + 1; this.veille(); return 'veille'; }
    if (e === 'materiel' && this.materiel === 'installe') { this.jourJ = jour; this.jourDeFete(); return 'jourJ'; }
    if (e === 'materiel') { if (jour >= this.jourJ) { this.jourJ = jour + 1; this.decale = true; } this.reportDit = false; return null; }
    if (JOUR_J.includes(e)) {
      if (this.ouvert && this.V) this.V.fermer();
      this.jourJ = jour; this.ouvert = false; this.ferme = false; this.dit = true; this.caisseLancee = false;
      if (e === 'releve') { this.releve = true; this.aller('degustation'); }
      return 'reprise';
    }
    // (le soir du jour J, ou une vieille partie : le supplément 'stats', ou 'libre' le jour J)
    if ((APRES.includes(e) || e === 'stats') && e !== 'lendemain' && jour > this.jourJ && !this.range) {
      this.range = true; this.rangee = false;
      if (!this.ferme) this.comblerMarc(); // (Marc a tenu la caisse jusqu'à 21 h)
      if (this.ouvert && !this.ferme && this.V) this.V.fermer();
      this.ferme = true; this.aLaCaisse = false;
      this.lendemain();
      return 'lendemain';
    }
    return null;
  }
  // au réveil, le lendemain des portes ouvertes : le matériel démonté sur la remorque, Marc à côté (main.js)
  lendemain() {
    this.materiel = this.materiel === 'rendu' ? 'rendu' : 'demonte'; this.attelee = false; this.annonce = false; this.dit = false;
    this.aller('lendemain');
    this.j.hud.vider(); this.j.hud.banniere(...PM.bannieres.lendemain(this.date), 4);
  }
  // le lendemain, tout fait (le matériel rendu, le merci parti, la dégustation sortie) : les portes ouvertes sont bouclées
  boucler() {
    if (this.etape !== 'lendemain' || this.materiel !== 'rendu' || !this.merci || this.degustAFaire) return;
    this.aller('libre');
    son.jouer('succes'); this.j.hud.banniere(...PM.bannieres.boucle, 4); this.j.hud.dire(PM.dialogues.boucle);
  }
  // au réveil, une semaine plus tard : la veille ; Marc a sorti la remorque, le matériel attend sur la place (main.js)
  veille() {
    this.materiel = 'aucun'; this.attelee = false; this.annonce = false; this.dit = false; this.rangee = false;
    this.aller('materiel');
    this.j.hud.vider(); this.j.hud.banniere(...PM.bannieres.semaine(this.date), 4);
  }
  // au réveil le jour J
  jourDeFete() {
    this.dit = false; this.ouvert = false; this.ferme = false;
    this.aller('traiteur');
    this.j.hud.vider(); this.j.hud.banniere(...PM.bannieres.jourJ(this.date), 4);
  }
  // Rentrer dormir (main.js : devant la porte de la maison) : pas pendant la fête (le jour J, jusqu'à 21 h) ; la veille,
  // pas tant qu'il fait jour et que la cour n'est pas prête. Rend ce qu'on se dit, ou null (on peut dormir)
  get refusDormir() {
    if (!this.actif) return null;
    const m = this.j.minutes, h = heureDe(m), e = this.etape;
    // (31/12/2026) la soirée ne retient plus jusqu'à 21 h : le bal commencé, on peut aller dormir dès qu'on a dansé, ou
    // quarante minutes de jeu après les guirlandes (nuitPassee ferme la fête derrière le fondu : Marc a tenu la caisse)
    if (e === 'soiree' && this.litLibre) return null;
    if (this.jourJ !== null && !this.range && jourDe(m) === this.jourJ && h < P.fermeture && (JOUR_J.includes(e) || APRES.includes(e))) return PM.dialogues.pasDormir;
    if (e === 'materiel' && this.materiel !== 'installe' && h >= 7 * 60 && h < P.soiree) return PM.dialogues.pasDormirVeille;
    return null;
  }
  // la soirée : le bal a commencé (portes.js : soiree) et l'on a dansé, ou il dure depuis quarante minutes de jeu
  get litLibre() { return !!(this.V && this.V.soiree) && (this.aDanse || heureDe(this.j.minutes) >= P.soiree + 40); }
  // l'annonce du jour pas encore dite (main.js : guider ne dit pas encore quel véhicule prendre)
  get attendAnnonce() { return this.actif && !this.dit && ['message', 'materiel', 'lendemain', 'traiteur', 'portable'].includes(this.etape); }
  aider(lignes, cle) {
    if (!lignes || this.tRappel > 0 || (cle === this.aideCle && this.horloge - this.aideT < 25)) return;
    this.j.hud.dire(lignes); this.tRappel = RAPPEL; this.aideCle = cle; this.aideT = this.horloge;
  }

  // La nuit : ce qui attend quelqu'un de fermé (Marc pour atteler, la mairie, Clémence) : la clé de l'objectif
  // (PORTES_MISSION.objectifs.nuit), la balise sur la maison ; sinon null
  get nuit() {
    if (this.occupe) return null;
    if (this.etape === 'lendemain' && this.materiel === 'demonte' && this.merci) return !this.attelee ? (this.ouvertA('salarie') ? null : 'rendreMarc') : (this.ouvertA('mairie') ? null : 'rendreMairie');
    // (le jour J pas fini, les visiteurs partis à la fermeture : les portes ouvertes reprennent demain)
    const min = this.j.minutes;
    if (JOUR_J.includes(this.etape) && this.jourJ !== null && (jourDe(min) > this.jourJ || (jourDe(min) === this.jourJ && heureDe(min) >= P.fermeture))) return 'portes';
    if (this.etape === 'materiel' && this.materiel === 'aucun') return !this.attelee ? (this.ouvertA('salarie') ? null : 'marc') : (this.ouvertA('mairie') ? null : 'mairie');
    if (this.etape === 'traiteur' && this.plateaux === 'aucun' && !this.porte) return this.ouvertA('traiteur') ? null : jourDe(min) === this.jourJ && heureDe(min) >= 7 * 60 && heureDe(min) < P.fermeture ? 'traiteurFete' : 'traiteur';
    return null;
  }
  // La prochaine destination ; rien quand on y est (au bureau, à la caisse) ou qu'il n'y a qu'à attendre
  get prochain() {
    const j = this.j, L = j.lieux, P4 = L.portesOuvertes, e = this.etape;
    if (this.occupe || e === 'avant') return null;
    // (les livraisons : la balise de mission.js, le chai, un client, la maison la nuit)
    // (d'abord l'appel de la cave, dans Le bureau : pas de balise d'ici là)
    if (e === 'livraisons') { const m = j.mission, c = this.livOuverte && !j.journees.bureauDabord(m) ? m.cible : null; return c ? { lieu: c, nom: m.nomCible } : null; }
    if (this.nuit) return { lieu: L.maison, nom: 'Maison' };
    if (e === 'semaine') return { lieu: L.maison, nom: 'Maison' };
    if (JOUR_A.includes(e)) return j.dedans === 'bureau' || j.pc.ouvert ? null : { lieu: L.pc, nom: 'Bureau du chai' };
    if (e === 'materiel') {
      if (this.materiel === 'installe') return { lieu: L.maison, nom: 'Maison' };
      if (this.materiel === 'installation' || !this.rangee) return this.F ? this.F.prochain : null; // (fete.js : où porter, où prendre)
      if (this.materiel === 'charge') return { lieu: COUR4, nom: 'La cour' };
      if (!this.attelee) return { lieu: j.remorque.approche, nom: 'Remorque' };
      return { lieu: P4.mairie, nom: 'Mairie' };
    }
    if (e === 'traiteur' || e === 'portable') {
      if (this.porte) return { lieu: P4.caisse, nom: 'La caisse' };
      if (this.plateaux === 'aucun') return { lieu: P4.chezClemence, nom: 'La Table de Clémence' };
      if (this.plateaux === 'van') return { lieu: P4.livraison, nom: 'Le buffet' };
      if (this.portable === 'bureau') return j.dedans === 'bureau' ? null : { lieu: L.pc, nom: 'Bureau du chai' };
      return null;
    }
    if (e === 'caisse') return this.aLaCaisse ? null : { lieu: P4.caisse, nom: 'La caisse' };
    if (e === 'degustation') return { lieu: P4.bar, nom: 'Bar de dégustation' };
    // le lendemain : la mairie (la remorque attelée), la remorque (en tracteur), le bureau du chai (les statistiques)
    if (e === 'lendemain') {
      const rendu = this.materiel === 'rendu';
      if (!rendu && this.attelee) return { lieu: P4.mairie, nom: 'Mairie' };
      if (!rendu && this.enTracteur) return { lieu: j.remorque.approche, nom: 'Remorque' };
      if (!this.merci || this.degustAFaire) return j.dedans === 'bureau' || j.pc.ouvert ? null : { lieu: L.pc, nom: 'Bureau du chai' };
      if (!rendu) return { lieu: j.remorque.approche, nom: 'Remorque' };
    }
    // la soirée : la piste de danse, tant qu'on n'y a pas dansé ; les invités partis, la maison
    if (e === 'soiree') {
      if (this.ferme) return { lieu: L.maison, nom: 'Maison' };
      if (this.V && this.V.soiree && !this.aDanse && P4.piste) return { lieu: P4.piste, nom: 'La piste de danse' };
    }
    // bouclées : la suite commence au réveil (main.js : dormir, la mission 5), la balise sur la maison (31/12/2026)
    if (e === 'libre' && j.vrac && j.vrac.etape === 'avant') return { lieu: L.maison, nom: 'Maison' };
    return null;
  }
  get cible() { const p = this.prochain; return p ? p.lieu : null; }
  get nomCible() { const p = this.prochain; return p ? p.nom : ''; }
  // l'itinéraire jusqu'à la balise, refait si l'on s'en écarte (ou si la balise a bougé)
  get route() {
    if (this.etape === 'livraisons') return this.cible ? this.j.mission.route : null; // (mission.js : vers le chai, par la cour)
    const c = this.cible;
    if (!c) return null;
    const j = this.j, o = j.auVolant ? j.tr.pos : j.joueur.pos;
    if (!this.itin || this.itin.c !== c || Math.hypot(this.itin.x - c.x, this.itin.z - c.z) > 3) this.itin = { c, x: c.x, z: c.z, pts: j.reseau.itineraire(o, c) };
    return this.itin.pts;
  }
  // Le véhicule qu'il faut (main.js : guider) : le tracteur pour la remorque, le van pour les plateaux du traiteur
  get vehiculeVoulu() {
    if (!this.actif || this.occupe || this.nuit || this.porte) return null;
    if (this.etape === 'livraisons') return this.livOuverte && !this.j.journees.bureauDabord(this.j.mission) ? this.j.mission.vehiculeVoulu : null; // (charger : le van ou le tracteur ; livrer : celui des cartons)
    if (this.etape === 'materiel' && this.materiel === 'aucun' && !this.attelee && this.rangee) return { v: 'tracteur', raison: 'materiel' };
    if (this.etape === 'lendemain' && this.materiel === 'demonte' && !this.attelee && this.merci && !this.degustAFaire) return { v: 'tracteur', raison: 'materiel' }; // (le bureau d'abord : la balise y est)
    if (this.etape === 'traiteur' || this.etape === 'portable') {
      if (this.plateaux === 'aucun') return { v: 'van', raison: 'traiteur' };
      if (this.plateaux === 'van') return { v: 'van', raison: 'cartons' };
    }
    return null;
  }

  // L'objectif affiché, d'après où en est la mission
  get objectif() {
    const e = this.etape, O = PM.objectifs, C = this.campagne, j = this.j, n = P.clients.length;
    if (e === 'avant') return null;
    if (e === 'message') return O.message;
    if (e === 'ciblage') return j.dedans === 'bureau' || j.pc.ouvert ? O.ciblage : O.message;
    if (e === 'campagne') return !C.ouverte ? O.campagne : C.email && !C.sms ? O.campagneSms : C.sms && !C.email ? O.campagneEmail : O.campagne;
    if (e === 'courrier') return this.selection ? O.courrier : O.courrierRecherche;
    if (e === 'relances') return O.relances;
    if (e === 'livraisons') return this.livOuverte ? j.mission.objectif : JX.objectifs.attente;
    if (e === 'semaine') return O.semaine;
    const nuit = this.nuit;
    if (nuit) return O.nuit[nuit];
    if (e === 'materiel') {
      const F = this.F;
      if (this.materiel === 'installe') return O.installe;
      if (this.materiel === 'installation') { if (F && F.tient) return O.poserTable(F.tient.k === 'caisse'); const n = F && F.installation ? F.installation.j.length : 0; return this.occupe ? O.cour : n < 3 ? O.installer(n) : O.marcInstalle; }
      if (!this.rangee) { if (F && F.roule) return O.rouler(F.roule.k); const n = F ? F.nRanges : 0; return n < 3 ? O.ranger(n) : O.marcRange; }
      if (this.materiel === 'charge') return O.cour;
      if (this.attelee) return this.occupe ? O.chargement : O.mairie;
      return this.enTracteur ? O.atteler : O.tracteur;
    }
    if (e === 'traiteur' || e === 'portable') {
      if (this.porte) return O.poser;
      if (this.plateaux === 'aucun') return this.enVan ? O.traiteur : O.van;
      if (this.plateaux === 'van') return O.buffet;
      if (this.portable === 'bureau') return O.portable;
      return O.attente;
    }
    if (e === 'caisse') return this.aLaCaisse ? O.caisse(this.caisse.i, n) : O.tenir(this.caisse.i, n);
    if (e === 'releve') return j.pc.ouvert && j.pc.caisse.attendBilan ? O.bilan : O.releve; // (le bilan du service à l'écran)
    if (e === 'degustation') return O.degustation(Math.min(SERVIS, this.servis), SERVIS);
    if (e === 'fin' || e === 'stats') return O.fin;
    if (e === 'soiree') return this.ferme ? O.soireeFin : !(this.V && this.V.soiree) ? O.soireeAvant : this.aDanse ? O.soiree : this.litLibre ? O.soireeLit : O.soireeDanse;
    if (e === 'lendemain') {
      const rendu = this.materiel === 'rendu';
      if (!rendu && this.attelee) return this.occupe ? O.dechargement : O.rendreMairie;
      if (!rendu && this.enTracteur) return O.atteler;
      // (au bureau : les statistiques, le merci, la facture de dégustation, dans cet ordre guidé ; dehors, tout est dit)
      const bureau = j.dedans === 'bureau' || j.pc.ouvert, deg = this.degustAFaire;
      if (!this.merci || deg) {
        if (!rendu && !bureau) return O.lendemain;
        if (!this.merci) return this.statsVues ? O.merciLendemain : O.statsLendemain;
        return O.degustLendemain;
      }
      return O.rendreTracteur;
    }
    return O.libre;
  }

  update(dt) {
    const j = this.j, hud = j.hud, e0 = this.etape;
    if (!this.actif || e0 === 'avant') return;
    this.t += dt; this.horloge += dt;
    this.tRappel = Math.max(0, this.tRappel - dt);
    if (this.itin && (this.tItin -= dt) <= 0) {
      this.tItin = 0.5;
      const o = j.auVolant ? j.tr.pos : j.joueur.pos;
      if (ecart(this.itin.pts, o) > 25) this.itin = null;
    }
    const V = this.V;
    if (V) this.servis = this.servis0 + (V.nServis || 0);
    // la feuille de dégustation : les verres servis le jour J (nServis repart de zéro à la relève, portes.js)
    if (V) {
      const n = V.nServis || 0, D = this.degust;
      if (n > D.nVu && this.jourJ !== null && !this.range && jourDe(j.minutes) === this.jourJ) this.servirDegust(n - D.nVu);
      D.nVu = n;
    }
    // le jour J : à 10 h, les visiteurs arrivent ; à 18 h, la mission gagnée, ils repartent (pas finie, la fête continue)
    if (this.jourJ !== null && !this.range && jourDe(j.minutes) === this.jourJ && (JOUR_J.includes(e0) || APRES.includes(e0))) {
      const h = heureDe(j.minutes);
      if (!this.ouvert && !this.ferme && h >= P.ouverture && h < P.fermeture && !this.saute) this.ouvrirPortes();
      if (this.ouvert && !this.ferme && h >= P.fermeture && APRES.includes(e0)) {
        this.ferme = true; this.comblerMarc(); V?.fermer(); this.itin = null;
        hud.banniere(...PM.bannieres.fermeture, 3); hud.dire(this.releve ? [...PM.dialogues.fermeture, ...PM.dialogues.marcFerme] : PM.dialogues.fermeture);
      }
    }
    switch (e0) {
      case 'message':
        if (this.t > 1.2 && !this.dit) { this.dit = true; hud.dire(PM.dialogues.reveil(this.date, this.dateJ)); }
        if (this.t > 4) { this.etape = 'ciblage'; this.t = 0; this.recaler(); }
        break;
      // la campagne partie, le bureau avertit (la bannière des relances a eu le temps de s'afficher) ; puis mission.js mène
      case 'livraisons':
        if (!this.livOuverte) { if (this.t > 3.2) this.ouvrirLivraisons(); }
        else j.mission.update(dt);
        break;
      case 'materiel':
        if (this.t > 1.2 && !this.dit) { this.dit = true; hud.dire(this.rangee ? PM.dialogues.veille(this.date) : [...PM.dialogues.veille(this.date), ...PM.dialogues.marcRange]); }
        // (la veille passée en dormant, la cour pas prête : le jour J décalé, on le dit ; la nuit tombée, la cour toujours pas
        // prête : dormir le décalerait, on le dit)
        if (this.decale && this.t > 1.5) { this.decale = false; hud.dire(PM.dialogues.decale(this.dateJ)); }
        if (!this.reportDit && this.materiel !== 'installe' && heureDe(j.minutes) >= P.soiree && jourDe(j.minutes) === this.jourJ - 1) { this.reportDit = true; hud.dire(PM.dialogues.report); }
        this.veilleSur();
        break;
      case 'lendemain':
        if (this.t > 1.2 && !this.dit) { this.dit = true; hud.dire(PM.dialogues.lendemain(this.date)); }
        this.lendemainSur();
        break;
      case 'traiteur': case 'portable':
        if (this.t > 1.2 && !this.dit) { this.dit = true; hud.dire(PM.dialogues.jourJ(this.date)); }
        this.jourSur();
        break;
      case 'releve': this.releveSur(dt); break;
      case 'degustation': if (this.servis >= SERVIS && !this.occupe && !j.gestes.actif) this.finir(); break;
      case 'fin': if (this.t > 5) { this.aller('soiree'); j.finMission4(); } break;
      case 'soiree': this.soireeSur(dt); break;
    }
    // l'objectif : dix fois par seconde (il fabrique des textes), tout de suite après un changement d'étape
    if ((this.tObj -= dt) <= 0 || this.etape !== e0) {
      this.tObj = 0.1;
      const o = this.objectif;
      if (o && o !== this.objAff) { this.objAff = o; hud.objectif(o); }
    }
  }
  // 10 h : les portes ouvrent (portes.js : les visiteurs arrivent ; plus tard dans la journée, une partie reprise ou le
  // portable posé en retard, la cour déjà pleine : ouvrir(true))
  ouvrirPortes(dire = true) {
    this.ouvert = true; this.V?.ouvrir(heureDe(this.j.minutes) > P.ouverture + 5);
    this.degust.bar = true; // (le bar de dégustation ouvre avec les portes : une bouteille de chaque cuvée, notée)
    son.jouer('succes'); this.j.hud.banniere(...PM.bannieres.ouverture, 3);
    if (dire) this.j.hud.dire(PM.dialogues.ouverture);
  }

  // La veille, dehors : Marc, à côté de la remorque, dit qu'elle est prête ; en tracteur devant le timon, il attelle ; à
  // la mairie, l'agent municipal charge le matériel ; dans la cour, on l'installe. Arrêté trop tôt, on entend ce qui manque.
  veilleSur() {
    const j = this.j, L = j.lieux, P4 = L.portesOuvertes, R = j.remorque, M = this.M;
    if (this.occupe || j.gestes.actif || j.tel.ouvert || j.pc.ouvert || this.materiel === 'installe' || this.materiel === 'installation' || !M) return;
    const v = j.auVolant ? Math.abs(j.tr.v) : 0, lent = j.auVolant && v < 2.5, arrete = !j.auVolant || v < 0.6;
    // d'abord, la cour rangée (fete.js) : en tracteur devant la remorque, Marc le rappelle
    if (this.materiel === 'aucun' && !this.rangee) {
      if (j.auVolant && arrete && (j.distance(R.ici) < 14 || j.distance(R.approche) < 6)) this.aider(PM.dialogues.rangerDabord, 'ranger');
      return;
    }
    if (this.materiel === 'aucun') {
      // à la mairie, à pied ou sans la remorque : l'agent municipal le dit
      const A = M.agent;
      if (A && A.p.m.groupe.visible && arrete && (!this.attelee || !this.enTracteur) && Math.hypot((j.auVolant ? j.tr.pos : j.joueur.pos).x - A.p.pos.x, (j.auVolant ? j.tr.pos : j.joueur.pos).z - A.p.pos.z) < 7) this.aider(PM.dialogues.pasRemorque(PM.agent), 'mairie');
      if (!this.attelee) {
        if (!this.annonce && M.marc && M.marc.etat === 'dehors' && j.distance(R.ici) < 34) {
          this.annonce = true; this.itin = null;
          M.marc.p.saluer?.();
          j.hud.dire(this.enTracteur ? PM.dialogues.preteTracteur : PM.dialogues.prete);
          return;
        }
        if (j.auVolant && arrete && (j.distance(R.ici) < 14 || j.distance(R.approche) < 6)) {
          if (j.veh.genre !== 'tracteur') this.aider(PM.dialogues.pasTracteur, 'remorque');
          else if (!this.ouvertA('salarie')) this.aider(PM.dialogues.marcRentre, 'remorque');
          else if (R.peutAtteler()) { this.atteler(); return; }
          else this.aider(PM.dialogues.timon, 'remorque');
        }
        return;
      }
      if (this.enTracteur && lent && (j.distance(P4.mairie) < 9 || j.distance(P4.materiel) < 9)) {
        if (!this.ouvertA('mairie') || !A || !A.p.m.groupe.visible) { if (arrete) this.aider(PM.dialogues.mairieFermee(this.tot), 'mairie'); }
        else if (arrete) this.auChariot(1);
      }
      return;
    }
    if (this.materiel === 'charge' && this.enTracteur && arrete && j.distance(COUR4) < 7) this.installer();
  }
  atteler() {
    const j = this.j, apres = this.etape === 'lendemain';
    this.occupe = true;
    j.hud.vider(); j.hud.dire(PM.dialogues.marcAide);
    this.M.atteler(() => {
      this.occupe = false; this.attelee = true; this.itin = null;
      son.jouer('succes'); j.hud.banniere(...PM.bannieres.attelee, 3); j.hud.dire(apres ? PM.dialogues.atteleeLendemain : PM.dialogues.attelee);
    });
  }
  // la cour rangée (fete.js) : Marc dit le reste, puis va à la remorque, au bord de l'allée (main.js)
  rangeeFaite() {
    const j = this.j;
    this.rangee = true; this.itin = null; this.tObj = 0;
    son.jouer('succes'); j.hud.banniere(...PM.bannieres.rangee, 3); j.hud.dire(PM.dialogues.rangee);
    this.M.marcVersRemorque();
  }
  // Le lendemain, dehors : Marc à côté de la remorque chargée ; en tracteur devant le timon, il attelle ; à la mairie,
  // l'agent municipal décharge le matériel (rendre)
  lendemainSur() {
    const j = this.j, P4 = j.lieux.portesOuvertes, R = j.remorque, M = this.M;
    if (this.occupe || j.gestes.actif || j.tel.ouvert || j.pc.ouvert || this.materiel !== 'demonte' || !M) return;
    const v = j.auVolant ? Math.abs(j.tr.v) : 0, lent = j.auVolant && v < 2.5, arrete = !j.auVolant || v < 0.6;
    if (!this.attelee) {
      if (!this.annonce && this.dit && !j.hud.parle && M.marc && M.marc.etat === 'dehors' && j.distance(R.ici) < 34) { this.annonce = true; this.itin = null; M.marc.p.saluer?.(); j.hud.dire(PM.dialogues.preteLendemain(this.merci && !this.degustAFaire)); return; }
      if (j.auVolant && arrete && (j.distance(R.ici) < 14 || j.distance(R.approche) < 6)) {
        if (j.veh.genre !== 'tracteur') this.aider(PM.dialogues.pasTracteur, 'remorque');
        else if (!this.ouvertA('salarie')) this.aider(PM.dialogues.marcRentre, 'remorque');
        else if (R.peutAtteler()) this.atteler();
        else this.aider(PM.dialogues.timon, 'remorque');
      }
      return;
    }
    const A = M.agent;
    if (this.enTracteur && lent && (j.distance(P4.mairie) < 9 || j.distance(P4.materiel) < 9)) {
      if (!this.ouvertA('mairie') || !A || !A.p.m.groupe.visible) { if (arrete) this.aider(PM.dialogues.mairieFermee(this.tot), 'mairie'); }
      else if (arrete) this.auChariot(-1);
    }
  }
  // À la mairie, arrêté en tracteur : le chariot de la mairie pose la palette sur la remorque (sens 1) ou la reprend (-1),
  // si la remorque est arrêtée où il passe (main.js : levagePossible) ; sinon, l'agent municipal dit où la mettre
  auChariot(sens) {
    if (this.horloge < (this.tChariot || 0)) return; // (le calcul, quatre fois par seconde au plus, tant qu'on reste là)
    this.tChariot = this.horloge + 0.25;
    const r = this.M.levagePossible ? this.M.levagePossible(sens) : null;
    if (!r) { if (sens > 0) this.chargerMateriel(); else this.rendreMateriel(); return; }
    this.aider(r === 'cote' ? PM.dialogues.chariotCote(PM.agent) : PM.dialogues.chariotPlace(PM.agent, sens < 0), 'chariot');
  }
  rendreMateriel() {
    const j = this.j;
    this.occupe = true;
    j.hud.vider(); j.hud.dire(PM.dialogues.rendre(PM.agent, jourSemaine(jourDe(j.minutes)) === 0)); // (un dimanche : la permanence de la mairie)
    this.M.rendre(() => {
      this.occupe = false; this.materiel = 'rendu'; this.itin = null;
      son.jouer('succes'); j.hud.banniere(...PM.bannieres.rendu, 3); j.hud.dire(PM.dialogues.rendu(PM.agent));
      this.boucler();
    });
  }
  chargerMateriel() {
    const j = this.j;
    this.occupe = true;
    j.hud.vider(); j.hud.dire(PM.dialogues.mairie(PM.agent));
    this.M.chargerMateriel(() => {
      this.occupe = false; this.materiel = 'charge'; this.itin = null;
      son.jouer('succes'); j.hud.banniere(...PM.bannieres.charge, 3); j.hud.dire(PM.dialogues.charge(PM.agent));
    });
  }
  // dans la cour : on descend du tracteur, Marc sort du chai ; on installe avec lui, meuble par meuble (main.js, fete.js) ;
  // tout posé, il range le tracteur et la remorque
  installer() {
    const j = this.j;
    this.occupe = true; this.materiel = 'installation';
    j.hud.vider();
    this.M.installer(() => { this.occupe = false; this.itin = null; this.tObj = 0; j.hud.dire(PM.dialogues.installer); }, () => {
      this.materiel = 'installe'; this.attelee = false; this.itin = null; this.tObj = 0;
      son.jouer('succes'); j.hud.banniere(...PM.bannieres.installe, 3.5); j.hud.dire(PM.dialogues.installe);
    });
  }

  // Le jour J, avant d'ouvrir la caisse : les plateaux de Clémence, du van au buffet ; le portable posé ; 10 h
  jourSur() {
    const j = this.j, P4 = j.lieux.portesOuvertes, M = this.M;
    if (!M) return;
    // le portable posé, le buffet garni : la caisse ouvre à 10 h (en avance, le temps saute à 10 h, derrière un fondu)
    if (this.plateaux === 'buffet' && this.portable === 'pose' && !this.occupe && !j.gestes.actif) {
      if (heureDe(j.minutes) < P.ouverture && jourDe(j.minutes) === this.jourJ) {
        this.occupe = true; this.saute = true;
        M.sauterA(this.jourJ * 1440 + P.ouverture, () => { this.occupe = false; this.saute = false; });
        return;
      }
      this.ouvrirCaisse();
      return;
    }
    if (this.etape === 'traiteur' && this.plateaux === 'buffet') this.aller('portable');
    if (this.occupe || j.gestes.actif || j.tel.ouvert || j.pc.ouvert) return;
    const v = j.auVolant ? Math.abs(j.tr.v) : 0, lent = j.auVolant && v < 2.5, arrete = !j.auVolant || v < 0.6;
    // chez Clémence : ses plateaux, chargés dans le van
    if (this.plateaux === 'aucun') {
      const C = M.clemence, dC = j.distance(P4.chezClemence), dP = C && C.p ? j.distance(C.p.pos) : 99;
      if ((lent && (dC < 7 || dP < 8)) || (!j.auVolant && dP < 3)) {
        if (!this.ouvertA('traiteur') || !C || !C.present) { if (arrete) this.aider(PM.dialogues.clemenceFermee, 'traiteur'); }
        else if (!this.enVan) { if (arrete) this.aider(PM.dialogues.pasVan, 'traiteur'); }
        // (le van porte déjà les cartons d'un prospect du coin : les deux piles de plateaux dans les colonnes libres)
        else if (this.M.colonnesVan() < 2) { if (arrete) this.aider(PM.dialogues.vanPlein, 'traiteur'); }
        else if (arrete) { this.chargerPlateaux(); return; }
      }
    }
    // au buffet : les plateaux, du van au pied du buffet
    if (this.plateaux === 'van' && this.enVan && arrete && j.distance(P4.buffet) < 9) this.dechargerBuffet();
  }
  chargerPlateaux() {
    const j = this.j;
    this.occupe = true;
    j.hud.vider(); j.hud.dire(PM.dialogues.clemence);
    this.M.chargerPlateaux(() => {
      this.occupe = false; this.plateaux = 'van'; this.itin = null;
      son.jouer('succes'); j.hud.banniere(...PM.bannieres.plateaux, 3); j.hud.dire(PM.dialogues.clemenceFin);
    });
  }
  dechargerBuffet() {
    const j = this.j;
    this.occupe = true;
    j.hud.vider();
    this.M.dechargerBuffet(() => {
      this.occupe = false; this.plateaux = 'buffet'; this.itin = null;
      son.jouer('succes'); j.hud.banniere(...PM.bannieres.buffet, 3); j.hud.dire(this.portable === 'bureau' ? PM.dialogues.buffet : PM.dialogues.buffetApres);
    });
  }
  // « Prendre le portable » (au bureau du chai) ; « Poser le portable » (à la table de la caisse) : main.js, les étiquettes
  get portablePrenable() { return this.actif && !this.occupe && this.portable === 'bureau' && (this.etape === 'traiteur' || this.etape === 'portable'); }
  get portablePosable() { return this.actif && !this.occupe && this.porte; }
  prendrePortable() {
    if (!this.portablePrenable) return;
    this.occupe = true;
    this.M.prendrePortable(() => { this.occupe = false; this.portable = 'porte'; this.itin = null; this.j.hud.dire(PM.dialogues.portable); });
  }
  poserPortable() {
    if (!this.portablePosable) return;
    this.occupe = true;
    this.M.poserPortable(() => {
      this.occupe = false; this.portable = 'pose'; this.itin = null;
      son.jouer('succes'); this.j.hud.banniere(...PM.bannieres.pose, 3); this.j.hud.dire(PM.dialogues.pose);
    });
  }
  // la caisse ouvre (les clients de PORTES.clients s'y présentent au premier « Tenir la caisse » : tenirCaisse)
  ouvrirCaisse() {
    const D = PM.dialogues, deja = this.ouvert;
    if (!deja) this.ouvrirPortes(false);
    this.caisse.ouverte = true;
    this.aller('caisse');
    this.j.hud.dire(deja ? D.caisse : [...D.ouverture, ...D.caisse]);
  }
  // « Tenir la caisse » (la caisse) ou « Voir les statistiques » (le supplément) : à la table de la caisse, l'ordinateur
  // s'ouvre (main.js : tenirCaisse) ; se lever le referme (quitterCaisse)
  // (les statistiques se regardent le lendemain, au bureau du chai : plus à la caisse)
  get caisseTenable() { return this.actif && !this.occupe && !this.aLaCaisse && this.etape === 'caisse'; }
  tenirCaisse() {
    if (!this.caisseTenable) return;
    this.occupe = true;
    // (les portes ouvertes reprises un autre matin, tout prêt avant 10 h : le temps saute à 10 h, les portes ouvrent)
    if (this.etape === 'caisse' && !this.ouvert && jourDe(this.j.minutes) === this.jourJ && heureDe(this.j.minutes) < P.ouverture) {
      this.M.sauterA(this.jourJ * 1440 + P.ouverture, () => { this.occupe = false; if (!this.ouvert) this.ouvrirPortes(); this.tenirCaisse(); });
      return;
    }
    const stats = this.etape === 'stats';
    this.M.tenirCaisse(stats, () => {
      this.occupe = false; this.aLaCaisse = true; this.tObj = 0;
      if (!stats && !this.caisseLancee) { this.caisseLancee = true; this.V?.ouvrirCaisse(); } // (portes.js : la file se forme)
    });
  }
  quitterCaisse() {
    if (!this.aLaCaisse) return;
    this.aLaCaisse = false; this.tObj = 0;
    if (this.releve) this.M.marcReprend(); // (le supplément : Marc reprend sa place)
  }
  // le dixième ticket : le bilan du service sur l'écran de la caisse (on le ferme : « Laisser la caisse à Marc »,
  // caisse.js), l'ordinateur se ferme, on se lève ; Marc sort du chai et prend la caisse
  releveSur(dt) {
    const j = this.j;
    if (this.occupe || (this.tReleve -= dt) > 0) return;
    if (j.pc.ouvert) { if (!(j.pc.ecran === 'caisse' && j.pc.caisse.attendBilan)) j.pc.lever(); return; }
    if (j.gestes.actif) return;
    this.occupe = true;
    j.hud.dire(PM.dialogues.caisseFinie);
    this.M.marcVient(() => {
      this.occupe = false; this.releve = true; this.minuteReleve = j.minutes; this.V?.releve();
      this.aller('degustation');
      j.hud.dire([...PM.dialogues.marcReleve, ...PM.dialogues.degustation]);
    });
  }
  // La soirée, après la carte de fin : on ne l'attend pas, le temps saute à la fin de l'après-midi (un fondu, PORTES.soiree
  // moins dix minutes ; pas si l'on y est déjà) ; à la tombée de la nuit, le bal (portes.js : on danse) ; Marc garde la
  // caisse jusqu'à la fermeture (une bulle quand on passe près de lui) ; à 21 h, ils repartent (update)
  soireeSur(dt) {
    const j = this.j, M = this.M, h = heureDe(j.minutes);
    if (!this.soireeFaite) {
      if (j.finVue || this.occupe || j.gestes.actif || j.tel.ouvert || j.pc.ouvert || j.auVolant) return; // (à pied : le fondu ne bouscule rien)
      this.soireeFaite = true;
      if (M && jourDe(j.minutes) === this.jourJ && h < P.soiree - 10 && !this.ferme) {
        this.occupe = true;
        M.sauterA(this.jourJ * 1440 + P.soiree - 10, () => { this.occupe = false; this.itin = null; j.hud.banniere(...PM.bannieres.soiree, 3.5); j.hud.dire(PM.dialogues.soiree); });
        return;
      }
    }
    if (!this.balDit && !this.ferme && this.V && this.V.soiree) { this.balDit = true; this.itin = null; son.jouer('succes'); j.hud.banniere(...PM.bannieres.bal, 3.5); j.hud.dire(this.releve ? PM.dialogues.bal : PM.dialogues.bal.slice(0, 1)); }
    // Marc, à la caisse le soir : quand on passe à pied près de lui
    const f = M && M.marc;
    this.tMarc -= dt;
    if (f && this.marcSoir && this.tMarc <= 0 && !j.auVolant && f.p.m.groupe.visible && j.distance(f.p.pos) < 3.2) {
      this.tMarc = 40;
      if (!f.p.etq) f.p.etq = j.hud.etiquette('', 'bulle');
      const L = PM.dialogues.marcSoir;
      j.hud.bulle(f.p.etq, L[Math.floor(Math.random() * L.length)], 3);
    }
  }
  // Marc tient la caisse jusqu'à la fermeture, même le soir (main.js : gens3, il ne rentre pas chez lui à 19 h 30)
  get marcSoir() { return this.actif && this.releve && this.ouvert && !this.ferme && !this.range; }
  // cinq invités servis au bar de dégustation : la mission est gagnée (sauvegarde.js), la carte de fin arrive (update)
  finir() {
    const j = this.j;
    this.aller('fin'); j.gagner('portes');
    son.jouer('succes'); j.hud.banniere(...PM.bannieres.fin, 4.5);
    j.hud.dire(PM.dialogues.fin);
  }

  // L'agent municipal (main.js : gens4 ; clients.js) : son métier ; son affaire faite (le matériel chargé : il rentre à la
  // mairie) ; une affaire en cours ; le matin, ressort-il ? (la veille, tant que le matériel n'est pas chargé)
  // (le lendemain, il attend le matériel : rentré une fois qu'on l'a rendu)
  fait(id) { return id === 'mairie' ? (this.etape === 'lendemain' ? this.materiel === 'rendu' : this.materiel !== 'aucun') : false; }
  horaire(id) { return METIER[id]; }
  occupeAvec() { return this.occupe; }
  veut(id) { return id === 'mairie' ? this.actif && ((this.etape === 'materiel' && this.materiel === 'aucun') || (this.etape === 'lendemain' && this.materiel === 'demonte')) : false; }

  // La sauvegarde : prise à un moment sûr (pas de geste, rien dans les mains, le matériel pas sur la remorque, Marc pas en
  // route) ; à la reprise, on est au domaine, à pied, la remorque dételée ; main.js remet ce qui se voit
  get stable() {
    const F = this.F;
    return this.actif && !this.occupe && !this.j.gestes.actif && this.etape !== 'releve' && !this.porte && this.materiel !== 'charge' && this.materiel !== 'installation' && !(F && (F.roule || F.tient))
      && (this.etape !== 'livraisons' || (this.livOuverte && this.j.mission.stable)); // (les livraisons : rien en cours, mission.js)
  }
  instantane() {
    const e = this.etape === 'message' ? 'ciblage' : this.etape === 'fin' ? 'soiree' : this.etape;
    return { ...this.instantaneCommun(), etape: e, jourJ: this.jourJ, materiel: this.materiel, plateaux: this.plateaux, portable: this.portable,
      ouvert: this.ouvert, ferme: this.ferme, releve: this.releve, servis: this.servis, range: this.range, annonce: this.annonce, rangee: this.rangee,
      sv: this.statsVues, livre: this.livre, jl: this.jourLivre, mr: this.minuteReleve, ...(e === 'soiree' && this.aDanse ? { danse: true } : null), liv: e === 'livraisons' && this.livOuverte ? this.j.mission.instantane() : null }; // (les livraisons : mission.js)
  }
  reprendre(o) {
    this.reprendreCommun(o);
    this.actif = true; this.jourJ = o.jourJ ?? null;
    this.materiel = o.materiel === 'charge' || o.materiel === 'installation' ? 'aucun' : o.materiel || 'aucun';
    // (la cour rangée la veille : une vieille partie ne le disait pas ; rangée dès que le matériel a été chargé)
    this.rangee = o.rangee ?? (o.etape === 'materiel' ? o.materiel !== 'aucun' : !JOUR_A.includes(o.etape) && o.etape !== 'semaine' && o.etape !== 'lendemain' && !o.range);
    this.plateaux = o.plateaux || 'aucun'; this.portable = o.portable === 'porte' ? 'bureau' : o.portable || 'bureau';
    this.ouvert = false; this.ferme = !!o.ferme; this.releve = !!o.releve; this.servis0 = o.servis || 0; this.servis = this.servis0;
    this.range = !!o.range; this.annonce = !!o.annonce; this.statsVues = !!o.sv; this.attelee = false; this.aLaCaisse = false; this.occupe = false; this.caisseLancee = false;
    this.caisse.ouverte = this.caisse.ouverte || ['caisse', 'degustation', 'soiree', 'stats', 'libre'].includes(o.etape);
    this.dit = true;
    this.livre = !!o.livre || (!!o.campagne?.relances && !JOUR_A.includes(o.etape)); this.livOuverte = false; // (une partie d'avant les livraisons, déjà plus loin : faites)
    this.jourLivre = Number.isFinite(o.jl) ? o.jl : null;
    this.minuteReleve = Number.isFinite(o.mr) ? o.mr : null; this.rndMarc = null;
    this.aDanse = !!o.danse; // (la soirée : on a déjà dansé, le lit est permis)
    // (une vieille partie : le supplément 'stats' du jour J n'existe plus ; c'est le soir de la fête)
    this.aller(o.etape === 'stats' ? 'soiree' : o.etape);
    this.recaler();
    // les livraisons reprises : la journée rouverte dans mission.js, sans l'annoncer ; où elle en était (main.js remet ce
    // qui se voit)
    if (this.etape === 'livraisons') { this.ouvrirLivraisons(false); if (o.liv) this.j.mission.reprendre(o.liv); }
  }

  // ce que la sauvegarde garde de l'état commun (le déroulé y ajoute le sien)
  instantaneCommun() {
    const K = this.caisse;
    const D = this.degust;
    return { filtres: { ...this.filtres }, selection: !!this.selection, campagne: { ...this.campagne }, caisse: { ouverte: K.ouverte, i: K.i, tickets: K.tickets.map(t => ({ ...t, lignes: t.lignes.map(l => l.slice()) })),
      tirage: this.tirage, aides: { ...K.aides }, nAides: K.nAides, temps: K.temps }, merci: this.merci,
      degust: { bar: D.bar, verres: D.verres, facture: D.facture && { ...D.facture, lignes: D.facture.lignes.map(l => l.slice()) } } };
  }
  reprendreCommun(o) {
    if (!o) return;
    Object.assign(this.filtres, o.filtres || {});
    this.selection = o.selection ? { ...P.selection } : null;
    Object.assign(this.campagne, o.campagne || {});
    if (o.caisse) {
      const K = this.caisse, c = o.caisse;
      this.aidesVues.clear();
      K.ouverte = !!c.ouverte; K.i = c.i || 0; K.tickets = c.tickets || [];
      // (une partie d'avant ce lot comptait des corrections : ce sont ses aides)
      K.aides = { ...(c.aides || c.corrections || {}) }; K.nAides = c.nAides ?? c.nCorrections ?? 0; K.temps = c.temps || 0;
      this.tirer(c.tirage || 0); // (une partie reprise garde ses commandes)
    }
    this.merci = !!o.merci;
    // la feuille de dégustation (une partie d'avant ce lot, après l'ouverture des portes : le bar avait ouvert)
    const D = this.degust, d = o.degust;
    D.bar = d ? !!d.bar : !!(o.ouvert || o.ferme || o.releve || (o.caisse && o.caisse.tickets && o.caisse.tickets.length));
    D.verres = d ? d.verres || 0 : 0; D.facture = d && d.facture ? d.facture : null; D.nVu = 0;
  }
}
