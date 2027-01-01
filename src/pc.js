// Le portable du bureau du chai : le bureau d'un ordinateur (fond d'écran, icônes, barre des tâches à l'heure du jeu).
// Quatre icônes (et Brevo, une fois la campagne de la mission 4 créée) : Vitisoft, le logiciel installé (une icône sur le
// bureau, pas un onglet : Teddy, 24/11/2026), et, dans le
// navigateur, Le bureau, l'extension web de Vitisoft (les appels partent du téléphone), Viticode et Soluphyto
// (Teddy, 28/11/2026 : « accessibles et utilisables depuis l'ordinateur aussi, dans toutes les missions ») : les mêmes
// écrans que sur le téléphone, le même compte (telephone.js : vuePortable), chaque fenêtre là où on l'a laissée (ecrans).
// Assis, l'icône de l'appli que la mission attend est mise en évidence (main.js : jeu.appliPC). L'interface de Vitisoft suit les captures du site (textes.js, VITISOFT) : barre noire, menu à
// gauche par rubriques, tableau de bord en tuiles, listes en grilles, fenêtre Règlement aux modes de paiement en tuiles.
// Trois choses à faire dans Vitisoft au retour de la tournée : saisir le règlement du chèque de l'épicerie (Liste des
// factures / Règlements), facturer les commandes signées dans le bureau (Liste des commandes / BL ; Factur-X, puis l'envoi
// de la facture électronique, vers une plateforme agréée), calculer la DRM du mois dernier (DRM / DMS ; à valider ensuite dans CIEL). Le
// journal des ventes et les encaissements partent chez le comptable. Un pense-bête collé sur le bureau de l'ordinateur
// les rappelle ; l'objectif du jeu est repris au-dessus de l'écran (le portable cache celui du jeu).
// La mission 4, les portes ouvertes (Teddy, 28/11/2026 ; mission4.js tient l'état, textes.js PORTES et PORTES_ORDI) :
// - le ciblage dans Vitisoft, Contacts > Clients / contacts : la recherche multi-critères (les filtres, le compte qui les
//   suit, Rechercher), guidée à chaque fois (une consigne du jeu, ce qu'il faut toucher mis en évidence) ; la sélection
//   et « Créer la campagne » (un clic : la fenêtre Brevo s'ouvre, brevo.js) ; « Créer le courrier » (le publipostage, les
//   étiquettes, « Envoyer en routage ») ;
// - la fenêtre Brevo, dans le navigateur de l'ordinateur (brevo.js) : l'email, le SMS, les relances, le merci ;
// - la caisse caveau, le jour J, l'ordinateur posé sur le parvis (caisse.js) : pc.ouvrir('caisse') l'ouvre directement,
//   plein écran ; ce qui est au jeu (le client, sa phrase, la consigne, l'affichette) au-dessus du portable (#pc-jeu) ;
// - Analyse > Statistiques : les portes ouvertes en chiffres, et « Remercier les visiteurs » (le merci, dans Brevo) ;
// - le lendemain, la facture de dégustation : « Caisse », dans le menu de gauche de Vitisoft, ouvre la même caisse (sa croix
//   y ramène ; les visiteurs du caveau aussi : travaux.js), la feuille de dégustation du bar au-dessus du portable.
// Ce que la mission attend sur l'ordinateur, à chaque instant, se lit dans aFaire() (l'appli, l'action) : l'icône ou la
// fenêtre de la barre des tâches mise en évidence, Vitisoft ouvert sur la bonne vue, les consignes, le pense-bête.
// La mission 3, l'habillage (Teddy, 12/12/2026 et 13/12/2026) : le DAE des palox dans Gamma 2, une fenêtre du navigateur
// (plus bas : gamma... ; à l'aller, le saisir et l'émettre ; au retour, accuser réception de celui de l'imprimerie) ;
// l'intervention d'habillage, Produits / Gestion des stocks / Interventions, et le stock, Produits (interv..., habill... ;
// mission3.js tient l'état).
import { VITISOFT as V, HABILLAGE as HX, PORTES, PORTES_ORDI as O, PORTES_MISSION as PM } from './textes.js';
import { CAVEAU as CV } from './textes.js'; // (les visiteurs du caveau, leur facture à la caisse : travaux.js)
import { VRAC as VX } from './textes.js'; // (la mission 5 : la commande de la coopérative, sa facture, son DAE, la DRM de décembre)
import { MISE as MX } from './textes.js'; // (la mission 6 : l'intervention « Mise en bouteille », interv6)
import { JOURNEES as JX } from './textes.js'; // (le pense-bête des livraisons du jour des invitations)
import { ICONES as IC, famille } from './telephone.js';
import { ICONE_VITISOFT } from './icone-vitisoft.js';
import { son } from './audio.js';
import { $, esc, eur, dateJeu, jourDe } from './outils.js';
import { Caisse } from './caisse.js';
import { Brevo } from './brevo.js';
// la clé d'une ligne de commande dans Vitisoft : l'id d'un client du jour ; le numéro d'une commande hors tournée (un
// prospect du coin peut en avoir plusieurs, le réassort, sous le même id : mission.js, parCle)
const cle = c => c.hors ? c.numero : c.id;

const hl = n => n.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' hL';
const VUES = ['accueil', 'factures', 'commandes', 'drm']; // les écrans où l'on agit ; les autres disent ce qu'ils font
const NOMS = { vitisoft: 'Vitisoft', bureau: 'Le bureau', viticode: 'Viticode', phyto: 'Soluphyto', brevo: 'Brevo', gamma: HX.dae.nom };
const COLLEE = '.vs-main > .vs-consigne, .bv-main > .bv-consigne, .gm-main > .gm-consigne'; // (la consigne collée en haut d'une fenêtre : repliable)
const NAVIGATEUR = ['bureau', 'viticode', 'phyto']; // (les fenêtres du navigateur : les écrans du téléphone ; Brevo aussi, à part)
// l'icône de Vitisoft : le O du logo, un cercle ouvert en haut ; Brevo : une enveloppe (son logo n'est pas imité)
const ICONES = { vitisoft: `<img src="${ICONE_VITISOFT}" alt="" draggable="false">`, bureau: IC.bureau, viticode: IC.viticode, phyto: IC.phyto,
  brevo: '<svg viewBox="0 0 24 24"><rect x="3" y="5.5" width="18" height="13" rx="2" fill="#fff"/><path d="M3.8 6.6l8.2 6.4 8.2-6.4" fill="none" stroke="#3d4f66" stroke-width="1.8"/></svg>',
  // Gamma 2 (mission 3 : le DAE des palox) : une feuille et une flèche qui part (rien de l'État n'est imité)
  gamma: '<svg viewBox="0 0 24 24"><path d="M4 2.5h9.5l4 4V12H4z" fill="#fff"/><path d="M6.6 6.5h5M6.6 9.2h8" stroke="#2f5b66" stroke-width="1.4"/><path d="M3 16.5h13v-3l5 4.8-5 4.8v-3H3z" fill="#fff"/></svg>' };
// mission 4 : les étapes de la préparation (les invitations, sur l'ordinateur du bureau du chai)
const CAISSE = ['caisse', 'caisseJ', 'degustation']; // (ce qui se fait à la caisse de Vitisoft : « Caisse », dans son menu)
const PREPA = ['message', 'ciblage', 'campagne', 'courrier', 'relances'];
// les modes de paiement de la fenêtre Règlement, dans l'ordre des captures
const S = d => `<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2">${d}</svg>`;
const MODES = [
  // (les icônes de la capture : le billet de 100 et les pièces, le chèque et le stylo, la carte, le sans contact, le bon
  // d'achat, la flèche du virement, l'étoile)
  ['especes', 'ESPECES', '<svg viewBox="0 0 24 24" fill="#fff"><text x="1.6" y="9" font-size="9.4" font-weight="700" font-family="Arial,sans-serif">100</text><path d="M1.6 10.6h12.6v1.3H1.6zM1.6 13h10v1.3h-10z"/><ellipse cx="7" cy="18.9" rx="4.3" ry="1.7"/><ellipse cx="17.6" cy="12.4" rx="4.6" ry="1.8"/><ellipse cx="17.6" cy="15.6" rx="4.6" ry="1.8"/><ellipse cx="17.6" cy="18.8" rx="4.6" ry="1.8"/><path d="M13 12.4v6.4M22.2 12.4v6.4" stroke="#fff" stroke-width=".6"/></svg>'],
  ['cheque', 'CHEQUE', '<svg viewBox="0 0 24 24"><rect x="1.5" y="8" width="21" height="12" rx="1" fill="#fff"/><path d="M12 13h8M12 16h8M4 16h5" stroke="#1da078" stroke-width="1.3"/><path d="M3.2 12.6l8.4-8.4 2.3 2.3-8.4 8.4-3 .7z" fill="#fff" stroke="#1da078" stroke-width=".9"/></svg>'],
  ['carte', 'CARTE', '<svg viewBox="0 0 24 24"><rect x="1.5" y="5" width="21" height="14.5" rx="1.2" fill="#fff"/><rect x="1.5" y="9" width="21" height="3.2" fill="#1da078"/></svg>'],
  ['sans', 'CARTE sans contact', '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><circle cx="6" cy="11" r="2.4" fill="#fff" stroke="none"/><path d="M11 6.2a7 7 0 0 1 0 9.6M15.4 3a11.5 11.5 0 0 1 0 16"/></svg>'],
  ['bons', 'Bons d\'achats', '<svg viewBox="0 0 24 24"><path d="M3 12.5L12.8 2.7h7.6v7.6L10.6 20.1z" fill="#fff"/><circle cx="16.4" cy="6.7" r="1.7" fill="#1da078"/><path d="M8.5 13.6l5.2-5.2M10.6 15.7l5.2-5.2" stroke="#1da078" stroke-width="1.4"/></svg>'],
  ['virement', 'VIREMENT', '<svg viewBox="0 0 24 24" fill="#fff"><path d="M21 5.5c-7.2-1.4-12.6 2.6-12.8 9.7H4.6l5.6 6.4 5.6-6.4h-3.6c.3-4.4 3.6-7.2 8.8-6.9z"/></svg>'],
  ['divers', 'DIVERS', '<svg viewBox="0 0 24 24"><path d="M12 2l3 7h7l-5.6 4.6 2 7.4-6.4-4.4-6.4 4.4 2-7.4L2 9h7z" fill="#fff"/></svg>'],
];

