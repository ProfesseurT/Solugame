// La taille de la vigne, une activité libre (Teddy, 24/12/2026 : le jeu se passe en décembre, et en décembre le vigneron
// taille). À pied dans un rang d'une parcelle du domaine, l'étiquette « Tailler » sur le cep devant soi ; le personnage
// sort son sécateur, la caméra se pose devant le cep, dessiné de près (la souche, la vieille baguette couchée sur le fil
// et ses sarments, les deux bois de l'année partis du courson de l'an passé) ; on touche le bois à couper. Taille Guyot
// simple : on enlève la vieille baguette, on garde un bois entier (la baguette) et l'on coupe l'autre à deux yeux (le
// courson). Le jeu juge avec bienveillance, puis on passe tout seul au cep suivant ; au bout de quelques ceps réussis,
// « Finir le rang » : le personnage remonte le rang et taille sans s'arrêter.
// Dans le monde : un cep taillé perd ses sarments et montre sa baguette, son courson et ses bois tombés, sans rien
// dessiner de plus (l'état des six ceps d'une travée voyage dans sa couleur d'instance : monde.js tailler, modeles.js
// GLSL_TAILLE) ; une brouette à sarments brûle dans le rang où l'on taille (elle arrête le piéton, jamais un véhicule).
// Devant le cep, le personnage se penche (anim.js poseTaille), la main gauche tient le bois, le sécateur se ferme.
// Au doigt, à la souris, au clavier (les flèches, E, Échap), à la manette (le stick ou la croix, A, B).
// Rien n'est calculé quand on ne taille pas
// (chercher : six comparaisons hors des parcelles). L'activité ne touche ni l'argent, ni les étoiles, ni l'heure.
import * as THREE from 'three';
import { MAT, B, C, fusion } from './modeles.js';
import { versAngle, hasard, borne } from './outils.js';
import { son } from './audio.js';
import { TAILLE, TRAITEMENT } from './textes.js';
import { ORDRE } from './monde.js';

// les parcelles du domaine (leur place dans PARCELLES, monde.js ; celles du registre, textes.js) et leur nom
const DOMAINE = TRAITEMENT.parcelles.map(p => p.i), NOMS = Object.fromEntries(TRAITEMENT.parcelles.map(p => [p.i, p.nom]));
const TAILLE_FAIT = 3, EN_COURS = 1, PLEIN = 0xfff; // (deux bits par cep, six ceps par travée)
const PORTEE = 1.3;       // à quelle distance d'un cep l'étiquette paraît (m)
const RECUL = 0.7;        // où l'on se tient, à côté du rang (m de son axe)
const BONS_TRAIT = 5;     // ceps bien taillés avant de pouvoir finir un rang d'un trait
const QUOTA = 20;         // ceps à tailler dans un rang : au vingtième, le rang est fini pour le joueur, Marc termine le reste
const V_TRAIT = 4.2;      // l'allure, le rang fini d'un trait (m/s)
const ECORCE = 40;        // (modeles.js : le type de l'écorce)
// les yeux d'un bois de l'année, le long du bois (m depuis sa base), et où l'on coupe au-dessus de chacun ; puis le reste
const YEUX = [0.05, 0.13, 0.215, 0.305], AU_DESSUS = 0.022, HAUT = [0.44, 0.58, 0.74, 0.9, 1.04];
const COUPES = [0, ...YEUX.map(y => y + AU_DESSUS), ...HAUT]; // les anneaux d'un bois : 0 à ras, 1 à 4 au-dessus de l'œil, 5 à 9 plus haut
const COTES = 5, PAR_TRONCON = COTES * 12 + 9; // (indices par tronçon d'un bois : son tube en deux temps, jusqu'au nœud renflé puis jusqu'à la coupe, et l'œil qu'il porte)
const VISE = 0.12;        // le temps que met la main à venir au bois avant le coup de sécateur (s)
const LOIN_B = 9;         // au-delà (m le long du rang), ou dans un autre inter-rang : une autre brouette, la première s'éteint
// (linéaires) la coupe fraîche : le bois clair, son cœur ; une vieille plaie de taille : grise, son cœur fendu
const FRAIS = [0.92, 0.82, 0.5], MOELLE = [0.46, 0.33, 0.16], GRIS = [0.4, 0.36, 0.31], FENTE = [0.17, 0.14, 0.12];

/* ------------------------------------------------------------ géométries réécrites d'un cep à l'autre (aucune allocation) */
const va = new THREE.Vector3(), vb = new THREE.Vector3(), vc = new THREE.Vector3(), vt = new THREE.Vector3(), eul = new THREE.Euler();
class Tampon {
  constructor(nv, ni) {
    this.p = new Float32Array(nv * 3); this.n = new Float32Array(nv * 3); this.c = new Float32Array(nv * 3); this.m = new Float32Array(nv);
    this.i = new Uint16Array(ni); this.nv = 0; this.ni = 0;
    const g = this.g = new THREE.BufferGeometry();
    for (const [nom, a, k] of [['position', this.p, 3], ['normal', this.n, 3], ['color', this.c, 3], ['aMat', this.m, 1]]) { const at = new THREE.BufferAttribute(a, k); at.setUsage(THREE.DynamicDrawUsage); g.setAttribute(nom, at); }
    g.setIndex(new THREE.BufferAttribute(this.i, 1));
  }
  vider() { this.nv = 0; this.ni = 0; }
  fin() { const g = this.g; for (const k in g.attributes) g.attributes[k].needsUpdate = true; g.index.needsUpdate = true; g.setDrawRange(0, this.ni); }
  sommet(x, y, z, nx, ny, nz, c, m) { const k = this.nv++, o = k * 3; this.p[o] = x; this.p[o + 1] = y; this.p[o + 2] = z; this.n[o] = nx; this.n[o + 1] = ny; this.n[o + 2] = nz; this.c[o] = c[0]; this.c[o + 1] = c[1]; this.c[o + 2] = c[2]; this.m[k] = m; return k; }
  tri(a, b, c) { const I = this.i; I[this.ni++] = a; I[this.ni++] = b; I[this.ni++] = c; }
  // un anneau autour du point i de la ligne pts (x, y, z à plat), de rayon r ; rend son premier sommet
  anneau(pts, i, n, r, cotes, c, m) {
    const a = Math.max(0, i - 1) * 3, b = Math.min(n - 1, i + 1) * 3, o = i * 3;
    vt.set(pts[b] - pts[a], pts[b + 1] - pts[a + 1], pts[b + 2] - pts[a + 2]).normalize();
    return this.anneauEn(pts[o], pts[o + 1], pts[o + 2], r, cotes, c, m);
  }
  // un anneau autour de (x, y, z), d'axe vt (le vecteur partagé, déjà posé, unitaire)
  anneauEn(x, y, z, r, cotes, c, m) {
    if (Math.abs(vt.y) < 0.9) va.set(0, 1, 0); else va.set(1, 0, 0);
    vb.crossVectors(vt, va).normalize(); vc.crossVectors(vt, vb);
    const k0 = this.nv;
    for (let j = 0; j < cotes; j++) {
      const t = j / cotes * 6.2832, co = Math.cos(t), si = Math.sin(t), nx = vb.x * co + vc.x * si, ny = vb.y * co + vc.y * si, nz = vb.z * co + vc.z * si;
      this.sommet(x + nx * r, y + ny * r, z + nz * r, nx, ny, nz, c, m);
    }
    return k0;
  }
  // la tranche d'un bois coupé en (x, y, z), tournée vers vt (déjà posé) : son bord, son cœur un peu bombé
  bouchon(x, y, z, r, cotes, bord, coeur, m) {
    const k0 = this.anneauEn(x, y, z, r, cotes, bord, m), c = this.sommet(x + vt.x * r * 0.3, y + vt.y * r * 0.3, z + vt.z * r * 0.3, vt.x, vt.y, vt.z, coeur, m);
    for (let j = 0; j < cotes; j++) this.tri(k0 + j, k0 + (j + 1) % cotes, c);
  }
  // un tronçon entre deux anneaux
  troncon(k0, k1, cotes) { for (let j = 0; j < cotes; j++) { const a = k0 + j, b = k0 + (j + 1) % cotes, c = k1 + (j + 1) % cotes, d = k1 + j, I = this.i; I[this.ni++] = a; I[this.ni++] = b; I[this.ni++] = c; I[this.ni++] = a; I[this.ni++] = c; I[this.ni++] = d; } }
  // un tube le long de pts (n points), rayons r[i]
  tube(pts, n, r, cotes, c, m) { let k0 = this.anneau(pts, 0, n, r[0], cotes, c, m); for (let i = 1; i < n; i++) { const k1 = this.anneau(pts, i, n, r[i], cotes, c, m); this.troncon(k0, k1, cotes); k0 = k1; } }
  // un œil (un bourgeon) : une pyramide posée sur le nœud du bois en (x, y, z), pointée vers (dx, dz) et vers le haut ;
  // bien visible (c'est lui qu'on compte) : sa base sombre, sa pointe plus claire
  oeil(x, y, z, dx, dz, c, pointe) {
    const l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l, e = 0.013, I = this.i;
    const a = this.sommet(x - uz * e, y - 0.011, z + ux * e, ux, 0, uz, c, 0), b = this.sommet(x + uz * e, y - 0.011, z - ux * e, ux, 0, uz, c, 0);
    const d = this.sommet(x, y + 0.022, z, ux, 0, uz, c, 0), s = this.sommet(x + ux * 0.03, y + 0.015, z + uz * 0.03, ux, 0, uz, pointe, 0);
    I[this.ni++] = a; I[this.ni++] = b; I[this.ni++] = s; I[this.ni++] = b; I[this.ni++] = d; I[this.ni++] = s; I[this.ni++] = d; I[this.ni++] = a; I[this.ni++] = s;
  }
}
// une seconde géométrie sur les mêmes tampons (le haut d'un bois coupé, qui tombe : une autre plage d'indices)
function jumelle(g) { const h = new THREE.BufferGeometry(); for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); h.setIndex(g.index); return h; }

/* ------------------------------------------------------------ le cep dessiné de près
   Dans son repère : le pied à l'origine, le rang le long de z, la vieille baguette couchée vers +z. Quatre morceaux : la
   souche (le tronc, la tête, le courson de l'an passé), la vieille baguette et ses sarments (elle tombe d'un bloc), et
   les deux bois de l'année partis du courson, A (le plus bas) et B, chacun coupé où l'on touche (le bas reste, le haut
   tombe). Créé au premier cep, réécrit à chaque cep (sa forme tirée de sa place), caché le reste du temps.
   Le détail (vu à un mètre, jamais dans les rangs lointains) : la souche noueuse et son écorce qui s'effiloche en
   lanières, les plaies de taille des années passées (des chicots gris sur la tête, des nœuds refermés sur le tronc), les
   vrilles sèches restées enroulées aux fils du palissage, les nœuds renflés des bois et leurs yeux, et la coupe fraîche,
   claire, là où le sécateur vient de passer (plaies : un petit maillage par coupe, caché jusque-là). */
