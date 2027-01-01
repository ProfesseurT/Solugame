// Conduite assistée au doigt : tant que le doigt est posé sans tourner, le véhicule suit l'itinéraire de la mission
// (sur la file de droite), règle sa vitesse dans les virages, ralentit derrière une voiture et s'arrête à la destination.
// Le joueur reprend la main dès qu'il glisse le doigt sur le côté (main.js).
import { borne } from './outils.js';
import { procheRoute, procheGarenne, vitesseBosse, zRN, PONT } from './relief.js';
import { COUCHES } from './mobilier.js'; // (les poteaux couchés : on les contourne, ou l'on s'arrête devant)

const VOIE = 1.6;          // décalage vers la droite de l'itinéraire sur la départementale (on roule à droite)
// segment le long de la départementale (z = 10), ou de la route du château (relief.js : ROUTE ; mission 4, la livraison du
// château : les voitures du château descendent sur l'autre file, village.js), ou de la route de la Garenne et son tunnel
// (relief.js : GARENNE ; le car de la ligne 12 y passe)
const surChateau = p => procheRoute(p[0], p[1], 2).d < 1;
const surGarenne = p => procheGarenne(p[0], p[1], 2) < 1.2;
const surRoute = (a, b) => (Math.abs(a[1] - zRN(a[0])) < 2.5 && Math.abs(b[1] - zRN(b[0])) < 2.5) /* (et la nationale : son axe tourne, relief.js) */ || (a[1] < 0 && surChateau(a) && surChateau(b)) || (surGarenne(a) && surGarenne(b));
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

