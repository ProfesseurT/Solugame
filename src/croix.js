// Le faubourg de la Croix (Teddy, 28/12/2026 : « tu vas rajouter des quartiers dans les mêmes conditions d'avant avec un
// remplissage cohérent »). L'entrée de ville, au nord de la départementale, entre l'allée du domaine et le calvaire du
// bourg : avant, la route longeait un pré vide et une file de peupliers, la ville s'arrêtait net. Pas de rue neuve : tout
// donne sur la départementale par un trottoir continu, du portail du domaine (une sente de gravier le long de l'allée) au
// trottoir du bourg. D'ouest en est :
//
// - le Domaine des Peupliers, un vigneron voisin : sa maison de tuffeau, son chai en pignon sur la cour, son portail ;
// - la placette de la Croix, autour de la vieille croix de fer du carrefour : deux peupliers gardés de l'ancien alignement,
//   l'abri du car (la ligne 12 passe devant), un banc ; au fond, la Forge de la Croix, l'atelier du ferronnier ;
// - quatre maisons de faubourg en bande, à l'alignement, toutes différentes, leurs jardins clos derrière ;
// - l'ancien relais de poste : un long corps de logis percé d'un porche, sa cour, sa remise aux deux portes cochères ;
// - la maison à la tourelle, derrière sa grille, sa remise au fond de la cour ;
// - un petit collectif ancien de deux étages, sa cour derrière ; le parvis du calvaire, raccordé au trottoir du bourg.
//
// Derrière, un mur de moellons d'un seul tenant et un sentier de gravier, du côté des vignes : rien au nord de z = -16 (les
// tournières du Clos et de la Croix : l'enjambeur y tourne). construireCroix(K) (monde.js, après le nord) : les outils de
// faubourgs.js (outilsQuartier), son propre tirage au sort, ce qu'on renverse au rang 14 du registre. Tout est à y = 0.
// Rend { lieux (lieux.croix), reseau (aucune ligne : pas de rue neuve), groupes }.
import { B, C, S, toit, teinter, deplacer, tournerY, T } from './modeles.js';
import { Atelier } from './engins.js';
import { SOLS_X } from './relief.js';
import { ferie } from './outils.js';
import { outilsQuartier, MURS } from './faubourgs.js';

const { TUF, PIERRE, APPUI, MOELLONS, ENDUITS, ARD, VITRE, LAMPE, ENR, LIGNE, GRAV, GRAV2, PAVE, TROTT, BORD, BOIS, BOIS2, BOIS3, BOIS_CLAIR, FER, ANTH, HAIE, LAURIER, BUIS } = MURS;
const TAILLE = '#efe6d3', CANIVEAU = '#a89c88', NOIR = '#2d2d33', ROUILLE = '#7a4a2e', CUIVRE = '#9a5a3e';
export const NOMS = { quartier: 'Le faubourg de la Croix', placette: 'Placette de la Croix', forge: 'La Forge de la Croix', relais: 'L\'ancien relais de poste', domaine: 'Domaine des Peupliers', arret: 'Arrêt La Croix', tourelle: 'La maison à la tourelle', sentier: 'Sentier des Tournières' };
/* Le plan (lu aussi par le banc). ZF : le nu des clôtures et des façades à l'alignement ; ZC : le bord de la chaussée de
   la départementale ; X0, X1 : le trottoir haut ; ZN : le nu du mur du fond ; bateaux : les entrées de cour (le trottoir
   abaissé) ; passages : les deux passages piétons (le second sur le plateau de l'entrée du bourg, relief.js BOSSES). */
export const PLAN_X = {
  ZF: 4.0, ZC: 6.5, X0: -78.4, X1: 18.0, ZN: -14.6, marche: 5.12, coupe: -27.4,
  bateaux: [[-77.9, -72.9], [-63.4, -60.0], [-19.4, -15.4], [0.0, 3.2], [14.7, 17.9]],
  passages: [{ x: -46.4, l: 2.4, y: 0.04 }, { x: 8, l: 2.6, y: 0.162 }],
  placette: { x0: -63.6, x1: -48.6, z0: -6.4, z1: 4.0 }, parvis: { x0: 18.35, x1: 25, z0: -1.9, z1: 6.36 },
  sentier: { z0: -15.95, z1: -14.95, x0: -86.6, x1: 21.3 },
};
const { ZF, ZC, X0, X1, ZN } = PLAN_X, P_FOND = ZF - ZN;