class CepPres {
  constructor(scene) {
    const g = this.g = new THREE.Group(); g.visible = false; g.name = 'cep de près';
    const maille = geo => { const m = new THREE.Mesh(geo, MAT); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.matrixAutoUpdate = true; return m; };
    this.souche = new Tampon(560, 2800); g.add(maille(this.souche.g));
    this.axe = new Float32Array(30); this.ray = new Float32Array(10); this.cx = 0; this.cz = 0; this.cr = 0; // (l'axe du tronc, ses rayons ; centre(y))
    this.vr = new Float32Array(39); // (une vrille : sa ligne)
    this.vieille = new Tampon(8 * 5 + 6 * 7 * 4, 7 * 30 + 6 * 6 * 24); this.mV = maille(this.vieille.g); g.add(this.mV);
    this.bois = [0, 1].map(() => {
      const t = new Tampon(COTES + (COUPES.length - 1) * (2 * COTES + 4), (COUPES.length - 1) * PAR_TRONCON), bas = maille(t.g), haut = maille(jumelle(t.g));
      g.add(bas, haut);
      return { t, bas, haut, k: -1, pts: new Float32Array(COUPES.length * 3), ray: new Float32Array(COUPES.length), chute: 0, pivot: new THREE.Vector3() };
    });
    // la coupe fraîche : la tranche claire du bois qu'on vient de couper (la vieille baguette, A, B)
    this.plaies = [0, 1, 2].map(() => { const t = new Tampon(COTES + 1, COTES * 3), m = maille(t.g); m.castShadow = false; m.visible = false; g.add(m); return { t, m }; });
    this.ptsV = new Float32Array((8 + 6 * 7) * 3); this.nV = 0; // (la vieille baguette puis ses sarments : où on la touche)
    this.vCoupee = false; this.chuteV = 0; this.pivotV = new THREE.Vector3(0, 0.63, 0.045);
    this.x = 0; this.z = 0; this.sy = 1; this.sens = 1; this.cote = 1;
    scene.add(g);
  }
  // le cep en (x, z), sa vieille baguette vers sens (+1 : +z), haut de sy ; couleur : le bois de sa travée ; cote : de quel
  // côté du rang est la caméra (+1 : +x) ; graine : sa forme
  poser(x, z, sens, sy, couleur, cote, graine) {
    const r = hasard(graine), g = this.g;
    // (les couleurs, linéaires : le bois de l'année, fauve, tiré vers celui de la travée ; ses yeux, sombres ; le bois de
    // deux ans, gris brun ; l'écorce de la souche)
    const clair = [couleur[0] * 0.5 + 0.72, couleur[1] * 0.5 + 0.42, couleur[2] * 0.4 + 0.17], passe = [0.5, 0.42, 0.34]; // (plus clairs que nature : vus à contre-jour la moitié du temps ; passe : les sarments de la vieille baguette, ternes, qu'on enlève)
    const noeud = [0.13, 0.07, 0.04], vieux = [0.42, 0.36, 0.3], ecorce = [0.45, 0.365, 0.29];
    const pointe = [0.42, 0.2, 0.09], renfle = [clair[0] * 0.7, clair[1] * 0.66, clair[2] * 0.6], fibre = [0.5, 0.4, 0.3], sombre = [0.2, 0.155, 0.12], seche = [0.24, 0.15, 0.08];
    this.x = x; this.z = z; this.sy = sy; this.sens = sens; this.cote = cote;
    g.position.set(x, 0.03, z); g.rotation.y = sens > 0 ? 0 : Math.PI; g.scale.set(1, sy, 1); g.visible = true;
    // la souche : un tronc noueux, un peu penché, la tête renflée ; le courson de l'an passé, court, du côté opposé
    const S = this.souche, A = this.axe, R = this.ray; S.vider();
    {
      const YS = [0, 0.06, 0.15, 0.25, 0.35, 0.45, 0.53, 0.6, 0.64, 0.665], RS = [0.062, 0.05, 0.044, 0.04, 0.041, 0.04, 0.045, 0.056, 0.041, 0.009];
      let px = 0, pz = 0;
      for (let i = 0; i < 10; i++) {
        if (i && i < 6) { px += (r() - 0.5) * 0.024; pz += (r() - 0.5) * 0.016; } else if (i === 6) { px *= 0.5; pz = pz * 0.5 + 0.01; } else if (i > 6) { px = 0; pz = 0.021; } // (la tête revient sur le fil)
        A[i * 3] = px; A[i * 3 + 1] = YS[i]; A[i * 3 + 2] = pz; R[i] = RS[i] + (i > 1 && i < 6 ? (r() - 0.5) * 0.012 : 0);
      }
      S.tube(A, 10, R, 8, ecorce, ECORCE);
      // le courson de l'an passé, d'où partent les deux bois
      S.tube([0, 0.63, 0.0, 0, 0.685, -0.03, 0, 0.715, -0.042], 3, [0.02, 0.016, 0.013], 5, vieux, ECORCE);
      // l'écorce qui s'effiloche : des lanières plaquées au tronc, décollées par un bout (vues des deux côtés)
      for (let l = 0; l < 13; l++) {
        const a = r() * 6.2832, yb = 0.03 + r() * 0.4, L = 0.08 + r() * 0.15, dl = 0.005 + r() * 0.006, e = 0.008 + r() * 0.022, parHaut = r() < 0.65, c = l % 3 ? sombre : fibre, k = S.nv;
        for (let i = 0; i < 3; i++) {
          const u = i / 2, y = yb + L * u, an = a + u * 0.3; this.centre(y);
          const rr = this.cr + 0.002 + e * (parHaut ? u * u : (1 - u) * (1 - u)), ca = Math.cos(an), sa = Math.sin(an);
          S.sommet(this.cx + ca * rr - sa * dl, y, this.cz + sa * rr + ca * dl, ca, 0, sa, c, ECORCE); S.sommet(this.cx + ca * rr + sa * dl, y, this.cz + sa * rr - ca * dl, ca, 0, sa, c, ECORCE);
        }
        for (let i = 0; i < 2; i++) { const q = k + 2 * i; S.tri(q, q + 1, q + 3); S.tri(q, q + 3, q + 2); S.tri(q, q + 3, q + 1); S.tri(q, q + 2, q + 3); }
      }
      // les plaies de taille des années passées : des chicots gris sur la tête ; plus bas, des nœuds que l'écorce a refermés
      const chicot = (y, a, L, rr, monte, bord, coeur, m) => {
        this.centre(y);
        const dx = Math.cos(a), dz = Math.sin(a), l = Math.hypot(1, monte), x0 = this.cx + dx * this.cr * 0.5, z0 = this.cz + dz * this.cr * 0.5, d = this.cr * 0.5 + L;
        vt.set(dx / l, monte / l, dz / l);
        const k0 = S.anneauEn(x0, y, z0, rr * 1.2, 5, m ? ecorce : vieux, ECORCE), x1 = x0 + vt.x * d, y1 = y + vt.y * d, z1 = z0 + vt.z * d, k1 = S.anneauEn(x1, y1, z1, rr, 5, m ? ecorce : vieux, ECORCE);
        S.troncon(k0, k1, 5); S.bouchon(x1, y1, z1, rr * 0.94, 5, bord, coeur, m);
      };
      chicot(0.585 + r() * 0.03, 0.2 + r() * 0.5, 0.014 + r() * 0.012, 0.013, 0.5, GRIS, FENTE, 0);
      chicot(0.6 + r() * 0.03, 3.3 + r() * 0.5, 0.01 + r() * 0.014, 0.012, 0.7, GRIS, FENTE, 0);
      chicot(0.5 + r() * 0.05, 1.2 + r() * 0.8, 0.006, 0.011, 0.25, GRIS, FENTE, 0);
      chicot(0.2 + r() * 0.12, r() * 6.2832, 0.004, 0.021, 0.1, sombre, ecorce, ECORCE);
      chicot(0.36 + r() * 0.08, r() * 6.2832, 0.003, 0.017, 0.15, sombre, ecorce, ECORCE);
      // les vrilles sèches, restées enroulées aux fils du palissage (monde.js : à 0,62 et 1,15 m) : quelques tours serrés, un bout qui pend
      const T = this.vr, RV = [0.0022, 0.0022, 0.0022, 0.0021, 0.0021, 0.002, 0.002, 0.002, 0.0019, 0.0018, 0.0017, 0.0015, 0.0011];
      for (const [yf, z0] of [[1.15, -0.34 + r() * 0.16], [1.15, 0.08 + r() * 0.2], [0.62, -0.22 - r() * 0.2]]) {
        const yw = (yf - 0.03) / sy, cote1 = r() < 0.5 ? -1 : 1, tours = 1.7 + r() * 1.3, rr = 0.0075, af = tours * 6.2832;
        for (let i = 0; i < 13; i++) {
          const u = i / 12, o = i * 3;
          if (u <= 0.6) { const an = u / 0.6 * af; T[o] = Math.cos(an) * rr; T[o + 1] = yw + Math.sin(an) * rr; T[o + 2] = z0 + u * 0.075; }
          else { const t = (u - 0.6) / 0.4; T[o] = Math.cos(af) * rr + cote1 * 0.04 * t; T[o + 1] = yw + Math.sin(af) * rr - 0.06 * t * t + 0.012 * Math.sin(t * 5); T[o + 2] = z0 + 0.045 + 0.035 * t; }
        }
        S.tube(T, 13, RV, 3, seche, 0);
      }
    }
    S.fin();
    for (const P of this.plaies) P.m.visible = false;
    // la vieille baguette, pliée sur le fil, et ses sarments de l'année, dressés
    const V = this.vieille, P = this.ptsV; V.vider();
    const bg = [0, 0.63, 0.045, 0, 0.69, 0.1, 0, 0.705, 0.18, 0, 0.675, 0.3, 0, 0.645, 0.45, 0, 0.632, 0.6, 0, 0.63, 0.75, 0, 0.636, 0.86];
    for (let i = 3; i < 24; i += 3) bg[i] = (r() - 0.5) * 0.02;
    V.tube(bg, 8, [0.015, 0.014, 0.013, 0.012, 0.011, 0.011, 0.01, 0.008], 5, vieux, ECORCE);
    P.set(bg, 0); let np = 8;
    const ns = 4 + Math.floor(r() * 3), sar = new Array(21);
    for (let s = 0; s < ns; s++) {
      const zs = 0.17 + s * (0.66 / (ns - 1)) + (r() - 0.5) * 0.04, L = 0.78 + r() * 0.3, px = (r() - 0.5) * 0.16, pz = (r() - 0.5) * 0.14;
      // (sa base : sur la baguette, à cette hauteur)
      let yb = 0.63; for (let i = 0; i < 7; i++) if (zs >= bg[i * 3 + 2] && zs <= bg[i * 3 + 5]) { const u = (zs - bg[i * 3 + 2]) / (bg[i * 3 + 5] - bg[i * 3 + 2]); yb = bg[i * 3 + 1] + (bg[i * 3 + 4] - bg[i * 3 + 1]) * u; }
      for (let i = 0; i < 7; i++) { const u = i / 6; sar[i * 3] = px * u * u + (i % 2 ? 0.007 : -0.007) * (i > 0 ? 1 : 0); sar[i * 3 + 1] = yb + L * u; sar[i * 3 + 2] = zs + pz * u + (i % 2 ? -0.006 : 0.006); }
      V.tube(sar, 7, [0.0085, 0.008, 0.0075, 0.007, 0.006, 0.005, 0.0035], 4, passe, 0);
      P.set(sar, np * 3); np += 7;
    }
    this.nV = np; V.fin();
    this.vCoupee = false; this.chuteV = 0; this.mV.visible = true; this.mV.position.set(0, 0, 0); this.mV.rotation.set(0, 0, 0);
    // les deux bois de l'année, partis du courson : A, le plus bas, s'écarte de la vieille baguette ; B, au bout
    for (let b = 0; b < 2; b++) {
      const O = this.bois[b], t = O.t, pts = O.pts, n = COUPES.length, cx = (b ? -1 : 1) * (0.05 + r() * 0.08), L = 0.92 + r() * 0.16;
      const x0 = 0, y0 = b ? 0.712 : 0.674, z0 = b ? -0.04 : -0.026, pz = b ? 0.2 + r() * 0.12 : -0.62 - r() * 0.2;
      let x = x0, y = y0, z = z0;
      for (let i = 0; i < n; i++) {
        if (i) { const ds = (COUPES[i] - COUPES[i - 1]) * (i > 4 ? L : 1), k = Math.max(0.12, 1 - COUPES[i] / 0.42), dx = cx * k, dz = pz * k, l = Math.hypot(dx, 1, dz); x += dx / l * ds; y += ds / l; z += dz / l * ds; }
        pts[i * 3] = x + (i % 2 ? 0.004 : -0.004) * (i ? 1 : 0); pts[i * 3 + 1] = y; pts[i * 3 + 2] = z;
      }
      t.vider();
      let k0 = t.anneau(pts, 0, n, 0.0105, COTES, clair, 0);
      O.ray[0] = 0.0105;
      for (let i = 1; i < n; i++) {
        // le nœud, renflé, juste sous la coupe ; l'œil qu'il porte, d'un côté puis de l'autre du bois (vers la caméra à moitié)
        const o = i * 3, p = o - 3, av = i % 2 ? 1 : -1, rr = 0.0098 - i * 0.0006, f = 1 - AU_DESSUS / ((COUPES[i] - COUPES[i - 1]) * (i > 4 ? L : 1));
        const xn = pts[p] + (pts[o] - pts[p]) * f, yn = pts[p + 1] + (pts[o + 1] - pts[p + 1]) * f, zn = pts[p + 2] + (pts[o + 2] - pts[p + 2]) * f;
        vt.set(pts[o] - pts[p], pts[o + 1] - pts[p + 1], pts[o + 2] - pts[p + 2]).normalize();
        const kn = t.anneauEn(xn, yn, zn, rr * 1.32, COTES, renfle, 0);
        t.troncon(k0, kn, COTES);
        const k1 = t.anneau(pts, i, n, rr, COTES, clair, 0);
        t.troncon(kn, k1, COTES); k0 = k1; O.ray[i] = rr;
        t.oeil(xn + cote * (sens > 0 ? 1 : -1) * 0.008, yn, zn + av * 0.01, cote * (sens > 0 ? 1 : -1) * 0.6, av, noeud, pointe);
      }
      t.fin();
      O.k = -1; O.chute = 0; O.bas.geometry.setDrawRange(0, t.ni); O.haut.visible = false; O.bas.visible = true;
    }
  }
  cacher() { this.g.visible = false; }
  // l'axe et le rayon du tronc à la hauteur y (dans cx, cz, cr)
  centre(y) {
    const A = this.axe, R = this.ray; let i = 0; while (i < 8 && A[(i + 1) * 3 + 1] < y) i++;
    const y0 = A[i * 3 + 1], u = borne((y - y0) / (A[i * 3 + 4] - y0), 0, 1);
    this.cx = A[i * 3] + (A[i * 3 + 3] - A[i * 3]) * u; this.cz = A[i * 3 + 2] + (A[i * 3 + 5] - A[i * 3 + 2]) * u; this.cr = R[i] + (R[i + 1] - R[i]) * u;
  }
  // la coupe fraîche i (0 : la vieille baguette, 1 : A, 2 : B) en (x, y, z), tournée vers vt (déjà posé)
  plaie(i, x, y, z, r) { const P = this.plaies[i], t = P.t; t.vider(); t.bouchon(x + vt.x * 0.0012, y + vt.y * 0.0012, z + vt.z * 0.0012, r, COTES, FRAIS, MOELLE, 0); t.fin(); P.m.visible = true; }
  // un point du repère du cep, dans le monde
  monde(x, y, z, v) { const s = this.sens > 0 ? 1 : -1; return v.set(this.x + s * x, 0.03 + y * this.sy, this.z + s * z); }
  // où l'on coupe le bois b à l'anneau k (monde)
  coupe(b, k, v) { const p = this.bois[b].pts, o = k * 3; return this.monde(p[o], p[o + 1], p[o + 2], v); }
  // où l'on coupe la vieille baguette : près de la tête
  coupeV(v) { return this.monde(this.ptsV[3], this.ptsV[4], this.ptsV[5], v); }
  // couper le bois b à l'anneau k : le bas reste, le haut tombe
  couper(b, k) {
    const O = this.bois[b];
    O.k = k; O.chute = 1e-4;
    O.bas.geometry.setDrawRange(0, k * PAR_TRONCON); O.bas.visible = k > 0;
    O.haut.geometry.setDrawRange(k * PAR_TRONCON, (COUPES.length - 1 - k) * PAR_TRONCON); O.haut.visible = true;
    O.pivot.set(O.pts[k * 3], O.pts[k * 3 + 1], O.pts[k * 3 + 2]);
    // la tranche claire de ce qui reste (coupé à ras : sur le courson de l'an passé)
    const p = O.pts, a = Math.max(0, k - 1) * 3, c = Math.min(COUPES.length - 1, k + 1) * 3;
    vt.set(p[c] - p[a], p[c + 1] - p[a + 1], p[c + 2] - p[a + 2]).normalize();
    this.plaie(b + 1, O.pivot.x, O.pivot.y, O.pivot.z, O.ray[k] * 1.4);
  }
  couperVieille() {
    this.vCoupee = true; this.chuteV = 1e-4;
    const P = this.ptsV; vt.set(P[3] - P[0], P[4] - P[1], P[5] - P[2]).normalize();
    this.plaie(0, P[0] + vt.x * 0.026, P[1] + vt.y * 0.026, P[2] + vt.z * 0.026, 0.0155); // (au ras de la tête)
  }
  // ce qui tombe : la chute d'un bois autour de sa coupe, qui bascule dans l'inter-rang d'en face et se couche au sol
  maj(dt) {
    const sg = this.cote * (this.sens > 0 ? 1 : -1);
    const tomber = (m, pivot, t, vite) => {
      const bas = Math.min(0.5 * 9.8 * t * t * vite, pivot.y * this.sy - 0.09) / this.sy, a = Math.min(1.5, (2.2 * t + 5 * t * t) * vite) * sg;
      eul.set(a * 0.18, 0, a); va.copy(pivot).applyEuler(eul);
      m.rotation.copy(eul); m.position.set(pivot.x - va.x - sg * Math.min(0.3, t * 0.5), pivot.y - va.y - bas, pivot.z - va.z);
    };
    for (const O of this.bois) if (O.chute > 0 && O.chute < 3) { O.chute += dt; tomber(O.haut, O.pivot, O.chute, 1); }
    if (this.chuteV > 0 && this.chuteV < 3) { this.chuteV += dt; tomber(this.mV, this.pivotV, this.chuteV, 0.8); }
  }
}

