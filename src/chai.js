// Le chai côté jeu : la grande porte (ouverte quand on vient charger, ou qu'on s'en approche), la halle dessinée
// seulement de près, la caméra qui y suit comme dehors, tenue par les murs ; le chargement (les vantaux s'ouvrent, le
// véhicule entre tout seul jusqu'à la palette, on charge dedans, il ressort en marche arrière dans la cour, le nez vers le
// chemin du domaine). Le tracteur attelé (la remorque des palox, celle de la mairie, la citerne) n'entre pas : il reste
// là où on l'a arrêté, devant la porte, et l'on porte les piles de la palette jusqu'à son plateau, par la grande porte
// (Teddy, 17/12/2026 : « il va falloir que je puisse remplir mon van, mon tracteur de cartons, même si je suis en plein
// dans une mission »). La halle est dans monde.js (chaiEtBureau), les gestes dans gestes.js (rouler, charger).
import { lisse } from './outils.js';
import { DIALOGUES } from './textes.js';
import { HALLE, majLueurs } from './chai-interieur.js';

// déjà sur le seuil ou dedans : droit vers la palette, sans repasser par la porte (une courbe de Bézier, puis tout droit)
function cheminEntree(x0, z0, h0, D) {
  const P3 = x0 < -78.3 ? [-77.8, D.z] : [D.x, D.z], c = Math.max(1, Math.hypot(P3[0] - x0, P3[1] - z0) * 0.45);
  const P1 = [x0 + Math.sin(h0) * c, z0 + Math.cos(h0) * c], P2 = [P3[0] - c, P3[1]], pts = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24, a = (1 - t) ** 3, b = 3 * (1 - t) ** 2 * t, d = 3 * (1 - t) * t * t, e = t ** 3;
    pts.push([a * x0 + b * P1[0] + d * P2[0] + e * P3[0], a * z0 + b * P1[1] + d * P2[1] + e * P3[1]]);
  }
  for (let x = P3[0] + 0.5; x < D.x; x += 0.5) pts.push([x, D.z]);
  pts.push([D.x, D.z]);
  return pts;
}
// le passage par la grande porte (z de -53,8 à -50,2, le mur en x = -75,8), du dehors vers la halle
const PORTE = [{ x: -77.9, z: -52 }, { x: -74.6, z: -52 }];
// les points du passage, de la cour à l'ouverture de la porte : aucun véhicule ne doit y être (passageLibre)
const PASSAGE = [{ x: -78.4, z: -52 }, { x: -77.2, z: -52 }, { x: -76, z: -52 }, { x: -76, z: -53.2 }, { x: -76, z: -50.8 }];
// tout droit hors de la porte, puis en arc ; finit au départ de la tournée (lieux.route0)
function cheminSortie(D) {
  const pts = [];
  for (let x = D.x; x > -79.6; x -= 0.5) pts.push([x, D.z]);
  for (let i = 0; i <= 20; i++) { const f = i / 20 * 2.2; pts.push([-79.6 - 4 * Math.sin(f), D.z - 4 * (1 - Math.cos(f))]); }
  return pts;
}

export class Chai {
  // c : { jeu, monde, mission, gestes, cam, hud, tactile, conduite : { couperMoteur(), auVolant(v), aPied() },
  // aCharger() : la mission en cours attend qu'on vienne charger (main.js) }
  constructor(c) {
    this.c = c;
    this.auChai = false;   // le chargement se joue (le véhicule entre, on charge, il ressort)
    this.dehors = false;   // le chargement du tracteur attelé, resté devant la porte (on y va et vient à pied)
    this.cadreDehors = null; // sa caméra dans la cour : le point suivi (le personnage) et son cap
    this.dansChai = false; // dans la halle, ou sur son seuil : la caméra est tenue par ses murs
    this.accelerVu = false;
  }
  // devant la grande porte, dans son axe, ou déjà dedans (mission.js : le chargement commence)
  devant(o) { return this.dansChai || (o.x > -84 && o.x < -64.3 && Math.abs(o.z + 52) < 3); }

