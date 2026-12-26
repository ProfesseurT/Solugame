// La caisse caveau de Vitisoft, le jour des portes ouvertes (mission 4 ; Teddy, 28/11/2026 : « saisir les bonnes
// informations de la caisse pour faire les bonnes factures, enfin les bonnes facturettes, les bons tickets aux clients
// qui passent ; une dizaine de clients pour éviter de saouler le joueur »). L'ordinateur du bureau du chai est posé sur la
// table de la caisse, sur le parvis : pc.ouvrir('caisse') l'ouvre directement sur elle (pc.js). Le lendemain, au bureau du
// chai, la même caisse (Vitisoft, « Caisse » dans le menu de gauche ; Teddy, 26/12/2026) sort les bouteilles ouvertes au bar : la facture de
// dégustation.
// Les écrans sont ceux des deux captures (Teddy, 29/11/2026 : « il faut que les écrans soient les mêmes que Vitisoft » ;
// dépôt vitisoft.fr, src/assets/images/captures : vitisoft-caisse-selection-produits, vitisoft-caisse-reglement ;
// fonctionnalites/caisse-caveau.astro), mêmes libellés, mêmes couleurs, mêmes places :
// - la fenêtre « Sélection des produits » (sa barre de titre, réduire, agrandir, fermer) : à gauche la flèche rouge, le tri,
//   « Produits déjà ajoutés » et le « TOTAL TTC » ; au milieu « Favoris », « Rech universelle », une grande touche de
//   couleur par famille (textes.js : PORTES.familles) et sa barre de défilement, les onglets « Carton | CRD | N° Lot | NB P |
//   TVA » et « Vente au carton » ; à droite « Code barre », la « Quantité » et le pavé (1 à 9, Supp, -, 0, 12, 24, .), le
//   tarif unitaire, la ligne « - % € », le tarif remisé, VALIDER et Produit Suivant, Offert et Dégustation ;
// - la fenêtre « Règlement » : « Facture N° », Net à Payer, Montant Perçu, Restant dû (la capture l'écrit sans accent : corrigé, Teddy, 23/12/2026), PAIEMENT MULTIPLE, « Voir / annuler
//   règlements », « N° Ticket CB », les points du client, les sept modes (pc.js : MODES), « Modèle standard », « Banque »,
//   A4, Facturette, Par mail, « Générer un avoir équivalent », Sortir.
// Une seule chose en plus, voulue par Teddy (29/11/2026 : « les remises globales se font avant de valider la facture / 5 10
// 15 ; et s'il n'y a pas de remise, on n'a pas besoin de mettre dans remise ») : la remise sur toute la facture, trois
// boutons au-dessus du TOTAL TTC (rien à toucher sans remise) ; la ligne « - % € » de la capture (une remise par produit)
// reste vide.
// Ce qui est au jeu sort de la fenêtre de Vitisoft : au-dessus de l'écran du portable (pc.js, #pc-jeu : panneau), le client
// au comptoir (mission4.js : clientCaisse ; sa fiche, caisse-caveau : « Le client connu remonte au moment de l'encaissement,
// avec son historique et son tarif »), ce qu'il demande, ce qu'il redit quand on se trompe, les billets qu'il tend,
// l'affichette des remises du domaine, la consigne du jeu ; le lendemain, la feuille de dégustation du bar.
// Une facture validée ne se modifie plus (Teddy, 29/11/2026 : « on ne peut pas avancer si on n'a pas mis les bonnes
// quantités ou les bons produits, il nous aide à prendre le bon ; normalement on ne peut pas modifier une facture » ;
// caisse-caveau : la loi de finances 2018, « aucune vente enregistrée ne peut être modifiée ni supprimée a posteriori ») :
// tout se vérifie avant. Produit Suivant et VALIDER ne laissent pas passer un produit qui n'est pas dans la commande, une
// mauvaise quantité, un produit oublié, une remise oubliée ou en trop ; le Règlement, un autre mode que celui du client,
// des espèces sans ses billets, un autre ticket que celui qu'il veut. Chaque fois, le client le redit et l'aide du jeu
// s'allume pour lui (ce qu'il faut toucher mis en évidence, comme pour le premier client, guidé touche par touche) ; le
// bilan compte ces aides (mission4.js : aideCaisse). La dixième facture faite, le bilan du service (mission4.js : faireBilan) :
// la médaille, le meilleur service, ce que fait la caisse ; « Laisser la caisse à Marc ».
// Le bouton Dégustation (la capture) : ce qu'il fait n'est écrit nulle part ; le jeu en fait la facture des bouteilles de
// la feuille de dégustation, au client « Dégustation au domaine », à 0,00 €, en A4 (mission4.js : sortirDegustation) ; un
// choix à valider par Teddy.
// Légèreté : l'écran n'est redessiné qu'à chaque touche, à l'arrivée ou au départ d'un client, quand la facture montrée
// disparaît (pc.js : afficher) ; à chaque image, update ne fait que compter.
import { PORTES as P, PORTES_ORDI as O, CAVEAU } from './textes.js';
import { son } from './audio.js';
import { esc, eur } from './outils.js';