export class PC {
  constructor(jeu) {
    this.jeu = jeu; this.el = $('pc'); this.elObj = $('pc-obj'); this.ouvert = false;
    // les fenêtres ouvertes (dans l'ordre de la barre des tâches), celle de devant (null : le bureau de l'ordinateur),
    // l'icône à ouvrir (mise en évidence)
    this.ouvertes = []; this.fenetre = null; this.conseil = null;
    this.ecrans = { bureau: 'bureau', viticode: 'viticode', phyto: 'phyto' }; // (l'écran où chaque fenêtre du navigateur en est)
    this.vue = 'accueil'; this.reglement = false; this.mode = ''; this.envoi = null; this.tEnvoi = 0; this.tDrm = 0;
    this.obj = ''; this.heure = '';
    // mission 4 : l'écran ('bureau' : le bureau de l'ordinateur et ses fenêtres ; 'caisse' : la caisse en plein écran, le
    // portable sur le parvis), la caisse, la fenêtre Brevo, les statistiques déjà vues ; surLever : ce que la mission
    // veut savoir quand on se lève (le portable sur le parvis : mission4.js)
    this.ecran = 'bureau'; this.caisse = new Caisse(this, MODES); this.brevo = new Brevo(this); this.statsVues = false; this.merciVu = false; this.surLever = null;
    // mission 3 : la fenêtre Gamma 2, son onglet ('creer', 'recus') et l'attente du DAE qu'on émet
    this.gmOnglet = 'creer'; this.gmAttente = 0;
    // au-dessus du portable, ce qui est au jeu à la caisse (caisse.js : panneau) ; l'écran du portable prend la hauteur qui
    // reste dessous (--pj : sa hauteur ; hauteurJeu, relevée à chaque dessin de la caisse et quand la fenêtre change de taille)
    this.elJeu = $('pc-jeu'); this.hJeu = -1;
    if (this.elJeu && window.ResizeObserver) new ResizeObserver(() => { if (this.hauteurJeu() && this.ouvert && this.ecran === 'caisse') { this.dernierGuide = ''; this.montrerGuide(); } }).observe(this.elJeu);
    // un message de l'ordinateur (un refus, un envoi fait), par-dessus l'écran redessiné
    this.elToast = document.createElement('p'); this.elToast.className = 'pc-toast'; this.elToast.setAttribute('role', 'status'); this.el.querySelector('.moniteur').appendChild(this.elToast);
    this.el.addEventListener('click', e => {
      // (01/01/2027) la consigne collée en haut de Vitisoft, de Brevo, de Gamma : un toucher la replie sur une ligne, un autre la rouvre
      const cs = e.target.closest(COLLEE);
      if (cs) { this.pli = this.pli === cs.textContent ? '' : cs.textContent; cs.classList.toggle('plie', !!this.pli); return; }
      const b = e.target.closest('[data-a]');
      if (!b || b.disabled) return;
      e.preventDefault(); son.jouer('tap');
      const a = b.dataset.a.split(':'), [nom, arg] = a, m = this.jeu.mission, tel = this.jeu.tel;
      // l'ordinateur : ouvrir une icône, passer d'une fenêtre à l'autre, réduire, fermer, se lever
      if (nom === 'quitter') { this.lever(); return; }
      // mission 4 : la caisse (caisse.js), la fenêtre Brevo (brevo.js), le ciblage, le courrier et les statistiques
      if (nom.startsWith('cs-')) { this.caisse.action(a); this.afficher(); return; }
      if (nom.startsWith('bv-')) { this.brevo.action(a); this.afficher(); return; }
      if (nom.startsWith('po-')) { this.actionPortes(a); this.afficher(); return; }
      if (nom.startsWith('iv-')) { this.actionInterv(a); this.afficher(); return; } // (mission 3 : l'intervention d'habillage)
      if (nom.startsWith('gm-')) { this.actionGamma(a); this.afficher(); return; } // (mission 3 : le DAE des palox, Gamma 2)
      if (nom.startsWith('vx-')) { this.actionVrac(nom); this.afficher(); return; } // (la mission 5)
      if (nom === 'vue' && arg === 'caisse') { this.ouvrirCaisse(); this.afficher(); return; } // (« Caisse », dans le menu de Vitisoft)
      if (nom === 'lancer') { this.lancer(arg); this.afficher(); return; }
      if (nom === 'tache') { this.fenetre = this.fenetre === arg ? null : arg; this.afficher(); return; }
      if (nom === 'reduire') { this.fenetre = null; this.afficher(); return; }
      if (nom === 'fermerF') {
        // Vitisoft fermé quand tout est fait au retour de la tournée : on se lève, c'est la fin de la mission
        if (arg === 'vitisoft' && m.toutFait && m.etape === 'pc') { this.lever(); return; }
        if (arg === 'vitisoft' && this.habill.etape === 'fin') { this.lever(); return; } // (mission 3 : l'habillage noté)
        this.ouvertes = this.ouvertes.filter(f => f !== arg); this.fenetre = this.ouvertes[0] || null;
        this.afficher(); return;
      }
      const w = this.fenetre;
      if (NAVIGATEUR.includes(w)) {
        // un appel part du téléphone, le bon de livraison s'y signe (on revient ensuite au portable, bureau.js) ; le reste se
        // fait ici, comme sur le téléphone
        if (w === 'bureau' && nom === 'rappel' && m.client(arg)?.mode === 'appel') { if (m.appelEnCours) return; this.fermer(); tel.ouvrir('bureau'); m.rappel(arg); return; }
        if (w === 'bureau' && nom === 'r-appel') { if (m.appelEnCours) return; this.fermer(); tel.ouvrir('bureau'); tel.action(b.dataset.a); return; } // (un restaurateur du coin)
        if (w === 'bureau' && nom === 'tv-aller') { this.lever(); tel.action(b.dataset.a); return; } // (un travail du domaine : on se lève, le GPS y mène)
        if (w === 'bureau' && nom === 'v5-appel') { if (m.appelEnCours) return; this.fermer(); tel.ouvrir('bureau'); tel.action(b.dataset.a); return; } // (la coopérative, mission 5)
        if (w === 'bureau' && nom === 'bl') { if (m.blPret) { this.fermer(); tel.ouvrir('bl'); } return; }
        if (nom === 'accueil') return;
        tel.app = this.ecrans[w];
        tel.action(b.dataset.a);
        if (famille(tel.app) === w) this.ecrans[w] = tel.app;
        // le QR code envoyé à l'imprimerie depuis l'ordinateur : on reste dans Viticode, sa réponse viendra au téléphone
        if (nom === 'vc-envoyer') { this.ecrans.viticode = 'vcQr'; this.afficher(); tel.toast(HX.app.envoyeOrdi); return; }
        this.afficher();
        return;
      }
      if (nom === 'vue') { this.voir(arg); this.reglement = false; }
      else if (nom === 'ouvrirReg') { this.reglement = true; this.mode = ''; }
      else if (nom === 'sortirReg') this.reglement = false;
      else if (nom === 'regler') m.saisirReglement();
      else if (nom === 'mode') this.mode = arg;
      else if (nom === 'fac') m.facturer(arg);
      else if (nom === 'env' && !this.envoi) { this.envoi = arg; this.tEnvoi = 1.1; son.jouer('envoi'); }
      else if (nom === 'drm') { m.calculerDRM(); this.tDrm = 1.4; }
      this.afficher();
    });
  }
  // s'asseoir : app, l'icône à mettre en évidence (on arrive sur le bureau de l'ordinateur, les fenêtres déjà ouvertes
  // restent dans la barre) ; sans app, on revient au portable tel qu'on l'a laissé (après un appel). Mission 4 : 'caisse'
  // ouvre directement la caisse, en plein écran (le portable sur le parvis) ; le jour des statistiques, le portable
  // s'ouvre sur Vitisoft, Analyse > Statistiques (la caisse est finie)
  // (parMenu : le jour J, la première fois, Vitisoft s'ouvre et l'on touche « Caisse » dans son menu)
  ouvrir(app, parMenu = false) {
    const P4 = this.jeu.portes;
    if (app === 'caisse' && P4 && P4.etape === 'stats') { this.ecran = 'bureau'; this.conseil = null; this.lancer('vitisoft'); this.voir('statistiques'); }
    else if (app === 'caisse' && parMenu) { this.ecran = 'bureau'; this.conseil = null; this.lancer('vitisoft'); this.voir('accueil'); }
    else if (app === 'caisse') this.ouvrirCaisse();
    else if (app) { this.ecran = 'bureau'; this.conseil = app; this.fenetre = null; }
    if (!this.gmIcone && this.ouvertes.includes('gamma')) { this.ouvertes = this.ouvertes.filter(x => x !== 'gamma'); if (this.fenetre === 'gamma') this.fenetre = null; } // (la mission 3 finie)
    this.elToast.classList.remove('vu'); // (sinon, l'ordinateur rouvert rejoue le dernier message : son animation repart)
    this.ouvert = true; this.el.hidden = false; this.obj = ''; this.update(0); this.afficher();
  }
  // (le message du bas oublié : caché puis montré, son animation repartait, et l'on relisait au retour le dernier message)
  fermer() { this.ouvert = false; this.el.hidden = true; this.elToast.classList.remove('vu'); this.el.classList.remove('caisse'); if (this.elJeu) this.elJeu.hidden = true; }
  // la caisse, plein écran : « Caisse » dans le menu de gauche de Vitisoft (Teddy, 26/12/2026 : « la caisse de Vitisoft est
  // dans vitisoft, il y a un outil caisse dans le bandeau à gauche ») ; sa croix ramène à Vitisoft (caisse.js : fenetre)
  ouvrirCaisse() { this.ecran = 'caisse'; this.caisse.clientVu = null; }
  fermerCaisse() { this.ecran = 'bureau'; if (this.ouvertes.includes('vitisoft')) this.fenetre = 'vitisoft'; else this.lancer('vitisoft'); this.afficher(); }
  // les visiteurs du caveau attendent leur facture (travaux.js : Caveau), ou null
  get caveau() { const T = this.jeu.travaux, c = T && T.caveau; return c && c.enAttente ? c : null; }
  // la hauteur de ce qui est au jeu au-dessus du portable, si elle a changé (rend vrai) : l'écran du portable prend le reste
  hauteurJeu() {
    const h = this.elJeu && !this.elJeu.hidden ? this.elJeu.offsetHeight : 0;
    if (h === this.hJeu) return false;
    this.hJeu = h; this.el.style.setProperty('--pj', h + 'px');
    return true;
  }
  // un écran de l'appli app a changé (telephone.js : rafraichir ; le bulletin du labo, le réseau revenu) : redessiné s'il
  // est devant
  rafraichir(app) { if (this.ouvert && NAVIGATEUR.includes(this.fenetre) && this.ecrans[this.fenetre].startsWith(app)) this.afficher(); }
  lever() {
    this.fermer(); this.jeu.mission.fermerPC(); this.jeu.leverPortable();
    const f = this.surLever; this.surLever = null; if (f) f(); // (le portable sur le parvis : mission4.js)
  }
  lancer(app) {
    // Vitisoft s'ouvre sur la vue qu'attend la mission (mission 4 : Clients / contacts, les statistiques), ou le tableau
    // de bord ; Brevo, sur l'écran qu'elle attend
    if (app === 'vitisoft' && (!this.ouvertes.includes(app) || this.conseil === app)) { this.voir(this.vueVoulue()); this.reglement = false; }
    if (app === 'brevo' && (!this.ouvertes.includes(app) || this.conseil === app)) this.brevo.montrer();
    if (app === 'gamma' && (!this.ouvertes.includes(app) || this.conseil === app)) this.gammaMontrer();
    if (!this.ouvertes.includes(app)) this.ouvertes.push(app);
    this.fenetre = app; if (this.conseil === app) this.conseil = null;
    // (Soluphyto ouvert ici : la notification du téléphone est vue)
    const tel = this.jeu.tel; if (tel.notif === app && app !== 'bureau') tel.notifier(null);
  }
  // un message de l'ordinateur, quelques secondes (un refus, un envoi fait)
  toast(txt) { const t = this.elToast; t.textContent = txt; t.classList.remove('vu'); void t.offsetWidth; t.classList.add('vu'); }

