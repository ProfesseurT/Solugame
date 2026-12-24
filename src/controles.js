// Entrées : un manche invisible au doigt (ou à la souris), deux doigts pour tourner la caméra,
// le clavier, la manette, les touchers courts.
// zone morte ronde d'un stick de manette, puis remise à l'échelle 0..1
import { borne } from './outils.js';
function morte(x, y, z) {
  const m = Math.hypot(x, y);
  if (m < z) return 0;
  return Math.min(1, (m - z) / (1 - z)) / m;
}

export class Controles {
  constructor(zone, rond) {
    this.jx = 0; this.jy = 0;   // manche, repère écran (x à droite, y vers le bas)
    this.kx = 0; this.ky = 0;   // clavier et manette (stick gauche, gâchettes)
    this.courir = false;
    this.fm = false;            // frein à main : espace, ou X / RB à la manette (au volant)
    // sauter, à pied (saut.js) : espace, RB à la manette (l'action 'sauter' ; au volant, main.js n'en fait rien) ; au doigt,
    // un second doigt qui tape l'écran pendant que le premier tient le manche (tape : il ne devient le geste de la caméra
    // que s'il glisse ; aPied : main.js le règle à chaque image, au volant deux doigts restent la caméra tout de suite)
    this.aPied = false; this.tape = null;
    // le mode sport, au volant (vehicules.js : SPORT) : Maj, le bouton qui fait courir au clavier ; à la manette, le clic
    // du stick gauche (L3), qui l'allume et l'éteint (lireManette) ; au doigt, le manche poussé franchement vers le haut
    // (main.js : conduire)
    this.sport = false;
    this.actions = [];          // 'agir', 'tel', 'gps', 'son', 'radio', 'echap', 'sauter'
    this.touchers = [];         // touchers courts {x, y}
    this.actif = true;
    this.id = null; this.R = 58; this.echelle = 1;
    this.touches = new Set();
    this.rond = rond; this.bouton = rond.firstElementChild;
    // caméra à la main : rotations à consommer (radians), zoom (facteur), recentrage ; touches et stick droit
    this.cam = { x: 0, y: 0, zoom: 1, recentrer: false };
    this.kcam = 0; this.kcamY = 0;
    this.doigts = new Map();    // doigts posés : id -> {x, y}
    this.geste = null;          // geste à deux doigts {a, b, mx, my, d}
    this.ignores = new Set();   // doigts à ignorer jusqu'à ce qu'ils se lèvent
    this.souris = null;         // glisser de caméra à la souris (clic droit ou Alt)
    this.clav = { x: 0, y: 0, cx: 0, cy: 0, courir: false, fm: false };
    // (sy : le stick gauche de haut en bas, même gâchettes enfoncées ; lt, rt : les gâchettes ; photo.js cadre avec)
    this.pad = { x: 0, y: 0, cx: 0, cy: 0, sy: 0, lt: 0, rt: 0, courir: false, fm: false, sport: false, b: [] };
    this.manette = false;       // une manette est branchée et lue
    this.tPad = 0;

    this.rayon();
    addEventListener('resize', () => this.rayon());

    zone.addEventListener('pointerdown', e => {
      if (!this.actif) return;
      if (e.pointerType === 'mouse' && (e.button === 2 || e.button === 1 || e.altKey)) {
        this.souris = { id: e.pointerId, x: e.clientX, y: e.clientY };
        try { zone.setPointerCapture(e.pointerId); } catch (_) { /* ignoré */ }
        e.preventDefault();
        return;
      }
      this.doigts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.geste || this.doigts.size > 2) { this.ignores.add(e.pointerId); return; }
      if (this.tape) { this.ignores.add(e.pointerId); return; } // (un troisième doigt pendant une tape : ignoré)
      if (this.doigts.size === 2) {
        let a = null;
        for (const k of this.doigts.keys()) if (k !== e.pointerId) a = k;
        // à pied, le manche tenu : peut-être une tape (sauter) ; elle devient le geste de la caméra si elle glisse
        if (this.aPied && a === this.id) {
          this.tape = { id: e.pointerId, x: e.clientX, y: e.clientY, t0: performance.now() };
          try { zone.setPointerCapture(e.pointerId); } catch (_) { /* ignoré */ }
          e.preventDefault();
          return;
        }
        // deuxième doigt : le manche s'efface, les deux doigts tournent la caméra
        this.commencerGeste(a, e.pointerId);
        try { zone.setPointerCapture(e.pointerId); } catch (_) { /* ignoré */ }
        e.preventDefault();
        return;
      }
      if (this.id !== null) return;
      this.id = e.pointerId; this.ox = this.sx = e.clientX; this.oy = this.sy = e.clientY;
      this.t0 = performance.now(); this.loin = 0;
      try { zone.setPointerCapture(e.pointerId); } catch (_) { /* ignoré */ }
      this.montrer(true);
      e.preventDefault();
    });
    zone.addEventListener('pointermove', e => {
      const s = this.souris;
      if (s && e.pointerId === s.id) {
        this.cam.x += (e.clientX - s.x) * 0.0065; this.cam.y += (e.clientY - s.y) * 0.0045;
        s.x = e.clientX; s.y = e.clientY;
        return;
      }
      const p = this.doigts.get(e.pointerId);
      if (p) { p.x = e.clientX; p.y = e.clientY; }
      const T = this.tape;
      if (T && e.pointerId === T.id) {
        // la tape glisse : c'est le geste de la caméra (le manche s'efface, comme avant)
        if (Math.hypot(e.clientX - T.x, e.clientY - T.y) > 14) { this.tape = null; this.commencerGeste(this.id, T.id); }
        return;
      }
      const g = this.geste;
      if (g && (e.pointerId === g.a || e.pointerId === g.b)) {
        const A = this.doigts.get(g.a), B = this.doigts.get(g.b);
        if (!A || !B) return;
        const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2, d = Math.hypot(A.x - B.x, A.y - B.y);
        const k = 2.6 / Math.max(300, Math.min(innerWidth, innerHeight)); // un glissé sur toute la largeur : environ 150°
        this.cam.x += (mx - g.mx) * k; this.cam.y += (my - g.my) * k * 0.7;
        if (g.d > 30 && d > 30) this.cam.zoom *= Math.pow(g.d / d, 0.8); // pincer : la caméra s'éloigne, écarter : elle s'approche
        g.mx = mx; g.my = my; g.d = d;
        return;
      }
      if (e.pointerId !== this.id) return;
      let dx = e.clientX - this.ox, dy = e.clientY - this.oy;
      this.loin = Math.max(this.loin, Math.hypot(e.clientX - this.sx, e.clientY - this.sy));
      const d = Math.hypot(dx, dy);
      if (d > this.R) { this.ox += dx / d * (d - this.R); this.oy += dy / d * (d - this.R); dx = e.clientX - this.ox; dy = e.clientY - this.oy; }
      this.jx = dx / this.R; this.jy = dy / this.R;
      if (Math.hypot(this.jx, this.jy) < 0.12) this.jx = this.jy = 0;
      this.dessiner(dx, dy);
    });
    const fin = e => {
      if (this.souris && e.pointerId === this.souris.id) { this.souris = null; return; }
      this.doigts.delete(e.pointerId);
      if (this.ignores.delete(e.pointerId)) return;
      const T = this.tape;
      if (T && e.pointerId === T.id) {
        // une tape courte, sans glisser : sauter (le manche reste)
        this.tape = null;
        if (e.type === 'pointerup' && performance.now() - T.t0 < 300) this.actions.push('sauter');
        return;
      }
      if (T && e.pointerId === this.id) { this.ignores.add(T.id); this.tape = null; } // (le manche levé avant la tape : elle ne compte pas)
      const g = this.geste;
      if (g && (e.pointerId === g.a || e.pointerId === g.b)) {
        // fin du geste : le doigt qui reste ne devient pas un manche (pas de départ imprévu)
        const autre = e.pointerId === g.a ? g.b : g.a;
        if (this.doigts.has(autre)) this.ignores.add(autre);
        this.geste = null;
        return;
      }
      if (e.pointerId !== this.id) return;
      if (e.type === 'pointerup' && this.loin < 12 && performance.now() - this.t0 < 300) this.touchers.push({ x: e.clientX, y: e.clientY });
      this.id = null; this.jx = this.jy = 0; this.montrer(false);
    };
    zone.addEventListener('pointerup', fin);
    zone.addEventListener('pointercancel', fin);
    zone.addEventListener('contextmenu', e => e.preventDefault());
    zone.addEventListener('wheel', e => { this.cam.zoom *= Math.exp(borne(e.deltaY, -200, 200) * 0.0012); }, { passive: true });

