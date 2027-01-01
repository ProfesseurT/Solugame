// La sauvegarde, dans le navigateur (localStorage, sur cet appareil ; en navigation privée, rien n'est gardé et le jeu
// marche quand même). Deux choses :
// - les missions gagnées (on peut les rejouer depuis le téléphone : app Missions) ;
// - la partie en cours, enregistrée toute seule à des moments sûrs (main.js : sauver ; rien en train de se jouer : ni
//   geste, ni chargement, ni livraison, ni appel), reprise à l'accueil par « Continuer » : ce qui a été fait est gardé
//   (mission.js et mission2.js : instantane, reprendre), on reprend au domaine ; ce qui a bougé dans le monde aussi (les
//   voitures prises, poussées, les vélos pris, les poteaux renversés : main.js, instantaneMonde, reprendreMonde), une
//   mission rejouée n'en garde rien.
// À part, les restaurateurs du coin (restaurateurs.js) : ils survivent aux missions rejouées. À part aussi, la caisse des
// portes ouvertes (mission 4) : le nombre de parties (le tirage des commandes) et le meilleur service.
// Rejouer une mission recharge la page (tout repart de zéro, sans rien oublier de remettre) et la lance aussitôt (aLancer).
// Le jeu fini, pour l'essayer (Teddy, 03/12/2026 : « accéder au jeu terminé sans avoir à refaire tout le jeu, avec et sans
// les missions cachées ») : l'adresse ?fin (les six missions gagnées, les douze prospects à découvrir, le treizième, l'Auberge du Moulin, déjà rencontré) ou ?fin=tout (les
// douze aussi : rencontrés, commandes signées, livrées, facturées ; restaurateurs.js : toutFait). Un bac à sable (essai) :
// rien n'est lu ni écrit dans le navigateur (la partie de l'appareil, ses missions gagnées, ses prospects, sa caisse restent
// tels quels) ; les missions se lisent toutes gagnées ; la page rechargée redonne le jeu fini tout neuf (une mission rejouée
// depuis le téléphone aussi : l'adresse garde ?fin). main.js : lancer('fin').
import { nettoyerDomaine } from './outils.js';

const ESSAI = (() => { try { const v = new URLSearchParams(location.search).get('fin'); return v === null ? null : v === 'tout' ? 'tout' : 'fin'; } catch (_) { return null; } })();
const TOUTES = { tournee: true, traitement: true, habillage: true, portes: true, vrac: true, mise: true }; // (vrac : la mission 5, 12/12/2026)
const CLE = 'tournee-generale-partie', LANCER = 'tournee-generale-lancer', RESTOS = 'tournee-generale-restos', CAISSE = 'tournee-generale-caisse', CARNET = 'tournee-generale-carnet', TRAVAUX = 'tournee-generale-travaux', LIBRE = 'tournee-generale-libre', ACQUIS = 'tournee-generale-domaine-etat', V = 1;

