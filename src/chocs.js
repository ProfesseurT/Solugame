// Les chocs entre véhicules (Teddy, 01/12/2026 : « gros point : tu vas activer le choc avec les autres bagnoles : je veux une
// vraie physique d'une voiture qui percute et recule / avance en fonction de la vraie physique. »).
//
// Chaque véhicule est un corps rigide dans le plan du sol : une boîte tournée (sa carrosserie vue de dessus : la boîte de son
// maillage, ou l'emprise de son modèle), sa masse et son moment d'inertie en lacet d'après le vrai (MASSES : une voiture
// 1 300 kg, le van 2 t, le tracteur 6 t (un gros tracteur et ses masses avant), l'enjambeur 4 t, un camion chargé 7,5 t, un
// car 12 t ; l'inertie d'une boîte pleine, m (L² + l²) / 12 : environ 2 300 kg m² pour une voiture, comme une vraie).
// Deux boîtes qui se recouvrent (les axes séparateurs) : la normale, la profondeur, le point de contact (l'arête de l'une
// coupée par la face de l'autre). On les sépare d'après leurs masses, puis une impulsion au point de contact : le rebond
// (une restitution de 0,3 pour une touchette, 0,1 à 10 m/s et plus : la tôle se froisse) et le frottement de Coulomb (0,4 :
// la tôle qui glisse sur la tôle), en translation et en rotation (frappée loin de son centre, une voiture tourne). La
// quantité de mouvement se conserve ; l'énergie ne fait que baisser.
// Ensuite, chaque voiture heurtée roule seule (libre) : deux essieux portent leur part du poids ; un pneu qui roule résiste
// peu en long (1,5 % de ce qu'il porte) et beaucoup de côté, jusqu'à l'adhérence du sol, au-delà il glisse ; le conducteur
// d'une voiture qui roulait freine (au bout de 0,3 s, à 75 % de l'adhérence : l'ABS) ; une voiture garée a son frein à main
// (les roues arrière bloquées glissent contre leur vitesse) ; la pente ; les murs (collisions.js : des cercles le long de la
// caisse contre les boîtes du décor, rebond 0,15, frottement 0,5) ; les autres véhicules (un carambolage : la voiture poussée
// en pousse une autre, elle-même lâchée à son tour).
// Arrêtée : une voiture garée reste où on l'a poussée (sa boîte de collision la suit : on la prend là) ; une voiture qui
// roulait (la départementale, la route du château) attend, feux de détresse, son conducteur râle et klaxonne, puis rejoint
// sa file en douceur (retour : elle braque vers un point de sa voie, au pas, s'arrête devant ce qui la gêne) ; trop loin de
// sa route, retournée ou coincée, elle s'en va hors de la vue et revient au bout de sa route. Le car de la ligne 12 suit son
// chemin : très lourd, on rebondit dessus ; lui, un écart de côté qui revient, il freine, feux de détresse.
// Le véhicule qu'on conduit garde sa propre physique (vehicules.js) : l'impulsion change sa vitesse en long, de côté et sa
// rotation, et sa position ; contre les murs, vehicules.js répond comme avant (il ne voit plus les voitures comme des murs :
// leurs boîtes de collision ont vehicule, Collisions.resoudre les saute pour lui).
// Sans allocation à chaque image : les corps sont faits une fois par véhicule, les listes réutilisées.
import { angle, borne } from './outils.js';
import { sol as solEn, autreEtage, zRN } from './relief.js';
import { natureSol } from './vehicules.js';

const G = 9.81;
// (le vélo du joueur, monté : environ 15 kg de vélo et son cycliste ; velo, plus bas)
export const MASSES = { voiture: 1300, van: 2000, tracteur: 6000, enjambeur: 4000, camion: 7500, car: 12000, velo: 100 };
// l'adhérence d'un pneu qui glisse, selon le sol (vehicules.js : natureSol)
const ADH = { asphalte: 0.8, paves: 0.75, gravier: 0.6, herbe: 0.5, vigne: 0.45 };
const SOUS = 1 / 120; // le pas des corps lâchés (deux par image)
const MU_TOLE = 0.4, E_MUR = 0.15, MU_MUR = 0.5;
// la restitution d'après la vitesse d'approche (m/s) : une touchette rebondit, un vrai choc froisse
export const restitution = vn => 0.3 - 0.2 * borne((vn - 1) / 9, 0, 1);
/* Le vélo du joueur, monté (Teddy, 02/12/2026 : « le vélo du joueur voit toujours les voitures comme des murs ») : un corps
   de 100 kg, une boîte de 0,6 x 1,8 m. Contre lui, une voiture garée, un véhicule du joueur laissé là, une voiture figée du
   quartier, une voiture qui roule, le car : un mur qui ne bouge pas (une voiture garée tient sur ses pneus et son frein à
   main ; une voiture qui roule, sur son moteur ; un vélo ne les pousse pas), et la voiture qui roule freine (un frôlement,
   cogner) ; une voiture déjà lâchée par un autre choc, si : les masses comptent (100 kg contre 1 300). Le pneu et le
   cycliste rebondissent plus que la tôle (RESTITUTION_VELO : 0,45 sous 1,5 m/s, 0,15 à 7,5 m/s et plus) ; le vélo
   encaisse ce qu'il reçoit dans sa physique à lui (velos.js : VeloJoueur.heurte : il recule, glisse de côté, tourne ; au-delà
   d'une vitesse de choc, pied à terre ; plus fort, il se couche avec son cycliste, qui se relève en râlant). */
const RESTITUTION_VELO = vn => 0.45 - 0.3 * borne((vn - 1.5) / 6, 0, 1);
// une voiture qui roulait, à peine touchée (une impulsion de moins de JMIN, enfoncée de moins de 6 cm) : elle freine, sans
// être lâchée (un frôlement)
const JMIN = 260;
const P = { x: 0, z: 0 }; // (un cercle contre le décor)
// le contact de deux boîtes (sat) : la normale de a vers b, la profondeur, le point
const S = { nx: 0, nz: 0, d: 0, px: 0, pz: 0 };

