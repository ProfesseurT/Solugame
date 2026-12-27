// Le dessin de l'identité « La maquette » (26/12/2026 ; index.html, en tête du CSS), partagé par la maquette de l'accueil
// (maquette.js), les images de partage (partage.js) et la fabrique des icônes (scripts/partage.mjs) :
// - les quinze lettres du nom, des blocs de tuffeau de 10 de haut percés comme le coteau (GLYPHES), un lot par mission (lotDe) ;
// - `peindreNom` : le nom sur un canevas, face et flanc ; `peindreIcone` : le pays vu de dessus, une part tirée.
// Aucune police : rien à charger, le même nom partout.

// Un polygone dont chaque coin [x, y, r] peut être arrondi : rend une liste de points.
export function arrondi(P, n = 9) {
  const S = [];
  P.forEach(([x, y, r], i) => {
    if (!r) { S.push([x, y]); return; }
    const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length];
    let ux = a[0] - x, uy = a[1] - y, vx = b[0] - x, vy = b[1] - y;
    const lu = Math.hypot(ux, uy), lv = Math.hypot(vx, vy); ux /= lu; uy /= lu; vx /= lv; vy /= lv;
    const an = Math.acos(ux * vx + uy * vy), t = r / Math.tan(an / 2), h = r / Math.sin(an / 2);
    let bx = ux + vx, by = uy + vy; const lb = Math.hypot(bx, by); bx /= lb; by /= lb;
    const cx = x + bx * h, cy = y + by * h;
    const a0 = Math.atan2(y + uy * t - cy, x + ux * t - cx); let da = Math.atan2(y + vy * t - cy, x + vx * t - cx) - a0;
    while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
    for (let k = 0; k <= n; k++) S.push([cx + Math.cos(a0 + da * k / n) * r, cy + Math.sin(a0 + da * k / n) * r]);
  });
  return S;
}
// Les lettres : des blocs de tuffeau de 10 de haut, percés comme le coteau. [largeur, contours, trous]
const e = (h, b, g) => [[0, 0, 1], [0, h, 1], [7.2, h], [7.2, h - b], [3, h - b, g / 2.01], [3, h - b - g, g / 2.01], [6.6, h - b - g], [6.6, b + g], [3, b + g, g / 2.01], [3, b, g / 2.01], [7.2, b], [7.2, 0]];
export const GLYPHES = {
  T: [8.6, [[[0, 10], [8.6, 10], [8.6, 7], [5.9, 7, .6], [5.9, 0], [2.7, 0], [2.7, 7, .6], [0, 7]]], []],
  O: [9.6, [[[0, 0, 2.6], [0, 10, 4.6], [9.6, 10, 4.6], [9.6, 0, 2.6]]], [[[3.3, 2.7, .3], [6.3, 2.7, .3], [6.3, 7.3, 1.49], [3.3, 7.3, 1.49]]]],
  U: [8.8, [[[0, 10], [3.1, 10], [3.1, 2.8, 1.29], [5.7, 2.8, 1.29], [5.7, 10], [8.8, 10], [8.8, 0, 3.4], [0, 0, 3.4]]], []],
  R: [8.8, [[[0, 0], [0, 10], [8.6, 10, 3], [8.6, 4.2, .9], [7.7, 3.7, .6], [8.8, 0], [5.7, 0], [5.4, 2.6, 1], [3.1, 2.6, 1], [3.1, 0]]], [[[3.1, 5.2, .2], [5.6, 5.2, .9], [5.6, 7.5, .9], [3.1, 7.5, .2]]]],
  N: [8.8, [[[0, 0], [0, 10], [8.8, 10, 4], [8.8, 0], [5.7, 0], [5.7, 7.2, 1.29], [3.1, 7.2, 1.29], [3.1, 0]]], []],
  E: [7.2, [e(10, 2.6, 1.1)], []],
  'É': [7.2, [e(7.6, 2, .8), [[1.9, 8.2], [3.6, 10], [6.9, 10], [4.9, 8.2]]], []],
  G: [8.6, [[[0, 0, 3.4], [0, 10, 3.8], [8.2, 10], [8.2, 7.3], [3.2, 7.3, 1.3], [3.2, 2.6, 1.3], [5.6, 2.6], [5.6, 3.5], [4.5, 3.5], [4.5, 5.9], [8.6, 5.9], [8.6, 0]]], []],
  A: [9, [[[0, 0], [0, 10, 4.2], [9, 10, 4.2], [9, 0], [5.9, 0], [5.9, 2.8, .8], [3.1, 2.8, .8], [3.1, 0]]], [[[3.1, 5, .2], [5.9, 5, .2], [5.9, 7.4, 1.39], [3.1, 7.4, 1.39]]]],
  L: [6.8, [[[0, 0], [0, 10], [3.1, 10], [3.1, 2.8, .4], [6.8, 2.8], [6.8, 0]]], []] };
