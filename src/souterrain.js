// Les Caves du domaine (Teddy, 27/12/2026 : « il y a un vrai souterrain ultra important qui permet de stocker les vins du
// domaine [...] accueille aussi une grande salle des fêtes et des anciens parcours de trains de mine »). Creusées dans la
// falaise de la rive sud, derrière un grand portail du quai des Troglodytes. On y entre à pied, en van, en tracteur attelé.
//
// Tout part d'un plan (SALLES) et d'une seule fonction, creux(x, z) : la distance à la roche, positive dans le vide. La
// même sert au maillage, au sol (relief.js : etage), à ce qui arrête (relief.js : creuser), à la caméra et au banc : ce
// qu'on voit et ce qui arrête sont une seule chose.
//   souterrain-decor.js  ce qui remplit les salles ; souterrain-vie.js : les gens, le petit train, la fête
//   galerie.js           la galerie secrète (quête annexe)
// Fiche : .claude/rules/souterrain.md.
import * as THREE from 'three';
import { B, C, T, MAT, MAT_ROCHE, UNI, teinter, indexer, fusion } from './modeles.js';
import { Atelier } from './engins.js';
import { etage, creuser, zLevee, frontS, LEVEE } from './relief.js';
import { XP, YS, ZF, HAUT, EMPRISE, POINTS, SALLES, TOUR, XE, XO, zQ, creux, pente, voute, salleDe, glsl, roche, net } from './souterrain-plan.js';
import { borne, lisse, angle, amortir as lisser } from './outils.js';
import { lod, QUARTIER } from './lod.js';
import { decorer, temoin } from './souterrain-decor.js';
import { VieSouterrain } from './souterrain-vie.js';
import { Galerie } from './galerie.js';
import { geoPalox } from './remorque.js';

// ce qui est plus haut que le sol : la scène et ses marches, le quai de bois de la gare [x0, z0, x1, z1, h] (souterrain-decor.js)
const SOLS = [], dessus = (x, z) => { for (let i = 0; i < SOLS.length; i++) { const s = SOLS[i]; if (x > s[0] && x < s[2] && z > s[1] && z < s[3]) return s[4]; } return 0; };

// (ce que relief.js lit : le sol des galeries, la roche qui arrête ; le banc les fausse pour prouver ses contrôles)
const TROUS = { etage: { ...EMPRISE, sol: (x, z, y) => ((y === undefined || y < HAUT) && creux(x, z) > -0.25 ? YS + dessus(x, z) : null) }, roche: { ...EMPRISE, creux, pente } };
export function construireSouterrain(K) {
  const { scene, col, plusTard, interieurs, plan } = K;
  etage(TROUS.etage); creuser(TROUS.roche);
  // la lumière : l'entrée, à part (au-dessus d'elle, la falaise est au soleil), puis tout le reste, sous 8 m de roche
  const B0 = [[[XP - 3.95, YS - 0.6, ZF + 1.5], [XP + 3.95, YS + 6.5, 364.4]], [[-116, YS - 0.6, 364], [201, 16.6, 446]]], S0 = glsl(B0);
  for (const [min, max] of B0) interieurs.push({ min, max, lampes: [], sommet: S0 });
  // le portail
  const portail = portique(), groupe = new THREE.Group(); groupe.name = 'souterrain'; groupe.visible = false; scene.add(temoin());
  scene.add(portail.gr, portail.vantaux[0], portail.vantaux[1], groupe);
  lod.ajouter(portail.gr, { taille: QUARTIER.taille, boite: new THREE.Box3(new THREE.Vector3(XP - 4, YS, ZF - 1), new THREE.Vector3(XP + 4, YS + 7, ZF + 2)) });
  const bPorte = []; plusTard.push(() => {
    // (les jambages ; la porte, fermée : deux boîtes, retirées quand elle s'ouvre ; les arbres du coteau n'arrêtent que là-haut)
    for (const s of [-1, 1]) { const b = col.boite(...(s < 0 ? [XP - 7.5, ZF - 0.1, XP - 3.42, ZF + 1.6] : [XP + 3.42, ZF - 0.1, XP + 7.5, ZF + 1.6])); b.haut = true; b.relief = true; }
    const b = col.boite(XP - 3.5, ZF + 1.2, XP + 3.5, ZF + 1.5); b.haut = true; b.sous = HAUT; bPorte.push(b);
    // (au-delà du pied de la falaise à cet endroit : elle est courbe, un seuil fixe prenait les façades de l'est, qui n'arrêtaient plus)
    for (const q of col.boites) if (q.z0 > zLevee((q.x0 + q.x1) / 2) + frontS((q.x0 + q.x1) / 2) + 3 && q.x1 > EMPRISE.x0 && q.x0 < EMPRISE.x1 && q.sur === -Infinity) q.sur = HAUT;
  });
  const reseau = [
    [[+(XP + 27).toFixed(2), zQ(XP + 27)], [XP + 12, zQ(XP + 12) + 0.3], [XP + 5.4, 347.4], [XP + 1.2, 351], [XP, 354.5], [XP, 385.4]],
    [[XP - 24, zQ(XP - 24)], [XP - 11, zQ(XP - 11) + 0.6], [XP - 5, 347.6], [XP - 1.2, 351], [XP, 354.5]],
    { sens: true, points: TOUR },
    [[XE, 405], [24, 405], [40, 405]], [[XO, 412.4], [-14, 405], [-27, 404.6]],
  ];
  if (plan) plan.push({ t: 'p', pts: [[XP - 3.6, ZF - 0.5], [XP + 3.6, ZF - 0.5], [XP + 3.6, ZF + 4], [XP - 3.6, ZF + 4]] });
  const lieux = { ...POINTS, reseau, portail: { x: XP, z: ZF, large: 6.8, haut: 6 }, emprise: EMPRISE, y: YS,
    noeuds: [reseau[0][0], reseau[1][0]], reperes: [{ id: 'caves-domaine', nom: 'Les Caves du domaine', genre: 'lieu', x: XP, z: ZF - 3.4, sous: 'Le dépôt, la salle des fêtes, le petit train des carriers' }] };
  return { lieux, groupe, portail, bPorte };
}