class Corps {
  constructor(type, src) {
    this.type = type; this.src = src; this.genre = 'voiture';
    // pose : immobile, à sa place (garée) ; mene : son propriétaire le mène (une voiture qui roule, le véhicule conduit) ;
    // libre : lancé par un choc, il roule seul ; retour : il rejoint sa file
    this.mode = 'pose';
    this.m = 1300; this.I = 2300; this.hw = 0.9; this.hl = 2.2; this.oc = 0; this.R = 2.4; this.ea = 1.3; this.eb = 1.3;
    this.x = 0; this.z = 0; this.h = 0; this.vx = 0; this.vz = 0; this.w = 0; this.v = 0;
    this.y = 0; // (la hauteur de son sol : sur la colline, au-dessus du tunnel de la Garenne, il ne touche pas ce qui passe dessous)
    this.fixe = false; this.conduit = false; this.actif = false; this.idx = -1; this.vu = 0;
    this.mu = 0.8; this.gx = 0; this.gz = 0; // (l'adhérence du sol sous lui, la pente : une fois par image)
    this.tLibre = 0; this.tRepos = 0; this.frein = 'main'; this.perdu = false; this.klaxon = false;
    this.ex = 0; this.ez = 0; this.eh = 0; // (là où on l'a posé la dernière fois : quelqu'un d'autre l'a-t-il déplacé ?)
    this.u = 0; this.sensR = 1; this.sR = 0; this.tBloque = 0; // (le retour : sa vitesse, la file qu'il rejoint)
    this.touche = false; this.dvChoc = 0; this.dwChoc = 0; this.tSon = -9; this.tDit = -9; this.teinte = 0x8a8f96; this.sansBoite = false;
    this.vnChoc = 0; this.dvx = 0; this.dvz = 0; // (le vélo du joueur : la plus forte vitesse d'approche de l'image, ce qu'il a reçu en vitesse)
    this.pt = null; this.dansObst = false; this.d = { off: [1.2, -1.2], r: 0.9 }; // (un obstacle pour ceux qui roulent : vehicules.js cercles)
  }
}

// la boîte d'un maillage de voiture (engins.js : voiture ; +z vers l'avant, +x à sa gauche) : demi-largeur, demi-longueur,
// le décalage de son milieu ; gardée par géométrie. La largeur, celle de la caisse sous la ceinture (sous 0,8 m : les
// rétroviseurs, plus haut, l'élargissaient de 15 cm de chaque côté : deux voitures garées côte à côte se touchaient)
export function dimsMaillage(m) {
  const g = m.geometry;
  if (!g || !g.attributes.position) return DIMS0; // (un groupe : une voiture)
  if (!g.userData.choc) {
    const p = g.attributes.position;
    let w = 0, z0 = 1e9, z1 = -1e9;
    for (let i = 0; i < p.count; i++) {
      const z = p.getZ(i);
      z0 = Math.min(z0, z); z1 = Math.max(z1, z);
      if (p.getY(i) < 0.8) w = Math.max(w, Math.abs(p.getX(i)));
    }
    g.userData.choc = [w || 0.9, (z1 - z0) / 2, (z1 + z0) / 2];
  }
  return g.userData.choc;
}
const DIMS0 = [0.9, 2.2, 0]; // (main.js voitureGaree lit aussi dimsMaillage : la boîte d'une voiture garée)
const teinteDe = c => { const n = typeof c === 'number' ? c : parseInt(String(c || '').replace('#', ''), 16); return Number.isFinite(n) ? n : 0x8a8f96; };

export class Chocs {
  // c : { col, obstacles (main.js : OBSTACLES, où l'on ajoute ce qui a quitté sa place), garees (main.js : SOURCES_GAREES,
  // les sources des voitures garées, lues à chaque image : une source ajoutée plus tard compte aussi), vu(x, z) (sous les
  // yeux ?), conduit(v) (un véhicule du joueur : celui qu'on conduit, et lui-même la mène), fixe(v) (on ne le pousse pas :
  // le tracteur attelé, celui que mène un geste), convertir(g, S) (un véhicule figé dans le décor : sa jumelle, { type,
  // src }), choc(a, b, k, x, z) (le son, les éclats, la caméra), klaxon(c), ego() (le joueur à pied, ou null) }
  constructor(c) {
    this.c = c; this.sources = []; this.cands = []; this.actifs = []; this.libres = []; this.marques = []; this.image = 0; this.t = 0;
    this.dernier = null; // (le dernier choc : les bancs, la conservation)
    this.nChocs = 0; this.trace = null; // (trace : un tableau, chaque impulsion y est notée ; les bancs)
  }
  // une source de véhicules : type ('joueur', 'dep', 'tour', 'car') et la liste (une fonction, sans allocation : elle rend
  // toujours le même tableau) ; les voitures garées : c.garees
  source(type, liste) { this.sources.push({ type, liste }); }

  // le corps d'un véhicule (fait une fois), ou null s'il n'en a pas (un vélo laissé là : les véhicules le poussent,
  // vehicules.js heurter ; un car absent, un véhicule garé déjà pris) ; une voiture garée (type 'garees', de la source S) :
  // à son maillage (garee), ou figée dans le décor (figee)
  corpsDe(o, type, S) {
    if (type === 'joueur' && o.genre === 'velo' && !o.p.cavalier) return null;
    if (type === 'car' && !(o.x < 1e5)) return null;
    if (type === 'garees') { if (o.pris || o.parti) return null; type = o.m ? 'garee' : o.P ? 'figee' : null; if (!type) return null; }
    let c = o.corps;
    if (!c || c.src !== o) { c = o.corps = new Corps(type, o); this.mesurer(c); }
    if (S) c.S = S;
    return c;
  }
  // sa boîte, sa masse, ses essieux, sa couleur
  mesurer(c) {
    const o = c.src;
    let hw = 0.9, hl = 2.2, oc = 0, m = MASSES.voiture;
    switch (c.type) {
      case 'joueur': {
        const d = o.p.d, E = d.emprise;
        c.genre = o.genre; m = MASSES[o.genre] || MASSES.voiture;
        if (E) {
          let x0 = 9, x1 = -9, z0 = 9, z1 = -9;
          for (const e of E) { x0 = Math.min(x0, e[0]); x1 = Math.max(x1, e[1]); z0 = Math.min(z0, e[2]); z1 = Math.max(z1, e[3]); }
          hw = Math.max(-x0, x1); hl = (z1 - z0) / 2; oc = (z1 + z0) / 2;
        } else { const f = d.off; hw = d.r; hl = (f[0] - f[f.length - 1]) / 2 + d.r; oc = (f[0] + f[f.length - 1]) / 2; }
        if (d.zAv !== undefined) { c.ea = d.zAv - oc; c.eb = oc - d.zAr; }
        else { c.ea = 0.62 * hl; c.eb = 0.62 * hl; }
        o.p.corps = c; // (vehicules.js : heurter laisse les autres véhicules à chocs.js)
        c.teinte = teinteDe(o.prise ? o.prise.couleur : o.genre === 'tracteur' ? '#7d1f2e' : o.genre === 'van' ? '#eeeeea' : '#7a8a6a');
        break;
      }
      case 'dep': case 'tour': case 'garee': {
        const M = o.mesh || o.m, D = dimsMaillage(M);
        hw = D[0]; hl = D[1]; oc = D[2];
        c.teinte = teinteDe(o.teinte ?? M.userData.couleur);
        if (c.type !== 'garee') { c.mode = 'mene'; c.frein = 'pied'; }
        break;
      }
      case 'car': hw = 1.28; hl = 5.9; oc = -0.125; m = MASSES.car; c.mode = 'mene'; c.fixe = true; c.genre = 'car'; c.teinte = 0x2f5d8a; break;
      case 'figee':
        if (o.genre === 'camion') { hw = o.demi[0]; hl = o.demi[1]; m = MASSES.camion; c.genre = 'camion'; } else { hw = 0.93; hl = 2.15; }
        c.teinte = teinteDe(o.couleur);
        break;
    }
    if (c.type !== 'joueur') { c.ea = 0.62 * hl; c.eb = 0.62 * hl; }
    c.hw = hw; c.hl = hl; c.oc = oc; c.m = m; c.I = m * (4 * hl * hl + 4 * hw * hw) / 12; c.R = Math.hypot(hw, hl);
    c.d.off[0] = Math.max(0, hl - hw); c.d.off[1] = -c.d.off[0]; c.d.r = hw;
  }

