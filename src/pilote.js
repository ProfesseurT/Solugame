// Conduite assistée au doigt : tant que le doigt est posé sans tourner, le véhicule suit l'itinéraire de la mission
// (sur la file de droite), règle sa vitesse dans les virages, ralentit derrière une voiture et s'arrête à la destination.
// Le joueur reprend la main dès qu'il glisse le doigt sur le côté (main.js).
import { borne } from './outils.js';
import { procheRoute, procheGarenne } from './relief.js';

const VOIE = 1.6;          // décalage vers la droite de l'itinéraire sur la départementale (on roule à droite)
// segment le long de la départementale (z = 10), ou de la route du château (relief.js : ROUTE ; mission 4, la livraison du
// château : les voitures du château descendent sur l'autre file, village.js), ou de la route de la Garenne et son tunnel
// (relief.js : GARENNE ; le car de la ligne 12 y passe)
const surChateau = p => procheRoute(p[0], p[1], 2).d < 1;
const surGarenne = p => procheGarenne(p[0], p[1], 2) < 1.2;
const surRoute = (a, b) => (Math.abs(a[1] - 10) < 2.5 && Math.abs(b[1] - 10) < 2.5) || (a[1] < 0 && surChateau(a) && surChateau(b)) || (surGarenne(a) && surGarenne(b));
const CROISIERE = { tracteur: 9.5, van: 12.5, voiture: 14, enjambeur: 6.8, velo: 5, car: 10 }; // vitesse de croisière (m/s ; un vélo : la sienne, tr.croisiere)
const SONDE = { x: 0, z: 0 }; // point d'essai devant ou derrière le véhicule (demi-tour)
const COINS = [0, 0.8, -0.8]; // milieu et coins du pare-chocs, sondés pendant un demi-tour
// la commande rendue (la même à chaque appel : main.js la lit aussitôt ; jusqu'à trois appels par image pour l'enjambeur)
const CMD = { gaz: 0, braq: 0 };
const cmd = (gaz, braq) => { CMD.gaz = gaz; CMD.braq = braq; return CMD; };

// l'itinéraire décalé sur la file de droite de la départementale (ailleurs, chemins et rues étroites : au milieu)
function decaler(route) {
  const n = route.length, out = [];
  for (let i = 0; i < n; i++) {
    let rx = 0, rz = 0, m = 0;
    for (const [a, b] of [[i - 1, i], [i, i + 1]]) {
      if (a < 0 || b >= n) continue;
      const dx = route[b][0] - route[a][0], dz = route[b][1] - route[a][1], l = Math.hypot(dx, dz) || 1, k = surRoute(route[a], route[b]) ? VOIE : 0;
      rx += -dz / l * k; rz += dx / l * k; m++; // droite de la direction (dx, dz)
    }
    // jusqu'au bout sur sa file (un arrêt au bord de la départementale) ; hors de la départementale, rien ne bouge
    const k = !m ? 0 : 1 / m;
    out.push({ x: route[i][0] + rx * k, z: route[i][1] + rz * k });
  }
  return out;
}