    // ZQSD (codes physiques, donc aussi WASD), flèches ; caméra : J L (tourner), I K (hauteur), C (derrière)
    const DIR = {
      KeyW: 'h', ArrowUp: 'h', KeyS: 'b', ArrowDown: 'b', KeyA: 'g', ArrowLeft: 'g', KeyD: 'd', ArrowRight: 'd',
      KeyJ: 'cg', KeyL: 'cd', KeyI: 'ch', KeyK: 'cb',
    };
    addEventListener('keydown', e => {
      if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
      if (e.ctrlKey || e.metaKey) return; // (un raccourci du navigateur : Cmd+R ne coupe pas la radio, Cmd+S ne fait pas marcher sans fin, faute de keyup)
      const k = e.key.toLowerCase();
      if (DIR[e.code]) { this.touches.add(DIR[e.code]); e.preventDefault(); }
      else if (e.key === 'Shift') this.clav.courir = true;
      else if (e.code === 'Space') { this.clav.fm = true; if (!e.repeat) this.actions.push('sauter'); e.preventDefault(); } // (à pied : sauter ; au volant : frein à main)
      else if (!e.repeat && (k === 'e' || e.key === 'Enter')) {
        // la carte de fin (index.html, #fin) : E ou Entrée valent « Continuer », comme partout ailleurs « agir » (sauf
        // Entrée sur un autre bouton ou un lien qui a le focus : le navigateur s'en charge)
        const c = document.getElementById('continuer'), f = document.activeElement;
        if (c && c.offsetParent) { if (!(e.key === 'Enter' && f && f !== c && /^(BUTTON|A)$/.test(f.tagName))) { e.preventDefault(); c.click(); } }
        else this.actions.push('agir');
      }
      else if (!e.repeat && k === 't') this.actions.push('tel');
      else if (!e.repeat && k === 'm') this.actions.push('son');
      else if (!e.repeat && e.code === 'KeyG') this.actions.push('gps'); // le GPS du téléphone (gps.js ; M coupe déjà le son)
      else if (!e.repeat && e.code === 'KeyR') this.actions.push('radio');
      else if (!e.repeat && e.code === 'KeyF') this.actions.push('parler'); // parler à quelqu'un, la suite, la seconde réponse (rencontres.js)
      else if (!e.repeat && e.code === 'KeyC') this.cam.recentrer = true;
      else if (e.key === 'Escape') this.actions.push('echap');
      this.majClavier();
    });
    addEventListener('keyup', e => {
      if (DIR[e.code]) this.touches.delete(DIR[e.code]);
      if (e.key === 'Shift') this.clav.courir = false;
      if (e.code === 'Space') this.clav.fm = false;
      this.majClavier();
    });
    addEventListener('blur', () => { this.touches.clear(); this.clav.courir = false; this.clav.fm = false; this.majClavier(); this.relacher(); });

