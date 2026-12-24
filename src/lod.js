// Les niveaux de détail (Teddy, 28/11/2026 : « on repasse en mode détail, un rendu le plus fidèle, mais utilisable sur un
// navigateur »). Une seule règle pour tout le jeu : un détail n'est dessiné (ou animé) que là où il se voit.
//
// Ce qui se voit se compte en pixels, pas en mètres : un détail de taille t (mètres) à la distance d fait
// t * H / (2 d tan(fov / 2)) pixels de haut (H : la hauteur de l'image en pixels). En dessous d'un pixel et demi, il ne fait
// plus qu'un scintillement : le cacher ne se voit pas (pas de saut visible, sans fondu). Le seuil suit la résolution réelle
// de l'image (la résolution adaptative, l'écran du téléphone) et le palier (DETAIL : 1 au palier haut, moins en dessous :
// sur un petit appareil, le détail fin s'arrête plus près). Une marge (hystérésis, 12 %) évite qu'un détail clignote à la
// limite.
//
// Interface (import { lod } from './lod.js' ; main.js le met à jour une fois par image, avant les matrices et le dessin) :
//   lod.vu(x, y, z, r)        la sphère (centre, rayon) touche-t-elle le champ de la caméra (avec une marge de 2 m) ?
//   lod.pixels(t, x, y, z)    la taille à l'écran (pixels) d'un détail de t mètres en (x, y, z)
//   lod.portee(t, seuil)      jusqu'où (mètres) un détail de t mètres fait au moins seuil pixels (1,5 par défaut)
//   lod.pas(x, y, z, r, k)    l'animation d'un personnage ou d'un objet : à quelle cadence le mettre à jour. Rend 0 quand il
//                             n'est ni vu ni assez près pour son ombre (rien à faire : accumuler son temps), n (1 de près, 2
//                             à plus de 30 m, 3 à plus de 60 m) l'image où c'est son tour (le mettre à jour avec le temps
//                             accumulé), -1 les autres images ; k décale les objets entre eux (son numéro) pour étaler le
//                             travail. Exemple : const n = lod.pas(x, 1, z, 1.5, i); if (n > 0) { animer(dt + reste); reste = 0; }
//                             else reste += dt;
//   lod.ajouter(objet, o)     un objet de la scène (un détail, une pièce de décor, un maillage) dessiné seulement de près :
//                             o.taille (m, la taille de ce qu'il montre ; il est caché sous o.seuil pixels, 1,5 par défaut)
//                             ou o.portee (m, une distance fixe, multipliée par DETAIL) ; o.centre ({ x, y, z }, sinon sa
//                             position) ou o.boite (Box3 : la distance comptée jusqu'à la boîte, pour un maillage fusionné
//                             par quartier) ; o.niveaux : [objet proche, objet moyen, ...] dont un seul est montré à la fois
//                             (o.tailles : la taille de détail de chacun, du plus fin au plus grossier), le dernier jusqu'à
//                             la fin de la brume. Rend une poignée (retirer).
//   lod.retirer(poignee)
//   lod.horsVue(groupe)       un personnage (perso.js : GroupePerso) hors du champ et trop loin pour que son ombre se voie :
//                             main.js ne recalcule pas ses os (sa pose, elle, est toujours calculée : pieton.js, anim.js ;
//                             ne pas la sauter sans reposer d'un coup en revenant, les pieds sont ancrés d'une image à
//                             l'autre)
// Le décor fusionné passe par monde.js (Grille) : une géométrie qui porte userData.detail = t (mètres) est rangée dans un
// maillage à part de son quartier, dessiné seulement de près (lod.ajouter, o.boite).
import * as THREE from 'three';

const MARGE = 2;          // m : la marge autour du champ de la caméra (un personnage qui entre dans l'image y est déjà posé)
const OMBRE2 = 32 * 32;   // au-delà de 32 m, un personnage ne porte plus d'ombre (main.js : ombrePerso)
const HYST = 1.12;        // un détail caché réapparaît 12 % plus près qu'il n'a disparu
const SEUIL = 1.5;        // pixels
const DETAIL = { minimal: 0.35, faible: 0.5, moyen: 0.75, haut: 1, ultra: 1.3 }; // le détail fin s'arrête plus près sur un petit appareil

// (27/12/2026, le lot du moteur) Les quartiers bâtis à part (hameaux.js, faubourgs.js, clos.js, services.js, et les
// suivants) : la même portée pour tous. taille : le groupe de près (décor, détails, sols) laisse la place à la silhouette
// quand un détail de 42 cm fait moins d'un pixel et demi (174 m en 720 lignes au palier haut, 87 m au palier faible) ;
// detail : les détails fins s'arrêtent à 10 cm par pixel et demi (41 m). Avant, chacun avait les siennes (clos.js : 30 et
// 8 cm, ses rues s'effaçaient 50 m avant celles des voisins).
export const QUARTIER = { taille: 0.42, detail: 0.1 };