/* ------------------------------------------------------------ le sécateur, la brouette, les repères */
// Le sécateur, en deux pièces autour de son axe : la poignée du bas et le crochet (la contre-lame) ; la poignée du haut et
// la lame, qui pivotent (ouvert au repos, il se ferme d'un coup sec à chaque coupe : Taille.tenir)
function modeleSecateur() {
  const g = new THREE.Group(), piece = geo => { const m = new THREE.Mesh(geo, MAT); m.castShadow = false; m.matrixAutoUpdate = true; return m; };
  const fixe = piece(fusion([B(0.016, 0.017, 0.1, '#b3262b', 0, -0.012, -0.052), B(0.008, 0.012, 0.042, '#8d939c', -0.003, 0.011, 0.026), B(0.014, 0.014, 0.014, '#3b3d44', 0, 0, 0)]));
  const mobile = piece(fusion([B(0.016, 0.016, 0.1, '#9c1f25', 0, 0.013, -0.054), B(0.005, 0.024, 0.056, '#c9ced6', 0.004, -0.003, 0.031)]));
  g.add(fixe, mobile); g.matrixAutoUpdate = true; g.visible = false; g.name = 'sécateur';
  return { g, mobile };
}
// La brouette à sarments : un fût couché, ouvert, sur une roue et deux pieds, ses brancards ; des sarments qui dépassent ;
// le feu (un maillage à part, qui danse)
function modeleBrouette() {
  const g = new THREE.Group(), fer = '#4a4541', rouille = '#6b4a38', bois = '#8a6a4c';
  const corps = [C(0.34, 0.34, 0.95, 10, rouille, 0, 0.62, 0, 'z'), C(0.3, 0.3, 0.97, 10, '#2a2523', 0, 0.66, 0, 'z'), C(0.21, 0.21, 0.07, 12, '#2a2a2e', 0, 0.21, -0.62, 'x'), C(0.06, 0.06, 0.1, 6, fer, 0, 0.21, -0.62, 'x'),
    B(0.04, 0.44, 0.04, fer, -0.24, 0.22, 0.34), B(0.04, 0.44, 0.04, fer, 0.24, 0.22, 0.34), B(0.035, 0.035, 1.5, fer, -0.27, 0.42, 0.2), B(0.035, 0.035, 1.5, fer, 0.27, 0.42, 0.2)];
  const r = hasard(2412);
  for (let i = 0; i < 9; i++) { const s = B(0.014, 0.014, 0.7 + r() * 0.5, bois, 0, 0, 0); s.rotateX((r() - 0.5) * 0.5).rotateY((r() - 0.5) * 0.9); s.translate((r() - 0.5) * 0.3, 0.93 + r() * 0.1, (r() - 0.5) * 0.3); corps.push(s); }
  const m = new THREE.Mesh(fusion(corps), MAT); m.castShadow = true; m.receiveShadow = true; g.add(m);
  const feu = new THREE.Mesh(fusion([C(0, 0.13, 0.5, 5, '#ff9a2e', 0, 1.15, 0.05), C(0, 0.1, 0.38, 5, '#ffc24a', -0.13, 1.08, -0.18), C(0, 0.11, 0.42, 5, '#ff7a1e', 0.12, 1.1, 0.22), C(0, 0.07, 0.3, 4, '#ffe08a', 0.02, 1.05, 0.02)]),
    new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }));
  feu.name = 'feu de sarments'; g.add(feu);
  g.visible = false; g.name = 'brouette à sarments';
  // (la : posée dans un rang ; braise : on taille plus loin, elle s'éteint ; chaleur : son feu, de 1 à 0 ; boite : collisions.js)
  return { g, feu, la: false, braise: false, cache: false, chaleur: 1, jour: -1, boite: null, tFumee: 0 };
}
// un repère : un anneau plat tourné vers la caméra (où couper : la leçon, le clavier)
export function modeleRepere(couleur) {
  const p = [], n = 20;
  for (let i = 0; i < n; i++) { const a0 = i / n * 6.2832, a1 = (i + 1) / n * 6.2832; for (const [a, r] of [[a0, 0.75], [a0, 1], [a1, 1], [a0, 0.75], [a1, 1], [a1, 0.75]]) p.push(Math.cos(a) * r, Math.sin(a) * r, 0); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: couleur, depthTest: false, transparent: true, opacity: 0.95, fog: false }));
  m.renderOrder = 999; m.visible = false; m.frustumCulled = false;
  return m;
}