  /* ------------------------------------------------------------ mission 4 : ce que la mission attend sur l'ordinateur */
  // { app, quoi } : l'appli (vitisoft, brevo) et l'action attendue (filtre, rechercher, campagne, email, sms, courrier,
  // routage, relances, stats, merci) ; null s'il n'y a rien à faire sur l'ordinateur. D'après ce qui est fait (pas
  // seulement l'étape) : on peut tout faire dans l'ordre qu'on veut.
  aFaire() {
    if (this.caveau) return { app: 'vitisoft', quoi: 'caisse' }; // (les visiteurs du caveau : leur facture)
    const V5 = this.vracActif;
    if (V5) { const q = V5.aFairePC; return q ? { app: 'vitisoft', quoi: 'vrac:' + q } : null; } // (la mission 5)
    const P4 = this.jeu.portes;
    if (!P4 || !P4.actif) return null;
    if (PREPA.includes(P4.etape)) {
      const C = P4.campagne;
      if (!P4.selection) return { app: 'vitisoft', quoi: P4.filtreAttendu ? 'filtre' : 'rechercher' };
      if (!C.ouverte) return { app: 'vitisoft', quoi: 'campagne' };
      if (!C.email) return { app: 'brevo', quoi: 'email' };
      if (!C.sms) return { app: 'brevo', quoi: 'sms' };
      if (!C.courrier) return { app: 'vitisoft', quoi: this.vue === 'courrier' ? 'routage' : 'courrier' };
      if (!C.relances) return { app: 'brevo', quoi: 'relances' };
      return null;
    }
    // après les portes ouvertes : les statistiques, puis « Remercier les visiteurs » (dans les statistiques), puis le
    // merci dans Brevo une fois sa fenêtre ouverte dessus
    // (le lendemain des portes ouvertes, au bureau du chai : mission4.js, statsAFaire)
    if (P4.statsAFaire) return this.merciVu ? { app: 'brevo', quoi: 'merci' } : { app: 'vitisoft', quoi: this.statsVues ? 'merci' : 'stats' };
    // (puis la facture de dégustation, dans la caisse : mission4.js, degustAFaire)
    if (P4.degustAFaire) return { app: 'vitisoft', quoi: 'degustation' };
    if (P4.etape === 'caisse' && P4.aLaCaisse) return { app: 'vitisoft', quoi: 'caisseJ' }; // (le jour J, sur le parvis)
    return null;
  }
  // l'appli que la mission 4 attend sur l'ordinateur (main.js : jeu.appliPC, l'icône à mettre en évidence), ou null
  appliPortes() {
    const P4 = this.jeu.portes;
    if (!P4 || !P4.actif) return null;
    if (P4.etape === 'caisse') return 'caisse';
    if (P4.etape === 'livraisons' && P4.livOuverte) return 'bureau'; // (les livraisons du jour : Le bureau, l'appel de la Cave du Pressoir)
    const f = this.aFaire(); return f ? f.app : null;
  }
  // la vue où s'ouvre Vitisoft : celle qu'attend la mission 4, ou le tableau de bord
  vueVoulue() {
    if (this.aFaireHabill()?.app === 'vitisoft') return 'interventions'; // (mission 3 : l'habillage à noter)
    const f = this.aFaire();
    if (!f || f.app !== 'vitisoft' || CAISSE.includes(f.quoi)) return 'accueil';
    if (f.quoi.startsWith('vrac:')) return f.quoi === 'vrac:drm' ? 'drm' : 'commandes'; // (la mission 5)
    return f.quoi === 'stats' || f.quoi === 'merci' ? 'statistiques' : f.quoi === 'routage' ? 'courrier' : 'clients';
  }
  // aller à une vue de Vitisoft ; les statistiques des portes ouvertes vues, la suite est le merci
  voir(vue) {
    this.vue = vue;
    const P4 = this.jeu.portes;
    if (vue === 'statistiques' && P4 && P4.statsPretes && P4.caisse.tickets.length && !this.statsVues) { this.statsVues = true; P4.signal('statsVues'); }
  }
  // le jour des portes ouvertes (outils.js : dateJeu) : la mission le dit (portes.jourJ), sinon on le déduit de l'étape
  // (la préparation : une semaine plus un jour plus tard ; la veille : demain)
  get jourJ() {
    const P4 = this.jeu.portes, j = jourDe(this.jeu.minutes);
    if (P4 && P4.jourJ != null) return P4.jourJ;
    if (P4 && P4.caisse.tickets.length) return jourDe(P4.caisse.tickets[0].minutes);
    const e = P4 ? P4.etape : 'avant';
    if (e === 'avant' || PREPA.includes(e) || e === 'semaine') return j + PORTES.semaine + 1;
    return e === 'materiel' ? j + 1 : j;
  }
  get dateJ() { return dateJeu(this.jourJ); }
  get dateTicket() { return dateJeu(jourDe(this.jeu.minutes), 'chiffres'); }
  // les actions des écrans de Vitisoft de la mission 4 (a : le data-a découpé)
  actionPortes(a) {
    const P4 = this.jeu.portes, [nom, x, y] = a;
    if (!P4) return;
    if (nom === 'po-filtre') P4.filtrer(x, y);
    else if (nom === 'po-rechercher') {
      const f = P4.rechercher();
      if (f) { son.jouer('erreur'); this.toast(O.refusFiltre(PORTES.filtres.find(z => z.id === f).nom)); }
      else son.jouer('notif');
    } else if (nom === 'po-campagne') {
      // un clic : la campagne créée depuis la sélection, la fenêtre Brevo s'ouvre devant
      if (P4.ouvrirCampagne()) { son.jouer('envoi'); this.lancer('brevo'); this.brevo.montrer(); }
    } else if (nom === 'po-courrier') { if (P4.selection) this.vue = 'courrier'; }
    else if (nom === 'po-routage') { if (P4.envoyerCourrier()) { son.jouer('envoye'); this.toast(O.courrierParti(PORTES.selection.courrier)); } }
    else if (nom === 'po-brevo') this.lancer('brevo');
    else if (nom === 'po-merci') { this.statsVues = true; this.lancer('brevo'); this.brevo.montrer('merci'); }
  }
  update(dt) {
    if (!this.ouvert) return;
    const m = this.jeu.mission;
    // la caisse : un client arrive ou s'en va, la facture montrée disparaît ; le lendemain, la facture de dégustation sortie
    // (et montrée), on revient au bureau de l'ordinateur
    if (this.ecran === 'caisse' && this.caisse.update(dt)) {
      const P4 = this.jeu.portes, C = this.caisse;
      if (!C.ticket && !C.cible) {
        // (les visiteurs du caveau : leur facture est dans la liste des factures, réglée)
        if (C.caveau) { C.caveau = false; this.fermerCaisse(); this.voir('factures'); this.toast(CV.leve); }
        else if (P4 && P4.etape !== 'caisse' && P4.degust.facture && !this.degustVue) { this.degustVue = true; this.fermerCaisse(); }
      }
      this.afficher();
    }
    if (this.envoi) {
      this.tEnvoi -= dt;
      if (this.tEnvoi <= 0) { m.transmettre(this.envoi); this.envoi = null; this.afficher(); }
    }
    if (m.drm === 'calcul') {
      this.tDrm -= dt;
      if (this.tDrm <= 0) { m.drmCalculee(); this.afficher(); }
    }
    // (mission 3 : Gamma 2 enregistre le DAE des palox)
    if (this.gmAttente > 0) {
      this.gmAttente -= dt;
      if (this.gmAttente <= 0) { this.gmAttente = 0; const r = this.habill.emettreDae(); if (r) { son.jouer('erreur'); this.toast(r); } else this.toast(HX.dae.emisToast); this.afficher(); }
    }
    // l'objectif du jeu, au-dessus de l'écran ; l'heure, dans la barre des tâches et sur le tableau de bord
    const o = $('objectif').textContent;
    if (o !== this.obj) { this.obj = o; this.elObj.textContent = o; }
    if (this.jeu.heureTxt !== this.heure) { this.heure = this.jeu.heureTxt; for (const e of this.el.querySelectorAll('.pc-heure')) e.textContent = this.heure; }
  }

  // le pense-bête : ce qu'il y a à faire dans Vitisoft, d'après ce qui est arrivé (rien d'avance : le chèque déposé au
  // bureau, les commandes livrées) ; la DRM du mois dernier se calcule quand on veut
  penseBete(m) {
    // (sous : une ligne sous la précédente, sans case : les bouteilles de la feuille de dégustation)
    const note = (titre, t) => `<aside class="pc-note"><b>${esc(titre)}</b>${t.map(([x, ok, sous]) => `<span${ok ? ' class="ok"' : sous ? ' class="sous"' : ''}>${esc(x)}</span>`).join('')}</aside>`;
    if (this.caveau) return note(CV.penseBete.titre, [[CV.penseBete.ligne(this.caveau.commande.nom), false]]);
    // la journée de traitement : chaque parcelle à noter dans le registre ; l'habillage : la fiche Viticode jusqu'à l'envoi
    const R = this.jeu.traitement, H = this.jeu.habillage, P4 = this.jeu.portes;
    // (la mission 5 : la commande de la coopérative, de la facture à la DRM)
    { const M = this.mise6, N = MX.interv.penseBete; if (M) return M.posee ? note(N.titre, [[N.ligne, M.interv]]) : ''; } // (la mission 6)
    const V5 = this.vracActif;
    if (V5 && V5.cmd === 'signee') { const T = VX.pc.tache; return note('Dans Vitisoft', [[T.facture, !!V5.facture], [T.dae, V5.dae === 'fait'], [T.envoi, V5.transmise], [T.drm, V5.drm]]); }
    // les portes ouvertes : les invitations (le ciblage, l'email, le SMS, le courrier, les relances) ; la caisse ; après,
    // les statistiques et le merci
    // (le jour des invitations, la campagne partie : les trois livraisons ; journees.js, mission.js)
    if (P4 && P4.actif && P4.etape === 'livraisons' && m.jour) {
      const X = JX.penseBete, a = m.client('cave'), ch = m.client('chateau');
      return note(X.titre, [[X.appel, !!a && a.statut !== 'a_traiter' && a.statut !== 'commande'], ...m.clients.map(c => [X.livrer(c), m.fait(c)]), [X.flyers, !!ch && m.fait(ch)]]);
    }
    if (P4 && P4.actif && P4.etape !== 'avant') {
      const N = O.penseBete, C = P4.campagne;
      // (le lendemain : les statistiques, le merci, la facture de dégustation des bouteilles du bar)
      if (P4.statsAFaire || P4.merci || P4.degustAFaire) {
        const n = P4.nBouteilles, L = [[N.stats, this.statsVues], [N.merci, P4.merci]];
        if (n) L.push([N.degust(n), !!P4.degust.facture]);
        if (n && !P4.degust.facture) for (const [id, q] of P4.bouteillesDegust) L.push([`${q} ${PORTES.produits.find(p => p.id === id).nom}`, false, true]);
        return note(N.apres, L);
      }
      if (P4.caisse.ouverte || P4.caisse.tickets.length) return note(N.caisse, [[N.clients(Math.min(P4.caisse.i, PORTES.clients.length), PORTES.clients.length), P4.caisse.i >= PORTES.clients.length]]);
      return note(N.invitations, [[N.cibler, !!P4.selection || C.ouverte], [N.email, C.email], [N.sms, C.sms], [N.courrier, C.courrier], [N.relances, C.relances]]);
    }
    // (l'habillage : au retour, le DAE de l'imprimerie à apurer dans Gamma 2, puis l'intervention dans Vitisoft)
    if (H && (H.rentree || H.marc) && ['jour', 'fin'].includes(H.etape)) { const N = HX.interv.penseBete; return note(N.titre, [[N.apurer, H.apure], [N.ligne, H.interv]]); }
    if (H && H.actif && H.bulletin && !H.envoye) return note('Dans Viticode', [['Créer la fiche du Clos 2025', H.publiee], ['La tester', H.testee], ['Télécharger le QR code', H.telecharge], ['L\'envoyer à l\'imprimerie', H.envoye]]);
    // (avant de partir à l'imprimerie : le DAE des palox, étape par étape)
    if (H && H.daeAFaire) { const N = HX.dae.penseBete, B = H.brouillonDae, e = B ? B.etape : 0; return note(N.titre, [[N.destinataire, e > 1], [N.mention, e > 2], [N.articles, H.daeAller]]); }
    if (R && R.actif && R.parcelles.some(p => p.traitee && !p.notee)) return note('Soluphyto', R.jour.map(p => ['Noter ' + p.nom, p.notee]));
    const r = m.retardataire.statut, livrees = m.clients.filter(c => ['livree', 'facturee', 'transmise'].includes(c.statut));
    const t = [];
    if (r === 'depose' || r === 'saisi') t.push([V.tacheReglement, r === 'saisi']);
    if (livrees.length) t.push([V.tacheFactures(livrees.length), livrees.every(c => c.statut === 'transmise')]);
    t.push([V.tacheDrm, m.drm === 'faite']);
    return note('Dans Vitisoft', t);
  }

  // la date du jour du jeu (outils.js : dateJeu ; la tournée peut finir le lendemain) : la tuile, la barre des tâches, les
  // factures du jour et leur échéance à 30 jours
  get jour() { return jourDe(this.jeu.minutes); }
  // le tableau de bord : les tuiles des captures (date, heure, compteurs), des raccourcis, le chiffre d'affaires
  accueil(m) {
    const d = dateJeu(this.jour, 'tuile'), retard = m.retardataire.statut === 'saisi' ? 0 : 1;
    const faites = [...m.anciens, ...m.clients, ...m.extras].filter(c => ['facturee', 'transmise'].includes(c.statut)).length;
    return `<div class="vs-tuiles">
      <div class="vs-tu orange date"><span>${d.jour}</span><b>${d.n}</b><span>${d.mois}</span></div>
      <div class="vs-tu orange heure"><b class="pc-heure">${this.jeu.heureTxt}</b></div>
      <div class="vs-tu noir"><b>${V.facturesAvant + faites}</b><span>Factures<br>Exercice en cours</span></div>
      <div class="vs-tu vert"><b>${V.panier}</b><span>Panier Moyen HT<br>Exercice en cours</span></div>
      <button class="vs-tu rouge" data-a="vue:factures"><b>${retard}</b><span>Factures dont l'échéance est dépassée</span></button>
      <button class="vs-tu gris" data-a="vue:factures">Liste des factures / Règlements</button>
      <button class="vs-tu gris" data-a="vue:commandes">Liste des commandes / BL</button>
      <button class="vs-tu gris" data-a="vue:drm">DRM / DMS</button></div>${this.graphe()}`;
  }
  // « Evolution du chiffre d'affaires » : exercice en cours et exercice N-1, une courbe chacun
  graphe() {
    const max = 20000, x = i => 30 + i * 50, y = v => 128 - v / max * 116;
    const ligne = (s, c) => `<polyline points="${s.map((v, i) => `${x(i)},${y(v).toFixed(1)}`).join(' ')}" fill="none" stroke="${c}" stroke-width="2.5"/>${s.map((v, i) => `<circle cx="${x(i)}" cy="${y(v).toFixed(1)}" r="3.2" fill="${c}"/>`).join('')}`;
    const mois = 'JFMAMJJASOND'.split('').map((l, i) => `<text x="${x(i)}" y="146">${l}</text>`).join('');
    const axes = [0, 10000, 20000].map(v => `<text x="24" y="${y(v) + 3}" text-anchor="end">${v / 1000}k</text><line x1="28" x2="590" y1="${y(v)}" y2="${y(v)}"/>`).join('');
    return `<figure class="vs-graphe"><figcaption>Évolution du chiffre d'affaires</figcaption>
      <svg viewBox="0 0 600 152">${axes}${ligne(V.ca[1], '#f2b731')}${ligne(V.ca[0], '#3bbf9d')}${mois}</svg>
      <p class="vs-leg"><i style="background:#3bbf9d"></i>Exercice en cours<i style="background:#f2b731"></i>Exercice N-1</p></figure>`;
  }