// (le sens où va ce qui roule : une voiture de la départementale, son sens ; une voiture du château, le car, leur axe)
const dirX = v => v.ax ?? v.sens ?? 0, dirZ = v => v.az ?? 0;
// une voiture, une voiture du château, le car (pas un cycliste, ni un enfant de l'école)
const roule = v => !v.velo && (v.zVoie !== undefined || v.C !== undefined);
const ATTENTE = 3; // s : combien de temps attendre, avant un demi-tour, qu'une voiture arrêtée dans la voie où l'on va tourner reparte
const PATIENCE = 6; // s : arrêtés l'un pour l'autre, combien de temps avant de se faufiler
const DEMI_REM = 1.25; // la demi-largeur de la remorque, un peu de marge (m)
const MARGE_GAREE = 2.35; // m, de l'axe de l'attelage à une voiture garée
const LARGE = 1.1, LARGE_MAX = 1.0; // attelé, dans un virage : m vers l'extérieur par radian, et au plus
export class Pilote {
  // (decal : de combien on se décale à gauche pour doubler un cycliste, ou contourner un poteau couché ; cede : on attend
  // exprès, de laisser passer quelqu'un (les bancs : ce n'est pas un blocage) ; attente : depuis quand on attend, avant un
  // demi-tour, qu'une voiture arrêtée en face s'en aille ; prog : où l'on était il y a un instant, pour se savoir coincé)
  constructor() { this.route = null; this.P = null; this.i = 0; this.actif = false; this.demi = null; this.decal = 0; this.cede = false; this.attente = 0; this.prog = { t: 0, x: 0, z: 0 }; this.cdx = 0; this.cdz = 1; this.tVelo = 0; this.patience = 0; this.px = 0; this.pz = 0; this.large = 0; this.garees = []; this.ici = 0; this.tMur = 0; this.mur = 0; this.tenuMur = 0; this.dt = 1 / 60; }
  // (on a attendu assez longtemps, on s'est faufilé, et rien n'a bougé : ce n'est plus céder le passage)
  get lasse() { return this.patience > PATIENCE + 6; }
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
      const dk = Math.hypot(A.x + ex * t - x, A.z + ez * t - z);
      if (dk < d) { d = dk; const l = Math.hypot(ex, ez) || 1; this.cdx = ex / l; this.cdz = ez / l; } // (le sens de l'itinéraire à cet endroit)
    }
    return d;
  }
  // l'itinéraire à d mètres de nous le long de lui (derrière : négatif) : le point (qx, qz), le sens (qa ; qs, qc)
  aDistance(d) {
    const P = this.P; let i = this.i, r = this.ici + d;
    while (r < 0 && i > 0) { i--; r += Math.hypot(P[i + 1].x - P[i].x, P[i + 1].z - P[i].z); }
    let l = 1;
    for (;; i++) { l = Math.hypot(P[i + 1].x - P[i].x, P[i + 1].z - P[i].z); if (r <= l || i >= P.length - 2) break; r -= l; }
    this.qs = (P[i + 1].x - P[i].x) / (l || 1); this.qc = (P[i + 1].z - P[i].z) / (l || 1); this.qa = Math.atan2(this.qs, this.qc);
    r = borne(r, 0, l); this.qx = P[i].x + this.qs * r; this.qz = P[i].z + this.qc * r;
  }
  // décalé de o m (à gauche : positif), l'attelage passe-t-il entre les murs, de 3 m derrière à 12 m devant ?
  passe(o, col, y) {
    // (tous les 70 cm : à 1,5 m, un cercle de 40 cm passait entre deux pas à côté d'un réverbère sans le voir)
    for (let d = -3; d <= 12; d += 0.7) {
      this.aDistance(d);
      for (let c = -1; c <= 1; c += 2) { const l = o + c * DEMI_REM; SONDE.x = this.qx + this.qc * l; SONDE.z = this.qz - this.qs * l; if (col.resoudre(SONDE, 0.4, false, y)) return false; }
      // (27/12/2026 : ni les voitures garées. Pris au large au virage des Merisiers, le nez du tracteur en accrochait une,
      // garée en épi : le nez balaie plus large que la remorque, d'où la marge)
      const X = this.qx + this.qc * o, Z = this.qz - this.qs * o, G = this.garees;
      for (let k = 0; k < G.length; k++) {
        const g = G[k], ex = X - g.x, ez = Z - g.z;
        if (ex * ex + ez * ez > 36) continue;
        const s = Math.sin(g.h), c = Math.cos(g.h), lo = Math.max(0, Math.abs(ex * s + ez * c) - 2.1), la = Math.max(0, Math.abs(ex * c - ez * s) - 0.9);
        if (lo * lo + la * la < MARGE_GAREE * MARGE_GAREE) return false;
      }
    }
    return true;
  }
  // position de p projetée sur le segment i : paramètre (0 au début, 1 à la fin)
  param(i, p) {
    const A = this.P[i], B = this.P[i + 1], dx = B.x - A.x, dz = B.z - A.z, l2 = dx * dx + dz * dz || 1;
    return ((p.x - A.x) * dx + (p.z - A.z) * dz) / l2;
  }
  // le coin coupé : p est engagé sur le segment i + 1 et plus près de lui que du segment i (d'un demi-mètre au moins)
  coupe(i, p) {
    const t1 = this.param(i + 1, p);
    if (t1 <= 0) return false;
    const P = this.P, A = P[i], B = P[i + 1], C = P[i + 2], t0 = borne(this.param(i, p), 0, 1), u = Math.min(1, t1);
    return Math.hypot(B.x + (C.x - B.x) * u - p.x, B.z + (C.z - B.z) * u - p.z) + 0.5 < Math.hypot(A.x + (B.x - A.x) * t0 - p.x, A.z + (B.z - A.z) * t0 - p.z);
  }
  // commande { gaz, braq } pour le véhicule tr (Tracteur de vehicules.js) vers la cible de la mission, ou null.
  // serre : suivre au plus près un itinéraire tracé pour lui (l'enjambeur engagé dans une parcelle : ses passages et ses
  // demi-tours dans les tournières, plus larges que son braquage) : point visé plus proche, jamais de demi-tour en trois
  // temps
  commande(tr, genre, cible, voitures, col, serre = false) {
    const P = this.P, K = this.dt * 60; // (K : le pas de l'image rapporté à 1/60 s ; ce qui se compte par décision suit le temps, pas le nombre d'images)
    this.actif = false; this.cede = false;
    if (!P) return null;
    // en glisse, le joueur tient le volant (Teddy, 09/12/2026 : « pour le drift, tu vas pas contrebraquer automatiquement,
    // tu vas laisser le jouer faire. ») : tant que la direction lui est laissée (tr.libre, vehicules.js : la glisse en cours,
    // ou une course de contre-braquage encore ouverte), pas d'assistance ; le doigt posé au milieu met les roues droites,
    // dans l'axe de la caisse (main.js, conduire) ; elle reprend la glisse finie. (Pas l'enjambeur engagé dans un rang,
    // serre : il ne glisse pas, et c'est elle qui l'y mène.)
    if (tr.libre > 0 && !serre) return null;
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
    // (27/12/2026 : ou quand on a coupé le coin. En tournant à droite d'une rue sans file vers une route à deux files, la file
    // de droite s'arrête avant l'axe : le véhicule s'y range sans jamais passer le bout du segment d'avant ; il y restait
    // accroché, le point visé derrière lui dès qu'il s'éloignait du coin, et faisait demi-tour au milieu de la route de la
    // Garenne en venant de la rue du Clos. Plus près du segment suivant, et engagé dessus : on y passe.)
    while (this.i < P.length - 2 && (this.param(this.i, pos) > 1 || this.coupe(this.i, pos))) this.i++;
    // loin de l'itinéraire (on est parti ailleurs) : pas d'assistance, on reprendra en revenant dessus
    {
      const A = P[this.i], B = P[this.i + 1], t0 = borne(this.param(this.i, pos), 0, 1);
      const ecart = Math.hypot(A.x + (B.x - A.x) * t0 - pos.x, A.z + (B.z - A.z) * t0 - pos.z);
      if (ecart > 15) { this.i = -1; return null; }
    }
    // point visé à L mètres devant, le long de l'itinéraire
    // (01/01/2027 : attelé, le point visé n'est jamais plus près que celui de 5,5 m/s. Reparti de l'arrêt juste avant un virage
    // (un cycliste laissé passer sur la Levée, 5 m avant le pont), l'attelage visait trop près, tournait trop tard, au large,
    // et touchait le treillis du pont (45,0 ; 230,4) ; lent, il frottait de même le coin de la rue de la place)
    const av = Math.abs(tr.v), L = serre ? 2.6 + av * 0.45 : 5.5 + (tr.remorque && !this.demi ? Math.max(av, 5.5) : av) * 0.65;
    let i = this.i, t = borne(this.param(i, pos), 0, 1), reste = L;
    this.ici = t * Math.hypot(P[i + 1].x - P[i].x, P[i + 1].z - P[i].z);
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
      // (un poteau couché qui dépasse un peu dans notre file : on le contourne de même, ses points tous les 50 cm ; s'il en
      // prend trop, on s'arrête devant, plus bas)
      for (let k = 0; k < COUCHES.length; k++) {
        const o = COUCHES[k];
        if ((o.x - pos.x) ** 2 + (o.z - pos.z) ** 2 > 1600) continue;
        const n = Math.max(1, Math.ceil(Math.hypot(o.x1 - o.x0, o.z1 - o.z0) / 0.5));
        for (let q = 0; q <= n; q++) {
          const ex = o.x0 + (o.x1 - o.x0) * q / n - pos.x, ez = o.z0 + (o.z1 - o.z0) * q / n - pos.z, lo = ex * s0 + ez * c0, la = ex * c0 - ez * s0 + this.decal;
          // (tout ce qui est à gauche de notre droite compte : couché en travers, il ne laisse pas la place)
          if (lo > -6 && lo < 26 && la > -(tr.demiL + 0.3 + o.r)) besoinMax = Math.max(besoinMax, la + o.r + tr.demiL + 0.6);
        }
      }
      // (pas un nouveau dépassement à moins de 40 m de la destination : on s'y arrête à 4,2 m, décalé d'autant si l'on était
      // en train de doubler ; à la mairie, la remorque arrivait ainsi jusqu'à 2 m trop près de la palette et le chariot ne
      // pouvait plus la prendre, la conduite assistée arrêtée : JOURNAL, lot 45. Un dépassement commencé plus loin se finit
      // avant ; près du but, on suit le cycliste)
      const presBut = cible && this.decal < 0.3 && Math.hypot(cible.x - pos.x, cible.z - pos.z) < 40;
      // (27/12/2026 : ni dans un virage ni juste avant, à 16 m : on double en se décalant vers la gauche, donc vers
      // l'intérieur d'un virage à gauche ; en doublant le cycliste de la Croix-Verte au coin de la rue des Carriers, le van
      // couchait le panneau du coin, puis attendait devant lui : banc faubourgs. Un dépassement commencé plus tôt se défait
      // à 30 m du virage : on y arrive revenu dans sa file, derrière le cycliste.)
      let virage = false;
      if (besoinMax > 0) {
        let d = -Math.hypot(P[this.i].x - pos.x, P[this.i].z - pos.z);
        const loin = this.decal < 0.3 ? 16 : 30;
        for (let k = this.i; k < P.length - 1 && d < loin && !virage; k++) {
          const ex = P[k + 1].x - P[k].x, ez = P[k + 1].z - P[k].z, l = Math.hypot(ex, ez);
          if (l > 0.5 && d + l > 0 && (ex * s0 + ez * c0) / l < 0.9) virage = true; // (plus de 26 degrés d'écart avec notre cap)
          d += l;
        }
      }
      if (besoinMax > 0 && besoinMax < 2.6 && !presBut && !virage) {
        let face = false;
        if (Math.abs(pos.z - zRN(pos.x)) < 4) for (let k = 0; k < voitures.length; k++) { const v = voitures[k]; if (!v.velo && v.sens * s0 < -0.3 && (v.x - pos.x) * s0 > -4 && (v.x - pos.x) * s0 < 75) face = true; }
        // (ailleurs aussi : une voiture du château, le car, qui vient en face)
        for (let k = 0; k < voitures.length && !face; k++) {
          const v = voitures[k];
          if (!roule(v) || dirX(v) * s0 + dirZ(v) * c0 > -0.3) continue;
          const ex = v.x - pos.x, ez = v.z - pos.z, lo = ex * s0 + ez * c0, la = ex * c0 - ez * s0;
          if (lo > -4 && lo < 75 && la > -2 && la < 7) face = true;
        }
        if (!face) decalC = besoinMax;
      }
    }
    this.decal += borne(decalC - this.decal, -1.3 / 60 * K, 1.3 / 60 * K);
    // (26/12/2026) attelé, on vise un peu à côté de sa file : dans un virage, vers l'extérieur, d'après ce que l'itinéraire
    // tourne entre 4 m derrière et 12 m devant (l'essieu de la remorque coupe le coin : au bas de la rue de la place, elle
    // couchait un panneau, et l'on restait arrêté devant) ; puis, si un mur gêne, là où l'attelage passe, au plus près
    // (deux ruelles du bourg du château, où la remorque butait à chaque passage contre le même angle). Pas près du but :
    // on s'y arrête aligné.
    if (tr.remorque || this.large) {
      let lg = 0;
      // (27/12/2026 : à moins de 30 m du but, plus de large du tout jusque-là : un virage à 20 m du but se prenait à la
      // corde, la remorque touchait une voiture garée. Il se prend large, mais on s'y rabat dès l'angle passé, pour finir
      // aligné ; à moins de 14 m, rien. Un arrêt où il faut finir droit, cible.aligne, la mairie : rien à moins de 30 m)
      const but = cible ? Math.hypot(cible.x - pos.x, cible.z - pos.z) : 1e9;
      if (tr.remorque && !serre && !this.demi && but >= (cible && cible.aligne ? 30 : 14)) {
        this.aDistance(but < 30 ? 1 : -4); const a0 = this.qa; this.aDistance(12);
        lg = borne(-(((this.qa - a0 + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * LARGE, -LARGE_MAX, LARGE_MAX);
        // (le mur, dix fois par seconde : le décalage qui passe, le plus proche de celui d'avant ; gardé une seconde et demie
        // une fois l'angle hors de vue, le temps que la remorque le passe aussi)
        if (col && (this.tMur -= this.dt) <= 0) {
          this.tMur = 0.1;
          if (this.passe(lg, col, pos.y)) this.tenuMur -= 0.1;
          else if (this.tenuMur > 0 && this.passe(this.mur, col, pos.y)) this.tenuMur = 1.5;
          else for (let k = 1; k <= 12; k++) { const o = lg + (k + 1 >> 1) * 0.35 * (k % 2 ? 1 : -1); if (this.passe(o, col, pos.y)) { this.mur = o; this.tenuMur = 1.5; break; } }
        }
        if (this.tenuMur > 0) lg = this.mur;
        // (01/01/2027) le pont des Mariniers, 6 m entre ses treillis : on s'y engage dans l'axe, sans large (le point à 12 m
        // devant est sur le pont). Avant, au large d'un mètre vers l'extérieur, le nez touchait le treillis de l'est dès que
        // l'attelage abordait le pont lentement (reparti de l'arrêt, un cycliste laissé passer) : banc habillage, (45,0 ; 230,4)
        if (lg) { this.aDistance(12); if (Math.abs(this.qx - PONT.x) < PONT.demi + 1 && this.qz > 222 && this.qz < 352) lg = 0; }
      }
      this.large += borne(lg - this.large, -1.6 / 60 * K, 1.6 / 60 * K); if (!lg && Math.abs(this.large) < 0.02) this.large = 0;
      if (this.large) { const A = P[i], B = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(B.x - A.x, B.z - A.z) || 1; x += (B.z - A.z) / l * this.large; z -= (B.x - A.x) / l * this.large; }
    }
    if (this.decal > 0.01) { const A = P[i], B = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(B.x - A.x, B.z - A.z) || 1; x += (B.z - A.z) / l * this.decal; z -= (B.x - A.x) / l * this.decal; }
    // poursuite : angle des roues qui amène le véhicule sur le point visé (positif : à gauche)
    const h = tr.h, sx = Math.sin(h), cz = Math.cos(h), dx = x - pos.x, dz = z - pos.z;
    const lon = dx * sx + dz * cz, lat = dx * cz - dz * sx, Ld = Math.hypot(dx, dz) || 1;
    // (le tempérament du dernier pas : en mode sport, retouché, vehicules.js ; sinon celui du véhicule)
    const T = tr.ms > 0 && tr.Te ? tr.Te : tr.T, emp = tr.d.emp, ecartAngle = Math.atan2(lat, lon);
    // le point visé est derrière : demi-tour en trois temps (en avant braqué à gauche, en arrière braqué à droite,
    // puis on repart), comme dans une rue étroite ; on change de temps au bout de l'angle voulu ou contre un obstacle
    // (26/12/2026 : avec une remorque attelée aussi. Avant, on tournait seulement en avant, braqué ; faute de place, le nez
    // finissait dans une façade ou la remorque contre un mur, et plus rien ne repartait : l'attelage est resté planté dans
    // 8 trajets sur 25 du banc livraisonsgens. En avant tant que rien ne gêne, sans la limite des 60 degrés, puis on
    // recule ce que la remorque permet, remorque.js : peutReculer.)
    const R = tr.remorque || null;
    if (!serre && !this.demi && Math.abs(ecartAngle) > 1.9 && av < 3) {
      // une voiture tout près qui nous double ou qui roule : on la laisse passer avant de manœuvrer
      let passe = false;
      // (une voiture arrêtée en plein dépassement, retenue elle aussi, ne passe pas : on ne l'attend pas, sinon chacun
      // attendait l'autre devant le labo)
      for (let k = 0; k < voitures.length; k++) { const v = voitures[k]; if (!v.velo && ((v.dep && v.v > 0.3) || v.v > 0.5) && Math.hypot(v.x - pos.x, v.z - pos.z) < 14) passe = true; }
      // (un car qui arrive vers nous, plus loin : le temps qu'on tourne, il serait là, et attendrait au ras de notre flanc)
      for (let k = 0; k < voitures.length && !passe; k++) { const v = voitures[k]; if (v.demiCar && v.v > 0.5 && (pos.x - v.x) * v.ax + (pos.z - v.z) * v.az > -4 && Math.hypot(v.x - pos.x, v.z - pos.z) < 16 + v.v * 4) passe = true; }
      // (dans la voie où l'on va tourner, devant nous à gauche, une voiture ou un car qui arrivent, à moins de 25 m : on
      // attend qu'ils soient passés ; arrêtés là, 3 s, le temps de voir s'ils repartent, puis on y va : à attendre plus,
      // les cyclistes et les voitures s'entassaient autour du van garé. Devant le labo, le van tournait sous le nez d'une
      // voiture arrivée à sa hauteur, le car derrière elle : elle l'attendait, il ne pouvait plus ni avancer ni reculer,
      // JOURNAL, lot 46)
      for (let k = 0; k < voitures.length && !passe; k++) {
        const v = voitures[k];
        if (!roule(v) || v.x > 1e5) continue;
        const ex = v.x - pos.x, ez = v.z - pos.z, lo = ex * s0 + ez * c0, la = ex * c0 - ez * s0, d = v.demiCar || 2.2;
        if (la > 0.8 && la < 8.5 && lo > -6 - d && lo < 25 + d && (v.v > 0.5 || this.attente < ATTENTE)) passe = true;
      }
      if (passe) { this.attente += this.dt; this.cede = true; this.actif = true; return cmd(tr.v > 0.2 ? -1 : tr.v < -0.2 ? 1 : 0, 0); }
      this.attente = 0;
      this.demi = { phase: 0, t: 0, h0: h, hAv: h, x: pos.x, z: pos.z, tp: 0, sg: 1, min: 0 };
    }
    // coincé contre un mur hors d'un demi-tour (il pousse sans avancer : au bout d'un demi-tour gêné, le van finissait le nez
    // dans une façade) : on recule en braquant du côté où l'on veut aller, puis on repart (un demi-tour, au moins 1,2 s)
    // (il pousse : on lui demandait d'avancer tout du long, ou sa vitesse le disait lancé, et il n'a pas bougé)
    if (!serre && !this.demi) {
      const G = this.prog; G.t += this.dt; G.v = Math.min(G.v ?? 9, Math.abs(tr.v));
      if (G.t > 1.2) {
        if ((G.gaz > 0.3 || G.v > 1) && Math.hypot(pos.x - G.x, pos.z - G.z) < 0.25) this.demi = { phase: 1, t: 0, h0: h, x: pos.x, z: pos.z, tp: 0, sg: lat >= 0 ? 1 : -1, min: 1.2 };
        G.t = 0; G.x = pos.x; G.z = pos.z; G.gaz = 1; G.v = 9;
      }
    } else { const G = this.prog; G.t = 0; G.x = pos.x; G.z = pos.z; G.gaz = 1; G.v = 9; }
    if (this.demi) {
      const D = this.demi, tourne = Math.abs(((h - D.h0 + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      D.t += this.dt; D.tp += this.dt;
      // coincé (il pousse sans avancer) : on change de temps
      let coince = false;
      if (D.tp > 1.2) { coince = Math.hypot(pos.x - D.x, pos.z - D.z) < 0.35; D.tp = 0; D.x = pos.x; D.z = pos.z; }
      // un obstacle (mur, arbre, poteau) juste devant, ou juste derrière en reculant
      // la place est-elle libre juste devant (s = 1) ou juste derrière (s = -1) : 0 ; le décor, l'autre véhicule : 1 ; une
      // voiture, le car : 2 ; on sonde trois points (milieu et coins)
      const place = s => {
        if (R && s < 0) return R.peutReculer(voitures) ? 0 : 1; // (l'attelage : c'est la remorque qui recule la première)
        // (26/12/2026 : trois temps de suite sans avoir bougé de 60 cm, entre deux obstacles : on sonde plus court, et l'on
        // prend les centimètres qui restent. Au bout de l'impasse des Volets Bleus, le van tremblait sur place vingt secondes)
        const o = s > 0 ? tr.d.off[0] : tr.d.off[1], serreD = D.courts >= 3 ? 1 : 0, k = o + s * (tr.d.r + (serreD ? 0.35 : 1.0));
        for (const c of COINS) {
          const px = pos.x + sx * k + cz * c, pz = pos.z + cz * k - sx * c;
          SONDE.x = px; SONDE.z = pz;
          if (col && col.resoudre(SONDE, serreD ? 0.3 : 0.6)) return 1;
          for (const a of tr.autres) for (const ao of a.d.off) if (Math.hypot(px - (a.pos.x + Math.sin(a.h) * ao), pz - (a.pos.z + Math.cos(a.h) * ao)) < a.d.r + 0.6) return 1;
          // les voitures : là où elles sont, et là où elles seront dans 1,5 s (une voiture lancée arrive vite)
          for (let j = 0; j < voitures.length; j++) {
            const v = voitures[j], dz = pz - v.z;
            // (le car de la ligne 12 : 12 m de long, dans n'importe quelle direction ; là où il est, et là où il sera dans 1,5 s)
            if (v.demiCar) { const ex = px - v.x, ez = pz - v.z, lo = ex * v.ax + ez * v.az, la = ex * v.az - ez * v.ax; if (lo > -v.demiCar - 0.8 && lo < v.demiCar + 0.8 + Math.abs(v.v) * 1.5 && Math.abs(la) < 1.28 + 0.8) return 2; continue; }
            if (Math.abs(dz) > 2.2) continue;
            const a0 = v.x - 1.1, a1 = v.x + 1.1 + Math.abs(v.v) * 1.5 * (v.sens > 0 ? 1 : 0), b0 = v.x - 1.1 - Math.abs(v.v) * 1.5 * (v.sens < 0 ? 1 : 0), b1 = v.x + 1.1;
            const x0 = Math.min(a0, b0), x1 = Math.max(a1, b1), ex = px < x0 ? x0 - px : px > x1 ? px - x1 : 0;
            // (un cycliste aussi : il passe ; tenir, 6 s au plus. Arrêté, il nous attend : passé les 6 s, il ne nous retient
            // plus, on manœuvre au pas ; devant chez Clémence, deux cyclistes arrêtés devant et derrière le van, chacun
            // attendait l'autre, sans fin : lissage du 09/12/2026)
            if (Math.hypot(ex, dz) < 1.6) { if (v.velo && D.tenu >= 6 && Math.abs(v.v || 0) < 0.3) continue; return roule(v) || v.velo ? 2 : 1; }
          }
        }
        return 0;
      };
      // (une voiture, le car, gêne devant, et derrière aussi ça bloque : on ne bouge plus, le temps qu'ils passent, 6 s au
      // plus ; à petits coups d'avant en arrière, la voiture ne nous voyait jamais immobile et ne nous doublait pas. Les 6 s
      // valent pour tout le demi-tour : remises à zéro à chaque temps, bloqué des deux côtés, il attendait 6 s, changeait de
      // temps, attendait encore, sans jamais bouger)
      const tenir = b => { D.tenu += this.dt; D.tp = 0; D.x = pos.x; D.z = pos.z; D.t = Math.min(D.t, 5); this.cede = true; this.actif = true; return cmd(tr.v > 0.1 ? -1 : tr.v < -0.1 ? 1 : 0, b); };
      if (D.tenu === undefined) { D.tenu = 0; D.px = pos.x; D.pz = pos.z; }
      // (coincé : seulement une fois le temps de repartir dans l'autre sens, 2 s ; avant, à peine arrêté, il changeait déjà
      // de temps, et n'avançait plus que de quelques centimètres à chaque fois)
      const bloque = (coince && D.t > 2) || (R && R.bute && D.t > 0.4); // (la remorque qui bute : on change de temps)
      // fini quand le point visé est devant ; si l'on recule encore, on freine d'abord (pas d'élan vers un obstacle)
      // (en avant, on ne braque que de 60° à la fois : le nez ne monte pas sur le trottoir d'en face ; on finit le point
      // visé bien devant, pas de travers : dans une rue étroite, ce qui reste de virage pousserait sur le trottoir. Un temps
      // en arrière qui n'a pas reculé, gêné aussitôt : les 60 degrés comptent depuis le début du temps en avant d'avant,
      // sinon le van traversait toute la chaussée et montait sur le trottoir d'en face, devant le labo)
      if (Math.abs(ecartAngle) < 0.6 && D.t > D.min) { this.demi = null; if (tr.v < -0.2) { this.actif = true; return cmd(1, 0); } }
      else if (D.phase === 0) {
        const p = D.t > 0.25 ? place(1) : 0;
        if (p === 2 && place(-1) && D.tenu < 6) return tenir(D.sg);
        if (D.t > 0.25 && ((tourne > 1.05 && !R) || p || bloque || D.t > (R ? 16 : 7))) { D.courts = Math.hypot(pos.x - D.px, pos.z - D.pz) < 0.6 ? (D.courts || 0) + 1 : D.courts || 0; D.phase = 1; D.t = 0; D.tp = 0; D.h0 = h; D.px = pos.x; D.pz = pos.z; }
        else { this.actif = true; return cmd(borne((2.2 - tr.v) * 0.9, -1, 1), D.sg); }
      }
      if (this.demi && D.phase === 1) {
        const p = D.t > 0.25 ? place(-1) : 0;
        if (p === 2 && place(1) && D.tenu < 6) return tenir(-D.sg);
        if (D.t > 0.25 && (p || (D.t > 1 && tourne > 1.4) || bloque || D.t > 6)) {
          const recule = Math.hypot(pos.x - D.px, pos.z - D.pz) > 0.5;
          D.courts = Math.hypot(pos.x - D.px, pos.z - D.pz) < 0.6 ? (D.courts || 0) + 1 : D.courts || 0; D.phase = 0; D.t = 0; D.tp = 0; D.px = pos.x; D.pz = pos.z;
          D.h0 = recule || D.hAv === undefined ? h : D.hAv; D.hAv = D.h0;
        }
        else { this.actif = true; return cmd(tr.v > 0.2 ? -1 : tr.v < -1.8 ? 0 : -0.8, -D.sg); } // (au pas : en arrière, à 3 m/s, il montait sur le trottoir du labo)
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
    vc = Math.min(vc, vitesseBosse(pos.x, pos.z, sx, cz, 2.2, (tr.d.emp || 2.6) + 1.5)); // (un ralentisseur devant : au pas, relief.js BOSSES)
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
    const vcAvant = vc;
    let veloFace = false;
    for (let k = 0; k < voitures.length; k++) {
      const v = voitures[k], ex = v.x - pos.x, ez = v.z - pos.z, lo = ex * sx + ez * cz, la = ex * cz - ez * sx;
      // (26/12/2026 : chacun attendait l'autre. Arrêtés tous les deux depuis PATIENCE s : on se faufile au pas, sans attendre
      // un signe qui ne viendra pas. Un cycliste se range, ou saute de côté : sur la place du bourg, l'attelage est resté
      // planté en (95 ; -21) devant deux cyclistes qui le laissaient passer ; une voiture, un car : jusqu'à 70 cm d'eux,
      // comme celle qui attend au stop de la route du château. Jamais vers quelqu'un à pied.)
      if (this.patience > PATIENCE && !v.pieton && !v.poussable && Math.abs(v.v || 0) < 0.3 && lo > 0 && lo < 20) {
        const d = v.velo ? 0 : (v.demiCar || 2.1), touche = !v.velo && lo - d * Math.abs((v.ax ?? v.sens ?? 0) * sx + (v.az ?? 0) * cz) < (tr.nez ?? 2) + 0.7 && Math.abs(la) < (tr.demiL ?? 1.2) + (v.demiCar ? 1.5 : 1.1);
        vc = Math.min(vc, touche ? 0 : v.velo ? 2.6 : 1.3);
        continue;
      }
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
        // (27/12/2026 : elle remonte notre itinéraire vers nous, après un virage : de la route de la coopérative, en tournant à
        // gauche dans la route du château, la voiture qui en monte n'était pas « en face » d'après notre cap ; on la suivait
        // comme si elle nous précédait, à sa vitesse, et l'on entrait dans le carrefour sous son nez : banc cuma. On la
        // laisse passer (sur sa file, jusqu'à 3,5 m de notre itinéraire) : au pas dès 32 m, arrêtés à 16 ; arrêtée elle aussi, on avance au pas, sauf si elle touche presque.)
        if (lo > 0 && dv < 32 + dl && this.ecartChemin(v.x, v.z) < 3.5 && v.ax !== undefined && v.ax * this.cdx + v.az * this.cdz < -0.3) { vc = Math.min(vc, v.v > 0.5 ? (dv < 16 + dl ? 0 : 2.5) : (dv < 6 + dl ? 0 : 1.5)); continue; }
        if (lo > 0 && dv < 20 + dl && this.ecartChemin(v.x, v.z) < 2) vc = Math.min(vc, dv < 8 + dl ? 0 : v.v * 0.9);
        continue;
      }
      // un cycliste : là où il sera une fois qu'on se sera décalé ; on le suit à sa vitesse, on s'arrête à 5 m de lui
      // (tombé, son vélo par terre : on passe au pas en le poussant, vehicules.js)
      if (v.poussable) { if (lo > 0 && lo < 30 && Math.abs(la) < (tr.demiL ?? 1.2) + 0.8) vc = Math.min(vc, 2.5 + Math.max(0, lo - 5) * 0.8); continue; }
      // (27/12/2026) un cycliste qui remonte notre itinéraire vers nous après un virage (le goulet de la rue des Vendangeurs
      // en venant de la départementale : pas dans notre couloir tant qu'on tourne, puis suivi « à sa vitesse » alors qu'il
      // vient en face ; le tracteur le heurtait à l'entrée : banc services) : tant qu'il roule, on le laisse venir, au pas
      // dès 24 m, arrêtés à 7 m devant le nez ; il se range et passe (velos.js)
      if (v.velo && v.v > 0.5 && v.ax !== undefined && lo > 0 && Math.hypot(ex, ez) < 24 && this.ecartChemin(v.x, v.z) < (tr.demiL ?? 1.2) + 1 && v.ax * this.cdx + v.az * this.cdz < -0.3 && v.ax * sx + v.az * cz > -0.9) {
        // (six secondes au plus : s'il attend lui aussi, chacun attendrait l'autre ; ensuite la règle d'avant, plus bas)
        veloFace = true;
        if (this.tVelo < 6) { vc = Math.min(vc, Math.hypot(ex, ez) < 7 + (tr.nez ?? 2) ? 0 : 2.5); continue; }
      }
      if (v.velo) { if (lo > 0 && lo < 20 && Math.abs(la - (decalC - this.decal)) < (tr.demiL ?? 1.2) + 0.55) vc = Math.min(vc, lo < 5 + (tr.nez ?? 2) ? 0 : v.v * 0.92); continue; }
      // (en tournant à gauche, la voiture d'en face arrêtée pour nous laisser passer, de côté, n'est pas devant nous : on ne
      // l'attend pas, sinon chacun attend l'autre)
      // (27/12/2026) Quelqu'un à pied dans la rue (ecole.js : un enfant, un parent) : on le voit venir traverser. Avant, il
      // passait pour une voiture « d'en face, arrêtée, de côté » dès qu'on roulait vers l'ouest (sens = 1, v = 0) et n'était
      // vu qu'à 1,2 m de notre axe : le tracteur attelé, à 8,5 m/s devant l'école, freinait à 9 m de l'enfant descendu du
      // trottoir et le touchait à 4,8 m/s, repoussé en arrière (banc habillage). Là où il sera quand on arrivera à sa
      // hauteur ; on ralentit de loin, sur une courbe de freinage douce, et l'on s'arrête à 4 m devant le nez.
      if (v.pieton) {
        if (lo > 0 && lo < 30) {
          const la2 = la + (v.vx * cz - v.vz * sx) * (lo / Math.max(av, 2)), lim = (tr.demiL ?? 1.2) + 1.2;
          if (Math.abs(la) < lim || Math.abs(la2) < lim || la * la2 < 0) { const d = lo - (tr.nez ?? 2) - 4; vc = Math.min(vc, d <= 0 ? 0 : Math.sqrt(2 * 2.2 * d)); }
        }
        continue;
      }
      // (27/12/2026 : une voiture arrêtée en plein dépassement, donc dans notre file : on la juge d'après l'itinéraire, pas
      // d'après notre cap. Au sortir d'un demi-tour, en courbe, elle paraissait sur le côté, et le van la percutait à 7 m/s)
      if (v.dep === 2 && v.v < 0.5 && lo > 0 && lo < 22 && this.ecartChemin(v.x, v.z) < 2) { const d = lo - (tr.nez ?? 2) - 5; vc = Math.min(vc, d <= 0 ? 0 : Math.sqrt(2 * 2.2 * d)); continue; }
      if (v.sens * sx < 0 && v.v < 0.5 && Math.abs(la) > 1.2) continue;
      if (lo > 0 && lo < 20 && Math.abs(la) < 2.2) vc = Math.min(vc, lo < 8 ? 0 : v.v * 0.9);
    }
    this.tVelo = veloFace ? this.tVelo + this.dt : Math.max(0, this.tVelo - 2 * this.dt);
    // (arrêté derrière une voiture, le car, un cycliste : on attend dans la circulation, ce n'est pas un blocage ; les bancs)
    if (vc < 0.05 && vcAvant > 0.5) this.cede = true;
    // (depuis quand on attend ainsi, à 3 m près ; une fois qu'on se faufile, c'est pour 14 m, le temps
    // de passer celui qu'on attendait, sans s'arrêter tous les trois mètres)
    if (Math.hypot(pos.x - this.px, pos.z - this.pz) > (this.patience > PATIENCE ? 14 : 3)) { this.patience = 0; this.px = pos.x; this.pz = pos.z; }
    else if ((this.cede && av < 0.3) || this.patience > PATIENCE) this.patience += this.dt;
    // un poteau couché devant nous, dans notre couloir (là où l'on sera une fois décalé) : on s'arrête à 4 m (l'équipe des
    // services techniques ne relève pas un poteau sous un véhicule du joueur : mobilier.js, occupe), jamais à travers
    for (let k = 0; k < COUCHES.length; k++) {
      const o = COUCHES[k];
      if ((o.x - pos.x) ** 2 + (o.z - pos.z) ** 2 > 1600) continue;
      const n = Math.max(1, Math.ceil(Math.hypot(o.x1 - o.x0, o.z1 - o.z0) / 0.5)), lim = (tr.demiL ?? 1.2) + o.r + 0.25, nez = tr.nez ?? 2;
      for (let q = 0; q <= n; q++) {
        const ex = o.x0 + (o.x1 - o.x0) * q / n - pos.x, ez = o.z0 + (o.z1 - o.z0) * q / n - pos.z, lo = ex * sx + ez * cz, la = ex * cz - ez * sx;
        if (lo > 0 && lo < 30 && Math.abs(la - (decalC - this.decal)) < lim) vc = Math.min(vc, lo < nez + 4 ? 0 : (lo - nez - 4) * 1.2);
      }
    }
    // céder le passage : au bout d'un chemin ou d'une rue (on roule vers la départementale), on arrive assez lentement
    // pour pouvoir s'arrêter au bord ; on s'y arrête tant qu'une voiture arrive, d'un côté ou de l'autre (environ 4 s
    // d'avance)
    // (27/12/2026 : 6,7 m de l'axe, et non 6,2 : arrêté au bord à la sortie du domaine, le nez du tracteur attelé dépassait
    // de quelques centimètres dans le passage du car de la ligne 12, qui le heurtait et le repoussait en arrière : banc
    // habillage, à 7 cm près selon l'instant)
    // (27/12/2026 : 7,2 m ; lancé, il freine parfois un demi-mètre trop loin, et le car l'accrochait encore : banc portes)
    const zA = zRN(pos.x), bord = Math.abs(pos.z - zA) - 7.2;
    if (bord > -2 && bord < 40 && Math.sign(zA - pos.z) * cz > 0.5) {
      let arrive = false, retrait = 0;
      // (29/12/2026 : au bas de la route du château, le car de la ligne 12 y tourne à droite et balaie la file où l'on descend :
      // on l'attend 13 m en retrait, jusqu'à ce qu'il soit passé ; sorti de la départementale, il ne comptait plus, on avançait
      // sous son nez et il accrochait le van : banc quartier)
      const chateau = pos.z < 10 && procheRoute(pos.x, pos.z, 4).d < 4;
      for (let k = 0; k < voitures.length; k++) {
        const v = voitures[k];
        if (chateau && v.demiCar && v.z > -16 && v.z < 12 && v.x > pos.x - 6 && v.x < pos.x + 13 + v.v * 5) { arrive = true; retrait = 13; break; }
        // (seulement ce qui roule sur la départementale : un enfant de l'école sur le trottoir de la rue de la place, un
        // cycliste, une voiture du château n'y sont pas, et bloquaient le bas de la rue)
        if (!v.sens || Math.abs(v.z - zRN(v.x)) > 5) continue;
        const ex = (pos.x - v.x) * v.sens; // > 0 : elle vient vers nous
        // (le car : 12 m de long, il ne s'arrête pas d'un coup ; et un attelage met six secondes à lui laisser la voie)
        if (v.demiCar ? ex > -13 && ex < 13 + v.v * (tr.remorque ? 6 : 4.5) : ex > -7 && ex < 7 + v.v * 3.6) { arrive = true; break; }
      }
      const vs = Math.sqrt(2 * 2.4 * Math.max(0, bord - retrait));
      vc = Math.min(vc, arrive ? vs : vs + 3);
      if (arrive && vs < 0.5) this.cede = true; // (on cède le passage : on attend dans la circulation)
    }
    // tourner à gauche depuis la départementale (vers les Grands Champs, la rue de la place) : on coupe la file d'en face ;
    // on s'arrête bien avant le coin, encore dans sa file (sinon la voiture d'en face nous voit dans la sienne et s'arrête
    // dans l'entrée du chemin), tant qu'une voiture arrive en face (environ 4 s d'avance)
    if (Math.abs(pos.z - zA) < 3) {
      for (let k = this.i + 1; k < P.length - 1 && k <= this.i + 3; k++) {
        const A = P[k], B = P[k + 1];
        if (Math.abs(A.z - zRN(A.x)) > 3) break;
        if (Math.abs(B.z - zRN(B.x)) < 6 || (B.z - zRN(B.x)) * (pos.z - zA) >= 0) continue;
        const dC = Math.hypot(A.x - pos.x, A.z - pos.z);
        if (dC < 40) {
          for (let j = 0; j < voitures.length; j++) {
            const v = voitures[j], ex = (pos.x - v.x) * v.sens; // > 0 : elle vient vers nous
            // (arrêtée, elle nous laisse passer)
            // (27/12/2026 : le car, on le voit de plus loin et on l'attend 6 m plus tôt : au coin de la rue de la place, le
            // tracteur attelé, déjà déporté, mordait sur sa voie ; il s'arrêtait, et chacun attendait l'autre, nez à nez)
            // (01/01/2027 : attelé, on voit la voiture d'en face de plus loin, 7,5 s au lieu de 4, on l'attend à 14 m du coin au
            // lieu de 9, en freinant plus tôt (1,6 m/s²), et passé ce point on ne s'arrête plus pour elle : le tracteur et sa
            // remorque mettent plus longtemps à dégager la file d'en face, et à 9 m du coin le tracteur, déjà tourné vers la
            // rue, s'arrêtait à cheval sur l'axe ; la voiture s'arrêtait devant lui, dans la bouche de la rue des Carriers,
            // et chacun attendait l'autre jusqu'au dernier recours : banc saccade)
            if (tr.remorque && !v.demiCar) { if (v.sens * sx < 0 && v.v > 0.5 && ex > -5 && ex < 8 + v.v * 7.5 && dC > 11) { vc = Math.min(vc, Math.sqrt(2 * 1.6 * Math.max(0, dC - 14))); if (vc < 0.5) this.cede = true; break; } continue; }
            if (v.sens * sx < 0 && v.v > 0.5 && ex > -5 && ex < (v.demiCar ? 22 + v.v * 5 : 8 + v.v * 4)) { vc = Math.min(vc, Math.sqrt(2 * 2.4 * Math.max(0, dC - (v.demiCar ? 15 : 9)))); if (vc < 0.5) this.cede = true; break; } // (cede : on attend exprès, ce n'est pas un blocage ; le dernier recours venait au bout de 10 s d'attente, attelé)
          }
        }
        break;
      }
    }
    const gaz = vc < 0.05 && tr.v < 0.3 ? 0 : borne((vc - tr.v) * 0.9, -1, 1);
    this.actif = true;
    this.prog.gaz = Math.min(this.prog.gaz ?? 1, gaz);
    return cmd(gaz, braq);
  }
}

/* ---------------------------------------------------------------- le dernier recours
   (26/12/2026, Teddy : « éviter les choses trop chelou et les blocages ») Un véhicule qui voudrait avancer et ne s'en sort
   pas : on le remet sur sa route derrière un fondu au noir (main.js : secourir). Il compte le temps passé sans s'éloigner de
   RAYON m, seulement quand le joueur veut avancer : en conduite assistée, le doigt posé et le but encore loin (le temps passé
   à céder le passage compte trois fois moins) ; à la main, seulement collé contre quelque chose, l'accélérateur enfoncé.
   Lâcher, s'éloigner, arriver : le compte repart de zéro ou s'oublie. */
const RAYON = 4, ASSISTE = 16, MANUEL = 20; // m, s, s
export class Secours {
  constructor() { this.t = 0; this.x = 1e9; this.z = 1e9; this.n = 0; this.tN = 0; }
  raz() { this.t = 0; this.x = 1e9; }
  // veut : 0 rien, 1 en conduite assistée, 2 à la main ; cede : la conduite assistée laisse passer. Vrai : à dégager.
  // (attelé : dix secondes suffisent en conduite assistée, un demi-tour impossible se voit tout de suite ; seul, un
  // demi-tour en trois temps dans une rue étroite en prend jusqu'à quinze)
  // (demi : seul, en plein demi-tour, deux fois plus long : au bout de l'impasse des Volets Bleus, il en faut près de 30 s)
  maj(dt, pos, v, veut, cede, attele, demi = false) {
    this.tN += dt;
    if (Math.hypot(pos.x - this.x, pos.z - this.z) > (attele ? RAYON + 2 : RAYON)) { this.x = pos.x; this.z = pos.z; this.t = 0; return false; }
    if (!veut || (veut === 2 && Math.abs(v) > 0.25)) this.t = Math.max(0, this.t - dt * (veut ? 0.5 : 1));
    else this.t += cede ? dt / 3 : veut === 2 ? dt * ASSISTE / MANUEL : attele ? dt * 1.6 : demi ? dt / 2 : dt;
    if (this.t < ASSISTE) return false;
    this.t = 0; this.n = this.tN < 60 ? this.n + 1 : 0; this.tN = 0; // (encore coincé dans la minute : on le pose plus loin)
    return true;
  }
  // Où le reposer : sur l'itinéraire route (points [x, z], sur sa file), un peu devant, dans son sens ; { x, z, h } ou null.
  // libre(x, z, h) : la place l'est-elle ; but : la destination, qu'on ne dépasse pas.
  place(route, pos, but, libre) {
    if (!route || route.length < 2) return null;
    const P = decaler(route);
    let s0 = 0, dmin = 1e9, s = 0;
    for (let i = 0; i < P.length - 1; i++) {
      const dx = P[i + 1].x - P[i].x, dz = P[i + 1].z - P[i].z, l = Math.hypot(dx, dz) || 1, t = borne(((pos.x - P[i].x) * dx + (pos.z - P[i].z) * dz) / (l * l), 0, 1);
      const d = Math.hypot(P[i].x + dx * t - pos.x, P[i].z + dz * t - pos.z);
      if (d < dmin - 0.5) { dmin = d; s0 = s + l * t; }
      s += l;
    }
    const total = s, debut = s0 + 5 + this.n * 14;
    for (let q = debut; q < Math.min(total, debut + 110); q += 2) {
      let r = q, i = 0;
      for (; i < P.length - 2; i++) { const l = Math.hypot(P[i + 1].x - P[i].x, P[i + 1].z - P[i].z); if (r <= l) break; r -= l; }
      const dx = P[i + 1].x - P[i].x, dz = P[i + 1].z - P[i].z, l = Math.hypot(dx, dz) || 1, x = P[i].x + dx / l * r, z = P[i].z + dz / l * r, h = Math.atan2(dx, dz);
      if (but && Math.hypot(but.x - x, but.z - z) < 6) break;
      if (libre(x, z, h)) return { x, z, h };
    }
    return null;
  }
}

// vitesse de croisière au doigt quand on conduit soi-même (sans itinéraire, ou en tournant)
export const croisiere = genre => CROISIERE[genre] || 8;
