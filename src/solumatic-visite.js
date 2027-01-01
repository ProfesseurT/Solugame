// L'accueil des bureaux de Solumatic (31/12/2026, l'audit : « on entre, on regarde, on ressort ») : ce qu'on y fait. La borne
// de l'entrée (une carte du jeu, index.html : #borne-solu : les quatre outils, ce qu'ils font, la mission où on les essaie,
// le lien de Soluphyto) ; l'écran d'un développeur qui montre le jeu ; la visite guidée (plus bas). La borne marche à toute
// heure, équipe ou pas. Les textes : textes.js, SOLUMATIC.borne, .ecran, .visite (règle de vérité : rien que ce que disent
// CLAUDE.md, VITICODE et PHYTO). Aucun HTML écrit en texte : la carte est faite nœud par nœud (banc securite).
import { SOLUMATIC as TXT } from './textes.js';
import { demo } from './demo.js'; // (« Demander une démonstration », au pied de la borne ; 01/01/2027)
import { mesurer } from './mesure.js';

// qui guide, dans l'ordre (textes.js : EQUIPE) ; les arrêts, appelée depuis la borne (ALLER) ou partie de son poste (RETOUR)
const GUIDES = ['alice', 'camila', 'romane', 'teddy'], ALLER = ['atelier', 'soleil', 'atlas', 'jupiter', 'saturne'], RETOUR = ['saturne', 'jupiter', 'atlas', 'atelier', 'soleil'];
const DUREE = 80; // (minutes du jeu : deux minutes et demie de visite, une minute du jeu toutes les deux secondes)
const el = (nom, classe, texte) => { const e = document.createElement(nom); if (classe) e.className = classe; if (texte != null) e.textContent = texte; return e; };

export class AccueilSolu {
  // S : la classe Solumatic (solumatic.js) ; lieux : { borne, ecran, babyfoot, accueil : où la guide attend, devant la borne,
  // arrets : où elle se tient dans chaque pièce } (VIE)
  constructor(S, lieux) {
    this.S = S; this.L = lieux; const h = S.c.hud;
    this.etq = { borne: h.action(TXT.borne.etiquette), ecran: h.action(TXT.ecran.etiquette), coup: h.action(TXT.visite.coup), visite: h.action(TXT.visite.etiquette), arreter: h.action(TXT.visite.arreter) };
    this.etiquettes = Object.values(this.etq);
    this.moi = h.etiquette('', 'bulle'); this.tMoi = 0; this.tDev = 0; this.tTir = 0; this.tirs = 0; this.cote = 1; this.tour = null; this.faites = 0; this.kt = 0; this.vuEcran = false;
    this.onglet = 'soluphyto'; this.vus = new Set();
    this.dlg = document.getElementById('borne-solu'); this.brancher();
  }
  get libre() { const c = this.S.c; return this.S.dedans && !c.tel.ouvert && !c.gestes.actif && !this.ouverte; }
  get presBorne() { return this.libre && this.S.pres(this.L.borne, 1.5); }
  get presEcran() { return this.libre && this.S.pres(this.L.ecran, 1.3); }
  get ouverte() { return !!this.dlg && this.dlg.open; }