  // Liste des factures / Règlements : la facture en retard d'abord (en rouge, comme les captures), puis les plus récentes
  factures(m) {
    const r = m.retardataire, saisi = r.statut === 'saisi';
    const act = saisi ? '<span class="vs-ok">Réglée, chèque</span>' : r.statut === 'depose' ? '<button class="vs-bt blanc" data-a="ouvrirReg">Règlement</button>'
      : `<span>${esc(V.chequeAttendu)}</span>`;
    const ligne = (n, d, nom, ttc, ech, du, etat, cl = '') => `<tr${cl}><td data-l="Facture"><b>${n}</b></td><td data-l="Date">${d}</td><td data-l="Client">${esc(nom)}</td>
      <td data-l="Montant TTC" class="n">${eur(ttc)}</td><td data-l="Échéance">${ech}</td><td data-l="Reste dû" class="n">${eur(du)}</td><td data-l="État" class="a">${etat}</td></tr>`;
    const neuves = [...m.anciens, ...m.clients, ...m.extras].filter(c => ['facturee', 'transmise'].includes(c.statut)).sort((a, b) => (a.jourF ?? 0) - (b.jourF ?? 0)).reverse()
      .map(c => { const d = c.jourF ?? this.jour; return ligne(c.facture, dateJeu(d, 'chiffres'), c.nom, m.htClient(c) * 1.2, dateJeu(d + V.echeanceJ, 'chiffres'), m.htClient(c) * 1.2, c.statut === 'transmise' ? 'Factur-X, transmise' : 'Factur-X'); });
    const retard = ligne(r.facture, V.retardDate, r.nom, r.ttc, V.retardEcheance, saisi ? 0 : r.ttc, act, saisi ? '' : ' class="retard"');
    const anciennes = V.anciennes.map(([n, d, nom, ttc]) => ligne(n, d, nom, ttc, d, 0, 'Réglée'));
    const V5 = this.jeu.vrac, f5 = V5 && V5.facture ? ligne(V5.facture, dateJeu(this.jour, 'chiffres'), VX.coop, V5.ht * 1.2, dateJeu(this.jour + V.echeanceJ, 'chiffres'), V5.ht * 1.2, V5.transmise ? 'Factur-X, transmise' : 'Factur-X') : ''; // (la mission 5)
    // (les ventes au caveau, réglées à la caisse : travaux.js)
    const caveau = (this.jeu.travaux ? this.jeu.travaux.caveau.factures() : []).map(f => ligne(f.no, dateJeu(f.jour, 'chiffres'), f.nom, f.ttc, dateJeu(f.jour, 'chiffres'), 0, 'Réglée')).join('');
    return `<table class="vs-grille"><caption>Liste des factures / Règlements</caption>
      <thead><tr><th>Facture</th><th>Date</th><th>Client</th><th class="n">Montant TTC</th><th>Échéance</th><th class="n">Reste dû</th><th>État</th></tr></thead>
      <tbody>${saisi ? '' : retard}${caveau}${f5}${neuves.join('')}${saisi ? retard : ''}${anciennes.join('')}</tbody></table>
      ${saisi ? `<p class="vs-note">${esc(V.reglementSaisi)}</p>` : ''}`;
  }
  // la fenêtre Règlement (d'après la capture) : la facture en retard, réglée par chèque
  fenReglement(m) {
    const r = m.retardataire, saisi = r.statut === 'saisi';
    const modes = MODES.map(([id, t, svg]) => `<button class="vs-mode${saisi && id === 'cheque' ? ' on' : ''}" data-a="${id === 'cheque' ? 'regler' : 'mode:' + id}"${saisi ? ' disabled' : ''}>${svg}<span>${esc(t)}</span></button>`).join('');
    const note = saisi ? V.reglementSaisi : this.mode ? V.parCheque : `${r.nom} : ${r.detail}`;
    return `<div class="vs-modal"><section class="vs-reg"><header class="win-titre"><span>Règlement</span></header><div class="vs-reg-corps">
      <div class="vs-champs"><label>Facture N°<b>${r.facture}</b></label><label>Net à Payer :<b>${eur(r.ttc)}</b></label>
      <label class="rouge">Montant Perçu :<b>${eur(saisi ? r.ttc : 0)}</b></label><label>Restant dû :<b>${eur(saisi ? 0 : r.ttc)}</b></label></div>
      <button class="vs-sortir" data-a="sortirReg"><i>✕</i>Sortir</button>
      <div class="vs-modes">${modes}</div><p class="vs-note">${esc(note)}</p></div></section></div>`;
  }
  // Liste des commandes / BL : les commandes arrivées du bureau, seulement celles que le client a signées en ligne
  commandes(m) {
    // (les commandes hors tournée des prospects du coin aussi : signées, livrées, facturées ; mission.js, extras)
    const arrivees = [...m.clients, ...m.anciens, ...m.extras].filter(c => !['a_traiter', 'proposee', 'commande', 'envoyee'].includes(c.statut));
    const v5 = this.vracLigne(); // (la mission 5 : la commande de la coopérative, signée en ligne)
    if (!arrivees.length && !v5) return `<h2>Liste des commandes / BL</h2><p class="vs-texte">${esc(V.aucuneCommande)}</p>`;
    const total = arrivees.reduce((s, c) => s + m.htClient(c), 0) + (v5 ? v5.ht : 0), transmises = arrivees.filter(c => c.statut === 'transmise').length + (v5 && this.jeu.vrac.transmise ? 1 : 0);
    const lignes = arrivees.map(c => {
      const ht = m.htClient(c), k = cle(c);
      let act;
      if (this.envoi === k) act = `<span class="vs-envoi"><i class="roue petite"></i>${esc(V.envoiEnCours)}</span>`;
      else if (c.statut === 'livree') act = `<button class="vs-bt" data-a="fac:${k}">Facturer</button>`;
      else if (c.statut === 'facturee') act = `<button class="vs-bt vert" data-a="env:${k}"${this.envoi ? ' disabled' : ''}>${esc(V.envoyer)}</button>`;
      else if (c.statut === 'transmise') act = '<span class="vs-ok">Transmise ✓</span>';
      else act = '<span class="vs-gris">Pas encore livrée</span>';
      const fac = ['facturee', 'transmise'].includes(c.statut) ? `<span class="vs-fx">${c.facture} · Factur-X</span>` : '';
      return `<tr><td data-l="Commande"><b>${c.numero}</b></td><td data-l="Client">${esc(c.nom)}</td>
        <td data-l="Signée en ligne" class="c">✓</td><td data-l="BL signé" class="c">${['livree', 'facturee', 'transmise'].includes(c.statut) ? '✓ ' + c.bl : '·'}</td>
        <td data-l="Montant HT" class="n">${eur(ht)}</td><td data-l="Facture" class="a">${fac}${act}</td></tr>`;
    }).join('');
    return `<table class="vs-grille"><caption>Liste des commandes / BL</caption>
      <thead><tr><th>Commande</th><th>Client</th><th class="c">Signée en ligne</th><th class="c">BL signé</th><th class="n">Montant HT</th><th>Facture</th></tr></thead><tbody>${v5 ? v5.html : ''}${lignes}</tbody>
      <tfoot><tr><td colspan="4">Total</td><td class="n">${eur(total)}</td><td></td></tr></tfoot></table>
      <p class="vs-note">${esc(V.arrivees)}. ${esc(V.factureCreee)} ${esc(V.transmise)}</p>
      ${transmises ? `<p class="vs-note"><b>${transmises > 1 ? `${transmises} factures transmises` : '1 facture transmise'}.</b> ${esc(V.journal)}</p>` : ''}
      ${this.vracFenetre()}`;
  }
  drm(m) {
    const faite = m.drm === 'faite';
    const bas = faite ? `<p class="vs-note"><span class="vs-ok">${esc(V.drmFaite)}</span></p>`
      : m.drm === 'calcul' ? '<p class="vs-note"><span class="vs-envoi"><i class="roue petite"></i>Vitisoft calcule la DRM...</span></p>'
        : '<p><button class="vs-bt vert gros" data-a="drm">Calculer la DRM</button></p>';
    const tabDe = () => `<table class="vs-grille drm"><caption>DRM ${esc(V.mois)}</caption><tbody>${V.drmLignes.map(([t, v]) => `<tr><td data-l="Poste">${esc(t)}</td><td data-l="Volume" class="n">${hl(v)}</td></tr>`).join('')}</tbody></table>`;
    const tab = faite ? tabDe() : '';
    // (31/12/2026) la mission 5 et après, fin décembre : la DRM de décembre seule parle (vracDrm) ; celle de novembre, une
    // ligne, derrière nous (plus de « prête à valider » ni de « avant le 10 » un 21 décembre)
    const V5 = this.jeu.vrac;
    if (V5 && V5.actif) return `<h2>DRM / DMS</h2>${this.vracDrm()}<p class="vs-note vs-drm-avant">${esc(V.drmTitre)} : <b>${esc(V.mois)}</b>. <span class="vs-ok">${esc(V.drmValidee)}</span></p>`;
    // (01/01/2027) pareil pendant la mission 4 (du 11 au 20 décembre), ou la tournée finie passé le 10 : novembre est
    // validée, son tableau reste ; plus de bouton « Calculer la DRM » ni de « avant le 10 » une fois le 10 passé
    const P4 = this.jeu.portes;
    if ((P4 && P4.actif) || (faite && 8 + jourDe(this.jeu.minutes) > 10)) return `<h2>DRM / DMS</h2><p class="vs-texte vs-drm-avant">${esc(V.drmTitre)} : <b>${esc(V.mois)}</b>. <span class="vs-ok">${esc(V.drmValidee)}</span></p>${tabDe()}`;
    return `<h2>DRM / DMS</h2>${this.vracDrm()}<p class="vs-texte">${esc(V.drmTitre)} : <b>${esc(V.mois)}</b>. ${esc(V.drm)}</p>${tab}${bas}`;
  }