  // l'origine de son propriétaire (sa position à lui) et son cap
  origine(c) {
    const o = c.src;
    switch (c.type) {
      case 'joueur': P.x = o.p.pos.x; P.z = o.p.pos.z; return o.p.h;
      case 'dep': P.x = o.x; P.z = o.z; return o.mesh.rotation.y;
      case 'tour': P.x = o.x; P.z = o.z; return o.mesh.rotation.y;
      default: P.x = o.x; P.z = o.z; return o.h;
    }
  }
  // l'état de son propriétaire : sa boîte, sa vitesse (posé : immobile)
  lire(c) {
    const h = this.origine(c), sx = Math.sin(h), cz = Math.cos(h), o = c.src;
    c.h = h; c.x = P.x + sx * c.oc; c.z = P.z + cz * c.oc;
    c.y = c.type === 'joueur' ? o.p.pos.y : c.type === 'garee' ? o.m.position.y : o.y || 0;
    c.vx = c.vz = c.w = 0;
    if (c.mode !== 'mene') return;
    if (c.type === 'joueur') {
      // (vehicules.js : v en long, vT de côté vers la gauche (cz, -sx), à l'essieu arrière, qui est pos ; lacet) : la vitesse
      // du milieu de sa boîte, à oc devant
      const p = o.p, vT = p.vT + p.lacet * c.oc;
      c.vx = sx * p.v + cz * vT; c.vz = cz * p.v - sx * vT; c.w = p.lacet;
    } else if (c.type === 'car') { c.vx = sx * o.v; c.vz = cz * o.v; }
    else { c.vx = sx * o.v; c.vz = cz * o.v; } // (dep, tour : leur vitesse le long de leur cap)
  }
  // remet son état à son propriétaire
  ecrire(c, dt) {
    const o = c.src, sx = Math.sin(c.h), cz = Math.cos(c.h), ox = c.x - sx * c.oc, oz = c.z - cz * c.oc, vf = c.vx * sx + c.vz * cz;
    c.ex = ox; c.ez = oz; c.eh = c.h; c.v = Math.hypot(c.vx, c.vz);
    switch (c.type) {
      case 'joueur': {
        const p = o.p;
        p.pos.x = ox; p.pos.z = oz; p.h = c.h;
        if (c.mode === 'mene') {
          // (la vitesse de son essieu arrière : celle du milieu, moins la rotation)
          const vl = c.vx * cz - c.vz * sx;
          p.v = vf; p.vT = vl - c.w * c.oc; p.lacet = c.w;
        } else { p.v = vf; p.vT = 0; p.lacet = 0; p.sync(dt, this.t); }
        break;
      }
      case 'dep': o.x = ox; o.z = oz; o.hc = c.h; o.v = Math.abs(vf); o.vc = vf; break;
      case 'tour': o.x = ox; o.z = oz; o.h = c.h; o.ax = sx; o.az = cz; o.v = Math.abs(vf); o.vc = vf; break;
      case 'garee': o.x = ox; o.z = oz; o.h = c.h; c.y = solEn(ox, oz, c.y); if (o.y !== undefined) o.y = c.y; o.m.position.set(ox, c.y, oz); o.m.rotation.set(0, c.h, 0); o.m.updateMatrix(); break; // (à son étage : relief.js, sol)
    }
  }

  // lâché par un choc : il roule seul (son propriétaire ne le mène plus)
  lacher(c) {
    if (c.mode === 'libre') return;
    const o = c.src;
    // (une voiture garée : sa boîte de collision retirée tant qu'elle glisse, gardée telle quelle pour qui s'en sert ; sa
    // place d'origine notée, orig : une place de visiteur la retrouve quand sa voiture s'en va, portes.js)
    if (c.type === 'garee' && !c.sansBoite) {
      if (!o.orig) o.orig = { x: o.x, z: o.z, h: o.h, boite: o.boite };
      if (o.boite) this.c.col.retirer(o.boite);
      c.sansBoite = true;
    }
    if (c.type === 'dep' || c.type === 'tour') { o.detresse = Math.max(o.detresse, 4); c.klaxon = false; c.perdu = false; }
    c.mode = 'libre'; c.tLibre = 0; c.tRepos = 0; c.u = 0;
    if (this.libres.indexOf(c) < 0) this.libres.push(c);
  }
  // un point dans les obstacles de ceux qui roulent (vehicules.js, village.js, autocar.js : OBSTACLES), tant qu'il n'est
  // plus là où ils l'attendent (lâché, qui rejoint sa file, ou garé ailleurs) ; son corps fait le véhicule (h, d, v, genre)
  obstacle(c, oui) {
    const L = this.c.obstacles;
    if (!L || c.type === 'joueur' || c.type === 'car' || oui === c.dansObst) return; // (les véhicules du joueur y sont déjà)
    c.dansObst = oui;
    if (oui) { if (!c.pt) c.pt = { x: c.x, z: c.z, veh: c }; L.push(c.pt); this.marques.push(c); }
    else { const k = L.indexOf(c.pt); if (k >= 0) L.splice(k, 1); const q = this.marques.indexOf(c); if (q >= 0) this.marques.splice(q, 1); }
  }
  // un corps oublié (son véhicule a quitté le monde : pris, rangé, reparti, ou quelqu'un d'autre l'a déplacé)
  oublier(c) {
    const k = this.libres.indexOf(c);
    if (k >= 0) this.libres.splice(k, 1);
    if (c.mode === 'libre' || c.mode === 'retour') c.mode = c.type === 'garee' || c.type === 'figee' || c.type === 'joueur' ? 'pose' : 'mene';
    c.perdu = false;
    const m = c.src.m;
    // (toujours là : sa boîte de nouveau ; parti, sa boîte est de nouveau à sa source)
    if (c.type === 'garee' && c.sansBoite) { if (m && m.parent && m.visible !== false) { this.lire(c); this.reposer(c); } else c.sansBoite = false; }
  }
  // arrêté : une voiture garée reprend une boîte là où elle est ; un véhicule du joueur, rien
  reposer(c) {
    const o = c.src;
    c.vx = c.vz = c.w = 0;
    if (c.type !== 'dep' && c.type !== 'tour') c.frein = 'main'; // (garé : le frein à main, de nouveau)
    if (c.type === 'garee' && c.sansBoite) {
      const b = this.c.col.boiteO(c.x, c.z, 2 * c.hw - 0.04, 2 * c.hl - 0.06, c.h);
      b.haut = false; b.vehicule = true; this.c.col.etager(b, c.y); o.boite = b; c.sansBoite = false;
    }
  }

