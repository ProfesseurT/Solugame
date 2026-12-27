// Les maisons blanches (Teddy, 27/12/2026 : « et des maisons blanches aussi »). Environ un tiers des maisons d'habitation de
// la ville sont blanches : le tuffeau très clair, ou l'enduit à la chaux ; leurs chaînes d'angle, leurs encadrements, leurs
// ardoises et leurs volets restent ceux qu'elles avaient. Une maison est blanche d'après sa place (comme `hm`, monde.js) :
// aucun tirage au sort, rien d'autre ne bouge. Ce qui se reconnaît (commerces, monuments, services, ateliers, granges)
// garde sa couleur. Fiche : .claude/rules/caves.md.
import { hache } from './outils.js';

// (trois enduits à la chaux et un tuffeau blanchi. Presque neutres : la lumière dorée les réchauffe déjà, un blanc crème se
// confondait avec les tuffeaux voisins (le banc `caves` mesure l'écart sur l'image). Jamais du blanc pur, il brûlerait ;
// modeles.js TYPES donne leur texture : l'enduit taloché, la pierre)
export const BLANCS = ['#e9f0f8', '#eef3f8', '#e4ebf3', '#eef1f3'];
export const estBlanc = c => BLANCS.includes(c);
const PART = 0.52; // (sur celles qui peuvent l'être : un tiers de toutes les habitations)
// ce qui garde sa couleur, dans les quartiers bâtis par logis et batir (leur id)
const GARDE = /rose|ocre|bleue|brique|moellons|grise|bois|lames|cube|bande-|collectif|residence|soixante|architecte|relais|chai|grange|remise|garage|cabane|buanderie|mediatheque|halle|^cave|^pans|epicerie/;
// (le compte, pour le banc : [x, z, id, sa couleur ou null] de chaque habitation bâtie)
export const HABITATIONS = [];
// le blanc d'une maison en (x, z), ou null
export function blancDe(x, z) {
  const h = hache(x * 1.37 + z * 0.41 + 5.3, z * 1.13 - x * 0.29 + 2.7);
  return h < PART ? BLANCS[Math.floor(hache(z * 0.83 + 1.9, x * 0.71 + 8.1) * 4) % 4] : null;
}
// une fiche de logis (hameaux.js, vieuxbourg.js : batir) : la même, blanche s'il le faut
export function blanchir(o, x, z, id) {
  if (!id || o.blanc === false || o.murT !== undefined || o.bout || o.baies || o.vitrine || GARDE.test(id)) { HABITATIONS.push([x, z, id || '', null]); return o; }
  const c = blancDe(x, z); HABITATIONS.push([x, z, id, c]);
  return c ? { ...o, mur: c } : o;
}
