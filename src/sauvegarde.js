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
const CLE = 'tournee-generale-partie', LANCER = 'tournee-generale-lancer', RESTOS = 'tournee-generale-restos', CAISSE = 'tournee-generale-caisse', V = 1;

const lire = () => {
  try { const o = JSON.parse(localStorage.getItem(CLE)); if (o && o.v === V) return o; } catch (_) { /* illisible, ou interdit */ }
  return { v: V, gagnees: {}, partie: null };
};
const ecrire = o => { try { localStorage.setItem(CLE, JSON.stringify(o)); } catch (_) { /* navigation privée, ou plein */ } };

export const SAUVE = {
  // missions gagnées : { tournee: true, traitement: true }
  get gagnees() { return lire().gagnees; },
  gagner(id) { const o = lire(); if (!o.gagnees[id]) { o.gagnees[id] = true; ecrire(o); } },
  // la partie en cours : { mission: 'tournee' | 'traitement' | 'habillage' | 'portes', minutes, ventes, etat, bureau, monde,
  // quand } ou null ; minutes : l'heure et le jour du jeu (depuis le jour 0 à minuit : outils.js, dateJeu), une tournée
  // reprise le lendemain matin garde son jour (les dates, les heures d'ouverture suivent) ; monde : ce qui a bougé dans le
  // monde (les voitures prises et laissées, celles qu'un choc a poussées, les vélos pris, les poteaux renversés : main.js,
  // instantaneMonde ; absent s'il n'y a rien, ou dans une partie plus ancienne)
  get partie() { return lire().partie; },
  enregistrer(p) { if (this.fige) return; const o = lire(); o.partie = p; ecrire(o); },
  effacerPartie() { const o = lire(); o.partie = null; ecrire(o); },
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
  get restos() { try { const o = JSON.parse(localStorage.getItem(RESTOS)); if (o && o.v === V) return o; } catch (_) { /* illisible, ou interdit */ } return null; },
  enregistrerRestos(o) { try { localStorage.setItem(RESTOS, JSON.stringify({ v: V, ...o })); } catch (_) { /* navigation privée, ou plein */ } },
  // La caisse des portes ouvertes (mission4.js, caisse.js), à part : parties, le nombre de missions 4 commencées (chacune
  // tire ses commandes d'après son rang : tirer) ; meilleur, le meilleur service ({ medaille, corrections, temps, ca }).
  // Rejouer une mission ne l'efface pas : c'est ce qui fait changer les commandes d'une partie à l'autre.
  get caisse() { try { const o = JSON.parse(localStorage.getItem(CAISSE)); if (o && o.v === V) return o; } catch (_) { /* illisible, ou interdit */ } return { v: V, parties: 0, meilleur: null }; },
  enregistrerCaisse(o) { try { localStorage.setItem(CAISSE, JSON.stringify({ ...o, v: V })); } catch (_) { /* navigation privée, ou plein */ } },
};
