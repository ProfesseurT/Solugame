// Le bilan du soir (01/01/2027 ; l'audit des missions secondaires, ANX-I2 : « la boucle d'une journée de vigneron rendue
// visible »). Avant de dormir, derrière le fondu au noir, une carte courte (index.html : #bilan, une pièce moulée) : ce que la
// journée a vu, puis ce qui attend au réveil. On la passe d'un toucher (le bouton, Entrée, Échap, A à la manette).
// - Tout vient de l'état réel : les compteurs du carnet (succes.js : cartons, prospects, verres, rangs taillés), relevés le
//   matin (prendre) et comparés le soir ; les ventes du jour (jeu.ventes) ; les travaux faits ce jour (travaux.js : jourFait) ;
//   les commandes signées depuis le matin (restaurateurs.js : nLiv). Le relevé du matin est gardé avec la partie (bj :
//   main.js sauver ; reprendre : celui du même jour, sinon un relevé neuf, la carte ne dit alors que ce qui suit la reprise).
// - Au réveil : la mission qui commence (suite : main.js suiteMission), qui rappeler et qui aller voir (Le bureau), ce qui
//   attend au chai et dans Vitisoft, la parcelle en cours de taille ; sinon ce qui reste à découvrir.
// - Jamais en travers d'une mission : main.js (bilanPermis) ne la montre que la journée finie (une étape « dodo » ou « libre »,
//   le jeu fini) ; une nuit au milieu d'une mission (la tournée pas finie, la veille des portes ouvertes) n'a pas de carte.
import { BILAN as T, TRAVAUX_DOMAINE } from './textes.js';
import { succes } from './succes.js';
import { dateJeu, jourDe, majuscule, eur, esc } from './outils.js';

const CLES = ['cartons', 'prospects', 'verres', 'taille-rang'];
const NOM_TV = Object.fromEntries(TRAVAUX_DOMAINE.liste.map(t => [t.id, t.nom]));
const LIGNES = 5, REVEIL = 4; // (au plus : une carte courte)
const $ = id => document.getElementById(id);

