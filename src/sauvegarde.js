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
// les missions cachées ») : l'adresse ?fin (les cinq missions gagnées, les douze prospects à découvrir) ou ?fin=tout (les
// douze aussi : rencontrés, commandes signées, livrées, facturées ; restaurateurs.js : toutFait). Un bac à sable (essai) :
// rien n'est lu ni écrit dans le navigateur (la partie de l'appareil, ses missions gagnées, ses prospects, sa caisse restent
// tels quels) ; les missions se lisent toutes gagnées ; la page rechargée redonne le jeu fini tout neuf (une mission rejouée
// depuis le téléphone aussi : l'adresse garde ?fin). main.js : lancer('fin').
const ESSAI = (() => { try { const v = new URLSearchParams(location.search).get('fin'); return v === null ? null : v === 'tout' ? 'tout' : 'fin'; } catch (_) { return null; } })();
const TOUTES = { tournee: true, traitement: true, habillage: true, portes: true, vrac: true }; // (vrac : la mission 5, 12/12/2026)
const CLE = 'tournee-generale-partie', LANCER = 'tournee-generale-lancer', RESTOS = 'tournee-generale-restos', CAISSE = 'tournee-generale-caisse', CARNET = 'tournee-generale-carnet', V = 1;

const lire = () => {
  try { const o = JSON.parse(localStorage.getItem(CLE)); if (o && o.v === V && o.gagnees && typeof o.gagnees === 'object') return o; } catch (_) { /* illisible, ou interdit */ }
  return { v: V, gagnees: {}, partie: null };
};
// L'export (« Ma partie », partie.js) : les trois clés du jeu et les préférences, en un texte d'une ligne : « TG1. », une somme de
// contrôle, puis le contenu en base64 (rien qu'un mail ou une messagerie abîme). Jamais l'inscription (prénom, email) : un
// fichier se donne à d'autres.
const ENTETE = 'TG1', PREFS = ['heros', 'radio', 'wtf', 'station', 'domaine'].map(k => 'tournee-generale-' + k);
const somme = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
const brut = k => { try { return localStorage.getItem(k); } catch (_) { return null; } };
const objet = o => !!o && typeof o === 'object' && !Array.isArray(o);
// (un fichier peut venir d'un autre : aucun texte ne porte de balise, le téléphone et l'ordinateur écrivent du HTML)
const sain = (o, n = 0) => n < 40 && (typeof o === 'string' ? !/[<>"]/.test(o) : typeof o !== 'object' || o === null || Object.entries(o).every(([k, v]) => !/[<>"]/.test(k) && sain(v, n + 1)));
// le carnet (succes.js) relu : { v, g: { clé: palier atteint }, n: { clé: compteur } }, rien que des nombres sous des clés courtes
const nombres = (o, max) => objet(o) && Object.entries(o).every(([k, x]) => /^[\w-]{1,24}$/.test(k) && Number.isFinite(x) && x >= 0 && x <= max);
const carnetSain = o => objet(o) && o.v === V && nombres(o.g, 9) && nombres(o.n, 1e9);
const ecrire = o => { try { localStorage.setItem(CLE, JSON.stringify(o)); } catch (_) { /* navigation privée, ou plein */ } };