  // À chaque image, après le véhicule conduit (main.js : miseAJour)
  maj(dt, t) {
    if (dt <= 0) return;
    this.t = t; this.image++;
    const K = this.cands, A = this.actifs, im = this.image;
    K.length = 0; A.length = 0;
    // les candidats : chaque source, ses véhicules ; le véhicule qu'on conduit (vehicules.js le mène) et les corps lâchés
    // sont actifs (on ne cherche des chocs qu'autour d'eux)
    const nS = this.sources.length, GS = this.c.garees || [];
    for (let s = 0; s < nS + GS.length; s++) {
      const S0 = s < nS ? this.sources[s] : GS[s - nS], type = s < nS ? S0.type : 'garees', L = S0.liste();
      for (let i = 0; i < L.length; i++) {
        const o = L[i], c = this.corpsDe(o, type, s < nS ? null : S0);
        if (!c) continue;
        if (c.vu === im) continue; // (listé deux fois)
        c.vu = im; c.actif = false;
        if (c.type === 'garee' && o.boite && !o.boite.vehicule) o.boite.vehicule = true; // (vehicules.js : le véhicule conduit ne la voit plus comme un mur)
        if (c.type === 'figee' && o.P && o.P.boite) o.P.boite.vehicule = true;
        if (c.type === 'joueur') {
          c.conduit = this.c.conduit(o); c.fixe = this.c.fixe(o);
          if (c.conduit) { if (c.mode === 'libre') this.oublier(c); c.mode = 'mene'; }
          else if (c.mode === 'mene') c.mode = 'pose';
        }
        // (quelqu'un d'autre l'a déplacé pendant qu'il roulait seul : un saut dans le temps, une place reprise) : il revient
        // à son propriétaire
        if ((c.mode === 'libre' || c.mode === 'retour') && !c.conduit) {
          const h = this.origine(c);
          if (Math.abs(P.x - c.ex) > 0.05 || Math.abs(P.z - c.ez) > 0.05 || Math.abs(angle(h - c.eh)) > 0.02) this.oublier(c);
        }
        if (c.mode === 'pose' || c.mode === 'mene') this.lire(c);
        // (lâché, qui rejoint sa file, ou garé ailleurs que sa place : un obstacle pour ceux qui roulent)
        if (c.type !== 'joueur' && c.type !== 'car') {
          this.obstacle(c, c.mode === 'libre' || c.mode === 'retour' || (c.type === 'garee' && !!o.orig));
          if (c.pt) { c.pt.x = c.x; c.pt.z = c.z; }
        }
        K.push(c);
        if (c.conduit && !c.fixe) { c.actif = true; c.idx = A.length; A.push(c); }
      }
    }
    // les corps lâchés qui ne sont plus listés (pris, rangés, repartis) : oubliés ; plus des obstacles
    for (let i = this.marques.length - 1; i >= 0; i--) if (this.marques[i].vu !== im) this.obstacle(this.marques[i], false);
    for (let i = this.libres.length - 1; i >= 0; i--) {
      const c = this.libres[i];
      if (c.vu !== im) { this.oublier(c); continue; }
      if (!c.actif) { c.actif = true; c.idx = A.length; A.push(c); }
    }
    if (!A.length) return;
    // les corps lâchés roulent (deux pas par image), contre les murs
    for (let i = 0; i < A.length; i++) {
      const c = A[i];
      if (c.mode === 'libre') this.rouler(c, dt);
      else if (c.mode === 'retour') this.retour(c, dt);
    }
    // les chocs : chaque actif contre ce qui est près de lui (deux passes : une chaîne de voitures qui se touchent)
    for (let passe = 0; passe < 2; passe++) {
      for (let i = 0; i < A.length; i++) {
        const a = A[i];
        for (let j = 0; j < K.length; j++) {
          const b = K[j];
          if (b === a || (b.actif && b.idx < a.idx) || (a.fixe && b.fixe)) continue;
          const R = a.R + b.R;
          if (Math.abs(a.x - b.x) > R || Math.abs(a.z - b.z) > R || autreEtage(a.x, a.z, a.y, b.y)) continue; // (l'un sur la colline, l'autre dans le tunnel de la Garenne : relief.js)
          if (sat(a, b)) this.contact(a, b);
        }
      }
    }
    // remis à leurs propriétaires ; les arrêtés ; ceux qui rejoignent leur file
    for (let i = 0; i < A.length; i++) {
      const c = A[i];
      if (c.mode === 'mene') {
        if (c.touche) { c.touche = false; this.ecrire(c, dt); }
        // (le vélo du joueur : ce qu'il a reçu, sa physique à lui, velos.js ; le véhicule conduit, vraiment heurté : il glisse
        // et tourne seul un moment, vehicules.js choquer ; un frôlement, non)
        if (c.genre === 'velo') { if (c.conduit && c.vnChoc > 0 && c.src.p.heurte) c.src.p.heurte(c.vnChoc, c.dvx, c.dvz); c.vnChoc = c.dvx = c.dvz = 0; }
        else if (c.conduit && (c.dvChoc > 0.6 || c.dwChoc > 0.25)) c.src.p.choquer(borne(0.35 + 0.1 * c.dvChoc + 0.4 * c.dwChoc, 0.4, 1.5));
        c.dvChoc = c.dwChoc = 0;
        continue;
      }
      this.ecrire(c, dt);
      if (c.pt) { c.pt.x = c.x; c.pt.z = c.z; }
      if (c.mode === 'libre') this.arret(c, dt);
    }
  }