  // Le chargement : piles de la palette ; place(c, pile) : rangée dans la colonne c ; fin() : ressorti dans la cour.
  // dehors : le tracteur attelé reste où il est ; on va et vient par la grande porte (PORTE : dehors, puis dedans).
  charger(piles, place, fin, dehors = false) {
    const { jeu, gestes, cam, hud, tactile, conduite } = this.c, v = jeu.veh, p = v.p, D = jeu.lieux.chaiDedans;
    const x0 = p.pos.x, z0 = p.pos.z, h0 = p.h;
    if (!this.accelerVu) { this.accelerVu = true; hud.dire(DIALOGUES.accelerer(tactile)); }
    if (dehors) {
      this.dehors = true; cam.pret = false;
      // dehors, la caméra suit le personnage, tournée vers la porte dans l'axe du côté du tracteur où l'on pose les cartons
      // (le flanc du tracteur près de lui, la porte ouverte devant) ; dans la halle, celle de la halle (camera)
      const P = jeu.joueur.pos, D = PORTE[1], g = piles[0].groupe.position, [lx, lz] = v.m.chargeur[gestes.cote(v, g.x, g.z)];
      const c = Math.cos(h0), s = Math.sin(h0), sx = x0 + lx * c + lz * s, sz = z0 - lx * s + lz * c;
      this.cadreDehors = { x: P.x, z: P.z, h: Math.atan2(D.x - sx, D.z - sz) };
      gestes.charger(v, piles, { sorti: conduite.aPied, place, installe: () => conduite.auVolant(v), via: PORTE, cadre: this.cadreDehors },
        [{ action: conduite.couperMoteur }], [{ action: () => { this.dehors = false; cam.pret = false; cam.yaw = p.h; fin(); } }]);
      return;
    }
    this.auChai = true; cam.pret = false;
    const entree = cheminEntree(x0, z0, h0, D);
    p.pos.set(D.x, 0, D.z); p.h = D.h; // les gestes se calculent le véhicule à sa place, dans le chai
    gestes.charger(v, piles, { sorti: conduite.aPied, place, installe: () => conduite.auVolant(v) },
      [gestes.rouler(v, entree, 4.4), { action: conduite.couperMoteur }],
      [gestes.rouler(v, cheminSortie(D), 5.4, true), { action: () => { this.auChai = false; cam.pret = false; cam.yaw = p.h; fin(); } }]);
    p.pos.set(x0, 0, z0); p.h = h0;
  }