// La main du tailleur vue de près : un gant de cuir, un bout de manche, le sécateur ; la pointe des lames vers +z
function modeleBras() {
  const S = modeleSecateur(), g = S.g, gant = '#a9743c', ombre = '#8a5c2e', manche = '#3f5f74';
  const doigts = [0, 1, 2, 3].map(i => B(0.05, 0.02, 0.019, i % 2 ? gant : ombre, -0.004, -0.026, -0.026 - i * 0.021));
  const m = new THREE.Mesh(fusion([...doigts, B(0.036, 0.05, 0.088, gant, 0.028, 0.002, -0.062), B(0.024, 0.022, 0.06, ombre, 0.012, 0.03, -0.04),
    C(0.032, 0.038, 0.07, 8, gant, 0.02, -0.002, -0.14, 'z'), C(0.042, 0.046, 0.03, 8, ombre, 0.02, -0.002, -0.178, 'z'), C(0.043, 0.056, 0.4, 8, manche, 0.02, -0.002, -0.385, 'z')]), MAT);
  m.castShadow = false; m.receiveShadow = false; m.frustumCulled = false; g.add(m); g.name = 'main gantée';
  return { g, lame: S.mobile };
}
// Le voile derrière le cep : un pan vertical, de la couleur de la brume, qui naît au-dessus du sol (sa transparence par sommet)
function modeleVoile() {
  const g = new THREE.BufferGeometry(), p = [], c = [], Y = [0.05, 0.6, 1.2, 5], A = [0, 0.8, 1, 1];
  for (let i = 0; i < 4; i++) for (const z of [-9, 9]) { p.push(0, Y[i], z); c.push(1, 1, 1, A[i]); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 4));
  g.setIndex([0, 1, 3, 0, 3, 2, 2, 3, 5, 2, 5, 4, 4, 5, 7, 4, 7, 6]);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  m.renderOrder = ORDRE.vegetal - 0.5; m.visible = false; m.frustumCulled = false; m.name = 'voile de la taille'; // (avant les fils du palissage, qui restent nets)
  return m;
}
const BLANC = new THREE.Color(1, 1, 1);
// un ressort amorti : p va vers b en t secondes environ, v sa vitesse
function amortir(p, b, v, t, dt) {
  const w = 2 / t, x = w * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  for (const k of ['x', 'y', 'z']) { const d = p[k] - b[k], q = (v[k] + w * d) * dt; v[k] = (v[k] - w * q) * e; p[k] = b[k] + (d + q) * e; }
}

const P1 = new THREE.Vector3(), P2 = new THREE.Vector3(), PR = new THREE.Vector3(), QC = new THREE.Quaternion(), PC = new THREE.Vector3();
const CHAMP = new THREE.Frustum(), MC = new THREE.Matrix4(), BOULE = new THREE.Sphere();
// où vont les mains (repère du personnage : x à sa gauche, z devant lui) : debout, le sécateur tenu devant soi ; penché
// sur le cep, les deux mains près de sa tête
const REPOS = [-0.2, 1.0, 0.3, 0.2, 0.98, 0.24], REPOS_PENCHE = [-0.17, 0.8, 0.4, 0.19, 0.77, 0.38];

// Le rang que Marc a déjà taillé, dans la première parcelle : celui dont le palissage est à réparer (travaux.js). On palisse
// après la taille ; et les deux ne se mêlent plus : là, jamais « Tailler la vigne », et ce rang ne compte ni dans la parcelle,
// ni dans la partie enregistrée.
export const rangPalissage = (pi, q) => (pi === DOMAINE[0] ? Math.floor(q.n / 2) : -1);

export class Taille {
  // c : { jeu, hud, monde, gestes, col, ctrl, cam (camera.js), camera (three.js), scene, emettre (particules.js),
  //       libre() : rien d'autre en cours (ni téléphone, ni ordinateur), sol(x, z) (relief.js), ego() : où est le joueur ou son véhicule }
  constructor(c) {
    this.c = c;
    this.parc = {};            // les parcelles du domaine déjà rangées par rang (à la demande) : { v, q, rangs, faits, nom }
    this.ceps = 0; this.bons = 0; this.rangs = 0; this.parcelles = 0; // ce qu'on a taillé
    this.cep = null;           // le cep devant soi, qu'on peut tailler : this.vu, ou null
    this.vu = { pi: 0, r: 0, t: null, i: 0, x: 0, z: 0 };
    this.actif = false;        // le geste : 'approche', 'taille', 'verdict', 'trait'
    this.phase = ''; this.tPhase = 0;
    this.cible = { pi: 0, r: 0, t: null, i: 0, x: 0, z: 0 }; // le cep qu'on taille
    this.cote = 1; this.dir = 1; this.sens = 1; this.coupes = 0; this.lecon = false; this.fin = false;
    this.pres = null; this.secateur = null; this.lame = null; this.reperes = null;
    // la brouette à sarments où l'on taille (brouette), celle d'avant qui s'éteint (deux au plus : brouettes) ; où l'on
    // voudrait la prochaine, posée dès que personne ne regarde (voeu) ; celle d'une partie reprise (aRemettre)
    this.brouettes = []; this.brouette = null; this.voeu = null; this.lieuB = { x: 0, z: 0, cap: 0 }; this.aRemettre = null; this.nB = 0;
    // (penche : la pose du tailleur, anim.js poseTaille ; d, g : où vont la main droite, le sécateur, et la gauche)
    this.outil = { d: [0, 0, 0], g: [0, 0, 0], penche: 0 }; this.tMain = 0; this.main = new THREE.Vector3(); this.tient = new THREE.Vector3(); this.tSerre = 0;
    this.vise = { q: 0, k: 0, t: 0 }; // le bois visé (0 : la vieille baguette, 1 : A, 2 : B), à quel anneau ; ce qu'il reste avant le coup de sécateur
    this.sel = { b: 0, k: 2, clavier: false, kx: 0, ky: 0 }; // au clavier : le bois choisi (0 la vieille baguette, 1 A, 2 B, 3 « Finir le rang »), la hauteur
    this.etq = c.hud.action(TAILLE.etiquettes.tailler);       // « Tailler », sur le cep (main.js la place et la touche)
    this.etqFinir = c.hud.action(TAILLE.etiquettes.finir);    // « Finir le rang », pendant le geste
    this.etqVerdict = c.hud.etiquette('', 'bulle');
    this.nMarc = 0; this.tClac = 0; this.vueProche = false; this.tFeu = 0; this.succes = false;
    // Les ceps de près déjà prêts (reserve : celui qu'on taille, le suivant, et les derniers taillés, encore à l'image) :
    // { pr, P, t, i, x, z, e } ; dans le rang, leurs sarments sont cachés (EN_COURS), leur état à eux est dans e (etat).
    // aLiberer : le sécateur rangé, ils reprennent leur place dans le rang une fois la caméra repartie.
    this.reserve = []; this.aLiberer = false; this.vague = null;
    this.vP = new THREE.Vector3(); this.vR = new THREE.Vector3(); this.bras = null; this.voile = null; this.kVoile = 0; this.kBras = 0; this.cache = false;
    this.camP = new THREE.Vector3(); this.camQ = new THREE.Quaternion(); this.tRaccord = 0;
    this.lg = []; // (le rang qu'on taille : ses ceps dans l'ordre, { t, i, z })
    this.geste = (dt, t) => this.avancer(dt, t);
  }

  // (01/01/2027) où en est la taille du domaine, parcelle par parcelle : les rangs taillés sur ceux à tailler (le tableau du
  // chai : travaux.js ; la jauge du carnet : telephone.js) ; une parcelle jamais approchée est rangée à la demande (indexer)
  avancement() { return DOMAINE.map(pi => { const P = this.indexer(pi); return { nom: P.nom, faits: Math.min(P.faits, P.tot), tot: P.tot }; }); }

  /* ---------------------------------------------------------- les rangs */
  // la parcelle pi rangée par rang : chaque rang, ses travées du sud au nord ({ b : son bloc, k : sa place dans le bloc })
  indexer(pi) {
    let P = this.parc[pi];
    if (P) return P;
    const v = this.c.monde.vignes[pi], q = v.q, rangs = Array.from({ length: q.n }, () => []);
    for (const b of v.blocs) for (let k = 0; k < b.n; k++) {
      const o = k * 8, r = Math.round((b.t[o] - q.xr) / q.ecart);
      if (r >= 0 && r < q.n) rangs[r].push({ b, k, x: b.t[o], z0: b.t[o + 1] - b.t[o + 2] / 2, len: b.t[o + 2] });
    }
    for (const r of rangs) r.sort((a, b) => a.z0 - b.z0);
    const marc = rangPalissage(pi, q); P = this.parc[pi] = { v, q, rangs, faits: 0, nom: NOMS[pi], marc, tot: marc < 0 ? q.n : q.n - 1 }; // (tot : les rangs à tailler)
    if (marc >= 0) for (const t of rangs[marc]) this.c.monde.tailler(v, t.b, t.k, PLEIN);
    return P;
  }
  // l'état d'un cep : 0 à tailler, EN_COURS, TAILLE_FAIT (celui d'un cep montré de près est dans la réserve)
  palisse() { this.indexer(DOMAINE[0]); } // (travaux.js : le rang du palissage, taillé dès qu'on peut le voir)
  etat(t, i) { const e = (t.b.taille[t.k] >> (2 * i)) & 3; if (e !== EN_COURS) return e; const q = this.enReserve(t, i); return q ? q.e : 0; }
  enReserve(t, i) { for (const q of this.reserve) if (q.t === t && q.i === i) return q; return null; }
  poserEtat(P, t, i, e) { const q = this.enReserve(t, i); if (q) q.e = e; else this.ecrire(P, t, i, e); }
  ecrire(P, t, i, e) { const m = t.b.taille[t.k]; this.c.monde.tailler(P.v, t.b, t.k, (m & ~(3 << (2 * i))) | (e << (2 * i))); }
  rangFait(rang) { for (const t of rang) if (t.b.taille[t.k] !== PLEIN) for (let i = 0; i < 6; i++) if (this.etat(t, i) !== TAILLE_FAIT) return false; return rang.length > 0; }
  // combien de ceps de ce rang sont taillés ; ce qu'il en faut (QUOTA, ou le rang entier s'il est plus court)
  faitsDe(rang) { let n = 0; for (const t of rang) { if (t.b.taille[t.k] === PLEIN) n += 6; else if (t.b.taille[t.k]) for (let i = 0; i < 6; i++) if (this.etat(t, i) === TAILLE_FAIT) n++; } return n; }
  quota(rang) { return Math.min(QUOTA, rang.length * 6); }
  // les ceps d'un rang, du sud au nord (une liste réutilisée)
  lister(rang) { const l = this.lg; l.length = 0; for (const t of rang) for (let i = 0; i < 6; i++) l.push({ t, i, z: t.z0 + (i + 0.5) / 6 * t.len }); return l; }

  /* ---------------------------------------------------------- le cep devant soi */
  // libre : à pied, dehors, rien d'autre en cours. Hors des parcelles du domaine : six comparaisons, rien d'autre.
  chercher(libre) {
    this.cep = null;
    if (!libre || this.vague) return;
    const j = this.c.jeu.joueur, x = j.pos.x, z = j.pos.z, L = this.c.monde.lieux.parcelles;
    for (const pi of DOMAINE) {
      const q = L[pi];
      if (x < q.x0 - 0.6 || x > q.x1 + 0.6 || z < q.zr0 - 0.5 || z > q.zr1 + 0.5) continue;
      const P = this.indexer(pi), f = (x - q.xr) / q.ecart, r0 = Math.floor(f);
      let dm = PORTEE * PORTEE;
      for (let r = r0; r <= r0 + 1; r++) {
        if (r < 0 || r >= q.n) continue;
        const rx = q.xr + r * q.ecart, dx = rx - x;
        if (Math.abs(dx) > PORTEE) continue;
        // (un peu d'avance au rang qu'on regarde)
        const biais = Math.sin(j.h) * dx > 0 ? 0.85 : 1;
        for (const t of P.rangs[r]) {
          if (z < t.z0 - 1 || z > t.z0 + t.len + 1 || t.b.taille[t.k] === PLEIN) continue;
          for (let i = 0; i < 6; i++) {
            if (this.etat(t, i)) continue;
            const zc = t.z0 + (i + 0.5) / 6 * t.len, d = (dx * dx + (zc - z) * (zc - z)) * biais;
            if (d < dm) { dm = d; const V = this.vu; V.pi = pi; V.r = r; V.t = t; V.i = i; V.x = rx; V.z = zc; this.cep = V; }
          }
        }
      }
      return;
    }
  }