  // un corps lâché : ses pneus, la pente, le sol, les murs (deux pas par image)
  rouler(c, dt) {
    c.tLibre += dt;
    const sol = natureSol(c.x, c.z, null, c.y);
    c.mu = ADH[sol] || 0.5;
    // la pente (relief.js) : g fois la pente du sol, vers le bas
    const e = 0.8, y = c.y, gx = (solEn(c.x + e, c.z, y) - solEn(c.x - e, c.z, y)) / (2 * e), gz = (solEn(c.x, c.z + e, y) - solEn(c.x, c.z - e, y)) / (2 * e);
    c.gx = -G * gx; c.gz = -G * gz;
    const n = Math.max(1, Math.ceil(dt / SOUS - 1e-6)), h = dt / n;
    for (let k = 0; k < n; k++) this.pneus(c, h);
    this.murs(c);
  }
  // un pas : deux essieux (ea devant le milieu, eb derrière), chacun sa part du poids ; une impulsion de frottement par
  // essieu : de côté, ce qui annule son glissement, jusqu'à l'adhérence ; en long, la résistance au roulement, le frein du
  // conducteur, ou les roues bloquées (le frein à main, à l'arrière) ; les deux tiennent dans l'adhérence (l'ellipse) ;
  // deux tours (les essieux se répondent)
  pneus(c, h) {
    const sx = Math.sin(c.h), cz = Math.cos(c.h), L = c.ea + c.eb;
    c.vx += c.gx * h; c.vz += c.gz * h;
    const pied = c.frein === 'pied' && c.tLibre > 0.3; // (le conducteur qui roulait : il freine au bout de 0,3 s)
    // (ce que chaque essieu a déjà donné pendant ce pas, en long et de côté : les deux tours se partagent son adhérence,
    // ils ne la doublent pas)
    let l0 = 0, t0 = 0, l1 = 0, t1 = 0;
    for (let it = 0; it < 2; it++) for (let k = 0; k < 2; k++) {
      const s = k ? -c.eb : c.ea, N = (k ? c.ea : c.eb) / L * c.m * G, cap = c.mu * N * h;
      const vx = c.vx + c.w * s * cz, vz = c.vz - c.w * s * sx; // (la vitesse de l'essieu : v + w perp(s f), perp(f) = (cz, -sx))
      const vL = vx * sx + vz * cz, vT = vx * cz - vz * sx;
      const oL = k ? l1 : l0, oT = k ? t1 : t0;
      let nT = oT - vT / (1 / c.m + s * s / c.I), nL = oL - vL * c.m;
      if (!(k === 1 && c.frein === 'main')) { const capL = (pied ? 0.75 * c.mu : 0.015) * N * h; nL = borne(nL, -capL, capL); } // (bloquées : elles glissent contre leur vitesse)
      const p = Math.hypot(nL, nT);
      if (p > cap) { nL *= cap / p; nT *= cap / p; }
      const pL = nL - oL, pT = nT - oT;
      if (k) { l1 = nL; t1 = nT; } else { l0 = nL; t0 = nT; }
      c.vx += (pL * sx + pT * cz) / c.m; c.vz += (pL * cz - pT * sx) / c.m;
      c.w += s * pT / c.I;
    }
    c.x += c.vx * h; c.z += c.vz * h; c.h = angle(c.h + c.w * h);
  }
  // contre le décor (collisions.js, sans les boîtes des voitures garées : ce sont des corps) : des cercles le long de la
  // caisse, chacun repoussé ; une impulsion au point de contact (un mur ne bouge pas)
  murs(c) {
    const col = this.c.col, r0 = c.hw, sx = Math.sin(c.h), cz = Math.cos(c.h), l = Math.max(0, c.hl - r0), n = l > 0 ? Math.max(2, Math.ceil(2 * l / r0) + 1) : 1;
    let fort = 0;
    // (les cercles le long de la caisse, puis ses quatre coins : un petit cercle chacun, les cercles n'y vont pas)
    for (let i = 0; i < n + 4; i++) {
      let ol = 0, ot = 0, r = r0;
      if (i < n) ol = n === 1 ? 0 : -l + 2 * l * i / (n - 1);
      else { r = 0.08; ol = (i - n < 2 ? 1 : -1) * (c.hl - r); ot = ((i - n) % 2 ? 1 : -1) * (c.hw - r); }
      P.x = c.x + sx * ol + cz * ot; P.z = c.z + cz * ol - sx * ot;
      const x0 = P.x, z0 = P.z;
      if (!col.resoudre(P, r, true, c.y)) continue;
      const dx = P.x - x0, dz = P.z - z0, d = Math.hypot(dx, dz);
      if (d < 1e-6) continue;
      const nx = dx / d, nz = dz / d;
      c.x += dx; c.z += dz;
      // (le point touché : le bord du cercle, vers le mur)
      const rx = sx * ol + cz * ot - nx * r, rz = cz * ol - sx * ot - nz * r;
      const vpx = c.vx + c.w * rz, vpz = c.vz - c.w * rx, vn = vpx * nx + vpz * nz;
      if (vn >= 0) continue;
      const cn = rz * nx - rx * nz, kn = 1 / c.m + cn * cn / c.I, jn = -(1 + E_MUR) * vn / kn;
      const tx = -nz, tz = nx, vt = vpx * tx + vpz * tz, ct = rz * tx - rx * tz, kt = 1 / c.m + ct * ct / c.I;
      const jt = borne(-vt / kt, -MU_MUR * jn, MU_MUR * jn), Jx = jn * nx + jt * tx, Jz = jn * nz + jt * tz;
      c.vx += Jx / c.m; c.vz += Jz / c.m; c.w += (rz * Jx - rx * Jz) / c.I;
      fort = Math.max(fort, -vn);
    }
    if (fort > 1.5 && this.t - c.tSon > 0.3) { c.tSon = this.t; this.c.choc(c, null, Math.min(1, fort / 12), c.x, c.z); }
  }
  // arrêté ? (moins de 8 cm/s, presque plus de rotation, depuis 0,4 s ; au plus 12 s de glisse)
  arret(c, dt) {
    const lent = Math.hypot(c.vx, c.vz) < 0.08 && Math.abs(c.w) < 0.05;
    c.tRepos = lent ? c.tRepos + dt : 0;
    const o = c.src;
    if (c.type === 'dep' || c.type === 'tour') {
      o.detresse = Math.max(o.detresse, 0.8);
      // (arrêtée : un coup de klaxon ; puis elle rejoint sa file ; trop loin, retournée, coincée : elle s'en va hors de la
      // vue)
      if (c.tRepos > 1.2 && !c.klaxon) { c.klaxon = true; this.c.klaxon(c); }
      if (c.perdu) { if (c.tRepos > 2 && !this.c.vu(c.x, c.z)) this.revenir(c); return; }
      if (c.tRepos > 3.5 || c.tLibre > 15) this.repartir(c);
      return;
    }
    if (c.tRepos > 0.4 || c.tLibre > 12) {
      c.mode = 'pose'; this.reposer(c);
      const k = this.libres.indexOf(c); if (k >= 0) this.libres.splice(k, 1);
    }
  }
  // elle rejoint sa route : la départementale, la file du côté où elle regarde ; la route du château, le point du chemin le
  // plus proche, dans le sens où elle regarde ; sinon (trop loin, en travers) elle s'en va hors de la vue
  repartir(c) {
    const o = c.src, sx = Math.sin(c.h), cz = Math.cos(c.h);
    if (c.type === 'dep') {
      if (Math.abs(c.z - zRN(c.x)) > 8) { c.perdu = true; return; }
      c.sensR = Math.abs(sx) > 0.3 ? Math.sign(sx) : o.sens;
    } else {
      const C = o.C, ox = c.x - sx * c.oc, oz = c.z - cz * c.oc;
      let best = -1, dmin = 7;
      for (let i = 2; i < C.n - 8; i++) {
        const dx = C.X[i] - ox, dz = C.Z[i] - oz;
        if (Math.abs(dx) > dmin || Math.abs(dz) > dmin) continue;
        const d = Math.hypot(dx, dz), tx = C.X[i + 1] - C.X[i], tz = C.Z[i + 1] - C.Z[i];
        if (d < dmin && (tx * sx + tz * cz) / (Math.hypot(tx, tz) || 1) > 0.5) { dmin = d; best = i; }
      }
      if (best < 0) { c.perdu = true; return; }
      c.sR = best;
    }
    c.mode = 'retour'; c.u = 0; c.tLibre = 0; c.tBloque = 0; c.vx = c.vz = c.w = 0;
  }
  // de retour sur sa route, hors de la vue : la départementale, au bout ; la route du château, en bas
  revenir(c) {
    c.src.revenir();
    c.mode = 'mene'; c.perdu = false;
    const k = this.libres.indexOf(c); if (k >= 0) this.libres.splice(k, 1);
  }
  // la conduite du retour : vers un point de sa file 8 à 9 m devant (poursuite), au pas, arrêtée devant ce qui la gêne ;
  // dans sa file et dans l'axe, son conducteur la reprend ; coincée, elle s'en va hors de la vue
  retour(c, dt) {
    const o = c.src, sx = Math.sin(c.h), cz = Math.cos(c.h), Lr = 2.6;
    let tx, tz, fini;
    if (c.type === 'dep') {
      const zV = o.voieDe(c.sensR) + zRN(c.x) - 10, hb = (c.sensR > 0 ? Math.PI / 2 : -Math.PI / 2) - Math.atan((zRN(c.x + 1) - zRN(c.x - 1)) / 2); // (la nationale tourne : relief.js)
      tx = c.x + c.sensR * 9; tz = o.voieDe(c.sensR) + zRN(tx) - 10;
      fini = Math.abs(c.z - zV) < 0.15 && Math.abs(angle(c.h - hb)) < 0.07;
    } else {
      const C = o.C, ox = c.x - sx * c.oc, oz = c.z - cz * c.oc;
      // (le point du chemin le plus proche, en avançant)
      let i = c.sR, d = Math.hypot(C.X[i] - ox, C.Z[i] - oz);
      while (i < C.n - 10) { const d2 = Math.hypot(C.X[i + 1] - ox, C.Z[i + 1] - oz); if (d2 > d) break; d = d2; i++; }
      c.sR = i;
      const j = Math.min(C.n - 1, i + 7), tg = Math.atan2(C.X[i + 1] - C.X[i], C.Z[i + 1] - C.Z[i]);
      tx = C.X[j] + sx * c.oc; tz = C.Z[j] + cz * c.oc;
      fini = d < 0.3 && Math.abs(angle(c.h - tg)) < 0.08;
    }
    if (fini) {
      if (c.type === 'dep') o.rattacher(c.sensR, c.u); else o.rattacher(c.sR, c.u);
      c.mode = 'mene';
      const k = this.libres.indexOf(c); if (k >= 0) this.libres.splice(k, 1);
      return;
    }
    const ax = tx - c.x, az = tz - c.z, ld = Math.hypot(ax, az) || 1;
    const al = angle(Math.atan2(ax, az) - c.h), delta = borne(Math.atan2(2 * Lr * Math.sin(al), ld), -0.55, 0.55);
    const libre = this.devant(c);
    let vC = 2.8 * (1 - 0.6 * Math.min(1, Math.abs(al)));
    vC = libre < 3 ? 0 : Math.min(vC, (libre - 3) * 0.8);
    c.u += borne(vC - c.u, -3 * dt, 1.5 * dt);
    c.tBloque = c.u < 0.1 ? c.tBloque + dt : 0;
    c.tLibre += dt;
    if (c.tBloque > 8 || c.tLibre > 25) { c.mode = 'libre'; c.perdu = true; c.tRepos = 0; c.u = 0; c.vx = c.vz = c.w = 0; return; }
    c.w = c.u / Lr * Math.tan(delta); c.vx = sx * c.u; c.vz = cz * c.u;
    c.x += c.vx * dt; c.z += c.vz * dt; c.h = angle(c.h + c.w * dt);
    o.detresse = Math.max(o.detresse, 0.5);
    this.murs(c);
  }
  // la place libre devant lui (m), le long de son cap : les autres véhicules, le joueur à pied
  devant(c) {
    let libre = 99;
    const sx = Math.sin(c.h), cz = Math.cos(c.h), K = this.cands;
    for (let j = 0; j < K.length; j++) {
      const b = K[j];
      if (b === c) continue;
      const ex = b.x - c.x, ez = b.z - c.z;
      if (Math.abs(ex) > 20 || Math.abs(ez) > 20) continue;
      const lo = ex * sx + ez * cz, la = ex * cz - ez * sx, bs = Math.sin(b.h), bc = Math.cos(b.h);
      const fl = Math.abs(bs * sx + bc * cz), ft = Math.abs(bs * cz - bc * sx); // (sa boîte projetée sur notre cap, et de côté)
      const eL = b.hl * fl + b.hw * ft, eT = b.hl * ft + b.hw * fl;
      if (lo > 0 && Math.abs(la) < c.hw + eT + 0.3) libre = Math.min(libre, lo - c.hl - eL);
    }
    const e = this.c.ego();
    if (e) { const ex = e.x - c.x, ez = e.z - c.z, lo = ex * sx + ez * cz, la = ex * cz - ez * sx; if (lo > 0 && Math.abs(la) < c.hw + 0.8) libre = Math.min(libre, lo - c.hl - 0.5); }
    return libre;
  }