const frustum = new THREE.Frustum(), M = new THREE.Matrix4(), S = new THREE.Sphere();

export class Lod {
  constructor() {
    this.camera = null;    // (main.js : lod.camera = camera)
    this.k = 1;            // pixels par mètre à 1 m de la caméra (H / (2 tan(fov / 2)))
    this.detail = 1;       // DETAIL du palier
    this.n = 0;            // numéro de l'image (cadences)
    this.objets = [];
    this.cx = 0; this.cy = 0; this.cz = 0;
    this.pret = false;     // (avant la première image : tout est vu, tout est animé)
  }
  // une fois par image, avant les matrices et le dessin (main.js) : la caméra, son champ, la hauteur de l'image
  maj(hauteurPx, q) {
    const c = this.camera;
    c.updateMatrixWorld();
    M.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
    frustum.setFromProjectionMatrix(M);
    this.k = hauteurPx / (2 * Math.tan(c.fov * Math.PI / 360));
    this.detail = (q && DETAIL[q.nom]) || 1;
    this.cx = c.position.x; this.cy = c.position.y; this.cz = c.position.z;
    this.n++; this.pret = true;
    const O = this.objets;
    for (let i = 0; i < O.length; i++) this.voir(O[i]);
  }
  vu(x, y, z, r = 1) {
    if (!this.pret) return true;
    S.center.set(x, y, z); S.radius = r + MARGE;
    return frustum.intersectsSphere(S);
  }
  pixels(t, x, y, z) {
    const dx = x - this.cx, dy = y - this.cy, dz = z - this.cz;
    return t * this.k / Math.max(0.3, Math.sqrt(dx * dx + dy * dy + dz * dz));
  }
  portee(t, seuil = SEUIL) { return t * this.k * this.detail / seuil; }
  pas(x, y, z, r = 1, k = 0) {
    const dx = x - this.cx, dz = z - this.cz, d2 = dx * dx + dz * dz;
    if (d2 > OMBRE2 && !this.vu(x, y, z, r)) return 0;
    const n = d2 < 900 ? 1 : d2 < 3600 ? 2 : 3;
    return n === 1 || (this.n + k) % n === 0 ? n : -1;
  }
  horsVue(g) {
    if (!this.pret) return false;
    const p = g.position, dx = p.x - this.cx, dz = p.z - this.cz;
    if (dx * dx + dz * dz <= OMBRE2) return false;
    S.center.set(p.x, p.y + 0.9, p.z); S.radius = 1.4 * g.scale.x + MARGE;
    return !frustum.intersectsSphere(S);
  }

  /* ------------------------------------------------------------ des objets dessinés de près seulement */
  ajouter(objet, o = {}) {
    const h = {
      objet, niveaux: o.niveaux || null, tailles: o.tailles || null, taille: o.taille || 0, portee: o.portee || 0,
      seuil: o.seuil || SEUIL, boite: o.boite || null, centre: o.centre || null, vu: -1,
    };
    if (!h.tailles) h.tailles = [h.taille]; // (une fois : voir() faisait ce tableau à chaque image, pour chaque objet)
    this.objets.push(h);
    if (this.pret) this.voir(h);
    return h;
  }
  retirer(h) { const i = this.objets.indexOf(h); if (i >= 0) this.objets.splice(i, 1); }
  // la distance de la caméra à l'objet : jusqu'à sa boîte, ou à son centre
  distance(h) {
    let x, y, z;
    if (h.boite) { const b = h.boite; x = Math.max(b.min.x - this.cx, 0, this.cx - b.max.x); y = Math.max(b.min.y - this.cy, 0, this.cy - b.max.y); z = Math.max(b.min.z - this.cz, 0, this.cz - b.max.z); }
    else { const p = h.centre || h.objet.position; x = p.x - this.cx; y = p.y - this.cy; z = p.z - this.cz; }
    return Math.sqrt(x * x + y * y + z * z);
  }
  // le niveau à montrer : 0 le plus fin ; avec un seul objet, 0 montré ou 1 caché
  voir(h) {
    const d = this.distance(h), tailles = h.tailles;
    let i = 0;
    for (; i < tailles.length; i++) {
      const L = h.portee ? h.portee * this.detail : this.portee(tailles[i], h.seuil);
      if (d < (h.vu >= 0 && h.vu <= i ? L : L / HYST)) break; // (déjà montré : jusqu'à la limite ; caché : 12 % plus près)
    }
    if (i === h.vu) return;
    h.vu = i;
    // (niveaux : autant d'objets que de tailles, cachés au-delà du dernier ; ou un de plus, le plus grossier, toujours montré
    // au-delà)
    if (h.niveaux) { const N = h.niveaux; for (let j = 0; j < N.length; j++) N[j].visible = j === i; }
    else h.objet.visible = i < tailles.length;
  }
}

// le seul niveau de détail du jeu (main.js lui donne la caméra et le met à jour à chaque image)
export const lod = new Lod();