  /* ---------------------------------------------------------- le geste */
  // « Tailler » : le sécateur en main, on se place à côté du cep, la caméra se pose devant lui
  commencer() {
    const V = this.cep, j = this.c.jeu.joueur;
    if (!V || this.actif || this.c.gestes.actif) return false;
    this.liberer();
    Object.assign(this.cible, V);
    this.cote = j.pos.x >= V.x ? 1 : -1;
    this.dir = Math.cos(j.h) >= 0 ? 1 : -1; // (on remontera le rang du côté où l'on regarde)
    this.actif = true; this.fin = false; this.sel.clavier = false; this.vP.set(0, 0, 0); this.vR.set(0, 0, 0);
    this.equiper();
    this.c.ctrl.relacher?.();
    this.c.gestes.lancer([{ maj: this.geste }], () => this.ranger());
    this.versCep(true);
    return true;
  }
  // ce qu'il faut pour tailler, créé une fois : les ceps de près, le sécateur, la main gantée, les repères
  equiper() {
    const sc = this.c.scene, j = this.c.jeu.joueur;
    if (!this.secateur) {
      for (let i = 0; i < 4; i++) this.reserve.push({ pr: new CepPres(sc), P: null, t: null, i: 0, x: 0, z: 0, e: 0 });
      const S = modeleSecateur(); this.secateur = S.g; this.lame = S.mobile;
      this.reperes = [modeleRepere(0xffd166), modeleRepere(0xffd166), modeleRepere(0xffffff)]; for (const r of this.reperes) sc.add(r);
      this.bras = modeleBras(); sc.add(this.bras.g); this.voile = modeleVoile(); sc.add(this.voile);
    }
    if (this.secateur.parent !== j.m.groupe) j.m.groupe.add(this.secateur);
    this.secateur.visible = true;
    const O = this.outil; for (let i = 0; i < 3; i++) { O.d[i] = REPOS[i]; O.g[i] = REPOS[i + 3]; } O.penche = 0; this.tMain = 0; this.tSerre = 0; this.vise.t = 0; this.kBras = 0;
  }
  // Un cep montré de près, sa forme faite d'avance : le cep qu'on taille et son suivant, pour passer de l'un à l'autre sans
  // que rien paraisse à l'image. Il en faut quatre : les deux derniers taillés sont encore dans le cadre d'un écran large.
  preparer(P, t, i, x, z) {
    let q = this.enReserve(t, i);
    if (q) return q;
    q = this.reserve.find(r => !r.t);
    if (!q) { const V = this.cible; for (const r of this.reserve) if (r.pr !== this.pres && !(r.t === V.t && r.i === V.i) && (!q || Math.abs(r.z - V.z) > Math.abs(q.z - V.z))) q = r; this.rendre(q); }
    const o = t.k * 8, T = t.b.t;
    q.P = P; q.t = t; q.i = i; q.x = x; q.z = z; q.e = this.etat(t, i);
    this.ecrire(P, t, i, EN_COURS);
    q.pr.poser(x, z, this.sensDe(q), T[o + 3], [T[o + 5], T[o + 6], T[o + 7]], this.cote, Math.round(x * 31 + z * 517));
    return q;
  }
  // un cep de près reprend son allure dans le rang
  rendre(q) { if (!q.t) return; const { P, t, i, e } = q; q.t = null; q.pr.cacher(); this.ecrire(P, t, i, e === TAILLE_FAIT ? TAILLE_FAIT : 0); }
  liberer() { this.aLiberer = false; for (const q of this.reserve) this.rendre(q); }
  // le cep à tailler : prêt tout de suite, on peut le toucher pendant que la caméra glisse jusqu'à lui et qu'on y marche ;
  // loin : (le premier, ou un demi-tour dans le rang) on y va d'abord
  versCep(premier) {
    const V = this.cible, P = this.parc[V.pi], j = this.c.jeu.joueur;
    this.vise.t = 0; for (const r of this.reperes) r.visible = false;
    this.sens = this.sensDe(V);
    this.pres = this.preparer(P, V.t, V.i, V.x, V.z).pr;
    this.poserEtat(P, V.t, V.i, EN_COURS);
    this.compter();
    this.place(P1);
    if (premier || Math.hypot(P1.x - j.pos.x, P1.z - j.pos.z) > 2.4) { this.phase = 'approche'; this.tPhase = 0; } else this.presenter();
  }
  // de quel côté part la vieille baguette de ce cep (tiré de sa place)
  sensDe(V) { return hasard(Math.round(V.x * 131 + V.z * 977))() < 0.5 ? -1 : 1; }
  // où l'on se tient pour tailler le cep visé
  place(v) { const V = this.cible; return v.set(V.x + this.cote * RECUL, 0, V.z - this.sens * 0.46); }