  // a (actif) et b se touchent (sat : S) : séparés d'après leurs masses, une impulsion au point de contact
  contact(a, b) {
    // (la vitesse d'approche, avant de rien décider)
    let vn = this.approche(a, b);
    // le vélo du joueur (toujours a : il est le véhicule conduit, le premier des actifs) : ce qui n'est pas déjà lâché par
    // un choc est un mur pour lui (RESTITUTION_VELO, plus haut) ; une voiture qui roule freine
    if (a.genre === 'velo' && b.mode !== 'libre') {
      if (vn > -0.02 && S.d < 0.01) return;
      if (b.mode === 'mene' && b.type !== 'car' && b.type !== 'joueur' && b.src.cogner && -vn > 0.3) b.src.cogner(null, S.nx, S.nz, 0.3);
      const sl = Math.max(0, S.d - 0.005);
      if (sl > 0) { a.x -= S.nx * sl; a.z -= S.nz * sl; a.touche = true; }
      vn = this.approche(a, b);
      if (vn < 0) this.impulsion(a, b, vn, false, false, true);
      return;
    }
    // un véhicule figé dans le décor, touché : sa jumelle prend sa place (main.js : convertir), puis on la pousse
    if (b.type === 'figee') {
      if (vn > -0.02 && S.d < 0.01) return;
      const nb = this.c.convertir(b.src, b.S);
      if (!nb) return;
      const c = this.corpsDe(nb.src, nb.type);
      c.vu = this.image; c.actif = false; this.lire(c);
      this.cands.push(c);
      b = c;
    }
    if (b.mode === 'pose' && !b.fixe) { if (vn > -0.02 && S.d < 0.01) return; this.lacher(b); }
    if (b.mode === 'retour') this.lacher(b);
    // une voiture qui roule (menée) : un frôlement la fait freiner ; un vrai choc la lâche
    let menee = b.mode === 'mene' && !b.conduit && b.type !== 'car';
    if (menee) {
      const jn = this.impulsion(a, b, vn, true);
      if (jn > JMIN || S.d > 0.06) { this.lacher(b); menee = false; }
      else if (b.src.cogner) b.src.cogner(null, S.nx, S.nz, 0.3);
    }
    if (!b.actif && b.mode === 'libre') { b.actif = true; b.idx = this.actifs.length; this.actifs.push(b); }
    // les masses : un corps fixe (le car sur son chemin, le tracteur attelé, celui que mène un geste, une voiture à peine
    // frôlée) ne se déplace pas ; le car reçoit quand même sa part de l'impulsion (il freine, un écart de côté)
    const pa = a.fixe ? 0 : 1 / a.m, pb = b.fixe || menee ? 0 : 1 / b.m;
    if (pa + pb <= 0) return;
    // séparés (5 mm de jeu)
    const sl = Math.max(0, S.d - 0.005);
    if (sl > 0) {
      const ka = pa / (pa + pb), kb = pb / (pa + pb);
      a.x -= S.nx * sl * ka; a.z -= S.nz * sl * ka; b.x += S.nx * sl * kb; b.z += S.nz * sl * kb;
      if (a.mode === 'mene') a.touche = true;
      if (b.mode === 'mene' && b.type === 'joueur') b.touche = true;
    }
    vn = this.approche(a, b);
    if (vn >= 0) return;
    this.impulsion(a, b, vn, false, menee);
  }
  // la vitesse d'approche au point de contact, le long de la normale (négative : ils se rapprochent)
  approche(a, b) {
    const rax = S.px - a.x, raz = S.pz - a.z, rbx = S.px - b.x, rbz = S.pz - b.z;
    const vax = a.vx + a.w * raz, vaz = a.vz - a.w * rax, vbx = b.vx + b.w * rbz, vbz = b.vz - b.w * rbx;
    return (vbx - vax) * S.nx + (vbz - vaz) * S.nz;
  }
  // l'impulsion du choc (rebond et frottement), appliquée aux deux (essai : seulement mesurée, rend jn ; menee : b ne bouge
  // pas, ou le car : sa part de l'impulsion dans sa vitesse sur son chemin ; mur : b est un mur pour a, le vélo du joueur)
  impulsion(a, b, vn, essai, menee = false, mur = false) {
    const car = b.type === 'car' && !mur;
    const ma = a.fixe ? 0 : 1 / a.m, ia = a.fixe ? 0 : 1 / a.I;
    const mb = (b.fixe && !car) || menee || mur ? 0 : 1 / b.m, ib = b.fixe || menee || mur ? 0 : 1 / b.I;
    const rax = S.px - a.x, raz = S.pz - a.z, rbx = S.px - b.x, rbz = S.pz - b.z;
    const can = raz * S.nx - rax * S.nz, cbn = rbz * S.nx - rbx * S.nz;
    const kn = ma + mb + ia * can * can + ib * cbn * cbn;
    if (kn <= 0) return 0;
    const e = (a.genre === 'velo' ? RESTITUTION_VELO : restitution)(-vn), jn = -(1 + e) * vn / kn;
    if (essai) return jn;
    // le frottement : la tôle glisse sur la tôle (Coulomb)
    const vax = a.vx + a.w * raz, vaz = a.vz - a.w * rax, vbx = b.vx + b.w * rbz, vbz = b.vz - b.w * rbx;
    const tx = -S.nz, tz = S.nx, vt = (vbx - vax) * tx + (vbz - vaz) * tz;
    const cat = raz * tx - rax * tz, cbt = rbz * tx - rbx * tz, kt = ma + mb + ia * cat * cat + ib * cbt * cbt;
    const jt = kt > 0 ? borne(-vt / kt, -MU_TOLE * jn, MU_TOLE * jn) : 0;
    const Jx = jn * S.nx + jt * tx, Jz = jn * S.nz + jt * tz;
    // (pour les bancs : avant et après)
    const D = this.dernier || (this.dernier = { avant: [0, 0, 0, 0, 0, 0], apres: [0, 0, 0, 0, 0, 0] });
    D.a = a; D.b = b; D.vn = vn; D.jn = jn; D.jt = jt; D.e = e; D.x = S.px; D.z = S.pz; D.nx = S.nx; D.nz = S.nz; D.t = this.t;
    D.avant[0] = a.vx; D.avant[1] = a.vz; D.avant[2] = a.w; D.avant[3] = b.vx; D.avant[4] = b.vz; D.avant[5] = b.w;
    a.vx -= Jx * ma; a.vz -= Jz * ma; a.w -= (raz * Jx - rax * Jz) * ia;
    if (car) {
      // le car : sur son chemin ; il ralentit de ce qu'il reçoit dans son axe, s'écarte un peu de côté (un ressort le remet
      // dans sa file : autocar.js), feux de détresse
      const o = b.src, dvx = Jx * mb, dvz = Jz * mb;
      o.v = Math.max(0, o.v + dvx * o.ax + dvz * o.az);
      o.decV += borne(dvx * o.az - dvz * o.ax, -0.35, 0.35);
      o.cogner(null, S.nx, S.nz, -vn > 3 ? 1 : 0.4);
    } else { b.vx += Jx * mb; b.vz += Jz * mb; b.w += (rbz * Jx - rbx * Jz) * ib; }
    D.apres[0] = a.vx; D.apres[1] = a.vz; D.apres[2] = a.w; D.apres[3] = b.vx; D.apres[4] = b.vz; D.apres[5] = b.w;
    if (a.mode === 'mene') a.touche = true;
    if (b.mode === 'mene' && b.type === 'joueur') b.touche = true;
    this.nChocs++;
    // (ce qu'a reçu le véhicule conduit, en vitesse et en rotation)
    if (a.conduit) { a.dvChoc = Math.max(a.dvChoc, Math.hypot(Jx, Jz) * ma); a.dwChoc = Math.max(a.dwChoc, Math.abs(D.apres[2] - D.avant[2])); }
    if (a.genre === 'velo') { a.vnChoc = Math.max(a.vnChoc, -vn); a.dvx -= Jx * ma; a.dvz -= Jz * ma; }
    if (b.conduit) { b.dvChoc = Math.max(b.dvChoc, Math.hypot(Jx, Jz) * mb); b.dwChoc = Math.max(b.dwChoc, Math.abs(D.apres[5] - D.avant[5])); }
    if (this.trace) this.trace.push({ a: a.type, b: b.type, ma: a.m, mb: b.m, Ia: a.I, Ib: b.I, fa: a.fixe, fb: b.fixe || menee, avant: D.avant.slice(), apres: D.apres.slice(), vn, jn, jt, e, t: this.t, pa: [a.x, a.z], pb: [b.x, b.z], p: [S.px, S.pz] }); // (les bancs : chaque impulsion)
    // la caisse d'une voiture de la départementale encaisse (vehicules.js : secousse) ; le son, les éclats, la caméra
    const k = Math.min(1, -vn / 12);
    if (b.src.encaisser && !mur) b.src.encaisser(S.nx, S.nz, k);
    // (le véhicule conduit : son choc, comme contre un mur, vehicules.js chocVu : ce que lisent les bancs « sans choc »)
    if (a.conduit) a.src.p.chocVu = Math.max(a.src.p.chocVu, k);
    if (b.conduit) b.src.p.chocVu = Math.max(b.src.p.chocVu, k);
    if (-vn > 0.6 && (this.t - Math.max(a.tSon, b.tSon) > 0.3 || k > 0.4)) { a.tSon = b.tSon = this.t; this.c.choc(a, b, k, S.px, S.pz); }
    return jn;
  }

