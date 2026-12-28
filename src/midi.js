// Le Midi (Teddy, 27/12/2026 : « des nouveaux quartiers raccordés à ce qui existe déjà et qui soit pertinent [...] tu peux
// faire des maisons et des habitations de toutes sortes [...] et surtout tout doit être relié sur des routes qui sont
// cohérentes aussi »). Le boulevard du Midi relie la rue de la Croix-Verte (faubourgs.js) à l'avenue du Stade
// (services.js) : une rue plantée, la placette du hameau des Grands Champs en place partagée (pavée, on y roule au pas),
// puis, entre l'auberge et le moulin, jusqu'à l'avenue. Au bord du boulevard et de l'avenue, d'ouest en est :
//
// - la résidence du Moulin (deux étages, des balcons au sud, son parking derrière une haie), un pavillon récent ;
// - en face : les Jardins du Moulin (six jardins ouvriers, leurs cabanons, le verger partagé), le square des Cabrioles (les
//   jeux des enfants), un pavillon des années soixante-dix ;
// - sur l'avenue : le clos Marguerite (huit petites maisons d'aînés autour d'un jardin commun), quatre maisons de ville
//   mitoyennes et leurs jardins, un pavillon surélevé des années soixante-dix ; au sud, une maison d'architecte.
//
// construireMidi(K) (monde.js, juste après les faubourgs) : les outils de faubourgs.js (outilsQuartier), son propre tirage
// au sort, ce qu'on renverse au rang 9 du registre. Tout est à y = 0. Rend { lieux (lieux.midi), reseau, groupes }.
import { B, C, S, toit, teinter, deplacer, tournerY, T } from './modeles.js';
import { Atelier } from './engins.js';
import { dalle, SOLS_M } from './relief.js';
import { ferie, vacances } from './outils.js';
import { outilsQuartier, MURS, PLAQUE } from './faubourgs.js';

const { TUF, PIERRE, APPUI, MOELLONS, ENDUITS, NEUFS, ARD, VITRE, LAMPE, ENR, LIGNE, GRAV, GRAV2, PAVE, TROTT, BORD, TERRE, BOIS, BOIS2, BOIS3, BOIS_CLAIR, ANTH, PVC, HAIE, HAIE2, LAURIER, BUIS } = MURS;
const PETITS = '#a89c88', PETITS2 = '#b1a58f', BETON = '#bdb9b0', PAILLE = '#c9a55a', CEDRE = '#9a7b55';
export const NOMS = { boulevard: 'Boulevard du Midi', quartier: 'Le Midi', placette: 'Placette des Grands Champs', residence: 'Résidence du Moulin', clos: 'Le clos Marguerite', jardins: 'Les Jardins du Moulin', square: 'Square des Cabrioles' };

/* Le plan. L'axe du boulevard [x, z, demi-largeur], de S1 (le bout de la rue de la Croix-Verte) à S2 (le bout de l'avenue du
   Stade) ; il passe au sud de la maison d'hôtes (z = 133), au nord du puits, entre l'auberge (z = 138) et le moulin (z =
   144,5). La placette : la place partagée, de P0 à P1. */
