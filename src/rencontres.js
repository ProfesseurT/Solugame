// Les rencontres (Teddy, 27/12/2026 : « les interactions avec les gens dans la rue doivent être encore plus stylées et
// réalistes »). Les gens vous voient, on leur parle, ils se parlent entre eux. Un seul module pour tous : passants du
// bourg, figurants assis, habitants des quartiers (habitants.js : leur prénom et leurs mots sont repris tels quels), gens
// du château, des Varennes, de la coopérative, clients devant leur boutique. main.js donne `gens(f)` : f(personne, passant,
// sorte, rang, objet du module) pour chacun de ceux qui sont dehors et visibles.
//
// - Ils vous voient : la tête qui suit le joueur quand il passe près (pas tous, pas toujours : la curiosité de chacun), un
//   signe de tête, un bonjour de la main, un mot lancé en passant ; sur un trottoir, on s'écarte d'un pas et l'on ralentit ;
//   on sursaute à un coup de frein, on râle si l'on roule sur le trottoir ou si une poubelle vole, on applaudit un saut,
//   on fait fête au chat qu'on porte et au chien.
// - On leur parle (« Parler » : l'étiquette au-dessus de la tête, la touche F, le bouton A de la manette quand rien d'autre
//   ne se propose) : il s'arrête, se tourne, vous regarde, dit bonjour (il vous reconnaît la deuxième fois, se présente à
//   la fin de la première : son prénom s'affiche ensuite), puis une chose juste pour lui, ici, maintenant (textes.js
//   RENCONTRES : l'heure, le jour, le temps, Noël, les missions, le véhicule dont on descend, ce qu'on porte), parfois une
//   question et deux réponses à toucher. Rien n'est redit tant qu'il reste du neuf (`dits`). S'éloigner coupe court.
// - Entre eux : deux passants qui se croisent se saluent, ou s'arrêtent causer (des bribes en bulle si l'on est près) ;
//   une baguette sous le bras, un sac de courses, un parapluie quand il neige, le téléphone à l'oreille.
//
// Légèreté : un tour d'horizon cinq fois par seconde garde les VOISINS (12) plus proches à moins de PORTEE ; seuls les
// REGARDS (6) premiers ont un regard, un salut, un écart, des réactions, à chaque image ; les autres, rien. Une fiche par
// personne, créée la première fois qu'elle est voisine (p.rc) ; aucune allocation par image. Loin de tous, rien.
import * as THREE from 'three';
import { GESTE, GESTE_D, TIENT } from './anim.js';
import { OS } from './perso.js';
import { RENCONTRES as T, HABITANTS, VILLAGE } from './textes.js';
import { ETAT as METEO } from './meteo.js';
import { B, C, fusion, MAT } from './modeles.js';
import { PASSAGE, auPassage } from './pieton.js';
import { angle, versAngle, heureDe, jourDe, jourSemaine, vacances, ferie, hasard, dateJeu } from './outils.js';

export const REGARDS = 6, VOISINS = 12, PORTEE = 30;
const CLE = 'tournee-generale-rencontres';
const PISTE = 200; // m : un prospect « près de là », pour qui en parle (les pistes)
const PARLER = 2.5, QUITTER = 4.2; // à cette distance on peut aborder (m) ; au-delà, la rencontre est coupée
const v3 = new THREE.Vector3();
const DU_CIEL = /^(neige|blanc|givre|brume|beau|voile|noel)/;

// un nombre de 0 à 1 d'après un texte (la clé de quelqu'un) : le même à chaque partie
const hache = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0) / 4294967296; };
const syllabes = t => Math.max(2, Math.min(12, Math.round(t.length / 5.5)));
const duree = t => Math.max(1.9, 1.0 + t.length * 0.052);
const pres = (x, z) => x > 25 && x < 155 && ((z > 2.5 && z < 6.5) || (z > 13.5 && z < 17.5)); // les trottoirs du bourg (vehicules.js : natureSol)

// Ce qu'on tient : la baguette (sur l'avant-bras gauche, sous le bras), le sac de courses (à la main droite), le parapluie
// (dans le repère du personnage, au-dessus de l'épaule). Trois géométries partagées, un maillage par porteur, caché loin.
let GEO = null;
function objet(m, quoi, teinte) {
  if (!GEO) {
    GEO = {
      baguette: fusion([C(0.027, 0.022, 0.56, 6, '#c98f45', 0, 0, 0), C(0.0275, 0.0275, 0.2, 6, '#f1e8d2', 0, -0.1, 0)]),
      sac: ['#c9a56b', '#5b7a8c', '#7b8f52'].map(c => fusion([B(0.25, 0.25, 0.1, c, 0, -0.3, 0), B(0.012, 0.09, 0.012, c, -0.07, -0.13, 0), B(0.012, 0.09, 0.012, c, 0.07, -0.13, 0),
        C(0.02, 0.02, 0.14, 5, '#7da050', 0.05, -0.14, 0.01), B(0.07, 0.07, 0.07, '#e9e2cf', -0.05, -0.16, 0)])),
      parapluie: ['#2b3a55', '#7a2232', '#2f4a32', '#22222a'].map(c => fusion([C(0.03, 0.5, 0.17, 8, c, 0, 0.78, 0), C(0.007, 0.007, 0.86, 5, '#3a3a40', 0, 0.36, 0), C(0.012, 0.012, 0.05, 5, c, 0, 0.88, 0)])),
    };
  }
  const g = quoi === TIENT.baguette ? GEO.baguette : quoi === TIENT.sac ? GEO.sac[Math.floor(teinte * 3)] : GEO.parapluie[Math.floor(teinte * 4)];
  const x = new THREE.Mesh(g, MAT);
  x.castShadow = false; x.visible = false;
  if (quoi === TIENT.baguette) { x.position.set(-0.045, -0.1, 0.01); x.rotation.z = 0.1; m.os[OS.coudeG].add(x); }
  else if (quoi === TIENT.sac) { x.position.set(0, 0.02, 0); m.os[OS.mainD].add(x); }
  else { x.position.set(-0.19, 1.28, 0.2); m.groupe.add(x); }
  return x;
}

class Fiche {
  constructor(p, w, sorte, i, g, vu) {
    const m = p.m, id = g && g.id;
    this.p = p; this.w = w; this.sorte = sorte; this.g = g;
    // sa clé : la même d'une partie à l'autre (un habitant nommé : son nom ; un flâneur : son quartier et son rang)
    this.cle = sorte === 'habitant' ? (g.flane ? g.q.nom + ':' + g.q.vivants.indexOf(g) : id) : sorte + ':' + i;
    const r = hasard(Math.floor(hache(this.cle) * 1e9) + 7);
    this.vu = vu[this.cle] | 0;          // combien de fois on s'est parlé
    this.enfant = !!m.enfant; this.aine = !!m.aine; this.jeune = !!(m.traits && m.traits.age === 'jeune'); this.femme = !!m.femme;
    // qui c'est : un habitant a son prénom (textes.js HABITANTS) ; les autres, un prénom tiré de leur clé, dit à la fin de la
    // première rencontre
    const H = sorte === 'habitant' && !g.flane ? HABITANTS[id] : null;
    this.hab = H || null;
    const L = T.prenoms, liste = this.enfant ? (this.femme ? L.fille : L.garcon) : this.aine ? (this.femme ? L.femme : L.homme) : this.jeune ? (this.femme ? L.femmeJ : L.hommeJ) : (this.femme ? L.femmeA : L.hommeA);
    this.nom = H && H.nom ? H.nom : liste[Math.floor(r() * liste.length)];
    this.nomSu = !!(H && H.nom);         // le prénom qu'on connaît déjà (un habitant : sa bulle le porte)
    this.touriste = sorte === 'chateau' && !!g && (g.genre === 'touriste' || g.genre === 'balustrade' || g.genre === 'banc');
    this.cur = Math.min(1, 0.3 + 0.7 * r() + (this.enfant ? 0.25 : this.aine ? 0.12 : 0)); // sa curiosité
    this.ton = (this.enfant ? 300 : this.femme ? (this.aine ? 185 : 205) : this.aine ? 102 : 118) * (0.9 + 0.22 * r()); // sa voix (Hz)
    this.vif = this.aine ? 0.82 : this.enfant ? 1.2 : 0.92 + 0.2 * r();
    this.h1 = r(); this.h2 = r(); this.h3 = r();
    this.oeil = { x: 0, y: 0, z: 0 };
    this.d = 1e9; this.tour = -1; this.rang = 99; this.actif = false;
    this.tOeil = 0; this.tRepos = r() * 2; this.cibleOeil = 0; // 0 le joueur, 1 un point (px, pz), 2 l'autre (causette)
    this.px = 0; this.py = 0; this.pz = 0;
    this.tSalue = 0; this.tParle = 0; this.tCause = 4 + r() * 20; this.tBete = 0; this.tEvt = 0; this.tBulle = 0; this.tTel = 15 + r() * 60; this.tel = 0;
    this.iHab = 0; this.cause = null; this.sujets = []; this.objet = null; this.quoi = 0; this.tientVoulu = 0; this.hauteur = 0;
    this.marcheur = !!w && sorte !== 'habitant' || !!(w && g && g.flane); // il flâne : il peut s'arrêter causer avec un autre
  }
}

