// Le personnage à pied et les passants : déplacement (accélération et freinage doux, virages, demi-tour,
// recul contre un mur, saut de côté) ; le joueur saute et enjambe (saut.js) ; la pose est calculée par anim.js.
import * as THREE from 'three';
import { Anim } from './anim.js';
import { OS } from './perso.js';
import { sol, chaussee } from './relief.js';
// le sol (relief.js) ; les bancs d'essai le remplacent par une pente (TERRAIN.sol)
export const TERRAIN = { sol };
import { angle, versAngle, borne, mix, lisse } from './outils.js';
import { devant, planifier, enjamber, sauterPar, G, SAUT_H, REPLI, H_PAS, CONTRE } from './saut.js';

const SAUT = 0.55; // durée d'un saut de côté (s)
const ECRASE = 2.6, RELEVE = 0.45; // mode WTF : aplati (s), dont le temps de se regonfler
const RECEP = 0.3; // la réception d'un saut (s) : on plie les genoux, on se relève

/* ---------------------------------------------------------------- personnage à pied */
export class Pieton {
  constructor(modele) {
    this.m = modele; this.pos = new THREE.Vector3(); this.h = 0; this.v = 0;
    this.r = 0.34; this.assis = false;
    // propriétés que le jeu peut régler
    this.regard = null;      // point du monde {x, y, z} à regarder (la tête et le buste suivent), ou null
    this.telephone = false;  // vrai : sort son téléphone et le regarde
    this.volant = null;      // au volant : angle de braquage (rad, positif à gauche) ; null : déduit du mouvement du tracteur
    this.salut = false;      // vrai : quelqu'un à saluer (un signe de la main chaque fois que ça devient vrai)
    this.poste = null;       // au volant du van : son poste de conduite (assise, plancher, volant) ; null : le tracteur
    this.creux = 0;          // au volant d'une voiture : de combien on s'enfonce dans le siège (caler)
    this.service = null;     // en train de servir un verre : { t, duree, cible } (main.js)
    this.transition = null;  // monter dans un véhicule, en descendre : 0 debout, 1 au volant (gestes.js) ; null sinon
    this.porte = null;       // la pile de cartons qu'on porte (un groupe enfant du personnage, gestes.js), ou null
    this.saisir = null;      // la main gauche sur une poignée : { x, y, z, w } (gestes.js, anim.js), ou null
    this.outil = null;       // un outil tenu des deux mains : { d, g } où vont les mains (parvis.js, anim.js), ou null
    this.clavier = false;    // assis au portable du bureau du chai : les mains sur le clavier
    this.verre = 0;          // un verre à la main : secondes qui restent ; tVerre : depuis quand on l'a
    this.tVerre = 0; this.aServir = false; this.servi = -1e9;
    // état du mouvement (lu par l'animation)
    this.hv = 0; this.vr = 0; this.om = 0; this.acc = 0;
    this.choc = 0; this.saut = 0; this.sautT = 0; this.sx = 0; this.sz = 0; this.atterri = 0;
    this.conduite = false; this.maj = false; this.salutAvant = false;
    // ce que les autres modules posent sur un personnage (anim.js les lit à chaque image) : tous déclarés ici, dans cet
    // ordre, pour que tous les personnages aient la même forme. Une propriété ajoutée plus tard donne une autre forme à
    // l'objet ; au-delà de quatre formes, V8 lit chaque nombre à virgule par un accès générique, qui le met en boîte : des
    // dizaines de Ko jetés par image (mesuré le 28/11/2026 : sept formes de personnages, treize d'Anim)
    this.parle = false;      // au casque, au téléphone (vrai, ou de 0 à 1 : anim.js, vivre et poseClavier)
    this.fume = false;       // une cigarette (anim.js : poseFume rend bout, bouffee, bouche)
    this.bout = null; this.bouffee = false; this.bouche = null;
    this.clavierZ = null;    // le clavier à tant de mètres devant soi (anim.js : poseClavier)
    this.siege = 0; this.y0 = 0; // assis : la hauteur du siège, celle du sol dessous (anim.js : poseAssise)
    this.passager = false;   // assis dans un véhicule sans le conduire (un passager du car : autocar.js)
    this.jeu = null;         // un enfant qui joue (ecole.js)
    this.velo = null;        // à vélo (velos.js)
    this.caresse = null;     // à genoux devant le chien (gestes.js)
    this.caresseBras = false; // le chat qu'on tient dans les bras, qu'on caresse arrêté (main.js, anim.js)
    this.danse = null;       // danser (portes.js, main.js : le joueur) : { s, b, a, d, sc, sp, k } (anim.js : poseDanse)
    this.table = null;       // assis à une table : { h, tM, uM } (anim.js : poseTable ; portes.js)
    this.surBanc = false;    // le figurant assis sur le banc de la place (main.js : le jour seulement ; ceux de la terrasse, les heures du bar)
    this.appuis = null;      // monter, descendre, temps par temps (gestes.js)
    this.baisse = undefined; // se baisser pour passer en montant (gestes.js)
    this.etq = null; this.servable = false; this.surServi = null; // (main.js, restaurateurs.js, verres.js)
    this.pente = 0; this.penteV = 0; this.tPente = Math.random() * 0.25; // la pente devant soi (sync ; anim.js)
    this.pousser = null;     // ce qui repousse le personnage après ses collisions, avant qu'on le dessine (main.js : le joueur, hors des véhicules et des voitures)
    // sauter et enjamber (saut.js : le joueur seul, main.js règle sauteur ; les passants n'y touchent jamais)
    this.sauteur = false;    // il saute (bondir) et enjambe ce qui est bas (en avançant contre)
    this.air = 0;            // les pieds au-dessus du sol (m) : le corps monte d'autant (sync) ; pos.y reste le sol
    this.vy = 0; this.yAbs = 0; this.enVol = false; this.tVol = 0; this.vxA = 0; this.vzA = 0; // en l'air : vitesses, hauteur des pieds
    this.bondT = 0; this.bondD = 0; // l'impulsion (on se ramasse) : ce qui en reste, sa durée
    this.recep = 0; this.recepK = 0; // la réception : ce qui en reste (s), sa force (0 à 1)
    this.franch = null; this.franchA = null; this.contre = 0; // un franchissement (saut.js : planifier) ; ses appuis ; contre un obstacle bas depuis (s)
    this.evtPas = 0; this.evtV = 0; // un pied qui se pose au saut ou à l'enjambée (main.js : le bruit), sa force
    this.ramasse = 0; this.envol = 0; this.wBond = 0; this.bondBras = 0; this.repli = 0; this.ecart = 0; // (anim.js : poseBond)
    this.gene = null;        // (x, z) : quelqu'un là où l'on passerait (main.js : le chat sur le muret, le chien)
    // les rencontres (rencontres.js, 27/12/2026) : où regarder quand rien d'autre ne le dit (regard l'emporte), un geste
    // joué une fois (anim.js : GESTE ; gesteT, depuis quand), ce qu'on tient d'une main (anim.js : TIENT), sa fiche
    this.oeil = null; this.geste = 0; this.gesteT = 0; this.tient = 0; this.rc = null;
    this.anim = new Anim(modele);
  }
  // (y : la hauteur d'où l'on vient, pour l'étage au-dessus du tunnel de la Garenne ; sans elle, la route)
  placer(x, z, h, y = 0) { this.pos.set(x, y, z); this.h = h; this.hv = h; this.v = 0; this.vr = 0; this.sautT = 0; this.saut = 0; this.choc = 0; this.poser(); this.sync(0); }
  // de retour au sol, sans saut ni franchissement en cours (placé, monté dans un véhicule, un geste qui commence)
  poser() {
    this.air = 0; this.vy = 0; this.enVol = false; this.tVol = 0; this.bondT = 0; this.recep = 0; this.contre = 0;
    if (this.franch) this.appuis = null;
    this.franch = null; this.ramasse = 0; this.envol = 0; this.wBond = 0; this.bondBras = 0;
  }
  // Sauter (le joueur : main.js, qui vérifie qu'on a les mains libres) ; rend vrai s'il saute. Jamais en l'air (pas de
  // double saut), ni pendant un franchissement, un saut de côté, le début d'une réception. Un obstacle bas tout proche
  // devant soi (en courant, jusqu'à 2 m) : on passe par-dessus (saut.js) ; sinon, un saut sur place, ou dans l'élan.
  bondir(col) {
    if (!this.sauteur || this.assis || this.enVol || this.franch || this.bondT > 0 || this.sautT > 0 || this.recep > RECEP * 0.6) return false;
    if (!this.franchA) this.franchA = new Float64Array(21);
    const v = Math.max(0, this.v), ux = Math.sin(this.h), uz = Math.cos(this.h);
    const b = devant(col, this.pos.x, this.pos.z, this.pos.y, ux, uz, 0.3 + 0.3 * v, this.r);
    const pl = b && !this.porte && planifier(this, col, TERRAIN.sol, b, 'saute', ux, uz, v);
    if (pl) { this.franch = pl; this.contre = 0; return true; }
    this.bondD = this.bondT = v > 3 ? 0.06 : 0.12;
    this.vxA = ux * v; this.vzA = uz * v;
    return true;
  }
  // en l'air : l'élan gardé (un peu de conduite au manche), la pesanteur ; rend vrai à la réception
  voler(dt, dx, dz, force, courir) {
    if (this.bondT > 0) {
      // l'impulsion : on se ramasse, les bras en arrière ; en courant, on ne s'arrête pas
      this.bondT -= dt;
      const u = 1 - Math.max(0, this.bondT) / this.bondD;
      this.ramasse = 0.55 * lisse(u); this.wBond = Math.max(this.wBond, lisse(u * 2)); this.bondBras = -lisse(u); this.envol = 0; this.repli = REPLI; this.ecart = 0;
      this.pos.x += this.vxA * dt; this.pos.z += this.vzA * dt;
      if (this.bondT > 0) return false;
      // on décolle : plus haut en courant
      const vh = Math.hypot(this.vxA, this.vzA);
      this.vy = Math.sqrt(2 * G * (SAUT_H + 0.08 * Math.min(1, vh / 5.6)));
      this.enVol = true; this.tVol = 0; this.yAbs = this.pos.y; this.ecart = Math.min(1, vh / 4);
      return false;
    }
    this.tVol += dt;
    // un peu de conduite en l'air (3 m/s² au plus), vers où pousse le manche ; on se tourne lentement
    if (force > 0.08) {
      const cible = Math.max(Math.hypot(this.vxA, this.vzA), courir || force > 0.82 ? 2.5 : 1.3 * force);
      const ex = dx * cible - this.vxA, ez = dz * cible - this.vzA, l = Math.hypot(ex, ez), a = Math.min(l, 3 * dt);
      if (l > 1e-6) { this.vxA += ex / l * a; this.vzA += ez / l * a; }
      this.h = versAngle(this.h, Math.atan2(dx, dz), 3 * dt);
    }
    this.pos.x += this.vxA * dt; this.pos.z += this.vzA * dt;
    this.vy -= G * dt; this.yAbs += this.vy * dt;
    const sol = TERRAIN.sol(this.pos.x, this.pos.z, this.pos.y);
    this.air = Math.max(0, this.yAbs - sol);
    // les jambes : repliées en montant, tendues en redescendant vers le sol ; les bras en avant
    this.ramasse = 0.55 * (1 - lisse(this.tVol / 0.1)); this.wBond = 1;
    this.envol = Math.min(lisse(this.tVol / 0.14), this.vy > 0 ? 1 : lisse(this.air / 0.32));
    this.bondBras = 1 - 0.6 * lisse(-this.vy / 3);
    if (this.air > 0 || this.vy > 0) { if (this.tVol < 3) return false; } // (au-delà de 3 s : posé, quoi qu'il arrive)
    this.atterrir(Math.hypot(this.vxA, this.vzA));
    return true;
  }
  // la réception : les genoux plient d'autant plus qu'on tombe vite ; un bruit de pas ; on repart dans l'élan
  atterrir(vh) {
    this.recepK = borne(-this.vy / 6.5, 0.3, 1) * (vh > 3 ? 0.7 : 1);
    this.recep = vh > 3 ? RECEP * 0.7 : RECEP;
    this.enVol = false; this.air = 0; this.vy = 0; this.envol = 0;
    this.evtPas++; this.evtV = 2.5 + 3 * this.recepK;
    if (vh > 0.3) { const a = Math.atan2(this.vxA, this.vzA); if (Math.abs(angle(a - this.h)) < 1.2) this.h = a; }
    this.v = vh * 0.85;
  }
  // un franchissement en cours (saut.js), image par image
  franchir(dt, col, t) {
    const pl = this.franch, px = this.pos.x, pz = this.pos.z, h0 = this.h, enj = pl.mode === 'enjambe';
    const fini = enj ? enjamber(this, pl, dt, TERRAIN.sol) : sauterPar(this, pl, dt, TERRAIN.sol);
    // bousculé (un véhicule : main.js, pousser) : on s'arrête net, les collisions ordinaires nous sortent de l'obstacle
    if (this.pousser) {
      const ax = this.pos.x, az = this.pos.z;
      this.pousser(this, dt);
      if (Math.abs(this.pos.x - ax) + Math.abs(this.pos.z - az) > 0.01) { this.poser(); col.resoudre(this.pos, this.r, false, this.pos.y); }
    }
    if (this.franch && fini) {
      this.franch = null;
      this.appuis = null;
      if (enj) { this.air = 0; this.v = 0; this.anim.tLisse = 0.25; } // (la pose debout reprend, les pieds sous le corps : anim.js)
      else { this.vxA = pl.nx * pl.D / pl.T; this.vzA = pl.nz * pl.D / pl.T; this.atterrir(pl.D / pl.T); }
    }
    if (dt > 0) {
      const vr = enj ? 0 : ((this.pos.x - px) * Math.sin(this.h) + (this.pos.z - pz) * Math.cos(this.h)) / dt;
      this.acc = 0; this.vr = vr; this.om = angle(this.h - h0) / dt;
    }
    this.hv = this.h; this.maj = true;
    this.sync(dt, t);
  }
  // avancer contre un obstacle bas (le manche vers lui, de face) : on l'enjambe (saut.js) ; dx, dz : où l'on va
  enjamberContre(dt, dx, dz, force, col) {
    if (force < 0.35 || this.choc > 0 || this.recep > 0) { this.contre = 0; return; }
    const b = devant(col, this.pos.x, this.pos.z, this.pos.y, dx, dz, 0.06, this.r);
    if (!b) { this.contre = 0; return; }
    this.contre += dt;
    const lance = this.vr > 3 || this.v > 3;
    if (this.contre < (lance ? 0.06 : CONTRE)) return;
    if (!this.franchA) this.franchA = new Float64Array(21);
    // (jusqu'à H_PAS, l'enjambée ; plus haut, le saut appuyé, les mains sur le dessus : saut.js)
    const pl = b.h <= H_PAS ? planifier(this, col, TERRAIN.sol, b, 'enjambe', dx, dz) : planifier(this, col, TERRAIN.sol, b, 'saute', dx, dz, 0, true);
    this.contre = 0;
    if (pl) this.franch = pl;
  }
  // un signe de la main (pas plus d'un toutes les 6 s)
  saluer() { const a = this.anim; if (a.tSalut <= 0) { a.salut = 1.9; a.tSalut = 6; } }
  // saut de côté dans la direction (dx, dz)
  sauter(dx, dz) {
    if (this.sautT > 0 || this.assis || this.franch || this.enVol || this.bondT > 0) return;
    const l = Math.hypot(dx, dz) || 1;
    this.sautT = SAUT; this.sx = dx / l; this.sz = dz / l;
  }
  // dx, dz : direction voulue dans le monde (normée), force 0..1 ; vitesse : vitesse voulue imposée (passants)
  update(dt, dx, dz, force, courir, col, t, vitesse) {
    if (this.franch) { this.franchir(dt, col, t); return; }
    const px = this.pos.x, pz = this.pos.z, h0 = this.h;
    if (this.choc > 0) this.choc = Math.max(0, this.choc - dt / 0.5);
    if (this.atterri > 0) this.atterri = Math.max(0, this.atterri - dt);
    const enAir = this.bondT > 0 || this.enVol;
    if (this.recep > 0) {
      // la réception : on se relève ; la pose du saut s'efface sur la seconde moitié
      this.recep = Math.max(0, this.recep - dt);
      const r = 1 - this.recep / RECEP;
      this.ramasse = this.recepK * 0.75 * (r < 0.25 ? lisse(r / 0.25) : 1 - lisse((r - 0.25) / 0.75));
      this.wBond = this.recep > 0 ? Math.min(1, 2 * this.recep / RECEP) : 0; this.bondBras = 0.25; this.envol = 0;
    } else if (!enAir) this.wBond = 0;
    if (enAir) this.voler(dt, dx, dz, force, courir);
    else if (this.sautT > 0) {
      // en l'air : élan de côté, petite parabole, le corps se tourne vers le saut
      this.sautT -= dt;
      const u = 1 - Math.max(0, this.sautT) / SAUT;
      // (la hauteur du saut : anim.js, d'après saut ; pos.y reste celle du sol, l'étage où l'on est : sync)
      this.pos.x += this.sx * 4.4 * dt; this.pos.z += this.sz * 4.4 * dt;
      this.saut = u;
      this.h = versAngle(this.h, Math.atan2(this.sx, this.sz), 14 * dt);
      if (this.sautT <= 0) { this.saut = 0; this.atterri = 0.28; this.v = 2.4; }
    } else {
      let cible = 0;
      if (force > 0.08 && this.choc < 0.5) {
        cible = vitesse ?? (courir || force > 0.82 ? 5.6 : 1.3 + 2.6 * force);
        const voulu = Math.atan2(dx, dz), ecart = Math.abs(angle(voulu - this.h));
        // on tourne vite à l'arrêt (demi-tour sur place), moins vite lancé
        // (en marchant, on tourne un peu moins sec : un demi-tour prend un instant, pas une image)
        const vif = this.v < 0.6 ? 10 : this.v < 1.5 ? 7.5 : Math.max(5.5, 10 - (this.v - 1.5) * 1.1);
        this.h = versAngle(this.h, voulu, vif * dt);
        // on ralentit pour un virage serré, on freine pour un demi-tour
        if (ecart > 0.6) cible *= Math.max(0.08, Math.cos(Math.min(1.5, (ecart - 0.6) * 1.1)));
      }
      if (this.recep > 0) cible *= 1 - 0.5 * this.recepK * this.recep / RECEP; // (à la réception, on repart moins vite)
      // accélération et freinage doux (m/s²)
      const dv = cible - this.v, a = dv > 0 ? (this.v < 1.5 ? 9 : 6.5) : 11;
      this.v += borne(dv * Math.min(1, dt * 8), -a * dt, a * dt);
      if (Math.abs(this.v) > 0.003) { this.pos.x += Math.sin(this.h) * this.v * dt; this.pos.z += Math.cos(this.h) * this.v * dt; }
    }
    // collisions (à l'étage où l'on est : pos.y, celle de l'image d'avant) ; lancé contre un mur, on recule d'un pas
    let nx = 0, nz = 0, touche = false;
    if (col.resoudre(this.pos, this.r, false, this.pos.y)) { touche = true; nx += col.nx; nz += col.nz; }
    if (col.rangs(this.pos, this.r, true)) { touche = true; nx += col.nx; nz += col.nz; }
    // (lancé : la vitesse à laquelle on allait vraiment, à l'image d'avant. Avec la vitesse voulue, qui remonte même
    // bloqué, on reculait contre le mur toutes les 0,6 s tant qu'on poussait le manche : le personnage tressautait sur
    // place ; Teddy, 09/12/2026 : « le personnage qui tremble quand on court »)
    // (en l'air : la vitesse qui entrait dans le mur est perdue ; contre un obstacle bas, on passe par-dessus s'il reste
    // assez d'élan, saut.js)
    if (touche && this.enVol) {
      const n = Math.hypot(nx, nz) || 1, ax = this.vxA, az = this.vzA, vh = Math.hypot(ax, az), vn = (ax * nx + az * nz) / n;
      if (vn < 0) { this.vxA -= vn * nx / n; this.vzA -= vn * nz / n; }
      const ux = vh > 0.3 ? ax / vh : Math.sin(this.h), uz = vh > 0.3 ? az / vh : Math.cos(this.h);
      const b = this.porte || this.vy < -1.5 ? null : devant(col, this.pos.x, this.pos.z, this.pos.y, ux, uz, 0.08, this.r);
      const pl = b && planifier(this, col, TERRAIN.sol, b, 'saute', ux, uz, Math.max(1.5, vh));
      if (pl) { this.franch = pl; this.enVol = false; }
    } else if (this.sauteur && !enAir && this.sautT <= 0) this.enjamberContre(dt, dx, dz, force, col);
    if (touche && this.choc === 0 && this.sautT <= 0 && !enAir && !this.franch && this.v > 2.4 && this.vr > 2.4) {
      const n = Math.hypot(nx, nz) || 1;
      if ((Math.sin(this.h) * nx + Math.cos(this.h) * nz) / n < -0.55 && !(this.sauteur && devant(col, this.pos.x, this.pos.z, this.pos.y, Math.sin(this.h), Math.cos(this.h), 0.06, this.r))) { this.choc = 1; this.v = -1.1; }
    }
    // Ce qui bouge et repousse (le joueur : les véhicules, la remorque, les voitures, les vélos, les cars ; main.js),
    // avant la vitesse réelle et le dessin. Repoussé après coup, le personnage était dessiné là où il voulait aller, dans
    // la voiture, et courait sur place sans avancer (sa vitesse réelle ne voyait pas la poussée) ; aux images
    // irrégulières, il tremblait de 4 à 5 pixels d'une image à l'autre.
    if (this.pousser) this.pousser(this, dt);
    // vitesse réelle (bloqué contre un mur, on ne marche pas sur place), rotation, accélération
    if (dt > 0) {
      const vr = ((this.pos.x - px) * Math.sin(this.h) + (this.pos.z - pz) * Math.cos(this.h)) / dt;
      this.acc += ((vr - this.vr) / dt - this.acc) * Math.min(1, dt * 6);
      this.vr = vr;
      this.om = angle(this.h - h0) / dt;
    }
    this.hv = this.h; this.maj = true;
    this.sync(dt, t);
  }
  sync(dt, t = 0) {
    const g = this.m.groupe;
    if (this.salut && !this.salutAvant) this.saluer();
    this.salutAvant = this.salut;
    if (!this.assis) {
      if (!this.maj) {
        // sans update (clients devant leur commerce) : le corps se tourne vers h en quelques pas
        const h0 = this.hv;
        this.hv = dt > 0 ? versAngle(this.hv, this.h, 4.5 * dt) : this.h;
        this.om = dt > 0 ? angle(this.hv - h0) / dt : 0;
        this.vr = 0;
      }
      // les pieds sur le sol (relief.js : la colline du château ; au-dessus du tunnel de la Garenne, l'étage où l'on était)
      const y0 = this.pos.y;
      this.pos.y = TERRAIN.sol(this.pos.x, this.pos.z, y0);
      // la pente devant soi (anim.js : les pieds la suivent), relevée quatre fois par seconde et lissée
      if (dt === 0 || (this.tPente -= dt) <= 0) {
        this.tPente = 0.25;
        const sx = Math.sin(this.hv) * 0.45, sz = Math.cos(this.hv) * 0.45;
        const pv = (TERRAIN.sol(this.pos.x + sx, this.pos.z + sz, y0) - TERRAIN.sol(this.pos.x - sx, this.pos.z - sz, y0)) / 0.9;
        this.penteV = pv < -0.6 ? -0.6 : pv > 0.6 ? 0.6 : pv;
      }
      this.pente += (this.penteV - this.pente) * (dt === 0 ? 1 : Math.min(1, dt * 6));
      g.position.copy(this.pos); g.rotation.y = this.hv;
      if (this.air > 0) g.position.y += this.air; // (en l'air : sauter, enjamber ; saut.js)
    }
    this.maj = false;
    this.conduite = this.assis && !this.passager && !!g.parent && !g.parent.isScene;
    this.anim.poser(dt, this, t);
  }
  // Assis au volant d'une voiture (son poste a un plafond), à sa place : on mesure la tête (chapeau compris) dans la pose
  // de conduite, et l'on s'enfonce dans le siège de ce qu'il faut pour qu'elle passe sous le toit, avec une marge pour
  // les mouvements de tête (anim.js : creux). Les grands s'enfoncent, les petits non.
  caler(t = 0) {
    const P = this.poste, tr = this.transition;
    this.creux = 0;
    if (!P || !P.plafond) return;
    this.transition = null; this.sync(0, t);
    const m = this.m, mesh = m.maillage, g = m.groupe, pos = mesh.geometry.attributes.position;
    g.parent.updateWorldMatrix(true, false); g.updateMatrixWorld(true);
    INV.copy(g.parent.matrixWorld).invert();
    let ex = -1;
    for (const i of sommetsTete(m)) {
      VT.fromBufferAttribute(pos, i); mesh.applyBoneTransform(i, VT); VT.applyMatrix4(mesh.matrixWorld).applyMatrix4(INV);
      ex = Math.max(ex, VT.y - P.plafond(VT.z));
    }
    this.creux = borne(ex + 0.035, 0, 0.25);
    this.transition = tr; this.sync(0, t);
  }
}
const INV = new THREE.Matrix4(), VT = new THREE.Vector3();
// les sommets portés par l'os de la tête (tête, cheveux, couvre-chef), une fois par personnage
function sommetsTete(m) {
  if (m.sommetsTete) return m.sommetsTete;
  const g = m.maillage.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, l = [];
  for (let i = 0; i < si.count; i++) if ((si.getX(i) === OS.tete && sw.getX(i) > 0.5) || (si.getY(i) === OS.tete && sw.getY(i) > 0.5)) l.push(i);
  return (m.sommetsTete = l);
}