export class Pilote {
  constructor() { this.route = null; this.P = null; this.i = 0; this.actif = false; this.demi = null; this.decal = 0; } // (decal : de combien on se décale à gauche pour doubler un cycliste)
  // nouvel itinéraire (ou aucun) : on repart du segment le plus proche
  prendre(route) {
    if (route === this.route) return;
    this.route = route; this.P = route && route.length > 1 ? decaler(route) : null; this.i = -1; this.demi = null;
  }
  // la distance du point (x, z) à l'itinéraire, sur les six segments devant nous
  ecartChemin(x, z) {
    const P = this.P;
    let d = 1e9;
    for (let k = Math.max(0, this.i); k < P.length - 1 && k < this.i + 6; k++) {
      const A = P[k], B = P[k + 1], ex = B.x - A.x, ez = B.z - A.z, t = borne(((x - A.x) * ex + (z - A.z) * ez) / (ex * ex + ez * ez || 1), 0, 1);
      d = Math.min(d, Math.hypot(A.x + ex * t - x, A.z + ez * t - z));
    }
    return d;
  }
  // position de p projetée sur le segment i : paramètre (0 au début, 1 à la fin)
  param(i, p) {
    const A = this.P[i], B = this.P[i + 1], dx = B.x - A.x, dz = B.z - A.z, l2 = dx * dx + dz * dz || 1;
    return ((p.x - A.x) * dx + (p.z - A.z) * dz) / l2;
  }
  // commande { gaz, braq } pour le véhicule tr (Tracteur de vehicules.js) vers la cible de la mission, ou null.
  // serre : suivre au plus près un itinéraire tracé pour lui (l'enjambeur engagé dans une parcelle : ses passages et ses
  // demi-tours dans les tournières, plus larges que son braquage) : point visé plus proche, jamais de demi-tour en trois
  // temps
  commande(tr, genre, cible, voitures, col, serre = false) {
    const P = this.P;
    this.actif = false;
    if (!P) return null;
    const pos = tr.pos;
    // segment de départ : le plus proche du véhicule ; ensuite on avance quand on a dépassé le bout du segment
    if (this.i < 0) {
      let dmin = 1e9;
      for (let i = 0; i < P.length - 1; i++) {
        const t = borne(this.param(i, pos), 0, 1), x = P[i].x + (P[i + 1].x - P[i].x) * t, z = P[i].z + (P[i + 1].z - P[i].z) * t;
        const d = Math.hypot(x - pos.x, z - pos.z);
        if (d < dmin) { dmin = d; this.i = i; }
      }
    }
    while (this.i < P.length - 2 && this.param(this.i, pos) > 1) this.i++;
    // loin de l'itinéraire (on est parti ailleurs) : pas d'assistance, on reprendra en revenant dessus
    {
      const A = P[this.i], B = P[this.i + 1], t0 = borne(this.param(this.i, pos), 0, 1);
      const ecart = Math.hypot(A.x + (B.x - A.x) * t0 - pos.x, A.z + (B.z - A.z) * t0 - pos.z);
      if (ecart > 15) { this.i = -1; return null; }
    }
    // point visé à L mètres devant, le long de l'itinéraire
    const av = Math.abs(tr.v), L = serre ? 2.6 + av * 0.45 : 5.5 + av * 0.65;
    let i = this.i, t = borne(this.param(i, pos), 0, 1), reste = L;
    let x = P[i].x + (P[i + 1].x - P[i].x) * t, z = P[i].z + (P[i + 1].z - P[i].z) * t;
    while (reste > 0) {
      const B = P[i + 1], d = Math.hypot(B.x - x, B.z - z);
      if (d >= reste || i >= P.length - 2) { const k = d > 1e-6 ? Math.min(1, reste / d) : 0; x += (B.x - x) * k; z += (B.z - z) * k; break; }
      reste -= d; x = B.x; z = B.z; i++;
    }
    // un cycliste devant, dans notre file (velos.js) : on le double en se décalant vers la gauche (1,2 m entre lui et nous),
    // si rien n'arrive en face sur la départementale ; sinon on le suit (plus bas). Le point visé est décalé d'autant.
    let decalC = 0, besoinMax = 0;
    const h0 = tr.h, s0 = Math.sin(h0), c0 = Math.cos(h0);
    if (!serre) {
      if (tr.demiL === undefined) { tr.demiL = Math.max(...tr.m.dims.emprise.map(e => Math.max(-e[0], e[1]))); tr.nez = Math.max(...tr.d.off) + tr.d.r; }
      for (let k = 0; k < voitures.length; k++) {
        const v = voitures[k];
        if (!v.velo) continue;
        // (la : de côté, par rapport à la ligne qu'on suivait avant de se décaler)
        const ex = v.x - pos.x, ez = v.z - pos.z, lo = ex * s0 + ez * c0, la = ex * c0 - ez * s0 + this.decal;
        if (lo > -6 && lo < 26 && la < 0.6 && la > -(tr.demiL + 2.5)) besoinMax = Math.max(besoinMax, la + tr.demiL + 1.25);
      }
      // (pas un nouveau dépassement à moins de 40 m de la destination : on s'y arrête à 4,2 m, décalé d'autant si l'on était
      // en train de doubler ; à la mairie, la remorque arrivait ainsi jusqu'à 2 m trop près de la palette et le chariot ne
      // pouvait plus la prendre, la conduite assistée arrêtée : JOURNAL, lot 45. Un dépassement commencé plus loin se finit
      // avant ; près du but, on suit le cycliste)
      const presBut = cible && this.decal < 0.3 && Math.hypot(cible.x - pos.x, cible.z - pos.z) < 40;
      if (besoinMax > 0 && besoinMax < 2.6 && !presBut) {
        let face = false;
        if (Math.abs(pos.z - 10) < 4) for (let k = 0; k < voitures.length; k++) { const v = voitures[k]; if (!v.velo && v.sens * s0 < -0.3 && (v.x - pos.x) * s0 > -4 && (v.x - pos.x) * s0 < 75) face = true; }
        if (!face) decalC = besoinMax;
      }
    }
    this.decal += borne(decalC - this.decal, -1.3 / 60, 1.3 / 60);
    if (this.decal > 0.01) { const A = P[i], B = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(B.x - A.x, B.z - A.z) || 1; x += (B.z - A.z) / l * this.decal; z -= (B.x - A.x) / l * this.decal; }
    // poursuite : angle des roues qui amène le véhicule sur le point visé (positif : à gauche)
    const h = tr.h, sx = Math.sin(h), cz = Math.cos(h), dx = x - pos.x, dz = z - pos.z;
    const lon = dx * sx + dz * cz, lat = dx * cz - dz * sx, Ld = Math.hypot(dx, dz) || 1;
    // (le tempérament du dernier pas : en mode sport, retouché, vehicules.js ; sinon celui du véhicule)
    const T = tr.ms > 0 && tr.Te ? tr.Te : tr.T, emp = tr.d.emp, ecartAngle = Math.atan2(lat, lon);
    // le point visé est derrière : demi-tour en trois temps (en avant braqué à gauche, en arrière braqué à droite,
    // puis on repart), comme dans une rue étroite ; on change de temps au bout de l'angle voulu ou contre un obstacle
    // (jamais avec une remorque attelée : en reculant, elle se mettrait en portefeuille ; on tourne en avant, braqué)
    if (!serre && !tr.remorque && !this.demi && Math.abs(ecartAngle) > 1.9 && av < 3) {
      // une voiture tout près qui nous double ou qui roule : on la laisse passer avant de manœuvrer
      let passe = false;
      for (let k = 0; k < voitures.length; k++) { const v = voitures[k]; if (!v.velo && (v.dep || v.v > 0.5) && Math.hypot(v.x - pos.x, v.z - pos.z) < 14) passe = true; }
      // (un car qui arrive vers nous, plus loin : le temps qu'on tourne, il serait là, et attendrait au ras de notre flanc)
      for (let k = 0; k < voitures.length && !passe; k++) { const v = voitures[k]; if (v.demiCar && v.v > 0.5 && (pos.x - v.x) * v.ax + (pos.z - v.z) * v.az > -4 && Math.hypot(v.x - pos.x, v.z - pos.z) < 16 + v.v * 4) passe = true; }
      if (passe) { this.actif = true; return cmd(tr.v > 0.2 ? -1 : tr.v < -0.2 ? 1 : 0, 0); }
      this.demi = { phase: 0, t: 0, h0: h, x: pos.x, z: pos.z, tp: 0 };
    }
    if (this.demi) {
      const D = this.demi, tourne = Math.abs(((h - D.h0 + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      D.t += 1 / 60; D.tp += 1 / 60;
      // coincé (il pousse sans avancer) : on change de temps
      let coince = false;
      if (D.tp > 1.2) { coince = Math.hypot(pos.x - D.x, pos.z - D.z) < 0.35; D.tp = 0; D.x = pos.x; D.z = pos.z; }
      // un obstacle (mur, arbre, poteau) juste devant, ou juste derrière en reculant
      // la place est-elle libre juste devant (s = 1) ou juste derrière (s = -1) : décor, l'autre véhicule, les voitures ;
      // on sonde trois points (milieu et coins)
      const libre = s => {
        const o = s > 0 ? tr.d.off[0] : tr.d.off[1], k = o + s * (tr.d.r + 1.0);
        for (const c of COINS) {
          const px = pos.x + sx * k + cz * c, pz = pos.z + cz * k - sx * c;
          SONDE.x = px; SONDE.z = pz;
          if (col && col.resoudre(SONDE, 0.6)) return false;
          for (const a of tr.autres) for (const ao of a.d.off) if (Math.hypot(px - (a.pos.x + Math.sin(a.h) * ao), pz - (a.pos.z + Math.cos(a.h) * ao)) < a.d.r + 0.6) return false;
          // les voitures : là où elles sont, et là où elles seront dans 1,5 s (une voiture lancée arrive vite)
          for (let j = 0; j < voitures.length; j++) {
            const v = voitures[j], dz = pz - v.z;
            // (le car de la ligne 12 : 12 m de long, dans n'importe quelle direction ; là où il est, et là où il sera dans 1,5 s)
            if (v.demiCar) { const ex = px - v.x, ez = pz - v.z, lo = ex * v.ax + ez * v.az, la = ex * v.az - ez * v.ax; if (lo > -v.demiCar - 0.8 && lo < v.demiCar + 0.8 + Math.abs(v.v) * 1.5 && Math.abs(la) < 1.28 + 0.8) return false; continue; }
            if (Math.abs(dz) > 2.2) continue;
            const a0 = v.x - 1.1, a1 = v.x + 1.1 + Math.abs(v.v) * 1.5 * (v.sens > 0 ? 1 : 0), b0 = v.x - 1.1 - Math.abs(v.v) * 1.5 * (v.sens < 0 ? 1 : 0), b1 = v.x + 1.1;
            const x0 = Math.min(a0, b0), x1 = Math.max(a1, b1), ex = px < x0 ? x0 - px : px > x1 ? px - x1 : 0;
            if (Math.hypot(ex, dz) < 1.6) return false;
          }
        }
        return true;
      };
      // fini quand le point visé est devant ; si l'on recule encore, on freine d'abord (pas d'élan vers un obstacle)
      // (en avant, on ne braque que de 60° à la fois : le nez ne monte pas sur le trottoir d'en face ; on finit le point
      // visé bien devant, pas de travers : dans une rue étroite, ce qui reste de virage pousserait sur le trottoir)
      if (Math.abs(ecartAngle) < 0.6) { this.demi = null; if (tr.v < -0.2) { this.actif = true; return cmd(1, 0); } }
      else if (D.phase === 0) {
        if (D.t > 0.25 && (tourne > 1.05 || !libre(1) || coince || D.t > 7)) { D.phase = 1; D.t = 0; D.tp = 0; D.h0 = h; }
        else { this.actif = true; return cmd(borne((2.2 - tr.v) * 0.9, -1, 1), 1); }
      }
      if (this.demi && D.phase === 1) {
        if (D.t > 0.25 && (!libre(-1) || (D.t > 1 && (tourne > 1.4 || coince)) || D.t > 6)) { D.phase = 0; D.t = 0; D.tp = 0; D.h0 = h; }
        else { this.actif = true; return cmd(tr.v > 0.2 ? -1 : -0.8, -1); }
      }
    }
    let delta = lon > 0.5 ? Math.atan(2 * emp * (lat / Ld) / Ld) : (lat >= 0 ? 1 : -1) * T.braqMax;
    delta = borne(delta, -T.braqMax, T.braqMax);
    const lim = Math.min(T.braqMax, Math.atan(emp * T.alat / Math.max(0.01, av * av)));
    const braq = borne(delta / lim, -1, 1);
    // vitesse : croisière, moins vite en virage, dans les vignes et près de la destination ; derrière une voiture
    // (le mode sport, que le joueur demande en poussant le doigt vers le haut : un peu plus vite, kCroisiere ; vehicules.js)
    let vc = (tr.croisiere || CROISIERE[genre] || 8) * (tr.kCroisiere || 1) * (1 - 0.75 * Math.min(1, Math.abs(delta) / T.braqMax));
    if (lon <= 0.5) vc = 2.2;
    if (tr.vignes) vc = Math.min(vc, T.vmaxVigne * 0.85);
    if (cible) {
      const d = Math.hypot(cible.x - pos.x, cible.z - pos.z);
      vc = Math.min(vc, d < 4.2 ? 0 : Math.sqrt(2 * 2.4 * (d - 4.2)));
    }
    // un autre véhicule du joueur, garé sur le passage : on s'arrête avant (on le contourne à la main) ; mesuré le long de
    // la direction du point visé (pas du capot : pendant un virage, il balaie à côté)
    for (const a of tr.autres) {
      if (a.poussable) continue; // (un vélo laissé là : on le pousse, vehicules.js)
      const ux = dx / Ld, uz = dz / Ld, ex = a.pos.x - pos.x, ez = a.pos.z - pos.z, lo = ex * ux + ez * uz, la = ex * uz - ez * ux;
      if (lo > 0 && lo < 9 && Math.abs(la) < a.d.r + tr.d.r * 0.85) vc = Math.min(vc, lo < 5.5 ? 0 : (lo - 5.5) * 1.2);
    }
    for (let k = 0; k < voitures.length; k++) {
      const v = voitures[k], ex = v.x - pos.x, ez = v.z - pos.z, lo = ex * sx + ez * cz, la = ex * cz - ez * sx;
      // une voiture du château (village.js : sans sens de circulation) : seulement si elle est sur l'itinéraire, devant nous
      // (en tournant dans sa route, celle qui attend au stop, rangée sur le bas-côté, n'y est pas)
      // (le car de la ligne 12, autocar.js : 12 m de long, son milieu plus loin d'autant)
      // (qui vient en face, sur sa file : on ne l'attend que s'il est dans notre couloir, sinon chacun attend l'autre ; le car
      // de la ligne 12 croise ainsi qui fait demi-tour à la placette des Varennes)
      if (v.C !== undefined) {
        const dl = v.demiCar || 0;
        if (v.ax !== undefined && v.ax * sx + v.az * cz < -0.3) {
          // (son avant, le plus près de nous : un car de 12 m, de biais, déborde de son milieu)
          const fx = ex + v.ax * dl, fz = ez + v.az * dl, lf = fx * sx + fz * cz, af = fx * cz - fz * sx, hw = tr.demiL ?? 1.2;
          const devant = (lo > 0 && lo < 20 + dl && Math.abs(la) < hw + 1.4) || (lf > -1 && lf < 16 && Math.abs(af) < hw + 1.4);
          // (il roule : on l'attend ; arrêté, on avance au pas, le temps de se ranger dans sa file, sauf s'il touche presque)
          if (devant) vc = Math.min(vc, v.v > 0.5 ? (Math.min(lo - dl, lf) < 8 ? 0 : 2) : (lf < 3.5 && Math.abs(af) < hw + 1.35 ? 0 : 1.5));
          continue;
        }
        // (la vraie distance, pas sa projection sur notre cap : de travers, en plein demi-tour, un car à 50 m sur l'itinéraire
        // semblait à 13 m)
        const dv = Math.hypot(ex, ez);
        if (lo > 0 && dv < 20 + dl && this.ecartChemin(v.x, v.z) < 2) vc = Math.min(vc, dv < 8 + dl ? 0 : v.v * 0.9);
        continue;
      }
      // un cycliste : là où il sera une fois qu'on se sera décalé ; on le suit à sa vitesse, on s'arrête à 5 m de lui
      // (tombé, son vélo par terre : on passe au pas en le poussant, vehicules.js)
      if (v.poussable) { if (lo > 0 && lo < 30 && Math.abs(la) < (tr.demiL ?? 1.2) + 0.8) vc = Math.min(vc, 2.5 + Math.max(0, lo - 5) * 0.8); continue; }
      if (v.velo) { if (lo > 0 && lo < 20 && Math.abs(la - (decalC - this.decal)) < (tr.demiL ?? 1.2) + 0.55) vc = Math.min(vc, lo < 5 + (tr.nez ?? 2) ? 0 : v.v * 0.92); continue; }
      // (en tournant à gauche, la voiture d'en face arrêtée pour nous laisser passer, de côté, n'est pas devant nous : on ne
      // l'attend pas, sinon chacun attend l'autre)
      if (v.sens * sx < 0 && v.v < 0.5 && Math.abs(la) > 1.2) continue;
      if (lo > 0 && lo < 20 && Math.abs(la) < 2.2) vc = Math.min(vc, lo < 8 ? 0 : v.v * 0.9);
    }
    // céder le passage : au bout d'un chemin ou d'une rue (on roule vers la départementale), on arrive assez lentement
    // pour pouvoir s'arrêter au bord ; on s'y arrête tant qu'une voiture arrive, d'un côté ou de l'autre (environ 4 s
    // d'avance)
    const bord = Math.abs(pos.z - 10) - 6.2;
    if (bord > -1.5 && bord < 40 && Math.sign(10 - pos.z) * cz > 0.5) {
      let arrive = false;
      for (let k = 0; k < voitures.length; k++) {
        const v = voitures[k];
        // (seulement ce qui roule sur la départementale : un enfant de l'école sur le trottoir de la rue de la place, un
        // cycliste, une voiture du château n'y sont pas, et bloquaient le bas de la rue)
        if (!v.sens || Math.abs(v.z - 10) > 5) continue;
        const ex = (pos.x - v.x) * v.sens; // > 0 : elle vient vers nous
        if (ex > -7 && ex < 7 + v.v * 3.6) { arrive = true; break; }
      }
      const vs = Math.sqrt(2 * 2.4 * Math.max(0, bord));
      vc = Math.min(vc, arrive ? vs : vs + 3);
    }
    // tourner à gauche depuis la départementale (vers les Grands Champs, la rue de la place) : on coupe la file d'en face ;
    // on s'arrête bien avant le coin, encore dans sa file (sinon la voiture d'en face nous voit dans la sienne et s'arrête
    // dans l'entrée du chemin), tant qu'une voiture arrive en face (environ 4 s d'avance)
    if (Math.abs(pos.z - 10) < 3) {
      for (let k = this.i + 1; k < P.length - 1 && k <= this.i + 3; k++) {
        const A = P[k], B = P[k + 1];
        if (Math.abs(A.z - 10) > 3) break;
        if (Math.abs(B.z - 10) < 6 || (B.z - 10) * (pos.z - 10) >= 0) continue;
        const dC = Math.hypot(A.x - pos.x, A.z - pos.z);
        if (dC < 40) {
          for (let j = 0; j < voitures.length; j++) {
            const v = voitures[j], ex = (pos.x - v.x) * v.sens; // > 0 : elle vient vers nous
            // (arrêtée, elle nous laisse passer)
            if (v.sens * sx < 0 && v.v > 0.5 && ex > -5 && ex < 8 + v.v * 4) { vc = Math.min(vc, Math.sqrt(2 * 2.4 * Math.max(0, dC - 9))); break; }
          }
        }
        break;
      }
    }
    const gaz = vc < 0.05 && tr.v < 0.3 ? 0 : borne((vc - tr.v) * 0.9, -1, 1);
    this.actif = true;
    return cmd(gaz, braq);
  }
}

// vitesse de croisière au doigt quand on conduit soi-même (sans itinéraire, ou en tournant)
export const croisiere = genre => CROISIERE[genre] || 8;
