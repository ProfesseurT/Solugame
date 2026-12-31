// Le carnet : les succès et les statistiques (l'appli « Carnet » du téléphone, telephone.js ; les textes : textes.js, CARNET).
// Le monde est riche, mais rien ne disait au joueur ce qu'il avait trouvé ni ce qui lui restait à découvrir.
// - La liste est déclarée ici, d'un bloc (LISTE) : la clé, la famille, et au besoin le compteur qui le fait gagner (compte),
//   ses paliers (un succès simple n'en a qu'un : 1), caché (« ??? » et un indice tant qu'il n'est pas gagné).
// - Les modules qui savent une chose le disent d'une ligne : succes.gagner('eglise'), succes.compter('verres') ; ceux qui
//   n'importent pas ce module (d'autres chantiers) envoient un événement à la page :
//   dispatchEvent(new CustomEvent('tg-succes', { detail: 'neige' })) ; un detail de la forme { cle, n } compte.
// - Ce que personne n'annonce (où l'on est, ce qu'on conduit, les kilomètres) est relevé quatre fois par seconde (maj :
//   rien à chaque image qu'une addition et une comparaison).
// - Un succès gagné : un bandeau (hud.js : carnet) et un son court (audio.js : 'carnet'), jamais pendant un geste, un appel,
//   derrière le téléphone, le portable ou une carte de fin : mis en file, montré au moment calme (calme, donné par main.js).
// - Gardé dans le navigateur à part de la partie (sauvegarde.js : carnet), comme les missions gagnées : une mission rejouée
//   n'en perd rien ; dans l'export et l'import de « Ma partie », remis à zéro par « recommencer de zéro ».
import { CARNET as T } from './textes.js';
import { SAUVE } from './sauvegarde.js';
import { CHATEAU } from './relief.js';
import { heureDe } from './outils.js';

const KM = [2000, 10000, 30000]; // (en mètres)
// [clé, famille, { compte, paliers, cache }]
const LISTE = [
  ['tournee', 'missions'], ['traitement', 'missions'], ['horsreseau', 'missions'], ['habillage', 'missions'], ['polyglotte', 'missions'],
  ['portes', 'missions'], ['caisseOr', 'missions'], ['vrac', 'missions'], ['mise', 'missions'], ['bouchons', 'missions'], ['cinq', 'missions'],
  ['prospects', 'commerce', { paliers: [1, 6, 12] }], ['signe', 'commerce'], ['livres', 'commerce', { paliers: [1, 6, 12] }],
  ['cartons', 'commerce', { paliers: [10, 50, 150] }], ['verres', 'commerce', { paliers: [1, 10, 40] }],
  ['nuits', 'domaine', { paliers: [1, 5, 12] }], ['maison', 'domaine'], ['enjambeur', 'domaine'], ['domaine-nomme', 'domaine'],
  ['taille-cep', 'domaine'], ['taille-rang', 'domaine', { paliers: [1, 5, 20] }], ['taille-parcelle', 'domaine'],
  // les travaux du domaine (travaux.js) : chacun la première fois, tous les six, les bilans sans faute, le nombre
  ['tv-ouillage', 'domaine'], ['tv-soutirage', 'domaine'], ['tv-palissage', 'domaine'], ['tv-lavage', 'domaine'], ['tv-caveau', 'domaine'], ['tv-colis', 'domaine'],
  ['tvTous', 'domaine'], ['tvOr', 'domaine', { paliers: [1, 3, 6] }], ['tvFaits', 'domaine', { paliers: [3, 12, 30] }],
  ['eglise', 'village'], ['lumignon', 'village', { cache: true }], ['solumatic', 'village'], ['visite', 'village'], ['chateau', 'village'], ['tunnel', 'village'], ['caves', 'village'], ['galerie', 'village', { cache: true }], ['manege', 'village'],
  ['chariot', 'village', { compte: 'chariots' }], ['velo', 'village'],
  ['kmTracteur', 'volant', { paliers: KM, km: true }], ['sport', 'volant'], ['glisse', 'volant'], ['saut', 'volant'], ['vrille', 'volant', { cache: true }],
  ['voiture', 'volant'], ['cuma', 'volant'], ['car', 'volant'], ['poteaux', 'volant', { paliers: [1, 10, 50] }], ['equipe', 'volant', { compte: 'equipes' }],
  ['caresses', 'betes', { paliers: [1, 10, 50] }], ['chat', 'betes'], ['calin', 'betes'], ['cadeau', 'betes', { cache: true }],
  ['photo', 'curiosites'], ['partage', 'curiosites'], ['danse', 'curiosites'], ['neige', 'curiosites', { cache: true }],
  ['nuitblanche', 'curiosites', { cache: true }], ['retard', 'curiosites', { cache: true }], ['wtf', 'curiosites', { cache: true }],
  ['crepes', 'curiosites', { cache: true, paliers: [1, 10, 30] }],
].map(([cle, famille, o = {}]) => ({ cle, famille, compte: o.compte || (o.paliers ? cle : null), paliers: o.paliers || [1], cache: !!o.cache, km: !!o.km }));
const PAR_CLE = new Map(LISTE.map(s => [s.cle, s]));
const PAR_COMPTE = new Map(); // un compteur : les succès qu'il fait gagner
for (const s of LISTE) if (s.compte) { if (!PAR_COMPTE.has(s.compte)) PAR_COMPTE.set(s.compte, []); PAR_COMPTE.get(s.compte).push(s); }
// ce qu'on conduit : le succès de la première fois (le tracteur et le van du domaine n'en ont pas)
const MACHINES = new Set(['etroit', 'vendangeuse', 'enjambeurC', 'elevateur', 'gerbeur']); // (main.js : MACHINE_FAMILLE)
const PAS = 0.25, ATTENTE = 0.8, DUREE = 3.6, GLISSE = 3;

