// Le tunnel de la Garenne et sa route (Teddy, 29/11/2026 : « tu vas rejoindre cette nouvelle route en passant par un
// tunnel pour arriver à la grande route au fond et aussi à un accès à Solumatic par derrière. [...] Tu mettras les détails.
// et le tunnel tu vas le chiader »). Le plan, le terrain retouché et le sol sous la voûte sont dans relief.js (GARENNE,
// EST, formeE, sousVoute) ; ici : le décor (construireTunnel, appelé par monde.js : le terrain de l'est, la route, les deux
// têtes et leurs tranchées, l'intérieur, le mobilier, l'accès arrière de Solumatic ; ses collisions posées après les herbes ;
// aucun tirage au sort du monde), et ce qui vit (Tunnel, main.js : la caméra sous la voûte, les phares, l'écho du moteur,
// les lumières des têtes la nuit, l'intérieur dessiné de près seulement).
//
// Un vieux tunnel de tuffeau (la clé de la tête ouest est datée de 1891), rouvert à la route : têtes en pierre de taille,
// bossages aux piédroits, voussoirs, bandeau, parapet, le nom gravé ; murs en aile de moellons, garde-corps ; dedans, la
// voûte de moellons noircie par la suie au-dessus des voies, des piédroits de tuffeau, deux trottoirs de service et leurs
// caniveaux, des plots, deux files de luminaires (deux fois plus serrés aux entrées), deux niches de secours (le téléphone,
// les extincteurs), une issue de secours au milieu, deux paires d'accélérateurs au plafond, un chemin de câbles, des
// repères tous les 20 m.
import * as THREE from 'three';
import { B, C, S, teinter, fusion, deplacer, indexer, T, MAT, MAT_SOL, UNI } from './modeles.js';
import { lisse, hache, borne } from './outils.js';
import { renversable, lier } from './mobilier.js'; // (les panneaux, les lampadaires et les balises qu'on renverse en véhicule)
import { Atelier } from './engins.js';
import { GARENNE as G, EST, TRACE_G, pointAxe, axeTunnel, repereTete, sommetMur, dalle, dansZA, procheGarenne } from './relief.js';
import { logoSolumatic } from './logo.js';

/* ---------------------------------------------------------------- les couleurs
   Celles qui ont leur matière dans modeles.js (TYPES) : le tuffeau (T.pierre), les moellons (T.moellon), l'enrobé (T.enrobe),
   le gravier, la peinture des lignes, les lampes ; la suie et le ton de chaque pierre sont dans la couleur des sommets. */
const TUF = '#ebe0c6', TUF2 = '#e3dac6', TUF3 = '#efe6d3', TUF4 = '#d8cbb0', MOEL = '#cdbf9f', ENR = '#4f5158', LIGNE = '#ece6d4', BORD = '#d9cdb2';
const GRAV = '#c9b993', BETON = '#a9a399', ANTH = '#3b3f46', NOIR = '#1e1f22', LAMPE = '#ffe1a0', VERT = '#2f5d3a', ROUGE = '#c8202a';
const TROTT = '#b4b0a7', ACIER = '#9aa0a6', GALVA = '#b9bcc2', ORANGE = '#e07a1f';
const VOUTE = { y: 2.9, b: 3.6 }; // la voûte : les piédroits jusqu'à y, puis une demi-ellipse (demi, b) ; la clé à 6,5 m
const hVoute = v => { const a = Math.min(1, Math.abs(v) / G.demi); return VOUTE.y + VOUTE.b * Math.sqrt(1 - a * a); };

/* ---------------------------------------------------------------- une peau à couleurs par sommet
   (le terrain de l'est, la voûte et sa suie) : des triangles tournés vers ext, une couleur à chaque sommet, une matière. */
class Peau {
  constructor() { this.p = []; this.c = []; this.t = []; }
  tri(a, b, c, ca, cb, cc, ty, ext) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    if (nx * nx + ny * ny + nz * nz < 1e-12) return;
    if (ext && nx * ext[0] + ny * ext[1] + nz * ext[2] < 0) { [b, c] = [c, b]; [cb, cc] = [cc, cb]; }
    this.p.push(...a, ...b, ...c); this.c.push(ca.r, ca.g, ca.b, cb.r, cb.g, cb.b, cc.r, cc.g, cc.b); this.t.push(ty, ty, ty);
  }
  quad(a, b, c, d, ca, cb, cc, cd, ty, ext) { this.tri(a, b, c, ca, cb, cc, ty, ext); this.tri(a, c, d, ca, cc, cd, ty, ext); }
  geo() {
    const g = new THREE.BufferGeometry(), p = new Float32Array(this.p), n = new Float32Array(p.length);
    for (let i = 0; i < p.length; i += 9) {
      const ux = p[i + 3] - p[i], uy = p[i + 4] - p[i + 1], uz = p[i + 5] - p[i + 2], vx = p[i + 6] - p[i], vy = p[i + 7] - p[i + 1], vz = p[i + 8] - p[i + 2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      for (let j = 0; j < 9; j += 3) { n[i + j] = nx; n[i + j + 1] = ny; n[i + j + 2] = nz; }
    }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(n, 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.c), 3));
    g.setAttribute('aMat', new THREE.BufferAttribute(new Float32Array(this.t), 1));
    return g;
  }
}

/* ---------------------------------------------------------------- les repères
   Une tête P (G.O, G.S) : u vers la tranchée, w l'écart à l'axe (en z pour la tête ouest, en x pour la tête sud), y. Le
   tunnel : s le long de l'axe, v à droite (de l'ouest vers le sud). */
const ouest = P => P === G.O;
const mt = (P, u, w, y) => ouest(P) ? [P.x - u, y, P.z + w] : [P.x + w, y, P.z + u];
// les directions du repère d'une tête dans le monde : vers la tranchée (u), vers w
const dirU = P => ouest(P) ? [-1, 0, 0] : [0, 0, 1], dirW = P => ouest(P) ? [0, 0, 1] : [1, 0, 0];
// un pavé dans le repère d'une tête : w de w0 à w1, u de u0 à u1, y de y0 à y1 (les têtes sont dans les axes du monde)
const boiteTete = (P, w0, w1, u0, u1, y0, y1, c) => {
  const [ax, , az] = mt(P, u0, w0, 0), [bx, , bz] = mt(P, u1, w1, 0);
  return B(Math.abs(bx - ax), y1 - y0, Math.abs(bz - az), c, (ax + bx) / 2, (y0 + y1) / 2, (az + bz) / 2);
};
const mtun = (s, v, y) => { const A = pointAxe(s); return [A.x - A.dz * v, y, A.z + A.dx * v]; };
// un arrondi de chaussée (un coin de carrefour) : un éventail du coin vers l'arc de centre c, de rayon r, de l'angle a0 à
// a1 ; ses dalles (les roues s'y posent)
const arrondi = (A, coin, c, r, a0, a1, y, nb = 6) => {
  for (let k = 0; k < nb; k++) {
    const t0 = a0 + (a1 - a0) * k / nb, t1 = a0 + (a1 - a0) * (k + 1) / nb, p = [c[0] + r * Math.cos(t0), c[1] + r * Math.sin(t0)], q = [c[0] + r * Math.cos(t1), c[1] + r * Math.sin(t1)];
    A.tri([coin[0], y, coin[1]], [p[0], y, p[1]], [q[0], y, q[1]], ENR, T.enrobe, [0, 1, 0]); dalle([coin, p, q, coin], y);
  }
};

/* ---------------------------------------------------------------- le décor
   K : ce que monde.js prête (comme à quartier.js) : bati, proches, contact, atlas, plan, col, plusTard, interieurs, scene.
   Rend les lieux (lieux.tunnel), les lignes du réseau, le toit de la caméra et ce que Tunnel anime. */