  avancer(dt, t) {
    const c = this.c, j = c.jeu.joueur, ct = c.ctrl, V = this.cible;
    if (this.fin || !c.libre()) return true;
    this.montrerMoi(true);
    this.tPhase += dt;
    // la main au manche (au doigt, à la souris, au stick) : on range le sécateur ; au clavier, les flèches choisissent le bois
    const manche = Math.hypot(ct.jx, ct.jy) > 0.55;
    if (this.phase === 'trait') return this.trait(dt, t, manche || ct.kx || ct.ky);
    if (manche) return true;
    // on se place à côté du cep ; arrivé : immobile, tourné vers lui
    const p = this.place(P1), dx = p.x - j.pos.x, dz = p.z - j.pos.z, d = Math.hypot(dx, dz), approche = this.phase === 'approche', va = d > (approche ? 0.1 : 0.14) && this.tPhase < 7;
    if (va) j.update(dt, dx, dz, 1, false, c.col, t, Math.min(3.2, 0.5 + d * 2.4));
    else { j.h = versAngle(j.h, Math.atan2(V.x - j.pos.x, V.z + this.sens * 0.05 - j.pos.z), dt * 7); c.gestes.immobile(dt, t); }
    // (la caméra arrivée, on taille : sans attendre que le personnage ait fini ses derniers pas)
    if (approche) { this.mains(dt, j, false); if (!va || (d < 0.6 && this.tPhase > 0.5)) this.presenter(); return false; }
    for (const q of this.reserve) if (q.t) q.pr.maj(dt);
    // le bois visé : la main y est, le sécateur se ferme
    const W = this.vise;
    if (W.t > 0 && (W.t -= dt) <= 0 && this.phase === 'taille') this.trancher();
    this.mains(dt, j, !va);
    if (this.phase === 'taille') { this.clavier(); this.montrer(dt, t); }
    else if (this.phase === 'verdict' && this.tPhase > (this.lecon ? 1.6 : 0.7)) return this.suivant();
    return false;
  }
  // on peut couper ; les premiers ceps apprennent le geste ; le suivant du rang se prépare, hors du cadre
  presenter() {
    const V = this.cible, P = this.parc[V.pi], h = this.c.hud;
    this.phase = 'taille'; this.tPhase = 0; this.coupes = 0; this.vise.t = 0;
    this.lecon = this.ceps < TAILLE.lecon.length;
    if (this.lecon) { h.dire(TAILLE.lecon[this.ceps]); if (!this.ceps) h.dire([{ txt: h.tactile ? TAILLE.aide.doigt : this.c.ctrl.manette ? TAILLE.aide.manette : TAILLE.aide.clavier }]); }
    this.sel.b = 0; this.sel.k = 2;
    this.placerBrouette();
    const s = this.faitsDe(P.rangs[V.r]) + 1 < this.quota(P.rangs[V.r]) ? this.prochain(P, V.r, V.z) : null;
    if (s && Math.abs(s.z - V.z) < 4) this.preparer(P, s.t, s.i, V.x, s.z);
  }
  // le compteur, en haut de l'écran à la place de l'objectif (hud.js tache) : les ceps de ce rang, sur ceux qu'il faut
  compter() {
    const V = this.cible, rang = this.parc[V.pi].rangs[V.r], q = this.quota(rang), n = Math.min(q, this.faitsDe(rang));
    this.c.hud.tache(TAILLE.titre, TAILLE.compte(n, q), n / q);
  }
  // les repères : la leçon montre où couper ; au clavier, le bois choisi
  montrer(dt, t) {
    const R = this.reperes, pr = this.pres, cam = this.c.camera, bat = 1 + 0.18 * Math.sin(t * 6);
    const poser = (m, v, e) => { m.visible = true; m.position.copy(v); m.quaternion.copy(cam.quaternion); m.scale.setScalar(e); };
    R[0].visible = R[1].visible = R[2].visible = false;
    if (this.lecon) {
      if (!pr.vCoupee) poser(R[0], pr.coupeV(P1), 0.034 * bat);
      if (pr.bois[0].k < 0 && pr.bois[1].k < 0) poser(R[1], pr.coupe(0, 2, P1), 0.03 * bat);
    }
    const s = this.sel, voirFinir = this.bons >= BONS_TRAIT && this.phase === 'taille';
    if (s.clavier && s.b < 3) poser(R[2], s.b === 0 ? pr.coupeV(P1) : pr.coupe(s.b - 1, s.k, P1), 0.026);
    if (!voirFinir) this.c.hud.placer(this.etqFinir, 0, 0, 0, false);
    if (voirFinir) this.etqFinir.el.classList.toggle('choisie', s.clavier && s.b === 3);
  }
  // au clavier, à la manette (le stick gauche ou la croix : controles.js les range dans kx, ky) : gauche et droite, le
  // bois ; haut et bas, la hauteur de la coupe ; E ou A coupe (agir), Échap ou B range. Le stick compte une fois poussé
  // franchement, et dans sa direction principale seulement (en biais, il ne change pas de bois en changeant de hauteur)
  clavier() {
    const ct = this.c.ctrl, s = this.sel, ax = Math.abs(ct.kx), ay = Math.abs(ct.ky), pr = this.pres;
    const kx = ax > 0.5 && ax >= ay ? Math.sign(ct.kx) : 0, ky = ay > 0.5 && ay > ax ? Math.sign(ct.ky) : 0;
    if (kx && kx !== s.kx) {
      s.clavier = true;
      const libre = b => b === 0 ? !pr.vCoupee : b === 3 ? this.bons >= BONS_TRAIT : pr.bois[b - 1].k !== 0;
      for (let n = 0; n < 4; n++) { s.b = (s.b + kx + 4) % 4; if (libre(s.b)) break; }
    }
    if (ky && ky !== s.ky) { s.clavier = true; s.k = borne(s.k - ky, 0, 4); }
    s.kx = kx; s.ky = ky;
  }
  // E, pendant le geste : couper le bois choisi
  agir() {
    if (this.phase !== 'taille') return;
    const s = this.sel;
    if (!s.clavier) { s.clavier = true; return; } // (la première fois : le repère paraît)
    if (s.b === 3) this.finirRang(); else if (s.b === 0) this.couperVieille(); else this.couper(s.b - 1, s.k);
  }
  // un toucher court, pendant le geste : « Finir le rang », ou le bois le plus proche du doigt
  toucher(tp, w, h) {
    if (this.phase !== 'taille') return;
    const cam = this.c.camera, pr = this.pres, e = this.etqFinir.el;
    if (!e.hidden) { const r = e.getBoundingClientRect(); if (tp.x > r.left - 12 && tp.x < r.right + 12 && tp.y > r.top - 12 && tp.y < r.bottom + 12) { this.finirRang(); return; } }
    this.sel.clavier = false;
    const tol = Math.max(30, Math.min(w, h) * 0.045);
    let dm = tol, quoi = -1, ou = 0;
    // la distance du doigt au segment ab (écran) ; rend aussi où le long du segment (u)
    const seg = (ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1, u = borne(((tp.x - ax) * dx + (tp.y - ay) * dy) / l, 0, 1); seg.u = u; return Math.hypot(tp.x - ax - dx * u, tp.y - ay - dy * u); };
    const ecran = v => { v.project(cam); v.x = (v.x + 1) / 2 * w; v.y = (1 - v.y) / 2 * h; return v; };
    for (let b = 0; b < 2; b++) {
      const O = pr.bois[b], n = O.k < 0 ? COUPES.length : O.k + 1; // (coupé : seul le bas se touche encore)
      if (O.k === 0) continue;
      ecran(pr.coupe(b, 0, P1));
      for (let i = 1; i < n; i++) {
        ecran(pr.coupe(b, i, P2));
        const d = seg(P1.x, P1.y, P2.x, P2.y);
        if (d < dm) { dm = d; quoi = b + 1; ou = i - 1 + seg.u; }
        P1.copy(P2);
      }
    }
    if (!pr.vCoupee) {
      const p = pr.ptsV;
      // (la vieille baguette, 8 points, puis ses sarments, 7 points chacun)
      for (let i = 0; i < pr.nV - 1; i++) {
        if (i === 7 || (i > 7 && (i - 8) % 7 === 6)) continue;
        ecran(pr.monde(p[i * 3], p[i * 3 + 1], p[i * 3 + 2], P1)); ecran(pr.monde(p[i * 3 + 3], p[i * 3 + 4], p[i * 3 + 5], P2));
        const d = seg(P1.x, P1.y, P2.x, P2.y) + 6; // (à égalité, plutôt un bois du courson)
        if (d < dm) { dm = d; quoi = 0; }
      }
    }
    if (quoi === 0) this.couperVieille();
    else if (quoi > 0) {
      // l'anneau le plus proche du doigt : à ras tout en bas, au-dessus d'un œil, ou plus haut (le bois reste long)
      const i0 = Math.floor(ou), u = ou - i0, s = COUPES[i0] + (COUPES[Math.min(COUPES.length - 1, i0 + 1)] - COUPES[i0]) * u;
      let k = 0; for (let i = 1; i < COUPES.length; i++) if (Math.abs(COUPES[i] - s) < Math.abs(COUPES[k] - s)) k = i;
      this.couper(quoi - 1, k);
    }
  }
  // Viser un bois (q : 0 la vieille baguette, 1 A, 2 B ; à l'anneau k) : la main droite y porte le sécateur, la gauche
  // tient le bois un peu plus haut ; le coup de sécateur part VISE secondes plus tard (trancher). Un bois déjà coupé ne se
  // recoupe que plus bas ; un seul geste à la fois.
  viser(q, k) {
    const pr = this.pres, W = this.vise;
    if (this.phase !== 'taille' || W.t > 0) return false;
    if (q === 0) { if (pr.vCoupee) return false; pr.coupeV(this.main); const P = pr.ptsV; pr.monde(P[9], P[10], P[11], this.tient); }
    else {
      const O = pr.bois[q - 1];
      if (O.k >= 0 && k >= O.k) return false;
      pr.coupe(q - 1, k, this.main); pr.coupe(q - 1, Math.min(O.k >= 0 ? O.k : COUPES.length - 1, k + 2), this.tient);
    }
    W.q = q; W.k = k; W.t = VISE; this.tMain = VISE + 0.34;
    return true;
  }
  // le coup de sécateur : le bois cède, quelques éclats ; le cep est peut-être fini
  trancher() {
    const pr = this.pres, W = this.vise, m = this.main;
    W.t = 0;
    son.jouer('secateur'); this.coupes++; this.tSerre = 0.3;
    if (W.q === 0) { pr.couperVieille(); if (this.sel.b === 0) this.sel.b = 1; } else pr.couper(W.q - 1, W.k);
    for (let i = 0; i < 2; i++) this.c.emettre(m.x, m.y, m.z, (Math.random() - 0.5) * 0.7, 0.5 + Math.random() * 0.5, (Math.random() - 0.5) * 0.7, 0.45, 0xd9c08a, 0.25, 9.8, 0.03);
    this.juger();
  }
  couperVieille() { return this.viser(0, 0); }
  // couper le bois b (0 : A, 1 : B) à l'anneau k
  couper(b, k) { return this.viser(b + 1, k); }
  // Le cep est-il fini ? La vieille baguette enlevée et l'un des deux bois coupé court, ou les deux bois coupés. Le
  // verdict, bienveillant : bien (une baguette entière, un courson à deux yeux), courson trop court (un œil), trop long
  // (trois ou quatre), pas de courson (coupé à ras), plus de baguette (les deux bois coupés).
  juger() {
    const pr = this.pres, a = pr.bois[0].k, b = pr.bois[1].k, court = k => k >= 0 && k < 5, ca = court(a), cb = court(b);
    if (!((pr.vCoupee && (ca || cb)) || (ca && cb))) return;
    const k = ca ? a : b;
    const v = ca && cb ? 'rien' : k === 0 ? 'sans' : k === 1 ? 'court' : k === 2 ? 'bien' : 'long';
    this.conclure(v);
  }
  conclure(v) {
    const V = this.cible, P = this.parc[V.pi], h = this.c.hud;
    this.phase = 'verdict'; this.tPhase = 0;
    for (const r of this.reperes) r.visible = false;
    h.placer(this.etqFinir, 0, 0, 0, false);
    this.ceps++;
    if (v === 'bien') {
      this.bons++;
      if (!this.succes) { this.succes = true; this.signaler('taille-cep'); }
      if (this.bons === BONS_TRAIT) h.dire([TAILLE.debloque]);
    } else if (TAILLE.conseils[v]) h.dire([{ txt: TAILLE.conseils[v] }]);
    h.bulle(this.etqVerdict, TAILLE.verdicts[v], this.lecon ? 1.6 : 0.9); h.placer(this.etqVerdict, V.x, 1.13, V.z + this.sens * 0.1, true);
    son.jouer(v === 'bien' ? 'notif' : 'tap');
    this.poserEtat(P, V.t, V.i, TAILLE_FAIT);
    this.compter();
    // une phrase de Marc, de temps en temps (jamais par-dessus une autre)
    if (!this.lecon && v === 'bien' && this.ceps % 7 === 3 && !h.parle) h.dire([TAILLE.marc[this.nMarc++ % TAILLE.marc.length]]);
  }
  signaler(nom) { try { window.dispatchEvent(new CustomEvent('tg-succes', { detail: nom })); } catch (_) { /* (hors d'un navigateur) */ } }
  // le cep fini : on passe au suivant ; au vingtième, le rang est fini
  suivant() {
    const V = this.cible, P = this.parc[V.pi], rang = P.rangs[V.r];
    this.c.hud.placer(this.etqVerdict, 0, 0, 0, false);
    if (this.faitsDe(rang) >= this.quota(rang)) return this.finDeRang(P, V.r);
    const s = this.prochain(P, V.r, V.z);
    if (!s) return true;
    V.t = s.t; V.i = s.i; V.z = s.z;
    this.versCep(false);
    return false;
  }
  // le prochain cep à tailler du rang, du côté où l'on va ; sinon de l'autre (on fait demi-tour)
  prochain(P, r, z) {
    const l = this.lister(P.rangs[r]);
    for (let passe = 0; passe < 2; passe++) {
      let m = null;
      for (const e of l) if (!this.etat(e.t, e.i) && (e.z - z) * this.dir > 0.01 && (!m || Math.abs(e.z - z) < Math.abs(m.z - z))) m = e;
      if (m) return m;
      this.dir = -this.dir;
    }
    return null;
  }
  // un rang fini (ses vingt ceps, ou tous) : Marc taille ce qui reste, de proche en proche (maj : vague) ; la bannière, le
  // succès ; la parcelle finie
  finDeRang(P, r) {
    const rang = P.rangs[r];
    if (this.faitsDe(rang) < this.quota(rang)) return false;
    if (!this.rangFait(rang)) this.vague = { P, rang, z: this.cible.z, d: 0 };
    // (un rang ne se compte qu'une fois : le dernier cep posé par `suivant`, puis le sécateur rangé, l'annonçaient deux fois)
    if (!P.annonces) P.annonces = new Set();
    if (P.annonces.has(r)) return true;
    P.annonces.add(r);
    const h = this.c.hud;
    P.faits++; this.rangs++;
    this.signaler('taille-rang');
    son.jouer('signe');
    if (P.faits >= P.tot) { this.parcelles++; this.signaler('taille-parcelle'); h.banniere(TAILLE.bannieres.parcelle, TAILLE.parcelleFinie(P.nom), 6); h.dire([TAILLE.finParcelle]); }
    else h.banniere(TAILLE.bannieres.rang, TAILLE.rangFini(P.nom, P.faits, P.tot, !!this.vague), 4.5);
    return true;
  }

  // Marc finit le rang : les ceps restants, en s'éloignant de celui qu'on vient de tailler (dt nul : d'un coup)
  avancerVague(dt) {
    const W = this.vague; W.d = dt ? W.d + dt * 26 : 1e9;
    let reste = false;
    for (const t of W.rang) {
      if (t.b.taille[t.k] === PLEIN) continue;
      for (let i = 0; i < 6; i++) if (this.etat(t, i) !== TAILLE_FAIT) { if (Math.abs(t.z0 + (i + 0.5) / 6 * t.len - W.z) < W.d) this.poserEtat(W.P, t, i, TAILLE_FAIT); else reste = true; }
    }
    if (!reste) this.vague = null;
  }