  /* -- la borne */
  brancher() {
    const D = this.dlg; if (!D) return;
    // (rien de ce qu'on y fait ne descend au jeu : controles.js écoute la page)
    for (const t of ['keydown', 'keyup', 'pointerdown', 'pointermove', 'pointerup', 'wheel', 'contextmenu']) D.addEventListener(t, e => e.stopPropagation());
    D.addEventListener('click', e => {
      if (e.target === D) { D.close(); return; } // (à côté de la carte)
      const b = e.target.closest('[data-a]'); if (!b) return;
      const [nom, id] = b.dataset.a.split(':');
      if (nom === 'bs-fermer') { D.close(); return; }
      if (nom === 'bs-outil') { this.onglet = id; this.S.c.son.jouer?.('tap'); this.dessiner(); const n = D.querySelector(`[data-a="bs-outil:${id}"]`); if (n) n.focus({ preventScroll: true }); }
      if (nom === 'bs-visite') { D.close(); this.lancer(1); }
    });
  }
  ouvrir() {
    const D = this.dlg; if (!D || D.open) return;
    this.S.c.ctrl.relacher(); this.S.c.son.jouer?.('notif');
    this.dessiner(); D.showModal(); D.scrollTop = 0; D.querySelector('h2').focus({ preventScroll: true });
  }
  fermer() { if (this.ouverte) this.dlg.close(); }
  // la carte : le titre, les quatre onglets, la fiche de l'outil choisi, la visite si l'équipe est là, fermer
  dessiner() {
    const D = this.dlg, B = TXT.borne, O = B.outils[this.onglet]; if (!D) return;
    this.vus.add(this.onglet);
    const tabs = el('div', 'bs-onglets'); tabs.setAttribute('role', 'group'); tabs.setAttribute('aria-label', B.titre);
    for (const k in B.outils) { const b = el('button', 'bt petite', B.outils[k].nom); b.dataset.a = 'bs-outil:' + k; b.setAttribute('aria-pressed', String(k === this.onglet)); tabs.appendChild(b); }
    const fiche = el('div', 'bs-fiche ' + this.onglet); fiche.dataset.outil = this.onglet;
    fiche.appendChild(el('h3', '', O.nom));
    for (const t of O.texte) fiche.appendChild(el('p', '', t));
    if (O.chiffre) fiche.appendChild(el('p', 'bs-chiffre', O.chiffre));
    fiche.appendChild(el('p', 'bs-jeu', B.dansLeJeu + ' ' + O.jeu));
    if (O.cta) { const a = el('a', 'bt cyan', O.cta); a.href = O.url; a.target = '_blank'; a.rel = 'noopener'; fiche.appendChild(a); }
    const pied = el('div', 'bs-pied');
    if (this.guide()) { const v = el('button', 'bt rose', B.visite); v.dataset.a = 'bs-visite:1'; pied.appendChild(v); }
    if (demo.visible) pied.appendChild(demo.bouton(el('a', 'bt'), 'borne', envoyee => { if (envoyee) D.close(); })); // (envoyée : la borne se referme, on reprend le jeu)
    const f = el('button', 'bt', B.fermer); f.dataset.a = 'bs-fermer:1'; pied.appendChild(f);
    const h2 = el('h2', '', B.titre); h2.id = 'bs-h'; h2.tabIndex = -1;
    D.replaceChildren(h2, el('p', '', B.sous), tabs, fiche, pied);
  }
  // la manette devant la borne (main.js) : le stick ou la croix passe d'un bouton à l'autre, A le touche, B referme
  manette(actions, ct) {
    const D = this.dlg, L = [...D.querySelectorAll('button:not(:disabled),a')], a = Math.abs(ct.ky) > Math.abs(ct.kx) ? ct.ky : ct.kx, k = Math.abs(a) > 0.5 ? Math.sign(a) : 0;
    if (k && k !== this.kt && L.length) { const i = L.indexOf(document.activeElement); L[(i < 0 ? (k > 0 ? 0 : L.length - 1) : i + k + L.length) % L.length].focus(); }
    this.kt = k;
    if (actions.includes('agir') && L.includes(document.activeElement)) document.activeElement.click(); else if (actions.includes('echap')) D.close();
  }

  /* -- l'écran qui montre le jeu (le poste d'un développeur) : le joueur s'y reconnaît, le développeur répond s'il est là */
  regarder() {
    const S = this.S, h = S.c.hud, X = TXT.ecran, j = S.c.jeu.joueur.pos;
    h.bulle(this.moi, X.moi, 3.0, '', true); h.placer(this.moi, j.x, 2.3, j.z, true); this.tMoi = 3.4; S.tBulle = 3.4;
    const g = S.gens.find(o => o.id === this.L.ecran.qui);
    this.tDev = g && g.mode === 'assis' && g.siege === g.home ? 2.6 : 0; this.vuEcran = true;
  }

