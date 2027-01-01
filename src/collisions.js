// Collisions au sol, en 2D : boîtes alignées (bâtiments, troncs, murets), rangs de vigne,
// limites du monde. Grille de 8 m pour ne tester que les obstacles proches.
// Une boîte peut ne compter qu'en dessous d'une hauteur (sous : les piédroits du tunnel de la Garenne, qu'on longe sur la
// route, pas sur la colline au-dessus) ou qu'au-dessus (sur : les parapets de ses têtes, qui retiennent au bord de la
// tranchée ceux qui viennent de la colline, et sous lesquels passe la route) ; resoudre et dedans reçoivent la hauteur de
// celui qui demande (ses pieds, ses roues ; sans elle, 0 : la route).
import { permis, ramener, SORTIE, surTunnel, GARENNE } from './relief.js';

const CASE = 8;
export const LIMITE = 186;
// Ce qu'on franchit à pied (saut.js : sauter et enjamber ; Teddy, 18/12/2026) : une boîte qui dit sa hauteur (b.h, en
// mètres, du sol au dessus de l'obstacle : les murets bas, les barrières, les clôtures, les rambardes) jusqu'à H_MAX.
// Sans hauteur notée (0), une boîte arrête toujours : les murs, les haies, les grilles et les portails hauts, les troncs,
// le mobilier, les véhicules garés.
export const H_MAX = 1.1;
export const franchissable = b => b.h > 0 && b.h <= H_MAX + 0.01;

export class Collisions {
  constructor() {
    this.boites = [];
    this.cases = new Map();
    this.parcelles = [];
    this.vu = 0;
    this.nx = 0; this.nz = 0; // normale du dernier contact
    this.rang = { x0: 0, z0: 0, x1: 0, z1: 0, vu: 0 };
  }
  cle(ix, iz) { return (ix + 512) * 1024 + (iz + 512); }

