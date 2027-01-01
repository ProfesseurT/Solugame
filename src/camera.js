// La caméra : elle suit le personnage ou le véhicule, cadre une scène (gestes.js), se pose dans une pièce (le bureau et
// la halle du chai), suit à hauteur d'homme dans les bureaux de Solumatic, enchaîne les plans de l'accueil.
import * as THREE from 'three';
import { angle, borne, amortir as lisser, lisse } from './outils.js';
import { sol } from './relief.js';

/* ---------------------------------------------------------------- caméra qui suit
   Suivi souple, avec un peu d'avance dans le sens de la marche ; plus loin, plus haut et plus large
   quand le tracteur prend de la vitesse. Les bâtiments rapprochent la caméra sans à-coup (elle rentre
   vite, ressort lentement). On peut la tourner à la main (deux doigts, souris, clavier, manette) :
   elle revient derrière toute seule après un moment. */

export class Camera {
  constructor(cam) {
    this.c = cam; this.yaw = 0; this.pos = new THREE.Vector3(); this.regard = new THREE.Vector3();
    this.pret = false; this.secousse = 0; this.dist = 6.2; this.haut = 2.9;
    this.cx = 0; this.cz = 0; this.cy = 0; // point suivi, lissé (cy : la hauteur du sol, sur la colline du château)
    this.plancher = 0;              // au-dessus du relief derrière soi (lissé)
    this.ax = 0; this.az = 0;       // avance dans le sens de la marche, lissée
    this.dCol = 99;                 // distance laissée libre par les bâtiments, lissée
    this.tMain = 99;                // temps depuis la dernière rotation à la main
    this.tangage = 0;               // hauteur choisie à la main (négatif : plus bas)
    this.zoom = 1;                  // distance choisie à la main (pincer, molette)
    this.fovBase = cam.fov; this.fovPose = cam.fov; this.fovPlus = 0;
    this.ctrl = null; this.tb = 0; this.recentre = false;
    this.toits = [];                // les zones couvertes où l'on entre en véhicule (main.js : le hangar du domaine)
    this.cadre = 0.78;              // à pied, les pieds du personnage restent à cette part du demi-champ sous le centre, au plus (01/01/2027)
    this.corps = null;              // (x, z, y) => la hauteur du grand véhicule du joueur qui est là, 0 sinon (main.js ; 01/01/2027)
    this.cadrage = false;           // pendant cadrer : le cadre d'un geste reste tel qu'il a été réglé
    this.sur = 0;                   // ce dont elle monte pour voir par-dessus un mur de jardin (lissé ; 01/01/2027)
  }
  // relie la caméra aux commandes (deux doigts, souris, touches J L I K, stick droit de la manette)
  lier(ctrl) { this.ctrl = ctrl; }
  tourner(dyaw, dtang) {
    this.yaw = angle(this.yaw + dyaw);
    this.tangage = borne(this.tangage + dtang, -0.32, 0.7);
    this.tMain = 0;
  }
  suivre(dt, x, z, h, v, vehicule, col, engin = null, y = 0) {
    /* -- à la main */
    const ct = this.ctrl;
    if (ct) {
      const r = ct.cam;
      if (r.x || r.y) { this.tourner(-r.x, r.y); r.x = r.y = 0; }
      if (ct.kcam || ct.kcamY) this.tourner(-ct.kcam * 2.1 * dt, ct.kcamY * 1.1 * dt);
      if (r.zoom !== 1) { this.zoom = borne(this.zoom * r.zoom, 0.6, 1.6); r.zoom = 1; }
      if (r.recentrer) { r.recentrer = false; this.tMain = 99; this.recentre = true; }
    }
    this.tMain += dt;
    const pret = this.pret, av = Math.abs(v);

    /* -- distance, hauteur et champ de vision selon la vitesse */
    const kv = vehicule ? Math.min(1, av / 12.5) : Math.min(1, av / 5.6);
    // l'enjambeur, haut de 4 m : la caméra recule, monte et regarde plus haut (sa cabine, le rang qu'il enjambe)
    const grand = vehicule && engin && engin.genre === 'enjambeur' ? 1 : 0;
    // à vélo : plus près et plus bas qu'en voiture, un peu plus loin qu'à pied
    const velo = vehicule && engin && engin.genre === 'velo' ? 1 : 0;
    // le car, 12 m de long : plus loin et plus haut
    const car = vehicule && engin ? (engin.genre === 'car' ? 1 : engin.genre === 'camion' ? 0.45 : engin.genre === 'tracteur' ? 0.2 : 0) : 0; // (le camion de livraison, 7 m : un peu plus loin aussi ; le gros tracteur, 5,4 m et 3,6 m de haut : un peu aussi)
    // la Vrille (main.js : Sportive ; Teddy, 01/12/2026) : un peu plus près et plus bas, le regard plus bas ; lancée au-delà
    // de 14 m/s, le champ s'ouvre encore (jusqu'à 7 degrés de plus vers 45 m/s : la vitesse se sent ; rien qu'une matrice)
    const sport = vehicule && engin && engin.sport ? 1 : 0, ks = sport * Math.min(1, Math.max(0, (av - 14) / 31));
    // le mode sport (vehicules.js : SPORT ; engin.ms 0..1) : un peu plus bas et plus près, le champ qui s'ouvre de 3 degrés,
    // et encore de 6 lancé (de 6 à 24 m/s : kms) ; plus bas, l'image qui vibre un peu à haute vitesse
    const ms = vehicule && engin ? engin.ms || 0 : 0, kms = ms * Math.min(1, Math.max(0, (av - 6) / 18));
    // (en l'air, vehicules.js : elle recule un peu, d'autant que le saut est haut)
    const vol = vehicule && engin && engin.haut > 0 ? Math.min(3, engin.haut * 0.9) : 0;
    const dist = (vehicule ? (9.4 + 2.8 * kv + 1.8 * grand + 5.2 * car) * (1 - 0.36 * velo) * (1 - 0.12 * sport) * (1 - 0.06 * ms) + vol : 6.2 + 0.5 * kv) * this.zoom;
    const haut = (vehicule ? (4.6 + 0.8 * kv + 2.2 * grand + 1.9 * car) * (1 - 0.4 * velo) * (1 - 0.24 * sport) * (1 - 0.08 * ms) : 3.0) * (0.75 + 0.25 * this.zoom);
    const kd = pret ? lisser(dt, 2.2) : 1;
    this.dist += (dist - this.dist) * kd; this.haut += (haut - this.haut) * kd;
    this.fovPlus += ((vehicule ? 9 * kv * kv + 7 * ks * ks + 3 * ms + 6 * kms * kms : 2.5 * kv * kv) - this.fovPlus) * (pret ? lisser(dt, 1.8) : 1);

    /* -- revient derrière après un délai si on l'a tournée à la main ; sinon suit le cap */
    const delai = vehicule ? 1.6 : 2.6;
    if (!pret) { this.tMain = 99; this.tangage = 0; }
    if (this.tMain > delai) {
      const reprise = Math.min(1, (this.tMain - delai) / 1.2);
      const d = angle(h - this.yaw);
      let k;
      if (vehicule) k = v > 0.4 ? 2.1 * Math.min(1, av / 4) : v < -0.4 ? 0.5 : 0;
      else { const face = (1 + Math.cos(d)) / 2; k = 1.5 * Math.min(1, av / 3) * face * face; } // à pied, ne se retourne pas quand on revient vers elle
      if (this.recentre) { k = Math.max(k, 4); if (Math.abs(d) < 0.03) this.recentre = false; } // recentrage demandé (touche C) : franchement derrière
      this.yaw = angle(this.yaw + d * lisser(dt, k * reprise));
      this.tangage *= 1 - lisser(dt, 0.9 * reprise);
    }

    /* -- point suivi, avec de l'avance dans le sens de la marche */
    const fx = Math.sin(h), fz = Math.cos(h);
    const la = vehicule ? borne(v * 0.3, -1.2, 3.6) : borne(v * 0.22, 0, 1.2);
    const ka = pret ? lisser(dt, 2.4) : 1;
    this.ax += (fx * la - this.ax) * ka; this.az += (fz * la - this.az) * ka;
    const kc = pret ? lisser(dt, 11) : 1;
    this.cx += (x + this.ax - this.cx) * kc; this.cz += (z + this.az - this.cz) * kc; this.cy += (y - this.cy) * (pret ? lisser(dt, 6) : 1);
    let px = this.cx, pz = this.cz;
    // (ey : l'étage de ce qu'on suit ; sur la colline, au-dessus du tunnel de la Garenne, ses piédroits ne comptent pas, et
    // le relief derrière soi est la colline, pas la chaussée sous la voûte : collisions.js, relief.js)
    const ey = this.cy;
    // lancé contre un bâtiment, l'avance peut faire entrer le point suivi dans le mur : on la raccourcit (sinon la caméra
    // bute dès le départ, se colle au point et monte dans le toit)
    if (col.dedans(px, pz, ey) && !col.dedans(x, z, ey)) {
      for (let k = 0; k < 4 && col.dedans(px, pz, ey); k++) { px = x + (px - x) * 0.5; pz = z + (pz - z) * 0.5; }
      if (col.dedans(px, pz, ey)) { px = x; pz = z; }
    }

    /* -- les bâtiments : on cherche le premier obstacle entre le point suivi et la caméra */
    const yx = Math.sin(this.yaw), yz = Math.cos(this.yaw);
    let libre = this.dist + 0.6;
    const n = Math.ceil(libre / 0.45);
    for (let s = 1; s <= n; s++) {
      const dd = libre * s / n;
      if (col.dedans(px - yx * dd, pz - yz * dd, ey)) {
        const loin = libre * (s - 1) / n - 0.5;
        if (loin >= 1.6) { libre = loin; break; }
        // dos à un mur, à moins de 2 m (24/12/2026 : à 1,6 m derrière soi, la caméra entrait dans la façade) : on cherche où
        // il commence, à 10 cm près ; elle reste 35 cm devant lui, et monte d'autant (plus bas : hh)
        let e = 0; while (e < dd && !col.dedans(px - yx * (e + 0.1), pz - yz * (e + 0.1), ey)) e += 0.1;
        libre = Math.max(0.3, Math.min(1.6, e - 0.35)); break;
      }
    }
    /* -- ce qui masque sans être un bâtiment (01/01/2027, audit CPT-7 ; à pied seulement : au volant rien n'a changé) :
       un mur de jardin, un camion garé, une pile de palox entre le point suivi et la caméra (collisions.js : masque, qui
       devine sa hauteur H), ou un grand véhicule du joueur, son tracteur, son van (this.corps, main.js). Elle monte de ce qu'il faut pour voir la taille du personnage (0,9 m) par-dessus (jusqu'à
       1,6 m de plus) ; si ça ne suffit pas, ou si elle serait au-dessus de l'obstacle, elle vient devant lui, comme devant
       une façade */
    let monte = 0;
    if (!vehicule && !this.cadrage && col.masque) {
      const d0 = Math.min(this.dist, libre), m = Math.ceil(d0 / 0.25), h0 = Math.max(1.1, this.haut + this.tangage * this.dist) + (this.dist - d0) * 0.45;
      let e0 = -1, e1 = 0, H = 0;
      for (let s = 1; s <= m; s++) {
        const dd = d0 * s / m, qx = px - yx * dd, qz = pz - yz * dd, hc = this.corps ? this.corps(qx, qz, ey) : 0, hm = col.masque(qx, qz, ey), hb = hc > hm ? hc : hm;
        if (hb > 0) { if (e0 < 0) e0 = d0 * (s - 1) / m; e1 = dd; if (hb > H) H = hb; } else if (e0 >= 0) break;
      }
      if (e0 >= 0) {
        const faut = e1 < d0 - 0.01 ? 0.9 + (H - 0.9) * d0 / e1 : 99;
        if (faut <= h0 + 1.6) monte = Math.max(0, faut - h0); else libre = Math.max(0.3, Math.min(libre, e0 - 0.5));
      }
    }
    this.sur = pret ? this.sur + (monte - this.sur) * lisser(dt, monte > this.sur ? 8 : 2) : monte;
    if (!pret) this.dCol = libre;
    else this.dCol += (libre - this.dCol) * lisser(dt, libre < this.dCol ? 14 : 1.8);
    const d = Math.min(this.dist, this.dCol);
    const hh = Math.max(1.1, this.haut + this.tangage * this.dist) + (this.dist - d) * 0.45 + this.sur;

    // en descente, le relief derrière soi monte : la caméra reste au-dessus (en douceur)
    const camX = px - yx * d, camZ = pz - yz * d, sous = sol(camX, camZ, ey) + 1.3 - this.cy;
    this.plancher += (sous - this.plancher) * (pret ? lisser(dt, sous > this.plancher ? 9 : 3) : 1);
    // sous un toit (le hangar, Teddy, 26/11/2026 : « ça nous coince sous le toit ») : la caméra reste sous la charpente quand
    // elle y est, ou quand le véhicule y est (vue de dehors, sous l'avant-toit) ; elle y descend et en remonte en douceur, à
    // mesure qu'on y entre ou qu'on en sort (k : de 2,5 m dehors à 1 m dedans)
    let yc = this.cy + Math.max(hh, this.plancher);
    // (un toit qui n'est pas un rectangle, le tunnel de la Garenne : sa profondeur et sa hauteur, d'après la place ; à son
    // niveau seulement, pas sur la colline au-dessus : tunnel.js)
    for (let i = 0; i < this.toits.length; i++) {
      const T = this.toits[i];
      if (T.dedans && (x < T.x0 || x > T.x1 || z < T.z0 || z > T.z1 || y > 2)) continue;
      const dC = T.dedans ? T.dedans(camX, camZ) : Math.min(camX - T.x0, T.x1 - camX, camZ - T.z0, T.z1 - camZ), dV = T.dedans ? T.dedans(x, z) : Math.min(x - T.x0, T.x1 - x, z - T.z0, T.z1 - z);
      const k = lisse(borne((Math.max(dC, dV) + 2.5) / 3.5, 0, 1));
      if (k > 0) yc = Math.min(yc, (T.haut ? T.haut(camX, camZ) : T.y) + (1 - k) * 8);
    }
    this.pos.set(camX, yc, camZ);
    let ry = this.cy + (vehicule ? 1.8 + 1.2 * grand - 0.45 * sport : 1.6) + Math.max(0, -this.tangage) * 4;
    // (01/01/2027, audit CPT-8) à pied, la caméra rapprochée et montée (dos à un mur, à un angle) regardait au loin par-dessus
    // le personnage, sorti par le bas de l'image : le regard descend de ce qu'il faut pour que ses pieds restent dans le
    // cadre (this.cadre : à 78 % du demi-champ sous le centre au plus) ; à la distance ordinaire, rien ne change (17 degrés sur 23)
    if (!vehicule && yc > this.cy + 0.5) {
      const pieds = Math.atan2(yc - this.cy, Math.max(0.05, d)), lim = this.c.fov * 0.008727 * this.cadre; // (une part du demi-champ, en radians)
      if (pieds - Math.atan2(yc - ry, d + 3.2) > lim) ry = Math.min(ry, yc - Math.tan(pieds - lim) * (d + 3.2));
    }
    this.regard.set(px + yx * 3.2, ry, pz + yz * 3.2);
    this.pret = true;

    /* -- secousses : choc (main règle secousse), cahots du tracteur, ronron du moteur ; bruit doux, pas de hasard */
    this.tb += dt;
    if (this.secousse > 0) this.secousse = Math.max(0, this.secousse - dt * 2.2);
    let amp = this.secousse * this.secousse * 0.3;
    if (engin) amp += (engin.cahot || 0) * 0.06 + (Math.abs(engin.v) > 0.1 ? 0.004 : 0.006) + kms * kms * 0.03; // (le mode sport, lancé : ça vibre)
    const t = this.tb;
    const ox = (Math.sin(t * 31.7) + 0.6 * Math.sin(t * 17.3 + 1.3)) * amp * 0.5;
    const oy = (Math.sin(t * 27.1 + 0.7) + 0.6 * Math.sin(t * 13.9 + 2.1)) * amp * 0.5;
    this.c.position.set(this.pos.x + ox * yz, this.pos.y + oy, this.pos.z - ox * yx);
    this.c.lookAt(this.regard.x, this.regard.y + oy * 0.4, this.regard.z);

    /* -- champ de vision : main le règle selon l'écran (redimensionner), on ajoute la vitesse par-dessus */
    if (Math.abs(this.c.fov - this.fovPose) > 1e-3) this.fovBase = this.c.fov;
    const fov = this.fovBase + this.fovPlus;
    if (Math.abs(fov - this.c.fov) > 0.02) { this.c.fov = fov; this.c.updateProjectionMatrix(); }
    this.fovPose = this.c.fov;
  }
  // une scène cadrée (gestes.js : charger, décharger) : la caméra vient doucement dans l'axe c.h, autour du point (c.x, c.z) ;
  // tournée à la main, elle reste où on la met un moment
  cadrer(dt, c, col) {
    if (this.tMain > 1.5) this.yaw = angle(this.yaw + angle(c.h - this.yaw) * lisser(dt, 1.6));
    this.cadrage = true;
    this.suivre(dt, c.x, c.z, c.h, 0, false, col, null, sol(c.x, c.z, this.pret ? this.cy : undefined)); // (à l'étage où l'on était)
    this.cadrage = false;
  }
  // Dans le bureau du chai (B : lieux.bureau) : la caméra posée dans un coin suit le personnage (x, z) du regard ; au
  // portable (proche), elle passe derrière son épaule
  salle(dt, B, x, z, proche) {
    const P = proche ? B.prise : B.camera, k = this.pret ? lisser(dt, proche ? 2.2 : 3.2) : 1;
    const rx = proche ? B.portable.x : B.centre.x + (x - B.centre.x) * 0.6, rz = proche ? B.portable.z : B.centre.z + (z - B.centre.z) * 0.6;
    this.pos.x += (P.x - this.pos.x) * k; this.pos.y += (P.y - this.pos.y) * k; this.pos.z += (P.z - this.pos.z) * k;
    this.regard.x += (rx - this.regard.x) * k; this.regard.y += ((proche ? B.portable.y : B.centre.y) - this.regard.y) * k; this.regard.z += (rz - this.regard.z) * k;
    this.c.position.copy(this.pos); this.c.lookAt(this.regard);
    if (Math.abs(this.c.fov - this.fovBase) > 0.02) { this.c.fov = this.fovBase; this.c.updateProjectionMatrix(); }
    this.fovPose = this.c.fov; this.fovPlus = 0;
    this.pret = true;
  }
  // Dans les bureaux de Solumatic (solumatic.js) : la caméra suit derrière le personnage, à hauteur d'homme, sous le faux
  // plafond ; on la tourne à la main comme dehors (pincer : plus près, plus loin), elle revient derrière toute seule. Les
  // cloisons la rapprochent (murs : des boîtes [x0, z0, x1, z1] ; elle reste à 25 cm de leur face) : elle rentre vite,
  // ressort lentement, et monte un peu quand elle est tout près. Rend sa distance au personnage (de tout près, main.js ne
  // le dessine plus).
  // (plantes : [x, z, rayon] du feuillage des grandes plantes, à la hauteur de la caméra : dans un angle, elle s'arrête
  // devant au lieu d'entrer dans le feuillage et de ne plus montrer qu'un mur de feuilles ; Solumatic, 28/11/2026)
  interieur(dt, x, z, h, v, murs, plafond, portes = [], plantes = [], sol0 = 0, visee = 0) { // (visee : le regard plus bas, la maison sur un téléphone tenu debout)
    const ct = this.ctrl;
    if (ct) {
      const r = ct.cam;
      if (r.x || r.y) { this.tourner(-r.x, r.y); r.x = r.y = 0; }
      if (ct.kcam || ct.kcamY) this.tourner(-ct.kcam * 2.1 * dt, ct.kcamY * 1.1 * dt);
      if (r.zoom !== 1) { this.zoom = borne(this.zoom * r.zoom, 0.6, 1.4); r.zoom = 1; }
      if (r.recentrer) { r.recentrer = false; this.tMain = 99; this.recentre = true; }
    }
    this.tMain += dt;
    const pret = this.pret, av = Math.abs(v);
    if (!pret) { this.tMain = 99; this.tangage = 0; }
    if (this.tMain > 2.2) {
      const reprise = Math.min(1, (this.tMain - 2.2) / 1.2), d = angle(h - this.yaw), face = (1 + Math.cos(d)) / 2;
      let k = 1.7 * Math.min(1, av / 2.5) * face * face;
      if (this.recentre) { k = Math.max(k, 4); if (Math.abs(d) < 0.03) this.recentre = false; }
      this.yaw = angle(this.yaw + d * lisser(dt, k * reprise));
      this.tangage *= 1 - lisser(dt, 0.9 * reprise);
    }
    // le point suivi : la nuque, avec un peu d'avance dans le sens de la marche
    const la = borne(v * 0.16, 0, 0.6), ka = pret ? lisser(dt, 2.4) : 1;
    this.ax += (Math.sin(h) * la - this.ax) * ka; this.az += (Math.cos(h) * la - this.az) * ka;
    const kc = pret ? lisser(dt, 12) : 1;
    this.cx += (x + this.ax - this.cx) * kc; this.cz += (z + this.az - this.cz) * kc;
    const px = this.cx, pz = this.cz, yx = Math.sin(this.yaw), yz = Math.cos(this.yaw);
    // jusqu'où reculer sans entrer dans un mur (à 25 cm près) ; la première embrasure traversée (sP) : on y passe sous le
    // linteau, la caméra plus bas
    const D = 2.6 * this.zoom, m = 0.25;
    let libre = D, sP = 0;
    for (let s = 0.08; s <= D + 0.1; s += 0.08) {
      const qx = px - yx * s, qz = pz - yz * s;
      let dedans = false;
      for (let i = 0; i < murs.length; i++) { const b = murs[i]; if (qx > b[0] - m && qx < b[2] + m && qz > b[1] - m && qz < b[3] + m) { dedans = true; break; } }
      if (dedans) { libre = Math.max(0.15, s - 0.08); break; }
      // (une plante tout contre soi n'avance pas la caméra jusque dans la tête : 0,6 m au moins)
      let plante = false;
      if (s > 0.5) for (let i = 0; i < plantes.length; i++) { const p = plantes[i], ex = qx - p[0], ez = qz - p[1]; if (ex * ex + ez * ez < p[2] * p[2]) { plante = true; break; } }
      if (plante) { libre = Math.max(0.6, s - 0.08); break; }
      if (!sP) for (let i = 0; i < portes.length; i++) { const b = portes[i]; if (qx > b[0] - 0.1 && qx < b[2] + 0.1 && qz > b[1] - 0.1 && qz < b[3] + 0.1) { sP = s; break; } }
    }
    if (!pret) this.dCol = libre;
    else this.dCol += (libre - this.dCol) * lisser(dt, libre < this.dCol ? 16 : 2.2);
    const d = Math.min(D, this.dCol), el = 0.3 + this.tangage * 0.45;
    // (sol0 : le plancher où l'on est ; l'étage de la maison, la marche de son escalier : maison.js)
    let hy = Math.min(plafond - 0.3, sol0 + 1.55 + d * Math.sin(el) + (D - d) * 0.18);
    // la ligne de la nuque à la caméra passe sous le linteau (2,1 m) de l'embrasure qu'elle traverse ; la hauteur lissée
    if (sP && sP < d) hy = Math.min(hy, sol0 + 1.55 + 0.42 * d / sP);
    this.hInt = pret && this.hInt != null ? this.hInt + (hy - this.hInt) * lisser(dt, 5) : hy; hy = this.hInt;
    this.pos.set(px - yx * d * Math.cos(el), hy, pz - yz * d * Math.cos(el));
    this.regard.set(px + yx * 1.6, sol0 + 1.15 - visee - Math.max(0, -this.tangage) * 1.5 + Math.max(0, this.tangage) * 0.5, pz + yz * 1.6);
    this.c.position.copy(this.pos); this.c.lookAt(this.regard);
    const fov = this.fovBase + 6;
    if (Math.abs(this.c.fov - this.fovPose) > 1e-3) this.fovBase = this.c.fov;
    if (Math.abs(fov - this.c.fov) > 0.02) { this.c.fov = fov; this.c.updateProjectionMatrix(); }
    this.fovPose = this.c.fov; this.fovPlus = 6;
    this.pret = true;
    return d;
  }
  // Dans l'église (eglise.js) : un grand volume, sous des voûtes à 20 m. La caméra suit plus loin qu'à hauteur d'homme,
  // un peu basse, et le regard monte de lui-même vers les voûtes ; tournée vers le haut à la main (deux doigts, I et K,
  // le stick), elle lève les yeux jusqu'aux clés. Les murs et les piliers la rapprochent (murs : des boîtes) ; sous la
  // tribune, elle reste sous son plancher (sous(x, z) : la hauteur à ne pas dépasser). assis : posée près du banc, le regard
  // vers le chœur. Rend sa distance au personnage.
  nef(dt, x, z, y0, h, v, murs, sous, assis = 0) {
    const ct = this.ctrl;
    if (ct) {
      const r = ct.cam;
      if (r.x || r.y) { this.tourner(-r.x, r.y); r.x = r.y = 0; }
      if (ct.kcam || ct.kcamY) this.tourner(-ct.kcam * 2.1 * dt, ct.kcamY * 1.1 * dt);
      if (r.zoom !== 1) { this.zoom = borne(this.zoom * r.zoom, 0.6, 1.5); r.zoom = 1; }
      if (r.recentrer) { r.recentrer = false; this.tMain = 99; this.recentre = true; }
    }
    this.tMain += dt;
    const pret = this.pret, av = Math.abs(v);
    if (!pret) { this.tMain = 99; this.tangage = 0; }
    if (this.tMain > 2.4) {
      const reprise = Math.min(1, (this.tMain - 2.4) / 1.5), d = angle(h - this.yaw), face = (1 + Math.cos(d)) / 2;
      let k = 1.4 * Math.min(1, av / 2.5) * face * face;
      if (this.recentre) { k = Math.max(k, 4); if (Math.abs(d) < 0.03) this.recentre = false; }
      this.yaw = angle(this.yaw + d * lisser(dt, k * reprise));
      this.tangage *= 1 - lisser(dt, 0.6 * reprise);
    }
    const la = borne(v * 0.2, 0, 0.8), ka = pret ? lisser(dt, 2.4) : 1;
    this.ax += (Math.sin(h) * la - this.ax) * ka; this.az += (Math.cos(h) * la - this.az) * ka;
    const kc = pret ? lisser(dt, 10) : 1;
    this.cx += (x + this.ax - this.cx) * kc; this.cz += (z + this.az - this.cz) * kc;
    const px = this.cx, pz = this.cz, yx = Math.sin(this.yaw), yz = Math.cos(this.yaw);
    const D = (assis ? 2.6 : 4.3) * this.zoom, m = 0.3;
    let libre = D;
    for (let s = 0.1; s <= D + 0.1; s += 0.1) {
      const qx = px - yx * s, qz = pz - yz * s;
      let dedans = false;
      for (let i = 0; i < murs.length; i++) { const b = murs[i]; if (qx > b[0] - m && qx < b[2] + m && qz > b[1] - m && qz < b[3] + m) { dedans = true; break; } }
      if (dedans) { libre = Math.max(0.2, s - 0.1); break; }
    }
    if (!pret) this.dCol = libre;
    else this.dCol += (libre - this.dCol) * lisser(dt, libre < this.dCol ? 14 : 1.8);
    const d = Math.min(D, this.dCol), lever = Math.max(0, -this.tangage), el = 0.2 + Math.max(0, this.tangage) * 0.6 - lever * 0.35;
    let hy = y0 + (assis ? 1.35 : 1.6) + d * Math.sin(el) + (D - d) * 0.15;
    const plafond = sous(px - yx * d, pz - yz * d);
    hy = Math.min(hy, plafond - 0.35);
    this.hInt = pret && this.hInt != null ? this.hInt + (hy - this.hInt) * lisser(dt, 4) : hy; hy = this.hInt;
    this.pos.set(px - yx * d * Math.cos(el), Math.max(y0 + 0.5, hy), pz - yz * d * Math.cos(el));
    // le regard : un peu au-dessus de la tête (la nef monte), et jusqu'aux voûtes quand on lève les yeux
    const yR = y0 + 1.9 + lever * 34 - Math.max(0, this.tangage) * 1.2;
    this.regard.set(px + yx * 4.5, Math.min(yR, plafond - 0.2), pz + yz * 4.5);
    this.c.position.copy(this.pos); this.c.lookAt(this.regard);
    const fov = this.fovBase + 10;
    if (Math.abs(this.c.fov - this.fovPose) > 1e-3) this.fovBase = this.c.fov;
    if (Math.abs(fov - this.c.fov) > 0.02) { this.c.fov = fov; this.c.updateProjectionMatrix(); }
    this.fovPose = this.c.fov; this.fovPlus = 10;
    this.pret = true;
    return d;
  }
  // Sous un toit ou sous la roche (28/12/2026 : les Caves du domaine et la halle du chai) : la même que dehors, derrière le
  // personnage ou le véhicule, mais elle recule tant que o.libre(x, z) le permet (la distance au premier mur) et reste sous
  // o.plafond(x, z) ; o.large(x, z) : la place autour de lui (dans une galerie étroite, elle se rapproche). Rend son recul.
  abri(dt, ego, cap, v, vehicule, o) {
    const cam = this, ct = cam.ctrl, pret = cam.pret;
    if (ct) { const r = ct.cam; if (r.x || r.y) { cam.tourner(-r.x, r.y); r.x = r.y = 0; } if (ct.kcam || ct.kcamY) cam.tourner(-ct.kcam * 2.1 * dt, ct.kcamY * 1.1 * dt); if (r.zoom !== 1) { cam.zoom = borne(cam.zoom * r.zoom, 0.6, 1.4); r.zoom = 1; } if (r.recentrer) { r.recentrer = false; cam.tMain = 99; cam.recentre = true; } }
    cam.tMain += dt; const av = Math.abs(v), etroit = lisse(borne((o.large(ego.x, ego.z) - 1) / 2.5, 0, 1)), dist = (vehicule ? 8.4 : 3.1 + 2.2 * etroit) * cam.zoom, haut = vehicule ? 3.9 : 1.75 + 0.75 * etroit;
    if (!pret) { cam.tMain = 99; cam.tangage = 0; cam.cx = ego.x; cam.cz = ego.z; cam.cy = ego.y; cam.yaw = cap; cam.dist = dist; cam.haut = haut; cam.ax = cam.az = 0; }
    cam.dist += (dist - cam.dist) * lisser(dt, 2.2); cam.haut += (haut - cam.haut) * lisser(dt, 2.2);
    if (cam.tMain > (vehicule ? 1.4 : 2.4)) { const e = angle(cap - cam.yaw), f = (1 + Math.cos(e)) / 2; let k = vehicule ? (v > 0.4 ? 2.1 * Math.min(1, av / 4) : v < -0.4 ? 0.3 : 0) : 1.7 * Math.min(1, av / 2.6) * f * f; if (cam.recentre) { k = Math.max(k, 4); if (Math.abs(e) < 0.03) cam.recentre = false; } cam.yaw = angle(cam.yaw + e * lisser(dt, k)); cam.tangage *= 1 - lisser(dt, 0.9); }
    const kc = lisser(dt, 11), la = borne(v * 0.2, -1, vehicule ? 2 : 0.6); cam.ax += (Math.sin(cap) * la - cam.ax) * lisser(dt, 2.4); cam.az += (Math.cos(cap) * la - cam.az) * lisser(dt, 2.4);
    let px = ego.x + cam.ax, pz = ego.z + cam.az; if (o.libre(px, pz) < 0.35) { px = ego.x; pz = ego.z; } cam.cx += (px - cam.cx) * kc; cam.cz += (pz - cam.cz) * kc; cam.cy += (ego.y - cam.cy) * lisser(dt, 6);
    px = cam.cx; pz = cam.cz; const yx = Math.sin(cam.yaw), yz = Math.cos(cam.yaw), M = 0.38; let s = 0;
    while (s < cam.dist) { const d = o.libre(px - yx * s, pz - yz * s); if (d < M) break; s += Math.max(0.06, (d - M) * 0.7); }
    s = Math.min(s, cam.dist); cam.dCol = pret ? (s < cam.dCol ? s : cam.dCol + (s - cam.dCol) * lisser(dt, 2.4)) : s;
    const D = Math.max(0.05, Math.min(cam.dist, cam.dCol)), x = px - yx * D, z = pz - yz * D, h = cam.haut + cam.tangage * cam.dist + (cam.dist - D) * 0.1, plaf = o.plafond(x, z) - 0.45;
    cam.pos.set(x, cam.cy + borne(h, 0.9, Math.max(1.3, plaf)), z); cam.regard.set(px + yx * 2.6, cam.cy + (vehicule ? 1.8 : 1.45) + Math.max(0, -cam.tangage) * 3, pz + yz * 2.6); cam.pret = true;
    cam.c.position.copy(cam.pos); cam.c.lookAt(cam.regard); cam.fovPlus += (0 - cam.fovPlus) * lisser(dt, 2); if (Math.abs(cam.c.fov - cam.fovBase - cam.fovPlus) > 0.02) { cam.c.fov = cam.fovBase + cam.fovPlus; cam.c.updateProjectionMatrix(); } cam.fovPose = cam.c.fov;
    return D;
  }
  // Un plan de l'accueil (main.js : PLANS), à la fraction u de sa durée : la caméra glisse de P.de à P.a en regardant de
  // P.vise à P.viseA. Large : le sujet passe à droite du titre ; étroit : en haut de l'écran, au-dessus des boutons.
  plan(P, u, large) {
    const c = this.c, d = P.de, a = P.a, v = P.vise, w = P.viseA || v;
    c.position.set(d[0] + (a[0] - d[0]) * u, d[1] + (a[1] - d[1]) * u, d[2] + (a[2] - d[2]) * u);
    const tx = v[0] + (w[0] - v[0]) * u, ty = v[1] + (w[1] - v[1]) * u, tz = v[2] + (w[2] - v[2]) * u;
    const dx = tx - c.position.x, dz = tz - c.position.z, l = Math.hypot(dx, dz) || 1, k = l * (P.decale ?? 0.3);
    // vise à gauche du sujet (il passe à droite), ou plus bas (il monte dans le cadre)
    if (large) this.regard.set(tx + dz / l * k, ty, tz - dx / l * k); else this.regard.set(tx, ty - l * (P.decaleV ?? P.decale * 0.75), tz);
    c.lookAt(this.regard);
    this.pret = false;
  }
}
