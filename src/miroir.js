// Le miroir de la Loire (27/12/2026, « planar reflection ») : la scène dessinée une seconde fois, vue de sous l'eau (la caméra
// symétrique), à la moitié de la taille, dans une image que le fleuve relit en la tordant avec ses rides (loire.js :
// creerEau). La falaise, le pont, les bateaux, les maisons et le ciel du moment s'y reflètent vraiment. Sur ordinateur, à
// partir du palier haut, et seulement quand le fleuve est à l'image et qu'on est assez près ou assez haut pour le voir ;
// ailleurs, rien n'est dessiné et l'eau garde le reflet calculé d'avant. Fiche : .claude/rules/rendu.md.
import * as THREE from 'three';

const champ = new THREE.Frustum(), mat = new THREE.Matrix4(), plan = new THREE.Plane(), p4 = new THREE.Vector4(), q4 = new THREE.Vector4();
const v = new THREE.Vector3(), cible = new THREE.Vector3(), HAUT = new THREE.Vector3();

export class Miroir {
  // eau : le maillage du fleuve (sa matière porte tMiroir, uMiroir, uMatMiroir) ; y : la hauteur de l'eau
  // o : { U (les trois uniformes, si la matière n'est pas un ShaderMaterial), vu(camera) (d'où l'on voit ce miroir-là) }
  constructor(eau, y, o = {}) {
    this.eau = eau; this.y = y; this.U = o.U || eau.material.uniforms; this.ou = o.vu || null; this.boite = eau.geometry.boundingBox;
    this.cam = new THREE.PerspectiveCamera(); this.cible = null; this.pas = 0; this.n = 0; this.rendus = 0;
    this.avant = new THREE.Vector3(1e9, 0, 0); this.dir = new THREE.Vector3();
  }
  // pas : une image sur combien (0 : pas de miroir)
  regler(pas) { this.pas = pas; if (!pas) this.liberer(); }
  liberer() { this.U.uMiroir.value = 0; if (this.cible) { this.cible.dispose(); this.cible = null; this.U.tMiroir.value = null; } }
  vu(camera) {
    const c = camera.position;
    if (!this.eau.parent || !this.eau.visible || c.y < this.y + 0.2 || (this.ou ? !this.ou(camera) : c.z < 185 && (c.y < 9 || c.z < 40))) return false; // (en ville, la levée cache le fleuve)
    camera.updateMatrixWorld();
    champ.setFromProjectionMatrix(mat.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    return champ.intersectsBox(this.boite);
  }
  // rend vrai quand le miroir vient d'être dessiné (les matrices de la scène sont alors à jour)
  maj(r, brut, scene, camera, l, h) {
    if (!this.pas || !this.vu(camera)) { this.U.uMiroir.value = 0; return false; }
    // (une image sur deux au palier haut : le miroir est relu avec la caméra qui l'a dessiné ; après un saut, tout de suite)
    camera.getWorldDirection(v);
    const saut = this.avant.distanceToSquared(camera.position) > 1 || v.dot(this.dir) < 0.995;
    if (this.U.uMiroir.value && !saut && ++this.n % this.pas) return false;
    this.avant.copy(camera.position); this.dir.copy(v);
    const L = Math.max(2, l >> 1), H = Math.max(2, h >> 1);
    if (!this.cible || this.cible.width !== L || this.cible.height !== H) {
      if (this.cible) this.cible.dispose();
      // (comme la cible de rendu.js : les tons d'écran, les mêmes programmes que l'image)
      const c = this.cible = new THREE.WebGLRenderTarget(L, H, { depthBuffer: true, stencilBuffer: false, generateMipmaps: false });
      c.isXRRenderTarget = true; c.texture.colorSpace = THREE.SRGBColorSpace; c.texture.internalFormat = 'RGBA8';
      this.U.tMiroir.value = c.texture;
    }
    // la caméra symétrique : la place, le point visé et le haut renversés par rapport à l'eau
    const m = this.cam, y2 = 2 * this.y, p = camera.position;
    m.position.set(p.x, y2 - p.y, p.z);
    HAUT.set(0, 1, 0).applyQuaternion(camera.quaternion); m.up.set(HAUT.x, -HAUT.y, HAUT.z).negate();
    cible.copy(p).add(v); m.lookAt(cible.x, y2 - cible.y, cible.z);
    m.near = camera.near; m.far = camera.far; m.updateMatrixWorld(); m.projectionMatrix.copy(camera.projectionMatrix);
    this.U.uMatMiroir.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(m.projectionMatrix).multiply(m.matrixWorldInverse);
    // le plan proche couché sur l'eau : ce qui est dessous (le lit, les piles sous l'eau) ne se reflète pas (E. Lengyel)
    plan.set(HAUT.set(0, 1, 0), 0.05 - this.y).applyMatrix4(m.matrixWorldInverse);
    p4.set(plan.normal.x, plan.normal.y, plan.normal.z, plan.constant);
    const e = m.projectionMatrix.elements;
    q4.set((Math.sign(p4.x) + e[8]) / e[0], (Math.sign(p4.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
    p4.multiplyScalar(2 / p4.dot(q4));
    e[2] = p4.x; e[6] = p4.y; e[10] = p4.z + 1; e[14] = p4.w; m.projectionMatrixInverse.copy(m.projectionMatrix).invert();
    this.eau.visible = false;
    r.setRenderTarget(this.cible); brut(scene, m); r.setRenderTarget(null);
    this.eau.visible = true; this.U.uMiroir.value = 1; this.rendus++;
    return true;
  }
}