  /* ---------------------------------------------------------- finir le rang d'un trait */
  finirRang() {
    if (this.phase !== 'taille' || this.bons < BONS_TRAIT) return;
    const V = this.cible, P = this.parc[V.pi], h = this.c.hud;
    // (le cep en cours : taillé avec les autres)
    this.poserEtat(P, V.t, V.i, 0);
    this.liberer(); for (const r of this.reperes) r.visible = false;
    h.placer(this.etqFinir, 0, 0, 0, false); h.placer(this.etqVerdict, 0, 0, 0, false);
    this.phase = 'trait'; this.tPhase = 0; this.tClac = 0;
    this.camP.copy(this.c.camera.position); this.camQ.copy(this.c.camera.quaternion); this.tRaccord = 1; this.c.cam.pret = false;
  }
  // on remonte le rang au pas de course ; chaque cep dépassé est taillé ; au bout, demi-tour s'il en reste ; la main au
  // manche arrête
  trait(dt, t, arret) {
    const c = this.c, j = c.jeu.joueur, V = this.cible, P = this.parc[V.pi];
    if (arret && this.tPhase > 0.4) return true;
    const l = this.lister(P.rangs[V.r]), quota = this.quota(P.rangs[V.r]);
    let reste = null, n = this.faitsDe(P.rangs[V.r]);
    for (const e of l) {
      if (this.etat(e.t, e.i) === TAILLE_FAIT) continue;
      if (Math.abs(e.z - j.pos.z) < 0.55 && n < quota) {
        this.poserEtat(P, e.t, e.i, TAILLE_FAIT); this.ceps++; n++; this.compter();
        if (t - this.tClac > 0.09) { this.tClac = t; son.jouer('secateur'); }
        this.main.set(V.x, 0.75, e.z); this.tient.set(V.x, 0.95, e.z); this.tMain = 0.2; this.tSerre = 0.2;
        for (let k = 0; k < 3; k++) c.emettre(V.x + (Math.random() - 0.5) * 0.3, 0.8 + Math.random() * 0.7, e.z + (Math.random() - 0.5) * 0.4, -this.cote * (0.4 + Math.random()), 0.6, (Math.random() - 0.5), 0.9, 0x9a7450, 0.5, 9.8, 0.08);
        continue;
      }
      if ((e.z - j.pos.z) * this.dir > 0 && (!reste || Math.abs(e.z - j.pos.z) < Math.abs(reste.z - j.pos.z))) reste = e;
    }
    this.mains(dt, j, false);
    if (n >= quota) return this.finDeRang(P, V.r);
    if (!reste) {
      this.dir = -this.dir; // (il en reste derrière soi : demi-tour)
      if (!l.some(e => this.etat(e.t, e.i) !== TAILLE_FAIT)) return true;
      j.update(dt, 0, 0, 0, false, c.col, t);
      return false;
    }
    const dx = (V.x + this.cote * RECUL - j.pos.x) * 2, dz = this.dir;
    j.update(dt, dx, dz, 1, true, c.col, t, V_TRAIT);
    return this.tPhase > 240;
  }

  /* ---------------------------------------------------------- les mains, le sécateur */
  // Les mains, chaque image du geste. penche : devant le cep, la pose du tailleur (anim.js poseTaille : le buste penché,
  // les genoux fléchis). Un bois visé ou qu'on vient de couper (tMain) : la main droite y porte le sécateur, la gauche
  // tient le bois un peu plus haut, puis le lâche ; sinon les mains au repos. Elles glissent d'une place à l'autre.
  mains(dt, j, penche) {
    const O = this.outil, d = O.d, g = O.g, R = penche ? REPOS_PENCHE : REPOS, co = Math.cos(j.h), si = Math.sin(j.h);
    O.penche = penche ? 1 : this.phase === 'trait' ? 0.3 : 0;
    this.tMain -= dt; this.tSerre -= dt;
    let dx = R[0], dy = R[1], dz = R[2], gx = R[3], gy = R[4], gz = R[5];
    if (this.tMain > 0) {
      // (l'épaule, d'après la pose : plus bas et plus en avant quand on se penche ; au bout du bras, pas plus loin)
      const ey = penche ? 1.12 : 1.38, ez = penche ? 0.36 : 0.02, m = 0.6;
      const vers = (v, ex, lat, haut, recul) => {
        const wx = v.x - j.pos.x, wz = v.z - j.pos.z;
        let x = wx * co - wz * si + lat, y = v.y - j.pos.y + haut, z = wx * si + wz * co - recul;
        const l = Math.hypot(x - ex, y - ey, z - ez);
        if (l > m) { x = ex + (x - ex) * m / l; y = ey + (y - ey) * m / l; z = ez + (z - ez) * m / l; }
        P2.set(x, y, z);
      };
      // (le poignet en retrait de la coupe : le sécateur dépasse de la main)
      vers(this.main, -0.18, -0.015, 0.045, 0.1); dx = P2.x; dy = P2.y; dz = P2.z;
      if (this.tMain > 0.2) { vers(this.tient, 0.18, 0.03, 0.01, 0.05); gx = P2.x; gy = P2.y; gz = P2.z; }
    }
    const k = 1 - Math.exp(-dt * (this.tMain > 0 ? 26 : 9));
    d[0] += (dx - d[0]) * k; d[1] += (dy - d[1]) * k; d[2] += (dz - d[2]) * k; g[0] += (gx - g[0]) * k; g[1] += (gy - g[1]) * k; g[2] += (gz - g[2]) * k;
    j.outil = O; this.tenir(d, penche);
  }
  // le sécateur dans la main droite, pointé vers le bois (vers le bas quand on se penche) ; ouvert au repos, fermé d'un
  // coup sec à la coupe, puis rouvert par son ressort
  tenir(d, penche) {
    const s = this.secateur, a = penche ? 0.42 : -0.35, ca = Math.cos(a), sa = Math.sin(a), u = this.tSerre;
    s.position.set(d[0], d[1] - 0.025 - 0.085 * sa, d[2] + 0.085 * ca); s.rotation.set(a, 0, 0);
    this.lame.rotation.x = u > 0.2 ? 0 : u > 0 ? 0.3 * (1 - u / 0.2) : 0.3;
  }

  // le geste fini (le rang fini, la main au manche, Échap) : le sécateur rangé, la caméra revient
  ranger() {
    if (!this.actif) return;
    const c = this.c, h = c.hud, V = this.cible, P = this.parc[V.pi], j = c.jeu.joueur;
    // (un cep quitté en cours de route : entamé, il est fini à la va-vite ; intact, il retrouve ses sarments)
    if (this.phase === 'taille' || this.phase === 'verdict') {
      if (this.phase === 'taille' && this.coupes) this.ceps++;
      this.poserEtat(P, V.t, V.i, this.phase === 'verdict' || this.coupes ? TAILLE_FAIT : 0);
      this.finDeRang(P, V.r);
      this.camP.copy(c.camera.position); this.camQ.copy(c.camera.quaternion); this.tRaccord = 1; c.cam.pret = false;
    }
    else if (this.phase === 'approche') { this.poserEtat(P, V.t, V.i, 0); this.camP.copy(c.camera.position); this.camQ.copy(c.camera.quaternion); this.tRaccord = 1; c.cam.pret = false; }
    this.actif = false; this.phase = ''; this.aLiberer = true; this.montrerMoi(true); // (les ceps de près : rendus au rang quand la caméra est repartie, raccord)
    for (const r of this.reperes) r.visible = false; this.secateur.visible = false;
    j.outil = null; this.vise.t = 0; this.outil.penche = 0;
    for (const e of [this.etqFinir, this.etqVerdict]) h.placer(e, 0, 0, 0, false);
    h.tache(null);
  }
  // l'appareil photo sorti (main.js) : pas de repère doré sur la photo (montrer les remet à l'image suivante du jeu)
  // (et l'on s'y voit : le personnage devant son cep, à la place de la main gantée)
  sansReperes() { if (this.reperes) for (const r of this.reperes) r.visible = false; if (this.voile) this.voile.visible = false; if (this.actif) this.montrerMoi(true); }
  // (Échap, espace : main.js) la fin du geste à la prochaine image
  quitter() { this.fin = true; }

  /* ---------------------------------------------------------- la caméra */
  // Posée dans l'inter-rang, tout près du cep, presque de face : la tête du cep et ses bois remplissent le cadre, que l'écran
  // soit en hauteur ou en largeur. Rien devant : le personnage, qui se tient là, n'est pas dessiné, une main gantée vient
  // couper puis s'en va. Derrière, un voile de brume (voile) efface les rangs d'en face : les bois se détachent. Elle glisse
  // d'un cep à l'autre comme un ressort amorti (ni départ ni arrivée brusques). Rend faux quand elle ne mène pas (le rang fini
  // d'un trait : la caméra qui suit).
  camera(dt) {
    if (!this.actif || this.phase === 'trait' || this.phase === '') return false;
    const C = this.c.cam, cam = C.c, V = this.cible, th = Math.tan(cam.fov * Math.PI / 360), tl = th * cam.aspect;
    const d = borne(Math.max(0.92 / 2 / th, 0.68 / 2 / tl), 0.8, 1.35), k = this.phase === 'approche' ? 0.26 : 0.22;
    PC.set(V.x + this.cote * d, 1.02, V.z + this.sens * 0.34); PR.set(V.x, 0.88, V.z + this.sens * 0.1);
    if (!this.vueProche) { this.vueProche = true; C.pos.copy(cam.position); cam.getWorldDirection(P1); C.regard.copy(cam.position).addScaledVector(P1, 3); }
    if (C.pret) { amortir(C.pos, PC, this.vP, k, dt); amortir(C.regard, PR, this.vR, k, dt); } else { C.pos.copy(PC); C.regard.copy(PR); }
    cam.position.copy(C.pos); cam.lookAt(C.regard);
    if (Math.abs(cam.fov - C.fovBase) > 0.02) { cam.fov = C.fovBase; cam.updateProjectionMatrix(); }
    C.fovPose = cam.fov; C.fovPlus = 0; C.pret = true;
    const pres = Math.abs(cam.position.x - V.x) < d + 0.45 && Math.abs(cam.position.z - V.z) < 1.6;
    this.montrerMoi(!pres); this.poserVoile(dt, pres ? 1 : 0);
    if (pres) this.poserBras(dt, cam, d, th, tl);
    // (« Finir le rang » : en bas à gauche de l'écran, ni sur les bois, ni sur ce qui se dit)
    if (this.phase === 'taille' && this.bons >= BONS_TRAIT) { cam.updateMatrixWorld(); P1.set(cam.aspect < 0.8 ? -0.5 : -0.8, -0.84, 0.5).unproject(cam); this.c.hud.placer(this.etqFinir, P1.x, P1.y, P1.z, true); }
    return true;
  }
  // le personnage, ou (la caméra devant le cep) sa main seule
  montrerMoi(voir) { if (this.cache === !voir) return; this.cache = !voir; this.c.jeu.joueur.m.groupe.visible = voir; if (this.bras) this.bras.g.visible = !voir; }
  poserVoile(dt, but) {
    const v = this.voile, V = this.cible; if (!v) return;
    this.kVoile += borne(but - this.kVoile, -dt * 3, dt * 3); v.visible = this.kVoile > 0.01;
    if (!v.visible) return;
    v.position.set(V.x - this.cote * 1.3, 0, this.c.camera.position.z); v.updateMatrix();
    v.material.opacity = this.kVoile * 0.85; if (this.c.scene.fog) v.material.color.copy(this.c.scene.fog.color).lerp(BLANC, 0.12);
  }
  // la main gantée : au repos dans le coin du cadre, elle vient au bois visé et en repart
  poserBras(dt, cam, d, th, tl) {
    const b = this.bras, la = this.tMain > 0.12; this.kBras += ((la ? 1 : 0) - this.kBras) * (1 - Math.exp(-dt * (la ? 24 : 9)));
    const u = this.kBras, z = d * 0.72;
    P1.set(1, 0, 0).applyQuaternion(cam.quaternion); P2.set(0, 1, 0).applyQuaternion(cam.quaternion); cam.getWorldDirection(PC);
    // (d'où vient l'avant-bras : d'en bas à droite, un peu vers soi)
    PR.copy(PC).multiplyScalar(0.55).addScaledVector(P1, -0.5).addScaledVector(P2, 0.62).normalize();
    b.g.position.copy(cam.position).addScaledVector(PC, z).addScaledVector(P1, z * tl * 1.02).addScaledVector(P2, -z * th * 1.02).lerp(P1.copy(this.main).addScaledVector(PR, -0.045), u);
    b.g.lookAt(P1.copy(b.g.position).add(PR)); b.lame.rotation.x = this.lame.rotation.x;
  }
  // le geste fini, la caméra qui suit reprend sans à-coup : fondue depuis celle du cep (main.js, après la caméra)
  raccord(dt) {
    if (!this.actif && this.kVoile > 0) this.poserVoile(dt, 0);
    if (this.tRaccord <= 0) { if (!this.actif) { this.vueProche = false; if (this.aLiberer) this.liberer(); } return; }
    const cam = this.c.camera;
    this.tRaccord = Math.max(0, this.tRaccord - dt * 2.2);
    const u = this.tRaccord * this.tRaccord * (3 - 2 * this.tRaccord);
    PC.copy(cam.position); QC.copy(cam.quaternion);
    cam.position.lerpVectors(PC, this.camP, u); cam.quaternion.slerpQuaternions(QC, this.camQ, u);
  }