const AXE = [[-89, 134, 2.6], [-84, 134.15, 2.65], [-79, 135, 2.7], [-74, 136, 2.7], [-69.5, 136.5, 2.7], [-62, 136.9, 2.7], [-57, 138, 2.7], [-52.5, 139.9, 2.6], [-48.5, 141.1, 2.5], [-43, 141.45, 2.5], [-37, 141.35, 2.5], [-32, 140.6, 2.7], [-26, 139.3, 3], [-20, 138.4, 3.1], [-14, 138, 3.1], [3, 138, 3.1]];
const P0 = -69.5, P1 = -31;
// la même ligne, lissée (Catmull-Rom), un point tous les mètres et demi dans les courbes
const LISSE = (() => {
  const o = [], n = AXE.length, cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  for (let i = 0; i < n - 1; i++) {
    const a = AXE[Math.max(0, i - 1)], b = AXE[i], c = AXE[i + 1], d = AXE[Math.min(n - 1, i + 2)], k = i === n - 2 ? 1 : Math.ceil((c[0] - b[0]) / 1.5);
    for (let j = 0; j < k; j++) o.push([0, 1, 2].map(m => cr(a[m], b[m], c[m], d[m], j / k)));
  }
  o.push([...AXE[n - 1]]); return o;
})();
// l'axe en x : [z, demi-largeur] ; le milieu des trottoirs, au nord et au sud
const enX = x => { let i = 0; while (i < LISSE.length - 2 && LISSE[i + 1][0] < x) i++; const [a, b] = [LISSE[i], LISSE[i + 1]], t = Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
export const PLAN_M = { axe: AXE, ligne: LISSE, s1: [-89, 134], s2: [3, 138], placette: { x0: P0, x1: P1, z0: 123.6, z1: 144.2 }, enX };
// le nu des clôtures : au nord, au sud (derrière la bande plantée)
const ZN = 133.1, ZS = 144.4;

/* ---------------------------------------------------------------- les panneaux (l'atlas des enseignes, monde.js) */
const RENCONTRE = (c, W, H) => { // (la zone de rencontre : une maison, un piéton, une voiture, en blanc sur bleu)
  c.fillStyle = '#1f4e8c'; c.fillRect(0, 0, W, H); c.strokeStyle = '#f4f1ea'; c.lineWidth = 4; c.strokeRect(5, 5, W - 10, H - 10); c.fillStyle = '#f4f1ea';
  c.beginPath(); c.moveTo(W * 0.58, H * 0.34); c.lineTo(W * 0.74, H * 0.18); c.lineTo(W * 0.9, H * 0.34); c.lineTo(W * 0.9, H * 0.6); c.lineTo(W * 0.58, H * 0.6); c.fill();
  c.beginPath(); c.arc(W * 0.28, H * 0.24, H * 0.075, 0, 7); c.fill(); c.fillRect(W * 0.21, H * 0.33, W * 0.14, H * 0.22); c.fillRect(W * 0.2, H * 0.52, W * 0.055, H * 0.26); c.fillRect(W * 0.31, H * 0.52, W * 0.055, H * 0.26);
  c.fillRect(W * 0.46, H * 0.74, W * 0.44, H * 0.1); c.fillRect(W * 0.54, H * 0.67, W * 0.25, H * 0.09); c.beginPath(); c.arc(W * 0.55, H * 0.85, H * 0.045, 0, 7); c.arc(W * 0.81, H * 0.85, H * 0.045, 0, 7); c.fill();
};
const BOIS_PEINT = (l1, l2, fond = '#5b6b3a') => (c, W, H) => {
  c.fillStyle = fond; c.fillRect(0, 0, W, H); c.strokeStyle = '#efe6d3'; c.lineWidth = 4; c.strokeRect(6, 6, W - 12, H - 12);
  c.fillStyle = '#efe6d3'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `italic ${H * 0.22}px Georgia, serif`; c.fillText(l1, W / 2, H * 0.32); c.font = `bold ${H * (l2.length > 11 ? 0.235 : 0.3)}px Georgia, serif`; c.fillText(l2, W / 2, H * 0.67);
};
const LETTRES = (t, encre = '#3b3f46', fond = '#efe7d6') => (c, W, H) => { c.fillStyle = fond; c.fillRect(0, 0, W, H); c.fillStyle = encre; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${H * 0.56}px Georgia, serif`; c.fillText(t, W / 2, H * 0.54); };

export function* construireMidi(K) {
  const { atlas, plan, planter, contact } = K;
  const lieux = { maisons: [], garees: [], flaques: [], noms: NOMS, mobilier: [], fenetres: [], reperes: [], vie: {}, plan: PLAN_M }, reseau = [], garees = lieux.garees;
  const { rr, zone, ouvrir, repere, mailler, boite, sansHerbe, feuillage, bois, sole, bordure, ruban, couronne, poserLogis, boiteAuxLettres, poubelle, corbeille, panneau, lampadaire, reverbere, arbre, banc, rangee, COUL_BOITES, pioche, lot, terrain, terrasse, abri, potager, fruitier, bucher, linge } =
    outilsQuartier(K, { rang: 9, graine: 271226, sols: SOLS_M, lieux, vie: lieux.vie });
  const ZONES = [zone('Le boulevard du Midi'), zone('Le Midi, au bord de l\'avenue')];
  let H = null, NF = 200; // (NF : le numéro du prochain logement d'une résidence, pour ses fenêtres : habitants.js)

  /* -- une bande le long du boulevard, entre deux écarts à la chaussée (s : 1 au nord, -1 au sud ; e0, e1 : depuis le bord
     de la chaussée), de x0 à x1 ; sa dalle, sa nature ; et une bordure */
  const points = (x0, x1) => { const L = LISSE.filter(p => p[0] > x0 + 0.05 && p[0] < x1 - 0.05), b = x => { const [z, d] = enX(x); return [x, z, d]; }; return [b(x0), ...L, b(x1)]; };
  const ecarte = (P, s, e) => P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = s * (p[2] + e); return [p[0] + (b[1] - a[1]) / l * k, p[1] - (b[0] - a[0]) / l * k]; });
  const bande = (x0, x1, s, e0, e1, c, ty, dy, nature) => {
    const P = points(x0, x1), A = ecarte(P, s, e0), Bq = ecarte(P, s, e1), at = new Atelier();
    for (let i = 0; i < P.length - 1; i++) {
      const Q = [A[i], A[i + 1], Bq[i + 1], Bq[i]]; at.quad(...Q.map(([x, z]) => [x, dy, z]), c, ty, [0, 1, 0]);
      if (nature) { dalle(Q, dy); const xs = Q.map(q => q[0]), zs = Q.map(q => q[1]), R = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)]; sansHerbe(...R, 0.15); SOLS_M.push([...R, nature]); }
    }
    H.S.push(...at.geos());
  };
  const barres = (L, h, l, c, y) => { for (let i = 0; i < L.length - 1; i++) { const [a, b] = [L[i], L[i + 1]], n = Math.hypot(b[0] - a[0], b[1] - a[1]); H.S.push(B(n + 0.03, h, l, c, (a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, -Math.atan2(b[1] - a[1], b[0] - a[0]))); } };
  const trottoir = (x0, x1, s, l) => { bande(x0, x1, s, 0, l, TROTT, T.paves, 0.12, 'paves'); barres(ecarte(points(x0, x1), s, 0), 0.15, 0.14, BORD, 0.055); barres(ecarte(points(x0, x1), s, l), 0.12, 0.06, BORD, 0.05); };
  const peint = (x0, z0, x1, z1) => H.S.push(B(x1 - x0, 0.012, z1 - z0, LIGNE, (x0 + x1) / 2, 0.046, (z0 + z1) / 2));
  const passage = (x, l = 2.4) => { const [z, d] = enX(x); for (let k = 0, n = Math.floor((2 * d - 0.3) / 0.84); k < n; k++) peint(x - l / 2, z - d + 0.3 + k * 0.84, x + l / 2, z - d + 0.8 + k * 0.84); };
  const zT = (x, s, l = 0.9) => { const [z, d] = enX(x); return z - s * (d + l); }; // (un point du trottoir)

  /* -- écrire sur une façade : le repère d'une maison posée q (u le long de la façade, e devant elle) */
  const pt = (q, u, e) => [q.x + u * Math.cos(q.rot) + (q.d / 2 + e) * Math.sin(q.rot), q.z + (q.d / 2 + e) * Math.cos(q.rot) - u * Math.sin(q.rot)];
  const pose = (q, geos, dest = H.G) => { for (const g of geos) { if (q.rot) tournerY(g, q.rot); deplacer(g, q.x + q.d / 2 * Math.sin(q.rot), 0, q.z + q.d / 2 * Math.cos(q.rot)); dest.push(g); } };
  const bte = (q, u0, u1, e0, e1, haut = false, h = 0) => boite(...pt(q, u0, e0), ...pt(q, u1, e1), haut, h);
  // une grande vitre dans son cadre (dans le repère de la façade) ; notée si elle est éteinte : on l'allume le soir
  const vitre = (q, G, u, y, l, h, cadre = ANTH, n = 1, e = 0, logement = null) => {
    G.push(B(l, h, 0.08, cadre, u, y, e + 0.015));
    const w = (l - 0.08) / n;
    for (let k = 0; k < n; k++) {
      const uk = u - l / 2 + 0.04 + (k + 0.5) * w, on = rr() < 0.16; G.push(B(w - 0.07, h - 0.14, 0.1, on ? '#4a3a2a' : VITRE, uk, y, e + 0.02));
      if (!on) { const [x, z] = pt(q, uk, e + 0.072); lieux.fenetres.push([x, y, z, q.rot, w - 0.07, h - 0.14, q.quartier, logement ?? lieux.maisons.length]); }
    }
  };
  const sapin = (x, z, y = 0, k = 1) => {
    H.G.push(C(0.34 * k, 0.26 * k, 0.5 * k, 8, '#9a5a3e', x, y + 0.25 * k, z)); for (const [r, h, yy, c] of [[0.95, 1.1, 1.05, '#2f5d3a'], [0.72, 1.0, 1.75, '#35663f'], [0.46, 0.9, 2.4, '#3d6b3a']]) H.G.push(feuillage(C(0, r * k, h * k, 8, c, x, y + yy * k, z), c));
    for (let i = 0; i < 14; i++) { const a = i * 2.4, yy = 0.75 + i * 0.13, r0 = 0.86 * (1 - (yy - 0.5) / 2.5) + 0.05; H.D.push(S(0.055 * k, ['#b8202a', '#d6a92a', '#e9ecef'][i % 3], x + Math.cos(a) * r0 * k, y + yy * k, z + Math.sin(a) * r0 * k)); }
    H.D.push(S(0.08 * k, '#d6a92a', x, y + 2.9 * k, z)); boite(x - 0.45 * k, z - 0.45 * k, x + 0.45 * k, z + 0.45 * k); contact.tache(x, z, 0.9 * k, 0.9 * k, 0.3, y + 0.03);
  };
  const buis = (x, z, r = 0.45, y = 0) => { H.G.push(feuillage(S(r, BUIS, x, y + r * 0.95, z, 1, 0.95, 1, 1), BUIS)); boite(x - r * 0.9, z - r * 0.9, x + r * 0.9, z + r * 0.9); };
  const pot = (x, z, y = 0) => { H.D.push(C(0.2, 0.15, 0.34, 8, '#9a5a3e', x, y + 0.17, z), feuillage(S(0.25, BUIS, x, y + 0.5, z, 1, 0.9, 1), BUIS)); };
  const graminee = (x, z, k = 1) => { const c = ['#b39a5e', '#a98f58', '#8f8a5a'][Math.floor(rr() * 3)]; for (let i = 0; i < 5; i++) { const a = i * 1.26 + rr(); H.D.push(feuillage(C(0, 0.07 * k, 0.9 * k, 4, c, x + Math.cos(a) * 0.12 * k, 0.42 * k, z + Math.sin(a) * 0.12 * k), c)); } };
  const haieX = (x0, z0, x1, z1, h, c = HAIE) => lot(x0, z1, 0, x1 - x0, z1 - z0).haie(0, x1 - x0, 0, z1 - z0, h, c);
  const murX = (x0, z0, x1, z1, h, c, chap) => lot(x0, z1, 0, x1 - x0, z1 - z0).mur(0, x1 - x0, 0, z1 - z0, h, c, chap);

  H = ouvrir(ZONES[0], 0);
  yield;
  boulevard(); residence(); pavillons(); jardins(); square();
  yield;
  H = ouvrir(ZONES[1], 1);
  clos(); ville(); perche(); architecte();
  yield;
  vie();
  lieux.reseau0 = reseau; // (ses lignes : le banc midi les retire pour comparer)
  yield;
  const groupes = mailler(ZONES); // (les sols jusqu'à 250 m : d'en haut, de la colline, les rues ne s'effacent pas)
  // (de près à moins de 125 m : ni de la cour du domaine, ni de la place du bourg)
  return { lieux, reseau, groupes };

  /* ================================================================ le boulevard du Midi */
  function boulevard() {
    // la chaussée : l'enrobé jusqu'à la placette, puis de la placette à l'avenue ; une ligne de pavés à chaque seuil
    ruban([[-89.4, 134, 2.6], ...points(-89, P0)], ENR, T.enrobe, 0.04, 'asphalte'); ruban([...points(P1, 3), [3.4, 138, 3.1]], ENR, T.enrobe, 0.04, 'asphalte');
    plan.push({ t: 'l', pts: AXE.map(p => [p[0], p[1]]), c: '#5d6068', w: 5.6 });
    // la place partagée : des petits pavés de la maison d'hôtes au moulin, d'un seul niveau (ni trottoir ni bordure) ; la voie
    // s'y lit à ses pavés plus clairs entre deux files de pierre
    for (const [x0, z0, x1, z1] of [[P0, 133.95, -48.1, 142.6], [-59.6, 123.6, -48.1, 133.95], [-48.1, 138.04, P1, 144.2], [-39.9, 135.6, P1, 138.04]]) { sole(x0, z0, x1, z1, PETITS, 0.05, T.petitsPaves, 'paves'); plan.push({ t: 'r', x0, z0, x1, z1, c: '#b9ad97' }); }
    ruban(points(P0, P1), PETITS2, T.petitsPaves, 0.056, 'paves');
    for (const s of [1, -1]) bande(P0, P1, s, -0.22, 0.02, PAVE, T.paves, 0.062);
    for (const x of [P0, P1]) { const [z, d] = enX(x); H.S.push(B(0.5, 0.02, 2 * d, PAVE, x, 0.056, z)); }
    // les trottoirs : à l'ouest, des deux côtés, jusqu'à la placette ; à l'est, au nord (ouvert devant le parking de la
    // résidence) et au sud (ouvert devant le chemin des jardins)
    trottoir(-89, -72.4, 1, 1.5); trottoir(-89, -71, -1, 1.5);
    for (const [a, b] of [[P1, -18.7], [-13.3, 3]]) trottoir(a, b, 1, 1.8);
    for (const [a, b] of [[P1, -24.7], [-21.3, 3]]) trottoir(a, b, -1, 1.8);
    // l'axe en pointillés, à l'est ; les passages piétons : au bout de la rue de la Croix-Verte, devant le square, au
    // cimetière
    for (const x of [-11, -5]) peint(x, 137.94, x + 3, 138.06);
    passage(-80.5); passage(-16.2);
    for (let k = 0; k < 7; k++) peint(14.3, 134.9 + 0.3 + k * 0.84, 16.7, 134.9 + 0.8 + k * 0.84);
    // le réseau : le boulevard ; le chemin des Grands Champs y descend en biais vers l'ouest, l'arrêt de l'auberge vers l'est.
    // Il compte un dixième de plus que sa longueur : par lui, le bourg serait à trois mètres près aussi loin de l'auberge que
    // par la départementale (la tournée garde son chemin) ; les deux bouts du chemin de terre comptent bien davantage : du domaine, on va à la
    // Croix-Verte par la rue des Carriers, pas par la terre et la placette au pas
    reseau.push({ cout: 1.1, points: [[-89, 134], [-84, 134.15], [-79, 135], [-74, 136], [-63.5, 136.8], [-57, 138], [-47.5, 141.25], [-37, 141.35], [-32, 140.6], [-26, 139.3], [-20, 138.4], [-14, 138], [3, 138], [7, 138]] },
      { cout: 3.5, points: [[-55, 124], [-55.6, 129.5], [-58.5, 134.6], [-63.5, 136.8]] }, { cout: 4.5, points: [[-53.2, 134.5], [-51.4, 138.4], [-47.5, 141.25]] });
    repere('boulevard-midi', NOMS.boulevard, 'rue', -9, 138); repere('midi', NOMS.quartier, 'quartier', -8, 146); repere('placette-champs', NOMS.placette, 'lieu', -56, 134.5);
    // l'éclairage : des lampadaires dans la rue, des réverbères de fonte sur la placette
    lampadaire(-78.6, zT(-78.6, 1, 1.25), 0, 1, 0.12); lampadaire(-28.6, zT(-28.6, -1, 1.5), 0, -1, 0.12); lampadaire(-9.4, 142.6, 0, -1, 0.12);
    reverbere(-64.6, 141.4, 0, -1, 0.05); reverbere(-50.0, 144.3, 0, -1, 0.0); reverbere(-58.9, 125.4, 1, 0, 0.05); reverbere(-39.3, 137.2, 1, 0, 0.05);
    // l'alignement : des tilleuls dans la bande plantée du sud, au nord là où le trottoir s'écarte des clôtures ; à l'ouest
    for (const x of [-31.9, -18.6, -10.9]) arbre('tilleul', x, x < -20 ? 145.4 : 143.75, 6.6, 1.9);
    arbre('tilleul', -24.6, 134.5, 6.4, 1.8);
    arbre('tilleul', -81.6, 129.6, 7, 2.1); arbre('erable', -75.6, 129.4, 7.4, 2.2);
    for (const [x, z] of [[-68.6, 140.6], [-33.2, 136.6]]) { H.S.push(teinter(C(0.95, 0.95, 0.08, 12, '#6b5a48', x, 0.05, z), '#6b5a48', T.terre)); arbre('tilleul', x, z, 6.2, 1.7); }
    // au nord, avant la maison d'hôtes : un banc, la boîte à livres (une petite armoire vitrée sur son pied)
    banc(-78.6, 131.2, 0);
    { const x = -76.4, z = 131.3; H.G.push(bois(B(0.1, 0.9, 0.1, BOIS, x, 0.45, z), BOIS), bois(B(0.8, 0.85, 0.36, '#8e2a3b', x, 1.3, z), '#8e2a3b'), ...toit(0.8, 0.36, 0.2, ARD[0], x, 1.72, z, false, { mur: '#8e2a3b', egout: 0.08, rive: 0.06, ep: 0.05 })); H.D.push(B(0.68, 0.7, 0.02, VITRE, x, 1.3, z + 0.18)); for (let k = 0; k < 9; k++) H.D.push(B(0.05, 0.2 + 0.05 * (k % 3), 0.02, ['#c8553d', '#5f8a87', '#d6a92a', '#efe7d6'][k % 4], x - 0.28 + k * 0.07, k % 2 ? 1.1 : 1.45, z + 0.192)); boite(x - 0.42, z - 0.2, x + 0.42, z + 0.2); }
    corbeille(-74.9, 131.4); corbeille(-30.2, zT(-30.2, -1, 1.45), 0.12); corbeille(-51.6, 143.9, 0);
    // les plaques et les panneaux : le nom du boulevard à ses deux bouts, la zone de rencontre à chaque entrée de la placette
    const pan = (x, z, faces, y0 = 0.12) => {
      const F = [], G = [B(0.06, 2.75, 0.06, '#8d9196', x, y0 + 1.37, z)];
      for (const [w, h, d, l, hh, y, cap] of faces) { const nx = Math.sin(cap), nz = Math.cos(cap); atlas.poser(w, h, d, l, hh, x + nx * 0.05, y0 + y, z + nz * 0.05, cap); F.push(atlas.dernier); G.push(B(l + 0.03, hh + 0.03, 0.03, '#8d9196', x + nx * 0.03, y0 + y, z + nz * 0.03, cap)); }
      return panneau(x, z, F, ...G);
    };
    const PL = cap => [256, 96, PLAQUE('BOULEVARD', 'DU MIDI'), 0.9, 0.32, 2.5, cap], ZR = cap => [96, 96, RENCONTRE, 0.6, 0.6, 2.2, cap];
    pan(-82.7, zT(-82.7, 1, 1.3), [PL(0)]); pan(2.75, 133.4, [PL(0)]);
    pan(-72.6, zT(-72.6, -1, 1.25), [ZR(-Math.PI / 2)]); pan(-29.6, 135.7, [ZR(Math.PI / 2)]); pan(-58.9, 124.2, [ZR(Math.PI)], 0.05);
    lieux.boulevard = { nord: x => zT(x, 1), sud: x => zT(x, -1) };
  }

  /* ================================================================ la résidence du Moulin
     Deux étages sur rez-de-chaussée, neuf logements : la cage d'escalier au milieu, bardée de bois ; de chaque côté, deux
     travées de séjours ouverts au sud sur un balcon ; un toit d'ardoise bas. Devant, le parking derrière sa haie. Au nord, rien avant z = 116,4 : l'enjambeur
     tourne au bout des rangs des Grands Champs, jusqu'à 5 m de la vigne (mission2.js : TOUR). */
  function residence() {
    const w = 20.6, d = 8.4, h = 8.6, x = -26.6, z = 120.6, y1 = 2.85, q = { id: 'residence', x, z, y: 0, rot: 0, w, d, h, x0: x - w / 2, z0: z - d / 2, x1: x + w / 2, z1: z + d / 2, faite: h + 2.6, quartier: 0, feu: false };
    const zf = q.z1, G = [], D = [], MUR = NEUFS[2], BAS = '#e3dac6';
    for (const l of [H.G, H.LO]) l.push(B(w, h, d, MUR, x, h / 2, z), ...toit(w, d, 2.5, ARD[2], x, h, z, false, { mur: MUR, egout: 0.45, rive: 0.2, ep: 0.18, dessous: '#e9ecef' }));
    H.G.push(B(w + 0.08, 0.5, d + 0.08, BAS, x, 0.2, z));
    // la cage d'escalier : un avant-corps bardé, sa bande vitrée, son auvent, la porte vitrée, l'interphone
    G.push(bois(B(3.4, h + 0.5, 0.7, CEDRE, 0, (h + 0.5) / 2, 0.35), CEDRE), B(3.6, 0.14, 0.9, ANTH, 0, h + 0.55, 0.42), B(2.8, 0.12, 1.5, ANTH, 0, 2.62, 1.3), B(0.08, 2.6, 0.08, ANTH, -1.3, 1.3, 1.95), B(0.08, 2.6, 0.08, ANTH, 1.3, 1.3, 1.95));
    H.LO.push(B(3.4, h + 0.5, 0.7, CEDRE, x, (h + 0.5) / 2, zf + 0.35));
    vitre(q, G, 0, 1.15, 1.9, 2.3, ANTH, 2, 0.7); for (const y of [4.35, 7.2]) vitre(q, G, 0, y, 1.3, 2.0, ANTH, 1, 0.7);
    D.push(B(0.16, 0.26, 0.04, '#c9ccd1', 1.25, 1.35, 0.73));
    for (const s of [-1, 1]) for (const [k, u0] of [3.95, 8.05].entries()) for (let n = 0; n < 3; n++) {
      const u = s * u0, y = n * y1, lg = NF + (k + (s > 0 ? 2 : 0)) * 3 + n, vert = ['#5f8a87', '#c8553d', '#d6a92a', '#6b7f99'][(k + n + (s > 0 ? 1 : 0)) % 4];
      vitre(q, G, u - 0.55, y + 1.2, 2.2, 2.15, PVC, 2, 0, lg); vitre(q, G, u + 1.25, y + 1.55, 0.95, 1.25, PVC, 1, 0, lg);
      if (rr() < 0.4) G.push(B(2.06, 0.7, 0.03, '#dfe1e0', u - 0.55, y + 1.9, 0.09));
      if (!n) { // le rez-de-chaussée : une petite terrasse de dalles derrière une haie basse
        sole(x + u - 1.95, zf + 0.02, x + u + 1.95, zf + 1.5, PAVE, 0.05, T.paves, 'paves'); haieX(x + u - 1.95, zf + 1.5, x + u + 1.95, zf + 1.85, 0.9, k ? HAIE2 : LAURIER);
        continue;
      }
      // le balcon : sa dalle, le garde-corps (un cadre d'acier, des barreaux ; une travée sur deux, un panneau de couleur)
      const yb = y - 0.02; G.push(B(3.9, 0.18, 1.45, '#dfdcd2', u, yb, 0.72), B(3.9, 0.05, 0.05, ANTH, u, yb + 1.08, 1.4), B(3.9, 0.04, 0.04, ANTH, u, yb + 0.2, 1.4));
      for (const e of [-1.93, 1.93]) G.push(B(0.05, 0.05, 1.4, ANTH, u + e, yb + 1.08, 0.7), B(0.05, 1.0, 0.05, ANTH, u + e, yb + 0.59, 1.4));
      G.push(B(1.3, 0.8, 0.03, vert, u + (k ? 1.2 : -1.2) * s, yb + 0.64, 1.4));
      for (let i = -12; i <= 12; i++) D.push(B(0.018, 0.86, 0.018, ANTH, u + i * 0.155, yb + 0.64, 1.4)); for (const e of [-1.93, 1.93]) for (let i = 1; i < 8; i++) D.push(B(0.018, 0.86, 0.018, ANTH, u + e, yb + 0.64, i * 0.17));
      // ce qu'on y pose : une table et une chaise, des pots, un vélo d'enfant, du linge
      const o = (k + n + (s > 0 ? 2 : 0)) % 4;
      if (o === 0) D.push(C(0.3, 0.3, 0.04, 10, '#e9ecef', u - 0.9, yb + 0.8, 0.75), C(0.03, 0.03, 0.7, 5, ANTH, u - 0.9, yb + 0.45, 0.75), B(0.4, 0.04, 0.4, vert, u - 0.2, yb + 0.52, 0.8), B(0.04, 0.42, 0.4, vert, u, yb + 0.74, 0.8));
      else if (o === 1) for (const e of [-1.5, -1.0, 0.9]) D.push(C(0.16, 0.12, 0.28, 8, '#9a5a3e', u + e, yb + 0.23, 1.15), feuillage(S(0.2, BUIS, u + e, yb + 0.5, 1.15), BUIS));
      else if (o === 2) { D.push(B(1.4, 0.02, 0.02, '#c9ccd1', u - 0.2, yb + 1.3, 0.9)); for (const [e, c, l] of [[-0.6, '#f4f1ea', 0.5], [0, '#b9c7d6', 0.36], [0.4, '#e6c9c0', 0.3]]) D.push(B(l, 0.55, 0.02, c, u - 0.2 + e, yb + 1.02, 0.9)); }
      else for (let i = 0; i < 12; i++) D.push(S(0.03, ['#b8202a', '#d6a92a', '#e9ecef', '#2f6b4a'][i % 4], u - 1.8 + i * 0.33, yb + 1.0 - 0.09 * Math.sin(i / 11 * Math.PI * 3) ** 2, 1.44)); // (une guirlande de boules)
    }
    pose(q, G); pose(q, D, H.D);
    // l'arrière (au nord, sur les vignes) : les cuisines et les chambres
    { const n = { ...q, rot: Math.PI }, N = []; for (const u of [-8.6, -5.6, -2.9, 2.9, 5.6, 8.6]) for (let k = 0; k < 3; k++) vitre(n, N, u, 1.55 + k * y1, 1.1, 1.2, PVC, 1, 0, NF + 12 + k); pose(n, N); }
    // un pignon : le nom de la résidence, en lettres sur l'enduit ; un autre sur l'auvent
    atlas.poser(512, 64, LETTRES(NOMS.residence, '#3b3f46', '#f1ebdf'), 3.4, 0.42, x + 5.9, 8.18, zf + 0.03, 0);
    H.G.push(B(0.6, 0.5, 0.6, MUR, x - 5, h + 2.55, z), B(0.72, 0.07, 0.72, '#4a4d55', x - 5, h + 2.84, z), B(0.6, 0.5, 0.6, MUR, x + 5, h + 2.55, z), B(0.72, 0.07, 0.72, '#4a4d55', x + 5, h + 2.84, z));
    boite(q.x0, q.z0, q.x1, q.z1, true); bte(q, -1.75, 1.75, 0, 0.75, true); for (const u of [-1.3, 1.3]) bte(q, u - 0.08, u + 0.08, 1.87, 2.03);
    contact.jupe(q.x0, q.z0, q.x1, q.z1, 1.0, 0.45, 0.06); plan.push({ t: 'b', x0: q.x0, z0: q.z0, x1: q.x1, z1: q.z1 }); sansHerbe(q.x0, q.z0, q.x1, q.z1, 0.4);
    lieux.maisons.push(q); NF += 20;
    // devant : le trottoir de l'entrée, le parking (l'allée, trois places en long contre la haie du boulevard), son entrée
    const zp = 126.85, xa = -37.6, xb = -18.6;
    sole(xa, zp, -13.4, 132.5, ENR, 0.04, T.enrobe, 'asphalte'); sole(-18.6, 132.5, -13.4, 135.2, ENR, 0.04, T.enrobe, 'asphalte'); plan.push({ t: 'r', x0: xa, z0: zp, x1: -13.4, z1: 132.5, c: '#5d6068' });
    sole(x - 1.7, zf + 0.7, x + 1.7, zp, TROTT, 0.12, undefined, 'paves'); bordure(xa, zp, x - 1.8, zp); bordure(x + 1.8, zp, -13.4, zp);
    for (let k = 0; k <= 3; k++) H.S.push(B(0.1, 0.012, 2.1, LIGNE, xa + 0.4 + k * 5.6, 0.046, 131.4)); H.S.push(B(16.9, 0.012, 0.1, LIGNE, xa + 8.8, 0.046, 130.35), B(19, 0.15, 0.16, BORD, -28.1, 0.055, 132.5));
    haieX(-37.9, 132.65, xb, ZN + 0.1, 1.05, LAURIER); haieX(-38.4, 116.5, -37.9, 132.65, 1.5, HAIE);
    for (const [k, c, cap] of [[0, '#5c6f8a', Math.PI / 2], [1, '#e9e6de', Math.PI / 2], [2, '#8a3a32', -Math.PI / 2]]) garees.push([xa + 3.2 + k * 5.6, 131.45, cap, c, 0.04]);
    // l'abri des vélos et des bacs, au pignon de l'est ; les bacs de la résidence
    { const ax = -14.75, az = 122.6; H.G.push(...toit(2.5, 3.2, 0.3, ARD[1], ax, 2.1, az, true, { mur: CEDRE, egout: 0.12, rive: 0.12, ep: 0.08 })); for (const [dx, dz] of [[-1.15, -1.5], [1.15, -1.5], [-1.15, 1.5], [1.15, 1.5]]) { H.G.push(bois(B(0.1, 2.1, 0.1, CEDRE, ax + dx, 1.05, az + dz), CEDRE)); boite(ax + dx - 0.08, az + dz - 0.08, ax + dx + 0.08, az + dz + 0.08); } for (let k = 0; k < 7; k++) H.G.push(bois(B(2.3, 0.14, 0.04, CEDRE, ax, 0.3 + k * 0.26, az - 1.5), CEDRE)); boite(ax - 1.15, az - 1.58, ax + 1.15, az - 1.42); sansHerbe(ax - 1.4, az - 1.8, ax + 1.3, az + 1.8, 0.1);
      sole(ax - 1.3, az - 1.6, ax + 1.25, zp, BETON, 0.05, T.lisse, 'paves'); poubelle(ax - 0.75, az - 0.9, 0, false, 0.05, true); poubelle(ax, az - 0.9, 0, true, 0.05, true); poubelle(ax + 0.75, az - 0.9, 0, false, 0.05); lieux.bacsRes = [ax, az + 0.2]; }
    sapin(x + 2.5, zf + 1.1, 0, 0.7); reverbere(-19.4, 126.6, 0, 1); arbre('erable', -14.8, 118.4, 6.8, 1.9);
    lieux.residence = { porte: [x, zf + 1.35], x, zf, zp }; repere('residence-moulin', NOMS.residence, 'lieu', -16, 131);
  }

  /* ================================================================ deux pavillons du boulevard */
  function pavillons() {
    const HA = (c = HAIE, h = 1.6) => ({ g: 'haie', h, c });
    // au nord : le pavillon récent, un cube clair à étage, pignon sur rue, une aile bardée de bois (le garage)
    terrain({ id: 'cube', pos: [-12.9, ZN], rot: 0, larg: 15.8, P: 16.6, F: 6.2, uc: 10.6, cour: [1.6, 5.4, 6.15], clot: { g: 'mur', h: 0.75, c: '#e9ecef', chap: '#cfc3a8', pg: 'fer', cgp: ANTH, piliers: false }, g: PAVE, gT: T.paves, gris: true, jaune: true, garee: '#c8553d', gareeV: 3.0, bal: 13.0,
      maison: { w: 7.2, d: 7.8, h: 5.5, st: 'n', surZ: true, mur: '#e9ecef', toit: ARD[0], ht: 2.0, menuis: ANTH, porteC: '#d6a92a', chem: [[2.4, -1.5]], couronne: true, ouv: [{ f: 'S', u: -2.2, t: 'p' }, { f: 'S', u: 1.3, t: 'f', l: 2.4, h: 1.5 }, { f: 'S', u: -1.8, y: 4.2, t: 'f', l: 1.0 }, { f: 'S', u: 1.6, y: 4.2, t: 'f', l: 1.6 }, { f: 'E', u: 0.6, t: 'f', l: 1.4 }, { f: 'E', u: -1.6, y: 4.2, t: 'f' }, { f: 'N', u: 0, t: 'b', l: 3.4 }, { f: 'N', u: -1.6, y: 4.2, t: 'f' }, { f: 'N', u: 1.6, y: 4.2, t: 'f' }, { f: 'O', u: -1.4, y: 4.4, t: 'f', l: 0.9 }] },
      annexes: [{ id: 'cube-aile', uc: 4.0, F: 6.2, maison: { w: 5.9, d: 6.4, h: 2.7, st: 'n', mur: CEDRE, toit: ARD[1], ht: 1.3, menuis: ANTH, garageC: ANTH, socle: false, solaire: [[1, -2.2, 0.6, 0.2, 0.75]], ouv: [{ f: 'S', u: -0.5, t: 'g', l: 2.6 }, { f: 'O', u: 0, t: 'f', l: 1.0, h: 0.7, y: 1.8 }, { f: 'N', u: 0, t: 'f' }] } }],
      cotes: { g: HA(HAIE2, 1.5), g0: 0.8, d: HA(LAURIER, 1.5), d0: 0.4, f: HA(HAIE, 1.7) },
      plus: Lt => { Lt.sol2(1.6, 5.4, -0.25, 0, PAVE, 0.05, T.paves, 'paves'); terrasse(Lt, 8.4, 13.6, 14.05, 15.85); fruitier(Lt, 3.6, 14.4, 3.8); for (const [u, v] of [[7.4, 2.0], [8.0, 3.2], [13.8, 2.2], [13.2, 3.6]]) graminee(...Lt.W(u, v)); } });
    // au sud : le pavillon des années soixante-dix, bas et long, crépi crème et parement de pierre, volets de bois, le garage
    // accolé ; la niche et son chien, le portique
    terrain({ id: 'soixante', pos: [2.9, ZS], rot: Math.PI, larg: 13.2, P: 20, F: 6.4, uc: 5.0, cour: [9.5, 12.7, 6.35], clot: { g: 'mur', h: 0.7, c: MOELLONS[1], chap: APPUI, pg: 'fer', cgp: '#e9ecef' }, g: '#b4b0a7', gT: T.paves, garee: '#5f7a5a', gareeV: 3.6, yT: 0, bal: 7.4,
      maison: { w: 9.4, d: 8.2, h: 2.9, st: 'n', mur: '#ead9bb', toit: ARD[1], ht: 2.0, volets: '#7a4a2a', porteC: '#7a4a2a', chem: [[-2.8, 1.2]], ouv: [{ f: 'S', u: 0.2, t: 'p' }, { f: 'S', u: -2.9, t: 'f', l: 1.8 }, { f: 'S', u: 2.7, t: 'f', l: 1.2 }, { f: 'N', u: -1.8, t: 'b', l: 2.8 }, { f: 'N', u: 2.4, t: 'f', l: 1.2 }, { f: 'O', u: 0, t: 'f', l: 1.0 }] },
      annexes: [{ id: 'soixante-garage', uc: 11.2, F: 7.0, maison: { w: 3.2, d: 6.6, h: 2.4, st: 'n', mur: '#ead9bb', toit: ARD[1], ht: 1.0, socle: false, garageC: '#7a4a2a', ouv: [{ f: 'S', u: 0, t: 'g', l: 2.5 }, { f: 'E', u: 0, t: 'o' }] } }],
      cotes: { g: HA(HAIE2, 1.6), g0: 0.8, d: HA(HAIE, 1.6), d0: 0.8, f: HA(LAURIER, 1.7) },
      plus: (Lt, m) => {
        pose(m, [B(1.5, 2.6, 0.09, MOELLONS[0], -1.05, 1.45, 0.02), B(5.0, 0.14, 1.5, '#e9ecef', 0.6, 2.72, 0.75), C(0.06, 0.06, 2.65, 8, '#e9ecef', 2.7, 1.32, 1.35), C(0.06, 0.06, 2.65, 8, '#e9ecef', -1.6, 1.32, 1.35)]); // (le porche)
        for (const u of [2.7, -1.6]) bte(m, u - 0.08, u + 0.08, 1.27, 1.43);
        Lt.sol2(9.5, 12.7, -1.5, 0, '#b4b0a7', 0.05, T.paves, 'paves');
        Lt.sol2(4.7, 5.9, -1.5, 0, '#bdb19b', 0.05); terrasse(Lt, 3.0, 8.4, 14.8, 17.4); abri(Lt, 11.0, 17.2);
        for (const u of [1.7, 3.2]) buis(...Lt.W(u, 3.0), 0.55); 
        const [nx, nz] = Lt.W(8.4, 3.4); H.G.push(bois(B(1.0, 0.7, 0.9, '#8e3b2e', nx, 0.4, nz), '#8e3b2e'), ...toit(1.0, 0.9, 0.35, ARD[0], nx, 0.75, nz, true, { mur: '#8e3b2e', egout: 0.08, rive: 0.06, ep: 0.05 })); H.D.push(B(0.42, 0.5, 0.02, '#1d1d1f', nx, 0.3, nz - 0.46)); boite(nx - 0.5, nz - 0.45, nx + 0.5, nz + 0.45);
        lieux.niche = { x: nx, z: nz - 1.25 };
      } });
  }

  /* ================================================================ les Jardins du Moulin
     Au sud du moulin, de part et d'autre d'un sentier : six jardins ouvriers, chacun son cabanon, son récupérateur d'eau,
     ses planches de légumes d'hiver ; à l'entrée, le verger partagé, sa pompe et son banc. Le chemin de gravier descend
     jusqu'à la vieille grange du moulin. */
  function jardins() {
    // le chemin de la grange (le grand passage de la voiture qu'elle cache reste libre), l'entrée des jardins
    ruban([[-23, enX(-23)[0] + enX(-23)[1] - 0.1, 1.5], [-23, 168, 1.5], [-22.2, 171, 1.5], [-20, 172.4, 1.4], [-18.6, 172.6, 1.2]], GRAV2, T.gravier, 0.045, 'gravier'); plan.push({ t: 'l', pts: [[-23, 141], [-23, 168], [-19, 172.5]], c: '#c9b993', w: 3 });
    const X0 = -40.6, X1 = -25.6, Z0 = 152.6, n = 6, L = 5.3, xs = -26.9; // (xs : le sentier des jardins, le long de la clôture)
    sole(xs - 0.6, Z0 + 0.1, xs + 0.6, Z0 + n * L - 0.3, GRAV2, 0.04, T.gravier, 'gravier'); sole(xs + 0.6, Z0 + 1.6, -24.4, Z0 + 3.0, GRAV2, 0.04, T.gravier, 'gravier');
    // la clôture : des ganivelles de châtaignier (on les enjambe), ouverte à l'entrée
    const ganivelle = (x0, z0, x1, z1) => { const lx = Math.abs(x1 - x0) > Math.abs(z1 - z0), l = lx ? x1 - x0 : z1 - z0, k = Math.round(l / 0.13); for (let i = 0; i <= k; i++) H.D.push(bois(B(0.045, 0.92 + 0.08 * ((i * 7) % 5) / 5, 0.03, i % 3 ? BOIS3 : '#7d6b55', x0 + (lx ? i * l / k : 0), 0.48, z0 + (lx ? 0 : i * l / k), lx ? 0 : Math.PI / 2), BOIS3)); for (const y of [0.25, 0.75]) H.G.push(B(lx ? l : 0.02, 0.025, lx ? 0.02 : l, '#8a7a5a', (x0 + x1) / 2, y, (z0 + z1) / 2)); for (let i = 0; i <= Math.round(l / 2); i++) { const t = i / Math.round(l / 2); H.G.push(bois(B(0.09, 1.1, 0.09, BOIS, x0 + (x1 - x0) * t, 0.55, z0 + (z1 - z0) * t), BOIS)); } boite(x0 - 0.05, z0 - 0.05, x1 + 0.05, z1 + 0.05, false, 1.0); sansHerbe(x0, z0, x1, z1, 0.1); };
    const Z1 = Z0 + n * L;
    ganivelle(X1, Z0, X1, Z0 + 1.5); ganivelle(X1, Z0 + 3.1, X1, Z1); ganivelle(X0, Z0, X0, Z1); ganivelle(X0, Z0, X1, Z0); ganivelle(X0, Z1, X1, Z1);
    // l'enseigne, sur deux poteaux, à l'entrée du chemin
    { const x = -26.6, z = 146.0; atlas.poser(320, 128, BOIS_PEINT('Les Jardins', 'DU MOULIN'), 1.5, 0.6, x, 1.55, z - 0.05, Math.PI); const f = atlas.dernier; panneau(x, z, [f], bois(B(0.1, 2.0, 0.1, BOIS, x - 0.7, 1.0, z), BOIS), bois(B(0.1, 2.0, 0.1, BOIS, x + 0.7, 1.0, z), BOIS), bois(B(1.6, 0.68, 0.05, BOIS2, x, 1.55, z), BOIS2)); }
    // les légumes d'hiver : une planche de terre et ses rangs (poireaux, choux, mâche, fèves, un rang paillé, des tuteurs)
    const LEG = {
      poireaux: (x, z) => H.D.push(C(0.02, 0.025, 0.14, 5, '#efe7d6', x, 0.12, z), feuillage(B(0.12, 0.26, 0.02, '#5f8a6a', x - 0.03, 0.3, z, 0.3, 0.25), '#5f8a6a'), feuillage(B(0.12, 0.26, 0.02, '#6f9a72', x + 0.03, 0.3, z, 0.3, -0.25), '#6f9a72')),
      choux: (x, z) => H.D.push(feuillage(S(0.17, '#6b8f6a', x, 0.18, z, 1.1, 0.75, 1.1), '#6b8f6a'), feuillage(S(0.1, '#8fae78', x, 0.27, z), '#8fae78')),
      rouges: (x, z) => H.D.push(feuillage(S(0.16, '#6a4a6b', x, 0.18, z, 1.1, 0.75, 1.1), '#6a4a6b')),
      mache: (x, z) => H.D.push(feuillage(S(0.09, '#5d8a3a', x, 0.08, z, 1.2, 0.5, 1.2), '#5d8a3a')),
      feves: (x, z) => H.D.push(feuillage(C(0.02, 0.07, 0.34, 5, '#7f9a5e', x, 0.22, z), '#7f9a5e')),
    };
    const planche = (x0, x1, z, leg, pas = 0.42) => {
      H.S.push(teinter(B(x1 - x0, 0.1, 1.0, TERRE, (x0 + x1) / 2, 0.02, z), TERRE, T.terre)); sansHerbe(x0, z - 0.5, x1, z + 0.5, 0.05);
      if (leg === 'paille') { H.S.push(B(x1 - x0 - 0.1, 0.08, 0.9, PAILLE, (x0 + x1) / 2, 0.07, z)); return; }
      if (leg === 'tuteurs') { for (let x = x0 + 0.3; x < x1 - 0.2; x += 0.6) H.D.push(bois(B(0.03, 1.7, 0.03, BOIS_CLAIR, x, 0.85, z - 0.2, 0, 0.12), BOIS_CLAIR), bois(B(0.03, 1.7, 0.03, BOIS_CLAIR, x, 0.85, z + 0.2, 0, -0.12), BOIS_CLAIR)); return; }
      for (const dz of [-0.26, 0.26]) for (let x = x0 + 0.25; x < x1 - 0.15; x += pas) if (rr() > 0.08) LEG[leg](x, z + dz);
    };
    const CAB = [['#6b7f99', '#e9ecef'], ['#7a2a24', '#efe7d6'], ['#5f8a6a', '#efe7d6'], ['#8d7c66', '#5b3a2a'], ['#d9b45a', '#5b3a2a'], ['#5d6b7a', '#d6a92a']];
    const PLANT = [['poireaux', 'choux', 'mache'], ['rouges', 'paille', 'poireaux'], ['choux', 'feves', 'tuteurs'], ['mache', 'choux', 'paille'], ['poireaux', 'tuteurs', 'rouges'], ['feves', 'mache', 'choux']];
    lieux.parcelles = [];
    for (let k = 0; k < n; k++) {
      const z0 = Z0 + k * L, zm = z0 + L / 2, xc = X0 + 1.9, zc = zm + (k % 2 ? 0.7 : -0.7), [c, cp] = CAB[k];
      // le cabanon (chacun sa couleur, sa pente), la porte vers le sentier, un banc de planches, le récupérateur sous la descente
      const w = 1.9 + 0.12 * (k % 3), p = 1.9;
      H.G.push(bois(B(w, 2.0, p, c, xc, 1.0, zc), c)); if (k % 2) H.G.push(...toit(w, p, 0.55, ARD[k % 3], xc, 2.0, zc, true, { mur: c, egout: 0.16, rive: 0.12, ep: 0.07 })); else { H.G.push(B(w + 0.3, 0.07, p + 0.3, '#6b6e75', xc, 2.12, zc, 0, 0.1)); H.G.push(bois(B(w, 0.18, p, c, xc, 2.04, zc), c)); }
      H.D.push(B(0.03, 1.7, 0.75, cp, xc + w / 2 + 0.02, 0.9, zc - 0.35), B(0.03, 0.45, 0.45, VITRE, xc + w / 2 + 0.02, 1.35, zc + 0.5), B(0.04, 0.53, 0.05, cp, xc + w / 2 + 0.02, 1.35, zc + 0.5)); H.LO.push(B(w, 2.3, p, c, xc, 1.15, zc));
      boite(xc - w / 2, zc - p / 2, xc + w / 2, zc + p / 2); contact.jupe(xc - w / 2, zc - p / 2, xc + w / 2, zc + p / 2, 0.5, 0.3); plan.push({ t: 'b', x0: xc - w / 2, z0: zc - p / 2, x1: xc + w / 2, z1: zc + p / 2 }); sansHerbe(xc - w / 2, zc - p / 2, xc + w / 2, zc + p / 2, 0.2);
      { const xr = xc + 0.2, zr = zc + (k % 2 ? -1 : 1) * (p / 2 + 0.5); if (k % 3 === 0) { H.G.push(B(0.95, 0.95, 0.75, '#dfe6ea', xr, 0.6, zr), B(1.0, 0.12, 0.8, BOIS3, xr, 0.06, zr)); for (const dx of [-0.48, 0, 0.48]) H.D.push(B(0.03, 0.95, 0.78, '#9aa0a6', xr + dx, 0.6, zr)); for (const y of [0.35, 0.65, 0.95]) H.D.push(B(0.98, 0.03, 0.78, '#9aa0a6', xr, y, zr)); boite(xr - 0.5, zr - 0.4, xr + 0.5, zr + 0.4); } else { const cr = k % 3 === 1 ? '#2f5d3a' : '#2f4a6b'; H.G.push(C(0.33, 0.29, 0.95, 12, cr, xr, 0.5, zr), C(0.35, 0.35, 0.05, 12, ANTH, xr, 1.0, zr)); boite(xr - 0.33, zr - 0.33, xr + 0.33, zr + 0.33); } }
      // les planches, vers le sentier ; un passage d'herbe entre elles
      for (let i = 0; i < 3; i++) planche(X0 + 4.3 + (k % 2) * 0.4, xs - 1.1, z0 + 0.95 + i * 1.6, PLANT[k][i], PLANT[k][i] === 'mache' ? 0.26 : 0.42);
      if (k) { const zb = z0; H.G.push(bois(B(xs - X0 - 1.6, 0.08, 0.05, BOIS3, (X0 + xs - 0.8) / 2 + 0.1, 0.45, zb), BOIS3)); for (let x = X0 + 0.6; x < xs - 0.8; x += 2.3) H.G.push(bois(B(0.07, 0.6, 0.07, BOIS3, x, 0.3, zb), BOIS3)); boite(X0 + 0.5, zb - 0.05, xs - 0.75, zb + 0.05, false, 0.5); }
      lieux.parcelles.push({ x: xs - 0.9, z: zm, cabanon: [xc + w / 2 + 0.7, zc - 0.35] });
    }
    // un épouvantail, une petite serre tunnel, une brouette, un tas de compost dans son bac
    { const x = -31.2, z = Z0 + 2 * L + 4.2; H.G.push(bois(B(0.07, 1.9, 0.07, BOIS, x, 0.95, z), BOIS), bois(B(0.07, 0.07, 1.4, BOIS, x, 1.45, z), BOIS), B(0.22, 0.6, 0.75, '#8a3a32', x, 1.25, z), S(0.16, '#d6b058', x, 1.82, z), C(0.13, 0.16, 0.16, 8, '#3b3b42', x, 2.0, z), C(0.3, 0.3, 0.03, 10, '#3b3b42', x, 1.93, z)); boite(x - 0.12, z - 0.12, x + 0.12, z + 0.12); }
    { const x = -32.4, z = Z0 + 3 * L + 4.3, at = new Atelier(), N = 8; for (let i = 0; i < N; i++) { const a0 = Math.PI * i / N, a1 = Math.PI * (i + 1) / N, p = a => [Math.cos(a) * 0.62, Math.sin(a) * 0.62]; const [z0, y0] = p(a0), [z1, y1] = p(a1); at.quad([x - 2.2, y0, z + z0], [x + 2.2, y0, z + z0], [x + 2.2, y1, z + z1], [x - 2.2, y1, z + z1], '#dfe6e4', T.lisse, [0, y0 + y1, z0 + z1]); } H.G.push(...at.geos()); boite(x - 2.2, z - 0.62, x + 2.2, z + 0.62, false, 0.66); }
    { const x = -28.6, z = Z0 + 4 * L + 2.5; H.G.push(B(0.9, 0.3, 0.55, '#2f5d3a', x, 0.5, z), C(0.2, 0.2, 0.08, 10, '#1d1d1f', x + 0.7, 0.2, z, 'z'), B(0.7, 0.04, 0.04, '#8d9196', x - 0.7, 0.55, z - 0.22), B(0.7, 0.04, 0.04, '#8d9196', x - 0.7, 0.55, z + 0.22)); H.D.push(B(0.05, 0.4, 0.05, '#8d9196', x - 0.35, 0.2, z - 0.2), B(0.05, 0.4, 0.05, '#8d9196', x - 0.35, 0.2, z + 0.2)); boite(x - 0.9, z - 0.3, x + 0.9, z + 0.3, false, 0.65); }
    // le verger partagé, entre le moulin et le chemin : trois fruitiers, la pompe, un banc, le bac à compost
    for (const [x, z] of [[-31.6, 147.2], [-28.4, 149.8], [-31.9, 150.9]]) arbre('fruitier', x, z, 4.2, 1.5);
    { const x = -26.4, z = 151.6; H.G.push(B(0.8, 0.16, 0.8, PIERRE, x, 0.08, z), C(0.09, 0.11, 1.0, 8, '#2f5d3a', x, 0.62, z), C(0, 0.12, 0.16, 8, '#2f5d3a', x, 1.2, z), B(0.3, 0.05, 0.05, '#2f5d3a', x + 0.2, 0.85, z)); H.D.push(B(0.04, 0.04, 0.6, '#1d1d1f', x, 1.1, z + 0.28, 0, 0.5), C(0.15, 0.12, 0.26, 8, '#8d9196', x + 0.36, 0.29, z)); boite(x - 0.4, z - 0.4, x + 0.55, z + 0.4); }
    banc(-29.6, 146.0, Math.PI);
    { const x = -34.6, z = 151.2; for (const [dx, dz, l, t] of [[0, -0.6, 1.3, 0], [0, 0.6, 1.3, 0], [-0.62, 0, 1.2, 1], [0.62, 0, 1.2, 1]]) for (const y of [0.15, 0.42, 0.69]) H.G.push(bois(B(t ? 0.05 : l, 0.16, t ? l : 0.05, BOIS3, x + dx, y, z + dz), BOIS3)); H.G.push(teinter(B(1.1, 0.55, 1.1, '#5b4636', x, 0.27, z), '#5b4636', T.terre)); boite(x - 0.66, z - 0.64, x + 0.66, z + 0.64, false, 0.78); }
    lieux.jardins = { sentier: xs, z0: Z0, z1: Z1, bancV: [-29.6, 146.0, Math.PI], pompe: [-25.4, 151.6] }; repere('jardins-moulin', NOMS.jardins, 'lieu', -23, 153);
  }

  /* ================================================================ le square des Cabrioles : les jeux des enfants */
  function square() {
    const x0 = -20.3, x1 = -11.6, z0 = ZS + 0.3, z1 = 156.8, xm = (x0 + x1) / 2;
    sole(x0 + 0.4, z0 + 0.3, x1 - 0.4, z1 - 0.4, '#cdb67e', 0.045, T.gravier, 'gravier'); plan.push({ t: 'r', x0, z0, x1, z1, c: '#d6c08e' }); sole(-17.2, 142.9, -15.4, z0 + 0.3, GRAV2, 0.05, T.gravier, 'gravier');
    // une barrière basse de bois rond (on l'enjambe), ouverte au nord
    const lisse = (a, b, c, d) => { const lx = Math.abs(c - a) > 0.1, l = lx ? c - a : d - b, n = Math.max(1, Math.round(l / 1.6)); for (let k = 0; k <= n; k++) H.G.push(bois(C(0.06, 0.06, 0.85, 6, BOIS_CLAIR, a + (lx ? l * k / n : 0), 0.42, b + (lx ? 0 : l * k / n)), BOIS_CLAIR)); for (const y of [0.4, 0.78]) H.G.push(bois(B(lx ? l : 0.08, 0.08, lx ? 0.08 : l, BOIS_CLAIR, (a + c) / 2, y, (b + d) / 2), BOIS_CLAIR)); boite(a - 0.06, b - 0.06, c + 0.06, d + 0.06, false, 0.84); sansHerbe(a, b, c, d, 0.1); };
    lisse(x0, z0, -17.3, z0); lisse(-15.3, z0, x1, z0); lisse(x0, z0, x0, z1); lisse(x1, z0, x1, z1); lisse(x0, z1, x1, z1);
    // la structure : une tour de bois à toit rouge, son échelle, son toboggan jaune ; le portique et ses deux balançoires ; le
    // bac à sable ; deux jeux à ressort
    const barre = (a, b, r, c) => { const g = C(r, r, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), 6, c), at = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...at), t = Math.acos(at[1] / l), f = Math.atan2(at[0], at[2]); g.rotateX(t); g.rotateY(f); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); return g; };
    {
      const x = -18.6, z = 154.4, y = 1.35, J = '#e0b12a', R = '#b8463a', V = '#3f7a5a';
      H.G.push(bois(B(1.4, 0.08, 1.4, BOIS_CLAIR, x, y, z), BOIS_CLAIR)); for (const [dx, dz] of [[-0.65, -0.65], [0.65, -0.65], [-0.65, 0.65], [0.65, 0.65]]) H.G.push(bois(B(0.11, 2.7, 0.11, BOIS2, x + dx, 1.35, z + dz), BOIS2));
      H.G.push(C(0, 1.15, 0.9, 4, R, x, 3.15, z, 'y', Math.PI / 4), B(0.05, 0.65, 1.3, V, x - 0.66, y + 0.4, z), B(1.3, 0.65, 0.05, V, x, y + 0.4, z + 0.66)); H.D.push(C(0.17, 0.17, 0.03, 12, J, x - 0.7, y + 0.42, z, 'x'));
      for (let k = 0; k < 4; k++) H.G.push(bois(B(0.7, 0.05, 0.1, BOIS_CLAIR, x, 0.3 + k * 0.3, z - 0.95 + k * 0.08), BOIS_CLAIR)); for (const s of [-0.36, 0.36]) H.G.push(barre([x + s, 0, z - 1.05], [x + s, 2.0, z - 0.66], 0.035, J));
      const at = new Atelier(); at.quad([x + 0.7, y, z - 0.32], [x + 0.7, y, z + 0.32], [x + 3.5, 0.28, z + 0.32], [x + 3.5, 0.28, z - 0.32], J, T.lisse, [0, 1, 0]); at.quad([x + 0.7, y - 0.06, z - 0.32], [x + 0.7, y - 0.06, z + 0.32], [x + 3.5, 0.22, z + 0.32], [x + 3.5, 0.22, z - 0.32], J, T.lisse, [0, -1, 0]);
      for (const s of [-0.33, 0.33]) at.quad([x + 0.7, y - 0.06, z + s], [x + 3.5, 0.22, z + s], [x + 3.5, 0.44, z + s], [x + 0.7, y + 0.2, z + s], J, T.lisse, [0, 0, s]);
      for (const s of [-0.325, 0.325]) at.quad([x + 0.7, y - 0.06, z + s], [x + 3.5, 0.22, z + s], [x + 3.5, 0.44, z + s], [x + 0.7, y + 0.2, z + s], J, T.lisse, [0, 0, -s]);
      H.G.push(...at.geos(), B(0.5, 0.05, 0.66, J, x + 3.75, 0.25, z), B(0.07, 0.24, 0.4, BOIS2, x + 3.8, 0.12, z), B(0.07, 0.7, 0.07, BOIS2, x + 2.1, 0.36, z));
      boite(x - 0.72, z - 1.1, x + 0.72, z + 0.72); boite(x + 0.72, z - 0.36, x + 4.0, z + 0.36); H.LO.push(C(0, 1.15, 0.9, 4, R, x, 3.15, z, 'y', Math.PI / 4), B(1.3, 2.7, 1.3, BOIS2, x, 1.35, z));
      contact.tache(x, z, 1.5, 1.5, 0.35, 0.05); contact.tache(x + 2.2, z, 2.8, 0.8, 0.25, 0.05);
    }
    {
      const x = -14.15, z = 150.3, h = 2.2, l = 3.4; H.G.push(barre([x - l / 2, h, z], [x + l / 2, h, z], 0.06, BOIS2));
      for (const s of [-1, 1]) { for (const e of [-1, 1]) H.G.push(barre([x + s * l / 2, h, z], [x + s * l / 2, 0, z + e * 1.0], 0.055, BOIS2)); boite(x + s * l / 2 - 0.1, z - 1.0, x + s * l / 2 + 0.1, z + 1.0); }
      for (const s of [-0.85, 0.85]) { H.G.push(B(0.46, 0.05, 0.2, '#2f4a6b', x + s, 0.5, z)); for (const e of [-0.2, 0.2]) H.D.push(B(0.018, 1.66, 0.018, '#8d9196', x + s + e, 1.36, z)); boite(x + s - 0.24, z - 0.12, x + s + 0.24, z + 0.12, false, 0.55); contact.tache(x + s, z, 0.5, 0.3, 0.3, 0.05); }
    }
    { const x = -18.6, z = 148.6; for (const [dx, dz, t] of [[0, -1.1, 0], [0, 1.1, 0], [-1.1, 0, 1], [1.1, 0, 1]]) H.G.push(bois(B(t ? 0.16 : 2.36, 0.3, t ? 2.36 : 0.16, BOIS_CLAIR, x + dx, 0.15, z + dz), BOIS_CLAIR)); H.S.push(B(2.1, 0.2, 2.1, '#d9c28b', x, 0.1, z)); H.D.push(C(0.24, 0.32, 0.22, 8, '#cdb67e', x + 0.4, 0.3, z - 0.4), C(0.09, 0.07, 0.16, 8, '#c8553d', x - 0.5, 0.28, z + 0.4)); boite(x - 1.18, z - 1.18, x + 1.18, z + 1.18, false, 0.32); }
    for (const [x, z, c, d] of [[-13.4, 146.4, '#b8463a', '#e0b12a'], [-12.6, 153.6, '#3f6fa8', '#efe7d6']]) { H.D.push(C(0.09, 0.11, 0.4, 8, '#5a5a60', x, 0.22, z)); H.G.push(S(0.26, c, x, 0.62, z, 0.7, 0.8, 1.5), S(0.15, c, x, 0.9, z + 0.38), B(0.4, 0.05, 0.05, d, x, 0.92, z + 0.2)); boite(x - 0.2, z - 0.4, x + 0.2, z + 0.5, false, 0.8); }
    banc(-16.3, 156.1, Math.PI); banc(-20.0 + 0.45, 151.4, Math.PI / 2); corbeille(-12.4, 156.0);
    { const x = -14.7, z = 143.6; atlas.poser(320, 128, BOIS_PEINT('Square', 'DES CABRIOLES', '#2f5d50'), 1.3, 0.52, x, 1.5, z - 0.05, Math.PI); const f = atlas.dernier; panneau(x, z, [f], bois(B(0.09, 1.9, 0.09, BOIS, x - 0.6, 0.95, z), BOIS), bois(B(0.09, 1.9, 0.09, BOIS, x + 0.6, 0.95, z), BOIS), bois(B(1.4, 0.6, 0.05, BOIS2, x, 1.5, z), BOIS2)); }
    lieux.square = { x0, z0, x1, z1, xm, bancs: [[-16.3, 156.1, Math.PI], [-19.55, 151.4, Math.PI / 2]] }; repere('square-cabrioles', NOMS.square, 'lieu', -16.2, 146.2);
  }

  /* ================================================================ le clos Marguerite
     Huit petites maisons de plain-pied autour d'un jardin commun ouvert sur l'avenue : quatre au fond, deux de chaque côté,
     un chemin pavé qui passe devant toutes les portes, des bancs, un vieux tilleul, des jardinières à hauteur de main. */
  function clos() {
    const X0 = 4.2, X1 = 42.3, zF = 119.0, D = 6.2, xO = 10.6, xE = 36.0; // (zF, xO, xE : le nu des façades du fond, de l'ouest, de l'est)
    const PO = ['#8e2a3b', '#2f5d50', '#2f4a6b', '#c08a2e', '#6e5a7a', '#3f6f6a', '#a3492f', '#4d6a34'], VO = ['#c9b7b0', '#9fb3a4', '#9aacbd', '#d3bf95', '#b9aec4', '#a3bbb7', '#d0a894', '#aebc9a'];
    const petite = (id, i, w, x, z, rot, mur, porte, chem) => {
      const m = poserLogis({ w, d: D, h: 2.75, ht: 2.2, st: 'a', mur, toit: ARD[i % 3], volets: VO[i], porteC: PO[i], clos: 0.08, chem: chem ? [[w * 0.32, 0]] : [], couronne: i % 2 === 0, ouv: [{ f: 'S', u: -porte * w * 0.24, t: 'p' }, { f: 'S', u: porte * w * 0.2, y: 1.6, t: 'f' }, { f: 'N', u: 0, y: 1.6, t: 'f' }] }, x, z, rot, 0, id);
      const [sx, sz] = [m.porte[0] + 0.26 * Math.sin(rot), m.porte[1] + 0.26 * Math.cos(rot)], t = Math.abs(Math.sin(rot)) > 0.5;
      H.G.push(B(t ? 0.5 : 1.4, 0.08, t ? 1.4 : 0.5, '#cbbf9f', sx, 0.06, sz));
      const u = -porte * w * 0.24 + porte * 1.0, [bx, bz] = pt(m, u, 0.05); H.D.push(B(t ? 0.05 : 0.36, 0.26, t ? 0.36 : 0.05, pioche(COUL_BOITES), bx, 1.25, bz));
      const [px, pz] = pt(m, -porte * w * 0.24 - porte * 0.95, 0.32); pot(px, pz, 0.05);
      return m;
    };
    const L = [];
    let x = 11.0; for (const [i, w] of [6.1, 6.5, 6.3, 5.9].entries()) { L.push(petite('clos-' + (i + 1), i, w, x + w / 2, zF - D / 2, 0, [TUF, ENDUITS[1], MOELLONS[1], ENDUITS[3]][i], i % 2 ? -1 : 1, i % 2 === 0)); x += w; }
    let z = 119.5; for (const [k, w] of [6.0, 6.4].entries()) { L.push(petite('clos-o' + (k + 1), 4 + k, w, xO - D / 2, z + w / 2, Math.PI / 2, [ENDUITS[0], TUF][k], k ? 1 : -1, k === 0)); z += w; }
    z = 119.4; for (const [k, w] of [6.2, 6.6].entries()) { L.push(petite('clos-e' + (k + 1), 6 + k, w, xE + D / 2, z + w / 2, -Math.PI / 2, [MOELLONS[0], ENDUITS[2]][k], k ? -1 : 1, k === 1)); z += w; }
    // le chemin pavé en U, l'allée du milieu ; la pelouse
    sole(xO, zF, xE, zF + 1.7, PAVE, 0.05, T.paves, 'paves'); sole(xO, zF + 1.7, xO + 1.6, 131.7, PAVE, 0.05, T.paves, 'paves'); sole(xE - 1.6, zF + 1.7, xE, 131.9, PAVE, 0.05, T.paves, 'paves'); sole(22.4, zF + 1.7, 24.2, ZN, PAVE, 0.05, T.paves, 'paves'); sole(xO, 130.5, xE, 131.7, PAVE, 0.05, T.paves, 'paves');
    plan.push({ t: 'r', x0: xO, z0: zF, x1: xE, z1: 131.7, c: '#9db36a' });
    // sur l'avenue : un muret de tuffeau, une haie basse derrière, l'arche de bois et le nom du clos
    murX(X0, 132.75, 22.2, ZN - 0.05, 0.7, TUF); murX(24.4, 132.75, X1, ZN - 0.05, 0.7, TUF); 
    for (const s of [22.3, 24.3]) { H.G.push(bois(B(0.16, 2.6, 0.16, BOIS, s, 1.3, 132.9), BOIS)); boite(s - 0.12, 132.75, s + 0.12, 133.05); }
    H.G.push(bois(B(2.5, 0.16, 0.2, BOIS, 23.3, 2.6, 132.9), BOIS), ...toit(2.6, 0.5, 0.3, ARD[0], 23.3, 2.68, 132.9, false, { mur: BOIS, egout: 0.12, rive: 0.08, ep: 0.06 })); atlas.poser(384, 80, LETTRES(NOMS.clos, '#6e1f2e'), 1.7, 0.35, 23.3, 2.32, 132.95, 0); H.G.push(bois(B(1.8, 0.42, 0.05, BOIS2, 23.3, 2.32, 132.9), BOIS2));
    // le jardin : le vieux tilleul et son banc, trois bancs, deux jardinières hautes, un cadran solaire, deux réverbères, un
    // sapin, une mangeoire, des massifs de rosiers taillés
    const tx = 17.0, tz = 125.2; arbre('tilleul', tx, tz, 9.0, 3.0);
    const bancs = [[17.0, 122.7, 0], [27.2, 122.3, 0], [32.6, 126.0, -Math.PI / 2], [13.6, 127.8, Math.PI / 2]]; for (const b of bancs) banc(...b);
    for (const [jx, k] of [[27.4, 0], [30.4, 1]]) { const jz = 128.2; H.G.push(bois(B(2.2, 0.72, 0.9, BOIS_CLAIR, jx, 0.36, jz), BOIS_CLAIR), teinter(B(2.06, 0.03, 0.76, TERRE, jx, 0.73, jz), TERRE, T.terre)); for (let i = 0; i < 6; i++) H.D.push(k ? feuillage(S(0.13, '#6b8f6a', jx - 0.85 + i * 0.34, 0.83, jz, 1, 0.8, 1), '#6b8f6a') : feuillage(C(0.02, 0.09, 0.3, 5, '#7f9a8a', jx - 0.85 + i * 0.34, 0.88, jz + (i % 2 ? 0.15 : -0.15)), '#7f9a8a')); boite(jx - 1.1, jz - 0.45, jx + 1.1, jz + 0.45, false, 0.78); sansHerbe(jx - 1.1, jz - 0.45, jx + 1.1, jz + 0.45, 0.1); }
    { const cx = 20.3, cz = 127.6; H.G.push(C(0.22, 0.28, 0.95, 8, TUF, cx, 0.47, cz), C(0.34, 0.34, 0.07, 12, APPUI, cx, 0.98, cz)); H.D.push(C(0.26, 0.26, 0.01, 12, '#8a7a5a', cx, 1.02, cz), B(0.2, 0.14, 0.012, '#5a4a3e', cx, 1.08, cz)); boite(cx - 0.3, cz - 0.3, cx + 0.3, cz + 0.3, false, 1.02); }
    reverbere(21.7, 129.6, -1, 0); reverbere(33.6, 121.6, -1, 0); sapin(25.5, 123.3);
    { const mx = 30.6, mz = 123.6; H.G.push(bois(B(0.07, 1.6, 0.07, BOIS, mx, 0.8, mz), BOIS), ...toit(0.5, 0.4, 0.2, ARD[1], mx, 1.85, mz, false, { mur: BOIS3, egout: 0.08, rive: 0.06, ep: 0.04 }), bois(B(0.55, 0.04, 0.45, BOIS3, mx, 1.6, mz), BOIS3)); boite(mx - 0.1, mz - 0.1, mx + 0.1, mz + 0.1); lieux.mangeoire = [mx, 1.66, mz]; }
    for (const [mx, mz, l] of [[14.6, 132.2, 6], [31.0, 132.2, 8]]) for (let k = 0; k < l; k++) { const x2 = mx - l * 0.4 + k * 0.85; H.D.push(feuillage(S(0.24, k % 3 ? '#5d6b3a' : '#6b5a3e', x2, 0.25, mz, 1, 0.8, 1), '#5d6b3a')); if (k % 4 === 1) H.D.push(S(0.05, '#b8202a', x2, 0.48, mz + 0.1)); }
    // les bacs communs, au bord de l'avenue, à l'est ; la boîte aux lettres jaune n'est pas ici : elle est à la poste
    poubelle(25.6, 132.3, Math.PI, false, 0); poubelle(26.45, 132.3, Math.PI, true, 0); corbeille(24.9, 130.1, 0);
    lieux.clos = { maisons: L, bancs, xO, xE, zF, bacs: [26, 131.4] }; repere('clos-marguerite', NOMS.clos, 'lieu', 23.3, 131.2);
  }

  /* ================================================================ les maisons de ville
     Quatre maisons mitoyennes sur l'avenue, du coin de la rue des Vendangeurs vers la salle des fêtes : un jardinet derrière
     un muret, un vrai jardin clos de murs derrière. */
  function ville() {
    const zF = 131.0, D = 8, zG = 112.4, X = 52.8;
    const R4 = [
      { id: 'ville-angle', w: 7.0, h: 6.0, ht: 3.6, mur: TUF, toit: ARD[0], volets: '#7d8fa0', porteC: '#2f4a6b', luc: [-1.7, 1.7], chem: [[-3.1, 0]], couronne: true, ouv: [...rangee('S', 7, 3, 1.75, 1), ...rangee('S', 7, 3, 4.6), { f: 'O', u: -1.8, y: 1.75, t: 'f' }, { f: 'O', u: 1.8, y: 1.75, t: 'f' }, { f: 'O', u: 0, y: 4.6, t: 'f' }, { f: 'N', u: -1.6, y: 1.75, t: 'f' }, { f: 'N', u: 1.6, y: 4.6, t: 'f' }] },
      { id: 'ville-cochere', w: 6.4, h: 5.6, ht: 3.2, mur: ENDUITS[3], toit: ARD[2], volets: '#7a2a24', porteC: '#5b3a2a', chem: [[2.4, 0]], ouv: [{ f: 'S', u: -1.45, t: 'G', l: 2.4, h: 2.6, c: '#5d4030' }, { f: 'S', u: 1.9, t: 'p' }, ...rangee('S', 6.4, 2, 4.35), { f: 'N', u: 1.5, y: 1.75, t: 'f' }, { f: 'N', u: -1.5, y: 4.35, t: 'f' }] },
      { id: 'ville-moellons', w: 7.6, h: 6.4, ht: 3.4, mur: MOELLONS[0], toit: ARD[1], volets: '#5f8a87', porteC: '#2f5d50', luc: [0], chem: [[-2.9, 0], [2.9, 0]], couronne: true, ouv: [...rangee('S', 7.6, 3, 1.8, 0), ...rangee('S', 7.6, 3, 4.85), { f: 'N', u: -2, y: 1.8, t: 'f' }, { f: 'N', u: 2, y: 1.8, t: 'f' }, { f: 'N', u: 0, y: 4.85, t: 'f' }] },
      { id: 'ville-neuve', w: 5.8, h: 5.9, ht: 1.9, st: 'n', mur: NEUFS[0], toit: ARD[0], menuis: ANTH, porteC: '#c8553d', solaire: [[1, -2.2, 2.2, 0.15, 0.6]], chem: [], ouv: [{ f: 'S', u: -1.6, t: 'p' }, { f: 'S', u: 1.1, t: 'b', l: 2.2 }, { f: 'S', u: -1.4, y: 4.4, t: 'f', l: 1.0 }, { f: 'S', u: 1.2, y: 4.4, t: 'f', l: 1.8, h: 1.5 }, { f: 'N', u: 0.6, t: 'b', l: 2.4 }, { f: 'N', u: -1.5, y: 4.4, t: 'f' }, { f: 'N', u: 1.5, y: 4.4, t: 'f' }, { f: 'E', u: 0, y: 4.4, t: 'f' }] },
    ];
    let x = X; const L = [], M3 = [TUF, ENDUITS[1], MOELLONS[0], NEUFS[0]];
    sole(X, zF, X + 26.8, 132.9, '#bdb19b', 0.045, T.paves, 'paves');
    for (const [k, g] of R4.entries()) {
      const m = poserLogis({ d: D, clos: 0.15, ...g }, x + g.w / 2, zF - D / 2, 0, 0, g.id), xp = m.porte[0]; L.push(m);
      if (g.st !== 'n') H.G.push(B(1.5, 0.1, 0.5, '#cbbf9f', xp, 0.09, zF + 0.27));
      // devant : le muret, ouvert devant la porte (et devant la porte cochère) ; deux buis ; la boîte aux lettres, le bac
      const trous = k === 1 ? [[x + 0.3, x + g.w - 0.3]] : [[xp - 0.6, xp + 0.6]];
      let a = x + (k ? 0.02 : 0); for (const [t0, t1] of trous) { if (t0 - a > 0.35) murX(a, ZN - 0.32, t0, ZN - 0.04, 0.7, M3[k]); a = t1; } if (x + g.w - a > 0.35) murX(a, ZN - 0.32, x + g.w, ZN - 0.04, 0.7, M3[k]);
      const uL = k === 1 ? x + g.w - 0.42 : xp + 1.0; boiteAuxLettres(k === 1 ? x + 4.0 : uL, 132.2, 0, pioche(COUL_BOITES), 0.045);
      poubelle(k === 1 ? x + 4.0 : k === 3 ? x + g.w - 0.5 : x + g.w - 0.55, 131.5, 0, k % 2 === 1, 0.045, k === 3);
      if (k !== 1) if (xp - x > 1.5) buis(x + 0.6, 131.7, 0.36, 0.02);
      lieux.vie[g.id] = { id: g.id, seuil: [xp, zF + 0.95], trottoir: [xp, 134.0], boite: [uL, 134.0], z: 134.0 };
      // derrière : le mur mitoyen, un jardin chacun
      if (k) murX(x - 0.15, zG, x + 0.15, zF - D, 1.7, MOELLONS[k % 3]);
      const jx = x + g.w / 2, jz = 117.4;
      sole(jx - 1.6, zF - D - 1.8, jx + 1.6, zF - D, PAVE, 0.05, T.paves, 'paves');
      if (k === 0) { arbre('fruitier', jx - 1.2, jz, 4.6, 1.7); potager(lot(jx + 1.4, 114.4, 0, 4, 4), 0, 0, 1); }
      else if (k === 1) { linge(jx - 1.4, jz + 1, jx + 1.6, jz + 1); H.G.push(bois(B(2.0, 2.0, 1.8, '#7d6b55', jx + 1.6, 1.0, 113.8), '#7d6b55'), ...toit(2.0, 1.8, 0.5, ARD[1], jx + 1.6, 2.0, 113.8, false, { mur: '#7d6b55', egout: 0.15, rive: 0.1, ep: 0.07 })); boite(jx + 0.6, 112.9, jx + 2.6, 114.7); }
      else if (k === 2) { arbre('fruitier', jx + 1.6, jz - 1, 4.2, 1.5); bucher(jx - 1.4, zF - D - 0.36 - 2.4, 2.2); H.G.push(feuillage(S(0.8, LAURIER, jx - 2, 0.7, 114.2, 1.2, 0.9, 1, 1), LAURIER)); boite(jx - 2.8, 113.5, jx - 1.2, 114.9); }
      else { const gx = jx + 0.9, gz = 115.4; H.G.push(B(1.7, 0.42, 0.8, BOIS3, gx, 0.32, gz)); boite(gx - 0.85, gz - 0.4, gx + 0.85, gz + 0.4, false, 0.55); for (let i = 0; i < 6; i++) graminee(x + 0.7 + i * 0.85, 113.0, 1.1); }
      x += g.w;
    }
    murX(X, zG, X + 0.35, zF - D, 1.7, TUF); murX(X, zG - 0.35, x, zG, 1.8, MOELLONS[1]); murX(x - 0.1, zG, x + 0.2, zF - D, 1.6, NEUFS[0], '#cfc3a8');
    lampadaire(66.4, 133.45, 0, 1, 0.12);
    lieux.ville = L;
  }

  /* ================================================================ le pavillon perché
     Des années soixante-dix, lui aussi, mais surélevé : le garage et la cave en bas, derrière un parement de pierre, le logis
     au-dessus ; l'escalier droit, son palier, le balcon à la rambarde blanche. */
  function perche() {
    terrain({ id: 'perche', pos: [79.9, ZN], rot: 0, larg: 11.1, P: 20.6, F: 6.6, uc: 5.4, cour: [7.2, 10.3, 6.55], clot: { g: 'mur', h: 0.6, c: '#dfd6c2', chap: APPUI, pg: 'fer', cgp: '#e9ecef' }, g: '#b4b0a7', gT: T.paves, garee: '#8d9196', gareeV: 3.2, bal: 0.9,
      maison: { w: 9.6, d: 8.0, h: 5.3, ht: 2.3, st: 'n', mur: '#efe3c6', toit: ARD[1], volets: '#6b4a30', garageC: '#6b4a30', chem: [[-3.2, -1.0]], ouv: [{ f: 'S', u: 3.2, t: 'g', l: 2.5 }, { f: 'S', u: -3.6, y: 1.5, t: 'f', l: 0.8, h: 0.5, volets: null }, { f: 'S', u: -3.1, y: 4.0, t: 'f', l: 1.5 }, { f: 'S', u: 3.0, y: 3.75, t: 'f', l: 2.0, h: 1.7 }, { f: 'N', u: -2, y: 4.0, t: 'f' }, { f: 'N', u: 2, y: 4.0, t: 'f' }, { f: 'N', u: 0, t: 'p' }, { f: 'E', u: 0, y: 4.0, t: 'f' }, { f: 'O', u: 0, y: 4.0, t: 'f' }] },
      cotes: { g: { g: 'haie', h: 1.5, c: HAIE2 }, g0: 0.8, d: { g: 'haie', h: 1.5, c: HAIE }, d0: 0.8, f: { g: 'haie', h: 1.7, c: LAURIER } },
      plus: (Lt, m) => {
        const G = [], D = [], yP = 2.62, n = 14;
        G.push(B(9.62, 2.45, 0.06, MOELLONS[2], 0, 1.225, 0.0)); // (le parement du bas : devant l'enduit, derrière les ouvertures)
        G.push(B(1.1, 2.15, 0.1, '#6b4a30', 0, yP + 1.09, 0.03), B(1.26, 2.25, 0.05, PVC, 0, yP + 1.12, 0.01)); D.push(B(0.6, 0.9, 0.02, VITRE, 0, yP + 1.5, 0.09));
        // le palier et le balcon, l'escalier vers la rue
        G.push(B(6.0, 0.16, 1.5, '#dfdcd2', 1.7, yP - 0.08, 0.75), B(1.2, yP - 0.16, 1.2, '#efe3c6', -0.05, (yP - 0.16) / 2, 0.7));
        for (let k = 0; k < n; k++) G.push(B(1.15, yP - (k + 1) * yP / (n + 1), 0.27, '#cfc9ba', -0.05, (yP - (k + 1) * yP / (n + 1)) / 2, 1.5 + (k + 0.5) * 0.27));
        for (const u of [-0.63, 0.53]) for (let k = 0; k <= 4; k++) { const e = 1.5 + k * 0.93, y = yP * (1 - k / 4.15); D.push(B(0.03, 0.9, 0.03, '#e9ecef', u, y + 0.45, e)); if (k < 4) { const y1 = yP * (1 - (k + 1) / 4.15), g = B(0.04, 0.04, Math.hypot(0.93, y - y1), '#e9ecef'); g.rotateX(Math.atan2(y - y1, 0.93)); g.translate(u, (y + y1) / 2 + 0.9, e + 0.465); G.push(g); } }
        G.push(B(4.1, 0.05, 0.05, '#e9ecef', 2.62, yP + 0.95, 1.46), B(0.05, 0.05, 1.45, '#e9ecef', 4.65, yP + 0.95, 0.74), B(0.05, 0.05, 1.45, '#e9ecef', -1.28, yP + 0.95, 0.74)); for (let i = 0; i <= 26; i++) D.push(B(0.02, 0.92, 0.02, '#e9ecef', 0.6 + i * 0.155, yP + 0.46, 1.46)); for (let i = 0; i < 9; i++) D.push(B(0.02, 0.92, 0.02, '#e9ecef', 4.65, yP + 0.46, 0.1 + i * 0.16));
        for (const u of [1.62, 4.6]) G.push(B(0.2, yP - 0.16, 0.2, '#efe3c6', u, (yP - 0.16) / 2, 1.38));
        for (const u of [1.6, 2.4, 3.4]) D.push(B(0.6, 0.2, 0.2, '#9a5a3e', u, yP + 0.1, 1.3), feuillage(S(0.16, '#8a3a4a', u - 0.15, yP + 0.28, 1.3), '#8a3a4a'), feuillage(S(0.16, '#5d7a3a', u + 0.15, yP + 0.28, 1.3), '#5d7a3a'));
        pose(m, G); pose(m, D, H.D);
        bte(m, -0.68, 0.58, 0, 1.5 + n * 0.27); for (const u of [1.62, 4.6]) bte(m, u - 0.12, u + 0.12, 1.26, 1.5);
        couronne(...(() => { const [x, z] = pt(m, 0, 0.12); return [x, yP + 1.72, z]; })(), 0);
        Lt.sol2(7.2, 10.3, -0.25, 0, '#b4b0a7', 0.05, T.paves, 'paves'); abri(Lt, 2.6, 18.6); fruitier(Lt, 8.0, 17.4, 4.6); buis(...Lt.W(1.9, 2.4), 0.5);
      } });
  }

  /* ================================================================ la maison d'architecte
     Au sud de l'avenue : une longue boîte blanche de plain-pied, une boîte de bois posée en travers, qui avance au-dessus de
     l'entrée et abrite la voiture ; de grandes vitres, des toits plats, un mur de béton banché, des bouleaux. */
  function architecte() {
    const xa = 25.4, xb = 39.6, za = 153.6, zb = 161.2, h1 = 3.0, ub0 = 30.6, ub1 = 40.4, zu0 = 148.6, zu1 = 157.6, h2 = 6.0, xm = (xa + xb) / 2, BL = '#ecebe5';
    const q = { id: 'architecte', x: xm, z: (za + zb) / 2, y: 0, rot: Math.PI, w: xb - xa, d: zb - za, h: h1, x0: xa, z0: za, x1: xb, z1: zb, faite: h2 + 0.3, quartier: 1, feu: false };
    const uc = (ub0 + ub1) / 2, wu = ub1 - ub0, du = zu1 - zu0, zc = (zu0 + zu1) / 2;
    for (const l of [H.G, H.LO]) l.push(B(xb - xa, h1, zb - za, BL, xm, h1 / 2, q.z), bois(B(wu, h2 - h1, du, CEDRE, uc, (h1 + h2) / 2, zc), CEDRE));
    H.G.push(B(xb - xa + 0.16, 0.16, zb - za + 0.16, ANTH, xm, h1 + 0.08, q.z), B(wu + 0.12, 0.18, du + 0.12, ANTH, uc, h2 + 0.09, zc), B(wu - 0.3, 0.04, zu1 - 0 - zu0 - 4.2, '#e9ecef', uc, h1 - 0.03, (zu0 + za) / 2));
    // l'étage : la grande baie sur l'avenue, dans son cadre d'acier ; des lames devant une moitié ; les côtés
    const U = { ...q, x: uc, z: zc, w: wu, d: du }, G = [], N = [];
    G.push(B(6.2, 2.3, 0.3, ANTH, 1.2, 4.5, 0.05)); vitre(U, G, 1.2, 4.5, 5.9, 2.0, ANTH, 3, 0.16); for (let k = 0; k < 16; k++) G.push(bois(B(0.06, 2.6, 0.12, BOIS_CLAIR, -4.6 + k * 0.165, 4.5, 0.1), BOIS_CLAIR));
    pose(U, G);
    // le rez-de-chaussée, au nord : l'entrée (une porte pleine jaune, une vitre haute), un bandeau vitré ; sous l'étage, l'abri
    const P = []; P.push(B(1.15, 2.35, 0.1, '#d6a92a', -0.2, 1.18, 0.02), B(0.05, 0.9, 0.06, ANTH, 0.22, 1.2, 0.1)); vitre(q, P, 0.75, 1.25, 0.55, 2.3, ANTH, 1); vitre(q, P, 4.3, 2.0, 4.0, 0.8, ANTH, 3); vitre(q, P, -4.5, 1.3, 2.4, 2.3, ANTH, 2); P.push(teinter(B(0.9, 0.06, 0.12, LAMPE, -0.2, 2.72, 0.08), LAMPE, T.lampe)); pose(q, P);
    // au sud, sur le jardin : le séjour tout en vitres, la terrasse de bois, le bassin bâché pour l'hiver
    const S0 = { ...q, rot: 0 }; vitre(S0, N, -3.0, 1.35, 7.2, 2.5, ANTH, 4); vitre(S0, N, 4.2, 1.5, 2.2, 1.5, ANTH, 1); pose(S0, N);
    { const S2 = { ...U, rot: 0 }, M = []; vitre(S2, M, 0, 4.5, 4.6, 1.9, ANTH, 2); pose(S2, M); const E = { ...U, rot: Math.PI / 2, w: du, d: wu }, O = []; vitre(E, O, 1.0, 4.6, 2.2, 1.2, ANTH, 1); pose(E, O); const W = { ...U, rot: -Math.PI / 2, w: du, d: wu }, Q = []; vitre(W, Q, -2.0, 4.6, 1.8, 1.4, ANTH, 1); pose(W, Q); }
    for (const x of [ub0 + 0.25, ub1 - 0.25]) { H.G.push(B(0.18, h1, 0.18, ANTH, x, h1 / 2, zu0 + 0.35)); boite(x - 0.12, zu0 + 0.23, x + 0.12, zu0 + 0.47); }
    H.G.push(C(0.12, 0.12, 1.2, 10, ANTH, 27.4, h1 + 0.6, 158.6));
    boite(xa, za, xb, zb, true); contact.jupe(xa, za, xb, zb, 1, 0.45, 0.06); contact.jupe(ub0, zu0, ub1, za, 0.4, 0.3, 0.06); for (const [x0, z0, x1, z1] of [[xa, za, xb, zb], [ub0, zu0, ub1, zu1]]) plan.push({ t: 'b', x0, z0, x1, z1 }); sansHerbe(xa, za, xb, zb, 0.4);
    lieux.maisons.push(q);
    // l'allée, l'abri ; le mur de béton banché, le portillon à lames, la boîte aux lettres
    sole(35.2, 142.9, 40.2, za, GRAV, 0.05, T.gravier, 'gravier'); sole(31.4, 143.4, 33.0, za, BETON, 0.055, T.lisse, 'paves');
    murX(24.2, 143.1, 31.2, 143.4, 1.55, BETON, '#cfcbc0'); murX(33.2, 143.1, 35.1, 143.4, 1.55, BETON, '#cfcbc0'); H.G.push(...[0, 1, 2, 3, 4, 5].map(k => bois(B(1.9, 0.16, 0.05, CEDRE, 32.2, 0.3 + k * 0.22, 143.25), CEDRE))); boite(31.2, 143.15, 33.2, 143.35);
    murX(24.0, 143.4, 24.25, 176, 1.5, BETON, '#cfcbc0'); haieX(40.5, 143.4, 41.1, 176, 1.7, HAIE2); haieX(24.2, 175.4, 40.5, 176, 1.7, LAURIER);
    garees.push([37.8, 150.6, Math.PI, '#3b3f46', 0.05]); boiteAuxLettres(34.2, 142.75, Math.PI, ANTH, 0.12); poubelle(34.6, 144.1, Math.PI / 2, false, 0, true); poubelle(34.6, 145.0, Math.PI / 2, true, 0, true);
    for (const [x, z, h] of [[27.0, 146.6, 8], [28.6, 148.4, 7], [26.2, 149.6, 7.4]]) arbre('bouleau', x, z, h, 1.5);
    for (let k = 0; k < 11; k++) graminee(25.2 + k * 0.55, 144.2 + 0.4 * Math.sin(k * 2), 1.0 + 0.3 * rr());
    for (const z of [145.2, 148.2, 151.2]) { H.D.push(B(0.12, 0.5, 0.12, ANTH, 31.1, 0.25, z), teinter(B(0.13, 0.08, 0.13, LAMPE, 31.1, 0.42, z), LAMPE, T.lampe)); } lieux.flaques.push([32.2, 148.2, 3.2, []], [38, 151, 3.4, []]);
    { const g = bois(B(9.0, 0.1, 3.4, CEDRE, 30.4, 0.06, zb + 1.7), CEDRE); H.S.push(g); dalle([[25.9, zb], [34.9, zb], [34.9, zb + 3.4], [25.9, zb + 3.4]], 0.11); sansHerbe(25.9, zb, 34.9, zb + 3.4, 0.1); H.G.push(B(7.4, 0.24, 3.0, BETON, 30.2, 0.1, 167.6), B(6.8, 0.06, 2.4, '#4a6a7a', 30.2, 0.24, 167.6)); boite(26.5, 166.1, 33.9, 169.1, false, 0.3); sansHerbe(26.5, 166.1, 33.9, 169.1, 0.1); }
    arbre('erable', 37.0, 169.6, 7.6, 2.3); fruitier(lot(28, 173, 0, 4, 4), 0, 0, 4.2);
    lieux.vie.architecte = { id: 'architecte', portillon: [32.2, 142.1], boite: [34.2, 142.0], porte: [32.2, 152.4], auto0: [37.8, 150.6], lave: [36.0, 150.6], allee: [36.0, 144.4] };
  }

  /* ================================================================ ceux qui y vivent (habitants.js : deux quartiers de plus) */
  function vie() {
    const Hh = (h, m = 0) => h * 60 + m, V = lieux.vie, OUVRES = (js, j) => js >= 1 && js <= 5 && !ferie(j), SEMAINE = js => js !== 0, FIN = js => js === 0 || js === 6, SAMEDI = js => js === 6, BACS = js => js === 2 || js === 5, LIBRE = (js, j) => js === 0 || js === 3 || js === 6 || vacances(j) || ferie(j);
    const n = x => [x, zT(x, 1)], s = x => [x, zT(x, -1)], R = lieux.residence, J = lieux.jardins, SQ = lieux.square, PA = lieux.parcelles, cu = V.cube, so = V.soixante;
    /* -- le Moulin : la résidence, le boulevard, les jardins, le square */
    const xe = J.sentier, NA = {
      rP: [R.x, 127.9], rE: [-16, 128.3], bac: lieux.bacsRes, eN: [-16, 134.35], voit: [-29.0, 129.95],
      nO: n(-28), nE: [-11.6, 134.35], nC: [cu.portillon[0], 134.35], nCb: [cu.boite[0], 134.35], nX: [2, 134.35], lave: [-6.0, 134.35],
      sO: s(-26.9), sJ: s(-25.4), sV: s(-20.9), sQ: [-16.2, 142], sD: [-9.4, 141.9], sP: [so.portillon[0], 142.0], sPb: [so.boite[0], 142.0], sG: [-8.2, 142.0], sX: s(2), gar: [-8.2, 144.7],
      j0: [-23.6, 145.4], j1: [-23.6, J.z0 + 2.3], j2: [xe, J.z0 + 2.3], bV: [-29.6, 145.1], bV0: [-27.9, 144.9], po: [-24.7, 151.6],
      q0: [-16.3, 145.6], q1: [-16.75, 147.4], q2: [-16.75, 152.6], q3: [-14.0, 152.7], q4: [-14.0, 155.3], qb: [-16.3, 155.4], qb2: [-18.8, 151.4], bN: n(-20.4),
    };
    PA.forEach((p, k) => { NA['p' + k] = [xe, p.z]; });
    const AA = [['rP', 'rE'], ['rE', 'bac'], ['rP', 'voit'], ['rE', 'eN'], ['eN', 'bN'], ['bN', 'nO'], ['eN', 'nE'], ['nE', 'nC'], ['nC', 'nCb'], ['nE', 'lave'], ['nCb', 'nX'], ['eN', 'sQ'], ['sO', 'sJ'], ['sJ', 'sV'], ['sV', 'sQ'], ['sQ', 'sD'], ['sD', 'sG'], ['sG', 'sP'], ['sG', 'gar'], ['sP', 'sPb'], ['sPb', 'sX'], ['sP', 'sX'],
      ['sJ', 'j0'], ['j0', 'j1'], ['j1', 'j2'], ['j2', 'p0'], ['bV0', 'bV'], ['j0', 'bV0'], ['j1', 'po'], ['sQ', 'q0'], ['q0', 'q1'], ['q1', 'q2'], ['q2', 'q3'], ['q3', 'q4'], ['q4', 'qb'], ['q2', 'qb2'], ...PA.slice(1).map((_, k) => ['p' + k, 'p' + (k + 1)])];
    const moulin = {
      nom: 'midi-moulin', x: -14, z: 142, r: 44, loin: 84, N: NA, A: AA,
      gens: [
        // le jardinier de décembre : il bine et paille ses planches le matin, reste jusqu'au froid l'après-midi
        { id: 'marius', chez: 'rP', look: [{ tenue: 'salopette', haut: '#4a5a3a', bas: '#4a5a3a', chaussures: '#2f5d3a', chapeau: 'casquette', chapeauC: '#6b5a3e', barbe: 'moustache' }, { age: 'aine' }], prog: [{ de: Hh(9), a: Hh(11, 40), ou: 'p2', pose: 'balai', cap: -Math.PI / 2, dire: 'jardin' }, { de: Hh(14, 15), a: Hh(16, 40), ou: 'p2', pose: 'balai', cap: -Math.PI / 2, dire: 'jardin' }] },
        { id: 'gisele', chez: 'rP', look: [{ femme: true, tenue: 'veste', matelasse: true, haut: '#5f6f8a', bas: '#3a3f47', chapeau: 'bonnet', chapeauC: '#c8553d' }, { age: 'aine' }], prog: [{ de: Hh(10), a: Hh(10, 50), ou: 'p4', pose: 'frotte', cap: -Math.PI / 2, dire: 'jardin' }, { de: Hh(11), a: Hh(12), ou: 'bV', pose: 'assis', banc: J.bancV, dire: 'banc' }, { de: Hh(14, 30), a: Hh(16, 15), ou: 'bV', pose: 'assis', banc: J.bancV, dire: 'banc' }] },
        { id: 'noemie', chez: 'rP', look: [{ femme: true, tenue: 'pull', haut: '#c08a2e', bas: '#2c3e50', chapeau: null }, { age: 'jeune' }], prog: [{ de: Hh(7, 20), a: Hh(7, 55), j: BACS, ou: 'rP', pose: 'navette', vers: 'bac', porte: 'sac', aller: true, dire: 'bacs' }, { de: Hh(10), a: Hh(11, 20), j: SAMEDI, ou: 'rP', pose: 'navette', vers: 'voit', porte: 'carton', aller: true, dire: 'cartons' }] },
        // la maman du square, sur son banc quand les petits jouent
        { id: 'lison', chez: 'rP', look: [{ femme: true, tenue: 'veste', haut: '#2f5d50', bas: '#34495e', chapeau: null, foulard: '#d9cdb2' }, { age: 'adulte' }], prog: [{ de: Hh(10, 15), a: Hh(11, 45), j: LIBRE, ou: 'qb', pose: 'assis', banc: SQ.bancs[0], dire: 'square' }, { de: Hh(14, 45), a: Hh(16, 30), j: LIBRE, ou: 'qb', pose: 'assis', banc: SQ.bancs[0], dire: 'square' }] },
        // le bricoleur : devant son garage, un moteur, une voiture
        { id: 'samir', chez: 'sP', look: [{ tenue: 'salopette', haut: '#34495e', bas: '#34495e', chaussures: '#2a2420', chapeau: null, barbe: 'courte' }, { age: 'adulte', hiver: false }], prog: [{ de: Hh(9, 30), a: Hh(12), j: FIN, ou: 'gar', pose: 'frotte', cap: 0, voiture: so.auto0, dire: 'garage' }, { de: Hh(17), a: Hh(18, 15), j: OUVRES, ou: 'gar', pose: 'frotte', cap: 0, voiture: so.auto0, dire: 'garage' }] },
        { id: 'edgar', chez: 'nC', look: [{ tenue: 'veste', haut: '#6b7f99', bas: '#2c3038', chapeau: null, lunettes: true }, { age: 'adulte' }], prog: [{ de: Hh(11, 30), a: Hh(11, 50), j: SEMAINE, ou: 'nCb', pose: 'courrier', cap: Math.PI, dire: 'courrier' }, { de: Hh(8, 10), a: Hh(9), j: SEMAINE, ou: 'nC', pose: 'balai', cap: 1.3, dire: 'balai' }] },
      ],
      flaneurs: [{ zone: [-12.5, 134.25, 2, 134.45], de: Hh(8, 30), a: Hh(18, 40) }, { zone: [-20, 141.8, 2, 142.1], de: Hh(9), a: Hh(18), oa: { age: 'aine' } }, { zone: [-77, 137.2, -72, 139.0], de: Hh(9, 30), a: Hh(17, 30) },
        ...[['#c8553d', 7], ['#3f6fa8', 9], ['#e0b12a', 6]].map(([c, age], i) => ({ zone: i === 1 ? [-18.4, 152.0, -13.2, 152.6] : [-16.95, 146.4, -16.6, 152.6], de: Hh(10, 15), a: Hh(12), j: LIBRE, allure: 1.5 + 0.25 * i, id: 'minot', look: { tenue: 'pull', haut: c, bas: '#34495e', chapeau: 'bonnet', chapeauC: ['#2f5d50', '#8e2a3b', '#6b7f99'][i], femme: i === 2 }, oa: { age, hiver: false } })),
        ...[['#8e2a3b', 8], ['#5f8a6a', 7], ['#d9812a', 10]].map(([c, age], i) => ({ zone: i === 1 ? [-18.4, 152.0, -13.2, 152.6] : [-16.95, 146.4, -16.6, 152.6], de: Hh(14, 30), a: Hh(16, 45), j: LIBRE, allure: 1.6 + 0.2 * i, id: 'minot', look: { tenue: 'pull', haut: c, bas: '#2c3e50', chapeau: 'bonnet', chapeauC: '#d9cdb2', femme: i === 1 }, oa: { age, hiver: false } }))],
      oiseaux: { nid: [-33.5, 153.4, -29, 157], perches: [[-38.7, 2.5, 153.6], [-31.2, 1.55, 163.0], [-25.6, 1.12, 160], [-25.6, 1.12, 163], [-29.6, 0.98, 146.2]], n: 7 },
      chat: [{ de: Hh(8), a: Hh(17), x: -38.7, y: 2.17, z: PA[2].cabanon[1], h: 1.4 }],
      chien: { ...lieux.niche, h: Math.PI + 0.3, de: Hh(7, 30), a: Hh(19) },
    };
    /* -- l'avenue : le clos Marguerite, les maisons de ville, le pavillon perché, la maison d'architecte */
    const CM = lieux.clos, cl = id => CM.maisons.find(m => m.id === id), pr = V.perche, ar = V.architecte, zc = CM.zF + 0.95;
    const NB = { cA: [23.3, 134.0], cA1: [23.3, 131.1], cC: [23.3, zc], oC: [CM.xO + 0.9, zc], eC: [CM.xE - 0.9, zc], oS: [CM.xO + 0.9, 131.1], eS: [CM.xE - 0.9, 131.1], bac: [26.0, 131.3], b0: [17.0, 123.5], b0b: [15.5, zc], b0c: [15.5, 122.4], b0d: [15.5, 123.5], b1: [27.2, 123.05], b1b: [28.75, zc], b1c: [28.75, 122.2], b1d: [28.75, 123.05], b2: [31.85, 126.0], k1: [32.1, 131.1], b2b: [CM.xE - 0.9, 126.0], jr: [28.9, 127.3], jr0: [28.9, 131.1],
      vO: [50.9, 134.0], vX: [43.6, 134.0], pP: [pr.portillon[0], 134.4], pB: [pr.boite[0], 134.4], pL: [86.2, 134.4], tr: [15.5, 134.0], trS: [15.5, 142.0], aS: [ar.portillon[0], 142.0], aB: [ar.boite[0], 142.0], aA: [36.0, 142.0], aL: ar.lave };
    for (const m of CM.maisons) NB['d-' + m.id] = [m.porte[0] + 0.75 * Math.sin(m.rot), m.porte[1] + 0.75 * Math.cos(m.rot)];
    const AB = [['cA', 'cA1'], ['cA1', 'cC'], ['oC', 'oS'], ['eC', 'eS'], ['oS', 'cA1'], ['jr0', 'jr'], ['cA1', 'bac'], ['bac', 'jr0'], ['jr0', 'k1'], ['k1', 'eS'], ['k1', 'b2'], ['b0b', 'b0c'], ['b0c', 'b0d'], ['b0d', 'b0'], ['b1b', 'b1c'], ['b1c', 'b1d'], ['b1d', 'b1'], ['cA', 'vX'], ['vX', 'vO'], ['cA', 'tr'], ['tr', 'trS'], ['trS', 'aS'], ['aS', 'aB'], ['aB', 'aA'], ['aA', 'aL'], ['pP', 'pB'], ['pP', 'pL']];
    { const F = [['oC', NB.oC[0]], ['cC', 23.3], ['eC', NB.eC[0]], ['b0b', 15.5], ['b1b', 28.75], ...CM.maisons.slice(0, 4).map(m => ['d-' + m.id, m.porte[0]])].sort((a, b) => a[1] - b[1]); for (let i = 1; i < F.length; i++) AB.push([F[i - 1][0], F[i][0]]); for (const [a, b] of [['d-clos-o1', 'oC'], ['d-clos-o2', 'oS'], ['d-clos-e1', 'eC'], ['d-clos-e2', 'b2b'], ['b2b', 'eC'], ['b2b', 'eS']]) AB.push([a, b]); }
    { let avant = 'vO'; for (const m of lieux.ville) { const v = V[m.id]; NB['s-' + m.id] = v.seuil; NB['t-' + m.id] = v.trottoir; AB.push(['s-' + m.id, 't-' + m.id], [avant, 't-' + m.id]); avant = 't-' + m.id; } AB.push([avant, 'pB']); }
    const avenueQ = {
      nom: 'midi-avenue', x: 44, z: 131, r: 48, loin: 78, N: NB, A: AB,
      gens: [
        { id: 'violette', chez: 'd-clos-2', look: [{ femme: true, tenue: 'veste', haut: '#6e5a7a', bas: '#3a3f47', chapeau: 'bonnet', chapeauC: '#e6c9c0' }, { age: 'aine', canne: true }], prog: [{ de: Hh(10, 15), a: Hh(11, 50), ou: 'b0', pose: 'assis', banc: CM.bancs[0], dire: 'banc' }, { de: Hh(14, 30), a: Hh(16, 30), ou: 'b1', pose: 'assis', banc: CM.bancs[1], dire: 'banc' }] },
        { id: 'achille', chez: 'd-clos-o1', look: [{ tenue: 'veste', haut: '#5d4037', bas: '#3b3b42', chapeau: 'beret', chapeauC: '#1f2a44', barbe: false, lunettes: true }, { age: 'aine' }], prog: [{ de: Hh(9, 30), a: Hh(10, 10), ou: 'd-clos-o1', pose: 'balai', cap: 1.8, dire: 'balai' }, { de: Hh(15), a: Hh(16, 30), ou: 'b1b', pose: 'cause', avec: 'violette', dire: 'cause' }] },
        { id: 'bertille', chez: 'd-clos-e2', look: [{ femme: true, tenue: 'pull', haut: '#5f8a6a', bas: '#3a3f47', tablier: '#d9cdb2', chapeau: null }, { age: 'aine' }], prog: [{ de: Hh(9, 45), a: Hh(11, 15), ou: 'jr', pose: 'frotte', cap: 0, dire: 'jardiniere' }, { de: Hh(16), a: Hh(17), ou: 'b2', pose: 'assis', banc: CM.bancs[2], dire: 'banc' }] },
        { id: 'yvonne', chez: 'd-clos-4', look: [{ femme: true, tenue: 'pull', haut: '#8e6f5a', bas: '#2c3038', tablier: '#6b7f99', chapeau: null }, { age: 'aine' }], prog: [{ de: Hh(7, 25), a: Hh(7, 55), j: BACS, ou: 'd-clos-4', pose: 'navette', vers: 'bac', porte: 'sac', aller: true, dire: 'bacs' }, { de: Hh(8, 30), a: Hh(9, 20), j: SEMAINE, ou: 'd-clos-4', pose: 'balai', cap: 0.5, dire: 'balai' }, { de: Hh(11), a: Hh(11, 40), ou: 'd-clos-4', pose: 'debout', cap: 0, dire: 'seuil' }] },
        { id: 'farid', chez: 's-ville-cochere', look: [{ tenue: 'veste', matelasse: true, haut: '#8a3a32', bas: '#34495e', chapeau: null, barbe: 'courte' }, { age: 'adulte' }], prog: [{ de: Hh(8), a: Hh(8, 50), j: SEMAINE, ou: 't-ville-cochere', pose: 'balai', cap: 1.0, dire: 'balai' }, { de: Hh(17, 30), a: Hh(18, 20), j: SEMAINE, ou: 't-ville-cochere', pose: 'cause', avec: 'leonie', dire: 'cause' }] },
        { id: 'leonie', chez: 's-ville-moellons', look: [{ femme: true, tenue: 'veste', haut: '#2f4a6b', bas: '#2c3038', chapeau: null, foulard: '#c8553d' }, { age: 'adulte' }], prog: [{ de: Hh(11, 10), a: Hh(11, 30), j: OUVRES, ou: 't-ville-moellons', pose: 'courrier', cap: Math.PI, dire: 'courrier' }, { de: Hh(17, 30), a: Hh(18, 20), j: SEMAINE, ou: 't-ville-moellons', pose: 'cause', avec: 'farid', dire: 'cause' }] },
        { id: 'honore', chez: 'pP', look: [{ tenue: 'pull', haut: '#4a5a3a', bas: '#3b3b42', chapeau: 'casquette', chapeauC: '#8a3a32', barbe: 'moustache' }, { age: 'aine' }], prog: [{ de: Hh(9), a: Hh(10, 30), j: SEMAINE, ou: 'pP', pose: 'balai', cap: 1.7, dire: 'balai' }, { de: Hh(14), a: Hh(15), ou: 'pB', pose: 'debout', cap: 0, dire: 'trottoir' }] },
        { id: 'margaux', chez: 'aS', look: [{ femme: true, tenue: 'veste', haut: '#1d1d1f', bas: '#1d1d1f', chapeau: null, lunettes: true }, { age: 'adulte' }], prog: [{ de: Hh(12, 10), a: Hh(12, 30), j: SEMAINE, ou: 'aB', pose: 'courrier', cap: 0, dire: 'courrier' }, { de: Hh(10), a: Hh(11, 20), j: SAMEDI, ou: 'aL', pose: 'frotte', cap: Math.PI / 2, voiture: ar.auto0, dire: 'voiture' }] },
      ],
      flaneurs: [{ zone: [5, 133.85, 42, 134.15], de: Hh(8, 40), a: Hh(18, 45) }, { zone: [53, 133.85, 79, 134.15], de: Hh(9), a: Hh(18, 30) }, { zone: [24, 121.2, 33, 121.6], de: Hh(10), a: Hh(12), oa: { age: 'aine' } }],
      oiseaux: { nid: [28.6, 122.6, 32.4, 125], perches: [[30.6, 1.64, 123.45], [30.75, 1.64, 123.7], [27.2, 0.98, 122.1], [32.8, 0.98, 126.4], [23.3, 3.0, 132.9]], n: 6 },
      chat: [{ de: Hh(9), a: Hh(16, 30), x: 8, y: 0.78, z: 132.9, h: 0.2 }],
    };
    lieux.quartiers = [moulin, avenueQ];
  }
}