// le portail : l'arche de pierre taillée dans la roche, en retrait, ses deux vantaux de bois, l'imposte vitrée au-dessus
function portique() {
  const G = [], at = new Atelier(), l = 3.42, hp = 4.55, H = 6.0, z0 = ZF + 0.5, z1 = ZF + 1.55, N = 14, TAILLE = '#efe6d3', PIERRE = '#e3dac6', BOIS = '#4c3a2c', FER = '#25262a';
  const arc = (r, k) => { const t = Math.PI * k / N; return [-(l + r) * Math.cos(t), hp + (H - hp + r) * Math.sin(t)]; };
  const pt = (q, z) => [XP + q[0], YS + q[1], z];
  for (let k = 0; k < N; k++) {
    const a = arc(0, k), b = arc(0, k + 1), c = arc(0.62, k + 1), d = arc(0.62, k), col = k % 2 ? TAILLE : PIERRE;
    at.quad(pt(a, z0), pt(b, z0), pt(c, z0), pt(d, z0), col, T.pierre, [0, 0, -1]); at.quad(pt(a, z0), pt(b, z0), pt(b, z1), pt(a, z1), '#cbbf9f', T.pierre, [-a[0], -1, 0]);
  }
  // (le tympan : de l'arche au bord de la roche)
  for (let k = 0; k < N; k++) { const a = arc(0.6, k), b = arc(0.6, k + 1), bord = q => { const m = Math.max(Math.abs(q[0]) / 4.3, (q[1] - hp) / (7.1 - hp)); return [q[0] / m, hp + (q[1] - hp) / m]; }; at.quad(pt(a, z0 + 0.12), pt(b, z0 + 0.12), pt(bord(b), z0 + 0.12), pt(bord(a), z0 + 0.12), '#ebe0c6', T.pierre, [0, 0, -1]); }
  for (const s of [-1, 1]) at.poly([[4.3, 7.1], [4.3, 5.2], [3.2, 7.1]].map(q => pt([s * q[0], q[1]], z0 + 0.14)), '#ebe0c6', T.pierre, [0, 0, -1]);
  for (const s of [-1, 1]) for (let y = 0, k = 0; y < hp - 0.05; y += hp / 9, k++) { const w = 0.62 - (k % 2) * 0.1, h = hp / 9 - 0.012; G.push(teinter(B(w, h, z1 - z0, k % 2 ? TAILLE : PIERRE, XP + s * (l + w / 2), YS + y + h / 2, (z0 + z1) / 2), k % 2 ? TAILLE : PIERRE, T.pierre)); }
  G.push(teinter(B(0.8, 0.95, 0.5, TAILLE, XP, YS + H + 0.3, z0 + 0.1), TAILLE, T.pierre)); // (la clé)
  for (const s of [-1, 1]) G.push(teinter(C(0.2, 0.28, 0.9, 8, PIERRE, XP + s * (l - 0.02), YS + 0.42, z0 - 0.12), PIERRE, T.pierre)); // (les chasse-roues)
  G.push(teinter(B(2 * l, 0.3, 2.2, PIERRE, XP, YS - 0.13, ZF + 0.65), PIERRE, T.pierre)); // (le seuil)
  // l'imposte : le linteau, les rayons, un vitrage sombre
  const zi = ZF + 1.36; G.push(teinter(B(2 * l, 0.24, 0.2, BOIS, XP, YS + hp - 0.02, zi), BOIS, T.bois));
  { const L = [pt([l, hp], zi), pt([-l, hp], zi)]; for (let k = 0; k <= N; k++) L.push(pt(arc(0, k), zi)); at.poly(L, '#3b3226', T.lisse, [0, 0, -1]); at.poly(L, '#3b3226', T.lisse, [0, 0, 1]); }
  for (let k = 2; k < N - 1; k += 2) { const q = arc(-0.06, k), a = Math.atan2(q[1] - hp, q[0]), r = Math.hypot(q[0], q[1] - hp), g = B(r, 0.09, 0.12, BOIS, r / 2, 0, 0); g.rotateZ(a); g.translate(XP, YS + hp, zi); G.push(teinter(g, BOIS, T.bois)); }
  G.push(...at.geos());
  const m = new THREE.Mesh(indexer(fusion(net(G)), true), MAT); m.castShadow = m.receiveShadow = true; m.name = 'souterrain : portail'; m.matrixAutoUpdate = false;
  // un vantail : des planches debout, trois pentures, des clous, un anneau ; il pivote sur son jambage, vers le dedans
  const vantaux = [-1, 1].map(s => {
    const g = [], w = l - 0.02; for (let k = 0; k < 11; k++) { const c = ['#6b4a30', '#745136', '#63452d'][k % 3]; g.push(teinter(B(w / 11 - 0.008, hp - 0.2, 0.1, c, -s * (k + 0.5) * w / 11, hp / 2 - 0.05, 0), c, T.bois)); }
    for (const y of [0.55, hp / 2, hp - 0.75]) for (const f of [-1, 1]) g.push(B(w - 0.25, 0.13, 0.03, FER, -s * (w - 0.25) / 2, y, f * 0.06), ...[0.4, 1.2, 2.0, 2.8].map(u => C(0.035, 0.035, 0.03, 6, '#3a3b40', -s * u, y, f * 0.085, 'z')));
    for (const f of [-1, 1]) g.push(B(0.06, 0.5, 0.05, FER, -s * (w - 0.3), 1.35, f * 0.09));
    const v = new THREE.Mesh(indexer(fusion(net(g)), true), MAT); v.castShadow = v.receiveShadow = true; v.position.set(XP + s * l, YS, ZF + 1.36); v.name = 'souterrain : vantail'; v.userData.s = s; return v;
  });
  return { gr: m, vantaux };
}