  /* ---------------------------------------------------------- la brouette à sarments
     Dans l'inter-rang où l'on taille, quelques pas derrière soi, rangée contre le rang d'en face : elle arrête le piéton
     (une boîte de collisions.js), qui passe à côté. Elle reste où on l'a allumée : quand on taille plus loin (LOIN_B) ou
     dans un autre rang, une autre est allumée là-bas et la première s'éteint doucement (deux au plus). Rien ne paraît ni
     ne disparaît sous les yeux du joueur : la nouvelle est posée quand personne ne regarde l'endroit (horsChamp), la
     vieille n'est reprise que hors de vue. Au volant, sa boîte est retirée aussitôt (elle n'arrête aucun véhicule : ni la
     mission 2 dans les rangs, ni la conduite assistée), et elle s'efface dès qu'on ne la regarde plus ; revenu à pied, elle
     revient de même. Éteinte le lendemain. Gardée dans la partie (instantane : f), remise à « Continuer ». */
  // ce point au sol est-il hors de ce que voit la caméra (ou assez loin pour que rien ne s'y remarque) ?
  horsChamp(x, z) {
    const cam = this.c.camera;
    if (Math.hypot(cam.position.x - x, cam.position.z - z) > 90) return true;
    cam.updateMatrixWorld(); // (sa matrice inverse : celle du dernier rendu, ou d'avant un saut de caméra)
    CHAMP.setFromProjectionMatrix(MC.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    BOULE.center.set(x, 0.9, z); BOULE.radius = 1.5;
    return !CHAMP.intersectsSphere(BOULE);
  }
  // où l'on voudrait la brouette pour le cep qu'on taille ; rien si celle qui brûle est assez près
  placerBrouette() {
    const V = this.cible, q = this.parc[V.pi].q, j = this.c.jeu.joueur, A = this.brouette;
    // (contre le rang d'en face ; au bord de la parcelle, près du rang qu'on taille)
    const x = borne(V.x + this.cote * (q.ecart - 0.74), q.x0 + 0.5, q.x1 - 0.5);
    if (A && A.la && !A.braise && Math.abs(A.g.position.x - x) < 0.1 && Math.abs(A.g.position.z - V.z) < LOIN_B) { this.voeu = null; return; }
    let z = borne(V.z - this.dir * 2.6, q.zr0 + 1, q.zr1 - 1);
    if (Math.abs(z - j.pos.z) < 1.7) z = borne(V.z + this.dir * 2.6, q.zr0 + 1, q.zr1 - 1); // (au bout du rang : de l'autre côté de soi)
    const L = this.voeu = this.lieuB; L.x = x; L.z = z; L.cap = this.dir > 0 ? Math.PI : 0;
  }
  // une brouette allumée en (x, z) ; celle d'avant s'éteint. Rend faux s'il faut attendre (les deux sont sous les yeux)
  allumer(x, z, cap) {
    const col = this.c.col, jeu = this.c.jeu, sol = this.c.sol;
    let B = this.brouettes.find(b => !b.la);
    if (!B && this.brouettes.length < 2) { B = modeleBrouette(); this.c.scene.add(B.g); this.brouettes.push(B); }
    if (!B) { B = this.brouettes.find(b => b !== this.brouette) || this.brouettes[0]; if (B.g.visible && !this.horsChamp(B.g.position.x, B.g.position.z)) return false; this.oter(B); }
    if (this.brouette && this.brouette !== B) this.brouette.braise = true;
    B.g.position.set(x, (sol ? sol(x, z) : 0) + 0.05, z); B.g.rotation.y = cap; B.g.visible = true; B.g.updateMatrix();
    B.la = true; B.braise = false; B.cache = false; B.chaleur = 1; B.jour = Math.floor(jeu.minutes / 1440);
    B.boite = col.boiteC(x, z, 0.56, 1.6);
    this.brouette = B; this.nB = this.brouettes.filter(b => b.la).length;
    return true;
  }
  oter(B) {
    B.g.visible = false; B.la = false;
    if (B.boite) { this.c.col.retirer(B.boite); B.boite = null; }
    if (this.brouette === B) this.brouette = null;
    this.nB = this.brouettes.filter(b => b.la).length;
  }
  // chaque image (main.js) : rien tant qu'il n'y a ni brouette ni voeu ; le feu danse, fume et crépite de près
  maj(dt, temps) {
    if (this.vague) this.avancerVague(dt);
    if (!this.nB && !this.voeu && !this.aRemettre) return;
    const jeu = this.c.jeu, cam = this.c.camera.position, jour = Math.floor(jeu.minutes / 1440), volant = jeu.auVolant && !this.actif, j = jeu.joueur, ego = this.c.ego ? this.c.ego() : j.pos;
    // (une partie reprise : la brouette d'hier ne brûle plus)
    if (this.aRemettre) { const f = this.aRemettre; this.aRemettre = null; if (f[3] === jour) this.allumer(f[0], f[1], f[2] ? Math.PI : 0); }
    const L = this.voeu;
    if (L && !volant && this.horsChamp(L.x, L.z) && this.allumer(L.x, L.z, L.cap)) this.voeu = null;
    for (const B of this.brouettes) {
      if (!B.la) continue;
      const g = B.g, x = g.position.x, z = g.position.z, d = Math.hypot(cam.x - x, cam.z - z);
      if (B.jour !== jour) { this.oter(B); continue; }
      if (volant) {
        if (B.boite) { this.c.col.retirer(B.boite); B.boite = null; }
        // (effacée dès qu'on ne la regarde plus ; ou d'un coup, le véhicule tout près : il ne la traverse pas)
        if (!B.cache && (Math.hypot(ego.x - x, ego.z - z) < 8 || this.horsChamp(x, z))) B.cache = true;
      } else {
        if (B.cache && this.horsChamp(x, z)) B.cache = false;
        // (sa boîte revient quand on n'est pas dedans)
        if (!B.cache && !B.boite && Math.hypot(j.pos.x - x, j.pos.z - z) > 1.5) B.boite = this.c.col.boiteC(x, z, 0.56, 1.6);
      }
      g.visible = !B.cache && d < 150; // (au-delà, la brume l'a prise)
      if (!g.visible || d > 90) continue;
      // celle qu'on a quittée s'éteint en une dizaine de secondes : plus de flamme, un filet de fumée
      B.chaleur = B.braise ? Math.max(0, B.chaleur - dt * 0.1) : 1;
      const c = B.chaleur, f = B.feu;
      f.visible = c > 0.04;
      if (f.visible) {
        f.scale.set((1 + 0.12 * Math.sin(temps * 9.1)) * (0.4 + 0.6 * c), (1 + 0.22 * Math.sin(temps * 13.3) + 0.12 * Math.sin(temps * 7.7)) * c, (1 + 0.12 * Math.sin(temps * 11.2)) * (0.4 + 0.6 * c));
        f.position.y = -(f.scale.y - 1) * 0.95;
      }
      if ((B.tFumee -= dt) <= 0) {
        B.tFumee = 0.16 + 0.5 * (1 - c);
        this.c.emettre(x + (Math.random() - 0.5) * 0.25, 1.55 - 0.4 * (1 - c), z + (Math.random() - 0.5) * 0.25, 0.35 + Math.random() * 0.2, 0.9 + Math.random() * 0.4, 0.1, 3.2, Math.random() < 0.5 ? 0xd9d6cf : 0xbfbcb6, 0.55 - 0.2 * (1 - c), -0.2);
      }
      if (d < 14 && c > 0.3 && (this.tFeu -= dt) <= 0) { this.tFeu = 0.35; son.feu((1 - d / 14) * 0.7 * c); }
    }
  }

  /* ---------------------------------------------------------- la sauvegarde (main.js : instantaneMonde, reprendreMonde) */
  // les ceps taillés, par parcelle et par rang : une lettre par travée (ses six ceps, un bit chacun) ; rien si rien
  instantane() {
    if (this.vague) this.avancerVague(0);
    if (!this.ceps) return undefined;
    const p = {};
    for (const pi in this.parc) {
      const P = this.parc[pi], R = {};
      P.rangs.forEach((rang, r) => {
        if (r === P.marc) return;
        let s = '';
        for (const t of rang) { let b = 0; for (let i = 0; i < 6; i++) if (this.etat(t, i) === TAILLE_FAIT) b |= 1 << i; s += String.fromCharCode(48 + b); }
        s = s.replace(/0+$/, '');
        if (s) R[r] = s;
      });
      if (Object.keys(R).length) p[pi] = R;
    }
    // (f : la brouette qui brûle : où, tournée vers le nord ou le sud, quel jour)
    const B = this.brouette, f = B && B.la && !B.braise ? [Math.round(B.g.position.x * 100) / 100, Math.round(B.g.position.z * 100) / 100, B.g.rotation.y ? 1 : 0, B.jour] : undefined;
    return { c: this.ceps, b: this.bons, p, f };
  }
  reprendre(d) {
    if (!d || typeof d !== 'object') return;
    this.ceps = Math.max(0, d.c | 0); this.bons = Math.max(0, d.b | 0); this.succes = this.bons > 0; this.rangs = 0; this.parcelles = 0;
    // (la brouette : seulement dans une parcelle du domaine, là où le jeu l'aurait posée ; allumée à la prochaine image)
    const f = d.f, L = this.c.monde.lieux.parcelles;
    if (Array.isArray(f) && f.length === 4 && f.every(Number.isFinite) && DOMAINE.some(pi => f[0] > L[pi].x0 && f[0] < L[pi].x1 && f[1] > L[pi].zr0 && f[1] < L[pi].zr1)) this.aRemettre = [f[0], f[1], f[2] ? 1 : 0, f[3]];
    for (const pi in d.p || {}) {
      if (!DOMAINE.includes(+pi)) continue;
      const P = this.indexer(+pi), R = d.p[pi];
      for (const r in R) {
        const rang = P.rangs[r], s = String(R[r]);
        if (!rang || +r === P.marc) continue;
        for (let k = 0; k < rang.length && k < s.length; k++) {
          const b = (s.charCodeAt(k) - 48) & 63, t = rang[k];
          let m = 0; for (let i = 0; i < 6; i++) if (b >> i & 1) m |= TAILLE_FAIT << (2 * i);
          if (m) this.c.monde.tailler(P.v, t.b, t.k, m);
        }
      }
      // (tout le tampon repart d'un coup, comme les travées traitées : monde.js retraiter)
      for (const b of P.v.blocs) { const ci = b.im.instanceColor; ci.clearUpdateRanges(); ci.needsUpdate = true; }
      { const cl = P.v.loin.instanceColor; cl.clearUpdateRanges(); cl.needsUpdate = true; }
      P.faits = P.rangs.filter((rang, r) => r !== P.marc && this.rangFait(rang)).length;
      this.rangs += P.faits; if (P.faits >= P.tot) this.parcelles++;
    }
  }
}
