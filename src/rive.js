// La rive sud qui s'entend et qui s'allume (29/12/2026 ; Teddy : « effet sonore, extérieur et intérieur ») : la Loire, plus forte au
// bord de l'eau et sur le pont, les mouettes et les choucas de la falaise, le jour ; le halo des lanternes du quai, la nuit ; au
// fond des Caves, le travail qu'on entend d'une salle à l'autre. Un calcul quatre fois par seconde. Fiche : .claude/rules/faisceaux.md.
import { UNI } from './modeles.js';
import { zLevee, LEVEE, SUD } from './relief.js';
import { borne } from './outils.js';

export class Rive {
  // c : { son, brume (faisceaux), souterrain, jeu }
  constructor(c) { this.c = c; this.t = 0; this.tO = 4; this.tC = 3; this.k = 0; }
  maj(dt, ego) {
    if ((this.t -= dt) > 0) return; const pas = 0.25; this.t = pas;
    const { son, brume, souterrain: S, jeu } = this.c, n = UNI.uNuit.value, dehors = !jeu.dedans && !S.ici, m = ((jeu.minutes % 1440) + 1440) % 1440;
    if (brume) { const v = n > 0.03 && dehors && ego.z > 150; brume.visible = v; brume.K.x = n; }
    // l'eau : entre les deux rives (zLevee + 23 à SUD.eau), à la distance de la berge la plus proche, et la hauteur
    const v = ego.z - zLevee(ego.x), d = Math.max(0, 23 - v, v - SUD.eau), k = dehors ? borne(1 - d / 62, 0, 1) ** 2 : 0, pont = d === 0 && ego.y > LEVEE.h - 1 ? 1 : 0;
    this.k = k; son.fleuve(k * (jeu.auVolant ? 0.45 : 1), pont);
    if (k > 0.12 && !jeu.auVolant && m > 450 && m < 1080 && (this.tO -= pas) <= 0) { this.tO = 6 + Math.random() * 14; if (v > 100 && Math.random() < 0.55) son.choucas(0.8); else son.mouette(0.4 + 0.6 * k); }
    if (S.ici && (this.tC -= pas) <= 0) { this.tC = 5 + Math.random() * 11; const s = S.salle, jour = m > 480 && m < 1080; if (jour) { const g = s === 'futs' ? ['maillet', 'fut'] : s === 'tirage' || s === 'chais' ? ['verre'] : s === 'depot' || s === 'rue' || s === 'atelier' ? ['verre', 'fut', 'maillet'] : null; if (g) son.cave(g[Math.floor(Math.random() * g.length)], s === 'depot' ? 0.45 : 0.8); } }
  }
}
