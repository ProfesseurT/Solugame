// Ce qui vit autour des services de la commune (services.js), en plus de leurs habitants (habitants.js) :
// - les vitrines : éclairées quand c'est ouvert (l'intérieur peint, plus vif à la nuit tombée), le rideau baissé sinon ;
//   les heures et les jours viennent d'outils.js (HORAIRES, JOURS : pharmacie, boucherie, sante, poste, station) ;
// - la croix verte de la pharmacie : allumée aux heures d'ouverture, elle clignote, s'éteint, court en chenille ;
// - les projecteurs du stade : allumés les soirs d'entraînement (les herses éclairées, la nappe de lumière sur l'herbe) ;
// - le ballon : les joueurs lui courent après (le plus proche y va, tire vers un autre) ; à pied, on tire dedans aussi ;
// - le feu rouge du château d'eau, la nuit : on le voit de partout.
// Légèreté : chaque lieu a sa portée (les vitrines et la croix 170 m, le stade 230 m) ; au-delà, rien n'est calculé ni
// dessiné, sauf le feu du château d'eau (un test d'heure).
import * as THREE from 'three';
import { S, fusion, MAT } from './modeles.js';
import { hasard, heureDe, jourDe, jourSemaine, ouvertLe, borne } from './outils.js';

const LOIN_V = 170, LOIN_S = 230; // m : la portée d'une vitrine, celle du stade
// la part de nuit (0 le jour, 1 la nuit) : le soir tombe de 18 h 40 à 19 h 50, le jour se lève de 6 h 20 à 7 h 30 (main.js)
const sombre = h => (h < 380 ? 1 : h < 450 ? (450 - h) / 70 : h < 1120 ? 0 : h < 1190 ? (h - 1120) / 70 : 1);
// la croix : cinq carrés (le cœur, quatre branches) ; douze temps d'une demi-seconde : ce qui est allumé à chacun
// (1 le cœur, 2 les branches)
const CROIX = [3, 3, 3, 3, 3, 3, 0, 1, 3, 0, 3, 0, 3, 3, 3, 3, 2, 1, 2, 3, 0, 3, 3, 3];