  // (les bancs) lance un véhicule posé (un véhicule du joueur garé, une voiture garée) à la vitesse (vx, vz), roues libres
  lancer(c, vx, vz, w = 0) {
    if (c.mode === 'pose') this.lire(c);
    this.lacher(c); c.vx = vx; c.vz = vz; c.w = w; c.frein = 'roule'; this.ecrire(c, 0);
  }
  // repousse un cercle (x, z, rayon r : un passant, le joueur à pied) hors des corps lâchés (main.js : horsDesVehicules)
  repousser(p, r) {
    const L = this.libres;
    for (let i = 0; i < L.length; i++) {
      const c = L[i];
      if (Math.abs(p.x - c.x) > c.R + r || Math.abs(p.z - c.z) > c.R + r || autreEtage(p.x, p.z, p.y, c.y)) continue;
      const sx = Math.sin(c.h), cz = Math.cos(c.h), dx = p.x - c.x, dz = p.z - c.z;
      const lo = dx * sx + dz * cz, la = dx * cz - dz * sx, ql = borne(lo, -c.hl, c.hl), qt = borne(la, -c.hw, c.hw);
      const ex = lo - ql, et = la - qt, d = Math.hypot(ex, et);
      if (d >= r) continue;
      let nl, nt, k;
      if (d > 1e-6) { nl = ex / d; nt = et / d; k = r - d; }
      else { const fl = c.hl - Math.abs(lo), ft = c.hw - Math.abs(la); if (fl < ft) { nl = Math.sign(lo) || 1; nt = 0; k = fl + r; } else { nl = 0; nt = Math.sign(la) || 1; k = ft + r; } }
      p.x += (nl * sx + nt * cz) * k; p.z += (nl * cz - nt * sx) * k;
    }
  }
}

