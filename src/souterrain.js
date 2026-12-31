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
import { XP, YS, ZF, HAUT, EMPRISE, POINTS, SALLES, LAMPES, TOUR, XE, XO, zQ, creux, pente, voute, salleDe, glsl, roche, net } from './souterrain-plan.js';
import { borne, lisse, angle, amortir as lisser } from './outils.js';
import { lod, QUARTIER } from './lod.js';
import { creerFaisceaux, creerPoussieres } from './faisceaux.js'; // la lumière et les poussières dans l'air
import { decorer, temoin } from './souterrain-decor.js';
import { VieSouterrain } from './souterrain-vie.js';
import { versVoie } from './souterrain-travail.js';
import { Galerie } from './galerie.js';
import { SOUTERRAIN as TX } from './textes.js';
import { geoPalox } from './remorque.js';

// ce qui est plus haut que le sol : la scène et ses marches, le quai de bois de la gare [x0, z0, x1, z1, h] (souterrain-decor.js)
const SOLS = [], dessus = (x, z) => { for (let i = 0; i < SOLS.length; i++) { const s = SOLS[i]; if (x > s[0] && x < s[2] && z > s[1] && z < s[3]) return s[4]; } return 0; };

// (ce que relief.js lit : le sol des galeries, la roche qui arrête ; le banc les fausse pour prouver ses contrôles)
const TROUS = { etage: { ...EMPRISE, sol: (x, z, y) => ((y === undefined || y < HAUT) && creux(x, z) > -0.25 ? YS + dessus(x, z) : null) }, roche: { ...EMPRISE, creux, pente } };
export function* construireSouterrain(K) {
  const { scene, col, plusTard, interieurs, plan } = K;
  etage(TROUS.etage); creuser(TROUS.roche);
  // la lumière : l'entrée, à part (au-dessus d'elle, la falaise est au soleil), puis tout le reste, sous 8 m de roche
  const B0 = [[[XP - 3.95, YS - 0.6, ZF + 1.5], [XP + 3.95, YS + 6.5, 364.4]], [[-116, YS - 0.6, 364], [201, 16.6, 481]]], S0 = glsl(B0);
  for (const [min, max] of B0) interieurs.push({ min, max, lampes: [], sommet: S0 });
  // le portail
  const portail = portique(), groupe = new THREE.Group(); groupe.name = 'souterrain'; groupe.visible = false;
  scene.add(portail.gr, portail.vantaux[0], portail.vantaux[1], groupe);
  lod.ajouter(portail.gr, { taille: QUARTIER.taille, boite: new THREE.Box3(new THREE.Vector3(XP - 4, YS, ZF - 1), new THREE.Vector3(XP + 4, YS + 7, ZF + 2)) });
  // les deux boutons du portail (28/12/2026, Teddy : « il faut un bouton pour l'ouvrir ») : une borne sur le quai, un boîtier au
  // mur, dedans ; leur voyant : rouge, fermé ; vert, ouvert
  const boutons = bornesPortail(); scene.add(boutons.gr, ...boutons.voyants); lod.ajouter(boutons.gr, { portee: 60, centre: { x: XP + 4, y: YS + 1, z: ZF } });
  const bPorte = []; plusTard.push(() => {
    { const q = POINTS.boutons.dehors, b = col.boite(q.x - 0.16, q.z - 0.14, q.x + 0.16, q.z + 0.14); b.sous = HAUT; b.h = 1.3; }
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
    [[XE, 412.4], [17, 410.3], [21.4, 406.6], [24.6, 405], [40, 405]] /* (autour du quai de chargement : souterrain-livraisons.js) */, [[XO, 412.4], [-14, 405], [-24, 404.6]],
    [[XP, 417.6], [XP, 446], [XP, 468]], [[XP, 446], [-22, 446]], [[XP, 446], [28, 446]],
  ];
  if (plan) plan.push({ t: 'p', pts: [[XP - 3.6, ZF - 0.5], [XP + 3.6, ZF - 0.5], [XP + 3.6, ZF + 4], [XP - 3.6, ZF + 4]] });
  const lieux = { ...POINTS, reseau, portail: { x: XP, z: ZF, large: 6.8, haut: 6 }, emprise: EMPRISE, y: YS,
    noeuds: [reseau[0][0], reseau[1][0]], reperes: [{ id: 'caves-domaine', nom: 'Les Caves du domaine', genre: 'lieu', x: XP, z: ZF - 3.4, sous: 'Les chais, la cave des bouteilles, la salle des fêtes, le petit train' }] };
  return { lieux, groupe, portail, bPorte, boutons };
}
function bornesPortail() {
  const G = [], V = [], JAUNE = '#d9a02e', NOIR = '#25262a', at = (x, y, z, ry, L) => { for (const g of L) { g.rotateY(ry); g.translate(x, YS + y, z); G.push(g); } };
  const boitier = () => [teinter(B(0.26, 0.36, 0.12, JAUNE, 0, 0, 0), JAUNE, T.carrosserie), B(0.2, 0.3, 0.02, NOIR, 0, 0, 0.065), C(0.055, 0.055, 0.05, 14, '#3d8a4f', 0, 0.02, 0.09, 'z'), C(0.07, 0.07, 0.02, 14, '#c9ccd1', 0, 0.02, 0.075, 'z'), C(0.03, 0.035, 0.05, 10, '#a5303a', 0, -0.1, 0.085, 'z')];
  const { dehors: a, dedans: b } = POINTS.boutons;
  at(a.x, 1.12, a.z, Math.PI, boitier()); G.push(teinter(B(0.14, 1.0, 0.1, '#5c5f66', a.x, YS + 0.5, a.z + 0.03), '#5c5f66', T.carrosserie), teinter(B(0.4, 0.06, 0.34, '#e3dac6', a.x, YS + 0.03, a.z), '#e3dac6', T.pierre));
  at(b.x, 1.25, b.z, -Math.PI / 2, boitier()); G.push(B(0.04, 2.6, 0.04, '#5c5f66', b.x + 0.1, YS + 2.7, b.z));
  const gr = new THREE.Mesh(indexer(fusion(net(G)), true), MAT); gr.name = 'souterrain : boutons'; gr.castShadow = false; gr.receiveShadow = true;
  for (const [q, y, dx, dz, ry] of [[a, 1.255, 0, -0.082, Math.PI], [b, 1.385, -0.082, 0, -Math.PI / 2]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.032, 12), new THREE.MeshBasicMaterial({ color: '#ff5340' })); m.rotation.y = ry; m.position.set(q.x + dx, YS + y, q.z + dz); m.name = 'souterrain : voyant'; m.castShadow = false; V.push(m); }
  return { gr, voyants: V };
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
    g.push(B(w + 0.02, hp - 0.12, 0.03, '#4a3324', -s * w / 2, hp / 2 - 0.05, 0)); if (s < 0) g.push(teinter(B(0.12, hp - 0.14, 0.04, '#5b3a2a', w + 0.02, hp / 2 - 0.05, -0.07), '#5b3a2a', T.bois)); // (et le battement, qui couvre le joint du milieu)
    // // (29/12/2026 : derrière les planches ; la lumière des Caves passait entre elles en traits blancs)
    const v = new THREE.Mesh(indexer(fusion(net(g)), true), MAT); v.userData.bouge = true; v.castShadow = v.receiveShadow = true; v.position.set(XP + s * l, YS, ZF + 1.36); v.name = 'souterrain : vantail'; v.userData.s = s; return v;
  });
  return { gr: m, vantaux };
}