export class Bilan {
  // c : { jeu (minutes, ventes), restos, mission, travaux, taille }
  constructor(c) { this.c = c; this.matin = null; this.vu = null; this.branche = false; }
  // le relevé du matin : les compteurs, le nombre de succès, les commandes signées jusque-là
  prendre() {
    const j = this.c.jeu, n = {};
    for (const k of CLES) n[k] = Math.floor(succes.compteur(k));
    return (this.matin = { j: jourDe(j.minutes), n, g: succes.gagnes, k: this.c.restos.nLiv });
  }
  instantane() { return this.matin || undefined; }
  // une partie reprise : le relevé du même jour, relu (rien que des nombres) ; sinon un relevé neuf
  reprendre(o) {
    const jour = jourDe(this.c.jeu.minutes), nb = x => Number.isFinite(x) && x >= 0;
    if (o && typeof o === 'object' && o.j === jour && o.n && typeof o.n === 'object' && nb(o.g) && nb(o.k)) {
      const n = {}; for (const k of CLES) n[k] = nb(o.n[k]) ? Math.min(o.n[k], Math.floor(succes.compteur(k))) : Math.floor(succes.compteur(k));
      this.matin = { j: jour, n, g: Math.min(o.g, succes.gagnes), k: o.k };
    } else this.prendre();
  }
  // ce que dit la carte : { date, jour: [lignes], reveil: [lignes] } ; suite : la mission qui commence au réveil (ou null)
  lignes(suite = null) {
    const j = this.c.jeu, R = this.c.restos, M = this.c.mission, TV = this.c.travaux, TA = this.c.taille, m = j.minutes, jour = jourDe(m), A = this.matin && this.matin.j === jour ? this.matin : this.prendre();
    const d = k => Math.max(0, Math.floor(succes.compteur(k)) - A.n[k]), L = [], S = [];
    if (d('cartons')) L.push(T.cartons(d('cartons')));
    if (j.ventes > 0.005) L.push(T.ventes(eur(j.ventes)));
    const signees = R ? R.commandes.filter(c => c.k >= A.k).map(c => c.nom) : [];
    if (signees.length) L.push(T.signees([...new Set(signees)]));
    if (d('prospects')) L.push(T.prospects(d('prospects')));
    const tv = TV ? TV.liste.filter(W => TV.jourFait(W) === jour).map(W => NOM_TV[W.id]).filter(Boolean) : [];
    if (tv.length) L.push(T.travaux(tv));
    if (d('taille-rang')) L.push(T.rangs(d('taille-rang')));
    if (d('verres')) L.push(T.verres(d('verres')));
    const g = Math.max(0, succes.gagnes - A.g);
    if (g) L.push(T.succes(g));
    if (!L.length) L.push(T.calme);
    // au réveil
    if (suite && T.suite[suite]) S.push(T.suite[suite]);
    if (R) {
      // (à rappeler : déjà dans Le bureau, ou dont l'heure vient avant demain soir)
      const demain = (jour + 1) * 1440 + 19 * 60 + 30;
      const rap = R.liste.filter(r => (r.statut === 'a_rappeler' && !R.aVoir(r)) || r.statut === 'commande' || ((r.statut === 'rencontre' || r.statut === 'nonSignee') && (r.reste !== null ? m + r.reste : r.tRel) <= demain));
      if (rap.length) S.push(T.rappeler(rap.map(r => r.F.nom)));
      const voir = R.liste.filter(r => R.aVoir(r) || r.statut === 'repasser');
      if (voir.length) S.push(T.voir(voir.map(r => r.F.nom)));
    }
    const charger = M.extras.filter(c => c.statut === 'signee').length, facturer = M.extras.filter(c => c.statut === 'livree').length;
    if (charger) S.push(T.charger(charger));
    if (facturer) S.push(T.facturer(facturer));
    const P = TA && Object.values(TA.parc || {}).find(p => p.faits > 0 && p.faits < p.tot);
    if (P) S.push(T.taille(P.nom, P.faits, P.tot));
    // (ceux qu'on ne connaît pas encore ; l'Auberge du Moulin, celle de la tournée, n'est pas « à découvrir »)
    const reste = R ? R.liste.filter(r => r.statut === 'inconnu' && !r.F.tournee).length : 0;
    if (S.length < 2 && reste) S.push(T.decouvrir(reste));
    if (S.length < 2 && succes.gagnes < succes.total) S.push(T.carnet(succes.gagnes, succes.total));
    return { date: majuscule(dateJeu(jour)), jour: L.slice(0, LIGNES), reveil: S.slice(0, REVEIL) };
  }
  get ouvert() { const D = $('bilan'); return !!D && D.open; }
  // la carte, sur le noir du fondu ; rend faux si elle ne peut pas s'ouvrir (la page sans la carte)
  montrer(suite = null) {
    const D = $('bilan'); if (!D || D.open) return false;
    if (!this.branche) {
      this.branche = true;
      // (rien de ce qu'on y fait ne descend au jeu : controles.js écoute la page)
      for (const t of ['keydown', 'keyup', 'pointerdown', 'pointermove', 'pointerup', 'wheel', 'contextmenu']) D.addEventListener(t, e => e.stopPropagation());
      $('bilan-dormir').addEventListener('click', () => D.close());
    }
    const X = this.vu = this.lignes(suite), li = (e, l) => e.replaceChildren(...l.map(x => { const n = document.createElement('li'); n.textContent = x; return n; })); // (des nœuds, pas de HTML écrit : le banc securite les compte)
    $('bilan-h').textContent = X.date; $('bilan-sur').textContent = T.sur;
    li($('bilan-jour'), X.jour);
    $('bilan-r').textContent = T.reveil; $('bilan-r').hidden = $('bilan-reveil').hidden = !X.reveil.length;
    li($('bilan-reveil'), X.reveil);
    $('bilan-dormir').textContent = T.bouton;
    D.showModal(); D.scrollTop = 0; $('bilan-dormir').focus({ preventScroll: true });
    return true;
  }
  fermer() { const D = $('bilan'); if (D && D.open) D.close(); }
}