// Ce qui est relu du navigateur est une donnée comme une autre (audit de sécurité, 24/12/2026) : quelqu'un a pu l'écrire à la
// main, une vieille version, un import, une extension. Rien d'abîmé n'empêche le jeu de démarrer : la partie n'est rendue
// que si elle a la forme d'une partie (partieSaine), les missions gagnées que si elles valent true sous un nom de mission ;
// le reste est ignoré (la clé est laissée telle quelle : la prochaine écriture la remet d'aplomb).
const objet = o => !!o && typeof o === 'object' && !Array.isArray(o);
// La version (V) et son chemin de migration (31/12/2026). Tout ce qui est gardé porte v ; ce qui est relu avec une autre
// version est ignoré : NE JAMAIS CHANGER V sans écrire le passage dans MIGRATIONS, sinon toutes les parties des joueurs, leurs
// missions gagnées, leur carnet, leurs prospects et leurs travaux disparaissent d'un coup. Un champ de plus se passe de tout
// cela : facultatif, absent d'une partie d'avant (c'est la règle depuis le début) ; V ne change que si une forme change.
// MIGRATIONS[n] : le passage de la version n à n + 1, une fonction par sorte de donnée (jeu : { gagnees, partie } ; restos,
// caisse, carnet, travaux ; exporte : l'enveloppe d'un export, ses parties sont migrées chacune à leur tour) ; une sorte
// absente du passage n'a pas changé de forme. Exemple, le jour où V vaut 2 : { 1: { jeu: o => ({ ...o, partie: ... }) } }.
// Le jeu libre (LIBRE) est une partie nue, sans version : un passage qui change la forme d'une partie doit le relire aussi.
// migrer rend l'objet à la version voulue, ou tel quel s'il n'y a pas de chemin (plus récent que la page, passage manquant,
// passage qui échoue) : il est alors ignoré comme avant, jamais une raison de ne pas démarrer.
const MIGRATIONS = {};
export const migrer = (o, sorte, cible = V, table = MIGRATIONS) => {
  if (!objet(o) || !Number.isInteger(o.v) || o.v < 1 || o.v >= cible) return o;
  let x = o;
  try {
    for (let v = o.v; v < cible; v++) {
      const pas = table[v]; if (!objet(pas)) return o;
      if (pas[sorte]) x = pas[sorte](x);
      if (!objet(x)) return o;
      x = { ...x, v: v + 1 };
    }
  } catch (_) { return o; }
  return x;
};
const relu = (k, sorte) => migrer(JSON.parse(localStorage.getItem(k)), sorte);
const PARTS = ['jeu', 'restos', 'caisse', 'carnet', 'travaux'];
const migrerExport = o => {
  const x = migrer(o, 'exporte'); if (x === o) return o;
  for (const k of PARTS) if (objet(x[k])) x[k] = migrer(x[k], k);
  return x;
};
const partieSaine = P => objet(P) && typeof P.mission === 'string' && Object.hasOwn(TOUTES, P.mission) && objet(P.etat) && Number.isFinite(P.minutes) && P.minutes >= 0 && P.minutes < 1e7 && Number.isFinite(P.ventes)
  && (P.monde == null || objet(P.monde)) && (P.bureau == null || objet(P.bureau));
const lire = () => {
  try {
    const o = relu(CLE, 'jeu');
    if (objet(o) && o.v === V && objet(o.gagnees)) {
      const gagnees = {}; for (const id of Object.keys(TOUTES)) if (o.gagnees[id] === true) gagnees[id] = true;
      return { v: V, gagnees, partie: partieSaine(o.partie) ? o.partie : null };
    }
  } catch (_) { /* illisible, ou interdit */ }
  return { v: V, gagnees: {}, partie: null };
};
// La caisse relue : { v, parties, meilleur: { medaille, corrections, temps, ca } } (l'accueil écrit le meilleur service : une
// médaille inconnue l'arrêtait net, main.js meilleurService). Les prospects : { v, n, nl, r: { id: { s, ls: [{ s }] } } }, chaque
// statut un mot (jamais un nom du prototype des objets : restaurateurs.js le cherche dans ses tables), ls une liste de commandes
const MEDAILLES = ['or', 'argent', 'bronze'], mot = x => typeof x === 'string' && x.length <= 24 && !(x in {});
const compte = x => Number.isFinite(x) && x >= 0 && x < 1e9;
const caisseSaine = o => objet(o) && o.v === V && (o.parties == null || (Number.isInteger(o.parties) && o.parties >= 0 && o.parties < 1e6))
  && (o.meilleur == null || (objet(o.meilleur) && MEDAILLES.includes(o.meilleur.medaille) && compte(o.meilleur.corrections) && compte(o.meilleur.temps) && compte(o.meilleur.ca)));
const restosSains = o => objet(o) && o.v === V && (o.n == null || compte(o.n)) && (o.nl == null || compte(o.nl)) && (o.r == null || (objet(o.r)
  && Object.values(o.r).every(x => objet(x) && (x.s == null || mot(x.s)) && (x.ls == null || (Array.isArray(x.ls) && x.ls.length <= 200 && x.ls.every(l => objet(l) && (l.s == null || mot(l.s))))))));
