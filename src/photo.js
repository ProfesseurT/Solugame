// L'appareil photo : une appli du téléphone du personnage (telephone.js) et la touche P. L'interface du jeu disparaît, le
// monde se fige (main.js : boucle ne joue plus rien tant que `actif` ; on cadre un dérapage au milieu du virage), on
// tourne autour de soi ou de son véhicule, on déclenche : la photo sort en carte postale (partage.js), à enregistrer ou à
// partager.
// - Cadrer : un doigt ou la souris, tourner et monter ; pincer ou la molette, s'approcher ou reculer ; deux doigts glissés
//   de haut en bas, ou Maj et glisser, la hauteur de ce qu'on vise ; au clavier, les flèches, + et -, Page haut et bas.
// - Déclencher : le bouton rond (c'est l'écran du téléphone du personnage : un objet du jeu), espace ou Entrée. Ranger :
//   la croix, Échap ou P.
// - La fenêtre claire, au milieu, est ce qui sera sur la carte (le reste de l'écran, assombri, n'y sera pas).
// - Dans une pièce (le bureau, la maison, Solumatic, l'église), la caméra reste où le jeu l'a posée : on ne cadre pas à
//   travers les murs.
// - Dehors, la caméra ne passe ni sous le sol ni dans un bâtiment (collisions.js, comme la caméra qui suit).
// - À la manette (controles.js : pad) : le stick droit tourne et monte, le gauche tourne et règle la hauteur de ce qu'on
//   vise (la croix aussi), les gâchettes le zoom (la droite approche), A déclenche, B range (la carte montrée : B la ferme).
// - Le son du monde s'étouffe avec lui (audio.js : figer) et revient quand on range l'appareil.
// - Le carnet de succès est prévenu à la première photo (l'événement 'tg-succes', détail 'photo').
import { PARTAGE as T } from './textes.js';
import { FORMATS, cartePostale, polices, partage } from './partage.js';
import { angle, borne, amortir } from './outils.js';
import { son } from './audio.js';

const $ = id => document.getElementById(id);
const D_MIN = 1.3, D_MAX = 32, P_MIN = -0.2, P_MAX = 1.35, H_MIN = 0.3, H_MAX = 7, D_VEH = 4.2;

