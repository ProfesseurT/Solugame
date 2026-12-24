// Les bosses du monde, dessinées (Teddy, 25/12/2026 : « permettre aux véhicules de sauter quand on passe sur une bosse »).
// relief.js dit où elles sont et leur hauteur en tout point (BOSSES, profilBosse : le sol où l'on roule) ; ici, leur
// maillage, aux mêmes hauteurs, posé sur le sol d'en dessous (terrain ou chaussée : solNu), fondu dans le décor ; le
// marquage des ralentisseurs (les triangles blancs sur les rampes, pointe vers le haut ; une bande de rive claire) et
// leurs panneaux (le triangle « cassis ou dos-d'âne », qu'on renverse comme les autres : mobilier.js).
import * as THREE from 'three';
import { teinter, cheminTrace, T } from './modeles.js';
import { BOSSES, profilBosse, solNu } from './relief.js';
import { hache } from './outils.js';

const BLANC = '#ece6d4';
// la couleur (et la matière : modeles.js TYPES) de chaque sorte de bosse ; l'herbe et les champs : comme le terrain d'ici
const MATIERES = { enrobe: ['#55575f', T.asphalte], paves: ['#a89c88', T.petitsPaves], clair: ['#d9cdb2', T.pierre], terre: ['#c9b993', undefined] };
const CHAMPS = ['#c9b46a', '#93a84e', '#d8a83c', '#b86b32', '#7d9146', '#8a6a48', '#56713d', '#a9a24f'];
const teinteSol = (x, z) => Math.hypot(x, z) < 200 ? ['#87994c', T.herbe] : [CHAMPS[Math.floor(hache(Math.floor(x / 55) + 7, Math.floor(z / 48) - 3) * CHAMPS.length)], T.champ];

