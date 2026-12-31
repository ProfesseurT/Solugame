// L'accueil des bureaux de Solumatic (31/12/2026, l'audit : « on entre, on regarde, on ressort ») : ce qu'on y fait. La borne
// de l'entrée (une carte du jeu, index.html : #borne-solu : les quatre outils, ce qu'ils font, la mission où on les essaie,
// le lien de Soluphyto) ; l'écran d'un développeur qui montre le jeu ; la visite guidée (plus bas). La borne marche à toute
// heure, équipe ou pas. Les textes : textes.js, SOLUMATIC.borne, .ecran, .visite (règle de vérité : rien que ce que disent
// CLAUDE.md, VITICODE et PHYTO). Aucun HTML écrit en texte : la carte est faite nœud par nœud (banc securite).
import { SOLUMATIC as TXT } from './textes.js';

const el = (nom, classe, texte) => { const e = document.createElement(nom); if (classe) e.className = classe; if (texte != null) e.textContent = texte; return e; };

export class AccueilSolu {
  // S : la classe Solumatic (solumatic.js) ; lieux : { borne: { x, z }, ecran: { x, z, qui } } (VIE)
  constructor(S, lieux) {
    this.S = S; this.L = lieux; const h = S.c.hud;
    this.etq = { borne: h.action(TXT.borne.etiquette), ecran: h.action(TXT.ecran.etiquette) };
    this.etiquettes = Object.values(this.etq);
    this.moi = h.etiquette('', 'bulle'); this.tMoi = 0; this.tDev = 0;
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
      if (nom === 'bs-visite') { D.close(); this.S.visiter?.(); }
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
    if (this.S.guide?.()) { const v = el('button', 'bt rose', B.visite); v.dataset.a = 'bs-visite:1'; pied.appendChild(v); }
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

  agir() {
    if (this.presBorne) { this.ouvrir(); return true; }
    if (this.presEcran && this.tMoi <= 0) { this.regarder(); return true; }
    return false;
  }
  // chaque image, dedans : les étiquettes ; la bulle du joueur qui le suit, la réponse du développeur. Rend vrai si une
  // étiquette est proposée
  maj(dt) {
    const S = this.S, h = S.c.hud, B = this.L.borne, E = this.L.ecran, pb = this.presBorne, pe = this.presEcran && this.tMoi <= 0;
    h.placer(this.etq.borne, B.x, 2.0, B.z, pb);
    h.placer(this.etq.ecran, E.ex, 1.75, E.ez, pe);
    if (this.tMoi > 0) { this.tMoi -= dt; const j = S.c.jeu.joueur.pos; if (this.moi.vu) h.placer(this.moi, j.x, 2.3, j.z, true); }
    if (this.tDev > 0 && (this.tDev -= dt) <= 0) { const g = S.gens.find(o => o.id === E.qui); if (g && g.vu) { S.tBulle = 3.4; g.tParle = 30; h.bulle(g.etq, `${g.e.prenom} : ${TXT.ecran.dev}`, 3.0); } }
    return pb || pe;
  }
  // on sort, on s'éloigne : plus d'étiquette ni de carte
  quitter() { const h = this.S.c.hud; this.fermer(); for (const e of this.etiquettes) h.placer(e, 0, 0, 0, false); h.placer(this.moi, 0, 0, 0, false); this.tMoi = this.tDev = 0; }
}