export class Rencontres {
  // c : { jeu, hud, son, camera, joueur, gens(f), enJeu(), libre() (à pied, rien d'autre en cours), vehicule() (celui qu'on
  //       conduit : { pos, h, v }, sinon null), genre() (le sien), gagnees() (les missions gagnées), mission() (celle en
  //       cours : son nom), chat() (dans les bras), bete(i) (0 le chien, 1 le chat : { x, z } dehors, sinon null),
  //       renverses() (poteaux et poubelles renversés : un compte), heros() ('vigneron', 'vigneronne'), garder() (faux :
  //       rien n'est écrit dans le navigateur), manette() }
  constructor(c) {
    this.c = c;
    this.V = []; this.VD = new Float64Array(VOISINS); this.nV = 0; this.A = []; this.nA = 0; // les voisins (triés), ceux du tour d'avant
    this.tour = 0; this.tScan = 0; this.t = 0;
    this.R = null;            // la rencontre en cours
    this.RC = { f: null, etape: '', t: 0, file: [], k: 0, tL: 0, q: null, entendu: 0, rep: -1 };
    this.causes = [];         // les causettes en cours (deux au plus)
    this.CA = [{ a: null, b: null, t: 0, i: 0, tL: 0, L: null, n: 0 }, { a: null, b: null, t: 0, i: 0, tL: 0, L: null, n: 0 }];
    this.parlent = [];        // ceux dont la bulle est posée par nous, à chaque image
    this.abordable = null;    // celui à qui l'on peut parler (l'étiquette)
    this.enChoix = false;     // on nous pose une question (main.js : rien d'autre ne se propose)
    this.pisteR = null; this.pisteJour = -1; this.pisteDite = null; // (les pistes de prospects : celui dont on parlerait, le jour de la dernière, de qui)
    this.dits = new Set();    // ce qui a été dit (rien n'est redit tant qu'il reste du neuf)
    this.vu = this.lire();
    if (!c.faite) c.faite = () => true; if (!c.portes) c.portes = () => null; // (main.js les donne ; un banc sans eux)
    this.G = {};              // les missions gagnées, relues quand on aborde quelqu'un (sauvegarde.js les relit du navigateur à chaque fois)
    this.X = { hm: 0, js: 0, jour: 0, date: 8, veh: '', tDesc: -1e9, auVolant: false, court: -1e9, nCourt: 0, renverses: -1, vPrec: 0 };
    this.tBulle = 0; this.tTrottoir = 0; this.tFrein = 0; this.tPoubelle = 0; this.tTracteur = 0; this.saut = false;
    this.stats = { regards: 0, regardsMax: 0, voisins: 0, saluts: 0, causettes: 0, rencontres: 0, bulles: 0, reactions: 0, fiches: 0 };
    this.rnd = hasard(271226);
    this.N = REGARDS; this.coupe = false; this.muet = false; this.T = T; this.GD = GESTE_D; // (les bancs : le budget, tout couper, les textes, la durée des gestes)
    const hud = c.hud;
    this.etq = hud.action(T.etiquettes.parler); this.touche(this.etq, 'F');
    // les deux réponses : une seule étiquette, deux pastilles l'une sous l'autre (la première en haut, toujours)
    this.etqR = hud.action(''); this.etqR.el.textContent = ''; this.etqR.el.classList.add('reponses'); this.reps = []; this.qVue = null;
    for (let i = 0; i < 2; i++) { const e = document.createElement('span'), t = document.createElement('span'); e.className = 'rep'; e.appendChild(t); if (!hud.tactile) { const k = document.createElement('kbd'); k.textContent = i ? 'F' : 'E'; e.appendChild(k); } this.etqR.el.appendChild(e); this.reps.push(t); }
    this.etqMoi = hud.etiquette('', 'bulle'); this.etqMoi.doux = true;
    this.oeilJ = { x: 0, y: 0, z: 0 };
    this.voir = (p, w, sorte, i, g) => this.candidat(p, w, sorte, i, g);
    addEventListener('tg-succes', e => { if (e.detail === 'saut') this.saut = true; });
  }
  // (au clavier, la touche de l'étiquette : F pour parler, E et F pour les deux réponses)
  touche(o, k) { const el = o.el.querySelector('kbd'); if (el) el.textContent = k; }
  libeller(o, txt, k) { if (o.txt !== txt) { this.c.hud.libeller(o, txt); this.touche(o, k); o.lg = -1; } }

  /* ------------------------------------------------ la mémoire : qui nous connaît (gardée dans le navigateur) */
  lire() {
    const o = {};
    try {
      const x = JSON.parse(localStorage.getItem(CLE));
      if (x && x.v === 1 && x.g && typeof x.g === 'object' && !Array.isArray(x.g)) {
        let n = 0;
        for (const k of Object.keys(x.g)) { const v = x.g[k]; if (n++ < 400 && k.length < 40 && !(k in {}) && Number.isInteger(v) && v > 0 && v < 1e6) o[k] = v; }
      }
    } catch (_) { /* illisible, ou interdit */ }
    return o;
  }
  retenir(f) {
    f.vu++; this.vu[f.cle] = f.vu;
    if (this.c.garder && !this.c.garder()) return;
    try { localStorage.setItem(CLE, JSON.stringify({ v: 1, g: this.vu })); } catch (_) { /* navigation privée */ }
  }