  /* ------------------------------------------------------------ mission 5 : le vin en vrac (mission5.js) */
  // la mission 5 en cours (sa journée), ou null
  get vracActif() { const V5 = this.jeu.vrac; return V5 && V5.actif && V5.etape === 'jour' ? V5 : null; }
  // les actions : facturer (la fenêtre de la facture, puis la créer), générer le DAE, le voir, l'envoi de la facture électronique,
  // le détail des sorties de la DRM de décembre
  actionVrac(nom) {
    const V5 = this.jeu.vrac;
    if (!V5) return;
    if (nom === 'vx-fac') this.vracFen = 'facture';
    else if (nom === 'vx-creer') { if (V5.facturer()) this.vracFen = null; }
    else if (nom === 'vx-dae') { if (V5.genererDae()) this.vracFen = null; }
    else if (nom === 'vx-voir') this.vracFen = 'dae';
    else if (nom === 'vx-fermer') this.vracFen = null;
    else if (nom === 'vx-env') V5.envoyerFacture();
    else if (nom === 'vx-drm') V5.voirDrm();
  }
  // la consigne du jeu en haut de Vitisoft
  vracConsigne() {
    const V5 = this.vracActif, K = VX.pc.consigne;
    if (!V5) return this.jeu.vrac.etape === 'fin' ? `<p class="consigne vs-consigne">${esc(K.fini)}</p>` : '';
    const q = V5.aFairePC;
    const t = V5.cmd !== 'signee' ? VX.pc.pasSignee : q === 'facture' ? K.facturer : q === 'dae' ? K.dae : q === 'envoi' ? K.envoi : q === 'drm' ? K.drm
      : !V5.livree ? (V5.dae === 'attente' ? '' : K.apres) : V5.transmise && V5.drm ? K.fini : '';
    return t ? `<p class="consigne vs-consigne">${esc(t)}</p>` : '';
  }
  // la ligne de la commande de la coopérative dans la Liste des commandes / BL : { ht, html }, ou null
  vracLigne() {
    const V5 = this.jeu.vrac;
    if (!V5 || !V5.actif || V5.cmd !== 'signee') return null;
    const D = VX.pc.dae, q = V5.aFairePC;
    const g = k => (q === k ? ' guide' : '');
    const fx = V5.facture ? `<span class="vs-fx">${V5.facture} · Factur-X</span>` : '';
    let act;
    if (!V5.facture) act = `<button class="vs-bt${g('facture')}" data-a="vx-fac">Facturer</button>`;
    else if (V5.dae === 'aucun') act = `<button class="vs-bt vert${g('dae')}" data-a="vx-dae">${esc(D.bouton)}</button>`;
    else if (V5.dae === 'attente') act = `<span class="vs-envoi"><i class="roue petite"></i>${esc(D.attente)}</span>`;
    else {
      const dae = `<button class="vs-bt blanc dae" data-a="vx-voir">${esc(D.fait)}</button>`;
      act = dae + (V5.tEnvoi ? `<span class="vs-envoi"><i class="roue petite"></i>${esc(V.envoiEnCours)}</span>`
        : V5.transmise ? '<span class="vs-ok">Transmise ✓</span>'
          : V5.livree ? `<button class="vs-bt vert${g('envoi')}" data-a="vx-env">${esc(V.envoyer)}</button>` : '<span class="vs-gris">Pas encore livrée</span>');
    }
    const html = `<tr class="vrac"><td data-l="Commande"><b>${VX.commande}</b></td><td data-l="Client">${esc(VX.coop)}<br><small>${esc(VX.vin.produit)} · ${VX.vin.hl} hL</small></td>
      <td data-l="Signée en ligne" class="c">✓</td><td data-l="BL signé" class="c">${V5.livree ? '✓ livrée' : '·'}</td>
      <td data-l="Montant HT" class="n">${eur(V5.ht)}</td><td data-l="Facture" class="a">${fx}${act}</td></tr>`;
    return { ht: V5.ht, html };
  }
  // la fenêtre de la facture (avant de la créer) ou du DAE (une fois généré)
  vracFenetre() {
    const V5 = this.jeu.vrac, w = this.vracFen;
    if (!V5 || !w) return '';
    const F = VX.pc.facture, D = VX.pc.dae, v = VX.vin, ht = V5.ht;
    const ligne = (a, b) => `<tr><td>${esc(a)}</td><td class="n">${esc(b)}</td></tr>`;
    if (w === 'facture') {
      return `<div class="vs-modal"><section class="vs-reg vs-vrac"><header class="win-titre"><span>${esc(F.titre)}</span></header><div class="vs-reg-corps">
        <div><p class="vs-texte"><b>${esc(VX.coop)}</b><br>${esc(VX.lieu)} · commande ${VX.commande}, signée en ligne</p>
        <table class="vs-grille"><thead><tr><th>Désignation</th><th class="n">Quantité</th><th class="n">Prix HT</th><th class="n">Total HT</th></tr></thead>
        <tbody><tr><td data-l="Désignation">${esc(F.ligne)}</td><td data-l="Quantité" class="n">${v.hl} ${F.unite}</td><td data-l="Prix HT" class="n">${eur(v.pu)}</td><td data-l="Total HT" class="n">${eur(ht)}</td></tr></tbody></table>
        <table class="vs-grille vs-tot"><tbody>${ligne('Total HT', eur(ht))}${ligne('TVA 20 %', eur(ht * 0.2))}${ligne('Total TTC', eur(ht * 1.2))}</tbody></table>
        <p class="vs-note">${esc(F.note)}</p>
        <p><button class="vs-bt vert gros guide" data-a="vx-creer">${esc(F.creer)}</button></p></div>
        <button class="vs-sortir" data-a="vx-fermer"><i>✕</i>Sortir</button></div></section></div>`;
    }
    return `<div class="vs-modal"><section class="vs-reg vs-vrac"><header class="win-titre"><span>${esc(D.titre)}</span></header><div class="vs-reg-corps">
      <div><table class="vs-grille vs-dae"><tbody>${D.lignes(V5.facture || '').map(([a, b]) => `<tr><th>${esc(a)}</th><td>${esc(b)}</td></tr>`).join('')}</tbody></table>
      <p class="vs-note">${esc(D.note)}</p></div>
      <button class="vs-sortir" data-a="vx-fermer"><i>✕</i>Sortir</button></div></section></div>`;
  }
  // la DRM de décembre, en cours : la sortie en vrac sous DAE (une fois le chenin livré), son détail
  vracDrm() {
    const V5 = this.jeu.vrac;
    if (!V5 || !V5.actif || V5.cmd !== 'signee') return '';
    const X = VX.pc.drm, q = V5.aFairePC;
    let corps;
    if (!V5.livree) corps = `<p class="vs-note">${esc(X.avant)}</p>`;
    else if (!V5.drm) corps = `<p><button class="vs-bt vert${q === 'drm' ? ' guide' : ''}" data-a="vx-drm">${esc(X.voir)}</button></p>`;
    else corps = `<table class="vs-grille drm"><caption>${esc(X.detail)}</caption><tbody><tr><td data-l="Poste">${esc(X.ligne[0])}<br><small>${esc(X.ligne[1])}</small></td><td data-l="Volume" class="n">${hl(VX.vin.hl)}</td></tr></tbody></table>
      <p class="vs-note">${esc(X.crd)}</p><p class="vs-note"><span class="vs-ok">${esc(X.vu)}</span></p>`;
    return `<section class="vs-drm5"><h3>${esc(X.titre)} <small>${esc(X.etat)}</small></h3><p class="vs-texte">${esc(X.texte)}</p>${corps}</section>`;
  }
  // un écran qui n'est pas dans la démo : ce qu'il fait, quand on peut le dire
  fiche() {
    const x = V.menu.flatMap(r => r[1]).find(i => i[0] === this.vue), d = V.fiches[this.vue];
    return `<h2>${esc(x ? x[1] : '')}</h2>${d ? `<p class="vs-texte">${esc(d)}</p>` : ''}<p class="vs-note">Cet écran n'est pas dans le jeu.</p>`;
  }

  /* ------------------------------------------------------------ mission 4 : les écrans de Vitisoft */
  // l'écran de la mission 4 pour la vue en cours (Clients / contacts, le courrier, les statistiques), ou '' (la fiche)
  vuePortes() {
    const P4 = this.jeu.portes;
    if (!P4) return '';
    // (le jour J, elles se regardent le lendemain matin : mission4.js, statsPretes ; c'est le jeu qui le dit, une consigne)
    if (this.vue === 'statistiques') return !P4.caisse.tickets.length ? '' : P4.statsPretes ? this.statistiques() : `<h2>${esc(O.stats.titre(this.dateJ))}</h2><p class="consigne vs-consigne">${esc(PM.statsDemain)}</p>`;
    if (!P4.actif && !P4.selection) return '';
    if (this.vue === 'clients') return this.clients();
    if (this.vue === 'courrier') return P4.selection ? this.courrier() : this.clients();
    return '';
  }
  // l'entrée du menu à toucher (mise en évidence) quand la mission attend une autre vue de Vitisoft
  menuVoulu() {
    if (this.caveau) return 'caisse';
    if (this.aFaireHabill()?.app === 'vitisoft') return this.menuHabill(); // (mission 3 : Interventions)
    const f = this.aFaire();
    if (!f || f.app !== 'vitisoft') return null;
    if (CAISSE.includes(f.quoi)) return 'caisse';
    if (f.quoi.startsWith('vrac:')) { const w = f.quoi === 'vrac:drm' ? 'drm' : 'commandes'; return this.vue === w ? null : w; } // (la mission 5)
    const v = f.quoi === 'stats' || f.quoi === 'merci' ? 'statistiques' : 'clients';
    return this.vue === v || (v === 'clients' && this.vue === 'courrier') ? null : v;
  }
  // la consigne du jeu en haut de Vitisoft (comme Soluphyto : c'est le jeu qui parle, pas l'appli)
  consigneVs() {
    if (this.caveau) return `<p class="consigne vs-consigne">${esc(CV.menu)}</p>`;
    const h = this.consigneHabill(); if (h) return h; // (mission 3 : l'intervention d'habillage)
    if (this.jeu.vrac && this.jeu.vrac.actif) return this.vracConsigne(); // (la mission 5 ; finie : rien des portes ouvertes)
    const P4 = this.jeu.portes, f = this.aFaire(), K = O.consigne, S = PORTES.selection;
    if (!P4 || !P4.actif) return '';
    let t = '';
    if (!f) t = PREPA.includes(P4.etape) && P4.invitationsParties ? K.fini : P4.statsPretes && P4.merci ? K.merciFait : '';

    else if (f.app === 'brevo') t = f.quoi === 'relances' ? K.relances : f.quoi === 'merci' ? K.merci : K.brevo;
    else if (f.quoi === 'stats' || f.quoi === 'merci') t = this.vue === 'statistiques' ? K.stats : K.statsMenu;
    else if (f.quoi === 'degustation') t = CV.menuDegust;
    else if (f.quoi === 'caisseJ') t = CV.menuJourJ;
    else if (this.vue !== 'clients' && this.vue !== 'courrier') t = K.menu;
    else if (f.quoi === 'filtre') t = K[P4.filtreAttendu.id];
    else if (f.quoi === 'rechercher') t = K.rechercher;
    else if (f.quoi === 'campagne') t = K.campagne(S.total);
    else if (f.quoi === 'courrier') t = K.courrier(S.courrier);
    else if (f.quoi === 'routage') t = K.routage(S.courrier);
    return t ? `<p class="consigne vs-consigne">${esc(t)}</p>` : '';
  }
  // Contacts > Clients / contacts : la recherche multi-critères (crm-viticole : zone géographique, type de vin,
  // millésime, catégorie, historique d'achat), le compte qui suit les filtres, Rechercher ; la sélection, ses canaux, un
  // aperçu du fichier, « Créer la campagne » (Brevo) et « Créer le courrier »
  clients() {
    const P4 = this.jeu.portes, f = this.aFaire(), quoi = f && f.app === 'vitisoft' ? f.quoi : null, att = P4.filtreAttendu;
    const S = PORTES.selection, C = P4.campagne, sel = P4.selection;
    const opts = F => F.options.map(([id, nom]) => {
      const g = quoi === 'filtre' && att && att.id === F.id && id === F.voulu;
      return `<button class="${P4.filtres[F.id] === id ? 'on' : ''}${g ? ' guide' : ''}" data-a="po-filtre:${F.id}:${id}">${esc(nom)}</button>`;
    }).join('');
    const filtres = PORTES.filtres.map(F => `<div class="po-filtre"><span>${esc(F.nom)}</span><div class="po-opts">${opts(F)}</div></div>`).join('')
      + O.fixes.map(([t, v]) => `<div class="po-filtre fixe"><span>${esc(t)}</span><div class="po-opts"><button class="on" disabled>${esc(v)}</button></div></div>`).join('');
    const recherche = `<section class="po-boite"><header>${esc(O.recherche)}</header><div class="po-filtres">${filtres}</div>
      <footer><span class="po-compte"><b>${P4.compte.toLocaleString('fr-FR')}</b> ${esc(O.compte)}</span>
      <button class="vs-bt${quoi === 'rechercher' ? ' guide' : ''}" data-a="po-rechercher">Rechercher</button></footer></section>`;
    if (!sel) return `<h2>Clients / contacts</h2><p class="vs-texte">${esc(O.rechercheNote)}</p>${recherche}`;
    const lignes = O.contacts.map(c => `<tr><td data-l="Nom"><b>${esc(c.nom.toUpperCase())}</b> ${esc(c.prenom)}</td><td data-l="Ville">${esc(c.cp + ' ' + c.ville)}</td>
      <td data-l="Catégorie">Particulier</td><td data-l="E-mail" class="c">${c.email ? '✓' : '·'}</td><td data-l="Mobile" class="c">${c.mobile ? '✓' : '·'}</td></tr>`).join('');
    const versBrevo = f && f.app === 'brevo' ? ' guide' : '';
    const actions = (C.ouverte ? `<p class="po-fait"><span class="vs-ok">${esc(O.campagneCreee)}</span><button class="vs-bt${versBrevo}" data-a="po-brevo">Ouvrir Brevo</button></p>`
      : `<button class="vs-bt vert gros${quoi === 'campagne' ? ' guide' : ''}" data-a="po-campagne">Créer la campagne</button>`)
      + (C.courrier ? `<p class="po-fait"><span class="vs-ok">${esc(O.courrierParti(S.courrier))}</span></p>`
        : `<button class="vs-bt gros${quoi === 'courrier' ? ' guide' : ''}" data-a="po-courrier">Créer le courrier</button>`);
    return `<h2>Clients / contacts</h2>${recherche}<section class="po-boite po-sel"><header>${esc(O.selection(S.total))}</header>
      <div class="po-canaux">${O.canaux.map(([k, t, c]) => `<p><b>${S[k]}</b><span>${esc(t)}</span><small>${esc(c)}</small></p>`).join('')}</div>
      <div class="po-actions">${actions}</div>
      <table class="vs-grille po-table"><thead><tr><th>Nom</th><th>Ville</th><th>Catégorie</th><th class="c">E-mail</th><th class="c">Mobile</th></tr></thead><tbody>${lignes}</tbody></table>
      <p class="vs-note">${esc(O.autres(S.total - O.contacts.length))}</p></section>`;
  }
  // « Créer le courrier » : le publipostage pour ceux qui n'ont pas d'adresse e-mail (marketing-emailing : publipostage,
  // routage postal, étiquettes d'expédition) ; la lettre d'un contact, la planche d'étiquettes, « Envoyer en routage »
  courrier() {
    const P4 = this.jeu.portes, S = PORTES.selection, K = PORTES.courrier, f = this.aFaire(), sans = O.contacts.filter(c => !c.email), d = sans[0];
    const adresse = c => `${esc(c.civ + ' ' + c.prenom + ' ' + c.nom)}<br>${esc(c.rue)}<br>${esc(c.cp + ' ' + c.ville)}`;
    const lettre = `<article class="po-lettre"><header>${esc(PORTES.domaine)}</header><address>${adresse(d)}</address>
      <p class="po-date">Le ${esc(dateJeu(this.jour, 'courte'))}</p><h4>${esc(K.titre)}</h4>${K.corps.map(p => `<p>${esc(p.replaceAll('{date}', this.dateJ))}</p>`).join('')}
      <p class="po-sign">${esc(O.signature)}</p><small>${esc(PORTES.email.mention)}</small></article>`;
    const etiq = `<div class="po-etiq"><b>${esc(K.etiquettes)}</b><div class="po-planche">${sans.map(c => `<p>${adresse(c)}</p>`).join('')}</div><small>${esc(O.planche(S.courrier))}</small></div>`;
    const bas = P4.campagne.courrier ? `<span class="vs-ok">${esc(O.courrierParti(S.courrier))}</span>`
      : `<button class="vs-bt vert gros${f && f.quoi === 'routage' ? ' guide' : ''}" data-a="po-routage">Envoyer en routage</button>`;
    return `<h2>${esc(O.courrier)}</h2><p class="vs-texte">${esc(O.publipostage(S.courrier))}</p>
      <p class="po-bas">${bas}<button class="vs-bt" data-a="vue:clients">Retour à la sélection</button></p><div class="po-courrier">${lettre}${etiq}</div>`;
  }
  // Analyse > Statistiques, après les portes ouvertes (statistiques-pilotage : nombre de factures, panier moyen, ventes
  // par familles de produits ; marketing-emailing : ouvertures, clics, les ventes des clients ciblés) : rien que des
  // chiffres tirés des tickets (les nôtres et ceux de Marc : mission4.js, stats) ; « Remercier les clients » ouvre le merci
  // dans Brevo
  statistiques() {
    const P4 = this.jeu.portes, s = P4.stats, S = O.stats, T = S.tuiles, f = this.aFaire();
    const tuile = (cl, v, t, sous = '') => `<div class="vs-tu ${cl}"><b>${v}</b><span>${esc(t)}${sous ? `<br><small>${esc(sous)}</small>` : ''}</span></div>`;
    const tuiles = tuile('noir', s.tickets, T.tickets, s.marc ? T.marc(s.marc) : '') + tuile('vert', eur(s.ca), T.ca) + tuile('orange', eur(s.panier), T.panier)
      + tuile('violet', eur(s.remises), T.remises) + tuile('noir', s.bouteilles, T.bouteilles) + tuile('bleu', s.cibles, T.cibles) + tuile('rouge', s.fiches, T.fiches);
    const max = Math.max(1, ...Object.values(s.parFamille).map(k => k.ca));
    const barres = PORTES.familles.filter(F => s.parFamille[F.id]).map(F => {
      const k = s.parFamille[F.id];
      return `<div class="po-barre"><span>${esc(F.nom)}</span><i><em style="width:${(k.ca / max * 100).toFixed(1)}%;background:${F.c}"></em></i><b>${k.q} · ${eur(k.ca)}</b></div>`;
    }).join('');
    const pct = x => Math.round(x * 100) + ' %';
    const camp = `<table class="vs-grille po-camp"><thead><tr><th>Canal</th><th class="n">Envoyés</th><th class="n">Ouvertures</th><th class="n">Clics</th></tr></thead><tbody>
      <tr><td data-l="Canal">Email (Brevo)</td><td data-l="Envoyés" class="n">${s.envoyes.email}</td><td data-l="Ouvertures" class="n">${pct(s.ouvertures)}</td><td data-l="Clics" class="n">${pct(s.clics)}</td></tr>
      <tr><td data-l="Canal">SMS (Brevo)</td><td data-l="Envoyés" class="n">${s.envoyes.sms}</td><td data-l="Ouvertures" class="n">·</td><td data-l="Clics" class="n">·</td></tr>
      <tr><td data-l="Canal">Courrier (routage)</td><td data-l="Envoyés" class="n">${s.envoyes.courrier}</td><td data-l="Ouvertures" class="n">·</td><td data-l="Clics" class="n">·</td></tr></tbody></table>`;
    const merci = P4.merci ? `<p class="po-fait"><span class="vs-ok">${esc(S.merciFait(s.destinataires))}</span></p>`
      : `<p class="po-bas"><button class="vs-bt vert gros${f && f.app === 'vitisoft' ? ' guide' : ''}" data-a="po-merci">${esc(S.remercier)}</button></p>`;
    return `<h2>${esc(S.titre(this.dateJ))}</h2>${merci}<div class="vs-tuiles po-tuiles">${tuiles}</div>
      <div class="po-stats"><section class="po-boite"><header>${esc(S.familles)}</header><div class="po-barres">${barres}</div><p class="vs-note">${esc(S.remises(eur(s.remises), s.nRemises))}</p></section>
      <section class="po-boite"><header>${esc(S.campagne)}</header>${camp}<p class="vs-note">${esc(S.note)}</p></section></div>`;
  }