/* ---------------------------------------------------------------- les panneaux (l'atlas des enseignes, monde.js) */
const ENTREE = barre => (c, W, H) => { // (l'entrée d'agglomération : blanc à listel rouge ; barré de rouge quand on en sort)
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c8202a'; c.lineWidth = H * 0.13; c.strokeRect(H * 0.085, H * 0.085, W - H * 0.17, H - H * 0.17);
  c.fillStyle = '#1d1d1d'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${H * 0.5}px Arial, sans-serif`; c.fillText('LE BOURG', W / 2, H * 0.54);
  if (barre) { c.strokeStyle = '#c8202a'; c.lineWidth = H * 0.13; c.beginPath(); c.moveTo(W * 0.06, H * 0.94); c.lineTo(W * 0.94, H * 0.06); c.stroke(); }
};
const ARRET = (c, W, H) => { // (le poteau d'arrêt des Cars Tuffeau, le réseau inventé d'autocar.js)
  c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, W, H); c.fillStyle = '#1f4e8c'; c.fillRect(0, 0, W, H * 0.36); c.fillStyle = '#c98a2e'; c.fillRect(0, H * 0.36, W, H * 0.05);
  c.fillStyle = '#f4f1ea'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${H * 0.17}px Arial, sans-serif`; c.fillText('CARS TUFFEAU', W / 2, H * 0.19);
  c.fillStyle = '#1d1d1d'; c.font = `bold ${H * 0.2}px Arial, sans-serif`; c.fillText('La Croix', W / 2, H * 0.6); c.font = `${H * 0.13}px Arial, sans-serif`; c.fillText('Ligne 12 · Gare routière', W / 2, H * 0.84);
};
const PEINT = (l1, l2, fond, encre = '#efe6d3') => (c, W, H) => {
  c.fillStyle = fond; c.fillRect(0, 0, W, H); c.strokeStyle = encre; c.lineWidth = 3; c.strokeRect(5, 5, W - 10, H - 10);
  c.fillStyle = encre; c.textAlign = 'center'; c.textBaseline = 'middle';
  if (!l2) { c.font = `bold ${H * 0.46}px Georgia, serif`; c.fillText(l1, W / 2, H * 0.54); return; }
  c.font = `italic ${H * 0.22}px Georgia, serif`; c.fillText(l1, W / 2, H * 0.31); c.font = `bold ${H * (l2.length > 18 ? 0.19 : l2.length > 14 ? 0.24 : 0.3)}px Georgia, serif`; c.fillText(l2, W / 2, H * 0.67);
};
const GRAVE = t => (c, W, H) => { c.fillStyle = '#e6dcc6'; c.fillRect(0, 0, W, H); c.strokeStyle = '#b8ab8e'; c.lineWidth = 3; c.strokeRect(4, 4, W - 8, H - 8); c.fillStyle = '#6b5a48'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${H * 0.5}px Georgia, serif`; c.fillText(t, W / 2, H * 0.55); };

export function* construireCroix(K) {
  const { atlas, plan, contact } = K;
  const lieux = { maisons: [], garees: [], flaques: [], noms: NOMS, mobilier: [], fenetres: [], reperes: [], vie: {}, plan: PLAN_X, reseau0: [] }, reseau = [], garees = lieux.garees;
  const { rr, zone, ouvrir, repere, mailler, boite, sansHerbe, feuillage, bois, sole, couronne, poserLogis, boiteAuxLettres, poubelle, corbeille, panneau, reverbere, arbre, banc, rangee, COUL_BOITES, pioche, lot, terrain, terrasse, abri, potager, fruitier, bucher, linge } =
    outilsQuartier(K, { rang: 14, graine: 281226, sols: SOLS_X, lieux, vie: lieux.vie });
  const ZONES = [zone('Le faubourg de la Croix, à l\'ouest'), zone('Le faubourg de la Croix, à l\'est')];
  let H = null;

  /* -- de petits outils */
  const murX = (x0, z0, x1, z1, h, c, chap) => lot(x0, z1, 0, x1 - x0, z1 - z0).mur(0, x1 - x0, 0, z1 - z0, h, c, chap);
  const haieX = (x0, z0, x1, z1, h, c = HAIE) => lot(x0, z1, 0, x1 - x0, z1 - z0).haie(0, x1 - x0, 0, z1 - z0, h, c);
  const peint = (x0, z0, x1, z1, y = 0.04) => H.S.push(teinter(B(x1 - x0, 0.012, z1 - z0, LIGNE, (x0 + x1) / 2, y, (z0 + z1) / 2), LIGNE, T.peinture));
  const buis = (x, z, r = 0.45, y = 0) => { H.G.push(feuillage(S(r, BUIS, x, y + r * 0.95, z, 1, 0.95, 1, 1), BUIS)); boite(x - r * 0.9, z - r * 0.9, x + r * 0.9, z + r * 0.9); };
  const pot = (x, z, y = 0) => { H.D.push(C(0.2, 0.15, 0.34, 8, CUIVRE, x, y + 0.17, z), feuillage(S(0.25, BUIS, x, y + 0.5, z, 1, 0.9, 1), BUIS)); };
  const sapin = (x, z, y = 0, k = 1) => {
    H.G.push(C(0.34 * k, 0.26 * k, 0.5 * k, 8, CUIVRE, x, y + 0.25 * k, z)); for (const [r, h, yy, c] of [[0.95, 1.1, 1.05, '#2f5d3a'], [0.72, 1.0, 1.75, '#35663f'], [0.46, 0.9, 2.4, '#3d6b3a']]) H.G.push(feuillage(C(0, r * k, h * k, 8, c, x, y + yy * k, z), c));
    for (let i = 0; i < 14; i++) { const a = i * 2.4, yy = 0.75 + i * 0.13, r0 = 0.86 * (1 - (yy - 0.5) / 2.5) + 0.05; H.D.push(S(0.055 * k, ['#b8202a', '#d6a92a', '#e9ecef'][i % 3], x + Math.cos(a) * r0 * k, y + yy * k, z + Math.sin(a) * r0 * k)); }
    H.D.push(S(0.08 * k, '#d6a92a', x, y + 2.9 * k, z)); boite(x - 0.45 * k, z - 0.45 * k, x + 0.45 * k, z + 0.45 * k); contact.tache(x, z, 0.9 * k, 0.9 * k, 0.3, y + 0.03);
  };
  const barrique = (x, z, couchee = false) => { H.G.push(bois(couchee ? C(0.34, 0.34, 0.95, 10, '#8a6a48', x, 0.36, z, 'x') : C(0.3, 0.3, 0.95, 10, '#8a6a48', x, 0.48, z), '#8a6a48')); for (const e of [-0.3, 0.3]) H.D.push(couchee ? C(0.35, 0.35, 0.04, 10, NOIR, x + e, 0.36, z, 'x', 0, 0) : C(0.31, 0.31, 0.04, 10, NOIR, x, 0.48 + e, z, 'y', 0, 0)); boite(x - (couchee ? 0.5 : 0.32), z - 0.34, x + (couchee ? 0.5 : 0.32), z + 0.34); contact.tache(x, z, 0.9, 0.8, 0.3, 0.06); };
  // un poteau de panneau (renversable) et ses faces : [largeur et hauteur du dessin, dessin, largeur, hauteur, y, cap]
  const pan = (x, z, faces, y0 = 0.11, hp = 2.75) => {
    const F = [], G = [B(0.06, hp, 0.06, '#8d9196', x, y0 + hp / 2, z)];
    for (const [w, h, d, l, hh, y, cap] of faces) { const nx = Math.sin(cap), nz = Math.cos(cap); atlas.poser(w, h, d, l, hh, x + nx * 0.05, y0 + y, z + nz * 0.05, cap); F.push(atlas.dernier); G.push(B(l + 0.03, hh + 0.03, 0.03, '#8d9196', x + nx * 0.03, y0 + y, z + nz * 0.03, cap)); }
    return panneau(x, z, F, ...G);
  };
  // une maison posée à l'alignement (la façade au sud, sur le trottoir), de x0 à x0 + w
  const aligne = (o, x0, id) => poserLogis(o, x0 + o.w / 2, ZF - o.d / 2, 0, 0, id);
  // le seuil d'une porte sur le trottoir (une marche de pierre), la boîte aux lettres scellée à côté
  const seuil = (m, cote = 1) => { const [px] = m.porte; H.G.push(B(1.5, 0.1, 0.5, '#cbbf9f', px, 0.16, ZF + 0.26)); H.D.push(B(0.36, 0.26, 0.05, pioche(COUL_BOITES), px + cote * 0.95, 1.25, ZF + 0.04)); };

  /* ================================================================ le trottoir, d'un bout à l'autre
     Des pavés gris à 11 cm, leur bordure de pierre, un caniveau pavé au bord de la chaussée ; abaissé devant chaque entrée
     de cour (les bateaux) ; les deux passages piétons ; par zone : de xa à xb. */
  const trottoir = (xa, xb) => {
    const haut = (a, b) => { if (b - a < 0.05) return; sole(a, ZF, b, ZC - 0.14, TROTT, 0.11, T.paves, 'paves'); H.S.push(B(b - a, 0.16, 0.15, BORD, (a + b) / 2, 0.05, ZC - 0.07)); };
    const bas = (a, b) => {
      if (b - a < 0.05) return;
      sole(a, ZF, b, ZC - 0.14, TROTT, 0.055, T.paves, 'paves'); H.S.push(B(b - a, 0.07, 0.15, BORD, (a + b) / 2, 0.03, ZC - 0.07));
      // (les deux rampants, de 11 cm au niveau de l'entrée)
      const at = new Atelier(); for (const [x, s] of [[a, 1], [b, -1]]) if (x > xa + 0.1 && x < xb - 0.1) at.quad([x, 0.112, ZF], [x, 0.112, ZC - 0.14], [x + s * 0.5, 0.057, ZC - 0.14], [x + s * 0.5, 0.057, ZF], TROTT, T.paves, [0, 1, 0]);
      H.S.push(...at.geos());
    };
    let a = xa;
    for (const [b0, b1] of PLAN_X.bateaux) { if (b1 <= xa || b0 >= xb) continue; haut(a, Math.max(xa, b0)); bas(Math.max(xa, b0), Math.min(xb, b1)); a = Math.min(xb, b1); }
    haut(a, xb);
    H.S.push(B(xb - xa, 0.012, 0.26, CANIVEAU, (xa + xb) / 2, 0.031, ZC + 0.13)); // (le caniveau pavé, sur la rive de la chaussée)
    plan.push({ t: 'r', x0: xa, z0: ZF, x1: xb, z1: ZC, c: '#b4b0a7' });
  };
  const passage = ({ x, l, y }) => { for (let k = 0; k < 8; k++) peint(x - l / 2, ZC + 0.42 + k * 0.8, x + l / 2, ZC + 0.92 + k * 0.8, y); };
  // un arbre du trottoir dans sa grille de fonte ; un réverbère de fonte, son bras au-dessus de la chaussée
  const arbreT = (x, espece = 'tilleul', h = 5.6) => { H.S.push(B(1.1, 0.02, 0.9, '#4a4640', x, 0.112, 5.86)); arbre(espece, x, 5.86, h, 1.5); };
  const lampe = x => reverbere(x, 5.92, 0, 1, 0.11);

  H = ouvrir(ZONES[0], 0);
  yield;
  trottoir(X0, PLAN_X.coupe); passage(PLAN_X.passages[0]);
  sentes(); domaine(); placette(); bande(); fondOuest();
  H = ouvrir(ZONES[1], 0);
  trottoir(PLAN_X.coupe, X1);
  yield;
  relais(); tourelle(); collectif(); parvis(); fondEst();
  vie();
  yield;
  const groupes = mailler(ZONES);
  return { lieux, reseau, groupes };

  /* ================================================================ les sentes
     Du portail du domaine au trottoir : une sente de gravier le long de l'allée (à plat, sans bordure : le tracteur et sa
     remorque coupent ce coin en tournant) ; l'entrée d'agglomération ; le passage piéton de la placette et son palier, au
     sud, jusqu'au chemin des Grands Champs. */
  function sentes() {
    const y = 0.045, at = new Atelier(), L = [[-86.9, -32.9, 0.6], [-86.1, -30.6, 0.62], [-86.1, -4.0, 0.62], [-85.3, 0.4, 0.66], [-82.8, 3.6, 0.8], [-80.2, 5.0, 1.05], [X0, 5.25, 1.1]];
    // (une bande d'un seul tenant, sans dalle : elle est au niveau du pré)
    for (let i = 0; i < L.length - 1; i++) {
      const n = j => { const a = L[Math.max(0, j - 1)], b = L[Math.min(L.length - 1, j + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }, [nx0, nz0] = n(i), [nx1, nz1] = n(i + 1), a = L[i], b = L[i + 1];
      const Q = [[a[0] + nx0 * a[2], a[1] + nz0 * a[2]], [b[0] + nx1 * b[2], b[1] + nz1 * b[2]], [b[0] - nx1 * b[2], b[1] - nz1 * b[2]], [a[0] - nx0 * a[2], a[1] - nz0 * a[2]]];
      at.quad(...Q.map(([x, z]) => [x, y, z]), GRAV2, T.gravier, [0, 1, 0]);
      const xs = Q.map(q => q[0]), zs = Q.map(q => q[1]), R = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)]; sansHerbe(...R, 0.15); SOLS_X.push([...R, 'gravier']);
    }
    H.S.push(...at.geos()); plan.push({ t: 'l', pts: L.map(p => [p[0], p[1]]), c: '#c9b993', w: 1.3 });
    // l'entrée d'agglomération, au bout du trottoir, tournée vers qui arrive de l'ouest ; au dos, la sortie
    pan(-78.12, 4.52, [[384, 106, ENTREE(false), 2.1, 0.58, 2.5, -Math.PI / 2], [384, 106, ENTREE(true), 2.1, 0.58, 2.5, Math.PI / 2]], 0.11, 2.85);
    // le palier du passage piéton, au sud : des pavés au niveau du pré, jusqu'au chemin des Grands Champs
    sole(-52.7, 13.56, -45.0, 15.0, TROTT, 0.045, T.paves, 'paves'); plan.push({ t: 'r', x0: -52.7, z0: 13.5, x1: -45.0, z1: 15.0, c: '#b4b0a7' });
    repere('faubourg-croix', NOMS.quartier, 'quartier', -30, -4);
  }

  /* ================================================================ le Domaine des Peupliers
     Un vigneron voisin du domaine : la maison de tuffeau à l'étage, en retrait derrière son muret ; le chai, bas et long,
     pignon sur la cour, sa porte de grange lie-de-vin ; le portail entre deux piliers ; des barriques, un vieux pressoir à
     vis ; derrière, un rang de treille, le potager. */
  function domaine() {
    const M = { g: 'mur', h: 1.7, c: MOELLONS[1] };
    const Lt = terrain({ id: 'vigneron', pos: [X0, ZF], rot: 0, larg: 14.8, P: P_FOND, F: 5.0, uc: 10.0, cour: [0.6, 5.4, 6.6], clot: { g: 'mur', h: 0.9, c: MOELLONS[1], pg: 'fer' }, g: GRAV, bal: 12.3, jaune: true,
      maison: { w: 8.4, d: 7.4, h: 5.9, ht: 3.4, mur: TUF, toit: ARD[0], volets: '#6e1f2e', porteC: '#6e1f2e', luc: [-2.3, 2.3], chem: [[-3.5, 0], [3.5, 0]], couronne: true, clos: 0.1,
        ouv: [...rangee('S', 8.4, 3, 1.75, 1), ...rangee('S', 8.4, 3, 4.55), ...rangee('N', 8.4, 2, 1.75), ...rangee('N', 8.4, 2, 4.55), { f: 'E', u: 0, y: 4.5, t: 'f' }, { f: 'O', u: 1.6, y: 1.75, t: 'f' }] },
      annexes: [{ id: 'chai', uc: 2.9, F: 6.6, maison: { w: 4.8, d: 11, h: 3.6, ht: 2.5, surZ: true, mur: MOELLONS[0], toit: ARD[1], volets: '#6e1f2e', porteC: '#6e1f2e', chem: [],
        ouv: [{ f: 'S', u: 0, t: 'G', l: 2.9, h: 3.0, c: '#6e1f2e' }, { f: 'S', u: 0, y: 4.75, t: 'o' }, { f: 'E', u: -2.6, y: 1.8, t: 'f' }, { f: 'E', u: 1.4, y: 1.8, t: 'f' }, { f: 'N', u: 0, y: 4.6, t: 'o' }, { f: 'O', u: -3.4, y: 2.0, t: 'f' }, { f: 'O', u: 3.4, y: 2.0, t: 'f' }] } }],
      cotes: { g: M, d: { ...M, c: MOELLONS[0] } },
      plus: (Lt, m) => {
        const { W } = Lt;
        Lt.sol2(0.6, 5.4, -0.02, 0, GRAV, 0.05, T.gravier, 'gravier');
        // l'enseigne du domaine, sur le pignon du chai ; la lanterne au-dessus de la porte de grange
        { const [x, z] = W(2.9, 6.6); atlas.poser(384, 128, PEINT('Vigneron récoltant', NOMS.domaine.toUpperCase(), '#6e1f2e'), 2.5, 0.83, x, 3.72, z + 0.04, 0); H.G.push(bois(B(2.62, 0.95, 0.05, BOIS2, x, 3.72, z + 0.01), BOIS2));
          H.D.push(B(0.05, 0.05, 0.5, FER, x + 1.75, 3.2, z + 0.25), B(0.2, 0.3, 0.2, FER, x + 1.75, 3.0, z + 0.48), teinter(B(0.15, 0.2, 0.15, LAMPE, x + 1.75, 2.98, z + 0.48), LAMPE, T.lampe)); lieux.flaques.push([x + 1.0, z + 1.6, 3.6, []]); }
        // devant le chai : deux barriques debout, une couchée sur son chantier, des caisses de vendange empilées
        { const [x, z] = W(0.82, 6.1); barrique(x, z); barrique(x + 0.04, z + 0.72); const [cx, cz] = W(5.0, 6.1); for (let k = 0; k < 4; k++) H.G.push(B(0.6, 0.3, 0.42, k % 2 ? '#b8463a' : '#8e2a3b', cx, 0.2 + k * 0.31, cz)); boite(cx - 0.32, cz - 0.23, cx + 0.32, cz + 0.23); }
        // le jardin de devant : le vieux pressoir à vis sur sa maie de pierre, deux buis, la niche du chien
        { const [x, z] = W(12.25, 2.3); H.G.push(C(1.05, 1.05, 0.34, 12, PIERRE, x, 0.17, z), bois(C(0.72, 0.72, 0.7, 12, '#7a5a3c', x, 0.7, z), '#7a5a3c'), C(0.06, 0.06, 1.7, 8, FER, x, 1.3, z), bois(B(1.5, 0.14, 0.2, BOIS2, x, 1.15, z), BOIS2), B(1.3, 0.05, 0.05, FER, x, 2.05, z, 0.5)); for (const yy of [0.48, 0.92]) H.D.push(C(0.74, 0.74, 0.05, 12, NOIR, x, yy, z, 'y', 0, 0)); boite(x - 1.0, z - 1.0, x + 1.0, z + 1.0); contact.tache(x, z, 2.2, 2.2, 0.3, 0.03); lieux.pressoir = { x, z }; }
        buis(...W(7.0, 1.6), 0.5); buis(...W(8.3, 4.2), 0.42);
        { const [x, z] = W(7.2, 3.9); H.G.push(bois(B(1.0, 0.7, 0.9, '#6e1f2e', x, 0.4, z), '#6e1f2e'), ...toit(1.0, 0.9, 0.35, ARD[0], x, 0.75, z, true, { mur: '#6e1f2e', egout: 0.08, rive: 0.06, ep: 0.05 })); H.D.push(B(0.02, 0.5, 0.42, '#1d1d1f', x + 0.51, 0.3, z)); boite(x - 0.5, z - 0.45, x + 0.5, z + 0.45); lieux.niche = { x: x + 1.3, z: z - 0.1 }; }
        // derrière : la treille le long du mur (ses piquets, ses fils, les vieux ceps nus), le potager, un fruitier, le bûcher
        { const [x0, z0] = W(13.9, 13.2), [, z1] = W(13.9, 17.6); for (let k = 0; k <= 4; k++) { const z = z0 + (z1 - z0) * k / 4; H.G.push(bois(B(0.07, 1.6, 0.07, BOIS3, x0, 0.8, z), BOIS3)); if (k < 4) H.D.push(bois(C(0.035, 0.05, 1.0, 5, '#4a3324', x0 - 0.05, 0.5, z + (z1 - z0) / 8), '#4a3324'), bois(B(0.03, 0.03, Math.abs(z1 - z0) / 4.4, '#4a3324', x0 - 0.05, 1.02, z + (z1 - z0) / 8), '#4a3324')); } for (const yy of [1.0, 1.5]) H.D.push(B(0.012, 0.012, Math.abs(z1 - z0), '#8d9196', x0, yy, (z0 + z1) / 2)); }
        potager(lot(...W(11.8, 15.4), 0, 4, 4), 0, 0, 2); fruitier(Lt, 8.0, 16.2, 4.2); bucher(...W(7.6, 17.75), 2.4);
        terrasse(Lt, 6.4, 10.2, 12.45, 14.6);
        // du côté de l'allée du domaine (ce qu'on voit en sortant de chez soi) : la réclame peinte sur le long mur du chai, la
        // porte de la cour dans le mur, deux fruitiers dans le pré, entre le mur et la sente
        { const [x, z] = W(0.5, 12.1); atlas.poser(384, 96, PEINT('Vins de Loire · Vente au caveau', NOMS.domaine.toUpperCase(), '#efe6d3', '#6e1f2e'), 3.6, 0.9, x - 0.03, 2.45, z, -Math.PI / 2); }
        H.D.push(B(0.03, 1.9, 1.1, TAILLE, X0 - 0.012, 0.95, -0.4), bois(B(0.05, 1.7, 0.86, '#6e1f2e', X0 - 0.03, 0.86, -0.4), '#6e1f2e'), S(0.03, '#c9a55a', X0 - 0.07, 0.9, -0.1)); // (la porte de la cour, dans le mur)
        for (const z of [-9.4, -14.0]) arbre('fruitier', -81.2, z, 4.4, 1.6);
      } });
    garees.push([-74.6, 0.5, Math.PI, '#5c6f8a', 0.05]);
    lieux.vie.vigneron.auto0 = [-74.6, 0.5];
    repere('domaine-peupliers', NOMS.domaine, 'lieu', -75.4, 2.6);
    arbreT(-69.4, 'erable');
    lampe(-71.6);
    return Lt;
  }

  /* ================================================================ la placette de la Croix
     Autour de la croix de fer du carrefour (monde.js : elle n'a pas bougé) : du stabilisé, un carré de pavés au pied de la
     croix, les deux peupliers gardés de l'alignement de la départementale, un banc, l'abri du car et son poteau d'arrêt ;
     au fond, la Forge de la Croix : l'atelier du ferronnier, sa grande porte, sa cheminée qui fume, l'enclume dehors. */
  function placette() {
    const { x0, x1, z0, z1 } = PLAN_X.placette;
    sole(x0, z0, x1, z1, GRAV, 0.05, T.gravier, 'gravier'); plan.push({ t: 'r', x0, z0, x1, z1, c: '#cfc1a0' });
    sole(-56.9, 1.1, -53.1, z1, PAVE, 0.058, T.paves, 'paves');
    for (const x of [-62, -52.2]) H.S.push(teinter(C(1.0, 1.0, 0.07, 12, '#6b5a48', x, 0.045, -3.5), '#6b5a48', T.terre));
    // le banc, tourné vers la croix ; la corbeille ; le sapin de Noël de la placette, en pot
    const bancP = [-58.6, 2.3, Math.PI / 2]; banc(...bancP); corbeille(-49.2, 2.1, 0.05); sapin(-57.6, -1.9, 0.05, 1.05);
    // l'abri du car : quatre poteaux d'acier, le fond et un côté vitrés, le toit débordant, le banc, le plan de la ligne
    {
      const ax = -51.5, az = 2.75, w = 3.3, p = 1.5, hA = 2.35, V = '#8fa9b5';
      for (const [dx, dz] of [[-w / 2, -p / 2], [w / 2, -p / 2], [-w / 2, p / 2], [w / 2, p / 2]]) { H.G.push(B(0.08, hA, 0.08, ANTH, ax + dx, hA / 2 + 0.05, az + dz)); boite(ax + dx - 0.07, az + dz - 0.07, ax + dx + 0.07, az + dz + 0.07); }
      H.G.push(B(w + 0.5, 0.09, p + 0.7, ANTH, ax, hA + 0.1, az + 0.1), B(w + 0.36, 0.03, p + 0.56, '#e9ecef', ax, hA + 0.045, az + 0.1));
      H.G.push(teinter(B(w - 0.1, 1.5, 0.03, V, ax, 1.25, az - p / 2), V, T.vitre), teinter(B(0.03, 1.5, p - 0.1, V, ax - w / 2, 1.25, az), V, T.vitre), B(w, 0.06, 0.06, ANTH, ax, 0.48, az - p / 2), B(w, 0.06, 0.06, ANTH, ax, 2.02, az - p / 2));
      H.LO.push(B(w + 0.5, 0.12, p + 0.7, ANTH, ax, hA + 0.1, az + 0.1), B(w, 1.6, 0.06, V, ax, 1.25, az - p / 2));
      boite(ax - w / 2, az - p / 2 - 0.04, ax + w / 2, az - p / 2 + 0.04); boite(ax - w / 2 - 0.04, az - p / 2, ax - w / 2 + 0.04, az + p / 2);
      banc(ax + 0.2, az - 0.3, 0, false);
      atlas.poser(96, 136, (c, W, Hh) => { c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, W, Hh); c.fillStyle = '#1f4e8c'; c.fillRect(0, 0, W, Hh * 0.16); c.strokeStyle = '#c98a2e'; c.lineWidth = 3; c.beginPath(); c.moveTo(W * 0.2, Hh * 0.3); c.lineTo(W * 0.2, Hh * 0.9); c.stroke(); for (let k = 0; k < 6; k++) { c.fillStyle = k === 2 ? '#c8202a' : '#1f4e8c'; c.beginPath(); c.arc(W * 0.2, Hh * (0.3 + k * 0.12), 4.5, 0, 7); c.fill(); c.fillStyle = '#8d9196'; c.fillRect(W * 0.32, Hh * (0.29 + k * 0.12), W * (0.3 + 0.08 * (k % 3)), 3); } }, 0.5, 0.7, ax - 1.1, 1.3, az - p / 2 + 0.03, 0);
      // (une guirlande de boules sous le bord du toit : Noël)
      for (let i = 0; i < 13; i++) H.D.push(S(0.035, ['#b8202a', '#d6a92a', '#e9ecef', '#2f6b4a'][i % 4], ax - w / 2 + 0.1 + i * (w - 0.2) / 12, hA - 0.03 - 0.1 * Math.sin(i / 12 * Math.PI * 3) ** 2, az + p / 2 + 0.38));
      contact.tache(ax, az + 0.1, w + 0.4, p + 0.6, 0.22, 0.06);
      pan(-49.3, 5.95, [[168, 120, ARRET, 0.62, 0.44, 2.25, Math.PI], [168, 120, ARRET, 0.62, 0.44, 2.25, 0]], 0.11, 2.6);
      lieux.abri = { x: ax, z: az, banc: [ax + 0.2, az - 0.3, 0], attente: [ax - 0.9, az + 1.55] };
      repere('arret-croix', NOMS.arret, 'lieu', ax, az + 1.2);
    }
    /* -- la Forge de la Croix */
    const m = poserLogis({ w: 8.7, d: 7.9, h: 3.9, ht: 2.9, mur: MOELLONS[2], toit: ARD[1], volets: ANTH, porteC: '#3b3f46', chem: [[3.0, -1.2]], clos: 0,
      ouv: [{ f: 'S', u: -1.7, t: 'G', l: 3.0, h: 3.1, c: '#3b3f46' }, { f: 'S', u: 2.5, y: 1.8, t: 'f' }, { f: 'O', u: -1.0, y: 1.8, t: 'f' }, { f: 'O', u: 2.0, y: 1.8, t: 'f' }, { f: 'N', u: -2.2, y: 1.9, t: 'f' }, { f: 'N', u: 2.2, y: 1.9, t: 'f' }, { f: 'S', u: 1.0, y: 5.3, t: 'o' }] }, -53.25, -10.35, 0, 0, 'forge');
    const zf = m.z1, xd = m.x - 1.7;
    // l'enseigne au-dessus de la porte ; la lanterne ; la girouette au coq, sur le faîtage
    atlas.poser(384, 72, PEINT('FORGE DE LA CROIX', null, '#25262a'), 3.5, 0.5, xd, 3.42, zf + 0.04, 0); H.G.push(B(3.6, 0.58, 0.05, FER, xd, 3.42, zf + 0.012));
    H.D.push(B(0.05, 0.05, 0.6, FER, m.x + 1.0, 3.3, zf + 0.3), B(0.22, 0.32, 0.22, FER, m.x + 1.0, 3.06, zf + 0.56), teinter(B(0.16, 0.22, 0.16, LAMPE, m.x + 1.0, 3.04, zf + 0.56), LAMPE, T.lampe)); lieux.flaques.push([m.x + 0.6, zf + 1.8, 4.2, []]);
    { const y = m.faite, x = m.x - 2.4, z = m.z; H.D.push(C(0.02, 0.02, 1.1, 5, FER, x, y + 0.5, z), B(0.7, 0.03, 0.03, FER, x, y + 0.75, z), B(0.03, 0.03, 0.7, FER, x, y + 0.75, z), B(0.5, 0.26, 0.02, FER, x + 0.05, y + 1.05, z), B(0.14, 0.2, 0.02, FER, x + 0.33, y + 1.24, z), C(0, 0.07, 0.2, 4, FER, x - 0.3, y + 1.0, z, 'x')); }
    // devant l'atelier : l'enclume sur son billot, le bac de trempe (un demi-tonneau), le râtelier de fers plats contre le
    // mur, une grille de portail finie posée contre la façade, un tas de charbon
    { const x = -51.4, z = zf + 1.25; H.G.push(bois(C(0.3, 0.34, 0.6, 10, '#7a5a3c', x, 0.35, z), '#7a5a3c'), B(0.5, 0.14, 0.2, NOIR, x, 0.82, z), B(0.3, 0.1, 0.16, NOIR, x, 0.7, z), C(0, 0.08, 0.26, 6, NOIR, x - 0.38, 0.84, z, 'x')); boite(x - 0.36, z - 0.34, x + 0.36, z + 0.34); contact.tache(x, z, 0.9, 0.9, 0.3, 0.06); lieux.enclume = { x, z }; }
    { const x = -57.0, z = zf + 0.55; H.G.push(bois(C(0.4, 0.36, 0.5, 10, '#6b4a30', x, 0.3, z), '#6b4a30'), C(0.36, 0.36, 0.02, 10, '#3f5560', x, 0.5, z)); boite(x - 0.4, z - 0.4, x + 0.4, z + 0.4); }
    { const x = -52.5, z = zf + 0.22; for (const dx of [-0.6, 0.6]) H.G.push(B(0.06, 1.5, 0.3, FER, x + dx, 0.8, z)); for (let k = 0; k < 7; k++) H.D.push(B(0.04, 2.4 - 0.12 * (k % 3), 0.012, k % 2 ? ROUILLE : '#4a4d55', x - 0.45 + k * 0.15, 1.25, z + 0.06, 0)); boite(x - 0.7, z - 0.2, x + 0.7, z + 0.2); }
    { const x = m.x + 3.5, z = zf + 0.12; for (const yy of [0.2, 1.75]) H.D.push(B(1.5, 0.05, 0.04, FER, x, yy, z)); for (let k = 0; k <= 10; k++) H.D.push(B(0.025, 1.6, 0.025, FER, x - 0.72 + k * 0.144, 0.98, z), C(0, 0.03, 0.12, 4, FER, x - 0.72 + k * 0.144, 1.86, z)); }
    // la camionnette du ferronnier, à l'ouest de la placette, le nez vers l'atelier
    garees.push([-61.5, 0.4, Math.PI, '#e9e6de', 0.05]);
    lieux.forge = { porte: [xd, zf + 0.9], x: m.x, zf, auto0: [-61.5, 0.4] }; lieux.placette = { ...PLAN_X.placette, banc: bancP, croix: [-55, 3] };
    repere('placette-croix', NOMS.placette, 'lieu', -56.2, 0.2); repere('forge-croix', NOMS.forge, 'lieu', xd, zf + 1.6);
    lampe(-58.4);
  }

  /* ================================================================ les maisons de faubourg, en bande
     Quatre maisons mitoyennes à l'alignement du trottoir, toutes différentes : tuffeau à lucarne, une étroite à deux
     étages, une basse de moellons à deux lucarnes, une enduite ; leur seuil de pierre, leur bac contre la façade ; derrière,
     un jardin clos de murs chacune (le vieux chêne de la première). */
  function bande() {
    const D = 7.5, xA = -48.6, Lr = lot(xA, ZF, 0, 21.2, P_FOND), L = lieux.bande = [];
    const GAB = [
      { id: 'bande-lucarne', w: 5.6, h: 5.6, ht: 3.2, mur: TUF, toit: ARD[0], volets: '#7d8fa0', porteC: '#2f4a6b', n: 2, porte: 0, luc: [1.3], chem: [[-2.2, 0]], couronne: true },
      { id: 'bande-etroite', w: 4.8, h: 8.0, ht: 2.9, mur: ENDUITS[2], toit: ARD[2], volets: '#4f6b57', porteC: '#2f5d50', n: 2, porte: 1, chem: [[1.8, 0]], niveaux: [4.5, 7.0] },
      { id: 'bande-basse', w: 5.8, h: 3.35, ht: 3.1, mur: MOELLONS[1], toit: ARD[1], volets: '#8a9a7a', porteC: '#5b3a2a', n: 3, porte: 1, luc: [-1.7, 1.7], chem: [[2.4, 0]], niveaux: [], couronne: true },
      { id: 'bande-ocre', w: 5.0, h: 5.95, ht: 3.3, mur: ENDUITS[0], toit: ARD[0], volets: '#7a2a24', porteC: '#6e1f2e', n: 2, porte: 0, chem: [[-1.9, 0], [1.9, 0]] },
    ];
    let u0 = 0;
    for (const [k, g] of GAB.entries()) {
      const w = g.w, x0 = xA + u0, niv = g.niveaux || [4.5];
      const ouv = [...rangee('S', w, g.n, 1.75, g.porte), ...niv.flatMap(y => rangee('S', w, g.n, y)), ...rangee('N', w, 2, 1.75), ...niv.flatMap(y => rangee('N', w, 2, y))];
      if (k === 0) ouv.push({ f: 'O', u: -1.5, y: 1.75, t: 'f' }, { f: 'O', u: 0.4, y: 4.4, t: 'f' });
      if (k === 1) ouv.push({ f: 'E', u: 0, y: 6.9, t: 'f' }, { f: 'O', u: 0, y: 6.9, t: 'f' });
      const m = aligne({ w, d: D, h: g.h, ht: g.ht, mur: g.mur, toit: g.toit, volets: g.volets, porteC: g.porteC, luc: g.luc, chem: g.chem, couronne: g.couronne, clos: 0.18, ouv }, x0, g.id);
      L.push(m); seuil(m, g.porte === 0 ? 1 : -1);
      // son bac contre la façade (un sur deux, le bac de tri) ; un pot devant deux d'entre elles
      poubelle(g.porte === 0 ? x0 + w - 0.75 : x0 + 0.75, ZF + 0.38, 0, k % 2 === 1, 0.11, k === 3);
      if (k % 2 === 0) pot(m.porte[0] + (g.porte === 0 ? -0.95 : 1.0), ZF + 0.3, 0.11);
      // derrière : le mur mitoyen (à l'ouest de chacune), le jardin
      Lr.mur(u0, u0 + 0.35, D, P_FOND - 0.35, 1.7, MOELLONS[k % 3]);
      const jx = x0 + w / 2, jz = -9.0;
      sole(jx - 1.4, -3.5 - 1.6, jx + 1.4, -3.5, PAVE, 0.05, T.paves, 'paves');
      if (k === 0) { H.D.push(B(1.2, 0.05, 0.4, BOIS_CLAIR, jx + 0.6, 0.45, -11.2), B(0.08, 0.45, 0.36, '#8f8a80', jx + 0.1, 0.22, -11.2), B(0.08, 0.45, 0.36, '#8f8a80', jx + 1.1, 0.22, -11.2)); } // (un banc sous le chêne)
      else if (k === 1) { linge(jx - 1.4, jz - 1.6, jx - 1.4, jz + 2.2); arbre('fruitier', jx + 1.0, -12.2, 3.8, 1.3); }
      else if (k === 2) { potager(lot(jx - 1.3, jz + 0.4, 0, 4, 4), 0, 0, 2); H.G.push(bois(B(1.9, 1.9, 1.6, '#7d6b55', jx + 1.6, 0.95, -13.2), '#7d6b55'), ...toit(1.9, 1.6, 0.45, ARD[1], jx + 1.6, 1.9, -13.2, false, { mur: '#7d6b55', egout: 0.14, rive: 0.1, ep: 0.07 })); boite(jx + 0.65, -14.0, jx + 2.55, -12.4); sansHerbe(jx + 0.65, -14.0, jx + 2.55, -12.4, 0.1); }
      else { // (la buanderie du fond du jardin : une petite bâtisse enduite, sa porte, son jour)
        arbre('fruitier', jx - 1.1, -8.4, 4.0, 1.4); poserLogis({ w: 3.0, d: 2.6, h: 2.2, ht: 1.1, mur: ENDUITS[0], toit: ARD[0], socle: false, porteC: '#6e1f2e', chem: [], chaines: false, ouv: [{ f: 'S', u: -0.6, t: 'p' }, { f: 'S', u: 0.95, y: 1.5, t: 'o' }] }, jx + 0.35, -12.6, 0, 0, 'bande-buanderie');
        H.G.push(feuillage(S(0.8, LAURIER, jx + 1.3, 0.7, -6.8, 1.1, 0.9, 1, 1), LAURIER)); boite(jx + 0.6, -7.5, jx + 2.0, -6.1); }
      lieux.vie[g.id] = { id: g.id, seuil: [m.porte[0], ZF + 0.72], trottoir: [m.porte[0], PLAN_X.marche] };
      u0 += w;
    }
    Lr.mur(u0 - 0.35, u0, D, P_FOND - 0.35, 1.7, MOELLONS[1]);
    arbreT(-41.2); lampe(-44.2); lampe(-30.4);
  }

  /* ================================================================ l'ancien relais de poste
     Un long corps de logis de moellons à l'alignement, percé d'un porche (on passe dessous, en voiture comme à pied) ; un
     seul grand toit à lucarnes ; la plaque gravée au-dessus du porche, les chasse-roues ; derrière, la cour (l'auge, la
     pompe, un tilleul) et la remise aux deux portes cochères. */
  function relais() {
    const xA = -27.4, D = 7.5, h = 6.2, ht = 3.6, M = MOELLONS[0], wO = 8.1, wP = 3.8, wE = 7.1, xP0 = xA + wO, xP1 = xP0 + wP, xB = xP1 + wE, cx = (xA + xB) / 2, zc = ZF - D / 2, hP = 3.45, V = '#5f7388';
    const aile = (id, x0, w, porte, luc, chem) => aligne({ w, d: D, h, ht, mur: M, toit: ARD[0], volets: V, porteC: '#3d4f63', luc, chem, clos: 0.14, toitG: () => [], couronne: id === 'relais-ouest',
      ouv: [...rangee('S', w, 3, 1.8, porte), ...rangee('S', w, 3, 4.6), ...rangee('N', w, 2, 1.8), ...rangee('N', w, 2, 4.6)] }, x0, id);
    const mO = aile('relais-ouest', xA, wO, 1, [-2.4, 2.4], [[-3.2, 0]]), mE = aile('relais-est', xP1, wE, 1, [0], [[2.7, 0]]);
    for (const l of [H.G, H.LO]) l.push(B(wP + 0.02, h - hP, D, M, (xP0 + xP1) / 2, (h + hP) / 2, zc), ...toit(xB - xA, D, ht, ARD[0], cx, h, zc, false, { mur: M }));
    // le porche : son linteau de chêne, ses jambages de tuffeau, la clé ; le plafond de solives ; les chasse-roues ; la
    // lanterne sous la voûte
    const xm = (xP0 + xP1) / 2;
    H.G.push(bois(B(wP + 0.5, 0.34, 0.3, BOIS2, xm, hP + 0.1, ZF + 0.06), BOIS2), bois(B(wP + 0.5, 0.34, 0.3, BOIS2, xm, hP + 0.1, ZF - D - 0.06), BOIS2), bois(B(wP, 0.12, D, BOIS, xm, hP - 0.06, zc), BOIS));
    for (const s of [-1, 1]) for (const zz of [ZF + 0.012, ZF - D - 0.012]) H.D.push(B(0.5, hP, 0.02, TAILLE, xm + s * (wP / 2 + 0.25), hP / 2, zz));
    for (let k = 0; k < 6; k++) H.D.push(bois(B(wP, 0.16, 0.14, BOIS2, xm, hP - 0.2, ZF - 0.7 - k * 1.22), BOIS2));
    for (const s of [-1, 1]) for (const zz of [ZF + 0.12, ZF - D - 0.12]) H.G.push(C(0.1, 0.2, 0.55, 8, PIERRE, xm + s * (wP / 2 - 0.16), 0.3, zz));
    H.D.push(B(0.03, 0.5, 0.03, FER, xm, hP - 0.4, zc + 1.2), B(0.22, 0.3, 0.22, FER, xm, hP - 0.78, zc + 1.2), teinter(B(0.16, 0.2, 0.16, LAMPE, xm, hP - 0.8, zc + 1.2), LAMPE, T.lampe)); lieux.flaques.push([xm, zc + 1.2, 3.4, []]);
    H.G.push(B(wP + 0.02, 0.26, 0.18, APPUI, xm, h - 0.2, ZF + 0.07), B(wP + 0.02, 0.26, 0.18, APPUI, xm, h - 0.2, ZF - D - 0.07));
    atlas.poser(384, 60, GRAVE('ANCIEN RELAIS DE POSTE'), 3.0, 0.47, xm, 4.55, ZF + 0.03, 0); H.G.push(B(3.14, 0.6, 0.04, TAILLE, xm, 4.55, ZF + 0.008));
    // (une lucarne de plus, au-dessus du porche : la poulie du grenier à foin)
    H.D.push(B(0.06, 0.06, 0.9, FER, xm, 5.75, ZF + 0.45), C(0.1, 0.1, 0.04, 8, FER, xm, 5.6, ZF + 0.85, 'x'));
    seuil(mO, 1); seuil(mE, -1);
    // le passage pavé, la cour de gravier ; ses murs ; l'auge de pierre et la pompe ; le tilleul
    sole(xP0, ZF - D, xP1, ZF, PAVE, 0.052, T.paves, 'paves'); sole(xA + 0.35, ZN + 0.3, xB - 0.35, ZF - D, GRAV, 0.05, T.gravier, 'gravier'); plan.push({ t: 'r', x0: xA + 0.35, z0: ZN + 0.3, x1: xB - 0.35, z1: ZF - D, c: '#cfc1a0' });
    murX(xB - 0.35, ZN + 0.35, xB, ZF - D, 1.9, M);
    { const x = xA + 1.5, z = -5.6; H.G.push(B(1.9, 0.5, 0.75, PIERRE, x, 0.3, z), B(1.6, 0.04, 0.5, '#4a6a7a', x, 0.54, z), C(0.07, 0.09, 1.3, 8, '#2f5d3a', x - 1.25, 0.65, z), C(0, 0.1, 0.14, 8, '#2f5d3a', x - 1.25, 1.37, z), B(0.5, 0.05, 0.05, '#2f5d3a', x - 1.0, 1.0, z)); H.D.push(B(0.04, 0.04, 0.6, '#1d1d1f', x - 1.25, 1.25, z + 0.28, 0)); boite(x - 1.4, z - 0.4, x + 0.95, z + 0.4); contact.jupe(x - 0.95, z - 0.4, x + 0.95, z + 0.4, 0.4, 0.3); }
    arbre('tilleul', xA + 2.6, -12.2, 8.2, 2.6);
    // la remise, au fond : deux portes cochères, un œil-de-bœuf ; son toit bas
    const mR = poserLogis({ w: 9.6, d: 4.5, h: 3.1, ht: 2.2, mur: MOELLONS[1], toit: ARD[2], chem: [], socle: false,
      ouv: [{ f: 'S', u: -2.5, t: 'G', l: 2.7, h: 2.7, c: '#5f7388' }, { f: 'S', u: 2.5, t: 'G', l: 2.7, h: 2.7, c: '#5d4030' }, { f: 'S', u: 0, y: 2.2, t: 'o' }] }, xB - 0.4 - 4.8, ZN + 0.3 + 2.25, 0, 0, 'relais-remise');
    // les bacs de la cour, contre le mur de l'ouest ; les voitures : une devant la remise, une au pied du tilleul
    poubelle(xA + 0.85, -8.4, Math.PI / 2, false, 0.05); poubelle(xA + 0.85, -9.25, Math.PI / 2, true, 0.05);
    garees.push([mR.x + 2.4, mR.z1 + 2.6, -Math.PI / 2, '#8a3a32', 0.05], [xA + 6.4, -11.4, Math.PI / 2, '#d8cfa6', 0.05]);
    lieux.porche = { x0: xP0, x1: xP1, z0: ZF - D, z1: ZF, x: xm, h: hP, y: hP - 0.2 }; /* (y : sous ses solives, la caméra reste dessous quand on y passe : monde.js lieux.toits) */ lieux.relais = { ouest: mO, est: mE, remise: mR, cour: [xm, -6.2], x0: xA, x1: xB };
    lieux.vie['relais-ouest'] = { id: 'relais-ouest', seuil: [mO.porte[0], ZF + 0.72], trottoir: [mO.porte[0], PLAN_X.marche] }; lieux.vie['relais-est'] = { id: 'relais-est', seuil: [mE.porte[0], ZF + 0.72], trottoir: [mE.porte[0], PLAN_X.marche] };
    repere('relais-poste', NOMS.relais, 'lieu', xm, ZF + 1.0);
    arbreT(-20.8); lampe(-13.9);
  }

  /* ================================================================ la maison à la tourelle
     Une maison bourgeoise en retrait, derrière sa grille sur mur bahut : au milieu de la façade, la tourelle d'escalier à
     huit pans sous sa poivrière d'ardoise ; l'allée, les buis taillés ; la cour et la remise, à l'est. */
  function tourelle() {
    const F = 5.6, E = ENDUITS[1];
    const Lt = terrain({ id: 'tourelle', pos: [-8.4, ZF], rot: 0, larg: 11.8, P: P_FOND, F, uc: 4.4, cour: [8.5, 11.3, 6.4], clot: { g: 'grille', pg: 'fer' }, g: GRAV, garee: '#2f4a6b', gareeV: 3.2, bal: 6.2,
      maison: { w: 8.0, d: 7.6, h: 6.3, ht: 3.5, mur: E, toit: ARD[2], volets: '#9fb3a4', chem: [[-3.3, 0], [3.3, 0]], clos: 0.1,
        ouv: [{ f: 'S', u: -2.7, y: 1.8, t: 'f' }, { f: 'S', u: 2.7, y: 1.8, t: 'f' }, { f: 'S', u: -2.7, y: 4.65, t: 'f' }, { f: 'S', u: 2.7, y: 4.65, t: 'f' }, ...rangee('N', 8, 3, 1.8), ...rangee('N', 8, 3, 4.65), { f: 'O', u: 0, y: 4.65, t: 'f' }, { f: 'E', u: -1.6, y: 1.8, t: 'f' }, { f: 'E', u: 1.2, y: 4.65, t: 'f' }] },
      annexes: [{ id: 'tourelle-remise', uc: 9.95, F: 9.6, maison: { w: 3.0, d: 5.6, h: 2.6, ht: 1.7, surZ: true, mur: E, toit: ARD[2], socle: false, chem: [], ouv: [{ f: 'S', u: 0, t: 'G', l: 2.3, h: 2.25, c: '#5d7d8f' }, { f: 'S', u: 0, y: 3.2, t: 'o' }] } }],
      cotes: { d: { g: 'mur', h: 1.7, c: MOELLONS[2] } },
      plus: (Lt, m) => {
        const { W } = Lt, r = 1.5, ap = r * Math.cos(Math.PI / 8), hT = 9.3, [xt, zt] = W(4.4, F - 0.45), zs = zt + ap;
        for (const l of [H.G, H.LO]) l.push(teinter(C(r, r, hT, 8, E, xt, hT / 2, zt, 'y', Math.PI / 8), E, T.enduit), C(0, r + 0.32, 3.3, 8, ARD[2], xt, hT + 1.65, zt, 'y', Math.PI / 8));
        H.G.push(C(r + 0.1, r + 0.1, 0.22, 8, APPUI, xt, hT - 0.15, zt, 'y', Math.PI / 8), C(r + 0.07, r + 0.07, 0.6, 8, '#b9a98b', xt, 0.3, zt, 'y', Math.PI / 8), C(0.025, 0.025, 1.0, 5, FER, xt, hT + 3.7, zt), S(0.09, '#9aa0a6', xt, hT + 3.4, zt));
        // sa porte (deux marches de pierre), son imposte ; deux fenêtres hautes et étroites, un jour sous la poivrière
        H.G.push(B(1.34, 2.5, 0.05, TAILLE, xt, 1.25, zs + 0.012), B(1.0, 2.2, 0.1, '#2f4a6b', xt, 1.1, zs + 0.03), B(1.7, 0.16, 0.6, '#cbbf9f', xt, 0.08, zs + 0.3), B(1.4, 0.16, 0.34, '#cbbf9f', xt, 0.24, zs + 0.17));
        H.D.push(B(0.7, 0.4, 0.02, VITRE, xt, 2.0, zs + 0.085), S(0.035, '#c9a55a', xt + 0.36, 1.08, zs + 0.1));
        for (const y of [4.3, 6.9]) { H.G.push(B(0.78, 1.5, 0.04, TAILLE, xt, y, zs + 0.01), B(0.56, 1.28, 0.08, '#efe7d6', xt, y, zs + 0.02), B(0.42, 1.12, 0.1, VITRE, xt, y, zs + 0.025)); H.D.push(B(0.42, 0.026, 0.02, '#efe7d6', xt, y, zs + 0.08)); lieux.fenetres.push([xt, y, zs + 0.078, 0, 0.42, 1.12, 0, lieux.maisons.findIndex(q => q.id === 'tourelle') + 1]); }
        boite(xt - r, zt - r * 0.3, xt + r, zt + r, true); couronne(xt, 1.75, zs + 0.2, 0);
        // l'allée, bordée de buis ; deux ifs taillés en cône ; la marquise n'est pas faite : la tourelle abrite la porte
        for (const [u, v] of [[3.3, 1.2], [5.5, 1.2], [3.3, 2.6], [5.5, 2.6]]) buis(...W(u, v), 0.36);
        for (const u of [1.3, 7.4]) { const [x, z] = W(u, 2.2); H.G.push(feuillage(C(0, 0.62, 2.3, 8, '#35502f', x, 1.3, z), '#35502f'), C(0.07, 0.09, 0.3, 6, BOIS, x, 0.15, z)); H.LO.push(C(0, 0.62, 2.3, 6, '#35502f', x, 1.3, z)); boite(x - 0.4, z - 0.4, x + 0.4, z + 0.4); }
        Lt.sol2(8.5, 11.3, -0.02, 0, GRAV, 0.05, T.gravier, 'gravier');
        // derrière : la terrasse, un bouleau, le massif de lauriers
        terrasse(Lt, 2.4, 6.4, 13.25, 15.4); { const [x, z] = W(1.6, 16.2); arbre('bouleau', x, z, 7.4, 1.6); }
        { const [x, z] = W(7.2, 16.6); H.G.push(feuillage(S(0.9, LAURIER, x, 0.8, z, 1.3, 0.9, 1, 1), LAURIER)); boite(x - 1.0, z - 0.8, x + 1.0, z + 0.8); }
        lieux.tourelle = { x: xt, z: zt, r, porte: [xt, zs + 1.0], jardin: W(6.3, 1.9) };
      } });
    repere('maison-tourelle', NOMS.tourelle, 'lieu', -4, 2.6);
    arbreT(-7.2, 'erable'); lampe(-3.0);
    return Lt;
  }

  /* ================================================================ le petit collectif ancien
     Un immeuble de faubourg à deux étages, enduit, cinq travées, ses bandeaux, ses garde-corps de fonte ; six logements, la
     batterie de boîtes aux lettres à la porte ; à l'est, le passage entre deux piliers ; derrière, la cour : trois places,
     les bacs, un fil à linge. */
  function collectif() {
    const w = 11, D = 8.5, h = 8.8, xA = 3.6, E = ENDUITS[0], xB = xA + w;
    const m = aligne({ w, d: D, h, ht: 3.0, mur: E, toit: ARD[1], volets: '#8d9aa5', porteC: '#3b3f46', chem: [[-4.4, 0], [0, 0.6], [4.4, 0]], luc: [-3.3, 3.3], clos: 0.2, couronne: true,
      ouv: [...rangee('S', w, 5, 1.8, 2), ...rangee('S', w, 5, 4.7), ...rangee('S', w, 5, 7.45), ...rangee('N', w, 4, 1.8), ...rangee('N', w, 4, 4.7), ...rangee('N', w, 4, 7.45), { f: 'E', u: 1.4, y: 4.7, t: 'f' }, { f: 'E', u: 1.4, y: 7.45, t: 'f' }, { f: 'O', u: -1.4, y: 4.7, t: 'f' }, { f: 'O', u: -1.4, y: 7.45, t: 'f' }] }, xA, 'collectif');
    // les bandeaux d'étage ; les garde-corps de fonte des fenêtres du premier ; les boîtes aux lettres, les sonnettes
    for (const y of [3.25, 6.1]) H.G.push(B(w + 0.1, 0.16, 0.07, APPUI, m.x, y, ZF + 0.035));
    for (let i = 0; i < 5; i++) { const x = xA + (i + 0.5) * w / 5; H.D.push(B(1.06, 0.04, 0.04, FER, x, 4.6, ZF + 0.13), B(1.06, 0.03, 0.03, FER, x, 4.12, ZF + 0.13)); for (let k = -3; k <= 3; k++) H.D.push(B(0.02, 0.46, 0.02, FER, x + k * 0.16, 4.36, ZF + 0.13)); }
    seuil(m, 1); for (let k = 0; k < 6; k++) H.D.push(B(0.24, 0.17, 0.05, k % 2 ? '#8d9196' : '#9aa0a6', m.porte[0] - 1.1 - (k % 3) * 0.26, 1.45 - Math.floor(k / 3) * 0.19, ZF + 0.04));
    H.D.push(B(0.12, 0.3, 0.03, '#c9a55a', m.porte[0] + 0.78, 1.4, ZF + 0.03));
    // le passage, à l'est : de l'enrobé entre deux piliers, le mur de l'est (il s'arrête avant le calvaire) ; la cour
    sole(xB, ZF - D, X1, ZF, ENR, 0.05, T.enrobe, 'asphalte'); sole(xA, ZN + 0.3, X1, ZF - D, GRAV, 0.05, T.gravier, 'gravier'); plan.push({ t: 'r', x0: xA, z0: ZN + 0.3, x1: X1, z1: ZF - D, c: '#cfc1a0' }, { t: 'r', x0: xB, z0: ZF - D, x1: X1, z1: ZF, c: '#5d6068' });
    for (const x of [xB + 0.22, X1 - 0.02]) { H.G.push(B(0.42, 1.9, 0.42, TUF, x, 0.95, ZF - 0.22), B(0.54, 0.08, 0.54, APPUI, x, 1.94, ZF - 0.22), S(0.17, TAILLE, x, 2.14, ZF - 0.22)); boite(x - 0.22, ZF - 0.44, x + 0.22, ZF); }
    murX(X1, ZN + 0.35, X1 + 0.35, -1.5, 1.8, MOELLONS[2]);
    for (let k = 0; k <= 2; k++) H.S.push(B(0.1, 0.012, 4.6, LIGNE, 7.0 + k * 2.75, 0.056, -11.6));
    garees.push([8.38, -11.5, Math.PI, '#6c8f4e', 0.05], [11.12, -11.5, Math.PI, '#3b3f46', 0.05]);
    // la remise de la cour (les vélos, les outils), dans le coin du nord-ouest
    poserLogis({ w: 2.6, d: 3.0, h: 2.3, ht: 1.2, surZ: true, mur: MOELLONS[2], toit: ARD[1], socle: false, porteC: '#3b3f46', chem: [], ouv: [{ f: 'E', u: 0.3, t: 'p' }, { f: 'S', u: 0, y: 1.6, t: 'o' }] }, 5.0, -12.7, 0, 0, 'collectif-remise');
    for (const [k, x] of [15.0, 15.85, 16.7].entries()) poubelle(x, -13.5, 0, k === 1, 0.05, k === 2);
    haieX(14.3, -6.0, 14.6, -4.9, 1.2, LAURIER);
    arbre('tilleul', 4.8, -6.3, 7.6, 2.3);
    linge(17.45, -9.6, 17.45, -6.2);
    lieux.collectif = { m, porte: m.porte, cour: [16.3, -2.0], bacs: [15.85, -12.5] };
    lieux.vie.collectif = { id: 'collectif', seuil: [m.porte[0], ZF + 0.72], trottoir: [m.porte[0], PLAN_X.marche] };
    // (ni arbre ni réverbère de x = 7 à x = 24, au bord du trottoir : le banc poteaux y lance le van sur le panneau du bourg)
    lampe(5.4);
    passage(PLAN_X.passages[1]);
  }

  /* ================================================================ le parvis du calvaire
     Le calvaire de pierre de l'entrée du bourg (monde.js : il n'a pas bougé) reçoit un parvis de pavés, au niveau du
     trottoir du bourg qu'il rejoint ; un banc de pierre lui fait face. */
  function parvis() {
    const { x0, x1, z0, z1 } = PLAN_X.parvis;
    sole(x0 - 0.35, 1.0, x0, z1, PAVE, 0.047, T.paves, 'paves'); sole(x0, z0, x1, z1, PAVE, 0.047, T.paves, 'paves'); plan.push({ t: 'r', x0: X1, z0, x1, z1: ZC, c: '#cdb998' });
    H.S.push(B(x1 - X1, 0.1, 0.15, BORD, (x1 + X1) / 2, 0.03, ZC - 0.07));
    const b = [23.3, -0.4, -Math.PI / 2]; banc(...b, false);
    for (const z of [-1.2, 2.2]) pot(22.9 + 0.5, z, 0.047);
    lieux.parvis = { ...PLAN_X.parvis, banc: b };
  }

  /* ================================================================ le fond : le mur des jardins, le sentier des Tournières
     Un mur de moellons d'un seul tenant ferme les jardins du côté des vignes ; une porte de jardin dans chacun ; au nord du
     mur, un sentier de gravier, de la sente de l'allée du domaine au parvis du calvaire. */
  function fond(xa, xb, portes) {
    const S0 = PLAN_X.sentier;
    murX(xa, ZN, xb, ZN + 0.35, 1.7, MOELLONS[1]);
    for (const [x, c] of portes) { H.D.push(B(1.1, 1.9, 0.03, TAILLE, x, 0.95, ZN - 0.012), bois(B(0.86, 1.7, 0.05, c, x, 0.86, ZN - 0.03), c), S(0.03, '#c9a55a', x + 0.3, 0.9, ZN - 0.07)); }
    return S0;
  }
  function fondOuest() {
    const S0 = fond(X0, PLAN_X.coupe, [[-66.5, '#6e1f2e'], [-45.6, '#2f4a6b'], [-35.2, '#5b3a2a']]);
    sole(S0.x0, S0.z0, PLAN_X.coupe, S0.z1, GRAV2, 0.04, T.gravier, 'gravier');
    plan.push({ t: 'l', pts: [[S0.x0, -15.45], [20.8, -15.45], [20.8, -1.9]], c: '#c9b993', w: 1.1 });
    repere('sentier-tournieres', NOMS.sentier, 'rue', -40, -15.45);
  }
  function fondEst() {
    const S0 = fond(PLAN_X.coupe, X1 + 0.35, [[-22.4, '#5f7388'], [-3.0, '#5d7d8f'], [9.4, '#3b3f46']]);
    sole(PLAN_X.coupe, S0.z0, S0.x1, S0.z1, GRAV2, 0.04, T.gravier, 'gravier'); sole(20.3, S0.z1, S0.x1, PLAN_X.parvis.z0, GRAV2, 0.04, T.gravier, 'gravier');
  }

  /* ================================================================ ceux qui y vivent (habitants.js : un quartier de plus)
     Personne ne traverse la départementale : tout se passe sur le trottoir du nord, la placette, les cours. */
  function vie() {
    const Hh = (h, m = 0) => h * 60 + m, V = lieux.vie, ZM = PLAN_X.marche, OUVRES = (js, j) => js >= 1 && js <= 5 && !ferie(j), SEMAINE = js => js !== 0, FIN = js => js === 0 || js === 6, SAMEDI = js => js === 6, BACS = js => js === 2 || js === 5;
    const t = x => [x, ZM], A = lieux.abri, PL = lieux.placette, FO = lieux.forge, RE = lieux.relais, CO = lieux.collectif, TO = lieux.tourelle, vg = V.vigneron, to = V.tourelle, PA = lieux.parvis;
    const N = {
      // le trottoir, d'ouest en est (ses points devant chaque porte, chaque entrée)
      tO: t(-77.0), tVc: t(-76.7), tVp: [vg.portillon[0], ZM], tVb: [vg.boite[0], ZM], tPl: t(-56.6), tAb: t(A.attente[0]), tPo: t(lieux.porche.x), tTp: [to.portillon[0], ZM], tTb: [to.boite[0], ZM], tCo: t(16.3), tE: t(17.6),
      // la cour du vigneron (le portail est ouvert), devant le chai
      vC: [-76.7, -0.4], vD: [-76.7, -1.9],
      // la placette : son milieu, le banc, l'abri, la forge (sa porte, l'enclume)
      pM: [-56.6, -1.0], pB: [PL.banc[0] + 0.8, PL.banc[1]], aB: [A.banc[0], A.banc[1] + 0.8], aA: A.attente, fD: FO.porte, fE: [lieux.enclume.x, lieux.enclume.z + 0.85],
      // le porche et la cour du relais ; le passage et la cour du collectif ; le parvis et son banc ; le jardin de la tourelle
      rP: [lieux.porche.x, 1.0], rC: RE.cour, rB: [RE.x0 + 1.9, -8.8], cP: CO.cour, cB: CO.bacs, cC: [16.3, -8.0], xP: [22.0, 4.9], xB: [PA.banc[0] - 0.8, PA.banc[1]],
    };
    const Ar = [['tO', 'tVc'], ['tVc', 'tVp'], ['tVp', 'tVb'], ['tVc', 'vC'], ['vC', 'vD'], ['tPl', 'pM'], ['pM', 'pB'], ['pM', 'fD'], ['fD', 'fE'], ['tAb', 'aA'], ['aA', 'aB'], ['tPo', 'rP'], ['rP', 'rC'], ['rC', 'rB'], ['tTp', 'tTb'], ['tCo', 'cP'], ['cP', 'cC'], ['cC', 'cB'], ['tCo', 'tE'], ['tE', 'xP'], ['xP', 'xB']];
    // (les portes sur le trottoir : le seuil, son point sur la ligne de marche ; puis toute la ligne, d'ouest en est)
    for (const id of ['bande-lucarne', 'bande-etroite', 'bande-basse', 'bande-ocre', 'relais-ouest', 'relais-est', 'collectif']) { N['s-' + id] = V[id].seuil; N['t-' + id] = V[id].trottoir; Ar.push(['s-' + id, 't-' + id]); }
    { const F = Object.entries(N).filter(([, p]) => p[1] === ZM).sort((a, b) => a[1][0] - b[1][0]); for (let i = 1; i < F.length; i++) Ar.push([F[i - 1][0], F[i][0]]); }
    const quartier = {
      nom: 'faubourg-croix', x: -30, z: -2, r: 56, loin: 26, graine: 281227, N, A: Ar, // (il s'éveille à 82 m de son milieu : dès le portail du domaine, pas depuis sa cour)
      gens: [
        // le ferronnier : à l'enclume le matin et l'après-midi, il cause avec le vigneron à la débauche
        { id: 'augustin', chez: 'fD', look: [{ tenue: 'salopette', haut: '#3b3f46', bas: '#34383f', tablier: '#5b4636', chaussures: '#2a2420', chapeau: null, barbe: 'courte' }, { age: 'adulte', hiver: false }], prog: [{ de: Hh(8, 30), a: Hh(12), j: OUVRES, ou: 'fE', pose: 'frotte', cap: Math.PI, dire: 'forge' }, { de: Hh(14), a: Hh(17, 20), j: OUVRES, ou: 'fE', pose: 'frotte', cap: Math.PI, dire: 'forge' }, { de: Hh(17, 30), a: Hh(18, 15), j: OUVRES, ou: 'tPl', pose: 'cause', avec: 'ferdinand', dire: 'cause' }, { de: Hh(10), a: Hh(11, 30), j: SAMEDI, ou: 'pM', pose: 'debout', cap: 0, dire: 'samedi' }] },
        // le vigneron voisin : il balaie sa cour, charge des cartons le samedi, vient causer à la forge
        { id: 'ferdinand', chez: 'vD', look: [{ tenue: 'veste', matelasse: true, haut: '#4a5a3a', bas: '#3b3b42', chaussures: '#4a3324', chapeau: 'casquette', chapeauC: '#6b5a3e', barbe: 'moustache' }, { age: 'adulte' }], prog: [{ de: Hh(8, 10), a: Hh(9), j: SEMAINE, ou: 'vC', pose: 'balai', cap: 0.4, dire: 'cour' }, { de: Hh(10), a: Hh(11, 15), j: SAMEDI, ou: 'vD', pose: 'navette', vers: 'vC', porte: 'carton', aller: true, voiture: vg.auto0, dire: 'cartons' }, { de: Hh(17, 30), a: Hh(18, 15), j: OUVRES, ou: 't-bande-lucarne', pose: 'cause', avec: 'augustin', dire: 'cause' }] },
        // l'aînée de la placette : sur le banc, face à la croix
        { id: 'sidonie', chez: 's-bande-basse', look: [{ femme: true, tenue: 'veste', haut: '#6e5a7a', bas: '#3a3f47', chapeau: 'bonnet', chapeauC: '#d9cdb2', foulard: '#8e2a3b' }, { age: 'aine', canne: true }], prog: [{ de: Hh(10, 15), a: Hh(11, 50), ou: 'pB', pose: 'assis', banc: PL.banc, dire: 'banc' }, { de: Hh(14, 30), a: Hh(16, 20), ou: 'pB', pose: 'assis', banc: PL.banc, dire: 'banc' }] },
        { id: 'perrine', chez: 's-bande-lucarne', look: [{ femme: true, tenue: 'pull', haut: '#5f8a87', bas: '#2c3e50', tablier: '#d9cdb2', chapeau: null }, { age: 'adulte' }], prog: [{ de: Hh(8, 15), a: Hh(9), j: SEMAINE, ou: 't-bande-lucarne', pose: 'balai', cap: 1.2, dire: 'balai' }, { de: Hh(11, 20), a: Hh(11, 40), j: OUVRES, ou: 't-bande-lucarne', pose: 'debout', cap: 0, dire: 'seuil' }] },
        { id: 'gaspard', chez: 's-bande-etroite', look: [{ tenue: 'veste', haut: '#2f4a6b', bas: '#2c3038', chapeau: 'bonnet', chapeauC: '#c8553d' }, { age: 'jeune' }], prog: [{ de: Hh(7, 35), a: Hh(8, 5), j: OUVRES, ou: 'aA', pose: 'debout', cap: 0, dire: 'car' }, { de: Hh(17, 40), a: Hh(18, 20), j: SEMAINE, ou: 't-bande-etroite', pose: 'cause', avec: 'eulalie', dire: 'cause' }] },
        { id: 'eulalie', chez: 's-bande-ocre', look: [{ femme: true, tenue: 'pull', haut: '#8e6f5a', bas: '#3a3f47', tablier: '#6b7f99', chapeau: null }, { age: 'aine' }], prog: [{ de: Hh(9, 30), a: Hh(10, 15), j: SEMAINE, ou: 't-bande-ocre', pose: 'balai', cap: 0.9, dire: 'balai' }, { de: Hh(17, 40), a: Hh(18, 20), j: SEMAINE, ou: 't-bande-ocre', pose: 'cause', avec: 'gaspard', dire: 'cause' }] },
        // au relais : elle balaie le porche, sort les bacs de la cour
        { id: 'hortense', chez: 's-relais-ouest', look: [{ femme: true, tenue: 'veste', matelasse: true, haut: '#5f6f8a', bas: '#3a3f47', chapeau: null, foulard: '#d9cdb2' }, { age: 'adulte' }], prog: [{ de: Hh(7, 20), a: Hh(7, 50), j: BACS, ou: 'rB', pose: 'navette', vers: 'rP', porte: 'sac', dire: 'bacs' }, { de: Hh(8, 20), a: Hh(9, 10), j: SEMAINE, ou: 'rP', pose: 'balai', cap: 0.3, dire: 'porche' }] },
        // à la tourelle : le vieux monsieur taille ses buis, puis regarde passer la route depuis sa grille
        { id: 'anatole', chez: 'tTp', look: [{ tenue: 'veste', haut: '#5d4037', bas: '#3b3b42', chapeau: 'beret', chapeauC: '#1f2a44', lunettes: true, barbe: false }, { age: 'aine' }], prog: [{ de: Hh(11), a: Hh(11, 25), j: OUVRES, ou: 'tTb', pose: 'courrier', cap: Math.PI, dire: 'courrier' }, { de: Hh(15), a: Hh(16, 10), ou: 'tTp', pose: 'debout', cap: 0, dire: 'grille' }] },
        // au collectif : celle qui prend le car, celle qui descend les bacs et s'assoit au calvaire
        { id: 'apolline', chez: 's-collectif', look: [{ femme: true, tenue: 'veste', haut: '#c08a2e', bas: '#2c3e50', chapeau: 'bonnet', chapeauC: '#2f5d50' }, { age: 'jeune' }], prog: [{ de: Hh(7, 40), a: Hh(8, 5), j: OUVRES, ou: 'aB', pose: 'assis', banc: A.banc, dire: 'car' }, { de: Hh(10, 30), a: Hh(11, 30), j: FIN, ou: 'xB', pose: 'assis', banc: PA.banc, dire: 'calvaire' }] },
        { id: 'clotilde', chez: 's-collectif', look: [{ femme: true, tenue: 'pull', haut: '#8e2a3b', bas: '#34383f', chapeau: null, lunettes: true }, { age: 'aine' }], prog: [{ de: Hh(7, 25), a: Hh(7, 55), j: BACS, ou: 'cP', pose: 'navette', vers: 'cB', porte: 'sac', aller: true, dire: 'bacs' }, { de: Hh(14, 45), a: Hh(16, 15), ou: 'xB', pose: 'assis', banc: PA.banc, dire: 'calvaire' }] },
      ],
      flaneurs: [{ zone: [-76, ZM - 0.06, -50, ZM + 0.06], de: Hh(8, 30), a: Hh(18, 40) }, { zone: [-46, ZM - 0.06, 12, ZM + 0.06], de: Hh(9), a: Hh(18, 30) }, { zone: [-44, ZM - 0.06, -10, ZM + 0.06], de: Hh(9, 30), a: Hh(17, 45), oa: { age: 'aine' } }, { zone: [-60.2, -1.6, -53.6, 0.6], de: Hh(10), a: Hh(17) }],
      oiseaux: { nid: [-60.5, -5.2, -53.2, -0.6], perches: [[A.x - 0.8, 2.5, A.z + 0.2], [A.x + 0.9, 2.5, A.z], [-55, 3.68, 3], [PL.banc[0] - 0.22, 0.98, PL.banc[1] + 0.3], [-63.78, 1.8, -1.6], [-63.78, 1.8, -3.4]], n: 7 },
      chat: [{ de: Hh(9), a: Hh(16, 45), x: -63.78, y: 1.78, z: 1.2, h: Math.PI / 2 }, { de: Hh(17), a: Hh(22, 30), x: X1 + 0.18, y: 1.88, z: -3.4, h: Math.PI / 2 }],
      chien: { ...lieux.niche, h: 0.6, de: Hh(7, 30), a: Hh(19) },
    };
    lieux.quartiers = [quartier];
  }
}