export function construireTunnel(K) {
  const { bati, proches, contact, atlas, plan, col, plusTard, interieurs, scene } = K;
  const L = [], D = [], SURF = [], INT = [[], [], []], boites = [], boitesO = [];
  // (etage : -1, elle n'arrête que ceux d'en dessous, sur la route ; 1, que ceux d'en haut, sur la colline ; 0, tous)
  const boite = (x0, z0, x1, z1, haut = false, etage = 0) => boites.push([Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1), haut, etage]);
  const at = new Atelier();
  terrainEst(scene);
  /* -- la route : la chaussée de la placette au tunnel, la route du dos de Solumatic et son accès arrière, la descente vers
     la départementale et son carrefour ; dans le tunnel et les tranchées, la même chaussée (le tracé, TRACE_G) */
  const R = TRACE_G, n = R.n, demi = G.voie;
  // les repères du tracé : son début (au bord de la placette), l'embranchement de l'accès arrière, le bout de la tranchée
  // ouest, les deux têtes, le bout de la tranchée sud, le bord de la départementale
  const iDe = f => { for (let i = 0; i < n; i++) if (f(R.x[i], R.z[i])) return i; return n - 1; };
  const I = { pl: iDe(x => x > 60.78), acces: iDe(x => x >= G.acces), mO: iDe(x => x >= G.O.x - G.O.Lw - 1e-6), tO: iDe(x => x >= G.O.x - 1e-6), tS: iDe((x, z) => x === G.S.x && z >= G.S.z - 1e-6), mS: iDe((x, z) => x === G.S.x && z >= G.S.z + G.S.Lw - 1e-6), dep: iDe((x, z) => x === G.S.x && z >= 6.5 - 1e-6) };
  const tangente = i => { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), dx = R.x[b] - R.x[a], dz = R.z[b] - R.z[a], l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l]; };
  // un point à droite du tracé (w > 0 : à droite en allant de la placette vers la départementale), au point i
  const aDroite = (i, w) => { const [tx, tz] = tangente(i); return [R.x[i] - tz * w, R.z[i] + tx * w]; };
  // (par tronçons de 32 m)
  const ATS = new Map(), atDe = i => { const k = Math.floor(i / 32); let a = ATS.get(k); if (!a) ATS.set(k, a = new Atelier()); return a; };
  // une bande le long du tracé, de i0 à i1, de w0 à w1 (à droite), à la hauteur y ; tirets : [plein, vide] en mètres
  const bande = (i0, i1, w0, w1, y, coul, ty, tirets) => {
    for (let i = i0; i < i1; i++) {
      if (tirets && (i - i0) % (tirets[0] + tirets[1]) >= tirets[0]) continue;
      const a = aDroite(i, w0), b = aDroite(i, w1), c = aDroite(i + 1, w1), d = aDroite(i + 1, w0);
      atDe(i).quad([a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], [d[0], y, d[1]], coul, ty, [0, 1, 0]);
    }
  };
  {
    // la chaussée : un ruban (dalles d'un mètre : les roues s'y posent), du bord de la placette au bord de la départementale
    const y = 0.03;
    for (let i = I.pl - 1; i < I.dep; i++) {
      const a = aDroite(i, -demi), b = aDroite(i, demi), c = aDroite(i + 1, demi), d = aDroite(i + 1, -demi);
      if (i === I.pl - 1) { a[0] = b[0] = 60.78; } // (le bord est de la placette)
      if (i === I.dep - 1) { c[1] = Math.min(c[1], 6.5); d[1] = Math.min(d[1], 6.5); } // (jusqu'au bord de la départementale, pas dessus : deux enrobés l'un dans l'autre scintillent)
      atDe(i).quad([a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], [d[0], y, d[1]], ENR, T.enrobe, [0, 1, 0]); dalle([a, b, c, d], y);
    }
    // les lignes : de rive (à 20 cm des bords ; ouverte à l'accès arrière) ; au milieu, des tirets en rase campagne, une
    // ligne continue dans le tunnel, ses tranchées, et 50 m avant chaque tête ; dans le tunnel, le caniveau à fente le long
    // de chaque bordure
    const yl = 0.034, iC0 = I.tO - 50 - G.O.Lw, iC1 = I.dep - 1;
    bande(I.pl, iC0, -0.07, 0.07, yl, LIGNE, T.peinture, [3, 7]);
    bande(iC0, iC1, -0.07, 0.07, yl, LIGNE, T.peinture);
    bande(I.pl, I.dep - 1, -3.11, -2.99, yl, LIGNE, T.peinture);
    bande(I.pl, I.acces - 5, 2.99, 3.11, yl, LIGNE, T.peinture); bande(I.acces + 5, I.dep - 1, 2.99, 3.11, yl, LIGNE, T.peinture);
    for (const c of [-1, 1]) bande(I.tO - 2, I.tS + 2, c * 3.05, c * 3.24, 0.033, '#2b2c30', 0);
    // le cédez-le-passage, en sortant sur la départementale (la voie de droite, vers le sud : à l'ouest)
    for (let k = 0; k < 6; k++) at.quad(...[[0, 0], [0.5, 0], [0.5, 0.3], [0, 0.3]].map(([a, b]) => [G.S.x - 0.25 - k * 0.55 - a, yl, 6.0 - b]), LIGNE, T.peinture, [0, 1, 0]);
    // le carrefour : les deux arrondis (6 m), de la route au bord de la départementale ; les tirets de la ligne de rive de
    // la départementale, en travers de la bouche
    for (const c of [-1, 1]) arrondi(at, [G.S.x + c * demi, 6.5], [G.S.x + c * (demi + 6), 0.5], 6, c > 0 ? Math.PI : 0, Math.PI / 2, 0.03);
    // les bordures : le long de la descente, du bout de la tranchée aux arrondis, et autour d'eux
    for (const c of [-1, 1]) {
      const w = c * (demi + 0.08), z0 = G.S.z + G.S.Lw + 1.2, z1 = 0.5;
      SURF.push(B(0.15, 0.13, z1 - z0, BORD, G.S.x + w, 0.035, (z0 + z1) / 2));
      for (let k = 0; k < 6; k++) {
        const a0 = (c > 0 ? Math.PI : 0) + (Math.PI / 2 - (c > 0 ? Math.PI : 0)) * k / 6, a1 = (c > 0 ? Math.PI : 0) + (Math.PI / 2 - (c > 0 ? Math.PI : 0)) * (k + 1) / 6, cx = G.S.x + c * (demi + 6), r = 6.08;
        const p = [cx + r * Math.cos(a0), 0.5 + r * Math.sin(a0)], q = [cx + r * Math.cos(a1), 0.5 + r * Math.sin(a1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        SURF.push(B(0.15, 0.13, l + 0.05, BORD, (p[0] + q[0]) / 2, 0.035, (p[1] + q[1]) / 2, Math.atan2(q[0] - p[0], q[1] - p[1])));
      }
    }
    for (let x = G.carrefour.x0; x < G.carrefour.x1 - 1; x += 4.33) at.quad([x, 0.065, 6.78], [x + 3, 0.065, 6.78], [x + 3, 0.065, 6.92], [x, 0.065, 6.92], LIGNE, T.peinture, [0, 1, 0]);
    SURF.push(...at.geos()); at.lots.clear();
    for (const a of ATS.values()) SURF.push(...a.geos());
    // sur la mini-carte : la route ; le tunnel en tirets
    const pts = (i0, i1) => { const l = []; for (let i = i0; i <= i1; i += 3) l.push([R.x[i], R.z[i]]); l.push([R.x[i1], R.z[i1]]); return l; };
    plan.push({ t: 'l', pts: pts(I.pl - 1, I.tO), c: '#5d6068', w: 6.5 }, { t: 'l', pts: pts(I.tS, n - 1), c: '#5d6068', w: 6.5 });
    plan.push({ t: 'l', pts: pts(I.tO, I.tS), c: '#7d7f86', w: 5.5, tirets: [5, 4] });
  }

  /* -- l'accès arrière de Solumatic (au droit de la rue de la zone, la grille de la clôture du nord) : sa chaussée, de la
     route au tour du bâtiment (6 m, des arrondis de 4 m sur la route, de 1,2 m sur le tour), la ligne du cédez-le-passage */
  {
    const xa = G.acces, z0 = G.zN + demi, z1 = -102.08, y = 0.03, A2 = new Atelier();
    A2.quad([xa - 3, y, z0], [xa + 3, y, z0], [xa + 3, y, z1], [xa - 3, y, z1], ENR, T.enrobe, [0, 1, 0]); dalle([[xa - 3, z0], [xa + 3, z0], [xa + 3, z1], [xa - 3, z1]], y);
    for (const c of [-1, 1]) {
      arrondi(A2, [xa + c * 3, z0], [xa + c * 7, z0 + 4], 4, c > 0 ? Math.PI : 0, c > 0 ? 1.5 * Math.PI : -Math.PI / 2, y);
      arrondi(A2, [xa + c * 3, z1], [xa + c * 4.2, z1 - 1.2], 1.2, c > 0 ? Math.PI : 0, Math.PI / 2, y);
    }
    for (let k = 0; k < 5; k++) A2.quad(...[[0, 0], [0.5, 0], [0.5, 0.3], [0, 0.3]].map(([a, b]) => [xa + 0.25 + k * 0.55 + a, 0.034, z0 + 0.4 + b]), LIGNE, T.peinture, [0, 1, 0]);
    SURF.push(...A2.geos());
    plan.push({ t: 'l', pts: [[xa, G.zN], [xa, z1]], c: '#5d6068', w: 6 });
  }

  /* -- les deux têtes et leurs tranchées */
  for (const P of [G.O, G.S]) tete(P, L, D, atlas);

  /* -- la départementale prolongée jusqu'à 460 m de chaque côté (les voitures y font le tour du monde hors de la vue du
     carrefour : vehicules.js, BOUT_D) : sa chaussée, ses lignes de rive, ses tirets */
  for (const s of [-1, 1]) {
    const x0 = 420 * s, x1 = 462 * s, xm = (x0 + x1) / 2, l = Math.abs(x1 - x0);
    SURF.push(B(l, 0.06, 7, '#55575f', xm, 0, 10), B(l, 0.065, 0.14, LIGNE, xm, 0, 6.85), B(l, 0.065, 0.14, LIGNE, xm, 0, 13.15));
    for (let x = 423; x < 460; x += 9) SURF.push(B(3, 0.068, 0.15, LIGNE, x * s, 0, 10));
    dalle([[x0, 6.5], [x1, 6.5], [x1, 13.5], [x0, 13.5]], 0.03);
  }

  /* -- la nuit, les têtes éclairées : leurs projecteurs (au pied des murs) font deux grandes taches sur la face, une sur le
     nom et la clé ; la lumière du tunnel déborde sur la chaussée devant l'arc. Un seul maillage additif, la matière des
     flaques des réverbères (monde.js : rien de plus à compiler), caché le jour (Tunnel) */
  let lumieres = null;
  {
    const cv = document.createElement('canvas'); cv.width = cv.height = 64;
    const c = cv.getContext('2d'), img = c.createImageData(64, 64);
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const u = (x + 0.5) / 32 - 1, v = (y + 0.5) / 32 - 1, d = Math.min(1, u * u + v * v), i = (y * 64 + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = 255 * (1 - d) * (1 - d); img.data[i + 3] = 255; }
    c.putImageData(img, 0, 0);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
    const G2 = [];
    for (const P of [G.O, G.S]) {
      const rot = ouest(P) ? -Math.PI / 2 : 0;
      for (const [w, y, r] of [[-3.6, 3.4, 5.4], [3.6, 3.4, 5.4], [0, 7.2, 2.7]]) { const p = mt(P, 0.2, w, y); G2.push(new THREE.PlaneGeometry(2 * r, 2 * r).rotateY(rot).translate(p[0], y, p[2])); }
      const p = mt(P, 3.5, 0, 0); G2.push(new THREE.PlaneGeometry(9, 9).rotateX(-Math.PI / 2).translate(p[0], 0.1, p[2]));
    }
    lumieres = new THREE.Mesh(fusion(G2), new THREE.MeshBasicMaterial({ map: tex, color: '#ffd49a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    lumieres.renderOrder = 6; lumieres.visible = false; lumieres.matrixAutoUpdate = false; lumieres.name = 'lumières du tunnel';
    scene.add(lumieres);
  }

  /* -- l'intérieur (un maillage par tiers : INT) ; le mobilier de la route et l'accès arrière de Solumatic */
  interieurTunnel(INT, D, atlas);
  mobilier(L, D, atlas, boites, R, I, aDroite);

  /* -- les collisions : les piédroits du tunnel (des boîtes tournées le long du virage), les murs en aile, les têtes.
     Deux étages (relief.js : sol, GARENNE.etage) : les piédroits du tunnel et ceux des têtes n'arrêtent que ceux d'en
     dessous (sur la colline, au-dessus de la voûte, on passe : sol y rend la colline) ; les parapets des têtes, que ceux
     d'en haut (ils retiennent au bord de la tranchée ceux qui viennent de la colline ; la route passe dessous) ; les murs en
     aile, tous (de la tranchée, on n'y grimpe pas ; de la colline, on n'y tombe pas : ils font garde-fou, avec leur
     garde-corps). */
  {
    const e = G.demi, f = G.mur;
    // la ligne droite de l'ouest et celle du sud
    boite(G.O.x, G.O.z - f, G.O.x + G.A0 + 0.4, G.O.z - e, true, -1); boite(G.O.x, G.O.z + e, G.O.x + G.A0 + 0.4, G.O.z + f, true, -1);
    boite(G.S.x - f, G.C.z - 0.4, G.S.x - e, G.S.z, true, -1); boite(G.S.x + e, G.C.z - 0.4, G.S.x + f, G.S.z, true, -1);
    // le virage : un morceau tous les 5 degrés, de chaque côté
    for (let k = 0; k < 18; k++) {
      const t0 = k * 5 * Math.PI / 180, t1 = (k + 1) * 5 * Math.PI / 180, tm = (t0 + t1) / 2;
      for (const s of [-1, 1]) {
        const r = G.R + s * (e + f) / 2, x = G.C.x + r * Math.sin(tm), z = G.C.z - r * Math.cos(tm), l = 2 * (G.R + s * f) * Math.sin((t1 - t0) / 2) + 0.3;
        boitesO.push([x, z, l, f - e, -tm, true, -1]);
      }
    }
    // les têtes (leurs piédroits, de part et d'autre de l'ouverture) et les murs en aile
    for (const P of [G.O, G.S]) for (const c of [-1, 1]) {
      const [ax, , az] = mt(P, -G.tete, c * e, 0), [bx, , bz] = mt(P, 0, c * G.dos, 0); boite(ax, az, bx, bz, true, -1);
      const [cx, , cz] = mt(P, 0, c * f, 0), [dx, , dz] = mt(P, P.Lw, c * G.dos, 0); boite(cx, cz, dx, dz, false);
    }
    // le parapet de chaque tête, et la corniche du bandeau sous lui (d'un bout à l'autre, débord compris)
    for (const P of [G.O, G.S]) { const [ax, , az] = mt(P, -0.62, -G.dos - 0.15, 0), [bx, , bz] = mt(P, 0.2, G.dos + 0.15, 0); boite(ax, az, bx, bz, false, 1); }
  }

  /* -- le réseau (reseau.js, monde.js : lieux.reseau) : de la placette à la départementale, un point tous les 6 m environ
     (au carrefour, on entre et l'on sort en biais, d'un côté ou de l'autre, comme à la rue de la zone) ; l'accès arrière de
     Solumatic (un site privé : on n'y passe que pour y aller, cout) ; la départementale jusqu'au carrefour */
  const reseau = [];
  {
    const pts = [], iA = R.x.findIndex((x, i) => Math.abs(x - G.acces) < 0.5 && R.z[i] > -117);
    for (let i = 0; i < n; i += 6) pts.push([+R.x[i].toFixed(2), +R.z[i].toFixed(2)]);
    if (iA >= 0) { pts.push([G.acces, G.zN]); pts.sort((a, b) => indexDe(a) - indexDe(b)); }
    const zB = 4.5, fin = pts.filter(p => p[1] < zB - 0.5);
    reseau.push([[52, -125], ...fin.filter(p => p[0] > 53), [G.S.x, zB]]);
    reseau.push([[G.S.x, zB], [G.S.x - 6, G.carrefour.z]], [[G.S.x, zB], [G.S.x + 6, G.carrefour.z]]);
    reseau.push([[229.5, 10], [G.S.x - 6, 10], [G.S.x + 6, 10]]);
    reseau.push([[G.acces, G.zN], [G.acces, -106.08]], { cout: 40, points: [[G.acces, -106.08], [G.acces, -99.08]] });
  }
  function indexDe(p) { let b = 0, d = 1e9; for (let i = 0; i < n; i++) { const e = Math.hypot(R.x[i] - p[0], R.z[i] - p[1]); if (e < d) { d = e; b = i; } } return b; }

  /* -- l'éclairage dedans (modeles.js : definirInterieur) : la forme du tunnel (pas une boîte : le virage), le soleil coupé,
     des lampes tout le long de l'axe, à la hauteur des luminaires, deux fois plus serrées sur les 18 premiers mètres de
     chaque entrée ; par tronçons (pieces) */
  {
    const lampes = [];
    for (let s = G.tete + 1; s < G.L - G.tete; s += (s < 18 || s > G.L - 18 ? 3 : 6)) { const A = pointAxe(s); lampes.push([+A.x.toFixed(2), 5.3, +A.z.toFixed(2), s]); }
    const pieces = [];
    for (let s0 = 0; s0 < G.L; s0 += 24) {
      const s1 = Math.min(G.L, s0 + 24);
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
      for (let s = s0; s <= s1; s += 1) for (const v of [-G.demi - 0.5, G.demi + 0.5]) { const [x, , z] = mtun(s, v, 0); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      pieces.push({ x0, x1, z0, z1, lampes: lampes.filter(l => l[3] > s0 - 10 && l[3] < s1 + 10).map(l => l.slice(0, 3)) });
    }
    const f = n => n.toFixed(2);
    interieurs.push({
      min: [G.O.x + G.tete - 0.2, -1.2, G.O.z - G.demi - 0.3], max: [G.S.x + G.demi + 0.3, 7.0, G.S.z - G.tete + 0.2],
      // la distance (négative dedans) au tunnel, entre ses deux têtes : la ligne droite de l'ouest, le virage, celle du sud
      forme: `max( ( cl_pm.x < ${f(G.C.x)} ? max( abs( cl_pm.z - (${f(G.O.z)}) ) - ${f(G.demi + 0.1)}, ${f(G.O.x + G.tete)} - cl_pm.x ) : cl_pm.z > ${f(G.C.z)} ? max( abs( cl_pm.x - ${f(G.S.x)} ) - ${f(G.demi + 0.1)}, cl_pm.z - (${f(G.S.z - G.tete)}) ) : abs( ${f(G.R)} - length( cl_pm.xz - vec2( ${f(G.C.x)}, ${f(G.C.z)} ) ) ) - ${f(G.demi + 0.1)} ), max( cl_pm.y - 6.8, -1.0 - cl_pm.y ) )`,
      pieces, lampes: [], couleur: [1.0, 0.84, 0.62], fond: [0.13, 0.125, 0.12], force: 0.95, portee: 0.09,
    });
  }

  /* -- la caméra sous la voûte (camera.js : toits) : dedans, la profondeur (la distance au piédroit ou à la tête la plus
     proche) ; sa hauteur la plus haute, d'après l'écart à l'axe (sous la voûte, sous les accélérateurs) */
  const toit = {
    x0: G.O.x - 20, x1: G.S.x + 20, z0: G.O.z - 20, z1: G.S.z + 20, y: 5,
    dedans(x, z) { const A = axeTunnel(x, z); return Math.min(G.demi - Math.abs(A.v), A.s, G.L - A.s); },
    haut(x, z) { const A = axeTunnel(x, z); return Math.min(4.6, hVoute(Math.min(G.demi - 0.1, Math.abs(A.v) + 0.6)) - 0.6); },
  };

  // le décor fusionné ; les surfaces à part (la chaussée, ses lignes, les carrefours : un maillage, sans ombre portée, comme
  // celles de monde.js ; fusionnées au décor, elles agrandissaient le quartier lointain de la zone d'activités jusqu'au
  // bourg, et tout ce quartier passait dans la carte d'ombre depuis le bourg) ; l'intérieur (un maillage par tiers, sans
  // ombre portée, dessiné de près : Tunnel)
  {
    const m = new THREE.Mesh(indexer(fusion(SURF), true), MAT);
    m.receiveShadow = true; m.renderOrder = 4; m.name = 'surfaces de la Garenne'; m.matrixAutoUpdate = false; m.geometry.computeBoundingSphere();
    scene.add(m);
  }
  bati.push(...L); proches.push(...D);
  const interieur = INT.filter(l => l.length).map(l => {
    const m = new THREE.Mesh(indexer(fusion(l), true), MAT);
    // (après le terrain : vu du dehors, le coteau le cache sans le calculer)
    m.receiveShadow = true; m.renderOrder = 5; m.name = 'intérieur du tunnel'; m.matrixAutoUpdate = false; m.geometry.computeBoundingSphere();
    scene.add(m);
    return m;
  });
  plusTard.push(() => {
    const etage = (b, e) => { if (e < 0) b.sous = G.etage; else if (e > 0) b.sur = G.etage; return b; };
    for (const q of boites) { const [a, b, c, d, h, e = 0] = q; etage(lier(q, col.boite(a, b, c, d)), e).haut = h; }
    for (const [x, z, w, d, rot, h, e = 0] of boitesO) etage(col.boiteO(x, z, w, d, rot), e).haut = h;
  });
  return { reseau, toit, interieur, lumieres, lieux: { ouest: { x: G.O.x, z: G.O.z }, sud: { x: G.S.x, z: G.S.z }, carrefour: { ...G.carrefour }, placette: { x: 52, z: -125 }, acces: { x: G.acces, z: -108.6 }, L: G.L } };
}

/* ---------------------------------------------------------------- une tête et sa tranchée
   La face (u = 0) en tuffeau, percée de l'arc ; le socle ; aux piédroits, des bossages jusqu'à l'imposte, puis les chaînes
   d'angle jusqu'au bandeau ; l'imposte ; les voussoirs (en saillie, harpés, un sur deux plus long) et la clé, plus haute,
   datée ; le bandeau, le parapet et son couronnement, le nom gravé ; le dessus de la tête. Les murs en aile (moellons),
   leur couronnement de tuffeau qui descend avec eux, leurs barbacanes, le garde-corps là où ils sont hauts. Le fond de la
   tranchée : les trottoirs de service qui sortent du tunnel, une bande de gravier au pied des murs. */
const tige = (a, b, r, c, seg = 6) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), g = C(r, r, l, seg, c);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3((b[0] - a[0]) / l, (b[1] - a[1]) / l, (b[2] - a[2]) / l)));
  return deplacer(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
};
// un dessin fait pour une case de W0 x H0 pixels, posé dans une case plus petite (l'atlas des enseignes reste sous les
// 4 096 pixels de haut)
const echelle = (dessin, W0, H0) => (c, W, H) => { c.save(); c.scale(W / W0, H / H0); dessin(c, W0, H0); c.restore(); };
// le nom gravé dans le parapet : des capitales creusées dans le tuffeau (l'ombre en haut, la lumière en bas de chaque trait)
const NOM_GRAVE = echelle((c, W, H) => {
  c.fillStyle = '#e2d6ba'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { const x = (i * 97.3) % W, y = (i * 53.1) % H; c.fillStyle = i % 2 ? 'rgba(120,100,70,0.08)' : 'rgba(255,250,235,0.1)'; c.fillRect(x, y, 3 + (i % 5), 2); }
  c.strokeStyle = 'rgba(90,75,55,0.55)'; c.lineWidth = 3; c.strokeRect(10, 8, W - 20, H - 16);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `600 ${Math.round(H * 0.5)}px Georgia, "Times New Roman", serif`;
  const t = 'TUNNEL DE LA GARENNE';
  c.fillStyle = 'rgba(255,248,230,0.7)'; c.fillText(t, W / 2 + 1, H / 2 + 3);
  c.fillStyle = '#5d4e38'; c.fillText(t, W / 2, H / 2 + 1);
}, 1024, 80);
const DATE_CLE = echelle((c, W, H) => {
  c.fillStyle = '#ece2c8'; c.fillRect(0, 0, W, H);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `600 ${Math.round(H * 0.62)}px Georgia, serif`;
  c.fillStyle = 'rgba(255,248,230,0.7)'; c.fillText('1891', W / 2 + 1, H / 2 + 3); c.fillStyle = '#6a5a40'; c.fillText('1891', W / 2, H / 2 + 1);
}, 96, 48);
function tete(P, L, D, atlas) {
  const A = new Atelier(), e = G.tete, dm = G.demi, Dd = G.dos, HB = 8.4, HT = G.haut;
  const W = ([eu, ew, ey]) => { const U = dirU(P), V = dirW(P); return [eu * U[0] + ew * V[0], ey, eu * U[2] + ew * V[2]]; };
  const q = (pts, col, ty, ext) => A.quad(...pts.map(([u, w, y]) => mt(P, u, w, y)), col, ty, W(ext));
  const bt = (w0, w1, u0, u1, y0, y1, c) => L.push(boiteTete(P, w0, w1, u0, u1, y0, y1, c));
  // (l'orientation d'un panneau posé sur la face : vers la tranchée)
  const rotFace = ouest(P) ? -Math.PI / 2 : 0;
  // la face, de part et d'autre de l'ouverture, et au-dessus de l'arc
  for (const c of [-1, 1]) q([[0, c * dm, 0], [0, c * Dd, 0], [0, c * Dd, HB], [0, c * dm, HB]], TUF4, T.pierre, [1, 0, 0]);
  const NA = 24;
  for (let k = 0; k < NA; k++) {
    const a0 = k / NA * Math.PI, a1 = (k + 1) / NA * Math.PI;
    q([[0, dm * Math.cos(a0), VOUTE.y + VOUTE.b * Math.sin(a0)], [0, dm * Math.cos(a1), VOUTE.y + VOUTE.b * Math.sin(a1)], [0, dm * Math.cos(a1), HB], [0, dm * Math.cos(a0), HB]], TUF4, T.pierre, [1, 0, 0]);
  }
  // le dessus de la tête, derrière le parapet (le terrain y arrive : relief.js, haut)
  q([[-e, -Dd, HT], [-0.55, -Dd, HT], [-0.55, Dd, HT], [-e, Dd, HT]], BORD, T.pierre, [0, 0, 1]);
  // le socle, les bossages des piédroits (jusqu'à l'imposte), l'imposte, les chaînes d'angle (jusqu'au bandeau)
  for (const c of [-1, 1]) {
    const s = c, bw = (w0, w1, u1, y0, y1, col) => bt(s * w0, s * w1, -0.02, u1, y0, y1, col);
    bw(dm, Dd, 0.1, 0, 0.5, '#cbbf9f');
    for (let r = 0; r < 4; r++) { const y0 = 0.5 + r * 0.555; bw(dm + 0.015, dm + (r % 2 ? 1.3 : 1.85), 0.065, y0 + 0.02, y0 + 0.535, r % 2 ? TUF3 : TUF2); }
    bw(dm, dm + 2.05, 0.1, 2.72, 2.9, TUF3); bw(dm, dm + 2.15, 0.13, 2.9, 3.02, '#d9cdb2');
    for (let r = 0; r < 10; r++) { const y0 = 3.02 + r * 0.538; bw(Dd - (r % 2 ? 1.0 : 1.45), Dd + 0.02, 0.065, y0 + 0.02, y0 + 0.518, r % 2 ? TUF2 : TUF3); }
  }
  // les voussoirs : 19, en saillie de 7 cm, un sur deux plus long ; la clé, plus haute et plus saillante, et sa date
  {
    const NV = 19, jt = 0.011;
    const ell = (a, d) => [(dm + d) * Math.cos(a), VOUTE.y + (VOUTE.b + d) * Math.sin(a)];
    for (let k = 0; k < NV; k++) {
      const cle = k === (NV - 1) / 2, a0 = k / NV * Math.PI + jt, a1 = (k + 1) / NV * Math.PI - jt, pr = cle ? 0.16 : 0.07, col = cle ? TUF3 : k % 2 ? TUF3 : TUF2;
      const p = k % 2 ? 0.98 : 0.74;
      let i0 = ell(a0, 0), i1 = ell(a1, 0), o0 = ell(a0, p), o1 = ell(a1, p);
      if (cle) { o0 = [i0[0] + 0.1, HB - 0.06]; o1 = [i1[0] - 0.1, HB - 0.06]; }
      const F = ([w, y], u) => [u, w, y];
      q([F(i0, pr), F(i1, pr), F(o1, pr), F(o0, pr)], col, T.pierre, [1, 0, 0]); // la face
      q([F(i0, 0), F(i1, 0), F(i1, pr), F(i0, pr)], col, T.pierre, [0, -Math.cos((a0 + a1) / 2), -Math.sin((a0 + a1) / 2)]); // l'intrados
      q([F(o0, 0), F(o1, 0), F(o1, pr), F(o0, pr)], col, T.pierre, [0, Math.cos((a0 + a1) / 2), Math.sin((a0 + a1) / 2)]); // l'extrados
      for (const [a, b, sg] of [[i0, o0, 1], [i1, o1, -1]]) { const nw = -(b[1] - a[1]) * sg, ny = (b[0] - a[0]) * sg; q([F(a, 0), F(b, 0), F(b, pr), F(a, pr)], col, T.pierre, [0, nw, ny]); }
      if (cle) atlas.poser(64, 32, DATE_CLE, 0.5, 0.25, ...mt(P, pr + 0.005, 0, HB - 0.42), rotFace);
    }
  }
  // le bandeau (une moulure, puis la corniche), le parapet, son couronnement ; le nom gravé
  bt(-Dd - 0.1, Dd + 0.1, -0.02, 0.1, HB - 0.16, HB, '#d9cdb2');
  bt(-Dd - 0.15, Dd + 0.15, -0.02, 0.2, HB, HT, TUF3);
  bt(-Dd, Dd, -0.55, 0.0, HT, HT + 0.95, TUF2);
  bt(-Dd - 0.08, Dd + 0.08, -0.62, 0.07, HT + 0.95, HT + 1.1, '#d9cdb2');
  atlas.poser(512, 40, NOM_GRAVE, 7.6, 0.6, ...mt(P, 0.012, 0, HT + 0.47), rotFace);
  // les murs en aile, des deux côtés
  for (const c of [-1, 1]) {
    const cc = 0.18, wi = c * (G.mur - 0.08), wo = c * (Dd + 0.08);
    for (let u = 0; u < P.Lw - 1e-6; u += 0.5) {
      const u1 = Math.min(P.Lw, u + 0.5), t0 = sommetMur(P, c, u), t1 = sommetMur(P, c, u1);
      q([[u, c * G.mur, 0], [u1, c * G.mur, 0], [u1, c * G.mur, t1 - cc], [u, c * G.mur, t0 - cc]], MOEL, T.moellon, [0, -c, 0]);
      q([[u, c * Dd, -0.6], [u1, c * Dd, -0.6], [u1, c * Dd, t1 - cc], [u, c * Dd, t0 - cc]], MOEL, T.moellon, [0, c, 0]);
      q([[u, wi, t0], [u1, wi, t1], [u1, wo, t1], [u, wo, t0]], BORD, T.pierre, [0, 0, 1]);
      q([[u, wi, t0 - cc], [u1, wi, t1 - cc], [u1, wi, t1], [u, wi, t0]], BORD, T.pierre, [0, -c, 0]);
      q([[u, wo, t0 - cc], [u1, wo, t1 - cc], [u1, wo, t1], [u, wo, t0]], BORD, T.pierre, [0, c, 0]);
      q([[u, wi, t0 - cc], [u1, wi, t1 - cc], [u1, c * G.mur, t1 - cc], [u, c * G.mur, t0 - cc]], BORD, T.pierre, [0, 0, -1]);
    }
    const tL = sommetMur(P, c, P.Lw);
    q([[P.Lw, c * G.mur, 0], [P.Lw, c * Dd, 0], [P.Lw, c * Dd, tL - 0.18], [P.Lw, c * G.mur, tL - 0.18]], MOEL, T.moellon, [1, 0, 0]);
    q([[P.Lw, c * (G.mur - 0.08), tL - 0.18], [P.Lw, c * (Dd + 0.08), tL - 0.18], [P.Lw, c * (Dd + 0.08), tL], [P.Lw, c * (G.mur - 0.08), tL]], BORD, T.pierre, [1, 0, 0]);
    // les barbacanes (des trous d'écoulement au pied du parement)
    for (let u = 1.4; u < P.Lw - 0.5; u += 2.4) if (sommetMur(P, c, u) > 1.4) D.push(boiteTete(P, c * (G.mur - 0.012), c * (G.mur + 0.02), u - 0.07, u + 0.07, 0.48, 0.62, '#2b2622'));
    // le garde-corps, là où le mur dépasse 1,8 m : des montants tous les 1,6 m, une lisse et une sous-lisse
    const MT = [];
    for (let u = 0.6; u < P.Lw; u += 1.6) { const t = sommetMur(P, c, u); if (t > 1.8) MT.push([u, t]); }
    for (let k = 0; k < MT.length; k++) {
      const [u, t] = MT[k], p0 = mt(P, u, c * (Dd - 0.35), t), p1 = mt(P, u, c * (Dd - 0.35), t + 1.05);
      L.push(tige(p0, p1, 0.03, ANTH));
      if (k) { const [up, tp] = MT[k - 1]; for (const h of [1.02, 0.55]) L.push(tige(mt(P, up, c * (Dd - 0.35), tp + h), mt(P, u, c * (Dd - 0.35), t + h), 0.025, ANTH)); }
    }
  }
  // le fond de la tranchée : les trottoirs de service (de la tête au bout de la tranchée ; leurs dalles), la bande de
  // gravier au pied des murs et son caniveau
  for (const c of [-1, 1]) {
    bt(c * G.voie, c * dm, 0, P.Lw, -0.05, 0.15, '#8f8a80');
    const [ax, , az] = mt(P, 0, c * G.voie, 0), [bx, , bz] = mt(P, P.Lw, c * dm, 0);
    dalle([[ax, az], [bx, az], [bx, bz], [ax, bz]], 0.15);
    bt(c * dm, c * (G.mur - 0.45), 0, P.Lw, -0.05, 0.06, GRAV);
    bt(c * (G.mur - 0.45), c * G.mur, 0, P.Lw, -0.05, 0.035, '#8f8a80');
  }
  L.push(...A.geos());
  // les projecteurs de la tête, au pied des murs (la nuit, la face éclairée : Tunnel)
  for (const c of [-1, 1]) { const p = mt(P, 2.2, c * (G.mur - 0.6), 0.25); L.push(B(0.36, 0.3, 0.36, ANTH, p[0], 0.18, p[2]), B(0.28, 0.04, 0.28, '#fff4dc', p[0], 0.35, p[2])); }
}

/* ---------------------------------------------------------------- l'intérieur
   Le revêtement, tranche par tranche (1,5 m dans le virage, 3 m ailleurs) : les piédroits de tuffeau (un socle plus sombre
   jusqu'à 0,9 m), le cordon à la naissance de la voûte, la voûte de moellons, noircie par la suie au-dessus des voies (moins
   près des têtes, où la pluie et l'air la lavent) ; les trottoirs de service et leurs bordures (leurs dalles) ; deux files
   de luminaires (tous les 6 m, tous les 3 m sur les 18 premiers mètres de chaque entrée) ; deux paires d'accélérateurs au
   plafond ; le chemin de câbles (à gauche), la conduite d'eau d'incendie (à droite) ; deux niches de secours (le
   téléphone, les extincteurs, le panneau SOS allumé), l'issue de secours au milieu (sa porte, son panneau vert allumé) ;
   les panneaux d'évacuation et les repères tous les 20 m ; les plots des bordures. Gauche et droite : en allant de la
   tête ouest vers la tête sud. */
const NICHES = [{ s: 38, c: -1, l: 2.0, p: 0.55, h: 2.3, genre: 'sos' }, { s: 61, c: 1, l: 1.5, p: 0.3, h: 2.35, genre: 'issue' }, { s: 84, c: 1, l: 2.0, p: 0.55, h: 2.3, genre: 'sos' }];
const SOS = echelle((c, W, H) => {
  c.fillStyle = '#1f5bb0'; c.fillRect(0, 0, W, H); c.strokeStyle = '#f4f4f2'; c.lineWidth = 4; c.strokeRect(4, 4, W - 8, H - 8);
  c.fillStyle = '#f4f4f2'; c.font = 'bold 40px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SOS', W * 0.5, H / 2 + 2);
  // le téléphone (à gauche), l'extincteur (à droite)
  const xt = 34, yt = H * 0.58;
  c.beginPath(); c.arc(xt, yt, 13, Math.PI * 0.95, Math.PI * 2.05); c.lineWidth = 8; c.strokeStyle = '#f4f4f2'; c.stroke();
  c.fillRect(xt - 19, yt - 4, 10, 12); c.fillRect(xt + 9, yt - 4, 10, 12);
  const xe = W - 40; c.fillRect(xe, H * 0.3, 12, 28); c.fillRect(xe + 2, H * 0.21, 8, 6); c.fillRect(xe + 10, H * 0.23, 10, 3);
}, 256, 64);
const ISSUE = echelle((c, W, H) => {
  c.fillStyle = '#1e8a4a'; c.fillRect(0, 0, W, H); c.fillStyle = '#f4f4f2'; c.font = 'bold 22px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ISSUE DE SECOURS', (62 + W) / 2, H / 2 + 1);
  // le bonhomme qui court vers la porte
  c.beginPath(); c.arc(22, 12, 5, 0, 7); c.fill(); c.lineWidth = 5; c.strokeStyle = '#f4f4f2'; c.lineCap = 'round';
  c.beginPath(); c.moveTo(20, 18); c.lineTo(16, 30); c.lineTo(8, 38); c.moveTo(16, 30); c.lineTo(24, 36); c.lineTo(22, 44); c.moveTo(19, 21); c.lineTo(30, 26); c.moveTo(19, 21); c.lineTo(10, 26); c.stroke();
  c.strokeRect(36, 8, 18, H - 16);
}, 320, 48);
const EVAC = {};
const evac = (a, b) => EVAC[a + '|' + b] || (EVAC[a + '|' + b] = echelle((c, W, H) => {
  c.fillStyle = '#1e8a4a'; c.fillRect(0, 0, W, H); c.fillStyle = '#f4f4f2'; c.strokeStyle = '#f4f4f2'; c.font = 'bold 19px Arial, sans-serif'; c.textBaseline = 'middle';
  c.textAlign = 'left'; c.fillText(a + ' m', 30, H / 2 + 1); c.textAlign = 'right'; c.fillText(b + ' m', W - 30, H / 2 + 1);
  for (const [x, s] of [[12, -1], [W - 12, 1]]) { c.beginPath(); c.moveTo(x + s * 9, H / 2); c.lineTo(x - s * 3, H / 2 - 9); c.lineTo(x - s * 3, H / 2 + 9); c.closePath(); c.fill(); }
  c.beginPath(); c.arc(W / 2, H * 0.3, 4, 0, 7); c.fill(); c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(W / 2, H * 0.42); c.lineTo(W / 2 - 3, H * 0.66); c.lineTo(W / 2 - 9, H * 0.86); c.moveTo(W / 2 - 3, H * 0.66); c.lineTo(W / 2 + 5, H * 0.8); c.moveTo(W / 2 - 1, H * 0.48); c.lineTo(W / 2 + 8, H * 0.56); c.moveTo(W / 2 - 1, H * 0.48); c.lineTo(W / 2 - 8, H * 0.58); c.stroke();
}, 192, 40));
const REPERE = {};
const repere = s => REPERE[s] || (REPERE[s] = echelle((c, W, H) => { c.fillStyle = '#1f4e8c'; c.fillRect(0, 0, W, H); c.strokeStyle = '#f4f1ea'; c.lineWidth = 3; c.strokeRect(3, 3, W - 6, H - 6); c.fillStyle = '#f4f1ea'; c.font = 'bold 24px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s + ' m', W / 2, H / 2 + 1); }, 64, 40));
function interieurTunnel(INT, D, atlas) {
  const Ll = G.L, dm = G.demi;
  const S0 = [0];
  for (let s = 0; s < Ll;) { s = Math.min(Ll, s + (s > G.A0 - 0.5 && s < G.A1 ? 1.5 : 3)); S0.push(s); }
  for (const N of NICHES) S0.push(N.s - N.l / 2, N.s + N.l / 2);
  S0.sort((a, b) => a - b);
  const S = S0.filter((s, i) => !i || s - S0[i - 1] > 0.2);
  const tiers = s => s < Ll / 3 ? 0 : s < 2 * Ll / 3 ? 1 : 2;
  const PE = [new Peau(), new Peau(), new Peau()], col = new THREE.Color();
  const BASE = { tuf: new THREE.Color(TUF), moel: new THREE.Color(MOEL), socle: new THREE.Color('#b9ad94'), cordon: new THREE.Color(TUF3) };
  // la suie : plus noire vers la clé, au-dessus des voies, au milieu du tunnel ; quelques traînées d'une tranche à l'autre
  const suie = (s, v, y) => 1 - (0.32 + 0.4 * lisse(Math.min(s, Ll - s) / 22)) * lisse((y - 2.4) / 3.3) * (0.85 + 0.15 * lisse(1 - Math.abs(v) / 3)) - 0.08 * hache(Math.floor(s * 0.7), Math.floor(v * 1.5) + 11);
  const pierre = (s, y) => 0.97 - 0.05 * hache(Math.floor(s * 0.6), Math.floor(y * 2) + 3) - 0.08 * lisse((y - 1.8) / 1.1);
  const PROF = [];
  for (const y of [0.15, 0.9, 2.45]) PROF.push([dm, y]);
  for (let k = 0; k <= 24; k++) { const a = k / 24 * Math.PI; PROF.push([dm * Math.cos(a), VOUTE.y + VOUTE.b * Math.sin(a)]); }
  for (const y of [2.45, 0.9, 0.15]) PROF.push([-dm, y]);
  const niche = (s0, s1, v, y1) => NICHES.find(N => Math.sign(v) === N.c && s0 >= N.s - N.l / 2 - 1e-6 && s1 <= N.s + N.l / 2 + 1e-6 && y1 <= 2.45 + 1e-6);
  const ext = (s, a, b) => { const M = mtun(s, 0, 3.6); return [M[0] - (a[0] + b[0]) / 2, M[1] - (a[1] + b[1]) / 2, M[2] - (a[2] + b[2]) / 2]; };
  for (let i = 1; i < S.length; i++) {
    const s0 = S[i - 1], s1 = S[i], sm = (s0 + s1) / 2, pe = PE[tiers(sm)];
    for (let j = 1; j < PROF.length; j++) {
      const [va, ya] = PROF[j - 1], [vb, yb] = PROF[j];
      if (Math.abs(va - vb) < 1e-6 && niche(s0, s1, va, Math.max(ya, yb))) continue;
      const voute = ya >= VOUTE.y - 1e-6 && yb >= VOUTE.y - 1e-6, b = voute ? BASE.moel : Math.max(ya, yb) <= 0.9 + 1e-6 ? BASE.socle : BASE.tuf;
      const cc = (s, v, y) => col.copy(b).multiplyScalar(voute ? suie(s, v, y) : pierre(s, y)).clone();
      const A0 = mtun(s0, va, ya), B0 = mtun(s0, vb, yb), A1 = mtun(s1, va, ya), B1 = mtun(s1, vb, yb);
      pe.quad(A0, B0, B1, A1, cc(s0, va, ya), cc(s0, vb, yb), cc(s1, vb, yb), cc(s1, va, ya), voute ? T.moellon : T.pierre, ext(sm, A0, B1));
    }
    // le cordon à la naissance de la voûte, les trottoirs et leurs bordures (leurs dalles)
    for (const c of [-1, 1]) {
      const v0 = c * dm, v1 = c * (dm - 0.09), k = BASE.cordon;
      const Q = (a, b2, d, e, n) => pe.quad(a, b2, d, e, k, k, k, k, T.pierre, n);
      Q(mtun(s0, v0, 2.9), mtun(s0, v1, 2.9), mtun(s1, v1, 2.9), mtun(s1, v0, 2.9), [0, -1, 0]);
      Q(mtun(s0, v1, 2.9), mtun(s0, v1, 3.08), mtun(s1, v1, 3.08), mtun(s1, v1, 2.9), ext(sm, mtun(s0, v1, 2.9), mtun(s1, v1, 3.08)));
      Q(mtun(s0, v1, 3.08), mtun(s0, v0, 3.08), mtun(s1, v0, 3.08), mtun(s1, v1, 3.08), [0, 1, 0]);
      const t0 = c * G.voie, gris = new THREE.Color('#8f8a80'), bo = new THREE.Color(BORD);
      const a = mtun(s0, t0, 0.15), b2 = mtun(s0, v0, 0.15), d = mtun(s1, v0, 0.15), e = mtun(s1, t0, 0.15);
      pe.quad(a, b2, d, e, gris, gris, gris, gris, T.asphalte, [0, 1, 0]); dalle([[a[0], a[2]], [b2[0], b2[2]], [d[0], d[2]], [e[0], e[2]]], 0.15);
      pe.quad(mtun(s0, t0, 0.02), mtun(s1, t0, 0.02), mtun(s1, t0, 0.15), mtun(s0, t0, 0.15), bo, bo, bo, bo, T.pierre, ext(sm, mtun(s0, t0, 0.02), mtun(s1, t0, 0.15)));
    }
  }
  // les niches : le fond, les côtés, le plafond, le sol (peints), et ce qu'il y a dedans
  const peint = new THREE.Color('#e9e4d8');
  for (const N of NICHES) {
    const pe = PE[tiers(N.s)], s0 = N.s - N.l / 2, s1 = N.s + N.l / 2, vi = N.c * dm, vo = N.c * (dm + N.p), y0 = 0.15, y1 = 0.15 + N.h;
    const fond = N.genre === 'issue' ? new THREE.Color('#4d5a55') : peint;
    pe.quad(mtun(s0, vo, y0), mtun(s1, vo, y0), mtun(s1, vo, y1), mtun(s0, vo, y1), fond, fond, fond, fond, 0, ext(N.s, mtun(s0, vo, y0), mtun(s1, vo, y1)));
    for (const [s, sg] of [[s0, 1], [s1, -1]]) { const A = pointAxe(s); pe.quad(mtun(s, vi, y0), mtun(s, vo, y0), mtun(s, vo, y1), mtun(s, vi, y1), peint, peint, peint, peint, 0, [A.dx * sg, 0, A.dz * sg]); }
    pe.quad(mtun(s0, vi, y1), mtun(s0, vo, y1), mtun(s1, vo, y1), mtun(s1, vi, y1), peint, peint, peint, peint, 0, [0, -1, 0]);
    const g = new THREE.Color('#8f8a80');
    pe.quad(mtun(s0, vi, y0), mtun(s0, vo, y0), mtun(s1, vo, y0), mtun(s1, vi, y0), g, g, g, g, T.asphalte, [0, 1, 0]);
    const A = pointAxe(N.s), ry = Math.atan2(A.dx, A.dz), nIn = [N.c * A.dz, -N.c * A.dx], rot = Math.atan2(nIn[0], nIn[1]);
    const at = (v, y) => mtun(N.s, v, y), mis = (g2, s, v, y) => { const p = mtun(s, v, y); g2.rotateY(ry); deplacer(g2, p[0], p[1], p[2]); INT[tiers(N.s)].push(g2); };
    if (N.genre === 'sos') {
      // le poste d'appel d'urgence (orange, le combiné noir), l'armoire des deux extincteurs
      mis(B(0.24, 0.78, 0.46, ORANGE), N.s - 0.42, N.c * (dm + N.p - 0.12), 1.32);
      mis(B(0.06, 0.22, 0.09, NOIR), N.s - 0.42, N.c * (dm + N.p - 0.26), 1.42);
      mis(B(0.04, 0.12, 0.3, '#f4f1ea'), N.s - 0.42, N.c * (dm + N.p - 0.25), 1.12);
      mis(B(0.26, 0.95, 0.5, '#f4f1ea'), N.s + 0.45, N.c * (dm + N.p - 0.13), 0.65);
      for (const ds of [-0.12, 0.12]) { const p = mtun(N.s + 0.45 + ds, N.c * (dm + N.p - 0.32), 0); INT[tiers(N.s)].push(C(0.08, 0.08, 0.52, 8, ROUGE, p[0], 0.55, p[2]), C(0.03, 0.03, 0.12, 6, NOIR, p[0], 0.86, p[2])); }
      atlas.poser(192, 48, SOS, 1.2, 0.3, ...at(N.c * (dm - 0.02), 2.68), rot, true);
    } else {
      // l'issue de secours : la porte d'acier (son cadre, sa barre), le panneau vert allumé au-dessus
      mis(B(0.05, 2.12, 1.12, '#5e6d66'), N.s, N.c * (dm + N.p - 0.03), 0.15 + 1.06);
      mis(B(0.06, 0.06, 0.9, '#c9ccd1'), N.s, N.c * (dm + N.p - 0.08), 1.15);
      atlas.poser(256, 38, ISSUE, 1.5, 0.225, ...at(N.c * (dm - 0.02), 2.68), rot, true);
    }
  }
  // les luminaires, deux files au-dessus des voies (plus serrés aux entrées), et leurs vasques
  for (let s = G.tete + 1.5; s < Ll - G.tete - 1; s += (s < 18 || s > Ll - 18 ? 3 : 6)) {
    const A = pointAxe(s), ry = Math.atan2(A.dx, A.dz);
    for (const v of [-3.0, 3.0]) {
      const [x, , z] = mtun(s, v, 0), y = hVoute(v) - 0.13;
      INT[tiers(s)].push(B(0.34, 0.1, 1.25, ANTH, x, y, z, ry), teinter(B(0.26, 0.025, 1.12, '#fff4dc', x, y - 0.06, z, ry), '#fff4dc', T.lampe), B(0.05, 0.12, 0.05, ANTH, x, y + 0.1, z, ry));
    }
  }
  // les accélérateurs : deux paires au plafond (leurs pavillons, leurs grilles, leurs suspentes)
  for (const s of [33, 87]) {
    const A = pointAxe(s), ry = Math.atan2(A.dx, A.dz);
    for (const v of [-1.2, 1.2]) {
      const [x, , z] = mtun(s, v, 0), y = 5.75, l = INT[tiers(s)];
      l.push(C(0.42, 0.42, 3.0, 12, GALVA, x, y, z, 'z', ry));
      for (const e of [-1, 1]) {
        const px = x + A.dx * e * 1.62, pz = z + A.dz * e * 1.62;
        l.push(C(0.47, 0.43, 0.28, 12, ACIER, px, y, pz, 'z', ry), C(0.41, 0.41, 0.02, 12, NOIR, x + A.dx * e * 1.77, y, z + A.dz * e * 1.77, 'z', ry));
        l.push(B(0.05, 0.42, 0.05, ANTH, x + A.dx * e * 0.9, y + 0.6, z + A.dz * e * 0.9, ry));
      }
    }
  }
  // le chemin de câbles (à gauche, sous le cordon) ; la conduite d'eau d'incendie (à droite, rouge, hors des niches)
  for (let i = 1; i < S.length; i++) {
    const s0 = S[i - 1], s1 = S[i], sm = (s0 + s1) / 2, A = pointAxe(sm), ry = Math.atan2(A.dx, A.dz), l = s1 - s0 + 0.02, li = INT[tiers(sm)];
    { const [x, , z] = mtun(sm, -(dm - 0.18), 0); li.push(B(0.32, 0.06, l + 0.08, GALVA, x, 2.62, z, ry), B(0.16, 0.04, l + 0.08, '#4a4c52', x, 2.67, z, ry)); }
    if (s0 > 2 && s1 < Ll - 2 && !NICHES.some(N => N.c > 0 && sm > N.s - N.l / 2 - 0.1 && sm < N.s + N.l / 2 + 0.1)) { const [x, , z] = mtun(sm, dm - 0.1, 0); li.push(C(0.055, 0.055, l, 6, ROUGE, x, 0.72, z, 'z', ry)); }
    if (i % 2) { const [x, , z] = mtun(s0, -(dm - 0.09), 0); li.push(B(0.18, 0.04, 0.04, ACIER, x, 2.57, z, ry)); }
  }
  // les plots des bordures, tous les 8 m (ils renvoient la lumière des phares)
  for (let s = 2; s < Ll - 1; s += 8) for (const v of [-(G.voie + 0.07), G.voie + 0.07]) { const [x, , z] = mtun(s, v, 0); D.push(teinter(B(0.1, 0.03, 0.06, '#ffb347', x, 0.165, z, Math.atan2(pointAxe(s).dx, pointAxe(s).dz)), '#ffb347', T.lampe)); }
  // l'évacuation : tous les 20 m, des deux côtés, la distance aux deux sorties les plus proches (les têtes, l'issue) ; les
  // repères, à droite
  const SORTIES = [0, NICHES[1].s, Ll];
  for (const s of [20, 40, 80, 100]) for (const c of [-1, 1]) {
    const av = Math.round(Math.min(...SORTIES.filter(e => e > s)) - s), ar = Math.round(s - Math.max(...SORTIES.filter(e => e < s))), A = pointAxe(s), rot = Math.atan2(c * A.dz, -c * A.dx);
    // (face au mur de droite, on regarde vers la droite : la suite du tunnel est à gauche ; c'est l'inverse à gauche)
    atlas.poser(128, 27, c > 0 ? evac(av, ar) : evac(ar, av), 0.86, 0.18, ...mtun(s, c * (dm - 0.02), 1.3), rot, true);
    if (c > 0) atlas.poser(48, 30, repere(s), 0.3, 0.19, ...mtun(s + 2.5, c * (dm - 0.02), 1.85), rot);
  }
  for (let k = 0; k < 3; k++) INT[k].push(PE[k].geo());
}

/* ---------------------------------------------------------------- le mobilier de la route
   Les panneaux (dessinés en code dans l'atlas des enseignes, comme ceux de monde.js) : avant chaque tête, le nom et la
   longueur du tunnel, « Allumez vos feux », la vitesse limitée à 50, la hauteur limitée à 4,50 m (et le portique de
   gabarit qui la matérialise, ses barres pendantes) ; après chaque tête, « Vos feux ? » ; les directions (la placette,
   l'embranchement de Solumatic, le carrefour de la départementale), le cédez-le-passage. Les balises (tous les 50 m), les
   glissières en sortie de tranchée, les lampadaires des carrefours et des abords des têtes (leur flaque la nuit :
   monde.js, flaquesNuit). L'accès arrière de Solumatic : ses piliers, sa grille coulissante ouverte, son rail, son moteur
   et son feu, le portier, la plaque, son lampadaire ; ses bordures. Rien n'est tiré au sort. */
// (les dessins sont faits pour une case de 256 pixels de large : k, leur échelle ; des cases petites, l'atlas des enseignes
// reste sous les 4 096 pixels de haut)
const ROND = (txt, px) => (c, W, H) => { const k = W / 256; c.clearRect(0, 0, W, H); c.beginPath(); c.arc(W / 2, H / 2, W / 2 - 2 * k, 0, 7); c.fillStyle = '#c8202a'; c.fill(); c.beginPath(); c.arc(W / 2, H / 2, W / 2 - 30 * k, 0, 7); c.fillStyle = '#fff'; c.fill(); c.fillStyle = '#111'; c.font = `bold ${px * k}px Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, W / 2, H / 2 + 6 * k); };
const V50 = ROND('50', 110);
const HAUTEUR = (c, W, H) => {
  const k = W / 256;
  ROND('', 10)(c, W, H);
  c.fillStyle = '#111'; c.font = `bold ${56 * k}px Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('4,50 m', W / 2, H / 2 + 6 * k);
  for (const s of [-1, 1]) { const y = H / 2 + s * 62 * k; c.beginPath(); c.moveTo(W / 2, y + s * 14 * k); c.lineTo(W / 2 - 16 * k, y - s * 6 * k); c.lineTo(W / 2 + 16 * k, y - s * 6 * k); c.closePath(); c.fill(); }
};
// le tunnel : un carré bleu, la voûte blanche et sa route ; dessous, le nom et la longueur
const TUNNEL_P = (c, W, H) => {
  const k = W / 256;
  c.fillStyle = '#1f5bb0'; c.fillRect(0, 0, W, W); c.strokeStyle = '#fff'; c.lineWidth = 6 * k; c.strokeRect(6 * k, 6 * k, W - 12 * k, W - 12 * k);
  c.fillStyle = '#fff'; c.beginPath(); c.moveTo(W * 0.18, W * 0.82); c.lineTo(W * 0.18, W * 0.5); c.arc(W * 0.5, W * 0.5, W * 0.32, Math.PI, 0); c.lineTo(W * 0.82, W * 0.82); c.closePath(); c.fill();
  c.fillStyle = '#1f5bb0'; c.beginPath(); c.moveTo(W * 0.3, W * 0.82); c.lineTo(W * 0.3, W * 0.55); c.arc(W * 0.5, W * 0.55, W * 0.2, Math.PI, 0); c.lineTo(W * 0.7, W * 0.82); c.closePath(); c.fill();
  c.fillStyle = '#fff'; c.fillRect(W * 0.48, W * 0.62, W * 0.04, W * 0.07); c.fillRect(W * 0.48, W * 0.74, W * 0.04, W * 0.07);
  const y0 = W + 8 * k, hb = H - y0;
  c.fillStyle = '#fff'; c.fillRect(0, y0, W, hb); c.strokeStyle = '#1d1d1d'; c.lineWidth = 4 * k; c.strokeRect(2 * k, y0 + 2 * k, W - 4 * k, hb - 4 * k);
  c.fillStyle = '#1d1d1d'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${30 * k}px Arial, sans-serif`; c.fillText('Tunnel', W / 2, y0 + hb * 0.3); c.fillText('de la Garenne', W / 2, y0 + hb * 0.56); c.font = `bold ${28 * k}px Arial, sans-serif`; c.fillText('120 m', W / 2, y0 + hb * 0.83);
};
const TEXTE = (lignes, fond, encre, px) => (c, W, H) => {
  const k = W / 256;
  c.fillStyle = fond; c.fillRect(0, 0, W, H); c.strokeStyle = encre; c.lineWidth = 5 * k; c.strokeRect(5 * k, 5 * k, W - 10 * k, H - 10 * k);
  c.fillStyle = encre; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${px * k}px Arial, sans-serif`;
  lignes.forEach((l, i) => c.fillText(l, W / 2, H * (i + 1) / (lignes.length + 1) + 2));
};
const FEUX = TEXTE(['Allumez', 'vos feux'], '#fff', '#1d1d1d', 40), FEUX_OFF = TEXTE(['Vos feux ?'], '#fff', '#1d1d1d', 40);
// panneau de direction : une flèche blanche cerclée de noir (vers la gauche, s < 0, ou la droite), le nom du lieu (un dessin
// par panneau différent : une case de l'atlas chacun)
const DIRS = new Map();
const DIRECTION = (texte, s, px) => {
  const cle = texte + s;
  if (!DIRS.has(cle)) DIRS.set(cle, (c, W, H) => {
    const k = W / 256;
    c.save(); if (s > 0) { c.translate(W, 0); c.scale(-1, 1); }
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, H / 2); c.lineTo(H / 2, 0); c.lineTo(W, 0); c.lineTo(W, H); c.lineTo(H / 2, H); c.closePath(); c.fill();
    c.strokeStyle = '#1d1d1d'; c.lineWidth = 5 * k; c.stroke(); c.restore();
    c.fillStyle = '#1d1d1d'; c.font = `bold ${px * k}px Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(texte, W / 2 + (s > 0 ? -18 : 18) * k, H / 2 + 2 * k);
  });
  return DIRS.get(cle);
};
const CEDEZ = (c, W, H) => { const k = W / 256; c.clearRect(0, 0, W, H); c.beginPath(); c.moveTo(4 * k, 6 * k); c.lineTo(W - 4 * k, 6 * k); c.lineTo(W / 2, H - 6 * k); c.closePath(); c.fillStyle = '#c8202a'; c.fill(); c.beginPath(); c.moveTo(30 * k, 22 * k); c.lineTo(W - 30 * k, 22 * k); c.lineTo(W / 2, H - 40 * k); c.closePath(); c.fillStyle = '#fff'; c.fill(); };
const ACCES_SOLU = (c, W, H) => {
  const k = W / 256;
  c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); logoSolumatic(c, 22 * k, 10 * k, W - 44 * k);
  c.fillStyle = '#3b3f46'; c.fillRect(0, H * 0.52, W, 3 * k);
  c.fillStyle = '#1d1d1d'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${30 * k}px Arial, sans-serif`; c.fillText('Accès arrière', W / 2, H * 0.66);
  c.font = `${24 * k}px Arial, sans-serif`; c.fillText('personnel et livraisons', W / 2, H * 0.84);
};
function mobilier(L, D, atlas, boites, R, I, aDroite) {
  // un panneau (sa face dans l'atlas, son dos gris, son poteau) ; rot : vers où il regarde. Renversable (mobilier.js) : un
  // panneau sans poteau est fixé sur celui du précédent
  let it = null;
  const panneau = (dessin, Wp, Hp, w, h, x, y, z, rot, poteau = true) => {
    if (poteau) it = renversable('panneau', x - Math.sin(rot) * 0.04, z - Math.cos(rot) * 0.04);
    atlas.poser(Wp, Hp, dessin, w, h, x, y, z, rot); it.face(atlas.dernier);
    L.push(...it.geos(teinter(new THREE.PlaneGeometry(w * 0.96, h * 0.96).rotateY(rot + Math.PI).translate(x - Math.sin(rot) * 0.02, y, z - Math.cos(rot) * 0.02), '#8d9196')));
    if (poteau) { L.push(...it.geos(C(0.04, 0.04, y, 6, GALVA, x - Math.sin(rot) * 0.04, y / 2, z - Math.cos(rot) * 0.04))); boites.push(it.differee([x - 0.08, z - 0.08, x + 0.08, z + 0.08, false])); }
  };
  // le cap d'un panneau tourné vers qui arrive au point i du tracé (sens : 1 vers la départementale, -1 vers la placette)
  const face = (i, sens) => { const a = Math.max(0, i - 2), b = Math.min(R.n - 1, i + 2); return Math.atan2(-(R.x[b] - R.x[a]) * sens, -(R.z[b] - R.z[a]) * sens); };
  const lampadaire = (x, z, dx, dz, h = 6.4) => {
    const il = renversable('lampadaire', x, z);
    L.push(...il.geos(C(0.13, 0.15, 0.36, 8, BETON, x, 0.18, z), C(0.045, 0.065, h - 0.4, 8, ANTH, x, (h - 0.4) / 2 + 0.2, z)));
    const r = Math.atan2(dx, dz), hx = x + dx * 0.95, hz = z + dz * 0.95;
    L.push(...il.geos(B(0.06, 0.06, 1.0, ANTH, x + dx * 0.48, h - 0.06, z + dz * 0.48, r), B(0.3, 0.07, 0.64, ANTH, hx, h - 0.06, hz, r), B(0.24, 0.015, 0.54, LAMPE, hx, h - 0.1, hz, r)));
    boites.push(il.differee([x - 0.16, z - 0.16, x + 0.16, z + 0.16, false]));
  };
  // avant chaque tête, à droite de qui y va : vers la tête ouest, sur la route du dos de Solumatic ; vers la tête sud, sur la
  // courte montée depuis la départementale (le nom et la longueur, les feux, la vitesse et la hauteur) ; après chaque tête,
  // en sortant, « Vos feux ? »
  {
    const P = (i, sens) => { const [x, z] = aDroite(i, sens * 4.8); return [x, z, face(i, sens)]; };
    let [x, z, r] = P(I.mO - 42, 1); panneau(TUNNEL_P, 96, 168, 0.75, 1.31, x, 1.95, z, r);
    [x, z, r] = P(I.mO - 32, 1); panneau(FEUX, 112, 70, 0.9, 0.56, x, 1.9, z, r);
    [x, z, r] = P(I.mO - 22, 1); panneau(V50, 96, 96, 0.7, 0.7, x, 2.15, z, r); panneau(HAUTEUR, 96, 96, 0.7, 0.7, x, 1.35, z, r, false);
    panneau(TUNNEL_P, 96, 168, 0.75, 1.31, G.S.x + 5.6, 1.95, 4.2, 0); panneau(FEUX, 112, 70, 0.9, 0.56, G.S.x + 5.6, 1.9, 1.2, 0);
    panneau(V50, 96, 96, 0.7, 0.7, G.S.x + 5.6, 1.9, -1.6, 0);
    [x, z, r] = P(I.mO - 14, -1); panneau(FEUX_OFF, 112, 53, 0.8, 0.38, x, 1.9, z, r);
    panneau(FEUX_OFF, 112, 53, 0.8, 0.38, G.S.x - 5.6, 1.9, -1.8, Math.PI);
  }
  // les portiques de gabarit : deux poteaux, une poutre rayée de rouge et de blanc à 4,6 m, ses barres pendantes ; la
  // hauteur limitée, au milieu
  for (const [P, u] of [[G.O, G.O.Lw + 6], [G.S, G.S.Lw + 0.6]]) {
    for (const c of [-1, 1]) { const p = mt(P, u, c * 5.35, 0); L.push(C(0.1, 0.1, 5.1, 8, '#d9dcdf', p[0], 2.55, p[2]), B(0.34, 0.12, 0.34, BETON, p[0], 0.06, p[2])); boites.push([p[0] - 0.14, p[2] - 0.14, p[0] + 0.14, p[2] + 0.14, false]); }
    for (let k = 0; k < 11; k++) { const w0 = -5.35 + k * 0.973, w1 = w0 + 0.973; L.push(boiteTete(P, w0, w1, u - 0.11, u + 0.11, 4.6, 4.85, k % 2 ? '#f2efe6' : ROUGE)); }
    for (let k = -3; k <= 3; k++) { const p = mt(P, u, k * 1.1, 0); L.push(C(0.025, 0.025, 0.5, 6, k % 2 ? '#f2efe6' : ROUGE, p[0], 4.35, p[2])); }
    const p = mt(P, u + 0.13, 0, 5.2); atlas.poser(96, 96, HAUTEUR, 0.62, 0.62, p[0], 5.15, p[2], ouest(P) ? -Math.PI / 2 : 0);
  }
  // les directions : à la placette (vers le tunnel), à l'embranchement de Solumatic (dans les deux sens), au carrefour de
  // la départementale (dans les deux sens), à la sortie sur la départementale ; le cédez-le-passage
  { const [x, z] = aDroite(I.pl + 3, 4.4); panneau(DIRECTION('Tunnel de la Garenne', 1, 22), 160, 25, 1.9, 0.3, x, 2.3, z, face(I.pl + 3, 1)); panneau(DIRECTION('ZA des Coteaux', 1, 24), 160, 25, 1.9, 0.3, x, 1.95, z, face(I.pl + 3, 1), false); }
  { const [x, z] = aDroite(I.acces - 16, 4.7); panneau(DIRECTION('Solumatic (accès arrière)', 1, 21), 160, 25, 1.9, 0.3, x, 2.1, z, face(I.acces - 16, 1)); }
  { const [x, z] = aDroite(I.acces + 16, -4.7); panneau(DIRECTION('Solumatic (accès arrière)', -1, 21), 160, 25, 1.9, 0.3, x, 2.1, z, face(I.acces + 16, -1)); }
  panneau(DIRECTION('Les Varennes', -1, 26), 160, 25, 1.9, 0.3, G.carrefour.x0 - 4, 2.3, 4.3, -Math.PI / 2); panneau(DIRECTION('Tunnel de la Garenne', -1, 22), 160, 25, 1.9, 0.3, G.carrefour.x0 - 4, 1.95, 4.3, -Math.PI / 2, false);
  panneau(DIRECTION('Les Varennes', 1, 26), 160, 25, 1.9, 0.3, G.carrefour.x1 + 4, 2.3, 4.3, Math.PI / 2); panneau(DIRECTION('Tunnel de la Garenne', 1, 22), 160, 25, 1.9, 0.3, G.carrefour.x1 + 4, 1.95, 4.3, Math.PI / 2, false);
  panneau(CEDEZ, 96, 84, 0.8, 0.7, G.S.x - 4.8, 2.0, 4.6, Math.PI); panneau(DIRECTION('ZA des Coteaux · le bourg', 1, 19), 160, 25, 1.9, 0.3, G.S.x - 4.8, 2.75, 4.6, Math.PI, false);
  // les balises, tous les 50 m, des deux côtés (un catadioptre orange à droite, blanc à gauche)
  for (let i = I.pl + 20; i < I.mO - 20; i += 50) {
    if (Math.abs(i - I.acces) < 14) continue;
    for (const s of [-1, 1]) { const [x, z] = aDroite(i, s * 4.6), r = face(i, 1), ib = renversable('balise', x, z); L.push(...ib.geos(B(0.12, 1.0, 0.12, '#f2efe6', x, 0.5, z, r), B(0.125, 0.22, 0.125, '#1d1d1d', x, 0.74, z, r), teinter(B(0.05, 0.12, 0.13, s > 0 ? '#ffb347' : '#f4f4f2', x, 0.86, z, r), s > 0 ? '#ffb347' : '#f4f4f2', T.lampe))); }
  }
  // les glissières, à la sortie de chaque tranchée, des deux côtés : des poteaux tous les 2 m, la lisse ondulée
  for (const [P, u0, u1] of [[G.O, G.O.Lw - 0.3, G.O.Lw + 16], [G.S, G.S.Lw - 0.3, G.S.Lw + 7.5]]) for (const c of [-1, 1]) {
    const w = c * 4.65;
    L.push(boiteTete(P, w - c * 0.03, w + c * 0.03, u0, u1, 0.5, 0.82, GALVA), boiteTete(P, w, w + c * 0.05, u0, u1, 0.6, 0.72, ACIER));
    for (let u = u0 + 0.3; u <= u1; u += 2) L.push(boiteTete(P, w + c * 0.05, w + c * 0.17, u - 0.05, u + 0.05, 0, 0.72, ACIER));
    const [ax, , az] = mt(P, u0, w - c * 0.1, 0), [bx, , bz] = mt(P, u1, w + c * 0.2, 0); boites.push([Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz), false]);
  }
  // les lampadaires : aux abords des têtes, à l'embranchement de Solumatic, au carrefour
  for (const [P, u] of [[G.O, G.O.Lw + 3], [G.S, G.S.Lw + 3]]) for (const c of [-1, 1]) { const p = mt(P, u, c * 5.2, 0), d = dirW(P); lampadaire(p[0], p[2], -c * d[0], -c * d[2]); }
  lampadaire(G.acces + 6.6, G.zN + 5.2, 0, -1); lampadaire(G.acces - 13, G.zN - 5.2, 0, 1);
  // l'accès arrière de Solumatic : les piliers, la grille coulissante ouverte (rangée le long de la clôture, dedans, à
  // l'est), son rail, son moteur et son feu orange ; le portier (à droite en arrivant), la plaque ; le lampadaire ; les
  // bordures de l'accès
  {
    const xa = G.acces, gz = -106.08, x0 = xa - 3, x1 = xa + 3, gzv = gz + 0.65, gx0 = x1 + 0.1, gx1 = x1 + 6.4, gm = (gx0 + gx1) / 2;
    for (const x of [x0 - 0.12, x1 + 0.12]) { L.push(B(0.24, 2.0, 0.24, ANTH, x, 1.0, gz), B(0.28, 0.05, 0.28, ANTH, x, 2.025, gz)); boites.push([x - 0.13, gz - 0.13, x + 0.13, gz + 0.13, false]); }
    L.push(B(gx1 - gx0, 0.07, 0.07, ANTH, gm, 1.68, gzv), B(gx1 - gx0, 0.1, 0.08, ANTH, gm, 0.17, gzv), B(x1 - x0 + 0.4, 0.02, 0.1, '#7d8288', xa, 0.04, gz));
    for (let x = gx0 + 0.06; x <= gx1; x += 0.12) L.push(B(0.025, 1.52, 0.025, ANTH, x, 0.93, gzv));
    L.push(B(0.3, 0.4, 0.24, '#5b5f66', x1 + 0.5, 0.27, gz + 1.05), C(0.06, 0.07, 0.12, 8, ORANGE, x1 + 0.12, 2.11, gz));
    boites.push([gx0 - 0.05, gzv - 0.1, gx1 + 0.05, gzv + 0.1, false], [x1 + 0.32, gz + 0.9, x1 + 0.68, gz + 1.2, false]);
    // le portier : un poteau et sa boîte, à gauche de l'accès en arrivant de la route (côté conducteur)
    L.push(C(0.05, 0.05, 1.25, 8, ANTH, x1 + 0.9, 0.62, gz - 2.2), B(0.26, 0.34, 0.16, '#3d4148', x1 + 0.9, 1.3, gz - 2.2), B(0.16, 0.12, 0.02, NOIR, x1 + 0.9, 1.36, gz - 2.29));
    boites.push([x1 + 0.75, gz - 2.35, x1 + 1.05, gz - 2.05, false]);
    atlas.poser(160, 100, ACCES_SOLU, 0.84, 0.52, x0 - 0.75, 1.3, gz - 0.07, Math.PI);
    lampadaire(x0 - 1.4, gz - 1.0, 0.7, -0.7);
    for (const c of [-1, 1]) L.push(B(0.15, 0.12, -G.zN - G.voie - 106.08 - 3.9, BORD, G.acces + c * 3.08, 0, (G.zN + G.voie + 4 + gz) / 2));
  }
}

/* ---------------------------------------------------------------- le terrain de l'est (relief.js : EST)
   Les triangles mêmes du sol (relief.js : terrain), sauf les trous des tranchées ; des prés le long de la route, dans la zone
   d'activités et autour des têtes, des champs ailleurs (comme le grand terrain). Normales lissées d'après les voisins, sans
   enjamber un trou ; en quatre blocs (un appel de dessin chacun), élagués hors champ. */
function terrainEst(scene) {
  const E = EST, L = E.nx + 1, H = E.H, xs = E.xs, zs = E.zs;
  const trou = (a, b) => a < 0 || b < 0 || a >= E.nx || b >= E.nz || E.trou[b * E.nx + a];
  // la normale d'un sommet : ses voisins à gauche, à droite, devant, derrière, s'ils ne sont pas de l'autre côté d'un trou
  const NG = new Float32Array(L * (E.nz + 1) * 3);
  for (let b = 0; b <= E.nz; b++) for (let a = 0; a <= E.nx; a++) {
    const h = H[b * L + a];
    const g = a > 0 && !(trou(a - 1, b - 1) && trou(a - 1, b)), d = a < E.nx && !(trou(a, b - 1) && trou(a, b));
    const hh = b > 0 && !(trou(a - 1, b - 1) && trou(a, b - 1)), bb = b < E.nz && !(trou(a - 1, b) && trou(a, b));
    const x0 = g ? xs[a - 1] : xs[a], x1 = d ? xs[a + 1] : xs[a], z0 = hh ? zs[b - 1] : zs[b], z1 = bb ? zs[b + 1] : zs[b];
    const hx0 = g ? H[b * L + a - 1] : h, hx1 = d ? H[b * L + a + 1] : h, hz0 = hh ? H[(b - 1) * L + a] : h, hz1 = bb ? H[(b + 1) * L + a] : h;
    const nx = x1 > x0 ? (hx0 - hx1) / (x1 - x0) : 0, nz = z1 > z0 ? (hz0 - hz1) / (z1 - z0) : 0, l = Math.hypot(nx, 1, nz), k = (b * L + a) * 3;
    NG[k] = nx / l; NG[k + 1] = 1 / l; NG[k + 2] = nz / l;
  }
  const herbe = new THREE.Color('#87994c'), champs = ['#c9b46a', '#93a84e', '#d8a83c', '#b86b32', '#7d9146', '#8a6a48', '#56713d', '#a9a24f'].map(h => new THREE.Color(h)), c = new THREE.Color();
  // (un pré : à moins de 200 m du centre, dans la zone d'activités, près de la route ou des têtes)
  const pre = (x, z) => Math.hypot(x, z) < 200 || dansZA(x, z, 6) || dansAbords(x, z);
  const BA = Math.ceil(E.nx / 2), BB = Math.ceil(E.nz / 2);
  for (let b0 = 0; b0 < E.nz; b0 += BB) for (let a0 = 0; a0 < E.nx; a0 += BA) {
    const a1 = Math.min(E.nx, a0 + BA), b1 = Math.min(E.nz, b0 + BB), pos = [], nor = [], cols = [], types = [];
    const sommet = (a, b) => { const j = (b * L + a) * 3; pos.push(xs[a], H[b * L + a] - 0.02, zs[b]); nor.push(NG[j], NG[j + 1], NG[j + 2]); };
    for (let b = b0; b < b1; b++) for (let a = a0; a < a1; a++) {
      if (E.trou[b * E.nx + a]) continue;
      for (let t = 0; t < 2; t++) {
        const k0 = pos.length;
        if (t === 0) { sommet(a, b); sommet(a, b + 1); sommet(a + 1, b); } else { sommet(a, b + 1); sommet(a + 1, b + 1); sommet(a + 1, b); }
        const x = (xs[a] + xs[a + 1]) / 2, z = (zs[b] + zs[b + 1]) / 2, p = pre(x, z); // (la maille entière : des bords en escalier, pas en dents de scie)
        if (p) c.copy(herbe); else c.copy(champs[Math.floor(hache(Math.floor(x / 55) + 7, Math.floor(z / 48) - 3) * champs.length)]);
        for (let q = 0; q < 3; q++) { cols.push(c.r, c.g, c.b); types.push(p ? T.herbe : T.champ); }
      }
    }
    if (!pos.length) continue;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    g.setAttribute('aMat', new THREE.Float32BufferAttribute(types, 1));
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, MAT_SOL);
    m.receiveShadow = true; m.renderOrder = 4; m.name = 'terrain'; m.matrixAutoUpdate = false;
    scene.add(m);
  }
}
// les abords de la route à l'air libre et des têtes : un pré (les talus, les déblais), pas un champ ; au-dessus du tunnel,
// les champs du plateau, comme avant. Des rectangles dans les axes (maille par maille : des bords droits)
function dansAbords(x, z) {
  if (x > 250 && x < 285 && z > -140 && z < -95) return true; // (la tête ouest)
  if (x > 295 && x < 337 && z > -36 && z < 16) return true; // (la tête sud, le carrefour)
  return x < 259 && Math.abs(z - (x < 120 ? G.zP : x > 175 ? G.zN : G.zP + (G.zN - G.zP) * lisse((x - 120) / 55))) < 12;
}

/* ---------------------------------------------------------------- ce qui vit
   La caméra sous la voûte (toit, dans lieux.toits : camera.js), l'intérieur dessiné de près, l'écho du moteur et les phares
   du véhicule conduit sous la voûte (main.js les lit : dedans, k). */
export class Tunnel {
  constructor(t) { this.t = t; this.k = 0; this.dedans = false; this.nuit = -1; }
  // ego : le joueur ou son véhicule ; cam : la position de la caméra
  maj(dt, ego, cam) {
    const t = this.t;
    if (!t) return;
    // (k : de 0, à 6 m devant une tête, à 1, 2 m sous la voûte ; sur la colline au-dessus, rien)
    const A = axeTunnel(ego.x, ego.z), prof = Math.abs(A.v) < G.demi + 0.5 && ego.y < 2 ? Math.min(A.s + 6, G.L + 6 - A.s) : 0;
    this.dedans = A.s > 0 && A.s < G.L && Math.abs(A.v) < G.demi && ego.y < 2;
    const k = prof > 0 ? lisse(prof / 8) : 0;
    this.k += (k - this.k) * Math.min(1, dt * 3);
    // l'intérieur : le tiers du milieu ne se voit pas du dehors (le virage le cache), seulement de près ; les deux autres,
    // par les têtes, jusqu'à la brume
    for (let i = 0; i < t.interieur.length; i++) { const m = t.interieur[i], c = m.geometry.boundingSphere.center, vu = Math.hypot(c.x - cam.x, c.z - cam.z) - m.geometry.boundingSphere.radius < (i === 1 ? 70 : 230); if (m.visible !== vu) m.visible = vu; }
    // la nuit, les têtes éclairées
    const n = UNI.uNuit.value;
    if (n !== this.nuit) { this.nuit = n; t.lumieres.visible = n > 0.02; t.lumieres.material.opacity = 0.8 * lisse(n); }
  }
}
