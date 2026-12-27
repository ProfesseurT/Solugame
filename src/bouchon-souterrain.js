// BOUCHON (chantier C, 27/12/2026) : les places du souterrain tant que souterrain.js (chantier B) n'est pas là. Un seul
// endroit à retirer : ce fichier, et sa ligne dans main.js. Il suit le contrat (lot28/PLAN.md) : lieux.souterrain (approche,
// stock, sortie, palox, paloxNeufs, chariot, gardien) et jeu.souterrain (dedans, ouvrir, montrerPalox, montrerNeufs), posés
// à l'air libre sur le quai des Troglodytes.
import { zLevee } from './relief.js';
import { paloxPoses } from './remorque.js';

export function boucherSouterrain({ L, scene, sol }) {
  if (L.souterrain) return null;
  const X = 74, z = x => zLevee(x) + 121.4, h = Math.PI / 2; // (l'axe de la route du quai, vers l'est)
  const P = (x, dv, cap) => ({ x, z: z(x) + dv, h: cap }), places = (x0, dv) => [0, 1, 2].flatMap(k => [0, 0.78].map(y => { const Q = P(x0 + k * 1.5, dv, 0); return { ...Q, y: sol(Q.x, Q.z) + y }; }));
  L.souterrain = { approche: P(X - 14, 0, h), stock: P(X, 0, h), sortie: P(X + 24, 0, h), palox: places(X - 9, 6.2), paloxNeufs: places(X - 4.5, 6.2), chariot: P(X - 13, 5.2, Math.PI / 2), gardien: P(X + 2, 4.6, Math.PI), reseau: [], bouchon: true };
  const a = paloxPoses(L.souterrain.palox), b = paloxPoses(L.souterrain.paloxNeufs);
  scene.add(a, b);
  // (le quai est un cul-de-sac pour un attelage : reposé dans l'autre sens après le chargement ; le vrai dépôt a sa boucle)
  return { demiTour: () => ({ x: X, z: z(X), h: -Math.PI / 2 }), dedans: () => false, ouvrir() {}, montrerPalox: n => a.userData.montrer(n), montrerNeufs: n => b.userData.montrer(n) };
}