// Le lot d'une lettre (son rang dans le nom, de 0 à 14) : trois lettres pour chacune des trois premières missions, deux pour
// chacune des trois suivantes.
export const lotDe = rang => (rang < 9 ? Math.floor(rang / 3) : 3 + Math.floor((rang - 9) / 2));
// Place les lettres : une ligne, ou deux lignes de même largeur. Rend [{c, x, y, rang}].
export function composer(deux) {
  const mots = ['TOURNÉE', 'GÉNÉRALE'], larg = m => [...m].reduce((s, c) => s + GLYPHES[c][0], 0), S = []; let rang = 0;
  const L = larg(mots[1]) + .8 * 7;
  let x = 0;
  mots.forEach((m, i) => {
    const g = deux && !i ? (L - larg(m)) / 6 : .8; if (deux) x = 0;
    for (const c of m) { S.push({ c, x, y: deux ? (1 - i) * 10.7 : 0, rang: rang++ }); x += GLYPHES[c][0] + g; }
    if (!deux && !i) x += 4;
  });
  return { S, larg: deux ? L : x - .8, haut: deux ? 20.7 : 10 };
}

const trace = (c, P, x, y, k) => { P.forEach((p, i) => { const X = x + p[0] * k, Y = y - p[1] * k; if (i) c.lineTo(X, Y); else c.moveTo(X, Y); }); c.closePath(); };
// Le nom sur un canevas 2D. (x, y) : le coin haut gauche ; larg : sa largeur en pixels ; deux : sur deux lignes ; gagnees :
// combien de missions sont peintes (lotDe). Rend sa hauteur, flanc compris.
export function peindreNom(c, x, y, larg, { deux = true, face = '#F1F4F2', flanc = '#8EA4AB', gagnees = 0, rose = '#FF9A94', roseFlanc = '#C95F66', ep = 1.5 } = {}) {
  const N = composer(deux), k = larg / N.larg, bas = y + N.haut * k, n = Math.max(2, Math.round(ep * k));
  const lettre = l => { const [, C, T] = GLYPHES[l.c]; c.beginPath(); for (const P of [...C, ...T]) trace(c, arrondi(P), x + l.x * k, bas - l.y * k, k); };
  c.save();
  // (ligne du haut d'abord : le flanc de l'une ne passe pas sur la face de l'autre)
  for (const l of N.S) {
    const g = lotDe(l.rang) < gagnees; lettre(l); c.fillStyle = g ? roseFlanc : flanc;
    for (let i = n; i > 0; i--) { c.save(); c.translate(0, i * ep * k / n); lettre(l); c.fill('evenodd'); c.restore(); }
  }
  for (const l of N.S) { lettre(l); c.fillStyle = lotDe(l.rang) < gagnees ? rose : face; c.fill('evenodd'); }
  c.restore();
  return (N.haut + ep) * k;
}
// L'icône : le pays vu de dessus, un hexagone scié en six, une part tirée et peinte. t : le côté, en pixels.
export function peindreIcone(c, t) {
  const k = t / 100, pt = (a, r) => [Math.sin(a) * r, Math.cos(a) * r * 0.8], A = Math.PI / 3;
  c.fillStyle = '#0B7A9B'; c.fillRect(0, 0, t, t);
  for (const i of [3, 2, 4, 1, 5, 0]) {
    const m = i * A, [dx, dy] = pt(m, i ? 1.6 : 8), P = [[0, 0], pt(m - A / 2, 31), pt(m + A / 2, 31)].map(p => [50 + p[0] + dx, 41 + p[1] + dy]);
    const part = h => { c.beginPath(); P.forEach((p, j) => (j ? c.lineTo(p[0] * k, (p[1] + h) * k) : c.moveTo(p[0] * k, (p[1] + h) * k))); c.closePath(); c.fill(); };
    c.fillStyle = i ? '#AFC0C5' : '#C95F66'; for (let h = 13; h > 0; h -= 0.4) part(h);
    c.fillStyle = i ? '#F1F4F2' : '#FF9A94'; part(0);
  }
}