  /* ------------------------------------------------ le tour d'horizon : les VOISINS plus proches, cinq fois par seconde */
  candidat(p, w, sorte, i, g) {
    const dx = p.pos.x - this.cx, dz = p.pos.z - this.cz, d2 = dx * dx + dz * dz;
    if (d2 > PORTEE * PORTEE) return;
    let n = this.nV;
    const D = this.VD, V = this.V;
    if (n === VOISINS && d2 >= D[n - 1]) return;
    let f = p.rc;
    if (!f) { f = p.rc = new Fiche(p, w, sorte, i, g, this.vu); this.stats.fiches++; }
    else { f.w = w; f.g = g; }
    if (n < VOISINS) n = ++this.nV;
    let k = n - 1;
    while (k > 0 && D[k - 1] > d2) { D[k] = D[k - 1]; V[k] = V[k - 1]; k--; }
    D[k] = d2; V[k] = f;
  }
  scruter() {
    const c = this.c, A = this.A, V = this.V;
    this.nA = this.nV; for (let i = 0; i < this.nV; i++) A[i] = V[i];
    this.nV = 0; this.tour++;
    this.contexte();
    c.gens(this.voir);
    for (let i = 0; i < this.nV; i++) { const f = V[i]; f.tour = this.tour; f.rang = i; if (!f.actif || this.tour % 25 === 0) this.eveiller(f); }
    for (let i = 0; i < this.nA; i++) { const f = A[i]; if (f.tour !== this.tour) this.lacher(f); A[i] = null; }
    // (au-delà des REGARDS premiers : ni regard, ni écart)
    for (let i = this.N; i < this.nV; i++) { const f = V[i]; if (!f.cause && f !== (this.R && this.R.f)) { if (f.p.oeil === f.oeil) f.p.oeil = null; if (f.w) { f.w.ex = f.w.ez = 0; f.w.lent = 1; } } }
    this.croiser();
    this.stats.voisins = this.nV;
  }
  // il devient voisin : ce qu'il tient (tiré de sa clé et du moment), montré
  eveiller(f) {
    f.actif = true;
    const p = f.p, X = this.X;
    let q = 0;
    if (f.sorte === 'bourg' && f.w && !f.enfant && !p.porte && !(p.m.traits && p.m.traits.canne)) {
      if (METEO.flocons > 0.05 && f.h1 < 0.4) q = TIENT.parapluie;
      else if (f.h1 > 0.82 && X.hm < 12.5 * 60 && X.hm > 7 * 60) q = TIENT.baguette;
      else if (f.h1 > 0.62 && f.h1 <= 0.82 && X.hm < 19 * 60) q = TIENT.sac;
    }
    if (q !== f.quoi) { if (f.objet) { f.objet.removeFromParent(); f.objet = null; } f.quoi = q; if (q) f.objet = objet(p.m, q, f.h2 * 0.999); }
    if (f.objet) f.objet.visible = true;
    f.tientVoulu = q; if (!f.tel) p.tient = q;
  }
  // il n'est plus voisin : plus de regard, plus d'écart, son objet caché (une causette continue sans lui)
  lacher(f) {
    f.actif = false;
    const p = f.p;
    if (p.oeil === f.oeil) p.oeil = null;
    if (f.w) { f.w.ex = f.w.ez = 0; f.w.lent = 1; }
    if (f.objet) f.objet.visible = false;
    if (f.tel) { f.tel = 0; p.parle = false; }
    p.tient = 0;
    if (f.cause) this.finirCause(f.cause);
    if (this.R && this.R.f === f) this.finir(false);
  }
  // le moment : l'heure, le jour, le véhicule dont on descend, si l'on courait
  contexte() {
    const c = this.c, X = this.X, m = c.jeu.minutes;
    X.hm = heureDe(m); X.jour = jourDe(m); X.js = jourSemaine(X.jour); X.date = 8 + X.jour;
    const v = c.vehicule();
    if (v) { X.veh = c.genre(); X.auVolant = true; } else if (X.auVolant) { X.auVolant = false; X.tDesc = this.t; }
    // (on court depuis un moment : trois tours d'horizon de suite ; un vélo qui nous pousse ne compte pas)
    X.nCourt = !v && c.joueur.vr > 4.4 ? X.nCourt + 1 : 0; if (X.nCourt >= 3) X.court = this.t;
  }
  // une condition de textes.js (« neige+aine », « !dimanche ») pour quelqu'un
  vrai(si, f) {
    if (!si) return true;
    if (si.includes('+')) { for (const s of si.split('+')) if (!this.vrai(s, f)) return false; return true; }
    if (si[0] === '!') return !this.vrai(si.slice(1), f);
    const X = this.X, h = X.hm, c = this.c, G = this.G;
    switch (si) {
      case 'tracteur': case 'enjambeur': case 'van': case 'voiture': case 'velo': case 'car': case 'camion': return X.veh === si && this.t - X.tDesc < 45;
      case 'chat': case 'chatte': return c.chat() === si;
      case 'cartons': return !!c.joueur.porte && !c.chat();
      case 'court': return this.t - X.court < 3;
      case 'neige': return METEO.flocons > 0.05;
      case 'blanc': return METEO.neige > 0.3;
      case 'givre': return METEO.givre > 0.3 && h < 11 * 60;
      case 'brume': return METEO.brume > 0.3 && METEO.flocons <= 0.05;
      case 'beau': return METEO.type === 'beau' && h > 8 * 60 && h < 17 * 60;
      case 'voile': return METEO.type === 'voile' && h > 8 * 60 && h < 17 * 60;
      case 'aube': return h >= 6 * 60 && h < 8.5 * 60;
      case 'matin': return h >= 8.5 * 60 && h < 11.5 * 60;
      case 'midi': return h >= 11.5 * 60 && h < 13.5 * 60;
      case 'aprem': return h >= 13.5 * 60 && h < 17.5 * 60;
      case 'apero': return h >= 17.5 * 60 && h < 19.5 * 60;
      case 'soir': return h >= 19.5 * 60 && h < 22 * 60;
      case 'nuit': return h >= 22 * 60 || h < 6 * 60;
      case 'ecole': return X.js >= 1 && X.js <= 5 && X.js !== 3 && !vacances(X.jour) && !ferie(X.jour) && h >= 16.25 * 60 && h < 17.1 * 60;
      case 'mercredi': return X.js === 3 && h >= 8 * 60 && h < 19 * 60;
      case 'samedi': return X.js === 6;
      case 'dimanche': return X.js === 0;
      case 'messe': return X.js === 0 && h >= 9.5 * 60 && h < 11.75 * 60;
      case 'noel': return X.date >= 10 && X.date <= 23;
      case 'veille': return X.date === 24;
      // (31/12/2026 : une mission n'est « derrière nous » que gagnée et dépassée dans la partie en cours (c.faite) : la tournée
      // rejouée, on nous parlait déjà de la fête et du camion ; avant la fête : les invitations parties (avantPortes), les
      // tables de la mairie chargées (tablesPortes), et le jour dit est celui de la fête, même décalée)
      case 'tournee': case 'traitement': case 'habillage': case 'portes': case 'vrac': case 'mise': return G[si] === true && c.faite(si);
      case 'avantPortes': case 'tablesPortes': {
        const P = c.portes();
        if (!P || !P.actif || P.jourJ === null || X.jour >= P.jourJ || c.faite('portes')) return false;
        return si === 'avantPortes' ? P.campagne.email || P.campagne.sms || P.campagne.courrier : P.materiel === 'charge' || P.materiel === 'installation' || P.materiel === 'installe';
      }
      case 'solumatic': return f.sorte === 'bourg' || f.sorte === 'varennes';
      case 'aine': return f.aine;
      case 'jeune': return f.jeune;
      case 'enfant': return f.enfant;
      case 'touriste': return f.touriste;
      case 'varennes': case 'coop': case 'habitant': case 'bourg': return f.sorte === si && !f.enfant;
      case 'assis': return !!f.p.assis && !f.enfant;
      case 'connu': return f.vu > 0;
      // (01/01/2027, l'audit ANX-I1) une piste : il nous connaît, et un commerce du coin qu'on n'a pas encore rencontré cherche
      // un vin, le plus proche de lui (restaurateurs.js : inconnu ; pas l'Auberge du Moulin, celle de la tournée) ; une par jour
      case 'piste': {
        const RS = c.jeu.restos;
        this.pisteR = null;
        if (!RS || f.vu < 1 || this.pisteJour === X.jour) return false;
        let bd = PISTE * PISTE;
        for (const q of RS.liste) {
          const L = T.pistes[q.id];
          if (q.statut !== 'inconnu' || q.F.tournee || !L || !this.neuf(L)) continue;
          const d = (q.L.x - f.p.pos.x) ** 2 + (q.L.z - f.p.pos.z) ** 2;
          if (d < bd) { bd = d; this.pisteR = q; }
        }
        return !!this.pisteR;
      }
      case 'wtf': return !!c.jeu.wtf;
    }
    return false;
  }
  // une réplique : le vigneron ou la vigneronne, les accords, les jours d'ici Noël, le prénom de qui parle
  ecrire(txt, f) {
    if (!txt.includes('{')) return txt;
    const fe = this.c.heros() === 'vigneronne';
    return txt.replace(/\{vigneron\}/g, fe ? 'vigneronne' : 'vigneron').replace(/\{e\}/g, fe ? 'e' : '').replace(/\{E\}/g, f && f.femme ? 'e' : '').replace(/\{n\}/g, String(Math.max(1, 25 - this.X.date))).replace(/\{nom\}/g, f ? f.nom : '').replace(/\{(j|J)ourJ\}/g, (_, k) => { const P = this.c.portes(), d = P && P.jourJ !== null ? dateJeu(P.jourJ, 'semaine') : 'samedi'; return k === 'J' ? d[0].toUpperCase() + d.slice(1) : d; });
  }
  // une réplique d'une liste, pas encore dite si possible (sinon, la liste repart)
  choisir(L) {
    const n = L.length, d = Math.floor(this.rnd() * n);
    for (let i = 0; i < n; i++) { const t = L[(d + i) % n]; if (!this.dits.has(t)) { this.dits.add(t); return t; } }
    for (const t of L) this.dits.delete(t);
    const t = L[d]; this.dits.add(t); return t;
  }
  neuf(L) { for (const t of L) if (!this.dits.has(t)) return true; return false; }
  // le geste qui va avec ce qu'on dit
  gesteDe(t) {
    const r = this.rnd();
    if (/Ha !|plaisante|rigol|Je dis ça|Ne le répétez|Ne le dites/.test(t)) return GESTE.rire;
    if (/^(Ah non|Non,|Jamais)|n'ai rien|Pas encore/.test(t)) return GESTE.non;
    if (/Regardez|vu le sapin|là-haut|D'ici|Vous avez vu/.test(t)) return GESTE.montre;
    if (/remarquez|on ne sait jamais|Tout arrive|Que voulez|Bon\.|Enfin|il paraît|notez/.test(t)) return r < 0.7 ? GESTE.hausse : 0;
    if (t.endsWith('?')) return r < 0.45 ? GESTE.ouvre : r < 0.7 ? GESTE.hausse : 0;
    if (t.endsWith('!')) return r < 0.5 ? GESTE.ouvre : GESTE.hoche;
    return r < 0.3 ? GESTE.hoche : r < 0.45 ? GESTE.ouvre : 0;
  }

  /* ------------------------------------------------ une bulle : ce que dit quelqu'un, sa voix */
  hauteurDe(f) { const p = f.p, E = p.m.echelle; return p.assis ? p.m.groupe.position.y + 1.52 * E + 0.12 : p.pos.y + p.air + (f.enfant ? 1.52 : 1.9) * E + 0.16; }
  // (cri : un mot lancé fort, en capitales s'il est court)
  dire(f, txt, d = duree(txt), nom = f.nomSu || f.vu > 0 ? f.nom : '', cri = false) {
    const c = this.c, p = f.p;
    if (!p.etq) p.etq = c.hud.etiquette('', 'bulle');
    c.hud.bulle(p.etq, txt, d, nom);
    p.etq.doux = !cri;
    f.tBulle = d; f.hauteur = this.hauteurDe(f);
    c.hud.placer(p.etq, p.pos.x, f.hauteur, p.pos.z, true);
    if (!this.parlent.includes(f)) this.parlent.push(f);
    if (f.w) f.w.bulle = Math.max(f.w.bulle, d);
    this.voix(f, txt);
    this.stats.bulles++;
  }
  voix(f, txt) {
    const cam = this.c.camera.position, p = f.p, d = Math.hypot(p.pos.x - cam.x, p.pos.z - cam.z);
    this.c.son.babil(f.ton, syllabes(txt), 1 / (1 + (d / 7) * (d / 7)), txt.endsWith('?'), f.vif);
  }
  taire(f) { f.tBulle = 0; if (f.p.etq) { f.p.etq.t = 0; f.p.etq.vu = false; } }
  // ce que dit le joueur (une bulle sombre au-dessus de lui)
  moi(txt, d = 1.5) {
    const c = this.c, j = c.joueur, fe = c.heros() === 'vigneronne';
    c.hud.bulle(this.etqMoi, txt, d, '', true); this.etqMoi.doux = true;
    c.hud.placer(this.etqMoi, j.pos.x, j.pos.y + 2.12, j.pos.z, true);
    c.son.babil(fe ? 212 : 124, syllabes(txt), 0.8, txt.endsWith('?'), 1);
  }

  /* ------------------------------------------------ à chaque image */
  // ego : le joueur ou son véhicule (LOIN sur l'accueil : main.js) ; t : le temps du jeu
  maj(dt, t, ego) {
    const c = this.c, S = this.stats, enJeu = c.enJeu(), cam = c.camera.position;
    if (this.coupe) return;
    this.t = t;
    // le centre du tour d'horizon : le joueur ; sur l'accueil, ce que regarde la caméra (ils vivent entre eux)
    this.cx = enJeu ? ego.x : cam.x; this.cz = enJeu ? ego.z : cam.z; this.enJeu = enJeu;
    if ((this.tScan -= dt) <= 0) { this.tScan = 0.2; this.scruter(); }
    if (this.tBulle > 0) this.tBulle -= dt;
    // (26/12/2026) un geste en cours (livrer, charger, atteler...) ou quelqu'un qui nous parle (les sous-titres : un client,
    // le téléphone) : les autres se taisent, et la conversation qu'on avait s'arrête là. Avant, un passant continuait la
    // sienne, planté à côté du client qui signait. (Les sous-titres d'une rencontre, elle hors de l'écran : les siens.)
    const muet = enJeu && (c.geste() || (c.hud.parle && !this.R));
    if (muet && !this.muet) for (const f of this.parlent) if (!f.p.verre) this.taire(f);
    if (muet && this.R && c.geste()) this.finir(false);
    this.muet = muet; if (muet) this.tBulle = Math.max(this.tBulle, 0.4);
    const v = enJeu ? c.vehicule() : null, j = c.joueur, X = this.X;
    // ce que fait le joueur au volant : un coup de frein, le trottoir ; une poubelle renversée ; un saut
    if (v) {
      const av = Math.abs(v.v);
      if (dt > 0 && (X.vPrec - av) / dt > 10.5 && X.vPrec > 6.5 && this.t - this.tFrein > 5) { this.tFrein = this.t; this.reagir('frein', v.pos.x, v.pos.z, 15); }
      X.vPrec = av;
      if (av > 2.2 && X.veh !== 'velo' && this.t - this.tTrottoir > 9 && pres(v.pos.x, v.pos.z)) { if (this.reagir('trottoir', v.pos.x, v.pos.z, 13)) this.tTrottoir = this.t; }
      if (av > 2.5 && av < 9 && (X.veh === 'tracteur' || X.veh === 'enjambeur') && this.t - this.tTracteur > 40 && this.nV && this.VD[0] < 64) { this.tTracteur = this.t; this.reagir('tracteur', v.pos.x, v.pos.z, 8); }
    } else X.vPrec = 0;
    { const n = c.renverses(); if (X.renverses >= 0 && n > X.renverses && this.t - this.tPoubelle > 4) { this.tPoubelle = this.t; this.reagir('poubelle', ego.x, ego.z, 16); } X.renverses = n; }
    if (this.saut) { this.saut = false; if (enJeu) this.reagir('saut', ego.x, ego.z, 28); }
    // les REGARDS premiers : le regard, le salut, l'écart
    let n = 0;
    const N = Math.min(this.nV, this.N);
    for (let i = 0; i < N; i++) { const f = this.V[i]; if (f.p.m.groupe.visible) { this.attention(f, dt, v, j); n++; } }
    S.regards = n; if (n > S.regardsMax) S.regardsMax = n;
    if (this.R) this.converser(dt);
    for (let i = this.causes.length - 1; i >= 0; i--) this.causer(this.causes[i], dt);
    // les bulles que nous posons : au-dessus de qui parle, tant qu'elles durent
    const P = this.parlent, hud = c.hud;
    for (let i = P.length - 1; i >= 0; i--) {
      const f = P[i], p = f.p;
      f.tBulle -= dt;
      if (f.tBulle <= 0 || !p.etq || !p.etq.vu || !p.m.groupe.visible) { if (p.etq && !p.m.groupe.visible) p.etq.vu = false; f.tBulle = 0; P.splice(i, 1); continue; } // (une bulle effacée par un autre : il peut reparler)
      hud.placer(p.etq, p.pos.x, f.hauteur, p.pos.z, true);
    }
    if (this.etqMoi.vu) hud.placer(this.etqMoi, j.pos.x, j.pos.y + j.air + 2.12, j.pos.z, true);
  }

  // quelqu'un de proche : où il regarde, s'il salue, s'il s'écarte
  attention(f, dt, v, j) {
    const p = f.p, w = f.w, c = this.c, enJeu = this.enJeu;
    const ex = (v ? v.pos.x : j.pos.x) - p.pos.x, ez = (v ? v.pos.z : j.pos.z) - p.pos.z, d = Math.hypot(ex, ez);
    f.d = d;
    if (f.tSalue > 0) f.tSalue -= dt;
    if (f.tParle > 0) f.tParle -= dt;
    if (f.tCause > 0) f.tCause -= dt;
    if (f.tBete > 0) f.tBete -= dt;
    if (f.tEvt > 0) f.tEvt -= dt;
    const occupe = f.cause || (this.R && this.R.f === f);
    // au téléphone, de temps en temps (un passant du bourg sur trois) : à l'oreille, il parle, on capte une bribe
    if (f.h3 < 0.34 && f.sorte === 'bourg' && w && !f.enfant) {
      if (f.tel > 0) {
        f.tel -= dt;
        if (f.tel <= 0 || occupe || p.aServir || p.verre > 0 || w.fuite > 0) { f.tel = 0; p.tient = f.tientVoulu; p.parle = false; f.tTel = 50 + this.rnd() * 70; }
        else { p.parle = 0.7; if (enJeu && !v && d < 4.5 && f.tBulle <= 0 && this.tBulle <= 0 && f.tEvt <= 0 && !(p.etq && p.etq.vu)) { f.tEvt = 9; this.tBulle = 4; this.dire(f, this.choisir(T.telephone), 2.6, ''); } }
      } else if ((f.tTel -= dt) <= 0 && !occupe && !p.aServir && !(p.verre > 0) && f.tientVoulu !== TIENT.parapluie) { f.tel = 12 + this.rnd() * 14; p.tient = TIENT.oreille; p.telephone = false; }
    }
    if (occupe) return;
    // le regard : on suit des yeux (la tête, doucement : anim.js) celui qui passe, un moment, puis on regarde ailleurs
    if (f.tOeil > 0) {
      f.tOeil -= dt;
      const o = f.oeil;
      if (f.cibleOeil === 0) { o.x = v ? v.pos.x : j.pos.x; o.z = v ? v.pos.z : j.pos.z; o.y = v ? v.pos.y + 1.8 : j.pos.y + 1.55; }
      else { o.x = f.px; o.y = f.py; o.z = f.pz; }
      p.oeil = f.tOeil > 0 && f.tel <= 0 ? o : null;
    } else {
      if (p.oeil === f.oeil) p.oeil = null;
      if (enJeu && (f.tRepos -= dt) <= 0) {
        f.tRepos = 1.6 + this.rnd() * 3.5;
        const portee = v ? (Math.abs(v.v) > 1 ? 15 : 0) : 6.5, face = Math.abs(angle(Math.atan2(ex, ez) - p.h));
        if (d < portee && face < 2.1 && this.rnd() < f.cur * (f.vu > 0 ? 1.4 : 1) * (d < 3 ? 1.3 : 0.8)) { f.tOeil = 1.3 + this.rnd() * 2.4 + (f.vu > 0 ? 0.8 : 0); f.cibleOeil = 0; f.tRepos += f.tOeil; }
      }
    }
    if (!enJeu || v) { if (w && (w.ex || w.ez || w.lent !== 1)) { w.ex = w.ez = 0; w.lent = 1; } return; }
    const ux = Math.sin(p.h), uz = Math.cos(p.h), devant = d > 0.01 ? (ex * ux + ez * uz) / d : 1;
    // le salut en passant : un signe de tête ou de la main, parfois un mot (une fois de temps en temps, chacun)
    // (un habitant nommé, de tout près : même le dos tourné, à son ouvrage, il nous a entendu venir)
    if (d < 2.8 && f.tSalue <= 0 && (devant > 0.15 || (f.hab && d < 2.0)) && !p.aServir && !(p.verre > 0) && f.tel <= 0 && f.tParle <= 0) {
      f.tSalue = 22 + this.rnd() * 20;
      if (f.hab || this.rnd() < (f.vu > 0 ? 0.95 : 0.25 + 0.6 * f.cur)) { // (un habitant nommé salue toujours : habitants.js lui laisse la parole)
        f.tOeil = Math.max(f.tOeil, 1.8); f.cibleOeil = 0; f.tRepos = 3;
        const main = !p.assis && !p.porte && (f.vu > 0 || f.enfant ? this.rnd() < 0.75 : this.rnd() < 0.22);
        if (main && !(p.tient === TIENT.parapluie)) p.saluer(); else { p.geste = GESTE.hoche; p.gesteT = 0; }
        this.stats.saluts++;
        // (un mot, s'il n'est pas déjà en train de dire le sien : habitants.js, village.js, quartier.js parlent quand on approche)
        if (this.tBulle <= 0 && !this.R && !(p.etq && p.etq.vu) && (f.hab || this.rnd() < (f.vu > 0 ? 0.8 : 0.5))) {
          const h = this.X.hm, soir = h >= 18 * 60 || h < 5 * 60;
          this.tBulle = 3.5;
          // (un habitant nommé : le plus souvent ses mots à lui, ceux de ce qu'il fait ; avant le 27/12/2026, habitants.js
          // les disait de son côté pendant que nous saluions)
          const H = f.hab, act = H && f.g && f.g.act && !f.g.enRoute ? f.g.act.dire : null, LH = H ? (act && H[act]) || H.dit : null;
          if (LH && LH.length && this.rnd() < 0.75) { const txt = LH[f.iHab++ % LH.length]; this.dire(f, txt, Math.max(2.4, duree(txt))); }
          else this.dire(f, this.ecrire(this.choisir(soir ? T.passeSoir : f.vu > 0 ? T.passeConnu : T.passe), f), 1.7);
        }
      }
    }
    // bousculé : on court tout contre lui
    if (d < 0.85 && j.vr > 4.2 && f.tEvt <= 0 && !p.assis) { f.tEvt = 8; p.geste = GESTE.sursaut; p.gesteT = 0; f.tOeil = 2; f.cibleOeil = 0; if (this.tBulle <= 0) { this.tBulle = 3; this.dire(f, this.choisir(T.reactions.bouscule), 1.8, '', true); } }
    // le chat dans nos bras, le chien tout près : on se penche, un mot
    if (f.tBete <= 0 && !p.assis && !p.porte && Math.abs(p.vr) < 0.4) {
      if (d < 2.3 && c.chat()) { f.tBete = 50; f.tOeil = 2.6; f.cibleOeil = 0; if (this.tBulle <= 0 && !this.R) { this.tBulle = 3.5; this.dire(f, this.choisir(c.chat() === 'chatte' ? T.reactions.chatte : T.reactions.chat), 2); } }
      else {
        const ch = c.bete(0);
        if (ch && Math.hypot(ch.x - p.pos.x, ch.z - p.pos.z) < 1.7) {
          f.tBete = 45; p.geste = GESTE.penche; p.gesteT = 0; f.tOeil = 2.8; f.cibleOeil = 1; f.px = ch.x; f.py = p.pos.y + 0.45; f.pz = ch.z;
          if (this.tBulle <= 0 && d < 9) { this.tBulle = 3.5; this.dire(f, this.choisir(T.reactions.chien), 2); }
        }
      }
    }
    // sur le trottoir : on s'écarte d'un pas de qui vient en face, on ralentit
    if (w) {
      if (d < 2.4 && devant > 0.45 && p.vr > 0.3 && w.fuite <= 0) {
        const cote = ex * uz - ez * ux, s = cote >= 0 ? -1 : 1, k = 0.75 * (1 - d / 2.4) + 0.2;
        w.ex = uz * s * k; w.ez = -ux * s * k; w.lent = 0.72;
      } else if (w.ex || w.ez || w.lent !== 1) { w.ex = w.ez = 0; w.lent = 1; }
    }
  }

  // Ce que fait le joueur se voit : ceux qui sont près (parmi les REGARDS premiers) se tournent, font un geste, l'un d'eux
  // dit son mot. Rend vrai si quelqu'un a réagi.
  reagir(quoi, x, z, rayon) {
    if (this.muet) return false;
    const L = T.reactions[quoi], G = quoi === 'frein' ? GESTE.sursaut : quoi === 'saut' ? GESTE.applaudit : quoi === 'tracteur' ? 0 : GESTE.rale;
    let dit = false, n = 0;
    for (let i = 0, N = Math.min(this.nV, this.N); i < N; i++) {
      const f = this.V[i], p = f.p;
      if (!p.m.groupe.visible || f.cause || (this.R && this.R.f === f) || (f.w && (f.w.ecrase > 0 || f.w.fuite > 0.6))) continue;
      if (Math.hypot(p.pos.x - x, p.pos.z - z) > rayon) continue;
      if (quoi !== 'saut' && quoi !== 'frein' && this.rnd() > 0.35 + 0.65 * f.cur) continue;
      n++;
      f.tOeil = 2.6; f.cibleOeil = quoi === 'poubelle' ? 1 : 0; f.px = x; f.py = p.pos.y + 0.6; f.pz = z; f.tRepos = 4;
      if (G && !(quoi === 'poubelle' && this.rnd() < 0.4)) { p.geste = quoi === 'poubelle' && this.rnd() < 0.5 ? GESTE.non : G; p.gesteT = 0; }
      if (!dit && f.tBulle <= 0 && f.tel <= 0) { dit = true; this.tBulle = 3; this.dire(f, this.choisir(L), 2.1, '', true); }
    }
    if (n) this.stats.reactions++;
    return n > 0;
  }

  /* ------------------------------------------------ parler à quelqu'un */
  // qui peut-on aborder ? (main.js : à chaque image, avec les autres étiquettes ; libre : à pied, rien d'autre en cours)
  chercher(libre) {
    const c = this.c, hud = c.hud, R = this.R;
    let a = null;
    if (libre && !R && this.enJeu) {
      for (let i = 0, N = Math.min(this.nV, this.N); i < N; i++) {
        const f = this.V[i], p = f.p, w = f.w;
        if (f.d > (p.assis ? 2.9 : PARLER)) continue;
        if (f.tParle > 0 || f.cause || !p.m.groupe.visible || p.aServir || p.verre > 0 || p.sautT > 0 || p.velo || p.jeu || p.conduite || (w && (w.ecrase > 0 || w.fuite > 0))) continue;
        a = f; break;
      }
    }
    this.abordable = a; this.enChoix = !!R && R.etape === 'choix';
    if (a) hud.placer(this.etq, a.p.pos.x, this.hauteurDe(a) + 0.95, a.p.pos.z, true); else if (this.etq.vu) this.etq.vu = false;
    // la rencontre en cours : « Continuer » sur lui (on passe à la suite), ou les deux réponses, au-dessus de nous
    const q = R && R.etape === 'choix' ? R.q : null, j = c.joueur;
    if (q) {
      if (this.qVue !== q) { this.qVue = q; this.reps[0].textContent = q[2][0]; this.reps[1].textContent = q[3][0]; this.etqR.lg = -1; this.etqR.w = 0; }
      hud.placer(this.etqR, j.pos.x, j.pos.y + 2.45, j.pos.z, true);
    } else if (this.etqR.vu) this.etqR.vu = false;
  }
  // l'étiquette touchée du doigt ? (main.js : toucher) Rend vrai si c'était pour nous
  toucher(tp) {
    const dans = e => { if (e.el.hidden) return false; const r = e.el.getBoundingClientRect(); return tp.x > r.left - 12 && tp.x < r.right + 12 && tp.y > r.top - 4 && tp.y < r.bottom + 4; };
    if (this.R && this.R.etape === 'choix') { if (!this.etqR.el.hidden) for (let i = 0; i < 2; i++) if (dans({ el: this.reps[i].parentNode })) { this.repondre(i); return true; } return false; }
    if (this.abordable && dans(this.etq)) { this.aborder(this.abordable); return true; }
    // toucher la bulle de celui qui parle : la suite
    if (this.R && this.R.f.p.etq && dans(this.R.f.p.etq)) { this.suite(); return true; }
    return false;
  }
  // la touche F (ou la manette) : parler, passer à la suite, la seconde réponse
  parler() {
    if (this.R) { if (this.R.etape === 'choix') this.repondre(1); else this.suite(); return true; }
    if (this.abordable) { this.aborder(this.abordable); return true; }
    return false;
  }
  // la touche E : la première réponse, quand on nous pose une question (sinon, rien : main.js fait le reste) ; à la
  // manette, quand rien d'autre ne se propose, parler
  agir(dernier = false) {
    if (this.R && this.R.etape === 'choix') { this.repondre(0); return true; }
    if (dernier && this.c.manette && this.c.manette()) return this.parler();
    return false;
  }

  // (force : les bancs, { question: son rang } pour qu'il la pose)
  aborder(f, force = null) {
    if (this.R || !f) return false;
    const c = this.c, j = c.joueur, p = f.p, R = this.RC, X = this.X, h = X.hm, soir = h >= 18 * 60 || h < 5 * 60, nuit = this.vrai('nuit', f);
    if (f.cause) this.finirCause(f.cause);
    if (f.tel) { f.tel = 0; p.tient = f.tientVoulu; p.parle = false; }
    this.taire(f);
    if (!force || !force.G) this.G = c.gagnees() || {};
    R.f = f; R.etape = 'moi'; R.t = 0; R.k = 0; R.tL = 0; R.q = null; R.entendu = 0; R.rep = -1; R.file.length = 0;
    this.R = R; this.stats.rencontres++;
    // ce que nous disons
    this.moi(this.choisir(soir ? T.moiSoir : f.vu > 0 ? T.moiConnu : T.moi), 1.25);
    j.geste = GESTE.hoche; j.gesteT = 0;
    // ce qu'il dit : bonjour (un habitant : son mot à lui, tel quel), le sujet du moment, parfois un second ou une
    // question, au revoir
    const F = R.file, Bj = T.bonjour, H = f.hab;
    let bj;
    if (c.jeu.wtf && this.rnd() < 0.5) bj = this.choisir(Bj.wtf);
    else if (H && H.dit && f.vu === 0) bj = this.choisir(H.dit);
    else if (f.vu >= 3) bj = this.choisir(Bj.ami);
    else if (f.vu > 0) bj = this.choisir(Bj.connu);
    else if (nuit) bj = this.choisir(Bj.nuit);
    else if (soir) bj = this.choisir(Bj.soir);
    else if (f.enfant) bj = this.choisir(Bj.enfant);
    else if (f.touriste) bj = this.choisir(Bj.touriste);
    else bj = this.choisir(this.rnd() < 0.4 ? Bj.domaine : Bj.inconnu);
    F.push(bj);
    // (ce que fait un habitant, à cette heure : sa réplique à lui d'abord ; les gens du château : celles de leur terrasse)
    const act = f.g && f.g.act && !f.g.enRoute ? f.g.act.dire : null, LH = H && act && H[act] ? H[act] : f.sorte === 'chateau' && f.g && VILLAGE[f.g.nom] ? VILLAGE[f.g.nom] : null;
    const propre = LH && this.neuf(LH) && this.rnd() < 0.7 ? this.choisir(LH) : null;
    const s1 = this.sujet(f, -1);
    if (propre) F.push(propre);
    if (s1 >= 0 && (!propre || T.sujets[s1][1] >= 2)) F.push(this.direSujet(s1, f));
    const q = force && force.question != null ? T.questions[force.question] : force && force.sans ? null : this.rnd() < 0.5 ? this.question(f) : null;
    if (q) { R.q = q; F.push(q[1]); }
    else if (F.length < 3 && this.rnd() < 0.55) { const s2 = this.sujet(f, s1); if (s2 >= 0) F.push(this.direSujet(s2, f)); }
    return true;
  }
  // ce qu'un sujet fait dire : sa liste ; une piste : les phrases du prospect le plus proche de lui (vrai : pisteR), dite une
  // fois par jour, à une seule personne
  listeSujet(i) { const S = T.sujets[i]; return S[0] === 'piste' && this.pisteR ? T.pistes[this.pisteR.id] : S[2]; }
  direSujet(i, f) {
    if (T.sujets[i][0] !== 'piste') return this.choisir(T.sujets[i][2]);
    if (!this.vrai('piste', f)) return this.choisir(T.sujets[i][2]);
    this.pisteJour = this.X.jour; this.pisteDite = this.pisteR.id;
    return this.choisir(T.pistes[this.pisteR.id]);
  }
  // le sujet du moment pour lui : le plus fort (poids), parmi ceux qui ont du neuf et qu'il n'a pas déjà abordés
  sujet(f, sauf) {
    const S = T.sujets;
    let best = -1, bs = -1e9;
    for (let i = 0; i < S.length; i++) {
      if (i === sauf || (sauf >= 0 && S[i][1] >= 2 && S[i][1] < 3 && S[sauf][1] >= 2 && S[sauf][1] < 3) || !this.vrai(S[i][0], f)) continue; // (pas deux fois le moment)
      // (un enfant ne parle pas du millésime, un touriste ne va pas chercher son pain : leurs sujets, ce qu'on vient de
      // faire, le temps qu'il fait)
      if (f.enfant && S[i][1] !== 3 && !S[i][0].includes('enfant')) continue;
      if (f.touriste && S[i][1] !== 3 && !S[i][0].includes('touriste') && !DU_CIEL.test(S[i][0])) continue;
      const s = S[i][1] * 10 + this.rnd() * 9 - (this.neuf(this.listeSujet(i)) ? 0 : 60) - (f.sujets.includes(i) ? 35 : 0);
      if (s > bs) { bs = s; best = i; }
    }
    if (best >= 0) { f.sujets.push(best); if (f.sujets.length > 6) f.sujets.shift(); }
    return best;
  }
  question(f) {
    const Q = T.questions, d = Math.floor(this.rnd() * Q.length);
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < Q.length; i++) {
      const q = Q[(d + i) % Q.length];
      if (f.enfant && !q[0].includes('enfant')) continue;
      if ((pass === 0) === !!q[0] && this.vrai(q[0], f) && !this.dits.has(q[1])) { this.dits.add(q[1]); return q; }
    }
    return null;
  }
  // la réplique suivante de la file
  ligne() {
    const R = this.R, f = R.f, p = f.p, txt = this.ecrire(R.file[R.k], f);
    R.etape = 'lui'; R.tL = duree(txt); R.t = 0; R.entendu++;
    this.dire(f, txt, R.tL + 0.3);
    p.parle = 1;
    const g = this.gesteDe(txt);
    if (g && !p.porte) { p.geste = g; p.gesteT = -0.45; } // (le geste vient un instant après le début de la phrase)
    // (hors de l'écran, derrière nous : le sous-titre le dit)
    const e = p.etq; v3.set(e.x, e.y, e.z).project(this.c.camera);
    if (v3.z >= 1 || Math.abs(v3.x) > 1.02 || Math.abs(v3.y) > 1.02) this.c.hud.dire([{ qui: f.nomSu || f.vu > 0 ? f.nom : '', txt }]);
  }
  // passer à la suite (toucher la bulle, F) : pas avant un instant de lecture
  suite() { const R = this.R; if (R && R.etape === 'lui' && R.t > 0.45) R.tL = Math.min(R.tL, R.t); }
  repondre(i) {
    const R = this.R; if (!R || R.etape !== 'choix') return;
    R.rep = i; R.etape = 'reponse'; R.t = 0;
    this.taire(R.f);
    this.moi(this.ecrire(R.q[2 + i][0], R.f), 1.5);
    const j = this.c.joueur; j.geste = i ? GESTE.ouvre : GESTE.hoche; j.gesteT = 0;
  }
  converser(dt) {
    const R = this.R, f = R.f, p = f.p, w = f.w, c = this.c, j = c.joueur;
    R.t += dt;
    const dx = j.pos.x - p.pos.x, dz = j.pos.z - p.pos.z, d = Math.hypot(dx, dz);
    // coupé : on s'éloigne, on monte en voiture, il fuit un véhicule, on lui sert un verre, il n'est plus là
    const sert = j.service && j.service.cible === p;
    if (!this.enJeu || c.vehicule() || !p.m.groupe.visible || (w && (w.ecrase > 0 || w.fuite > 0)) || sert || p.sautT > 0) { this.finir(false, sert); return; }
    if (d > QUITTER && R.etape !== 'adieu') {
      if (R.entendu > 0) { this.dire(f, this.ecrire(this.choisir(T.coupe), f), 2); p.saluer(); }
      this.finir(true); return;
    }
    // il s'est arrêté (pieton.js : comme pour un verre), tourné vers nous, il nous regarde ; nous aussi
    p.aServir = true;
    if (w && !p.assis && !(f.g && f.g.assis)) p.h = versAngle(p.h, Math.atan2(dx, dz), dt * 4.5);
    const o = f.oeil; o.x = j.pos.x; o.y = j.pos.y + 1.55; o.z = j.pos.z; p.oeil = o;
    if (Math.abs(j.vr) < 0.3 && Math.abs(angle(Math.atan2(-dx, -dz) - j.h)) > 0.25 && !j.service) j.h = versAngle(j.h, Math.atan2(-dx, -dz), dt * 5);
    { const oj = this.oeilJ; oj.x = p.pos.x; oj.y = this.hauteurDe(f) - 0.3; oj.z = p.pos.z; j.oeil = oj; }
    if (w) { w.bulle = Math.max(w.bulle, 1.5); if (w.photo) w.photo = false; } // (ni cri, ni mot de son module, ni photo pendant qu'on se parle)
    if (R.etape === 'moi') { if (R.t > 1.05) { R.k = 0; this.ligne(); } }
    else if (R.etape === 'lui') {
      if (R.t >= R.tL) {
        p.parle = false;
        if (R.t < R.tL + 0.28) return; // (un souffle entre deux phrases)
        R.k++;
        if (R.q && R.file[R.k - 1] === R.q[1] && R.rep < 0) { R.etape = 'choix'; R.t = 0; f.tBulle = 12; if (p.etq) { p.etq.t = 12; p.etq.vu = true; } return; } // (sa question reste affichée)
        if (R.k < R.file.length) this.ligne(); else this.adieu();
      }
    } else if (R.etape === 'choix') {
      if (R.t > 10) { R.rep = 2; R.file.push(this.choisir(T.sansReponse)); this.ligne(); R.k = R.file.length - 1; }
    } else if (R.etape === 'reponse') {
      if (R.t > 1.45) { R.file.push(R.q[2 + R.rep][1]); R.k = R.file.length - 1; this.ligne(); }
    } else if (R.etape === 'adieu') { if (R.t >= R.tL) this.finir(true); }
  }
  // la fin : la première fois il se présente ; au revoir, un signe de la main ; on s'en souvient
  adieu() {
    const R = this.R, f = R.f, p = f.p, X = this.X, soir = X.hm >= 18 * 60 || X.hm < 5 * 60;
    let txt = this.choisir(soir ? T.aurevoirSoir : this.vrai('noel', f) && this.rnd() < 0.35 ? T.aurevoirNoel : T.aurevoir);
    if (f.vu === 0 && !f.nomSu && !this.c.jeu.wtf) txt = this.choisir(T.presente) + ' ' + txt;
    txt = this.ecrire(txt, f);
    R.etape = 'adieu'; R.t = 0; R.tL = Math.min(2.6, duree(txt));
    this.dire(f, txt, R.tL + 0.8, f.nom);
    if (!p.porte && p.tient !== TIENT.parapluie) p.saluer(); else { p.geste = GESTE.hoche; p.gesteT = 0; }
    this.c.joueur.saluer();
    p.parle = false;
  }
  // (retenu : on s'est vraiment parlé ; sert : un verre lui est servi, verres.js garde la main sur lui)
  finir(retenu, sert = false) {
    const R = this.R; if (!R) return;
    const f = R.f, p = f.p, j = this.c.joueur;
    if (!sert) p.aServir = false;
    p.parle = false; if (p.oeil === f.oeil) p.oeil = null;
    j.oeil = null;
    if (!retenu) this.taire(f);
    if (R.entendu > 0) this.retenir(f);
    f.tParle = retenu ? 14 : 5; f.tSalue = 30; f.tCause = Math.max(f.tCause, 12); f.tOeil = 1.5; f.cibleOeil = 0;
    this.etqR.vu = false;
    this.R = null; R.f = null; R.q = null;
  }

  /* ------------------------------------------------ entre eux */
  // deux flâneurs qui se croisent, parmi les voisins : un salut, ou ils s'arrêtent causer (deux causettes au plus)
  croiser() {
    const V = this.V, n = this.nV;
    for (let a = 0; a < n; a++) {
      const A = V[a];
      if (!this.libreDe(A)) continue;
      for (let b = a + 1; b < n; b++) {
        const Bf = V[b];
        if (!this.libreDe(Bf)) continue;
        const pa = A.p, pb = Bf.p, dx = pb.pos.x - pa.pos.x, dz = pb.pos.z - pa.pos.z, d = Math.hypot(dx, dz);
        if (d > 1.9 || d < 0.5 || Math.abs(pa.pos.y - pb.pos.y) > 0.6) continue;
        A.tCause = 45 + this.rnd() * 60; Bf.tCause = 45 + this.rnd() * 60;
        if (this.causes.length < 2 && this.rnd() < 0.55 && !A.enfant && !Bf.enfant) { this.commencerCause(A, Bf); break; }
        // un salut : chacun regarde l'autre, un signe de tête, un mot si l'on est près
        for (const [x, y] of [[A, Bf], [Bf, A]]) { x.tOeil = 1.6; x.cibleOeil = 1; x.px = y.p.pos.x; x.py = y.p.pos.y + 1.55; x.pz = y.p.pos.z; x.tRepos = 3; x.p.geste = GESTE.hoche; x.p.gesteT = -0.2 * (x === Bf); }
        this.stats.saluts++;
        if (this.enJeu && this.tBulle <= 0 && A.rang < this.N && A.d < 9) { this.tBulle = 3; const h = this.X.hm; this.dire(A, this.choisir(h >= 18 * 60 || h < 5 * 60 ? T.passeSoir : T.passe), 1.6, ''); }
        break;
      }
    }
  }
  libreDe(f) {
    const p = f.p, w = f.w;
    return f.marcheur && f.tCause <= 0 && !f.cause && !(this.R && this.R.f === f) && p.m.groupe.visible && !p.assis && !p.aServir && !(p.verre > 0) && !p.porte && p.sautT <= 0 && w.fuite <= 0 && w.ecrase <= 0 && f.tel <= 0;
  }
  commencerCause(a, b) {
    const K = this.CA[0].a ? this.CA[1] : this.CA[0];
    K.a = a; K.b = b; K.t = 0; K.i = 0; K.tL = 0.7; K.L = T.entreEux[Math.floor(this.rnd() * T.entreEux.length)]; K.n = 0;
    // (une conversation pas encore entendue, s'il en reste)
    for (let i = 0; i < T.entreEux.length && this.dits.has(K.L[0]); i++) K.L = T.entreEux[(T.entreEux.indexOf(K.L) + 1) % T.entreEux.length];
    this.dits.add(K.L[0]);
    a.cause = b.cause = K; this.causes.push(K); this.stats.causettes++;
  }
  causer(K, dt) {
    const a = K.a, b = K.b, pa = a.p, pb = b.p;
    K.t += dt;
    if (!pa.m.groupe.visible || !pb.m.groupe.visible || a.w.fuite > 0 || b.w.fuite > 0 || a.w.ecrase > 0 || b.w.ecrase > 0 || pa.verre > 0 || pb.verre > 0 || K.t > 40 || (PASSAGE.qui && (auPassage(pa.pos) < 1.3 || auPassage(pb.pos) < 1.3))) { this.finirCause(K); return; }
    const dx = pb.pos.x - pa.pos.x, dz = pb.pos.z - pa.pos.z;
    pa.aServir = pb.aServir = true;
    a.w.bulle = Math.max(a.w.bulle, 1.5); b.w.bulle = Math.max(b.w.bulle, 1.5); if (a.w.photo) a.w.photo = false; if (b.w.photo) b.w.photo = false;
    pa.h = versAngle(pa.h, Math.atan2(dx, dz), dt * 3.5); pb.h = versAngle(pb.h, Math.atan2(-dx, -dz), dt * 3.5);
    { const o = a.oeil; o.x = pb.pos.x; o.y = pb.pos.y + 1.6 * pb.m.echelle; o.z = pb.pos.z; pa.oeil = o; }
    { const o = b.oeil; o.x = pa.pos.x; o.y = pa.pos.y + 1.6 * pa.m.echelle; o.z = pa.pos.z; pb.oeil = o; }
    if ((K.tL -= dt) > 0) return;
    // à qui le tour : une bribe (en bulle si l'on est assez près pour l'entendre), le geste qui va avec
    if (K.i >= K.L.length) {
      if (K.n++ > 0 || this.rnd() < 0.5) { pa.geste = GESTE.hoche; pa.gesteT = 0; pb.geste = GESTE.hoche; pb.gesteT = -0.2; this.finirCause(K); return; }
      K.tL = 1.2; return;
    }
    const qui = K.i % 2 ? b : a, autre = K.i % 2 ? a : b, txt = K.L[K.i++], d = duree(txt) * 0.85;
    qui.p.parle = 1; autre.p.parle = false;
    const g = this.gesteDe(txt); if (g) { qui.p.geste = g; qui.p.gesteT = -0.3; }
    if (K.i === K.L.length && this.rnd() < 0.6) { autre.p.geste = GESTE.rire; autre.p.gesteT = -d * 0.8; }
    if (this.enJeu && !this.muet && Math.min(a.d, b.d) < 10 && (a.rang < this.N || b.rang < this.N)) this.dire(qui, txt, d + 0.2, qui.nomSu || qui.vu > 0 ? qui.nom : '');
    K.tL = d + 0.35;
  }
  finirCause(K) {
    const i = this.causes.indexOf(K); if (i < 0) return;
    this.causes.splice(i, 1);
    for (const f of [K.a, K.b]) {
      const p = f.p;
      f.cause = null; f.tCause = 50 + this.rnd() * 60;
      if (!(this.c.joueur.service && this.c.joueur.service.cible === p)) p.aServir = false;
      p.parle = false; if (p.oeil === f.oeil) p.oeil = null;
    }
    K.a = K.b = null;
  }
}