/* ---------------------------------------------------------------- côté jeu (main.js : jeu.souterrain)
   c : { jeu, monde, scene, col, camera, cam, hud, gestes, regarder, isoler, vehicules(), remorque, garder, son } */
const BLOCS = [['entree'], ['depot', 'rond'], ['chais', 'passage'], ['galerieE'], ['salle'], ['galerieO'], ['gare'], ['voie', 'taille', 'carriere', 'puits'], ['secrete', 'goutte', 'tresor']];
// d'une salle, celles qu'on voit
const VUES = { entree: 'entree depot galerieE galerieO', rond: 'entree depot chais galerieE galerieO gare', depot: 'entree depot chais galerieE galerieO salle gare', chais: 'chais depot', passage: 'chais depot', galerieE: 'depot galerieE salle galerieO entree', salle: 'salle galerieE depot secrete', galerieO: 'galerieO depot gare galerieE voie', gare: 'gare galerieO depot voie', voie: 'voie gare galerieO', taille: 'voie gare', carriere: 'voie', puits: 'voie gare', secrete: 'secrete salle', goutte: 'secrete', tresor: 'secrete' };
export class Souterrain {
  constructor(c) {
    this.c = c; const M = c.monde.souterrain; this.M = M; this.L = M.lieux; this.g = M.groupe; this.v = M.portail.vantaux; this.bPorte = M.bPorte;
    this.k = 0; this.force = 0; this.isole = false; this.blocs = new Map(); this.pret = 0; this.lampes0 = 1; this.fete = 0; this.obstacles = []; this.quand = []; this.sols = SOLS; this.plan = { trous: TROUS, creux, voute, salleDe, SALLES, YS, HAUT, ZF, XP }; // (plan : pour le banc)
    c.garder(this.g); for (const o of [...this.v, M.portail.gr]) c.garder(o);
    this.dehors0 = true; this.salle = null; this.paloxN = 0; this.neufsN = 0; this.nus = true;
    this.galerie = new Galerie(this); this.vie = new VieSouterrain(this);
  }
  // un meuble qui arrête (souterrain-decor.js) ; haut : la caméra passe devant lui ; bas : il s'enjambe
  mur(x0, z0, x1, z1, h) { const b = this.c.col.boite(x0, z0, x1, z1); b.sous = HAUT; if (h <= 0.55) b.h = h; if (h > 1.45) this.obstacles.push([x0, z0, x1, z1]); return b; }
  dedans(x, z, y = YS) { return y < HAUT && z > ZF + 1.5 && creux(x, z) > 0; }
  get actif() { return this.isole; }
  // ouvre le portail (une mission, l'approche) : il reste ouvert quelques secondes
  ouvrir(t = 6) { this.force = Math.max(this.force, t); }
  montrerPalox(n, nus = true) { this.paloxN = n; this.nus = nus; this.vuPalox(); }
  montrerNeufs(n) { this.neufsN = n; this.vuPalox(); }
  vuPalox() {
    if (!this.pret || this.pret < 2) return; const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
    if (!this.pal) { this.pal = [this.L.palox, this.L.paloxNeufs].map(L => { const m = new THREE.InstancedMesh(geoPalox(false), MAT, 6); L.forEach((o, i) => m.setMatrixAt(i, M.compose(p.set(o.x, o.y, o.z), q.setFromAxisAngle(Y, o.h), e))); m.name = 'souterrain : palox'; m.computeBoundingSphere(); this.blocs.get('depot').add(m); m.updateMatrixWorld(true); m.matrixAutoUpdate = false; return m; }); this.bPal = [this.L.palox, this.L.paloxNeufs].map(L => { const b = this.mur(Math.min(...L.map(o => o.x)) - 0.55, Math.min(...L.map(o => o.z)) - 0.65, Math.max(...L.map(o => o.x)) + 0.55, Math.max(...L.map(o => o.z)) + 0.65, 1.4); b.fantome = true; return b; }); }
    this.pal[0].count = this.paloxN; this.pal[0].visible = this.paloxN > 0; this.pal[0].geometry = geoPalox(!this.nus); this.pal[1].count = this.neufsN; this.pal[1].visible = this.neufsN > 0; this.bPal[0].fantome = !this.paloxN; this.bPal[1].fantome = !this.neufsN;
  }
  // ce qu'on peut faire ici, à pied (main.js : agir, toucher) ; Échap pendant le tour du petit train
  get offre() { return this.galerie.offre || (this.ici ? this.vie.offre : null); }
  get etiquettes() { return [this.vie.etq, this.galerie.etq]; }
  agir() { return this.galerie.agir() || (this.ici && this.vie.agir()); }
  taches(t) { this.vie.taches(t); }
  // la construction, une salle par image, en approchant (tout de suite si l'on y est déjà)
  construire(tout) {
    while (this.pret < BLOCS.length) {
      const noms = BLOCS[this.pret++], g = new THREE.Group(); g.name = 'souterrain : ' + noms[0];
      const m = new THREE.Mesh(indexer(roche(noms), false), MAT_ROCHE); m.name = 'souterrain : roche ' + noms[0]; m.receiveShadow = false; g.add(m);
      for (const n of noms) this.blocs.set(n, g); decorer(noms[0], g, this); if (noms[0] === 'secrete') this.galerie?.batir(g); if (noms[0] === 'voie') this.galerie?.batirPuits(g);
      g.traverse(o => { if (o !== g) { o.updateMatrix(); if (!o.userData.bouge) o.matrixAutoUpdate = false; } }); this.g.add(g); g.updateMatrixWorld(true);
      if (noms[0] === 'depot') this.vuPalox();
      if (!tout) return;
    }
  }
  // avant la conduite et la marche, à chaque image. ego : { x, y, z }
  maj(dt, ego) {
    const c = this.c, d = Math.hypot(ego.x - XP, ego.z - ZF), ici = this.dedans(ego.x, ego.z, ego.y);
    if (this.pret < BLOCS.length && (d < 60 || ici)) this.construire(ici || d < 16); // (60 m : qui passe le pont ou longe le quai au loin ne les charge pas)
    // les vantaux : qui approche (le joueur, son véhicule et ce qu'il tire) ; ils se referment quand tout est passé
    const pres = this.passe(ego); this.force -= dt;
    const but = pres || this.force > 0 ? 1 : 0; this.k = borne(this.k + Math.sign(but - this.k) * dt / 1.5, 0, 1); if (Math.abs(but - this.k) < 1e-3) this.k = but;
    const a = lisse(this.k) * 1.52; for (const v of this.v) v.rotation.y = v.userData.s * a;
    for (const b of this.bPorte) b.fantome = this.k > 0.6;
    if (this.k > 0 && this.k < 1 && !this.tP) { this.tP = 1; c.son?.jouer?.('portail'); } else if (this.k === 0 || this.k === 1) this.tP = 0;
    // au fond, les vantaux fermés : l'extérieur quitte la scène ; il revient avant qu'ils ne se rouvrent
    const fond = ici && !pres && this.k === 0;
    if (fond && !this.isole) { this.isole = true; c.regarder(true, 120); c.isoler(true, c.vehicules()); }
    else if (!fond && this.isole) { this.isole = false; c.isoler(false); c.regarder(false); }
    this.ici = ici; const vu = ici || this.k > 0; this.g.visible = vu;
    if (vu) {
      if (UNI.uLampes && (!this.tenu || UNI.uLampes.value !== this.lampesIci)) this.lampes0 = UNI.uLampes.value; // (réglées par un autre module pendant qu'on est au fond : c'est sa valeur qu'on rend)
      this.tenu = true;
      this.salle = salleDe(ego.x, ego.z) || this.salle || 'entree'; const L = VUES[this.salle].split(' '), V = new Set(L.map(n => this.blocs.get(n))); if (!ici) V.clear(), V.add(this.blocs.get('entree')), V.add(this.blocs.get('depot'));
      const cs = salleDe(c.camera.position.x, c.camera.position.z); if (cs) for (const n of VUES[cs].split(' ')) V.add(this.blocs.get(n));
      for (const g of this.g.children) if (g.userData.toujours !== true) g.visible = V.has(g);
      if (UNI.uLampes) this.lampesIci = UNI.uLampes.value = 1 + (this.tresor ? 2 : 0) + (this.torche ? 4 : 0) + Math.min(0.96, this.fete);
    } else if (this.tenu) { this.tenu = false; if (UNI.uLampes) UNI.uLampes.value = this.lampes0; }
    for (const f of this.quand) f(dt, ego, ici);
  }
  passe(ego) {
    const z0 = this.ici ? 340 : ZF - 14, dans = p => Math.abs(p.x - XP) < (p.z < ZF ? 11 : 4.5) && p.z > z0 && p.z < ZF + 16.5 && (p.y === undefined || p.y < HAUT);
    if (dans(ego)) return true; const r = this.c.remorque; return !!(r && r.attelee && dans(r.pos)) ;
  }

