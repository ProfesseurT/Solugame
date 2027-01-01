// Interface par-dessus le monde : mini-carte, argent, étoiles de retard, objectif,
// sous-titres, bannières, étiquettes posées sur les objets du monde.
import * as THREE from 'three';
import { ECH, CARTE0 } from './monde.js';
import { $, heureDe } from './outils.js';
import { son } from './audio.js';
import { COULEUR_GPS } from './gps.js';

const v3 = new THREE.Vector3();
const DANS = 0.809; // (la mini-carte est un pentagone, index.html : son cercle intérieur, en part du rayon)
const TIRETS = [9, 6], PLEIN = [], P = { x: 0, y: 0, hors: false, a: 0 };
const CADRES = ['carte', 'obj-bloc', 'statut', 'banniere']; // le HUD du haut, que les étiquettes évitent ; la bannière tant qu'elle se lit (01/01/2027 : la balise du prochain arrêt se posait sur « Chèque récupéré »)
const QUEUE = 9; // la queue d'une bulle (px), sous son cadre
const NOM_BULLE = /^([A-ZÀ-Ý][A-Za-zÀ-ÿ' -]{1,20}) : ([^]+)$/; // (« Odette : Bonjour, mon petit. » : habitants.js, clos.js)

export class Hud {
  // fondCarte : le fond de la mini-carte (monde.js) ; tactile : les étiquettes d'action ne disent pas la touche E
  constructor(fondCarte, tactile) {
    this.fond = fondCarte; this.tactile = tactile;
    this.cv = $('minimap'); this.ctx = this.cv.getContext('2d');
    this.file = []; this.ligne = null; this.tLigne = 0; this.finDialogue = null;
    this.tBan = 0; this.tRadio = 0; this.annonceVue = 0;
    this.argentV = 0; this.argentAff = 0;
    this.nEtoiles = 0; this.sportVu = false;
    this.etiquettes = []; this.cadres = []; this.tCadres = 0; this.places = []; // (places : les étiquettes bornées posées à l'image en cours)
    this.bl = []; this.al = []; this.placesB = []; this.nBulles = 0; this.sansEcart = false; // (les bulles vues à l'image en cours, posées après les autres ; leurs cadres ; combien)
    this.mc = { px: 1e9, pz: 0, yaw: 0, h: 0, cx: 0, cz: 0, zoom: 0, couleur: '', route: null, vk: 0, n: 0, nav: null, nx: 0 };
  }

  /* mini-carte orientée comme la caméra : redessinée seulement si quelque chose a bougé,
     et au plus une image sur deux (30 fois par seconde suffisent à l'œil). vehs : à pied, les véhicules du domaine
     ([{ pos, h }]), repérés au bord de la carte quand ils sont loin ; au volant, null. nav : le guidage du GPS (gps.js :
     { lieu, route }), son itinéraire en trait plein à sa couleur, sa destination en épingle ; la balise de la mission
     reste. Ce qui sort du cadre (balise, destination) devient une pointe au bord, tournée vers lui ; le nord, un N au bord
     (26/12/2026) */
  carte(px, pz, yaw, h, cible, zoom, couleur, route, vehs, nav = null) {
    const m = this.mc, cx = cible ? cible.x : 1e9, cz = cible ? cible.z : 1e9;
    let vk = 0;
    if (vehs) for (const v of vehs) vk += v.pos.x * 3.1 + v.pos.z * 7.3 + v.h + 1;
    const nr = nav ? nav.route : null, nx = nav ? nav.lieu.x * 1.3 + nav.lieu.z : 0;
    if (++m.n < 2 && m.route === route && m.nav === nr) return;
    if (Math.abs(px - m.px) + Math.abs(pz - m.pz) < 0.08 && Math.abs(yaw - m.yaw) < 0.004 && Math.abs(h - m.h) < 0.01 && cx === m.cx && cz === m.cz && zoom === m.zoom && couleur === m.couleur && route === m.route && vk === m.vk && nr === m.nav && nx === m.nx) return;
    m.n = 0; m.px = px; m.pz = pz; m.yaw = yaw; m.h = h; m.cx = cx; m.cz = cz; m.zoom = zoom; m.couleur = couleur; m.route = route; m.vk = vk; m.nav = nr; m.nx = nx;
    const c = this.ctx, W = this.cv.width, R = W / 2;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#4f6a36'; c.fillRect(0, 0, W, W);
    c.save();
    c.translate(R, R); c.rotate(yaw - Math.PI);
    const k = zoom / ECH; c.scale(k, k);
    c.drawImage(this.fond, -(px + CARTE0) * ECH, -(pz + CARTE0) * ECH);
    // (29/12/2026) la nationale sort de l'image de la carte : son tracé, dessiné quand on en approche (nationale.js : trace)
    if (this.nationales && Math.abs(px) > 260) {
      const pts = this.nationales[px > 0 ? 1 : 0]; c.strokeStyle = '#4a4c55'; c.lineWidth = 8.4 * ECH; c.lineJoin = 'round'; c.beginPath();
      for (let i = 0; i < pts.length; i++) { const X = (pts[i][0] - px) * ECH, Z = (pts[i][1] - pz) * ECH; if (i) c.lineTo(X, Z); else c.moveTo(X, Z); }
      c.stroke();
    }
    if (nr || route) {
      // l'itinéraire de la tournée, dessiné par-dessus la carte ; celui du GPS le remplace, en trait plein à sa couleur
      const route = nr || m.route;
      c.strokeStyle = nr ? COULEUR_GPS : couleur; c.lineWidth = (nr ? 6 : 5) / k; c.lineJoin = 'round'; c.lineCap = 'round';
      TIRETS[0] = 9 / k; TIRETS[1] = 6 / k;
      c.setLineDash(nr ? PLEIN : TIRETS);
      c.beginPath();
      for (let i = 0; i < route.length; i++) { const X = (route[i][0] - px) * ECH, Z = (route[i][1] - pz) * ECH; if (i) c.lineTo(X, Z); else c.moveTo(X, Z); }
      c.stroke(); c.setLineDash(PLEIN);
    }
    c.restore();
    // un point du monde sur la carte (relatif au centre), ramené au bord s'il est trop loin
    const th = yaw - Math.PI, ct = Math.cos(th), st = Math.sin(th);
    const surCarte = (x, z, marge) => {
      const dx = (x - px) * zoom, dz = (z - pz) * zoom, lim = R * DANS - marge * 0.8;
      let rx = dx * ct - dz * st, ry = dx * st + dz * ct;
      const d = Math.hypot(rx, ry);
      P.hors = d > lim; P.a = Math.atan2(ry, rx);
      if (d > lim) { rx *= lim / d; ry *= lim / d; }
      P.x = R + rx; P.y = R + ry;
      return P;
    };
    // hors du cadre : une pointe au bord, tournée vers ce qu'elle montre
    const pointe = (q, coul) => {
      c.save(); c.translate(q.x, q.y); c.rotate(q.a); c.fillStyle = coul; c.strokeStyle = '#fff'; c.lineWidth = 3.5; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(13, 0); c.lineTo(-8, -11); c.lineTo(-3, 0); c.lineTo(-8, 11); c.closePath(); c.stroke(); c.fill(); c.restore();
    };
    // le nord : un N au bord du cadre (la carte tourne avec la caméra)
    {
      const q = surCarte(px, pz - 1e5, 34);
      c.fillStyle = '#12303C'; c.beginPath(); c.arc(q.x, q.y, 12, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.font = '800 16px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('N', q.x, q.y + 1);
    }
    // les véhicules du domaine (à pied) : un petit rectangle bleu cerclé de blanc (les maisons sont claires), dans le
    // sens du véhicule
    if (vehs) {
      c.fillStyle = '#3d8bff'; c.strokeStyle = '#fff'; c.lineWidth = 3;
      for (const v of vehs) {
        const q = surCarte(v.pos.x, v.pos.z, 10);
        c.save(); c.translate(q.x, q.y); c.rotate(yaw - v.h);
        c.beginPath(); c.rect(-5.5, -8.5, 11, 17); c.stroke(); c.fill();
        c.restore();
      }
    }
    if (cible) {
      const q = surCarte(cible.x, cible.z, 16);
      if (q.hors) pointe(q, couleur);
      else { c.fillStyle = couleur; c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(q.x, q.y, 11, 0, 7); c.fill(); c.stroke(); }
    }
    if (nav) {
      const q = surCarte(nav.lieu.x, nav.lieu.z, 16);
      if (q.hors) pointe(q, COULEUR_GPS);
      else {
        c.fillStyle = COULEUR_GPS; c.strokeStyle = '#fff'; c.lineWidth = 3.5;
        c.beginPath(); c.moveTo(q.x, q.y + 3); c.lineTo(q.x - 10, q.y - 15); c.arc(q.x, q.y - 17, 10.2, Math.PI * 0.94, Math.PI * 0.06); c.closePath(); c.stroke(); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(q.x, q.y - 17, 4, 0, 7); c.fill();
      }
    }
    c.translate(R, R); c.rotate(yaw - h);
    c.fillStyle = '#fff'; c.strokeStyle = '#1d1a26'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, -15); c.lineTo(11, 12); c.lineTo(0, 6); c.lineTo(-11, 12); c.closePath();
    c.stroke(); c.fill();
  }

  /* sous-titres : file de répliques */
  // (une réplique déjà affichée ou déjà en attente n'est pas redite : deux aides qui se croisent ne s'empilent pas)
  dire(lignes, fin) {
    const meme = (a, b) => a && a.txt === b.txt && a.qui === b.qui;
    for (const l0 of lignes) { const l = { ...l0, txt: this.saluer(l0.txt) }; if (!meme(this.ligne, l) && !this.file.some(x => meme(x, l))) this.file.push(l); }
    if (fin) {
      const d = this.file.length ? this.file[this.file.length - 1] : this.ligne;
      if (!d) fin(); else if (d.fin) { const f0 = d.fin; d.fin = () => { f0(); fin(); }; } else d.fin = fin;
    }
    if (!this.ligne) this.suivante();
  }
  suivante() {
    const el = $('sous-titre');
    this.ligne = this.file.shift() || null;
    if (!this.ligne) { el.classList.remove('vu'); return; }
    el.textContent = '';
    if (this.ligne.qui) { const b = document.createElement('b'); b.textContent = this.ligne.qui + ' '; el.appendChild(b); }
    el.appendChild(document.createTextNode(this.ligne.txt));
    el.classList.add('vu');
    // (une file qui s'allonge se rattrape : les répliques passent plus vite, sans jamais devenir illisibles)
    const n = this.file.length;
    this.tLigne = Math.max(2.4, 1.2 + this.ligne.txt.length * 0.05) * (n > 6 ? 0.6 : n > 3 ? 0.78 : 1);
  }
  get parle() { return !!this.ligne; }
  // oublie les répliques en attente (sauf celles qui déclenchent une suite)
  vider() { for (let i = this.file.length - 1; i >= 0; i--) if (!this.file[i].fin) this.file.splice(i, 1); if (this.ligne && !this.ligne.fin) this.tLigne = Math.min(this.tLigne, 0.2); }

  // sous l'objectif, le véhicule qu'il faut et où il est (main.js : guider) ; écrit seulement quand il change
  guide(txt) {
    if (txt === this.gTxt) return;
    this.gTxt = txt; const el = $('guide-veh');
    el.textContent = txt || ''; el.hidden = !txt; this.tCadres = 0; // (le cadre de l'objectif a changé : relu à l'image suivante)
  }
  // les livraisons de la tournée (main.js) : faites, sur total ; 0 : rien
  alveoles(faites, total) {
    if (faites === this.alvF && total === this.alvT) return;
    this.alvF = faites; this.alvT = total;
    const el = $('alveoles'); el.hidden = !total;
    if (!total) return;
    while (el.children.length < total) el.appendChild(document.createElement('i'));
    while (el.children.length > total) el.lastChild.remove();
    for (let i = 0; i < total; i++) el.children[i].classList.toggle('plein', i < faites);
    el.setAttribute('aria-label', `Livraisons faites : ${faites} sur ${total}`);
  }
  objectif(txt) {
    this.objTxt = txt; // (main.js : l'objectif d'une tournée hors tournée, réécrit s'il a été remplacé)
    const el = $('objectif');
    el.textContent = txt; el.classList.remove('neuf'); void el.offsetWidth; el.classList.add('neuf'); this.tCadres = 0;
  }
  banniere(titre, sous, duree = 4) {
    $('ban-t').textContent = titre; $('ban-s').textContent = sous || '';
    const el = $('banniere'); el.classList.remove('vu'); void el.offsetWidth; el.classList.add('vu');
    this.tBan = duree; this.tCadres = 0;
  }
  // le bandeau du carnet (succes.js) : un succès gagné, son titre et sa ligne ; palier sur paliers : ses étoiles (0 : un
  // succès simple) ; null : il se retire
  carnet(titre, texte, palier = 0, paliers = 0) {
    const el = $('carnet');
    if (titre === null) { el.classList.remove('vu'); return; }
    $('carnet-t').textContent = titre; $('carnet-s').textContent = texte;
    $('carnet-p').textContent = paliers ? '★'.repeat(palier) + '☆'.repeat(paliers - palier) : '';
    el.classList.remove('vu'); void el.offsetWidth; el.classList.add('vu');
  }
  // bandeau de la radio, à la montée dans un véhicule, quand on change de station ou la coupe, et quand un morceau
  // commence (son titre et son auteur : audio.js, radioInfo) ; il se touche (la station suivante, puis couper)
  radio(allumee, tactile) {
    const el = $('radio'), i = allumee ? son.radioInfo : null, sv = son.radioSuivante, t = tactile ? 'Touchez' : 'R';
    el.querySelector('b').textContent = i ? i.nom : 'Radio coupée';
    el.querySelector('span').textContent = i ? i.ligne + '\n' + (sv ? `${t} : ${sv}` : `${t} pour couper`) : `${t} pour la rallumer`;
    el.classList.add('vu'); this.tRadio = 3.4;
  }
  // (31/12/2026) les étoiles de retard ne servent qu'à la tournée : hors d'elle (le jeu libre, le jeu fini), cinq étoiles
  // grises laissaient croire à une note qu'on n'obtient jamais ; la place est gardée
  etoilesVues(v) { if (v !== this.eVues) { this.eVues = v; $('etoiles').style.visibility = v ? '' : 'hidden'; } }
  etoiles(n) {
    const els = $('etoiles').children;
    for (let i = 0; i < els.length; i++) els[i].classList.toggle('on', i < n);
    if (n > this.nEtoiles) { const e = $('etoiles'); e.classList.remove('flash'); void e.offsetWidth; e.classList.add('flash'); }
    this.nEtoiles = n;
  }
  argent(v) { this.argentV = v; }
  // le témoin du mode sport, sous l'heure (main.js : au volant, le mode sport allumé ; vehicules.js : SPORT) ; écrit
  // seulement quand il change
  sport(on) { if (on === this.sportVu) return; this.sportVu = on; $('sport').hidden = !on; }
  heure(txt) { if (this.hTxt !== txt) { this.hTxt = txt; $('heure').textContent = txt; $('tel-h').textContent = txt; } }
  notifier(n) {
    const b = $('badge'); b.textContent = n || ''; b.hidden = !n;
    const p = $('poche'); p.classList.toggle('alerte', !!n);
    if (n) { p.classList.remove('vibre'); void p.offsetWidth; p.classList.add('vibre'); }
  }

  // ce qu'on est en train de faire de ses mains (taille.js, travaux.js), à la place de l'objectif : son nom, où l'on en est,
  // la part faite (0 à 1) ; null : l'objectif revient. Écrit seulement quand il change
  tache(titre, texte = '', part = 0) {
    const cle = titre ? titre + '|' + texte + '|' + part : '';
    if (cle === this.tacheVue) return;
    this.tacheVue = cle; this.tCadres = 0;
    const el = $('tache'); el.hidden = !titre; $('obj-bloc').classList.toggle('geste', !!titre);
    if (titre) { el.children[0].textContent = titre; el.children[1].textContent = texte; el.children[2].firstChild.style.width = Math.round(part * 100) + '%'; }
  }

  /* étiquettes accrochées à un point du monde */
  etiquette(texte, classe) {
    // pas de bouton : un toucher court sur l'étiquette est traité par le canevas (main.js, toucher)
    const el = document.createElement('span');
    el.className = 'etiquette ' + (classe || ''); el.textContent = texte; el.hidden = true;
    $('etiquettes').appendChild(el);
    // borne : une étiquette qu'on touche (action) ou qui guide (cible) reste dans l'écran, même quand son objet en sort
    // par le bord (une bulle, non : elle suit qui parle) ; w, hh : sa taille, mesurée quand son texte change
    const o = { el, vu: false, x: 0, y: 0, z: 0, t: 0, sx: -1e9, sy: -1e9, borne: classe === 'action' || classe === 'cible', w: 0, hh: 0, lg: -1, txt: null, bu: classe === 'bulle', px: 0, py: 0, q: 0, doux: false }; // (doux : une bulle qui parle, jamais en capitales : rencontres.js)
    this.etiquettes.push(o);
    return o;
  }
  placer(o, x, y, z, vu) { o.x = x; o.y = y; o.z = z; o.vu = vu; }
  // une étiquette d'action (elle se touche, ou touche E au clavier : la touche dessinée au bout), et son texte
  action(texte) { const o = this.etiquette('', 'action'); this.libeller(o, texte); return o; }
  libeller(o, texte) {
    if (o.txt === texte) return;
    o.txt = texte; o.el.textContent = texte;
    if (!this.tactile) { const k = document.createElement('kbd'); k.textContent = 'E'; o.el.appendChild(k); }
  }
  // une bulle qui parle (passant, automobiliste, celui qui trinque), montrée duree secondes ; nom : le prénom de qui parle,
  // quand on le connaît (au-dessus du texte) ; moi : ce que dit le joueur (sombre). Sa forme (27/12/2026, les rencontres) :
  // une vraie bulle claire, lisible au soleil comme la nuit, une queue vers qui parle, une apparition souple ; un cri court
  // (« Hé ! », « Tût tût ! ») reste en capitales. Mesurée à l'image suivante (update : lg), jamais deux l'une sur l'autre
  bulle(o, texte, duree, nom = '', moi = false) {
    const t = this.saluer(texte), el = o.el;
    if (nom) this.nommer(el, nom, t); else el.textContent = t;
    if (el.classList.contains('moi') !== moi) el.classList.toggle('moi', moi);
    o.t = duree; o.vu = true; o.lg = -1; o.doux = false; // (doux : rencontres.js le remet, pour une phrase dite sans crier)
  }
  // le prénom au-dessus du texte ; le texte de la bulle se lit toujours « Odette : Bonjour. » (le « : » est là, caché)
  nommer(el, nom, t) {
    el.textContent = '';
    const b = document.createElement('b'), s = document.createElement('span');
    b.textContent = nom; s.textContent = ' : '; s.hidden = true;
    el.appendChild(b); el.appendChild(s); el.appendChild(document.createTextNode(t));
  }
  // une bulle qui vient de changer : sa taille, sa forme (un cri court en capitales ; « Odette : ... » écrit par un autre
  // module, le prénom mis au-dessus), son apparition rejouée ; une seule mise en page par bulle neuve
  mesurer(o) {
    const el = o.el;
    if (!el.firstElementChild) {
      const t = el.textContent, m = NOM_BULLE.exec(t);
      if (m) this.nommer(el, m[1], m[2]);
      el.classList.toggle('cri', !m && !o.doux && t.length <= 16);
    } else el.classList.remove('cri');
    el.classList.remove('pop');
    o.lg = el.textContent.length; o.w = el.offsetWidth; o.hh = el.offsetHeight;
    el.classList.add('pop');
  }
  // « Bonjour » le soir : les répliques écrites d'avance (mission 3, l'accroche des restaurateurs...) disent « Bonsoir » à
  // partir de 18 h et la nuit, comme le salut de mission.js (SOIR) ; minutesJeu : les minutes du jeu (main.js) ; 09/12/2026
  saluer(t) {
    if (!this.minutesJeu || typeof t !== 'string' || !t.startsWith('Bonjour')) return t;
    const h = heureDe(this.minutesJeu());
    return h >= 18 * 60 || h < 5 * 60 ? 'Bonsoir' + t.slice(7) : t;
  }

  update(dt, camera, w, h) {
    if (this.ligne) {
      this.tLigne -= dt;
      if (this.tLigne <= 0) { const fin = this.ligne.fin; this.suivante(); if (fin) fin(); }
    }
    if (this.tBan > 0) { this.tBan -= dt; if (this.tBan <= 0) { $('banniere').classList.remove('vu'); this.tCadres = 0; } }
    if (this.tRadio > 0) { this.tRadio -= dt; if (this.tRadio <= 0) $('radio').classList.remove('vu'); }
    if (son.annonceRadio !== this.annonceVue) { this.annonceVue = son.annonceRadio; this.radio(son.radioAllumee, this.tactile); }
    // le HUD du haut (la mini-carte, l'objectif et le véhicule qu'il faut, l'argent et l'heure) : ses cadres, relus deux fois
    // par seconde, que les étiquettes bornées évitent (plus bas)
    if ((this.tCadres -= dt) <= 0) { this.tCadres = 0.5; for (let i = 0; i < CADRES.length; i++) { const el = $(CADRES[i]); this.cadres[i] = el && el.offsetParent && el.offsetHeight && (i < 3 || this.tBan > 0) ? el.getBoundingClientRect() : null; } }
    if (this.argentAff !== this.argentV) {
      const d = this.argentV - this.argentAff;
      this.argentAff += Math.sign(d) * Math.max(1, Math.min(Math.abs(d), Math.abs(d) * dt * 4));
      if (Math.abs(this.argentV - this.argentAff) < 1) this.argentAff = this.argentV;
      $('argent-v').textContent = Math.round(this.argentAff).toLocaleString('fr-FR') + ' €';
    }
    // Les étiquettes : d'abord qui se voit et où (une seule projection chacune), puis les bulles (au plus près de qui parle,
    // jamais l'une sur l'autre), puis les étiquettes d'action et les balises, qui évitent le HUD du haut, les autres
    // étiquettes et les bulles (27/12/2026 : une bulle se posait au-dessus de « Servir un verre », loin de celui qui parle)
    const P = this.places, BL = this.bl, AL = this.al; let n = 0, nb = 0, na = 0;
    for (const o of this.etiquettes) {
      if (o.t > 0) { o.t -= dt; if (o.t <= 0) o.vu = false; }
      let vis = o.vu;
      if (vis) {
        v3.set(o.x, o.y, o.z).project(camera);
        vis = v3.z < 1 && Math.abs(v3.x) < 1.1 && Math.abs(v3.y) < 1.1;
      }
      if (o.el.hidden === vis) o.el.hidden = !vis;
      if (!vis) continue;
      o.px = (v3.x + 1) / 2 * w; o.py = (1 - v3.y) / 2 * h;
      if (o.bu) BL[nb++] = o; else AL[na++] = o;
    }
    // les bulles : gardées dans l'écran (la queue reste sur qui parle : --q) ; celle qui tomberait sur une autre monte
    // au-dessus
    const B = this.placesB; let m = 0;
    for (let i = 0; i < nb; i++) {
      const o = BL[i];
      if (o.lg < 0 || !o.w) this.mesurer(o);
      const dw = o.w / 2, mg = dw + 8;
      let sx = mg * 2 < w ? Math.min(Math.max(o.px, mg), w - mg) : w / 2, sy = Math.min(Math.max(o.py - QUEUE, o.hh + 8), h - 8);
      const sy0 = sy;
      for (let k = 0, bouge = !this.sansEcart; bouge && k < 6; k++) { // (sansEcart : les bancs, pour prouver le contrôle)
        bouge = false;
        for (let j = 0; j < m; j += 4) if (sx + dw > B[j] - 6 && sx - dw < B[j + 2] + 6 && sy - o.hh < B[j + 3] + QUEUE && sy > B[j + 1] - QUEUE) { sy = B[j + 1] - QUEUE - 5; bouge = true; }
      }
      if (sy < o.hh + 4) {
        // plus de place au-dessus (une pile de bulles jusqu'en haut de l'écran) : à côté de celle qu'elle croisait, à droite
        // puis à gauche, à sa hauteur à elle ; à défaut, en haut
        sy = o.hh + 4;
        for (let j = 0, fait = false; j < m && !fait; j += 4) {
          if (!(sx + dw > B[j] - 6 && sx - dw < B[j + 2] + 6 && sy0 - o.hh < B[j + 3] + QUEUE && sy0 > B[j + 1] - QUEUE)) continue;
          for (let c = 0; c < 2 && !fait; c++) {
            const x = c ? B[j] - 8 - dw : B[j + 2] + 8 + dw;
            if (x - dw < 8 || x + dw > w - 8) continue;
            let libre = true;
            for (let i2 = 0; i2 < m && libre; i2 += 4) if (x + dw > B[i2] - 6 && x - dw < B[i2 + 2] + 6 && sy0 - o.hh < B[i2 + 3] + QUEUE && sy0 > B[i2 + 1] - QUEUE) libre = false;
            if (libre) { sx = x; sy = sy0; fait = true; }
          }
        }
      }
      B[m++] = sx - dw; B[m++] = sy - o.hh; B[m++] = sx + dw; B[m++] = sy;
      const q = Math.round(Math.min(Math.max(o.px - sx, 14 - dw), dw - 14));
      if (q !== o.q) { o.q = q; o.el.style.setProperty('--q', q + 'px'); }
      sx = Math.round(sx * 2) / 2; sy = Math.round(sy * 2) / 2;
      if (sx !== o.sx || sy !== o.sy) { o.sx = sx; o.sy = sy; o.el.style.transform = `translate(${sx}px, ${sy}px) translate(-50%, -100%)`; }
    }
    this.nBulles = nb;
    for (let i = 0; i < na; i++) {
      const o = AL[i];
      let sx = o.px, sy = o.py;
      if (o.borne) {
        // gardée dans l'écran, à 10 px du bord (elle était coupée quand l'objet sortait par le côté) ; sa taille relue
        // seulement quand son texte change (une seule mise en page)
        const lg = o.el.textContent.length;
        if (lg !== o.lg || !o.w) { o.lg = lg; o.w = o.el.offsetWidth; o.hh = o.el.offsetHeight; }
        const mg = o.w / 2 + 10;
        sx = mg * 2 < w ? Math.min(Math.max(sx, mg), w - mg) : w / 2;
        sy = Math.min(Math.max(sy, o.hh + 10), h - 10);
        // ni sur la mini-carte, ni sur l'objectif, ni sur l'argent, ni sur une étiquette bornée déjà posée à cette image : une
        // étiquette qui y tomberait passe dessous, jusqu'à trouver sa place (passée sous l'argent, elle peut tomber sur
        // l'objectif). Un véhicule haut vu de près, l'enjambeur sous le hangar : « Monter dans l'enjambeur », ramenée en haut
        // de l'écran, couvrait l'objectif ; tout près du tracteur, « Monter » et sa balise, « Tracteur · 4 m », ramenées au
        // même endroit, se couvraient (lissage du 09/12/2026). Sur une bulle : elle passe au-dessus (la bulle reste sur qui
        // parle), et dès lors monte aussi au-dessus des autres étiquettes
        let haut = false, coince = false;
        for (let k = 0, bouge = true; bouge && k < 6 && !coince; k++) {
          bouge = false;
          if (!this.sansEcart) for (let j = 0; j < m; j += 4) if (sx + o.w / 2 > B[j] && sx - o.w / 2 < B[j + 2] && sy - o.hh < B[j + 3] + QUEUE && sy > B[j + 1]) { sy = B[j + 1] - 5; haut = true; bouge = true; }
          for (const R of this.cadres) if (R && sx + o.w / 2 > R.left && sx - o.w / 2 < R.right && sy - o.hh < R.bottom + 6 && sy > R.top) { if (haut) coince = true; else { sy = R.bottom + 6 + o.hh; bouge = true; } }
          for (let j = 0; j < n; j += 4) if (sx + o.w / 2 > P[j] && sx - o.w / 2 < P[j + 2] && sy - o.hh < P[j + 3] + 4 && sy > P[j + 1]) { sy = haut ? P[j + 1] - 4 : P[j + 3] + 4 + o.hh; bouge = true; }
          if (haut && (sy < o.hh + 10 || (k === 5 && bouge))) coince = true;
        }
        if (coince) {
          // (plus de place au-dessus des bulles, ou le HUD du haut : sous la queue de la plus basse de celles qu'elle croise,
          // puis vers le bas)
          let bas = 0;
          for (let j = 0; j < m; j += 4) if (sx + o.w / 2 > B[j] && sx - o.w / 2 < B[j + 2] && B[j + 3] > bas) bas = B[j + 3];
          sy = bas + QUEUE + 4 + o.hh;
          for (let k = 0, bouge = true; bouge && k < 4; k++) { bouge = false; for (let j = 0; j < n; j += 4) if (sx + o.w / 2 > P[j] && sx - o.w / 2 < P[j + 2] && sy - o.hh < P[j + 3] + 4 && sy > P[j + 1]) { sy = P[j + 3] + 4 + o.hh; bouge = true; } }
        }
        sy = Math.min(sy, h - 10);
        P[n++] = sx - o.w / 2; P[n++] = sy - o.hh; P[n++] = sx + o.w / 2; P[n++] = sy;
      }
      // n'écrit dans la page que si l'étiquette a bougé d'au moins un demi-pixel
      sx = Math.round(sx * 2) / 2; sy = Math.round(sy * 2) / 2;
      if (sx !== o.sx || sy !== o.sy) { o.sx = sx; o.sy = sy; o.el.style.transform = `translate(${sx}px, ${sy}px) translate(-50%, -100%)`; }
    }
  }
}