// Un pictogramme par mission : l'objet surdimensionné qui sert de repère sur la part. Face, flanc, détail.
export function picto(i, etat = 'peint', px) {
  const br = etat === 'brut', F = (a, b) => br ? b : a, k = (d, a, b, h = 4) => `<path d="${d}" transform="translate(0 ${h})" fill="${F(b, '#8EA4AB')}"/><path d="${d}" fill="${F(a, '#D9E2E3')}"/>`;
  const t = (d, a, b = '#8EA4AB') => `<path d="${d}" fill="${F(a, b)}"/>`;
  const D = [
    k('M6 14H42V38H6Z', '#C98F57', '#8F5D2E') + t('M20 14H28V26L24 23L20 26Z', '#F1F4F2') + t('M10 31H18V34H10Z', '#8F5D2E'),
    k('M4 14H44V18H4ZM4 27H44V30H4Z', '#B9C6CC', '#7f939b', 2) + k('M21 41V26C21 20 15 21 12 17L16 14C19 18 23 17 24 21C26 17 31 19 34 14L37 17C34 23 27 22 27 27V41Z', '#8A5A3A', '#5d3a22', 3) + t('M33 6C40 5 42 9 40 14C35 14 32 11 33 6Z', '#7FA64B'),
    k('M20 4H28V14C28 18 33 19 33 25V41H15V25C15 19 20 18 20 14Z', '#2F6B4A', '#1b4530') + t('M15 26H33V37H15Z', '#F1F4F2', '#F1F4F2') + t('M19 29H24V34H19Z', '#12303C') + t('M26 29H30V31H26Z', '#FF9A94') + t('M20 4H28V9H20Z', '#D8402F'),
    k('M13 6H35C41 14 41 32 35 40H13C7 32 7 14 13 6Z', '#B27A48', '#7a4c26') + t('M10.5 12H37.5L38.6 16H9.4ZM9.4 30H38.6L37.5 34H10.5Z', '#2F5673') + t('M22 20.500A3 3 0 0 1 28 20.500V26H22Z', '#5b3517'),
    k('M9 12C9 3 39 3 39 12V36H9Z', '#C9D6DB', '#7f98a3') + k('M11 36H16V42H11ZM32 36H37V42H32Z', '#8ea4ab', '#64808b', 2) + t('M9 17H39V19.500H9Z', '#7f98a3') + t('M19 36V29A5 5 0 0 1 29 29V36Z', '#0B7A9B'),
    k('M3 10H31V34H3ZM33 17H41L45 25V34H33Z', '#1D8C8C', '#125e5e') + t('M6 14H28V28H6Z', '#F1F4F2', '#F1F4F2') + t('M9 28V20L10.500 16H12L13.500 20V28ZM15 28V20L16.500 16H18L19.500 20V28ZM21 28V20L22.500 16H24L25.500 20V28Z', '#2F6B4A') + t('M36 20H39.500L42 25H36Z', '#C9D6DB') + t('M6 35A4 4 0 0 1 14 35A4 4 0 0 1 6 35ZM33 35A4 4 0 0 1 41 35A4 4 0 0 1 33 35Z', '#12303C', '#12303C')];
  return `<svg viewBox="0 0 48 48" ${px ? `width="${px}" height="${px}"` : ''} aria-hidden="true">${D[i]}</svg>`;
}