// Deux boîtes tournées se recouvrent-elles ? (les axes séparateurs : les deux axes de chacune) ; si oui, S : la normale
// (de a vers b), la profondeur (le plus petit recouvrement), le point de contact (l'arête de la boîte qui entre, coupée par
// les côtés de la face qu'elle touche, ses points enfoncés)
function sat(a, b) {
  const sa = Math.sin(a.h), ca = Math.cos(a.h), sb = Math.sin(b.h), cb = Math.cos(b.h);
  const dx = b.x - a.x, dz = b.z - a.z;
  let best = 1e9, ux = 0, uz = 0, refA = true, refF = true;
  for (let k = 0; k < 4; k++) {
    // (les axes : le cap de a, son côté, le cap de b, son côté ; f = (sin, cos), l = (cos, -sin))
    const x = k === 0 ? sa : k === 1 ? ca : k === 2 ? sb : cb, z = k === 0 ? ca : k === 1 ? -sa : k === 2 ? cb : -sb;
    const ra = a.hl * Math.abs(sa * x + ca * z) + a.hw * Math.abs(ca * x - sa * z);
    const rb = b.hl * Math.abs(sb * x + cb * z) + b.hw * Math.abs(cb * x - sb * z);
    const d = dx * x + dz * z, o = ra + rb - Math.abs(d);
    if (o <= 0) return false;
    // (les axes de a d'abord ; ceux de b seulement s'ils sont nettement meilleurs : pas de bascule d'une image à l'autre)
    if (k < 2 ? o < best : o < best * 0.95 - 0.002) { best = o; const s = d < 0 ? -1 : 1; ux = x * s; uz = z * s; refA = k < 2; refF = k === 0 || k === 2; }
  }
  S.nx = ux; S.nz = uz; S.d = best;
  // la boîte de référence (celle dont l'axe sépare le moins) et celle qui entre ; n de la référence vers l'autre
  const R = refA ? a : b, I = refA ? b : a, nx = refA ? ux : -ux, nz = refA ? uz : -uz;
  const rs = Math.sin(R.h), rc = Math.cos(R.h), is = Math.sin(I.h), ic = Math.cos(I.h);
  // la face de référence : son étendue le long de n (eN) ; ses côtés : l'autre axe (t), son étendue (eT)
  const eN = refF ? R.hl : R.hw, eT = refF ? R.hw : R.hl, tx = refF ? rc : rs, tz = refF ? -rs : rc;
  // la face de celle qui entre la plus opposée à n : sa normale (l'un de ses quatre côtés), son milieu, sa direction
  const dF = is * nx + ic * nz, dL = ic * nx - is * nz;
  let fx, fz, fe, gx, gz, ge;
  if (Math.abs(dF) > Math.abs(dL)) { const s = dF > 0 ? -1 : 1; fx = is * s; fz = ic * s; fe = I.hl; gx = ic; gz = -is; ge = I.hw; }
  else { const s = dL > 0 ? -1 : 1; fx = ic * s; fz = -is * s; fe = I.hw; gx = is; gz = ic; ge = I.hl; }
  const mx = I.x + fx * fe, mz = I.z + fz * fe;
  // l'arête, de m - g ge à m + g ge, coupée par les côtés de la face de référence (|(p - R) . t| <= eT)
  const p0 = (mx - R.x) * tx + (mz - R.z) * tz, dp = (gx * tx + gz * tz) * ge;
  let u0 = -1, u1 = 1;
  if (Math.abs(dp) > 1e-9) {
    const ua = (-eT - p0) / dp, ub = (eT - p0) / dp;
    u0 = Math.max(-1, Math.min(ua, ub)); u1 = Math.min(1, Math.max(ua, ub));
  } else if (Math.abs(p0) > eT) { u0 = 1; u1 = -1; }
  let sx = 0, sz = 0, nk = 0;
  if (u0 <= u1) for (let q = 0; q < 2; q++) {
    const u = q ? u1 : u0, px = mx + gx * ge * u, pz = mz + gz * ge * u;
    const sep = (px - R.x) * nx + (pz - R.z) * nz - eN;
    if (sep < 0) { sx += px; sz += pz; nk++; }
  }
  if (nk) { S.px = sx / nk; S.pz = sz / nk; }
  else { S.px = R.x + nx * (eN - best / 2); S.pz = R.z + nz * (eN - best / 2); } // (une arête qui croise sans coin dedans)
  return true;
}
export { sat as recouvrement, S as CONTACT };