  /* -- un coup de baby-foot (quand personne n'y joue) : la balle file, un but */
  get presBabyfoot() { const BF = this.L.babyfoot, j = this.S.c.jeu.joueur.pos; return this.libre && !this.S.joueursBF && this.tTir <= 0 && Math.hypot(j.x - BF.x, j.z - BF.z) < 1.9; }
  tirer() { const S = this.S; this.tTir = 1.25; this.tirs++; this.cote = S.c.jeu.joueur.pos.z > this.L.babyfoot.z ? -1 : 1; S.c.son.babyfoot?.(1); }

  /* -- la visite guidée : qui guide, la lancer, la mener (maj), l'arrêter */
  // qui peut guider, là, maintenant : assise à son poste, sans rien d'autre en cours, et qui y reste encore le temps de la
  // visite (ni déjeuner, ni départ dans l'heure du jeu qui vient) ; null : personne
  guide() {
    if (this.tour) return null;
    for (const id of GUIDES) { const g = this.S.gens.find(o => o.id === id); if (g && g.etat === 'poste' && g.mode === 'assis' && g.siege === g.home && !g.tache && this.S.tient(g, DUREE)) return g; }
    return null;
  }
  // près du poste de qui peut guider : « Faire le tour des bureaux »
  get presGuide() { if (!this.libre) return null; const g = this.guide(); return g && this.S.pres(g.home, 2.3) ? g : null; }
  // sens : 1, appelée depuis la borne (elle vient à l'entrée, la visite finit à son bureau) ; -1, depuis son poste (elle
  // finit devant la borne)
  lancer(sens, g = this.guide()) {
    if (!g || this.tour) return false;
    const S = this.S, h = S.c.hud;
    g.parle = false; g.tache = { type: 'guide', t: 1e9, fin: null, l: null, arrive: false };
    const T = this.tour = { g, sens, ordre: sens > 0 ? ALLER : RETOUR, i: -1, phase: 'dit', file: [], tDit: 0, t: 0, dit: false, tache: g.tache, obj: h.objTxt, monObj: TXT.visite.objectif(g.e.prenom), tirs: this.tirs, faits: [], suite: null, vient: false, apres: null, lignes: 0, derniere: null, pauses: 0, coup: false };
    h.objectif(T.monObj);
    // (appelée depuis la borne, elle est loin : sa réponse en sous-titre ; elle vient sans attendre qu'on la suive)
    if (sens > 0) { h.dire([{ qui: g.e.prenom, txt: TXT.visite.jArrive }]); T.vient = true; this.marcher(this.L.accueil, () => { T.vient = false; this.dire(TXT.visite.depart); T.suite = () => this.suivant(); }); }
    else { this.dire(TXT.visite.depart); T.suite = () => this.suivant(); }
    return true;
  }
  dire(...lignes) { const T = this.tour; T.file.push(...lignes); T.phase = 'dit'; }
  marcher(l, apres) {
    const T = this.tour, S = this.S, g = T.g;
    T.phase = 'marche'; g.pause = false;
    S.marcher(g, l.x, l.z, () => { if (this.tour !== T) return; const j = S.c.jeu.joueur.pos; S.debout(g, { x: g.p.pos.x, z: g.p.pos.z, h: Math.atan2(j.x - g.p.pos.x, j.z - g.p.pos.z) }, false, true); g.tache = T.tache; apres(); });
    g.tache = T.tache;
  }
  suivant() {
    const T = this.tour, V = TXT.visite; T.i++;
    if (T.i >= T.ordre.length) {
      // la fin : devant la borne (partie de son poste), ou à son bureau (appelée depuis la borne)
      if (T.sens < 0) this.marcher(this.L.accueil, () => { T.phase = 'attend'; T.t = 0; T.dit = false; T.apres = () => { this.dire(V.phyto, V.finBorne); T.suite = () => this.finir(true); }; });
      else { this.dire(V.phyto, V.finLoin); T.suite = () => this.finir(true); }
      return;
    }
    const k = T.ordre[T.i], c = this.L.arrets[k];
    this.marcher({ x: c[0], z: c[1] }, () => { T.phase = 'attend'; T.t = 0; T.dit = false; T.apres = () => { T.faits.push(k); this.dire(...V.arrets[k]); T.suite = k === 'atlas' ? () => { T.phase = 'jeu'; T.t = 0; T.tirs = this.tirs; } : () => this.suivant(); }; });
  }
  // la fin : gagnée (le succès du carnet), arrêtée (« Arrêter la visite », on sort), ou la guide appelée ailleurs (l'heure)
  finir(gagne, mot = null) {
    const T = this.tour; if (!T) return;
    const S = this.S, h = S.c.hud, g = T.g; this.tour = null; g.pause = false;
    if (h.objTxt === T.monObj && T.obj != null) h.objectif(T.obj);
    if (mot && g.vu && S.dedans) { h.bulle(g.etq, `${g.e.prenom} : ${mot}`, 3.0); S.tBulle = 3.4; }
    if (g.tache === T.tache) { g.tache = null; if (g.etat === 'poste' && g.mode !== 'cache') S.rentrer(g); }
    if (gagne) { this.faites++; dispatchEvent(new CustomEvent('tg-succes', { detail: 'visite' })); mesurer('visite-solumatic'); }
  }
  // une image de la visite
  mener(dt) {
    const T = this.tour, S = this.S, h = S.c.hud, g = T.g, V = TXT.visite, j = S.c.jeu.joueur.pos;
    // (l'heure l'appelle ailleurs : le déjeuner, le départ ; solumatic.js, horaires)
    if (g.tache !== T.tache || g.mode === 'cache') { this.finir(false, g.mode === 'cache' ? null : V.parti); return; }
    S.tBulle = Math.max(S.tBulle, 1.2); g.tParle = 5; // (pendant la visite, personne d'autre ne parle)
    const d = Math.hypot(j.x - g.p.pos.x, j.z - g.p.pos.z);
    if (T.tDit > 0) T.tDit -= dt;
    if (T.phase === 'dit') {
      if (T.tDit > 0) return;
      const l = T.file.shift();
      if (l) { const dur = Math.max(2.8, 1.2 + l.length * 0.052); h.bulle(g.etq, `${g.e.prenom} : ${l}`, dur); T.tDit = dur + 0.35; S.tBulle = dur + 0.6; T.lignes++; T.derniere = l; }
      else { const f = T.suite; T.suite = null; if (f) f(); }
    } else if (T.phase === 'marche') {
      // on traîne : elle s'arrête et attend (une fois dit), repart quand on la rejoint
      if (!g.pause && d > 6.5 && g.mode === 'marche' && !T.vient) { g.pause = true; if (g.vu) { h.bulle(g.etq, `${g.e.prenom} : ${V.attend}`, 2.4); T.tDit = 2.6; } T.pauses++; }
      else if (g.pause && d < 4) g.pause = false;
    } else if (T.phase === 'attend') {
      T.t += dt;
      if (d < 3.8 && S.libre(j.x, j.z, g.p.pos.x, g.p.pos.z)) { const f = T.apres; T.apres = null; if (f) f(); }
      else if (T.t > 7 && !T.dit && g.vu) { T.dit = true; h.bulle(g.etq, `${g.e.prenom} : ${V.attend}`, 2.4); }
    } else if (T.phase === 'jeu') {
      // « à vous » : un coup de baby-foot (ou pas : elle n'insiste pas)
      T.t += dt;
      if (this.tirs > T.tirs && this.tTir <= 0) { T.coup = true; this.dire(V.but); T.suite = () => this.suivant(); }
      else if (T.t > 14 && this.tTir <= 0) { this.dire(V.sansCoup); T.suite = () => this.suivant(); }
    }
  }