  /* ------------------------------------------------------------ mission 3 : l'intervention d'habillage */
  // (Teddy, 12/12/2026 : « pour l'habillage, il faudrait faire l'intervention dans Vitisoft : habillage » ; 13/12/2026 :
  // « on passe des TB aux bouteilles habillées via une intervention. regarde sur le SAV » ; textes.js HABILLAGE.interv,
  // ses sources ; mission3.js : intervAFaire, brouillon, verifierInterv, noterIntervention, stock) : les six palox rangés au
  // chai et le DAE du retour apuré, Produits / Gestion des stocks / Interventions, « Ajouter Intervention » : sur le stock
  // principal, le produit prélevé (le Clos 2025 TB) et la quantité, le produit final ajouté (le Clos 2025 habillé), la
  // date et le titre ; ce qui ne correspond pas est refusé, avec la raison ; validée, Vitisoft passe à Produits : le stock,
  // le Clos 2025 habillé, prêt à vendre, et ce qui reste TB. Ces deux vues sont là dans toutes les missions (le stock suit
  // l'habillage et les ventes de la caisse) ; la saisie, seulement pendant la mission 3.
  get habill() { return this.jeu.habillage; }
  // (la mission 6, mission6.js : la même vue Interventions, son brouillon à elle ; à qui va la saisie)
  get mise6() { const M = this.jeu.mise; return M && M.actif ? M : null; }
  get saisisseur() { return this.mise6 || this.habill; }
  // ce que la mission 3 attend sur l'ordinateur (l'appli mise en évidence), ou null
  // (Gamma 2 d'abord : le DAE des palox avant de partir, une fois la fiche Viticode envoyée si le bulletin est là ; au
  // retour, accuser réception de celui de l'imprimerie ; puis Vitisoft)
  aFaireHabill() {
    const H = this.habill, M = this.mise6;
    if (M) return M.intervAFaire ? { app: 'vitisoft', quoi: 'interv' } : null; // (la mission 6)
    if (!H) return null;
    if (H.daeAFaire && !(H.bulletin && !H.envoye)) return { app: 'gamma', quoi: 'dae' };
    if (H.apurerAFaire) return { app: 'gamma', quoi: 'apurer' };
    return H.intervAFaire ? { app: 'vitisoft', quoi: 'interv' } : null;
  }
  // l'entrée du menu à toucher : Interventions
  menuHabill() { return this.vue === 'interventions' ? null : 'interventions'; }
  // la consigne du jeu en haut de Vitisoft, ou ''
  consigneHabill() {
    const H = this.habill, X = HX.interv, K = X.consigne;
    let t = '';
    const M = this.mise6, K6 = MX.interv.consigne;
    if (M) t = M.intervAFaire ? (this.vue !== 'interventions' ? K6.menu : M.brouillon ? K6.saisie : K6.liste) : M.interv && M.etape === 'fin' ? K6.fait : ''; // (la mission 6)
    else if (H.intervAFaire) t = this.vue !== 'interventions' ? K.menu : H.brouillon ? K.saisie((X.palox * X.parPalox).toLocaleString('fr-FR')) : K.liste;
    else if (H.apurerAFaire) t = K.gamma;
    else if (H.daeAFaire) t = HX.dae.consigne.vitisoft; // (le DAE se fait dans Gamma 2, pas dans Vitisoft)
    else if (H.etape === 'fin' && H.interv) t = K.fait;
    return t ? `<p class="consigne vs-consigne">${esc(t)}</p>` : '';
  }
  // les vues de Vitisoft de l'habillage, ou ''
  vueHabill() { return this.vue === 'produits' ? this.habillStock() : this.vue === 'interventions' ? this.interventions() : ''; }
  actionInterv(a) {
    const H = this.saisisseur, [nom, x] = a, X = this.mise6 ? MX.interv : HX.interv;
    const refus = t => { son.jouer('erreur'); this.toast(t); };
    if (nom === 'iv-nouvelle') { const r = H.nouvelleIntervention(); if (r) refus(r); }
    else if (nom === 'iv-mode' || nom === 'iv-preleve' || nom === 'iv-final') H.reglerInterv(nom.slice(3), x);
    else if (nom === 'iv-titre') H.reglerInterv('titre');
    else if (nom === 'iv-qte') H.reglerInterv('qte', Number(x));
    else if (nom === 'iv-annuler') H.annulerIntervention();
    else if (nom === 'iv-enregistrer') {
      const r = H.noterIntervention();
      if (r) refus(r); else { this.voir('produits'); this.toast(X.enregistree(X.numero)); }
    }
  }
  // Produits : le stock en bouteilles, TB (à habiller) et habillées (prêtes à vendre)
  habillStock() {
    const H = this.habill, X = HX.interv, L = X.l, nb = n => n.toLocaleString('fr-FR'), fait = H.intervFaite;
    const lignes = H.stock().map(([id, nom, nues, hab]) => `<tr><td data-l="${esc(L.produit)}"><b>${esc(nom)}</b></td><td data-l="${esc(L.contenant)}">${esc(X.contenant)}</td>
      <td data-l="${esc(L.nuesC)}" class="n">${nb(nues)}</td><td data-l="${esc(L.habilleesC)}" class="n">${id === X.vin && fait ? `<span class="vs-ok">${nb(hab)}</span>` : nb(hab)}</td></tr>`).join('');
    return `<h2>Produits</h2><table class="vs-grille"><caption>${esc(L.stock)}</caption>
      <thead><tr><th>${esc(L.produit)}</th><th>${esc(L.contenant)}</th><th class="n">${esc(L.nues)}</th><th class="n">${esc(L.habillees)}</th></tr></thead><tbody>${lignes}</tbody></table>
      <p class="vs-note">${esc(X.note)}</p>`;
  }
  // Interventions (le chemin du SAV : Produits / Gestion des stocks / Interventions) : la saisie (pendant la mission 3),
  // et la liste
  interventions() {
    const H = this.saisisseur, X = HX.interv, L = X.l, B = H.brouillon, nb = n => n.toLocaleString('fr-FR');
    const lignes = this.habill.interventions().map(([n, d, t, p, f, q]) => `<tr><td data-l="${esc(L.numero)}"><b>${n}</b></td><td data-l="${esc(L.date)}">${d}</td><td data-l="${esc(L.titreChamp)}">${esc(t)}</td>
      <td data-l="${esc(L.preleve)}">${esc(p)}</td><td data-l="${esc(L.final)}">${esc(f)}</td><td data-l="${esc(L.quantite)}" class="n">${nb(q)}</td></tr>`).join('');
    const liste = `<table class="vs-grille"><caption>${esc(L.liste)}</caption>
      <thead><tr><th>${esc(L.numero)}</th><th>${esc(L.date)}</th><th>${esc(L.titreChamp)}</th><th>${esc(L.preleve)}</th><th>${esc(L.final)}</th><th class="n">${esc(L.quantite)}</th></tr></thead><tbody>${lignes}</tbody></table>`;
    const ajouter = H.etape === 'jour' && !H.interv && !B ? `<p class="po-bas"><button class="vs-bt vert gros${H.intervAFaire ? ' guide' : ''}" data-a="iv-nouvelle">${esc(L.ajouter)}</button></p>` : '';
    return `<p class="vs-chemin">${esc(L.chemin)}</p><h2>${esc(L.titre)}</h2>${B ? (this.mise6 ? this.interv6() : this.intervSaisie()) : ajouter}${liste}`;
  }
  // « Ajouter Intervention » : sur le stock principal (ou entre dépôts), le produit prélevé (ceux qui ont des TB) et la
  // quantité, le produit final ajouté (les mêmes vins, habillés), la date, le titre ; ce qu'il faut toucher ensuite mis en
  // évidence
  intervSaisie() {
    const H = this.habill, X = HX.interv, L = X.l, B = H.brouillon, g = H.guideInterv, nb = n => n.toLocaleString('fr-FR');
    const opt = (a, t, on, gd) => `<button class="${on ? 'on' : ''}${gd ? ' guide' : ''}" data-a="${a}">${esc(t)}</button>`;
    const rangee = (t, c, fixe) => `<div class="po-filtre${fixe ? ' fixe' : ''}"><span>${esc(t)}</span><div class="po-opts">${c}</div></div>`;
    const S = H.stock(), modes = opt('iv-mode:principal', L.principal, B.mode === 'principal', g === 'principal') + opt('iv-mode:depots', L.depots, B.mode === 'depots', false);
    const preleves = S.filter(s => s[2] > 0).map(([id, , nues]) => opt('iv-preleve:' + id, `${X.tb(id)} (${nb(nues)})`, B.preleve === id, g === 'preleve' && id === X.vin)).join('');
    const finals = S.filter(s => s[2] > 0).map(([id]) => opt('iv-final:' + id, X.hab(id), B.final === id, g === 'final' && id === X.vin)).join('');
    const qte = opt('iv-qte:-1', L.moins, false, g === 'moins') + `<span class="po-compte"><b>${nb(B.qte)}</b> ${esc(L.bouteilles)}</span>` + opt('iv-qte:1', L.plus, false, g === 'plus');
    const date = `<button class="on" disabled>${dateJeu(this.jour, 'chiffres')}</button>`;
    const titre = B.titre ? `<button class="on" disabled>${esc(X.titre)}</button>` : opt('iv-titre', L.vide, false, g === 'titre');
    return `<section class="po-boite"><header>${esc(L.ajouter)}</header><div class="po-filtres">
      ${rangee(L.ou, modes)}${B.mode === 'depots' ? `<p class="vs-note">${esc(L.depotsNote)}</p>` : ''}${rangee(L.preleve, preleves)}${rangee(L.quantite, qte)}${rangee(L.final, finals)}${rangee(L.date, date, true)}${rangee(L.titreChamp, titre)}</div>
      <footer><button class="vs-bt" data-a="iv-annuler">${esc(L.annuler)}</button><button class="vs-bt vert${g === 'valider' ? ' guide' : ''}" data-a="iv-enregistrer">${esc(L.valider)}</button></footer></section>`;
  }