/* ---------------------------------------------------------------- côté jeu (main.js : jeu.souterrain)
   c : { jeu, monde, scene, col, camera, cam, hud, gestes, regarder, isoler, vehicules(), remorque, garder, son } */
const BLOCS = [['entree'], ['depot', 'rond'], ['chais', 'passage'], ['galerieE'], ['salle'], ['galerieO'], ['gare'], ['voie', 'taille', 'carriere', 'puits', 'mer', 'gabare', 'abri', 'pressoir', 'cuvier', 'eleve', 'lattes'], ['rue', 'porteF', 'porteB'], ['futs'], ['tirage'], ['atelier'], ['secrete', 'goutte', 'tresor']];
// d'une salle, celles qu'on voit
const VUES = { entree: 'entree depot galerieE galerieO rue atelier', rond: 'entree depot chais galerieE galerieO gare rue atelier', depot: 'entree depot chais galerieE galerieO salle gare rue futs tirage atelier',
  rue: 'rue depot futs tirage atelier', porteF: 'rue futs tirage', porteB: 'rue futs tirage', futs: 'futs rue tirage', tirage: 'tirage rue futs', atelier: 'atelier rue depot', chais: 'chais depot', passage: 'chais depot', galerieE: 'depot galerieE salle galerieO entree', salle: 'salle galerieE depot secrete', galerieO: 'galerieO depot gare galerieE voie', gare: 'gare galerieO depot voie', voie: 'voie gare galerieO', taille: 'voie gare', carriere: 'voie', puits: 'voie gare', secrete: 'secrete salle', goutte: 'secrete', tresor: 'secrete' };