  boite(x0, z0, x1, z1) {
    const b = { x0, z0, x1, z1, vu: 0, sous: Infinity, sur: -Infinity, h: 0 }; // (elle compte pour qui est entre sur et sous ; h : franchissable)
    this.boites.push(b);
    for (let ix = Math.floor(x0 / CASE); ix <= Math.floor(x1 / CASE); ix++)
      for (let iz = Math.floor(z0 / CASE); iz <= Math.floor(z1 / CASE); iz++) {
        const k = this.cle(ix, iz);
        let l = this.cases.get(k);
        if (!l) this.cases.set(k, l = []);
        l.push(b);
      }
    return b;
  }
  boiteC(cx, cz, w, d) { return this.boite(cx - w / 2, cz - d / 2, cx + w / 2, cz + d / 2); }
  // Une boîte tournée (les maisons du village du château, tournées vers lui) : centre, largeur w et profondeur d dans son
  // repère, tourné de rot autour de la verticale comme le décor (modeles.js : x' = x cos + z sin, z' = z cos - x sin).
  // Rangée dans la grille par son enveloppe (x0..z1), qui sert aussi à la caméra.
  boiteO(cx, cz, w, d, rot) {
    const co = Math.cos(rot), si = Math.sin(rot), ex = (Math.abs(co) * w + Math.abs(si) * d) / 2, ez = (Math.abs(si) * w + Math.abs(co) * d) / 2;
    const b = this.boite(cx - ex, cz - ez, cx + ex, cz + ez);
    b.o = { cx, cz, hw: w / 2, hd: d / 2, co, si };
    return b;
  }
  // la boîte d'un objet posé à la hauteur y (une voiture garée) : au-dessus du tunnel de la Garenne, elle ne compte qu'à
  // son étage (sur la colline, elle n'arrête pas qui passe dessous ; dans le tunnel, pas qui marche dessus)
  etager(b, y) {
    if (!surTunnel((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2, 4)) return b;
    if (y > GARENNE.etage) { b.sur = GARENNE.etage; b.sous = Infinity; } else { b.sous = GARENNE.etage; b.sur = -Infinity; }
    return b;
  }
  // remet une boîte retirée (mission 4 : un objet du parvis du chai, rangé la veille des portes ouvertes, revenu le lendemain)
  remettre(b) {
    if (this.boites.includes(b)) return b;
    this.boites.push(b);
    for (let ix = Math.floor(b.x0 / CASE); ix <= Math.floor(b.x1 / CASE); ix++)
      for (let iz = Math.floor(b.z0 / CASE); iz <= Math.floor(b.z1 / CASE); iz++) {
        const k = this.cle(ix, iz);
        let l = this.cases.get(k);
        if (!l) this.cases.set(k, l = []);
        l.push(b);
      }
    return b;
  }
  // retire une boîte (une voiture garée qu'on vient de prendre, main.js)
  retirer(b) {
    const i = this.boites.indexOf(b);
    if (i >= 0) this.boites.splice(i, 1);
    for (const l of this.cases.values()) { const k = l.indexOf(b); if (k >= 0) l.splice(k, 1); }
  }

  // Pousse le cercle (p.x, p.z, r) hors d'une boîte. Renvoie true s'il y avait contact.
  pousser(p, r, b) {
    if (b.o) return this.pousserO(p, r, b.o);
    const cx = p.x < b.x0 ? b.x0 : p.x > b.x1 ? b.x1 : p.x;
    const cz = p.z < b.z0 ? b.z0 : p.z > b.z1 ? b.z1 : p.z;
    const dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
    if (d2 >= r * r) return false;
    if (d2 > 1e-9) {
      const d = Math.sqrt(d2), k = (r - d) / d;
      p.x += dx * k; p.z += dz * k; this.nx = dx / d; this.nz = dz / d;
    } else {
      const g = p.x - b.x0, dr = b.x1 - p.x, h = p.z - b.z0, bas = b.z1 - p.z, m = Math.min(g, dr, h, bas);
      if (m === g) { p.x = b.x0 - r; this.nx = -1; this.nz = 0; }
      else if (m === dr) { p.x = b.x1 + r; this.nx = 1; this.nz = 0; }
      else if (m === h) { p.z = b.z0 - r; this.nx = 0; this.nz = -1; }
      else { p.z = b.z1 + r; this.nx = 0; this.nz = 1; }
    }
    return true;
  }

  // la même chose contre une boîte tournée : dans son repère, puis retour dans celui du monde
  pousserO(p, r, o) {
    const dx = p.x - o.cx, dz = p.z - o.cz;
    let lx = dx * o.co - dz * o.si, lz = dx * o.si + dz * o.co, nx, nz;
    const qx = lx < -o.hw ? -o.hw : lx > o.hw ? o.hw : lx, qz = lz < -o.hd ? -o.hd : lz > o.hd ? o.hd : lz;
    const ex = lx - qx, ez = lz - qz, d2 = ex * ex + ez * ez;
    if (d2 >= r * r) return false;
    if (d2 > 1e-9) { const d = Math.sqrt(d2), k = (r - d) / d; lx += ex * k; lz += ez * k; nx = ex / d; nz = ez / d; }
    else {
      const m = Math.min(o.hw - lx, lx + o.hw, o.hd - lz, lz + o.hd);
      if (m === o.hw - lx) { lx = o.hw + r; nx = 1; nz = 0; } else if (m === lx + o.hw) { lx = -o.hw - r; nx = -1; nz = 0; }
      else if (m === o.hd - lz) { lz = o.hd + r; nx = 0; nz = 1; } else { lz = -o.hd - r; nx = 0; nz = -1; }
    }
    p.x = o.cx + lx * o.co + lz * o.si; p.z = o.cz + lz * o.co - lx * o.si;
    this.nx = nx * o.co + nz * o.si; this.nz = nz * o.co - nx * o.si;
    return true;
  }

  // Résout un cercle contre tout le décor proche. Renvoie true en cas de contact. sansVehicules : sans les boîtes des
  // véhicules garés (b.vehicule : chocs.js les heurte comme des corps, d'après leurs masses ; un véhicule qui a son corps
  // les traverse ici, Teddy, 01/12/2026). y : la hauteur du cercle (les boîtes qui ne comptent qu'à un étage : sous, sur)
  resoudre(p, r, sansVehicules = false, y = 0) {
    let touche = false;
    this.vu++;
    const ix0 = Math.floor((p.x - r) / CASE), ix1 = Math.floor((p.x + r) / CASE);
    const iz0 = Math.floor((p.z - r) / CASE), iz1 = Math.floor((p.z + r) / CASE);
    for (let ix = ix0; ix <= ix1; ix++) for (let iz = iz0; iz <= iz1; iz++) {
      const l = this.cases.get(this.cle(ix, iz));
      if (!l) continue;
      for (let i = 0; i < l.length; i++) {
        const b = l[i];
        if (b.vu === this.vu || b.fantome || (sansVehicules && b.vehicule) || y >= b.sous || y < b.sur) continue; // fantome : compte pour la caméra (dedans), n'arrête personne
        b.vu = this.vu;
        if (this.pousser(p, r, b)) touche = true;
      }
    }
    // on va partout, collines comprises, jusqu'au bord de ce qu'on peut parcourir (relief.js : permis) ; au-delà, on y revient
    if ((p.x < -LIMITE || p.x > LIMITE || p.z < -LIMITE || p.z > LIMITE) && !permis(p.x, p.z, r)) {
      ramener(p.x, p.z, r);
      p.x = SORTIE.x; p.z = SORTIE.z; this.nx = SORTIE.nx; this.nz = SORTIE.nz;
      touche = true;
    }
    return touche;
  }

  // Le cercle (x, z, r) touche-t-il une boîte qu'on ne franchit pas (ou le bord du monde) ? Sans rien pousser (saut.js :
  // le chemin d'un franchissement ne passe que par-dessus des obstacles bas ; les véhicules garés comptent)
  bloque(x, z, r, y = 0) {
    const ix0 = Math.floor((x - r) / CASE), ix1 = Math.floor((x + r) / CASE), iz0 = Math.floor((z - r) / CASE), iz1 = Math.floor((z + r) / CASE);
    for (let ix = ix0; ix <= ix1; ix++) for (let iz = iz0; iz <= iz1; iz++) {
      const l = this.cases.get(this.cle(ix, iz));
      if (!l) continue;
      for (let i = 0; i < l.length; i++) {
        const b = l[i];
        if (b.fantome || y >= b.sous || y < b.sur || franchissable(b)) continue;
        if (b.o) {
          const o = b.o, dx = x - o.cx, dz = z - o.cz, lx = dx * o.co - dz * o.si, lz = dx * o.si + dz * o.co;
          const ex = lx - (lx < -o.hw ? -o.hw : lx > o.hw ? o.hw : lx), ez = lz - (lz < -o.hd ? -o.hd : lz > o.hd ? o.hd : lz);
          if (ex * ex + ez * ez < r * r) return true;
        } else {
          const cx = x < b.x0 ? b.x0 : x > b.x1 ? b.x1 : x, cz = z < b.z0 ? b.z0 : z > b.z1 ? b.z1 : z;
          if ((x - cx) * (x - cx) + (z - cz) * (z - cz) < r * r) return true;
        }
      }
    }
    return (x < -LIMITE || x > LIMITE || z < -LIMITE || z > LIMITE) && !permis(x, z, r);
  }

  // Un point est-il dans un bâtiment ? (sert à garder la caméra dehors ; y : la hauteur de ce qu'elle suit)
  dedans(x, z, y = 0) {
    const l = this.cases.get(this.cle(Math.floor(x / CASE), Math.floor(z / CASE)));
    if (!l) return false;
    for (let i = 0; i < l.length; i++) {
      const b = l[i];
      if (!b.haut || x < b.x0 || x > b.x1 || z < b.z0 || z > b.z1 || y >= b.sous || y < b.sur) continue;
      if (!b.o) return true;
      const o = b.o, dx = x - o.cx, dz = z - o.cz;
      if (Math.abs(dx * o.co - dz * o.si) < o.hw && Math.abs(dx * o.si + dz * o.co) < o.hd) return true;
    }
    return false;
  }

  // Ce qui masque la caméra sans être un bâtiment (01/01/2027, audit CPT-7 : un camion garé, une pile de palox, un car, un
  // mur de jardin) : la hauteur estimée (m) de la plus haute boîte qui contient le point, 0 sinon. Une boîte ne dit pas sa
  // hauteur (b.h ne sert qu'à ce qu'on franchit) : on la devine à son emprise. Un véhicule de plus de 5,5 m (camion, car) et
  // tout ce qui fait au moins 1 m sur 2,5 m : 3,2 m ; un mur ou une haie (long de 3 m au moins, mince) : 2,1 m ; le reste
  // (voitures, bancs, poteaux, troncs, bornes, ce qu'on enjambe) ne masque pas. Rien d'alloué.
  masque(x, z, y = 0) {
    const l = this.cases.get(this.cle(Math.floor(x / CASE), Math.floor(z / CASE)));
    if (!l) return 0;
    let H = 0;
    for (let i = 0; i < l.length; i++) {
      const b = l[i];
      if (b.haut || b.fantome || b.h > 0 || x < b.x0 || x > b.x1 || z < b.z0 || z > b.z1 || y >= b.sous || y < b.sur) continue;
      const o = b.o;
      let w = b.x1 - b.x0, d = b.z1 - b.z0;
      if (o) { const dx = x - o.cx, dz = z - o.cz; if (Math.abs(dx * o.co - dz * o.si) >= o.hw || Math.abs(dx * o.si + dz * o.co) >= o.hd) continue; w = o.hw * 2; d = o.hd * 2; }
      const grand = w > d ? w : d, petit = w > d ? d : w;
      const h = b.vehicule ? (grand > 5.5 ? 3.2 : 0) : petit >= 1 && grand >= 2.5 ? 3.2 : grand >= 3 ? 2.1 : 0;
      if (h > H) H = h;
    }
    return H;
  }

  // Parcelle de vigne : rangs parallèles à z, espacés de « ecart »
  parcelle(x0, z0, x1, z1, ecart) {
    const larg = x1 - x0 - 1.2, n = Math.floor(larg / ecart) + 1;
    const q = { x0, z0, x1, z1, ecart, n, xr: x0 + 0.6 + (larg - (n - 1) * ecart) / 2, zr0: z0 + 2.5, zr1: z1 - 2.5 };
    this.parcelles.push(q);
    return q;
  }
  // Contact avec un rang (et poussée si bloquer). Les rangs font 0,64 m de large.
  rangs(p, r, bloquer) {
    for (let i = 0; i < this.parcelles.length; i++) {
      const q = this.parcelles[i];
      if (p.x < q.x0 - r || p.x > q.x1 + r || p.z < q.zr0 - r || p.z > q.zr1 + r) continue;
      let k = Math.round((p.x - q.xr) / q.ecart);
      if (k < 0) k = 0; else if (k >= q.n) k = q.n - 1;
      const rx = q.xr + k * q.ecart, b = this.rang;
      b.x0 = rx - 0.32; b.x1 = rx + 0.32; b.z0 = q.zr0; b.z1 = q.zr1;
      if (bloquer) { if (this.pousser(p, r, b)) return true; }
      else {
        const cx = p.x < b.x0 ? b.x0 : p.x > b.x1 ? b.x1 : p.x, cz = p.z < b.z0 ? b.z0 : p.z > b.z1 ? b.z1 : p.z;
        if ((p.x - cx) ** 2 + (p.z - cz) ** 2 < r * r) return true;
      }
    }
    return false;
  }
}
