// Les envois à la carte graphique, étalés (Teddy, 26/12/2026 : « une expérience plus fluide »). three.js n'envoie une forme ou
// une texture qu'à la première image où elle se dessine : en roulant, un quartier, un groupe de passants ou une rangée de
// vitrines partaient d'un coup (jusqu'à 4 Mo dans une seule image, banc apparitions, ENVOIS=1). Ici, ce qui n'a pas encore
// servi et se trouve à moins de RAYON part un peu en avance, une forme ou une texture par image à partir de PAR_IMAGE.
//
// Comment : un porteur invisible (une matière vide : une liste sans rien) prend la forme le temps d'une image ; three.js
// envoie ses tampons en parcourant la scène et, sans matière, ne dessine rien. Aucun programme, aucun appel de dessin de plus.
// Rien de loin n'est envoyé : la mémoire de la carte graphique reste celle de ce qu'on a approché.
import * as THREE from 'three';

const RAYON = { minimal: 90, faible: 130, moyen: 185, haut: 240, ultra: 300 }; // m (un peu plus que ce que le palier montre)
const PAR_IMAGE = 160 * 1024; // octets : on s'arrête dès qu'on les a passés
const PAS = 20, TOUR = 14;    // enfants de la scène regardés à chaque image ; m : un tour de plus quand la caméra a avancé d'autant

export class Envois {
  constructor(renderer, scene, camera) {
    this.r = renderer; this.scene = scene; this.camera = camera;
    this.faits = new WeakSet(); this.partis = new WeakSet(); // (vus par ici, mis en file ; partis)
    this.i = 0; this.x = this.z = 0; this.file = []; this.demandes = new WeakSet(); this.finis = new WeakSet(); this.vide = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
    this.p = new THREE.Mesh(this.vide, []); this.p.name = 'envois'; this.p.frustumCulled = false; this.p.visible = false; this.p.matrixAutoUpdate = false;
    scene.add(this.p);
    this.C = new THREE.Vector3();
  }
  // ce qu'il y a à envoyer sous un enfant de la scène assez proche (ses formes et ses textures, une fois chacune)
  voir(o, R) {
    if (this.finis.has(o)) return;
    let reste = false;
    const c = this.camera.position, C = this.C;
    o.traverse(x => {
      const g = x.geometry, m = x.material;
      if (!g || !m || x === this.p) return; // (les os, les groupes)
      // (01/01/2027 : ne jamais lire .image d'une texture peinte en code, modeles.js texturePeinte : la lire la peint. Lue
      // ici avant de regarder la distance et si elle était déjà partie, puis après l'envoi pour sa taille, chaque texture
      // était peinte deux fois, la seconde pour rien, dans une image du jeu (un atlas : 80 à 300 ms), et son canevas gardé)
      const tx = !Array.isArray(m) && m.map && m.map.isTexture && !this.faits.has(m.map) ? m.map : null, neuve = !this.faits.has(g), t = tx && (tx.userData.octets || tx.image) ? tx : null;
      if (!neuve && !t) return;
      if (!g.attributes.position) return;
      if (!g.boundingSphere) g.computeBoundingSphere();
      C.copy(g.boundingSphere.center).applyMatrix4(x.matrixWorld);
      if (Math.hypot(C.x - c.x, C.z - c.z) - g.boundingSphere.radius > R) { reste = true; return; }
      if (neuve) { this.faits.add(g); this.file.push(g); }
      if (t) { this.faits.add(t); this.file.push(t); }
    });
    if (!reste) this.finis.add(o); // (tout est parti : plus rien à y chercher)
  }
  // avant le dessin d'une image (main.js, en jeu, dehors)
  avant(q) {
    const E = this.scene.children, c = this.camera.position, R = RAYON[q.nom] || 185;
    // (un tour de la scène tous les TOUR mètres parcourus : à l'arrêt, rien à chercher)
    if (this.i >= E.length) { if (Math.hypot(c.x - this.x, c.z - this.z) > TOUR) { this.i = 0; this.x = c.x; this.z = c.z; } }
    else if (this.file.length < 40) for (let k = 0; k < PAS && this.i < E.length; k++) this.voir(E[this.i++], R);
    if (!this.file.length) return;
    let reste = PAR_IMAGE;
    while (reste > 0 && this.file.length) {
      const x = this.file.shift();
      if (x.isTexture) { const o = x.userData.octets ? x.userData.octets * 0.75 : (x.image.width || 0) * (x.image.height || 0) * 4; this.r.initTexture(x); reste -= o; continue; } // (octets : une texture peinte, sa taille sans la lire)
      if (!x.attributes.position || this.partis.has(x)) continue; // (rendue entre-temps, ou demandée deux fois)
      this.partis.add(x); this.p.geometry = x; this.p.visible = true; break; // (une forme par image : un seul porteur)
    }
  }
  // Un personnage lointain (main.js, ombrePerso) n'est montré qu'une fois sa forme partie : les vingt-quatre enfants de l'école,
  // créés et montrés à la même image, envoyaient 4 Mo d'un coup ; ils paraissent maintenant l'un après l'autre, en fondu.
  pret(g) { if (!this.demandes.has(g)) { this.demandes.add(g); this.faits.add(g); this.file.unshift(g); } }
  apres() { if (this.p.visible) { this.p.visible = false; this.p.geometry = this.vide; } }
}