  agir() {
    if (this.presBorne) { this.ouvrir(); return true; }
    if (this.tour && this.presArret) { this.finir(false, TXT.visite.arret); return true; }
    if (this.presBabyfoot) { this.tirer(); return true; }
    if (this.presEcran && this.tMoi <= 0) { this.regarder(); return true; }
    const g = this.presGuide; if (g) { this.lancer(-1, g); return true; }
    return false;
  }
  // « Arrêter la visite » : au-dessus de la guide, quand on est près d'elle et qu'elle ne parle pas
  get presArret() { const T = this.tour; return !!T && this.libre && T.phase !== 'jeu' && this.S.pres(T.g.p.pos, 2.6) && !this.presBabyfoot && !this.presBorne; }
  // chaque image, dedans : les étiquettes ; la bulle du joueur qui le suit, la réponse du développeur. Rend vrai si une
  // étiquette est proposée
  maj(dt) {
    const S = this.S, h = S.c.hud, B = this.L.borne, E = this.L.ecran, pb = this.presBorne, pe = this.presEcran && this.tMoi <= 0;
    h.placer(this.etq.borne, B.x, 2.0, B.z, pb);
    h.placer(this.etq.ecran, E.ex, 1.75, E.ez, pe);
    if (this.tMoi > 0) { this.tMoi -= dt; const j = S.c.jeu.joueur.pos; if (this.moi.vu) h.placer(this.moi, j.x, 2.3, j.z, true); }
    if (this.tDev > 0 && (this.tDev -= dt) <= 0) { const g = S.gens.find(o => o.id === E.qui); if (g && g.vu) { S.tBulle = 3.4; g.tParle = 30; h.bulle(g.etq, `${g.e.prenom} : ${TXT.ecran.dev}`, 3.0); } }
    // le baby-foot : l'étiquette ; le coup joué, la balle d'un but à l'autre (1,25 s), le but
    const BF = this.L.babyfoot, pf = this.presBabyfoot && !pb;
    h.placer(this.etq.coup, BF.x, 1.35, BF.z, pf);
    if (this.tTir > 0) {
      this.tTir -= dt; const u = Math.min(1, 1 - this.tTir / 1.25), b = S.balle;
      if (!S.joueursBF) { b.visible = true; b.position.set(BF.x + Math.sin(u * 9) * 0.12 * (1 - u), 0.78, BF.z - this.cote * (0.5 - u * 1.08)); }
      if (this.tTir <= 0) { S.c.son.babyfoot?.(1); if (!this.tour) { const j = S.c.jeu.joueur.pos; h.bulle(this.moi, TXT.but[this.tirs % TXT.but.length], 2.0, '', true); h.placer(this.moi, j.x, 2.3, j.z, true); this.tMoi = 2.4; S.tBulle = 2.4; } }
    }
    // la visite : la guide proposée à son poste ; en cours, « Arrêter la visite » au-dessus d'elle
    const gp = !this.tour && !pb && !pe && !pf ? this.presGuide : null, pa = this.presArret;
    if (gp) h.placer(this.etq.visite, gp.home.x, 1.95, gp.home.z, true); else h.placer(this.etq.visite, 0, 0, 0, false);
    if (pa) h.placer(this.etq.arreter, this.tour.g.p.pos.x, 2.55, this.tour.g.p.pos.z, true); else h.placer(this.etq.arreter, 0, 0, 0, false);
    if (this.tour) this.mener(dt);
    return pb || pe || pf || !!gp || pa;
  }
  // on sort, on s'éloigne : plus d'étiquette ni de carte
  quitter() { const h = this.S.c.hud; this.fermer(); this.finir(false); for (const e of this.etiquettes) h.placer(e, 0, 0, 0, false); h.placer(this.moi, 0, 0, 0, false); this.tMoi = this.tDev = 0; }
}