export class Photo {
  // c : { camera, sol(x, z, y), col, cliche(w, h), sujet() : { x, y, z, vehicule, fixe }, contexte() : { domaine, date },
  //       peut() : peut-on sortir l'appareil ?, entrer(), sortir(), ctrl (controles.js : la manette) }
  constructor(c) {
    this.c = c; this.actif = false; this.fixe = false; this.prises = 0; this.prevenu = false;
    this.yaw = 0; this.tang = 0.3; this.dist = 6; this.haut = 1.4; // ce qu'on vise ; lissés : y, t, d, h
    this.y = 0; this.t = 0; this.d = 0; this.h = 0;
    this.doigts = new Map(); this.ecart = 0; this.milieu = 0; this.touches = new Set();
    const el = this.el = $('photo');
    el.addEventListener('pointerdown', e => {
      e.stopPropagation();
      if (e.target.closest('button')) return;
      this.aider(false);
      el.setPointerCapture?.(e.pointerId); this.doigts.set(e.pointerId, { x: e.clientX, y: e.clientY, maj: e.shiftKey || e.button === 2 }); this.deux();
    });
    el.addEventListener('pointermove', e => {
      e.stopPropagation();
      const p = this.doigts.get(e.pointerId); if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
      if (this.doigts.size >= 2) {
        // deux doigts : l'écart règle la distance, leur milieu qui monte ou descend la hauteur de ce qu'on vise
        const [a, b] = [...this.doigts.values()], ec = Math.hypot(a.x - b.x, a.y - b.y), mi = (a.y + b.y) / 2;
        if (this.ecart > 10) this.dist = borne(this.dist * this.ecart / Math.max(10, ec), D_MIN, D_MAX);
        this.haut = borne(this.haut + (mi - this.milieu) * 0.012, H_MIN, H_MAX);
        this.ecart = ec; this.milieu = mi;
      } else if (p.maj) this.haut = borne(this.haut + dy * 0.012, H_MIN, H_MAX);
      else { this.yaw = angle(this.yaw - dx * 0.0062); this.tang = borne(this.tang + dy * 0.0048, P_MIN, P_MAX); }
    });
    const fin = e => { e.stopPropagation(); this.doigts.delete(e.pointerId); this.deux(); };
    el.addEventListener('pointerup', fin); el.addEventListener('pointercancel', fin);
    el.addEventListener('wheel', e => { e.stopPropagation(); this.dist = borne(this.dist * Math.exp(borne(e.deltaY, -200, 200) * 0.0014), D_MIN, D_MAX); }, { passive: true });
    el.addEventListener('contextmenu', e => { e.preventDefault(); e.stopPropagation(); });
    $('vis-clic').addEventListener('click', () => this.declencher());
    $('vis-fermer').addEventListener('click', () => this.fermer());
    // le clavier : pris avant les commandes du jeu (controles.js écoute la fenêtre), tant que l'appareil est sorti
    addEventListener('keydown', e => {
      if (!this.actif || partage.ouvert) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      e.stopImmediatePropagation();
      if (e.key === 'Tab') { e.preventDefault(); return; }
      if (e.code === 'Space' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) this.declencher(); }
      else if (e.key === 'Escape' || (!e.repeat && e.code === 'KeyP')) this.fermer();
      else { this.touches.add(e.code); this.touches.add(e.key); if (/^(Arrow|Page)/.test(e.code)) e.preventDefault(); }
    }, true);
    addEventListener('keyup', e => { if (this.actif) { e.stopImmediatePropagation(); this.touches.delete(e.code); this.touches.delete(e.key); } }, true);
    addEventListener('blur', () => { this.touches.clear(); this.doigts.clear(); });
    addEventListener('resize', () => { if (this.actif) this.cadre(); });
  }
  deux() { if (this.doigts.size >= 2) { const [a, b] = [...this.doigts.values()]; this.ecart = Math.hypot(a.x - b.x, a.y - b.y); this.milieu = (a.y + b.y) / 2; } else this.ecart = 0; }
  // la fenêtre de la carte, au milieu de l'écran : la plus grande au rapport de la photo (en large ou en hauteur)
  get format() { const e = this.el.parentElement; return e.clientWidth >= e.clientHeight ? FORMATS.large : FORMATS.haut; }
  cadre() {
    const F = this.format, e = this.el.parentElement, W = e.clientWidth, H = e.clientHeight, w = Math.min(W, H * F.pw / F.ph), h = w * F.ph / F.pw;
    const s = $('vis-cadre').style; s.width = w + 'px'; s.height = h + 'px'; s.left = (W - w) / 2 + 'px'; s.top = (H - h) / 2 + 'px';
  }
  basculer() { if (this.actif) this.fermer(); else this.ouvrir(); }
  ouvrir() {
    if (this.actif || !this.c.peut()) return false;
    const S = this.c.sujet(), cam = this.c.camera.position;
    this.actif = true; this.fixe = !!S.fixe; this.doigts.clear(); this.touches.clear();
    // on part de là où est la caméra du jeu : rien ne saute
    this.haut = S.vehicule ? 1.7 : 1.35;
    const dx = cam.x - S.x, dy = cam.y - (S.y + this.haut), dz = cam.z - S.z, d = Math.hypot(dx, dy, dz) || 1;
    this.yaw = this.y = Math.atan2(dx, dz); this.dist = this.d = borne(d, D_MIN, D_MAX); this.tang = this.t = borne(Math.asin(borne(dy / d, -1, 1)), P_MIN, P_MAX); this.h = this.haut;
    this.el.hidden = false; this.el.parentElement.classList.add('photo'); this.cadre();
    this.aManette = null; this.aider(false);
    polices(); // (prêtes quand on déclenchera)
    this.c.entrer();
    son.figer(true);
    return true;
  }
  fermer() {
    if (!this.actif) return;
    this.actif = false; this.el.hidden = true; this.el.parentElement.classList.remove('photo'); this.doigts.clear(); this.touches.clear();
    partage.fermer();
    son.figer(false);
    this.c.sortir();
  }
  // l'aide du viseur : celle de ce qu'on a en main (la manette dès qu'on s'en sert)
  aider(manette) {
    if (manette === this.aManette) return;
    this.aManette = manette;
    $('vis-aide').textContent = manette ? (this.fixe ? T.aideFixeManette : T.aideManette) : this.fixe ? T.aideFixe : matchMedia('(pointer:coarse)').matches ? T.aideDoigt : T.aideSouris;
  }
  // la manette (controles.js la lit à chaque image : pad, et ses boutons en actions) : A déclenche, B range (ou ferme la
  // carte montrée) ; les sticks et les gâchettes cadrent
  manette(dt) {
    const ct = this.c.ctrl;
    if (!ct) return;
    for (let i = 0; i < ct.actions.length; i++) {
      const a = ct.actions[i];
      if (a !== 'agir' && a !== 'echap') continue;
      this.aider(true);
      if (partage.ouvert) { if (a === 'echap') partage.fermer(); }
      else if (a === 'agir') this.declencher(); else { this.fermer(); return; }
    }
    const p = ct.pad;
    if (!ct.manette || this.fixe || partage.ouvert) return;
    const tx = borne(p.x + p.cx, -1, 1), zoom = p.rt - p.lt;
    if (!tx && !p.cy && !p.sy && !zoom) return;
    this.aider(true);
    const v = dt * 1.9;
    this.yaw = angle(this.yaw - tx * v); this.tang = borne(this.tang + p.cy * v * 0.6, P_MIN, P_MAX);
    this.haut = borne(this.haut - p.sy * v * 1.3, H_MIN, H_MAX);
    this.dist = borne(this.dist * (1 - zoom * v * 0.7), D_MIN, D_MAX);
  }
  // chaque image, à la place du jeu (main.js : boucle) : la caméra autour de ce qu'on photographie
  maj(dt) {
    this.manette(dt);
    if (this.fixe || !this.actif) return;
    const K = this.touches, v = dt * 1.5;
    if (K.has('ArrowLeft')) this.yaw = angle(this.yaw + v); if (K.has('ArrowRight')) this.yaw = angle(this.yaw - v);
    if (K.has('ArrowUp')) this.tang = borne(this.tang + v * 0.6, P_MIN, P_MAX); if (K.has('ArrowDown')) this.tang = borne(this.tang - v * 0.6, P_MIN, P_MAX);
    if (K.has('+') || K.has('=')) this.dist = borne(this.dist * (1 - v * 0.8), D_MIN, D_MAX);
    if (K.has('-') || K.has('_')) this.dist = borne(this.dist * (1 + v * 0.8), D_MIN, D_MAX);
    if (K.has('PageUp')) this.haut = borne(this.haut + v * 1.6, H_MIN, H_MAX); if (K.has('PageDown')) this.haut = borne(this.haut - v * 1.6, H_MIN, H_MAX);
    const k = amortir(dt, 14);
    this.y = angle(this.y + angle(this.yaw - this.y) * k); this.t += (this.tang - this.t) * k; this.d += (this.dist - this.d) * k; this.h += (this.haut - this.h) * k;
    this.poser();
  }
  poser() {
    const { camera, sol, col } = this.c, S = this.c.sujet();
    const ty = S.y + this.h, ct = Math.cos(this.t), ux = Math.sin(this.y) * ct, uy = Math.sin(this.t), uz = Math.cos(this.y) * ct;
    // les bâtiments : le premier entre ce qu'on vise et la caméra l'arrête (au sol : collisions.js)
    let d = this.d;
    const n = Math.ceil(d / 0.4);
    for (let s = 1; s <= n; s++) { const dd = d * s / n; if (col.dedans(S.x + ux * dd, S.z + uz * dd, S.y)) { d = Math.max(D_MIN * 0.8, d * (s - 1) / n - 0.3); break; } }
    const x = S.x + ux * d, z = S.z + uz * d;
    // (un bâtiment juste derrière un véhicule ramenait la caméra dans la cabine : elle passe au-dessus du toit)
    const haut = S.vehicule && d < this.d && d < D_VEH ? Math.sqrt(D_VEH * D_VEH - d * d * ct * ct) : 0;
    camera.position.set(x, Math.max(ty + uy * d, ty + haut, sol(x, z, S.y) + 0.28), z);
    camera.lookAt(S.x, ty, S.z);
  }
  // la photo : l'image du moment à la taille de la fenêtre de la carte, puis la carte postale, montrée (partage.js)
  async declencher() {
    if (!this.actif || partage.ouvert || this.occupe) return null;
    this.occupe = true;
    try {
      const F = this.format, f = $('vis-flash');
      const image = this.c.cliche(F.pw, F.ph);
      f.classList.remove('clic'); void f.offsetWidth; f.classList.add('clic');
      await polices();
      if (!this.actif) return; // (l'appareil rangé pendant l'attente des polices : pas de fenêtre de partage sur le jeu qui tourne)
      const C = this.c.contexte(), carte = cartePostale(image, C);
      this.prises++; this.derniere = carte;
      if (!this.prevenu) { this.prevenu = true; dispatchEvent(new CustomEvent('tg-succes', { detail: 'photo' })); }
      await partage.montrer({ titre: T.photo.titre, image: carte, nom: T.photo.fichier, texte: T.photo.texte(C.domaine) });
      return carte;
    } finally { this.occupe = false; }
  }
}