  // la mission 6 : « Ajouter Intervention », la mise en bouteille : le produit prélevé est le vin en cuve, le produit final
  // ajouté les bouteilles tirées-bouchées (MISE.interv) ; les mêmes champs que l'habillage
  interv6() {
    const H = this.mise6, X = HX.interv, Y = MX.interv, L = X.l, B = H.brouillon, g = H.guideInterv, nb = n => n.toLocaleString('fr-FR');
    const opt = (a, t, on, gd) => `<button class="${on ? 'on' : ''}${gd ? ' guide' : ''}" data-a="${a}">${esc(t)}</button>`;
    const rangee = (t, c, fixe) => `<div class="po-filtre${fixe ? ' fixe' : ''}"><span>${esc(t)}</span><div class="po-opts">${c}</div></div>`;
    const modes = opt('iv-mode:principal', L.principal, B.mode === 'principal', g === 'principal') + opt('iv-mode:depots', L.depots, B.mode === 'depots', false);
    const preleves = Y.vracs.map(([id, nom, hl]) => opt('iv-preleve:' + id, `${nom} (${Y.hl(hl)})`, B.preleve === id, g === 'preleve' && id === 'clos')).join('');
    const finals = this.habill.stock().map(([id]) => opt('iv-final:' + id, X.tb(id), B.final === id, g === 'final' && id === Y.final)).join('');
    const qte = opt('iv-qte:-1', L.moins, false, g === 'moins') + `<span class="po-compte"><b>${nb(B.qte)}</b> ${esc(L.bouteilles)}</span>` + opt('iv-qte:1', L.plus, false, g === 'plus');
    const date = `<button class="on" disabled>${dateJeu(this.jour, 'chiffres')}</button>`;
    const titre = B.titre ? `<button class="on" disabled>${esc(Y.titre)}</button>` : opt('iv-titre', L.vide, false, g === 'titre');
    return `<section class="po-boite"><header>${esc(L.ajouter)}</header><div class="po-filtres">
      ${rangee(L.ou, modes)}${B.mode === 'depots' ? `<p class="vs-note">${esc(L.depotsNote)}</p>` : ''}${rangee(L.preleve, preleves)}${rangee(L.quantite, qte)}${rangee(L.final, finals)}${rangee(L.date, date, true)}${rangee(L.titreChamp, titre)}</div>
      <footer><button class="vs-bt" data-a="iv-annuler">${esc(L.annuler)}</button><button class="vs-bt vert${g === 'valider' ? ' guide' : ''}" data-a="iv-enregistrer">${esc(L.valider)}</button></footer></section>`;
  }