// L'export (« Ma partie », partie.js) : les trois clés du jeu et les préférences, en un texte d'une ligne : « TG1. », une somme de
// contrôle, puis le contenu en base64 (rien qu'un mail ou une messagerie abîme). Jamais le prénom ni l'email de l'inscription : un
// fichier se donne à d'autres ; seulement qu'on est inscrit, pour ne pas le redemander sur l'autre appareil.
const ENTETE = 'TG1', PREFS = ['heros', 'radio', 'wtf', 'station', 'domaine'].map(k => 'tournee-generale-' + k);
const INSCRIT = 'tournee-generale-inscription'; // (inscription.js)
const inscription = () => { try { const o = JSON.parse(localStorage.getItem(INSCRIT)); return objet(o) && o.v === 1 ? o : null; } catch (_) { return null; } };
const somme = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
const brut = k => { try { return localStorage.getItem(k); } catch (_) { return null; } };
const travauxBruts = () => { try { const x = migrer(JSON.parse(brut(TRAVAUX)), 'travaux'); return travauxSains(x) ? x : null; } catch (_) { return null; } };
// Un fichier peut venir d'un autre (sain) : aucun texte ne porte de balise ni de guillemet (le téléphone et l'ordinateur
// écrivent du HTML), aucune clé ne vise le prototype des objets (__proto__, constructor, prototype), aucun nombre n'est
// infini (« 1e999 » se lit Infinity), rien n'est plus profond que 40 niveaux, et le tout ne compte pas plus de NOEUDS_MAX
// valeurs (une partie en compte quelques milliers : un tableau d'un million de cases ne fige pas la reprise)
const NOEUDS_MAX = 200000, TEXTE_MAX = 4000, INTERDITES = /^(__proto__|constructor|prototype)$/;
const sain = (o, n = 0, C = { n: 0 }) => ++C.n <= NOEUDS_MAX && n < 40 && (typeof o === 'string' ? o.length <= TEXTE_MAX && !/[<>"]/.test(o)
  : typeof o === 'number' ? Number.isFinite(o)
    : typeof o !== 'object' || o === null || Object.entries(o).every(([k, v]) => k.length <= 80 && !/[<>"]/.test(k) && !INTERDITES.test(k) && sain(v, n + 1, C)));
// les préférences d'un export : chacune une valeur connue (le personnage, la radio, le mode WTF, la station), le nom du
// domaine nettoyé comme à la saisie ; une valeur inconnue n'est pas écrite
const PREF = { heros: /^[a-z][a-z0-9]{0,23}$/, radio: /^(on|off)$/, wtf: /^(on|off)$/, station: /^[\w-]{1,24}$/ };
// le carnet (succes.js) relu : { v, g: { clé: palier atteint }, n: { clé: compteur } }, rien que des nombres sous des clés courtes
const nombres = (o, max) => objet(o) && Object.entries(o).every(([k, x]) => /^[\w-]{1,24}$/.test(k) && Number.isFinite(x) && x >= 0 && x <= max);
const carnetSain = o => objet(o) && o.v === V && nombres(o.g, 9) && nombres(o.n, 1e9);
// les travaux du domaine (travaux.js) relus : { v, c: connus, f: fois faits, j: le jour, m: le meilleur bilan, e: l'étape, t: le
// tableau lu, d: ce que les visiteurs du caveau ont déjà dit, leur commande en attente, a: ajoutés à sa journée (absents d'une sauvegarde d'avant) }, rien que des nombres sous des clés courtes
const travauxSains = o => objet(o) && o.v === V && ['c', 'f', 'j', 'm', 'e', 'd', 'a'].every(k => o[k] === undefined || nombres(o[k], 1e6)) && (o.t === undefined || o.t === 0 || o.t === 1);
// ce qui est acquis au domaine (31/12/2026 : la taille et la galerie murée, sorties du « monde » de la partie) relu :
// { v, ta: { c, b, p: { parcelle: { rang: une lettre par travée, de « 0 » à « o » } } }, gl: { e, i: [indices lus] } }
const acquisSains = o => objet(o) && o.v === V
  && (o.ta == null || (objet(o.ta) && compte(o.ta.c) && compte(o.ta.b) && (o.ta.p == null || (objet(o.ta.p) && Object.keys(o.ta.p).length <= 64 && Object.entries(o.ta.p).every(([k, R]) => /^\d{1,3}$/.test(k) && objet(R) && Object.keys(R).length <= 400
    && Object.entries(R).every(([r, s]) => /^\d{1,4}$/.test(r) && typeof s === 'string' && /^[0-o]{1,400}$/.test(s)))))))
  && (o.gl == null || (objet(o.gl) && compte(o.gl.e) && (o.gl.i == null || (Array.isArray(o.gl.i) && o.gl.i.length <= 12 && o.gl.i.every(mot)))));
// Écrire dans le navigateur (31/12/2026) : s'il refuse (navigation privée stricte, mémoire pleine, stockage interdit), le jeu
// marche quand même, et SAUVE.refuse le retient : main.js prévient le joueur, une fois (panne.js : stockage).
let refuse = false;
const garder = (k, t) => { try { localStorage.setItem(k, t); return true; } catch (_) { refuse = true; return false; } };
const ecrire = o => garder(CLE, JSON.stringify(o));

export const SAUVE = {
  essai: ESSAI, // 'fin', 'tout' (le jeu fini, les prospects aussi), ou null (le jeu)
  fige: !!ESSAI, // (plus rien ne s'enregistre : un essai, ou la page qui se recharge pour rejouer une mission)
  clos: false, // (tout vient d'être effacé ou importé : plus rien ne s'écrit par-dessus d'ici le rechargement)
  get refuse() { return refuse; }, // (le navigateur a refusé une écriture : rien ne dit que la partie est gardée)
  // missions gagnées : { tournee: true, traitement: true }
  get gagnees() { return ESSAI ? { ...TOUTES } : lire().gagnees; },
  gagner(id) { if (ESSAI || this.clos) return; const o = lire(); if (!o.gagnees[id]) { o.gagnees[id] = true; ecrire(o); } },
  // la partie en cours : { mission: 'tournee' | 'traitement' | 'habillage' | 'portes' | 'vrac', minutes, ventes, etat, bureau, monde,
  // quand } ou null ; minutes : l'heure et le jour du jeu (depuis le jour 0 à minuit : outils.js, dateJeu), une tournée
  // reprise le lendemain matin garde son jour (les dates, les heures d'ouverture suivent) ; monde : ce qui a bougé dans le
  // monde (les voitures prises et laissées, celles qu'un choc a poussées, les vélos pris, les poteaux renversés : main.js,
  // instantaneMonde ; absent s'il n'y a rien, ou dans une partie plus ancienne)
  get partie() { return ESSAI ? null : lire().partie; },
  enregistrer(p) { if (this.fige) return; const o = lire(); o.partie = p; ecrire(o); },
  // Le jeu libre (« Rejoindre mon domaine », main.js rejoindreDomaine), à part : ni une mission lancée ni une mission rejouée ne
  // l'efface, et il n'efface pas la mission en cours. La même forme qu'une partie (partieSaine).
  get libre() { if (ESSAI) return null; try { const o = JSON.parse(localStorage.getItem(LIBRE)); if (partieSaine(o)) return o; } catch (_) { /* illisible, ou interdit */ } return null; },
  enregistrerLibre(p) { if (this.fige) return; garder(LIBRE, JSON.stringify(p)); },
  effacerPartie() { if (ESSAI) return; const o = lire(); o.partie = null; ecrire(o); },
  // rejouer une mission (gagnée) : la partie en cours est remplacée ; la page se recharge et la lance
  rejouer(id) {
    this.effacerPartie(); this.fige = true; // plus rien ne s'enregistre d'ici le rechargement (pagehide)
    try { sessionStorage.setItem(LANCER, id); } catch (_) { /* tant pis : l'accueil s'affichera */ }
    location.reload();
  },
  // passer du jeu libre à la mission en cours ('reprendre'), ou l'inverse ('domaine') : la page se recharge, rien n'est effacé
  passerA(id) {
    this.fige = true;
    try { sessionStorage.setItem(LANCER, id); } catch (_) { /* tant pis : l'accueil s'affichera */ }
    location.reload();
  },
  // au chargement de la page : une mission à lancer tout de suite (rejouée depuis le téléphone), ou null
  aLancer() {
    try { const id = sessionStorage.getItem(LANCER); sessionStorage.removeItem(LANCER); return id; } catch (_) { return null; }
  },
  // Les restaurateurs du coin (restaurateurs.js), à part : qui l'on a rencontré, où en est chacun (relance, commande,
  // signature). Ce n'est pas une mission : rejouer une mission ne l'efface pas.
  get restos() { if (ESSAI) return null; try { const o = relu(RESTOS, 'restos'); if (restosSains(o)) return o; } catch (_) { /* illisible, ou interdit */ } return null; },
  enregistrerRestos(o) { if (ESSAI || this.clos) return; garder(RESTOS, JSON.stringify({ v: V, ...o })); },
  // La caisse des portes ouvertes (mission4.js, caisse.js), à part : parties, le nombre de missions 4 commencées (chacune
  // tire ses commandes d'après son rang : tirer) ; meilleur, le meilleur service ({ medaille, corrections, temps, ca }).
  // Rejouer une mission ne l'efface pas : c'est ce qui fait changer les commandes d'une partie à l'autre.
  // (un essai : en mémoire, le temps de la page)
  get caisse() { if (ESSAI) return this.caisseEssai || (this.caisseEssai = { v: V, parties: 0, meilleur: null }); try { const o = relu(CAISSE, 'caisse'); if (caisseSaine(o)) return o; } catch (_) { /* illisible, ou interdit */ } return { v: V, parties: 0, meilleur: null }; },
  enregistrerCaisse(o) { if (this.clos) return; if (ESSAI) { this.caisseEssai = { ...o, v: V }; return; } garder(CAISSE, JSON.stringify({ ...o, v: V })); },
  // Le carnet (succes.js), à part : les succès gagnés (g : le palier atteint) et les compteurs (n). Ni une mission rejouée ni
  // une partie remplacée ne l'effacent ; « recommencer de zéro » oui. (un essai : en mémoire, le temps de la page)
  get carnet() { if (ESSAI) return this.carnetEssai || null; try { const o = relu(CARNET, 'carnet'); if (carnetSain(o)) return o; } catch (_) { /* illisible, ou interdit */ } return null; },
  enregistrerCarnet(o) { if (this.clos) return; if (ESSAI) { this.carnetEssai = { ...o, v: V }; return; } garder(CARNET, JSON.stringify({ ...o, v: V })); },
  // Les travaux du domaine (travaux.js), à part comme le carnet : ceux qu'on connaît, ceux qu'on a faits et quel jour, le
  // meilleur bilan, l'étape des colis. (un essai : en mémoire, le temps de la page)
  get travaux() { let o = null; if (ESSAI) o = this.travauxEssai || null; else try { const x = relu(TRAVAUX, 'travaux'); if (travauxSains(x)) o = x; } catch (_) { /* illisible, ou interdit */ } return o && { v: o.c, f: o.f, j: o.j, m: o.m, e: o.e, t: o.t, d: o.d, a: o.a }; },
  enregistrerTravaux(E) { if (this.clos) return; const o = { v: V, c: E.v, f: E.f, j: E.j, m: E.m, e: E.e, t: E.t ? 1 : 0, d: E.d, a: E.a || {} }; if (ESSAI) { this.travauxEssai = JSON.parse(JSON.stringify(o)); return; } garder(TRAVAUX, JSON.stringify(o)); },
  // Ce qui est acquis au domaine (31/12/2026), à part comme le carnet et les travaux : les ceps taillés (taille.js) et la galerie
  // murée (galerie.js). Avant, ils étaient dans le « monde » de la partie : rejouer une mission les effaçait, le jeu libre avait
  // les siens. Ni une mission rejouée ni le passage au jeu libre ne les touchent ; « recommencer de zéro » oui. Une partie
  // d'avant, sans cette clé : main.js les relit dans son « monde » (reprendreAcquis). (un essai : en mémoire, le temps de la page)
  get acquis() { if (ESSAI) return this.acquisEssai || null; try { const o = JSON.parse(localStorage.getItem(ACQUIS)); if (acquisSains(o)) return o; } catch (_) { /* illisible, ou interdit */ } return null; },
  enregistrerAcquis(o) { if (this.clos) return; if (ESSAI) { this.acquisEssai = JSON.parse(JSON.stringify({ ...o, v: V })); return; } garder(ACQUIS, JSON.stringify({ ...o, v: V })); },
  // « Ma partie » (partie.js) : y a-t-il quelque chose à exporter ou à effacer
  get aGarder() { return !ESSAI && (!!this.partie || !!this.libre || Object.values(this.gagnees).some(Boolean) || !!brut(RESTOS) || !!brut(CAISSE) || !!brut(CARNET) || !!brut(TRAVAUX) || !!brut(ACQUIS)); },
  exporter() {
    const o = { v: V, jeu: lire(), libre: this.libre, restos: this.restos, caisse: brut(CAISSE) ? this.caisse : null, carnet: this.carnet, travaux: travauxBruts(), acquis: this.acquis, prefs: {} };
    for (const k of PREFS) { const x = brut(k); if (x !== null) o.prefs[k] = x; }
    if (inscription()?.inscrit === true) o.inscrit = true;
    let b = ''; for (const c of new TextEncoder().encode(JSON.stringify(o))) b += String.fromCharCode(c);
    b = btoa(b);
    return `${ENTETE}.${somme(b)}.${b}`;
  },
  // un export relu et vérifié : { gagnees, partie, restos, caisse, carnet, prefs }, ou null (abîmé, incomplet, pas à nous, piégé :
  // sain). Ne touche à rien. Ce qu'il rend ne s'écrit que sous les clés du jeu (importer)
  lireExport(t) {
    try {
      const [e, s, b, trop] = String(t).replace(/\s+/g, '').split('.');
      if (e !== ENTETE || trop !== undefined || somme(b) !== s) return null;
      const o0 = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(b), c => c.charCodeAt(0))));
      if (!objet(o0)) return null;
      // (les rangs taillés s'écrivent de « 0 » à « o », « < » et « > » compris : relus par leur propre contrôle, jamais affichés)
      if (o0.acquis != null && !acquisSains(o0.acquis)) return null;
      if (!sain({ ...o0, acquis: null })) return null;
      const o = migrerExport(o0); // (un export d'une version d'avant : migré, une fois vérifié)
      if (o.v !== V || !objet(o.jeu) || o.jeu.v !== V || !objet(o.jeu.gagnees)) return null;
      const P = o.jeu.partie ?? null, gagnees = {};
      for (const id of Object.keys(TOUTES)) if (o.jeu.gagnees[id] === true) gagnees[id] = true;
      if (P !== null && !partieSaine(P)) return null;
      if (o.libre != null && !partieSaine(o.libre)) return null;
      if (o.restos != null && !restosSains(o.restos)) return null;
      if (o.caisse != null && !caisseSaine(o.caisse)) return null;
      if (o.carnet != null && !carnetSain(o.carnet)) return null;
      if (o.travaux != null && !travauxSains(o.travaux)) return null;
      const prefs = {};
      for (const k of PREFS) {
        const x = objet(o.prefs) && Object.hasOwn(o.prefs, k) ? o.prefs[k] : null, c = k.slice('tournee-generale-'.length);
        if (typeof x !== 'string') continue;
        if (c === 'domaine') { const n = nettoyerDomaine(x); if (n) prefs[k] = n; } else if (PREF[c].test(x) && !(x in {})) prefs[k] = x; // (ni « constructor » ni « toString » : le jeu cherche ces valeurs dans ses tables)
      }
      // (un export d'avant le carnet n'en dit rien : undefined, le carnet de l'appareil reste tel quel ; null : un carnet vide)
      return { gagnees, partie: P, libre: o.libre ?? null, restos: o.restos ?? null, caisse: o.caisse ?? null, carnet: Object.hasOwn(o, 'carnet') ? o.carnet ?? null : undefined, travaux: Object.hasOwn(o, 'travaux') ? o.travaux ?? null : undefined, acquis: o.acquis ?? null, prefs, inscrit: o.inscrit === true };
    } catch (_) { return null; }
  },
  // remplace tout par un export relu ; faux si le navigateur refuse d'écrire (ce qu'il y avait est remis)
  importer(o) {
    if (ESSAI) return false;
    const L = [[CLE, JSON.stringify({ v: V, gagnees: o.gagnees, partie: o.partie })], [LIBRE, o.libre && JSON.stringify(o.libre)], [RESTOS, o.restos && JSON.stringify(o.restos)], [CAISSE, o.caisse && JSON.stringify(o.caisse)], ...Object.entries(o.prefs)];
    if (o.carnet !== undefined) L.push([CARNET, o.carnet && JSON.stringify(o.carnet)]);
    if (o.travaux !== undefined) L.push([TRAVAUX, o.travaux && JSON.stringify(o.travaux)]); // (un export d'avant les travaux : ceux de l'appareil restent)
    L.push([ACQUIS, o.acquis ? JSON.stringify(o.acquis) : null]); // (un export d'avant : la clé ôtée, la taille et la galerie relues dans le « monde » de sa partie)
    { const i = inscription(); if (o.inscrit && i?.inscrit !== true) L.push([INSCRIT, JSON.stringify({ ...i, v: 1, inscrit: true })]); }
    const avant = L.map(([k]) => [k, brut(k)]), poser = l => { for (const [k, x] of l) if (x == null) localStorage.removeItem(k); else localStorage.setItem(k, x); };
    try { poser(L); } catch (_) { try { poser(avant); } catch (_) { /* tant pis */ } return false; }
    this.fige = this.clos = true;
    return true;
  },
  // le jeu recommencé de zéro : missions, partie, prospects, caisse, carnet ; l'inscription et les réglages restent
  toutEffacer() {
    if (ESSAI) return;
    for (const k of [CLE, LIBRE, RESTOS, CAISSE, CARNET, TRAVAUX, ACQUIS, 'tournee-generale-rencontres', 'tournee-generale-maison']) try { localStorage.removeItem(k); } catch (_) { /* interdit : rien n'y était */ }
    this.fige = this.clos = true;
  },
};