const PRODUITS = new Map(P.produits.map(p => [p.id, p]));
const FAMILLES = new Map(P.familles.map(f => [f.id, f]));
const arrondi = x => Math.round(x * 100) / 100;
const TOUCHES = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['0', '12', '24']]; // le pavé de la capture (à droite : Supp sur deux rangs, -, .)
const REMISES = P.remises.regles.map(r => r.taux); // les boutons de la remise : 5, 10, 15 %
const duree = s => (s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`);
const SV = (d, f = '#fff') => `<svg viewBox="0 0 24 24" fill="${f}" aria-hidden="true">${d}</svg>`;
// les icônes de la capture : la flèche rouge, le tri, la croix de Sortir, A4, Facturette, Par mail, l'avoir
const IC = {
  fleche: SV('<path d="M3 12l8.5-8v5H21v6h-9.5v5z"/>'),
  tri: '<svg viewBox="0 0 24 28" aria-hidden="true"><path d="M7 2l-5 6h3.4v10h3.2V8H12zM17 26l5-6h-3.4V10h-3.2v10H12z" fill="#5b5b5b"/></svg>',
  croix: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4l16 16M20 4L4 20" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/></svg>',
  a4: SV('<path d="M6.5 3h11v5h-11z"/><path d="M2 9.5h20v8h-3.5V21h-13v-3.5H2z"/><path d="M7.5 14.5h9V20h-9z" fill="#306c91"/><circle cx="18.6" cy="12" r="1" fill="#306c91"/>'),
  facturette: SV('<path d="M5 2h14v20l-2.3-1.6-2.4 1.6-2.3-1.6-2.3 1.6-2.4-1.6L5 22z"/><path d="M8.2 7h7.6M8.2 10.5h7.6M8.2 14h7.6" stroke="#316f93" stroke-width="1.8"/>'),
  mail: SV('<path d="M12 2.5a9.5 9.5 0 1 0 5.2 17.4l-1-1.6A7.6 7.6 0 1 1 19.6 12v1.3a1.8 1.8 0 0 1-3.6 0V7.4h-1.8v1a4.6 4.6 0 1 0 .4 6.7 3.6 3.6 0 0 0 6.8-1.7V12A9.5 9.5 0 0 0 12 2.5zm0 12.3a2.8 2.8 0 1 1 0-5.6 2.8 2.8 0 0 1 0 5.6z"/>'),
  avoir: SV('<path d="M3 20l5.5-15h2L16 20h-2.4l-1.3-3.7H6.7L5.4 20zm4.4-5.8h4.2L9.5 8.1zM14 11.5l2 2 5-5.5" fill="none" stroke="#fff" stroke-width="1.8"/>'),
};
// la barre de titre d'une fenêtre de Vitisoft (la capture) : son nom ; réduire, agrandir, fermer
const titre = (nom, id) => `<header class="win-titre cs-titre"><span>${nom}</span><button data-a="cs-fenetre:min:${id}" aria-label="Réduire"><i class="moins"></i></button>`
  + `<button data-a="cs-fenetre:max:${id}" aria-label="Agrandir"><i class="carre"></i></button><button class="x" data-a="cs-fenetre:fermer:${id}" aria-label="Fermer">${IC.croix}</button></header>`;

export class Caisse {
  // pc : l'ordinateur (pc.js : toast, lever, la date) ; modes : les modes de règlement (pc.js : MODES)
  constructor(pc, modes) {
    this.pc = pc; this.modes = modes;
    this.clientVu = null; // le client au comptoir à la dernière image ('degust' : la feuille de dégustation)
    this.ticket = null; this.tTicket = 0; // la dernière facture sortie, montrée quelques secondes
    this.bilanVu = false; this.bilanSon = false; // le bilan du service fermé (« Laisser la caisse à Marc ») ; sa fanfare jouée
    this.vider();
  }
  // l'écran vide, pour le client suivant
  vider() {
    this.famille = null;   // la famille ouverte (ses produits) ; null : les familles ; 'favoris' : tous les produits
    this.produit = null;   // le produit choisi, pas encore ajouté
    this.q = 1; this.frais = true; // la quantité (1 par défaut, comme la capture) ; frais : la prochaine touche la remplace
    this.lignes = [];      // les produits déjà ajoutés : { id, q }
    this.remise = 0;       // la remise sur toute la facture (0 : sans remise, rien à toucher)
    this.degust = false;   // la vente en dégustation (le bouton Dégustation, le lendemain)
    this.reglement = false; // la facture validée : la fenêtre Règlement (elle ne se modifie plus)
    this.mode = ''; this.percu = 0; // le règlement saisi ; les billets pris (espèces)
    this.redit = '';       // ce que le client vient de redire (ou la feuille de dégustation), quand on s'est trompé
    this.aide = false;     // l'aide du jeu, allumée par une erreur pour ce client : ce qu'il faut toucher, mis en évidence
  }
  // ce que la caisse sert : les visiteurs du caveau qui attendent leur facture (travaux.js : VenteCaveau, les mêmes appels
  // que la mission 4), sinon la mission 4
  get P4() { const j = this.pc.jeu, c = j.travaux && j.travaux.caveau; return c && c.enAttente ? c.vente : j.portes; }
  // Ce que la caisse doit facturer maintenant : la commande du client au comptoir (mission4.js : clientCaisse), ou, le
  // lendemain, sans client, la feuille de dégustation (mission4.js : feuille) ; null s'il n'y a rien à facturer
  get cible() {
    const P4 = this.P4;
    if (!P4) return null;
    return P4.clientCaisse || (P4.degustAFaire ? P4.feuille : null);
  }
  prixLigne(l) { return this.degust ? 0 : arrondi(PRODUITS.get(l.id).ttc * l.q); }
  // le sous-total (avant remise) et le net à payer (mission4.js : les montants en centimes, sans écart d'arrondi) ; une
  // dégustation : 0,00 €
  get brut() { return this.degust ? 0 : this.P4.sousTotal(this.lignes.map(l => [l.id, l.q])) / 100; }
  get net() { return this.degust ? 0 : this.P4.total(this.lignes.map(l => [l.id, l.q]), this.remise); }
  // le bilan du service attend d'être fermé (mission4.js : releveSur ne fait pas lever le joueur avant)
  get attendBilan() { const P4 = this.P4; return !!(P4 && P4.caisse.bilan) && !this.bilanVu; }
  // ce qu'en veut la cible : produit → quantité ; ce qui est déjà ajouté d'un produit
  voulu(K) { const v = new Map(); for (const [id, q] of K.achats) v.set(id, (v.get(id) || 0) + q); return v; }
  saisi(id) { let n = 0; for (const l of this.lignes) if (l.id === id) n += l.q; return n; }

  // à chaque image, l'ordinateur ouvert sur la caisse : le temps de service ; rend vrai s'il faut redessiner (un client
  // arrive ou s'en va, la facture montrée disparaît)
  update(dt) {
    let r = false;
    const P4 = this.P4;
    if (!P4) return false;
    P4.compterService(dt);
    if (this.ticket) { this.tTicket -= dt; if (this.tTicket <= 0) { this.ticket = null; r = true; } }
    const C = P4.clientCaisse, id = C ? C.id : P4.degustAFaire ? 'degust' : null;
    if (id !== this.clientVu) { if (this.clientVu !== null && (this.lignes.length || this.reglement)) this.vider(); this.clientVu = id; this.redit = ''; this.aide = false; r = true; }
    return r;
  }

  /* ------------------------------------------------------------ les touches */
  // a : le data-a découpé (['cs-famille', 'rouges']...) ; pc.js joue le petit clic de chaque touche
  action(a) {
    const [nom, x, y] = a, T = O.caisse;
    if (this.ticket && nom !== 'cs-fermer-ticket') this.ticket = null; // (toucher l'écran range la facture montrée)
    switch (nom) {
      case 'cs-fermer-ticket': this.ticket = null; return;
      case 'cs-fenetre': return this.fenetre(x, y);
      case 'cs-famille': if (!this.reglement) this.famille = x; return;
      case 'cs-favoris': if (!this.reglement) this.famille = 'favoris'; return;
      case 'cs-retour': if (!this.reglement) this.famille = null; return;
      case 'cs-produit': if (!this.reglement) this.produit = this.produit === x ? null : x; return;
      case 'cs-cible': this.frais = true; return; // (toucher la quantité : la prochaine touche la remplace)
      case 'cs-touche': if (!this.reglement) this.touche(x); return;
      case 'cs-supp': if (!this.reglement) { this.q = Math.floor(this.q / 10); this.frais = false; } return;
      case 'cs-remise': if (!this.reglement) { const t = Number(x); this.remise = this.remise === t ? 0 : t; son.caisse('remise'); } return;
      case 'cs-suivant': if (!this.reglement && this.ajouter() === null) this.refus(T.choisir); return;
      case 'cs-valider': if (!this.reglement) this.valider(); return;
      case 'cs-offert': this.refus(T.offert); return;
      case 'cs-degustation': return this.degustation();
      case 'cs-billets': return this.prendreBillets();
      case 'cs-mode': return this.regler(x);
      case 'cs-ticket': return this.imprimer(x);
      case 'cs-sortir': if (this.reglement) this.refus(T.validee(this.P4.numero(this.P4.caisse.tickets.length + 1))); return;
      case 'cs-avoir': this.refus(T.avoir); return;
      case 'cs-multiple': this.refus(T.multiple); return;
      case 'cs-voir': this.refus(T.voir); return;
      case 'cs-marc': this.bilanVu = true; this.pc.lever(); return; // (mission4.js : releveSur, Marc prend la caisse)
    }
  }
  // un message de l'ordinateur (pas une erreur comptée)
  refus(t) { son.jouer('erreur'); this.pc.toast(t); }
  // la barre de titre : réduire et agrandir ne changent rien ; fermer : on revient à Vitisoft ;
  // le jour J, la caisse reste ouverte (« Se lever ») ; le Règlement, comme Sortir
  fenetre(b, id) {
    if (b !== 'fermer') return;
    if (id === 'reg') return this.action(['cs-sortir']);
    if (!this.P4 || this.P4.etape !== 'caisse') { this.pc.fermerCaisse(); return; }
    this.refus(O.caisse.fermerJourJ);
  }
  touche(t) {
    if (t === '12' || t === '24') { this.q = Number(t); this.frais = true; return; }
    const v = this.frais ? Number(t) : this.q * 10 + Number(t);
    if (v > 999) return;
    this.q = v; this.frais = false;
  }
  // Une erreur que la caisse ne laisse pas passer : le client redit ce qu'il faut (ou la feuille de dégustation), l'aide du
  // jeu s'allume pour lui, le bilan la compte (mission4.js : aideCaisse) ; rend false
  erreur(sorte, phrase) {
    son.jouer('erreur'); this.redit = phrase; this.aide = true;
    const K = this.cible;
    if (K && !K.degust) this.P4.aideCaisse(sorte);
    return false;
  }
  // Le produit choisi passe dans les produits déjà ajoutés, s'il est dans la commande, pas encore passé, à sa quantité ;
  // rend true, false (la caisse ne l'a pas laissé passer) ou null (rien de choisi)
  ajouter() {
    const id = this.produit, K = this.cible;
    if (!id) return null;
    if (!K) { this.refus(O.caisse.personne); return false; }
    const R = K.degust ? O.caisse.degust : P.refus, nom = PRODUITS.get(id).nom, voulu = this.voulu(K).get(id) || 0, deja = this.saisi(id);
    if (!voulu) return this.erreur('produits', R.enTrop(nom));
    if (deja >= voulu) return this.erreur('produits', R.deja(nom));
    if (this.q !== voulu - deja) return this.erreur('quantite', R.quantite(nom, voulu - deja, this.q));
    this.lignes.push({ id, q: this.q });
    this.produit = null; this.famille = null; this.q = 1; this.frais = true; this.redit = '';
    return true;
  }
  // VALIDER : la facture validée, elle ne se modifiera plus ; d'abord, tout est vérifié (le produit choisi, ce qui manque,
  // la remise) ; la fenêtre Règlement s'ouvre
  valider() {
    const K = this.cible;
    if (!K) { this.refus(O.caisse.personne); return; }
    if (this.ajouter() === false) return;
    const R = K.degust ? O.caisse.degust : P.refus;
    if (K.degust && !this.degust) { this.erreur('degust', R.dabord); return; }
    if (!this.lignes.length) { this.refus(O.caisse.rien); return; }
    const manque = K.achats.find(([id, q]) => this.saisi(id) < q);
    if (manque) { this.erreur('produits', R.manque(PRODUITS.get(manque[0]).nom)); return; }
    if (this.remise !== K.remise) { this.erreur('remise', K.degust ? R.remise : R.remise(K.du, this.remise)); return; }
    this.reglement = true; this.mode = ''; this.percu = 0; this.redit = '';
  }
  // le bouton Dégustation : le lendemain, la vente devient la facture de dégustation ; un client, lui, paie ses bouteilles
  degustation() {
    const K = this.cible;
    if (!K || !K.degust) { this.refus(K ? O.caisse.degustPasIci : O.caisse.degust.rien); return; }
    if (!this.reglement) { this.degust = true; this.redit = ''; }
  }
  // espèces : les billets que tend le client (au-dessus de l'écran) ; le montant perçu se remplit
  prendreBillets() {
    const K = this.cible;
    if (K && !K.degust && K.paiement === 'especes' && this.reglement && !this.mode) { this.percu = K.percu; son.caisse('remise'); }
  }
  // un mode de règlement : celui du client (et, en espèces, ses billets pris), sinon la caisse ne laisse pas passer
  regler(m) {
    const K = this.cible;
    if (!this.reglement || !K || this.mode) return;
    if (K.degust) { this.refus(O.caisse.rienAEncaisser); return; }
    const R = P.refus, G = O.caisse.guide;
    if (m !== K.paiement) { this.erreur('paiement', R.paiement(G.comment[K.paiement])); return; }
    if (m === 'especes' && this.percu !== K.percu) { this.erreur('especes', R.especes(K.percu)); return; }
    this.mode = m; this.redit = '';
  }
  // A4, Facturette ou Par mail : la facture sort (le client s'en va, portes.js : servi), si c'est celle qu'il veut et
  // qu'elle est réglée ; la dégustation, en A4 (mission4.js : sortirDegustation)
  imprimer(t) {
    const K = this.cible, P4 = this.P4;
    if (!this.reglement || !K) return;
    const heure = this.pc.jeu.heureTxt;
    if (K.degust) {
      if (t !== 'a4') { this.erreur('ticket', O.caisse.degust.a4); return; }
      const f = P4.sortirDegustation(this.lignes.map(l => [l.id, l.q]));
      if (!f) return;
      this.ticket = { degust: true, n: f.n, lignes: f.lignes, total: 0, ticket: 'a4', nom: K.nom, heure }; this.tTicket = 4.5;
      son.caisse('imprimante');
      this.vider(); this.clientVu = null;
      return;
    }
    const R = P.refus;
    if (!this.mode) { this.erreur('paiement', R.paiement(O.caisse.guide.comment[K.paiement])); return; }
    if (t !== K.ticket) { this.erreur('ticket', R.ticket(K.ticket)); return; }
    const esp = this.mode === 'especes';
    const r = P4.encaisser({ lignes: this.lignes.map(l => [l.id, l.q]), remise: this.remise, paiement: this.mode, percu: esp ? this.percu : this.net, ticket: t });
    if (r) { this.erreur('produits', r); return; } // (tout a été vérifié avant : ne devrait pas arriver)
    const f = P4.caisse.tickets[P4.caisse.tickets.length - 1];
    this.ticket = { ...f, nouveau: !!K.nouveau, heure }; this.tTicket = t === 'mail' ? 2.6 : 3.4;
    if (esp) son.caisse('tiroir');
    if (t === 'mail') son.jouer('envoye'); else son.caisse('imprimante');
    this.caveau = !!K.caveau; // (pc.js : la facture montrée, on revient à la liste des factures)
    this.vider();
    this.clientVu = null; // (le client servi s'en va : portes.js, servi)
  }

  /* ------------------------------------------------------------ l'aide du jeu */
  // ce qu'il faut toucher maintenant pour la cible K (la commande du client, la feuille de dégustation) : { cle, txt }
  // (cle : le data-a de la touche)
  guide(K) {
    const G = O.caisse.guide, D = O.caisse.degust, nom = id => PRODUITS.get(id).nom;
    if (this.reglement) {
      if (K.degust) return { cle: 'cs-ticket:a4', txt: D.imprimer };
      if (!this.mode) {
        if (K.paiement === 'especes' && this.percu !== K.percu) return { cle: 'cs-billets', txt: G.billets(K.percu) };
        return { cle: 'cs-mode:' + K.paiement, txt: G.mode(G.comment[K.paiement], this.modes.find(m => m[0] === K.paiement)[1]) };
      }
      return { cle: 'cs-ticket:' + K.ticket, txt: G.ticket(K.ticket) };
    }
    if (K.degust && !this.degust) return { cle: 'cs-degustation', txt: D.bouton };
    const voulu = this.voulu(K), manque = K.achats.filter(([id, q]) => this.saisi(id) < q), id = this.produit;
    // le produit choisi est le bon : sa quantité, puis Produit Suivant (ou, le dernier, la remise et VALIDER)
    if (id && voulu.has(id) && this.saisi(id) < voulu.get(id)) {
      const q = voulu.get(id) - this.saisi(id);
      if (this.q !== q) return { cle: q === 12 || q === 24 ? 'cs-touche:' + q : this.prochaine(String(q), this.q), txt: G.quantite(q) };
      if (manque.length > 1) return { cle: 'cs-suivant', txt: G.suivant };
      return this.remise !== K.remise ? this.guideRemise(K) : { cle: 'cs-valider', txt: G.valider(!K.remise && !K.degust && this.P4.caisse.i === 0) };
    }
    if (manque.length) {
      const m = manque[0][0], f = PRODUITS.get(m).famille;
      if (this.famille === f || this.famille === 'favoris') return { cle: 'cs-produit:' + m, txt: G.produit(nom(m)) };
      if (this.famille) return { cle: 'cs-retour', txt: G.retour(nom(m), FAMILLES.get(f).nom) };
      return { cle: 'cs-famille:' + f, txt: G.famille(nom(m), FAMILLES.get(f).nom) };
    }
    if (this.remise !== K.remise) return this.guideRemise(K);
    return { cle: 'cs-valider', txt: G.valider(!K.remise && !K.degust && this.P4.caisse.i === 0) };
  }
  // la remise : la bonne à toucher, ou celle qu'il faut enlever (la toucher encore)
  guideRemise(K) {
    const G = O.caisse.guide;
    if (!K.remise) return { cle: 'cs-remise:' + this.remise, txt: K.degust ? O.caisse.degust.remise : G.sansRemise(this.remise) };
    return { cle: 'cs-remise:' + K.remise, txt: G.remise(K.remise, K.du.nom) };
  }
  // la touche suivante pour écrire s au pavé, d'après la valeur v déjà là (Supp si elle ne commence pas pareil)
  prochaine(s, v) {
    const deja = this.frais ? '' : String(v);
    return s.startsWith(deja) && deja.length < s.length ? 'cs-touche:' + s[deja.length] : 'cs-supp';
  }

  /* ------------------------------------------------------------ l'écran */
  // Ce que pc.js dessine : { ecran (dans le portable : les fenêtres de Vitisoft, la facture qui sort, le bilan), jeu (au-
  // dessus du portable : le client, la feuille, la consigne, l'affichette) }
  rendu() {
    const P4 = this.P4, K = this.cible;
    // guidé : le premier client, la facture de dégustation, et tout client pour qui l'aide s'est allumée
    const g = K && (this.aide || K.degust || P4.caisse.i === 0) ? this.guide(K) : null;
    const gd = cle => (g && g.cle === cle ? ' guide' : '');
    const bilan = this.attendBilan && !this.ticket ? this.vueBilan() : '';
    const ecran = `<section class="win cs-win">${titre('Sélection des produits', 'sel')}${this.selection(gd)}</section>
      ${this.reglement && K ? this.fenReglement(K, gd) : ''}${this.ticket ? this.vueTicket() : ''}${bilan}`;
    return { ecran, jeu: this.panneau(K, g, gd) };
  }

  // la fenêtre « Sélection des produits » (la capture)
  selection(gd) {
    const T = O.caisse, net = this.net, brut = this.brut;
    // à gauche : les produits déjà ajoutés ; la remise sur toute la facture (Teddy) ; le TOTAL TTC
    const lignes = this.lignes.map(l => `<li><span>${l.q} x ${esc(PRODUITS.get(l.id).nom)}${this.degust ? `<small>${esc(T.degust.ligne)}</small>` : ''}</span><b>${eur(this.prixLigne(l))}</b></li>`).join('');
    const remises = REMISES.map(t => `<button class="cs-rm${this.remise === t ? ' on' : ''}${gd('cs-remise:' + t)}" data-a="cs-remise:${t}">${t} %</button>`).join('');
    const rem = this.remise && !this.degust ? `<p class="cs-rem"><span>Remise ${this.remise} %</span><b>-${eur(arrondi(brut - net))}</b></p>` : '';
    // au milieu : les familles en grandes touches de couleur (et leur barre de défilement), ou les produits de la famille
    // ouverte ; les onglets du bas
    const touche = (cle, nom, f, on = false, prix = '') => `<button class="cs-t${on ? ' on' : ''}${gd(cle)}" data-a="${cle}" style="--c:${f.c};--e:${f.encre || '#111'}">${esc(nom)}${prix}</button>`;
    const grille = this.famille ? P.produits.filter(p => this.famille === 'favoris' || p.famille === this.famille)
      .map(p => touche('cs-produit:' + p.id, p.nom, FAMILLES.get(p.famille), this.produit === p.id, `<small>${eur(p.ttc)}</small>`)).join('')
      : P.familles.map(f => touche('cs-famille:' + f.id, f.nom, f)).join('');
    // à droite : la quantité, le pavé, les tarifs du produit choisi, VALIDER, Produit Suivant ; Offert, Dégustation
    const pr = this.produit ? PRODUITS.get(this.produit) : null, unit = pr ? eur(pr.ttc).replace(/\s?€$/, '') : '';
    const pave = TOUCHES.map((r, i) => r.map(t => `<button class="${gd('cs-touche:' + t).trim()}" data-a="cs-touche:${t}">${t}</button>`).join('')
      + (i === 0 ? `<button class="cs-supp${gd('cs-supp')}" data-a="cs-supp">Supp</button>` : i === 2 ? '<button>-</button>' : i === 3 ? '<button>.</button>' : '')).join('');
    return `<div class="cs-sel">
      <button class="cs-ret${gd('cs-retour')}" data-a="cs-retour" aria-label="Retour aux familles">${IC.fleche}</button>
      <button class="cs-fav" data-a="cs-favoris">Favoris</button>
      <div class="cs-rech"><span class="cs-tri">${IC.tri}</span><label>Rech universelle :</label><i></i></div>
      <div class="cs-deja"><b>Produits déjà ajoutés</b><ul class="cs-lignes">${lignes}</ul>${this.degust ? `<p class="cs-client-deg">${esc(P.degustation.client)}</p>` : ''}
        ${rem}<div class="cs-remise"><span>${esc(T.remise)}</span>${remises}</div></div>
      <p class="cs-total"><span>TOTAL TTC :</span><b>${eur(net)}</b></p>
      <div class="cs-grille-c"><div class="cs-grille${this.famille ? ' produits' : ''}">${grille}</div><span class="cs-defil" aria-hidden="true"><i>▴</i><b></b><i>▾</i></span></div>
      <div class="cs-bas"><nav class="cs-onglets"><b class="on">Carton</b><b>CRD</b><b>N° Lot</b><b>NB P</b><b>TVA</b><span><i>◂</i><i>▸</i></span></nav>
        <div class="cs-carton"><small>Vente au carton</small><span class="cs-deroul"><em>▾</em></span></div></div>
      <div class="cs-droite">
        <label class="cs-cb">Code barre :<i></i></label>
        <div class="cs-qte"><span>Quantité</span><button class="cs-champ" data-a="cs-cible">${this.q || ''}</button></div>
        <div class="cs-pave">${pave}</div>
        <div class="cs-tarifs"><label><span>Tarif unitaire :</span><b>${unit}</b><em>€</em></label><label class="cs-pct"><span>-</span><b class="pct"></b><span>%</span><b></b><em>€</em></label>
          <label><span>Tarif remisé :</span><b>${pr && this.degust ? '0,00' : unit}</b><em>€</em></label></div>
        <button class="cs-valider${gd('cs-valider')}" data-a="cs-valider"><i>✓</i>VALIDER</button>
        <button class="cs-suivant${gd('cs-suivant')}" data-a="cs-suivant"><i>+</i>Produit Suivant</button>
        <div class="cs-od"><button class="cs-offert" data-a="cs-offert">Offert</button><button class="cs-degust${gd('cs-degustation')}${this.degust ? ' on' : ''}" data-a="cs-degustation">Dégus<br>tation</button></div>
      </div></div>`;
  }

  // la fenêtre « Règlement » (la capture) : la facture validée, son numéro ; le net, le montant perçu, le restant dû ; les
  // sept modes ; A4, Facturette, Par mail ; l'avoir
  fenReglement(K, gd) {
    const P4 = this.P4, net = this.net, esp = K.paiement === 'especes', percu = esp ? this.percu : this.mode ? net : 0;
    const reste = arrondi(Math.max(0, net - percu)); // (le rendu, en espèces : au-dessus du portable, et sur la facturette)
    const points = K.degust || K.nouveau ? 0 : (K.points ?? O.caisse.points[K.id]) || 0;
    // (les libellés sur deux lignes, comme la capture : « CARTE / sans contact », « Bons / d'Achats »)
    const modes = this.modes.map(([id, t, svg]) => `<button class="cs-mode${this.mode === id ? ' on' : ''}${gd('cs-mode:' + id)}" data-a="cs-mode:${id}">${svg}<span>${esc(t).replace('CARTE sans', 'CARTE<br>sans').replace('Bons d', 'Bons<br>d')}</span></button>`).join('');
    const T = (id, t) => `<button class="cs-tk ${id}${gd('cs-ticket:' + id)}" data-a="cs-ticket:${id}">${IC[id]}<span>${t}</span></button>`;
    return `<div class="vs-modal cs-modal"><section class="cs-reg">${titre('Règlement', 'reg')}<div class="cs-reg-corps">
      <label class="cs-fact">${esc(O.caisse.factureN)}<b>${esc(P4.numero(P4.caisse.tickets.length + 1))}</b></label>
      <div class="cs-montants"><label><span>Net à Payer :</span><b>${eur(net)}</b></label><label class="rouge"><span>Montant Perçu :</span><b class="grand">${eur(percu)}</b></label>
        <label><span>Restant dû :</span><b>${eur(reste)}</b></label></div>
      <button class="cs-multiple" data-a="cs-multiple">PAIEMENT MULTIPLE</button><button class="cs-voir" data-a="cs-voir">Voir / annuler<br>règlements</button>
      <label class="cs-cbt">N° Ticket CB :<i></i></label>
      <button class="cs-sortir" data-a="cs-sortir">${IC.croix}<span>Sortir</span></button>
      <p class="cs-points">Ce client dispose maintenant de : ${points}<span>Points</span></p>
      <div class="cs-modes">${modes}</div>
      <span class="cs-modele">Modèle standard<em>▾</em></span><span class="cs-banque"><small>Banque</small><em>▾</em></span>
      ${T('a4', 'A4')}${T('facturette', 'Facturette')}${T('mail', 'Par mail')}
      <button class="cs-tk avoir" data-a="cs-avoir">${IC.avoir}<span>Générer<br>un avoir<br>équivalent</span></button></div></section></div>`;
  }

  // Au-dessus de l'écran (le jeu, pas Vitisoft) : le client au comptoir (sa fiche, ce qu'il demande, ce qu'il redit quand on
  // se trompe, ses billets), ou la feuille de dégustation ; l'affichette des remises ; la consigne
  panneau(K, g, gd) {
    const P4 = this.P4, T = O.caisse;
    if (!P4) return '';
    const consigne = g ? `<p class="consigne cs-consigne">${esc(g.txt)}</p>` : '';
    const redit = this.redit ? `<p class="cs-redit">${esc(this.redit)}</p>` : '';
    // le lendemain : la feuille de dégustation du bar (à sortir ; sortie, sa facture)
    const f = P4.degust.facture, tk = this.ticket;
    if ((K && K.degust) || (!K && f && P4.etape !== 'caisse' && (tk ? tk.degust : P4.etape === 'lendemain'))) {
      const D = T.degust, L = (K ? K.achats : f.lignes).map(([id, q]) => `<li><b>${q}</b>${esc(PRODUITS.get(id).nom)}</li>`).join('');
      return `<div class="cs-jeu"><div class="cs-feuille${K ? '' : ' faite'}"><header><b>${esc(D.feuille)}</b><small>${esc(D.date(P4.dateJ))}</small></header><ul>${L}</ul>${redit}${K ? '' : `<p class="cs-faite">${esc(D.faite(P4.numero(f.n)))}</p>`}</div></div>${consigne}`;
    }
    const fini = P4.caisse.i >= P.clients.length;
    let client;
    if (K) {
      const F = T.fiche, fiche = K.nouveau ? F.nouveau : K.club ? `${F.connu} · ${F.club}` : K.carte ? `${F.connu} · ${F.carte}` : F.connu;
      // espèces, à la fenêtre Règlement : les billets qu'il tend ; pris, le rendu
      let main = '';
      if (this.reglement && K.paiement === 'especes') {
        main = this.percu ? `<p class="cs-main pris">${esc(T.pris(K.percu))}<span>${esc(T.rendu)} : ${eur(arrondi(K.percu - this.net))}</span></p>`
          : `<p class="cs-main"><span>${esc(K.nom)} ${esc(T.tend)}</span><button class="cs-billets${gd('cs-billets')}" data-a="cs-billets">${esc(T.prendre(K.percu))}</button></p>`;
      }
      client = `<div class="cs-client"><i class="cs-av" style="background:${K.coul}">${esc(K.ini)}</i><div class="cs-paroles">
        <p class="cs-qui"><b>${esc(K.nom)}</b><span class="cs-fiche${K.nouveau ? ' nouveau' : K.club ? ' club' : K.carte ? ' carte' : ''}" title="${esc(F.titre)}">${esc(fiche)}</span><span class="cs-rang">${K.caveau ? esc(CAVEAU.rang) : T.rang(P4.caisse.i + 1, P.clients.length)}</span></p>
        <p class="cs-dit">${esc(K.dit)}</p>${redit}${main}</div></div>`;
    } else client = `<div class="cs-client vide"><i class="cs-av"></i><b>${esc(this.attendBilan || P4.etape === 'releve' ? T.finie : P4.etape !== 'caisse' ? CAVEAU.attendent : fini ? T.finie : T.attente)}</b></div>`;
    const R = P.remises, b = P4.bouteilles(this.lignes.map(l => [l.id, l.q]));
    const affichette = `<aside class="cs-affichette"><b>${esc(R.affichette)}</b>${R.regles.map(x => `<p><span>${esc(x.nom)}</span><b>${x.taux} %</b></p>`).join('')}
      <small>${esc(R.note)}</small>${K ? `<em>${esc(T.compte(b))}</em>` : ''}</aside>`;
    return `<div class="cs-jeu${this.reglement ? ' reg' : ''}">${client}${affichette}</div>${consigne}`;
  }

  // la facture qui vient de sortir : la facturette (imprimée), la facture en A4 (la dégustation), ou partie par mail
  vueTicket() {
    const t = this.ticket, P4 = this.P4, T = O.caisse, nomRemise = id => (P.remises.regles.find(x => x.id === id) || {}).nom || '';
    const st = t.sousTotal ?? arrondi(t.lignes.reduce((s, [id, q]) => s + PRODUITS.get(id).ttc * q, 0));
    if (t.ticket === 'mail') {
      return `<div class="cs-sortie" data-a="cs-fermer-ticket"><div class="cs-mail"><b>@</b><p>${esc(T.mail(t.nom))}</p>${t.nouveau ? `<p class="cs-nouv">${esc(T.nouveau(t.nom))}</p>` : ''}<p class="cs-mt">${eur(t.total)}</p><small>${esc(T.factureN)} ${esc(t.no || P4.numero(t.n))}</small>
        ${t.remise ? `<p class="cs-rem-mail">Remise ${t.remise} % : -${eur(arrondi(st - t.total))}</p>` : ''}</div></div>`;
    }
    if (t.ticket === 'a4') {
      const lignes = t.lignes.map(([id, q]) => { const p = PRODUITS.get(id); return `<tr><td>${esc(p.nom)}${t.degust ? `<small>${esc(T.degust.ligne)}</small>` : ''}</td><td>${q}</td><td>${eur(t.degust ? 0 : p.ttc)}</td><td>${eur(t.degust ? 0 : p.ttc * q)}</td></tr>`; }).join('');
      return `<div class="cs-sortie" data-a="cs-fermer-ticket"><div class="cs-a4"><header><b>${esc(P.domaine)}</b><span>FACTURE<br>N° ${esc(t.no || P4.numero(t.n))}<small>${esc(this.pc.dateTicket)} · ${esc(t.heure)}</small></span></header>
        <p class="cs-a4-client">${esc(t.nom || '')}</p><table><thead><tr><th>Désignation</th><th>Qté</th><th>P.U. TTC</th><th>Montant TTC</th></tr></thead><tbody>${lignes}</tbody></table>
        ${t.remise ? `<p class="cs-a4-client">Remise ${t.remise} % (${esc(nomRemise(t.motif))}) : -${eur(arrondi(st - t.total))}</p>` : ''}<p class="tot"><span>TOTAL TTC</span><b>${eur(t.total)}</b></p></div></div>`;
    }
    const lignes = t.lignes.map(([id, q]) => { const p = PRODUITS.get(id); return `<p><span>${q} x ${esc(p.nom)}</span><span>${eur(p.ttc * q)}</span></p>`; }).join('');
    const rem = t.remise ? `<p><span>Sous-total</span><span>${eur(st)}</span></p><p class="rem"><span>Remise ${t.remise} %<small>${esc(nomRemise(t.motif))}</small></span><span>-${eur(arrondi(st - t.total))}</span></p>` : '';
    return `<div class="cs-sortie" data-a="cs-fermer-ticket"><div class="cs-facturette"><b>${esc(P.domaine)}</b><small>${esc(this.pc.dateTicket)} · ${esc(t.heure)}</small><small>${esc(T.factureN)} ${esc(t.no || P4.numero(t.n))}</small>
      <hr>${lignes}${rem}<hr><p class="tot"><span>TOTAL TTC</span><span>${eur(t.total)}</span></p>
      <p><span>${esc(P.paiements[t.paiement])}</span><span>${eur(t.paiement === 'especes' ? t.total + t.rendu : t.total)}</span></p>
      ${t.rendu ? `<p><span>Rendu</span><span>${eur(t.rendu)}</span></p>` : ''}<hr><small>${esc(T.merci)}</small></div></div>`;
  }
  // Le bilan du service, après la dixième facture (mission4.js : faireBilan) : la médaille, les chiffres, ce qu'il faut
  // surveiller (les aides par sorte), le meilleur service, de quoi viser mieux, ce que fait la caisse dans Vitisoft (une
  // leçon sourcée, une autre à chaque partie) ; « Laisser la caisse à Marc »
  vueBilan() {
    const B = this.P4.caisse.bilan, K = O.caisse.bilan, M = K.medailles;
    if (!this.bilanSon) { this.bilanSon = true; son.caisse('medaille'); }
    const sortes = Object.keys(K.sortes).filter(s => B.sortes[s]).map(s => K.sortes[s] + (B.sortes[s] > 1 ? ` ×${B.sortes[s]}` : ''));
    const ch = (t, v, cl = '') => `<div${cl ? ` class="${cl}"` : ''}><dt>${esc(t)}</dt><dd>${v}</dd></div>`;
    // le meilleur service : premier service ; nouveau record (et le précédent) ; ou le record qui tient toujours
    const a = B.avant, vu = (f, m) => esc(f(M[m.medaille], m.corrections, duree(m.temps)));
    const meilleur = B.premier ? `<p class="cs-meilleur">${esc(K.premier)}</p>` : B.record ? `<p class="cs-meilleur"><span class="cs-record">${esc(K.record)}</span> ${vu(K.avant, a)}</p>` : `<p class="cs-meilleur">${vu(K.meilleur, a)}</p>`;
    return `<div class="cs-sortie cs-fin"><div class="cs-bilan">
      <header><span class="cs-medaille ${B.medaille}" aria-hidden="true"><i>★</i></span><div><small>${esc(K.titre)}</small><b>${esc(M[B.medaille])}</b></div></header>
      <dl class="cs-chiffres">${ch(K.tickets, B.tickets)}${ch(K.ca, eur(B.ca))}${ch(K.remises, eur(B.remises))}${ch(K.temps, duree(B.temps))}
        ${ch(K.corrections, B.aides ? `${B.aides} <small>(${esc(sortes.join(', '))})</small>` : esc(K.aucune), 'large')}</dl>
      ${meilleur}<p class="cs-viser">${esc(K.viser[B.medaille])}</p>
      <blockquote class="cs-lecon"><b>${esc(K.appris)}</b>${esc(K.lecons[B.lecon % K.lecons.length])}</blockquote>
      <p class="cs-rejouer">${esc(K.rejouer)}</p>
      <button class="cs-marc" data-a="cs-marc">${esc(K.marc)}</button></div></div>`;
  }
}