const lu = SAUVE.carnet;
const E = { g: Object.assign(Object.create(null), lu && lu.g), n: Object.assign(Object.create(null), lu && lu.n) }; // (sans prototype : une clé « constructor » n'y trouve rien)
// g : le palier atteint par clé ; n : les compteurs
let C = null, sale = false;
const file = []; let tCalme = 0, tVu = 0; // les bandeaux qui attendent ; depuis quand c'est calme ; ce qu'il reste au bandeau montré
let tPas = 0, px = 1e9, pz = 0, tGlisse = 0, lieu = null, sousTunnel = false, tx = 0, tz = 0, mTunnel = 0; // (mTunnel : les mètres faits sous la voûte)

const palierDe = (s, n) => { let p = 0; while (p < s.paliers.length && n >= s.paliers[p]) p++; return p; };
function atteindre(s, p) {
  if ((E.g[s.cle] || 0) >= p) return false;
  E.g[s.cle] = p; sale = true;
  file.push({ s, p });
  succes.sauver();
  return true;
}

export const succes = {
  LISTE, MACHINES,
  // main.js : hud, son, gagnees (les missions déjà gagnées), calme() (aucun geste, ni téléphone, ni portable, ni carte de fin, ni fondu : on peut montrer un bandeau)
  brancher(c) {
    C = c;
    // (les missions gagnées avant que le carnet existe : notées sans bandeau)
    if (c.gagnees) { for (const id in c.gagnees) { const s = PAR_CLE.get(id); if (c.gagnees[id] && s && !E.g[id]) { E.g[id] = 1; sale = true; } } if (!E.g.cinq && ['tournee', 'traitement', 'habillage', 'portes', 'vrac', 'mise'].every(k => c.gagnees[k])) { E.g.cinq = 1; sale = true; } }
    addEventListener('tg-succes', e => {
      const d = e.detail;
      if (typeof d === 'string') { const s = PAR_CLE.get(d); if (s && s.compte) this.compter(s.compte); else this.gagner(d); }
      else if (d && typeof d.cle === 'string') this.compter(d.cle, Number.isFinite(d.n) && d.n > 0 ? d.n : 1);
    });
  },
  // un succès simple gagné (une clé inconnue : rien) ; vrai s'il est nouveau
  gagner(cle) { const s = PAR_CLE.get(cle); return !!s && !s.compte && atteindre(s, 1); },
  // un compteur avance de n ; les succès à paliers qui en dépendent suivent
  compter(cle, n = 1) {
    const v = E.n[cle] = (E.n[cle] || 0) + n; sale = true;
    const L = PAR_COMPTE.get(cle);
    if (L) for (let i = 0; i < L.length; i++) { const s = L[i], p = palierDe(s, v); if (p > (E.g[s.cle] || 0)) atteindre(s, p); }
    return v;
  },
  // une mission gagnée (main.js : jeu.gagner) ; gagnees : toutes celles qui le sont
  mission(id, gagnees) { this.gagner(id); if (['tournee', 'traitement', 'habillage', 'portes', 'vrac', 'mise'].every(k => gagnees[k] || k === id)) this.gagner('cinq'); },
  /* Chaque image (main.js, après le téléphone) : le bandeau qui attend son moment ; quatre fois par seconde, ce que
     personne n'annonce. S : { x, z (où l'on est), volant (le véhicule conduit : { genre, sport, ms, derive, v }, ou null),
     dedans (jeu.dedans), tunnel (sous la voûte), minutes } */
  maj(dt, S) {
    if (tVu > 0) { tVu -= dt; if (tVu <= 0) C.hud.carnet(null); }
    else if (file.length) {
      tCalme = C.calme() ? tCalme + dt : 0;
      if (tCalme >= ATTENTE) {
        const { s, p } = file.shift(), X = T.succes[s.cle];
        C.hud.carnet(X.titre, X.texte, p, s.paliers.length > 1 ? s.paliers.length : 0); C.son.jouer('carnet');
        tVu = DUREE; tCalme = ATTENTE - 0.5; // (le suivant : une demi-seconde après)
      }
    }
    if ((tPas += dt) < PAS) return;
    const d = tPas; tPas = 0;
    const V = S.volant, g = V && V.genre;
    // les kilomètres (un saut de plus de 30 m : un fondu, une téléportation, pas un trajet)
    const m = Math.hypot(S.x - px, S.z - pz); px = S.x; pz = S.z;
    if (m > 0.05 && m < 30) this.compter(!V ? 'kmPied' : g === 'tracteur' || g === 'enjambeur' ? 'kmTracteur' : g === 'velo' ? 'kmVelo' : 'kmAutre', m);
    // ce qu'on conduit
    if (V) {
      if (g === 'velo') this.gagner('velo'); else if (g === 'car') this.gagner('car'); else if (g === 'enjambeur') this.gagner('enjambeur');
      else if (MACHINES.has(g)) this.gagner('cuma'); else if (g === 'voiture' || g === 'camion') { this.gagner('voiture'); if (V.sport) this.gagner('vrille'); } // (la Vrille : une voiture prise, elle aussi)
      if (V.ms > 0.5 && g !== 'velo') this.gagner('sport');
      tGlisse = V.derive > 0.5 && Math.abs(V.v) > 5 ? tGlisse + d : 0;
      if (tGlisse >= GLISSE) this.gagner('glisse');
    } else tGlisse = 0;
    // où l'on est : une porte passée, le plateau du château, le tunnel d'un bout à l'autre, dehors en pleine nuit
    if (S.dedans !== lieu) { lieu = S.dedans; if (lieu === 'eglise' || lieu === 'solumatic' || lieu === 'maison') this.gagner(lieu); }
    if (!E.g.chateau && Math.hypot(S.x - CHATEAU.x, S.z - CHATEAU.z) < CHATEAU.plateau - 8) this.gagner('chateau');
    // (traversé : ressorti loin d'où l'on est entré, les mètres faits dessous ; un saut sous la voûte ou hors d'elle, un fondu,
    // une partie reprise, n'est pas une traversée)
    if (sousTunnel && S.tunnel && m < 30) mTunnel += m;
    if (S.tunnel !== sousTunnel) { sousTunnel = S.tunnel; if (sousTunnel) { tx = S.x; tz = S.z; mTunnel = 0; } else if (m < 30 && mTunnel > 60 && Math.hypot(S.x - tx, S.z - tz) > 60) this.gagner('tunnel'); }
    if (!E.g.nuitblanche && !S.dedans) { const h = heureDe(S.minutes); if (h >= 180 && h < 240) this.gagner('nuitblanche'); }
  },
  // écrit dans le navigateur ce qui a changé (un succès gagné : tout de suite ; les compteurs : avec la partie, main.js sauver)
  sauver() { if (!sale) return; sale = false; SAUVE.enregistrerCarnet({ g: E.g, n: E.n }); },
  /* ------------------------------------------------------------ ce que lisent le téléphone, l'accueil et la carte de fin */
  get total() { return LISTE.length; },
  get gagnes() { let n = 0; for (const s of LISTE) if (E.g[s.cle]) n++; return n; },
  get auBout() { let n = 0; for (const s of LISTE) if (s.paliers.length > 1 && E.g[s.cle] === s.paliers.length) n++; return n; },
  get ligne() { return T.ligne(this.gagnes, LISTE.length); },
  niveau(cle) { return E.g[cle] || 0; },
  compteur(cle) { return E.n[cle] || 0; },
  get attente() { return file.length; }, // (les bandeaux qui attendent : bancs)
  get montre() { return tVu > 0; },
  // l'appli : par famille, { id, nom, n, liste: [{ cle, titre, texte, cache (pas encore trouvé), niveau, paliers, suite }] }
  familles() {
    return T.familles.map(([id, nom]) => {
      const liste = LISTE.filter(s => s.famille === id).map(s => {
        const X = T.succes[s.cle], niveau = E.g[s.cle] || 0, cache = s.cache && !niveau, n = s.compte ? E.n[s.compte] || 0 : 0;
        const but = s.paliers.length > 1 && niveau < s.paliers.length ? s.paliers[niveau] : 0;
        const ecrire = v => (s.km ? T.km(v) : String(Math.floor(v)));
        return { cle: s.cle, titre: cache ? T.cache : X.titre, texte: cache ? X.indice : X.texte, cache, niveau, paliers: s.paliers.length, suite: but && !cache ? T.suite(s.km ? ecrire(n).replace(' km', '') : ecrire(n), ecrire(but)) : '', part: but ? Math.min(1, n / but) : 0 };
      });
      return { id, nom, n: liste.filter(x => x.niveau).length, liste };
    });
  },
  stats() { return T.stats.filter(([cle, , , vide]) => !vide || E.n[cle]).map(([cle, nom, unite]) => ({ cle, nom, valeur: unite === 'km' ? T.km(E.n[cle] || 0) : Math.floor(E.n[cle] || 0).toLocaleString('fr-FR') })); },
};
