// La caisse caveau de Vitisoft, le jour des portes ouvertes (mission 4 ; Teddy, 28/11/2026 : « saisir les bonnes
// informations de la caisse pour faire les bonnes factures, enfin les bonnes facturettes, les bons tickets aux clients
// qui passent ; une dizaine de clients pour éviter de saouler le joueur »). L'ordinateur du bureau du chai est posé sur la
// table de la caisse, sur le parvis : pc.ouvrir('caisse') l'ouvre directement sur elle (pc.js).
// D'après les deux captures du site (dépôt vitisoft.fr, src/assets/images/captures : vitisoft-caisse-selection-produits,
// vitisoft-caisse-reglement ; fonctionnalites/caisse-caveau.astro) :
// - la fenêtre « Sélection des produits » : une grande touche de couleur par famille (textes.js, PORTES.familles), puis
//   les produits de la famille ; à droite la Quantité et le pavé numérique (1 à 9, 0, 12, 24, Supp), le tarif unitaire,
//   VALIDER et Produit suivant ; à gauche les produits déjà ajoutés et le TOTAL TTC ;
// - la fenêtre « Règlement » : Net à payer, Montant perçu, Restant dû, les modes de paiement en tuiles (pc.js : MODES),
//   puis A4, Facturette ou Par mail.
// La remise (Teddy, 28/11/2026 : « les remises à la fin avant de payer, avec des boutons 5, 10 et 15 %, ça se fera pas
// au niveau de la sélection du produit ») : dans la fenêtre Règlement, d'abord, sur tout le ticket (Sans remise, 5 %,
// 10 %, 15 %), modifiable jusqu'au ticket ; l'affichette du domaine à côté (PORTES.remises : la carte de fidélité, dès 12
// bouteilles de vin, le Club des amis du Clos ; jamais cumulées), avec le compte des bouteilles de la vente. Puis le mode
// de règlement, puis le ticket : trois temps numérotés.
// En haut, le client au comptoir (mission4.js : clientCaisse, sa commande tirée pour la partie ; portes.js le fait venir)
// et ce qu'il demande (sa phrase reste affichée) ; sa fiche remonte (caisse-caveau : « Le client connu remonte au moment
// de l'encaissement, avec son historique et son tarif ») : une pastille, client connu et sa carte de fidélité ou le Club
// des amis du Clos, ou nouveau client (fiche). Le ticket a son numéro, sa propre série (mission4.js : numero ; « Ticket
// N° », pas « Facture N° » : les factures du domaine ont la leur). Le premier est guidé touche par touche (une consigne du jeu, ce qu'il
// faut toucher mis en évidence, comme le Registre phyto) ; les suivants non : il faut l'écouter. Le ticket choisi, la vente
// est vérifiée (mission4.js : encaisser) : le client corrige (sa phrase dans une seconde bulle, qui apprend la règle), ou
// le ticket sort (la facturette qui s'imprime, le tiroir-caisse pour les espèces, ou « envoyé par mail ») et l'écran se
// vide pour le suivant. Après le dixième, le bilan du service (mission4.js : faireBilan) : les chiffres, la médaille, le
// meilleur service, ce que fait la caisse ; « Laisser la caisse à Marc » (on se lève, Marc prend la relève).
// Légèreté : l'écran n'est redessiné qu'à chaque touche, à l'arrivée ou au départ d'un client, quand le ticket montré
// disparaît (pc.js : afficher) ; à chaque image, update ne fait que compter.
import { PORTES as P, PORTES_ORDI as O } from './textes.js';
import { son } from './audio.js';
import { esc, eur } from './outils.js';