/* ---------------------------------------------------------------- passants */
// Le passage d'un porteur (gestes.js : décharger chez un client, charger au chai), du véhicule à l'endroit où l'on pose les
// cartons : un passant qui s'y trouve s'écarte, celui qui arrive attend au bord et le regarde passer (26/12/2026 : ils
// restaient plantés sur la place des cartons, ou traversaient le porteur). qui : le geste qui l'occupe.
export const PASSAGE = { qui: null, x0: 0, z0: 0, x1: 0, z1: 0, y: 0, nx: 0, nz: 0, j: null };
const PASSAGE_L = 1.2; // m, de chaque côté
// la distance au passage ; nx, nz : la direction qui en éloigne
export function auPassage(pos) {
  const G = PASSAGE;
  if (!G.qui || Math.abs(pos.y - G.y) > 2) return 1e9;
  const ex = G.x1 - G.x0, ez = G.z1 - G.z0, l2 = ex * ex + ez * ez || 1, t = borne(((pos.x - G.x0) * ex + (pos.z - G.z0) * ez) / l2, 0, 1);
  let dx = pos.x - G.x0 - ex * t, dz = pos.z - G.z0 - ez * t; const d = Math.hypot(dx, dz);
  if (d < 0.05) { const l = Math.sqrt(l2); dx = ez / l; dz = -ex / l; G.nx = dx; G.nz = dz; } else { G.nx = dx / d; G.nz = dz / d; }
  return d;
}
// L'écartement entre passants (01/01/2027, audit CPT-3 : ils suivaient leurs lignes sans se voir et se traversaient sur les
// trottoirs, une à deux fois par demi-heure et par quartier). Tous les passants (ceux du bourg, les habitants, les
// touristes, les Varennes : tout ce qui est un Passant) sont dans PASSANTS ; celui qui marche vers sa cible regarde dix
// fois par seconde le plus proche devant lui à moins de R_ECART (ou tout contre lui), et fait un pas de côté en marchant
// (gx, gz : ajoutés à sa direction comme ex, ez de rencontres.js, donc tenus par ses collisions : jamais dans un mur) ;
// derrière quelqu'un qui va dans le même sens, il ralentit (glent). Face à face, chacun prend sa droite. Du côté où le
// sol descend (le bord d'un trottoir) ou devient chaussée (roule), pas d'écart : personne n'y descend pour croiser. Rien d'alloué ; le
// coût : un tour de PASSANTS (deux comparaisons chacun) par marcheur et par dixième de seconde.
const PASSANTS = [], R_ECART = 1.3;
// là où l'on roule : la départementale (sa chaussée au ras des trottoirs du bourg) et les chaussées d'enrobé (relief.js)
const roule = (x, z, y) => (z > 6.5 && z < 13.5 && x > -262 && x < 395) || chaussee(x, z, y) === 'asphalte';
export const ECART = { actif: true, bord: true, debloque: true, n: 0, nD: 0 }; // (les bancs : actif faux, ou bord faux (on descend sur la chaussée), remet un défaut ; n : les pas de côté décidés)
export class Passant {
  constructor(modele, zone, rnd) {
    this.p = new Pieton(modele); this.zone = zone; this.rnd = rnd;
    this.cible = { x: 0, z: 0 }; this.attente = rnd() * 3; this.fuite = 0; this.bulle = 0;
    // chacun son pas : flâneur, pressé
    this.allure = rnd() < 0.15 ? 1.9 + rnd() * 0.4 : 0.9 + rnd() * 0.65;
    if (modele.aine) this.allure = Math.min(this.allure * 0.62, 0.95); // les aînés, à petits pas (perso.js)
    this.vu = new THREE.Vector3(); this.tVu = 0; this.ux = 0; this.uz = 1; this.dx = NaN; this.dz = 0; this.fx = 0; this.fz = 0;
    this.ecrase = 0; // mode WTF : aplati par un véhicule, secondes qui restent avant d'être tout à fait relevé
    // les rencontres (rencontres.js) : on s'écarte de qui vient en face sur le trottoir (ex, ez : de côté), on ralentit (lent)
    this.ex = 0; this.ez = 0; this.lent = 1;
    this.gx = 0; this.gz = 0; this.glent = 1; this.no = PASSANTS.length; this.tG = (this.no % 6) / 60; // (l'écartement entre passants : plus haut)
    PASSANTS.push(this);
    // (01/01/2027) celui qui marche vers sa cible sans avancer (un meuble, un chalet, le manège posés depuis dans sa zone :
    // il restait contre l'obstacle, parfois toute la journée) s'en choisit une autre au bout de deux secondes
    this.bx = 0; this.bz = 0; this.tB = 0; this.nB = 0;
    this.tGare = 0; this.tBord = 0; // (le passage d'un porteur : PASSAGE)
    this.cri = null; // son étiquette « Hé ! » (main.js)
    // ses heures dehors (main.js : le bourg dort la nuit ; minutes du jour), présent ou rentré ; fin : un conducteur qui nous
    // a laissé sa voiture s'en va pour de bon, passé cette heure (secondes du jeu), une fois hors de la vue
    this.present = true; this.h0 = 0; this.h1 = 1440; this.fin = 0;
    this.nouvelleCible();
    this.p.placer(this.cible.x, this.cible.z, rnd() * 6.28);
    this.nouvelleCible();
  }
  // qui est devant, tout près ? (l'écartement entre passants, plus haut) : pose gx, gz (le pas de côté) et glent
  ecartement() {
    const p = this.p, x = p.pos.x, z = p.pos.z, y = p.pos.y, ux = Math.sin(p.h), uz = Math.cos(p.h);
    let qui = null, bd = R_ECART;
    this.gx = this.gz = 0; this.glent = 1;
    if (!ECART.actif) return;
    for (let i = 0; i < PASSANTS.length; i++) {
      const q = PASSANTS[i], o = q.p.pos, ex = o.x - x;
      if (ex > bd || ex < -bd) continue;
      const ez = o.z - z;
      if (ez > bd || ez < -bd || q === this) continue;
      const g = q.p.m.groupe;
      if (!g.visible || !g.parent || q.p.assis || q.ecrase > 0 || !q.present || Math.abs(o.y - y) > 1) continue;
      const d = Math.hypot(ex, ez);
      if (d >= bd || (d > 0.5 && ex * ux + ez * uz < 0.2 * d)) continue; // (devant soi, ou tout contre)
      bd = d; qui = q;
    }
    if (!qui) return;
    const o = qui.p.pos, ex = o.x - x, ez = o.z - z, cote = ez * ux - ex * uz, devant = ex * ux + ez * uz; // (cote > 0 : il est à droite)
    const face = ux * Math.sin(qui.p.h) + uz * Math.cos(qui.p.h), marche = Math.abs(qui.p.v) > 0.2;
    // de quel côté : à l'opposé de lui ; dans l'axe, face à face chacun sa droite, sinon l'un à droite et l'autre à gauche
    const s = cote > 0.08 ? -1 : cote < -0.08 ? 1 : marche && face < -0.3 ? 1 : this.no < qui.no ? 1 : -1, rx = -uz * s, rz = ux * s;
    if (!ECART.bord || (TERRAIN.sol(x + rx * 0.7, z + rz * 0.7, y + 0.5) >= y - 0.05 && (!roule(x + rx * 0.7, z + rz * 0.7, y) || roule(x, z, y)))) { const k = 0.25 + 0.6 * (1 - bd / R_ECART); this.gx = rx * k; this.gz = rz * k; ECART.n++; }
    // derrière quelqu'un qui va dans le même sens : on ne lui marche pas sur les talons
    if (marche && face > 0.3 && devant > 0 && bd < 0.9) this.glent = Math.max(0.4, bd / 0.9);
  }
  nouvelleCible() {
    const z = this.zone, r = this.rnd;
    this.cible.x = z.x0 + r() * (z.x1 - z.x0); this.cible.z = z.z0 + r() * (z.z1 - z.z0);
  }
  // Mode WTF : un véhicule lui roule dessus. Il s'aplatit comme une crêpe, reste par terre, puis se regonfle d'un coup,
  // avec un rebond (un gag de dessin animé : personne n'est blessé). Rend faux s'il l'est déjà.
  ecraser() {
    if (this.ecrase > 0) return false;
    this.ecrase = ECRASE; this.fuite = 0; this.p.sautT = 0;
    return true;
  }
  // danger : véhicule {x, z, v} (h facultatif : son cap ; wtf : mode WTF, il ne s'écarte pas) ; renvoie true quand le
  // passant vient de crier, 'releve' quand il se relève après avoir été aplati
  update(dt, danger, col, t) {
    const p = this.p;
    let dx = 0, dz = 0, f = 0, cri = false, vit;
    this.bulle = Math.max(0, this.bulle - dt);
    if (this.ecrase > 0) {
      this.ecrase -= dt;
      const g = p.m.groupe, E = p.m.echelle, u = ECRASE - this.ecrase;
      let sy = 0.1, sxz = 1.5;
      if (u < 0.06) { sy = mix(1, 0.1, u / 0.06); sxz = mix(1, 1.5, u / 0.06); }
      else if (this.ecrase < RELEVE) {
        const r = 1 - Math.max(0, this.ecrase) / RELEVE, k = Math.min(1, r * 1.6), b = Math.sin(Math.PI * r);
        sy = 0.1 + 0.9 * k + 0.28 * b; sxz = 1.5 - 0.5 * k - 0.1 * b;
      }
      g.scale.set(E * sxz, E * sy, E * sxz);
      p.update(dt, 0, 0, 0, false, col, t);
      if (this.ecrase > 0) return false;
      g.scale.setScalar(E);
      // relevé : il s'en va en râlant, à l'écart de celui qui l'a aplati
      if (danger) { const ex = p.pos.x - danger.x, ez = p.pos.z - danger.z, l = Math.hypot(ex, ez) || 1; this.fx = ex / l; this.fz = ez / l; this.fuite = 1.4; }
      this.bulle = 4;
      return 'releve';
    }
    if (danger) {
      // direction du véhicule : son cap s'il est donné, sinon son dernier déplacement
      if (danger.h !== undefined) { const s = danger.v < 0 ? -1 : 1; this.ux = Math.sin(danger.h) * s; this.uz = Math.cos(danger.h) * s; }
      else if (!Number.isNaN(this.dx)) {
        const mx = danger.x - this.dx, mz = danger.z - this.dz, l = Math.hypot(mx, mz);
        if (l > 1e-3) { this.ux = mx / l; this.uz = mz / l; }
      }
      this.dx = danger.x; this.dz = danger.z;
      const ex = p.pos.x - danger.x, ez = p.pos.z - danger.z, d = Math.hypot(ex, ez);
      // Mode WTF : il essaie toujours de s'écarter, mais réagit plus tard (on peut l'attraper) ; le nez dans son téléphone,
      // il ne voit rien venir
      const wtf = danger.wtf, distrait = wtf && (p.telephone || p.anim.wTel > 0.5);
      if (distrait) {
        if (Math.abs(danger.v) > 1.5 && d < 3 && this.bulle <= 0) { this.bulle = 4; cri = true; }
      } else if (Math.abs(danger.v) > 1.5) {
        const devant = ex * this.ux + ez * this.uz, cote = ex * this.uz - ez * this.ux, portee = wtf ? 1.2 + Math.abs(danger.v) * 0.5 : 2.5 + Math.abs(danger.v) * 0.9;
        if (devant > -0.5 && devant < portee && Math.abs(cote) < 2.4 && p.sautT <= 0 && this.fuite < 0.3) {
          // il fonce droit dessus : saut de côté, hors de sa trajectoire
          const s = Math.abs(cote) > 0.15 ? Math.sign(cote) : (this.rnd() < 0.5 ? 1 : -1);
          p.sauter(this.uz * s, -this.ux * s);
          this.fuite = 1.5; this.fx = this.uz * s; this.fz = -this.ux * s;
          if (this.bulle <= 0) { this.bulle = 4; cri = true; }
        } else if (d < (wtf ? 4 : 6)) {
          this.fuite = Math.max(this.fuite, 1.2); this.fx = ex / (d || 1); this.fz = ez / (d || 1);
          if (this.bulle <= 0) { this.bulle = 4; cri = true; }
        }
      }
      // on regarde passer le tracteur
      if (d < 16 && Math.abs(danger.v) > 0.5) { this.vu.set(danger.x, 1.6, danger.z); this.tVu = 1.2; }
    } else this.dx = NaN;
    const dP = PASSAGE.qui ? auPassage(p.pos) : 1e9; let garer = false;
    if (dP < PASSAGE_L && this.fuite <= 0 && !(p.verre > 0) && !p.assis) {
      // dans le passage du porteur : deux pas de côté (un mur de ce côté-là : au bout d'une seconde et demie, de l'autre)
      const s = (this.tGare += dt) % 3 > 1.5 ? -1 : 1;
      garer = true; dx = PASSAGE.nx * s; dz = PASSAGE.nz * s; f = 1; vit = 1.5;
    } else if (dP > PASSAGE_L + 0.5) this.tGare = 0;
    if (dP < 6 && PASSAGE.j) { this.vu.set(PASSAGE.j.x, PASSAGE.j.y + 1.4, PASSAGE.j.z); this.tVu = Math.max(this.tVu, 0.3); }
    if (garer) { /* il s'écarte */ } else if (p.aServir || p.verre > 0) {
      // on lui sert un verre, ou il le boit : il s'arrête (main.js le tourne vers celui qui sert)
      this.attente = Math.max(this.attente, 1);
    } else if (this.fuite > 0) {
      this.fuite -= dt; dx = this.fx; dz = this.fz; f = 1; vit = 3.4; // petite course pour s'écarter
    } else if (this.attente > 0) {
      this.attente -= dt;
    } else {
      dx = this.cible.x - p.pos.x; dz = this.cible.z - p.pos.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.5) {
        // une pause, parfois longue (on regarde autour, on consulte son téléphone)
        this.attente = this.rnd() < 0.25 ? 6 + this.rnd() * 9 : 0.8 + this.rnd() * 4;
        this.nouvelleCible(); dx = dz = 0;
      } else {
        dx /= d; dz /= d; f = 1; vit = Math.min(this.allure, 0.35 + d * 0.9) * this.lent;
        // (quelqu'un en face : un pas de côté en marchant, rencontres.js)
        if (this.ex !== 0 || this.ez !== 0) { dx += this.ex; dz += this.ez; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; }
        // (un autre passant devant, tout près : un pas de côté, ou l'on ralentit derrière lui ; ecartement)
        if ((this.tG -= dt) <= 0) { this.tG = 0.1; this.ecartement(); }
        if (this.gx !== 0 || this.gz !== 0) { dx += this.gx; dz += this.gz; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; }
        vit *= this.glent;
        // (il marche sans avancer : un obstacle entre sa cible et lui ; une autre cible. Un habitant suit son programme : pas lui)
        if ((this.tB += dt) >= 1) {
          this.nB = vit > 0.5 && Math.hypot(p.pos.x - this.bx, p.pos.z - this.bz) < 0.25 ? this.nB + 1 : 0;
          this.bx = p.pos.x; this.bz = p.pos.z; this.tB = 0;
          if (this.nB >= 2 && this.suite === undefined && ECART.debloque) { this.nB = 0; this.nouvelleCible(); this.attente = 0.8; ECART.nD++; }
        }
        // (au bord du passage d'un porteur : on attend qu'il ait fini, ou l'on s'en va ailleurs)
        if (dP < PASSAGE_L + 0.6 && dx * PASSAGE.nx + dz * PASSAGE.nz < 0.15) { dx = dz = 0; f = 0; if ((this.tBord += dt) > 4) { this.tBord = 0; this.nouvelleCible(); } }
      }
    }
    // (le porteur arrive sur lui avant qu'il ait fini de s'écarter : poussé de l'épaule, jamais traversé)
    if (dP < 2 && PASSAGE.j) { const ex = p.pos.x - PASSAGE.j.x, ez = p.pos.z - PASSAGE.j.z, d = Math.hypot(ex, ez) || 0.01; if (d < 0.55) { const k = Math.min(0.55 - d, 3 * dt) / d; p.pos.x += ex * k; p.pos.z += ez * k; } }
    this.tVu -= dt;
    p.regard = this.tVu > 0 ? this.vu : null;
    p.update(dt, dx, dz, f, false, col, t, vit);
    return cri;
  }
}