  /* la caméra : la même que dehors (camera.js : suivre), mais c'est la roche qui la tient. Elle recule tant que creux() est
     libre, reste sous la voûte, et devant les grands meubles (obstacles : [x0, z0, x1, z1, haut]). */
  libre(x, z) { let d = z < ZF + 1.2 ? (Math.abs(x - XP) < 3.3 || z < ZF - 0.4 ? 3 : -1) : creux(x, z); for (const o of this.obstacles) { const e = Math.max(o[0] - x, x - o[2], o[1] - z, z - o[3]); if (e < d) d = e; } return d; }
  camera(dt, ego, cap, v, vehicule) {
    if (!this.ici || this.vue) return this.vue ? this.vue(dt) : false;
    const cam = this.c.cam, ct = cam.ctrl, pret = cam.pret;
    if (ct) { const r = ct.cam; if (r.x || r.y) { cam.tourner(-r.x, r.y); r.x = r.y = 0; } if (ct.kcam || ct.kcamY) cam.tourner(-ct.kcam * 2.1 * dt, ct.kcamY * 1.1 * dt); if (r.zoom !== 1) { cam.zoom = borne(cam.zoom * r.zoom, 0.6, 1.4); r.zoom = 1; } if (r.recentrer) { r.recentrer = false; cam.tMain = 99; cam.recentre = true; } }
    cam.tMain += dt; const av = Math.abs(v), etroit = lisse(borne((creux(ego.x, ego.z) - 1) / 2.5, 0, 1)), dist = (vehicule ? 8.4 : 3.1 + 2.2 * etroit) * cam.zoom, haut = vehicule ? 3.9 : 1.75 + 0.75 * etroit;
    if (!pret) { cam.tMain = 99; cam.tangage = 0; cam.cx = ego.x; cam.cz = ego.z; cam.cy = ego.y; cam.yaw = cap; cam.dist = dist; cam.haut = haut; cam.ax = cam.az = 0; }
    cam.dist += (dist - cam.dist) * lisser(dt, 2.2); cam.haut += (haut - cam.haut) * lisser(dt, 2.2);
    if (cam.tMain > (vehicule ? 1.4 : 2.4)) { const e = angle(cap - cam.yaw), f = (1 + Math.cos(e)) / 2; let k = vehicule ? (v > 0.4 ? 2.1 * Math.min(1, av / 4) : v < -0.4 ? 0.3 : 0) : 1.7 * Math.min(1, av / 2.6) * f * f; if (cam.recentre) { k = Math.max(k, 4); if (Math.abs(e) < 0.03) cam.recentre = false; } cam.yaw = angle(cam.yaw + e * lisser(dt, k)); cam.tangage *= 1 - lisser(dt, 0.9); }
    const kc = lisser(dt, 11), la = borne(v * 0.2, -1, vehicule ? 2 : 0.6); cam.ax += (Math.sin(cap) * la - cam.ax) * lisser(dt, 2.4); cam.az += (Math.cos(cap) * la - cam.az) * lisser(dt, 2.4);
    let px = ego.x + cam.ax, pz = ego.z + cam.az; if (this.libre(px, pz) < 0.35) { px = ego.x; pz = ego.z; } cam.cx += (px - cam.cx) * kc; cam.cz += (pz - cam.cz) * kc; cam.cy += (ego.y - cam.cy) * lisser(dt, 6);
    px = cam.cx; pz = cam.cz; const yx = Math.sin(cam.yaw), yz = Math.cos(cam.yaw), M = 0.38; let s = 0;
    while (s < cam.dist) { const d = this.libre(px - yx * s, pz - yz * s); if (d < M) break; s += Math.max(0.06, (d - M) * 0.7); }
    s = Math.min(s, cam.dist); cam.dCol = pret ? (s < cam.dCol ? s : cam.dCol + (s - cam.dCol) * lisser(dt, 2.4)) : s;
    const D = Math.max(0.05, Math.min(cam.dist, cam.dCol)), x = px - yx * D, z = pz - yz * D, h = cam.haut + cam.tangage * cam.dist + (cam.dist - D) * 0.1, plaf = (z < ZF + 1.2 ? 5.4 : voute(x, z)) - 0.45;
    cam.pos.set(x, cam.cy + borne(h, 0.9, Math.max(1.3, plaf)), z); cam.regard.set(px + yx * 2.6, cam.cy + (vehicule ? 1.8 : 1.45) + Math.max(0, -cam.tangage) * 3, pz + yz * 2.6); cam.pret = true;
    cam.c.position.copy(cam.pos); cam.c.lookAt(cam.regard); cam.fovPlus += (0 - cam.fovPlus) * lisser(dt, 2); if (Math.abs(cam.c.fov - cam.fovBase - cam.fovPlus) > 0.02) { cam.c.fov = cam.fovBase + cam.fovPlus; cam.c.updateProjectionMatrix(); } cam.fovPose = cam.c.fov;
    this.pres = D < 0.9 && !vehicule; return true;
  }
}