// une géométrie de triangles (positions à plat), ses normales par facette
function geo(p, couleur, type) {
  const pos = new Float32Array(p), nor = new Float32Array(p.length);
  for (let i = 0; i < pos.length; i += 9) {
    const ux = pos[i + 3] - pos[i], uy = pos[i + 4] - pos[i + 1], uz = pos[i + 5] - pos[i + 2], vx = pos[i + 6] - pos[i], vy = pos[i + 7] - pos[i + 1], vz = pos[i + 8] - pos[i + 2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    for (let k = 0; k < 9; k += 3) { nor[i + k] = nx; nor[i + k + 1] = ny; nor[i + k + 2] = nz; }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  return teinter(g, couleur, type);
}

// le panneau A2b (cassis ou dos-d'âne) : un triangle bordé de rouge, la bosse en noir
function dessinDos(c, W, H) {
  const tri = (m, coul) => { c.beginPath(); c.moveTo(W / 2, m * 1.1); c.lineTo(W - m, H - m * 0.7); c.lineTo(m, H - m * 0.7); c.closePath(); c.fillStyle = coul; c.fill(); };
  c.lineJoin = 'round'; tri(2, '#fff'); tri(10, '#c8202a'); tri(40, '#fff');
  c.fillStyle = '#111'; c.beginPath(); c.moveTo(W * 0.27, H * 0.8); c.lineTo(W * 0.39, H * 0.8);
  c.bezierCurveTo(W * 0.44, H * 0.8, W * 0.44, H * 0.62, W * 0.5, H * 0.62); c.bezierCurveTo(W * 0.56, H * 0.62, W * 0.56, H * 0.8, W * 0.61, H * 0.8);
  c.lineTo(W * 0.73, H * 0.8); c.lineTo(W * 0.73, H * 0.86); c.lineTo(W * 0.27, H * 0.86); c.closePath(); c.fill();
}

export function construireBosses({ bati, panneau, sansHerbe }) {
  for (const b of BOSSES) {
    const dl = b.L / 2, dw = b.l / 2, lx = b.sz, lz = -b.sx; // (lx, lz : le côté gauche de qui la prend dans le sens du cap)
    const pt = (u, w) => [b.x + b.sx * u + lx * w, b.z + b.sz * u + lz * w];
    // la grille : serrée en long (la forme), en large aux bords seulement (où elle s'efface)
    const US = [], WS = [], nu = Math.max(10, Math.ceil(b.L / 0.45)), bord = Math.min(b.bord, dw);
    for (let i = 0; i <= nu; i++) US.push(-dl + b.L * i / nu);
    if (b.profil === 'plateau' || b.profil === 'tremplin') { US.push(dl - b.rampe, -dl + b.rampe); US.sort((p, q) => p - q); }
    const nb = bord > 0.6 ? 4 : 2, nm = Math.max(1, Math.ceil((b.l - 2 * bord) / 1.6));
    for (let i = 0; i < nb; i++) WS.push(-dw + bord * i / nb);
    for (let i = 0; i <= nm; i++) WS.push(-dw + bord + (b.l - 2 * bord) * i / nm);
    for (let i = nb - 1; i >= 0; i--) WS.push(dw - bord * i / nb);
    if (b.trace) { WS.push(-2.3, 2.3); WS.sort((p, q) => p - q); }
    // chaque sommet : sur le sol d'en dessous, plus la bosse ; au bord (où elle ne dépasse plus), il plonge sous le sol
    const som = (u, w) => { const [x, z] = pt(u, w), h = profilBosse(b, u * 0.99999, w * 0.99999); return [x, solNu(x, z) + (h > 0.004 ? h + 0.004 : -0.05), z]; };
    const lots = new Map();
    for (let i = 0; i < US.length - 1; i++) for (let j = 0; j < WS.length - 1; j++) {
      const A = som(US[i], WS[j]), B = som(US[i + 1], WS[j]), C = som(US[i + 1], WS[j + 1]), D = som(US[i], WS[j + 1]);
      const [x, z] = pt((US[i] + US[i + 1]) / 2, (WS[j] + WS[j + 1]) / 2), hors = b.trace && Math.abs(WS[j] + WS[j + 1]) / 2 > 2.3; // (un chemin : hors de ses 4,6 m, de l'herbe)
      const M = hors ? teinteSol(x, z) : MATIERES[b.matiere] || teinteSol(x, z), cle = M[0] + '|' + M[1];
      let l = lots.get(cle); if (!l) lots.set(cle, l = { M, p: [], hors });
      for (const [q, r, v] of [[A, B, C], [A, C, D]]) { const haut = (r[2] - q[2]) * (v[0] - q[0]) - (r[0] - q[0]) * (v[2] - q[2]) > 0; l.p.push(...q, ...(haut ? r : v), ...(haut ? v : r)); } // (la face vers le haut)
    }
    for (const { M, p, hors } of lots.values()) {
      const g = geo(p, M[0], M[1]);
      bati.push(b.trace && !hors ? cheminTrace(g, b.trace, true) : g);
    }
    if (sansHerbe && b.H > 0.3) { const r = Math.abs(b.sx) > 0.7 ? [b.x - dl, b.z - dw, b.x + dl, b.z + dw] : [b.x - dw, b.z - dl, b.x + dw, b.z + dl]; sansHerbe.push([r[0] - 0.2, r[1] - 0.2, r[2] + 0.2, r[3] + 0.2]); }
    // le marquage : sur chaque rampe, des triangles blancs, la pointe vers le haut de la bosse
    if (b.marque) {
      const p = [], e = 0.012, rampe = b.profil === 'plateau' ? b.rampe : b.L * 0.42, n = Math.max(2, Math.round((b.l - 2 * bord - 0.6) / 1.15)), pas = (b.l - 2 * bord - 0.6) / n;
      const P = (u, w) => { const [x, z] = pt(u, w); return [x, solNu(x, z) + profilBosse(b, u, w) + e, z]; };
      for (const s of [-1, 1]) for (let k = 0; k < n; k++) {
        const w0 = -dw + bord + 0.3 + pas * k + pas * 0.14, w1 = w0 + pas * 0.72, wm = (w0 + w1) / 2, u0 = s * (dl - rampe * 0.12), u1 = s * (dl - rampe * 0.92), um = (u0 + u1) / 2;
        // (en deux étages : la rampe n'est pas plane)
        const a = P(u0, w0), c = P(u0, w1), ma = P(um, (w0 + wm) / 2), mc = P(um, (w1 + wm) / 2), t = P(u1, wm);
        const tris = [[a, c, mc], [a, mc, ma], [ma, mc, t]];
        for (const [q, r, v] of tris) { const haut = (r[2] - q[2]) * (v[0] - q[0]) - (r[0] - q[0]) * (v[2] - q[2]) > 0; p.push(...q, ...(haut ? r : v), ...(haut ? v : r)); }
      }
      bati.push(geo(p, BLANC, T.peinture));
    }
    // les panneaux : à droite de la route, une dizaine de mètres avant, tournés vers qui arrive (un seul : dans le sens du cap)
    if (b.panneaux && panneau) for (const s of b.panneaux > 1 ? [1, -1] : [1]) {
      const [x, z] = pt(-s * (dl + (b.avant ?? 9)), -s * (dw + (b.cote ?? 0.9)));
      const it = panneau(dessinDos, 0.8, 0.72, x, solNu(x, z) + 2.05, z, b.cap + (s > 0 ? Math.PI : 0));
      if (it) it.rang = 8; // (au bout du registre du mobilier, après les rangs 6 et 7 des nouveaux quartiers : les numéros d'une partie enregistrée ne bougent pas)
    }
  }
}