  /* ------------------------------------------------------------ mission 3 : Gamma 2, le DAE des palox */
  // (Teddy, 13/12/2026 : « vu que le vin part pour un site différent, il faut faire un DAE » ; il a tranché : dans Gamma 2,
  // sur le portable du bureau du chai ; textes.js HABILLAGE.dae, ses sources ; mission3.js : saisirDae, reglerDae,
  // suivantDae, verifierDae, emettreDae, apurerDae) : une fenêtre du navigateur, écrite à notre façon (« Gamma 2 » en
  // clair, ni logo ni charte imités). Deux onglets : « Créer DAE » (Saisir DAE, en trois étapes : Circulation nationale et
  // le destinataire, choisi par son nom ; les informations sur l'expédition, la mention « travail à façon » ; les articles
  // avant façonnage ; Émettre) et « DAE reçus » (celui de l'imprimerie au retour : « Accuser réception »). Ni numéro
  // d'accise ni numéro de DAE (aucune source n'en donne le format).
  // l'onglet que la mission attend, ou null
  get gmVoulu() { const f = this.aFaireHabill(); return f && f.app === 'gamma' ? (f.quoi === 'dae' ? 'creer' : 'recus') : null; }
  gammaMontrer() { const v = this.gmVoulu; if (v) this.gmOnglet = v; }
  // l'icône de Gamma 2 sur le bureau : pendant la mission 3 (sa fenêtre est refermée quand on se rassoit après : ouvrir)
  get gmIcone() { const H = this.habill; return !!H && ['jour', 'fin'].includes(H.etape); }
  actionGamma(a) {
    const H = this.habill, [nom, x] = a, D = HX.dae;
    const refus = t => { son.jouer('erreur'); this.toast(t); };
    if (nom === 'gm-onglet') this.gmOnglet = x;
    else if (nom === 'gm-saisir') { const r = H.saisirDae(); if (r) refus(r); }
    else if (nom === 'gm-nationale' || nom === 'gm-mention') H.reglerDae(nom.slice(3));
    else if (nom === 'gm-dest' || nom === 'gm-article') H.reglerDae(nom.slice(3), x);
    else if (nom === 'gm-qte') H.reglerDae('qte', Number(x));
    else if (nom === 'gm-suivant') { const r = H.suivantDae(); if (r) refus(r); }
    else if (nom === 'gm-precedent') H.precedentDae();
    else if (nom === 'gm-annuler') H.annulerDae();
    else if (nom === 'gm-emettre' && !this.gmAttente) { const r = H.verifierDae(3); if (r) refus(r); else { this.gmAttente = 1.2; son.jouer('envoi'); } }
    else if (nom === 'gm-accuser') { const r = H.apurerDae(); if (r) refus(r); else this.toast(D.apureToast); }
  }
  // la consigne du jeu en haut de Gamma 2, ou ''
  gammaConsigne() {
    const H = this.habill, K = HX.dae.consigne, B = H.brouillonDae, f = this.aFaireHabill(), X = HX.interv;
    let t = '';
    if (f && f.app === 'gamma' && this.gmOnglet !== this.gmVoulu) t = f.quoi === 'dae' ? K.ongletCreer : K.ongletRecus;
    else if (f && f.quoi === 'dae') t = this.gmAttente ? '' : !B ? K.saisir : B.etape === 1 ? K.etape1 : B.etape === 2 ? K.etape2 : K.etape3((X.palox * X.parPalox).toLocaleString('fr-FR'));
    else if (f && f.quoi === 'apurer') t = K.apurer;
    else if (H.etape === 'jour' && H.daeAller && !H.livre && !H.sms && this.gmOnglet === 'creer') t = K.emis;
    else if (H.etape === 'jour' && H.apure && !H.interv) t = K.apure;
    return t ? `<p class="consigne gm-consigne">${esc(t)}</p>` : '';
  }
  // un DAE en récapitulatif : ses lignes, son état
  gmFiche(titre, l, etat, ok, pied = '') {
    return `<article class="gm-fiche"><header><h3>${esc(titre)}</h3><span class="gm-etat${ok ? ' ok' : ''}">${esc(etat)}</span></header>
      <dl>${l.map(([t, v]) => `<dt>${esc(t)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>${pied}</article>`;
  }
  gammaHtml() {
    const H = this.habill, D = HX.dae, voulu = this.gmVoulu;
    const ong = D.onglets.map(([id, t]) => `<button class="gm-ong${this.gmOnglet === id ? ' on' : ''}${voulu === id && this.gmOnglet !== id ? ' guide' : ''}" data-a="gm-onglet:${id}">${esc(t)}</button>`).join('');
    const corps = this.gmOnglet === 'recus' ? this.gammaRecus() : this.gammaCreer();
    return `<div class="gm"><header class="gm-tete"><b class="gm-nom">${esc(D.nom)}</b><span class="gm-sous">${esc(D.sous)}</span><span class="gm-op">${esc(D.operateur)}</span></header>
      <nav class="gm-onglets">${ong}</nav><main class="gm-main">${this.gammaConsigne()}${corps}</main></div>`;
  }
  // le volume en hL d'un nombre de bouteilles de 75 cl
  gmVolume(n) { return (n * 0.75 / 100).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  // « Créer DAE » : le DAE émis (son récapitulatif), l'attente, la saisie, ou l'accueil et « Saisir DAE »
  gammaCreer() {
    const H = this.habill, D = HX.dae, X = HX.interv, L = D.lignes, q = X.palox * X.parPalox, nb = n => n.toLocaleString('fr-FR');
    if (this.gmAttente) return `<div class="gm-attente"><span class="roue petite"></span>${esc(D.attente)}</div>`;
    if (H.daeFait && H.etape !== 'avant') {
      const imp = D.destinataires[0];
      return this.gmFiche(D.aller, [[L.expediteur, D.domaine], [L.destinataire, `${imp[1]}, ${imp[2]}`], [L.circulation, D.circulation], [L.infos, D.mention], [L.articles, D.articlesDe(X.tb(X.vin), nb(q), this.gmVolume(q))]],
        H.livre || H.sms || H.rentree || H.apureFait ? D.etats.apureImp : D.etats.emis, true);
    }
    if (H.brouillonDae) return this.gammaSaisie();
    const peut = H.etape === 'jour' && !H.livre && !H.sms;
    return `<section class="gm-carte"><h3>${esc(D.onglets[0][1])}</h3><p>${esc(D.accueil)}</p>
      ${peut ? `<button class="gm-bt${H.daeAFaire ? ' guide' : ''}" data-a="gm-saisir">${esc(D.saisir)}</button>` : `<p class="gm-vide">${esc(D.aucunEmis)}</p>`}</section>`;
  }
  // la saisie, étape par étape : ce qu'il faut toucher ensuite mis en évidence
  gammaSaisie() {
    const H = this.habill, D = HX.dae, X = HX.interv, B = H.brouillonDae, g = H.guideDae, nb = n => n.toLocaleString('fr-FR');
    const etapes = D.etapes.map((t, i) => `<li class="${i + 1 === B.etape ? 'on' : i + 1 < B.etape ? 'ok' : ''}"><b>${i + 1}</b>${esc(t)}</li>`).join('');
    const opt = (a, t, on, gd, sous = '') => `<button class="${on ? 'on' : ''}${gd ? ' guide' : ''}" data-a="${a}">${esc(t)}${sous ? `<small>${esc(sous)}</small>` : ''}</button>`;
    const champ = (t, c) => `<div class="gm-champ"><span>${esc(t)}</span><div class="gm-opts">${c}</div></div>`;
    let c = '';
    if (B.etape === 1) {
      c = `<button class="gm-case${B.nationale ? ' on' : ''}${g === 'nationale' ? ' guide' : ''}" data-a="gm-nationale"><i></i>${esc(D.nationale)}</button>`
        + champ(D.destinataire, D.destinataires.map(([id, nom, ou]) => opt('gm-dest:' + id, nom, B.dest === id, g === 'dest' && id === 'imprimerie', ou)).join(''))
        + `<p class="gm-note">${esc(D.noteDest)}</p>`;
    } else if (B.etape === 2) {
      c = champ(D.infos, B.mention ? `<button class="on" disabled>${esc(D.mention)}</button>` : opt('gm-mention', D.vide, false, g === 'mention'));
    } else {
      const S = H.stock(), arts = D.articles.map(id => opt('gm-article:' + id, X.tb(id), B.article === id, g === 'article' && id === X.vin, D.enStock(nb(S.find(s => s[0] === id)[2])))).join('')
        + opt('gm-article:habille', X.hab(X.vin), B.article === 'habille', false);
      const qte = opt('gm-qte:-1', X.l.moins, false, g === 'moins') + `<span class="gm-compte"><b>${nb(B.qte)}</b> ${esc(X.l.bouteilles)} · ${esc(D.volume(this.gmVolume(B.qte)))}</span>` + opt('gm-qte:1', X.l.plus, false, g === 'plus');
      c = champ(D.article, arts) + champ(D.quantite, qte);
    }
    const suite = B.etape < 3 ? `<button class="gm-bt${g === 'suivant' ? ' guide' : ''}" data-a="gm-suivant">${esc(D.suivant)}</button>` : `<button class="gm-bt${g === 'emettre' ? ' guide' : ''}" data-a="gm-emettre">${esc(D.emettre)}</button>`;
    return `<section class="gm-saisie"><header><h3>${esc(D.saisir)}</h3><ol class="gm-etapes">${etapes}</ol></header><div class="gm-corps"><h4>${esc(D.etapes[B.etape - 1])}</h4>${c}</div>
      <footer><button class="gm-bt gris" data-a="gm-annuler">${esc(D.annuler)}</button>${B.etape > 1 ? `<button class="gm-bt gris" data-a="gm-precedent">${esc(D.precedent)}</button>` : ''}${suite}</footer></section>`;
  }
  // « DAE reçus » : celui de l'imprimerie, émis quand l'habillage est fini (son message) ; « Accuser réception »
  gammaRecus() {
    const H = this.habill, D = HX.dae, X = HX.interv, L = D.lignes, q = X.palox * X.parPalox, nb = n => n.toLocaleString('fr-FR');
    const ok = H.apureFait;
    if (!H.sms && !ok) return `<p class="gm-vide">${esc(D.aucun)}</p>`;
    const imp = D.destinataires[0];
    const pied = ok ? '' : `<footer><button class="gm-bt${H.apurerAFaire ? ' guide' : ''}" data-a="gm-accuser">${esc(D.accuser)}</button></footer>`;
    return this.gmFiche(D.retour, [[L.expediteur, `${imp[1]}, ${imp[2]}`], [L.destinataire, D.domaine], [L.circulation, D.circulation], [L.infos, D.mentionRetour], [L.articles, D.articlesDe(X.hab(X.vin), nb(q), this.gmVolume(q))]],
      ok ? D.etats.apure : D.etats.recu, ok, pied) + `<p class="gm-note">${esc(D.noteRecu)}</p>`;
  }

  vitisoft(m) {
    const vue = this.vue === 'courrier' ? 'clients' : this.vue, gm = this.menuVoulu();
    const menu = V.menu.map(([r, items]) => `<b>${esc(r)}</b>${items.map(([id, t]) => `<button class="${id === vue ? 'on' : ''}${id === gm ? ' guide' : ''}" data-a="vue:${id}">${esc(t)}</button>`).join('')}`).join('');
    const corps = VUES.includes(this.vue) ? this[this.vue](m) : this.vueHabill() || this.vuePortes() || this.fiche();
    return `<div class="vs"><header class="vs-barre"><button data-a="vue:accueil">VITISOFT</button><span>${esc(V.domaine)}</span></header>
      <div class="vs-corps"><nav class="vs-menu">${menu}</nav><main class="vs-main">${this.consigneVs()}${corps}</main></div>
      ${this.reglement ? this.fenReglement(m) : ''}</div>`;
  }

  afficher() {
    const m = this.jeu.mission, f = this.fenetre;
    // ce qui défile garde sa place quand on redessine le même écran
    const haut = s => this.el.querySelector(s)?.scrollTop || 0, menu = haut('.vs-menu'), main = haut('.vs-main'), bu = haut('.pt-bureau'), tel = this.jeu.tel;
    const bv = haut('.bv-main'), cs = haut('.cs-sel'), reg = haut('.cs-reg-corps'), gm = haut('.gm-main');
    const pied = `<p class="pc-h"><b class="pc-heure">${this.jeu.heureTxt}</b>${dateJeu(this.jour, 'chiffres')}</p>`;
    // mission 4 : la caisse, en plein écran (le portable sur le parvis) ; « Se lever » reste possible ; au-dessus du
    // portable, ce qui est au jeu (le client, la consigne, l'affichette ; caisse.js : rendu)
    const caisse = this.ecran === 'caisse';
    this.el.classList.toggle('caisse', caisse && this.ouvert);
    if (this.elJeu) this.elJeu.hidden = !caisse || !this.ouvert; // (« Laisser la caisse à Marc » : on s'est levé)
    if (caisse) {
      const R = this.caisse.rendu(), j = this.elJeu ? this.elJeu.querySelector('.cs-jeu') : null, jh = j ? j.scrollTop : 0;
      $('pc-ecran').innerHTML = `<div class="pc-bureau pc-caisse">${R.ecran}
        <footer class="pc-barre"><button class="pc-lever" data-a="quitter">Se lever</button><div class="pc-taches"><span class="pc-t on"><span class="ic vitisoft">${ICONES.vitisoft}</span><b>Vitisoft</b></span></div>${pied}</footer></div>`;
      if (this.elJeu) { this.elJeu.innerHTML = R.jeu; const j2 = this.elJeu.querySelector('.cs-jeu'); if (j2) j2.scrollTop = jh; }
      this.hauteurJeu(); // (avant de faire défiler jusqu'à ce qu'il faut toucher : l'écran a sa hauteur)
      const e = this.el.querySelector('.cs-sel'); if (e) e.scrollTop = cs;
      const r = this.el.querySelector('.cs-reg-corps'); if (r) r.scrollTop = reg; // (la fenêtre Règlement, sur un petit écran)
      this.montrerGuide();
      return;
    }
    // mission 4 : l'appli que la mission attend (son icône, ou sa fenêtre dans la barre des tâches, mise en évidence) ;
    // l'icône de Brevo une fois la campagne créée
    const voulu = (this.aFaire() || this.aFaireHabill() || {}).app, P4 = this.jeu.portes;
    const icone = id => `<button class="pc-ico${this.conseil === id || (voulu === id && !this.ouvertes.includes(id)) ? ' conseil' : ''}" data-a="lancer:${id}"><span class="ic ${id}">${ICONES[id]}</span>${NOMS[id]}</button>`;
    const taches = this.ouvertes.map(id => `<button class="pc-t${f === id ? ' on' : ''}${voulu === id && f !== id ? ' guide' : ''}" data-a="tache:${id}" aria-label="${NOMS[id]}"><span class="ic ${id}">${ICONES[id]}</span><b>${NOMS[id]}</b></button>`).join('');
    const boutons = id => `<button data-a="reduire" aria-label="Réduire"><i class="moins"></i></button><button class="x" data-a="fermerF:${id}" aria-label="Fermer">×</button>`;
    let fen = '';
    if (f === 'vitisoft') fen = `<section class="win"><header class="win-titre"><span>Vitisoft</span>${boutons(f)}</header>${this.vitisoft(m)}</section>`;
    else if (f === 'brevo') fen = `<section class="win nav-fenetre bv-fenetre"><header class="win-titre nav"><span class="nav-o"><i class="nav-ic brevo"></i>Brevo</span>${boutons(f)}</header>${this.brevo.html()}</section>`;
    else if (f === 'gamma') fen = `<section class="win nav-fenetre gm-fenetre"><header class="win-titre nav"><span class="nav-o"><i class="nav-ic gamma"></i>${NOMS.gamma}</span>${boutons(f)}</header>${this.gammaHtml()}</section>`;
    else if (NAVIGATEUR.includes(f)) {
      const corps = tel.vuePortable(f, this.ecrans[f]);
      this.ecrans[f] = tel.app;
      fen = `<section class="win nav-fenetre"><header class="win-titre nav"><span class="nav-o"><i class="nav-ic ${f}"></i>${NOMS[f]}</span>${boutons(f)}</header>
      <div class="pt-bureau app-${tel.app}">${corps}</div></section>`;
    }
    const brevo = (P4 && P4.campagne.ouverte) || this.conseil === 'brevo' || this.ouvertes.includes('brevo') ? icone('brevo') : '';
    const gamma = this.gmIcone ? icone('gamma') : ''; // (mission 3 : le DAE des palox)
    $('pc-ecran').innerHTML = `<div class="pc-bureau"><div class="pc-icones">${icone('vitisoft')}${icone('bureau')}${icone('viticode')}${icone('phyto')}${gamma}${brevo}</div>${this.penseBete(m)}${fen}
      <footer class="pc-barre"><button class="pc-lever" data-a="quitter">Se lever</button><div class="pc-taches">${taches}</div>${pied}</footer></div>`;
    { const cs = this.el.querySelector(COLLEE); if (cs && this.pli) { if (this.pli === cs.textContent) cs.classList.add('plie'); else this.pli = ''; } } // (repliée : elle le reste tant qu'elle dit la même chose)
    const garder = (s, v) => { const e = this.el.querySelector(s); if (e) e.scrollTop = v; };
    garder('.vs-menu', menu);
    if (this.derniereVue === this.vue) garder('.vs-main', main);
    if (NAVIGATEUR.includes(f) && this.dernierEcran === f + tel.app) garder('.pt-bureau', bu);
    if (f === 'brevo' && this.dernierEcran === 'brevo' + this.brevo.onglet) garder('.bv-main', bv);
    if (f === 'gamma' && this.dernierEcran === 'gamma' + this.gmOnglet) garder('.gm-main', gm);
    this.derniereVue = this.vue; this.dernierEcran = NAVIGATEUR.includes(f) ? f + tel.app : f === 'brevo' ? 'brevo' + this.brevo.onglet : f === 'gamma' ? 'gamma' + this.gmOnglet : '';
    this.montrerGuide();
  }
  // mission 4 : ce qu'il faut toucher (mis en évidence) défile jusqu'à se voir, quand il vient de changer (pas à chaque
  // image : on peut faire défiler soi-même) ; seulement dans la zone qui défile (jamais la page du jeu)
  montrerGuide() {
    const g = this.el.querySelector('#pc-ecran .win .guide, #pc-ecran .cs-reg .guide'), cle = g ? g.dataset.a : '';
    if (g && cle !== this.dernierGuide) {
      let z = g.parentElement; // (la zone qui défile vraiment : selon la taille de l'écran, ce n'est pas la même)
      while (z && z.id !== 'pc-ecran' && !(z.scrollHeight > z.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(z).overflowY))) z = z.parentElement;
      if (z && z.id !== 'pc-ecran') {
        const r = g.getBoundingClientRect(), b = z.getBoundingClientRect();
        if (r.bottom > b.bottom - 6) z.scrollTop += r.bottom - b.bottom + 14;
        else if (r.top < b.top + 6) z.scrollTop -= b.top - r.top + 14;
      }
    }
    this.dernierGuide = cle;
  }
}