export class Services {
  // c : { scene, camera, lieux (lieux.services), habitants, son } (main.js)
  constructor(c) {
    this.c = c; this.L = c.lieux; this.pres = null; this.r = hasard(271226); this.t = 0; this.tV = 0; this.minutes = -1;
    const L = this.L, scene = c.scene;
    // la croix de la pharmacie : en potence, deux faces (vers la rue, vers la place)
    {
      const K = L.vie.croix, g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: '#35f27a', toneMapped: false, fog: true, side: THREE.DoubleSide });
      const carre = (dy, dz) => { const l = []; for (const s of [-1, 1]) { const p = new THREE.PlaneGeometry(0.3, 0.3); p.rotateY(s * Math.PI / 2); p.translate(s * 0.074, dy, dz); l.push(p); } return l; };
      const coeur = new THREE.Mesh(fusion(carre(0, 0)), mat), bras = new THREE.Mesh(fusion([...carre(0.32, 0), ...carre(-0.32, 0), ...carre(0, 0.32), ...carre(0, -0.32)]), mat);
      g.add(coeur, bras); g.position.set(K.x, K.y, K.z); g.name = 'croix de la pharmacie'; g.visible = false; scene.add(g);
      this.croix = { g, coeur, bras, mat };
    }
    // les projecteurs du stade : les glaces des herses (un maillage clair), la nappe de lumière sur l'herbe (additive)
    {
      const St = L.vie.stade, G = [];
      for (const m of St.mats) for (const [du, dy] of [[-0.6, 0.2], [0.6, 0.2], [-0.6, -0.5], [0.6, -0.5]]) {
        const p = new THREE.PlaneGeometry(0.44, 0.36); p.rotateY(m.cap); p.translate(m.x + Math.cos(m.cap) * du + m.vx * 0.31, m.y + dy, m.z - Math.sin(m.cap) * du + m.vz * 0.31); G.push(p);
      }
      const glaces = new THREE.Mesh(fusion(G), new THREE.MeshBasicMaterial({ color: '#fff6da', toneMapped: false, fog: false })); glaces.name = 'projecteurs du stade'; glaces.visible = false; glaces.matrixAutoUpdate = false;
      const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), gr = x.createRadialGradient(32, 32, 2, 32, 32, 32);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
      const tex = new THREE.CanvasTexture(cv), N = [];
      for (const [fx, fz] of [[0.25, 0.3], [0.75, 0.3], [0.25, 0.7], [0.75, 0.7], [0.5, 0.5]]) { const p = new THREE.PlaneGeometry(30, 26); p.rotateX(-Math.PI / 2); p.translate(St.x0 + (St.x1 - St.x0) * fx, 0.09, St.z0 + (St.z1 - St.z0) * fz); N.push(p); }
      const nappe = new THREE.Mesh(fusion(N), new THREE.MeshBasicMaterial({ map: tex, color: '#fff1c8', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false, opacity: 0.2, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      nappe.name = 'lumière du stade'; nappe.visible = false; nappe.matrixAutoUpdate = false; nappe.renderOrder = 4;
      scene.add(glaces, nappe);
      this.stade = { glaces, nappe, allume: false };
    }
    // le ballon (blanc, ses pentagones noirs) : posé au point central
    {
      const St = L.vie.stade, m = new THREE.Mesh(fusion([S(0.11, '#f4f2ec', 0, 0, 0, 1, 1, 1, 1), ...[[0, 1, 0], [0, -1, 0], [1, 0.3, 0], [-1, 0.3, 0], [0, 0.3, 1], [0, 0.3, -1]].map(([a, b, d]) => S(0.045, '#1d1d1f', a * 0.085, b * 0.085, d * 0.085, 1, 1, 1, 0))]), MAT);
      m.castShadow = true; m.name = 'ballon'; m.position.set(St.xm, 0.145, St.zm); m.visible = false; scene.add(m);
      this.ballon = { m, vx: 0, vy: 0, vz: 0, tJeu: 0, tTir: 0, tRepos: 0, sol: 0.145 };
    }
    // le feu du château d'eau
    {
      const E = L.eau, m = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff3524', toneMapped: false, fog: false }));
      m.position.set(E.x - 0.6, E.y + 0.15, E.z + 0.3); m.name = 'feu du château d\'eau'; m.visible = false; scene.add(m);
      this.feu = m;
    }
  }
  // l'entraînement : les soirs prévus (les projecteurs), le mercredi et le samedi après-midi (les petits)
  entrainement(minutes) { const E = this.L.entrainement, h = heureDe(minutes), j = jourDe(minutes), js = jourSemaine(j); return (E.soirs(js, j) && h >= E.de && h < E.a) ? 2 : (E.mercredi(js, j) && h >= E.de2 && h < E.a2) ? 1 : 0; }
  // les projecteurs : un quart d'heure avant l'entraînement du soir, jusqu'à vingt minutes après
  projecteurs(minutes) { const E = this.L.entrainement, h = heureDe(minutes), j = jourDe(minutes); return E.soirs(jourSemaine(j), j) && h >= E.de - 15 && h < E.a + 20; }

  /* -- à chaque image. c : { t, minutes, ego, aPied } (main.js : VILLAGE_C) */
  maj(dt, c) {
    const cam = this.c.camera.position, h = heureDe(c.minutes), nuit = sombre(h);
    // le feu du château d'eau : la nuit, une seconde sur deux
    { const vu = nuit > 0.3 && (c.t % 2.4) < 1.3; if (this.feu.visible !== vu) this.feu.visible = vu; }
    // les vitrines, chacune à sa portée ; ouvertes ou fermées, quand la minute change
    const L = this.L, min = Math.floor(c.minutes), change = min !== this.minutes;
    this.minutes = min; this.t += dt;
    for (const id in L.vitrines) {
      const V = L.vitrines[id], pres = Math.hypot(cam.x - V.x, cam.z - V.z) < LOIN_V;
      if (!change && pres === V.pres) continue;
      V.pres = pres; V.ouvert = ouvertLe(c.minutes, id); V.lum.visible = pres && V.ouvert; V.rideau.visible = pres && !V.ouvert;
    }
    if (change) L.matVitrines.color.setScalar(0.6 + 0.4 * nuit);
    // la croix : ses temps
    {
      const V = L.vitrines.pharmacie, vu = V.pres && V.ouvert, K = this.croix;
      if (K.g.visible !== vu) K.g.visible = vu;
      if (vu) { const k = CROIX[Math.floor(this.t * 2) % CROIX.length]; K.coeur.visible = !!(k & 1); K.bras.visible = !!(k & 2); }
    }
    // le stade : les projecteurs, le ballon
    const St = this.stade, Sv = L.vie.stade, pres = Math.hypot(cam.x - Sv.xm, cam.z - Sv.zm) < LOIN_S;
    if (change || pres !== this.pres) {
      const al = pres && this.projecteurs(c.minutes);
      St.allume = al; St.glaces.visible = al; St.nappe.visible = al && nuit > 0.02; St.nappe.material.opacity = 0.34 * nuit;
      this.pres = pres; if (!pres) this.ballon.m.visible = false;
    }
    if (!pres) return;
    this.majBallon(dt, c);
  }

  // le ballon : il roule, rebondit, s'arrête ; les joueurs présents (habitants.js : les flâneurs « ballon ») y courent,
  // le plus proche tire ; à pied, on tire dedans en marchant dessus
  majBallon(dt, c) {
    const Bn = this.ballon, m = Bn.m, St = this.L.vie.stade, r = this.r;
    if (!m.visible) m.visible = true;
    const p = m.position, e = c.ego;
    // le mouvement : la pesanteur, le rebond, l'herbe qui freine ; il reste dans la main courante
    const v = Math.hypot(Bn.vx, Bn.vz);
    if (v > 0.02 || p.y > Bn.sol + 0.005 || Bn.vy !== 0) {
      p.x += Bn.vx * dt; p.z += Bn.vz * dt; p.y += Bn.vy * dt; Bn.vy -= 9.8 * dt;
      if (p.y <= Bn.sol) { p.y = Bn.sol; Bn.vy = Bn.vy < -1.2 ? -Bn.vy * 0.45 : 0; const f = Math.max(0, 1 - 1.6 * dt / Math.max(v, 0.3)); Bn.vx *= f; Bn.vz *= f; }
      if (p.x < St.mx0 + 0.3 || p.x > St.mx1 - 0.3) { p.x = borne(p.x, St.mx0 + 0.3, St.mx1 - 0.3); Bn.vx *= -0.5; }
      if (p.z < St.mz0 + 0.3 || p.z > St.mz1 - 0.3) { p.z = borne(p.z, St.mz0 + 0.3, St.mz1 - 0.3); Bn.vz *= -0.5; }
      // (dans un but : le filet le retient)
      if (Math.abs(p.z - St.zm) < 2.45 && p.y < 2 && (p.x < St.x0 - 1.1 || p.x > St.x1 + 1.1)) { p.x = borne(p.x, St.x0 - 1.1, St.x1 + 1.1); Bn.vx *= -0.15; Bn.vz *= 0.4; }
      if (v > 0.05) { m.rotation.x += Bn.vz * dt / 0.11; m.rotation.z -= Bn.vx * dt / 0.11; }
      if (v < 0.05 && p.y <= Bn.sol) { Bn.vx = 0; Bn.vz = 0; }
    }
    Bn.tTir -= dt;
    const tirer = (dx, dz, force, haut) => { const l = Math.hypot(dx, dz) || 1; Bn.vx = dx / l * force; Bn.vz = dz / l * force; Bn.vy = haut; Bn.tTir = 0.5; };
    // le joueur de la partie : à pied, tout contre le ballon, il part devant lui
    if (c.aPied && e && Bn.tTir <= 0 && p.y < 0.5) { const dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz); if (d < 0.5) tirer(dx, dz, 7.5, 2.2); }
    // l'entraînement : cinq fois par seconde, le plus proche court au ballon ; arrivé, il tire vers un autre (ou devant)
    if ((Bn.tJeu -= dt) > 0) return;
    Bn.tJeu = 0.2;
    if (!this.entrainement(c.minutes)) return;
    const H = this.c.habitants, J = [];
    for (const g of H.liste) if (g.flane && g.flane.ballon && g.present && g.q.pres) J.push(g);
    if (!J.length) return;
    let pr = null, dm = 1e9;
    for (const g of J) { const d = Math.hypot(g.p.pos.x - p.x, g.p.pos.z - p.z); if (d < dm) { dm = d; pr = g; } }
    // (il vise le ballon là où il sera dans une demi-seconde, sans sortir du terrain)
    pr.w.cible.x = borne(p.x + Bn.vx * 0.4, St.x0 - 0.9, St.x1 + 0.9); pr.w.cible.z = borne(p.z + Bn.vz * 0.4, St.mz0 + 0.8, St.mz1 - 0.8); pr.w.attente = 0;
    // le ballon ne bouge plus et personne ne l'atteint (au fond d'un but, contre la main courante) : on le remet en jeu
    Bn.tRepos = Math.hypot(Bn.vx, Bn.vz) < 0.3 ? Bn.tRepos + 0.2 : 0;
    if (Bn.tRepos > 4 && Bn.tTir <= 0) { Bn.tRepos = 0; tirer(St.xm + (r() - 0.5) * 8 - p.x, St.zm + (r() - 0.5) * 6 - p.z, 8.5, 3.4); return; }
    if (dm < 0.75 && Bn.tTir <= 0 && p.y < 0.4) {
      const autres = J.filter(g => g !== pr), o = autres.length ? autres[Math.floor(r() * autres.length)] : null;
      const bx = o ? o.p.pos.x + (r() - 0.5) * 3 : St.x0 + r() * (St.x1 - St.x0), bz = o ? o.p.pos.z + (r() - 0.5) * 3 : St.z0 + r() * (St.z1 - St.z0), d = Math.hypot(bx - p.x, bz - p.z);
      tirer(bx - p.x, bz - p.z, borne(2.2 + d * 0.62, 4, 12.5), r() < 0.35 ? 3.2 + 2 * r() : 0.6);
    }
  }
}