for (const n of BLOCS[7]) if (!VUES[n]) VUES[n] = 'voie gare';
export class Souterrain {
  versVoie(n) { return versVoie(n); } // (le banc : ses captures des scènes du train)
  constructor(c) {
    this.temoins = temoin(c.leger); // (hors de la scène : main.js, preparerCaves)
    this.c = c; const M = c.monde.souterrain; this.M = M; this.L = M.lieux; this.g = M.groupe; this.v = M.portail.vantaux; this.bPorte = M.bPorte;
    this.k = 0; this.force = 0; this.isole = false; this.blocs = new Map(); this.pret = 0; this.lampes0 = 1; this.fete = 0; this.obstacles = []; this.quand = []; this.sols = SOLS; this.plan = { trous: TROUS, creux, voute, salleDe, SALLES, YS, HAUT, ZF, XP }; // (plan : pour le banc)
    c.garder(this.g); for (const o of [...this.v, M.portail.gr, M.boutons.gr, ...M.boutons.voyants]) c.garder(o);
    // (28/12/2026 : main.js fige la matrice de tout ce que contient la scène au démarrage ; les vantaux tournaient sur le papier,
    // à l'image ils restaient fermés, et l'on passait au travers)
    for (const v of this.v) v.matrixAutoUpdate = true;
    this.voulu = false; this.tempo = 0; this.nBlocs = BLOCS.length; this.etqPorte = c.hud.action(''); this.offrePorte = null;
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
  get offre() { return this.galerie.offre || this.offrePorte || (this.ici ? this.vie.offre : null); }
  get etiquettes() { return [this.vie.etq, this.galerie.etq, this.etqPorte]; }
  agir() { return this.galerie.agir() || this.agirPorte() || (this.ici && this.vie.agir()); }
  // le bouton du portail, à pied ; au volant, la télécommande du tableau de bord (main.js : agir)
  agirPorte() { if (!this.offrePorte || this.c.gestes.actif) return false; this.voulu = !this.voulu; this.tempo = this.c.jeu.auVolant ? 20 : 8; /* (le temps de démarrer) */ this.c.son?.jouer?.('tap'); return true; }
  // au volant, conduite au doigt, la mission de l'autre côté du portail : on presse la télécommande tout seul
  telecommande(ego, ici) { const j = this.c.jeu, q = j.auVolant && this.c.ctrl.id !== null ? this.c.cible?.() : null; if (!q) return false; const la = q.z > ZF + 2 && (q.y === undefined || q.y < HAUT) && creux(q.x, q.z) > 0; return la !== ici && Math.hypot(ego.x - XP, ego.z - ZF) < (ici ? 27 : 30) && ego.y < HAUT; }
  chercherPorte(ego, ici) {
    const c = this.c, j = c.jeu, B = this.L.boutons, z = ego.z - ZF, dx = Math.abs(ego.x - XP), ouvert = this.voulu || this.k > 0.5; let O = null;
    if (!j.dedans && !c.gestes.actif && c.libre() && ego.y > YS - 1.5 && ego.y < HAUT && !(this.vie.tour)) {
      const E = TX.etiquettes, txt = this.voulu ? E.fermer : E.ouvrir;
      if (j.auVolant) { if (!ouvert && ((dx < 9 && z > -15 && z < 0) || (ici && dx < 4 && z > 0 && z < 22))) O = { txt, x: XP, y: YS + 2.4, z: ici ? ZF + 1.8 : ZF + 0.9 }; }
      else if (!ici) { if (Math.hypot(ego.x - B.dehors.x, ego.z - B.dehors.z) < 2.3 || (!ouvert && dx < 3.8 && z > -6)) O = { txt, x: B.dehors.x, y: YS + 1.75, z: B.dehors.z }; }
      else if (z > 5 && z < 12) O = { txt, x: B.dedans.x - 0.1, y: YS + 1.85, z: B.dedans.z };
    }
    this.offrePorte = O; if (O) c.hud.libeller(this.etqPorte, O.txt); c.hud.placer(this.etqPorte, O ? O.x : 0, O ? O.y : 0, O ? O.z : 0, !!O);
  }
  taches(t) { this.vie.taches(t); }
  // la construction, une salle par image, en approchant (tout de suite si l'on y est déjà)
  construire(tout) {
    while (this.pret < BLOCS.length) {
      const noms = BLOCS[this.pret++], g = new THREE.Group(); g.name = 'souterrain : ' + noms[0];
      const m = new THREE.Mesh(indexer(roche(noms), false), MAT_ROCHE); m.name = 'souterrain : roche ' + noms[0]; m.receiveShadow = !this.c.leger; g.add(m);
      for (const n of noms) this.blocs.set(n, g); decorer(noms[0], g, this); if (noms[0] === 'secrete') this.galerie?.batir(g); if (noms[0] === 'voie') this.galerie?.batirPuits(g);
      // (29/12/2026 : tout ce qui meuble porte et reçoit l'ombre des lampes, sur ordinateur ; ce qui a déjà dit non garde son avis)
      if (!this.c.leger) g.traverse(o => { if (o.isMesh && o.material !== MAT_ROCHE && !o.userData.lumiere && !o.material.transparent) o.castShadow = o.receiveShadow = true; });
      g.traverse(o => { if (o !== g) { o.updateMatrix(); if (!o.userData.bouge) o.matrixAutoUpdate = false; } }); this.g.add(g); g.updateMatrixWorld(true);
      if (noms[0] === 'depot') this.vuPalox();
      if (!tout) return;
    }
  }
  // avant la conduite et la marche, à chaque image. ego : { x, y, z }
  maj(dt, ego) {
    this.ombres = !this.c.leger && this.c.ombres();
    const c = this.c, d = Math.hypot(ego.x - XP, ego.z - ZF), ici = this.dedans(ego.x, ego.z, ego.y);
    if (this.pret < BLOCS.length && (d < 60 || ici)) this.construire(ici || d < 16); // (60 m : qui passe le pont ou longe le quai au loin ne les charge pas)
    // les vantaux : au bouton (voulu) ; ils se referment au bouton, ou tout seuls quand on s'est éloigné ; jamais sur
    // quelqu'un (balaie : là où ils passent)
    const pres = this.passe(ego); this.force -= dt; if (!this.voulu && this.telecommande(ego, ici)) { this.voulu = true; this.tempo = 4; c.son?.jouer?.('tap'); }
    if (this.voulu) { if (pres) this.tempo = 4; else if ((this.tempo -= dt) <= 0) this.voulu = false; }
    let but = this.voulu || this.force > 0 ? 1 : 0; if (!but && this.k > 0 && this.passe(ego, true)) but = this.k > 0.6 ? 1 : this.k;
    this.k = borne(this.k + Math.sign(but - this.k) * dt / 2.4, 0, 1); if (Math.abs(but - this.k) < 1e-3) this.k = but;
    const a = lisse(this.k) * 1.52; for (const v of this.v) v.rotation.y = v.userData.s * a;
    for (const b of this.bPorte) b.fantome = this.k > 0.7;
    if (this.vert !== this.k > 0.7) { this.vert = this.k > 0.7; for (const m of this.M.boutons.voyants) m.material.color.set(this.vert ? '#5dff8a' : '#ff5340'); }
    this.chercherPorte(ego, ici);
    if (this.k > 0 && this.k < 1 && !this.tP) { this.tP = 1; c.son?.jouer?.('portail'); } else if (this.k === 0 || this.k === 1) this.tP = 0;
    // au fond, les vantaux fermés : l'extérieur quitte la scène ; il revient avant qu'ils ne se rouvrent
    const fond = ici && !but && this.k === 0;
    if (fond && !this.isole) { this.isole = true; c.regarder(true, 120); c.isoler(true, c.vehicules()); }
    else if (!fond && this.isole) { this.isole = false; c.isoler(false); c.regarder(false); }
    this.ici = ici; const vu = ici || this.k > 0; this.g.visible = vu;
    if (vu) {
      if (UNI.uLampes && (!this.tenu || UNI.uLampes.value !== this.lampesIci)) this.lampes0 = UNI.uLampes.value; // (réglées par un autre module pendant qu'on est au fond : c'est sa valeur qu'on rend)
      this.tenu = true;
      this.salle = salleDe(ego.x, ego.z) || this.salle || 'entree'; const L = VUES[this.salle].split(' '), V = new Set(L.map(n => this.blocs.get(n))); if (!ici) V.clear(), ['entree', 'depot', 'rue', 'atelier'].forEach(n => V.add(this.blocs.get(n))); // (le portail, l'arche et la rue sont dans le même axe)
      const cs = salleDe(c.camera.position.x, c.camera.position.z); if (cs) for (const n of VUES[cs].split(' ')) V.add(this.blocs.get(n));
      for (const g of this.g.children) if (g.userData.toujours !== true) g.visible = V.has(g);
      if (UNI.uLampes) this.lampesIci = UNI.uLampes.value = 1 + (this.tresor ? 2 : 0) + (this.torche ? 4 : 0) + ((this.ombre = ici && this.ombres) ? 8 : 0) + Math.min(0.96, this.fete);
    } else if (this.tenu) { this.tenu = false; if (UNI.uLampes) UNI.uLampes.value = this.lampes0; }
    if (!vu) this.ombre = false; this.air(ici, vu);
    for (const f of this.quand) f(dt, ego, ici);
  }
  // la lumière dans l'air (faisceaux.js) : sous chaque suspension, le jour du portail, le puits ; les poussières
  air(ici, vu) {
    if (!this.brume) {
      if (!vu || this.pret < BLOCS.length) return; const L = [];
      for (const [x, y, z, , , f, genre] of LAMPES) if (!genre && y > 2.6 && f > 1) L.push({ x, y: YS + y + 0.05, z, r0: 0.2, r1: Math.min(2.3, 0.62 * y), h: Math.min(4.6, y * 0.92), c: '#ffc27a', f: 0.075 * f });
      L.push({ x: XP, y: YS + 2.5, z: ZF + 1.6, r0: 3.1, r1: 3.6, h: 13, ax: 0, ay: -0.1, az: 1, c: '#bcd4f2', f: 0.3, g: 1 });
      L.push({ x: -78, y: YS + Math.min(8, voute(-78, 438)), z: 438, r0: 1.0, r1: 1.9, h: 7, c: '#a9cdf0', f: 0.55, g: 2 });
      this.brume = creerFaisceaux(L, 'souterrain : faisceaux'); this.poussieres = creerPoussieres(this.c.leger ? 160 : 420);
      for (const m of [this.brume, this.poussieres]) { m.userData.toujours = true; this.g.add(m); }
    }
    const jour = 1 - UNI.uNuit.value; this.brume.K.set(1 - 0.75 * Math.min(1, this.fete), this.k * jour, jour, 0); this.poussieres.visible = ici;
  }
  passe(ego, balaie) {
    const dans = balaie ? p => Math.abs(p.x - XP) < 4 && p.z > ZF - 2.4 && p.z < ZF + (p === ego && !this.c.jeu.auVolant ? 5.4 : 7.5) && (p.y === undefined || p.y < HAUT) : p => Math.abs(p.x - XP) < (p.z < ZF ? 11 : 4.5) && p.z > 340 && p.z < ZF + 16.5 && (p.y === undefined || p.y < HAUT);
    if (dans(ego)) return true; const r = this.c.remorque; return !!(r && r.attelee && dans(r.pos)) ;
  }

  /* la caméra : la même que dehors (camera.js : suivre), mais c'est la roche qui la tient. Elle recule tant que creux() est
     libre, reste sous la voûte, et devant les grands meubles (obstacles : [x0, z0, x1, z1, haut]). */
  libre(x, z) { let d = z < ZF + 1.2 ? (Math.abs(x - XP) < 3.3 || z < ZF - 0.4 ? 3 : -1) : creux(x, z); for (const o of this.obstacles) { const e = Math.max(o[0] - x, x - o[2], o[1] - z, z - o[3]); if (e < d) d = e; } return d; }
  camera(dt, ego, cap, v, vehicule) {
    if (!this.ici || this.vue) return this.vue ? this.vue(dt) : false;
    const D = this.c.cam.abri(dt, ego, cap, v, vehicule, this.abri || (this.abri = { libre: (x, z) => this.libre(x, z), large: (x, z) => creux(x, z), plafond: (x, z) => (z < ZF + 1.2 ? 5.4 : voute(x, z)) }));
    this.pres = D < 0.9 && !vehicule; return true;
  }
}