    // manette : lue à chaque image tant qu'il y en a une de branchée
    addEventListener('gamepadconnected', () => this.lancerManette());
    try { if (navigator.getGamepads && [...navigator.getGamepads()].some(g => g)) this.lancerManette(); } catch (_) { /* rien */ }
  }

  // rayon du manche selon la taille de l'écran (le dessin du rond est mis à l'échelle)
  rayon() {
    const c = Math.min(innerWidth || 390, innerHeight || 844);
    this.R = borne(Math.round(c * 0.15), 46, 84);
    this.echelle = this.R / 58;
  }
  majClavier() {
    const t = this.touches, c = this.clav;
    c.x = (t.has('d') ? 1 : 0) - (t.has('g') ? 1 : 0);
    c.y = (t.has('b') ? 1 : 0) - (t.has('h') ? 1 : 0);
    c.cx = (t.has('cd') ? 1 : 0) - (t.has('cg') ? 1 : 0);
    c.cy = (t.has('cb') ? 1 : 0) - (t.has('ch') ? 1 : 0);
    this.combiner();
  }
  combiner() {
    const c = this.clav, p = this.pad;
    this.kx = borne(c.x + p.x, -1, 1); this.ky = borne(c.y + p.y, -1, 1);
    this.kcam = borne(c.cx + p.cx, -1, 1); this.kcamY = borne(c.cy + p.cy, -1, 1);
    this.courir = c.courir || p.courir;
    this.fm = c.fm || p.fm;
    this.sport = c.courir || p.sport; // (au volant, Maj : le mode sport ; X y est le frein à main, pas le mode sport)
    this.fleches = c.x !== 0 || c.y !== 0; // les flèches (ou ZQSD) : on marche ; Maj : on court (main.js)
  }

  lancerManette() {
    if (this.tPad) return;
    const f = () => { this.tPad = this.lireManette() ? requestAnimationFrame(f) : 0; };
    this.tPad = requestAnimationFrame(f);
  }
  // disposition standard : stick gauche avancer et tourner, gâchettes accélérer (RT) et freiner (LT),
  // A agir, Y téléphone, B retour, X courir (au volant : frein à main, comme RB), LB radio, stick droit caméra (clic : derrière),
  // RB à pied : sauter (saut.js) ; la croix : comme le stick gauche.
  // Devant un cep (taille.js) : le stick ou la croix choisissent le bois et la hauteur, A coupe, B range le sécateur.
  // L'appareil photo sorti (photo.js) : les sticks tournent et règlent la hauteur, les gâchettes le zoom, A déclenche, B range.
  // Le mode sport (au volant) : le clic du stick gauche (L3, le sprint de beaucoup de jeux ; X, le bouton qui fait courir,
  // est au volant le frein à main) ; un clic l'allume, un autre l'éteint (le tenir enfoncé en dirigeant au même stick serait
  // pénible) ; il s'éteint aussi en descendant du véhicule (main.js : descendre)
  lireManette() {
    let gp = null;
    try {
      const l = navigator.getGamepads ? navigator.getGamepads() : null;
      if (l) for (let i = 0; i < l.length; i++) if (l[i] && l[i].connected) { gp = l[i]; break; }
    } catch (_) { gp = null; }
    const p = this.pad;
    if (!gp) { p.x = p.y = p.cx = p.cy = p.sy = p.lt = p.rt = 0; p.courir = p.fm = p.sport = false; this.manette = false; this.combiner(); return false; }
    this.manette = true;
    const ax = i => gp.axes[i] || 0, bt = i => (gp.buttons[i] && gp.buttons[i].value) || 0;
    const k = morte(ax(0), ax(1), 0.16), kc = morte(ax(2), ax(3), 0.18);
    const rt = bt(7), lt = bt(6);
    // la croix vaut le stick gauche poussé à fond (marcher, conduire ; devant le cep, choisir le bois : taille.js)
    const dx = (bt(15) > 0.5 ? 1 : 0) - (bt(14) > 0.5 ? 1 : 0), dy = (bt(13) > 0.5 ? 1 : 0) - (bt(12) > 0.5 ? 1 : 0);
    p.x = dx || ax(0) * k; p.sy = dy || ax(1) * k; p.lt = lt; p.rt = rt;
    p.y = rt > 0.05 || lt > 0.05 ? lt - rt : p.sy;
    p.cx = ax(2) * kc; p.cy = ax(3) * kc;
    p.courir = bt(2) > 0.5;
    p.fm = bt(2) > 0.5 || bt(5) > 0.5; // au volant, X ou RB : frein à main
    const appui = i => { const on = bt(i) > 0.5, avant = p.b[i]; p.b[i] = on; return on && !avant; };
    if (appui(0)) this.actions.push('agir');
    if (appui(3)) this.actions.push('tel');
    if (appui(1)) this.actions.push('echap');
    if (appui(11)) this.cam.recentrer = true;
    if (appui(4)) this.actions.push('radio'); // LB : la radio
    if (appui(8)) this.actions.push('gps'); // Vue (Select) : le GPS du téléphone (gps.js)
    if (appui(5)) this.actions.push('sauter'); // RB : à pied, sauter (au volant, le frein à main : p.fm)
    if (appui(10)) p.sport = !p.sport; // L3 : le mode sport, allumé ou éteint
    this.combiner();
    return true;
  }

  relacher() {
    this.id = null; this.jx = this.jy = 0; this.montrer(false);
    this.doigts.clear(); this.ignores.clear(); this.geste = null; this.souris = null; this.tape = null;
  }
  // deux doigts (a, b) : ils tournent la caméra, le manche s'efface
  commencerGeste(a, b) {
    const A = this.doigts.get(a), B = this.doigts.get(b);
    this.ignores.delete(a);
    this.geste = { a, b, mx: (A.x + B.x) / 2, my: (A.y + B.y) / 2, d: Math.hypot(A.x - B.x, A.y - B.y) };
    this.id = null; this.jx = this.jy = 0; this.montrer(false);
  }
  montrer(on) {
    this.rond.style.opacity = on ? '1' : '0';
    if (on) { this.rond.style.transform = `translate(${this.ox}px, ${this.oy}px) scale(${this.echelle})`; this.bouton.style.transform = 'translate(0px, 0px)'; }
  }
  dessiner(dx, dy) {
    const s = this.echelle;
    this.rond.style.transform = `translate(${this.ox}px, ${this.oy}px) scale(${s})`;
    this.bouton.style.transform = `translate(${dx / s}px, ${dy / s}px)`;
  }
  get clavier() { return this.kx !== 0 || this.ky !== 0; }
}