export const SAUVE = {
  essai: ESSAI, // 'fin', 'tout' (le jeu fini, les prospects aussi), ou null (le jeu)
  fige: !!ESSAI, // (plus rien ne s'enregistre : un essai, ou la page qui se recharge pour rejouer une mission)
  clos: false, // (tout vient d'être effacé ou importé : plus rien ne s'écrit par-dessus d'ici le rechargement)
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
  effacerPartie() { if (ESSAI) return; const o = lire(); o.partie = null; ecrire(o); },
  // rejouer une mission (gagnée) : la partie en cours est remplacée ; la page se recharge et la lance
  rejouer(id) {
    this.effacerPartie(); this.fige = true; // plus rien ne s'enregistre d'ici le rechargement (pagehide)
    try { sessionStorage.setItem(LANCER, id); } catch (_) { /* tant pis : l'accueil s'affichera */ }
    location.reload();
  },
  // au chargement de la page : une mission à lancer tout de suite (rejouée depuis le téléphone), ou null
  aLancer() {
    try { const id = sessionStorage.getItem(LANCER); sessionStorage.removeItem(LANCER); return id; } catch (_) { return null; }
  },
  // Les restaurateurs du coin (restaurateurs.js), à part : qui l'on a rencontré, où en est chacun (relance, commande,
  // signature). Ce n'est pas une mission : rejouer une mission ne l'efface pas.
  get restos() { if (ESSAI) return null; try { const o = JSON.parse(localStorage.getItem(RESTOS)); if (o && o.v === V) return o; } catch (_) { /* illisible, ou interdit */ } return null; },
  enregistrerRestos(o) { if (ESSAI || this.clos) return; try { localStorage.setItem(RESTOS, JSON.stringify({ v: V, ...o })); } catch (_) { /* navigation privée, ou plein */ } },
  // La caisse des portes ouvertes (mission4.js, caisse.js), à part : parties, le nombre de missions 4 commencées (chacune
  // tire ses commandes d'après son rang : tirer) ; meilleur, le meilleur service ({ medaille, corrections, temps, ca }).
  // Rejouer une mission ne l'efface pas : c'est ce qui fait changer les commandes d'une partie à l'autre.
  // (un essai : en mémoire, le temps de la page)
  get caisse() { if (ESSAI) return this.caisseEssai || (this.caisseEssai = { v: V, parties: 0, meilleur: null }); try { const o = JSON.parse(localStorage.getItem(CAISSE)); if (o && o.v === V) return o; } catch (_) { /* illisible, ou interdit */ } return { v: V, parties: 0, meilleur: null }; },
  enregistrerCaisse(o) { if (this.clos) return; if (ESSAI) { this.caisseEssai = { ...o, v: V }; return; } try { localStorage.setItem(CAISSE, JSON.stringify({ ...o, v: V })); } catch (_) { /* navigation privée, ou plein */ } },
  // Le carnet (succes.js), à part : les succès gagnés (g : le palier atteint) et les compteurs (n). Ni une mission rejouée ni
  // une partie remplacée ne l'effacent ; « recommencer de zéro » oui. (un essai : en mémoire, le temps de la page)
  get carnet() { if (ESSAI) return this.carnetEssai || null; try { const o = JSON.parse(localStorage.getItem(CARNET)); if (carnetSain(o)) return o; } catch (_) { /* illisible, ou interdit */ } return null; },
  enregistrerCarnet(o) { if (this.clos) return; if (ESSAI) { this.carnetEssai = { ...o, v: V }; return; } try { localStorage.setItem(CARNET, JSON.stringify({ ...o, v: V })); } catch (_) { /* navigation privée, ou plein */ } },
  // « Ma partie » (partie.js) : y a-t-il quelque chose à exporter ou à effacer
  get aGarder() { return !ESSAI && (!!this.partie || Object.values(this.gagnees).some(Boolean) || !!brut(RESTOS) || !!brut(CAISSE) || !!brut(CARNET)); },
  exporter() {
    const o = { v: V, jeu: lire(), restos: this.restos, caisse: brut(CAISSE) ? this.caisse : null, carnet: this.carnet, prefs: {} };
    for (const k of PREFS) { const x = brut(k); if (x !== null) o.prefs[k] = x; }
    let b = ''; for (const c of new TextEncoder().encode(JSON.stringify(o))) b += String.fromCharCode(c);
    b = btoa(b);
    return `${ENTETE}.${somme(b)}.${b}`;
  },
  // un export relu et vérifié : { gagnees, partie, restos, caisse, carnet, prefs }, ou null (abîmé, incomplet, pas à nous). Ne touche à rien
  lireExport(t) {
    try {
      const [e, s, b, trop] = String(t).replace(/\s+/g, '').split('.');
      if (e !== ENTETE || trop !== undefined || somme(b) !== s) return null;
      const o = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(b), c => c.charCodeAt(0))));
      if (!objet(o) || o.v !== V || !objet(o.jeu) || o.jeu.v !== V || !objet(o.jeu.gagnees) || !sain(o)) return null;
      const P = o.jeu.partie ?? null, gagnees = {};
      for (const id of Object.keys(TOUTES)) if (o.jeu.gagnees[id] === true) gagnees[id] = true;
      if (P && !(objet(P) && TOUTES[P.mission] === true && objet(P.etat) && Number.isFinite(P.minutes) && Number.isFinite(P.ventes))) return null;
      for (const x of [o.restos, o.caisse]) if (x != null && !(objet(x) && x.v === V)) return null;
      if (o.carnet != null && !carnetSain(o.carnet)) return null; // (un export d'avant le carnet : sans, il reste vide)
      const prefs = {}; for (const k of PREFS) if (objet(o.prefs) && typeof o.prefs[k] === 'string') prefs[k] = o.prefs[k];
      return { gagnees, partie: P, restos: o.restos ?? null, caisse: o.caisse ?? null, carnet: o.carnet ?? null, prefs };
    } catch (_) { return null; }
  },
  // remplace tout par un export relu ; faux si le navigateur refuse d'écrire (ce qu'il y avait est remis)
  importer(o) {
    if (ESSAI) return false;
    const L = [[CLE, JSON.stringify({ v: V, gagnees: o.gagnees, partie: o.partie })], [RESTOS, o.restos && JSON.stringify(o.restos)], [CAISSE, o.caisse && JSON.stringify(o.caisse)], [CARNET, o.carnet && JSON.stringify(o.carnet)], ...Object.entries(o.prefs)];
    const avant = L.map(([k]) => [k, brut(k)]), poser = l => { for (const [k, x] of l) if (x == null) localStorage.removeItem(k); else localStorage.setItem(k, x); };
    try { poser(L); } catch (_) { try { poser(avant); } catch (_) { /* tant pis */ } return false; }
    this.fige = this.clos = true;
    return true;
  },
  // le jeu recommencé de zéro : missions, partie, prospects, caisse, carnet ; l'inscription et les réglages restent
  toutEffacer() {
    if (ESSAI) return;
    for (const k of [CLE, RESTOS, CAISSE, CARNET]) try { localStorage.removeItem(k); } catch (_) { /* interdit : rien n'y était */ }
    this.fige = this.clos = true;
  },
};