const PRODUITS = new Map(P.produits.map(p => [p.id, p]));
const FAMILLES = new Map(P.familles.map(f => [f.id, f]));
const arrondi = x => Math.round(x * 100) / 100;
const BILLETS = [5, 10, 20, 50]; // ce que le client tend en espèces, billet par billet
const TOUCHES = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['0', '12', '24']]; // le pavé de la capture (à droite : Supp sur deux rangs, -, .)
const REMISES = [0, ...P.remises.regles.map(r => r.taux)]; // les boutons de la remise : Sans remise, 5, 10, 15 %
const duree = s => (s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`);

export class Caisse {
  // pc : l'ordinateur (pc.js : MODES, toast, la date)
  constructor(pc, modes) {
    this.pc = pc; this.modes = modes;
    this.clientVu = null; // le client au comptoir à la dernière image (un nouveau : l'écran repart de zéro)
    this.ticket = null; this.tTicket = 0; // le dernier ticket accepté, montré quelques secondes
    this.bilanVu = false; this.bilanSon = false; // le bilan du service fermé (« Laisser la caisse à Marc ») ; sa fanfare jouée
    this.vider();
  }
  // l'écran vide, pour le client suivant
  vider() {
    this.famille = null;   // la famille ouverte (ses produits) ; null : les familles ; 'favoris' : tous les produits
    this.produit = null;   // le produit choisi, pas encore ajouté
    this.q = 1; this.frais = true; // la quantité (1 par défaut, comme la capture) ; frais : la prochaine touche la remplace
    this.lignes = [];      // les produits déjà ajoutés : { id, q }
    this.reglement = false; this.remise = null; this.mode = ''; this.percu = 0; // remise : null tant qu'elle n'est pas choisie
    this.refus = ''; this.refusSorte = ''; // ce que le client vient de dire pour corriger, et sur quoi (mission4.js : verifier)
  }
  get P4() { return this.pc.jeu.portes; }
  prixLigne(l) { return arrondi(PRODUITS.get(l.id).ttc * l.q); }
  // le sous-total (avant remise), la remise en euros, le net à payer (P4 : les montants en centimes, sans écart d'arrondi)
  get brut() { return this.P4.sousTotal(this.lignes.map(l => [l.id, l.q])) / 100; }
  get net() { return this.P4.total(this.lignes.map(l => [l.id, l.q]), this.remise || 0); }
  // le bilan du service attend d'être fermé (mission4.js : releveSur ne fait pas lever le joueur avant)
  get attendBilan() { const P4 = this.P4; return !!(P4 && P4.caisse.bilan) && !this.bilanVu; }

  // à chaque image, l'ordinateur ouvert sur la caisse : le temps de service ; rend vrai s'il faut redessiner (un client
  // arrive ou s'en va, le ticket montré disparaît)
  update(dt) {
    let r = false;
    const P4 = this.P4;
    if (!P4) return false;
    P4.compterService(dt);
    if (this.ticket) { this.tTicket -= dt; if (this.tTicket <= 0) { this.ticket = null; r = true; } }
    const C = P4.clientCaisse, id = C ? C.id : null;
    if (id !== this.clientVu) { this.clientVu = id; this.refus = ''; this.refusSorte = ''; r = true; }
    return r;
  }

  /* ------------------------------------------------------------ les touches */
  // a : le data-a découpé (['cs-famille', 'rouges']...) ; pc.js joue le petit clic de chaque touche
  action(a) {
    const [nom, x] = a;
    if (this.ticket && nom !== 'cs-fermer-ticket') { this.ticket = null; } // (toucher l'écran range le ticket montré)
    switch (nom) {
      case 'cs-fermer-ticket': this.ticket = null; return;
      case 'cs-famille': this.famille = x; return;
      case 'cs-favoris': this.famille = 'favoris'; return;
      case 'cs-retour': this.famille = null; return;
      case 'cs-produit': this.produit = this.produit === x ? null : x; return;
      case 'cs-cible': this.frais = true; return; // (toucher la quantité : la prochaine touche la remplace)
      case 'cs-touche': return this.touche(x);
      case 'cs-supp': this.q = Math.floor(this.q / 10); this.frais = false; return;
      case 'cs-suivant':
        if (!this.ajouter()) { son.jouer('erreur'); this.pc.toast(O.caisse.choisir); }
        return;
      case 'cs-valider':
        this.ajouter();
        if (!this.lignes.length) { son.jouer('erreur'); this.pc.toast(O.caisse.rien); return; }
        this.reglement = true; return; // (la remise, le mode et les billets déjà choisis restent : on revient corriger)
      case 'cs-suppr': this.lignes.splice(Number(x), 1); return;
      case 'cs-sortir': this.reglement = false; this.refusSorte = ''; return;
      case 'cs-remise': this.remise = Number(x); son.caisse('remise'); return;
      case 'cs-mode':
        if (this.remise === null) { son.jouer('erreur'); this.pc.toast(O.caisse.remiseDabord); return; }
        if (this.mode !== x) this.percu = 0;
        this.mode = x; return;
      case 'cs-billet': if (this.mode === 'especes') this.percu += Number(x); return;
      case 'cs-effacer': this.percu = 0; return;
      case 'cs-ticket': return this.encaisser(x);
      case 'cs-marc': this.bilanVu = true; this.pc.lever(); return; // (mission4.js : releveSur, Marc prend la caisse)
    }
  }
  touche(t) {
    if (t === '12' || t === '24') { this.q = Number(t); this.frais = true; return; }
    const v = this.frais ? Number(t) : this.q * 10 + Number(t);
    if (v > 999) return;
    this.q = v; this.frais = false;
  }
  // le produit choisi passe dans les produits déjà ajoutés ; on revient aux familles pour le suivant
  ajouter() {
    if (!this.produit || this.q <= 0) return false;
    this.lignes.push({ id: this.produit, q: this.q });
    this.produit = null; this.famille = null; this.q = 1; this.frais = true;
    return true;
  }
  // le ticket choisi : la vente vérifiée par la mission (mission4.js : encaisser)
  encaisser(ticket) {
    const P4 = this.P4, C = P4.clientCaisse;
    if (this.remise === null) { son.jouer('erreur'); this.pc.toast(O.caisse.remiseDabord); return; }
    if (!this.mode) { son.jouer('erreur'); this.pc.toast(O.caisse.mode); return; }
    if (!C) { son.jouer('erreur'); this.pc.toast(O.caisse.personne); return; }
    const esp = this.mode === 'especes';
    const r = P4.encaisser({ lignes: this.lignes.map(l => [l.id, l.q]), remise: this.remise, paiement: this.mode, percu: esp ? this.percu : this.net, ticket });
    if (r) { this.refus = r; this.refusSorte = P4.caisse.derniere; son.jouer('erreur'); return; }
    const t = P4.caisse.tickets[P4.caisse.tickets.length - 1];
    this.ticket = { ...t, n: t.n || P4.caisse.tickets.length, nouveau: !!C.nouveau, heure: this.pc.jeu.heureTxt };
    this.tTicket = ticket === 'mail' ? 2.6 : 3.4;
    if (esp) son.caisse('tiroir');
    if (ticket === 'mail') son.jouer('envoye'); else son.caisse('imprimante');
    this.vider();
    this.clientVu = null; // (le client servi s'en va : portes.js, servi)
  }

  /* ------------------------------------------------------------ le guidage du premier client */
  // ce qu'il faut toucher maintenant pour la commande du client C : { cle, txt } (cle : le data-a de la touche)
  guide(C) {
    const G = O.caisse.guide, voulu = new Map(), saisi = new Map();
    for (const [id, q] of C.achats) voulu.set(id, (voulu.get(id) || 0) + q);
    for (const l of this.lignes) saisi.set(l.id, (saisi.get(l.id) || 0) + l.q);
    const nom = id => PRODUITS.get(id).nom;
    const faux = this.lignes.findIndex(l => !voulu.has(l.id) || saisi.get(l.id) !== voulu.get(l.id));
    const manque = C.achats.filter(([id]) => !saisi.has(id));
    if (this.reglement) {
      if (faux >= 0 || manque.length) return { cle: 'cs-sortir', txt: G.sortir };
      if (this.remise !== C.remise) return { cle: 'cs-remise:' + C.remise, txt: G.remise(C.remise, C.du.nom, C.fem) };
      if (this.mode !== C.paiement) return { cle: 'cs-mode:' + C.paiement, txt: G.mode(G.comment[C.paiement], this.modes.find(m => m[0] === C.paiement)[1]) };
      if (C.paiement === 'especes' && this.percu !== C.percu) {
        if (this.percu > C.percu) return { cle: 'cs-effacer', txt: G.percu(C.percu) };
        const b = [...BILLETS].reverse().find(v => v <= C.percu - this.percu);
        return { cle: 'cs-billet:' + b, txt: G.percu(C.percu) };
      }
      return { cle: 'cs-ticket:' + C.ticket, txt: G.ticket(C.ticket) };
    }
    if (faux >= 0) return { cle: 'cs-suppr:' + faux, txt: G.enTrop(nom(this.lignes[faux].id)) };
    if (!manque.length) return { cle: 'cs-valider', txt: G.valider };
    const [id, q] = manque[0];
    if (this.produit === id) {
      if (this.q !== q) return { cle: q === 12 || q === 24 ? 'cs-touche:' + q : this.prochaine(String(q), this.q), txt: G.quantite(q) };
      return manque.length === 1 ? { cle: 'cs-valider', txt: G.valider } : { cle: 'cs-suivant', txt: G.suivant };
    }
    const f = PRODUITS.get(id).famille;
    if (this.famille === f || this.famille === 'favoris') return { cle: 'cs-produit:' + id, txt: G.produit(nom(id)) };
    return { cle: 'cs-famille:' + f, txt: G.famille(nom(id), FAMILLES.get(f).nom) };
  }
  // la touche suivante pour écrire s au pavé, d'après la valeur v déjà là (Supp si elle ne commence pas pareil)
  prochaine(s, v) {
    const deja = this.frais ? '' : String(v);
    return s.startsWith(deja) && deja.length < s.length ? 'cs-touche:' + s[deja.length] : 'cs-supp';
  }

  // la pastille de la fiche client (O.caisse.fiche) : nouveau client ; client connu, et sa carte de fidélité ou le Club
  fiche(C) {
    const F = O.caisse.fiche, t = C.nouveau ? F.nouveau : C.club ? `${F.connu} · ${F.club}` : C.carte ? `${F.connu} · ${F.carte}` : F.connu;
    return `<span class="cs-fiche${C.nouveau ? ' nouveau' : C.club ? ' club' : C.carte ? ' carte' : ''}" title="${esc(F.titre)}">${esc(t)}</span>`;
  }

  /* ------------------------------------------------------------ l'écran */
  html() {
    const P4 = this.P4, C = P4 ? P4.clientCaisse : null, premier = C && P4.caisse.i === 0;
    const g = premier ? this.guide(C) : null, gd = cle => (g && g.cle === cle ? ' guide' : '');
    // le client au comptoir : son nom, ce qu'il demande (affiché tant qu'il est là), ce qu'il vient de dire pour corriger
    const fini = P4 && P4.caisse.i >= P.clients.length;
    const client = C ? `<div class="cs-client"><i class="cs-av" style="background:${C.coul}">${esc(C.ini)}</i><div class="cs-paroles"><b>${esc(C.nom)}</b>${this.fiche(C)}
        <p class="cs-dit">${esc(C.dit)}</p>${this.refus ? `<p class="cs-refus">${esc(this.refus)}</p>` : ''}</div><span class="cs-rang">${O.caisse.rang(P4.caisse.i + 1, P.clients.length)}</span></div>`
      : `<div class="cs-client vide"><i class="cs-av"></i><b>${esc(fini ? O.caisse.finie : O.caisse.attente)}</b></div>`;
    const consigne = g ? `<p class="consigne cs-consigne">${esc(g.txt)}</p>` : '';
    // à gauche, les produits déjà ajoutés et le total (avant la remise : elle se choisit au règlement)
    const lignes = this.lignes.map((l, i) => `<li><button class="cs-x${gd('cs-suppr:' + i)}" data-a="cs-suppr:${i}" aria-label="Enlever">×</button>
        <span>${l.q} × ${esc(PRODUITS.get(l.id).nom)}</span><b>${eur(this.prixLigne(l))}</b></li>`).join('');
    const gauche = `<aside class="cs-gauche"><b class="cs-deja">Produits déjà ajoutés</b><ul class="cs-lignes">${lignes}</ul>
      <p class="cs-total"><span>TOTAL TTC :</span><b>${eur(this.brut)}</b></p></aside>`;
    // au milieu, les familles en grandes touches de couleur, ou les produits de la famille ouverte
    const touche = (cle, nom, f, on = false) => `<button class="cs-t${on ? ' on' : ''}${gd(cle)}" data-a="${cle}" style="--c:${f.c};--e:${f.encre || '#1b1b1b'}">${esc(nom)}</button>`;
    const grille = this.famille ? P.produits.filter(p => this.famille === 'favoris' || p.famille === this.famille)
      .map(p => touche('cs-produit:' + p.id, p.nom, FAMILLES.get(p.famille), this.produit === p.id).replace('</button>', `<small>${eur(p.ttc)}</small></button>`)).join('')
      : P.familles.map(f => touche('cs-famille:' + f.id, f.nom, f)).join('');
    const centre = `<div class="cs-centre"><div class="cs-outils"><button class="cs-ret" data-a="cs-retour" aria-label="Retour aux familles"${this.famille ? '' : ' disabled'}>
        <svg viewBox="0 0 24 24"><path d="M11 5l-7 7 7 7M4 12h16" fill="none" stroke="#fff" stroke-width="3.2"/></svg></button>
        <button class="cs-fav" data-a="cs-favoris">Favoris</button><span class="cs-rech">Rech universelle :<i></i></span></div>
      ${this.famille && this.famille !== 'favoris' ? `<p class="cs-fam">${esc(FAMILLES.get(this.famille).nom)}</p>` : ''}<div class="cs-grille${this.famille ? ' produits' : ''}">${grille}</div></div>`;
    // à droite, la quantité, le pavé numérique, le tarif et le montant de la ligne, VALIDER et Produit suivant
    const pr = this.produit ? PRODUITS.get(this.produit) : null, unit = pr ? pr.ttc : 0;
    const pave = TOUCHES.map((r, i) => r.map(t => `<button class="${gd('cs-touche:' + t).trim()}" data-a="cs-touche:${t}">${t}</button>`).join('')
      + (i === 0 ? `<button class="cs-supp${gd('cs-supp')}" data-a="cs-supp">Supp</button>` : i === 2 ? '<button disabled>-</button>' : i === 3 ? '<button disabled>.</button>' : '')).join('');
    const droite = `<div class="cs-droite"><div class="cs-qte"><span>Quantité</span><button class="cs-champ actif" data-a="cs-cible:q">${this.q || ''}</button></div><div class="cs-pave">${pave}</div>
      <div class="cs-prix"><p class="cs-choisi">${pr ? esc(pr.nom) : esc(O.caisse.aucun)}</p>
        <label>Tarif unitaire :<b>${pr ? eur(unit) : ''}</b></label>
        <label>Montant :<b>${pr ? eur(arrondi(unit * this.q)) : ''}</b></label></div>
      <button class="cs-valider${gd('cs-valider')}" data-a="cs-valider"><i>✓</i>VALIDER</button>
      <button class="cs-suivant${gd('cs-suivant')}" data-a="cs-suivant"><i>+</i>Produit Suivant</button></div>`;
    const bilan = this.attendBilan && !this.ticket ? this.vueBilan() : '';
    return `<div class="cs">${client}${consigne}<div class="cs-corps">${centre}${droite}${gauche}</div></div>
      ${this.reglement ? this.fenReglement(C, gd, client + consigne) : ''}${this.ticket ? this.vueTicket() : ''}${bilan}`;
  }
  // La fenêtre Règlement de la caisse (la capture) : le sous-total, la remise, le net, le montant perçu (les billets,
  // pour les espèces), le rendu ; puis en trois temps : 1, la remise sur tout le ticket (avec l'affichette du domaine) ;
  // 2, le mode de règlement ; 3, le ticket : A4, Facturette ou Par mail. client : le client et la consigne du guide (au
  // premier client), repris en haut de la fenêtre
  fenReglement(C, gd, client) {
    const net = this.net, brut = this.brut, esp = this.mode === 'especes', percu = this.mode ? (esp ? this.percu : net) : 0;
    const reste = arrondi(Math.max(0, net - percu)), rendu = arrondi(Math.max(0, percu - net)), choisie = this.remise !== null, E = O.caisse.etapes;
    const remises = REMISES.map(r => `<button class="cs-rm${this.remise === r ? ' on' : ''}${r ? '' : ' sans'}${gd('cs-remise:' + r)}" data-a="cs-remise:${r}">${r ? r + ' %' : esc(O.caisse.sansRemise)}</button>`).join('');
    const R = P.remises, b = this.P4.bouteilles(this.lignes.map(l => [l.id, l.q]));
    const affichette = `<aside class="cs-affichette"><b>${esc(R.affichette)}</b>${R.regles.map(x => `<p><span>${esc(x.nom)}</span><b>${x.taux} %</b></p>`).join('')}
      <small>${esc(R.note)}</small><em>${esc(O.caisse.compte(b))}</em></aside>`;
    const modes = this.modes.map(([id, t, svg]) => `<button class="vs-mode${this.mode === id ? ' on' : ''}${choisie ? '' : ' attente'}${gd('cs-mode:' + id)}" data-a="cs-mode:${id}">${svg}<span>${esc(t)}</span></button>`).join('');
    const billets = esp ? `<div class="cs-billets"><span>${esc(O.caisse.billets)}</span>${BILLETS.map(v => `<button class="${gd('cs-billet:' + v).trim()}" data-a="cs-billet:${v}">${v} €</button>`).join('')}
      <button class="cs-eff${gd('cs-effacer')}" data-a="cs-effacer">Effacer</button></div>` : '';
    const T = (id, t, svg) => `<button class="cs-tk${this.mode ? '' : ' attente'}${gd('cs-ticket:' + id)}" data-a="cs-ticket:${id}">${svg}<span>${t}</span></button>`;
    const S = d => `<svg viewBox="0 0 24 24" fill="#fff">${d}</svg>`;
    const tickets = T('a4', 'A4', S('<path d="M7 3h10v5H7z"/><path d="M3 9h18v8h-3v4H6v-4H3z" fill-rule="evenodd"/><path d="M8 15h8v4H8z" fill="#2b6a8f"/>'))
      + T('facturette', 'Facturette', S('<path d="M6 2h12v20l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5L6 22z"/><path d="M9 7h6M9 10.5h6M9 14h4" stroke="#2b6a8f" stroke-width="1.6"/>'))
      + T('mail', 'Par mail', S('<path d="M12 3a9 9 0 1 0 5 16.5l-1-1.6A7.2 7.2 0 1 1 19.2 12v1.2a1.7 1.7 0 0 1-3.4 0V7.6h-1.7v.9a4.3 4.3 0 1 0 .4 6.3 3.4 3.4 0 0 0 6.4-1.6V12A9 9 0 0 0 12 3zm0 11.6a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2z"/>'));
    const etape = (n, fait, corps) => `<section class="cs-etape${fait ? ' fait' : ''}"><h4><i>${n}</i>${esc(E[n - 1])}</h4>${corps}</section>`;
    return `<div class="vs-modal cs-modal"><section class="vs-reg cs-reg"><header class="win-titre"><span>Règlement</span></header><div class="cs-reg-corps">
      ${client}
      <div class="vs-champs"><label>${esc(O.caisse.ticketN)}<b>${esc(this.P4.numero(this.P4.caisse.tickets.length + 1))}</b></label><label>Sous-total :<b>${eur(brut)}</b></label>
        <label>Remise${choisie && this.remise ? ` ${this.remise} %` : ''} :<b>${choisie && this.remise ? '-' + eur(arrondi(brut - net)) : eur(0)}</b></label><label class="net">Net à Payer :<b>${eur(net)}</b></label>
        <label class="rouge">Montant Perçu :<b>${eur(percu)}</b></label><label>${rendu ? 'Rendu :' : 'Restant dû :'}<b>${eur(rendu || reste)}</b></label></div>
      <button class="vs-sortir${gd('cs-sortir')}${this.refusSorte === 'produits' ? ' rappel' : ''}" data-a="cs-sortir"><i>✕</i>Sortir</button>
      <div class="cs-temps">${etape(1, choisie, `<div class="cs-remise"><div class="cs-remises">${remises}</div>${affichette}</div>`)}
      <div class="cs-temps-d">${etape(2, !!this.mode, `<div class="vs-modes">${modes}</div>${billets}`)}${etape(3, false, `<div class="cs-tickets">${tickets}</div>`)}</div></div></div></section></div>`;
  }
  // le ticket qui vient de sortir : la facturette (imprimée), ou le ticket parti par mail ; la remise y est
  vueTicket() {
    const t = this.ticket, nomRemise = id => (P.remises.regles.find(x => x.id === id) || {}).nom || '';
    const st = t.sousTotal ?? arrondi(t.lignes.reduce((s, [id, q]) => s + PRODUITS.get(id).ttc * q, 0));
    if (t.ticket === 'mail') {
      return `<div class="cs-sortie" data-a="cs-fermer-ticket"><div class="cs-mail"><b>@</b><p>${esc(O.caisse.mail(t.nom))}</p>${t.nouveau ? `<p class="cs-nouv">${esc(O.caisse.nouveau(t.nom))}</p>` : ''}<p class="cs-mt">${eur(t.total)}</p><small>${esc(O.caisse.ticketN)} ${esc(this.P4.numero(t.n))}</small>
        ${t.remise ? `<p class="cs-rem-mail">Remise ${t.remise} % : -${eur(arrondi(st - t.total))}</p>` : ''}</div></div>`;
    }
    const lignes = t.lignes.map(([id, q]) => { const p = PRODUITS.get(id); return `<p><span>${q} x ${esc(p.nom)}</span><span>${eur(p.ttc * q)}</span></p>`; }).join('');
    const rem = t.remise ? `<p><span>Sous-total</span><span>${eur(st)}</span></p><p class="rem"><span>Remise ${t.remise} %<small>${esc(nomRemise(t.motif))}</small></span><span>-${eur(arrondi(st - t.total))}</span></p>` : '';
    return `<div class="cs-sortie" data-a="cs-fermer-ticket"><div class="cs-facturette"><b>${esc(P.domaine)}</b><small>${esc(this.pc.dateTicket)} · ${esc(t.heure)} · ${esc(O.caisse.ticketN)} ${esc(this.P4.numero(t.n))}</small>
      <hr>${lignes}${rem}<hr><p class="tot"><span>TOTAL TTC</span><span>${eur(t.total)}</span></p>
      <p><span>${esc(P.paiements[t.paiement])}</span><span>${eur(t.paiement === 'especes' ? t.total + t.rendu : t.total)}</span></p>
      ${t.rendu ? `<p><span>Rendu</span><span>${eur(t.rendu)}</span></p>` : ''}<hr><small>${esc(O.caisse.merci)}</small></div></div>`;
  }
  // Le bilan du service, après le dixième ticket (mission4.js : faireBilan) : la médaille, les chiffres, ce qu'il faut
  // surveiller (les corrections par sorte), le meilleur service, de quoi viser mieux, ce que fait la caisse dans Vitisoft
  // (une leçon sourcée, une autre à chaque partie) ; « Laisser la caisse à Marc »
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
        ${ch(K.corrections, B.corrections ? `${B.corrections} <small>(${esc(sortes.join(', '))})</small>` : esc(K.aucune), 'large')}</dl>
      ${meilleur}<p class="cs-viser">${esc(K.viser[B.medaille])}</p>
      <blockquote class="cs-lecon"><b>${esc(K.appris)}</b>${esc(K.lecons[B.lecon % K.lecons.length])}</blockquote>
      <p class="cs-rejouer">${esc(K.rejouer)}</p>
      <button class="cs-marc" data-a="cs-marc">${esc(K.marc)}</button></div></div>`;
  }
}