  // À chaque image : la grande porte s'ouvre ou se ferme, la halle n'est dessinée que de près ; on bascule dans la halle
  // ou dehors (ego : le joueur ou son véhicule, cap : son cap ; position : celle de la caméra)
  maj(dt, ego, cap, position) {
    const { jeu, monde, cam } = this.c, PC = monde.porteChai;
    const charge = this.c.aCharger(); // on vient charger (la mission en cours : main.js)
    // (au volant du tracteur attelé, elle reste fermée : il n'entre pas, la remorque derrière lui ; elle s'ouvre quand on
    // descend porter les cartons, dehors)
    const attele = jeu.auVolant && jeu.veh.genre === 'tracteur' && !!jeu.remorque && jeu.remorque.attelee;
    // (ouverte aussi quand Marc rentre les palox au transpalette, fin de la mission 3 : c.ouverte)
    const ouvrir = this.auChai || this.dehors || this.dansChai || (!attele && ((charge && jeu.distance(jeu.lieux.chai) < 30) || Math.hypot(ego.x + 76, ego.z + 52) < 7)) || !!(this.c.ouverte && this.c.ouverte());
    PC.k += ((ouvrir ? 1 : 0) - PC.k) * Math.min(1, dt * 1.6);
    const a = 1.7 * lisse(PC.k); PC.a.rotation.y = -a; PC.b.rotation.y = a;
    PC.col.fantome = PC.k > 0.5; // ouverte, elle n'arrête personne, mais compte toujours pour la caméra du dehors (le linteau)
    const cx = position.x, cz = position.z, dedansC = cx > -76 && cx < -64 && cz > -59.6 && cz < -39;
    monde.halleChai.visible = this.auChai || this.dehors || dedansC || (PC.k > 0.02 && (cx + 70) * (cx + 70) + (cz + 49) * (cz + 49) < 2500);
    if (monde.halleChai.visible) majLueurs(monde.halleChai.userData.lueurs, monde.soleil, cam.c, innerHeight);
    // (le chargement dehors : on entre et l'on sort à pied ; dans la cour, la caméra suit le personnage ; dans la halle,
    // celle de la halle, comme quand on y entre à pied)
    if (this.dehors) { const P = jeu.joueur.pos; this.cadreDehors.x = P.x; this.cadreDehors.z = P.z; }
    if (this.auChai) return;
    // Dedans, sur le seuil, ou à peine sorti (elle est encore dans la halle), la caméra suit comme dehors, mais ce sont les
    // murs de la halle qui la tiennent (camera.js : abri) ; celle du dehors buterait sur le linteau et monterait dans le toit.
    // (28/12/2026, Teddy : « tu vas changer la vue dans le chai, on va pouvoir suivre le personnage comme partout ailleurs »)
    const x = ego.x, z = ego.z, sortant = Math.sin(cap) < -0.3;
    const seuil = this.dansChai ? (sortant ? (jeu.auVolant ? -82.5 : -80) : -78.6) : -76.4, large = this.dansChai ? 4 : 2.6;
    const dans = z > -59.3 && z < -39.3 && x < -64.3 && (x > -75.6 || (x > seuil && Math.abs(z + 52) < large));
    if (dans !== this.dansChai) { this.dansChai = dans; if (this.dehors) cam.pret = false; }
  }
  // Le passage à pied par la grande porte est libre : aucun véhicule (ni la remorque attelée) devant elle ni dans l'ouverture
  passageLibre() {
    const { jeu } = this.c;
    for (const v of jeu.aContourner || jeu.vehicules) {
      const E = v.m.dims && v.m.dims.emprise;
      if (!E) continue;
      const c = Math.cos(v.p.h), s = Math.sin(v.p.h);
      for (const P of PASSAGE) {
        const dx = P.x - v.p.pos.x, dz = P.z - v.p.pos.z, x = dx * c - dz * s, z = dx * s + dz * c;
        if (E.some(([x0, x1, z0, z1]) => x > x0 - 0.45 && x < x1 + 0.45 && z > z0 - 0.45 && z < z1 + 0.45)) return false;
      }
    }
    return true;
  }
  // La caméra dans la halle : la même que dehors, derrière le personnage ou le véhicule, tenue par les murs, les cuves et le
  // toit. Rend vrai si elle est posée.
  camera(dt, ego, cap, v, vehicule) {
    if (!this.auChai && !this.dansChai) return false;
    const D = this.c.cam.abri(dt, ego, cap, v, vehicule, this.halle || (this.halle = halle(this.c.monde.halleChai.userData.hauts || [])));
    this.pres = D < 0.9 && !vehicule; return true;
  }
}
// ce qui tient la caméra : la distance au premier mur (la grande porte est un passage, de z = -53,8 à -50,2 dans le mur ouest),
// aux cuves et aux grands meubles (hauts : [x0, z0, x1, z1]) ; dessous du toit
function halle(hauts) {
  const { x0, x1, z0, z1, y1 } = HALLE, large = (x, z) => { const p = 1.8 - Math.abs(z + 52); return x < -76.1 ? Math.max(-76.1 - x, p) : x < x0 ? p : Math.min(Math.max(x - x0, p), x1 - x, z - z0, z1 - z); };
  return { large, plafond: x => (x < -76.1 ? 9 : x < x0 + 0.4 ? 4.9 : y1), libre: (x, z) => { let d = large(x, z); for (const b of hauts) { const e = Math.max(b[0] - x, x - b[2], b[1] - z, z - b[3]); if (e < d) d = e; } return d; } };
}
